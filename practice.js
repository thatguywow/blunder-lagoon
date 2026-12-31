// Practice on the player's own mistakes: finds them in a game, sorts them by what went wrong, and
// judges the moves tried there. Pure functions over stored Stockfish evaluations.
import { Chess, isCapture } from './chess.js';
import { facts } from './commentary.js';
import { Grader, phases, winChance } from './review.js';

export const ROUNDS = 40; // how many of the newest games are looked through, and how many more each time
const WRONG = ['mistake', 'miss', 'blunder'];
const own = (fen, e) => (fen.split(' ')[1] === 'w' ? winChance(e) : 100 - winChance(e));

// The same position reached in another game, or in the same game imported again, has the same key.
export const positionKey = (fen) => fen.split(' ').slice(0, 4).join(' ');

// What kind of mistake it was: mated, hanging, tactic, matemiss, capture, fork, missed or position.
function kindOf(fen, before, grade) {
  if (grade.why !== 'missed') return grade.why;
  const g = new Chess(fen), white = fen.split(' ')[1] === 'w';
  if (before.mate !== undefined && before.mate > 0 === white) return 'matemiss';
  const kinds = facts(g, g.parse(before.lines[0].uci), g.turn).map((x) => x.kind);
  return kinds.includes('fork') ? 'fork' : kinds.includes('win') ? 'capture' : 'missed';
}
export function spotsIn(game) { // a saved game, with evals as far as it was checked
  const b = new Chess(game.startFen), all = [b.fen()], grader = new Grader(), out = [];
  for (const m of game.moves) { b.make(b.parse(m.uci)); all.push(b.fen()); }
  const stage = phases(all);
  game.moves.forEach((m, i) => {
    const r = m.by === 'you' && grader.grade(game, all, i); if (!r || !WRONG.includes(r.cls)) return;
    out.push({ key: positionKey(all[i]), id: game.id, ply: i, fen: all[i], last: game.moves[i - 1]?.uci, cls: r.cls, kind: kindOf(all[i], game.evals[i], r), phase: stage[i], you: game.you, bot: game.bot, guest: game.guest });
  });
  return out;
}

const RIGHT = 5; // a move that loses less than this much winning chance (in percent) counts as right

// The verdict on a move tried in practice. prev is { fen, uci }, the move that led to the position.
export function tryOut({ fen, prev, move, you, a, b }) {
  const g = new Chess(fen), m = g.parse(move), san = g.san(m); g.make(m);
  const game = { id: 'try', you, startFen: prev ? prev.fen : fen, moves: [...(prev ? [{ uci: prev.uci }] : []), { uci: move }], evals: prev ? [null, a, b] : [a, b] };
  // The moves need their names for the opening's name.
  if (prev) { const p = new Chess(prev.fen); game.moves[0].san = p.san(p.parse(prev.uci)); }
  game.moves.at(-1).san = san;
  const r = new Grader().grade(game, prev ? [prev.fen, fen, g.fen()] : [fen, g.fen()], prev ? 1 : 0);
  const ok = r.loss < RIGHT && r.cls !== 'miss', first = a.lines[0].uci === move || !!b.won, equal = !first && r.cls === 'best' ? a.lines[0].line[0] : '';
  return { san, ok, best: first || !!equal, equal, cls: r.cls, text: r.text, reply: ok ? null : b.lines[0] && { uci: b.lines[0].uci, san: b.lines[0].line[0] } };
}
// Whether a line is worth playing on after the reply: only one move would count as right there,
// and it is not just taking back.
export function playOn(fen, e, reply) {
  if (e.over || e.lines.length < 2) return false;
  const g = new Chess(fen), top = e.lines[0], first = own(fen, top), second = own(fen, e.lines[1]);
  if (isCapture(g.parse(top.uci)) && top.uci.slice(2, 4) === reply.slice(2, 4)) return false;
  return first >= 40 && first - second >= RIGHT;
}
