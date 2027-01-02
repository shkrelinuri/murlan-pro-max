const test = require("node:test");
const assert = require("node:assert");
const WebSocket = require("ws");
const { serve } = require("./server.js");

function player(port, name, key) {
  const socket = new WebSocket(`ws://localhost:${port}`);
  const me = { socket, seen: [], send: (m) => socket.send(JSON.stringify(m)) };
  socket.on("open", () => me.send({ type: "hello", key, who: { name, avatar: 1 } }));
  socket.on("message", (data) => { const m = JSON.parse(data); me.seen.push(m); if (m.key) me.key = m.key; if (m.room) me.room = m.room; if (m.error) me.error = m.error; });
  return me;
}
async function until(check) {
  for (let i = 0; i < 300; i++) { if (check()) return; await new Promise((r) => setTimeout(r, 10)); }
  throw new Error(`never happened: ${check}`);
}

test("two friends share a table, see only their own cards, and can come back", async () => {
  const server = await serve({ port: 0, file: ":memory:" });
  try {
    const a = player(server.port, "Arta"), b = player(server.port, "Genti");
    await until(() => a.key && b.key);
    a.send({ type: "create", options: { target: 11 }, who: { name: "Arta", avatar: 3 } });
    await until(() => a.room);
    assert.equal(a.room.code.length, 5);
    b.send({ type: "join", code: "XXXXX" });
    await until(() => b.error === "noTable");
    b.send({ type: "join", code: a.room.code.toLowerCase(), who: { name: "<script>", avatar: 99 } });
    await until(() => b.room && a.room.seats.filter(Boolean).length === 2);
    assert.equal(b.room.seats[0].name, "");
    b.send({ type: "start" });
    await until(() => b.error === "notHost");
    a.send({ type: "start" });
    await until(() => a.room.match && b.room.match);
    for (const p of [a, b]) {
      assert.ok(p.room.match.players[0].hand.every((c) => c.id));
      for (const other of p.room.match.players.slice(1)) assert.ok(other.hand.every((c) => c === null));
    }
    assert.ok(!JSON.stringify(a.seen).includes(b.key));
    const code = b.room.code;
    b.socket.close();
    await until(() => a.room.seats.some((s) => !s.here));
    const again = player(server.port, "Genti", b.key);
    await until(() => again.room);
    assert.equal(again.room.code, code);
    await until(() => a.room.seats.every((s) => s.here));
  } finally { await server.close(); }
});
