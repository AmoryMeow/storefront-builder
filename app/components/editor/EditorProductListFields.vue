<script setup lang="ts">
import type { ProductSort, ProductSource } from '#shared/types/product'
import type { ProductCardSettings } from '#shared/types/storefront'
import { hasProductCardText } from '#shared/utils/productCardSettings'

const heading = defineModel<string>('heading', { required: true })
const sourceType = defineModel<ProductSource['type']>('sourceType', {
  required: true,
})
const sortBy = defineModel<ProductSort>('sortBy', { required: true })
const productLimit = defineModel<number | null>('productLimit', {
  required: true,
})
const card = defineModel<ProductCardSettings>('card', { required: true })

const cardLabels = {
  showImage: 'Show image',
  showName: 'Show product name',
  showCategory: 'Show category',
  showDescription: 'Show description',
  showPrice: 'Show prices',
  showOriginalPrice: 'Show original price on sale',
} satisfies Record<Exclude<keyof ProductCardSettings, 'stockStatus'>, string>
const stockLabels = {
  hidden: 'Hidden',
  'out-of-stock': 'Out of stock only',
  always: 'Always',
} satisfies Record<ProductCardSettings['stockStatus'], string>

const stockStatus = computed({
  get: () => card.value.stockStatus,
  set: (value) => {
    card.value = { ...card.value, stockStatus: value }
  },
})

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
const sourceLabelId = useId()
const limitId = useId()

function updateProductLimit(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  if (!input.validity.valid) return

  productLimit.value = input.value === '' ? null : input.valueAsNumber
}
</script>

<template>
  <EditorFieldGroup title="Heading">
    <UiTextField
      v-model="heading"
      label="Text"
      placeholder="Enter a heading"
      :max-length="90"
    />
  </EditorFieldGroup>
  <EditorFieldGroup title="Products">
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
        <option
          v-for="(label, value) in sortLabels"
          :key="value"
          :value="value"
        >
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
  </EditorFieldGroup>
  <EditorFieldGroup title="Product card">
    <div>
      <template v-for="(label, field) in cardLabels" :key="field">
        <UiCheckboxField
          v-if="field !== 'showOriginalPrice' || card.showPrice"
          :label="label"
          :model-value="card[field]"
          @update:model-value="card = { ...card, [field]: $event }"
        />
      </template>
    </div>
    <p v-if="!card.showImage && !hasProductCardText(card)" role="status">
      Show an image or text to display product cards.
    </p>
    <label v-else class="field">
      Stock status
      <select v-model="stockStatus">
        <option
          v-for="(label, value) in stockLabels"
          :key="value"
          :value="value"
        >
          {{ label }}
        </option>
      </select>
    </label>
  </EditorFieldGroup>
</template>

<style scoped>
.field {
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}

.source-options {
  --segment-padding: 6px;
  grid-auto-columns: auto;
}

p {
  color: var(--color-text-muted);
  font-size: 13px;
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
