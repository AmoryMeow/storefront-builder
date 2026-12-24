import type { Product } from '../types/product'
import type { HeroBlock, StorefrontBlock } from '../types/storefront'

export function canShowHeroButton(
  hero: HeroBlock,
  blocks: readonly StorefrontBlock[],
  products: readonly Product[],
) {
  if (!hero.showButton || !hero.buttonLabel.trim()) return false

  const action = hero.buttonAction
  switch (action.type) {
    case 'view-catalog':
      return true
    case 'add-to-cart':
      return products.some(
        (product) => product.id === action.productId && product.stock > 0,
      )
    case 'scroll-to-block':
      return blocks.some(
        (block) =>
          block.id === action.blockId && block.id !== hero.id && !block.hidden,
      )
  }
}
