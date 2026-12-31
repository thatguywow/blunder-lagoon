// Opening lessons for Black, in the format explained in lessons.js.
export const BLACK = [
  // ---------------------------------------------------------------- after e4 e5
  { id: 'twoknights', name: 'Two Knights Defence', side: 'b', section: 'be4', level: 2, key: 'e4 e5 Nf3 Nc6 Bc4 Nf6',
    about: 'The active answer to the Italian Game. You attack e4 at once and are not afraid of Ng5: you give a pawn there and get quick development for it.',
    ideas: ['Attack e4 with the knight.', 'Meet Ng5 with d5, and exd5 with Na5.', 'Meet d4 with exd4, and e5 with d5.'],
    learn: [
      ['Ng5, the main line', 'e4 e5 Nf3 Nc6 Bc4 Nf6 {Attack e4 instead of copying.} Ng5 {It attacks f7 twice.} d5 {The only good way to stop it. You also attack the bishop.} exd5 Na5 {Hit the bishop. Taking on d5 with the knight allows the Fried Liver Attack.} Bb5+ c6 {Give a pawn and win time.} dxc6 bxc6 Bd3 {White guards e4 and keeps the bishop.} Nd5 {Uncover the queen’s view of the knight on g5.} Nf3 Bd6 {Guard e5. Every move of yours develops something.}', 'Castle and play f5 or Nf4. You have a strong centre for one pawn.'],
      ['White opens with d4', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 {Take. White wants the open centre, but so do you.} O-O Nxe4 {Take this one too.} Re1 d5 {Guard the knight and hit the bishop.} Bxd5 Qxd5 Nc3 Qa5 {The knight cannot take you, because it is pinned to nothing but its own plans: step aside.} Nxe4 Be6 {Close the e-file.}', 'Castle long. You kept the extra pawn on d4 for now and your king gets safe.'],
      ['White pushes e5', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 e5 d5 {The move to know. Counter-attack the bishop instead of moving the knight.} Bb5 Ne4 {A strong post in the centre.} Nxd4 Bc5 {Develop and look at f2.} Be3 Bd7 {Guard c6 and get ready to castle.}', 'Castle and play Nxe5 when it works. Your pieces are very active.'],
      ['Quiet d3', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 {White is quiet, so your bishop takes its best square.} c3 d6 {Guard e5.} O-O O-O Re1 a6 {Give the bishop a home on a7.} Bb3 Ba7 {Safe from d4 and b4.}', 'Play Be6 to trade White’s bishop, or Ne7 and Ng6.'],
    ],
    defend: [
      ['Quiet and strong', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 {Guard e4. This avoids everything Black has learned about Ng5.} Bc5 O-O {King first.} d6 c3 {Prepare d4 and give the bishop the square c2.} O-O Re1 {Support the centre.} a6 a4 {Take space and stop b5.}', 'Bring the knight over d2 and f1 to g3. Push d4 when everything is ready.'],
      ['Black plays Be7', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 a4 {Give the bishop room on a2.} Bg4 h3 {Ask it to decide.} Bh5 c3 {Prepare d4 and Nbd2.}', 'Play Nbd2-f1-g3 with tempo against the bishop on h5.'],
    ] },
  { id: 'berlin', name: 'Ruy Lopez, Berlin Defence', side: 'b', section: 'be4', level: 3, key: 'e4 e5 Nf3 Nc6 Bb5 Nf6',
    about: 'The Berlin Wall. Kramnik used it to take the world title from Kasparov in 2000. Queens often come off early, and White finds it very hard to win.',
    ideas: ['Take on e4 after White castles.', 'The endgame without queens is solid, although your king cannot castle.', 'If White plays d3, develop with Bc5.'],
    learn: [
      ['The endgame', 'e4 e5 Nf3 Nc6 Bb5 Nf6 {Attack e4.} O-O Nxe4 {Take it.} d4 Nd6 {Step back and attack the bishop.} Bxc6 dxc6 {Take away from the centre. It frees your bishop.} dxe5 Nf5 {A good square. The knight blocks the f-pawn and watches d4.} Qxd8+ Kxd8 {You cannot castle, but with the queens off your king is safe in the middle.} Nc3 Ke8 {Step out of the way of the rook.} h3 h5 {Stop g4, so your knight keeps its square.}', 'You have two bishops. Put the light one on e6 and block White’s pawns.'],
      ['White plays Re1', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 {Hit the bishop.} Nxe5 Be7 {Close the file and get ready to castle.} Bf1 Nxe5 {Trade.} Rxe5 O-O d4 Bf6 {Win time against the rook.} Re1 Re8 {Trade more pieces. The position is level.}', 'Play b6 and Bb7 or Nf5 and d5. Equal and calm.'],
      ['White avoids it with d3', 'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 {The bishop’s most active square.} O-O d6 {Guard e5.} c3 O-O Nbd2 a6 {Ask the bishop.} Ba4 Ba7 {Out of reach of d4 and b4.}', 'Play Ne7 and Ng6 and wait for d4. You are fully equal.'],
    ],
    defend: [
      ['Keep the queens on', 'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 {No endgame today. Guard e4 and play a slow game.} Bc5 c3 {Prepare d4.} O-O O-O d6 h3 {Keep the bishop off g4.} a6 Bxc6 {Trade at the right moment and spoil the pawns.} bxc6 d4 {Now the centre is yours.}', 'Take on e5 or keep the tension, and play Re1 and Nbd2.'],
    ] },
  { id: 'openspanish', name: 'Ruy Lopez, Open Defence', side: 'b', section: 'be4', level: 3, key: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4',
    about: 'You take the pawn on e4 and get active pieces instead of a cramped position. Viktor Korchnoi played it all his life. White gets e5, you get a knight on e4.',
    ideas: ['Give the pawn back with b5 and d5.', 'Support the knight on e4.', 'Push c5 to use your queenside pawns.'],
    learn: [
      ['The main line', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 {Take it. White needs time to win it back.} d4 b5 {Chase the bishop first.} Bb3 d5 {Support the knight.} dxe5 Be6 {Guard d5 and develop.} c3 Be7 {Get ready to castle.} Nbd2 O-O {King safe. Your knight on e4 is worth more than White’s pawn on e5.} Bc2 f5 {Hold the knight in place.}', 'If White takes on f6, take back with the knight. Then push c5.'],
      ['White wins it back with Re1', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 Re1 Nc5 {Attack the bishop.} Bxc6 dxc6 {Take towards your bishop on c8.} Nxe5 Be7 {Close the file.} d4 Ne6 {The knight blocks and looks at d4.} Be3 O-O', 'Play c5 and use your two bishops. You are equal.'],
    ],
    defend: [
      ['Challenge the knight', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 {Open the centre while Black’s king is there.} b5 Bb3 d5 dxe5 {You have the pawn back, and e5 gives you space.} Be6 Nbd2 {Go after the knight on e4 at once.} Nc5 c3 {Give the bishop a home on c2.} Be7 Bc2 {Keep it. It looks at h7.}', 'Play Nd4 or Nb3 and use your pawn on e5 for an attack.'],
    ] },
  { id: 'marshall', name: 'Marshall Attack', side: 'b', section: 'be4', level: 3, gambit: true, key: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5',
    about: 'One of the great gambits. You give the pawn on e5 and get an attack that even world champions prefer to avoid. Frank Marshall sprang it on Capablanca in 1918.',
    ideas: ['Give e5 for open lines.', 'Bishop to d6, queen to h4 and h3.', 'Bring the last rook to e8.'],
    learn: [
      ['White takes everything', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 {The Marshall. White’s pieces on the queenside are asleep.} exd5 Nxd5 {Leave e5 to its fate.} Nxe5 Nxe5 Rxe5 c6 {Support the knight. Now all roads lead to the king.} d4 Bd6 {Hit the rook.} Re1 Qh4 {Threaten mate on h2.} g3 Qh3 {The light squares around White’s king are weak.} Be3 Bg4 {Attack the queen and take f3.} Qd3 Rae8', 'Play Re6 and Rh6, or f5 and f4. The attack plays itself.'],
      ['White declines with d4', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 d4 Nxe4 {Now you take a pawn yourself.} dxe5 Be6 {It is a good version of the Open Defence.} Nbd2 Nc5 {Go after the bishop on b3.} Bc2 d4 {Push the passed pawn.}', 'Trade on c3 or push on. Your pieces are active.'],
      ['White plays d3', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 d3 {White is afraid. That is a small success.} dxe4 {Trade and take the simple road.} dxe4 Qxd1 {Without queens White has nothing to press with.} Bxd1 Bb7 {Look at e4.}', 'You are equal. Play Rfd8 and Na5-c4 and use the open d-file.'],
    ],
    defend: [
      ['Take and hold on', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 {Take. You need good nerves.} Nxd5 Nxe5 {A whole pawn.} Nxe5 Rxe5 c6 d4 {Open the way for your bishop.} Bd6 Re1 Qh4 g3 {The only way to stop the mate.} Qh3 Be3 {Develop.} Bg4 Qd3 {Offer to trade queens with Qf1.} Rae8 Nd2 {Everything is guarded.}', 'Play a4 or Qf1. If you survive the next ten moves, your extra pawn counts.'],
    ] },
  { id: 'schliemann', name: 'Ruy Lopez, Schliemann', side: 'b', section: 'be4', level: 3, gambit: true, key: 'e4 e5 Nf3 Nc6 Bb5 f5',
    about: 'You answer the Ruy Lopez with a King’s Gambit punch. It opens the f-file and takes White out of a slow, comfortable game. It is a little risky, but strong players use it.',
    ideas: ['Attack e4 with the f-pawn.', 'Castle quickly and use the f-file.', 'Be ready to give a pawn for activity.'],
    learn: [
      ['White plays Nc3', 'e4 e5 Nf3 Nc6 Bb5 f5 {Attack e4 from the side.} Nc3 fxe4 Nxe4 Nf6 {Offer a trade and catch up.} Nxf6+ Qxf6 {Your queen stands on the open file.} Qe2 Be7 {Develop. The pawn on e5 can go.} Bxc6 dxc6 {Two bishops and open lines.} Nxe5 Bf5 {Attack c2 and keep the queen from e4.}', 'Castle, long or short, and play Rhe8. You have good play for the pawn.'],
      ['White plays d3', 'e4 e5 Nf3 Nc6 Bb5 f5 d3 fxe4 {Open the file.} dxe4 Nf6 {Attack e4.} O-O Bc5 {Look at f2 as well. The f-file and this bishop work together.} Bxc6 bxc6 {Guard d5 and get ready to push d5.} Nxe5 O-O', 'Play Qe8 or Bxf2+. You have a strong attack on the f-file for the pawn.'],
    ],
    defend: [
      ['Solid with d3', 'e4 e5 Nf3 Nc6 Bb5 f5 d3 {Guard e4 and stay calm.} fxe4 dxe4 Nf6 O-O {King first. The open f-file helps Black only if you hesitate.} d6 Nc3 {Develop and look at d5.} Be7 Bc4 {The square g8 is weak now: Black cannot castle.} Na5 Bb5+ {A useful check. The knight on the edge has few squares.} c6 Be2 {Keep the bishop. Black’s queenside is loose.}', 'Push b4 against the knight and bring your bishop back to c4. Black’s king has no safe place.'],
    ] },
  { id: 'birddefence', name: 'Ruy Lopez, Bird’s Defence', side: 'b', section: 'be4', level: 2, key: 'e4 e5 Nf3 Nc6 Bb5 Nd4',
    about: 'You jump to d4 and offer to trade White’s best knight. Your pawns get doubled, but they cramp White, and there is little to memorise.',
    ideas: ['Trade the knight and get a pawn on d4.', 'Chase the bishop with c6 and d5.', 'Use your space on the kingside.'],
    learn: [
      ['White trades', 'e4 e5 Nf3 Nc6 Bb5 Nd4 {Offer the trade and hit the bishop.} Nxd4 exd4 {This pawn takes c3 away from White’s knight.} O-O c6 {Chase the bishop.} Bc4 Nf6 {Attack e4.} Re1 d6 {Guard e5.} d3 Be7 c3 dxc3 {Take before White does.} Nxc3 O-O', 'Play d5 or Be6. You are castled and equal.'],
      ['White keeps the knight', 'e4 e5 Nf3 Nc6 Bb5 Nd4 Bc4 Nxf3+ {Trade before White takes on e5.} Qxf3 Qf6 {Stop the mate threat on f7 and offer another trade.} Qg3 Bc5 {Look at f2. If White takes on e5 with the queen, trade and stay active.} O-O d6 {Hold e5.}', 'Play Ne7 and castle, or Be6 to trade White’s bishop.'],
    ],
    defend: [
      ['Trade and build', 'e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 {Trade. Otherwise Black does.} exd4 O-O {King first.} c6 Bc4 {Keep an eye on f7.} Nf6 Re1 {Guard e4.} d6 c3 {Attack the pawn that cramps you.} Ng4 h3 {Chase the knight. There is no danger yet.} Ne5 d3 {Let Black trade the bishop: your d-pawn then opens the way for everything else.}', 'Take on d4 next. You have a lead in development and a target.'],
    ] },
  { id: 'ruyclassical', name: 'Ruy Lopez, Classical Defence', side: 'b', section: 'be4', level: 2, key: 'e4 e5 Nf3 Nc6 Bb5 Bc5',
    about: 'The oldest answer to the Ruy Lopez, also called the Cordel. You simply put the bishop on its best square and develop. Easy to understand and quite playable.',
    ideas: ['Bishop on c5 looks at f2.', 'Knight to f6 and castle.', 'If White builds a centre with d4, attack it from b6.'],
    learn: [
      ['White builds the centre', 'e4 e5 Nf3 Nc6 Bb5 Bc5 {A natural square.} c3 Nf6 {Attack e4 before White gets d4 in.} d4 Bb6 {Do not take. Keep the pressure on d4.} O-O O-O {King safe.} Re1 exd4 {Now take, when White has to take back with the pawn.} cxd4 d5 {Break up the centre.}', 'If White pushes e5, your knight goes to e4. You have a strong game.'],
      ['White castles', 'e4 e5 Nf3 Nc6 Bb5 Bc5 O-O Nd4 {Trade the knight that attacks e5.} Nxd4 Bxd4 {Your bishop stands in the middle.} c3 Bb6 d4 c6 {Chase the bishop.} Ba4 d6 {Hold e5.}', 'Play Nf6 and castle. Take on d4 only when it helps you.'],
    ],
    defend: [
      ['Take the centre', 'e4 e5 Nf3 Nc6 Bb5 Bc5 c3 {Prepare d4, which wins time against the bishop.} Nf6 d4 {Here it comes.} exd4 e5 {Chase the knight before you take back.} Ne4 O-O {Your king is safe, and the pawn on d4 will fall.} d5 exd6', 'Black’s king is still in the middle and the file is open. Play Re1 next.'],
    ] },
  { id: 'rousseau', name: 'Rousseau Gambit', side: 'b', section: 'crowd', level: 3, risky: true, gambit: true, key: 'e4 e5 Nf3 Nc6 Bc4 f5',
    about: 'A Latvian Gambit against the Italian Game. You open the f-file early and hope that White takes. It weakens your king, so a calm opponent gets the better game.',
    ideas: ['Attack e4 at once.', 'Use the f-file after castling.', 'Watch the diagonal from c4 to g8: it is open.'],
    learn: [
      ['White takes on f5', 'e4 e5 Nf3 Nc6 Bc4 f5 {Provocation.} exf5 e4 {Chase the knight.} Nd4 Nf6 {Develop and keep the queen from h5.} Nxc6 dxc6 {Open the way for the bishop on c8.} Nc3 Bxf5', 'You have your pawn back. Play Qd6 and castle long.'],
      ['White plays d3', 'e4 e5 Nf3 Nc6 Bc4 f5 d3 Nf6 {Attack e4 again.} O-O Bc5 {Look at f2.} Nc3 d6 {Hold e5.} Ng5 Qe7 {Guard f7. You cannot castle yet.}', 'Play f4 or h6. White is a little better, but the game is sharp.'],
    ],
    defend: [
      ['Open the centre', 'e4 e5 Nf3 Nc6 Bc4 f5 d4 {Strike in the centre. Black’s king will feel the open lines.} exd4 e5 {Shut the f-pawn in and take f6 from the knight.} d6 O-O {King first, then the e-file.} dxe5 Nxe5 Nxe5 Re1', 'You win the piece back with a big lead. Black’s king is stuck in the middle.'],
    ] },
  { id: 'traxler', name: 'Traxler Counterattack', side: 'b', section: 'crowd', level: 3, risky: true, gambit: true, key: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5',
    about: 'White attacks f7 and you simply ignore it. The Traxler, or Wilkes-Barre, gives up a rook and more for an attack on f2. It is one of the wildest lines in chess.',
    ideas: ['Let White take on f7 and strike on f2.', 'Bring the queen to h4 or e7.', 'Keep the white king out in the open.'],
    learn: [
      ['Knight takes, king takes', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 {Go on, take it!} Nxf7 Bxf2+ {Everything explodes.} Kxf2 Nxe4+ {Check. The queen gets the square h4.} Kg1 Qh4 {Threaten mate on f2.} g3 Nxg3 {Tear the shelter apart.} hxg3 Qxg3+ Kf1 Rf8 {The last piece joins. The knight on f7 is pinned.}', 'You have a huge attack for the pieces. Look for Nd4 and d5.'],
      ['The king steps aside', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kf1 Qe7 {Clear the way to castle long.} Nxh8 d5 {Close the bishop’s diagonal with tempo.} exd5 Nd4 {A monster in the centre.} d6 Qxd6 {Look at the king down the d-file.} Kxf2 Bg4', 'White has a rook too many but no peace. Castle long and bring the last rook.'],
      ['The careful bishop', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ {The best answer.} Ke7 Bb3 Rf8 {Use the open file.} O-O h6 {Send the knight back.} Nf3 d6 {Prepare Bg4 with a pin.} Nc3 Bg4', 'You are a pawn down with active pieces. Play Nd4 and Qe8-h5.'],
    ],
    defend: [
      ['Take with the bishop', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ {Take the pawn, not the fork. The king has to move and cannot castle.} Ke7 Bc4 {Step back to safety.} Rf8 O-O {Castle and guard f2.} h6 Nf3 {You have a pawn and Black’s king is in the way.} d6 c3 {Prepare d4 to open the centre.}', 'Push d4. With the king on e7, open lines are yours.'],
    ] },
  { id: 'falkbeer', name: 'Falkbeer Countergambit', side: 'b', section: 'be4', level: 2, key: 'e4 e5 f4 d5',
    about: 'The proud answer to the King’s Gambit: you offer a pawn of your own. White’s king is already a little open, so you want an open centre.',
    ideas: ['Open the centre before White does.', 'Remember the check on h4 when White takes on e5.', 'Develop quickly and castle.'],
    learn: [
      ['White takes on d5', 'e4 e5 f4 d5 {Hit back at once.} exd5 exf4 {Trade a pawn for a pawn. White’s f-pawn is gone.} Nf3 Nf6 {Attack d5.} c4 c6 {Offer a pawn to get going.} d4 Bb4+ {Develop with check.} Nc3 cxd5 {You have it back.} Bxf4 O-O', 'Play Re8+ and Nc6. White’s king has not castled yet.'],
      ['The blunder', 'e4 e5 f4 d5 fxe5 {A natural move that loses.} Qh4+ {The diagonal to the king is open.} g3 Qxe4+ {A fork of the king and the rook.} Qe2 Qxh1 {A whole rook.} Nf3 Bg4', 'Bring the queen out again over h1 and develop. You are winning.'],
      ['White develops', 'e4 e5 f4 d5 Nf3 dxe4 {Take and chase the knight.} Nxe5 Nd7 {Offer a trade.} d4 exd3 {Take in passing.} Bxd3 Nxe5 fxe5 Qh4+ {A check that breaks the pawns.} g3 Qe7', 'Castle long and go after the pawn on e5.'],
    ],
    defend: [
      ['Take and develop', 'e4 e5 f4 d5 exd5 {Take. Never take on e5: there is a check on h4.} exf4 Nf3 {Stop that check.} Nf6 Bc4 {Develop and hold d5 for now.} Nxd5 O-O {King first. The open file is useful for you too.} Be7 Bxd5 {Trade and win the pawn on f4 back.} Qxd5 Nc3', 'Win time against the queen and play d4. The position is level and open.'],
    ] },
  { id: 'frankenstein', name: 'Frankenstein-Dracula', side: 'b', section: 'crowd', level: 3, risky: true, gambit: true, key: 'e4 e5 Nc3 Nf6 Bc4 Nxe4',
    about: 'A line of the Vienna Game so wild that Tim Harding named it after two monsters. You take a pawn, and if White wants blood, you give a rook.',
    ideas: ['Take on e4, because d5 forks two pieces if White takes back.', 'Meet the queen on h5 with Nd6.', 'In the main line you give a rook for a big centre and an attack.'],
    learn: [
      ['The monster line', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 {Take it.} Qh5 {White threatens mate on f7.} Nd6 {Guard f7 and attack the bishop.} Bb3 Nc6 {Guard e5.} Nb5 g6 {Chase the queen.} Qf3 f5 {Block the file.} Qd5 Qe7 {Guard f7.} Nxc7+ Kd8 Nxa8 b6 {You are a rook down. The knight on a8 will never leave, and your centre is huge.}', 'Play Bb7, Nd4 and e4. Every move gains time against the queen.'],
      ['White takes the easy way', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Qxe5+ Qe7 {Trade queens. The horror film is cancelled.} Qxe7+ Bxe7 Be2 Nf5 {A good square. The knight looks at d4.} Nf3 c6 d4 d5', 'Equal and calm. Castle and develop with Nd7.'],
      ['White takes back', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Nxe4 d5 {A fork of the bishop and the knight. You get the piece back.} Bd3 dxe4 Bxe4 Bd6 {Guard e5.} Nf3 Nd7 O-O O-O', 'You have two bishops and a good centre. Play Nf6 to chase the bishop.'],
    ],
    defend: [
      ['Safe and simple', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 {Threaten mate on f7. Taking on e4 at once would lose the piece back to d5.} Nd6 Qxe5+ {Take the pawn back and trade queens.} Qe7 Qxe7+ Bxe7 Bb3 {Keep the bishop.} Nf5 Nf3 {Develop.} c6 O-O d5 Re1', 'You have an open file and easy development. The position is even.'],
    ] },
  { id: 'lion', name: 'Lion Defence', side: 'b', section: 'be4', level: 2, key: 'e4 d6 d4 Nf6 Nc3 Nbd7',
    about: 'A flexible setup that looks modest and can bite. You play e5 and c6 like in the Philidor, but sometimes you keep the king in the middle and roar on the kingside.',
    ideas: ['Hold e5 with pawn and knight.', 'Queen to c7 and pawn to c6.', 'Castle short, or attack with h6 and g5.'],
    learn: [
      ['The main setup', 'e4 d6 d4 Nf6 {Attack e4.} Nc3 Nbd7 {Prepare e5. If White trades queens there, you take back and stay solid.} Nf3 e5 {Your share of the centre.} Bc4 Be7 O-O O-O a4 c6 {Take d5 from the knight and give the queen the square c7.} Re1 b6 {Your bishop goes to b7.}', 'Play Bb7, a6 and Qc7. Later b5 gains space on the queenside.'],
      ['The Lion’s cave, f4', 'e4 d6 d4 Nf6 Nc3 Nbd7 f4 e5 {Strike before White pushes e5 himself.} Nf3 exd4 Qxd4 c6 {Prepare d5.} Be3 d5 {Open the centre. White’s king is not safe yet.} exd5 Bc5 {Hit the queen with a developing move.} Qd3 Qe7', 'Castle and put a rook on e8. White’s bishop on e3 is in trouble.'],
      ['The bayonet, g4', 'e4 d6 d4 Nf6 Nc3 Nbd7 g4 h6 {Stop g5.} h3 e5 {Answer a wing attack in the centre.} Be3 c6 {Prepare b5 and give the queen a square.} Nge2 b5 {Gain space where White’s king wants to go.} a3 Be7 Ng3 O-O', 'Play Nb6 and d5. White’s pawn moves on the kingside have left holes behind.'],
    ],
    defend: [
      ['Space and calm', 'e4 d6 d4 {Take the centre.} Nf6 Nc3 {Guard e4.} Nbd7 Nf3 {Develop.} e5 Bc4 {Look at f7.} Be7 O-O O-O a4 {Stop b5 and gain space.} c6 Re1 Qc7 h3 {Keep the knight off g4.}', 'Play Be3 and Qe2. You have more space, so do not hurry.'],
    ] },
  { id: 'pterodactyl', name: 'Pterodactyl Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'e4 g6 d4 Bg7 Nc3 c5',
    about: 'A strange bird: a Modern Defence with c5 and a quick Qa5. The bishop on g7 and the queen both press on c3. Few people have a plan against it.',
    ideas: ['Press on c3 with bishop and queen.', 'Trade on c3 when it breaks White’s pawns.', 'Transpose to a Sicilian Dragon when it suits you.'],
    learn: [
      ['White takes on c5', 'e4 g6 d4 Bg7 Nc3 c5 {Hit d4 from the side.} dxc5 Qa5 {Attack c5 and pin the knight.} Bd2 Qxc5 {You have the pawn back.} Nd5 Na6 {Guard c7.} Nf3 e6 {Chase the knight.} Bc3 Kf8 {Guard the bishop. You will not castle, but White’s knight has to go home.}', 'Play Ne7 and d5. Your king is safe enough behind the pawns.'],
      ['White pushes d5', 'e4 g6 d4 Bg7 Nc3 c5 d5 Bxc3+ {Give the bishop and break the pawns.} bxc3 Qa5 {Attack c3 and e4.} Bd2 Nf6 {Attack e4 again.} Bd3 c4 {A small offer. If the bishop takes, the knight takes on e4.}', 'Win the pawn on e4 or c4 and play d6. White’s broken pawns are easy to attack.'],
      ['White develops', 'e4 g6 d4 Bg7 Nc3 c5 Nf3 cxd4 {Now it is a Sicilian Dragon.} Nxd4 Nc6 {Attack d4.} Be3 Nf6 Bc4 O-O Bb3 d6', 'See the Dragon and the Accelerated Dragon for the plans.'],
    ],
    defend: [
      ['Gain space with d5', 'e4 g6 d4 {Take the centre.} Bg7 Nc3 {Develop.} c5 d5 {Gain space. The bishop on g7 looks at an open diagonal, but nothing hangs.} d6 Nf3 {Develop.} Nf6 Be2 O-O O-O {You are ready.} Na6 Nd2', 'Bring the knight to c4 and push a4. You have a good Benoni.'],
    ] },
  // ---------------------------------------------------------------- Scandinavian
  { id: 'scandimodern', name: 'Scandinavian, Modern', side: 'b', section: 'be4', level: 2, key: 'e4 d5 exd5 Nf6',
    about: 'You do not hurry to take back on d5. The knight does it, and your queen is never chased. You get a sound position a bit like an Alekhine or a Grünfeld.',
    ideas: ['Take on d5 with the knight.', 'Fianchetto with g6 and Bg7.', 'Attack White’s centre with e5 or c5.'],
    learn: [
      ['White builds the centre', 'e4 d5 exd5 Nf6 {The queen stays home, so White wins no time.} d4 Nxd5 {There it is.} c4 Nb6 {Step back and look at c4.} Nf3 g6 {The bishop will press on d4.} Nc3 Bg7 Be2 O-O O-O Nc6 {Attack d4 with everything.} d5 Ne5', 'Trade on f3 and play c6. White’s centre is broken up piece by piece.'],
      ['White is modest', 'e4 d5 exd5 Nf6 d4 Nxd5 Nf3 Bg4 {Pin the knight that guards d4.} Be2 e6 {Solid.} O-O Nc6 c4 Nb6 {Two black knights look at the centre.} Nc3 Be7', 'Castle and take on f3 when it helps you win d4.'],
      ['White checks', 'e4 d5 exd5 Nf6 Bb5+ Bd7 {Offer a trade.} Bc4 Bg4 {White guards d5, so win time against the queen.} f3 Bf5 {The pawn on f3 spoils White’s kingside.} Nc3 Nbd7 {The knight goes to b6 and wins d5 back.}', 'Play Nb6 and take on d5. You are fine.'],
    ],
    defend: [
      ['Build the centre', 'e4 d5 exd5 Nf6 d4 {Take the centre and leave the pawn on d5.} Nxd5 Nf3 {Develop first. Do not chase the knight yet.} g6 c4 {Now chase it.} Nb6 Nc3 Bg7 c5 {Gain space and time.} Nd5 Bc4 {Attack the knight in the middle.}', 'Castle and play Re1. You have more space and quicker development.'],
    ] },
  { id: 'icelandic', name: 'Icelandic Gambit', side: 'b', section: 'crowd', level: 2, risky: true, gambit: true, key: 'e4 d5 exd5 Nf6 c4 e6',
    about: 'White tries to keep the extra pawn in the Scandinavian, and you give another one for speed. Icelandic players worked it out, and it scores very well in fast games.',
    ideas: ['Take back with the bishop and develop fast.', 'Check on b4 and castle long.', 'Use the open e-file.'],
    learn: [
      ['White takes', 'e4 d5 exd5 Nf6 c4 e6 {A gambit for quick development.} dxe6 Bxe6 {Look at c4.} d4 Bb4+ {Check and develop.} Bd2 Qe7 {Threaten to open the e-file with a check.} Bxb4 Qxb4+ {Now b2 and c4 hang.} Qd2 Nc6 {Attack d4.}', 'Castle long at once. White’s king is still in the middle.'],
      ['White takes and develops', 'e4 d5 exd5 Nf6 c4 e6 dxe6 Bxe6 Nf3 Qe7 {Line up against the king.} Qe2 Nc6 {Develop.} d4 O-O-O {Your rook attacks d4.} Be3 Bg4', 'All your pieces are out. Take on f3 or d4 and open the middle.'],
      ['White says no', 'e4 d5 exd5 Nf6 c4 e6 Nc3 exd5 {You have your pawn back.} cxd5 Nxd5 Nxd5 Qxd5 {The queen stands well: no knight can chase her.} d4 Bb4+ Bd2 Bxd2+ Qxd2 O-O', 'White has a lonely d-pawn. Put a rook on d8 and play against it.'],
    ],
    defend: [
      ['Take and develop', 'e4 d5 exd5 Nf6 c4 e6 dxe6 {Take it.} Bxe6 Nf3 {Develop at once. You need speed more than pawns now.} Qe7 Qe2 {Block the file and offer a trade.} Nc6 d4 {Give the queen’s bishop a road.} Bf5 Qxe7+ {Queens off, attack over.} Bxe7 a3', 'You are a pawn up in an endgame. Develop with Nc3 and Be2.'],
    ] },
  { id: 'scandiqd6', name: 'Scandinavian, Qd6', side: 'b', section: 'be4', level: 2, key: 'e4 d5 exd5 Qxd5 Nc3 Qd6',
    about: 'The modern square for the queen. From d6 she supports a6, c6 and long castling, and White finds it hard to chase her with gain of time.',
    ideas: ['Play a6 or c6 against Nb5.', 'Bishop to g4 or f5 before e6.', 'Castle long when White is slow.'],
    learn: [
      ['White develops', 'e4 d5 exd5 Qxd5 Nc3 Qd6 {A flexible square.} d4 Nf6 {Develop.} Nf3 c6 {Take b5 from the knight and give the queen the square c7.} Bd3 Bg4 {Pin before you close the diagonal.} h3 Bxf3 {Trade. White has the bishops, you have no weakness.} Qxf3 Nbd7 O-O e6', 'Play Be7 or castle long. Your structure is like a Caro-Kann.'],
      ['White jumps to e5', 'e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 c6 Ne5 Nbd7 {Challenge the knight.} Nc4 Qc7 {The queen has a safe home.} Qf3 Nb6 {Trade the active knight.} Bf4 Qd8', 'It looks passive, but nothing is weak. Trade on c4 and play Be6 and g6.'],
    ],
    defend: [
      ['Develop with threats', 'e4 d5 exd5 {Take.} Qxd5 Nc3 {Win time.} Qd6 d4 {Take the centre.} Nf6 Nf3 c6 Ne5 {A strong post. Bf4 will hit the queen.} Nbd7 Bf4 {Now a discovered attack is in the air.} Nd5 Nxd5', 'If the queen takes, play Be2 and castle. You have more space and the better pieces.'],
    ] },
  // ---------------------------------------------------------------- French
  { id: 'winawer', name: 'French, Winawer', side: 'b', section: 'be4', level: 3, key: 'e4 e6 d4 d5 Nc3 Bb4',
    about: 'The sharpest French. You pin the knight and give the bishop for it to break White’s pawns. White gets space and two bishops, you get targets on the queenside.',
    ideas: ['Pin the knight and trade it.', 'Attack the centre with c5.', 'Block on the kingside and play on the c-file.'],
    learn: [
      ['Queen to g4', 'e4 e6 d4 d5 Nc3 Bb4 {Pin the knight and attack e4.} e5 c5 {Hit the chain at its base.} a3 Bxc3+ {Trade and double the pawns.} bxc3 Ne7 {Leave the f-pawn free.} Qg4 {White goes for g7.} Qc7 {Let it go. Your queen looks at c3 and e5.} Qxg7 Rg8 Qxh7 cxd4 {Open the centre.} Ne2 Nbc6 f4 dxc3 {You have the centre pawns for the wing pawns.}', 'Play Bd7 and castle long. White’s king has no home.'],
      ['The quiet way', 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Nf3 b6 {Plan Ba6 to trade your bad bishop.} Bb5+ Bd7 {Offer the trade here instead.} Bd3 Ba4 {Block the a-pawn and look at c2.} O-O Nbc6', 'Play c4 or Qd7 and castle long. White’s doubled pawns will not run away.'],
      ['White trades', 'e4 e6 d4 d5 Nc3 Bb4 exd5 exd5 {Your bishop on c8 is free now.} Bd3 Nc6 {Attack d4.} a3 Bxc3+ {Take. With the centre fixed, the doubled pawns are weak.} bxc3 Nge7 Qf3 Be6', 'Play Qd7 and castle long. You are equal, and White’s c-pawns are targets.'],
    ],
    defend: [
      ['Take the space', 'e4 e6 d4 d5 Nc3 {Guard e4.} Bb4 e5 {Gain space.} c5 a3 {Ask the bishop.} Bxc3+ bxc3 {You have two bishops and a strong centre.} Ne7 Nf3 {Develop and keep things calm.} Nbc6 Be2 {Get ready to castle.} Qa5 O-O {You may offer c3: taking it costs Black a lot of time.}', 'Play a4 and Ba3. The dark squares belong to you.'],
    ] },
  { id: 'frenchrubinstein', name: 'French, Rubinstein', side: 'b', section: 'be4', level: 1, key: 'e4 e6 d4 d5 Nc3 dxe4',
    about: 'You give up the centre and get a solid, simple position. There are no pawn chains and no long theory: develop, castle and play c5.',
    ideas: ['Trade on e4 and develop.', 'Play c5 to free your game.', 'Bishop to b7 or d7, king to g8.'],
    learn: [
      ['Classical development', 'e4 e6 d4 d5 Nc3 dxe4 {Trade. The bishop on c8 will find a road later.} Nxe4 Nd7 {Prepare Ngf6, so you can take back with a knight.} Nf3 Ngf6 {Challenge the strong knight.} Nxf6+ Nxf6 {Your pawns stay healthy.} Bd3 c5 {Attack the centre. This is the move that frees you.} dxc5 Bxc5 O-O O-O', 'Play b6 and Bb7. Your bishop gets the long diagonal.'],
      ['White keeps the knight', 'e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Bg5 {A pin.} Be7 {Break it.} Nxf6+ Bxf6 {Take with the bishop and offer a trade.} Bxf6 Qxf6 Bd3 O-O O-O c5', 'You are nearly equal. Every trade helps the side with less space.'],
    ],
    defend: [
      ['Space and speed', 'e4 e6 d4 d5 Nc3 dxe4 Nxe4 {Your knight stands in the middle.} Nd7 Nf3 {Develop.} Ngf6 Nxf6+ {Trade and win a move for your bishop.} Nxf6 Bd3 {Look at h7.} c5 dxc5 {Open lines for your better pieces.} Bxc5 Qe2 {Prepare long castling.}', 'Play Bg5 and castle long. You are a little quicker, so attack.'],
    ] },
  // ---------------------------------------------------------------- Sicilian
  { id: 'taimanov', name: 'Sicilian, Taimanov', side: 'b', section: 'be4', level: 2, key: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6',
    about: 'A flexible Sicilian without weak pawns. Your queen goes to c7, the bishop to b4 or c5, and you decide on the d-pawn last.',
    ideas: ['Queen to c7 and pawn to a6.', 'Bishop to b4 to press on c3.', 'Keep the d-pawn at home until you know where it belongs.'],
    learn: [
      ['The English Attack', 'e4 c5 Nf3 e6 {Open the way for the bishop on f8.} d4 cxd4 Nxd4 Nc6 {Attack the knight.} Nc3 Qc7 {The best square. She looks down the c-file and at e5.} Be3 a6 {Keep the knight off b5.} Qd2 Nf6 O-O-O Bb4 {Press on c3 and e4.} f3 Ne5 {Head for c4.}', 'Play b5 and Nc4. Your attack on the queenside is quick.'],
      ['White plays Be2', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be2 a6 O-O Nf6 {Attack e4.} Be3 Bb4 {Threaten to take on c3 and then on e4.} Na4 Be7 {Step back. The knight on a4 stands on the edge.} Nxc6 bxc6 Nb6 Rb8', 'Trade the knight with Nxc8 allowed, castle and play d5.'],
      ['The knight jumps in', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nb5 d6 {Close the hole on d6.} c4 Nf6 {Attack e4.} N1c3 a6 {Send the knight to the edge.} Na3 Be7 Be2 O-O O-O b6', 'A hedgehog: play Bb7, Rb8 and wait for d5 or b5.'],
    ],
    defend: [
      ['English Attack', 'e4 c5 Nf3 e6 d4 {Open the centre.} cxd4 Nxd4 Nc6 Nc3 {Develop.} Qc7 Be3 a6 Qd2 {Prepare long castling.} Nf6 O-O-O Bb4 f3 {Guard e4 for good.} O-O g4 {Send the pawns at the king.}', 'Push g5 and h4. Trade on c6 when it slows Black down.'],
    ] },
  { id: 'classicalsicilian', name: 'Sicilian, Classical', side: 'b', section: 'be4', level: 3, key: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6',
    about: 'The most natural Sicilian: both knights come out and attack the centre. There is no early pawn move, so your plan stays hidden.',
    ideas: ['Develop both knights first.', 'Meet Bg5 with e6, and Be2 with e5.', 'Use the c-file for your rook and queen.'],
    learn: [
      ['Richter-Rauzer, Bg5', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 {Both knights look at the centre.} Bg5 e6 {Keep your pawns together.} Qd2 a6 {Keep pieces off b5.} O-O-O Bd7 {Guard the knight and clear c8 for the rook.} f4 b5 {Start the race.} Bxf6 gxf6 {Take with the pawn. Your centre is a fortress.}', 'Play Qb6 and h5. Keep the king in the middle, or send it to c8 later.'],
      ['White plays Be2', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Be2 e5 {Take space. The hole on d5 is less serious here, because White’s bishop does not guard it.} Nb3 Be7 O-O O-O Be3 Be6 {Watch d5.} Bf3 Na5 {Trade the knight or land on c4.}', 'Play Nc4 or Rc8. If White jumps to d5, take with the bishop.'],
      ['Sozin, Bc4', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 Qb6 {Ask the knight on d4 what it wants.} Nb3 e6 {Shut the bishop’s diagonal.} O-O Be7 Be3 Qc7 f4 O-O', 'Play a6 and b5 to chase the bishop, then Bb7 against e4.'],
    ],
    defend: [
      ['Richter-Rauzer', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 {Guard e4.} Nc6 Bg5 {Threaten to break the pawns.} e6 Qd2 {Prepare long castling.} a6 O-O-O {The rook looks at d6.} Bd7 f4 {Gain space.} Be7 Nf3 {Step back and prepare e5.}', 'Push e5 or play Bxf6. The pawn on d6 is Black’s weak spot.'],
    ] },
  { id: 'scheveningen', name: 'Sicilian, Scheveningen', side: 'b', section: 'be4', level: 3, key: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6',
    about: 'Two pawns on d6 and e6 form a small, tough centre. You look passive, but everything is covered, and your counterattack on the queenside always comes. Kasparov loved it.',
    ideas: ['Hold the small centre: d6 and e6.', 'Play a6, Qc7 and b5.', 'Break with d5 when White attacks on the wing.'],
    learn: [
      ['Classical, Be2', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 {The small centre. It covers d5 and f5.} Be2 Be7 {Get ready to castle.} O-O O-O f4 Nc6 {Look at d4.} Be3 a6 {Prepare b5 and Qc7.} a4 Qc7 Kh1 Re8 {A useful move. The bishop can go to f8.}', 'Play Na5 or Rb8. When White pushes f5 or g4, answer with d5.'],
      ['The Keres Attack, g4', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 g4 {White wants to chase your knight.} h6 {Slow it down.} h4 Nc6 {Attack d4.} Rg1 d5 {A wing attack is met in the centre.} exd5 Nxd5 Nxd5 Qxd5 {Your queen stands in the middle, and White’s king has no shelter.} Bg2 Qc4', 'Trade queens or play Bd7 and castle long. White’s pawns on g4 and h4 are weak in the endgame.'],
      ['English Attack, Be3', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be3 a6 f3 b5 {Run on the queenside at once.} Qd2 Nbd7 {The knight can go to b6 and c4.} O-O-O Bb7 g4 Nb6', 'Play Rc8 and go for c3. In these races, speed is everything.'],
    ],
    defend: [
      ['The Keres Attack', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 g4 {Black’s bishop does not guard g4 any more, so push.} h6 h4 {Prepare g5.} Nc6 Rg1 {Stand behind the pawn.} h5 gxh5 {Open the g-file.} Nxh5 Bg5 {Win time against the queen.} Nf6 Nxc6 {Trade before Black takes on d4.} bxc6 Qf3', 'Castle long and play e5. Black’s king has no safe home.'],
    ] },
  { id: 'fourknightssicilian', name: 'Sicilian, Four Knights', side: 'b', section: 'be4', level: 2, key: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6',
    about: 'All four knights are out by move five. You develop fast, pin with Bb4 and break with d5. There is much less to learn than in other Sicilians.',
    ideas: ['Pin the knight with Bb4.', 'Break with d5.', 'Castle quickly.'],
    learn: [
      ['The knight goes to b5', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 {Attack e4.} Nc3 Nc6 {Attack d4.} Ndb5 Bb4 {Ignore the threat and pin the other knight.} a3 Bxc3+ {Trade before White checks on d6.} Nxc3 d5 {Open the centre while White’s king is there.} exd5 exd5 Bd3 O-O O-O d4', 'You have a lonely pawn, but it gives you space. Put a rook on e8.'],
      ['White trades on c6', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Nxc6 bxc6 {Strengthen the centre.} e5 Nd5 {The knight stands well.} Ne4 Qc7 {Attack e5.} f4 Qb6 {Stop White from castling and look at b2.} c4 Bb4+ {Drag the king out.} Ke2 f5', 'It is messy, and White’s king is in the middle. Play Ba6 next.'],
      ['White plays Be2', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Be2 Bb4 {Attack the defender of e4.} O-O Bxc3 {Take.} bxc3 Nxe4 {A pawn. White has two bishops for it.} Bd3 d5 Ba3 Qa5', 'You have a pawn and a strong knight. Trade on d4 and castle when you can.'],
    ],
    defend: [
      ['Trade and push', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Nxc6 {Trade, so that e5 wins time.} bxc6 e5 {Chase the knight.} Nd5 Ne4 {Head for d6 and keep the other knight off c3.} Qc7 f4 {Guard e5.} Qb6 c4 {Chase it again.} Bb4+ Ke2 {A brave step, but the king is fine here.} f5 Nf2', 'The black knight has to go, and you have more space. Move the king to safety with Kf3.'],
    ] },
  { id: 'kalashnikov', name: 'Sicilian, Kalashnikov', side: 'b', section: 'be4', level: 2, key: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5',
    about: 'You push e5 at once and chase the knight. You accept a hole on d5 and get active pieces and the push f5. Easier to learn than its cousin, the Sveshnikov.',
    ideas: ['Chase the knight and play d6.', 'Push f5 to attack the centre.', 'Trade the knight that comes to d5.'],
    learn: [
      ['White plays c4', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 {Chase it.} Nb5 d6 {Close the hole.} c4 {White grips d5.} Be7 {Go to g5 later and trade the bad bishop.} N1c3 a6 Na3 Be6 {Watch c4 and d5.} Be2 Bg5 {Trade it. White’s dark squares get weak.}', 'Play Nf6 or Nge7 and prepare f5. The knight on a3 is far away.'],
      ['White plays N1c3', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nb5 d6 N1c3 a6 {Chase it to the edge.} Na3 b5 {And keep it there: b4 is a threat.} Nd5 Nge7 {Challenge the strong knight.} c4 Nxd5 {Trade it.} cxd5 Nd4', 'Your knight on d4 is as good as White’s space. Play f5 next.'],
      ['The knight goes home', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nb3 Nf6 {Attack e4.} Nc3 Bb4 {Pin the knight that guards it.} Bd3 d5 {Free your game at once.} exd5 Nxd5 Bd2 Nxc3 bxc3 Bd6', 'Castle. You are equal, and White’s pawns are broken.'],
    ],
    defend: [
      ['Grip d5', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nb5 {Look at d6.} d6 c4 {Stop d5 for the whole game.} Be7 N1c3 {Aim at d5.} a6 Na3 {The knight comes back over c2.} Nf6 Be2 O-O O-O {King first.} Be6 Be3', 'Play Nc2, Qd2 and Rfd1. The square d5 and the pawn on d6 are your targets.'],
    ] },
  { id: 'okelly', name: 'Sicilian, O’Kelly', side: 'b', section: 'be4', level: 1, key: 'e4 c5 Nf3 a6',
    about: 'A small trap on move two. If White plays the usual d4, you get a perfect Sicilian, because the knight cannot use b5. White has to find another plan.',
    ideas: ['After d4, take and play Nf6 and e5.', 'The knight has no square on b5.', 'Against c3 and c4, change plan.'],
    learn: [
      ['White walks into it', 'e4 c5 Nf3 a6 {It takes b5 away in advance.} d4 cxd4 Nxd4 Nf6 {Attack e4.} Nc3 e5 {The point: chase the knight. It has no good square now.} Nf3 Bb4 {Pin the knight that guards e4.} Nxe5 O-O {Leave the pawn. White’s king is in the middle.} Bd3 d5', 'You open the centre with a big lead in development. Play Re8 next.'],
      ['White plays c3', 'e4 c5 Nf3 a6 c3 d5 {Strike at once. The knight on b1 has lost its best square.} exd5 Qxd5 d4 Nf6 Be2 e6 {Solid.} O-O Be7', 'You are in a good Alapin Sicilian. Castle and play b6 or Nc6.'],
      ['White plays c4', 'e4 c5 Nf3 a6 c4 Nc6 {Look at d4.} d4 cxd4 Nxd4 e5 {Chase the knight. The hole on d5 is the price.} Nf5 Nf6 {Attack e4.} Nc3 d5 {Give a pawn and open everything.} cxd5 Bxf5 exf5 Nd4', 'Win the pawn on f5 back and develop with Bc5 or Bd6.'],
    ],
    defend: [
      ['Play around it', 'e4 c5 Nf3 a6 c3 {Do not play d4 at once. Prepare it, and Black’s little move is wasted.} d5 exd5 {Trade.} Qxd5 d4 {Now you have the centre.} Nf6 Be2 {Develop and get ready to castle.} e6 O-O cxd4 cxd4 {The c3 square is free for your knight.} Be7 Nc3', 'You win time against the queen. Play Ne5 and Bf3.'],
    ] },
  { id: 'nimzowitschsicilian', name: 'Sicilian, Nimzowitsch', side: 'b', section: 'be4', level: 2, key: 'e4 c5 Nf3 Nf6',
    about: 'You attack e4 on move two and invite White to chase the knight, like in the Alekhine Defence. Aron Nimzowitsch proved that it works.',
    ideas: ['Let White push e5 and attack that pawn.', 'Trade knights on d5 and develop quickly.', 'Give a pawn for activity if White is greedy.'],
    learn: [
      ['White pushes e5', 'e4 c5 Nf3 Nf6 {Come and get me.} e5 Nd5 {A good square for now.} Nc3 e6 {Support it.} Nxd5 exd5 {Your centre is broken, but your pieces come out fast.} d4 Nc6 {Attack the centre.} dxc5 Bxc5 {Look at f2.} Qxd5 Qb6 {Threaten f2. White has a pawn, you have the attack.}', 'If White plays Bc4, take on f2 with check. Know this line well: it is sharp.'],
      ['White plays Nc3', 'e4 c5 Nf3 Nf6 Nc3 d6 {White declined the invitation, so play a normal Sicilian.} d4 cxd4 Nxd4 Nc6 {You have reached the Classical Sicilian.} Bg5 e6 {Keep your pawns together.} Qd2 Be7 O-O-O O-O', 'See the Classical Sicilian for the plans. White has lost the chance to surprise you.'],
    ],
    defend: [
      ['Chase and develop', 'e4 c5 Nf3 Nf6 e5 {Accept the invitation.} Nd5 c3 {Prepare d4, a full centre.} d6 d4 {There it is.} cxd4 cxd4 Nc6 Bc4 {Attack the knight.} Nb6 Bb5 {Pin the other one.} dxe5 Nxe5', 'Castle. You are in a good Alapin Sicilian with active pieces.'],
    ] },
  { id: 'hyperaccelerated', name: 'Sicilian, Hyperaccelerated', side: 'b', section: 'be4', level: 2, key: 'e4 c5 Nf3 g6',
    about: 'You go for the Dragon bishop on move two. This avoids the Rossolimo and the Yugoslav Attack, and White has to know what to do at once.',
    ideas: ['Bishop to g7 as fast as possible.', 'Transpose to an Accelerated Dragon.', 'Meet c3 with d5.'],
    learn: [
      ['White opens with d4', 'e4 c5 Nf3 g6 {Straight for the long diagonal.} d4 cxd4 {Trade the side pawn.} Nxd4 Nc6 {Attack the knight.} Nc3 Bg7 {Now it is an Accelerated Dragon.} Be3 Nf6 {Attack e4.} Bc4 O-O Bb3 d6 {Solid. You can still push d5 in one go in some lines.}', 'See the Accelerated Dragon for the plans.'],
      ['The queen takes', 'e4 c5 Nf3 g6 d4 cxd4 Qxd4 Nf6 {Block the diagonal to your rook and develop.} e5 Nc6 {Attack the queen instead of moving the knight.} Qa4 Nd5 {Now step away.} Qe4 Ndb4 {Look at c2.} Bb5 Qa5', 'You threaten a nasty discovered check. Play d5 and win the pawn on e5.'],
      ['White plays c3', 'e4 c5 Nf3 g6 c3 d5 {Open the centre before White gets d4.} exd5 Qxd5 d4 Bg7 {Press on d4.} dxc5 Qxc5 {You have the pawn back.} Be3 Qc7', 'Develop with Nf6 and castle. Your bishop on g7 has an open road.'],
    ],
    defend: [
      ['Take with the queen', 'e4 c5 Nf3 g6 d4 {Open the centre before the bishop gets to g7.} cxd4 Qxd4 {Attack the rook in the corner. Black has to answer.} Nf6 e5 {Chase the knight.} Nc6 Qa4 {Keep an eye on the fourth row.} Nd5 Qe4 {Attack the knight.} Nc7 Nc3 {Develop. The pawn on e5 cramps Black.}', 'Play Bf4 and castle long. You have a strong grip.'],
    ] },
  // ---------------------------------------------------------------- after d4 d5
  { id: 'cambridge', name: 'QGD, Cambridge Springs', side: 'b', section: 'bd4', level: 2, key: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5',
    about: 'Named after a tournament of 1904. The queen jumps to a5, unpins the knight and attacks c3 and g5 at the same time. White has to be careful, or a piece is lost.',
    ideas: ['Queen to a5 hits g5 and c3.', 'Bishop to b4 and knight to e4 add pressure.', 'Take on c4 to uncover the bishop on g5.'],
    learn: [
      ['White blocks with Nd2', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 {A trap is hidden here: if White takes on d5 twice, Bb4+ wins a piece.} e3 c6 {Open the way for the queen.} Nf3 Qa5 {Attack c3, and eye the bishop on g5 along the row.} Nd2 dxc4 {Uncover the attack on g5.} Bxf6 Nxf6 Nxc4 Qc7 {Step away. You have two bishops.} Rc1 Be7 Be2 O-O O-O Rd8', 'Play Bd7-e8 and c5. Your position is solid and your bishops will come alive.'],
      ['White trades on d5', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5 cxd5 Nxd5 {Take with the knight and attack c3 again.} Qd2 N7b6 {Bring more pieces: a4 and c4 are in sight.} Bd3 Nxc3 bxc3 Na4 {Go for the pawn on c3.} O-O Qxc3 {A pawn.}', 'White has quick development for it. Trade queens and finish your development.'],
      ['The trap for White', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 {White thinks the knight on f6 is pinned.} Nxd5 {It is not!} Bxd8 Bb4+ {Check, and White has only one way to block.} Qd2 Bxd2+ Kxd2 Kxd8 {You are a piece up.}', 'This is the Elephant Trap. It has caught players for more than 150 years.'],
    ],
    defend: [
      ['Step out of it', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 {Pin the knight.} Nbd7 e3 {Do not take on d5 twice: that loses a piece.} c6 Nf3 Qa5 Nd2 {Guard c3 in a clever way: the knight also looks at c4.} Bb4 Qc2 {Guard c3 again and look at h7.} O-O Be2 {Get ready to castle.} e5 O-O', 'Your centre holds. Play Nb3 to chase the queen.'],
    ] },
  { id: 'laskerdefence', name: 'QGD, Lasker Defence', side: 'b', section: 'bd4', level: 1, key: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4',
    about: 'Emanuel Lasker’s way to equality: jump to e4 and trade two pairs of pieces. With less on the board, your smaller space does not matter.',
    ideas: ['Trade bishops and knights with Ne4.', 'Then free yourself with c5 or e5.', 'Aim for a calm, level game.'],
    learn: [
      ['White trades and fixes', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 {Ask the bishop first. Later this pawn move gives your king air.} Bh4 Ne4 {The point: trades free a cramped position.} Bxe7 Qxe7 cxd5 Nxc3 {Trade the second piece.} bxc3 exd5 {Now your bishop on c8 is free.} Bd3 c5 {Attack the centre.} O-O Nc6', 'Play c4 or b6. You have an even game with good pieces.'],
      ['White keeps the tension', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4 Bxe7 Qxe7 Rc1 c6 {Hold d5.} Bd3 Nxc3 Rxc3 dxc4 {Take when White has to move the bishop again.} Bxc4 Nd7 O-O e5 {The freeing move. Your last bishop gets out.}', 'Trade in the centre and play Nf6 and Bg4. You are nearly equal.'],
    ],
    defend: [
      ['Keep a small plus', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 {Keep the pin.} Ne4 Bxe7 Qxe7 Rc1 {The file is more useful than another trade.} c6 Bd3 {Attack the knight.} Nxc3 Rxc3 {The rook stands well here.} dxc4 Bxc4 Nd7 O-O {King first.} e5 Bb3 {Step back before Black gains time.}', 'Trade on e5 or play Qc2. You are a little ahead in development.'],
    ] },
  { id: 'ragozin', name: 'QGD, Ragozin Defence', side: 'b', section: 'bd4', level: 2, key: 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4',
    about: 'A mix of the Queen’s Gambit Declined and the Nimzo-Indian. You hold d5 with pawns and pin the knight as well, so White never gets an easy game.',
    ideas: ['Pin the knight and keep the centre.', 'Take on c4 at the right moment.', 'Break with c5.'],
    learn: [
      ['White pins too', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 {Pin the knight. It can no longer help with e4.} Bg5 h6 {Ask at once.} Bxf6 Qxf6 {You have two bishops.} e3 O-O Rc1 dxc4 {Take when the bishop has not moved yet.} Bxc4 c5 {Attack the centre.} O-O cxd4 exd4 Nc6', 'White has a lonely d-pawn. Play Rd8 and press on it.'],
      ['White trades', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 cxd5 exd5 {Free your bishop on c8.} Bg5 h6 Bh4 c5 {Hit the centre at once.} e3 g5 {Chase the bishop. Your knight wants to jump to e4.} Bg3 Ne4 {Attack c3 twice.} Bd3 Nxc3 bxc3 Bxc3+', 'You have a pawn, White has an attack. Bring the king to f8 or g7 and develop.'],
      ['White attacks b4', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 Qb3 c5 {Guard the bishop and hit d4.} dxc5 Nc6 {Develop. The pawn on c5 will come back.} Bg5 dxc4 Qxc4 Qa5', 'Win back c5 and castle. The pressure on c3 is strong.'],
    ],
    defend: [
      ['Trade and develop', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 cxd5 {Fix the centre.} exd5 Bg5 {Answer the pin with a pin.} O-O e3 {Solid. The bishop on f1 is next.} c5 Bd3 {Look at h7.} c4 Bc2 {Keep it on the diagonal.} Nbd7 O-O {Your king is safe and the pin on your knight is over.}', 'Play Nd2 and f3 to prepare e4. Black’s pawns on the queenside are far from the king.'],
    ] },
  { id: 'semitarrasch', name: 'Semi-Tarrasch Defence', side: 'b', section: 'bd4', level: 2, key: 'd4 d5 c4 e6 Nc3 Nf6 Nf3 c5',
    about: 'You attack the centre with c5 like in the Tarrasch, but you take back on d5 with the knight. So there is no lonely pawn, and the game is easy to play.',
    ideas: ['Challenge d4 at once.', 'Take on d5 with the knight.', 'Trade pieces against White’s big centre.'],
    learn: [
      ['White takes the centre', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 c5 {Hit d4.} cxd5 Nxd5 {With the knight. Your structure stays whole.} e4 {White builds a centre.} Nxc3 bxc3 cxd4 cxd4 Bb4+ {Trade while you can.} Bd2 Bxd2+ Qxd2 O-O {Fewer pieces mean less attack.} Bc4 Nc6 O-O b6', 'Play Bb7 and Rc8. White’s centre can become a target in the endgame.'],
      ['Quiet e3', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 c5 e3 Nc6 {Develop and press on d4.} cxd5 exd5 {Here the pawn is fine: White’s bishop is shut in by e3.} Bb5 Bd6 {Look at h2.} dxc5 Bxc5 O-O O-O', 'You have a lonely pawn and active pieces. Play Bg4 and Re8.'],
    ],
    defend: [
      ['Build the centre', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 c5 cxd5 {Make Black decide.} Nxd5 e4 {Take the whole centre with tempo.} Nxc3 bxc3 cxd4 cxd4 {Two pawns side by side.} Bb4+ Bd2 {Trade: your centre remains.} Bxd2+ Qxd2 O-O Bc4 {Aim at e6 and f7.} Nc6 O-O', 'Put rooks on d1 and e1 and prepare d5. That push is your trump.'],
    ] },
  { id: 'baltic', name: 'Baltic Defence', side: 'b', section: 'bd4', level: 2, risky: true, key: 'd4 d5 c4 Bf5',
    about: 'You bring the bishop out before you play e6. It solves the main problem of the Queen’s Gambit Declined, but it leaves b7 and d5 weak. White can get an edge with exact play.',
    ideas: ['Get the bishop outside the pawn chain.', 'Trade it for the knight on b1 if White takes on d5.', 'Watch b7 and the check on a4.'],
    learn: [
      ['White takes', 'd4 d5 c4 Bf5 {The problem bishop comes out first.} cxd5 Bxb1 {Trade before the knight guards e4.} Rxb1 Qxd5 {You have the pawn back, and a2 is attacked.} Nf3 Nf6 {Develop.} Bd2 e6 e3 Nbd7 {Solid.}', 'Play c6 and Be7. White has two bishops, you have no weakness.'],
      ['White develops', 'd4 d5 c4 Bf5 Nc3 e6 {Now you have a Queen’s Gambit Declined with a free bishop.} Nf3 Nf6 Qb3 Nc6 {Ignore b7 for a moment.} Bg5 Be7 {If the queen takes on b7, Nb4 is strong.} e3 O-O', 'Look for Na5 or dxc4. Your pieces are more active than in the normal Queen’s Gambit.'],
    ],
    defend: [
      ['Take and check', 'd4 d5 c4 Bf5 cxd5 {Test it at once.} Bxb1 Qa4+ {A check in between. Black has to weaken the queenside.} c6 Rxb1 {Now take back.} Qxd5 Nf3 {Develop. The black queen will be chased.} Nf6 e3 Nbd7 Bd2', 'You have two bishops. Play Bc4 or b4 and gain space.'],
    ] },
  { id: 'austrian', name: 'Austrian Defence', side: 'b', section: 'bd4', level: 2, key: 'd4 d5 c4 c5',
    about: 'You copy White’s idea on move two: a wing pawn attacks the centre from both sides. The position opens quickly, and queens often leave the board early.',
    ideas: ['Open the centre at once.', 'Do not fear an early trade of queens.', 'Win the pawns back before you develop slowly.'],
    learn: [
      ['White takes on d5', 'd4 d5 c4 c5 {Copy!} cxd5 Nf6 {Do not take with the queen yet.} dxc5 Qxd5 {Now offer a trade.} Qxd5 Nxd5 {The pawn on c5 is weak.} e4 Nb4 {Look at c2.} Na3 e5 {Open the bishop’s way to c5.}', 'Win the pawn back with Bxc5. You have quick development and an even endgame.'],
      ['White develops', 'd4 d5 c4 c5 Nf3 e6 {Support the centre.} cxd5 exd5 Nc3 Nc6 {It is a Tarrasch Defence.} g3 Nf6 Bg2 Be7 O-O O-O', 'See the Tarrasch Defence for the plans. You have active pieces for the lonely pawn.'],
    ],
    defend: [
      ['Keep a small edge', 'd4 d5 c4 c5 cxd5 {Take in the centre.} Qxd5 Nf3 {Guard d4 and develop.} cxd4 Nc3 {Win time against the queen first.} Qa5 Nxd4 {Now take back.} Nf6 Nb3 {Chase her again.} Qc7 e4 {The centre is yours.}', 'Play Be2 and castle. You have gained several moves.'],
    ] },
  { id: 'marshalldefence', name: 'Marshall Defence', side: 'b', section: 'bd4', level: 2, risky: true, key: 'd4 d5 c4 Nf6',
    about: 'The most natural mistake in the Queen’s Gambit: you guard d5 with a knight. White takes and gets the centre. It is playable if you know how to fight back, like in the Grünfeld.',
    ideas: ['Take on d5 with the knight.', 'Let White build a centre and attack it.', 'Fianchetto with g6 and press on d4.'],
    learn: [
      ['White takes', 'd4 d5 c4 Nf6 {It loses time, but it is not the end of the world.} cxd5 Nxd5 e4 Nf6 {Step back and attack e4.} Nc3 e5 {Strike before White is settled.} dxe5 Qxd1+ {Without queens the centre is less dangerous.} Kxd1 Ng4 {Hit e5 and f2.}', 'Win the pawn back and bring your bishops out. White’s king has lost the right to castle.'],
      ['White develops', 'd4 d5 c4 Nf6 Nf3 e6 {Now you are in a normal Queen’s Gambit Declined.} Nc3 Be7 Bg5 h6 {Ask the bishop.} Bh4 O-O e3 b6', 'See the Queen’s Gambit Declined. White missed the chance to take on d5.'],
    ],
    defend: [
      ['Take the centre', 'd4 d5 c4 Nf6 cxd5 {The right answer. A knight on d5 can be chased.} Nxd5 Nf3 {Prepare e4 first. If you push at once, Black has e5 as an answer.} g6 e4 {Now it comes with full force.} Nb6 Nc3 {Develop.} Bg7 h3 {Keep the bishop off g4.} O-O Be2', 'You have a perfect centre. Castle and support d4 with Be3.'],
    ] },
  { id: 'chebanenko', name: 'Slav, Chebanenko', side: 'b', section: 'bd4', level: 2, key: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 a6',
    about: 'A small move with a big reputation. The pawn on a6 prepares b5 and waits to see what White does. Your bishop on c8 stays free.',
    ideas: ['Threaten b5 or dxc4 followed by b5.', 'Bring the bishop to f5 or g4.', 'Stay flexible: White has to show the plan first.'],
    learn: [
      ['White plays e3', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 a6 {Prepare b5.} e3 b5 {Gain space and ask about c4.} b3 Bg4 {Pin the knight. The bishop gets out in time.} Be2 Nbd7 O-O e6 {Now close the chain.} h3 Bh5', 'Play Bd6 or Bb4 and castle. All your pieces have good squares.'],
      ['White gains space with c5', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 a6 c5 Nbd7 {Prepare e5, the natural answer.} Bf4 Nh5 {Chase the bishop that stops it.} Bd2 Nhf6 {If the bishop returns, so does the knight.} Rc1 g6 {Another way: fianchetto and play e5 later.}', 'Play Bg7, castle and push e5. That break opens your game.'],
      ['White stops b5 with a4', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 a6 a4 e6 {The hole on b4 is worth closing the bishop in.} Bg5 Bb4 {Use the hole.} e3 O-O Bd3 Nbd7 O-O h6', 'Play dxc4 and c5 or e5. White’s bishop pair will not appear.'],
    ],
    defend: [
      ['Solid with e3', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 a6 e3 {Guard c4 before Black plays b5.} b5 b3 {Keep the pawn chain together.} Bg4 Be2 {Break the pin.} Nbd7 O-O e6 h3 {Ask the bishop.} Bh5 Bb2', 'Play Ne5 to trade the light bishops, then use the c-file.'],
    ] },
  { id: 'schara', name: 'Schara Gambit', side: 'b', section: 'crowd', level: 3, risky: true, gambit: true, key: 'd4 d5 c4 e6 Nc3 c5 cxd5 cxd4',
    about: 'In the Tarrasch Defence you give a pawn for a big lead in development. Also known as the Schara-Hennig Gambit. Many a queen’s pawn player has been blown away by it.',
    ideas: ['Let White’s queen take pawns and chase her.', 'Castle long and use the open files.', 'Every move must bring out a piece.'],
    learn: [
      ['White takes with the queen', 'd4 d5 c4 e6 Nc3 c5 cxd5 cxd4 {The gambit.} Qxd4 Nc6 {Win time.} Qd1 exd5 Qxd5 Bd6 {Offer nothing: develop.} Qd1 Nf6 {Get everything out.} e3 O-O Nf3 Qe7 {Clear the way for the rook.} Be2 Rd8', 'Play Bg4 or Bf5 and Ne4. White has a pawn, you have all the play.'],
      ['The check on a4', 'd4 d5 c4 e6 Nc3 c5 cxd5 cxd4 Qa4+ Bd7 {Block and win time later.} Qxd4 exd5 Qxd5 Nf6 {Chase her.} Qb3 Nc6 Nf3 Bc5 {Look at f2.} e3 O-O Be2 Qe7', 'Play Be6 and Rad8. White’s queen has moved four times already.'],
    ],
    defend: [
      ['Take and get home', 'd4 d5 c4 e6 Nc3 c5 cxd5 cxd4 Qa4+ {Check first, so Black’s bishop blocks the d-file.} Bd7 Qxd4 exd5 Qxd5 {A pawn is a pawn.} Nf6 Qb3 {Step back. She helps the defence here.} Nc6 Nf3 {Develop.} Bc5 e3 {Shut out the bishop.} O-O Be2', 'Castle at once. When you have survived the next moves, the extra pawn counts.'],
    ] },
  // ---------------------------------------------------------------- after d4 Nf6
  { id: 'oldindian', name: 'Old Indian Defence', side: 'b', section: 'bd4', level: 1, key: 'd4 Nf6 c4 d6 Nc3 e5',
    about: 'The older brother of the King’s Indian. You put the pawn on e5 at once and the bishop goes to e7. It is a little cramped, but very hard to break.',
    ideas: ['Hold e5 with the knight on d7.', 'Bishop to e7, castle, pawn to c6.', 'If White trades queens, you are fine.'],
    learn: [
      ['The solid setup', 'd4 Nf6 c4 d6 Nc3 e5 {Take your share. If White trades twice on e5 and d8, your king is quite safe in the middle.} Nf3 Nbd7 {Support e5.} e4 Be7 Be2 O-O {King first.} O-O c6 {Keep the knight off d5 and give the queen a square.} Be3 a6 {Prepare b5.} h3 b5', 'Play Bb7 and exd4 at the right moment. You have a small but tough position.'],
      ['White trades queens', 'd4 Nf6 c4 d6 Nc3 e5 dxe5 dxe5 Qxd8+ Kxd8 {You cannot castle, but nobody is left to attack you.} Nf3 Nc6 {Guard e5 and look at d4 and b4.} b3 Be6 {Develop.} Bb2 h6 {Keep white pieces off g5.}', 'Play Nd7, f6 and Bc5. The king is useful in the middle in the endgame. You are at least equal.'],
      ['White closes with d5', 'd4 Nf6 c4 d6 Nc3 e5 d5 a5 {Secure the square c5: White can no longer play b4 easily.} e4 Na6 {On the way there.} Nf3 Be7 Be2 O-O O-O Nc5 {The knight attacks e4 and is hard to chase.}', 'Play Bg4 or Ne8 and f5. You have a clear plan and a great knight.'],
    ],
    defend: [
      ['Use your space', 'd4 Nf6 c4 {Take the centre.} d6 Nc3 e5 Nf3 {Keep the tension. The trade of queens gives you nothing.} Nbd7 e4 {The full centre.} Be7 Be2 O-O O-O c6 Qc2 {Guard e4 and connect the rooks.} a6 Rd1 {Look at the queen on d8.}', 'Play Be3, b3 and Rac1. Keep the tension: Black is the one who suffers from it.'],
    ] },
  { id: 'blackknightstango', name: 'Black Knights’ Tango', side: 'b', section: 'bd4', level: 2, key: 'd4 Nf6 c4 Nc6',
    about: 'Also called the Mexican Defence. Both knights come out and dance around the centre. White has to know what to do, and you can still turn into other openings.',
    ideas: ['Play e5 if White lets you.', 'Meet d5 with Ne5 and attack c4.', 'With e6 you can reach Nimzo-Indian positions.'],
    learn: [
      ['White chases with d5', 'd4 Nf6 c4 Nc6 {The tango begins.} d5 Ne5 {Attack c4.} e4 e6 {Undermine the big centre.} f4 Ng6 {The knight stands well here and looks at f4.} Bd3 exd5 {Open lines.} cxd5 Bc5 {A fine diagonal: White cannot castle for a while.} Nc3 d6', 'Castle, play Re8 and c6. White’s centre is large and hard to hold together.'],
      ['White develops', 'd4 Nf6 c4 Nc6 Nf3 e6 {Now you have a Nimzo-Indian or Queen’s Gambit in mind.} Nc3 Bb4 {Pin the knight.} Bd2 O-O e3 d6 {Prepare e5.} Be2 e5', 'You got the push you wanted. Play Re8 and Bg4.'],
      ['White stops Bb4', 'd4 Nf6 c4 Nc6 Nf3 e6 a3 d5 {Change plans: a Queen’s Gambit.} Nc3 Be7 e3 O-O Be2 dxc4 {Take when the bishop has moved.} Bxc4 a6 O-O b5', 'Play Bb7 and Na5. Your queenside pawns gain space.'],
    ],
    defend: [
      ['Calm development', 'd4 Nf6 c4 Nc6 Nf3 {Stop e5. That is the move Black wants.} e6 a3 {Keep the bishop off b4.} d6 Nc3 {Prepare e4.} g6 e4 {You have the centre.} Bg7 Be2 O-O O-O Re8 Be3', 'Play d5 when Black pushes e5. You have more space on every part of the board.'],
    ] },
  { id: 'blumenfeld', name: 'Blumenfeld Countergambit', side: 'b', section: 'bd4', level: 3, gambit: true, key: 'd4 Nf6 c4 e6 Nf3 c5 d5 b5',
    about: 'A Benko Gambit with the pawn on e6. You offer the b-pawn to get a broad centre with pawns on d5, e6 and c5. Tarrasch and Alekhine once made it famous.',
    ideas: ['Give the b-pawn for the centre.', 'Pawns on d5 and e5 will roll.', 'Bishops to b7 and d6 look at White’s king.'],
    learn: [
      ['White takes everything', 'd4 Nf6 c4 e6 Nf3 c5 d5 b5 {Offer a wing pawn for the centre.} dxe6 fxe6 cxb5 d5 {There it is: a wall of centre pawns.} e3 Bd6 {Look at h2.} Nc3 O-O Be2 Bb7 {Both bishops look at White’s king.} O-O Nbd7 b3 Qe7', 'Push e5 and e4. Your centre and bishops are worth the pawn.'],
      ['White pins with Bg5', 'd4 Nf6 c4 e6 Nf3 c5 d5 b5 Bg5 exd5 {Do not lose time.} cxd5 h6 {Ask the bishop.} Bxf6 Qxf6 {You have two bishops and level pawns.} Qc2 c4 {Gain space and give your bishop the square c5.}', 'Play Bb4+ or Bc5 and castle. Your two bishops like this open position.'],
    ],
    defend: [
      ['Decline with Bg5', 'd4 Nf6 c4 e6 Nf3 c5 d5 b5 Bg5 {Pin the knight instead of grabbing pawns.} exd5 cxd5 {You keep a strong pawn on d5.} d6 e4 {Support it.} a6 a4 {Attack the queenside pawns at once.} b4 Nbd2 {Head for c4, a perfect square.}', 'Play Bd3 and Nc4. The holes in Black’s queenside are yours.'],
    ] },
  { id: 'czechbenoni', name: 'Czech Benoni', side: 'b', section: 'bd4', level: 2, key: 'd4 Nf6 c4 c5 d5 e5',
    about: 'You close the centre completely. White has more space, but nothing is open, so there is time to regroup. It asks for patience and gives you a fortress.',
    ideas: ['Close the centre with d6 and e5.', 'Trade the dark bishops if you can.', 'Break with f5 or b5.'],
    learn: [
      ['The fortress', 'd4 Nf6 c4 c5 d5 e5 {Shut the door.} Nc3 d6 e4 Be7 {Prepare Bg5 to trade your bad bishop.} Nf3 O-O Be2 Ne8 {Free the f-pawn and the bishop’s road.} O-O g6 Bh6 Ng7 {The knight supports f5.}', 'Play Nd7 and f5. If White takes, take back with the g-pawn.'],
      ['White plays h3 and g4', 'd4 Nf6 c4 c5 d5 e5 Nc3 d6 e4 Be7 h3 O-O Nf3 Na6 {The knight goes to c7 and supports b5.} g4 Nc7 Be3 a6 a4 b6 {Prepare b5 with a rook on b8.}', 'Play Rb8 and Bd7. White’s kingside pawns leave the king without a home.'],
    ],
    defend: [
      ['Use your space', 'd4 Nf6 c4 c5 d5 {Gain space.} e5 Nc3 {Develop.} d6 e4 {Close it for good.} Be7 h3 {Take g4 away from every black piece and keep g4 in reserve.} O-O Nf3 {Stop Bg5.} Ne8 Bd3 {Watch f5.} g6 Bh6 Ng7 g4', 'You stopped f5. Play Qd2 and castle long, then attack on the kingside.'],
    ] },
  { id: 'fajarowicz', name: 'Fajarowicz Gambit', side: 'b', section: 'crowd', level: 3, risky: true, gambit: true, key: 'd4 Nf6 c4 e5 dxe5 Ne4',
    about: 'The wild brother of the Budapest Gambit. Instead of winning the pawn back you jump into the middle and set traps. Good in fast games, doubtful against a prepared player.',
    ideas: ['Check on b4 as soon as possible.', 'Attack f2 with queen and knight.', 'Develop quickly with d6 and Bf5.'],
    learn: [
      ['White develops', 'd4 Nf6 c4 e5 dxe5 Ne4 {Into the middle.} Nf3 Bb4+ {Check at once.} Nbd2 Nc6 {Attack e5.} a3 Nxd2 {Trade.} Bxd2 Bxd2+ Qxd2 Qe7 {Attack e5 again.} Qf4 O-O', 'Play Re8 and win the pawn back. Then you are equal.'],
      ['White plays a3', 'd4 Nf6 c4 e5 dxe5 Ne4 a3 {The best move: no check on b4.} d6 {Give a second pawn for open lines.} exd6 Bxd6 Nf3 {A natural move that loses the queen.} Nxf2 {Pull the king away from her.} Kxf2 Bg3+ {Check, and your queen looks down the open file.} hxg3 Qxd1 {Beautiful.}', 'You have a queen for three pieces’ worth of trouble. If White plays Qc2 instead of Nf3, you are just two pawns down, so be ready for that.'],
    ],
    defend: [
      ['Stop the check', 'd4 Nf6 c4 e5 dxe5 {Take it.} Ne4 a3 {The key move. Without the check on b4 Black has little.} d6 Qc2 {Attack the knight.} Nc5 exd6 {Take a second pawn.} Bxd6 b4 {Chase the knight again.} Ne6 Bb2 {A beautiful diagonal.}', 'Play e3 and Nf3 and castle. You are a pawn up with good pieces.'],
    ] },
  { id: 'neogrunfeld', name: 'Neo-Grünfeld Defence', side: 'b', section: 'bd4', level: 2, key: 'd4 Nf6 c4 g6 g3 d5',
    about: 'White fianchettoes, and you play the Grünfeld idea anyway. Your knight goes to b6 or c7 and your bishop presses on d4.',
    ideas: ['Take on d5 with the knight.', 'Press on d4 with Bg7 and Nc6.', 'Break the centre with e5 or c5.'],
    learn: [
      ['White trades', 'd4 Nf6 c4 g6 g3 d5 {The Grünfeld blow.} cxd5 Nxd5 Bg2 Bg7 {Look at d4.} Nf3 Nb6 {Step out of the way of e4 and guard d5 squares.} O-O Nc6 {Attack d4.} e3 O-O {Castle. White’s bishop on c1 is shut in.} Nc3 e5 {Open the centre while White is slow.}', 'If White takes or pushes, your pieces come alive. Play Bf5 or Bg4.'],
      ['White takes the centre', 'd4 Nf6 c4 g6 g3 d5 cxd5 Nxd5 Bg2 Bg7 e4 Nb6 Ne2 c5 {Attack it at once.} d5 O-O O-O e6 {Attack the far pawn too.} Nbc3 exd5 exd5 Na6', 'Play Nc4 and Bf5. The pawn on d5 is strong but needs help all the time.'],
    ],
    defend: [
      ['Big centre', 'd4 Nf6 c4 g6 g3 d5 cxd5 {Trade and build.} Nxd5 Bg2 {Develop.} Bg7 e4 {Gain time against the knight.} Nb6 Ne2 {Keep the f-pawn free and support d4.} c5 d5 {A strong passed pawn in the making.} O-O O-O e6 Nec3 {Support d5.} exd5 exd5', 'Play a4-a5 to chase the knight. Your passed pawn ties Black down.'],
    ] },
  { id: 'marienbad', name: 'Marienbad System', side: 'b', section: 'bd4', level: 1, key: 'd4 Nf6 Nf3 b6 g3 Bb7 Bg2 c5',
    about: 'A calm system from a tournament of 1925. Your bishop meets White’s on the long diagonal, and c5 attacks the centre from the side.',
    ideas: ['Bishop to b7 against the bishop on g2.', 'Push c5 before e6.', 'Trade bishops when it helps you.'],
    learn: [
      ['White plays c4', 'd4 Nf6 Nf3 b6 {The bishop goes to b7.} g3 Bb7 Bg2 c5 {Attack the centre.} c4 cxd4 Qxd4 Nc6 {Win time against the queen.} Qd1 e6 {Open the way for the bishop.} O-O Be7 Nc3 O-O', 'Play d6 and Rc8, or d5. It is a hedgehog where nothing is weak.'],
      ['White castles', 'd4 Nf6 Nf3 b6 g3 Bb7 Bg2 c5 O-O cxd4 {Trade a side pawn for a centre pawn.} Nxd4 Bxg2 {Trade the bishop that guards the king.} Kxg2 d5 {Take your share of the centre.} c4 e6 Qa4+ Qd7', 'Trade queens or castle. You are fully equal.'],
    ],
    defend: [
      ['Take space', 'd4 Nf6 Nf3 {Develop.} b6 g3 {Meet the bishop with a bishop.} Bb7 Bg2 c5 c4 {Hold d5.} cxd4 Qxd4 {The queen stands well enough.} Nc6 Qd1 {Step home. She has done her work.} e6 O-O Be7 Nc3 {Aim at d5 and e4.} O-O e4 {Now you have the whole centre.}', 'Play b3 and Bb2. You have the space, and the pawn on d7 is a target.'],
    ] },
  // ---------------------------------------------------------------- other answers to d4
  { id: 'stonewalldutch', name: 'Dutch, Stonewall', side: 'b', section: 'bd4', level: 1, key: 'd4 f5 c4 Nf6 g3 e6 Bg2 d5',
    about: 'Pawns on f5, e6, d5 and c6 make a wall. You own the square e4 and attack on the kingside. The plans are clear, so it is a good choice if you do not like theory.',
    ideas: ['Knight to e4, backed by two pawns.', 'Bishop to d6, looking at h2.', 'The bishop on c8 is your problem: bring it to b7, a6 or h5.'],
    learn: [
      ['White castles', 'd4 f5 {Control e4 from the start.} c4 Nf6 g3 e6 Bg2 d5 {The wall is up.} Nf3 c6 {The last stone.} O-O Bd6 {Look at h2.} b3 Qe7 {Stop Ba3, which would trade your best bishop.} Bb2 O-O Ne5 b6 {Find a road for the other bishop.} Nd2 Bb7', 'Play Nbd7 and c5, or Ne4 and Rf6-h6 for an attack.'],
      ['The knight goes to h3', 'd4 f5 c4 Nf6 g3 e6 Bg2 d5 Nh3 {White wants to trade bishops with Bf4 and use d3 and f3 for the knights.} c6 O-O Bd6 Bf4 Be7 {Keep the bishop. White’s one is in the way of the knight now.} Nd2 O-O Qc2 Bd7', 'Play Be8 and Bh5. The bishop finds a new life there.'],
    ],
    defend: [
      ['Trade the dark bishops', 'd4 f5 c4 Nf6 g3 {The bishop goes to g2.} e6 Bg2 d5 Nf3 {Develop.} c6 O-O Bd6 b3 {Prepare Ba3. Without the dark bishops, the wall has holes.} Qe7 Ne5 {Take the strong square.} O-O Bb2 Bd7 Nd2 {The other knight goes to f3 and guards e5.}', 'Play Ndf3, e3 and Nd3. You control e5, and Black’s light bishop stays bad.'],
    ] },
  { id: 'classicaldutch', name: 'Dutch, Classical', side: 'b', section: 'bd4', level: 2, key: 'd4 f5 c4 Nf6 g3 e6 Bg2 Be7',
    about: 'You keep the d-pawn at d6 and aim for the push e5. The queen often swings over e8 to h5. More flexible than the Stonewall, and with real attacking chances.',
    ideas: ['Play d6 and prepare e5.', 'Queen to e8 and h5 or g6.', 'Knight to e4 when White is slow.'],
    learn: [
      ['The main setup', 'd4 f5 c4 Nf6 g3 e6 Bg2 Be7 {Get ready to castle.} Nf3 O-O O-O d6 {Prepare e5.} Nc3 a5 {Keep b4 under control and give the knight a6 a purpose.} b3 Ne4 {Trade a knight. It makes room.} Bb2 Bf6 {Look down the long diagonal and support e5.}', 'Play Nc6 or Nd7 and push e5. Then your f-pawn becomes an attacker.'],
      ['White pushes e4', 'd4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6 Nc3 a5 Re1 Ne4 {Stop e4.} Qc2 Nxc3 {Trade before you lose the square.} Qxc3 Bf6 e4 e5 {Answer in the centre.}', 'Trade pawns and develop with Nc6. The position opens, and you are in time.'],
    ],
    defend: [
      ['Prepare e4', 'd4 f5 c4 Nf6 g3 {Look at e4 from far away.} e6 Bg2 Be7 Nf3 {Develop.} O-O O-O d6 Nc3 {Aim at e4.} Ne4 Qc2 {Challenge the knight.} Nxc3 Qxc3 {You still have more space.} Bf6 b4 {Gain more on the queenside first.}', 'Play Bb2 and Rfe1, and push e4 when it wins time. The pawn on e6 is weak.'],
    ] },
  { id: 'englishdefence', name: 'English Defence', side: 'b', section: 'bd4', level: 3, key: 'd4 e6 c4 b6',
    about: 'You let White take the whole centre and attack it from the side with Bb7, Bb4 and f5. English players around Tony Miles made it famous. Sharp and full of life.',
    ideas: ['Bishop to b7 hits e4.', 'Bishop to b4 and pawn to f5 add pressure.', 'Attack quickly: White’s centre must not settle.'],
    learn: [
      ['White takes the full centre', 'd4 e6 c4 b6 {Come and take the centre.} e4 Bb7 {Attack it at once.} Bd3 Nc6 {Look at d4, and at the bishop by way of b4.} Ne2 Nb4 {Trade White’s good bishop.} Nbc3 Nxd3+ Qxd3 d6 {Solid.} O-O Nf6', 'Play Qd7 and castle long, or g6 and Bg7. You have the two bishops.'],
      ['White develops the knight', 'd4 e6 c4 b6 Nc3 Bb7 e4 Bb4 {Pin the knight that guards e4.} Bd3 f5 {Strike!} Qh5+ g6 Qe2 Nf6 {Everything attacks e4.} f3 Nc6 e5 Nxd4 {A shot. The knight takes the pawn and hits the queen.}', 'If White saves the queen, move the other knight to h5. White’s centre is falling apart.'],
      ['Quiet with Nf3', 'd4 e6 c4 b6 Nc3 Bb7 Nf3 Bb4 {Pin first.} e3 f5 {Control e4.} Bd3 Nf6 O-O Bxc3 {Trade and leave White with doubled pawns.} bxc3 O-O', 'It is a Nimzo-Indian and a Dutch in one. Put a knight on e4.'],
    ],
    defend: [
      ['Take the centre, then guard it', 'd4 e6 c4 b6 e4 {Take what is offered.} Bb7 Bd3 {Guard e4.} Bb4+ Kf1 {Keep all pieces. The king is fine here, and the bishop on b4 will have to go back.} Nf6 Qe2 {Guard e4 again.} O-O e5 {Chase the knight.} Ne8 h4 {Attack: Bxh7+ is in the air.}', 'Play Nf3 and Ng5. Your space gives you a dangerous attack.'],
    ] },
  { id: 'kangaroo', name: 'Kangaroo Defence', side: 'b', section: 'bd4', level: 1, key: 'd4 e6 c4 Bb4+',
    about: 'A check on move two, also named after Paul Keres. You trade a bishop or make White block, and you can still choose between Dutch, Nimzo-Indian and Queen’s Gambit.',
    ideas: ['Check early and trade the dark bishops.', 'Put your pawns on dark squares after that.', 'Stay flexible with the f- and d-pawns.'],
    learn: [
      ['White blocks with the bishop', 'd4 e6 c4 Bb4+ {Hello!} Bd2 Bxd2+ {A simple trade. Less space matters less with fewer pieces.} Qxd2 Nf6 {Look at e4.} Nc3 d5 {Take your part of the centre.} e3 O-O Nf3 b6 {The bishop goes to b7.} cxd5 exd5', 'Play Bb7, Nbd7 and c5. You have an easy Queen’s Gambit.'],
      ['White blocks with the knight', 'd4 e6 c4 Bb4+ Nc3 {Now it can become a Nimzo-Indian.} c5 {Attack the pinned knight’s pawn.} d5 Bxc3+ {Trade and double the pawns.} bxc3 Qa5 {Attack c3 at once.} Bd2 Nf6 f3 d6', 'Play e5 or b5. White’s doubled pawns on the c-file cannot move.'],
    ],
    defend: [
      ['Block with the knight', 'd4 e6 c4 Bb4+ Nd2 {No doubled pawns today.} Nf6 a3 {Ask the bishop.} Bxd2+ Bxd2 {You have two bishops.} d6 e3 {Solid.} O-O Bd3 b6 Nf3 {Develop and get ready to castle.}', 'Castle and play b4 and Rc1. Open the game slowly: your bishops like it.'],
    ] },
  { id: 'mikenas', name: 'Mikenas Defence', side: 'b', section: 'bd4', level: 2, risky: true, key: 'd4 Nc6',
    about: 'The queen’s knight comes out against d4 and prepares e5. Vladas Mikenas from Lithuania played it for years. White gains space if he knows how, but you get your own kind of game.',
    ideas: ['Push e5 as soon as possible.', 'If the knight is chased, put it on e7 or e5.', 'Attack the big centre with f5 or c6.'],
    learn: [
      ['White plays c4', 'd4 Nc6 {Prepare e5.} c4 e5 {Do it.} d5 Bb4+ {Check first, before the knight moves.} Nd2 Nce7 {Now step back. The bishop is out already.} a3 Bxd2+ Bxd2 d6 e4 f5 {Attack the centre.}', 'Play Nf6 and castle. White has two bishops, you have a target on e4.'],
      ['White plays d5 at once', 'd4 Nc6 d5 Ne5 {Into the centre.} e4 e6 {Undermine the pawn.} Nc3 exd5 Qxd5 d6 {Support the knight.} Be3 c6 {Chase the queen.} Qd2 Nf6', 'Play Be7 and castle. You are a little cramped but active.'],
      ['White plays Nf3', 'd4 Nc6 Nf3 d5 {Now a Chigorin.} c4 Bg4 {Pin the knight that guards d4.} cxd5 Bxf3 gxf3 Qxd5 e3 e5 {Open the centre.} Nc3 Bb4', 'See the Chigorin Defence for the plans.'],
    ],
    defend: [
      ['Gain space', 'd4 Nc6 d5 {Chase the knight.} Ne5 e4 {Take the whole centre.} e6 f4 {Chase it again. Every push wins time.} Ng6 dxe6 {Open the position while you are ahead.} fxe6 Nf3 {Develop.} Bc5 Nc3', 'Play Bd3 and f5. The black king will feel the open files.'],
    ] },
  { id: 'englishrat', name: 'Rat Defence', side: 'b', section: 'bd4', level: 2, key: 'd4 d6 c4 e5',
    about: 'You answer d4 with d6 and hit back with e5. If White trades queens early, you are happy. Many players have no idea what to do on move three.',
    ideas: ['Push e5 at once.', 'Welcome the trade of queens.', 'If White closes with d5, attack with f5.'],
    learn: [
      ['White trades queens', 'd4 d6 {Prepare e5.} c4 e5 {Challenge the centre.} dxe5 dxe5 Qxd8+ Kxd8 {Your king is safe without queens, and White’s c-pawn has left a hole on d4.} Nc3 c6 {Guard d5 and make a home on c7.} Nf3 f6 {Hold e5.} b3 Be6 Bb2 Nd7', 'Play Kc7 and Bc5. The square d4 is yours, so you are at least equal.'],
      ['White closes', 'd4 d6 c4 e5 d5 f5 {Attack at once. The bishop on c8 has an open road.} Nc3 Nf6 {Look at e4.} Nf3 Be7 g3 O-O Bg2 a5 {Stop b4.}', 'Play Na6-c5 and Qe8. You have a good Dutch Defence.'],
      ['White holds with e3', 'd4 d6 c4 e5 Nf3 e4 {Gain space and chase the knight.} Ng5 f5 {Hold the pawn.} Nc3 Nf6 h4 g6 e3 Bg7', 'Play c6 and castle. The knight on g5 is far from home.'],
    ],
    defend: [
      ['Keep the tension', 'd4 d6 c4 {Take the centre.} e5 Nc3 {Do not trade queens: that is what Black wants.} exd4 Qxd4 {Your queen stands well, and the hole on d5 is yours.} Nc6 Qd2 {Step back out of reach.} Nf6 b3 {The bishop goes to b2 and controls the long diagonal.} g6 Bb2 Bg7 g3', 'Play Bg2 and Nf3 and castle. You have more space.'],
    ] },
  { id: 'wade', name: 'Wade Defence', side: 'b', section: 'bd4', level: 2, key: 'd4 d6 Nf3 Bg4',
    about: 'You pin the knight on move two, before White has built anything. If you trade it, White gets two bishops and you get a solid position with few worries.',
    ideas: ['Pin and trade on f3.', 'Hold the dark squares with d6 and e5.', 'Develop simply: Nf6, e6, Be7.'],
    learn: [
      ['White takes the centre', 'd4 d6 Nf3 Bg4 {Get the bishop out before you close the door.} e4 Nf6 {Attack e4.} Nc3 e6 {Solid.} h3 Bh5 Be2 Be7 {Get ready to castle.} O-O O-O Be3 d5 {Now challenge the centre.} e5 Nfd7', 'You have a French Defence with the bishop outside. Play c5 next.'],
      ['White plays c4', 'd4 d6 Nf3 Bg4 c4 Nd7 {Prepare e5.} Nc3 e5 {Attack d4. The knight that guards it is pinned.} e3 Ngf6 Be2 Be7 O-O O-O', 'Play c6 and Re8. You have a comfortable Old Indian, because your bishop is out.'],
    ],
    defend: [
      ['Centre and bishops', 'd4 d6 Nf3 Bg4 e4 {Take the centre at once.} Nf6 Nc3 {Guard e4.} e6 h3 {Ask the bishop.} Bh5 Qe2 {Clear the way to castle long and prepare g4.} c6 g4 {Chase it.} Bg6 h4 {And threaten to trap it.}', 'Black must answer h5 or h6. You have space and an attack.'],
    ] },
  { id: 'oldbenoni', name: 'Old Benoni', side: 'b', section: 'bd4', level: 2, key: 'd4 c5',
    about: 'You attack d4 on move one. If White pushes on, you get a Benoni where White’s c-pawn has not moved yet. If White takes, you win the pawn back easily.',
    ideas: ['Challenge d4 at once.', 'Fianchetto with g6 and Bg7.', 'Break with e6 or b5 against the pawn on d5.'],
    learn: [
      ['White pushes d5', 'd4 c5 {Attack the centre from the side.} d5 g6 {The bishop will have a wide open diagonal.} e4 Bg7 Nf3 d6 {Hold e5.} Nc3 Nf6 Be2 O-O O-O Na6 {The knight goes to c7 and supports b5.}', 'Play Nc7, a6 and b5. The bishop on g7 helps on the queenside.'],
      ['White takes', 'd4 c5 dxc5 e6 {Open the bishop’s way. The pawn on c5 cannot be held.} Nc3 Bxc5 {You have it back.} Ne4 Be7 {Keep the bishop.} Nf3 d5 {Take the centre with tempo.} Ng3 Nf6', 'Castle. You have a centre pawn more than White.'],
      ['White holds with e3', 'd4 c5 e3 cxd4 {Trade a side pawn for a centre pawn.} exd4 d5 Nf3 Nc6 Bd3 Bg4 {Pin the knight.} c3 e6 O-O Bd6', 'It is an Exchange Caro-Kann with colours changed. Play Nge7 and Qc7.'],
    ],
    defend: [
      ['Gain space', 'd4 c5 d5 {Go forward. The pawn takes c6 and e6 from Black.} g6 Nc3 {Leave the c-pawn at home: the knight can use c4 later.} Bg7 e4 {The full centre.} d6 Nf3 Nf6 Be2 {Develop calmly.} O-O O-O Na6 Nd2 {On the way to c4.}', 'Play Nc4 and a4. That knight stops all of Black’s plans.'],
    ] },
];
