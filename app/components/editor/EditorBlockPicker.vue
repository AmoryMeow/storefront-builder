<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

const emit = defineEmits<{
  add: [kind: StorefrontBlock['kind']]
}>()
</script>

<template>
  <div class="options">
    <button
      v-for="(type, kind) in blockTypes"
      :key="kind"
      type="button"
      @click="emit('add', kind)"
    >
      <component :is="type.icon" :size="18" aria-hidden="true" />
      {{ type.label }}
    </button>
  </div>
</template>

<style scoped>
.options {
  display: grid;
  gap: 6px;
  margin-top: 6px;
}

button {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 10px 8px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}

button:hover {
  background: var(--color-hover);
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
}

svg {
  color: var(--color-text-muted);
}
</style>
