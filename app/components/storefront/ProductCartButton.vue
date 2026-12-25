<script setup lang="ts">
import { Check, Plus } from '@lucide/vue'
import type { Product } from '#shared/types/product'
import { cartKey } from '~/types/cart'

const props = defineProps<{ product: Product }>()
const cart = inject(cartKey)
const quantity = computed(() => cart?.value?.quantityFor(props.product.id) ?? 0)
</script>

<template>
  <StorefrontAction
    v-if="product.stock > 0"
    class="add-to-cart"
    :action="{ type: 'add-to-cart', productId: product.id }"
    :aria-description="
      quantity ? `${product.name}, ${quantity} in cart` : product.name
    "
  >
    <Plus :size="20" aria-hidden="true" />
    <template #limit>
      <Check :size="18" aria-hidden="true" />
    </template>
    <template #badge>
      <StorefrontCartCount :count="quantity" />
    </template>
  </StorefrontAction>
</template>

<style scoped>
.add-to-cart {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--cart-button-size, 36px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fffdf8;
  color: #281c15;
  box-shadow: 0 1px 5px #281c1526;
}

.count {
  top: -5px;
  right: calc(100% - 13px);
}

.add-to-cart[aria-disabled='false']:hover,
.add-to-cart[aria-disabled='true'] {
  background: #281c15;
  color: #fffdf8;
  opacity: 1;
}

.add-to-cart:focus-visible {
  outline-offset: -3px;
}
</style>
