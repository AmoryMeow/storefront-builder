<script setup lang="ts">
defineProps<{
  label: string
  disabled?: boolean
}>()

const model = defineModel<boolean>()
</script>

<template>
  <label>
    {{ label }}
    <input v-model="model" type="checkbox" :disabled="disabled" />
  </label>
</template>

<style scoped>
label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  font-size: 13px;
  font-weight: 550;
  cursor: pointer;
}

input {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}

input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

label:has(:disabled) {
  color: var(--color-text-muted);
  cursor: default;
}
</style>
