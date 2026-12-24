import { computed, ref, toRaw } from 'vue'
import type { ProductSource } from '#shared/types/product'
import type {
  ProductListBlock,
  StorefrontBlock,
} from '#shared/types/storefront'

interface SavedSources {
  filtered?: Extract<ProductSource, { type: 'filtered' }>
  manual?: Extract<ProductSource, { type: 'manual' }>
}

export interface EditorSnapshot {
  blocks: StorefrontBlock[]
  selectedBlockId: string | null
  savedSources: Record<string, SavedSources>
}

export function useEditorState() {
  const blocks = ref<StorefrontBlock[]>([])
  const selectedBlockId = ref<string | null>(null)
  const selectedBlock = computed(() =>
    blocks.value.find((block) => block.id === selectedBlockId.value),
  )
  const savedSources = new WeakMap<ProductListBlock, SavedSources>()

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
      blocks: blocks.value.map((block) => toRaw(block)),
      selectedBlockId: selectedBlockId.value,
      savedSources: sources,
    })
  }

  function restoreSnapshot(snapshot: EditorSnapshot) {
    const restored = structuredClone(toRaw(snapshot))
    blocks.value = restored.blocks
    selectedBlockId.value = restored.selectedBlockId

    for (const block of blocks.value) {
      if (block.kind !== 'product-list') continue
      const saved = restored.savedSources[block.id]
      if (saved) savedSources.set(block, saved)
    }
  }

  return {
    blocks,
    selectedBlockId,
    selectedBlock,
    changeProductSource,
    createSnapshot,
    restoreSnapshot,
  }
}
