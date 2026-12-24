<script setup lang="ts">
import type { ProductSource } from '#shared/types/product'
import type { ProductListBlock } from '#shared/types/storefront'

const sourceType = defineModel<ProductSource['type']>('sourceType', {
  required: true,
})
const layout = defineModel<ProductListBlock['layout']>('layout', {
  required: true,
})
const productsPerRow = defineModel<ProductListBlock['productsPerRow']>(
  'productsPerRow',
  { required: true },
)
const showPrices = defineModel<boolean>('showPrices', { required: true })

const sourceOptions = ['all', 'filtered'] as const
const sourceLabels = { all: 'All products', filtered: 'Filtered' }
const layoutOptions: ProductListBlock['layout'][] = ['grid', 'carousel']
const columnOptions = [2, 3, 4] as const
const sourceLabelId = useId()
const layoutLabelId = useId()
const columnsLabelId = useId()
</script>

<template>
  <div v-if="sourceType !== 'manual'" class="field">
    <span :id="sourceLabelId">Product source</span>
    <UiSegmentedControl
      v-slot="{ option }"
      v-model="sourceType"
      :options="sourceOptions"
      :aria-labelledby="sourceLabelId"
    >
      {{ sourceLabels[option] }}
    </UiSegmentedControl>
  </div>
  <slot />
  <div class="field">
    <span :id="layoutLabelId">Layout</span>
    <UiSegmentedControl
      v-model="layout"
      class="layout-options"
      :options="layoutOptions"
      :aria-labelledby="layoutLabelId"
    />
  </div>
  <div class="field">
    <span :id="columnsLabelId">Products per row</span>
    <UiSegmentedControl
      v-model="productsPerRow"
      :options="columnOptions"
      :aria-labelledby="columnsLabelId"
    />
  </div>
  <UiCheckboxField v-model="showPrices" label="Show prices" />
</template>

<style scoped>
.field {
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}

.layout-options {
  text-transform: capitalize;
}
</style>
