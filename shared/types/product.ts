export interface Category {
  id: string
  name: string
}

export interface Product {
  id: string
  storeId: string
  categoryId: string
  name: string
  description: string
  imageUrl: string | null
  price: number
  discountPrice: number | null
  stock: number
}

export type ProductSource =
  | { type: 'all' }
  | { type: 'manual'; productIds: string[] }
  | {
      type: 'filtered'
      categories?: {
        mode: 'include' | 'exclude'
        ids: string[]
      }
      inStockOnly?: boolean
      onSaleOnly?: boolean
    }
