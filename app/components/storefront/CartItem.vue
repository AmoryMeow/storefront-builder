<script setup lang="ts">
import { ImageOff, Minus, Plus } from '@lucide/vue'
import type { Product } from '#shared/types/product'

defineProps<{
  product: Product
  quantity: number
  unitPrice: number
  subtotal: number
  priceFormat: Intl.NumberFormat
}>()

const emit = defineEmits<{
  'update:quantity': [quantity: number]
  remove: []
}>()
const failedImageUrl = ref<string | null>(null)
</script>

<template>
  <div class="item">
    <div class="photo">
      <img
        v-if="product.imageUrl && product.imageUrl !== failedImageUrl"
        :src="product.imageUrl"
        alt=""
        @error="failedImageUrl = product.imageUrl"
      />
      <ImageOff v-else :size="20" aria-hidden="true" />
    </div>
    <div class="details">
      <h3>{{ product.name }}</h3>
      <strong>{{ priceFormat.format(subtotal) }}</strong>
      <p>
        {{ priceFormat.format(unitPrice) }}
        <del v-if="product.discountPrice !== null">{{
          priceFormat.format(product.price)
        }}</del>
        each
      </p>
      <div class="controls">
        <div
          class="quantity"
          role="group"
          :aria-label="`Quantity of ${product.name}`"
        >
          <button
            type="button"
            :aria-label="`Decrease quantity of ${product.name}`"
            :aria-disabled="quantity === 1"
            @click="quantity > 1 && emit('update:quantity', quantity - 1)"
          >
            <Minus :size="15" aria-hidden="true" />
          </button>
          <output>{{ quantity }}</output>
          <button
            type="button"
            :aria-label="`Increase quantity of ${product.name}`"
            :aria-disabled="quantity >= product.stock"
            @click="
              quantity < product.stock && emit('update:quantity', quantity + 1)
            "
          >
            <Plus :size="15" aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          class="remove"
          :aria-label="`Remove ${product.name}`"
          @click="emit('remove')"
        >
          Remove
        </button>
      </div>
      <p v-if="quantity >= product.stock" role="status">Stock limit reached</p>
    </div>
  </div>
</template>

<style scoped>
.item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding-block: 22px;
}

.photo {
  display: grid;
  place-items: center;
  flex: none;
  width: 94px;
  aspect-ratio: 1;
  border-radius: 10px;
  overflow: hidden;
  background: #f2eee8;
}

img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.details {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 6px 10px;
  overflow-wrap: anywhere;
}

h3,
strong {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.3px;
}

p,
.controls {
  grid-column: 1 / -1;
}

p {
  color: #675e52;
  font-size: 13px;
}

del {
  margin-inline: 3px;
}

.controls,
.quantity {
  display: flex;
  align-items: center;
}

.controls {
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.quantity {
  border: 1px solid #281c1540;
  border-radius: 24px;
}

output {
  min-width: 24px;
  text-align: center;
  font-weight: 550;
}

button {
  display: grid;
  place-items: center;
  min-width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 20px;
  background: transparent;
  cursor: pointer;
}

button[aria-disabled='true'] {
  opacity: 0.35;
  cursor: default;
}

button[aria-disabled='false']:hover {
  background: #f2eee8;
}

button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.remove {
  font-size: 12px;
  color: #675e52;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.remove:hover {
  color: #281c15;
}

@container (max-width: 390px) {
  .item {
    gap: 12px;
    padding-block: 16px;
  }

  .photo {
    width: 72px;
  }

  h3,
  strong {
    font-size: 14px;
  }
}
</style>
