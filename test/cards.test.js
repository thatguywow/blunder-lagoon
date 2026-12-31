import test from 'node:test';
import assert from 'node:assert/strict';
import { drawSoon, tellLearned } from '../public/cards.js';
import { SETS, artDefs, pieceFile } from '../public/pieces.js';

function list(n) { // cards that are not drawn yet, a browser that says which come near, and one that says when it is idle
  const drawn = [], todo = new Map(), seen = new Set(), waiting = []; let tell, off = false;
  for (let i = 0; i < n; i++) todo.set(i, () => drawn.push(i));
  class Watch { constructor(f) { tell = f; } observe(x) { seen.add(x); } unobserve(x) { seen.delete(x); } disconnect() { off = true; } }
  return { todo, drawn, seen, get off() { return off; }, near: (...x) => tell(x.map((target) => ({ target, isIntersecting: true }))), rest: (left = 0) => waiting.splice(0).forEach((f) => f({ timeRemaining: () => left })), tools: { Watch, idle: (f) => waiting.push(f) } };
}

test('the first screen at once, what comes near next, the rest later, each board once', () => {
  const l = list(20); drawSoon(l.todo, 6, l.tools); assert.deepEqual(l.drawn, [0, 1, 2, 3, 4, 5]); assert.equal(l.seen.size, 14);
  l.near(15, 16); assert.deepEqual(l.drawn.slice(6), [15, 16]); l.near(15); assert.equal(l.drawn.length, 8);
  l.rest(); assert.deepEqual(l.drawn.slice(8), [6, 7, 8]); for (let i = 0; i < 9; i++) l.rest();
  assert.deepEqual([...l.drawn].sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i)); assert.equal(l.seen.size, 0);
});
test('a list that is replaced draws nothing more', () => {
  const l = list(12), stop = drawSoon(l.todo, 3, l.tools); stop(); l.rest(); l.near(8); assert.equal(l.drawn.length, 3); assert.equal(l.off, true);
});
test('only cards with news change', () => {
  let writes = 0; const box = (v, k) => ({ get [k]() { return v; }, set [k](x) { v = x; writes++; } });
  const card = (words, full) => { const small = box(words, 'textContent'), b = { style: box(full, 'width') }; return { small, b, querySelector: (s) => (s === 'small' ? small : b) }; };
  const a = card('Easy, 7 lines', '0%'), b = card('Hard, 5 lines', '0%'), now = { a: ['Easy, 1 of 7 lines', '14%'], b: ['Hard, 5 lines', '0%'] };
  tellLearned(new Map([['a', a], ['b', b]]), (k) => now[k]); assert.equal(writes, 2); assert.deepEqual([a.small.textContent, a.b.style.width], now.a);
  tellLearned(new Map([['a', a], ['b', b]]), (k) => now[k]); assert.equal(writes, 2);
});
test('a piece on a small board is the drawing of the big one, and has all it refers to', () => {
  const page = artDefs(), shapes = (s) => [...s.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join();
  for (const set of Object.keys(SETS)) for (const p of 'pnbrqkPNBRQK') {
    const file = pieceFile(p, set), id = `${set}-${p === p.toLowerCase() ? 'b' : 'w'}${p.toLowerCase()}`, from = page.indexOf(`<g id="${id}"`), next = page.indexOf('<g id="', from + 9);
    const big = page.slice(from, next < 0 ? undefined : next); assert.equal(shapes(file.slice(file.indexOf('<g id="p"'))), shapes(big), id);
    for (const [, ref] of file.matchAll(/url\(#([^)]+)\)/g)) assert.ok(file.includes(`id="${ref}"`), `${id} needs ${ref}`);
  }
});
