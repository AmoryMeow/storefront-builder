<script setup lang="ts">
import type { Category, CategoryFilter } from '#shared/types/product'

defineProps<{
  categories: readonly Category[]
}>()

const filter = defineModel<CategoryFilter>()
const modes = ['include', 'exclude'] as const
const mode = computed<CategoryFilter['mode']>({
  get: () => filter.value?.mode ?? 'include',
  set: (mode) => {
    filter.value = { mode, ids: [...(filter.value?.ids ?? [])] }
  },
})
const selectedIds = computed<string[]>({
  get: () => filter.value?.ids ?? [],
  set: (ids) => {
    filter.value = { mode: mode.value, ids }
  },
})
</script>

<template>
  <fieldset>
    <legend>Categories</legend>
    <UiSegmentedControl
      v-model="mode"
      class="modes"
      :options="modes"
      aria-label="Category filter mode"
    />
    <label v-for="category in categories" :key="category.id">
      <input v-model="selectedIds" type="checkbox" :value="category.id" />
      {{ category.name }}
    </label>
    <p v-if="!selectedIds.length">All categories are shown.</p>
  </fieldset>
</template>

<style scoped>
fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 13px;
}

legend {
  padding: 0;
  font-weight: 550;
}

.modes {
  display: grid;
  margin: 8px 0;
  text-transform: capitalize;
}

label {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  overflow-wrap: anywhere;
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

p {
  margin-top: 6px;
  color: var(--color-text-muted);
}
</style>
