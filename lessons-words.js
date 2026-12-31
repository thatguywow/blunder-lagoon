// What Coach Baxter says in opening lessons besides the notes in the lines themselves.
//
// COMMON: well-known positions that many lessons share, by the moves that lead there (without + and
// #). A note in a line goes first. They must fit both sides, because a lesson may teach either.
// MEET: the coach's welcome to the defence against an opening, by lesson.
// vary: other ways to say what the position shows (describe in commentary.js), so that the coach does
// not say the same thing for every castling move.
const lines = (text) => Object.fromEntries(text.trim().split('\n').map((l) => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1)]; }));

export const COMMON = lines(`
e4|The most popular first move. It takes the centre and opens the way for queen and bishop.
d4|A solid start. The queen guards this pawn from the beginning.
c4|A pawn from the side takes hold of d5.
Nf3|A knight first. It stops e5 and gives nothing away yet.
a3|A tiny step. It keeps pieces off b4 and passes the first move to Black.
h3|A small step on the edge. It does nothing for the centre.
f3|It weakens the king and takes the best square from the knight.
e4 e5|The classical answer: an equal share of the centre.
e4 c5|The Sicilian. A pawn from the side fights for d4, so the game will not be symmetrical.
e4 e6|The French. The pawn prepares d5 on the next move.
e4 c6|The Caro-Kann. It prepares d5 and keeps the bishop on c8 free.
e4 d5|The Scandinavian. The centre is challenged right away.
e4 d6|A modest pawn move that waits to see what White builds.
e4 g6|The bishop goes to g7 and will look at the centre from far away.
e4 h6|A waiting move. Nothing can come to g5 now, but the centre is left alone.
e4 f6|It takes f6 from the knight and opens a diagonal to the king.
d4 d5|A pawn blocks a pawn. Both sides hold the centre.
d4 Nf6|A knight stops e4. This is the door to all the Indian defences.
d4 f5|The Dutch. The pawn grips e4 and prepares play on the kingside.
d4 e6|A flexible move. It can become a French, a Dutch or a Queen’s Gambit.
d4 d6|A small step that prepares e5.
d4 Nc6|An unusual developing move. It prepares e5.
d4 Nf6 f3|It prepares e4, but it takes f3 from the knight.
c4 Nf6|The knight looks at d5 and e4 and keeps every plan open.
Nf3 d5|The centre is there to be taken, so Black takes it.
e4 e5 Nf3|The best second move. It develops and attacks e5 at once.
e4 e5 Nf3 Nc6|The knight guards e5 and comes into play.
e4 e5 Nf3 Nf6|The Petrov: instead of guarding e5, Black attacks e4.
e4 e5 Nf3 Nf6 Nxe5|White takes the pawn. Now Black must not take back too early.
e4 e5 Nf3 Nf6 Nxe5 d6|First the knight has to go. Then the pawn on e4 can be taken safely.
e4 e5 Nc3|The Vienna. It guards e4 and leaves the f-pawn free to run.
e4 e5 Nc3 Nf6|The knight looks at e4 and prepares d5.
e4 e5 Nc3 Nf6 Bc4|The bishop looks at f7.
e4 e5 Bc4|The bishop comes first and looks at f7.
e4 e5 Bc4 Nf6|It attacks e4 and keeps the queen away from h5.
e4 e5 f4|The King’s Gambit. White offers a pawn to pull Black’s e-pawn away.
e4 e5 f4 exf4|Black accepts. Now White’s king is a little open too.
e4 e5 d4 exd4|Black takes, and White has to decide how to get the pawn back.
e4 e5 Nf3 Nc6 Bc4|The Italian bishop. It looks straight at f7, which only the king guards.
e4 e5 Nf3 Nc6 Bc4 Bc5|Black answers in kind: this bishop looks at f2.
e4 e5 Nf3 Nc6 Bc4 Nf6|The active answer. It attacks e4 at once.
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5|Bishop and knight attack f7 together. Black has to act.
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5|The pawn blocks the bishop’s road to f7.
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5|White takes and hits the knight on c6.
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5 c6 dxc6|White takes the offered pawn. Black gets time for it.
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5 c6 dxc6 bxc6|Now the bishop is attacked, and the b-file is open for the rook.
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7 Ke7|The king has to step up. It can no longer castle.
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7 Ke7 Bb3|The bishop goes home with a pawn in its pocket and still looks down the diagonal.
e4 e5 Nf3 Nc6 Bc4 Nf6 d3|White guards e4 calmly and keeps the game slow.
e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7|A modest square, but Black can castle at once.
e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3 d6 O-O O-O Re1 a6 Bb3|The bishop steps back in time, before a pawn or knight can chase it.
e4 e5 Nf3 Nc6 Bc4 Nd4|It looks like a mistake that gives e5 away. It is a trap.
e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 exd4|The pawn on d4 takes c3 from White’s knight, but Black has no piece in play.
e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4|Black accepts. The bishop will lose some time now.
e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3|White wins time against the bishop and prepares d4.
e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 d4|Here is the centre White paid a pawn for.
e4 e5 Nf3 Nc6 Bb5|The Ruy Lopez. The bishop bothers the knight that guards e5.
e4 e5 Nf3 Nc6 Bb5 a6|Black asks the bishop what it wants.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4|The bishop keeps an eye on the knight.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6|Black develops and attacks e4.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O|White castles and leaves e4. If Black takes it, the e-file opens.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7|Black closes the e-file and is ready to castle.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1|Now e4 is guarded, so White does threaten to win the pawn on e5.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5|The bishop is chased just in time.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3|From here the bishop looks at f7.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4|White opens the centre while the black king is still there.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3|The bishop steps back and looks at d5 and f7.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 c3|It gives the bishop a way back to c2 and guards d4.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 c3 Be7 Nbd2 O-O Bc2|The bishop joins the attack on the knight in the centre.
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 Nbd2 Nc5|The knight avoids the trade and goes after the bishop.
e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O Bg4 h3 h5 d3 Qf6 Nbd2 Ne7 Re1|The rook backs up e4 and makes room on f1 for the knight.
e4 e5 Nf3 Nc6 Bb5 Nf6|The Berlin. Black attacks e4 at once.
e4 e5 Nf3 Nc6 Bb5 Nf6 O-O|White castles. The pawn on e4 will come back if Black takes it.
e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8 Kxd8 Nc3 Ke8 h3|White wants g4, to push the strong knight away.
e4 e5 Nf3 Nc6 d4|The Scotch. White opens the centre on move three.
e4 e5 Nf3 Nc6 d4 exd4|Holding e5 in any other way gives White an easy game.
e4 e5 Nf3 Nc6 Nc3|A quiet move that guards e4 first.
e4 e5 Nf3 Nc6 Nc3 Nf6|All four knights are out. The position is level and healthy.
e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4|The centre opens, and both sides are developed for it.
e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nd5 Be7 Bf4 d6 Nxd4 O-O Nb5|The knights attack c7 together.
e4 e5 Nf3 Nc6 g3 Nf6 d3 Bc5 Bg2 d6 O-O O-O c3 a6|It makes a home on a7 for the bishop, away from b4 and d4.
e4 e5 Nf3 Nc6 Be2 Nf6 d3 d5 Nbd2 Be7 O-O O-O c3 a5 Re1|The rook backs up e4, and the bishop can step back to f1.
e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5|The knight attacks d6, the piece that guards f7.
e4 c5 Nf3|White develops and gets ready to open the centre with d4.
e4 c5 Nf3 d6|It guards e5 and frees the bishop on c8. The Najdorf and the Dragon begin like this.
e4 c5 Nf3 Nc6|A knight that looks at d4, where the fight will be.
e4 c5 Nf3 e6|The bishop on f8 gets an open road.
e4 c5 Nc3|The Closed Sicilian. White keeps the centre shut for now.
e4 c5 Nc3 Nc6|Black takes a firm hold of d4.
e4 c5 Nf3 d6 d4|White opens the game while ahead in development.
e4 c5 Nf3 d6 d4 cxd4|A side pawn for a centre pawn: that is the idea of the Sicilian.
e4 c5 Nf3 d6 d4 cxd4 Nxd4|The knight stands in the middle, and White has more room.
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6|It attacks e4, so White has to guard it with the knight and block the c-pawn.
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3|White guards e4. Here the big Sicilian systems part.
e4 c5 Nf3 Nc6 d4|White opens the centre.
e4 c5 Nf3 Nc6 d4 cxd4|Black trades a side pawn for a centre pawn.
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4|The knight takes a central post, and Black’s knight already looks at it.
e4 c5 Nf3 e6 d4|White takes the centre while there is time.
e4 c5 Nf3 e6 d4 cxd4|Black trades the side pawn and opens the c-file.
e4 c5 Nf3 e6 d4 cxd4 Nxd4|White has space, Black has a flexible set of pawns.
e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1|It guards e4 and prepares c3 and d4.
e4 c5 Nf3 Nc6 Bb5 e6 Bxc6 bxc6 d3 Ne7 b3 Ng6 Bb2 f6|Black shuts out the bishop on b2 and prepares e5.
e4 c5 Nf3 d6 Bb5 Nc6 O-O Bd7 Re1|It guards e4, so White is ready to build with c3 and d4.
e4 c5 Nf3 d6 Bb5 Bd7 Bxd7 Qxd7 O-O Nc6|Black develops and fights for d4.
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3 O-O Nc2|The knight comes back from the edge and heads for e3 or b4, to control d5.
e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6 O-O Qc7 Qe2 d6 c4 g6 Nc3 Bg7 Nf3|A trade would help Black, who has less room. So the knight steps back and looks at e5.
e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be2 a6 O-O Nf6 Be3 Bb4 Na4|The knight leaves before it is taken and looks at b6.
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be2 Be7 O-O O-O f4 Nc6 Be3 a6 a4 Qc7 Kh1|The king leaves the diagonal from g1 to a7 before anything happens there.
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be3 a6 f3 b5 Qd2 Nbd7 O-O-O Bb7 g4 Nb6|The knight heads for c4, where it hits the queen and b2.
e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Nxc6 bxc6 e5 Nd5 Ne4|The knight avoids the trade and looks at d6.
e4 c5 Nf3 g6 d4 cxd4 Nxd4 Nc6 Nc3 Bg7 Be3 Nf6 Bc4 O-O Bb3|The bishop steps back before Black can play a fork with d5 or Na5.
e4 e6 d4|White takes the whole centre.
e4 e6 d4 d5|Black challenges e4. White has to decide: push, trade or guard.
e4 e6 d4 d5 Nc3|White guards e4 with the knight. That allows a pin with Bb4.
e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O|White castles first. In a level position every move counts.
e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O|Black does the same. The position is perfectly balanced.
e4 c6 d4|White takes the whole centre.
e4 c6 d4 d5|Black challenges e4 with a pawn behind to take back.
e4 c6 d4 d5 exd5|White trades and opens the position.
e4 c6 d4 d5 exd5 cxd5|Black gets a centre pawn for a side pawn.
e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3|White develops calmly. The fight is about d5.
e4 d5 exd5|White takes. Now Black chooses how to win the pawn back.
e4 d5 exd5 Qxd5|The queen takes back and stands in the middle, where White can chase her.
e4 d5 exd5 Nf6|Black leaves the pawn for a moment, so the queen is not chased.
e4 d5 exd5 Nf6 c4 e6 dxe6 Bxe6 Nf3 Qe7|The queen lines up against the white king.
e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3|White develops and keeps an eye on e5.
e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 c6|It keeps the knight off b5 and gives the queen a home on c7.
e4 d6 d4|White takes the space that Black left.
e4 d6 d4 Nf6|The knight attacks e4, so White has to guard it.
e4 d6 d4 Nf6 Nc3|White guards e4 and has a fine centre.
e4 d6 d4 Nf6 Nc3 Nbd7 g4 h6 h3 e5 Be3 c6 Nge2 b5 a3|White stops the b-pawn from hitting the knight.
e4 d6 d4 Nf6 Nc3 Nbd7 Nf3 e5 Bc4 Be7 O-O O-O a4 c6 Re1 Qc7|The queen guards e5 and clears the first row.
e4 g6 d4|White takes the whole centre. Black will attack it later.
e4 g6 d4 Bg7|The bishop looks at d4 down the long diagonal.
e4 g6 d4 Bg7 Nc3|White develops and guards e4.
e4 g6 d4 Bg7 Nc3 c5 Nf3 cxd4 Nxd4 Nc6 Be3 Nf6 Bc4 O-O Bb3|The bishop steps back before Black can hit it with d5 or Na5.
e4 Nc6 d4 d5 e5 Bf5 c3 e6 Ne2 Nge7 Ng3 Bg6|The bishop keeps its diagonal and hides behind the pawns.
e4 f6 d4|White takes the centre. The weak diagonal will still be there later.
e4 f6 Nc3 Nh6 d4 Nf7|The knight reaches its post before White’s bishop can take it on h6.
e4 g5 d4 h6 h4 gxh4 Rxh4 Bg7 Nc3 d6 Be3 Nf6 Rh1|The rook goes home. Its work is done: Black’s kingside is torn open.
d4 d5 Nf3|White develops and keeps the plan secret.
d4 d5 Nf3 Nf6|Black develops and controls e4.
d4 d5 Nf3 Nf6 e3 e6|A solid centre, but the bishop on c8 is shut in now.
d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 O-O Bd6 Bb2 O-O a3 b6 Ne5 Bb7 Nd2 Ne7|The knight heads for f5 or g6, and the bishop on b7 gets a view of e4.
d4 d5 c4|The Queen’s Gambit. White hits d5 from the side.
d4 d5 c4 e6|Black holds d5 with a pawn. The bishop on c8 pays the price.
d4 d5 c4 c6|Black holds d5 and keeps the bishop on c8 free.
d4 d5 c4 c6 Nf3|White develops. Taking on d5 would only help Black.
d4 d5 c4 c6 Nf3 Nf6|Black guards d5 once more.
d4 d5 c4 c6 Nf3 Nf6 Nc3|White presses on d5 again.
d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6|Black closes the chain with the bishop already outside.
d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Qc2 Bd6 Be2 O-O O-O dxc4 Bxc4 b5 Be2 Bb7 Rd1|The rook stands opposite the black queen and supports the push e4.
d4 d5 c4 c6 Nf3 Nf6 Nc3 a6 c5 Nbd7 Bf4 Nh5 Bd2 Nhf6 Rc1|The rook stands behind the c-pawn and waits for the file to open.
d4 d5 c4 e6 Nc3|White presses on d5.
d4 d5 c4 e6 Nc3 Nf6|Black guards d5 and develops.
d4 d5 c4 e6 Nc3 Nf6 Bg5|White pins the knight that guards d5.
d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3|White makes room for the other bishop.
d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3|White finishes the kingside before anything opens.
d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4|White keeps the pin.
d4 d5 c4 e6 Nc3 Nf6 Nf3|White develops and keeps the bishop’s plans open.
d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7|Black breaks the pin and gets ready to castle.
d4 d5 c4 e6 Nc3 c5|The Tarrasch. Black attacks d4 and accepts a lonely pawn for active pieces.
d4 d5 c4 e6 Nc3 c5 cxd5|White wants Black to end up with a lonely pawn on d5.
d4 d5 c4 e6 Nc3 c5 cxd5 cxd4 Qxd4 Nc6 Qd1 exd5 Qxd5 Bd6 Qd1|The queen goes home before she is chased again.
d4 Nf6 Nf3|White develops and keeps the c-pawn’s plans secret.
d4 Nf6 Nf3 e6 Bg5 c5 e3 Qb6 Qc1 Ne4 Bf4|The bishop steps out of the attack.
d4 Nf6 c4|White takes space and more of the centre.
d4 Nf6 c4 e6|Black keeps every plan open: Bb4, d5 or b6.
d4 Nf6 c4 e6 Nf3|White avoids the Nimzo-Indian pin.
d4 Nf6 c4 g6|The bishop goes to g7. White gets the centre, Black will attack it.
d4 Nf6 c4 g6 Nc3|White prepares e4.
d4 Nf6 c4 g6 Nc3 Bg7|The bishop looks down the long diagonal at d4.
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6|Black stops e5 and prepares to hit back in the centre.
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O|Black castles. White will go for that king.
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3|White holds d4 and prepares Qd2.
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 Nc6 Nge2 a6 Qd2 Rb8|The rook supports b5, Black’s play on the other wing.
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 c5 dxc5 dxc5 Qxd8 Rxd8 Bxc5 Nc6 Nd5|The knight jumps into the hole and looks at c7 and e7.
d4 Nf6 c4 c5|Black hits d4 from the side at once.
d4 Nf6 c4 c5 d5|White gains space. The pawn on d5 cramps Black.
d4 Nf6 c4 e5|The Budapest. Black gives a pawn and wins it back with the knight.
d4 Nf6 c4 Nc6 Nf3 e6 a3 d6 Nc3 g6 e4 Bg7 Be2 O-O O-O Re8|The rook supports the push e5.
d4 Nf6 c4 c5 d5 e5 Nc3 d6 e4 Be7 Nf3 O-O Be2 Ne8 O-O g6|It makes room for the knight on g7 and prepares f5.
d4 Nf6 c4 c5 d5 e5 Nc3 d6 e4 Be7 h3 O-O Nf3 Na6 g4 Nc7|The knight supports b5, Black’s break on the queenside.
d4 Nf6 c4 c5 d5 e5 Nc3 d6 e4 Be7 h3 O-O Nf3 Ne8 Bd3 g6|Black prepares f5 with a knight on g7 behind it.
d4 f5 c4|White takes more of the centre.
d4 f5 c4 Nf6|The knight helps to control e4.
d4 f5 c4 Nf6 g3 e6|Black can now choose between a wall with d5 and a flexible d6.
d4 f5 c4 Nf6 g3 e6 Bg2|The bishop looks at e4 and d5 from far away.
d4 f5 c4 Nf6 g3 e6 Bg2 d5 Nf3 c6 O-O Bd6 b3 Qe7|Black stops Ba3, which would trade the good bishop.
d4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6 Nc3 a5 Re1|White prepares e4.
d4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6 Nc3 a5 Re1 Ne4 Qc2 Nxc3 Qxc3 Bf6|The bishop looks towards the queen down the long diagonal and supports e5.
d4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6 Nc3 Ne4 Qc2 Nxc3 Qxc3 Bf6|The bishop looks towards the queen down the long diagonal and supports e5.
d4 e6 c4|White takes the whole space, and Black still hides the plan.
d4 e6 c4 Bb4 Nc3 c5 d5 Bxc3 bxc3 Qa5 Bd2 Nf6 f3|White guards e4 and wants to build a big centre.
d4 d5 c4 dxc4 Nf3 a6|Black prepares b5 to hold on to the pawn.
d4 Nf6 Nc3 d5 Bg5 Nbd7 f3|White prepares e4 with a pawn behind it.
d4 Nf6 Nf3 g6 Nc3 d5 Bf4 Bg7 Nb5|Knight and bishop attack c7 together.
d4 Nf6 Nf3 g6 Nc3 d5 Bf4 Bg7 Nb5 Na6 e3 O-O Be2 c6 Nc3 Nh5 Be5|The bishop steps into the centre and offers a trade.
e4 d6 d4 Nf6 Nc3 Nbd7 Nf3 g6 Be2 Bg7 O-O O-O Re1 e5 Bf1|The bishop clears the file for the rook behind it.
d4 b5 e4 Bb7 Bxb5 Bxe4 Nf3 e6 O-O Nf6 Nc3 Bb7|The bishop steps back and keeps the long diagonal.
d4 Na6 e4 c6 Nf3 d5 e5 Bg4 Be2 e6 O-O Nc7|The knight leaves the edge and supports c5 and b5.
d4 Nc6 d5 Nb8 e4 d6 Nf3 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Re1|The rook backs up e4 and prepares e5.
b4 e5 Bb2 Bxb4 Bxe5 Nf6 c4 O-O Nf3 Nc6 Bb2|The bishop has to move a third time.
`);

export const MEET = lines(`
italian|The Italian looks harmless, but it builds up slowly. Take your share of the centre, develop to good squares, and wait for White to push d4.
ruy|White wants to squeeze you. Chase the bishop when it is time, hold e5 like a rock, and play on the queenside.
scotch|White opens the centre early, so your pieces get free as well. Attack e4 and do not let White settle.
fourknights|Nothing to fear here. Copy the good moves, and be the first to break the symmetry with d5.
friedliver|This is the attack that scares every beginner. Learn one move, Na5, and you will look forward to it.
evans|White gives a pawn for time. Take it, give something back at the right moment, and the attack runs dry.
vienna|White hopes you will let f4 come for free. Hit back with d5 and you are fine.
kingsgambit|Two kings are open in this one, not just yours. Take the pawn and strike in the centre.
danish|White offers two pawns for open lines. You do not have to be greedy: d5 solves everything.
alapin|White wants a big centre with c3 and d4. You strike before it is finished.
queensgambit|It is no real gambit, so do not cling to the pawn. Hold d5 and free yourself with c5.
london|White plays the same moves against everything. So prepare one good setup: c5, Bd6, and an eye on b2.
catalan|The bishop on g2 is the whole point of this opening. Take on c4 and put your own bishop against it.
trompowsky|The bishop left the queenside early. Remember that, and hit b2 and d4.
english|White leaves the centre to you for a moment. Take it.
reti|White waits and hopes you will overreach. A solid c6 gives that bishop on g2 a wall to look at.
kia|White will attack your king with the same plan every time. Be quicker on the queenside.
earlyqueen|Curious how it feels from the other side? Here you are the one with the queen. Do not expect too much.
petrov|Black copies you, so use the extra move. A little space and quick development are enough.
philidor|Black plays small. Take the space that is offered and develop with ease.
najdorf|The favourite of champions, so come with a plan. Castle long, send the g-pawn, and do not look back.
dragon|That bishop on g7 breathes fire. Trade it, open the h-file, and be fast.
french|Black will attack your chain at d4. Guard it well, and the space is yours.
carokann|Black is solid, but a little slow. Take space and make that bishop on f5 uncomfortable.
scandinavian|The black queen comes out early. Every move that chases her is a gift to you.
pirc|Black lets you have the centre and hopes to break it. Build it, guard it, then push.
alekhine|The knight wants you to run after it. Take the space, but do not push more than you can guard.
qgd|Rock solid, says everyone. So go for the plan that works: trade on d5 and attack on one side.
slav|Black will take on c4 and try to keep the pawn. Play a4 at the right time and you get it back.
kingsindian|Black gives you the centre and then goes for your king. Be quicker on the queenside.
nimzo|That bishop on b4 wants to break your pawns. Let it go, and use your two bishops.
queensindian|A fight over the square e4. Put your own bishop on g2 and the balance tips your way.
grunfeld|Black hands you a big centre and starts shooting at it. Hold d4 and it becomes a weapon.
dutch|The f-pawn has moved, so the king has a draught. Fianchetto, castle, and aim for e4.
benoni|You have the centre, Black has the queenside pawns. Push e5 before those pawns wake up.
benko|A pawn is a pawn. Take it, tuck your king away, and stay patient.
cow|Be polite to the cow, but take the grass. The centre is yours, and h5 bothers that knight on g3.
bongcloud|White is teasing you. Do not get angry, get central: open lines and the king will regret it.
alien|A knight lands on f7. Stay calm, take it, and walk your king to safety.
stafford|This one lives on traps. Learn two quiet moves, Be2 and c3, and it is simply a pawn for you.
englund|There is one trap, and now you will know it. After that it is a free pawn.
halloween|Boo! A knight for a pawn. Give a little back at the right moment and you are winning.
tennison|White wants you to grab and get hit on f7. Answer with e5 and turn the tables.
nakhmanson|The bait is on c3. Leave it there and you are fine.
cochrane|You get a knight, White gets a big centre. Hide your king on g7, and the knight decides.
fishingpole|That knight on g4 is bait on a hook. Look at it, smile, and do not take it.
shilling|If a pawn looks too free, ask why. Just trade the knight and you are better already.
elephant|Black gives a pawn for quick play. Take it and answer with solid moves.
latvian|Black opens the king on move two. Take, develop, and the attack comes from you.
grob|The g-pawn is looking for trouble. Take the centre and guard the long diagonal.
hippo|A wall of small pawns. Do not run into it. Take space everywhere and let Black choke.
fantasy|White holds the centre with a shaky pawn on f3. Open it at once, while the king has a draught.
bishops|A bishop on c4 and no knight in sight. So c6 and d5 come with time to spare.
centregame|White’s queen comes out too early. Every knight move wins time.
ponziani|White prepares a big centre. Strike before it stands, with Nf6 or d5.
scotchgambit|White leaves a pawn and wants your king. The answer is a counterpunch: d5.
smithmorra|You will be a pawn up and under fire. Develop carefully, castle, and it is yours.
closedsicilian|White builds slowly for a kingside attack. Take space on the queenside and get there first.
grandprix|White wants f5 and mate. Hit the centre early and the attack has no time.
caroadvance|White takes space and hunts your bishop. Give it a home and attack the chain with c5.
frenchadvance|The chain looks strong, but its foot is on d4. Kick it there, again and again.
jobava|That knight wants to jump to b5. One small pawn move takes the fun out of it.
colle|White points everything at h7. Get your bishop out first and the whole plan falls flat.
torre|The bishop went to g5, so who guards b2? Ask that question with your queen.
stonewall|A wall is strong from the front. So go around it: attack from the side with c5.
blackmar|White gives a pawn for a fast attack. Take it, build a solid house, and enjoy the extra pawn.
bird|A Dutch with an extra move. Develop simply, and keep the square e5 under control.
larsen|White fights for the centre from far away. Take it with two pawns and hold it.
orangutan|The ape grabs space on the wing. You take the middle and develop faster.
sveshnikov|Black leaves a hole on d5. Put a knight there and never let go.
accelerated|Black plays g6 too soon to stop you from c4. Take the bind and squeeze.
kan|Flexible, but slow. Take space with c4, castle, and make every black move a hard one.
czechpirc|Black stays small and waits. Take three centre pawns and get your pieces behind them.
modern|You get the whole centre. Guard it with Be3 and f3, then send the h-pawn.
nimzowitsch|The knight on c6 blocks its own c-pawn. Push e5 and Black has trouble breathing.
owen|One bishop against your whole centre. Guard e4 properly and that bishop looks at a stone.
stgeorge|The dragon is on your side this time. Take the centre, guard it, and attack b5.
qga|Black took the pawn, but cannot keep it. Take the centre and it comes back by itself.
semislav|A tough nut. Keep it simple: Qc2, castle, and push e4 when all is ready.
tarrasch|Black accepts a lonely pawn. Block it, attack it, and trade the pieces that guard it.
chigorin|Black fights with pieces, not pawns. Take the centre and the two bishops.
bogo|A check, a trade, and then a calm game. You keep more space.
budapest|The knight will win the pawn back. Let it, and keep the better position.
albin|The pawn on d4 is a thorn. Do not touch it with your e-pawn, but surround it.
ruyexchange|White broke your pawns, but gave you two bishops. Open lines and make them count.
threeknights|White is quiet, so take the centre with d5 and you have nothing to fear.
goring|You can take the pawn and suffer, or answer d5 and have a good time. I know what I would do.
belgrade|A surprise jump to d5. Do not grab anything: develop, castle, and it is over.
alapinopening|White’s knight blocks its own bishop. Take the centre before White sorts that out.
konstantinopolsky|White plays slowly, so you get to play d5 first. Enjoy it.
tayler|White plays like Black here. So play like White: take the centre.
portuguese|That bishop came too early. Chase it with c6 and build a centre with d5.
dresden|The pawn on c4 left a hole on d4. Point your pieces at it.
kingsbishop|Everybody gives the check on h4. You will do something better: hit back in the centre.
muzio|White gives you a whole knight. Take it, keep breathing, and bring out your pieces.
urusov|There is a second pawn on offer, and it is poisoned. Develop first and you are fine.
wayward|Someone wants to mate you in four moves. Guard, block, develop, and then the queen is in trouble.
jerome|Two pieces for free. Just step aside with your king and count them.
irish|Yes, the knight is really free. Take it and get your pieces out.
rossolimo|White avoids the big fight and wants your pawns broken. Take back towards your bishop and be patient.
moscow|A check to spoil your fun. Trade the bishops and play your Sicilian anyway.
chekhover|The queen sits in the middle. Attack her with a developing move and get your two bishops.
winggambit|A free pawn, if you follow up well. Take it and strike with d5 at once.
czerniak|That bishop on b2 lives on an open diagonal. Close it with e5.
frenchtarrasch|No pin this time, so play c5 at once. You will get a lonely pawn and very lively pieces.
frenchexchange|White opened the door for your bad bishop. Develop, copy, and look for your chance.
panov|White wants open lines and a lonely d-pawn. Block it with a knight and trade pieces.
caroexchange|White hopes for a quiet edge. Prepare e5 and there is none.
veresov|White’s knight blocks its own c-pawn. So you can play c5, and White cannot.
collezukertort|Two bishops stare at your king. Put a knight on e4 and they see nothing.
barry|Do not wait for the h-pawn. Hit the centre with c5 right away.
levitsky|Kick the bishop, then look at b2. White has already moved the guard away.
kidsamisch|White prepares to storm your king. Open the long diagonal first, even if it costs a pawn.
zukertort|White keeps all the secrets. Take the centre and make them talk.
twoknights|Black wants you to play Ng5 and jump into theory. Play d3 and keep the better game.
berlin|The famous wall. Do not run into it: keep the queens on and play slowly.
openspanish|That knight on e4 looks proud. Go after it with Nbd2 and Bc2.
marshall|You get a pawn and a storm. Hold on tight, make the exact moves, and the pawn is yours.
schliemann|Black opens the f-file and the king with it. Stay solid and use the light squares.
birddefence|Trade the knight, then attack the pawn that is left on d4.
ruyclassical|The bishop on c5 is a target. Prepare d4 and win time against it.
rousseau|The f-pawn left home, and your bishop is looking right at the hole. Open the centre.
traxler|Black wants you to take with the knight. Take with the bishop and spoil the party.
falkbeer|Never take on e5 here. Take on d5, develop, and castle quickly.
frankenstein|You could take part in a horror story. Or you trade queens and have a pleasant day.
lion|It purrs until you attack too early. Take space, stop b5, and wait.
pterodactyl|A strange bird with one idea on c3. Push d5 and it has nowhere to fly.
scandimodern|Black wants to win time later. Build the centre first and chase the knight when you are ready.
icelandic|You are two pawns up for a moment. Trade the queens and the ice melts.
scandiqd6|The queen stands better here than on a5, but she is still a target. Look for Ne5 and Bf4.
winawer|Black gives a good bishop to break your pawns. Use the dark squares it leaves behind.
frenchrubinstein|Solid and a little passive. You have more space, so castle long and attack.
taimanov|Flexible and dangerous on the c-file. Castle long, guard e4, and run on the kingside.
classicalsicilian|Black shows no weakness yet. Pin the knight, castle long, and look at d6.
scheveningen|A small, tough centre. Keres had the cure: push the g-pawn at once.
fourknightssicilian|Black develops fast. Trade on c6 and push e5, and those pieces get in each other’s way.
kalashnikov|Black gives you d5 for good. Grip it with c4 and bring both knights around.
okelly|A trap for people who always play d4. So do not. Play c3 and have a laugh.
nimzowitschsicilian|Black invites you to push. Accept, and build the centre behind it with c3 and d4.
hyperaccelerated|Black is in a hurry to reach g7. Take back with the queen and attack the rook in the corner.
cambridge|One careless move and you lose a piece. The careful one is Nd2.
laskerdefence|Black wants to trade everything. Keep the better pieces and the open file.
ragozin|Black pins and waits. Trade on d5, answer with your own pin, and stay solid.
semitarrasch|Black lets you build a proud centre. Do it, and push the d-pawn when your rooks are behind it.
baltic|The bishop left b7 alone. A check on a4 will remind Black of that.
austrian|Black copies you on move two. That never works for long: take, develop, and win time.
marshalldefence|Black guards d5 with the wrong piece. Take, and then the centre is yours.
chebanenko|Black waits for you to commit. Guard c4 and develop. There is no hurry.
schara|You will have a pawn and a few uneasy moves. Get castled, and the pawn is what remains.
oldindian|Solid, but cramped. Keep the tension in the centre: it hurts Black, not you.
blackknightstango|Two knights dance around your centre. Stop e5 and they run out of music.
blumenfeld|Black offers a wing pawn for the centre. Decline, pin the knight, and head for c4.
czechbenoni|Everything is closed, so the one with more space can take time. That is you.
fajarowicz|All of Black’s tricks begin with a check on b4. So play a3 and take the pawn.
neogrunfeld|Take on d5 and build the centre with e4. Then the passed pawn does the work.
marienbad|A calm opening for calm people. Take space, and look at the pawn on d7.
stonewalldutch|A wall with holes on the dark squares. Trade the dark bishops and walk through.
classicaldutch|Black dreams of e5. You get there first with e4.
englishdefence|Black gives you everything and shoots at it. Guard e4 twice and march on.
kangaroo|A check on move two. Block with the knight, and you get two bishops.
mikenas|Kick the knight around with your pawns. Every jump gives you more space.
englishrat|Black hopes you trade queens. Keep them, and use the hole on d5.
wade|A pin before there is anything to pin. Take the centre and chase the bishop with your pawns.
oldbenoni|Your c-pawn is still at home, and that is good news: a knight will land on c4.
vangeet|A knight on c3 asks for trouble. Give it some with d5 and d4.
hungarian|White hands you the centre. Say thank you and take it.
vantkruijs|A shy little move. Take your space and develop as if nothing happened.
mieses|White wants to play your opening. Then you play White’s.
saragossa|White prepares d4 slowly. You have time to take the centre as well.
anderssen|White passed the turn to you. So you are White now, more or less.
clemenz|One wasted move for White. Use it in the centre.
ware|The a-pawn runs, the centre waits. Take it.
kadas|The h-pawn looks fierce, but it only weakens White. Play in the middle.
barnes|If White follows up with g4, you will win in two moves. If not, take the centre.
sodium|A knight on the edge can be taken at the right moment. First, the centre.
amar|The knight on h3 is a target for your bishop. Take the centre and keep it.
amazon|The queen came out to help e4. Hit d4 with c5 and she will have to move again.
canard|White weakened e4 on move two. Put your pieces there.
paleface|White has one idea: e4. Take the pawn and keep a solid shape.
basque|A quiet bishop move is coming. Attack d4 before it gets there.
gibbins|Someone throws a pawn at you. Pick it up and go home.
omega|A centre pawn for free. Take it, step back, and develop.
englishorangutan|White runs on the wing. Hit those pawns early and open the middle.
carr|A pawn move on the edge gives you a free turn. Spend it in the centre.
goldsmith|Loud, but hollow. Develop normally, and that h-pawn becomes a weakness.
waredefence|Black moved the wrong pawn. You are a move ahead, so open the game.
lemming|Do not rush to take the knight. First take the centre, then break the pawns.
duras|Black opens the king on move one. Take the pawn and hold it.
barnesdefence|The black king has a draught already. Develop, castle, and look at e6.
friedfox|The king goes for a walk. Give it a check and open the doors.
borg|A Grob in the mirror. Break it open with h4.
gunderam|The queen blocks her own bishop. Knight to c3, and she may have to move again.
damiano|This is where the most famous sacrifice of all lives. Learn it: you will use it.
buschgass|The pawn is free if you guard f2. Take it and put the queen on f3.
polishdefence|Black takes the wing, you take the centre. Then hit b5 with a4.
australian|A knight on the edge and a pawn move ahead for you. Take the centre.
montevideo|Black gave you three free moves. Spend them well.
vulture|The knight jumps into your camp without a friend. Chase it, and gain a move each time.
dory|That knight on e4 has no pawn behind it yet. Ask it to leave.
`);

// Stock phrases and other ways to say them. Every one is true whenever the first one is.
const SAME = {
  'It takes space in the centre.': ['A pawn in the centre gives the pieces room.', 'It claims a share of the centre.', 'It fights for the centre squares.'],
  'It brings the king to safety and the rook into play.': ['The king is safe, and the rook comes closer to the centre.', 'Castling: two good moves in one.', 'King to safety first. Everything else can wait.', 'The king leaves the middle, and the rook wakes up.'],
  'It supports the centre and opens a line for a bishop.': ['A solid move that also gives a bishop its road.', 'It holds the centre and lets a bishop out.', 'The centre gets support, and a bishop can come into play.'],
  'It trades pawns.': ['The pawns come off, and the position opens a little.', 'A trade of pawns. New lines open for the pieces.'],
  'It clears the way to castle and develops the bishop to e7.': ['A modest square, but now the king can castle.', 'The bishop makes way, and castling is next.'],
  'It clears the way to castle and develops the bishop to e2.': ['The bishop makes room, and the king can castle.', 'A quiet square for the bishop. Castling comes next.'],
  'It clears the way to castle and develops the bishop to g7.': ['The bishop takes the long diagonal, and the king can castle.', 'Out to the long diagonal, and castling is next.'],
  'It clears the way to castle and develops the bishop to d3.': ['The bishop looks towards the kingside, and castling is next.', 'A good square for the bishop, and the king can castle.'],
  'It develops the knight to f6.': ['The knight comes to its natural square.', 'A knight on f6 guards the kingside and watches the centre.'],
  'It develops the knight to f3.': ['The knight comes to its natural square.', 'A knight on f3 guards the kingside and watches the centre.'],
  'It develops the knight to c3.': ['The other knight joins and looks at the centre.', 'Another piece comes out and watches d5 and e4.'],
  'It develops the knight to c6.': ['The other knight joins and looks at the centre.', 'Another piece comes out and watches d4 and e5.'],
  'It builds a broad centre.': ['Two pawns side by side control a lot of squares.', 'Now there is a full centre on the board.'],
  'It makes room for the bishop on g7.': ['The bishop gets the long diagonal.', 'The bishop will go to g7 and look down the long diagonal.'],
  'It gains space on the kingside.': ['The pawn takes room on the kingside.', 'More space on the kingside, and the pieces behind it can breathe.'],
};
export function vary(text, seed) { // the same words for the same moves every time
  const other = SAME[text]; if (!other) return text;
  let n = 7; for (const c of seed) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  const k = n % (other.length + 1); return k ? other[k - 1] : text;
}
