<script setup lang="ts">
import { ArrowDown, ArrowUp } from '@lucide/vue'
import type { Product } from '#shared/types/product'

const props = defineProps<{
  products: readonly Product[]
  disabled: boolean
}>()

const productIds = defineModel<string[]>({ required: true })
const labelId = useId()
const orderedProducts = computed(() => {
  const names = new Map(
    props.products.map((product) => [product.id, product.name]),
  )
  return productIds.value.map((id) => ({
    id,
    name: names.get(id) ?? 'Unavailable product',
  }))
})

async function move(index: number, direction: -1 | 1, event: MouseEvent) {
  const button = event.currentTarget as HTMLButtonElement
  const target = index + direction
  const ids = [...productIds.value]
  const current = ids[index]
  const neighbor = ids[target]
  if (current === undefined || neighbor === undefined) return

  ids[index] = neighbor
  ids[target] = current
  productIds.value = ids

  await nextTick()
  if (button.disabled) {
    button
      .closest('li')
      ?.querySelector<HTMLButtonElement>('button:enabled')
      ?.focus()
  } else {
    button.focus()
  }
}
</script>

<template>
  <div class="order">
    <span :id="labelId">Manual order</span>
    <p v-if="disabled">Set Sort by to Default to change the order.</p>
    <ol :aria-labelledby="labelId">
      <li v-for="({ id, name }, index) in orderedProducts" :key="id">
        <span class="position">{{ index + 1 }}</span>
        <span>{{ name }}</span>
        <button
          type="button"
          :aria-label="`Move ${name} up`"
          :disabled="disabled || index === 0"
          @click="move(index, -1, $event)"
        >
          <ArrowUp :size="16" aria-hidden="true" />
        </button>
        <button
          type="button"
          :aria-label="`Move ${name} down`"
          :disabled="disabled || index === productIds.length - 1"
          @click="move(index, 1, $event)"
        >
          <ArrowDown :size="16" aria-hidden="true" />
        </button>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.order {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}

.order > span {
  font-weight: 550;
}

p,
.position {
  color: var(--color-text-muted);
  font-size: 12px;
}

ol {
  max-height: 220px;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: 7px;
}

li {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) 32px 32px;
  gap: 4px;
  align-items: center;
  padding: 5px 6px 5px 10px;
  overflow-wrap: anywhere;
}

li + li {
  border-top: 1px solid var(--color-border);
}

button {
  display: grid;
  place-items: center;
  height: 32px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
}

button:enabled:hover {
  color: var(--color-primary);
  background: var(--color-primary-light);
}

button:disabled {
  opacity: 0.3;
  cursor: default;
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
}
</style>
