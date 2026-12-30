// The opponents: how strong they play, how they like to play, how they look and what they say.
// Used by the server (strength) and the page (everything else). All characters are made up.
//
// play: { stray } is the share of loose moves. The others are sound at a glance, `look` moves deep
// (2 unless given), and can overlook what comes after (chooseMove in stockfish.js). style nudges
// towards kinds of moves, in centipawns. { elo } uses Stockfish's own limit, {} is full strength.
// Ratings are meant as chess.com rapid ratings. The settings weigh two things: how much winning
// chance people of that rating gave away per move in 360 public games, and that each bot beats the
// one before it (tools/ladder.js).
export const GROUPS = [
  { id: 'new', name: 'New to chess', note: 'Friendly first opponents that hang pieces' },
  { id: 'casual', name: 'Casual', note: 'Know the basics and punish some mistakes' },
  { id: 'club', name: 'Club players', note: 'Solid, with a plan' },
  { id: 'expert', name: 'Experts', note: 'Few mistakes, good tactics' },
  { id: 'master', name: 'Masters', note: 'Bring your best' },
];
export const BOTS = [
  { id: 'pip', name: 'Pip', group: 'new', rating: 300, mood: 'sweet', about: 'Learned the rules last week. Loves moving pawns.',
    play: { stray: 0.95, style: { pawn: 60 } },
    face: { bg: '#f2b84b', skin: '#f3c9a5', hair: '#8a4b22', cut: 'cap', cap: '#d8483e', top: 'tee', cloth: '#3f7fbf', cheeks: 1 },
    hello: ['Hi! Which way do the horses go again? Just kidding. I think.', 'Yay, a game! I brought a snack.'], win: ['Wait, I won? I WON!'], lose: ['Aw. Can we play again?'], draw: ['Nobody lost! That is the best kind.'] },
  { id: 'rosa', name: 'Nonna Rosa', group: 'new', rating: 500, mood: 'sweet', about: 'Plays between batches of biscuits. Keeps things quiet.',
    play: { stray: 0.8, style: { capture: -40, pawn: 20 } },
    face: { bg: '#d98a8f', skin: '#e9b891', hair: '#d9d5cf', cut: 'bun', top: 'pearls', cloth: '#7a4c79', glasses: 'round', old: 1 },
    hello: ['Sit, sit. Have you eaten? Good. Now we play.', 'My grandson says I play too slowly. We take our time here.'], win: ['Do not be sad, dear. Have a biscuit.'], lose: ['Bravo! You play like my late husband. He cheated, though.'], draw: ['A draw. Like a good soup, balanced.'] },
  { id: 'barnaby', name: 'Barnaby', group: 'new', rating: 650, mood: 'cheeky', about: 'Brings the queen out on move two, every time.',
    play: { stray: 0.68, style: { queen: 90, check: 60 } },
    face: { bg: '#6fa0a8', skin: '#eab48b', hair: '#b5532a', cut: 'short', beard: 'full', top: 'check', cloth: '#a83c32' },
    hello: ['The queen is the strongest piece. So why wait?', 'Ahoy! Prepare for a very early queen.'], win: ['The queen does it again!'], lose: ['Next time I bring her out even earlier.'], draw: ['Shake on it. The queen needs a rest.'] },
  { id: 'juno', name: 'Juno', group: 'new', rating: 800, mood: 'cheeky', about: 'If it can be taken, she takes it.',
    play: { stray: 0.58, style: { capture: 90 } },
    face: { bg: '#8d7bd0', skin: '#8d5a3b', hair: '#2a1c18', cut: 'puffs', top: 'hoodie', cloth: '#f0a531' },
    hello: ['Fair warning: I collect pieces.', 'Whatever you leave lying around, I am keeping.'], win: ['Look at my collection!'], lose: ['You took more than I did. Rude.'], draw: ['An even swap.'] },
  { id: 'theo', name: 'Theo', group: 'casual', rating: 950, mood: 'nerdy', about: 'Keeps a ranking of his favourite knight moves.',
    play: { stray: 0.48, style: { knight: 50 } },
    face: { bg: '#7fb069', skin: '#f0c8a4', hair: '#3b2a20', cut: 'mop', glasses: 'square', top: 'shirt', cloth: '#4a6fa5' },
    hello: ['A knight in the centre reaches eight squares. Eight!', 'I wrote my opening on my hand. It has smudged.'], win: ['I must write that one down.'], lose: ['Fascinating. I would like to study how you did that.'], draw: ['Statistically, this happens.'] },
  { id: 'mabel', name: 'Mabel', group: 'casual', rating: 1100, mood: 'calm', about: 'Gardener. Trades pieces off and waits for you to slip.',
    play: { stray: 0.4 },
    face: { bg: '#a7bf7a', skin: '#c98d62', hair: '#5a3825', cut: 'bob', top: 'apron', cloth: '#4f7d4f', cheeks: 1 },
    hello: ['Good games grow slowly. Your move when you are ready.', 'Lovely day for it. Shall we?'], win: ['Patience pays. Well played, though.'], lose: ['You were the better gardener today.'], draw: ['We both kept our gardens tidy.'] },
  { id: 'omar', name: 'Omar', group: 'casual', rating: 1200, mood: 'cheeky', about: 'Bus driver. Always on schedule, always attacking.',
    play: { stray: 0.32, style: { check: 40, capture: 20 } },
    face: { bg: '#4f86b8', skin: '#a9693f', hair: '#1e1614', cut: 'fade', beard: 'moustache', top: 'collar', cloth: '#26384d' },
    hello: ['All aboard! Next stop, your king.', 'I have twelve minutes until my shift. Plenty.'], win: ['End of the line, my friend.'], lose: ['You missed no stops today. Nice driving.'], draw: ['Traffic both ways. Draw it is.'] },
  { id: 'ingrid', name: 'Ingrid', group: 'casual', rating: 1300, mood: 'stern', about: 'School teacher. Notices every loose piece.',
    play: { stray: 0.26 },
    face: { bg: '#b9a184', skin: '#f2cfb3', hair: '#e0bf6e', cut: 'braid', glasses: 'round', top: 'turtle', cloth: '#6b2f3a' },
    hello: ['Pencils down. Pieces up.', 'I expect you to check for loose pieces. I certainly will.'], win: ['See me after class. We will go over it.'], lose: ['Full marks. Do not let it go to your head.'], draw: ['A fair result. Tidy work.'] },
  { id: 'priya', name: 'Priya', group: 'club', rating: 1400, mood: 'nerdy', about: 'Club treasurer. Counts material and coffee cups.',
    play: { stray: 0.2 },
    face: { bg: '#e08e5b', skin: '#b87a4e', hair: '#1f1513', cut: 'long', top: 'shirt', cloth: '#2f7f79', earring: '#f5d76b' },
    hello: ['Club night! I have the good set and the bad coffee.', 'I keep score of everything. Ready?'], win: ['That goes in the club records.'], lose: ['Our first board should be worried about you.'], draw: ['Half a point each. The books balance.'] },
  { id: 'lars', name: 'Lars', group: 'club', rating: 1550, mood: 'calm', about: 'Fisherman. Says little, waits for the bite.',
    play: { stray: 0.14 },
    face: { bg: '#5d7f92', skin: '#eab996', hair: '#c9c2b6', cut: 'beanie', cap: '#2f4858', beard: 'full', top: 'turtle', cloth: '#d9d2c3', old: 1 },
    hello: ['Calm water. Good day for a game.', 'Hm. Let us see what bites.'], win: ['Caught one.'], lose: ['The big one got away.'], draw: ['Empty nets, both of us.'] },
  { id: 'colette', name: 'Colette', group: 'club', rating: 1700, mood: 'stern', about: 'Gallery owner. Dislikes ugly pawns.',
    play: { stray: 0.1, look: 3 },
    face: { bg: '#c9b1c9', skin: '#f3d3bd', hair: '#5b1f24', cut: 'beret', cap: '#2b2b33', top: 'stripes', cloth: '#f1eee6', lips: '#b5353f' },
    hello: ['Please, no ugly pawns. I have standards.', 'Every move is a brush stroke. Do not smudge.'], win: ['A finished piece. I shall frame it.'], lose: ['Your style is rough, but it has something.'], draw: ['Symmetry. How tasteful.'] },
  { id: 'viktor', name: 'Viktor', group: 'expert', rating: 2000, mood: 'stern', about: 'Former boxer. Openings are for warming up.',
    play: { stray: 0.05, look: 4 },
    face: { bg: '#8c4a43', skin: '#e2ab86', hair: '#3a3532', cut: 'bald', beard: 'stubble', top: 'tank', cloth: '#22262b' },
    hello: ['Gloves on. Hands up. Protect the king.', 'Round one.'], win: ['Knockout.'], lose: ['Good punch. I did not see it coming.'], draw: ['The judges call it even.'] },
  { id: 'soraya', name: 'Soraya', group: 'expert', rating: 2100, mood: 'calm', about: 'Astronomer. Sees far ahead, mostly at night.',
    play: { stray: 0.03, look: 5 },
    face: { bg: '#2f3e6b', skin: '#c68c61', hair: '#241a2c', cut: 'waves', top: 'jacket', cloth: '#5a6bb0', earring: '#dfe6ff' },
    hello: ['The stars look good for one of us.', 'I tend to think a few orbits ahead.'], win: ['As predicted.'], lose: ['A new star. I will name it after you.'], draw: ['Two bodies in balance.'] },
  { id: 'quill', name: 'Professor Quill', group: 'master', rating: 2400, mood: 'nerdy', about: 'Wrote four books on rook endings. Will mention them.',
    play: { stray: 0, look: 8 },
    face: { bg: '#7b6a52', skin: '#f0cdb0', hair: '#eceae6', cut: 'wild', beard: 'goatee', glasses: 'monocle', top: 'bow', cloth: '#3d3428', old: 1 },
    hello: ['Chapter one: the student sits down, full of hope.', 'Have you read my book on rook endings? You will wish you had.'], win: ['See volume three, page two hundred and twelve.'], lose: ['I shall have to write a fifth book.'], draw: ['A footnote, but a respectable one.'] },
  { id: 'isolde', name: 'Lady Isolde', group: 'master', rating: 2700, mood: 'stern', about: 'Has not lost at home since the drawbridge broke.',
    play: { elo: 2900 },
    face: { bg: '#3f5a4c', skin: '#f5dccb', hair: '#b7b9c4', cut: 'crown', cap: '#e4b83f', top: 'ruff', cloth: '#4b2350', lips: '#8f2f45' },
    hello: ['You may approach the board.', 'The last challenger is still in the moat.'], win: ['Do close the gate on your way out.'], lose: ['Rise. You have earned a seat at my table.'], draw: ['A truce, then. For now.'] },
  { id: 'stockfish', name: 'Stockfish', group: 'master', rating: 3500, mood: 'machine', about: 'The engine itself, holding nothing back.',
    play: {},
    face: { bg: '#3b4a54', cut: 'robot', cloth: '#8fa3ad' },
    hello: ['Engine ready. Emotions not found.', 'Position loaded. Good luck. Probability included.'], win: ['Result as calculated.'], lose: ['Unexpected result. Please check the power cable.'], draw: ['Score 0.00. Acceptable.'] },
];
// The coach explains reviews and opening lessons, and plays practice games after a lesson.
export const COACH = { id: 'coach', name: 'Coach Baxter', rating: null, mood: 'coach', about: 'Your coach. Goes over your games and teaches openings.',
  play: { stray: 0.3 },
  face: { bg: '#35656b', skin: '#d99a6c', hair: '#55483f', cut: 'visor', cap: '#f4efe4', beard: 'stubble', top: 'track', cloth: '#c65a38' },
  hello: ['Let us put the lesson to work. Play the moves you learned.', 'Same opening, real game. I will nudge you when we leave the lesson.'], win: ['I got this one. Let us look at where it turned.'], lose: ['You beat your coach. That is how it should go.'], draw: ['A draw. Solid work from both of us.'] };
export const bot = (id) => (id === 'coach' ? COACH : BOTS.find((b) => b.id === id) || BOTS.find((b) => b.id === 'mabel'));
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
  { id: 'gambit', name: "Queen's Gambit", group: 'Openings', moves: 'd4 d5 c4' },
  { id: 'kings', name: "King's Gambit", group: 'Openings', moves: 'e4 e5 f4' },
  { id: 'kq', name: 'Queen against king', group: 'Endgames', fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1' },
  { id: 'kr', name: 'Rook against king', group: 'Endgames', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1' },
  { id: 'pawn', name: 'King and pawn', group: 'Endgames', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1' },
  { id: 'lucena', name: 'Rook and pawn, winning', group: 'Endgames', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1' },
  { id: 'fen', name: 'Your own position', group: 'Custom' },
];
