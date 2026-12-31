import test from 'node:test';
import assert from 'node:assert/strict';
import { readPgn, sameGame } from '../pgn.js';
import { SETS, THEMES, artDefs, pieceArt } from '../public/pieces.js';

const SITE = `[Event "Live Chess"]
[Site "Chess.com"]
[Date "2026.12.20"]
[White "alice99"]
[Black "bobby_t"]
[Result "1-0"]
[WhiteElo "812"]
[BlackElo "835"]
[Termination "alice99 won by checkmate"]

1. e4 {[%clk 0:09:58]} 1... e5 {[%clk 0:09:57]} 2. Bc4 $1 2... Nc6 3. Qh5 (3. Nf3 Nf6 (3... Bc5 4. O-O) 4. d3) 3... Nf6?? {oops ; not a comment} 4. Qxf7# 1-0
`;
test('a game with clocks, glyphs, comments and side lines', () => {
  const [g, ...rest] = readPgn(SITE);
  assert.equal(rest.length, 0); assert.equal(g.error, undefined);
  assert.deepEqual(g.moves.map((m) => m.san), ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']);
  assert.deepEqual([g.white, g.black, g.whiteElo, g.blackElo, g.score, g.reason, g.date], ['alice99', 'bobby_t', 812, 835, '1-0', 'checkmate', '2026.12.20']);
});
test('several games, Windows line ends, a bad one between good ones', () => {
  const list = readPgn((SITE + '\n[White "x"]\n[Black "y"]\n[Result "*"]\n\n1. e4 e5 2. Ke3 *\n\n' + SITE).replace(/\n/g, '\r\n'));
  assert.equal(list.length, 3); assert.match(list[1].error, /move 2, “Ke3”/); assert.equal(list[2].moves.length, 7);
});
test('bare moves, other ways to write moves, and a start position', () => {
  assert.deepEqual(readPgn('1.e4 e5 2.Ng1f3 Nc6 3.Bb5 a6 4.0-0 Nf6')[0].moves.map((m) => m.san), ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'O-O', 'Nf6']);
  assert.equal(readPgn('[FEN "4k3/P7/8/8/8/8/8/4K3 w - - 0 1"]\n\n1. a8=Q+ Kd7 1-0')[0].moves[0].san, 'a8=Q+');
  assert.equal(readPgn('1. e4 e5 1/2-1/2')[0].score, '1/2-1/2');
});
test('text without a game, and other kinds of chess', () => {
  assert.equal(readPgn('').length, 0);
  assert.ok(readPgn('hello there').every((g) => g.error));
  assert.match(readPgn('[Variant "Chess960"]\n\n1. e4 e5 *')[0].error, /not supported/);
});
test('how a game ended', () => {
  const end = (t) => readPgn(`[Result "0-1"]\n[Termination "${t}"]\n\n1. e4 e5 0-1`)[0].reason;
  assert.deepEqual(['bob won by resignation', 'bob won on time', 'Time forfeit', 'bob won - game abandoned', 'Normal'].map(end), ['resignation', 'time', 'time', 'abandonment', '']);
});
test('every piece set has all twelve drawings', () => {
  const defs = artDefs();
  for (const set of Object.keys(SETS)) for (const p of 'PNBRQKpnbrqk') { const id = /href="#([^"]+)"/.exec(pieceArt(p, set))[1]; assert.equal(defs.split(`id="${id}"`).length, 2, id); }
  assert.ok(!/undefined|NaN/.test(defs)); assert.ok(THEMES.lagoon && SETS.lagoon);
});
test('the board decides the result when the last move ended the game', () => {
  const end = (t) => { const [g] = readPgn(t); assert.equal(g.error, undefined); return [g.score, g.reason]; }, mate = '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#';
  assert.deepEqual(end(mate), ['1-0', 'checkmate']); assert.deepEqual(end(`${mate} *`), ['1-0', 'checkmate']); assert.deepEqual(end(`[Result "0-1"]\n\n${mate} 0-1`), ['1-0', 'checkmate']);
  assert.deepEqual(end('1. f3 e5 2. g4 Qh4#'), ['0-1', 'checkmate']);
  assert.deepEqual(end('[FEN "7k/5Q2/8/8/8/8/8/K7 w - - 0 1"]\n\n1. Ka2 *'), ['1/2-1/2', 'stalemate']);
  assert.deepEqual(end('[FEN "7k/8/8/8/8/8/6p1/K5B1 w - - 0 1"]\n\n1. Kb2 Kg7 2. Kc3 Kf6 *'), ['*', 'unfinished']);
  assert.deepEqual(end('[FEN "7k/8/8/8/8/8/K7/6Bn w - - 0 1"]\n\n1. Bf2 Nxf2 *'), ['1/2-1/2', 'not enough material']);
  assert.deepEqual(end('1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 *'), ['*', 'unfinished']); // a repetition has to be claimed
  assert.deepEqual(end('1. e4 e5 1-0'), ['1-0', '']);
});
test('an impossible move is named with its own number', () => {
  const bad = (fen, moves) => readPgn(`[FEN "${fen}"]\n\n${moves} *`)[0].error;
  assert.equal(bad('6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 42', '42... a6'), 'move 42 for Black, “a6”, is not possible');
  assert.equal(bad('6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 42', '42... h6 43. Ra9'), 'move 43, “Ra9”, is not possible');
});
test('the same moves are not always the same game', () => {
  const a = { w: 'ann', b: 'bob', played: '2026-11-02', time: '10:00:00', link: '', score: '1-0' };
  assert.ok(sameGame(a, a)); assert.ok(sameGame(a, { ...a, time: '', played: null })); assert.ok(sameGame({ b: 'bob', score: '*' }, a)); assert.ok(sameGame({ ...a, played: '2026' }, a));
  for (const news of [{ w: 'cy' }, { b: 'cy' }, { played: '2026-11-03' }, { time: '10:20:00' }, { score: '0-1' }]) assert.ok(!sameGame(a, { ...a, ...news }), JSON.stringify(news));
  const x = 'lichess.org/abcd1234'; assert.ok(sameGame({ ...a, link: x }, { ...a, w: 'Ann', link: x })); assert.ok(!sameGame({ ...a, link: x }, { ...a, link: 'lichess.org/zzzz1234' }));
  const link = (t) => readPgn(`${t}\n\n1. e4 e5 *`)[0].link;
  assert.equal(link('[Site "https://lichess.org/abcd1234"]'), 'lichess.org/abcd1234'); assert.equal(link('[Site "Chess.com"]\n[Link "https://www.chess.com/game/live/123456789?move=0"]'), 'www.chess.com/game/live/123456789');
  assert.equal(link('[Site "https://lichess.org"]'), ''); assert.equal(link('[Site "Athens"]'), '');
});
