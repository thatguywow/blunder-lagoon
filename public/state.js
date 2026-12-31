// What the page is doing now. Any part may read these; they are only changed through set().
import { STARTS, bot as botOf } from './bots.js';
import { Chess, START, uci } from './chess.js';
import { opt, prefs } from './settings.js';

export let S = null;             // the state on the board: the server's, or a lesson that looks the same
export let G = null;             // last state from the server
export let L = null;             // the opening lesson that is open
export let D = null;             // the practice round that is open
export let at = null;            // ply being looked at, null when following the game
export let flipped = false, sel = null, drag = null, rdrag = null, promoAsk = null;
export let sent = null;          // own move shown at once, until the server confirms it
export let premoves = [];
export let arrows = [], marks = [];           // the student's own drawings: [from, to, colour], [square, colour]
export let show = null;                        // arrows from "Show best" or a hint
export let hintStep = 0, shown = new Map(), drawnPly = null, spoken = '';
export let review = null;                      // null while playing, 'summary' or 'walk' when going over a game
export let retry = null;                       // practice on an earlier position: { i, legal, move, note }

export const FILES = 'abcdefgh';
export let screen = 'game';                    // which panel is open
export let from = null;                        // where the back arrow of a menu page leads
export let begun = '';                         // the game that was started on this page, so it counts before its first move
export const waiting = (g) => !!g && !g.free && !g.result && !g.moves.length && g.id !== begun; // nobody pressed Play yet
// Choosing a game: the board shows its start and nothing can be moved. The same on the other pages until a game is started.
export const preview = () => screen === 'bots' || screen === 'options' || (MENU.includes(screen) && !L && !D && waiting(S));
const BOARD = { id: 'free', name: 'Analysis board', free: true, mood: 'calm', about: '', hello: [''] };
export const playerOf = (g) => (g.free ? BOARD : g.guest ? { ...g.guest, id: `guest ${g.guest.name}`, guest: true, mood: 'calm', about: '', hello: [''] } : botOf(g.bot));
export const rival = () => (preview() ? botOf(opt.bot) : playerOf(S));
export const isBlack = () => (preview() ? opt.colour === 'b' : S?.you === 'b') !== flipped;
function startFen() {
  const s = STARTS.find((x) => x.id === opt.start) || STARTS[0], g = new Chess(START);
  try { if (s.id === 'fen') return new Chess(opt.fen).fen(); } catch { return START; }
  if (s.fen) return s.fen;
  for (const m of (s.moves || '').split(' ').filter(Boolean)) g.make(g.parse(m));
  return g.fen();
}
export const xy = (sq) => { const f = FILES.indexOf(sq[0]), r = sq[1] - 1; return isBlack() ? [7 - f, r] : [f, 7 - r]; };
export const live = () => at === null;
export const ply = () => (at === null ? S.fens.length - 1 : at);
// How far the player has got. "Show best" and trying again put the board back to before the move they are about,
// so from there the next move is the one after it, not the same move once more.
export const aside = () => !!(show?.best || retry); // the board shows what could have been played instead
export const reached = () => (show?.best ? show.of + 1 : retry ? retry.i + 1 : ply());
export const turnAt = () => S.fens[ply()].split(' ')[1];
export const myTurn = () => !S.result && (S.free || S.turn === S.you) && !sent;
export const mine = (p) => !!p && (p < 'a' ? 'w' : 'b') === (S.free ? turnAt() : S.you);
export const running = (g) => !!g && !g.free && !g.result && !g.idle && !waiting(g); // a game that can go on
export const touch = matchMedia('(pointer: coarse)');
export const phone = matchMedia('(max-width: 800px) and (min-height: 501px), (max-width: 800px) and (orientation: portrait)');

export function grid(fen) {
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
export function shownGrid() {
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
export function targets(a, g = shownGrid()) {
  if (preview() || S.idle || ((L || D) && !myTurn())) return [];
  if (retry) return retry.move ? [] : retry.legal.filter((m) => m.startsWith(a));
  if (S.free) return mine(g.get(a)) && !sent ? new Chess(S.fens[ply()]).moves().map(uci).filter((m) => m.startsWith(a)) : [];
  if (!live() || S.result || !mine(g.get(a))) return [];
  return myTurn() && !premoves.length ? S.legal.filter((m) => m.startsWith(a)) : prefs.premove ? premoveTargets(g, a) : [];
}
export const MENU = ['openings', 'practice', 'games', 'stats', 'settings'];
// Parts of the page that several files change.
export let clockAt = 0, hurried = false;
export let overFor = '';
export let checks = null; // checks: how far the check of past games in the background is
export let spots = { todo: [], done: [] };
export let hop = false; // hop: a jump, not a move; ride: moves played by themselves on the way to a key move
export let picking = false;
const PUT = {
  sent: (x) => { sent = x; }, sel: (x) => { sel = x; }, show: (x) => { show = x; }, hintStep: (x) => { hintStep = x; },
  premoves: (x) => { premoves = x; }, S: (x) => { S = x; }, at: (x) => { at = x; }, promoAsk: (x) => { promoAsk = x; },
  shown: (x) => { shown = x; }, spoken: (x) => { spoken = x; }, review: (x) => { review = x; }, retry: (x) => { retry = x; },
  drawnPly: (x) => { drawnPly = x; }, from: (x) => { from = x; }, screen: (x) => { screen = x; }, flipped: (x) => { flipped = x; },
  arrows: (x) => { arrows = x; }, marks: (x) => { marks = x; }, picking: (x) => { picking = x; }, overFor: (x) => { overFor = x; },
  spots: (x) => { spots = x; }, D: (x) => { D = x; }, hop: (x) => { hop = x; }, drag: (x) => { drag = x; },
  rdrag: (x) => { rdrag = x; }, L: (x) => { L = x; }, G: (x) => { G = x; }, clockAt: (x) => { clockAt = x; },
  begun: (x) => { begun = x; }, hurried: (x) => { hurried = x; }, checks: (x) => { checks = x; },
};
export function set(news) { for (const k in news) PUT[k](news[k]); }
