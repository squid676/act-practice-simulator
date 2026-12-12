import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FigureSpec } from '../types';
import { resolveSection } from '../content';
import { useAppData } from '../lib/storage';
import { getAttempt } from '../lib/session';
import { scoreSection } from '../lib/scoring';
import { plainText, Rich } from '../lib/richtext';
import { Choices, PassageView, QuestionBlock, WritingPage, useScrollToAnchor } from '../driver/ItemView';
import { ZoomDialog } from '../driver/Tools';
import { ChevLeft, ChevRight, IconBookmark } from '../components/icons';
import type { Route } from '../App';

type Filter = 'all' | 'incorrect' | 'unanswered' | 'flagged' | 'correct';
const LETTERS = ['A', 'B', 'C', 'D'];

/** Read-only answer review in the test-driver look. Only reachable after a sitting has ended. */
export function Review({ attemptId, sectionId, index, go }: { attemptId: string; sectionId: string; index: number; go: (r: Route) => void }) {
  const data = useAppData();
  const a = getAttempt(data, attemptId);
  const def = a ? resolveSection(a, sectionId) : undefined;
  const prog = a?.sections[sectionId];
  const [cur, setCur] = useState(index);
  const [filter, setFilter] = useState<Filter>('all');
  const [zoomFig, setZoomFig] = useState<FigureSpec | null>(null);
  const passageRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const back = () => go({ name: 'results', attemptId });

  const score = useMemo(() => (def && prog && def.subject !== 'writing' ? scoreSection(def, prog) : null), [def, prog]);
  const item = score?.items[cur];
  const passage = item?.q.passage ? def?.passages.find((p) => p.id === item.q.passage) : undefined;
  useScrollToAnchor(passageRef, `${passage?.id}:${item?.q.id}`, item?.q.ref);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (zoomFig || !score) return;
      if (e.key === 'ArrowRight' && e.altKey) { e.preventDefault(); setCur((c) => Math.min(score.items.length - 1, c + 1)); }
      if (e.key === 'ArrowLeft' && e.altKey) { e.preventDefault(); setCur((c) => Math.max(0, c - 1)); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [score, zoomFig]);

  useLayoutEffect(() => {
    const el = listRef.current?.querySelector('[data-cur="1"]') as HTMLElement | null;
    if (el && listRef.current) {
      const l = listRef.current;
      if (el.offsetTop < l.scrollTop || el.offsetTop > l.scrollTop + l.clientHeight - 60) l.scrollTop = el.offsetTop - l.offsetTop - 8;
    }
  }, [cur, filter]);

  if (!a || !def || !prog) return <div style={{ padding: 40 }}>This review is not available. <button className="gw-link" onClick={() => go({ name: 'dashboard' })}>Return to dashboard</button></div>;
  if (a.status === 'in-progress' || !prog.submitted) {
    return <div style={{ padding: 40 }}>Answers and explanations are shown only after the sitting has ended. <button className="gw-link" onClick={back}>Back</button></div>;
  }

  const header = (
    <header className="utd-header">
      <div className="utd-wordmark"><b>PRACTICE</b><span>TEST DAY SIMULATOR</span></div>
      <div className="utd-hcenter" style={{ color: '#fff', fontWeight: 700, fontSize: 17 }}>Answer Review · {def.title}</div>
      <div className="utd-hright">
        <button className="utd-hbtn" onClick={back} style={{ border: '1px solid #C9CFD4' }}>‹ Back to Results</button>
      </div>
    </header>
  );

  if (def.subject === 'writing') {
    return (
      <div className="utd" data-contrast="default">
        {header}
        <div className="utd-main" style={{ right: 0 }}>
          <section className="utd-panel" style={{ marginRight: 10 }}>
            <div className="utd-panel-head"><span className="utd-landmark">Question 1 · Your essay (read-only)</span></div>
            <div className="utd-body"><div className="utd-single"><WritingPage def={def} planning={false} essay={prog.essay} readOnly /></div></div>
          </section>
        </div>
      </div>
    );
  }

  const items = score!.items;
  const shown = items.map((r, i) => ({ r, i })).filter(({ r }) =>
    filter === 'all' ? true : filter === 'incorrect' ? r.chosen !== undefined && !r.correct : filter === 'unanswered' ? r.chosen === undefined
      : filter === 'flagged' ? r.flagged : r.correct);
  const counts = {
    all: items.length,
    incorrect: items.filter((r) => r.chosen !== undefined && !r.correct).length,
    unanswered: items.filter((r) => r.chosen === undefined).length,
    flagged: items.filter((r) => r.flagged).length,
    correct: items.filter((r) => r.correct).length,
  };
  const r = item!;
  const status = r.correct ? { t: 'Correct', c: '#1E7B34' } : r.chosen === undefined ? { t: 'Unanswered', c: '#6E757C' } : { t: 'Incorrect', c: '#A3241B' };

  const questionPane = (
    <QuestionBlock q={r.q} sectionSubject={def.subject} onZoom={setZoomFig}>
      <Choices q={r.q} chosen={r.chosen} eliminated={[]} tools={{ eliminator: false, masking: false }} review />
      <div className="explain" role="note" aria-label="Explanation">
        <div style={{ fontWeight: 700, marginBottom: 4 }}>
          Correct answer: {LETTERS[r.q.answer]}
          {r.chosen !== undefined && !r.correct && <span style={{ fontWeight: 400 }}> · You chose {LETTERS[r.chosen]}</span>}
          <span style={{ fontWeight: 400, color: '#555' }}> · {r.q.category}</span>
        </div>
        <Rich text={r.q.explanation} />
      </div>
    </QuestionBlock>
  );

  return (
    <div className="utd" data-contrast="default">
      {header}
      <div className="utd-main" style={{ right: 0 }}>
        <section className="utd-panel" aria-label={`Item ${r.number}`}>
          <div className="utd-panel-head">
            <span className="utd-landmark" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              Item {r.number}
              <span style={{ fontSize: 14, fontWeight: 700, color: status.c }}>{status.t}</span>
              {r.flagged && <span style={{ color: '#932F1F', display: 'inline-flex', fontSize: 14, gap: 4, alignItems: 'center' }}><IconBookmark filled /> Flagged</span>}
            </span>
          </div>
          <div className="utd-body" key={r.q.id}>
            {passage ? (
              <>
                <div className="utd-passage" ref={passageRef}><PassageView p={passage} activeRef={r.q.ref} underline={def.subject === 'english'} onZoom={setZoomFig} /></div>
                <div className="utd-question">{questionPane}</div>
              </>
            ) : <div className="utd-single">{questionPane}</div>}
          </div>
          <div className="utd-panel-foot">
            <button className="utd-nav prev" onClick={() => setCur((c) => Math.max(0, c - 1))} disabled={cur === 0}><ChevLeft /> Prev</button>
            <button className="utd-nav" onClick={() => setCur((c) => Math.min(items.length - 1, c + 1))} disabled={cur === items.length - 1}>Next <ChevRight /></button>
          </div>
        </section>
        <aside className="utd-index" style={{ width: 340 }} aria-label="Items">
          <div className="utd-index-top" style={{ flexWrap: 'wrap', height: 'auto', padding: '10px 10px 8px 20px', gap: 6 }}>
            {(['all', 'incorrect', 'unanswered', 'flagged', 'correct'] as Filter[]).map((f) => (
              <button key={f} className="utd-filterbtn" style={{ height: 30, fontSize: 13, padding: '0 8px', background: filter === f ? '#1C3245' : undefined, color: filter === f ? '#fff' : undefined }}
                onClick={() => setFilter(f)} aria-pressed={filter === f}>
                {f[0].toUpperCase() + f.slice(1)} ({counts[f]})
              </button>
            ))}
          </div>
          <ul className="utd-index-list" ref={listRef}>
            {shown.map(({ r: x, i }) => (
              <li key={x.q.id} className={`utd-ientry ${i === cur ? 'cur' : ''}`} data-cur={i === cur ? '1' : undefined} onClick={() => setCur(i)}
                role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setCur(i); }}>
                <div className="utd-ientry-h" style={{ padding: '8px 12px' }}>
                  {x.flagged && <span style={{ color: '#932F1F', display: 'inline-flex' }}><IconBookmark filled /></span>}
                  Item {x.number}
                  <span style={{ marginLeft: 'auto', fontSize: 13, color: x.correct ? '#1E7B34' : x.chosen === undefined ? '#6E757C' : '#A3241B' }}>
                    {x.correct ? '✓ Correct' : x.chosen === undefined ? '— Unanswered' : `✗ ${LETTERS[x.chosen]} → ${LETTERS[x.q.answer]}`}
                  </span>
                </div>
                <div className="utd-ientry-b" style={{ padding: '8px 14px', minHeight: 0 }}><span className="s">{x.q.stem ? plainText(x.q.stem) : x.q.choices.map((c) => plainText(c)).join(' / ')}</span></div>
              </li>
            ))}
            {shown.length === 0 && <li style={{ padding: 16, color: '#4A4F54' }}>No items match this filter.</li>}
          </ul>
        </aside>
      </div>
      {zoomFig && <ZoomDialog fig={zoomFig} onClose={() => setZoomFig(null)} />}
    </div>
  );
}
