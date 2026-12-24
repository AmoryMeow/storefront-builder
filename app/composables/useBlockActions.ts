import type { StorefrontBlock } from '#shared/types/storefront'
import type { AreaKind } from '../types/layer'
import { addBlock } from '../editor/addBlock'
import { duplicateBlock } from '../editor/duplicateBlock'
import { moveItem } from '../editor/moveItem'
import { removeBlock } from '../editor/removeBlock'
import { resolveSelectedBlockId } from '../editor/resolveSelectedBlockId'
import type { useEditorHistory } from './useEditorHistory'
import type { useEditorState } from './useEditorState'

export function useBlockActions(
  editor: ReturnType<typeof useEditorState>,
  history: ReturnType<typeof useEditorHistory>,
) {
  const { blocks, selection, selectedArea, selectedBlockId } = editor

  function insert(kind: StorefrontBlock['kind']) {
    history.edit(() => {
      const id = addBlock(blocks.value, kind, selectedBlockId.value)
      if (selectedArea.value === 'header') moveItem(blocks.value, id, 0)
      selectedBlockId.value = id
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
      if (selectedArea.value) return
      selectedBlockId.value = resolveSelectedBlockId(
        blocks.value,
        selectedBlockId.value,
      )
    })
  }

  function toggleAreaVisibility(kind: AreaKind) {
    const area = editor[kind].value
    if (!area) return
    history.edit(() => {
      area.hidden = !area.hidden
      if (!selection.value && !area.hidden) selection.value = { kind }
      if (!area.hidden || selectedArea.value !== kind) return

      const neighbor =
        kind === 'header'
          ? blocks.value.find((block) => !block.hidden)
          : blocks.value.findLast((block) => !block.hidden)
      const other = kind === 'header' ? 'footer' : 'header'
      if (neighbor) selectedBlockId.value = neighbor.id
      else
        selection.value =
          editor[other].value?.hidden === false ? { kind: other } : null
    })
  }

  function move(id: string, targetIndex: number) {
    history.edit(() => moveItem(blocks.value, id, targetIndex))
  }

  return {
    insert,
    duplicate,
    remove,
    toggleVisibility,
    toggleAreaVisibility,
    move,
  }
}
