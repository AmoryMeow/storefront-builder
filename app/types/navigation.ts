import type { ComputedRef, InjectionKey } from 'vue'

interface StorefrontNavigation {
  blockTarget: (blockId: string) => string
  openCatalog: () => void
}

export const navigationKey: InjectionKey<
  ComputedRef<StorefrontNavigation | null>
> = Symbol('storefrontNavigation')
