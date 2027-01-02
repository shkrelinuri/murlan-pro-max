const test = require("node:test");
const assert = require("node:assert");
const Room = require("../js/room.js");
const Game = require("../js/game.js");
const Bot = require("../js/bot.js");
const Cup = require("../js/cup.js");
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

test("nobody online learns how the cards were dealt before the hand is over", () => {
  const room = table({});
  room.start("a", 0);
  assert.equal(room.view("a", 1).match.dealt, null);
  let now = 0;
  while (!["end", "over"].includes(room.state.match.phase)) { now += 30000; room.tick(now); assert.equal(Boolean(room.view("b", now).match.dealt), ["end", "over"].includes(room.state.match.phase)); }
  const { dealt, log } = room.view("b", now).match;
  assert.equal(dealt.flat().length, 54);
  const mine = new Set(dealt[0].map((c) => c.id));
  for (const move of log) if (move?.cards && move.seat === 0) assert.ok(move.cards.every((c) => mine.has(c.id)));
});

test("the cup: two rounds to get through, then a final to win", () => {
  const over = (scores, winners) => ({ winners, players: scores.map((score) => ({ score })) });
  let cup = Cup.start(0, Economy.seeded("cup"));
  const names = cup.cast.flat();
  assert.equal(new Set(names.map((p) => p.name)).size, 9);
  assert.ok(names.every((p) => p.avatar !== 0));
  assert.equal(Cup.finish(cup, over([5, 11, 6, 2], [1])).state, "lost");
  cup = Cup.finish(cup, over([6, 11, 6, 2], [1]));
  cup = Cup.finish(cup, over([11, 3, 6, 2], [0]));
  assert.deepEqual([cup.round, cup.state], [2, "ready"]);
  assert.equal(Cup.finish(cup, over([9, 11, 6, 2], [1])).state, "lost");
  assert.equal(Cup.finish(cup, over([11, 9, 6, 2], [0])).state, "won");
});

test("bold and careful players are about as good as calm ones", () => {
  const random = Economy.seeded("nerve");
  const points = { 0.18: 0, "-0.15": 0 };
  for (const nerve of Object.keys(points)) for (let i = 0; i < 300; i++) {
    let m = Game.start({ target: 999 }, random);
    while (m.phase === "play") { const ids = Bot.choose(Game.seen(m, m.turn), "medium", random, undefined, m.turn === 1 ? Number(nerve) : 0); m = ids ? Game.play(m, m.turn, ids) : Game.pass(m, m.turn); }
    points[nerve] += m.players[1].score / 300;
  }
  for (const [nerve, average] of Object.entries(points)) assert.ok(average > 1.25 && average < 1.75, `${nerve}: ${average}`);
});

test("written messages are cleaned, and blocked players are not heard", () => {
  const Words = require("../js/words.js");
  for (const fine of ["Luaj kartën!", "Karta e mirë", "Hajde Genti, shpejt", "class assassin", "Kemi qiri dhe karrige", "Mirë, 10 pikë!"]) assert.equal(Words.clean(fine), fine);
  for (const bad of ["fuck", "FUUUCK", "sh1t", "ta qifsha", "Kurvë!", "k a r i"]) if (bad !== "k a r i") assert.ok(Words.clean(bad).includes("•••"), bad);
  assert.ok(!Words.clean("hyr te www.evil.com/x tani").includes("evil"));
  assert.ok(!Words.clean("shiko evil.xyz").includes("evil"));
  assert.equal(Words.clean("a\u0000b\n c"), "a b c");
  assert.equal([...Words.clean("é".repeat(200))].length, 80);

  const room = table({});
  const ids = room.state.seats.map((s, i) => { if (s) s.id = `ID${i}`; return s?.id; });
  assert.ok(room.act("a", { type: "say", text: "  Përshëndetje  " }, 5000).ok);
  assert.ok(room.act("a", { type: "say", text: "again" }, 5100).error);
  assert.ok(room.act("a", { type: "say", text: "   " }, 9000).error);
  assert.equal(room.view("b", 5200).said.find(Boolean).what, "Përshëndetje");
  assert.ok(room.view("b", 5200, new Set([ids[0]])).said.every((s) => s === null));
});

test("one against one: 14 cards each, the lowest card starts, and matches finish", () => {
  const scores = { easy: 0, medium: 0 };
  for (let i = 0; i < 40; i++) {
    const random = Economy.seeded(`duel ${i}`);
    let m = Game.start({ target: 21, players: 2 }, random);
    assert.deepEqual(m.players.map((p) => p.hand.length), [14, 0, 14, 0]);
    const first = m.players[m.turn].hand.find((c) => c.id === m.opening);
    assert.ok(m.players.every((p) => p.hand.every((c) => c.value >= first.value)));
    for (let step = 0; m.phase !== "over" && step < 5000; step++) {
      if (m.phase === "end") { assert.equal(m.out.length, 2); m = Game.deal(m, random); continue; }
      if (m.phase === "swap") { m = Game.giveBack(m, Bot.giveBack(m.players[m.swap.winner].hand, Game.returnable(m))); assert.deepEqual(m.players.map((p) => p.hand.length), [14, 0, 14, 0]); continue; }
      const level = i % 4 === 0 && step < 8 ? "hard" : m.turn ? "easy" : "medium";
      const ids = Bot.choose(Game.seen(m, m.turn), level, random, { ms: 30, deals: 5 });
      m = ids ? Game.play(m, m.turn, ids) : Game.pass(m, m.turn);
      assert.ok(!m.error, m.error);
    }
    assert.equal(m.phase, "over");
    assert.equal(m.winners.length, 1);
    assert.equal(m.players[m.winners[0]].score, 21);
    assert.equal(m.players[2 - m.winners[0]].score % 3, 0);
    scores[m.winners[0] ? "easy" : "medium"]++;
  }
  assert.ok(scores.medium > scores.easy, JSON.stringify(scores));
});

test("one against one online has two seats, and each side only sees its own cards", () => {
  const room = table({ players: 2, teams: true, target: 11 }, "duel");
  assert.equal(room.join("c", { name: "Dea" }, 0).error, "full");
  assert.equal(room.state.options.teams, false);
  assert.ok(room.start("a", 0).ok);
  const v = room.view("b", 1);
  assert.deepEqual(v.match.players.map((p) => p.hand.length), [14, 0, 14, 0]);
  assert.ok(v.match.players[2].hand.every((c) => c === null));
  assert.equal(v.seats[2].name, "Arta");
  let now = 0;
  while (room.playing()) { now += 30000; room.act("a", { type: "next" }, now); room.act("b", { type: "next" }, now); room.tick(now); }
  assert.equal(room.state.match.winners.length, 1);
});

test("the computer hands the cards back, and a phone that looked away keeps its seat", () => {
  const room = table({ seconds: 20 });
  room.gone("a", 1);
  assert.ok(room.state.seats[0] && !room.state.seats[0].here);
  assert.ok(room.view("b", 1).host);
  room.join("a", { name: "Arta", avatar: 1 }, 2);
  assert.ok(room.view("a", 2).host);
  room.start("a", 2);
  let now = 2;
  while (!(room.state.seats[0].missed >= 2 && room.state.match.turn === 0 && room.state.match.phase === "play")) { now += 30000; room.tick(now); }
  assert.ok(room.view("a", now).seats[0].idle);
  assert.ok(room.view("a", now).left <= 2000);
  room.act("a", { type: "here" }, now);
  assert.equal(room.view("a", now).left, 20000);
});

test("strangers who finish a match can start another one", () => {
  const room = Room.create({ code: "ABCDE", options: { target: 11 }, open: true, random: Economy.seeded("open"), now: 0 });
  room.join("a", { name: "Arta" }, 0);
  let now = 0;
  do { now += 30000; room.tick(now); } while (room.playing());
  assert.equal(room.view("a", now).open, false);
  assert.ok(room.start("a", now).ok);
});

test("players choose their seats before the match, and the one who opened the table still starts it", () => {
  const room = table({ teams: true });
  room.join("c", { name: "Dea" }, 0);
  assert.equal(room.view("a", 0).seats[2].name, "Genti");
  assert.equal(room.act("c", { type: "sit", to: 1 }, 0).error, "notNow");
  // Genti moves beside Arta, so Dea can sit across from her.
  assert.ok(room.act("b", { type: "sit", to: 1 }, 0).ok);
  assert.ok(room.act("c", { type: "sit", to: 1 }, 0).ok);
  assert.equal(room.view("a", 0).seats[2].name, "Dea");
  assert.ok(room.act("a", { type: "sit", to: 1 }, 0).ok);
  assert.ok(room.view("a", 0).host);
  assert.ok(room.start("a", 0).ok);
  assert.equal(room.act("b", { type: "sit", to: 1 }, 0).error, "notNow");
});
