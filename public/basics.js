// Small helpers and names that every part of the page uses.
import { SIGN } from './icons.js';

export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
// name, colour, symbol in the list of moves, colour of the symbol, name in the review table. The circles have a drawn symbol (SIGN).
export const CLASS = {
  brilliant: ['is brilliant', '#1baca6', '!!', '#fff', 'Brilliant'], great: ['is a great move', '#5c8bb0', '!', '#fff', 'Great'],
  best: ['is the best move', '#81b64c', '★', '#fff', 'Best'], excellent: ['is excellent', '#81b64c', '✓', '#fff', 'Excellent'],
  good: ['is good', '#95b776', '✓', '#fff', 'Good'], book: ['is a book move', '#a88865', '', '#fff', 'Book'], forced: ['is forced', '#8b8782', '→', '#fff', 'Forced'],
  inaccuracy: ['is an inaccuracy', '#f7c631', '?!', '#2b2300', 'Inaccuracy'], mistake: ['is a mistake', '#ffa459', '?', '#331800', 'Mistake'],
  miss: ['is a miss', '#ff7769', '×', '#300', 'Miss'], blunder: ['is a blunder', '#fa412d', '??', '#fff', 'Blunder'],
};
export const BAD = ['inaccuracy', 'mistake', 'miss', 'blunder'], FAULTY = BAD.slice(1); // faulty moves can be practised
export const icon = (cls) => `<i style="background:${CLASS[cls][1]};color:${CLASS[cls][3]}">${SIGN[cls]}</i>`;
export const ARROW = { plain: '#ffaa00', shift: '#81b64c', ctrl: '#eb6150', alt: '#52b0dc', best: '#4be31f', other: '#3f7d3a', threat: '#e0443a' };
export const $ = (id) => document.getElementById(id), boardEl = $('board'), piecesEl = $('pieces');
// Fills a box, but only when that changes something, and tells whether it did. What a box was filled with is remembered
// here and nowhere else: a box that is emptied in another way would stay empty when the same content comes back.
const filled = new WeakMap();
export function paint(box, html, key = html) {
  if (filled.get(box) === key) return false;
  filled.set(box, key); box.innerHTML = html; return true;
}
// ---------- the coach ----------
export const cap = (w) => w[0].toUpperCase() + w.slice(1);
export const pct = (x) => (x === null ? '–' : x.toFixed(1));
// What a move is told to be. Another one may be just as good as the engine's first choice.
export const verdict = (g, m) => (g.cls === 'best' && g.best && g.best.uci !== m.uci ? 'is one of the best moves' : CLASS[g.cls][0]);
// A move that was tried in place of the one played: its rating, and what a right one is called. equal: the move it is as good as.
export const triedAs = (note) => (note.best ? 'best' : note.cls);
export const praise = ({ san, best, equal }) => (equal ? `${san} is as good as ${equal}` : `${san} ${best ? 'is the best move' : 'works'}`);
export const weak = (g) => BAD.includes(g?.cls);
export const movesOf = (n) => `${n} move${n === 1 ? '' : 's'}`;
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
export const waitFor = (ok) => new Promise((done) => { const t = setInterval(() => { if (ok()) { clearInterval(t); done(); } }, 40); setTimeout(() => clearInterval(t), 5000); });
export const rest = (ms) => new Promise((r) => setTimeout(r, ms));
export const when = (id) => { const [y, m, d, h, min] = id.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, h, min)).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
export const day = (d) => { const [y, m = 1, n = 1] = d.split('-').map(Number); return new Date(y, m - 1, n).toLocaleDateString([], { year: 'numeric', month: 'short', ...(d.length > 7 && { day: 'numeric' }) }); };
