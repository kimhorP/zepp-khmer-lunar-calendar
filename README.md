<div align="center">
  <img src="public/logo.svg" alt="Khmer Calendar" width="112">
  <h1>Khmer Calendar</h1>
  <p><strong>The Khmer lunar month, on your wrist.</strong></p>
  <p>An unofficial two-screen Khmer lunar calendar for the Amazfit Bip 6. Every day carries its Khmer lunar label, with public holidays, fixed observances, and precept days at a glance.</p>
  <p>
    <img src="https://img.shields.io/badge/Zepp%20OS-3.0%2B-201A18?style=flat-square" alt="Zepp OS 3.0+">
    <img src="https://img.shields.io/badge/target-Bip%206-07100C?style=flat-square" alt="Target: Amazfit Bip 6">
    <img src="https://img.shields.io/badge/status-v1%20%C2%B7%20watch%20testing%20pending-8A8A8A?style=flat-square" alt="Status: v1, watch testing pending">
    <img src="https://img.shields.io/badge/Khmer-lunar-57B48C?style=flat-square" alt="Khmer lunar calendar">
  </p>
  <p>
    <a href="#why">Why</a> ·
    <a href="#features">Features</a> ·
    <a href="#how-it-works">How it works</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="#stack">Stack</a>
  </p>
</div>

---

## Why

The Khmer lunar date is the date that festivals, precept days, and family observances follow, but a Gregorian calendar on the wrist does not show it. Opening a website or a phone app for every date is slow, and the lunar label is easy to lose in a row of numbers.

Khmer Calendar puts the Gregorian month, the Khmer lunar label for every day, public holidays, fixed observances, and precept days in one watch view. A second screen lists the month's holidays and observances.

## Features

- **Month grid with a lunar label in every cell.** The Gregorian day sits above the Khmer lunar label.
- **Public holidays in red, fixed observances in blue.** The colour sits on the Gregorian number.
- **Precept days as green dots.** A day can be both an observance and a precept day.
- **Month events screen.** Every public holiday and fixed observance in the displayed month. Consecutive days of one festival merge into one row, so Pchum Ben is one entry.
- **Tap a date for its month's events.** Any date cell opens the events screen for that month, and the row containing that date is marked in gold. There is no day selection state.
- **Swipe and tap.** Swipe up or down for months, left for events, right to exit. The month title and chevrons are tap fallbacks when the OS takes a swipe.
- **Full-screen layout.** The system status bar is hidden so the month header sits at the top of the screen.
- **Pre-rendered Khmer.** Every Khmer string is rendered with Suwannaphum at build time and shipped as a PNG, because Zepp OS cannot shape Khmer on the watch.
- **Offline and local.** The watch app makes no network requests. The calendar and its labels are bundled with the app.

### Calendar data

- Public holidays: the Cambodian government list.
- Fixed observances: Meak Bochea, start of Buddhist Lent, end of Buddhist Lent.
- Precept days: 8 waxing, 15 waxing, 8 waning, last day of the lunar month.
- The lunar conversion is a port of `@itc-smis/chhankitek`, checked against `khmer-chhankitek-calendar` for every day from 2020 to 2050.
- No user-created events in v1.

## How it works

1. The app opens on today's month.
2. The Chhankitek conversion turns each Gregorian date in the month into a Khmer lunar date.
3. The build script pre-renders every Khmer string with Suwannaphum and ships the PNGs with the app.
4. The month page places the Gregorian number and the lunar label in each cell, then marks holidays, observances, and precept days.
5. Swipe up or down to change months in place. Swipe left for the month events.
6. Tap any date cell to open the events for that month. In the events screen, tap a row to return to that date.

```mermaid
flowchart LR
  A[Gregorian month] --> B[Chhankitek conversion]
  B --> C[Lunar label per day]
  C --> D[Build-time Khmer PNGs]
  D --> E[Watch asset bundle]
  B --> F[Holidays and observances]
  F --> E
  E --> G[Month screen]
  G --> H[Month events screen]
```

## Scope

| In | Out |
|---|---|
| A month grid with the Khmer lunar label in every cell | User-created events |
| Public holidays, fixed observances, and precept days | Khmer shaping on the watch |
| A month events screen with merged festival ranges | Animal year, sak, or BE line |
| Swipe and tap navigation, with tap fallbacks | Notifications or background sync |
| Pre-rendered Khmer assets and an offline app | Dynamic asset downloads |
| The published Cambodian calendar | Editing the calendar in the app |

## Quick start

Requires Node.js 14 or later, Python 3 with Pillow and Raqm, the Zeus CLI, and an Open Platform account for a real watch.

```bash
npm install
python3 scripts/build-assets.py
zeus dev        # simulator, rebuilds on save
zeus preview    # QR code for a real watch
zeus build      # installer package in dist/
zeus prune --ip # pruned package
```

The asset build must run before `zeus build`; it writes the 69 Khmer PNGs and the app icon. `zeus dev` needs the Zepp OS Simulator, a separate desktop app. `zeus preview` installs on a real watch in Developer Mode and needs a real app ID and vender; the repository uses placeholders for local builds.

## Stack

- Zepp OS Mini Program, API_LEVEL 3.0 minimum, square 390 x 450 target.
- Pages: `page/month/index.page.js` and `page/events/index.page.js`.
- Khmer assets: Python 3, Pillow with Raqm, Suwannaphum Regular and Bold.
- Lunar conversion: a port of `@itc-smis/chhankitek`, checked against `khmer-chhankitek-calendar`.
- Latin UI: the watch system font.
- Tests: Node, `npm test`.
- Target: Amazfit Bip 6 first.

## Project structure

```text
app.js                  app entry, opens on today
app.json                pages, targets, placeholder app ID
page/month/             month canvas, header, gestures
page/events/            month events list
utils/khmer/            calendar, events, formatting, layout, manifest
scripts/build-assets.py pre-renders the Khmer PNGs and the icon
scripts/vocabulary.json every Khmer string and event name
scripts/fonts/          Suwannaphum Regular and Bold
assets/default.s/khmer/ 69 pre-rendered Khmer PNGs
assets/default.s/icon.png generated app icon
public/logo.svg         app icon, used by this README
tests/lunar.test.mjs    calendar and event tests
mock/ui-mock.html       v0.2 UI mock, before the full-height grid
```

## Compatibility and limits

- Target: Amazfit Bip 6, API_LEVEL 3.0 minimum. Other 390-wide Zepp OS devices are untested.
- No simulator or physical watch test has been run yet. Gestures, rounded-corner clipping, and cell-label legibility are unverified.
- Khmer text is an image, so it does not scale with system text size and is not exposed to a screen reader.
- The fixed observance rules, especially the start of Buddhist Lent in leap-month years, need an authoritative check.
- The month page draws on one CANVAS widget, about 71 draw operations per month; frame time is not profiled.
- `appId` 20001 and `vender` `zepp` are placeholders for local builds. Replace them before publishing.
- The pruned package is about 1.1 MB.

## Status

v1 built and packaged. The app has not been installed on a physical watch yet. The next step is to install the build on the Bip 6, test the four swipes and the tap fallbacks, check the Khmer labels at watch size, then replace the placeholder app ID and vender before publishing.

## Related

- [Khmer lunar calendar reference](https://khmer-lunar-calendar.com/)
- [Zepp KHQR](https://github.com/kimhorP/zepp-khqr): a sibling watch app that follows the same build-time Khmer technique.

## Credits

- `@itc-smis/chhankitek`, MIT, copyright Nop Phearum. Lunar conversion.
- `khmer-chhankitek-calendar`, MIT, copyright Choch Kimhour. Validation reference, holiday names, and dates.
- Suwannaphum, SIL Open Font License.

## Disclaimer

Khmer Calendar is an independent, unofficial project. It is not affiliated with, endorsed by, or sponsored by Zepp Health, Amazfit, or any of their subsidiaries. Zepp, Amazfit, and related marks are trademarks of their respective owners.

Built with Zepp OS and the Zeus CLI.
