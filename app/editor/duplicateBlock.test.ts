import { describe, expect, it } from 'vitest'
import { reactive } from 'vue'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { duplicateBlock } from './duplicateBlock'

describe('duplicateBlock', () => {
  it('inserts a copy after the original with a fresh ID each time', () => {
    const blocks = reactive(createDemoStorefront().blocks)
    const first = duplicateBlock(blocks, 'hero-1')
    const second = duplicateBlock(blocks, 'hero-1')

    expect(blocks.map((block) => block.id)).toEqual([
      'hero-1',
      second,
      first,
      'products-coffee',
      'products-essentials',
    ])
    expect(new Set(blocks.map((block) => block.id)).size).toBe(blocks.length)
    expect(blocks[1]).toEqual({ ...blocks[0], id: second })
  })

  it('keeps filters and card settings independent when copying the last block', () => {
    const blocks = reactive(createDemoStorefront().blocks)
    const id = duplicateBlock(blocks, 'products-essentials')
    const copy = blocks.at(-1)
    const original = blocks.at(-2)
    expect(copy?.id).toBe(id)
    if (
      copy?.kind !== 'product-list' ||
      copy.source.type !== 'filtered' ||
      original?.kind !== 'product-list' ||
      original.source.type !== 'filtered'
    )
      throw new Error('Expected two filtered lists')

    copy.source.categories?.ids.push('mugs')
    copy.card.showDescription = false
    expect(original.card.showDescription).toBe(true)
    expect(copy.source.categories?.ids).toEqual(['coffee', 'mugs'])
    expect(original.source.categories?.ids).toEqual(['coffee'])
  })

  it('preserves manual order without sharing the product IDs', () => {
    const blocks = reactive(createDemoStorefront().blocks)
    const original = blocks[1]
    if (original?.kind !== 'product-list')
      throw new Error('Expected a product list')
    original.source = {
      type: 'manual',
      productIds: ['sage-mug', 'winter-blend'],
    }
    duplicateBlock(blocks, original.id)
    const copy = blocks[2]
    if (copy?.kind !== 'product-list' || copy.source.type !== 'manual') {
      throw new Error('Expected a manual list')
    }

    copy.source.productIds.reverse()
    expect(copy.source.productIds).toEqual(['winter-blend', 'sage-mug'])
    expect(original.source.productIds).toEqual(['sage-mug', 'winter-blend'])
  })

  it('leaves the list unchanged when the block is missing', () => {
    const { blocks } = createDemoStorefront()
    expect(duplicateBlock(blocks, 'missing')).toBeNull()
    expect(blocks).toEqual(createDemoStorefront().blocks)
  })
})
