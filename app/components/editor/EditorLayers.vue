<script setup lang="ts">
import { Eye, EyeOff, Plus } from '@lucide/vue'
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

defineProps<{
  blocks: StorefrontBlock[]
  selectedBlockId: string | null
}>()

const emit = defineEmits<{
  add: [kind: StorefrontBlock['kind']]
  select: [id: string]
  toggleVisibility: [id: string]
}>()

const picker = useTemplateRef('picker')
const trigger = useTemplateRef('trigger')

function add(kind: StorefrontBlock['kind']) {
  if (picker.value) picker.value.open = false
  emit('add', kind)
}

function cancel(event: KeyboardEvent) {
  if (!picker.value?.open) return
  event.stopPropagation()
  picker.value.open = false
  trigger.value?.focus()
}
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
  <details
    ref="picker"
    @keydown.esc="cancel"
    @toggle="picker?.open && picker.scrollIntoView({ block: 'nearest' })"
  >
    <summary ref="trigger">
      <Plus :size="18" aria-hidden="true" />
      Add block
    </summary>
    <EditorBlockPicker @add="add" />
  </details>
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

button,
summary {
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

button:focus-visible,
summary:focus-visible {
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

details {
  margin-top: 14px;
}

summary {
  justify-content: center;
  gap: 6px;
  border: 1px dashed var(--color-primary);
  color: var(--color-primary);
  font-weight: 550;
}

summary::-webkit-details-marker {
  display: none;
}

summary:hover,
details[open] summary {
  background: var(--color-primary-light);
}

summary svg {
  color: inherit;
}

details[open] summary svg {
  transform: rotate(45deg);
}
</style>
