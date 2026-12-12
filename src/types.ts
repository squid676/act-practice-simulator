import type { ReactNode } from 'react';

export type Subject = 'english' | 'math' | 'reading' | 'science' | 'writing';
export type Mode = 'full' | 'short' | 'untimed';

/** Markup strings support: $math$, **bold**, _italic_, [[n]]anchor[[/]] (anchor ids, comma separated). */
export type Markup = string;

export interface TableSpec {
  title?: Markup;
  headers: Markup[];
  rows: Markup[][];
  /** Column alignment, default left for body cells */
  align?: ('left' | 'center' | 'right')[];
}

export interface FigureSpec {
  /** Accessible description, also used by the zoom dialog */
  alt: string;
  /** SVG content */
  render: () => ReactNode;
  caption?: Markup;
  /** Display width in px for the small inline version */
  width?: number;
}

export type PassageBlock =
  | Markup
  | { kind: 'subhead'; text: Markup }
  | { kind: 'table'; table: TableSpec }
  | { kind: 'figure'; figure: FigureSpec; label?: Markup };

export interface Passage {
  id: string;
  /** e.g. LITERARY NARRATIVE — rendered bold, followed by colon */
  genre?: string;
  /** Source line shown after the genre label */
  intro?: Markup;
  /** Optional centered title (English passages) */
  title?: Markup;
  blocks: PassageBlock[];
}

export interface Question {
  id: string;
  stem: Markup;
  /** Stem text that continues after a figure or table (Math) */
  stemAfter?: Markup;
  figure?: FigureSpec;
  table?: TableSpec;
  choices: [Markup, Markup, Markup, Markup];
  answer: 0 | 1 | 2 | 3;
  explanation: Markup;
  /** Official ACT reporting category (English/Reading/Science), or for Math the Preparing for Higher Math
   *  subcategory or Integrating Essential Skills. */
  category: string;
  /** Finer skill label within the reporting category (e.g. Punctuation, Transitions, Inference) */
  skill?: string;
  /** Math: also reported in the crosscutting Modeling category */
  modeling?: boolean;
  /** Reading/English/Science: passage id */
  passage?: string;
  /** Anchor id in the passage to highlight while this item is shown */
  ref?: number;
  difficulty?: 1 | 2 | 3;
}

export interface WritingPrompt {
  title: string;
  intro: Markup;
  perspectives: [Markup, Markup, Markup];
  task: Markup[];
}

export interface SectionDef {
  id: string;
  subject: Subject;
  title: string; // "Reading"
  minutes: number;
  calculator: boolean;
  /** Information page paragraphs */
  directions: Markup[];
  /** Instructions page paragraphs (first line usually "36 questions") */
  instructions: Markup[];
  instructionsList?: Markup[];
  passages: Passage[];
  questions: Question[];
  writing?: WritingPrompt;
  /** Question indices (0-based) used for Shortened mode */
  shortSet?: number[];
  shortMinutes?: number;
  /** Ids of items in field-test positions. On test day such items are unlabeled and unscored; this
   *  simulator scores them for practice but leaves them out of the scale-score estimate, as ACT's
   *  official practice test does when you score it. */
  fieldTest?: string[];
}

/** What a bundled exam is modeled on, stated so that nothing is passed off as official. */
export interface Authenticity {
  format: string;
  specs: { title: string; publisher: string; date: string; url: string }[];
  questionSource: string;
  /** Per-section comparison with the official format; filled from the section definitions */
  notes?: string[];
}

export interface ExamDef {
  id: string;
  name: string;
  description: string;
  /** Bumped whenever the questions change, so old attempts can be flagged. */
  version: number;
  sections: SectionDef[];
  authenticity: Authenticity;
}

// ---------- Persisted state ----------

export interface HighlightRange { start: number; end: number }

export interface SectionProgress {
  sectionId: string;
  questionIds: string[];
  answers: Record<string, number>;
  flags: Record<string, boolean>;
  eliminated: Record<string, number[]>;
  highlights: Record<string, HighlightRange[]>;
  essay?: string;
  /** page 0 = Information, 1 = Instructions, 2.. = items (writing: 2 = Planning, 3 = Item 1) */
  page: number;
  timeLimitSec: number | null;
  remainingSec: number | null;
  elapsedSec: number;
  timerStarted: boolean;
  warned5: boolean;
  warned1: boolean;
  submitted: boolean;
  autoSubmitted: boolean;
  submittedAt?: number;
  /** Writing: student self-assessment, four domains scored 1-6 (set after submission, on the results page) */
  selfScores?: number[];
}

export interface Attempt {
  id: string;
  examId: string;
  mode: Mode;
  /** Ordered list of section ids in this sitting */
  sequence: string[];
  current: number;
  /** 'section' | 'break' (before section `current`) | 'done' */
  phase: 'section' | 'break' | 'done';
  breakRemainingSec?: number;
  sections: Record<string, SectionProgress>;
  startedAt: number;
  updatedAt: number;
  completedAt?: number;
  status: 'in-progress' | 'completed' | 'abandoned';
  label: string;
  /** How the sitting was set up on the dashboard (older attempts have none). */
  kind?: AttemptKind;
  /** Version of the exam content when the attempt started. */
  contentVersion?: number;
  /** Topic-practice sets: sections assembled from items across the bundled exams. */
  custom?: Record<string, CustomSection>;
}

export type AttemptKind = 'official' | 'section' | 'topic';

export interface CustomSection {
  subject: Exclude<Subject, 'writing'>;
  title: string;
  questionIds: string[];
  /** null = untimed */
  minutes: number | null;
}


export interface Settings {
  studentName: string;
  testDate: string; // ISO date
  contrast: string;
}

export interface AppData {
  version: 1;
  settings: Settings;
  attempts: Attempt[];
  activeAttemptId: string | null;
}
