export function moveItem<T extends { id: string }>(
  items: T[],
  id: string,
  targetIndex: number,
) {
  const index = items.findIndex((item) => item.id === id)
  const item = items[index]
  if (!item || !items[targetIndex] || index === targetIndex) return

  items.splice(index, 1)
  items.splice(targetIndex, 0, item)
}
