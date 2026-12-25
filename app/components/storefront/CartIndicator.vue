<script setup lang="ts">
import { ShoppingBag } from '@lucide/vue'
import { cartKey } from '~/types/cart'

const cart = inject(cartKey)
const count = computed(() => cart?.value?.itemCount.value ?? 0)

function openCart(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
  cart?.value?.open()
}
</script>

<template>
  <span class="cart-indicator">
    <button
      v-if="cart"
      type="button"
      aria-haspopup="dialog"
      :aria-label="`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`"
      @click="openCart"
    >
      <ShoppingBag :size="21" aria-hidden="true" />
      <StorefrontCartCount :count="count" />
    </button>
    <ShoppingBag v-else :size="21" role="img" aria-label="Shopping bag" />
  </span>
</template>

<style scoped>
.cart-indicator {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
}

button {
  display: flex;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

button::before {
  content: '';
  position: absolute;
  inset: -10px;
}

button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 5px;
}

.count {
  top: -9px;
  right: -9px;
}
</style>
