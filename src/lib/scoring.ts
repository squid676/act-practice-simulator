import type { Question, SectionDef, SectionProgress, Subject } from '../types';

/**
 * UNOFFICIAL scale-score estimates. Anchor points come from the raw-to-scale conversion table published with
 * ACT’s official enhanced practice test (Preparing for the ACT Test 2025–2026): raw scores out of the scored
 * items (English 40, Mathematics 41, Reading 27, Science 34). Points between anchors are interpolated. Real
 * conversions vary from form to form, so these are estimates for original practice forms, not ACT scores.
 */
const OFFICIAL_RAW: Record<Exclude<Subject, 'writing'>, { max: number; pts: [number, number][] }> = {
  english: { max: 40, pts: [[0, 1], [10, 10], [20, 16], [22, 18], [24, 20], [28, 22], [30, 24], [32, 26], [34, 28], [36, 31], [38, 35], [40, 36]] },
  math: { max: 41, pts: [[0, 1], [2, 7], [5, 12], [10, 15], [20, 19], [24, 23], [28, 27], [30, 28], [34, 31], [37, 34], [39, 35], [41, 36]] },
  reading: { max: 27, pts: [[0, 1], [5, 10], [8, 12], [10, 14], [13, 17], [19, 24], [20, 25], [22, 28], [23, 30], [24, 32], [25, 34], [26, 35], [27, 36]] },
  science: { max: 34, pts: [[0, 1], [9, 14], [10, 15], [13, 18], [17, 21], [27, 29], [30, 32], [33, 35], [34, 36]] },
};

/** Estimated 1–36 scale score for `correct` out of `total` scored items. */
export function estimateScale(subject: Subject, correct: number, total: number): number | null {
  if (subject === 'writing' || total === 0) return null;
  const { max, pts } = OFFICIAL_RAW[subject];
  const raw = Math.max(0, Math.min(1, correct / total)) * max; // rescale to the official raw-score range
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    if (raw <= x1) return Math.max(1, Math.min(36, Math.round(y0 + ((raw - x0) / (x1 - x0)) * (y1 - y0))));
  }
  return 36;
}

export interface ItemResult {
  q: Question;
  number: number;
  chosen: number | undefined;
  correct: boolean;
  flagged: boolean;
  /** Item sits in a field-test position (unscored on test day) */
  fieldTest: boolean;
}

export interface CategoryResult { category: string; total: number; correct: number }

export interface SectionScore {
  subject: Subject;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  pct: number;
  /** Items that count toward the scale estimate (field-test positions excluded on complete forms) */
  scoredTotal: number;
  scoredCorrect: number;
  scale: number | null;
  /** 'form' = complete official-length form scored like ACT's practice test; 'proportional' = partial set */
  scaleBasis: 'form' | 'proportional';
  /** Official reporting categories, in the official order */
  categories: CategoryResult[];
  /** Math only: Preparing for Higher Math (total) and Modeling */
  rollups: CategoryResult[];
  /** Finer-grained skills, weakest first */
  skills: CategoryResult[];
  items: ItemResult[];
}

const CATEGORY_ORDER: Record<Exclude<Subject, 'writing'>, string[]> = {
  english: ['Production of Writing', 'Knowledge of Language', 'Conventions of Standard English'],
  math: ['Number & Quantity', 'Algebra', 'Functions', 'Geometry', 'Statistics & Probability', 'Integrating Essential Skills'],
  reading: ['Key Ideas and Details', 'Craft and Structure', 'Integration of Knowledge and Ideas'],
  science: ['Interpretation of Data', 'Scientific Investigation', 'Evaluating Scientific Arguments and Models with Evidence'],
};
const PHM = new Set(['Number & Quantity', 'Algebra', 'Functions', 'Geometry', 'Statistics & Probability']);

function tally(items: ItemResult[], key: (r: ItemResult) => string | undefined): CategoryResult[] {
  const m = new Map<string, CategoryResult>();
  for (const r of items) {
    const k = key(r);
    if (!k) continue;
    const c = m.get(k) ?? { category: k, total: 0, correct: 0 };
    c.total += 1;
    if (r.correct) c.correct += 1;
    m.set(k, c);
  }
  return [...m.values()];
}

export function scoreSection(def: SectionDef, prog: SectionProgress): SectionScore {
  const byId = new Map(def.questions.map((q) => [q.id, q]));
  const ft = new Set(def.fieldTest ?? []);
  const items: ItemResult[] = prog.questionIds.map((id, i) => {
    const q = byId.get(id)!;
    const chosen = prog.answers[id];
    return { q, number: i + 1, chosen, correct: chosen === q.answer, flagged: !!prog.flags[id], fieldTest: ft.has(id) };
  });
  const total = items.length;
  const correct = items.filter((r) => r.correct).length;
  const unanswered = items.filter((r) => r.chosen === undefined).length;
  const incorrect = total - correct - unanswered;

  // A complete form is scored the way ACT scores its practice test: field-test items are left out.
  const complete = def.subject !== 'writing' && ft.size > 0 && total === def.questions.length;
  const scoredItems = complete ? items.filter((r) => !r.fieldTest) : items;
  const scoredCorrect = scoredItems.filter((r) => r.correct).length;

  const order = def.subject === 'writing' ? [] : CATEGORY_ORDER[def.subject];
  const rank = (c: string) => (order.indexOf(c) < 0 ? 99 : order.indexOf(c));
  const categories = tally(items, (r) => r.q.category).sort((a, b) => rank(a.category) - rank(b.category));
  const rollups = def.subject === 'math'
    ? [...tally(items, (r) => (PHM.has(r.q.category) ? 'Preparing for Higher Math (total)' : undefined)),
      ...tally(items, (r) => (r.q.modeling ? 'Modeling' : undefined))]
    : [];
  const skills = tally(items, (r) => r.q.skill).sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);
  return {
    subject: def.subject,
    total,
    correct,
    incorrect,
    unanswered,
    pct: total ? Math.round((correct / total) * 1000) / 10 : 0,
    scoredTotal: scoredItems.length,
    scoredCorrect,
    scale: estimateScale(def.subject, scoredCorrect, scoredItems.length),
    scaleBasis: complete ? 'form' : 'proportional',
    categories,
    rollups,
    skills,
    items,
  };
}

export function composite(scores: Partial<Record<Subject, number | null>>): number | null {
  const parts = [scores.english, scores.math, scores.reading];
  if (parts.some((p) => p === null || p === undefined)) return null;
  return Math.round(((parts[0]! + parts[1]! + parts[2]!) / 3));
}

export function stemScore(scores: Partial<Record<Subject, number | null>>): number | null {
  if (scores.math == null || scores.science == null) return null;
  return Math.round((scores.math + scores.science) / 2);
}

export function wordCount(text: string): number {
  return (text.trim().match(/\S+/g) ?? []).length;
}
