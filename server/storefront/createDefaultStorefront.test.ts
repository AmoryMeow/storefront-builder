import { describe, expect, it } from 'vitest'
import { store } from '../mocks/store'
import { createDefaultStorefront } from './createDefaultStorefront'

describe('createDefaultStorefront', () => {
  it('uses the supplied store and its full catalog', () => {
    const newStore = {
      ...store,
      id: 'store-2',
      name: 'Paper Studio',
      description: 'Notebooks and stationery.',
    }
    const storefront = createDefaultStorefront(newStore)

    expect(storefront.storeId).toBe(newStore.id)
    expect(storefront.blocks).toMatchObject([
      {
        kind: 'hero',
        title: newStore.name,
        eyebrowIcon: 'none',
        description: newStore.description,
        imageUrl: null,
        showButton: false,
        buttonLabel: 'View catalog',
        buttonAction: { type: 'view-catalog' },
      },
      {
        kind: 'product-list',
        source: { type: 'all' },
        sortBy: 'default',
        productLimit: null,
        layout: 'grid',
        card: {
          showCategory: false,
          showPrice: true,
          stockStatus: 'out-of-stock',
        },
      },
    ])
    expect(storefront).not.toHaveProperty('id')
    expect(storefront).not.toHaveProperty('updatedAt')
  })

  it('creates independent blocks on each call', () => {
    const first = createDefaultStorefront(store)
    const second = createDefaultStorefront(store)

    for (const block of first.blocks) {
      block.title = 'Edited'
    }
    first.blocks.pop()

    expect(second.blocks.map((block) => block.title)).toEqual([
      store.name,
      'All products',
    ])
  })
})
