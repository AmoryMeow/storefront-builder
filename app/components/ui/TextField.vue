<script setup lang="ts">
defineProps<{
  label: string
  placeholder: string
  maxLength: number
  rows?: number
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <label>
    <span>{{ label }}</span>
    <span class="count" aria-hidden="true"
      >{{ model.length }} / {{ maxLength }}</span
    >
    <textarea
      v-if="rows"
      v-model="model"
      :rows="rows"
      :maxlength="maxLength"
      :placeholder="placeholder"
    />
    <input
      v-else
      v-model="model"
      type="text"
      :maxlength="maxLength"
      :placeholder="placeholder"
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

.count {
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}

input,
textarea {
  grid-column: 1 / -1;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid var(--color-border);
  border-radius: 7px;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}

textarea {
  resize: vertical;
}

input:focus,
textarea:focus {
  border-color: var(--color-primary);
  outline: 3px solid var(--color-primary-light);
}
</style>
