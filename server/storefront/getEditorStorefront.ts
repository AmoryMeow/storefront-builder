import type { Store } from '#shared/types/store'
import type { SavedStorefront, Storefront } from '#shared/types/storefront'
import { createDefaultStorefront } from './createDefaultStorefront'

export interface StorefrontVersions {
  draft: SavedStorefront | null
  published: SavedStorefront | null
}

export function getEditorStorefront(
  store: Store,
  { draft, published }: StorefrontVersions,
): Storefront | SavedStorefront {
  if (draft?.storeId === store.id) return structuredClone(draft)
  if (published?.storeId === store.id) return structuredClone(published)

  return createDefaultStorefront(store)
}
