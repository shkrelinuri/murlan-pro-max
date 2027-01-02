// One online table. Runs on the server: it holds all the cards, checks every move and gives each player only what they may see.
// Empty seats and players who leave are played by the computer.
const Room = (() => {
  const inNode = typeof module !== "undefined";
  const G = inNode ? require("./game.js") : Game;
  const B = inNode ? require("./bot.js") : Bot;
  const W = inNode ? require("./words.js") : Words;
  const WAIT = { gone: 2000, bot: 900, hand: 12000, open: 15000 };
  const BOTS = [["Noel", 12], ["Ajla", 1], ["Ergi", 2], ["Dea", 6]];
  const PHRASES = 8;

  function tidy(options = {}) {
    return { target: [11, 21, 31, 51].includes(options?.target) ? options.target : 21, teams: options?.teams === true && options?.players !== 2, players: options?.players === 2 ? 2 : 4, swap: options?.swap !== false, seconds: [10, 20, 30].includes(options?.seconds) ? options.seconds : 20 };
  }
  function person(who = {}) {
    const name = String(who?.name || "").trim().replace(/\s+/g, " ");
    return { name: /^[\p{L}\p{N}_ ]{3,16}$/u.test(name) ? name : "", avatar: Number.isInteger(who?.avatar) && who.avatar >= 0 && who.avatar < 16 ? who.avatar : 5 };
  }

  function create({ code, options, open = false, random = Math.random, now = Date.now(), saved = null }) {
    const room = saved || { code, options: tidy(options), open, seats: [null, null, null, null], match: null, due: open ? now + WAIT.open : null, said: [null, null, null, null], saidAt: [0, 0, 0, 0], lines: [], ready: [] };
    const seatOf = (key) => room.seats.findIndex((s) => s && s.key === key);
    const people = () => room.seats.filter((s) => s && s.key);
    // The order in which seats are taken: two friends sit across from each other.
    const places = room.options.players === 2 ? [0, 2] : [0, 2, 1, 3];
    const host = () => {
      // Whoever has been here longest. Changing seats doesn't change who starts.
      const here = room.seats.filter((s) => s && s.key && s.here).sort((a, b) => (a.came || 0) - (b.came || 0));
      return here.length ? room.seats.indexOf(here[0]) : -1;
    };
    const playing = () => Boolean(room.match) && room.match.phase !== "over";

    function join(key, who, at) {
      const old = seatOf(key);
      if (old >= 0) { Object.assign(room.seats[old], { here: true, missed: 0, ...(playing() ? {} : person(who)) }); if (playing()) arm(at); return { ok: true }; }
      if (playing()) return { error: "started" };
      if (room.match) clear();
      const seat = places.find((i) => !room.seats[i]) ?? places.find((i) => !room.seats[i].here);
      if (seat === undefined) return { error: "full" };
      room.seats[seat] = { key, ...person(who), id: who?.id || null, here: true, missed: 0, came: room.came = (room.came || 0) + 1 };
      if (room.open && people().length === places.length) begin(at);
      return { ok: true };
    }
    // After a match the computer players get up and the table can fill again.
    function clear() { room.match = null; room.seats = room.seats.map((s) => (s && s.key && s.here ? s : null)); }

    function gone(key, at) {
      const seat = seatOf(key);
      if (seat < 0) return;
      // Before the match a friend only went to another app to send the code, so the seat is kept.
      if (!playing() && room.open) { room.seats[seat] = null; return; }
      room.seats[seat].here = false;
      if (playing()) arm(at);
    }
    function leave(key, at) {
      const seat = seatOf(key);
      if (seat < 0) return;
      if (playing()) { room.seats[seat] = { ...bot(seat), key: null }; arm(at); } else room.seats[seat] = null;
    }
    function bot(seat) {
      const taken = room.seats.filter((s, i) => s && i !== seat).map((s) => s.name);
      const [name, avatar] = BOTS.find(([n]) => !taken.includes(n));
      return { key: null, name, avatar, here: true, missed: 0, bot: true };
    }
    function begin(at) {
      for (const i of places) if (!room.seats[i]) room.seats[i] = bot(i);
      room.match = G.start(room.options, random);
      room.ready = [];
      arm(at);
    }
    function start(key, at) {
      if (playing()) return { error: "started" };
      if (seatOf(key) !== host()) return { error: "notHost" };
      if (room.match) clear();
      begin(at);
      return { ok: true };
    }

    const actor = () => (room.match.phase === "swap" ? room.match.swap.winner : room.match.phase === "play" ? room.match.turn : -1);
    function arm(at) {
      const seat = actor();
      if (room.match.phase === "over") { room.due = null; return; }
      const s = room.seats[seat];
      room.due = at + (seat < 0 ? WAIT.hand : s.bot ? WAIT.bot : !s.here || s.missed >= 2 ? WAIT.gone : room.options.seconds * 1000);
      room.total = room.due - at;
    }
    function set(next, at) {
      if (next.error) return next;
      if (next.phase !== room.match.phase) room.ready = [];
      room.match = next;
      // Strangers who stay after a match have a table like any other, where the first one starts the next match.
      if (next.phase === "over") room.open = false;
      arm(at);
      return { ok: true };
    }

    function act(key, message, at) {
      const seat = seatOf(key);
      if (seat < 0) return { error: "notHere" };
      const me = room.seats[seat];
      if (message.type === "say") {
        if (at - room.saidAt[seat] < 1500) return { error: "slow" };
        const said = typeof message.text === "string" ? W.clean(message.text) : message.phrase;
        if (typeof said === "string" ? !said : !Number.isInteger(said) || said < 0 || said >= PHRASES) return { error: "slow" };
        room.said[seat] = said;
        // The last lines are kept only for reports.
        if (typeof said === "string") room.lines = [...room.lines, { id: me.id, text: said }].slice(-30);
        room.saidAt[seat] = at;
        return { ok: true };
      }
      // Before the match anyone can move to a free seat, to choose a partner. "to" counts from the player's own seat.
      if (message.type === "sit") {
        const to = Number.isInteger(message.to) ? (seat + message.to) % 4 : -1;
        if (room.match || !places.includes(to) || room.seats[to]) return { error: "notNow" };
        room.seats[to] = me;
        room.seats[seat] = null;
        room.said = [null, null, null, null];
        return { ok: true };
      }
      if (!room.match) return { error: "notNow" };
      const slept = me.missed >= 2;
      me.missed = 0;
      // Back at the phone after the computer took over: the whole time for a turn again.
      if (message.type === "here") { if (slept && playing() && actor() === seat) arm(at); return { ok: true }; }
      if (message.type === "next") {
        if (room.match.phase !== "end") return { error: "notNow" };
        if (!room.ready.includes(seat)) room.ready.push(seat);
        if (room.seats.every((s, i) => !s || s.bot || !s.here || room.ready.includes(i))) return set(G.deal(room.match, random), at);
        return { ok: true };
      }
      if (message.type === "play") {
        if (!Array.isArray(message.ids) || message.ids.length > 15 || !message.ids.every((id) => typeof id === "string")) return { error: "notYourCards" };
        return set(G.play(room.match, seat, message.ids), at);
      }
      if (message.type === "pass") return set(G.pass(room.match, seat), at);
      if (message.type === "give") return room.match.phase === "swap" && room.match.swap.winner === seat ? set(G.giveBack(room.match, String(message.id)), at) : { error: "notNow" };
      return { error: "unknown" };
    }

    // Called often by the server. Returns true when something changed.
    function tick(at) {
      if (room.due === null || at < room.due) return false;
      if (!room.match) { if (!people().length) return false; begin(at); return true; }
      const m = room.match;
      if (m.phase === "end") { set(G.deal(m, random), at); return true; }
      const seat = actor(), s = room.seats[seat];
      if (!s.bot && s.here) s.missed++;
      if (m.phase === "swap") set(G.giveBack(m, B.giveBack(m.players[seat].hand, G.returnable(m))), at);
      else {
        // Someone who ran out of time passes, unless they have to lead.
        const late = !s.bot && s.here && s.missed < 2 && m.table;
        const ids = late ? null : B.choose(G.seen(m, seat), "medium", random);
        set(ids ? G.play(m, seat, ids) : G.pass(m, seat), at);
      }
      return true;
    }

    // What one player may see, turned so that they always sit at seat 0.
    function view(key, at, blocked = new Set()) {
      const me = seatOf(key);
      const turn = (seat) => (seat === null || seat === undefined || seat < 0 ? seat : (seat - me + 4) % 4);
      const round = (list) => [0, 1, 2, 3].map((i) => list[(i + me) % 4]);
      const out = {
        code: room.code, open: room.open, options: room.options, host: host() === me, left: room.due === null ? null : Math.max(0, room.due - at), total: room.total || WAIT.open,
        seats: round(room.seats).map((s) => s && { id: s.id || null, name: s.name, avatar: s.avatar, bot: Boolean(s.bot), here: s.here, idle: !s.bot && s.missed >= 2 }),
        // A phrase is a number, a written message is text. "at" tells one message from the next.
        said: round(room.said.map((what, i) => (what !== null && at - room.saidAt[i] < 6000 && !blocked.has(room.seats[i]?.id) ? { what, at: room.saidAt[i] } : null))), ready: room.ready.map(turn), match: null,
      };
      if (!room.match) return out;
      const m = JSON.parse(JSON.stringify(room.match));
      const swap = m.swap && { ...m.swap, winner: turn(m.swap.winner), loser: turn(m.swap.loser) };
      if (swap && !swap.jokers && ![swap.winner, swap.loser].includes(0)) { swap.given = null; swap.back = null; }
      // How the hand was dealt is only shown once it is over.
      const finished = m.phase === "end" || m.phase === "over";
      out.match = {
        ...m, swap, dealt: finished ? round(m.dealt) : null, log: m.log.map((move) => move && { ...move, seat: turn(move.seat) }), players: round(m.players).map((p, i) => (i ? { score: p.score, hand: p.hand.map(() => null) } : p)),
        turn: turn(m.turn), by: turn(m.by), dealer: turn(m.dealer), passed: m.passed.map(turn), out: m.out.map(turn), winners: m.winners.map(turn), last: round(m.last),
      };
      return out;
    }

    return { join, gone, leave, start, act, tick, view, people, state: room, playing };
  }
  return { create, tidy, person, WAIT, PHRASES };
})();
if (typeof module !== "undefined") module.exports = Room;
