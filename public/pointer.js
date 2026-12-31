// Mouse, touch and keyboard on the board.
import { $, ARROW, boardEl } from './basics.js';
import { FILES, S, arrows, drag, isBlack, live, marks, mine, preview, promoAsk, rdrag, retry, review, sel, set, shown, shownGrid, targets } from './state.js';
import { clearPremoves, commit } from './actions.js';
import { drawArrows, squares } from './drawing.js';
import { draw } from './screens.js';

// Centring can put the board on half a pixel, which softens every edge. One pixel of margin puts it right.
new ResizeObserver(() => { const p = document.querySelector('.play'); p.style.marginLeft = ''; if (p.offsetWidth && Math.abs((p.getBoundingClientRect().x % 1) - .5) < .1) p.style.marginLeft = '1px'; }).observe($('main'));

function under(e) {
  const r = $('squares').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
  if (x < 0 || y < 0 || x > 7 || y > 7) return null;
  return isBlack() ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y);
}
export function carry(e) {
  const r = $('squares').getBoundingClientRect(), s = r.width / 8;
  drag.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px)`;
}
export function hold() { // keeps the held piece on top, also when the board was redrawn in the meantime
  const o = shown.get(drag.sq); if (o && o.el !== drag.el) { drag.el.classList.remove('drag'); drag.el = o.el; }
  drag.el.classList.add('drag'); boardEl.classList.add('carrying');
}
export function endDrag() { if (!drag) return; const { el } = drag; set({ drag: null }); boardEl.classList.remove('carrying'); requestAnimationFrame(() => { if (drag?.el !== el || !drag.moving) el.classList.remove('drag'); }); }
const drawColour = (e) => (e.shiftKey ? ARROW.shift : e.ctrlKey ? ARROW.ctrl : e.altKey ? ARROW.alt : null);
boardEl.addEventListener('contextmenu', (e) => e.preventDefault());
boardEl.addEventListener('pointerdown', (e) => {
  if (!S || preview() || e.target.closest('#promo, #over')) return;
  const sq = under(e); if (!sq) return;
  if (promoAsk) { set({ promoAsk: null }); draw(); return; }
  if (e.button === 2) {
    if (drag) { endDrag(); set({ sel: null }); draw(); return; }
    if (clearPremoves()) return;
    set({ rdrag: { sq, over: sq, colour: drawColour(e) || ARROW.plain, mark: drawColour(e) || '#eb6150' } }); boardEl.setPointerCapture(e.pointerId); return;
  }
  if (e.button) return;
  if (arrows.length || marks.length) set({ arrows: [], marks: [] });
  if (sel && sel !== sq && commit(sel, sq)) return;
  const was = sel;
  if (retry ? targets(sq).length : (live() || S.free) && !S.result && !review && mine(shownGrid().get(sq))) {
    set({ sel: sq }); set({ show: null }); draw();
    set({ drag: { sq, was, el: shown.get(sq).el, x: e.clientX, y: e.clientY, moving: false, over: null } });
    boardEl.setPointerCapture(e.pointerId);
  } else { set({ sel: null }); if (e.pointerType !== 'touch' || !clearPremoves()) draw(); } // a finger has no right button: a tap beside the pieces cancels premoves
});
// Pressing the right button during a left drag arrives as a move with a new button.
boardEl.addEventListener('pointermove', (e) => {
  if (rdrag) { const o = under(e); if (o !== rdrag.over) { rdrag.over = o; drawArrows(); } return; }
  if (!drag) return;
  if (e.buttons & 2) { endDrag(); set({ sel: null }); draw(); return; }
  if (!drag.moving && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
  drag.moving = true; drag.x2 = e.clientX; drag.y2 = e.clientY; hold();
  const o = under(e);
  if (o !== drag.over) { squares[drag.over]?.classList.remove('over'); squares[o]?.classList.add('over'); drag.over = o; }
  carry(e);
});
boardEl.addEventListener('pointerup', (e) => {
  if (document.activeElement?.classList.contains('sq')) document.activeElement.blur(); // no keyboard outline after a click
  if (rdrag) {
    const { sq, over, colour, mark } = rdrag; set({ rdrag: null });
    if (over === sq) { const i = marks.findIndex(([s]) => s === sq), same = i >= 0 && marks[i][1] === mark; if (i >= 0) marks.splice(i, 1); if (!same) marks.push([sq, mark]); }
    else if (over) { const i = arrows.findIndex(([a, b]) => a === sq && b === over), same = i >= 0 && arrows[i][2] === colour; if (i >= 0) arrows.splice(i, 1); if (!same) arrows.push([sq, over, colour]); }
    draw(); return;
  }
  if (!drag) return;
  const d = drag, sq = under(e);
  endDrag();
  if (d.moving) { if (!(sq && sq !== d.sq && commit(d.sq, sq))) { if (sq !== d.sq) set({ sel: null }); draw(); } }
  else { if (d.was === d.sq) set({ sel: null }); draw(); }
});
for (const kind of ['pointercancel', 'lostpointercapture']) boardEl.addEventListener(kind, () => { set({ rdrag: null }); endDrag(); if (S) draw(); });
// Keyboard: Enter or Space on a square. Real clicks are handled above.
boardEl.addEventListener('click', (e) => {
  const sq = e.target.closest('.sq')?.dataset.sq;
  if (!sq || e.detail || !S || preview()) return;
  if (sel && sel !== sq && commit(sel, sq)) return;
  set({ sel: sel !== sq && targets(sq).length ? sq : null }); draw();
});
// The tap that puts the pawn on the last square also clicks what opens under the finger, so only a press that starts here counts.
$('promo').onpointerdown = () => { if (promoAsk) promoAsk.pressed = true; };
$('promo').onclick = (e) => { const t = e.target.closest('button')?.dataset.p, p = promoAsk; if (!t || !p || (e.detail && !p.pressed)) return; set({ promoAsk: null }); p.finish(p.a + p.b + t); };
