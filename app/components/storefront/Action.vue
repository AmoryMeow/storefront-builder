<script setup lang="ts">
import type { ButtonAction } from '#shared/types/storefront'
import { cartKey } from '~/types/cart'
import { navigationKey } from '~/types/navigation'

const props = defineProps<{ action: ButtonAction }>()
const emit = defineEmits<{ activate: [] }>()
const navigation = inject(navigationKey, null)
const cart = inject(cartKey)
const productId = computed(() =>
  props.action.type === 'add-to-cart' ? props.action.productId : null,
)
const canAdd = computed(
  () => productId.value && cart?.value?.canAdd(productId.value),
)
const targetId = computed(() => {
  const action = props.action
  if (action.type !== 'scroll-to-block' || !action.blockId) return null
  return navigation?.value?.blockTarget(action.blockId)
})

function addToCart(event: MouseEvent) {
  if (!productId.value || !canAdd.value) return
  if (event.currentTarget instanceof HTMLElement)
    event.currentTarget.focus({ preventScroll: true })
  cart?.value?.add(productId.value)
}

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
    v-else-if="cart && productId"
    type="button"
    :aria-disabled="!canAdd"
    :title="canAdd ? 'Add to cart' : 'Stock limit reached'"
    @click="addToCart"
  >
    <slot v-if="canAdd" />
    <slot v-else name="limit">Stock limit reached</slot>
    <slot name="badge" />
  </button>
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
button:not([aria-disabled='true']):hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

button[aria-disabled='true'] {
  cursor: default;
  opacity: 0.8;
}

a:focus-visible,
button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
</style>
