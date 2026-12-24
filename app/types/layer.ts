export type AreaKind = 'header' | 'footer'

export type LayerTarget = { kind: 'block'; id: string } | { kind: AreaKind }

export function layerKey(target: LayerTarget) {
  return target.kind === 'block' ? target.id : target.kind
}
