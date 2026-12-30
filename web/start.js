// Starts the website version: server.js runs in a worker, and the page's calls to it go there.
const note = (text, label, act) => {
  const box = document.createElement('div'), p = document.createElement('p'); box.id = 'webNote'; p.textContent = text; box.append(p);
  if (label) { const b = document.createElement('button'); b.className = 'go'; b.textContent = label; b.onclick = act; box.append(b); }
  document.getElementById('webNote')?.remove(); document.body.append(box);
};

// Two open tabs would overwrite each other's games, so the newest one takes over.
if (navigator.locks) await new Promise((mine) => {
  navigator.locks.request('blunder-lagoon', { steal: true }, () => { mine(); return new Promise(() => {}); }).catch(() => {
    taken = true; worker?.terminate(); for (const e of engines.values()) e.terminate(); events?.dispatchEvent(new Event('taken'));
    note('Blunder Lagoon is open in another tab.', 'Use it here', () => location.reload());
  });
});

var worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), events = null, taken = false, count = 0, engines = new Map();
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

// Installed on Android, Chrome can count the status bar in 100dvh after a reload, which pushes the bottom of the page
// off the screen. A height in percent is right, so the page is measured with that.
if (/Android/.test(navigator.userAgent) && matchMedia('(display-mode: standalone)').matches) {
  const probe = document.createElement('div'), measure = () => { if (probe.offsetHeight) document.documentElement.style.setProperty('--high', probe.offsetHeight + 'px'); };
  probe.style.cssText = 'position: absolute; top: 0; width: 0; height: 100%; visibility: hidden; pointer-events: none'; document.body.append(probe);
  measure(); new ResizeObserver(measure).observe(probe);
}

const { settings, saved } = await first;
document.getElementById('saved').textContent = settings;
await import('./board.js');
if (!saved) note('This browser does not let the page save anything, so your games will be gone when you close it.', 'OK', () => document.getElementById('webNote').remove());
else if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.(); // asks to keep the games; Firefox would show a question

const screen = () => document.body.dataset.screen, dialog = () => document.querySelector('dialog[open]');

// ---------- works offline, and updates itself ----------
// A new version takes over right after opening the app, or while it is out of sight, but never
// where a reload would lose something: in a lesson, a practice round, a review or an import.
if (navigator.serviceWorker) try {
  const sw = navigator.serviceWorker, had = !!sw.controller; let touched = false;
  addEventListener('pointerdown', () => { touched = true; }, { once: true, capture: true });
  const reg = await sw.register(new URL('./sw.js', import.meta.url), { updateViaCache: 'none' });
  const calm = () => !dialog() && !['lesson', 'drill', 'games'].includes(screen()) && document.getElementById('main').dataset.mode === 'play';
  const swap = () => { if (reg.waiting && sw.controller && !taken && (document.hidden || !touched) && calm()) reg.waiting.postMessage('use'); };
  const watch = () => reg.installing?.addEventListener('statechange', swap);
  sw.addEventListener('controllerchange', () => { if (had && !taken) location.reload(); });
  reg.addEventListener('updatefound', watch); watch(); swap();
  document.addEventListener('visibilitychange', () => { if (document.hidden) swap(); else reg.update().catch(() => {}); });
} catch (e) { console.error(e); } // then it only works online

// ---------- the phone's back button, when installed: one step back instead of closing the app ----------
if (matchMedia('(display-mode: standalone)').matches) {
  const guard = () => { if (history.state !== 'in') history.pushState('in', ''); };
  addEventListener('click', (e) => { if (e.isTrusted) guard(); }); // browsers only count steps that follow a touch
  addEventListener('popstate', () => {
    const back = document.getElementById('titleBack');
    if (dialog()) dialog().close(); else if (screen() !== 'bots' && !back.hidden) back.click(); else if (screen() !== 'bots') document.querySelector('#rail [data-go=bots]').click(); else history.back();
  });
}
