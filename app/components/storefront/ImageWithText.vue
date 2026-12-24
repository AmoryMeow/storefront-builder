<script setup lang="ts">
import type {
  ImageWithTextBlock,
  StorefrontBlock,
} from '#shared/types/storefront'

defineProps<{
  block: ImageWithTextBlock
  blocks: readonly StorefrontBlock[]
}>()

const photo = useTemplateRef('photo')
const imageFailed = ref(false)

watch(photo, (image) => {
  imageFailed.value = Boolean(image?.complete && !image.naturalWidth)
})
</script>

<template>
  <section
    class="image-with-text"
    :class="{ illustrated: block.imageUrl && !imageFailed }"
    :style="{ backgroundColor: block.backgroundColor, color: block.textColor }"
  >
    <img
      v-if="block.imageUrl"
      v-show="!imageFailed"
      :key="block.imageUrl"
      ref="photo"
      :src="block.imageUrl"
      :class="{ right: block.imagePosition === 'right' }"
      alt=""
      @error="imageFailed = true"
    />
    <StorefrontTextContent :block="block">
      <StorefrontBlockButton :block="block" :blocks="blocks" />
    </StorefrontTextContent>
  </section>
</template>

<style scoped>
.image-with-text {
  --heading-size: 42px;
  --heading-spacing: -1.8px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: 40px;
  padding: 36px 44px;
  overflow-wrap: anywhere;
}

img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: 74% center;
  border-radius: 12px;
}

img.right {
  order: 1;
}

@container (width > 550px) {
  .illustrated {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 940px) {
  .image-with-text {
    --heading-size: 52px;
    padding: 48px 60px;
    gap: 56px;
  }
}

@container (max-width: 720px) {
  .image-with-text {
    --heading-size: 34px;
    padding: 28px 32px;
    gap: 24px;
  }
}

@container (max-width: 550px) {
  .image-with-text {
    --heading-size: 32px;
    padding: 24px 16px;
    gap: 20px;
  }
}
</style>
