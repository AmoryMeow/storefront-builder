import { Coffee, Leaf, Sparkles, Sun, type LucideIcon } from '@lucide/vue'
import type { TextContent } from '#shared/types/storefront'

export const eyebrowIcons = {
  sun: Sun,
  sparkles: Sparkles,
  coffee: Coffee,
  leaf: Leaf,
} satisfies Record<Exclude<TextContent['eyebrowIcon'], 'none'>, LucideIcon>
