// Builds the website version into dist/: plain files that run on any static host, such as GitHub Pages.
// The app's own code is used as it is; only the imports of Node's modules are pointed to web/node.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'dist');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error(`Not found: ${a}`); return s.replace(a, () => b); };
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
for (const d of ['node', 'engine', 'icons']) fs.cpSync(path.join(ROOT, 'web', d), path.join(OUT, d), { recursive: true });
for (const f of fs.readdirSync(ROOT).filter((x) => x.endsWith('.js'))) write(f, read(f).replace(/ from 'node:(\w+)'/g, " from './node/$1.js'"));
const page = fs.readdirSync(path.join(ROOT, 'public'));
for (const f of page) { if (fs.existsSync(path.join(OUT, f))) throw new Error(`Two files are called ${f}.`); write(f, read(`public/${f}`)); }
for (const f of ['worker.js', 'start.js', 'manifest.json']) write(f, read(`web/${f}`));
write('style.css', read('public/style.css') + read('web/web.css'));
// The page's modules are named up front, so the browser fetches them together instead of one after another.
const modules = [...page, 'bots.js', 'chess.js', 'commentary.js', 'lessons.js', 'lessons-black.js', 'lessons-find.js', 'lessons-more.js', 'lessons-rare.js', 'lessons-white.js', 'lessons-words.js', 'opening-lines.js', 'opening-weak.js', 'pgn.js', 'reasons.js', 'sight.js', 'sites.js'].filter((f) => f.endsWith('.js')).map((f) => `<link rel="modulepreload" href="${f}">\n`).join('');
write('index.html', swap(swap(read('public/index.html'), 'src="board.js"', 'src="start.js"'), '</head>', `${modules}<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" href="icons/apple-180.png">
<meta name="apple-mobile-web-app-title" content="Blunder Lagoon">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
</head>`));
// The offline copy: every file with its checksum, and a version that changes when any of them does.
const sha = (x) => createHash('sha256').update(x).digest('base64'), files = {};
for (const f of fs.readdirSync(OUT, { recursive: true }).map((x) => x.replaceAll('\\', '/')).sort()) if (fs.statSync(path.join(OUT, f)).isFile() && !f.endsWith('.txt')) files[f] = `sha256-${sha(fs.readFileSync(path.join(OUT, f)))}`;
write('sw.js', swap(read('web/sw.js'), "FILES = {}, VERSION = ''", `FILES = ${JSON.stringify(files, null, 1)}, VERSION = '${sha(JSON.stringify(files)).slice(0, 12)}'`));
write('.nojekyll', '');
console.log('Built dist/.');
