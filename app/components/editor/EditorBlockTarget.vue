<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

const props = defineProps<{
  label: string
  blocks: readonly StorefrontBlock[]
}>()

const target = defineModel<string | null>({ required: true })
const unavailable = computed(
  () =>
    target.value !== null &&
    !props.blocks.some((block) => block.id === target.value),
)
</script>

<template>
  <label>
    {{ label }}
    <select v-model="target">
      <option :value="null">Choose a block</option>
      <option v-if="unavailable" :value="target" disabled>
        Unavailable block
      </option>
      <option
        v-for="(block, index) in blocks"
        :key="block.id"
        :value="block.id"
      >
        {{ index + 1 }}.
        {{ block.title.trim() || blockTypes[block.kind].label }}
      </option>
    </select>
    <span v-if="!blocks.length" role="status">No other visible blocks.</span>
  </label>
</template>

<style scoped>
label {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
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

span {
  color: var(--color-text-muted);
  font-weight: 400;
}
</style>
