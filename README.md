# ACT Practice Simulator

> **Unofficial.** This is an independent study tool. It is not affiliated with, endorsed by, or sponsored by ACT
> Education Corp. "ACT" is a trademark of ACT Education Corp. and is used here only to describe the test this app
> helps you practice for. Every question is original; none are official ACT questions.

An offline desktop app for practicing in an interface modeled on ACT's computer-based test. The testing screens,
tools, colors, and spacing were measured from ACT's official digital practice test. That practice test runs in the
same test driver that ACT Gateway links to. All questions are original. Scores are unofficial estimates.

## Install and launch

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/squid676/act-practice-simulator.git
```

```bash
cd act-practice-simulator
```

```bash
npm install
```

To run the desktop app (builds the app, then opens it in Electron):

```bash
npm run app
```

To run it in a browser instead, open the printed address (usually http://localhost:5173):

```bash
npm run dev
```

To create a standalone macOS app in `release/` (Mac only; needs about 300 MB of free disk space):

```bash
npm run package:mac
```

Tests:

```bash
npm test
```

Your data is saved automatically. The desktop app uses a data file plus a backup copy. The browser version uses local
storage. **Your Data → Export Backup** saves everything to a JSON file.

## What's inside

**Dashboard.** Built on the layout of the reachable ACT Gateway screens (*My Online Tests*, profile, device check):

- **Official-Format Simulation:** a full sitting in ACT's order (English → Mathematics → 10-minute break → Reading
  → Science → 5-minute break → Writing), with official timing. Science and Writing are optional. You can't go back to
  a section once it ends. Results appear only after the whole sitting.
- **Targeted Preparation:**
  - Single sections with official timing, untimed, or half-length. Half-length is labeled as not an official format.
  - Topic practice by ACT reporting category or skill, drawn from every bundled form, at official pace or untimed.
  - A link to ACT's free official practice tests.
- **About this test:** each form's authenticity statement, coverage against the official blueprint, sources, and what
  could not be verified.

**Test driver.** Laid out like ACT's official digital practice test, with every control in ACT's Gateway Quick Tool
Guide:

- Header: ACT wordmark, Tools and Contrast menus, Help Screen, Calculator (Mathematics only), Highlighter, Clear
  Highlights, Answered count, Total Time Left with a hide button, and End Test (ends the current section).
- Information and Instructions pages, with ACT's directions for each section. Item panel with an `N of M` item
  counter, Flag, and Prev/Next. Index pane listing Help Screen, Information, Instructions, and each question, marked
  Answered or Flagged. The End Test confirmation dialog.
- Tools menu: Answer Eliminator and Answer Masking (both can be on at once), Line Reader, Magnifier (a movable 2×
  window). Figure Zoom, and page zoom with Ctrl/Cmd + / − / 0.
- Contrast themes: the ten schemes found in the practice driver.
- Timer: 1-second updates, a 5-minute warning, and auto-submit at zero. Targeted practice adds a 1-minute reminder.
- Breaks: 10 minutes after Mathematics and 5 minutes before Writing, with ACT's break rules on screen. None between
  Reading and Science.
- Session recovery: if the app closes mid-section, the session resumes where it stopped.

**Forms.**

- Practice Test 1 is complete: all five sections.
- Practice Test 2 has Mathematics, Reading, and Writing.

Both are built to the enhanced ACT blueprint (see `docs/ACT_FORMAT_SOURCES.md`), including field-test positions.

**Results.**

- Estimated 1–36 scale scores. On complete forms, field-test items are left out of the estimate, as ACT's practice
  scoring does.
- Composite and STEM.
- Reporting categories and skills.
- Answer-by-answer review with explanations. Explanations are shown only after testing.

## Limitations

| Limitation | Why | What the simulator does instead |
|---|---|---|
| The live test-day screens in ACT Gateway were not inspected | They open only on test day. Before then, Gateway shows only *My Online Tests*, *Registration Details*, and *Device Check*. | The testing screens come from ACT's official digital practice test, which runs in the same test driver |
| No sign-in to ACT Gateway was automated | Entering MyACT passwords is off-limits for this assistant. A local copy also has no use for your ACT credentials. | A local student profile (name and test date) only |
| Desmos is not included | It is third-party online software that needs a license key and a network connection | An original offline graphing calculator in the same window layout |
| ACT's logo artwork and source code were not copied | You asked for your own implementation | A wordmark drawn with system fonts. All interface code is original. |
| Official ACT questions are not bundled | ACT's practice tests are copyrighted | Original questions written to the published blueprint, plus a link to ACT's free practice page |
| Some timings are not published by ACT | See `docs/ACT_FORMAT_SOURCES.md` | Labeled as unverified wherever they apply |

## Project layout

- `src/driver/`: the test driver (header, item view, tools, Index, calculator)
- `src/screens/`: dashboard, results, review, device check
- `src/content/`: forms, directions, and the official format values (`official.ts`)
- `src/lib/`: session engine, timing, scoring, storage
- `electron/`: desktop shell
- `docs/DESIGN_SPEC.md`: interface measurements
- `docs/ACT_FORMAT_SOURCES.md`: format sources and unverified items
