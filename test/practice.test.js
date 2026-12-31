import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START } from '../chess.js';
import { clues } from '../commentary.js';
import { playOn, positionKey, spotsIn, tryOut } from '../practice.js';

const after = (moves) => { const g = new Chess(); for (const m of moves.split(' ').filter(Boolean)) g.make(g.parse(m)); return g.fen(); };
const e = (cp, ...ucis) => ({ cp, lines: ucis.map((u, i) => ({ uci: u, line: [u], cp: cp - i * 30 })) });

test('clues say what the position is about without naming the move', () => {
  const clue = (moves, best, more = {}) => clues(after(moves), { ...e(100, best), ...more }, 0);
  assert.deepEqual(clue('e4 d5', 'e4d5'), { idea: 'An exchange is the best choice here.', piece: 'Look at your pawn on e4.', sq: 'e4' });
  assert.match(clue('e4 e5 Qh5 Nf6', 'h5e5').idea, /danger|won/);
  assert.match(clue('', 'a2a4').idea, /neither a capture nor a check/);
  assert.equal(clue('f3 e5 g4', 'd8h4', { mate: -1 }).idea, 'There is a forced checkmate in 1.');
  assert.match(clues(after('e4 e5 Qh5 Nc6 Bc4'), e(0, 'g7g6'), 1).idea, /^White threatens checkmate/);
});
test('a move tried in practice is judged and explained', () => {
  const prev = { fen: after('e4 e5 Qh5'), uci: 'g8f6' }, fen = after('e4 e5 Qh5 Nf6'), a = { fen, ...e(80, 'h5e5', 'b1c3') }, then = (move, from = fen) => { const g = new Chess(from); g.make(g.parse(move)); return g.fen(); };
  a.lines[0].line = ['Qxe5+'];
  const bad = tryOut({ fen, prev, move: 'a2a3', you: 'w', a, b: { fen: then('a2a3'), cp: -800, lines: [{ uci: 'f6h5', line: ['Nxh5'], cp: -800 }] } });
  assert.deepEqual([bad.san, bad.ok, bad.best, bad.cls, bad.reply.san], ['a3', false, false, 'blunder', 'Nxh5']); assert.match(bad.text, /queen on h5/);
  const good = tryOut({ fen, prev, move: 'h5e5', you: 'w', a, b: { fen: then('h5e5'), ...e(80, 'f8e7') } }); assert.deepEqual([good.ok, good.best, good.reply], [true, true, null]);
  assert.ok(tryOut({ fen: START, prev: null, move: 'e2e4', you: 'w', a: { fen: START, ...e(30, 'd2d4') }, b: { fen: then('e2e4', START), ...e(25, 'e7e5') } }).ok);
});
test('a move as good as the best one is told as that', () => {
  const mid = after('a3 h6 a4 h5'), h = new Chess(mid); h.make(h.parse('d4')); const b = { fen: h.fen(), ...e(28, 'e7e5') }, c = { fen: mid, ...e(30, 'e2e4') }; c.lines[0].line = ['e4'];
  const s = tryOut({ fen: mid, prev: null, move: 'd2d4', you: 'w', a: c, b }); assert.deepEqual([s.san, s.cls, s.best, s.equal], ['d4', 'best', true, 'e4']);
  const t = tryOut({ fen: mid, prev: null, move: 'd2d4', you: 'w', a: c, b: { ...b, cp: 10 } }); assert.deepEqual([t.cls, t.best, t.equal], ['excellent', false, '']);
});
test('a line goes on only when a single move would count as right and it is not just taking back', () => {
  const fen = after('e4 d5'), far = (u) => ({ cp: 300, lines: [{ uci: u, line: [u], cp: 300 }, { uci: 'a2a3', line: ['a3'], cp: 0 }] });
  assert.equal(playOn(fen, far('b1c3'), 'd7d5'), true); assert.equal(playOn(fen, far('e4d5'), 'd7d5'), false);
  const near = (cp) => ({ cp: 100, lines: [{ uci: 'b1c3', line: ['Nc3'], cp: 100 }, { uci: 'a2a3', line: ['a3'], cp }] });
  assert.equal(playOn(fen, near(0), 'd7d5'), true); assert.equal(playOn(fen, near(70), 'd7d5'), false);
  assert.equal(playOn(fen, e(100, 'e4d5', 'b1c3'), 'a7a6'), false); assert.equal(playOn(fen, { cp: 0, over: true, lines: [] }, 'a7a6'), false);
});
test('mistakes are found and sorted, and the same position has the same key', () => {
  const moves = 'e4 e5 Qh5 Nf6 a3 Nxh5'.split(' '), g = new Chess(), list = [], fens = [g.fen()];
  moves.forEach((m, i) => { const x = g.parse(m); list.push({ uci: 'e2e4 e7e5 d1h5 g8f6 a2a3 f6h5'.split(' ')[i], san: m, by: i % 2 ? 'rival' : 'you' }); g.make(x); fens.push(g.fen()); });
  const best = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'h5e5', 'f6h5', 'b1c3'], cp = [30, 30, 0, 0, 60, -800, -800];
  const evals = fens.map((fen, i) => ({ fen, ...e(cp[i], best[i]) })), game = { id: 'x', you: 'w', startFen: START, moves: list, evals };
  const out = spotsIn(game); assert.deepEqual(out.map((s) => [s.ply, s.cls, s.kind, s.phase]), [[4, 'blunder', 'hanging', 'opening']]);
  assert.equal(out[0].key, positionKey(fens[4])); assert.equal(positionKey(START), positionKey(START.replace('0 1', '7 9')));
  assert.deepEqual(spotsIn({ ...game, evals: [] }), []);
});
