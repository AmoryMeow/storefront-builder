<script setup lang="ts">
import { ChevronDown, Search } from '@lucide/vue'
import type { Category, ProductSort } from '#shared/types/product'
import { productSortLabels } from '~/data/productSortLabels'

defineProps<{ categories: readonly Category[] }>()

const search = defineModel<string>('search', { required: true })
const categoryIds = defineModel<string[]>('categoryIds', { required: true })
const sortBy = defineModel<ProductSort>('sortBy', { required: true })
const searchInput = useTemplateRef('searchInput')

function clearSearch(event: KeyboardEvent) {
  if (!search.value) return
  event.stopPropagation()
  search.value = ''
}

function clearFilters() {
  search.value = ''
  categoryIds.value = []
  searchInput.value?.focus()
}
</script>

<template>
  <div class="filters">
    <label class="search">
      <Search :size="17" aria-hidden="true" />
      <input
        ref="searchInput"
        v-model="search"
        type="search"
        aria-label="Search products"
        placeholder="Search products"
        @keydown.esc="clearSearch"
      />
    </label>
    <label class="sort">
      Sort by
      <select v-model="sortBy">
        <option
          v-for="(label, value) in productSortLabels"
          :key="value"
          :value="value"
        >
          {{ label }}
        </option>
      </select>
      <ChevronDown :size="16" aria-hidden="true" />
    </label>
    <div class="categories" role="group" aria-label="Categories">
      <label v-for="category in categories" :key="category.id">
        <input v-model="categoryIds" type="checkbox" :value="category.id" />
        <span>{{ category.name }}</span>
      </label>
      <button
        type="button"
        :disabled="!categoryIds.length && !search"
        @click="clearFilters"
      >
        Clear filters
      </button>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 16px;
  margin-bottom: 24px;
}

.search,
.sort {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search,
select {
  border: 1px solid #281c1540;
  border-radius: 8px;
  background: #fff;
}

.search {
  max-width: 380px;
  padding-inline: 13px;
}

.search input {
  flex: 1;
  min-width: 0;
  height: 42px;
  padding: 0;
  border: 0;
  outline: none;
}

.sort {
  position: relative;
  font-size: 13px;
}

select {
  appearance: none;
  height: 44px;
  padding: 0 36px 0 12px;
  cursor: pointer;
}

.sort svg {
  position: absolute;
  right: 12px;
  pointer-events: none;
}

.categories {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
}

.categories label {
  position: relative;
  cursor: pointer;
}

.categories input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.categories span {
  display: block;
  padding: 8px 15px;
  border: 1px solid #281c1540;
  border-radius: 24px;
}

.categories label:hover span {
  border-color: currentColor;
}

input:checked + span {
  color: #fffdf8;
  background: #281c15;
}

button {
  padding: 0 8px;
  min-height: 34px;
  border: 0;
  background: transparent;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  text-decoration: none;
  cursor: default;
}

.search:focus-within,
input:focus-visible + span,
select:focus-visible,
button:focus-visible {
  outline: 2px solid #281c15;
  outline-offset: 2px;
}

@container (max-width: 550px) {
  .filters {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    margin-bottom: 18px;
  }

  .search {
    max-width: none;
  }

  select {
    flex: 1;
  }

  .categories {
    font-size: 12px;
    gap: 6px;
  }

  .categories span {
    padding-inline: 10px;
  }
}
</style>
