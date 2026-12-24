export function useProductCatalog({
  immediate = true,
}: { immediate?: MaybeRef<boolean> } = {}) {
  const catalog = useFetch('/api/products', {
    key: 'product-catalog',
    immediate: unref(immediate),
  })

  if (isRef(immediate)) {
    watch(immediate, (needed) => {
      if (needed && catalog.status.value === 'idle') catalog.refresh()
    })
  }

  return catalog
}
