import type { StorefrontBlock } from '#shared/types/storefront'
import { addBlock } from '../editor/addBlock'
import { duplicateBlock } from '../editor/duplicateBlock'
import { moveBlock } from '../editor/moveBlock'
import { removeBlock } from '../editor/removeBlock'
import { resolveSelectedBlockId } from '../editor/resolveSelectedBlockId'
import type { useEditorHistory } from './useEditorHistory'
import type { useEditorState } from './useEditorState'

export function useBlockActions(
  editor: ReturnType<typeof useEditorState>,
  history: ReturnType<typeof useEditorHistory>,
) {
  const { blocks, selectedBlockId } = editor

  function insert(kind: StorefrontBlock['kind']) {
    history.edit(() => {
      selectedBlockId.value = addBlock(
        blocks.value,
        kind,
        selectedBlockId.value,
      )
    })
  }

  function duplicate() {
    const id = selectedBlockId.value
    if (!id) return
    history.edit(() => {
      const copyId = duplicateBlock(blocks.value, id)
      if (copyId) selectedBlockId.value = copyId
    })
  }

  function remove() {
    const id = selectedBlockId.value
    if (!id) return false
    return history.edit(() => {
      const removal = removeBlock(blocks.value, id)
      if (!removal) return false
      selectedBlockId.value = removal.selectedId
      return true
    })
  }

  function toggleVisibility(id: string) {
    const block = blocks.value.find((block) => block.id === id)
    if (!block) return
    history.edit(() => {
      block.hidden = !block.hidden
      selectedBlockId.value = resolveSelectedBlockId(
        blocks.value,
        selectedBlockId.value,
      )
    })
  }

  function move(id: string, targetIndex: number) {
    history.edit(() => moveBlock(blocks.value, id, targetIndex))
  }

  return { insert, duplicate, remove, toggleVisibility, move }
}
