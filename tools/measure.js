// How much a bot plays like a person of its rating, in more ways than the average loss per move.
// Usage: node tools/measure.js [games per bot] [ids, separated by commas]      bots against themselves
//        node tools/measure.js --human <file> [games per band]                 rewrites tools/human.json
// The file with human games is { band: [{ moves: ['e2e4', ...] }] }. Only the numbers are kept here, not the games.
import fs from 'node:fs';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { Chess, START, uci } from '../chess.js';
import { Stockfish, chooseMove } from '../stockfish.js';
import { hanging, material } from '../sight.js';
import { BOTS } from '../bots.js';

const HUMAN = fileURLToPath(new URL('./human.json', import.meta.url)), books = ['', 'e2e4', 'd2d4', 'g1f3', 'c2c4', 'e2e4 e7e5', 'e2e4 c7c5', 'd2d4 d7d5'];
const chance = (e) => (e.mate !== undefined ? (e.mate > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.00368208 * e.cp)));
export const blank = () => ({ games: 0, moves: 0, loss: 0, open: 0, openLoss: 0, hung: 0, wins: 0, winLoss: 0, reached: 0, thrown: 0, ends: 0, endsKept: 0, tactic: [[0, 0], [0, 0], [0, 0]] });

// After how many of the mover's own moves the best line has won material for good: 1, 2 or 3 (and more), or 0.
export function combination(g, pv) {
  const us = g.turn, was = material(g, us), done = []; let found = 0;
  for (let i = 0; i < pv.length && i < 10; i++) {
    const m = g.parse(pv[i]); if (!m) break; g.make(m); done.push(m);
    if (g.turn === us || g.inCheck()) continue; // judged when the mover has just moved and nothing hangs
    if (material(g, us) - was >= 2 && !hanging(g).length) { found = Math.min(3, (i >> 1) + 1); break; }
  }
  done.forEach(() => g.undo());
  return found;
}
// Goes through one game and adds up what both sides did.
export async function look(sf, moves, sum) {
  const g = new Chess(START), high = [false, false], end = [false, false], drop = [false, false], endDrop = [false, false]; let prev = null;
  const ev = async (n) => { const r = await sf.go(START, moves.slice(0, n), 'depth 10', { MultiPV: 2, UCI_LimitStrength: false }); return r.lines[0] ? { c: chance(r.lines[0]), second: r.lines[1] ? chance(r.lines[1]) : 0, pv: r.lines[0].pv } : null; };
  sum.games++;
  for (let i = 0; i < moves.length; i++) {
    prev ??= await ev(i); if (!prev) break;
    const us = g.turn, m = g.parse(moves[i]), combo = prev.c - prev.second >= 12 && prev.c < 99 ? combination(g, prev.pv) : 0; g.make(m);
    const over = g.result(), next = over ? { c: over.reason === 'checkmate' ? 0 : 50 } : await ev(i + 1); if (!next) break;
    const now = 100 - next.c, loss = Math.max(0, prev.c - now), men = g.board.filter((x, s) => x && !(s & 0x88)).length;
    if (prev.c > 3 && prev.c < 97) { sum.moves++; sum.loss += loss; }
    if (i < 20) { sum.open++; sum.openLoss += loss; }
    if (loss >= 10 && !over && hanging(g).some((h) => h.gain >= 3)) sum.hung++;
    if (combo) { sum.tactic[combo - 1][0]++; if (loss < 5) sum.tactic[combo - 1][1]++; }
    if (prev.c >= 80) { if (!high[us]) { high[us] = true; sum.reached++; } if (prev.c < 97) { sum.wins++; sum.winLoss += loss; } if (men <= 12 && !end[us]) { end[us] = true; sum.ends++; } }
    for (const [s, c] of [[us, now], [us ^ 1, 100 - now]]) if (c < 60) { if (high[s]) drop[s] = true; if (end[s]) endDrop[s] = true; }
    prev = next; if (over) break;
  }
  for (const s of [0, 1]) { if (drop[s]) sum.thrown++; if (end[s] && !endDrop[s]) sum.endsKept++; }
}
export const add = (a, b) => { for (const k in b) if (k === 'tactic') b.tactic.forEach((x, i) => x.forEach((n, j) => { a.tactic[i][j] += n; })); else a[k] += b[k]; return a; };
const round = (n, d = 1) => (Number.isFinite(n) ? +n.toFixed(d) : null), share = (a, b) => (b < 8 ? null : round(100 * a / b, 0)); // too few cases say nothing
export const report = (s) => ({ games: s.games, loss: round(s.loss / s.moves, 2), opening: round(s.openLoss / s.open, 2), hung: round(100 * s.hung / s.moves, 1), one: share(s.tactic[0][1], s.tactic[0][0]), two: share(s.tactic[1][1], s.tactic[1][0]), three: share(s.tactic[2][1], s.tactic[2][0]), winning: round(s.winLoss / s.wins, 2), thrown: share(s.thrown, s.reached), endings: share(s.endsKept, s.ends) });
const WORDS = { loss: 'winning chance lost per move', opening: 'the same in moves 1 to 10', hung: 'pieces left hanging per 100 moves', one: '% found when one capture wins or wins back material', two: '% found that take two moves', three: '% found that take three or more', winning: 'chance lost per move when winning', thrown: '% of winning positions thrown away', endings: '% of winning endgames kept' };

if (!isMainThread) {
  const sf = new Stockfish({ Threads: 1, Hash: 16 });
  parentPort.on('message', async ({ key, id, k, moves }) => {
    if (id) { // the bot plays both sides
      const g = new Chess(START), play = BOTS.find((b) => b.id === id).play; moves = books[k % books.length].split(' ').filter(Boolean); moves.forEach((m) => g.make(g.parse(m)));
      while (!g.result() && moves.length < 140) { const m = await chooseMove(sf, START, moves, play); g.make(g.parse(m)); moves.push(m); }
    }
    const sum = blank(); await look(sf, moves, sum); parentPort.postMessage({ key, sum });
  });
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const run = async (jobs, each) => { await Promise.all(Array.from({ length: Math.max(1, Math.min(7, cpus().length - 1)) }, () => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url)), next = () => { const job = jobs.shift(); if (job) w.postMessage(job); else { w.terminate(); done(); } }; w.on('error', fail).on('message', (r) => { each(r); next(); }); next(); }))); };
  const sums = {}, each = ({ key, sum }) => { sums[key] = add(sums[key] ?? blank(), sum); }, args = process.argv.slice(2);
  if (args[0] === '--human') {
    const bands = JSON.parse(fs.readFileSync(args[1], 'utf8')), most = Number(args[2]) || Infinity, jobs = [];
    for (const [key, games] of Object.entries(bands)) for (const g of games.slice(0, most)) jobs.push({ key, moves: g.moves });
    await run(jobs, each); const out = Object.fromEntries(Object.entries(sums).sort((a, b) => a[0] - b[0]).map(([k, s]) => [k, report(s)]));
    fs.writeFileSync(HUMAN, JSON.stringify(out, null, 1).replace(/\n {2}/g, ' ').replace(/\n }/g, ' }') + '\n'); console.log(out);
  } else {
    const N = Number(args[0]) || 10, only = args[1]?.split(','), list = BOTS.filter((b) => (only ? only.includes(b.id) : b.play.stray !== undefined)), jobs = [];
    for (let k = 0; k < N; k++) for (const b of list) jobs.push({ key: b.id, id: b.id, k });
    await run(jobs, each);
    const human = JSON.parse(fs.readFileSync(HUMAN, 'utf8')), bands = Object.keys(human).map(Number);
    const at = (r, k) => { const known = bands.filter((b) => human[b][k] !== null), lo = known.findLast((b) => b <= r) ?? known[0], hi = known.find((b) => b >= r) ?? known.at(-1); return round(hi === lo ? human[lo][k] : human[lo][k] + (human[hi][k] - human[lo][k]) * (r - lo) / (hi - lo), 1); };
    const cell = (s) => String(s).padStart(12); console.log(`Bot, then people of the same rating. ${N} games per bot.\n`); console.log(' '.repeat(22) + Object.keys(WORDS).map(cell).join(''));
    for (const b of list) { const r = report(sums[b.id]); console.log(`${b.name.padEnd(16)}${String(b.rating).padStart(5)} ` + Object.keys(WORDS).map((k) => cell(`${r[k] ?? '-'} / ${at(b.rating, k)}`)).join('')); }
    console.log(''); for (const k in WORDS) console.log(`${k}: ${WORDS[k]}`);
  }
  process.exit(0);
}
