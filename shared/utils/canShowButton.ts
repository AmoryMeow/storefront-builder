import type { Product } from '../types/product'
import type { ImageTextContent, StorefrontBlock } from '../types/storefront'

export function canShowButton(
  content: ImageTextContent,
  blocks: readonly StorefrontBlock[],
  products: readonly Product[],
) {
  if (!content.showButton || !content.buttonLabel.trim()) return false

  const action = content.buttonAction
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
          block.id === action.blockId &&
          block.id !== content.id &&
          !block.hidden,
      )
  }
}
