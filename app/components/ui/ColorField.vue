<script setup lang="ts">
defineProps<{
  label: string
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <label>
    {{ label }}
    <span class="control">
      <input v-model="model" type="color" />
      <span aria-hidden="true">{{ model.toUpperCase() }}</span>
    </span>
  </label>
</template>

<style scoped>
label {
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}

.control {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 11px;
  border: 1px solid var(--color-border);
  border-radius: 7px;
  font-size: 14px;
  font-weight: 400;
  cursor: pointer;
}

.control:focus-within {
  border-color: var(--color-primary);
  outline: 3px solid var(--color-primary-light);
}

input {
  width: 32px;
  height: 24px;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  cursor: pointer;
}

input::-webkit-color-swatch-wrapper {
  padding: 0;
}

input::-webkit-color-swatch {
  border: 1px solid #0002;
  border-radius: 4px;
}

input::-moz-color-swatch {
  border: 1px solid #0002;
  border-radius: 4px;
}
</style>
