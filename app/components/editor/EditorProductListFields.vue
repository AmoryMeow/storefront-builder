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
  <label class="check">
    Show prices
    <input v-model="showPrices" type="checkbox" />
  </label>
</template>

<style scoped>
.field,
.check {
  font-size: 13px;
  font-weight: 550;
}

.field {
  display: grid;
  gap: 8px;
}

.layout-options {
  text-transform: capitalize;
}

.check {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  cursor: pointer;
}

input {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}

input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
