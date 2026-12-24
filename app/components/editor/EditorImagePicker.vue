<script setup lang="ts">
import { Check, ImageOff, ImagePlus, Trash2, X } from '@lucide/vue'

const imageUrl = defineModel<string | null>({ required: true })
const library = useTemplateRef('library')
const trigger = useTemplateRef('trigger')
const preview = useTemplateRef('preview')
const titleId = useId()
const loadedImages = ref(new Set<string>())
const failedImages = ref(new Set<string>())
const {
  data: images,
  status,
  refresh,
} = useFetch('/api/media', {
  immediate: false,
})

onMounted(() => {
  const image = preview.value
  if (imageUrl.value && image?.complete && !image.naturalWidth) {
    failedImages.value.add(imageUrl.value)
  }
})

function openLibrary() {
  failedImages.value.clear()
  library.value?.showModal()
  if (status.value === 'idle' || status.value === 'error') refresh()
}

function selectImage(url: string) {
  imageUrl.value = url
  library.value?.close()
}

function removeImage() {
  imageUrl.value = null
  trigger.value?.focus()
}
</script>

<template>
  <div class="picker">
    <button
      ref="trigger"
      type="button"
      class="trigger"
      aria-haspopup="dialog"
      @click="openLibrary"
    >
      <template v-if="imageUrl">
        <ImageOff
          v-if="failedImages.has(imageUrl)"
          :size="18"
          role="img"
          aria-label="Image unavailable"
        />
        <img
          v-else
          :key="imageUrl"
          ref="preview"
          :src="imageUrl"
          alt=""
          @error="failedImages.add(imageUrl)"
        />
        Replace image
      </template>
      <template v-else>
        <ImagePlus :size="17" aria-hidden="true" />
        Choose image
      </template>
    </button>
    <button
      v-if="imageUrl"
      type="button"
      class="remove"
      aria-label="Remove image"
      title="Remove image"
      @click="removeImage"
    >
      <Trash2 :size="17" aria-hidden="true" />
    </button>
    <dialog ref="library" :aria-labelledby="titleId" @keydown.stop>
      <header>
        <h3 :id="titleId">Media library</h3>
        <button
          type="button"
          aria-label="Close media library"
          @click="library?.close()"
        >
          <X :size="19" aria-hidden="true" />
        </button>
      </header>
      <p v-if="status === 'pending'" role="status">Loading images…</p>
      <p v-else-if="status === 'error'" role="alert">
        Could not load images.
        <button type="button" class="retry" @click="refresh()">
          Try again
        </button>
      </p>
      <div v-else-if="images?.length" class="gallery">
        <button
          v-for="image in images"
          :key="image.url"
          type="button"
          :aria-pressed="image.url === imageUrl"
          :disabled="
            !loadedImages.has(image.url) || failedImages.has(image.url)
          "
          @click="selectImage(image.url)"
        >
          <span class="thumbnail">
            <ImageOff
              v-if="failedImages.has(image.url)"
              :size="20"
              role="img"
              aria-label="Image unavailable"
            />
            <img
              v-else
              :src="image.url"
              alt=""
              @load="loadedImages.add(image.url)"
              @error="failedImages.add(image.url)"
            />
            <Check
              v-if="image.url === imageUrl"
              class="check"
              :size="22"
              aria-hidden="true"
            />
          </span>
          {{ image.name }}
        </button>
      </div>
      <p v-else role="status">No images in the library.</p>
    </dialog>
  </div>
</template>

<style scoped>
.picker,
header,
.trigger {
  display: flex;
  align-items: center;
  gap: 8px;
}

button {
  min-width: 36px;
  min-height: 36px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}

button:hover {
  background: var(--color-hover);
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
}

button:disabled {
  color: var(--color-text-muted);
  cursor: not-allowed;
}

.trigger {
  flex: 1;
  justify-content: center;
  min-height: 42px;
  padding: 6px;
  border: 1px solid var(--color-border);
}

img {
  width: 72px;
  height: 48px;
  object-fit: cover;
  object-position: 70% center;
  border-radius: 5px;
}

.remove {
  color: var(--color-danger);
}

dialog {
  width: 720px;
  max-width: calc(100% - 24px);
  max-height: calc(100% - 32px);
  padding: 0;
  border: 0;
  border-radius: 14px;
  color: var(--color-text);
  background: var(--color-surface);
}

dialog::backdrop {
  background: #12112666;
}

header {
  position: sticky;
  top: 0;
  z-index: 1;
  justify-content: space-between;
  padding: 12px 16px 12px 20px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

h3 {
  font-size: 16px;
}

p {
  padding: 24px;
}

.retry {
  color: var(--color-primary);
}

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 12px 8px;
  padding: 16px;
}

.gallery button {
  align-self: start;
  padding: 4px;
  font-size: 12px;
  scroll-margin-top: 68px;
}

.thumbnail {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  margin-bottom: 8px;
  border-radius: 7px;
  background: var(--color-canvas);
}

.thumbnail img {
  width: 100%;
  height: 100%;
}

[aria-pressed='true'] .thumbnail {
  outline: 2px solid var(--color-primary);
}

.check {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 3px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
}
</style>
