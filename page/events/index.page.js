import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { back, replace } from '@zos/router'
import {
  daysInGregorianMonth,
  gregorianOf,
  jdnOf
} from '../../utils/khmer/gregorian.js'
import { todayJdn } from '../../utils/khmer/lunar.js'
import {
  eventsForMonth,
  HOLIDAY
} from '../../utils/khmer/events.js'
import {
  ARROWS,
  COLORS,
  LIST,
  ROW,
  SCREEN
} from '../../utils/khmer/layout.js'
import { eventDate, monthTitle } from '../../utils/khmer/format.js'
import {
  fill,
  image,
  imageSize,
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

function buildState(jdn) {
  const g = gregorianOf(jdn)
  return {
    jdn: jdn,
    year: g.year,
    month: g.month,
    events: eventsForMonth(g.year, g.month)
  }
}

Page({
  // Do not pre-declare page data fields here; the Page proxy reads declared
  // fields before values assigned in onInit/build.
  onInit(params) {
    const p = readParams(params)
    const gd = globalData()
    let jdn = p.jdn
    if (!jdn && gd && gd.cursorJdn) jdn = gd.cursorJdn
    if (!jdn) jdn = todayJdn()
    if (gd) gd.cursorJdn = jdn
    this.pageModel = buildState(jdn)
  },

  build() {
    if (!this.pageModel) {
      try {
        const gd = globalData()
        let jdn = gd && gd.cursorJdn
        if (!jdn) jdn = todayJdn()
        this.pageModel = buildState(jdn)
      } catch (e) {
        this.showBuildError(e)
        return
      }
    }
    const state = this.pageModel
    const events = state.events

    hmUI.setStatusBarVisible(false)
    image('bg', 0, 0)

    const tm = imageSize('list_title')
    image('list_title', (SCREEN.w - tm.w) / 2, LIST.titleY)
    text(
      monthTitle(state.year, state.month),
      0,
      LIST.subY,
      SCREEN.w,
      20,
      14,
      COLORS.muted,
      { charSpace: 1 }
    )

    text('‹', LIST.backX, LIST.backY, 30, 36, 26, COLORS.gold, {
      alignH: hmUI.align.CENTER_H
    })
    tap(2, 8, 44, 44, {
      clickUp: () => back()
    })

    image('arrow_up', ARROWS.x, ARROWS.topY - 4)
    image('arrow_down', ARROWS.x, ARROWS.bottomY - 4)
    tap(ARROWS.tapX, 22, ARROWS.tapW, 46, {
      clickUp: (info) => {
        if (info.y < px(37)) this.changeMonth(1)
        else this.changeMonth(-1)
      }
    })

    if (events.length === 0) {
      image('moon', (SCREEN.w - 48) / 2, 130)
      const em = imageSize('empty')
      image('empty', (SCREEN.w - em.w) / 2, 190)
      text(
        'NO EVENTS THIS MONTH',
        0,
        214,
        SCREEN.w,
        20,
        14,
        COLORS.muted,
        { charSpace: 1 }
      )
      return
    }

    let lastY = ROW.top
    for (let i = 0; i < events.length; i++) {
      const event = events[i]
      const rowY = ROW.top + i * (ROW.height + ROW.gap)
      lastY = rowY

      image('row_bg', ROW.left, rowY)

      if (state.jdn >= event.start && state.jdn <= event.end) {
        fill(ROW.left + 1, rowY + 8, 3, ROW.height - 16, COLORS.gold)
      }

      text(
        eventDate(event.start, event.end),
        ROW.dateX,
        rowY + 19,
        66,
        24,
        16,
        event.type === HOLIDAY ? COLORS.red : COLORS.blue,
        { alignH: hmUI.align.LEFT }
      )

      fill(ROW.dividerX, rowY + 19, 1, 20, COLORS.divider)

      const m = imageSize(event.id)
      const maxW = ROW.chevronX - ROW.nameX - 10
      const scale = m.w > maxW ? maxW / m.w : 1
      const nameH = m.h * scale
      image(event.id, ROW.nameX, rowY + (ROW.height - nameH) / 2, {
        w: m.w * scale,
        h: nameH
      })

      text('›', ROW.chevronX, rowY + 16, 22, 28, 20, COLORS.gold)

      tap(ROW.left, rowY, ROW.width, ROW.height, {
        clickUp: () => {
          const gd = globalData()
          if (gd) gd.cursorJdn = event.start
          back()
        }
      })
    }

    const count = events.length
    if (count >= 1 && count <= 9) {
      const key = 'count' + count
      const cm = imageSize(key)
      image(key, (SCREEN.w - cm.w) / 2, lastY + ROW.height + 10)
    }
  },

  showBuildError(e) {
    const msg = String((e && e.message) || e || 'unknown').slice(0, 200)
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0, y: 0, w: 390, h: 450, color: 0x07100c
    })
    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 8, y: 108, w: 374, h: 300,
      text: 'ERROR in events page\n' + msg,
      text_size: 11,
      color: 0xffcccc,
      align_h: hmUI.align.LEFT,
      align_v: hmUI.align.TOP,
      text_style: hmUI.text_style.WRAP
    })
  },

  changeMonth(delta) {
    const g = gregorianOf(this.pageModel.jdn)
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
    replace({ url: 'page/events/index.page', params: { jdn: jdn } })
  },

  onDestroy() {}
})
