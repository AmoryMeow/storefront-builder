<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'

defineProps<{
  block: StorefrontBlock
}>()
</script>

<template>
  <StorefrontHero v-if="block.kind === 'hero'" :block="block" />
  <StorefrontProductList
    v-else-if="block.kind === 'product-list'"
    :block="block"
  />
</template>
