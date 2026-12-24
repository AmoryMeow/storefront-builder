import { describe, expect, it } from 'vitest'
import { store } from '../mocks/store'
import { createDemoStorefront } from '../mocks/storefront'
import { createDefaultStorefront } from './createDefaultStorefront'
import { getEditorStorefront } from './getEditorStorefront'

describe('getEditorStorefront', () => {
  it('prefers a saved draft even when all blocks have been removed', () => {
    const published = createDemoStorefront()
    const draft = createDemoStorefront()
    draft.blocks = []
    draft.header.hidden = true
    draft.header.links = []
    draft.footer.description = 'Opening soon.'
    const result = getEditorStorefront(store, { draft, published })

    expect(result).toEqual(draft)
    expect(result.blocks).not.toBe(draft.blocks)
    result.header.hidden = false
    result.footer.links.pop()
    expect(draft.header.hidden).toBe(true)
    expect(draft.footer.links).toHaveLength(1)
  })

  it('links each demo collection to its own block and the catalog to all products', () => {
    const { header, blocks, footer } = getEditorStorefront(store, {
      draft: null,
      published: createDemoStorefront(),
    })
    const collections = blocks.filter((block) => block.kind === 'product-list')
    expect(collections).toHaveLength(2)
    for (const collection of collections) {
      expect(header.links).toContainEqual(
        expect.objectContaining({
          label: collection.title,
          action: { type: 'scroll-to-block', blockId: collection.id },
        }),
      )
    }
    for (const area of [header, footer]) {
      expect(
        area.links.some((link) => link.action.type === 'view-catalog'),
      ).toBe(true)
    }
  })

  it('opens an independent copy of the published storefront without a draft', () => {
    const published = createDemoStorefront()
    const result = getEditorStorefront(store, { draft: null, published })

    expect(result).toEqual(published)
    for (const link of result.header.links) {
      if (link.action.type === 'scroll-to-block') link.action.blockId = null
    }
    result.footer.links.pop()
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
