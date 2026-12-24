<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'

defineProps<{
  block: StorefrontBlock
  blocks: readonly StorefrontBlock[]
}>()
</script>

<template>
  <StorefrontHero
    v-if="block.kind === 'hero'"
    :block="block"
    :blocks="blocks"
  />
  <StorefrontProductList
    v-else-if="block.kind === 'product-list'"
    :block="block"
  />
</template>
