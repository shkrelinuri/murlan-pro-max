// A pretend server inside the page, to look at online play without one. Not part of the game: only a preview page loads it.
// Ema and Ledion are not people. They are always online, accept invitations and take a few seconds to play.
const Demo = (() => {
  const SIGNS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const text = (n, from) => Array.from({ length: n }, () => from[Math.floor(Math.random() * from.length)]).join("");
  const idOf = (key) => { const random = Economy.seeded(key); return Array.from({ length: 8 }, () => SIGNS[Math.floor(random() * 32)]).join(""); };
  const lobby = Lobby.create({ idOf, newKey: () => text(24, "abcdefghijklmnopqrstuvwxyz0123456789"), random: (n) => Math.floor(Math.random() * n) });
  const key = (name) => name.toLowerCase().padEnd(24, "-");
  const people = {};

  function pretend(name, avatar, friends) {
    const me = { busy: false };
    const send = (message) => {
      if (message?.type === "invited") setTimeout(() => lobby.handle(me.player, { type: "join", code: message.table }, Date.now()), 1300);
      if (message?.type !== "room") return;
      const { match, said } = message.room;
      if (!match || me.busy) return;
      const mine = (match.phase === "play" && match.turn === 0) || (match.phase === "swap" && match.swap.winner === 0);
      if (!mine && match.phase !== "end") return;
      me.busy = true;
      setTimeout(() => {
        me.busy = false;
        const room = lobby.rooms.get(me.player.code);
        const now = room?.view(me.player.key, Date.now()).match;
        if (!now) return;
        if (now.phase === "end") lobby.handle(me.player, { type: "next" }, Date.now());
        else if (now.phase === "swap" && now.swap.winner === 0) lobby.handle(me.player, { type: "give", id: Game.returnable(now)[0].id }, Date.now());
        else if (now.phase === "play" && now.turn === 0) { const ids = Bot.choose(Game.seen(now, 0), "medium"); lobby.handle(me.player, ids ? { type: "play", ids } : { type: "pass" }, Date.now()); }
      }, match.phase === "end" ? 2500 : 1800 + Math.random() * 3500);
    };
    me.player = lobby.connect({ key: key(name), who: { name, avatar }, friends }, send, Date.now());
    people[name] = me;
  }

  // Looks like a WebSocket to online.js.
  function socket() {
    let player = null;
    const fake = { readyState: 0, send: (data) => setTimeout(() => {
      const message = JSON.parse(data);
      if (message.type === "hello") {
        const own = /^[\w-]{24}$/.test(message.key || "") ? message.key : text(24, "abcdefghijklmnopqrstuvwxyz0123456789");
        const first = !message.friends?.length;
        const friends = first ? [idOf(key("Ema")), idOf(key("Ledion"))] : message.friends;
        if (!people.Ema) { pretend("Ema", 13, [idOf(own)]); pretend("Ledion", 12, [idOf(own)]); pretend("Sara", 15, []); }
        player = lobby.connect({ ...message, key: own, friends }, send, Date.now());
        if (first) for (const name of ["Ema", "Ledion"]) { const p = people[name].player; send({ type: "friend", person: { id: p.id, ...p.who } }); }
        if (first) lobby.handle(people.Sara.player, { type: "add", id: player.id }, Date.now());
      } else if (player) lobby.handle(player, message, Date.now());
    }, 40), close: () => { fake.readyState = 3; if (player) lobby.disconnect(player, send, Date.now()); setTimeout(() => fake.onclose?.({ code: 1000 }), 0); } };
    const send = (message) => setTimeout(() => { if (message && fake.readyState === 1) fake.onmessage({ data: JSON.stringify(message) }); }, 40);
    setTimeout(() => { fake.readyState = 1; fake.onopen(); }, 120);
    return fake;
  }
  setInterval(() => lobby.tick(Date.now()), 200);
  return { socket };
})();
