<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'
import type { Device } from '~/types/device'

const props = defineProps<{
  device: Device
  blocks: StorefrontBlock[]
}>()

const deviceWidths = {
  Desktop: 1160,
  Tablet: 700,
  Mobile: 390,
} satisfies Record<Device, number>

const previewMaxWidth = computed(() => `${deviceWidths[props.device]}px`)
const visibleBlocks = computed(() =>
  props.blocks.filter((block) => !block.hidden),
)
</script>

<template>
  <main class="canvas">
    <div class="storefront" :style="{ maxWidth: previewMaxWidth }">
      <template v-for="block in visibleBlocks" :key="block.id">
        <StorefrontHero v-if="block.kind === 'hero'" :block="block" />
        <StorefrontProductList
          v-else-if="block.kind === 'product-list'"
          :block="block"
        />
      </template>
    </div>
  </main>
</template>

<style scoped>
.canvas {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 36px 32px 60px;
  overflow: auto;
  background-color: var(--color-canvas);
  background-image: radial-gradient(var(--color-border) 1px, transparent 1px);
  background-size: 16px 16px;
}

.storefront {
  flex: 1;
  min-width: 0;
  container-type: inline-size;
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
</style>
