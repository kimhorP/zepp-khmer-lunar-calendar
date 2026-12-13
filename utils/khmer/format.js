/** Latin date formatting for the watch UI. */

import { gregorianOf } from './gregorian.js'

const MONTHS = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER'
]

const MONTHS_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC'
]

export function monthTitle(year, month) {
  return MONTHS[month - 1] + ' ' + year
}

export function shortDate(jdn) {
  const g = gregorianOf(jdn)
  return g.day + ' ' + MONTHS_SHORT[g.month - 1]
}

export function eventDate(startJdn, endJdn) {
  const start = gregorianOf(startJdn)
  const end = gregorianOf(endJdn)
  if (
    start.year === end.year &&
    start.month === end.month &&
    start.day === end.day
  ) {
    return shortDate(startJdn)
  }
  if (start.year === end.year && start.month === end.month) {
    return start.day + '-' + end.day + ' ' + MONTHS_SHORT[start.month - 1]
  }
  return shortDate(startJdn) + ' - ' + shortDate(endJdn)
}
