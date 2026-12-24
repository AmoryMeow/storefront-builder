import { assert, describe, expect, it } from 'vitest'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { removeBlock } from './removeBlock'

describe('removeBlock', () => {
  it('removes the selected block and selects the next one', () => {
    const { blocks } = createDemoStorefront()
    const removal = removeBlock(blocks, 'products-coffee')
    assert.isNotNull(removal)
    expect(removal.selectedId).toBe('products-essentials')
    expect(blocks.map((block) => block.id)).toEqual([
      'hero-1',
      'products-essentials',
    ])
  })

  it('skips hidden blocks in either direction', () => {
    const { blocks } = createDemoStorefront()
    const coffee = blocks[1]
    assert.isDefined(coffee)
    coffee.hidden = true

    expect(removeBlock([...blocks], 'hero-1')?.selectedId).toBe(
      'products-essentials',
    )
    expect(removeBlock(blocks, 'products-essentials')?.selectedId).toBe(
      'hero-1',
    )
  })

  it('clears selection when only hidden blocks remain', () => {
    const { blocks } = createDemoStorefront()
    for (const block of blocks) block.hidden = block.id !== 'products-coffee'

    expect(removeBlock(blocks, 'products-coffee')?.selectedId).toBeNull()
    expect(blocks).toHaveLength(2)
  })

  it('clears selection when removing the only block', () => {
    const blocks = createDemoStorefront().blocks.slice(0, 1)
    const removal = removeBlock(blocks, 'hero-1')
    assert.isNotNull(removal)
    expect(removal.selectedId).toBeNull()
    expect(blocks).toHaveLength(0)
  })

  it('leaves the list unchanged when the block is missing', () => {
    const { blocks } = createDemoStorefront()
    expect(removeBlock(blocks, 'missing')).toBeNull()
    expect(blocks).toEqual(createDemoStorefront().blocks)
  })
})
