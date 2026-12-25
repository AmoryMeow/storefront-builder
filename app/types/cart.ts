import type { ComputedRef, InjectionKey } from 'vue'
import type { useCart } from '../composables/useCart'

type PreviewCart = ReturnType<typeof useCart> & { open: () => void }

export const cartKey: InjectionKey<ComputedRef<PreviewCart | null>> =
  Symbol('previewCart')
