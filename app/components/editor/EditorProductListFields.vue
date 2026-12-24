<script setup lang="ts">
import type { ProductSort, ProductSource } from '#shared/types/product'
import type { ProductListBlock } from '#shared/types/storefront'

const sourceType = defineModel<ProductSource['type']>('sourceType', {
  required: true,
})
const sortBy = defineModel<ProductSort>('sortBy', { required: true })
const productLimit = defineModel<number | null>('productLimit', {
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

const sourceOptions = ['all', 'filtered', 'manual'] as const
const sourceLabels = {
  all: 'All products',
  filtered: 'Filtered',
  manual: 'Manual',
}
const sortLabels = {
  default: 'Default',
  'price-asc': 'Price, low to high',
  'price-desc': 'Price, high to low',
  'name-asc': 'Name, A to Z',
  'name-desc': 'Name, Z to A',
} satisfies Record<ProductSort, string>
const layoutOptions = ['grid', 'carousel', 'editorial'] as const
const columnOptions = [2, 3, 4] as const
const sourceLabelId = useId()
const limitId = useId()
const layoutLabelId = useId()
const columnsLabelId = useId()

function updateProductLimit(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  if (!input.validity.valid) return

  productLimit.value = input.value === '' ? null : input.valueAsNumber
}
</script>

<template>
  <div class="field">
    <span :id="sourceLabelId">Product source</span>
    <UiSegmentedControl
      v-slot="{ option }"
      v-model="sourceType"
      class="source-options"
      :options="sourceOptions"
      :aria-labelledby="sourceLabelId"
    >
      {{ sourceLabels[option] }}
    </UiSegmentedControl>
  </div>
  <slot />
  <label class="field">
    Sort by
    <select v-model="sortBy">
      <option v-for="(label, value) in sortLabels" :key="value" :value="value">
        {{ label }}
      </option>
    </select>
  </label>
  <div class="field">
    <label :for="limitId">Product limit</label>
    <input
      :id="limitId"
      type="number"
      inputmode="numeric"
      min="1"
      step="1"
      :max="Number.MAX_SAFE_INTEGER"
      placeholder="No limit"
      :value="productLimit"
      @input="updateProductLimit"
    />
    <span class="error" role="alert">Enter a positive whole number.</span>
  </div>
  <div class="field">
    <span :id="layoutLabelId">Layout</span>
    <UiSegmentedControl
      v-model="layout"
      class="layout-options"
      :options="layoutOptions"
      :aria-labelledby="layoutLabelId"
    />
  </div>
  <div v-if="layout !== 'editorial'" class="field">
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

.source-options,
.layout-options {
  --segment-padding: 6px;
  grid-auto-columns: auto;
}

.layout-options {
  text-transform: capitalize;
}

select,
input {
  min-width: 0;
  height: 40px;
  padding: 0 11px;
  border: 1px solid var(--color-border);
  border-radius: 7px;
  background-color: var(--color-surface);
  font-size: 14px;
  font-weight: 400;
}

select {
  cursor: pointer;
}

select:focus,
input:focus {
  border-color: var(--color-primary);
  outline: 3px solid var(--color-primary-light);
}

input:invalid {
  border-color: var(--color-danger);
}

.error {
  color: var(--color-danger);
  font-size: 12px;
  font-weight: 400;
}

input:valid + .error {
  display: none;
}
</style>
