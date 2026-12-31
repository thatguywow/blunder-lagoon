// Puts a move into words: what it does, or what is wrong with it. Everything said here is
// worked out from the position and from Stockfish's lines, never guessed.
import { Chess, from, to, promo, isCapture, sqName, uci, P, N, B, R, Q, K } from './chess.js';
import { NAMES, VAL, around, asleep, attacks, colour, flip, hanging, mateInOne, material, passed, pawnsOf, pinBy, rankOf, sqTo, squaresOf, type, winOn } from './sight.js';
import { RANK, TIME, balance, byRank, chance, drawbacks, missed, worth } from './reasons.js';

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

// Facts about move m, most important first (RANK in reasons.js). Each has a kind and a phrase that follows "It ".
// lastTo is the square of the opponent's last move if that was a capture.
export function facts(g, m, you, lastTo = -1) {
  const us = g.turn, f = from(m), t = to(m), piece = type(g.board[f]), cap = g.board[t] || (isCapture(m) ? P + 8 * (us ^ 1) : 0);
  const whose = (c) => (c === you ? 'your' : c ? 'Black’s' : 'White’s');
  const the = (sq, p = g.board[sq]) => `${whose(colour(p))} ${NAMES[type(p)]}${type(p) === K || type(p) === Q ? '' : ' on ' + sqName(sq)}`;
  const mover = `${whose(us)} ${NAMES[piece]}`;
  const wasCheck = g.inCheck(), { danger, mateThreat, hadMate } = around(g);
  const full = g.full, out = [], bits = us ? 12 : 3, ready = (b) => [us ? [117, 118, 113, 114, 115] : [5, 6, 1, 2, 3]][0].slice(b ? 2 : 0, b ? 5 : 2).every((x) => !g.board[x]);
  const couldCastle = [0, 1].some((b) => g.castle & bits & (b ? 10 : 5) && ready(b)), blocked = pawnsOf(g, us ^ 1).filter((x) => passed(g, us ^ 1, x)), lead = material(g, us);
  const add = (kind, text) => out.push({ kind, text });
  const capName = !cap ? '' : g.board[t] ? the(t, cap) : `${the(t + (us ? 16 : -16), cap)} en passant`, // that pawn stands beside, not on the square moved to
    room = attacks(g, f).length;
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
    else if (net === 0) add('trade', lead >= 3 && VAL[type(cap)] === VAL[piece] && piece !== P ? `trades ${NAMES[piece]}${piece === type(cap) ? 's' : ` for ${NAMES[type(cap)]}`} while ahead, which makes winning simpler` : type(cap) === piece ? `trades ${NAMES[piece]}s` : VAL[type(cap)] === VAL[piece] ? `trades ${mover} for ${capName}` : `takes ${capName} and offers the ${NAMES[piece]} in return`);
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
  if (wasCheck && (piece === K || !cap)) add('escape', piece === K ? 'steps out of check' : `blocks the check with the ${NAMES[piece]}`);

  const saved = danger.find((h) => !loose.some((l) => l.sq === (h.sq === f ? t : h.sq)));
  if (saved && !cap && !stopsMate) {
    if (saved.sq === f) add('save', `moves ${the(t)} out of danger`.replace(` on ${sqName(t)}`, ''));
    else add('save', `${g.attacked(saved.sq, us ^ 1) ? 'protects' : 'ends the attack on'} ${the(saved.sq)}`);
  }
  if (!isFork && !pin && hits[0] !== undefined && type(g.board[hits[0]]) !== K) add('attack', `attacks ${the(hits[0])}`);

  const home = us ? 7 : 0, rank = us ? 7 - (t >> 4) : t >> 4, castled = piece === K && Math.abs(t - f) === 2;
  if (castled) add('king', 'brings the king to safety and the rook into play');
  if ((piece === N || piece === B) && f >> 4 === home && t >> 4 !== home) add('develop', `develops the ${NAMES[piece]}${cap ? '' : ` to ${sqName(t)}`}`);
  if (piece === P && !cap) {
    if ((t & 7) === 3 || (t & 7) === 4) { if (rank === 3) add('centre', full > 1 && full < 12 && pawnsOf(g, us).some((x) => x !== t && [3, 4].includes(x & 7) && rankOf(us, x) >= 3) ? 'builds a broad centre' : 'takes space in the centre'); else if (rank === 2 && full < 12) add('centre', 'supports the centre and opens a line for a bishop'); }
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
  const now2 = attacks(g, t), enemy = (x, k) => g.board[x] === k + 8 * (us ^ 1), own = (x, k) => g.board[x] === k + 8 * us, file = 'abcdefgh'[t & 7], on = (k) => squaresOf(g, (p) => p === k + 8 * us);
  if (!castled && g.castle & bits && !couldCastle && [0, 1].some((b) => g.castle & bits & (b ? 10 : 5) && ready(b))) add('ready', 'clears the way to castle');
  if (piece !== R && !castled && f >> 4 === home) { const [a, b] = on(R).filter((x) => x >> 4 === home); if (b !== undefined && f > a && f < b && Array.from({ length: b - a - 1 }, (_, i) => a + 1 + i).every((x) => !g.board[x])) add('rooks', 'connects the rooks'); }
  if (piece === B && !lost && rank === 1 && [1, 6].includes(t & 7) && f >> 4 === home) add('diagonal', 'puts the bishop on the long diagonal');
  if (piece === P && !cap && rank === 2 && [1, 6].includes(t & 7) && own(t + (us ? 16 : -16) + ((t & 7) === 1 ? 1 : -1) + (us ? 16 : -16), B)) add('diagonal', `makes room for the bishop on ${sqName(t + (us ? 16 : -16))}`);
  if (piece === P && !cap) { const hit = now2.find((x) => enemy(x, P) && !hits.includes(x)); if (hit !== undefined) add('challenge', `challenges ${the(hit)}`); }
  if (piece === P && !cap && rank === 2 && (t & 7) === 2 && own(t + (us ? 16 : -16) + 1, P)) add('support', `prepares to push the pawn to d${us ? 5 : 4}`);
  const weak = us ? 21 : 101; // f2 or f7, which only the king guards at the start
  if ([B, N, Q].includes(piece) && !lost && full <= 12 && now2.includes(weak) && enemy(weak, P) && enemy(us ? 4 : 116, K) && !squaresOf(g, (p, x) => colour(p) !== us && type(p) !== K && type(p) !== P && attacks(g, x).includes(weak)).length) add('aim', `points at ${sqName(weak)}, which only the king guards`);
  if ([N, B, K, R].includes(piece)) { const stop = blocked.find((x) => x + (us ? 16 : -16) === t && g.board[x]); if (stop !== undefined && !lost) add('block', `stands in the way of ${the(stop)}`); }
  if (piece === N && !lost && rank >= 3 && rank <= 5) {
    const guard = [15, 17].some((d) => { const x = t + (us ? d : -d); return !(x & 0x88) && own(x, P); }), chased = pawnsOf(g, us ^ 1).some((x) => Math.abs((x & 7) - (t & 7)) === 1 && rankOf(us, x) > rank);
    if (guard && !chased) add('outpost', `settles on ${sqName(t)}, where no pawn can chase it away`);
  }
  if (piece === R && !lost && !castled) {
    if (rank === 6 && (us ? 7 - (f >> 4) : f >> 4) !== 6 && pawnsOf(g, us ^ 1).filter((x) => rankOf(us, x) === 6).length > 1) add('seventh', `brings the rook to the ${us ? 'second' : 'seventh'} rank, among the pawns`);
    const other = on(R).find((x) => x !== t && (x & 7) === (t & 7)); if (other !== undefined && now2.includes(other) && (f & 7) !== (t & 7)) add('double', `doubles the rooks on the ${file}-file`);
    const behind = now2.find((x) => own(x, P) && (x & 7) === (t & 7) && rankOf(us, x) > rank && rankOf(us, x) >= 4 && passed(g, us, x)); if (behind !== undefined) add('support', `supports the passed pawn on ${sqName(behind)} from behind`);
    if (!out.some((x) => x.kind === 'file' || x.kind === 'double') && (f & 7) !== (t & 7)) {
      const line2 = squaresOf(g, (p, x) => (x & 7) === (t & 7) && colour(p) !== us && [Q, K].includes(type(p)) && !pawnsOf(g, us).some((y) => (y & 7) === (t & 7)))[0];
      if (line2 !== undefined && pawnsOf(g, us ^ 1).filter((y) => (y & 7) === (t & 7)).length < 2) add('file', `lines the rook up with ${whose(us ^ 1)} ${NAMES[type(g.board[line2])]}`);
    }
  }
  if (piece === P && !cap && !promo(m) && rank >= 3 && !out.some((x) => ['centre', 'passed', 'challenge'].includes(x.kind))) add('space', (t & 7) < 3 ? 'gains space on the queenside' : (t & 7) > 4 ? 'gains space on the kingside' : 'gains space in the middle');
  if (!lost && !out.some((x) => ['save', 'win', 'fork', 'threat'].includes(x.kind))) { // one more guard for something that is under fire
    const near = now2.filter((x) => g.board[x] && colour(g.board[x]) === us && type(g.board[x]) !== K && g.attacked(x, us ^ 1)).sort((a, b) => VAL[type(g.board[b])] - VAL[type(g.board[a])])[0];
    if (near !== undefined) add('cover', `gives ${the(near)} extra protection`);
  }
  if ([N, B, R, Q].includes(piece) && now2.length - room >= 3 && !out.some((x) => ['develop', 'file', 'diagonal'].includes(x.kind))) add('room', `gives the ${NAMES[piece]} more room`);
  if (piece === K && !castled && !wasCheck && !/q/i.test(g.fen().split(' ')[0])) {
    const mid = (x) => Math.max(Math.abs((x & 7) - 3.5), Math.abs((x >> 4) - 3.5));
    if (mid(t) < mid(f)) add('walk', 'brings the king closer to the centre');
  }
  g.undo();
  return byRank(out);
}
const STRONG = new Set(['mate', 'win', 'promote', 'fork', 'threat', 'pin', 'guard']);
// Two facts in one sentence. A fact can have an "and" of its own.
const join = ([a, b]) => (!b ? a || '' : /^supports the centre and/.test(b) && !a.includes(' and ') ? `${a}, ${b}` : a.includes(' and ') || a.includes(', ') ? `${a}, and ${b}` : `${a} and ${b}`);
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

// A real offer of a piece: the opponent can win at least two points more than the move took.
export function isSacrifice(fen, move) {
  const g = new Chess(fen), took = (x) => VAL[type(g.board[to(x)])] + (promo(x) ? VAL[promo(x)] - 1 : 0), m = g.parse(move), t = to(m), cap = took(m), before = flip(g);
  if (g.inCheck()) return false;
  // Pieces, not pawns, and a pawn that has just become a piece was only a pawn.
  const offer = (x, pos) => hanging(pos).find((h) => type(h.piece) !== P && !(promo(x) && h.sq === to(x))), had = before ? hanging(before).find((h) => type(h.piece) !== P)?.gain || 0 : 0;
  const open = new Map(hanging(g).map((h) => [h.sq, h.gain])); // what could be taken anyway
  g.make(m); const give = offer(m, g);
  const least = cap === 1 && give?.sq === t ? 1 : 2; // a knight for two pawns is one too
  if (!give || give.gain - cap < least) { g.undo(); return false; }
  if (give.gain > had && give.gain - cap >= 2) { g.undo(); return true; }
  // It was attacked already, or little is given: then it only is a sacrifice when more could have been saved, and when taking it does not simply lose as much elsewhere.
  // What each way of taking it is worth: the piece, less what is taken back there, less what is lost elsewhere because of it.
  const worth = g.moves().filter((x) => to(x) === give.sq).map((x) => { const value = VAL[type(g.board[give.sq])]; g.make(x); const n = value - winOn(g, give.sq) - (hanging(g).find((h) => h.sq !== give.sq && h.gain > (open.get(h.sq) || 0))?.gain || 0); g.undo(); return n; }); g.undo();
  if (Math.max(0, ...worth) - cap < least) return false;
  return g.moves().some((x) => { const won = took(x); g.make(x); const lost = offer(x, g)?.gain || 0; g.undo(); return lost - won <= give.gain - cap - least; });
}

// The first way to put something that was not said lately, or the first one of all.
const fresh = (ways, said) => ways.find((w) => !said.some((x) => x.includes(w))) || ways[0];
const HELPS = { centre: 'controlling the centre with', develop: 'bringing out a piece with', king: 'castling with', ready: 'getting ready to castle with' };
// Good moves for the same purpose, when the student strayed from it early in the game.
function advice(g, before, you, lastTo) {
  if (g.full > 12) return '';
  const sign = g.turn ? -1 : 1, value = (l) => (l.mate !== undefined ? 9999 * Math.sign(l.mate) : l.cp ?? 0) * sign, good = before.lines.filter((l) => value(before.lines[0]) - value(l) <= 40);
  for (const k of ['king', 'centre', 'develop', 'ready']) {
    const list = good.filter((l) => { const what = facts(g, g.parse(l.uci), you, lastTo).map((x) => x.kind); return what.includes(k) && !what.some((x) => RANK[x] <= 2); }).map((l) => l.line[0]).slice(0, 2);
    if (list.length) return k === 'king' ? 'Try castling instead.' : `Try ${HELPS[k]} ${list.join(' or ')} instead.`;
  }
  return '';
}
// The piece that can do least: something to look for when nothing is going on.
function idle(g, us) {
  const list = squaresOf(g, (p) => colour(p) === us && (g.full > 14 ? [N, B, R] : [N, B]).includes(type(p))).map((x) => [x, attacks(g, x).filter((y) => !g.board[y] || colour(g.board[y]) !== us).length]).sort((a, b) => a[1] - b[1]);
  return list.length > 1 && list[0][1] <= 3 ? list[0] : null;
}

// clue, after a slip of the opponent, says what to look for without naming the move.
const afterMove = (fen, move) => { const g = new Chess(fen); g.make(g.parse(move)); return g.fen(); };

// Chances are for the side that moved. Returns { text, tip, why }: tip names the better move,
// prev is the opponent's last move if it was a capture. why is the kind of error: mated, hanging, tactic, missed or position.
// name is what the opponent is called, and said the last few comments, so that nothing is said twice in a row.
export function comment({ fen, move, prev, cls, before, after, chanceBefore, chanceAfter, you, opening, name = '', said = [] }) {
  const g = new Chess(fen), m = g.parse(move), us = g.turn, me = us === you, side = us ? 'Black' : 'White', rival = us ? 'White' : 'Black', who = me ? 'you' : name || side;
  const lastTo = prev ? sqTo(prev) : -1, mine = facts(g, m, you, lastTo), bad = ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(cls);
  const whose = (c) => (c === you ? 'your' : c ? 'Black’s' : 'White’s'), cap1 = (s) => s[0].toUpperCase() + s.slice(1);
  const best = before.lines[0], bm = best && g.parse(best.uci), wanted = bm && best.uci !== move ? facts(g, bm, you, lastTo).filter((x) => x.kind !== 'early') : [];
  let tip = '';
  if (cls !== 'best' && cls !== 'brilliant' && cls !== 'great' && cls !== 'forced' && cls !== 'book' && wanted) {
    if (bm && best.uci !== move) tip = `${bad ? 'Better was' : 'Also strong was'} ${best.line[0]}. ${it(wanted)}`.trim();
  }
  if (!bad) {
    const rest = mine.filter((x) => !/^takes back/.test(x.text)), does = (cls === 'brilliant' && rest.length ? rest : mine).filter((x) => x.kind !== 'early' || cls !== 'best'), // what is given up matters then, not what is taken back
      lead = cls === 'brilliant' ? 'A sacrifice that works. ' : cls === 'great' ? 'The only move that keeps things on track. ' : cls === 'forced' ? 'The only legal move. ' : cls === 'book' && opening ? `${opening}. ` : '';
    // Another pair of facts when the first was said just now: "develops the knight" once is enough.
    const ways = [it(does), ...(does.length > 2 ? [it([does[0], does[2]]), it(does.slice(1))] : []), ...(does.length > 1 ? [it(does, 1), it(does.slice(1), 1)] : [])].filter(Boolean);
    let why = ways.length ? fresh(ways, said) : '';
    if (!why && cls === 'good') why = drawbacks(g, m, { you, name: who }).map((x) => fresh(x.say, said))[0] || '';
    if (!why) {
      g.make(m); const least = g.full > 8 && idle(g, us), home = g.full <= 12 ? asleep(g, us).length : 0, piece = least && `${NAMES[type(g.board[least[0]])]} on ${sqName(least[0])}`; g.undo();
      const calm = chanceAfter >= 80 ? [`It keeps ${whose(us)} winning position under control.`, me ? 'Nothing is given away, and you are winning.' : `Nothing is given away, and ${side} is winning.`, `A calm move. ${me ? 'You are' : `${side} is`} far ahead, so simple moves are enough.`]
        : chanceAfter >= 58 ? [`A quiet move that keeps ${whose(us)} edge.`, me ? 'You stay a little better.' : `${side} stays a little better.`]
          : chanceAfter > 42 ? ['A quiet move. The position stays level.', 'Nothing changes much, and the game is balanced.', 'A waiting move. Neither side is better.']
            : chanceAfter > 20 ? [`A solid try in a position where ${rival} stands better.`, `It holds on for now. ${rival} is still better.`, 'It does not make things worse.'] : [`There is little better here. ${rival} is well ahead.`, `It changes little. ${rival} is winning.`, `${rival} is far ahead, and no move here changes that.`];
      const look = piece && chanceAfter > 20 && chanceAfter < 80 ? [me ? `A quiet move. Your least active piece now is the ${piece}.` : `A quiet move. ${side}'s least active piece is the ${piece}.`] : home > 1 ? [me ? `A quiet move. You still have ${['', '', 'two', 'three', 'four'][home]} pieces to bring out.` : `A quiet move. ${side} still has ${['', '', 'two', 'three', 'four'][home]} pieces to bring out.`] : [];
      why = fresh([...look, ...calm], said);
    }
    return { text: lead + why, tip, does: mine.map((x) => x.kind) };
  }
  // What went wrong, most concrete reason first.
  let text = '', why = 'position';
  const { danger } = around(g), took = VAL[type(g.board[to(m)])];
  g.make(m);
  const mate1 = mateInOne(g), reply = after.lines[0], rm = reply && g.parse(reply.uci), loose = hanging(g), answer = rm ? facts(g, rm, you, isCapture(m) ? to(m) : -1) : [];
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
    const strong = answer.filter((x) => STRONG.has(x.kind) && !/^takes back/.test(x.text));
    if (strong.length) why = 'tactic';
    if (strong.length) text = `${rival} can answer ${reply.line[0]}, which ${join(strong.slice(0, 2).map((x) => x.text))}.`;
  }
  g.undo();
  // Further down Stockfish's line something is lost, or could have been won.
  if (!text && reply) {
    const lost = balance(g, m, reply.line), won = bm && balance(g, bm, best.line.slice(1));
    if (lost && lost.change < 0 && lost.moves > 0 && lost.moves <= 5) { why = 'tactic'; const line = reply.line.slice(0, lost.moves); text = `It loses ${worth(-lost.change)} after ${line.length > 1 ? `${line.slice(0, -1).join(', ')} and ${line.at(-1)}` : line[0]}.`; }
    else if (won && won.change > 0 && won.change > (lost?.change || 0) && won.moves > 1) { why = 'missed'; const look = 'Look at captures and checks, and at what comes after them.';
      text = me ? `${fresh([`There was a way to win ${worth(won.change)} here.`, `You could have won ${worth(won.change)} here.`], said)}${said.some((x) => x.includes(look)) ? '' : ` ${look}`}` : `${cap1(who)} could have won ${worth(won.change)} here.`; }
  }
  if (why === 'position' && cls === 'miss') why = 'missed';
  if (!text) {
    const flaws = drawbacks(g, m, { you, name: who }), ideas = missed(wanted, me, g.full <= 12), strong = ideas.find((x) => RANK[x.kind] <= 3 && STRONG.has(x.kind)), wing = (x) => ['develop', 'early'].includes(x.kind);
    if (strong) why = 'missed';
    // A reason that was not given lately comes first, then the order of the reasons decides.
    const all = [...(strong ? [strong] : []), ...flaws, ...ideas.filter((x) => x !== strong)], pick = all.map((x) => [x, x.say.find((w) => !said.some((y) => y.includes(w)))]).find(([, w]) => w);
    if (pick) {
      const [x, words] = pick, flaw = flaws.includes(x); let more = '';
      if (flaw && me && RANK[x.kind] >= 4) more = advice(g, before, you, lastTo);
      else if (words.includes('Look for')) more = ' ';
      else if (flaw && !me && wing(x)) { const now = answer.find((y) => TIME[y.kind]); more = now ? (now.kind === 'centre' && !words.includes('centre') ? 'You have time to take control of the centre.' : TIME[now.kind]) : ''; }
      if (!more) { const other = me && flaw ? ideas.find((y) => y.kind !== x.kind && RANK[y.kind] <= 7) : null; more = other ? fresh(other.say, said) : !me ? chance(answer) : ''; }
      text = words + (more.trim() && !said.some((y) => y.includes(more)) ? ` ${more}` : '');
    }
  }
  if (!text && cls === 'miss') text = `${us === you ? 'Your opponent' : rival} had just gone wrong, and this lets the chance go.`;
  if (!text && chanceBefore >= 65 && chanceAfter > 42 && chanceAfter < 58) text = `It lets ${whose(us)} advantage go. The game is close to level again.`;
  if (!text && chanceAfter > 42 && chanceAfter < 58) text = fresh(['It gives up a little ground, but the game is still close to level.', 'Not the most useful move, but the game stays close to level.', 'A small step back. The position is still balanced.'], said);
  if (!text) text = fresh(chanceBefore >= 50 && chanceAfter < 50 ? [`It hands the better position to ${rival}.`, `From here ${rival} has the easier game.`] : chanceBefore >= 50 ? [`It gives away part of ${whose(us)} advantage.`, `${cap1(whose(us))} advantage gets smaller.`] : [`It makes ${whose(us)} position harder to hold.`, `${rival}'s advantage grows a little.`, `It gives ${rival} more to work with.`], said);
  return { text, tip, why, does: mine.map((x) => x.kind), ...(!me && reply && after.lines.length && { clue: clues(afterMove(fen, move), after, you).idea }) };
}
