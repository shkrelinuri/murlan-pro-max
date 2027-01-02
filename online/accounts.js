// Accounts: a username, a password and everything the player has saved. Works with any SQLite behind db.all and db.run.
const { randomBytes, createHash, timingSafeEqual } = require("node:crypto");
const Words = require("../web/js/words.js");

const ROUNDS = 100000, TIMES = 3; // Cloudflare allows 100000 rounds in one go, so it is done three times over
const DAY = 24 * 60 * 60 * 1000;
const SESSION = 180 * DAY;
const BIGGEST = 300000; // letters in a save

const TABLES = [
  "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, handle TEXT NOT NULL UNIQUE, password TEXT, created INTEGER NOT NULL, rev INTEGER NOT NULL DEFAULT 1, data TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user INTEGER NOT NULL, seen INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user)",
];

const clean = (name) => String(name ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
const handleOf = (name) => clean(name).toLowerCase();
const validName = (name) => /^[\p{L}\p{N}_ ]{3,16}$/u.test(name) && Words.clean(name) === name;
const sha = (text) => createHash("sha256").update(text).digest("hex");
const isSave = (data) => Boolean(data) && typeof data === "object" && !Array.isArray(data);

async function stretch(password, salt) {
  let secret = new TextEncoder().encode(password);
  for (let i = 0; i < TIMES; i++) {
    const key = await crypto.subtle.importKey("raw", secret, "PBKDF2", false, ["deriveBits"]);
    secret = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS }, key, 256));
  }
  return Buffer.from(secret);
}
// The way it was made is kept next to it, so it can be made stronger later.
async function seal(password) { const salt = randomBytes(16); return `pbkdf2-${TIMES}x${ROUNDS}$${salt.toString("hex")}$${(await stretch(password, salt)).toString("hex")}`; }
async function opens(password, sealed) {
  const [, salt, hash] = sealed.split("$");
  return timingSafeEqual(await stretch(password, Buffer.from(salt, "hex")), Buffer.from(hash, "hex"));
}

// Counts tries, so that nobody can guess passwords or make accounts by the thousand.
function limiter(most, time) {
  const seen = new Map();
  return {
    full(key, at) { const s = seen.get(key); return Boolean(s) && s.until > at && s.count >= most; },
    add(key, at) {
      if (seen.size > 20000) for (const [k, s] of seen) if (s.until <= at) seen.delete(k);
      const s = seen.get(key);
      if (!s || s.until <= at) seen.set(key, { count: 1, until: at + time }); else s.count++;
    },
    clear(key) { seen.delete(key); },
  };
}

function create(db) {
  for (const sql of TABLES) db.run(sql);
  const guesses = limiter(10, 15 * 60000), fromPlace = limiter(60, 15 * 60000), signUps = limiter(20, 60 * 60000);

  const byHandle = (handle) => db.all("SELECT * FROM users WHERE handle = ?", handle)[0];
  function open(user, at) {
    const token = randomBytes(32).toString("base64url");
    db.run("INSERT INTO sessions (token, user, seen) VALUES (?, ?, ?)", sha(token), user, at);
    return token;
  }
  function whose(token, at) {
    if (typeof token !== "string" || token.length !== 43) return null;
    const id = sha(token);
    const user = db.all("SELECT users.*, sessions.seen FROM sessions JOIN users ON users.id = sessions.user WHERE sessions.token = ?", id)[0];
    if (!user || at - user.seen > SESSION) return null;
    if (at - user.seen > DAY) db.run("UPDATE sessions SET seen = ? WHERE token = ?", at, id);
    return user;
  }
  const show = (user) => ({ name: user.name, since: user.created, rev: user.rev });

  const actions = {
    async signup({ name, password, data }, { ip, at }) {
      name = clean(name);
      if (!validName(name)) return { error: "badName" };
      if (typeof password !== "string" || password.length < 6 || password.length > 100) return { error: "badPassword" };
      const text = JSON.stringify(isSave(data) ? data : {});
      if (text.length > BIGGEST) return { error: "tooBig" };
      if (byHandle(handleOf(name))) return { error: "taken" };
      if (signUps.full(ip, at)) return { error: "tooMany" };
      signUps.add(ip, at);
      const password2 = await seal(password);
      // Someone else may have taken the name in the meantime.
      if (byHandle(handleOf(name))) return { error: "taken" };
      db.run("INSERT INTO users (name, handle, password, created, data) VALUES (?, ?, ?, ?, ?)", name, handleOf(name), password2, at, text);
      const user = byHandle(handleOf(name));
      return { token: open(user.id, at), ...show(user) };
    },
    async login({ name, password }, { ip, at }) {
      const handle = handleOf(name), key = `${ip} ${handle}`;
      if (guesses.full(key, at) || fromPlace.full(ip, at)) return { error: "tooMany" };
      const user = byHandle(handle);
      guesses.add(key, at);
      fromPlace.add(ip, at);
      if (!user) return { error: "unknown" };
      if (!user.password || typeof password !== "string" || password.length > 100 || !(await opens(password, user.password))) return { error: "wrong" };
      guesses.clear(key);
      // Read again: it may have been saved or deleted while the password was checked.
      const now = byHandle(handle);
      if (!now) return { error: "unknown" };
      return { token: open(now.id, at), ...show(now), data: JSON.parse(now.data) };
    },
    logout(_, { token }) { db.run("DELETE FROM sessions WHERE token = ?", sha(String(token))); return { ok: true }; },
    // Sends the save only when it is not the one the device already has.
    me({ rev }, { user }) { return { ...show(user), ...(rev === user.rev ? {} : { data: JSON.parse(user.data) }) }; },
    // "rev" is the save this one was made from. When another device saved since then, nothing is lost: that save is sent back.
    save({ rev, data }, { user }) {
      if (!isSave(data)) return { error: "badSave" };
      const text = JSON.stringify(data);
      if (text.length > BIGGEST) return { error: "tooBig" };
      if (rev !== user.rev) return { error: "newer", rev: user.rev, data: JSON.parse(user.data) };
      db.run("UPDATE users SET data = ?, rev = rev + 1 WHERE id = ?", text, user.id);
      return { rev: user.rev + 1 };
    },
    remove(_, { user }) { db.run("DELETE FROM sessions WHERE user = ?", user.id); db.run("DELETE FROM users WHERE id = ?", user.id); return { ok: true }; },
  };
  const OPEN = ["signup", "login", "logout"];
  const STATUS = { tooMany: 429, loggedOut: 401, newer: 409, tooBig: 413, unknown: 404, taken: 409 };

  // Answers { status, body }.
  async function answer(action, message, { token, ip, at }) {
    if (!Object.hasOwn(actions, action) || !message || typeof message !== "object") return { status: 404, body: { error: "notFound" } };
    const user = OPEN.includes(action) ? null : whose(token, at);
    const body = !user && !OPEN.includes(action) ? { error: "loggedOut" } : await actions[action](message, { token, ip, at, user });
    return { status: body.error ? STATUS[body.error] || 400 : 200, body };
  }

  return { answer, nameFor: (token, at) => whose(token, at)?.name || null, isTaken: (name) => Boolean(name) && Boolean(byHandle(handleOf(name))), tidy: (at) => db.run("DELETE FROM sessions WHERE seen < ?", at - SESSION) };
}
module.exports = { create, BIGGEST };
