import { useAppData } from '../lib/storage';
import { useState } from 'react';
import { attemptModeLabel, formatClock, getAttempt, updateAttempt } from '../lib/session';
import { findExam } from '../content';
import { AboutModal } from './Dashboard';
import { attemptReport, formatDate, type SectionReport } from '../lib/report';
import { Shell } from './Shell';
import type { Route } from '../App';

const DOMAINS = [
  { name: 'Ideas and Analysis', hint: 'Do you state a clear perspective and engage thoughtfully with the other perspectives and the complexity of the issue?' },
  { name: 'Development and Support', hint: 'Do reasons, examples, and explanations actually support your claims, rather than just restating them?' },
  { name: 'Organization', hint: 'Does the essay have a logical structure, with transitions that make the relationships between ideas clear?' },
  { name: 'Language Use and Conventions', hint: 'Are word choice and sentence structure precise and varied, with few errors in grammar, usage, and mechanics?' },
];

export function Results({ attemptId, go }: { attemptId: string; go: (r: Route) => void }) {
  const data = useAppData();
  const a = getAttempt(data, attemptId);
  const [about, setAbout] = useState(false);
  const home = () => go({ name: 'dashboard' });

  if (!a) {
    return <Shell title="Results" onHome={home}><p>This attempt could not be found. <button className="gw-link" onClick={home}>Return to My Online Tests</button></p></Shell>;
  }
  if (a.status === 'in-progress') {
    return (
      <Shell title="Results" onHome={home}>
        <div className="gw-card" style={{ padding: 24 }}>
          <h2 className="gw-h2">Results are not available yet</h2>
          <p>Answers and explanations stay hidden until the whole sitting is finished.</p>
          <button className="gw-btn green" onClick={() => go({ name: 'driver', attemptId: a.id })}>Resume Test ›</button>
        </div>
      </Shell>
    );
  }

  const rep = attemptReport(a);
  const scored = rep.sections.filter((s) => s.score);
  const exam = findExam(a.examId);
  const stale = exam && a.kind !== 'topic' && (a.contentVersion ?? 1) !== exam.version;
  const topic = a.kind === 'topic';

  return (
    <Shell title="Results" onHome={home}>
      <button className="gw-link" style={{ fontSize: 14, marginBottom: 10 }} onClick={home}>‹ My Online Tests</button>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap', marginBottom: 12 }}>
        <h2 className="gw-h2" style={{ margin: 0 }}>{a.label}</h2>
        <span style={{ fontSize: 13.5, color: '#555' }}>{attemptModeLabel(a)} · started {formatDate(a.startedAt)}{a.status === 'abandoned' ? ' · ended early' : ''}</span>
        <span style={{ flex: 1 }} />
        {exam && <button className="gw-link" style={{ fontSize: 13.5 }} onClick={() => setAbout(true)}>About this test ›</button>}
      </div>
      {about && exam && <AboutModal exam={exam} onClose={() => setAbout(false)} />}
      {stale && (
        <div role="note" style={{ background: '#FDECEA', border: '1px solid #E5B4AE', borderRadius: 6, padding: '10px 14px', fontSize: 13.5, marginBottom: 12 }}>
          <strong>Content updated.</strong> This attempt was taken on an earlier version of {exam!.name}. Some passages and questions have changed since then, so the scores and the review below are matched against the current items and may not reflect what you saw.
        </div>
      )}

      <div role="note" style={{ background: '#FFF8E1', border: '1px solid #E8C766', borderRadius: 6, padding: '10px 14px', fontSize: 13.5, marginBottom: 16 }}>
        {topic
          ? <><strong>TOPIC PRACTICE.</strong> Topic sets are a study format, so they are reported as number correct by category and skill, without a scale-score estimate. All questions are original, not official ACT questions.</>
          : <><strong>UNOFFICIAL ESTIMATE.</strong> Scale scores are estimated from original practice questions using the raw-to-scale table published with ACT’s official enhanced practice test. They are not ACT scores, and real conversions vary from form to form.
            {a.mode === 'short' && ' Half-length sets are too brief for a reliable scale estimate, so treat these numbers as rough indicators only.'}</>}
      </div>

      {scored.length > 0 && (
        <section className="gw-card" style={{ padding: 20, marginBottom: 18, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'stretch' }} aria-label="Score summary">
          {(rep.composite !== null || a.sequence.length > 1) && <ScoreTile label="Composite" value={rep.composite} big note={rep.composite === null ? (a.mode === 'short' ? 'Not estimated for shortened sets' : 'Needs English, Math, and Reading') : 'Average of English, Math, Reading'} />}
          {rep.stem !== null && <ScoreTile label="STEM" value={rep.stem} note="Average of Math and Science" />}
          {scored.map((s) => <ScoreTile key={s.def.id} label={s.def.title} value={topic ? `${s.score!.correct}/${s.score!.total}` : s.score!.scale}
            note={s.score!.scaleBasis === 'form' && !topic ? `${s.score!.scoredCorrect}/${s.score!.scoredTotal} scored · ${s.score!.correct}/${s.score!.total} all items` : `${s.score!.correct} of ${s.score!.total} correct`} />)}
        </section>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {rep.sections.map((s) => s.def.subject === 'writing'
          ? <WritingCard key={s.def.id} s={s} attemptId={a.id} go={go} />
          : <SectionCard key={s.def.id} s={s} attemptId={a.id} go={go} />)}
      </div>
    </Shell>
  );
}

function ScoreTile({ label, value, note, big }: { label: string; value: number | string | null; note?: string; big?: boolean }) {
  return (
    <div style={{ flex: big ? '1 1 200px' : '1 1 140px', border: '1px solid #E1E6EB', borderRadius: 6, padding: '12px 16px', background: big ? '#1B2A57' : '#F7F9FB', color: big ? '#fff' : '#212529' }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.5px', textTransform: 'uppercase', opacity: 0.85 }}>{label}</div>
      <div style={{ fontSize: big ? 46 : 34, fontWeight: 700, lineHeight: 1.15, margin: '4px 0' }}>{value ?? '—'}</div>
      {note && <div style={{ fontSize: 12, opacity: 0.85 }}>{note}</div>}
    </div>
  );
}

function timeLine(s: SectionReport) {
  if (s.timeLimitSec === null) return `Untimed · ${formatClock(s.elapsedSec)} spent`;
  return `${formatClock(s.elapsedSec)} used of ${formatClock(s.timeLimitSec)}`;
}

function SectionCard({ s, attemptId, go }: { s: SectionReport; attemptId: string; go: (r: Route) => void }) {
  if (!s.submitted || !s.score) {
    return (
      <section className="gw-card" style={{ padding: 20 }}>
        <h3 className="gw-h3">{s.def.title}</h3>
        <p style={{ margin: 0, color: '#666', fontSize: 14 }}>Not completed. This section was not submitted before the session ended, so it was not scored.</p>
      </section>
    );
  }
  const sc = s.score;
  return (
    <section className="gw-card" style={{ padding: 20 }} aria-label={`${s.def.title} results`}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px' }}>
          <h3 className="gw-h3" style={{ fontSize: 19 }}>{s.def.title}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', columnGap: 36, rowGap: 10, fontSize: 14 }}>
            <Stat label="Estimated scale" value={sc.scale ?? '—'} />
            <Stat label={sc.scaleBasis === 'form' ? 'Raw score (scored items)' : 'Raw score'} value={`${sc.scoredCorrect} / ${sc.scoredTotal}`} />
            <Stat label={sc.scaleBasis === 'form' ? 'All items' : 'Percent'} value={sc.scaleBasis === 'form' ? `${sc.correct} / ${sc.total}` : `${sc.pct}%`} />
            <Stat label="Correct" value={sc.correct} color="#1E7B34" />
            <Stat label="Incorrect" value={sc.incorrect} color="#A3241B" />
            <Stat label="Unanswered" value={sc.unanswered} color="#666" />
          </div>
          <p style={{ fontSize: 12.5, color: '#666', margin: '10px 0 0', maxWidth: 520 }}>
            {sc.scale === null ? 'Topic sets are not scale-scored.'
              : sc.scaleBasis === 'form' ? `Scored the way ACT scores its practice test: the ${sc.total - sc.scoredTotal} field-test items are reviewed below but left out of the scale estimate.`
                : 'This set is not a complete form, so the estimate rescales your percent correct to the official raw-score range.'}
          </p>
          <p style={{ fontSize: 13, color: '#555', margin: '6px 0 0' }}>
            {timeLine(s)}{s.autoSubmitted ? ' · submitted automatically when time ran out' : ''}
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button className="gw-btn blue" onClick={() => go({ name: 'review', attemptId, sectionId: s.def.id })}>Review Answers ›</button>
            {sc.incorrect + sc.unanswered > 0 && (
              <button className="gw-btn outline" onClick={() => {
                const first = sc.items.findIndex((r) => !r.correct);
                go({ name: 'review', attemptId, sectionId: s.def.id, index: Math.max(0, first) });
              }}>First Missed Item ›</button>
            )}
          </div>
        </div>
        <div style={{ flex: '1 1 380px' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 8 }}>By ACT reporting category</div>
          {sc.categories.map((c) => {
            const pct = Math.round((c.correct / c.total) * 100);
            return (
              <div key={c.category} style={{ display: 'grid', gridTemplateColumns: '170px 1fr 74px', gap: 10, alignItems: 'center', fontSize: 13.5, marginBottom: 7 }}>
                <span>{c.category}</span>
                <div className="bar"><i style={{ width: `${pct}%`, background: pct >= 75 ? '#2E7D1F' : pct >= 50 ? '#2D6FA3' : '#C0392B' }} /></div>
                <span style={{ textAlign: 'right', color: '#444' }}>{c.correct}/{c.total} · {pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: '#666', textTransform: 'uppercase', letterSpacing: '.4px', fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

function WritingCard({ s, attemptId, go }: { s: SectionReport; attemptId: string; go: (r: Route) => void }) {
  const data = useAppData();
  const a = getAttempt(data, attemptId)!;
  const p = a.sections[s.def.id];
  if (!s.submitted) {
    return (
      <section className="gw-card" style={{ padding: 20 }}>
        <h3 className="gw-h3">{s.def.title}</h3>
        <p style={{ margin: 0, color: '#666', fontSize: 14 }}>Not completed. The essay was not submitted before the session ended.</p>
      </section>
    );
  }
  const scores = p.selfScores ?? [0, 0, 0, 0];
  const complete = scores.every((v) => v >= 1);
  const subject = complete ? Math.round((scores.reduce((t, v) => t + v, 0) / 4) * 2) : null;
  const setScore = (i: number, v: number) => updateAttempt(attemptId, (x) => {
    const prog = x.sections[s.def.id];
    const next = [...(prog.selfScores ?? [0, 0, 0, 0])];
    next[i] = v;
    return { ...x, sections: { ...x.sections, [s.def.id]: { ...prog, selfScores: next } } };
  });
  return (
    <section className="gw-card" style={{ padding: 20 }} aria-label="Writing results">
      <h3 className="gw-h3" style={{ fontSize: 19 }}>{s.def.title}</h3>
      <p style={{ fontSize: 14, margin: '0 0 6px' }}><strong>{s.words}</strong> words · {timeLine(s)}{s.autoSubmitted ? ' · submitted automatically when time ran out' : ''}</p>
      <p style={{ fontSize: 13, color: '#555', margin: '0 0 14px' }}>Essays are scored by trained readers on test day, so this simulator cannot score yours. Use the rubric below to score yourself, or ask a teacher to use it, with 1 as the lowest and 6 as the highest score in each domain.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18 }}>
        <div>
          {DOMAINS.map((d, i) => (
            <div key={d.name} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <strong style={{ fontSize: 14 }}>{d.name}</strong>
                <div className="gw-seg" role="radiogroup" aria-label={d.name}>
                  {[1, 2, 3, 4, 5, 6].map((v) => (
                    <button key={v} role="radio" aria-checked={scores[i] === v} className={scores[i] === v ? 'on' : ''} style={{ padding: '4px 10px' }} onClick={() => setScore(i, v)}>{v}</button>
                  ))}
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: '#555', marginTop: 3 }}>{d.hint}</div>
            </div>
          ))}
          <div style={{ marginTop: 10, padding: '10px 12px', background: '#F7F9FB', border: '1px solid #E1E6EB', borderRadius: 6, fontSize: 14 }}>
            Self-assessed Writing estimate (2–12): <strong style={{ fontSize: 18 }}>{subject ?? '—'}</strong>
            <span style={{ color: '#666', fontSize: 12.5 }}> · twice the average of the four domain scores</span>
          </div>
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 6 }}>Your essay</div>
          <textarea readOnly value={p.essay ?? ''} aria-label="Your essay" style={{ width: '100%', height: 300, border: '1px solid #CCC', borderRadius: 4, padding: 10, font: '14px/1.5 Calibri, Arial, sans-serif', resize: 'vertical', background: '#FCFCFC' }} />
          <button className="gw-btn outline sm" style={{ marginTop: 8 }} onClick={() => go({ name: 'review', attemptId, sectionId: s.def.id })}>View Prompt and Essay ›</button>
        </div>
      </div>
    </section>
  );
}
