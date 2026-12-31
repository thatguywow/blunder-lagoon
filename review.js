// Rates moves and sums up a game. Pure functions over stored Stockfish evaluations.
// Move classes follow the expected-points model that Chess.com describes, and accuracy follows
// the formula that Lichess publishes (https://lichess.org/page/accuracy).
import { START, Chess, from, to, isCapture } from './chess.js';
import { comment, facts, isSacrifice } from './commentary.js';
import { openings } from './openings.js';
import { bot } from './bots.js';

export const BAD = ['inaccuracy', 'mistake', 'miss', 'blunder'];
export const MARK = { brilliant: '!!', great: '!', inaccuracy: '?!', mistake: '?', miss: '?', blunder: '??' };

export function winChance(e) { // White's winning chance in percent
  if (e.won) return e.won === 'w' ? 100 : 0;
  if (e.mate !== undefined) return e.mate > 0 ? 100 : 0;
  return 100 / (1 + Math.exp(-0.00368208 * e.cp));
}
// A short checkmate was there for the taking and is gone, although the game is still won.
export const mateFor = (e, white) => (e.mate && e.mate > 0 === white ? Math.abs(e.mate) : 0);
export const missedMate = (a, b, white) => mateFor(a, white) > 0 && mateFor(a, white) <= 3 && !b.won && !mateFor(b, white) && (white ? winChance(b) : 100 - winChance(b)) >= 60;
// Whether a move is as good as the best one: less than half a point behind, which cannot be told apart. In a won game
// that alone says little, because there even a rook less costs nothing, so the score has to be about the same too, and
// a checkmate as short. best is the position before the move, then the one after it (or, when alike, the position
// before it again, with this move).
const EVEN = 0.5, CLOSE = 30;
export function even(best, then, white, loss, alike = false) {
  if (loss >= EVEN) return false;
  if (best.mate === undefined || then.mate === undefined) return best.mate === then.mate && Math.abs(best.cp - then.cp) <= CLOSE;
  return best.mate > 0 === white ? Math.abs(then.mate) + !alike <= Math.abs(best.mate) : Math.abs(then.mate) >= Math.abs(best.mate);
}
export function rate(loss) {
  return loss < 2 ? 'excellent' : loss < 5 ? 'good' : loss < 10 ? 'inaccuracy' : loss < 20 ? 'mistake' : 'blunder';
}

// What the opening tables say about each move. Only games from the normal starting position have an opening.
const theory = (game) => ((game.startFen || START) === START ? openings(game.moves.map((x) => x.san)) : []);
export const named = (game) => theory(game).at(-1)?.name || '';
// After which move the opening got which name: [[1, "King's Pawn Game"], [4, 'Ruy Lopez'], ...].
export const namesOf = (game) => theory(game).map((x, i) => [i + 1, x.name]).filter(([, n], i, all) => n && n !== all[i - 1]?.[1]);
// Every search errs a little, more so when much is at stake. Near a border between two ratings that decides which one
// it is. Then the two moves in question are looked at once more, side by side in one search (duel, see server.js).
const BORDERS = [[2, 0.7], [5, 1.5], [10, 2.5], [20, 4]]; // and how near is near
const near = (x, border, by) => Math.abs(x - border) < by;
const men = (fen) => fen.split(' ')[0].replace(/[^a-z]/gi, '').length;

// For each comment the last few up to it: they decide what the next one says.
const SAID = new WeakMap();

// game: { id, you, moves }, fens: position before each move and after the last, evals: per position.
export class Grader {
  cache = new Map();
  // Every move of a game in order, so that each finds the one before it without going back to the start.
  all(game, fens) { const out = []; game.moves.forEach((_, i) => out.push(this.grade(game, fens, i, i ? out[i - 1] : null))); return out; }
  grade(game, fens, i, known) {
    const a = game.evals[i], b = game.evals[i + 1], m = game.moves[i];
    if (!m || !a || !b || a.fen !== fens[i] || b.fen !== fens[i + 1] || !a.lines.length) return null;
    const before = known !== undefined ? known : i ? this.grade(game, fens, i - 1) : null;
    // Of the move before only what matters here is part of the key. While a game is looked at from its end, every new
    // rating changes a few after it, and not all up to the end.
    const key = [game.id, game.you, i, a.fen, m.uci, a.depth, b.depth, a.duel?.move, ...(before ? [before.loss, before.chance, ...SAID.get(before)] : [])].join('|');
    if (!this.cache.has(key)) {
      if (this.cache.size > 2000) for (const old of [...this.cache.keys()].slice(0, 1000)) this.cache.delete(old);
      const g = this.work(game, fens, i, a, b, m, before);
      this.cache.set(key, g); SAID.set(g, [...(before ? SAID.get(before) : []), g.text].slice(-6));
    }
    return this.cache.get(key);
  }
  // Which two moves have to be compared again before the rating of move i is certain, or null.
  close(game, fens, i) {
    const a = game.evals[i], b = game.evals[i + 1], m = game.moves[i];
    return !m || a?.fen !== fens[i] || b?.fen !== fens[i + 1] || a.duel?.move === m.uci || !a.lines.length ? null : this.weigh(game, fens, i, a, b, m, i ? this.grade(game, fens, i - 1) : null).close;
  }
  // The rating alone. a.duel is { move, top, other }: what the best move and the move played are worth, seen in one search.
  weigh(game, fens, i, a, b, m, before) {
    const white = fens[i].split(' ')[1] === 'w', own = (e) => (white ? winChance(e) : 100 - winChance(e)), duel = a.duel?.move === m.uci ? a.duel : null;
    const top = a.lines[0], isTop = top.uci === m.uci, mates = !!b.won;
    const prev = i && men(fens[i - 1]) !== men(fens[i]) ? game.moves[i - 1].uci : undefined; // only if it captured
    const chanceBefore = own(duel ? duel.top : a), chanceAfter = isTop ? Math.max(own(b), chanceBefore) : own(duel ? duel.other : b);
    const loss = isTop || mates ? 0 : Math.max(0, chanceBefore - chanceAfter);
    const g = new Chess(fens[i]), move = g.parse(m.uci), book = theory(game), here = book[i];
    const other = a.lines.find((l) => l.uci !== top.uci), second = other ? own(other) : 0, without = isTop ? second : chanceBefore, recapture = prev && isCapture(move) && prev.slice(2, 4) === m.uci.slice(2, 4);
    const known = here?.known ? (here.taught ? 10 : 5) : 0; // what a known opening move may cost. A doubtful one is told as what it is
    let cls = isTop || mates || even(duel ? duel.top : a, duel ? duel.other : b, white, loss, !!duel) ? 'best' : rate(loss), close = null;
    if (mates) cls = 'best';
    else if (a.lines.length === 1 && g.moves().length === 1) cls = 'forced';
    else if (known && loss < known) cls = 'book';
    // A piece is given up, it is the best move or nearly, the position is not bad after it and was not as good as won without it.
    else if (loss < 2 && chanceAfter >= 45 && (without < 93 || (without < 97 && chanceAfter - without >= 3)) && isSacrifice(fens[i], m.uci)) cls = 'brilliant';
    // The one move that wins or holds the game. With any other the player would not be clearly better any more. Taking something back or for free is not hard to find.
    else if (isTop && !recapture && chanceBefore >= 40 && chanceBefore - second >= 10 && second < 70
      && !facts(g, move, 0).some((x) => x.kind === 'win' || x.kind === 'take')) cls = 'great';
    // The opponent went wrong and gave a winning chance. It is gone now, but nothing else was lost.
    else if (missedMate(a, b, white) || (loss >= 10 && before?.loss >= 10 && chanceBefore >= 65 && chanceAfter < 75 && chanceAfter >= Math.max(35, 95 - before.chance))) cls = 'miss';
    if (!mates && !isTop && BORDERS.some(([x, by]) => x >= known && near(loss, x, by))) close = [top.uci, m.uci];
    return { cls, loss, chanceBefore, chanceAfter, close, top, prev, here, last: book[i - 1]?.name || '', white };
  }
  work(game, fens, i, a, b, m, before) {
    const { cls, loss, chanceBefore, chanceAfter, top, prev, here, last, white } = this.weigh(game, fens, i, a, b, m, before);
    const words = comment({ fen: fens[i], move: m.uci, prev, cls, before: a, after: b, chanceBefore, chanceAfter,
      name: game.free ? '' : game.guest ? game.guest.name : game.bot ? bot(game.bot).name : '', said: before ? SAID.get(before) : [],
      you: game.free ? (white ? 0 : 1) : game.you === 'w' ? 0 : 1, opening: here && here.name !== last ? here.name : '' });
    return { cls, loss, chance: chanceBefore, ...words, best: { uci: top.uci, san: top.line[0], line: top.line } };
  }
}

const mean = (x) => x.reduce((p, c) => p + c, 0) / x.length;
const spread = (x) => { const m = mean(x); return Math.sqrt(mean(x.map((v) => (v - m) ** 2))); };
const moveAccuracy = (loss) => Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669 + 1));

export function phases(fens) { // opening, middlegame or endgame for each position
  let stage = 0;
  return fens.map((f, i) => {
    const pieces = f.split(' ')[0].replace(/[^nbrq]/gi, '').length;
    if (pieces <= 6) stage = 2; else if (stage < 1 && (i >= 20 || pieces <= 10)) stage = 1;
    return ['opening', 'middlegame', 'endgame'][stage];
  });
}

const TIMES = ['', 'Once', 'Twice', 'Three times', 'Four times', 'Five times', 'Six times', 'Seven times', 'Eight times', 'Nine times'];
const ADVICE = {
  mated: ['walked into checkmate', 'Before each move, look at every check your opponent has.'],
  hanging: ['left a piece open to capture', 'Before you let go of a piece, ask what your opponent can take.'],
  tactic: ['allowed a fork, pin or other tactic', 'After choosing a move, look for the most annoying answer to it.'],
  missed: ['missed a strong chance', 'On every turn look at checks first, then captures, then threats.'],
  position: ['slowly made your position worse', 'When nothing is forced, improve your least active piece.'],
};

export function summarise(game, fens, grades, result, number) {
  if (grades.some((g) => !g)) return null;
  const chances = game.evals.map(winChance), n = grades.length, stage = phases(fens), out = {};
  // Lichess: moves count for more where the game was swinging, then mixed with the harmonic mean.
  const size = Math.min(Math.max(2, Math.floor(n / 10)), 8), weights = [];
  for (let i = 0; i < n; i++) { const end = Math.max(size, i + 2); weights.push(Math.min(12, Math.max(0.5, spread(chances.slice(Math.max(0, end - size), end))))); }
  const accuracy = (idx) => {
    if (!idx.length) return null;
    const acc = idx.map((i) => moveAccuracy(grades[i].loss)), w = idx.map((i) => weights[i]);
    return (acc.reduce((s, a, k) => s + a * w[k], 0) / w.reduce((x, y) => x + y, 0) + acc.length / acc.reduce((s, a) => s + 1 / Math.max(1, a), 0)) / 2;
  };
  for (const who of ['you', 'rival']) {
    const idx = game.moves.map((m, i) => i).filter((i) => (game.moves[i].by === 'you') === (who === 'you')), count = {};
    idx.forEach((i) => (count[grades[i].cls] = (count[grades[i].cls] || 0) + 1));
    out[who] = { accuracy: accuracy(idx), count, phases: Object.fromEntries(['opening', 'middlegame', 'endgame'].map((p) => [p, accuracy(idx.filter((i) => stage[i] === p))])) };
  }
  const mine = grades.map((g, i) => ({ ...g, i })).filter((g) => game.moves[g.i].by === 'you'), wrong = mine.filter((g) => BAD.includes(g.cls));
  out.key = grades.map((g, i) => i).filter((i) => ['brilliant', 'great', 'mistake', 'miss', 'blunder'].includes(grades[i].cls));

  const won = result && result.score !== '1/2-1/2' && (result.score === '1-0') === (game.you === 'w');
  const text = [!result || result.score === '*' ? '' : result.score === '1/2-1/2' ? 'A draw.' : won ? 'Well played, you won.' : 'You lost this one, but there is something to take from it.'];
  const rated = Object.entries(out.you.phases).filter(([, a]) => a !== null).sort((x, y) => y[1] - x[1]);
  if (rated.length > 1 && rated[0][1] - rated.at(-1)[1] > 5) text.push(`Your ${rated[0][0]} was your best phase and your ${rated.at(-1)[0]} the weakest.`);
  const turn = [...wrong].sort((x, y) => y.loss - x.loss)[0];
  if (turn && turn.loss >= 10) text.push(`Your costliest move was ${number(turn.i)}.`);
  const causes = {};
  wrong.forEach((g) => { const c = (causes[g.why] ??= [0, 0]); c[0]++; c[1] += g.loss; });
  const main = Object.entries(causes).map(([k, [n1, cost]]) => [k, n1, cost]).sort((x, y) => y[2] - x[2])[0]; // the habit that cost most
  if (main) { const [what, tip] = ADVICE[main[0]]; text.push(`${TIMES[main[1]] || `${main[1]} times`} you ${what}. ${tip}`); }
  else if (mine.length) text.push('You made no real mistakes.');
  out.text = text.filter(Boolean).join(' ');
  return out;
}
