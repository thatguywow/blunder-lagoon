// Talking to the server, and making moves and premoves.
import { Chess } from './chess.js';
import { $ } from './basics.js';
import { prefs } from './settings.js';
import { D, L, S, at, myTurn, premoves, retry, set, shownGrid, targets } from './state.js';
import { moveSound, sound } from './sound.js';
import { drillMove } from './drill.js';
import { lessonMove } from './lesson.js';
import { attempt } from './recap.js';
import { draw } from './screens.js';

export async function call(name, data = {}, tell = toast) { // the reply, or null after telling what went wrong
  try {
    const res = await fetch('/api/player/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }), out = await res.json();
    if (res.ok) return out;
    tell(out.error);
  } catch { toast('The chess server is not running. Open “Play Chess” again.', true); }
  draw();
  return null;
}
let toastTimer = 0;
export function toast(text, stay, undo, label = 'Undo') { // undo: what its button does
  const t = $('toast'); clearTimeout(toastTimer);
  t.hidden = !text; t.textContent = text || '';
  if (undo) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { toast(''); undo(); }; t.append(b); } t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  if (text && !stay) toastTimer = setTimeout(() => { t.hidden = true; }, undo ? 9000 : 3800);
}
export const send = async (name, data) => !!(await call(name, data));
async function sendMove(m) {
  if (L) return lessonMove(m);
  if (D) return drillMove(m);
  const from2 = S.free && at !== null ? { ply: at } : {};
  if (from2.ply !== undefined) { apply2(from2.ply, m); return void (await send('move', { move: m, ...from2 })); }
  set({ sent: m }); set({ sel: null, show: null, hintStep: 0 }); draw();
  if (!await send('move', { move: m })) { set({ sent: null, premoves: [] }); draw(); }
}
function apply2(n, m) { // on an analysis board: the new move replaces what came after this position
  const g = new Chess(S.fens[n]), k = g.parse(m); if (!k) return;
  const san = g.san(k); g.make(k);
  set({ S: { ...S, fens: [...S.fens.slice(0, n + 1), g.fen()], moves: [...S.moves.slice(0, n), { san, uci: m, by: 'you' }], evals: S.evals.slice(0, n + 1), grades: S.grades.slice(0, n), check: g.inCheck() } });
  set({ at: null, sel: null, show: null, hintStep: 0 }); moveSound(san); draw();
}
export function runPremove() {
  if (!prefs.premove) set({ premoves: [] }); // switched off on another page
  if (!premoves.length || !myTurn()) return;
  const m = premoves.shift();
  const ok = S.legal.includes(m) ? m : S.legal.includes(m.slice(0, 4)) ? m.slice(0, 4) : null;
  if (ok) sendMove(ok); else { set({ premoves: [] }); sound('bad'); }
}
export function commit(a, b) {
  const g = shownGrid(), options = targets(a, g).filter((m) => m.slice(2, 4) === b);
  if (!options.length) return false;
  const pre = !retry && !S.free && (!myTurn() || premoves.length > 0), last = g.get(a).toLowerCase() === 'p' && (b[1] === '8' || b[1] === '1');
  const finish = (m) => { set({ sel: null }); if (pre) { premoves.push(m); sound('premove'); draw(); } else if (retry) attempt(m); else sendMove(m); };
  if (!last) finish(a + b);
  else if (prefs.autoqueen) finish(a + b + 'q');
  else { set({ promoAsk: { a, b, finish } }); set({ sel: null }); draw(); }
  return true;
}
export function clearPremoves() { if (!premoves.length) return false; set({ premoves: [], sel: null }); draw(); return true; }
