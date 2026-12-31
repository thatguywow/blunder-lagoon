import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, SECTIONS, bookMoves, course, levelName } from '../lessons.js';
import { COMMON, MEET, vary } from '../lessons-words.js';
import { LINES } from '../opening-lines.js';
import { search, shortCode, variations, warning } from '../lessons-find.js';
import { WEAK } from '../opening-weak.js';
import { openings } from '../openings.js';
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
test('named variations are found, each with its moves', () => {
  const ids = new Set(LESSONS.map((o) => o.id)); for (const l of LINES) assert.ok(ids.has(l.id) && l.name && l.moves && !/undefined|Defense|\bCenter\b/.test(l.name), l.name);
  assert.ok(LINES.length > 3800 && new Set(LINES.map((l) => l.name)).size > 3100);
  for (const id of ids) for (const v of variations(id)) assert.ok(v.label && v.moves, v.name); assert.equal(new Set(LESSONS.flatMap((o) => variations(o.id).map((v) => `${o.id} ${v.name}`))).size, LESSONS.reduce((n, o) => n + variations(o.id).length, 0));
  const find = (t) => { const f = search(t); return LESSONS.filter((o) => f(o) !== null).map((o) => o.id); };
  assert.equal(find('').length, LESSONS.length); assert.deepEqual(find('zzzz'), []); assert.deepEqual(find('siroccopteryx').sort(), ['colle', 'pterodactyl']);
  for (const [t, id] of [['Karpov Variation', 'alekhine'], ['kadas', 'kadas'], ['caro kann', 'carokann'], ["bird's defense", 'birddefence'], ['Center Game', 'centregame'], ['Alekhine: Balogh', 'alekhine'], ['dunst', 'vangeet'], ['mexican', 'blackknightstango'], ['Göring', 'goring'], ['goring', 'goring'], ['open game', 'italian'], ['nimzowitsch larsen', 'larsen']]) assert.ok(find(t).includes(id), `${t}: ${find(t)}`);
  assert.equal(search('ruy')(LESSONS.find((o) => o.id === 'ruy')), ''); const [hit] = search('balogh')(LESSONS.find((o) => o.id === 'alekhine')); assert.deepEqual([hit.name, hit.label, hit.moves], ['Alekhine Defence: Balogh Variation', 'Balogh Variation', 'e4 Nf6 e5 Nd5 d4 d6 Bc4']);
});
test('every named variation can be played like a line, and its progress fits in the settings', () => {
  for (const o of LESSONS) {
    const list = variations(o.id), mine = course(o.id, 'learn').side === 'w' ? 0 : 1, codes = list.map((v) => shortCode(v.name));
    for (const v of list) assert.ok(v.moves.split(' ').length > mine, `${o.id}: ${v.name} has no move for the student`);
    assert.equal(new Set(codes).size, codes.length, o.id); // two variations of a lesson are never taken for each other
    assert.ok(JSON.stringify({ seen: codes, mem: codes }).length < 20000 && /^[\w -]{1,40}$/.test(`${o.id} named`), o.id); // what the server takes ('player/settings')
  }
  assert.equal(shortCode('Alekhine Defence: Balogh Variation'), '1c8djdu'); // saved progress depends on it, so it may never change
});
test('the coach warns about named variations that are bad for the student, and only about those', () => {
  let found = 0;
  for (const o of LESSONS) for (const v of variations(o.id)) {
    const w = warning(o.id, v.name), moves = v.moves.split(' '); if (!w) continue; found++; assert.ok(w.worse || w.move !== null);
    if (w.move !== null) assert.ok(w.move < moves.length && w.move % 2 === (course(o.id, 'learn').side === 'w' ? 0 : 1), `${v.name}: ${w.move} is not the student's move`);
  }
  assert.equal(found, WEAK.trim().split(/\s+/).length); assert.ok(found > 50 && found < 300, String(found)); // every entry belongs to a variation
  const at = (id, name) => { const w = warning(id, name); return w && [w.move === null ? '' : variations(id).find((v) => v.name === name).moves.split(' ')[w.move], w.worse]; };
  assert.deepEqual(at('openspanish', 'Ruy Lopez: Open, Tarrasch Trap'), ['Qd7', true]); // the student walks into the trap here
  assert.deepEqual(at('carokann', 'Caro-Kann Defence: Massachusetts Defence'), ['f5', true]);
  for (const [id, name] of [['alekhine', 'Alekhine Defence: Balogh Variation'], ['italian', 'Italian Game'], ['ruy', 'Ruy Lopez: Morphy Defence']]) assert.equal(at(id, name), null, name);
});
test('every named line can be played, and no position has two names', () => {
  const at = new Map(); for (const l of LINES) { const g = new Chess(START); for (const m of l.moves.split(' ')) { const x = g.parse(m); assert.ok(x, `${l.name}: ${m}`); g.make(x); } if (l.also) continue; const k = `${g.lo} ${g.hi}`; assert.ok(!at.has(k) || at.get(k) === l.name, `${l.name} and ${at.get(k)}`); at.set(k, l.name); }
});
test('openings are named as they are played, also when the moves come in another order', () => {
  const at = (s) => openings(s.split(' ')), name = (s) => at(s).at(-1).name;
  assert.deepEqual([...new Set(at('e4 e5 Nf3 Nc6 Bb5 a6 Ba4').map((x) => x.name))], ['King’s Pawn Game', 'King’s Knight Opening', 'King’s Knight Opening: Normal Variation', 'Ruy Lopez', 'Ruy Lopez: Morphy Defence', ...(name('e4 e5 Nf3 Nc6 Bb5 a6 Ba4') === 'Ruy Lopez: Morphy Defence' ? [] : [name('e4 e5 Nf3 Nc6 Bb5 a6 Ba4')])]);
  assert.equal(name('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3'), 'Sicilian Defence: Najdorf Variation, English Attack'); assert.equal(name('c4 Nf6 Nc3 e6 d4 Bb4 Qc2'), 'Nimzo-Indian Defence: Classical Variation'); assert.equal(name('Nc3 c5 e4 Nc6 Nf3 e6 d4 cxd4 Nxd4'), 'Sicilian Defence: Taimanov Variation');
  assert.equal(name('e3 d5 d3 e5 Ne2 Nf6 Ng3'), 'The Cow'); assert.equal(name('e4 e5 Nf3 Nc6 Bc4 h5'), 'Italian Game'); assert.deepEqual(openings([]), []); // the last name stays
  assert.equal(at('e4 e5 Nf3 Nc6 Bc4 h5').at(-1).known, false); assert.deepEqual(at('f3')[0], { name: 'Barnes Opening', known: true, taught: false }); assert.ok(at('e4 e5 f4')[2].taught); // sound enough to be taught
});
