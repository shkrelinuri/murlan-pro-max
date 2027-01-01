// Online tables and friends over WebSocket. Everything is in memory: no accounts and no database.
const http = require("node:http");
const { randomBytes, randomInt, createHash } = require("node:crypto");
const { WebSocketServer } = require("ws");
const Lobby = require("../web/js/lobby.js");

// The friend code is made from the secret key, so it stays the same when the server restarts.
const SIGNS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const idOf = (key) => [...createHash("sha256").update(`friend ${key}`).digest().subarray(0, 8)].map((b) => SIGNS[b % 32]).join("");

function serve({ port = Number(process.env.PORT || 4100), origins = (process.env.ORIGINS || "").split(",").filter(Boolean) } = {}) {
  const lobby = Lobby.create({ idOf, newKey: () => randomBytes(18).toString("base64url"), random: randomInt, onReport: (report) => console.log(`REPORT ${JSON.stringify(report)}`) });
  const server = http.createServer((request, response) => {
    response.writeHead(request.url === "/health" ? 200 : 404, { "content-type": "application/json" });
    response.end(JSON.stringify({ ok: request.url === "/health", tables: lobby.rooms.size }));
  });
  const sockets = new WebSocketServer({ server, maxPayload: 8192, verifyClient: ({ origin }) => !origins.length || !origin || origins.includes(origin) });

  sockets.on("connection", (socket) => {
    let player = null, spent = 0;
    // null means the same player opened the game somewhere else.
    const send = (message) => { if (message === null) socket.close(4000); else if (socket.readyState === 1) socket.send(JSON.stringify(message)); };
    const calm = setInterval(() => { spent = 0; }, 5000);
    socket.alive = true;
    socket.on("pong", () => { socket.alive = true; });
    socket.on("error", () => {});
    socket.on("message", (data) => {
      if (++spent > 40) { socket.close(1008); return; }
      let message;
      try { message = JSON.parse(data); } catch { return; }
      if (!message || typeof message !== "object") return;
      try {
        if (!player) { if (message.type === "hello") player = lobby.connect(message, send, Date.now()); } else if (player.send === send) lobby.handle(player, message, Date.now());
      } catch (error) { console.error(error); send({ type: "error", error: "unknown" }); }
    });
    socket.on("close", () => { clearInterval(calm); if (player) lobby.disconnect(player, send, Date.now()); });
  });

  const beat = setInterval(() => lobby.tick(Date.now()), 200);
  const pulse = setInterval(() => {
    lobby.sweep(Date.now());
    for (const socket of sockets.clients) { if (!socket.alive) { socket.terminate(); continue; } socket.alive = false; socket.ping(); }
  }, 30000);

  return new Promise((ready) => server.listen(port, () => ready({
    port: server.address().port,
    close: () => { clearInterval(beat); clearInterval(pulse); for (const s of sockets.clients) s.terminate(); return new Promise((done) => server.close(done)); },
  })));
}

if (require.main === module) serve().then(({ port }) => console.log(`Murlan online on port ${port}`));
module.exports = { serve };
