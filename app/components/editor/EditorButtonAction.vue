<script setup lang="ts">
import type { ButtonAction, StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

const props = defineProps<{
  targetBlocks: readonly StorefrontBlock[]
}>()

const action = defineModel<ButtonAction>({ required: true })
const actionTypes = [
  'none',
  'add-to-cart',
  'scroll-to-block',
  'view-catalog',
] as const
const labels = {
  none: 'None',
  'add-to-cart': 'Add to cart',
  'scroll-to-block': 'Scroll to block',
  'view-catalog': 'View catalog',
} satisfies Record<ButtonAction['type'], string>
const labelId = useId()
const needsProduct = computed(() => action.value.type === 'add-to-cart')
const {
  data: products,
  status,
  refresh,
} = await useProductCatalog({
  immediate: needsProduct.value,
})

watch(needsProduct, (needed) => {
  if (needed && status.value === 'idle') refresh()
})

function setAction(type: ButtonAction['type'], id: string | null = null) {
  switch (type) {
    case 'none':
    case 'view-catalog':
      action.value = { type }
      break
    case 'add-to-cart':
      action.value = { type, productId: id }
      break
    case 'scroll-to-block':
      action.value = { type, blockId: id }
  }
}

const targetId = computed({
  get() {
    if (action.value.type === 'add-to-cart') return action.value.productId
    if (action.value.type === 'scroll-to-block') return action.value.blockId
    return null
  },
  set(id: string | null) {
    setAction(action.value.type, id)
  },
})

const targets = computed(() => {
  if (needsProduct.value) {
    return (products.value ?? []).map((product) => ({
      id: product.id,
      label: product.name,
      disabled: product.stock <= 0,
    }))
  }

  return props.targetBlocks.map((block, index) => ({
    id: block.id,
    label: `${index + 1}. ${block.title.trim() || blockTypes[block.kind].label}`,
    disabled: false,
  }))
})

const missingTarget = computed(
  () =>
    targetId.value !== null &&
    !targets.value.some(({ id }) => id === targetId.value),
)
</script>

<template>
  <div class="field">
    <span :id="labelId">Button action</span>
    <UiSegmentedControl
      v-slot="{ option }"
      class="actions"
      :model-value="action.type"
      :options="actionTypes"
      :aria-labelledby="labelId"
      @update:model-value="setAction"
    >
      {{ labels[option] }}
    </UiSegmentedControl>
  </div>
  <template v-if="needsProduct || action.type === 'scroll-to-block'">
    <p v-if="needsProduct && status === 'error'" role="alert">
      Could not load products.
      <button type="button" @click="refresh()">Try again</button>
    </p>
    <p v-else-if="needsProduct && status !== 'success'" role="status">
      Loading products…
    </p>
    <label v-else class="field">
      {{ needsProduct ? 'Product' : 'Block' }}
      <select v-model="targetId">
        <option :value="null">
          {{ needsProduct ? 'Choose a product' : 'Choose a block' }}
        </option>
        <option v-if="missingTarget" :value="targetId" disabled>
          {{ needsProduct ? 'Unavailable product' : 'Unavailable block' }}
        </option>
        <option
          v-for="target in targets"
          :key="target.id"
          :value="target.id"
          :disabled="target.disabled"
        >
          {{ target.label }}{{ target.disabled ? ' (out of stock)' : '' }}
        </option>
      </select>
      <span v-if="!targets.some((target) => !target.disabled)" role="status">
        {{
          needsProduct ? 'No products in stock.' : 'No other visible blocks.'
        }}
      </span>
    </label>
  </template>
</template>

<style scoped>
.field {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}

.actions {
  --segment-padding: 4px;
  grid-auto-flow: row;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

select {
  min-width: 0;
  height: 40px;
  padding: 0 11px;
  border: 1px solid var(--color-border);
  border-radius: 7px;
  background: var(--color-surface);
  font-size: 14px;
  font-weight: 400;
  cursor: pointer;
}

select:focus {
  border-color: var(--color-primary);
  outline: 3px solid var(--color-primary-light);
}

p,
[role='status'] {
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 400;
}

button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  cursor: pointer;
}
</style>
