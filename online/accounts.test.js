const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const WebSocket = require("ws");
const Account = require("../web/js/account.js");
const { serve } = require("./server.js");

const file = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), "murlan-")), "test.db");
function phone(server) {
  const kept = {};
  const store = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } };
  return { kept, hold() { Account.use(store, `http://localhost:${server.port}`); } };
}
async function post(port, action, message, token) {
  const answer = await fetch(`http://localhost:${port}/account/${action}`, { method: "POST", headers: token ? { authorization: `Bearer ${token}` } : {}, body: JSON.stringify(message) });
  return { status: answer.status, ...(await answer.json()) };
}

test("an account works on two phones, and no save is lost", async () => {
  const server = await serve({ port: 0, file: file() });
  try {
    const one = phone(server), two = phone(server);
    one.hold();
    Account.save({ options: { lang: "en" }, stats: { hands: 2 } });
    assert.deepEqual(await Account.signUp({ name: "Arta", password: "secret1", avatar: 3 }), { ok: true });
    assert.equal(Account.load().stats.hands, 2);
    assert.ok(!JSON.stringify(one.kept).includes("secret1"));

    two.hold();
    assert.equal((await Account.signUp({ name: "arta", password: "secret2" })).error, "taken");
    assert.equal((await Account.logIn({ name: "Arta", password: "secret2" })).error, "wrong");
    assert.equal((await Account.logIn({ name: "Nobody", password: "secret2" })).error, "unknown");
    assert.ok((await Account.logIn({ name: " ARTA ", password: "secret1" })).ok);
    assert.deepEqual(Account.load().profile, { name: "Arta", avatar: 3 });
    Account.save({ ...Account.load(), stats: { hands: 5 } });
    assert.deepEqual(await Account.sync(), {});
    assert.equal(Account.waiting(), false);

    // The first phone changed less, so it takes the longer save, but not in the middle of a match.
    one.hold();
    Account.save({ ...Account.load(), stats: { hands: 3 } });
    await Account.sync(() => false);
    assert.equal(Account.load().stats.hands, 3);
    assert.ok((await Account.sync()).changed);
    assert.equal(Account.load().stats.hands, 5);
    // And the other way round.
    Account.save({ ...Account.load(), stats: { hands: 6 } });
    await Account.sync();
    two.hold();
    Account.save({ ...Account.load(), stats: { hands: 9 } });
    await Account.sync();
    one.hold();
    await Account.sync();
    assert.equal(Account.load().stats.hands, 9);

    await Account.logOut();
    assert.equal(Account.loggedIn(), false);
    assert.ok(!JSON.stringify(one.kept).includes("hands"));
    two.hold();
    assert.ok((await Account.remove()).ok);
    assert.equal((await Account.logIn({ name: "Arta", password: "secret1" })).error, "unknown");
  } finally { await server.close(); }
});

test("playing and logging out without internet keeps the save until the next login", async () => {
  const where = file();
  let server = await serve({ port: 0, file: where });
  const one = phone(server);
  one.hold();
  await Account.signUp({ name: "Genti", password: "secret1" });
  await server.close();
  Account.save({ ...Account.load(), stats: { hands: 4 } });
  assert.equal((await Account.sync()).error, "noServer");
  await Account.logOut();
  server = await serve({ port: server.port, file: where });
  try {
    assert.ok((await Account.logIn({ name: "Genti", password: "secret1" })).ok);
    assert.equal(Account.load().stats.hands, 4);
    await Account.sync();
    assert.equal((await post(server.port, "login", { name: "Genti", password: "secret1" })).data.stats.hands, 4);
  } finally { await server.close(); }
});

test("an account from before the server moves there", async () => {
  const server = await serve({ port: 0, file: file() });
  try {
    const one = phone(server);
    Account.use({ getItem: (k) => one.kept[k] ?? null, setItem: (k, v) => { one.kept[k] = v; } });
    await Account.signUp({ name: "Dea", password: "secret1" });
    Account.save({ ...Account.load(), stats: { hands: 7 } });
    one.hold();
    assert.equal(Account.loggedIn(), false);
    assert.equal((await Account.logIn({ name: "Dea", password: "other12" })).error, "unknown");
    assert.ok((await Account.logIn({ name: "Dea", password: "secret1" })).ok);
    assert.equal((await post(server.port, "login", { name: "dea", password: "secret1" })).data.stats.hands, 7);
  } finally { await server.close(); }
});

test("refuses bad names, strangers, big saves and guessing", async () => {
  const where = file();
  const server = await serve({ port: 0, file: where });
  const { port } = server;
  try {
    for (const name of ["ab", "<b>hi</b>", "fuck", "x".repeat(17), null, {}]) assert.equal((await post(port, "signup", { name, password: "secret1" })).error, "badName", String(name));
    assert.equal((await post(port, "signup", { name: "Zoë", password: "12345" })).error, "badPassword");
    assert.equal((await post(port, "signup", { name: "Zoë", password: "secret1", data: { x: "y".repeat(400000) } })).error, "tooBig");
    const { token } = await post(port, "signup", { name: "Zoë", password: "secret1" });
    assert.equal((await post(port, "me", {})).status, 401);
    assert.equal((await post(port, "save", { rev: 1, data: {} }, "x".repeat(43))).status, 401);
    assert.equal((await post(port, "save", { rev: 1, data: [] }, token)).error, "badSave");
    assert.equal((await post(port, "constructor", {}, token)).status, 404);
    const raw = fs.readFileSync(where, "latin1") + fs.readFileSync(`${where}-wal`, "latin1");
    assert.ok(!raw.includes("secret1") && !raw.includes(token));
    for (let i = 0; i < 10; i++) assert.equal((await post(port, "login", { name: "Zoë", password: `guess${i}` })).error, "wrong");
    assert.equal((await post(port, "login", { name: "Zoë", password: "secret1" })).status, 429);
  } finally { await server.close(); }
});

test("only the account can use its name at a table, and friend requests survive a restart", async () => {
  const where = file();
  let server = await serve({ port: 0, file: where });
  const join = (hello) => { const socket = new WebSocket(`ws://localhost:${server.port}`), me = { seen: [], send: (m) => socket.send(JSON.stringify(m)) }; socket.on("open", () => me.send({ type: "hello", ...hello })); socket.on("message", (d) => { const m = JSON.parse(d); me.seen.push(m); Object.assign(me, m); }); return me; };
  const until = async (check) => { for (let i = 0; i < 300; i++) { if (check()) return; await new Promise((r) => setTimeout(r, 10)); } throw new Error(`never happened: ${check}`); };
  try {
    const { token } = await post(server.port, "signup", { name: "Arta", password: "secret1" });
    const real = join({ token, who: { name: "Someone", avatar: 1 } }), fake = join({ who: { name: "ARTA", avatar: 2 } });
    await until(() => real.key && fake.key);
    real.send({ type: "ping" });
    await until(() => real.seen.some((m) => m.type === "pong"));
    real.send({ type: "create", options: {}, who: { name: "Else", avatar: 1 } });
    await until(() => real.room);
    assert.equal(real.room.seats[0].name, "Arta");
    fake.send({ type: "join", code: real.room.code, who: { name: "arta", avatar: 2 } });
    await until(() => fake.error === "takenName");
    fake.send({ type: "join", code: real.room.code });
    await until(() => fake.room);
    assert.equal(fake.room.seats[2].name, "Arta");
    assert.equal(fake.room.seats[0].name, "");
    const away = join({ who: { name: "Genti" } });
    await until(() => away.key && away.id);
    const id = away.id, key = away.key;
    await server.close();
    server = await serve({ port: 0, file: where });
    const again = join({ token, who: {} });
    await until(() => again.key);
    again.send({ type: "add", id });
    await until(() => again.seen.some((m) => m.type === "asked"));
    await server.close();
    server = await serve({ port: 0, file: where });
    const back = join({ key, who: { name: "Genti" } });
    await until(() => back.seen.some((m) => m.type === "requests" && m.list[0]?.name === "Arta"));
  } finally { await server.close(); }
});

test("a second phone waits until it is asked to take over, and a table survives a restart", async () => {
  const where = file();
  let server = await serve({ port: 0, file: where });
  const join = (hello) => { const socket = new WebSocket(`ws://localhost:${server.port}`), me = { seen: [], send: (m) => socket.send(JSON.stringify(m)), closed: 0 }; socket.on("open", () => me.send({ type: "hello", ...hello })); socket.on("close", (code) => { me.closed = code; }); socket.on("error", () => {}); socket.on("message", (d) => { const m = JSON.parse(d); me.seen.push(m); Object.assign(me, m); }); return me; };
  const until = async (check) => { for (let i = 0; i < 300; i++) { if (check()) return; await new Promise((r) => setTimeout(r, 10)); } throw new Error(`never happened: ${check}`); };
  try {
    const who = { name: "Arta" };
    const one = join({ device: "one", who });
    await until(() => one.key);
    one.send({ type: "create", options: { players: 2 }, who });
    await until(() => one.room);
    const two = join({ device: "two", key: one.key, who });
    await until(() => two.closed === 4000);
    assert.ok(two.seen.some((m) => m.type === "elsewhere"));
    assert.equal(one.closed, 0);
    const taken = join({ device: "two", take: true, key: one.key, who });
    await until(() => taken.room && one.closed === 4000);
    const friend = join({ device: "three", who: { name: "Genti" } });
    await until(() => friend.id);
    friend.send({ type: "join", code: one.room.code, who: { name: "Genti" } });
    await until(() => friend.room);
    taken.send({ type: "start" });
    await until(() => friend.room.match);
    const cards = taken.room.match.players[0].hand.map((c) => c.id).join();
    await server.close();
    server = await serve({ port: 0, file: where });
    const back = join({ device: "two", key: one.key, who });
    await until(() => back.room?.match);
    assert.equal(back.room.code, one.room.code);
    assert.ok(cards.startsWith(back.room.match.players[0].hand[0].id) || back.room.match.players[0].hand.every((c) => cards.includes(c.id)));
  } finally { await server.close(); }
});
