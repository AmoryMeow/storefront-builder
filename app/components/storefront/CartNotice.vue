<script setup lang="ts">
import { Check } from '@lucide/vue'

const props = defineProps<{ count: number; persistent: boolean }>()
const emit = defineEmits<{ view: [] }>()
const added = ref(false)
const hovered = ref(false)
const focused = ref(false)
const nearBottom = ref(false)
let trigger: HTMLElement | null = null

watch(
  [() => props.count, hovered, focused],
  ([count], [previous], onCleanup) => {
    if (count !== previous) {
      added.value = count > previous
      const active = document.activeElement
      trigger = active instanceof HTMLButtonElement ? active : null
      nearBottom.value =
        !!trigger &&
        window.innerHeight - trigger.getBoundingClientRect().bottom < 80
    }
    if (!added.value || hovered.value || focused.value) return
    const timeout = setTimeout(() => {
      added.value = false
    }, 5000)
    onCleanup(() => clearTimeout(timeout))
  },
)

function viewCart() {
  trigger?.focus({ preventScroll: true })
  emit('view')
}
</script>

<template>
  <div
    :class="{ 'at-top': added && nearBottom }"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
  >
    <span role="status">
      <template v-if="added">
        <Check :size="16" aria-hidden="true" />
        Added to cart · {{ count }} {{ count === 1 ? 'item' : 'items' }}
      </template>
    </span>
    <button
      v-if="added || (persistent && count)"
      type="button"
      aria-haspopup="dialog"
      @focus="focused = true"
      @blur="focused = false"
      @click="viewCart"
    >
      View cart<template v-if="!added"> ({{ count }})</template>
    </button>
  </div>
</template>

<style scoped>
div,
span {
  display: flex;
  align-items: center;
}

div:has(button) {
  max-width: calc(100% - 24px);
  padding-inline: 14px;
  border-radius: 10px;
  background: #281c15;
  color: #fffdf8;
  box-shadow: 0 3px 12px #281c1526;
  font-size: 13px;
  font-weight: 550;
}

div.at-top {
  align-self: start;
  margin-top: 12px;
}

span:not(:empty) {
  gap: 6px;
  margin-right: 14px;
}

button {
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-weight: 650;
  white-space: nowrap;
  text-decoration: underline;
  text-underline-offset: 3px;
}

button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
</style>
