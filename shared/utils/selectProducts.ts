import type { Product, ProductSource } from '../types/product'

export function selectProducts(
  products: readonly Product[],
  source: ProductSource,
) {
  if (source.type === 'all') return products

  if (source.type === 'manual') {
    const byId = new Map(products.map((product) => [product.id, product]))
    return source.productIds.flatMap((id) => byId.get(id) ?? [])
  }

  const { categories, inStockOnly, onSaleOnly } = source

  return products.filter((product) => {
    if (inStockOnly && product.stock === 0) return false
    if (onSaleOnly && product.discountPrice === null) return false
    if (!categories?.ids.length) return true

    const matches = categories.ids.includes(product.categoryId)
    return categories.mode === 'include' ? matches : !matches
  })
}
