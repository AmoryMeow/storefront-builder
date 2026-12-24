<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

defineProps<{
  blocks: StorefrontBlock[]
  selectedBlockId: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
  toggleVisibility: [id: string]
}>()
</script>

<template>
  <ol v-if="blocks.length">
    <li
      v-for="block in blocks"
      :key="block.id"
      :class="{ selected: selectedBlockId === block.id }"
    >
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
      <button
        class="visibility"
        type="button"
        :aria-label="`${block.hidden ? 'Show' : 'Hide'} ${block.title || blockTypes[block.kind].label}`"
        :title="block.hidden ? 'Show block' : 'Hide block'"
        @click="emit('toggleVisibility', block.id)"
      >
        <component
          :is="block.hidden ? EyeOff : Eye"
          :size="17"
          aria-hidden="true"
        />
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
  grid-template-columns: minmax(0, 1fr) 36px;
  align-items: center;
  margin-bottom: 3px;
  border-radius: 8px;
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

.selected,
.selected button[aria-pressed]:hover {
  background: var(--color-primary-light);
  color: var(--color-primary-hover);
}

.visibility {
  justify-content: center;
  height: 36px;
}

.selected .visibility:hover {
  background: var(--color-surface);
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

.selected svg,
.visibility:hover svg {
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
