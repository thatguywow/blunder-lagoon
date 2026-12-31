// Reads games from PGN text: one or many, with comments, clock times, side lines and glyphs, as
// chess.com, Lichess and other programs write them. Used by the page (preview) and the server.
import { Chess, START, uci } from './chess.js';

const RESULTS = ['1-0', '0-1', '1/2-1/2', '*'];
function* tokens(text) { // tags as [name, value], moves and results as strings; the rest is skipped
  let i = 0, depth = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '{') { const e = text.indexOf('}', i); i = e < 0 ? text.length : e + 1; continue; }
    if (c === ';' || (c === '%' && (!i || text[i - 1] === '\n'))) { const e = text.indexOf('\n', i); i = e < 0 ? text.length : e; continue; }
    if (c === '(') { depth++; i++; continue; }
    if (c === ')') { depth = Math.max(0, depth - 1); i++; continue; }
    if (c === '[' && !depth) {
      const m = /^\[\s*(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]/.exec(text.slice(i, i + 2000));
      if (m) { yield [m[1], m[2].replace(/\\(.)/g, '$1')]; i += m[0].length; } else i++;
      continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    const word = /^[^\s{}()[\];]+/.exec(text.slice(i, i + 60))?.[0];
    if (!word) { i++; continue; }
    i += word.length;
    if (depth || word[0] === '$') continue;
    if (RESULTS.includes(word.replace(/½/g, '1/2'))) { yield word.replace(/½/g, '1/2'); continue; }
    const move = word.replace(/^\d+\.*/, '').replace(/^\.+/, '');
    if (move && !/^(e\.p\.|[!?]+)$/.test(move)) yield move;
  }
}
// Some programs name the starting square also when it is not needed.
function find(g, san) {
  const m = g.parse(san); if (m) return m;
  const x = /^([KQRBN]?)([a-h]?)([1-8]?)x?([a-h][1-8])(?:=?([QRBN]))?[+#!?]*$/.exec(san); if (!x) return 0;
  const hits = g.moves().filter((k) => { const u = uci(k), s = g.san(k); return u.slice(2, 4) === x[4] && (/^[KQRBN]/.exec(s)?.[0] || '') === x[1] && !s.startsWith('O') && (!x[2] || u[0] === x[2]) && (!x[3] || u[1] === x[3]) && (u[4] || '').toUpperCase() === (x[5] || ''); });
  return hits.length === 1 ? hits[0] : 0;
}
function reason(tags, score) {
  const t = (tags.Termination || '').toLowerCase();
  return /checkmate/.test(t) ? 'checkmate' : /resign/.test(t) ? 'resignation' : /insufficient/.test(t) ? 'insufficient material' : /time|forfeit/.test(t) && !/^time control$/.test(t) ? 'time' : /abandon/.test(t) ? 'abandonment' : /agree/.test(t) ? 'agreement' : score === '*' ? 'unfinished' : '';
}
export function readPgn(text) {
  const games = []; let cur = null;
  const close = () => { if (cur && (cur.words.length || cur.score)) games.push(finish(cur)); cur = null; };
  for (const t of tokens(String(text).replace(/^\uFEFF/, ''))) {
    if (Array.isArray(t)) { if (cur && (cur.words.length || cur.score)) close(); (cur ??= { tags: {}, words: [] }).tags[t[0]] = t[1]; continue; }
    cur ??= { tags: {}, words: [] };
    if (RESULTS.includes(t)) { cur.score = t; close(); } else cur.words.push(t);
  }
  close();
  return games;
}
function finish({ tags, words, score }) {
  const out = { white: tags.White || '', black: tags.Black || '', whiteElo: Number(tags.WhiteElo) || null, blackElo: Number(tags.BlackElo) || null, date: (tags.UTCDate || tags.Date || '').replace(/\?/g, ''), time: tags.UTCTime || tags.StartTime || '', link: [tags.Link, tags.Site].map((x) => /^https?:\/\/([^?#]+\/\w{6,})\/?(?:[?#].*)?$/.exec(x || '')?.[1]).find(Boolean) || '', startFen: START, moves: [] };
  out.score = RESULTS.includes(tags.Result) && tags.Result !== '*' ? tags.Result : score || '*'; out.reason = reason(tags, out.score);
  if (/960|house|atomic|antichess|horde|racing|hill|check/i.test(tags.Variant || '')) return { ...out, error: `${tags.Variant} is not supported, only normal chess` };
  let g;
  try { g = new Chess(tags.FEN || START); out.startFen = g.fen(); } catch { return { ...out, error: 'the starting position is not valid' }; }
  for (const w of words) {
    const m = find(g, w);
    if (!m) return { ...out, error: `move ${g.full}${g.turn ? ' for Black' : ''}, “${w.slice(0, 12)}”, is not possible` };
    out.moves.push({ uci: uci(m), san: g.san(m), white: !g.turn }); g.make(m);
    if (out.moves.length > 700) return { ...out, error: 'the game is too long' };
  }
  if (!out.moves.length) out.error = 'it has no moves';
  // The board knows better than the text when the last move ended the game. A draw by repetition has to be claimed, so that is left open.
  const end = g.result();
  if (end && (!g.moves().length || (out.score === '*' && end.reason === 'not enough material'))) Object.assign(out, end);
  return out;
}
// Whether two PGNs with the same moves tell of the same game. What only one of them says cannot set them
// apart. Short games and traps are played again and again, so the moves alone do not make it the same game.
export function sameGame(a, b) {
  const differ = (k) => !!a[k] && !!b[k] && a[k] !== b[k];
  if (a.link && b.link) return a.link === b.link;
  if (differ('w') || differ('b') || differ('time')) return false;
  if (differ('played') && !a.played.startsWith(b.played) && !b.played.startsWith(a.played)) return false; // some know only the year
  return a.score === '*' || b.score === '*' || !differ('score');
}
