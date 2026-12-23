import { z } from 'zod'
import type { ProductSource } from '#shared/types/product'
import { categories } from '../mocks/categories'

const categoryId = z.enum(categories.map((category) => category.id))
const categoryIds = z
  .union([categoryId, z.array(categoryId)])
  .transform((value) => (Array.isArray(value) ? value : [value]))

const flag = z.enum(['true', 'false']).transform((value) => value === 'true')

export const productQuery = z
  .strictObject({
    category: categoryIds.optional(),
    excludeCategory: categoryIds.optional(),
    inStock: flag.optional(),
    onSale: flag.optional(),
  })
  .refine((query) => !(query.category && query.excludeCategory), {
    message: 'Use either category or excludeCategory, not both.',
  })
  .transform((query): ProductSource => {
    const ids = query.category ?? query.excludeCategory
    if (!ids && !query.inStock && !query.onSale) return { type: 'all' }

    return {
      type: 'filtered',
      categories: ids
        ? { mode: query.category ? 'include' : 'exclude', ids }
        : undefined,
      inStockOnly: query.inStock,
      onSaleOnly: query.onSale,
    }
  })
