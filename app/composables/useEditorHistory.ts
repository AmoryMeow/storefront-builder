import { computed, shallowReactive, shallowRef, toRaw, watch } from 'vue'
import type { EditorSnapshot, useEditorState } from './useEditorState'

const historyLimit = 40
const contentKeys = ['header', 'blocks', 'footer'] as const

interface EditGroup {
  target: object
  key: PropertyKey
  initialValue: unknown
  before: EditorSnapshot
}

export function useEditorHistory(editor: ReturnType<typeof useEditorState>) {
  const past = shallowReactive<EditorSnapshot[]>([])
  const future = shallowReactive<EditorSnapshot[]>([])
  const group = shallowRef<EditGroup | null>(null)
  const canUndo = computed(() => group.value !== null || past.length > 0)
  const canRedo = computed(() => group.value === null && future.length > 0)

  watch([editor.selectedBlockId, editor.selectedArea], endGroup, {
    flush: 'sync',
  })

  function commit(before: EditorSnapshot) {
    const changed = contentKeys.some(
      (key) =>
        JSON.stringify(before[key]) !==
        JSON.stringify(toRaw(editor[key].value)),
    )
    if (!changed) return

    past.push(before)
    if (past.length > historyLimit) past.shift()
    future.length = 0
  }

  function endGroup() {
    if (!group.value) return
    commit(group.value.before)
    group.value = null
  }

  function editInput<T extends object, K extends keyof T>(
    target: T,
    key: K,
    value: T[K],
  ) {
    if (group.value?.target !== target || group.value.key !== key) {
      endGroup()
      group.value = {
        target,
        key,
        initialValue: target[key],
        before: editor.createSnapshot(),
      }
    }
    target[key] = value
    if (Object.is(value, group.value.initialValue)) group.value = null
  }

  function edit<T>(change: () => T): T {
    endGroup()
    const before = editor.createSnapshot()
    const result = change()
    commit(before)
    return result
  }

  function transfer(from: EditorSnapshot[], to: EditorSnapshot[]) {
    endGroup()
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
    group.value = null
    past.length = 0
    future.length = 0
  }

  return { edit, editInput, endGroup, undo, redo, reset, canUndo, canRedo }
}
