// The website version: it must build, and nothing in it may still need Node or an absolute path.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import files from '../../web/node/fs.js';
import paths from '../../web/node/path.js';

const at = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url));

test('the website builds with only relative imports of files that are there', () => {
  execFileSync(process.execPath, [at('tools/build-web.js')]);
  const names = fs.readdirSync(at('dist')).filter((f) => f.endsWith('.js'));
  assert.ok(names.includes('server.js') && names.includes('start.js'));
  for (const f of names) for (const [, from] of fs.readFileSync(at(`dist/${f}`), 'utf8').matchAll(/^import .*?from '([^']+)'/gm)) {
    assert.match(from, /^\.\//, `${f} imports ${from}`);
    assert.ok(fs.existsSync(at(`dist/${from.slice(2)}`)), `${f} imports ${from}`);
  }
  const page = fs.readFileSync(at('dist/index.html'), 'utf8');
  const sw = fs.readFileSync(at('dist/sw.js'), 'utf8'), kept = JSON.parse(/FILES = (\{[^}]+\})/.exec(sw)[1]);
  for (const f of [...names.filter((n) => n !== 'sw.js'), 'index.html', 'style.css', 'manifest.json', 'node/fs.js', 'engine/stockfish-19-lite-single.js', 'engine/stockfish-19-lite-single.wasm']) assert.match(kept[f] || '', /^sha256-/, `${f} is kept for offline use`);
  assert.match(sw, /VERSION = '.{12}'/);
  for (const i of JSON.parse(fs.readFileSync(at('dist/manifest.json'), 'utf8')).icons) assert.ok(fs.existsSync(at(`dist/${i.src}`)), i.src);
  assert.match(page, /src="start\.js"/); assert.doesNotMatch(page, /(src|href)="\//);
});

test('every file function the server uses exists in the browser version', () => {
  const used = (name, code) => new Set([...code.matchAll(new RegExp(`\\b${name}\\.(\\w+)\\(`, 'g'))].map((m) => m[1]));
  const server = fs.readFileSync(at('server.js'), 'utf8');
  for (const f of used('fs', server)) assert.equal(typeof files[f], 'function', `fs.${f}`);
  for (const f of used('path', server)) assert.equal(typeof paths[f], 'function', `path.${f}`);
});

test('the browser files behave like real ones', () => {
  const p = paths.join('/app/data', 'a.json'); assert.equal(p, '/app/data/a.json');
  files.writeFileSync(`${p}.tmp`, 'one'); files.renameSync(`${p}.tmp`, p);
  assert.equal(files.readFileSync(p), 'one'); assert.deepEqual(files.readdirSync('/app/data'), ['a.json']);
  files.utimesSync(p, new Date(5), new Date(5)); assert.equal(files.statSync(p).mtimeMs, 5);
  files.rmSync(p); assert.equal(files.existsSync(p), false); assert.throws(() => files.readFileSync(p));
});

test('a tap leaves no hover look behind on a touch screen', () => {
  const css = fs.readFileSync(at('public/style.css'), 'utf8').replace(/@media \(hover: hover\) \{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  for (const [rule] of css.matchAll(/[^{}]*:hover[^{}]*\{/g)) assert.match(rule, /:focus-visible/, `${rule.trim()} belongs in @media (hover: hover)`);
});
