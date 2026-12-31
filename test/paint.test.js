// What the page skips when nothing changed. It once left the ratings of a review empty: the table was emptied while a new
// game was looked at, and when the same ratings came again, the page took them for what was already there.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.document = { getElementById: () => ({}) }; // basics.js looks for the board when it is loaded
const { paint } = await import('../public/basics.js');

test('a box that was emptied is filled again, also with the same content as before', () => {
  let times = 0; const box = { get innerHTML() { return this.now; }, set innerHTML(x) { this.now = x; times++; } };
  assert.equal(paint(box, 'a'), true); assert.equal(paint(box, 'a'), false); assert.equal(times, 1); // the same is not drawn twice
  assert.equal(paint(box, ''), true); assert.equal(paint(box, 'a'), true); assert.equal(box.now, 'a');
  assert.equal(paint(box, 'b 7', 'b'), true); assert.equal(paint(box, 'b 8', 'b'), false); assert.equal(box.now, 'b 7'); // the key says what counts as the same
  assert.equal(paint({}, 'b'), true); // every box on its own
});
test('a box filled with paint is never filled or emptied in another way', () => {
  const dir = new URL('../public/', import.meta.url), all = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => [f, fs.readFileSync(new URL(f, dir), 'utf8')]);
  const boxes = new Set(all.flatMap(([, s]) => [...s.matchAll(/paint\(\$\('(\w+)'\)/g)].map((m) => m[1]))); assert.ok(boxes.has('table') && boxes.has('arrows'));
  for (const [f, s] of all) for (const id of boxes) assert.doesNotMatch(s, new RegExp(`\\$\\('${id}'\\)\\.(innerHTML =|textContent =|replaceChildren|append)`), `${f} fills #${id} directly`);
});
