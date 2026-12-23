import { describe, expect, it } from 'vitest'
import { store } from '../mocks/store'
import { createDemoStorefront } from '../mocks/storefront'
import { createDefaultStorefront } from './createDefaultStorefront'
import { getEditorStorefront } from './getEditorStorefront'

describe('getEditorStorefront', () => {
  it('prefers a saved draft even when all blocks have been removed', () => {
    const published = createDemoStorefront()
    const draft = { ...published, blocks: [] }
    const result = getEditorStorefront(store, { draft, published })

    expect(result).toEqual(draft)
    expect(result.blocks).not.toBe(draft.blocks)
  })

  it('opens an independent copy of the published storefront without a draft', () => {
    const published = createDemoStorefront()
    const result = getEditorStorefront(store, { draft: null, published })

    expect(result).toEqual(published)
    for (const block of result.blocks) {
      block.title = 'Edited'
      if (block.kind === 'product-list' && block.source.type === 'filtered') {
        block.source.categories?.ids.push('mugs')
      }
    }
    expect(published).toEqual(createDemoStorefront())
  })

  it('creates the default storefront when neither version exists', () => {
    const result = getEditorStorefront(store, { draft: null, published: null })
    expect(result).toEqual(createDefaultStorefront(store))
  })

  it('ignores versions belonging to another store', () => {
    const other = { ...createDemoStorefront(), storeId: 'store-2' }
    const published = createDemoStorefront()

    expect(getEditorStorefront(store, { draft: other, published })).toEqual(
      published,
    )
    expect(
      getEditorStorefront(store, { draft: null, published: other }),
    ).toEqual(createDefaultStorefront(store))
  })
})
