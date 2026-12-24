import type { StorefrontBlock } from '#shared/types/storefront'

export function resolveSelectedBlockId(
  blocks: readonly Pick<StorefrontBlock, 'id' | 'hidden'>[],
  selectedId: string | null,
) {
  const selectedIndex = blocks.findIndex((block) => block.id === selectedId)
  const currentOrNext = blocks.find(
    (block, index) => index >= selectedIndex && !block.hidden,
  )

  return (
    currentOrNext?.id ?? blocks.findLast((block) => !block.hidden)?.id ?? null
  )
}
