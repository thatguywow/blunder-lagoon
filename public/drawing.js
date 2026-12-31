// Draws the board, the pieces, the arrows, both players and their clocks.
import { portrait } from './faces.js';
import { $, ARROW, CLASS, NAME, VALUE, piecesEl, triedAs } from './basics.js';
import { SIGN } from './icons.js';
import { opt, pieceArt, prefs } from './settings.js';
import { D, FILES, L, S, arrows, clockAt, drag, flipped, grid, hop, hurried, isBlack, live, marks, mine, myTurn, ply, premoves, preview, promoAsk, rdrag, retry, review, rival, sel, sent, set, show, shown, shownGrid, targets, xy } from './state.js';
import { sound } from './sound.js';
import { drillArrows, drillMarks } from './drill.js';
import { lessonArrows, lessonMarks } from './lesson.js';
import { carry, hold } from './pointer.js';
import { say } from './talk.js';

export const squares = {};
for (let r = 8; r >= 1; r--) for (const f of FILES) {
  const b = document.createElement('button');
  b.className = 'sq' + ((f.charCodeAt(0) + r) % 2 ? '' : ' dark'); b.dataset.sq = f + r;
  squares[f + r] = b; $('squares').append(b);
}
const place = (el, sq) => { const [x, y] = xy(sq); el.style.transform = `translate(${x * 100}%, ${y * 100}%)`; };
// The move the coach and the badge are about: during a game the player's last one, in a review the one just shown, also at the very end.
export const graded = () => (review === 'summary' || preview() ? -1 : live() && !review ? S.moves.findLastIndex((m) => m.by === 'you') : ply() - 1);

export function drawBoard() {
  const g = shownGrid(), last = preview() ? null : retry?.move || (sent && live() ? sent : S.moves[ply() - 1]?.uci), dots = sel ? targets(sel, g) : [];
  const can = !preview() && !S.idle && (live() || S.free) && !S.result && (!(L || D) || myTurn());
  const inCheck = live() && !preview() ? S.check && !sent && (S.turn === 'w' ? 'K' : 'k') : null;
  const preSq = new Set(live() && !preview() ? premoves.flatMap((m) => [m.slice(0, 2), m.slice(2, 4)]) : []);
  const tint = new Map([...marks, ...(show?.marks || (D ? drillMarks() : lessonMarks())).map((s) => [s, ARROW.alt])]);
  for (const [sq, el] of Object.entries(squares)) {
    const [x, y] = xy(sq), p = g.get(sq), hit = dots.some((m) => m.slice(2, 4) === sq);
    el.style.left = x * 12.5 + '%'; el.style.top = y * 12.5 + '%';
    el.classList.toggle('last', !!last && (last.slice(0, 2) === sq || last.slice(2, 4) === sq));
    el.classList.toggle('sel', sel === sq);
    el.classList.toggle('pre', preSq.has(sq));
    el.classList.toggle('check', !!inCheck && p === inCheck);
    el.classList.toggle('dot', hit && prefs.legal); el.classList.toggle('ring', hit && !!p && prefs.legal);
    el.classList.toggle('over', drag?.over === sq); el.classList.toggle('grab', retry ? !!p && retry.legal.some((m) => m.startsWith(sq)) : can && mine(p));
    el.style.setProperty('--tint', tint.get(sq) || 'transparent');
    el.setAttribute('aria-label', sq + (p ? `, ${p < 'a' ? 'white' : 'black'} ${NAME[p.toLowerCase()]}` : '') + (hit ? ', can move here' : ''));
    el.innerHTML = prefs.coords ? (y === 7 ? `<span class="f">${sq[0]}</span>` : '') + (x === 0 ? `<span class="r">${sq[1]}</span>` : '') : '';
  }
  // Keep a piece's element when it moves, so it slides. Nearest match wins when two look alike.
  const next = new Map(), spare = []; let moved = 0;
  for (const [sq, o] of shown) if (g.get(sq) === o.p) next.set(sq, o); else spare.push([sq, o]);
  const gap = (a, b) => Math.hypot(a.charCodeAt(0) - b.charCodeAt(0), a[1] - b[1]);
  for (const [sq, p] of g) if (!next.has(sq)) {
    const same = hop ? null : spare.filter(([, o]) => o.p === p).sort((a, b) => (b[0] === last?.slice(0, 2)) - (a[0] === last?.slice(0, 2)) || gap(a[0], sq) - gap(b[0], sq))[0];
    let o;
    if (same) { o = same[1]; spare.splice(spare.indexOf(same), 1); moved++; }
    else { const el = document.createElement('div'); el.className = 'pc new'; el.innerHTML = pieceArt(p); place(el, sq); piecesEl.append(el); o = { p, el }; }
    next.set(sq, o);
  }
  spare.forEach(([, o]) => { o.el.classList.add('gone'); setTimeout(() => o.el.remove(), 170); });
  set({ shown: next });
  // When the board turns or shows another game, the pieces are put in place at once: sliding would send them through each other.
  const side = xy('a1').join(), turned = piecesEl.dataset.side !== side || moved > 4; piecesEl.dataset.side = side;
  if (turned) piecesEl.classList.add('still');
  for (const [sq, o] of shown) if (!(drag?.moving && drag.sq === sq)) place(o.el, sq);
  if (turned) { void piecesEl.offsetWidth; piecesEl.classList.remove('still'); }
  if (drag?.moving) { hold(); carry({ clientX: drag.x2, clientY: drag.y2 }); }

  // Grade badge: on the viewed move, on your latest move while the game is live, or on the one just tried instead.
  const i = graded(), gr = retry ? retry.note && { cls: triedAs(retry.note) } : !preview() && !show?.best && (prefs.grades || review || S.free || D) && !(sent && live()) && !premoves.length && S.grades[i], to = gr && (retry?.move || S.moves[i].uci).slice(2, 4), badge = $('badge');
  badge.hidden = !gr || !g.has(to) || (!retry && live() && !S.free && !mine(g.get(to)));
  if (!badge.hidden) { const [x, y] = xy(to); badge.style.left = (x + 1) * 12.5 + '%'; badge.style.top = y * 12.5 + '%'; badge.style.background = CLASS[gr.cls][1]; badge.style.color = CLASS[gr.cls][3]; badge.innerHTML = SIGN[gr.cls]; }
  drawArrows();
}
function arrowPath(a, b, colour, strength = .8) {
  const [x1, y1] = xy(a), [x2, y2] = xy(b), dx = x2 - x1, dy = y2 - y1, w = .11, head = .26, len = .36;
  // Knight moves bend, like the piece.
  const bend = Math.abs(dx * dy) === 2, cx = x1 + .5, cy = y1 + .5;
  const legs = bend ? (Math.abs(dx) > Math.abs(dy) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]]) : [[dx, dy]];
  const end = legs.at(-1), l = Math.hypot(...end) || 1, ux = end[0] / l, uy = end[1] / l, tx = x2 + .5, ty = y2 + .5;
  const bx = tx - ux * len, by = ty - uy * len, s = Math.hypot(...legs[0]) || 1, sx = cx + legs[0][0] / s * .3, sy = cy + legs[0][1] / s * .3;
  const pts = [[sx, sy], ...(bend ? [[cx + legs[0][0], cy + legs[0][1]]] : []), [bx + ux * .02, by + uy * .02]];
  return `<g opacity="${strength}"><polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="${colour}" stroke-width="${w * 2}" stroke-linejoin="miter"/><polygon points="${tx},${ty} ${bx - uy * head},${by + ux * head} ${bx + uy * head},${by - ux * head}" fill="${colour}"/></g>`;
}
export function drawArrows() {
  const list = [...arrows, ...(show?.arrows || [])], mineNow = !preview() && !L && !D && !S.idle && (live() || S.free) && !review && !show && !premoves.length && myTurn(), at2 = (m) => [m.slice(0, 2), m.slice(2, 4)];
  if (mineNow && live() && prefs.threats) S.threats.forEach((t) => list.push([...at2(t.uci), ARROW.threat, .75]));
  if (mineNow && (prefs.suggest || S.free)) (S.evals[ply()]?.top || []).map((t, i) => [...at2(t.uci), i ? ARROW.other : ARROW.best, [.95, .6, .45][i]]).reverse().forEach((x) => list.push(x));
  if (L && !preview() && !drag?.moving) list.push(...lessonArrows());
  if (D && !preview() && !drag?.moving) list.push(...drillArrows());
  if (rdrag?.over && rdrag.over !== rdrag.sq) list.push([rdrag.sq, rdrag.over, rdrag.colour]);
  const html = list.map((a) => arrowPath(...a)).join('');
  if ($('arrows').dataset.html !== html) { $('arrows').dataset.html = html; $('arrows').innerHTML = html; }
}
export function drawPromo() {
  const box = $('promo'); box.hidden = !promoAsk;
  if (!promoAsk) return;
  const [x, y] = xy(promoAsk.b), list = y === 0 ? 'qnrb' : 'brnq';
  box.innerHTML = [...list].map((t) => `<button data-p="${t}" aria-label="Promote to ${NAME[t]}">${pieceArt(S.you === 'w' ? t.toUpperCase() : t)}</button>`).join('');
  box.style.left = x * 12.5 + '%'; box.style.top = y === 0 ? 0 : 'auto'; box.style.bottom = y === 0 ? 'auto' : 0;
}
export function evalLabel(e) { return !e ? '' : e.won ? '#' : e.mate !== undefined ? 'M' + Math.abs(e.mate) : (Math.abs(e.cp) / 100).toFixed(1); }
export function drawSides() {
  const g = shownGrid(), start = preview() ? g : grid(S.fens[0]), count = (m, p) => [...m.values()].filter((x) => x === p).length;
  const material = [...g.values()].reduce((n, p) => n + VALUE[p.toLowerCase()] * (p < 'a' ? 1 : -1), 0);
  // A promoted pawn left the board without being taken.
  const promoted = (theirsBlack) => [...'nbrq'].reduce((n, t) => { const p = theirsBlack ? t : t.toUpperCase(); return n + Math.max(0, count(g, p) - count(start, p)); }, 0);
  for (const who of ['you', 'rival']) {
    const white = (who === 'you') !== (preview() ? opt.colour === 'b' : S.you === 'b'), lead = white ? material : -material;
    const taken = [...'pnbrq'].map((t) => { const p = white ? t : t.toUpperCase(); return Array(Math.max(0, count(start, p) - count(g, p) - (t === 'p' ? promoted(white) : 0))).fill(pieceArt(p)).join(''); }).map((s) => s && `<span>${s}</span>`).join('');
    const html = taken + (lead > 0 ? `<b>+${lead}</b>` : ''), box = $(who + 'Taken');
    if (box.dataset.html !== html) { box.dataset.html = html; box.innerHTML = html; }
  }
  const r = rival(), bar = $('eval'), e = preview() ? { cp: 0, chance: 50 } : S.evals[ply()] || S.evals.slice(0, ply()).findLast(Boolean);
  $('rivalName').textContent = r.name; $('rivalRating').textContent = r.rating ? `(${r.rating})` : ''; $('youName').textContent = $('meName').textContent = prefs.name;
  if (S.free && !preview()) { for (const [who, c] of [['you', S.you], ['rival', S.you === 'w' ? 'b' : 'w']]) { $(who + 'Name').textContent = c === 'w' ? 'White' : 'Black'; face(who + 'Face', () => kingFace(c), { id: `king ${c} ${prefs.pieces}` }); } face('meFace', myFace); }
  else { face('rivalFace', portrait, r); for (const id of ['youFace', 'meFace']) face(id, myFace); }
  $('main').classList.toggle('flipped', flipped);
  bar.hidden = !prefs.evalbar; bar.style.visibility = (L || D) && !preview() ? 'hidden' : '';
  if (e) {
    bar.style.setProperty('--white', Math.min(97, Math.max(3, e.won || e.mate !== undefined ? (e.chance > 50 ? 100 : 0) : e.chance)) / 100);
    bar.classList.toggle('turned', isBlack()); bar.classList.toggle('lead', e.chance >= 50);
    $('evalNum').textContent = evalLabel(e);
    bar.setAttribute('aria-label', `Evaluation ${e.chance >= 50 ? 'White' : 'Black'} ${evalLabel(e)}`);
  }
}
// ---------- faces ----------
export const myFace = () => `<svg viewBox="0 0 45 45" class="mine"><rect width="45" height="45" fill="#8aa0ad"/><g transform="translate(4.5 6) scale(.8)">${pieceArt(prefs.icon.toUpperCase(), prefs.pieces, 'width="45" height="45"')}</g></svg>`;
const kingFace = (c) => `<svg viewBox="0 0 45 45"><rect width="45" height="45" fill="${c === 'w' ? '#5b7f86' : '#c9c3b8'}"/><g transform="translate(4.5 4.5) scale(.8)">${pieceArt(c === 'w' ? 'K' : 'k', prefs.pieces, 'width="45" height="45"')}</g></svg>`;
function face(id, make, r) { // only redrawn when it changes, so blinking goes on
  const key = r ? r.id : prefs.icon + prefs.pieces, el = $(id);
  if (el.dataset.key !== key) { el.dataset.key = key; el.innerHTML = make(r); }
}
// ---------- clocks ----------
const time = (ms) => { const s = Math.max(0, ms) / 1000; return s < 20 ? `0:${s.toFixed(1).padStart(4, '0')}` : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`; };
export function drawClocks() {
  const c = preview() ? opt.time && { w: opt.time.base * 1000, b: opt.time.base * 1000 } : S?.clock;
  for (const who of ['you', 'rival']) {
    const el = $(who + 'Clock'), side = (who === 'you') !== (preview() ? opt.colour === 'b' : S?.you === 'b') ? 'w' : 'b';
    el.hidden = !c; if (!c) continue;
    const run = c.running === side, left = c[side] - (run ? performance.now() - clockAt : 0), text = time(left);
    if (el.textContent !== text) el.textContent = text;
    el.classList.toggle('white', side === 'w'); el.classList.toggle('run', run); el.classList.toggle('low', left < 20000 && !preview());
    if (who === 'you' && run && left < 20000 && !hurried) { set({ hurried: true }); say('hurry'); sound('bad'); }
  }
}
setInterval(() => { if (S?.clock?.running) drawClocks(); }, 60);
