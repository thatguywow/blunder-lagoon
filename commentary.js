// Puts a move into words: what it does, or what is wrong with it. Everything said here is
// worked out from the position and from Stockfish's lines, never guessed.
import { Chess, from, to, promo, isCapture, sqName, uci, P, N, B, R, Q, K } from './chess.js';

const NAMES = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
const VAL = [0, 1, 3, 3, 5, 9, 0];
const DIRS = { [N]: [33, 31, 18, 14, -33, -31, -18, -14], [B]: [17, 15, -17, -15], [R]: [16, 1, -16, -1] };
DIRS[Q] = DIRS[K] = [...DIRS[B], ...DIRS[R]];
const type = (p) => p & 7, colour = (p) => p >> 3;

// The same position with the other side to move, or null when that side could take the king.
function flip(g) {
  const f = g.fen().split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
  try { return new Chess(f.join(' ')); } catch { return null; }
}
// Material the side to move wins by capturing on a square, with best play by both there.
function winOn(g, sq) {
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
function hanging(g) {
  const out = [];
  for (const sq of new Set(g.moves().filter(isCapture).map(to))) if (g.board[sq]) { const gain = winOn(g, sq); if (gain > 0) out.push({ sq, piece: g.board[sq], gain }); }
  return out.sort((a, b) => b.gain - a.gain);
}
function mateInOne(g) {
  for (const m of g.moves()) { g.make(m); const mate = g.inCheck() && !g.moves().length; g.undo(); if (mate) return g.san(m); }
  return '';
}
function attacks(g, s) { // squares a piece hits
  const p = g.board[s], t = type(p), out = [];
  if (t === P) return [15, 17].map((d) => s + (colour(p) ? -d : d)).filter((x) => !(x & 0x88));
  for (const d of DIRS[t]) for (let x = s + d; !(x & 0x88); x += d) { out.push(x); if (g.board[x] || t === N || t === K) break; }
  return out;
}
function pinBy(g, s) {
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

// What the side NOT to move would win if it could move now: [{ uci, text }], worst first.
export function threats(fen) {
  const g = new Chess(fen), f = g.inCheck() ? null : flip(g), out = [];
  if (!f) return out;
  for (const m of f.moves()) { f.make(m); const mate = f.inCheck() && !f.moves().length; f.undo(); if (mate) { out.push({ uci: uci(m), text: `threatens ${f.san(m)}, checkmate` }); break; } }
  for (const { sq, piece } of hanging(f).slice(0, 3)) {
    const m = f.moves().filter((x) => to(x) === sq && isCapture(x)).sort((a, b) => (VAL[type(f.board[from(a)])] || 50) - (VAL[type(f.board[from(b)])] || 50))[0];
    out.push({ uci: uci(m), text: `${NAMES[type(piece)]} on ${sqName(sq)}`, piece: NAMES[type(piece)], sq: sqName(sq) });
  }
  return out;
}

// Facts about move m, most important first. Each has a kind and a phrase that follows "It ".
// lastTo is the square of the opponent's last move if that was a capture.
export function facts(g, m, you, lastTo = -1) {
  const us = g.turn, f = from(m), t = to(m), piece = type(g.board[f]), cap = g.board[t] || (isCapture(m) ? P + 8 * (us ^ 1) : 0);
  const whose = (c) => (c === you ? 'your' : c ? "Black's" : "White's");
  const the = (sq, p = g.board[sq]) => `${whose(colour(p))} ${NAMES[type(p)]}${type(p) === K || type(p) === Q ? '' : ' on ' + sqName(sq)}`;
  const mover = `${whose(us)} ${NAMES[piece]}`;
  const wasCheck = g.inCheck(), threat = wasCheck ? null : flip(g), danger = threat ? hanging(threat) : [], mateThreat = threat ? mateInOne(threat) : '';
  const hadMate = mateInOne(g), full = g.full, out = [];
  const add = (kind, text) => out.push({ kind, text });
  const capName = cap ? the(t, cap) : '', room = attacks(g, f).length;
  const sliders = []; // own long-range pieces, to notice lines that open
  for (let x = 0; x < 120; x++) { if (x & 0x88) { x += 7; continue; } const q = g.board[x]; if (q && colour(q) === us && x !== f && [B, R, Q].includes(type(q))) sliders.push([x, attacks(g, x).length]); }
  g.make(m);
  const check = g.inCheck(), over = !g.moves().length;
  if (check && over) { g.undo(); return [{ kind: 'mate', text: 'is checkmate' }]; }
  if (over) { g.undo(); return [{ kind: 'draw', text: 'leaves no legal move, so the game is a draw by stalemate' }]; }
  const loose = hanging(g), lost = loose.find((h) => h.sq === t)?.gain || 0, next = check ? null : flip(g);
  const stopsMate = mateThreat && !mateInOne(g);

  if (cap) {
    const v = VAL[type(cap)], net = v - lost;
    if (t === lastTo && net <= 0) add('take', `takes back on ${sqName(t)}`);
    else if (t === lastTo) add('win', `takes back on ${sqName(t)}`);
    else if (net >= v) add('win', `wins ${capName}`);
    else if (net > 0) add('win', `wins material on ${sqName(t)}`);
    else if (net === 0) add('trade', type(cap) === piece ? `trades ${NAMES[piece]}s` : VAL[type(cap)] === VAL[piece] ? `trades ${mover} for ${capName}` : `takes ${capName} and offers the ${NAMES[piece]} in return`);
    else add('give', `gives up ${mover} for ${capName}`);
  }
  if (promo(m)) add('promote', `promotes to a ${NAMES[promo(m)]}`);
  if (stopsMate) add('guard', `stops the threat of ${mateThreat.replace('#', '')} mate`);

  // What the moved piece now attacks and could profit from.
  const now = type(g.board[t]);
  let hits = [];
  if (!lost) hits = attacks(g, t).filter((x) => g.board[x] && colour(g.board[x]) !== us && (type(g.board[x]) === K || VAL[type(g.board[x])] > VAL[now] || !g.attacked(x, us ^ 1)));
  hits.sort((a, b) => (type(g.board[b]) === K) - (type(g.board[a]) === K) || VAL[type(g.board[b])] - VAL[type(g.board[a])]);
  const big = hits.filter((x) => type(g.board[x]) !== P);
  const isFork = hits.length > 1 && big.length > 0 && now !== K;
  if (isFork) add('fork', `forks ${the(hits[0])} and ${the(hits[1])}`);
  const mateNext = next && !hadMate ? mateInOne(next) : '';
  if (mateNext) add('threat', `threatens ${mateNext.replace('#', '')}, checkmate`);
  const pin = !lost && pinBy(g, t);
  if (pin) add('pin', `pins ${the(pin.front)} to the ${NAMES[type(g.board[pin.back])]}`);
  if (check && !isFork) add('check', 'gives check');
  if (wasCheck) add('escape', 'gets out of check');

  const saved = danger.find((h) => !loose.some((l) => l.sq === (h.sq === f ? t : h.sq)));
  if (saved && !cap && !stopsMate) {
    if (saved.sq === f) add('save', `moves ${the(t)} out of danger`.replace(` on ${sqName(t)}`, ''));
    else add('save', `${g.attacked(saved.sq, us ^ 1) ? 'protects' : 'ends the attack on'} ${the(saved.sq)}`);
  }
  if (!isFork && !pin && hits[0] !== undefined && type(g.board[hits[0]]) !== K) add('attack', `attacks ${the(hits[0])}`);

  const home = us ? 7 : 0, rank = us ? 7 - (t >> 4) : t >> 4, castled = piece === K && Math.abs(t - f) === 2;
  if (castled) add('king', 'brings the king to safety and the rook into play');
  if ((piece === N || piece === B) && f >> 4 === home && t >> 4 !== home) add('develop', `develops the ${NAMES[piece]}`);
  if (piece === P && !cap) {
    if ((t & 7) === 3 || (t & 7) === 4) { if (rank === 3) add('centre', 'takes space in the centre'); else if (rank === 2 && full < 12) add('centre', 'supports the centre and opens a line for a bishop'); }
    let passed = rank >= 4;
    for (let x = t + (us ? -16 : 16); passed && !(x & 0x88); x += us ? -16 : 16) for (const k of [-1, 0, 1]) if (!((x + k) & 0x88) && g.board[x + k] === P + 8 * (us ^ 1)) passed = false;
    if (passed && !promo(m)) add('passed', 'pushes a passed pawn closer to promotion');
  }
  if (piece === R && !castled) { let own = false; for (let x = t & 7; x < 128; x += 16) if (g.board[x] === P + 8 * us) own = true; if (!own && (f & 7) !== (t & 7)) add('file', `puts the rook on the open ${'abcdefgh'[t & 7]}-file`); }
  if (piece === Q && full <= 5 && !cap && !out.some((x) => x.kind === 'save')) add('early', 'brings the queen out early, where cheaper pieces can chase her');
  // Quieter points, so that a calm move still gets a reason.
  const line = sliders.map(([x, n]) => [x, g.board[x] ? attacks(g, x).length - n : 0]).sort((a, b) => b[1] - a[1])[0];
  if (line && line[1] > 1 && !castled && !out.some((x) => x.kind === 'centre')) add('open', `opens a line for ${whose(us)} ${NAMES[type(g.board[line[0]])]}`);
  if (piece === P && !cap && rank === 2 && ((t & 7) === 0 || (t & 7) === 7) && !out.some((x) => x.kind === 'attack')) {
    const spot = t + (us ? -16 : 16) + ((t & 7) ? -1 : 1);
    if ([...g.board].some((q, x) => !(x & 0x88) && q && colour(q) !== us && (type(q) === N || type(q) === B) && attacks(g, x).includes(spot))) add('luft', `keeps ${whose(us ^ 1)} pieces off ${sqName(spot)}`);
  }
  if (piece === P && !cap && rank >= 3 && !out.some((x) => x.kind === 'centre' || x.kind === 'passed')) add('space', 'gains space');
  if ([N, B, R, Q].includes(piece) && attacks(g, t).length - room >= 3) add('room', `gives the ${NAMES[piece]} more room`);
  if (piece === K && !castled && !wasCheck && !/q/i.test(g.fen().split(' ')[0])) {
    const mid = (x) => Math.max(Math.abs((x & 7) - 3.5), Math.abs((x >> 4) - 3.5));
    if (mid(t) < mid(f)) add('walk', 'brings the king closer to the centre');
  }
  g.undo();
  return out;
}
const STRONG = new Set(['mate', 'win', 'promote', 'fork', 'threat', 'pin', 'guard']);
// Two facts in one sentence. A fact can have an "and" of its own.
const join = ([a, b]) => (!b ? a || '' : /^supports the centre and/.test(b) && !a.includes(' and ') ? `${a}, ${b}` : a.includes(' and ') ? `${a}, and ${b}` : `${a} and ${b}`);
const it = (list, max = 2) => { const s = join(list.slice(0, max).map((x) => x.text)); return s ? `It ${s}.` : ''; };

// What a move does, for the opening lessons. prev is the move before it when that was a capture.
export function describe(fen, move, you, prev) {
  const g = new Chess(fen), m = g.parse(move);
  const all = facts(g, m, you, prev ? sqTo(prev) : -1).filter((x) => x.kind !== 'early'), main = all.filter((x) => x.kind !== 'room');
  return it(main.length ? main : all);
}

// Clues for finding the best move, without naming it: first what the position is about, then which piece.
const IDEA = {
  guard: (them) => `${them} threatens checkmate. That has to be stopped.`,
  save: () => 'One of your pieces is in danger. Find the best way to deal with it.',
  win: () => 'Something can be won here. Look at every capture.',
  fork: () => 'One move attacks two things at once.',
  promote: () => 'A pawn can reach the last rank.',
  threat: () => 'One move creates a threat of checkmate.',
  pin: () => 'One move pins a piece, so that it cannot move away freely.',
  escape: () => 'You are in check. Look at every way out, not just the first.',
  take: () => 'You can take something back.',
  trade: () => 'An exchange is the best choice here.',
  give: () => 'The best move gives up material for something bigger.',
  check: () => 'Look at your checks.',
};
export function clues(fen, before, you) {
  const g = new Chess(fen), best = before.lines[0], m = g.parse(best.uci), us = g.turn, mate = before.mate !== undefined && before.mate * (us ? -1 : 1) > 0 ? Math.abs(before.mate) : 0;
  const kind = facts(g, m, you).map((x) => x.kind).find((k) => IDEA[k]);
  return { idea: mate ? `There is a forced checkmate in ${mate}.` : kind ? IDEA[kind](us ? 'White' : 'Black') : 'The best move is neither a capture nor a check. Look for a calm move that improves your position.',
    piece: `Look at your ${NAMES[type(g.board[from(m)])]} on ${sqName(from(m))}.`, sq: sqName(from(m)) };
}

// A real offer of material: the opponent can win at least two points more than the move took.
export function isSacrifice(fen, move) {
  const g = new Chess(fen), m = g.parse(move), before = flip(g), cap = VAL[type(g.board[to(m)])];
  if (g.inCheck()) return false;
  const had = before ? hanging(before)[0]?.gain || 0 : 0;
  g.make(m);
  const top = hanging(g)[0]?.gain || 0;
  return top - cap >= 2 && top > had;
}

// Chances are for the side that moved. Returns { text, tip, why }: tip names the better move,
// prev is the opponent's last move if it was a capture. why is the kind of error: mated, hanging, tactic, missed or position.
export function comment({ fen, move, prev, cls, before, after, chanceBefore, chanceAfter, you, opening }) {
  const g = new Chess(fen), m = g.parse(move), us = g.turn, side = us ? 'Black' : 'White', rival = us ? 'White' : 'Black';
  const lastTo = prev ? sqTo(prev) : -1, mine = facts(g, m, you, lastTo), bad = ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(cls);
  const whose = (c) => (c === you ? 'your' : c ? "Black's" : "White's"), cap1 = (s) => s[0].toUpperCase() + s.slice(1);
  const best = before.lines[0], bm = best && g.parse(best.uci);
  let tip = '';
  if (cls !== 'best' && cls !== 'brilliant' && cls !== 'great' && cls !== 'forced' && cls !== 'book' && bm && best.uci !== move) {
    const why = it(facts(g, bm, you, lastTo).filter((x) => x.kind !== 'early'));
    tip = `${bad ? 'Better was' : 'Also strong was'} ${best.line[0]}. ${why}`.trim();
  }
  if (!bad) {
    const why = it(mine.filter((x) => x.kind !== 'early' || cls !== 'best'));
    const lead = cls === 'brilliant' ? 'A sacrifice that works. ' : cls === 'great' ? 'The only move that keeps things on track. ' : cls === 'forced' ? 'The only legal move. ' : cls === 'book' && opening ? `${opening}. ` : '';
    const calm = chanceAfter >= 80 ? `It keeps ${whose(us)} winning position under control.` : chanceAfter >= 58 ? `A quiet move that keeps ${whose(us)} edge.`
      : chanceAfter > 42 ? 'A quiet move. The position stays level.' : chanceAfter > 20 ? `A solid try in a position where ${rival} stands better.` : `There is little better here. ${rival} is well ahead.`;
    return { text: lead + (why || calm), tip };
  }
  // What went wrong, most concrete reason first.
  let text = '', why = 'position';
  const danger = g.inCheck() ? [] : hanging(flip(g) || g).filter((h) => colour(h.piece) === us), took = VAL[type(g.board[to(m)])];
  g.make(m);
  const mate1 = mateInOne(g), reply = after.lines[0], rm = reply && g.parse(reply.uci), loose = hanging(g);
  const sign = us ? -1 : 1, oppMate = after.mate !== undefined && after.mate * sign < 0 ? Math.abs(after.mate) : 0;
  const hadMate = before.mate !== undefined && before.mate * sign > 0 ? Math.abs(before.mate) : 0;
  const hit = rm && loose.find((h) => h.sq === to(rm) && h.gain - took >= 1);
  const the = (h) => `${whose(us)} ${NAMES[type(h.piece)]} on ${sqName(h.sq)}`;
  if (mate1) { why = 'mated'; text = `It allows ${mate1.replace('#', '')}, checkmate.`; }
  else if (oppMate) { why = 'mated'; text = `It allows a forced checkmate in ${oppMate}.`; }
  else if (hadMate) { why = 'missed'; text = `There was a forced checkmate in ${hadMate} here.`; }
  else if (g.result()) text = 'It lets the game end in a draw.';
  else if (hit) {
    why = 'hanging';
    const old = hit.sq !== to(m) && danger.some((d) => d.sq === hit.sq);
    text = old ? `${cap1(the(hit))} was already under attack, and this does not help it.`
      : hit.sq === to(m) ? `${cap1(whose(us))} ${NAMES[type(hit.piece)]} can be taken on ${sqName(hit.sq)}${hit.gain >= VAL[type(hit.piece)] ? ' for free' : ''}.`
        : `It leaves ${the(hit)} open to capture.`;
  } else if (rm) {
    const strong = facts(g, rm, you, to(m)).filter((x) => STRONG.has(x.kind));
    if (strong.length) why = 'tactic';
    if (strong.length) text = `${rival} can answer ${reply.line[0]}, which ${join(strong.slice(0, 2).map((x) => x.text))}.`;
  }
  g.undo();
  if (why === 'position' && cls === 'miss') why = 'missed';
  if (!text && cls === 'miss') text = `${us === you ? 'Your opponent' : side === 'White' ? 'Black' : 'White'} had just gone wrong, and this lets the chance go.`;
  if (!text && bm && facts(g, bm, you, lastTo).some((x) => STRONG.has(x.kind))) { why = 'missed'; text = 'There was something stronger. Look for checks, captures and threats.'; }
  if (!text && mine.some((x) => x.kind === 'early')) text = it(mine.filter((x) => x.kind === 'early'));
  if (!text && chanceBefore >= 65 && chanceAfter > 42 && chanceAfter < 58) text = `It lets ${whose(us)} advantage go. The game is close to level again.`;
  if (!text && chanceAfter > 42 && chanceAfter < 58) text = 'It gives up a little ground, but the game is still close to level.';
  if (!text) text = chanceBefore >= 50 && chanceAfter < 50 ? `It hands the better position to ${rival}.` : chanceBefore >= 50 ? `It gives away part of ${whose(us)} advantage.` : `It makes ${whose(us)} position harder to hold.`;
  return { text, tip, why };
}
const sqTo = (u) => 'abcdefgh'.indexOf(u[2]) + (u[3] - 1) * 16;
