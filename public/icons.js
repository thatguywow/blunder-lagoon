// Interface icons, drawn for this app. 24 by 24, one colour unless noted.
const svg = (body, extra = '') => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" ${extra}>${body}</svg>`;
const line = (d, w = 2.4) => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
// The symbols of the move ratings. Each fills the 24 by 24 circle it stands in, with its middle at 12, 12: letters of a
// font land beside the middle at small sizes. x moves a sign sideways, for two signs in one circle.
const bang = (x = 12) => `<path d="M${x - 1.9} 5h3.800l-.65 9h-2.500z"/><circle cx="${x}" cy="17.200" r="1.800"/>`;
const ask = (x = 12, w = 3) => `<path d="M${x - w} 8.900C${x - w} 7.200 ${x - w * .6} 6.200 ${x} 6.200s${w} 1 ${w} 2.600c0 2.500-${w} 2.500-${w} 5.200" fill="none" stroke="currentColor" stroke-width="${w * .9}"/><circle cx="${x}" cy="17.200" r="1.800"/>`;
const stroke = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sign = (body) => `<svg class="sign" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${body}</svg>`;
export const SIGN = {
  brilliant: sign(bang(8.9) + bang(15.1)), great: sign(bang()),
  best: sign('<path d="M12 4.700l2.170 4.700 5.150.640-3.800 3.520.990 5.090L12 16.120l-4.510 2.530.990-5.090-3.800-3.520 5.150-.640z"/>'),
  excellent: sign('<rect x="5.200" y="10.700" width="3" height="7.800" rx=".8"/><path d="M9.300 11.500l3-5.400c.330-.6.930-.85 1.580-.68 1.200.3 1.850 1.450 1.550 2.630L14.900 10.200h2.700c1.120 0 1.900 1.020 1.640 2.100l-1.100 4.650c-.21.9-1 1.550-1.930 1.550h-4.900c-.8 0-1.500-.25-2.010-.7z"/>'),
  good: sign(stroke('M6.800 12.300l3.500 3.500 6.900-7.600', 2.8)),
  book: sign('<path d="M11.400 8.100C9.900 7.100 8 6.700 5.500 6.800v9.400c2.500-.1 4.400.2 5.900 1.200zM12.600 8.100c1.500-1 3.400-1.400 5.900-1.300v9.400c-2.500-.1-4.400.2-5.900 1.200z"/>'),
  forced: sign(stroke('M6.700 12h10.600M13.100 7.800l4.200 4.200-4.200 4.200', 2.6)),
  inaccuracy: sign(ask(8.6) + bang(15.9)), mistake: sign(ask()), miss: sign(stroke('M7.900 7.900l8.200 8.200M16.100 7.900l-8.200 8.200', 3)), blunder: sign(ask(8, 2.6) + ask(16, 2.6)),
};
export const ICON = {
  // side menu, in colour
  play: svg('<path fill="#efe4cc" d="M7.2 18.2c0-3.2 1.7-4.7 3.6-6.3-1.6.3-2.8 1-3.8 2.2L4 12.6c.9-3 2.6-6 5.6-8L9.8 2l2.8 1.7c4.6.6 7.2 4 7.2 9 0 2.2-.4 3.9-1 5.500z"/><path fill="#e08a4a" d="M5.6 19.400h14.400V22H5.600z"/><circle cx="10.6" cy="7.6" r="1" fill="#2b2926"/>'),
  openings: svg('<path d="M4.5 12h4.500c3 0 3.5-6.5 7-6.500h1M9 12c3 0 3.5 6.5 7 6.500h1M9 12h8" fill="none" stroke="#efe4cc" stroke-width="2.2" stroke-linecap="round"/><circle cx="4.5" cy="12" r="2.9" fill="#4fa3a0"/><circle cx="19" cy="5.5" r="2.6" fill="#e08a4a"/><circle cx="19" cy="12" r="2.6" fill="#efe4cc"/><circle cx="19" cy="18.5" r="2.6" fill="#4fa3a0"/>'),
  practice: svg('<path d="M8 16l8-8" stroke="#efe4cc" stroke-width="3" stroke-linecap="round"/><g fill="#d9645a"><rect x="1.7" y="13.7" width="10.6" height="4.4" rx="1.6" transform="rotate(45 7 15.9)"/><rect x="11.7" y="5.9" width="10.6" height="4.4" rx="1.6" transform="rotate(45 17 8.1)"/></g><g fill="#a8443d"><rect x="1.9" y="17.3" width="6.6" height="3.4" rx="1.4" transform="rotate(45 5.2 19)"/><rect x="15.5" y="3.3" width="6.6" height="3.4" rx="1.4" transform="rotate(45 18.8 5)"/></g>'),
  games: svg('<path fill="#8f7cc0" d="M2.5 8h19a1 1 0 0 1 1 1v10.500a1.5 1.5 0 0 1-1.5 1.500H3a1.5 1.5 0 0 1-1.5-1.500V9a1 1 0 0 1 1-1z"/><path fill="#efe4cc" d="M5.300 5.300h4V8h-4zM14.700 3.300h4V8h-4z"/><circle cx="7.3" cy="14.5" r="3.9" fill="#efe4cc"/><circle cx="16.7" cy="14.5" r="3.9" fill="#efe4cc"/><path d="M7.3 12.400v2.300l1.5.9M16.7 12.400v2.300h-1.7" fill="none" stroke="#4a3d70" stroke-width="1.3" stroke-linecap="round"/>'),
  analysis: svg('<path d="M14.8 14.8l5.700 5.700" stroke="#e08a4a" stroke-width="3.600" stroke-linecap="round"/><circle cx="9.800" cy="9.800" r="7.300" fill="#2f5f63" stroke="#efe4cc" stroke-width="2.200"/><path d="M6.600 12.800v-2.600M9.800 12.800V6.600M13 12.800V8.700" stroke="#8fd3cb" stroke-width="2" stroke-linecap="round"/>'),
  stats: svg('<path fill="#4fa3a0" d="M1.5 21L9 8.500l4 6 2.2-3L22.5 21z"/><path fill="#efe4cc" d="M9 8.500l2.7 4.1-1.5 1-1.5-1.2-1.7 1.1-1-.700z"/><path d="M9 8.500V2.5" stroke="#efe4cc" stroke-width="1.5" stroke-linecap="round"/><path fill="#e8b23f" d="M9.5 2.300l5.5 1.9-5.5 2z"/>'),
  settings: svg('<path fill="#a9a59f" fill-rule="evenodd" d="M10.3 2h3.4l.6 2.7 1.7.7 2.4-1.5 2.4 2.4-1.5 2.4.7 1.7 2.7.6v3.4l-2.7.6-.7 1.7 1.5 2.4-2.4 2.4-2.4-1.5-1.7.7-.6 2.7h-3.4l-.6-2.7-1.7-.7-2.4 1.5-2.4-2.4 1.5-2.4-.7-1.7L1.3 14.4v-3.4l2.7-.6.7-1.7L3.2 6.3l2.4-2.4L8 5.4l1.7-.7zM12 8.7a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4z" transform="translate(0 -.4)"/>'),
  // time controls, in colour
  bullet: svg('<g transform="rotate(45 12 12)"><path fill="#f7d36b" d="M9.200 16.500h5.600L12 23.200z"/><path fill="#d8703a" d="M8 9.500l-4.200 5.200v4.500L8 16.700zM16 9.500l4.200 5.200v4.500L16 16.700z"/><path fill="#f0a531" d="M12 .5c3.100 2.700 4.700 5.900 4.700 9.700v6.900H7.300v-6.900c0-3.800 1.600-7 4.700-9.700z"/><circle cx="12" cy="9.300" r="2" fill="#fff3d6"/></g>'),
  blitz: svg('<path fill="#f7c631" d="M13.5 1.5L4.5 13.5h6L9 22.5l10-13h-6.5z"/>'),
  rapid: svg('<circle cx="12" cy="13.5" r="7.5" fill="none" stroke="#81b64c" stroke-width="2.6"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5V6" stroke="#81b64c" stroke-width="2.4" stroke-linecap="round" fill="none"/>'),
  // actions
  flag: svg('<path d="M5 3h2v18H5zM8 4c4-1.8 6 1.5 12 0v9.5c-6 1.5-8-1.8-12 0z"/>'),
  undo: svg('<path d="M10 4.5v4.2c6.5.1 10.5 3.3 11 10.3-2.3-3.4-5.6-4.9-11-4.9v4.4L2.5 11.5z"/>'),
  bulb: svg('<path d="M12 5.5a5.5 5.5 0 0 0-3 10.1c.6.5.9 1 .9 1.7h4.2c0-.7.3-1.2.9-1.7a5.5 5.5 0 0 0-3-10.1zM9.8 18.5h4.4v1.3c0 .8-1 1.7-2.2 1.7s-2.2-.9-2.2-1.7z"/><path d="M12 1.3v1.9M4.6 4.3l1.4 1.4M19.4 4.3L18 5.7M1.8 11h2M20.2 11h2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'),
  again: line('M20 11a8 8 0 1 0-2.3 6.2M20 4v7h-7'),
  search: line('M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21'),
  download: line('M12 3v11M7.5 10L12 14.5 16.5 10M4 16v3.5h16V16'),
  upload: line('M12 14.5V3.5M7.5 8L12 3.5 16.5 8M4 16v3.5h16V16'),
  flip: line('M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4'),
  gear: svg('<path fill-rule="evenodd" d="M10.3 2h3.4l.6 2.7 1.7.7 2.4-1.5 2.4 2.4-1.5 2.4.7 1.7 2.7.6v3.4l-2.7.6-.7 1.7 1.5 2.4-2.4 2.4-2.4-1.5-1.7.7-.6 2.7h-3.4l-.6-2.7-1.7-.7-2.4 1.5-2.4-2.4 1.5-2.4-.7-1.7L1.3 14.4v-3.4l2.7-.6.7-1.7L3.2 6.3l2.4-2.4L8 5.4l1.7-.7zM12 8.7a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4z" transform="translate(0 -.4)"/>'),
  sound: line('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', 2),
  mute: line('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5', 2),
  first: line('M18 5l-7 7 7 7M7 5v14'), prev: line('M15 5l-7 7 7 7'), next: line('M9 5l7 7-7 7'), last: line('M6 5l7 7-7 7M17 5v14'),
  down: line('M5 9l7 7 7-7'), back: line('M14.5 5l-7 7 7 7'), close: line('M6 6l12 12M18 6L6 18'), check: line('M5 12.5l4.5 4.5L19 7', 3),
  book: svg('<path d="M11.2 7C9.2 5.5 6.5 5 3 5.200v13.300c3.5-.2 6.2.300 8.2 1.700zM12.8 7c2-1.5 4.7-2 8.2-1.800v13.300c-3.5-.2-6.2.300-8.2 1.700z"/>'),
  star: svg('<path d="M12 2.500l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.900z"/>'),
  target: line('M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', 2.200),
  trash: line('M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10.300 10.500v5.500M13.700 10.500v5.500', 1.900),
  menu: line('M9 6h11M9 12h11M9 18h11M4.200 6h.1M4.200 12h.1M4.200 18h.1', 2.600),
  shield: svg('<path d="M12 2l8.5 3v6c0 5.3-3.3 9-8.5 11-5.2-2-8.5-5.7-8.5-11V5z"/>'),
  board: svg('<path d="M3 3h6v6H3zM15 3h6v6h-6zM9 9h6v6H9zM3 15h6v6H3zM15 15h6v6h-6z"/><path d="M3 3h18v18H3z" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
  clock: line('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2'),
  cup: svg('<path d="M7 3h10v2h3.5c0 4.5-1.6 6.8-4.4 7.3A5 5 0 0 1 13.2 15v2.5H16V21H8v-3.5h2.8V15a5 5 0 0 1-2.9-2.7C5.1 11.8 3.5 9.5 3.5 5H7zm0 4H5.6c.2 1.6.7 2.6 1.5 3.1C7 9 7 8 7 7zm10 0c0 1 0 2-.1 3.1.8-.5 1.3-1.5 1.5-3.1z"/>'),
};
