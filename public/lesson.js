// Opening lessons, and the coach during a practice game after one.
import { COACH } from './bots.js';
import { Chess, START, uci } from './chess.js';
import { describe } from './commentary.js';
import { portrait } from './faces.js';
import { ICON } from './icons.js';
import { LESSONS, SECTIONS, bookMoves, course, lesson as lessonOf, levelName } from './lessons.js';
import { MEET, vary } from './lessons-words.js';
import { search, shortCode, variations, warning } from './lessons-find.js';
import { $, ARROW, NAME, el } from './basics.js';
import { keep, prefs, progress } from './settings.js';
import { G, L, S, drag, grid, myTurn, set } from './state.js';
import { moveSound, sound } from './sound.js';
import { toast } from './actions.js';
import { drawSoon, tellLearned } from './cards.js';
import { numberedLine, speakable } from './coach.js';
import { startGame } from './controls.js';
import { endDrill, mini } from './drill.js';
import { endDrag } from './pointer.js';
import { draw, showScreen } from './screens.js';
import { sayText, talk } from './talk.js';

// L: { id, mode, line, i, stage, hint, slip, clean, skip, move, v }. i counts the moves on the board.
// stage: intro, learn (told and shown), recall (from memory), end (a line is finished).
// v: a named variation, which is played like a line: { full, name, family, moves, warn }. Its progress is kept as 'italian named'.
const done = (id, mode) => progress[`${id} ${mode}`] || { seen: [], mem: [] };
const lineNow = () => L.v || course(L.id, L.mode).lines[L.line];
const colourName = (i) => (i % 2 ? 'Black' : 'White');
let lessonTimer = 0;
function place2(moves) { // the lesson position in the shape the board expects
  const you = course(L.id, L.mode).side, g = new Chess(START), fens = [g.fen()], list = [];
  for (const m of moves) { const x = g.parse(m); list.push({ san: g.san(x), uci: uci(x), by: (g.turn ? 'b' : 'w') === you ? 'you' : 'rival' }); g.make(x); fens.push(g.fen()); }
  const turn = g.turn ? 'b' : 'w', on = ['learn', 'recall'].includes(L.stage) && !L.skip && L.i < lineNow().moves.length;
  set({ S: { id: 'lesson', pos: 0, you, bot: 'coach', lesson: null, turn: on ? turn : 'none', fens, moves: list, grades: [], evals: [], threats: [], best: null, result: null, summary: null, opening: '', check: g.inCheck(), clock: null, legal: on && turn === you ? g.moves().map(uci) : [] } });
  if (g.inCheck()) S.turn = turn;
}
const sharedBy = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
function keyMoves(o) { // the moves most lines of an opening share: its picture in the list
  if (o.key) return o.key.split(' ');
  const all = course(o.id, 'learn').lines.map((l) => l.moves);
  let best = all[0].slice(0, 1);
  for (const m of all) for (let n = best.length + 1; n <= m.length; n++) if (all.filter((x) => sharedBy(x, m) >= n).length > all.length / 2) best = m.slice(0, n); else break;
  return best;
}
function enter() { // the lesson page, with nothing left over from a game
  clearTimeout(lessonTimer); endDrill();
  if (!L && G?.clock && !G.result && G.moves.length > 1) toast('Your game clock keeps running during the lesson.');
  set({ at: null, review: null, retry: null, premoves: [], sent: null, show: null, sel: null, promoAsk: null, arrows: [], marks: [], flipped: false, from: null });
  set({ screen: 'lesson' }); showScreen();
}
export function openLesson(id, mode, line = null, stage = 'learn') { // without a line: the overview
  const named = L?.v && L.id === id ? L.v.full : ''; enter(); // back from a variation: to its place in the list
  if (line === null) { set({ L: { id, mode, line: 0, i: 0, stage: 'intro', named } }); place2(keyMoves(lessonOf(id))); draw(); if (named) $('lessonMore').querySelector('.named .on')?.scrollIntoView({ block: 'center' }); return; }
  const lines = course(id, mode).lines;
  set({ L: { id, mode, line, i: 0, stage, hint: 0, slip: '', clean: true } });
  // A line that starts like an earlier one is played up to the point where they part.
  L.skip = stage === 'learn' ? Math.max(0, ...lines.slice(0, line).map((l) => sharedBy(l.moves, lines[line].moves))) : 0;
  L.parted = L.skip; if (L.skip < 2) L.skip = L.parted = 0;
  place2([]); draw(); lessonTimer = setTimeout(lessonStep, L.skip ? 500 : 250);
}
// A named variation of the opening, from the first move to the position that has the name.
export function openVariation(id, name, stage = 'learn') {
  const { moves } = variations(id).find((x) => x.name === name), [family, ...rest] = name.replace(/'/g, '’').split(': '); enter();
  set({ L: { id, mode: 'learn', line: -1, i: 0, stage, hint: 0, slip: '', clean: true, v: { full: name, name: rest.join(': ') || family, family: rest.length ? family : '', moves: moves.split(' '), warn: warning(id, name) } } });
  place2([]); draw(); lessonTimer = setTimeout(lessonStep, 250);
}
export function endLesson() { if (!L) return; clearTimeout(lessonTimer); set({ L: null }); set({ S: G }); set({ at: null, show: null, sel: null }); if (drag) endDrag(); }
function lessonAt(i) { L.i = i; L.hint = 0; L.slip = ''; place2(lineNow().moves.slice(0, i)); }
function lessonStep() { // the other side's move, or the end of the line
  const { moves } = lineNow();
  if (L.skip && L.i < L.skip) { lessonAt(L.i + 1); tapFor(); if (L.i >= L.skip) { L.skip = 0; lessonAt(L.i); } draw(); lessonTimer = setTimeout(lessonStep, L.skip ? 230 : 700); return; }
  if (L.i >= moves.length) {
    const mode = L.v ? 'named' : L.mode, item = L.v ? shortCode(L.v.full) : L.line, d = progress[`${L.id} ${mode}`] = done(L.id, mode), key = L.stage === 'recall' ? (L.clean ? 'mem' : null) : 'seen';
    L.was = L.stage; L.stage = 'end'; place2(moves); if (key && !d[key].includes(item)) d[key].push(item);
    keep(); sound('castle'); draw(); return;
  }
  if (S.turn !== S.you) { lessonAt(L.i + 1); tapFor(); draw(); if (L.i >= moves.length) lessonTimer = setTimeout(lessonStep, 700); else if (S.turn !== S.you) lessonTimer = setTimeout(lessonStep, 700); }
}
const tapFor = () => moveSound(S.moves.at(-1).san);
export function lessonMove(m) {
  const want = new Chess(S.fens.at(-1)), x = want.parse(lineNow().moves[L.i]), san = want.san(want.parse(m)); set({ sel: null });
  if (uci(x) !== m) { L.slip = san; L.clean = false; sound('bad'); draw(); return; }
  lessonAt(L.i + 1); tapFor(); draw(); lessonTimer = setTimeout(lessonStep, 650);
}
export function lessonBack() { // to the student's move before this one
  if (!['learn', 'recall'].includes(L.stage) && L.stage !== 'end') return;
  if (L.stage === 'end') L.stage = L.was;
  clearTimeout(lessonTimer); L.skip = 0; let i = L.i - 1; const mine = course(L.id, L.mode).side === 'w' ? 0 : 1;
  while (i > 0 && i % 2 !== mine) i--;
  if (i < 0 || i % 2 !== mine) { lessonAt(0); lessonTimer = setTimeout(lessonStep, 500); } else lessonAt(i);
  draw();
}
export function lessonShow() {
  if (L.stage === 'end' || L.stage === 'intro' || !myTurn()) return; L.clean = false; lessonMove(uci(new Chess(S.fens.at(-1)).parse(lineNow().moves[L.i]))); }
export function lessonHint() { if (L.stage !== 'recall' || !myTurn()) return; L.hint = Math.min(2, L.hint + 1); L.clean = false; draw(); }
const wanted = () => (L && ['learn', 'recall'].includes(L.stage) && S.turn === S.you && L.i < lineNow().moves.length ? uci(new Chess(S.fens.at(-1)).parse(lineNow().moves[L.i])) : null);
export function lessonArrows() { const w = wanted(); return w && (L.stage === 'learn' || L.hint > 1) ? [[w.slice(0, 2), w.slice(2, 4), ARROW.best, .9]] : []; }
export function lessonMarks() { const w = L && L.stage === 'recall' && L.hint === 1 && wanted(); return w ? [w.slice(0, 2)] : []; }
// Why the last of these moves is played: the lesson's own words, or what the position shows.
function whyMove(c, moves) {
  const said = c.note(moves); if (said) return said;
  const g = new Chess(START), last = moves.length - 1; let prev; for (let k = 0; k < last; k++) { const x = g.parse(moves[k]); prev = moves[k].includes('x') ? uci(x) : undefined; g.make(x); }
  const m = uci(g.parse(moves[last])), says = describe(g.fen(), m, c.side === 'w' ? 0 : 1, prev) || `The ${NAME[grid(g.fen()).get(m.slice(0, 2)).toLowerCase()]} takes up a new place on ${m.slice(2, 4)}.`;
  return vary(says, moves.join()).replace(/'/g, '’');
}
const why = (i) => whyMove(course(L.id, L.mode), lineNow().moves.slice(0, i + 1));
function lessonWords() { // { head, text: [html-free paragraphs], mood }
  const o = lessonOf(L.id), c = course(L.id, L.mode), l = lineNow(), n = c.lines.length, us = c.side === 'w' ? 'White' : 'Black';
  if (L.stage === 'intro') return L.mode === 'learn' ? { head: `You play ${us}`, text: [o.about], ideas: o.ideas } : { head: `Meeting it as ${us}`, text: [MEET[o.id]], ideas: [] };
  if (L.stage === 'end' && L.v) {
    const last = l.moves.length - 1, theirs = last % 2 !== (S.you === 'w' ? 0 : 1), whole = `${L.v.family && `${L.v.family}, `}${L.v.name}`;
    return { head: L.was === 'recall' ? (L.clean ? 'All from memory!' : 'You got there') : 'Line complete', mood: 'joy', text: [theirs ? `${colourName(last)} plays ${S2(last)}. ${why(last)}` : '', `This is the ${whole.replace(/^The /, '')}.${L.v.warn?.worse ? ` Know it, but do not aim for it: ${S.you === 'w' ? 'Black' : 'White'} stands clearly better here.` : ''}`, L.was === 'recall' && !L.clean ? 'You needed a little help. Try it once more to make it stick.' : ''] };
  }
  if (L.stage === 'end') {
    const d = done(L.id, L.mode), all = d.seen.length >= n;
    return { head: L.was === 'recall' ? (L.clean ? 'All from memory!' : 'You got there') : 'Line complete', mood: 'joy', text: [l.next, ...(L.was === 'recall' && !L.clean ? ['You needed a little help. Try it once more to make it stick.'] : all && L.was === 'learn' ? [L.mode === 'learn' ? 'You have seen every line of this opening. Play it against me, or learn how to defend against it.' : 'You have seen every line. Now try it against me.'] : [])] };
  }
  const i = L.i, prev = i - 1, text = [];
  if (L.v?.family && i < 2) text.push(`A line of the ${L.v.family}.`);
  if (!i && !L.skip && S.you === 'b') return { head: l.name, text: [...text, 'White begins.'] };
  if (L.skip) return { head: l.name, text: ['It starts the same way. Watch where it turns off.'] };
  if (S.turn !== S.you && i < l.moves.length && i % 2 !== (S.you === 'w' ? 0 : 1)) return { head: l.name, text: [L.stage === 'recall' ? `${S.moves.at(-1)?.san || ''} is right.` : 'Good.'], mood: 'joy' };
  if (i >= l.moves.length) return { head: l.name, text: ['Good.'], mood: 'joy' };
  if (L.slip) return { head: l.name, mood: 'flat', text: [L.stage === 'learn' ? `${L.slip} is a different move. In this line we play ${S2(i)}.` : `${L.slip} is not the move of this line. ${L.hint ? '' : 'Try again, or ask for a hint.'}`, L.stage === 'learn' ? why(i) : L.hint > 1 ? `It is ${S2(i)}. ${why(i)}` : L.hint ? 'Look at the marked piece.' : ''], strong: true };
  if (L.stage === 'recall') {
    if (prev >= 1) text.push(`${S2(prev - 1)} is right. ${why(prev - 1)}`);
    if (prev >= 0) text.push(`${colourName(prev)} plays ${S2(prev)}.`);
    text.push(L.hint > 1 ? `Play ${S2(i)}. ${why(i)}` : L.hint ? `Look at the marked piece on ${wanted().slice(0, 2)}.` : 'Your move. What do we play?');
    return { head: l.name, text };
  }
  if (prev >= 0) text.push(`${L.parted && i === L.parted + 1 ? 'Here it turns off. ' : ''}${colourName(prev)} plays ${S2(prev)}. ${why(prev)}`);
  text.push(`Play ${S2(i)}. ${why(i)}${L.v?.warn?.move === i ? ' It belongs to this line, but it is a weak move. Learn it to know it, not to play it.' : ''}`);
  return { head: l.name, text, last: true };
}
const S2 = (i) => lineNow().moves[i];
export function drawLesson() {
  const o = lessonOf(L.id), c = course(L.id, L.mode), d = done(L.id, L.mode), w = lessonWords(), face2 = $('lessonFace'), us = c.side;
  if (!face2.firstChild) face2.innerHTML = portrait(COACH); face2.firstChild.dataset.mood = w.mood || 'happy';
  const key = JSON.stringify([L.id, L.mode, L.v?.full, L.stage, L.line, L.i, w, d, L.hint]); if ($('lessonSay').dataset.key === key) return;
  const fresh = $('lessonSay').dataset.text !== w.text.join(); $('lessonSay').dataset.key = key; $('lessonSay').dataset.text = w.text.join();
  const say2 = $('lessonSay'); say2.replaceChildren(el('<h2></h2>'), ...w.text.filter(Boolean).map((t, i) => { const p = document.createElement('p'); p.textContent = t; if (w.last && i === w.text.length - 1) p.className = 'now'; return p; })); say2.firstChild.textContent = w.head;
  if (fresh) { document.querySelector('[data-name=lesson] .flow').scrollTop = 0; // new words start at the top, also when a button further down was pressed
    say2.style.animation = 'none'; void say2.offsetWidth; say2.style.animation = ''; face2.firstChild.toggleAttribute('data-talking', true); clearTimeout(L.mouth); L.mouth = setTimeout(() => face2.firstChild?.removeAttribute('data-talking'), Math.min(2200, 300 + w.text.join('').length * 16)); if (prefs.voice && window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(speakable(w.text.join(' ')))); } }
  const btn = (words, fn, cls = 'btn', i = '') => { const b = el(`<button class="${cls}">${i && ICON[i]}<span></span></button>`); b.lastChild.textContent = words; b.onclick = fn; return b; };
  const total = lineNow().moves.length, running = ['learn', 'recall'].includes(L.stage), all = d.seen.length >= c.lines.length;
  $('lessonBar').hidden = L.stage === 'intro'; $('lessonBar').firstChild.style.width = `${(100 * (L.stage === 'end' ? total : L.i)) / total}%`;
  const next = c.lines.findIndex((_, i) => i > L.line && !d.seen.includes(i)), first = c.lines.findIndex((_, i) => !d.seen.includes(i)), go2 = next >= 0 ? next : first;
  const play = (mode) => startGame('coach', course(o.id, mode).side, { lesson: { id: o.id, mode } });
  // After a named variation: the one after it in the list, and once more from memory, as after a line.
  const list = L.v ? variations(o.id) : [], after = list[list.findIndex((x) => x.name === L.v?.full) + 1], helped = L.was === 'recall' && !L.clean;
  const btns = running ? [btn('Back', lessonBack, 'btn', 'prev'), L.stage === 'learn' || L.hint > 1 ? btn('Play it for me', lessonShow, 'btn', 'next') : btn(L.hint ? 'Show the move' : 'Hint', lessonHint, 'btn', 'bulb')]
    : L.v ? [...(helped ? [btn('Try again from memory', () => openVariation(o.id, L.v.full, 'recall'), 'go')] : []), ...(after ? [btn(`Next: ${after.label}`, () => openVariation(o.id, after.name), helped ? 'btn' : 'go')] : []),
      ...(L.was === 'learn' ? [btn('Do it from memory', () => openVariation(o.id, L.v.full, 'recall'), after ? 'btn' : 'go')] : !helped && !after ? [btn('To the lesson', () => openLesson(o.id, 'learn'), 'go', 'openings')] : [])]
    : L.stage === 'end' ? [...(L.was === 'recall' && !L.clean ? [btn('Try again from memory', () => openLesson(o.id, L.mode, L.line, 'recall'), 'go')] : go2 >= 0 ? [btn(`Next: ${c.lines[go2].name}`, () => openLesson(o.id, L.mode, go2), 'go')] : []),
        ...(L.was === 'learn' ? [btn('Do it from memory', () => openLesson(o.id, L.mode, L.line, 'recall'), go2 >= 0 ? 'btn' : 'btn')] : [])]
      : [btn(all ? 'Go through it again' : d.seen.length ? 'Continue learning' : L.mode === 'learn' ? 'Start the lesson' : 'Start the defence', () => openLesson(o.id, L.mode, all ? 0 : first), all ? 'btn' : 'go')];
  // Once every line has been seen: play it for real, and see the other side of it.
  const goals = !L.v && (L.stage === 'intro' || (L.stage === 'end' && all)) ? [btn(L.mode === 'learn' ? 'Play it against the coach' : 'Defend it against the coach', () => play(L.mode), all ? 'go' : 'btn', 'play'), ...(o.defend ? [L.mode === 'learn' ? btn('Learn to defend against it', () => openLesson(o.id, 'defend'), 'btn', 'shield') : btn('Back to playing it yourself', () => openLesson(o.id, 'learn'), 'btn', 'openings')] : [])] : [];
  $('lessonBtns').replaceChildren(...btns, ...goals); $('lessonBtns').classList.toggle('stack', !running); $('lessonTalk').classList.toggle('free', !running);
  const ideas = w.ideas?.length ? [el('<h3>The ideas</h3>'), (() => { const u = document.createElement('ul'); u.append(...w.ideas.map((x) => { const li = document.createElement('li'); li.textContent = x; return li; })); return u; })()] : [];
  const lines = el('<div class="lines"></div>'); lines.append(...c.lines.map((l, i) => { const mem = d.mem.includes(i), seen = d.seen.includes(i), b = el(`<button class="${i === L.line && L.stage !== 'intro' ? 'on' : ''}"><i class="${mem ? 'mem' : seen ? 'seen' : ''}">${mem ? '★' : seen ? '✓' : i + 1}</i><span></span><small>${mem ? 'from memory' : seen ? 'seen' : ''}</small></button>`); b.querySelector('span').textContent = l.name; b.onclick = () => openLesson(o.id, L.mode, i, seen ? 'recall' : 'learn'); b.title = seen ? 'Play this line from memory' : 'Learn this line'; return b; }));
  const sheet = running || L.stage === 'end' ? [el('<h3>Moves so far</h3>'), (() => { const p = el('<p class="sheet"></p>'); p.textContent = numberedLine(START, S.moves.map((m) => m.san)) || 'None yet'; return p; })()] : [];
  if (L.v) return $('lessonMore').replaceChildren(...sheet);
  // Every variation with a name that belongs here. Many openings have dozens, so the list is closed at first.
  const others = L.stage === 'intro' && L.mode === 'learn' ? variations(o.id) : [], { seen: known, mem: byHeart } = done(o.id, 'named'), count = others.filter((v) => known.includes(shortCode(v.name))).length;
  const more = others.length ? el(`<details class="named" ${L.named ? 'open' : ''}><summary>Named variations <small>${count ? `${count} of ${others.length} seen` : others.length}</small></summary><div class="lines"></div></details>`) : '';
  if (more) { more.ontoggle = () => { L.named ||= more.open; }; more.lastChild.append(...others.map((v) => { const at = shortCode(v.name), b = el(`<button class="${v.name === L.named ? 'on' : ''}"><span></span><small>${byHeart.includes(at) ? 'from memory' : known.includes(at) ? 'seen' : ''}</small></button>`); b.firstChild.textContent = v.label; b.onclick = () => openVariation(o.id, v.name); return b; })); }
  $('lessonMore').replaceChildren(...sheet, ...ideas, el(`<h3>${L.mode === 'learn' ? `Lines, you play ${us === 'w' ? 'White' : 'Black'}` : `Defence lines, you play ${us === 'w' ? 'White' : 'Black'}`}</h3>`), lines, more);
}
const soft = (name) => name.replace(/(Hyper|Konstantino|Counter|Frankenstein-|Weiden)(?=[a-zA-Z])/g, '$1\u00ad'); // where a long name may break on a narrow card
// The list stays until the filter, the search or the look changes.
const built = { key: '', cards: new Map(), stop: null };
const learned = (o) => { // the words below a card, and how much of its bar is full
  const parts = ['learn', 'defend'].filter((m) => o[m]), total = parts.reduce((n, m) => n + course(o.id, m).lines.length, 0), seen = parts.reduce((n, m) => n + done(o.id, m).seen.length, 0);
  return [`${levelName(o)}${o.risky ? ', risky' : ''}, ${seen ? `${seen} of ` : ''}${total} lines`, `${+((100 * seen) / total).toFixed(2)}%`];
};
export function fillOpenings() {
  $('openTalk').innerHTML = `${portrait(COACH)}<div class="say">Pick an opening. I show you every move and tell you why we play it.</div>`;
  const list = $('openList'), find = $('openFind');
  const kinds = { all: ['All', () => true], crowd: ['Crowd favourites', (o) => o.section === 'crowd'], w: ['As White', (o) => o.side === 'w'], b: ['As Black', (o) => o.side === 'b'], easy: ['Easy', (o) => o.level === 1], gambit: ['Gambits', (o) => o.gambit], rare: ['Offbeat', (o) => o.section === 'rare'] };
  if (!kinds[prefs.openings]) prefs.openings = 'all';
  $('openKinds').replaceChildren(...Object.entries(kinds).map(([k, [words]]) => { const b = el(`<button class="${prefs.openings === k ? 'on' : ''}" aria-pressed="${prefs.openings === k}">${words}</button>`); b.onclick = () => { prefs.openings = k; keep(); fillOpenings(); list.scrollTop = 0; }; return b; }));
  const fill = () => {
    const key = JSON.stringify([prefs.openings, find.value, prefs.theme, prefs.pieces]); if (built.key === key) return tellLearned(built.cards, learned);
    built.stop?.(); built.key = key; built.cards = new Map(); const boards = new Map();
    // Lessons found by their own name or lines come first, then those that hold a variation of that name.
    const found = search(find.value), here = LESSONS.filter((o) => kinds[prefs.openings][1](o) && found(o) !== null), own = (o) => found(o) === '';
    const card = (o, moves, name, small, bar, fn) => {
      const b = el(`<button>${mini('8/8/8/8/8/8/8/8')}<div>${soft(name)}</div><small>${small}</small>${bar}</button>`); b.onclick = fn;
      boards.set(b, () => { const g = new Chess(START); let last; for (const m of moves) { const x = g.parse(m); last = uci(x); g.make(x); } b.firstElementChild.outerHTML = mini(g.fen(), o.side === 'b', last); });
      return b;
    };
    const whole = (o) => {
      const [words, full] = learned(o), b = card(o, keyMoves(o), o.name, words, `<span class="prog"><b style="width:${full}"></b></span>`, () => openLesson(o.id, 'learn')); b.dataset.open = o.id; built.cards.set(o, b); return b;
    };
    const group = (name, note, cards) => { const sec = el(`<section class="group"><h3>${name}</h3><p>${note}</p><div class="boards"></div></section>`); sec.lastChild.append(...cards); return sec; };
    const parts = here.filter((o) => !own(o)).flatMap((o) => found(o).map((v) => [o, v])), MOST = 60, groups = SECTIONS.map((s) => [s, here.filter((o) => o.section === s.id && own(o))]).filter(([, l]) => l.length).map(([s, l]) => group(s.name, s.note, l.map(whole)));
    if (parts.length) groups.push(group('Named variations', parts.length > MOST ? `The first ${MOST} of ${parts.length}. Write more of the name to see fewer.` : 'Each belongs to the lesson below its name', parts.slice(0, MOST).map(([o, v]) => { const b = card(o, v.moves.split(' '), v.label, o.name, '', () => openVariation(o.id, v.name)); b.dataset.named = v.name; return b; })));
    list.replaceChildren(...(groups.length ? groups : [el('<p class="lead">No opening by that name here. Try a shorter word, such as “sicil” or “queen”, or choose All.</p>')]));
    built.stop = drawSoon(boards, 4 * Math.ceil(innerHeight / 150));
  };
  find.oninput = fill; fill();
}
// The coach's part in a practice game after a lesson.
export const coachBook = () => (S.lesson && S.turn === S.you ? bookMoves(S.lesson.id, S.lesson.mode, S.moves.map((m) => m.san)) : []);
function lessonLine() { // the lesson line this game followed longest
  const c = course(S.lesson.id, S.lesson.mode), p = S.moves.map((m) => m.san); return c.lines.map((l) => [sharedBy(l.moves, p), l]).sort((a, b) => b[0] - a[0])[0];
}
export function coachHelp(kind) {
  const book = coachBook(), c = course(S.lesson.id, S.lesson.mode);
  if (kind === 'remind' && book.length) return `The lesson move is ${book[0]}. ${whyMove(c, [...S.moves.map((m) => m.san), book[0]])}`.trim();
  return lessonLine()[1].next;
}
const RIGHT = ['That is the lesson move. What comes next?', 'Right. And now?', 'Just as we practised. Your move.', 'Well remembered. Go on.', 'Good. Think of the plan, then move.', 'Exactly. You know this one.', 'That is it. Look at my move and answer it.'];
export function coachNudge() { // true when the coach had something to say about the lesson
  const n = S.moves.length; if (S.turn !== S.you || !n) return false;
  const key = `${S.id} ${n}`; if (talk.nudged === key) return true;
  const { id, mode } = S.lesson, sans = S.moves.map((m) => m.san), mine = S.moves.findLastIndex((m) => m.by === 'you'), before = mine >= 0 ? bookMoves(id, mode, sans.slice(0, mine)) : [];
  if (before.length && !before.includes(sans[mine])) { talk.nudged = key; talk.mood = 'flat'; sayText(`In the lesson we played ${before[0]} here. Now you are on your own, so use the ideas.`); return true; }
  if (coachBook().length) { talk.nudged = key; talk.mood = 'happy'; if (mine >= 0) sayText(RIGHT[(n >> 1) % RIGHT.length]); return true; }
  if (mine >= 0 && before.includes(sans[mine])) { talk.nudged = key; talk.mood = 'joy'; sayText(`That was the lesson, and you knew it. ${lessonLine()[1].next}`); return true; }
  if (mine >= 0 && n > 1 && bookMoves(id, mode, sans.slice(0, n - 1)).length) { talk.nudged = key; return true; }
  return false;
}
