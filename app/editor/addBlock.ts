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
        title: 'The art of pour-over',
        eyebrow: 'Brewing guide',
        eyebrowIcon: 'coffee',
        description:
          'Rinse the filter, add freshly ground coffee and pour in slow circles for a clean, balanced cup.',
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
        title: 'Free shipping on orders over €50',
        textColor: '#fff9ed',
        backgroundColor: '#8d3d25',
      }
    case 'story':
      return {
        id,
        kind,
        hidden: false,
        title: 'A slower morning',
        eyebrow: 'Our story',
        eyebrowIcon: 'none',
        description:
          'At Morrow, we roast small batches of coffee in Belgrade. Each blend starts at our tasting table and ends in your favourite cup.',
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
        title: 'The best part of my morning.',
        author: 'Mila, Belgrade',
        textAlign: 'center',
        headingScalePercent: 100,
        textColor: '#33271e',
        backgroundColor: '#ebeedf',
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
