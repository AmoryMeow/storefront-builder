<script setup lang="ts">
import type {
  StorefrontBlock,
  StorefrontFooter,
  StorefrontHeader,
} from '#shared/types/storefront'
import type { AreaKind, LayerTarget } from '~/types/layer'
import { areaTypes, blockTypes } from '~/data/blockTypes'
import { deviceWidths, type Device } from '~/types/device'
import { navigationKey } from '~/types/navigation'

const props = defineProps<{
  ready: boolean
  preview: boolean
  device: Device
  header: StorefrontHeader | null
  blocks: StorefrontBlock[]
  footer: StorefrontFooter | null
  selectedBlockId: string | null
  selectedArea: AreaKind | null
}>()

const emit = defineEmits<{
  select: [target: LayerTarget]
  openCatalog: []
}>()

const previewMaxWidth = computed(() => `${deviceWidths[props.device]}px`)
const canvas = useTemplateRef('canvas')
let editorScrollTop = 0
let editorDevice = props.device

function blockElementId(id: string) {
  return `canvas-block-${id}`
}

provide(
  navigationKey,
  computed(() =>
    props.preview
      ? { blockTarget: blockElementId, openCatalog: () => emit('openCatalog') }
      : null,
  ),
)

watch(
  () => props.preview,
  async (preview) => {
    if (preview) {
      editorScrollTop = canvas.value?.scrollTop ?? 0
      editorDevice = props.device
    }
    await nextTick()
    canvas.value?.scrollTo({ top: preview ? 0 : editorScrollTop })
    if (!preview && editorDevice !== props.device) {
      canvas.value?.querySelector('.frame.selected')?.scrollIntoView({
        block: 'nearest',
      })
    }
  },
)
</script>

<template>
  <main ref="canvas" class="canvas" :class="{ preview }">
    <StorefrontRenderer
      v-if="ready"
      class="sheet"
      :style="{ maxWidth: previewMaxWidth }"
      :header="header"
      :blocks="blocks"
      :footer="footer"
    >
      <template #header="settings">
        <EditorCanvasFrame
          id="canvas-block-header"
          class="header"
          :preview="preview"
          :label="areaTypes.header.label"
          :selected="selectedArea === 'header'"
          @select="emit('select', { kind: 'header' })"
        >
          <StorefrontHeader
            :key="preview ? 'preview' : 'editor'"
            v-bind="settings"
          />
        </EditorCanvasFrame>
      </template>
      <template #empty>
        <p v-if="!preview" class="empty" role="status">
          {{
            blocks.length
              ? 'All blocks are hidden. Show a block in Layers to preview it.'
              : 'Add a block to start building your storefront.'
          }}
        </p>
      </template>
      <template #default="{ block }">
        <EditorCanvasFrame
          :id="blockElementId(block.id)"
          :tabindex="preview ? -1 : undefined"
          class="block"
          :preview="preview"
          :class="{ compact: block.kind === 'announcement' }"
          :label="blockTypes[block.kind].label"
          :title="block.title"
          :selected="selectedBlockId === block.id"
          @select="emit('select', { kind: 'block', id: block.id })"
        >
          <StorefrontBlockContent :block="block" :blocks="blocks" />
        </EditorCanvasFrame>
      </template>
      <template #footer="settings">
        <EditorCanvasFrame
          id="canvas-block-footer"
          class="footer"
          :preview="preview"
          :label="areaTypes.footer.label"
          :selected="selectedArea === 'footer'"
          @select="emit('select', { kind: 'footer' })"
        >
          <StorefrontFooter v-bind="settings" />
        </EditorCanvasFrame>
      </template>
    </StorefrontRenderer>
  </main>
</template>

<style scoped>
.canvas {
  display: flex;
  isolation: isolate;
  align-items: flex-start;
  justify-content: center;
  padding: 36px 32px 60px;
  overflow: auto;
  background-color: var(--color-canvas);
  background-image: radial-gradient(var(--color-border) 1px, transparent 1px);
  background-size: 16px 16px;
}

.empty {
  padding: 64px 24px;
  color: var(--color-text-muted);
  text-align: center;
  line-height: 22px;
}

.sheet {
  flex: 1;
  min-width: 0;
  background-color: var(--color-surface);
  box-shadow:
    0 2px 9px #2222390c,
    0 0 0 1px #26244610;
}

@media (max-width: 960px) {
  .canvas {
    padding: 32px 16px;
  }
}

@media (max-width: 640px) {
  .canvas {
    padding-inline: 10px;
  }
}

.preview {
  padding: 0;
  background-image: none;
}

.preview .sheet {
  min-height: 100%;
  box-shadow: none;
}

.preview .block:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}
</style>
