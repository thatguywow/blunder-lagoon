// Opening lessons. Used by the page (the lesson itself) and the server (the coach's replies in a
// practice game). side is the side whose opening it is: `learn` teaches that side, `defend` the other.
//
// A line is [name, moves, what to do next]. Text in braces explains the move before it. A move
// without a note is described from the position (facts in commentary.js), and lines that begin the
// same share their notes, so a note is written once. Within one set, the student has exactly one
// move in each position. `npm test` checks that, and tools/check-lessons.js asks Stockfish.
import { MORE } from './lessons-more.js';
import { BLACK } from './lessons-black.js';
import { RARE } from './lessons-rare.js';
import { WHITE } from './lessons-white.js';
import { COMMON } from './lessons-words.js';

export const SECTIONS = [
  { id: 'e4', name: 'White, starting with e4', note: 'Open games with quick attacks' },
  { id: 'd4', name: 'White, starting with d4 or a flank move', note: 'Slower games with steady pressure' },
  { id: 'be4', name: 'Black against e4', note: 'What to answer to the most common first move' },
  { id: 'bd4', name: 'Black against d4', note: 'Setups against the queen’s pawn' },
  { id: 'crowd', name: 'Crowd favourites', note: 'Made popular by players online. Great fun, and some are risky' },
  { id: 'rare', name: 'Offbeat openings', note: 'Odd first moves that hardly anyone knows. Good for a surprise' },
];
const LEVEL = ['', 'Easy', 'Medium', 'Hard'];
export const levelName = (o) => LEVEL[o.level];

// Lines that two lessons share.
const QGD = [
  ['Main line', 'd4 d5 c4 {White offers a pawn on the side to pull yours away from the centre.} e6 {Hold d5 with a pawn. If White takes, you take back with a pawn and keep your share of the centre.} Nc3 Nf6 {Develop and defend d5 once more.} Bg5 {The pin makes your knight a weaker defender of d5.} Be7 {Step out of the pin at once and get ready to castle.} e3 O-O {King first. Now you can think about the centre.} Nf3 h6 {Ask the bishop where it wants to go before you do anything else.} Bh4 b6 {Your light bishop is locked in by the pawn on e6, so give it the long diagonal from b7.} cxd5 Nxd5 {Take with the knight. It offers trades, and trades help the side with less room.} Bxe7 Qxe7', 'Next come Bb7, Rd8 and the freeing push c5. When you get c5 in safely, you have solved the opening.'],
  ['Exchange', 'd4 d5 c4 e6 Nc3 Nf6 cxd5 {White fixes the centre early.} exd5 {Take with the pawn. That also opens the diagonal of your bishop on c8.} Bg5 Be7 e3 O-O Bd3 Nbd7 {Support the knight on f6, so a trade there does not spoil your pawns.} Nge2 Re8 {The e-file is half open. Put a rook on it.} O-O Nf8 {A standard regrouping. The knight guards h7 and can go to g6 or e6.}', 'White will push pawns on the queenside. Look for play on the e-file, with a knight on e4.'],
  ['Catalan style', 'd4 d5 c4 e6 Nf3 Nf6 g3 {White aims a bishop at d5 and the queenside.} Be7 Bg2 O-O O-O dxc4 {Now taking is good. White needs time to win the pawn back.} Qc2 a6 {Prepare b5, which holds the pawn or wins time against the queen.} Qxc4 b5 {Hit the queen and make room for the bishop.} Qc2 Bb7 {Face the bishop on g2. That takes the sting out of White’s best piece.}', 'Finish with Nbd7 and c5. Your pieces come out with no trouble.'],
];
const QGD_WHITE = ['Declined', 'd4 {Take the centre and open the way for the bishop on c1.} d5 c4 {Attack d5 from the side. It is not a real gambit: you nearly always get the pawn back.} e6 {Black keeps a pawn in the centre, but the bishop on c8 is now shut in.} Nc3 {Put more pressure on d5.} Nf6 cxd5 {Fix the centre. The plan is now simple to follow.} exd5 Bg5 {Pin the knight that defends d5.} Be7 e3 {Support d4 and open the way for the other bishop.} c6 Bd3 {The bishop looks at h7.} O-O Qc2 {Queen and bishop line up on h7, and c-file pressure comes later.} Nbd7 Nge2 {From here the knight leaves the f-pawn free to move.}', 'Castle. Then either push b4 and b5 to make a weak pawn on c6, or play f3 and e4 in the centre.'];
const SLAV_WHITE = ['Slav', 'd4 d5 c4 c6 {Black holds d5 and keeps the diagonal of the bishop on c8 open.} Nf3 Nf6 Nc3 dxc4 {Black takes now, and threatens to keep the pawn with b5.} a4 {Stop b5 before you go after the pawn.} Bf5 e3 {Now the bishop wins the pawn back.} e6 Bxc4 {The pawn is back, and the bishop stands well.} Bb4 O-O {Castle. Every one of your pieces has a future.}', 'Aim for the push e4, prepared by Qe2 or Nh4. It gives you a broad centre.'];
const NAJ_W = 'e4 c5 Nf3 {Develop and prepare to open the centre.} d6 d4 {Open the game while you are ahead in development.} cxd4 Nxd4 {The knight stands in the middle, and you have more room.} Nf6 Nc3 {Defend e4 and develop.}';
const NAJ_B = 'e4 c5 {Fight for d4 from the side. The game will not be symmetrical, and both sides can play for a win.} Nf3 d6 {Guard e5, so White cannot chase your knight away with e5.} d4 cxd4 {Trade a side pawn for a centre pawn. That is what the Sicilian is about.} Nxd4 Nf6 {Attack e4. White has to defend it with the knight, which blocks the pawn on c2.}';

export const LESSONS = [
  // ---------------------------------------------------------------- White, e4
  { id: 'italian', name: 'Italian Game', side: 'w', section: 'e4', level: 1,
    about: 'The best first opening. You take the centre, bring out a knight and a bishop, and castle by move five or six.',
    ideas: ['Aim the bishop on c4 at f7, the weakest square in Black’s camp.', 'Play c3 to prepare the push d4.', 'Castle early.'],
    learn: [
      ['Quiet main line', 'e4 {Take the centre and open lines for your queen and bishop.} e5 Nf3 {Develop and attack the pawn on e5.} Nc6 Bc4 {This is the Italian bishop. It looks straight at f7, which only the king defends.} Bc5 c3 {Prepare d4. The pawn also gives your bishop a way back.} Nf6 d3 {Defend e4 first. You keep d4 for later, when it is stronger.} d6 O-O {King to safety, rook closer to the centre.} O-O Re1 {The rook supports e4 and the push d4.} a6 Bb3 {Step back before Black chases the bishop with b5 or Na5.} Ba7 {The bishop steps back, out of reach of a pawn on d4.} h3 {Keep a black bishop or knight off g4.}', 'Bring the knight from b1 to d2, f1 and g3. Then push d4 when your pieces support it.'],
      ['Two Knights, played quietly', 'e4 e5 Nf3 Nc6 Bc4 Nf6 {Black attacks e4 at once.} d3 {Defend the pawn calmly. This keeps you out of wild lines.} Be7 O-O O-O Re1 {Guard e4 again, so your knights are free to move.} d6 c3 {The bishop gets a way back to c2, and d4 is in the air.}', 'The plan is the same as before: Nbd2, Nf1, Ng3, and d4 at the right moment.'],
      ['The Nd4 trick', 'e4 e5 Nf3 Nc6 Bc4 Nd4 {A trap. If you grab the pawn on e5, Qg5 attacks your knight and g2 together.} Nxd4 {Do not touch e5. Just trade the knight that moved twice.} exd4 O-O {You are castled, and Black has no piece out.} Nf6 d3', 'You are ahead in development. Bring the knight to d2 and f3, or push f4 for an attack.'],
      ['Slow h6', 'e4 e5 Nf3 Nc6 Bc4 h6 {Black fears Ng5, but this costs time.} d4 {When Black wastes a move, open the centre.} exd4 Nxd4 {Your knight and bishop are both active now.} Nf6 Nc3 {Defend e4 with another developing move.}', 'Castle and use your lead. Every open line helps the side with more pieces out.'],
    ],
    defend: [
      ['Quiet main line', 'e4 e5 {Take your share of the centre.} Nf3 Nc6 {Defend e5 and develop.} Bc4 Bc5 {Your bishop does the same job as White’s: it looks at f2.} c3 Nf6 {Attack e4 before White gets d4 in.} d3 d6 {Hold e5 for good and open the way for the bishop on c8.} O-O O-O Re1 {The rook lines up behind the pawn on e4.} a6 {Give the bishop a safe home on a7.} Bb3 {The bishop steps back before you can chase it.} Ba7 {From here the bishop still looks at f2 and is hard to chase.} h3 h6 {Keep White’s bishop and knight off g5.}', 'You are equal. Ideas are Be6 to trade White’s best bishop, or Ne7 and Ng6.'],
      ['White pushes d4', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ {Give check. If you just retreat, White’s two centre pawns roll forward.} Bd2 Bxd2+ {Trade, so White loses time taking back.} Nbxd2 d5 {Break the centre at once. This is the move to remember.} exd5 Nxd5', 'White’s pawn on d4 stands alone. Block it with your knight on d5, castle, and press against it.'],
      ['Evans Gambit', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 {White gives a pawn to win time.} Bxb4 {Take it. Declining gives White space for nothing.} c3 Be7 {The safest retreat. The bishop is out of the way of White’s pawns.} d4 Na5 {Hit the bishop that all the attacking ideas depend on.} Nxe5 Nxc4 Nxc4 d5 {Give nothing back but the centre. You open lines for your two bishops.}', 'Material is level, you have both bishops, and White’s attack is gone. Develop with Nf6 and castle.'],
    ] },
  { id: 'ruy', name: 'Ruy Lopez', side: 'w', section: 'e4', level: 2,
    about: 'The classic. You put pressure on the knight that defends e5 and build up slowly. Champions have played it for centuries.',
    ideas: ['Press on the knight on c6, which guards e5.', 'Build the centre with c3 and d4.', 'Keep the bishop: it will be strong on b3 or c2.'],
    learn: [
      ['Closed main line', 'e4 {Take the centre.} e5 Nf3 {Attack e5.} Nc6 Bb5 {Put pressure on the knight that defends e5.} a6 Ba4 {Keep the bishop and the pressure.} Nf6 O-O {You can leave e4 for a moment. If Black takes it, you open the e-file.} Be7 Re1 {Now e4 is defended, and you do threaten to take on c6 and then e5.} b5 Bb3 {From b3 the bishop looks at f7.} d6 c3 {Make a home on c2 for the bishop and prepare d4.} O-O h3 {Stop Bg4 before you push d4. The pin would be annoying.}', 'Play d4, then bring the knight over d2 and f1 to g3. You press for a long time.'],
      ['Berlin Defence', 'e4 e5 Nf3 Nc6 Bb5 Nf6 {Black attacks e4 at once.} O-O {Castle. The pawn comes back.} Nxe4 Re1 {Attack the knight down the open file.} Nd6 Nxe5 {You have the pawn back.} Be7 Bf1 {A small step that keeps the bishop and leaves the e-file open.} Nxe5 Rxe5 O-O d4 {Take space. Your rook and pawn control the centre.}', 'The position is calm and a little easier for you. Develop with Nc3 and Bf4.'],
      ['Open Defence', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 {This time Black takes the pawn.} d4 {Open the centre while the black king is still there.} b5 Bb3 d5 dxe5 {You have the pawn back, and the pawn on e5 takes f6 away from Black’s pieces.} Be6 c3 {Save the bishop from a trade and support the centre.}', 'Challenge the knight on e4 with Nbd2 and Bc2. Then your e-pawn supports an attack on the king.'],
      ['Early d6', 'e4 e5 Nf3 Nc6 Bb5 d6 {Black defends e5 and pins its own knight.} d4 {Hit e5 while the knight on c6 is tied up.} Bd7 Nc3 {Develop and defend e4.} exd4 Nxd4 {You have more room and freer pieces.}', 'Castle and enjoy the extra space. Black’s position is solid but cramped.'],
    ],
    defend: [
      ['Closed main line', 'e4 e5 Nf3 Nc6 Bb5 a6 {Ask the bishop to decide. If it takes, you get the bishop pair.} Ba4 Nf6 {Counter by attacking e4.} O-O Be7 {Get ready to castle.} Re1 b5 {White was about to take on c6 and e5. Chase the bishop first.} Bb3 d6 {Hold e5.} c3 {It prepares d4 and gives the bishop a way back to c2.} O-O h3 Na5 {Go after the bishop on b3 and clear the way for your c-pawn.} Bc2 {The bishop leaves your knight’s reach and stays on the board.} c5 {Take space on the queenside and fight for d4.} d4 Qc7 {Defend e5 and stand on the c-file.}', 'You have a solid centre and play on the queenside. This has been trusted for a hundred years.'],
      ['Exchange', 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 {Take towards the edge here. It opens lines for the queen and the bishop on c8.} O-O f6 {Defend e5 firmly.} d4 exd4 Nxd4 c5 {Push the knight away.} Nb3 Qxd1 {Trade queens. In the endgame your two bishops count for more.} Rxd1 Bg4 {Develop with an attack on the rook.} f3 Be6', 'You have the bishop pair, White has the better pawns. Castle long and keep the position open.'],
      ['Quiet d3', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 d3 b5 {Chase the bishop now that it has nothing better.} Bb3 Bc5 {Since White is quiet, the bishop can go to its most active square.} c3 {It prepares d4 and gives the bishop a way back to c2.} d6 O-O O-O', 'You are fully equal. Keep an eye on d4 and think about Bb6 when it comes.'],
    ] },
  { id: 'scotch', name: 'Scotch Game', side: 'w', section: 'e4', level: 2,
    about: 'You open the centre on move three. There is less theory than in the Ruy Lopez, and you get free piece play.',
    ideas: ['Open the centre early with d4.', 'Use your extra space and quick development.', 'Remember the push e5 when Black takes on c6 with a pawn.'],
    learn: [
      ['Nf6, the Mieses', 'e4 {Take the centre.} e5 Nf3 {Attack e5.} Nc6 d4 {Break open the centre at once.} exd4 Nxd4 {Your knight stands in the middle of the board.} Nf6 Nxc6 {Trade, so that e5 comes with force.} bxc6 e5 {Kick the knight.} Qe7 {Black pins the pawn to your king.} Qe2 {Defend the pawn. The queens stand a little awkwardly for both sides.} Nd5 c4 {Kick the knight again.} Ba6 b3 {Defend c4 and prepare a bishop on b2.}', 'Play Bb2, Nd2 and castle long. Your pawns hold a lot of space.'],
      ['Bc5, the classical way', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 {Black attacks your knight.} Be3 {Defend it and develop. There is a trick: Nxc6 would open the bishop’s attack on c5.} Qf6 c3 {Support the knight on d4.} Nge7 Bc4 {Develop to an active square.} O-O O-O', 'Drive back the black queen with f4 or Nd2 and Nf3, and use your centre.'],
      ['Qh4, the greedy way', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4 {Black attacks e4 early.} Nc3 {Develop and defend the pawn.} Bb4 Be2 {Give the pawn away. Your lead in development is worth more.} Qxe4 Nb5 {Hit c7. The black king will have to move.} Bxc3+ bxc3 Kd8 {The king had to guard c7, so it can no longer castle.} O-O {Now every open line is yours.}', 'Open the centre with Re1 and Bf4. A king on d8 does not stay happy for long.'],
    ],
    defend: [
      ['Nf6, the Mieses', 'e4 e5 Nf3 Nc6 d4 exd4 {Take. Holding e5 any other way gives White an easy game.} Nxd4 Nf6 {Develop and attack e4.} Nxc6 bxc6 {Take towards the centre.} e5 Qe7 {Pin the pawn to the king, so your knight does not have to leave yet.} Qe2 Nd5 {Now the knight goes to the centre.} c4 Ba6 {Pin the pawn on c4 to the queen.} b3 {It backs up the pawn on c4.} g6 {Bring the other bishop to g7, where it hits e5.}', 'Attack the pawn on e5 with Bg7 and castle. If it falls, you are better.'],
      ['Four Knights style', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 {Pin the knight that guards e4.} Nxc6 bxc6 Bd3 d5 {Strike in the centre at once.} exd5 cxd5 O-O O-O', 'You are equal. Your centre pawns and active bishops make up for the split pawns.'],
      ['Scotch Gambit', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 {White leaves the pawn and develops.} Nf6 {Do not cling to the pawn. Attack e4.} e5 d5 {The key answer. Hit the bishop instead of moving the knight.} Bb5 Ne4 {The knight has a strong post.} Nxd4 Bc5 {Develop fast and look at f2.}', 'Castle and enjoy your active pieces. White’s attack never started.'],
    ] },
  { id: 'fourknights', name: 'Four Knights Game', side: 'w', section: 'e4', level: 1,
    about: 'Both sides bring out both knights. It is easy to understand, and hard to go wrong early.',
    ideas: ['Develop every piece before you attack.', 'Pin with Bb5 and Bg5.', 'Keep the centre stable with d3.'],
    learn: [
      ['Spanish, symmetrical', 'e4 {Take the centre.} e5 Nf3 {Attack e5.} Nc6 Nc3 {Develop and defend e4 at the same time.} Nf6 Bb5 {Put pressure on the knight that guards e5.} Bb4 O-O {Castle. Now the threat to win e5 is real.} O-O d3 {Protect e4 and let the bishop on c1 out.} d6 Bg5 {Pin the knight. With the knight on c3 you threaten Nd5.}', 'If Black copies you with Bg4, play Nd5 first. The side that moves first profits from the symmetry.'],
      ['Rubinstein, Nd4', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Nd4 {Black attacks your bishop.} Ba4 {Keep the bishop and let Black show the idea.} Bc5 Nxe5 {Take the pawn. It is safe.} O-O Nd3 {Come back and hit the bishop on c5.} Bb6 e5 {Gain space and push the knight away.}', 'Black has some activity for the pawn. Castle soon and trade pieces.'],
      ['Three Knights with Bc5', 'e4 e5 Nf3 Nc6 Nc3 Bc5 {A natural move with a flaw.} Nxe5 {A short tactic. You give the knight for a moment.} Nxe5 d4 {The fork wins the piece back, because the pawn attacks the bishop and the knight.} Bd6 dxe5 Bxe5 Bd3 {You have the freer game.}', 'Castle and push f4. It gains time against the bishop on e5.'],
    ],
    defend: [
      ['Copy safely', 'e4 e5 Nf3 Nc6 Nc3 Nf6 {Develop and attack e4.} Bb5 Bb4 {Answer in kind: your bishop looks at the other knight.} O-O O-O d3 d6 {Protect e5 and free the bishop on c8.} Bg5 Bxc3 {Stop copying here. Otherwise Nd5 hurts.} bxc3 Qe7 {Guard f6 again and prepare to bring the knight to e6.}', 'Play Nd8 and Ne6 to challenge the bishop on g5. That is the classic plan.'],
      ['Scotch Four Knights', 'e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 {Pin the knight that guards e4.} Nxc6 bxc6 Bd3 d5 {Break in the centre before White settles.} exd5 cxd5 O-O O-O Bg5 c6 {Support d5 firmly.}', 'You are equal. Put a rook on b8 or e8 and develop the bishop.'],
      ['Italian Four Knights', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4 Nxe4 {A small trick worth knowing. You get the piece back.} Nxe4 d5 {The fork. The pawn attacks the bishop and the knight.} Bd3 dxe4 Bxe4 Bd6', 'You have a pawn in the centre and easy development. Castle next.'],
    ] },
  { id: 'friedliver', name: 'Fried Liver Attack', side: 'w', section: 'e4', level: 2, gambit: true,
    about: 'You go for f7 on move four. If Black does not know the answer, the king is dragged out into the open.',
    ideas: ['Attack f7 with the bishop and the knight together.', 'If Black takes on d5 with the knight, sacrifice on f7.', 'Know the quiet line too, because a prepared Black will play it.'],
    learn: [
      ['The sacrifice', 'e4 {Take the centre.} e5 Nf3 {Attack e5.} Nc6 Bc4 {Aim at f7.} Nf6 Ng5 {Two pieces attack f7, and only the king defends it.} d5 {The only good way to block the bishop.} exd5 Nxd5 {The natural move, and the one you are waiting for.} Nxf7 {Give the knight to pull the king out.} Kxf7 Qf3+ {Check, and the knight on d5 is attacked twice.} Ke6 {The king has to stay with the knight.} Nc3 {A third attacker on d5.} Nb4 O-O {Castle. The e-file is about to open against the king.}', 'Open the centre with d4 and Re1. Count attackers and defenders of d5 on every move.'],
      ['Black knows it, Na5', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 {The best defence. Black gives a pawn for activity.} Bb5+ {Keep the bishop and stay a pawn up.} c6 dxc6 bxc6 Be2 {Step back to safety.} h6 Nf3 {The knight returns.} e4 Ne5 {Jump to the centre. Do not go back to g1.}', 'You have an extra pawn, Black has open lines. Castle and play d4 or d3.'],
      ['Traxler, Bc5', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 {A wild counterattack. Black ignores f7.} Bxf7+ {Take with the bishop, not the knight. It is the safer way.} Ke7 Bb3 {You won a pawn, and the king can no longer castle.} Rf8 O-O', 'Bring your pieces out and keep your king safe. The extra pawn and the black king on e7 speak for you.'],
    ],
    defend: [
      ['Main line, Na5', 'e4 e5 Nf3 Nc6 Bc4 Nf6 {Attack e4. But know what comes next.} Ng5 d5 {Block the bishop. This is the only good move.} exd5 Na5 {Do not take on d5, because of Nxf7. Attack the bishop instead.} Bb5+ c6 {Give a pawn for quick development.} dxc6 bxc6 Be2 h6 {Send the knight home.} Nf3 e4 {Chase it again.} Ne5 Bd6 {Develop with an attack on the knight.}', 'You are a pawn down and far ahead in activity. Castle and keep chasing White’s pieces.'],
      ['Main line, Bd3', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Bd3 {White guards e4 in an odd way.} Nd5 {Uncover the queen’s attack on the knight on g5, and head for f4.} Nf3 Bd6 O-O Nf4 {The knight attacks the bishop on d3 and looks at g2.}', 'Your pieces swarm around White’s king. Castle and use the open lines.'],
      ['White keeps it with d3', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 d3 h6 Nf3 e4 {Push. The pawn hits the knight and opens lines.} Qe2 Nxc4 {Take the bishop now.} dxc4 Bc5', 'Castle and use your lead. White’s king has not found safety yet.'],
    ] },
  { id: 'evans', name: 'Evans Gambit', side: 'w', section: 'e4', level: 3, gambit: true,
    about: 'You give the b-pawn to win time, build a big centre and attack fast. A favourite of the nineteenth century.',
    ideas: ['Give b4 to gain time with c3 and d4.', 'Open lines toward f7.', 'Play fast: the attack counts, not the pawn.'],
    learn: [
      ['Ba5, the main line', 'e4 {Take the centre.} e5 Nf3 {Attack e5.} Nc6 Bc4 {Aim at f7.} Bc5 b4 {Offer the pawn. Black’s bishop will be chased around.} Bxb4 c3 {Hit the bishop and prepare d4.} Ba5 d4 {Build the centre with full speed.} exd4 O-O {Castle first. Time matters more than the pawn.} Nge7 cxd4 {A perfect pawn centre.} d5 exd5 Nxd5 Ba3 {Stop Black from castling.}', 'The black king is stuck in the middle. Open lines with Re1 and Qb3.'],
      ['Be7, the safe way', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 d4 Na5 {Black goes after your bishop.} Be2 {Keep the bishop. Your centre is worth the pawn.} exd4 Qxd4 {The queen is strong here, and it hits g7.} Nf6 e5 {Gain space with tempo.}', 'Castle, and press on the kingside. Black is still undeveloped.'],
      ['Declined with Bb6', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 {Black says no.} a4 {Gain space and get ready to push a5 against the bishop.} a6 Nc3 {Develop. Nd5 would hit the bishop.} Nf6 Nd5', 'You have free space on the queenside. Castle and play d3.'],
    ],
    defend: [
      ['Give it back', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 {Take the pawn.} c3 Be7 {The safest retreat.} d4 Na5 {Attack the bishop that carries the attack.} Nxe5 Nxc4 Nxc4 d5 {Open lines for your two bishops.} exd5 Qxd5 {The queen is well placed and hits c4.}', 'You have the two bishops and no worries. Develop with Nf6 and castle.'],
      ['White keeps the bishop', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 d4 Na5 Be2 exd4 Qxd4 Nf6 {Invite e5, then jump out of the way.} e5 Nc6 {Win time against the queen.} Qf4 Nd5 {The knight takes a central square and hits the queen.}', 'You are a pawn up. Push d6 to break White’s centre, then castle.'],
    ] },
  { id: 'vienna', name: 'Vienna Game', side: 'w', section: 'e4', level: 2,
    about: 'A cousin of the King’s Gambit. You develop first and push f4 a move later, when it is safer.',
    ideas: ['Play Nc3 first, then f4.', 'Open the f-file for the rook.', 'Punish Black for copying with Qg4.'],
    learn: [
      ['Vienna Gambit, d5', 'e4 {Take the centre.} e5 Nc3 {Develop and guard e4 before you do anything else.} Nf6 f4 {Now attack e5 from the side.} d5 {The best answer. Black strikes back in the centre.} fxe5 Nxe4 Nf3 {Develop and guard against Qh4+.} Be7 d4 {Take space and support e5.} O-O Bd3 {Challenge the knight on e4.}', 'Castle. Your rook stands on the half-open f-file, and the pawn on e5 cramps Black.'],
      ['Gambit accepted', 'e4 e5 Nc3 Nf6 f4 exf4 {This runs into trouble.} e5 {Kick the knight. It has no good square.} Ng8 Nf3 {Develop and stop Qh4+.} d6 d4 {Hold e5 with a big centre.}', 'Win the pawn on f4 back with the bishop, then castle. Black has not developed a single piece.'],
      ['Both bishops out', 'e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 {Here the early queen is good. It hits g7, and the usual defence weakens Black.} g6 Qf3 {Now look at f7.} Nf6 Nge2 {Develop and keep the f-pawn free.}', 'Play d3 and Bg5. The holes around f6 and h6 do not go away.'],
    ],
    defend: [
      ['Strike back with d5', 'e4 e5 Nc3 Nf6 {Develop and prepare d5.} f4 d5 {Do not take on f4. Hit the centre.} fxe5 Nxe4 {The knight stands very well here.} Nf3 Be7 {Get ready to castle.} d4 O-O Bd3 f5 {Support the knight on e4.}', 'You are equal. If White takes on f6, your rook gets the open file.'],
      ['Bc4', 'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Na5 {Trade off the bishop that looks at f7.} Nge2 Nxc4 dxc4 Be7', 'You have the bishop pair and a sound position. Castle and play d6 and Be6.'],
      ['Quiet g3', 'e4 e5 Nc3 Nf6 g3 {It makes room for the bishop on g2.} d5 {When White is slow, take the centre.} exd5 Nxd5 Bg2 Nxc3 {Trade before the knight is pushed around.} bxc3 Bd6', 'Castle and develop freely. You have an easy game.'],
    ] },
  { id: 'kingsgambit', name: 'King’s Gambit', side: 'w', section: 'e4', level: 3, gambit: true,
    about: 'The most romantic opening. You give a pawn on move two to open the f-file and rule the centre.',
    ideas: ['Give f4 to pull Black’s pawn off e5.', 'Castle fast and use the f-file.', 'Your own king is open too, so do not waste time.'],
    learn: [
      ['Accepted with g5', 'e4 {Take the centre.} e5 f4 {Offer the pawn to open the f-file.} exf4 Nf3 {Stop Qh4+ and develop.} g5 {Black tries to keep the pawn.} h4 {Attack the pawn chain at once, before it is solid.} g4 Ne5 {The knight takes a strong post and looks at g4 and f7.} Nf6 Bc4 {Aim at f7.} d5 exd5 Bd6 d4 {Hold the centre and open your bishop toward f4.}', 'Play Bxf4 when you can, and castle if possible. Both kings are in danger.'],
      ['Modern Defence, d5', 'e4 e5 f4 exf4 Nf3 d5 {Black gives the pawn back to develop.} exd5 Nf6 Bc4 {Develop and hold d5 for now.} Nxd5 O-O {King safe, rook on the f-file.} Be7 Bxd5 {Trade, and win time against the queen.} Qxd5 Nc3', 'Win back f4 with d4 and Bxf4. You are ahead in development.'],
      ['Declined with Bc5', 'e4 e5 f4 Bc5 {The bishop stops you from castling. Do not take e5: Qh4+ would win at least a rook.} Nf3 {Now e5 is a real target.} d6 c3 {Prepare d4 to shut the bishop out.} Nf6 d4 exd4 cxd4 Bb6 Nc3', 'You have a big centre. Finish with Bd3 and Be3, then castle.'],
      ['Falkbeer, d5 at once', 'e4 e5 f4 d5 {Black counterattacks.} exd5 e4 d3 {Challenge the pawn that cramps you.} Nf6 dxe4 Nxe4 Nf3', 'Develop with Qe2 or Bd3 and castle. Watch the squares around your king.'],
    ],
    defend: [
      ['Modern Defence', 'e4 e5 f4 exf4 {Take the pawn.} Nf3 d5 {Give it back at once. This gives you an easy game.} exd5 Nf6 {Develop. The pawn on d5 can wait.} Bc4 Nxd5 {Now take it. The knight also defends f4.} O-O Be7 d4 O-O', 'White has to spend time to win f4 back. You are safe and equal.'],
      ['Bishop’s Gambit', 'e4 e5 f4 exf4 Bc4 {White allows Qh4+.} Nf6 {You do not need the check. Develop and attack e4.} Nc3 c6 {Prepare d5.} Bb3 {The bishop steps back before you push d5.} d5 {The freeing move again.} exd5 cxd5 d4 Bd6 {Protect the pawn on f4.}', 'Castle. You keep an extra pawn or get a good game when White wins it back.'],
    ] },
  { id: 'danish', name: 'Danish Gambit', side: 'w', section: 'e4', level: 2, gambit: true,
    about: 'You give up to two pawns, and your two bishops point straight at Black’s kingside.',
    ideas: ['Give pawns for open lines.', 'Put the bishops on c4 and b2.', 'Attack before Black gets developed.'],
    learn: [
      ['Fully accepted', 'e4 {Take the centre.} e5 d4 {Open the centre right away.} exd4 c3 {Offer a second pawn.} dxc3 Bc4 {And a third. Development is what you buy.} cxb2 Bxb2 {Look at these two bishops.} d5 {Black gives one back to breathe.} Bxd5 Nf6 Bxf7+ {A small tactic: the king is pulled away from the queen.} Kxf7 Qxd8 {The queen falls, but Black has an answer.} Bb4+ Qd2 Bxd2+ Nxd2 {The pawns are level again.}', 'The queens are gone and you have more pawns on the kingside. Develop with Ngf3 and castle.'],
      ['Declined with d5', 'e4 e5 d4 exd4 c3 d5 {The best answer.} exd5 Qxd5 cxd4 {You get a pawn in the centre and open lines.} Nc6 Nf3 {Defend d4 and develop.} Bg4 Nc3 {Win time against the queen. You can afford the pin.} Bb4 Be2', 'Castle. Your d-pawn stands alone, but your pieces are active.'],
    ],
    defend: [
      ['The clean answer, d5', 'e4 e5 d4 exd4 c3 d5 {Do not get greedy. Hit back in the centre.} exd5 Qxd5 cxd4 Nc6 {Attack d4.} Nf3 Bg4 {Attack its defender.} Be2 Bb4+ {Develop with check.} Nc3 Bxf3 {Remove the defender.} Bxf3 Qc4 {The queen stops White from castling.}', 'White’s d-pawn is weak and the king is stuck for a while. Castle long or bring the knight to e7.'],
      ['Centre Game', 'e4 e5 d4 exd4 Qxd4 Nc6 {Win time against the queen.} Qe3 Nf6 Nc3 Bb4 {Pin the knight and put pressure on e4.} Bd2 O-O O-O-O Re8 {Line up against e4 and the queen behind it.}', 'You are better developed. Push d6 or d5 and use the e-file.'],
    ] },
  { id: 'alapin', name: 'Alapin Sicilian', side: 'w', section: 'e4', level: 1,
    about: 'A simple answer to the Sicilian. You avoid piles of theory and get a classical pawn centre.',
    ideas: ['Play c3 to build a centre with d4.', 'Accept a lone d-pawn if you get active pieces.', 'Develop quickly toward the kingside.'],
    learn: [
      ['Nf6', 'e4 {Take the centre.} c5 c3 {Prepare d4, so that you can take back with a pawn.} Nf6 {Black attacks e4 while your knight cannot use c3.} e5 {Kick the knight.} Nd5 d4 {Now you have your centre.} cxd4 Nf3 {No hurry to take back. Develop first.} Nc6 cxd4 {There is the pawn centre you wanted.} d6 Bc4 {Hit the knight and aim at f7.} Nb6 Bb5 {Pin the knight that attacks your centre.}', 'Castle and hold e5 as long as you can. If it is traded, your pieces come out fast.'],
      ['d5', 'e4 c5 c3 d5 {Black uses the fact that your knight cannot attack a queen from c3.} exd5 Qxd5 d4 {Build the centre.} Nf6 Nf3 {Develop and guard d4.} e6 Bd3 {Point the bishop at the kingside.} Nc6 O-O', 'If Black takes on d4, take back with the c-pawn and your knight gets c3.'],
      ['e6, like a French', 'e4 c5 c3 e6 d4 {Take the space you prepared.} d5 exd5 {Keep it simple and open.} exd5 Nf3 {Develop.} Nc6 Bb5 {Pin the knight and get ready to castle.}', 'Castle and put pressure on d5. Black often ends up with a lone pawn there.'],
    ],
    defend: [
      ['d5, the direct way', 'e4 c5 c3 d5 {Punish c3 at once: the white knight cannot chase your queen from there.} exd5 Qxd5 d4 Nf6 {Develop.} Nf3 Bg4 {Pin the knight that guards d4.} Be2 e6 O-O Nc6 {Add pressure on d4.}', 'You are equal. Trade on d4 at the right time and play against the lone pawn.'],
      ['White takes on c5', 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 dxc5 Qxc5 {Take back and stay active.} Nf3 Nc6 Be3 Qa5', 'The position is level. Bring the bishop out to f5 or g4 and castle.'],
    ] },

  // ---------------------------------------------------------------- White, d4 and flank
  { id: 'queensgambit', name: 'Queen’s Gambit', side: 'w', section: 'd4', level: 2,
    about: 'The main opening after d4. You offer a side pawn to win the fight for the centre.',
    ideas: ['Use c4 to put pressure on d5.', 'Win the pawn back calmly if Black takes.', 'Push e4 when you are ready.'],
    learn: [QGD_WHITE,
      ['Accepted', 'd4 d5 c4 dxc4 {Black takes. The centre is yours.} e3 {Open the bishop’s way to c4.} Nf6 Bxc4 {The pawn is back.} e6 Nf3 {Develop and guard d4.} c5 O-O {King first.} a6 Bb3 {Step back before b5 comes with tempo.}', 'Play Nc3 and Qe2, then push e4 or d5. Your pieces are a little faster.'],
      ['Black clings to the pawn', 'd4 d5 c4 dxc4 e3 b5 {Black tries to keep the pawn. That fails.} a4 {Attack the chain.} c6 axb5 {Open the a-file and the long diagonal.} cxb5 Qf3 {There it is. The rook on a8 is attacked and has no good defence.}', 'You win a piece. Remember this pattern, because it comes up a lot.'],
      SLAV_WHITE],
    defend: QGD },
  { id: 'london', name: 'London System', side: 'w', section: 'd4', level: 1,
    about: 'One setup against almost everything. You learn where the pieces go, and that is most of the work.',
    ideas: ['Bring the bishop to f4 before you play e3.', 'Build the triangle c3, d4 and e3.', 'Put a knight on e5 and attack the kingside.'],
    learn: [
      ['Against d5 and e6', 'd4 {Take the centre.} d5 Bf4 {The London bishop. It comes out before the pawn on e3 would lock it in.} Nf6 e3 {Support d4 and open the other bishop.} e6 Nf3 {Develop.} Bd6 Bg3 {Let Black take here if they want: you take back toward the centre and open the h-file.} O-O Bd3 {Look at h7.} c5 c3 {The triangle is complete. The centre is solid.} Nc6 Nbd2 {All your pieces are ready.}', 'Put a knight on e5, support it with f4, and attack the king.'],
      ['Against c5 and Qb6', 'd4 d5 Bf4 c5 {Black hits the centre early.} e3 Nc6 c3 {Hold the centre.} Qb6 {Black looks at b2.} Qb3 {Offer the trade. It covers b2 and stops the attack.} c4 Qc2 {Step back. Black’s pressure on d4 is gone.}', 'Break with e4 later. Black’s pawns have moved past the centre.'],
      ['Against g6', 'd4 Nf6 Bf4 g6 {It makes room for the bishop on g7.} e3 {Build your usual house.} Bg7 Nf3 O-O Be2 {Here the bishop is better on e2, because Black’s kingside is well covered.} d6 h3 {Keep a home on h2 for your bishop.}', 'Castle and play c4 or c3. You have a solid position with no weak points.'],
    ],
    defend: [
      ['c5 and Bd6', 'd4 d5 Bf4 c5 {Hit the centre before White is set.} e3 Nc6 {Add pressure on d4.} c3 Nf6 Nd2 e6 Ngf3 Bd6 {Challenge the London bishop. It is White’s best piece.} Bg3 {The bishop steps back, so a trade opens the h-file for White’s rook.} O-O Bd3 b6 {Bring the last bishop to b7.}', 'You are equal. Look for e5, which frees your whole game.'],
      ['c5 and Qb6', 'd4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 {The bishop left c1, so b2 needs a guard.} Qb3 c4 {Gain space with tempo.} Qc2 Bf5 {A clever point: if the queen takes, yours takes on b2.} Qc1 e6', 'You have space on the queenside. Push b5 and b4 next.'],
    ] },
  { id: 'catalan', name: 'Catalan Opening', side: 'w', section: 'd4', level: 3,
    about: 'The Queen’s Gambit with a bishop on g2. Quiet at first, and hard to shake off.',
    ideas: ['Put the bishop on g2 and press along the long diagonal.', 'Win back c4 with the queen.', 'Keep the pressure into the endgame.'],
    learn: [
      ['Open main line', 'd4 {Take the centre.} Nf6 c4 {Gain space.} e6 g3 {The Catalan idea: the bishop goes to g2.} d5 Bg2 {It looks at d5 and beyond, down to b7.} Be7 Nf3 O-O O-O dxc4 {Black takes when it is hard for you to win the pawn back at once.} Qc2 {Go after c4.} a6 {It prepares b5, to hold the extra pawn.} Qxc4 {The pawn is back.} b5 Qc2 Bb7 Bd2 {Prepare Ba5, which presses on c7.}', 'Stop c5 as long as you can. If Black never gets it in, the pawn on c7 stays weak.'],
      ['Check on b4', 'd4 Nf6 c4 e6 g3 d5 Bg2 Bb4+ Bd2 {Block with the bishop and offer a trade.} Be7 Nf3 {Develop as usual.} O-O O-O c6 Qc2 {Guard c4 and support e4.}', 'Play Nbd2 or Rd1, then push e4. That opens the diagonal for your bishop.'],
      ['Early dxc4', 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 {Develop first. The pawn will not run away.} c5 O-O {Castle and keep every option.} Nc6 Qa4 {Pin the knight and look at c4.}', 'Take back on c4, then trade on c5. Your bishop on g2 gives you a pull.'],
    ],
    defend: [
      ['Open main line', 'd4 Nf6 c4 e6 g3 {It makes room for the bishop on g2.} d5 {Take your place in the centre.} Bg2 Be7 Nf3 O-O O-O dxc4 {Take now. White needs two queen moves to get the pawn back.} Qc2 a6 {Prepare b5.} Qxc4 b5 {Win time.} Qc2 Bb7 {Neutralise the bishop on g2.} Bd2 Be4 {Win time against the queen again and stop e4.}', 'Finish with Nbd7 and push c5. Then you are fully equal.'],
      ['White plays a4', 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 a4 {White stops b5.} Bd7 {Head for c6, where the bishop fights for the long diagonal.} Qxc4 Bc6 {Now it stands against the bishop on g2.}', 'White’s a4 left a hole on b4. Put a piece there.'],
    ] },
  { id: 'trompowsky', name: 'Trompowsky Attack', side: 'w', section: 'd4', level: 2,
    about: 'A surprise on move two. You go for the knight on f6 and pull Black out of all known paths.',
    ideas: ['Attack the knight on f6 at once.', 'Trade on f6 if it doubles Black’s pawns.', 'Take the centre with e4 when Black lets you.'],
    learn: [
      ['Ne4', 'd4 {Take the centre.} Nf6 Bg5 {Annoy the knight on move two.} Ne4 {Black moves the knight again and hits your bishop.} Bf4 {Keep the bishop. Soon you will chase the knight.} d5 e3 {Build a solid base.} c5 Bd3 {Challenge the knight on e4.}', 'Trade on e4 or push f3. Then develop as in the London System.'],
      ['e6', 'd4 Nf6 Bg5 e6 e4 {Take the full centre. The pin makes it possible.} h6 Bxf6 {Trade before you lose time.} Qxf6 Nf3 {Develop.} d6 Nc3 {You have more space and faster pieces, Black has two bishops.}', 'Play Qd2 and castle long. Then push your kingside pawns.'],
      ['d5', 'd4 Nf6 Bg5 d5 Bxf6 {Double the pawns.} exf6 e3 {Now the plan is c4, against d5.} Bd6 c4 {Hit the only pawn that holds the centre.} dxc4 Bxc4', 'Develop with Nc3 and Nge2 and castle. Your centre pawn can move, Black’s doubled pawns cannot do much.'],
    ],
    defend: [
      ['Ne4 and c5', 'd4 Nf6 Bg5 Ne4 {Hit the bishop right away.} Bf4 c5 {Strike at d4, because the bishop no longer guards b2.} f3 Qa5+ {Give check before you move the knight.} c3 Nf6 {Come back. White’s knight cannot use c3 or f3 any more.} d5 Qb6 {Attack b2.}', 'Play e6 against the pawn on d5. White’s development is behind.'],
      ['Bishop to h4', 'd4 Nf6 Bg5 Ne4 Bh4 c5 {The same strike.} f3 g5 {Attack the bishop instead of saving the knight.} fxe4 gxh4 {Both sides took a piece. White’s centre pawns are doubled.} e3 Bh6 {Develop with an attack on e3.}', 'Trade on d4 and bring the queen to b6. White’s king is short of cover.'],
    ] },
  { id: 'english', name: 'English Opening', side: 'w', section: 'd4', level: 2,
    about: 'You start from the side with c4 and fight for d5. It is flexible and often turns into other openings.',
    ideas: ['Control d5 with the pawn on c4, the knight and the bishop on g2.', 'Play on the queenside with b4.', 'Let Black commit first.'],
    learn: [
      ['Reversed Sicilian', 'c4 {Fight for d5 from the side.} e5 Nc3 {Add control over d5.} Nf6 Nf3 {Attack e5.} Nc6 g3 {The bishop belongs on g2.} d5 cxd5 {Trade the side pawn for a centre pawn.} Nxd5 Bg2 {Press on d5 and the queenside.} Nb6 O-O Be7 d3 {Solid, and it opens the bishop on c1.}', 'Play a3 and b4 to gain space, and use the half-open c-file.'],
      ['Symmetrical', 'c4 c5 Nf3 {Prepare d4.} Nf6 Nc3 {Develop toward the centre.} Nc6 g3 {Again the bishop goes to g2.} d5 cxd5 Nxd5 Bg2 {Hit the knight on d5.} Nc7 {The knight steps back. Black often follows with e5 to hold the centre.} O-O', 'Play d3 and Be3, or a3 and b4, and work against the pawn on c5.'],
      ['Nf6 and e6', 'c4 Nf6 Nc3 e6 e4 {Take the centre before Black pins your knight.} d5 e5 {Push on and attack the knight.} d4 exf6 {Both sides grab a knight.} dxc3 bxc3 {Take back and build the centre.} Qxf6 d4 {You have a strong centre.}', 'Develop with Nf3 and Bd3. Your centre gives you easy play.'],
    ],
    defend: [
      ['e5 and d5', 'c4 e5 {Take the centre White left open.} Nc3 Nf6 {Prepare d5.} Nf3 Nc6 g3 {It makes room for the bishop on g2.} d5 {Open the game.} cxd5 Nxd5 Bg2 Nb6 {Step out of the diagonal before White wins time.} O-O Be7 d3 O-O', 'You have a normal Sicilian with colours reversed. Play Be6 and f5 or a5.'],
      ['e3 setups', 'c4 e5 Nc3 Nf6 Nf3 Nc6 e3 Bb4 {Threaten to trade on c3 and spoil the pawns.} Qc2 O-O Nd5 {The knight jumps to the centre and looks at your bishop on b4.} Re8 {Defend e5 and let White take the bishop.} Qf5 {The queen joins the attack on your pawn on e5.} d6', 'White has moved the same pieces many times. Develop and you are at least equal.'],
    ] },
  { id: 'reti', name: 'Réti Opening', side: 'w', section: 'd4', level: 2,
    about: 'You hold back the centre pawns and attack Black’s centre with pieces and the c-pawn.',
    ideas: ['Control the centre from a distance.', 'Hit d5 with c4.', 'Put the bishop on g2.'],
    learn: [
      ['Against e6', 'Nf3 {Develop and keep Black guessing.} d5 c4 {Attack d5 from the side.} e6 g3 {The bishop will support the attack on d5.} Nf6 Bg2 {It looks at d5.} Be7 O-O {King first.} O-O b3 {The second bishop goes to b2, on the other long diagonal.}', 'Play Bb2, e3 and d3, and break in the centre when you are ready.'],
      ['Against d4', 'Nf3 d5 c4 d4 {Black takes space.} g3 {Your bishop on g2 now has a free diagonal.} Nc6 Bg2 e5 d3 {Stop the pawns from rolling on.} Nf6 O-O', 'Undermine the pawn chain with e3 or b4. This is a King’s Indian with a move more.'],
      ['Against c6', 'Nf3 d5 c4 c6 e3 {Solid, and it defends c4.} Nf6 Nc3 {More pressure on d5.} e6 b3 {Prepare the bishop on b2.} Nbd7 Bb2', 'Play Be2, castle and push d4 or bring a rook to c1.'],
    ],
    defend: [
      ['Solid with c6', 'Nf3 d5 {Take the centre when White does not.} c4 c6 {Support d5 and keep the bishop on c8 free.} b3 Bf5 {Get the bishop out before e6.} Bb2 Nf6 g3 {It makes room for the bishop on g2.} e6 Bg2 Nbd7 O-O h6 {Give the bishop a safe home on h7.}', 'Continue with Be7 and castle. You have a healthy, solid position.'],
      ['White plays g3', 'Nf3 d5 c4 c6 g3 {It makes room for the bishop on g2.} Nf6 {Develop and guard d5.} Bg2 dxc4 {Take now. White needs time to win the pawn back.} O-O Nbd7 {Head for b6, where the knight holds c4.} Qc2 Nb6 Na3 Be6 {Defend the pawn again.}', 'White will win the pawn back with some effort. Use that time to develop with g6 and Bg7.'],
    ] },
  { id: 'kia', name: 'King’s Indian Attack', side: 'w', section: 'd4', level: 1,
    about: 'A setup you can play against nearly anything: knight f3, bishop g2, castle, d3, then e4.',
    ideas: ['Learn one setup instead of many lines.', 'Push e4 and then e5.', 'Attack on the kingside with h4 and Nf1.'],
    learn: [
      ['Against e6 and c5', 'Nf3 {Start with a flexible move.} d5 g3 {Room for the bishop.} Nf6 Bg2 {The bishop guards your king and watches the centre.} e6 O-O {Castle on move four.} Be7 d3 {Prepare e4.} O-O Nbd2 {Support e4 once more.} c5 e4 {There it is.} Nc6 Re1 {Back up the pawn and get ready for e5.}', 'Push e5, then play Nf1, h4 and Bf4. Your pieces gather around the black king.'],
      ['Against c6 and Bg4', 'Nf3 d5 g3 c6 Bg2 Bg4 {Black develops the bishop early.} O-O Nd7 d3 {Same setup.} Ngf6 Nbd2 {Same setup.} e5 e4 {Now challenge the centre.} dxe4 dxe4 Be7 Qe1 {Step out of the pin.}', 'Bring the knight to c4 and push a4. Then expand with f4 when it works.'],
      ['Against g6', 'Nf3 Nf6 g3 {The bishop will go to g2 and watch the centre from there.} g6 {It makes room for the bishop on g7.} Bg2 Bg7 O-O O-O d3 {Even here the setup holds.} d6 e4 {Take the centre you prepared.} e5 Nbd2', 'Play Re1 and c3, and push d4 when it is well supported.'],
    ],
    defend: [
      ['Big centre', 'Nf3 d5 {Take the centre.} g3 {It makes room for the bishop on g2.} Nf6 Bg2 c6 {Make d5 rock solid against the bishop.} O-O Bg4 {Develop outside the pawn chain.} d3 Nbd7 {Prepare e5.} Nbd2 e5 {Now you own the centre.} e4 dxe4 {Fix the centre, so there is no attack with e5.} dxe4 Be7', 'Castle and play a5. White has no attack without the push e5.'],
      ['Queenside space', 'Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 c4 e6 {Hold d5 firmly.} b3 Nbd7 Bb2 Be7 d3 O-O', 'You have no weak points. Trade a pair of pieces and play a5.'],
    ] },

  // ---------------------------------------------------------------- Black against e4
  { id: 'earlyqueen', name: 'Stopping the early queen', side: 'b', section: 'be4', level: 1,
    about: 'Someone goes for a quick mate with Qh5 and Bc4. You stop it, and then the queen is in trouble, not you.',
    ideas: ['Guard e5 first, then guard f7.', 'Chase the queen with moves that develop.', 'Do not panic, and do not push random pawns.'],
    learn: [
      ['Qh5 at once', 'e4 e5 {Take your share of the centre.} Qh5 {The queen attacks e5 and looks at f7.} Nc6 {Defend e5 and develop. Never g6 here: Qxe5+ would fork king and rook.} Bc4 {Now mate on f7 is threatened.} g6 {This is the moment. It blocks the attack and hits the queen.} Qf3 {The threat on f7 again.} Nf6 {Block the file with a developing move.} Ne2 Bg7 {Your bishop finds a great diagonal.} d3 d6 {Solid. Now the bishop on c8 can come out.}', 'Castle. You are ahead in development, and Nd4 or Bg4 will chase the queen again.'],
      ['Bc4 first, then Qf3', 'e4 e5 Bc4 Nf6 {Develop and attack e4. It also takes h5 from the queen.} Qf3 {Aims at f7, but the knight blocks.} Nc6 {Look at d4, where the knight would hit the queen.} Ne2 Bc5 {Develop and aim at f2.} d3 d6 O-O Bg4 {Win time against the queen.}', 'Castle. The white queen came out early and became a target.'],
      ['White insists with g4', 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 g4 {White wants to chase the knight away from f6.} Nd4 {Counterattack: the knight hits the queen and c2.} Qd1 d5 {Open the centre while White has nothing developed.}', 'White’s kingside is full of holes. Develop with tempo and open lines.'],
    ],
    defend: [
      ['If you like to try it', 'e4 e5 Qh5 Nc6 {Now you sit on the other side. This is what your opponent wants.} Bc4 g6 Qf3 {Threaten mate again.} Nf6 Ne2 {When Black has seen it, play normal moves.} Bg7 Nbc3 {Guard e4.} d6 d3 Bg4 Qe3 {Step out of the attack.}', 'Castle. You have an even game. See the Wayward Queen Attack for the traps.'],
    ] },
  { id: 'petrov', name: 'Petrov Defence', side: 'b', section: 'be4', level: 1,
    about: 'Instead of defending e5, you attack e4. The result is open, balanced and easy to learn.',
    ideas: ['Answer an attack with an attack.', 'Never take on e4 too early: play d6 first.', 'Develop quickly in the open position.'],
    learn: [
      ['Nxe5, the main line', 'e4 e5 Nf3 Nf6 {Do not defend. Attack e4 instead.} Nxe5 d6 {Send the knight back first. Taking on e4 at once runs into Qe2.} Nf3 Nxe4 {Now take the pawn back.} d4 d5 {Support your knight in the centre.} Bd3 Nc6 {Develop and look at d4.} O-O Be7 {Get ready to castle.} c4 Nb4 {Go after the good bishop on d3.}', 'Castle and hold e4 as long as it is useful. The position is balanced.'],
      ['d4', 'e4 e5 Nf3 Nf6 d4 Nxe4 {Here you can take right away.} Bd3 d5 {Support the knight.} Nxe5 Nd7 {Offer to trade White’s best piece.} Nxd7 Bxd7 O-O Bd6 {A healthy square with a view of h2.}', 'Castle and play c6. The pawns are the same on both sides, and so are your chances.'],
      ['Nc3', 'e4 e5 Nf3 Nf6 Nc3 Nc6 {Go into the Four Knights Game.} Bb5 Bb4 {Copy the pin.} O-O O-O d3 d6', 'If White plays Bg5, take on c3 and play Qe7. You are equal.'],
    ],
    defend: [
      ['Main line', 'e4 e5 Nf3 Nf6 Nxe5 {Take the pawn.} d6 Nf3 {Go back. The knight is safe here.} Nxe4 d4 {Take the centre.} d5 Bd3 {Challenge the knight on e4.} Nc6 O-O Be7 c4 {Undermine the support of that knight.}', 'Put pressure on d5 and e4 with Re1 and Nc3.'],
      ['Black takes too early', 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 {A common mistake.} Qe2 {Attack the knight. The e-file is loaded.} Nf6 {This loses the queen.} Nc6+ {Check from the queen, and your knight attacks the black queen.}', 'You win the queen. This is one of the oldest traps in chess.'],
      ['Black finds Qe7', 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Qe7 {The better try.} Qxe4 {Take the knight. Your own is pinned but not lost for free.} d6 d4 {Support it.} dxe5 dxe5', 'You are a pawn up. Trade pieces and convert it.'],
    ] },
  { id: 'philidor', name: 'Philidor Defence', side: 'b', section: 'be4', level: 1,
    about: 'You hold e5 with a pawn. Solid and simple, if you accept a little less space.',
    ideas: ['Protect e5 with d6.', 'Take on d4 and play against e4.', 'Castle, then use the e-file.'],
    learn: [
      ['Trade on d4', 'e4 e5 Nf3 d6 {Defend e5 with a pawn.} d4 exd4 {Trade. Holding the tension is harder to play.} Nxd4 Nf6 {Attack e4.} Nc3 Be7 {Clear the way to castle.} Be2 O-O O-O Re8 {The rook looks at e4.}', 'Play Bf8 and put pressure on e4. The break d5 frees you if White lets it happen.'],
      ['Bc4', 'e4 e5 Nf3 d6 Bc4 Be7 {Quietly prepare to castle. It also stops Ng5.} d4 exd4 Nxd4 Nf6 {Develop with an attack on e4.} Nc3 O-O O-O Nxe4 {A trick to know. You get the piece back with d5.} Nxe4 d5 {The fork. Bishop and knight are both attacked.}', 'The centre opens and you are equal. Finish your development.'],
    ],
    defend: [
      ['Open the centre', 'e4 e5 Nf3 d6 d4 {Hit e5 at once. Black is passive.} exd4 Nxd4 {You have more space.} Nf6 Nc3 {Guard e4.} Be7 Bf4 {An active setup: you will castle long.} O-O Qd2 {Clear the way.} Nc6 O-O-O {Both rooks will be useful.}', 'Push f3 and g4 and attack the kingside.'],
      ['Black pins with Bg4', 'e4 e5 Nf3 d6 d4 Bg4 {A famous mistake.} dxe5 {Take. The pin does not hold.} Bxf3 Qxf3 {Take back with the queen. It already looks at f7.} dxe5 Bc4 {Mate on f7 is threatened.} Nf6 Qb3 {A double attack on f7 and b7.}', 'You win material. Paul Morphy won a very famous game from here.'],
    ] },
  { id: 'najdorf', name: 'Sicilian Najdorf', side: 'b', section: 'be4', level: 3,
    about: 'The most famous Sicilian. The little move a6 keeps everything flexible and prepares play on the queenside.',
    ideas: ['Trade your c-pawn for White’s d-pawn.', 'Use the half-open c-file.', 'Play e5 or e6, then b5.'],
    learn: [
      ['Be2, the quiet line', NAJ_B + ' Nc3 a6 {The Najdorf move. It keeps White’s pieces off b5 and prepares b5.} Be2 e5 {Take space in the centre and push the knight away.} Nb3 Be7 O-O O-O Be3 Be6 {Fight for d5. That square matters most here.}', 'Play Nbd7 and b5. Trade a piece on d5 if White lands there.'],
      ['Be3, the English Attack', NAJ_B + ' Nc3 a6 Be3 e5 {The same push.} Nb3 Be6 {Cover d5.} f3 {It backs up e4 and prepares g4.} Be7 Qd2 {White gets ready to castle on the queenside.} O-O O-O-O Nbd7 {White attacks on your king’s side. You will attack on the other side.}', 'Play b5 and b4 as fast as you can. In this race every move counts.'],
      ['Bg5, the sharp line', NAJ_B + ' Nc3 a6 Bg5 e6 {Against the pin, play e6. Now the queen can take back on f6.} f4 Be7 {Break the pin.} Qf3 {White gets ready to castle on the queenside.} Qc7 {Stop White from pushing e5 easily, and use the c-file.} O-O-O Nbd7 {Support f6 and e5.}', 'Get b5 in quickly. White will push g4, so do not waste time.'],
      ['Bc4, aiming at f7', NAJ_B + ' Nc3 a6 Bc4 e6 {Shut the bishop’s diagonal.} Bb3 {The bishop steps back before you play b5.} b5 {Gain space with an eye on b4.} O-O Be7 {Castle next.} Qf3 Qc7', 'Castle, play Nc6 or Bb7, and you are doing fine.'],
      ['Bb5 check', 'e4 c5 Nf3 d6 Bb5+ {White avoids the main lines.} Bd7 {Offer the trade.} Bxd7+ Qxd7 {Take with the queen and keep the knight for c6.} O-O Nc6 c3 Nf6 {Attack e4 before White gets d4 in.} Re1 e6', 'Play d5 or Be7 and castle. You have an easy game.'],
    ],
    defend: [
      ['English Attack, e5', NAJ_W + ' a6 Be3 {The English Attack. You will castle long and push pawns.} e5 Nb3 {Step back, out of the way.} Be6 f3 {Make e4 rock solid and prepare g4.} Be7 Qd2 {Clear the way to castle.} O-O O-O-O Nbd7 g4 {Start the attack.}', 'Push g5 and h4. Attack the king before Black opens the queenside.'],
      ['English Attack, e6', NAJ_W + ' a6 Be3 e6 f3 {Same setup.} b5 Qd2 {Same setup.} Nbd7 g4 {Go. The pawn will chase the knight from f6.}', 'Castle long and push g5. You know the plan already.'],
      ['Classical, Nc6', NAJ_W + ' Nc6 Bg5 {Here pin the knight. It threatens to spoil Black’s pawns.} e6 Qd2 {Prepare to castle long, with pressure on d6.} Be7 O-O-O O-O f4', 'Your pieces are better placed. Press on d6 and push in the centre.'],
    ] },
  { id: 'dragon', name: 'Sicilian Dragon', side: 'b', section: 'be4', level: 3,
    about: 'Your bishop on g7 breathes fire down the long diagonal. Expect kings on opposite sides and a race.',
    ideas: ['Put the bishop on g7.', 'Use the c-file against White’s king.', 'Attack first: speed decides.'],
    learn: [
      ['Yugoslav Attack', NAJ_B + ' Nc3 g6 {The Dragon. The bishop goes to g7.} Be3 Bg7 {It looks all the way to b2.} f3 {It backs up e4 and keeps your knight off g4.} O-O Qd2 {White gets ready to castle on the queenside.} Nc6 {Put pressure on d4.} Bc4 Bd7 {Clear the c-file for the rook.} O-O-O Rc8 {Opposite sides. Now it is a race.} Bb3 {The bishop steps out of line with your rook on c8.} Ne5 {Head for c4.}', 'Play Nc4 and give the rook for the knight on c3 if it breaks open the king.'],
      ['Classical Be2', NAJ_B + ' Nc3 g6 Be2 Bg7 O-O O-O Be3 Nc6 Nb3 Be6 {Develop and look at c4.} f4 Na5 {Go to c4.}', 'Both kings are safe on the same side. Use c4 and the c-file.'],
      ['Levenfish, f4', NAJ_B + ' Nc3 g6 f4 {White wants a quick e5.} Nc6 {Stop it. Bg7 at once would allow e5 with real problems.} Nxc6 bxc6 e5 Nd7 {Step back and attack e5.} exd6 exd6', 'Play Nf6, d5 and Bd6. Your open lines make up for the pawns.'],
    ],
    defend: [
      ['Yugoslav Attack', NAJ_W + ' g6 {It makes room for the bishop on g7.} Be3 {Aim at h6. You want to trade the Dragon bishop.} Bg7 f3 {Protect e4 and take g4 from the knight.} O-O Qd2 {Queen and bishop work together toward h6.} Nc6 Bc4 {Stop d5 and look at f7.} Bd7 O-O-O {Now the h-pawn can go.} Rc8 Bb3 {Get off the c-file.} Ne5 h4 {Open the h-file for your rook.}', 'Push h5, trade bishops with Bh6 and attack down the h-file.'],
      ['The Ng4 slip', NAJ_W + ' g6 Be3 Ng4 {A natural jump that loses a piece.} Bb5+ {Check first.} Bd7 Qxg4 {The bishop on d7 is pinned, so it cannot take your queen.}', 'You are a piece up. Develop and trade down.'],
    ] },
  { id: 'french', name: 'French Defence', side: 'b', section: 'be4', level: 2,
    about: 'Solid and stubborn. You let White have space, and then you tear the centre down with c5.',
    ideas: ['Support d5 with e6.', 'Attack the base of White’s centre with c5.', 'Find a job for the bishop on c8.'],
    learn: [
      ['Advance', 'e4 e6 {Prepare d5.} d4 d5 {Challenge the centre.} e5 {White takes space.} c5 {Attack the base of the chain at once.} c3 Nc6 {More pressure on d4.} Nf3 Qb6 {And more. The queen also looks at b2.} Be2 cxd4 cxd4 Nge7 {The knight goes to f5.} Nc3 Nf5 {Now d4 is attacked three times.}', 'White has to guard d4 all the time. Push f6 later to break the rest of the chain.'],
      ['Exchange', 'e4 e6 d4 d5 exd5 exd5 {Your problem bishop is free now.} Nf3 Nf6 Bd3 Bd6 {Develop.} O-O O-O Bg5 Bg4 {Answer in kind. The position is symmetrical.}', 'It is balanced. Play c6 and Nbd7 and look for a better version of the same plan.'],
      ['Nc3 with Bg5', 'e4 e6 d4 d5 Nc3 Nf6 {Attack e4 and force a decision.} Bg5 Be7 {Break the pin.} e5 Nfd7 {Step back. It also prepares c5.} Bxe7 Qxe7 {Take back. Now you can castle.} f4 O-O Nf3 c5 {The French break. Always play it.}', 'Play Nc6, trade on d4, and use the c-file or push f6.'],
      ['Tarrasch, Nd2', 'e4 e6 d4 d5 Nd2 Nf6 {Attack e4.} e5 Nfd7 Bd3 c5 {Hit the base.} c3 Nc6 {Pressure on d4.} Ne2 cxd4 cxd4 f6 {Attack the head of the chain as well.} exf6 Nxf6', 'Your pieces come alive. Play Bd6, castle and prepare e5.'],
    ],
    defend: [
      ['Advance with a3', 'e4 e6 d4 {Take the full centre.} d5 e5 {Take space. The bishop on c8 stays locked in.} c5 c3 {Support d4 with a pawn.} Nc6 Nf3 {And with a knight.} Qb6 {The queen presses on b2 and d4.} a3 {Prepare b4, which takes space and frees you from guarding b2.} Nh6 b4 {There it is.} cxd4 cxd4 Nf5 Bb2 {Hold d4 firmly.}', 'You have space on both sides. Develop and squeeze.'],
      ['Black closes with c4', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 {Black stops b4 but gives up the pressure on d4.} Nbd2 {Prepare b3 to open lines.} Na5 Be2 {Develop and castle.} Bd7 O-O', 'Attack on the kingside with Ne1 and f4. Black’s play there is slow.'],
      ['Bd7', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7 Be2 {Simple development.} Nge7 O-O {Castle.} Nf5 dxc5 {Now that the centre is held, win time.} Bxc5 Bd3 {The bishop looks at the knight on f5.}', 'Take on f5 or play Re1. Your pawn on e5 keeps Black tied up.'],
    ] },
  { id: 'carokann', name: 'Caro-Kann Defence', side: 'b', section: 'be4', level: 1,
    about: 'As solid as the French, but your bishop gets out. A good first defence against e4.',
    ideas: ['Support d5 with c6.', 'Bring the bishop to f5 or g4 before e6.', 'Aim for a sound endgame.'],
    learn: [
      ['Classical', 'e4 c6 {Prepare d5 without blocking the bishop on c8.} d4 d5 {Challenge the centre.} Nc3 dxe4 {Give up d5 to free your pieces.} Nxe4 Bf5 {The bishop comes out with an attack. This is the point of the Caro-Kann.} Ng3 Bg6 {Step back and keep it.} h4 h6 {Make room, or h5 would trap the bishop.} Nf3 Nd7 {Stop Ne5.} h5 Bh7 Bd3 Bxd3 {Trade White’s active bishop.} Qxd3 e6 {Now you can close the diagonal. Your bishop is already gone.}', 'Play Ngf6, Be7 and castle. You have no weak pawns.'],
      ['Advance', 'e4 c6 d4 d5 e5 Bf5 {First the bishop.} Nf3 e6 {Then the pawn.} Be2 c5 {Hit the base of the centre.} O-O Nc6 {Pressure on d4.} c3 cxd4 cxd4 Nge7', 'You have a French Defence with a good bishop. Bring the knight to f5 or c8 and b6.'],
      ['Exchange', 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 {Develop and attack d4.} c3 Nf6 Bf4 Bg4 {Get the bishop out before e6.} Qb3 Qd7 {Guard b7 and keep developing.} Nd2 e6', 'Play Bd6 to trade bishops and castle. Push the b-pawn later.'],
      ['Panov Attack', 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 {Defend d5.} Nc3 e6 {Hold it firmly.} Nf3 Bb4 {Pin the knight that attacks d5.} cxd5 Nxd5 Bd2 Nc6', 'White gets a lone pawn on d4. Block it with a knight on d5 and trade pieces.'],
      ['Two Knights', 'e4 c6 Nc3 d5 Nf3 Bg4 {Pin the knight.} h3 Bxf3 {Trade. You will be very solid.} Qxf3 e6 {Your centre pawns stand on light squares, so you do not miss the light bishop.} d4 Nf6', 'Play Bb4 or dxe4 and Nbd7. White has two bishops, but nothing to attack.'],
    ],
    defend: [
      ['Advance with short castling', 'e4 c6 d4 {Take the centre.} d5 e5 {Take space.} Bf5 Nf3 {A calm setup.} e6 Be2 {Prepare to castle.} Nd7 O-O Ne7 Nbd2 {Head for b3, where the knight slows down c5.} h6 Nb3', 'Play Bd2 and a4, or Ne1 and f4. You have more room.'],
      ['Early c5', 'e4 c6 d4 d5 e5 c5 {Black hits the centre with a second pawn move.} dxc5 {Take. It costs Black time to win it back.} e6 Be3 {Hold the pawn for a while.} Nd7 Bb5 {Pin the knight that wants the pawn.}', 'Develop fast. Give the pawn back if you get active pieces for it.'],
    ] },
  { id: 'scandinavian', name: 'Scandinavian Defence', side: 'b', section: 'be4', level: 1,
    about: 'You force matters on move one. There is only one structure to learn, and it is a healthy one.',
    ideas: ['Challenge e4 at once.', 'Bring the queen to a5, where she is safe.', 'Set up c6, Bf5 and e6.'],
    learn: [
      ['Main line, Qa5', 'e4 d5 {Force the issue.} exd5 Qxd5 Nc3 Qa5 {Out of reach, and the queen pins things along the diagonal.} d4 Nf6 {Develop.} Nf3 c6 {Give the queen a way back.} Bc4 Bf5 {Bishop out before e6.} Bd2 e6 {Now you have a Caro-Kann structure.}', 'Play Nbd7 and Be7 and castle. If the bishop on d2 bothers your queen, go back to c7 or d8.'],
      ['Nf3 without Nc3', 'e4 d5 exd5 Qxd5 Nf3 Bg4 {Pin the knight.} Be2 Nc6 {Develop quickly.} d4 O-O-O {Castle long with pressure on d4.}', 'Attack d4 with e5 or Nf6. You are ahead in development.'],
      ['White pushes e5', 'e4 d5 e5 Bf5 {You get a good French: the bishop is outside.} d4 e6 Nf3 c5 {Hit the base of the centre.} c3 Nc6', 'Play Qb6 and Nge7. You are at least equal.'],
    ],
    defend: [
      ['Qa5', 'e4 d5 exd5 {Take it.} Qxd5 Nc3 {Win time by attacking the queen.} Qa5 d4 {Take the centre.} Nf6 Nf3 {Develop.} c6 {It gives the queen a way back and guards d5.} Bc4 {Look at f7 and e6.} Bf5 Bd2 {Set up a discovered attack: moving the knight on c3 will hit the queen.} e6 Nd5 {There it is.} Qd8 Nxf6+ {Trade, and Black has to choose how to take back.}', 'Play Qe2 and castle long. You have more space.'],
      ['Modern, Nf6', 'e4 d5 exd5 Nf6 {Black takes back with the knight.} d4 {Do not cling to the pawn. Take the centre.} Nxd5 Nf3 {Develop.} g6 {It makes room for the bishop on g7.} c4 {Now chase the knight.} Nb6 Nc3 Bg7 h3 {Stop Bg4, which would put pressure on d4.}', 'Play Be3, Be2 and castle. Your centre gives you the edge.'],
      ['Qd6', 'e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 c6 {It guards d5 and b5.} g3 {Prepare Bf4, which hits the queen.} Bg4 Bg2', 'Castle and play Bf4. The queen on d6 will have to move once more.'],
    ] },
  { id: 'pirc', name: 'Pirc Defence', side: 'b', section: 'be4', level: 2,
    about: 'You let White build a centre and attack it later with pieces and pawns. Flexible and tricky.',
    ideas: ['Put the bishop on g7 and castle.', 'Hit the centre with e5 or c5.', 'Do not wait too long.'],
    learn: [
      ['Classical', 'e4 d6 {Stop e5 and prepare your knight.} d4 Nf6 {Attack e4.} Nc3 g6 {Make a home for the bishop.} Nf3 Bg7 Be2 O-O {King first.} O-O c6 {Prepare b5 or e5, and give your queen squares.} a4 Nbd7 {Prepare e5.}', 'Push e5 next. Then the centre is even.'],
      ['Austrian Attack, f4', 'e4 d6 d4 Nf6 Nc3 g6 f4 {White’s most aggressive setup.} Bg7 Nf3 c5 {Hit the centre before e5 comes.} dxc5 Qa5 {Now you win the pawn back, because e4 is loose.} Bd3 Qxc5 Qe2 O-O', 'White cannot castle short yet. Play Nc6 and Bg4.'],
      ['Be3 and Qd2', 'e4 d6 d4 Nf6 Nc3 g6 Be3 c6 {Wait with Bg7. White wants to trade it with Bh6.} Qd2 {White lines up queen and bishop, often to play Bh6.} b5 {Start on the queenside instead.} Bd3 Nbd7 Nf3 e5 {Now take your share of the centre.}', 'Play Bg7 and castle, or push b4 against the knight. Keep e5 firm.'],
    ],
    defend: [
      ['Austrian Attack, castling', 'e4 d6 d4 {Take what is offered.} Nf6 Nc3 {Guard e4.} g6 {It makes room for the bishop on g7.} f4 {Three pawns wide. This is the critical test.} Bg7 Nf3 {Support e5.} O-O Bd3 {Prepare to castle.} Na6 O-O c5 d5 {Close the centre with a space advantage.}', 'Bring the queen to e1 and h4 and attack. Your centre keeps Black cramped.'],
      ['Austrian Attack, c5', 'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 {Take and develop while the queen moves around.} Qa5 Bd3 {Protect e4.} Qxc5 Qe2 {Stop the queen from keeping your king in the centre: Be3 comes next.} O-O Be3', 'Castle, then push e5 or f5. The black queen will lose more time.'],
    ] },
  { id: 'alekhine', name: 'Alekhine Defence', side: 'b', section: 'be4', level: 3,
    about: 'You tempt White’s pawns forward with your knight and then attack them. Provocative and fun.',
    ideas: ['Lure the pawns forward.', 'Attack them with d6 and pieces.', 'Trade when White is overextended.'],
    learn: [
      ['Modern, Nf3', 'e4 Nf6 {Attack e4 on move one.} e5 Nd5 {Come here. Let the pawns follow.} d4 d6 {Start attacking the pawns.} Nf3 Bg4 {Pin a defender of the centre.} Be2 e6 O-O Be7 {Prepare to castle.} c4 Nb6 {Step aside and look at c4.}', 'Castle, trade on e5 and put pressure on d4 with Nc6.'],
      ['Exchange', 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6 cxd6 {Take toward the centre. You get an extra centre pawn.} Nc3 g6 {The bishop belongs on g7.} Be3 Bg7 Rc1 {The rook leaves the long diagonal, where your bishop is aiming.} O-O b3 {It backs up the pawn on c4.} Nc6 {All pressure goes to d4.}', 'Play e5 to break the centre, or Bf5. Your pieces are active.'],
      ['Four Pawns Attack', 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 {White takes everything.} dxe5 fxe5 Nc6 {Attack d4.} Be3 Bf5 {Develop before e6 closes the diagonal.} Nc3 e6 Nf3 Be7 {Get castled, then attack.}', 'Castle and play f6 to break the big centre. If it falls, you are better.'],
    ],
    defend: [
      ['Modern', 'e4 Nf6 e5 {Accept the invitation.} Nd5 d4 {Take space.} d6 Nf3 {Do not overdo it. Two pawns are enough.} Bg4 Be2 {Break the pin before it hurts.} e6 O-O Be7 c4 {Now win time.} Nb6 h3 {Ask the bishop.} Bh5 Nc3', 'You have more space and safe pawns. Play Be3 and keep the centre.'],
      ['Black takes on e5', 'e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 {The knight takes a strong square.} c6 Be2 {Develop.} Bf5 O-O Nd7 Nf3 {Avoid the trade. Black has less room, so keep pieces on.}', 'Play c4 and Nc3 and enjoy the extra space.'],
    ] },

  // ---------------------------------------------------------------- Black against d4
  { id: 'qgd', name: 'Queen’s Gambit Declined', side: 'b', section: 'bd4', level: 1,
    about: 'The most trusted answer to the Queen’s Gambit. You hold d5, develop and free yourself with c5.',
    ideas: ['Hold d5 with e6.', 'Develop, castle and trade a piece or two.', 'Free the game with c5.'],
    learn: QGD,
    defend: [QGD_WHITE,
      ['Black takes on c4 late', 'd4 d5 c4 e6 Nc3 Nf6 cxd5 Nxd5 {Black takes back with the knight instead.} e4 {Take the whole centre with tempo.} Nxc3 bxc3 {Your centre grows even bigger.} c5 Nf3 {Support it.} cxd4 cxd4 Bb4+ Bd2 {Offer the trade.} Bxd2+ Qxd2', 'You have a mighty centre. Put rooks on c1 and d1, and push d5 at the right moment.']] },
  { id: 'slav', name: 'Slav Defence', side: 'b', section: 'bd4', level: 2,
    about: 'You hold d5 with the c-pawn, and your bishop on c8 stays free. Very hard to crack.',
    ideas: ['Support d5 with c6.', 'Bring the bishop to f5 before e6.', 'Take on c4 when it gains time.'],
    learn: [
      ['Main line', 'd4 d5 c4 c6 {Support d5 and keep the bishop’s diagonal open.} Nf3 Nf6 Nc3 dxc4 {Now take. You threaten to hold the pawn with b5.} a4 Bf5 {White stopped b5, so use the time to develop and watch e4.} e3 e6 Bxc4 Bb4 {Pin the knight and fight for e4.} O-O O-O', 'Play Nbd7 and keep e4 under control. White’s a4 left you the square b4.'],
      ['Exchange', 'd4 d5 c4 c6 cxd5 cxd5 {Symmetry. Just develop well.} Nc3 Nf6 Bf4 Nc6 e3 Bf5 {Bishop out first.} Nf3 e6 {Then the pawn.} Bd3 Bxd3 Qxd3 Bd6 {Trade the other good bishop as well.}', 'It is equal. Castle and use the c-file.'],
      ['Quiet e3', 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 {White shut in one bishop. You bring yours out.} Nc3 e6 Nh4 {White goes after it.} Bg6 {Let it happen. You will get the h-file.} Nxg6 hxg6 {Take toward the centre and open the h-file.}', 'Play Nbd7 and Bd6. Your rook on h8 already has work.'],
    ],
    defend: [SLAV_WHITE,
      ['Exchange', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 {This is the Semi-Slav.} e3 {Solid. You defend c4.} Nbd7 Bd3 {Develop.} dxc4 Bxc4 {Take back.} b5 Bd3 {Keep looking at h7.} Bb7 O-O', 'Push e4 next. Black will try c5, and the centre will open.']] },
  { id: 'kingsindian', name: 'King’s Indian Defence', side: 'b', section: 'bd4', level: 3,
    about: 'You give White the centre and castle behind your bishop. Then you storm the kingside with f5.',
    ideas: ['Castle fast behind the bishop on g7.', 'Hit the centre with e5.', 'When it closes, attack with f5.'],
    learn: [
      ['Classical', 'd4 Nf6 {Stop e4 for now.} c4 g6 {The bishop goes to g7.} Nc3 Bg7 e4 d6 {Let White have the centre, but not the push e5.} Nf3 O-O {King first.} Be2 e5 {Your move in the centre.} O-O Nc6 {Force White to decide about d4.} d5 Ne7 {Go toward the kingside.} Ne1 Nd7 {Clear the way for the f-pawn.}', 'Push f5, then f4 and g5. White comes on the queenside, so be quick.'],
      ['Sämisch, f3', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 {White makes e4 very firm.} O-O Be3 c5 {A pawn offer that opens your bishop’s diagonal.} dxc5 dxc5 Qxd8 Rxd8 Bxc5 Nc6 {You are ahead in development, and d4 is a big hole.}', 'Put a knight on d4. Your activity is worth the pawn.'],
      ['Fianchetto', 'd4 Nf6 c4 g6 Nf3 Bg7 g3 {It makes room for the bishop on g2.} O-O Bg2 d6 O-O Nbd7 {Support e5.} Nc3 e5 {The usual push.} e4 c6 {Limit the bishop on g2 and give your queen squares.}', 'Take on d4 and use the squares c5 and e5 for your knights.'],
      ['Four Pawns Attack', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 {White grabs everything.} O-O Nf3 c5 {Hit the centre from the side.} d5 e6 {And from the other side.} Be2 exd5 cxd5 Re8 {Aim at e4.}', 'White’s centre needs constant care. Attack e4 and look for b5.'],
    ],
    defend: [
      ['Classical, b4', 'd4 Nf6 c4 {Take space.} g6 {It makes room for the bishop on g7.} Nc3 Bg7 e4 {Take the whole centre.} d6 Nf3 {Develop.} O-O Be2 {Prepare to castle.} e5 O-O Nc6 d5 {Close the centre and win time.} Ne7 b4 {Start on the queenside at once. That is your side of the board.} Nh5 {The knight heads for f4, and the way is clear for the f-pawn.} Re1 {Make room for the bishop on f1, against Nf4.}', 'Push c5 and open the c-file before Black gets at your king.'],
      ['Black takes on d4', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O exd4 Nxd4 {You keep a space advantage.} Re8 f3 {Protect e4 for good.} Nc6 Be3 {Support the knight on d4.}', 'Play Qd2 and put rooks on the centre files. The pawn on d6 is a target.'],
    ] },
  { id: 'nimzo', name: 'Nimzo-Indian Defence', side: 'b', section: 'bd4', level: 2,
    about: 'You pin the knight on c3 and stop White’s e4. Trusted by nearly every world champion.',
    ideas: ['Pin the knight on c3 to control e4.', 'Trade on c3 when it doubles pawns.', 'Hit the centre with d5 and c5.'],
    learn: [
      ['e3', 'd4 Nf6 c4 e6 {Open the way for your bishop.} Nc3 Bb4 {Pin the knight, so White cannot play e4.} e3 O-O {Castle on move four.} Bd3 d5 {Take your share of the centre.} Nf3 c5 {Attack d4.} O-O dxc4 {Trade, so White gets a lone pawn soon.} Bxc4 Nc6', 'Trade on d4 when it suits you, and press against the lone pawn.'],
      ['Qc2', 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 {White avoids doubled pawns.} O-O a3 Bxc3+ Qxc3 d5 {Use the time the queen spent.} Nf3 dxc4 Qxc4 b6 {Prepare Ba6, which chases the queen again.} Bg5 Ba6', 'You are ahead in development. Play Nbd7 and c5.'],
      ['a3', 'd4 Nf6 c4 e6 Nc3 Bb4 a3 {White asks at once.} Bxc3+ bxc3 c5 {Fix the doubled pawns.} e3 Nc6 Bd3 O-O Ne2 b6 {Plan Ba6 and Na5 against the pawn on c4.}', 'Win the pawn on c4 or tie White down to it. Keep the position closed.'],
    ],
    defend: [
      ['e3 setup', 'd4 Nf6 c4 e6 Nc3 {Allow the pin. You are not afraid of it.} Bb4 e3 {Solid. It opens the bishop on f1.} O-O Bd3 {Look at h7 and e4.} d5 Nf3 {Develop.} c5 O-O {Castle.} Nc6 a3 {Ask the bishop to decide.} Bxc3 bxc3 {You get the bishop pair and a wide centre.}', 'Open the game for your bishops with e4, prepared by Re1.'],
      ['Black doubles your pawns early', 'd4 Nf6 c4 e6 Nc3 Bb4 e3 c5 Bd3 {Keep developing.} Nc6 Nf3 {Guard d4.} Bxc3+ bxc3 d6 {Black plans e5 to close the game.} e4 {Take the centre first.} e5 d5', 'You have space and two bishops. Prepare f4 to open lines.'],
    ] },
  { id: 'queensindian', name: 'Queen’s Indian Defence', side: 'b', section: 'bd4', level: 2,
    about: 'When White avoids the Nimzo with Nf3, you put your bishop on the long diagonal. Calm and sound.',
    ideas: ['Control e4 with pieces.', 'Use Ba6 to bother c4.', 'Play d5 when the time is right.'],
    learn: [
      ['g3', 'd4 Nf6 c4 e6 Nf3 b6 {The bishop will go to b7 or a6.} g3 {It makes room for the bishop on g2.} Ba6 {Attack c4 before White settles.} b3 Bb4+ {A useful check. It puts White’s bishop on a worse square.} Bd2 Be7 {Go back. The bishop on d2 is in White’s way.} Bg2 c6 {Prepare d5.} Bc3 d5', 'Castle and play Nbd7 and Rc8. Your position has no weak points.'],
      ['e3', 'd4 Nf6 c4 e6 Nf3 b6 e3 Bb7 {Take the long diagonal and watch e4.} Bd3 d5 {Claim the centre.} O-O Bd6 {An active square.} Nc3 O-O', 'Play Nbd7 and Ne4, and look for c5.'],
      ['a3', 'd4 Nf6 c4 e6 Nf3 b6 a3 {White stops Bb4.} Bb7 Nc3 d5 {Stop e4.} cxd5 Nxd5 {Keep the diagonal open.} e3 Be7', 'Castle, trade on c3 and play c5.'],
    ],
    defend: [
      ['Fianchetto', 'd4 Nf6 c4 e6 Nf3 {Avoid the pin on b4.} b6 {It makes room for the bishop on b7.} g3 {Meet the bishop on the same diagonal.} Bb7 Bg2 {Face to face.} Be7 O-O {Castle.} O-O Nc3 {Fight for e4.} Ne4 Qc2 {Force the knight to declare itself.} Nxc3 Qxc3', 'Play Rd1 and b3. You have a little more space.'],
      ['Ba6', 'd4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 {Defend c4.} Bb4+ Bd2 {Block.} Be7 Bg2 {Continue as planned.} c6 {It guards d5.} Bc3 {Get out of the way and support d4.} d5 Ne5', 'Play Nd2 and castle. Then push e4.'],
    ] },
  { id: 'grunfeld', name: 'Grünfeld Defence', side: 'b', section: 'bd4', level: 3,
    about: 'You invite White to build a huge centre, and then every piece you own attacks it.',
    ideas: ['Strike with d5 on move three.', 'Trade knights on c3.', 'Attack d4 with c5, Nc6 and Bg7.'],
    learn: [
      ['Exchange with Bc4', 'd4 Nf6 c4 g6 {It makes room for the bishop on g7, which will press on White’s centre.} Nc3 d5 {The Grünfeld. You give up the centre to attack it.} cxd5 Nxd5 e4 Nxc3 {Trade, so White gets a target on c3 and d4.} bxc3 Bg7 {The bishop looks at d4.} Bc4 c5 {Attack it.} Ne2 Nc6 {Attack it again.} Be3 O-O O-O Bg4 {And bother the piece that defends it.} f3 Na5 {Hit the bishop on c4.}', 'Trade on d4 and use the c-file. White’s centre must never be left in peace.'],
      ['Exchange with Nf3', 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 {Same plan.} Be3 Qa5 {Attack c3 as well.} Qd2 Nc6 {More pressure on d4.} Rc1 {The rook defends the pawn on c3 once more.} cxd4 cxd4 Qxd2+', 'The endgame is fine for you. Castle and put a rook on d8.'],
      ['Russian System, Qb3', 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 {White attacks d5 with the queen.} dxc4 {Take, and the queen comes out early.} Qxc4 O-O e4 a6 {Prepare b5 with tempo.} Be2 b5 Qb3 c5 {Hit the centre at once.}', 'Your pieces come out fast. Play Bb7 and Nbd7.'],
    ],
    defend: [
      ['Exchange with Bc4', 'd4 Nf6 c4 g6 {It makes room for the bishop on g7.} Nc3 d5 cxd5 {Take and build a centre.} Nxd5 e4 {Full speed.} Nxc3 bxc3 {Your centre gets even stronger.} Bg7 Bc4 {Aim at f7.} c5 Ne2 {From here the knight cannot be pinned with real effect.} Nc6 Be3 {Support d4.} O-O O-O', 'Hold d4 and push f4 and f5. The centre gives you time to attack.'],
      ['Black waits with c5', 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 O-O Ne2 {Same setup.} b6 {It makes room for the bishop on b7.} h4 {Black is slow in the centre, so attack the king.} Nc6 e5 {Take space and shut out the bishop on g7.}', 'Play h5 and open the h-file.'],
    ] },
  { id: 'dutch', name: 'Dutch Defence', side: 'b', section: 'bd4', level: 2,
    about: 'You take e4 under control with the f-pawn and play for an attack on the kingside.',
    ideas: ['Control e4 with f5.', 'Castle short and play on the kingside.', 'Mind your own king: f5 opens it a little.'],
    learn: [
      ['Leningrad', 'd4 f5 {Control e4 from the side.} g3 {It makes room for the bishop on g2.} Nf6 {Develop and hold e4.} Bg2 g6 {Your bishop goes to g7, as in the King’s Indian.} Nf3 Bg7 O-O O-O c4 d6 {Prepare e5.} Nc3 Qe8 {Support e5 and look at the kingside.}', 'Push e5. If you get it in safely, you have a fine game.'],
      ['Bg5 trick', 'd4 f5 Bg5 {White stops Nf6.} g6 {Prepare Bg7. The bishop on g5 will hit nothing.} Nc3 Bg7 e4 fxe4 Nxe4 d5 {Take the centre with tempo.} Nc5 b6', 'Chase the knight, then develop with Nf6 and castle.'],
      ['Staunton Gambit', 'd4 f5 e4 {White gives a pawn for quick development.} fxe4 Nc3 Nf6 {Defend and develop.} Bg5 Nc6 {Counterattack d4 instead of clinging to e4.} d5 Ne5 {A strong central square.} Qd4 Nf7 {Defend with tempo against the bishop on g5.}', 'Give the pawn back when it helps you develop. Play c6 and Qb6.'],
    ],
    defend: [
      ['Fianchetto', 'd4 f5 g3 {The bishop on g2 watches e4 and guards your king.} Nf6 Bg2 {Take the diagonal.} g6 {It makes room for the bishop on g7.} Nf3 {Develop.} Bg7 O-O {Castle.} O-O c4 {Take space.} d6 Nc3 {Fight for e4 and d5.} Qe8 d5 {Stop e5 from being easy, and gain space.}', 'If Black plays e5, take it on the way. The square e6 becomes weak.'],
      ['Against the Stonewall', 'd4 f5 g3 Nf6 Bg2 e6 Nf3 {Same setup.} d5 O-O Bd6 c4 {Hit the wall.} c6 b3 {Prepare Ba3, which trades Black’s good bishop.} Qe7 {The queen guards the pawn on e6.} Ne5 {The square Black’s wall cannot guard.}', 'Trade the dark bishops. Then the holes on e5 and c5 are yours.'],
    ] },
  { id: 'benoni', name: 'Modern Benoni', side: 'b', section: 'bd4', level: 3,
    about: 'You trade a centre pawn to get your own majority on the queenside and an open diagonal. Always a fight.',
    ideas: ['Attack the centre with c5.', 'Open the e-file and press on e4.', 'Push b5.'],
    learn: [
      ['Classical', 'd4 Nf6 c4 c5 {Challenge d4 from the side.} d5 e6 {Open the e-file.} Nc3 exd5 cxd5 d6 {Stop White’s d-pawn.} e4 g6 {The bishop belongs on g7.} Nf3 Bg7 Be2 O-O O-O Re8 {Attack e4.} Nd2 Nbd7', 'Play a6 and prepare b5. A knight on e5 also stands well.'],
      ['h3 setup', 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 h3 Bg7 Nf3 O-O Bd3 b5 {The point. If White takes, you break the centre.} Nxb5 Re8 {Now e4 is under fire.}', 'White has to give back e4 or walk into pressure. This is the most active way.'],
    ],
    defend: [
      ['h3 and Bd3', 'd4 Nf6 c4 c5 d5 {Take the space.} e6 Nc3 {Support d5.} exd5 cxd5 {Your pawn on d5 cramps Black.} d6 e4 {Build the centre.} g6 {It makes room for the bishop on g7.} h3 {Take g4 away from Black’s pieces.} Bg7 Nf3 {Develop.} O-O Bd3 {Protect e4.} a6 a4 {Stop b5.}', 'Castle and prepare e5. That push is what you are playing for.'],
      ['Black goes b5', 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 h3 Bg7 Nf3 O-O Bd3 b5 Bxb5 {Take with the bishop.} Nxe4 Nxe4 Qa5+ {Black wins the piece back.} Nfd2 {Block and hold on to what you can.} Qxb5 Nxd6 {You get a strong passed pawn.}', 'Your pawn on d5 is passed. Castle quickly and push it.'],
    ] },
  { id: 'benko', name: 'Benko Gambit', side: 'b', section: 'bd4', level: 2, gambit: true,
    about: 'You give a pawn on the queenside for two open files. The pressure lasts even into the endgame.',
    ideas: ['Give a pawn for the a- and b-files.', 'Put the bishop on g7.', 'Press on White’s queenside with rooks.'],
    learn: [
      ['Fully accepted', 'd4 Nf6 c4 c5 {Challenge d4.} d5 b5 {Offer the pawn to open files.} cxb5 a6 {Offer to open them completely.} bxa6 g6 {No hurry to take back.} Nc3 Bxa6 {Now the bishop stops White from castling easily.} e4 Bxf1 {Take, and the white king has to move.} Kxf1 d6 {Solid. Now develop.} Nf3 Bg7', 'Castle, then play Qa5 or Qb6 and put both rooks on the a- and b-files.'],
      ['b6, White closes', 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 b6 {White gives the pawn back to keep files closed.} Qxb6 {Take it. The pawns are level and the b-file is yours.} Nc3 d6 e4 g6 {It makes room for the bishop on g7. From there it looks down the long diagonal.}', 'Play Bg7, castle and use the b-file.'],
      ['Declined', 'd4 Nf6 c4 c5 d5 b5 Nf3 {White ignores the offer.} g6 {Continue with your setup.} cxb5 a6 b6 d6 Nc3 Nbd7 {The knight will take on b6.}', 'Win back b6 and develop. Your pieces have good squares.'],
    ],
    defend: [
      ['Accept and castle by hand', 'd4 Nf6 c4 c5 d5 b5 cxb5 {Take it.} a6 bxa6 {Take this too. You need to know the plan.} g6 {It makes room for the bishop on g7.} Nc3 {Develop.} Bxa6 e4 {Take the centre, even if you lose the right to castle.} Bxf1 Kxf1 d6 Nf3 Bg7 g3 {Make a safe home on g2 for the king.} O-O Kg2', 'You are a pawn up. Play Re1 and h3 and hold the queenside.'],
      ['Black tries e6', 'd4 Nf6 c4 c5 d5 b5 cxb5 e6 {Black wants the centre instead.} Nc3 {Develop and hold d5.} exd5 Nxd5 {Take with the knight. It stands very well here.} Bb7 e4 {Defend the knight and take space.}', 'You are a pawn up with a strong knight. Play Bc4 and develop.'],
    ] },
  ...MORE, ...WHITE, ...BLACK, ...RARE,
];

// ---------- reading the lines ----------
const bare = (s) => s.replace(/[+#]/g, '');
function read(lines) { // notes by the moves that lead to them, and the moves of each line
  const notes = new Map(), out = [];
  for (const [name, text, next] of lines) {
    const moves = [];
    for (const t of text.match(/\{[^}]*\}|\S+/g)) {
      if (t[0] === '{') { const k = moves.map(bare).join(' '); if (!notes.has(k)) notes.set(k, t.slice(1, -1)); } else moves.push(t);
    }
    out.push({ name, moves, next });
  }
  return { lines: out, note: (moves) => { const k = moves.map(bare).join(' '); return notes.get(k) || COMMON[k] || ''; } };
}
const cache = new Map();
export const lesson = (id) => LESSONS.find((o) => o.id === id);
// mode 'learn' teaches the opening's own side, 'defend' the side that meets it.
export function course(id, mode) {
  const o = lesson(id), key = `${id} ${mode}`;
  if (!o?.[mode]) return null;
  if (!cache.has(key)) cache.set(key, { ...read(o[mode]), side: mode === 'learn' ? o.side : o.side === 'w' ? 'b' : 'w' });
  return cache.get(key);
}
// The moves the lines give in the position after these moves (SAN).
export function bookMoves(id, mode, played) {
  const c = course(id, mode), p = played.map(bare), out = new Set();
  for (const l of c?.lines || []) if (l.moves.length > p.length && p.every((m, i) => bare(l.moves[i]) === m)) out.add(l.moves[p.length]);
  return [...out];
}
