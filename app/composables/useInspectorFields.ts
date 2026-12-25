import type { ProductSource } from '#shared/types/product'
import type {
  FaqBlock,
  FaqItem,
  NavigationLink,
  StorefrontBlock,
  StorefrontFooter,
  StorefrontHeader,
} from '#shared/types/storefront'
import { moveItem } from '../editor/moveItem'
import type { useEditorHistory } from './useEditorHistory'
import type { useEditorState } from './useEditorState'

type KeyOfEach<T> = T extends unknown ? keyof T : never
type EditableField = KeyOfEach<
  | StorefrontBlock
  | StorefrontHeader
  | StorefrontFooter
  | NavigationLink
  | FaqItem
>

const groupedFields = new Set<string>([
  'title',
  'author',
  'question',
  'answer',
  'eyebrow',
  'description',
  'copyright',
  'label',
  'buttonLabel',
  'headingScalePercent',
  'overlayOpacityPercent',
  'textColor',
  'backgroundColor',
  'productLimit',
] satisfies EditableField[])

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

  function addLink(links: NavigationLink[]) {
    history.edit(() => {
      links.push({
        id: crypto.randomUUID(),
        label: '',
        action: { type: 'view-catalog' },
      })
    })
  }

  function removeLink(links: NavigationLink[], id: string) {
    const index = links.findIndex((link) => link.id === id)
    if (index < 0) return
    history.edit(() => links.splice(index, 1))
  }

  function moveLink(links: NavigationLink[], id: string, target: number) {
    history.edit(() => moveItem(links, id, target))
  }

  return {
    updateField,
    changeProductSource,
    addFaqItem,
    removeFaqItem,
    addLink,
    removeLink,
    moveLink,
  }
}
