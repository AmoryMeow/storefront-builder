<script setup lang="ts">
const props = defineProps<{
  label: string
  title?: string
  selected: boolean
  preview: boolean
}>()

const emit = defineEmits<{ select: [] }>()

function select(event: MouseEvent) {
  if (props.preview) return
  if (event.target instanceof Element && event.target.closest('button, a'))
    return
  emit('select')
}
</script>

<template>
  <div
    :class="{ frame: !preview, selected: !preview && selected }"
    @click="select"
  >
    <button
      v-if="!preview"
      class="label"
      type="button"
      :aria-label="title ? `Select ${label}: ${title}` : `Select ${label}`"
      :aria-pressed="selected"
      @click.stop="emit('select')"
    >
      {{ label }}
    </button>
    <slot />
  </div>
</template>

<style scoped>
.frame {
  position: relative;
  scroll-margin-top: 12px;
  cursor: pointer;
}

.frame.compact,
.frame.header {
  scroll-margin-top: 28px;
}

.frame:not(.selected):is(:hover, :has(.label:focus-visible)) {
  z-index: 1;
  outline: 1px solid var(--color-primary);
}

.frame.selected {
  z-index: 2;
  outline: 2px solid var(--color-primary);
}

.label {
  position: absolute;
  top: -1px;
  left: -1px;
  z-index: 1;
  padding: 4px 9px;
  border: 0;
  border-bottom-right-radius: 6px;
  color: #fff;
  background: var(--color-primary);
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;
  opacity: 0;
}

.selected .label,
.frame:hover .label,
.label:focus-visible {
  opacity: 1;
}

.label:focus-visible {
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}

.compact .label,
.header .label {
  top: auto;
  bottom: 100%;
  border-radius: 6px 6px 0 0;
}

.compact + .compact .label,
.header + .compact .label {
  inset: 0;
  border-radius: 0;
  color: transparent;
  background: transparent;
}

@container (max-width: 550px) {
  .label {
    padding: 2px 7px;
    font-size: 11px;
  }
}

.footer {
  scroll-margin-bottom: 28px;
}

.footer .label {
  top: 100%;
  border-radius: 0 0 6px 6px;
}

:is(.header, .footer, .compact):not(.selected, :hover, :focus-within) .label {
  pointer-events: none;
}
</style>
