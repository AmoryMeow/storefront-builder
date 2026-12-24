import { assert, describe, expect, it } from 'vitest'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { moveBlock } from './moveBlock'

describe('moveBlock', () => {
  it('moves a block to the requested position in either direction', () => {
    const { blocks } = createDemoStorefront()
    const original = [...blocks]

    moveBlock(blocks, 'hero-1', 2)
    expect(blocks.map((block) => block.id)).toEqual([
      'products-coffee',
      'products-essentials',
      'hero-1',
    ])

    moveBlock(blocks, 'hero-1', 0)
    expect(blocks).toEqual(original)
  })

  it('keeps the same block and its settings when moving a hidden layer', () => {
    const { blocks } = createDemoStorefront()
    const coffee = blocks[1]
    assert(coffee?.kind === 'product-list')
    coffee.hidden = true
    coffee.productLimit = 2

    moveBlock(blocks, coffee.id, 0)

    expect(blocks[0]).toBe(coffee)
    expect(blocks[0]).toMatchObject({ hidden: true, productLimit: 2 })
    expect(blocks[1]?.id).toBe('hero-1')
  })

  it.each([
    ['missing', 0],
    ['hero-1', -1],
    ['products-essentials', 3],
    ['products-coffee', 1],
  ] as const)('leaves the order unchanged for %s at index %i', (id, index) => {
    const { blocks } = createDemoStorefront()
    moveBlock(blocks, id, index)
    expect(blocks).toEqual(createDemoStorefront().blocks)
  })
})
