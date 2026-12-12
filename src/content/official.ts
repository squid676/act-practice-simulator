import type { Subject } from '../types';

/*
 * The published format of the enhanced ACT (online and paper, national test dates from spring 2025), as this
 * simulator models it. Every number here comes from one of the ACT documents in SOURCES; anything ACT does not
 * publish is listed in UNVERIFIED instead of being filled in with a guess.
 */

export interface Source { id: string; title: string; publisher: string; date: string; url: string }

export const SOURCES: Record<'framework' | 'preparing' | 'structure' | 'testDay' | 'calculator' | 'faqs' | 'freePractice' | 'toolGuide' | 'gateway' | 'online' | 'terms', Source> = {
  framework: {
    id: 'framework',
    title: 'Design Framework for the ACT Enhancements (Research Report R2519)',
    publisher: 'ACT Education Corp.', date: 'February 2026',
    url: 'https://www.act.org/content/dam/act/unsecured/documents/R2519-Design-Framework-for-the-ACT-Enhancements-2026-02.pdf',
  },
  preparing: {
    id: 'preparing',
    title: 'Preparing for the ACT Test, 2025–2026 (includes an official enhanced practice test and its scoring tables)',
    publisher: 'ACT Education Corp.', date: '2025',
    url: 'https://www.act.org/content/dam/act/unsecured/documents/Preparing-for-the-ACT-e.pdf',
  },
  structure: {
    id: 'structure',
    title: 'ACT Exam Sections and Structure',
    publisher: 'ACT Education Corp.', date: 'accessed 2026',
    url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/act-exam-sections-and-structure.html',
  },
  testDay: {
    id: 'testDay',
    title: 'ACT Test Day',
    publisher: 'ACT Education Corp.', date: 'accessed 2026',
    url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-day.html',
  },
  calculator: {
    id: 'calculator',
    title: 'ACT Calculator Policy',
    publisher: 'ACT Education Corp.', date: 'accessed 2026',
    url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-day/calculator-policy.html',
  },
  faqs: {
    id: 'faqs',
    title: 'The Enhanced ACT: Frequently Asked Questions',
    publisher: 'ACT Education Corp.', date: 'accessed 2026',
    url: 'https://www.act.org/content/act/en/products-and-services/the-act-educator/the-act-test/enhancements-k12/faqs.html',
  },
  toolGuide: {
    id: 'toolGuide',
    title: 'ACT Gateway Quick Tool Guide (the testing-screen tools available on test day)',
    publisher: 'ACT Education Corp.', date: 'May 2025',
    url: 'https://www.act.org/content/dam/act/unsecured/documents/ACT-Gateway-Quick-Tool-Guide.pdf',
  },
  gateway: {
    id: 'gateway',
    title: 'ACT Gateway: Student Resources (device readiness, BYOD FAQ)',
    publisher: 'ACT Education Corp.', date: 'accessed 2026-12-05',
    url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-day/online-testing/gateway-student-resources.html',
  },
  online: {
    id: 'online',
    title: 'ACT Online Testing and FAQ',
    publisher: 'ACT Education Corp.', date: 'accessed 2026-12-05',
    url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-day/online-testing.html',
  },
  terms: {
    id: 'terms',
    title: 'Examinee Terms and Conditions: Testing Rules and Policies for the ACT Test, 2026–2027 (version 20260609)',
    publisher: 'ACT Education Corp.', date: 'June 2026',
    url: 'https://www.act.org/content/dam/act/secured/documents/Terms-and-Conditions.pdf',
  },
  freePractice: {
    id: 'freePractice',
    title: 'Free ACT Test Prep (official practice tests and questions)',
    publisher: 'ACT Education Corp.', date: 'accessed 2026',
    url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/free-act-test-prep.html',
  },
};

export interface CategorySpec { name: string; short: string; min: number; max: number }

export interface OfficialSection {
  subject: Exclude<Subject, 'writing'>;
  label: string;
  total: number;
  scored: number;
  fieldTest: number;
  minutes: number;
  /** Reporting categories with the published item ranges (scored items only) */
  categories: CategorySpec[];
  /** Format facts, each tied to a source */
  facts: string[];
}

export const OFFICIAL: Record<Exclude<Subject, 'writing'>, OfficialSection> = {
  english: {
    subject: 'english', label: 'English', total: 50, scored: 40, fieldTest: 10, minutes: 35,
    categories: [
      { name: 'Production of Writing', short: 'POW', min: 15, max: 17 },
      { name: 'Knowledge of Language', short: 'KLA', min: 7, max: 9 },
      { name: 'Conventions of Standard English', short: 'CSE', min: 15, max: 17 },
    ],
    facts: [
      'Scored passages: three long passages (about 340 words, 10 items each) and two short passages (about 185 words, 5 items each); a field-test unit adds 10 more items.',
      'Every item has a question stem (for example, “Which choice is clearest and most precise in context?”), with “No Change” as choice A where it applies.',
      'Four answer choices per item.',
    ],
  },
  math: {
    subject: 'math', label: 'Mathematics', total: 45, scored: 41, fieldTest: 4, minutes: 50,
    categories: [
      { name: 'Number & Quantity', short: 'N&Q', min: 4, max: 5 },
      { name: 'Algebra', short: 'ALG', min: 7, max: 8 },
      { name: 'Functions', short: 'FUN', min: 7, max: 8 },
      { name: 'Geometry', short: 'GEO', min: 7, max: 8 },
      { name: 'Statistics & Probability', short: 'S&P', min: 5, max: 6 },
      { name: 'Integrating Essential Skills', short: 'IES', min: 8, max: 8 },
    ],
    facts: [
      'Preparing for Higher Math is the sum of its five subcategories (33 items); Integrating Essential Skills adds 8; Modeling (at least 8 items) is reported across both.',
      'Four answer choices per item; items are ordered by increasing difficulty.',
      'Calculator permitted on this section only. The online test provides a built-in graphing calculator (Desmos); personal calculators must meet ACT policy, and computer algebra system (CAS) models are prohibited.',
    ],
  },
  reading: {
    subject: 'reading', label: 'Reading', total: 36, scored: 27, fieldTest: 9, minutes: 40,
    categories: [
      { name: 'Key Ideas and Details', short: 'KID', min: 12, max: 14 },
      { name: 'Craft and Structure', short: 'CAS', min: 7, max: 9 },
      { name: 'Integration of Knowledge and Ideas', short: 'IKI', min: 5, max: 7 },
    ],
    facts: [
      'Three scored passages (one literary narrative, two informational) plus one field-test passage, 9 items each.',
      'Formats: up to one paired-passage set and up to one passage with visual or quantitative information (a graph or table).',
      'Scored passage lengths: two of about 750 words and one of about 650; with the field-test passage, 2,800–2,900 words in all.',
    ],
  },
  science: {
    subject: 'science', label: 'Science', total: 40, scored: 34, fieldTest: 6, minutes: 40,
    categories: [
      { name: 'Interpretation of Data', short: 'IOD', min: 13, max: 17 },
      { name: 'Scientific Investigation', short: 'SIN', min: 6, max: 11 },
      { name: 'Evaluating Scientific Arguments and Models with Evidence', short: 'EMI', min: 8, max: 13 },
    ],
    facts: [
      'Six scored passages plus one field-test passage (6 items): Data Representation 2 passages (10–12 items), Research Summaries 3 (16–20 items), Conflicting Viewpoints 1 (6–7 items).',
      'Optional: not part of the Composite. A STEM score combines Mathematics and Science.',
      'No calculator.',
    ],
  },
};

/** Published sitting order and timing for a full test. */
export const OFFICIAL_SITTING = {
  order: ['english', 'math', 'reading', 'science', 'writing'] as const,
  /** Verified: a 10- to 15-minute break after the second test (Mathematics). The simulator uses 10 by default. */
  breakAfterMathMin: 10,
  /** Verified: "five minutes to relax and prepare before the essay" (ACT Test Day page). */
  breakBeforeWritingMin: 5,
  /** ACT's National test-day pages describe no break between Reading and Science, so none is scheduled. */
};

export const COMPOSITE_RULES = [
  'Composite = average of the English, Mathematics, and Reading scale scores (each 1–36), rounded.',
  'STEM = average of Mathematics and Science. ELA = average of English, Reading, and Writing.',
  'Science and Writing are optional and do not affect the Composite.',
  'There is no penalty for guessing: the raw score is the number of scored items answered correctly.',
];

/** Things the simulator could not verify from ACT’s published material. They are flagged wherever they matter. */
export const UNVERIFIED = [
  'Whether there is any pause between Reading and Science. ACT’s National test-day pages list only the break after Mathematics (10–15 minutes) and a 5-minute break before Writing, so the simulator schedules no break before Science.',
  'How the online 5-minute warning is shown. ACT documents a 5-minute warning (announced aloud on paper). The official-format sitting shows an on-screen 5-minute notice and nothing else; targeted practice adds a 1-minute reminder as a study aid.',
  'The live ACT Gateway screens outside a section (launch, break, and end-of-test screens). They open only on test day and ACT publishes no images of them, so the simulator uses plain screens for these.',
  'The exact placement of each Gateway control. The Quick Tool Guide lists every control (Tools, Contrast, Answered, Total Time Left, End Test, item counter, Flag, Prev/Next, Index, Help Screen, Calculator, Highlighter, Clear Highlights, zoom) but does not show the full screen, so the layout follows ACT’s official digital practice test.',
  'When the section timer starts. The simulator starts it when you leave the Information page, as ACT’s official digital practice test does.',
  'Which items on a real form are field-test items. ACT does not label them; this simulator designates field-test positions so it can estimate scores the way ACT’s practice-test scoring tables do.',
  'Raw-to-scale conversions for these original forms. Real conversions differ from form to form; estimates here follow the published table for ACT’s official enhanced practice test.',
];

export const QUESTION_SOURCE =
  'Every question, passage, figure, and essay prompt in this simulator is original, written for it in the style of ACT items and to the published ACT specifications. None are official ACT questions, and none are taken from a live or retired ACT test. This simulator is not affiliated with or endorsed by ACT.';

export const OFFICIAL_PRACTICE_NOTE =
  'ACT’s own practice tests are copyrighted and may not be copied or redistributed, so none are bundled here. For authentic released items, use ACT’s free official practice materials.';
