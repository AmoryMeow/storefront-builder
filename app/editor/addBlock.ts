import type { StorefrontBlock } from '#shared/types/storefront'
import { createProductCardSettings } from '../../shared/utils/productCardSettings'

function createBlock(kind: StorefrontBlock['kind']): StorefrontBlock {
  const id = crypto.randomUUID()

  switch (kind) {
    case 'hero':
      return {
        id,
        kind,
        hidden: false,
        title: 'Welcome to our store',
        eyebrow: '',
        eyebrowIcon: 'none',
        description: '',
        showButton: false,
        buttonLabel: 'View catalog',
        buttonAction: { type: 'view-catalog' },
        imageUrl: null,
        textAlign: 'center',
        headingScalePercent: 100,
        overlayOpacityPercent: 0,
        textColor: '#fff9ed',
        backgroundColor: '#24100b',
      }
    case 'image-with-text':
      return {
        id,
        kind,
        hidden: false,
        title: 'Made with care',
        eyebrow: 'Behind the product',
        eyebrowIcon: 'sparkles',
        description:
          'Show how a product is made, or share a tip for getting the most out of it.',
        showButton: false,
        buttonLabel: 'View catalog',
        buttonAction: { type: 'view-catalog' },
        imageUrl: '/images/products/ceramic-dripper.webp',
        imagePosition: 'left',
        textAlign: 'left',
        headingScalePercent: 100,
        textColor: '#281c15',
        backgroundColor: '#fffdf8',
      }
    case 'announcement':
      return {
        id,
        kind,
        hidden: false,
        title: 'New arrivals are here',
        textColor: '#fff9ed',
        backgroundColor: '#8d3d25',
      }
    case 'story':
      return {
        id,
        kind,
        hidden: false,
        title: 'How it all began',
        eyebrow: 'Our story',
        eyebrowIcon: 'none',
        description:
          'Share how your store started, what you make and what matters to you.',
        textAlign: 'center',
        headingScalePercent: 100,
        textColor: '#33271e',
        backgroundColor: '#eee9dd',
      }
    case 'quote':
      return {
        id,
        kind,
        hidden: false,
        title: 'Add a few words from a happy customer.',
        author: 'Customer name',
        textAlign: 'center',
        headingScalePercent: 100,
        textColor: '#33271e',
        backgroundColor: '#ebeedf',
      }
    case 'faq':
      return {
        id,
        kind,
        hidden: false,
        title: 'Frequently asked questions',
        items: [
          {
            id: crypto.randomUUID(),
            question: 'When will my order ship?',
            answer:
              'Let customers know how soon you pack and ship their orders.',
          },
          {
            id: crypto.randomUUID(),
            question: 'Can I return an item?',
            answer: 'Explain how returns and exchanges work in your store.',
          },
        ],
        textColor: '#281c15',
        backgroundColor: '#fffdf8',
      }
    case 'product-list':
      return {
        id,
        kind,
        hidden: false,
        title: 'Our products',
        source: { type: 'all' },
        sortBy: 'default',
        productLimit: null,
        layout: 'grid',
        productsPerRow: 3,
        card: createProductCardSettings(),
        textColor: '#281c15',
        backgroundColor: '#fffdf8',
      }
  }
}

export function addBlock(
  blocks: StorefrontBlock[],
  kind: StorefrontBlock['kind'],
  selectedId: string | null,
) {
  const block = createBlock(kind)
  const index = blocks.findIndex((item) => item.id === selectedId)
  blocks.splice(index === -1 ? blocks.length : index + 1, 0, block)
  return block.id
}
