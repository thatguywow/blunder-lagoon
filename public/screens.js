// The move list, the title, the big buttons, the card at the end, and draw(), which brings the whole page up to date.
import { line as speak } from './chat.js';
import { START } from './chess.js';
import { portrait } from './faces.js';
import { gift } from './gifts.js';
import { ICON } from './icons.js';
import { lesson as lessonOf } from './lessons.js';
import { $, BAD, CLASS, FAULTY, boardEl, icon, paint, pct } from './basics.js';
import { keep, prefs } from './settings.js';
import { D, L, MENU, S, aside, drag, drawnPly, from, live, myTurn, overFor, phone, ply, preview, reached, review, rival, screen, set, shown, waiting } from './state.js';
import { drawCoach, drawEngine, reasonText } from './coach.js';
import { ACTS, riding } from './controls.js';
import { drawBoard, drawClocks, drawPromo, drawSides, myFace } from './drawing.js';
import { drawDrill, endDrill } from './drill.js';
import { drawLesson, endLesson } from './lesson.js';
import { FILL, drawGoing } from './menus.js';
import { endDrag } from './pointer.js';
import { drawReview, leftAt, nextKey } from './recap.js';
import { drawChat, talk } from './talk.js';

let movesTop = 0, touchedAt = null; // where the list was left, and the move at which the player last touched it
$('moves').addEventListener('pointerdown', () => { touchedAt = drawnPly; });
function drawMoves() {
  const f0 = S.fens[0].split(' '), startBlack = f0[1] === 'b'; let n = +f0[5];
  const cells = [...(startBlack ? [null] : []), ...S.moves.keys()];
  const cell = (i) => {
    if (i === undefined) return '<td></td>'; if (i === null) return '<td>...</td>';
    const g = (prefs.grades || review) && S.grades[i], tag = g && (review ? !['best', 'excellent', 'good', 'book', 'forced'].includes(g.cls) : BAD.includes(g.cls) || g.cls === 'brilliant' || g.cls === 'great');
    return `<td><button data-ply="${i + 1}" class="${i + 1 === ply() ? 'now' : ''}">${S.moves[i].san}${tag ? `<b style="color:${CLASS[g.cls][1]}">${CLASS[g.cls][2]}</b>` : ''}</button></td>`;
  };
  let rows = ''; for (let i = 0; i < cells.length; i += 2) rows += `<tr><th>${n++}.</th>${cell(cells[i])}${cell(cells[i + 1])}</tr>`;
  if (S.result) rows += `<tr><th></th><td colspan="2" class="res">${S.result.score}</td></tr>`;
  const html = `<table>${rows}</table>`, box = $('moves');
  const changed = paint(box, html);
  // On a phone a rating that arrives later makes the strip wider, so it moves along again, unless the player is looking through it.
  if (drawnPly !== ply() || (changed && phone.matches && touchedAt !== drawnPly)) {
    set({ drawnPly: ply() });
    if (phone.matches) { const b = box.querySelector('.now'); box.scrollTo({ left: b ? box.scrollLeft + b.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - b.offsetWidth) / 2 : 0, behavior: 'smooth' }); }
    else if (!live()) { const b = box.querySelector('.now'); if (b) box.scrollTop += b.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2; }
    else movesTop = box.scrollTop;
  }
  // The coach's words above take room from the list: the newest move stays in sight, unless the player scrolled away from it.
  if (live() && !phone.matches && (box.scrollTop === movesTop || box.scrollTop + box.clientHeight >= box.scrollHeight - 1)) { box.scrollTop = box.scrollHeight; movesTop = box.scrollTop; }
  $('first').disabled = $('prev').disabled = ply() === 0; $('next').disabled = $('end').disabled = live() && reached() === ply();
}
export function draw() {
  if (!S) return;
  showScreen();
  drawBoard(); drawPromo(); drawSides(); drawClocks(); drawTitle(); if (screen === 'bots') drawGoing();
  if (preview() || L || D) { $('over').hidden = true; if (L) drawLesson(); else if (D) drawDrill(); return; }
  drawChat(); drawCoach(); drawEngine(); drawReview(); drawMoves(); drawActs(); drawOver();
  const name = openingNow(); $('opening').textContent = name || (S.moves.length ? 'Moves' : 'Starting position'); $('opening').toggleAttribute('data-none', !name);
}
export function applyPrefs() {
  boardEl.dataset.theme = prefs.theme;
  document.documentElement.style.setProperty('--slide', { off: '0s', fast: '.1s', normal: '.18s', slow: '.36s' }[prefs.speed]);
  $('mute').innerHTML = prefs.sound ? ICON.sound : ICON.mute; $('mute').setAttribute('aria-label', prefs.sound ? 'Turn sound off' : 'Turn sound on');
}
export function redrawPieces() { if (drag) { endDrag(); set({ sel: null }); } shown.forEach((o) => o.el.remove()); set({ shown: new Map() }); }
export function setPref(name, value) {
  prefs[name] = value; keep(); applyPrefs();
  if (name === 'pieces') redrawPieces();
  if (name === 'premove') set({ premoves: [] });
  if (name === 'chat' && S) { talk.typing = false; clearTimeout(talk.timer); talk.text = value ? speak(rival(), 'fill', talk) : ''; talk.mine = ''; }
  $('coach').dataset.key = ''; draw();
}
const openingNow = () => S?.names?.findLast(([n]) => n <= ply())?.[1] || ''; // of the position on the board, also when looking back
function drawTitle() {
  $('titleName').textContent = screen === 'game' && !review ? openingNow() : ''; // on a phone the list of moves has no room for it
  const [i, words] = { bots: ['play', 'Play bots'], options: ['play', 'Play bots'], practice: ['practice', 'Practise'], drill: ['practice', 'Practise'], games: ['analysis', 'Game analysis'], stats: ['stats', 'Your stats'], openings: ['openings', 'Openings'], lesson: ['openings', L ? lessonOf(L.id).name : ''], settings: ['settings', 'Settings'], game: review ? ['analysis', 'Game review'] : S?.free ? ['analysis', 'Analysis board'] : ['play', `You against ${S ? rival().name : 'a bot'}`] }[screen];
  const h = $('title'); if (h.dataset.key !== words) { h.dataset.key = words; h.innerHTML = ICON[i] + '<span></span>'; h.lastChild.textContent = words; }
  $('titleBack').hidden = !(['options', 'lesson', 'drill'].includes(screen) || (screen === 'game' && (review || S?.free || phone.matches)) || (MENU.includes(screen) && from));
  const back = MENU.includes(screen) ? { game: review ? 'Back to the review' : 'Back to the game', lesson: 'Back to the lesson', drill: 'Back to the position', options: 'Back to the game options' }[from] : 'Back'; $('titleBack').title = back; $('titleBack').setAttribute('aria-label', back);
  const on = screen === 'options' || (screen === 'game' && !review && !S?.free) ? 'bots' : screen === 'game' ? 'games' : screen === 'lesson' ? 'openings' : screen === 'drill' ? 'practice' : screen;
  document.querySelectorAll('#rail [data-go]').forEach((b) => b.classList.toggle('on', b.dataset.go === on && b.id !== 'me'));
}
// The big buttons under the moves depend on what can be done now.
function drawActs() {
  const small = phone.matches, last = reached() >= S.moves.length;
  const list = review === 'walk' ? [['walkKey', 'star', 'Next key move'], aside() ? ['walkBack', 'next', 'Resume', true] : last ? ['walkEnd', 'check', 'Finish', true] : ['walkNext', 'next', 'Next', true]]
    : review ? [S.summary && S.moves.some((m, i) => m.by === 'you' && FAULTY.includes(S.grades[i]?.cls)) ? ['fix', 'target', innerWidth <= 1000 ? 'My mistakes' : 'Practise mistakes'] : ['new', 'play', 'New game'], ['walk', 'next', leftAt() ? 'Continue' : 'Start review', true]]
    : S.free ? [['back', 'undo', 'Take back'], ['more', 'search', 'New position']]
    : S.result ? [['new', 'play', 'New game'], S.guest ? ['more', 'analysis', 'All games'] : ['rematch', 'again', 'Rematch'], ['toReview', 'search', 'Review', true]]
    : [['resign', 'flag', small && 'Resign', false, 'Resign'], ['hint', 'bulb', small && 'Hint', false, 'Hint (H)'], ['back', 'undo', small && 'Undo', false, 'Take back']];
  const key = list.map((l) => l[0] + (l[2] || '')).join(), box = $('acts');
  box.classList.toggle('flat', small && !S.result && !review);
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.replaceChildren(...list.map(([id, i, words, main, tip]) => { const b = document.createElement('button'); b.id = id; b.innerHTML = ICON[i] + (words ? `<span>${words}</span>` : ''); if (main) b.className = 'go'; b.title = tip || ''; b.setAttribute('aria-label', words || tip); b.onclick = ACTS[id]; return b; }));
  }
  const off = { back: !S.moves.some((m) => m.by === 'you'), hint: !live() || !myTurn(), resign: !S.moves.length, walkKey: nextKey() === undefined || riding, walk: !S.summary };
  for (const id in off) if ($(id)) $(id).disabled = off[id];
}
// The card over the board when a game has just ended.
export function drawOver() {
  const box = $('over'), on = overFor === S.id && S.result && screen === 'game' && !review && live();
  box.hidden = !on; if (!on) return;
  const draw = S.result.score === '1/2-1/2', won = !draw && (S.result.score === '1-0') === (S.you === 'w'), sum = S.summary, r = rival(), first = won && !!r.gift && !S.guest && S.past !== undefined && !S.past?.prize && S.fens[0] === START, key = `${S.id} ${!!sum} ${first} ${prefs.icon} ${prefs.pieces}`;
  if (box.dataset.key === key) return;
  if (box.dataset.key?.split(' ')[0] === S.id) box.style.animation = 'none'; else box.style.animation = '';
  box.dataset.key = key; box.className = won ? 'won' : '';
  const person = (html, name, acc, w) => `<div class="${w ? 'won' : ''}"><span class="face">${html}</span><b>${acc}</b><small>${name}</small></div>`, n = (...k) => k.reduce((t, x) => t + (sum?.you.count[x] || 0), 0);
  box.innerHTML = `<header><h2>${draw ? 'Draw' : won ? 'You won!' : `${r.name} won`}</h2><p>${reasonText(S.result).replace(/\.$/, '')}</p><button class="bare" aria-label="Close">${ICON.close}</button></header>
    <div class="versus">${person(myFace(), 'Your accuracy', sum ? pct(sum.you.accuracy) : '…', won)}${person(portrait(r, draw ? 'happy' : won ? 'beaten' : 'triumph'), 'Bot accuracy', sum ? pct(sum.rival.accuracy) : '…', !draw && !won)}</div>
    ${first ? `<div class="present">${gift(r.gift[0])}<span>Your first win here. ${r.name} gives you ${r.gift[1]}.</span></div>` : ''}<div class="tally" title="Your best moves, mistakes and blunders"><span>${icon('best')}${n('best', 'great', 'brilliant')}</span><span>${icon('mistake')}${n('mistake', 'miss')}</span><span>${icon('blunder')}${n('blunder')}</span></div>
    <div class="do"><button class="go">Game review</button><div class="two"><button class="btn">New game</button><button class="btn">Rematch</button></div></div>`;
  const [close, rev, fresh, again] = box.querySelectorAll('button');
  close.onclick = () => { set({ overFor: '' }); drawOver(); }; rev.onclick = ACTS.toReview; fresh.onclick = ACTS.new; again.onclick = ACTS.rematch;
}
const places = {}; // on a phone all screens scroll the same page: each keeps its own place
addEventListener('scroll', () => { places[document.body.dataset.screen] = scrollY; }, { passive: true });
export function showScreen() {
  if (document.body.dataset.screen === screen) return;
  if (screen !== 'games') set({ picking: false }); // choosing games to delete ends when the list is left, or a press on a game would not open it
  document.body.dataset.screen = screen; if (phone.matches) scrollTo(0, ['settings', 'options'].includes(screen) ? 0 : places[screen] || 0);
}
export function open(name) {
  if (name === screen && name !== 'bots') return;
  if (drag) endDrag();
  // Settings can be opened in the middle of anything, and the back arrow returns there.
  if (!MENU.includes(name)) set({ from: null });
  else if (screen === 'game' ? S && !waiting(S) : ['lesson', 'options'].includes(screen) || (screen === 'drill' && name === 'settings')) set({ from: screen });
  if (L && name !== 'lesson' && !(name === 'settings' && from === 'lesson')) { endLesson(); if (from === 'lesson') set({ from: null }); }
  if (D && name !== 'drill' && !(name === 'settings' && from === 'drill')) { endDrill(); if (from === 'drill') set({ from: null }); }
  set({ screen: name }); set({ sel: null, promoAsk: null, flipped: false, arrows: [], marks: [] });
  if (FILL[name]) FILL[name]();
  draw(); if (name === 'game') { set({ drawnPly: null }); drawMoves(); } else if (name === 'settings') $('settingsBody').scrollTop = 0; // on a phone the page scrolls (showScreen)
}
