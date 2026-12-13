/**
 * Soriyatra Lerng Sak: solar arithmetic behind the Khmer New Year date.
 *
 * Ported from @itc-smis/chhankitek 1.0.1 (MIT, copyright Nop Phearum).
 */

import { LunarMonths } from './constants.js'

const LIBDA_PER_REASEY = 30 * 60

export function yearInfoOf(jsYear) {
  const h = 292207 * jsYear + 373
  const harkun = Math.floor(h / 800) + 1
  const kromathopol = 800 - (h % 800)
  const a = 11 * harkun + 650
  return {
    harkun: harkun,
    kromathopol: kromathopol,
    avaman: a % 692,
    bodithey: (harkun + Math.floor(a / 692)) % 30
  }
}

export function has366Days(jsYear) {
  return yearInfoOf(jsYear).kromathopol <= 207
}

export function isAthikameas(jsYear) {
  const year = yearInfoOf(jsYear)
  const next = yearInfoOf(jsYear + 1)
  return (
    !(year.bodithey === 25 && next.bodithey === 5) &&
    (year.bodithey > 24 ||
      year.bodithey < 6 ||
      (year.bodithey === 24 && next.bodithey === 6))
  )
}

export function isChantreathimeas(jsYear) {
  const year = yearInfoOf(jsYear)
  const next = yearInfoOf(jsYear + 1)
  const previous = yearInfoOf(jsYear - 1)
  const is366 = has366Days(jsYear)
  return (
    (is366 && year.avaman < 127) ||
    (!(year.avaman === 137 && next.avaman === 0) &&
      ((!is366 && year.avaman < 138) ||
        (previous.avaman === 137 && year.avaman === 0)))
  )
}

export function jesthHas30(jsYear) {
  const athikameas = isAthikameas(jsYear)
  const chantreathimeas = isChantreathimeas(jsYear)
  if (athikameas && chantreathimeas) {
    return false
  }
  if (
    !chantreathimeas &&
    isAthikameas(jsYear - 1) &&
    isChantreathimeas(jsYear - 1)
  ) {
    return true
  }
  return chantreathimeas
}

export function lunarDateLerngSakOf(jsYear) {
  let bodithey = yearInfoOf(jsYear).bodithey
  if (isAthikameas(jsYear - 1) && isChantreathimeas(jsYear - 1)) {
    bodithey = (bodithey + 1) % 30
  }
  return {
    day: bodithey >= 6 ? bodithey - 1 : bodithey,
    month:
      bodithey >= 6 ? LunarMonths.CHET : LunarMonths.VESAK
  }
}

function sunAverageAsLibda(sotin, previousYear) {
  const r2 = 800 * sotin + previousYear.kromathopol
  const reasey = Math.floor(r2 / 24350)
  const r3 = r2 % 24350
  const angsar = Math.floor(r3 / 811)
  const r4 = r3 % 811
  const libda = Math.floor(r4 / 14) - 3
  return LIBDA_PER_REASEY * reasey + 60 * angsar + libda
}

function leftOverOf(sunAverage) {
  const s1 = 2 * LIBDA_PER_REASEY + 20 * 60
  let leftOver = sunAverage - s1
  if (sunAverage < s1) {
    leftOver += 12 * LIBDA_PER_REASEY
  }
  return leftOver
}

function lastLeftOverOf(kaen, leftOver) {
  let rs
  if (kaen <= 2) {
    rs = leftOver
  } else if (kaen <= 5) {
    rs = 6 * LIBDA_PER_REASEY - leftOver
  } else if (kaen <= 8) {
    rs = leftOver - 6 * LIBDA_PER_REASEY
  } else {
    rs = 11 * LIBDA_PER_REASEY + 29 * 60 + 60 - leftOver
  }
  return {
    reasey: Math.floor(rs / LIBDA_PER_REASEY),
    angsar: Math.floor((rs % LIBDA_PER_REASEY) / 60),
    libda: rs % 60
  }
}

function pholOf(khan, pouichalip) {
  const multiplicities = [35, 32, 27, 22, 13, 5]
  const chhayas = [0, 35, 67, 94, 116, 129]
  const multiplicity = khan <= 5 ? multiplicities[khan] : 0
  const chhaya = khan <= 5 ? chhayas[khan] : 134
  const q = Math.floor((pouichalip * multiplicity) / 900)
  return {
    angsar: Math.floor((q + chhaya) / 60),
    libda: (q + chhaya) % 60
  }
}

function sunInaugurationAsLibda(sotin, previousYear) {
  const sunAverage = sunAverageAsLibda(sotin, previousYear)
  const leftOver = leftOverOf(sunAverage)
  const kaen = Math.floor(leftOver / LIBDA_PER_REASEY)
  const last = lastLeftOverOf(kaen, leftOver)
  let khan
  let pouichalip
  if (last.angsar >= 15) {
    khan = 2 * last.reasey + 1
    pouichalip = 60 * (last.angsar - 15) + last.libda
  } else {
    khan = 2 * last.reasey
    pouichalip = 60 * last.angsar + last.libda
  }
  const phol = pholOf(khan, pouichalip)
  const pholAsLibda = 60 * phol.angsar + phol.libda
  return kaen <= 5 ? sunAverage - pholAsLibda : sunAverage + pholAsLibda
}

export function newYearDaySotinsOf(jsYear) {
  const previousYear = yearInfoOf(jsYear - 1)
  const sotins = has366Days(jsYear - 1)
    ? [363, 364, 365, 366]
    : [362, 363, 364, 365]
  return sotins.map(function (sotin) {
    const inauguration = sunInaugurationAsLibda(sotin, previousYear)
    return {
      sotin: sotin,
      reasey: Math.floor(inauguration / LIBDA_PER_REASEY),
      angsar: Math.floor((inauguration % LIBDA_PER_REASEY) / 60),
      libda: inauguration % 60
    }
  })
}

export function timeOfNewYearOf(sotins) {
  let newYearSotin = null
  for (let i = 0; i < sotins.length; i++) {
    if (sotins[i].angsar === 0) {
      newYearSotin = sotins[i]
      break
    }
  }
  if (!newYearSotin) {
    throw new Error('No sotin with angsar = 0')
  }
  const minutes = 24 * 60 - newYearSotin.libda * 24
  return {
    hour: Math.floor(minutes / 60),
    minute: minutes % 60
  }
}

export function khmerNewYearInfoOf(jsYear) {
  const info = yearInfoOf(jsYear)
  const sotins = newYearDaySotinsOf(jsYear)
  return {
    jsYear: jsYear,
    harkun: info.harkun,
    kromathopol: info.kromathopol,
    avaman: info.avaman,
    bodithey: info.bodithey,
    has366Days: has366Days(jsYear),
    isAthikameas: isAthikameas(jsYear),
    isChantreathimeas: isChantreathimeas(jsYear),
    jesthHas30: jesthHas30(jsYear),
    dayLerngSak: (info.harkun - 2) % 7,
    lunarDateLerngSak: lunarDateLerngSakOf(jsYear),
    newYearDaySotins: sotins,
    timeOfNewYear: timeOfNewYearOf(sotins)
  }
}
