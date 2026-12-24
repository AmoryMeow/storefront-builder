import { assert, describe, expect, it } from 'vitest'
import { canShowHeroButton } from '../../shared/utils/canShowHeroButton'
import { products } from '../../server/mocks/products'
import { createDemoStorefront } from '../../server/mocks/storefront'

function setup() {
  const { blocks } = createDemoStorefront()
  const [hero, list] = blocks
  assert(hero?.kind === 'hero' && list?.kind === 'product-list')
  return { hero, list, blocks }
}

describe('hero button visibility', () => {
  it('requires an enabled button and a non-empty label even for the catalog', () => {
    const { hero } = setup()
    hero.buttonAction = { type: 'view-catalog' }
    expect(canShowHeroButton(hero, [], [])).toBe(true)
    hero.showButton = false
    expect(canShowHeroButton(hero, [], [])).toBe(false)
    hero.showButton = true
    hero.buttonLabel = '   '
    expect(canShowHeroButton(hero, [], [])).toBe(false)
  })

  it('requires a selected product that is still in stock', () => {
    const { hero, blocks } = setup()
    expect(canShowHeroButton(hero, blocks, products)).toBe(true)
    expect(canShowHeroButton(hero, blocks, [])).toBe(false)
    hero.buttonAction = { type: 'add-to-cart', productId: 'forest-mist' }
    expect(canShowHeroButton(hero, blocks, products)).toBe(false)
    hero.buttonAction = { type: 'add-to-cart', productId: null }
    expect(canShowHeroButton(hero, blocks, products)).toBe(false)
  })

  it('requires a different, visible block as a scroll target', () => {
    const { hero, list, blocks } = setup()
    hero.buttonAction = { type: 'scroll-to-block', blockId: list.id }
    expect(canShowHeroButton(hero, blocks, [])).toBe(true)
    expect(canShowHeroButton(hero, [hero], [])).toBe(false)
    list.hidden = true
    expect(canShowHeroButton(hero, blocks, [])).toBe(false)
    hero.buttonAction = { type: 'scroll-to-block', blockId: hero.id }
    expect(canShowHeroButton(hero, blocks, [])).toBe(false)
    hero.buttonAction = { type: 'scroll-to-block', blockId: null }
    expect(canShowHeroButton(hero, blocks, [])).toBe(false)
  })
})
