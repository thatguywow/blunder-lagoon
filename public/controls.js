// Buttons, keys and moving through a game.
import { START } from './chess.js';
import { ICON } from './icons.js';
import { $, ARROW, NAME, el, rest } from './basics.js';
import { opt, prefs } from './settings.js';
import { D, G, L, MENU, S, aside, flipped, from, grid, hintStep, phone, ply, reached, review, rival, running, screen, set } from './state.js';
import { moveSound } from './sound.js';
import { clearPremoves, send } from './actions.js';
import { numberedLine } from './coach.js';
import { drillGame, drillHint, drillOn, endDrill, leaveDrill } from './drill.js';
import { endLesson, lessonBack, lessonHint, lessonShow, openLesson } from './lesson.js';
import { showTimes } from './menus.js';
import { keepBack } from './back.js';
import { keepPresses } from './press.js';
import { endReview, nextKey, startWalk, toSummary } from './recap.js';
import { draw, open, setPref } from './screens.js';

export let ride = 0, riding = false; // hop: a jump, not a move; ride: moves played by themselves on the way to a key move
export function go(n) {
  const was = ply(), had = reached() - aside(); ride++; riding = false; set({ at: n >= S.fens.length - 1 ? null : Math.max(0, n) });
  set({ sel: null, show: null, promoAsk: null, retry: null, arrows: [], marks: [] });
  if (review === 'summary') set({ review: 'walk' });
  if (n < S.fens.length - 1) set({ overFor: '' });
  if (ply() === had + 1) moveSound(S.moves[had].san);
  set({ hop: Math.abs(ply() - was) > 2 }); draw(); set({ hop: false });
}
// Plays the moves up to a later one at a brisk pace, so the board never jumps. From far away it skips ahead first.
async function rideTo(n) {
  const far = n - reached(); if (far < 2 || prefs.speed === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return go(n);
  go(far > 12 ? n - 6 : ply()); const mine = ride; riding = true; $('main').dataset.riding = '';
  const left = n - ply(), pace = left > 7 ? 130 : 190;
  if (far > 12) await rest(420);
  while (mine === ride && ply() < n - 1) { set({ at: ply() + 1 }); draw(); await rest(ply() < n - 1 ? pace : 430); }
  if (mine === ride) go(n);
  if (!riding) delete $('main').dataset.riding;
}
// One move on. After looking at a better move or trying one, first back to the move played, where that was started.
const forward = () => go(aside() ? reached() : reached() + 1);
export const takeBack = () => { set({ at: null, review: null, retry: null, premoves: [], sent: null, show: null }); send('takeback'); };
keepPresses();
$('moves').onclick = (e) => { const p = e.target.closest('button')?.dataset.ply; if (p) go(+p); };
$('first').onclick = () => go(0); $('prev').onclick = () => go(reached() - 1); $('next').onclick = forward; $('end').onclick = () => go(1e9);
$('flip').onclick = () => { set({ flipped: !flipped }); draw(); };
function hint() {
  const b = S.best; if (!b) return;
  set({ hintStep: Math.min(2, hintStep + 1) });
  const a = b.uci.slice(0, 2), name = NAME[grid(S.fens.at(-1)).get(a).toLowerCase()];
  set({ show: hintStep === 1 ? { marks: [a], text: `Look at your ${name} on ${a}. Press the bulb again to see the move.` } : { arrows: [[a, b.uci.slice(2, 4), ARROW.best]], text: `Try ${b.line[0]}.` } });
  draw();
}
export async function startGame(who, colour, more) {
  endLesson(); endDrill(); set({ from: null });
  const you = colour === 'r' ? (Math.random() < .5 ? 'w' : 'b') : colour;
  if (await send('new', { you, bot: who, ...more })) { set({ screen: 'game' }); draw(); }
}
export const ACTS = {
  resign: () => $('resignDlg').showModal(), back: () => takeBack(), hint,
  walk: () => startWalk(), walkNext: forward, walkBack: forward, walkKey: () => { const k = nextKey(); if (k !== undefined) rideTo(k + 1); }, walkEnd: () => toSummary(), fix: () => drillGame(),
  new: () => open('bots'), toReview: () => { set({ overFor: '', review: 'summary' }); draw(); },
  more: () => { if (review) endReview(); open('games'); },
  // The other colour this time, but an exercise from a set position is done once more as it was.
  rematch: () => { const exercise = S.fens[0] !== START; startGame(S.bot, (S.you === 'w') === exercise ? 'w' : 'b', { time: S.clock && { base: S.clock.base, inc: S.clock.inc }, lesson: S.lesson, ...(exercise ? { fen: S.fens[0] } : S.start && { start: S.start }) }); },
};
$('startGame').onclick = () => startGame(opt.bot, opt.colour, { time: opt.time, start: opt.start, ...(opt.start === 'fen' && { fen: opt.fen }) });
$('choose').onclick = () => $('startGame').click(); $('optOpen').onclick = () => open('options'); $('timeOpen').onclick = () => showTimes($('quickTimes').hidden); $('resume').onclick = () => open('game');
$('titleBack').onclick = () => (MENU.includes(screen) ? open(from || 'game') : screen === 'options' ? open('bots') : screen === 'lesson' ? (L.stage === 'intro' ? open('openings') : openLesson(L.id, L.mode)) : screen === 'drill' ? leaveDrill() : review === 'walk' ? toSummary() : review ? (endReview(), open('games')) : S.free ? open('games') : open('bots'));
addEventListener('keydown', (e) => {
  if (L && screen === 'lesson' && !e.ctrlKey && !e.metaKey && !e.altKey) { const k = { ArrowLeft: lessonBack, ArrowRight: lessonShow, h: lessonHint, f: () => $('flip').click() }[e.key]; if (k) { e.preventDefault(); k(); } return; }
  if (D && screen === 'drill' && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]')) { const k = { ' ': drillOn, Enter: drillOn, ArrowRight: drillOn, h: drillHint, f: () => $('flip').click() }[e.key]; if (k && !(/^( |Enter)$/.test(e.key) && e.target.closest('button'))) { e.preventDefault(); k(); } return; }
  if (!S || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape' && MENU.includes(screen) && from) return open(from);
  if (screen !== 'game') return;
  const k = { ArrowLeft: () => go(reached() - 1), ArrowRight: forward, ' ': () => (review === 'walk' && (aside() || reached() < S.moves.length) ? forward() : null), ArrowUp: () => go(0), ArrowDown: () => go(1e9),
    Escape: () => { set({ promoAsk: null, sel: null, show: null }); if (!clearPremoves()) draw(); }, f: () => $('flip').click(), h: () => $('hint')?.disabled === false && hint() }[e.key];
  if (e.key === ' ' && e.target.closest('button')) return;
  if (k && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); k(); }
});
$('resignYes').onclick = () => { $('resignDlg').close(); send('resign'); };
$('gear').onclick = () => open('settings'); $('mute').onclick = () => setPref('sound', !prefs.sound);
$('download').onclick = () => { // the game as PGN, for other chess programs
  const f = S.fens[0].split(' '), name = (c) => (c === S.you ? prefs.name : rival().name + (S.guest ? '' : ' (bot)')), tag = (k, v) => `[${k} "${String(v).replace(/["\\]/g, '')}"]`;
  const tags = [tag('Event', S.guest ? 'Imported game' : S.free ? 'Analysis' : 'Training game'), tag('Site', S.guest ? '?' : 'Home'), tag('Date', S.guest ? (S.played ? [...S.played.split('-'), '??', '??'].slice(0, 3).join('.') : '????.??.??') : S.id.slice(0, 10).replaceAll('-', '.')), tag('Round', '-'), tag('White', name('w')), tag('Black', name('b')), tag('Result', S.result?.score || '*'), ...(S.guest?.rating ? [tag(S.you === 'w' ? 'BlackElo' : 'WhiteElo', S.guest.rating)] : []), ...(S.fens[0] === START ? [] : [tag('SetUp', '1'), tag('FEN', f.join(' '))])];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`${tags.join('\n')}\n\n${S.moves.length ? numberedLine(S.fens[0], S.moves.map((m) => m.san), ' ') : ''} ${S.result?.score || '*'}\n`], { type: 'application/x-chess-pgn' })); a.download = `chess-${S.id}.pgn`; a.click(); URL.revokeObjectURL(a.href);
};
for (const [id, i] of [['first', 'first'], ['prev', 'prev'], ['next', 'next'], ['end', 'last'], ['download', 'download'], ['flip', 'flip'], ['gear', 'gear'], ['titleBack', 'back']]) $(id).innerHTML = ICON[i];
for (const b of document.querySelectorAll('#rail [data-go]')) {
  if (b.id !== 'me') { const words = { bots: 'Play', openings: 'Openings', practice: 'Practise', games: 'Analysis', stats: 'Stats', settings: 'Settings' }[b.dataset.go]; b.innerHTML = `${ICON[{ bots: 'play', games: 'analysis' }[b.dataset.go] || b.dataset.go]}<span>${words}</span>`; b.title = words; }
  // Play goes back to a running game first, and from there to the bots.
  b.onclick = () => (b.dataset.go === 'bots' && screen !== 'game' && screen !== 'options' && running(G) ? (set({ review: null }), open('game')) : open(b.dataset.go));
}
// The browser's back button and the phone's back gesture do what the arrow in the title does, page by page.
const openDialog = () => document.querySelector('dialog[open]'), menuSteps = () => (running(G) ? 2 : 1); // a menu page without an arrow leads to a running game first
const stepsFrom = (page) => (page === 'bots' ? 0 : page === 'options' ? 1 : page === 'lesson' ? 2 + menuSteps() : page === 'drill' ? 1 + menuSteps()
  : page === 'game' ? (review === 'walk' ? 2 + menuSteps() : review || S?.free ? 1 + menuSteps() : 1) : from ? 1 + stepsFrom(from) : menuSteps());
const syncBack = keepBack({
  history, on: (...x) => addEventListener(...x), steps: () => stepsFrom(screen) + (openDialog() ? 1 : 0),
  step() {
    const d = openDialog(), was = screen;
    if (d) d.close();
    else if (was === 'bots') return false;
    else if ($('titleBack').hidden) document.querySelector('#rail [data-go=bots]').click();
    else $('titleBack').click();
    if (was === 'game' && screen === 'games') { set({ from: null }); draw(); } // on to the first page next, not to the same board again
    return true;
  },
});
new MutationObserver(syncBack).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] }); // a game that starts opens its page by itself
// On a phone these sit behind the button at the top right.
$('titleMenu').innerHTML = ICON.menu; $('titleMenu').onclick = () => { $('menuList').children[1].lastChild.textContent = prefs.sound ? 'Turn sound off' : 'Turn sound on'; $('menuDlg').showModal(); };
$('menuList').replaceChildren(...[['flip', 'Flip the board', () => $('flip').click()], ['sound', 'Sound on or off', () => $('mute').click()], ['download', 'Download as PGN', () => $('download').click()], ['play', 'New game', () => open('bots')], ['gear', 'Settings', () => open('settings')]].map(([i, words, fn]) => { const b = el(`<button>${ICON[i]}<span>${words}</span></button>`); b.onclick = () => { $('menuDlg').close(); fn(); }; return b; }));
$('menuDlg').onclick = (e) => { if (e.target === $('menuDlg')) $('menuDlg').close(); };
// A phone shows the opponent's words above the board, and the moves in one line between two arrows.
export function arrange() {
  const small = phone.matches; document.body.toggleAttribute('data-phone', small);
  const title = document.querySelector('.title');
  if (small) { $('main').prepend(title); document.querySelector('.play').prepend($('chat')); $('prev').after($('moves')); $('flow').prepend($('chips'), $('opening')); }
  else { document.querySelector('.panel').prepend(title); $('flow').prepend($('chat'), $('chips')); $('flow').append($('opening'), $('moves')); }
  set({ drawnPly: null }); if (S) draw();
}
phone.addEventListener('change', arrange);
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()));
