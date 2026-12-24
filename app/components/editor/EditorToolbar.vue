<script setup lang="ts">
import {
  Monitor,
  Redo2,
  Smartphone,
  Tablet,
  Undo2,
  type LucideIcon,
} from '@lucide/vue'
import { devices, type Device } from '~/types/device'

const props = defineProps<{
  canUndo: boolean
  canRedo: boolean
}>()

const emit = defineEmits<{
  undo: []
  redo: []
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
    <div class="history" role="group" aria-label="Edit history">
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

.history {
  display: flex;
  justify-self: end;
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
</style>
