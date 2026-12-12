import type { Markup, Question } from '../types';

type Letter = 'A' | 'B' | 'C' | 'D';
const IDX: Record<Letter, 0 | 1 | 2 | 3> = { A: 0, B: 1, C: 2, D: 3 };

/** Compact question constructor used by the content files. */
export function item(
  id: string,
  category: string,
  stem: Markup,
  choices: [Markup, Markup, Markup, Markup],
  answer: Letter,
  explanation: Markup,
  extra: Partial<Question> = {},
): Question {
  return { id, category, stem, choices, answer: IDX[answer], explanation, ...extra };
}

/** Pads ids like p1m-01 */
export const pad = (n: number) => String(n).padStart(2, '0');
