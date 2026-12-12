import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { FigureSpec, HighlightRange } from '../types';
import { IconMinus, IconX, IconZoom, IconZoomOut } from '../components/icons';

/* ------------------------------------------------------------------ */
/* Draggable / resizable floating window                               */
/* ------------------------------------------------------------------ */
type Box = { x: number; y: number; w: number; h: number };
export function FloatWindow({ title, initial, minW = 240, minH = 120, onClose, onMinimize, minimized, children, help, className, bodyStyle, onBox, resizable = true }: {
  title: string; initial: Box; minW?: number; minH?: number;
  onClose: () => void; onMinimize?: () => void; minimized?: boolean; children: ReactNode; help?: string; className?: string; bodyStyle?: React.CSSProperties;
  onBox?: (b: Box) => void; resizable?: boolean;
}) {
  const [box, setBox] = useState(initial);
  useEffect(() => { onBox?.(box); }, [box, onBox]);
  const drag = useRef<{ mode: 'move' | 'size'; sx: number; sy: number; b: typeof box } | null>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current; if (!d) return;
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (d.mode === 'move') {
        setBox({ ...d.b, x: Math.min(window.innerWidth - 80, Math.max(-d.b.w + 80, d.b.x + dx)), y: Math.min(window.innerHeight - 40, Math.max(0, d.b.y + dy)) });
      } else {
        setBox({ ...d.b, w: Math.max(minW, d.b.w + dx), h: Math.max(minH, d.b.h + dy) });
      }
    };
    const up = () => { drag.current = null; document.body.style.userSelect = ''; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, [minW, minH]);
  const start = (mode: 'move' | 'size') => (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button') && mode === 'move') return;
    drag.current = { mode, sx: e.clientX, sy: e.clientY, b: box };
    document.body.style.userSelect = 'none';
    e.preventDefault();
  };
  return (
    <div className={`utd-float ${className ?? ''}`} style={{ left: box.x, top: box.y, width: box.w, height: minimized ? 38 : box.h }} role="dialog" aria-label={title}>
      <div className="utd-float-title" onPointerDown={start('move')}>
        <span className="t">{title}</span>
        {help && <button title={help} aria-label="Help"><span className="utd-help" style={{ width: 22, height: 22, fontSize: 14 }}>?</span></button>}
        {onMinimize && <button onClick={onMinimize} aria-label="Minimize"><IconMinus /></button>}
        <button onClick={onClose} aria-label="Close"><IconX size={16} /></button>
      </div>
      {!minimized && <div style={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', flexDirection: 'column', ...bodyStyle }}>{children}</div>}
      {!minimized && resizable && <div className="utd-resize" onPointerDown={start('size')} aria-hidden />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Highlighter                                                         */
/* ------------------------------------------------------------------ */
// Uses the CSS Custom Highlight API (Chromium 105+, Safari 17.2+); types come from lib.dom.

function rangeFromOffsets(root: Element, start: number, end: number): Range | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let pos = 0;
  let sNode: Text | null = null, sOff = 0, eNode: Text | null = null, eOff = 0;
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const t = n as Text;
    const len = t.data.length;
    if (!sNode && start <= pos + len) { sNode = t; sOff = start - pos; }
    if (end <= pos + len) { eNode = t; eOff = end - pos; break; }
    pos += len;
  }
  if (!sNode || !eNode) return null;
  const r = document.createRange();
  try { r.setStart(sNode, sOff); r.setEnd(eNode, eOff); } catch { return null; }
  return r;
}

export function useUserHighlights(rootRef: React.RefObject<HTMLElement>, highlights: Record<string, HighlightRange[]>) {
  useLayoutEffect(() => {
    const css = (globalThis as any).CSS;
    if (!css?.highlights || typeof Highlight === 'undefined') return;
    const root = rootRef.current;
    if (!root) return;
    const ranges: Range[] = [];
    root.querySelectorAll('[data-hlkey]').forEach((el) => {
      const key = el.getAttribute('data-hlkey')!;
      for (const h of highlights[key] ?? []) {
        const r = rangeFromOffsets(el, h.start, h.end);
        if (r) ranges.push(r);
      }
    });
    css.highlights.set('user-hl', new Highlight(...ranges));
  });
}

/** Returns {key, start, end} for the current selection if it lies inside a single highlightable container. */
export function selectionToRange(): { key: string; start: number; end: number } | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const r = sel.getRangeAt(0);
  const host = (n: Node) => (n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest('[data-hlkey]') ?? null;
  const a = host(r.startContainer), b = host(r.endContainer);
  if (!a || a !== b) return null;
  const pre = document.createRange();
  pre.setStart(a, 0);
  pre.setEnd(r.startContainer, r.startOffset);
  const start = pre.toString().length;
  const end = start + r.toString().length;
  if (end <= start) return null;
  return { key: a.getAttribute('data-hlkey')!, start, end };
}

/* ------------------------------------------------------------------ */
/* Line reader                                                         */
/* ------------------------------------------------------------------ */
export function LineReader({ onClose }: { onClose: () => void }) {
  return (
    <FloatWindow title="Line Reader" initial={{ x: 3, y: 59, w: 625, h: 400 }} minW={200} minH={100} onClose={onClose}
      help="Drag the title bar to move the reader over the line you want to read. Drag the lower-right corner to resize it." className="line-reader"
      bodyStyle={{ background: 'transparent', overflow: 'hidden' }}>
      <div className="lr-slot" aria-hidden />
    </FloatWindow>
  );
}

/* ------------------------------------------------------------------ */
/* Magnifier: lens with a live clone of the driver at 2x               */
/* ------------------------------------------------------------------ */
export function Magnifier({ targetId, onClose }: { targetId: string; onClose: () => void }) {
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box>({ x: 3, y: 59, w: 400, h: 300 });
  const refresh = useCallback(() => {
    const src = document.getElementById(targetId);
    if (!src || !inner.current) return;
    const clone = src.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    clone.style.position = 'absolute';
    clone.style.inset = '0';
    clone.style.width = window.innerWidth + 'px';
    clone.style.height = window.innerHeight + 'px';
    // keep scroll positions of panes in the copy
    const from = src.querySelectorAll<HTMLElement>('*');
    const to = clone.querySelectorAll<HTMLElement>('*');
    inner.current.replaceChildren(clone);
    from.forEach((el, i) => { if (el.scrollTop || el.scrollLeft) { to[i].scrollTop = el.scrollTop; to[i].scrollLeft = el.scrollLeft; } });
  }, [targetId]);
  useEffect(() => {
    refresh();
    const t = window.setInterval(refresh, 700);
    return () => window.clearInterval(t);
  }, [refresh]);
  const onBox = useCallback((b: Box) => setBox(b), []);
  const Z = 2, HEAD = 38;
  // Shows the content under the window's body at 2x, anchored at the body's top-left corner.
  const ox = box.x, oy = box.y + HEAD;
  return (
    <FloatWindow title="Magnifier" initial={{ x: 3, y: 59, w: 400, h: 300 }} minW={200} minH={140} onClose={onClose} onBox={onBox}
      help="Drag the title bar to move the magnifier over the content you want to enlarge. Drag the lower-right corner to resize it." className="magnifier"
      bodyStyle={{ overflow: 'hidden', background: '#fff' }}>
      <div ref={inner} aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, transformOrigin: '0 0',
        transform: `translate(${-ox * Z}px, ${-oy * Z}px) scale(${Z})`, pointerEvents: 'none' }} />
    </FloatWindow>
  );
}

/* ------------------------------------------------------------------ */
/* Image zoom dialog                                                   */
/* ------------------------------------------------------------------ */
export function ZoomDialog({ fig, onClose }: { fig: FigureSpec; onClose: () => void }) {
  const [z, setZ] = useState(100);
  const stage = useRef<HTMLDivElement>(null);
  const nudge = (dx: number, dy: number) => stage.current?.scrollBy({ left: dx, top: dy, behavior: 'smooth' });
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowUp') nudge(0, -40); if (e.key === 'ArrowDown') nudge(0, 40);
      if (e.key === 'ArrowLeft') nudge(-40, 0); if (e.key === 'ArrowRight') nudge(40, 0);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const base = (fig.width ?? 230) * 1.0;
  return (
    <div className="zoom-dialog" role="dialog" aria-label="Image Zoom">
      <div className="top">
        <span>Use the arrow keys or mouse to scroll the image.</span>
        <button onClick={onClose} aria-label="Close zoom" style={{ background: 'none', border: 0, cursor: 'pointer', color: '#4A4F54' }}><IconX size={18} /></button>
      </div>
      <div className="zoom-ctrl">
        <button aria-label="Zoom in" onClick={() => setZ((v) => Math.min(400, v + 25))}><IconZoom /></button>
        <button aria-label="Zoom out" onClick={() => setZ((v) => Math.max(50, v - 25))}><IconZoomOut /></button>
        <div style={{ fontSize: 22, lineHeight: '24px' }}>Image Zoom<br />{z}%</div>
      </div>
      <div className="zoom-stage" ref={stage}>
        <div style={{ width: base * (z / 100) * 1.6, flex: 'none', padding: 20 }}>{fig.render()}</div>
      </div>
      <div className="zoom-pad">
        <span /><button aria-label="Scroll up" onClick={() => nudge(0, -60)}>↑</button><span />
        <button aria-label="Scroll left" onClick={() => nudge(-60, 0)}>←</button><span /><button aria-label="Scroll right" onClick={() => nudge(60, 0)}>→</button>
        <span /><button aria-label="Scroll down" onClick={() => nudge(0, 60)}>↓</button><span />
      </div>
    </div>
  );
}
