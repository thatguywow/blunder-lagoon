// A long list of cards with small boards. Building it is a lot of work, so it stays, and only what is new changes.

// Draws the boards of the first screen at once, then whatever comes near the screen, and the others as soon as the page
// has nothing else to do. todo: a function for each card that draws its board. Returns what stops it.
export function drawSoon(todo, first, { Watch = IntersectionObserver, idle = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 0 }), 1)) } = {}) {
  let on = true;
  const near = new Watch((seen) => { for (const e of seen) if (on && e.isIntersecting) one(e.target); }, { rootMargin: '1500px 0px' });
  const one = (card) => { const f = todo.get(card); todo.delete(card); near.unobserve(card); f?.(); }, some = (n) => { for (const card of [...todo.keys()].slice(0, n)) one(card); };
  const rest = (time) => { if (!on) return; do some(3); while (todo.size && time.timeRemaining() > 4); if (todo.size) idle(rest); };
  some(first); for (const card of todo.keys()) near.observe(card); if (todo.size) idle(rest);
  return () => { on = false; near.disconnect(); };
}
// Compares every card with what is true now, so nothing has to remember to tell the list. learned gives the words below
// a card and how much of its bar is full.
export function tellLearned(cards, learned) {
  for (const [what, card] of cards) {
    const [words, full] = learned(what), small = card.querySelector('small'), bar = card.querySelector('.prog b');
    if (small.textContent !== words) small.textContent = words;
    if (bar.style.width !== full) bar.style.width = full;
  }
}
