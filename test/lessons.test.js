import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, SECTIONS, bookMoves, course, levelName } from '../lessons.js';
import { COMMON, MEET, vary } from '../lessons-words.js';
import { NAMES } from '../opening-names.js';
import { search } from '../lessons-find.js';
import { opening } from '../openings.js';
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
test('every opening has a defence, and the coach has his own words for it', () => {
  const ids = new Set(LESSONS.map((o) => o.id));
  for (const o of LESSONS) { assert.ok(o.defend?.length, o.id); assert.ok(MEET[o.id]?.length > 20, o.id); }
  for (const id in MEET) assert.ok(ids.has(id), id);
  assert.equal(new Set(Object.values(MEET)).size, LESSONS.length); assert.equal(new Set(LESSONS.map((o) => o.about)).size, LESSONS.length); assert.equal(new Set(LESSONS.map((o) => o.name)).size, LESSONS.length);
  for (const o of LESSONS) for (const t of [o.about, MEET[o.id], ...o.ideas, ...['learn', 'defend'].flatMap((m) => o[m].flatMap((l) => [l[0], l[2], ...l[1].match(/\{[^}]*\}/g) || []]))]) assert.doesNotMatch(t, /'|  |\bundefined\b/, `${o.id}: ${t}`); // typographic apostrophes
});
test('the shared notes belong to positions that lessons reach', () => {
  const reached = new Set(); for (const [,, c] of all) for (const l of c.lines) l.moves.forEach((_, i) => reached.add(l.moves.slice(0, i + 1).join(' ').replace(/[+#]/g, '')));
  for (const k in COMMON) assert.ok(reached.has(k), k);
});
test('stock phrases vary, but stay the same for the same moves', () => {
  const t = 'It brings the king to safety and the rook into play.', said = new Set(Array.from({ length: 40 }, (_, i) => vary(t, `e4 ${i}`)));
  assert.ok(said.size > 2 && said.has(t)); assert.equal(vary(t, 'e4 e5'), vary(t, 'e4 e5')); assert.equal(vary('Something else.', 'e4'), 'Something else.');
});
test('named variations are found under their opening', () => {
  const ids = new Set(LESSONS.map((o) => o.id)); for (const [id, n] of NAMES) assert.ok(ids.has(id) && n && !/undefined/.test(n), n); assert.ok(NAMES.length > 3000);
  const find = (t) => { const f = search(t); return LESSONS.filter((o) => f(o) !== null).map((o) => o.id); };
  assert.equal(find('').length, LESSONS.length); assert.deepEqual(find('zzzz'), []); assert.deepEqual(find('siroccopteryx').sort(), ['colle', 'pterodactyl']);
  for (const [t, id] of [['Karpov Variation', 'alekhine'], ['kadas', 'kadas'], ['caro kann', 'carokann'], ["bird's defense", 'birddefence'], ['Center Game', 'centregame'], ['Alekhine: Balogh', 'alekhine'], ['dunst', 'vangeet'], ['mexican', 'blackknightstango'], ['Göring', 'goring'], ['goring', 'goring']]) assert.ok(find(t).includes(id), `${t}: ${find(t)}`);
  assert.equal(search('ruy')(LESSONS.find((o) => o.id === 'ruy')), ''); assert.deepEqual(search('balogh')(LESSONS.find((o) => o.id === 'alekhine')), ['Alekhine Defence: Balogh Variation']);
});
test('openings with a lesson are named in games, but odd moves are not book moves', () => {
  const at = (s) => opening(s.split(' '));
  assert.deepEqual(at('Nh3 d5 g3'), { ply: 0, name: 'Amar Opening' }); assert.equal(at('f3').name, 'Barnes Opening'); assert.equal(at('f3').ply, 0);
  assert.equal(at('e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6').name, 'Sicilian, Taimanov'); assert.equal(at('e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6').ply, 8);
  assert.equal(at('e4 e5 Nf3 Nc6 Nxe5').name, 'Irish Gambit'); assert.equal(at('e4 e5 Nf3 Nc6 Nxe5').ply, 4); assert.equal(at('d4 Nf6 c4 c5 d5 Ne4').name, 'Vulture Defence');
});
