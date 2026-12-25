export const devices = ['Desktop', 'Tablet', 'Mobile'] as const

export type Device = (typeof devices)[number]

export const deviceWidths = {
  Desktop: 1160,
  Tablet: 700,
  Mobile: 390,
} satisfies Record<Device, number>
