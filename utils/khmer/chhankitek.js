/**
 * Core Khmer lunar (Chhankitek) arithmetic.
 *
 * Ported from @itc-smis/chhankitek 1.0.1 (MIT, copyright Nop Phearum),
 * which follows the Phylypo Tum (Cam-CC) algorithm.
 *
 * One change from the package: the Khmer year-start table is precomputed once
 * and searched with a binary search, so converting 400 dates for the events
 * list does not walk from 1900 every time. The month walk and all leap rules
 * are unchanged.
 */

import { LunarMonths } from './constants.js'
import { gregorianOf, jdnOf } from './gregorian.js'
import { khmerNewYearInfoOf } from './soriyatra.js'

/** 1 January 1900 was 1 waxing of Pous. */
const EPOCH_JDN = jdnOf(1900, 1, 1)
const EPOCH_LUNAR_MONTH = LunarMonths.POUS

export function aharkunOf(beYear) {
  return Math.floor((beYear * 292207 + 499) / 800) + 4
}

export function boditheyOf(beYear) {
  const aharkun = aharkunOf(beYear)
  const avml = Math.floor((11 * aharkun + 25) / 692)
  return (avml + aharkun + 29) % 30
}

export function avomanOf(beYear) {
  return (11 * aharkunOf(beYear) + 25) % 692
}

export function kromthupulOf(beYear) {
  return 800 - ((beYear * 292207 + 499) % 800)
}

export function isKhmerSolarLeap(beYear) {
  return kromthupulOf(beYear) <= 207
}

/** 0 regular, 1 leap month, 2 leap day, 3 both. */
export function boditheyLeapOf(beYear) {
  const avoman = avomanOf(beYear)
  const bodithey = boditheyOf(beYear)
  let boditheyLeap = bodithey >= 25 || bodithey <= 5 ? 1 : 0
  let avomanLeap = 0
  if (isKhmerSolarLeap(beYear)) {
    if (avoman <= 126) {
      avomanLeap = 1
    }
  } else if (avoman <= 137) {
    avomanLeap = avomanOf(beYear + 1) === 0 ? 0 : 1
  }
  if (bodithey === 25 && boditheyOf(beYear + 1) === 5) {
    boditheyLeap = 0
  }
  if (bodithey === 24 && boditheyOf(beYear + 1) === 6) {
    boditheyLeap = 1
  }
  if (boditheyLeap === 1 && avomanLeap === 1) {
    return 3
  }
  return boditheyLeap === 1 ? 1 : avomanLeap === 1 ? 2 : 0
}

const protetinLeapCache = new Map()

/** 0 regular, 1 leap month, 2 leap day. */
export function protetinLeapOf(beYear) {
  const cached = protetinLeapCache.get(beYear)
  if (cached !== undefined) {
    return cached
  }
  const leap = boditheyLeapOf(beYear)
  let result
  if (leap === 3) {
    result = 1
  } else if (leap === 1 || leap === 2) {
    result = leap
  } else {
    result = boditheyLeapOf(beYear - 1) === 3 ? 2 : 0
  }
  protetinLeapCache.set(beYear, result)
  return result
}

export function isKhmerLeapMonth(beYear) {
  return protetinLeapOf(beYear) === 1
}

export function isKhmerLeapDay(beYear) {
  return protetinLeapOf(beYear) === 2
}

export function daysInKhmerMonth(month, beYear) {
  if (month === LunarMonths.JESTH && isKhmerLeapDay(beYear)) {
    return 30
  }
  if (
    month === LunarMonths.PATHAMASADHA ||
    month === LunarMonths.TUTIYASADHA
  ) {
    return 30
  }
  return month % 2 === 0 ? 29 : 30
}

export function daysInKhmerYear(beYear) {
  if (isKhmerLeapMonth(beYear)) {
    return 384
  }
  return isKhmerLeapDay(beYear) ? 355 : 354
}

function maybeBEYear(year, month) {
  return month <= 4 ? year + 543 : year + 544
}

function maybeBEYearOfJdn(jdn) {
  const g = gregorianOf(jdn)
  return maybeBEYear(g.year, g.month)
}

export function nextMonthOf(month, beYear) {
  switch (month) {
    case LunarMonths.MIGASIR:
      return LunarMonths.POUS
    case LunarMonths.POUS:
      return LunarMonths.MAGHA
    case LunarMonths.MAGHA:
      return LunarMonths.PHALGUN
    case LunarMonths.PHALGUN:
      return LunarMonths.CHET
    case LunarMonths.CHET:
      return LunarMonths.VESAK
    case LunarMonths.VESAK:
      return LunarMonths.JESTH
    case LunarMonths.JESTH:
      return isKhmerLeapMonth(beYear)
        ? LunarMonths.PATHAMASADHA
        : LunarMonths.ASADHA
    case LunarMonths.ASADHA:
    case LunarMonths.TUTIYASADHA:
      return LunarMonths.SRAPON
    case LunarMonths.SRAPON:
      return LunarMonths.PHOTROBOT
    case LunarMonths.PHOTROBOT:
      return LunarMonths.ASSUJ
    case LunarMonths.ASSUJ:
      return LunarMonths.KATTIK
    case LunarMonths.KATTIK:
      return LunarMonths.MIGASIR
    case LunarMonths.PATHAMASADHA:
      return LunarMonths.TUTIYASADHA
    default:
      throw new Error('Invalid Khmer month: ' + month)
  }
}

/* Khmer year starts (1 waxing of Pous) from about 1780 to 2320. */
const YEAR_STARTS = []
let yearStartsError = null

function buildYearStarts() {
  let epoch = EPOCH_JDN
  let g = gregorianOf(epoch)
  for (let i = 0; i < 120; i++) {
    epoch -= daysInKhmerYear(maybeBEYearOfJdn(epoch))
    g = gregorianOf(epoch)
  }
  for (let i = 0; i < 540; i++) {
    YEAR_STARTS.push(epoch)
    epoch += daysInKhmerYear(maybeBEYear(g.year + 1, g.month))
    g = gregorianOf(epoch)
  }
}

function yearStartBefore(targetJdn) {
  let low = 0
  let high = YEAR_STARTS.length - 1
  if (targetJdn < YEAR_STARTS[0] || targetJdn >= YEAR_STARTS[high]) {
    throw new Error('Date outside the supported lunar range')
  }
  while (low < high) {
    const mid = Math.floor((low + high + 1) / 2)
    if (YEAR_STARTS[mid] <= targetJdn) {
      low = mid
    } else {
      high = mid - 1
    }
  }
  return YEAR_STARTS[low]
}

export function findLunarDate(targetJdn) {
  if (yearStartsError) throw yearStartsError
  if (!YEAR_STARTS.length) throw new Error('Lunar year table is empty')
  let epoch = yearStartBefore(targetJdn)
  let month = EPOCH_LUNAR_MONTH
  while (targetJdn - epoch > daysInKhmerMonth(month, maybeBEYearOfJdn(epoch))) {
    epoch += daysInKhmerMonth(month, maybeBEYearOfJdn(epoch))
    month = nextMonthOf(month, maybeBEYearOfJdn(epoch))
  }
  let day = targetJdn - epoch
  const totalDaysOfMonth = daysInKhmerMonth(
    month,
    maybeBEYearOfJdn(targetJdn)
  )
  if (totalDaysOfMonth <= day) {
    day %= totalDaysOfMonth
    month = nextMonthOf(month, maybeBEYearOfJdn(epoch))
  }
  return { day: day, month: month }
}

/** 1..15 and waxing or waning. */
export function khmerLunarDayOf(day) {
  return {
    count: (day % 15) + 1,
    waning: day > 14
  }
}

const newYearCache = new Map()

export function khmerNewYearMomentOf(gregorianYear) {
  const cached = newYearCache.get(gregorianYear)
  if (cached !== undefined) {
    return cached
  }
  const jsYear = gregorianYear + 544 - 1182
  const info = khmerNewYearInfoOf(jsYear)
  const numberNewYearDays = info.newYearDaySotins[0].angsar === 0 ? 4 : 3
  const epochLerngSak = jdnOf(gregorianYear, 4, 17)
  const lunar = findLunarDate(epochLerngSak)
  const lerngSak = info.lunarDateLerngSak
  const diffFromEpoch =
    (lunar.month - 4) * 30 +
    lunar.day -
    ((lerngSak.month - 4) * 30 + lerngSak.day)
  const newYearJdn =
    epochLerngSak - (diffFromEpoch + numberNewYearDays - 1)
  const d = gregorianOf(newYearJdn)
  const moment = {
    year: d.year,
    month: d.month,
    day: d.day,
    hour: info.timeOfNewYear.hour,
    minute: info.timeOfNewYear.minute,
    days: numberNewYearDays
  }
  newYearCache.set(gregorianYear, moment)
  return moment
}

/** Number of Khmer New Year holidays for a Gregorian year (3 or 4). */
export function khmerNewYearDayCount(gregorianYear) {
  return khmerNewYearMomentOf(gregorianYear).days
}

function newYearJdnOf(gregorianYear) {
  const moment = khmerNewYearMomentOf(gregorianYear)
  return jdnOf(moment.year, moment.month, moment.day)
}

function isBeforeNewYear(targetJdn, minuteOfDay, gregorianYear) {
  const moment = khmerNewYearMomentOf(gregorianYear)
  const newYearJdn = jdnOf(moment.year, moment.month, moment.day)
  return (
    targetJdn * 1440 + minuteOfDay <
    newYearJdn * 1440 + moment.hour * 60 + moment.minute
  )
}

const visakhaBocheaCache = new Map()

/** JDN of 14 waxing of Vesak. */
export function visakhaBocheaJdnOf(gregorianYear) {
  const cached = visakhaBocheaCache.get(gregorianYear)
  if (cached !== undefined) {
    return cached
  }
  let jdn = jdnOf(gregorianYear, 1, 1)
  for (let i = 0; i < 365; i++) {
    const lunar = findLunarDate(jdn)
    if (lunar.month === LunarMonths.VESAK && lunar.day === 14) {
      visakhaBocheaCache.set(gregorianYear, jdn)
      return jdn
    }
    jdn += 1
  }
  throw new Error('Cannot find Visakha Bochea day in ' + gregorianYear)
}

export function beYearOf(targetJdn, gregorianYear) {
  return targetJdn > visakhaBocheaJdnOf(gregorianYear)
    ? gregorianYear + 544
    : gregorianYear + 543
}

export function mohaSakarajYearOf(adYear) {
  return adYear - 77
}

/** End of the day is used for date-only callers, so New Year day is the new year. */
export const END_OF_DAY = 24 * 60 - 1

export function jolakSakarajYearOf(
  targetJdn,
  minuteOfDay,
  gregorianYear
) {
  return isBeforeNewYear(targetJdn, minuteOfDay, gregorianYear)
    ? gregorianYear + 543 - 1182
    : gregorianYear + 544 - 1182
}

export function animalYearOf(targetJdn, minuteOfDay, gregorianYear) {
  return isBeforeNewYear(targetJdn, minuteOfDay, gregorianYear)
    ? (gregorianYear + 543 + 4) % 12
    : (gregorianYear + 544 + 4) % 12
}

try {
  buildYearStarts()
} catch (e) {
  yearStartsError = e
}
