// Accounts, friends and online tables on any computer with Node. Accounts are kept in one SQLite file.
const http = require("node:http");
const { DatabaseSync } = require("node:sqlite");
const { WebSocketServer } = require("ws");
const Hall = require("./hall.js");

function database(file) {
  const sqlite = new DatabaseSync(file);
  sqlite.exec("PRAGMA journal_mode = WAL");
  return { all: (sql, ...values) => sqlite.prepare(sql).all(...values), run: (sql, ...values) => { sqlite.prepare(sql).run(...values); }, close: () => sqlite.close() };
}

function serve({ port = Number(process.env.PORT || 4100), file = process.env.DATA || "murlan.db", behindProxy = process.env.BEHIND_PROXY === "1" } = {}) {
  const db = database(file);
  const hall = Hall.create(db);
  // Behind a proxy the last address in the list is the one the proxy saw itself.
  const ipOf = (request) => (behindProxy && String(request.headers["x-forwarded-for"] || "").split(",").pop().trim()) || request.socket.remoteAddress;

  const server = http.createServer((request, response) => {
    const parts = [];
    let size = 0;
    request.on("data", (part) => { size += part.length; if (size > Hall.LONGEST) { response.writeHead(413, { connection: "close" }).end(); request.destroy(); } else parts.push(part); });
    request.on("error", () => {});
    request.on("end", async () => {
      const { status, headers, body } = await hall.ask({ method: request.method, path: request.url.split("?")[0], text: Buffer.concat(parts).toString(), authorization: request.headers.authorization, ip: ipOf(request) });
      response.writeHead(status, headers).end(body);
    });
  });
  const sockets = new WebSocketServer({ server, maxPayload: 8192 });
  sockets.on("connection", (socket) => {
    const link = hall.connect((text) => { if (socket.readyState === 1) socket.send(text); }, (code) => socket.close(code));
    socket.on("error", () => {});
    socket.on("message", (data) => link.hear(data.toString()));
    socket.on("close", link.gone);
  });

  const beat = setInterval(hall.tick, 200);
  const pulse = setInterval(hall.sweep, 30000);
  return new Promise((ready) => server.listen(port, () => ready({
    port: server.address().port,
    close: () => { clearInterval(beat); clearInterval(pulse); const gone = [...sockets.clients].map((s) => new Promise((done) => { s.on("close", done); s.terminate(); })); server.closeAllConnections(); return Promise.all([...gone, new Promise((done) => server.close(done))]).then(() => { db.close(); }); },
  })));
}

if (require.main === module) serve().then(({ port }) => console.log(`Murlan online on port ${port}`));
module.exports = { serve };
