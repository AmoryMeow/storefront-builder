import type { Storefront } from '#shared/types/storefront'

export function downloadStorefront({
  storeId,
  header,
  blocks,
  footer,
}: Storefront) {
  const json = JSON.stringify(
    { version: 1, storeId, header, blocks, footer },
    null,
    2,
  )
  const file = new Blob([json, '\n'], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'storefront.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
