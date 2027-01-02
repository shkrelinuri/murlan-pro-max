// The player's side of online play. The server decides everything: this only sends what the player does and draws what comes back.
const Online = (() => {
  let socket = null, room = null, wanted = false, tries = 0, status = "off", problem = "", retry, ending;
  let take = false; // play here although another device is connected
  let waiting = null; // sent as soon as there is a connection
  let inviteNext = null; // a friend to invite as soon as the table is open
  let here = []; // friends who are connected
  let requests = [];
  let due = 0, total = 0, lastSecond = -1;
  let heard = 0;
  const device = () => { try { let id = localStorage.getItem("murlan-device"); if (!id) { id = `${Date.now()}-${Math.random()}`; localStorage.setItem("murlan-device", id); } return id; } catch { return "this"; } };
  // Remembers on this device that a match is on, so closing the game by accident brings you back to the table.
  const SEAT = "murlan-seat";
  const seated = (value) => { try { if (value === undefined) return localStorage.getItem(SEAT) === "1"; if (value) localStorage.setItem(SEAT, "1"); else localStorage.removeItem(SEAT); } catch { /* nothing is kept */ } return false; };
  const canUse = () => Boolean(CONFIG.server) || typeof Demo !== "undefined";
  const who = () => ({ name: profile.name, avatar: profile.avatar });

  // Back from another app or from no internet: don't wait for the next try.
  const hurry = () => { if (status === "lost" && !document.hidden) { tries = 0; connect(); } };
  addEventListener("online", hurry);
  document.addEventListener("visibilitychange", hurry);

  function connect() {
    if (!canUse() || (socket && socket.readyState < 2)) return;
    wanted = true;
    status = "connecting";
    clearTimeout(retry);
    const mine = socket = typeof Demo !== "undefined" ? Demo.socket() : new WebSocket(CONFIG.server);
    mine.onopen = () => mine.send(JSON.stringify({ type: "hello", key: net.key, token: Account.token(), device: device(), take, who: who(), friends: net.friends.map((f) => f.id), blocked: net.blocked }));
    mine.onmessage = (event) => { if (socket === mine) { heard = Date.now(); hear(JSON.parse(event.data)); } };
    mine.onclose = (event) => {
      if (socket !== mine) return;
      socket = null;
      here = [];
      // 4000: the same player is connected somewhere else. Trying again by itself would throw the other one out, and back again without end.
      if (event.code === 4000) {
        status = "elsewhere";
        wanted = false;
        waiting = null;
        room = null;
        seated(false);
        const atTable = mode === "online";
        sitOut();
        if (atTable && screen === "game") goTo("online");
        redraw();
        return;
      }
      if (!wanted) { status = "off"; redraw(); return; }
      status = "lost";
      redraw();
      if (screen === "game" && mode === "online") toast(t().offline);
      retry = setTimeout(connect, Math.min(15000, 800 * 2 ** tries++));
    };
  }
  // A phone that changes network often doesn't notice that the connection is gone. Asking now and then shows it.
  if (typeof Demo === "undefined") setInterval(() => {
    if (socket?.readyState !== 1 || status !== "on") return;
    const asked = Date.now(), mine = socket;
    mine.send('{"type":"ping"}');
    setTimeout(() => { if (socket === mine && heard < asked && !document.hidden) { const drop = mine.onclose; mine.onclose = null; mine.close(); drop({ code: 1006 }); } }, 8000);
  }, 25000);
  const redraw = () => { if (screen === "online") drawOnline(); if (screen === "friends") drawFriends(); badge(); };
  function badge() { const bar = $("bar-friends"); bar.hidden = !canOnline(); if (requests.length) bar.dataset.count = requests.length; else delete bar.dataset.count; }
  function send(data) {
    if (socket?.readyState === 1 && status === "on") socket.send(JSON.stringify(data));
    else { if (["create", "join", "quick", "add", "leave"].includes(data.type)) waiting = data; connect(); redraw(); }
  }

  const HEAR = {
    hello({ key, id }) { net = { ...net, key, id }; save(); tries = 0; take = false; status = "on"; if (waiting) { send(waiting); waiting = null; } redraw(); },
    error({ error }) { problem = t().netErrors[error] ?? ""; if (screen === "online") drawOnline(); else { if (problem) toast(problem); if (screen === "game") drawHand(); } },
    room(data) { receive(data.room); if (inviteNext && room && !room.match) { send({ type: "invite", id: inviteNext }); inviteNext = null; } },
    friends({ list }) {
      here = list;
      // Names and faces can change.
      net.friends = net.friends.map((f) => { const now = list.find((x) => x.id === f.id); return now ? { id: f.id, name: now.name, avatar: now.avatar } : f; });
      save();
      redraw();
    },
    requests({ list }) { requests = list; redraw(); },
    asked() { toast(t().asked); },
    friend({ person }) {
      const fresh = !net.friends.some((f) => f.id === person.id);
      net = { ...net, friends: [...net.friends.filter((f) => f.id !== person.id), person], asked: net.asked.filter((f) => f.id !== person.id), blocked: net.blocked.filter((id) => id !== person.id) };
      save();
      if (fresh && typeof Demo === "undefined") toast(t().nowFriends(person.name || t().guest));
      redraw();
      if (screen === "game") draw();
    },
    async invited({ from, table }) {
      if (playing() || document.querySelector("dialog[open]")) return;
      sound("turn");
      buzz(true);
      if (await ask(t().invitesYou(from.name || t().guest), t().join, t().notNow)) { send({ type: "join", code: table, who: who() }); goTo("online"); }
    },
  };
  function hear(data) { if (Object.hasOwn(HEAR, data.type)) HEAR[data.type](data); }

  const playing = () => Boolean(room?.match && room.match.phase !== "over");
  function receive(next) {
    const before = room;
    room = next;
    problem = "";
    seated(playing());
    total = next.total;
    due = next.left === null ? 0 : Date.now() + next.left;
    if (!next.match || (next.match.phase === "over" && mode !== "online")) { if (mode === "online" && !next.match) sitOut(); redraw(); if (screen === "game" && !next.match) goTo("online"); return; }
    if (mode !== "online") { sitDown("online", next.match); if (screen === "game") draw(); return; }
    if (next.seats[0].idle && !before?.seats[0].idle) toast(t().asleep);
    const old = match;
    match = next.match;
    const same = old.round === match.round && before?.match;
    picked = picked.filter((id) => match.players[ME].hand.some((c) => c.id === id));
    if (!same) { picked = []; under = null; }
    next.said.forEach((said, seat) => { if (said && said.at !== before?.said[seat]?.at) say(seat, said.what); });
    if (same && old.phase === "play") {
      const count = match.used.length - old.used.length;
      if (count > 0) { under = old.table; message = ""; moved(old.turn, Rules.read(match.used.slice(-count)), old); sound("card"); } else if (match.turn !== old.turn) sound("pass");
      if (match.phase === "end" || match.phase === "over") { settle(); save(); ending = setTimeout(() => { if (screen === "game" && mode === "online") showEnd(); }, 900); }
      else if (match.turn === ME && old.turn !== ME) { buzz(); setTimeout(() => sound("turn"), 180); }
    }
    if (match.phase !== "end" && match.phase !== "over") { clearTimeout(ending); if ($("end").open) $("end").close(); if ($("review").open) $("review").close(); }
    if (!match.table) under = null;
    if (screen === "game") draw();
  }

  // ---------- the clock: a ring and the seconds left on whoever has to play

  // Any touch tells the server that you are back, when the computer was playing for you.
  let woke = 0;
  addEventListener("pointerdown", () => { if (mode === "online" && room?.seats[0].idle && Date.now() - woke > 1000) { woke = Date.now(); send({ type: "here" }); } });

  const secondsLeft = () => Math.max(0, Math.ceil((due - Date.now()) / 1000));
  function clock() {
    document.querySelectorAll(".timed").forEach((n) => { n.classList.remove("timed", "hurry"); n.querySelectorAll(".time, .secs").forEach((x) => x.remove()); });
    if (mode !== "online" || !playing() || total < 5000 || match.phase === "end") return;
    const seat = match.phase === "swap" ? match.swap.winner : match.turn;
    const home = seat === ME ? $("mine") : $("others").querySelector(`[data-seat="${seat}"]`);
    const pic = home?.querySelector(".pic");
    if (!pic) return;
    home.classList.add("timed");
    pic.append(make("span", { className: "time" }), make("span", { className: "secs" }));
    paint();
  }
  function paint() {
    const left = secondsLeft();
    const home = document.querySelector(".timed");
    if (home && mode === "online") {
      home.querySelector(".time").style.setProperty("--part", Math.max(0, Math.min(1, (due - Date.now()) / total)));
      home.querySelector(".secs").textContent = left;
      home.classList.toggle("hurry", left <= 5);
      if (left !== lastSecond && left <= 5 && left > 0 && home.id === "mine") { sound("tick"); if (left === 5) buzz(true); }
    }
    if (left === lastSecond) return;
    lastSecond = left;
    if (mode === "online" && $("end").open && match.phase === "end" && !$("next").disabled) $("next").textContent = t().nextIn(left);
    if (screen === "online" && $("starts-in")) $("starts-in").textContent = t().startsIn(left);
  }
  setInterval(() => { if (room && due) paint(); }, 100);

  function sitOut() { if (mode === "online") { mode = "solo"; match = solo; } }
  function leave() { send({ type: "leave" }); seated(false); room = null; due = 0; sitOut(); }
  function next() {
    if (match.phase === "over") { $("end").close(); sitOut(); goTo("online"); return; }
    send({ type: "next" });
    $("next").disabled = true;
    $("next").textContent = t().ready;
  }

  return {
    connect, send, leave, here: () => { take = true; connect(); redraw(); }, next, clock, canUse, badge, playing, seat: (i) => room?.seats[i], room: () => room, status: () => status, problem: () => problem, requests: () => requests,
    fail: (text) => { problem = text; },
    stateOf: (id) => here.find((f) => f.id === id)?.state || "off",
    back: () => { if (mode !== "online") sitDown("online", room.match); else goTo("game"); },
    introduce: () => { if (status === "on") send({ type: "who", who: who() }); },
    invite(id) { if (room && !playing()) send({ type: "invite", id }); else { inviteNext = id; send({ type: "create", options: tableOptions(), who: who() }); goTo("online"); } },
    refuse(id) { net = { ...net, blocked: [...new Set([...net.blocked, id])].slice(-200) }; save(); send({ type: "refuse", id }); },
    block(id) { net = { ...net, friends: net.friends.filter((f) => f.id !== id), asked: net.asked.filter((f) => f.id !== id), blocked: [...new Set([...net.blocked, id])].slice(-200) }; save(); send({ type: "unfriend", id }); send({ type: "refuse", id }); },
    unblock(id) { net = { ...net, blocked: net.blocked.filter((x) => x !== id) }; save(); send({ type: "allow", id }); },
    // Another account on this device is another player.
    restart() { const old = socket; socket = null; wanted = false; room = null; here = []; requests = []; clearTimeout(retry); status = "off"; old?.close(); if (net.friends.length || net.asked.length || seated()) connect(); badge(); },
  };
})();
const tableOptions = () => ({ target: options.target, ...kind(), swap: options.swap, seconds: options.seconds });

// The same account, or the same browser, is open in two places.
function elsewhere() {
  const go = make("button", { type: "button", className: "main big", textContent: t().playHere });
  go.onclick = Online.here;
  return [make("p", { textContent: t().elsewhere }), go];
}

// The table before the match. You are at the near side and a partner is across from you. Free seats can be taken.
function lobbyTable(room) {
  const side = (i) => (room.options.teams ? (i % 2 ? " theirs" : " ours") : "");
  return make("ul", { className: "seats" }, ...room.seats.map((s, i) => {
    if (room.options.players === 2 && i % 2) return "";
    const plate = make("div", { className: "plate" }, make("b", { textContent: s ? (i === 0 ? t().you : s.name || t().guest) : t().waiting4 }), ...(s && !s.here ? [make("span", { className: "small", textContent: t().away })] : []), ...(room.options.teams && i === 2 ? [make("span", { className: "small", textContent: t().partner })] : []));
    const node = make("li", { className: `seat${side(i)}${s ? "" : " free"}` }, s ? avatar(s.avatar) : make("button", { type: "button", className: "avatar", textContent: "+", ariaLabel: t().sitHere, onclick: () => Online.send({ type: "sit", to: i }) }), plate);
    node.dataset.seat = i;
    return node;
  }));
}

function drawOnline() {
  const body = $("online-body");
  if (Online.canUse() && Online.status() === "off") Online.connect();
  const room = Online.room();
  if (Online.status() === "elsewhere") { body.replaceChildren(...elsewhere()); return; }
  const button = (text, go, className = "big") => { const node = make("button", { type: "button", className, textContent: text }); node.onclick = go; return node; };
  const note = make("p", { className: "error", textContent: Online.problem() });
  note.setAttribute("role", "alert");
  const state = { connecting: t().connecting, lost: t().offline }[Online.status()] || "";

  if (room) {
    const share = button(t().share, async () => { if (await Native.share(`${t().invite(room.code)} ${CONFIG.site}`) === "copied") toast(t().copied); });
    const start = button(t().startTable, () => Online.send({ type: "start" }), "main big");
    const free = net.friends.filter((f) => Online.stateOf(f.id) === "on" && !room.seats.some((s) => s?.id === f.id));
    body.replaceChildren(
      ...(room.open ? [make("p", { id: "starts-in", textContent: t().startsSoon })] : [make("p", { textContent: t().lobbyLead }), make("strong", { className: "code", textContent: room.code }), share]),
      lobbyTable(room),
      ...(room.options.teams ? [make("p", { className: "small", textContent: t().partnersSit })] : []),
      make("p", { className: "small", textContent: `${t().to(room.options.target)}. ${t().teamKinds[kindOf(room.options)]}. ${t().seconds}: ${t().secondsOf(room.options.seconds)}.` }),
      ...(free.length && room.seats.some((s, i) => !s && (room.options.players !== 2 || i % 2 === 0)) ? [make("h2", { textContent: t().inviteHere }), make("ul", { className: "people" }, ...free.map((f) => friendRow(f, [inviteButton(f)])))] : []), note,
      ...(room.open ? [] : room.host ? [start] : [make("p", { textContent: t().hostStarts })]), button(t().leaveYes, () => { Online.leave(); drawOnline(); }), make("p", { className: "small", textContent: state }));
    return;
  }

  const old = { name: $("online-name")?.value, code: $("online-code")?.value };
  const inside = Account.loggedIn();
  const name = make("input", { id: "online-name", maxLength: 16, autocomplete: "nickname", value: inside ? profile.name : old.name ?? profile.name, disabled: inside });
  const account = inside || !CONFIG.server ? [] : [make("div", { className: "notice stack-tight" }, make("p", { textContent: t().onlineAccount }), make("div", { className: "row" },
    button(t().signUp, () => { signingUp = true; afterLogin = "online"; goTo("login"); }, ""), button(t().logIn, () => { signingUp = false; afterLogin = "online"; goTo("login"); }, "")))];
  const code = make("input", { id: "online-code", maxLength: 5, autocomplete: "off", value: old.code ?? "", className: "code-in" });
  code.setAttribute("autocapitalize", "characters");
  const go = (data) => {
    const clean = Account.clean(name.value);
    if (!Account.validName(clean)) { Online.fail(t().netErrors.badName); drawOnline(); $("online-name").focus(); return; }
    if (!Account.loggedIn()) { profile = { ...profile, name: clean }; save(); }
    Online.fail("");
    Online.send({ ...data, options: tableOptions(), who: { name: clean, avatar: profile.avatar } });
    drawOnline();
  };
  const form = make("form", { className: "join" }, code, make("button", { textContent: t().join }));
  form.onsubmit = (event) => { event.preventDefault(); go({ type: "join", code: code.value.trim() }); };
  const settings = make("div", { className: "choices" }, choice("teams", Object.entries(t().teamKinds)), choice("target", [11, 21, 31, 51].map((n) => [n, String(n)])), choice("seconds", [10, 20, 30].map((n) => [n, t().secondsOf(n)])));
  settings.onchange = changed;
  const create = button(t().createTable, () => go({ type: "create" }), "main big"), quick = button(t().quick, () => go({ type: "quick" }));
  const off = !Online.canUse();
  create.disabled = quick.disabled = form.lastChild.disabled = off;
  const hereNow = net.friends.filter((f) => Online.stateOf(f.id) !== "off");
  body.replaceChildren(...(typeof Demo !== "undefined" ? [make("p", { className: "notice", textContent: t().demo })] : []), make("p", { textContent: t().onlineLead }), ...(off ? [make("p", { className: "notice", textContent: t().notOpen })] : []),
    ...(hereNow.length ? [make("ul", { className: "people" }, ...hereNow.map((f) => friendRow(f, [inviteButton(f)])))] : []),
    make("label", { htmlFor: "online-name", textContent: t().yourName }), name, ...account, settings, create, quick,
    make("label", { htmlFor: "online-code", textContent: t().joinTable }), form, note, make("p", { className: "small", textContent: state }));
}
