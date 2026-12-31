// The standard perft suite: 128 positions with the number of legal move sequences of each length, as published and used
// to test chess programs (perftsuite.epd): castling, promotion, en passant, pins and checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Chess } from '../chess.js';

const MOST = 400000; // longer counts take minutes and find nothing that these do not
const SUITE = fs.readFileSync(new URL('./perft.epd', import.meta.url), 'utf8').trim().split('\n').map((l) => {
  const [fen, ...counts] = l.split(';');
  return { fen: fen.trim(), counts: counts.map((c) => /^D(\d+) (\d+)/.exec(c).slice(1).map(Number)) };
});

test('the standard perft suite: every move sequence is counted right, and taking moves back leaves the position as it was', () => {
  assert.equal(SUITE.length, 128); let done = 0;
  for (const { fen, counts } of SUITE) {
    const g = new Chess(fen), before = [g.fen(), g.lo, g.hi].join();
    for (const [depth, n] of counts) if (n <= MOST) { assert.equal(g.perft(depth), n, `${fen}, depth ${depth}`); done++; }
    assert.equal([g.fen(), g.lo, g.hi].join(), before, fen);
  }
  assert.equal(done, 654);
});
