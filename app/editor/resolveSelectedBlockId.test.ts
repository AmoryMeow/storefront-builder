import { describe, expect, it } from 'vitest'
import { resolveSelectedBlockId } from './resolveSelectedBlockId'

describe('resolveSelectedBlockId', () => {
  const blocks = [
    { id: 'hero', hidden: false },
    { id: 'coffee', hidden: true },
    { id: 'mugs', hidden: true },
    { id: 'brewers', hidden: false },
    { id: 'accessories', hidden: true },
  ]

  it('keeps the selected block when another block changes visibility', () => {
    expect(resolveSelectedBlockId(blocks, 'brewers')).toBe('brewers')
  })

  it('skips hidden blocks to select the next visible block', () => {
    expect(resolveSelectedBlockId(blocks, 'coffee')).toBe('brewers')
  })

  it('falls back to the preceding visible block at the end', () => {
    expect(resolveSelectedBlockId(blocks, 'accessories')).toBe('brewers')
  })

  it('selects the first visible block when the selection is empty or missing', () => {
    const restored = blocks.slice(1)
    expect(resolveSelectedBlockId(restored, null)).toBe('brewers')
    expect(resolveSelectedBlockId(restored, 'hero')).toBe('brewers')
  })

  it('clears the selection when no blocks are visible', () => {
    expect(resolveSelectedBlockId(blocks.slice(1, 3), 'coffee')).toBeNull()
    expect(resolveSelectedBlockId([], null)).toBeNull()
  })
})
