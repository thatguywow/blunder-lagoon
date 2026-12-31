// What the coach says about a move, and the engine lines.
import { COACH } from './bots.js';
import { portrait } from './faces.js';
import { ICON } from './icons.js';
import { $, ARROW, BAD, cap, icon, paint, pct, verdict, weak } from './basics.js';
import { prefs } from './settings.js';
import { S, live, phone, ply, preview, retry, review, rival, set, show, spoken, touch, turnAt } from './state.js';
import { go, riding, takeBack } from './controls.js';
import { graded } from './drawing.js';
import { practise, retryWords, sideLabel } from './recap.js';
import { draw } from './screens.js';

export const reasonText = (r) => (!r.reason || r.score === '*' ? '' : r.reason === 'stalemate' ? 'Stalemate.' : /^(same|fifty|not)/.test(r.reason) ? cap(r.reason) + '.' : `${r.reason.startsWith('time') ? 'On' : 'By'} ${r.reason}.`);
// What the coach says now: { icon, head, text: [paragraphs], buttons: [[label, action, main?, icon?]] }
const lookingBack = () => !live() && !preview() && !review && !retry && !S.result && !S.free && !S.idle; // at an earlier position of a running game
function coach() {
  const c = coachWords();
  if (lookingBack()) c.buttons = [['Resume', () => go(1e9), true, 'next'], ...(c.buttons || [])];
  return c;
}
function coachWords() {
  if (retry) return retryWords();
  if (review === 'summary') return S.summary ? { head: 'Game review', text: [S.summary.text] } : { head: 'Going through your game', text: ['I look at every position with Stockfish, then we talk about it.'], busy: true };
  if (S.free) return boardWords();
  if (S.result && live() && !review) {
    const r = S.result, head = r.score === '*' ? 'Unfinished game' : r.score === '1/2-1/2' ? 'Draw' : (r.score === '1-0') === (S.you === 'w') ? 'You won' : `${rival().name} won`;
    return { head, text: [reasonText(r) + (S.summary && S.summary.you.accuracy != null ? ` Your accuracy ${pct(S.summary.you.accuracy)}${S.summary.rival.accuracy == null ? '' : `, ${rival().name} ${pct(S.summary.rival.accuracy)}`}.` : '')] };
  }
  const i = show?.best ? show.of : graded(), m = S.moves[i], g = m && S.grades[i];
  if (!m) return !live() ? startWords()
    : S.turn === S.you ? { head: 'Your move', text: [show?.text || `Drag a piece, or ${touch.matches ? 'tap' : 'click'} it and then a square.`] } : { head: `${rival().name} starts`, text: [] };
  if (!prefs.grades && !review) return { head: !live() ? m.san : S.turn === S.you ? 'Your move' : `${rival().name} is thinking`, text: show?.text ? [show.text] : [] };
  if (!g) return { head: `Checking ${m.san}`, text: [] };
  const out = { cls: g.cls, e: S.evals[i + 1], head: `${m.san} ${verdict(g, m)}`, text: [g.text], buttons: [] };
  if (live() && !review) { // while playing: do not give the better move away, and add a word on the reply
    const j = S.moves.length - 1, r = S.moves[j], rg = S.grades[j];
    if (r.by === 'rival' && j > i) out.text.push(!rg ? `${rival().name} played ${r.san}.` : weak(rg) && rg.cls !== 'inaccuracy' ? `${rival().name} played ${r.san}, and that is a ${rg.cls}. ${rg.clue || ''} Can you find the best answer?`.replace('  ', ' ') : `${rg.text.startsWith(rival().name) ? `Then came ${r.san}` : `${rival().name} played ${r.san}`}. ${rg.text}`);
    if (weak(g)) out.buttons.push(['Try again', takeBack]);
  } else if (g.tip && !g.text.includes('Try ')) out.text.push(g.tip); // the coach just named good moves
  if (show?.text) out.text = [show.text];
  if (!['best', 'brilliant', 'great', 'forced', 'book'].includes(g.cls) && !show?.best) out.buttons.push(['Show best', () => showBest(i)]);
  if (review) {
    if (m.by === 'you' && weak(g)) out.buttons.push(['Retry', () => practise(i)]);
  }
  return out;
}
function startWords() { // before the first move
  const key = S.summary?.key || [], mine = key.filter((i) => S.moves[i].by === 'you' && weak(S.grades[i])).length;
  return { head: 'Start of the game', text: review ? [`${S.opening ? `The opening is the ${S.opening}. ` : ''}${key.length ? `${key.length === 1 ? 'One key move' : `${key.length} key moves`} to look at${mine ? `, ${mine} of them yours to improve` : ''}.` : 'No single move decided this game.'}`, key.length ? 'Go move by move with Next, or straight to the next key move.' : 'Go move by move with Next.'] : [] };
}
function boardWords() { // on an analysis board
  const m = S.moves[ply() - 1], g = m && S.grades[ply() - 1], e = S.evals[ply()], side = turnAt() === 'w' ? 'White' : 'Black';
  const where = !e ? 'Looking at the position.' : !e.top.length ? (e.won ? `Checkmate. ${e.won === 'w' ? 'White' : 'Black'} has won.` : 'The game is drawn here.') : `${{ level: 'The position is level' }[sideLabel(e)] || sideLabel(e).replace(' better', ' is better')}. The best move is ${e.top[0].line[0]}.`;
  return g ? { cls: g.cls, e, head: `${m.san} ${verdict(g, m)}`, text: e?.won ? [where] : [g.text, g.tip, where] } : { e, head: e && !e.top.length ? 'The end' : `${side} to move`, text: [where, ...(S.moves.length ? [] : ['Move the pieces of both sides to try ideas.'])] };
}
function drawBusy(on) { // how far the check of a whole game has come
  const box = $('busy'); box.hidden = !on; if (!on) return;
  const n = S.evals.filter(Boolean).length, all = S.evals.length; box.style.setProperty('--done', n / all);
  box.setAttribute('aria-valuenow', Math.round(100 * n / all)); box.lastElementChild.textContent = `${n} of ${all} positions`;
}
export function drawCoach() {
  if (riding) return; // the words change on arrival
  const c = coach(), box = $('coach'), mood = BAD.includes(c.cls) ? 'worried' : ['best', 'brilliant', 'great'].includes(c.cls) ? 'joy' : 'happy';
  if (!$('coachFace').firstChild) $('coachFace').innerHTML = portrait(COACH);
  $('coachFace').firstChild.dataset.mood = mood;
  drawBusy(c.busy);
  const key = JSON.stringify([c.cls, c.head, c.text, (c.buttons || []).map((b) => b[0]), c.e, c.busy ? 0 : ply(), retry?.i]);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  if (box.dataset.about !== `${c.head} ${show?.of}`) { box.dataset.about = `${c.head} ${show?.of}`; if (phone.matches) $('flow').scrollTop = 0; } // new words start at the top
  $('coachIcon').innerHTML = c.cls ? icon(c.cls) : ''; $('coachHead').textContent = c.head;
  const chip = $('chip'); chip.hidden = !c.e; if (c.e) { chip.textContent = signed(c.e); chip.className = whiteBetter(c.e) ? '' : 'b'; }
  const t = $('coachText'); t.classList.remove('fresh'); void t.offsetWidth; t.classList.add('fresh');
  t.replaceChildren(...c.text.filter(Boolean).map((x) => { const p = document.createElement('p'); p.textContent = x.replace(/(\d\.(?:\.\.)?) (?=[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O)/g, '$1\u00a0'); return p; })); // a move stays with its number
  $('coachBtns').classList.toggle('resume', lookingBack());
  $('coachBtns').replaceChildren(...(c.buttons || []).map(([label, fn, main, i]) => { const b = document.createElement('button'); b.textContent = label; if (i) b.insertAdjacentHTML('beforeend', ICON[i]); b.onclick = fn; b.className = main ? 'go' : 'btn'; return b; }));
  if (prefs.voice && c.cls && window.speechSynthesis) {
    const words = [c.head, ...c.text].join('. ').replace(/\.\./g, '.');
    const more = spoken && words.startsWith(spoken) ? words.slice(spoken.length) : null; // the comment grew: read only the new part, after the rest
    if (more !== '') { set({ spoken: words }); if (more === null) speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(speakable(more ?? words).trim())); }
  }
}
const whiteBetter = (e) => (e.won ? e.won === 'w' : e.mate !== undefined ? e.mate > 0 : e.cp >= 0);
const signed = (e) => (e.won ? '#' : e.mate !== undefined ? `${e.mate > 0 ? '+' : '-'}M${Math.abs(e.mate)}` : `${e.cp > 0 ? '+' : e.cp < 0 ? '-' : ''}${(Math.abs(e.cp) / 100).toFixed(2)}`);
export function numberedLine(fen, sans, gap = '\u00a0') { // "8... Qa5+ 9. Bd2 Qb5", with a gap that keeps a number and its move on one line
  let [, turn, , , , n] = fen.split(' ');
  return sans.map((s, i) => { const w = turn === 'w', out = w ? `${n}.${gap}${s}` : (i ? s : `${n}...${gap}${s}`); if (!w) n++; turn = w ? 'b' : 'w'; return out; }).join(' ');
}
export function drawEngine() {
  const e = S.evals[ply()], box = $('engine'); box.hidden = !(prefs.engine || S.free) || review === 'summary' || riding || (!!retry && !retry.note?.ok) || (!!e && !e.top.length); // nothing to say after mate, and otherwise the lines would give the answer away
  if (box.hidden) return;
  const html = `<header><span>Stockfish 19</span><span>${e?.depth ? `depth ${e.depth}` : e ? '' : 'thinking'}</span></header>` + (e?.top || []).map((t) => `<p><b class="${whiteBetter(t) ? '' : 'b'}">${signed(t)}</b><span>${numberedLine(S.fens[ply()], t.line)}</span></p>`).join('');
  paint(box, html);
}
// "Nxf7+" read aloud as "knight takes f7, check".
export function speakable(t) {
  const P = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' };
  return t.replace(/(^|\s)\d+\.(?:\.\.)? (?=[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O)/g, '$1') // move numbers
    .replace(/O-O-O/g, 'castling long').replace(/O-O/g, 'castling')
    .replace(/\b([KQRBN])([a-h]?[1-8]?)(x?)([a-h][1-8])/g, (_, p, d, x, to) => `${P[p]} ${d ? d + ' ' : ''}${x ? 'takes ' : ''}${to}`)
    .replace(/\b([a-h])x([a-h][1-8])/g, '$1 takes $2').replace(/=([QRBN])/g, (_, p) => ` promotes to ${P[p]}`).replace(/\+/g, ', check').replace(/#/g, ', checkmate');
}
export function showBest(i) {
  const g = S.grades[i]; if (!g) return;
  const inReview = review; go(i); set({ review: inReview });
  set({ show: { best: true, arrows: [[g.best.uci.slice(0, 2), g.best.uci.slice(2, 4), ARROW.best]] } });
  const line = g.best.line.slice(0, 6).join(' ');
  show.text = `${g.tip || `Best was ${g.best.san}.`} The line goes ${line}.`; show.of = i; draw();
}
