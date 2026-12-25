import type { InjectionKey } from 'vue'

export const blockTargetKey: InjectionKey<(blockId: string) => string | null> =
  Symbol('blockTarget')
