<script setup lang="ts">
import { Layers, Plus, Settings2, X } from '@lucide/vue'
import {
  areaLayouts,
  imagePositions,
  type Storefront,
  type StorefrontBlock,
} from '#shared/types/storefront'
import { downloadStorefront } from '~/editor/downloadStorefront'
import { cartKey } from '~/types/cart'
import { deviceWidths, type Device } from '~/types/device'
import { layerKey, type LayerTarget } from '~/types/layer'

const panels = [
  { id: 'layers', title: 'Layers', icon: Layers },
  { id: 'add', title: 'Add block', icon: Plus },
  { id: 'inspector', title: 'Inspector', icon: Settings2 },
] as const

type PanelId = (typeof panels)[number]['id']

const device = ref<Device>('Desktop')
const previewPage = ref<'storefront' | 'catalog' | null>(null)
const preview = computed(() => previewPage.value !== null)
let catalogTrigger: HTMLElement | null = null
const activePanel = ref<PanelId | null>(null)
const [{ data: storefront, status, refresh }, { data: storeProfile }] =
  await Promise.all([useFetch('/api/storefront'), useStoreProfile()])
const { data: products } = useProductCatalog({ immediate: false })
const cart = useCart(products)
const cartOpen = ref(false)
const previewCart = {
  ...cart,
  open() {
    cartOpen.value = true
  },
}
provide(
  cartKey,
  computed(() => (preview.value ? previewCart : null)),
)

const {
  data: categories,
  status: categoryStatus,
  refresh: loadCategories,
} = useFetch('/api/categories', { immediate: false })
const editor = useEditorState()
const {
  header,
  blocks,
  footer,
  selection,
  selectedArea,
  selectedBlockId,
  selectedBlock,
} = editor
const selectedKey = computed(() => selection.value && layerKey(selection.value))
const exportConfig = computed<Storefront | null>(() => {
  const source = storefront.value
  const currentHeader = header.value
  const currentFooter = footer.value
  if (status.value !== 'success' || !source || !currentHeader || !currentFooter)
    return null

  return {
    storeId: source.storeId,
    header: currentHeader,
    blocks: blocks.value,
    footer: currentFooter,
  }
})
const areaSettings = computed(
  () => selectedArea.value && editor[selectedArea.value].value,
)
const history = useEditorHistory(editor)
const { canUndo, canRedo } = history
const blockActions = useBlockActions(editor, history)
const {
  updateField,
  changeProductSource,
  addFaqItem,
  removeFaqItem,
  addLink,
  removeLink,
  moveLink,
} = useInspectorFields(editor, history)
const demoVersion = ref(0)
const notice = ref<'removed' | 'reset' | null>(null)
const undoButton = useTemplateRef('undoButton')

watchEffect((onCleanup) => {
  if (!notice.value) return
  if (notice.value === 'reset') {
    const timeout = setTimeout(() => {
      notice.value = null
    }, 3000)
    onCleanup(() => clearTimeout(timeout))
  }
  const stop = watch(
    [header, blocks, footer],
    () => {
      notice.value = null
    },
    { deep: true, flush: 'sync' },
  )
  onCleanup(stop)
})

watch(
  storefront,
  (source) => {
    history.reset()
    editor.loadStorefront(source)
  },
  { immediate: true },
)

const targetBlocks = computed(() =>
  blocks.value.filter(
    (block) => !block.hidden && block.id !== selectedBlockId.value,
  ),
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

function insertBlock(kind: StorefrontBlock['kind']) {
  blockActions.insert(kind)
  revealSelection()
}

function resetDemo() {
  const source = storefront.value
  if (!source) return

  history.edit(() => editor.loadStorefront(source))
  cart.clear()
  demoVersion.value++
  closePanel()
  notice.value = 'reset'
}

function exportStorefront() {
  if (exportConfig.value) downloadStorefront(exportConfig.value)
}

function reorderBlock(id: string, targetIndex: number) {
  blockActions.move(id, targetIndex)
  if (id === selectedBlockId.value) scrollToBlock(id)
}

function duplicateSelectedBlock() {
  blockActions.duplicate()
  revealSelection()
}

async function removeSelectedBlock() {
  if (!blockActions.remove()) return

  notice.value = 'removed'
  if (selectedBlockId.value) return revealSelection()

  closePanel()
  await nextTick()
  undoButton.value?.focus()
}

async function applyHistory(action: 'undo' | 'redo') {
  const available = action === 'undo' ? canUndo : canRedo
  if (!available.value) return

  const focused = document.activeElement
  history[action]()
  await nextTick()

  const id = selectedKey.value
  if (id) {
    document.getElementById(`layer-${id}`)?.scrollIntoView({ block: 'nearest' })
    document
      .getElementById(`canvas-block-${id}`)
      ?.scrollIntoView({ block: 'nearest' })
  }
  const disabledInPanel =
    focused?.closest('aside') && focused.matches(':disabled')
  if (focused && (!focused.isConnected || disabledInPanel)) focusSelection()
}

function isTextInput(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable || target instanceof HTMLTextAreaElement)
    return true
  return (
    target instanceof HTMLInputElement &&
    ['text', 'search', 'number'].includes(target.type)
  )
}

function togglePreview() {
  closePanel()
  notice.value = null
  catalogTrigger = null
  previewPage.value = preview.value ? null : 'storefront'
  document.getElementById('preview-toggle')?.focus()
}

function openCatalog() {
  const active = document.activeElement
  catalogTrigger = active instanceof HTMLElement ? active : null
  previewPage.value = 'catalog'
}

async function backToStorefront() {
  previewPage.value = 'storefront'
  await nextTick()
  catalogTrigger?.focus({ preventScroll: true })
  catalogTrigger = null
}

function handleShortcut(event: KeyboardEvent) {
  if (cartOpen.value) return
  if (event.defaultPrevented || event.isComposing || event.altKey) return
  if (preview.value) {
    if (event.key !== 'Escape') return
    if (previewPage.value === 'catalog') backToStorefront()
    else togglePreview()
    return
  }
  if (!event.ctrlKey && !event.metaKey) return
  if (isTextInput(event.target)) return

  const isZ = /^[a-z]$/i.test(event.key)
    ? event.key.toLowerCase() === 'z'
    : event.code === 'KeyZ'
  if (!isZ) return

  event.preventDefault()
  applyHistory(event.shiftKey ? 'redo' : 'undo')
}

function dismissRemoval() {
  notice.value = null
  focusSelection()
}

function focusSelection() {
  const id = selectedKey.value
  const target = document.getElementById(id ? `layer-${id}` : 'layers-title')
  if (target?.getClientRects().length) target.focus()
  else document.getElementById('layers-toggle')?.focus()
}

async function revealSelection() {
  const id = selectedBlockId.value
  if (!id) return
  const panel = activePanel.value
  closePanel()
  await scrollToBlock(id)
  if (panel !== 'add') focusSelection()
}

function selectLayer(target: LayerTarget) {
  selection.value = target
  closePanel()
  return scrollToBlock(layerKey(target))
}

async function scrollToBlock(id: string) {
  await nextTick()
  document
    .getElementById(`canvas-block-${id}`)
    ?.scrollIntoView({ block: 'start' })
}

function selectCanvasLayer(target: LayerTarget) {
  selection.value = target
  const id = layerKey(target)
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
  window.addEventListener('keydown', handleShortcut)
  onBeforeUnmount(() => {
    narrowScreen.removeEventListener('change', resetPanel)
    window.removeEventListener('keydown', handleShortcut)
  })
})
</script>

<template>
  <div class="editor" @keydown.esc="closePanel">
    <EditorToolbar
      v-model:device="device"
      class="toolbar"
      :store-name="storeProfile?.name"
      :can-undo="canUndo"
      :can-redo="canRedo"
      :preview="preview"
      :can-preview="status === 'success'"
      :can-export="!!exportConfig"
      @toggle-preview="togglePreview"
      @undo="applyHistory('undo')"
      @redo="applyHistory('redo')"
      @export="exportStorefront"
    />

    <aside
      v-for="panel in panels"
      v-show="!preview"
      :id="panel.id"
      :key="panel.id"
      :class="[panel.id, { open: activePanel === panel.id }]"
      :aria-labelledby="`${panel.id}-title`"
    >
      <header>
        <h2 :id="`${panel.id}-title`" tabindex="-1">{{ panel.title }}</h2>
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
          :key="demoVersion"
          :header="header"
          :footer="footer"
          :selected-area="selectedArea"
          :blocks="blocks"
          :selected-block-id="selectedBlockId"
          @add="insertBlock"
          @move="reorderBlock"
          @select="selectLayer"
          @toggle-area="blockActions.toggleAreaVisibility"
          @toggle-visibility="blockActions.toggleVisibility"
        />
        <EditorResetDemo
          v-if="status === 'success' && storefront"
          @confirm="resetDemo"
        />
      </template>
      <EditorBlockPicker v-else-if="panel.id === 'add'" @add="insertBlock" />
      <EditorInspector
        v-else-if="selectedArea && areaSettings"
        :key="selectedArea"
        :kind="selectedArea"
        :text-color="areaSettings.textColor"
        :background-color="areaSettings.backgroundColor"
        @update:text-color="updateField(areaSettings, 'textColor', $event)"
        @update:background-color="
          updateField(areaSettings, 'backgroundColor', $event)
        "
        @change="history.endGroup"
      >
        <EditorFieldGroup title="Brand">
          <div>
            <UiCheckboxField
              label="Show store name"
              :model-value="areaSettings.showStoreName"
              @update:model-value="
                updateField(areaSettings, 'showStoreName', $event ?? false)
              "
            />
            <template v-if="selectedArea === 'header' && header">
              <UiCheckboxField
                label="Show logo"
                :disabled="!storeProfile?.logoUrl"
                :model-value="Boolean(storeProfile?.logoUrl) && header.showLogo"
                @update:model-value="
                  updateField(header, 'showLogo', $event ?? false)
                "
              />
              <p v-if="!storeProfile?.logoUrl" class="hint">
                Add a logo to your store profile to show it here.
              </p>
            </template>
          </div>
          <UiTextField
            v-if="selectedArea === 'footer' && footer"
            label="Description"
            placeholder="Enter a store description"
            :rows="3"
            :max-length="400"
            :model-value="footer.description"
            @update:model-value="updateField(footer, 'description', $event)"
          />
        </EditorFieldGroup>
        <EditorNavigationFields
          :links="areaSettings.links"
          :target-blocks="targetBlocks"
          @edit="updateField"
          @add="addLink(areaSettings.links)"
          @remove="removeLink(areaSettings.links, $event)"
          @move="moveLink(areaSettings.links, $event.id, $event.index)"
        />
        <EditorFieldGroup
          v-if="selectedArea === 'header' && header"
          title="Shopping cart"
        >
          <UiCheckboxField
            label="Show shopping cart"
            :model-value="header.showCart"
            @update:model-value="
              updateField(header, 'showCart', $event ?? false)
            "
          />
        </EditorFieldGroup>
        <EditorFieldGroup v-else-if="footer" title="Copyright">
          <UiTextField
            label="Copyright text"
            placeholder="Enter copyright text"
            :max-length="120"
            :model-value="footer.copyright"
            @update:model-value="updateField(footer, 'copyright', $event)"
          />
        </EditorFieldGroup>
        <template #design>
          <EditorFieldGroup title="Layout">
            <UiSegmentedControl
              v-slot="{ option }"
              :model-value="areaSettings.layout"
              :options="areaLayouts"
              aria-label="Layout"
              @update:model-value="updateField(areaSettings, 'layout', $event)"
            >
              {{ option === 'split' ? 'Split' : 'Centered' }}
            </UiSegmentedControl>
          </EditorFieldGroup>
        </template>
      </EditorInspector>
      <EditorInspector
        v-else-if="selectedBlock"
        :key="selectedBlock.id"
        :text-color="selectedBlock.textColor"
        :background-color="selectedBlock.backgroundColor"
        :kind="selectedBlock.kind"
        @update:text-color="updateField(selectedBlock, 'textColor', $event)"
        @update:background-color="
          updateField(selectedBlock, 'backgroundColor', $event)
        "
        @change="history.endGroup"
        @duplicate="duplicateSelectedBlock"
        @remove="removeSelectedBlock"
      >
        <EditorTextFields
          v-if="'eyebrow' in selectedBlock"
          :eyebrow="selectedBlock.eyebrow"
          :eyebrow-icon="selectedBlock.eyebrowIcon"
          :heading="selectedBlock.title"
          :description="selectedBlock.description"
          @update:eyebrow="updateField(selectedBlock, 'eyebrow', $event)"
          @update:eyebrow-icon="
            updateField(selectedBlock, 'eyebrowIcon', $event)
          "
          @update:heading="updateField(selectedBlock, 'title', $event)"
          @update:description="
            updateField(selectedBlock, 'description', $event)
          "
        />
        <template
          v-if="
            selectedBlock.kind === 'hero' ||
            selectedBlock.kind === 'image-with-text'
          "
        >
          <EditorFieldGroup title="Image">
            <EditorImagePicker
              :model-value="selectedBlock.imageUrl"
              @update:model-value="
                updateField(selectedBlock, 'imageUrl', $event)
              "
            />
          </EditorFieldGroup>
          <EditorFieldGroup title="Button">
            <UiCheckboxField
              :model-value="selectedBlock.showButton"
              label="Show button"
              @update:model-value="
                updateField(selectedBlock, 'showButton', $event ?? false)
              "
            />
            <template v-if="selectedBlock.showButton">
              <UiTextField
                :model-value="selectedBlock.buttonLabel"
                label="Button label"
                placeholder="Enter button text"
                :max-length="90"
                @update:model-value="
                  updateField(selectedBlock, 'buttonLabel', $event)
                "
              />
              <EditorButtonAction
                :model-value="selectedBlock.buttonAction"
                :target-blocks="targetBlocks"
                @update:model-value="
                  updateField(selectedBlock, 'buttonAction', $event)
                "
              />
            </template>
          </EditorFieldGroup>
        </template>
        <EditorProductListFields
          v-else-if="selectedBlock.kind === 'product-list'"
          :heading="selectedBlock.title"
          :sort-by="selectedBlock.sortBy"
          :product-limit="selectedBlock.productLimit"
          :card="selectedBlock.card"
          :source-type="selectedBlock.source.type"
          @update:heading="updateField(selectedBlock, 'title', $event)"
          @update:sort-by="updateField(selectedBlock, 'sortBy', $event)"
          @update:product-limit="
            updateField(selectedBlock, 'productLimit', $event)
          "
          @update:card="updateField(selectedBlock, 'card', $event)"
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
              :model-value="selectedBlock.source.categories"
              :categories="categories"
              @update:model-value="
                updateField(selectedBlock.source, 'categories', $event)
              "
            />
            <p v-else-if="categoryStatus === 'success'">
              No categories available.
            </p>
            <div>
              <UiCheckboxField
                :model-value="selectedBlock.source.inStockOnly"
                label="In stock only"
                @update:model-value="
                  updateField(selectedBlock.source, 'inStockOnly', $event)
                "
              />
              <UiCheckboxField
                :model-value="selectedBlock.source.onSaleOnly"
                label="On sale only"
                @update:model-value="
                  updateField(selectedBlock.source, 'onSaleOnly', $event)
                "
              />
            </div>
          </template>
          <EditorProductPicker
            v-else-if="selectedBlock.source.type === 'manual'"
            :model-value="selectedBlock.source.productIds"
            :sort-by="selectedBlock.sortBy"
            @update:model-value="
              updateField(selectedBlock.source, 'productIds', $event)
            "
          />
        </EditorProductListFields>
        <EditorFieldGroup
          v-else-if="selectedBlock.kind === 'announcement'"
          title="Text"
        >
          <UiTextField
            :model-value="selectedBlock.title"
            label="Message"
            placeholder="Enter an announcement"
            :max-length="90"
            @update:model-value="updateField(selectedBlock, 'title', $event)"
          />
        </EditorFieldGroup>
        <EditorFieldGroup
          v-else-if="selectedBlock.kind === 'quote'"
          title="Text"
        >
          <UiTextField
            :model-value="selectedBlock.title"
            label="Quote"
            placeholder="Enter a quote"
            :rows="3"
            :max-length="90"
            @update:model-value="updateField(selectedBlock, 'title', $event)"
          />
          <UiTextField
            :model-value="selectedBlock.author"
            label="Author"
            placeholder="Name and location"
            :max-length="90"
            @update:model-value="updateField(selectedBlock, 'author', $event)"
          />
        </EditorFieldGroup>
        <EditorFaqFields
          v-else-if="selectedBlock.kind === 'faq'"
          :heading="selectedBlock.title"
          :items="selectedBlock.items"
          @update:heading="updateField(selectedBlock, 'title', $event)"
          @edit="updateField"
          @add="addFaqItem(selectedBlock)"
          @remove="removeFaqItem(selectedBlock, $event)"
        />
        <template #design>
          <EditorTextLayout
            v-if="'textAlign' in selectedBlock"
            :size-label="
              selectedBlock.kind === 'quote' ? 'Quote size' : 'Heading size'
            "
            :text-align="selectedBlock.textAlign"
            :heading-scale-percent="selectedBlock.headingScalePercent"
            @update:text-align="updateField(selectedBlock, 'textAlign', $event)"
            @update:heading-scale-percent="
              updateField(selectedBlock, 'headingScalePercent', $event)
            "
          />
          <EditorFieldGroup
            v-if="selectedBlock.kind === 'hero' && selectedBlock.imageUrl"
            title="Image overlay"
          >
            <UiPercentSlider
              :model-value="selectedBlock.overlayOpacityPercent"
              label="Opacity"
              :min="0"
              :max="100"
              @update:model-value="
                updateField(selectedBlock, 'overlayOpacityPercent', $event)
              "
            />
          </EditorFieldGroup>
          <EditorFieldGroup
            v-else-if="
              selectedBlock.kind === 'image-with-text' && selectedBlock.imageUrl
            "
            title="Image position"
          >
            <UiSegmentedControl
              v-slot="{ option }"
              :model-value="selectedBlock.imagePosition"
              :options="imagePositions"
              aria-label="Image position"
              @update:model-value="
                updateField(selectedBlock, 'imagePosition', $event)
              "
            >
              {{ option === 'left' ? 'Left' : 'Right' }}
            </UiSegmentedControl>
          </EditorFieldGroup>
          <EditorProductListDesign
            v-else-if="selectedBlock.kind === 'product-list'"
            :layout="selectedBlock.layout"
            :products-per-row="selectedBlock.productsPerRow"
            @update:layout="updateField(selectedBlock, 'layout', $event)"
            @update:products-per-row="
              updateField(selectedBlock, 'productsPerRow', $event)
            "
          />
        </template>
      </EditorInspector>
      <p v-else-if="status === 'success'" class="message">
        Select a layer to edit its settings.
      </p>
    </aside>

    <EditorCanvas
      :key="demoVersion"
      class="workspace"
      :class="{ covered: previewPage === 'catalog' }"
      :preview="preview"
      :ready="status === 'success'"
      :device="device"
      :header="header"
      :blocks="blocks"
      :footer="footer"
      :selected-area="selectedArea"
      :selected-block-id="selectedBlockId"
      :inert="activePanel !== null || previewPage === 'catalog'"
      @select="selectCanvasLayer"
      @open-catalog="openCatalog"
    />
    <main v-if="previewPage === 'catalog'" class="workspace preview catalog">
      <StorefrontCatalog
        :style="{ maxWidth: `${deviceWidths[device]}px` }"
        @back="backToStorefront"
      />
    </main>
    <StorefrontCartDrawer
      v-if="preview"
      v-model="cartOpen"
      :style="{ maxWidth: `${deviceWidths[device]}px` }"
    />
    <StorefrontCartNotice
      v-if="previewPage && !cartOpen"
      :key="previewPage"
      class="cart-notice"
      :count="cart.itemCount.value"
      :persistent="
        previewPage === 'storefront' && (header?.hidden || !header?.showCart)
      "
      @view="cartOpen = true"
    />

    <div v-if="notice === 'reset'" class="notice" role="status">Demo reset</div>
    <div
      v-else-if="notice === 'removed'"
      class="notice"
      :inert="activePanel !== null"
    >
      <span role="status">Block removed</span>
      <button
        ref="undoButton"
        type="button"
        aria-label="Undo removal"
        @click="applyHistory('undo')"
      >
        Undo
      </button>
      <button type="button" aria-label="Dismiss" @click="dismissRemoval">
        <X :size="16" aria-hidden="true" />
      </button>
    </div>

    <div
      v-if="activePanel"
      class="backdrop"
      aria-hidden="true"
      @click="closePanel"
    />

    <nav v-if="!preview" aria-label="Editor panels">
      <button
        v-for="panel in panels"
        :id="`${panel.id}-toggle`"
        :key="panel.id"
        type="button"
        :aria-controls="panel.id"
        :aria-expanded="activePanel === panel.id"
        :disabled="panel.id === 'add' && status !== 'success'"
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
  --toolbar-height: 68px;
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 320px;
  grid-template-rows: var(--toolbar-height) minmax(0, 1fr);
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

.workspace.preview {
  grid-area: 2 / 1 / -1 / -1;
}

.workspace.covered {
  visibility: hidden;
}

.catalog {
  overflow: auto;
  background: var(--color-canvas);
}

.cart-notice {
  grid-area: 2 / 1 / -1 / -1;
  z-index: 1;
  place-self: end center;
  margin-bottom: max(20px, env(safe-area-inset-bottom));
}

.notice {
  grid-area: canvas;
  z-index: 1;
  place-self: end center;
  display: flex;
  align-items: center;
  min-height: 40px;
  gap: 8px;
  margin-bottom: 20px;
  padding: 4px 6px 4px 16px;
  border-radius: 10px;
  background: var(--color-text);
  color: var(--color-surface);
  font-size: 13px;
}

.notice button {
  display: grid;
  place-items: center;
  min-width: 32px;
  min-height: 36px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  font-weight: 600;
  cursor: pointer;
}

.notice button:hover {
  background: #ffffff24;
}

.notice button:focus-visible {
  outline: 2px solid currentColor;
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
  display: flex;
  flex-direction: column;
  grid-area: layers;
  border-right: 1px solid var(--color-border);
}

.message,
.hint {
  color: var(--color-text-muted);
  font-size: 13px;
  line-height: 19px;
}

.message {
  margin-top: 20px;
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

.add,
nav {
  display: none;
}

@media (max-width: 1040px) {
  .editor {
    --toolbar-height: 103px;
  }
}

@media (max-width: 960px) {
  .editor {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: var(--toolbar-height) minmax(0, 1fr) auto;
    grid-template-areas: 'toolbar' 'canvas' 'dock';
  }

  aside:not(.open) {
    display: none;
  }

  aside {
    position: absolute;
    inset-block: 0;
    max-width: 320px;
    z-index: 2;
    padding: 8px 12px 16px 20px;
  }

  aside.open {
    grid-area: canvas;
  }

  .add.open {
    display: block;
  }

  .layers,
  .add {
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

  nav button:disabled {
    opacity: 0.55;
    cursor: default;
  }

  button:enabled:hover {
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

@media (max-width: 380px) {
  nav button {
    flex-direction: column;
    gap: 3px;
    font-size: 12px;
  }
}
</style>
