export function useCategories() {
  return useFetch('/api/categories', { key: 'categories', immediate: false })
}
