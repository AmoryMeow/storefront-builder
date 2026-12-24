import type { SavedStorefront } from '#shared/types/storefront'
import { createProductCardSettings } from '../../shared/utils/productCardSettings'
import type { StorefrontVersions } from '../storefront/getEditorStorefront'
import { store } from './store'

export function createDemoStorefront(): SavedStorefront {
  return {
    id: 'storefront-1',
    storeId: store.id,
    updatedAt: '2026-12-01T10:00:00Z',
    header: {
      hidden: false,
      layout: 'split',
      showStoreName: true,
      showLogo: true,
      showCart: true,
      links: [
        {
          id: 'header-coffee',
          label: 'Coffee',
          action: { type: 'scroll-to-block', blockId: 'products-coffee' },
        },
        {
          id: 'header-essentials',
          label: 'Beyond coffee',
          action: { type: 'scroll-to-block', blockId: 'products-essentials' },
        },
        {
          id: 'header-catalog',
          label: 'All products',
          action: { type: 'view-catalog' },
        },
      ],
      textColor: '#281c15',
      backgroundColor: '#fffdf8',
    },
    blocks: [
      {
        id: 'hero-1',
        kind: 'hero',
        hidden: false,
        title: 'Winter Blend',
        eyebrow: 'Limited edition',
        eyebrowIcon: 'sun',
        description:
          'Dark chocolate, candied orange and a hint of warming spice.',
        showButton: true,
        buttonLabel: 'Shop the blend',
        buttonAction: { type: 'add-to-cart', productId: 'winter-blend' },
        imageUrl: '/images/hero.webp',
        textAlign: 'left',
        headingScalePercent: 100,
        overlayOpacityPercent: 0,
        textColor: '#fff9ed',
        backgroundColor: '#24100b',
      },
      {
        id: 'products-coffee',
        kind: 'product-list',
        hidden: false,
        title: 'Coffee',
        source: {
          type: 'filtered',
          categories: { mode: 'include', ids: ['coffee'] },
        },
        sortBy: 'default',
        productLimit: null,
        layout: 'grid',
        productsPerRow: 3,
        card: createProductCardSettings(),
        textColor: '#281c15',
        backgroundColor: '#fffdf8',
      },
      {
        id: 'products-essentials',
        kind: 'product-list',
        hidden: false,
        title: 'Beyond coffee',
        source: {
          type: 'filtered',
          categories: { mode: 'exclude', ids: ['coffee'] },
        },
        sortBy: 'default',
        productLimit: null,
        layout: 'carousel',
        productsPerRow: 3,
        card: createProductCardSettings(),
        textColor: '#281c15',
        backgroundColor: '#fffdf8',
      },
    ],
    footer: {
      hidden: false,
      layout: 'split',
      showStoreName: true,
      description: store.description,
      copyright: '© 2026 Morrow Coffee Roasters',
      links: [
        {
          id: 'footer-catalog',
          label: 'All products',
          action: { type: 'view-catalog' },
        },
      ],
      textColor: '#fff9ed',
      backgroundColor: '#281c15',
    },
  }
}

export const storefrontVersions: StorefrontVersions = {
  draft: null,
  published: createDemoStorefront(),
}
