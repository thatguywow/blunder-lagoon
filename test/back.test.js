import test from 'node:test';
import assert from 'node:assert/strict';
import { keepBack } from '../public/back.js';

// A browser tab that showed another site before, and an app whose pages lie one behind the other.
async function tab(depth = 0, state = null) {
  const on = {}, app = { depth, left: false }, list = [{ site: true }, state], wait = () => new Promise((r) => setTimeout(r, 12));
  let i = 1; const go = (n) => setTimeout(() => { if (i + n < 0 || i + n >= list.length) return; i += n; if (list[i]?.site) app.left = true; else on.popstate.forEach((f) => f({})); });
  const history = { get state() { return list[i]; }, pushState(s) { list.splice(++i, Infinity, s); }, go };
  const sync = keepBack({ history, on: (k, f) => (on[k] ||= []).push(f), steps: () => app.depth, step: () => app.depth > 0 && (app.depth--, true) });
  sync(); await wait();
  const press = async (to) => { app.depth = to; on.click.forEach((f) => f({ isTrusted: true })); await wait(); await wait(); await wait(); };
  return { app, press, sync, wait, back: async (n = 1) => { go(-n); await wait(); await wait(); }, forward: async () => { go(1); await wait(); await wait(); }, get entries() { return list.length - 2; }, get here() { return i - 1; } };
}

test('back goes one page back, and leaves only from the first page', async () => {
  const t = await tab(); await t.press(1); await t.press(3); assert.equal(t.here, 3);
  await t.back(); assert.deepEqual([t.app.depth, t.app.left], [2, false]);
  await t.back(); await t.back(); assert.deepEqual([t.app.depth, t.app.left, t.here], [0, false, 0]);
  await t.back(); assert.equal(t.app.left, true);
});
test('a way back in the app itself leaves nothing to press through on the first page', async () => {
  const t = await tab(); await t.press(3); await t.press(0); assert.equal(t.here, 0); assert.equal(t.app.depth, 0);
  await t.back(); assert.equal(t.app.left, true);
});
test('fewer steps than expected do not leave the app early or late', async () => {
  const t = await tab(); await t.press(4); t.app.depth = 2; await t.back(); assert.equal(t.app.depth, 1); await t.back();
  assert.deepEqual([t.app.depth, t.app.left, t.here], [0, false, 0]); await t.back(); assert.equal(t.app.left, true);
});
test('forward changes nothing, and a jump of two goes two pages back', async () => {
  const t = await tab(); await t.press(3); await t.back(); await t.forward(); assert.equal(t.app.depth, 2);
  await t.press(3); await t.back(2); assert.equal(t.app.depth, 1);
});
test('entries are only made after a touch, and are known again after a reload', async () => {
  const t = await tab(1); assert.equal(t.entries, 0); await t.press(1); assert.equal(t.entries, 1);
  t.app.depth = 2; t.sync(); assert.equal(t.entries, 2); // a page that opened by itself after the touch
  await t.back(); t.app.depth = 3; t.sync(); assert.equal(t.here, 1);
  const again = await tab(2, { back: 0 }); await again.press(2); assert.equal(again.entries, 2);
});
