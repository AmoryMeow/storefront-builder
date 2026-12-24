<script setup lang="ts">
import type { HeroBlock, StorefrontBlock } from '#shared/types/storefront'
import { canShowHeroButton } from '#shared/utils/canShowHeroButton'
import { eyebrowIcons } from '~/data/eyebrowIcons'

const props = defineProps<{
  block: HeroBlock
  blocks: readonly StorefrontBlock[]
}>()

const needsProduct = computed(
  () =>
    props.block.showButton && props.block.buttonAction.type === 'add-to-cart',
)
const { data: products } = await useProductCatalog({ immediate: needsProduct })
const buttonVisible = computed(() =>
  canShowHeroButton(props.block, props.blocks, products.value ?? []),
)

const photo = useTemplateRef('photo')
const imageLayout = ref<'wide' | 'square' | 'missing'>('wide')

function updateImageLayout() {
  const image = photo.value
  if (!image?.complete) return
  if (!image.naturalWidth) {
    imageLayout.value = 'missing'
    return
  }
  imageLayout.value =
    image.naturalWidth === image.naturalHeight ? 'square' : 'wide'
}

watch(photo, updateImageLayout)
</script>

<template>
  <section
    class="hero"
    :class="{ illustrated: block.imageUrl && imageLayout !== 'missing' }"
    :style="{
      backgroundColor: block.backgroundColor,
      color: block.textColor,
      '--heading-scale': block.headingScalePercent / 100,
    }"
  >
    <img
      v-if="block.imageUrl"
      v-show="imageLayout !== 'missing'"
      :key="block.imageUrl"
      ref="photo"
      :class="imageLayout"
      :src="block.imageUrl"
      alt=""
      :style="{ opacity: 1 - block.overlayOpacityPercent / 100 }"
      @load="updateImageLayout"
      @error="updateImageLayout"
    />
    <div
      class="content"
      :style="{ textAlign: block.textAlign, justifyItems: block.textAlign }"
    >
      <p v-if="block.eyebrow.trim()" class="eyebrow">
        <component
          :is="eyebrowIcons[block.eyebrowIcon]"
          v-if="block.eyebrowIcon !== 'none'"
          :size="16"
          aria-hidden="true"
        />
        {{ block.eyebrow }}
      </p>
      <h2 v-if="block.title">{{ block.title }}</h2>
      <p v-if="block.description" class="description">
        {{ block.description }}
      </p>
      <span
        v-if="buttonVisible"
        class="action"
        :style="{
          backgroundColor: block.textColor,
          color: block.backgroundColor,
        }"
      >
        {{ block.buttonLabel }}
      </span>
    </div>
  </section>
</template>

<style scoped>
.hero {
  --heading-size: 56px;
  position: relative;
  display: grid;
  align-items: center;
  aspect-ratio: 20 / 9;
  padding: 36px 44px;
  overflow-wrap: anywhere;
}

.illustrated {
  grid-template-columns: minmax(0, 1.3fr) 1fr;
}

img {
  position: absolute;
  inset: 0;
  place-self: stretch;
  object-fit: cover;
  object-position: 65% center;
}

img.square {
  left: auto;
  width: 45%;
  height: 100%;
  object-position: center;
  mask-image: none;
}

.content {
  position: relative;
  display: grid;
  gap: 12px;
  white-space: pre-line;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  letter-spacing: 1.6px;
  font-weight: 610;
  text-transform: uppercase;
}

.eyebrow svg {
  flex-shrink: 0;
}

h2 {
  font-family: 'Fraunces Variable', Georgia, serif;
  font-size: calc(var(--heading-size) * var(--heading-scale));
  font-weight: 490;
  letter-spacing: -3px;
  line-height: 1.05;
}

.description {
  max-width: 320px;
  font-size: 16px;
  line-height: 1.55;
}

.action {
  margin-top: 12px;
  padding: 13px 24px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
}

@container (min-width: 940px) {
  .hero {
    --heading-size: 72px;
    padding: 48px 60px;
  }

  .description {
    max-width: 410px;
    font-size: 20px;
  }

  .action {
    padding: 16px 30px;
    font-size: 16px;
  }
}

@container (max-width: 720px) {
  .hero {
    --heading-size: 46px;
    padding: 28px 32px;
  }

  .description {
    max-width: 270px;
    font-size: 14px;
  }
}

@container (max-width: 550px) {
  .hero {
    --heading-size: 38px;
    aspect-ratio: 25 / 19;
    padding: 26px 22px;
  }

  .illustrated {
    grid-template-columns: minmax(0, 1fr) 1fr;
  }

  img {
    object-position: 76% center;
    mask-image: linear-gradient(to right, transparent 28%, black 75%);
  }

  .eyebrow {
    font-size: 10px;
    letter-spacing: 1px;
    gap: 5px;
  }

  h2 {
    letter-spacing: -2px;
  }

  .description {
    font-size: 13px;
    text-wrap: balance;
  }

  .action {
    margin-top: 6px;
    padding: 11px 16px;
    font-size: 12px;
  }
}

@container (max-width: 380px) {
  .hero {
    --heading-size: 32px;
    padding: 20px 16px;
  }

  .content {
    gap: 8px;
  }

  img {
    object-position: 73% center;
  }
}

@container (max-width: 320px) {
  .hero {
    --heading-size: 30px;
  }
}
</style>
