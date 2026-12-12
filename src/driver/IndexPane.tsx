import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SectionDef, SectionProgress } from '../types';
import { Caret, IconBookmark, IconFilter } from '../components/icons';
import { plainText } from '../lib/richtext';

export type IndexFilter = 'all' | 'flagged' | 'answered' | 'unanswered';

/** Index entries follow the Quick Tool Guide: Help Screen, Information, Instructions, Question 1… (page -1 = Help Screen). */
export function IndexPane({ def, prog, page, onGo, filter, setFilter, width, setWidth }: {
  def: SectionDef; prog: SectionProgress; page: number; onGo: (page: number) => void;
  filter: IndexFilter; setFilter: (f: IndexFilter) => void; width: number; setWidth: (w: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const qById = new Map(def.questions.map((q) => [q.id, q]));
  const isWriting = def.subject === 'writing';
  const answeredCount = isWriting ? ((prog.essay ?? '').trim() ? 1 : 0) : prog.questionIds.filter((id) => prog.answers[id] !== undefined).length;
  const flaggedCount = prog.questionIds.filter((id) => prog.flags[id]).length + (isWriting && prog.flags['essay'] ? 1 : 0);
  const totalItems = isWriting ? 1 : prog.questionIds.length;

  type Entry = { page: number; label: string; summary: string; answered: boolean; flagged: boolean; isItem: boolean };
  const item = 'Question';
  const entries: Entry[] = [
    { page: -1, label: 'Help Screen', summary: 'This page describes the tools, buttons, and information fields on the testing screen.', answered: false, flagged: false, isItem: false },
    { page: 0, label: 'Information', summary: `${def.title} Test Directions`, answered: false, flagged: false, isItem: false },
    { page: 1, label: 'Instructions', summary: plainText(def.instructions.join(' ').replace('{n}', String(totalItems))), answered: false, flagged: false, isItem: false },
  ];
  if (isWriting) {
    entries.push({ page: 2, label: 'Planning', summary: def.writing!.title, answered: false, flagged: false, isItem: false });
    entries.push({ page: 3, label: `${item} 1`, summary: plainText(def.writing!.task[0]), answered: !!(prog.essay ?? '').trim(), flagged: !!prog.flags['essay'], isItem: true });
  } else {
    prog.questionIds.forEach((id, i) => {
      const q = qById.get(id)!;
      entries.push({ page: i + 2, label: `${item} ${i + 1}`, summary: q.stem ? plainText(q.stem) : q.choices.map((c) => plainText(c)).join(' / '), answered: prog.answers[id] !== undefined, flagged: !!prog.flags[id], isItem: true });
    });
  }
  const shown = entries.filter((e) =>
    filter === 'all' ? true : filter === 'flagged' ? e.flagged : filter === 'answered' ? e.isItem && e.answered : e.isItem && !e.answered);

  useLayoutEffect(() => {
    const el = listRef.current?.querySelector('[data-cur="1"]') as HTMLElement | null;
    if (el && listRef.current) listRef.current.scrollTop = el.offsetTop - listRef.current.offsetTop - 4;
  }, [page, filter]);

  // splitter drag
  const drag = useRef<{ x: number; w: number } | null>(null);
  useEffect(() => {
    const mv = (e: PointerEvent) => { if (drag.current) setWidth(Math.max(300, Math.min(window.innerWidth - 600, drag.current.w - (e.clientX - drag.current.x)))); };
    const up = () => { drag.current = null; document.body.style.userSelect = ''; };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
  }, [setWidth]);

  const label: Record<IndexFilter, string> = { all: 'All Questions', flagged: 'Flagged', answered: 'Answered', unanswered: 'Unanswered' };

  return (
    <aside className="utd-index" style={{ width }} aria-label="Index">
      <div className="utd-index-split" role="separator" aria-label="Index sidebar size adjustor"
        onPointerDown={(e) => { drag.current = { x: e.clientX, w: width }; document.body.style.userSelect = 'none'; e.preventDefault(); }} />
      <div className="utd-index-top">
        <IconFilter /><span>Filter By</span>
        <div style={{ position: 'relative' }}>
          <button className="utd-filterbtn" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}>
            {label[filter]} <Caret />
          </button>
          {open && (
            <div className="utd-menu" style={{ left: 0, top: 42, minWidth: 190 }} role="listbox">
              {([['all', 'All Questions'], ['flagged', `Flagged (${flaggedCount})`], ['answered', `Answered (${answeredCount})`], ['unanswered', `Unanswered (${totalItems - answeredCount})`]] as [IndexFilter, string][]).map(([k, l]) => (
                <button key={k} role="option" aria-selected={filter === k} onClick={() => { setFilter(k); setOpen(false); }}>
                  <span className="chk">{filter === k ? '✓' : ''}</span>{l}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <ul className="utd-index-list" ref={listRef}>
        {shown.map((e) => (
          <li key={e.page} className={`utd-ientry ${e.page === page ? 'cur' : ''}`} data-cur={e.page === page ? '1' : undefined}
            onClick={() => onGo(e.page)} role="button" tabIndex={0} onKeyDown={(k) => { if (k.key === 'Enter') onGo(e.page); }}>
            <div className="utd-ientry-h">
              {e.flagged && <span style={{ color: '#932F1F', display: 'inline-flex' }} aria-label="Flagged"><IconBookmark filled /></span>}
              {e.label}
            </div>
            <div className="utd-ientry-b">
              <span className="s">{e.summary}</span>
              {e.isItem && e.answered && <span className="utd-badge">Answered</span>}
              {e.flagged && <span className="utd-badge flagged">Flagged</span>}
            </div>
          </li>
        ))}
        {shown.length === 0 && <li style={{ padding: 16, color: '#4A4F54' }}>No questions match this filter.</li>}
      </ul>
    </aside>
  );
}
