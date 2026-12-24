<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'
import type { Device } from '~/types/device'

const props = defineProps<{
  ready: boolean
  device: Device
  blocks: StorefrontBlock[]
  selectedBlockId: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

function selectBlock(event: MouseEvent, id: string) {
  if (event.target instanceof Element && event.target.closest('button, a'))
    return
  emit('select', id)
}

const deviceWidths = {
  Desktop: 1160,
  Tablet: 700,
  Mobile: 390,
} satisfies Record<Device, number>

const previewMaxWidth = computed(() => `${deviceWidths[props.device]}px`)
</script>

<template>
  <main class="canvas">
    <p v-if="ready && !blocks.length" class="empty" role="status">
      Your storefront is empty.
    </p>
    <p
      v-else-if="blocks.length && blocks.every((block) => block.hidden)"
      class="empty"
      role="status"
    >
      All blocks are hidden. Show a block in Layers to preview it.
    </p>
    <StorefrontRenderer
      v-else
      v-slot="{ block }"
      class="sheet"
      :style="{ maxWidth: previewMaxWidth }"
      :blocks="blocks"
    >
      <div
        :id="`canvas-block-${block.id}`"
        class="block"
        :class="{
          selected: selectedBlockId === block.id,
          compact: block.kind === 'announcement',
        }"
        @click="selectBlock($event, block.id)"
      >
        <button
          class="label"
          type="button"
          :aria-label="`Select ${block.title || blockTypes[block.kind].label}`"
          :aria-pressed="selectedBlockId === block.id"
          @click.stop="emit('select', block.id)"
        >
          {{ blockTypes[block.kind].label }}
        </button>
        <StorefrontBlockContent :block="block" :blocks="blocks" />
      </div>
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
  margin: auto;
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

.block {
  position: relative;
  scroll-margin-top: 12px;
  cursor: pointer;
}

.block.compact {
  scroll-margin-top: 28px;
}

.block:not(.selected):is(:hover, :has(.label:focus-visible)) {
  z-index: 1;
  outline: 1px solid var(--color-primary);
}

.block.selected {
  z-index: 2;
  outline: 2px solid var(--color-primary);
}

.label {
  position: absolute;
  top: -1px;
  left: -1px;
  z-index: 1;
  padding: 4px 9px;
  border: 0;
  border-bottom-right-radius: 6px;
  color: #fff;
  background: var(--color-primary);
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;
  opacity: 0;
}

.selected .label,
.block:hover .label,
.label:focus-visible {
  opacity: 1;
}

.label:focus-visible {
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}

.compact .label {
  top: auto;
  bottom: 100%;
  border-radius: 6px 6px 0 0;
}

.compact:not(.selected, :hover, :focus-within) .label {
  pointer-events: none;
}

.compact + .compact .label {
  inset: 0;
  border-radius: 0;
  color: transparent;
  background: transparent;
}

@container (max-width: 550px) {
  .label {
    padding: 2px 7px;
    font-size: 11px;
  }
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
</style>
