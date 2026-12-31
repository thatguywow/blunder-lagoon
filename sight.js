// Reading a position: attacks, loose pieces, pins and material. Used by the coach's comments.
import { Chess, from, to, promo, isCapture, P, N, B, R, Q, K } from './chess.js';

export const NAMES = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
export const VAL = [0, 1, 3, 3, 5, 9, 0];
export const DIRS = { [N]: [33, 31, 18, 14, -33, -31, -18, -14], [B]: [17, 15, -17, -15], [R]: [16, 1, -16, -1] };
DIRS[Q] = DIRS[K] = [...DIRS[B], ...DIRS[R]];
export const type = (p) => p & 7, colour = (p) => p >> 3;

// The same position with the other side to move, or null when that side could take the king.
export function flip(g) {
  const f = g.fen().split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
  try { return new Chess(f.join(' ')); } catch { return null; }
}
// Material the side to move wins by capturing on a square, with best play by both there.
export function winOn(g, sq) {
  let least = 0, cheap = 99;
  for (const m of g.moves()) if (to(m) === sq && isCapture(m)) { const v = type(g.board[from(m)]) === K ? 50 : VAL[type(g.board[from(m)])]; if (v < cheap) { cheap = v; least = m; } }
  if (!least) return 0;
  const gain = VAL[type(g.board[sq])] + (promo(least) ? VAL[promo(least)] - 1 : 0);
  g.make(least);
  const back = winOn(g, sq);
  g.undo();
  return Math.max(0, gain - back);
}
// Pieces the side to move can win right now.
export function hanging(g) {
  const out = [];
  for (const sq of new Set(g.moves().filter(isCapture).map(to))) if (g.board[sq]) { const gain = winOn(g, sq); if (gain > 0) out.push({ sq, piece: g.board[sq], gain }); }
  return out.sort((a, b) => b.gain - a.gain);
}
export function mateInOne(g) {
  for (const m of g.moves()) { g.make(m); const mate = g.inCheck() && !g.moves().length; g.undo(); if (mate) return g.san(m); }
  return '';
}
// What hangs over the side to move: what it would lose if it did nothing. Every move from the same
// position asks for this, so the last answer is kept.
let known = { key: '' };
export function around(g) {
  const key = `${g.lo} ${g.hi}`; if (known.key === key) return known;
  const threat = g.inCheck() ? null : flip(g);
  return known = { key, danger: threat ? hanging(threat) : [], mateThreat: threat ? mateInOne(threat) : '', hadMate: mateInOne(g) };
}
export function attacks(g, s) { // squares a piece hits
  const p = g.board[s], t = type(p), out = [];
  if (t === P) return [15, 17].map((d) => s + (colour(p) ? -d : d)).filter((x) => !(x & 0x88));
  for (const d of DIRS[t]) for (let x = s + d; !(x & 0x88); x += d) { out.push(x); if (g.board[x] || t === N || t === K) break; }
  return out;
}
export function pinBy(g, s) {
  const p = g.board[s], t = type(p);
  if (t !== B && t !== R && t !== Q) return null;
  for (const d of DIRS[t]) {
    let front = -1;
    for (let x = s + d; !(x & 0x88); x += d) {
      const q = g.board[x];
      if (!q) continue;
      if (colour(q) === colour(p)) break;
      if (front < 0) { if (type(q) === K || type(q) === P) break; front = x; continue; }
      const f = type(g.board[front]);
      if (type(q) === K || (type(q) === Q && VAL[f] < 9 && VAL[t] < 9)) return { front, back: x };
      break;
    }
  }
  return null;
}
export const sqTo = (u) => 'abcdefgh'.indexOf(u[2]) + (u[3] - 1) * 16; // where a move like "g1f3" goes

const PAWN = (us) => P + 8 * us, step = (us) => (us ? -16 : 16), rankOf = (us, s) => (us ? 7 - (s >> 4) : s >> 4);
export const squaresOf = (g, test) => { const out = []; for (let x = 0; x < 120; x++) { if (x & 0x88) { x += 7; continue; } if (g.board[x] && test(g.board[x], x)) out.push(x); } return out; };
export const pawnsOf = (g, us) => squaresOf(g, (p) => p === PAWN(us));
export const kingOf = (g, us) => squaresOf(g, (p) => p === K + 8 * us)[0];
export const material = (g, us) => squaresOf(g, () => true).reduce((n, x) => n + VAL[type(g.board[x])] * (colour(g.board[x]) === us ? 1 : -1), 0);
export const passed = (g, us, s) => { for (let x = s + step(us); !(x & 0x88); x += step(us)) for (const k of [-1, 0, 1]) if (!((x + k) & 0x88) && g.board[x + k] === PAWN(us ^ 1)) return false; return true; };
// Knights and bishops that have not left their first square yet.
export const asleep = (g, us) => squaresOf(g, (p, x) => colour(p) === us && (type(p) === N ? [1, 6] : type(p) === B ? [2, 5] : []).includes(x & 7) && rankOf(us, x) === 0);
export { rankOf };
