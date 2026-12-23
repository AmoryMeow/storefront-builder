<script setup lang="ts">
import { Image, LayoutGrid, type LucideIcon } from '@lucide/vue'
import type { StorefrontBlock } from '#shared/types/storefront'

defineProps<{
  blocks: StorefrontBlock[]
}>()

const blockTypes = {
  hero: { icon: Image, label: 'Hero banner' },
  'product-list': { icon: LayoutGrid, label: 'Product list' },
} satisfies Record<StorefrontBlock['kind'], { icon: LucideIcon; label: string }>
</script>

<template>
  <ol v-if="blocks.length">
    <li v-for="block in blocks" :key="block.id">
      <component
        :is="blockTypes[block.kind].icon"
        :size="18"
        aria-hidden="true"
      />
      <div>
        <p>{{ block.title || 'Untitled' }}</p>
        <span>{{ blockTypes[block.kind].label }}</span>
      </div>
    </li>
  </ol>
  <p v-else class="empty">No blocks yet.</p>
</template>

<style scoped>
ol {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-block: 10px;
  overflow-wrap: anywhere;
}

svg {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

li p {
  margin-bottom: 3px;
  font-weight: 500;
}

span,
.empty {
  font-size: 12px;
  color: var(--color-text-muted);
}

.empty {
  margin-top: 20px;
}
</style>
