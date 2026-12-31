// The browser's back button and the phone's back gesture go one page back inside the app, and only leave it from the
// first page. For that the browser's history holds as many entries as there are steps back to the first page.
//
// history and on are the browser's, steps tells how many steps there are to the first page, and step goes one of them
// (false on the first page). Returns what brings the history in line, to be called when the page has changed.
export function keepBack({ history, on, steps, step }) {
  let here = history.state?.back || 0, touched = false, ours = false; // ours: it is not the player who goes back
  const sync = () => {
    if (ours) return;
    const want = steps();
    if (!want && here) { ours = true; history.go(-here); } // on the first page the next press leaves
    else if (touched) while (here < want) history.pushState({ back: ++here }, ''); // browsers skip entries that were made without a touch
  };
  on('popstate', () => {
    const to = history.state?.back || 0, back = here - to; here = to;
    if (ours) { ours = false; return sync(); }
    touched = false;
    for (let i = 0; i < back; i++) if (!step()) return history.go(-here - 1);
    sync();
  });
  for (const k of ['pointerdown', 'keydown', 'click']) on(k, (e) => { if (e.isTrusted) touched = true; }, true);
  on('click', () => setTimeout(sync)); // when the button has done its work
  return sync;
}
