<script setup lang="ts" generic="T extends string | number">
defineProps<{
  options: readonly T[]
}>()

const model = defineModel<NoInfer<T>>({ required: true })
const groupName = useId()
</script>

<template>
  <div class="segmented-control" role="radiogroup">
    <label v-for="option in options" :key="option" class="segment">
      <input v-model="model" type="radio" :name="groupName" :value="option" />
      <span class="content">
        <slot :option="option" :selected="model === option">{{ option }}</slot>
      </span>
    </label>
  </div>
</template>

<style scoped>
.segmented-control {
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 2px;
  padding: 3px;
  border-radius: 9px;
  background-color: #f1f1f5;
}

.segment {
  position: relative;
  cursor: pointer;
}

input {
  position: absolute;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.content {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: var(--segment-min-height, 32px);
  padding: 0 var(--segment-padding, 14px);
  border-radius: 7px;
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 500;
}

.segment:hover input:not(:checked) + .content {
  color: var(--color-text);
  background-color: var(--color-hover);
}

input:checked + .content {
  color: var(--color-primary);
  background-color: var(--color-surface);
  box-shadow: 0 1px 4px #19183120;
}

input:focus-visible + .content {
  outline: 2px solid var(--color-primary);
}
</style>
