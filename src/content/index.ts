import type { Attempt, Authenticity, CustomSection, ExamDef, Passage, Question, SectionDef, Subject } from '../types';
import { ENGLISH, MATH, READING, SCIENCE, WRITING } from './common';
import { QUESTION_SOURCE, SOURCES } from './official';
import { PT1_ENGLISH, PT1_ENGLISH_FIELD_TEST, PT1_ENGLISH_PASSAGES } from './pt1-english';
import { PT1_MATH, PT1_MATH_FIELD_TEST } from './pt1-math';
import { PT1_READING, PT1_READING_FIELD_TEST, PT1_READING_PASSAGES } from './pt1-reading';
import { PT1_SCIENCE, PT1_SCIENCE_FIELD_TEST, PT1_SCIENCE_PASSAGES } from './pt1-science';
import { PT2_MATH, PT2_MATH_FIELD_TEST } from './pt2-math';
import { PT2_READING, PT2_READING_FIELD_TEST, PT2_READING_PASSAGES } from './pt2-reading';
import { PT1_WRITING, PT2_WRITING } from './writing';

/* Registry of the original practice exams bundled with the simulator. */

const FORMAT = 'Enhanced ACT (national tests from spring 2025 on): English 50 items / 35 min, Mathematics 45 / 50 min, Reading 36 / 40 min, optional Science 40 / 40 min, optional Writing 1 essay / 40 min.';
const SPECS = [SOURCES.framework, SOURCES.preparing, SOURCES.structure, SOURCES.calculator, SOURCES.testDay];

const pt1Auth: Authenticity = {
  format: FORMAT,
  specs: SPECS,
  questionSource: QUESTION_SOURCE,
  notes: [
    'All five sections are included, so this form supports a complete official-format sitting with Composite, STEM, and (self-scored) Writing.',
    'Field-test positions: English Passage V (items 36–45), Mathematics items 8, 19, 31, and 34, Reading Passage IV, and Science Passage IV. They are scored for practice feedback but left out of the scale-score estimate, as ACT’s practice-test scoring does with its field-test items.',
  ],
};

const pt2Auth: Authenticity = {
  format: FORMAT,
  specs: SPECS,
  questionSource: QUESTION_SOURCE,
  notes: [
    'Partial form: Mathematics, Reading, and Writing only. A Composite needs English, so this form cannot produce one; use it for section practice or pair it with Practice Test 1.',
    'Field-test positions: Mathematics items 12, 18, 22, and 29, and Reading Passage III.',
  ],
};

const pt1: ExamDef = {
  id: 'pt1',
  name: 'Practice Test 1',
  description: 'A complete original form in the enhanced ACT format: English, Mathematics, and Reading, with optional Science and Writing.',
  version: 2,
  authenticity: pt1Auth,
  sections: [
    { ...ENGLISH, id: 'pt1-english', passages: PT1_ENGLISH_PASSAGES, questions: PT1_ENGLISH, fieldTest: PT1_ENGLISH_FIELD_TEST },
    { ...MATH, id: 'pt1-math', passages: [], questions: PT1_MATH, fieldTest: PT1_MATH_FIELD_TEST },
    { ...READING, id: 'pt1-reading', passages: PT1_READING_PASSAGES, questions: PT1_READING, fieldTest: PT1_READING_FIELD_TEST },
    { ...SCIENCE, id: 'pt1-science', passages: PT1_SCIENCE_PASSAGES, questions: PT1_SCIENCE, fieldTest: PT1_SCIENCE_FIELD_TEST },
    { ...WRITING, id: 'pt1-writing', passages: [], questions: [], writing: PT1_WRITING },
  ],
};

const pt2: ExamDef = {
  id: 'pt2',
  name: 'Practice Test 2',
  description: 'A second original set covering Mathematics and Reading in the enhanced ACT format, with an optional Writing prompt.',
  version: 2,
  authenticity: pt2Auth,
  sections: [
    { ...MATH, id: 'pt2-math', passages: [], questions: PT2_MATH, fieldTest: PT2_MATH_FIELD_TEST },
    { ...READING, id: 'pt2-reading', passages: PT2_READING_PASSAGES, questions: PT2_READING, fieldTest: PT2_READING_FIELD_TEST },
    { ...WRITING, id: 'pt2-writing', passages: [], questions: [], writing: PT2_WRITING },
  ],
};

export const EXAMS: ExamDef[] = [pt1, pt2];

export function findExam(id: string): ExamDef | undefined {
  return EXAMS.find((e) => e.id === id);
}

export function findSection(examId: string, sectionId: string): SectionDef | undefined {
  return findExam(examId)?.sections.find((s) => s.id === sectionId);
}

/** Order used when a full sitting is assembled (matches the test-day order). */
export const SUBJECT_ORDER = ['english', 'math', 'reading', 'science', 'writing'] as const;

// ---------------------------------------------------------------- topic practice

type Located = { q: Question; def: SectionDef; exam: ExamDef };
const INDEX = new Map<string, Located>();
for (const exam of EXAMS) for (const def of exam.sections) for (const q of def.questions) INDEX.set(q.id, { q, def, exam });

export function locateQuestion(id: string): Located | undefined {
  return INDEX.get(id);
}

const BASE = { english: ENGLISH, math: MATH, reading: READING, science: SCIENCE } as const;
/** Official seconds per item, used to time topic sets at test pace. */
export const PACE_SEC: Record<Exclude<Subject, 'writing'>, number> = { english: 42, math: 67, reading: 67, science: 60 };

/** Every item of a subject across the bundled exams, in exam and section order. */
export function itemsFor(subject: Exclude<Subject, 'writing'>): Located[] {
  return [...INDEX.values()].filter((x) => x.def.subject === subject);
}

const customCache = new Map<string, SectionDef>();

/** Builds a section definition for a topic-practice set from item ids that may come from several exams. */
export function buildCustomSection(sectionId: string, c: CustomSection): SectionDef {
  const key = [sectionId, c.subject, c.title, c.minutes, c.questionIds.join(',')].join('|');
  const hit = customCache.get(key);
  if (hit) return hit;
  const located = c.questionIds.map((id) => INDEX.get(id)).filter((x): x is Located => !!x);
  const passages: Passage[] = [];
  const seen = new Set<string>();
  for (const { q, def } of located) {
    if (q.passage && !seen.has(q.passage)) {
      seen.add(q.passage);
      const p = def.passages.find((x) => x.id === q.passage);
      if (p) passages.push(p);
    }
  }
  // English whole-passage stems name their own item number; renumber them for the new set.
  const questions = located.map(({ q }, i) => (/^\*\*Question \d+ asks/.test(q.stem)
    ? { ...q, stem: q.stem.replace(/^\*\*Question \d+ asks/, `**Question ${i + 1} asks`) } : q));
  const base = BASE[c.subject];
  const def: SectionDef = {
    ...base,
    id: sectionId,
    title: c.title,
    minutes: c.minutes ?? base.minutes,
    passages,
    questions,
    fieldTest: [],
  };
  customCache.set(key, def);
  return def;
}

/** Resolves the section definition used by an attempt (bundled exam section or topic-practice set). */
export function resolveSection(a: Pick<Attempt, 'examId' | 'custom'>, sectionId: string): SectionDef | undefined {
  const c = a.custom?.[sectionId];
  if (c) return buildCustomSection(sectionId, c);
  return findSection(a.examId, sectionId);
}
