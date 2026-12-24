import type { FaqItem } from '../types/storefront'

export function isCompleteFaqItem(item: FaqItem) {
  return Boolean(item.question.trim() && item.answer.trim())
}
