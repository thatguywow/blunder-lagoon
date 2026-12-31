// The pages behind the menu: choosing a bot, options, past games, stats and settings.
import { BOTS, COACH, GROUPS, STARTS, bot as botOf, levelFrom, range } from './bots.js';
import { greeting } from './chat.js';
import { portrait } from './faces.js';
import { gift } from './gifts.js';
import { ICON } from './icons.js';
import { SETS, THEMES, grain } from './pieces.js';
import { $, NAME, cap, day, el, movesOf, paint, pct, waitFor, when } from './basics.js';
import { keep, opt, pieceArt, prefs } from './settings.js';
import { S, picking, playerOf, running, screen, set, touch } from './state.js';
import { call } from './actions.js';
import { drawPractice, endDrill } from './drill.js';
import { drawAccounts, dropGames, picked } from './imports.js';
import { fillOpenings } from './lesson.js';
import { draw, open, setPref } from './screens.js';
import { talkBox } from './talk.js';

let gameList = [], pasts = {}; // pasts: what each bot remembers
// checks: how far the check of past games in the background is
const accuracyOf = (g) => (g.accuracy ? `, accuracy ${pct(g.accuracy[0])}` : g.guest ? ', not checked yet' : '');
export async function freshAccuracy() { for (const g of await loadGames()) { const e = document.querySelector(`[data-game="${g.id}"] .acc2`); if (e) e.textContent = accuracyOf(g); } }
const check = (key, words, note = '') => { const l = el(`<label class="opt"><span>${words}${note && `<small>${note}</small>`}</span><input type="checkbox" role="switch"></label>`), i = l.querySelector('input'); i.checked = prefs[key]; i.onchange = () => setPref(key, i.checked); return l; };
export const empty = (i, words, button, go) => { const d = el(`<div class="empty">${ICON[i]}<div>${words}</div><button class="go">${button}</button></div>`); d.querySelector('button').onclick = go; return d; };
const loadGames = async () => { const r = await call('games'); if (r) { gameList = r.games; pasts = r.past; } return gameList; };
export const wonBy = (g) => (!g.result || g.result.score === '*' ? null : g.result.score === '1/2-1/2' ? 'draw' : (g.result.score === '1-0') === (g.you === 'w') ? 'won' : 'lost');
const TIMES = [['bullet', 'Bullet', [[60, 0], [60, 1], [120, 1]]], ['blitz', 'Blitz', [[180, 2], [300, 0], [300, 5]]], ['rapid', 'Rapid', [[600, 0], [900, 10], [1800, 0], [600, 5], [1200, 0], [3600, 0]]]];
const timeName = (t) => (!t ? 'No timer' : t.inc ? `${t.base / 60} + ${t.inc}` : `${t.base / 60} min`);
export async function openGame(id, then) { endDrill(); set({ from: null }); if (await call('open', { id })) { await waitFor(() => S.id === id); set({ screen: 'game' }); then?.(); draw(); } }

function drawColours() { // White, random or Black, on both choosing screens
  const king = (p, bg) => `<svg viewBox="0 0 45 45"><rect width="45" height="45" fill="${bg}"/>${pieceArt(p, 'flat', 'width="45" height="45"')}</svg>`;
  const list = [['w', 'Play White', king('K', '#d9d6d0')], ['r', 'Random colour', '<svg viewBox="0 0 45 45"><rect width="23" height="45" fill="#d9d6d0"/><rect x="22.5" width="22.5" height="45" fill="#57534f"/><text x="22.5" y="33" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" stroke="#2b2926" stroke-width="5" paint-order="stroke">?</text></svg>'], ['b', 'Play Black', king('k', '#8d8882')]];
  for (const box of document.querySelectorAll('.colours')) box.replaceChildren(...list.map(([c, words, art]) => { const x = el(`<button role="radio" aria-label="${words}" title="${words}" aria-checked="${opt.colour === c}" class="${opt.colour === c ? 'on' : ''}">${art}</button>`); x.onclick = () => { opt.colour = c; keep(); drawColours(); draw(); }; return x; }));
  const s = STARTS.find((x) => x.id === opt.start) || STARTS[0]; $('timeOpen').innerHTML = `${ICON.clock}<span>${timeName(opt.time)}</span>${ICON.down}`;
  $('optOpen').innerHTML = `${ICON.gear}<span>${s.id === 'standard' ? 'Options' : s.name}</span>`; $('optOpen').title = 'Starting position and other options'; $('optOpen').classList.toggle('changed', s.id !== 'standard'); $('optOpen').setAttribute('aria-label', `Options${s.id === 'standard' ? '' : `, ${s.name}`}`);
}
function drawTimes(box, picked) { // the time controls, on both choosing screens
  const same = (t) => (opt.time ? t && t.base === opt.time.base && t.inc === opt.time.inc : !t);
  const slot = (t, cls = '') => { const x = el(`<button class="btn ${cls} ${same(t) ? 'on' : ''}">${timeName(t)}</button>`); x.onclick = () => { opt.time = t; keep(); drawTimes(box, picked); drawColours(); picked(); draw(); }; return x; };
  box.replaceChildren(slot(null, 'none')); for (const [i, name, list] of TIMES) { const d = document.createElement('div'); d.append(...list.map(([base, inc]) => slot({ base, inc }))); box.append(el(`<h3>${ICON[i]}${name}</h3>`), d); }
}
export function showTimes(on) { // under the bots: unfolds above the button, and folds when a time is picked
  $('quickTimes').hidden = !on; $('timeOpen').setAttribute('aria-expanded', on); if (on) drawTimes($('quickTimes'), () => showTimes(false));
}
// The way back to a running game. It can end while the bots are looked at, when the time runs out.
export function drawGoing() {
  const on = running(S); $('resume').hidden = !on;
  if (on) paint($('resume'), `<span>Your game against ${botOf(S.bot).name}, move ${S.fens.at(-1).split(' ')[5]}</span><b>Continue</b>`);
}
export const FILL = {
  openings: () => fillOpenings(),
  async bots() {
    const list = $('botList'); drawGoing();
    const pick = () => { $('pickTalk').innerHTML = talkBox(botOf(opt.bot), greeting(botOf(opt.bot), pasts[opt.bot], pasts[opt.bot] ? 1 : 0), true); list.querySelectorAll('[data-bot]').forEach((b) => { b.classList.toggle('on', b.dataset.bot === opt.bot); b.setAttribute('aria-pressed', b.dataset.bot === opt.bot); }); };
    list.innerHTML = GROUPS.map((g) => `<section class="group"><h3>${g.name} <small>${range(g.id)}</small></h3><p>${g.note}</p><div class="bots">${BOTS.filter((b) => b.group === g.id).map((b) => `<button data-bot="${b.id}">${portrait(b)}${b.name}<small>${b.rating}</small></button>`).join('')}</div></section>`).join('');
    list.onclick = (e) => { const b = e.target.closest('[data-bot]'); if (!b) return; if (opt.bot === b.dataset.bot && e.detail > 1) return $('startGame').click(); opt.bot = b.dataset.bot; keep(); pick(); draw(); };
    drawColours(); showTimes(false); pick(); list.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
    await loadGames(); pick(); const beaten = new Set(Object.keys(pasts).filter((id) => pasts[id].prize));
    list.querySelectorAll('[data-bot]').forEach((b) => { if (beaten.has(b.dataset.bot) && !b.querySelector('.beat')) b.append(el(`<span class="beat" title="You have beaten ${botOf(b.dataset.bot).name}">${ICON.cup}</span>`)); });
  },
  options() {
    const b = botOf(opt.bot); $('optTalk').innerHTML = talkBox(b, greeting(b, pasts[b.id], pasts[b.id] ? 2 : 1), true);
    drawColours();
    const body = $('optBody'), top = document.createElement('div'); top.className = 'times';
    let unfolded = true; // always open at first, so every choice can be seen
    const toggle = () => { const t = $('optToggle'); t.setAttribute('aria-expanded', unfolded); t.innerHTML = `${ICON.clock}<span>${timeName(opt.time)}</span>${ICON.down}`; top.hidden = !unfolded; };
    $('optToggle').onclick = () => { unfolded = !unfolded; toggle(); };
    drawTimes(top, toggle); toggle();
    const drop = el('<div class="drop"><button class="btn" aria-expanded="false"></button><div class="menu"></div></div>'), fen = el('<label class="opt fen"><input class="field" placeholder="Paste a position in FEN" aria-label="Position in FEN" spellcheck="false"></label>');
    const names = () => { const s = STARTS.find((x) => x.id === opt.start) || STARTS[0]; drop.firstChild.innerHTML = `${ICON.board}<span>${s.name}</span>${ICON.down}`; fen.hidden = opt.start !== 'fen'; let last = ''; drop.lastChild.innerHTML = STARTS.map((x) => `${x.group !== last ? `<h4>${last = x.group}</h4>` : ''}<button data-start="${x.id}">${x.name}${x.id === opt.start ? ICON.check : ''}</button>`).join(''); };
    drop.firstChild.onclick = () => { const on = drop.classList.toggle('open'); drop.firstChild.setAttribute('aria-expanded', on); if (on) drop.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    drop.lastChild.onclick = (e) => { const id = e.target.closest('[data-start]')?.dataset.start; if (!id) return; opt.start = id; keep(); names(); drop.classList.remove('open'); draw(); };
    const field = fen.querySelector('input'); field.value = opt.fen; field.oninput = () => { opt.fen = field.value.trim(); keep(); draw(); };
    names();
    body.replaceChildren(top, drop, fen, check('chat', 'Bot chat'), check('evalbar', 'Evaluation bar'), check('threats', 'Threat arrows', 'Red: what you would lose if you ignored it'), check('suggest', 'Suggestion arrows', 'Green: the three best moves'), check('grades', 'Move feedback'), check('engine', 'Engine lines'));
  },
  async games() {
    const list = await loadGames(), body = $('gamesBody'); drawAccounts();
    for (const id of picked) if (!picking || !list.some((g) => g.id === id)) picked.delete(id);
    if (!list.length) { set({ picking: false }); return body.replaceChildren(empty('games', 'Games you finish or leave show up here, ready to review or continue.', 'Play a game', () => open('bots'))); }
    const head = el(`<div class="listhead"><h3>Your games <small>${list.length}</small></h3></div>`), tool = (words, fn, cls = '') => { const x = el(`<button class="link ${cls}">${words}</button>`); x.onclick = fn; head.append(x); return x; };
    if (picking) {
      tool(picked.size === list.length ? 'Select none' : 'Select all', () => { if (picked.size === list.length) picked.clear(); else list.forEach((g) => picked.add(g.id)); FILL.games(); });
      tool(picked.size ? `Delete ${picked.size}` : 'Delete', () => dropGames([...picked]), 'bad').disabled = !picked.size;
      tool('Done', () => { set({ picking: false }); picked.clear(); FILL.games(); });
    } else tool('Select', () => { set({ picking: true }); FILL.games(); });
    body.replaceChildren(head, ...list.map((g) => {
      const b = playerOf(g), w = wonBy(g), date = g.guest ? (g.played ? day(g.played) : 'Imported') : when(g.id).replace(/,([^,]*)$/, '<em>,$1</em>'), row = el(`<div data-game="${g.id}" class="card game ${picked.has(g.id) ? 'picked' : ''}"><button class="open" ${picking ? `role="checkbox" aria-checked="${picked.has(g.id)}"` : ''}>${g.free ? `<span class="av board">${ICON.board}</span>` : portrait(b)}<span><strong><b>${b.name}</b> <small>${b.rating || ''}</small></strong><small>${date}, ${movesOf(g.moves)}${g.clock ? `, ${timeName(g.clock)}` : ''}<em class="acc2">${accuracyOf(g)}</em><br>${g.opening || (g.own ? 'Own position' : 'No named opening')}</small></span><span class="tag ${w || ''}">${{ won: 'Won', lost: 'Lost', draw: 'Draw' }[w] || (g.guest || g.free ? 'Open' : 'Continue')}</span></button>${picking ? `<span class="tick">${ICON.check}</span>` : `<button class="bare bin" title="Delete this game" aria-label="Delete the game against ${b.name}">${ICON.trash}</button>`}</div>`);
      row.firstChild.onclick = () => { if (picking) { if (!picked.delete(g.id)) picked.add(g.id); return FILL.games(); } openGame(g.id, () => { if (g.result) set({ review: 'summary', overFor: '' }); }); };
      if (!picking) row.lastChild.onclick = () => dropGames([g.id], row);
      return row;
    }));
  },
  async practice() {
    const body = $('practiceBody'), r = await call('practice'); if (!r || screen !== 'practice') return;
    set({ checks: r.checking }); set({ spots: r });
    drawPractice(body);
  },
  async stats() {
    // Only whole games that were finished count. A checkmate in one from a set position says nothing about a player.
    const all = (await loadGames()).filter((g) => g.result && !g.free), list = all.filter((g) => wonBy(g) && !g.own), body = $('statsBody'), n = (k, l = list) => l.filter((g) => wonBy(g) === k).length;
    if (!all.length) return body.replaceChildren(empty('stats', 'Finish a game to start your record.', 'Play a game', () => open('bots')));
    const acc = list.filter((g) => g.accuracy?.[0] != null).map((g) => g.accuracy[0]), best = BOTS.findLast((b) => list.some((g) => g.bot === b.id && wonBy(g) === 'won')), guests = list.filter((g) => g.guest), set2 = all.filter((g) => wonBy(g) && g.own), open2 = all.filter((g) => !wonBy(g)).length;
    const rated = list.filter((g) => !g.guest && BOTS.some((b) => b.id === g.bot)).map((g) => ({ rating: botOf(g.bot).rating, score: { won: 1, draw: .5, lost: 0 }[wonBy(g)] })), level = levelFrom(rated);
    const share = [['won', '#81b64c', 'won'], ['draw', '#a5a29d', 'drawn'], ['lost', '#d0574a', 'lost']], games = (k) => `${k} ${k === 1 ? 'game' : 'games'}`;
    const card = (face, name, l) => `<div class="card">${face}<span><strong>${name}</strong><small>${games(l.length)}</small></span><span>${n('won', l)} won, ${n('draw', l)} drawn, ${n('lost', l)} lost</span></div>`;
    body.innerHTML = `<div class="nums"><div><b>${list.length}</b><span>${list.length === 1 ? 'game' : 'games'}</span></div><div><b>${acc.length ? pct(acc.reduce((a, b) => a + b, 0) / acc.length) : '–'}</b><span>average accuracy</span></div><div><b>${best ? best.rating : '–'}</b><span>${best ? `best win, ${best.name}` : 'no bot beaten yet'}</span></div></div>
      <div class="share">${share.map(([k, c]) => (n(k) ? `<i style="flex:${n(k)};background:${c}"></i>` : '')).join('')}</div><div class="keys">${share.map(([k, c, w]) => `<span style="--c:${c}">${n(k)} ${w}</span>`).join('')}</div>`
      + (set2.length || open2 ? `<p class="level">Not counted here: ${[set2.length && `${games(set2.length)} from a set position`, open2 && `${open2} unfinished`].filter(Boolean).join(' and ')}.</p>` : '')
      + (rated.length ? `<p class="level">${level ? `<strong>Your level here: about ${level.rating}</strong> Give or take ${level.give}, from your last ${level.games} games against bots.` : '<strong>Your level here: not known yet</strong> Play five or more whole games against bots of about your strength.'}</p>` : '')
      + `<h3>Keepsakes <small>${BOTS.filter((b) => pasts[b.id]?.prize).length} of ${BOTS.length}</small></h3><div class="shelf">${BOTS.map((b) => (pasts[b.id]?.prize ? `<div title="${cap(b.gift[1])}">${gift(b.gift[0])}<span>${b.name}</span></div>` : `<div class="no" title="Beat ${b.name} in a whole game to get this">${gift(b.gift[0])}<span>${b.name}</span></div>`)).join('')}</div>`
      + (all.some(wonBy) ? '<h3>By opponent</h3>' : '') + [...BOTS, COACH].map((b) => [b, list.filter((g) => g.bot === b.id)]).filter(([, l]) => l.length).reverse().map(([b, l]) => card(portrait(b), `${b.name} <small>${b.rating || ''}</small>`, l)).join('')
      + (guests.length ? card(portrait({ guest: true, name: 'Imported' }), 'Imported games', guests) : '')
      + (set2.length ? card(`<span class="av board">${ICON.board}</span>`, 'Set positions', set2) : '');
  },
  settings() {
    const set = (name, ...kids) => { const s = el(`<section class="set"><h3>${name}</h3></section>`); s.append(...kids); return s; };
    const picks = (key, list) => { const d = el('<div class="swatches"></div>'); d.append(...list.map(([v, name, art, attrs = '']) => { const b = el(`<button class="pick ${prefs[key] === v ? 'on' : ''}" ${attrs} title="${name}" aria-label="${name}" aria-pressed="${prefs[key] === v}"><span class="art">${art}</span>${key === 'icon' ? '' : `<small>${name}</small>`}</button>`); b.onclick = () => { setPref(key, v); FILL.settings(); }; return b; })); return d; };
    const tile = '<svg viewBox="0 0 2 2"><path fill="var(--light)" d="M0 0h2v2H0z"/><path fill="var(--dark)" d="M1 0h1v1H1zM0 1h1v1H0z"/></svg>', wood = '<svg viewBox="0 0 90 90"><path fill="var(--light)" d="M0 0h90v90H0z"/><path fill="var(--dark)" d="M45 0h45v45H45zM0 45h45v45H0z"/>' + grain(2).replace(/<\/?svg[^>]*>/g, '') + '</svg>';
    const name = el('<label class="opt"><span>Your name</span><input class="field" maxlength="24" style="width:190px"></label>'), f = name.querySelector('input'); f.value = prefs.name; f.onchange = () => setPref('name', f.value.trim() || 'You');
    const speed = el('<div class="opt"><span>Piece movement</span><div class="seg"></div></div>'); speed.lastChild.append(...['off', 'fast', 'normal', 'slow'].map((v) => { const b = el(`<button class="${prefs.speed === v ? 'on' : ''}">${cap(v)}</button>`); b.onclick = () => { setPref('speed', v); FILL.settings(); }; return b; }));
    $('settingsBody').replaceChildren(
      set('You', name, picks('icon', [...'pnbrqk'].map((t) => [t, cap(NAME[t]), `<svg viewBox="0 0 45 45"><rect width="45" height="45" fill="#8aa0ad"/>${pieceArt(t.toUpperCase(), prefs.pieces, 'width="45" height="45"')}</svg>`]))),
      set('Board', picks('theme', Object.entries(THEMES).map(([t, [name]]) => [t, name, t === 'workshop' ? wood : tile, `data-theme="${t}"`])), check('coords', 'Coordinates'), check('legal', 'Show legal moves')),
      set('Pieces', picks('pieces', Object.entries(SETS).map(([k, v]) => [k, v.name, `<svg viewBox="0 0 90 45"><path fill="var(--light)" d="M0 0h45v45H0z"/><path fill="var(--dark)" d="M45 0h45v45H45z"/>${pieceArt('n', k, 'width="45" height="45"')}${pieceArt('N', k, 'x="45" width="45" height="45"')}</svg>`, `data-theme="${prefs.theme}" data-wide`])), speed, check('premove', 'Enable premoves', touch.matches ? 'Move while the bot thinks. Tap an empty square to cancel' : 'Move while the bot thinks. Right-click to cancel'), check('autoqueen', 'Always promote to a queen')),
      set('During the game', check('chat', 'Bot chat'), check('grades', 'Move feedback', 'Rates and explains each move'), check('evalbar', 'Evaluation bar'), check('threats', 'Threat arrows', 'Red: what you would lose if you ignored it'), check('suggest', 'Suggestion arrows', 'Green: the three best moves'), check('engine', 'Engine lines')),
      set('Practise', check('playon', 'Play on after the right move', 'When the point of a move only shows later')),
      set('Sound', check('sound', 'Move sounds'), check('voice', 'Read feedback aloud')),
      set('Good to know', el(`<p class="lead">${touch.matches ? 'Drag a piece, or tap it and then a square. Tap a move below the board to look back at it, and Resume to play on. A premove waits in red until it is your turn. The menu at the top right flips the board.' : 'Drag with the right button to draw arrows, right-click to mark a square, and hold Shift, Ctrl or Alt for other colours. A premove waits in red until it is your turn. Arrow keys step through the game, F flips the board and H gives a hint.'} Bot ratings are estimates and are not the same as ratings on a website.</p>`)));
  },
};
