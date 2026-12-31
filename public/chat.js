// What the bots say. Each has a temperament with its own lines per kind of event; greetings,
// farewells, memories and words for their favourite moves are their own (bots.js). {p} is a piece
// name. Lines only claim what the event proves.
export const LINES = {
  sweet: {
    forked: ['Oh! That horse is looking at two of mine.', 'Two at once? That is a lot of horse.'], forkedAgain: ['That horse again! I knew it.', 'I remember that kind of jump.'], same: ['The {p}! We had that one last time too.'],
    oops: ['Ooh, are you sure about that one?', 'Oh dear. It happens to everybody.', 'Hmm, I think that one had a hole in it.', 'Careful, sweetheart!'],
    nice: ['Oh, that is a lovely move!', 'Very clever!', 'I wish I had seen that coming.', 'You are good at this!'],
    took: ['I took your {p}. Sorry!', 'Your {p} looked lonely, so I took it in.', 'Oh! A {p}, for me?'],
    lost: ['Hey, my {p}! I liked that one.', 'Bye bye, {p}.', 'Oh no, not the {p}!'],
    check: ['Check! That is a check, right?', 'Knock knock, check!'], checked: ['Eek, check!', 'My poor king!'],
    castle: ['Your king has a little house now.', 'Safe and cosy. Good idea.'],
    ahead: ['Am I winning? How exciting!', 'I think this is going well for me!'], behind: ['You are really making me work.', 'I may need a hug after this game.'],
    fill: ['I like how the knights look today.', 'This is fun!', 'Take your time, dear.', 'What a pretty position.'],
    slip: ['Oops. Did I do that?', 'Hmm, that did not go where I wanted.'], undo: ['Of course you can take it back!', 'Second tries are the best tries.'], hurry: ['Tick tock! Careful with your clock.'],
    luck: ['Good luck to you too!', 'Thank you! You too!'], praise: ['Aw, thank you!', 'You are kind!'], nervous: ['A little! Are you?', 'Only my knees.'], gg: ['Good game! That was fun.', 'Thank you for playing with me!'],
    up: ['I think I am a bit ahead. Do not tell anyone!'], down: ['You are! I am trying to stay cheerful.'], even: ['It is about even. How nice!'],
  },
  cheeky: {
    forked: ['Two at once? Greedy.', 'I felt that fork.'], forkedAgain: ['That knight again! Do you train it at night?', 'You and your forks. I should have seen it.'], same: ['The {p} again? You have a type.'],
    oops: ['Is that allowed? Because I love it.', 'Thank you for your generosity.', 'Bold. Wrong, but bold.', 'I will pretend I did not see that. No, I will not.'],
    nice: ['Okay, okay. That was good.', 'Who told you about that move?', 'Rude. Strong, but rude.', 'Fine, I am impressed.'],
    took: ['One {p}, to go please!', 'Finders keepers. Nice {p}.', 'Yoink. That is my {p} now.'],
    lost: ['I was done with that {p} anyway.', 'You will pay for that {p}.', 'That {p} had a family!'],
    check: ['Check! Run, little king.', 'Boo! Check.'], checked: ['Check? On me? The nerve.', 'My king needed the exercise.'],
    castle: ['Hiding already?', 'Nice bunker. I will bring a shovel.'],
    ahead: ['I could get used to this.', 'It is going rather well over here.'], behind: ['I am letting you feel good. That is my story.', 'This is a comeback in the making.'],
    fill: ['You play, I talk. Fair deal.', 'Did you hear my knight just now? It laughed.', 'I have a plan. It is a bad plan, but it is mine.', 'Still here? Good.'],
    slip: ['That was a test. You were not supposed to notice.', 'My hand slipped. Both hands.'], undo: ['Rewind! I will allow it.', 'Funny, I do not remember that move.'], hurry: ['Your clock looks thin. Feed it some moves.'],
    luck: ['Luck? You will need more than that.', 'Save it for yourself!'], praise: ['I know, right?', 'Finally, some recognition.'], nervous: ['Me? I was born nervous. It is called style.', 'Only for you.'], gg: ['Good game! Same time tomorrow?', 'Not bad. For either of us.'],
    up: ['Me. Obviously me.'], down: ['You. Do not get used to it.'], even: ['Nobody yet. Boring, isn’t it?'],
  },
  calm: {
    forked: ['A fork. Well placed.', 'Your knight found a good spot.'], forkedAgain: ['That knight fork again. I should have known.', 'I have met that knight before.'], same: ['The {p} again. Familiar ground.'],
    oops: ['Hm. That one gives me something.', 'A loose stone in the wall.', 'Breathe. Then look again.', 'I can work with that.'],
    nice: ['Good move. Quiet and strong.', 'Yes. That is the one.', 'You saw that well.', 'I like that one.'],
    took: ['I will take the {p}.', 'The {p} goes. The game goes on.', 'Your {p} strayed a little far.'],
    lost: ['Take the {p}, then. I expected as much.', 'There goes my {p}.', 'So be it. I have others.'],
    check: ['Check.', 'Mind your king. Check.'], checked: ['Check, noted.', 'My king will step aside.'],
    castle: ['A sensible roof over the king.', 'Good. Safety first.'],
    ahead: ['The tide is turning my way.', 'I like my side of the board.'], behind: ['You have the better of it. We will see.', 'Rough weather for me.'],
    fill: ['No hurry.', 'I enjoy the quiet between moves.', 'Let the position settle.', 'One move at a time.'],
    slip: ['That was not my best.', 'I looked away for a moment.'], undo: ['Go back, look again. That is how one learns.', 'Of course.'], hurry: ['Little time left. Keep it simple.'],
    luck: ['And to you.', 'May the better plan win.'], praise: ['Thank you.', 'Kind of you to say.'], nervous: ['No. Should I be?', 'My tea is still warm, so no.'], gg: ['Good game. Thank you.', 'A pleasure.'],
    up: ['I am, a little. It can change.'], down: ['You are. Keep going steadily.'], even: ['Level, for now.'],
  },
  stern: {
    forked: ['A fork. That was my mistake.', 'Two targets. I see it.'], forkedAgain: ['Another knight fork. I was warned.', 'That knight again. Enough.'], same: ['The {p}, as last time. I have prepared.'],
    oops: ['Careless.', 'Was that the plan?', 'You did not check that one, did you?', 'I will make you regret that.'],
    nice: ['Acceptable. More than acceptable.', 'Good. Do that again.', 'So you can play.', 'Hm. Strong.'],
    took: ['Your {p}. Mine.', 'You left the {p}. I took it.', 'Protect your pieces. That was a {p}.'],
    lost: ['Enjoy the {p}. It will be your last.', 'You took my {p}. Noted.', 'The {p} was a fair price.'],
    check: ['Check. Stand up straight.', 'Check. Deal with it.'], checked: ['Check does not scare me.', 'Is that all?'],
    castle: ['The king is safe. Now do something.', 'Finally, some discipline.'],
    ahead: ['This is under control.', 'You are running out of good moves.'], behind: ['Do not celebrate yet.', 'You lead. For now.'],
    fill: ['Focus.', 'Look at the whole board.', 'What is my threat? Ask yourself every move.', 'Sit up. Think. Move.'],
    slip: ['That was beneath me.', 'It will not happen again.'], undo: ['One more chance. Use it.', 'In a tournament, that would not be allowed.'], hurry: ['Your clock is running. Decide.'],
    luck: ['Luck is for dice.', 'Prepare better, and you will not need it.'], praise: ['I am aware.', 'Hm. Thank you.'], nervous: ['No.', 'I do not get nervous. I get even.'], gg: ['Good game. Review it.', 'Respectable. Again.'],
    up: ['I am. Look at the board.'], down: ['You are. Do not relax.'], even: ['Nobody. Do something about it.'],
  },
  nerdy: {
    forked: ['A knight fork! Diagram, please.', 'Two pieces, one knight. Elegant.'], forkedAgain: ['Another knight fork. I have a list, and it grows.', 'That knight again! There is a pattern here.'], same: ['The {p} once more. Let us compare notes.'],
    oops: ['Interesting! In the sense of alarming.', 'My notes say not to do that.', 'I would put two question marks in the margin. Maybe one.', 'Curious choice.'],
    nice: ['Oh, that is textbook!', 'I am underlining that move.', 'Excellent technique.', 'You have done your reading.'],
    took: ['Adding one {p} to my column.', 'A {p}! That changes the arithmetic.', 'I collected a {p}. For science.'],
    lost: ['There goes a {p}. I shall adjust the totals.', 'My {p}! That was a carefully placed {p}.', 'Minus one {p}. Noted.'],
    check: ['Check, as theory demands.', 'Check! I love saying that.'], checked: ['Check. Let me consult my options.', 'Ah, my king has been cited.'],
    castle: ['Castling. Statistically wise.', 'The king changes address.'],
    ahead: ['The numbers lean my way.', 'My evaluation is cautiously smug.'], behind: ['The numbers are not in my favour.', 'I need a better chapter than this one.'],
    fill: ['There are more chess games than atoms in the universe we can see. This is one of them.', 'Did you know the queen used to move just one square?', 'I have a diagram about this. Several.', 'Fascinating structure.'],
    slip: ['That move needs an erratum.', 'I seem to have miscounted.'], undo: ['Revised edition! Go ahead.', 'We shall call it a correction.'], hurry: ['Your remaining time is a very small number.'],
    luck: ['Chess has no dice, but thank you!', 'And to you. May your lines be long.'], praise: ['Thank you! I practised that.', 'I can send you my notes.'], nervous: ['My pulse says yes.', 'Slightly above average.'], gg: ['Good game! Shall we analyse it?', 'A most instructive game.'],
    up: ['By my count, I am.'], down: ['By my count, you are.'], even: ['By my count, nobody. A rounding error at most.'],
  },
  coach: {
    forked: ['A fork. Now see which one is worth more.', 'Good fork. That is how a knight earns its hay.'], forkedAgain: ['Another fork. You are getting an eye for it.'], same: ['The {p} again. Good, that is how you learn it.'],
    oops: ['Stop there for a second. Look at what I can take now.', 'That one has a problem. Can you spot it?', 'Check the board again. That gave me something.'],
    nice: ['Yes! That is the move.', 'Well seen.', 'That is what I like to see.'],
    took: ['I took your {p}. Was that part of your plan?', 'There goes your {p}. Always count attackers and defenders.'],
    lost: ['You got my {p}. Now what does the position need?', 'My {p} is gone. Stay sharp.'],
    check: ['Check. Take your time and look at every way out.'], checked: ['Check. Is it part of a plan?', 'A check. Good if it gains something.'],
    castle: ['King safe. Now connect your rooks.', 'Castled. Good habit.'],
    ahead: ['I have the edge now. Look for ways to make it hard for me.'], behind: ['You are doing well here. Keep it simple.'],
    fill: ['What is your least active piece?', 'Look at checks, captures and threats first.', 'What do I want to do next? Ask that every move.', 'No hurry. Think first, then touch the piece.'],
    slip: ['That was a slip on my side. Use it.', 'I went wrong there. Look for it.'], undo: ['Good. Take it back and look again.', 'That is what practice is for.'], hurry: ['Watch your clock. Play simple moves.'],
    luck: ['Thanks. You know the plan, so trust it.'], praise: ['Thank you. Now your turn.'], nervous: ['For you? No. You prepared this.'], gg: ['Good game. Let us go over it.', 'Good game. The review will show you what to work on.'],
    up: ['I am, for now.'], down: ['You are. Keep going.'], even: ['It is level. The next plan decides.'],
  },
  machine: {
    forked: ['Two pieces under attack. Processing.'], forkedAgain: ['Knight fork. This has happened before.'], same: ['Opening found in memory: {p}.'],
    oops: ['Input accepted. Outcome improved. For me.', 'That lowered your winning chances.', 'Recalculating. Smiling, if equipped.'],
    nice: ['Human move matches strong play.', 'Good move. Logging it.', 'No objection found.'],
    took: ['{p} removed.', 'Captured: one {p}.'], lost: ['My {p} is gone. Included in the calculation.', 'One {p} fewer. Continuing.'],
    check: ['Check.', 'King under attack. Yours.'], checked: ['Check detected.', 'Moving king. Or not.'],
    castle: ['King safety: improved.'], ahead: ['Advantage: engine.'], behind: ['Advantage: human. Rechecking.', 'This is rare.'],
    fill: ['Searching.', 'I examined many positions while you blinked.', 'I do not get tired. I checked.'],
    slip: ['Impossible. And yet.'], undo: ['Move reverted.', 'Undo complete. I remember it anyway.'], hurry: ['Your time is low.'],
    luck: ['Luck module not installed.', 'Acknowledged.'], praise: ['Thank you. Compliment stored.', 'Acknowledged.'], nervous: ['Temperature normal.', 'No.'], gg: ['Good game. Statement sincere.', 'Game stored.'],
    up: ['The engine is ahead.'], down: ['You are ahead.'], even: ['Evaluation: near zero.'],
  },
};
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' };

// What a bot has its own words for during a game. Its other lines are for the greeting: 'lost' there is a lost game, here a lost piece.
const OWN = ['hello', 'win', 'lose', 'draw', 'ahead', 'behind'];
// Picks a line that was not used lately.
export function line(bot, kind, { p = '', used = [], random = Math.random } = {}) {
  const all = kind.startsWith('sig ') ? bot.sig[kind.slice(4)] : (OWN.includes(kind) && bot[kind]) || LINES[bot.mood][kind], fresh = all.filter((l) => !used.includes(l)), from = fresh.length ? fresh : all;
  const pick = from[Math.floor(random() * from.length)];
  used.push(pick); if (used.length > 14) used.shift();
  const text = pick.replaceAll('{p}', p);
  return text[0].toUpperCase() + text.slice(1);
}
// The first words to somebody. past is what the bot remembers (memory.js), and next asks for another
// line than the one it would say when the game starts.
const TIMES = (n) => (n === 2 ? 'twice' : `${{ 3: 'three', 4: 'four', 5: 'five', 6: 'six' }[n] || n} times`);
export function greeting(bot, past, next = 0) {
  const say = []; if (!past?.games) return bot.hello[next % bot.hello.length];
  const { run, forks, last } = past, end = last.end;
  if (past.fresh && !next) say.push(bot.again[['you', 'bot', 'draw'].indexOf(end)]);
  if (forks > 1 && last.forks) say.push(bot.forks[0]);
  if (run > 2) say.push(bot.streak[0]); if (run < -2) say.push(bot.mine[0]);
  if (last.mate && past.games % 2) say.push(bot.mate[0]);
  if (run > 0 && run < 3) say.push(bot.lost[0]); if (run < 0 && run > -3) say.push(bot.won[0]);
  say.push(bot.back[0], ...bot.hello);
  return say[next].replaceAll('{n}', Math.abs(run)).replaceAll('{times}', TIMES(forks)).replaceAll('{p}', last.mate);
}
const pieceAt = (fen, sq) => { // letter on a square, or ''
  let f = 0; const row = fen.split(' ')[0].split('/')[8 - sq[1]], x = 'abcdefgh'.indexOf(sq[0]);
  for (const c of row) { if (c > '0' && c < '9') f += +c; else if (f++ === x) return c; if (f > x) return ''; }
  return '';
};
// What there is to talk about after the bot's move at index j (your move is j - 1).
// Returns { kind, p, mood, weight }: weight 1 is always worth saying, less only sometimes.
export function moment(S, j, bot) {
  const reply = S.moves[j], mine = S.moves[j - 1]?.by === 'you' ? S.moves[j - 1] : null, g = mine && S.grades[j - 1], rg = S.grades[j];
  const chance = (i) => (S.evals[i] ? (S.you === 'w' ? 100 - S.evals[i].chance : S.evals[i].chance) : null); // the bot's
  const now = chance(j + 1) ?? chance(j), was = chance(Math.max(0, j - 3)), taken = NAME[pieceAt(S.fens[j], reply.uci.slice(2, 4)).toLowerCase()], gone = mine && NAME[pieceAt(S.fens[j - 1], mine.uci.slice(2, 4)).toLowerCase()];
  const mood = now === null ? 'happy' : now > 75 ? 'joy' : now < 25 ? 'worried' : now < 42 ? 'flat' : 'happy', out = (kind, weight, p) => ({ kind, weight, p, mood });
  const base = S.opening?.split(':')[0], fork = g?.does?.includes('fork') && mine.san[0] === 'N';
  if (fork && !['blunder', 'mistake', 'inaccuracy'].includes(g.cls)) return { ...out(S.past?.forks ? 'forkedAgain' : 'forked', 1), mood: 'worried' };
  if (g && ['brilliant', 'great'].includes(g.cls)) return { ...out('nice', 1), mood: 'worried' };
  if (g && ['blunder', 'mistake', 'miss'].includes(g.cls)) return { ...out('oops', g.cls === 'blunder' ? 1 : .8), mood: 'joy' };
  if (rg && ['blunder', 'mistake'].includes(rg.cls)) return { ...out('slip', .6), mood: 'worried' };
  const sig = bot?.sig && rg?.does && !['blunder', 'mistake', 'inaccuracy', 'miss'].includes(rg.cls) && Object.keys(bot.sig).find((k) => k.split(' ').some((x) => (x === 'queen' ? reply.san[0] === 'Q' && !taken && j < 16 : x === 'capture' ? !!taken : rg.does.includes(x))));
  if (sig) return out(`sig ${sig}`, .5);
  if (j >= 4 && j <= 9 && base && !/^(King's Pawn|Queen's Pawn|Indian)/.test(base) && S.past?.last.opening.split(':')[0] === base) return out('same', .7, base);
  if (reply.san.includes('+')) return out('check', .8);
  if (taken && taken !== 'pawn') return out('took', .8, taken);
  if (gone && gone !== 'pawn') return out('lost', .8, gone);
  if (mine?.san.includes('+')) return out('checked', .7);
  if (mine?.san.startsWith('O-O')) return out('castle', .8);
  if (now !== null && was !== null && now >= 70 && was < 70) return out('ahead', 1);
  if (now !== null && was !== null && now <= 30 && was > 30) return out('behind', 1);
  if (g && g.cls === 'best' && j > 8) return out('nice', .22);
  return out('fill', .16);
}
// Short answers you can click, and what they get back.
export function answers(S) {
  if (S.result) return [['Good game', 'gg'], ['Well played', 'praise']];
  if (S.moves.length < 3) return [['Good luck!', 'luck'], ['Nervous?', 'nervous']];
  return [['Nice move', 'praise'], ["Who's winning?", 'who'], ['Any advice?', 'advice'], ['Nervous?', 'nervous']];
}
export function reply(S, bot, kind, opts) {
  if (kind === 'who') {
    const e = S.evals.findLast(Boolean); if (!e) return 'Too early to say.';
    const c = S.you === 'w' ? 100 - e.chance : e.chance;
    return line(bot, c > 58 ? 'up' : c < 42 ? 'down' : 'even', opts);
  }
  if (kind === 'advice') return advice(S);
  return line(bot, kind, opts);
}
export function advice(S) { // true for the position on the board
  const t = S.threats?.[0];
  if (S.check) return 'You are in check. Move the king, block, or take the piece.';
  if (t) return t.piece ? `Mind your ${t.piece} on ${t.sq}.` : 'Look at your king. Something is coming.';
  const row = S.fens.at(-1).split(' '), first = row[0].split('/')[S.you === 'w' ? 7 : 0], home = S.you === 'w' ? /[NB]/g : /[nb]/g, asleep = (first.match(home) || []).length;
  if (+row[5] < 15 && asleep > 1) return 'You still have knights or bishops at home. Bring them out.';
  if (+row[5] < 20 && (S.you === 'w' ? /[KQ]/ : /[kq]/).test(row[2])) return 'Your king is still in the middle. Think about castling.';
  return 'Before each move, look at checks, captures and threats. For both sides.';
}
