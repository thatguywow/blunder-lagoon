// What a bot remembers of earlier games against the player. Nothing is stored for it: everything is
// worked out from the saved games, so a deleted game is forgotten.
import { Chess, START, from, to, N } from './chess.js';
import { facts } from './commentary.js';
import { named } from './review.js';
import { NAMES, VAL, colour, type } from './sight.js';

// What there is to remember about one finished game. forks counts the player's knight forks that won
// a piece or the queen on the next move. mate is the player's piece that gave checkmate. whole tells
// that it was played from the first move, not from an endgame or a position of the player's own.
export function met(game) {
  const { score } = game.result, you = game.you === 'w' ? 0 : 1, end = score === '1/2-1/2' ? 'draw' : (score === '1-0') === !you ? 'you' : 'bot';
  const g = new Chess(game.startFen); let forks = 0, fork = -1, mate = '';
  for (const { uci } of game.moves) {
    const m = g.parse(uci), piece = type(g.board[from(m)]), mine = g.turn === you, cap = g.board[to(m)];
    if (mine) {
      if (fork >= 0 && from(m) === fork && cap && colour(cap) !== you && VAL[type(cap)] >= 3) forks++;
      fork = piece === N && facts(g, m, you).some((x) => x.kind === 'fork') ? to(m) : -1;
    }
    g.make(m); if (mine && end === 'you') mate = NAMES[piece];
  }
  return { bot: game.bot, end, whole: game.startFen === START, forks, mate: game.result.reason === 'checkmate' && end === 'you' ? mate : '', opening: named(game).name };
}
// The games against one bot, newest first, as one memory. run counts wins in a row: the player's
// above zero, the bot's below. prize: a whole game was won, which earns the keepsake. fresh is true right after the last game, for a rematch.
export function recall(games, now = Date.now()) {
  if (!games.length) return null;
  const count = (end) => games.filter((g) => g.end === end).length, last = games[0], other = games.findIndex((g) => g.end !== last.end), run = other < 0 ? games.length : other;
  return { games: games.length, won: count('you'), lost: count('bot'), drawn: count('draw'), prize: games.some((g) => g.whole && g.end === 'you'), run: last.end === 'draw' ? 0 : last.end === 'you' ? run : -run,
    forks: games.reduce((n, g) => n + g.forks, 0), last: { end: last.end, forks: last.forks, mate: last.mate, opening: last.opening }, fresh: now - last.at < 6e5 };
}
