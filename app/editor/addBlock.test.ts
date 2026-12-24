import { assert, describe, expect, it } from 'vitest'
import type { StorefrontBlock } from '#shared/types/storefront'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { addBlock } from './addBlock'

describe('addBlock', () => {
  it('starts an empty storefront with a visible hero without a product link', () => {
    const blocks: StorefrontBlock[] = []
    const id = addBlock(blocks, 'hero', null)

    expect(blocks).toHaveLength(1)
    expect(blocks[0]).toMatchObject({
      id,
      kind: 'hero',
      hidden: false,
      eyebrowIcon: 'none',
      imageUrl: null,
      showButton: false,
      buttonLabel: 'View catalog',
      buttonAction: { type: 'view-catalog' },
    })
  })

  it('inserts an image with text with its own layout and a hidden button', () => {
    const { blocks } = createDemoStorefront()
    const id = addBlock(blocks, 'image-with-text', 'hero-1')
    const added = blocks[1]

    expect(added).toMatchObject({
      id,
      kind: 'image-with-text',
      hidden: false,
      imagePosition: 'left',
      imageUrl: expect.stringMatching(/^\/images\//),
      textAlign: 'left',
      showButton: false,
      buttonAction: { type: 'view-catalog' },
    })
    expect(added).not.toHaveProperty('overlayOpacityPercent')
  })

  it('inserts a visible shipping announcement after the selected block', () => {
    const { blocks } = createDemoStorefront()
    const id = addBlock(blocks, 'announcement', 'hero-1')

    expect(blocks[1]).toEqual({
      id,
      kind: 'announcement',
      hidden: false,
      title: 'Free shipping on orders over €50',
      textColor: '#fff9ed',
      backgroundColor: '#8d3d25',
    })
  })

  it('inserts a centered story with text fields only', () => {
    const { blocks } = createDemoStorefront()
    const id = addBlock(blocks, 'story', 'hero-1')
    const story = blocks[1]

    expect(story).toMatchObject({
      id,
      kind: 'story',
      hidden: false,
      eyebrow: 'Our story',
      eyebrowIcon: 'none',
      title: 'A slower morning',
      description: expect.stringContaining('Morrow'),
      textAlign: 'center',
      headingScalePercent: 100,
    })
    expect(story).not.toHaveProperty('imageUrl')
    expect(story).not.toHaveProperty('buttonAction')
  })

  it('inserts a centered quote with a separate author', () => {
    const { blocks } = createDemoStorefront()
    const id = addBlock(blocks, 'quote', 'hero-1')

    expect(blocks[1]).toMatchObject({
      id,
      kind: 'quote',
      hidden: false,
      title: 'The best part of my morning.',
      author: 'Mila, Belgrade',
      textAlign: 'center',
      headingScalePercent: 100,
    })
  })

  it('inserts a FAQ with two distinct questions and answers', () => {
    const { blocks } = createDemoStorefront()
    const id = addBlock(blocks, 'faq', 'hero-1')
    const faq = blocks[1]
    assert(faq?.kind === 'faq')

    expect(faq.id).toBe(id)
    expect(faq.items).toHaveLength(2)
    expect(new Set(faq.items.map((item) => item.id)).size).toBe(2)
    expect(faq.items.map((item) => item.question)).toEqual([
      'When will my order ship?',
      'Can I order ground coffee?',
    ])
    for (const item of faq.items) expect(item.answer.trim()).not.toBe('')
  })

  it('inserts an unfiltered grid after the selected block', () => {
    const { blocks } = createDemoStorefront()
    const id = addBlock(blocks, 'product-list', 'products-coffee')

    expect(blocks.map((block) => block.id)).toEqual([
      'hero-1',
      'products-coffee',
      id,
      'products-essentials',
    ])
    expect(blocks[2]).toMatchObject({
      kind: 'product-list',
      hidden: false,
      source: { type: 'all' },
      layout: 'grid',
      productsPerRow: 3,
      productLimit: null,
      card: {
        showImage: true,
        showName: true,
        showCategory: false,
        showDescription: true,
        showPrice: true,
        showOriginalPrice: true,
        stockStatus: 'out-of-stock',
      },
    })
  })

  it('appends a visible block when all existing blocks are hidden', () => {
    const { blocks } = createDemoStorefront()
    for (const block of blocks) block.hidden = true
    const id = addBlock(blocks, 'hero', null)

    expect(blocks.at(-1)?.id).toBe(id)
    expect(blocks.filter((block) => !block.hidden)).toHaveLength(1)
  })

  it('creates independent product lists with unique IDs', () => {
    const blocks: StorefrontBlock[] = []
    const firstId = addBlock(blocks, 'product-list', null)
    const secondId = addBlock(blocks, 'product-list', firstId)
    const [first, second] = blocks

    assert(first?.kind === 'product-list' && second?.kind === 'product-list')
    expect(secondId).not.toBe(firstId)
    expect(second.source).not.toBe(first.source)
    expect(second.card).not.toBe(first.card)
  })
})
