/**
 * Cambodian public holidays and fixed Khmer observances.
 *
 * Public holidays follow the government list, with names and date rules from
 * khmer-chhankitek-calendar 1.2.2 (MIT, copyright Choch Kimhour).
 * Fixed observances are a small curated layer: Meak Bochea and the start and
 * end of Buddhist Lent. They are never turned into public holidays.
 */

import { isKhmerLeapMonth } from './chhankitek.js'
import { LunarMonths } from './constants.js'
import {
  daysInGregorianMonth,
  gregorianOf,
  jdnOf
} from './gregorian.js'
import { lunarForJdn } from './lunar.js'

export const HOLIDAY = 'holiday'
export const OBSERVANCE = 'observance'

const FIXED = [
  { month: 1, day: 1, id: 'ev_new_year' },
  { month: 1, day: 7, id: 'ev_victory' },
  { month: 3, day: 8, id: 'ev_women' },
  { month: 5, day: 1, id: 'ev_labour' },
  { month: 5, day: 14, id: 'ev_king' },
  { month: 6, day: 18, id: 'ev_queen' },
  { month: 9, day: 24, id: 'ev_constitution' },
  { month: 10, day: 15, id: 'ev_king_father' },
  { month: 10, day: 29, id: 'ev_coronation' },
  { month: 11, day: 9, id: 'ev_independence' },
  { month: 12, day: 29, id: 'ev_peace' }
]

/**
 * Khmer New Year holiday starts, 2020 to 2040. The solar moment from the
 * ported package disagrees with the published holiday for a few years, so the
 * published table wins. Outside the table, 14 to 16 April is the fallback.
 */
const KNY_START = {
  2020: 14,
  2021: 14,
  2022: 14,
  2023: 14,
  2024: 13,
  2025: 14,
  2026: 14,
  2027: 14,
  2028: 13,
  2029: 14,
  2030: 14,
  2031: 14,
  2032: 13,
  2033: 14,
  2034: 14,
  2035: 14,
  2036: 14,
  2037: 14,
  2038: 14,
  2039: 14,
  2040: 14
}
const KNY_DAYS = { 2024: 4, 2028: 4, 2032: 4 }

const knyCache = new Map()

export function khmerNewYearRange(year) {
  const cached = knyCache.get(year)
  if (cached) {
    return cached
  }
  const startDay = KNY_START[year] || 14
  const start = jdnOf(year, 4, startDay)
  const range = { start: start, end: start + (KNY_DAYS[year] || 3) - 1 }
  knyCache.set(year, range)
  return range
}

function lentStartMatches(lunar) {
  if (!lunar.waning || lunar.count !== 1) {
    return false
  }
  const expectedMonth = isKhmerLeapMonth(lunar.beYear)
    ? LunarMonths.TUTIYASADHA
    : LunarMonths.ASADHA
  return lunar.month === expectedMonth
}

function dynamicEvent(lunar) {
  const m = lunar.month
  const waxing = !lunar.waning

  if (m === LunarMonths.MAGHA && waxing && lunar.count === 15) {
    return { id: 'ev_meak', type: OBSERVANCE }
  }
  if (m === LunarMonths.VESAK) {
    if (waxing && lunar.count === 15) {
      return { id: 'ev_visak', type: HOLIDAY }
    }
    if (!waxing && lunar.count === 4) {
      return { id: 'ev_plough', type: HOLIDAY }
    }
  }
  if (m === LunarMonths.PHOTROBOT && !waxing) {
    if (lunar.count === 14 || lunar.count === 15) {
      return { id: 'ev_pchum_ben', type: HOLIDAY }
    }
  }
  if (m === LunarMonths.ASSUJ) {
    if (waxing && lunar.count === 1) {
      return { id: 'ev_pchum_ben', type: HOLIDAY }
    }
    if (waxing && lunar.count === 15) {
      return { id: 'ev_lent_end', type: OBSERVANCE }
    }
  }
  if (lentStartMatches(lunar)) {
    return { id: 'ev_lent_start', type: OBSERVANCE }
  }
  if (m === LunarMonths.KATTIK) {
    if (waxing && (lunar.count === 14 || lunar.count === 15)) {
      return { id: 'ev_water', type: HOLIDAY }
    }
    if (!waxing && lunar.count === 1) {
      return { id: 'ev_water', type: HOLIDAY }
    }
  }
  return null
}

/** Events for a day, with an optional precomputed lunar date. */
export function eventsFor(jdn, lunar) {
  const g = gregorianOf(jdn)
  const out = []
  for (let i = 0; i < FIXED.length; i++) {
    if (FIXED[i].month === g.month && FIXED[i].day === g.day) {
      out.push({ id: FIXED[i].id, type: HOLIDAY })
    }
  }
  const kny = khmerNewYearRange(g.year)
  if (jdn >= kny.start && jdn <= kny.end) {
    out.push({ id: 'ev_kny', type: HOLIDAY })
  }
  const dyn = dynamicEvent(lunar || lunarForJdn(jdn))
  if (dyn) {
    out.push(dyn)
  }
  return out
}

export function eventsOn(jdn) {
  return eventsFor(jdn, lunarForJdn(jdn))
}

export function primaryEventOn(jdn) {
  const list = eventsOn(jdn)
  return list.length ? list[0] : null
}

/**
 * Events in one Gregorian month, consecutive days of the same event merged
 * into one range. Every event on a day is kept, so a date with two holidays
 * gets two rows. The array is chronological.
 */
export function eventsForMonth(year, month) {
  const days = daysInGregorianMonth(year, month)
  const ranges = []
  const activeByKey = new Map()

  for (let day = 1; day <= days; day++) {
    const jdn = jdnOf(year, month, day)
    const lunar = lunarForJdn(jdn)
    const list = eventsFor(jdn, lunar)
    const seen = new Set()

    for (let i = 0; i < list.length; i++) {
      const ev = list[i]
      const key = ev.id + '|' + ev.type
      seen.add(key)
      const active = activeByKey.get(key)
      if (active && active.end === jdn - 1) {
        active.end = jdn
      } else {
        if (active) {
          ranges.push(active)
        }
        const next = {
          id: ev.id,
          type: ev.type,
          start: jdn,
          end: jdn
        }
        activeByKey.set(key, next)
      }
    }

    activeByKey.forEach(function (active, key) {
      if (!seen.has(key)) {
        ranges.push(active)
        activeByKey.delete(key)
      }
    })
  }

  activeByKey.forEach(function (active) {
    ranges.push(active)
  })

  ranges.sort(function (a, b) {
    if (a.start !== b.start) {
      return a.start - b.start
    }
    if (a.type !== b.type) {
      return a.type === HOLIDAY ? -1 : 1
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  })
  return ranges
}
