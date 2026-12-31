// The name of an opening, and whether a move belongs to its theory. Positions are compared, not moves, so an
// opening is also found when its moves came in another order.
import { Chess } from './chess.js';
import { LESSONS, course } from './lessons.js';
import { LINES } from './opening-lines.js';

const bare = (s) => s.replace(/[+#]/g, ''), key = (g) => `${g.lo} ${g.hi}`;
const DEEPEST = 40; // half-moves; no named line is longer
let spots = null; // position: { name, taught }. Made when the first game is looked at.

function build() {
  const root = { next: new Map() }, add = (moves, mark) => { let at = root; moves.forEach((m, i) => { const san = bare(m); if (!at.next.has(san)) at.next.set(san, { next: new Map() }); mark(at = at.next.get(san), i); }); return at; };
  for (const l of LINES) if (!l.also) add(l.moves.split(' '), (x) => { x.table = true; }).name = l.name.replace(/'/g, '’'); // the tables have plain ones
  // What the coach teaches in the sound openings: a gambit that costs a little is still theory there.
  for (const o of LESSONS) if (!o.risky && o.section !== 'rare') for (const mode of ['learn', 'defend']) { const c = course(o.id, mode), side = c.side === 'w' ? 0 : 1; for (const l of c.lines) add(l.moves, (x, i) => { if (i % 2 === side) x.taught = true; }); }
  spots = new Map(); const taught = new Set(), g = new Chess();
  (function walk(at) {
    for (const [san, x] of at.next) {
      g.make(g.parse(san)); const k = key(g); if (x.taught) taught.add(k);
      if (x.table && !spots.get(k)?.name) spots.set(k, { name: x.name || '' });
      walk(x); g.undo();
    }
  })(root);
  for (const [k, s] of spots) s.taught = taught.has(k);
}
const cache = new Map();
// For the moves of a game, one entry per move: { name, known, taught }. name is the last one reached, known tells
// that the position is in the tables, and taught that a sound lesson plays this move.
export function openings(sans) {
  const moves = sans.slice(0, DEEPEST).map(bare), id = moves.join(' '); if (cache.has(id)) return cache.get(id);
  if (!spots) build();
  const g = new Chess(), out = []; let name = '';
  for (const m of moves) { const x = g.parse(m); if (!x) break; g.make(x); const s = spots.get(key(g)); name = s?.name || name; out.push({ name, known: !!s, taught: !!s?.taught }); }
  if (cache.size > 300) cache.clear(); cache.set(id, out); return out;
}
