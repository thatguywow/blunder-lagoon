// Builds the website version into dist/: plain files that run on any static host, such as GitHub Pages.
// The app's own code is used as it is; only the imports of Node's modules are pointed to web/node.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'dist');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error(`Not found: ${a}`); return s.replace(a, () => b); };
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
for (const d of ['node', 'engine']) fs.cpSync(path.join(ROOT, 'web', d), path.join(OUT, d), { recursive: true });
for (const f of fs.readdirSync(ROOT).filter((x) => x.endsWith('.js'))) write(f, read(f).replace(/ from 'node:(\w+)'/g, " from './node/$1.js'"));
for (const f of fs.readdirSync(path.join(ROOT, 'public'))) write(f, read(`public/${f}`));
for (const f of ['worker.js', 'start.js']) write(f, read(`web/${f}`));
write('style.css', read('public/style.css') + read('web/web.css'));
write('index.html', swap(read('public/index.html'), 'src="board.js"', 'src="start.js"'));
write('.nojekyll', '');
console.log('Built dist/.');
