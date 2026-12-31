// The analysis page: games and positions from elsewhere.
import { Chess, whyNotPosition } from './chess.js';
import { ICON } from './icons.js';
import { readPgn } from './pgn.js';
import { understand } from './sites.js';
import { $, day, el, movesOf, waitFor } from './basics.js';
import { keep, prefs } from './settings.js';
import { S, set } from './state.js';
import { call, toast } from './actions.js';
import { FILL, openGame, wonBy } from './menus.js';
import { draw } from './screens.js';

export const picked = new Set();
export async function dropGames(ids, row) {
  if (ids.length > 1 && !await sure(`Delete ${ids.length} games?`, 'You can undo this right after.')) return;
  row?.classList.add('gone'); const r = await call('delete', { ids }); if (!r) return FILL.games();
  set({ picking: false }); picked.clear(); await FILL.games();
  toast(ids.length === 1 ? 'Game deleted.' : `${r.gone} games deleted.`, false, async () => { await call('undelete', { ids }); FILL.games(); });
}
export const sure = (head, words, keepIt = 'Keep them') => new Promise((done) => { const d = $('sureDlg'); d.querySelector('h2').textContent = head; d.querySelector('p').textContent = words; d.querySelector('[data-close]').textContent = keepIt; d.returnValue = ''; d.onclose = () => done(d.returnValue === 'yes'); d.showModal(); });
$('sureYes').onclick = () => $('sureDlg').close('yes');

const SITE = { chesscom: 'Chess.com', lichess: 'Lichess' };
let found = [], me = null, what = null, working = false;
const input = $('pgnText'), say2 = (text, bad) => { $('importInfo').textContent = text || ''; $('importInfo').classList.toggle('bad', !!bad); };
export function drawAccounts() { // players looked up before
  $('accounts').replaceChildren(...(prefs.accounts || []).map((a) => { const b = el('<button class="chip2"></button>'); b.append(a.user, el(`<small>${SITE[a.site]}</small>`)); b.title = `Latest games of ${a.user}`; b.onclick = () => showPlayer(a.site, a.user); return b; }));
}
function resetImport() { input.value = ''; $('pgnFile').value = ''; $('latest').replaceChildren(); readImport(); }
export function readImport(keepList) {
  const text = input.value; what = understand(text); found = []; me = null; say2(''); if (!keepList) $('latest').replaceChildren();
  input.style.height = ''; if (input.scrollHeight > input.clientHeight + 2) input.style.height = `${Math.min(112, input.scrollHeight + 2)}px`; // as tall as the text, up to five lines
  const who = $('importWho'), go2 = $('importGo'); who.replaceChildren(); go2.hidden = !text.trim(); go2.disabled = working; go2.textContent = 'Open';
  if (!text.trim()) return;
  if (!what && /^[1-8prnbqk]+(\/[1-8prnbqk]*){2,}/i.test(text.trim())) { go2.disabled = true; try { new Chess(text); } catch (e) { return say2(whyNotPosition(e), true); } }
  if (!what) { go2.disabled = true; return say2(/^https?:|^www\.|\.(com|org)\//.test(text.trim()) ? 'Only game links from chess.com and Lichess work here.' : 'Paste a game link, a PGN, a FEN position or a player name.', true); }
  if (what.kind === 'fen') { go2.textContent = 'Open board'; return say2('A position. Move both sides and see what Stockfish thinks.'); }
  if (what.kind === 'game' || what.kind === 'study') { go2.textContent = 'Get game'; return say2(`A ${SITE[what.site]} ${what.kind}.`); }
  if (what.kind === 'player') {
    if (what.site) { go2.textContent = 'Show games'; return say2(`${what.user} on ${SITE[what.site]}.`); }
    go2.hidden = true; say2(`Latest games of ${what.user}, from which site?`);
    const { user } = what; return who.replaceChildren(...Object.keys(SITE).map((site) => { const b = el(`<button type="button" class="btn">${SITE[site]}</button>`); b.onclick = () => showPlayer(site, user); return b; }));
  }
  const all = readPgn(text); found = all.filter((g) => !g.error);
  const count = new Map(); for (const g of found) for (const n of new Set([g.white, g.black])) if (n && !/^\?+$/.test(n)) count.set(n, (count.get(n) || 0) + 1);
  const names = [...count].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n), mine2 = knownNames(), known = names.find((n) => mine2.includes(n.toLowerCase()));
  if (known) me = known; else if (found.length > 1 && count.get(names[0]) === found.length && count.get(names[1]) !== found.length) me = names[0];
  const one = found[0], sides = names.length > 1 && !(found.length === 1 && one.white === one.black) ? names : ['w', 'b'];
  say2(!all.length ? 'There is no game in this text. A PGN has moves like 1. e4 e5 2. Nf3.' : !found.length ? `This game could not be read: ${all[0].error}.` : found.length === 1 ? `${one.white || 'White'} against ${one.black || 'Black'}, ${movesOf(Math.ceil(one.moves.length / 2))}.` : `${found.length} games found${all.length > found.length ? `, ${all.length - found.length} could not be read` : ''}.`, !found.length);
  const sides2 = () => { who.replaceChildren(...(found.length ? [el('<p>Which player are you?</p>'), ...sides.map((n) => { const b = el(`<button type="button" class="btn ${me === n ? 'on' : ''}" aria-pressed="${me === n}"></button>`); b.textContent = { w: 'White', b: 'Black' }[n] || n; b.onclick = () => { me = n; sides2(); }; return b; })] : [])); go2.disabled = working || !found.length || !me; go2.textContent = found.length > 1 ? 'Import games' : 'Review'; };
  sides2();
}
const knownNames = () => [...prefs.handles, ...(prefs.accounts || []).map((a) => a.user), ...(prefs.name === 'You' ? [] : [prefs.name])].map((n) => n.toLowerCase());
let failed = ''; const told = (words) => { failed = words; }; // what went wrong is said where the player is looking
async function busyWith(words, job) { // one request at a time, with a sign that something happens
  if (working) return null;
  working = true; $('importCard').dataset.busy = ''; $('importGo').disabled = true; say2(words);
  failed = ''; const r = await job(); working = false; delete $('importCard').dataset.busy; $('importGo').disabled = false; if (!r) say2(failed, true);
  return r;
}
async function bring(pgn, as) { // into the list, and straight to the review if it is one game
  const r = await busyWith('Opening the game.', () => call('import', { pgn, me: as }, told)); if (!r) return;
  if (!'wb'.includes(as) && !prefs.handles.includes(as)) { prefs.handles = [...prefs.handles, as].slice(-6); keep(); }
  resetImport();
  const all = [...r.ids, ...r.same], only = all.length === 1 ? all[0] : null;
  if (only) return openGame(only, () => { set({ review: 'summary', overFor: '' }); if (r.known) toast(r.turned ? 'This game was here already. Now you see it from the other side.' : 'You imported this game before.'); });
  toast(r.ids.length ? `${r.ids.length === 1 ? '1 game' : `${r.ids.length} games`} imported.${r.known ? ` ${r.known} ${r.known === 1 ? 'was' : 'were'} here already.` : ''} Pick one to review.` : r.known ? 'You imported these already. They are in the list.' : `No game with ${as} in it.`); FILL.games();
}
async function showPlayer(site, user) { // the newest games of a player, to pick from
  const r = await busyWith(`Getting the latest games of ${user} from ${SITE[site]}.`, () => call('fetch', { site, user }, told)); if (!r) return;
  const same = (a) => a.site === site && a.user.toLowerCase() === user.toLowerCase();
  prefs.accounts = [{ site, user }, ...(prefs.accounts || []).filter((a) => !same(a))].slice(0, 4); keep();
  input.value = ''; readImport(); drawAccounts();
  const list = r.pgns.map((pgn) => ({ pgn, g: readPgn(pgn)[0] })).filter((x) => x.g && !x.g.error);
  if (!list.length) return say2(`${user} has no normal chess games there lately.`, true);
  const box = $('latest'), all = el(`<button class="link">Import all ${list.length}</button>`), close = el('<button class="link">Close</button>'), head = el('<div class="listhead"><h3></h3></div>');
  head.firstChild.textContent = `${user} on ${SITE[site]}`; head.append(all, close); close.onclick = () => box.replaceChildren();
  const nameIn = (g) => (g.white.toLowerCase() === user.toLowerCase() ? g.white : g.black);
  all.onclick = () => bring(list.map((x) => x.pgn).join('\n\n\n'), nameIn(list[0].g));
  box.replaceChildren(head, ...list.map(({ pgn, g }) => {
    const white = g.white.toLowerCase() === user.toLowerCase(), w = wonBy({ result: { score: g.score }, you: white ? 'w' : 'b' });
    const x = el(`<button class="card mini2"><i class="${white ? 'w' : 'b'}" title="${white ? 'White' : 'Black'}"></i><span><strong></strong><small>${g.date ? `${day(g.date.replace(/\./g, '-'))}, ` : ''}${movesOf(Math.ceil(g.moves.length / 2))}</small></span><span class="tag ${w || ''}">${{ won: 'Won', lost: 'Lost', draw: 'Draw' }[w] || 'Open'}</span></button>`);
    x.querySelector('strong').textContent = `${white ? g.black : g.white}${(white ? g.blackElo : g.whiteElo) ? ` (${white ? g.blackElo : g.whiteElo})` : ''}`;
    x.onclick = () => bring(pgn, nameIn(g)); return x;
  }));
}
async function getGame(users) {
  const link = input.value.trim(), site = what.site;
  const r = await busyWith(`Getting it from ${SITE[site]}.`, () => call('fetch', { link, users }, told)); if (!r) return;
  if (r.ask) { // chess.com lists games by player only
    say2(r.missed ? `This game was not found with ${r.missed}. Try the other player’s name.` : 'Chess.com finds games by player. Who played this game?', !!r.missed);
    const f = el('<form class="ask"><input class="field" placeholder="Chess.com username" aria-label="Chess.com username" spellcheck="false" autocomplete="off" maxlength="30"><button class="go">Find game</button></form>');
    f.onsubmit = (e) => { e.preventDefault(); const u = f.firstChild.value.trim(); if (u) getGame([u]); };
    $('importGo').hidden = true; $('importWho').replaceChildren(f); f.firstChild.focus(); return;
  }
  input.value = r.pgn; readImport();
  if (r.user) { const n = [found[0]?.white, found[0]?.black].find((x) => x?.toLowerCase() === r.user.toLowerCase()); if (n && !me && users.length > 1) me = n; }
  if (found.length === 1 && me) bring(r.pgn, me);
}
async function openBoard(fen) { if (await busyWith('', () => call('board', { fen }, told))) { resetImport(); await waitFor(() => S.free && S.fens[0].split(' ')[0] === fen.split(' ')[0]); set({ from: null, review: null, at: null, screen: 'game' }); draw(); } }
async function readFile(f) { if (!f) return; if (f.size > 11e6) return toast('This file is too big. Split it into smaller ones.'); input.value = (await f.text()).trim(); readImport(); }
input.oninput = () => readImport();
input.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !/\n/.test(input.value)) { e.preventDefault(); if (!$('importGo').disabled && !$('importGo').hidden) $('importGo').click(); } };
document.querySelector('.file').insertAdjacentHTML('afterbegin', ICON.upload);
$('pgnFile').onchange = () => readFile($('pgnFile').files[0]);
$('importCard').addEventListener('dragover', (e) => e.preventDefault());
$('importCard').addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); else { input.value = e.dataTransfer.getData('text'); readImport(); } });
$('importGo').onclick = () => { if (!what) return; if (what.kind === 'fen') openBoard(what.fen); else if (what.kind === 'player') showPlayer(what.site, what.user); else if (what.kind === 'pgn') bring(input.value, me); else getGame([...new Set([...(prefs.accounts || []).filter((a) => a.site === what.site).map((a) => a.user), ...prefs.handles])].filter((u) => /^[\w-]{2,30}$/.test(u)).slice(0, 4)); };
