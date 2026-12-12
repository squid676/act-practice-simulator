import type { AppData, Attempt, AttemptKind, CustomSection, ExamDef, Mode, SectionDef, SectionProgress } from '../types';
import { getData, setData } from './storage';
import { buildCustomSection, resolveSection } from '../content';
import { OFFICIAL_SITTING } from '../content/official';

export const MODE_LABEL: Record<Mode, string> = {
  full: 'Official timing',
  short: 'Half-length practice (not an official format)',
  untimed: 'Untimed practice',
};

/** Label for an attempt, taking into account how it was set up. */
export function attemptModeLabel(a: Pick<Attempt, 'mode' | 'kind'>): string {
  if (a.kind === 'official') return 'Official-format simulation';
  if (a.kind === 'topic') return a.mode === 'untimed' ? 'Topic practice · untimed' : 'Topic practice · official pace';
  return MODE_LABEL[a.mode];
}

/** Indices used in Shortened mode */
export function shortIndices(def: SectionDef): number[] {
  if (def.shortSet) return def.shortSet;
  if (def.subject === 'writing') return [];
  if (!def.passages.length) return def.questions.map((_, i) => i).filter((i) => i % 2 === 0);
  const half = Math.ceil(def.passages.length / 2);
  const keep = new Set(def.passages.slice(0, half).map((p) => p.id));
  return def.questions.map((q, i) => (q.passage && keep.has(q.passage) ? i : -1)).filter((i) => i >= 0);
}

export function timeLimitSec(def: SectionDef, mode: Mode): number | null {
  if (mode === 'untimed') return null;
  if (mode === 'full') return def.minutes * 60;
  if (def.shortMinutes) return def.shortMinutes * 60;
  if (def.subject === 'writing') return Math.round(def.minutes / 2) * 60;
  const n = shortIndices(def).length;
  return Math.max(5, Math.round((def.minutes * n) / def.questions.length)) * 60;
}

export function newProgress(def: SectionDef, mode: Mode): SectionProgress {
  const ids = mode === 'short' ? shortIndices(def).map((i) => def.questions[i].id) : def.questions.map((q) => q.id);
  const limit = timeLimitSec(def, mode);
  return {
    sectionId: def.id,
    questionIds: ids,
    answers: {},
    flags: {},
    eliminated: {},
    highlights: {},
    essay: def.subject === 'writing' ? '' : undefined,
    page: 0,
    timeLimitSec: limit,
    remainingSec: limit,
    elapsedSec: 0,
    timerStarted: false,
    warned5: false,
    warned1: false,
    submitted: false,
    autoSubmitted: false,
  };
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function addAttempt(attempt: Attempt) {
  setData((d) => ({
    ...d,
    // Only one sitting can be in progress; an older unfinished one is kept as "abandoned" (never deleted).
    attempts: [...d.attempts.map((a) => (a.status === 'in-progress' ? { ...a, status: 'abandoned' as const } : a)), attempt],
    activeAttemptId: attempt.id,
  }));
}

export function startAttempt(exam: ExamDef, sectionIds: string[], mode: Mode, label: string, kind: AttemptKind = 'section'): string {
  const id = uid();
  const sections: Record<string, SectionProgress> = {};
  for (const sid of sectionIds) {
    const def = exam.sections.find((s) => s.id === sid)!;
    sections[sid] = newProgress(def, mode);
  }
  addAttempt({
    id,
    examId: exam.id,
    mode,
    sequence: sectionIds,
    current: 0,
    phase: 'section',
    sections,
    startedAt: Date.now(),
    updatedAt: Date.now(),
    status: 'in-progress',
    label,
    kind,
    contentVersion: exam.version,
  });
  return id;
}

/** Starts a topic-practice set built from items across the bundled exams. */
export function startTopicAttempt(c: CustomSection, label: string): string {
  const id = uid();
  const sid = 'topic-1';
  const def = buildCustomSection(sid, c);
  const mode: Mode = c.minutes === null ? 'untimed' : 'full';
  addAttempt({
    id,
    examId: 'topic',
    mode,
    sequence: [sid],
    current: 0,
    phase: 'section',
    sections: { [sid]: newProgress(def, mode) },
    startedAt: Date.now(),
    updatedAt: Date.now(),
    status: 'in-progress',
    label,
    kind: 'topic',
    custom: { [sid]: c },
  });
  return id;
}

export function getAttempt(d: AppData, id: string | null): Attempt | undefined {
  return id ? d.attempts.find((a) => a.id === id) : undefined;
}

export function updateAttempt(id: string, fn: (a: Attempt) => Attempt) {
  setData((d) => ({
    ...d,
    attempts: d.attempts.map((a) => (a.id === id ? { ...fn(a), updatedAt: Date.now() } : a)),
  }));
}

export function updateProgress(id: string, sectionId: string, fn: (p: SectionProgress) => SectionProgress) {
  updateAttempt(id, (a) => {
    const p = a.sections[sectionId];
    if (!p || p.submitted) return a; // completed sections are locked
    return { ...a, sections: { ...a.sections, [sectionId]: fn(p) } };
  });
}

/** Break lengths (minutes) inserted before the section at index i of the sequence. */
export function breakBefore(a: Attempt, nextIndex: number): number {
  if (a.mode === 'untimed') return 0;
  const prev = resolveSection(a, a.sequence[nextIndex - 1]);
  const next = resolveSection(a, a.sequence[nextIndex]);
  if (!prev || !next) return 0;
  // Verified: a 10- to 15-minute break after the second test (Mathematics).
  if (prev.subject === 'math') return a.mode === 'short' ? 5 : OFFICIAL_SITTING.breakAfterMathMin;
  // Verified: five minutes before the essay.
  if (next.subject === 'writing') return OFFICIAL_SITTING.breakBeforeWritingMin;
  // ACT's National test-day pages describe no other break (none between Reading and Science).
  return 0;
}

export function submitSection(id: string, auto = false) {
  updateAttempt(id, (a) => {
    const sid = a.sequence[a.current];
    const p = a.sections[sid];
    const sections = { ...a.sections, [sid]: { ...p, submitted: true, autoSubmitted: auto, submittedAt: Date.now() } };
    const nextIndex = a.current + 1;
    if (nextIndex >= a.sequence.length) {
      return { ...a, sections, phase: 'done', status: 'completed', completedAt: Date.now() };
    }
    const brk = breakBefore(a, nextIndex);
    if (brk > 0) return { ...a, sections, current: nextIndex, phase: 'break', breakRemainingSec: brk * 60 };
    return { ...a, sections, current: nextIndex, phase: 'section' };
  });
}

export function endBreak(id: string) {
  updateAttempt(id, (a) => ({ ...a, phase: 'section', breakRemainingSec: undefined }));
}

export function abandonAttempt(id: string) {
  setData((d) => ({
    ...d,
    attempts: d.attempts.map((a) => (a.id === id && a.status === 'in-progress' ? { ...a, status: 'abandoned' } : a)),
    activeAttemptId: d.activeAttemptId === id ? null : d.activeAttemptId,
  }));
}

export function deleteAttempt(id: string) {
  setData((d) => ({
    ...d,
    attempts: d.attempts.filter((a) => a.id !== id),
    activeAttemptId: d.activeAttemptId === id ? null : d.activeAttemptId,
  }));
}

export function setActive(id: string | null) {
  setData((d) => ({ ...d, activeAttemptId: id }));
}

/** One-second tick: called by the driver while a timed section is active. */
export function tick(id: string): { warn?: 5 | 1; expired?: boolean } {
  const a = getAttempt(getData(), id);
  if (!a || a.status !== 'in-progress') return {};
  if (a.phase === 'break') {
    const left = Math.max(0, (a.breakRemainingSec ?? 0) - 1);
    if (left === 0) endBreak(id);
    else updateAttempt(id, (x) => ({ ...x, breakRemainingSec: left }));
    return {};
  }
  const sid = a.sequence[a.current];
  const p = a.sections[sid];
  if (!p || p.submitted || !p.timerStarted) return {};
  let out: { warn?: 5 | 1; expired?: boolean } = {};
  // ACT documents only a 5-minute warning. The 1-minute reminder is a practice aid, so the official-format
  // sitting leaves it out.
  const oneMinute = a.kind !== 'official';
  updateProgress(id, sid, (x) => {
    const elapsedSec = x.elapsedSec + 1;
    if (x.remainingSec === null) return { ...x, elapsedSec };
    const remainingSec = Math.max(0, x.remainingSec - 1);
    let { warned5, warned1 } = x;
    const limit = x.timeLimitSec ?? 0;
    if (!warned5 && remainingSec <= 300 && remainingSec > 60 && limit > 300) { warned5 = true; out = { warn: 5 }; }
    if (oneMinute && !warned1 && remainingSec <= 60 && remainingSec > 0 && limit > 60) { warned1 = true; warned5 = true; out = { warn: 1 }; }
    if (remainingSec === 0) out = { expired: true };
    return { ...x, elapsedSec, remainingSec, warned5, warned1 };
  });
  return out;
}

export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return [h, m, r].map((v) => String(v).padStart(2, '0')).join(':');
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m ? `${m} min ${s.toString().padStart(2, '0')} s` : `${s} s`;
}
