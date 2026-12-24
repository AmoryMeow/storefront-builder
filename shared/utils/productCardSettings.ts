import type { ProductCardSettings } from '../types/storefront'

export function createProductCardSettings(): ProductCardSettings {
  return {
    showImage: true,
    showName: true,
    showCategory: false,
    showDescription: true,
    showPrice: true,
    showOriginalPrice: true,
    stockStatus: 'out-of-stock',
  }
}

export function hasProductCardText(card: ProductCardSettings) {
  return (
    card.showName || card.showCategory || card.showDescription || card.showPrice
  )
}
