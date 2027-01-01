// Online tables over WebSocket. Everything is in memory: no accounts and no database.
const http = require("node:http");
const { randomBytes, randomInt } = require("node:crypto");
const { WebSocketServer } = require("ws");
const Room = require("../web/js/room.js");

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const MAX_ROOMS = 2000;
const EMPTY = 60000;

function serve({ port = Number(process.env.PORT || 4100), origins = (process.env.ORIGINS || "").split(",").filter(Boolean) } = {}) {
  const rooms = new Map();
  const players = new Map(); // key -> { socket, code }

  const server = http.createServer((request, response) => {
    response.writeHead(request.url === "/health" ? 200 : 404, { "content-type": "application/json" });
    response.end(JSON.stringify({ ok: request.url === "/health", tables: rooms.size }));
  });
  const sockets = new WebSocketServer({ server, maxPayload: 2048, verifyClient: ({ origin }) => !origins.length || !origin || origins.includes(origin) });

  const send = (socket, message) => { if (socket?.readyState === 1) socket.send(JSON.stringify(message)); };
  function tell(room) {
    const now = Date.now();
    for (const p of room.people()) send(players.get(p.key)?.socket, { type: "room", room: room.view(p.key, now) });
  }
  function newCode() {
    let code;
    do code = Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join(""); while (rooms.has(code));
    return code;
  }
  function open(options, isOpen) {
    if (rooms.size >= MAX_ROOMS) return null;
    const code = newCode();
    const room = Room.create({ code, options, open: isOpen });
    rooms.set(code, room);
    return room;
  }

  function handle(key, message) {
    const now = Date.now();
    const me = players.get(key);
    const mine = rooms.get(me.code);
    const sit = (room) => {
      if (!room) return { error: "busy" };
      if (mine && mine !== room) { mine.leave(key, now); tell(mine); }
      const result = room.join(key, message.who, now);
      if (result.ok) me.code = room.state.code;
      return { ...result, room };
    };
    let result, room = mine;
    if (message.type === "create") result = sit(open(message.options, false));
    else if (message.type === "join") {
      const found = rooms.get(String(message.code || "").toUpperCase());
      result = found ? sit(found) : { error: "noTable" };
    } else if (message.type === "quick") {
      const wanted = [...rooms.values()].find((r) => r.state.open && !r.state.match && r.people().length < 4 && r.state.options.teams === Boolean(message.options?.teams) && r.state.options.target === message.options?.target);
      result = sit(wanted || open(message.options, true));
    } else if (!mine) result = { error: "notHere" };
    else if (message.type === "leave") { mine.leave(key, now); me.code = null; send(me.socket, { type: "left" }); result = { ok: true }; }
    else if (message.type === "start") result = mine.start(key, now);
    else result = mine.act(key, message, now);

    room = result.room || room;
    if (result.error) send(me.socket, { type: "error", error: result.error });
    if (result.ok && room) tell(room);
  }

  sockets.on("connection", (socket) => {
    let key = null, spent = 0;
    const calm = setInterval(() => { spent = 0; }, 5000);
    socket.alive = true;
    socket.on("pong", () => { socket.alive = true; });
    socket.on("error", () => {});
    socket.on("message", (data) => {
      if (++spent > 40) { socket.close(1008); return; }
      let message;
      try { message = JSON.parse(data); } catch { return; }
      if (!message || typeof message !== "object") return;
      if (!key) {
        if (message.type !== "hello") return;
        // The key is a secret between one player and the server. It brings them back to their seat.
        key = typeof message.key === "string" && players.has(message.key) ? message.key : randomBytes(18).toString("base64url");
        const old = players.get(key);
        players.set(key, { socket, code: old?.code || null });
        if (old?.socket && old.socket !== socket) old.socket.close(4000);
        const room = rooms.get(old?.code);
        send(socket, { type: "hello", key });
        if (room && room.join(key, message.who, Date.now()).ok) tell(room);
        else players.get(key).code = null;
        return;
      }
      if (players.get(key)?.socket !== socket) return;
      try { handle(key, message); } catch (error) { console.error(error); send(socket, { type: "error", error: "unknown" }); }
    });
    socket.on("close", () => {
      clearInterval(calm);
      const me = players.get(key);
      if (!me || me.socket !== socket) return;
      me.socket = null;
      me.goneAt = Date.now();
      const room = rooms.get(me.code);
      if (room) { room.gone(key, Date.now()); tell(room); }
    });
  });

  const beat = setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms) {
      if (room.people().some((p) => p.here)) room.emptyAt = null;
      else if (!room.emptyAt) room.emptyAt = now;
      if (room.emptyAt && now - room.emptyAt > EMPTY) { rooms.delete(code); continue; }
      if (!room.emptyAt && room.tick(now)) tell(room);
    }
    for (const [key, p] of players) if (!p.socket && now - p.goneAt > 10 * EMPTY) players.delete(key);
  }, 200);
  const pulse = setInterval(() => {
    for (const socket of sockets.clients) { if (!socket.alive) { socket.terminate(); continue; } socket.alive = false; socket.ping(); }
  }, 30000);

  return new Promise((ready) => server.listen(port, () => ready({
    port: server.address().port, rooms,
    close: () => { clearInterval(beat); clearInterval(pulse); for (const s of sockets.clients) s.terminate(); return new Promise((done) => server.close(done)); },
  })));
}

if (require.main === module) serve().then(({ port }) => console.log(`Murlan online on port ${port}`));
module.exports = { serve };
