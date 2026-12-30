import test from 'node:test';
import assert from 'node:assert/strict';
import { understand } from '../sites.js';

const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3';
test('a position is recognised, also from links to an analysis board', () => {
  assert.deepEqual(understand(FEN), { kind: 'fen', fen: FEN });
  assert.equal(understand('8/8/8/8/8/4k3/8/4K2R').fen, '8/8/8/8/8/4k3/8/4K2R w - - 0 1');
  assert.equal(understand('https://lichess.org/analysis/' + FEN.replaceAll(' ', '_')).fen, FEN);
  assert.equal(understand('https://www.chess.com/analysis?tab=analysis&fen=' + encodeURIComponent(FEN)).fen, FEN);
  assert.equal(understand('8/8/8/8/8/8/8/8 w - - 0 1'), null); // no kings
});

test('links to games, studies and players are told apart', () => {
  const is = (link, want) => { for (const [k, v] of Object.entries(want)) assert.equal(understand(link)?.[k], v, `${link}: ${k}`); };
  is('https://lichess.org/L07dBpjM', { kind: 'game', site: 'lichess', id: 'L07dBpjM' });
  is('lichess.org/L07dBpjM/black#12', { kind: 'game', id: 'L07dBpjM' });
  is('https://lichess.org/L07dBpjMabcd', { kind: 'game', id: 'L07dBpjM' }); // a player's own link has four letters more
  is('https://lichess.org/study/abcdefgh/ijklmnop', { kind: 'study', id: 'abcdefgh', chapter: 'ijklmnop' });
  is('https://lichess.org/@/some-body', { kind: 'player', site: 'lichess', user: 'some-body' });
  is('https://www.chess.com/game/live/123456789', { kind: 'game', site: 'chesscom', id: '123456789', daily: false });
  is('https://www.chess.com/live/game/123456789?username=x', { kind: 'game', id: '123456789' });
  is('https://www.chess.com/analysis/game/live/123456789/review', { kind: 'game', id: '123456789' });
  is('https://www.chess.com/game/daily/123456789', { kind: 'game', daily: true });
  is('https://www.chess.com/member/some_body', { kind: 'player', site: 'chesscom', user: 'some_body' });
  for (const link of ['https://lichess.org/training', 'https://www.chess.com/lessons', 'https://example.com/L07dBpjM', 'https://lichess.org.example.com/L07dBpjM']) assert.equal(understand(link), null, link);
});

test('names, games as text, and anything else', () => {
  assert.deepEqual(understand('@some_body'), { kind: 'player', site: null, user: 'some_body' });
  for (const t of ['1. e4 e5 2. Nf3', '[White "A"]\n\n1. d4 *', 'e4 e5 Nf3 Nc6']) assert.equal(understand(t).kind, 'pgn', t);
  for (const t of ['', '   ', 'hello there friend', 'e4', '42']) assert.notEqual(understand(t)?.kind, 'player', t);
});
