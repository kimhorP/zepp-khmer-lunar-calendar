# Handover

Last updated: 2026-12-13

The Khmer lunar calendar app is implemented and packaged. It has not been installed on a physical watch yet, so gestures, rounded-corner clipping, and Khmer legibility at watch size are still unverified.

## Where things stand

- `mock/ui-mock.html` is the v0.2 design mock. The month screen has since moved to a full-height grid with no selected-day strip. Older experiments remain as `mock/ui-mock-v0.3-treat.html` and `mock/ui-mock-v0.4-editorial.html`.
- The app is a two-screen Zepp OS Mini Program: month grid and month events.
- `zeus build` succeeds, and `zeus prune --ip` leaves a 1.1 MB package in `dist/`.
- `npm test` passes: the lunar conversion matches `khmer-chhankitek-calendar` for every day from 2020 to 2050, and the holiday and observance rules are covered.
- A headless Node harness exercises both pages, date taps, in-place month changes, routing, and asset keys. It lives in `/tmp/khmer-harness` and is not part of the repo.
- No simulator was available. `zeus status` reports no login and no simulator connection.

## App structure

- `app.js`: sets `globalData.cursorJdn` to today on launch.
- `app.json`: app ID 20001 and vender `zepp` are placeholders for local builds.
- `page/month/index.page.js`: one CANVAS widget, full-screen month grid, swipe and tap gestures, in-place month changes.
- `page/events/index.page.js`: month-scoped holiday and observance list.
- `utils/khmer/`: the ported calendar, events, formatting, layout, UI helpers, and generated manifest.
- `assets/default.s/khmer/`: 69 Khmer PNGs, including one weekday strip and one precept dot.
- `assets/default.s/icon.png`: app icon required by this Zeus version.
- `scripts/build-assets.py`: renders the PNG vocabulary and writes `utils/khmer/manifest.js`.
- `scripts/vocabulary.json`: every Khmer string and event name.
- `scripts/fonts/`: Suwannaphum Regular and Bold, plus the OFL license.
- `tests/lunar.test.mjs`: calendar and event tests, with a vendored reference build in `tests/reference/`.

## Behaviour locked in v1

- Month page opens on today's month.
- Red Gregorian number: government public holiday.
- Blue Gregorian number: fixed Khmer observance.
- Green dot: precept day. It can sit alongside a blue observance number.
- Tap any date cell: opens the month events screen for that date's month, with the matching event row marked in gold.
- No day selection state and no bottom strip. The grid uses the full height below the header.
- The system status bar is hidden on both screens, so the header is visible at the top.
- `TODAY` pill appears only when the displayed month is not the current month.
- Month changes update the existing grid in place instead of replacing the page.
- Month events lists public holidays and observances in the displayed month. Consecutive days of one event merge into a range.
- Rows return to the month at that date.
- Swipes: up next month, down previous month, left month events, right exit. Chevrons, the month title, and the back chevron are tap fallbacks.

## Data rules

- Public holidays: 11 fixed dates plus Khmer New Year, Visak Bochea, Royal Ploughing, Pchum Ben, and Water Festival.
- Khmer New Year follows the published table for 2020 to 2040, with 14 to 16 April outside that range.
- Fixed observances: Meak Bochea, start of Buddhist Lent, end of Buddhist Lent.
- Precept days: 8 waxing, 15 waxing, 8 waning, last day of the lunar month.
- No user-created events, no animal year, sak, or BE line in v1.

## Build

```bash
python3 scripts/build-assets.py
zeus build
zeus prune --ip
```

The icon path is unusual in Zeus 1.9.3: `app.json` says `icon.png`, but the CLI resolves it under the target asset folder, so the file must be at `assets/default.s/icon.png`. The build script writes it there from the root `icon.png`.

## Remaining work

1. Install the package on the Bip 6. The Open Platform login or a real app ID and vender will be needed for `zeus preview`.
2. Test all four swipes and the tap fallbacks on hardware. The grid uses one CLICK_DOWN, MOVE, and CLICK_UP handler, and may miss a swipe that leaves the grid.
3. Check whether the rounded corners clip the header now that the status bar is hidden. The 6-row grid is the tightest case.
4. Check the month-cell lunar label at physical size. It is now about 15 design px, up from 8.3, but still unverified on hardware. The day number is 22 px.
5. Verify the Buddhist Lent rules, especially the start in leap-month years.
6. Profile the month page on hardware. It is one CANVAS widget with about 71 draw operations per render, computes a lunar date for every day, and redraws in place on month changes.
7. Replace app ID 20001 and vender `zepp` before publishing.
8. Decide whether Khmer image text needs an accessible or large-text mode. Images cannot scale with system text size or be read by a screen reader.

## Environment

- Node v24.19.0, npm 12.0.2
- Zeus CLI 1.9.3
- Python 3.12.3, Pillow 10.2.0 with Raqm
- Suwannaphum in `scripts/fonts/` and `assets/Suwannaphum.zip`
- Git branch `main`, user `phoeurnkimhor`

## Attribution

- `@itc-smis/chhankitek`, MIT, copyright Nop Phearum.
- `khmer-chhankitek-calendar`, MIT, copyright Choch Kimhour.
- Suwannaphum, SIL Open Font License.

Reference site: https://khmer-lunar-calendar.com/
