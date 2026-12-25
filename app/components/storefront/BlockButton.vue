<script setup lang="ts">
import type {
  ImageTextContent,
  StorefrontBlock,
} from '#shared/types/storefront'
import { canShowButton } from '#shared/utils/canShowButton'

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
  <StorefrontAction
    v-if="buttonVisible"
    :action="block.buttonAction"
    class="action"
    :style="{
      backgroundColor: block.textColor,
      color: block.backgroundColor,
    }"
  >
    {{ block.buttonLabel }}
  </StorefrontAction>
</template>

<style scoped>
.action {
  margin-top: 12px;
  padding: 13px 24px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
}

@container (min-width: 940px) {
  .action {
    padding: 16px 30px;
    font-size: 16px;
  }
}

@container (max-width: 550px) {
  .action {
    margin-top: 6px;
    padding: 11px 16px;
    font-size: 12px;
  }
}
</style>
