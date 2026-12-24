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

  it('provides catalog navigation and a footer for the supplied store', () => {
    const { header, footer } = createDefaultStorefront({
      ...store,
      name: 'Paper Studio',
      description: 'Notebooks and stationery.',
    })

    expect(header).toMatchObject({
      hidden: false,
      layout: 'split',
      showStoreName: true,
      showLogo: true,
      showCart: true,
      links: [{ label: 'All products', action: { type: 'view-catalog' } }],
    })
    expect(footer).toMatchObject({
      hidden: false,
      layout: 'split',
      showStoreName: true,
      description: 'Notebooks and stationery.',
      copyright: '© Paper Studio',
    })
  })

  it('creates independent areas and blocks on each call', () => {
    const first = createDefaultStorefront(store)
    const second = createDefaultStorefront(store)

    for (const block of first.blocks) {
      block.title = 'Edited'
    }
    first.blocks.pop()
    first.header.links.pop()
    first.footer.hidden = true

    expect(second.header.links).toHaveLength(1)
    expect(second.footer.hidden).toBe(false)
    expect(second.blocks.map((block) => block.title)).toEqual([
      store.name,
      'All products',
    ])
  })
})
