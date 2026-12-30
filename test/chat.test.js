import test from 'node:test';
import assert from 'node:assert/strict';
import { BOTS, COACH, bot } from '../bots.js';
import { LINES, advice, line, moment, reply } from '../public/chat.js';
import { Chess, START } from '../chess.js';

const game = (moves, you = 'w', extra = {}) => {
  const g = new Chess(START), fens = [g.fen()], list = [];
  for (const m of moves.split(' ')) { const x = g.parse(m); list.push({ san: g.san(x), uci: '', by: (g.turn ? 'b' : 'w') === you ? 'you' : 'rival' }); const f = (n) => 'abcdefgh'[n & 7] + ((n >> 4) + 1); list.at(-1).uci = f(x & 127) + f((x >> 7) & 127); g.make(x); fens.push(g.fen()); }
  return { you, moves: list, fens, grades: list.map(() => ({ cls: 'good' })), evals: fens.map(() => ({ chance: 50 })), threats: [], ...extra };
};
test('every temperament has a line for every event', () => {
  const kinds = Object.keys(LINES.sweet);
  for (const [name, set] of Object.entries(LINES)) for (const k of kinds) assert.ok(set[k]?.length, `${name} ${k}`);
  for (const b of [...BOTS, COACH]) assert.ok(LINES[b.mood], b.id);
  assert.equal(bot('coach'), COACH);
});
test('piece names are filled in and lines do not repeat at once', () => {
  const used = [], b = bot('juno'), said = [0, 1, 2].map(() => line(b, 'took', { p: 'rook', used }));
  assert.equal(new Set(said).size, 3); for (const s of said) assert.ok(s.includes('rook') && !s.includes('{'));
});
test('the bot talks about what happened', () => {
  let S = game('e4 d5 exd5 Qxd5 Nc3 Qa5');
  assert.equal(moment(S, 3).kind, 'fill'); // only pawns were traded
  S = game('e4 e5 Nf3 Nc6 Nxe5 Nxe5'); assert.deepEqual([moment(S, 5).kind, moment(S, 5).p], ['took', 'knight']);
  S.grades[4] = { cls: 'blunder' }; assert.equal(moment(S, 5).kind, 'oops');
  S = game('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 h6'); assert.deepEqual([moment(S, 7).kind, moment(S, 7).p], ['lost', 'knight']);
});
test('answers fit the position', () => {
  const S = game('e4 e5'); S.evals = S.evals.map(() => ({ chance: 90 }));
  assert.equal(reply(S, bot('mabel'), 'who'), LINES.calm.down[0]);
  assert.match(advice(S), /still have knights or bishops/);
  assert.match(advice({ ...S, threats: [{ uci: 'c3d5', piece: 'rook', sq: 'd5' }] }), /rook on d5/);
});
