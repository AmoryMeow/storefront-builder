import { assert, describe, expect, it } from 'vitest'
import { isCompleteFaqItem } from '../../shared/utils/isCompleteFaqItem'
import { createDemoStorefront } from '../../server/mocks/storefront'
import { useBlockActions } from '../composables/useBlockActions'
import { useEditorHistory } from '../composables/useEditorHistory'
import { useEditorState } from '../composables/useEditorState'
import { useInspectorFields } from '../composables/useInspectorFields'

function setup() {
  const editor = useEditorState()
  editor.loadStorefront(createDemoStorefront())
  editor.selectedBlockId.value = 'hero-1'
  const history = useEditorHistory(editor)
  const fields = useInspectorFields(editor, history)
  const hero = editor.selectedBlock.value
  assert(hero?.kind === 'hero')
  return { editor, history, hero, ...fields }
}

describe('inspector history', () => {
  it('restores the header and footer layouts independently', () => {
    const { editor, history, updateField } = setup()
    const header = editor.header.value
    const footer = editor.footer.value
    assert(header && footer)

    updateField(header, 'layout', 'centered')
    updateField(footer, 'layout', 'centered')
    history.undo()
    expect(editor.header.value?.layout).toBe('centered')
    expect(editor.footer.value?.layout).toBe('split')
    history.undo()
    expect(editor.header.value?.layout).toBe('split')
    history.redo()
    history.redo()
    expect(editor.footer.value?.layout).toBe('centered')
  })

  it('groups typing in a navigation label separately from the footer copyright', () => {
    const { editor, history, updateField } = setup()
    const link = editor.header.value?.links[0]
    const footer = editor.footer.value
    assert(link && footer)
    const initial = editor.createSnapshot()

    updateField(link, 'label', 'Our')
    updateField(link, 'label', 'Our coffee')
    const renamed = editor.createSnapshot()
    updateField(footer, 'copyright', '©')
    updateField(footer, 'copyright', '© Morrow')

    history.undo()
    expect(editor.createSnapshot()).toEqual(renamed)
    history.undo()
    expect(editor.createSnapshot()).toEqual(initial)
  })

  it('updates the preview immediately and undoes an ongoing text edit in one step', () => {
    const { editor, history, hero, updateField } = setup()
    updateField(hero, 'title', 'S')
    updateField(hero, 'title', 'Spring')
    updateField(hero, 'title', 'Spring blend')
    expect(editor.selectedBlock.value?.title).toBe('Spring blend')
    expect(history.canUndo.value).toBe(true)

    history.undo()
    expect(editor.selectedBlock.value?.title).toBe('Winter Blend')
    expect(history.canUndo.value).toBe(false)
    history.redo()
    expect(editor.selectedBlock.value?.title).toBe('Spring blend')
  })

  it('undoes an announcement color separately from typing its message', () => {
    const { editor, history, updateField } = setup()
    useBlockActions(editor, history).insert('announcement')
    const announcement = editor.selectedBlock.value
    assert(announcement?.kind === 'announcement')
    const original = editor.createSnapshot()

    updateField(announcement, 'title', 'Free')
    updateField(announcement, 'title', 'Free delivery')
    history.endGroup()
    const edited = editor.createSnapshot()
    updateField(announcement, 'backgroundColor', '#172554')

    history.undo()
    expect(editor.createSnapshot()).toEqual(edited)
    history.undo()
    expect(editor.createSnapshot()).toEqual(original)
    history.redo()
    expect(editor.createSnapshot()).toEqual(edited)
  })

  it('keeps story text and alignment separate in history', () => {
    const { editor, history, updateField } = setup()
    useBlockActions(editor, history).insert('story')
    const story = editor.selectedBlock.value
    assert(story?.kind === 'story')
    const original = editor.createSnapshot()

    updateField(story, 'description', 'Our first roast')
    updateField(story, 'description', 'Our first roast was in Belgrade.')
    updateField(story, 'textAlign', 'left')
    history.undo()
    expect(editor.selectedBlock.value).toMatchObject({
      description: 'Our first roast was in Belgrade.',
      textAlign: 'center',
    })
    history.undo()
    expect(editor.createSnapshot()).toEqual(original)
  })

  it('undoes typing the author in one step without reverting the quote', () => {
    const { editor, history, updateField } = setup()
    useBlockActions(editor, history).insert('quote')
    const quote = editor.selectedBlock.value
    assert(quote?.kind === 'quote')
    const original = editor.createSnapshot()

    updateField(quote, 'title', 'My favourite roast.')
    const edited = editor.createSnapshot()
    updateField(quote, 'author', 'Ana')
    updateField(quote, 'author', 'Ana, Novi Sad')

    history.undo()
    expect(editor.createSnapshot()).toEqual(edited)
    history.redo()
    expect(editor.selectedBlock.value).toMatchObject({
      author: 'Ana, Novi Sad',
    })
    history.undo()
    history.undo()
    expect(editor.createSnapshot()).toEqual(original)
  })

  it('groups typing per FAQ field and restores the same item on redo', () => {
    const { editor, history, addFaqItem, updateField } = setup()
    useBlockActions(editor, history).insert('faq')
    const faq = editor.selectedBlock.value
    assert(faq?.kind === 'faq')
    const initial = editor.createSnapshot()
    addFaqItem(faq)
    const item = faq.items[2]
    assert(item)
    const added = editor.createSnapshot()
    expect(isCompleteFaqItem(item)).toBe(false)

    updateField(item, 'question', 'Do you')
    updateField(item, 'question', 'Do you ship abroad?')
    const asked = editor.createSnapshot()
    updateField(item, 'answer', '  ')
    expect(isCompleteFaqItem(item)).toBe(false)
    updateField(item, 'answer', 'Yes, we do.')
    expect(isCompleteFaqItem(item)).toBe(true)

    history.undo()
    expect(editor.createSnapshot()).toEqual(asked)
    history.undo()
    expect(editor.createSnapshot()).toEqual(added)
    history.undo()
    expect(editor.createSnapshot()).toEqual(initial)
    history.redo()
    expect(editor.createSnapshot()).toEqual(added)
  })

  it('removes only the chosen FAQ item and restores its position on undo', () => {
    const { editor, history, removeFaqItem } = setup()
    useBlockActions(editor, history).insert('faq')
    const faq = editor.selectedBlock.value
    assert(faq?.kind === 'faq')
    const [first, second] = faq.items
    assert(first && second)
    const initial = editor.createSnapshot()

    removeFaqItem(faq, first.id)
    expect(faq.items).toEqual([second])
    removeFaqItem(faq, second.id)
    expect(faq.items).toEqual([])
    history.undo()
    expect(editor.selectedBlock.value).toMatchObject({ items: [second] })
    history.undo()
    expect(editor.createSnapshot()).toEqual(initial)
  })

  it('keeps eyebrow text and icon changes independent in history', () => {
    const { editor, history, hero, updateField } = setup()
    updateField(hero, 'eyebrowIcon', 'coffee')
    updateField(hero, 'eyebrow', '')
    expect(hero.eyebrowIcon).toBe('coffee')

    history.undo()
    expect(editor.selectedBlock.value).toMatchObject({
      eyebrow: 'Limited edition',
      eyebrowIcon: 'coffee',
    })
    history.undo()
    expect(editor.selectedBlock.value).toMatchObject({ eyebrowIcon: 'sun' })
    history.redo()
    expect(editor.selectedBlock.value).toMatchObject({ eyebrowIcon: 'coffee' })
  })

  it('undoes replacing and removing a hero image without changing the overlay', () => {
    const { editor, history, hero, updateField } = setup()
    updateField(hero, 'overlayOpacityPercent', 30)
    const original = editor.createSnapshot()
    updateField(hero, 'imageUrl', '/images/products/ember-roast.webp')
    const replaced = editor.createSnapshot()
    updateField(hero, 'imageUrl', null)
    const removed = editor.createSnapshot()

    history.undo()
    expect(editor.createSnapshot()).toEqual(replaced)
    history.undo()
    expect(editor.createSnapshot()).toEqual(original)
    history.redo()
    history.redo()
    expect(editor.createSnapshot()).toEqual(removed)
  })

  it('keeps the label and product when the button is hidden', () => {
    const { editor, history, hero, updateField } = setup()
    updateField(hero, 'buttonLabel', 'Get the blend')
    const visible = editor.createSnapshot()
    updateField(hero, 'showButton', false)
    expect(hero).toMatchObject({
      showButton: false,
      buttonLabel: 'Get the blend',
      buttonAction: { type: 'add-to-cart', productId: 'winter-blend' },
    })
    history.undo()
    expect(editor.createSnapshot()).toEqual(visible)
    history.redo()
    expect(editor.selectedBlock.value).toMatchObject({ showButton: false })
  })

  it('restores the button action and its target together on undo and redo', () => {
    const { editor, history, hero, updateField } = setup()
    const original = editor.createSnapshot()
    updateField(hero, 'buttonAction', {
      type: 'scroll-to-block',
      blockId: null,
    })
    const empty = editor.createSnapshot()
    updateField(hero, 'buttonAction', {
      type: 'scroll-to-block',
      blockId: 'products-coffee',
    })
    const linked = editor.createSnapshot()
    updateField(hero, 'buttonAction', { type: 'view-catalog' })
    const catalog = editor.createSnapshot()
    updateField(hero, 'showButton', false)

    for (const snapshot of [catalog, linked, empty, original]) {
      history.undo()
      expect(editor.createSnapshot()).toEqual(snapshot)
    }
    for (const snapshot of [empty, linked, catalog]) {
      history.redo()
      expect(editor.createSnapshot()).toEqual(snapshot)
    }
  })

  it('records each slider gesture separately and starts a new group on field change', () => {
    const { editor, history, hero, updateField } = setup()
    const initial = editor.createSnapshot()
    updateField(hero, 'headingScalePercent', 90)
    updateField(hero, 'headingScalePercent', 85)
    history.endGroup()
    const first = editor.createSnapshot()
    updateField(hero, 'headingScalePercent', 110)
    updateField(hero, 'headingScalePercent', 120)
    const second = editor.createSnapshot()
    updateField(hero, 'overlayOpacityPercent', 30)

    for (const snapshot of [second, first, initial]) {
      history.undo()
      expect(editor.createSnapshot()).toEqual(snapshot)
    }
  })

  it('preserves redo when a field returns to its initial value', () => {
    const { editor, history, hero, updateField } = setup()
    updateField(hero, 'title', 'New arrivals')
    history.undo()
    const restored = editor.selectedBlock.value
    assert.isDefined(restored)
    updateField(restored, 'title', 'Winter')
    expect(history.canRedo.value).toBe(false)
    updateField(restored, 'title', 'Winter Blend')
    history.endGroup()
    expect(history.canUndo.value).toBe(false)
    expect(history.canRedo.value).toBe(true)
  })

  it('separates edits across selections and block operations', () => {
    const { editor, history, hero, updateField } = setup()
    const actions = useBlockActions(editor, history)
    updateField(hero, 'title', 'Seasonal')
    editor.selectedBlockId.value = 'products-coffee'
    editor.selectedBlockId.value = hero.id
    updateField(hero, 'title', 'Seasonal blends')
    actions.duplicate()

    history.undo()
    expect(editor.selectedBlock.value?.title).toBe('Seasonal blends')
    history.undo()
    expect(editor.selectedBlock.value?.title).toBe('Seasonal')
    history.undo()
    expect(editor.selectedBlock.value?.title).toBe('Winter Blend')
  })

  it('restores image position and content independently on a copied image with text', () => {
    const { editor, history, updateField } = setup()
    const actions = useBlockActions(editor, history)
    actions.insert('image-with-text')
    const original = editor.selectedBlock.value
    assert(original?.kind === 'image-with-text')
    updateField(original, 'imagePosition', 'right')
    actions.duplicate()
    const copy = editor.selectedBlock.value
    assert(copy?.kind === 'image-with-text')
    expect(copy.imagePosition).toBe('right')
    updateField(copy, 'imagePosition', 'left')
    const moved = editor.createSnapshot()
    updateField(copy, 'imageUrl', null)
    expect(original.imagePosition).toBe('right')
    expect(original.imageUrl).not.toBeNull()

    history.undo()
    expect(editor.createSnapshot()).toEqual(moved)
    history.undo()
    expect(editor.selectedBlock.value).toMatchObject({ imagePosition: 'right' })
    history.redo()
    expect(editor.createSnapshot()).toEqual(moved)
  })

  it('keeps card settings local to each list through undo and redo', () => {
    const { editor, history, updateField } = setup()
    const [, coffee, other] = editor.blocks.value
    assert(coffee?.kind === 'product-list' && other?.kind === 'product-list')
    const initial = editor.createSnapshot()
    updateField(coffee, 'card', {
      ...coffee.card,
      showImage: false,
      showCategory: true,
      stockStatus: 'always',
    })
    expect(other.card).toMatchObject({
      showImage: true,
      showCategory: false,
      stockStatus: 'out-of-stock',
    })
    const changed = editor.createSnapshot()
    history.undo()
    expect(editor.createSnapshot()).toEqual(initial)
    history.redo()
    expect(editor.createSnapshot()).toEqual(changed)
  })

  it('records toggles, source switches and manual order as individual steps', () => {
    const { editor, history, updateField, changeProductSource } = setup()
    editor.selectedBlockId.value = 'products-coffee'
    const list = editor.selectedBlock.value
    assert(list?.kind === 'product-list')
    const snapshots = [editor.createSnapshot()]
    updateField(list, 'card', { ...list.card, showPrice: false })
    snapshots.push(editor.createSnapshot())
    updateField(list, 'card', { ...list.card, showPrice: true })
    snapshots.push(editor.createSnapshot())
    changeProductSource('manual')
    assert(list.source.type === 'manual')
    snapshots.push(editor.createSnapshot())
    updateField(list.source, 'productIds', ['winter-blend', 'sage-mug'])
    snapshots.push(editor.createSnapshot())
    updateField(list.source, 'productIds', ['sage-mug', 'winter-blend'])

    for (const snapshot of snapshots.reverse()) {
      history.undo()
      expect(editor.createSnapshot()).toEqual(snapshot)
    }
    expect(history.canUndo.value).toBe(false)
  })

  it('discards an unfinished field edit on reset', () => {
    const { history, hero, updateField } = setup()
    updateField(hero, 'textColor', '#123456')
    history.reset()
    history.endGroup()
    expect(history.canUndo.value).toBe(false)
    expect(history.canRedo.value).toBe(false)
  })
})
