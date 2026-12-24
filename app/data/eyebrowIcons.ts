import { Coffee, Leaf, Sparkles, Sun, type LucideIcon } from '@lucide/vue'
import type { HeroBlock } from '#shared/types/storefront'

export const eyebrowIcons = {
  sun: Sun,
  sparkles: Sparkles,
  coffee: Coffee,
  leaf: Leaf,
} satisfies Record<Exclude<HeroBlock['eyebrowIcon'], 'none'>, LucideIcon>
