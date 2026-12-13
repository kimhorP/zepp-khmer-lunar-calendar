/**
 * Gregorian <-> Khmer lunar date facade for the watch app.
 */

import {
  animalYearOf,
  beYearOf,
  daysInKhmerMonth,
  END_OF_DAY,
  findLunarDate,
  jolakSakarajYearOf,
  khmerLunarDayOf
} from './chhankitek.js'
import {
  animalYearNames,
  dayOfWeekNames,
  eraYearNames,
  lunarMonthNames,
  moonStatusNames
} from './constants.js'
import { dayOfWeekOf, gregorianOf, jdnOf } from './gregorian.js'

export function todayJdn() {
  const now = new Date()
  return jdnOf(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function jdnFromParts(parts) {
  if (parts && parts.y && parts.m && parts.d) {
    return jdnOf(parts.y, parts.m, parts.d)
  }
  return todayJdn()
}

export function partsFromJdn(jdn) {
  const g = gregorianOf(jdn)
  return { y: g.year, m: g.month, d: g.day }
}

/** Everything a screen needs for one calendar day. */
export function lunarForJdn(jdn) {
  const g = gregorianOf(jdn)
  const lunar = findLunarDate(jdn)
  const moonDay = khmerLunarDayOf(lunar.day)
  const beYear = beYearOf(jdn, g.year)
  const animal = animalYearOf(jdn, END_OF_DAY, g.year)
  const jolak = jolakSakarajYearOf(jdn, END_OF_DAY, g.year)
  const monthDays = daysInKhmerMonth(lunar.month, beYear)

  return {
    jdn: jdn,
    greg: g,
    weekday: dayOfWeekOf(jdn),
    weekdayName: dayOfWeekNames[dayOfWeekOf(jdn)],
    lunarDay: lunar.day,
    count: moonDay.count,
    waning: moonDay.waning,
    statusName: moonStatusNames[moonDay.waning ? 1 : 0],
    month: lunar.month,
    monthName: lunarMonthNames[lunar.month],
    isLeapMonth: lunar.month >= 12,
    isLeapDayYear: monthDays === 30 && lunar.month === 6,
    isPreceptDay:
      (!moonDay.waning && (moonDay.count === 8 || moonDay.count === 15)) ||
      (moonDay.waning && moonDay.count === 8) ||
      lunar.day === monthDays - 1,
    beYear: beYear,
    animalYear: animal,
    animalYearName: animalYearNames[animal],
    eraYear: jolak % 10,
    eraYearName: eraYearNames[jolak % 10],
    jolakYear: jolak
  }
}

/** 1..15 and status, for the month grid label and moon icon keys. */
export function lunarLabelKey(lunar) {
  const n = lunar.count < 10 ? '0' + lunar.count : String(lunar.count)
  return (lunar.waning ? 'ld_n' : 'ld_w') + n
}

export function moonKey(lunar) {
  const n = lunar.count < 10 ? '0' + lunar.count : String(lunar.count)
  return (lunar.waning ? 'moon_n' : 'moon_w') + n
}
