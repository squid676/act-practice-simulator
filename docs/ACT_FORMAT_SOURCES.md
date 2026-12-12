# ACT Format: What the Simulator Uses and Where It Comes From

Checked on 2026-12-05 against ACT's published material for the enhanced ACT (national test dates from spring
2025). The values live in `src/content/official.ts`. The test suite (`tests/content.test.ts`) checks every bundled
form against them.

## Sources

| Id | Document | Publisher, date |
|---|---|---|
| framework | Design Framework for the ACT Enhancements (Research Report R2519) | ACT, Feb 2026 |
| preparing | Preparing for the ACT Test 2025–2026 (official enhanced practice test with scoring tables) | ACT, 2025 |
| structure | ACT Exam Sections and Structure (act.org) | ACT, accessed 2026 |
| testDay | ACT Test Day (act.org) | ACT, accessed 2026 |
| calculator | ACT Calculator Policy (act.org) | ACT, accessed 2026 |
| faqs | The Enhanced ACT: Frequently Asked Questions (act.org) | ACT, accessed 2026 |
| freePractice | Free ACT Test Prep (act.org) | ACT, accessed 2026 |
| toolGuide | ACT Gateway Quick Tool Guide (testing-screen tools on test day) | ACT, May 2025 |
| gateway | ACT Gateway: Student Resources (device readiness, BYOD FAQ) | ACT, accessed 2026-12-05 |
| online | ACT Online Testing and FAQ (act.org) | ACT, accessed 2026-12-05 |
| terms | Examinee Terms and Conditions 2026–2027 (v20260609): testing rules, breaks, calculators | ACT, June 2026 |

The full URLs are in `SOURCES` in `src/content/official.ts`. The app's **About this test** panel shows them.

## Verified format

| Section | Items (scored + field test) | Minutes | Reporting categories, scored items |
|---|---|---|---|
| English | 50 (40 + 10) | 35 | Production of Writing 15–17 · Knowledge of Language 7–9 · Conventions of Standard English 15–17 |
| Mathematics | 45 (41 + 4) | 50 | N&Q 4–5 · Algebra 7–8 · Functions 7–8 · Geometry 7–8 · S&P 5–6 (Preparing for Higher Math = 33) · Integrating Essential Skills 8 · Modeling ≥ 8 (crosscutting) |
| Reading | 36 (27 + 9) | 40 | Key Ideas and Details 12–14 · Craft and Structure 7–9 · Integration of Knowledge and Ideas 5–7 |
| Science (optional) | 40 (34 + 6) | 40 | Interpretation of Data 13–17 · Scientific Investigation 6–11 · Evaluating Scientific Arguments and Models with Evidence 8–13 |
| Writing (optional) | 1 essay | 40 | Four domains, scored separately |

- Every item has four answer choices, including Mathematics.
- Composite = rounded average of English, Mathematics, and Reading. STEM = Mathematics and Science. Science and Writing
  do not affect the Composite.
- There is no penalty for guessing.
- Section order: English → Mathematics → Reading → Science (optional) → Writing (optional). 171 multiple-choice
  questions in 2 hours 45 minutes, plus 40 minutes for Writing.
- Breaks: 10–15 minutes after Mathematics (the simulator uses 10) and 5 minutes before Writing. ACT's National
  test-day pages describe no break between Reading and Science, so the simulator schedules none.
- During breaks you may not leave the test area or use a phone or other device; snacks and drinks are allowed outside
  the testing room. The break screen lists these rules.
- Warnings: ACT documents a 5-minute warning. The official-format sitting shows only that. Targeted practice adds a
  1-minute reminder as a study aid.
- You can't go back to a section after time is called in it (*Preparing for the ACT*). When the clock reaches zero,
  the simulator saves the section's answers and moves on.
- Calculator: Mathematics only. The online test builds a calculator into the screen, and you may also bring a
  permitted calculator of your own (ACT Calculator Policy). The Mathematics directions say this; Science says a
  calculator is not permitted.
- Section directions: each section opens with an Information page and an Instructions page headed
  `<Subject> Test—<n> questions`, written from the directions in *Preparing for the ACT 2025–2026*.
- Reading: three scored passages and one field-test passage, 9 items each. Up to one paired set and up to one passage
  with a table or graph.
- English: three long and two short scored passages, plus a field-test unit.
- Science: Data Representation, Research Summaries, and Conflicting Viewpoints passages, in the published counts.
- Raw-to-scale anchors come from the scoring table of ACT's official enhanced practice test. Estimates rescale a set's
  percent correct to the official raw range.

## Testing interface (ACT Gateway Quick Tool Guide)

The test driver has every control the Quick Tool Guide lists:

| Control | What it does in the simulator |
|---|---|
| Tools | Menu: Answer Eliminator and Answer Masking (on questions), Line Reader, and Magnifier |
| Contrast | Ten color schemes |
| Help Screen | Opens a page describing each control; it's also the first entry in the Index |
| Calculator | Mathematics only, on question pages |
| Highlighter | Toggle; while it's on, selecting text highlights it |
| Clear Highlights | Removes highlights on the current screen |
| Answered x of y | Count of answered questions |
| Total Time Left | Section clock, with an eye button to hide it |
| End Test | Ends the current section (with a confirmation) |
| Item counter | `N of M`, counting the Information and Instructions pages |
| Flag | Bookmark a question for review |
| Prev / Next | Move one page |
| Index | Help Screen, Information, Instructions, and each Question, marked Answered or Flagged |
| Zoom | Ctrl/Cmd + and −; Ctrl/Cmd 0 resets |

## Not verified (flagged in the app)

1. **Reading → Science.** ACT's National test-day pages list no break here, so the simulator has none.
2. **How the 5-minute warning looks online.** ACT documents the warning but not its on-screen form.
3. **Live Gateway screens outside a section** (launch, break, end of test). They open only on test day.
4. **Exact control placement.** The Quick Tool Guide lists the controls but doesn't show the whole screen, so the
   layout follows ACT's official digital practice test.
5. **When the section timer starts.** The simulator starts it when you leave the Information page, as the official
   practice test does.
6. **Field-test positions.** ACT does not label field-test items. The simulator assigns field-test positions so it can
   score the way ACT's practice-test tables do.
7. **Score conversions for these forms.** Real conversions vary by form. These are estimates.

## Question source

Every passage, question, figure, and essay prompt is original. Each was written for this simulator to the
specifications above. None are official ACT questions, and none come from a live or retired test. Results screens,
the dashboard, and the **About this test** panel all say this. ACT's own practice tests are copyrighted, so they are
not bundled. The dashboard links to ACT's free practice page instead.
