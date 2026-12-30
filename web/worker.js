// Runs server.js, unchanged, inside the browser. tools/build-web.js points its Node imports to web/node.
import fs, { openStorage } from './node/fs.js';
import { request } from './node/http.js';
import { heard } from './node/child_process.js';

const interval = setInterval;
self.setInterval = (...a) => { interval(...a); return { unref() {} }; };
self.process = { env: { STOCKFISH: 'browser' }, argv: [], exit: () => postMessage({ failed: 'The chess engine could not start in this browser.' }) };
const plain = fetch; // browsers do not let a page choose its user-agent
self.fetch = (url, { headers: { 'user-agent': _, ...headers } = {}, ...more } = {}) => plain(url, { ...more, headers });

let hangUp = null;
const jobs = {
  events() { hangUp = request({ url: '/api/events', method: 'GET' }, { write: (s) => postMessage({ event: s }) }); },
  call({ id, url, body }) { request({ url, body }, { end: (code, text) => postMessage({ id, code, text }) }); },
  leave() { hangUp?.(); hangUp = null; },
};
const early = []; let ready = false;
onmessage = ({ data }) => { if (data.engine) heard(data); else if (ready) jobs[data.do](data); else early.push(data); };

const saved = await openStorage();
fs.writeFileSync('/app/public/index.html', '{"saved":0}'); // server.js fills in the settings, as it does in the real page
await import('./server.js');
ready = true;
request({ url: '/', method: 'GET' }, { end: (_, settings) => postMessage({ settings, saved }) });
for (const d of early) jobs[d.do](d);
