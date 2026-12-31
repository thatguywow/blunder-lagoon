// What the player chose: kept by the chess server, so it is the same after a refresh and in every browser.
import { SETS, THEMES, artDefs, grain, pieceArt as drawPiece, pieceFile } from './pieces.js';
import { $ } from './basics.js';

export const pieceArt = (p, set = prefs.pieces, attrs = '') => drawPiece(p, set, attrs);
const pictures = new Map(); // of the pieces on small boards, made when a set is used for the first time
export function pieceUrl(p) {
  const key = prefs.pieces + p;
  if (!pictures.has(key)) { const im = new Image(); im.src = URL.createObjectURL(new Blob([pieceFile(p, prefs.pieces)], { type: 'image/svg+xml' })); pictures.set(key, im); }
  return pictures.get(key).src;
}
export const prefs = { theme: 'lagoon', pieces: 'lagoon', coords: true, evalbar: true, legal: true, sound: true, autoqueen: false, grades: true, premove: true, voice: false, chat: true, threats: false, suggest: false, engine: false, speed: 'normal', playon: true, faults: 'all', name: 'You', icon: 'n', accounts: [], handles: [], look: 0, openings: 'all' };
export const opt = { bot: 'mabel', colour: 'w', time: null, start: 'standard', fen: '' }; // for the next game
export const progress = {}; // opening lessons: { 'italian learn': { seen: [line numbers], mem: [] } }
export const kept = { prefs, opt, lessons: progress }, stored = { prefs: {}, opt: {}, lessons: {} };
function take(part, from) { // from the server or this browser; what was learned in either place counts
  for (const [k, v] of Object.entries(from || {})) kept[part][k] = part === 'lessons' && progress[k] ? { seen: [...new Set([...progress[k].seen, ...v.seen])], mem: [...new Set([...progress[k].mem, ...v.mem])] } : v;
}
export function keep() { // sends only what changed here, so two open pages do not undo each other's choices
  const news = {};
  for (const part in kept) for (const [k, v] of Object.entries(kept[part])) { const j = JSON.stringify(v); if (stored[part][k] !== j) { stored[part][k] = j; (news[part] ??= {})[k] = v; } }
  if (!Object.keys(news).length) return;
  try { localStorage.setItem('chess-prefs', JSON.stringify(prefs)); localStorage.setItem('chess-options', JSON.stringify(opt)); localStorage.setItem('chess-lessons', JSON.stringify(progress)); } catch { /* the server has them */ }
  fetch('/api/player/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(news), keepalive: true }).then((r) => { if (!r.ok) throw r; }).catch(() => { for (const part in news) for (const k in news[part]) delete stored[part][k]; }); // sent again with the next change
}
for (const [part, name] of [['prefs', 'chess-prefs'], ['opt', 'chess-options'], ['lessons', 'chess-lessons']]) try { take(part, JSON.parse(localStorage.getItem(name))); } catch { /* nothing usable */ }
{ const saved = JSON.parse($('saved').textContent); for (const part in kept) { take(part, saved[part]); for (const k in saved[part]) stored[part][k] = JSON.stringify(saved[part][k]); } }
if (prefs.look < 2) { prefs.theme = prefs.pieces = 'lagoon'; prefs.look = 2; } // the look the player chose as the new standard
if (!THEMES[prefs.theme]) prefs.theme = 'lagoon'; if (!SETS[prefs.pieces]) prefs.pieces = 'lagoon';
keep();
document.querySelector('.defs defs').innerHTML = artDefs();
document.head.append(Object.assign(document.createElement('style'), { textContent: Object.entries(THEMES).map(([k, [, light, dark, hi]]) => `[data-theme=${k}]{--light:${light};--dark:${dark};--hi:${hi}}`).join('')
  + `.board[data-theme=workshop] #squares::after{content:"";position:absolute;inset:0;pointer-events:none;background:url("data:image/svg+xml,${encodeURIComponent(grain())}") 0 0/100% 100%}` }));
