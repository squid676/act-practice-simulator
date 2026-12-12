import katex from 'katex';
import { Fragment, type ReactNode } from 'react';
import type { Markup } from '../types';

/*
 * Tiny markup language for content:
 *   $x^2$          inline math (KaTeX)
 *   **bold**       bold
 *   _italic_       italic (underscore at word boundaries)
 *   [[5]]...[[/]]  anchor for item 5 (comma list allowed: [[5,6]])
 */

type Node =
  | string
  | { t: 'm'; tex: string }
  | { t: 'b'; c: Node[] }
  | { t: 'i'; c: Node[] }
  | { t: 'a'; ids: number[]; c: Node[] };

const TOKEN = /(\$[^$]+\$)|(\*\*)|(\[\[[\d,]+\]\])|(\[\[\/\]\])|((?<![\w\\])_(?=\S))|((?<=[^\s\\])_(?![\w]))/g;

const cache = new Map<string, Node[]>();

const DOLLAR = String.fromCharCode(0xe000);
const unDollarText = (s: string) => s.split(DOLLAR).join('$');

export function parseMarkup(original: Markup): Node[] {
  const hit = cache.get(original);
  if (hit) return hit;
  // "\$" is a literal dollar sign (in text or inside math)
  const src = original.replace(/\\\$/g, DOLLAR);
  const root: { c: Node[] } = { c: [] };
  const stack: Array<{ t: string; c: Node[]; ids?: number[] }> = [root as any];
  let last = 0;
  const push = (n: Node) => stack[stack.length - 1].c.push(typeof n === 'string' ? unDollarText(n) : n.t === 'm' ? { t: 'm', tex: n.tex.split(DOLLAR).join('\\$') } : n);
  const close = (t: string) => {
    // close the most recent node of type t (tolerant of mis-nesting)
    for (let i = stack.length - 1; i > 0; i--) {
      if (stack[i].t === t) {
        while (stack.length > i) {
          const node = stack.pop()!;
          stack[stack.length - 1].c.push(node as any);
        }
        return true;
      }
    }
    return false;
  };
  TOKEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN.exec(src))) {
    if (m.index > last) push(src.slice(last, m.index));
    last = TOKEN.lastIndex;
    const tok = m[0];
    if (m[1]) push({ t: 'm', tex: tok.slice(1, -1) });
    else if (m[2]) {
      if (!close('b')) stack.push({ t: 'b', c: [] });
    } else if (m[3]) {
      stack.push({ t: 'a', c: [], ids: tok.slice(2, -2).split(',').map(Number) });
    } else if (m[4]) close('a');
    else if (m[5] || m[6]) {
      const top = stack[stack.length - 1];
      if (m[6] && close('i')) { /* closed */ }
      else if (m[5]) stack.push({ t: 'i', c: [] });
      else push('_');
      void top;
    }
  }
  if (last < src.length) push(src.slice(last));
  while (stack.length > 1) {
    const node = stack.pop()!;
    stack[stack.length - 1].c.push(node as any);
  }
  cache.set(original, root.c);
  return root.c;
}

const mathCache = new Map<string, string>();
export function texToHtml(tex: string, display = false): string {
  const key = (display ? 'D:' : 'I:') + tex;
  let html = mathCache.get(key);
  if (!html) {
    html = katex.renderToString(tex, { throwOnError: false, displayMode: display, output: 'htmlAndMathml', strict: 'ignore' });
    mathCache.set(key, html);
  }
  return html;
}

export interface RichOpts {
  /** Anchor id to show with the yellow reference highlight */
  activeRef?: number;
  /** English: underline every anchor */
  underline?: boolean;
}

function renderNodes(nodes: Node[], o: RichOpts, keyBase: string): ReactNode[] {
  return nodes.map((n, i) => {
    const k = keyBase + i;
    if (typeof n === 'string') {
      if (!n.includes('\n')) return <Fragment key={k}>{n}</Fragment>;
      const lines = n.split('\n');
      return <Fragment key={k}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{l}</Fragment>)}</Fragment>;
    }
    if (n.t === 'm') return <span key={k} className="math" dangerouslySetInnerHTML={{ __html: texToHtml(n.tex) }} />;
    if (n.t === 'b' || n.t === 'i') return n.t === 'b' ? <strong key={k}>{renderNodes(n.c, o, k + '.')}</strong> : <em key={k}>{renderNodes(n.c, o, k + '.')}</em>;
    const active = o.activeRef !== undefined && n.ids.includes(o.activeRef);
    const cls = ['anchor', o.underline ? 'anchor-u' : '', active ? 'ref-hl' : ''].filter(Boolean).join(' ');
    return (
      <span key={k} className={cls} data-anchor={n.ids.join(',')} data-active={active ? '1' : undefined}>
        {renderNodes(n.c, o, k + '.')}
      </span>
    );
  });
}

export function Rich({ text, opts = {} }: { text: Markup; opts?: RichOpts }) {
  return <>{renderNodes(parseMarkup(text), opts, 'r')}</>;
}

// ---- plain text (for index summaries) ----
function texToPlain(tex: string): string {
  return tex
    .replace(/\\(d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$2/$3')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√$1')
    .replace(/\\overline\{([^{}]*)\}/g, '$1')
    .replace(/\\overleftrightarrow\{([^{}]*)\}/g, '$1')
    .replace(/\\angle/g, '∠').replace(/\\triangle/g, '△').replace(/\\pi/g, 'π').replace(/\\theta/g, 'θ')
    .replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β').replace(/\\le(q)?/g, '≤').replace(/\\ge(q)?/g, '≥')
    .replace(/\\neq?/g, '≠').replace(/\\cdot/g, '·').replace(/\\times/g, '×').replace(/\\div/g, '÷')
    .replace(/\\circ/g, '°').replace(/\\pm/g, '±').replace(/\\infty/g, '∞')
    .replace(/\\(left|right|,|;|!|text|mathrm|textbf)/g, '')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/[{}]/g, '')
    .replace(/\^\{?2\}?/g, '²').replace(/\^\{?3\}?/g, '³').replace(/\^/g, '^').replace(/_/g, '')
    .replace(/\s+/g, ' ');
}

function nodesToPlain(nodes: Node[]): string {
  return nodes.map((n) => (typeof n === 'string' ? n : n.t === 'm' ? texToPlain(n.tex) : nodesToPlain(n.c))).join('');
}

export function plainText(src: Markup): string {
  return nodesToPlain(parseMarkup(src)).replace(/\s+/g, ' ').trim();
}
