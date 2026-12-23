<script setup lang="ts">
defineProps<{
  label: string
  min: number
  max: number
}>()

const model = defineModel<number>({ required: true })
</script>

<template>
  <label>
    <span>{{ label }}</span>
    <span class="value" aria-hidden="true">{{ model }}%</span>
    <input
      v-model.number="model"
      type="range"
      :min="min"
      :max="max"
      :aria-valuetext="`${model}%`"
    />
  </label>
</template>

<style scoped>
label {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}

.value {
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

input {
  grid-column: 1 / -1;
  min-width: 0;
  height: 24px;
  margin: 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}

input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 6px;
}
</style>
