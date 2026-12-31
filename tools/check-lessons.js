// Plays through every opening lesson with Stockfish and reports student moves that give something
// away, and lines that end badly for the student. Usage: node tools/check-lessons.js [lesson ids, with commas] [learn or defend]
import { Chess, START, uci } from '../chess.js';
import { Stockfish } from '../stockfish.js';
import { LESSONS, course } from '../lessons.js';
import { cpus } from 'node:os';

const only = process.argv[2]?.split(','), spots = new Map(), jobs = [];
for (const o of LESSONS) for (const mode of process.argv[3] ? [process.argv[3]] : ['learn', 'defend']) {
  const c = (!only || only.includes(o.id)) && course(o.id, mode);
  if (!c) continue;
  for (const l of c.lines) {
    const g = new Chess(START), path = [g.fen()], sans = [];
    for (const m of l.moves) {
      const x = g.parse(m);
      if (!x) { console.log(`ILLEGAL ${o.id} ${mode} "${l.name}": ${m} after ${sans.join(' ')}`); break; }
      sans.push(g.san(x)); g.make(x); path.push(g.fen());
    }
    path.forEach((f) => spots.set(f, null)); jobs.push({ o, mode, c, l, path, sans });
  }
}
const todo = [...spots.keys()];
await Promise.all(Array.from({ length: Math.max(1, Number(process.env.WORKERS) || cpus().length >> 1) }, async () => {
  const sf = new Stockfish({ Threads: 1, Hash: 32 });
  for (let f; (f = todo.pop());) {
    const g = new Chess(f), sign = g.turn ? -1 : 1;
    if (g.result()) { spots.set(f, { cp: g.result().score === '1/2-1/2' ? 0 : -sign * 2000, best: '' }); continue; }
    const r = await sf.go(f, [], 'depth 16 movetime 350', { MultiPV: 1 }), t = r.lines[0];
    spots.set(f, { cp: sign * (t.mate !== undefined ? Math.sign(t.mate) * 2000 : t.cp), best: g.san(g.parse(r.best)) });
  }
  sf.close();
}));
// The moves that make an opening what it is are not questioned, only how it goes on.
const isKey = (o, sans, i) => o.key?.startsWith(sans.slice(0, i + 1).join(' ').replace(/[+#]/g, ''));
const seen = new Set();
for (const { o, mode, c, l, path, sans } of jobs) {
  const sign = c.side === 'w' ? 1 : -1, ev = path.map((f) => spots.get(f).cp * sign);
  sans.forEach((s, i) => {
    const mine = (i % 2 === 0) === (c.side === 'w'), loss = ev[i] - ev[i + 1], key = path[i] + s;
    if (seen.has(key)) return; seen.add(key);
    if (mine && ev[i + 1] < 100 && loss > (o.risky ? 170 : o.gambit ? 70 : o.key ? 65 : 45) && !isKey(o, sans, i)) console.log(`${o.id} ${mode} "${l.name}" ${1 + (i >> 1)}${i % 2 ? '...' : '.'}${s} gives ${loss} (${ev[i]} to ${ev[i + 1]}), better ${spots.get(path[i]).best}`);
  });
  const end = ev.at(-1); if (only) console.log(`  ${o.id} ${mode} "${l.name}" ends at ${end}`);
  if (end < (o.joke && mode === 'learn' ? -2000 : o.risky && mode === 'learn' ? -280 : o.gambit ? -90 : c.side === 'w' ? (o.key ? -55 : -25) : o.key ? -120 : -75)) console.log(`${o.id} ${mode} "${l.name}" ends at ${end} for the student`);
}
console.log(`${jobs.length} lines, ${spots.size} positions`);
process.exit(0);
