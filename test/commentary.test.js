import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START, uci } from '../chess.js';
import { facts, comment, describe, isSacrifice, threats } from '../commentary.js';
import { RANK, drawbacks } from '../reasons.js';

const at = (moves, fen = START) => { const g = new Chess(fen); for (const m of moves.split(' ').filter(Boolean)) { const x = g.parse(m); assert.ok(x, m); g.make(x); } return g; };
const says = (moves, move, you = 0, fen) => { const g = at(moves, fen), ok = assert.ok(g.parse(move), `${move} is not legal`), before = g.fen(), last = g.stack.at(-1)?.cap && g.stack.at(-1).m, out = facts(g, g.parse(move), you, last ? (last >> 7) & 127 : -1).map((x) => x.text).join('; '); assert.equal(g.fen(), before); return out; };

test('says what a move does', () => {
  assert.match(says('e4 e5', 'Qh5'), /attacks Black’s pawn on e5.*queen out early/);
  assert.match(says('e4 e5 Qh5 Nc6', 'Bc4'), /threatens Qxf7, checkmate; develops the bishop/);
  assert.match(says('e4 e5 Qh5 Nc6 Bc4', 'g6'), /stops the threat of Qxf7 mate; attacks your queen/);
  assert.match(says('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 d3', 'Nd4'), /forks your queen and your pawn on c2/);
  assert.match(says('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 d3 Nd4', 'Qd1'), /moves your queen out of danger|protects/);
  assert.match(says('e4 e5 Nf3 d6 d4', 'Bg4', 1), /pins White’s knight on f3 to the queen/);
  assert.match(says('e4 e5 Nf3 Nc6 Bc4 Bc5', 'O-O'), /king to safety/);
  assert.match(says('e4 d5', 'exd5'), /trades pawns/);
  assert.match(says('e4 d5 exd5', 'Qxd5'), /takes back on d5/);
  assert.match(says('', 'Qxd5', 0, 'k7/8/8/3q4/8/8/8/K2Q4 w - - 0 1'), /wins Black’s queen/);
  assert.equal(says('f3 e5 g4', 'Qh4'), 'is checkmate');
  assert.match(says('', 'Qf7', 0, '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1'), /stalemate|checkmate|mate/);
});
const line = (fen, ...uci) => ({ lines: [{ uci: uci[0], line: [((g) => g.san(g.parse(uci[0])))(new Chess(fen))] }], cp: 0 });
const bad = (moves, move, best, reply, extra = {}) => {
  const g = at(moves), fen = g.fen(); g.make(g.parse(move)); const next = g.fen();
  const h = new Chess(fen), m = h.parse(move), name = (s) => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
  return comment({ fen, move: name(m & 127) + name((m >> 7) & 127), cls: 'blunder', you: 0, chanceBefore: 55, chanceAfter: 20, before: line(fen, best), after: { ...line(next, reply), ...extra } });
};
test('says why a move is bad and what was better', () => {
  assert.equal(bad('f3 e5', 'g4', 'e2e4', 'd8h4', { mate: -1 }).text, 'It allows Qh4, checkmate.');
  assert.match(bad('e4 e5 Nf3 Nc6', 'Nxe5', 'f1b5', 'c6e5').text, /Your knight can be taken on e5 for free\./);
  assert.match(bad('e4 e5 Nf3 Nc6 Bc4 Nf6', 'Ba6', 'd2d3', 'b7a6').text, /bishop can be taken on a6 for free/);
  const fork = bad('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6', 'd3', 'g1e2', 'c6d4');
  assert.match(fork.text, /Black can answer Nd4, which forks your queen and your pawn on c2/);
  assert.match(fork.tip, /^Better was Ne2\. It clears the way to castle and develops the knight/);
});
test('knows a sacrifice from a trade', () => {
  assert.equal(isSacrifice(at('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6').fen(), 'f3e5'), true); // Legal's mate: leaves the queen
  assert.equal(isSacrifice(at('e4 d5').fen(), 'e4d5'), false);
  assert.equal(isSacrifice(START, 'e2e4'), false);
});
test('never throws and never disturbs the board over random games', () => {
  let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let k = 0; k < 12; k++) { const g = new Chess(); for (let i = 0; i < 90 && !g.result(); i++) { const ms = g.moves(), m = ms[rnd(ms.length)], b = g.fen(); for (const x of facts(g, m, k & 1)) assert.ok(!/undefined|NaN/.test(x.text), x.text); assert.equal(g.fen(), b); g.make(m); } }
});

test('a small slip in a level game is not called losing the better position', () => {
  const g = new Chess('4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1');
  const say = (chanceAfter, chanceBefore = 52) => comment({ fen: g.fen(), move: 'h2h3', cls: 'inaccuracy', chanceBefore, chanceAfter, you: 0,
    before: { lines: [{ uci: 'a2a3', line: ['a3'], cp: 20 }] }, after: { lines: [{ uci: 'a7a6', line: ['a6'], cp: 0 }] } }).text;
  assert.match(say(46), /still close to level/);
  assert.match(say(35), /better position to Black/);
  assert.match(say(50, 80), /lets your advantage go.*level again/);
});

test('threats name what would be lost next, and nothing when all is safe', () => {
  assert.deepEqual(threats(START), []);
  assert.deepEqual(threats(at('e4 e5 Qh5 Nc6 Bc4 a6 a3').fen()).map((t) => t.uci)[0], 'h5f7'); // mate on f7
  const t = threats('4k3/8/8/3r4/8/8/3N4/4K3 b - - 0 1'); assert.deepEqual(t, []); // a lone knight move wins nothing at once
  assert.deepEqual(threats('4k3/8/8/3r4/8/2N5/8/4K3 b - - 0 1').map((x) => [x.uci, x.piece, x.sq]), [['c3d5', 'rook', 'd5']]);
});
test('two facts make one clean sentence', () => {
  const fen = at('e4 e5 Nf3 Nc6 Bc4 Nf6').fen(), text = describe(fen, 'd2d3', 0);
  assert.equal(text, 'It protects your pawn on e4, supports the centre and opens a line for a bishop.');
});

// The reasons against a move when nothing is lost at once: the first one, and all of them.
const flaws = (moves, move, you = 0, fen, name = you === (at(moves, fen).turn) ? 'you' : 'Mabel') => { const g = at(moves, fen), was = g.fen(), m = g.parse(move); assert.ok(m, move); const out = drawbacks(g, m, { you, name }).map((x) => x.say[0]); assert.equal(g.fen(), was); return out; };
const slip = (moves, move, lines, reply, extra = {}) => {
  const g = at(moves), fen = g.fen(), you = extra.you ?? 0, uciOf = (h, s) => { const m = h.parse(s), n = (x) => 'abcdefgh'[x & 7] + ((x >> 4) + 1); assert.ok(m, s); return n(m & 127) + n((m >> 7) & 127); };
  const made = (h, list) => ({ cp: 0, lines: list.map((l) => { const [san, cp = 0] = [].concat(l); return { uci: uciOf(h, san), line: [san], cp }; }) });
  const next = at(`${moves} ${move}`);
  return comment({ fen, move: uciOf(g, move), cls: 'inaccuracy', you, chanceBefore: 52, chanceAfter: 45, before: made(g, lines), after: made(next, [reply]), ...extra });
};
test('1. f3 and 1... a5 get the reasons a coach would give, with better moves by name', () => {
  assert.equal(slip('', 'f3', [['e4', 30], ['d4', 28], ['Nf3', 25]], 'e5').text, "Moving your f-pawn weakens the diagonal leading to your king and takes away your knight’s natural developing square. Try controlling the centre with e4 or d4 instead.");
  assert.equal(slip('f3', 'a5', [['e5', -60]], 'e4', { name: 'Mabel' }).text, 'Mabel spends a move on the edge of the board while the centre is still open. You have time to take control of it.');
});
test('reasons against a move, each one true on the board', () => {
  const calm = 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6', bare = (rows) => `4k3/${rows}/4K3 w - - 0 30`, is = (moves, move, re, you, fen) => assert.match(flaws(moves, move, you, fen).join(' '), re, `${moves} ${move}`);
  is(calm, 'g4', /^The g-pawn no longer guards f3 and h3, and those squares are close to your king\./);
  is(calm, 'h4', /^This loosens the pawns in front of your king\./);
  is('e4 e5', 'Ke2', /^Your king gives up the right to castle.*shuts in your bishop on f1\.$/);
  is('e4 e5 Ke2 Nc6', 'Kd3', /^Your king walks out into the open while the queens are still on the board\./);
  is('e4 e5 h4 Nf6', 'Rh3', /^Your pawn on e4 is under attack, and this does not help it\. With this rook move you can no longer castle on that side\. The rook comes out before the knights and bishops\./);
  is('e4 e5', 'Qg4', /^This brings the queen out early, where cheaper pieces can chase her\.$/);
  is('e4 e5 Nf3 Nc6', 'Ng1', /^The knight goes back home, and that costs time\. The knight could reach 8 squares before, and only 3 from here\.$/);
  is('e4 e5 Nf3 Nc6', 'Nh4', /^The knight moves again while three of your other pieces are still at home\. On the edge of the board the knight reaches only four squares/);
  is('', 'Na3', /^On the edge of the board the knight reaches only four squares\. In the centre it reaches eight\.$/);
  is('e4 e5', 'Ne2', /^This shuts in your bishop on f1\.$/);
  is('e4 e5 Nf3 Nc6', 'Bd3', /^The bishop stands in the way of your d-pawn there\.$/);
  is('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6', 'bxc6', /two pawns on the c-file.*pawn on a6 with no pawn beside it/, 1);
  is('', 'bxa5', /^This gives Black a passed pawn on c5\.$/, 0, bare('8/8/p1p5/1P6/8/8'));
  is('', 'Kb2', /^The king moves away from the centre/, 0, '4k3/8/8/8/8/2K5/P7/8 w - - 0 40');
  is('', 'Bxc6+', /^This gives up one of your two bishops for a knight\.$/, 0, 'r1bqkbnr/1pp2ppp/p1np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 5');
  is('', 'Rxe8+', /^You are behind, and every trade makes that harder/, 0, '4r1k1/2n2ppp/8/8/8/8/5PPP/4R1K1 w - - 0 30');
  // Natural moves have nothing against them.
  for (const [moves, move] of [['', 'Nf3'], ['', 'e4'], ['e4 e5 Nf3 Nc6', 'd3'], ['d4 d5 c4', 'c6'], ['d4 d5 Bf4 Nf6', 'e3'], [calm, 'Nc3'], ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'O-O']]) assert.deepEqual(flaws(moves, move, at(moves).turn), [], move);
});
test('a rival is called by name', () => {
  assert.match(flaws('e4 e5 Nf3', 'Qg5', 0)[0], /^Mabel brings the queen out early\. Look for moves that bring out a piece and attack her\.$/);
  assert.equal(flaws('e4', 'h5', 0)[0], 'Mabel spends a move on the edge of the board while the centre is still open.');
  assert.match(flaws('e4 e5 Qh5', 'Ke7', 0).join(), /Mabel gives up the right to castle, so the king is harder to bring to safety/);
});
test('calm moves are explained too', () => {
  const has = (moves, move, re, you = 0, fen) => assert.match(says(moves, move, you, fen), re, move);
  has('e4 e5 Nf3 Nc6', 'Bc4', /clears the way to castle; develops the bishop to c4.*points at f7, which only the king guards/);
  has('d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 g3 O-O', 'Bg2', /puts the bishop on the long diagonal/);
  has('d4 Nf6', 'g3', /makes room for the bishop on g2/);
  has('d4 d5', 'c4', /challenges Black’s pawn on d5/);
  has('e4', 'c6', /prepares to push the pawn to d5/, 1);
  has('e4 e5', 'd4', /builds a broad centre/);
  has('', 'Qd2', /connects the rooks/, 0, 'r3k2r/pppqpppp/2n2n2/3p4/3P4/2N2N2/PPP1PPPP/R2Q1RK1 w kq - 0 9');
  has('', 'Nd5', /settles on d5, where no pawn can chase it away/, 0, '4k3/pp3ppp/3p4/4p3/4P3/2N5/PPP2PPP/4K3 w - - 0 20');
  has('', 'Rd7', /brings the rook to the seventh rank, among the pawns/, 0, '6k1/ppp2ppp/8/8/8/8/PPP2PPP/3R2K1 w - - 0 25');
  has('', 'Red1', /doubles the rooks on the d-file/, 0, '6k1/ppp2ppp/8/8/8/3R4/PPP2PPP/4R1K1 w - - 0 25');
  has('', 'Rb1', /supports the passed pawn on b5 from behind/, 0, '6k1/5ppp/8/1P6/8/8/5PPP/3R2K1 w - - 0 30');
  has('', 'Nd6', /stands in the way of White’s pawn on d5/, 1, '6k1/1n3ppp/8/3P4/8/8/5PPP/6K1 b - - 0 30');
  has('', 'Rxe8+', /trades rooks while ahead, which makes winning simpler/, 0, '4r1k1/5pp1/2b4p/8/8/N1N5/5PPP/4R1K1 w - - 0 30');
  has('e4 e5 Nf3 d6 Bb5+', 'Nc6', /blocks the check with the knight/, 1);
  has('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6', 'Nc3', /gives your pawn on e4 extra protection/);
});
test('the order of the reasons: mate, loose pieces, tactics, king, development, centre, pawns, activity', () => {
  const order = ['mate', 'win', 'fork', 'king', 'develop', 'centre', 'passed', 'file'].map((k) => RANK[k]); assert.deepEqual(order, [...order].sort((a, b) => a - b)); assert.equal(new Set(order).size, 8);
  const g = at('e4 e5 Nf3 Nc6'); for (const m of g.moves()) { const r = facts(g, m, 0).map((x) => RANK[x.kind]); assert.ok(r.every((x) => x), g.san(m)); assert.deepEqual(r, [...r].sort((a, b) => a - b)); }
});
test('a loss further down the line is shown with its moves, a missed win without them', () => {
  const lose = slip('e4 e5 Nf3 Nc6 Bc4 Bc5', 'd4', [['O-O', 30]], 'exd4'); assert.ok(lose.text);
  const g = at('e4 e5 Nf3 d6'), miss = comment({ fen: g.fen(), move: 'a2a3', cls: 'mistake', you: 0, chanceBefore: 70, chanceAfter: 52, before: { cp: 300, lines: [{ uci: 'f3e5', cp: 300, line: ['Nxe5', 'a6', 'Nf3'] }] }, after: { cp: 0, lines: [{ uci: 'a7a6', cp: 0, line: ['a6'] }] } });
  assert.match(miss.text, /way to win a pawn here|could have won a pawn here/); assert.ok(!miss.text.includes('Nxe5')); assert.equal(miss.why, 'missed');
});
test('no comment is said twice in a row while there is another true one', () => {
  const said = []; let twice = 0;
  for (let i = 0; i < 4; i++) { const t = slip('f3 a5', 'h3', [['e4', 60], ['d4', 55]], 'e5', { said }).text; if (said.at(-1) === t) twice++; said.push(t); }
  assert.equal(twice, 0, said.join('\n')); assert.ok(new Set(said).size >= 2);
});
test('drawbacks never throw and never disturb the board over random games', () => {
  let seed = 11; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let k = 0; k < 12; k++) { const g = new Chess(); for (let i = 0; i < 90 && !g.result(); i++) { const ms = g.moves(), m = ms[rnd(ms.length)], b = g.fen(); for (const x of drawbacks(g, m, { you: k & 1, name: 'Mabel' })) for (const w of x.say) assert.ok(!/undefined|NaN|null/.test(w) && /^[A-Z].*\.$/.test(w), w); assert.equal(g.fen(), b); g.make(m); } }
});
test('what counts as giving up a piece', () => {
  const gives = (fen, san) => { const g = new Chess(fen), m = g.parse(san); assert.ok(m, san); return isSacrifice(fen, uci(m)); };
  assert.ok(gives('rn2kb1r/p3qppp/2p2n2/1p2p1B1/2B1P3/1QN5/PPP2PPP/R3K2R w KQkq - 0 10', 'Nxb5')); // a knight for two pawns, and the bishop was attacked
  assert.ok(gives('3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13', 'Rxd7'));
  assert.ok(gives('r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17', 'Be6')); // the queen was attacked already and stays where she is
  assert.ok(!gives('3qk3/8/8/4p3/3N3P/2P5/8/2B1K3 w - - 0 1', 'Bg5')); // the knight is attacked, and so is the queen now: a fair exchange
  assert.ok(!gives('k7/8/2p5/3p4/2B1N3/8/8/4K3 w - - 0 1', 'Bb3')); // forked: one of the two is lost anyway
  assert.ok(!gives('3r2k1/2P5/8/8/8/8/8/6K1 w - - 0 1', 'c8=R')); assert.ok(!gives('3r2k1/2P5/8/8/8/8/8/6K1 w - - 0 1', 'c8=Q')); // only the pawn is lost
  assert.ok(!gives('6k1/8/2p5/3p4/8/8/3R4/3R2K1 w - - 0 1', 'Kf2')); assert.ok(!gives('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', 'Kd2')); // a pawn is not a piece
  assert.ok(!gives('r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1', 'Bxc6')); // a trade
});
test('en passant takes the pawn beside, and a promoted pawn gains no space', () => {
  assert.equal(describe('1k6/3P4/8/4pP2/8/8/8/4K2R w K e6 0 1', 'f5e6', 0), 'It wins Black’s pawn on e5 en passant.');
  assert.equal(describe('4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1', 'd4e3', 0), 'It wins your pawn on e4 en passant.');
  assert.equal(describe('8/k2P4/4P3/8/8/8/8/5RK1 w - - 0 3', 'd7d8r', 0), 'It promotes to a rook.');
});
test('a sacrifice is not explained by what it takes back', () => {
  const g = new Chess(START); for (const m of 'e4 e5 Nf3 Nc6 d4 Nxd4'.split(' ')) g.make(g.parse(m));
  const lines = [{ uci: 'f3d4', line: ['Nxd4'], cp: 300 }], say = (cls) => comment({ fen: g.fen(), move: 'f3d4', prev: 'c6d4', cls, before: { lines, cp: 300 }, after: { lines: [], cp: 300 }, chanceBefore: 75, chanceAfter: 75, you: 0, opening: '' }).text;
  assert.match(say('best'), /^It takes back on d4/);
  assert.equal(say('brilliant'), 'A sacrifice that works. It opens a line for your queen.');
});
