import {
  CircleQuestionMark,
  Image,
  LayoutGrid,
  Megaphone,
  PanelLeft,
  PanelTop,
  PanelBottom,
  TextAlignStart,
  TextQuote,
  type LucideIcon,
} from '@lucide/vue'
import type { StorefrontBlock } from '#shared/types/storefront'
import type { AreaKind } from '~/types/layer'

export const blockTypes = {
  hero: { icon: Image, label: 'Hero banner' },
  'image-with-text': { icon: PanelLeft, label: 'Image with text' },
  'product-list': { icon: LayoutGrid, label: 'Product list' },
  announcement: { icon: Megaphone, label: 'Announcement' },
  story: { icon: TextAlignStart, label: 'Our story' },
  quote: { icon: TextQuote, label: 'Quote' },
  faq: { icon: CircleQuestionMark, label: 'FAQ' },
} satisfies Record<StorefrontBlock['kind'], { icon: LucideIcon; label: string }>

export const areaTypes = {
  header: { icon: PanelTop, label: 'Header' },
  footer: { icon: PanelBottom, label: 'Footer' },
} satisfies Record<AreaKind, { icon: LucideIcon; label: string }>
