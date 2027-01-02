// What both servers share: accounts, friends and tables. server.js runs it on Node and worker.js on Cloudflare.
const { randomBytes, randomInt, createHash } = require("node:crypto");
const Lobby = require("../web/js/lobby.js");
const Accounts = require("./accounts.js");

// The friend code is made from the secret key, so it stays the same when the server restarts.
const SIGNS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const idOf = (key) => [...createHash("sha256").update(`friend ${key}`).digest().subarray(0, 8)].map((b) => SIGNS[b % 32]).join("");
const SILENT = 150000; // the page says something every 25 seconds, so after this long it is gone
const HEADERS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "GET, POST", "access-control-max-age": "86400", "cache-control": "no-store", "content-type": "application/json" };

function create(db) {
  db.run("CREATE TABLE IF NOT EXISTS mail (id TEXT PRIMARY KEY, letters TEXT NOT NULL)");
  db.run("CREATE TABLE IF NOT EXISTS reports (at INTEGER NOT NULL, report TEXT NOT NULL)");
  db.run("CREATE TABLE IF NOT EXISTS tables (code TEXT PRIMARY KEY, state TEXT NOT NULL)");
  const accounts = Accounts.create(db);
  const lobby = Lobby.create({
    idOf, newKey: () => randomBytes(18).toString("base64url"), random: randomInt,
    onReport(report) { console.log(`REPORT ${JSON.stringify(report)}`); db.run("INSERT INTO reports (at, report) VALUES (?, ?)", report.at, JSON.stringify(report)); },
    mail: db.all("SELECT id, letters FROM mail").map(({ id, letters }) => [id, JSON.parse(letters)]),
    onMail(id, letters) { if (letters) db.run("INSERT INTO mail (id, letters) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET letters = excluded.letters", id, JSON.stringify(letters)); else db.run("DELETE FROM mail WHERE id = ?", id); },
    tables: db.all("SELECT state FROM tables").map(({ state }) => JSON.parse(state)),
    // What was said at the table is not written down.
    onTable(code, state) { if (state) db.run("INSERT INTO tables (code, state) VALUES (?, ?) ON CONFLICT (code) DO UPDATE SET state = excluded.state", code, JSON.stringify({ ...state, lines: [], said: [null, null, null, null] })); else db.run("DELETE FROM tables WHERE code = ?", code); },
  });
  const links = new Set();
  let ticks = 0;

  // One connected page. "write" sends text and "close" ends the connection.
  function connect(write, close) {
    let player = null, token = null, spent = 0, since = 0;
    const link = { heard: Date.now(), close };
    links.add(link);
    // null means the same player opened the game somewhere else.
    const send = (message) => { if (message === null) close(4000); else write(JSON.stringify(message)); };

    // A name with an account can only be used by that account.
    function vouch(who, at) {
      const mine = token && accounts.nameFor(token, at);
      if (mine) return { ...who, name: mine };
      return accounts.isTaken(who.name) ? null : who;
    }
    function hear(text) {
      const at = Date.now();
      link.heard = at;
      if (at - since > 5000) { since = at; spent = 0; }
      if (++spent > 40) { close(1008); return; }
      let message;
      try { message = JSON.parse(text); } catch { return; }
      if (!message || typeof message !== "object") return;
      if (message.type === "ping") { send({ type: "pong" }); return; }
      try {
        if (!player && message.type === "hello") token = message.token;
        if (message.who && typeof message.who === "object") {
          const who = vouch(message.who, at);
          if (!who && player) { send({ type: "error", error: "takenName" }); return; }
          message.who = who || { avatar: message.who.avatar };
        }
        if (!player) { if (message.type === "hello") player = lobby.connect(message, send, at); } else if (player.send === send) lobby.handle(player, message, at);
      } catch (error) { console.error(error); send({ type: "error", error: "unknown" }); }
    }
    function gone() { if (!links.delete(link)) return; if (player) lobby.disconnect(player, send, Date.now()); if (!links.size) lobby.store(); }
    return { hear, gone };
  }

  // An ordinary request. Answers { status, headers, body }.
  async function ask({ method, path, text, authorization, ip }) {
    const reply = (status, body) => ({ status, headers: HEADERS, body: body === null ? null : JSON.stringify(body) });
    if (method === "OPTIONS") return reply(204, null);
    if (path === "/health") return reply(200, { ok: true, tables: lobby.rooms.size });
    if (method !== "POST" || !path.startsWith("/account/")) return reply(404, { error: "notFound" });
    let message;
    try { message = JSON.parse(text); } catch { return reply(400, { error: "badRequest" }); }
    try {
      const { status, body } = await accounts.answer(path.slice(9), message, { token: /^Bearer (.+)$/.exec(authorization || "")?.[1], ip, at: Date.now() });
      return reply(status, body);
    } catch (error) { console.error(error); return reply(500, { error: "server" }); }
  }

  return {
    connect, ask, lobby,
    tick() { lobby.tick(Date.now()); if (++ticks % 50 === 0) lobby.store(); },
    sweep() { const at = Date.now(); lobby.sweep(at); accounts.tidy(at); for (const link of links) if (at - link.heard > SILENT) link.close(1001); },
    quiet: () => !links.size && !lobby.rooms.size,
  };
}
module.exports = { create, LONGEST: Accounts.BIGGEST * 3 };
