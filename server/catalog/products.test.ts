import { describe, expect, it } from 'vitest'
import { searchProducts } from '../../shared/utils/searchProducts'
import { selectProducts } from '../../shared/utils/selectProducts'
import { sortProducts } from '../../shared/utils/sortProducts'
import { products } from '../mocks/products'
import { productQuery } from './productQuery'

function queryProducts(query: Record<string, string | string[]>) {
  return selectProducts(products, productQuery.parse(query))
}

describe('catalog filters', () => {
  it('returns the full catalog by default and for disabled filters', () => {
    expect(queryProducts({})).toEqual(products)
    expect(queryProducts({ inStock: 'false', onSale: 'false' })).toEqual(
      products,
    )
  })

  it('splits the catalog into Coffee and Beyond coffee', () => {
    const coffee = queryProducts({ category: 'coffee' })
    const other = queryProducts({ excludeCategory: 'coffee' })

    expect(coffee).toHaveLength(6)
    expect(coffee.every((product) => product.categoryId === 'coffee')).toBe(
      true,
    )
    expect(other).toEqual(
      products.filter((product) => !coffee.includes(product)),
    )
  })

  it('accepts multiple categories in the same selection', () => {
    const items = queryProducts({ category: ['mugs', 'brewers'] })
    expect(items).toEqual(
      queryProducts({ excludeCategory: ['coffee', 'accessories'] }),
    )
    expect(items).toHaveLength(8)
  })

  it.each(['include', 'exclude'] as const)(
    'keeps other filters active when the %s selection is empty',
    (mode) => {
      const items = selectProducts(products, {
        type: 'filtered',
        categories: { mode, ids: [] },
        inStockOnly: true,
      })
      expect(items).toEqual(products.filter((product) => product.stock > 0))
    },
  )

  it('combines category, stock and discount filters', () => {
    const items = queryProducts({
      category: 'coffee',
      inStock: 'true',
      onSale: 'true',
    })
    expect(items.map((product) => product.id)).toEqual([
      'winter-blend',
      'golden-hour',
    ])
  })

  it.each([
    { category: 'coffee', excludeCategory: 'mugs' },
    { category: 'unknown' },
    { inStock: 'yes' },
    { onSale: ['true', 'false'] },
    { storeId: 'other-store' },
  ])('rejects invalid query %j', (query) => {
    expect(productQuery.safeParse(query).success).toBe(false)
  })
})

describe('product search', () => {
  it('returns the original selection for a blank query', () => {
    expect(searchProducts(products, '   ')).toBe(products)
  })

  it('matches names across selected categories and keeps results sortable', () => {
    const selection = queryProducts({ category: ['mugs', 'brewers'] })
    const matches = searchProducts(selection, '  GlAsS ')
    expect(
      sortProducts(matches, 'name-asc').map((product) => product.name),
    ).toEqual([
      'Double Wall Glass Mug',
      'Glass French Press',
      'Glass Pour-Over Dripper',
    ])
    expect(searchProducts(selection, 'Winter Blend')).toEqual([])
  })
})

describe('manual selection', () => {
  it('preserves the chosen order and skips unavailable IDs', () => {
    const items = selectProducts(products, {
      type: 'manual',
      productIds: ['sage-mug', 'missing', 'winter-blend'],
    })
    expect(items.map((product) => product.id)).toEqual([
      'sage-mug',
      'winter-blend',
    ])
  })
})

describe('product sorting', () => {
  const ids = ['winter-blend', 'forest-mist', 'ember-roast', 'golden-hour']
  const selection = Object.freeze(
    selectProducts(products, { type: 'manual', productIds: ids }),
  )

  it('uses sale prices and preserves the original order for equal prices', () => {
    expect(sortProducts(selection, 'price-asc').map((item) => item.id)).toEqual(
      ['golden-hour', 'winter-blend', 'ember-roast', 'forest-mist'],
    )
    expect(
      sortProducts(selection, 'price-desc').map((item) => item.id),
    ).toEqual(['forest-mist', 'winter-blend', 'ember-roast', 'golden-hour'])
  })

  it('sorts by name in both directions without changing the selection', () => {
    const alphabetical = [
      'ember-roast',
      'forest-mist',
      'golden-hour',
      'winter-blend',
    ]
    expect(sortProducts(selection, 'name-asc').map((item) => item.id)).toEqual(
      alphabetical,
    )
    expect(sortProducts(selection, 'name-desc').map((item) => item.id)).toEqual(
      alphabetical.toReversed(),
    )
    expect(sortProducts(selection, 'default').map((item) => item.id)).toEqual(
      ids,
    )
  })
})
