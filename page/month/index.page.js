import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { exit, push } from '@zos/router'
import {
  dayOfWeekOf,
  daysInGregorianMonth,
  gregorianOf,
  jdnOf
} from '../../utils/khmer/gregorian.js'
import { lunarForJdn, lunarLabelKey, todayJdn } from '../../utils/khmer/lunar.js'
import { eventsFor, HOLIDAY, OBSERVANCE } from '../../utils/khmer/events.js'
import {
  ARROWS,
  COLORS,
  GRID,
  SCREEN,
  TODAY,
  WEEKDAYS,
  cellHeight,
  cellX,
  cellY
} from '../../utils/khmer/layout.js'
import { monthTitle } from '../../utils/khmer/format.js'
import { assetPath, imageSize } from '../../utils/khmer/ui.js'

const TITLE_Y = 8
const TITLE_SIZE = 24
const NUM_SIZE = 22
const LABEL_OFFSET = { 5: 36, 6: 30 }
const DOT_RADIUS = 3

function readParams(params) {
  let p = params
  if (typeof p === 'string') {
    try {
      p = JSON.parse(p)
    } catch (e) {
      p = {}
    }
  }
  return p || {}
}

function globalData() {
  try {
    const app = getApp()
    if (!app) return null
    return (app._options && app._options.globalData) || app.globalData
  } catch (e) {
    return null
  }
}

function dayColor(cell) {
  const type = cell.event && cell.event.type
  if (type === HOLIDAY) return COLORS.red
  if (type === OBSERVANCE) return COLORS.blue
  return COLORS.ink
}

function buildState(jdn) {
  const g = gregorianOf(jdn)
  const firstJdn = jdnOf(g.year, g.month, 1)
  const leading = dayOfWeekOf(firstJdn)
  const days = daysInGregorianMonth(g.year, g.month)
  const rows = Math.ceil((leading + days) / 7)
  const cells = []

  for (let day = 1; day <= days; day++) {
    const dJdn = jdnOf(g.year, g.month, day)
    const lunar = lunarForJdn(dJdn)
    const events = eventsFor(dJdn, lunar)
    cells.push({
      day: day,
      jdn: dJdn,
      lunar: lunar,
      event: events.length ? events[0] : null,
      precept: lunar.isPreceptDay
    })
  }

  const today = gregorianOf(todayJdn())

  return {
    anchorJdn: jdn,
    year: g.year,
    month: g.month,
    leading: leading,
    days: days,
    rows: rows,
    cells: cells,
    isCurrent: today.year === g.year && today.month === g.month
  }
}

function measureText(value, size) {
  try {
    const result = hmUI.getTextLayout(value, {
      text_size: Math.round(px(size)),
      text_width: 0,
      wrapped: 0
    })
    if (result && result.width) return result.width
  } catch (e) {}
  return Math.round(px(size) * 0.6 * value.length)
}

function numberWidth(value) {
  const size = px(NUM_SIZE)
  return Math.round(size * (value.length === 1 ? 0.58 : 1.16))
}

Page({
  // Do not pre-declare page data fields here. The framework wraps Page() in a
  // Proxy whose reads check this definition before the instance, so a field
  // declared as null shadows every later assignment and reads back as null.
  onInit(params) {
    try {
      const p = readParams(params)
      const gd = globalData()
      let jdn = p.jdn
      if (!jdn && gd && gd.cursorJdn) jdn = gd.cursorJdn
      if (!jdn) jdn = todayJdn()
      if (gd) gd.cursorJdn = jdn
      this.pageModel = buildState(jdn)
      this._down = null
    } catch (e) {
      this._error = e
      this._stage = 'init'
      this.pageModel = null
    }
  },

  build() {
    if (!this.pageModel && !this._error) {
      try {
        const gd = globalData()
        let jdn = gd && gd.cursorJdn
        if (!jdn) jdn = todayJdn()
        this.pageModel = buildState(jdn)
        this._down = null
        if (gd) gd.cursorJdn = jdn
      } catch (e) {
        this._error = e
        this._stage = 'buildInit'
      }
    }
    if (this._error) {
      this.showBuildError(this._error, this._stage)
      return
    }
    try {
      this.buildCanvas()
    } catch (e) {
      this.showBuildError(e, 'canvas')
    }
  },

  showBuildError(e, stage) {
    const msg = String((e && e.message) || e || 'unknown').slice(0, 200)
    const stack = String((e && e.stack) || '').slice(0, 200)
    console.log('[khmer] build error', stage, msg, stack)
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0, y: 0, w: px(SCREEN.w), h: px(SCREEN.h), color: 0x07100c
    })
    hmUI.createWidget(hmUI.widget.TEXT, {
      x: px(8), y: px(108), w: px(374), h: px(300),
      text: 'ERROR at ' + stage + '\n' + msg + '\n' + stack,
      text_size: px(16),
      color: 0xffcccc,
      align_h: hmUI.align.LEFT,
      align_v: hmUI.align.TOP,
      text_style: hmUI.text_style.WRAP
    })
  },

  buildCanvas() {
    hmUI.setStatusBarVisible(false)

    this.canvas = hmUI.createWidget(hmUI.widget.CANVAS, {
      x: 0,
      y: 0,
      w: px(SCREEN.w),
      h: px(SCREEN.h)
    })
    if (!this.canvas) throw new Error('canvas create failed')

    this._todayWidth = measureText('TODAY', 12)

    this.canvas.addEventListener(hmUI.event.CLICK_DOWN, (info) => {
      this._down = { x: info.x, y: info.y }
    })
    this.canvas.addEventListener(hmUI.event.MOVE, () => {})
    this.canvas.addEventListener(hmUI.event.CLICK_UP, (info) => {
      this.handleUp(info)
    })

    this.draw()
  },

  draw() {
    const canvas = this.canvas
    canvas.clear({
      x: 0,
      y: 0,
      w: px(SCREEN.w),
      h: px(SCREEN.h)
    })

    canvas.drawImage({
      x: 0,
      y: 0,
      w: px(SCREEN.w),
      h: px(SCREEN.h),
      image: assetPath('bg'),
      alpha: 255
    })

    this.drawHeader()
    this.drawGrid()
  },

  drawHeader() {
    const canvas = this.canvas
    const state = this.pageModel
    const title = monthTitle(state.year, state.month)
    const titleWidth = measureText(title, TITLE_SIZE)

    canvas.drawText({
      x: Math.round((px(SCREEN.w) - titleWidth) / 2),
      y: Math.round(px(TITLE_Y)),
      text: title,
      text_size: Math.round(px(TITLE_SIZE)),
      color: COLORS.ink
    })

    this.drawArrow('arrow_up', ARROWS.x - 3, ARROWS.topY)
    this.drawArrow('arrow_down', ARROWS.x - 3, ARROWS.bottomY)

    if (!state.isCurrent) {
      const m = imageSize('today_bg')
      canvas.drawImage({
        x: Math.round(px(TODAY.x)),
        y: Math.round(px(TODAY.y)),
        w: Math.round(px(m.w)),
        h: Math.round(px(m.h)),
        image: assetPath('today_bg'),
        alpha: 255
      })
      canvas.drawText({
        x: Math.round(px(TODAY.x) + (px(TODAY.w) - this._todayWidth) / 2),
        y: Math.round(px(TODAY.y + 5)),
        text: 'TODAY',
        text_size: Math.round(px(12)),
        color: COLORS.gold
      })
    }
  },

  drawArrow(key, x, y) {
    this.canvas.drawImage({
      x: Math.round(px(x)),
      y: Math.round(px(y)),
      w: Math.round(px(18)),
      h: Math.round(px(12)),
      image: assetPath(key),
      alpha: 255
    })
  },

  drawGrid() {
    const canvas = this.canvas
    const state = this.pageModel
    const rows = state.rows
    const h = cellHeight(rows)
    const wm = imageSize('weekdays')

    canvas.drawImage({
      x: Math.round(px(GRID.left)),
      y: Math.round(px(WEEKDAYS.y)),
      w: Math.round(px(wm.w)),
      h: Math.round(px(wm.h)),
      image: assetPath('weekdays'),
      alpha: 255
    })

    for (let slot = 0; slot < state.cells.length; slot++) {
      const cell = state.cells[slot]
      const index = state.leading + slot
      const col = index % 7
      const row = Math.floor(index / 7)
      const x = cellX(col)
      const y = cellY(row, rows)
      const value = String(cell.day)
      const width = numberWidth(value)

      canvas.drawText({
        x: Math.round(px(x) + (px(GRID.cellW) - width) / 2),
        y: Math.round(px(y + (rows === 6 ? 2 : 5))),
        text: value,
        text_size: Math.round(px(NUM_SIZE)),
        color: dayColor(cell)
      })

      const key = lunarLabelKey(cell.lunar)
      const m = imageSize(key)

      canvas.drawImage({
        x: Math.round(px(x + (GRID.cellW - m.w) / 2)),
        y: Math.round(px(y + LABEL_OFFSET[rows])),
        w: Math.round(px(m.w)),
        h: Math.round(px(m.h)),
        image: assetPath(key),
        alpha: 255
      })

      if (cell.precept) {
        canvas.drawCircle({
          center_x: Math.round(px(x + GRID.cellW / 2)),
          center_y: Math.round(px(y + h - 6)),
          radius: Math.round(px(DOT_RADIUS)),
          color: COLORS.dotGreen
        })
      }
    }
  },

  inRect(x, y, rx, ry, rw, rh) {
    return x >= px(rx) && x <= px(rx + rw) && y >= px(ry) && y <= px(ry + rh)
  },

  handleUp(info) {
    const down = this._down || { x: info.x, y: info.y }
    this._down = null
    const dx = info.x - down.x
    const dy = info.y - down.y

    if (Math.abs(dx) > px(30) || Math.abs(dy) > px(30)) {
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) this.openEvents(this.pageModel.anchorJdn)
        else exit()
      } else if (dy < 0) {
        this.changeMonth(1)
      } else {
        this.changeMonth(-1)
      }
      return
    }

    if (this.inRect(info.x, info.y, ARROWS.tapX, ARROWS.tapY, ARROWS.tapW, ARROWS.tapH)) {
      if (info.y < px(ARROWS.splitY)) this.changeMonth(1)
      else this.changeMonth(-1)
      return
    }

    if (
      !this.pageModel.isCurrent &&
      this.inRect(info.x, info.y, TODAY.x, TODAY.y, TODAY.w, TODAY.h)
    ) {
      this.goToday()
      return
    }

    if (this.inRect(info.x, info.y, 110, 8, 170, 34)) {
      this.openEvents(this.pageModel.anchorJdn)
      return
    }

    this.openCellAt(info.x, info.y)
  },

  openCellAt(x, y) {
    const state = this.pageModel
    const rows = state.rows
    const col = Math.floor((x - px(GRID.left)) / px(GRID.cellW + GRID.gap))
    const row = Math.floor((y - px(GRID.top)) / px(cellHeight(rows) + GRID.gap))
    if (col < 0 || col > 6 || row < 0 || row > 5) return
    const slot = row * 7 + col - state.leading
    if (slot < 0 || slot >= state.cells.length) return
    this.openEvents(state.cells[slot].jdn)
  },

  applyMonth(jdn) {
    this.pageModel = buildState(jdn)
    const gd = globalData()
    if (gd) gd.cursorJdn = jdn
    this.draw()
  },

  changeMonth(delta) {
    const g = gregorianOf(this.pageModel.anchorJdn)
    let year = g.year
    let month = g.month + delta
    if (month < 1) {
      month = 12
      year -= 1
    } else if (month > 12) {
      month = 1
      year += 1
    }
    const day = Math.min(g.day, daysInGregorianMonth(year, month))
    this.applyMonth(jdnOf(year, month, day))
  },

  goToday() {
    this.applyMonth(todayJdn())
  },

  openEvents(jdn) {
    const target = jdn || this.pageModel.anchorJdn
    const gd = globalData()
    if (gd) gd.cursorJdn = target
    push({ url: 'page/events/index.page', params: { jdn: target } })
  },

  onDestroy() {}
})
