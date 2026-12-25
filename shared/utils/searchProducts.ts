import type { Product } from '../types/product'

export function searchProducts(products: readonly Product[], search: string) {
  const query = search.trim().toLowerCase()
  if (!query) return products

  return products.filter((product) =>
    product.name.toLowerCase().includes(query),
  )
}
