export const devices = ['Desktop', 'Tablet', 'Mobile'] as const

export type Device = (typeof devices)[number]
