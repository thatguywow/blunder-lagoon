import test from 'node:test';
import assert from 'node:assert/strict';
import { keepPresses } from '../public/press.js';

// A page with one row of buttons, and a browser that gives the click to whatever the test says.
function page() {
  const on = {}; keepPresses({ addEventListener: (k, f) => { on[k] = f; } });
  const button = (id) => { const b = { id, isConnected: true, disabled: false, pressed: 0, closest: () => b, click() { b.pressed++; } }; return b; };
  const row = (...inside) => ({ closest: () => null, contains: (x) => inside.includes(x) });
  let stopped = 0; const fire = (k, target) => on[k]({ target, isPrimary: true, button: 0, isTrusted: true, stopImmediatePropagation: () => { stopped++; } });
  return { button, row, fire, get stopped() { return stopped; } };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('a press that the browser gives to the row around the button still counts, once', () => {
  const { button, row, fire } = page(), b = button('walkNext'), acts = row(b);
  fire('pointerdown', b); fire('pointerup', b); fire('click', acts); assert.equal(b.pressed, 1);
  fire('click', acts); assert.equal(b.pressed, 1);
});
test('an ordinary click is left to the browser', async () => {
  const { button, fire } = page(), b = button('walkNext'); fire('pointerdown', b); fire('pointerup', b); fire('click', b); await wait(80); assert.equal(b.pressed, 0);
});
test('a button that was drawn anew during the press is pressed, but never twice', async () => {
  const p = page(), old = p.button('walkNext'), b = p.button('walkNext');
  p.fire('pointerdown', old); old.isConnected = false; p.fire('pointerup', b); await wait(80); assert.equal(b.pressed, 1);
  p.fire('click', b); assert.equal(p.stopped, 1); // the click that came late
  p.fire('pointerdown', b); p.fire('pointerup', b); p.fire('click', b); assert.equal(p.stopped, 1); // a new press counts again
});
test('leaving the button, another button or a disabled one does nothing', async () => {
  const { button, row, fire } = page(), b = button('walkNext'), c = button('fix'), acts = row(b, c);
  fire('pointerdown', b); fire('pointerup', acts); fire('click', acts); fire('pointerdown', b); fire('pointerup', c); fire('click', acts);
  fire('pointerdown', b); fire('pointercancel', b); fire('pointerup', b); fire('click', acts);
  b.disabled = true; fire('pointerdown', b); fire('pointerup', b); fire('click', acts); await wait(80); assert.deepEqual([b.pressed, c.pressed], [0, 0]);
});
