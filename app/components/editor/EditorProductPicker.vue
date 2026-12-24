<script setup lang="ts">
import { Search } from '@lucide/vue'
import type { ProductSort } from '#shared/types/product'

defineProps<{
  sortBy: ProductSort
}>()

const productIds = defineModel<string[]>({ required: true })
const {
  data: products,
  status,
  refresh,
} = useProductCatalog({ immediate: false })
const labelId = useId()
const search = ref('')
const matchingProducts = computed(() => {
  const query = search.value.trim().toLowerCase()
  const catalog = products.value ?? []
  if (!query) return catalog

  return catalog.filter((product) => product.name.toLowerCase().includes(query))
})

function clearSearch(event: KeyboardEvent) {
  if (!search.value) return
  event.stopPropagation()
  search.value = ''
}
</script>

<template>
  <div class="picker" role="group" :aria-labelledby="labelId">
    <div class="heading">
      <span :id="labelId">Products</span>
      <span class="count" role="status">{{ productIds.length }} selected</span>
      <button
        type="button"
        :disabled="productIds.length === 0"
        @click="productIds = []"
      >
        Clear selection
      </button>
    </div>
    <p v-if="status === 'pending' || status === 'idle'" role="status">
      Loading products…
    </p>
    <p v-else-if="status === 'error'" role="alert">
      Could not load products.
      <button type="button" @click="refresh()">Try again</button>
    </p>
    <template v-else-if="products?.length">
      <div class="search">
        <Search :size="16" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          aria-label="Search products"
          placeholder="Search products"
          @keydown.esc="clearSearch"
        />
      </div>
      <div v-if="matchingProducts.length" class="options">
        <label v-for="product in matchingProducts" :key="product.id">
          <input v-model="productIds" type="checkbox" :value="product.id" />
          <img
            v-if="product.imageUrl"
            :src="product.imageUrl"
            alt=""
            loading="lazy"
          />
          {{ product.name }}
        </label>
      </div>
      <p v-else role="status">No products match your search.</p>
      <EditorProductOrder
        v-if="productIds.length"
        v-model="productIds"
        :products="products"
        :disabled="sortBy !== 'default'"
      />
    </template>
    <p v-else>No products in the catalog.</p>
  </div>
</template>

<style scoped>
.picker {
  display: grid;
  gap: 8px;
  font-size: 13px;
}

.heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-weight: 550;
}

.count {
  margin-right: auto;
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border: 1px solid var(--color-border);
  border-radius: 7px;
}

.search:focus-within {
  border-color: var(--color-primary);
  outline: 3px solid var(--color-primary-light);
}

.search svg {
  color: var(--color-text-muted);
}

input[type='search'] {
  flex: 1;
  min-width: 0;
  height: 38px;
  padding: 0;
  border: 0;
  outline: none;
}

.options {
  max-height: 208px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: 7px;
}

label {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 8px 10px;
  overflow-wrap: anywhere;
  cursor: pointer;
}

label:hover {
  background-color: var(--color-hover);
}

label:has(:checked) {
  background-color: var(--color-primary-light);
}

input[type='checkbox'] {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}

input[type='checkbox']:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

img {
  width: 32px;
  height: 32px;
  object-fit: cover;
  border-radius: 5px;
}

button {
  padding: 0;
  border: 0;
  color: var(--color-primary);
  background: transparent;
  cursor: pointer;
}

.heading button {
  min-height: 28px;
  font-size: 12px;
}

button:disabled {
  color: var(--color-text-muted);
  cursor: default;
}

button:enabled:hover {
  text-decoration: underline;
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
