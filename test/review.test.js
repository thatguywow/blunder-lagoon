import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START, uci } from '../chess.js';
import { Grader, even, summarise, rate, phases } from '../review.js';

// Builds a game whose evaluations are given by hand: cps[i] is the score before move i, bests[i] the engine's choices.
function make(sans, cps, bests = {}, you = 'w', start = START) {
  const g = new Chess(start), fens = [g.fen()], moves = [], evals = [];
  sans.forEach((s, i) => { const m = g.parse(s); assert.ok(m, s); moves.push({ uci: uci(m), san: g.san(m), by: (g.turn ? 'b' : 'w') === you ? 'you' : 'rival' }); g.make(m); fens.push(g.fen()); });
  fens.forEach((fen, i) => {
    const h = new Chess(fen); if (!h.moves().length) return evals.push({ fen, won: h.turn ? 'w' : 'b', mate: 0, depth: 1, lines: [] });
    const list = bests[i] || [[moves[i]?.san || h.san(h.moves()[0]), cps[i]]];
    evals.push({ fen, cp: cps[i], depth: 10, lines: list.map(([san, cp]) => ({ uci: uci(h.parse(san)), line: [san], cp })) });
  });
  const game = { id: 'x', you, startFen: start, moves, evals }, gr = new Grader();
  return { game, fens, grades: moves.map((_, i) => gr.grade(game, fens, i)) };
}
const cls = (r) => r.grades.map((g) => g.cls);

test('thresholds match the published expected-points table', () => {
  assert.deepEqual([0, 1.9, 2, 4.9, 5, 9.9, 10, 19.9, 20].map(rate), ['excellent', 'excellent', 'good', 'good', 'inaccuracy', 'inaccuracy', 'mistake', 'mistake', 'blunder']);
});
// One move with the scores before and after it, in a position far from any opening. others are what the engine thinks of other moves.
const ODD = ['a3', 'h6', 'a4', 'h5'];
const one = (san, before, after, others = {}, last = 30, fen) => { const start = fen ? [] : ODD, n = start.length, all = [...Object.entries(others)]; return cls(make([...start, san], [...Array(n).fill(30).map((x, i) => (i === n - 1 ? last : x)), before, after], { [n]: all.length ? all : [[san, before]] }, 'w', fen)).at(-1); };
test('book: what the tables know and does not cost much', () => {
  assert.deepEqual(cls(make(['e4', 'e5', 'Nf3'], [30, 30, 30, 30])), ['book', 'book', 'book']);
  assert.equal(cls(make(['f3'], [30, -45], { 0: [['e4', 30]] }))[0], 'inaccuracy'); // the Barnes Opening has a name, but it is still not good
  assert.equal(cls(make(['e4', 'e5', 'f4'], [30, 30, 30, -50], { 2: [['Nf3', 30]] }))[2], 'book'); // the King's Gambit costs as much, and it is taught
  assert.equal(cls(make(['e4', 'e5', 'Ke2'], [30, 30, 30, -150], { 2: [['Nf3', 30]] }))[2], 'mistake');
  const fool = make(['f3', 'e5', 'g4', 'Qh4#'], [30, -30, -30, -900, 0]); assert.equal(fool.grades[3].cls, 'best'); // checkmate is never just a book move
});
test('best, excellent, good, inaccuracy, mistake and blunder follow the winning chance that is lost', () => {
  assert.equal(one('d4', 30, 30, { d4: 30, e4: 20 }), 'best');
  for (const [after, want] of [[20, 'excellent'], [0, 'good'], [-40, 'inaccuracy'], [-100, 'mistake'], [-300, 'blunder']]) assert.equal(one('d4', 30, after, { e4: 30 }), want, String(after));
  assert.equal(one('d4', 1500, 900, { e4: 1500 }), 'good'); // still won, so little is lost
});
test('a move as good as the best one counts as best', () => {
  assert.equal(one('d4', 30, 26, { e4: 30 }), 'best'); assert.equal(one('d4', 30, 24, { e4: 30 }), 'excellent');
  assert.equal(one('d4', 600, 586, { e4: 600 }), 'best'); // a sixth of a pawn means less when a rook is up
  assert.equal(one('d4', 1500, 1480, { e4: 1500 }), 'best'); assert.equal(one('d4', 1500, 1400, { e4: 1500 }), 'excellent'); // still as won, but not as good
  // Checkmate: as short is as good. After a move of the winning side one move less is left, after one of the losing side as many.
  for (const [best, then, white, want] of [[4, 3, true, true], [4, 4, true, false], [4, 2, true, true], [-4, -3, false, true], [-4, -5, false, false], [-3, -3, true, true], [-3, -2, true, false]]) assert.equal(even({ mate: best }, { mate: then }, white, 0), want, `${best} ${then}`);
  assert.equal(even({ mate: 4 }, { mate: 4 }, true, 0, true), true); assert.equal(even({ mate: 4 }, { mate: 5 }, true, 0, true), false); // both seen from the same position
  assert.equal(even({ mate: 9 }, { cp: 9000 }, true, 0), false);
});
test('a rating that hangs on a hair is decided by comparing the two moves in one search', () => {
  const close = (san, before, after, others, duel) => { const r = make([...ODD, san], [30, 30, 30, 30, before, after], { 4: Object.entries(others) }), a = r.game.evals[4], gr = new Grader(); if (duel) a.duel = { move: r.game.moves[4].uci, top: { cp: duel[0] }, other: { cp: duel[1] } }; return [gr.close(r.game, r.fens, 4), gr.grade(r.game, r.fens, 4).cls]; };
  assert.deepEqual(close('d4', 30, -23, { e4: 30 }), [['e2e4', 'd2d4'], 'good']); // 4.9 lost, and 5 is the border
  assert.deepEqual(close('d4', 30, -23, { e4: 30 }, [30, -40]), [null, 'inaccuracy']); assert.deepEqual(close('d4', 30, -40, { e4: 30 }, [30, 10]), [null, 'excellent']);
  assert.deepEqual(close('d4', 30, -40, { e4: 30 }, [20, 35]), [null, 'best']); // the move played turned out to be the better one
  assert.deepEqual(close('d4', 30, -3, { e4: 30 }), [null, 'good']); assert.deepEqual(close('d4', 30, -130, { e4: 30 }), [null, 'mistake']); // nothing near
  assert.deepEqual(close('d4', 30, 30, { d4: 30, e4: -75 }), [null, 'best']); // the best move needs no comparison
  // A comparison for a move that was taken back says nothing about another one.
  const r = make([...ODD, 'd4'], [30, 30, 30, 30, 30, -10], { 4: [['e4', 30]] }); r.game.evals[4].duel = { move: 'b2b3', top: { cp: 30 }, other: { cp: -900 } }; assert.equal(cls(r).at(-1), 'good');
});
test('while a game is looked at from its end, a new rating makes only a few others start over', () => {
  const sans = 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 c4 c6 cxb5 axb5 Nc3 Bb7 Bg5 b4 Nb1 h6 Bh4 c5 dxe5 Nxe4 Bxe7 Qxe7 exd6 Qf6 Nbd2 Nxd6'.split(' ');
  const { game, fens } = make(sans, sans.map((_, i) => 30 + (i * 37) % 50).concat(20)), all = game.evals, late = new Grader(), once = new Grader(); let worked = 0;
  const work = late.work; late.work = function (...a) { worked++; return work.apply(this, a); };
  game.evals = []; for (let p = all.length - 1; p >= 0; p--) { game.evals[p] = all[p]; late.all(game, fens); }
  assert.ok(worked < sans.length * 10, `${worked} comments for ${sans.length} moves`);
  assert.deepEqual(late.all(game, fens), once.all(game, fens)); // and the words are those of a game that was there from the start
});
test('great: the one move that wins or holds', () => {
  assert.equal(one('d4', 30, 30, { d4: 30, b3: -300 }), 'great'); assert.equal(one('d4', 400, 400, { d4: 400, b3: 20 }), 'great');
  assert.equal(one('d4', 30, 30, { d4: 30, b3: 0 }), 'best'); // others are as good
  assert.equal(one('d4', 900, 900, { d4: 900, b3: 350 }), 'best'); // the others win too
  assert.equal(one('d4', -300, -300, { d4: -300, b3: -900 }), 'best'); // lost anyway
  assert.equal(one('Rxd5', 500, 500, { Rxd5: 500, Kf2: -100 }, 0, '6k1/8/8/3n4/8/8/8/3R2K1 w - - 0 1'), 'best'); // a free piece is not hard to find
  const back = make(['Bxc6', 'dxc6'], [30, 30, 30], { 1: [['dxc6', 30], ['a6', 400]] }, 'w', 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4'); assert.equal(cls(back)[1], 'best'); // nor is taking back
});
test('brilliant: a sound piece sacrifice in a game that was not won anyway', () => {
  const line = ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6', 'Nxe5'], run = (after, second = 60, before = 300, best = 'Nxe5') => cls(make(line, [30, 30, 30, 30, 30, 30, 30, 30, before, after], { 8: [[best, before], ['d3', second]] })).at(-1);
  assert.equal(run(300), 'brilliant'); assert.equal(run(290, 200, 300, 'h3'), 'brilliant'); // nearly the best is enough
  assert.equal(run(-400, 300, 300, 'd3'), 'blunder'); assert.equal(run(-200, -400, -200), 'best'); // unsound, or in a bad position
  assert.equal(run(1000, 950, 1000), 'best'); assert.equal(run(900, 640, 900), 'brilliant'); assert.equal(run(1300, 800, 1300), 'brilliant'); // won without it, or much quicker with it
});
test('miss: the opponent went wrong and nothing was made of it', () => {
  const after = (now, prior = 30) => cls(make([...ODD, 'd4', 'f6', 'b3'], [30, 30, 30, 30, prior, prior, 500, now], { 5: [['e5', prior]], 6: [['e4', 500]] })).slice(-2);
  assert.deepEqual(after(30), ['blunder', 'miss']); assert.equal(after(300)[1], 'mistake'); // still winning: just a mistake
  assert.equal(after(-400)[1], 'blunder'); assert.equal(after(-300, -300)[1], 'blunder'); // from winning to losing
  assert.equal(one('b3', 500, 30, { e4: 500 }, 500), 'blunder'); // nobody had gone wrong before: the advantage is thrown away
  assert.equal(one('b3', 100, -40, { e4: 100 }, -60), 'mistake'); // there was nothing to win yet
});
test('miss: a short checkmate that is not played, also when the game stays won', () => {
  const fen = '6k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1', run = (san, mate, next) => { const r = make([san], [0, 0], {}, 'w', fen); r.game.evals[0] = { fen: r.fens[0], depth: 9, mate, lines: [{ uci: 'e1e8', line: ['Re8#'], mate }] }; r.game.evals[1] = { ...r.game.evals[1], ...next }; return new Grader().grade(r.game, r.fens, 0); };
  const g = run('h3', 1, { cp: 1200 }); assert.equal(g.cls, 'miss'); assert.match(g.text, /forced checkmate in 1/);
  assert.equal(run('Qd7', 1, { cp: undefined, mate: 1 }).cls, 'excellent'); // still mate
  assert.equal(run('h3', 9, { cp: 1200 }).cls, 'excellent'); // a long one is hard to see
});
test('forced: the only legal move', () => {
  assert.deepEqual(cls(make(['Kg1'], [-900, -900], {}, 'w', '6k1/8/8/8/8/8/r7/7K w - - 0 1')), ['forced']);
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
