import type { Store } from '#shared/types/store'
import type { Storefront } from '#shared/types/storefront'
import { createProductCardSettings } from '../../shared/utils/productCardSettings'

export function createDefaultStorefront(store: Store): Storefront {
  return {
    storeId: store.id,
    header: {
      hidden: false,
      layout: 'split',
      showStoreName: true,
      showLogo: true,
      showCart: true,
      links: [
        {
          id: 'header-catalog',
          label: 'All products',
          action: { type: 'view-catalog' },
        },
      ],
      textColor: '#111827',
      backgroundColor: '#ffffff',
    },
    blocks: [
      {
        id: 'hero',
        kind: 'hero',
        hidden: false,
        title: store.name,
        eyebrow: '',
        eyebrowIcon: 'none',
        description: store.description,
        showButton: false,
        buttonLabel: 'View catalog',
        buttonAction: { type: 'view-catalog' },
        imageUrl: null,
        textAlign: 'center',
        headingScalePercent: 100,
        overlayOpacityPercent: 0,
        textColor: '#172554',
        backgroundColor: '#eff6ff',
      },
      {
        id: 'products',
        kind: 'product-list',
        hidden: false,
        title: 'All products',
        source: { type: 'all' },
        sortBy: 'default',
        productLimit: null,
        layout: 'grid',
        productsPerRow: 3,
        card: createProductCardSettings(),
        textColor: '#111827',
        backgroundColor: '#ffffff',
      },
    ],
    footer: {
      hidden: false,
      layout: 'split',
      showStoreName: true,
      description: store.description,
      copyright: `© ${store.name}`,
      links: [],
      textColor: '#ffffff',
      backgroundColor: '#172554',
    },
  }
}
