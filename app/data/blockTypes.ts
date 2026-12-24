import {
  Image,
  LayoutGrid,
  Megaphone,
  PanelLeft,
  type LucideIcon,
} from '@lucide/vue'
import type { StorefrontBlock } from '#shared/types/storefront'

export const blockTypes = {
  hero: { icon: Image, label: 'Hero banner' },
  'image-with-text': { icon: PanelLeft, label: 'Image with text' },
  'product-list': { icon: LayoutGrid, label: 'Product list' },
  announcement: { icon: Megaphone, label: 'Announcement' },
} satisfies Record<StorefrontBlock['kind'], { icon: LucideIcon; label: string }>
