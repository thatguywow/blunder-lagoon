// Local chess server. You play Stockfish on the page; every rating and comment is worked out here.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Chess, START, uci, whyNotPosition } from './chess.js';
import { Stockfish, chooseMove, findStockfish } from './stockfish.js';
import { Grader, MARK, named, namesOf, rate, summarise, winChance, missedMate } from './review.js';
import { clues, threats } from './commentary.js';
import { met, recall } from './memory.js';
import { ROUNDS, playOn, positionKey, spotsIn, tryOut } from './practice.js';
import { BOTS, FROM_LEVEL, STARTS, bot } from './bots.js';
import { bookMoves, course } from './lessons.js';
import { readPgn, sameGame } from './pgn.js';
import { SiteError, chesscomGame, latest, lichessGame, lichessStudy, understand } from './sites.js';

// Without Stockfish nothing works, so that is said first. --check only looks, for Play Chess.cmd.
try { findStockfish(); } catch (e) { console.error(e.message); process.exit(1); }
if (process.argv.includes('--check')) process.exit(0);

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8064;
const DATA = process.env.CHESS_DATA || path.join(ROOT, 'data');
const GAMES = process.env.CHESS_DATA ? path.join(DATA, 'games') : path.join(ROOT, 'games');
const GRADE_MS = Number(process.env.GRADE_MS) || 500;
const PACE_MS = Number(process.env.PACE_MS ?? 500); // least time before a reply, so the move can be seen
const SAVE = path.join(DATA, 'current.json'), ARCHIVE = path.join(DATA, 'archive'), BIN = path.join(DATA, 'deleted');
fs.mkdirSync(ARCHIVE, { recursive: true });
fs.mkdirSync(BIN, { recursive: true });
// Deleted games can be brought back for a while. After 30 days they are gone.
for (const f of fs.readdirSync(BIN)) { const p = path.join(BIN, f); if (Date.now() - fs.statSync(p).mtimeMs > 30 * 864e5) fs.rmSync(p); }
fs.mkdirSync(GAMES, { recursive: true });

// ---------- settings: what the player chose on the page, the same in every browser ----------
const CHOICES = path.join(DATA, 'settings.json'), choices = { prefs: {}, opt: {}, lessons: {} };
try { const s = JSON.parse(fs.readFileSync(CHOICES, 'utf8')); for (const k in choices) Object.assign(choices[k], s[k]); } catch { /* first run */ }

// ---------- practice: which positions are completed or removed ----------
// Both are kept by position, so they still count when the same game is imported again.
// upto is how many of the newest games are looked through.
const PRACTICE = path.join(DATA, 'practice.json'), practice = { done: {}, hidden: {}, upto: ROUNDS };
try { Object.assign(practice, JSON.parse(fs.readFileSync(PRACTICE, 'utf8'))); } catch { /* nothing practised yet */ }
function keepPractice() { fs.writeFileSync(PRACTICE + '.tmp', JSON.stringify(practice)); fs.renameSync(PRACTICE + '.tmp', PRACTICE); }

// ---------- game state ----------
// guest: { name, rating } stands for the opponent in a game imported from elsewhere, ended for its
// result, and source: { w, b, played, time, link } for what its PGN told. free marks an analysis board, where the player moves for both sides. idle marks the
// empty board left after the game on it was deleted: nobody plays there until a new game starts.
// clock: { base, inc } in seconds, w and b the milliseconds left, at when the running side's
// turn began (null while it stands still). flag is the side that ran out of time.
const blank = (you = 'w', who = 'mabel', startFen = START, time = null) => ({
  id: new Date().toISOString().slice(0, 23).replace(/[T:.]/g, '-'),
  you, bot: who, startFen, moves: [], evals: [], resigned: false, flag: null,
  clock: time && { ...time, w: time.base * 1000, b: time.base * 1000, at: null },
});
function load(game) { // also games saved by older versions
  if (!game.guest && !game.free) game.bot ??= FROM_LEVEL[(game.level || 3) - 1];
  delete game.level; delete game.title;
  if (game.clock) game.clock.at = null;
  // Games imported by older versions with checkmate or stalemate on the board but no result in the text.
  if (game.ended?.score === '*' && ['checkmate', 'stalemate'].includes(game.ended.reason)) {
    const g = new Chess(game.startFen); for (const m of game.moves) g.make(g.parse(m.uci));
    game.ended = g.result() || game.ended; if (game.result) game.result = game.ended;
  }
  return game;
}
let state = { pos: 1, game: blank() };
try { const s = JSON.parse(fs.readFileSync(SAVE, 'utf8')); state = { pos: s.pos, game: load(s.game) }; } catch { /* first run */ }

let board, fens;
function rebuild() {
  board = new Chess(state.game.startFen);
  fens = [board.fen()];
  for (const m of state.game.moves) { board.make(board.parse(m.uci)); fens.push(board.fen()); }
  state.game.evals.length = Math.min(state.game.evals.length, fens.length);
}
rebuild();

const side = () => (board.turn ? 'b' : 'w');
const whiteAt = (ply) => fens[ply].split(' ')[1] === 'w';
function result() {
  const { you, resigned, flag, ended, free } = state.game;
  if (free) return null;
  if (ended) return ended;
  if (resigned) return { score: you === 'w' ? '0-1' : '1-0', reason: 'resignation' };
  if (flag) return /[qrbnp]/i.test(fens.at(-1).split(' ')[0].replace(flag === 'w' ? /[A-Z]/g : /[a-z]/g, '').replace(/k/i, ''))
    ? { score: flag === 'w' ? '0-1' : '1-0', reason: 'time' } : { score: '1/2-1/2', reason: 'time, with nothing left to mate with' };
  return board.result();
}
const played = (n = state.game.moves.length) => state.game.moves.slice(0, n).map((m) => m.uci);

function save() {
  fs.writeFileSync(SAVE + '.tmp', JSON.stringify(state));
  fs.renameSync(SAVE + '.tmp', SAVE);
}
const numberIn = (game, all) => (ply) => { const f = all[ply].split(' '); return `${f[5]}${f[1] === 'w' ? '.' : '...'} ${game.moves[ply].san}`; }; // "5. d3" or "5... Nd4"
const numbered = (ply) => numberIn(state.game, fens)(ply);
const grader = new Grader();
const moveText = () => { const all = grader.all(state.game, fens); return state.game.moves.map((m, i) => ((whiteAt(i) || !i) ? numbered(i) : m.san) + (MARK[all[i]?.cls] || '')).join(' '); };
// ---------- clock: starts after each side has moved once, and stands still while no page is open ----------
function settle() { // books the time used so far
  const c = state.game.clock;
  if (!c?.at) return;
  const now = Date.now(), s = side();
  c[s] = Math.max(0, c[s] - (now - c.at)); c.at = now;
}
function runClock() { settle(); const c = state.game.clock; if (c) c.at = state.game.moves.length > 1 && pages.size && !result() ? Date.now() : null; }
setInterval(() => {
  const { game } = state, c = game.clock;
  if (!c?.at || c[side()] > Date.now() - c.at) return;
  settle(); game.flag = side(); c.at = null; changed(true);
}, 100).unref();

function archive() { // keeps the game for later review, and as PGN for other programs
  const { game } = state;
  if (!game.moves.length) return;
  const r = result(), name = (c) => (c === game.you ? 'You' : `${bot(game.bot).name} (bot)`), pgn = !game.guest && !game.free;
  const sum = r && summarise(game, fens, grader.all(game, fens), r, numbered);
  const tags = [['Event', 'Training game'], ['Site', 'Home'], ['Date', game.id.slice(0, 10).replace(/-/g, '.')], ['Round', '-'],
    ['White', name('w')], ['Black', name('b')], ['Result', r ? r.score : '*']];
  fs.writeFileSync(path.join(ARCHIVE, game.id + '.json'), JSON.stringify({ ...game, result: r, accuracy: sum ? [sum.you.accuracy, sum.rival.accuracy] : null }));
  if (!pgn) return; // it came from a PGN
  if (game.startFen !== START) tags.push(['SetUp', '1'], ['FEN', game.startFen]);
  fs.writeFileSync(path.join(GAMES, game.id + '.pgn'),
    tags.map(([k, v]) => `[${k} "${String(v).replace(/["\\]/g, '')}"]`).join('\n') + `\n\n${moveText()} ${r ? r.score : '*'}\n`);
}

// ---------- grading: evals[ply] is Stockfish's view of the position after `ply` moves ----------
const judge = new Stockfish({ Threads: 2, Hash: 64 });
let second = null; // helps while a whole game is checked
const rival = new Stockfish({ Threads: 1, Hash: 32 });
for (const sf of [judge, rival]) sf.dead.catch((e) => { console.error(String(e.message)); process.exit(1); });

function sanLine(fen, pv, max = 8) {
  const g = new Chess(fen), out = [];
  for (const u of pv.slice(0, max)) { const m = g.parse(u); if (!m) break; out.push(g.san(m)); g.make(m); }
  return out;
}
// Scores are stored from White's side: { cp } or { mate }.
async function evaluate(startFen, moves, limits, count, goesOn, engine = judge) {
  const g = new Chess(startFen);
  for (const u of moves) g.make(g.parse(u));
  const fen = g.fen(), sign = g.turn ? -1 : 1, over = goesOn && g.moves().length ? null : g.result(); // elsewhere a game may go on after a repetition
  if (over) return { fen, over: true, lines: [], ...(over.reason === 'checkmate' ? { mate: 0, won: g.turn ? 'w' : 'b' } : { cp: 0 }) };
  const r = await engine.go(startFen, moves, limits, { MultiPV: count });
  const lines = r.lines.map((l) => ({ uci: l.pv[0], line: sanLine(fen, l.pv), ...(l.mate !== undefined ? { mate: l.mate * sign } : { cp: l.cp * sign }) }));
  if (!lines.length) lines.push({ uci: r.best, line: sanLine(fen, [r.best]), cp: 0 });
  return { fen, depth: r.depth, lines, cp: lines[0].cp, mate: lines[0].mate };
}
let grading = false;
const busy = new Set(), missing = () => { for (let p = fens.length - 1; p >= 0; p--) if (state.game.evals[p]?.fen !== fens[p] && !busy.has(state.game.id + p + fens[p])) return p; return -1; };
async function fill(engine) {
  for (let p; (p = missing()) >= 0;) {
    const { game } = state, fen = fens[p], key = game.id + p + fen; busy.add(key);
    try {
      const e = await evaluate(game.startFen, played(p), `movetime ${game.guest ? Math.min(GRADE_MS, 300) : GRADE_MS}`, 4, p < fens.length - 1, engine);
      if (state.game === game && fens[p] === fen) { game.evals[p] = e; save(); push(); if (result() && missing() < 0 && busy.size === 1) { archive(); tell('checked', checkState()); } }
    } finally { busy.delete(key); }
  }
}
async function fillEvals() {
  if (grading) return;
  grading = true;
  try {
    // A whole game goes to two engines with one thread each, which takes half the time.
    const many = fens.filter((f, p) => state.game.evals[p]?.fen !== f).length > 6;
    if (many && !second) { second = new Stockfish({ Threads: 1, Hash: 64 }); second.dead.catch(() => { second = null; }); }
    judge.options({ Threads: many ? 1 : 2 });
    await Promise.all([fill(judge), ...(many && second ? [fill(second)] : [])]);
  } finally { grading = false; }
}
// ---------- checking past games in the background ----------
// Practise needs games that Stockfish has gone through. This does the newest ones by itself, one
// thread at low priority, and waits whenever the game on the board needs the engine.
const about = new Map(); // file name: { at: when it was written, plays, needs, spots, row, met }
function lookAt(f) {
  let at; try { at = fs.statSync(path.join(ARCHIVE, f)).mtimeMs; } catch { return null; }
  const old = about.get(f); if (old?.at === at) return old;
  const g = readGame(f), plays = !g.free && g.moves.some((m) => m.by === 'you'), needs = plays && !(g.evals.length > g.moves.length && g.evals.every(Boolean));
  let spots = null; // worked out when practice is opened
  // row is the game in the list of past games, met what its bot remembers of it.
  const row = { id: g.id, you: g.you, bot: g.bot, guest: g.guest, free: g.free, played: g.played, moves: Math.ceil(g.moves.length / 2), result: g.result, accuracy: g.accuracy, clock: g.clock && { base: g.clock.base, inc: g.clock.inc }, opening: named(g), own: g.startFen !== START };
  const seen = g.bot && g.bot !== 'coach' && !g.guest && !g.free && ['1-0', '0-1', '1/2-1/2'].includes(g.result?.score) ? { ...met(g), at } : null;
  const news = { f, at, id: g.id, plays, needs, row, met: seen, get spots() { return spots ??= g.evals.some(Boolean) ? spotsIn(readGame(f)) : []; } };
  about.set(f, news); return news;
}
// What the bots remember, from the newest games. The game on the board is not a memory yet.
const recent = () => archived().slice(0, 600).map(lookAt).filter(Boolean);
function memories(except) {
  const all = {}; for (const a of recent()) if (a.met && a.id !== except) (all[a.met.bot] ??= []).push(a.met);
  for (const id in all) all[id] = recall(all[id]);
  return all;
}
let pastFor = ['', null], warm = false; // reading many games takes a moment, so the page does not wait for it
async function remember() {
  const files = archived().slice(0, 600);
  for (let i = 0; i < files.length; i++) { lookAt(files[i]); if (i % 15 === 14) await new Promise((ok) => setTimeout(ok, 5)); }
  warm = true; push();
}
// undefined: not known yet. null: nothing to remember.
const past = ({ id, bot: who, guest, free, idle }) => (!warm ? undefined : guest || free || idle || who === 'coach' ? null : (pastFor[0] === id ? pastFor : (pastFor = [id, memories(id)[who] || null]))[1]);
// The newest games that count for practice. The one still being played does not.
function window2() {
  const out = []; let left = 0;
  for (const f of archived()) {
    if (out.length >= practice.upto) { left++; continue; }
    const a = lookAt(f); if (a?.plays && !(a.id === state.game.id && !result())) out.push(a);
  }
  return { list: out, left };
}
const waiting = () => window2().list.filter((a) => a.needs && a.id !== state.game.id && !failed.has(a.id));
const failed = new Set(); // games that could not be checked, so they are not tried forever
let quiet = null, checking = null;
const checkState = () => ({ checking: checking && { done: checking.done, total: checking.done + waiting().length } });
async function checkGames() {
  if (checking || !waiting().length) return;
  checking = { done: 0 };
  try {
    for (let a; (a = waiting()[0]);) {
      if (!quiet) {
        quiet = new Stockfish({ Threads: 1, Hash: 32 }); quiet.dead.catch(() => { quiet = null; });
        try { os.setPriority(quiet.proc.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* then at normal priority */ }
      }
      try { if (await checkGame(a)) checking.done++; } catch (e) { failed.add(a.id); console.error(e); }
      tell('checked', checkState());
    }
  } finally { checking = null; quiet?.close(); quiet = null; tell('checked', checkState()); }
}
async function checkGame({ f, id, at }) { // true when it was saved
  const game = readGame(f), r = game.result, b = new Chess(game.startFen), all = [b.fen()], moves = game.moves.map((m) => m.uci);
  for (const u of moves) { b.make(b.parse(u)); all.push(b.fen()); }
  const file = path.join(ARCHIVE, f), same = () => { try { return state.game.id !== id && fs.statSync(file).mtimeMs === at; } catch { return false; } };
  for (let p = 0; p < all.length; p++) {
    while (grading || thinking) await new Promise((ok) => setTimeout(ok, 150));
    if (!same()) return false; // opened, changed or deleted in the meantime
    if (game.evals[p]?.fen !== all[p]) game.evals[p] = await evaluate(game.startFen, moves.slice(0, p), `movetime ${Math.min(GRADE_MS, 300)}`, 4, p < moves.length, quiet);
  }
  if (!same()) return false;
  game.evals.length = all.length;
  const sum = r && summarise(game, all, new Grader().all(game, all), r, numberIn(game, all));
  fs.writeFileSync(file, JSON.stringify({ ...game, accuracy: sum ? [sum.you.accuracy, sum.rival.accuracy] : null }));
  return true;
}
// ---------- Stockfish's turn ----------
// In a practice game after a lesson, the coach follows the lesson's lines while the game does.
function lessonMove({ lesson: l, moves }) {
  const list = l ? bookMoves(l.id, l.mode, moves.map((m) => m.san)) : [], m = list.length && board.parse(list[Math.floor(Math.random() * list.length)]);
  return m ? uci(m) : null;
}
let thinking = false;
async function rivalTurn() {
  if (thinking || state.game.free || state.game.idle || result() || side() === state.game.you) return;
  thinking = true;
  const pos = state.pos, { game } = state;
  try {
    // Some moves take a little longer than others, but never much of the clock.
    const c = game.clock, wait = Math.min(PACE_MS * (1 + Math.random() * 1.6), c ? c[side()] / 40 : Infinity);
    const [move] = await Promise.all([lessonMove(game) || chooseMove(rival, game.startFen, played(), bot(game.bot).play), new Promise((r) => setTimeout(r, wait))]);
    if (pos === state.pos) { play(move, 'rival'); thinking = false; changed(true); }
  } catch (e) { console.error(e); } finally { thinking = false; }
  if (pos !== state.pos) rivalTurn(); // a takeback or new game came in between
}

// ---------- live updates ----------
const pages = new Set();
let threatFor = ['', []];
function view() {
  settle();
  const { game } = state, c = game.clock, now = fens.at(-1), r = result(), grades = grader.all(game, fens);
  return {
    pos: state.pos, id: game.id, you: game.you, bot: game.bot, guest: game.guest || null, played: game.played || null, past: past(game), free: !!game.free, idle: !!game.idle, lesson: game.lesson || null, turn: side(), fens,
    moves: game.moves.map(({ san, uci: u, by }) => ({ san, uci: u, by })), grades,
    evals: fens.map((f, i) => { const e = game.evals[i]; return e?.fen === f ? { cp: e.cp, mate: e.mate, won: e.won, chance: winChance(e), depth: e.depth, top: e.lines.slice(0, 3).map((l) => ({ ...l, line: l.line.slice(0, 7) })) } : null; }),
    best: (({ evals: ev }, n) => (ev[n]?.fen === fens[n] && ev[n].lines[0]) || null)(game, fens.length - 1),
    result: r, summary: r ? summarise(game, fens, grades, r, numbered) : null, opening: named(game), names: namesOf(game), check: board.inCheck(),
    clock: c && { base: c.base, inc: c.inc, w: c.w, b: c.b, running: c.at ? side() : null },
    threats: r || (side() !== game.you && !game.free) ? [] : (threatFor[0] === now ? threatFor : (threatFor = [now, threats(now)]))[1],
    legal: !r && !game.idle && (side() === game.you || game.free) ? board.moves().map(uci) : [],
  };
}
function push() { const data = `data: ${JSON.stringify(view())}\n\n`; for (const p of pages) p.write(data); }
function tell(event, data) { for (const p of pages) p.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); }
function changed(moved) {
  if (moved) {
    state.pos++;
    rebuild();
    runClock();
    if (result()) archive();
    fillEvals(); rivalTurn(); checkGames();
  }
  save(); push();
}
// ---------- actions ----------
class Refused extends Error {}
const badPosition = (e) => new Refused(e instanceof Refused ? e.message : whyNotPosition(e));
const need = (ok, why) => { if (!ok) throw new Refused(why); };
function play(text, by) {
  need(!result(), 'The game is over.');
  need(!state.game.idle, 'Start a new game first.');
  need(state.game.free || (side() === state.game.you) === (by === 'you'), 'It is not your turn yet.');
  const m = board.parse(text);
  need(m, `${text} is not legal here.`);
  const c = state.game.clock, s = side();
  settle();
  if (c?.at && c[s] <= 0) { state.game.flag = s; return; } // too late: the time ran out first
  if (c?.at) c[s] += c.inc * 1000;
  state.game.moves.push({ uci: uci(m), san: board.san(m), by });
}
const botOf = (id) => { need(id === 'coach' || BOTS.some((b) => b.id === id), 'No such opponent.'); return id; };
const lessonOf = (l) => { if (!l) return null; need(['learn', 'defend'].includes(l.mode) && course(String(l.id), l.mode), 'No such lesson.'); return { id: String(l.id), mode: l.mode }; };
const timeOf = (t) => { if (!t) return null; const base = Number(t.base), inc = Number(t.inc) || 0; need(base >= 10 && base <= 10800 && inc >= 0 && inc <= 180, 'That time control is not possible.'); return { base, inc }; };
const archived = () => fs.readdirSync(ARCHIVE).filter((f) => f.endsWith('.json')).sort().reverse();
const readGame = (f) => load(JSON.parse(fs.readFileSync(path.join(ARCHIVE, f), 'utf8')));
const NICK = /^[\w-]{2,30}$/;
const idsOf = (ids) => { need(Array.isArray(ids) && ids.length && ids.length <= 5000 && ids.every((id) => /^[\d-]{10,40}$/.test(id)), 'No such games.'); return ids; };
function shift(id, from, fromPgn, to, toPgn) { // moves a game's two files; 1 if it was there
  const a = path.join(from, `${id}.json`), b = path.join(fromPgn, `${id}.pgn`), now = new Date();
  if (fs.existsSync(b)) fs.renameSync(b, path.join(toPgn, `${id}.pgn`));
  if (!fs.existsSync(a)) return 0;
  fs.renameSync(a, path.join(to, `${id}.json`)); if (to === BIN) fs.utimesSync(path.join(to, `${id}.json`), now, now);
  return 1;
}
const KEY = /^[pnbrqkPNBRQK1-8/]{15,71} [wb] [KQkq-]{1,4} [a-h1-8-]{1,2}$/;
const keysOf = (keys) => { need(Array.isArray(keys) && keys.length && keys.length <= 5000 && keys.every((k) => KEY.test(k)), 'No such positions.'); return keys; };
// A position in a saved game, with the moves played on from there.
let lastGame = ['', null];
function spotOf(id, ply, more = []) {
  need(/^[\d-]{10,40}$/.test(id) && fs.existsSync(path.join(ARCHIVE, `${id}.json`)), 'That game is not saved here any more.');
  const file = path.join(ARCHIVE, `${id}.json`), tag = `${id} ${fs.statSync(file).mtimeMs}`;
  if (lastGame[0] !== tag) { const game = readGame(`${id}.json`), b = new Chess(game.startFen), all = [b.fen()]; for (const m of game.moves) { b.make(b.parse(m.uci)); all.push(b.fen()); } lastGame = [tag, { game, all }]; }
  const { game, all } = lastGame[1], a = game.evals[ply];
  need(Number.isInteger(ply) && ply >= 0 && ply < game.moves.length && a?.fen === all[ply] && a.lines.length && game.evals[ply + 1], 'No such position.');
  need(Array.isArray(more) && more.length <= 12, 'No such position.');
  const b = new Chess(all[ply]); let prev = ply ? { fen: all[ply - 1], uci: game.moves[ply - 1].uci } : null;
  for (const u of more) { const m = b.parse(String(u)); need(m, 'That move is not legal here.'); prev = { fen: b.fen(), uci: uci(m) }; b.make(m); }
  return { game, all, a, ply, moves: more, prev, fen: b.fen() };
}
const tryGrade = (game, all, i) => { const from2 = Math.max(0, i - 1); return new Grader().grade({ id: 'spot', you: game.you, startFen: all[from2], moves: game.moves.slice(from2, i + 1), evals: i ? [null, game.evals[i], game.evals[i + 1]] : game.evals.slice(0, 2) }, all.slice(from2, i + 2), i - from2); };
const lines2 = new Map(); // positions looked at while practising
async function lineEval({ game, a, ply, moves, fen }, count = 4) {
  if (!moves.length) return a;
  const key = `${game.id} ${ply} ${moves.join()} ${count}`;
  if (!lines2.has(key)) { if (lines2.size > 300) lines2.clear(); lines2.set(key, await evaluate(game.startFen, [...game.moves.slice(0, ply).map((m) => m.uci), ...moves], `movetime ${GRADE_MS}`, count)); }
  return lines2.get(key);
}
const plyOf = (n) => { need(Number.isInteger(n) && n >= 0 && n < fens.length, 'No such position.'); return n; };

const actions = {
  // On an analysis board a move can start from an earlier position, and replaces what came after it.
  'player/move': ({ move, ply }) => {
    const { game } = state;
    if (game.free && ply !== undefined && plyOf(ply) < fens.length - 1) { need(new Chess(fens[ply]).parse(String(move)), `${move} is not legal here.`); game.moves.length = ply; rebuild(); }
    play(String(move), 'you'); changed(true);
  },
  'player/takeback': () => {
    const { game } = state;
    need(!game.guest, 'A game from another site cannot go on here.');
    need(game.moves.some((m) => m.by === 'you') || game.resigned, 'There is no move of yours to take back.');
    need(!game.flag, 'The time ran out, so this game cannot go on.');
    settle();
    if (game.resigned) game.resigned = false;
    else while (game.moves.pop().by !== 'you');
    changed(true);
  },
  'player/resign': () => { need(!result(), 'The game is over.'); state.game.resigned = true; changed(true); },
  'player/new': ({ you, bot: who, fen, start, time, lesson: wanted }) => {
    const lesson = lessonOf(wanted);
    const from = STARTS.find((x) => x.id === start), custom = from?.fen || fen, opponent = botOf(who ?? state.game.bot ?? 'mabel'), clock = timeOf(time);
    let first = START;
    if (custom) { try { const g = new Chess(String(custom)); need(!g.result(), 'That position is already over.'); first = g.fen(); } catch (e) { throw badPosition(e); } }
    archive();
    const game = state.game = blank(you === 'b' ? 'b' : 'w', opponent, first, clock);
    if (lesson) Object.assign(game, { lesson, bot: 'coach', you: course(lesson.id, lesson.mode).side });
    const g = new Chess(first);
    for (const m of (from?.moves || '').split(' ').filter(Boolean)) { const x = g.parse(m); game.moves.push({ uci: uci(x), san: g.san(x), by: (g.turn ? 'b' : 'w') === game.you ? 'you' : 'rival' }); g.make(x); }
    changed(true);
  },
  // An analysis board: any position, and the player moves for both sides.
  'player/board': ({ fen, you }) => {
    let first; try { first = new Chess(String(fen || START)); } catch (e) { throw badPosition(e); }
    settle(); archive();
    state.game = { ...blank(you === 'w' || you === 'b' ? you : first.turn ? 'b' : 'w', null, first.fen()), free: true };
    changed(true);
  },
  // Deleting moves games to data/deleted, so it can be undone.
  'player/delete': ({ ids }) => {
    const list = idsOf(ids); let gone = 0;
    for (const id of list) {
      if (id === state.game.id) { state.game = { ...blank('w', state.game.bot || 'mabel'), idle: true }; changed(true); }
      gone += shift(id, ARCHIVE, GAMES, BIN, BIN);
    }
    pastFor = ['', null];
    return { gone };
  },
  'player/undelete': ({ ids }) => { const back = idsOf(ids).reduce((n, id) => n + shift(id, BIN, BIN, ARCHIVE, GAMES), 0); pastFor = ['', null]; checkGames(); return { back }; },
  // A link to a game, or a player's latest games, from chess.com or Lichess. Returns PGN.
  'player/fetch': async ({ link, site, user, users }) => {
    const names = (Array.isArray(users) ? users : []).map(String).filter((u) => NICK.test(u)).slice(0, 4), what = link ? understand(link) : { kind: 'player', site, user: String(user) };
    need(what, 'This link does not lead to a game on chess.com or Lichess.');
    try {
      if (what.kind === 'player') { need(NICK.test(what.user) && ['chesscom', 'lichess'].includes(what.site), 'That is not a player name.'); const pgns = await latest(what.site, what.user); need(pgns.length, `${what.user} has no games there yet.`); return { pgns, user: what.user, site: what.site }; }
      if (what.kind === 'study') { const pgn = await lichessStudy(what.id, what.chapter); need(pgn, 'This study is private or does not exist.'); return { pgn }; }
      need(what.kind === 'game', 'This link does not lead to a game on chess.com or Lichess.');
      if (what.site === 'lichess') { const pgn = await lichessGame(what.id); need(pgn, 'There is no such game on Lichess.'); return { pgn }; }
      if (!names.length) return { ask: true };
      const hit = await chesscomGame(what.id, names); return hit || { ask: true, missed: names[0] };
    } catch (e) { if (e instanceof SiteError) throw new Refused(e.message); throw e; }
  },
  'player/games': () => ({
    games: recent().map((a) => a.row), past: memories(),
  }),
  // Positions from the player's own games where they went wrong, newest first.
  'player/practice': () => {
    const { list, left } = window2(), seen = new Set(), todo = [], done = [];
    for (const x of list.flatMap((g) => g.spots)) {
      if (seen.has(x.key)) continue; // the same position in two games counts once
      seen.add(x.key); if (practice.hidden[x.key]) continue;
      if (practice.done[x.key]) done.push({ ...x, solved: practice.done[x.key] }); else todo.push(x);
    }
    done.sort((p, q) => q.solved.at - p.solved.at);
    return { todo, done, games: list.length, left, ...checkState() };
  },
  'player/older': () => { practice.upto += ROUNDS; keepPractice(); checkGames(); },
  // Removing positions from practice does not touch the games.
  'player/drop': ({ keys }) => { for (const k of keysOf(keys)) practice.hidden[k] = Date.now(); keepPractice(); },
  'player/restore': ({ keys }) => { for (const k of keysOf(keys)) delete practice.hidden[k]; keepPractice(); },
  // One position to practise: how it came about, clues and what happened in the game.
  'player/spot': ({ id, ply }) => {
    const { game, all, a } = spotOf(id, ply), g = tryGrade(game, all, ply);
    return { fen: all[ply], before: ply ? { fen: all[ply - 1], uci: game.moves[ply - 1].uci } : null, you: game.you, played: { san: game.moves[ply].san, uci: game.moves[ply].uci, cls: g.cls, text: g.text }, clues: clues(all[ply], a, game.you === 'w' ? 0 : 1), best: g.best, tip: g.tip };
  },
  // A move tried there, or further down the line when moves were already played on.
  'player/try': async ({ id, ply, moves, move }) => {
    const x = spotOf(id, ply, moves), g = new Chess(x.fen), m = g.parse(String(move));
    need(m, 'That move is not legal here.');
    const a = await lineEval(x), b = await lineEval(spotOf(id, ply, [...x.moves, uci(m)]), 1);
    return tryOut({ fen: x.fen, prev: x.prev, move: uci(m), you: x.game.you, a, b });
  },
  // The best answer to it, and whether the line is worth playing on.
  'player/answer': async ({ id, ply, moves }) => {
    const x = spotOf(id, ply, moves), b = await lineEval(x, 1); if (!b.lines.length) return { on: false };
    const y = spotOf(id, ply, [...x.moves, b.lines[0].uci]), c = await lineEval(y);
    return { on: playOn(y.fen, c, b.lines[0].uci), uci: b.lines[0].uci, san: b.lines[0].line[0], ...(c.lines.length && { best: { uci: c.lines[0].uci, san: c.lines[0].line[0] }, clues: clues(y.fen, c, x.game.you === 'w' ? 0 : 1) }) };
  },
  'player/solved': ({ id, ply, tries, helped }) => {
    const { all } = spotOf(id, ply); practice.done[positionKey(all[ply])] = { at: Date.now(), tries: Math.max(1, Math.min(99, Number(tries) || 1)), helped: !!helped }; keepPractice();
  },
  'player/open': ({ id }) => {
    need(/^[\d-]+$/.test(id) && fs.existsSync(path.join(ARCHIVE, `${id}.json`)), 'That game is not saved here.');
    if (id === state.game.id) return;
    settle(); archive();
    const { result: _, accuracy: __, ...game } = readGame(`${id}.json`);
    state.game = game;
    changed(true);
  },
  // Games from other sites, as PGN. me is the player's name there, or w or b.
  'player/import': ({ pgn, me }) => {
    const games = readPgn(String(pgn)), good = games.filter((g) => !g.error), clean = (x) => String(x).replace(/[<>&"'`]/g, '').trim().slice(0, 40), nameOf = (x) => clean(x).replace(/^\?+$/, '');
    need(games.length, 'There is no game in this text.');
    need(good.length, `This game could not be read: ${games[0].error}.`);
    need(good.length <= 2000, 'That is too many games at once. Import at most 2000.');
    const line = (g) => `${g.startFen} ${g.moves.map((m) => m.uci).join()}`, have = new Map(), keep = (g) => { const k = line(g); if (have.has(k)) have.get(k).push(g); else have.set(k, [g]); }, ids = [], same = [];
    for (const g of archived().map(readGame)) if (g.guest) keep(g);
    // Games saved by older versions know the opponent's name only.
    const told = (g) => ({ ...(g.source || { [g.you === 'w' ? 'b' : 'w']: g.guest.name === 'Opponent' ? '' : g.guest.name, played: g.played }), score: g.ended.score });
    let known = 0, other = 0, turned = 0, at = Date.now() - good.length;
    good.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    for (const g of good) {
      const you = me === 'w' || me === 'b' ? me : g.white === me ? 'w' : g.black === me ? 'b' : null;
      if (!you) { other++; continue; }
      const white = you === 'w', played = /^\d{4}(\.\d\d){0,2}/.exec(g.date)?.[0].replace(/\./g, '-') || null;
      const game = { ...blank(you, null, g.startFen), id: new Date(at++).toISOString().slice(0, 23).replace(/[T:.]/g, '-'), guest: { name: clean(white ? g.black : g.white) || 'Opponent', rating: white ? g.blackElo : g.whiteElo }, played,
        moves: g.moves.map((m) => ({ uci: m.uci, san: m.san, by: m.white === white ? 'you' : 'rival' })), ended: { score: g.score, reason: g.reason },
        source: { w: nameOf(g.white), b: nameOf(g.black), played, time: g.time, link: g.link } };
      const write = (x) => fs.writeFileSync(path.join(ARCHIVE, `${x.id}.json`), JSON.stringify(x)), old = have.get(line(game))?.find((x) => sameGame(told(x), told(game)));
      if (!old) { keep(game); ids.push(game.id); write({ ...game, result: game.ended, accuracy: null }); continue; }
      known++; same.push(old.id);
      // The same game is not kept twice. Asked for from the other side, or with a result this time, the saved one changes.
      const turn = old.you !== you, ended = old.ended.score === '*' ? game.ended : old.ended; if (!turn && ended === old.ended) continue;
      if (turn) { turned++; Object.assign(old, { you, guest: game.guest, source: game.source, moves: game.moves, accuracy: old.accuracy && [...old.accuracy].reverse() }); }
      Object.assign(old, { ended, result: ended }); write(old);
      if (state.game.id === old.id) { const { result: _, accuracy: __, ...now } = old; state.game = now; changed(true); }
    }
    checkGames();
    return { ids, same: same.slice(0, 5), known, turned, other, bad: games.length - good.length };
  },
  // Only what changed is sent, so two open pages do not undo each other's choices.
  'player/settings': (input) => {
    const news = {};
    for (const k in choices) for (const [name, value] of Object.entries(input[k] || {})) {
      need(/^[\w -]{1,40}$/.test(name) && !['__proto__', 'constructor', 'prototype'].includes(name) && JSON.stringify(value ?? null).length < 2000, 'That setting cannot be saved.');
      choices[k][name] = value; (news[k] ??= {})[name] = value;
    }
    fs.writeFileSync(CHOICES + '.tmp', JSON.stringify(choices)); fs.renameSync(CHOICES + '.tmp', CHOICES);
    tell('settings', news);
  },
  // Practice on an earlier position: the legal moves, then a verdict on the one tried.
  'player/position': ({ ply }) => ({ legal: new Chess(fens[plyOf(ply)]).moves().map(uci) }),
  'player/attempt': async ({ ply, move }) => {
    const { game } = state, fen = fens[plyOf(ply)], g = new Chess(fen), m = g.parse(String(move)), a = game.evals[ply];
    need(m, 'That move is not legal here.');
    need(a?.fen === fen, 'Still checking this position. Try again in a moment.');
    const san = g.san(m), sign = g.turn ? -1 : 1, b = await evaluate(game.startFen, [...played(ply), uci(m)], `movetime ${GRADE_MS}`, 1);
    const loss = a.lines[0].uci === uci(m) ? 0 : Math.max(0, (winChance(a) - winChance(b)) * sign);
    const gone = a.lines[0].uci !== uci(m) && missedMate(a, b, !g.turn);
    return { san, best: a.lines[0].uci === uci(m) || b.won !== undefined, ok: loss < 5 && !gone, cls: gone ? 'miss' : rate(loss), reply: b.lines[0]?.line[0] };
  },
};

// ---------- http ----------
function json(res, code, body) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}
async function body(req, most) {
  let s = '';
  req.setEncoding('utf8');
  for await (const c of req) { s += c; if (s.length > most) throw new Refused('Too long.'); }
  try { return (s && JSON.parse(s)) || {}; } catch { throw new Refused('Bad JSON.'); }
}
const JS = 'text/javascript', PAGES = { '/': ['public/index.html', 'text/html'], '/style.css': ['public/style.css', 'text/css'] };
for (const f of fs.readdirSync(path.join(ROOT, 'public'))) if (f.endsWith('.js')) PAGES[`/${f}`] = [`public/${f}`, JS];
for (const f of ['bots', 'chess', 'commentary', 'lessons', 'lessons-black', 'lessons-find', 'lessons-more', 'lessons-rare', 'lessons-white', 'lessons-words', 'opening-lines', 'pgn', 'reasons', 'sight', 'sites']) PAGES[`/${f}.js`] = [`${f}.js`, JS]; // shared with the server
const server = http.createServer(async (req, res) => {
  try {
    // Only this computer, and only our own page: other sites cannot drive the board.
    if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) return json(res, 403, { error: 'Wrong host.' });
    const url = req.url.split('?')[0];
    if (req.method === 'GET' && Object.hasOwn(PAGES, url)) {
      res.writeHead(200, { 'content-type': PAGES[url][1] + '; charset=utf-8', 'cache-control': 'no-store' });
      const file = fs.readFileSync(path.join(ROOT, PAGES[url][0]));
      return res.end(url === '/' ? String(file).replace('{"saved":0}', () => JSON.stringify(choices).replace(/</g, '\\u003c')) : file);
    }
    if (req.method === 'GET' && url === '/api/events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
      pages.add(res);
      if (pages.size === 1) runClock();
      res.write(`data: ${JSON.stringify(view())}\n\n`);
      return res.on('close', () => { settle(); pages.delete(res); if (!pages.size && state.game.clock) { state.game.clock.at = null; save(); } });
    }
    if (req.method !== 'POST' || !url.startsWith('/api/')) return json(res, 404, { error: 'Not found.' });
    if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'Send JSON.' });
    const name = url.slice(5), input = await body(req, name === 'player/import' ? 12e6 : ['player/drop', 'player/restore'].includes(name) ? 1e6 : 50000);
    if (!Object.hasOwn(actions, name)) return json(res, 404, { error: 'Not found.' });
    json(res, 200, { done: true, ...(await actions[name](input)) });
  } catch (e) {
    if (!(e instanceof Refused)) console.error(e);
    if (!res.headersSent) json(res, e instanceof Refused ? 400 : 500, { error: String(e.message || e) });
  }
});
setInterval(push, 30000).unref();
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Chess board: http://localhost:${PORT}`);
  if (process.argv.includes('--open')) openPage();
  fillEvals(); rivalTurn(); checkGames(); remember();
});
function openPage() { spawn('cmd', ['/c', 'start', '', `http://localhost:${PORT}`], { windowsHide: true }).on('error', () => {}); }
server.on('error', (e) => { // most likely the board is already running: just show it
  if (e.code === 'EADDRINUSE' && process.argv.includes('--open')) openPage(); else console.error(e.message);
  setTimeout(() => process.exit(1), 500);
});
