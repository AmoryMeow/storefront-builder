<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

defineProps<{
  kind: StorefrontBlock['kind']
}>()

const heading = defineModel<string>('heading', { required: true })
</script>

<template>
  <div class="inspector-content">
    <h3>
      <component :is="blockTypes[kind].icon" :size="18" aria-hidden="true" />
      {{ blockTypes[kind].label }}
    </h3>
    <UiTextField
      v-model="heading"
      label="Heading"
      placeholder="Enter a heading"
      :max-length="90"
    />
    <slot />
  </div>
</template>

<style scoped>
.inspector-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  margin-top: 20px;
}

h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-border);
  font-size: 14px;
  font-weight: 600;
}
</style>
