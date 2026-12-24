import type { ProductSource } from '#shared/types/product'
import type { FaqBlock } from '#shared/types/storefront'
import type { useEditorHistory } from './useEditorHistory'
import type { useEditorState } from './useEditorState'

const groupedFields = new Set([
  'title',
  'author',
  'question',
  'answer',
  'eyebrow',
  'description',
  'buttonLabel',
  'headingScalePercent',
  'overlayOpacityPercent',
  'textColor',
  'backgroundColor',
  'productLimit',
])

export function useInspectorFields(
  editor: ReturnType<typeof useEditorState>,
  history: ReturnType<typeof useEditorHistory>,
) {
  function updateField<T extends object, K extends keyof T & string>(
    target: T,
    key: K,
    value: T[K],
  ) {
    if (Object.is(target[key], value)) return
    if (groupedFields.has(key)) return history.editInput(target, key, value)
    history.edit(() => {
      target[key] = value
    })
  }

  function changeProductSource(type: ProductSource['type']) {
    history.edit(() => editor.changeProductSource(type))
  }

  function addFaqItem(block: FaqBlock) {
    history.edit(() => {
      block.items.push({ id: crypto.randomUUID(), question: '', answer: '' })
    })
  }

  function removeFaqItem(block: FaqBlock, id: string) {
    const index = block.items.findIndex((item) => item.id === id)
    if (index < 0) return
    history.edit(() => block.items.splice(index, 1))
  }

  return { updateField, changeProductSource, addFaqItem, removeFaqItem }
}
