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
        id: 'announcement-origin',
        kind: 'announcement',
        hidden: false,
        title: 'Small-batch specialty coffee roasted in Belgrade',
        textColor: '#fff9ed',
        backgroundColor: '#344b3e',
      },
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
        productLimit: 3,
        layout: 'grid',
        productsPerRow: 3,
        card: createProductCardSettings(),
        textColor: '#281c15',
        backgroundColor: '#fffdf8',
      },
      {
        id: 'pour-over-guide',
        kind: 'image-with-text',
        hidden: false,
        title: 'A slower way to brew',
        eyebrow: 'The pour-over ritual',
        eyebrowIcon: 'coffee',
        description:
          'A glass dripper, a paper filter and a few unhurried minutes. Start with a medium grind and pour in slow circles.',
        showButton: true,
        buttonLabel: 'Explore brewing gear',
        buttonAction: {
          type: 'scroll-to-block',
          blockId: 'products-essentials',
        },
        imageUrl: '/images/products/glass-dripper.webp',
        imagePosition: 'right',
        textAlign: 'left',
        headingScalePercent: 100,
        textColor: '#24372d',
        backgroundColor: '#e8eee5',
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
        productLimit: 8,
        layout: 'carousel',
        productsPerRow: 3,
        card: createProductCardSettings(),
        textColor: '#281c15',
        backgroundColor: '#fffdf8',
      },
      {
        id: 'brewing-faq',
        kind: 'faq',
        hidden: false,
        title: 'Good to know',
        textColor: '#281c15',
        backgroundColor: '#f4eee4',
        items: [
          {
            id: 'faq-first-coffee',
            question: 'Which coffee should I start with?',
            answer:
              'Try Winter Blend if you like dark chocolate and candied orange. For a lighter, fruitier cup, look for Golden Hour in the catalog.',
          },
          {
            id: 'faq-pour-over',
            question: 'What do I need for pour-over?',
            answer:
              'Start with a dripper, a matching paper filter, a kettle and a mug or server. A kitchen scale helps you repeat the recipe you like.',
          },
          {
            id: 'faq-storage',
            question: 'How should I store my coffee?',
            answer:
              'Keep the bag sealed in a cool, dry cupboard away from direct light. Grind just before brewing for the most aroma.',
          },
        ],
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
