import { Coffee, Leaf, Sparkles, Sun, type LucideIcon } from '@lucide/vue'
import type { ImageTextContent } from '#shared/types/storefront'

export const eyebrowIcons = {
  sun: Sun,
  sparkles: Sparkles,
  coffee: Coffee,
  leaf: Leaf,
} satisfies Record<Exclude<ImageTextContent['eyebrowIcon'], 'none'>, LucideIcon>
