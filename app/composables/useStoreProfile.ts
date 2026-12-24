import type { Store } from '#shared/types/store'

const profileKey = 'store-profile'

export function useStoreProfile() {
  return useFetch('/api/store', { key: profileKey })
}

export function useCachedStoreProfile() {
  return useNuxtData<Store>(profileKey).data
}
