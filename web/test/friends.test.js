const test = require("node:test");
const assert = require("node:assert");
const Lobby = require("../js/lobby.js");

function world() {
  let n = 0, now = 1000;
  const lobby = Lobby.create({ idOf: (key) => key.slice(0, 8).toUpperCase(), newKey: () => `${"abcdefgh"[n++].repeat(8)}0123456789abcdef`, random: (max) => Math.floor(Math.random() * max) });
  const join = (name, extra = {}) => {
    const me = { seen: [] };
    const send = (m) => me.seen.push(m);
    me.p = lobby.connect({ who: { name, avatar: 1 }, ...extra }, send, now);
    me.id = me.p.id;
    me.do = (type, more = {}) => lobby.handle(me.p, { type, ...more }, now += 10);
    me.last = (type) => me.seen.filter((m) => m?.type === type).at(-1);
    me.off = () => lobby.disconnect(me.p, send, now);
    return me;
  };
  return { lobby, join };
}

test("asking, accepting and seeing each other online", () => {
  const { join } = world();
  const a = join("Arta"), b = join("Genti");
  a.do("add", { id: b.id });
  assert.equal(b.last("requests").list[0].name, "Arta");
  assert.deepEqual(a.last("friends").list, []);
  b.do("accept", { id: a.id });
  assert.equal(a.last("friend").person.name, "Genti");
  assert.equal(a.last("friends").list[0].state, "on");
  assert.equal(b.last("friends").list[0].id, a.id);
  b.off();
  assert.deepEqual(a.last("friends").list, []);
});

test("a request waits for someone who is away, and so does the answer", () => {
  const { join } = world();
  const a = join("Arta");
  a.do("add", { id: "BBBBBBBB" });
  a.off();
  const b = join("Genti");
  assert.equal(b.last("requests").list.length, 1);
  b.do("accept", { id: a.id });
  const again = join("Arta", { key: a.p.key });
  assert.equal(again.last("friend").person.name, "Genti");
});

test("nobody is shown as a friend on one person's word", () => {
  const { join } = world();
  const a = join("Arta");
  const liar = join("Liar", { friends: [a.id] });
  assert.deepEqual(liar.last("friends").list, []);
  liar.do("accept", { id: a.id });
  assert.equal(liar.last("error").error, "badFriend");
  a.do("create", {});
  a.do("invite", { id: liar.id });
  assert.equal(a.last("error").error, "friendAway");
});

test("someone who was refused can't ask again, and removing works for both", () => {
  const { join } = world();
  const a = join("Arta"), b = join("Genti");
  a.do("add", { id: b.id });
  b.do("refuse", { id: a.id });
  a.do("add", { id: b.id });
  assert.deepEqual(b.last("requests").list, []);
  b.do("add", { id: a.id });
  assert.equal(b.last("friends").list.length, 1);
  a.do("unfriend", { id: b.id });
  assert.deepEqual(b.last("friends").list, []);
});

test("inviting a friend brings them to the table, and a match shows as busy", () => {
  const { join, lobby } = world();
  const a = join("Arta"), b = join("Genti"), c = join("Dona");
  for (const x of [b, c]) { a.do("add", { id: x.id }); x.do("accept", { id: a.id }); }
  a.do("create", { options: { seconds: 10 } });
  a.do("invite", { id: b.id });
  const { table, from } = b.last("invited");
  assert.equal(from.name, "Arta");
  b.do("join", { code: table });
  assert.equal(a.last("room").room.seats.filter(Boolean).length, 2);
  a.do("start");
  assert.ok(b.last("room").room.match);
  assert.equal(c.last("friends").list.find((f) => f.id === a.id).state, "busy");
  a.do("leave");
  assert.equal(c.last("friends").list.find((f) => f.id === a.id).state, "on");
  assert.equal(lobby.rooms.size, 1);
});

test("the time for a turn is what the table chose", () => {
  const { join, lobby } = world();
  const a = join("Arta");
  for (const [asked, got] of [[10, 10], [30, 30], [1, 20], [undefined, 20]]) {
    a.do("create", { options: { seconds: asked } });
    assert.equal(a.last("room").room.options.seconds, got);
  }
  a.do("start");
  let now = 1e6;
  for (let i = 0; i < 400; i++) { lobby.tick(now += 950); const r = a.last("room").room; if (r.match.turn === 0) { assert.equal(r.total, 20000); return; } }
  assert.fail("never my turn");
});

test("a report carries what that player wrote, once", () => {
  const reports = [];
  let n = 0;
  const lobby = Lobby.create({ idOf: (key) => key.slice(0, 8).toUpperCase(), newKey: () => `${"abcdefgh"[n++].repeat(8)}0123456789abcdef`, random: (max) => Math.floor(Math.random() * max), onReport: (r) => reports.push(r) });
  const a = lobby.connect({ who: { name: "Arta" } }, () => {}, 0), b = lobby.connect({ who: { name: "Genti" } }, () => {}, 0);
  lobby.handle(a, { type: "create" }, 1);
  lobby.handle(b, { type: "join", code: a.code }, 2);
  lobby.handle(b, { type: "say", text: "something rude" }, 5000);
  lobby.handle(a, { type: "report", id: b.id }, 6000);
  lobby.handle(a, { type: "report", id: b.id }, 6100);
  lobby.handle(a, { type: "report", id: "ZZZZZZZZ" }, 6200);
  assert.equal(reports.length, 1);
  assert.deepEqual(reports[0].said, ["something rude"]);
});
