// How the app writes: the same apostrophes and quotation marks everywhere.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { openings } from '../openings.js';
import { variations, warning } from '../lessons-find.js';

const ROOT = new URL('../', import.meta.url), files = (d) => fs.readdirSync(new URL(d, ROOT)).filter((f) => /\.(js|html)$/.test(f)).map((f) => d + f);
const SOURCES = [...files('./'), ...files('public/')].filter((f) => f !== './opening-lines.js'); // its names are changed in openings.js

test('no plain apostrophe or quotation mark in anything the app says', () => {
  for (const f of SOURCES) fs.readFileSync(new URL(f, ROOT), 'utf8').split('\n').forEach((line, i) => {
    const code = line.replace(/(^|\s)\/\/ .*$/, '').replace(/<!--.*?-->/g, '');
    assert.doesNotMatch(code, /[a-z]\\?'(s|t|re|ll|ve|d|m)\b(?! *[,:)\]}?;+])/, `${f}:${i + 1}`);
  });
});

test('opening names have them too, and progress saved under the plain names still counts', () => {
  assert.equal(openings('d4 d5 c4'.split(' ')).at(-1).name, 'Queen’s Gambit');
  const all = variations('queensgambit').concat(variations('kingsgambit')); assert.ok(all.length > 20);
  for (const v of all) assert.doesNotMatch(v.label, /'/);
  assert.doesNotThrow(() => warning('kingsgambit', all[0].name));
});
