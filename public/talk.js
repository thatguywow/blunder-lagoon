// The bot's side of the conversation.
import { answers, greeting, line as speak, moment, reply } from './chat.js';
import { portrait } from './faces.js';
import { $ } from './basics.js';
import { prefs } from './settings.js';
import { S, phone, rival } from './state.js';
import { coachBook, coachHelp, coachNudge } from './lesson.js';

export const talk = { text: '', mine: '', typing: false, mood: 'happy', used: [], spoke: -9, seen: '', timer: 0 };
function chatDone(text) {
  talk.typing = false; talk.text = text; drawChat();
  const av = $('chat').querySelector('.av'); if (!av) return;
  av.toggleAttribute('data-talking', true); clearTimeout(talk.mouth); talk.mouth = setTimeout(() => av.removeAttribute('data-talking'), Math.min(2400, 350 + text.length * 32));
}
export function sayText(text, asked) {
  if (!prefs.chat) return;
  clearTimeout(talk.timer); if (!asked) talk.mine = '';
  talk.typing = true; talk.spoke = S.moves.length; drawChat();
  talk.timer = setTimeout(() => chatDone(text), Math.min(1300, 420 + text.length * 9));
}
// In a game that left the lesson before it was put aside, there are no more learned moves to play.
export const greet = () => sayText(S.lesson && S.moves.length > 1 && S.turn === S.you && !coachBook().length ? 'Let us go on where we stopped. Use the ideas of the opening.' : greeting(rival(), S.past));
export const say = (kind, more = {}) => sayText(speak(rival(), kind, { used: talk.used, ...more }));
function ask(words, kind) {
  talk.mine = words;
  if (kind === 'remind' || kind === 'plan') return sayText(coachHelp(kind), true);
  sayText(reply(S, rival(), kind, { used: talk.used }), true);
}
// Speaks about a finished exchange once both moves are rated, or at the latest when the next move is made.
export function listen(old) {
  if (S.guest || S.free) return;
  const n = S.moves.length, last = S.moves[n - 1];
  if (S.lesson && !S.result && coachNudge()) return;
  if (S.result) {
    if (!old?.result || old.id !== S.id) { const draw = S.result.score === '1/2-1/2', won = (S.result.score === '1-0') === (S.you === 'w'); talk.mood = draw ? 'happy' : won ? 'beaten' : 'triumph'; talk.seen = ''; say(draw ? 'draw' : won ? 'lose' : 'win'); }
    return;
  }
  const j = last?.by === 'rival' ? n - 1 : n - 2, key = `${S.id} ${j}`;
  if (j < 1 || talk.seen === key || S.moves[j]?.by !== 'rival' || S.moves[j - 1]?.by !== 'you' || !S.grades[j - 1] || (!S.grades[j] && j === n - 1)) return;
  talk.seen = key;
  const m = moment(S, j, rival()); talk.mood = m.mood; drawChat();
  if (Math.random() < m.weight && (m.weight === 1 || n - talk.spoke >= 3)) say(m.kind, { p: m.p });
}
export function talkBox(r, text, big) { // portrait and bubble for the choosing screens
  return `${portrait(r)}<div class="say">${text}</div>${big ? `<div class="about"><strong>${r.name}</strong><span>${r.rating || ''}</span><p>${r.about}</p></div>` : ''}`;
}
export function drawChat() {
  const quiet = !prefs.chat || !!S.guest || !!S.free; $('chat').hidden = quiet; $('chips').hidden = quiet;
  if (quiet) return;
  const r = rival(), box = $('chat'), quick = !prefs.chat ? [] : S.lesson && !S.result ? [...(coachBook().length ? [['Remind me', 'remind']] : []), ['What is the plan?', 'plan'], ['Any advice?', 'advice']] : answers(S), key = [r.id, talk.text, talk.mine, talk.typing, quick.map((q) => q[0]), prefs.chat].join('|');
  if (box.dataset.bot !== r.id) { box.dataset.bot = r.id; box.dataset.key = ''; box.innerHTML = portrait(r) + '<div class="col" role="log"></div>'; }
  box.toggleAttribute('data-coach', !!S.lesson);
  const av = box.querySelector('.av'); av.dataset.mood = talk.mood; av.toggleAttribute('data-think', !S.result && S.turn !== S.you);
  if (box.dataset.key === key) return;
  const before = box.dataset.said, said = talk.typing ? '…' : talk.text; box.dataset.key = key; box.dataset.said = said + talk.mine;
  const col = box.querySelector('.col'), bubble = (cls, html) => { const d = document.createElement('div'); d.className = 'say ' + cls; if (typeof html === 'string') d.textContent = html; else d.append(html); return d; };
  if (before !== box.dataset.said || !col.children.length) {
    const dots = document.createElement('div'); dots.className = 'typing'; dots.innerHTML = '<b></b><b></b><b></b>';
    col.replaceChildren(...(talk.mine ? [bubble('mine', talk.mine)] : []), ...(!prefs.chat ? [] : talk.typing ? [bubble('', dots)] : talk.text ? [bubble('', talk.text)] : []));
    // On a phone the chat keeps its height, so the board stays put: a long answer gets smaller letters, and if that is not enough it takes the place of the player's words.
    const full = () => phone.matches && [...col.children].some((d) => d.offsetHeight > col.clientHeight);
    const fit = () => { col.classList.remove('long'); if (full()) col.classList.add('long'); return !full(); };
    if (!fit() && col.querySelector('.mine')) { col.querySelector('.mine').remove(); fit(); }
  }
  $('chips').replaceChildren(...quick.map(([words, kind]) => { const b = document.createElement('button'); b.textContent = words; b.onclick = () => ask(words, kind); return b; }));
}
