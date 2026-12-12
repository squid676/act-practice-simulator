import { EXAMS } from '../src/content';
import { plainText } from '../src/lib/richtext';

const words = (s: string) => plainText(s).split(/\s+/).filter(Boolean).length;
for (const exam of EXAMS) for (const def of exam.sections) {
  if (def.subject === 'writing') continue;
  console.log(`\n## ${def.id}  (${def.questions.length} items)`);
  const cats = new Map<string, number>();
  def.questions.forEach((q) => cats.set(q.category, (cats.get(q.category) ?? 0) + 1));
  console.log('categories:', JSON.stringify(Object.fromEntries(cats)));
  for (const p of def.passages) {
    const w = p.blocks.reduce((t, b) => t + (typeof b === 'string' ? words(b) : 0), 0);
    const n = def.questions.filter((q) => q.passage === p.id).length;
    const figs = p.blocks.filter((b) => typeof b !== 'string' && b.kind !== 'subhead').length;
    console.log(`  ${p.id}  words=${w}  items=${n}  figs/tables=${figs}  title=${p.title ?? ''}`);
  }
  if (def.subject === 'english') console.log('  empty stems:', def.questions.filter((q) => !q.stem).length);
  if (def.subject === 'math') def.questions.forEach((q, i) => console.log(`  ${i + 1}. [${q.category}] ${plainText(q.stem).slice(0, 110)}`));
}
