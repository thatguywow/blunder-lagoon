// The game review: walking through a game, trying again, the table and the graph.
import { portrait } from './faces.js';
import { $, CLASS, FAULTY, cap, icon, pct, weak } from './basics.js';
import { prefs } from './settings.js';
import { S, ply, reached, retry, review, rival, screen, set, show } from './state.js';
import { sound } from './sound.js';
import { call } from './actions.js';
import { showBest } from './coach.js';
import { go } from './controls.js';
import { evalLabel, myFace } from './drawing.js';
import { draw } from './screens.js';

const wrongMoves = () => S.moves.map((m, i) => i).filter((i) => S.moves[i].by === 'you' && weak(S.grades[i]));
// Where the player left the review for its summary, to go on from there. Another game starts at the beginning.
let left = { id: '', ply: 0 };
export const leftAt = () => (left.id === S.id && left.ply > 0 && left.ply < S.moves.length ? left.ply : 0);
export function startWalk() { set({ review: 'walk' }); go(leftAt()); }
export const nextKey = () => S.summary?.key.find((x) => x >= reached());
export const toSummary = () => { left = { id: S.id, ply: reached() }; go(1e9); set({ review: 'summary' }); draw(); };
export function endReview() { set({ review: null, retry: null }); go(1e9); }
const tried = new Map(); // wrong tries per game and move, also after stopping in between
export async function practise(i) { // put the board back to before a mistake and let the player find better
  const g = S.grades[i], helped = !!show?.best || (!!g?.tip && !g.text.includes('Try ')); // the coach has named the better move
  if (!review) set({ review: 'walk' });
  go(i); draw();
  const r = await call('position', { ply: i });
  if (r?.legal && ply() === i) { set({ retry: { i, legal: r.legal, helped } }); draw(); }
}
export async function attempt(m) {
  const mine = retry; mine.move = m; mine.note = null; set({ sel: null }); sound('move'); draw();
  const r = await call('attempt', { ply: mine.i, move: m });
  if (retry !== mine) return;
  if (!r) { set({ retry: null }); draw(); return; }
  mine.note = r; sound(r.ok ? 'check' : 'bad'); draw();
  const key = `${S.id} ${mine.i}`, tries = (tried.get(key) || 0) + 1; tried.set(key, r.ok ? 0 : tries);
  if (r.ok && FAULTY.includes(S.grades[mine.i]?.cls)) call('solved', { id: S.id, ply: mine.i, tries, helped: mine.helped });
}
export function retryWords() {
  const { i, note, move } = retry, g = S.grades[i], rest = wrongMoves().find((x) => x > i);
  const leave = (words, main) => [words, () => go(i + 1), main]; // to the move this is about, where Retry was pressed
  if (!move) return { head: 'Find a better move', text: [show?.text || `You played ${S.moves[i].san} here. ${g?.text || ''}`], buttons: [['Show best', () => { set({ retry: null }); showBest(i); }], leave('Stop')] };
  if (!note) return { head: 'Checking your move', text: [] };
  if (note.ok) return { cls: note.best ? 'best' : note.cls, head: note.best ? `${note.san} is the best move` : `${note.san} works`, text: [note.best ? 'You found it.' : `Good enough. The engine liked ${g.best.san} a little more.`], buttons: rest === undefined ? [leave('Back to the game', true)] : [['Next mistake', () => practise(rest), true], leave('Back to the game')] };
  return { cls: note.cls, head: `${note.san} is not it`, text: [note.reply ? `The strongest answer would be ${note.reply}.` : ''], buttons: [['Try again', () => { retry.move = null; retry.note = null; draw(); }, true], ['Show best', () => { set({ retry: null }); showBest(i); }], leave('Stop')] };
}
export function drawReview() {
  $('main').dataset.mode = screen === 'game' && review ? review : 'play';
  if ($('coachFace').firstChild && $('main').dataset.mode !== $('main').dataset.was) { $('main').dataset.was = $('main').dataset.mode; $('flow').scrollTop = 0; }
  $('review').hidden = !review; $('table').hidden = review !== 'summary';
  if (!review) return;
  drawGraph();
  if (review !== 'summary' || !S.summary) { if (!S.summary) $('table').innerHTML = ''; return; }
  const { you, rival: them } = S.summary, num = (o, k) => o.count[k] || 0;
  // four columns, the same in every row: the word, your number, the icon, the other player's number
  const line = (words, a, b, mid = '', attrs = '') => `<tr ${attrs}><th scope="row">${words}</th><td>${a}</td><td class="mid" aria-hidden="true">${mid}</td><td>${b}</td></tr>`;
  const row = (k) => line(CLASS[k][4], num(you, k), num(them, k), icon(k), `class="kind" style="--kind:${CLASS[k][1]}"`);
  const phase = (k) => (you.phases[k] === null && them.phases[k] === null ? '' : line(cap(k), pct(you.phases[k]), pct(them.phases[k])));
  const text = (x) => x.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `<table><thead>${line(S.opening || '', `<span class="face">${myFace()}</span>${text(prefs.name)}`, `<span class="face">${portrait(rival())}</span>${rival().name}`)}</thead><tbody>${line('Accuracy', `<b class="${S.you}">${pct(you.accuracy)}</b>`, `<b class="${S.you === 'w' ? 'b' : 'w'}">${pct(them.accuracy)}</b>`, '', 'class="acc"')}</tbody><tbody>`
    + Object.keys(CLASS).filter((k) => k !== 'forced' || num(you, k) + num(them, k)).map(row).join('') + `</tbody><tbody><tr><th colspan="4" class="sub">Accuracy by phase</th></tr>${['opening', 'middlegame', 'endgame'].map(phase).join('')}</tbody></table>`;
  if ($('table').dataset.sum !== html.replace(/fc\d+/g, '')) { $('table').dataset.sum = html.replace(/fc\d+/g, ''); $('table').innerHTML = html; }
}
// White's winning chance after every move: white area is White's share, like the bar beside the board.
// Every move has its marker, in the colour of its rating. The ones that decided something are bigger and on top.
let GW = 360; const GH = 96;
const gx = (i) => (S.fens.length < 2 ? 0 : 6 + (i / (S.fens.length - 1)) * (GW - 12)), gy = (i) => { const e = S.evals[i]; return GH - ((e ? e.chance : 50) / 100) * GH; };
function drawGraph() {
  GW = Math.round($('graph').clientWidth) || GW; $('graph').setAttribute('viewBox', `0 0 ${GW} ${GH}`);
  const n = S.fens.length, line = S.fens.map((_, i) => `${gx(i).toFixed(1)},${gy(i).toFixed(1)}`).join(' '), step = (GW - 12) / Math.max(1, n - 1);
  const size = (c) => (FAULTY.includes(c) || c === 'brilliant' || c === 'great' ? 5 : c === 'inaccuracy' ? 4 : Math.max(2, Math.min(3.5, step * .5)));
  const dots = S.grades.map((g, i) => [g, i, g && size(g.cls)]).filter(([g]) => g).sort((a, b) => a[2] - b[2]).map(([g, i, r]) => `<circle cx="${gx(i + 1).toFixed(1)}" cy="${Math.min(GH - r - 1, Math.max(r + 1, gy(i + 1))).toFixed(1)}" r="${r}" fill="${CLASS[g.cls][1]}" stroke="#262522" stroke-width="${r > 3.5 ? 1.8 : 1}"/>`).join('');
  const x = gx(ply()), cursor = review === 'walk' ? `<line x1="${x}" x2="${x}" y1="0" y2="${GH}" stroke="#81b64c" stroke-width="2"/>` : '';
  $('graph').innerHTML = `<rect width="${GW}" height="${GH}" fill="#403d39"/><polygon points="0,${GH} 0,${gy(0).toFixed(1)} ${line} ${GW},${gy(n - 1).toFixed(1)} ${GW},${GH}" fill="#f1f0ee"/><line x1="0" x2="${GW}" y1="${GH / 2}" y2="${GH / 2}" stroke="#8b8782" stroke-width="1"/>${cursor}${dots}<line id="gcur" y1="0" y2="${GH}" stroke="#52b0dc" stroke-width="1.5" visibility="hidden"/>`;
}
new ResizeObserver(() => { if (S && review && screen === 'game' && Math.round($('graph').clientWidth) !== GW) drawGraph(); }).observe($('graph'));
const graphPly = (e) => { const r = $('graph').getBoundingClientRect(); return Math.round(Math.min(1, Math.max(0, ((e.clientX - r.left) / r.width * GW - 6) / (GW - 12))) * (S.fens.length - 1)); };
$('graph').addEventListener('pointermove', (e) => {
  if (!S) return;
  const i = graphPly(e), t = $('tip'), g = S.grades[i - 1], v = S.evals[i], c = $('gcur');
  c?.setAttribute('x1', gx(i)); c?.setAttribute('x2', gx(i)); c?.setAttribute('visibility', 'visible');
  t.innerHTML = `${g ? icon(g.cls) : ''}<span></span>`; t.lastChild.textContent = (i ? `${moveNo(i - 1)} ${S.moves[i - 1].san}${g ? `, ${CLASS[g.cls][4].toLowerCase()}` : ''}` : 'Start') + (v ? `, ${sideLabel(v)}` : '');
  t.hidden = false; t.style.left = Math.round(Math.max(0, Math.min(GW - t.offsetWidth, gx(i) - t.offsetWidth / 2))) + 'px'; // on a whole pixel, so that nothing is blurred
});
$('graph').addEventListener('pointerleave', () => { $('tip').hidden = true; $('gcur')?.setAttribute('visibility', 'hidden'); });
$('graph').addEventListener('click', (e) => { if (S) { set({ review: 'walk', retry: null }); go(graphPly(e)); } });
const moveNo = (i) => { const f = S.fens[i].split(' '); return f[5] + (f[1] === 'w' ? '.' : '...'); };
export const sideLabel = (e) => (Math.abs(e.chance - 50) < 4 && e.cp !== undefined ? 'level' : `${e.chance > 50 ? 'White' : 'Black'} ${e.won ? 'has mated' : e.mate !== undefined ? `mates in ${Math.abs(e.mate)}` : `better by ${evalLabel(e)}`}`);
