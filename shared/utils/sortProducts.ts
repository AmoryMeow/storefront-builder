import type { Product, ProductSort } from '../types/product'

function sellingPrice(product: Product) {
  return product.discountPrice ?? product.price
}

export function sortProducts(
  products: readonly Product[],
  sortBy: ProductSort,
) {
  switch (sortBy) {
    case 'price-asc':
      return products.toSorted((a, b) => sellingPrice(a) - sellingPrice(b))
    case 'price-desc':
      return products.toSorted((a, b) => sellingPrice(b) - sellingPrice(a))
    case 'name-asc':
      return products.toSorted((a, b) => a.name.localeCompare(b.name, 'en'))
    case 'name-desc':
      return products.toSorted((a, b) => b.name.localeCompare(a.name, 'en'))
    case 'default':
      return products
  }
}
