// The search on the Openings page, and the named variations of each lesson (opening-lines.js). The search finds a
// lesson by its own name and by its lines, and any named variation by its name.
import { LESSONS, course } from './lessons.js';
import { LINES } from './opening-lines.js';
import { WEAK } from './opening-weak.js';

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘']/g, '').replace(/defense/g, 'defence').replace(/center/g, 'centre').replace(/[-:,.]+/g, ' ').replace(/\s+/g, ' ').trim();
let all = null; // for each lesson its variations as { name, label, moves }, in the order of the alphabet
// A name may stand for several positions. The first and shortest one shows what it is.
export function variations(id) {
  if (!all) {
    all = new Map(LESSONS.map((o) => [o.id, new Map()]));
    for (const l of LINES) { const at = all.get(l.id), old = at.get(l.name); if (!old || l.moves.length < old.moves.length) at.set(l.name, { name: l.name, moves: l.moves }); }
    for (const [k, list] of all) {
      const count = {}; for (const { name } of list.values()) { const f = name.split(': ')[0]; count[f] = (count[f] || 0) + 1; }
      const main = Object.keys(count).sort((a, b) => count[b] - count[a])[0]; // the opening most of them belong to is not said again
      all.set(k, [...list.values()].map((v) => { const [f, ...rest] = v.name.split(': '); return { ...v, label: (f === main ? rest.join(': ') || f : v.name).replace(/'/g, '’') }; }).sort((a, b) => a.label.localeCompare(b.label, 'en')));
    }
  }
  return all.get(id) || [];
}
// What a variation is called in the saved progress. Hundreds of whole names would be a lot to send each time.
export function shortCode(name) { let h = 5381; for (const c of name) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); }
let weak = null;
// What to know before playing a variation: { move: which of the student's moves is weak, or null, worse: whether the student
// stands clearly worse at its end }, or null when nothing speaks against it.
export function warning(id, name) {
  weak ??= new Map(WEAK.trim().split(/\s+/).filter(Boolean).map((t) => { const [, code, move, worse] = /^(\w+)(?::(\d+))?(!?)$/.exec(t); return [code, { move: move ? Number(move) : null, worse: !!worse }]; }));
  return weak.get(shortCode(`${id} ${name}`)) || null;
}
let index = null; // for each lesson the plain names of itself and its lines, and its variations with theirs
// Returns a question for each lesson: '' when the lesson itself was found, the variations that were found, or null.
export function search(text) {
  const q = plain(text), words = q.split(' '); if (!q) return () => '';
  index ??= new Map(LESSONS.map((o) => [o.id, { own: [o.name, ...['learn', 'defend'].flatMap((m) => course(o.id, m)?.lines.map((l) => l.name) || [])].map(plain), others: variations(o.id).map((v) => [plain(v.name), v]) }]));
  return ({ id }) => {
    const { own, others } = index.get(id); if (own.some((n) => n.includes(q))) return '';
    const hits = q.length > 2 ? others.filter(([n]) => words.every((w) => n.includes(w))) : []; return hits.length ? hits.map(([, v]) => v) : null;
  };
}
