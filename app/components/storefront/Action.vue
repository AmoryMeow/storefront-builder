<script setup lang="ts">
import type { ButtonAction } from '#shared/types/storefront'
import { blockTargetKey } from '~/types/navigation'

const props = defineProps<{ action: ButtonAction }>()
const emit = defineEmits<{ activate: [] }>()
const getBlockTarget = inject(blockTargetKey)
const targetId = computed(() => {
  const action = props.action
  if (action.type !== 'scroll-to-block' || !action.blockId) return null
  return getBlockTarget?.(action.blockId)
})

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
  <span v-else><slot /></span>
</template>

<style scoped>
a {
  color: inherit;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
</style>
