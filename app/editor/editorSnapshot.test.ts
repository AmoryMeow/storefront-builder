import { assert, describe, expect, it } from 'vitest'
import { isReactive, reactive } from 'vue'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { useEditorState } from '../composables/useEditorState'

function createEditor() {
  const editor = useEditorState()
  editor.loadStorefront(createDemoStorefront())
  editor.selectedBlockId.value = 'products-coffee'
  return editor
}

describe('editor snapshots', () => {
  it('opens the storefront without selecting a layer on load or reload', () => {
    const editor = useEditorState()
    const source = createDemoStorefront()
    editor.loadStorefront(source)
    expect(editor.selection.value).toBeNull()

    editor.selection.value = { kind: 'header' }
    editor.loadStorefront(source)
    expect(editor.selection.value).toBeNull()

    editor.selectedBlockId.value = 'products-coffee'
    editor.loadStorefront(source)
    expect(editor.selection.value).toBeNull()
  })

  it('isolates the loaded storefront from edits and repeated restores', () => {
    const source = reactive(createDemoStorefront())
    const editor = useEditorState()
    editor.loadStorefront(source)
    const snapshot = editor.createSnapshot()

    for (let i = 0; i < 2; i++) {
      const action = editor.header.value?.links[0]?.action
      assert(action?.type === 'scroll-to-block')
      action.blockId = null
      editor.footer.value?.links.pop()
      editor.blocks.value.pop()
      editor.restoreSnapshot(snapshot)

      expect(editor.header.value).toEqual(source.header)
      expect(editor.footer.value).toEqual(source.footer)
      expect(editor.blocks.value).toEqual(source.blocks)
      expect(isReactive(editor.header.value?.links[0]?.action)).toBe(true)
      expect(isReactive(editor.footer.value)).toBe(true)
    }
    expect(source).toEqual(createDemoStorefront())
  })

  it('clears all areas when the storefront is unavailable', () => {
    const editor = createEditor()
    editor.loadStorefront(null)
    expect(editor.createSnapshot()).toEqual({
      header: null,
      blocks: [],
      footer: null,
      selection: null,
      savedSources: {},
    })
  })

  it('restores the order, visibility, selection and nested settings', () => {
    const editor = createEditor()
    const coffee = editor.selectedBlock.value
    assert(coffee?.kind === 'product-list' && coffee.source.type === 'filtered')
    coffee.hidden = true
    editor.selectedBlockId.value = 'hero-1'
    editor.blocks.value.reverse()
    const snapshot = editor.createSnapshot()

    coffee.source.categories?.ids.push('mugs')
    coffee.hidden = false
    editor.blocks.value.pop()
    editor.selectedBlockId.value = null
    editor.restoreSnapshot(snapshot)

    expect(editor.blocks.value.map((block) => block.id)).toEqual([
      'products-essentials',
      'products-coffee',
      'hero-1',
    ])
    expect(editor.selectedBlock.value?.id).toBe('hero-1')
    expect(editor.blocks.value[1]).toMatchObject({
      hidden: true,
      source: { categories: { ids: ['coffee'] } },
    })
    expect(editor.blocks.value[1]).not.toBe(coffee)
    expect(isReactive(editor.blocks.value[1])).toBe(true)
  })

  it('keeps inactive sources separate by block ID across repeated restores', () => {
    const editor = createEditor()
    const coffee = editor.selectedBlock.value
    assert(coffee?.kind === 'product-list')
    editor.changeProductSource('manual')
    assert(coffee.source.type === 'manual')
    coffee.source.productIds = ['sage-mug', 'winter-blend']
    editor.changeProductSource('all')
    editor.selectedBlockId.value = 'products-essentials'
    editor.changeProductSource('all')
    const snapshot = editor.createSnapshot()

    for (let i = 0; i < 2; i++) {
      editor.restoreSnapshot(snapshot)
      editor.changeProductSource('filtered')
      expect(editor.selectedBlock.value).toMatchObject({
        source: { categories: { mode: 'exclude', ids: ['coffee'] } },
      })

      editor.selectedBlockId.value = 'products-coffee'
      editor.changeProductSource('filtered')
      const restored = editor.selectedBlock.value
      assert(
        restored?.kind === 'product-list' &&
          restored.source.type === 'filtered',
      )
      expect(restored.source.categories).toEqual({
        mode: 'include',
        ids: ['coffee'],
      })
      restored.source.categories?.ids.push('mugs')

      editor.changeProductSource('manual')
      const manual = editor.selectedBlock.value
      assert(manual?.kind === 'product-list' && manual.source.type === 'manual')
      expect(manual.source.productIds).toEqual(['sage-mug', 'winter-blend'])
      manual.source.productIds.reverse()
    }
  })

  it('does not retain a removed list or its settings in an empty snapshot', () => {
    const editor = createEditor()
    editor.changeProductSource('all')
    editor.blocks.value = []
    editor.selectedBlockId.value = null
    const snapshot = editor.createSnapshot()
    const { header, footer } = createDemoStorefront()
    expect(snapshot).toEqual({
      header,
      blocks: [],
      footer,
      selection: null,
      savedSources: {},
    })

    editor.loadStorefront(createDemoStorefront())
    editor.restoreSnapshot(snapshot)
    expect(editor.blocks.value).toEqual([])
    expect(editor.selectedBlock.value).toBeUndefined()
    expect(editor.selectedBlockId.value).toBeNull()
  })
})
