import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { all, create, type EvalFunction } from 'mathjs';
import { FloatWindow } from './Tools';
import { IconGear, IconKeyboard, IconPlus, IconRedo, IconUndo, IconX } from '../components/icons';

/*
 * Original graphing calculator (offline). Layout follows the observed testing-software calculator window:
 * title bar, expression list on the left, graph on the right, resizable corner.
 * Supports: arithmetic, implicit multiplication (3x), ^, sqrt, pi, trig (deg/rad), log/ln, abs, nCr/nPr, !,
 * variable assignment (a=3), function definition f(x)=..., graphing y=... or any expression in x.
 */

const mathRad = create(all, {});
const mathDeg = create(all, {});
const d2r = Math.PI / 180;
mathDeg.import({
  sin: (x: number) => Math.sin(x * d2r), cos: (x: number) => Math.cos(x * d2r), tan: (x: number) => Math.tan(x * d2r),
  asin: (x: number) => Math.asin(x) / d2r, acos: (x: number) => Math.acos(x) / d2r, atan: (x: number) => Math.atan(x) / d2r,
}, { override: true });
for (const m of [mathRad, mathDeg]) {
  m.import({
    ln: (x: number) => Math.log(x),
    log: (x: number, b?: number) => (b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b)),
    nCr: (n: number, r: number) => m.combinations(n, r), nPr: (n: number, r: number) => m.permutations(n, r),
  }, { override: true });
}

const COLORS = ['#c74440', '#2d70b3', '#388c46', '#6042a6', '#fa7e19', '#000000'];

function normalize(s: string) {
  return s
    .replace(/π/g, 'pi').replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([\d.]+|[a-z])/gi, 'sqrt($1)')
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>=')
    .replace(/(\d)\s*\(/g, '$1*(').replace(/\)\s*\(/g, ')*(');
}

function fmt(v: unknown): string {
  if (typeof v === 'number') {
    if (!isFinite(v)) return isNaN(v) ? 'undefined' : v > 0 ? '∞' : '−∞';
    if (Math.abs(v) < 1e-12) return '0';
    const a = Math.abs(v);
    if (a >= 1e12 || a < 1e-6) return v.toExponential(6).replace(/\.?0+e/, 'e');
    return String(Number(v.toPrecision(10)));
  }
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (v && typeof v === 'object' && 'toString' in v) return String(v);
  return String(v);
}

interface RowOut { kind: 'empty' | 'value' | 'plot' | 'def' | 'error'; text?: string; fn?: (x: number) => number }

function evaluateRows(rows: string[], deg: boolean): RowOut[] {
  const m = deg ? mathDeg : mathRad;
  const scope: Record<string, unknown> = {};
  return rows.map((raw) => {
    const s = normalize(raw.trim());
    if (!s) return { kind: 'empty' };
    try {
      let mm: RegExpMatchArray | null;
      if ((mm = s.match(/^y\s*=\s*(.+)$/))) {
        const c = m.compile(mm[1]);
        const sc = { ...scope };
        return { kind: 'plot', fn: (x: number) => Number(c.evaluate({ ...sc, x })) };
      }
      if ((mm = s.match(/^([a-zA-Z])\s*\(\s*x\s*\)\s*=\s*(.+)$/))) {
        const c = m.compile(mm[2]);
        const sc = { ...scope };
        const fn = (x: number) => Number(c.evaluate({ ...sc, x }));
        scope[mm[1]] = fn;
        return { kind: 'plot', fn };
      }
      if ((mm = s.match(/^([a-wzA-WZ][a-zA-Z0-9]*)\s*=\s*([^=].*)$/)) && !['pi', 'e'].includes(mm[1])) {
        const v = m.evaluate(mm[2], { ...scope });
        scope[mm[1]] = v;
        return { kind: 'def', text: `${mm[1]} = ${fmt(v)}` };
      }
      let c: EvalFunction;
      try { c = m.compile(s); } catch (e) { return { kind: 'error', text: 'Check the expression' }; }
      try {
        const v = c.evaluate({ ...scope });
        if (typeof v === 'function') return { kind: 'error', text: 'Add an input, like f(2)' };
        return { kind: 'value', text: '= ' + fmt(v) };
      } catch (e: any) {
        if (/Undefined symbol x\b/.test(String(e?.message))) {
          const sc = { ...scope };
          return { kind: 'plot', fn: (x: number) => Number(c.evaluate({ ...sc, x })) };
        }
        const msg = String(e?.message ?? 'Error');
        const u = msg.match(/Undefined symbol (\w+)/);
        return { kind: 'error', text: u ? `"${u[1]}" is not defined` : 'Check the expression' };
      }
    } catch {
      return { kind: 'error', text: 'Check the expression' };
    }
  });
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}

function Graph({ outs, rows }: { outs: RowOut[]; rows: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ cx: 0, cy: 0, ppu: 0 }); // ppu=0 => auto fit -10..10
  const [size, setSize] = useState({ w: 380, h: 440 });
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ppu = view.ppu || size.w / 21;

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = size.w * dpr; c.height = size.h * dpr;
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#fff'; g.fillRect(0, 0, size.w, size.h);
    const X = (x: number) => size.w / 2 + (x - view.cx) * ppu;
    const Y = (y: number) => size.h / 2 - (y - view.cy) * ppu;
    const x0 = view.cx - size.w / 2 / ppu, x1 = view.cx + size.w / 2 / ppu;
    const y0 = view.cy - size.h / 2 / ppu, y1 = view.cy + size.h / 2 / ppu;
    const step = niceStep(50 / ppu);
    const minor = step / 5;
    g.lineWidth = 1;
    g.strokeStyle = '#eeeeee';
    for (let x = Math.ceil(x0 / minor) * minor; x <= x1; x += minor) { g.beginPath(); g.moveTo(Math.round(X(x)) + .5, 0); g.lineTo(Math.round(X(x)) + .5, size.h); g.stroke(); }
    for (let y = Math.ceil(y0 / minor) * minor; y <= y1; y += minor) { g.beginPath(); g.moveTo(0, Math.round(Y(y)) + .5); g.lineTo(size.w, Math.round(Y(y)) + .5); g.stroke(); }
    g.strokeStyle = '#cccccc';
    for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { g.beginPath(); g.moveTo(Math.round(X(x)) + .5, 0); g.lineTo(Math.round(X(x)) + .5, size.h); g.stroke(); }
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { g.beginPath(); g.moveTo(0, Math.round(Y(y)) + .5); g.lineTo(size.w, Math.round(Y(y)) + .5); g.stroke(); }
    g.strokeStyle = '#000'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(size.w, Y(0)); g.stroke();
    g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), size.h); g.stroke();
    g.fillStyle = '#000'; g.font = '13px Arial'; g.textAlign = 'center'; g.textBaseline = 'top';
    const lab = (v: number) => String(Number(v.toPrecision(6)));
    const ly = Math.min(size.h - 16, Math.max(2, Y(0) + 4));
    for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) if (Math.abs(x) > step / 2) g.fillText(lab(x), X(x), ly);
    g.textAlign = 'right'; g.textBaseline = 'middle';
    const lx = Math.min(size.w - 4, Math.max(28, X(0) - 5));
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) if (Math.abs(y) > step / 2) g.fillText(lab(y), lx, Y(y));
    g.textAlign = 'right'; g.textBaseline = 'top'; g.fillText('0', X(0) - 4, Y(0) + 4);
    outs.forEach((o, i) => {
      if (o.kind !== 'plot' || !o.fn) return;
      g.strokeStyle = COLORS[i % COLORS.length]; g.lineWidth = 2.5;
      g.beginPath();
      let pen = false; let prevY = 0;
      for (let px = 0; px <= size.w; px += 1) {
        const x = view.cx + (px - size.w / 2) / ppu;
        let y: number;
        try { y = o.fn(x); } catch { y = NaN; }
        if (!isFinite(y)) { pen = false; continue; }
        const py = Y(y);
        if (pen && Math.abs(py - prevY) > size.h * 2) pen = false;
        if (!pen) { g.moveTo(px, py); pen = true; } else g.lineTo(px, py);
        prevY = py;
      }
      g.stroke();
    });
  }, [outs, rows, view, size, ppu]);

  const zoom = (f: number) => setView((v) => ({ ...v, ppu: Math.min(5000, Math.max(0.5, (v.ppu || size.w / 21) * f)) }));

  return (
    <div ref={wrap} style={{ position: 'relative', flex: 1, minWidth: 0, overflow: 'hidden', cursor: drag.current ? 'grabbing' : 'grab' }}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy }; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; setView((v) => ({ ...v, cx: d.cx - (e.clientX - d.x) / ppu, cy: d.cy + (e.clientY - d.y) / ppu })); }}
      onPointerUp={() => { drag.current = null; }}
      onWheel={(e) => zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1)}>
      <canvas ref={ref} style={{ width: size.w, height: size.h, display: 'block' }} aria-label="Graph" />
      <div style={{ position: 'absolute', right: 8, top: 8, display: 'flex', flexDirection: 'column', gap: 6 }} onPointerDown={(e) => e.stopPropagation()}>
        <button className="calc-gbtn" title="Default viewport" onClick={() => setView({ cx: 0, cy: 0, ppu: 0 })}>⌂</button>
        <button className="calc-gbtn" title="Zoom in" onClick={() => zoom(1.5)}>+</button>
        <button className="calc-gbtn" title="Zoom out" onClick={() => zoom(1 / 1.5)}>−</button>
      </div>
    </div>
  );
}

const memory = new Map<string, string[]>();

const KEYS: { k: string; ins?: string; w?: number; cls?: string }[] = [
  { k: 'x' }, { k: 'y' }, { k: 'a²', ins: '^2' }, { k: 'aᵇ', ins: '^' }, { k: '7' }, { k: '8' }, { k: '9' }, { k: '÷', ins: '/' }, { k: 'sin', ins: 'sin(' },
  { k: '(' }, { k: ')' }, { k: '<', ins: '<' }, { k: '>', ins: '>' }, { k: '4' }, { k: '5' }, { k: '6' }, { k: '×', ins: '*' }, { k: 'cos', ins: 'cos(' },
  { k: '|a|', ins: 'abs(' }, { k: ',' }, { k: '≤', ins: '<=' }, { k: '≥', ins: '>=' }, { k: '1' }, { k: '2' }, { k: '3' }, { k: '−', ins: '-' }, { k: 'tan', ins: 'tan(' },
  { k: '√', ins: 'sqrt(' }, { k: 'π', ins: 'pi' }, { k: 'ln', ins: 'ln(' }, { k: 'log', ins: 'log(' }, { k: '0' }, { k: '.' }, { k: '=' }, { k: '+' }, { k: 'n!', ins: '!' },
];

export function Calculator({ memKey, onClose }: { memKey: string; onClose: () => void }) {
  const [rows, setRows] = useState<string[]>(() => memory.get(memKey) ?? ['', '']);
  const [hist, setHist] = useState<{ past: string[][]; future: string[][] }>({ past: [], future: [] });
  const [deg, setDeg] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [listOpen, setListOpen] = useState(true);
  const [keypad, setKeypad] = useState(false);
  const [min, setMin] = useState(false);
  const [focus, setFocus] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { memory.set(memKey, rows); }, [memKey, rows]);
  const outs = useMemo(() => evaluateRows(rows, deg), [rows, deg]);

  const commit = (next: string[]) => {
    setHist((h) => ({ past: [...h.past.slice(-50), rows], future: [] }));
    setRows(next.length ? next : ['']);
  };
  const setRow = (i: number, v: string) => {
    const next = rows.slice(); next[i] = v;
    if (i === rows.length - 1 && v) next.push('');
    commit(next);
  };
  const undo = () => setHist((h) => { if (!h.past.length) return h; const prev = h.past[h.past.length - 1]; setRows(prev); return { past: h.past.slice(0, -1), future: [rows, ...h.future] }; });
  const redo = () => setHist((h) => { if (!h.future.length) return h; const nx = h.future[0]; setRows(nx); return { past: [...h.past, rows], future: h.future.slice(1) }; });

  const press = (key: { k: string; ins?: string }) => {
    const el = inputs.current[focus];
    const val = rows[focus] ?? '';
    const ins = key.ins ?? key.k;
    const s = el?.selectionStart ?? val.length, e = el?.selectionEnd ?? val.length;
    const nv = val.slice(0, s) + ins + val.slice(e);
    setRow(focus, nv);
    requestAnimationFrame(() => { const t = inputs.current[focus]; if (t) { t.focus(); t.setSelectionRange(s + ins.length, s + ins.length); } });
  };

  const W = Math.min(700, window.innerWidth - 40);
  return (
    <FloatWindow title="Graphing Calculator" initial={{ x: window.innerWidth - W - 16, y: 62, w: W, h: 492 }} minW={420} minH={300}
      onClose={onClose} onMinimize={() => setMin((m) => !m)} minimized={min}>
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {listOpen && (
          <div style={{ width: 320, borderRight: '1px solid #ccc', display: 'flex', flexDirection: 'column', position: 'relative', background: '#fff' }}>
            <div style={{ height: 48, background: '#f3f3f3', borderBottom: '1px solid #ddd', display: 'flex', alignItems: 'center', padding: '0 8px', gap: 6 }}>
              <button className="calc-tbtn" title="Add expression" onClick={() => commit([...rows, ''])}><IconPlus /></button>
              <span style={{ flex: 1 }} />
              <button className="calc-tbtn" title="Undo" onClick={undo} disabled={!hist.past.length}><IconUndo /></button>
              <button className="calc-tbtn" title="Redo" onClick={redo} disabled={!hist.future.length}><IconRedo /></button>
              <span style={{ flex: 1 }} />
              <button className="calc-tbtn" title="Settings" onClick={() => setShowSettings((s) => !s)}><IconGear size={18} /></button>
              <button className="calc-tbtn" title="Hide expression list" onClick={() => setListOpen(false)} style={{ fontSize: 22, fontWeight: 700 }}>«</button>
            </div>
            {showSettings && (
              <div style={{ position: 'absolute', top: 50, right: 8, background: '#fff', border: '1px solid #ccc', borderRadius: 4, boxShadow: '0 2px 8px rgba(0,0,0,.2)', padding: 10, zIndex: 5, fontSize: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>Angle mode</div>
                <label style={{ display: 'block' }}><input type="radio" checked={deg} onChange={() => setDeg(true)} /> Degrees</label>
                <label style={{ display: 'block' }}><input type="radio" checked={!deg} onChange={() => setDeg(false)} /> Radians</label>
                <button className="calc-clear" onClick={() => { commit(['', '']); setShowSettings(false); }}>Clear all expressions</button>
              </div>
            )}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {rows.map((r, i) => {
                const o = outs[i];
                return (
                  <div key={i} className={`calc-row ${focus === i ? 'f' : ''}`}>
                    <div className="calc-gutter">
                      <span>{i + 1}</span>
                      {o?.kind === 'plot' && <i style={{ background: COLORS[i % COLORS.length] }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0, padding: '8px 4px 6px 8px' }}>
                      <input
                        ref={(el) => { inputs.current[i] = el; }}
                        className="calc-input"
                        value={r}
                        spellCheck={false}
                        aria-label={`Expression ${i + 1}`}
                        onFocus={() => setFocus(i)}
                        onChange={(e) => setRow(i, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') { e.preventDefault(); const next = rows.slice(); next.splice(i + 1, 0, ''); flushSync(() => { commit(next); setFocus(i + 1); }); inputs.current[i + 1]?.focus(); }
                          if (e.key === 'ArrowDown') inputs.current[i + 1]?.focus();
                          if (e.key === 'ArrowUp') inputs.current[i - 1]?.focus();
                        }}
                      />
                      {o && (o.kind === 'value' || o.kind === 'def') && <div className="calc-out">{o.text}</div>}
                      {o && o.kind === 'error' && <div className="calc-err">⚠ {o.text}</div>}
                    </div>
                    <button className="calc-del" title="Delete" onClick={() => { const next = rows.slice(); next.splice(i, 1); commit(next); }}><IconX size={13} /></button>
                  </div>
                );
              })}
            </div>
            <button className="calc-kbtoggle" title="Keypad" onClick={() => setKeypad((k) => !k)}><IconKeyboard /> <span style={{ fontSize: 10 }}>{keypad ? '▼' : '▲'}</span></button>
          </div>
        )}
        {!listOpen && (
          <button className="calc-tbtn" style={{ position: 'absolute', left: 6, top: 6, zIndex: 3, background: '#f3f3f3', fontSize: 22, fontWeight: 700 }} title="Show expression list" onClick={() => setListOpen(true)}>»</button>
        )}
        <Graph outs={outs} rows={rows} />
      </div>
      {keypad && (
        <div className="calc-keypad">
          {KEYS.map((k) => (
            <button key={k.k} onMouseDown={(e) => e.preventDefault()} onClick={() => press(k)} className={/\d|\./.test(k.k) && k.k.length === 1 ? 'num' : ''}>{k.k}</button>
          ))}
          <button onMouseDown={(e) => e.preventDefault()} onClick={() => { const el = inputs.current[focus]; const v = rows[focus] ?? ''; const s = el?.selectionStart ?? v.length; if (s > 0) { setRow(focus, v.slice(0, s - 1) + v.slice(s)); requestAnimationFrame(() => { inputs.current[focus]?.setSelectionRange(s - 1, s - 1); inputs.current[focus]?.focus(); }); } }}>⌫</button>
          <button onMouseDown={(e) => e.preventDefault()} onClick={() => { const next = rows.slice(); next.splice(focus + 1, 0, ''); flushSync(() => { commit(next); setFocus(focus + 1); }); inputs.current[focus + 1]?.focus(); }} style={{ background: '#2f72dc', color: '#fff' }}>↵</button>
        </div>
      )}
    </FloatWindow>
  );
}

export { evaluateRows as _evaluateRowsForTests };
