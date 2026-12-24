<script setup lang="ts">
import { Layers, Settings2, X } from '@lucide/vue'
import type { ProductSource } from '#shared/types/product'
import type {
  ProductListBlock,
  StorefrontBlock,
} from '#shared/types/storefront'
import { resolveSelectedBlockId } from '~/editor/resolveSelectedBlockId'
import type { Device } from '~/types/device'

const panels = [
  { id: 'layers', title: 'Layers', icon: Layers },
  { id: 'inspector', title: 'Inspector', icon: Settings2 },
] as const

type PanelId = (typeof panels)[number]['id']
type FilteredSource = Extract<ProductSource, { type: 'filtered' }>

const device = ref<Device>('Desktop')
const activePanel = ref<PanelId | null>(null)
const { data: storefront, status, refresh } = await useFetch('/api/storefront')
const {
  data: categories,
  status: categoryStatus,
  refresh: loadCategories,
} = useFetch('/api/categories', { immediate: false })
const blocks = ref<StorefrontBlock[]>([])
const savedFilters = new WeakMap<ProductListBlock, FilteredSource>()
const savedSelections = new WeakMap<ProductListBlock, string[]>()
const selectedBlockId = ref<string | null>(null)
const selectedBlock = computed(() =>
  blocks.value.find((block) => block.id === selectedBlockId.value),
)

watch(
  () => storefront.value?.blocks,
  (source) => {
    blocks.value = structuredClone(source ?? [])
    selectedBlockId.value = resolveSelectedBlockId(
      blocks.value,
      selectedBlockId.value,
    )
  },
  { immediate: true },
)

const showFilters = computed(
  () =>
    selectedBlock.value?.kind === 'product-list' &&
    selectedBlock.value.source.type === 'filtered',
)

watch(
  showFilters,
  (visible) => {
    if (visible && categoryStatus.value === 'idle') loadCategories()
  },
  { immediate: true },
)

function changeProductSource(type: ProductSource['type']) {
  const block = selectedBlock.value
  if (block?.kind !== 'product-list' || block.source.type === type) return

  if (block.source.type === 'filtered') {
    savedFilters.set(block, block.source)
  } else if (block.source.type === 'manual') {
    savedSelections.set(block, block.source.productIds)
  }

  switch (type) {
    case 'all':
      block.source = { type }
      break
    case 'filtered':
      block.source = savedFilters.get(block) ?? { type }
      break
    case 'manual':
      block.source = { type, productIds: savedSelections.get(block) ?? [] }
      break
  }
}

function toggleVisibility(id: string) {
  const block = blocks.value.find((block) => block.id === id)
  if (!block) return

  block.hidden = !block.hidden
  selectedBlockId.value = resolveSelectedBlockId(
    blocks.value,
    selectedBlockId.value,
  )
}

async function selectLayer(id: string) {
  selectedBlockId.value = id
  closePanel()
  await nextTick()
  document
    .getElementById(`canvas-block-${id}`)
    ?.scrollIntoView({ block: 'start' })
}

function selectCanvasBlock(id: string) {
  selectedBlockId.value = id
  document.getElementById(`layer-${id}`)?.scrollIntoView({ block: 'nearest' })
}

function closePanel() {
  if (!activePanel.value) return
  document.getElementById(`${activePanel.value}-toggle`)?.focus()
  activePanel.value = null
}

async function togglePanel(id: PanelId) {
  if (activePanel.value === id) return closePanel()

  activePanel.value = id
  await nextTick()
  document.getElementById(`${id}-close`)?.focus()
}

onMounted(() => {
  const narrowScreen = window.matchMedia('(max-width: 960px)')
  const resetPanel = () => {
    activePanel.value = null
  }

  narrowScreen.addEventListener('change', resetPanel)
  onBeforeUnmount(() => narrowScreen.removeEventListener('change', resetPanel))
})
</script>

<template>
  <div class="editor" @keydown.esc="closePanel">
    <EditorToolbar v-model:device="device" class="toolbar" />

    <aside
      v-for="panel in panels"
      :id="panel.id"
      :key="panel.id"
      :class="[panel.id, { open: activePanel === panel.id }]"
      :aria-labelledby="`${panel.id}-title`"
    >
      <header>
        <h2 :id="`${panel.id}-title`">{{ panel.title }}</h2>
        <button
          v-if="activePanel === panel.id"
          :id="`${panel.id}-close`"
          type="button"
          :aria-label="`Close ${panel.title}`"
          @click="closePanel"
        >
          <X :size="18" />
        </button>
      </header>
      <template v-if="panel.id === 'layers'">
        <p v-if="status === 'pending'" class="message" role="status">
          Loading storefront…
        </p>
        <div v-else-if="status === 'error'" class="message" role="alert">
          <p>Could not load the storefront.</p>
          <button class="retry" type="button" @click="refresh()">
            Try again
          </button>
        </div>
        <EditorLayers
          v-else-if="storefront"
          :blocks="blocks"
          :selected-block-id="selectedBlockId"
          @select="selectLayer"
          @toggle-visibility="toggleVisibility"
        />
      </template>
      <EditorInspector
        v-else-if="selectedBlock"
        :key="selectedBlock.id"
        v-model:heading="selectedBlock.title"
        v-model:text-color="selectedBlock.textColor"
        v-model:background-color="selectedBlock.backgroundColor"
        :kind="selectedBlock.kind"
      >
        <EditorHeroFields
          v-if="selectedBlock.kind === 'hero'"
          v-model:eyebrow="selectedBlock.eyebrow"
          v-model:description="selectedBlock.description"
          v-model:button-label="selectedBlock.buttonLabel"
        />
        <EditorProductListFields
          v-else-if="selectedBlock.kind === 'product-list'"
          v-model:sort-by="selectedBlock.sortBy"
          v-model:product-limit="selectedBlock.productLimit"
          v-model:layout="selectedBlock.layout"
          v-model:products-per-row="selectedBlock.productsPerRow"
          v-model:show-prices="selectedBlock.showPrices"
          :source-type="selectedBlock.source.type"
          @update:source-type="changeProductSource"
        >
          <template v-if="selectedBlock.source.type === 'filtered'">
            <p v-if="categoryStatus === 'pending'" role="status">
              Loading categories…
            </p>
            <div v-else-if="categoryStatus === 'error'" role="alert">
              Could not load categories.
              <button class="retry" type="button" @click="loadCategories()">
                Try again
              </button>
            </div>
            <EditorCategoryFilter
              v-else-if="categories?.length"
              v-model="selectedBlock.source.categories"
              :categories="categories"
            />
            <p v-else-if="categoryStatus === 'success'">
              No categories available.
            </p>
            <div>
              <UiCheckboxField
                v-model="selectedBlock.source.inStockOnly"
                label="In stock only"
              />
              <UiCheckboxField
                v-model="selectedBlock.source.onSaleOnly"
                label="On sale only"
              />
            </div>
          </template>
          <EditorProductPicker
            v-else-if="selectedBlock.source.type === 'manual'"
            v-model="selectedBlock.source.productIds"
            :sort-by="selectedBlock.sortBy"
          />
        </EditorProductListFields>
        <template v-if="selectedBlock.kind === 'hero'" #design>
          <EditorHeroDesign
            v-model:text-align="selectedBlock.textAlign"
            v-model:heading-scale-percent="selectedBlock.headingScalePercent"
            v-model:overlay-opacity-percent="
              selectedBlock.overlayOpacityPercent
            "
            :has-image="Boolean(selectedBlock.imageUrl)"
          />
        </template>
      </EditorInspector>
      <p v-else-if="status === 'success'" class="message">
        No visible blocks to edit.
      </p>
    </aside>

    <EditorCanvas
      class="workspace"
      :device="device"
      :blocks="blocks"
      :selected-block-id="selectedBlockId"
      :inert="activePanel !== null"
      @select="selectCanvasBlock"
    />

    <div
      v-if="activePanel"
      class="backdrop"
      aria-hidden="true"
      @click="closePanel"
    />

    <nav aria-label="Editor panels">
      <button
        v-for="panel in panels"
        :id="`${panel.id}-toggle`"
        :key="panel.id"
        type="button"
        :aria-controls="panel.id"
        :aria-expanded="activePanel === panel.id"
        @click="togglePanel(panel.id)"
      >
        <component :is="panel.icon" :size="18" />
        {{ panel.title }}
      </button>
    </nav>
  </div>
</template>

<style scoped>
.editor {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 320px;
  grid-template-rows: 68px minmax(0, 1fr);
  grid-template-areas:
    'toolbar toolbar toolbar'
    'layers canvas inspector';
  background-color: var(--color-surface);
}

.toolbar {
  grid-area: toolbar;
}

.workspace {
  grid-area: canvas;
}

aside {
  padding: 20px;
  overflow: auto;
  background-color: var(--color-surface);
}

aside header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

h2 {
  font-size: 15px;
  font-weight: 620;
  letter-spacing: -0.3px;
}

.layers {
  grid-area: layers;
  border-right: 1px solid var(--color-border);
}

.message {
  margin-top: 20px;
  color: var(--color-text-muted);
  font-size: 13px;
}

.retry {
  margin-top: 8px;
  padding: 8px 12px;
  border: 0;
  border-radius: 7px;
  background-color: var(--color-primary-light);
  color: var(--color-primary-hover);
  cursor: pointer;
}

.inspector {
  grid-area: inspector;
  border-left: 1px solid var(--color-border);
}

nav {
  display: none;
}

@media (max-width: 960px) {
  .editor {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 60px minmax(0, 1fr) auto;
    grid-template-areas: 'toolbar' 'canvas' 'dock';
  }

  aside {
    display: none;
    position: absolute;
    inset-block: 0;
    max-width: 320px;
    z-index: 2;
    padding: 8px 12px 16px 20px;
  }

  aside.open {
    display: block;
    grid-area: canvas;
  }

  .layers {
    inset-inline: 0 40px;
  }

  .inspector {
    inset-inline: 40px 0;
    margin-left: auto;
  }

  .backdrop {
    grid-area: canvas;
    z-index: 1;
    background-color: #12112655;
  }

  nav {
    grid-area: dock;
    display: flex;
    gap: 8px;
    padding: 6px 12px;
    padding-bottom: max(6px, env(safe-area-inset-bottom));
    border-top: 1px solid var(--color-border);
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 44px;
    min-height: 44px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    cursor: pointer;
  }

  nav button {
    flex: 1;
    font-weight: 500;
  }

  button:hover {
    background-color: var(--color-hover);
  }

  button[aria-expanded='true'] {
    color: var(--color-primary);
    background-color: var(--color-primary-light);
  }

  button:focus-visible {
    outline: 2px solid var(--color-primary);
  }
}

@media (max-width: 640px) {
  .editor {
    grid-template-rows: 103px minmax(0, 1fr) auto;
  }
}
</style>
