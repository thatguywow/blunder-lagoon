import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START, uci } from '../../chess.js';
import { Stockfish, chooseMove } from '../../stockfish.js';
import { BOTS, FROM_LEVEL, GROUPS, bot } from '../../bots.js';

const sf = new Stockfish();
after(() => sf.close());

test('finds mates and reports scores', async () => {
  const r = await sf.go('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', [], 'movetime 200', { MultiPV: 3 });
  assert.equal(r.lines[0].pv[0], 'a1a8'); assert.equal(r.lines[0].mate, 1); assert.equal(r.lines.length, 3);
});
test('it is started again when it stops, and the question is asked once more', async (t) => {
  const engine = new Stockfish({ Threads: 1, Hash: 16 }); t.after(() => engine.close());
  const fen = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', best = async (go = 'depth 6') => (await engine.go(fen, [], go, { MultiPV: 2 })).lines.map((l) => l.pv[0]);
  assert.equal((await best())[0], 'a1a8');
  const late = best('movetime 600'); setTimeout(() => engine.proc.kill(), 150); assert.deepEqual([(await late)[0], (await late).length], ['a1a8', 2]); // while it thinks, and its settings are kept
  engine.proc.kill(); await new Promise((r) => setTimeout(r, 100)); assert.equal((await best())[0], 'a1a8'); // while it waits
  engine.close(); await assert.rejects(best());
});
test('a position it does not accept is refused for good, and the next one is answered', async (t) => {
  const engine = new Stockfish({ Threads: 1, Hash: 16 }); t.after(() => engine.close());
  let late; const said = await Promise.race([engine.go('4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1', [], 'depth 1').then(() => 'an answer', (e) => e.message), new Promise((ok) => { late = setTimeout(ok, 5000, 'nothing'); })]); clearTimeout(late);
  if (!/CRITICAL ERROR/.test(said)) return t.skip(`this older Stockfish does not refuse it: ${said}`);
  assert.match(said, /more than 8 pawns/i); assert.equal((await engine.go('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', [], 'depth 6')).lines[0].pv[0], 'a1a8');
});
test('positions that the rules accept are accepted by Stockfish, with the same legal moves', async () => {
  let seed = 7; const dice = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  let tried = 0, fine = 0;
  while (fine < 400) { // pieces thrown on the board, up to far too many
    const at = Array(64).fill(''), put = (p, last = false) => { const s = last ? dice(64) : 8 + dice(48); if (!at[s]) at[s] = p; }, kind = dice(3); tried++;
    put('K', true); put('k', true);
    for (const side of [(x) => x, (x) => x.toLowerCase()]) { for (let i = dice([3, 9, 11][kind]); i > 0; i--) put(side('P')); for (let i = dice([4, 9, 14][kind]); i > 0; i--) put(side('QRBN'[dice(4)]), true); }
    const rows = [...Array(8)].map((_, r) => at.slice(r * 8, r * 8 + 8).map((x) => x || '1').join('').replace(/1+/g, (x) => x.length)).join('/');
    let g; try { g = new Chess(`${rows} ${'wb'[dice(2)]} KQkq - ${dice(300) - 50} ${dice(20000) - 50}`); } catch { continue; }
    fine++; const own = g.moves().map(uci).sort(); if (!own.length) continue;
    assert.deepEqual((await sf.go(g.fen(), [], 'depth 1', { MultiPV: 256 })).lines.map((l) => l.pv[0]).sort(), own, g.fen());
  }
  assert.ok(tried > fine + 100); // many were refused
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
