import { useSyncExternalStore } from 'react';
import type { AppData } from '../types';

/**
 * Durable local persistence.
 *  - Every change is written synchronously to localStorage (survives refresh / crash).
 *  - A rolling backup copy is kept under a second key.
 *  - Inside the desktop app, the same JSON is also written atomically to
 *    ~/Library/Application Support/<app>/practice-data.json (with a .bak copy).
 * On startup the newest valid copy wins, so a single corrupt copy never erases progress.
 */

const KEY = 'tdps.v1.data';
const KEY_BAK = 'tdps.v1.backup';

interface SimStore {
  load: () => string | null;
  save: (json: string) => Promise<boolean>;
  saveSync: (json: string) => boolean;
  path: () => Promise<string>;
  reveal: () => Promise<boolean>;
}
declare global {
  interface Window { simStore?: SimStore }
}

export const DEFAULT_DATA: AppData = {
  version: 1,
  settings: { studentName: 'Student', testDate: '2026-12-12', contrast: 'default' },
  attempts: [],
  activeAttemptId: null,
};

type Stamped = AppData & { savedAt?: number };

function parse(txt: string | null | undefined): Stamped | null {
  if (!txt) return null;
  try {
    const d = JSON.parse(txt);
    if (d && d.version === 1 && Array.isArray(d.attempts) && d.settings) return d as Stamped;
  } catch { /* ignore */ }
  return null;
}

function safeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key: string, val: string): boolean {
  try { localStorage.setItem(key, val); return true; } catch { return false; }
}

export function loadInitial(): AppData {
  const candidates: Stamped[] = [];
  const a = parse(safeGet(KEY)); if (a) candidates.push(a);
  const b = parse(safeGet(KEY_BAK)); if (b) candidates.push(b);
  try { const f = parse(window.simStore?.load()); if (f) candidates.push(f); } catch { /* not in electron */ }
  if (!candidates.length) return structuredClone(DEFAULT_DATA);
  candidates.sort((x, y) => (y.savedAt ?? 0) - (x.savedAt ?? 0));
  const best = candidates[0];
  return { ...structuredClone(DEFAULT_DATA), ...best, settings: { ...DEFAULT_DATA.settings, ...best.settings } };
}

let data: AppData = typeof window === 'undefined' ? structuredClone(DEFAULT_DATA) : loadInitial();
const listeners = new Set<() => void>();
let lastBackup = 0;
let fileTimer: number | null = null;
let lastSaveOk = true;

function serialize(): string {
  return JSON.stringify({ ...data, savedAt: Date.now() });
}

function persist() {
  const json = serialize();
  lastSaveOk = safeSet(KEY, json);
  const now = Date.now();
  if (now - lastBackup > 15000) { safeSet(KEY_BAK, json); lastBackup = now; }
  if (typeof window !== 'undefined' && window.simStore && fileTimer === null) {
    fileTimer = window.setTimeout(() => {
      fileTimer = null;
      window.simStore?.save(serialize()).catch(() => undefined);
    }, 1000);
  }
}

/** Flush everything synchronously (used on page unload). */
export function flushNow() {
  const json = serialize();
  safeSet(KEY, json);
  safeSet(KEY_BAK, json);
  try { if (typeof window !== 'undefined') window.simStore?.saveSync(json); } catch { /* ignore */ }
}

export function saveHealthy() { return lastSaveOk; }

export function getData(): AppData { return data; }

export function setData(updater: (d: AppData) => AppData) {
  data = updater(data);
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, getData, getData);
}

export function exportJson(): string {
  return JSON.stringify({ ...data, savedAt: Date.now() }, null, 2);
}

export function importJson(txt: string): boolean {
  const d = parse(txt);
  if (!d) return false;
  setData(() => ({ ...structuredClone(DEFAULT_DATA), ...d, settings: { ...DEFAULT_DATA.settings, ...d.settings } }));
  return true;
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flushNow);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushNow(); });
}
