// Practice on the player's own mistakes: the list, and a round of positions.
import { COACH } from './bots.js';
import { Chess, uci } from './chess.js';
import { portrait } from './faces.js';
import { ICON } from './icons.js';
import { $, ARROW, CLASS, el, icon } from './basics.js';
import { keep, pieceArt, prefs } from './settings.js';
import { D, FILES, G, S, at, checks, drag, grid, playerOf, review, set, spots } from './state.js';
import { moveSound, sound } from './sound.js';
import { call, toast } from './actions.js';
import { numberedLine, speakable } from './coach.js';
import { go } from './controls.js';
import { sure } from './imports.js';
import { FILL, empty, openGame } from './menus.js';
import { endDrag } from './pointer.js';
import { draw, open } from './screens.js';

const FAULTS = { hanging: 'Pieces left open', tactic: 'Allowed tactics', mated: 'Allowed checkmates', capture: 'Missed captures', fork: 'Missed forks', matemiss: 'Missed checkmates', missed: 'Missed chances', position: 'Positional mistakes' };
 const wide = { todo: false, done: false };
const isKind = (x, k) => k === 'all' || x.kind === k || (k === 'opening' && x.phase === 'opening');
const shownSpots = (part) => spots[part].filter((x) => isKind(x, prefs.faults));
const spotNo = (x) => { const f = x.fen.split(' '); return `Move ${f[5]}, ${f[1] === 'w' ? 'White' : 'Black'} to play`; };
export function drawPractice(body) {
  const all = [...spots.todo, ...spots.done], kinds = Object.keys(FAULTS).map((k) => [k, FAULTS[k], spots.todo.filter((x) => x.kind === k).length, all.some((x) => x.kind === k)]).filter((k) => k[3]).sort((a, b) => b[2] - a[2]);
  if (!all.some((x) => isKind(x, prefs.faults))) prefs.faults = 'all';
  const status = checks ? [el(`<div class="checking" role="status" style="--done:${checks.done / Math.max(1, checks.total)}"><p>Checking your games: ${checks.done} of ${checks.total}. New positions appear here by themselves.</p><b></b></div>`)] : [];
  const older = !checks && spots.left ? [el(`<div class="older"><span>Your ${spots.games} newest games are included, ${spots.left} older ${spots.left === 1 ? 'one is' : 'ones are'} not.</span><button class="link">Include older games</button></div>`)] : [];
  if (older[0]) older[0].lastChild.onclick = async () => { await call('older'); FILL.practice(); };
  const todo = shownSpots('todo'), done = shownSpots('done'), start = $('drillGo');
  start.parentElement.hidden = !todo.length && !done.length;
  start.textContent = todo.length ? 'Start' : 'Repeat completed'; start.onclick = () => startDrill(todo.length ? todo : done);
  if (!all.length) return body.replaceChildren(...status, ...(checks ? [] : [empty('practice', spots.games ? 'No mistakes to practise right now. Play or import more games and new positions appear here.' : 'Finish or import a game. Its mistakes appear here by themselves, so you can find the better move.', 'Play a game', () => open('bots'))]), ...older);
  const opening = all.filter((x) => x.phase === 'opening'), chips = [['all', 'All', spots.todo.length], ...kinds, ...(opening.length && opening.length < all.length ? [['opening', 'In the opening', spots.todo.filter((x) => x.phase === 'opening').length]] : [])];
  const filter = el('<div class="filter" role="group" aria-label="Kind of mistake"></div>');
  if (chips.length > 2) filter.append(...chips.map(([k, words, n]) => { const b = el(`<button class="${prefs.faults === k ? 'on' : ''}" aria-pressed="${prefs.faults === k}">${words} <small>${n}</small></button>`); b.onclick = () => { prefs.faults = k; keep(); drawPractice(body); }; return b; }));
  const top = kinds[0], second = kinds[1]?.[2] || 0, most = top && top[2] > 1 && top[2] > second ? el(`<p class="lead">Most common: <b>${top[1].toLowerCase()}</b>, ${top[2]} of ${spots.todo.length}.</p>`) : '';
  const section = (part, name, list, none) => {
    const sec = el(`<section class="spots ${part}"><div class="listhead"><h3>${name} <small>${list.length}</small></h3></div></section>`);
    if (list.length) { const b = el(`<button class="link bad">${ICON.trash}Delete all</button>`); b.onclick = () => dropSpots(list, name.toLowerCase(), true); sec.firstChild.append(b); }
    if (!list.length) { sec.append(el(`<p class="none">${none}</p>`)); return sec; }
    const grid2 = el('<div class="boards"></div>'), most2 = wide[part] ? list.length : 24;
    grid2.append(...list.slice(0, most2).map((x) => {
      const c = el(`<div class="spot"><button class="pickspot">${mini(x.fen, x.you === 'b', x.last)}<div>${icon(x.cls)}${CLASS[x.cls][4]}</div><small>${spotNo(x)}<br>${part === 'done' ? `Solved ${[x.solved.helped && 'with a clue', x.solved.tries > 1 && `in ${x.solved.tries} tries`].filter(Boolean).join(', ') || 'at once'}` : 'against '}</small></button><button class="bare binspot" title="Delete this position" aria-label="Delete this position">${ICON.trash}</button></div>`);
      if (part === 'todo') c.querySelector('small').append(playerOf(x).name);
      c.firstChild.onclick = () => startDrill([x]); c.lastChild.onclick = () => dropSpots([x], name.toLowerCase(), false, c); return c;
    }));
    sec.append(grid2);
    if (list.length > most2) { const b = el(`<button class="btn wide">Show all ${list.length}</button>`); b.onclick = () => { wide[part] = true; drawPractice(body); }; sec.append(b); }
    return sec;
  };
  body.replaceChildren(...status, most, filter, section('todo', 'Outstanding', todo, prefs.faults === 'all' ? 'All done. New mistakes from your games appear here.' : 'None of this kind left.'), ...(spots.done.length ? [section('done', 'Completed', done, 'None of this kind yet.')] : []), ...older);
}
async function dropSpots(list, name, many, card) {
  const n = list.length, one = n === 1 ? 'position' : 'positions';
  if (many && !await sure(`Delete ${n === 1 ? 'this' : `all ${n}`} ${name} ${one}?`, `${prefs.faults === 'all' ? '' : `This is only the kind you are looking at. `}They will not be offered again. Your games stay, and you can undo this right after.`)) return;
  const keys = list.map((x) => x.key); card?.classList.add('gone');
  if (!await call('drop', { keys })) return FILL.practice();
  await FILL.practice(); toast(n === 1 ? 'Position deleted.' : `${n} positions deleted.`, false, async () => { await call('restore', { keys }); FILL.practice(); });
}

// ---------- practice: a round of positions ----------
// D: { list, i, x (the spot), info, moves (tried and answered from there), stage, clue, tries, helped, note, answer, marks, busy }
// stage: load, think, check (a move is judged), wrong, right (more to come), done, shown (given away), end.
const ROUND = 10;
let drillTimer = 0;
function startDrill(list, back = 'practice') {
  if (!list.length) return;
  if (G?.clock && !G.result && G.moves.length > 1) toast('Your game clock keeps running while you practise.');
  set({ D: { all: list, list: list.slice(0, ROUND), i: 0, back, was: { review, at }, results: [] } });
  set({ at: null, review: null, retry: null, premoves: [], sent: null, show: null, sel: null, promoAsk: null, arrows: [], marks: [], flipped: false });
  drillLoad();
}
export async function drillGame() { // the positions of the game under review
  const r = await call('practice'); if (!r) return; set({ spots: r });
  const mine2 = (l) => l.filter((x) => x.id === S.id), list = mine2(r.todo).length ? mine2(r.todo) : mine2(r.done);
  if (list.length) startDrill(list.sort((a, b) => a.ply - b.ply), 'game'); else toast('You deleted the positions of this game from Practise. You can still use Retry on a move.');
}
export function endDrill() { if (!D) return; clearTimeout(drillTimer); const { was } = D; set({ D: null }); set({ S: G }); set({ sel: null, show: null, arrows: [], marks: [], flipped: false, promoAsk: null }); if (drag) endDrag(); set({ review: was.review }); set({ at: was.at !== null && was.at < G.fens.length - 1 ? was.at : null }); }
export function leaveDrill() { const to = D.back; if (to === 'game') { endDrill(); set({ screen: 'game', drawnPly: null }); draw(); } else open('practice'); }
async function drillLoad() {
  const mine2 = D, x = D.list[D.i]; clearTimeout(drillTimer);
  Object.assign(D, { x, info: null, moves: [], stage: 'load', clue: 0, tries: 0, helped: false, shown: false, note: null, answer: null, first: null });
  const info = await call('spot', { id: x.id, ply: x.ply }); if (D !== mine2) return;
  if (!info) { D.list.splice(D.i, 1); if (D.i < D.list.length) return drillLoad(); return D.results.length ? drillEnd() : leaveDrill(); }
  D.info = info; D.clues = info.clues; D.best = info.best;
  set({ screen: 'drill', hop: true }); drillPlace(!!info.before); draw(); set({ hop: false });
  document.querySelector('[data-name=drill] .flow').scrollTop = 0;
  // The opponent's last move is played on the board, so it is clear what just happened.
  if (info.before) drillTimer = setTimeout(() => { D.stage = 'think'; drillPlace(); moveSound(S.moves.at(-1).san); draw(); }, 520); else { D.stage = 'think'; drillPlace(); draw(); }
}
function drillPlace(early) { // the position in the shape the board expects; early: before the opponent's last move
  const { info, x } = D, g = new Chess(info.before ? info.before.fen : info.fen), fens = [g.fen()], list = [], grades = [];
  if (!early) for (const m of [...(info.before ? [info.before.uci] : []), ...D.moves]) { const k = g.parse(m); list.push({ san: g.san(k), uci: m, by: (g.turn ? 'b' : 'w') === info.you ? 'you' : 'rival' }); g.make(k); fens.push(g.fen()); grades.push(null); }
  const mineAt = list.findLastIndex((m) => m.by === 'you'); if (D.note && mineAt >= 0) grades[mineAt] = { cls: D.note.best ? 'best' : D.note.cls };
  const turn = g.turn ? 'b' : 'w', on = D.stage === 'think' && turn === info.you;
  set({ S: { id: 'drill', pos: 0, you: info.you, bot: x.bot, guest: x.guest, lesson: null, turn: on || g.inCheck() ? turn : 'none', fens, moves: list, grades, evals: [], threats: [], best: null, result: null, summary: null, opening: '', check: g.inCheck(), clock: null, legal: on ? g.moves().map(uci) : [] } });
}
export async function drillMove(m) {
  const mine2 = D, before = [...D.moves]; if (D.stage !== 'think') return;
  Object.assign(D, { stage: 'check', note: null, moves: [...before, m] }); set({ sel: null }); drillPlace(); moveSound(S.moves.at(-1).san); draw();
  const r = await call('try', { id: D.x.id, ply: D.x.ply, moves: before, move: m }); if (D !== mine2) return;
  if (!r) { D.moves = before; D.stage = 'think'; drillPlace(); return draw(); }
  D.note = r; if (!before.length) D.tries++;
  if (!r.ok) { D.stage = 'wrong'; sound('bad'); drillPlace(); return draw(); }
  if (!before.length) D.first = r;
  D.stage = 'right'; sound('check'); drillPlace(); draw();
  // When the point only shows later, the line goes on: at most three moves of the player's own.
  const next = prefs.playon && before.length < 4 ? await call('answer', { id: D.x.id, ply: D.x.ply, moves: D.moves }) : null; if (D !== mine2) return;
  if (!next?.on) return drillDone();
  drillTimer = setTimeout(() => {
    D.answer = { san: next.san, after: r }; D.moves = [...D.moves, next.uci]; D.clues = next.clues; D.best = next.best; D.clue = 0; D.note = null; D.stage = 'think';
    drillPlace(); moveSound(S.moves.at(-1).san); draw();
  }, 1100);
}
function drillDone() {
  const { x } = D; D.stage = 'done'; D.results.push({ x, ok: !D.shown, helped: D.helped, tries: D.tries });
  if (!D.shown) call('solved', { id: x.id, ply: x.ply, tries: D.tries, helped: D.helped });
  sound('castle'); drillPlace(); draw();
}
function drillRetry() { if (D.stage !== 'wrong') return; D.moves = D.moves.slice(0, -1); D.note = null; D.stage = 'think'; drillPlace(); draw(); }
export function drillHint() { if (D.stage !== 'think') return; D.helped = true; if (D.clue < 2) { D.clue++; return draw(); } drillShow(); }
function drillShow() { // gives the move away; the position stays outstanding unless the first move was found
  if (!['think', 'wrong'].includes(D.stage)) return;
  if (D.stage === 'wrong') D.moves = D.moves.slice(0, -1);
  if (D.moves.length) D.helped = true; else D.shown = true;
  D.moves = [...D.moves, D.best.uci]; D.note = { san: D.best.san, best: true, cls: 'best', given: true };
  if (!D.shown) return drillDone();
  D.stage = 'shown'; D.results.push({ x: D.x, ok: false }); drillPlace(); moveSound(D.best.san); draw();
}
function drillNext() { if (D.stage === 'think' || D.stage === 'wrong') D.results.push({ x: D.x, skipped: true }); if (D.i + 1 >= D.list.length) return drillEnd(); D.i++; drillLoad(); }
async function drillEnd() {
  const mine2 = D; D.stage = 'end'; draw(); if (D.back !== 'practice') return;
  const r = await call('practice'); if (D !== mine2 || !r) return; set({ spots: r }); D.rest = shownSpots('todo'); draw();
}
export const drillOn = () => ({ wrong: drillRetry, done: drillNext, shown: drillNext, end: () => leaveDrill() }[D.stage]?.());
export const drillMarks = () => (D.stage === 'think' && D.clue > 1 && !drag?.moving ? [D.clues.sq] : []);
export const drillArrows = () => (D.stage === 'wrong' && D.note?.reply ? [[D.note.reply.uci.slice(0, 2), D.note.reply.uci.slice(2, 4), ARROW.threat, .85]] : []);
function drillWords() { // { head, text, mood }
  const { stage, note, info, x } = D, them = playerOf(x).name, side = info?.you === 'w' ? 'White' : 'Black', later = D.moves.length > 1;
  if (stage === 'end') {
    const ok = D.results.filter((r) => r.ok), clean = ok.filter((r) => r.tries === 1 && !r.helped).length, open2 = D.results.length - ok.length;
    return { head: open2 ? 'Round finished' : 'All solved!', mood: open2 ? 'happy' : 'joy', text: [`You solved ${ok.length} of ${D.results.length}${clean ? `, ${clean === ok.length ? (clean === 1 ? 'at the first try' : 'all at the first try') : `${clean} at the first try`}` : ''}.`, open2 ? `${open2 === 1 ? 'One stays' : `${open2} stay`} outstanding, so you can try again later.` : ''] };
  }
  if (stage === 'load') return { head: `${side} to play`, text: ['Watch the last move.'] };
  if (stage === 'think') {
    const t = D.clue ? [] : D.answer && later ? [`Right. ${info.you === 'w' ? 'Black' : 'White'} answers ${D.answer.san}. What now?`] : ['Something better was possible here than what you played. Find it.'];
    if (D.clue) t.push(D.clues.idea); if (D.clue > 1) t.push(D.clues.piece);
    return { head: later ? 'It goes on' : `${side} to play`, text: t, last: D.clue > 0 };
  }
  if (stage === 'check') return { head: 'Let me see', text: [`${S.moves.at(-1).san}.`] };
  if (stage === 'wrong') return { head: `${note.san} is not it`, mood: 'worried', cls: note.cls, text: [`${!later && D.moves[0] === info.played.uci ? 'That is the move from the game. ' : ''}${note.text}`, note.reply && !note.text.includes(note.reply.san) ? `The strongest answer is ${note.reply.san}.` : ''] };
  if (stage === 'right') return { head: `${note.san} ${note.best ? 'is the best move' : 'works'}`, mood: 'joy', cls: note.best ? 'best' : note.cls, text: [note.text] };
  const first = D.first || note, game = first.san === info.played.san ? '' : `In the game you played ${info.played.san}. ${info.played.text.replace(/^There was something stronger.*/, '')}`.trim();
  if (stage === 'shown') return { head: `The move is ${info.best.san}`, text: [info.tip.replace(/^(Better was|Also strong was) \S+ ?/, ''), game, 'It stays outstanding for next time.'] };
  const last = note?.given ? `The last move was ${note.san}.` : later ? `${note.san}: ${note.text.replace(/^It /, 'it ')}` : note.text;
  return { head: later ? 'Line complete' : `${note.san} ${note.best ? 'is the best move' : 'works'}`, mood: 'joy', cls: later ? null : note.best ? 'best' : note.cls, text: [last, !later && !note.best ? `Even stronger was ${info.best.san}.` : '', game] };
}
export function drawDrill() {
  const { stage, x, info } = D, w = drillWords(), n = D.list.length, box = $('drillFace');
  if (!box.firstChild) box.innerHTML = portrait(COACH); box.firstChild.dataset.mood = w.mood || 'happy';
  const key = JSON.stringify([stage, D.i, D.clue, w, n, D.rest?.length]); if ($('drillSay').dataset.key === key) return; $('drillSay').dataset.key = key;
  $('drillCount').textContent = stage === 'end' ? `${n} of ${n}` : `${D.i + 1} of ${n}`;
  $('drillBar').innerHTML = D.list.map((_, i) => { const r = D.results[i]; return `<b class="${r ? (r.ok ? (r.helped || r.tries > 1 ? 'ok2' : 'ok') : 'open') : i === D.i && stage !== 'end' ? 'now' : ''}"></b>`; }).join('');
  const say2 = $('drillSay'), text = w.text.filter(Boolean); say2.replaceChildren(el(`<h2>${w.cls ? icon(w.cls) : ''}<span></span></h2>`), ...text.map((t, i) => { const p = document.createElement('p'); p.textContent = t; if (w.last && i === text.length - 1) p.className = 'now'; return p; })); say2.querySelector('span').textContent = w.head;
  if (stage !== 'check') { say2.style.animation = 'none'; void say2.offsetWidth; say2.style.animation = ''; box.firstChild.toggleAttribute('data-talking', true); clearTimeout(D.mouth); D.mouth = setTimeout(() => box.firstChild?.removeAttribute('data-talking'), Math.min(1800, 300 + text.join('').length * 14)); if (prefs.voice && window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(speakable([w.head, ...text].join('. ').replace(/\.\./g, '.')))); } }
  const btn = (words, fn, cls = 'btn', i = '') => { const b = el(`<button class="${cls}">${i && ICON[i]}<span></span></button>`); b.lastChild.textContent = words; b.onclick = fn; return b; }, more = D.i + 1 < n;
  const skip = () => btn(more ? 'Skip' : 'Finish', drillNext), off = (b) => { b.disabled = true; return b; }, wait = [off(btn('Clue', drillHint, 'btn', 'bulb')), off(skip())];
  const next = [btn(more ? 'Next position' : 'Finish', drillNext, 'go', more ? 'next' : 'check')];
  $('drillBtns').replaceChildren(...({
    load: wait, check: wait, right: wait,
    think: [btn(['Clue', 'Another clue', 'Show the move'][D.clue], drillHint, 'btn', 'bulb'), skip()],
    wrong: [btn('Try again', drillRetry, 'go', 'again'), btn('Show the move', drillShow)],
    end: D.back === 'game' ? [btn('Back to the review', leaveDrill, 'go')] : [...(D.rest?.length ? [btn(`Practise ${Math.min(ROUND, D.rest.length)} more`, () => startDrill(D.rest), 'go')] : []), btn('Back to the list', leaveDrill, D.rest?.length ? 'btn' : 'go')],
  }[stage] || next));
  $('drillBtns').classList.toggle('stack', $('drillBtns').children.length === 1);
  const line = stage === 'done' || stage === 'shown' ? el('<p class="sheet"></p>') : null; if (line) line.textContent = `Best line: ${numberedLine(info.fen, info.best.line.slice(0, 7))}`;
  const facts2 = stage === 'end' ? null : el('<p class="lead"></p>'); if (facts2) facts2.textContent = `Your game against ${playerOf(x).name}, move ${x.fen.split(' ')[5]}.${line ? ` Kind of mistake: ${FAULTS[x.kind].toLowerCase()}.` : ''}`;
  const link = line && D.back !== 'game' ? btn('See it in the game', () => openGame(x.id, () => { set({ overFor: '', review: 'walk' }); go(x.ply + 1); }), 'link') : null;
  $('drillMore').replaceChildren(...[facts2, line, link].filter(Boolean)); $('drillMore').hidden = stage === 'end';
}
export function mini(fen, black, last) { // a small still board
  const spot = (sq) => { const f = FILES.indexOf(sq[0]), r = sq[1] - 1; return black ? [7 - f, r] : [f, 7 - r]; };
  const dark = Array.from({ length: 32 }, (_, i) => { const y = i >> 2, x = (i % 4) * 2 + 1 - (y % 2); return `M${x} ${y}h1v1h-1z`; }).join('');
  return `<svg class="mini" data-theme="${prefs.theme}" viewBox="0 0 8 8" aria-hidden="true"><path fill="var(--light)" d="M0 0h8v8H0z"/><path fill="var(--dark)" d="${dark}"/>${last ? [last.slice(0, 2), last.slice(2, 4)].map((q) => { const [x, y] = spot(q); return `<rect x="${x}" y="${y}" width="1" height="1" fill="rgb(var(--hi))" opacity=".5"/>`; }).join('') : ''}${[...grid(fen)].map(([q, p]) => { const [x, y] = spot(q); return pieceArt(p, prefs.pieces, `x="${x}" y="${y}" width="1" height="1"`); }).join('')}</svg>`;
}
