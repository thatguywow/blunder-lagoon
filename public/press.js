// A press counts when it began and ended on the same button. The browser decides that by what lies
// under the finger when it is lifted, and by then the button may have sprung back up or have been
// drawn anew (a comment that arrived, for example). It then gives the click to whatever is around
// the button, or to nothing, and the player has to press again.
export const same = (a, b) => !!a && !!b && (a === b || (a.id ? a.id === b.id : !b.id && a.className === b.className && a.textContent === b.textContent));
export function keepPresses(page = window) {
  let down = null, up = null, late = 0, done = null; // done: pressed for the player, so a click that comes after all is one too many
  const button = (e) => e.target.closest?.('button') || null, forget = () => { clearTimeout(late); down = up = null; };
  const press = (b) => { forget(); if (b.isConnected && !b.disabled) b.click(); };
  page.addEventListener('pointerdown', (e) => { forget(); done = null; if (e.isPrimary && !e.button) down = button(e); }, true);
  page.addEventListener('pointercancel', forget, true);
  page.addEventListener('pointerup', (e) => {
    up = down && button(e); if (!same(down, up)) return forget();
    if (!down.isConnected) { const b = up.isConnected ? up : null; late = setTimeout(() => { if (b) { press(b); done = b; } else forget(); }, 60); } // it may be that no click comes at all
  }, true);
  page.addEventListener('click', (e) => {
    if (e.isTrusted && done) { const twice = same(button(e), done); done = null; if (twice) return e.stopImmediatePropagation(); }
    const b = up; if (!b || !e.isTrusted) return;
    if (button(e)) return forget(); // as it should be
    if (e.target.contains?.(b)) press(b); else forget();
  }, true);
}
