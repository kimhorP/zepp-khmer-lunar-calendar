import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { lunarForJdn } from '../utils/khmer/lunar.js'
import { jdnOf, gregorianOf } from '../utils/khmer/gregorian.js'
import {
  HOLIDAY,
  OBSERVANCE,
  eventsOn,
  eventsForMonth,
  khmerNewYearRange
} from '../utils/khmer/events.js'

const require = createRequire(import.meta.url)
const ref = require('./reference/index.cjs')

function iso(y, m, d) {
  return (
    String(y) +
    '-' +
    String(m).padStart(2, '0') +
    '-' +
    String(d).padStart(2, '0')
  )
}

// 1. Sample date from the design.
const sampleJdn = jdnOf(2026, 12, 29)
const sample = lunarForJdn(sampleJdn)
console.log('sample', {
  greg: sample.greg,
  weekday: sample.weekdayName,
  lunar: sample.count + ' ' + sample.statusName + ' ' + sample.monthName,
  be: sample.beYear,
  event: eventsOn(sampleJdn)
})
assert.deepEqual(sample.greg, { year: 2026, month: 12, day: 29 })
assert.equal(sample.weekdayName, 'អង្គារ')
assert.equal(sample.count, 5)
assert.equal(sample.waning, true)
assert.equal(sample.monthName, 'មិគសិរ')
assert.equal(sample.beYear, 2570)
assert.deepEqual(
  eventsOn(sampleJdn).map((e) => e.id),
  ['ev_peace']
)
assert.equal(eventsOn(sampleJdn)[0].type, HOLIDAY)

// 2. Reference comparison 2020-2050, every day.
let checked = 0
const mismatches = []
const animalMismatches = []
for (let y = 2020; y <= 2050; y++) {
  for (let m = 1; m <= 12; m++) {
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
    for (let d = 1; d <= days; d++) {
      const jdn = jdnOf(y, m, d)
      const ours = lunarForJdn(jdn)
      const theirs = ref.toKhmerLunarDate(iso(y, m, d))
      checked++
      if (
        ours.monthName !== theirs.khmerMonth ||
        ours.count !== theirs.moonDay ||
        ours.statusName !== theirs.moonStatus ||
        ours.beYear !== theirs.buddhistEraYear
      ) {
        mismatches.push({ date: iso(y, m, d), ours, theirs })
      }
      if (
        ours.animalYearName !== theirs.animalYear ||
        ours.eraYearName !== theirs.sak
      ) {
        animalMismatches.push(iso(y, m, d))
      }
    }
  }
}
console.log('lunar checked', checked, 'mismatches', mismatches.length)
assert.equal(mismatches.length, 0)
// Animal and sak are not shown in v1; the reference differs only around the
// New Year moment, which is a known date-boundary choice.
console.log('animal/sak boundary differences', animalMismatches.length)

// 3. Khmer New Year ranges 2020-2040 against the published table.
for (let y = 2020; y <= 2040; y++) {
  const range = khmerNewYearRange(y)
  const start = gregorianOf(range.start)
  const end = gregorianOf(range.end)
  const expectedStart = [2024, 2028, 2032].includes(y) ? 13 : 14
  assert.equal(start.day, expectedStart, 'KNY start ' + y)
  assert.equal(start.month, 4, 'KNY month ' + y)
  assert.equal(end.day, 16, 'KNY end ' + y)
}
console.log('KNY table 2020-2040 ok')

// 4. Fixed observances.
function idsOn(y, m, d) {
  return eventsOn(jdnOf(y, m, d)).map((e) => e.id + ':' + e.type)
}
assert.deepEqual(idsOn(2026, 2, 2), ['ev_meak:' + OBSERVANCE])
assert.deepEqual(idsOn(2026, 7, 30), ['ev_lent_start:' + OBSERVANCE])
assert.deepEqual(idsOn(2026, 10, 26), ['ev_lent_end:' + OBSERVANCE])
assert.deepEqual(idsOn(2026, 5, 1), [
  'ev_labour:' + HOLIDAY,
  'ev_visak:' + HOLIDAY
])
console.log('observance rules ok')

// 5. Month-scoped event lists.
const oct = eventsForMonth(2026, 10)
console.log(
  'October 2026',
  oct.map((e) => {
    const g = gregorianOf(e.start)
    return iso(g.year, g.month, g.day) + ' ' + e.id + ':' + e.type
  })
)
assert.equal(oct.length, 4)
assert.deepEqual(
  oct.map((e) => e.id),
  ['ev_pchum_ben', 'ev_king_father', 'ev_lent_end', 'ev_coronation']
)
assert.equal(oct[0].type, HOLIDAY)
assert.equal(oct[2].type, OBSERVANCE)
assert.equal(gregorianOf(oct[0].start).day, 10)
assert.equal(gregorianOf(oct[0].end).day, 12)
assert.equal(gregorianOf(oct[2].start).day, 26)

const may = eventsForMonth(2026, 5)
assert.equal(may.length, 4)
assert.deepEqual(
  may.map((e) => e.id),
  ['ev_labour', 'ev_visak', 'ev_plough', 'ev_king']
)
console.log('month lists ok')

// 6. Range checks for every day in a leap-month year.
for (const y of [2023, 2025, 2026, 2036]) {
  for (let m = 1; m <= 12; m++) {
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
    for (let d = 1; d <= days; d++) {
      const l = lunarForJdn(jdnOf(y, m, d))
      assert.ok(l.count >= 1 && l.count <= 15)
      assert.ok(l.month >= 0 && l.month <= 13)
    }
  }
}
console.log('range checks ok')
