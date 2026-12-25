import type { ProductSort } from '#shared/types/product'

export const productSortLabels = {
  default: 'Default',
  'price-asc': 'Price, low to high',
  'price-desc': 'Price, high to low',
  'name-asc': 'Name, A to Z',
  'name-desc': 'Name, Z to A',
} satisfies Record<ProductSort, string>
