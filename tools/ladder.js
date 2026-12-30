// Neighbouring bots play each other, to check that each is stronger than the one before.
// Usage: node tools/ladder.js [games per pair] [last bot] [first bot], counted from 1. The masters think longer per move.
import { Chess, START } from '../chess.js';
import { Stockfish, chooseMove } from '../stockfish.js';
import { BOTS } from '../bots.js';
import { cpus } from 'node:os';
const N = Number(process.argv[2]) || 16, book = ['', 'e2e4 e7e5', 'd2d4 d7d5', 'c2c4 e7e5', 'e2e4 c7c5', 'd2d4 g8f6', 'g1f3 d7d5', 'e2e4 e7e6'];
const pairs = BOTS.slice(0, Number(process.argv[3]) || undefined).map((b, i) => [BOTS[i - 1], b]).slice(Math.max(1, Number(process.argv[4]) || 1)).reverse(); // slowest first
async function match([a, b]) {
  const sf = new Stockfish({ Threads: 1, Hash: 16 }); let pts = 0;
  for (let n = 0; n < N; n++) {
    const moves = book[(n >> 1) % 8].split(' ').filter(Boolean), g = new Chess(START); moves.forEach((m) => g.make(g.parse(m)));
    let r; const bWhite = n % 2 === 0;
    while (!(r = g.result()) && moves.length < 240) { const who = (g.turn === 0) === bWhite ? b : a, m = await chooseMove(sf, START, moves, who.play); g.make(g.parse(m)); moves.push(m); }
    pts += !r || r.score === '1/2-1/2' ? .5 : (r.score === '1-0') === bWhite ? 1 : 0;
  }
  sf.close(); const s = Math.min(.97, Math.max(.03, pts / N));
  console.log(`${b.name} scored against ${a.name} ${pts}/${N}, about ${Math.round(400 * Math.log10(s / (1 - s)))} stronger (labels say ${b.rating - a.rating})`);
}
const todo = [...pairs]; await Promise.all(Array.from({ length: Math.max(2, Math.min(7, cpus().length >> 1)) }, async () => { while (todo.length) await match(todo.shift()); })); process.exit(0);
