/**
 * Test-day testing-screen text, from ACT's own documents:
 * - HELP_SCREEN paraphrases the ACT Gateway Quick Tool Guide (the guide to "the accessibility tools that will be
 *   available in the testing application on test day").
 * - BREAK_RULES come from ACT's Test Day page.
 * URLs are in SOURCES (src/content/official.ts).
 */

export const HELP_SCREEN: { term: string; text: string }[] = [
  { term: 'Tools', text: 'Opens the answer eliminator, answer masking, line reader, and magnifier. Select a tool to turn it on or off. More than one tool can be on at a time.' },
  { term: 'Contrast', text: 'Changes the screen colors.' },
  { term: 'Answered', text: 'Shows how many questions in this section you have answered.' },
  { term: 'Total Time Left', text: 'Shows the time left in the current section. Select the eye icon to hide or show it.' },
  { term: 'End Test', text: 'Submits your answers and ends the current section. You cannot return to it.' },
  { term: 'Item counter', text: 'Shows your place in the section. It counts the information and instructions pages as well as the questions.' },
  { term: 'Flag', text: 'Adds a flag label to the current question so you can find it again in the index.' },
  { term: 'Prev / Next', text: 'Moves to the previous or next screen.' },
  { term: 'Index', text: 'Opens a list of every screen in the section. Answered and flagged questions are labeled. Select an entry to go to it.' },
  { term: 'Help Screen', text: 'Opens this page.' },
  { term: 'Calculator', text: 'Opens or closes the calculator. Available during the math test only.' },
  { term: 'Highlighter', text: 'Turns highlighting on or off. While it is on, select text in a passage or question to highlight it. Highlighting applies to the current screen.' },
  { term: 'Clear Highlights', text: 'Removes all highlighting from the current screen.' },
  { term: 'Zoom', text: 'Ctrl and + or − (Windows) or Command and + or − (Mac) zoom in or out. Ctrl or Command and 0 resets the zoom.' },
];

export const BREAK_RULES: string[] = [
  'You may not leave the supervised test area or the test site during the break.',
  'Phones and other electronic devices are not allowed during breaks.',
  'Snacks and drinks are allowed during the break, outside the testing room.',
];
