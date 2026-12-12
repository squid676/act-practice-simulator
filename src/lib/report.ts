import type { Attempt, SectionDef, Subject } from '../types';
import { resolveSection } from '../content';
import { composite, scoreSection, stemScore, wordCount, type SectionScore } from './scoring';

export interface SectionReport {
  def: SectionDef;
  submitted: boolean;
  autoSubmitted: boolean;
  elapsedSec: number;
  timeLimitSec: number | null;
  score: SectionScore | null; // null for writing or unsubmitted sections
  words?: number;
}

export interface AttemptReport {
  sections: SectionReport[];
  scales: Partial<Record<Subject, number | null>>;
  composite: number | null;
  stem: number | null;
}

export function attemptReport(a: Attempt): AttemptReport {
  const sections: SectionReport[] = [];
  const scales: Partial<Record<Subject, number | null>> = {};
  for (const sid of a.sequence) {
    const def = resolveSection(a, sid);
    const p = a.sections[sid];
    if (!def || !p) continue;
    const isWriting = def.subject === 'writing';
    const raw = p.submitted && !isWriting ? scoreSection(def, p) : null;
    // Topic sets are a study format: report number correct by category and skill, not a scale score.
    const score = raw && a.kind === 'topic' ? { ...raw, scale: null } : raw;
    if (score) scales[def.subject] = score.scale;
    sections.push({
      def,
      submitted: p.submitted,
      autoSubmitted: p.autoSubmitted,
      elapsedSec: p.elapsedSec,
      timeLimitSec: p.timeLimitSec,
      score,
      words: isWriting ? wordCount(p.essay ?? '') : undefined,
    });
  }
  // Composite and STEM estimates are only meaningful for full-length sections.
  const full = a.mode === 'full' || a.mode === 'untimed';
  return {
    sections,
    scales,
    composite: full ? composite(scales) : null,
    stem: full ? stemScore(scales) : null,
  };
}

export const SUBJECT_LABEL: Record<Subject, string> = {
  english: 'English', math: 'Mathematics', reading: 'Reading', science: 'Science', writing: 'Writing',
};

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}
