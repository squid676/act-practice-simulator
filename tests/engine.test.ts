import { beforeEach, describe, expect, it } from 'vitest';
import { EXAMS, findExam, itemsFor, resolveSection } from '../src/content';
import { getData, setData, DEFAULT_DATA } from '../src/lib/storage';
import {
  breakBefore, formatClock, getAttempt, newProgress, shortIndices, startAttempt, startTopicAttempt, submitSection, tick, timeLimitSec, updateProgress,
} from '../src/lib/session';
import { composite, estimateScale, scoreSection, stemScore, wordCount } from '../src/lib/scoring';
import { attemptReport } from '../src/lib/report';
import { attemptModeLabel } from '../src/lib/session';
import { parseMarkup, plainText } from '../src/lib/richtext';
import { _evaluateRowsForTests as evaluateRows } from '../src/driver/Calculator';

const pt1 = findExam('pt1')!;
const math = pt1.sections.find((s) => s.subject === 'math')!;
const reading = pt1.sections.find((s) => s.subject === 'reading')!;
const english = pt1.sections.find((s) => s.subject === 'english')!;
const writing = pt1.sections.find((s) => s.subject === 'writing')!;
const science = pt1.sections.find((s) => s.subject === 'science')!;

beforeEach(() => setData(() => structuredClone(DEFAULT_DATA)));

describe('timing modes', () => {
  it('uses official limits in full mode and none in untimed mode', () => {
    expect(timeLimitSec(math, 'full')).toBe(50 * 60);
    expect(timeLimitSec(english, 'full')).toBe(35 * 60);
    expect(timeLimitSec(math, 'untimed')).toBeNull();
  });
  it('shortened mode keeps about half the items with proportional time', () => {
    const mi = shortIndices(math);
    expect(mi.length).toBe(23);
    expect(timeLimitSec(math, 'short')).toBe(Math.round((50 * 23) / 45) * 60);
    const ri = shortIndices(reading); // first two passages
    expect(ri.length).toBe(18);
    expect(new Set(ri.map((i) => reading.questions[i].passage)).size).toBe(2);
    expect(timeLimitSec(writing, 'short')).toBe(20 * 60);
  });
});

describe('sitting lifecycle', () => {
  it('starts an attempt, ticks the timer, warns at 5 and 1 minutes, and auto-expires', () => {
    const id = startAttempt(pt1, [math.id], 'full', 'test');
    // timer does not run before the section begins
    expect(tick(id)).toEqual({});
    updateProgress(id, math.id, (p) => ({ ...p, timerStarted: true, page: 2, remainingSec: 302 }));
    expect(tick(id)).toEqual({});
    expect(tick(id)).toEqual({ warn: 5 }); // 300 left
    expect(tick(id)).toEqual({});
    updateProgress(id, math.id, (p) => ({ ...p, remainingSec: 61 }));
    expect(tick(id)).toEqual({ warn: 1 }); // 60 left
    updateProgress(id, math.id, (p) => ({ ...p, remainingSec: 1 }));
    expect(tick(id)).toEqual({ expired: true });
    const p = getAttempt(getData(), id)!.sections[math.id];
    expect(p.remainingSec).toBe(0);
    expect(p.elapsedSec).toBe(5); // five ticks after the timer started
  });

  it('locks a section after submission and advances through breaks', () => {
    const seq = ['pt1-english', 'pt1-math', 'pt1-reading'];
    const id = startAttempt(pt1, seq, 'full', 'full');
    let a = getAttempt(getData(), id)!;
    expect(breakBefore(a, 1)).toBe(0); // English -> Math
    expect(breakBefore(a, 2)).toBe(10); // Math -> Reading (ACT: 10 to 15 minutes)
    submitSection(id);
    a = getAttempt(getData(), id)!;
    expect(a.current).toBe(1);
    expect(a.phase).toBe('section');
    // answers to a submitted section are ignored
    updateProgress(id, 'pt1-english', (p) => ({ ...p, answers: { 'p1e-01': 1 } }));
    expect(getAttempt(getData(), id)!.sections['pt1-english'].answers).toEqual({});
    submitSection(id);
    a = getAttempt(getData(), id)!;
    expect(a.phase).toBe('break');
    expect(a.breakRemainingSec).toBe(600);
    for (let i = 0; i < 600; i++) tick(id);
    a = getAttempt(getData(), id)!;
    expect(a.phase).toBe('section');
    submitSection(id, true);
    a = getAttempt(getData(), id)!;
    expect(a.status).toBe('completed');
    expect(a.sections['pt1-reading'].autoSubmitted).toBe(true);
  });

  it('schedules only the published breaks: after Math and before Writing', () => {
    const id = startAttempt(pt1, ['pt1-english', 'pt1-math', 'pt1-reading', 'pt1-science', 'pt1-writing'], 'full', 'official', 'official');
    const a = getAttempt(getData(), id)!;
    expect(a.kind).toBe('official');
    expect(a.contentVersion).toBe(pt1.version);
    expect([1, 2, 3, 4].map((i) => breakBefore(a, i))).toEqual([0, 10, 0, 5]);
    const uid = startAttempt(pt1, ['pt1-math', 'pt1-reading'], 'untimed', 'u');
    const untimed = getAttempt(getData(), uid)!;
    expect(breakBefore(untimed, 1)).toBe(0);
  });

  it('builds topic-practice sets from items across exams', () => {
    const ids = itemsFor('math').filter((x) => x.q.category === 'Geometry').map((x) => x.q.id);
    expect(new Set(ids.map((i) => i.slice(0, 3)))).toEqual(new Set(['p1m', 'p2m']));
    const id = startTopicAttempt({ subject: 'math', title: 'Geometry', questionIds: ids, minutes: Math.round((ids.length * 67) / 60) }, 'Topic: Geometry');
    const a = getAttempt(getData(), id)!;
    expect(a.kind).toBe('topic');
    const def = resolveSection(a, a.sequence[0])!;
    expect(def.questions.map((q) => q.id)).toEqual(ids);
    expect(def.calculator).toBe(true);
    expect(a.sections[def.id].timeLimitSec).toBe(def.minutes * 60);
    expect(resolveSection(a, a.sequence[0])).toBe(def); // stable reference
    // English whole-passage stems are renumbered to the item's position in the set
    const eng = itemsFor('english').filter((x) => /^\*\*Question \d+ asks/.test(x.q.stem)).map((x) => x.q.id);
    const t = startTopicAttempt({ subject: 'english', title: 'Whole passage', questionIds: eng, minutes: null }, 'Topic');
    const tdef = resolveSection(getAttempt(getData(), t)!, 'topic-1')!;
    expect(tdef.questions[0].stem.startsWith('**Question 1 asks')).toBe(true);
    expect(tdef.passages.length).toBe(new Set(eng.map((i) => itemsFor('english').find((x) => x.q.id === i)!.q.passage)).size);
    expect(getAttempt(getData(), t)!.mode).toBe('untimed');
  });

  it('labels official sittings and reports topic sets without a scale score', () => {
    const o = startAttempt(pt1, [english.id, math.id, reading.id], 'full', 'official', 'official');
    expect(attemptModeLabel(getAttempt(getData(), o)!)).toBe('Official-format simulation');
    const ids = itemsFor('reading').slice(0, 9).map((x) => x.q.id);
    const t = startTopicAttempt({ subject: 'reading', title: 'Reading', questionIds: ids, minutes: 10 }, 'Topic');
    updateProgress(t, 'topic-1', (x) => ({ ...x, answers: Object.fromEntries(ids.map((id, i) => [id, i % 4])) }));
    submitSection(t);
    const rep = attemptReport(getAttempt(getData(), t)!);
    expect(rep.sections[0].score!.scale).toBeNull();
    expect(rep.sections[0].score!.total).toBe(9);
    expect(rep.composite).toBeNull();
  });

  it('builds the official-format schedule with the published break pattern', () => {
    const ids = [english.id, math.id, reading.id, science.id, writing.id];
    const probe = { examId: 'pt1', mode: 'full', sequence: ids } as never;
    expect([1, 2, 3, 4].map((i) => breakBefore(probe, i))).toEqual([0, 10, 0, 5]);
    const noSci = { examId: 'pt1', mode: 'full', sequence: [english.id, math.id, reading.id, writing.id] } as never;
    expect([1, 2, 3].map((i) => breakBefore(noSci, i))).toEqual([0, 10, 5]);
  });

  it('keeps only one sitting in progress', () => {
    const a1 = startAttempt(pt1, [math.id], 'full', 'one');
    const a2 = startAttempt(pt1, [reading.id], 'untimed', 'two');
    const d = getData();
    expect(getAttempt(d, a1)!.status).toBe('abandoned');
    expect(getAttempt(d, a2)!.status).toBe('in-progress');
    expect(d.activeAttemptId).toBe(a2);
    expect(getAttempt(d, a2)!.sections[reading.id].remainingSec).toBeNull();
  });
});

describe('scoring', () => {
  it('counts correct, incorrect, unanswered and categories', () => {
    const p = newProgress(math, 'full');
    p.answers[math.questions[0].id] = math.questions[0].answer;
    p.answers[math.questions[1].id] = (math.questions[1].answer + 1) % 4;
    const s = scoreSection(math, p);
    expect(s.total).toBe(45);
    expect(s.correct).toBe(1);
    expect(s.incorrect).toBe(1);
    expect(s.unanswered).toBe(43);
    expect(s.categories.reduce((t, c) => t + c.total, 0)).toBe(45);
    expect(s.categories.map((c) => c.category)).toEqual(['Number & Quantity', 'Algebra', 'Functions', 'Geometry', 'Statistics & Probability', 'Integrating Essential Skills']);
    expect(s.rollups.find((r) => r.category === 'Preparing for Higher Math (total)')!.total).toBe(37);
    expect(s.rollups.find((r) => r.category === 'Modeling')!.total).toBeGreaterThanOrEqual(8);
    expect(s.pct).toBeCloseTo(2.2, 1);
  });
  it('leaves field-test items out of the scale estimate on a complete form', () => {
    const p = newProgress(reading, 'full');
    reading.questions.forEach((q) => { p.answers[q.id] = q.answer; });
    const ft = new Set(reading.fieldTest);
    reading.questions.filter((q) => ft.has(q.id)).forEach((q) => { p.answers[q.id] = (q.answer + 1) % 4; });
    const s = scoreSection(reading, p);
    expect(s.correct).toBe(27);
    expect(s.scoredTotal).toBe(27);
    expect(s.scoredCorrect).toBe(27);
    expect(s.scaleBasis).toBe('form');
    expect(s.scale).toBe(36); // field-test misses do not lower the estimate
    const short = newProgress(reading, 'short');
    expect(scoreSection(reading, short).scaleBasis).toBe('proportional');
  });
  it('follows the published conversion table for the official practice test', () => {
    expect(estimateScale('english', 30, 40)).toBe(24);
    expect(estimateScale('math', 20, 41)).toBe(19);
    expect(estimateScale('reading', 19, 27)).toBe(24);
    expect(estimateScale('science', 27, 34)).toBe(29);
  });
  it('maps raw scores to an unofficial 1-36 estimate that never decreases', () => {
    for (const subj of ['english', 'math', 'reading', 'science'] as const) {
      let prev = 0;
      for (let c = 0; c <= 40; c++) {
        const v = estimateScale(subj, c, 40)!;
        expect(v).toBeGreaterThanOrEqual(prev);
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(36);
        prev = v;
      }
      expect(estimateScale(subj, 40, 40)).toBe(36);
    }
    expect(estimateScale('writing', 1, 1)).toBeNull();
  });
  it('averages composite and STEM scores', () => {
    expect(composite({ english: 30, math: 26, reading: 29 })).toBe(28);
    expect(composite({ english: 30, math: 26 })).toBeNull();
    expect(stemScore({ math: 27, science: 24 })).toBe(26);
    expect(wordCount('  One two\nthree  ')).toBe(3);
  });
  it('has science available for STEM', () => {
    expect(science.fieldTest).toHaveLength(6);
  });
});

describe('markup', () => {
  it('parses math, bold, italics, anchors and escaped dollars', () => {
    const n = parseMarkup('Cost \\$5 and $x^2$ **bold** _it_ [[3]]under[[/]]');
    expect(n[0]).toBe('Cost $5 and ');
    expect(n).toContainEqual({ t: 'm', tex: 'x^2' });
    expect(n).toContainEqual({ t: 'b', c: ['bold'] });
    expect(n).toContainEqual({ t: 'i', c: ['it'] });
    expect(n).toContainEqual({ t: 'a', ids: [3], c: ['under'] });
    expect(plainText('Solve $\\dfrac{1}{2}x^2 = 8$')).toBe('Solve 1/2x² = 8');
  });
});

describe('graphing calculator engine', () => {
  it('evaluates values, variables, functions, and plots', () => {
    const out = evaluateRows(['sqrt(9^2+12^2)', 'a=4', 'a*3', 'f(x)=x^2+1', 'f(3)', 'y=2x+1', 'nCr(8,3)', '2x', 'foo+1'], false);
    expect(out[0]).toMatchObject({ kind: 'value', text: '= 15' });
    expect(out[1]).toMatchObject({ kind: 'def' });
    expect(out[2]).toMatchObject({ kind: 'value', text: '= 12' });
    expect(out[3].kind).toBe('plot');
    expect(out[3].fn!(2)).toBe(5);
    expect(out[4]).toMatchObject({ kind: 'value', text: '= 10' });
    expect(out[5].kind).toBe('plot');
    expect(out[5].fn!(3)).toBe(7);
    expect(out[6]).toMatchObject({ kind: 'value', text: '= 56' });
    expect(out[7].kind).toBe('plot');
    expect(out[8].kind).toBe('error');
  });
  it('supports degree mode for trigonometry', () => {
    expect(evaluateRows(['sin(30)'], true)[0].text).toBe('= 0.5');
    expect(evaluateRows(['sin(pi/6)'], false)[0].text).toBe('= 0.5');
  });
});

describe('formatting', () => {
  it('formats the countdown as HH:MM:SS', () => {
    expect(formatClock(3000)).toBe('00:50:00');
    expect(formatClock(59)).toBe('00:00:59');
    expect(formatClock(-4)).toBe('00:00:00');
  });
  it('bundles exams in the registry', () => {
    expect(EXAMS.map((e) => e.id)).toEqual(['pt1', 'pt2']);
  });
});

describe('official-format warnings', () => {
  const run = (kind: 'official' | 'section') => {
    const id = startAttempt(pt1, [english.id], 'full', kind, kind);
    updateProgress(id, english.id, (x) => ({ ...x, timerStarted: true, remainingSec: 301 }));
    const warns: number[] = [];
    for (let i = 0; i < 300; i++) { const w = tick(id).warn; if (w) warns.push(w); }
    return warns;
  };
  it('gives only the documented 5-minute warning in an official-format sitting', () => {
    expect(run('official')).toEqual([5]);
  });
  it('adds the 1-minute practice reminder in targeted practice', () => {
    expect(run('section')).toEqual([5, 1]);
  });
});
