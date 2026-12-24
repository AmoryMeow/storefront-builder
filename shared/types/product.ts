export interface Category {
  id: string
  name: string
}

export interface Product {
  id: string
  storeId: string
  categoryId: string
  categoryName: string | null
  name: string
  description: string
  imageUrl: string | null
  price: number
  discountPrice: number | null
  stock: number
}

export type ProductSort =
  'default' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc'

export interface CategoryFilter {
  mode: 'include' | 'exclude'
  ids: string[]
}

export type ProductSource =
  | { type: 'all' }
  | { type: 'manual'; productIds: string[] }
  | {
      type: 'filtered'
      categories?: CategoryFilter
      inStockOnly?: boolean
      onSaleOnly?: boolean
    }
