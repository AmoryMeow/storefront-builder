<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'

const props = defineProps<{
  blocks: readonly StorefrontBlock[]
}>()

const visibleBlocks = computed(() =>
  props.blocks.filter((block) => !block.hidden),
)
</script>

<template>
  <div class="storefront">
    <template v-for="block in visibleBlocks" :key="block.id">
      <slot :block="block">
        <StorefrontBlockContent :block="block" :blocks="blocks" />
      </slot>
    </template>
  </div>
</template>

<style scoped>
.storefront {
  container-type: inline-size;
}
</style>
