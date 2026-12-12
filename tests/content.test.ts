import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { EXAMS } from '../src/content';
import { parseMarkup, plainText } from '../src/lib/richtext';
import { OFFICIAL } from '../src/content/official';
import type { Markup, Passage, PassageBlock, Question, SectionDef } from '../src/types';

/* Validates every bundled exam: format, answer keys, anchors, and that all math renders. */

type N = ReturnType<typeof parseMarkup>[number];

function walk(nodes: N[], visit: (n: N) => void) {
  for (const n of nodes) {
    visit(n);
    if (typeof n !== 'string' && n.t !== 'm') walk(n.c, visit);
  }
}

function anchorsIn(p: Passage): Set<number> {
  const out = new Set<number>();
  for (const b of p.blocks) {
    if (typeof b !== 'string') continue;
    walk(parseMarkup(b), (n) => { if (typeof n !== 'string' && n.t === 'a') n.ids.forEach((i) => out.add(i)); });
  }
  return out;
}

function allMarkup(def: SectionDef): Markup[] {
  const out: Markup[] = [...def.directions, ...def.instructions, ...(def.instructionsList ?? [])];
  const block = (b: PassageBlock) => {
    if (typeof b === 'string') out.push(b);
    else if (b.kind === 'subhead') out.push(b.text);
    else if (b.kind === 'table') out.push(...b.table.headers, ...b.table.rows.flat(), ...(b.table.title ? [b.table.title] : []));
    else if (b.label) out.push(b.label);
  };
  def.passages.forEach((p) => { p.blocks.forEach(block); if (p.intro) out.push(p.intro); if (p.title) out.push(p.title); });
  def.questions.forEach((q) => {
    out.push(q.stem, ...q.choices, q.explanation);
    if (q.stemAfter) out.push(q.stemAfter);
    if (q.table) out.push(...q.table.headers, ...q.table.rows.flat());
  });
  if (def.writing) out.push(def.writing.intro, ...def.writing.perspectives, ...def.writing.task);
  return out;
}

const words = (p: Passage) => p.blocks.reduce((t, b) => t + (typeof b === 'string' ? plainText(b).split(/\s+/).filter(Boolean).length : 0), 0);

describe('bundled exams', () => {
  it('has at least two exams and globally unique question ids', () => {
    expect(EXAMS.length).toBeGreaterThanOrEqual(2);
    const ids = EXAMS.flatMap((e) => e.sections.flatMap((s) => s.questions.map((q) => q.id)));
    expect(new Set(ids).size).toBe(ids.length);
    const sids = EXAMS.flatMap((e) => e.sections.map((s) => s.id));
    expect(new Set(sids).size).toBe(sids.length);
  });

  for (const exam of EXAMS) {
    for (const def of exam.sections) {
      describe(`${exam.id} / ${def.id}`, () => {
        if (def.subject === 'writing') {
          it('has a complete prompt', () => {
            expect(def.writing).toBeDefined();
            expect(def.writing!.perspectives).toHaveLength(3);
            expect(def.writing!.task.length).toBeGreaterThanOrEqual(3);
            expect(def.minutes).toBe(40);
          });
          return;
        }

        const spec = OFFICIAL[def.subject as keyof typeof OFFICIAL];
        const ft = new Set(def.fieldTest ?? []);
        const scored = def.questions.filter((q) => !ft.has(q.id));

        it('matches the official counts, timing, and field-test split', () => {
          expect(def.questions).toHaveLength(spec.total);
          expect(def.minutes).toBe(spec.minutes);
          expect(def.calculator).toBe(def.subject === 'math');
          def.fieldTest!.forEach((id) => expect(def.questions.some((q) => q.id === id), id).toBe(true));
          expect(ft.size).toBe(spec.fieldTest);
          expect(scored).toHaveLength(spec.scored);
        });

        it('opens with test-day directions in the official format', () => {
          expect(def.directions[0]).toContain(`contains instructions about the ${def.title} test`);
          expect(def.instructions[0]).toBe(`${def.title} Test—{n} questions`);
          const calcLine = def.directions.join(' ') + def.instructions.join(' ');
          if (def.subject === 'math') expect(calcLine).toContain('**Calculator**');
          if (def.subject === 'science') expect(calcLine).toContain('**not** permitted to use a calculator');
        });

        it('keeps scored items within the official reporting-category ranges', () => {
          for (const c of spec.categories) {
            const n = scored.filter((q) => q.category === c.name).length;
            expect(n, `${c.name}: ${n}`).toBeGreaterThanOrEqual(c.min);
            expect(n, `${c.name}: ${n}`).toBeLessThanOrEqual(c.max);
          }
          const names = new Set(spec.categories.map((c) => c.name));
          def.questions.forEach((q) => expect(names.has(q.category), `${q.id}: ${q.category}`).toBe(true));
          def.questions.forEach((q) => expect(q.skill, `${q.id} skill`).toBeTruthy());
          if (def.subject === 'math') expect(scored.filter((q) => q.modeling).length).toBeGreaterThanOrEqual(8);
        });

        it('follows the official passage structure', () => {
          const scoredPassages = def.passages.filter((p) => !def.questions.some((q) => q.passage === p.id && ft.has(q.id)));
          const ftPassages = def.passages.filter((p) => !scoredPassages.includes(p));
          if (def.subject === 'math') { expect(def.passages).toHaveLength(0); return; }
          // field-test items fill whole passages
          ftPassages.forEach((p) => def.questions.filter((q) => q.passage === p.id).forEach((q) => expect(ft.has(q.id), q.id).toBe(true)));
          if (def.subject === 'english') {
            const counts = scoredPassages.map((p) => def.questions.filter((q) => q.passage === p.id).length).sort();
            expect(counts).toEqual([10, 10, 10, 5, 5].sort());
            scoredPassages.forEach((p) => {
              const n = def.questions.filter((q) => q.passage === p.id).length;
              const w = words(p);
              if (n === 10) { expect(w, p.id).toBeGreaterThanOrEqual(300); expect(w, p.id).toBeLessThanOrEqual(380); }
              else { expect(w, p.id).toBeGreaterThanOrEqual(160); expect(w, p.id).toBeLessThanOrEqual(210); }
            });
          }
          if (def.subject === 'reading') {
            expect(scoredPassages).toHaveLength(3);
            expect(ftPassages).toHaveLength(1);
            expect(scoredPassages.filter((p) => p.genre === 'LITERARY NARRATIVE')).toHaveLength(1);
            const paired = def.passages.filter((p) => p.blocks.some((b) => typeof b !== 'string' && b.kind === 'subhead' && b.text === 'Passage B'));
            expect(paired.length).toBeLessThanOrEqual(1);
            const vqi = def.passages.filter((p) => p.blocks.some((b) => typeof b !== 'string' && (b.kind === 'table' || b.kind === 'figure')));
            expect(vqi.length).toBeLessThanOrEqual(1);
            def.passages.forEach((p) => expect(words(p), p.id).toBeGreaterThanOrEqual(600));
            const total = def.passages.reduce((t, p) => t + words(p), 0);
            expect(total).toBeGreaterThanOrEqual(2750);
            expect(total).toBeLessThanOrEqual(2950);
          }
          if (def.subject === 'science') {
            expect(scoredPassages).toHaveLength(6);
            expect(ftPassages).toHaveLength(1);
          }
        });

        it('has valid items: four distinct choices, a key, an explanation, a category', () => {
          def.questions.forEach((q: Question) => {
            expect(q.choices, q.id).toHaveLength(4);
            expect(new Set(q.choices).size, `${q.id} has duplicate choices`).toBe(4);
            q.choices.forEach((c) => expect(c.trim().length, q.id).toBeGreaterThan(0));
            expect([0, 1, 2, 3]).toContain(q.answer);
            expect(q.explanation.length, q.id).toBeGreaterThan(20);
            expect(q.category.length, q.id).toBeGreaterThan(2);
            expect(q.stem.trim().length, `${q.id} needs a stem`).toBeGreaterThan(0);
          });
        });

        it('links passage items to existing passages and anchors', () => {
          const byId = new Map(def.passages.map((p) => [p.id, p]));
          def.questions.forEach((q) => {
            if (def.subject === 'math') { expect(q.passage, q.id).toBeUndefined(); return; }
            expect(q.passage && byId.has(q.passage), `${q.id} passage`).toBe(true);
            if (q.ref !== undefined) expect(anchorsIn(byId.get(q.passage!)!).has(q.ref), `${q.id} ref ${q.ref}`).toBe(true);
          });
          // Items appear grouped by passage, in passage order
          const order = def.questions.map((q) => q.passage);
          const firsts = def.passages.map((p) => order.indexOf(p.id));
          expect([...firsts].sort((a, b) => a - b)).toEqual(firsts);
        });

        if (def.subject === 'english') {
          it('underlines exactly the tested portions', () => {
            def.passages.forEach((p) => {
              const anchors = anchorsIn(p);
              const refs = new Set(def.questions.filter((q) => q.passage === p.id && q.ref !== undefined).map((q) => q.ref!));
              expect([...anchors].sort((a, b) => a - b)).toEqual([...refs].sort((a, b) => a - b));
            });
            // "No Change" is offered only for items about an underlined portion
            def.questions.filter((q) => q.choices[0] === '**No Change**').forEach((q) => expect(q.ref, q.id).toBeDefined());
          });
        }

        it('has a balanced answer key', () => {
          const counts = [0, 0, 0, 0];
          def.questions.forEach((q) => counts[q.answer]++);
          const n = def.questions.length;
          counts.forEach((c) => {
            expect(c / n).toBeGreaterThanOrEqual(0.15);
            expect(c / n).toBeLessThanOrEqual(0.35);
          });
        });
      });
    }
  }

  it('renders every math expression without KaTeX errors', () => {
    let count = 0;
    for (const exam of EXAMS) for (const def of exam.sections) {
      for (const src of allMarkup(def)) {
        walk(parseMarkup(src), (n) => {
          if (typeof n !== 'string' && n.t === 'm') {
            count++;
            expect(() => katex.renderToString(n.tex, { throwOnError: true }), `${def.id}: ${n.tex}`).not.toThrow();
          }
        });
      }
    }
    expect(count).toBeGreaterThan(200);
  });

  it('leaves no stray markup delimiters in rendered text', () => {
    for (const exam of EXAMS) for (const def of exam.sections) {
      for (const src of allMarkup(def)) {
        walk(parseMarkup(src), (n) => {
          if (typeof n === 'string') {
            expect(n.includes('[['), `${def.id}: ${src.slice(0, 60)}`).toBe(false);
            expect(n.includes('**'), `${def.id}: ${src.slice(0, 60)}`).toBe(false);
            expect(/\$/.test(n) && !/\$\d/.test(n), `unescaped $ in ${def.id}: ${src.slice(0, 60)}`).toBe(false);
          }
        });
      }
    }
  });
});
