// Pieces and boards. Everything is a vector drawing, defined once in the page and reused, so it is
// sharp at every size. The first three sets use Colin M.L. Burnett's drawings (Cburnett, Wikimedia
// Commons, BSD / GPL / CC BY-SA 3.0). The turned and stone shapes were drawn for this app.
const ART = {
  p: ['M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z', ''],
  n: ['M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3', 'M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zM14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z'],
  b: ['M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2zM15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2zM25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z', 'M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5'],
  r: ['M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12zM14 29.5v-13h17v13H14zM14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z', 'M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23'],
  q: ['M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26zM9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1 2.5-1 2.5-1.5 1.5 0 2.5 0 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0zM8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0z', 'M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0'],
  k: ['M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z', 'M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0'],
};
const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
// Turned pieces: [parts, lines, eye, dark side]
const foot = 'M11 40.5h23c.6 0 1-.5.8-1.100L33.5 35.500h-22L10.2 39.400c-.2.6.2 1.1.8 1.100z';
const footP = 'M13 40.500h19c.6 0 1-.5.8-1.100L31.6 36H13.400L12.2 39.400c-.2.6.2 1.1.8 1.100z';
const T = {
  p: [[footP, 'M15.8 36c3.5-3.2 4.4-6.5 4.4-11h4.600c0 4.5.9 7.8 4.4 11z', 'M16.5 25.500h12l-1.8-3h-8.400z', C(22.5, 17, 6)], 'M16.5 36h12M17.5 25.500h10'],
  r: [[foot, 'M14.5 35.500l1.6-16.500h12.800l1.6 16.500z', 'M12.5 19.500V9.500h4.600v3.200h3.300V9.500h4.200v3.200h3.300V9.500h4.600v10z'], 'M14.5 35.500h16M14 19.500h17M15.5 31.500h14'],
  b: [[foot, 'M15 35.500c4-3.3 5-6.5 5-10h5c0 3.5 1 6.7 5 10z', 'M15.5 27h14l-2-3h-10z', 'M22.5 8.500c5 4.2 7.3 7.6 7.3 10.9 0 2.3-1.2 3.9-2.8 4.600h-9c-1.6-.7-2.8-2.3-2.8-4.6 0-3.3 2.3-6.7 7.3-10.900z', C(22.5, 7, 2)], 'M25.5 13.500l-4 6M16 35.500h13M17 27h11'],
  q: [[foot, 'M14 35.500c4.5-4 5.5-8 5.5-12.500h6c0 4.5 1 8.5 5.5 12.500z', 'M14.5 25.500h16l-1.5-3h-13z', 'M16 22.500L11.5 11l6 4.5 1.5-7.5 3.5 6.5 3.5-6.5 1.5 7.5 6-4.500L29 22.500z', C(22.5, 7, 1.9), C(11.3, 10, 1.6), C(33.7, 10, 1.6)], 'M15.5 35.500h14M16 25.500h13M16.8 19.500h11.4'],
  k: [[foot, 'M14 35.500c4.5-4 5.5-7.5 5.5-11.500h6c0 4 1 7.5 5.5 11.500z', 'M14.5 26.500h16l-1.5-3h-13z', 'M16.2 23.500L13.5 14c3-2 6-2.6 9-2.600s6 .6 9 2.600l-2.7 9.500z', 'M21 3.500h3v2.700h2.700v3H24V12h-3V9.200h-2.700v-3H21z'], 'M15.5 35.500h14M16 26.500h13M15.2 17.500c4.8-1.5 9.8-1.5 14.6 0'],
  n: [[foot, 'M13 35.500c.2-7 6.3-8.8 7.6-14-2 1.7-4.3 1.6-6.3 3.5-1.4 1.3-3.4 1.5-4.6.1l-1.5-2c-.8-1.2-.5-2.5.3-3.700l5-7.400c.6-1 .7-2.5.5-4.500l4.3 2.700c9.5-.4 14.7 6 14.7 15 0 3.8-.8 7-2 10.300z'], 'M15.5 35.500h14M20.6 21.500c1.5-1 2.3-2.3 2.5-4M10.6 21.700l1-.9', C(16.3, 14.8, 1.2), 'M18.3 10.200c9.5-.4 14.7 6 14.7 15 0 3.8-.8 7-2 10.300h-5.500c2.5-4.5 3.3-8.5 2.3-13.3-1.1-5.4-4.5-9.7-9.5-12z'],
};
// Smooth stones, one bold shape for each piece.
const skirt = (w, y) => `M${22.5 - w} 39.500c-1.8 0-2.9-1.5-2.3-3.200C${22.5 - w} 31 ${22.5 - w * .45} 30 ${22.5 - w * .42} ${y}h${w * .84}C${22.5 + w * .45} 30 ${22.5 + w} 31 ${24.8 + w} 36.300c.6 1.7-.5 3.2-2.3 3.200z`;
const P = {
  p: [[skirt(7.5, 24), C(22.5, 18.5, 6.8)], ''],
  r: [[skirt(9.5, 20), 'M13 11.500c0-1.4 1-2.3 2.3-2.3 1.3 0 2.3.9 2.3 2.200v1.300h2.700v-1.300c0-1.3 1-2.2 2.2-2.200s2.2.9 2.2 2.200v1.300h2.700v-1.300c0-1.3 1-2.2 2.3-2.2 1.3 0 2.3.9 2.3 2.300v9c0 3-2 5-5 5H18c-3 0-5-2-5-5z'], 'M16.5 19.500h12'],
  b: [[skirt(9, 24), 'M22.5 6c1.5 0 2.2 1 3 2.2 3 3.6 5.3 7 5.3 10.8 0 5-3.6 7.8-8.3 7.800s-8.3-2.8-8.3-7.800c0-3.8 2.3-7.2 5.3-10.8.8-1.2 1.5-2.2 3-2.200z'], 'M26 13.500l-4.5 6.5'],
  q: [[skirt(9.5, 22), 'M12.3 9.800c1.2-.6 2.3 0 3 1l2.5 3.4 2.9-6c.8-1.6 2.8-1.6 3.6 0l2.9 6 2.5-3.400c.7-1 1.8-1.6 3-1 1.2.6 1.4 1.8 1 3l-3 9.700c-.6 2-2 3-4 3h-8.400c-2 0-3.4-1-4-3l-3-9.700c-.4-1.2-.2-2.4 1-3z'], 'M17 21.500h11'],
  k: [[skirt(9.5, 22), 'M20.6 5.200c0-1.1.8-1.9 1.9-1.900s1.9.8 1.9 1.900v1.700h1.700c1.1 0 1.9.8 1.9 1.900s-.8 1.9-1.9 1.900h-1.700v1.600c3.7.2 6.9 1.5 7.6 3.7.5 1.5-.3 3-.9 4.500l-1 2.500c-.8 2.3-2.2 3.5-4.2 3.500h-6.800c-2 0-3.4-1.2-4.2-3.500l-1-2.500c-.6-1.5-1.4-3-.9-4.5.7-2.2 3.9-3.5 7.6-3.700v-1.600h-1.700c-1.1 0-1.9-.8-1.9-1.900s.8-1.9 1.9-1.900h1.700z'], 'M17 20.500h11'],
  n: [['M12.8 39.500c-1.7 0-2.7-1.3-2.3-3 1.5-6.5 7.5-8 8.9-13.7-1.8 1.3-3.7 1.4-5.4 2.9-1.6 1.5-4.1 1.4-5.3-.4l-.8-1.300c-.8-1.4-.6-2.8.2-4l4.6-7.300c.7-1.1.7-2.5.8-4 .1-1.6 1.6-2.2 2.8-1.200l2.7 2.100c9.3.2 15 6.7 15 16 0 4 .5 7.2 1.3 10.3.4 2-.6 3.6-2.5 3.600z'], '', C(16.6, 15, 1.5)],
};

// name, shapes, then for white and black: fill (one or two colours), shade, line, edge.
export const SETS = {
  lagoon: { name: 'Lagoon', shapes: T, shade: 1, edge: .8, w: ['#fbf3df', , '#e2d2b0', '#8a744c', '#4f4530'], b: ['#33404f', , '#222c38', '#8fa3b5', '#131a22'] },
  workshop: { name: 'Workshop', shapes: T, across: 1, edge: .8, w: ['#fbe6bd', '#d9a863', , '#7d5424', '#5a3a17'], b: ['#7a3f26', '#3a1b10', , '#d99c6c', '#210e07'] },
  riverbed: { name: 'Riverbed', shapes: P, edge: .9, line: 2, w: ['#ffffff', '#e6dfd1', , '#9c8f78', '#4b463c'], b: ['#4a4653', '#26232e', , '#a9a2ba', '#15131a'] },
  terracotta: { name: 'Terracotta', shapes: T, seams: 1.5, w: ['#fffaf0', , , '#3a2b3f', '#3a2b3f'], b: ['#3d3350', , , '#d8c9e4', '#1d1629'] },
  fjord: { name: 'Fjord', shapes: P, edge: 1, line: 2, w: ['#ffffff', , , '#7f9db3', '#33495b'], b: ['#24405a', , , '#9cc0da', '#0f2132'] },
  dusk: { name: 'Dusk', shapes: T, shade: 1, edge: .8, w: ['#f6d27c', , '#d9a846', '#8a6420', '#553c10'], b: ['#352a49', , '#231a33', '#a493c4', '#120c1d'] },
  ivory: { name: 'Ivory', w: ['#fff', '#e6dcbd', , '#2f2b27', '#2f2b27'], b: ['#5d5956', '#23201f', , '#d9d5cd', '#171412'] },
  flat: { name: 'Flat', w: ['#fff', , , '#3c3a37', '#3c3a37'], b: ['#4b4845', , , '#e4e2df', '#1f1d1b'] },
  wood: { name: 'Classic wood', w: ['#f8dfb4', '#d8a865', , '#5a3717', '#5a3717'], b: ['#94562f', '#4b2512', , '#f0cf9c', '#2e150a'] },
};
// light and dark squares, the colour of the last move
export const THEMES = {
  lagoon: ['Lagoon', '#dfe3d6', '#41757a', '233 180 76'], workshop: ['Workshop', '#e6c796', '#a86f3e', '228 208 90'], riverbed: ['Riverbed', '#ddd0b8', '#6c7684', '143 199 196'],
  terracotta: ['Terracotta', '#f1e0c9', '#bd6f52', '240 194 75'], fjord: ['Fjord', '#e9eff2', '#7f9db3', '242 207 99'], dusk: ['Dusk', '#d3cade', '#6a5f87', '127 196 184'],
  green: ['Green', '#ebecd0', '#739552', '255 255 51'], walnut: ['Walnut', '#f0d9b5', '#b58863', '255 255 51'], ocean: ['Ocean', '#e6ebef', '#5d86a6', '110 215 230'],
  plum: ['Plum', '#ece6f1', '#8a75a8', '110 215 230'], slate: ['Slate', '#d9dadc', '#7d838b', '110 215 230'], coral: ['Coral', '#f6e4da', '#c97a63', '255 255 51'],
};

function draw(set, id, t, white) {
  const s = SETS[set], c = white ? s.w : s.b, [fill, to, shade, line, edge] = c, paint = to ? `url(#${id}-g)` : fill;
  const grad = to ? `<linearGradient id="${id}-g" x1="0" y1="0" x2="${s.across || !s.shapes ? 1 : .3}" y2="${s.across ? 0 : 1}"><stop offset="0" stop-color="${fill}"/><stop offset="1" stop-color="${to}"/></linearGradient>` : '';
  if (!s.shapes) {
    const [body, detail] = ART[t], cross = t === 'k' ? '<path d="M22.5 11.63V6M20 8h5" fill="none"/>' : '';
    return `${grad}<g id="${id}" fill="${paint}" stroke="${edge}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${cross}<path d="${body}"/><path d="${detail}" fill="none" stroke="${line}"/></g>`;
  }
  const [parts, lines, eye, plane] = s.shapes[t], body = parts.map((d) => `<path d="${d}"/>`).join('');
  const dark = !shade ? '' : plane ? `<path d="${plane}" fill="${shade}"/><path clip-path="url(#cut-${t})" d="M22.5 35.5h14v6h-14z" fill="${shade}"/>` : `<path clip-path="url(#cut-${t})" d="M22.5 0H45v45H22.5z" fill="${shade}"/>`;
  return `${grad}<g id="${id}" stroke-linejoin="round" stroke-linecap="round">${s.edge ? `<g fill="${edge}" stroke="${edge}" stroke-width="${s.edge * 2}">${body}</g>` : ''}<g fill="${paint}"${s.seams ? ` stroke="${edge}" stroke-width="${s.seams}"` : ''}>${body}</g>${dark}<path d="${lines}" fill="none" stroke="${line}" stroke-width="${s.line || 1.3}"/>${eye ? `<path d="${eye}" fill="${line}"/>` : ''}</g>`;
}
const cut = (t) => `<clipPath id="cut-${t}">${T[t][0].map((d) => `<path d="${d}"/>`).join('')}</clipPath>`;
// One piece as a picture of its own. The small boards of a list use it: to the page each piece on them is one
// element then, not the dozen shapes it is made of.
export const pieceFile = (p, set) => { const t = p.toLowerCase(), s = SETS[set] ? set : 'lagoon'; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">${SETS[s].shade ? `<defs>${cut(t)}</defs>` : ''}${draw(s, 'p', t, p !== t)}</svg>`; };
export const artDefs = () => Object.keys(T).map(cut).join('')
  + Object.keys(SETS).flatMap((set) => [...'pnbrqk'].flatMap((t) => [draw(set, `${set}-w${t}`, t, true), draw(set, `${set}-b${t}`, t, false)])).join('');
export const pieceArt = (p, set, attrs = '') => { const t = p.toLowerCase(); return `<svg viewBox="0 0 45 45" ${attrs}><use href="#${SETS[set] ? set : 'lagoon'}-${p === t ? 'b' : 'w'}${t}"/></svg>`; };

// Wood grain for the Workshop board, one drawing over all 64 squares.
export function grain(n = 8) {
  let seed = 77, out = '';
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let r = 0; r < n; r++) for (let f = 0; f < n; f++) {
    const x = f * 45, y = r * 45, off = rnd() * 4; let d = '';
    for (let k = 0; k < 6; k++) { const at = y + 2.5 + k * 6.6 + off, b = rnd() * 5 - 2.5; d += `M${x + .6} ${at.toFixed(1)}c12 ${b.toFixed(1)} 30 ${(-b).toFixed(1)} 43.8 ${(b / 2).toFixed(1)}`; }
    out += `<path d="${d}" fill="none" stroke="${(r + f) % 2 ? '#7d4c25' : '#c79c62'}" stroke-width="${(1 + rnd()).toFixed(1)}" opacity=".38"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n * 45} ${n * 45}">${out}</svg>`;
}
