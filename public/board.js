import { BOTS, COACH, GROUPS, STARTS, bot as botOf, range } from './bots.js';
import { Chess, START, uci, whyNotPosition } from './chess.js';
import { describe } from './commentary.js';
import { LESSONS, SECTIONS, bookMoves, course, lesson as lessonOf, levelName } from './lessons.js';
import { portrait } from './faces.js';
import { ICON } from './icons.js';
import { SETS, THEMES, artDefs, grain, pieceArt as drawPiece } from './pieces.js';
import { readPgn } from './pgn.js';
import { understand } from './sites.js';
import { answers, line as speak, moment, reply } from './chat.js';

const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const pieceArt = (p, set = prefs.pieces, attrs = '') => drawPiece(p, set, attrs);
// name, colour, symbol, symbol colour, plural for the review table
const CLASS = {
  brilliant: ['is brilliant', '#1baca6', '!!', '#fff', 'Brilliant'], great: ['is a great move', '#5c8bb0', '!', '#fff', 'Great'],
  best: ['is the best move', '#81b64c', '★', '#fff', 'Best'], excellent: ['is excellent', '#81b64c', '✓', '#fff', 'Excellent'],
  good: ['is good', '#95b776', '✓', '#fff', 'Good'], book: ['is a book move', '#a88865', ICON.book, '#fff', 'Book'], forced: ['is forced', '#8b8782', '→', '#fff', 'Forced'],
  inaccuracy: ['is an inaccuracy', '#f7c631', '?!', '#2b2300', 'Inaccuracy'], mistake: ['is a mistake', '#ffa459', '?', '#331800', 'Mistake'],
  miss: ['is a miss', '#ff7769', '×', '#300', 'Miss'], blunder: ['is a blunder', '#fa412d', '??', '#fff', 'Blunder'],
};
const BAD = ['inaccuracy', 'mistake', 'miss', 'blunder'], FAULTY = BAD.slice(1); // faulty moves can be practised
const icon = (cls) => `<i style="background:${CLASS[cls][1]};color:${CLASS[cls][3]}">${CLASS[cls][2]}</i>`;
const ARROW = { plain: '#ffaa00', shift: '#81b64c', ctrl: '#eb6150', alt: '#52b0dc', best: '#4be31f', other: '#3f7d3a', threat: '#e0443a' };
const $ = (id) => document.getElementById(id), boardEl = $('board'), piecesEl = $('pieces');

// ---------- settings: kept by the chess server, so they are the same after a refresh and in every browser ----------
const prefs = { theme: 'lagoon', pieces: 'lagoon', coords: true, evalbar: true, legal: true, sound: true, autoqueen: false, grades: true, premove: true, voice: false, chat: true, threats: false, suggest: false, engine: false, speed: 'normal', playon: true, faults: 'all', name: 'You', icon: 'n', accounts: [], handles: [], look: 0, openings: 'all' };
const opt = { bot: 'mabel', colour: 'w', time: null, start: 'standard', fen: '' }; // for the next game
const progress = {}; // opening lessons: { 'italian learn': { seen: [line numbers], mem: [] } }
const kept = { prefs, opt, lessons: progress }, stored = { prefs: {}, opt: {}, lessons: {} };
function take(part, from) { // from the server or this browser; what was learned in either place counts
  for (const [k, v] of Object.entries(from || {})) kept[part][k] = part === 'lessons' && progress[k] ? { seen: [...new Set([...progress[k].seen, ...v.seen])], mem: [...new Set([...progress[k].mem, ...v.mem])] } : v;
}
function keep() { // sends only what changed here, so two open pages do not undo each other's choices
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

// ---------- state ----------
let S = null;             // the state on the board: the server's, or a lesson that looks the same
let G = null;             // last state from the server
let L = null;             // the opening lesson that is open
let D = null;             // the practice round that is open
let at = null;            // ply being looked at, null when following the game
let flipped = false, sel = null, drag = null, rdrag = null, promoAsk = null;
let sent = null;          // own move shown at once, until the server confirms it
let premoves = [];
let arrows = [], marks = [];           // the student's own drawings: [from, to, colour], [square, colour]
let show = null;                        // arrows from "Show best" or a hint
let hintStep = 0, shown = new Map(), drawnPly = null, spoken = '';
let review = null;                      // null while playing, 'summary' or 'walk' when going over a game
let retry = null;                       // practice on an earlier position: { i, legal, move, note }

const FILES = 'abcdefgh';
let screen = 'game';                    // which panel is open
let from = null;                        // where the back arrow of a menu page leads
let begun = '';                         // the game that was started on this page, so it counts before its first move
const waiting = (g) => !!g && !g.free && !g.result && !g.moves.length && g.id !== begun; // nobody pressed Play yet
// Choosing a game: the board shows its start and nothing can be moved. The same on the other pages until a game is started.
const preview = () => screen === 'bots' || screen === 'options' || (MENU.includes(screen) && !L && !D && waiting(S));
const BOARD = { id: 'free', name: 'Analysis board', free: true, mood: 'calm', about: '', hello: [''] };
const playerOf = (g) => (g.free ? BOARD : g.guest ? { ...g.guest, id: `guest ${g.guest.name}`, guest: true, mood: 'calm', about: '', hello: [''] } : botOf(g.bot));
const rival = () => (preview() ? botOf(opt.bot) : playerOf(S));
const isBlack = () => (preview() ? opt.colour === 'b' : S?.you === 'b') !== flipped;
function startFen() {
  const s = STARTS.find((x) => x.id === opt.start) || STARTS[0], g = new Chess(START);
  try { if (s.id === 'fen') return new Chess(opt.fen).fen(); } catch { return START; }
  if (s.fen) return s.fen;
  for (const m of (s.moves || '').split(' ').filter(Boolean)) g.make(g.parse(m));
  return g.fen();
}
const xy = (sq) => { const f = FILES.indexOf(sq[0]), r = sq[1] - 1; return isBlack() ? [7 - f, r] : [f, 7 - r]; };
const live = () => at === null;
const ply = () => (at === null ? S.fens.length - 1 : at);
const turnAt = () => S.fens[ply()].split(' ')[1];
const myTurn = () => !S.result && (S.free || S.turn === S.you) && !sent;
const mine = (p) => !!p && (p < 'a' ? 'w' : 'b') === (S.free ? turnAt() : S.you);
const running = (g) => !!g && !g.free && !g.result && !g.idle && !waiting(g); // a game that can go on
const touch = matchMedia('(pointer: coarse)');
const phone = matchMedia('(max-width: 800px) and (min-height: 501px), (max-width: 800px) and (orientation: portrait)');

function grid(fen) {
  const out = new Map();
  fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const c of row) if (c > '0' && c < '9') f += +c; else out.set(FILES[f++] + (8 - i), c); });
  return out;
}
function apply(g, m) { // plays a move on a grid without checking it
  const a = m.slice(0, 2), b = m.slice(2, 4), p = g.get(a);
  if (!p) return;
  const t = p.toLowerCase();
  if (t === 'p' && a[0] !== b[0] && !g.has(b)) g.delete(b[0] + a[1]);
  if (t === 'k' && a[0] === 'e' && (b[0] === 'g' || b[0] === 'c') && a[1] === b[1]) {
    const from = (b[0] === 'g' ? 'h' : 'a') + a[1], r = g.get(from);
    if (r) { g.delete(from); g.set((b[0] === 'g' ? 'f' : 'd') + a[1], r); }
  }
  g.delete(a);
  g.set(b, m[4] ? (p === t ? m[4] : m[4].toUpperCase()) : p);
}
// The board as shown: the game, plus an unconfirmed move, plus queued premoves.
function shownGrid() {
  if (preview()) return grid(startFen());
  const g = grid(S.fens[ply()]);
  if (retry?.move) apply(g, retry.move);
  if (live()) { if (sent) apply(g, sent); premoves.forEach((m) => apply(g, m)); }
  return g;
}
// Squares a piece could reach later on. Anything may change before then, so blockers do not count.
function premoveTargets(g, a) {
  const p = g.get(a), t = p.toLowerCase(), f = FILES.indexOf(a[0]), r = +a[1], up = p === t ? -1 : 1, out = [];
  for (let x = 0; x < 8; x++) for (let y = 1; y < 9; y++) {
    const dx = Math.abs(x - f), dy = Math.abs(y - r);
    if (!dx && !dy) continue;
    const ok = t === 'n' ? dx * dy === 2 : t === 'b' ? dx === dy : t === 'r' ? !dx || !dy : t === 'q' ? dx === dy || !dx || !dy
      : t === 'k' ? (dx < 2 && dy < 2) || (!dy && a[0] === 'e' && r === (up > 0 ? 1 : 8) && dx === 2 && g.get((x > f ? 'h' : 'a') + r)?.toLowerCase() === 'r')
        : (y - r === up && dx < 2) || (!dx && y - r === 2 * up && r === (up > 0 ? 2 : 7));
    if (ok) out.push(a + FILES[x] + y);
  }
  return out;
}
function targets(a, g = shownGrid()) {
  if (preview() || S.idle || ((L || D) && !myTurn())) return [];
  if (retry) return retry.move ? [] : retry.legal.filter((m) => m.startsWith(a));
  if (S.free) return mine(g.get(a)) && !sent ? new Chess(S.fens[ply()]).moves().map(uci).filter((m) => m.startsWith(a)) : [];
  if (!live() || S.result || !mine(g.get(a))) return [];
  return myTurn() && !premoves.length ? S.legal.filter((m) => m.startsWith(a)) : prefs.premove ? premoveTargets(g, a) : [];
}

// ---------- sound: short wooden taps made on the spot ----------
let audio = null;
function tap(freq, at0 = 0, level = .5, len = .07) {
  const t = audio.currentTime + at0, o = audio.createOscillator(), g = audio.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .45, t + len);
  g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
}
function sound(kind) {
  if (!prefs.sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') return void audio.resume();
    if (kind === 'move') tap(330);
    else if (kind === 'capture') { tap(520, 0, .6, .05); tap(240, .03, .5); }
    else if (kind === 'castle') { tap(330); tap(330, .1); }
    else if (kind === 'check') { tap(330); tap(880, .05, .35, .12); }
    else if (kind === 'premove') tap(700, 0, .2, .04);
    else if (kind === 'bad') tap(140, 0, .4, .12);
    else if (kind === 'end') { tap(520, 0, .4, .2); tap(390, .16, .4, .3); }
  } catch { /* no audio device */ }
}
const moveSound = (san) => sound(/[+#]/.test(san) ? 'check' : san.includes('x') ? 'capture' : san.startsWith('O') ? 'castle' : 'move');

// ---------- talking to the server ----------
async function call(name, data = {}) { // the reply, or null after showing the error
  try {
    const res = await fetch('/api/player/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }), out = await res.json();
    if (res.ok) return out;
    toast(out.error);
  } catch { toast('The chess server is not running. Open "Play Chess" again.', true); }
  draw();
  return null;
}
let toastTimer = 0;
function toast(text, stay, undo, label = 'Undo') { // undo: what its button does
  const t = $('toast'); clearTimeout(toastTimer);
  t.hidden = !text; t.textContent = text || '';
  if (undo) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { toast(''); undo(); }; t.append(b); } t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  if (text && !stay) toastTimer = setTimeout(() => { t.hidden = true; }, undo ? 9000 : 3800);
}
const send = async (name, data) => !!(await call(name, data));
async function sendMove(m) {
  if (L) return lessonMove(m);
  if (D) return drillMove(m);
  const from2 = S.free && at !== null ? { ply: at } : {};
  if (from2.ply !== undefined) { apply2(from2.ply, m); return void (await send('move', { move: m, ...from2 })); }
  sent = m; sel = null; show = null; hintStep = 0; draw();
  if (!await send('move', { move: m })) { sent = null; premoves = []; draw(); }
}
function apply2(n, m) { // on an analysis board: the new move replaces what came after this position
  const g = new Chess(S.fens[n]), k = g.parse(m); if (!k) return;
  const san = g.san(k); g.make(k);
  S = { ...S, fens: [...S.fens.slice(0, n + 1), g.fen()], moves: [...S.moves.slice(0, n), { san, uci: m, by: 'you' }], evals: S.evals.slice(0, n + 1), grades: S.grades.slice(0, n), check: g.inCheck() };
  at = null; sel = null; show = null; hintStep = 0; moveSound(san); draw();
}
function runPremove() {
  if (!prefs.premove) premoves = []; // switched off on another page
  if (!premoves.length || !myTurn()) return;
  const m = premoves.shift();
  const ok = S.legal.includes(m) ? m : S.legal.includes(m.slice(0, 4)) ? m.slice(0, 4) : null;
  if (ok) sendMove(ok); else { premoves = []; sound('bad'); }
}
function commit(a, b) {
  const g = shownGrid(), options = targets(a, g).filter((m) => m.slice(2, 4) === b);
  if (!options.length) return false;
  const pre = !retry && !S.free && (!myTurn() || premoves.length > 0), last = g.get(a).toLowerCase() === 'p' && (b[1] === '8' || b[1] === '1');
  const finish = (m) => { sel = null; if (pre) { premoves.push(m); sound('premove'); draw(); } else if (retry) attempt(m); else sendMove(m); };
  if (!last) finish(a + b);
  else if (prefs.autoqueen) finish(a + b + 'q');
  else { promoAsk = { a, b, finish }; sel = null; draw(); }
  return true;
}
function clearPremoves() { if (!premoves.length) return false; premoves = []; sel = null; draw(); return true; }

// ---------- drawing ----------
const squares = {};
for (let r = 8; r >= 1; r--) for (const f of FILES) {
  const b = document.createElement('button');
  b.className = 'sq' + ((f.charCodeAt(0) + r) % 2 ? '' : ' dark'); b.dataset.sq = f + r;
  squares[f + r] = b; $('squares').append(b);
}
const place = (el, sq) => { const [x, y] = xy(sq); el.style.transform = `translate(${x * 100}%, ${y * 100}%)`; };
const graded = () => (review === 'summary' || preview() ? -1 : (live() ? S.moves.findLastIndex((m) => m.by === 'you') : at - 1));

function drawBoard() {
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
  shown = next;
  // When the board turns or shows another game, the pieces are put in place at once: sliding would send them through each other.
  const side = xy('a1').join(), turned = piecesEl.dataset.side !== side || moved > 4; piecesEl.dataset.side = side;
  if (turned) piecesEl.classList.add('still');
  for (const [sq, o] of shown) if (!(drag?.moving && drag.sq === sq)) place(o.el, sq);
  if (turned) { void piecesEl.offsetWidth; piecesEl.classList.remove('still'); }
  if (drag?.moving) { hold(); carry({ clientX: drag.x2, clientY: drag.y2 }); }

  // Grade badge: on the viewed move, or on your latest move while the game is live.
  const i = graded(), gr = !retry && !preview() && !show?.best && (prefs.grades || review || S.free || D) && !(sent && live()) && !premoves.length && S.grades[i], to = gr && S.moves[i].uci.slice(2, 4), badge = $('badge');
  badge.hidden = !gr || !g.has(to) || (live() && !S.free && !mine(g.get(to)));
  if (!badge.hidden) { const [x, y] = xy(to); badge.style.left = (x + 1) * 12.5 + '%'; badge.style.top = y * 12.5 + '%'; badge.style.background = CLASS[gr.cls][1]; badge.style.color = CLASS[gr.cls][3]; badge.innerHTML = CLASS[gr.cls][2]; }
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
function drawArrows() {
  const list = [...arrows, ...(show?.arrows || [])], mineNow = !preview() && !L && !D && !S.idle && (live() || S.free) && !review && !show && !premoves.length && myTurn(), at2 = (m) => [m.slice(0, 2), m.slice(2, 4)];
  if (mineNow && live() && prefs.threats) S.threats.forEach((t) => list.push([...at2(t.uci), ARROW.threat, .75]));
  if (mineNow && (prefs.suggest || S.free)) (S.evals[ply()]?.top || []).map((t, i) => [...at2(t.uci), i ? ARROW.other : ARROW.best, [.95, .6, .45][i]]).reverse().forEach((x) => list.push(x));
  if (L && !preview() && !drag?.moving) list.push(...lessonArrows());
  if (D && !preview() && !drag?.moving) list.push(...drillArrows());
  if (rdrag?.over && rdrag.over !== rdrag.sq) list.push([rdrag.sq, rdrag.over, rdrag.colour]);
  const html = list.map((a) => arrowPath(...a)).join('');
  if ($('arrows').dataset.html !== html) { $('arrows').dataset.html = html; $('arrows').innerHTML = html; }
}
function drawPromo() {
  const box = $('promo'); box.hidden = !promoAsk;
  if (!promoAsk) return;
  const [x, y] = xy(promoAsk.b), list = y === 0 ? 'qnrb' : 'brnq';
  box.innerHTML = [...list].map((t) => `<button data-p="${t}" aria-label="Promote to ${NAME[t]}">${pieceArt(S.you === 'w' ? t.toUpperCase() : t)}</button>`).join('');
  box.style.left = x * 12.5 + '%'; box.style.top = y === 0 ? 0 : 'auto'; box.style.bottom = y === 0 ? 'auto' : 0;
}
function evalLabel(e) { return !e ? '' : e.won ? '#' : e.mate !== undefined ? 'M' + Math.abs(e.mate) : (Math.abs(e.cp) / 100).toFixed(1); }
function drawSides() {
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
const myFace = () => `<svg viewBox="0 0 45 45" class="mine"><rect width="45" height="45" fill="#8aa0ad"/><g transform="translate(4.5 6) scale(.8)">${pieceArt(prefs.icon.toUpperCase(), prefs.pieces, 'width="45" height="45"')}</g></svg>`;
const kingFace = (c) => `<svg viewBox="0 0 45 45"><rect width="45" height="45" fill="${c === 'w' ? '#5b7f86' : '#c9c3b8'}"/><g transform="translate(4.5 4.5) scale(.8)">${pieceArt(c === 'w' ? 'K' : 'k', prefs.pieces, 'width="45" height="45"')}</g></svg>`;
function face(id, make, r) { // only redrawn when it changes, so blinking goes on
  const key = r ? r.id : prefs.icon + prefs.pieces, el = $(id);
  if (el.dataset.key !== key) { el.dataset.key = key; el.innerHTML = make(r); }
}
// ---------- clocks ----------
let clockAt = 0, hurried = false;
const time = (ms) => { const s = Math.max(0, ms) / 1000; return s < 20 ? `0:${s.toFixed(1).padStart(4, '0')}` : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`; };
function drawClocks() {
  const c = preview() ? opt.time && { w: opt.time.base * 1000, b: opt.time.base * 1000 } : S?.clock;
  for (const who of ['you', 'rival']) {
    const el = $(who + 'Clock'), side = (who === 'you') !== (preview() ? opt.colour === 'b' : S?.you === 'b') ? 'w' : 'b';
    el.hidden = !c; if (!c) continue;
    const run = c.running === side, left = c[side] - (run ? performance.now() - clockAt : 0), text = time(left);
    if (el.textContent !== text) el.textContent = text;
    el.classList.toggle('white', side === 'w'); el.classList.toggle('run', run); el.classList.toggle('low', left < 20000 && !preview());
    if (who === 'you' && run && left < 20000 && !hurried) { hurried = true; say('hurry'); sound('bad'); }
  }
}
setInterval(() => { if (S?.clock?.running) drawClocks(); }, 60);

// ---------- the bot's side of the conversation ----------
const talk = { text: '', mine: '', typing: false, mood: 'happy', used: [], spoke: -9, seen: '', timer: 0 };
function chatDone(text) {
  talk.typing = false; talk.text = text; drawChat();
  const av = $('chat').querySelector('.av'); if (!av) return;
  av.toggleAttribute('data-talking', true); clearTimeout(talk.mouth); talk.mouth = setTimeout(() => av.removeAttribute('data-talking'), Math.min(2400, 350 + text.length * 32));
}
function sayText(text, asked) {
  if (!prefs.chat) return;
  clearTimeout(talk.timer); if (!asked) talk.mine = '';
  talk.typing = true; talk.spoke = S.moves.length; drawChat();
  talk.timer = setTimeout(() => chatDone(text), Math.min(1300, 420 + text.length * 9));
}
const say = (kind, more = {}) => sayText(speak(rival(), kind, { used: talk.used, ...more }));
function ask(words, kind) {
  talk.mine = words;
  if (kind === 'remind' || kind === 'plan') return sayText(coachHelp(kind), true);
  sayText(reply(S, rival(), kind, { used: talk.used }), true);
}
// Speaks about a finished exchange once both moves are rated, or at the latest when the next move is made.
function listen(old) {
  if (S.guest || S.free) return;
  const n = S.moves.length, last = S.moves[n - 1];
  if (S.lesson && !S.result && coachNudge()) return;
  if (S.result) {
    if (!old?.result || old.id !== S.id) { const draw = S.result.score === '1/2-1/2', won = (S.result.score === '1-0') === (S.you === 'w'); talk.mood = draw ? 'happy' : won ? 'worried' : 'joy'; talk.seen = ''; say(draw ? 'draw' : won ? 'lose' : 'win'); }
    return;
  }
  const j = last?.by === 'rival' ? n - 1 : n - 2, key = `${S.id} ${j}`;
  if (j < 1 || talk.seen === key || S.moves[j]?.by !== 'rival' || S.moves[j - 1]?.by !== 'you' || !S.grades[j - 1] || (!S.grades[j] && j === n - 1)) return;
  talk.seen = key;
  const m = moment(S, j); talk.mood = m.mood; drawChat();
  if (Math.random() < m.weight && (m.weight === 1 || n - talk.spoke >= 3)) say(m.kind, { p: m.p });
}
function talkBox(r, text, big) { // portrait and bubble for the choosing screens
  return `${portrait(r)}<div class="say">${text}</div>${big ? `<div class="about"><strong>${r.name}</strong><span>${r.rating || ''}</span><p>${r.about}</p></div>` : ''}`;
}
function drawChat() {
  const quiet = !prefs.chat || !!S.guest || !!S.free; $('chat').hidden = quiet; $('chips').hidden = quiet;
  if (quiet) return;
  const r = rival(), box = $('chat'), quick = !prefs.chat ? [] : S.lesson && !S.result ? [...(coachBook().length ? [['Remind me', 'remind']] : []), ['What is the plan?', 'plan'], ['Any advice?', 'advice']] : answers(S), key = [r.id, talk.text, talk.mine, talk.typing, quick.map((q) => q[0]), prefs.chat].join('|');
  if (box.dataset.bot !== r.id) { box.dataset.bot = r.id; box.dataset.key = ''; box.innerHTML = portrait(r) + '<div class="col" role="log"></div>'; }
  box.toggleAttribute('data-coach', !!S.lesson);
  const av = box.querySelector('.av'); av.dataset.mood = talk.mood; av.toggleAttribute('data-think', !S.result && S.turn !== S.you);
  if (box.dataset.key === key) return;
  const before = box.dataset.said, said = talk.typing ? '…' : talk.text; box.dataset.key = key; box.dataset.said = said + talk.mine;
  const col = box.querySelector('.col'), bubble = (cls, html) => { const d = document.createElement('div'); d.className = 'say ' + cls; if (typeof html === 'string') d.textContent = html; else d.append(html); return d; };
  if (before !== box.dataset.said || !col.children.length) {
    const dots = document.createElement('div'); dots.className = 'typing'; dots.innerHTML = '<b></b><b></b><b></b>';
    col.replaceChildren(...(talk.mine ? [bubble('mine', talk.mine)] : []), ...(!prefs.chat ? [] : talk.typing ? [bubble('', dots)] : talk.text ? [bubble('', talk.text)] : []));
    // On a phone the chat keeps its height, so the board stays put: a long answer gets smaller letters, and if that is not enough it takes the place of the player's words.
    const full = () => phone.matches && [...col.children].some((d) => d.offsetHeight > col.clientHeight);
    const fit = () => { col.classList.remove('long'); if (full()) col.classList.add('long'); return !full(); };
    if (!fit() && col.querySelector('.mine')) { col.querySelector('.mine').remove(); fit(); }
  }
  $('chips').replaceChildren(...quick.map(([words, kind]) => { const b = document.createElement('button'); b.textContent = words; b.onclick = () => ask(words, kind); return b; }));
}

// ---------- the coach ----------
const cap = (w) => w[0].toUpperCase() + w.slice(1);
const pct = (x) => (x === null ? '–' : x.toFixed(1));
const weak = (g) => BAD.includes(g?.cls);
const reasonText = (r) => (!r.reason || r.score === '*' ? '' : r.reason === 'stalemate' ? 'Stalemate.' : /^(same|fifty|not)/.test(r.reason) ? cap(r.reason) + '.' : `${r.reason.startsWith('time') ? 'On' : 'By'} ${r.reason}.`);
// What the coach says now: { icon, head, text: [paragraphs], buttons: [[label, action, main?, icon?]] }
const lookingBack = () => !live() && !preview() && !review && !retry && !S.result && !S.free && !S.idle; // at an earlier position of a running game
function coach() {
  const c = coachWords();
  if (lookingBack()) c.buttons = [['Resume', () => go(1e9), true, 'next'], ...(c.buttons || [])];
  return c;
}
function coachWords() {
  if (retry) return retryWords();
  if (review === 'summary') return S.summary ? { head: 'Game review', text: [S.summary.text] } : { head: 'Going through your game', text: ['I look at every position with Stockfish, then we talk about it.'], busy: true };
  if (S.free) return boardWords();
  if (S.result && live() && !review) {
    const r = S.result, head = r.score === '*' ? 'Unfinished game' : r.score === '1/2-1/2' ? 'Draw' : (r.score === '1-0') === (S.you === 'w') ? 'You won' : `${rival().name} won`;
    return { head, text: [reasonText(r) + (S.summary && S.summary.you.accuracy != null ? ` Your accuracy ${pct(S.summary.you.accuracy)}${S.summary.rival.accuracy == null ? '' : `, ${rival().name} ${pct(S.summary.rival.accuracy)}`}.` : '')] };
  }
  const i = show?.best ? show.of : graded(), m = S.moves[i], g = m && S.grades[i];
  if (!m) return !live() ? startWords()
    : S.turn === S.you ? { head: 'Your move', text: [`Drag a piece, or ${touch.matches ? 'tap' : 'click'} it and then a square.`] } : { head: `${rival().name} starts`, text: [] };
  if (!prefs.grades && !review) return { head: !live() ? m.san : S.turn === S.you ? 'Your move' : `${rival().name} is thinking`, text: show?.text ? [show.text] : [] };
  if (!g) return { head: `Checking ${m.san}`, text: [] };
  const out = { cls: g.cls, e: S.evals[i + 1], head: `${m.san} ${CLASS[g.cls][0]}`, text: [g.text], buttons: [] };
  if (live() && !review) { // while playing: do not give the better move away, and add a word on the reply
    const j = S.moves.length - 1, r = S.moves[j], rg = S.grades[j];
    if (r.by === 'rival' && j > i) out.text.push(!rg ? `${rival().name} played ${r.san}.` : weak(rg) && rg.cls !== 'inaccuracy' ? `${rival().name} played ${r.san}, and that is a ${rg.cls}. Can you find the best answer?` : `${rival().name} played ${r.san}. ${rg.text}`);
    if (weak(g)) out.buttons.push(['Try again', takeBack]);
  } else if (g.tip) out.text.push(g.tip);
  if (show?.text) out.text = [show.text];
  if (!['best', 'brilliant', 'great', 'forced', 'book'].includes(g.cls) && !show?.best) out.buttons.push(['Show best', () => showBest(i)]);
  if (review) {
    if (m.by === 'you' && weak(g)) out.buttons.push(['Retry', () => practise(i)]);
  }
  return out;
}
function startWords() { // before the first move
  const key = S.summary?.key || [], mine = key.filter((i) => S.moves[i].by === 'you' && weak(S.grades[i])).length;
  return { head: 'Start of the game', text: review ? [`${S.opening ? `The opening is the ${S.opening}. ` : ''}${key.length ? `${key.length === 1 ? 'One key move' : `${key.length} key moves`} to look at${mine ? `, ${mine} of them yours to improve` : ''}.` : 'No single move decided this game.'}`, key.length ? 'Go move by move with Next, or straight to the next key move.' : 'Go move by move with Next.'] : [] };
}
function boardWords() { // on an analysis board
  const m = S.moves[ply() - 1], g = m && S.grades[ply() - 1], e = S.evals[ply()], side = turnAt() === 'w' ? 'White' : 'Black';
  const where = !e ? 'Looking at the position.' : !e.top.length ? (e.won ? `Checkmate. ${e.won === 'w' ? 'White' : 'Black'} has won.` : 'The game is drawn here.') : `${{ level: 'The position is level' }[sideLabel(e)] || sideLabel(e).replace(' better', ' is better')}. The best move is ${e.top[0].line[0]}.`;
  return g ? { cls: g.cls, e, head: `${m.san} ${CLASS[g.cls][0]}`, text: e?.won ? [where] : [g.text, g.tip, where] } : { e, head: e && !e.top.length ? 'The end' : `${side} to move`, text: [where, ...(S.moves.length ? [] : ['Move the pieces of both sides to try ideas.'])] };
}
function drawBusy(on) { // how far the check of a whole game has come
  const box = $('busy'); box.hidden = !on; if (!on) return;
  const n = S.evals.filter(Boolean).length, all = S.evals.length; box.style.setProperty('--done', n / all);
  box.setAttribute('aria-valuenow', Math.round(100 * n / all)); box.lastElementChild.textContent = `${n} of ${all} positions`;
}
function drawCoach() {
  if (riding) return; // the words change on arrival
  const c = coach(), box = $('coach'), mood = BAD.includes(c.cls) ? 'worried' : ['best', 'brilliant', 'great'].includes(c.cls) ? 'joy' : 'happy';
  if (!$('coachFace').firstChild) $('coachFace').innerHTML = portrait(COACH);
  $('coachFace').firstChild.dataset.mood = mood;
  drawBusy(c.busy);
  const key = JSON.stringify([c.cls, c.head, c.text, (c.buttons || []).map((b) => b[0]), c.e, c.busy ? 0 : ply(), retry?.i]);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  if (box.dataset.about !== `${c.head} ${show?.of}`) { box.dataset.about = `${c.head} ${show?.of}`; if (phone.matches) $('flow').scrollTop = 0; } // new words start at the top
  $('coachIcon').innerHTML = c.cls ? icon(c.cls) : ''; $('coachHead').textContent = c.head;
  const chip = $('chip'); chip.hidden = !c.e; if (c.e) { chip.textContent = signed(c.e); chip.className = whiteBetter(c.e) ? '' : 'b'; }
  const t = $('coachText'); t.classList.remove('fresh'); void t.offsetWidth; t.classList.add('fresh');
  t.replaceChildren(...c.text.filter(Boolean).map((x) => { const p = document.createElement('p'); p.textContent = x.replace(/(\d\.(?:\.\.)?) (?=[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O)/g, '$1\u00a0'); return p; })); // a move stays with its number
  $('coachBtns').classList.toggle('resume', lookingBack());
  $('coachBtns').replaceChildren(...(c.buttons || []).map(([label, fn, main, i]) => { const b = document.createElement('button'); b.textContent = label; if (i) b.insertAdjacentHTML('beforeend', ICON[i]); b.onclick = fn; b.className = main ? 'go' : 'btn'; return b; }));
  if (prefs.voice && c.cls && window.speechSynthesis) {
    const words = [c.head, ...c.text].join('. ').replace(/\.\./g, '.');
    const more = spoken && words.startsWith(spoken) ? words.slice(spoken.length) : null; // the comment grew: read only the new part, after the rest
    if (more !== '') { spoken = words; if (more === null) speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(speakable(more ?? words).trim())); }
  }
}
const whiteBetter = (e) => (e.won ? e.won === 'w' : e.mate !== undefined ? e.mate > 0 : e.cp >= 0);
const signed = (e) => (e.won ? '#' : e.mate !== undefined ? `${e.mate > 0 ? '+' : '-'}M${Math.abs(e.mate)}` : `${e.cp > 0 ? '+' : e.cp < 0 ? '-' : ''}${(Math.abs(e.cp) / 100).toFixed(2)}`);
function numberedLine(fen, sans) { // "8... Qa5+ 9. Bd2 Qb5"
  let [, turn, , , , n] = fen.split(' ');
  return sans.map((s, i) => { const w = turn === 'w', out = w ? `${n}. ${s}` : (i ? s : `${n}... ${s}`); if (!w) n++; turn = w ? 'b' : 'w'; return out; }).join(' ');
}
function drawEngine() {
  const e = S.evals[ply()], box = $('engine'); box.hidden = !(prefs.engine || S.free) || review === 'summary' || riding || (!!retry && !retry.note?.ok) || (!!e && !e.top.length); // nothing to say after mate, and otherwise the lines would give the answer away
  if (box.hidden) return;
  const html = `<header><span>Stockfish 19</span><span>${e?.depth ? `depth ${e.depth}` : e ? '' : 'thinking'}</span></header>` + (e?.top || []).map((t) => `<p><b class="${whiteBetter(t) ? '' : 'b'}">${signed(t)}</b><span>${numberedLine(S.fens[ply()], t.line)}</span></p>`).join('');
  if (box.dataset.html !== html) { box.dataset.html = html; box.innerHTML = html; }
}
// "Nxf7+" read aloud as "knight takes f7, check".
function speakable(t) {
  const P = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' };
  return t.replace(/(^|\s)\d+\.(?:\.\.)? (?=[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O)/g, '$1') // move numbers
    .replace(/O-O-O/g, 'castling long').replace(/O-O/g, 'castling')
    .replace(/\b([KQRBN])([a-h]?[1-8]?)(x?)([a-h][1-8])/g, (_, p, d, x, to) => `${P[p]} ${d ? d + ' ' : ''}${x ? 'takes ' : ''}${to}`)
    .replace(/\b([a-h])x([a-h][1-8])/g, '$1 takes $2').replace(/=([QRBN])/g, (_, p) => ` promotes to ${P[p]}`).replace(/\+/g, ', check').replace(/#/g, ', checkmate');
}
function showBest(i) {
  const g = S.grades[i]; if (!g) return;
  const inReview = review; go(i); review = inReview;
  show = { best: true, arrows: [[g.best.uci.slice(0, 2), g.best.uci.slice(2, 4), ARROW.best]] };
  const line = g.best.line.slice(0, 6).join(' ');
  show.text = `${g.tip || `Best was ${g.best.san}.`} The line goes ${line}.`; show.of = i; draw();
}

// ---------- game review ----------
const wrongMoves = () => S.moves.map((m, i) => i).filter((i) => S.moves[i].by === 'you' && weak(S.grades[i]));
function startWalk() { review = 'walk'; go(0); }
const nextKey = () => S.summary?.key.find((x) => x >= ply());
const toSummary = () => { go(1e9); review = 'summary'; draw(); };
function endReview() { review = null; retry = null; go(1e9); }
async function practise(i) { // put the board back to before a mistake and let the player find better
  if (!review) review = 'walk';
  go(i); draw();
  const r = await call('position', { ply: i });
  if (r?.legal && ply() === i) { retry = { i, legal: r.legal }; draw(); }
}
async function attempt(m) {
  const mine = retry; mine.move = m; mine.note = null; sel = null; sound('move'); draw();
  const r = await call('attempt', { ply: mine.i, move: m });
  if (retry !== mine) return;
  if (!r) { retry = null; draw(); return; }
  mine.note = r; sound(r.ok ? 'check' : 'bad'); draw();
  if (r.ok && FAULTY.includes(S.grades[mine.i]?.cls)) call('solved', { id: S.id, ply: mine.i, tries: 1 });
}
function retryWords() {
  const { i, note, move } = retry, g = S.grades[i], rest = wrongMoves().filter((x) => x > i);
  const leave = ['Stop', () => { retry = null; draw(); }], next = rest.length ? ['Next mistake', () => practise(rest[0]), true] : ['Back to summary', () => { retry = null; go(1e9); review = 'summary'; draw(); }, true];
  if (!move) return { head: 'Find a better move', text: [show?.text || `You played ${S.moves[i].san} here. ${g?.text || ''}`], buttons: [['Show best', () => { retry = null; showBest(i); }], leave] };
  if (!note) return { head: 'Checking your move', text: [] };
  if (note.ok) return { cls: note.best ? 'best' : note.cls, head: note.best ? `${note.san} is the best move` : `${note.san} works`, text: [note.best ? 'You found it.' : `Good enough. The engine liked ${g.best.san} a little more.`], buttons: [next, leave] };
  return { cls: note.cls, head: `${note.san} is not it`, text: [note.reply ? `The strongest answer would be ${note.reply}.` : ''], buttons: [['Try again', () => { retry.move = null; retry.note = null; draw(); }, true], ['Show best', () => { retry = null; showBest(i); }], leave] };
}
function drawReview() {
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
  t.hidden = false; t.style.left = Math.max(0, Math.min(GW - t.offsetWidth, gx(i) - t.offsetWidth / 2)) + 'px';
});
$('graph').addEventListener('pointerleave', () => { $('tip').hidden = true; $('gcur')?.setAttribute('visibility', 'hidden'); });
$('graph').addEventListener('click', (e) => { if (S) { review = 'walk'; retry = null; go(graphPly(e)); } });
const movesOf = (n) => `${n} move${n === 1 ? '' : 's'}`;
const moveNo = (i) => { const f = S.fens[i].split(' '); return f[5] + (f[1] === 'w' ? '.' : '...'); };
const sideLabel = (e) => (Math.abs(e.chance - 50) < 4 && e.cp !== undefined ? 'level' : `${e.chance > 50 ? 'White' : 'Black'} ${e.won ? 'has mated' : e.mate !== undefined ? `mates in ${Math.abs(e.mate)}` : `better by ${evalLabel(e)}`}`);

let movesTop = 0, touchedAt = null; // where the list was left, and the move at which the player last touched it
$('moves').addEventListener('pointerdown', () => { touchedAt = drawnPly; });
function drawMoves() {
  const f0 = S.fens[0].split(' '), startBlack = f0[1] === 'b'; let n = +f0[5];
  const cells = [...(startBlack ? [null] : []), ...S.moves.keys()];
  const cell = (i) => {
    if (i === undefined) return '<td></td>'; if (i === null) return '<td>...</td>';
    const g = (prefs.grades || review) && S.grades[i], tag = g && (review ? !['best', 'excellent', 'good', 'book', 'forced'].includes(g.cls) : BAD.includes(g.cls) || g.cls === 'brilliant' || g.cls === 'great');
    return `<td><button data-ply="${i + 1}" class="${i + 1 === ply() ? 'now' : ''}">${S.moves[i].san}${tag ? `<b style="color:${CLASS[g.cls][1]}">${CLASS[g.cls][2]}</b>` : ''}</button></td>`;
  };
  let rows = ''; for (let i = 0; i < cells.length; i += 2) rows += `<tr><th>${n++}.</th>${cell(cells[i])}${cell(cells[i + 1])}</tr>`;
  if (S.result) rows += `<tr><th></th><td colspan="2" class="res">${S.result.score}</td></tr>`;
  const html = `<table>${rows}</table>`, box = $('moves');
  const changed = box.dataset.html !== html; if (changed) { box.dataset.html = html; box.innerHTML = html; }
  // On a phone a rating that arrives later makes the strip wider, so it moves along again, unless the player is looking through it.
  if (drawnPly !== ply() || (changed && phone.matches && touchedAt !== drawnPly)) {
    drawnPly = ply();
    if (phone.matches) { const b = box.querySelector('.now'); box.scrollTo({ left: b ? box.scrollLeft + b.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - b.offsetWidth) / 2 : 0, behavior: 'smooth' }); }
    else if (!live()) { const b = box.querySelector('.now'); if (b) box.scrollTop += b.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2; }
    else movesTop = box.scrollTop;
  }
  // The coach's words above take room from the list: the newest move stays in sight, unless the player scrolled away from it.
  if (live() && !phone.matches && (box.scrollTop === movesTop || box.scrollTop + box.clientHeight >= box.scrollHeight - 1)) { box.scrollTop = box.scrollHeight; movesTop = box.scrollTop; }
  $('first').disabled = $('prev').disabled = ply() === 0; $('next').disabled = $('end').disabled = live();
}
function draw() {
  if (!S) return;
  showScreen();
  drawBoard(); drawPromo(); drawSides(); drawClocks(); drawTitle();
  if (preview() || L || D) { $('over').hidden = true; if (L) drawLesson(); else if (D) drawDrill(); return; }
  drawChat(); drawCoach(); drawEngine(); drawReview(); drawMoves(); drawActs(); drawOver();
  $('opening').textContent = S.opening || (S.moves.length ? 'Moves' : 'Starting position');
}
function applyPrefs() {
  boardEl.dataset.theme = prefs.theme;
  document.documentElement.style.setProperty('--slide', { off: '0s', fast: '.1s', normal: '.18s', slow: '.36s' }[prefs.speed]);
  $('mute').innerHTML = prefs.sound ? ICON.sound : ICON.mute; $('mute').setAttribute('aria-label', prefs.sound ? 'Turn sound off' : 'Turn sound on');
}
function redrawPieces() { if (drag) { endDrag(); sel = null; } shown.forEach((o) => o.el.remove()); shown = new Map(); }
function setPref(name, value) {
  prefs[name] = value; keep(); applyPrefs();
  if (name === 'pieces') redrawPieces();
  if (name === 'premove') premoves = [];
  if (name === 'chat' && S) { talk.typing = false; clearTimeout(talk.timer); talk.text = value ? speak(rival(), 'fill', talk) : ''; talk.mine = ''; }
  $('coach').dataset.key = ''; draw();
}
function drawTitle() {
  const [i, words] = { bots: ['play', 'Play bots'], options: ['play', 'Play bots'], practice: ['practice', 'Practise'], drill: ['practice', 'Practise'], games: ['analysis', 'Game analysis'], stats: ['stats', 'Your stats'], openings: ['openings', 'Openings'], lesson: ['openings', L ? lessonOf(L.id).name : ''], settings: ['settings', 'Settings'], game: review ? ['analysis', 'Game review'] : S?.free ? ['analysis', 'Analysis board'] : ['play', `You against ${S ? rival().name : 'a bot'}`] }[screen];
  const h = $('title'); if (h.dataset.key !== words) { h.dataset.key = words; h.innerHTML = ICON[i] + '<span></span>'; h.lastChild.textContent = words; }
  $('titleBack').hidden = !(['options', 'lesson', 'drill'].includes(screen) || (screen === 'game' && (review || S?.free || phone.matches)) || (MENU.includes(screen) && from));
  const back = MENU.includes(screen) ? { game: review ? 'Back to the review' : 'Back to the game', lesson: 'Back to the lesson', drill: 'Back to the position', options: 'Back to the game options' }[from] : 'Back'; $('titleBack').title = back; $('titleBack').setAttribute('aria-label', back);
  const on = screen === 'options' || (screen === 'game' && !review && !S?.free) ? 'bots' : screen === 'game' ? 'games' : screen === 'lesson' ? 'openings' : screen === 'drill' ? 'practice' : screen;
  document.querySelectorAll('#rail [data-go]').forEach((b) => b.classList.toggle('on', b.dataset.go === on && b.id !== 'me'));
}
// The big buttons under the moves depend on what can be done now.
function drawActs() {
  const small = phone.matches, last = ply() >= S.moves.length;
  const list = review === 'walk' ? [['walkKey', 'star', 'Next key move'], last ? ['walkEnd', 'check', 'Finish', true] : ['walkNext', 'next', 'Next', true]]
    : review ? [S.summary && S.moves.some((m, i) => m.by === 'you' && FAULTY.includes(S.grades[i]?.cls)) ? ['fix', 'target', innerWidth <= 1000 ? 'My mistakes' : 'Practise mistakes'] : ['new', 'play', 'New game'], ['walk', 'next', 'Start review', true]]
    : S.free ? [['back', 'undo', 'Take back'], ['more', 'search', 'New position']]
    : S.result ? [['new', 'play', 'New game'], S.guest ? ['more', 'analysis', 'All games'] : ['rematch', 'again', 'Rematch'], ['toReview', 'search', 'Review', true]]
    : [['resign', 'flag', small && 'Resign', false, 'Resign'], ['hint', 'bulb', small && 'Hint', false, 'Hint (H)'], ['back', 'undo', small && 'Undo', false, 'Take back']];
  const key = list.map((l) => l[0] + (l[2] || '')).join(), box = $('acts');
  box.classList.toggle('flat', small && !S.result && !review);
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.replaceChildren(...list.map(([id, i, words, main, tip]) => { const b = document.createElement('button'); b.id = id; b.innerHTML = ICON[i] + (words ? `<span>${words}</span>` : ''); if (main) b.className = 'go'; b.title = tip || ''; b.setAttribute('aria-label', words || tip); b.onclick = ACTS[id]; return b; }));
  }
  const off = { back: !S.moves.some((m) => m.by === 'you'), hint: !live() || !myTurn(), resign: !S.moves.length, walkKey: nextKey() === undefined || riding, walk: !S.summary };
  for (const id in off) if ($(id)) $(id).disabled = off[id];
}
// The card over the board when a game has just ended.
let overFor = '';
function drawOver() {
  const box = $('over'), on = overFor === S.id && S.result && screen === 'game' && !review && live();
  box.hidden = !on; if (!on) return;
  const draw = S.result.score === '1/2-1/2', won = !draw && (S.result.score === '1-0') === (S.you === 'w'), sum = S.summary, r = rival(), key = `${S.id} ${!!sum}`;
  if (box.dataset.key === key) return;
  if (box.dataset.key?.split(' ')[0] === S.id) box.style.animation = 'none'; else box.style.animation = '';
  box.dataset.key = key; box.className = won ? 'won' : '';
  const person = (html, name, acc, w) => `<div class="${w ? 'won' : ''}"><span class="face">${html}</span><b>${acc}</b><small>${name}</small></div>`, n = (...k) => k.reduce((t, x) => t + (sum?.you.count[x] || 0), 0);
  box.innerHTML = `<header><h2>${draw ? 'Draw' : won ? 'You won!' : `${r.name} won`}</h2><p>${reasonText(S.result).replace(/\.$/, '')}</p><button class="bare" aria-label="Close">${ICON.close}</button></header>
    <div class="versus">${person(myFace(), 'Your accuracy', sum ? pct(sum.you.accuracy) : '…', won)}${person(portrait(r, draw ? 'happy' : won ? 'worried' : 'joy'), 'Bot accuracy', sum ? pct(sum.rival.accuracy) : '…', !draw && !won)}</div>
    <div class="tally" title="Your best moves, mistakes and blunders"><span>${icon('best')}${n('best', 'great', 'brilliant')}</span><span>${icon('mistake')}${n('mistake', 'miss')}</span><span>${icon('blunder')}${n('blunder')}</span></div>
    <div class="do"><button class="go">Game review</button><div class="two"><button class="btn">New game</button><button class="btn">Rematch</button></div></div>`;
  const [close, rev, fresh, again] = box.querySelectorAll('button');
  close.onclick = () => { overFor = ''; drawOver(); }; rev.onclick = ACTS.toReview; fresh.onclick = ACTS.new; again.onclick = ACTS.rematch;
}

// ---------- the other panels ----------
let gameList = [], checks = null; // checks: how far the check of past games in the background is
const accuracyOf = (g) => (g.accuracy ? `, accuracy ${pct(g.accuracy[0])}` : g.guest ? ', not checked yet' : '');
async function freshAccuracy() { for (const g of await loadGames()) { const e = document.querySelector(`[data-game="${g.id}"] .acc2`); if (e) e.textContent = accuracyOf(g); } }
const MENU = ['openings', 'practice', 'games', 'stats', 'settings'];
const places = {}; // on a phone all screens scroll the same page: each keeps its own place
addEventListener('scroll', () => { places[document.body.dataset.screen] = scrollY; }, { passive: true });
function showScreen() {
  if (document.body.dataset.screen === screen) return;
  document.body.dataset.screen = screen; if (phone.matches) scrollTo(0, ['settings', 'options'].includes(screen) ? 0 : places[screen] || 0);
}
function open(name) {
  if (name === screen && name !== 'bots') return;
  if (drag) endDrag();
  // Settings can be opened in the middle of anything, and the back arrow returns there.
  if (!MENU.includes(name)) from = null;
  else if (screen === 'game' ? S && !waiting(S) : ['lesson', 'options'].includes(screen) || (screen === 'drill' && name === 'settings')) from = screen;
  if (L && name !== 'lesson' && !(name === 'settings' && from === 'lesson')) { endLesson(); if (from === 'lesson') from = null; }
  if (D && name !== 'drill' && !(name === 'settings' && from === 'drill')) { endDrill(); if (from === 'drill') from = null; }
  screen = name; sel = null; promoAsk = null; flipped = false; arrows = []; marks = [];
  if (FILL[name]) FILL[name]();
  draw(); if (name === 'game') { drawnPly = null; drawMoves(); }
}
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const check = (key, words, note = '') => { const l = el(`<label class="opt"><span>${words}${note && `<small>${note}</small>`}</span><input type="checkbox" role="switch"></label>`), i = l.querySelector('input'); i.checked = prefs[key]; i.onchange = () => setPref(key, i.checked); return l; };
const empty = (i, words, button, go) => { const d = el(`<div class="empty">${ICON[i]}<div>${words}</div><button class="go">${button}</button></div>`); d.querySelector('button').onclick = go; return d; };
const loadGames = async () => { const r = await call('games'); if (r) gameList = r.games; return gameList; };
const wonBy = (g) => (!g.result || g.result.score === '*' ? null : g.result.score === '1/2-1/2' ? 'draw' : (g.result.score === '1-0') === (g.you === 'w') ? 'won' : 'lost');
const TIMES = [['bullet', 'Bullet', [[60, 0], [60, 1], [120, 1]]], ['blitz', 'Blitz', [[180, 2], [300, 0], [300, 5]]], ['rapid', 'Rapid', [[600, 0], [900, 10], [1800, 0], [600, 5], [1200, 0], [3600, 0]]]];
const timeName = (t) => (!t ? 'No timer' : t.inc ? `${t.base / 60} + ${t.inc}` : `${t.base / 60} min`);
const waitFor = (ok) => new Promise((done) => { const t = setInterval(() => { if (ok()) { clearInterval(t); done(); } }, 40); setTimeout(() => clearInterval(t), 5000); });
async function openGame(id, then) { endDrill(); from = null; if (await call('open', { id })) { await waitFor(() => S.id === id); screen = 'game'; then?.(); draw(); } }

function drawColours() { // White, random or Black, on both choosing screens
  const king = (p, bg) => `<svg viewBox="0 0 45 45"><rect width="45" height="45" fill="${bg}"/>${pieceArt(p, 'flat', 'width="45" height="45"')}</svg>`;
  const list = [['w', 'Play White', king('K', '#d9d6d0')], ['r', 'Random colour', '<svg viewBox="0 0 45 45"><rect width="23" height="45" fill="#d9d6d0"/><rect x="22.5" width="22.5" height="45" fill="#57534f"/><text x="22.5" y="33" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" stroke="#2b2926" stroke-width="5" paint-order="stroke">?</text></svg>'], ['b', 'Play Black', king('k', '#8d8882')]];
  for (const box of document.querySelectorAll('.colours')) box.replaceChildren(...list.map(([c, words, art]) => { const x = el(`<button role="radio" aria-label="${words}" title="${words}" aria-checked="${opt.colour === c}" class="${opt.colour === c ? 'on' : ''}">${art}</button>`); x.onclick = () => { opt.colour = c; keep(); drawColours(); draw(); }; return x; }));
  const s = STARTS.find((x) => x.id === opt.start) || STARTS[0]; $('timeOpen').innerHTML = `${ICON.clock}<span>${timeName(opt.time)}</span>${ICON.down}`;
  $('optOpen').innerHTML = `${ICON.gear}<span>${s.id === 'standard' ? 'Options' : s.name}</span>`; $('optOpen').title = 'Starting position and other options'; $('optOpen').setAttribute('aria-label', `Options${s.id === 'standard' ? '' : `, ${s.name}`}`);
}
function drawTimes(box, picked) { // the time controls, on both choosing screens
  const same = (t) => (opt.time ? t && t.base === opt.time.base && t.inc === opt.time.inc : !t);
  const slot = (t, cls = '') => { const x = el(`<button class="btn ${cls} ${same(t) ? 'on' : ''}">${timeName(t)}</button>`); x.onclick = () => { opt.time = t; keep(); drawTimes(box, picked); drawColours(); picked(); draw(); }; return x; };
  box.replaceChildren(slot(null, 'none')); for (const [i, name, list] of TIMES) { const d = document.createElement('div'); d.append(...list.map(([base, inc]) => slot({ base, inc }))); box.append(el(`<h3>${ICON[i]}${name}</h3>`), d); }
}
function showTimes(on) { // under the bots: unfolds above the button, and folds when a time is picked
  $('quickTimes').hidden = !on; $('timeOpen').setAttribute('aria-expanded', on); if (on) drawTimes($('quickTimes'), () => showTimes(false));
}
const FILL = {
  openings: () => fillOpenings(),
  async bots() {
    const list = $('botList'), cont = $('resume'), going = running(S);
    cont.hidden = !going; if (going) { cont.innerHTML = `<span>Your game against ${botOf(S.bot).name}, move ${Math.ceil(S.moves.length / 2)}</span><b>Continue</b>`; }
    const pick = () => { $('pickTalk').innerHTML = talkBox(botOf(opt.bot), botOf(opt.bot).hello[0], true); list.querySelectorAll('[data-bot]').forEach((b) => { b.classList.toggle('on', b.dataset.bot === opt.bot); b.setAttribute('aria-pressed', b.dataset.bot === opt.bot); }); };
    list.innerHTML = GROUPS.map((g) => `<section class="group"><h3>${g.name} <small>${range(g.id)}</small></h3><p>${g.note}</p><div class="bots">${BOTS.filter((b) => b.group === g.id).map((b) => `<button data-bot="${b.id}">${portrait(b)}${b.name}<small>${b.rating}</small></button>`).join('')}</div></section>`).join('');
    list.onclick = (e) => { const b = e.target.closest('[data-bot]'); if (!b) return; if (opt.bot === b.dataset.bot && e.detail > 1) return $('startGame').click(); opt.bot = b.dataset.bot; keep(); pick(); draw(); };
    drawColours(); showTimes(false); pick(); list.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
    const beaten = new Set((await loadGames()).filter((g) => wonBy(g) === 'won').map((g) => g.bot)); // not in imported games
    list.querySelectorAll('[data-bot]').forEach((b) => { if (beaten.has(b.dataset.bot) && !b.querySelector('.beat')) b.append(el(`<span class="beat" title="You have beaten ${botOf(b.dataset.bot).name}">${ICON.cup}</span>`)); });
  },
  options() {
    const b = botOf(opt.bot); $('optTalk').innerHTML = talkBox(b, b.hello[1] || b.hello[0], true);
    drawColours();
    const body = $('optBody'), top = document.createElement('div'); top.className = 'times';
    let unfolded = true; // always open at first, so every choice can be seen
    const toggle = () => { const t = $('optToggle'); t.setAttribute('aria-expanded', unfolded); t.innerHTML = `${ICON.clock}<span>${timeName(opt.time)}</span>${ICON.down}`; top.hidden = !unfolded; };
    $('optToggle').onclick = () => { unfolded = !unfolded; toggle(); };
    drawTimes(top, toggle); toggle();
    const drop = el('<div class="drop"><button class="btn" aria-expanded="false"></button><div class="menu"></div></div>'), fen = el('<label class="opt fen"><input class="field" placeholder="Paste a position in FEN" aria-label="Position in FEN" spellcheck="false"></label>');
    const names = () => { const s = STARTS.find((x) => x.id === opt.start) || STARTS[0]; drop.firstChild.innerHTML = `${ICON.board}<span>${s.name}</span>${ICON.down}`; fen.hidden = opt.start !== 'fen'; let last = ''; drop.lastChild.innerHTML = STARTS.map((x) => `${x.group !== last ? `<h4>${last = x.group}</h4>` : ''}<button data-start="${x.id}">${x.name}${x.id === opt.start ? ICON.check : ''}</button>`).join(''); };
    drop.firstChild.onclick = () => { const on = drop.classList.toggle('open'); drop.firstChild.setAttribute('aria-expanded', on); if (on) drop.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    drop.lastChild.onclick = (e) => { const id = e.target.closest('[data-start]')?.dataset.start; if (!id) return; opt.start = id; keep(); names(); drop.classList.remove('open'); draw(); };
    const field = fen.querySelector('input'); field.value = opt.fen; field.oninput = () => { opt.fen = field.value.trim(); keep(); draw(); };
    names();
    body.replaceChildren(top, drop, fen, check('chat', 'Bot chat'), check('evalbar', 'Evaluation bar'), check('threats', 'Threat arrows', 'Red: what you would lose if you ignored it'), check('suggest', 'Suggestion arrows', 'Green: the three best moves'), check('grades', 'Move feedback'), check('engine', 'Engine lines'));
  },
  async games() {
    const list = await loadGames(), body = $('gamesBody'); drawAccounts();
    for (const id of picked) if (!list.some((g) => g.id === id)) picked.delete(id);
    if (!list.length) { picking = false; return body.replaceChildren(empty('games', 'Games you finish or leave show up here, ready to review or continue.', 'Play a game', () => open('bots'))); }
    const head = el(`<div class="listhead"><h3>Your games <small>${list.length}</small></h3></div>`), tool = (words, fn, cls = '') => { const x = el(`<button class="link ${cls}">${words}</button>`); x.onclick = fn; head.append(x); return x; };
    if (picking) {
      tool(picked.size === list.length ? 'Select none' : 'Select all', () => { if (picked.size === list.length) picked.clear(); else list.forEach((g) => picked.add(g.id)); FILL.games(); });
      tool(picked.size ? `Delete ${picked.size}` : 'Delete', () => dropGames([...picked]), 'bad').disabled = !picked.size;
      tool('Done', () => { picking = false; picked.clear(); FILL.games(); });
    } else tool('Select', () => { picking = true; FILL.games(); });
    body.replaceChildren(head, ...list.map((g) => {
      const b = playerOf(g), w = wonBy(g), date = g.guest ? (g.played ? day(g.played) : 'Imported') : when(g.id).replace(/,([^,]*)$/, '<em>,$1</em>'), row = el(`<div data-game="${g.id}" class="card game ${picked.has(g.id) ? 'picked' : ''}"><button class="open" ${picking ? `role="checkbox" aria-checked="${picked.has(g.id)}"` : ''}>${g.free ? `<span class="av board">${ICON.board}</span>` : portrait(b)}<span><strong><b>${b.name}</b> <small>${b.rating || ''}</small></strong><small>${date}, ${movesOf(g.moves)}${g.clock ? `, ${timeName(g.clock)}` : ''}<em class="acc2">${accuracyOf(g)}</em><br>${g.opening || (g.own ? 'Own position' : 'No named opening')}</small></span><span class="tag ${w || ''}">${{ won: 'Won', lost: 'Lost', draw: 'Draw' }[w] || (g.guest || g.free ? 'Open' : 'Continue')}</span></button>${picking ? `<span class="tick">${ICON.check}</span>` : `<button class="bare bin" title="Delete this game" aria-label="Delete the game against ${b.name}">${ICON.trash}</button>`}</div>`);
      row.firstChild.onclick = () => { if (picking) { if (!picked.delete(g.id)) picked.add(g.id); return FILL.games(); } openGame(g.id, () => { if (g.result) { review = 'summary'; overFor = ''; } }); };
      if (!picking) row.lastChild.onclick = () => dropGames([g.id], row);
      return row;
    }));
  },
  async practice() {
    const body = $('practiceBody'), r = await call('practice'); if (!r || screen !== 'practice') return;
    checks = r.checking; spots = r;
    drawPractice(body);
  },
  async stats() {
    const list = (await loadGames()).filter((g) => g.result), body = $('statsBody'), n = (k, l = list) => l.filter((g) => wonBy(g) === k).length;
    if (!list.length) return body.replaceChildren(empty('stats', 'Finish a game to start your record.', 'Play a game', () => open('bots')));
    const acc = list.filter((g) => g.accuracy?.[0] != null).map((g) => g.accuracy[0]), best = BOTS.findLast((b) => list.some((g) => g.bot === b.id && wonBy(g) === 'won')), guests = list.filter((g) => g.guest);
    const share = [['won', '#81b64c', 'won'], ['draw', '#a5a29d', 'drawn'], ['lost', '#d0574a', 'lost']];
    body.innerHTML = `<div class="nums"><div><b>${list.length}</b><span>${list.length === 1 ? 'game' : 'games'}</span></div><div><b>${acc.length ? pct(acc.reduce((a, b) => a + b, 0) / acc.length) : '–'}</b><span>average accuracy</span></div><div><b>${best ? best.rating : '–'}</b><span>${best ? `best win, ${best.name}` : 'no bot beaten yet'}</span></div></div>
      <div class="share">${share.map(([k, c]) => (n(k) ? `<i style="flex:${n(k)};background:${c}"></i>` : '')).join('')}</div><div class="keys">${share.map(([k, c, w]) => `<span style="--c:${c}">${n(k)} ${w}</span>`).join('')}</div>`
      + [...BOTS, COACH].filter((b) => list.some((g) => g.bot === b.id)).reverse().map((b) => { const l = list.filter((g) => g.bot === b.id); return `<div class="card">${portrait(b)}<span><strong>${b.name} <small>${b.rating || ''}</small></strong><small>${l.length} ${l.length === 1 ? 'game' : 'games'}</small></span><span>${n('won', l)} won, ${n('draw', l)} drawn, ${n('lost', l)} lost</span></div>`; }).join('')
      + (guests.length ? `<div class="card">${portrait({ guest: true, name: 'Imported' })}<span><strong>Imported games</strong><small>${guests.length} ${guests.length === 1 ? 'game' : 'games'}</small></span><span>${n('won', guests)} won, ${n('draw', guests)} drawn, ${n('lost', guests)} lost</span></div>` : '');
  },
  settings() {
    const set = (name, ...kids) => { const s = el(`<section class="set"><h3>${name}</h3></section>`); s.append(...kids); return s; };
    const picks = (key, list) => { const d = el('<div class="swatches"></div>'); d.append(...list.map(([v, name, art, attrs = '']) => { const b = el(`<button class="pick ${prefs[key] === v ? 'on' : ''}" ${attrs} title="${name}" aria-label="${name}" aria-pressed="${prefs[key] === v}"><span class="art">${art}</span>${key === 'icon' ? '' : `<small>${name}</small>`}</button>`); b.onclick = () => { setPref(key, v); FILL.settings(); }; return b; })); return d; };
    const tile = '<svg viewBox="0 0 2 2"><path fill="var(--light)" d="M0 0h2v2H0z"/><path fill="var(--dark)" d="M1 0h1v1H1zM0 1h1v1H0z"/></svg>', wood = '<svg viewBox="0 0 90 90"><path fill="var(--light)" d="M0 0h90v90H0z"/><path fill="var(--dark)" d="M45 0h45v45H45zM0 45h45v45H0z"/>' + grain(2).replace(/<\/?svg[^>]*>/g, '') + '</svg>';
    const name = el('<label class="opt"><span>Your name</span><input class="field" maxlength="24" style="width:190px"></label>'), f = name.querySelector('input'); f.value = prefs.name; f.onchange = () => setPref('name', f.value.trim() || 'You');
    const speed = el('<div class="opt"><span>Piece movement</span><div class="seg"></div></div>'); speed.lastChild.append(...['off', 'fast', 'normal', 'slow'].map((v) => { const b = el(`<button class="${prefs.speed === v ? 'on' : ''}">${cap(v)}</button>`); b.onclick = () => { setPref('speed', v); FILL.settings(); }; return b; }));
    $('settingsBody').replaceChildren(
      set('You', name, picks('icon', [...'pnbrqk'].map((t) => [t, cap(NAME[t]), `<svg viewBox="0 0 45 45"><rect width="45" height="45" fill="#8aa0ad"/>${pieceArt(t.toUpperCase(), prefs.pieces, 'width="45" height="45"')}</svg>`]))),
      set('Board', picks('theme', Object.entries(THEMES).map(([t, [name]]) => [t, name, t === 'workshop' ? wood : tile, `data-theme="${t}"`])), check('coords', 'Coordinates'), check('legal', 'Show legal moves')),
      set('Pieces', picks('pieces', Object.entries(SETS).map(([k, v]) => [k, v.name, `<svg viewBox="0 0 90 45"><path fill="var(--light)" d="M0 0h45v45H0z"/><path fill="var(--dark)" d="M45 0h45v45H45z"/>${pieceArt('n', k, 'width="45" height="45"')}${pieceArt('N', k, 'x="45" width="45" height="45"')}</svg>`, `data-theme="${prefs.theme}" data-wide`])), speed, check('premove', 'Enable premoves', touch.matches ? 'Move while the bot thinks. Tap an empty square to cancel' : 'Move while the bot thinks. Right-click to cancel'), check('autoqueen', 'Always promote to a queen')),
      set('During the game', check('chat', 'Bot chat'), check('grades', 'Move feedback', 'Rates and explains each move'), check('evalbar', 'Evaluation bar'), check('threats', 'Threat arrows', 'Red: what you would lose if you ignored it'), check('suggest', 'Suggestion arrows', 'Green: the three best moves'), check('engine', 'Engine lines')),
      set('Practise', check('playon', 'Play on after the right move', 'When the point of a move only shows later')),
      set('Sound', check('sound', 'Move sounds'), check('voice', 'Read feedback aloud')),
      set('Good to know', el(`<p class="lead">${touch.matches ? 'Drag a piece, or tap it and then a square. Tap a move below the board to look back at it, and Resume to play on. A premove waits in red until it is your turn. The menu at the top right flips the board.' : 'Drag with the right button to draw arrows, right-click to mark a square, and hold Shift, Ctrl or Alt for other colours. A premove waits in red until it is your turn. Arrow keys step through the game, F flips the board and H gives a hint.'} Bot ratings are estimates and are not the same as ratings on a website.</p>`)));
  },
};
// ---------- practice: the list ----------
const FAULTS = { hanging: 'Pieces left open', tactic: 'Allowed tactics', mated: 'Allowed checkmates', capture: 'Missed captures', fork: 'Missed forks', matemiss: 'Missed checkmates', missed: 'Missed chances', position: 'Positional mistakes' };
let spots = { todo: [], done: [] }; const wide = { todo: false, done: false };
const isKind = (x, k) => k === 'all' || x.kind === k || (k === 'opening' && x.phase === 'opening');
const shownSpots = (part) => spots[part].filter((x) => isKind(x, prefs.faults));
const spotNo = (x) => { const f = x.fen.split(' '); return `Move ${f[5]}, ${f[1] === 'w' ? 'White' : 'Black'} to play`; };
function drawPractice(body) {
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
      const c = el(`<div class="spot"><button class="pickspot">${mini(x.fen, x.you === 'b', x.last)}<div>${icon(x.cls)}${CLASS[x.cls][4]}</div><small>${spotNo(x)}<br>${part === 'done' ? `Solved ${x.solved.helped ? 'with a clue' : x.solved.tries > 1 ? `in ${x.solved.tries} tries` : 'at once'}` : 'against '}</small></button><button class="bare binspot" title="Delete this position" aria-label="Delete this position">${ICON.trash}</button></div>`);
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
  D = { all: list, list: list.slice(0, ROUND), i: 0, back, was: { review, at }, results: [] };
  at = null; review = null; retry = null; premoves = []; sent = null; show = null; sel = null; promoAsk = null; arrows = []; marks = []; flipped = false;
  drillLoad();
}
async function drillGame() { // the positions of the game under review
  const r = await call('practice'); if (!r) return; spots = r;
  const mine2 = (l) => l.filter((x) => x.id === S.id), list = mine2(r.todo).length ? mine2(r.todo) : mine2(r.done);
  if (list.length) startDrill(list.sort((a, b) => a.ply - b.ply), 'game'); else toast('You deleted the positions of this game from Practise. You can still use Retry on a move.');
}
function endDrill() { if (!D) return; clearTimeout(drillTimer); const { was } = D; D = null; S = G; sel = null; show = null; arrows = []; marks = []; flipped = false; promoAsk = null; if (drag) endDrag(); review = was.review; at = was.at !== null && was.at < G.fens.length - 1 ? was.at : null; }
function leaveDrill() { const to = D.back; if (to === 'game') { endDrill(); screen = 'game'; drawnPly = null; draw(); } else open('practice'); }
async function drillLoad() {
  const mine2 = D, x = D.list[D.i]; clearTimeout(drillTimer);
  Object.assign(D, { x, info: null, moves: [], stage: 'load', clue: 0, tries: 0, helped: false, shown: false, note: null, answer: null, first: null });
  const info = await call('spot', { id: x.id, ply: x.ply }); if (D !== mine2) return;
  if (!info) { D.list.splice(D.i, 1); if (D.i < D.list.length) return drillLoad(); return D.results.length ? drillEnd() : leaveDrill(); }
  D.info = info; D.clues = info.clues; D.best = info.best;
  screen = 'drill'; hop = true; drillPlace(!!info.before); draw(); hop = false;
  document.querySelector('[data-name=drill] .flow').scrollTop = 0;
  // The opponent's last move is played on the board, so it is clear what just happened.
  if (info.before) drillTimer = setTimeout(() => { D.stage = 'think'; drillPlace(); moveSound(S.moves.at(-1).san); draw(); }, 520); else { D.stage = 'think'; drillPlace(); draw(); }
}
function drillPlace(early) { // the position in the shape the board expects; early: before the opponent's last move
  const { info, x } = D, g = new Chess(info.before ? info.before.fen : info.fen), fens = [g.fen()], list = [], grades = [];
  if (!early) for (const m of [...(info.before ? [info.before.uci] : []), ...D.moves]) { const k = g.parse(m); list.push({ san: g.san(k), uci: m, by: (g.turn ? 'b' : 'w') === info.you ? 'you' : 'rival' }); g.make(k); fens.push(g.fen()); grades.push(null); }
  const mineAt = list.findLastIndex((m) => m.by === 'you'); if (D.note && mineAt >= 0) grades[mineAt] = { cls: D.note.best ? 'best' : D.note.cls };
  const turn = g.turn ? 'b' : 'w', on = D.stage === 'think' && turn === info.you;
  S = { id: 'drill', pos: 0, you: info.you, bot: x.bot, guest: x.guest, lesson: null, turn: on || g.inCheck() ? turn : 'none', fens, moves: list, grades, evals: [], threats: [], best: null, result: null, summary: null, opening: '', check: g.inCheck(), clock: null, legal: on ? g.moves().map(uci) : [] };
}
async function drillMove(m) {
  const mine2 = D, before = [...D.moves]; if (D.stage !== 'think') return;
  Object.assign(D, { stage: 'check', note: null, moves: [...before, m] }); sel = null; drillPlace(); moveSound(S.moves.at(-1).san); draw();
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
function drillHint() { if (D.stage !== 'think') return; D.helped = true; if (D.clue < 2) { D.clue++; return draw(); } drillShow(); }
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
  const r = await call('practice'); if (D !== mine2 || !r) return; spots = r; D.rest = shownSpots('todo'); draw();
}
const drillOn = () => ({ wrong: drillRetry, done: drillNext, shown: drillNext, end: () => leaveDrill() }[D.stage]?.());
const drillMarks = () => (D.stage === 'think' && D.clue > 1 && !drag?.moving ? [D.clues.sq] : []);
const drillArrows = () => (D.stage === 'wrong' && D.note?.reply ? [[D.note.reply.uci.slice(0, 2), D.note.reply.uci.slice(2, 4), ARROW.threat, .85]] : []);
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
function drawDrill() {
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
  const link = line && D.back !== 'game' ? btn('See it in the game', () => openGame(x.id, () => { overFor = ''; review = 'walk'; go(x.ply + 1); }), 'link') : null;
  $('drillMore').replaceChildren(...[facts2, line, link].filter(Boolean)); $('drillMore').hidden = stage === 'end';
}
function mini(fen, black, last) { // a small still board
  const spot = (sq) => { const f = FILES.indexOf(sq[0]), r = sq[1] - 1; return black ? [7 - f, r] : [f, 7 - r]; };
  const dark = Array.from({ length: 32 }, (_, i) => { const y = i >> 2, x = (i % 4) * 2 + 1 - (y % 2); return `M${x} ${y}h1v1h-1z`; }).join('');
  return `<svg class="mini" data-theme="${prefs.theme}" viewBox="0 0 8 8" aria-hidden="true"><path fill="var(--light)" d="M0 0h8v8H0z"/><path fill="var(--dark)" d="${dark}"/>${last ? [last.slice(0, 2), last.slice(2, 4)].map((q) => { const [x, y] = spot(q); return `<rect x="${x}" y="${y}" width="1" height="1" fill="rgb(var(--hi))" opacity=".5"/>`; }).join('') : ''}${[...grid(fen)].map(([q, p]) => { const [x, y] = spot(q); return pieceArt(p, prefs.pieces, `x="${x}" y="${y}" width="1" height="1"`); }).join('')}</svg>`;
}

// Centring can put the board on half a pixel, which softens every edge. One pixel of margin puts it right.
new ResizeObserver(() => { const p = document.querySelector('.play'); p.style.marginLeft = ''; if (p.offsetWidth && Math.abs((p.getBoundingClientRect().x % 1) - .5) < .1) p.style.marginLeft = '1px'; }).observe($('main'));

// ---------- mouse and touch ----------
function under(e) {
  const r = $('squares').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
  if (x < 0 || y < 0 || x > 7 || y > 7) return null;
  return isBlack() ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y);
}
function carry(e) {
  const r = $('squares').getBoundingClientRect(), s = r.width / 8;
  drag.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px)`;
}
function hold() { // keeps the held piece on top, also when the board was redrawn in the meantime
  const o = shown.get(drag.sq); if (o && o.el !== drag.el) { drag.el.classList.remove('drag'); drag.el = o.el; }
  drag.el.classList.add('drag'); boardEl.classList.add('carrying');
}
function endDrag() { if (!drag) return; const { el } = drag; drag = null; boardEl.classList.remove('carrying'); requestAnimationFrame(() => { if (drag?.el !== el || !drag.moving) el.classList.remove('drag'); }); }
const drawColour = (e) => (e.shiftKey ? ARROW.shift : e.ctrlKey ? ARROW.ctrl : e.altKey ? ARROW.alt : null);
boardEl.addEventListener('contextmenu', (e) => e.preventDefault());
boardEl.addEventListener('pointerdown', (e) => {
  if (!S || preview() || e.target.closest('#promo, #over')) return;
  const sq = under(e); if (!sq) return;
  if (promoAsk) { promoAsk = null; draw(); return; }
  if (e.button === 2) {
    if (drag) { endDrag(); sel = null; draw(); return; }
    if (clearPremoves()) return;
    rdrag = { sq, over: sq, colour: drawColour(e) || ARROW.plain, mark: drawColour(e) || '#eb6150' }; boardEl.setPointerCapture(e.pointerId); return;
  }
  if (e.button) return;
  if (arrows.length || marks.length) { arrows = []; marks = []; }
  if (sel && sel !== sq && commit(sel, sq)) return;
  const was = sel;
  if (retry ? targets(sq).length : (live() || S.free) && !S.result && !review && mine(shownGrid().get(sq))) {
    sel = sq; show = null; draw();
    drag = { sq, was, el: shown.get(sq).el, x: e.clientX, y: e.clientY, moving: false, over: null };
    boardEl.setPointerCapture(e.pointerId);
  } else { sel = null; if (e.pointerType !== 'touch' || !clearPremoves()) draw(); } // a finger has no right button: a tap beside the pieces cancels premoves
});
// Pressing the right button during a left drag arrives as a move with a new button.
boardEl.addEventListener('pointermove', (e) => {
  if (rdrag) { const o = under(e); if (o !== rdrag.over) { rdrag.over = o; drawArrows(); } return; }
  if (!drag) return;
  if (e.buttons & 2) { endDrag(); sel = null; draw(); return; }
  if (!drag.moving && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
  drag.moving = true; drag.x2 = e.clientX; drag.y2 = e.clientY; hold();
  const o = under(e);
  if (o !== drag.over) { squares[drag.over]?.classList.remove('over'); squares[o]?.classList.add('over'); drag.over = o; }
  carry(e);
});
boardEl.addEventListener('pointerup', (e) => {
  if (document.activeElement?.classList.contains('sq')) document.activeElement.blur(); // no keyboard outline after a click
  if (rdrag) {
    const { sq, over, colour, mark } = rdrag; rdrag = null;
    if (over === sq) { const i = marks.findIndex(([s]) => s === sq), same = i >= 0 && marks[i][1] === mark; if (i >= 0) marks.splice(i, 1); if (!same) marks.push([sq, mark]); }
    else if (over) { const i = arrows.findIndex(([a, b]) => a === sq && b === over), same = i >= 0 && arrows[i][2] === colour; if (i >= 0) arrows.splice(i, 1); if (!same) arrows.push([sq, over, colour]); }
    draw(); return;
  }
  if (!drag) return;
  const d = drag, sq = under(e);
  endDrag();
  if (d.moving) { if (!(sq && sq !== d.sq && commit(d.sq, sq))) { if (sq !== d.sq) sel = null; draw(); } }
  else { if (d.was === d.sq) sel = null; draw(); }
});
for (const kind of ['pointercancel', 'lostpointercapture']) boardEl.addEventListener(kind, () => { rdrag = null; endDrag(); if (S) draw(); });
// Keyboard: Enter or Space on a square. Real clicks are handled above.
boardEl.addEventListener('click', (e) => {
  const sq = e.target.closest('.sq')?.dataset.sq;
  if (!sq || e.detail || !S || preview()) return;
  if (sel && sel !== sq && commit(sel, sq)) return;
  sel = sel !== sq && targets(sq).length ? sq : null; draw();
});
// The tap that puts the pawn on the last square also clicks what opens under the finger, so only a press that starts here counts.
$('promo').onpointerdown = () => { if (promoAsk) promoAsk.pressed = true; };
$('promo').onclick = (e) => { const t = e.target.closest('button')?.dataset.p, p = promoAsk; if (!t || !p || (e.detail && !p.pressed)) return; promoAsk = null; p.finish(p.a + p.b + t); };

// ---------- controls ----------
let hop = false, ride = 0, riding = false; // hop: a jump, not a move; ride: moves played by themselves on the way to a key move
function go(n) {
  const was = ply(); ride++; riding = false; at = n >= S.fens.length - 1 ? null : Math.max(0, n);
  sel = null; show = null; promoAsk = null; retry = null; arrows = []; marks = [];
  if (review === 'summary') review = 'walk';
  if (n < S.fens.length - 1) overFor = '';
  if (ply() === was + 1) moveSound(S.moves[was].san);
  hop = Math.abs(ply() - was) > 2; draw(); hop = false;
}
const rest = (ms) => new Promise((r) => setTimeout(r, ms));
// Plays the moves up to a later one at a brisk pace, so the board never jumps. From far away it skips ahead first.
async function rideTo(n) {
  const far = n - ply(); if (far < 2 || prefs.speed === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return go(n);
  go(far > 12 ? n - 6 : ply()); const mine = ride; riding = true; $('main').dataset.riding = '';
  const left = n - ply(), pace = left > 7 ? 130 : 190;
  if (far > 12) await rest(420);
  while (mine === ride && ply() < n - 1) { at = ply() + 1; draw(); await rest(ply() < n - 1 ? pace : 430); }
  if (mine === ride) go(n);
  if (!riding) delete $('main').dataset.riding;
}
const takeBack = () => { at = null; review = null; retry = null; premoves = []; sent = null; show = null; send('takeback'); };
$('moves').onclick = (e) => { const p = e.target.closest('button')?.dataset.ply; if (p) go(+p); };
$('first').onclick = () => go(0); $('prev').onclick = () => go(ply() - 1); $('next').onclick = () => go(ply() + 1); $('end').onclick = () => go(1e9);
$('flip').onclick = () => { flipped = !flipped; draw(); };
function hint() {
  const b = S.best; if (!b) return;
  hintStep = Math.min(2, hintStep + 1);
  const a = b.uci.slice(0, 2), name = NAME[grid(S.fens.at(-1)).get(a).toLowerCase()];
  show = hintStep === 1 ? { marks: [a], text: `Look at your ${name} on ${a}. Press the bulb again to see the move.` } : { arrows: [[a, b.uci.slice(2, 4), ARROW.best]], text: `Try ${b.line[0]}.` };
  draw();
}
async function startGame(who, colour, more) {
  endLesson(); endDrill(); from = null;
  const you = colour === 'r' ? (Math.random() < .5 ? 'w' : 'b') : colour;
  if (await send('new', { you, bot: who, ...more })) { screen = 'game'; draw(); }
}
const ACTS = {
  resign: () => $('resignDlg').showModal(), back: () => takeBack(), hint,
  walk: () => startWalk(), walkNext: () => go(ply() + 1), walkKey: () => { const k = nextKey(); if (k !== undefined) rideTo(k + 1); }, walkEnd: () => toSummary(), fix: () => drillGame(),
  new: () => open('bots'), toReview: () => { overFor = ''; review = 'summary'; draw(); },
  more: () => { if (review) endReview(); open('games'); },
  rematch: () => startGame(S.bot, S.you === 'w' ? 'b' : 'w', { time: S.clock && { base: S.clock.base, inc: S.clock.inc }, lesson: S.lesson }),
};
$('startGame').onclick = () => startGame(opt.bot, opt.colour, { time: opt.time, start: opt.start, ...(opt.start === 'fen' && { fen: opt.fen }) });
$('choose').onclick = () => $('startGame').click(); $('optOpen').onclick = () => open('options'); $('timeOpen').onclick = () => showTimes($('quickTimes').hidden); $('resume').onclick = () => open('game');
$('titleBack').onclick = () => (MENU.includes(screen) ? open(from || 'game') : screen === 'options' ? open('bots') : screen === 'lesson' ? (L.stage === 'intro' ? open('openings') : openLesson(L.id, L.mode)) : screen === 'drill' ? leaveDrill() : review === 'walk' ? toSummary() : review ? (endReview(), open('games')) : S.free ? open('games') : open('bots'));
addEventListener('keydown', (e) => {
  if (L && screen === 'lesson' && !e.ctrlKey && !e.metaKey && !e.altKey) { const k = { ArrowLeft: lessonBack, ArrowRight: lessonShow, h: lessonHint, f: () => $('flip').click() }[e.key]; if (k) { e.preventDefault(); k(); } return; }
  if (D && screen === 'drill' && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]')) { const k = { ' ': drillOn, Enter: drillOn, ArrowRight: drillOn, h: drillHint, f: () => $('flip').click() }[e.key]; if (k && !(/^( |Enter)$/.test(e.key) && e.target.closest('button'))) { e.preventDefault(); k(); } return; }
  if (!S || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape' && MENU.includes(screen) && from) return open(from);
  if (screen !== 'game') return;
  const k = { ArrowLeft: () => go(ply() - 1), ArrowRight: () => go(ply() + 1), ' ': () => (review === 'walk' && ply() < S.moves.length ? go(ply() + 1) : null), ArrowUp: () => go(0), ArrowDown: () => go(1e9),
    Escape: () => { promoAsk = null; sel = null; show = null; if (!clearPremoves()) draw(); }, f: () => $('flip').click(), h: () => $('hint')?.disabled === false && hint() }[e.key];
  if (e.key === ' ' && e.target.closest('button')) return;
  if (k && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); k(); }
});
const when = (id) => { const [y, m, d, h, min] = id.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, h, min)).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
const day = (d) => { const [y, m = 1, n = 1] = d.split('-').map(Number); return new Date(y, m - 1, n).toLocaleDateString([], { year: 'numeric', month: 'short', ...(d.length > 7 && { day: 'numeric' }) }); };
$('resignYes').onclick = () => { $('resignDlg').close(); send('resign'); };
$('gear').onclick = () => open('settings'); $('mute').onclick = () => setPref('sound', !prefs.sound);
$('download').onclick = () => { // the game as PGN, for other chess programs
  const f = S.fens[0].split(' '), name = (c) => (c === S.you ? prefs.name : rival().name + (S.guest ? '' : ' (bot)')), tag = (k, v) => `[${k} "${String(v).replace(/["\\]/g, '')}"]`;
  const tags = [tag('Event', S.guest ? 'Imported game' : S.free ? 'Analysis' : 'Training game'), tag('Site', S.guest ? '?' : 'Home'), tag('Date', S.guest ? (S.played ? [...S.played.split('-'), '??', '??'].slice(0, 3).join('.') : '????.??.??') : S.id.slice(0, 10).replaceAll('-', '.')), tag('Round', '-'), tag('White', name('w')), tag('Black', name('b')), tag('Result', S.result?.score || '*'), ...(S.guest?.rating ? [tag(S.you === 'w' ? 'BlackElo' : 'WhiteElo', S.guest.rating)] : []), ...(S.fens[0] === START ? [] : [tag('SetUp', '1'), tag('FEN', f.join(' '))])];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`${tags.join('\n')}\n\n${S.moves.length ? numberedLine(S.fens[0], S.moves.map((m) => m.san)) : ''} ${S.result?.score || '*'}\n`], { type: 'application/x-chess-pgn' })); a.download = `chess-${S.id}.pgn`; a.click(); URL.revokeObjectURL(a.href);
};
for (const [id, i] of [['first', 'first'], ['prev', 'prev'], ['next', 'next'], ['end', 'last'], ['download', 'download'], ['flip', 'flip'], ['gear', 'gear'], ['titleBack', 'back']]) $(id).innerHTML = ICON[i];
for (const b of document.querySelectorAll('#rail [data-go]')) {
  if (b.id !== 'me') { const words = { bots: 'Play', openings: 'Openings', practice: 'Practise', games: 'Analysis', stats: 'Stats', settings: 'Settings' }[b.dataset.go]; b.innerHTML = `${ICON[{ bots: 'play', games: 'analysis' }[b.dataset.go] || b.dataset.go]}<span>${words}</span>`; b.title = words; }
  // Play goes back to a running game first, and from there to the bots.
  b.onclick = () => (b.dataset.go === 'bots' && screen !== 'game' && screen !== 'options' && running(G) ? (review = null, open('game')) : open(b.dataset.go));
}
// On a phone these sit behind the button at the top right.
$('titleMenu').innerHTML = ICON.menu; $('titleMenu').onclick = () => { $('menuList').children[1].lastChild.textContent = prefs.sound ? 'Turn sound off' : 'Turn sound on'; $('menuDlg').showModal(); };
$('menuList').replaceChildren(...[['flip', 'Flip the board', () => $('flip').click()], ['sound', 'Sound on or off', () => $('mute').click()], ['download', 'Download as PGN', () => $('download').click()], ['play', 'New game', () => open('bots')], ['gear', 'Settings', () => open('settings')]].map(([i, words, fn]) => { const b = el(`<button>${ICON[i]}<span>${words}</span></button>`); b.onclick = () => { $('menuDlg').close(); fn(); }; return b; }));
$('menuDlg').onclick = (e) => { if (e.target === $('menuDlg')) $('menuDlg').close(); };
// A phone shows the opponent's words above the board, and the moves in one line between two arrows.
function arrange() {
  const small = phone.matches; document.body.toggleAttribute('data-phone', small);
  const title = document.querySelector('.title');
  if (small) { $('main').prepend(title); document.querySelector('.play').prepend($('chat')); $('prev').after($('moves')); $('flow').prepend($('chips')); }
  else { document.querySelector('.panel').prepend(title); $('flow').prepend($('chat'), $('chips')); $('flow').append($('moves')); }
  drawnPly = null; if (S) draw();
}
phone.addEventListener('change', arrange);
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()));

// ---------- opening lessons ----------
// L: { id, mode, line, i, stage, hint, slip, clean, skip, move }. i counts the moves on the board.
// stage: intro, learn (told and shown), recall (from memory), end (a line is finished).
const done = (id, mode) => progress[`${id} ${mode}`] || { seen: [], mem: [] };
const lineNow = () => course(L.id, L.mode).lines[L.line];
const colourName = (i) => (i % 2 ? 'Black' : 'White');
let lessonTimer = 0;
function place2(moves) { // the lesson position in the shape the board expects
  const you = course(L.id, L.mode).side, g = new Chess(START), fens = [g.fen()], list = [];
  for (const m of moves) { const x = g.parse(m); list.push({ san: g.san(x), uci: uci(x), by: (g.turn ? 'b' : 'w') === you ? 'you' : 'rival' }); g.make(x); fens.push(g.fen()); }
  const turn = g.turn ? 'b' : 'w', on = ['learn', 'recall'].includes(L.stage) && !L.skip && L.i < lineNow().moves.length;
  S = { id: 'lesson', pos: 0, you, bot: 'coach', lesson: null, turn: on ? turn : 'none', fens, moves: list, grades: [], evals: [], threats: [], best: null, result: null, summary: null, opening: '', check: g.inCheck(), clock: null, legal: on && turn === you ? g.moves().map(uci) : [] };
  if (g.inCheck()) S.turn = turn;
}
const sharedBy = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
function keyMoves(o) { // the moves most lines of an opening share: its picture in the list
  if (o.key) return o.key.split(' ');
  const all = course(o.id, 'learn').lines.map((l) => l.moves);
  let best = all[0].slice(0, 1);
  for (const m of all) for (let n = best.length + 1; n <= m.length; n++) if (all.filter((x) => sharedBy(x, m) >= n).length > all.length / 2) best = m.slice(0, n); else break;
  return best;
}
function openLesson(id, mode, line = null, stage = 'learn') { // without a line: the overview
  clearTimeout(lessonTimer); endDrill();
  if (!L && G?.clock && !G.result && G.moves.length > 1) toast('Your game clock keeps running during the lesson.');
  at = null; review = null; retry = null; premoves = []; sent = null; show = null; sel = null; promoAsk = null; arrows = []; marks = []; flipped = false; from = null;
  screen = 'lesson'; showScreen();
  if (line === null) { L = { id, mode, line: 0, i: 0, stage: 'intro' }; place2(keyMoves(lessonOf(id))); draw(); return; }
  const lines = course(id, mode).lines;
  L = { id, mode, line, i: 0, stage, hint: 0, slip: '', clean: true };
  // A line that starts like an earlier one is played up to the point where they part.
  L.skip = stage === 'learn' ? Math.max(0, ...lines.slice(0, line).map((l) => sharedBy(l.moves, lines[line].moves))) : 0;
  L.parted = L.skip; if (L.skip < 2) L.skip = L.parted = 0;
  place2([]); draw(); lessonTimer = setTimeout(lessonStep, L.skip ? 500 : 250);
}
function endLesson() { if (!L) return; clearTimeout(lessonTimer); L = null; S = G; at = null; show = null; sel = null; if (drag) endDrag(); }
function lessonAt(i) { L.i = i; L.hint = 0; L.slip = ''; place2(lineNow().moves.slice(0, i)); }
function lessonStep() { // the other side's move, or the end of the line
  const { moves } = lineNow();
  if (L.skip && L.i < L.skip) { lessonAt(L.i + 1); tapFor(); if (L.i >= L.skip) { L.skip = 0; lessonAt(L.i); } draw(); lessonTimer = setTimeout(lessonStep, L.skip ? 230 : 700); return; }
  if (L.i >= moves.length) {
    const d = progress[`${L.id} ${L.mode}`] = done(L.id, L.mode), key = L.stage === 'recall' ? (L.clean ? 'mem' : null) : 'seen';
    L.was = L.stage; L.stage = 'end'; place2(moves); if (key && !d[key].includes(L.line)) d[key].push(L.line);
    keep(); sound('castle'); draw(); return;
  }
  if (S.turn !== S.you) { lessonAt(L.i + 1); tapFor(); draw(); if (L.i >= moves.length) lessonTimer = setTimeout(lessonStep, 700); else if (S.turn !== S.you) lessonTimer = setTimeout(lessonStep, 700); }
}
const tapFor = () => moveSound(S.moves.at(-1).san);
function lessonMove(m) {
  const want = new Chess(S.fens.at(-1)), x = want.parse(lineNow().moves[L.i]), san = want.san(want.parse(m)); sel = null;
  if (uci(x) !== m) { L.slip = san; L.clean = false; sound('bad'); draw(); return; }
  lessonAt(L.i + 1); tapFor(); draw(); lessonTimer = setTimeout(lessonStep, 650);
}
function lessonBack() { // to the student's move before this one
  if (!['learn', 'recall'].includes(L.stage) && L.stage !== 'end') return;
  if (L.stage === 'end') L.stage = L.was;
  clearTimeout(lessonTimer); L.skip = 0; let i = L.i - 1; const mine = course(L.id, L.mode).side === 'w' ? 0 : 1;
  while (i > 0 && i % 2 !== mine) i--;
  if (i < 0 || i % 2 !== mine) { lessonAt(0); lessonTimer = setTimeout(lessonStep, 500); } else lessonAt(i);
  draw();
}
function lessonShow() { if (L.stage === 'end' || L.stage === 'intro' || !myTurn()) return; L.clean = false; lessonMove(uci(new Chess(S.fens.at(-1)).parse(lineNow().moves[L.i]))); }
function lessonHint() { if (L.stage !== 'recall' || !myTurn()) return; L.hint = Math.min(2, L.hint + 1); L.clean = false; draw(); }
const wanted = () => (L && ['learn', 'recall'].includes(L.stage) && S.turn === S.you && L.i < lineNow().moves.length ? uci(new Chess(S.fens.at(-1)).parse(lineNow().moves[L.i])) : null);
function lessonArrows() { const w = wanted(); return w && (L.stage === 'learn' || L.hint > 1) ? [[w.slice(0, 2), w.slice(2, 4), ARROW.best, .9]] : []; }
function lessonMarks() { const w = L && L.stage === 'recall' && L.hint === 1 && wanted(); return w ? [w.slice(0, 2)] : []; }
// Why the move at index i of this line is played: the lesson's own words, or what the position shows.
function why(i) {
  const c = course(L.id, L.mode), { moves } = c.lines[L.line], said = c.note(moves.slice(0, i + 1)); if (said) return said;
  const g = new Chess(START); let prev; for (let k = 0; k < i; k++) { const x = g.parse(moves[k]); prev = moves[k].includes('x') ? uci(x) : undefined; g.make(x); }
  return describe(g.fen(), uci(g.parse(moves[i])), c.side === 'w' ? 0 : 1, prev).replace(/'/g, '’');
}
function lessonWords() { // { head, text: [html-free paragraphs], mood }
  const o = lessonOf(L.id), c = course(L.id, L.mode), l = lineNow(), n = c.lines.length, us = c.side === 'w' ? 'White' : 'Black';
  if (L.stage === 'intro') return L.mode === 'learn' ? { head: `You play ${us}`, text: [o.about], ideas: o.ideas } : { head: `Meeting it as ${us}`, text: [`Now you sit on the other side. I show you a sound way to answer the ${o.name}, line by line.`], ideas: [] };
  if (L.stage === 'end') {
    const d = done(L.id, L.mode), all = d.seen.length >= n;
    return { head: L.was === 'recall' ? (L.clean ? 'All from memory!' : 'You got there') : 'Line complete', mood: 'joy', text: [l.next, ...(L.was === 'recall' && !L.clean ? ['You needed a little help. Try it once more to make it stick.'] : all && L.was === 'learn' ? [L.mode === 'learn' ? 'You have seen every line of this opening. Play it against me, or learn how to defend against it.' : 'You have seen every line. Now try it against me.'] : [])] };
  }
  const i = L.i, prev = i - 1, text = [];
  if (L.skip) return { head: l.name, text: ['It starts the same way. Watch where it turns off.'] };
  if (S.turn !== S.you && i < l.moves.length && i % 2 !== (S.you === 'w' ? 0 : 1)) return { head: l.name, text: [L.stage === 'recall' ? `${S.moves.at(-1)?.san || ''} is right.` : 'Good.'], mood: 'joy' };
  if (i >= l.moves.length) return { head: l.name, text: ['Good.'], mood: 'joy' };
  if (L.slip) return { head: l.name, mood: 'flat', text: [L.stage === 'learn' ? `${L.slip} is a different move. In this line we play ${S2(i)}.` : `${L.slip} is not the move of this line. ${L.hint ? '' : 'Try again, or ask for a hint.'}`, L.stage === 'learn' ? why(i) : L.hint > 1 ? `It is ${S2(i)}. ${why(i)}` : L.hint ? 'Look at the marked piece.' : ''], strong: true };
  if (L.stage === 'recall') {
    if (prev >= 1) text.push(`${S2(prev - 1)} is right. ${why(prev - 1)}`);
    if (prev >= 0) text.push(`${colourName(prev)} plays ${S2(prev)}.`);
    text.push(L.hint > 1 ? `Play ${S2(i)}. ${why(i)}` : L.hint ? `Look at the marked piece on ${wanted().slice(0, 2)}.` : 'Your move. What do we play?');
    return { head: l.name, text };
  }
  if (prev >= 0) text.push(`${L.parted && i === L.parted + 1 ? 'Here it turns off. ' : ''}${colourName(prev)} plays ${S2(prev)}. ${why(prev)}`);
  text.push(`Play ${S2(i)}. ${why(i)}`);
  return { head: l.name, text, last: true };
}
const S2 = (i) => lineNow().moves[i];
function drawLesson() {
  const o = lessonOf(L.id), c = course(L.id, L.mode), d = done(L.id, L.mode), w = lessonWords(), face2 = $('lessonFace'), us = c.side;
  if (!face2.firstChild) face2.innerHTML = portrait(COACH); face2.firstChild.dataset.mood = w.mood || 'happy';
  const key = JSON.stringify([L.stage, L.line, L.i, w, d, L.hint]); if ($('lessonSay').dataset.key === key) return;
  const fresh = $('lessonSay').dataset.text !== w.text.join(); $('lessonSay').dataset.key = key; $('lessonSay').dataset.text = w.text.join();
  const say2 = $('lessonSay'); say2.replaceChildren(el('<h2></h2>'), ...w.text.filter(Boolean).map((t, i) => { const p = document.createElement('p'); p.textContent = t; if (w.last && i === w.text.length - 1) p.className = 'now'; return p; })); say2.firstChild.textContent = w.head;
  if (fresh) { say2.style.animation = 'none'; void say2.offsetWidth; say2.style.animation = ''; face2.firstChild.toggleAttribute('data-talking', true); clearTimeout(L.mouth); L.mouth = setTimeout(() => face2.firstChild?.removeAttribute('data-talking'), Math.min(2200, 300 + w.text.join('').length * 16)); if (prefs.voice && window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(speakable(w.text.join(' ')))); } }
  const btn = (words, fn, cls = 'btn', i = '') => { const b = el(`<button class="${cls}">${i && ICON[i]}<span></span></button>`); b.lastChild.textContent = words; b.onclick = fn; return b; };
  const total = lineNow().moves.length, running = ['learn', 'recall'].includes(L.stage), all = d.seen.length >= c.lines.length;
  $('lessonBar').hidden = L.stage === 'intro'; $('lessonBar').firstChild.style.width = `${(100 * (L.stage === 'end' ? total : L.i)) / total}%`;
  const next = c.lines.findIndex((_, i) => i > L.line && !d.seen.includes(i)), first = c.lines.findIndex((_, i) => !d.seen.includes(i)), go2 = next >= 0 ? next : first;
  const play = (mode) => startGame('coach', course(o.id, mode).side, { lesson: { id: o.id, mode } });
  const btns = running ? [btn('Back', lessonBack, 'btn', 'prev'), L.stage === 'learn' || L.hint > 1 ? btn('Play it for me', lessonShow, 'btn', 'next') : btn(L.hint ? 'Show the move' : 'Hint', lessonHint, 'btn', 'bulb')]
    : L.stage === 'end' ? [...(L.was === 'recall' && !L.clean ? [btn('Try again from memory', () => openLesson(o.id, L.mode, L.line, 'recall'), 'go')] : go2 >= 0 ? [btn(`Next: ${c.lines[go2].name}`, () => openLesson(o.id, L.mode, go2), 'go')] : []),
        ...(L.was === 'learn' ? [btn('Do it from memory', () => openLesson(o.id, L.mode, L.line, 'recall'), go2 >= 0 ? 'btn' : 'btn')] : [])]
      : [btn(all ? 'Go through it again' : d.seen.length ? 'Continue learning' : L.mode === 'learn' ? 'Start the lesson' : 'Start the defence', () => openLesson(o.id, L.mode, all ? 0 : first), all ? 'btn' : 'go')];
  // Once every line has been seen: play it for real, and see the other side of it.
  const goals = L.stage === 'intro' || (L.stage === 'end' && all) ? [btn(L.mode === 'learn' ? 'Play it against the coach' : 'Defend it against the coach', () => play(L.mode), all ? 'go' : 'btn', 'play'), ...(o.defend ? [L.mode === 'learn' ? btn('Learn to defend against it', () => openLesson(o.id, 'defend'), 'btn', 'shield') : btn('Back to playing it yourself', () => openLesson(o.id, 'learn'), 'btn', 'openings')] : [])] : [];
  $('lessonBtns').replaceChildren(...btns, ...goals); $('lessonBtns').classList.toggle('stack', !running); $('lessonTalk').classList.toggle('free', !running);
  const ideas = w.ideas?.length ? [el('<h3>The ideas</h3>'), (() => { const u = document.createElement('ul'); u.append(...w.ideas.map((x) => { const li = document.createElement('li'); li.textContent = x; return li; })); return u; })()] : [];
  const lines = el('<div class="lines"></div>'); lines.append(...c.lines.map((l, i) => { const mem = d.mem.includes(i), seen = d.seen.includes(i), b = el(`<button class="${i === L.line && L.stage !== 'intro' ? 'on' : ''}"><i class="${mem ? 'mem' : seen ? 'seen' : ''}">${mem ? '★' : seen ? '✓' : i + 1}</i><span></span><small>${mem ? 'from memory' : seen ? 'seen' : ''}</small></button>`); b.querySelector('span').textContent = l.name; b.onclick = () => openLesson(o.id, L.mode, i, seen ? 'recall' : 'learn'); b.title = seen ? 'Play this line from memory' : 'Learn this line'; return b; }));
  const sheet = running || L.stage === 'end' ? [el('<h3>Moves so far</h3>'), (() => { const p = el('<p class="sheet"></p>'); p.textContent = numberedLine(START, S.moves.map((m) => m.san)) || 'None yet'; return p; })()] : [];
  $('lessonMore').replaceChildren(...sheet, ...ideas, el(`<h3>${L.mode === 'learn' ? `Lines, you play ${us === 'w' ? 'White' : 'Black'}` : `Defence lines, you play ${us === 'w' ? 'White' : 'Black'}`}</h3>`), lines);
}
function fillOpenings() {
  $('openTalk').innerHTML = `${portrait(COACH)}<div class="say">Pick an opening. I show you every move and tell you why we play it.</div>`;
  const list = $('openList'), find = $('openFind');
  const kinds = { all: ['All', () => true], crowd: ['Crowd favourites', (o) => o.section === 'crowd'], w: ['As White', (o) => o.side === 'w'], b: ['As Black', (o) => o.side === 'b'], easy: ['Easy', (o) => o.level === 1], gambit: ['Gambits', (o) => o.gambit] };
  if (!kinds[prefs.openings]) prefs.openings = 'all';
  $('openKinds').replaceChildren(...Object.entries(kinds).map(([k, [words]]) => { const b = el(`<button class="${prefs.openings === k ? 'on' : ''}" aria-pressed="${prefs.openings === k}">${words}</button>`); b.onclick = () => { prefs.openings = k; keep(); fillOpenings(); list.scrollTop = 0; }; return b; }));
  const fill = () => {
    const q = find.value.trim().toLowerCase(), hit = (o) => !q || o.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) || ['learn', 'defend'].some((m) => course(o.id, m)?.lines.some((l) => l.name.toLowerCase().includes(q)));
    const groups = SECTIONS.map((s) => [s, LESSONS.filter((o) => o.section === s.id && kinds[prefs.openings][1](o) && hit(o))]).filter(([, l]) => l.length);
    list.replaceChildren(...(groups.length ? groups.map(([s, l]) => {
      const sec = el(`<section class="group"><h3>${s.name}</h3><p>${s.note}</p><div class="boards"></div></section>`);
      sec.lastChild.append(...l.map((o) => {
        const g = new Chess(START); let last; for (const m of keyMoves(o)) { const x = g.parse(m); last = uci(x); g.make(x); }
        const parts = ['learn', 'defend'].filter((m) => o[m]), total = parts.reduce((n, m) => n + course(o.id, m).lines.length, 0), seen = parts.reduce((n, m) => n + done(o.id, m).seen.length, 0);
        const b = el(`<button data-open="${o.id}">${mini(g.fen(), o.side === 'b', last)}<div>${o.name}</div><small>${levelName(o)}${o.risky ? ', risky' : ''}${seen ? `, ${seen} of ${total} lines` : `, ${total} lines`}</small><span class="prog"><b style="width:${(100 * seen) / total}%"></b></span></button>`);
        b.onclick = () => openLesson(o.id, 'learn'); return b;
      }));
      return sec;
    }) : [el('<p class="lead">No opening by that name here. Try a shorter word, such as “sicil” or “queen”, or choose All.</p>')]));
  };
  find.oninput = fill; fill();
}
// The coach's part in a practice game after a lesson.
const coachBook = () => (S.lesson && S.turn === S.you ? bookMoves(S.lesson.id, S.lesson.mode, S.moves.map((m) => m.san)) : []);
function lessonLine() { // the lesson line this game followed longest
  const c = course(S.lesson.id, S.lesson.mode), p = S.moves.map((m) => m.san); return c.lines.map((l) => [sharedBy(l.moves, p), l]).sort((a, b) => b[0] - a[0])[0];
}
function coachHelp(kind) {
  const book = coachBook(), c = course(S.lesson.id, S.lesson.mode);
  if (kind === 'remind' && book.length) { const why2 = c.note([...S.moves.map((m) => m.san), book[0]]); return `The lesson move is ${book[0]}. ${why2}`.trim(); }
  return lessonLine()[1].next;
}
function coachNudge() { // true when the coach had something to say about the lesson
  const n = S.moves.length; if (S.turn !== S.you || !n) return false;
  const key = `${S.id} ${n}`; if (talk.nudged === key) return true;
  const { id, mode } = S.lesson, sans = S.moves.map((m) => m.san), mine = S.moves.findLastIndex((m) => m.by === 'you'), before = mine >= 0 ? bookMoves(id, mode, sans.slice(0, mine)) : [];
  if (before.length && !before.includes(sans[mine])) { talk.nudged = key; talk.mood = 'flat'; sayText(`In the lesson we played ${before[0]} here. Now you are on your own, so use the ideas.`); return true; }
  if (coachBook().length) { talk.nudged = key; talk.mood = 'happy'; if (mine >= 0) sayText(['That is the lesson move. What comes next?', 'Right. And now?', 'Just as we practised. Your move.'][n % 3]); return true; }
  if (mine >= 0 && before.includes(sans[mine])) { talk.nudged = key; talk.mood = 'joy'; sayText(`That was the lesson, and you knew it. ${lessonLine()[1].next}`); return true; }
  if (mine >= 0 && n > 1 && bookMoves(id, mode, sans.slice(0, n - 1)).length) { talk.nudged = key; return true; }
  return false;
}

// ---------- the analysis page: games and positions from elsewhere, and past games ----------
let picking = false; const picked = new Set();
async function dropGames(ids, row) {
  if (ids.length > 1 && !await sure(`Delete ${ids.length} games?`, 'You can undo this right after.')) return;
  row?.classList.add('gone'); const r = await call('delete', { ids }); if (!r) return FILL.games();
  picking = false; picked.clear(); await FILL.games();
  toast(ids.length === 1 ? 'Game deleted.' : `${r.gone} games deleted.`, false, async () => { await call('undelete', { ids }); FILL.games(); });
}
const sure = (head, words) => new Promise((done) => { const d = $('sureDlg'); d.querySelector('h2').textContent = head; d.querySelector('p').textContent = words; d.returnValue = ''; d.onclose = () => done(d.returnValue === 'yes'); d.showModal(); });
$('sureYes').onclick = () => $('sureDlg').close('yes');

const SITE = { chesscom: 'Chess.com', lichess: 'Lichess' };
let found = [], me = null, what = null, working = false;
const input = $('pgnText'), say2 = (text, bad) => { $('importInfo').textContent = text || ''; $('importInfo').classList.toggle('bad', !!bad); };
function drawAccounts() { // players looked up before
  $('accounts').replaceChildren(...(prefs.accounts || []).map((a) => { const b = el('<button class="chip2"></button>'); b.append(a.user, el(`<small>${SITE[a.site]}</small>`)); b.title = `Latest games of ${a.user}`; b.onclick = () => showPlayer(a.site, a.user); return b; }));
}
function resetImport() { input.value = ''; $('pgnFile').value = ''; $('latest').replaceChildren(); readImport(); }
function readImport(keepList) {
  const text = input.value; what = understand(text); found = []; me = null; say2(''); if (!keepList) $('latest').replaceChildren();
  input.style.height = ''; if (input.scrollHeight > input.clientHeight + 2) input.style.height = `${Math.min(112, input.scrollHeight + 2)}px`; // as tall as the text, up to five lines
  const who = $('importWho'), go2 = $('importGo'); who.replaceChildren(); go2.hidden = !text.trim(); go2.disabled = working; go2.textContent = 'Open';
  if (!text.trim()) return;
  if (!what && /^[1-8prnbqk]+(\/[1-8prnbqk]*){2,}/i.test(text.trim())) { go2.disabled = true; try { new Chess(text); } catch (e) { return say2(whyNotPosition(e), true); } }
  if (!what) { go2.disabled = true; return say2(/^https?:|^www\.|\.(com|org)\//.test(text.trim()) ? 'Only game links from chess.com and Lichess work here.' : 'Paste a game link, a PGN, a FEN position or a player name.', true); }
  if (what.kind === 'fen') { go2.textContent = 'Open board'; return say2('A position. Move both sides and see what Stockfish thinks.'); }
  if (what.kind === 'game' || what.kind === 'study') { go2.textContent = 'Get game'; return say2(`A ${SITE[what.site]} ${what.kind}.`); }
  if (what.kind === 'player') {
    if (what.site) { go2.textContent = 'Show games'; return say2(`${what.user} on ${SITE[what.site]}.`); }
    go2.hidden = true; say2(`Latest games of ${what.user}, from which site?`);
    const { user } = what; return who.replaceChildren(...Object.keys(SITE).map((site) => { const b = el(`<button type="button" class="btn">${SITE[site]}</button>`); b.onclick = () => showPlayer(site, user); return b; }));
  }
  const all = readPgn(text); found = all.filter((g) => !g.error);
  const count = new Map(); for (const g of found) for (const n of new Set([g.white, g.black])) if (n && !/^\?+$/.test(n)) count.set(n, (count.get(n) || 0) + 1);
  const names = [...count].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n), mine2 = knownNames(), known = names.find((n) => mine2.includes(n.toLowerCase()));
  if (known) me = known; else if (found.length > 1 && count.get(names[0]) === found.length && count.get(names[1]) !== found.length) me = names[0];
  const one = found[0], sides = names.length > 1 && !(found.length === 1 && one.white === one.black) ? names : ['w', 'b'];
  say2(!all.length ? 'There is no game in this text. A PGN has moves like 1. e4 e5 2. Nf3.' : !found.length ? `This game could not be read: ${all[0].error}.` : found.length === 1 ? `${one.white || 'White'} against ${one.black || 'Black'}, ${movesOf(Math.ceil(one.moves.length / 2))}.` : `${found.length} games found${all.length > found.length ? `, ${all.length - found.length} could not be read` : ''}.`, !found.length);
  const sides2 = () => { who.replaceChildren(...(found.length ? [el('<p>Which player are you?</p>'), ...sides.map((n) => { const b = el(`<button type="button" class="btn ${me === n ? 'on' : ''}" aria-pressed="${me === n}"></button>`); b.textContent = { w: 'White', b: 'Black' }[n] || n; b.onclick = () => { me = n; sides2(); }; return b; })] : [])); go2.disabled = working || !found.length || !me; go2.textContent = found.length > 1 ? 'Import games' : 'Review'; };
  sides2();
}
const knownNames = () => [...prefs.handles, ...(prefs.accounts || []).map((a) => a.user), ...(prefs.name === 'You' ? [] : [prefs.name])].map((n) => n.toLowerCase());
async function busyWith(words, job) { // one request at a time, with a sign that something happens
  if (working) return null;
  working = true; $('importCard').dataset.busy = ''; $('importGo').disabled = true; say2(words);
  const r = await job(); working = false; delete $('importCard').dataset.busy; $('importGo').disabled = false; if (!r) say2('');
  return r;
}
async function bring(pgn, as) { // into the list, and straight to the review if it is one game
  const r = await busyWith('Opening the game.', () => call('import', { pgn, me: as })); if (!r) return;
  if (!'wb'.includes(as) && !prefs.handles.includes(as)) { prefs.handles = [...prefs.handles, as].slice(-6); keep(); }
  resetImport();
  const only = r.ids.length === 1 ? r.ids[0] : !r.ids.length && r.same.length === 1 ? r.same[0] : null;
  if (only) return openGame(only, () => { review = 'summary'; overFor = ''; });
  toast(r.ids.length ? `${r.ids.length} games imported.${r.known ? ` ${r.known} were here already.` : ''} Pick one to review.` : r.known ? 'You imported these already. They are in the list.' : `No game with ${as} in it.`); FILL.games();
}
async function showPlayer(site, user) { // the newest games of a player, to pick from
  const r = await busyWith(`Getting the latest games of ${user} from ${SITE[site]}.`, () => call('fetch', { site, user })); if (!r) return;
  const same = (a) => a.site === site && a.user.toLowerCase() === user.toLowerCase();
  prefs.accounts = [{ site, user }, ...(prefs.accounts || []).filter((a) => !same(a))].slice(0, 4); keep();
  input.value = ''; readImport(); drawAccounts();
  const list = r.pgns.map((pgn) => ({ pgn, g: readPgn(pgn)[0] })).filter((x) => x.g && !x.g.error);
  if (!list.length) return say2(`${user} has no normal chess games there lately.`, true);
  const box = $('latest'), all = el(`<button class="link">Import all ${list.length}</button>`), close = el('<button class="link">Close</button>'), head = el('<div class="listhead"><h3></h3></div>');
  head.firstChild.textContent = `${user} on ${SITE[site]}`; head.append(all, close); close.onclick = () => box.replaceChildren();
  const nameIn = (g) => (g.white.toLowerCase() === user.toLowerCase() ? g.white : g.black);
  all.onclick = () => bring(list.map((x) => x.pgn).join('\n\n\n'), nameIn(list[0].g));
  box.replaceChildren(head, ...list.map(({ pgn, g }) => {
    const white = g.white.toLowerCase() === user.toLowerCase(), w = wonBy({ result: { score: g.score }, you: white ? 'w' : 'b' });
    const x = el(`<button class="card mini2"><i class="${white ? 'w' : 'b'}" title="${white ? 'White' : 'Black'}"></i><span><strong></strong><small>${g.date ? `${day(g.date.replace(/\./g, '-'))}, ` : ''}${movesOf(Math.ceil(g.moves.length / 2))}</small></span><span class="tag ${w || ''}">${{ won: 'Won', lost: 'Lost', draw: 'Draw' }[w] || 'Open'}</span></button>`);
    x.querySelector('strong').textContent = `${white ? g.black : g.white}${(white ? g.blackElo : g.whiteElo) ? ` (${white ? g.blackElo : g.whiteElo})` : ''}`;
    x.onclick = () => bring(pgn, nameIn(g)); return x;
  }));
}
async function getGame(users) {
  const link = input.value.trim(), site = what.site;
  const r = await busyWith(`Getting it from ${SITE[site]}.`, () => call('fetch', { link, users })); if (!r) return;
  if (r.ask) { // chess.com lists games by player only
    say2(r.missed ? `This game was not found with ${r.missed}. Try the other player's name.` : 'Chess.com finds games by player. Who played this game?', !!r.missed);
    const f = el('<form class="ask"><input class="field" placeholder="Chess.com username" aria-label="Chess.com username" spellcheck="false" autocomplete="off" maxlength="30"><button class="go">Find game</button></form>');
    f.onsubmit = (e) => { e.preventDefault(); const u = f.firstChild.value.trim(); if (u) getGame([u]); };
    $('importGo').hidden = true; $('importWho').replaceChildren(f); f.firstChild.focus(); return;
  }
  input.value = r.pgn; readImport();
  if (r.user) { const n = [found[0]?.white, found[0]?.black].find((x) => x?.toLowerCase() === r.user.toLowerCase()); if (n && !me && users.length > 1) me = n; }
  if (found.length === 1 && me) bring(r.pgn, me);
}
async function openBoard(fen) { if (await busyWith('', () => call('board', { fen }))) { resetImport(); await waitFor(() => S.free && S.fens[0].split(' ')[0] === fen.split(' ')[0]); from = null; review = null; at = null; screen = 'game'; draw(); } }
async function readFile(f) { if (!f) return; if (f.size > 11e6) return toast('This file is too big. Split it into smaller ones.'); input.value = (await f.text()).trim(); readImport(); }
input.oninput = () => readImport();
input.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !/\n/.test(input.value)) { e.preventDefault(); if (!$('importGo').disabled && !$('importGo').hidden) $('importGo').click(); } };
document.querySelector('.file').insertAdjacentHTML('afterbegin', ICON.upload);
$('pgnFile').onchange = () => readFile($('pgnFile').files[0]);
$('importCard').addEventListener('dragover', (e) => e.preventDefault());
$('importCard').addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); else { input.value = e.dataTransfer.getData('text'); readImport(); } });
$('importGo').onclick = () => { if (!what) return; if (what.kind === 'fen') openBoard(what.fen); else if (what.kind === 'player') showPlayer(what.site, what.user); else if (what.kind === 'pgn') bring(input.value, me); else getGame([...new Set([...(prefs.accounts || []).filter((a) => a.site === what.site).map((a) => a.user), ...prefs.handles])].filter((u) => /^[\w-]{2,30}$/.test(u)).slice(0, 4)); };

// ---------- live state ----------
applyPrefs(); arrange(); readImport();
const events = new EventSource('/api/events');
let lost = false;
events.onmessage = (e) => {
  const old = G; G = JSON.parse(e.data); clockAt = performance.now();
  // The clock can run out while another page is open.
  if (old && !G.free && old.id === G.id && G.result && !old.result && (L || D || screen !== 'game')) {
    const { score } = G.result, who = playerOf(G).name, ended = score === '1/2-1/2' ? `Your game against ${who} is a draw.` : (score === '1-0') === (G.you === 'w') ? `You won against ${who}.` : `${who} won your game.`;
    setTimeout(() => toast(`${ended} ${reasonText(G.result)}`, false, () => { overFor = G.id; open('game'); }, 'See the game'), 50);
  }
  if (L || D) { if (lost) { lost = false; toast(''); } return; }
  S = G;
  if (lost) { lost = false; toast(''); }
  if (show?.of !== undefined && ply() !== show.of) show = null;
  if (S.moves.length || (old && old.id !== S.id && !S.idle)) begun = S.id;
  const fresh = !!old && old.id !== S.id, back = !!old && !fresh && !S.free && S.moves.length < old.moves.length;
  if (!old || old.pos !== S.pos) {
    sent = null; show = null; hintStep = 0; retry = null;
    if (fresh || back || S.result) { premoves = []; promoAsk = null; }
    if (fresh) { flipped = false; drawnPly = null; review = null; hurried = false; overFor = ''; Object.assign(talk, { text: '', mine: '', mood: 'happy', spoke: -9, seen: '' }); }
    if (back) { review = null; overFor = ''; }
    if (fresh || back) { at = null; sel = null; if (drag) endDrag(); }
    if (S.moves.length !== old?.moves.length) { arrows = []; marks = []; }
    if (old && !fresh && !S.free && S.moves.length > old.moves.length) moveSound(S.moves.at(-1).san);
    if (old && !fresh && S.result && !old.result) { sound('end'); setTimeout(() => { overFor = S.id; drawOver(); }, 700); }
    // A piece picked up for a premove stays in hand when the turn arrives, unless it was taken.
    if (sel && !mine(shownGrid().get(sel))) { sel = null; if (drag) endDrag(); }
    if (at !== null && at >= S.fens.length - 1) at = null;
  }
  if (!old) { // first look: a running game goes on, otherwise choose an opponent
    if (S.idle || (!S.moves.length && !S.free)) { screen = 'bots'; FILL.bots(); } else if (!S.result && !S.free) talk.text = prefs.chat ? speak(botOf(S.bot), 'fill', talk) : '';
  }
  draw();
  if (S.idle) { from = null; if (screen === 'game') open('bots'); } // its game was deleted: the board is empty and the page stays where it is
  else if (S.free) { /* no opponent to talk */ } else if (fresh && !S.result) { screen = 'game'; from = null; if (S.moves.length < 9) say('hello'); draw(); } else if (back) say('undo'); else if ((old || S.result) && !preview()) listen(old);
  if (screen === 'games' && old && S.result && !old.result) FILL.games();
  if (screen === 'practice' && old && old.id !== S.id) FILL.practice();
  runPremove();
  $('loading')?.remove(); // the page is complete now
};
events.addEventListener('checked', (e) => { checks = JSON.parse(e.data).checking; if (screen === 'practice') FILL.practice(); else if (screen === 'games' && !picking) freshAccuracy(); });
events.addEventListener('settings', (e) => { // changed on another page
  let other = false; const news = JSON.parse(e.data);
  for (const part in news) for (const k in news[part]) { const j = JSON.stringify(news[part][k]); if (stored[part][k] === j) continue; stored[part][k] = j; kept[part][k] = news[part][k]; other = true; }
  if (!other || !S) return;
  applyPrefs(); redrawPieces(); $('coach').dataset.key = ''; draw(); if (screen === 'settings') FILL.settings();
});
events.onerror = () => { lost = true; toast('Lost the chess server. Trying again.', true); };
