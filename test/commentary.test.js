import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START } from '../chess.js';
import { facts, comment, describe, isSacrifice, threats } from '../commentary.js';
import { OPENINGS, opening } from '../openings.js';

const at = (moves, fen = START) => { const g = new Chess(fen); for (const m of moves.split(' ').filter(Boolean)) { const x = g.parse(m); assert.ok(x, m); g.make(x); } return g; };
const says = (moves, move, you = 0, fen) => { const g = at(moves, fen), before = g.fen(), last = g.stack.at(-1)?.cap && g.stack.at(-1).m, out = facts(g, g.parse(move), you, last ? (last >> 7) & 127 : -1).map((x) => x.text).join('; '); assert.equal(g.fen(), before); return out; };

test('every opening line is legal and has a name', () => {
  for (const [moves, name] of OPENINGS) { at(moves); assert.ok(name, moves); }
  assert.deepEqual(opening(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'h5']), { ply: 5, name: 'Italian Game' });
  assert.deepEqual(opening([]), { ply: 0, name: '' });
});
test('says what a move does', () => {
  assert.match(says('e4 e5', 'Qh5'), /attacks Black's pawn on e5.*queen out early/);
  assert.match(says('e4 e5 Qh5 Nc6', 'Bc4'), /threatens Qxf7, checkmate; develops the bishop/);
  assert.match(says('e4 e5 Qh5 Nc6 Bc4', 'g6'), /stops the threat of Qxf7 mate; attacks your queen/);
  assert.match(says('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 d3', 'Nd4'), /forks your queen and your pawn on c2/);
  assert.match(says('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 d3 Nd4', 'Qd1'), /moves your queen out of danger|protects/);
  assert.match(says('e4 e5 Nf3 d6 d4', 'Bg4', 1), /pins White's knight on f3 to the queen/);
  assert.match(says('e4 e5 Nf3 Nc6 Bc4 Bc5', 'O-O'), /king to safety/);
  assert.match(says('e4 d5', 'exd5'), /trades pawns/);
  assert.match(says('e4 d5 exd5', 'Qxd5'), /takes back on d5/);
  assert.match(says('', 'Qxd5', 0, 'k7/8/8/3q4/8/8/8/K2Q4 w - - 0 1'), /wins Black's queen/);
  assert.equal(says('f3 e5 g4', 'Qh4'), 'is checkmate');
  assert.match(says('', 'Qf7', 0, '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1'), /stalemate|checkmate|mate/);
});
const line = (fen, ...uci) => ({ lines: [{ uci: uci[0], line: [((g) => g.san(g.parse(uci[0])))(new Chess(fen))] }], cp: 0 });
const bad = (moves, move, best, reply, extra = {}) => {
  const g = at(moves), fen = g.fen(); g.make(g.parse(move)); const next = g.fen();
  const h = new Chess(fen), m = h.parse(move), name = (s) => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
  return comment({ fen, move: name(m & 127) + name((m >> 7) & 127), cls: 'blunder', you: 0, chanceBefore: 55, chanceAfter: 20, before: line(fen, best), after: { ...line(next, reply), ...extra } });
};
test('says why a move is bad and what was better', () => {
  assert.equal(bad('f3 e5', 'g4', 'e2e4', 'd8h4', { mate: -1 }).text, 'It allows Qh4, checkmate.');
  assert.match(bad('e4 e5 Nf3 Nc6', 'Nxe5', 'f1b5', 'c6e5').text, /Your knight can be taken on e5 for free\./);
  assert.match(bad('e4 e5 Nf3 Nc6 Bc4 Nf6', 'Ba6', 'd2d3', 'b7a6').text, /bishop can be taken on a6 for free/);
  const fork = bad('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6', 'd3', 'g1e2', 'c6d4');
  assert.match(fork.text, /Black can answer Nd4, which forks your queen and your pawn on c2/);
  assert.match(fork.tip, /^Better was Ne2\. It develops the knight/);
});
test('knows a sacrifice from a trade', () => {
  assert.equal(isSacrifice(at('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6').fen(), 'f3e5'), true); // Legal's mate: leaves the queen
  assert.equal(isSacrifice(at('e4 d5').fen(), 'e4d5'), false);
  assert.equal(isSacrifice(START, 'e2e4'), false);
});
test('never throws and never disturbs the board over random games', () => {
  let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let k = 0; k < 12; k++) { const g = new Chess(); for (let i = 0; i < 90 && !g.result(); i++) { const ms = g.moves(), m = ms[rnd(ms.length)], b = g.fen(); for (const x of facts(g, m, k & 1)) assert.ok(!/undefined|NaN/.test(x.text), x.text); assert.equal(g.fen(), b); g.make(m); } }
});

test('a small slip in a level game is not called losing the better position', () => {
  const g = new Chess('4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1');
  const say = (chanceAfter, chanceBefore = 52) => comment({ fen: g.fen(), move: 'h2h3', cls: 'inaccuracy', chanceBefore, chanceAfter, you: 0,
    before: { lines: [{ uci: 'a2a3', line: ['a3'], cp: 20 }] }, after: { lines: [{ uci: 'a7a6', line: ['a6'], cp: 0 }] } }).text;
  assert.match(say(46), /still close to level/);
  assert.match(say(35), /better position to Black/);
  assert.match(say(50, 80), /lets your advantage go.*level again/);
});

test('threats name what would be lost next, and nothing when all is safe', () => {
  assert.deepEqual(threats(START), []);
  assert.deepEqual(threats(at('e4 e5 Qh5 Nc6 Bc4 a6 a3').fen()).map((t) => t.uci)[0], 'h5f7'); // mate on f7
  const t = threats('4k3/8/8/3r4/8/8/3N4/4K3 b - - 0 1'); assert.deepEqual(t, []); // a lone knight move wins nothing at once
  assert.deepEqual(threats('4k3/8/8/3r4/8/2N5/8/4K3 b - - 0 1').map((x) => [x.uci, x.piece, x.sq]), [['c3d5', 'rook', 'd5']]);
});
test('two facts make one clean sentence', () => {
  const fen = at('e4 e5 Nf3 Nc6 Bc4 Nf6').fen(), text = describe(fen, 'd2d3', 0);
  assert.equal(text, 'It protects your pawn on e4, supports the centre and opens a line for a bishop.');
});
