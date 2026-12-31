// Opening lessons, and the coach during a practice game after one.
import { COACH } from './bots.js';
import { Chess, START, uci } from './chess.js';
import { describe } from './commentary.js';
import { portrait } from './faces.js';
import { ICON } from './icons.js';
import { LESSONS, SECTIONS, bookMoves, course, lesson as lessonOf, levelName } from './lessons.js';
import { MEET, vary } from './lessons-words.js';
import { search } from './lessons-find.js';
import { $, ARROW, el } from './basics.js';
import { keep, prefs, progress } from './settings.js';
import { G, L, S, drag, myTurn, set } from './state.js';
import { moveSound, sound } from './sound.js';
import { toast } from './actions.js';
import { numberedLine, speakable } from './coach.js';
import { startGame } from './controls.js';
import { endDrill, mini } from './drill.js';
import { endDrag } from './pointer.js';
import { draw, showScreen } from './screens.js';
import { sayText, talk } from './talk.js';

// L: { id, mode, line, i, stage, hint, slip, clean, skip, move }. i counts the moves on the board.
// stage: intro, learn (told and shown), recall (from memory), end (a line is finished).
const done = (id, mode) => progress[`${id} ${mode}`] || { seen: [], mem: [] };
const lineNow = () => course(L.id, L.mode).lines[L.line];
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
export function openLesson(id, mode, line = null, stage = 'learn') { // without a line: the overview
  clearTimeout(lessonTimer); endDrill();
  if (!L && G?.clock && !G.result && G.moves.length > 1) toast('Your game clock keeps running during the lesson.');
  set({ at: null, review: null, retry: null, premoves: [], sent: null, show: null, sel: null, promoAsk: null, arrows: [], marks: [], flipped: false, from: null });
  set({ screen: 'lesson' }); showScreen();
  if (line === null) { set({ L: { id, mode, line: 0, i: 0, stage: 'intro' } }); place2(keyMoves(lessonOf(id))); draw(); return; }
  const lines = course(id, mode).lines;
  set({ L: { id, mode, line, i: 0, stage, hint: 0, slip: '', clean: true } });
  // A line that starts like an earlier one is played up to the point where they part.
  L.skip = stage === 'learn' ? Math.max(0, ...lines.slice(0, line).map((l) => sharedBy(l.moves, lines[line].moves))) : 0;
  L.parted = L.skip; if (L.skip < 2) L.skip = L.parted = 0;
  place2([]); draw(); lessonTimer = setTimeout(lessonStep, L.skip ? 500 : 250);
}
export function endLesson() { if (!L) return; clearTimeout(lessonTimer); set({ L: null }); set({ S: G }); set({ at: null, show: null, sel: null }); if (drag) endDrag(); }
function lessonAt(i) { L.i = i; L.hint = 0; L.slip = ''; place2(lineNow().moves.slice(0, i)); }
function lessonStep() { // the other side's move, or the end of the line
  const { moves } = lineNow();
  if (L.skip && L.i < L.skip) { lessonAt(L.i + 1); tapFor(); if (L.i >= L.skip) { L.skip = 0; lessonAt(L.i); } draw(); lessonTimer = setTimeout(lessonStep, L.skip ? 230 : 700); return; }
  if (L.i >= moves.length) {
    const d = progress[`${L.id} ${L.mode}`] = done(L.id, L.mode), key = L.stage === 'recall' ? (L.clean ? 'mem' : null) : 'seen';
    L.was = L.stage; L.stage = 'end'; place2(moves); if (key && !d[key].includes(L.line)) d[key].push(L.line);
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
export function lessonShow() { if (L.stage === 'end' || L.stage === 'intro' || !myTurn()) return; L.clean = false; lessonMove(uci(new Chess(S.fens.at(-1)).parse(lineNow().moves[L.i]))); }
export function lessonHint() { if (L.stage !== 'recall' || !myTurn()) return; L.hint = Math.min(2, L.hint + 1); L.clean = false; draw(); }
const wanted = () => (L && ['learn', 'recall'].includes(L.stage) && S.turn === S.you && L.i < lineNow().moves.length ? uci(new Chess(S.fens.at(-1)).parse(lineNow().moves[L.i])) : null);
export function lessonArrows() { const w = wanted(); return w && (L.stage === 'learn' || L.hint > 1) ? [[w.slice(0, 2), w.slice(2, 4), ARROW.best, .9]] : []; }
export function lessonMarks() { const w = L && L.stage === 'recall' && L.hint === 1 && wanted(); return w ? [w.slice(0, 2)] : []; }
// Why the last of these moves is played: the lesson's own words, or what the position shows.
function whyMove(c, moves) {
  const said = c.note(moves); if (said) return said;
  const g = new Chess(START), last = moves.length - 1; let prev; for (let k = 0; k < last; k++) { const x = g.parse(moves[k]); prev = moves[k].includes('x') ? uci(x) : undefined; g.make(x); }
  return vary(describe(g.fen(), uci(g.parse(moves[last])), c.side === 'w' ? 0 : 1, prev), moves.join()).replace(/'/g, '’');
}
const why = (i) => whyMove(course(L.id, L.mode), lineNow().moves.slice(0, i + 1));
function lessonWords() { // { head, text: [html-free paragraphs], mood }
  const o = lessonOf(L.id), c = course(L.id, L.mode), l = lineNow(), n = c.lines.length, us = c.side === 'w' ? 'White' : 'Black';
  if (L.stage === 'intro') return L.mode === 'learn' ? { head: `You play ${us}`, text: [o.about], ideas: o.ideas } : { head: `Meeting it as ${us}`, text: [MEET[o.id]], ideas: [] };
  if (L.stage === 'end') {
    const d = done(L.id, L.mode), all = d.seen.length >= n;
    return { head: L.was === 'recall' ? (L.clean ? 'All from memory!' : 'You got there') : 'Line complete', mood: 'joy', text: [l.next, ...(L.was === 'recall' && !L.clean ? ['You needed a little help. Try it once more to make it stick.'] : all && L.was === 'learn' ? [L.mode === 'learn' ? 'You have seen every line of this opening. Play it against me, or learn how to defend against it.' : 'You have seen every line. Now try it against me.'] : [])] };
  }
  const i = L.i, prev = i - 1, text = [];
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
  text.push(`Play ${S2(i)}. ${why(i)}`);
  return { head: l.name, text, last: true };
}
const S2 = (i) => lineNow().moves[i];
export function drawLesson() {
  const o = lessonOf(L.id), c = course(L.id, L.mode), d = done(L.id, L.mode), w = lessonWords(), face2 = $('lessonFace'), us = c.side;
  if (!face2.firstChild) face2.innerHTML = portrait(COACH); face2.firstChild.dataset.mood = w.mood || 'happy';
  const key = JSON.stringify([L.stage, L.line, L.i, w, d, L.hint]); if ($('lessonSay').dataset.key === key) return;
  const fresh = $('lessonSay').dataset.text !== w.text.join(); $('lessonSay').dataset.key = key; $('lessonSay').dataset.text = w.text.join();
  const say2 = $('lessonSay'); say2.replaceChildren(el('<h2></h2>'), ...w.text.filter(Boolean).map((t, i) => { const p = document.createElement('p'); p.textContent = t; if (w.last && i === w.text.length - 1) p.className = 'now'; return p; })); say2.firstChild.textContent = w.head;
  if (fresh) { document.querySelector('[data-name=lesson] .flow').scrollTop = 0; // new words start at the top, also when a button further down was pressed
    say2.style.animation = 'none'; void say2.offsetWidth; say2.style.animation = ''; face2.firstChild.toggleAttribute('data-talking', true); clearTimeout(L.mouth); L.mouth = setTimeout(() => face2.firstChild?.removeAttribute('data-talking'), Math.min(2200, 300 + w.text.join('').length * 16)); if (prefs.voice && window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(speakable(w.text.join(' ')))); } }
  const btn = (words, fn, cls = 'btn', i = '') => { const b = el(`<button class="${cls}">${i && ICON[i]}<span></span></button>`); b.lastChild.textContent = words; b.onclick = fn; return b; };
  const total = lineNow().moves.length, running = ['learn', 'recall'].includes(L.stage), all = d.seen.length >= c.lines.length;
  $('lessonBar').hidden = L.stage === 'intro'; $('lessonBar').firstChild.style.width = `${(100 * (L.stage === 'end' ? total : L.i)) / total}%`;
  const next = c.lines.findIndex((_, i) => i > L.line && !d.seen.includes(i)), first = c.lines.findIndex((_, i) => !d.seen.includes(i)), go2 = next >= 0 ? next : first;
  const play = (mode) => startGame('coach', course(o.id, mode).side, { lesson: { id: o.id, mode } });
  const btns = running ? [btn('Back', lessonBack, 'btn', 'prev'), L.stage === 'learn' || L.hint > 1 ? btn('Play it for me', lessonShow, 'btn', 'next') : btn(L.hint ? 'Show the move' : 'Hint', lessonHint, 'btn', 'bulb')]
    : L.stage === 'end' ? [...(L.was === 'recall' && !L.clean ? [btn('Try again from memory', () => openLesson(o.id, L.mode, L.line, 'recall'), 'go')] : go2 >= 0 ? [btn(`Next: ${c.lines[go2].name}`, () => openLesson(o.id, L.mode, go2), 'go')] : []),
        ...(L.was === 'learn' ? [btn('Do it from memory', () => openLesson(o.id, L.mode, L.line, 'recall'), go2 >= 0 ? 'btn' : 'btn')] : [])]
      : [btn(all ? 'Go through it again' : d.seen.length ? 'Continue learning' : L.mode === 'learn' ? 'Start the lesson' : 'Start the defence', () => openLesson(o.id, L.mode, all ? 0 : first), all ? 'btn' : 'go')];
  // Once every line has been seen: play it for real, and see the other side of it.
  const goals = L.stage === 'intro' || (L.stage === 'end' && all) ? [btn(L.mode === 'learn' ? 'Play it against the coach' : 'Defend it against the coach', () => play(L.mode), all ? 'go' : 'btn', 'play'), ...(o.defend ? [L.mode === 'learn' ? btn('Learn to defend against it', () => openLesson(o.id, 'defend'), 'btn', 'shield') : btn('Back to playing it yourself', () => openLesson(o.id, 'learn'), 'btn', 'openings')] : [])] : [];
  $('lessonBtns').replaceChildren(...btns, ...goals); $('lessonBtns').classList.toggle('stack', !running); $('lessonTalk').classList.toggle('free', !running);
  const ideas = w.ideas?.length ? [el('<h3>The ideas</h3>'), (() => { const u = document.createElement('ul'); u.append(...w.ideas.map((x) => { const li = document.createElement('li'); li.textContent = x; return li; })); return u; })()] : [];
  const lines = el('<div class="lines"></div>'); lines.append(...c.lines.map((l, i) => { const mem = d.mem.includes(i), seen = d.seen.includes(i), b = el(`<button class="${i === L.line && L.stage !== 'intro' ? 'on' : ''}"><i class="${mem ? 'mem' : seen ? 'seen' : ''}">${mem ? '★' : seen ? '✓' : i + 1}</i><span></span><small>${mem ? 'from memory' : seen ? 'seen' : ''}</small></button>`); b.querySelector('span').textContent = l.name; b.onclick = () => openLesson(o.id, L.mode, i, seen ? 'recall' : 'learn'); b.title = seen ? 'Play this line from memory' : 'Learn this line'; return b; }));
  const sheet = running || L.stage === 'end' ? [el('<h3>Moves so far</h3>'), (() => { const p = el('<p class="sheet"></p>'); p.textContent = numberedLine(START, S.moves.map((m) => m.san)) || 'None yet'; return p; })()] : [];
  $('lessonMore').replaceChildren(...sheet, ...ideas, el(`<h3>${L.mode === 'learn' ? `Lines, you play ${us === 'w' ? 'White' : 'Black'}` : `Defence lines, you play ${us === 'w' ? 'White' : 'Black'}`}</h3>`), lines);
}
const soft = (name) => name.replace(/(Hyper|Konstantino|Counter|Frankenstein-|Weiden)(?=[a-zA-Z])/g, '$1\u00ad'); // where a long name may break on a narrow card
export function fillOpenings() {
  $('openTalk').innerHTML = `${portrait(COACH)}<div class="say">Pick an opening. I show you every move and tell you why we play it.</div>`;
  const list = $('openList'), find = $('openFind');
  const kinds = { all: ['All', () => true], crowd: ['Crowd favourites', (o) => o.section === 'crowd'], w: ['As White', (o) => o.side === 'w'], b: ['As Black', (o) => o.side === 'b'], easy: ['Easy', (o) => o.level === 1], gambit: ['Gambits', (o) => o.gambit], rare: ['Offbeat', (o) => o.section === 'rare'] };
  if (!kinds[prefs.openings]) prefs.openings = 'all';
  $('openKinds').replaceChildren(...Object.entries(kinds).map(([k, [words]]) => { const b = el(`<button class="${prefs.openings === k ? 'on' : ''}" aria-pressed="${prefs.openings === k}">${words}</button>`); b.onclick = () => { prefs.openings = k; keep(); fillOpenings(); list.scrollTop = 0; }; return b; }));
  const fill = () => {
    // Lessons found by their own name or lines come first, then those that hold a variation of that name.
    const found = search(find.value), here = LESSONS.filter((o) => kinds[prefs.openings][1](o) && found(o) !== null), own = (o) => found(o) === '';
    const groups = [...SECTIONS.map((s) => [s, here.filter((o) => o.section === s.id && own(o))]), [{ name: 'Among the variations', note: 'These lessons teach the opening it belongs to' }, here.filter((o) => !own(o))]].filter(([, l]) => l.length);
    list.replaceChildren(...(groups.length ? groups.map(([s, l]) => {
      const sec = el(`<section class="group"><h3>${s.name}</h3><p>${s.note}</p><div class="boards"></div></section>`);
      sec.lastChild.append(...l.map((o) => {
        const g = new Chess(START); let last; for (const m of keyMoves(o)) { const x = g.parse(m); last = uci(x); g.make(x); }
        const parts = ['learn', 'defend'].filter((m) => o[m]), total = parts.reduce((n, m) => n + course(o.id, m).lines.length, 0), seen = parts.reduce((n, m) => n + done(o.id, m).seen.length, 0);
        const other = found(o);
        const b = el(`<button data-open="${o.id}">${mini(g.fen(), o.side === 'b', last)}<div>${soft(o.name)}</div><small>${other ? `${other[0].split(': ').at(-1)}${other.length > 1 ? ` and ${other.length - 1} more` : ''}` : `${levelName(o)}${o.risky ? ', risky' : ''}${seen ? `, ${seen} of ${total} lines` : `, ${total} lines`}`}</small><span class="prog"><b style="width:${(100 * seen) / total}%"></b></span></button>`);
        b.onclick = () => openLesson(o.id, 'learn'); return b;
      }));
      return sec;
    }) : [el('<p class="lead">No opening by that name here. Try a shorter word, such as “sicil” or “queen”, or choose All.</p>')]));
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
