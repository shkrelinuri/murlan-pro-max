const test = require("node:test");
const assert = require("node:assert");
const Rules = require("../js/rules.js");
const Game = require("../js/game.js");
const Bot = require("../js/bot.js");

const VALUE = { J: 11, Q: 12, K: 13, A: 14, 2: 15, b: 16, r: 17 };
// "3 3 4" -> cards, with a different suit for each repeat
function cards(text) {
  const count = {};
  return text.split(" ").map((name) => {
    const value = VALUE[name] || Number(name);
    count[value] = (count[value] || 0) + 1;
    return Rules.card(value, value > 15 ? "J" : Rules.SUITS[count[value] - 1]);
  });
}
const beats = (a, b) => Rules.beats(Rules.read(cards(a)), Rules.read(cards(b)));

function seeded(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
const step = (match, level, random) => {
  const ids = Bot.choose(Game.seen(match, match.turn), level, random, { ms: 5, deals: 4 });
  return ids ? Game.play(match, match.turn, ids) : Game.pass(match, match.turn);
};

test("the deck has 54 different cards", () => {
  assert.equal(new Set(Rules.deck().map((c) => c.id)).size, 54);
});

test("knows the combinations", () => {
  assert.deepEqual(Rules.read(cards("9")), { kind: "group", size: 1, top: 9 });
  assert.deepEqual(Rules.read(cards("K K K")), { kind: "group", size: 3, top: 13 });
  assert.equal(Rules.read(cards("9 9 10")), null);
  assert.equal(Rules.read(cards("b r")), null);
  assert.equal(Rules.read(cards("5 6 7 8")), null);
});

test("scales: 2 is low, the ace is low or high, no jokers", () => {
  assert.equal(Rules.read(cards("A 2 3 4 5")).top, 5);
  assert.equal(Rules.read(cards("2 3 4 5 6")).top, 6);
  assert.equal(Rules.read(cards("10 J Q K A")).top, 14);
  assert.equal(Rules.read(cards("J Q K A 2")), null);
  assert.equal(Rules.read(cards("K A 2 3 4")), null);
  assert.equal(Rules.read(cards("10 J Q K b")), null);
});

test("what beats what", () => {
  assert.ok(beats("2", "A") && beats("b", "2") && beats("r", "b"));
  assert.ok(!beats("3", "3") && !beats("K K", "A"));
  assert.ok(beats("6 7 8 9 10", "5 6 7 8 9") && !beats("5 6 7 8 9 10", "3 4 5 6 7"));
  assert.ok(beats("3 3 3 3", "r") && beats("3 3 3 3", "10 J Q K A") && beats("4 4 4 4", "3 3 3 3"));
  assert.ok(!beats("r", "3 3 3 3"));
});

test("deals everything and the 3 of spades starts", () => {
  const match = Game.start({}, seeded(1));
  assert.deepEqual(match.players.map((p) => p.hand.length).sort(), [13, 13, 14, 14]);
  assert.ok(match.players[match.turn].hand.some((c) => c.id === "3S"));
  const other = match.players[match.turn].hand.find((c) => c.id !== "3S");
  assert.equal(Game.play(match, match.turn, [other.id]).error, "mustOpen");
});

function table(hands, extra = {}) {
  const match = Game.start({}, seeded(1));
  match.players.forEach((p, i) => { p.hand = cards(hands[i]); });
  return Object.assign(match, { turn: 0, mustOpen: false }, extra);
}

test("refuses moves out of turn, cards you don't have and leading with a pass", () => {
  const match = table(["5 6", "7 8", "9 10", "J Q"]);
  assert.equal(Game.play(match, 1, ["7S"]).error, "notYourTurn");
  assert.equal(Game.play(match, 0, ["7S"]).error, "notYourCards");
  assert.equal(Game.play(match, 0, ["5S", "5S"]).error, "notYourCards");
  assert.equal(Game.pass(match, 0).error, "mustLead");
});

test("whoever passed stays out until the table is cleared", () => {
  let match = table(["5 K", "7 8", "9 10", "J Q"]);
  match = Game.play(match, 0, ["5S"]);
  match = Game.pass(match, 1);
  match = Game.play(match, 2, ["9S"]);
  match = Game.play(match, 3, ["11S"]);
  match = Game.pass(match, 0);
  assert.equal(match.turn, 2);
  match = Game.pass(match, 2);
  assert.deepEqual([match.turn, match.table], [3, null]);
});

test("when the last card isn't beaten, the next player leads", () => {
  let match = table(["r", "7 8", "9 10", "J Q"]);
  match = Game.play(match, 0, ["17J"]);
  for (const seat of [1, 2, 3]) match = Game.pass(match, seat);
  assert.deepEqual([match.turn, match.table, match.out], [1, null, [0]]);
});

test("last place gives the best card and gets one from 3 to 10", () => {
  let match, seed = 1;
  do { match = Game.deal({ ...Game.start({}, seeded(seed)), out: [2, 1, 0, 3] }, seeded(seed++)); } while (match.swap.jokers);
  assert.ok(match.players[3].hand.every((c) => c.value <= match.swap.given.value));
  assert.ok(Game.returnable(match).every((c) => c.value <= 10));
  const high = match.players[2].hand.find((c) => c.value > 10);
  assert.equal(Game.giveBack(match, high.id).error, "notReturnable");
  const back = Game.returnable(match)[0];
  match = Game.giveBack(match, back.id);
  assert.ok(match.players[3].hand.some((c) => c.id === back.id));
  assert.deepEqual([match.phase, match.turn], ["play", 3]);
});

test("with both jokers there is no swap and first place leads", () => {
  let match, seed = 1;
  do { match = Game.deal({ ...Game.start({}, seeded(seed)), out: [2, 1, 0, 3] }, seeded(seed++)); } while (!match.swap.jokers);
  assert.equal(match.turn, 2);
  assert.equal(match.players[3].hand.filter((c) => c.value >= 16).length, 2);
});

const finishWith = (scores, target) => {
  let match = table(["5", "7", "9", "J"], { target });
  match.players.forEach((p, i) => { p.score = scores[i]; });
  match = Game.play(match, 0, ["5S"]);
  match = Game.play(match, 1, ["7S"]);
  return Game.play(match, 2, ["9S"]);
};

test("points, reaching the target together, and a shared win at 51", () => {
  assert.deepEqual(finishWith([0, 0, 0, 0], 21).players.map((p) => p.score), [3, 2, 1, 0]);
  assert.deepEqual(finishWith([18, 5, 5, 5], 21).winners, [0]);
  const both = finishWith([18, 19, 5, 5], 21);
  assert.deepEqual([both.phase, both.target, both.raised], ["end", 31, true]);
  assert.deepEqual(finishWith([48, 49, 5, 5], 51).winners, [0, 1]);
});

test("60 whole matches: no illegal move, no lost card, always a winner", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const random = seeded(seed * 7919);
    let match = Game.start({ target: [21, 31, 51][seed % 3], swap: seed % 4 !== 0 }, random);
    for (let moves = 0; match.phase !== "over"; moves++) {
      assert.ok(moves < 20000);
      if (match.phase === "end") match = Game.deal(match, random);
      else if (match.phase === "swap") match = Game.giveBack(match, Bot.giveBack(match.players[match.swap.winner].hand, Game.returnable(match)));
      else {
        match = step(match, ["easy", "medium"][(match.turn + seed) % 2], random);
        assert.equal(match.error, undefined);
        assert.equal(new Set([...match.used, ...match.players.flatMap((p) => p.hand)].map((c) => c.id)).size, 54);
      }
    }
    assert.ok(match.winners.length);
  }
});

test("a computer player only gets what a person could see", () => {
  const match = Game.start({}, seeded(3));
  const view = JSON.stringify(Game.seen(match, 1));
  for (const seat of [0, 2, 3]) for (const c of match.players[seat].hand) assert.ok(!view.includes(`"${c.id}"`));
});

test("the hard player makes legal moves too", () => {
  const random = seeded(11);
  let match = Game.start({ swap: false }, random);
  while (match.phase === "play") { match = step(match, "hard", random); assert.equal(match.error, undefined); }
});

test("the medium player is better than the easy one", () => {
  const random = seeded(5);
  let points = 0;
  for (let hand = 0; hand < 200; hand++) {
    let match = Game.start({ swap: false }, random);
    while (match.phase === "play") match = step(match, match.turn === hand % 4 ? "medium" : "easy", random);
    points += match.players[hand % 4].score;
  }
  assert.ok(points / 200 > 1.75, `average ${points / 200}, an equal player gets 1.5`);
});
