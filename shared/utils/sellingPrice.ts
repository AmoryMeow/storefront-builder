import type { Product } from '../types/product'

export function sellingPrice(product: Product) {
  return product.discountPrice ?? product.price
}
