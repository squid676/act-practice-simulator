import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Caret, IconEye, IconEyeOff, IconMonitor, IconTools, Wordmark } from '../components/icons';
import { formatClock } from '../lib/session';

export type ToolKey = 'eliminator' | 'masking' | 'calculator' | 'highlighter' | 'linereader' | 'magnifier';

export const TOOL_LABEL: Record<ToolKey, string> = {
  eliminator: 'Answer Eliminator',
  masking: 'Answer Masking',
  calculator: 'Graphing Calculator',
  highlighter: 'Highlighter',
  linereader: 'Line Reader',
  magnifier: 'Magnifier',
};

export const CONTRASTS: { id: string; label: string; bg?: string; fg?: string; group?: 'cb' }[] = [
  { id: 'default', label: 'Default Color Contrast' },
  { id: 'high', label: 'High Color Contrast' },
  { id: 'high-inverted', label: 'High Color Contrast Inverted', bg: '#212529', fg: '#E9ECEF' },
  { id: 'low', label: 'Low Color Contrast', bg: '#F6FBFE', fg: '#212529' },
  { id: 'cream', label: 'Black on Cream', bg: '#FFFACD', fg: '#000', group: 'cb' },
  { id: 'lightblue', label: 'Black on Light Blue', bg: '#ADD8E6', fg: '#000', group: 'cb' },
  { id: 'magenta', label: 'Black on Magenta', bg: '#EE82EE', fg: '#000', group: 'cb' },
  { id: 'white-black', label: 'White on Black', bg: '#000', fg: '#fff', group: 'cb' },
  { id: 'yellow-blue', label: 'Light Yellow on Royal Blue', bg: '#0000CC', fg: '#F5E727', group: 'cb' },
  { id: 'gray-green', label: 'Gray on Green', bg: '#A3AD9E', fg: '#6E6E6E', group: 'cb' },
];

const Check = () => (
  <svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M1.5 6.2 5.2 9.8 12.5 1.8" /></svg>
);

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('mousedown', h);
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener('mousedown', h); window.removeEventListener('keydown', k); };
  }, [open, close]);
  return ref;
}

export function DriverHeader({ answered, total, remaining, timerHidden, onToggleTimer, tools, activeTools, onTool, contrast, onContrast, onEnd, disabled, extra }: {
  answered: number; total: number; remaining: number | null; timerHidden: boolean; onToggleTimer: () => void;
  tools: ToolKey[]; activeTools: Record<ToolKey, boolean>; onTool: (k: ToolKey) => void;
  contrast: string; onContrast: (id: string) => void; onEnd: () => void; disabled?: boolean;
  /** Extra header buttons (Gateway variant: Help Screen, Calculator, Highlighter, Clear Highlights) */
  extra?: ReactNode;
}) {
  const [menu, setMenu] = useState<'tools' | 'contrast' | null>(null);
  const close = () => setMenu(null);
  const toolsRef = useOutside(menu === 'tools', close);
  const conRef = useOutside(menu === 'contrast', close);
  return (
    <header className="utd-header">
      <div className="utd-wordmark" role="img" aria-label="ACT practice test simulator">
        <Wordmark />
      </div>
      <div className="utd-hcenter">
        <div ref={toolsRef} style={{ position: 'relative' }}>
          <button className="utd-hbtn" aria-haspopup="menu" aria-expanded={menu === 'tools'} disabled={disabled} onClick={() => setMenu(menu === 'tools' ? null : 'tools')}>
            <IconTools /> Tools <Caret />
          </button>
          {menu === 'tools' && (
            <div className="utd-menu" role="menu" style={{ left: 0 }}>
              {tools.map((t) => (
                <button key={t} role="menuitemcheckbox" aria-checked={activeTools[t]} onClick={() => { onTool(t); close(); }}>
                  <span className="chk">{activeTools[t] ? <Check /> : null}</span>{TOOL_LABEL[t]}
                </button>
              ))}
            </div>
          )}
        </div>
        <div ref={conRef} style={{ position: 'relative' }}>
          <button className="utd-hbtn" aria-haspopup="menu" aria-expanded={menu === 'contrast'} onClick={() => setMenu(menu === 'contrast' ? null : 'contrast')}>
            <IconMonitor /> Contrast <Caret />
          </button>
          {menu === 'contrast' && (
            <div className="utd-menu" role="menu" style={{ left: 0, width: 300 }}>
              {CONTRASTS.filter((c) => !c.group).map((c) => (
                <button key={c.id} role="menuitemradio" aria-checked={contrast === c.id} onClick={() => { onContrast(c.id); close(); }}
                  className="swatch" style={{ background: c.bg, color: c.fg }}>
                  <span className="chk">{contrast === c.id ? <Check /> : null}</span>{c.label}
                </button>
              ))}
              <div className="sect">COLOR BLINDNESS CONTRASTS</div>
              {CONTRASTS.filter((c) => c.group).map((c) => (
                <button key={c.id} role="menuitemradio" aria-checked={contrast === c.id} onClick={() => { onContrast(c.id); close(); }}
                  className="swatch" style={{ background: c.bg, color: c.fg }}>
                  <span className="chk">{contrast === c.id ? <Check /> : null}</span>{c.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {extra}
      </div>
      <div className="utd-hright">
        <div className="utd-progress" aria-live="off">
          <span className="lbl">Answered</span>
          <span className="val">{answered} of {total}</span>
        </div>
        {remaining !== null && (
          <div className="utd-progress" role="timer" aria-label="Total time left">
            <span className="lbl">Total time left</span>
            <span className="val" style={{ minWidth: 70 }}>{timerHidden ? '-- : -- : --' : formatClock(remaining)}</span>
            <button className="utd-eye" onClick={onToggleTimer} aria-label={timerHidden ? 'Show timer' : 'Hide timer'} title={timerHidden ? 'Show timer' : 'Hide timer'}>
              {timerHidden ? <IconEye /> : <IconEyeOff />}
            </button>
          </div>
        )}
        <button className="utd-end" onClick={onEnd} disabled={disabled}><i /> End Test</button>
      </div>
    </header>
  );
}
