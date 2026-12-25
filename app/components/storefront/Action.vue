<script setup lang="ts">
import type { ButtonAction } from '#shared/types/storefront'
import { navigationKey } from '~/types/navigation'

const props = defineProps<{ action: ButtonAction }>()
const emit = defineEmits<{ activate: [] }>()
const navigation = inject(navigationKey)
const targetId = computed(() => {
  const action = props.action
  if (action.type !== 'scroll-to-block' || !action.blockId) return null
  return navigation?.value?.blockTarget(action.blockId)
})

function openCatalog(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
  emit('activate')
  navigation?.value?.openCatalog()
}

async function navigate() {
  emit('activate')
  await nextTick()
  if (!targetId.value) return
  const target = document.getElementById(targetId.value)
  if (!target) return
  target.focus({ preventScroll: true })
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  target.scrollIntoView({
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
  })
}
</script>

<template>
  <a v-if="targetId" :href="`#${targetId}`" @click.prevent="navigate">
    <slot />
  </a>
  <button
    v-else-if="navigation && action.type === 'view-catalog'"
    type="button"
    @click="openCatalog"
  >
    <slot />
  </button>
  <span v-else><slot /></span>
</template>

<style scoped>
button {
  padding: 0;
  background: transparent;
  border: 0;
  cursor: pointer;
  text-align: inherit;
}

a,
button {
  color: inherit;
  text-decoration: none;
}

a:hover,
button:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

a:focus-visible,
button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
</style>
