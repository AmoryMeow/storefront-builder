import type { StorefrontBlock } from '#shared/types/storefront'
import { resolveSelectedBlockId } from './resolveSelectedBlockId'

export function removeBlock(blocks: StorefrontBlock[], id: string) {
  const index = blocks.findIndex((block) => block.id === id)
  if (index === -1) return null

  blocks.splice(index, 1)
  const neighbor = blocks[index] ?? blocks.at(-1)
  return {
    selectedId: resolveSelectedBlockId(blocks, neighbor?.id ?? null),
  }
}
