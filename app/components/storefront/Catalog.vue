<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import type { ProductSort } from '#shared/types/product'
import { createProductCardSettings } from '#shared/utils/productCardSettings'
import { searchProducts } from '#shared/utils/searchProducts'
import { selectProducts } from '#shared/utils/selectProducts'
import { sortProducts } from '#shared/utils/sortProducts'

defineEmits<{ back: [] }>()

const backButton = useTemplateRef('backButton')
const store = useStoreProfile()
const catalog = useProductCatalog({ immediate: false })
const products = computed(() => catalog.data.value ?? [])
const card = { ...createProductCardSettings(), showCategory: true }
const search = ref('')
const categoryIds = ref<string[]>([])
const sortBy = ref<ProductSort>('default')

const categories = computed(() => {
  const names = new Map<string, string>()
  for (const product of products.value) {
    if (product.categoryName)
      names.set(product.categoryId, product.categoryName)
  }
  return Array.from(names, ([id, name]) => ({ id, name }))
})

const matchingProducts = computed(() => {
  const selection = selectProducts(products.value, {
    type: 'filtered',
    categories: { mode: 'include', ids: categoryIds.value },
  })
  return searchProducts(selection, search.value)
})
const visibleProducts = computed(() =>
  sortProducts(matchingProducts.value, sortBy.value),
)

onMounted(() => {
  backButton.value?.focus()
  if (catalog.status.value === 'idle') catalog.execute()
})

function retry() {
  if (store.error.value) store.refresh()
  if (catalog.error.value) catalog.refresh()
}
</script>

<template>
  <div class="catalog-page">
    <header>
      <button ref="backButton" type="button" @click="$emit('back')">
        <ArrowLeft :size="17" aria-hidden="true" />
        Back to storefront
      </button>
      <p v-if="store.data.value" class="brand">{{ store.data.value.name }}</p>
      <StorefrontCartIndicator />
    </header>
    <section>
      <div class="heading">
        <h2>All products</h2>
        <span v-if="catalog.status.value === 'success'" role="status">
          {{ visibleProducts.length }}
          {{ visibleProducts.length === 1 ? 'item' : 'items' }}
        </span>
      </div>
      <div v-if="catalog.error.value || store.error.value" role="alert">
        Could not load the catalog.
        <button type="button" @click="retry">Try again</button>
      </div>
      <p
        v-else-if="catalog.status.value !== 'success' || !store.data.value"
        role="status"
      >
        Loading products…
      </p>
      <p v-else-if="!products.length">This store has no products yet.</p>
      <template v-else>
        <StorefrontCatalogFilters
          v-model:search="search"
          v-model:category-ids="categoryIds"
          v-model:sort-by="sortBy"
          :categories="categories"
        />
        <p v-if="!visibleProducts.length" class="empty">
          No matching products. Try another name or clear the filters.
        </p>
        <div v-else class="products">
          <StorefrontProductCard
            v-for="product in visibleProducts"
            :key="product.id"
            :product="product"
            :currency="store.data.value.currency"
            :settings="card"
          />
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.catalog-page {
  container-type: inline-size;
  min-height: 100%;
  margin-inline: auto;
  color: #281c15;
  background: #fffdf8;
  overflow-wrap: anywhere;
}

header,
.heading {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

header {
  position: sticky;
  top: 0;
  z-index: 1;
  background: inherit;
  align-items: center;
  padding: 16px 44px;
  border-bottom: 1px solid #281c1526;
}

button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 14px;
  font-weight: 550;
  white-space: nowrap;
  cursor: pointer;
}

button:hover,
[role='alert'] button {
  text-decoration: underline;
  text-underline-offset: 3px;
}

button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

.brand {
  margin-left: auto;
  text-align: right;
  font:
    710 26px / 1.1 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1.2px;
}

section {
  padding: 36px 44px 60px;
}

.heading {
  align-items: baseline;
  margin-bottom: 24px;
}

h2 {
  font:
    520 42px / 1.15 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1.8px;
}

.heading span {
  white-space: nowrap;
  opacity: 0.7;
}

.empty {
  padding-block: 36px;
  text-align: center;
  line-height: 1.6;
}

.products {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 32px 18px;
}

@container (max-width: 900px) {
  header,
  section {
    padding-inline: 28px;
  }

  .products {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@container (max-width: 620px) {
  header {
    gap: 10px;
    padding: 8px 16px;
  }

  button {
    gap: 5px;
    font-size: 12px;
  }

  .brand {
    font-size: 19px;
    letter-spacing: -0.8px;
  }

  section {
    padding: 24px 16px 40px;
  }

  .heading {
    margin-bottom: 18px;
  }

  h2 {
    font-size: 30px;
    letter-spacing: -1px;
  }

  .products {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px 12px;
  }
}

@container (max-width: 350px) {
  header {
    gap: 8px;
  }

  .brand {
    font-size: 17px;
  }
}
</style>
