/** Layout constants for the Bip 6 square screen, in design pixels. */

export const SCREEN = { w: 390, h: 450 }

export const COLORS = {
  ink: 0xf2e9d8,
  muted: 0x91a498,
  gold: 0xd8b36a,
  goldDim: 0x5c4a2a,
  red: 0xe0705c,
  redDeep: 0x8f2f22,
  blue: 0x8fb6e6,
  blueDeep: 0x234a78,
  green: 0x7ea899,
  dark: 0x08110d,
  dotGreen: 0x4e9b76,
  dotGreenDark: 0x2f5c45,
  divider: 0x3e3a2c
}

export const GRID = {
  left: 21,
  top: 66,
  width: 348,
  height: 374,
  gap: 1.6,
  cellW: 48.17
}

export const WEEKDAYS = { y: 47 }

export function cellHeight(rows) {
  return rows === 6 ? 62 : 75
}

export function cellX(col) {
  return GRID.left + col * (GRID.cellW + GRID.gap)
}

export function cellY(row, rows) {
  return GRID.top + row * (cellHeight(rows) + GRID.gap)
}

export const ROW = {
  left: 21,
  width: 348,
  height: 62,
  gap: 6,
  top: 84,
  dateX: 33,
  dividerX: 100,
  nameX: 110,
  chevronX: 351
}

export const LIST = {
  titleY: 12,
  subY: 48,
  backX: 10,
  backY: 10,
  chevronX: 351
}

export const TODAY = {
  x: 21,
  y: 14,
  w: 64,
  h: 24
}

export const ARROWS = {
  x: 351,
  topY: 20,
  bottomY: 32,
  tapX: 341,
  tapW: 42,
  tapY: 14,
  tapH: 44,
  splitY: 32
}
