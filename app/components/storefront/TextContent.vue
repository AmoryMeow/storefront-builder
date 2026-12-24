<script setup lang="ts">
import type {
  ImageTextContent,
  StorefrontBlock,
} from '#shared/types/storefront'
import { canShowButton } from '#shared/utils/canShowButton'
import { eyebrowIcons } from '~/data/eyebrowIcons'

const props = defineProps<{
  block: ImageTextContent
  blocks: readonly StorefrontBlock[]
}>()

const needsProduct = computed(
  () =>
    props.block.showButton && props.block.buttonAction.type === 'add-to-cart',
)
const { data: products } = await useProductCatalog({ immediate: needsProduct })
const buttonVisible = computed(() =>
  canShowButton(props.block, props.blocks, products.value ?? []),
)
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
    <span
      v-if="buttonVisible"
      class="action"
      :style="{
        backgroundColor: block.textColor,
        color: block.backgroundColor,
      }"
    >
      {{ block.buttonLabel }}
    </span>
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
  max-width: 320px;
  font-size: 16px;
  line-height: 1.55;
}

.action {
  margin-top: 12px;
  padding: 13px 24px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
}

@container (min-width: 940px) {
  .description {
    max-width: 410px;
    font-size: 20px;
  }

  .action {
    padding: 16px 30px;
    font-size: 16px;
  }
}

@container (max-width: 720px) {
  .description {
    max-width: 270px;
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

  .action {
    margin-top: 6px;
    padding: 11px 16px;
    font-size: 12px;
  }
}

@container (max-width: 380px) {
  .content {
    gap: 8px;
  }
}
</style>
