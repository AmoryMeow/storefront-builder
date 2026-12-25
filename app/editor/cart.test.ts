import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { products } from '../../server/mocks/products'
import { useCart } from '../composables/useCart'

function setup() {
  const catalog = ref(products)
  return { catalog, cart: useCart(catalog) }
}

describe('shopping cart', () => {
  it('tracks the quantity of each product independently', () => {
    const { cart } = setup()
    const id = 'winter-blend'
    expect(cart.quantityFor(id)).toBe(0)
    cart.add(id)
    cart.add(id)
    cart.add('ember-roast')
    expect(cart.quantityFor(id)).toBe(2)
    expect(cart.quantityFor('ember-roast')).toBe(1)
    cart.setQuantity(id, 10)
    expect(cart.quantityFor(id)).toBe(10)
    cart.remove(id)
    expect(cart.quantityFor(id)).toBe(0)
    cart.clear()
    expect(cart.quantityFor('ember-roast')).toBe(0)
  })

  it('combines repeat additions and counts units across products', () => {
    const { cart } = setup()
    expect(cart.items.value).toEqual([])
    expect(cart.total.value).toBe(0)
    cart.add('winter-blend')
    cart.add('ember-roast')
    cart.add('winter-blend')

    expect(cart.items.value).toMatchObject([
      { product: { id: 'winter-blend' }, quantity: 2, unitPrice: 16 },
      { product: { id: 'ember-roast' }, quantity: 1, unitPrice: 16 },
    ])
    expect(cart.itemCount.value).toBe(3)
    expect(cart.total.value).toBe(48)
  })

  it('rejects missing and out-of-stock products', () => {
    const { cart } = setup()
    expect(cart.add('missing')).toBe(false)
    expect(cart.add('forest-mist')).toBe(false)
    expect(cart.setQuantity('winter-blend', 2)).toBe(false)
    expect(cart.itemCount.value).toBe(0)
  })

  it('applies the stock limit to additions and quantity changes', () => {
    const { cart } = setup()
    const id = 'winter-blend'
    expect(cart.add(id)).toBe(true)
    expect(cart.setQuantity(id, 43)).toBe(false)
    expect(cart.itemCount.value).toBe(1)
    expect(cart.setQuantity(id, 42)).toBe(true)
    expect(cart.canAdd(id)).toBe(false)
    expect(cart.add(id)).toBe(false)
    expect(cart.itemCount.value).toBe(42)
    expect(cart.setQuantity(id, 2)).toBe(true)
    expect(cart.canAdd(id)).toBe(true)
    expect(cart.total.value).toBe(32)
  })

  it('rejects negative and non-integer quantities without changing the cart', () => {
    const { cart } = setup()
    cart.add('winter-blend')
    for (const value of [-1, 1.5, NaN, Infinity]) {
      expect(cart.setQuantity('winter-blend', value)).toBe(false)
    }
    expect(cart.itemCount.value).toBe(1)
  })

  it('removes a whole line explicitly or by setting its quantity to zero', () => {
    const { cart } = setup()
    cart.add('winter-blend')
    cart.add('winter-blend')
    cart.add('ember-roast')
    expect(cart.remove('winter-blend')).toBe(true)
    expect(cart.total.value).toBe(16)
    expect(cart.setQuantity('ember-roast', 0)).toBe(true)
    expect(cart.items.value).toEqual([])
    expect(cart.total.value).toBe(0)
  })

  it('uses current catalog prices and sums fractional amounts in cents', () => {
    const { cart, catalog } = setup()
    cart.add('winter-blend')
    cart.add('ember-roast')
    catalog.value = products.map((product) => ({
      ...product,
      price: 0.2,
      discountPrice: product.id === 'winter-blend' ? 0.1 : null,
    }))
    expect(cart.total.value).toBe(0.3)
  })

  it('keeps carts independent even with a shared catalog', () => {
    const { cart, catalog } = setup()
    const other = useCart(catalog)
    cart.add('winter-blend')
    expect(other.itemCount.value).toBe(0)
    other.add('ember-roast')
    cart.clear()
    expect(cart.itemCount.value).toBe(0)
    expect(other.itemCount.value).toBe(1)
  })

  it('limits totals to available units when the catalog changes', () => {
    const { cart, catalog } = setup()
    cart.add('glass-dripper')
    cart.setQuantity('glass-dripper', 3)
    catalog.value = products.map((product) => ({ ...product, stock: 1 }))
    expect(cart.quantityFor('glass-dripper')).toBe(1)
    expect(cart.itemCount.value).toBe(1)
    expect(cart.total.value).toBe(30)
    expect(cart.canAdd('glass-dripper')).toBe(false)

    catalog.value = []
    expect(cart.quantityFor('glass-dripper')).toBe(0)
    expect(cart.items.value).toEqual([])
    expect(cart.total.value).toBe(0)
  })
})
