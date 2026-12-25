import { computed, reactive, type Ref } from 'vue'
import type { Product } from '#shared/types/product'
import { sellingPrice } from '../../shared/utils/sellingPrice'

export function useCart(catalog: Ref<readonly Product[] | null | undefined>) {
  const quantities = reactive(new Map<string, number>())
  const productsById = computed(
    () => new Map(catalog.value?.map((product) => [product.id, product])),
  )

  function quantityFor(id: string) {
    const stock = productsById.value.get(id)?.stock ?? 0
    return Math.min(quantities.get(id) ?? 0, stock)
  }

  const items = computed(() => {
    const lines = []
    for (const id of quantities.keys()) {
      const product = productsById.value.get(id)
      if (!product || product.stock <= 0) continue

      const quantity = quantityFor(id)
      const unitPrice = sellingPrice(product)
      const subtotalCents = Math.round(unitPrice * 100) * quantity
      lines.push({ product, quantity, unitPrice, subtotalCents })
    }
    return lines
  })

  const itemCount = computed(() =>
    items.value.reduce((count, item) => count + item.quantity, 0),
  )
  const total = computed(
    () => items.value.reduce((sum, item) => sum + item.subtotalCents, 0) / 100,
  )

  function canAdd(id: string) {
    const stock = productsById.value.get(id)?.stock ?? 0
    return (quantities.get(id) ?? 0) < stock
  }

  function add(id: string) {
    if (!canAdd(id)) return false
    quantities.set(id, (quantities.get(id) ?? 0) + 1)
    return true
  }

  function setQuantity(id: string, quantity: number) {
    if (
      !quantities.has(id) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 0
    ) {
      return false
    }
    if (quantity === 0) return remove(id)
    const product = productsById.value.get(id)
    if (!product || quantity > product.stock) return false
    quantities.set(id, quantity)
    return true
  }

  function remove(id: string) {
    return quantities.delete(id)
  }

  function clear() {
    quantities.clear()
  }

  return {
    items,
    itemCount,
    total,
    quantityFor,
    canAdd,
    add,
    setQuantity,
    remove,
    clear,
  }
}
