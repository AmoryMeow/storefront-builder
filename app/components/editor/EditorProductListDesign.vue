<script setup lang="ts">
import type { ProductListBlock } from '#shared/types/storefront'

const layout = defineModel<ProductListBlock['layout']>('layout', {
  required: true,
})
const productsPerRow = defineModel<ProductListBlock['productsPerRow']>(
  'productsPerRow',
  { required: true },
)

const layoutOptions = ['grid', 'carousel', 'editorial'] as const
const columnOptions = [2, 3, 4] as const
const columnsLabelId = useId()
</script>

<template>
  <EditorFieldGroup title="Layout">
    <UiSegmentedControl
      v-model="layout"
      class="layout-options"
      :options="layoutOptions"
      aria-label="Layout"
    />
    <div v-if="layout !== 'editorial'" class="field">
      <span :id="columnsLabelId">Products per row</span>
      <UiSegmentedControl
        v-model="productsPerRow"
        :options="columnOptions"
        :aria-labelledby="columnsLabelId"
      />
    </div>
  </EditorFieldGroup>
</template>

<style scoped>
.field {
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}

.layout-options {
  --segment-padding: 6px;
  grid-auto-columns: auto;
  text-transform: capitalize;
}
</style>
