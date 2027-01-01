const test = require("node:test");
const assert = require("node:assert");
const Account = require("../js/account.js");
const Stats = require("../js/stats.js");

function browser() {
  const kept = {};
  Account.use({ getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } });
  return kept;
}

test("plays without an account", () => {
  browser();
  Account.save({ stats: { won: 2 } });
  assert.equal(Account.loggedIn(), false);
  assert.equal(Account.load().stats.won, 2);
});

test("a new account takes over what the guest played", async () => {
  const kept = browser();
  Account.save({ options: { lang: "en" }, stats: { won: 2 } });
  assert.deepEqual(await Account.signUp({ name: "Arta", password: "secret1", avatar: 3 }), { ok: true });
  assert.equal(Account.load().stats.won, 2);
  assert.deepEqual(Account.load().profile, { name: "Arta", avatar: 3 });
  assert.ok(!JSON.stringify(kept).includes("secret1"));
  Account.logOut();
  assert.equal(Account.load().stats, undefined);
  assert.equal(Account.load().options.lang, "en");
});

test("logging in needs the right name and password, and accounts stay apart", async () => {
  browser();
  await Account.signUp({ name: "Arta", password: "secret1" });
  Account.save({ stats: { won: 5 } });
  Account.logOut();
  await Account.signUp({ name: "Genti", password: "secret2" });
  assert.equal(Account.load().stats, undefined);
  Account.logOut();
  assert.equal((await Account.logIn({ name: "Arta", password: "secret2" })).error, "wrong");
  assert.equal((await Account.logIn({ name: "Nobody", password: "secret2" })).error, "unknown");
  assert.equal(Account.loggedIn(), false);
  assert.ok((await Account.logIn({ name: " arta ", password: "secret1" })).ok);
  assert.equal(Account.load().stats.won, 5);
  Account.remove();
  assert.equal((await Account.logIn({ name: "Arta", password: "secret1" })).error, "unknown");
});

test("refuses bad names, short passwords and names in use", async () => {
  browser();
  assert.equal((await Account.signUp({ name: "ab", password: "secret1" })).error, "badName");
  assert.equal((await Account.signUp({ name: "<b>hi</b>", password: "secret1" })).error, "badName");
  assert.equal((await Account.signUp({ name: "Zoë", password: "12345" })).error, "badPassword");
  assert.ok((await Account.signUp({ name: "constructor", password: "secret1" })).ok);
  assert.equal((await Account.signUp({ name: "Constructor", password: "secret1" })).error, "taken");
});

test("counts hands, matches, streaks and badges", () => {
  const points = [3, 2, 1, 0];
  const match = { phase: "over", out: [0, 1, 2, 3], winners: [0], players: [{ score: 21 }, { score: 9 }, { score: 7 }, { score: 5 }] };
  let stats = Stats.fill({ matches: 1, won: 0, hands: 4, first: 2 });
  assert.equal(stats.points, 6);
  for (let i = 0; i < 3; i++) stats = Stats.hand(stats, match, 0, "hard", points, 1);
  assert.deepEqual([stats.matches, stats.won, stats.streak, stats.best, stats.hardWins, stats.points], [4, 3, 3, 3, 3, 15]);
  stats = Stats.hand(stats, { ...match, winners: [1], out: [1, 0, 2, 3] }, 0, "easy", points, 1);
  assert.deepEqual([stats.streak, stats.best, stats.history.length], [0, 3, 4]);
  assert.ok(Stats.badges(stats).find((b) => b.key === "best").done);
  assert.equal(Stats.rank({ points: 130 }).at, 2);
  assert.equal(Stats.rank({ points: 9000 }).part, 1);
});
