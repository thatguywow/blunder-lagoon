// Portraits of the bots, drawn from parts. The expression is set with data-mood on the svg (happy,
// joy, worried, flat, and at the end of a game triumph or beaten) and data-talking; style.css shows
// the matching mouth, eyes and extras.
import { GIFTS } from './gifts.js';
const mix = (hex, to, share) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - share) + parseInt(to.slice(i, i + 2), 16) * share).toString(16).padStart(2, '0')).join('');
const dark = (c, n = .16) => mix(c, '#000000', n), light = (c, n = .2) => mix(c, '#ffffff', n);
const CROWN = 'M26 42C24 20 36 12 50 12s26 8 24 30c-3-10-10-16-24-16s-21 6-24 16z';
const LONG = 'M20 86C15 30 28 9 50 9s35 21 30 77z';
const PARTED = 'M27 44c-2-22 11-32 23-30 12-2 25 8 23 30-3-10-13-16-23-27-10 11-20 17-23 27z';
const BOB = 'M22 62C18 26 30 10 50 10s32 16 28 52c0 5-12 5-14 0H36c-2 5-14 5-14 0z';
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

function hair({ cut, hair: h, cap }) { // [behind the head, in front of it]
  const s = h && dark(h, .22);
  switch (cut) {
    case 'cap': return ['', path('M27 45c-2-6-1-12 1-14l4 3-2 11zM73 45c2-6 1-12-1-14l-4 3 2 11z', h) + path('M25 36C24 17 37 9 50 9s26 8 25 27z', cap) + path('M50 9c-6 5-8 16-8 27h16c0-11-2-22-8-27z', light(cap, .14)) + path('M23 37c14-7 44-7 63 1 2 3-2 4-5 4-18-4-38-4-56-1-3 0-4-2-2-4z', dark(cap, .2)) + dot(50, 9, 2.2, dark(cap, .2))];
    case 'bun': return [dot(50, 9, 10, h) + path('M42 8c4 4 12 4 16 0', 'none', `stroke="${s}" stroke-width="1.6"`), path(CROWN, h) + path('M34 24c8-6 24-6 32 0', 'none', `stroke="${s}" stroke-width="1.4"`)];
    case 'short': return ['', path('M27 41c-4-20 8-30 23-30s27 10 23 30c-2-7-5-11-9-13-10 2-22 2-29-1-4 3-6 7-8 14z', h)];
    case 'puffs': return [dot(20, 21, 14, h) + dot(80, 21, 14, h) + dot(26, 29, 4, '#f0a531') + dot(74, 29, 4, '#f0a531'), path(CROWN, h)];
    case 'mop': return ['', path('M25 45C19 20 33 7 52 10c18-3 30 14 23 35-2-6-4-9-6-11-3 3-9 3-12-1-3 4-10 4-13 0-3 5-10 5-13 1-3 3-5 6-6 11z', h) + path('M50 11c-3-6 4-9 7-7-3 1-3 4-1 7z', h)];
    case 'bob': return [path(BOB, h), path('M27 41c0-21 11-28 23-28s23 7 23 28c-7-4-11-10-15-17-8 8-22 10-31 17z', light(h, .07))];
    case 'fade': return ['', path('M27 38c-1-18 10-25 23-25s24 7 23 25c-1-7-4-11-7-12H34c-3 1-6 5-7 12z', h)];
    case 'braid': return ['', path(CROWN, h) + path('M50 13c-9 1-18 8-22 22 8-9 15-13 22-13s14 4 22 13C68 21 59 14 50 13z', light(h, .16)) + [[73, 52, 5], [76, 61, 5.5], [77, 71, 5.5], [75, 81, 5]].map(([x, y, r]) => dot(x, y, r, h)).join('') + path('M71 85h8l1 3h-10z', '#b5353f') + path('M71 88h8l-3 8h-2z', h)];
    case 'long': return [path(LONG, h), path(PARTED, light(h, .06))];
    case 'beanie': return ['', path('M26 36C24 13 38 7 50 7s26 6 24 29z', cap) + path('M37.5 11c-4.500 5-6 13-6 22M50 7.500V33M62.5 11c4.500 5 6 13 6 22', 'none', `stroke="${light(cap, .14)}" stroke-width="2"`) + `<rect x="23" y="29" width="54" height="10" rx="4.5" fill="${light(cap, .16)}"/>`];
    case 'beret': return [path(BOB, h), path('M27 42c0-10 3-16 8-19 9 3 21 3 30 0 5 3 8 9 8 19-4-6-8-10-13-13-9 6-24 7-33 13z', light(h, .05)) + path('M23 30C15 13 43 2 66 8c19 4 18 20 9 23-17-6-35-6-52-1z', cap) + path('M50 7c0-3 1-5 4-6', 'none', `stroke="${cap}" stroke-width="2.6" stroke-linecap="round"`)];
    case 'visor': return ['', path('M27 43c-4-21 8-32 23-32s27 11 23 32c-2-6-4-10-6-13H33c-2 3-4 7-6 13z', h) + path('M27 43c-1.200-5.200-1.400-9.500-.9-13.500L33 30c-2 3-4 7-6 13zM73 43c1.200-5.200 1.400-9.500.9-13.500L67 30c2 3 4 7 6 13z', light(h, .4)) + path('M26 32c0-4 1-7 3-9 13-4 29-4 42 0 2 2 3 5 3 9-15-4-33-4-48 0z', cap) + path('M23 33c15-6 39-6 54 0 3 2 1 4.5-2 4-16-3-34-3-50 0-3 .5-5-2-2-4z', dark(cap, .16))];
    case 'bald': return ['', path('M37 25c3-4 8-6 12-6', 'none', 'stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"')];
    case 'waves': return [path('M18 80c6-6-2-12 2-20-4-8 0-14 2-20C22 18 34 9 50 9s28 9 28 31c2 6 6 12 2 20 4 8-4 14 2 20-10 6-54 6-64 0z', h), path('M27 44c-3-20 9-31 24-30 14 0 24 10 22 30-3-9-8-13-14-15-7-2-11-6-12-10-2 11-14 14-20 25z', light(h, .1))];
    case 'wild': return [[[24, 32, 9], [20, 43, 8], [25, 52, 6], [76, 32, 9], [80, 43, 8], [75, 52, 6]].map(([x, y, r]) => dot(x, y, r, h)).join(''), dot(33, 23, 5, h) + dot(67, 23, 5, h) + path('M42 17c4-6 6-3 7-7 2 4 6 2 8 7z', h)];
    case 'crown': return [path(LONG, h), path(PARTED, light(h, .1)) + path('M30 22L26 5l12 8L50 1l12 12 12-8-4 17c-12-5-28-5-40 0z', cap) + path('M30 22c12-5 28-5 40 0l-.8 3.5c-12-4.5-26.4-4.5-38.4 0z', dark(cap, .18)) + dot(50, 13, 2.6, '#b5353f') + dot(37, 16, 1.8, '#4f86b8') + dot(63, 16, 1.8, '#4f86b8')];
    default: return ['', ''];
  }
}
function clothes({ top, cloth: c, skin }, id) {
  const body = 'M6 102c1-20 16-27 34-29h20c18 2 33 9 34 29z', base = path(body, c), s = dark(c, .2), l = light(c, .2), neck = path('M40 72c2 9 18 9 20 0z', skin);
  switch (top) {
    case 'tee': return base + neck + path('M39 72c2 11 20 11 22 0', 'none', `stroke="${s}" stroke-width="2.6"`);
    case 'pearls': return base + neck + [[37, 74], [40, 79], [45, 82.5], [50, 84], [55, 82.5], [60, 79], [63, 74]].map(([x, y]) => dot(x, y, 2.5, '#fbf4e6')).join('');
    case 'check': return `<clipPath id="${id}"><path d="${body}"/></clipPath>` + base + `<g clip-path="url(#${id})" stroke="${dark(c, .4)}" stroke-width="4" opacity=".55"><path d="M16 70v32M32 70v32M68 70v32M84 70v32M0 82h100M0 95h100"/></g>` + neck + path('M40 72l10 11 10-11 5 4-9 14-6-7-6 7-9-14z', l);
    case 'hoodie': return base + path('M32 74c4 14 32 14 36 0l5 3c-4 20-42 20-46 0z', s) + neck + path('M43 82v11M57 82v11', 'none', 'stroke="#fff" stroke-width="1.8" stroke-linecap="round"');
    case 'shirt': return base + neck + path('M40 71l10 11-7 9-9-16zM60 71L50 82l7 9 9-16z', light(c, .75)) + path('M50 84v18', 'none', `stroke="${s}" stroke-width="1.5"`);
    case 'collar': return base + path('M38 72h24l-7 30H45z', '#d9e0e8') + path('M40 71h20L50 83z', skin) + path('M40 72l10 12 10-12 4 3-9 27H45l-9-27z', '#eef2f6') + path('M47 84h6l2 18H45z', '#c23b32') + path('M46 82h8l-1.5 5h-5z', '#a52f28');
    case 'apron': return `<clipPath id="${id}"><path d="${body}"/></clipPath>` + path(body, '#efe6d2') + neck + path('M34 80h32v22H34z', c) + path('M35.500 82l-5-13M64.500 82l5-13', 'none', `clip-path="url(#${id})" stroke="${c}" stroke-width="4"`) + path('M43 90h14v8H43z', s);
    case 'turtle': return base + `<rect x="38" y="64" width="24" height="15" rx="5" fill="${l}"/>` + path('M39 72h22', 'none', `stroke="${s}" stroke-width="1.2"`);
    case 'stripes': return `<clipPath id="${id}"><path d="${body}"/></clipPath>` + base + `<path clip-path="url(#${id})" d="M0 82h100M0 90h100M0 98h100" stroke="#27324d" stroke-width="3.6"/>` + neck;
    case 'track': return base + path('M12 86c5-8 13-11 22-13l3 2c-9 3-16 7-20 14zM88 86c-5-8-13-11-22-13l-3 2c9 3 16 7 20 14z', '#f4efe4') + neck + path('M39 71l-4 5 13 13h4l13-13-4-5-11 10z', l) + path('M50 86v16', 'none', `stroke="${s}" stroke-width="1.6"`) + path('M38 75c2 8 5 13 8 16M62 75c-2 8-5 13-8 16', 'none', 'stroke="#2b2926" stroke-width="1.3"') + path('M45 90h9l4 2v3h-5a4.500 4.500 0 1 1-8-5z', '#e8b23f') + dot(48.5, 94, 1.5, '#7a5a12');
    case 'tank': return path(body, skin) + path('M27 102V78l9-3c4 13 24 13 28 0l9 3v24z', c) + path('M18 86c3 3 5 9 5 16M82 86c-3 3-5 9-5 16', 'none', `stroke="${dark(skin, .16)}" stroke-width="1.6"`);
    case 'jacket': return base + path('M40 72h20l-6 30h-8z', '#f4f4fa') + neck + path('M39 72l-9 6 16 24h2zM61 72l9 6-16 24h-2z', s);
    case 'bow': return base + path('M40 72h20l-5 30H45z', '#f3efe4') + path('M50 81l-10-5v11zM50 81l10-5v11z', '#8c2f39') + dot(50, 81, 2.4, '#6d222b') + path('M39 72l-8 5 14 25h2zM61 72l8 5-14 25h-2z', s);
    case 'ruff': return base + path('M50 84v18', 'none', `stroke="${l}" stroke-width="3"`) + [26, 34, 42, 50, 58, 66, 74].map((x) => `<ellipse cx="${x}" cy="${76 - Math.abs(x - 50) * .05}" rx="6.5" ry="7.5" fill="#f7f4ee" stroke="#d8d2c6"/>`).join('');
    default: return base;
  }
}
function beard({ beard: b, hair: h }) {
  const full = 'M28 44c1 8 5 10 10 8 7-4 17-4 24 0 5 2 9 0 10-8 3 19-8 31-22 31S25 63 28 44z', shadow = 'M28.17 43.960C29.2 52 33 54 38 52c7-4 17-4 24 0 5 2 8.800 0 9.830-8.040C70.530 58.690 61.960 68 50 68S29.470 58.690 28.170 43.960z', lip = 'M50 52c-4-3-11-2-13.5 3.5 5 1 10 .3 13.5-1.5 3.5 1.8 8.5 2.5 13.5 1.5C61 50 54 49 50 52z';
  return b === 'full' ? path(full, h) + path(lip, light(h, .1)) : b === 'moustache' ? path(lip, h) : b === 'stubble' ? path(shadow, h, 'opacity=".28"') : b === 'goatee' ? path(lip, h) + path('M44 63c2-2 10-2 12 0l-3 12c-1 3-5 3-6 0z', h) : '';
}
const glasses = (g) => ({
  round: '<g fill="#ffffff22" stroke="#4a3a30" stroke-width="1.9"><circle cx="41" cy="43" r="7.3"/><circle cx="59" cy="43" r="7.3"/><path d="M48.3 42c1-1 2.4-1 3.4 0M33.7 42L28 40M66.3 42l5.7-2" fill="none"/></g>',
  square: '<g fill="#ffffff22" stroke="#23262b" stroke-width="2.3"><rect x="33" y="37" width="15" height="12" rx="3"/><rect x="52" y="37" width="15" height="12" rx="3"/><path d="M48 42h4M33 41l-5-1M67 41l5-1" fill="none"/></g>',
  monocle: '<g fill="#ffffff30" stroke="#c9a23b" stroke-width="2"><circle cx="59" cy="43" r="7.5"/><path d="M65 48c4 10 3 18 1 26" fill="none" stroke-width="1.2"/></g>',
}[g] || '');
const mouths = (lip, bearded) => `<g fill="none" stroke="${lip}" stroke-width="2.3" stroke-linecap="round"><path class="m happy" d="M43.5 57c3 3.6 10 3.6 13 0"/><path class="m flat" d="M44.5 58.5h11"/><path class="m worried beaten" d="M44 60c3-3.2 9-3.2 12 0"/></g>`
  + `<path class="m joy triumph" d="M42 56c5 1.5 11 1.5 16 0-1 6-4 8.5-8 8.5S43 62 42 56z" fill="#5a1f22"/><path class="m joy triumph" d="M43 56.7c5 1.3 9 1.3 14 0l-.6 2.3c-4 1-8.8 1-12.8 0z" fill="#fff"/><ellipse class="m open" cx="50" cy="58.5" rx="${bearded ? 4 : 4.6}" ry="3.8" fill="#5a1f22"/>`;

// The end of a game: closed smiling eyes, sparks and what they are proud of, or eyes cast down and a drop of sweat.
const spark = (x, y, r) => `<path d="M${x} ${y - r}l${r * .28} ${r * .72} ${r * .72} ${r * .28}-${r * .72} ${r * .28}-${r * .28} ${r * .72}-${r * .28}-${r * .72}-${r * .72}-${r * .28} ${r * .72}-${r * .28}z"/>`;
const finale = (bot, brow) => `<g class="proud" fill="none" stroke="${brow}" stroke-width="2.6" stroke-linecap="round"><path d="M36.5 44.500c1.5-4 7.5-4 9 0M54.5 44.500c1.5-4 7.5-4 9 0"/></g>`
  + `<g class="proud sparks" fill="#fff3c4">${spark(15, 20, 8)}${spark(87, 30, 6)}${spark(83, 12, 4.5)}</g>${bot.gift ? `<g class="proud prize"><g transform="translate(62 60)">${GIFTS[bot.gift[0]]}</g></g>` : ''}`
  + `<g class="sorry"><path class="sweat" d="M71 25c3.5 5 4.5 7 4.5 9a4.5 4.5 0 0 1-9 0c0-2 1-4 4.5-9z" fill="#9fd4ee" stroke="#5d9fc0" stroke-width="1"/><path d="M37.5 43.500c1.8 1.8 5.2 1.8 7 0M55.5 43.500c1.8 1.8 5.2 1.8 7 0" fill="none" stroke="${brow}" stroke-width="2.2" stroke-linecap="round"/></g>`;

let count = 0;
export function portrait(bot, mood = 'happy') {
  if (bot.guest) { // someone from another site: a plain figure in a colour of their own
    const hue = [...bot.name].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 360, 7);
    return `<svg class="av" viewBox="0 0 100 100" data-mood="${mood}" aria-hidden="true"><rect width="100" height="100" fill="hsl(${hue} 28% 42%)"/><g fill="hsl(${hue} 30% 82%)"><circle cx="50" cy="40" r="19"/><path d="M14 104c0-24 15-36 36-36s36 12 36 36z"/></g></svg>`;
  }
  const f = bot.face, id = 'fc' + count++;
  if (f.cut === 'robot') return `<svg class="av" viewBox="0 0 100 100" data-mood="${mood}" aria-hidden="true"><rect width="100" height="100" fill="${f.bg}"/>${path('M12 102c0-18 14-24 38-24s38 6 38 24z', dark(f.cloth, .3))}<rect x="42" y="66" width="16" height="14" fill="${dark(f.cloth, .45)}"/><path d="M50 20V9" stroke="${light(f.cloth)}" stroke-width="3"/>${dot(50, 8, 4.5, '#81b64c')}<rect x="17" y="36" width="7" height="17" rx="3" fill="${dark(f.cloth, .2)}"/><rect x="76" y="36" width="7" height="17" rx="3" fill="${dark(f.cloth, .2)}"/><rect x="23" y="19" width="54" height="50" rx="13" fill="${f.cloth}"/><rect x="30" y="29" width="40" height="32" rx="8" fill="#17232b"/><g class="eyes" fill="#9be15d"><rect x="37" y="36" width="8" height="8" rx="2"/><rect x="55" y="36" width="8" height="8" rx="2"/></g><g fill="none" stroke="#9be15d" stroke-width="2.6" stroke-linecap="round"><path class="m happy joy triumph" d="M42 51c4 3.5 12 3.5 16 0"/><path class="m flat" d="M42 53h16"/><path class="m worried beaten" d="M42 54.5c4-3.5 12-3.5 16 0"/><path class="m open" d="M42 53l3-3 3 6 4-6 3 5 3-2"/></g><path d="M41 90h18" stroke="#17232b" stroke-width="4" stroke-linecap="round"/><g fill="none" stroke="#9be15d" stroke-width="2.6" stroke-linecap="round"><path class="proud" d="M36.500 42.500l4.500-5 4.500 5M54.500 42.500l4.500-5 4.500 5"/><path class="sorry" d="M37.500 36.500l7 7m0-7l-7 7M55.500 36.500l7 7m0-7l-7 7"/></g></svg>`;
  const [back, front] = hair(f), shade = dark(f.skin, .15), brow = dark(f.hair, .25), hidden = f.beard === 'full';
  return `<svg class="av" viewBox="0 0 100 100" data-mood="${mood}" aria-hidden="true"><rect width="100" height="100" fill="${f.bg}"/><circle cx="50" cy="46" r="40" fill="#fff" opacity=".1"/>${back}<rect x="41.5" y="56" width="17" height="20" rx="5" fill="${shade}"/>${clothes(f, id)}`
    + `<g class="head"><ellipse cx="27.5" cy="45" rx="4.5" ry="6" fill="${shade}"/><ellipse cx="72.5" cy="45" rx="4.5" ry="6" fill="${shade}"/>${f.earring ? dot(27, 53, 2.3, f.earring) + dot(73, 53, 2.3, f.earring) : ''}${path('M28 40c0-18 10-25 22-25s22 7 22 25c0 17-9 28-22 28S28 57 28 40z', f.skin)}`
    + (f.cheeks ? '<g fill="#e8604c" opacity=".22"><circle cx="36" cy="52" r="4.5"/><circle cx="64" cy="52" r="4.5"/></g>' : '') + (f.old ? `<path d="M33.5 50c2 1.5 4 1.8 6 1M66.5 50c-2 1.5-4 1.8-6 1M42 30.5h16" stroke="${shade}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` : '')
    + beard(f) + `<path d="M50 45c-2.5 4-3 6.5 1.5 6.5" stroke="${dark(f.skin, .28)}" stroke-width="1.7" fill="none" stroke-linecap="round"/>` + front
    + `<g class="brows" fill="none" stroke="${brow}" stroke-width="2.3" stroke-linecap="round"><path class="bl" d="M36.5 36.5c2.5-1.8 6-1.8 8.5-.5"/><path class="br" d="M63.5 36.5c-2.5-1.8-6-1.8-8.5-.5"/></g><g class="eyes" fill="#2a211f"><ellipse cx="41" cy="43" rx="2.5" ry="3.1"/><ellipse cx="59" cy="43" rx="2.5" ry="3.1"/><circle cx="41.9" cy="41.9" r=".8" fill="#fff"/><circle cx="59.9" cy="41.9" r=".8" fill="#fff"/></g>${glasses(f.glasses)}${mouths(f.lips || (hidden ? '#3d1c16' : dark(f.skin, .52)), hidden)}</g>${finale(bot, brow)}</svg>`;
}
