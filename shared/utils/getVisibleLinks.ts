import type { NavigationLink, StorefrontBlock } from '../types/storefront'

export function isLinkVisible(
  { label, action }: NavigationLink,
  blocks: readonly StorefrontBlock[],
) {
  if (!label.trim()) return false
  if (action.type === 'view-catalog') return true
  return blocks.some((block) => block.id === action.blockId && !block.hidden)
}

export function getVisibleLinks(
  links: readonly NavigationLink[],
  blocks: readonly StorefrontBlock[],
) {
  return links.filter((link) => isLinkVisible(link, blocks))
}
