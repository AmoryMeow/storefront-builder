import { assert, describe, expect, it } from 'vitest'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { createEditorFixture } from './createEditorFixture'
import { useEditorHistory } from '../composables/useEditorHistory'
import { useEditorState } from '../composables/useEditorState'
import { addBlock } from './addBlock'
import { moveItem } from './moveItem'

function setup() {
  const editor = useEditorState()
  editor.loadStorefront(createEditorFixture())
  editor.selectedBlockId.value = 'hero-1'
  const history = useEditorHistory(editor)

  function rename(title: string) {
    history.edit(() => {
      const block = editor.selectedBlock.value
      assert.isDefined(block)
      block.title = title
    })
  }

  return { editor, history, rename }
}

describe('editor history', () => {
  it('restores header links and footer settings without content blocks', () => {
    const { editor, history } = setup()
    editor.loadStorefront({ ...createEditorFixture(), blocks: [] })
    expect(editor.selectedBlockId.value).toBeNull()
    const initial = editor.createSnapshot()
    history.edit(() => {
      const link = editor.header.value?.links[0]
      assert(link)
      link.action = { type: 'view-catalog' }
    })
    const linked = editor.createSnapshot()
    history.edit(() => {
      const footer = editor.footer.value
      assert(footer)
      footer.hidden = true
    })
    const hidden = editor.createSnapshot()

    history.undo()
    expect(editor.createSnapshot()).toEqual(linked)
    history.undo()
    expect(editor.createSnapshot()).toEqual(initial)
    history.redo()
    expect(editor.createSnapshot()).toEqual(linked)
    history.redo()
    expect(editor.createSnapshot()).toEqual(hidden)
  })

  it('undoes and redoes edits in order, including the selected block', () => {
    const { editor, history, rename } = setup()
    const initial = editor.createSnapshot()
    expect(history.canUndo.value).toBe(false)
    expect(history.canRedo.value).toBe(false)

    rename('New arrivals')
    const renamed = editor.createSnapshot()
    const id = history.edit(() => {
      const id = addBlock(
        editor.blocks.value,
        'product-list',
        editor.selectedBlockId.value,
      )
      editor.selectedBlockId.value = id
      return id
    })
    const added = editor.createSnapshot()
    expect(editor.selectedBlock.value?.id).toBe(id)

    history.undo()
    expect(editor.createSnapshot()).toEqual(renamed)
    expect(history.canUndo.value).toBe(true)
    expect(history.canRedo.value).toBe(true)

    history.undo()
    history.undo()
    expect(editor.createSnapshot()).toEqual(initial)
    expect(history.canUndo.value).toBe(false)

    history.redo()
    expect(editor.createSnapshot()).toEqual(renamed)
    history.redo()
    history.redo()
    expect(editor.createSnapshot()).toEqual(added)
    expect(history.canRedo.value).toBe(false)
  })

  it('keeps redo after navigation and no-op edits, then clears it on a new edit', () => {
    const { editor, history, rename } = setup()
    rename('New arrivals')
    history.undo()

    history.edit(() => {
      editor.selectedBlockId.value = 'products-coffee'
    })
    history.edit(() => moveItem(editor.blocks.value, 'products-coffee', 1))
    rename('Coffee')
    expect(history.canUndo.value).toBe(false)
    expect(history.canRedo.value).toBe(true)

    rename('Single origin')
    expect(history.canRedo.value).toBe(false)
    history.redo()
    expect(editor.selectedBlock.value?.title).toBe('Single origin')
    history.undo()
    expect(editor.selectedBlock.value?.title).toBe('Coffee')
  })

  it('restores saved product sources when undoing and redoing a switch', () => {
    const { editor, history } = setup()
    editor.selectedBlockId.value = 'products-coffee'
    const filtered = editor.createSnapshot()
    history.edit(() => editor.changeProductSource('manual'))
    history.edit(() => {
      const block = editor.selectedBlock.value
      assert(block?.kind === 'product-list' && block.source.type === 'manual')
      block.source.productIds.push('winter-blend')
    })
    const manual = editor.createSnapshot()

    history.undo()
    history.undo()
    expect(editor.createSnapshot()).toEqual(filtered)
    history.redo()
    history.redo()
    expect(editor.createSnapshot()).toEqual(manual)
  })

  it('retains only the latest 40 edits', () => {
    const { editor, history, rename } = setup()
    for (let i = 1; i <= 41; i++) rename(String(i))
    for (let i = 0; i < 40; i++) history.undo()
    expect(editor.selectedBlock.value?.title).toBe('1')
    expect(history.canUndo.value).toBe(false)
    for (let i = 0; i < 40; i++) history.redo()
    expect(editor.selectedBlock.value?.title).toBe('41')
    expect(history.canRedo.value).toBe(false)
  })

  it('undoes the reset to the original storefront in one step', () => {
    const { editor, history, rename } = setup()
    const source = createDemoStorefront()
    editor.loadStorefront(source)
    editor.selectedBlockId.value = 'hero-1'
    rename('New arrivals')
    history.edit(() => {
      const header = editor.header.value
      assert(header)
      header.hidden = true
      editor.selectedBlockId.value = 'products-coffee'
      editor.changeProductSource('manual')
    })
    const edited = editor.createSnapshot()

    history.edit(() => editor.loadStorefront(source))
    const reset = editor.createSnapshot()
    expect(reset).toEqual({
      header: source.header,
      blocks: source.blocks,
      footer: source.footer,
      selection: null,
      savedSources: {},
    })

    history.undo()
    expect(editor.createSnapshot()).toEqual(edited)
    history.redo()
    expect(editor.createSnapshot()).toEqual(reset)
  })

  it('clears both stacks when loading another storefront', () => {
    const { editor, history, rename } = setup()
    rename('First')
    rename('Second')
    history.undo()

    history.reset()
    editor.loadStorefront(null)
    history.undo()
    history.redo()
    expect(history.canUndo.value).toBe(false)
    expect(history.canRedo.value).toBe(false)
    expect(editor.blocks.value).toEqual([])
    expect(editor.selectedBlockId.value).toBeNull()
  })
})
