<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'

defineProps<{
  title: string
}>()
</script>

<template>
  <details open>
    <summary>
      <h4>
        {{ title }}
        <ChevronRight :size="16" aria-hidden="true" />
      </h4>
    </summary>
    <div class="fields">
      <slot />
    </div>
  </details>
</template>

<style scoped>
details + details {
  border-top: 1px solid var(--color-border);
}

summary {
  list-style: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

summary:hover {
  color: var(--color-text);
}

summary:focus-visible {
  outline: 2px solid var(--color-primary);
  border-radius: 6px;
}

h4 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

details[open] summary svg {
  transform: rotate(90deg);
}

.fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  padding-bottom: 20px;
}
</style>
