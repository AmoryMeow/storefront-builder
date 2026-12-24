import { onBeforeUnmount, shallowRef } from 'vue'

type DragPreview = {
  index: number
  target: number | null
  x: number
  y: number
}

export function useLayerDrag() {
  const preview = shallowRef<DragPreview | null>(null)
  let stop = () => {}
  let moved = false

  function start(
    event: PointerEvent,
    index: number,
    onDrop: (target: number) => void,
  ) {
    if (!event.isPrimary || event.button !== 0) return
    const handle = event.currentTarget as HTMLButtonElement
    const list = handle.closest('ol')
    const panel = handle.closest('aside')
    if (!list || !panel) return

    stop()
    moved = false
    const { pointerId, clientX, clientY } = event
    const rows = Array.from(list.children)
    let x = clientX
    let y = clientY
    let frame = 0

    const update = () => {
      const bounds = panel.getBoundingClientRect()
      if (
        x < bounds.left ||
        x > bounds.right ||
        y < bounds.top ||
        y > bounds.bottom
      ) {
        preview.value = { index, target: null, x, y }
        return
      }

      const speed = y < bounds.top + 36 ? -8 : y > bounds.bottom - 36 ? 8 : 0
      if (speed) {
        const before = panel.scrollTop
        panel.scrollTop += speed
        if (before !== panel.scrollTop) frame = requestAnimationFrame(update)
      }

      let target = index
      for (const [i, row] of rows.entries()) {
        const rect = row.getBoundingClientRect()
        const middle = Math.floor(rect.top + rect.height / 2)
        if (i < index && y <= middle) {
          target = i
          break
        }
        if (i > index && y >= middle) target = i
      }
      preview.value = { index, target, x, y }
    }

    function move(event: PointerEvent) {
      if (event.pointerId !== pointerId) return
      x = event.clientX
      y = event.clientY
      if (!moved && Math.hypot(x - clientX, y - clientY) < 5) return
      moved = true
      cancelAnimationFrame(frame)
      update()
    }

    function finish(event: PointerEvent) {
      if (event.pointerId !== pointerId) return
      move(event)
      const target = preview.value?.target
      stop()
      if (target != null && target !== index) onDrop(target)
    }

    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      stop()
    }

    const controller = new AbortController()
    const { signal } = controller
    stop = () => {
      cancelAnimationFrame(frame)
      preview.value = null
      controller.abort()
      if (handle.hasPointerCapture(pointerId))
        handle.releasePointerCapture(pointerId)
      stop = () => {}
    }

    handle.setPointerCapture(pointerId)
    handle.addEventListener('pointermove', move, { signal })
    handle.addEventListener('pointerup', finish, { signal })
    handle.addEventListener('pointercancel', stop, { signal })
    handle.addEventListener('lostpointercapture', stop, { signal })
    window.addEventListener('keydown', escape, { capture: true, signal })
    window.addEventListener('blur', stop, { signal })
    window.addEventListener('resize', stop, { signal })
  }

  onBeforeUnmount(() => stop())
  return { preview, start, wasDragged: () => moved }
}
