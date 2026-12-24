import { toRaw } from 'vue'
import type { StorefrontBlock } from '#shared/types/storefront'

export function duplicateBlock(blocks: StorefrontBlock[], id: string) {
  const index = blocks.findIndex((block) => block.id === id)
  const original = blocks[index]
  if (!original) return null

  const copy = structuredClone(toRaw(original))
  copy.id = crypto.randomUUID()
  copy.hidden = false
  blocks.splice(index + 1, 0, copy)
  return copy.id
}
