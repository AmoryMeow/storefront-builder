import { assert, describe, expect, it } from 'vitest'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { getVisibleLinks } from '../../shared/utils/getVisibleLinks'
import { useEditorHistory } from '../composables/useEditorHistory'
import { useEditorState } from '../composables/useEditorState'
import { useInspectorFields } from '../composables/useInspectorFields'

describe('storefront navigation', () => {
  it.each(['header', 'footer'] as const)(
    'edits only the %s and replays each link change',
    (kind) => {
      const editor = useEditorState()
      const source = createDemoStorefront()
      editor.loadStorefront(source)
      editor.selection.value = { kind }
      const history = useEditorHistory(editor)
      const { addLink, updateField, moveLink, removeLink } = useInspectorFields(
        editor,
        history,
      )
      const links = editor[kind].value?.links
      assert(links)
      const other = kind === 'header' ? 'footer' : 'header'
      const steps = [editor.createSnapshot()]
      addLink(links)
      const link = links.at(-1)
      assert(link)
      expect(link.action).toEqual({ type: 'view-catalog' })
      expect(getVisibleLinks(links, source.blocks)).toEqual(source[kind].links)
      steps.push(editor.createSnapshot())

      updateField(link, 'label', 'Our')
      updateField(link, 'label', 'Our blend')
      steps.push(editor.createSnapshot())
      updateField(link, 'action', {
        type: 'scroll-to-block',
        blockId: 'hero-1',
      })
      steps.push(editor.createSnapshot())
      moveLink(links, link.id, 0)
      expect(links[0]).toBe(link)
      expect(editor[other].value).toEqual(source[other])
      steps.push(editor.createSnapshot())
      removeLink(links, link.id)
      expect(links).toEqual(source[kind].links)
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
    },
  )

  it('can empty a menu and ignores invalid moves and removals', () => {
    const editor = useEditorState()
    editor.loadStorefront(createDemoStorefront())
    const history = useEditorHistory(editor)
    const { moveLink, removeLink } = useInspectorFields(editor, history)
    const links = editor.footer.value?.links
    const link = links?.[0]
    assert(links && link)
    moveLink(links, link.id, -1)
    removeLink(links, 'unknown')
    expect(history.canUndo.value).toBe(false)
    removeLink(links, link.id)
    expect(links).toEqual([])
    history.undo()
    expect(editor.footer.value?.links).toEqual([link])
  })

  it('keeps menu order and follows visible blocks by ID', () => {
    const { header, blocks } = createDemoStorefront()
    const coffee = blocks.find((block) => block.id === 'products-coffee')
    assert(coffee)
    blocks.reverse()
    coffee.title = 'New arrivals'
    expect(getVisibleLinks(header.links, blocks)).toEqual(header.links)

    coffee.hidden = true
    expect(
      getVisibleLinks(header.links, blocks).map((link) => link.label),
    ).toEqual(['Beyond coffee', 'All products'])
    coffee.hidden = false
    expect(getVisibleLinks(header.links, blocks)).toEqual(header.links)
  })

  it('keeps catalog links even when no content blocks remain', () => {
    const { header, footer } = createDemoStorefront()
    for (const area of [header, footer]) {
      expect(getVisibleLinks(area.links, [])).toMatchObject([
        { action: { type: 'view-catalog' } },
      ])
    }
  })

  it('skips blank labels and incomplete targets', () => {
    const { blocks } = createDemoStorefront()
    expect(
      getVisibleLinks(
        [
          { id: 'empty', label: '  ', action: { type: 'view-catalog' } },
          {
            id: 'unset',
            label: 'Shop',
            action: { type: 'scroll-to-block', blockId: null },
          },
        ],
        blocks,
      ),
    ).toEqual([])
  })
})
