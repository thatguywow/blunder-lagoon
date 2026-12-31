// Finds the named variations that the coach should warn about, because the table has names for bad moves too. For each
// one: the student's own move that costs a lot, if there is one, and whether the student stands clearly worse at its end.
// Writes opening-weak.js. Run it after tools/make-openings.js: node tools/check-variations.js (about ten minutes).
import fs from 'node:fs';
import { Chess } from '../chess.js';
import { Stockfish } from '../stockfish.js';
import { LESSONS, course } from '../lessons.js';
import { shortCode, variations } from '../lessons-find.js';
import { winChance } from '../review.js';

const COSTS = 15, WORSE = 35, NEAR = 4; // points of winning chance; NEAR: looked at again, much longer
const key = (g) => `${g.lo} ${g.hi}`, all = LESSONS.flatMap((o) => variations(o.id).map((v) => ({ id: o.id, white: course(o.id, 'learn').side === 'w', name: v.name, moves: v.moves.split(' ') })));
for (const v of all) { const g = new Chess(); v.at = [[key(g), g.fen()], ...v.moves.map((m) => { g.make(g.parse(m)); return [key(g), g.fen()]; })]; }
const worth = new Map();
async function look(spots, limits) { // White's winning chance in each position
  const list = [...new Map(spots)], t = performance.now(); let i = 0;
  await Promise.all([0, 1, 2].map(async () => {
    const sf = new Stockfish({ Threads: 1, Hash: 64 });
    for (let k; (k = i++) < list.length;) {
      const [id, fen] = list[k], g = new Chess(fen), sign = g.turn ? -1 : 1;
      if (!g.moves().length) { worth.set(id, g.inCheck() ? (g.turn ? 100 : 0) : 50); continue; }
      const l = (await sf.go(fen, [], limits, { MultiPV: 1 })).lines[0]; worth.set(id, winChance(l.mate !== undefined ? { mate: l.mate * sign } : { cp: l.cp * sign }));
    }
    sf.close();
  }));
  console.log(`${list.length} positions, ${limits}, ${Math.round((performance.now() - t) / 1000)} seconds`);
}
function judge(v) { // { at: the costliest own move, cost, end: the student's winning chance at the end }
  const own = (i) => { const c = worth.get(v.at[i][0]); return v.white ? c : 100 - c; }; let at = -1, cost = 0;
  v.moves.forEach((_, i) => { if ((i % 2 === 0) === v.white && own(i) - own(i + 1) > cost) { cost = own(i) - own(i + 1); at = i; } });
  return { at, cost, end: own(v.moves.length) };
}
await look(all.flatMap((v) => v.at), 'nodes 60000');
const close = all.filter((v) => { const j = judge(v); return j.cost >= COSTS - NEAR || j.end <= WORSE + NEAR; });
await look(close.flatMap((v) => v.at), 'nodes 800000');
const weak = close.map((v) => [v, judge(v)]).map(([v, j]) => [v, j.cost >= COSTS ? j.at : '', j.end <= WORSE]).filter(([, at, worse]) => at !== '' || worse);
const lines = weak.map(([v, at, worse]) => `${shortCode(`${v.id} ${v.name}`)}${at === '' ? '' : `:${at}`}${worse ? '!' : ''}`);
fs.writeFileSync(new URL('../opening-weak.js', import.meta.url), `// Named variations that the coach warns about: their code, the student's weak move in them, and ! when the student
// stands clearly worse at the end. Written by tools/check-variations.js with Stockfish.
export const WEAK = \`
${Array.from({ length: Math.ceil(lines.length / 10) }, (_, i) => lines.slice(i * 10, i * 10 + 10).join(' ')).join('\n')}
\`;
`);
console.log(`${weak.length} of ${all.length} variations: ${weak.filter((x) => x[1] !== '').length} with a weak move, ${weak.filter((x) => x[2]).length} that end badly`);
for (const [v, at, worse] of weak.filter((_, i) => i % 9 === 0)) console.log(`  ${v.id} | ${v.name} | ${at === '' ? '' : `${1 + (at >> 1)}${at % 2 ? '...' : '.'} ${v.moves[at]}`}${worse ? ' ends badly' : ''}`);
process.exit();
