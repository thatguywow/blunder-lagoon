import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { findStockfish } from '../../stockfish.js';
import { Chess, uci } from '../../chess.js';
import { bookMoves } from '../../lessons.js';

const PORT = 8971, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chess-')), env = { ...process.env, PORT, CHESS_DATA: dir, GRADE_MS: 120, PACE_MS: 60 };
const root = path.join(import.meta.dirname, '../..');
let srv;
// Waits for the server, but never for long: it fails at once when the server stops, with what it said.
const run = (args, more = {}, most = 15000) => new Promise((ok, fail) => {
  const p = spawn(process.execPath, ['server.js', ...args], { cwd: root, env: { ...env, ...more } }); let said = '';
  const late = setTimeout(() => { p.kill(); fail(new Error(`The server did not start in ${most / 1000} seconds. ${said}`)); }, most), done = (then, x) => { clearTimeout(late); then(x); };
  p.stdout.on('data', (d) => { said += d; if (said.includes('http://')) done(ok, p); }); p.stderr.on('data', (d) => { said += d; process.stderr.write(d); });
  p.on('error', (e) => done(fail, e)); p.on('exit', (code) => done(fail, Object.assign(new Error(`The server stopped right away (code ${code}). ${said.trim()}`), { code, said })));
});
const start = async () => { srv = await run([]); };
const stop = () => new Promise((ok) => { if (!srv || srv.exitCode !== null) return ok(); srv.once('exit', ok); srv.kill(); });
before(() => { findStockfish(); return start(); }); // a missing Stockfish is reported before anything is started
after(async () => { await stop(); fs.rmSync(dir, { recursive: true, force: true }); });

const post = async (name, data = {}, headers = {}) => {
  const r = await fetch(`http://127.0.0.1:${PORT}/api/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(data) });
  return { code: r.status, ...(await r.json()) };
};
const view = async () => {
  const ac = new AbortController(), r = await fetch(`http://127.0.0.1:${PORT}/api/events`, { signal: ac.signal }), rd = r.body.getReader();
  let s = ''; while (!s.includes('\n\n')) s += Buffer.from((await rd.read()).value).toString();
  ac.abort(); return JSON.parse(s.slice(6));
};
const until = async (ok) => { for (let i = 0; i < 200; i++) { const v = await view(); if (ok(v)) return v; await new Promise((r) => setTimeout(r, 50)); } assert.fail('timed out'); };

test('Stockfish replies by itself and moves are graded', async () => {
  assert.equal((await post('player/move', { move: 'e2e5' })).code, 400);
  assert.equal((await post('player/move', { move: 'e2e4' })).code, 200);
  assert.equal((await post('player/move', { move: 'e7e5' })).code, 400); // not their turn, and not their pawn if the answer came at once
  const v = await until((x) => x.moves.length === 2 && x.evals.every(Boolean));
  assert.equal(v.moves[1].by, 'rival'); assert.equal(v.turn, 'w'); assert.ok(v.best.uci);
  assert.equal(v.grades[0].cls, 'book'); assert.match(v.grades[0].text, /King’s Pawn Game/);
});

test('a blunder is explained and can be practised', async () => {
  await post('player/new', { you: 'w', bot: 'stockfish', fen: 'k7/8/8/3q4/4P3/8/8/K7 w - - 0 1' });
  await until((v) => v.evals[0]);
  await post('player/move', { move: 'a1b1' });
  const v = await until((x) => x.grades[0]);
  assert.equal(v.grades[0].cls, 'blunder'); assert.match(v.grades[0].tip, /Better was exd5\. It wins Black’s queen/);
  assert.deepEqual((await post('player/position', { ply: 0 })).legal.sort(), ['a1b1', 'a1b2', 'e4d5', 'e4e5']);
  const good = await post('player/attempt', { ply: 0, move: 'e4d5' }), poor = await post('player/attempt', { ply: 0, move: 'e4e5' });
  assert.deepEqual([good.ok, good.best, poor.ok, poor.cls], [true, true, false, 'blunder']);
  assert.equal((await post('player/attempt', { ply: 0, move: 'e4e8' })).code, 400);
  assert.equal((await post('player/position', { ply: 99 })).code, 400);
});

test('takeback undoes both moves, also while Stockfish thinks', async () => {
  await post('player/new', { you: 'w', bot: 'stockfish' });
  await post('player/move', { move: 'e2e4' });
  await post('player/takeback');
  await new Promise((r) => setTimeout(r, 700));
  let v = await view();
  assert.equal(v.moves.length, 0); assert.equal(v.legal.length, 20);
  await post('player/move', { move: 'd2d4' });
  await until((x) => x.moves.length === 2);
  await post('player/takeback');
  v = await view();
  assert.equal(v.moves.length, 0); assert.equal(v.evals.length, 1);
});

test('mate ends the game with a summary and a PGN; a restart loses nothing', async () => {
  await post('player/new', { you: 'w', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' });
  await post('player/move', { move: 'a1a8' });
  await until((x) => x.result && x.evals.every(Boolean));
  await stop(); await start();
  const v = await until((x) => x.evals.every(Boolean));
  assert.deepEqual(v.result, { score: '1-0', reason: 'checkmate' });
  assert.equal(v.grades[0].cls, 'best'); assert.equal(v.summary.you.accuracy > 99, true); assert.equal(v.evals[1].won, 'w');
  assert.match(fs.readFileSync(path.join(dir, 'games', v.id + '.pgn'), 'utf8'), /1\. Ra8# 1-0/);
});

test('as Black, Stockfish opens; resign, choice of bot, bad FEN', async () => {
  await post('player/new', { you: 'b', bot: 'juno' });
  const v = await until((x) => x.moves.length === 1);
  assert.equal(v.turn, 'b'); assert.equal(v.bot, 'juno');
  assert.equal((await post('player/new', { bot: 'nobody' })).code, 400);
  await post('player/resign'); assert.equal((await view()).result.score, '1-0');
  assert.match((await post('player/new', { fen: 'nonsense' })).error, /not a full position/);
  assert.match((await post('player/new', { fen: '8/8/8/8/8/8/8/K7 w - - 0 1' })).error, /exactly one king/);
});

test('past games are listed and can be opened for review', async () => {
  const { games } = await post('player/games'), mate = games.find((g) => g.result?.reason === 'checkmate');
  assert.ok(games.length >= 3 && mate);
  assert.equal((await post('player/open', { id: mate.id })).code, 200);
  const v = await until((x) => x.id === mate.id && x.summary);
  assert.match(v.summary.text, /you won/);
  assert.equal((await post('player/open', { id: '../current' })).code, 400);
  assert.equal((await post('player/open', { id: '1' })).code, 400);
});

test('other sites are refused', async () => {
  assert.equal((await post('player/resign', {}, { 'content-type': 'text/plain' })).code, 415);
  const code = await new Promise((ok) => http.get({ host: '127.0.0.1', port: PORT, path: '/', headers: { host: 'evil.example' } }, (r) => { r.resume(); ok(r.statusCode); }));
  assert.equal(code, 403);
});

test('a game can start from an opening or an endgame', async () => {
  await post('player/new', { you: 'w', bot: 'stockfish', start: 'italian' }); // Black to move, so the bot answers
  const v = await until((x) => x.moves.length === 6);
  assert.match(v.opening, /Italian|Giuoco|Two Knights/); assert.deepEqual(v.moves.slice(0, 2).map((m) => m.by), ['you', 'rival']);
  assert.equal(v.start, 'italian'); // a rematch starts there again
  await post('player/new', { you: 'w', bot: 'pip', start: 'kq' });
  const e = await view(); assert.equal(e.opening, ''); assert.match(e.fens[0], /^4k3\/8/); assert.equal(e.start, null); // this one starts from its position
  assert.equal((await post('player/new', { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1' })).code, 400); // stalemate already
});
test('a position that cannot happen is refused, and the app goes on', async () => {
  const bad = ['4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1', 'rnbqkbnr/pppppppp/8/8/8/N7/PPPPPPPP/RNBQKBNR w KQkq - 0 1', '4k3/8/8/8/QQQQ4/8/PPPPPPPP/6K1 w - - 0 1'], id = (await view()).id;
  for (const fen of bad) for (const [action, data] of [['player/board', { fen }], ['player/new', { bot: 'pip', you: 'w', fen }]]) { const r = await post(action, data); assert.equal(r.code, 400, fen); assert.match(r.error, /eight pawns|too many pieces/); }
  const pgn = await post('player/import', { me: 'w', pgn: `[White "A"]\n[Black "B"]\n[Result "1-0"]\n[SetUp "1"]\n[FEN "${bad[0]}"]\n\n1. b4 Kd7 1-0` }); assert.equal(pgn.code, 400); assert.match(pgn.error, /position is not valid/);
  assert.equal((await view()).id, id); // the game on the board is still there
  assert.equal((await post('player/board', { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - -5 -3' })).code, 200); // odd counters do not matter
  assert.equal((await until((v) => v.free && v.evals[0])).fens[0], '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');
});
test('a save file that another program holds for a moment does not stop the app, and is written afterwards', async () => {
  await post('player/new', { you: 'w', bot: 'pip' }); const file = path.join(dir, 'current.json'), held = fs.openSync(file); // on Windows it cannot be replaced now
  try { for (const move of ['e2e4', 'd2d4']) { const n = (await view()).moves.length; assert.equal((await post('player/move', { move })).code, 200); await until((v) => v.moves.length === n + 2 && v.evals.every(Boolean) && v.grades.every(Boolean)); } } finally { fs.closeSync(held); }
  await until(() => JSON.parse(fs.readFileSync(file, 'utf8')).game.moves.length === 4);
});
test('games that cannot be read do not stop the app', async () => {
  const other = fs.mkdtempSync(path.join(os.tmpdir(), 'chess-')), nine = '4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1', port = PORT + 1, ask = async (name, data = {}) => (await fetch(`http://127.0.0.1:${port}/api/player/${name}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }));
  const game = { id: '2026-01-02-03-04-05-678', you: 'w', bot: 'pip', startFen: nine, moves: [{ uci: 'b2b4', san: 'b4', by: 'you' }], evals: [], resigned: false, flag: null, clock: null };
  try {
    fs.mkdirSync(path.join(other, 'archive')); fs.writeFileSync(path.join(other, 'archive', `${game.id}.json`), JSON.stringify({ ...game, result: { score: '1-0', reason: 'time' } }));
    for (const text of [JSON.stringify({ pos: 4, game }), '{"pos": 4, "ga', JSON.stringify({ pos: 4, game: { ...game, startFen: undefined, moves: [{ uci: 'e2e5', san: 'e5', by: 'you' }] } })]) {
      fs.writeFileSync(path.join(other, 'current.json'), text);
      const p = await run([], { PORT: port, CHESS_DATA: other });
      try {
        assert.equal(fs.readFileSync(path.join(other, 'current-unreadable.json'), 'utf8'), text); // nothing is thrown away
        assert.equal((await (await ask('games')).json()).games.length, 1); assert.equal((await ask('practice')).status, 200);
        const open = await ask('open', { id: game.id }); assert.equal(open.status, 400); assert.match((await open.json()).error, /cannot happen/);
        assert.equal((await ask('new', { bot: 'pip', you: 'w' })).status, 200); assert.equal(JSON.parse(fs.readFileSync(path.join(other, 'current.json'), 'utf8')).game.bot, 'pip');
      } finally { await new Promise((ok) => { p.once('exit', ok); p.kill(); }); }
    }
  } finally { fs.rmSync(other, { recursive: true, force: true }); }
});
test('a practice game after a lesson: the coach plays the lesson lines, then its own moves', async () => {
  assert.equal((await post('player/new', { lesson: { id: 'nothing', mode: 'learn' } })).code, 400);
  await post('player/new', { lesson: { id: 'italian', mode: 'learn' } });
  let v = await until((x) => x.moves.length === 0); assert.deepEqual([v.bot, v.you, v.lesson], ['coach', 'w', { id: 'italian', mode: 'learn' }]);
  const sans = [];
  for (let i = 0; i < 4; i++) {
    const mine = bookMoves('italian', 'learn', sans); assert.equal(mine.length, 1);
    const g = new Chess(v.fens.at(-1)); await post('player/move', { move: uci(g.parse(mine[0])) });
    const reply = [...sans, mine[0]]; v = await until((x) => x.moves.length === reply.length + 1);
    assert.ok(bookMoves('italian', 'learn', reply).includes(v.moves.at(-1).san)); sans.push(mine[0], v.moves.at(-1).san);
  }
  await post('player/new', { lesson: { id: 'italian', mode: 'defend' } });
  v = await until((x) => x.you === 'b' && x.moves.length === 1); assert.equal(v.moves[0].san, 'e4');
  await post('player/move', { move: 'a7a6' }); await until((x) => x.moves.length === 3); // off the lesson
});

test('clock: runs after both sides moved, adds the increment, and time can run out', async () => {
  assert.equal((await post('player/new', { time: { base: 1 } })).code, 400);
  const live = new AbortController(), page = await fetch(`http://127.0.0.1:${PORT}/api/events`, { signal: live.signal });
  (async () => { try { for await (const _ of page.body); } catch { /* closed below */ } })(); // a page that stays open
  await post('player/new', { you: 'w', bot: 'pip', time: { base: 10, inc: 3 } });
  await post('player/move', { move: 'e2e4' });
  let v = await until((x) => x.moves.length === 2);
  assert.equal(v.clock.running, 'w');
  await new Promise((r) => setTimeout(r, 500));
  await post('player/move', { move: 'd2d4' });
  v = await view(); assert.ok(v.clock.w > 12000 && v.clock.w < 12700, `${v.clock.w}`);
  await until((x) => x.moves.length === 4);
  await post('player/new', { you: 'w', bot: 'pip', time: { base: 10, inc: 0 } });
  await post('player/move', { move: 'e2e4' });
  await until((x) => x.moves.length === 2);
  await new Promise((r) => setTimeout(r, 9500));
  v = await until((x) => x.result);
  assert.deepEqual(v.result, { score: '0-1', reason: 'time' }); assert.equal(v.clock.w, 0);
  assert.equal((await post('player/takeback')).code, 400);
  live.abort();
});
test('the clock stands still while no page is open', async () => {
  await post('player/new', { you: 'w', bot: 'pip', time: { base: 10, inc: 0 } });
  await post('player/move', { move: 'e2e4' });
  const a = await until((x) => x.moves.length === 2);
  await new Promise((r) => setTimeout(r, 1500));
  assert.ok(a.clock.w - (await view()).clock.w < 700);
});
const practice = () => post('player/practice');
const settled = async (ok) => { for (let i = 0; i < 300; i++) { const r = await practice(); if (!r.checking && ok(r)) return r; await new Promise((f) => setTimeout(f, 50)); } assert.fail('timed out'); };
test('imported games are checked by themselves, and their mistakes can be practised, completed and deleted', async () => {
  // White leaves the queen on h5 where the knight takes it, and later lets a mate through.
  const pgn = '[White "ann"]\n[Black "cy"]\n[Result "0-1"]\n\n1. e4 e5 2. Qh5 Nf6 3. a3 Nxh5 4. f3 d5 5. g4 Qh4+ 6. Ke2 0-1';
  const { ids: [id] } = await post('player/import', { pgn, me: 'ann' });
  let r = await settled((x) => x.todo.some((s) => s.id === id));
  const spot = r.todo.find((s) => s.id === id && s.ply === 4); assert.ok(spot, 'the lost queen');
  assert.deepEqual([spot.cls, spot.kind, spot.phase, spot.you, spot.guest.name], ['blunder', 'hanging', 'opening', 'w', 'cy']);
  assert.notEqual((await view()).id, id); // the board was left alone
  assert.ok((await post('player/games')).games.find((g) => g.id === id).accuracy);
  const at = { id, ply: 4 }, info = await post('player/spot', at);
  assert.equal(info.played.san, 'a3'); assert.match(info.played.text, /queen on h5/); assert.equal(info.before.uci, 'g8f6'); assert.ok(info.clues.idea && info.clues.piece.includes(info.clues.sq));
  const bad = await post('player/try', { ...at, moves: [], move: 'a2a3' }), good = await post('player/try', { ...at, moves: [], move: info.best.uci });
  assert.deepEqual([bad.ok, bad.reply.san, good.ok, good.best], [false, 'Nxh5', true, true]);
  assert.equal((await post('player/try', { ...at, moves: [], move: 'a2a5' })).code, 400);
  const next = await post('player/answer', { ...at, moves: [info.best.uci] }); assert.equal(typeof next.on, 'boolean'); assert.ok(next.san);
  assert.equal((await post('player/spot', { id: '../current', ply: 0 })).code, 400); assert.equal((await post('player/spot', { id, ply: 999 })).code, 400);
  // Completed positions move to their own list, and stay there over a restart.
  await post('player/solved', { ...at, tries: 2, helped: true });
  await stop(); await start(); r = await practice();
  assert.ok(!r.todo.some((s) => s.key === spot.key)); assert.deepEqual([r.done[0].key, r.done[0].solved.tries, r.done[0].solved.helped], [spot.key, 2, true]);
  await post('player/drop', { keys: [spot.key] }); assert.ok(!(await practice()).done.some((s) => s.key === spot.key));
  await post('player/restore', { keys: [spot.key] }); assert.ok((await practice()).done.some((s) => s.key === spot.key));
  assert.equal((await post('player/drop', { keys: ['__proto__'] })).code, 400);
});
test('deleting the game on the board leaves an empty board and starts nothing', async () => {
  await post('player/new', { you: 'b', bot: 'pip' }); const v = await until((x) => x.moves.length === 1);
  await post('player/move', { move: 'e7e5' }); await until((x) => x.moves.length === 3); await post('player/resign'); await until((x) => x.result);
  await post('player/delete', { ids: [v.id] }); await new Promise((f) => setTimeout(f, 400));
  const e = await view(); assert.ok(e.idle && e.id !== v.id); assert.deepEqual([e.moves.length, e.legal.length, e.result], [0, 0, null]);
  assert.equal((await post('player/move', { move: 'e2e4' })).code, 400);
  await post('player/new', { you: 'w', bot: 'pip' }); assert.equal((await view()).idle, false);
});
test('games from other sites are imported once, reviewed, and cannot go on', async () => {
  const pgn = '[White "ann"]\n[Black "bo<b>"]\n[Date "2026.11.02"]\n[Result "0-1"]\n[BlackElo "900"]\n[Termination "bo won by resignation"]\n\n1. f3 {[%clk 0:01:00]} e5 2. g4 d5 3. e4 Qh4+ 4. Ke2 0-1';
  const one = await post('player/import', { pgn, me: 'ann' });
  assert.equal(one.ids.length, 1); assert.equal((await post('player/import', { pgn, me: 'ann' })).known, 1);
  const id = one.ids[0];
  await post('player/open', { id });
  const s = await until((x) => x.id === id && x.summary);
  assert.deepEqual([s.guest.name, s.guest.rating, s.you, s.result.score, s.result.reason], ['bob', 900, 'w', '0-1', 'resignation']);
  assert.ok(s.grades.every(Boolean));
  const listed = (await post('player/games')).games.find((g) => g.id === id);
  assert.equal(listed.guest.name, 'bob'); assert.equal(listed.own, false); assert.equal(listed.played, '2026-11-02');
  assert.equal((await post('player/takeback')).code, 400);
  assert.match((await post('player/import', { pgn: 'nothing here', me: 'w' })).error, /could not be read|no game/);
});
test('the same moves by other players are another game, and one game can be seen from both sides', async () => {
  const mate = '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#', by = (w, b, more = '') => `[White "${w}"]\n[Black "${b}"]\n${more}\n${mate}`, row = async (id) => (await post('player/games')).games.find((g) => g.id === id);
  const [one] = (await post('player/import', { pgn: by('Tester', 'FinalMate'), me: 'w' })).ids; assert.deepEqual((await row(one)).result, { score: '1-0', reason: 'checkmate' });
  const two = await post('player/import', { pgn: by('WhiteQA', 'BlackQA', '[Result "1-0"]\n'), me: 'b' }); assert.deepEqual([two.ids.length, two.known], [1, 0]);
  await post('player/open', { id: two.ids[0] }); let v = await until((x) => x.id === two.ids[0] && x.summary);
  assert.deepEqual([v.you, v.guest.name, v.summary.you.count.blunder, v.result.score], ['b', 'WhiteQA', 1, '1-0']);
  // from White's side: the same saved game, turned around, also on the board
  const again = await post('player/import', { pgn: by('WhiteQA', 'BlackQA', '[Result "1-0"]\n'), me: 'WhiteQA' }); assert.deepEqual([again.ids.length, again.same, again.turned], [0, two.ids, 1]);
  v = await until((x) => x.id === two.ids[0] && x.you === 'w' && x.summary); assert.deepEqual([v.guest.name, v.summary.rival.count.blunder, v.moves[0].by], ['BlackQA', 1, 'you']);
  const kept = await row(two.ids[0]); assert.deepEqual([kept.you, kept.guest.name], ['w', 'BlackQA']);
  assert.equal((await post('player/import', { pgn: by('WhiteQA', 'BlackQA', '[Result "1-0"]\n'), me: 'w' })).turned, 0);
  // a game saved by an older version, without its result
  const file = path.join(dir, 'archive', `${one}.json`), old = JSON.parse(fs.readFileSync(file, 'utf8')); old.ended = old.result = { score: '*', reason: 'checkmate' }; delete old.source; fs.writeFileSync(file, JSON.stringify(old)); fs.utimesSync(file, new Date(5000), new Date(5000));
  assert.deepEqual((await row(one)).result, { score: '1-0', reason: 'checkmate' }); assert.equal((await post('player/import', { pgn: by('Tester', 'FinalMate'), me: 'w' })).known, 1);
});
test('Stockfish and the rules together find the famous moves, and names follow the moves', async () => {
  const pgn = '[White "Morphy"]\n[Black "Duke"]\n[Date "1858.11.02"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
  const { ids: [id] } = await post('player/import', { pgn, me: 'w' }); await post('player/open', { id }); const v = await until((x) => x.id === id && x.summary), cls = (n, black = 0) => v.grades[2 * n - 2 + black].cls;
  assert.deepEqual([cls(1), cls(10), cls(16), cls(16, 1), cls(17)], ['book', 'brilliant', 'brilliant', 'forced', 'best']); assert.ok(['brilliant', 'best'].includes(cls(13))); // so far ahead that a short look decides assert.equal(v.opening, 'Philidor Defence'); assert.deepEqual(v.names, [[1, "King's Pawn Game"], [3, "King's Knight Opening"], [4, 'Philidor Defence']]); assert.ok(v.summary.you.count.brilliant >= 2);
  assert.ok(v.grades.every((g) => g.best.san)); assert.match(v.grades[18].text, /^A sacrifice that works/);
  assert.equal((await post('player/games')).games.find((g) => g.id === id).opening, 'Philidor Defence');
});
test('settings are kept over a restart and sent with the page', async () => {
  assert.equal((await post('player/settings', { prefs: { evalbar: false, threats: true }, lessons: { 'italian learn': { seen: [0], mem: [] } } })).code, 200);
  await post('player/settings', { prefs: { name: '</script>' } });
  await stop(); await start();
  const page = await (await fetch(`http://127.0.0.1:${PORT}/`)).text(), saved = JSON.parse(/id="saved">(.*?)<\/script>/.exec(page)[1]);
  assert.deepEqual([saved.prefs.evalbar, saved.prefs.threats, saved.prefs.name, saved.lessons['italian learn'].seen], [false, true, '</script>', [0]]);
  assert.equal((await post('player/settings', { prefs: { '../x': 1 } })).code, 400);
  const many = (n) => post('player/settings', { lessons: { 'sicilian named': { seen: Array(n).fill('1c8djdu'), mem: [] } } }); // the named variations of the largest lesson fit
  assert.equal((await many(400)).code, 200); assert.equal((await many(4000)).code, 400);
});

test('an analysis board: both sides are moved, and a move from an earlier position replaces the rest', async () => {
  assert.equal((await post('player/board', { fen: 'nonsense' })).code, 400);
  assert.equal((await post('player/board', { fen: 'k7/8/8/3q4/4P3/8/8/K7 w - - 0 1' })).code, 200);
  let v = await until((x) => x.evals[0]);
  assert.ok(v.free); assert.equal(v.turn, 'w');
  await post('player/move', { move: 'e4d5', ply: 0 }); await post('player/move', { move: 'a8b7', ply: 1 });
  v = await until((x) => x.moves.length === 2 && x.evals.every(Boolean));
  assert.deepEqual(v.moves.map((m) => m.san), ['exd5', 'Kb7']); assert.equal(v.turn, 'w'); // nobody answers by itself
  await post('player/move', { move: 'e4e5', ply: 0 });
  v = await until((x) => x.moves.length === 1 && x.grades[0]);
  assert.equal(v.moves[0].san, 'e5'); assert.equal(v.grades[0].cls, 'blunder'); assert.equal(v.turn, 'b');
  assert.equal((await post('player/move', { move: 'e5e6', ply: 1 })).code, 400);
});

test('games can be deleted and brought back', async () => {
  const list = async () => (await post('player/games')).games.map((g) => g.id), all = await list();
  assert.ok(all.length > 2);
  const gone = all.slice(-2); await post('player/delete', { ids: gone });
  assert.deepEqual(await list(), all.filter((id) => !gone.includes(id)));
  await post('player/undelete', { ids: gone }); assert.deepEqual(await list(), all);
  await post('player/delete', { ids: ['../settings', '..\\current'] }); assert.deepEqual(await list(), all); // only ids of games
});

test('a bot remembers finished games, and forgets deleted ones', async () => {
  await post('player/new', { you: 'w', bot: 'lars' }); assert.equal((await until((v) => v.bot === 'lars')).past, null);
  await post('player/move', { move: 'e2e4' }); await until((v) => v.moves.length === 2); await post('player/resign'); const first = await until((v) => v.result);
  await post('player/new', { you: 'w', bot: 'lars' }); const { past } = await until((v) => v.id !== first.id);
  assert.deepEqual([past.games, past.lost, past.won, past.run, past.last.end, past.fresh], [1, 1, 0, -1, 'bot', true]);
  const list = await post('player/games'); assert.equal(list.past.lars.lost, 1); assert.equal(list.past.isolde, undefined); assert.ok(list.games.some((g) => g.id === first.id && g.result.score === '0-1'));
  await post('player/delete', { ids: [first.id] }); assert.equal((await post('player/games')).past.lars, undefined); assert.equal((await view()).past, null);
  await post('player/undelete', { ids: [first.id] }); assert.equal((await post('player/games')).past.lars.lost, 1); assert.equal((await view()).past.lost, 1);
});

test('without Stockfish the server says what is missing and stops at once', async () => {
  const missing = path.join(dir, 'nothing', 'stockfish');
  for (const args of [[], ['--check']]) { const t = Date.now(), e = await run(args, { STOCKFISH: missing, PORT: PORT + 1 }).then(() => null, (x) => x); assert.ok(e, 'it must not start'); assert.equal(e.code, 1); assert.match(e.said, /Stockfish is missing/); assert.doesNotMatch(e.said, /\n\s+at /); assert.ok(Date.now() - t < 8000); }
});
