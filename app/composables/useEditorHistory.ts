import { computed, shallowReactive, toRaw } from 'vue'
import type { EditorSnapshot, useEditorState } from './useEditorState'

const historyLimit = 40

export function useEditorHistory(editor: ReturnType<typeof useEditorState>) {
  const past = shallowReactive<EditorSnapshot[]>([])
  const future = shallowReactive<EditorSnapshot[]>([])
  const canUndo = computed(() => past.length > 0)
  const canRedo = computed(() => future.length > 0)

  function edit<T>(change: () => T): T {
    const before = editor.createSnapshot()
    const result = change()

    if (
      JSON.stringify(before.blocks) ===
      JSON.stringify(toRaw(editor.blocks.value))
    ) {
      return result
    }

    past.push(before)
    if (past.length > historyLimit) past.shift()
    future.length = 0
    return result
  }

  function transfer(from: EditorSnapshot[], to: EditorSnapshot[]) {
    const snapshot = from.pop()
    if (!snapshot) return

    to.push(editor.createSnapshot())
    editor.restoreSnapshot(snapshot)
  }

  function undo() {
    transfer(past, future)
  }

  function redo() {
    transfer(future, past)
  }

  function reset() {
    past.length = 0
    future.length = 0
  }

  return { edit, undo, redo, reset, canUndo, canRedo }
}
