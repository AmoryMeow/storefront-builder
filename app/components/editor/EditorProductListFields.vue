<script setup lang="ts">
import type { ProductListBlock } from '#shared/types/storefront'

const productsPerRow = defineModel<ProductListBlock['productsPerRow']>(
  'productsPerRow',
  { required: true },
)
const showPrices = defineModel<boolean>('showPrices', { required: true })

const columnOptions = [2, 3, 4] as const
const columnsLabelId = useId()
</script>

<template>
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
