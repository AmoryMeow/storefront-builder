<script setup lang="ts">
import type { StoryBlock } from '#shared/types/storefront'

defineProps<{
  block: StoryBlock
}>()
</script>

<template>
  <section
    class="story"
    :style="{ backgroundColor: block.backgroundColor, color: block.textColor }"
  >
    <StorefrontTextContent :block="block" />
  </section>
</template>

<style scoped>
.story {
  --heading-size: 44px;
  --heading-spacing: -1.8px;
  --description-width: 620px;
  padding: 64px 80px;
  overflow-wrap: anywhere;
}

@container (min-width: 940px) {
  .story {
    --heading-size: 56px;
    --description-width: 740px;
    padding: 88px 120px;
  }
}

@container (max-width: 720px) {
  .story {
    --heading-size: 38px;
    padding: 48px;
  }
}

@container (max-width: 550px) {
  .story {
    --heading-size: 32px;
    padding: 36px 24px;
  }
}
</style>
