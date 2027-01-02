# Murlan

The Albanian card game, for the browser, Android and iPhone. In Albanian and English, with no ads.

**[Play it in your browser](https://shkrelinuri.github.io/murlan/)**

![A hand of Murlan](docs/table.png)

## The game

- The full rules: singles, pairs, threes, fours, scales with a low or high ace, passing, going out, the card swap and matches to 11, 21, 31 and 51
- Everyone alone, two against two with a partner, or one against one with 14 cards each
- Three levels of computer players
- A cup: three rounds against new opponents, easy to hard, with a final to win
- Ten opponents, some bold and some careful, all about as good as each other
- After every hand, a look at how all the cards were dealt and every move
- Slide across cards to pick several, tap twice for all of the same, push them up to play
- A hand of the day, with the same cards for everyone
- Lessons: six short hands that teach the game
- Daily tasks, ranks and badges, and coins that buy card backs, tables and faces. Coins never touch the cards, and there is nothing to bet on
- Says why a move isn't allowed, gives hints, counts the cards still out, and skips to the end once you are out
- A table with everyone in their place: partners sit across from each other, and online you choose your seat
- Online tables with a code for friends, or with whoever is waiting, with 10, 20 or 30 seconds for a turn
- Friends: add someone with their code or from the table, see who is online and invite them. Works, but needs the server running somewhere
- Works without internet and keeps the match when you close it

## Accounts

A username and a password, or no account at all: everything can be played as a guest. What was played as a guest moves into a new account.

With the server running, an account works on every device. The game keeps a copy and works offline, then sends what is new. If two devices played at the same time, the save with more hands wins. Passwords are stored as a salted PBKDF2 hash, logins as the hash of a random token, and guessing is limited. A name with an account can only be used at a table by that account.

Without a server, accounts stay in the browser.

## Run it

Open `web/index.html` in a browser. There is nothing to install.

To try accounts and online play, start the server (Node 22.13 or newer) and put `ws://localhost:4100` in `web/js/config.js`:

```sh
cd online && npm install && npm start
```

The same server runs on Cloudflare, with a durable object for the tables and its SQLite for the accounts: `cd online && npx wrangler deploy`.

The phone apps are the same page inside [Capacitor](https://capacitorjs.com). The "Apps" workflow builds them on GitHub, and an Android app to try is attached to each run. Getting them into the stores is in [store/README.md](store/README.md).

## How the computer plays

A computer player gets its own cards, how many cards the others hold and what was played. It never sees the other hands, and there is a test for that.

- **Easy** plays low cards and passes too often.
- **Medium** splits its hand into groups and gives each one a cost: weak cards take a turn to get rid of, strong ones win the lead. It picks the move that leaves the cheapest hand, and blocks when someone is almost out.
- **Hard** takes its best few moves, deals the unseen cards at random many times, plays each deal to the end and keeps the move with the most points.

An equal player averages 1.5 points a hand. Over 300 hands against three medium players, hard averaged 1.94.

## Online

The server holds all the cards and checks every move. A player only ever receives their own hand. Whoever drops out is played by the computer until they come back. Players can write to each other. The server hides common bad words and links, players can block and report each other, and messages from others can be turned off.

A player has a secret key, and their friend code is made from it. The key and the friend list are part of the save, so they follow an account to another device. Two players only see each other when both lists agree.

`preview/demo.js` is a pretend server that runs inside the page, to look at online play without starting one.

## Code

```
web/js/rules.js     combinations and what beats what
web/js/game.js      turns, going out, teams, the swap and points
web/js/bot.js       the computer players
web/js/room.js      one online table, used by the server
web/js/words.js     the filter for messages
web/js/lobby.js     who is connected, friends and tables, used by the server
web/js/economy.js   coins, the shop, tasks and the hand of the day
web/js/cup.js       the cup and the opponents
web/js/hand.js      picking and moving cards, and looking back at a hand
web/js/stats.js     totals, ranks and badges
web/js/account.js   logging in, saving, and keeping devices the same
web/js/payments.js  where paid items will be connected
web/js/app.js       the table, profile and options
web/js/screens.js   home, shop, lessons
web/js/online.js    the player's side of online play, with the clock
web/js/friends.js   the friends screen
web/js/art.js       suits, faces and the woven card backs
web/test/           tests, including whole matches played by the computer
online/hall.js      accounts, friends and tables together, used by both servers
online/accounts.js  signing up, logging in and saves
online/server.js    the server on Node
online/worker.js    the server on Cloudflare
app/                the Android and iPhone projects
store/              pictures and text for the stores
server/, client/    an earlier Socket.IO server and Flutter app, no longer used
```

```sh
cd web && node --test
cd online && npm install && npm test
```

## Next

Logging in with Google, Apple and Facebook, and payments.

## Author

Built by [Nuri Shkreli](https://shkrelinuri.github.io/portfolio/) ([shkrelinuri](https://github.com/shkrelinuri)), backend and web developer in Tirana, Albania.
