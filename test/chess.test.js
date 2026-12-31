import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START, whyNotPosition } from '../chess.js';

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
test('positions that cannot happen are refused, because Stockfish stops when it gets one', () => {
  const why = (rows) => { for (const f of [`${rows} w - - 0 1`, `${rows.split('/').reverse().join('/').replace(/[a-z]/gi, (x) => (x < 'a' ? x.toLowerCase() : x.toUpperCase()))} b - - 0 1`]) { try { new Chess(f); } catch (e) { why.said = whyNotPosition(e); continue; } return 'fine'; } return why.said; }; // for both sides
  assert.equal(why('4k3/8/8/8/8/P7/PPPPPPPP/4K3'), 'A side can have at most eight pawns.');
  for (const bad of ['1q2k3/8/8/8/8/Q7/PPPPPPPP/3QK3', '4k3/8/8/8/8/NNN5/PPPPPPPP/4K3', '4k3/8/8/8/8/RRR5/PPPPPPPP/4K3', '4k3/8/8/8/8/B1B5/PPPPPPPP/4K3', '4k3/8/8/QQQQQ3/8/8/8/QQQQQ1K1']) assert.match(why(bad), /too many pieces/, bad);
  // The most that promotion allows: a second queen for one pawn, nine queens for all, a third knight and a bishop of the same colour.
  for (const ok of ['7k/8/8/8/8/Q7/PPPPPPP1/3QK3', '7k/8/8/8/8/8/PPPPPPPP/RNBQKBNR', 'k7/3p4/8/8/8/N1B5/PPPPPP2/RNBQKBNR', 'k7/pppppppp/8/8/8/2QQQQQ1/2QQQQ2/K7']) assert.equal(why(ok), 'fine', ok);
});
test('odd move counters are put right', () => {
  for (const [given, want] of [['-5 -3', '0 1'], ['3.7 0', '3 1'], ['x y', '0 1'], ['1e9 1e9', '999 9999'], ['99999 100001', '999 9999'], ['12 40', '12 40']]) assert.equal(new Chess(`4k3/8/8/8/8/8/4P3/4K3 w - - ${given}`).fen(), `4k3/8/8/8/8/8/4P3/4K3 w - - ${want}`);
});
test('bishops: a draw only when all of them stand on one colour', () => {
  const end = (fen) => new Chess(fen).result();
  const g = new Chess('7k/5K1b/7B/8/8/8/3B4/8 w - - 0 1'); assert.equal(g.result(), null); // two on dark squares, one on light
  const m = g.parse('h6g7'); assert.equal(g.san(m), 'Bg7#'); g.make(m); assert.deepEqual(g.result(), { score: '1-0', reason: 'checkmate' });
  assert.equal(end('7k/5K2/7B/8/8/8/3B4/8 w - - 0 1').reason, 'not enough material'); assert.equal(end('6bk/5K2/8/3b4/8/8/8/5B2 w - - 0 1').reason, 'not enough material');
  for (const fen of ['7k/5K2/7B/8/8/8/2B5/8 w - - 0 1', '7k/5K1n/7B/8/8/8/8/8 w - - 0 1', '7k/5K2/7N/8/8/8/3N4/8 w - - 0 1']) assert.equal(end(fen), null, fen); // mate can still happen
});
test('en passant counts for the position only when it may be played', () => {
  const ep = (fen) => new Chess(fen).fen().split(' ')[3];
  assert.equal(ep('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2'), 'd6');
  assert.equal(ep('kn2r3/8/8/3pP3/8/8/8/1N2K3 w - d6 0 2'), '-'); // pinned on the file
  assert.equal(ep('4k3/8/8/K2pP2r/8/8/8/8 w - d6 0 2'), '-'); // both pawns leave the row, and the rook gives check
  assert.equal(ep('4k3/8/8/2PpP2r/K7/8/8/8 w - d6 0 2'), 'd6'); assert.equal(ep('kn2r3/8/8/2PpP3/8/8/8/1N2K3 w - d6 0 2'), 'd6'); // the other pawn may
  assert.equal(ep('4k3/8/8/8/3pP3/8/8/3RK2b b - e3 0 2'), 'e3'); assert.equal(ep('3k4/8/8/8/3pP3/8/8/3RK3 b - e3 0 2'), '-');
  const g = new Chess('kn2r3/3p4/8/4P3/8/8/8/1N2K3 b - - 0 1'); // the same after a double step in the game itself
  for (const san of 'd5 Na3 Na6 Nb1 Nb8 Na3 Na6 Nb1 Nb8'.split(' ')) { assert.equal(g.result(), null, san); g.make(g.parse(san)); }
  assert.equal(g.repeats(), 2); assert.equal(g.result().reason, 'same position three times');
  const free = new Chess('kn6/3p4/8/4P3/8/8/8/1N2K3 b - - 0 1'); for (const san of 'd5 Na3 Na6 Nb1 Nb8 Na3 Na6 Nb1 Nb8'.split(' ')) free.make(free.parse(san));
  assert.equal(free.repeats(), 1); // here exd6 was possible the first time
});
