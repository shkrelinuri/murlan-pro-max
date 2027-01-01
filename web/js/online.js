// The player's side of an online table. The server decides everything: this only sends moves and draws what comes back.
const Online = (() => {
  const KEY = "murlan-online";
  let socket = null, room = null, wanted = false, tries = 0, status = "off", problem = "", waiting = null, retry, ending;
  const memory = (value) => { try { if (value === undefined) return localStorage.getItem(KEY); localStorage.setItem(KEY, value); } catch { /* not kept */ } return null; };
  const who = () => ({ name: profile.name, avatar: profile.avatar });

  function connect() {
    if (!CONFIG.server || (socket && socket.readyState < 2)) return;
    wanted = true;
    status = "connecting";
    clearTimeout(retry);
    const mine = socket = new WebSocket(CONFIG.server);
    mine.onopen = () => mine.send(JSON.stringify({ type: "hello", key: memory(), who: who() }));
    mine.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "hello") { memory(data.key); tries = 0; status = "on"; if (waiting) { send(waiting); waiting = null; } redraw(); }
      if (data.type === "error") { problem = t().netErrors[data.error] ?? ""; if (screen === "game") { if (problem) toast(problem); drawHand(); } else redraw(); }
      if (data.type === "room") receive(data.room);
    };
    mine.onclose = (event) => {
      if (socket !== mine) return;
      socket = null;
      if (!wanted || event.code === 4000) { status = "off"; return; }
      status = "lost";
      redraw();
      if (screen === "game") toast(t().offline);
      retry = setTimeout(connect, Math.min(8000, 800 * 2 ** tries++));
    };
  }
  const redraw = () => { if (screen === "online") drawOnline(); };
  function send(data) {
    if (socket?.readyState === 1 && status === "on") socket.send(JSON.stringify(data));
    else { if (["create", "join", "quick"].includes(data.type)) waiting = data; connect(); redraw(); }
  }

  function receive(next) {
    const before = room;
    room = next;
    problem = "";
    if (!next.match || (next.match.phase === "over" && mode !== "online")) { if (mode === "online" && !next.match) sitOut(); redraw(); if (screen === "game" && !next.match) goTo("online"); return; }
    if (mode !== "online") { sitDown("online", next.match); if (screen === "game") { draw(); clock(); } return; }
    const old = match;
    match = next.match;
    const same = old.round === match.round && before?.match;
    picked = picked.filter((id) => match.players[ME].hand.some((c) => c.id === id));
    if (!same) { picked = []; under = null; }
    next.said.forEach((phrase, seat) => { if (phrase !== null && before?.said[seat] === null) say(seat, phrase); });
    if (same && old.phase === "play") {
      const count = match.used.length - old.used.length;
      if (count > 0) { under = old.table; message = ""; moved(old.turn, Rules.read(match.used.slice(-count)), old); sound("card"); } else if (match.turn !== old.turn) sound("pass");
      if (match.phase === "end" || match.phase === "over") { settle(); save(); ending = setTimeout(() => { if (screen === "game" && mode === "online") showEnd(); }, 900); }
      else if (match.turn === ME && old.turn !== ME) { buzz(); setTimeout(() => sound("turn"), 180); }
    }
    if (match.phase !== "end" && match.phase !== "over") { clearTimeout(ending); if ($("end").open) $("end").close(); }
    if (!match.table) under = null;
    if (screen === "game") { draw(); clock(); }
  }
  // A line that runs out while someone thinks.
  function clock() {
    const line = $("clock");
    line.style.animation = "none";
    if (room?.left > 2500 && ["play", "swap"].includes(match.phase)) { void line.offsetWidth; line.style.animation = `clock ${Room.WAIT.turn}ms linear forwards`; line.style.animationDelay = `${room.left - Room.WAIT.turn}ms`; }
  }
  function sitOut() { if (mode === "online") { mode = "solo"; match = solo; } $("clock").style.animation = "none"; }
  function leave() { send({ type: "leave" }); room = null; sitOut(); }
  function next() {
    if (match.phase === "over") { $("end").close(); sitOut(); goTo("online"); return; }
    send({ type: "next" });
    $("next").disabled = true;
    $("next").textContent = t().ready;
  }

  return {
    connect, send, leave, next, clock, seat: (i) => room?.seats[i], room: () => room, status: () => status, problem: () => problem,
    fail: (text) => { problem = text; }, playing: () => Boolean(room?.match && room.match.phase !== "over"),
    back: () => { if (mode !== "online") sitDown("online", room.match); else goTo("game"); },
    stop: () => { if (!room) { wanted = false; socket?.close(); } },
  };
})();

function drawOnline() {
  const body = $("online-body");
  if (CONFIG.server && Online.status() === "off") Online.connect();
  const room = Online.room();
  const button = (text, go, className = "big") => { const node = make("button", { type: "button", className, textContent: text }); node.onclick = go; return node; };
  const note = make("p", { className: "error", textContent: Online.problem() });
  note.setAttribute("role", "alert");
  const state = { connecting: t().connecting, lost: t().offline }[Online.status()] || "";

  if (room) {
    const share = button(t().share, async () => { if (await Native.share(`${t().invite(room.code)} ${CONFIG.site}`) === "copied") toast(t().copied); });
    const start = button(t().startTable, () => Online.send({ type: "start" }), "main big");
    body.replaceChildren(
      ...(room.open ? [make("p", { textContent: t().startsSoon })] : [make("p", { textContent: t().lobbyLead }), make("strong", { className: "code", textContent: room.code }), share]),
      make("ul", { className: "seats" }, ...room.seats.map((s, i) => make("li", { className: s ? "" : "free" }, ...(s ? [avatar(s.avatar)] : [make("span", { className: "avatar" })]), make("b", { textContent: s ? (i === 0 ? t().you : s.name || t().guest) : t().waiting4 }), ...(room.options.teams && i === 2 ? [make("span", { className: "small", textContent: t().partner })] : [])))),
      make("p", { className: "small", textContent: `${t().to(room.options.target)}. ${t().teamKinds[room.options.teams]}.` }), note,
      ...(room.open ? [] : room.host ? [start] : [make("p", { textContent: t().hostStarts })]), button(t().leaveYes, () => { Online.leave(); drawOnline(); }), make("p", { className: "small", textContent: state }));
    return;
  }

  const old = { name: $("online-name")?.value, code: $("online-code")?.value };
  const name = make("input", { id: "online-name", maxLength: 16, autocomplete: "nickname", value: old.name ?? profile.name });
  const code = make("input", { id: "online-code", maxLength: 5, autocomplete: "off", value: old.code ?? "", className: "code-in" });
  code.setAttribute("autocapitalize", "characters");
  const go = (data) => {
    const clean = Account.clean(name.value);
    if (!Account.validName(clean)) { Online.fail(t().netErrors.badName); drawOnline(); $("online-name").focus(); return; }
    if (!Account.loggedIn()) { profile = { ...profile, name: clean }; save(); }
    Online.fail("");
    Online.send({ ...data, options: { target: options.target, teams: options.teams, swap: options.swap }, who: { name: clean, avatar: profile.avatar } });
    drawOnline();
  };
  const form = make("form", { className: "join" }, code, make("button", { textContent: t().join }));
  form.onsubmit = (event) => { event.preventDefault(); go({ type: "join", code: code.value.trim() }); };
  const settings = make("div", { className: "choices" }, choice("teams", Object.entries(t().teamKinds)), choice("target", [11, 21, 31, 51].map((n) => [n, String(n)])));
  settings.onchange = changed;
  const create = button(t().createTable, () => go({ type: "create" }), "main big"), quick = button(t().quick, () => go({ type: "quick" }));
  const off = !CONFIG.server;
  create.disabled = quick.disabled = form.lastChild.disabled = off;
  body.replaceChildren(make("p", { textContent: t().onlineLead }), ...(off ? [make("p", { className: "notice", textContent: t().notOpen })] : []),
    make("label", { htmlFor: "online-name", textContent: t().yourName }), name, settings, create, quick,
    make("label", { htmlFor: "online-code", textContent: t().joinTable }), form, note, make("p", { className: "small", textContent: state }));
}
