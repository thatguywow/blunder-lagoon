import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START, uci } from '../chess.js';
import { Grader, summarise, rate, phases } from '../review.js';

// Builds a game whose evaluations are given by hand: cps[i] is the score before move i, bests[i] the engine's choices.
function make(sans, cps, bests = {}, you = 'w', start = START) {
  const g = new Chess(start), fens = [g.fen()], moves = [], evals = [];
  sans.forEach((s, i) => { const m = g.parse(s); assert.ok(m, s); moves.push({ uci: uci(m), san: g.san(m), by: (g.turn ? 'b' : 'w') === you ? 'you' : 'rival' }); g.make(m); fens.push(g.fen()); });
  fens.forEach((fen, i) => {
    const h = new Chess(fen), list = bests[i] || [[moves[i]?.san || h.san(h.moves()[0]), cps[i]]];
    evals.push({ fen, cp: cps[i], depth: 10, lines: list.map(([san, cp]) => ({ uci: uci(h.parse(san)), line: [san], cp })) });
  });
  const game = { id: 'x', you, moves, evals }, gr = new Grader();
  return { game, fens, grades: moves.map((_, i) => gr.grade(game, fens, i)) };
}
const cls = (r) => r.grades.map((g) => g.cls);

test('thresholds match the published expected-points table', () => {
  assert.deepEqual([0, 1.9, 2, 4.9, 5, 9.9, 10, 19.9, 20].map(rate), ['excellent', 'excellent', 'good', 'good', 'inaccuracy', 'inaccuracy', 'mistake', 'mistake', 'blunder']);
});
test('book, blunder, miss, great, forced', () => {
  assert.deepEqual(cls(make(['e4', 'e5', 'Nf3'], [30, 30, 30, 30])), ['book', 'book', 'book']);
  // Black blunders, White fails to use it and is level again.
  const r = make(['e4', 'h6', 'a3', 'a6'], [30, 30, 500, 30, 30], { 1: [['e5', 30], ['c5', 30]], 2: [['d4', 500], ['Nf3', 480]] });
  assert.deepEqual(cls(r).slice(1, 3), ['blunder', 'miss']);
  // Only one move keeps the balance.
  assert.equal(cls(make(['e4', 'h6', 'd4'], [30, 30, 30, 30], { 2: [['d4', 30], ['a3', -300]] }))[2], 'great');
  const one = make(['Kg1'], [-900, -900], {}, 'w', '6k1/8/8/8/8/8/r7/7K w - - 0 1');
  assert.deepEqual(cls(one), ['forced']);
});
test('a sound queen offer is brilliant, an unsound one is not', () => {
  const line = ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6', 'Nxe5'];
  const run = (after) => cls(make(line, [30, 30, 30, 30, 30, 30, 30, 30, 300, after], { 8: [['Nxe5', 300], ['d3', 60]] })).at(-1);
  assert.equal(run(300), 'brilliant');
  assert.equal(cls(make(line, [30, 30, 30, 30, 30, 30, 30, 30, 300, -400], { 8: [['d3', 300]] })).at(-1), 'blunder');
});
test('summary: perfect play scores 100, mistakes lower it and are explained', () => {
  const number = (i) => `move ${i}`, good = make(['e4', 'e5', 'Nf3', 'Nc6'], [30, 30, 30, 30, 30]);
  const s = summarise(good.game, good.fens, good.grades, null, number);
  assert.equal(Math.round(s.you.accuracy), 100); assert.match(s.text, /no real mistakes/);
  const poor = make(['e4', 'e5', 'Ba6', 'bxa6'], [30, 30, 30, -400, -400], { 2: [['Nf3', 30]] });
  const t = summarise(poor.game, poor.fens, poor.grades, { score: '0-1', reason: 'resignation' }, number);
  assert.ok(t.you.accuracy < 80 && t.rival.accuracy > 99); assert.deepEqual(t.key, [2]);
  assert.match(t.text, /costliest move was move 2\. Once you left a piece open to capture\. Before/);
  assert.equal(summarise(poor.game, poor.fens, [null], null, number), null);
});
test('phases only move forward', () => {
  assert.deepEqual(phases([START, '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', START]), ['opening', 'endgame', 'endgame']);
});
