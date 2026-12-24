import type { ProductSort, ProductSource } from './product'

interface BaseBlock {
  id: string
  hidden: boolean
  title: string
  textColor: string
  backgroundColor: string
}

export const eyebrowIconOptions = [
  'none',
  'sun',
  'sparkles',
  'coffee',
  'leaf',
] as const

export type NavigationAction =
  { type: 'view-catalog' } | { type: 'scroll-to-block'; blockId: string | null }

export type ButtonAction =
  NavigationAction | { type: 'add-to-cart'; productId: string | null }

export interface TextLayout {
  textAlign: 'left' | 'center' | 'right'
  headingScalePercent: number
}

export interface TextContent extends BaseBlock, TextLayout {
  eyebrow: string
  eyebrowIcon: (typeof eyebrowIconOptions)[number]
  description: string
}

export interface StoryBlock extends TextContent {
  kind: 'story'
}

export interface QuoteBlock extends BaseBlock, TextLayout {
  kind: 'quote'
  author: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface FaqBlock extends BaseBlock {
  kind: 'faq'
  items: FaqItem[]
}

export interface ImageTextContent extends TextContent {
  showButton: boolean
  buttonLabel: string
  buttonAction: ButtonAction
  imageUrl: string | null
}

export interface HeroBlock extends ImageTextContent {
  kind: 'hero'
  overlayOpacityPercent: number
}

export const imagePositions = ['left', 'right'] as const

export interface ImageWithTextBlock extends ImageTextContent {
  kind: 'image-with-text'
  imagePosition: (typeof imagePositions)[number]
}

export interface AnnouncementBlock extends BaseBlock {
  kind: 'announcement'
}

export interface ProductCardSettings {
  showImage: boolean
  showName: boolean
  showCategory: boolean
  showDescription: boolean
  showPrice: boolean
  showOriginalPrice: boolean
  stockStatus: 'hidden' | 'out-of-stock' | 'always'
}

export interface ProductListBlock extends BaseBlock {
  kind: 'product-list'
  source: ProductSource
  sortBy: ProductSort
  productLimit: number | null
  layout: 'grid' | 'carousel' | 'editorial'
  productsPerRow: 2 | 3 | 4
  card: ProductCardSettings
}

export type StorefrontBlock =
  | HeroBlock
  | ImageWithTextBlock
  | ProductListBlock
  | AnnouncementBlock
  | StoryBlock
  | QuoteBlock
  | FaqBlock

export interface NavigationLink {
  id: string
  label: string
  action: NavigationAction
}

export const areaLayouts = ['split', 'centered'] as const

interface StorefrontArea {
  hidden: boolean
  layout: (typeof areaLayouts)[number]
  showStoreName: boolean
  links: NavigationLink[]
  textColor: string
  backgroundColor: string
}

export interface StorefrontHeader extends StorefrontArea {
  showLogo: boolean
  showCart: boolean
}

export interface StorefrontFooter extends StorefrontArea {
  description: string
  copyright: string
}

export interface Storefront {
  storeId: string
  header: StorefrontHeader
  blocks: StorefrontBlock[]
  footer: StorefrontFooter
}

export interface SavedStorefront extends Storefront {
  id: string
  updatedAt: string
}
