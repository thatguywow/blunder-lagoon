# Blunder Lagoon

Play sixteen computer opponents, with a coach that comments on every move and a full game review afterwards. Then practise the positions you got wrong. No account and no AI service: everything is worked out on your own device by Stockfish and plain code.

**Play it here: https://thatguywow.github.io/blunder-lagoon/**

On the website your games and settings are kept in that browser only. Nothing is sent anywhere, except that looking up a player's games asks chess.com or Lichess for them. Clearing the browser's data removes your games.

You can also install it: on Android, choose "Install app" or "Add to home screen" in the browser's menu; on an iPhone, use Share, then "Add to Home Screen"; on a computer, use the install button in the address bar. After the first visit it works without the internet, and it updates itself when there is a new version.

## On your own computer

This version uses the full Stockfish, which is stronger and faster, and keeps your games as files.

1. Install [Node](https://nodejs.org) 24 or newer.
2. Download [Stockfish](https://stockfishchess.org/download/) and unpack it in `vendor/stockfish/`.
3. On Windows, double-click `Play Chess.cmd`. Elsewhere run `npm start` and open http://localhost:8064.

Only fetching games from chess.com or Lichess needs the internet.

## What it does

- Play: pick a bot, a clock, a colour and a starting position (normal, an opening, an endgame, or your own).
- Sixteen characters: each bot has its own openings, plan and taste in moves, and changes its play when it is ahead or behind. Bots talk, react and answer, are proud or sorry when a game ends, and remember your earlier games against them: who won, streaks, a fork that hurt, the opening. The first win against each one earns a keepsake.
- Coach: every move gets a comment that says why it is good or bad, with the most important reason first (checkmate, loose pieces, tactics, king safety, development, centre, pawns, activity). The coach does not repeat itself.
- During a game: move feedback, evaluation bar, threat arrows, suggestion arrows and engine lines, each with its own switch.
- Openings: 199 openings by name, from the classics to ones made popular by online players (the Cow, the Stafford Gambit and others) and odd first moves that hardly anyone knows; risky ones are marked. Coach Baxter teaches more than 900 lines move by move. Learn them, repeat them from memory, play the opening against the coach, or learn to defend against it: every opening has a defence. More than 3,000 named variations can be found by name and gone through move by move, and every game shows the name of its opening while it is played, also when the moves come in another order.
- Review: accuracy, winning-chance graph, move ratings, accuracy by phase, and a walk through the game: **Next** goes move by move, **Next key move** plays quickly to the next moment that mattered. While the best move is shown, or another one is tried, **Resume** goes back to the move played.
- Practise: positions from your own games where you went wrong, by kind of mistake. Start plays a round of up to ten, or pick one. Clues come in steps, a wrong try shows the answer to it, and a line goes on when its point comes later. Solved positions move to Completed; positions can be deleted one by one or all at once. The 40 newest games are checked in the background, so they need no review first.
- Analysis: every game is kept and can be reviewed or continued. PGN copies are in `games/`. The box at the top takes a game link from chess.com or Lichess, a Lichess study, a player name (lists the latest games), PGN text or a file, or a FEN position, which opens an analysis board where both sides can be moved. chess.com can only look games up by player, so its links also need a player's name.
- Deleting: the bin next to a game, or Select for several. Undo is offered right away; deleted games stay in `data/deleted` for 30 days.
- Stats: results and accuracy of whole games (exercises from a set position are listed apart), keepsakes, and an estimate of your level from your games against bots.
- Settings: twelve boards and nine piece sets to mix, and all switches. They are kept in `data/settings.json`, so they stay after a refresh and are the same in every browser.
- Works on phone-sized screens, upright and sideways.
- Board: drag or click to move. Move during the bot's turn to queue premoves, right-click (or a tap on an empty square) cancels them, and Settings can switch them off. Right-drag draws arrows, right-click marks a square, Shift/Ctrl/Alt change colour. Arrow keys step through moves, F flips, H gives a hint.

## How it works

- `server.js`: the game, clocks, saved games. `chess.js`: the rules. `stockfish.js`: runs the engine and picks a bot's move.
- `bots.js`: the opponents (strength, openings, style, looks, lines) and starting positions. `style.js`: turns a style into a choice between moves. `memory.js`: works out from the saved games what a bot remembers.
- `pgn.js`: reads games from other sites. `sites.js`: understands links, names and positions, and fetches games through the public interfaces of chess.com and Lichess.
- `practice.js`: finds and sorts the player's mistakes and judges moves tried in practice. What was completed or deleted is in `data/practice.json`.
- `lessons.js`, `lessons-more.js`, `lessons-white.js`, `lessons-black.js` and `lessons-rare.js`: the opening lessons. `lessons-words.js`: what the coach says besides the notes in the lines. `opening-lines.js`: every named variation with its moves, made by `tools/make-openings.js` from the [opening tables of Lichess](https://github.com/lichess-org/chess-openings) (public domain). Each can be played like a lesson line, and `opening-weak.js` (made by `tools/check-variations.js` with Stockfish) says about which ones the coach warns. `openings.js`: names the opening of a game by its positions. `lessons-find.js`: the search. `node tools/check-lessons.js [ids]` has Stockfish check every move the student is taught.
- `review.js`: turns evaluations into ratings (thresholds from the expected-points table Chess.com publishes, brilliant, great and miss by the rules it describes, accuracy from the formula Lichess publishes). A move that is as good as Stockfish's first choice counts as best too. When a rating hangs on a hair, `server.js` lets Stockfish compare the two moves in question once more, side by side in one search. `commentary.js`: works out from the position what a move does or what is wrong with it; `reasons.js` holds the order of importance and the reasons against a move, `sight.js` reads the board. `openings.js`: opening names.
- `public/`: the page, one file per subject. `state.js` holds what the page is doing, `board.js` starts it and follows the game, `drawing.js` and `pointer.js` are the board, `screens.js` and `menus.js` the pages beside it, `actions.js` and `controls.js` what buttons and keys do, `talk.js` the bot, `coach.js` and `recap.js` the comments and the review. `faces.js` draws the portraits, `gifts.js` the keepsakes, `chat.js` holds what bots say, `icons.js` the icons, `pieces.js` the pieces and boards.
- `web/`: the website version. `server.js` runs unchanged in the browser, inside a worker: `web/node/` stands in for the few Node functions it uses, and saved games go to the browser's storage. `npm run build` puts the finished site in `dist/`, and every push to `main` publishes it.
- Tests: `npm test` (the rules with the standard perft suite of 128 positions, the coach, bots, lessons, reviews; needs nothing), `npm run test:integration` (the server and the engine; needs Stockfish), `npm run test:web` (builds the website), `npm run test:all`. When Stockfish is missing, the server and its tests say so at once.

## How good are the ratings?

Bot ratings are estimates of chess.com rapid ratings, and stay estimates until people of known strength have played them. Two things are checked:

- `node tools/ladder.js` lets each bot play the one below it. Each must win (about four minutes without the masters: `node tools/ladder.js 30 13`).
- `node tools/measure.js` compares the bots with 360 public rapid games by people (about 21,000 moves, 36 games for each of ten rating bands). `tools/human.json` holds only the resulting numbers, not the games.

Each cell: the bot, then people of the same rating. 16 games per bot, so small differences mean little.

| Bot | Rating | Winning chance lost per move | The same in the opening | Pieces left hanging per 100 moves | Simple wins of material found, % | Won positions thrown away, % |
|---|---|---|---|---|---|---|
| Pip | 300 | 6.79 / 7.1 | 9.21 / 6.3 | 4.6 / 3.7 | 73 / 82 | 54 / 80 |
| Nonna Rosa | 500 | 6.87 / 5.8 | 5.78 / 5.5 | 2.9 / 3.3 | 100 / 80 | 68 / 63 |
| Barnaby | 650 | 6.28 / 6.1 | 6.52 / 5.5 | 3.7 / 3.5 | 91 / 85.3 | 57 / 69 |
| Juno | 800 | 6.35 / 5.7 | 7.08 / 5.2 | 2.5 / 2.6 | 79 / 85.5 | 53 / 69.5 |
| Theo | 950 | 6.12 / 5.1 | 4.83 / 4.8 | 3.3 / 1.9 | 71 / 83.8 | 58 / 65.5 |
| Mabel | 1100 | 4.73 / 4.6 | 4.2 / 4.3 | 2 / 2 | 82 / 83 | 48 / 58 |
| Omar | 1200 | 4.6 / 4.6 | 4.88 / 4.2 | 2.2 / 1.9 | too few / 86 | 40 / 54.5 |
| Ingrid | 1300 | 3.88 / 4.6 | 4.08 / 4.1 | 1.5 / 1.9 | 87 / 89 | 50 / 51 |
| Priya | 1400 | 4.22 / 4.6 | 3.49 / 3.6 | 1.2 / 1.8 | 88 / 90 | 55 / 51 |
| Lars | 1550 | 3.37 / 4.6 | 2.45 / 3.1 | 1.1 / 1.7 | 75 / 90 | 26 / 54.3 |
| Colette | 1700 | 3.47 / 4.7 | 2.49 / 2.7 | 1.1 / 1.7 | 86 / 87 | 39 / 64 |
| Viktor | 2000 | 3.61 / 3.8 | 2.77 / 2.4 | 1 / 1 | 89 / 97 | 42 / 50 |
| Soraya | 2100 | 2.91 / 3.6 | 1.86 / 2.1 | 0.7 / 1 | 96 / 95.3 | 28 / 50 |
| Professor Quill | 2400 | 2.09 / 3.3 | 1.77 / 1.5 | 0 / 0.9 | 100 / 92 | 0 / 50 |

The tool also prints wins of material that take two or three moves, play when winning, and endgames.

What this does not show: nobody of known strength has played these bots for the record yet. The bots do not get tired or short of time, so from about 1500 up they throw away fewer won games and play endgames better than people do. The masters are rougher estimates. Stockfish's own rating setting is measured against engines and plays well above a person with that number.

Stockfish is by the [Stockfish developers](https://github.com/official-stockfish/Stockfish), under the GPLv3. The website uses the unchanged Stockfish 19 Lite build from [stockfish.js](https://github.com/nmrugg/stockfish.js) (release 19.0.2); its licence is in `web/engine/Copying.txt`. The pieces Ivory, Flat and Classic wood are drawings by Colin M.L. Burnett (Wikimedia Commons, BSD / GPL / CC BY-SA 3.0). The other piece sets, portraits, icons and text were made for this app.
