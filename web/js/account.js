// Who is playing. Accounts are kept in this browser until there is a server.
// To move them to a database, replace what is inside signUp, logIn, load and save: the page only uses these functions.
const Account = (() => {
  const GUEST = "murlan";
  const BOOK = "murlan-accounts";
  const ROUNDS = 150000;
  let store = null;
  try { store = typeof window !== "undefined" ? window.localStorage : null; } catch { /* blocked: the game still works, nothing is kept */ }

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

  async function signUp({ name, password, avatar }) {
    if (!validName(name)) return { error: "badName" };
    if (String(password).length < 6) return { error: "badPassword" };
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
    if (!canHash()) return { error: "noCrypto" };
    const user = book().users[idOf(name)];
    if (!user) return { error: "unknown" };
    if (await hash(String(password), user.salt) !== user.hash) return { error: "wrong" };
    write(BOOK, { ...book(), current: idOf(name) });
    return { ok: true };
  }

  function logOut() { write(BOOK, { ...book(), current: null }); }

  function remove() {
    const all = book();
    delete all.users[all.current];
    write(BOOK, { ...all, current: null });
  }

  const user = () => { const all = book(); return (all.current && all.users[all.current]) || null; };
  const load = () => user()?.data || read(GUEST);
  function save(data) {
    const all = book();
    if (!all.current || !all.users[all.current]) return write(GUEST, data);
    all.users[all.current].data = data;
    return write(BOOK, all);
  }

  return { signUp, logIn, logOut, remove, load, save, validName, clean, loggedIn: () => Boolean(user()), since: () => user()?.created, use: (other) => { store = other; } };
})();

if (typeof module !== "undefined") module.exports = Account;
