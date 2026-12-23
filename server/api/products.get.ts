import { selectProducts } from '#shared/utils/selectProducts'
import { productQuery } from '../catalog/productQuery'
import { products } from '../mocks/products'
import { store } from '../mocks/store'

export default defineEventHandler(async (event) => {
  const source = await getValidatedQuery(event, productQuery.parse)
  const catalog = products.filter((product) => product.storeId === store.id)

  return selectProducts(catalog, source)
})
