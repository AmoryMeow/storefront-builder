import { assert, describe, expect, it } from 'vitest'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { useBlockActions } from '../composables/useBlockActions'
import { useEditorHistory } from '../composables/useEditorHistory'
import { useEditorState } from '../composables/useEditorState'

function setup() {
  const editor = useEditorState()
  editor.blocks.value = createDemoStorefront().blocks
  editor.selectedBlockId.value = 'hero-1'
  const history = useEditorHistory(editor)
  const actions = useBlockActions(editor, history)
  return { editor, history, actions }
}

describe('block actions', () => {
  it('records one step per operation and replays the same IDs and selection', () => {
    const { editor, history, actions } = setup()
    const steps = [editor.createSnapshot()]

    actions.insert('product-list')
    const addedId = editor.selectedBlockId.value
    assert.isNotNull(addedId)
    expect(editor.blocks.value[1]?.id).toBe(addedId)
    steps.push(editor.createSnapshot())

    actions.duplicate()
    const copyId = editor.selectedBlockId.value
    assert.isNotNull(copyId)
    expect(copyId).not.toBe(addedId)
    expect(editor.blocks.value[2]?.id).toBe(copyId)
    steps.push(editor.createSnapshot())

    actions.move(copyId, 0)
    expect(editor.blocks.value[0]?.id).toBe(copyId)
    expect(editor.selectedBlockId.value).toBe(copyId)
    steps.push(editor.createSnapshot())

    actions.toggleVisibility(copyId)
    expect(editor.blocks.value[0]?.hidden).toBe(true)
    expect(editor.selectedBlockId.value).toBe('hero-1')
    steps.push(editor.createSnapshot())

    actions.remove()
    expect(editor.selectedBlockId.value).toBe(addedId)
    steps.push(editor.createSnapshot())

    for (const step of steps.slice(0, -1).reverse()) {
      history.undo()
      expect(editor.createSnapshot()).toEqual(step)
    }
    expect(history.canUndo.value).toBe(false)

    for (const step of steps.slice(1)) {
      history.redo()
      expect(editor.createSnapshot()).toEqual(step)
    }
    expect(history.canRedo.value).toBe(false)
  })

  it('restores the only block with its inactive sources and can remove it again', () => {
    const { editor, history, actions } = setup()
    editor.blocks.value = editor.blocks.value.slice(1, 2)
    editor.selectedBlockId.value = 'products-coffee'
    editor.changeProductSource('manual')
    const block = editor.selectedBlock.value
    assert(block?.kind === 'product-list' && block.source.type === 'manual')
    block.source.productIds = ['sage-mug', 'winter-blend']
    editor.changeProductSource('all')
    const before = editor.createSnapshot()

    expect(actions.remove()).toBe(true)
    expect(editor.blocks.value).toHaveLength(0)
    expect(editor.selectedBlockId.value).toBeNull()
    history.undo()
    expect(editor.createSnapshot()).toEqual(before)

    history.redo()
    expect(editor.blocks.value).toHaveLength(0)
    expect(editor.selectedBlockId.value).toBeNull()
  })

  it('preserves redo for no-ops and clears it on a new action', () => {
    const { history, actions } = setup()
    actions.remove()
    history.undo()

    actions.move('hero-1', 0)
    actions.toggleVisibility('missing')
    expect(history.canUndo.value).toBe(false)
    expect(history.canRedo.value).toBe(true)

    actions.toggleVisibility('hero-1')
    expect(history.canRedo.value).toBe(false)
  })
})
