<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'
import { areaTypes } from '~/data/blockTypes'
import type { AreaKind } from '~/types/layer'

const props = defineProps<{
  kind: AreaKind
  hidden: boolean
  selected: boolean
}>()

defineEmits<{
  select: []
  toggle: []
}>()

const area = computed(() => areaTypes[props.kind])
</script>

<template>
  <div class="area" :class="{ selected }">
    <button
      :id="`layer-${kind}`"
      type="button"
      :disabled="hidden"
      :aria-pressed="selected"
      @click="$emit('select')"
    >
      <component :is="area.icon" :size="17" aria-hidden="true" />
      {{ area.label }}
    </button>
    <button
      type="button"
      :aria-label="`${hidden ? 'Show' : 'Hide'} ${area.label}`"
      :title="hidden ? 'Show area' : 'Hide area'"
      @click="$emit('toggle')"
    >
      <component :is="hidden ? EyeOff : Eye" :size="17" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.area {
  display: grid;
  grid-template-columns: 1fr 36px;
  margin: 12px -8px 0;
  border-radius: 8px;
}

button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
}

button[aria-pressed] {
  justify-content: flex-start;
  gap: 14px;
  padding-left: 7px;
  color: inherit;
  font-weight: 550;
}

button:enabled:hover {
  background: var(--color-hover);
}

.selected,
.selected button[aria-pressed]:hover {
  color: var(--color-primary-hover);
  background: var(--color-primary-light);
}

button:disabled {
  opacity: 0.55;
  cursor: default;
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
}

@media (max-width: 960px) {
  .area {
    grid-template-columns: 1fr 40px;
  }

  button[aria-pressed] {
    padding-left: 12px;
    gap: 19px;
  }
}
</style>
