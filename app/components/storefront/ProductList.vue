<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import type { ProductListBlock } from '#shared/types/storefront'
import { hasProductCardText } from '#shared/utils/productCardSettings'
import { selectProducts } from '#shared/utils/selectProducts'
import { sortProducts } from '#shared/utils/sortProducts'

const props = defineProps<{
  block: ProductListBlock
}>()

const [store, catalog] = await Promise.all([
  useFetch('/api/store'),
  useProductCatalog(),
])

const selectedProducts = computed(() =>
  selectProducts(catalog.data.value ?? [], props.block.source),
)
const sortedProducts = computed(() =>
  sortProducts(selectedProducts.value, props.block.sortBy),
)
const products = computed(() => {
  const limit = props.block.productLimit
  return limit === null
    ? sortedProducts.value
    : sortedProducts.value.slice(0, limit)
})

const hasText = computed(() => hasProductCardText(props.block.card))
const isCarousel = computed(() => props.block.layout === 'carousel')
const track = useTemplateRef('track')
const trackId = useId()
const trackWidth = ref(0)
const canGoBack = ref(false)
const canGoForward = ref(false)
const showControls = computed(
  () =>
    isCarousel.value &&
    !!track.value &&
    (canGoBack.value || canGoForward.value),
)

function updateNavigation() {
  const element = track.value
  if (!element) return

  canGoBack.value = element.scrollLeft > 1
  canGoForward.value =
    element.scrollLeft + element.clientWidth < element.scrollWidth - 1
}

watch(
  [track, isCarousel, products],
  ([element, carousel], _, onCleanup) => {
    if (!element || !carousel) return

    const observer = new ResizeObserver(async () => {
      trackWidth.value = element.clientWidth
      await nextTick()
      updateNavigation()
    })
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    onCleanup(() => observer.disconnect())
  },
  { flush: 'post' },
)

watch(
  () => props.block.sortBy,
  () => {
    if (isCarousel.value) {
      track.value?.scrollTo({ left: 0, behavior: 'instant' })
    }
  },
  { flush: 'post' },
)

function move(direction: -1 | 1) {
  const element = track.value
  if (!element || !isCarousel.value) return

  const [first, second] = element.children
  if (!first || !second) return
  const step =
    second.getBoundingClientRect().left - first.getBoundingClientRect().left
  element.scrollBy({ left: direction * step })
}

function retry() {
  if (store.error.value) store.refresh()
  if (catalog.error.value) catalog.refresh()
}
</script>

<template>
  <section
    class="product-list"
    :style="{
      color: block.textColor,
      backgroundColor: block.backgroundColor,
      '--columns': block.productsPerRow,
    }"
  >
    <header v-if="block.title || showControls">
      <h2 v-if="block.title">{{ block.title }}</h2>
      <div v-if="showControls" class="controls">
        <button
          type="button"
          :disabled="!canGoBack"
          :aria-controls="trackId"
          aria-label="Previous product"
          @click="move(-1)"
        >
          <ChevronLeft :size="18" />
        </button>
        <button
          type="button"
          :disabled="!canGoForward"
          :aria-controls="trackId"
          aria-label="Next product"
          @click="move(1)"
        >
          <ChevronRight :size="18" />
        </button>
      </div>
    </header>
    <p v-if="store.pending.value || catalog.pending.value" role="status">
      Loading products…
    </p>
    <div v-else-if="store.error.value || catalog.error.value" role="alert">
      Could not load products.
      <button type="button" @click="retry">Try again</button>
    </div>
    <p v-else-if="!products.length">No products in this selection.</p>
    <div
      v-else-if="store.data.value && (block.card.showImage || hasText)"
      :id="trackId"
      ref="track"
      class="cards"
      :class="[
        block.layout,
        {
          measured: isCarousel && trackWidth > 0,
          illustrated: block.card.showImage,
          'with-text': hasText,
        },
      ]"
      :style="{ '--track-width': `${trackWidth}px` }"
      :role="isCarousel ? 'region' : undefined"
      :aria-label="isCarousel ? block.title || 'Products' : undefined"
      :tabindex="showControls ? 0 : undefined"
      @scroll="updateNavigation"
      @keydown.left.self.prevent="move(-1)"
      @keydown.right.self.prevent="move(1)"
    >
      <StorefrontProductCard
        v-for="(product, index) in products"
        :key="product.id"
        :product="product"
        :featured="block.layout === 'editorial' && index === 0"
        :currency="store.data.value.currency"
        :settings="block.card"
      />
    </div>
  </section>
</template>

<style scoped>
.product-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 22px;
  padding: 36px 44px 44px;
  overflow-wrap: anywhere;
}

header,
.controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.controls {
  margin-left: auto;
}

.controls button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 50px;
}

.controls button:disabled {
  opacity: 0.4;
  cursor: default;
}

.controls button:enabled:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}

h2 {
  font:
    520 34px / 1.15 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1.5px;
}

.cards {
  --gap: 18px;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  gap: 28px var(--gap);
}

.editorial {
  --columns: 2;
  align-items: start;
}

.editorial > article:first-child {
  grid-column: span 2;
}

@container (width > 640px) {
  .editorial {
    --columns: 3;
    --feature-offset: 32px;
  }

  .editorial.illustrated > article:first-child:nth-last-child(n + 3) {
    grid-row: span 2;
    margin-inline-end: calc(-1 * var(--feature-offset));
  }

  .editorial.illustrated > article:nth-child(2):not(:last-child),
  .editorial.illustrated > article:nth-child(3) {
    margin-inline-start: var(--feature-offset);
  }

  .editorial > article:only-child {
    grid-column: 1 / -1;
  }

  .editorial.illustrated.with-text > article:only-child {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 28px;
  }
}

@container (min-width: 800px) {
  .editorial {
    --feature-offset: 24px;
  }
}

@container (max-width: 640px) {
  .editorial > article:last-child:nth-child(even) {
    grid-column: 1 / -1;
  }

  .editorial.illustrated.with-text > article:last-child:nth-child(even) {
    display: grid;
    grid-template-columns: 2fr 3fr;
    align-items: center;
    gap: 12px;
  }
}

.carousel:not(.measured) {
  grid-template-rows: auto;
  grid-auto-rows: 0px;
  row-gap: 0;
  overflow: hidden;
}

.carousel.measured {
  grid-template-columns: none;
  grid-auto-flow: column;
  grid-auto-columns: calc(
    (var(--track-width) + var(--gap)) / var(--columns) - var(--gap)
  );
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.carousel > article {
  scroll-snap-align: start;
}

@media (prefers-reduced-motion: no-preference) {
  .carousel {
    scroll-behavior: smooth;
  }
}

button {
  border: 0;
  background: transparent;
  text-decoration: underline;
  cursor: pointer;
}

@container (max-width: 720px) {
  .product-list {
    padding: 28px 32px;
  }
}

@container (max-width: 550px) {
  .product-list {
    gap: 16px;
    padding: 24px 16px;
  }

  h2 {
    font-size: 28px;
  }

  .cards {
    --columns: 2;
    --gap: 12px;
    row-gap: 20px;
  }
}
</style>
