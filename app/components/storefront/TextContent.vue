<script setup lang="ts">
import type { TextContent } from '#shared/types/storefront'
import { eyebrowIcons } from '~/data/eyebrowIcons'

defineProps<{
  block: TextContent
}>()
</script>

<template>
  <div
    class="content"
    :style="{
      textAlign: block.textAlign,
      justifyItems: block.textAlign,
      '--heading-scale': block.headingScalePercent / 100,
    }"
  >
    <p v-if="block.eyebrow.trim()" class="eyebrow">
      <component
        :is="eyebrowIcons[block.eyebrowIcon]"
        v-if="block.eyebrowIcon !== 'none'"
        :size="16"
        aria-hidden="true"
      />
      {{ block.eyebrow }}
    </p>
    <h2 v-if="block.title">{{ block.title }}</h2>
    <p v-if="block.description" class="description">
      {{ block.description }}
    </p>
    <slot />
  </div>
</template>

<style scoped>
.content {
  position: relative;
  display: grid;
  gap: 12px;
  white-space: pre-line;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  letter-spacing: 1.6px;
  font-weight: 610;
  text-transform: uppercase;
}

.eyebrow svg {
  flex-shrink: 0;
}

h2 {
  font-family: 'Fraunces Variable', Georgia, serif;
  font-size: calc(var(--heading-size) * var(--heading-scale));
  font-weight: 490;
  letter-spacing: var(--heading-spacing, -3px);
  line-height: 1.05;
  text-wrap: balance;
}

.description {
  max-width: var(--description-width, 320px);
  font-size: 16px;
  line-height: 1.55;
}

@container (min-width: 940px) {
  .description {
    max-width: var(--description-width, 410px);
    font-size: 20px;
  }
}

@container (max-width: 720px) {
  .description {
    max-width: var(--description-width, 270px);
    font-size: 14px;
  }
}

@container (max-width: 550px) {
  .eyebrow {
    font-size: 10px;
    letter-spacing: 1px;
    gap: 5px;
  }

  h2 {
    letter-spacing: -2px;
  }

  .description {
    font-size: 13px;
    text-wrap: balance;
  }
}

@container (max-width: 380px) {
  .content {
    gap: 8px;
  }
}
</style>
