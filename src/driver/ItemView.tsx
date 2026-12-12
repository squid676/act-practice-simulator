import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FigureSpec, Passage, PassageBlock, Question, SectionDef, SectionProgress, TableSpec } from '../types';
import { Rich, plainText } from '../lib/richtext';
import { IconEye, IconEyeOff, IconX, IconZoom } from '../components/icons';

export interface ToolState {
  eliminator: boolean;
  masking: boolean;
}

export function TableView({ t }: { t: TableSpec }) {
  return (
    <table className="utd-table">
      <thead>
        {t.title && (
          <tr><th colSpan={t.headers.length}><Rich text={t.title} /></th></tr>
        )}
        <tr>{t.headers.map((h, i) => <th key={i}><Rich text={h} /></th>)}</tr>
      </thead>
      <tbody>
        {t.rows.map((r, ri) => (
          <tr key={ri}>{r.map((c, ci) => <td key={ci} style={{ textAlign: t.align?.[ci] ?? 'left' }}><Rich text={c} /></td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

export function FigureView({ f, onZoom }: { f: FigureSpec; onZoom?: (f: FigureSpec) => void }) {
  return (
    <div className="utd-figure">
      {onZoom && (
        <button className="utd-zoom" onClick={() => onZoom(f)} aria-label={`Zoom: ${f.alt}`}>
          <IconZoom /> Zoom
        </button>
      )}
      <div style={{ width: f.width ?? 230 }} role="img" aria-label={f.alt}>{f.render()}</div>
      {f.caption && <div style={{ marginTop: 6 }}><Rich text={f.caption} /></div>}
    </div>
  );
}

function Block({ b, activeRef, underline, onZoom }: { b: PassageBlock; activeRef?: number; underline: boolean; onZoom?: (f: FigureSpec) => void }) {
  if (typeof b === 'string') return <p className="p"><Rich text={b} opts={{ activeRef, underline }} /></p>;
  if (b.kind === 'subhead') return <p className="subhead"><Rich text={b.text} /></p>;
  if (b.kind === 'table') return <TableView t={b.table} />;
  return (
    <div>
      {b.label && <p className="p"><Rich text={b.label} /></p>}
      <FigureView f={b.figure} onZoom={onZoom} />
    </div>
  );
}

export function PassageView({ p, activeRef, underline, onZoom }: { p: Passage; activeRef?: number; underline: boolean; onZoom?: (f: FigureSpec) => void }) {
  return (
    <div data-hlkey={`p:${p.id}`} className="utd-content">
      {p.title && <p className="ptitle"><Rich text={p.title} /></p>}
      {(p.genre || p.intro) && (
        <p className="p">
          {p.genre && <strong>{p.genre}: </strong>}
          {p.intro && <Rich text={p.intro} />}
        </p>
      )}
      {p.blocks.map((b, i) => <Block key={i} b={b} activeRef={activeRef} underline={underline} onZoom={onZoom} />)}
    </div>
  );
}

const LETTERS = ['A', 'B', 'C', 'D'];

function XOverlay() {
  return (
    <svg className="x" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden>
      <path d="M0 0 L100 20 M0 20 L100 0" stroke="#868E96" strokeWidth="1.2" vectorEffect="non-scaling-stroke" fill="none" />
    </svg>
  );
}

export function Choices({ q, chosen, onChoose, eliminated, onToggleElim, tools, review }: {
  q: Question; chosen?: number; onChoose?: (i: number) => void; eliminated: number[]; onToggleElim?: (i: number) => void;
  tools: ToolState; review?: boolean;
}) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  useEffect(() => setRevealed({}), [q.id, tools.masking]);
  const showElim = tools.eliminator && !review;
  const showMask = tools.masking && !review;
  const help = [
    showElim && 'Answer Eliminator: select ✕ beside a choice to cross it out; select it again to restore the choice.',
    showMask && 'Answer Masking: each choice is covered; select the eye button beside a choice to uncover it.',
  ].filter(Boolean).join(' ');
  return (
    <div className="utd-choices" role="radiogroup" aria-label="Answer choices">
      {(showElim || showMask) && (
        <div className="help-row"><button className="utd-help" title={help} aria-label="Help">?</button></div>
      )}
      {q.choices.map((c, i) => {
        const elim = eliminated.includes(i) && !review;
        const masked = showMask && !revealed[i];
        const isAns = q.answer === i;
        const id = `${q.id}-c${i}`;
        return (
          <div key={i} className={`utd-choice${elim ? ' elim' : ''}${masked ? ' masked' : ''}`}>
            <label className="utd-choice-main" htmlFor={id}>
              <input
                id={id}
                type="radio"
                name={`q-${q.id}`}
                checked={chosen === i}
                aria-label={masked ? `Choice ${LETTERS[i]} (hidden)` : `${LETTERS[i]}. ${plainText(c)}`}
                disabled={review || elim || masked}
                onChange={() => onChoose?.(i)}
              />
              <span className="lbl">
                <span className="ltr">{LETTERS[i]}.</span>
                <span className="txt">
                  <Rich text={c} />
                  {review && isAns && <strong className="review-correct" style={{ marginLeft: 10 }}>✓ Correct answer</strong>}
                  {review && chosen === i && !isAns && <strong className="review-wrong" style={{ marginLeft: 10 }}>✗ Your answer</strong>}
                  {review && chosen === i && isAns && <strong className="review-correct" style={{ marginLeft: 6 }}>(your answer)</strong>}
                </span>
                {elim && !masked && <XOverlay />}
                {masked && <span className="mask" aria-hidden />}
              </span>
            </label>
            {(showElim || showMask) && (
              <span className="tbtns">
                {showElim && (
                  <button className={`utd-tbtn${elim ? ' on' : ''}`} aria-pressed={elim} aria-label={elim ? `Restore choice ${LETTERS[i]}` : `Eliminate choice ${LETTERS[i]}`}
                    onClick={() => onToggleElim?.(i)}>
                    <IconX size={12} />
                  </button>
                )}
                {showMask && (
                  <button className={`utd-tbtn${revealed[i] ? ' on' : ''}`} aria-pressed={!!revealed[i]} aria-label={revealed[i] ? `Hide choice ${LETTERS[i]}` : `Reveal choice ${LETTERS[i]}`}
                    onClick={() => setRevealed((r) => ({ ...r, [i]: !r[i] }))}>
                    {revealed[i] ? <IconEye size={16} /> : <IconEyeOff size={16} />}
                  </button>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function QuestionBlock({ q, sectionSubject, onZoom, children }: { q: Question; sectionSubject: string; onZoom?: (f: FigureSpec) => void; children: React.ReactNode }) {
  return (
    <div className="utd-content">
      <div data-hlkey={`q:${q.id}`}>
        {q.stem && <p className={q.figure || q.table ? '' : 'utd-stem'} style={q.figure || q.table ? { margin: '0 0 22px' } : undefined}><Rich text={q.stem} /></p>}
        {q.table && <TableView t={q.table} />}
        {q.figure && <FigureView f={q.figure} onZoom={onZoom} />}
        {q.stemAfter && <p className="utd-stem-after" style={{ marginTop: 0 }}><Rich text={q.stemAfter} /></p>}
        {(q.figure || q.table) && !q.stemAfter && <div style={{ height: 10 }} />}
      </div>
      {children}
      {sectionSubject === 'english' ? null : null}
    </div>
  );
}

/** Scrolls the passage pane so the active anchor is visible (like the observed driver). */
export function useScrollToAnchor(paneRef: React.RefObject<HTMLDivElement>, key: string, activeRef?: number) {
  useLayoutEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    if (activeRef === undefined) return;
    const el = pane.querySelector('[data-active="1"]') as HTMLElement | null;
    if (el) {
      const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 8;
      pane.scrollTop = Math.max(0, top);
    }
  }, [key, activeRef]);
}

const NUM_WORDS: Record<number, string> = { 20: 'twenty', 25: 'twenty-five', 30: 'thirty', 35: 'thirty-five', 40: 'forty', 45: 'forty-five', 50: 'fifty' };

/** "forty minutes" for the official limit, digits for other lengths, or untimed wording. */
export function timeWords(limitSec: number | null): string {
  if (limitSec === null) return 'as much time as you need (untimed practice)';
  const m = Math.round(limitSec / 60);
  return `${NUM_WORDS[m] ?? m} minute${m === 1 ? '' : 's'}`;
}

export function InfoPage({ def, which, count, limitSec }: { def: SectionDef; which: 'info' | 'instructions'; count: number; limitSec: number | null }) {
  if (which === 'info') {
    return (
      <div className="utd-content" data-hlkey={`info:${def.id}`}>
        <p><strong>{def.title} Test Directions</strong></p>
        {def.directions.map((d, i) => <p key={i}><Rich text={d} /></p>)}
      </div>
    );
  }
  return (
    <div className="utd-content" data-hlkey={`instr:${def.id}`}>
      {def.instructions.map((d, i) => <p key={i}><Rich text={d.replace('{n}', String(count)).replace('{time}', timeWords(limitSec))} /></p>)}
      {def.instructionsList && (
        <ol style={{ listStyle: 'decimal', paddingLeft: 40, margin: '-6px 0 16px' }}>
          {def.instructionsList.map((d, i) => <li key={i}><Rich text={d} /></li>)}
        </ol>
      )}
      {def.subject !== 'writing' && <p>Select the <strong>Next</strong> button to proceed.</p>}
    </div>
  );
}

export function WritingPage({ def, planning, essay, onEssay, readOnly }: { def: SectionDef; planning: boolean; essay?: string; onEssay?: (s: string) => void; readOnly?: boolean }) {
  const w = def.writing!;
  return (
    <div className="utd-content utd-writing" data-hlkey={`w:${def.id}:${planning ? 'plan' : 'item'}`}>
      <h3>{w.title}</h3>
      <p><Rich text={w.intro} /></p>
      <p><em>Read and carefully consider these perspectives. Each suggests a particular way of thinking about the issue above.</em></p>
      <table className="utd-persp">
        <thead>
          <tr><th>Perspective One</th><th style={{ border: 0 }} /><th>Perspective Two</th><th style={{ border: 0 }} /><th>Perspective Three</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><Rich text={w.perspectives[0]} /></td><td className="gap" />
            <td><Rich text={w.perspectives[1]} /></td><td className="gap" />
            <td><Rich text={w.perspectives[2]} /></td>
          </tr>
        </tbody>
      </table>
      <div className="utd-task">
        <h4>Essay Task</h4>
        <p style={{ marginBottom: 6 }}><Rich text={w.task[0]} /></p>
        <ul>{w.task.slice(1, w.task.length > 2 ? -1 : undefined).map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>
        {w.task.length > 2 && <p style={{ margin: '8px 0 0' }}><Rich text={w.task[w.task.length - 1]} /></p>}
      </div>
      {planning ? (
        <p style={{ marginTop: 20 }}><strong>Planning:</strong> Use this page (and your scratch paper) to plan. You will write your essay on the next screen. Select <strong>Next</strong> when you are ready to write.</p>
      ) : (
        <div style={{ marginTop: 8 }}>
          <p style={{ marginBottom: 8 }}>Type your essay in the box below.</p>
          <textarea
            className="utd-essay"
            aria-label="Essay response"
            value={essay ?? ''}
            readOnly={readOnly}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            onChange={(e) => onEssay?.(e.target.value)}
          />
        </div>
      )}
    </div>
  );
}

export function pageCount(def: SectionDef, prog: SectionProgress) {
  return def.subject === 'writing' ? 4 : 2 + prog.questionIds.length;
}

/** Screen name for a page. Items are named "Question N", as in the ACT Gateway Quick Tool Guide. */
export function landmarkFor(def: SectionDef, page: number) {
  const item = 'Question';
  if (page === 0) return 'Information';
  if (page === 1) return 'Instructions';
  if (def.subject === 'writing') return page === 2 ? 'Planning' : `${item} 1`;
  return `${item} ${page - 1}`;
}
