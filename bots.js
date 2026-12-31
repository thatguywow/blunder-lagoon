// The opponents: how strong they play, how they like to play, how they look and what they say.
// Used by the server (strength) and the page (everything else). All characters are made up.
//
// play: { stray } is the share of loose moves. The others are sound at a glance, `look` moves deep
// (2 unless given), and can overlook what comes after (chooseMove in stockfish.js). { elo } uses
// Stockfish's own limit, {} is full strength. Character comes from style.js:
//   lines    openings known by heart, as White (w) and as Black (b)
//   plan     moves they like to make in the first twelve moves, whatever you do
//   style    how much they like a kind of move, in centipawns: capture, check, a piece, `storm` (pawns
//            running at your king), `tidy` (no broken pawns) or a kind of fact from commentary.js
//   sense    how much they care about development, the centre and a safe king
//   ahead, behind   what changes when they are two pawns or more up or down
//   late     how they play endgames without queens
// What `about` and the lines claim must follow from these.
// Ratings are meant as chess.com rapid ratings. The settings weigh two things: how much winning
// chance people of that rating gave away per move in 360 public games, and that each bot beats the
// one before it (tools/ladder.js). tools/measure.js compares more than that.
//
// Lines: hello is for somebody new. again is for a rematch right away (after you won, the bot won, a
// draw). back, won (the bot won the last game), lost, streak (you won {n} in a row), mine (the bot
// did), forks (you won a piece with a knight fork {times}) and mate (your {p} ended the last game) are
// for somebody they remember (memory.js). sig is said after their favourite kinds of move, behind and
// ahead when the game turns. gift is what you get for beating them: a picture (gifts.js) and words.
export const GROUPS = [
  { id: 'new', name: 'New to chess', note: 'Friendly first opponents that hang pieces' },
  { id: 'casual', name: 'Casual', note: 'Know the basics and punish some mistakes' },
  { id: 'club', name: 'Club players', note: 'Solid, with a plan' },
  { id: 'expert', name: 'Experts', note: 'Few mistakes, good tactics' },
  { id: 'master', name: 'Masters', note: 'Bring your best' },
];
export const BOTS = [
  { id: 'pip', name: 'Pip', group: 'new', rating: 300, mood: 'sweet', about: 'Learned the rules last week. The queen comes out first, and whatever can be taken gets taken.',
    play: { stray: 1, style: { queen: 120, capture: 300, check: 200 }, plan: { w: 'e4 Qh5 Qf3 Qg4 Bc4', b: 'e5 Qf6 Qh4 Qg5 Bc5' },
      lines: { w: ['e4 e5 Qh5', 'e4 e5 Qf3', 'e4 c5 Qf3', 'e4 d5 Qf3'], b: ['e4 e5 Nf3 Qf6', 'e4 e5 Bc4 Qh4', 'e4 e5 Nc3 Qg5', 'd4 d5 c4 Qd6'] } },
    face: { bg: '#f2b84b', skin: '#f3c9a5', hair: '#8a4b22', cut: 'cap', cap: '#d8483e', top: 'tee', cloth: '#3f7fbf', cheeks: 1 }, gift: ['star', 'a gold star sticker'],
    hello: ['Hi! Which way do the horses go again? Just kidding. I think.', 'Yay, a game! I brought a snack.'],
    again: ['Again! Again! My queen is ready.', 'Again? Okay! I will be nice this time.', 'Again! Somebody has to win.'],
    back: ['You came back! I told everybody about you.'], won: ['I won last time! I told my whole class.'], lost: ['You won last time. My queen is still a bit sad about it.'], streak: ['That is {n} wins in a row for you. Are you a grown-up?'], mine: ['I won {n} times in a row! Is that a record?'],
    forks: ['Your horse jumped on two of my things {times}! I am watching the horses now.'], mate: ['Last time your {p} got my king. I hid him better today. Maybe.'],
    sig: { queen: ['My queen likes it outside!', 'Go, queen, go!'], capture: ['I saw something to take, so I took it!', 'Mine now! Finders keepers.'] },
    behind: ['It is fine. I still have my snack.', 'Can the queen come back? No? Okay.'], ahead: ['Look how many pieces I have!'],
    win: ['Wait, I won? I WON!', 'I have to call my grandma!'], lose: ['Aw. Can we play again?', 'You are so good! Teach me that one?'], draw: ['Nobody lost! That is the best kind.'] },
  { id: 'rosa', name: 'Nonna Rosa', group: 'new', rating: 500, mood: 'sweet', about: 'Plays between batches of biscuits. Small moves, everything protected, and the worse it gets, the harder she is to beat.',
    play: { stray: 0.78, style: { capture: -60, save: 300, cover: 200, block: 200, guard: 400, king: 300 }, plan: { w: 'e3 d3 Be2 Nf3 O-O c3 Nbd2 h3', b: 'e6 d6 Be7 Nf6 O-O Nbd7 h6' }, behind: { stray: -0.25, style: { save: 200, cover: 100, trade: -200 } },
      lines: { w: ['e3', 'd3', 'e3 e5 d3'], b: ['e4 e6', 'd4 e6', 'e4 d6'] } },
    face: { bg: '#d98a8f', skin: '#e9b891', hair: '#d9d5cf', cut: 'bun', top: 'pearls', cloth: '#7a4c79', glasses: 'round', old: 1 }, gift: ['biscuit', 'a biscuit, still warm'],
    hello: ['Sit, sit. Have you eaten? Good. Now we play.', 'My grandson says I play too slowly. We take our time here.'],
    again: ['Another one already? Wait, I put my glasses on.', 'Sit down again, dear. You nearly had me.', 'One more, while the oven is hot.'],
    back: ['There you are! I kept a plate for you.'], won: ['Last time was mine, dear. Today you eat first, then you play.'], lost: ['You beat me last time. I have been telling the neighbours.'], streak: ['{n} in a row, dear! At my age, one notices these things.'], mine: ['That is {n} for me. Do not worry, the biscuits are still free.'],
    forks: ['That horse of yours got two of my pieces at once {times}. Not in my kitchen, not today.'], mate: ['I remember your {p}. It came right up to my king without knocking.'],
    sig: { save: ['There. Now nobody is left alone.', 'I like my pieces where I can see them.'], cover: ['Everybody stays close to the table.', 'One more pair of hands in the kitchen.'], king: ['The king stays indoors. It is cold out there.'] },
    behind: ['I have cooked with less than this, dear.', 'You will have to work for this one, dear.', 'An old wall still holds.'], ahead: ['Slowly, slowly. The sauce is coming along.'],
    win: ['Do not be sad, dear. Have a biscuit.', 'Patience, that is the whole recipe.'], lose: ['Bravo! You play like my late husband. He cheated, though.', 'Well done. Now help me with the dishes.'], draw: ['A draw. Like a good soup, balanced.'] },
  { id: 'barnaby', name: 'Barnaby', group: 'new', rating: 650, mood: 'cheeky', about: 'Woodcutter. Every pawn is a tree falling forward, and he never stops to look behind it.',
    play: { stray: 0.64, style: { pawn: 130, space: 130, challenge: 100, passed: 200, storm: 200 }, plan: { w: 'e4 f4 g4 h4 f5 g5 h5 d4', b: 'e5 f5 g5 h5 d5 f4 g4 h4' }, behind: { style: { pawn: 120, storm: 150 } },
      lines: { w: ['f4', 'e4 e5 f4', 'e4 c5 f4', 'e4 e6 f4'], b: ['e4 e5 Nf3 f5', 'e4 g5', 'd4 f5', 'd4 f5 c4 g5'] } },
    face: { bg: '#6fa0a8', skin: '#eab48b', hair: '#b5532a', cut: 'short', beard: 'full', top: 'check', cloth: '#a83c32' }, gift: ['acorn', 'an acorn. Small now, a tree one day'],
    hello: ['Pawns first! They have waited long enough.', 'I have eight pawns and none of them can walk backwards. Neither can I.'],
    again: ['Right back at it? My pawns were hoping you would ask.', 'Still standing? Good. Here they come again.', 'Set them up. Somebody is going down.'],
    back: ['Back for more? The forest grew again.'], won: ['Last time my pawns ran right over you. Mind your toes.'], lost: ['You cut me down last time. I came back with a bigger axe.'], streak: ['{n} in a row! I am running out of trees.'], mine: ['That makes {n} for me. Should I leave you a pawn?'],
    forks: ['Your knight took two swings at me {times}. I have my eye on that horse.'], mate: ['Your {p} chopped down my king last time. Clean cut, I will admit.'],
    sig: { 'space challenge': ['Timber!', 'Forward! There is no other gear.', 'One step closer to your side of the board.'], passed: ['Nothing in front of that one but fresh air.', 'Off it goes, down the hill.'] },
    behind: ['Then we push harder.', 'Losing? I call it a long run-up.'], ahead: ['Chop, chop. It is going my way.'],
    win: ['Timber! Down it goes.', 'Eight pawns, one plan.'], lose: ['Fair and square. I will sharpen the axe.', 'I ran out of forest.'], draw: ['Shake on it. Both axes need sharpening.'] },
  { id: 'juno', name: 'Juno', group: 'new', rating: 800, mood: 'cheeky', about: 'Rides a skateboard and two knights. Strange openings, and forks wherever you look away.',
    play: { stray: 0.62, style: { knight: 80, fork: 500, attack: 60 }, plan: { w: 'Nc3 Nf3 b4 Bb2', b: 'Nc6 Nf6 e5' },
      lines: { w: ['b4', 'b4 e5 Bb2', 'Nc3', 'Nc3 d5 e4'], b: ['e4 Nc6', 'e4 Nc6 d4 d5', 'e4 Nf6 e5 Nd5', 'd4 Nc6 d5 Ne5', 'd4 b5'] } },
    face: { bg: '#8d7bd0', skin: '#8d5a3b', hair: '#2a1c18', cut: 'puffs', top: 'hoodie', cloth: '#f0a531' }, gift: ['horseshoe', 'a lucky horseshoe'],
    hello: ['Fair warning: my knights land on two things at once.', 'Forget the book openings. I make mine up on the way here.'],
    again: ['Rematch? Finally. My knights were getting itchy.', 'You want more forks? I have a whole drawer.', 'Again. No draws this time.'],
    back: ['You again! Good, I learned a new trick.'], won: ['I got you last time. My knights still talk about it.'], lost: ['You won last time. My knights want a rematch more than I do.'], streak: ['{n} in a row? Okay, who told you all my tricks?'], mine: ['{n} for me. Should I ride with one knight only?'],
    forks: ['You forked me with a knight {times}. That is my trick! Get your own.'], mate: ['Your {p} ended it last time. Not even a knight. Tragic.'],
    sig: { fork: ['Fork! Two for the price of one.', 'One move, two problems.', 'Pick one. I am keeping the other.'] },
    behind: ['One good fork and we are even.', 'I fell off. I will get back on.'], ahead: ['The knights are having a very good day.'],
    win: ['And she sticks the landing!', 'Told you. Two things at once.'], lose: ['Wipeout. Respect.', 'You saw every hop. Rude.'], draw: ['We both landed on our feet.'] },
  { id: 'theo', name: 'Theo', group: 'casual', rating: 950, mood: 'nerdy', about: 'Has read one opening book, twice. Develops every piece, castles, and follows the main line as long as it lasts.',
    play: { stray: 0.55, sense: 200, style: { develop: 100, king: 200 }, plan: { w: 'e4 Nf3 Bc4 O-O Nc3 d3', b: 'e5 Nc6 Nf6 Bc5 O-O d6 d5 e6 Be7' },
      lines: { w: ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3', 'e4 e6 d4 d5 Nc3', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4'], b: ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6', 'e4 e5 Nc3 Nf6', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7'] } },
    face: { bg: '#7fb069', skin: '#f0c8a4', hair: '#3b2a20', cut: 'mop', glasses: 'square', top: 'shirt', cloth: '#4a6fa5' }, gift: ['pencil', 'the pencil he takes notes with'],
    hello: ['Chapter one says: knights before bishops. I am ready.', 'I wrote my opening on my hand. It has smudged.'],
    again: ['Already? Let me find my bookmark.', 'A second sample. Good science.', 'A tie-break! The book has a page on those.'],
    back: ['Welcome back. I made flash cards.'], won: ['I won last time. I have the moves written down, in two colours.'], lost: ['I studied our last game. Page three explains where I went wrong. So do pages four to nine.'], streak: ['You have won {n} in a row. I drew a graph. It only goes one way.'], mine: ['{n} wins in a row for me. I checked the count twice.'],
    forks: ['You have forked me with a knight {times}. I gave it its own chapter.'], mate: ['Your {p} gave mate last time. I underlined it.'],
    sig: { develop: ['Development. Chapter two.', 'Every piece gets a turn before anyone goes twice.', 'The book says yes to that one.'], king: ['Castled. Chapter three, done.'] },
    behind: ['My book does not have a chapter for this.', 'I may have skipped the part about losing.'], ahead: ['The book said this would happen.'],
    win: ['I must write that one down.', 'The book works! It really works!'], lose: ['Fascinating. I would like to study how you did that.', 'I need a second book.'], draw: ['Statistically, this happens.'] },
  { id: 'mabel', name: 'Mabel', group: 'casual', rating: 1100, mood: 'calm', about: 'Gardener. Trades pieces off one by one and is at her best when only a few are left.',
    play: { stray: 0.53, sense: 200, style: { trade: 300 }, plan: { w: 'd4 Bf4 e3 Nf3 c3 Bd3 Nbd2 O-O', b: 'c6 d5 Bf5 e6 Nf6 Nbd7 Be7 O-O' }, ahead: { style: { trade: 300 } }, behind: { style: { trade: -450 } }, late: { look: 9, stray: 0.15 },
      lines: { w: ['d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3', 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3', 'd4 d5 Bf4 c5 e3 Nc6 c3'], b: ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5', 'e4 c6 d4 d5 exd5 cxd5', 'e4 c6 d4 d5 e5 Bf5', 'd4 d5 c4 c6 cxd5 cxd5', 'd4 d5 Nf3 Bf5'] } },
    face: { bg: '#a7bf7a', skin: '#c98d62', hair: '#5a3825', cut: 'bob', top: 'apron', cloth: '#4f7d4f', cheeks: 1 }, gift: ['sunflower', 'a sunflower from her garden'],
    hello: ['Good games grow slowly. Your move when you are ready.', 'Lovely day for it. Shall we?'],
    again: ['Straight back in? All right. I only just put the kettle on.', 'Another round? That is the spirit. Things grow when you keep at it.', 'We left it half done. Let us finish the row.'],
    back: ['Good to see you. The beans came up since last time.'], won: ['Last time was my harvest. Let us see what grows today.'], lost: ['You beat me last time. I went home and pulled a few weeds out of my game.'], streak: ['{n} in a row. You keep picking my best tomatoes.'], mine: ['That is {n} for me. Even good soil has a bad year. Come, sit.'],
    forks: ['You have caught me with that knight fork {times} already. I have been doing some gardening and some studying.'], mate: ['Your {p} finished it last time. I have put up a fence.'],
    sig: { trade: ['A fair trade. A little more light on the board.', 'Prune early, prune often.', 'One for one. I like it tidy.', 'Fewer pieces, more room to grow.'] },
    behind: ['A hard frost. But the roots are still there.', 'I will keep my pieces on for now.'], ahead: ['Now we trade the rest, and the garden is mine.', 'It is coming into bloom.'],
    win: ['Patience pays. Well played, though.', 'It ripened in the end.'], lose: ['You were the better gardener today.', 'Nicely done. I will compost that one.'], draw: ['We both kept our gardens tidy.'] },
  { id: 'omar', name: 'Omar', group: 'casual', rating: 1200, mood: 'cheeky', about: 'Bus driver. Gambits, pins and threats. If the position gets messy, he is right on schedule.',
    play: { stray: 0.36, sense: 150, style: { check: 100, pin: 250, fork: 250, threat: 300, attack: 120, challenge: 80, give: 150, trade: -200 }, plan: { w: 'e4 Nf3 Bc4 d4 O-O Nc3', b: 'c5 d6 Nf6 g6 Bg7 O-O Nc6' }, behind: { style: { attack: 150, check: 100 } },
      lines: { w: ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', 'e4 c5 d4 cxd4 c3', 'e4 e5 f4'], b: ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6', 'd4 Nf6 c4 c5 d5 b5', 'd4 Nf6 Nf3 c5'] } },
    face: { bg: '#4f86b8', skin: '#a9693f', hair: '#1e1614', cut: 'fade', beard: 'moustache', top: 'collar', cloth: '#26384d' }, gift: ['ticket', 'a free ride on line 12'],
    hello: ['All aboard! Next stop, your king.', 'I have twelve minutes until my shift. Plenty.'],
    again: ['Return ticket? Lovely. This one goes express.', 'Missed your stop? Next bus leaves right now.', 'Same route, new driver. No, wait, it is me again.'],
    back: ['Hop on! Same seat as last time?'], won: ['Last time I got you there on time. Checkmate Street, was it?'], lost: ['You beat me last time. I took a new route today.'], streak: ['{n} in a row. You should be driving.'], mine: ['{n} for me. You keep getting on the wrong bus.'],
    forks: ['Your knight blocked two lanes at once {times}. I am checking my mirrors.'], mate: ['Your {p} stopped me cold last time. I still hear the brakes.'],
    sig: { pin: ['Nobody leaves their seat now.', 'That one is parked. Permanently.'], fork: ['Two stops at once!'], threat: ['Hold on tight, sharp corner!', 'Next stop is a big one. Look up.'], give: ['This is where it gets bumpy.', 'Free ride. Well, almost.'] },
    behind: ['We are running late. Time to step on it.', 'I know a shortcut. It is a bit dangerous.'], ahead: ['Right on schedule.'],
    win: ['End of the line, my friend.', 'Please exit through the rear door.'], lose: ['You missed no stops today. Nice driving.', 'You drove, I watched.'], draw: ['Traffic both ways. Draw it is.'] },
  { id: 'ingrid', name: 'Ingrid', group: 'casual', rating: 1300, mood: 'stern', about: 'School teacher. Takes the good squares first, stops your plan before it starts, and then squeezes.',
    play: { stray: 0.34, sense: 200, style: { luft: 200, outpost: 250, space: 120, file: 200, double: 200, cover: 120, save: 100, attack: 40 }, plan: { w: 'd4 c4 Nc3 Nf3 e3 Bd3 O-O Rc1 h3 a3', b: 'e6 d5 Nf6 Be7 O-O c5 h6 a6' }, ahead: { stray: -0.06, style: { trade: 150 } },
      lines: { w: ['d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3', 'd4 Nf6 c4 e6 Nc3 Bb4 e3', 'd4 d5 c4 c6 Nf3 Nf6 e3'], b: ['e4 e6 d4 d5 Nc3 Nf6', 'e4 e6 d4 d5 e5 c5 c3 Nc6', 'e4 e6 d4 d5 exd5 exd5', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O'] } },
    face: { bg: '#b9a184', skin: '#f2cfb3', hair: '#e0bf6e', cut: 'braid', glasses: 'round', top: 'turtle', cloth: '#6b2f3a' }, gift: ['apple', 'the apple from her desk'],
    hello: ['Pencils down. Pieces up.', 'Before you move, ask what I want. I will be asking what you want.'],
    again: ['A second test, at once? I approve.', 'Good. We repeat it until it works.', 'Unfinished work. Sit.'],
    back: ['You are on time. Good. Take your seat.'], won: ['I won last time. I trust you did your corrections.'], lost: ['You won last time. I have corrected my own work.'], streak: ['{n} wins in a row. I may have to move you up a class.'], mine: ['{n} for me. We will repeat this lesson until it stays.'],
    forks: ['A knight fork, {times}. I have written it on the board, and I will not need a third lesson.'], mate: ['Your {p} gave mate last time. I should have stopped it three moves earlier.'],
    sig: { luft: ['No. You may not go there.', 'One small move, and that square is closed.'], 'outpost file double': ['A good square, and it is taken.', 'Sit still. I am improving my position.'] },
    behind: ['I have marked worse papers.', 'Quiet, please. I am thinking.'], ahead: ['Now we do this properly, step by step.'],
    win: ['See me after class. We will go over it.', 'You ran out of good squares. That is no accident.'], lose: ['Full marks. Do not let it go to your head.', 'You did your homework. It shows.'], draw: ['A fair result. Tidy work.'] },
  { id: 'priya', name: 'Priya', group: 'club', rating: 1400, mood: 'nerdy', about: 'Club treasurer. Accepts every gambit, counts every pawn and never gives one back.',
    play: { stray: 0.28, sense: 120, style: { win: 200, capture: 50, save: 100, give: -300 }, plan: { w: 'e4 Nf3 Bb5 O-O d3 Nc3', b: 'e5 Nc6 Nf6 Be7 O-O d6' }, ahead: { style: { trade: 200 } },
      lines: { w: ['e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d3', 'e4 c5 Nf3 d6 Bb5+', 'e4 d5 exd5 Qxd5 Nc3'], b: ['e4 e5 f4 exf4 Nf3 g5', 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5', 'e4 e5 d4 exd4 c3 dxc3', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6', 'e4 e5 Nf3 Nc6 d4 exd4'] } },
    face: { bg: '#e08e5b', skin: '#b87a4e', hair: '#1f1513', cut: 'long', top: 'shirt', cloth: '#2f7f79', earring: '#f5d76b' }, gift: ['cup', 'the club mug, with a chip in it'],
    hello: ['Club night! I have the good set and the bad coffee.', 'If you offer me a pawn, I will take it. It is a matter of bookkeeping.'],
    again: ['Double or nothing? The treasurer says yes.', 'You want your point back. I understand. You cannot have it.', 'Half a point is untidy. Let us fix it.'],
    back: ['Your membership is still valid. Sit down!'], won: ['Last game went in my column. Shall we update the books?'], lost: ['You are one point up on me since last time. I do not like open balances.'], streak: ['{n} wins in a row. I had to start a new page for you.'], mine: ['{n} in a row for me. The books look lovely.'],
    forks: ['Knight forks have cost me {times}. That is a line in the budget now.'], mate: ['Your {p} closed my account last time.'],
    sig: { win: ['One more for the books.', 'I never say no to free material.', 'Received with thanks. No refunds.', 'That goes in my column.'] },
    behind: ['We are in the red. I have seen worse years.', 'The balance does not look good.'], ahead: ['A healthy surplus.'],
    win: ['That goes in the club records.', 'Every pawn counted. Literally.'], lose: ['Our first board should be worried about you.', 'I will have to explain this to the members.'], draw: ['Half a point each. The books balance.'] },
  { id: 'lars', name: 'Lars', group: 'club', rating: 1550, mood: 'calm', about: 'Fisherman. Tucks his bishops into the corners, says little and waits for the bite.',
    play: { stray: 0.16, sense: 120, style: { diagonal: 150, capture: -40, attack: -40, luft: 60 }, plan: { w: 'Nf3 g3 Bg2 O-O d3 Nbd2 c3 b3 Bb2', b: 'g6 Bg7 d6 Nf6 O-O Nbd7 e5' }, late: { look: 8, stray: 0.06 },
      lines: { w: ['Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3', 'g3 e5 Bg2 d5 d3 Nf6 Nf3', 'Nf3 Nf6 g3 g6 Bg2 Bg7 O-O'], b: ['e4 d6 d4 Nf6 Nc3 g6', 'e4 g6 d4 Bg7 Nc3 d6', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6', 'd4 Nf6 Nf3 g6 g3 Bg7'] } },
    face: { bg: '#5d7f92', skin: '#eab996', hair: '#c9c2b6', cut: 'beanie', cap: '#2f4858', beard: 'full', top: 'turtle', cloth: '#d9d2c3', old: 1 }, gift: ['fish', 'a small herring. It is an honour'],
    hello: ['Calm water. Good day for a game.', 'Hm. Let us see what bites.'],
    again: ['Same water. Different bait.', 'Hm. You came back to the net.', 'Again. Good.'],
    back: ['Hm. You. Good.'], won: ['Caught you last time. Same spot today.'], lost: ['You got away last time. I mended the net.'], streak: ['{n} in a row. You are a big fish.'], mine: ['{n} for me. The water is kind.'],
    forks: ['Your knight pulled two of mine out of the boat, {times}. I tied everything down.'], mate: ['Your {p} sank me last time. Cold water.'],
    sig: { diagonal: ['Line is out. Now we wait.', 'A long diagonal. You can see far from there.'], luft: ['No hurry. Fish come to those who sit.'] },
    behind: ['Bad weather. It passes.', 'Water in the boat. I have a bucket.'], ahead: ['Something is on the hook.', 'Pull slowly.'],
    win: ['Caught one.', 'You bit. They always bite.'], lose: ['The big one got away.', 'Hm. Good catch.'], draw: ['Empty nets, both of us.'] },
  { id: 'colette', name: 'Colette', group: 'club', rating: 1700, mood: 'stern', about: 'Gallery owner. Plays the Catalan with a straight back and would rather lose a pawn than double one.',
    play: { stray: 0.1, look: 3, sense: 100, style: { tidy: 250, diagonal: 60, outpost: 80, support: 60 }, plan: { w: 'd4 c4 g3 Bg2 Nf3 O-O', b: 'c6 d5 Nf6 e6 Bd6 O-O' },
      lines: { w: ['d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2', 'd4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O', 'd4 d5 c4 c6 Nf3 Nf6 e3', 'd4 Nf6 c4 g6 g3 Bg7 Bg2'], b: ['d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6', 'd4 d5 Bf4 Nf6 e3 e6'] } },
    face: { bg: '#c9b1c9', skin: '#f3d3bd', hair: '#5b1f24', cut: 'beret', cap: '#2b2b33', top: 'stripes', cloth: '#f1eee6', lips: '#b5353f' }, gift: ['frame', 'a very small painting, already framed'],
    hello: ['Please, no ugly pawns. I have standards.', 'Every move is a brush stroke. Do not smudge.'],
    again: ['A second version? The first one was yours, I admit.', 'You wish to try a new sketch. Please.', 'The diptych. Panel two.'],
    back: ['Ah, you. I kept a wall free for this game.'], won: ['Our last game hangs in the hall. You are the one on the floor.'], lost: ['Our last game was yours. I hung it in the back room, facing the wall.'], streak: ['{n} in a row. I shall have to call it your blue period.'], mine: ['{n} for me. The collection is nearly complete.'],
    forks: ['Your knight has ruined two of my pieces in one stroke, {times}. Vulgar. Effective, but vulgar.'], mate: ['Your {p} signed the last one. In the middle of my king.'],
    sig: { 'support diagonal outpost': ['Look at that line. Clean.', 'Balance. Composition. You see?', 'That is where it belongs. The eye knows.'] },
    behind: ['A difficult period. All great artists had one.', 'Do not touch the frame. I am not finished.'], ahead: ['The picture is coming together.'],
    win: ['A finished piece. I shall frame it.', 'Not one ugly pawn. That was the point.'], lose: ['Your style is rough, but it has something.', 'I will say it once: that was beautiful.'], draw: ['Symmetry. How tasteful.'] },
  { id: 'viktor', name: 'Viktor', group: 'expert', rating: 2000, mood: 'stern', about: 'Former boxer. Goes straight for the king, with the pawns as his jab and the queen as his right hand.',
    play: { stray: 0.05, look: 4, sense: 80, style: { threat: 120, check: 60, storm: 120, aim: 100, trade: -80 }, plan: { w: 'e4 f4 Nf3 Bc4 O-O', b: 'f5 Nf6 g6 Bg7 O-O' }, behind: { style: { check: 60, storm: 80 } },
      lines: { w: ['e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2', 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4', 'e4 c6 d4 d5 e5 Bf5 h4'], b: ['d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O', 'd4 f5 c4 Nf6 Nc3 g6', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6'] } },
    face: { bg: '#8c4a43', skin: '#e2ab86', hair: '#3a3532', cut: 'bald', beard: 'stubble', top: 'tank', cloth: '#22262b' }, gift: ['glove', 'one of his old gloves'],
    hello: ['Gloves on. Hands up. Protect the king.', 'Round one.'],
    again: ['Round two. This time I keep my hands up.', 'Back on your feet. I like that.', 'No decision. We go again.'],
    back: ['You came back. Good. That takes heart.'], won: ['I knocked you out last time. Guard higher.'], lost: ['You put me down last time. I trained every day since.'], streak: ['{n} in a row. You are the champion now. I want the belt.'], mine: ['{n} for me. Get up. Again.'],
    forks: ['That one-two with the knight got me {times}. I have worked on my footwork.'], mate: ['Your {p} landed the last punch. I still feel it.'],
    sig: { threat: ['Hear that? That was the first punch.', 'Your king is standing still. Bad habit.'], aim: ['Jab.', 'I know where it hurts.'] },
    behind: ['I have been on the ropes before.', 'One punch is enough.'], ahead: ['You are breathing hard.'],
    win: ['Knockout.', 'The king went down. That is all that counts.'], lose: ['Good punch. I did not see it coming.', 'You hit harder than you look.'], draw: ['The judges call it even.'] },
  { id: 'soraya', name: 'Soraya', group: 'expert', rating: 2100, mood: 'calm', about: 'Astronomer. Plays long openings and longer plans, and sends one pawn on a very long journey.',
    play: { stray: 0.03, look: 5, sense: 80, style: { passed: 100, space: 50, support: 60 }, plan: { w: 'e4 Nf3 Bb5 O-O Re1 c3 h3', b: 'c5 d6 Nf6 a6 e5 Be7 O-O' },
      lines: { w: ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2', 'e4 e6 d4 d5 Nd2'], b: ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5', 'd4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O'] } },
    face: { bg: '#2f3e6b', skin: '#c68c61', hair: '#241a2c', cut: 'waves', top: 'jacket', cloth: '#5a6bb0', earring: '#dfe6ff' }, gift: ['planet', 'a planet. She has found several'],
    hello: ['The stars look good for one of us.', 'My plans take a few orbits. I hope you are not in a hurry.'],
    again: ['Another orbit so soon? Gladly.', 'You return at once. A very short comet.', 'The scales were level. Let us tip them.'],
    back: ['You return, like a comet. I had you in my calendar.'], won: ['Last time the sky was on my side. Let us observe again.'], lost: ['You outshone me last time. I have checked my calculations.'], streak: ['{n} in a row. That is no longer chance, that is a constellation.'], mine: ['{n} for me. The orbit seems stable.'],
    forks: ['Your knight has eclipsed two of my pieces at once {times}. I track it now, every night.'], mate: ['Your {p} brought my king down to earth last time.'],
    sig: { passed: ['One small step for a pawn.', 'It is on its way. It will take a while.', 'Far pawns arrive last, but they arrive.'], space: ['There is always more space.'] },
    behind: ['A dark phase. They end.', 'Even light needs time to get here.'], ahead: ['The path is clear now.'],
    win: ['As predicted.', 'It was written in the pawns.'], lose: ['A new star. I will name it after you.', 'I did not predict that. How wonderful.'], draw: ['Two bodies in balance.'] },
  { id: 'quill', name: 'Professor Quill', group: 'master', rating: 2400, mood: 'nerdy', about: 'Wrote four books on rook endings. Swaps the queens and hopes for a fifth.',
    play: { stray: 0, look: 8, sense: 60, style: { trade: 80, file: 40, seventh: 80, double: 40, passed: 30 }, late: { look: 13 }, plan: { w: 'd4 c4 Nc3 Nf3 Bg5 e3', b: 'e5 Nc6 Nf6 d5 e6 Be7 O-O' },
      lines: { w: ['d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 O-O Qc2', 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3', 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O', 'd4 d5 c4 c6 cxd5 cxd5 Nc3'], b: ['e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6', 'd4 Nf6 Nf3 d5'] } },
    face: { bg: '#7b6a52', skin: '#f0cdb0', hair: '#eceae6', cut: 'wild', beard: 'goatee', glasses: 'monocle', top: 'bow', cloth: '#3d3428', old: 1 }, gift: ['quill', 'the quill he wrote volume two with'],
    hello: ['Chapter one: the student sits down, full of hope.', 'Have you read my book on rook endings? You will wish you had.'],
    again: ['A second edition, so soon! I have revisions.', 'You wish to be in chapter two as well? Splendid.', 'The sequel to a draw. My publisher will be thrilled.'],
    back: ['Ah, my reader returns. Did you bring the book?'], won: ['Our last game became an example in the new edition. You are the footnote.'], lost: ['Our last game forced me to print a correction.'], streak: ['{n} losses in a row. My publisher has stopped calling.'], mine: ['{n} for me. I am running out of diagrams.'],
    forks: ['Knight forks, {times}! I write about rooks, you understand. Knights are another department.'], mate: ['Your {p} ended the last game before the ending. Most irregular.'],
    sig: { trade: ['Every trade brings us closer to my favourite subject.', 'We are nearing the ending. I can smell the ink.'], 'file seventh': ['A rook on its proper line. Volume one, page one.'] },
    behind: ['Worse, but drawn in many lines. Volume two is very comforting.', 'This would make a cruel exercise.'], ahead: ['Winning, by the method in volume three.'],
    win: ['See volume three, page two hundred and twelve.', 'And that, dear reader, is technique.'], lose: ['I shall have to write a fifth book.', 'Splendid! May I quote you?'], draw: ['A footnote, but a respectable one.'] },
  { id: 'isolde', name: 'Lady Isolde', group: 'master', rating: 2700, mood: 'stern', about: 'Has not lost at home since the drawbridge broke. Only plays openings older than the castle.',
    play: { elo: 2900, lines: { w: ['d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3', 'd4 d5 c4 c6 Nf3 Nf6 Nc3', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O'], b: ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6', 'e4 e5 Nc3 Nf6', 'd4 d5 Bf4 Nf6 e3 e6'] } },
    face: { bg: '#3f5a4c', skin: '#f5dccb', hair: '#b7b9c4', cut: 'crown', cap: '#e4b83f', top: 'ruff', cloth: '#4b2350', lips: '#8f2f45' }, gift: ['key', 'the key to the castle gate'],
    hello: ['You may approach the board.', 'The last challenger is still in the moat.'],
    again: ['Again? You are bold. The gate is still warm.', 'The moat again, then? As you wish.', 'The truce is over.'],
    back: ['You again. The guards let you pass this time.'], won: ['I trust the moat was not too cold last time.'], lost: ['You breached my walls last time. They have been rebuilt.'], streak: ['{n} in a row. I shall have to give you a title. Or a dungeon.'], mine: ['{n} for me. My people grow bored of the victory feasts.'],
    forks: ['A knight that serves two insults at once, {times}. I have had words with my guards.'], mate: ['Your {p} entered my throne room last time. Uninvited.'],
    behind: ['The outer wall has fallen. There are three more.', 'A queen does not retreat. She regroups.'], ahead: ['Your walls look thin from up here.'],
    win: ['Do close the gate on your way out.', 'The moat is to your left.'], lose: ['Rise. You have earned a seat at my table.', 'Lower the flag. Then raise it for our guest.'], draw: ['A truce, then. For now.'] },
  { id: 'stockfish', name: 'Stockfish', group: 'master', rating: 3500, mood: 'machine', about: 'The engine itself, holding nothing back.',
    play: {},
    face: { bg: '#3b4a54', cut: 'robot', cloth: '#8fa3ad' }, gift: ['chip', 'one of its spare chips'],
    hello: ['Engine ready. Emotions not found.', 'Position loaded. Good luck. Probability included.'],
    again: ['Rematch accepted. Cooling fans to maximum.', 'Rematch accepted. Reason unclear.', 'Rematch accepted. Seeking a decision.'],
    back: ['User recognised. Welcome back.'], won: ['Previous result: engine. Expected result today: see previous result.'], lost: ['Previous result: human. The log has been checked nine times.'], streak: ['Human wins in a row: {n}. Please contact the developers.'], mine: ['Engine wins in a row: {n}. The counter has room.'],
    forks: ['You forked two of my pieces with a knight {times}. Impossible. Searching for the error.'], mate: ['Last game ended by: your {p}. Cause unknown.'],
    win: ['Result as calculated.', 'Game over. Evaluation correct.'], lose: ['Unexpected result. Please check the power cable.', 'You have won. Rebooting.'], draw: ['Score 0.00. Acceptable.'] },
];
// The coach explains reviews and opening lessons, and plays practice games after a lesson.
export const COACH = { id: 'coach', name: 'Coach Baxter', rating: null, mood: 'coach', about: 'Your coach. Goes over your games and teaches openings.',
  play: { stray: 0.3, sense: 150 },
  face: { bg: '#35656b', skin: '#d99a6c', hair: '#55483f', cut: 'visor', cap: '#f4efe4', beard: 'stubble', top: 'track', cloth: '#c65a38' },
  hello: ['Let us put the lesson to work. Play the moves you learned.', 'Same opening, real game. I will nudge you when we leave the lesson.'], win: ['I got this one. Let us look at where it turned.'], lose: ['You beat your coach. That is how it should go.'], draw: ['A draw. Solid work from both of us.'] };
export const bot = (id) => (id === 'coach' ? COACH : BOTS.find((b) => b.id === id) || BOTS.find((b) => b.id === 'mabel'));
// How strong the player is, going by games against bots: { rating, give } or null while that says too
// little. games: [{ rating, score }], newest first, score 1, 0.5 or 0. The usual rating formula: the
// rating at which these results were to be expected. give is how far off it may well be.
export function levelFrom(games) {
  const list = games.slice(0, 30), points = list.reduce((n, g) => n + g.score, 0), hope = (r, g) => 1 / (1 + 10 ** ((g.rating - r) / 400));
  let low = 100, high = 3500; if (list.length < 5) return null;
  while (high - low > 1) { const r = (low + high) / 2; if (list.reduce((n, g) => n + hope(r, g), 0) < points) low = r; else high = r; }
  const sure = list.reduce((n, g) => n + hope(low, g) * (1 - hope(low, g)), 0), give = 400 / Math.LN10 / Math.sqrt(sure);
  return give > 200 ? null : { rating: Math.round(low / 50) * 50, give: Math.max(50, Math.ceil(give / 50) * 50), games: list.length };
}
export const range = (group) => { const r = BOTS.filter((b) => b.group === group).map((b) => b.rating); return `${Math.min(...r)} to ${Math.max(...r)}`; };
// Games saved before there were characters stored a level from 1 to 9. The easy levels were far
// stronger than their names said, so each maps to the bot of about the same measured strength.
export const FROM_LEVEL = ['ingrid', 'colette', 'viktor', 'soraya', 'priya', 'colette', 'soraya', 'quill', 'stockfish'];

// Positions to start a game from.
export const STARTS = [
  { id: 'standard', name: 'Standard', group: 'Normal chess' },
  { id: 'italian', name: 'Italian Game', group: 'Openings', moves: 'e4 e5 Nf3 Nc6 Bc4' },
  { id: 'spanish', name: 'Ruy Lopez', group: 'Openings', moves: 'e4 e5 Nf3 Nc6 Bb5' },
  { id: 'sicilian', name: 'Sicilian Defence', group: 'Openings', moves: 'e4 c5' },
  { id: 'french', name: 'French Defence', group: 'Openings', moves: 'e4 e6 d4 d5' },
  { id: 'caro', name: 'Caro-Kann Defence', group: 'Openings', moves: 'e4 c6 d4 d5' },
  { id: 'gambit', name: 'Queen’s Gambit', group: 'Openings', moves: 'd4 d5 c4' },
  { id: 'kings', name: 'King’s Gambit', group: 'Openings', moves: 'e4 e5 f4' },
  { id: 'kq', name: 'Queen against king', group: 'Endgames', fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1' },
  { id: 'kr', name: 'Rook against king', group: 'Endgames', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1' },
  { id: 'pawn', name: 'King and pawn', group: 'Endgames', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1' },
  { id: 'lucena', name: 'Rook and pawn, winning', group: 'Endgames', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1' },
  { id: 'fen', name: 'Your own position', group: 'Custom' },
];
