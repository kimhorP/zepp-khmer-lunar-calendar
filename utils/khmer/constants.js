/**
 * Khmer lunar calendar names and indexes.
 *
 * Ported from @itc-smis/chhankitek 1.0.1 (MIT, copyright Nop Phearum).
 * The animal-year list is corrected: the package ships មមីរ, the correct
 * name is មមី.
 */

/** Khmer lunar month indexes. */
export const LunarMonths = {
  MIGASIR: 0,
  POUS: 1,
  MAGHA: 2,
  PHALGUN: 3,
  CHET: 4,
  VESAK: 5,
  JESTH: 6,
  ASADHA: 7,
  SRAPON: 8,
  PHOTROBOT: 9,
  ASSUJ: 10,
  KATTIK: 11,
  PATHAMASADHA: 12,
  TUTIYASADHA: 13
}

export const lunarMonthNames = [
  'មិគសិរ',
  'បុស្ស',
  'មាឃ',
  'ផល្គុន',
  'ចេត្រ',
  'ពិសាខ',
  'ជេស្ឋ',
  'អាសាឍ',
  'ស្រាពណ៍',
  'ភទ្របទ',
  'អស្សុជ',
  'កត្តិក',
  'បឋមាសាឍ',
  'ទុតិយាសាឍ'
]

/** Index 0 = Sunday. */
export const dayOfWeekNames = [
  'អាទិត្យ',
  'ច័ន្ទ',
  'អង្គារ',
  'ពុធ',
  'ព្រហស្បតិ៍',
  'សុក្រ',
  'សៅរ៍'
]

export const animalYearNames = [
  'ជូត',
  'ឆ្លូវ',
  'ខាល',
  'ថោះ',
  'រោង',
  'ម្សាញ់',
  'មមី',
  'មមែ',
  'វក',
  'រកា',
  'ច',
  'កុរ'
]

export const eraYearNames = [
  'សំរឹទ្ធិស័ក',
  'ឯកស័ក',
  'ទោស័ក',
  'ត្រីស័ក',
  'ចត្វាស័ក',
  'បញ្ចស័ក',
  'ឆស័ក',
  'សប្តស័ក',
  'អដ្ឋស័ក',
  'នព្វស័ក'
]

export const MoonStatus = {
  WAXING: 0,
  WANING: 1
}

export const moonStatusNames = ['កើត', 'រោច']

export const khmerDigits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']

export function toKhmerNumber(value) {
  return String(value).replace(/[0-9]/g, function (d) {
    return khmerDigits[Number(d)]
  })
}
