// Common openings, written as moves without check marks. A game is "in book" while it follows one of these.
import { LESSONS } from './lessons.js';

const LIST = `
e4|King's Pawn Opening
e4 e5|Open Game
e4 e5 Qh5|Wayward Queen Attack
e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6|Wayward Queen Attack
e4 e5 Bc4|Bishop's Opening
e4 e5 Bc4 Nf6|Bishop's Opening, Berlin Defence
e4 e5 Nc3|Vienna Game
e4 e5 Nc3 Nf6 f4|Vienna Gambit
e4 e5 f4|King's Gambit
e4 e5 f4 exf4 Nf3|King's Gambit Accepted
e4 e5 f4 d5|Falkbeer Countergambit
e4 e5 d4 exd4|Centre Game
e4 e5 d4 exd4 c3|Danish Gambit
e4 e5 Nf3|King's Knight Opening
e4 e5 Nf3 d6|Philidor Defence
e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6|Philidor Defence
e4 e5 Nf3 Nf6|Petrov Defence
e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5|Petrov Defence, Classical
e4 e5 Nf3 f6|Damiano Defence
e4 e5 Nf3 Nc6|King's Knight Opening
e4 e5 Nf3 Nc6 Nc3|Three Knights Game
e4 e5 Nf3 Nc6 Nc3 Nf6|Four Knights Game
e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5|Four Knights, Spanish
e4 e5 Nf3 Nc6 c3|Ponziani Opening
e4 e5 Nf3 Nc6 d4 exd4|Scotch Game
e4 e5 Nf3 Nc6 d4 exd4 Nxd4|Scotch Game
e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6|Scotch Game, Mieses
e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5|Scotch Game, Classical
e4 e5 Nf3 Nc6 d4 exd4 Bc4|Scotch Gambit
e4 e5 Nf3 Nc6 Bc4|Italian Game
e4 e5 Nf3 Nc6 Bc4 Bc5|Italian Game, Giuoco Piano
e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6|Italian Game, Giuoco Pianissimo
e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+|Italian Game, Classical
e4 e5 Nf3 Nc6 Bc4 Bc5 b4|Evans Gambit
e4 e5 Nf3 Nc6 Bc4 Nf6|Two Knights Defence
e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7|Two Knights Defence, Quiet
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5|Two Knights Defence, Main Line
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7|Fried Liver Attack
e4 e5 Nf3 Nc6 Bb5|Ruy Lopez
e4 e5 Nf3 Nc6 Bb5 Nf6|Ruy Lopez, Berlin Defence
e4 e5 Nf3 Nc6 Bb5 a6|Ruy Lopez, Morphy Defence
e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6|Ruy Lopez, Exchange
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3|Ruy Lopez, Closed
e4 c5|Sicilian Defence
e4 c5 c3|Sicilian, Alapin
e4 c5 c3 Nf6 e5 Nd5|Sicilian, Alapin
e4 c5 Nc3 Nc6 g3|Sicilian, Closed
e4 c5 d4 cxd4 c3|Smith-Morra Gambit
e4 c5 Nf3 d6|Sicilian Defence
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6|Sicilian, Najdorf
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6|Sicilian, Dragon
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6|Sicilian, Classical
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5|Sicilian, Sveshnikov
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6|Sicilian, Accelerated Dragon
e4 c5 Nf3 Nc6 Bb5|Sicilian, Rossolimo
e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6|Sicilian, Kan
e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6|Sicilian, Taimanov
e4 e6|French Defence
e4 e6 d4 d5|French Defence
e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3|French, Advance
e4 e6 d4 d5 exd5 exd5|French, Exchange
e4 e6 d4 d5 Nc3 Nf6|French, Classical
e4 e6 d4 d5 Nc3 Bb4|French, Winawer
e4 e6 d4 d5 Nd2|French, Tarrasch
e4 c6|Caro-Kann Defence
e4 c6 d4 d5|Caro-Kann Defence
e4 c6 d4 d5 e5 Bf5|Caro-Kann, Advance
e4 c6 d4 d5 exd5 cxd5|Caro-Kann, Exchange
e4 c6 d4 d5 exd5 cxd5 c4 Nf6|Caro-Kann, Panov Attack
e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5|Caro-Kann, Classical
e4 d5|Scandinavian Defence
e4 d5 exd5 Qxd5 Nc3 Qa5|Scandinavian, Main Line
e4 d5 exd5 Qxd5 Nc3 Qd6|Scandinavian, Qd6
e4 d5 exd5 Nf6|Scandinavian, Modern
e4 d6 d4 Nf6 Nc3 g6|Pirc Defence
e4 g6 d4 Bg7|Modern Defence
e4 Nf6 e5 Nd5|Alekhine Defence
e4 Nc6|Nimzowitsch Defence
e4 b6|Owen Defence
d4|Queen's Pawn Opening
d4 d5|Closed Game
d4 d5 Bf4|London System
d4 d5 Bf4 Nf6 e3 c5 c3|London System
d4 Nf6 Bf4|London System
d4 d5 Nf3 Nf6 Bf4|London System
d4 d5 Nf3 Nf6 e3|Colle System
d4 d5 e4|Blackmar-Diemer Gambit
d4 d5 c4|Queen's Gambit
d4 d5 c4 dxc4|Queen's Gambit Accepted
d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5|Queen's Gambit Accepted
d4 d5 c4 e6|Queen's Gambit Declined
d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7|Queen's Gambit Declined, Orthodox
d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5|Queen's Gambit Declined, Exchange
d4 d5 c4 e6 Nc3 c5|Tarrasch Defence
d4 d5 c4 c6|Slav Defence
d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4|Slav Defence, Main Line
d4 d5 c4 c6 Nf3 Nf6 Nc3 e6|Semi-Slav Defence
d4 d5 c4 e5|Albin Countergambit
d4 d5 c4 Nc6|Chigorin Defence
d4 Nf6|Indian Game
d4 Nf6 Bg5|Trompowsky Attack
d4 Nf6 c4 e6 Nc3 Bb4|Nimzo-Indian Defence
d4 Nf6 c4 e6 Nf3 b6|Queen's Indian Defence
d4 Nf6 c4 e6 Nf3 Bb4+|Bogo-Indian Defence
d4 Nf6 c4 e6 g3 d5|Catalan Opening
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6|King's Indian Defence
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5|King's Indian, Classical
d4 Nf6 c4 g6 Nc3 d5|Grunfeld Defence
d4 Nf6 c4 c5 d5 e6|Benoni Defence
d4 Nf6 c4 c5 d5 b5|Benko Gambit
d4 Nf6 c4 e5|Budapest Gambit
d4 f5|Dutch Defence
d4 e6|Horwitz Defence
c4|English Opening
c4 e5|English, Reversed Sicilian
c4 e5 Nc3 Nf6|English, Reversed Sicilian
c4 c5|English, Symmetrical
c4 Nf6|English, Anglo-Indian
Nf3|Reti Opening
Nf3 d5 c4|Reti Opening
Nf3 d5 g3|King's Indian Attack
Nf3 Nf6|Reti Opening
f4|Bird's Opening
f4 e5|From's Gambit
b3|Nimzowitsch-Larsen Attack
b4|Polish Opening
g3|Hungarian Opening
Nc3|Van Geet Opening
g4|Grob Opening
a3|Anderssen's Opening
a3 d5|Anderssen's Opening
e3|Van 't Kruijs Opening
d3|Mieses Opening
e4 e5 Ke2|Bongcloud Attack
e4 e5 Nf3 Nf6 Nxe5 Nc6|Stafford Gambit
e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7|Petrov Defence, Cochrane Gambit
e4 e5 Nf3 d5|Elephant Gambit
e4 e5 Nf3 f5|Latvian Gambit
e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5|Halloween Gambit
e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 O-O Nxe4 Nc3|Nakhmanson Gambit
e4 e5 Nf3 Nc6 Bc4 Nd4|Blackburne Shilling Gambit
e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4|Ruy Lopez, Fishing Pole
e4 c5 Nc3 Nc6 f4|Sicilian, Grand Prix Attack
e4 c6 d4 d5 f3|Caro-Kann, Fantasy
e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5|Caro-Kann, Alien Gambit
e4 d5 Nf3|Tennison Gambit
e4 a6|St. George Defence
e4 d6 d4 Nf6 Nc3 c6|Czech Defence
d4 e5|Englund Gambit
d4 d5 e3 Nf6 Bd3 e6 f4|Stonewall Attack
d4 d5 Nc3 Nf6 Bf4|Jobava London
d4 Nf6 Nf3 e6 Bg5|Torre Attack
d4 Nf6 Nf3 g6 Bg5|Torre Attack
e3 d5 d3 e5 Ne2 Nf6 Ng3|The Cow
e3 e5 d3 d5 Ne2 Nf6 Ng3|The Cow
c3|Saragossa Opening`;

const clean = (s) => s.replace(/[+#]/g, '');
export const OPENINGS = LIST.trim().split('\n').map((l) => { const [moves, name] = l.split('|'); return [clean(moves), name]; });
const names = new Map(OPENINGS), book = new Set();
const known = new Set(), through = (moves, sets) => { let s = ''; for (const m of moves.split(' ')) { s += (s && ' ') + m; for (const x of sets) x.add(s); } };
for (const [moves] of OPENINGS) through(moves, [book, known]);
// The openings that have a lesson. Doubtful and odd ones have a name too, but their moves are not book moves: the coach still says what is wrong with them.
for (const o of LESSONS) if (o.key) { if (!names.has(o.key)) names.set(o.key, o.name.replaceAll('’', "'")); through(o.key, o.risky || o.section === 'rare' ? [known] : [book, known]); }

// For the moves played so far: how many are book moves, and the last opening name reached.
export function opening(sans) {
  let s = '', ply = 0, name = '', sound = true;
  for (const m of sans) { s += (s && ' ') + clean(m); if (!known.has(s)) break; sound &&= book.has(s); if (sound) ply++; name = names.get(s) || name; }
  return { ply, name };
}
