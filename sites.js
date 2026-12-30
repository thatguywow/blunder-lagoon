// Fetches games from chess.com and Lichess when the player asks for them, through the public
// interfaces both sites offer for this. Everything else in the app works without the internet.
import { Chess } from './chess.js';

export class SiteError extends Error {}
const HOSTS = ['api.chess.com', 'lichess.org'];
async function get(url, accept) {
  if (!HOSTS.includes(new URL(url).host)) throw new SiteError('Unknown site.');
  let r;
  try { r = await fetch(url, { headers: { accept, 'user-agent': 'pgn-reader/1.0' }, signal: AbortSignal.timeout(20000) }); }
  catch { throw new SiteError('The site did not answer. Check your internet connection and try again.'); }
  if (r.status === 404) return null;
  if (r.status === 429) throw new SiteError('The site asks for a short pause. Try again in a minute.');
  if (!r.ok) throw new SiteError('The site could not send this right now. Try again later.');
  return r;
}
const text = async (url) => (await get(url, 'application/x-chess-pgn'))?.text() ?? null;
const json = async (url) => (await get(url, 'application/json'))?.json() ?? null;

// What the player pasted: { kind: 'fen', fen }, { kind: 'game' | 'study' | 'player', site, ... }, { kind: 'pgn' } or null.
export function understand(input) {
  const s = String(input).trim();
  if (!s) return null;
  const fen = asFen(s); if (fen) return { kind: 'fen', fen };
  const link = /^(?:https?:\/\/)?(?:www\.)?(lichess\.org|chess\.com)\/(\S*)$/i.exec(s);
  if (link) {
    const site = link[1].toLowerCase() === 'lichess.org' ? 'lichess' : 'chesscom';
    let rest = link[2]; try { rest = decodeURIComponent(rest); } catch { /* as it is */ }
    const inside = /[?&]fen=([^&#]+)/.exec(rest)?.[1] || (site === 'lichess' && /^(?:analysis|editor)\/(?:standard\/|fromPosition\/)?(.+)$/.exec(rest)?.[1]);
    if (inside) { const f = asFen(inside.replace(/[_+]/g, ' ').replace(/[?#].*$/, '')); return f ? { kind: 'fen', fen: f } : null; }
    const path = rest.replace(/[?#].*$/, '').replace(/\/+$/, '');
    let m;
    if (site === 'lichess') {
      if ((m = /^@\/([\w-]{2,30})/.exec(path))) return { kind: 'player', site, user: m[1] };
      if ((m = /^study\/(\w{8})(?:\/(\w{8}))?$/.exec(path))) return { kind: 'study', site, id: m[1], chapter: m[2] || null };
      if ((m = /^(?:embed\/)?(?:game\/)?(?:export\/)?(\w{8})(?:\w{4})?(?:\/(?:white|black))?$/.exec(path)) && !/^(training|analysis|practice|learn|streamer|patron)$/.test(m[1])) return { kind: 'game', site, id: m[1] };
      return null;
    }
    if ((m = /^member\/([\w-]{2,30})/.exec(path))) return { kind: 'player', site, user: m[1] };
    if ((m = /^(?:analysis\/)?(?:live\/|daily\/)?game\/(?:(?:live|daily)\/)?([\da-f][\da-f-]{4,40})(?:\/\w+)?$/i.exec(path))) return { kind: 'game', site, id: m[1].toLowerCase(), daily: /daily/.test(path) };
    return null;
  }
  if (/^@?[a-z\d][\w-]{1,29}$/i.test(s) && !/^(\d+|[a-h][1-8]|O-O(-O)?|[KQRBN][a-h]?x?[a-h][1-8])$/.test(s)) return { kind: 'player', site: null, user: s.replace(/^@/, '') };
  return /\d\s*\.|\[\s*\w+\s+"|^[a-h][1-8]\b|^[KQRBN][a-h]/m.test(s) ? { kind: 'pgn' } : null;
}
function asFen(s) {
  const m = /^([pnbrqkPNBRQK1-8]{1,8}(?:\/[pnbrqkPNBRQK1-8]{1,8}){7})(?:\s+([wb])(?:\s+(\S+))?(?:\s+(\S+))?(?:\s+(\d+))?(?:\s+(\d+))?)?\s*$/.exec(s);
  if (!m) return null;
  try { return new Chess([m[1], m[2] || 'w', /^(-|[KQkq]{1,4})$/.test(m[3] || '') ? m[3] : '-', /^[a-h][36]$/.test(m[4] || '') ? m[4] : '-', m[5] || 0, m[6] || 1].join(' ')).fen(); } catch { return null; }
}

const months = new Map(); // finished months never change, so each is asked for once
async function month(url) {
  if (months.has(url)) return months.get(url);
  const list = (await json(url))?.games || [], now = new Date().toISOString().slice(0, 7).replace('-', '/');
  if (!url.endsWith(now)) { if (months.size > 60) months.clear(); months.set(url, list); }
  return list;
}
const normal = (g) => g.rules === 'chess' && g.pgn;
const archives = async (user) => (await json(`https://api.chess.com/pub/player/${encodeURIComponent(user.toLowerCase())}/games/archives`))?.archives?.reverse() || null;

export async function lichessGame(id) { return text(`https://lichess.org/game/export/${id}?clocks=false&evals=false&literate=false`); }
export async function lichessStudy(id, chapter) { return text(`https://lichess.org/api/study/${id}${chapter ? '/' + chapter : ''}.pgn?comments=false&variations=false&clocks=false`); }

// chess.com offers games by player and month only, so a game link needs one of its players.
export async function chesscomGame(id, users) {
  let known = false;
  for (const user of users) {
    const list = await archives(user); if (!list) continue; known = true;
    const n = /^\d+$/.test(id) ? BigInt(id) : null;
    for (const url of list.slice(0, 36)) {
      const games = await month(url), hit = games.find((g) => g.url?.toLowerCase().endsWith('/' + id) || g.uuid === id || g.pgn?.toLowerCase().includes('/' + id + '"'));
      if (hit) { if (!normal(hit)) throw new SiteError('This game is not normal chess, so it cannot be opened here.'); return { pgn: hit.pgn, user }; }
      const first = n !== null && games.map((g) => /\/live\/(\d+)$/.exec(g.url || '')?.[1]).find(Boolean); // numbers only grow, so older months cannot have it
      if (first && BigInt(first) < n) break;
    }
  }
  if (users.length && !known) throw new SiteError(`There is no chess.com player called ${users[0]}.`);
  return null;
}
// The newest games of a player, as PGN texts, newest first.
export async function latest(site, user, count = 20) {
  if (site === 'lichess') {
    const t = await text(`https://lichess.org/api/games/user/${encodeURIComponent(user)}?max=${count}&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence&clocks=false&evals=false`);
    if (t === null) throw new SiteError(`There is no Lichess player called ${user}.`);
    return t.split(/\n\n\n+/).map((x) => x.trim()).filter(Boolean);
  }
  const list = await archives(user); if (!list) throw new SiteError(`There is no chess.com player called ${user}.`);
  const out = [];
  for (const url of list.slice(0, 6)) { out.push(...(await month(url)).filter(normal).reverse().map((g) => g.pgn)); if (out.length >= count) break; }
  return out.slice(0, count);
}
