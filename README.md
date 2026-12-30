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

- Play: pick a bot, a clock, a colour and a starting position (normal, an opening, an endgame, or your own). Bots talk, react and answer.
- During a game: move feedback, evaluation bar, threat arrows, suggestion arrows and engine lines, each with its own switch.
- Openings: 84 openings by name, from the classics to ones made popular by online players (the Cow, the Stafford Gambit and others; risky ones are marked), taught move by move by Coach Baxter. Learn the lines, repeat them from memory, play the opening against the coach, or learn to defend against it.
- Review: accuracy, winning-chance graph, move ratings, accuracy by phase, and a walk through the game: **Next** goes move by move, **Next key move** plays quickly to the next moment that mattered.
- Practise: positions from your own games where you went wrong, by kind of mistake. Start plays a round of up to ten, or pick one. Clues come in steps, a wrong try shows the answer to it, and a line goes on when its point comes later. Solved positions move to Completed; positions can be deleted one by one or all at once. The 40 newest games are checked in the background, so they need no review first.
- Analysis: every game is kept and can be reviewed or continued. PGN copies are in `games/`. The box at the top takes a game link from chess.com or Lichess, a Lichess study, a player name (lists the latest games), PGN text or a file, or a FEN position, which opens an analysis board where both sides can be moved. chess.com can only look games up by player, so its links also need a player's name.
- Deleting: the bin next to a game, or Select for several. Undo is offered right away; deleted games stay in `data/deleted` for 30 days.
- Stats: results, accuracy and progress.
- Settings: twelve boards and nine piece sets to mix, and all switches. They are kept in `data/settings.json`, so they stay after a refresh and are the same in every browser.
- Works on phone-sized screens, upright and sideways.
- Board: drag or click to move. Move during the bot's turn to queue premoves, right-click (or a tap on an empty square) cancels them, and Settings can switch them off. Right-drag draws arrows, right-click marks a square, Shift/Ctrl/Alt change colour. Arrow keys step through moves, F flips, H gives a hint.

## How it works

- `server.js`: the game, clocks, saved games. `chess.js`: the rules. `stockfish.js`: runs the engine and picks a bot's move.
- `bots.js`: the opponents (strength, style, looks, greetings) and starting positions.
- `pgn.js`: reads games from other sites. `sites.js`: understands links, names and positions, and fetches games through the public interfaces of chess.com and Lichess.
- `practice.js`: finds and sorts the player's mistakes and judges moves tried in practice. What was completed or deleted is in `data/practice.json`.
- `lessons.js` and `lessons-more.js`: the opening lessons. `node tools/check-lessons.js [ids]` has Stockfish check every move the student is taught.
- `review.js`: turns evaluations into ratings (thresholds from the expected-points table Chess.com publishes, accuracy from the formula Lichess publishes). `commentary.js`: works out from the position what a move does or what is wrong with it. `openings.js`: opening names.
- `public/`: the page. `faces.js` draws the portraits, `chat.js` holds what bots say, `icons.js` the icons, `pieces.js` the pieces and boards.
- `web/`: the website version. `server.js` runs unchanged in the browser, inside a worker: `web/node/` stands in for the few Node functions it uses, and saved games go to the browser's storage. `npm run build` puts the finished site in `dist/`, and every push to `main` publishes it.
- Tests: `npm test`. `node tools/ladder.js` lets bots play each other to check their order of strength (about a minute without the masters: `node tools/ladder.js 24 13`).

Bot ratings are estimates of chess.com rapid ratings. Up to 2100 the settings weigh two things: how much winning chance people of that rating gave away per move in 360 public rapid games (about 21,000 moves), and that each bot beats the one before it. The masters are rougher estimates. Stockfish's own rating setting is measured against engines and plays well above a person with that number.

Stockfish is by the [Stockfish developers](https://github.com/official-stockfish/Stockfish), under the GPLv3. The website uses the unchanged Stockfish 19 Lite build from [stockfish.js](https://github.com/nmrugg/stockfish.js) (release 19.0.2); its licence is in `web/engine/Copying.txt`. The pieces Ivory, Flat and Classic wood are drawings by Colin M.L. Burnett (Wikimedia Commons, BSD / GPL / CC BY-SA 3.0). The other piece sets, portraits, icons and text were made for this app.
