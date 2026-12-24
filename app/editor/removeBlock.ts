import type { StorefrontBlock } from '#shared/types/storefront'
import { resolveSelectedBlockId } from './resolveSelectedBlockId'

export type RemovedBlock = {
  block: StorefrontBlock
  nextId: string | undefined
}

export function removeBlock(blocks: StorefrontBlock[], id: string) {
  const index = blocks.findIndex((block) => block.id === id)
  const block = blocks[index]
  if (!block) return null

  blocks.splice(index, 1)
  const next = blocks[index]
  const neighbor = next ?? blocks.at(-1)
  return {
    block,
    nextId: next?.id,
    selectedId: resolveSelectedBlockId(blocks, neighbor?.id ?? null),
  }
}

export function restoreBlock(blocks: StorefrontBlock[], removal: RemovedBlock) {
  const index = blocks.findIndex((block) => block.id === removal.nextId)
  blocks.splice(index === -1 ? blocks.length : index, 0, removal.block)
}
