import type { ReactNode } from 'react';

/* Drawing kit for original line-art figures (black on white, serif italic labels). */

export function Svg({ w, h, children, pad = 0 }: { w: number; h: number; children: ReactNode; pad?: number }) {
  return (
    <svg viewBox={`${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}`} width="100%" style={{ maxWidth: w + 2 * pad, overflow: 'visible' }}
      fill="none" stroke="#000" strokeWidth={1.4} fontSize={13} xmlns="http://www.w3.org/2000/svg">
      {children}
    </svg>
  );
}

export function T({ x, y, children, i = true, size = 13, anchor = 'middle', bold = false }: {
  x: number; y: number; children: ReactNode; i?: boolean; size?: number; anchor?: 'start' | 'middle' | 'end'; bold?: boolean;
}) {
  return (
    <text x={x} y={y} fill="#000" stroke="none" fontSize={size} fontStyle={i ? 'italic' : 'normal'} fontWeight={bold ? 700 : 400}
      textAnchor={anchor} dominantBaseline="middle">{children}</text>
  );
}

export const Line = ({ a, b, dash, w }: { a: [number, number]; b: [number, number]; dash?: boolean; w?: number }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeDasharray={dash ? '4 3' : undefined} strokeWidth={w} />
);
export const Poly = ({ pts, fill = 'none', closed = true }: { pts: [number, number][]; fill?: string; closed?: boolean }) =>
  closed ? <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} /> : <polyline points={pts.map((p) => p.join(',')).join(' ')} fill={fill} />;
export const Dot = ({ p, r = 2.6, fill = '#000' }: { p: [number, number]; r?: number; fill?: string }) => <circle cx={p[0]} cy={p[1]} r={r} fill={fill} stroke="none" />;

/** Right-angle marker at vertex v, between directions to p1 and p2 */
export function RightMark({ v, p1, p2, s = 9 }: { v: [number, number]; p1: [number, number]; p2: [number, number]; s?: number }) {
  const u = (p: [number, number]) => { const dx = p[0] - v[0], dy = p[1] - v[1]; const L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
  const a = u(p1), b = u(p2);
  const q1: [number, number] = [v[0] + a[0] * s, v[1] + a[1] * s];
  const q2: [number, number] = [v[0] + (a[0] + b[0]) * s, v[1] + (a[1] + b[1]) * s];
  const q3: [number, number] = [v[0] + b[0] * s, v[1] + b[1] * s];
  return <polyline points={[q1, q2, q3].map((p) => p.join(',')).join(' ')} strokeWidth={1} />;
}

/** Coordinate plane helper */
export interface Plane { X: (x: number) => number; Y: (y: number) => number; w: number; h: number }
export function makePlane(xmin: number, xmax: number, ymin: number, ymax: number, unit: number): Plane {
  return { X: (x) => (x - xmin) * unit, Y: (y) => (ymax - y) * unit, w: (xmax - xmin) * unit, h: (ymax - ymin) * unit };
}

export function Axes({ P, xmin, xmax, ymin, ymax, grid = false, ticks = true, labels = true, step = 1, labelEvery = 1 }: {
  P: Plane; xmin: number; xmax: number; ymin: number; ymax: number; grid?: boolean; ticks?: boolean; labels?: boolean; step?: number; labelEvery?: number;
}) {
  const out: ReactNode[] = [];
  for (let x = Math.ceil(xmin / step) * step; x <= xmax; x += step) {
    if (grid) out.push(<line key={'gx' + x} x1={P.X(x)} y1={0} x2={P.X(x)} y2={P.h} stroke="#C8C8C8" strokeWidth={0.7} />);
  }
  for (let y = Math.ceil(ymin / step) * step; y <= ymax; y += step) {
    if (grid) out.push(<line key={'gy' + y} x1={0} y1={P.Y(y)} x2={P.w} y2={P.Y(y)} stroke="#C8C8C8" strokeWidth={0.7} />);
  }
  const x0 = Math.min(Math.max(0, xmin), xmax), y0 = Math.min(Math.max(0, ymin), ymax);
  out.push(<line key="ax" x1={0} y1={P.Y(y0)} x2={P.w} y2={P.Y(y0)} strokeWidth={1.2} markerEnd="url(#arr)" markerStart="url(#arr)" />);
  out.push(<line key="ay" x1={P.X(x0)} y1={P.h} x2={P.X(x0)} y2={0} strokeWidth={1.2} markerEnd="url(#arr)" markerStart="url(#arr)" />);
  if (ticks) {
    for (let x = Math.ceil(xmin / step) * step; x <= xmax; x += step) {
      if (Math.abs(x) < 1e-9 || x === xmin || x === xmax) continue;
      out.push(<line key={'tx' + x} x1={P.X(x)} y1={P.Y(y0) - 3} x2={P.X(x)} y2={P.Y(y0) + 3} strokeWidth={1} />);
      if (labels && Math.round(x / step) % labelEvery === 0) out.push(<T key={'lx' + x} x={P.X(x)} y={P.Y(y0) + 12} i={false} size={11}>{x}</T>);
    }
    for (let y = Math.ceil(ymin / step) * step; y <= ymax; y += step) {
      if (Math.abs(y) < 1e-9 || y === ymin || y === ymax) continue;
      out.push(<line key={'ty' + y} x1={P.X(x0) - 3} y1={P.Y(y)} x2={P.X(x0) + 3} y2={P.Y(y)} strokeWidth={1} />);
      if (labels && Math.round(y / step) % labelEvery === 0) out.push(<T key={'ly' + y} x={P.X(x0) - 10} y={P.Y(y)} i={false} size={11} anchor="end">{y}</T>);
    }
  }
  return (
    <g>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 L9 5 L0 9 z" fill="#000" stroke="none" />
        </marker>
      </defs>
      {out}
      <T x={P.w + 8} y={P.Y(y0) + 1} anchor="start">x</T>
      <T x={P.X(x0) + 2} y={-9} anchor="start">y</T>
    </g>
  );
}

export function FnPath({ P, f, from, to, n = 160, dash }: { P: Plane; f: (x: number) => number; from: number; to: number; n?: number; dash?: boolean }) {
  let d = '';
  let pen = false;
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    const y = f(x);
    if (!isFinite(y)) { pen = false; continue; }
    d += `${pen ? 'L' : 'M'}${P.X(x).toFixed(2)},${P.Y(y).toFixed(2)}`;
    pen = true;
  }
  return <path d={d} strokeWidth={1.6} strokeDasharray={dash ? '5 4' : undefined} />;
}

/* -------- Data charts for Science passages -------- */
export interface Series { name: string; points: [number, number][]; marker?: 'square' | 'circle' | 'triangle' | 'diamond'; dash?: boolean }

function Marker({ x, y, m }: { x: number; y: number; m?: Series['marker'] }) {
  if (m === 'square') return <rect x={x - 3.5} y={y - 3.5} width={7} height={7} fill="#000" stroke="none" />;
  if (m === 'triangle') return <polygon points={`${x},${y - 4.5} ${x - 4.5},${y + 3.5} ${x + 4.5},${y + 3.5}`} fill="#000" stroke="none" />;
  if (m === 'diamond') return <polygon points={`${x},${y - 5} ${x - 4.5},${y} ${x},${y + 5} ${x + 4.5},${y}`} fill="#fff" stroke="#000" strokeWidth={1.2} />;
  return <circle cx={x} cy={y} r={3.5} fill="#000" stroke="none" />;
}

export function Chart({ w = 360, h = 230, xr, yr, xstep, ystep, xlabel, ylabel, series, lines = true, legend = true, xticks }: {
  w?: number; h?: number; xr: [number, number]; yr: [number, number]; xstep: number; ystep: number; xlabel: string; ylabel: string;
  series: Series[]; lines?: boolean; legend?: boolean; xticks?: { v: number; label: string }[];
}) {
  const L = 52, B = 40, R = legend && series.length > 1 ? 120 : 14, Tp = 10;
  const pw = w - L - R, ph = h - B - Tp;
  const X = (x: number) => L + ((x - xr[0]) / (xr[1] - xr[0])) * pw;
  const Y = (y: number) => Tp + ph - ((y - yr[0]) / (yr[1] - yr[0])) * ph;
  const xs: ReactNode[] = [], ys: ReactNode[] = [];
  const fmt = (v: number) => (Math.abs(v) < 1e-9 ? '0' : Number(v.toFixed(3)).toString());
  if (xticks) xticks.forEach((t, i) => xs.push(
    <g key={'x' + i}><line x1={X(t.v)} y1={Tp + ph} x2={X(t.v)} y2={Tp + ph + 4} strokeWidth={1} /><T x={X(t.v)} y={Tp + ph + 13} i={false} size={11}>{t.label}</T></g>));
  else for (let v = xr[0]; v <= xr[1] + 1e-9; v += xstep) xs.push(
    <g key={'x' + v}><line x1={X(v)} y1={Tp + ph} x2={X(v)} y2={Tp + ph + 4} strokeWidth={1} /><T x={X(v)} y={Tp + ph + 13} i={false} size={11}>{fmt(v)}</T></g>);
  for (let v = yr[0]; v <= yr[1] + 1e-9; v += ystep) ys.push(
    <g key={'y' + v}><line x1={L} y1={Y(v)} x2={L + pw} y2={Y(v)} stroke="#999" strokeWidth={0.6} strokeDasharray="2 2" />
      <line x1={L - 4} y1={Y(v)} x2={L} y2={Y(v)} strokeWidth={1} /><T x={L - 7} y={Y(v)} i={false} size={11} anchor="end">{fmt(v)}</T></g>);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }} fill="none" stroke="#000" strokeWidth={1.2} xmlns="http://www.w3.org/2000/svg">
      {ys}
      <rect x={L} y={Tp} width={pw} height={ph} strokeWidth={1.2} />
      {xs}
      <T x={L + pw / 2} y={h - 8} i={false} size={12}>{xlabel}</T>
      <text x={14} y={Tp + ph / 2} fill="#000" stroke="none" fontSize={12} textAnchor="middle" transform={`rotate(-90 14 ${Tp + ph / 2})`}>{ylabel}</text>
      {series.map((s, si) => (
        <g key={si}>
          {lines && <polyline points={s.points.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} strokeWidth={1.3} strokeDasharray={s.dash ? '5 3' : undefined} />}
          {s.points.map(([x, y], i) => <Marker key={i} x={X(x)} y={Y(y)} m={s.marker} />)}
        </g>
      ))}
      {legend && series.length > 1 && (
        <g>
          <rect x={L + pw + 10} y={Tp} width={R - 14} height={18 + series.length * 18} strokeWidth={1} fill="#fff" />
          <T x={L + pw + 10 + (R - 14) / 2} y={Tp + 11} size={12}>Key</T>
          {series.map((s, i) => (
            <g key={i}>
              <Marker x={L + pw + 20} y={Tp + 28 + i * 18} m={s.marker} />
              <T x={L + pw + 30} y={Tp + 28 + i * 18} i={false} size={11} anchor="start">{s.name}</T>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

export function BarChart({ w = 360, h = 230, cats, values, yr, ystep, xlabel, ylabel, series }: {
  w?: number; h?: number; cats: string[]; values: number[][]; yr: [number, number]; ystep: number; xlabel: string; ylabel: string; series?: string[];
}) {
  const L = 52, B = 40, R = series && series.length > 1 ? 120 : 14, Tp = 10;
  const pw = w - L - R, ph = h - B - Tp;
  const Y = (y: number) => Tp + ph - ((y - yr[0]) / (yr[1] - yr[0])) * ph;
  const groupW = pw / cats.length;
  const k = values[0].length;
  const barW = (groupW * 0.7) / k;
  const fills = ['#000', '#fff', '#888', 'url(#hatch)'];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }} fill="none" stroke="#000" strokeWidth={1.2} xmlns="http://www.w3.org/2000/svg">
      <defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 L5 0" stroke="#000" strokeWidth="1" /></pattern></defs>
      {Array.from({ length: Math.round((yr[1] - yr[0]) / ystep) + 1 }, (_, i) => yr[0] + i * ystep).map((v) => (
        <g key={v}><line x1={L - 4} y1={Y(v)} x2={L} y2={Y(v)} strokeWidth={1} /><T x={L - 7} y={Y(v)} i={false} size={11} anchor="end">{v}</T>
          <line x1={L} y1={Y(v)} x2={L + pw} y2={Y(v)} stroke="#999" strokeWidth={0.6} strokeDasharray="2 2" /></g>
      ))}
      {cats.map((c, ci) => (
        <g key={c}>
          {values[ci].map((v, j) => (
            <rect key={j} x={L + ci * groupW + groupW * 0.15 + j * barW} y={Y(v)} width={barW} height={Y(yr[0]) - Y(v)} fill={fills[j % 4]} strokeWidth={1} />
          ))}
          <T x={L + ci * groupW + groupW / 2} y={Tp + ph + 13} i={false} size={11}>{c}</T>
        </g>
      ))}
      <rect x={L} y={Tp} width={pw} height={ph} strokeWidth={1.2} />
      <T x={L + pw / 2} y={h - 8} i={false} size={12}>{xlabel}</T>
      <text x={14} y={Tp + ph / 2} fill="#000" stroke="none" fontSize={12} textAnchor="middle" transform={`rotate(-90 14 ${Tp + ph / 2})`}>{ylabel}</text>
      {series && series.length > 1 && (
        <g>
          <rect x={L + pw + 10} y={Tp} width={R - 14} height={18 + series.length * 18} strokeWidth={1} fill="#fff" />
          <T x={L + pw + 10 + (R - 14) / 2} y={Tp + 11} size={12}>Key</T>
          {series.map((s, i) => (
            <g key={s}><rect x={L + pw + 16} y={Tp + 22 + i * 18} width={10} height={10} fill={fills[i % 4]} strokeWidth={1} />
              <T x={L + pw + 32} y={Tp + 27 + i * 18} i={false} size={11} anchor="start">{s}</T></g>
          ))}
        </g>
      )}
    </svg>
  );
}
