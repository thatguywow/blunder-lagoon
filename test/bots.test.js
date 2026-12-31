import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START, uci } from '../chess.js';
import { BOTS, COACH, levelFrom } from '../bots.js';
import { GIFTS } from '../public/gifts.js';
import { liking, remembered, temper } from '../style.js';
import { met, recall } from '../memory.js';
import { greeting, line, moment } from '../public/chat.js';
import { combination } from '../tools/measure.js';

const at = (moves, fen = START) => { const g = new Chess(fen); for (const m of moves.split(' ').filter(Boolean)) { const x = g.parse(m); assert.ok(x, `${m} in ${moves}`); g.make(x); } return g; };
const pip = BOTS[0], mabel = BOTS.find((b) => b.id === 'mabel');

test('every bot has its own openings, all legal and ending with its own move', () => {
  for (const b of BOTS) for (const side of ['w', 'b']) {
    for (const l of b.play.lines?.[side] || []) { const g = new Chess(START); for (const s of l.split(' ')) { const m = g.parse(s); assert.ok(m && g.san(m) === s, `${b.name}: ${s} in ${l}`); g.make(m); } assert.equal(g.turn, side === 'w' ? 1 : 0, `${b.name}: ${l}`); }
    if (b.id !== 'stockfish') assert.ok(b.play.lines[side].length > 1, `${b.name} has something to choose as ${side}`);
  }
  const books = BOTS.filter((b) => b.play.lines).map((b) => JSON.stringify(b.play.lines)); assert.equal(new Set(books).size, books.length);
});
test('a known opening is followed as long as the game does', () => {
  assert.equal(remembered(['e4 e5 Qh5'], []), 'e4'); assert.equal(remembered(['e4 e5 Qh5'], ['e4', 'e5']), 'Qh5');
  assert.equal(remembered(['e4 e5 Qh5'], ['e4', 'c5']), ''); assert.equal(remembered(['e4 e5 Qh5'], ['e4', 'e5', 'Qh5']), '');
  assert.equal(remembered(['d4 Bb4 Nc3'], ['d4', 'Bb4+']), 'Nc3'); // check signs do not matter
  assert.equal(remembered(undefined, []), '');
});
test('Mabel answers odd first moves in the centre, not at the edge', () => {
  for (const first of ['f3', 'a3', 'h4', 'Na3', 'g4']) {
    const g = at(first), like = (s) => liking(g, g.parse(s), { style: mabel.play.style, sense: mabel.play.sense, plan: mabel.play.plan.b });
    for (const s of ['d5', 'c6']) assert.ok(like(s) > like('a5') + 300 && (first === 'g4' || like(s) > like('h5') + 300), `${first} ${s}`); // after g4 the h-pawn has a point
  }
});
test('likes and dislikes decide between moves', () => {
  const g = at('e4 e5 Nf3 Nc6 d4 exd4 Nxd4'), like = (s, style) => liking(g, g.parse(s), { style });
  assert.ok(like('Nxd4', { trade: 300 }) >= 300); assert.equal(like('a6', { trade: 300 }), 0); assert.ok(like('Qh4', { queen: 120 }) >= 120); assert.ok(like('Nxd4', { capture: -100 }) <= -100);
  const h = at('', '6k1/5ppp/8/8/6P1/8/5P1P/6K1 w - - 0 30'); assert.ok(liking(h, h.parse('g5'), { style: { storm: 200 } }) >= 200); assert.equal(liking(h, h.parse('f3'), { style: { storm: 200 } }), 0);
});
test('ahead and behind change how a bot plays, but a trade in progress does not', () => {
  assert.equal(temper(mabel.play, 0, 0).style.trade, 300); assert.equal(temper(mabel.play, 3, 3).style.trade, 600); assert.equal(temper(mabel.play, -3, -3).style.trade, -150); assert.equal(temper(mabel.play, -3, 0).style.trade, 300);
  const rosa = BOTS[1].play; assert.ok(temper(rosa, -5, -5).stray < rosa.stray); assert.equal(mabel.play.style.trade, 300);
});
test('every bot has words for every occasion, and nothing is left unfilled', () => {
  const past = { games: 4, won: 2, lost: 1, drawn: 1, run: 1, forks: 2, last: { end: 'you', forks: 1, mate: 'queen', opening: 'Italian Game' }, fresh: false };
  for (const b of BOTS) {
    for (const k of ['hello', 'back', 'won', 'lost', 'streak', 'mine', 'forks', 'mate', 'win', 'lose', 'draw']) assert.ok(b[k]?.length && b[k].every((l) => typeof l === 'string'), `${b.name} ${k}`);
    assert.equal(b.again.length, 3); assert.ok(GIFTS[b.gift[0]], b.gift[0]);
    for (const news of [{}, { run: 5 }, { run: -4, last: { ...past.last, end: 'bot', mate: '' } }, { run: 0, last: { ...past.last, end: 'draw', mate: '' } }, { fresh: true }, { forks: 0 }]) for (const n of [0, 1, 2]) { const t = greeting(b, { ...past, ...news }, n); assert.ok(t && !/[{}]|undefined/.test(t), `${b.name}: ${t}`); }
  }
  assert.equal(new Set(BOTS.map((b) => b.gift[0])).size, BOTS.length); assert.equal(greeting(COACH, null), COACH.hello[0]);
});
test('a bot greets by what happened before', () => {
  const past = (run, more = {}) => ({ games: Math.abs(run) || 1, won: Math.max(0, run), lost: Math.max(0, -run), drawn: 0, run, forks: 0, last: { end: run > 0 ? 'you' : run < 0 ? 'bot' : 'draw', forks: 0, mate: '', opening: '' }, fresh: false, ...more });
  assert.equal(greeting(mabel, null), mabel.hello[0]); assert.equal(greeting(mabel, past(1)), mabel.lost[0]); assert.equal(greeting(mabel, past(-2)), mabel.won[0]); assert.equal(greeting(mabel, past(0)), mabel.back[0]);
  assert.match(greeting(mabel, past(4)), /^4 in a row/); assert.match(greeting(mabel, past(-3)), /That is 3 for me/);
  assert.equal(greeting(mabel, past(3, { forks: 2, last: { end: 'you', forks: 1, mate: '', opening: '' } })), 'You have caught me with that knight fork twice already. I have been doing some gardening and some studying.');
  assert.equal(greeting(mabel, past(1, { fresh: true })), mabel.again[0]); assert.equal(greeting(mabel, past(-1, { fresh: true })), mabel.again[1]);
  assert.notEqual(greeting(mabel, past(1), 1), greeting(mabel, past(1), 0));
});
const saved = (sans, you, score, reason, bot = 'mabel') => { const g = new Chess(START), moves = sans.split(' ').map((s) => { const m = g.parse(s); assert.ok(m, s); const x = { san: s, uci: uci(m), by: (g.turn ? 'b' : 'w') === you ? 'you' : 'rival' }; g.make(m); return x; }); return { bot, you, startFen: START, moves, evals: [], result: { score, reason } }; };
test('memories come from the moves: forks that won a piece, the mating piece, the opening', () => {
  const fork = met(saved('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6 Nxf7 Ke7 Nxd8 Kxd8', 'w', '1-0', 'resignation')); assert.deepEqual([fork.end, fork.forks, fork.mate], ['you', 1, '']);
  const none = met(saved('e4 e5 Nf3 Nc6 Nc3 Nf6 Ng5 h6 Nxf7 Kxf7', 'w', '0-1', 'resignation')); assert.deepEqual([none.end, none.forks], ['bot', 0]);
  const mate = met(saved('f3 e5 g4 Qh4', 'b', '0-1', 'checkmate')); assert.deepEqual([mate.end, mate.mate], ['you', 'queen']);
  assert.equal(met(saved('f3 e5 g4 Qh4', 'w', '0-1', 'checkmate')).mate, ''); assert.equal(met(saved('e4 e5 Nf3 Nc6 Bc4', 'w', '1/2-1/2', 'stalemate')).opening, 'Italian Game');
});
test('games become one memory: score, streak, forks', () => {
  const g = (end, forks = 0, at = 0, whole = true) => ({ end, forks, whole, mate: '', opening: 'X', at }); assert.equal(recall([]), null);
  const r = recall([g('you', 1, 1e6), g('you'), g('bot', 1), g('draw')], 1e6 + 1000); assert.deepEqual([r.games, r.won, r.lost, r.drawn, r.run, r.forks, r.fresh], [4, 2, 1, 1, 2, 2, true]);
  assert.equal(recall([g('bot'), g('bot'), g('you')], 9e9).run, -2); assert.equal(recall([g('draw'), g('you')]).run, 0); assert.equal(recall([g('bot')], 9e9).fresh, false);
  assert.equal(r.prize, true); assert.equal(recall([g('bot'), g('draw')]).prize, false); assert.equal(recall([g('you', 0, 0, false)]).prize, false); // won from an endgame start: no keepsake
});
test('words about a lost piece are not words about a lost game', () => {
  const kinds = ['oops', 'nice', 'took', 'lost', 'check', 'checked', 'castle', 'ahead', 'behind', 'fill', 'slip', 'undo', 'hurry', 'luck', 'praise', 'nervous', 'gg', 'up', 'down', 'even', 'forked', 'forkedAgain', 'same'];
  for (const b of [...BOTS, COACH]) { const past = ['back', 'won', 'lost', 'streak', 'mine', 'forks', 'mate'].flatMap((k) => b[k] || []); for (const k of kinds) for (const r of [0, .5, .99]) { const t = line(b, k, { p: 'rook', random: () => r }); assert.ok(t && !past.includes(t) && !/[{}]|undefined/.test(t), `${b.name} ${k}: ${t}`); } }
});
test('a favourite move and a fork get their own words', () => {
  const game = (sans, grades, past = null, opening = '') => { const g = new Chess(START), fens = [g.fen()], moves = []; for (const s of sans.split(' ')) { const m = g.parse(s); assert.ok(m, s); moves.push({ san: s, uci: uci(m), by: g.turn ? 'rival' : 'you' }); g.make(m); fens.push(g.fen()); } return { you: 'w', fens, moves, grades, evals: [], past, opening }; };
  const trade = game('d4 d5 c4 dxc4', [null, null, { cls: 'good', does: [] }, { cls: 'good', does: ['trade'] }]); assert.equal(moment(trade, 3, mabel).kind, 'sig trade');
  assert.notEqual(moment({ ...trade, grades: [null, null, { cls: 'good', does: [] }, { cls: 'blunder', does: ['trade'] }] }, 3, mabel).kind, 'sig trade'); // not proud of a mistake
  const queen = game('e4 e5 Nf3 Qf6', [null, null, { cls: 'book', does: [] }, { cls: 'good', does: ['early'] }]); assert.equal(moment(queen, 3, pip).kind, 'sig queen');
  const f = game('e4 e5 Nf3 Nc6', [null, null, { cls: 'best', does: ['fork'] }, { cls: 'good', does: [] }]); assert.equal(moment(f, 3, mabel).kind, 'forked'); assert.equal(moment({ ...f, past: { forks: 2, last: { opening: '' } } }, 3, mabel).kind, 'forkedAgain');
  const s = game('e4 e5 Nf3 Nc6 Bc4 Nf6', [null, null, null, null, { cls: 'book', does: [] }, { cls: 'book', does: [] }], { forks: 0, last: { opening: 'Italian Game: Two Knights' } }, 'Italian Game'); assert.deepEqual([moment(s, 5, mabel).kind, moment(s, 5, mabel).p], ['same', 'Italian Game']);
});
test('the level comes from results, and only when they say enough', () => {
  const games = (...l) => l.map(([rating, score]) => ({ rating, score })), even = games([950, 1], [1100, 0], [950, 1], [1100, 0], [950, 0], [1100, 1]);
  const l = levelFrom(even); assert.ok(l.rating >= 1000 && l.rating <= 1050 && l.give <= 200 && l.games === 6, JSON.stringify(l));
  assert.ok(levelFrom(even.map((g) => ({ ...g, score: 1 - g.score * .5 }))).rating > l.rating);
  assert.equal(levelFrom(even.slice(0, 4)), null); // too few
  assert.equal(levelFrom(games([3500, 0], [3500, 0], [3500, 0], [3500, 0], [3500, 0])), null); // only lost
  assert.equal(levelFrom(games([300, 1], [300, 1], [300, 1], [300, 1], [300, 1], [3500, 0])), null); // somewhere in between
});
test('the length of a combination is counted in moves until the gain is safe', () => {
  const count = (fen, pv) => { const g = new Chess(fen), was = g.fen(), n = combination(g, pv.split(' ')); assert.equal(g.fen(), was); return n; };
  assert.equal(count('k7/8/8/3q4/4P3/8/8/K7 w - - 0 1', 'e4d5'), 1); // a free queen
  assert.equal(count('4k3/8/8/1q6/8/2N5/8/4K3 w - - 0 1', 'c3b5'), 1);
  assert.equal(count('4k3/8/8/q7/2N5/8/8/4K2R w K - 0 1', 'c4a5 e8d8'), 1);
  assert.equal(count('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', 'b5c7 e8d8 c7a8'), 2); // a fork, then the rook
  assert.equal(count(START, 'e2e4 e7e5 g1f3 b8c6'), 0);
});
