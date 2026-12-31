import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START } from '../../chess.js';
import { Stockfish, chooseMove } from '../../stockfish.js';
import { BOTS, FROM_LEVEL, GROUPS, bot } from '../../bots.js';

const sf = new Stockfish();
after(() => sf.close());

test('finds mates and reports scores', async () => {
  const r = await sf.go('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', [], 'movetime 200', { MultiPV: 3 });
  assert.equal(r.lines[0].pv[0], 'a1a8'); assert.equal(r.lines[0].mate, 1); assert.equal(r.lines.length, 3);
});
const ONE = '6k1/8/8/8/8/8/r7/7K w - - 0 1'; // Kg1 is the only legal move
test('every bot answers with a legal move, even with one choice', async () => {
  const check = new Chess(START); check.make(check.parse('e4'));
  for (const b of BOTS) {
    assert.ok(check.parse(await chooseMove(sf, START, ['e2e4'], b.play)), b.id);
    assert.equal(await chooseMove(sf, ONE, [], b.play), 'h1g1');
  }
});
test('the roster is complete and old levels still map to a bot', () => {
  assert.equal(new Set(BOTS.map((b) => b.id)).size, BOTS.length);
  for (const b of BOTS) { assert.ok(GROUPS.some((g) => g.id === b.group)); for (const k of ['hello', 'win', 'lose', 'draw']) assert.ok(b[k].length, b.id + k); }
  BOTS.reduce((a, b) => { assert.ok(b.rating > a.rating); return b; });
  FROM_LEVEL.forEach((id) => assert.equal(bot(id).id, id));
});
test('a loose move stays within its error limit', async () => {
  // White can take a free queen. Ingrid may not miss it; the dice at their extreme pick the worst allowed move.
  assert.equal(await chooseMove(sf, 'k7/8/8/3q4/4P3/8/8/K7 w - - 0 1', [], bot('ingrid').play, () => 0.999999), 'e4d5');
});
