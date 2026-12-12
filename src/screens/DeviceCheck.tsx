import { useEffect, useState } from 'react';
import katex from 'katex';
import { evaluate } from 'mathjs';
import { Modal } from './Shell';
import { IconCheckCircle, IconWarn } from '../components/icons';

type Status = 'pending' | 'running' | 'pass' | 'warn' | 'fail';
interface Check { id: string; label: string; status: Status; detail?: string }

const INITIAL: Check[] = [
  { id: 'display', label: 'Display size' },
  { id: 'storage', label: 'Saving progress' },
  { id: 'file', label: 'Desktop data file' },
  { id: 'math', label: 'Math rendering' },
  { id: 'calc', label: 'Calculator engine' },
  { id: 'timer', label: 'Timer accuracy' },
].map((c) => ({ ...c, status: 'pending' as Status }));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function runCheck(id: string): Promise<{ status: Status; detail: string }> {
  switch (id) {
    case 'display': {
      const w = window.innerWidth, h = window.innerHeight;
      if (w >= 1180 && h >= 700) return { status: 'pass', detail: `${w} × ${h} window` };
      return { status: 'warn', detail: `${w} × ${h} window. A window of at least 1180 × 700 is recommended; maximize the window if you can.` };
    }
    case 'storage': {
      try {
        const k = 'tdps.devicecheck';
        const v = String(Date.now());
        localStorage.setItem(k, v);
        const ok = localStorage.getItem(k) === v;
        localStorage.removeItem(k);
        return ok ? { status: 'pass', detail: 'Answers are saved automatically as you work' } : { status: 'fail', detail: 'Local storage did not return the saved value' };
      } catch {
        return { status: 'fail', detail: 'Local storage is unavailable, so progress cannot be saved' };
      }
    }
    case 'file': {
      if (!window.simStore) return { status: 'warn', detail: 'Running in a browser: data is saved in this browser only. Use Export Backup to keep a copy.' };
      try {
        const p = await window.simStore.path();
        return { status: 'pass', detail: p };
      } catch {
        return { status: 'fail', detail: 'The data file could not be reached' };
      }
    }
    case 'math': {
      try {
        const html = katex.renderToString('\\dfrac{-b \\pm \\sqrt{b^2-4ac}}{2a}', { throwOnError: true });
        return html.includes('katex') ? { status: 'pass', detail: 'Fractions, radicals, and exponents display correctly' } : { status: 'fail', detail: 'Unexpected output' };
      } catch (e) {
        return { status: 'fail', detail: String(e) };
      }
    }
    case 'calc': {
      try {
        const v = evaluate('sqrt(144) + 2^10');
        return v === 1036 ? { status: 'pass', detail: 'Graphing calculator is ready' } : { status: 'fail', detail: `Unexpected result ${v}` };
      } catch (e) {
        return { status: 'fail', detail: String(e) };
      }
    }
    case 'timer': {
      const start = performance.now();
      let ticks = 0;
      await new Promise<void>((resolve) => {
        const h = setInterval(() => { ticks++; if (ticks >= 10) { clearInterval(h); resolve(); } }, 200);
      });
      const drift = Math.abs(performance.now() - start - 2000);
      return drift < 150 ? { status: 'pass', detail: `Drift ${Math.round(drift)} ms over 2 s` }
        : { status: 'warn', detail: `Drift ${Math.round(drift)} ms over 2 s. The timer corrects for drift, but close other heavy apps if you can.` };
    }
  }
  return { status: 'fail', detail: 'Unknown check' };
}

export function DeviceCheck({ onClose }: { onClose: () => void }) {
  const [checks, setChecks] = useState<Check[]>(INITIAL);
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setRunning(true);
      setChecks(INITIAL);
      for (const c of INITIAL) {
        if (cancelled) return;
        setChecks((cs) => cs.map((x) => (x.id === c.id ? { ...x, status: 'running' } : x)));
        await sleep(250);
        const r = await runCheck(c.id);
        if (cancelled) return;
        setChecks((cs) => cs.map((x) => (x.id === c.id ? { ...x, ...r } : x)));
      }
      setRunning(false);
    })();
    return () => { cancelled = true; };
  }, [run]);

  const done = checks.filter((c) => c.status !== 'pending' && c.status !== 'running').length;
  const failed = checks.some((c) => c.status === 'fail');
  const warned = checks.some((c) => c.status === 'warn');

  return (
    <Modal title="Device Check" onClose={onClose}>
      <div className="bar" style={{ height: 8, margin: '4px 0 16px' }} aria-label="Progress">
        <i style={{ width: `${(done / checks.length) * 100}%`, background: '#3A73A8', transition: 'width .25s' }} />
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {checks.map((c) => (
          <li key={c.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid #EEE', alignItems: 'flex-start' }}>
            <span style={{ width: 22, flex: 'none', color: c.status === 'pass' ? '#2E7D1F' : c.status === 'fail' ? '#A3241B' : c.status === 'warn' ? '#B26A00' : '#999', paddingTop: 1 }}>
              {c.status === 'pass' ? <IconCheckCircle size={20} /> : c.status === 'warn' || c.status === 'fail' ? <IconWarn size={20} /> : c.status === 'running' ? '…' : '○'}
            </span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{c.label}</div>
              {c.detail && <div style={{ fontSize: 12.5, color: '#555', overflowWrap: 'anywhere' }}>{c.detail}</div>}
            </div>
          </li>
        ))}
      </ul>
      {!running && (
        <div style={{ marginTop: 16, padding: '12px 14px', borderRadius: 6, fontSize: 14,
          background: failed ? '#FBEAEA' : '#EAF5E6', border: `1px solid ${failed ? '#E3B3AE' : '#B9DDB0'}` }}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {failed ? <IconWarn size={18} /> : <IconCheckCircle size={18} />}
            {failed ? 'Device Check Found a Problem' : 'Device Check Complete'}
          </strong>
          <div style={{ marginTop: 4, color: '#333' }}>
            {failed ? 'Fix the items marked above before starting a timed test.' : warned ? 'This computer can run practice tests. Review the notes marked above.' : 'This computer is ready for practice tests. Tip: close other apps and turn off notifications before a timed sitting.'}
          </div>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16, marginBottom: 8 }}>
        <button className="gw-btn outline" disabled={running} onClick={() => setRun((r) => r + 1)}>Run Again</button>
        <button className="gw-btn green" onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}
