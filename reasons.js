// Why a move is not the best one, when nothing is lost at once. Every reason is checked on the
// board, and they are said in the order a coach would think of them (RANK).
import { from, to, isCapture, sqName, P, N, B, R, Q, K } from './chess.js';
import { NAMES, VAL, asleep, attacks, colour, flip, hanging, kingOf, material, passed, pawnsOf, rankOf, squaresOf, type } from './sight.js';

// 1 threats of checkmate, 2 loose pieces and material, 3 tactics, 4 king safety, 5 development,
// 6 the centre, 7 pawns, 8 how active the pieces are. General words about the evaluation come last.
export const RANK = {
  mate: 1, draw: 1, guard: 1, threat: 1, win: 2, promote: 2, take: 2, trade: 2, give: 2, save: 2, line: 2,
  fork: 3, pin: 3, check: 3, escape: 3, attack: 3, king: 4, ready: 4, luft: 4, develop: 5, early: 5, rooks: 5, diagonal: 5,
  centre: 6, challenge: 6, aim: 6, passed: 7, block: 7, support: 7, file: 8, double: 8, seventh: 8, outpost: 8, open: 8, space: 8, cover: 8, walk: 8, room: 9,
};
export const byRank = (list) => list.map((x, i) => [x, i]).sort(([a, i], [b, j]) => RANK[a.kind] - RANK[b.kind] || i - j).map(([x]) => x);

const COUNT = ['no', 'one', 'two', 'three', 'four'], file = (s) => 'abcdefgh'[s & 7], CENTRE = [3, 4];
const rights = (g, us) => (g.fen().split(' ')[2].match(us ? /[kq]/g : /[KQ]/g) || []).length;
const queens = (g, us) => squaresOf(g, (p) => p === Q + 8 * us).length;
const lonely = (g, us) => { const all = pawnsOf(g, us), files = new Set(all.map((x) => x & 7)); return all.filter((x) => !files.has((x & 7) - 1) && !files.has((x & 7) + 1)); };
const pieces = (g) => squaresOf(g, (p) => ![P, K].includes(type(p))).length;

// ctx: you (the student's colour), name (who moved, if it was not the student). Returns [{ kind, say: [ways to put it] }].
export function drawbacks(g, m, { you, name }) {
  const us = g.turn, them = us ^ 1, me = us === you, f = from(m), t = to(m), piece = type(g.board[f]), took = isCapture(m), full = g.full, home = us ? 7 : 0, out = [];
  const your = me ? 'your' : us ? "Black's" : "White's", its = me ? 'your' : 'the', add = (kind, ...say) => out.push({ kind, say: say.filter(Boolean) });
  const start = pieces(g) >= 10 && full <= 12, still = asleep(g, us).filter((x) => x !== f), wasCheck = g.inCheck(), room = attacks(g, f).length, side = us ? 'Black' : 'White', rival = us ? 'White' : 'Black';
  const danger = wasCheck ? [] : hanging(flip(g) || g).filter((h) => colour(h.piece) === us), king = kingOf(g, us), had = rights(g, us), castles = piece === K && Math.abs(t - f) === 2;
  const before = { doubled: new Map(), lonely: lonely(g, us), passed: pawnsOf(g, them).filter((x) => passed(g, them, x)), pairs: squaresOf(g, (p) => p === B + 8 * us).length, lead: material(g, us) };
  for (const x of pawnsOf(g, us)) before.doubled.set(x & 7, (before.doubled.get(x & 7) || 0) + 1);
  const lines = squaresOf(g, (p, x) => colour(p) === us && x !== f && [B, R, Q].includes(type(p))).map((x) => [x, attacks(g, x).length, attacks(g, x).some((y) => !g.board[y])]), centrePawns = pawnsOf(g, us).filter((x) => CENTRE.includes(x & 7) && rankOf(us, x) >= 3).length;
  g.make(m);
  const check = g.inCheck(), now = attacks(g, t).length, loose = hanging(g), hits = attacks(g, t).some((x) => g.board[x] && colour(g.board[x]) === them && (VAL[type(g.board[x])] > VAL[piece] || type(g.board[x]) === K || !g.attacked(x, them)));

  // A loose piece that stays loose.
  const left = danger.find((d) => d.sq !== f && loose.some((l) => l.sq === d.sq));
  if (left && !took) add('save', `${your[0].toUpperCase() + your.slice(1)} ${NAMES[type(left.piece)]} on ${sqName(left.sq)} is under attack, and this does not help it.`);

  // King safety
  if (piece === P && (f & 7) === 5 && rankOf(us, f) === 1 && !took && (king & 7) === 4 && king >> 4 === home && queens(g, them)) {
    const knight = t === f + (us ? -16 : 16) && g.board[home * 16 + 6] === N + 8 * us;
    add('king', me ? `Moving your f-pawn weakens the diagonal leading to your king${knight ? " and takes away your knight's natural developing square" : ''}.`
      : `${name} moves the f-pawn, which weakens the diagonal leading to the king${knight ? " and takes away the knight's natural square" : ''}.`);
  } else if (piece === P && !took && (f & 7) === 6 && rankOf(us, f) === 1 && t - f !== (us ? -16 : 16) && king >> 4 === home && (king & 7) >= 4 && queens(g, them)) {
    add('king', `The g-pawn no longer guards f${us ? 6 : 3} and h${us ? 6 : 3}, and those squares are close to ${its} king.`);
  } else if (piece === P && !took && rankOf(us, f) === 1 && king >> 4 === home && [6, 7, 1, 2].includes(king & 7) && Math.abs((king & 7) - (f & 7)) <= 1 && Math.abs(t - f) === 32 && queens(g, them)) {
    add('king', `This loosens the pawns in front of ${its} king.`, `The pawns around ${its} king give it less cover now.`);
  }
  if (piece === K && !castles && rankOf(us, t) >= 2 && !wasCheck && queens(g, them) && pieces(g) > 6) add('king', me ? 'Your king walks out into the open while the queens are still on the board.' : `${name} walks the king out into the open while the queens are still on the board.`);
  else if (piece === K && !castles && had && !wasCheck && queens(g, them)) add('king', me ? 'Your king gives up the right to castle, so it is harder to bring to safety.' : `${name} gives up the right to castle, so the king is harder to bring to safety.`);
  if (piece === R && had > rights(g, us) && full <= 15) add('king', `With this rook move ${me ? 'you can' : `${name} can`} no longer castle on that side.`);

  // Development
  if (start && !wasCheck) {
    if (piece === Q && full <= 8 && !took && still.length > 2 && !danger.some((d) => d.sq === f)) add('early', me ? 'This brings the queen out early, where cheaper pieces can chase her.' : `${name} brings the queen out early. Look for moves that bring out a piece and attack her.`);
    if ([N, B].includes(piece) && f >> 4 !== home && t >> 4 === home) add('develop', `The ${NAMES[piece]} goes back home, and that costs time.`, `Going back home with the ${NAMES[piece]} loses a move.`);
    else if ([N, B, Q].includes(piece) && f >> 4 !== home && !took && !check && !hits && still.length > 1 && !danger.some((d) => d.sq === f)) {
      add('develop', `The ${NAMES[piece]} moves again while ${COUNT[still.length] || still.length} of ${me ? 'your other pieces are' : 'the other pieces are'} still at home.`, `Another move with the ${NAMES[piece]}, and ${COUNT[still.length] || still.length} pieces still wait at home.`);
    }
    if (piece === N && [0, 7].includes(t & 7) && !took && !check) add('develop', `On the edge of the board the knight reaches only ${COUNT[now] || now} squares. In the centre it reaches eight.`);
    if (piece === P && [0, 7].includes(t & 7) && !took && !hits && full <= 10) {
      const open = !centrePawns, n = still.length;
      if (open) add('develop', me ? 'This spends a move on the edge of the board while the centre is still open.' : `${name} spends a move on the edge of the board while the centre is still open.`, me ? 'Another pawn move at the edge, and the centre is still open.' : `Another pawn move at the edge from ${name}, and the centre is still open.`);
      else if (n > 1) add('develop', me ? `This spends a move on the edge of the board while ${COUNT[n]} of your pieces are still at home.` : `${name} spends a move on the edge of the board while ${COUNT[n]} pieces are still at home.`, `A pawn move at the edge does not bring out any of the ${COUNT[n]} pieces at home.`);
    }
    if (piece === R && f >> 4 === home && still.length > 2) add('develop', 'The rook comes out before the knights and bishops.');
    const blocked = lines.find(([x, , free]) => free && x >> 4 === home && [B].includes(type(g.board[x])) && !attacks(g, x).some((y) => !g.board[y]));
    if (blocked && !castles) add('develop', `This shuts in ${your} bishop on ${sqName(blocked[0])}.`);
    if (![P, K].includes(piece) && CENTRE.includes(t & 7) && rankOf(us, t) === 2 && g.board[t + (us ? 16 : -16)] === P + 8 * us) add('develop', `The ${NAMES[piece]} stands in the way of ${your} ${file(t)}-pawn there.`);
  }

  // The centre and pawns
  if (piece === P && took && CENTRE.includes(f & 7) && !CENTRE.includes(t & 7) && start) add('centre', `This takes a pawn away from the centre.`);
  if (piece === P && took) {
    const n = pawnsOf(g, us).filter((x) => (x & 7) === (t & 7)).length;
    if (n > 1 && n > (before.doubled.get(t & 7) || 0)) add('passed', `This leaves ${me ? 'you' : side} with ${COUNT[n]} pawns on the ${file(t)}-file, where they cannot protect each other.`);
  }
  const alone = lonely(g, us).find((x) => !before.lonely.includes(x === t ? f : x));
  if (alone !== undefined && piece === P) add('passed', `This leaves ${your} pawn on ${sqName(alone)} with no pawn beside it that could protect it.`);
  const free = pawnsOf(g, them).find((x) => passed(g, them, x) && !before.passed.includes(x) && rankOf(them, x) >= 3);
  if (free !== undefined) add('passed', `This gives ${them === you ? 'you' : rival} a passed pawn on ${sqName(free)}.`);

  // How active the pieces are
  const wide = [N, B, R, Q].includes(piece) && !took && !check;
  if (wide && room - now >= 3 && now <= room * .6) add('room', `The ${NAMES[piece]} could reach ${room} squares before, and only ${now} from here.`);
  const shut = lines.map(([x, n]) => [x, n - (g.board[x] ? attacks(g, x).length : n)]).sort((a, b) => b[1] - a[1])[0];
  if (shut && shut[1] >= 4 && !took && !castles && !out.some((x) => x.say[0].startsWith('This shuts in'))) add('room', `This gets in the way of ${your} ${NAMES[type(g.board[shut[0]])]}${type(g.board[shut[0]]) === Q ? '' : ` on ${sqName(shut[0])}`}.`);
  g.undo();
  if (took && piece === B && type(g.board[t]) === N && before.pairs === 2 && loose.some((h) => h.sq === t)) add('room', `This gives up one of ${its === 'your' ? 'your' : 'the'} two bishops for a knight.`);
  if (took && before.lead <= -3 && VAL[type(g.board[t])] === VAL[piece] && loose.some((h) => h.sq === t) && piece !== P) add('trade', me ? 'You are behind, and every trade makes that harder to turn around.' : `${name} trades while behind. That makes it easier for you.`);
  if (piece === K && !castles && !wasCheck && !queens(g, 0) && !queens(g, 1) && pieces(g) <= 6) { const mid = (x) => Math.max(Math.abs((x & 7) - 3.5), Math.abs((x >> 4) - 3.5)); if (mid(t) > mid(f)) add('walk', `The king moves away from the centre, and in the endgame it is needed there.`); }
  return byRank(out).filter((x) => x.say.length);
}

// What the best move had going for it, without naming the move. what: its facts, me: whether the student moved.
const LOST = {
  win: (w, me) => (me ? ['Something could be won here. Look at every capture.', 'There was something to win here.'] : ['There was something to win here.']),
  fork: () => ['There was a move that attacks two things at once.'],
  promote: () => ['A pawn could reach the last rank here.'],
  threat: () => ['There was a way to threaten checkmate here.'],
  pin: () => ['There was a way to pin a piece here.'],
  take: (w) => [`There was something to take back${/ on (\w\d)/.test(w) ? ` on ${/ on (\w\d)/.exec(w)[1]}` : ''}.`],
  give: () => ['Here a sacrifice was the strongest idea.'],
  trade: () => ['An exchange was the better choice here.', 'Here it was time to trade.'],
  save: (w) => (/^(protects|ends the attack on) /.test(w) ? [`${upper(w.replace(/^(protects|ends the attack on) /, ''))} needed help first.`] : [`${upper(w.replace(/^moves | out of danger$/g, ''))} was in danger and had to move.`]),
  check: () => ['There was a strong check here.'],
  escape: () => ['There was a better way out of check.'],
  attack: (w) => [`It was a good moment to put pressure on ${w.replace(/^attacks /, '')}.`],
  king: (w, me) => [me ? 'Your king is still in the middle, and it was time to castle.' : 'It was time to castle, and the king stays in the middle.'],
  ready: () => ['It was a good moment to get ready to castle.'],
  develop: (w) => [`It was a good moment to bring out ${/^develops/.test(w) ? `a ${/knight|bishop/.exec(w)[0]}` : 'another piece'}.`, 'One more piece in play was worth more here.'],
  rooks: () => ['The rooks were waiting to be connected.'], diagonal: () => ['A bishop was waiting for its long diagonal.'],
  centre: (w, me, early) => [early ? 'A move in the centre was worth more here.' : 'The better move was in the centre.', 'The centre needed attention first.'],
  challenge: (w) => [`It was a good moment to ${w.replace(/^challenges/, 'challenge')}.`],
  passed: () => ['The passed pawn wanted to move on.', 'Passed pawns must be pushed, and this one could wait no longer.'],
  block: () => ['The passed pawn had to be stopped first.'],
  file: () => ['There was an open file for a rook here.'], double: () => ['The rooks could work together on one file here.'], seventh: () => ['A rook could go in deep here.'],
  outpost: () => ['There was a safe square for a knight deep in the position.'],
  open: (w) => [`${upper(w.replace(/^opens a line for /, ''))} was waiting for a line to open.`],
  space: () => ['There was space to gain with a pawn here.'], luft: () => ['A small safety move was worth more here.'],
  cover: (w) => [`${upper(w.replace(/^(gives|adds protection to) /, '').replace(/ extra protection$/, ''))} needed more protection.`],
  walk: () => ['The king was needed closer to the centre.'],
  room: (w) => [`The ${/bishop|knight|rook|queen/.exec(w)?.[0] || 'piece'} had a better square to go to.`],
};
const upper = (s) => s[0].toUpperCase() + s.slice(1);
export const missed = (what, me, early) => what.filter((x) => LOST[x.kind]).map((x) => ({ kind: x.kind, say: LOST[x.kind](x.text, me, early) }));

// What the other side's slip lets the student do now, again without naming the move.
const CHANCE = {
  win: 'win something. Look at every capture', fork: 'attack two things at once', promote: 'promote a pawn', threat: 'threaten checkmate', pin: 'pin a piece', check: 'give a useful check',
  king: 'bring your king to safety', ready: 'get ready to castle', develop: 'bring out another piece', centre: 'take more of the centre', passed: 'push your passed pawn', file: 'put a rook on an open file', trade: 'trade on good terms',
};
export function chance(what) {
  const hit = what.find((x) => CHANCE[x.kind] || ['attack', 'challenge'].includes(x.kind)); if (!hit) return '';
  return `It gives you the chance to ${CHANCE[hit.kind] || hit.text.replace(/^attacks/, 'attack').replace(/^challenges/, 'challenge')}.`;
}
export const TIME = { centre: 'You have time to take control of it.', develop: 'You have time to bring out another piece.', king: 'You have time to bring your king to safety.', ready: 'You have time to get ready to castle.' };

// What a line of moves changes in material for the side that starts with `m`, in points. Stops at a quiet moment.
export function balance(g, m, line) {
  const us = g.turn, was = material(g, us), done = []; let quiet = null;
  g.make(m); done.push(m);
  for (const san of line) {
    if (!hanging(g).length && !g.inCheck()) quiet = { change: material(g, us) - was, moves: done.length - 1 };
    const k = g.parse(san); if (!k) break; g.make(k); done.push(k);
  }
  if (!hanging(g).length && !g.inCheck()) quiet = { change: material(g, us) - was, moves: done.length - 1 };
  done.forEach(() => g.undo());
  return quiet;
}
export const worth = (n) => (n === 1 ? 'a pawn' : n === 2 ? 'material' : n === 3 ? 'a piece' : 'a lot of material');

