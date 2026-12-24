import { products } from '../mocks/products'
import { store } from '../mocks/store'

export default defineEventHandler(() => [
  { name: 'Winter Blend banner', url: '/images/hero.webp' },
  ...products.flatMap((product) =>
    product.storeId === store.id && product.imageUrl
      ? [{ name: product.name, url: product.imageUrl }]
      : [],
  ),
])
