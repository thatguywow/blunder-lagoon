// The search on the Openings page. It finds a lesson by its own name, by its lines, and by any named variation
// that belongs to it (opening-names.js).
import { LESSONS, course } from './lessons.js';
import { NAMES } from './opening-names.js';

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘']/g, '').replace(/defense/g, 'defence').replace(/center/g, 'centre').replace(/[-:,.]+/g, ' ').replace(/\s+/g, ' ').trim();
let index = null; // for each lesson: its name and lines, and the variations as [plain name, name]
// Returns a question for each lesson: '' when the lesson itself was found, the names of the variations that were found, or null.
export function search(text) {
  const q = plain(text), words = q.split(' '); if (!q) return () => '';
  index ??= new Map(LESSONS.map((o) => [o.id, { own: [o.name, ...['learn', 'defend'].flatMap((m) => course(o.id, m)?.lines.map((l) => l.name) || [])].map(plain), others: NAMES.filter(([id]) => id === o.id).map(([, n]) => [plain(n), n]) }]));
  return ({ id }) => {
    const { own, others } = index.get(id); if (own.some((n) => n.includes(q))) return '';
    const hits = q.length > 2 ? others.filter(([n]) => words.every((w) => n.includes(w))) : []; return hits.length ? hits.map(([, n]) => n) : null;
  };
}
