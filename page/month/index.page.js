import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { exit, push, replace } from '@zos/router'
import {
  dayOfWeekOf,
  daysInGregorianMonth,
  gregorianOf,
  jdnOf
} from '../../utils/khmer/gregorian.js'
import {
  lunarForJdn,
  lunarLabelKey,
  todayJdn
} from '../../utils/khmer/lunar.js'
import {
  eventsFor,
  HOLIDAY,
  OBSERVANCE
} from '../../utils/khmer/events.js'
import {
  ARROWS,
  COLORS,
  GRID,
  STRIP,
  TODAY,
  cellHeight,
  cellX,
  cellY
} from '../../utils/khmer/layout.js'
import { monthTitle, shortDate } from '../../utils/khmer/format.js'
import {
  circle,
  fill,
  image,
  imageSize,
  setColor,
  setImage,
  setText,
  setVisible,
  tap,
  text
} from '../../utils/khmer/ui.js'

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

function dayColor(cell, selected) {
  const type = cell.event && cell.event.type
  if (selected) {
    if (type === HOLIDAY) return COLORS.redDeep
    if (type === OBSERVANCE) return COLORS.blueDeep
    return COLORS.dark
  }
  if (type === HOLIDAY) return COLORS.red
  if (type === OBSERVANCE) return COLORS.blue
  return COLORS.ink
}

function selectedIndex(state) {
  const selected = gregorianOf(state.selectedJdn)
  const index = state.leading + selected.day - 1
  return { col: index % 7, row: Math.floor(index / 7) }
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

  const monthEnd = jdnOf(g.year, g.month, days)
  const selectedJdn = jdn >= firstJdn && jdn <= monthEnd
    ? jdn
    : jdnOf(g.year, g.month, Math.min(g.day, days))
  const today = gregorianOf(todayJdn())

  return {
    selectedJdn: selectedJdn,
    year: g.year,
    month: g.month,
    leading: leading,
    days: days,
    rows: rows,
    cells: cells,
    isCurrent: today.year === g.year && today.month === g.month
  }
}

Page({
  // Do not pre-declare page data fields here. The framework wraps Page() in a
  // Proxy whose reads check this definition before the instance, so a field
  // declared as null (model, cellTexts, ...) shadows every later assignment
  // and reads back as null in build().
  onInit(params) {
    try {
      const p = readParams(params)
      const gd = globalData()
      let jdn = p.jdn
      if (!jdn && gd && gd.cursorJdn) jdn = gd.cursorJdn
      if (!jdn) jdn = todayJdn()
      if (gd) gd.cursorJdn = jdn
      this.pageModel = buildState(jdn)
      this.cellTexts = {}
      this.cellLabels = {}
      this.cellDots = {}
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
        this.cellTexts = {}
        this.cellLabels = {}
        this.cellDots = {}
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
      this.buildScreen()
    } catch (e) {
      this.showBuildError(e, this._stage)
    }
  },

  showBuildError(e, stage) {
    const msg = String((e && e.message) || e || 'unknown').slice(0, 200)
    const stack = String((e && e.stack) || '').slice(0, 200)
    console.log('[khmer] build error', stage, msg, stack)
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0, y: 0, w: 390, h: 450, color: 0x07100c
    })
    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 8, y: 108, w: 374, h: 300,
      text: 'ERROR at ' + stage + '\n' + msg + '\n' + stack,
      text_size: 11,
      color: 0xffcccc,
      align_h: hmUI.align.LEFT,
      align_v: hmUI.align.TOP,
      text_style: hmUI.text_style.WRAP
    })
  },

  buildScreen() {
    this._stage = 'rect'
    const state = this.pageModel
    const rows = state.rows
    const h = cellHeight(rows)
    const sel = selectedIndex(state)
    const selX = cellX(sel.col)
    const selY = cellY(sel.row, rows)

    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0, y: 0, w: 390, h: 450, color: 0x07100c
    })
    this._stage = 'bg'
    image('bg', 0, 0)

    this._stage = 'title'
    text(
      monthTitle(state.year, state.month),
      0,
      14,
      390,
      24,
      13,
      COLORS.ink,
      { charSpace: 2 }
    )

    this._stage = 'arrows'
    image('arrow_up', ARROWS.x, ARROWS.topY)
    image('arrow_down', ARROWS.x, ARROWS.bottomY)
    tap(ARROWS.tapX, ARROWS.tapY, ARROWS.tapW, ARROWS.tapH, {
      clickUp: (info) => {
        if (info.y < px(ARROWS.splitY)) this.changeMonth(1)
        else this.changeMonth(-1)
      }
    })

    this._stage = 'titleTap'
    tap(115, 8, 160, 36, {
      clickUp: () => this.openEvents()
    })

    this._stage = 'today'
    if (!state.isCurrent) {
      image('today_bg', TODAY.x, TODAY.y)
      text('TODAY', TODAY.x, TODAY.y, TODAY.w, TODAY.h, 8, COLORS.gold, {
        charSpace: 1
      })
      tap(TODAY.x - 3, TODAY.y - 4, TODAY.w + 6, TODAY.h + 8, {
        clickUp: () => this.goToday()
      })
    }

    this._stage = 'weekdays'
    const colW = GRID.width / 7
    for (let i = 0; i < 7; i++) {
      const key = 'wd' + i
      const m = imageSize(key)
      image(key, GRID.left + i * colW + (colW - m.w) / 2, 59)
    }

    this._stage = 'selFill'
    this.selFill = image(rows === 6 ? 'cell_sel6' : 'cell_sel5', selX, selY)


    this._stage = 'cells'
    for (let ci = 0; ci < state.cells.length; ci++) {
      const cell = state.cells[ci]
      const index = state.leading + ci
      const col = index % 7
      const row = Math.floor(index / 7)
      const x = cellX(col)
      const y = cellY(row, rows)

      this.cellTexts[cell.day] = text(
        String(cell.day),
        x,
        y + (rows === 6 ? 1 : 4),
        GRID.cellW,
        12,
        10,
        dayColor(cell, cell.jdn === state.selectedJdn)
      )

      const key = lunarLabelKey(cell.lunar)
      const m = imageSize(key)
      const labelX = x + (GRID.cellW - m.w) / 2
      const labelY = y + (rows === 6 ? 14 : 18)
      const label = image(key, labelX, labelY)
      this.cellLabels[cell.day] = label

      if (cell.precept) {
        this.cellDots[cell.day] = circle(
          x + GRID.cellW / 2,
          y + h - 6,
          2,
          cell.jdn === state.selectedJdn
            ? COLORS.dotGreenDark
            : COLORS.dotGreen
        )
      }

      if (cell.jdn === state.selectedJdn) {
        setVisible(label, false)
      }
    }

    this._stage = 'selLabel'
    const selectedCell = state.cells[gregorianOf(state.selectedJdn).day - 1]
    const selKey = lunarLabelKey(selectedCell.lunar) + 's'
    const selM = imageSize(selKey)
    this.selLabel = image(
      selKey,
      selX + (GRID.cellW - selM.w) / 2,
      selY + (rows === 6 ? 14 : 18)
    )

    this._stage = 'cellTaps'
    for (let ci = 0; ci < state.cells.length; ci++) {
      const cell = state.cells[ci]
      const index = state.leading + ci
      const col = index % 7
      const row = Math.floor(index / 7)
      const x = cellX(col)
      const y = cellY(row, rows)
      tap(x, y, GRID.cellW, h, {
        clickDown: (info) => {
          this._down = { x: info.x, y: info.y }
        },
        move: () => {},
        clickUp: (info) => {
          const down = this._down || { x: info.x, y: info.y }
          const dx = info.x - down.x
          const dy = info.y - down.y
          if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
            if (Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) this.openEvents()
              else exit()
            } else if (dy < 0) {
              this.changeMonth(1)
            } else {
              this.changeMonth(-1)
            }
          } else {
            this.selectDay(cell.jdn)
          }
        }
      })
    }

    this._stage = 'strip'
    image('strip_bg', STRIP.left, STRIP.top)
    this.stripDate = text(
      ' ',
      STRIP.textX,
      STRIP.top + 8,
      52,
      16,
      10,
      COLORS.gold,
      { alignH: hmUI.align.LEFT }
    )
    fill(86, STRIP.top + 12, 1, 12, COLORS.divider)
    const n0 = imageSize('sn01')
    this.stripNum = image('sn01', STRIP.numberX, STRIP.baselineY - n0.b)
    const s0 = imageSize('st_w')
    this.stripStatus = image(
      'st_w',
      STRIP.numberX + n0.w + 3,
      STRIP.baselineY - s0.b
    )
    const m0 = imageSize('mon0')
    this.stripMonth = image(
      'mon0',
      STRIP.numberX + n0.w + 3 + s0.w + 3,
      STRIP.baselineY - m0.b
    )
    this.stripEvent = image('ev_new_year', STRIP.eventX, STRIP.eventY)
    this.stripNoEvent = image('no_event', STRIP.eventX, STRIP.eventY)
    setVisible(this.stripNoEvent, false)

    this._stage = 'stripUpdate'
    this.updateStrip(state.selectedJdn)
  },

  selectDay(jdn) {
    const state = this.pageModel
    if (jdn === state.selectedJdn) return

    const oldG = gregorianOf(state.selectedJdn)
    const newG = gregorianOf(jdn)
    const oldCell = state.cells[oldG.day - 1]
    const newCell = state.cells[newG.day - 1]

    setVisible(this.cellLabels[oldG.day], true)
    setColor(this.cellTexts[oldG.day], dayColor(oldCell, false))
    if (this.cellDots[oldG.day]) {
      setColor(this.cellDots[oldG.day], COLORS.dotGreen)
    }

    setVisible(this.cellLabels[newG.day], false)
    setColor(this.cellTexts[newG.day], dayColor(newCell, true))
    if (this.cellDots[newG.day]) {
      setColor(this.cellDots[newG.day], COLORS.dotGreenDark)
    }

    const index = state.leading + newG.day - 1
    const col = index % 7
    const row = Math.floor(index / 7)
    const x = cellX(col)
    const y = cellY(row, state.rows)
    this.selFill.setProperty(hmUI.prop.X, Math.round(px(x)))
    this.selFill.setProperty(hmUI.prop.Y, Math.round(px(y)))

    const key = lunarLabelKey(newCell.lunar) + 's'
    const m = imageSize(key)
    setImage(
      this.selLabel,
      key,
      x + (GRID.cellW - m.w) / 2,
      y + (state.rows === 6 ? 14 : 18)
    )

    state.selectedJdn = jdn
    const gd = globalData()
    if (gd) gd.cursorJdn = jdn
    this.updateStrip(jdn)
  },

  updateStrip(jdn) {
    const lunar = lunarForJdn(jdn)
    const events = eventsFor(jdn, lunar)
    const event = events.length ? events[0] : null
    const type = event && event.type

    setText(this.stripDate, shortDate(jdn))
    setColor(
      this.stripDate,
      type === HOLIDAY
        ? COLORS.red
        : type === OBSERVANCE
          ? COLORS.blue
          : COLORS.gold
    )

    const numKey = 'sn' + (lunar.count < 10 ? '0' + lunar.count : lunar.count)
    const statusKey = lunar.waning ? 'st_n' : 'st_w'
    const monthKey = 'mon' + lunar.month
    const nm = imageSize(numKey)
    const sm = imageSize(statusKey)
    const mm = imageSize(monthKey)

    setImage(this.stripNum, numKey, STRIP.numberX, STRIP.baselineY - nm.b)
    const statusX = STRIP.numberX + nm.w + 3
    setImage(this.stripStatus, statusKey, statusX, STRIP.baselineY - sm.b)
    setImage(
      this.stripMonth,
      monthKey,
      statusX + sm.w + 3,
      STRIP.baselineY - mm.b
    )

    if (event) {
      const em = imageSize(event.id)
      const maxW = STRIP.width - 20
      const scale = em.w > maxW ? maxW / em.w : 1
      setImage(this.stripEvent, event.id, STRIP.eventX, STRIP.eventY, scale, true)
      setVisible(this.stripNoEvent, false)
    } else {
      setVisible(this.stripEvent, false)
      setImage(
        this.stripNoEvent,
        'no_event',
        STRIP.eventX,
        STRIP.eventY,
        1,
        true
      )
    }
  },

  changeMonth(delta) {
    const g = gregorianOf(this.pageModel.selectedJdn)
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
    const jdn = jdnOf(year, month, day)
    const gd = globalData()
    if (gd) gd.cursorJdn = jdn
    replace({ url: 'page/month/index.page', params: { jdn: jdn } })
  },

  goToday() {
    const jdn = todayJdn()
    const gd = globalData()
    if (gd) gd.cursorJdn = jdn
    replace({ url: 'page/month/index.page', params: { jdn: jdn } })
  },

  openEvents() {
    const jdn = this.pageModel.selectedJdn
    const gd = globalData()
    if (gd) gd.cursorJdn = jdn
    push({ url: 'page/events/index.page', params: { jdn: jdn } })
  },

  onDestroy() {}
})
