export function useProductCatalog({ immediate = true } = {}) {
  return useFetch('/api/products', { key: 'product-catalog', immediate })
}
