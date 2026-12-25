<script setup lang="ts">
import {
  Download,
  Eye,
  Monitor,
  Redo2,
  Smartphone,
  Tablet,
  Undo2,
  X,
  type LucideIcon,
} from '@lucide/vue'
import { devices, type Device } from '~/types/device'

const props = defineProps<{
  canUndo: boolean
  canRedo: boolean
  preview: boolean
  canPreview: boolean
  canExport: boolean
}>()

const emit = defineEmits<{
  undo: []
  redo: []
  togglePreview: []
  export: []
}>()

const device = defineModel<Device>('device', { required: true })
const undoButton = useTemplateRef('undoButton')
const redoButton = useTemplateRef('redoButton')

watch(
  () => [props.canUndo, props.canRedo],
  async () => {
    const active = document.activeElement
    if (active === undoButton.value && !props.canUndo) {
      await nextTick()
      redoButton.value?.focus()
    } else if (active === redoButton.value && !props.canRedo) {
      await nextTick()
      undoButton.value?.focus()
    }
  },
)

const deviceIcons = {
  Desktop: Monitor,
  Tablet,
  Mobile: Smartphone,
} satisfies Record<Device, LucideIcon>
</script>

<template>
  <header>
    <h1>Storefront Builder</h1>
    <UiSegmentedControl
      v-slot="{ option }"
      v-model="device"
      class="devices"
      :options="devices"
      aria-label="Preview device"
    >
      <component
        :is="deviceIcons[option]"
        :size="18"
        :stroke-width="1.75"
        role="img"
        :aria-label="option"
      >
        <title>{{ option }}</title>
      </component>
    </UiSegmentedControl>
    <div class="actions">
      <div
        v-show="!preview"
        class="history"
        role="group"
        aria-label="Edit history"
      >
        <button
          ref="undoButton"
          type="button"
          aria-label="Undo"
          aria-keyshortcuts="Control+Z Meta+Z"
          title="Undo (Ctrl / ⌘ Z)"
          :disabled="!canUndo"
          @click="emit('undo')"
        >
          <Undo2 :size="18" aria-hidden="true" />
        </button>
        <button
          ref="redoButton"
          type="button"
          aria-label="Redo"
          aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z"
          title="Redo (Ctrl / ⌘ Shift Z)"
          :disabled="!canRedo"
          @click="emit('redo')"
        >
          <Redo2 :size="18" aria-hidden="true" />
        </button>
      </div>
      <button
        v-if="!preview"
        type="button"
        class="export"
        aria-label="Export JSON"
        title="Export JSON"
        :disabled="!canExport"
        @click="emit('export')"
      >
        <Download :size="17" aria-hidden="true" />
        <span>Export</span>
      </button>
      <button
        id="preview-toggle"
        type="button"
        class="preview-toggle"
        :class="{ exit: preview }"
        :disabled="!canPreview"
        :aria-label="preview ? 'Exit preview' : 'Preview'"
        :aria-keyshortcuts="preview ? 'Escape' : undefined"
        @click="emit('togglePreview')"
      >
        <X v-if="preview" :size="17" aria-hidden="true" />
        <Eye v-else :size="17" aria-hidden="true" />
        <span>{{ preview ? 'Exit preview' : 'Preview' }}</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid var(--color-border);
}

h1 {
  font-size: 16px;
  font-weight: 620;
  letter-spacing: -0.45px;
}

.actions {
  display: flex;
  justify-self: end;
  align-items: center;
  gap: 12px;
}

.history {
  display: flex;
  gap: 2px;
}

button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}

button:disabled {
  opacity: 0.3;
  cursor: default;
}

button:enabled:hover {
  background: var(--color-hover);
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.export {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  width: auto;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  font-size: 13px;
  font-weight: 550;
}

.preview-toggle {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  width: auto;
  padding: 0 14px;
  background: var(--color-primary);
  color: var(--color-surface);
  font-size: 13px;
  font-weight: 550;
}

.preview-toggle:enabled:hover {
  background: var(--color-primary-hover);
}

@media (max-width: 960px) {
  header {
    padding: 0 12px;
  }

  h1 {
    font-size: 14px;
  }

  button {
    width: 44px;
    height: 44px;
  }

  .export {
    width: 44px;
    padding: 0;
  }

  .export span {
    display: none;
  }
}

@media (max-width: 640px) {
  header {
    grid-template-columns: 1fr auto;
    padding-block: 4px 8px;
  }

  .devices {
    grid-column: 1 / -1;
    grid-row: 2;
    justify-self: center;
  }
}

@media (max-width: 380px) {
  .actions {
    gap: 4px;
  }

  .preview-toggle:not(.exit) {
    width: 44px;
    padding: 0;
  }

  .preview-toggle:not(.exit) span {
    display: none;
  }
}
</style>
