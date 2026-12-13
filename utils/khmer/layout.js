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
  top: 75,
  width: 348,
  height: 280,
  gap: 1.6,
  cellW: 48.17
}

export function cellHeight(rows) {
  return rows === 6 ? 45 : 55
}

export function cellX(col) {
  return GRID.left + col * (GRID.cellW + GRID.gap)
}

export function cellY(row, rows) {
  return GRID.top + row * (cellHeight(rows) + GRID.gap)
}

export const STRIP = {
  left: 21,
  top: 361,
  width: 348,
  height: 68,
  textX: 31,
  baselineY: 383,
  numberX: 92,
  eventX: 31,
  eventY: 391
}

export const ROW = {
  left: 21,
  width: 348,
  height: 58,
  gap: 6,
  top: 84,
  dateX: 33,
  dividerX: 92,
  nameX: 102,
  chevronX: 351
}

export const LIST = {
  titleY: 18,
  subY: 46,
  backX: 10,
  backY: 18,
  chevronX: 351
}

export const TODAY = {
  x: 21,
  y: 38,
  w: 52,
  h: 18
}

export const ARROWS = {
  x: 351,
  topY: 32,
  bottomY: 41,
  tapX: 341,
  tapW: 42,
  tapY: 26,
  tapH: 46,
  splitY: 41
}
