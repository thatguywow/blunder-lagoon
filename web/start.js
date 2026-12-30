// Starts the website version: server.js runs in a worker, and the page's calls to it go there.
const note = (text, label, act) => {
  const box = document.createElement('div'), p = document.createElement('p'); box.id = 'webNote'; p.textContent = text; box.append(p);
  if (label) { const b = document.createElement('button'); b.className = 'go'; b.textContent = label; b.onclick = act; box.append(b); }
  document.getElementById('webNote')?.remove(); document.body.append(box);
};

// Two open tabs would overwrite each other's games, so the newest one takes over.
if (navigator.locks) await new Promise((mine) => {
  navigator.locks.request('blunder-lagoon', { steal: true }, () => { mine(); return new Promise(() => {}); }).catch(() => {
    worker?.terminate(); for (const e of engines.values()) e.terminate(); events?.dispatchEvent(new Event('taken'));
    note('Blunder Lagoon is open in another tab.', 'Use it here', () => location.reload());
  });
});

var worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), events = null, count = 0, engines = new Map();
function engine({ engine: id, start, stop, line }) {
  if (stop) { engines.get(id)?.terminate(); engines.delete(id); return; }
  if (!start) { engines.get(id)?.postMessage(line); return; }
  const e = new Worker(new URL('./engine/stockfish-19-lite-single.js', import.meta.url)); engines.set(id, e);
  e.onmessage = ({ data }) => worker.postMessage({ engine: id, line: data });
  e.onerror = (x) => { x.preventDefault(); worker.postMessage({ engine: id, broke: x.message || '' }); };
}
const waiting = new Map();
const first = new Promise((ok) => {
  worker.onmessage = ({ data }) => {
    if (data.engine) return engine(data);
    if (data.settings) return ok(data);
    if (data.failed) return note(data.failed, 'Try again', () => location.reload());
    if (data.id) { waiting.get(data.id)?.(new Response(data.text, { status: data.code, headers: { 'content-type': 'application/json' } })); return waiting.delete(data.id); }
    const name = /^event: (\w+)$/m.exec(data.event)?.[1] || 'message', text = /^data: (.*)$/m.exec(data.event)?.[1];
    events?.dispatchEvent(new MessageEvent(name, { data: text }));
  };
  worker.onerror = (e) => { console.error(e.message); note('Blunder Lagoon could not start. It needs an up-to-date browser.', 'Try again', () => location.reload()); };
});

const plain = window.fetch.bind(window);
window.fetch = (url, options = {}) => (String(url).startsWith('/api/') ? new Promise((ok) => { waiting.set(++count, ok); worker.postMessage({ do: 'call', id: count, url, body: options.body }); }) : plain(url, options));
window.EventSource = class extends EventTarget {
  constructor() { super(); events = this; worker.postMessage({ do: 'events' }); this.addEventListener('message', (e) => this.onmessage?.(e)); }
};
addEventListener('pagehide', () => worker.postMessage({ do: 'leave' }));
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

const { settings, saved } = await first;
document.getElementById('saved').textContent = settings;
await import('./board.js');
if (!saved) note('This browser does not let the page save anything, so your games will be gone when you close it.', 'OK', () => document.getElementById('webNote').remove());
else if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.(); // asks to keep the games; Firefox would show a question
