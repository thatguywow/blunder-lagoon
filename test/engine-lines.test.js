import test from 'node:test';
import assert from 'node:assert/strict';
import { reader } from '../stockfish.js';

const line = (depth, n, score, pv, limit = '') => `info depth ${depth} seldepth 20 multipv ${n} score ${score} ${limit}nodes 1000 nps 1000 hashfull 1 tbhits 0 time 10 pv ${pv}`;
const read = (...lines) => { const r = reader(); lines.forEach((l) => r.line(l)); const { depth, lines: out } = r.end(); return [depth, ...out.map((x) => `${x.pv[0]} ${x.cp ?? `#${x.mate}`}`)]; };
const TEN = [line(10, 1, 'cp 50', 'e2e4 e7e5'), line(10, 2, 'cp 40', 'd2d4'), line(10, 3, 'cp -10', 'g1f3')];
test('the lines of the deepest finished search are used', () => {
  assert.deepEqual(read(...TEN, line(11, 1, 'cp 60', 'd2d4'), line(11, 2, 'cp 30', 'e2e4'), line(11, 3, 'mate -4', 'g2g4')), [11, 'd2d4 60', 'e2e4 30', 'g2g4 #-4']);
  assert.deepEqual(read(...TEN, line(11, 1, 'cp 60', 'd2d4')), [10, 'e2e4 50', 'd2d4 40', 'g1f3 -10']); // one line alone
  assert.deepEqual(read(line(5, 1, 'cp 7', 'a1a2')), [5, 'a1a2 7']); assert.deepEqual(read(), [0]);
});
test('no move is there twice when the time runs out in the middle', () => {
  // the first line only has a limit, and the others are from the search before
  assert.deepEqual(read(...TEN, line(11, 1, 'cp 45', 'e2e4', 'lowerbound '), line(10, 2, 'cp 40', 'd2d4'), line(10, 3, 'cp -10', 'g1f3')), [10, 'e2e4 50', 'd2d4 40', 'g1f3 -10']);
  // a new move has come to the top, and the old best is second
  assert.deepEqual(read(...TEN, line(11, 1, 'cp 80', 'b1c3', 'lowerbound '), line(10, 2, 'cp 50', 'e2e4'), line(10, 3, 'cp 40', 'd2d4')), [11, 'b1c3 80', 'e2e4 50', 'd2d4 40']);
});
