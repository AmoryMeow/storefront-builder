import { assert, describe, expect, it } from 'vitest'
import { isReactive } from 'vue'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { useEditorState } from '../composables/useEditorState'

function createEditor() {
  const editor = useEditorState()
  editor.blocks.value = createDemoStorefront().blocks
  editor.selectedBlockId.value = 'products-coffee'
  return editor
}

describe('editor snapshots', () => {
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
    expect(snapshot).toEqual({
      blocks: [],
      selectedBlockId: null,
      savedSources: {},
    })

    editor.blocks.value = createDemoStorefront().blocks
    editor.selectedBlockId.value = 'hero-1'
    editor.restoreSnapshot(snapshot)
    expect(editor.blocks.value).toEqual([])
    expect(editor.selectedBlock.value).toBeUndefined()
    expect(editor.selectedBlockId.value).toBeNull()
  })
})
