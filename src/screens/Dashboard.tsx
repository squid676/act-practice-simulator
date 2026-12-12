import { useMemo, useRef, useState } from 'react';
import type { Attempt, AttemptKind, CustomSection, ExamDef, Mode, SectionDef, Subject } from '../types';
import { EXAMS, PACE_SEC, SUBJECT_ORDER, itemsFor, resolveSection } from '../content';
import { COMPOSITE_RULES, OFFICIAL, OFFICIAL_PRACTICE_NOTE, OFFICIAL_SITTING, SOURCES, UNVERIFIED } from '../content/official';
import { exportJson, importJson, useAppData } from '../lib/storage';
import { abandonAttempt, attemptModeLabel, breakBefore, deleteAttempt, formatClock, getAttempt, shortIndices, startAttempt, startTopicAttempt, timeLimitSec } from '../lib/session';
import { attemptReport, formatDate, SUBJECT_LABEL } from '../lib/report';
import { landmarkFor } from '../driver/ItemView';
import { IconCalendar, IconLaptop } from '../components/icons';
import { Modal, Shell } from './Shell';
import { DeviceCheck } from './DeviceCheck';
import type { Route } from '../App';

const MODE_HELP: Record<Mode, string> = {
  full: 'The official number of questions and time limit for the section.',
  short: 'About half of the section with proportionally less time. This is a practice aid, not an official ACT format.',
  untimed: 'No time limit and no timer display. Time spent is still recorded.',
};

function sectionCount(def: SectionDef, mode: Mode) {
  if (def.subject === 'writing') return '1 essay';
  const n = mode === 'short' ? shortIndices(def).length : def.questions.length;
  return `${n} questions`;
}
function sectionTime(def: SectionDef, mode: Mode) {
  const t = timeLimitSec(def, mode);
  return t === null ? 'Untimed' : `${Math.round(t / 60)} min`;
}

function daysUntil(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  const target = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((target - today) / 86400000);
}

type Confirm = { title: string; body: string; ok: string; danger?: boolean; run: () => void };

export function Dashboard({ go }: { go: (r: Route) => void }) {
  const data = useAppData();
  const [tab, setTab] = useState<'official' | 'targeted'>('official');
  const [about, setAbout] = useState<ExamDef | null>(null);
  const [opts, setOpts] = useState<Record<string, { science: boolean; writing: boolean }>>({});
  const [modal, setModal] = useState<'device' | 'instructions' | 'format' | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const active = getAttempt(data, data.activeAttemptId);
  const inProgress = active && active.status === 'in-progress' ? active : undefined;
  const history = useMemo(() => [...data.attempts].sort((a, b) => b.startedAt - a.startedAt), [data.attempts]);

  const guard = (run: () => void) => {
    if (inProgress) {
      setConfirm({
        title: 'Start a New Test?',
        body: `You have an unfinished session (${inProgress.label}). Starting a new test ends it. Its submitted sections are kept in your history, but you will not be able to resume it.`,
        ok: 'Start New Test', danger: true, run,
      });
    } else run();
  };
  const begin = (exam: ExamDef, ids: string[], mode: Mode, label: string, kind: AttemptKind) =>
    guard(() => { const id = startAttempt(exam, ids, mode, label, kind); go({ name: 'driver', attemptId: id }); });

  const days = daysUntil(data.settings.testDate);
  const testDateLabel = (() => {
    const [y, m, d] = data.settings.testDate.split('-').map(Number);
    return y ? new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : '—';
  })();

  return (
    <Shell title="My Online Tests">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontSize: 15 }}>Welcome, <strong>{data.settings.studentName}</strong></div>
        <div style={{ fontSize: 13, color: '#555' }}>All practice content is original. Your progress is saved automatically on this computer.</div>
      </div>

      {inProgress && <ResumeBanner a={inProgress} onResume={() => go({ name: 'driver', attemptId: inProgress.id })}
        onAbandon={() => setConfirm({
          title: 'End Unfinished Session?',
          body: 'The session will be closed and cannot be resumed. Sections you already submitted stay in your history and can be reviewed.',
          ok: 'End Session', danger: true, run: () => abandonAttempt(inProgress.id),
        })} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 18, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="gw-tabs" role="tablist" aria-label="Practice mode">
            <button role="tab" aria-selected={tab === 'official'} className={tab === 'official' ? 'on' : ''} onClick={() => setTab('official')}>
              Official-Format Simulation
              <small>Complete sittings in the official order, timing, and breaks</small>
            </button>
            <button role="tab" aria-selected={tab === 'targeted'} className={tab === 'targeted' ? 'on' : ''} onClick={() => setTab('targeted')}>
              Targeted Preparation
              <small>Single sections, untimed work, and topic practice</small>
            </button>
          </div>

          {tab === 'official' && EXAMS.map((exam) => (
            <OfficialCard key={exam.id} exam={exam} opts={opts[exam.id] ?? { science: true, writing: false }}
              setOpts={(o) => setOpts((s) => ({ ...s, [exam.id]: o }))}
              onAbout={() => setAbout(exam)}
              onStart={(ids) => begin(exam, ids, 'full', `${exam.name} · Official-Format Test`, 'official')} />
          ))}

          {tab === 'targeted' && (
            <TargetedPanel
              onSection={(exam, sid, mode) => begin(exam, [sid], mode, `${exam.name} · ${exam.sections.find((x) => x.id === sid)!.title}`, 'section')}
              onTopic={(c, label) => guard(() => { const id = startTopicAttempt(c, label); go({ name: 'driver', attemptId: id }); })}
              onAbout={(exam) => setAbout(exam)} />
          )}

          <section className="gw-card" style={{ padding: 20 }} aria-label="Previous attempts">
            <h2 className="gw-h2">Previous Attempts</h2>
            {history.length === 0 ? (
              <p style={{ fontSize: 14, color: '#555', margin: 0 }}>No attempts yet. Your results will appear here after you finish a section.</p>
            ) : (
              <table className="gw-table">
                <thead><tr><th>Started</th><th>Test</th><th>Mode</th><th>Status</th><th>Scores (unofficial)</th><th /></tr></thead>
                <tbody>
                  {history.map((a) => <AttemptRow key={a.id} a={a} go={go} onDelete={() => setConfirm({
                    title: 'Delete Attempt?', body: `Delete “${a.label}” from ${formatDate(a.startedAt)}? This permanently removes its answers and results from this computer.`,
                    ok: 'Delete', danger: true, run: () => deleteAttempt(a.id),
                  })} />)}
                </tbody>
              </table>
            )}
          </section>

          <PerformanceChart attempts={data.attempts} />
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="gw-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}><IconCalendar /><h3 className="gw-h3" style={{ margin: 0 }}>Your Test Date</h3></div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{testDateLabel}</div>
            {days !== null && <div style={{ fontSize: 13, color: '#555', marginTop: 4 }}>
              {days > 1 ? `${days} days to go` : days === 1 ? 'Tomorrow' : days === 0 ? 'Today. Good luck!' : 'This date has passed. Update it from your profile.'}
            </div>}
          </section>

          <section className="gw-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}><IconLaptop /><h3 className="gw-h3" style={{ margin: 0 }}>Need help preparing?</h3></div>
            <p style={{ fontSize: 13.5, color: '#444', margin: '0 0 14px' }}>Check that this computer can run a practice test, then review how the testing screens and tools work.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="gw-btn green" onClick={() => setModal('device')}>Run Device Check ›</button>
              <button className="gw-btn outline" onClick={() => setModal('instructions')}>Testing Instructions ›</button>
              <button className="gw-btn outline" onClick={() => setModal('format')}>Test Format ›</button>
            </div>
          </section>

          <section className="gw-card" style={{ padding: 20 }}>
            <h3 className="gw-h3">Your Data</h3>
            <p style={{ fontSize: 13, color: '#444', margin: '0 0 12px' }}>
              {window.simStore ? 'Saved continuously to this app’s data file, with a backup copy in the app’s storage.' : 'Saved continuously in this browser’s local storage.'}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="gw-btn outline sm" onClick={() => {
                const blob = new Blob([exportJson()], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const el = document.createElement('a');
                el.href = url; el.download = `practice-backup-${new Date().toISOString().slice(0, 10)}.json`; el.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}>Export Backup</button>
              <button className="gw-btn outline sm" onClick={() => fileRef.current?.click()}>Import Backup</button>
              {window.simStore && <button className="gw-btn outline sm" onClick={() => window.simStore?.reveal()}>Show Data File</button>}
              <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={async (e) => {
                const f = e.target.files?.[0]; e.target.value = '';
                if (!f) return;
                const txt = await f.text();
                setConfirm({
                  title: 'Replace Your Data?', body: 'Importing a backup replaces all attempts and settings on this computer with the contents of the file.',
                  ok: 'Import', danger: true, run: () => setNotice(importJson(txt) ? 'Backup imported.' : 'That file is not a valid backup.'),
                });
              }} />
            </div>
            {notice && <p style={{ fontSize: 13, margin: '10px 0 0', color: '#2E7D1F' }}>{notice}</p>}
          </section>
        </aside>
      </div>

      {modal === 'device' && <DeviceCheck onClose={() => setModal(null)} />}
      {modal === 'instructions' && <InstructionsModal onClose={() => setModal(null)} />}
      {modal === 'format' && <FormatModal onClose={() => setModal(null)} />}
      {about && <AboutModal exam={about} onClose={() => setAbout(null)} />}
      {confirm && (
        <Modal title={confirm.title} onClose={() => setConfirm(null)}>
          <p style={{ fontSize: 14.5, lineHeight: 1.5 }}>{confirm.body}</p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, marginBottom: 8 }}>
            <button className="gw-btn outline" onClick={() => setConfirm(null)}>Cancel</button>
            <button className={`gw-btn ${confirm.danger ? 'red' : 'green'}`} onClick={() => { const c = confirm; setConfirm(null); c.run(); }}>{confirm.ok}</button>
          </div>
        </Modal>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Mode A: official-format simulation                                  */
/* ------------------------------------------------------------------ */
type Opts = { science: boolean; writing: boolean };

function OfficialCard({ exam, opts, setOpts, onAbout, onStart }: {
  exam: ExamDef; opts: Opts; setOpts: (o: Opts) => void; onAbout: () => void; onStart: (ids: string[]) => void;
}) {
  const has = (s: Subject) => exam.sections.some((x) => x.subject === s);
  const ids = SUBJECT_ORDER
    .filter((s) => (s === 'science' ? opts.science : s === 'writing' ? opts.writing : true))
    .map((s) => exam.sections.find((x) => x.subject === s)?.id)
    .filter((x): x is string => !!x);
  // Same break rules the driver uses, so the schedule shown is the schedule you get.
  const probe = { examId: exam.id, mode: 'full', sequence: ids } as unknown as Attempt;
  const rows: { key: string; label: string; detail: string; sub?: string; min: number; brk?: boolean; note?: string }[] = [];
  ids.forEach((sid, i) => {
    const d = exam.sections.find((x) => x.id === sid)!;
    const br = i > 0 ? breakBefore(probe, i) : 0;
    if (br) {
      const afterMath = exam.sections.find((x) => x.id === ids[i - 1])?.subject === 'math';
      rows.push({ key: `b${i}`, label: afterMath ? 'Break' : 'Break before Writing', detail: '', min: br, brk: true,
        note: afterMath ? 'ACT schedules a 10–15 minute break after Mathematics.' : 'ACT gives five minutes to relax and prepare before the essay.' });
    }
    const o = OFFICIAL[d.subject as Exclude<Subject, 'writing'>];
    rows.push({ key: sid, label: d.title + (d.subject === 'science' || d.subject === 'writing' ? ' (optional)' : ''),
      detail: d.subject === 'writing' ? '1 essay' : `${d.questions.length} questions`, sub: o && d.subject !== 'writing' ? `${o.scored} scored + ${o.fieldTest} field test` : undefined, min: d.minutes });
  });
  const testMin = rows.filter((r) => !r.brk).reduce((t, r) => t + r.min, 0);
  const breakMin = rows.filter((r) => r.brk).reduce((t, r) => t + r.min, 0);
  const composite = has('english') && has('math') && has('reading');
  return (
    <section className="gw-card" style={{ padding: 20 }} aria-label={exam.name}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
        <h2 className="gw-h2" style={{ margin: 0 }}>{exam.name}</h2>
        <span className="gw-pill">ORIGINAL QUESTIONS</span>
        <span style={{ flex: 1 }} />
        <button className="gw-link" style={{ fontSize: 13.5 }} onClick={onAbout}>About this test ›</button>
      </div>
      <p style={{ margin: '0 0 14px', fontSize: 14, color: '#444' }}>{exam.description}</p>

      <table className="gw-table" style={{ marginBottom: 12 }}>
        <thead><tr><th style={{ width: 34 }}>#</th><th>Test-day order</th><th>Length</th><th style={{ textAlign: 'right' }}>Time</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.key} style={r.brk ? { color: '#666', background: '#FAFAFA' } : undefined}>
              <td style={{ fontSize: 13 }}>{r.brk ? '' : rows.slice(0, i + 1).filter((x) => !x.brk).length}</td>
              <td style={{ fontWeight: r.brk ? 400 : 600 }}>{r.label}{r.note && <div style={{ fontSize: 12, fontWeight: 400, color: '#777', marginTop: 2 }}>{r.note}</div>}</td>
              <td style={{ fontSize: 13.5, whiteSpace: 'nowrap' }}>{r.detail}{r.sub && <div style={{ fontSize: 12, color: '#777' }}>{r.sub}</div>}</td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{r.min} min</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap', fontSize: 13.5 }}>
        {has('science') && <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
          <input type="checkbox" checked={opts.science} onChange={(e) => setOpts({ ...opts, science: e.target.checked })} /> Include Science (optional)
        </label>}
        {has('writing') && <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
          <input type="checkbox" checked={opts.writing} onChange={(e) => setOpts({ ...opts, writing: e.target.checked })} /> Include Writing (optional)
        </label>}
        <span style={{ flex: 1 }} />
        <span style={{ color: '#555' }}>{testMin} min of testing{breakMin ? ` + ${breakMin} min of breaks` : ''}</span>
        <button className="gw-btn green" onClick={() => onStart(ids)}>Start Official-Format Test ›</button>
      </div>
      <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#666' }}>
        Test-day rules: official timing with a 5-minute warning, ACT’s published breaks, no going back to a section after it ends, and scores and explanations only after the whole sitting.
        {!composite && ' This form has no English section, so it reports section scores but no Composite.'}
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Mode B: targeted preparation                                        */
/* ------------------------------------------------------------------ */
type Practiced = Exclude<Subject, 'writing'>;
const PRACTICE_SUBJECTS: Practiced[] = ['english', 'math', 'reading', 'science'];

function TargetedPanel({ onSection, onTopic, onAbout }: {
  onSection: (exam: ExamDef, sid: string, mode: Mode) => void;
  onTopic: (c: CustomSection, label: string) => void;
  onAbout: (exam: ExamDef) => void;
}) {
  const [mode, setMode] = useState<Mode>('full');
  const [subject, setSubject] = useState<Practiced>('reading');
  const [cat, setCat] = useState('');
  const [skill, setSkill] = useState('');
  const [count, setCount] = useState(10);
  const [timed, setTimed] = useState(true);

  const all = itemsFor(subject);
  const inCat = all.filter(({ q }) => !cat || (cat === '__modeling' ? q.modeling : q.category === cat));
  const skills = [...new Set(inCat.map(({ q }) => q.skill).filter((x): x is string => !!x))].sort();
  const pool = inCat.filter(({ q }) => !skill || q.skill === skill);
  const n = Math.min(count, pool.length);
  const minutes = Math.max(1, Math.ceil((n * PACE_SEC[subject]) / 60));
  const catLabel = cat === '__modeling' ? 'Modeling' : cat || 'All categories';

  const startTopic = () => {
    // Random sample, then back into exam order so passage-based items stay grouped with their passage.
    const order = new Map(all.map((x, i) => [x.q.id, i]));
    const pick = [...pool].sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => order.get(a.q.id)! - order.get(b.q.id)!);
    const title = SUBJECT_LABEL[subject];
    onTopic({ subject, title, questionIds: pick.map((x) => x.q.id), minutes: timed ? minutes : null },
      `Topic Practice · ${title} · ${skill || catLabel} (${n})`);
  };

  return (
    <>
      <section className="gw-card" style={{ padding: 20 }} aria-label="Section practice">
        <h2 className="gw-h2" style={{ marginBottom: 6 }}>Section Practice</h2>
        <p style={{ margin: '0 0 12px', fontSize: 14, color: '#444' }}>Take one section by itself in the same testing screens. Results, scores, and explanations appear as soon as you end the section.</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Timing</span>
          <div className="gw-seg" role="radiogroup" aria-label="Timing">
            {(['full', 'untimed', 'short'] as Mode[]).map((m) => (
              <button key={m} role="radio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
                {m === 'full' ? 'Official timing' : m === 'untimed' ? 'Untimed' : 'Half-length'}
              </button>
            ))}
          </div>
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 12.5, color: '#666' }}>{MODE_HELP[mode]}</p>
        <table className="gw-table">
          <thead><tr><th>Form</th><th>Section</th><th>Length</th><th>Time</th><th>Calculator</th><th /></tr></thead>
          <tbody>
            {EXAMS.flatMap((exam) => [...exam.sections]
              .sort((a, b) => SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject))
              .filter((sd) => !(mode === 'short' && sd.subject === 'writing'))
              .map((sd) => (
                <tr key={sd.id}>
                  <td style={{ fontSize: 13 }}>{exam.name} <button className="gw-link" style={{ fontSize: 12 }} onClick={() => onAbout(exam)} aria-label={`About ${exam.name}`}>ⓘ</button></td>
                  <td style={{ fontWeight: 600 }}>{sd.title}{(sd.subject === 'science' || sd.subject === 'writing') && <span style={{ color: '#777', fontWeight: 400 }}> (optional)</span>}</td>
                  <td>{sectionCount(sd, mode)}</td>
                  <td>{sectionTime(sd, mode)}</td>
                  <td>{sd.calculator ? 'Allowed' : '—'}</td>
                  <td style={{ textAlign: 'right' }}><button className="gw-btn outline sm" onClick={() => onSection(exam, sd.id, mode)}>Start ›</button></td>
                </tr>
              )))}
          </tbody>
        </table>
      </section>

      <section className="gw-card" style={{ padding: 20 }} aria-label="Topic practice">
        <h2 className="gw-h2" style={{ marginBottom: 6 }}>Topic Practice</h2>
        <p style={{ margin: '0 0 14px', fontSize: 14, color: '#444' }}>Build a set from one ACT reporting category or skill, drawn from every bundled form. Items keep their passages, tables, and figures.</p>
        <div className="gw-form">
          <label>Subject
            <select className="gw-input" value={subject} onChange={(e) => { setSubject(e.target.value as Practiced); setCat(''); setSkill(''); }}>
              {PRACTICE_SUBJECTS.map((s) => <option key={s} value={s}>{SUBJECT_LABEL[s]} ({itemsFor(s).length} items)</option>)}
            </select>
          </label>
          <label>Reporting category
            <select className="gw-input" value={cat} onChange={(e) => { setCat(e.target.value); setSkill(''); }}>
              <option value="">All categories</option>
              {OFFICIAL[subject].categories.map((c) => <option key={c.name} value={c.name}>{c.name} ({all.filter(({ q }) => q.category === c.name).length})</option>)}
              {subject === 'math' && <option value="__modeling">Modeling ({all.filter(({ q }) => q.modeling).length})</option>}
            </select>
          </label>
          <label>Skill
            <select className="gw-input" value={skill} onChange={(e) => setSkill(e.target.value)} disabled={!skills.length}>
              <option value="">All skills</option>
              {skills.map((k) => <option key={k} value={k}>{k} ({inCat.filter(({ q }) => q.skill === k).length})</option>)}
            </select>
          </label>
          <label>Questions
            <select className="gw-input" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[5, 10, 15, 20, 30, 45].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', marginTop: 14, fontSize: 13.5 }}>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
            <input type="radio" name="topic-time" checked={timed} onChange={() => setTimed(true)} /> Official pace ({minutes} min, {PACE_SEC[subject]} s per question)
          </label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
            <input type="radio" name="topic-time" checked={!timed} onChange={() => setTimed(false)} /> Untimed
          </label>
          <span style={{ flex: 1 }} />
          <span style={{ color: '#555' }}>{pool.length === 0 ? 'No items match.' : n < count ? `Only ${n} matching item${n === 1 ? '' : 's'}.` : `${n} questions`}</span>
          <button className="gw-btn green" disabled={n === 0} onClick={startTopic}>Start Topic Practice ›</button>
        </div>
        <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#666' }}>Topic sets are a study format, not an ACT format. They show your number correct by category and skill, without a scale-score estimate.</p>
      </section>

      <section className="gw-card" style={{ padding: 20 }} aria-label="Official ACT practice">
        <h2 className="gw-h2" style={{ marginBottom: 6 }}>Official ACT Practice</h2>
        <p style={{ margin: '0 0 12px', fontSize: 14, color: '#444' }}>{OFFICIAL_PRACTICE_NOTE} ACT’s free online practice tests run in the same test driver this simulator is modeled on.</p>
        <button className="gw-btn outline" onClick={() => window.open(SOURCES.freePractice.url, '_blank', 'noopener')}>Open ACT Free Test Prep ›</button>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* About this test: authenticity statement                             */
/* ------------------------------------------------------------------ */
export function AboutModal({ exam, onClose }: { exam: ExamDef; onClose: () => void }) {
  const au = exam.authenticity;
  return (
    <Modal title={`About ${exam.name}`} onClose={onClose} width={760}>
      <div style={{ fontSize: 14, lineHeight: 1.55, maxHeight: '68vh', overflowY: 'auto', paddingRight: 6 }}>
        <div style={{ background: '#FFF8E1', border: '1px solid #E8C766', borderRadius: 6, padding: '10px 14px', marginBottom: 14 }}>
          <strong>Question source.</strong> {au.questionSource}
        </div>
        <h3 className="gw-h3">Format modeled</h3>
        <p style={{ margin: '0 0 10px' }}>{au.format}</p>
        <table className="gw-table" style={{ marginBottom: 14 }}>
          <thead><tr><th>Section</th><th>This form</th><th>Official</th><th>Time</th><th>Category coverage (scored items)</th></tr></thead>
          <tbody>
            {exam.sections.filter((d) => d.subject !== 'writing').map((d) => {
              const o = OFFICIAL[d.subject as Practiced];
              const ft = new Set(d.fieldTest ?? []);
              const scored = d.questions.filter((q) => !ft.has(q.id));
              return (
                <tr key={d.id}>
                  <td style={{ fontWeight: 600 }}>{d.title}</td>
                  <td>{d.questions.length} ({scored.length} scored + {ft.size} field test)</td>
                  <td>{o.total} ({o.scored} + {o.fieldTest})</td>
                  <td>{d.minutes} / {o.minutes} min</td>
                  <td style={{ fontSize: 12.5 }}>{o.categories.map((c) => `${c.short} ${scored.filter((q) => q.category === c.name).length} (${c.min}–${c.max})`).join(' · ')}</td>
                </tr>
              );
            })}
            {exam.sections.some((d) => d.subject === 'writing') && <tr><td style={{ fontWeight: 600 }}>Writing</td><td>1 essay</td><td>1 essay</td><td>40 / 40 min</td><td style={{ fontSize: 12.5 }}>Self-scored with the four ACT writing domains</td></tr>}
          </tbody>
        </table>
        {au.notes?.length ? <><h3 className="gw-h3">Notes for this form</h3><ul style={{ listStyle: 'disc', paddingLeft: 22, margin: '0 0 14px' }}>{au.notes.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}</ul></> : null}
        <h3 className="gw-h3">Scoring</h3>
        <ul style={{ listStyle: 'disc', paddingLeft: 22, margin: '0 0 14px' }}>{COMPOSITE_RULES.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}</ul>
        <h3 className="gw-h3">Not verified from ACT’s published material</h3>
        <ul style={{ listStyle: 'disc', paddingLeft: 22, margin: '0 0 14px' }}>{UNVERIFIED.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}</ul>
        <h3 className="gw-h3">Sources</h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {au.specs.map((sp) => (
            <li key={sp.url} style={{ marginBottom: 6 }}>
              <button className="gw-link" onClick={() => window.open(sp.url, '_blank', 'noopener')}>{sp.title}</button>
              <span style={{ color: '#666', fontSize: 12.5 }}> · {sp.publisher}, {sp.date}</span>
            </li>
          ))}
        </ul>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14, marginBottom: 8 }}><button className="gw-btn green" onClick={onClose}>Done</button></div>
    </Modal>
  );
}

function ResumeBanner({ a, onResume, onAbandon }: { a: Attempt; onResume: () => void; onAbandon: () => void }) {
  const sid = a.sequence[a.current];
  const def = resolveSection(a, sid);
  const p = a.sections[sid];
  const where = a.phase === 'break' ? `Break before ${def?.title}` : def && p ? `${def.title}, ${landmarkFor(def, p.page)}` : '';
  const time = a.phase === 'break' ? `${formatClock(a.breakRemainingSec ?? 0)} of break left`
    : p?.remainingSec != null ? `${formatClock(p.remainingSec)} left` : 'untimed';
  return (
    <div role="status" style={{ background: '#FFF8E1', border: '1px solid #E8C766', borderRadius: 6, padding: '14px 18px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700 }}>You have a test in progress</div>
        <div style={{ fontSize: 13.5, color: '#444', marginTop: 2 }}>
          {a.label} · {attemptModeLabel(a)} · {where} · {time}. The timer is paused while you are away.
        </div>
      </div>
      <button className="gw-btn outline sm" onClick={onAbandon}>End Session</button>
      <button className="gw-btn green" onClick={onResume}>Resume Test ›</button>
    </div>
  );
}

function AttemptRow({ a, go, onDelete }: { a: Attempt; go: (r: Route) => void; onDelete: () => void }) {
  const rep = attemptReport(a);
  const scored = rep.sections.filter((s) => s.score);
  const anySubmitted = rep.sections.some((s) => s.submitted);
  const status = a.status === 'completed' ? 'Completed' : a.status === 'in-progress' ? 'In progress' : 'Ended early';
  return (
    <tr>
      <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>{formatDate(a.startedAt)}</td>
      <td>{a.label}</td>
      <td style={{ fontSize: 13 }}>{attemptModeLabel(a)}</td>
      <td style={{ fontSize: 13 }}>{status}</td>
      <td style={{ fontSize: 13 }}>
        {a.status === 'in-progress' ? <span style={{ color: '#777' }}>Hidden until finished</span>
          : scored.length === 0 && !anySubmitted ? <span style={{ color: '#777' }}>—</span>
            : <>
              {rep.composite !== null && <strong>Composite {rep.composite}</strong>}
              {rep.composite !== null && ' · '}
              {scored.map((s) => `${s.def.title.slice(0, 4)} ${s.score!.scale ?? `${s.score!.correct}/${s.score!.total}`}`).join(' · ')}
              {rep.sections.some((s) => s.def.subject === 'writing' && s.submitted) && (scored.length ? ' · ' : '') + 'Essay'}
            </>}
      </td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
        {a.status !== 'in-progress' && anySubmitted && <button className="gw-btn blue sm" onClick={() => go({ name: 'results', attemptId: a.id })}>View Results</button>}
        {a.status !== 'in-progress' && <button className="gw-link" style={{ marginLeft: 10, fontSize: 13 }} onClick={onDelete}>Delete</button>}
      </td>
    </tr>
  );
}

const SERIES_COLORS: Record<string, string> = { composite: '#1B2A57', english: '#C8102E', math: '#2D6FA3', reading: '#2E7D1F', science: '#B26A00' };

function PerformanceChart({ attempts }: { attempts: Attempt[] }) {
  const done = attempts.filter((a) => a.status !== 'in-progress' && a.mode !== 'short').sort((a, b) => a.startedAt - b.startedAt);
  const pts = done.map((a) => ({ a, r: attemptReport(a) })).filter((x) => Object.values(x.r.scales).some((v) => v != null));
  if (pts.length === 0) {
    return (
      <section className="gw-card" style={{ padding: 20 }}>
        <h2 className="gw-h2">Performance History</h2>
        <p style={{ fontSize: 14, color: '#555', margin: 0 }}>Finish a full-time or untimed section to start tracking your estimated scores. (Shortened sets are not charted because they are too short for a reliable estimate.)</p>
      </section>
    );
  }
  const W = 760, H = 230, L = 40, R = 16, T = 12, B = 34;
  const X = (i: number) => (pts.length === 1 ? L + (W - L - R) / 2 : L + (i / (pts.length - 1)) * (W - L - R));
  const Y = (v: number) => T + (1 - (v - 1) / 35) * (H - T - B);
  const keys = ['composite', 'english', 'math', 'reading', 'science'] as const;
  const seriesFor = (k: (typeof keys)[number]) => pts.map((p, i) => ({ i, v: k === 'composite' ? p.r.composite : p.r.scales[k] ?? null })).filter((p) => p.v != null) as { i: number; v: number }[];
  return (
    <section className="gw-card" style={{ padding: 20 }}>
      <h2 className="gw-h2">Performance History <span style={{ fontSize: 13, fontWeight: 400, color: '#666' }}>(estimated scale scores, 1–36, unofficial)</span></h2>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Line chart of estimated scores by attempt">
        {[1, 6, 12, 18, 24, 30, 36].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="#E5E5E5" />
            <text x={L - 8} y={Y(v)} fontSize={11} textAnchor="end" dominantBaseline="middle" fill="#666">{v}</text>
          </g>
        ))}
        {pts.map((p, i) => (
          <text key={p.a.id} x={X(i)} y={H - 12} fontSize={10.5} textAnchor="middle" fill="#666">
            {new Date(p.a.startedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </text>
        ))}
        {keys.map((k) => {
          const s = seriesFor(k);
          if (!s.length) return null;
          return (
            <g key={k}>
              <polyline fill="none" stroke={SERIES_COLORS[k]} strokeWidth={k === 'composite' ? 3 : 1.8} points={s.map((p) => `${X(p.i)},${Y(p.v)}`).join(' ')} />
              {s.map((p) => <circle key={p.i} cx={X(p.i)} cy={Y(p.v)} r={k === 'composite' ? 4.5 : 3.5} fill={SERIES_COLORS[k]}><title>{`${k}: ${p.v}`}</title></circle>)}
            </g>
          );
        })}
      </svg>
      <div style={{ display: 'flex', gap: 16, fontSize: 12.5, flexWrap: 'wrap' }}>
        {keys.map((k) => (
          <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <i style={{ width: 14, height: 3, background: SERIES_COLORS[k], display: 'inline-block' }} />{k === 'composite' ? 'Composite' : SUBJECT_LABEL[k]}
          </span>
        ))}
      </div>
    </section>
  );
}

function InstructionsModal({ onClose }: { onClose: () => void }) {
  const li = { margin: '0 0 6px' };
  return (
    <Modal title="Testing Instructions" onClose={onClose} width={720}>
      <div style={{ fontSize: 14, lineHeight: 1.55, maxHeight: '65vh', overflowY: 'auto', paddingRight: 6 }}>
        <p style={{ marginTop: 0, color: '#555' }}>The testing screen follows ACT’s Gateway Quick Tool Guide, which describes the tools available in the testing application on test day.</p>
        <h3 className="gw-h3">How a section works</h3>
        <ul style={{ listStyle: 'disc', paddingLeft: 22, margin: '0 0 14px' }}>
          <li style={li}>Each section opens on an <strong>Information</strong> page and an <strong>Instructions</strong> page. The timer starts when you select <strong>Next</strong> on the Information page.</li>
          <li style={li}>The <strong>item counter</strong> (for example, “3 of 47”) shows your place in the section. It counts the Information and Instructions pages as well as the questions.</li>
          <li style={li}>Use <strong>Prev</strong> and <strong>Next</strong> to move one screen at a time, or open the <strong>Index</strong> to jump to the Help Screen, Information, Instructions, or any question. Answered and flagged questions are labeled, and the Index can filter to flagged, answered, or unanswered questions.</li>
          <li style={li}>Select <strong>Flag</strong> to add a flag label to a question. Flags do not affect your score.</li>
          <li style={li}>Your answers are saved as soon as you select them. You can change an answer any time before the section ends.</li>
          <li style={li}><strong>End Test</strong> submits your answers and ends the current section. Before it does, it shows how many questions are unanswered or flagged. After you confirm, the section is locked, and you cannot go back to it or look ahead to another section.</li>
        </ul>
        <h3 className="gw-h3">Timer and breaks</h3>
        <ul style={{ listStyle: 'disc', paddingLeft: 22, margin: '0 0 14px' }}>
          <li style={li}><strong>Total Time Left</strong> counts down every second. Select the eye icon to hide or show it; the clock keeps running while it is hidden.</li>
          <li style={li}>A notice appears when 5 minutes remain, as ACT documents. Targeted practice also shows a 1-minute reminder; official-format sittings do not. When time runs out, your answers are submitted automatically.</li>
          <li style={li}>Official-format sittings follow ACT’s published breaks: a break after Mathematics (ACT: 10–15 minutes; the simulator uses 10) and 5 minutes before Writing. There is no break between Reading and Science.</li>
          <li style={li}>For practice only: if you close the app mid-section, the timer pauses and resumes when you return. On test day, the clock does not stop.</li>
        </ul>
        <h3 className="gw-h3">Buttons and tools</h3>
        <ul style={{ listStyle: 'disc', paddingLeft: 22, margin: '0 0 14px' }}>
          <li style={li}><strong>Tools</strong> menu: <strong>Answer Eliminator</strong> (cross out choices you have ruled out), <strong>Answer Masking</strong> (cover the choices and reveal them one at a time), <strong>Line Reader</strong>, and <strong>Magnifier</strong>. More than one can be on at a time.</li>
          <li style={li}><strong>Highlighter</strong>: while it is on, select passage or question text to highlight it. <strong>Clear Highlights</strong> removes the highlighting on the current screen.</li>
          <li style={li}><strong>Calculator</strong>: Mathematics questions only. You may also use your own calculator if the ACT Calculator Policy permits it. The simulator’s calculator is its own offline graphing calculator, not the licensed one on the real test.</li>
          <li style={li}><strong>Help Screen</strong> describes every button. <strong>Contrast</strong> changes the color scheme. <kbd>Ctrl</kbd>/<kbd>⌘</kbd> and <kbd>+</kbd> or <kbd>−</kbd> zoom the testing screen; <kbd>0</kbd> resets.</li>
          <li style={li}>Figures also have a <strong>Zoom</strong> button for a closer look.</li>
        </ul>
        <h3 className="gw-h3">Keyboard shortcuts</h3>
        <ul style={{ listStyle: 'disc', paddingLeft: 22, margin: 0 }}>
          <li style={li}><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>I</kbd> opens the Index · <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> flags the question · <kbd>Alt</kbd>+<kbd>→</kbd> / <kbd>Alt</kbd>+<kbd>←</kbd> next / previous</li>
        </ul>
        <p style={{ fontSize: 12.5, color: '#666', marginTop: 16 }}>Scores in this simulator are estimates from original practice items and are not ACT scores.</p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14, marginBottom: 8 }}><button className="gw-btn green" onClick={onClose}>Done</button></div>
    </Modal>
  );
}

function FormatModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Current Test Format" onClose={onClose} width={620}>
      <table className="gw-table">
        <thead><tr><th>Section</th><th>Questions</th><th>Time</th><th>Notes</th></tr></thead>
        <tbody>
          <tr><td>English</td><td>50</td><td>35 min</td><td>Passages with underlined portions</td></tr>
          <tr><td>Mathematics</td><td>45</td><td>50 min</td><td>4 answer choices; calculator allowed</td></tr>
          <tr><td style={{ color: '#666' }}>Break</td><td /><td style={{ color: '#666' }}>10 min</td><td /></tr>
          <tr><td>Reading</td><td>36</td><td>40 min</td><td>4 passages; up to one paired set and one with a table or graph</td></tr>
          <tr><td>Science <span style={{ color: '#777' }}>(optional)</span></td><td>40</td><td>40 min</td><td>Not part of the Composite</td></tr>
          <tr><td>Writing <span style={{ color: '#777' }}>(optional)</span></td><td>1 essay</td><td>40 min</td><td>Scored separately</td></tr>
        </tbody>
      </table>
      <p style={{ fontSize: 13.5, color: '#444', marginTop: 14 }}>The Composite is the average of the English, Mathematics, and Reading scale scores (1–36). A STEM score averages Mathematics and Science.</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8, marginBottom: 8 }}><button className="gw-btn green" onClick={onClose}>Done</button></div>
    </Modal>
  );
}
