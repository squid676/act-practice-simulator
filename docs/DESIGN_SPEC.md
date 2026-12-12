# Interface Design Specification

Observed on 2026-12-04 from:

1. **ACT Gateway v1.0.84** (macOS, Electron, bundle `org.act.gateway`), signed in by the student.
   Accessible screens: Sign-in, *My Online Tests*, profile menu, *Registration Details*, *Run Device Check*.
   The live exam is **not** reachable before test day and was not opened.
2. **ACT's official digital practice tests**. ACT Gateway's *Registration Details* page has a
   "Take a Practice Test → Go to Practice Tests" link. It points to act.org's free practice page, whose
   digital tests run in the PSI "Universal Test Driver" (`na-nirvana.apec.psiexams.com`, `theme=custom/act`).
   These sections were inspected: Reading (untimed), Math (untimed and timed), English, Science, and Writing.

No live or protected exam content was accessed. No practice content was copied: every passage and question
in the simulator is original.

---

## 1. Global shell (the test driver)

| Element | Observed value |
|---|---|
| Viewport used | 1470 × 779 CSS px (window 1470 × 826) |
| Font | `Calibri, Arial, sans-serif`, 16px / 24px, color `#212529` |
| Page background | `#E9ECEF` |
| **Header** | 56px tall, background `#1C3245`, text `#E9ECEF`, padding 0 10px |
| Header left | Logo wordmark, white, about 150 × 40px |
| Header center | `TOOLS ▾` and `CONTRAST ▾` buttons: 16px/700, uppercase, letter-spacing 0.8px, padding 6px 12px, radius 4px, with an icon on the left |
| Header right | `ANSWERED` (label `#C9CFD4`, uppercase) + `0 of 36` (`#E9ECEF`). In timed mode this is followed by `TOTAL TIME LEFT 00:49:58` and an eye-slash toggle that shows `-- : -- : --` when hidden. Then `■ END TEST` at 14px/700, uppercase, letter-spacing 0.7px |
| **Item panel** | White `section`, starting at x=10, y=66, filling to the side rail, box-shadow `0 0 10px rgba(0,0,0,.15)`, no radius |
| Item panel header | Left: landmark text (`Information`, `Instructions`, `Item 4`) at 16px, color `#4A4F54`. Right: `⚑ FLAG` at 14px/700, `#4A4F54`, turning red `#932F1F` when toggled. Bottom border 1px `#DEE2E6`; header about 54px tall |
| Item panel footer | Bottom-right `‹ PREV` (`#6E757C`) and `NEXT ›` (`#4A4F54`): 16px/700, letter-spacing 0.8px, 38px tall. Hover shows a dark fill `#4A4F54` with white text. Top border 1px `#DEE2E6` |
| **Side rail** | 115px wide, page background, at the far right. `☰ INDEX` button at top (10.24px/700, `#6E757C`). When active it shows background `#323639` and white text. Bottom: green signal-bars icon + `CONNECTED` (10.8px/700) |

### Contrast menu
Default Color Contrast (✓ by default) · High Color Contrast · High Color Contrast Inverted · Low Color Contrast ·
*COLOR BLINDNESS CONTRASTS:* Black on Cream · Black on Light Blue · Black on Magenta · White on Black ·
Light Yellow on Royal Blue · Gray on Green. Each entry is drawn as a swatch in its own colors.

### Tools menu
Observed in the practice driver:
- Directions pages: Highlighter, Line Reader, Magnifier
- Reading, English, and Science items: Answer Eliminator, Answer Masking, Highlighter, Line Reader, Magnifier
- Math items: the same list plus **Desmos Graphing Calculator** (Math is the only section with a calculator)
- Active tools show a ✓ in the menu

The simulator follows ACT's **Gateway Quick Tool Guide** (May 2025) instead, because that is the test-day screen.
The Tools menu holds Answer Eliminator and Answer Masking (question pages only), Line Reader, and Magnifier.
Help Screen, Calculator (Math question pages only), Highlighter, and Clear Highlights are separate header buttons
between Contrast and the Answered count. Highlighter is a toggle: while it's on, selecting text highlights it.
Clear Highlights removes the current screen's highlights and is disabled when there are none. Below 1520px wide
the buttons drop their leading icons, and below 1300px the labels shrink to 12px, so the header stays on one line
down to 1280px with all six buttons (Math).

### Other test-day controls (Quick Tool Guide)
- **Item counter** in the item panel header, left of Flag: `N of M`, counting the Information and Instructions pages.
- **Flag** uses a bookmark icon; flagged questions show a bookmark and a `Flagged` badge in the Index.
- **Help Screen** replaces the item panel with a list of every control. Prev is disabled there; Next closes it.
  It is also the first Index entry.
- **Zoom:** Ctrl/Cmd + and − step through 67%–200%; Ctrl/Cmd 0 resets.
- Index entries read Help Screen, Information, Instructions, and Question 1 … Question N (the practice driver says
  `Item N`). The panel landmark also reads `Question N`.

| Tool | Behavior (re-measured 2026-12-05) |
|---|---|
| Answer Eliminator | Adds a `?` help button above the choices and a 26 × 26 dark (`#4A4F54`, radius 4) ✕ button at the right edge of each choice row. An eliminated choice turns gray, gets two diagonal lines drawn across its whole letter-and-text area, its radio fades, and its ✕ button turns `#323639` |
| Answer Masking | Covers each choice's letter and text with a box (`#F8F9FA`, 1px `#212529` border) exactly the size of the text, fades the radio, and adds an eye-slash button beside the ✕. Eliminator and Masking can be on at the same time |
| Highlighter (practice driver; the simulator uses the header toggle above) | Popover 199px wide at about (770, 60): 38px header `#E9ECEF` with `Highlighter`, `?`, ✕; body with `EDIT` (toggled `#142533`) and `CLEAR` (`#6E757C` while there is nothing to clear). Shadow `0 8px 16px rgba(0,0,0,.15)`. Dragging adds a `mark` with background `#87CEEB` |
| Line Reader | Draggable, resizable window, 625 × 400 at (3, 59), 38px `#E9ECEF` header `Line Reader ? ✕`. A 600 × 40 slot (1px black border, radius 4) sits over an opaque `#F8F9FA` mask |
| Magnifier | Draggable 400 × 300 window `Magnifier ? ✕` that shows the page beneath it at 2× |

Menus: white, 1px `rgba(0,0,0,.15)` border, radius 4, shadow `0 8px 16px rgba(0,0,0,.15)`, padding 8px 0. Items are
16px/24px with padding 4px 24px and a 24px check column; hover `#F8F9FA`. The open header button turns `#E9ECEF` with
`#1C3245` text. Contrast swatches (measured): High Inverted `#212529`/`#E9ECEF`, Low `#F6FBFE`, Cream `#FFFACD`,
Light Blue `#ADD8E6`, Magenta `#EE82EE`, White on Black, Royal Blue `#0000CC`/`#F5E727`, Gray on Green `#A3AD9E`/`#6E6E6E`.

## 2. Section flow

1. **Information** page (`<Subject> Test Directions`): explains the Instructions screen and scratch paper, and
   says "The timer will start when you select **Next**." The Index does not open here.
2. **Instructions** page: `36 questions` plus format notes. Math lists 4 assumptions, numbered.
3. **Item 1 … Item N**.
4. Pressing **NEXT on the last item**, or **END TEST** in the header, opens **End Test Confirmation**:
   - The background is blurred.
   - The dialog is 596px wide, white, radius 4, shadow `0 8px 16px rgba(0,0,0,.15)`, padding 16.
   - Title `End Test Confirmation` at 28px/400, with a ✕ in the top right.
   - `There are **35** unanswered questions. [UNANSWERED REVIEW]`
   - `There is **1** question flagged for review. [FLAGGED REVIEW]`
   - The review buttons are 12px/700 on navy `#1C3245`, radius 4.
   - `Are you sure you want to end the test? You will not be able to resume it.`
   - `[YES, END THE TEST]` (danger `#932F1F`, white) and `[NO, DON'T END THE TEST]` (transparent, `#4A4F54`).
   - UNANSWERED REVIEW and FLAGGED REVIEW close the dialog and open the Index with that filter applied.

## 3. Index (question navigator)

- Toggled by the rail `INDEX` button (shortcut Ctrl+Alt+I). It opens as a **right-hand pane of about 50% width**
  that pushes the item panel narrower. The two are separated by a draggable "Index sidebar size adjustor".
- Top row: `▼ Filter By` + dark button `ALL QUESTIONS ▾` (`#4A4F54`, white, 16px/700).
  Options: All Questions · Flagged (n) · Answered (n) · Unanswered (n).
- The list holds one card per page: Information, Instructions, Item 1 … Item N.
  - Card background `#F8F9FA`, border `1px rgba(0,0,0,.15)`, shadow `0 0 10px rgba(0,0,0,.15)`.
  - Header: `Item N` at 16px/700, padding 12px. The background is `#E8EEF5` normally and **`#FFF2CF` for the current
    item**. Flagged items show a red `⚑` before the label.
  - Body: the stem truncated with "…" at 14px. Answered items show a right-aligned pill `Answered`
    (10.24px/700, white on `#1C3245`, radius 16).
- The list auto-scrolls so the current item's card is at the top. Clicking a card's body jumps to that item.

## 4. Reading / English / Science item layout

- The item body is split into two columns about 50/50.
  - **Left:** the passage/stimulus pane (`utd-passage-content`), scrolling independently, with padding 3px 16px and
    a right border 1px `rgba(0,0,0,.08)`.
  - **Right:** question stem, then choices.
- Reading passage header: `**LITERARY NARRATIVE:** This passage is adapted from …`, then paragraphs with
  16px between them. Paired passages appear as "Passage A" and "Passage B" in one scroll window.
- When a question refers to part of the passage, that text has background **`#FFFF7B`** and the pane
  **auto-scrolls** to it when the item opens.
- English: all testable portions of the passage are **underlined**, with no numbers. The current item's portion is
  also highlighted yellow. Choice A is a bold **No Change**. "**Delete** the highlighted text." is a common choice.
- Science: the stimulus pane contains text, tables (a bordered, titled `Table 1` header row), and figures with a
  `🔍 ZOOM` control above each. No calculator.

### Choices (all sections)
- Each choice is a full-width row (radius 4, padding 8px 8px 8px 0), with 8px between rows. Hover or keyboard focus
  tints the row `#E8EEF5`.
- Inside the row: a native 13px radio (5px from the row edge), the letter `A.` 8px later, then the text 10px after
  the letter, at 16px/24px. The radio and letter are vertically centered on multi-line text.
- 24px between the question stem and the first row.
- Selected state is the native filled radio (blue). There is no row highlight beyond hover.
- Four choices (A–D) in every section, including Math, under the enhanced ACT.

## 5. Math item layout

- One full-width column: stem, then any figure or table, possibly more stem, then choices.
- Math is rendered as serif TeX-style MathML at the same 16px size as the text.
- Figures are small black line art (about 200px) with italic serif vertex labels, left-aligned, with a
  `🔍 ZOOM` link above. Zoom opens a large modal: "Use the arrow keys or mouse to scroll the image.", ✕,
  zoom-in/out buttons, `Image Zoom 100%`, the image centered, and an arrow pad at the bottom left.
- Tables have 1px black borders, centered header cells in sans-serif, and left-aligned body cells.
- **Calculator:** a floating window about 700 × 490 at the top right.
  - Title bar `Desmos Graphing Calculator` with — and ✕ buttons.
  - Left side (about 320px): an expression list with `+`, undo/redo, gear, and collapse controls; numbered rows;
    and a keypad toggle.
  - Right side: a graph with a grid and axes from −10 to 10, a wrench, and +/− zoom.
  - The window can be resized from its corner.

## 6. Writing

- `Planning` page: a centered bold title, the prompt paragraph, an italic instruction, then a 3-column bordered
  table (Perspective One/Two/Three), then a centered `Essay Task` box with a shadow.
- `Item 1` page: the same prompt, then one large bordered textarea below (about 1150 × 560).

## 7. ACT Gateway app chrome (from the screens that were reachable)

- Window title pattern: `My Online Tests | ACT Gateway`.
- White header with the logo on the left and a centered page title at 20px/600 in a geometric sans
  (Montserrat-like). Avatar circle on the right with a gear badge.
- Body background `#F4F4F4`. White test cards with an outline button `Registration Details ›` and a
  green button `Run Device Check ›` (`#2E7D1F`).
- Footer: Terms of Use · Privacy Policy · © text · version, all at small size.
- Device Check modal: a progress bar `#3A73A8`, the result `✓ Device Check Complete`, a green tip box, and
  `Run Again` / `Done` buttons.

## 8. Current format (verified 2026-12-04 for a Dec 12, 2026 test date)

| Section | Questions | Minutes | Notes |
|---|---|---|---|
| English | 50 | 35 | |
| Math | 45 | 50 | 4 choices per item; calculator allowed |
| (break) | | 10 | |
| Reading | 36 | 40 | 4 passages, one of them paired |
| Science (optional) | 40 | 40 | not in the Composite |
| (break) | | 5 | before Writing only |
| Writing (optional) | 1 essay | 40 | |

There is no break between Reading and Science. The Composite is the average of English, Math, and Reading (1–36).

## 9. Not observed (could not be accessed)

- The live test-day flow inside ACT Gateway: launch code or check-in, the transitions between sections, and the
  break screen. These appear only on test day.
- The time warnings and the time-expired behavior. Seeing them would mean letting a timed section run down for 45
  minutes or more. ACT documents a 5-minute warning, so the official-format sitting shows only that one, as a modal
  styled like the observed dialogs. Targeted practice adds a 1-minute reminder. These screens are approximations.
- The Desmos calculator itself is licensed third-party software. The simulator has an original offline calculator
  with the same window layout.
- The ACT logo artwork was not copied or extracted. The simulator draws its own white serif “ACT” wordmark with system
  fonts, in the same place and at the same size (154 × 40 at 10, 8).
- The online test day's Information pages may differ from the practice driver's. The simulator's directions follow the
  practice driver's structure and are written in its own words.
