# Murlan

The Albanian card game, playable in the browser against three computer players. In Albanian and English.

**[Play it in your browser](https://shkrelinuri.github.io/murlan/)**

![A hand of Murlan](docs/table.png)

## The game

- The full rules: singles, pairs, threes, fours, scales with a low or high ace, passing, going out, the card swap and matches to 21, 31, 41 and 51
- Three levels of computer players
- Says why a move isn't allowed, and gives hints
- Keeps the match when you close the page
- Settings for the points, the swap, the speed and the language
- Made for phones first

## Run it

Open `web/index.html` in a browser. There is nothing to install.

## How the computer plays

A computer player gets its own cards, how many cards the others hold and what was played. It never sees the other hands, and there is a test for that.

- **Easy** plays low cards and passes too often.
- **Medium** splits its hand into groups and gives each one a cost: weak cards take a turn to get rid of, strong ones win the lead. It picks the move that leaves the cheapest hand, and blocks when someone is almost out.
- **Hard** takes its best few moves, deals the unseen cards at random many times, plays each deal to the end and keeps the move with the most points.

An equal player averages 1.5 points a hand. Over 300 hands against three medium players, hard averaged 1.94.

## Code

```
web/js/rules.js   combinations and what beats what
web/js/game.js    turns, going out, the swap and points
web/js/bot.js     the computer players
web/js/app.js     the page
web/test/         tests, including 60 whole matches played by the computer
server/           online rooms with Socket.IO, where the server checks every move. In progress
client/           Flutter app for iOS and Android. In progress
```

```sh
cd web && node --test
cd server && npm install && npm test
```

## Next

Online play: joining the page to the rooms in `server/`.

## Author

Built by [Nuri Shkreli](https://shkrelinuri.github.io/portfolio/) ([shkrelinuri](https://github.com/shkrelinuri)), backend and web developer in Tirana, Albania.
