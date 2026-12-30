import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, SECTIONS, bookMoves, course, levelName } from '../lessons.js';
import { describe } from '../commentary.js';
import { Chess, START, uci } from '../chess.js';

const all = LESSONS.flatMap((o) => ['learn', 'defend'].filter((m) => o[m]).map((m) => [o, m, course(o.id, m)]));
test('every opening is complete', () => {
  assert.equal(new Set(LESSONS.map((o) => o.id)).size, LESSONS.length);
  for (const o of LESSONS) { assert.ok(SECTIONS.some((s) => s.id === o.section), o.id); assert.ok(o.about && o.ideas.length >= 2 && levelName(o), o.id); assert.ok(o.learn.length >= 2, o.id); }
  for (const [o, mode, c] of all) assert.equal(c.side, (o.side === 'w') === (mode === 'learn') ? 'w' : 'b', o.id);
});
test('every line is legal, ends with the student and says what comes next', () => {
  for (const [o, mode, c] of all) for (const l of c.lines) {
    const g = new Chess(START), at = `${o.id} ${mode} ${l.name}`;
    for (const san of l.moves) assert.equal(g.san(g.parse(san)), (g.make(g.parse(san)), san), at);
    assert.equal(l.moves.length % 2 === 1 ? 'w' : 'b', c.side, at); assert.ok(l.next, at);
  }
});
test('the student never has two right answers in one position of a course', () => {
  for (const [o, mode, c] of all) for (const l of c.lines) for (let i = c.side === 'w' ? 0 : 1; i < l.moves.length; i += 2) assert.deepEqual(bookMoves(o.id, mode, l.moves.slice(0, i)), [l.moves[i]], `${o.id} ${mode} ${l.name} ${i}`);
});
test('every move has an explanation', () => {
  for (const [o, mode, c] of all) for (const l of c.lines) {
    const g = new Chess(START); let prev;
    l.moves.forEach((san, i) => { const m = g.parse(san), said = c.note(l.moves.slice(0, i + 1)) || describe(g.fen(), uci(m), c.side === 'w' ? 0 : 1, prev); assert.ok(said, `${o.id} ${mode} ${l.name}: ${i} ${san}`); prev = san.includes('x') ? uci(m) : undefined; g.make(m); });
  }
});
test('describe tells what a move does', () => {
  assert.match(describe(START, 'e2e4', 0), /centre/);
  assert.match(describe('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'g1f3', 0), /e5/);
});
