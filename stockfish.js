// Talks to the Stockfish program over UCI. One search at a time per instance; calls queue up.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from './chess.js';

const HOME = path.join(path.dirname(fileURLToPath(import.meta.url)), 'vendor', 'stockfish');
export function findStockfish() {
  if (process.env.STOCKFISH) return process.env.STOCKFISH;
  const files = fs.existsSync(HOME) ? fs.readdirSync(HOME, { recursive: true, withFileTypes: true }) : [];
  const exe = files.find((f) => f.isFile() && /^stockfish.*\.exe$/i.test(f.name)) || files.find((f) => f.isFile() && /^stockfish[^.]*$/i.test(f.name));
  if (!exe) throw new Error(`Stockfish is missing. Get it from https://stockfishchess.org/download/ and unpack it in ${HOME}`);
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
      this.proc.on('error', fail);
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
// and with the chance `stray` they play something loose.
const LOOSE = { depth: 6, spread: 300, max: 800 }, GLANCE = { depth: 2, spread: 30, max: 90 };
export async function chooseMove(sf, fen, moves, play, random = Math.random) {
  if (play.stray === undefined) return (await sf.go(fen, moves, 'movetime 250', { MultiPV: 1, UCI_LimitStrength: !!play.elo, ...(play.elo && { UCI_Elo: play.elo }) })).best;
  const g = new Chess(fen); for (const m of moves) g.make(g.parse(m));
  const few = g.fen().split(' ')[0].replace(/[^a-z]/gi, '').length <= 7; // with few pieces left people calculate further
  const how = random() < play.stray ? LOOSE : { ...GLANCE, depth: Math.max(few ? 7 : 0, play.look || GLANCE.depth) };
  const { best, lines } = await sf.go(fen, moves, `depth ${how.depth} movetime 400`, { MultiPV: 21, UCI_LimitStrength: false });
  const value = (x) => (x.mate !== undefined ? Math.sign(x.mate) * (3000 - Math.abs(x.mate)) : x.cp);
  if (!lines.length) return best;
  const top = value(lines[0]), s = play.style || {};
  const taste = (u) => { // how much this opponent likes the look of a move
    const san = g.san(g.parse(u));
    return ((s.capture && san.includes('x') ? s.capture : 0) + (s.check && san.includes('+') ? s.check : 0)
      + ({ Q: s.queen, N: s.knight }[san[0]] || (/^[a-h]/.test(san) && s.pawn) || 0)) * (how === LOOSE ? 1 : .2);
  };
  const pool = lines.map((x) => ({ uci: x.pv[0], loss: top - value(x) })).filter((x) => x.loss <= how.max);
  const weights = pool.map((x) => Math.exp((taste(x.uci) - x.loss) / how.spread));
  let r = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) if ((r -= weights[i]) <= 0) return pool[i].uci;
  return best;
}
