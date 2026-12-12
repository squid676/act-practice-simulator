import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Attempt, FigureSpec, SectionDef, SectionProgress } from '../types';
import { resolveSection } from '../content';
import { getData, setData, useAppData } from '../lib/storage';
import { endBreak, formatClock, getAttempt, submitSection, tick, timeLimitSec, updateProgress } from '../lib/session';
import { DriverHeader, type ToolKey } from './Header';
import { IndexPane, type IndexFilter } from './IndexPane';
import { Choices, InfoPage, PassageView, QuestionBlock, WritingPage, landmarkFor, pageCount, useScrollToAnchor } from './ItemView';
import { LineReader, Magnifier, ZoomDialog, selectionToRange, useUserHighlights } from './Tools';
import { Calculator } from './Calculator';
import { ChevLeft, ChevRight, IconBookmark, IconCalc, IconEraser, IconHelpCircle, IconMarker, IconMenu, IconSignal, Wordmark } from '../components/icons';
import { BREAK_RULES, HELP_SCREEN } from '../content/gateway';

const recoveredShown = new Set<string>();

type Dialog =
  | { kind: 'end' }
  | { kind: 'warn'; minutes: 5 | 1 }
  | { kind: 'timeup'; title: string }
  | { kind: 'recovered'; remaining: number | null }
  | null;

const NO_TOOLS: Record<ToolKey, boolean> = { eliminator: false, masking: false, calculator: false, highlighter: false, linereader: false, magnifier: false };

export function Driver({ attemptId, onExit }: { attemptId: string; onExit: () => void }) {
  const data = useAppData();
  const attempt = getAttempt(data, attemptId);
  const sid = attempt?.sequence[attempt.current];
  const def = attempt && sid ? resolveSection(attempt, sid) : undefined;
  const prog = sid ? attempt?.sections[sid] : undefined;

  const [dialog, setDialog] = useState<Dialog>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const [indexFilter, setIndexFilter] = useState<IndexFilter>('all');
  const [indexW, setIndexW] = useState(() => Math.round((window.innerWidth - 115) / 2));
  const [tools, setTools] = useState<Record<ToolKey, boolean>>(NO_TOOLS);
  const [timerHidden, setTimerHidden] = useState(false);
  const [zoomFig, setZoomFig] = useState<FigureSpec | null>(null);
  const [paused, setPaused] = useState(false);
  // Test-day screen per ACT's Gateway Quick Tool Guide: Help Screen page and keyboard zoom.
  const [helpOpen, setHelpOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  // Set when this screen auto-submits a section, so the notice survives the store's synchronous re-render.
  const expiredRef = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const passageRef = useRef<HTMLDivElement>(null);

  // Recovery prompt: first time this attempt is opened in this app session while a section is mid-way.
  useEffect(() => {
    if (!attempt || !prog || recoveredShown.has(attemptId)) return;
    recoveredShown.add(attemptId);
    if (attempt.phase === 'section' && prog.timerStarted && !prog.submitted && (prog.elapsedSec > 0 || Object.keys(prog.answers).length > 0)) {
      setPaused(true);
      setDialog({ kind: 'recovered', remaining: prog.remainingSec });
    }
  }, [attemptId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset per-section UI when the section changes.
  useEffect(() => { setTools(NO_TOOLS); setIndexOpen(false); setIndexFilter('all'); setHelpOpen(false); }, [sid]);

  // Ctrl/Cmd + and − zoom the testing screen; Ctrl/Cmd 0 resets (Quick Tool Guide).
  useEffect(() => {
    const steps = [0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
    const k = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const dir = e.key === '=' || e.key === '+' ? 1 : e.key === '-' || e.key === '_' ? -1 : e.key === '0' ? 0 : null;
      if (dir === null) return;
      e.preventDefault();
      setZoom((z) => {
        if (dir === 0) return 1;
        const i = steps.findIndex((v) => Math.abs(v - z) < 0.01);
        return steps[Math.max(0, Math.min(steps.length - 1, (i < 0 ? 4 : i) + dir))];
      });
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  // If time already ran out (e.g. app was closed at 0:00), auto-submit.
  useEffect(() => {
    if (attempt?.phase === 'section' && prog && prog.remainingSec === 0 && !prog.submitted && prog.timerStarted) {
      const title = def?.title ?? 'This';
      expiredRef.current = title;
      submitSection(attemptId, true);
      setDialog({ kind: 'timeup', title });
    }
  }, [attempt?.phase, prog?.remainingSec, prog?.submitted]); // eslint-disable-line react-hooks/exhaustive-deps

  // Drift-corrected 1-second clock.
  useEffect(() => {
    if (!attempt || attempt.status !== 'in-progress' || paused) return;
    let last = performance.now();
    let acc = 0;
    const h = window.setInterval(() => {
      const now = performance.now();
      acc += now - last; last = now;
      while (acc >= 1000) {
        acc -= 1000;
        const r = tick(attemptId);
        if (r.warn) setDialog((d) => (d?.kind === 'end' || d === null || d?.kind === 'warn' ? { kind: 'warn', minutes: r.warn! } : d));
        if (r.expired) {
          const a = getAttempt(getData(), attemptId);
          const s = a && resolveSection(a, a.sequence[a.current]);
          expiredRef.current = s?.title ?? 'This';
          submitSection(attemptId, true);
          setDialog({ kind: 'timeup', title: s?.title ?? 'This' });
          acc = 0;
          break;
        }
      }
    }, 200);
    return () => window.clearInterval(h);
  }, [attemptId, attempt?.status, paused]);

  const setPage = useCallback((p: number) => {
    if (!def || !prog) return;
    const n = pageCount(def, prog);
    const page = Math.max(0, Math.min(n - 1, p));
    updateProgress(attemptId, def.id, (x) => ({ ...x, page, timerStarted: x.timerStarted || page >= 1 }));
  }, [attemptId, def, prog]);

  const curQ = useMemo(() => {
    if (!def || !prog || def.subject === 'writing' || prog.page < 2) return undefined;
    const id = prog.questionIds[prog.page - 2];
    return def.questions.find((q) => q.id === id);
  }, [def, prog]);
  const passage = curQ?.passage ? def?.passages.find((p) => p.id === curQ.passage) : undefined;

  useScrollToAnchor(passageRef, `${passage?.id}:${curQ?.id}`, curQ?.ref);
  useUserHighlights(rootRef, prog?.highlights ?? {});

  // Highlighter: while it is on, selecting text highlights it (Quick Tool Guide).
  useEffect(() => {
    if (!tools.highlighter || !def) return;
    const up = () => {
      const r = selectionToRange();
      if (!r) return;
      updateProgress(attemptId, def.id, (x) => ({ ...x, highlights: { ...x.highlights, [r.key]: [...(x.highlights[r.key] ?? []), { start: r.start, end: r.end }] } }));
      window.getSelection()?.removeAllRanges();
    };
    document.addEventListener('mouseup', up);
    return () => document.removeEventListener('mouseup', up);
  }, [tools.highlighter, attemptId, def]);

  // Keyboard shortcuts: Ctrl+Alt+I index, Ctrl+Alt+F flag, Alt+→ / Alt+← next/prev
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (dialog || zoomFig) return;
      if (!attempt || attempt.phase !== 'section' || !def || !prog) return;
      if (e.ctrlKey && e.altKey && e.code === 'KeyI') { e.preventDefault(); if (prog && prog.page > 0) setIndexOpen((o) => !o); }
      if (e.ctrlKey && e.altKey && e.code === 'KeyF') { e.preventDefault(); toggleFlag(); }
      if (e.altKey && !e.ctrlKey && e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.altKey && !e.ctrlKey && e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (!attempt || !def) return <div style={{ padding: 40 }}>This practice session could not be found. <button className="gw-link" onClick={onExit}>Return to dashboard</button></div>;

  if (attempt.phase === 'break') return <BreakScreen attempt={attempt} onContinue={() => endBreak(attemptId)} dialog={dialog} clearDialog={() => { expiredRef.current = null; setDialog(null); }} />;
  if (attempt.phase === 'done' || !def || !prog) {
    const timeUpTitle = dialog?.kind === 'timeup' ? dialog.title : expiredRef.current;
    return timeUpTitle ? (
      <div className="utd"><TimeUpDialog title={timeUpTitle} onOk={() => { expiredRef.current = null; setDialog(null); onExit(); }} /></div>
    ) : <DoneRedirect onExit={onExit} />;
  }

  const n = pageCount(def, prog);
  const page = prog.page;
  const isWriting = def.subject === 'writing';
  const totalItems = isWriting ? 1 : prog.questionIds.length;
  const answered = isWriting ? ((prog.essay ?? '').trim() ? 1 : 0) : prog.questionIds.filter((id) => prog.answers[id] !== undefined).length;
  const flaggedCount = prog.questionIds.filter((id) => prog.flags[id]).length + (isWriting && prog.flags['essay'] ? 1 : 0);
  const flagKey = isWriting ? (page === 3 ? 'essay' : null) : curQ?.id ?? null;
  const flagged = flagKey ? !!prog.flags[flagKey] : false;
  const isItemPage = isWriting ? page >= 2 : page >= 2;

  function next() {
    if (!def || !prog) return;
    if (helpOpen) { setHelpOpen(false); return; }
    if (prog.page >= pageCount(def, prog) - 1) setDialog({ kind: 'end' });
    else setPage(prog.page + 1);
  }
  function prev() { if (helpOpen) return; if (prog && prog.page > 0) setPage(prog.page - 1); }
  function toggleFlag() {
    if (!def || !flagKey) return;
    updateProgress(attemptId, def.id, (x) => ({ ...x, flags: { ...x.flags, [flagKey]: !x.flags[flagKey] } }));
  }

  // The Tools menu holds the answer eliminator, answer masking, line reader, and magnifier; the highlighter and
  // calculator have their own buttons (Quick Tool Guide). Eliminator and masking apply to multiple-choice items only.
  const toolList: ToolKey[] = !isItemPage || isWriting || helpOpen ? ['linereader', 'magnifier'] : ['eliminator', 'masking', 'linereader', 'magnifier'];

  // Highlight keys on the current screen, for Clear / Clear Highlights.
  const screenKeys = page === 0 ? [`info:${def.id}`] : page === 1 ? [`instr:${def.id}`]
    : isWriting ? [`w:${def.id}:${page === 2 ? 'plan' : 'item'}`]
    : [passage ? `p:${passage.id}` : '', curQ ? `q:${curQ.id}` : ''];
  const canClear = screenKeys.some((k) => (prog.highlights[k]?.length ?? 0) > 0);
  const clearScreenHighlights = () => {
    const keys = [...(rootRef.current?.querySelectorAll('[data-hlkey]') ?? [])].map((e) => e.getAttribute('data-hlkey')!);
    updateProgress(attemptId, def.id, (x) => { const h = { ...x.highlights }; keys.forEach((k) => delete h[k]); return { ...x, highlights: h }; });
  };
  const toolButtons = (
    <>
      <button className={`utd-hbtn${helpOpen ? ' on' : ''}`} aria-pressed={helpOpen} onClick={() => setHelpOpen((o) => !o)}><IconHelpCircle /> Help Screen</button>
      {def.calculator && (
        <button className={`utd-hbtn${tools.calculator ? ' on' : ''}`} aria-pressed={tools.calculator} disabled={!isItemPage || helpOpen}
          title="Available during the math test" onClick={() => setTools((t) => ({ ...t, calculator: !t.calculator }))}><IconCalc /> Calculator</button>
      )}
      <button className={`utd-hbtn${tools.highlighter ? ' on' : ''}`} aria-pressed={tools.highlighter} disabled={helpOpen}
        onClick={() => setTools((t) => ({ ...t, highlighter: !t.highlighter }))}><IconMarker /> Highlighter</button>
      <button className="utd-hbtn" disabled={!canClear || helpOpen} onClick={clearScreenHighlights}><IconEraser /> Clear Highlights</button>
    </>
  );
  const landmark = helpOpen ? 'Help Screen' : landmarkFor(def, page);

  const onTool = (t: ToolKey) => setTools((s) => ({ ...s, [t]: !s[t] }));

  const contrast = data.settings.contrast;
  const blurred = !!dialog;

  const content = (() => {
    if (helpOpen) return <div className="utd-single"><HelpScreenView /></div>;
    if (page === 0) return <div className="utd-single"><InfoPage def={def} which="info" count={totalItems} limitSec={timeLimitSec(def, attempt.mode)} /></div>;
    if (page === 1) return <div className="utd-single"><InfoPage def={def} which="instructions" count={totalItems} limitSec={timeLimitSec(def, attempt.mode)} /></div>;
    if (isWriting) {
      return (
        <div className="utd-single">
          <WritingPage def={def} planning={page === 2} essay={prog.essay}
            onEssay={(s) => updateProgress(attemptId, def.id, (x) => ({ ...x, essay: s }))} />
        </div>
      );
    }
    if (!curQ) return null;
    const choices = (
      <Choices
        q={curQ}
        chosen={prog.answers[curQ.id]}
        onChoose={(i) => updateProgress(attemptId, def.id, (x) => ({ ...x, answers: { ...x.answers, [curQ.id]: i } }))}
        eliminated={prog.eliminated[curQ.id] ?? []}
        onToggleElim={(i) => updateProgress(attemptId, def.id, (x) => {
          const cur = x.eliminated[curQ.id] ?? [];
          const nextE = cur.includes(i) ? cur.filter((v) => v !== i) : [...cur, i];
          const answers = { ...x.answers };
          if (!cur.includes(i) && answers[curQ.id] === i) delete answers[curQ.id]; // eliminating the selected choice clears it
          return { ...x, eliminated: { ...x.eliminated, [curQ.id]: nextE }, answers };
        })}
        tools={{ eliminator: tools.eliminator, masking: tools.masking }}
      />
    );
    if (passage) {
      return (
        <>
          <div className="utd-passage" ref={passageRef} key={passage.id}>
            <PassageView p={passage} activeRef={curQ.ref} underline={def.subject === 'english'} onZoom={setZoomFig} />
          </div>
          <div className="utd-question">
            <QuestionBlock q={curQ} sectionSubject={def.subject} onZoom={setZoomFig}>{choices}</QuestionBlock>
          </div>
        </>
      );
    }
    return (
      <div className="utd-single">
        <QuestionBlock q={curQ} sectionSubject={def.subject} onZoom={setZoomFig}>{choices}</QuestionBlock>
      </div>
    );
  })();

  return (
    <div className="utd" data-contrast={contrast} ref={rootRef}>
      <div id="driver-root" className={blurred ? 'utd-blur' : ''}
        style={zoom === 1 ? { position: 'absolute', inset: 0 } : { position: 'absolute', left: 0, top: 0, width: `${100 / zoom}vw`, height: `${100 / zoom}vh`, zoom }}>
        <DriverHeader
          answered={answered}
          total={totalItems}
          remaining={prog.remainingSec}
          timerHidden={timerHidden}
          onToggleTimer={() => setTimerHidden((h) => !h)}
          tools={toolList}
          activeTools={tools}
          onTool={onTool}
          contrast={contrast}
          onContrast={(id) => setData((d) => ({ ...d, settings: { ...d.settings, contrast: id } }))}
          onEnd={() => setDialog({ kind: 'end' })}
          extra={toolButtons}
        />
        <div className="utd-main">
          <section className="utd-panel" aria-label={landmark}>
            <div className="utd-panel-head">
              <span className="utd-landmark">{landmark}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Item counter: counts the information and instructions pages as well as the questions. */}
                <span className="utd-counter" aria-label="Item counter">{page + 1} of {n}</span>
                <button className={`utd-flag ${flagged ? 'on' : ''}`} onClick={toggleFlag} aria-pressed={flagged} disabled={!flagKey || helpOpen}>
                  <IconBookmark filled={flagged} /> Flag
                </button>
              </span>
            </div>
            <div className="utd-body" key={`${def.id}:${page}:${helpOpen ? 'help' : ''}`}>{content}</div>
            <div className="utd-panel-foot">
              <button className="utd-nav prev" onClick={prev} disabled={page === 0 || helpOpen}><ChevLeft /> Prev</button>
              <button className="utd-nav" onClick={next}>Next <ChevRight /></button>
            </div>
          </section>
          {indexOpen && (
            <IndexPane def={def} prog={prog} page={helpOpen ? -1 : page}
              onGo={(p) => { if (p < 0) setHelpOpen(true); else { setHelpOpen(false); setPage(p); } }}
              filter={indexFilter} setFilter={setIndexFilter} width={indexW} setWidth={setIndexW} />
          )}
        </div>
        <nav className="utd-rail" aria-label="Side Menu">
          <button className={`utd-rail-index ${indexOpen ? 'on' : ''}`} onClick={() => { if (page > 0) setIndexOpen((o) => !o); }}
            title="Toggles Index Panel visibility, keyboard shortcut Control + Alt + I" aria-pressed={indexOpen}>
            <IconMenu /> Index
          </button>
          <div className="utd-conn"><IconSignal /> CONNECTED</div>
        </nav>
      </div>

      {tools.linereader && <LineReader onClose={() => setTools((s) => ({ ...s, linereader: false }))} />}
      {tools.calculator && def.calculator && isItemPage && <Calculator memKey={`${attemptId}:${def.id}`} onClose={() => setTools((s) => ({ ...s, calculator: false }))} />}
      {tools.magnifier && <Magnifier targetId="driver-root" onClose={() => setTools((s) => ({ ...s, magnifier: false }))} />}
      {zoomFig && <ZoomDialog fig={zoomFig} onClose={() => setZoomFig(null)} />}

      {dialog?.kind === 'end' && (
        <div className="utd-modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(null); }}>
          <div className="utd-dialog" role="alertdialog" aria-labelledby="endt">
            <h2 id="endt">End Test Confirmation</h2>
            <button className="x" onClick={() => setDialog(null)} aria-label="Close">×</button>
            <p>
              There {totalItems - answered === 1 ? 'is' : 'are'} <strong>{totalItems - answered}</strong> unanswered question{totalItems - answered === 1 ? '' : 's'}.
              {totalItems - answered > 0 && <button className="utd-pillbtn" onClick={() => { setDialog(null); setIndexFilter('unanswered'); setIndexOpen(true); }}>Unanswered Review</button>}
            </p>
            <p>
              There {flaggedCount === 1 ? 'is' : 'are'} <strong>{flaggedCount}</strong> question{flaggedCount === 1 ? '' : 's'} flagged for review.
              {flaggedCount > 0 && <button className="utd-pillbtn" onClick={() => { setDialog(null); setIndexFilter('flagged'); setIndexOpen(true); }}>Flagged Review</button>}
            </p>
            <p>Are you sure you want to end the test? You will not be able to resume it.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="utd-btn danger" onClick={() => { setDialog(null); submitSection(attemptId, false); }}>Yes, End the Test</button>
              <button className="utd-btn ghost" onClick={() => setDialog(null)}>No, Don't End the Test</button>
            </div>
          </div>
        </div>
      )}
      {dialog?.kind === 'warn' && (
        <div className="utd-modal-back">
          <div className="utd-dialog" role="alertdialog" aria-labelledby="warnt">
            <h2 id="warnt">Time Reminder</h2>
            <p>You have <strong>{dialog.minutes} minute{dialog.minutes === 1 ? '' : 's'}</strong> remaining on this test. The timer is still running.</p>
            <button className="utd-btn primary" autoFocus onClick={() => setDialog(null)}>OK</button>
          </div>
        </div>
      )}
      {dialog?.kind === 'timeup' && <TimeUpDialog title={dialog.title} onOk={() => { expiredRef.current = null; setDialog(null); }} />}
      {dialog?.kind === 'recovered' && (
        <div className="utd-modal-back">
          <div className="utd-dialog" role="alertdialog" aria-labelledby="rect">
            <h2 id="rect">Session Restored</h2>
            <p>Your practice session was saved and has been restored: <strong>{def.title}</strong>, {landmarkFor(def, page)}. Your answers, flags, and highlights are intact.</p>
            {dialog.remaining !== null && <p>Time remaining: <strong>{formatClock(dialog.remaining)}</strong>. The timer is paused until you select Resume.</p>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="utd-btn primary" autoFocus onClick={() => { setDialog(null); setPaused(false); }}>Resume</button>
              <button className="utd-btn ghost" onClick={() => { setDialog(null); setPaused(false); onExit(); }}>Return to Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TimeUpDialog({ title, onOk }: { title: string; onOk: () => void }) {
  return (
    <div className="utd-modal-back">
      <div className="utd-dialog" role="alertdialog" aria-labelledby="tut">
        <h2 id="tut">Time Has Expired</h2>
        <p>Time is up for the {title} test. Your answers have been saved and submitted automatically.</p>
        <button className="utd-btn primary" autoFocus onClick={onOk}>OK</button>
      </div>
    </div>
  );
}

function DoneRedirect({ onExit }: { onExit: () => void }) {
  useEffect(() => { onExit(); }, [onExit]);
  return null;
}

/** Header used by the break screen. */
function PlainHeader({ right }: { right?: React.ReactNode }) {
  return (
    <header className="utd-header">
      <div className="utd-wordmark" role="img" aria-label="ACT practice test simulator"><Wordmark /></div>
      <div className="utd-hcenter" />
      <div className="utd-hright">{right}</div>
    </header>
  );
}

function BreakScreen({ attempt, onContinue, dialog, clearDialog }: { attempt: Attempt; onContinue: () => void; dialog: Dialog; clearDialog: () => void }) {
  const nextDef = resolveSection(attempt, attempt.sequence[attempt.current]) as SectionDef;
  const left = attempt.breakRemainingSec ?? 0;
  const official = attempt.kind === 'official';
  return (
    <div className="utd">
      <div style={{ position: 'absolute', inset: 0 }} className={dialog ? 'utd-blur' : ''}>
        <PlainHeader right={<div className="utd-progress"><span className="lbl">Break time left</span><span className="val">{formatClock(left)}</span></div>} />
        <div className="utd-main" style={{ right: 0 }}>
          <section className="utd-panel" style={{ marginRight: 10 }}>
            <div className="utd-panel-head"><span className="utd-landmark">Break</span></div>
            <div className="utd-single" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
              <p style={{ fontSize: 28, lineHeight: '36px', margin: '0 0 12px' }}>{nextDef.subject === 'writing' ? 'Break Before the Writing Test' : 'Scheduled Break'}</p>
              <p style={{ fontSize: 56, lineHeight: '64px', fontVariantNumeric: 'tabular-nums', margin: '8px 0 20px', color: '#1C3245' }}>{formatClock(left)}</p>
              <p style={{ maxWidth: 640, margin: '0 0 10px' }}>The <strong>{nextDef.title}</strong> test opens when the break ends. Its timer starts when you move from the Information page to the Instructions page.</p>
              <ul className="utd-rules">{BREAK_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
              {official
                ? <button className="gw-link" style={{ marginTop: 14, fontSize: 13.5 }} onClick={onContinue}>End break early (on test day the break is not shortened)</button>
                : <button className="utd-btn primary" style={{ marginTop: 18 }} onClick={onContinue}>Continue to {nextDef.title}</button>}
            </div>
          </section>
        </div>
      </div>
      {dialog?.kind === 'timeup' && <TimeUpDialog title={dialog.title} onOk={clearDialog} />}
    </div>
  );
}

function HelpScreenView() {
  return (
    <div className="utd-content">
      <p><strong>Help Screen</strong></p>
      <p>This page describes the tools, buttons, and information fields on the testing screen. Select <strong>Next</strong> or <strong>Help Screen</strong> to return to where you were.</p>
      <dl className="utd-helplist">
        {HELP_SCREEN.map((h) => (<div key={h.term}><dt>{h.term}</dt><dd>{h.text}</dd></div>))}
      </dl>
    </div>
  );
}

export type { SectionProgress };
