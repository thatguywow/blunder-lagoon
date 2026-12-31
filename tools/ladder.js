// Neighbouring bots play each other, to check that each is stronger than the one before.
// Usage: node tools/ladder.js [games per pair] [last bot] [first bot], counted from 1. The masters think longer per move.
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { Chess, START } from '../chess.js';
import { Stockfish, chooseMove } from '../stockfish.js';
import { BOTS } from '../bots.js';

const book = ['', 'e2e4 e7e5', 'd2d4 d7d5', 'c2c4 e7e5', 'e2e4 c7c5', 'd2d4 g8f6', 'g1f3 d7d5', 'e2e4 e7e6'];
if (isMainThread) {
  const N = Number(process.argv[2]) || 16, last = Number(process.argv[3]) || BOTS.length, first = Math.max(1, Number(process.argv[4]) || 1), PART = 5, score = {};
  // Every pair in parts of five games, so that no thread is left with a long match at the end.
  const todo = []; for (let i = last - 1; i >= first; i--) for (let n = 0; n < N; n += PART) todo.push({ i, from: n, to: Math.min(N, n + PART) });
  await Promise.all(Array.from({ length: Math.max(2, Math.min(7, cpus().length - 1)) }, () => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url)), next = () => { const job = todo.shift(); if (job) w.postMessage(job); else { w.terminate(); done(); } };
    w.on('error', fail).on('message', ({ i, pts, n }) => {
      const s = score[i] ??= { pts: 0, n: 0 }; s.pts += pts; s.n += n;
      if (s.n >= N) { const p = Math.min(.97, Math.max(.03, s.pts / N)), a = BOTS[i - 1], b = BOTS[i]; console.log(`${b.name} scored against ${a.name} ${s.pts}/${N}, about ${Math.round(400 * Math.log10(p / (1 - p)))} stronger (labels say ${b.rating - a.rating})`); }
      next();
    });
    next();
  })));
} else {
  const sf = new Stockfish({ Threads: 1, Hash: 16 });
  parentPort.on('message', async ({ i, from, to }) => {
    const a = BOTS[i - 1], b = BOTS[i]; let pts = 0;
    for (let n = from; n < to; n++) {
      const moves = book[(n >> 1) % 8].split(' ').filter(Boolean), g = new Chess(START); moves.forEach((m) => g.make(g.parse(m)));
      let r; const bWhite = n % 2 === 0;
      while (!(r = g.result()) && moves.length < 240) { const who = (g.turn === 0) === bWhite ? b : a, m = await chooseMove(sf, START, moves, who.play); g.make(g.parse(m)); moves.push(m); }
      pts += !r || r.score === '1/2-1/2' ? .5 : (r.score === '1-0') === bWhite ? 1 : 0;
    }
    parentPort.postMessage({ i, pts, n: to - from });
  });
}
