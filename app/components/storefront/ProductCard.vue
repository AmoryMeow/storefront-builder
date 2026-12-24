<script setup lang="ts">
import { ImageOff } from '@lucide/vue'
import type { Product } from '#shared/types/product'

const props = defineProps<{
  product: Product
  currency: string
  showPrice: boolean
  featured?: boolean
}>()

const failedImageUrl = ref<string | null>(null)
const priceFormat = computed(
  () =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: props.currency,
      trailingZeroDisplay: 'stripIfInteger',
    }),
)
</script>

<template>
  <article :class="{ featured }">
    <div class="photo">
      <img
        v-if="product.imageUrl && product.imageUrl !== failedImageUrl"
        :src="product.imageUrl"
        alt=""
        loading="lazy"
        @error="failedImageUrl = product.imageUrl"
      />
      <div v-else class="placeholder">
        <ImageOff :size="22" aria-hidden="true" />
        No image
      </div>
      <span v-if="product.stock === 0" class="stock">Out of stock</span>
    </div>
    <div>
      <div class="details">
        <h3>{{ product.name }}</h3>
        <p v-if="showPrice" class="price">
          <template v-if="product.discountPrice !== null">
            <strong>{{ priceFormat.format(product.discountPrice) }}</strong>
            <del>{{ priceFormat.format(product.price) }}</del>
          </template>
          <template v-else>{{ priceFormat.format(product.price) }}</template>
        </p>
      </div>
      <p class="description">{{ product.description }}</p>
    </div>
  </article>
</template>

<style scoped>
article {
  container-type: inline-size;
  min-width: 0;
  overflow-wrap: anywhere;
}

.photo {
  display: grid;
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 10px;
  background: #f2eee8;
}

img {
  position: absolute;
  inset: 0;
  place-self: stretch;
  object-fit: cover;
}

.placeholder {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 6px;
  color: #675e52;
  font-size: 12px;
}

.stock {
  position: absolute;
  bottom: 8px;
  left: 8px;
  padding: 5px 9px;
  border-radius: 14px;
  background: #fffdf8;
  color: #281c15;
  font-size: 11px;
  font-weight: 600;
}

.details {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 5px 8px;
  margin: 12px 0 6px;
}

h3 {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.3px;
}

.price {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

strong {
  font-weight: 650;
}

del {
  font-size: 12px;
  opacity: 0.7;
}

.description {
  text-wrap: pretty;
  font-size: 13px;
  line-height: 1.5;
  opacity: 0.8;
}

.featured h3 {
  font:
    520 26px / 1.15 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1px;
}

.featured .price {
  font-size: 17px;
}

.featured .description {
  font-size: 14px;
}

@container (min-width: 400px) {
  .featured .details {
    margin: 18px 0 10px;
  }

  .featured h3 {
    font-size: 32px;
  }

  .featured .description {
    font-size: 16px;
  }
}

@container (max-width: 200px) {
  .details {
    flex-direction: column;
    margin-top: 9px;
  }

  h3,
  .price {
    font-size: 13px;
  }

  .description {
    font-size: 12px;
  }
}
</style>
