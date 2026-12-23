import { store } from '../mocks/store'
import { storefrontVersions } from '../mocks/storefront'
import { getEditorStorefront } from '../storefront/getEditorStorefront'

export default defineEventHandler(() =>
  getEditorStorefront(store, storefrontVersions),
)
