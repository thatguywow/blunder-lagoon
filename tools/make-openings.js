// Writes opening-lines.js from the opening tables of Lichess (a.tsv to e.tsv of
// https://github.com/lichess-org/chess-openings, public domain).
// Usage: node tools/make-openings.js <folder with the tables>
// A name keeps the lesson it has. A new one goes to the lesson of that name, where most of its opening went, or else to the lesson
// whose opening moves it plays.
import fs from 'node:fs';
import path from 'node:path';
import { Chess } from '../chess.js';
import { LESSONS } from '../lessons.js';
import { LINES } from '../opening-lines.js';

const bare = (s) => s.replace(/[+#]/g, ''), british = (s) => s.normalize('NFC').replace(/Defense/g, 'Defence').replace(/\bCenter\b/g, 'Centre').replace(/[’‘]/g, "'").replace(/(?<=[ ,])\.\. (?=[a-hNBRQKO])/g, '...');
const table = [...'abcde'].flatMap((f) => fs.readFileSync(path.join(process.argv[2], `${f}.tsv`), 'utf8').trim().split('\n').slice(1)).map((l) => { const [, name, pgn] = l.trim().split('\t'); return { name: british(name), moves: bare(pgn.replace(/\d+\.+\s*/g, '').trim()) }; });
const known = new Map(LINES.filter((l) => !l.also).map((l) => [l.name, l.id])), own = new Map(), at = (g) => g.fen().split(' ').slice(0, 4).join(' ');
for (const o of LESSONS) if (o.key) { const g = new Chess(); for (const m of o.key.split(' ')) g.make(g.parse(m)); own.set(at(g), o.id); }
const most = (family) => { const n = {}; for (const [name, id] of known) if (name.split(': ')[0] === family) n[id] = (n[id] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0]; };
function byMoves(moves) { let id = ''; const g = new Chess(); for (const m of moves.split(' ')) { g.make(g.parse(m)); id = own.get(at(g)) || id; } return id; }
const rows = new Map();
for (const { name, moves } of table) {
  const [family, ...rest] = name.split(': '), id = known.get(name) || LESSONS.find((o) => british(o.name) === name)?.id || most(family) || byMoves(moves); if (!id) throw new Error(`No lesson for ${name}`);
  const key = `${id}|${family}`; if (!rows.has(key)) rows.set(key, []); rows.get(key).push(`${rest.join(': ')}~${moves}`);
}
const order = (r) => LESSONS.findIndex((o) => o.id === r.split('|')[0]), file = new URL('../opening-lines.js', import.meta.url), old = fs.readFileSync(file, 'utf8'), a = old.indexOf('const LIST = `') + 14;
fs.writeFileSync(file, old.slice(0, a) + '\n' + [...rows].sort((x, y) => order(x[0]) - order(y[0])).map(([k, v]) => `${k}|${v.join(';')}`).join('\n') + old.slice(old.indexOf('`;', a)));
console.log(`${table.length} lines, ${new Set(table.map((t) => t.name)).size} names, ${rows.size} rows`);
