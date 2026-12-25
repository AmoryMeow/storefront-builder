<script setup lang="ts">
import { ImageOff } from '@lucide/vue'
import type { Product } from '#shared/types/product'
import type { ProductCardSettings } from '#shared/types/storefront'
import { createPriceFormat } from '#shared/utils/createPriceFormat'

const props = defineProps<{
  product: Product
  currency: string
  settings: ProductCardSettings
  featured?: boolean
}>()

const photo = useTemplateRef('photo')
const failedImageUrl = ref<string | null>(null)
const photoUrl = computed(() => {
  const url = props.product.imageUrl
  return props.settings.showImage && url !== failedImageUrl.value ? url : null
})
const stockLabel = computed(() => {
  if (props.settings.stockStatus === 'hidden') return null
  if (props.product.stock === 0) return 'Out of stock'
  return props.settings.stockStatus === 'always' ? 'In stock' : null
})
const priceFormat = computed(() => createPriceFormat(props.currency))

watch(photo, (image) => {
  if (image?.complete && !image.naturalWidth) {
    failedImageUrl.value = photoUrl.value
  }
})
</script>

<template>
  <article
    :class="{ featured }"
    :aria-label="settings.showName ? undefined : product.name"
  >
    <div v-if="settings.showImage" class="photo">
      <img
        v-if="photoUrl"
        ref="photo"
        :src="photoUrl"
        alt=""
        loading="lazy"
        @error="failedImageUrl = photoUrl"
      />
      <div v-else class="placeholder">
        <ImageOff :size="22" aria-hidden="true" />
        No image
      </div>
      <span v-if="stockLabel" class="stock">{{ stockLabel }}</span>
      <StorefrontProductCartButton v-if="photoUrl" :product="product" />
    </div>
    <div class="info" :class="{ 'without-photo': !photoUrl }">
      <p v-if="settings.showCategory && product.categoryName" class="category">
        {{ product.categoryName }}
      </p>
      <div v-if="settings.showName || settings.showPrice" class="details">
        <h3 v-if="settings.showName">{{ product.name }}</h3>
        <p v-if="settings.showPrice" class="price">
          <template v-if="product.discountPrice !== null">
            <strong>{{ priceFormat.format(product.discountPrice) }}</strong>
            <del v-if="settings.showOriginalPrice">{{
              priceFormat.format(product.price)
            }}</del>
          </template>
          <template v-else>{{ priceFormat.format(product.price) }}</template>
        </p>
      </div>
      <p
        v-if="settings.showDescription && product.description"
        class="description"
      >
        {{ product.description }}
      </p>
      <span v-if="!settings.showImage && stockLabel" class="stock">{{
        stockLabel
      }}</span>
      <StorefrontProductCartButton v-if="!photoUrl" :product="product" />
    </div>
  </article>
</template>

<style scoped>
article {
  display: flex;
  flex-direction: column;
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
  width: 100%;
  height: 100%;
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
  align-self: flex-start;
  padding: 5px 9px;
  border-radius: 14px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  font-size: 11px;
  font-weight: 600;
}

.photo .stock {
  position: absolute;
  top: 8px;
  left: 8px;
  background: #fffdf8;
  color: #281c15;
}

.info {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 6px;
}

.info:empty {
  display: none;
}

.photo + .info {
  margin-top: 12px;
}

.photo .add-to-cart {
  position: absolute;
  right: 8px;
  bottom: 8px;
}

.without-photo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-content: start;
  align-items: center;
}

.without-photo .details {
  display: contents;
}

.without-photo :is(h3, .category, .description, .stock) {
  grid-column: 1 / -1;
  justify-self: start;
}

.without-photo .price,
.without-photo .add-to-cart {
  order: 1;
}

.without-photo .price {
  flex-wrap: wrap;
}

.without-photo .add-to-cart {
  grid-column: 2;
  border: 1px solid #281c1533;
  box-shadow: none;
}

.category {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  opacity: 0.7;
}

.details {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 5px 8px;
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

@container (max-width: 550px) {
  article {
    --cart-button-size: 44px;
  }
}

@container (min-width: 400px) {
  .featured .info {
    gap: 10px;
  }

  .featured .photo + .info {
    margin-top: 18px;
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
  }

  .photo + .info {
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
