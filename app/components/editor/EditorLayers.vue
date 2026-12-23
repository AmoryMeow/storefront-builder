<script setup lang="ts">
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

defineProps<{
  blocks: StorefrontBlock[]
  selectedBlockId: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <ol v-if="blocks.length">
    <li v-for="block in blocks" :key="block.id">
      <button
        :id="`layer-${block.id}`"
        type="button"
        :aria-pressed="selectedBlockId === block.id"
        :disabled="block.hidden"
        @click="emit('select', block.id)"
      >
        <component
          :is="blockTypes[block.kind].icon"
          :size="18"
          aria-hidden="true"
        />
        <span>
          <span class="title">{{ block.title || 'Untitled' }}</span>
          <span class="type">{{ blockTypes[block.kind].label }}</span>
        </span>
      </button>
    </li>
  </ol>
  <p v-else class="empty">No blocks yet.</p>
</template>

<style scoped>
ol {
  margin: 12px -8px 0;
  padding: 0;
  list-style: none;
}

li {
  display: grid;
  margin-bottom: 3px;
}

button {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

button:enabled:hover {
  background: var(--color-hover);
}

button[aria-pressed='true'],
button[aria-pressed='true']:hover {
  background: var(--color-primary-light);
  color: var(--color-primary-hover);
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
}

button:disabled {
  opacity: 0.55;
  cursor: default;
}

svg {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

button[aria-pressed='true'] svg {
  color: inherit;
}

.title {
  display: block;
  margin-bottom: 3px;
  font-weight: 500;
}

.type,
.empty {
  font-size: 12px;
  color: var(--color-text-muted);
}

.empty {
  margin-top: 20px;
}
</style>
