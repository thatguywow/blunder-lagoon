// Starts the page and follows the game on the server. The parts are in the files imported here.
import { bot as botOf } from './bots.js';
import { line as speak } from './chat.js';
import { $ } from './basics.js';
import { kept, prefs, stored } from './settings.js';
import { D, G, L, S, at, drag, mine, picking, playerOf, ply, preview, screen, sel, set, show, shownGrid } from './state.js';
import { moveSound, sound } from './sound.js';
import { runPremove, toast } from './actions.js';
import { reasonText } from './coach.js';
import { arrange } from './controls.js';
import { readImport } from './imports.js';
import { FILL, freshAccuracy } from './menus.js';
import { endDrag } from './pointer.js';
import { applyPrefs, draw, drawOver, open, redrawPieces } from './screens.js';
import { listen, greet, say, talk } from './talk.js';
import './drawing.js';
import './recap.js';
import './drill.js';
import './lesson.js';

applyPrefs(); arrange(); readImport();
const events = new EventSource('/api/events');
let lost = false;
events.onmessage = (e) => {
  const old = G; set({ G: JSON.parse(e.data) }); set({ clockAt: performance.now() });
  // The clock can run out while another page is open.
  if (old && !G.free && old.id === G.id && G.result && !old.result && (L || D || screen !== 'game')) {
    const { score } = G.result, who = playerOf(G).name, ended = score === '1/2-1/2' ? `Your game against ${who} is a draw.` : (score === '1-0') === (G.you === 'w') ? `You won against ${who}.` : `${who} won your game.`;
    setTimeout(() => toast(`${ended} ${reasonText(G.result)}`, false, () => { set({ overFor: G.id }); open('game'); }, 'See the game'), 50);
  }
  if (L || D) { if (lost) { lost = false; toast(''); } return; }
  set({ S: G });
  if (lost) { lost = false; toast(''); }
  if (show?.of !== undefined && ply() !== show.of) set({ show: null });
  if (S.moves.length || (old && old.id !== S.id && !S.idle)) set({ begun: S.id });
  const fresh = !!old && old.id !== S.id, back = !!old && !fresh && !S.free && S.moves.length < old.moves.length;
  if (!old || old.pos !== S.pos) {
    set({ sent: null, show: null, hintStep: 0, retry: null });
    if (fresh || back || S.result) set({ premoves: [], promoAsk: null });
    if (fresh) { set({ flipped: false, drawnPly: null, review: null, hurried: false, overFor: '' }); Object.assign(talk, { text: '', mine: '', mood: 'happy', spoke: -9, seen: '' }); }
    if (back) set({ review: null, overFor: '' });
    if (fresh || back) { set({ at: null, sel: null }); if (drag) endDrag(); }
    if (S.moves.length !== old?.moves.length) set({ arrows: [], marks: [] });
    if (old && !fresh && !S.free && S.moves.length > old.moves.length) moveSound(S.moves.at(-1).san);
    if (old && !fresh && S.result && !old.result) { sound('end'); const { id } = S; setTimeout(() => { if (S.id !== id) return; set({ overFor: id }); drawOver(); }, 700); } // another game may be open by then
    // A piece picked up for a premove stays in hand when the turn arrives, unless it was taken.
    if (sel && !mine(shownGrid().get(sel))) { set({ sel: null }); if (drag) endDrag(); }
    if (at !== null && at >= S.fens.length - 1) set({ at: null });
  }
  if (!old) { // first look: a running game goes on, otherwise choose an opponent
    if (S.idle || (!S.moves.length && !S.free)) { set({ screen: 'bots' }); FILL.bots(); } else if (!S.result && !S.free) talk.text = prefs.chat ? speak(botOf(S.bot), 'fill', talk) : '';
  }
  draw();
  if (S.idle) { set({ from: null }); if (screen === 'game') open('bots'); } // its game was deleted: the board is empty and the page stays where it is
  else if (S.free) { /* no opponent to talk */ } else if (fresh && !S.result) { set({ screen: 'game', from: null }); if (S.moves.length < 9) greet(); draw(); } else if (back) say('undo'); else if ((old || S.result) && !preview()) listen(old);
  if (screen === 'games' && old && S.result && !old.result) FILL.games();
  if (screen === 'practice' && old && old.id !== S.id) FILL.practice();
  runPremove();
  $('loading')?.remove(); // the page is complete now
};
events.addEventListener('checked', (e) => { set({ checks: JSON.parse(e.data).checking }); if (screen === 'practice' || screen === 'stats') FILL[screen](); else if (screen === 'games' && !picking) freshAccuracy(); });
events.addEventListener('settings', (e) => { // changed on another page
  let other = false; const news = JSON.parse(e.data);
  for (const part in news) for (const k in news[part]) { const j = JSON.stringify(news[part][k]); if (stored[part][k] === j) continue; stored[part][k] = j; kept[part][k] = news[part][k]; other = true; }
  if (!other || !S) return;
  applyPrefs(); redrawPieces(); $('coach').dataset.key = ''; draw(); if (screen === 'settings') FILL.settings();
});
events.onerror = () => { lost = true; toast('Lost the chess server. Trying again.', true); };
