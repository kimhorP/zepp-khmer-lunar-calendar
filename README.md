# Zepp Khmer Lunar Calendar

A Khmer lunar calendar for Amazfit watches on Zepp OS, showing today's Khmer lunar date next to the Gregorian one, with Khmer text pre-rendered as images because the platform can't shape the script.

**Status:** concept, not built yet. This README is a first pass and will be revised.

## The problem

Cambodian Amazfit users have no Khmer lunar date on the wrist, and the standard calendar apps don't show Gregorian and lunar dates side by side. The platform makes it harder: Zepp OS renders text through a simple text widget without a complex-script shaping engine (no HarfBuzz equivalent). Khmer depends on shaping: subscript consonants, stacked vowels, repositioned signs. Without shaping, on-device Khmer strings render as broken or disconnected glyphs, if at all.

The way around it: the app's Khmer vocabulary is small and fixed (weekday names, lunar month names, numerals, a dozen observance labels). Pre-render each string once, correctly shaped, at build time and ship PNGs instead of text.

## How it works

1. **Compute.** Convert the watch's Gregorian date to the Khmer lunar date (day, month, leap month/day) with an offline algorithm or table.
2. **Select assets.** Every Khmer string the UI can show is a known, finite set.
3. **Pre-render.** A build script shapes and renders each string once, with a Khmer font, to a PNG or sprite atlas.
4. **Display.** The watch app composes images over a layout; no Khmer is rendered on-device.
5. **Mark observances.** Highlight days like Meak Bochea, Visak Bochea, and Pchum Ben from a small table.

```mermaid
flowchart LR
  A[Gregorian date] --> B[Lunar conversion]
  B --> C[Pick pre-rendered Khmer assets]
  C --> D[Compose layout]
  D --> E[Watch screen]
  F[Build script + Khmer font] -- renders PNGs --> C
```

## Scope

**In**
- One Mini Program (or watchface; see open questions) showing the current Khmer lunar date.
- Gregorian → Khmer lunar conversion over a bounded year range.
- Build pipeline that shapes and renders the fixed Khmer vocabulary to images.
- Major Buddhist observance days from a table.

**Out (for now)**
- Arbitrary Khmer text on-device (input, user notes, translated content).
- A full almanac or astrology features.
- A companion phone app.
- Dates outside the covered range.

## Planned stack

- Zepp OS Mini Program in JavaScript with Zeus CLI (see the `zepp-os` skill for conventions).
- Asset generator: Python with a shaping-capable renderer (Pillow + Raqm, or Pango) and Noto Sans Khmer.
- Lunar conversion: port or reference an existing Khmer lunar algorithm and validate against published calendars. **Assumption:** algorithm source is still to be chosen.

## Open questions

- Mini Program or watchface, or both?
- Which watch targets (GTR/GTS, Balance, Active, …), and do the layouts scale across screens?
- Khmer numerals (០១២៣៤៥៦៧៨៩) as images, or Arabic numerals for compactness? Khmer digits are simple glyphs and might render as text; test them before rendering them as images.
- Which observances to include, and how should they be marked?
- Leap month and leap day handling: which algorithm, and how is accuracy verified?
- Asset budget: package size limits and PNG-per-string vs. one sprite atlas.
- Dynamic strings (year numbers, countdowns): render a numeral strip and compose digits, or avoid dynamic text entirely?

## Notes

- Name: `zepp-khmer-lunar-calendar` (chosen by the user: English fallback, not the Khmer-first default).
- Core risk: Khmer rendering. First spike: render one shaped string (e.g., ពិសាខ) to a PNG, show it on a real watch, and check legibility at watch size.
- Whether Zepp OS supports custom fonts or has any shaping at all needs verification on-device; the image pipeline is the fallback that doesn't depend on it.
