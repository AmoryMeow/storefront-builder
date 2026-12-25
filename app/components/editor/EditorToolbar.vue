<script setup lang="ts">
import {
  ChevronRight,
  Download,
  Eye,
  Monitor,
  Redo2,
  Smartphone,
  Store,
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
  storeName?: string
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
const publishingNote = useId()
const dismissedPublishingNote = ref(false)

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
  <header :class="{ 'in-preview': preview }">
    <div class="store-identity">
      <span class="store-mark" aria-hidden="true"><Store :size="19" /></span>
      <div class="page-context">
        <p class="section-path">
          <span>Seller Center</span>
          <ChevronRight :size="12" aria-hidden="true" />
          <span>Storefront</span>
        </p>
        <div class="page-heading">
          <h1>
            <span class="title-prefix">Landing</span> page
            {{ preview ? 'preview' : 'editor' }}
          </h1>
          <span v-if="storeName" class="store-name" :title="storeName">
            {{ storeName }}
          </span>
        </div>
      </div>
    </div>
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
    <div class="controls">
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
          id="preview-toggle"
          type="button"
          class="action-button preview-toggle"
          :class="{ primary: preview }"
          :disabled="!canPreview"
          :aria-label="preview ? 'Exit preview' : 'Preview'"
          :title="preview ? 'Exit preview' : 'Preview'"
          :aria-keyshortcuts="preview ? 'Escape' : undefined"
          @click="emit('togglePreview')"
        >
          <X v-if="preview" :size="17" aria-hidden="true" />
          <Eye v-else :size="17" aria-hidden="true" />
          <span>{{ preview ? 'Exit preview' : 'Preview' }}</span>
        </button>
        <button
          v-if="!preview"
          type="button"
          class="action-button export"
          aria-label="Export JSON"
          title="Export JSON"
          :disabled="!canExport"
          @click="emit('export')"
        >
          <Download :size="17" aria-hidden="true" />
          <span>Export</span>
        </button>
      </div>
      <div
        v-if="!preview"
        class="publishing"
        :class="{ 'note-dismissed': dismissedPublishingNote }"
        role="group"
        aria-label="Publishing"
        :aria-describedby="publishingNote"
        tabindex="0"
        @mouseenter="dismissedPublishingNote = false"
        @focus="dismissedPublishingNote = false"
        @keydown.esc.stop="dismissedPublishingNote = true"
      >
        <div class="publishing-actions">
          <button type="button" class="action-button" disabled>
            Save draft
          </button>
          <button type="button" class="action-button publish" disabled>
            Publish
          </button>
        </div>
        <div class="publishing-tooltip">
          <p :id="publishingNote" role="tooltip">Unavailable in this demo</p>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
header {
  --toolbar-control-size: 36px;
  display: grid;
  grid-template-areas: 'identity devices controls';
  grid-template-columns: minmax(0, 1fr) auto minmax(max-content, 1fr);
  align-items: center;
  column-gap: 12px;
  padding-inline: 20px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.store-identity {
  grid-area: identity;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.store-mark {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: var(--color-primary);
  color: var(--color-surface);
}

.page-context {
  min-width: 0;
}

.section-path,
.page-heading {
  display: flex;
  align-items: center;
}

.section-path {
  gap: 4px;
  margin-bottom: 2px;
  color: var(--color-text-muted);
  font-size: 11px;
  font-weight: 550;
  white-space: nowrap;
}

.page-heading {
  gap: 9px;
}

h1 {
  flex: none;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.4px;
  white-space: nowrap;
}

.store-name {
  overflow: hidden;
  padding-inline-start: 9px;
  border-inline-start: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.devices {
  --segment-min-height: calc(var(--toolbar-control-size) - 6px);
  grid-area: devices;
  justify-self: center;
}

.controls {
  grid-area: controls;
  display: flex;
  justify-self: end;
  align-items: center;
  gap: 14px;
}

.actions {
  grid-area: actions;
  display: flex;
  justify-self: end;
  align-items: center;
  gap: 10px;
}

.publishing {
  position: relative;
  grid-area: publishing;
  justify-self: end;
  padding-inline-start: 14px;
  border-inline-start: 1px solid var(--color-border);
}

.publishing-actions {
  display: flex;
  gap: 6px;
}

.publishing button {
  background: var(--color-hover);
  color: var(--color-text-muted);
}

.publishing button:disabled {
  opacity: 1;
  pointer-events: none;
}

.publishing .publish {
  border-color: #d9e4fc;
  background: var(--color-primary-light);
  color: #4e679f;
}

.publishing-tooltip {
  position: absolute;
  z-index: 4;
  inset-block-start: 100%;
  inset-inline-end: 0;
  padding-top: 8px;
  visibility: hidden;
}

.publishing:not(.note-dismissed):is(:hover, :focus) .publishing-tooltip {
  visibility: visible;
}

.publishing-tooltip p {
  padding: 7px 10px;
  border-radius: 7px;
  background: #282c38;
  color: var(--color-surface);
  box-shadow: 0 3px 10px #20212926;
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
}

.history {
  display: flex;
  gap: 2px;
  padding-inline-end: 8px;
  border-inline-end: 1px solid var(--color-border);
}

button {
  display: grid;
  place-items: center;
  width: var(--toolbar-control-size);
  height: var(--toolbar-control-size);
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

button:focus-visible,
.publishing:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.action-button {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  width: auto;
  padding-inline: 12px;
  border: 1px solid var(--color-border);
  font-size: 13px;
  font-weight: 550;
  white-space: nowrap;
}

.primary {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-surface);
}

.primary:enabled:hover {
  border-color: var(--color-primary-hover);
  background: var(--color-primary-hover);
}

@media (max-width: 1200px) {
  .export {
    width: var(--toolbar-control-size);
    padding: 0;
  }

  .export span {
    display: none;
  }
}

@media (max-width: 1040px) {
  header {
    grid-template-areas:
      'identity actions'
      'devices publishing';
    grid-template-columns: minmax(0, 1fr) auto;
    padding-block: 4px 8px;
  }

  header.in-preview {
    grid-template-areas:
      'identity actions'
      'devices devices';
  }

  .store-name {
    display: none;
  }

  .controls {
    display: contents;
  }

  .devices {
    justify-self: start;
  }

  .in-preview .devices {
    justify-self: center;
  }

  .publishing {
    padding: 0;
    border: 0;
  }
}

@media (max-width: 960px) {
  header {
    --toolbar-control-size: 44px;
    padding-inline: 12px;
  }

  h1 {
    font-size: 14px;
  }

  .history {
    padding-inline-end: 0;
    border-inline-end: 0;
  }
}

@media (max-width: 720px) {
  .actions {
    gap: 4px;
  }

  .preview-toggle:not(.primary) {
    width: var(--toolbar-control-size);
    padding: 0;
  }

  .preview-toggle:not(.primary) span {
    display: none;
  }
}

@media (max-width: 640px) {
  .devices {
    --segment-padding: 9px;
  }
}

@media (max-width: 425px) {
  .store-mark,
  .section-path > :not(:first-child),
  .title-prefix {
    display: none;
  }

  h1::first-letter {
    text-transform: uppercase;
  }
}
</style>
