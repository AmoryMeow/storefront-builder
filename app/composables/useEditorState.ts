import { computed, ref, toRaw } from 'vue'
import type { ProductSource } from '#shared/types/product'
import type {
  ProductListBlock,
  Storefront,
  StorefrontBlock,
  StorefrontFooter,
  StorefrontHeader,
} from '#shared/types/storefront'
import type { LayerTarget } from '../types/layer'

interface SavedSources {
  filtered?: Extract<ProductSource, { type: 'filtered' }>
  manual?: Extract<ProductSource, { type: 'manual' }>
}

export interface EditorSnapshot {
  header: StorefrontHeader | null
  blocks: StorefrontBlock[]
  footer: StorefrontFooter | null
  selection: LayerTarget | null
  savedSources: Record<string, SavedSources>
}

export function useEditorState() {
  const header = ref<StorefrontHeader | null>(null)
  const blocks = ref<StorefrontBlock[]>([])
  const footer = ref<StorefrontFooter | null>(null)
  const selection = ref<LayerTarget | null>(null)
  const selectedArea = computed(() =>
    selection.value?.kind === 'block' ? null : (selection.value?.kind ?? null),
  )
  const selectedBlockId = computed({
    get: () => (selection.value?.kind === 'block' ? selection.value.id : null),
    set(id: string | null) {
      selection.value = id === null ? null : { kind: 'block', id }
    },
  })
  const selectedBlock = computed(() =>
    blocks.value.find((block) => block.id === selectedBlockId.value),
  )
  const savedSources = new WeakMap<ProductListBlock, SavedSources>()

  function loadStorefront(source: Storefront | null | undefined) {
    const copy = structuredClone(toRaw(source))
    header.value = copy?.header ?? null
    blocks.value = copy?.blocks ?? []
    footer.value = copy?.footer ?? null
    selection.value = null
  }

  function changeProductSource(type: ProductSource['type']) {
    const block = selectedBlock.value
    if (block?.kind !== 'product-list' || block.source.type === type) return

    const saved = savedSources.get(block) ?? {}
    const source = toRaw(block.source)
    if (source.type === 'filtered') saved.filtered = source
    if (source.type === 'manual') saved.manual = source

    switch (type) {
      case 'all':
        block.source = { type }
        break
      case 'filtered':
        block.source = saved.filtered ?? { type }
        delete saved.filtered
        break
      case 'manual':
        block.source = saved.manual ?? { type, productIds: [] }
        delete saved.manual
        break
    }

    if (saved.filtered || saved.manual) savedSources.set(block, saved)
    else savedSources.delete(block)
  }

  function createSnapshot(): EditorSnapshot {
    const sources: Record<string, SavedSources> = {}
    for (const block of blocks.value) {
      if (block.kind !== 'product-list') continue
      const saved = savedSources.get(block)
      if (saved) sources[block.id] = saved
    }

    return structuredClone({
      header: toRaw(header.value),
      blocks: blocks.value.map((block) => toRaw(block)),
      footer: toRaw(footer.value),
      selection: toRaw(selection.value),
      savedSources: sources,
    })
  }

  function restoreSnapshot(snapshot: EditorSnapshot) {
    const restored = structuredClone(toRaw(snapshot))
    header.value = restored.header
    blocks.value = restored.blocks
    footer.value = restored.footer
    selection.value = restored.selection

    for (const block of blocks.value) {
      if (block.kind !== 'product-list') continue
      const saved = restored.savedSources[block.id]
      if (saved) savedSources.set(block, saved)
    }
  }

  return {
    header,
    blocks,
    footer,
    selection,
    selectedArea,
    selectedBlockId,
    selectedBlock,
    loadStorefront,
    changeProductSource,
    createSnapshot,
    restoreSnapshot,
  }
}
