import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START } from '../chess.js';

// Published perft counts: exact numbers of legal move sequences.
const PERFT = [
  [START, [20, 400, 8902, 197281]],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238, 674624]],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467, 422333]],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]],
];
for (const [fen, counts] of PERFT) test('perft ' + fen, () => {
  const g = new Chess(fen), before = JSON.stringify([g.fen(), g.lo, g.hi]);
  counts.forEach((n, i) => assert.equal(g.perft(i + 1), n));
  assert.equal(JSON.stringify([g.fen(), g.lo, g.hi]), before);
});

const play = (moves, fen) => { const g = new Chess(fen); for (const m of moves.split(' ')) { const x = g.parse(m); assert.ok(x, m); g.make(x); } return g; };

test('checkmate, stalemate, repetition, bare kings', () => {
  assert.deepEqual(play('f3 e5 g4 Qh4#').result(), { score: '0-1', reason: 'checkmate' });
  assert.equal(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').result().reason, 'stalemate');
  assert.equal(play('Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1').result(), null);
  assert.match(play('Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8').result().reason, /three times/);
  assert.match(new Chess('8/8/4k3/8/8/3BK3/8/8 w - - 0 1').result().reason, /material/);
  assert.equal(new Chess('8/8/4k3/8/8/3RK3/8/8 w - - 0 1').result(), null);
});
test('SAN disambiguation, castling, en passant, promotion', () => {
  const g = new Chess('4k3/8/8/8/8/8/4K3/R6R w - - 0 1');
  assert.equal(g.san(g.parse('a1d1')), 'Rad1');
  assert.equal(play('e4 e5 Nf3 Nc6 Bc4 Bc5 O-O').fen().split(' ')[0], 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1');
  assert.ok(play('e4 a6 e5 d5 exd6').fen().startsWith('rnbqkbnr/1pp1pppp/p2P4/8/'));
  const p = new Chess('8/P6k/8/8/8/8/8/K7 w - - 0 1');
  assert.equal(p.san(p.parse('a7a8n')), 'a8=N');
  assert.equal(new Chess().parse('e5'), 0);
});
test('bad FEN is refused', () => {
  for (const f of ['', 'hello', '8/8/8/8/8/8/8/8 w - - 0 1', 'k7/1Q6/8/8/8/8/8/K7 w - - 0 1']) assert.throws(() => new Chess(f));
});
