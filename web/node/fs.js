// The few file functions server.js uses, on top of the browser's own storage. Everything is held in
// memory, so reading is immediate; changes under /app/data and /app/games are also stored.
const DB = 'blunder-lagoon', dirs = new Map();
const cut = (p) => { const i = p.lastIndexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };
const dir = (d) => { if (!dirs.has(d)) dirs.set(d, new Map()); return dirs.get(d); };
const find = (p) => { const [d, f] = cut(p); return dirs.get(d)?.get(f); };
const must = (p) => find(p) || (() => { throw new Error(`No such file: ${p}`); })();
const lasting = (p) => /^\/app\/(data|games)\//.test(p);

let db = null;
function store(work) {
  if (!db) return;
  try { const t = db.transaction('files', 'readwrite'); work(t.objectStore('files')); t.onabort = () => console.error('Could not save.', t.error); } catch (e) { console.error(e); }
}
const put = (p, file) => { const [d, f] = cut(p); dir(d).set(f, file); if (lasting(p)) store((s) => s.put(file, p)); };
const drop = (p) => { const [d, f] = cut(p); dirs.get(d)?.delete(f); if (lasting(p)) store((s) => s.delete(p)); };

export async function openStorage() { // false when this browser does not let the page store anything
  try {
    db = await new Promise((ok, fail) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error);
    });
    await new Promise((ok, fail) => {
      const r = db.transaction('files').objectStore('files').openCursor();
      r.onsuccess = () => { const c = r.result; if (!c) return ok(); const [d, f] = cut(c.key); dir(d).set(f, c.value); c.continue(); }; r.onerror = () => fail(r.error);
    });
    return true;
  } catch (e) { console.error(e); db = null; return false; }
}

export default {
  mkdirSync: (d) => { dir(d); },
  existsSync: (p) => dirs.has(p) || !!find(p),
  readdirSync: (d) => [...(dirs.get(d)?.keys() || [])],
  statSync: (p) => ({ mtimeMs: must(p).at }),
  readFileSync: (p) => must(p).text,
  writeFileSync: (p, text) => put(p, { text: String(text), at: Date.now() }),
  renameSync: (a, b) => { put(b, must(a)); drop(a); },
  rmSync: drop,
  utimesSync: (p, _, at) => put(p, { ...must(p), at: +at }),
};
