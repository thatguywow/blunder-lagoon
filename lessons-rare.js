// Offbeat openings, in the format explained in lessons.js: odd first moves for both sides. Most give
// something away, and their text says so.
export const RARE = [
  // ---------------------------------------------------------------- White
  { id: 'vangeet', name: 'Van Geet Opening', side: 'w', section: 'rare', level: 2, key: 'Nc3',
    about: 'Also called the Dunst. The knight comes out first and looks at d5 and e4. It is quite sound, and you reach positions your opponent has never seen.',
    ideas: ['Follow with e4 or d4, depending on Black.', 'Meet d5 with e4.', 'Be ready to move into normal openings with a small surprise.'],
    learn: [
      ['Black takes on e4', 'Nc3 {Look at d5 and e4.} d5 e4 {Attack the pawn at once.} dxe4 Nxe4 {The knight stands in the middle.} Nf6 Nxf6+ {Trade and spoil the pawns.} exf6 d4 {Take the centre.} Bd6 Bd3 {Aim at h7.} O-O Ne2', 'Castle. You have three pawns against two on the queenside, which counts in the endgame.'],
      ['Black pushes d4', 'Nc3 d5 e4 d4 {Black gains space.} Nce2 {The knight goes over to the kingside.} e5 Ng3 {From here it looks at f5 and h5.} Nf6 Nf3 {Attack e5.} Bd6 Bc4 O-O d3', 'You play a King’s Indian with an extra move. Castle and attack on the kingside with Nh4 and f4.'],
      ['Black plays e5', 'Nc3 e5 Nf3 {Attack the pawn.} Nc6 d4 {Open the centre.} exd4 Nxd4 {You have more space.} Nf6 Nxc6 {Trade before e4 comes under fire.} bxc6 e4 {The full centre.}', 'You are in a Scotch Four Knights. Play Bd3 and castle.'],
      ['Black plays c5', 'Nc3 c5 e4 {Now it is a Closed Sicilian.} Nc6 g3 {The bishop goes to g2.} g6 Bg2 Bg7 d3 d6 f4', 'See the Closed Sicilian: play Nf3, castle and push on the kingside.'],
    ],
    defend: [
      ['Gain space', 'Nc3 d5 {Take the centre.} e4 d4 {Win time against the knight.} Nce2 e5 {A big centre.} Ng3 Be6 {Develop and look at the queenside.} Nf3 f6 {Guard e5 firmly.}', 'Play c5 and Nc6. You have more space and a clear plan on the queenside.'],
    ] },
  { id: 'hungarian', name: 'Hungarian Opening', side: 'w', section: 'rare', level: 1, key: 'g3 d5 Bg2',
    about: 'The bishop goes to g2 before anything else. You can still choose any centre you like, and most games end up in good, known setups.',
    ideas: ['Bishop to g2, knight to f3, castle.', 'Let Black take the centre, then hit it with c4 or e4.', 'Your bishop on g2 is your best piece.'],
    learn: [
      ['Black builds a centre', 'g3 {Make room for the bishop.} d5 Bg2 {It looks down the long diagonal at d5.} e5 d3 {Stop e4.} Nf6 Nf3 {Attack e5.} Nc6 O-O {King first.} Be7 c4 {Hit the centre from the side.} d4 b4 {Take space where your bishop looks.}', 'You play a King’s Indian or Benoni with an extra move. Push the queenside pawns.'],
      ['Black is modest', 'g3 d5 Bg2 Nf6 Nf3 {Develop.} g6 c4 {Attack d5.} c6 cxd5 {Trade and open the c-file.} cxd5 d4 {Fix the pawn on d5.} Bg7 O-O', 'Play Nc3 and Ne5 and use the c-file. The position is even and easy.'],
    ],
    defend: [
      ['Take the whole centre', 'g3 d5 {White gave it to you.} Bg2 e5 {Take all of it.} d3 Nf6 Nf3 Nc6 {Guard e5 and develop.} O-O Be7 Nbd2 O-O e4 dxe4 {Trade, so White’s centre does not grow.} dxe4 a5 {Stop b4.}', 'You are equal with easy development. Play Bc5 and h6.'],
    ] },
  { id: 'vantkruijs', name: 'Van ’t Kruijs Opening', side: 'w', section: 'rare', level: 1, key: 'e3',
    about: 'One small step with the e-pawn. It looks timid, but it hides good setups: you can play a French, a Dutch or a queen’s pawn opening with an extra move.',
    ideas: ['Decide after Black has shown the plan.', 'd4 or c4 will follow.', 'Your bishop on c1 needs care, because e3 shuts it in.'],
    learn: [
      ['Black plays e5', 'e3 {Small, but it opens two diagonals.} e5 d4 {Challenge it.} exd4 exd4 {Now both bishops are free.} d5 Nf3 Nf6 Bd3 {Look at h7.} Bd6 O-O O-O Bg5 {Pin the knight first.}', 'It is a French Exchange, and it is your turn in a level position. Play Nbd2 and c3.'],
      ['Black plays d5', 'e3 d5 d4 {Take your part of the centre.} Nf6 Nf3 {Develop and keep an eye on e5.} e6 Bd3 {Look at h7.} c5 b3 {The other bishop goes to b2.} Nc6 O-O Bd6 Bb2 O-O a3 {Keep the knight off b4.}', 'You are in a Colle-Zukertort System. Put a knight on e5 and push f4.'],
    ],
    defend: [
      ['Take the centre', 'e3 e5 {White is modest, so take space.} d4 exd4 {Trade and open your lines too.} exd4 d5 Nf3 Nf6 Bd3 Bd6 {Copy the good moves.} O-O O-O Bg5 Bg4', 'You are equal. Play Nbd7 and c6.'],
      ['The bouncing bishop', 'e3 e5 Bc4 d5 {Win time against the bishop.} Bb3 {It has to move again.} Nf6 {Develop. You have the whole centre.} d4 e4 {Gain more space.} Ne2 Bd6', 'Castle and play c6. White’s bishop on b3 looks at a wall.'],
    ] },
  { id: 'mieses', name: 'Mieses Opening', side: 'w', section: 'rare', level: 1, key: 'd3',
    about: 'A quiet pawn move that lets Black begin. You then play a black opening with an extra move, which is a clever way to get a position you know.',
    ideas: ['Set up a King’s Indian or a Pirc with an extra move.', 'Bishop to g2 and castle.', 'Hit the centre with c4 or e4.'],
    learn: [
      ['Black plays e5', 'd3 {Open the way for the bishop on c1.} e5 Nf3 {Attack the pawn.} Nc6 g3 {The bishop belongs on g2.} d5 Bg2 {Behind the knight for now. The diagonal opens later.} Nf6 O-O Be7 c4 {Attack the centre from the side.} d4 b4', 'If Black takes on b4, Nxe5 follows. Push the queenside pawns.'],
      ['Black plays d5', 'd3 d5 Nf3 {Stop e5 for now.} Nf6 g3 g6 Bg2 Bg7 O-O O-O Nbd2 {Prepare e4.} c5 e4 {Your share of the centre.}', 'You have a King’s Indian Attack. Play Re1 and e5, then attack on the kingside.'],
    ],
    defend: [
      ['Build a centre', 'd3 e5 {Take the space White leaves you.} Nf3 Nc6 g3 d5 {Two pawns in the centre.} Bg2 Nf6 O-O Be7 Nbd2 O-O {Your king is safe.} e4 dxe4 {Trade and keep things simple.} dxe4 a5', 'You are equal. Bring the bishop to c5 and watch the pawn on e5.'],
    ] },
  { id: 'saragossa', name: 'Saragossa Opening', side: 'w', section: 'rare', level: 1, key: 'c3',
    about: 'The pawn on c3 prepares d4. Very often you get a Caro-Kann or a Slav with an extra move, so it is safer than it looks.',
    ideas: ['Follow with d4.', 'Trade in the centre and play on open lines.', 'Your queen’s knight needs another square, because c3 is taken.'],
    learn: [
      ['Black plays e5', 'c3 {Prepare d4.} e5 d4 {Challenge the pawn.} exd4 cxd4 {Now you have a pawn in the centre and the c-file.} d5 Nc3 {The square is free again.} Nf6 Nf3 {Develop.} Be7 Bf4 {Get the bishop out before e3.} O-O e3', 'It is a Caro-Kann Exchange with colours changed. Play Bd3 and castle.'],
      ['Black plays d5', 'c3 d5 d4 {The rest of the centre.} Nf6 Bf4 {Like a London System.} e6 e3 c5 Nd2 {Leave c3 to the pawn.} Nc6 Ngf3', 'Play Bd3 and castle. See the London System for the plans.'],
      ['Black plays c5', 'c3 c5 d4 {Trade the side pawn for a centre pawn.} cxd4 cxd4 d5 Nc3 {Develop.} Nc6 Bf4 Nf6 e3', 'You have an even, solid game. Fight for the c-file with your rooks.'],
    ],
    defend: [
      ['Fight for the centre', 'c3 e5 {Take space.} d4 exd4 {Trade, and White’s knight on b1 gets its square back, but you get easy development.} cxd4 d5 {Stop the centre.} Nc3 c6 {Guard d5.} Nf3 Bd6 {Take the diagonal White’s bishop wanted.} Bg5 Ne7', 'Castle and play Bf5. You are equal.'],
    ] },
  { id: 'anderssen', name: 'Anderssen’s Opening', side: 'w', section: 'rare', level: 1, key: 'a3',
    about: 'Adolf Anderssen played this against Paul Morphy. You hand the first move to Black and get a small, useful pawn step instead.',
    ideas: ['Play a black opening with an extra move.', 'The pawn on a3 keeps pieces off b4.', 'Expand with b4 when you can.'],
    learn: [
      ['A Sicilian with an extra move', 'a3 {Keep Black’s pieces off b4.} e5 c4 {Now it is a Sicilian with colours changed.} Nf6 Nc3 {Look at d5.} d5 cxd5 {Trade a side pawn for a centre pawn.} Nxd5 Qc2 {Look down the c-file and at e4.} Nc6 Nf3 {Attack e5.} Be7 e3', 'Your a-pawn move fits this setup well. Play b4 and Bb2.'],
      ['Black plays d5', 'a3 d5 d4 {Take the centre.} Nf6 Nf3 {Develop.} e6 c4 {A Queen’s Gambit where Bb4 is impossible.} Be7 Nc3 O-O Bg5', 'Play e3 and Rc1. The pawn on a3 prepares b4.'],
    ],
    defend: [
      ['Your own setup', 'a3 d5 {Take the centre.} d4 Nf6 {Develop and control e4.} Nf3 Bf5 {Get the bishop out first. White’s little pawn does nothing about it.} c4 e6 {Hold d5.} Nc3 Be7 {Get ready to castle.} Bg5 O-O', 'You have a Queen’s Gambit with an active bishop. Play Nbd7 and c6.'],
    ] },
  { id: 'clemenz', name: 'Clemenz Opening', side: 'w', section: 'rare', level: 1, key: 'h3',
    about: 'A tiny pawn step on the side. It wastes a little time, but h3 is useful in many openings, so you can turn it into something decent.',
    ideas: ['Choose an opening where h3 is a good move anyway.', 'With the London System, h3 gives your bishop a home on h2.', 'Do not follow with more pawn moves on the side.'],
    learn: [
      ['Black plays d5', 'h3 {Keep pieces off g4.} d5 d4 {Now the real opening begins.} Nf6 Bf4 {A London System. The bishop already has a home on h2.} c5 e3 {Hold d4.} Nc6 Nf3 e6 c3', 'See the London System. Your extra pawn move is useful there.'],
      ['Black plays e5', 'h3 e5 c4 {An English Opening.} Nf6 Nc3 {Look at d5.} Nc6 Nf3 {Attack e5.} d5 cxd5 Nxd5 e3 {You play a Sicilian with an extra move.} Be7 d4 {Open the centre while you can.}', 'Play Be2 and castle. The open centre suits your quick development.'],
    ],
    defend: [
      ['Take the centre', 'h3 d5 {White lost time, so take what is yours.} d4 c5 {Attack d4 at once.} e3 Nc6 {Press on d4.} Nf3 Nf6 c3 Bf5 {Your bishop gets out before you play e6.}', 'Play e6 and Bd6. You have a Queen’s Gambit with an extra move.'],
    ] },
  { id: 'ware', name: 'Ware Opening', side: 'w', section: 'rare', level: 2, key: 'a4',
    about: 'The rook’s pawn takes two steps. It wins a little space on the edge and nothing in the centre, so play the rest of the opening carefully.',
    ideas: ['Take the centre on the next move.', 'Use a4 to support a knight or bishop on b5.', 'Never lift the rook to a3 early: a bishop takes it.'],
    learn: [
      ['Back to normal', 'a4 {Space on the edge.} e5 e4 {Now play normal chess.} Nf6 Nc3 {Guard e4.} Bb4 Nd5 {Leave the pin with an attack.} Nxd5 exd5 O-O Nf3 {Attack e5.} d6 c3 {Chase the bishop.} Bc5 d4 {Take the centre with tempo.}', 'Play Be2 and castle. You have the centre and won time for it.'],
      ['Black plays d5', 'a4 d5 d4 {Hold the balance in the centre.} Nf6 Nf3 e6 Bf4 {Develop.} c5 e3 Nc6 c3', 'The London setup is safe here. The square b5 is a good spot for a bishop.'],
    ],
    defend: [
      ['Take the centre', 'a4 e5 {Take space where it matters.} e4 Nf6 {Attack e4.} Nc3 Bb4 {Attack the knight that guards e4. White cannot chase the bishop with a3 any more.} Nf3 O-O {Castle. White has not started yet.} Nxe5 Re8 {Win the pawn back.}', 'Play d6 and take on e4. You are ahead in development.'],
      ['The rook lift', 'a4 e5 Ra3 {White wants to bring the rook out over the third row.} Bxa3 {But a bishop is watching.} Nxa3 d5 {You are up a rook for a bishop and own the centre.}', 'Develop simply with Nf6 and castle.'],
    ] },
  { id: 'kadas', name: 'Kádas Opening', side: 'w', section: 'rare', level: 2, key: 'h4',
    about: 'The king’s rook pawn jumps forward on move one. It weakens your own king and gives Black the centre, but it can turn into an attack if Black castles short too early.',
    ideas: ['Play normal moves next: d4 and Bf4.', 'Castle long.', 'Use the h-pawn when Black’s king is on that side.'],
    learn: [
      ['Black plays d5', 'h4 {Bold. It looks at the kingside.} d5 d4 {Do not neglect the centre.} Nf6 Bf4 {Develop.} c5 e3 {Hold d4.} Nc6 Nf3 Bg4 c3', 'Play Nbd2 and Qb3. Keep the king flexible until you see where Black goes.'],
      ['Black plays e5', 'h4 e5 c4 {An English Opening, with the pawn already on h4.} Nf6 Nc3 {Look at d5.} Nc6 g3 {The bishop goes to g2 and joins the fight for d5.} Bc5 Bg2 O-O e3 {Take d4 away from Black.} d6 Nge2', 'Play a3 and b4 on the queenside. Your king can wait until you know where it is safe.'],
    ],
    defend: [
      ['Centre first', 'h4 d5 {White plays on the edge, so take the middle.} d4 c5 {Attack d4.} e3 Nc6 {Press on.} c3 Nf6 Nf3 Bg4 {White can no longer play h3 to chase the bishop with tempo and keep a safe king.}', 'Play e6 and castle long, or keep the king in the middle for a while. Do not hurry to castle short.'],
      ['The beginner’s trap', 'h4 d5 Rh3 {It looks natural, but the rook walks into a bishop.} Bxh3 {Thank you.} Nxh3 e5 {You are up a rook for a bishop, and the centre is yours.}', 'Develop with Nf6 and Nc6. Trade pieces when you can.'],
    ] },
  { id: 'barnes', name: 'Barnes Opening', side: 'w', section: 'rare', level: 3, risky: true, key: 'f3',
    about: 'One of the worst first moves there is: it takes f3 from the knight and opens a diagonal to your own king. It is here so that you know what it does, and because every beginner should know the mate it allows.',
    ideas: ['Never push the g-pawn two steps after f3.', 'Close the diagonal with e3 or go for a big centre with e4 and d4.', 'Bring the knight out over e2 or h3.'],
    learn: [
      ['Repair with e3', 'f3 {It weakens the king and blocks the knight’s best square.} e5 e3 {Cover the diagonal that runs to your king.} d5 d4 {Fight for the centre.} exd4 exd4 Bd6 Bd3 {Develop.} Ne7 Ne2 {The knight has to take this road.} O-O O-O', 'You survived the opening. Play Nbc3 and Bf4.'],
      ['Black plays d5', 'f3 d5 d4 {Prepare e4, so that f3 has a point.} Nf6 Nc3 {Support it.} e6 e4 {There it is. You have a French Defence with an odd pawn.} Be7 e5 Nfd7 f4 {The pawn goes on after all.}', 'Play Nf3 and Be3. You have space, and Black has lost no time, so be careful.'],
    ],
    defend: [
      ['Fool’s Mate', 'f3 e5 g4 {The one move White must never play.} Qh4# {Checkmate in two. No game can end faster.}', 'You will see this once in a while. Remember the diagonal from h4 to e1.'],
      ['Take the centre', 'f3 e5 e4 Bc5 {The diagonal to g1 is open, so White cannot castle.} Nc3 Nf6 Na4 {White wants to trade the bishop.} Be7 {Keep it. White’s knight stands on the edge now.} d4 exd4 e5 Nd5 Qxd4 Nb6', 'Castle and play d6 to break up the centre. White’s king has no safe place.'],
    ] },
  { id: 'sodium', name: 'Sodium Attack', side: 'w', section: 'rare', level: 2, risky: true, key: 'Na3',
    about: 'The knight goes to the edge on move one: Na is the symbol for sodium. It can be spoiled at once by a bishop on a3, but most people will just stare at it.',
    ideas: ['Bring the knight back over c4 or c2.', 'If Black takes on a3, you have two bishops.', 'Play d4 or e4 soon, or Black owns the board.'],
    learn: [
      ['Knight to c4', 'Na3 {To the edge, for a moment.} e5 Nc4 {Attack e5. That was the idea.} Nc6 e4 {Take your share of the centre.} Nf6 d3 {Guard e4.} d5 exd5 Nxd5 Nf3 {Attack e5 again.}', 'Play Be2 and castle. The knight on c4 is quite well placed.'],
      ['Black plays d5', 'Na3 d5 d4 {Take the centre.} Nf6 Bf4 {Now Nb5 is in the air: knight and bishop both look at c7.} c6 e3 Bf5 c3 {Give the knight a square on c2.} e6 Nf3', 'Play Be2, castle and bring the knight over c2 to e1 and d3.'],
    ],
    defend: [
      ['Take the centre', 'Na3 d5 {Simple and good.} d4 Nf6 Bf4 a6 {Keep the knight off b5.} e3 e6 Nf3 Bxa3 {Now you can spoil the pawns.} bxa3 c5 {Attack the centre while White’s queenside is broken.}', 'Castle and play Nc6. White’s pawns on the a-file will be weak for the whole game.'],
    ] },
  { id: 'amar', name: 'Amar Opening', side: 'w', section: 'rare', level: 3, risky: true, key: 'Nh3 d5 g3',
    about: 'Knight to the edge on move one. The knight looks at f4 and stays out of the f-pawn’s way. It is not good, but there is an idea behind it: f4 comes next.',
    ideas: ['Bishop to g2 and castle quickly.', 'Attack the centre with f4.', 'Watch the knight: a bishop on c8 looks at it.'],
    learn: [
      ['Slow and solid', 'Nh3 {Keep the f-pawn free.} d5 g3 {Protect the knight with a bishop soon.} c5 Bg2 {Look at d5.} Nc6 d3 {Hold e4.} e5 f4 {Attack the centre. This is what the knight on h3 is for.} Nf6 O-O', 'Take on e5 and use the f-file. Your knight can come back over f2.'],
      ['The Paris Gambit', 'Nh3 d5 g3 e5 {Now the knight is attacked.} f4 {Ignore it and open the f-file.} Bxh3 Bxh3 exf4 O-O {You give a pawn or two and get a rook on an open file.} fxg3 e4 {Open everything. Black’s king is still in the middle.}', 'You are down material, so hurry: Qh5 and Bg5 are the attacking moves.'],
    ],
    defend: [
      ['Centre and calm', 'Nh3 d5 {Take the centre.} g3 e5 {Take it all. The bishop on c8 looks at the knight.} Bg2 Nf6 {Develop.} O-O Be7 d3 O-O Nc3 c6 {Guard d5 against the bishop on g2.}', 'You have a perfect centre. White’s knight on h3 is badly placed, and h6 will keep it away from g5.'],
    ] },
  { id: 'amazon', name: 'Amazon Attack', side: 'w', section: 'rare', level: 2, key: 'd4 d5 Qd3',
    about: 'The queen comes to d3 on move two and prepares e4. She stands in the way of her own bishop, but if Black sleeps, you get a big centre.',
    ideas: ['Push e4 as soon as it works.', 'Move the queen on when you want to develop the bishop.', 'If Black hits back with c5, trade and develop.'],
    learn: [
      ['Black plays e6', 'd4 {Take the centre.} d5 Qd3 {Prepare e4.} e6 e4 {The point.} dxe4 Qxe4 {The queen stands in the middle.} Nf6 Qh4 {Step aside. She looks at the kingside.} c5 dxc5 {Take, and let Black spend a move on getting it back.} Bxc5 Nf3 {Develop.} O-O Bd3 {Aim at h7 together with the queen.}', 'Play Bg5 or Nc3 and castle long. You have real attacking chances.'],
      ['Black plays Nf6', 'd4 d5 Qd3 Nf6 {Black stops e4.} Bf4 {Develop. The bishop gets out before e3.} e6 Nf3 c5 e3 Nc6 c3 {Hold d4.} Be7 Nbd2', 'Play Be2 and castle. The queen can go back to c2.'],
    ],
    defend: [
      ['Strike with c5', 'd4 d5 Qd3 c5 {Attack d4 at once. White’s queen will have to move again.} dxc5 e6 {Get the pawn back in comfort.} Nf3 Bxc5 e4 {White has the push, but you are ahead.} Nf6 e5 Ng4 {Look at f2.}', 'Castle and play Nc6. White’s king is still in the middle.'],
    ] },
  { id: 'canard', name: 'Canard Opening', side: 'w', section: 'rare', level: 2, key: 'd4 Nf6 f4',
    about: 'You put the pawn on f4 on move two and want a Stonewall. Black can take the square e4, so you will have to fight for it.',
    ideas: ['Build the wall: pawns on d4, e3 and f4.', 'Put a knight on e5.', 'Trade your bad bishop on c1 if you can.'],
    learn: [
      ['Black plays d5', 'd4 {Take the centre.} Nf6 f4 {Grab hold of e5.} d5 e3 {The wall is growing.} Bf5 Nf3 {Head for e5.} e6 c4 {Hit d5 too. A wall alone is not a plan.} Be7 Nc3 O-O cxd5 {Open the c-file before the knight gets to e4.} Nxd5 Bd3', 'Trade Black’s bishop on f5, castle and use the square e5.'],
      ['Black plays g6', 'd4 Nf6 f4 g6 Nf3 {Develop and guard e5.} Bg7 e3 O-O Be2 d6 O-O {Black’s bishop on g7 looks at a wall.} c5 c3', 'Play Qe1 and Qh4 to attack the king.'],
    ],
    defend: [
      ['Take the light squares', 'd4 Nf6 f4 d5 {Take e4 away from White.} e3 Bf5 {The best bishop: White cannot play e4 any more.} Nf3 e6 Bd3 Bxd3 {Trade it for White’s good bishop.} Qxd3 c5 {Now attack the wall from the side.}', 'Put a knight on e4 when you can. The bishop on c1 stays bad for the whole game.'],
    ] },
  { id: 'paleface', name: 'Paleface Attack', side: 'w', section: 'rare', level: 2, gambit: true, key: 'd4 Nf6 f3',
    about: 'The pawn on f3 has one aim: e4 on the next move. If Black stops it with d5, you can push anyway and reach a Blackmar-Diemer Gambit.',
    ideas: ['Push e4 whatever happens.', 'If Black takes, play Nc3 for quick development.', 'If Black lets you, enjoy a huge centre.'],
    learn: [
      ['Black plays d5', 'd4 {Take the centre.} Nf6 f3 {Prepare e4.} d5 e4 {Push it anyway.} dxe4 Nc3 {Do not take back at once.} exf3 Nxf3 {Now it is a Blackmar-Diemer Gambit: a pawn for open lines.} g6 Bc4 {Look at f7.} Bg7 O-O', 'Play Qe1 and Qh4 and attack the king.'],
      ['Black lets you', 'd4 Nf6 f3 g6 e4 {The centre is yours.} d6 Be3 {A setup like the Sämisch.} Bg7 Qd2 {Prepare long castling.} O-O Nc3 c6 O-O-O', 'Push the h-pawn and trade the bishop on g7 with Bh6.'],
    ],
    defend: [
      ['Take the centre', 'd4 Nf6 f3 d5 {Make e4 cost something.} e4 dxe4 Nc3 exf3 {Take it. You are a pawn up.} Nxf3 e6 {Solid. Your king will castle short.} Bg5 Be7 Bd3 c5 {Hit the centre before the attack starts.}', 'Trade pieces and keep the extra pawn.'],
    ] },
  { id: 'basque', name: 'Basque Opening', side: 'w', section: 'rare', level: 1, key: 'd4 Nf6 b3',
    about: 'A calm way to avoid all the Indian defences: the bishop goes to b2 and you develop as you like. Nothing sharp, nothing to memorise.',
    ideas: ['Bishop to b2, then e3 and Nf3.', 'Bishop to d3 and castle.', 'Fight for e5 with knight and bishop.'],
    learn: [
      ['Black plays g6', 'd4 {Take the centre.} Nf6 b3 {Make room for the bishop.} g6 Bb2 {Face the long diagonal before Black does.} Bg7 Nf3 O-O e3 {Solid.} d6 Be2 c5 O-O', 'Play c4 and Nc3. The two bishops hold each other in check.'],
      ['Black plays d5', 'd4 Nf6 b3 d5 Bb2 Bf5 e3 {Open the way for the other bishop.} e6 Bd3 {Trade Black’s active bishop.} Bxd3 Qxd3 c5 Nf3 Nc6 O-O', 'Play Nbd2 and Ne5. You have a Colle-Zukertort without the bad moments.'],
    ],
    defend: [
      ['Hit the centre', 'd4 Nf6 b3 c5 {Attack d4 before the bishop comes to b2.} e3 cxd4 {Trade a side pawn for a centre pawn.} exd4 d5 Nf3 Nc6 Bd3 Bg4 {Pin the knight that guards d4.} O-O Nxd4 {A pawn. The knight on f3 cannot take back without losing the queen.}', 'Trade on f3 and develop with e6. You are a pawn up.'],
    ] },
  { id: 'gibbins', name: 'Gibbins-Weidenhagen Gambit', side: 'w', section: 'rare', level: 3, risky: true, gambit: true, key: 'd4 Nf6 g4',
    about: 'You throw the g-pawn at the knight on move two. If Black takes, you gain time for the centre. It is not sound, but it is a rude awakening for anyone who expects a quiet queen’s pawn game.',
    ideas: ['Win time against the knight on g4.', 'Build a centre with e4.', 'Attack quickly: you are a pawn down.'],
    learn: [
      ['Black takes', 'd4 {Take the centre.} Nf6 g4 {Surprise!} Nxg4 e4 {Take the whole centre. Now the bishop on f1 looks at g4 too, by way of e2.} d6 Be2 {Chase it once more.} Nf6 Nc3 {Develop. You have space and a half-open g-file for the pawn.} g6 h4', 'Push h5 to open lines for your rook.'],
      ['Black ignores it', 'd4 Nf6 g4 d5 g5 {Chase the knight.} Ne4 f3 {Chase it again.} Nd6 Nc3 {Prepare e4.} h6 e4 {There is your centre.} e6 h4', 'Play Bf4 and Qd2 and castle long. You have space everywhere.'],
    ],
    defend: [
      ['Take it and strike back', 'd4 Nf6 g4 Nxg4 {It is free.} e4 d6 {Open your bishop’s way to guard the knight.} Be2 Nf6 {Go home. You keep the pawn.} Nc3 e5 {Hit the centre before White is ready.} dxe5 dxe5 Qxd8+ Kxd8', 'The queens are off and the attack is gone. You are a healthy pawn up.'],
    ] },
  { id: 'omega', name: 'Omega Gambit', side: 'w', section: 'rare', level: 3, risky: true, gambit: true, key: 'd4 Nf6 e4',
    about: 'You simply leave a centre pawn hanging on move two. In return you develop with tempo against the knight. Black is fine after accurate play, but few people know what to do.',
    ideas: ['Bishop to d3 hits the knight.', 'Develop quickly and castle.', 'If Black does not take, you have a big centre for free.'],
    learn: [
      ['Black takes', 'd4 {Take the centre.} Nf6 e4 {Take all of it, although the pawn hangs.} Nxe4 Bd3 {Win time against the knight.} d5 Bxe4 {Trade and leave Black with a weak pawn.} dxe4 Nc3 {Attack it.} f5 f3 {Open lines while you are ahead.} exf3 Nxf3', 'Castle and play Bg5 and Qe2. You have a lead in development for one pawn.'],
      ['Black plays d6', 'd4 Nf6 e4 d6 {Now you are in a Pirc Defence.} Nc3 {Guard e4.} g6 Nf3 Bg7 Be2 O-O O-O', 'See the Pirc Defence. You have the bigger centre.'],
      ['Black plays e6', 'd4 Nf6 e4 e6 e5 {Chase the knight.} Nd5 Nf3 {Develop.} d6 c4 {Chase it again.} Nb6 exd6 cxd6 Be2', 'You have more space, like in the Alekhine Defence. Castle and play Nc3.'],
    ],
    defend: [
      ['Take it and step back', 'd4 Nf6 e4 Nxe4 {A free centre pawn.} Bd3 Nf6 {Go back. There is no need to fight for e4.} Bg5 e6 {Open the way for the bishop.} Nf3 Be7 O-O d6 {Solid. Nothing can happen to you.} Re1 O-O', 'You are a pawn up. Play b6 and Bb7 and trade pieces.'],
    ] },
  { id: 'englishorangutan', name: 'English Orangutan', side: 'w', section: 'rare', level: 2, key: 'c4 Nf6 b4',
    about: 'Two pawns run on the queenside and the bishop goes to b2. You gain space where Black is not looking, and the centre stays open for later.',
    ideas: ['Bishop to b2 on the long diagonal.', 'Gain more space with b5 or a3.', 'Do not forget to castle.'],
    learn: [
      ['Black plays e6', 'c4 {Control d5.} Nf6 b4 {Take space on the queenside.} e6 a3 {Guard the pawn.} d5 e3 {Guard c4 first.} Be7 Nf3 O-O Bb2 {The long diagonal is yours.} b6 cxd5 {Open the c-file.} exd5 Be2', 'Castle and put a rook on c1. Your bishop on b2 is the better one.'],
      ['Black fianchettoes', 'c4 Nf6 b4 g6 Bb2 {Face the other bishop.} Bg7 Nf3 O-O e3 d6 d4 {Take the centre as well.} c6 Be2', 'Castle and put a knight on d2. You have space everywhere.'],
    ],
    defend: [
      ['Hit it early', 'c4 Nf6 b4 e5 {Attack the pawn and take the centre.} a3 a5 {Hit it again.} b5 d5 {Open the middle while White moves pawns.} cxd5 Nxd5 Bb2 Nd7 {Guard e5.} Nf3 Bd6', 'Castle. You are ahead in development, and White’s queenside pawns can become weak.'],
    ] },
  // ---------------------------------------------------------------- Black against e4
  { id: 'carr', name: 'Carr Defence', side: 'b', section: 'rare', level: 2, key: 'e4 h6',
    about: 'A waiting move with the h-pawn. It keeps white pieces off g5, but gives White the centre. If you follow up with a French or a Sicilian, it is playable.',
    ideas: ['Choose an opening where h6 is useful.', 'Fight for the centre on the next move.', 'Do not push more side pawns.'],
    learn: [
      ['Like a French', 'e4 h6 {It costs a move, but nothing can come to g5 now.} d4 e6 {Prepare d5, like in the French Defence.} Nc3 d5 {Challenge e4.} Nf3 dxe4 {Trade and free your game.} Nxe4 Nf6 {Offer to trade the strong knight.} Nxf6+ Qxf6 {Nobody can pin or chase the queen from g5. That is what h6 was for.}', 'Play Bd6 and castle. You have a Rubinstein French where h6 is useful.'],
      ['Like a Sicilian', 'e4 h6 Nf3 c5 {Now a Sicilian.} d4 cxd4 {Trade a side pawn for a centre pawn.} Nxd4 Nf6 {Attack e4.} Nc3 d6 {Hold e5.} Be2 e5 {Take space. The knight cannot go to g5 or be helped by a bishop there.} Nb3 Be7', 'Castle and play Be6. The move h6 fits well with e5 in the Sicilian.'],
    ],
    defend: [
      ['Take the centre', 'e4 h6 d4 {Take what Black leaves you.} e6 Nf3 {Develop.} d5 Bd3 {Guard e4.} dxe4 Bxe4 Nf6 Bd3 {The bishop keeps its diagonal.} c5 O-O {You are ahead in development.}', 'Play Re1 and Qe2. Later a sacrifice on h6 can come into the game.'],
    ] },
  { id: 'goldsmith', name: 'Goldsmith Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'e4 h5',
    about: 'The h-pawn runs two steps on move one. It weakens your king’s side for good. The one idea behind it: a bishop on g4 can no longer be chased with h3 and g4.',
    ideas: ['Play a Caro-Kann with the bishop on g4.', 'Castle long or stay in the centre.', 'Do not castle short: there is no pawn cover.'],
    learn: [
      ['White gains space', 'e4 h5 {Loud, but not good.} d4 c6 {Prepare d5.} Nf3 d5 {Now it is a Caro-Kann.} e5 Bg4 {The pawn on h5 supports this bishop.} Be2 e6 O-O c5 {Attack d4.} c3 Nc6', 'You have a good French: the bishop is outside. Play Nge7 and Nf5, a square that nobody can take away with g4.'],
      ['White trades', 'e4 h5 d4 c6 Nf3 d5 exd5 cxd5 Bd3 Nc6 c3 Bg4 {Pin the knight.} O-O e6 {Solid.} Re1 Bd6', 'Play Qc7 and Nge7 and castle long.'],
    ],
    defend: [
      ['Simple chess', 'e4 h5 d4 {Take the centre.} c6 Nf3 {Develop.} d5 Nc3 {Guard e4.} dxe4 Nxe4 Bf5 Ng3 {Attack the bishop.} Bg6 Bd3 {Trade the bishop that guards the light squares.} Bxd3 Qxd3', 'Castle and enjoy it. The pawn on h5 is a weakness, not an attack.'],
    ] },
  { id: 'waredefence', name: 'Ware Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'e4 a5',
    about: 'You push the a-pawn two steps and leave the centre to White. It does very little, but you can reach a French where the a-pawn helps on the queenside.',
    ideas: ['Follow with e6 and d5.', 'Use the pawn to stop b4 or to go on to a4.', 'Get your pieces out quickly after losing a move.'],
    learn: [
      ['White takes the centre', 'e4 a5 {It keeps White from playing b4.} d4 e6 {Now a French.} Nf3 d5 {Challenge the centre.} e5 c5 {Attack d4.} c3 Nc6 Bd3 cxd4 cxd4 Nge7 {The knight goes to f5 and hits d4.}', 'Play Nb4 or Bd7. The pawn on a5 supports a knight on b4.'],
      ['White develops', 'e4 a5 Nc3 e6 d4 Bb4 {Pin the knight. White cannot chase the bishop well with a3.} Nf3 d5 e5 c5 {Attack the centre from the side.} a3 Bxc3+ bxc3 b6 {Trade the bad bishop with Ba6.}', 'Play Ba6 and Ne7. You have a Winawer French with an extra move by the a-pawn.'],
    ],
    defend: [
      ['Take the centre', 'e4 a5 d4 {Two pawns in the centre.} e6 Nf3 {Develop.} d5 exd5 {Trade and open the game. You are a move ahead.} exd5 Bd3 {Look at h7.} Nf6 O-O Be7 Bg5', 'Play Re1 and Ne5. The black a-pawn has nothing to do.'],
    ] },
  { id: 'lemming', name: 'Lemming Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'e4 Na6',
    about: 'The knight goes to the edge on move one, where White can take it and double your pawns. In return you get two bishops and the b-file.',
    ideas: ['If White takes on a6, use the b-file and the long diagonal.', 'If not, bring the knight over c7 back into play.', 'Fight for the centre with d5.'],
    learn: [
      ['White takes the knight', 'e4 Na6 {Provocative.} Bxa6 bxa6 {Your pawns are broken, but the b-file is open and you have two bishops.} d4 e6 {Prepare d5.} Nf3 Bb7 {Hit e4 from far away.} Nc3 Bb4 {Attack the knight that guards it.} O-O Nf6', 'Win the pawn on e4 or take on c3. Your bishops are your trumps.'],
      ['White takes the centre', 'e4 Na6 d4 c6 {The knight gets the square c7.} Nf3 d5 {Challenge the centre.} e5 Bg4 {Get the bishop out before e6.} Be2 e6 O-O Nc7 {Back into play.}', 'Play Ne7, c5 and Nc6. It is a Caro-Kann with the knight on an odd square.'],
    ],
    defend: [
      ['Do not hurry to take', 'e4 Na6 d4 {The centre is worth more than doubled pawns.} c6 Nf3 {Develop.} d5 Nc3 {Guard e4.} dxe4 Nxe4 Bf5 Ng3 {Step back with an attack on the bishop.} Bg6 Bxa6 {Now take. Black’s pawns are broken for good.} bxa6 O-O', 'Play Ne5 and Qe2. The pawns on a6 and c6 are easy targets.'],
    ] },
  { id: 'duras', name: 'Duras Gambit', side: 'b', section: 'rare', level: 3, risky: true, gambit: true, key: 'e4 f5',
    about: 'You offer the f-pawn on move one and open the way to your own king. Oldřich Duras tried it in exhibition games. White is clearly better, but has to know how to keep the pawn.',
    ideas: ['Take the centre with d5.', 'Give a second pawn with e6 for quick development.', 'Castle fast: the king is exposed.'],
    learn: [
      ['White takes', 'e4 f5 {A gambit on move one.} exf5 Nf6 {Stop the check on h5 for a moment.} d4 d5 {Take the centre and open your bishop’s way to f5.} Bd3 c5 {Attack from the side.} c3 e6 {Offer another pawn to get going.} fxe6 Bd6 {Every piece comes out with a purpose.}', 'Castle and take on e6 with the bishop. You have the open f-file for the pawns.'],
      ['White pushes on', 'e4 f5 e5 d6 {Trade the far pawn.} exd6 cxd6 {Now you have two centre pawns to one.} d4 Nf6 Nf3 e6 {Solid.} Bd3 Be7 O-O O-O', 'Play Nc6 and e5. The f-pawn helps you in the centre.'],
    ],
    defend: [
      ['Keep the pawn', 'e4 f5 exf5 {Take it.} Nf6 d4 {Take the centre.} d5 Bd3 {Guard the extra pawn.} c5 c3 {Hold d4 with a pawn. Your centre does not move.} Nc6 Nf3 {Develop.} e6 fxe6 {Take this one too.} Bxe6 O-O', 'Your king is safe and you are a pawn up. Put a rook on e1 against the bishop on e6.'],
    ] },
  { id: 'barnesdefence', name: 'Barnes Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'e4 f6',
    about: 'Thomas Barnes once beat Paul Morphy with this ugly move. It takes f6 from the knight and weakens the king, so everything depends on building a small fortress.',
    ideas: ['The knight finds a home on e7 or f7.', 'Build a wall with e6 and d5.', 'Watch the diagonal from h5 to your king.'],
    learn: [
      ['Like a French', 'e4 f6 {Not pretty.} d4 e6 {Careful: the knight cannot go to h6 yet. White would take it, and then there is mate on h5.} Nf3 d5 {Challenge the centre.} Bd3 Nc6 {Look at d4.} c3 Bd6 O-O Nge7 {The knight has to take this road.} Re1 O-O', 'You are castled. Play dxe4 and b6 to free your pieces.'],
      ['White develops first', 'e4 f6 Nc3 Nh6 d4 Nf7 Nf3 e6 {Always the same setup.} Bd3 Bb4 {Pin the knight and trade it.} O-O Bxc3 bxc3 d6', 'Castle and play b6 with Ba6. White has the bishops, you have a solid wall.'],
    ],
    defend: [
      ['Centre and development', 'e4 f6 d4 {Take the centre.} e6 Nc3 {Develop.} d5 Nf3 Bb4 Bd3 {Guard e4.} Ne7 O-O {Your king is safe.} Bxc3 bxc3', 'Play exd5 and Re1, and aim at the weak square e6.'],
    ] },
  { id: 'friedfox', name: 'Fried Fox Defence', side: 'b', section: 'rare', level: 3, risky: true, joke: true, key: 'e4 f6 d4 Kf7',
    about: 'The black cousin of the Bongcloud. First you weaken the king, then you walk it out. It is as bad as it looks, and it is only for laughs with friends.',
    ideas: ['Play it only when the result does not matter.', 'Block the bishop on c4 with e6.', 'Hide the king on f7 and g8 behind the pawns.'],
    learn: [
      ['Block the check', 'e4 f6 d4 Kf7 {There it is. Your king has left home on move two.} Bc4+ e6 {Block.} Nc3 c6 {Prepare d5.} Nf3 d5 {Close the diagonal.} Bd3 Bb4 {At last a normal move.} O-O Ne7 {Now the rook on h8 could come out over f8.}', 'Play Rf8 and Kg8. That is castling by hand, three moves late.'],
      ['White just develops', 'e4 f6 d4 Kf7 Nf3 e6 Bd3 d6 {Keep everything closed.} O-O g6 {Give the king a cushion.} c4 Bg7 Nc3 Ne7', 'Tuck the king away with Rf8 and Kg8 and hope White forgets to attack.'],
    ],
    defend: [
      ['Open the position', 'e4 f6 d4 Kf7 {You do not have to refute it at once.} Bc4+ {A free check.} e6 Nc3 {Develop.} d5 exd5 {Open lines at the king.} exd5 Bxd5+ {A pawn with check.} Be6 Qf3', 'You are a pawn up and the black king has no home. Castle and bring the rooks.'],
    ] },
  { id: 'borg', name: 'Borg Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'e4 g5',
    about: 'The Grob with colours reversed: Borg is Grob spelled backwards. You take space with the g-pawn and pay with holes around your king.',
    ideas: ['Bishop to g7 on the long diagonal.', 'Attack d4 with c5.', 'Do not castle short too early.'],
    learn: [
      ['White strikes with h4', 'e4 g5 {A flank attack on move one.} d4 h6 {Guard the pawn.} h4 gxh4 {Take. Holding the pawn would only open lines for White.} Nf3 c6 {Prepare d5.} Nxh4 d5 {Strike in the centre while White hunts on the side.} e5 h5 {Keep the queen away.} Nc3 Bg4', 'Play e6 and Nh6. It looks like a Caro-Kann with a strange kingside.'],
      ['White builds the centre', 'e4 g5 d4 h6 Nc3 d6 {Keep the centre closed.} Be3 Nf6 {Attack e4.} f3 Nc6 Qd2 Bg7 {The bishop reaches its diagonal.} O-O-O a6 {Prepare b5 against the white king.}', 'Play b5 and Bd7. White’s h4 is coming, so be quick on the other side.'],
    ],
    defend: [
      ['Break it open', 'e4 g5 d4 {Take the centre.} h6 h4 {Attack the g-pawn at once. It cannot be held in a healthy way.} gxh4 Rxh4 {The rook is in play already.} Bg7 Nc3 {Develop.} d6 Be3 Nf6 Rh1', 'Play Qd2 and castle long. The pawn on h6 is a target.'],
    ] },
  { id: 'gunderam', name: 'Gunderam Defence', side: 'b', section: 'rare', level: 2, risky: true, key: 'e4 e5 Nf3 Qe7',
    about: 'The queen guards e5 on move two and blocks her own bishop. It looks clumsy, but there is a plan: g6, Bg7 and a solid position.',
    ideas: ['Guard e5 with d6 as well.', 'Bring the bishop out over g7.', 'Do not open the e-file while your queen stands on it.'],
    learn: [
      ['White takes the centre', 'e4 e5 Nf3 Qe7 {Guard e5. The bishop on f8 will have to find another way.} d4 d6 {Hold the centre.} Bc4 c6 {Keep pieces off d5 and b5.} O-O Nf6 Nc3 g6 {Here comes the other way for the bishop.} a4 Bg7', 'Castle. It looks like a Philidor or a King’s Indian. You are cramped but solid.'],
      ['White develops', 'e4 e5 Nf3 Qe7 Nc3 c6 {Take d5 away from the knight.} Bc4 d6 O-O Nf6 d4 g6 h3 Bg7', 'Castle and play Nbd7. Trade on d4 only when it helps you.'],
    ],
    defend: [
      ['Develop with tempo', 'e4 e5 Nf3 Qe7 Nc3 {Knights before bishops. This one wants to go to d5 and hit the queen.} c6 d4 {Open the centre. The queen on e7 will feel it.} d6 Be3 {Develop.} Nf6 h3 {Keep the knight off g4.} g6 Qd2 Bg7 O-O-O', 'You have more space and quicker development. Take on e5 and use the d-file.'],
    ] },
  { id: 'damiano', name: 'Damiano Defence', side: 'b', section: 'crowd', level: 3, risky: true, key: 'e4 e5 Nf3 f6',
    about: 'Named after a man who warned against it more than 500 years ago. Guarding e5 with the f-pawn allows a famous sacrifice. Learn it from both sides: you will meet it often against beginners.',
    ideas: ['If White takes on e5, never take back with the pawn.', 'Queen to e7 wins the pawn back.', 'Without the sacrifice, you are only a little worse.'],
    learn: [
      ['White takes on e5', 'e4 e5 Nf3 f6 {The famous mistake.} Nxe5 Qe7 {The only good answer. Taking the knight allows a check on h5.} Nf3 d5 {Open the centre. The pawn on e4 is pinned to the king.} d3 dxe4 dxe4 Qxe4+ {You have the pawn back.} Be2 Nc6 O-O Bd7', 'Castle long as quickly as you can. You are behind in development.'],
      ['White just develops', 'e4 e5 Nf3 f6 Bc4 Ne7 {Prepare d5 and guard d5.} O-O c6 {White missed the sacrifice. Now build a centre.} d4 d5 {There it is.} exd5 cxd5 Bb3 e4', 'Play Nbc6 and Be6. Your centre makes up for the weak king.'],
    ],
    defend: [
      ['The sacrifice', 'e4 e5 Nf3 f6 Nxe5 {Take it. If Black takes the knight, you win.} fxe5 Qh5+ {The diagonal is open.} Ke7 {Blocking with g6 loses the rook to Qxe5+.} Qxe5+ Kf7 Bc4+ {Chase the king.} d5 Bxd5+ Kg6 h4 {Threaten to go on with the h-pawn.} h5 Bxb7 {A quiet killer. If Black takes the bishop, Qf5+ mates.}', 'You win the rook on a8 or mate the king. This is over 400 years old and still works.'],
      ['Black knows the answer', 'e4 e5 Nf3 f6 Nxe5 Qe7 Nf3 Qxe4+ {Black has the pawn back, but the queen is out early.} Be2 {Develop and get ready to castle.} Nc6 O-O {Your king is safe. Now go after the queen.} d5 Re1', 'Play Bb5 or Nc3 with tempo. Black’s king is stuck in the middle.'],
    ] },
  { id: 'buschgass', name: 'Busch-Gass Gambit', side: 'b', section: 'crowd', level: 2, risky: true, gambit: true, key: 'e4 e5 Nf3 Bc5',
    about: 'You leave the pawn on e5 hanging and look at f2. If White takes, you play Nc6 like in the Stafford Gambit and hope for a slip. A careful opponent keeps the pawn.',
    ideas: ['Bishop on c5: it points at f2.', 'Trade on c6 towards your bishops.', 'Castle long and attack.'],
    learn: [
      ['White takes twice', 'e4 e5 Nf3 Bc5 {Leave the pawn and look at f2.} Nxe5 Nc6 {Offer a trade.} Nxc6 dxc6 {Open the way for the other bishop. It is a Stafford Gambit with the knight at home.} Nc3 Be6 {Take c4 away from White’s bishop.} d3 Qe7 {Clear the way to castle long.} Be3 O-O-O {Your rook looks down the open file.}', 'You are a pawn down with active pieces. Play f5 or h5 and attack.'],
      ['White steps back', 'e4 e5 Nf3 Bc5 Nxe5 Nc6 Nf3 d5 {Open the centre while White is moving one knight around.} exd5 Qxd5 {Your queen stands in the middle, and only the knight on f3 covers g2.} Be2 Nd4 {Attack the bishop and c2.} Nxd4 Qxd4 {Now f2 is in danger.} O-O Nf6', 'Castle and play Bd6 or Ng4. You have quick development for the pawn.'],
    ],
    defend: [
      ['Take and guard f2', 'e4 e5 Nf3 Bc5 Nxe5 {Take it.} Nc6 Nxc6 {Trade the attacked knight.} dxc6 Qf3 {Guard f2 and e4 at once. The mate threats are over.} Nf6 h3 {Keep pieces off g4.} O-O Be2', 'Play d3 and castle. You are a healthy pawn up.'],
    ] },
  // ---------------------------------------------------------------- Black against d4
  { id: 'polishdefence', name: 'Polish Defence', side: 'b', section: 'rare', level: 2, risky: true, key: 'd4 b5',
    about: 'You grab space on the queenside on move one and put the bishop on b7. White gets the centre. Boris Spassky once used it in a World Championship match, in a slightly better version.',
    ideas: ['Bishop to b7 hits e4.', 'Support b5 with a6 or push to b4.', 'Attack White’s centre with c5.'],
    learn: [
      ['White takes the centre', 'd4 b5 {Space on the wing.} e4 Bb7 {Hit the pawn.} Bd3 a6 {Guard b5.} Nf3 e6 O-O Nf6 {Attack e4 again.} Re1 c5 {Strike at the centre.} c3 cxd4 cxd4 Be7', 'Castle and play d5 or d6. Your bishop on b7 is well placed.'],
      ['White takes on b5', 'd4 b5 e4 Bb7 Bxb5 Bxe4 {A side pawn for a centre pawn. Good for you.} Nf3 e6 {Open the way for the other bishop.} O-O Nf6 Nc3 Bb7 Re1 Be7', 'Castle. You have two centre pawns against one, and an easy game.'],
    ],
    defend: [
      ['Centre and pressure', 'd4 b5 e4 {Take it all.} Bb7 Nd2 {Guard e4 and leave the c-pawn free.} a6 Ngf3 e6 Bd3 {Your centre is safe.} Nf6 O-O c5 dxc5 {Open the position while you are ahead.} Bxc5 e5', 'Play a4 against b5, and use the square e4 for a knight.'],
    ] },
  { id: 'australian', name: 'Australian Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'd4 Na6',
    about: 'A knight to the edge against d4. It supports c5 and may go on to c7, but White gets the centre for free.',
    ideas: ['Prepare c5: the knight helps.', 'Put the bishop on g7.', 'Do not worry if White takes on a6: you get two bishops.'],
    learn: [
      ['Like a King’s Indian', 'd4 Na6 {An odd square, but it supports c5.} c4 g6 {The bishop goes to g7.} Nc3 Bg7 e4 d6 {Hold e5.} Nf3 Nf6 Be2 O-O O-O e5 {Attack the centre. In the King’s Indian the knight often goes to a6 anyway.}', 'If White closes with d5, play Nc5 and a5. Your odd knight has become a good one.'],
      ['White plays e4', 'd4 Na6 e4 c6 {Give the knight the square c7 and prepare d5.} Nf3 d5 {Challenge the centre.} e5 Bg4 Be2 e6 O-O Nc7', 'Play c5 and Ne7. The bishop is outside the pawn chain, which is what you want.'],
    ],
    defend: [
      ['Take the centre', 'd4 Na6 e4 {Two pawns in the centre.} c6 Nf3 {Develop.} d5 Nbd2 {Guard e4.} dxe4 Nxe4 Bg4 c3 {Hold d4.} e6 h3 Bh5 Bxa6 {Now break the pawns.} bxa6 Qa4', 'You attack a6 and c6. Black’s queenside is in ruins.'],
    ] },
  { id: 'montevideo', name: 'Montevideo Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'd4 Nc6 d5 Nb8',
    about: 'You develop a knight, let it be chased, and put it back where it came from. White has three free moves. The joke is that White’s far pawn can become a target. The Zaire Defence does the same with both knights.',
    ideas: ['Let White overreach.', 'Hit the pawn on d5 with e6 or c6.', 'Develop quickly after the joke.'],
    learn: [
      ['White builds a big centre', 'd4 Nc6 d5 Nb8 {Home again. Was it worth it?} e4 d6 {Hold e5.} Nf3 g6 Nc3 Bg7 {The long diagonal is open, because the d-pawn has moved on.} Be2 Nf6 O-O O-O', 'You are in a Pirc with moves missing. Attack the centre with c6 or e6.'],
      ['White plays c4', 'd4 Nc6 d5 Nb8 c4 e5 {Take your part of the centre.} Nc3 d6 {Hold e5. A check on b4 would only help White here.} e4 g6 {The bishop goes to g7, or to h6 to be traded.} Bd3 Nd7 {Out again, by another door.} Nge2 Bg7 O-O Ne7', 'Castle and attack the centre with f5. White’s space is hard to use while everything stays closed.'],
    ],
    defend: [
      ['Use the free moves', 'd4 Nc6 d5 {Chase the knight.} Nb8 e4 {Take everything Black leaves you.} d6 Nf3 {Develop.} Nf6 Nc3 g6 Be2 Bg7 O-O O-O Re1', 'You have a perfect centre and more pieces out. Play Bf4 and push e5.'],
    ] },
  { id: 'vulture', name: 'Vulture Defence', side: 'b', section: 'rare', level: 3, risky: true, key: 'd4 Nf6 c4 c5 d5 Ne4',
    about: 'The knight jumps to e4 on move three and will be chased around. The idea is a queen check on a5 and a knight on d6 that attacks c4. White is clearly better with good play.',
    ideas: ['Check on a5 to disturb White.', 'Put the knight on d6 and press on c4.', 'Fianchetto with g6 and Bg7.'],
    learn: [
      ['Queen attacks the knight', 'd4 Nf6 c4 c5 d5 Ne4 {A strange jump. The knight wants to go to d6.} Qc2 Qa5+ {Check first.} Nd2 Nd6 {Now it attacks c4.} e4 g6 {The bishop will look down the long diagonal.} b3 Bg7 Bb2 O-O', 'Trade the bishops and play e5 or b5. You are cramped but have a plan.'],
      ['White develops', 'd4 Nf6 c4 c5 d5 Ne4 Nd2 Nd6 {Avoid the trade and hit c4.} e4 g6 Ngf3 Bg7 Bd3 O-O O-O e6', 'Attack the centre with b5 or f5. The knight on d6 blocks your d-pawn, so move it on later.'],
    ],
    defend: [
      ['Chase it', 'd4 Nf6 c4 c5 d5 {Gain space.} Ne4 Qc2 {Attack the knight. It has no support.} Qa5+ Nd2 {Block and attack it again.} Nd6 e4 {You have the whole centre.} g6 b3 {Guard c4.} Bg7 Bb2 {Trade Black’s best piece.}', 'Play Bd3 and f4. The knight on d6 is in Black’s own way.'],
    ] },
  { id: 'dory', name: 'Döry Defence', side: 'b', section: 'rare', level: 2, key: 'd4 Nf6 Nf3 Ne4',
    about: 'The knight goes to e4 on move two and stays there as long as it can. With f5 behind it, you get a Dutch Defence in which White cannot easily chase it.',
    ideas: ['Support the knight with f5 or d5.', 'Play e6, Be7 and castle.', 'Attack on the kingside.'],
    learn: [
      ['Dutch style', 'd4 Nf6 Nf3 Ne4 {Take the strong square before White guards it.} c4 e6 {Open the way for the bishop.} e3 f5 {Hold the knight in place.} Be2 b6 {Your other bishop goes to b7 and guards e4 too.} O-O Bb7 Nbd2 Be7', 'Castle and swing the rook over f6 to h6 for an attack.'],
      ['White chases it', 'd4 Nf6 Nf3 Ne4 Nbd2 d5 {Hold it with a pawn.} Nxe4 dxe4 Ne5 {White’s knight is strong, but so is your pawn.} Nd7 {Offer a trade.} Bf4 Nxe5 Bxe5 f6 {Chase the bishop.} Bg3 e3 {Give the pawn to break White’s structure. Now the bishop on f1 is shut in.} fxe3 Bf5 {Develop. White has an extra pawn and no way to use it.}', 'Play e6, Bd6 and castle. The bishop on f1 stays at home for a long time.'],
    ],
    defend: [
      ['Challenge the knight', 'd4 Nf6 Nf3 Ne4 Nbd2 {Ask it to leave.} d5 e3 {Do not trade yet. Develop.} Bf5 c4 {Hit the pawn that supports it.} e6 Qb3 {Look at b7. The bishop has left it alone.}', 'If Black guards b7, trade on d5 and e4 and play Ne5. Your pieces are more active.'],
    ] },
];
