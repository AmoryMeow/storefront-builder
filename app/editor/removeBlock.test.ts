import { assert, describe, expect, it } from 'vitest'
import { reactive } from 'vue'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { removeBlock, restoreBlock } from './removeBlock'

describe('removeBlock', () => {
  it('selects the next block and restores the original object in place', () => {
    const blocks = reactive(createDemoStorefront().blocks)
    const coffee = blocks[1]
    assert.isDefined(coffee)
    coffee.title = 'New arrivals'

    const removal = removeBlock(blocks, coffee.id)
    assert.isNotNull(removal)
    expect(removal.selectedId).toBe('products-essentials')
    expect(blocks.map((block) => block.id)).toEqual([
      'hero-1',
      'products-essentials',
    ])

    restoreBlock(blocks, removal)
    expect(blocks[1]).toBe(coffee)
    expect(blocks[1]?.title).toBe('New arrivals')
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

  it('can remove and restore the only block', () => {
    const blocks = createDemoStorefront().blocks.slice(0, 1)
    const removal = removeBlock(blocks, 'hero-1')
    assert.isNotNull(removal)
    expect(removal.selectedId).toBeNull()
    expect(blocks).toHaveLength(0)

    restoreBlock(blocks, removal)
    expect(blocks).toEqual([removal.block])
  })

  it('leaves the list unchanged when the block is missing', () => {
    const { blocks } = createDemoStorefront()
    expect(removeBlock(blocks, 'missing')).toBeNull()
    expect(blocks).toEqual(createDemoStorefront().blocks)
  })
})
