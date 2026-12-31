// Talks to the Stockfish program over UCI. One search at a time per instance; calls queue up.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess, START, isCapture, to, uci } from './chess.js';
import { hanging } from './sight.js';
import { leadOf, liking, remembered, temper } from './style.js';

const HOME = path.join(path.dirname(fileURLToPath(import.meta.url)), 'vendor', 'stockfish');
const GET = 'Get it from https://stockfishchess.org/download/ and unpack it in';
// The program: the one STOCKFISH names, the one in vendor/stockfish, or one installed on this computer.
export function findStockfish() {
  const own = process.env.STOCKFISH;
  if (own) { if (/[\\/]/.test(own) && !fs.existsSync(own)) throw new Error(`Stockfish is missing. The variable STOCKFISH points to ${own}, and there is no such file.`); return own; }
  const files = fs.existsSync(HOME) ? fs.readdirSync(HOME, { recursive: true, withFileTypes: true }) : [];
  const exe = files.find((f) => f.isFile() && /^stockfish.*\.exe$/i.test(f.name)) || files.find((f) => f.isFile() && /^stockfish[^.]*$/i.test(f.name));
  if (!exe) {
    const installed = [...(process.env.PATH || '').split(path.delimiter), '/usr/games'].flatMap((d) => (d ? [path.join(d, 'stockfish'), path.join(d, 'stockfish.exe')] : [])).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
    if (installed) return installed;
    throw new Error(`Stockfish is missing. ${GET} ${HOME}`);
  }
  return path.join(exe.parentPath, exe.name);
}

export class Stockfish {
  constructor(options = {}) {
    this.proc = spawn(findStockfish(), [], { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    this.queue = Promise.resolve();
    this.set = {};
    let rest = '';
    this.proc.stdout.setEncoding('utf8').on('data', (d) => {
      const lines = (rest + d).split(/\r?\n/);
      rest = lines.pop();
      for (const l of lines) this.onLine?.(l);
    });
    this.dead = new Promise((_, fail) => {
      this.proc.on('error', (e) => fail(new Error(`Stockfish could not start: ${e.message}`)));
      this.proc.on('exit', (code) => fail(new Error(`Stockfish stopped (code ${code})`)));
    });
    this.dead.catch(() => {});
    this.send('uci');
    this.options(options);
  }
  send(s) { this.proc.stdin.write(s + '\n'); }
  options(o) {
    for (const [k, v] of Object.entries(o)) if (this.set[k] !== v) { this.set[k] = v; this.send(`setoption name ${k} value ${v}`); }
  }
  stop() { this.send('stop'); }
  close() { this.proc.kill(); }

  // Resolves to { best, depth, lines: [{ cp | mate, pv: [uci] }] }, scores for the side to move.
  go(fen, moves, limits, options = {}) {
    const run = () => Promise.race([this.dead, new Promise((done) => {
      const lines = [];
      let depth = 0;
      this.options(options);
      this.onLine = (l) => {
        if (l.startsWith('bestmove')) { this.onLine = null; return done({ best: l.split(' ')[1], depth, lines: lines.filter(Boolean) }); }
        const m = /^info depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) (?!lowerbound|upperbound).*? pv (.+)/.exec(l);
        if (m) { lines[m[2] - 1] = { [m[3]]: Number(m[4]), pv: m[5].trim().split(' ') }; if (m[2] === '1') depth = Number(m[1]); }
      };
      this.send(`position fen ${fen}${moves.length ? ' moves ' + moves.join(' ') : ''}`);
      this.send('go ' + limits);
    })]);
    const job = this.queue.then(run);
    this.queue = job.catch(() => {});
    return job;
  }
}

// A move for an opponent from bots.js. Stockfish's own rating limit starts at 1320 and is measured
// against other engines, so it plays much stronger than a person with that rating. These opponents
// err like people do instead: mostly they look only two moves deep and overlook what comes after,
// and with the chance `stray` they play something loose. That is rarer when a piece can simply be
// taken: beginners see that four times out of five (tools/human.json). What they know by heart and what they like
// (style.js) decides between moves that look about as good to them.
const LOOSE = { depth: 6, spread: 300, max: 800 }, GLANCE = { depth: 2, spread: 30, max: 90 };
export async function chooseMove(sf, fen, moves, play, random = Math.random) {
  const g = new Chess(fen), sans = [], known = play.lines && fen === START && moves.length < 24; let last = 0, us = moves.length % 2 ? g.turn ^ 1 : g.turn, before = 0;
  moves.forEach((u, i) => { last = g.parse(u); if (known) sans.push(g.san(last)); if (i === moves.length - 1) before = leadOf(g, us); g.make(last); });
  const heart = known && g.parse(remembered(us ? play.lines.b : play.lines.w, sans, random) || '-');
  if (heart) return uci(heart);
  if (play.stray === undefined) return (await sf.go(fen, moves, 'movetime 250', { MultiPV: 1, UCI_LimitStrength: !!play.elo, ...(play.elo && { UCI_Elo: play.elo }) })).best;
  const men = g.fen().split(' ')[0].replace(/[^a-z]/gi, ''), few = men.length <= 7, late = play.late && men.length <= 14 && !/q/i.test(men); // with few pieces left people calculate further
  const sees = hanging(g).some((h) => h.gain >= 2) ? .5 : 1, { stray, style } = temper(play, leadOf(g, us), moves.length ? before : 0);
  const how = random() < sees * (late ? Math.min(stray, play.late.stray ?? 1) : stray) ? LOOSE : { ...GLANCE, depth: Math.max(few ? 7 : 0, late ? play.late.look : 0, play.look || GLANCE.depth) };
  const { best, lines } = await sf.go(fen, moves, `depth ${how.depth} movetime 400`, { MultiPV: 21, UCI_LimitStrength: false });
  const value = (x) => (x.mate !== undefined ? Math.sign(x.mate) * (3000 - Math.abs(x.mate)) : x.cp);
  if (!lines.length) return best;
  const top = value(lines[0]), likes = { style, sense: play.sense, plan: play.plan?.[us ? 'b' : 'w'], last: last && isCapture(last) ? to(last) : -1 };
  const pool = lines.map((x) => ({ uci: x.pv[0], loss: top - value(x) })).filter((x) => x.loss <= how.max);
  const weights = pool.map((x) => Math.exp((liking(g, g.parse(x.uci), likes) * (how === LOOSE ? 1 : .2) - x.loss) / how.spread));
  let r = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) if ((r -= weights[i]) <= 0) return pool[i].uci;
  return best;
}
