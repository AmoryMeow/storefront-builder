<script setup lang="ts">
import type { QuoteBlock } from '#shared/types/storefront'

defineProps<{
  block: QuoteBlock
}>()
</script>

<template>
  <figure
    class="quote"
    :style="{
      backgroundColor: block.backgroundColor,
      color: block.textColor,
      textAlign: block.textAlign,
      '--quote-scale': block.headingScalePercent / 100,
    }"
  >
    <blockquote v-if="block.title.trim()">{{ block.title }}</blockquote>
    <figcaption v-if="block.author.trim()">{{ block.author }}</figcaption>
  </figure>
</template>

<style scoped>
.quote {
  --quote-size: 44px;
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 64px 80px;
  overflow-wrap: anywhere;
}

blockquote {
  margin: 0;
  font-family: 'Fraunces Variable', Georgia, serif;
  font-weight: 490;
  font-size: calc(var(--quote-size) * var(--quote-scale));
  letter-spacing: -1.8px;
  line-height: 1.1;
  white-space: pre-line;
  text-wrap: balance;
}

figcaption {
  font-size: 16px;
  line-height: 1.5;
}

@container (min-width: 940px) {
  .quote {
    --quote-size: 56px;
    padding: 88px 120px;
  }
}

@container (max-width: 720px) {
  .quote {
    --quote-size: 38px;
    padding: 48px;
  }
}

@container (max-width: 550px) {
  .quote {
    --quote-size: 32px;
    gap: 12px;
    padding: 36px 24px;
  }

  figcaption {
    font-size: 14px;
  }
}
</style>
