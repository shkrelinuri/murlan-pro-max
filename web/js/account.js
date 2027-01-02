// Who is playing, and saving for guests and accounts.
// With a server (js/config.js) the account lives there and works on every device. This browser keeps a copy, so the game also works offline.
// Without one, accounts stay in this browser.
const Account = (() => {
  const GUEST = "murlan";
  const BOOK = "murlan-accounts";
  const ROUNDS = 150000;
  let store = null;
  try { store = typeof window !== "undefined" ? window.localStorage : null; } catch { /* blocked: the game still works, nothing is kept */ }

  // The same address as online play, for ordinary requests.
  let server = typeof CONFIG !== "undefined" ? CONFIG.server.replace(/^ws/, "http").replace(/\/$/, "") : "";
  let changes = 0, asking = null;

  const read = (key) => { try { return JSON.parse(store.getItem(key)) || {}; } catch { return {}; } };
  const write = (key, value) => { try { store.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const book = () => ({ current: null, users: {}, ...read(BOOK) });
  const clean = (name) => String(name || "").trim().replace(/\s+/g, " ");
  const idOf = (name) => `@${clean(name).toLowerCase()}`;
  const validName = (name) => /^[\p{L}\p{N}_ ]{3,16}$/u.test(clean(name));

  const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const bytes = (text) => Uint8Array.from(text.match(/../g), (x) => parseInt(x, 16));

  // Only a salted hash is stored, never the password.
  async function hash(password, salt) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(salt), iterations: ROUNDS }, key, 256));
  }
  const canHash = () => typeof crypto !== "undefined" && Boolean(crypto.subtle);

  // ---------- with a server

  async function ask(action, message, token, last = false) {
    try {
      const body = JSON.stringify(message);
      const answer = await fetch(`${server}/account/${action}`, {
        method: "POST", headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, body,
        // A page that is closing can only send 64 KB. A bigger save waits for the next time.
        ...(last && body.length < 60000 ? { keepalive: true } : { signal: AbortSignal.timeout(15000) }),
      });
      return await answer.json();
    } catch { return { error: "noServer" }; }
  }
  // Keeps the account on this device. "dirty" means there is something the server doesn't have yet.
  function settle({ token, name, since, rev }, data, dirty = false) {
    const all = book();
    all.users[idOf(name)] = { token, name, created: since, rev, dirty, data };
    all.current = idOf(name);
    return write(BOOK, all) ? { ok: true } : { error: "noStorage" };
  }
  const change = (id, values) => { const all = book(); if (all.users[id]) { Object.assign(all.users[id], values); write(BOOK, all); } };
  const hands = (data) => data?.stats?.hands || 0;

  async function join({ name, password, avatar }) {
    const data = { ...read(GUEST), profile: { name: clean(name), avatar: avatar || 0 } };
    const answer = await ask("signup", { name: clean(name), password, data });
    if (answer.error) return answer;
    const kept = settle(answer, data);
    if (kept.ok) write(GUEST, { options: data.options });
    return kept;
  }
  async function enter({ name, password }) {
    const mine = book().users[idOf(name)];
    const answer = await ask("login", { name, password });
    // An account from before there was a server moves there the first time.
    if (answer.error === "unknown" && mine?.hash && canHash() && await hash(String(password), mine.salt) === mine.hash) {
      const moved = await ask("signup", { name: clean(mine.data.profile?.name || name), password, data: mine.data });
      return moved.error ? moved : settle(moved, mine.data);
    }
    if (answer.error) return answer;
    // Played here without internet and logged out before it was sent.
    const ahead = mine?.dirty && (mine.rev === answer.rev || hands(mine.data) > hands(answer.data));
    return settle(answer, ahead ? mine.data : answer.data, Boolean(ahead));
  }

  // Sends what is new here and takes what is new there. "free" is false while a save can't be swapped, in the middle of a match.
  // Answers { changed } when this device now has another save, and { out } when the account was closed or the login ran out.
  async function exchange(free, last) {
    const all = book(), id = all.current, mine = all.users[id];
    if (!server || !mine?.token) return {};
    const at = changes;
    let answer = mine.dirty ? await ask("save", { rev: mine.rev, data: mine.data }, mine.token, last) : await ask("me", { rev: mine.rev }, mine.token);
    const same = () => book().current === id && book().users[id]?.token === mine.token;
    if (!same()) return {};
    if (answer.error === "newer" && hands(mine.data) > hands(answer.data)) answer = await ask("save", { rev: answer.rev, data: mine.data }, mine.token);
    if (!same()) return {};
    if (answer.error === "loggedOut") { change(id, { token: null }); logOutHere(); return { out: true }; }
    if (answer.data && (!answer.error || answer.error === "newer")) {
      if (!free() || changes !== at) return {};
      change(id, { rev: answer.rev, data: answer.data, dirty: false });
      return { changed: true };
    }
    if (!answer.error && mine.dirty) change(id, { rev: answer.rev, dirty: changes !== at });
    return answer.error ? { error: answer.error } : {};
  }
  // One at a time, so that two saves never cross.
  function sync(free = () => true, last = false) { asking = (asking || Promise.resolve()).then(() => exchange(free, last)).catch(() => ({})); return asking; }

  // ---------- both

  async function signUp({ name, password, avatar }) {
    if (!validName(name)) return { error: "badName" };
    if (String(password).length < 6) return { error: "badPassword" };
    if (server) return join({ name, password, avatar });
    if (!canHash()) return { error: "noCrypto" };
    if (book().users[idOf(name)]) return { error: "taken" };
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const hashed = await hash(password, salt);
    const all = book();
    // What was played as a guest moves into the new account.
    const data = read(GUEST);
    data.profile = { name: clean(name), avatar: avatar || 0 };
    all.users[idOf(name)] = { salt, hash: hashed, created: Date.now(), data };
    all.current = idOf(name);
    if (!write(BOOK, all)) return { error: "noStorage" };
    write(GUEST, { options: data.options });
    return { ok: true };
  }

  async function logIn({ name, password }) {
    if (server) return enter({ name, password });
    if (!canHash()) return { error: "noCrypto" };
    const user = book().users[idOf(name)];
    if (!user) return { error: "unknown" };
    if (await hash(String(password), user.salt) !== user.hash) return { error: "wrong" };
    write(BOOK, { ...book(), current: idOf(name) });
    return { ok: true };
  }

  function logOutHere() {
    const all = book(), mine = all.users[all.current];
    // The copy of an account goes too, unless it has something the server never got.
    if (mine && !mine.hash && !mine.dirty) delete all.users[all.current];
    write(BOOK, { ...all, current: null });
  }
  async function logOut() {
    const token = user()?.token;
    if (token) { await sync(() => false); await ask("logout", {}, token); change(book().current, { token: null }); }
    logOutHere();
  }

  async function remove() {
    const token = user()?.token;
    if (token) { const answer = await ask("remove", {}, token); if (answer.error && answer.error !== "loggedOut") return answer; }
    const all = book();
    delete all.users[all.current];
    write(BOOK, { ...all, current: null });
    return { ok: true };
  }

  // With a server, an account that only exists in this browser has to log in once to move there.
  const user = () => { const all = book(), mine = all.current && all.users[all.current]; return mine && (!server || mine.token) ? mine : null; };
  const load = () => user()?.data || read(GUEST);
  function save(data) {
    const all = book();
    const mine = user() && all.users[all.current];
    if (!mine) return write(GUEST, data);
    if (mine.token && JSON.stringify(mine.data) === JSON.stringify(data)) return true;
    mine.data = data;
    if (mine.token) { mine.dirty = true; changes++; }
    return write(BOOK, all);
  }

  return { signUp, logIn, logOut, remove, load, save, sync, validName, clean, loggedIn: () => Boolean(user()), since: () => user()?.created, token: () => user()?.token || null, waiting: () => Boolean(user()?.dirty),
    use: (other, address = "") => { store = other; server = address; } };
})();

if (typeof module !== "undefined") module.exports = Account;
