<script setup lang="ts">
import { Copy, Trash2 } from '@lucide/vue'
import type { StorefrontBlock } from '#shared/types/storefront'
import { blockTypes } from '~/data/blockTypes'

defineProps<{
  kind: StorefrontBlock['kind']
}>()

const emit = defineEmits<{
  duplicate: []
  remove: []
}>()

const heading = defineModel<string>('heading', { required: true })
const textColor = defineModel<string>('textColor', { required: true })
const backgroundColor = defineModel<string>('backgroundColor', {
  required: true,
})

const tabs = ['Content', 'Design'] as const
type Tab = (typeof tabs)[number]

const id = useId()
const activeTab = ref<Tab>('Content')

function focusTab(tab: Tab) {
  activeTab.value = tab
  document.getElementById(`${id}-tab-${tab}`)?.focus()
}

function moveTab(offset: number) {
  const index = tabs.indexOf(activeTab.value)
  const next = tabs[(index + offset + tabs.length) % tabs.length]
  if (next) focusTab(next)
}
</script>

<template>
  <div class="inspector-content">
    <header>
      <h3>
        <component :is="blockTypes[kind].icon" :size="18" aria-hidden="true" />
        {{ blockTypes[kind].label }}
      </h3>
      <button
        type="button"
        aria-label="Duplicate block"
        title="Duplicate block"
        @click="emit('duplicate')"
      >
        <Copy :size="17" aria-hidden="true" />
      </button>
      <button
        class="remove"
        type="button"
        aria-label="Remove block"
        title="Remove block"
        @click="emit('remove')"
      >
        <Trash2 :size="17" aria-hidden="true" />
      </button>
    </header>
    <div
      class="tabs"
      role="tablist"
      aria-label="Block settings"
      @keydown.left.prevent="moveTab(-1)"
      @keydown.right.prevent="moveTab(1)"
      @keydown.home.prevent="focusTab('Content')"
      @keydown.end.prevent="focusTab('Design')"
    >
      <button
        v-for="tab in tabs"
        :id="`${id}-tab-${tab}`"
        :key="tab"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab"
        :aria-controls="`${id}-panel-${tab}`"
        :tabindex="activeTab === tab ? 0 : -1"
        @click="activeTab = tab"
      >
        {{ tab }}
      </button>
    </div>
    <div
      v-show="activeTab === 'Content'"
      :id="`${id}-panel-Content`"
      class="fields"
      role="tabpanel"
      :aria-labelledby="`${id}-tab-Content`"
    >
      <UiTextField
        v-model="heading"
        label="Heading"
        placeholder="Enter a heading"
        :max-length="90"
      />
      <slot />
    </div>
    <div
      v-show="activeTab === 'Design'"
      :id="`${id}-panel-Design`"
      class="fields"
      role="tabpanel"
      :aria-labelledby="`${id}-tab-Design`"
    >
      <slot name="design" />
      <UiColorField v-model="textColor" label="Text color" />
      <UiColorField v-model="backgroundColor" label="Background color" />
    </div>
  </div>
</template>

<style scoped>
.inspector-content,
.fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}

.inspector-content {
  margin-top: 20px;
}

header,
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
}

header {
  gap: 2px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--color-border);
}

header button {
  display: grid;
  place-items: center;
  width: 36px;
  min-height: 36px;
}

h3 {
  margin-right: auto;
  font-size: 14px;
  font-weight: 600;
}

.remove {
  color: var(--color-danger);
}

.tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 3px;
  gap: 2px;
  border-radius: 9px;
  background: #f1f1f5;
}

button {
  min-height: 32px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

button:hover {
  background: var(--color-hover);
}

button[aria-selected='true'] {
  background: var(--color-surface);
  color: var(--color-primary);
  box-shadow: 0 1px 4px #19183120;
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
}
</style>
