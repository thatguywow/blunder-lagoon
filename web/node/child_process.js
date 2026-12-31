// Makes Stockfish look like the program that stockfish.js talks to. The page starts the engines,
// because not every browser lets a worker start another one, and passes the messages on (start.js).
const MEMORY = 16, engines = new Map(); // MB for each engine, so phones can take it
let count = 0;

export function heard({ engine, line, broke }) { engines.get(engine)?.(broke === undefined ? 'data' : 'error', broke === undefined ? `${line}\n` : new Error(`Stockfish could not start. ${broke}`)); }

export function spawn() {
  const id = ++count, on = {}, fire = (name, x) => { for (const f of on[name] || []) f(x); }, add = (name, f) => { (on[name] ??= []).push(f); };
  engines.set(id, fire); postMessage({ engine: id, start: true });
  const stdout = { setEncoding: () => stdout, on: (name, f) => { add(name, f); return stdout; } };
  return {
    stdout, on: add,
    stdin: { on() {}, write(text) { for (const l of text.split('\n')) if (l && !l.startsWith('setoption name Threads')) postMessage({ engine: id, line: l.replace(/^(setoption name Hash value) (\d+)/, (_, a, n) => `${a} ${Math.min(n, MEMORY)}`) }); } },
    kill() { postMessage({ engine: id, stop: true }); engines.delete(id); fire('close', null); },
  };
}
