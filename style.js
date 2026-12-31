// What gives a bot a character on the board: openings it knows by heart, a plan for the first
// moves, kinds of moves it likes, and how it changes when it is ahead or behind. Used by
// chooseMove in stockfish.js; the settings are `play` in bots.js.
import { to, isCapture } from './chess.js';
import { facts } from './commentary.js';
import { drawbacks } from './reasons.js';
import { material } from './sight.js';

const plain = (san) => san.replace(/[+#]/g, ''), MEMORY = 24;
export const LETTER = { Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' };

// The next move of a known opening, or ''. lines: 'e4 e5 Qh5 ...', chosen at random among those that fit so far.
export function remembered(lines, sans, random = Math.random) {
  if (!lines?.length || sans.length >= MEMORY) return '';
  const so = sans.map(plain).join(' '), next = lines.filter((l) => !so || l.startsWith(so + ' ')).map((l) => l.slice(so && so.length + 1).split(' ')[0]).filter(Boolean);
  return next.length ? next[Math.floor(random() * next.length)] : '';
}

// Two pieces up or down changes how somebody plays. Counted before and after the last move, so that
// a trade in progress does not count.
export function temper(play, now, before) {
  const mood = now <= -2 && before <= -2 ? play.behind : now >= 2 && before >= 2 ? play.ahead : null;
  if (!mood) return { stray: play.stray, style: play.style || {} };
  const style = { ...play.style }; for (const k in mood.style) style[k] = (style[k] || 0) + mood.style[k];
  return { stray: Math.max(0, Math.min(1, play.stray + (mood.stray || 0))), style };
}

// How much a bot likes the look of a move, in centipawns.
export function liking(g, m, { style, sense = 0, plan = '', last = -1 }) {
  const us = g.turn, san = plain(g.san(m)), early = g.full <= 12; let n = 0;
  n += isCapture(m) ? style.capture || 0 : 0;
  n += style[LETTER[san[0]] || (san[0] === 'K' || san[0] === 'O' ? '' : 'pawn')] || 0;
  if (early && plan && ` ${plan} `.includes(` ${san} `)) n += 300;
  const kinds = new Set(facts(g, m, us, last).map((x) => x.kind));
  for (const k of kinds) n += style[k] || 0;
  if (style.storm && !isCapture(m) && !LETTER[san[0]] && san[0] !== 'K' && san[0] !== 'O') { // a pawn that runs at the king
    const king = g.kings[us ^ 1], t = to(m), forward = us ? 7 - (t >> 4) : t >> 4; if (Math.abs((king & 7) - (t & 7)) <= 1 && forward >= 3) n += style.storm;
  }
  if ((early && sense) || style.tidy) {
    const flaws = drawbacks(g, m, { you: us, name: '' }).map((x) => x.kind);
    if (style.tidy && flaws.includes('passed')) n -= style.tidy;
    if (early && sense) n += ['king', 'develop', 'centre', 'ready'].some((k) => kinds.has(k)) ? sense : 0, n -= sense * Math.min(2, flaws.filter((k) => ['king', 'develop', 'early', 'centre'].includes(k)).length);
  }
  return n;
}
export const leadOf = (g, us) => material(g, us);
