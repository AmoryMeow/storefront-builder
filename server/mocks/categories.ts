import type { Category } from '#shared/types/product'

export const categories = [
  { id: 'coffee', name: 'Coffee' },
  { id: 'mugs', name: 'Mugs' },
  { id: 'brewers', name: 'Brewers' },
  { id: 'accessories', name: 'Accessories' },
] as const satisfies readonly Category[]
