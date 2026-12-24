import type { StorefrontBlock } from '#shared/types/storefront'

export function moveBlock(
  blocks: StorefrontBlock[],
  id: string,
  targetIndex: number,
) {
  const index = blocks.findIndex((block) => block.id === id)
  const block = blocks[index]
  if (!block || !blocks[targetIndex] || index === targetIndex) return

  blocks.splice(index, 1)
  blocks.splice(targetIndex, 0, block)
}
