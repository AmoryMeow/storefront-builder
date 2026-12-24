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
  <StorefrontImageWithText
    v-else-if="block.kind === 'image-with-text'"
    :block="block"
    :blocks="blocks"
  />
  <StorefrontProductList
    v-else-if="block.kind === 'product-list'"
    :block="block"
  />
  <StorefrontAnnouncement
    v-else-if="block.kind === 'announcement'"
    :block="block"
  />
  <StorefrontStory v-else-if="block.kind === 'story'" :block="block" />
  <StorefrontQuote v-else-if="block.kind === 'quote'" :block="block" />
  <StorefrontFaq v-else-if="block.kind === 'faq'" :block="block" />
</template>
