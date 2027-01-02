// Who is connected, who is friends with whom, and the tables. Runs on the server. It knows nothing about sockets, only a way to send.
// Friend lists live on each player's own device and are sent when they connect. Two players see each other only when both lists agree.
const Lobby = (() => {
  const inNode = typeof module !== "undefined";
  const R = inNode ? require("./room.js") : Room;
  const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const MINUTE = 60000, WEEK = 7 * 24 * 60 * MINUTE;
  const isId = (id) => typeof id === "string" && /^[A-HJ-NP-Z2-9]{8}$/.test(id);
  const ids = (list) => new Set(Array.isArray(list) ? list.slice(0, 200).filter(isId) : []);

  // idOf turns a player's secret key into the code they give to friends. random(n) is a whole number below n.
  function create({ idOf, newKey, random, maxRooms = 2000, onReport = () => {}, mail: kept = [], onMail = () => {}, tables = [], onTable = () => {} }) {
    const rooms = new Map();
    const moved = new Set(); // tables that changed since they were last written down
    for (const saved of tables) { for (const s of saved.seats) if (s?.key) s.here = false; rooms.set(saved.code, R.create({ code: saved.code, saved })); }
    const players = new Map(); // key -> player
    const keys = new Map(); // friend code -> key
    const mail = new Map(kept); // friend code -> { requests, accepted }: waits for people who are not connected
    const keep = (id) => onMail(id, mail.get(id) || null); // the server writes it down, so it survives a restart

    const byId = (id) => players.get(keys.get(id));
    const person = (p) => ({ id: p.id, ...p.who });
    const roomOf = (p) => rooms.get(p?.code);
    const friends = (a, b) => Boolean(a && b) && a.friends.has(b.id) && b.friends.has(a.id);
    const box = (id, at) => { if (!mail.has(id)) mail.set(id, { requests: [], accepted: [], at }); const m = mail.get(id); m.at = at; return m; };

    function tell(room, at) { moved.add(room.state.code); for (const s of room.people()) { const p = players.get(s.key); p?.send?.({ type: "room", room: room.view(s.key, at, p.blocked) }); } }
    function tellFriends(p) {
      if (!p?.send) return;
      const list = [...p.friends].map(byId).filter((f) => f?.send && friends(p, f)).map((f) => ({ ...person(f), state: roomOf(f)?.playing() ? "busy" : "on" }));
      p.send({ type: "friends", list });
    }
    function around(p) { tellFriends(p); for (const id of p.friends) { const f = byId(id); if (friends(p, f)) tellFriends(f); } }
    function tellRequests(p) { p.send?.({ type: "requests", list: (mail.get(p.id)?.requests || []).filter((r) => !p.blocked.has(r.id)) }); }

    function connect(hello, send, at) {
      const key = typeof hello.key === "string" && /^[\w-]{24}$/.test(hello.key) ? hello.key : newKey();
      const old = players.get(key);
      // Already open on another device: that one stays, unless the player asks to play here.
      if (old?.send && hello.device && !hello.take && old.device !== hello.device) { send({ type: "elsewhere" }); send(null); return null; }
      const mine = old?.code || [...rooms.values()].find((r) => r.people().some((s) => s.key === key))?.state.code || null;
      const p = { key, id: idOf(key), send, who: R.person(hello.who), code: mine, device: hello.device || null, friends: ids(hello.friends), blocked: ids(hello.blocked), goneAt: null };
      if (old?.send) old.send(null);
      players.set(key, p);
      keys.set(p.id, key);
      send({ type: "hello", key, id: p.id });
      for (const friend of mail.get(p.id)?.accepted.splice(0) || []) { p.friends.add(friend.id); send({ type: "friend", person: friend }); keep(p.id); }
      tellRequests(p);
      const room = roomOf(p);
      if (room && room.join(key, { ...p.who, id: p.id }, at).ok) tell(room, at); else p.code = null;
      around(p);
      return p;
    }
    function disconnect(p, send, at) {
      // An old connection that closes after the player came back with a new one changes nothing.
      if (p.send !== send || players.get(p.key) !== p) return;
      p.send = null;
      p.goneAt = at;
      const room = roomOf(p);
      if (room) { room.gone(p.key, at); tell(room, at); }
      around(p);
    }

    function newCode() {
      let code;
      do code = Array.from({ length: 5 }, () => LETTERS[random(LETTERS.length)]).join(""); while (rooms.has(code));
      return code;
    }
    function open(options, isOpen, at) {
      if (rooms.size >= maxRooms) return null;
      const code = newCode();
      const room = R.create({ code, options, open: isOpen, now: at });
      rooms.set(code, room);
      return room;
    }
    function sit(p, room, at) {
      if (!room) return { error: "busy" };
      const mine = roomOf(p);
      if (mine && mine !== room) { mine.leave(p.key, at); tell(mine, at); }
      const result = room.join(p.key, { ...p.who, id: p.id }, at);
      if (result.ok) p.code = room.state.code; else if (mine !== room) p.code = null;
      return { ...result, room, moved: true };
    }

    function befriend(a, id, at) {
      const b = byId(id), m = mail.get(a.id);
      const from = m?.requests.find((r) => r.id === id);
      if (m) { m.requests = m.requests.filter((r) => r.id !== id); keep(a.id); }
      a.friends.add(id);
      a.send?.({ type: "friend", person: b ? person(b) : from });
      if (b) b.friends.add(a.id);
      if (b?.send) b.send({ type: "friend", person: person(a) }); else { const other = box(id, at); if (other.accepted.length < 50) other.accepted.push(person(a)); keep(id); }
      tellRequests(a);
      around(a);
    }

    const social = {
      who(p, message) { p.who = R.person(message.who); around(p); },
      add(p, { id }, at) {
        id = String(id || "").toUpperCase();
        if (!isId(id)) return { error: "badFriend" };
        if (id === p.id) return { error: "ownCode" };
        if (!p.who.name) return { error: "badName" };
        p.blocked.delete(id);
        const other = byId(id);
        if (mail.get(p.id)?.requests.some((r) => r.id === id) || other?.friends.has(p.id)) { befriend(p, id, at); return {}; }
        // Answers the same whether or not the code exists, so nobody can look for codes.
        const m = box(id, at);
        m.requests = [...m.requests.filter((r) => r.id !== p.id), person(p)].slice(-30);
        keep(id);
        if (other?.send) tellRequests(other);
        p.send({ type: "asked", id });
        return {};
      },
      accept(p, { id }, at) { if (!mail.get(p.id)?.requests.some((r) => r.id === id)) return { error: "badFriend" }; befriend(p, id, at); return {}; },
      refuse(p, { id }) { if (!isId(id)) return {}; p.blocked.add(id); const m = mail.get(p.id); if (m) { m.requests = m.requests.filter((r) => r.id !== id); keep(p.id); } tellRequests(p); return {}; },
      allow(p, { id }) { p.blocked.delete(id); return {}; },
      report(p, { id }, at) {
        const room = roomOf(p), other = room?.state.seats.find((s) => s?.id === id);
        if (!other || id === p.id || at - (p.reported?.[id] ?? -Infinity) < MINUTE) return {};
        p.reported = { ...p.reported, [id]: at };
        onReport({ at, by: p.id, about: id, name: other.name, said: room.state.lines.filter((line) => line.id === id).map((line) => line.text) });
        return {};
      },
      unfriend(p, { id }) { const other = byId(id); p.friends.delete(id); tellFriends(p); if (other) tellFriends(other); return {}; },
      invite(p, { id }, at) {
        const room = roomOf(p), other = byId(id);
        if (!room || room.playing()) return { error: "notNow" };
        if (!friends(p, other) || !other.send) return { error: "friendAway" };
        if (roomOf(other)?.playing()) return { error: "friendBusy" };
        if (at - (p.invited?.[id] ?? -Infinity) < 5000) return {};
        p.invited = { ...p.invited, [id]: at };
        other.send({ type: "invited", from: person(p), table: room.state.code });
        return {};
      },
    };

    function handle(p, message, at) {
      if (Object.hasOwn(social, message.type)) {
        const result = social[message.type](p, message, at);
        if (result?.error) p.send?.({ type: "error", error: result.error });
        return;
      }
      if (message.who) p.who = R.person(message.who);
      const mine = roomOf(p);
      const was = mine?.playing();
      let result;
      if (message.type === "create") result = sit(p, open(message.options, false, at), at);
      else if (message.type === "join") {
        const found = rooms.get(String(message.code || "").toUpperCase());
        result = found ? sit(p, found, at) : { error: "noTable" };
      } else if (message.type === "quick") {
        const want = R.tidy(message.options);
        const wanted = [...rooms.values()].find((r) => r.state.open && !r.state.match && r.people().length < want.players && r.state.options.players === want.players && r.state.options.teams === want.teams && r.state.options.target === want.target);
        result = sit(p, wanted || open(message.options, true, at), at);
      } else if (!mine) result = { error: "notHere" };
      else if (message.type === "leave") { mine.leave(p.key, at); p.code = null; result = { ok: true, moved: true }; }
      else if (message.type === "start") result = mine.start(p.key, at);
      else result = mine.act(p.key, message, at);

      const room = result.room || mine;
      if (result.error) p.send?.({ type: "error", error: result.error });
      if (result.ok && room) { tell(room, at); changed(room, room === mine ? was : false); }
      if (result.moved) around(p);
    }
    // Friends see "in a match" when one starts or ends.
    function changed(room, was) { if (Boolean(room.playing()) !== Boolean(was)) for (const s of room.people()) { const p = players.get(s.key); if (p) around(p); } }

    function tick(at) {
      for (const [code, room] of rooms) {
        if (room.people().some((s) => s.here)) room.emptyAt = null; else if (!room.emptyAt) room.emptyAt = at;
        if (room.emptyAt && at - room.emptyAt > (room.playing() ? 3 : 15) * MINUTE) { rooms.delete(code); moved.add(code); continue; }
        const was = room.playing();
        if (!room.emptyAt && room.tick(at)) { tell(room, at); changed(room, was); }
      }
    }
    // Writes the tables down, so that nobody loses one when the server restarts.
    function store() { for (const code of moved) onTable(code, rooms.get(code)?.state || null); moved.clear(); }
    function sweep(at) {
      for (const [key, p] of players) if (!p.send && at - p.goneAt > 10 * MINUTE) { players.delete(key); keys.delete(p.id); }
      for (const [id, m] of mail) if (at - m.at > WEEK || (!m.requests.length && !m.accepted.length)) { mail.delete(id); keep(id); }
      while (mail.size > 50000) { const id = mail.keys().next().value; mail.delete(id); keep(id); }
    }
    return { connect, disconnect, handle, tick, sweep, store, rooms, players };
  }
  return { create, isId };
})();
if (typeof module !== "undefined") module.exports = Lobby;
