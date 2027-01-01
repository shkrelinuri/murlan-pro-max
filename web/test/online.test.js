const test = require("node:test");
const assert = require("node:assert");
const Room = require("../js/room.js");
const Game = require("../js/game.js");
const Bot = require("../js/bot.js");
const Economy = require("../js/economy.js");

function table(options, seed = "x") {
  const room = Room.create({ code: "ABCDE", options, random: Economy.seeded(seed), now: 0 });
  room.join("a", { name: "Arta", avatar: 1 }, 0);
  room.join("b", { name: "Genti", avatar: 2 }, 0);
  return room;
}

test("whole online matches finish, alone and in teams, whatever players do", () => {
  for (const teams of [false, true]) for (let i = 0; i < 6; i++) {
    const room = table({ target: 11, teams }, `${i}`);
    assert.equal(room.start("b", 0).error, "notHost");
    assert.ok(room.start("a", 0).ok);
    let now = 0;
    for (let step = 0; step < 6000 && room.playing(); step++) {
      now += 30000;
      const v = room.view("a", now).match;
      // One player plays, the other never answers.
      if (v.phase === "play" && v.turn === 0) {
        const ids = Bot.choose(Game.seen(v, 0), "medium");
        assert.ok(room.act("a", ids ? { type: "play", ids } : { type: "pass" }, now).ok);
      } else if (v.phase === "end") room.act("a", { type: "next" }, now);
      room.tick(now);
    }
    const m = room.state.match;
    assert.equal(m.phase, "over");
    if (teams) { assert.equal(m.winners.length, 2); assert.equal(m.winners[0] % 2, m.winners[1] % 2); }
    for (const seat of m.winners) assert.ok(Game.total(m, seat) >= 11);
  }
});

test("refuses moves out of turn, other people's cards and nonsense", () => {
  const room = table({});
  room.start("a", 0);
  const m = room.state.match;
  const key = { 0: "a", 2: "b" };
  for (const seat of [0, 2]) if (m.turn !== seat) assert.ok(room.act(key[seat], { type: "play", ids: [m.players[seat].hand[0].id] }, 1).error);
  assert.ok(room.act("a", { type: "play", ids: [m.players[1].hand[0].id] }, 1).error);
  assert.ok(room.act("a", { type: "play", ids: "3S" }, 1).error);
  assert.ok(room.act("nobody", { type: "pass" }, 1).error);
  assert.ok(room.act("a", { type: "say", phrase: 99 }, 5000).error);
  assert.ok(room.join("late", {}, 1).error);
});

test("a swapped card is hidden from the other two", () => {
  const room = table({ target: 51 }, "swap");
  room.start("a", 0);
  let now = 0;
  while (room.state.match.phase !== "swap") { now += 30000; room.tick(now); }
  const { winner, loser } = room.state.match.swap;
  for (const [key, seat] of [["a", 0], ["b", 2]]) assert.equal(Boolean(room.view(key, now).match.swap.given), [winner, loser].includes(seat));
});

test("the same hand of the day for everyone, and a streak that breaks", () => {
  const deal = (day) => JSON.stringify(Game.start({ swap: false }, Economy.seeded(`hand ${day}`)).players);
  assert.equal(deal("2027-01-01"), deal("2027-01-01"));
  assert.notEqual(deal("2027-01-01"), deal("2027-01-02"));
  let w = Economy.fill();
  w = Economy.finishDaily(w, 0, "2026-12-31").wallet;
  w = Economy.finishDaily(w, 1, "2027-01-01").wallet;
  assert.equal(w.streak, 2);
  assert.equal(Economy.finishDaily(w, 0, "2027-01-01").coins, 0);
  assert.equal(Economy.finishDaily(w, 0, "2027-01-03").wallet.streak, 1);
});

test("coins: tasks pay once, and the shop never goes below zero", () => {
  let w = Economy.today(Economy.fill({ coins: 130 }), "2027-01-01");
  assert.equal(w.tasks.list.length, 3);
  const all = Object.fromEntries(w.tasks.list.map((t) => [t.key, 99]));
  const first = Economy.count(w, all, "2027-01-01");
  assert.equal(first.done.length, 3);
  assert.equal(Economy.count(first.wallet, all, "2027-01-01").done.length, 0);
  w = Economy.buy(Economy.fill({ coins: 130 }), "back", "green").wallet;
  assert.equal(w.coins, 10);
  assert.ok(Economy.owns(w, "back", "green"));
  assert.equal(Economy.buy(w, "back", "gold").error, "needCoins");
  assert.equal(Economy.buy(w, "back", "crown").error, "needPlus");
  assert.ok(Economy.owns(Economy.grant(w, { id: "plus" }), "back", "crown"));
});
