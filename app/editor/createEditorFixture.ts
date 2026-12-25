import { createDemoStorefront } from '../../server/mocks/storefront'

const fixtureBlockIds = ['hero-1', 'products-coffee', 'products-essentials']

export function createEditorFixture() {
  const storefront = createDemoStorefront()
  return {
    ...storefront,
    blocks: fixtureBlockIds.map((id) => {
      const block = storefront.blocks.find((block) => block.id === id)
      if (!block) throw new Error(`Missing fixture block: ${id}`)
      return block
    }),
  }
}
