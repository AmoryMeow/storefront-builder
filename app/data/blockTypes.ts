import { Image, LayoutGrid, type LucideIcon } from '@lucide/vue'
import type { StorefrontBlock } from '#shared/types/storefront'

export const blockTypes = {
  hero: { icon: Image, label: 'Hero banner' },
  'product-list': { icon: LayoutGrid, label: 'Product list' },
} satisfies Record<StorefrontBlock['kind'], { icon: LucideIcon; label: string }>
