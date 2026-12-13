/**
 * Gregorian date helpers built on the Julian Day Number.
 *
 * Ported from @itc-smis/chhankitek 1.0.1 (MIT, copyright Nop Phearum).
 */

/** Gregorian date -> Julian Day Number. Month is 1-12. */
export function jdnOf(year, month, day) {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  )
}

/** Julian Day Number -> Gregorian date. */
export function gregorianOf(jdn) {
  const a = jdn + 32044
  const b = Math.floor((4 * a + 3) / 146097)
  const c = a - Math.floor((146097 * b) / 4)
  const d = Math.floor((4 * c + 3) / 1461)
  const e = c - Math.floor((1461 * d) / 4)
  const m = Math.floor((5 * e + 2) / 153)
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: 100 * b + d - 4800 + Math.floor(m / 10)
  }
}

/** 0 = Sunday. */
export function dayOfWeekOf(jdn) {
  return (jdn + 1) % 7
}

export function isGregorianLeap(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function daysInGregorianMonth(year, month) {
  if (month === 2) {
    return isGregorianLeap(year) ? 29 : 28
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31
}
