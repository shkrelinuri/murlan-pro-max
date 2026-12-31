const $ = (id) => document.getElementById(id);
const KEY = "murlan";
const ME = 0;
const BOTS = ["Agimi", "Drita", "Besniku"];
const SIGNS = { S: "♠", C: "♣", D: "♦", H: "♥" };
const SUIT_WORDS = { S: "spade", C: "club", D: "diamond", H: "heart" };
const DELAY = { slow: 1700, normal: 950, fast: 350 };

const saved = load();
let options = { lang: (navigator.language || "").startsWith("en") ? "en" : "sq", level: "medium", speed: "normal", target: 21, swap: true, ...saved.options };
let stats = { matches: 0, won: 0, hands: 0, first: 0, ...saved.stats };
let match = saved.match || newMatch();
let picked = [];
let message = "";
let timer;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ options, stats, match })); } catch { /* the game still works, it just isn't kept */ }
}
function newMatch() { return Game.start({ target: Number(options.target), swap: options.swap }); }

const t = () => TEXT[options.lang];
const nameOf = (seat) => (seat === ME ? t().you : BOTS[seat - 1]);

function make(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const isJoker = (c) => c.value >= Rules.BLACK_JOKER;
const isRed = (c) => c.value === Rules.RED_JOKER || c.suit === "D" || c.suit === "H";
const words = (c) => (isJoker(c) ? t().joker[c.value - Rules.BLACK_JOKER].replace(/^the /, "") : `${Rules.name(c.value)}${t().of}${t()[SUIT_WORDS[c.suit]]}`);
const short = (c) => (isJoker(c) ? t().joker[c.value - Rules.BLACK_JOKER].replace(/^the /, "") : Rules.name(c.value) + SIGNS[c.suit]);

function face(c, tag = "span") {
  const node = make(tag, { className: `card${isRed(c) ? " red" : ""}${isJoker(c) ? " joker" : ""}` },
    make("b", { textContent: isJoker(c) ? "★" : Rules.name(c.value) }), make("i", { textContent: isJoker(c) ? "joker" : SIGNS[c.suit] }));
  node.setAttribute("aria-label", words(c));
  if (tag === "span") node.setAttribute("role", "img");
  return node;
}

function describe(cards) {
  const play = Rules.read(cards);
  if (play.kind === "scale") return t().scale(play.size);
  if (play.top >= Rules.BLACK_JOKER) return t().joker[play.top - Rules.BLACK_JOKER];
  return t().aceEight(play.size, Rules.name(play.top)) || t().group(play.size, Rules.name(play.top));
}

// ---------- drawing

function draw() {
  document.documentElement.lang = options.lang;
  document.querySelectorAll("[data-text]").forEach((n) => { n.textContent = t()[n.dataset.text]; });
  $("target").textContent = t().to(match.target);

  $("others").replaceChildren(...[1, 2, 3].map((seat) => {
    const p = match.players[seat];
    const place = match.out.indexOf(seat);
    const last = match.last[seat];
    const did = place >= 0 ? t().place(place) : last === "pass" ? t().passed : last ? last.map((c) => (isJoker(c) ? "★" : Rules.name(c.value))).join(" ") : "";
    return make("div", { className: `player${match.phase === "play" && match.turn === seat ? " turn" : ""}${place >= 0 || last === "pass" ? " quiet" : ""}` },
      make("strong", { textContent: nameOf(seat) }), make("span", { className: "score", textContent: p.score }),
      make("span", { className: "left", textContent: place >= 0 ? "" : t().cards(p.hand.length) }), make("span", { className: "did", textContent: did }));
  }));

  $("played").replaceChildren(...(match.table ? sorted(match.table).map((c) => face(c)) : []));
  $("who").textContent = match.table ? t().took(nameOf(match.by)) : match.phase === "play" && match.turn !== ME ? t().lead(nameOf(match.turn)) : "";
  $("note").textContent = swapNote();
  $("mine").replaceChildren(make("strong", { textContent: t().you }), make("span", { className: "score", textContent: match.players[ME].score }), make("span", { textContent: match.out.includes(ME) ? t().place(match.out.indexOf(ME)) : t().cards(match.players[ME].hand.length) }));

  drawHand();
}

// A scale with a low ace or 2 reads better from its low end.
function sorted(cards) {
  const play = Rules.read(cards);
  if (!play || play.kind !== "scale" || !cards.some((c) => c.value === 15)) return cards;
  const place = (c) => (c.value === 15 ? 2 : c.value === 14 ? 1 : c.value);
  return [...cards].sort((a, b) => place(a) - place(b));
}

function swapNote() {
  const s = match.swap;
  if (!s || match.used.length || match.phase === "swap") return "";
  if (s.jokers) return t().swapJokers(nameOf(s.loser), nameOf(s.winner));
  if (s.loser === ME) return t().swapLose(nameOf(s.winner), short(s.given), short(s.back));
  if (s.winner === ME) return "";
  return t().swapOthers(nameOf(s.loser), nameOf(s.winner));
}

function drawHand() {
  const swapping = match.phase === "swap" && match.swap.winner === ME;
  const myTurn = match.phase === "play" && match.turn === ME;
  const allowed = swapping ? Game.returnable(match).map((c) => c.id) : null;
  $("hand").replaceChildren(...match.players[ME].hand.map((c) => {
    const node = face(c, "button");
    node.type = "button";
    node.dataset.id = c.id;
    node.setAttribute("aria-pressed", picked.includes(c.id));
    node.disabled = swapping && !allowed.includes(c.id);
    node.onclick = () => {
      picked = picked.includes(c.id) ? picked.filter((id) => id !== c.id) : swapping ? [c.id] : [...picked, c.id];
      message = "";
      drawHand();
      document.querySelector(`#hand [data-id="${c.id}"]`)?.focus();
    };
    return node;
  }));

  $("hint").hidden = $("pass").hidden = swapping;
  $("play").textContent = swapping ? t().give : t().play;
  $("buttons").hidden = !swapping && !match.players[ME].hand.length;
  $("play").disabled = !picked.length || !(swapping || myTurn);
  $("pass").disabled = !myTurn || !match.table;
  $("hint").disabled = !myTurn;

  const nothing = myTurn && match.table && !Bot.options(Game.seen(match, ME));
  $("pass").className = nothing ? "main" : "";
  let text = "";
  if (swapping) text = t().swapWin(nameOf(match.swap.loser), short(match.swap.given));
  else if (match.phase === "play" && match.out.includes(ME)) text = t().out;
  else if (myTurn) text = message || (match.mustOpen ? t().open : !match.table ? t().yourLead : nothing ? t().cannot : t().yourTurn(describe(match.table)));
  else if (match.phase === "play") text = t().waiting(nameOf(match.turn));
  $("status").textContent = text;
  $("status").classList.toggle("now", myTurn || swapping);
}

function showEnd() {
  const over = match.phase === "over";
  $("end-title").textContent = !over ? t().handOver(match.round) : match.winners.length > 1 ? t().tie(match.winners.map(nameOf).join(", ")) : match.winners[0] === ME ? t().won : t().lost(nameOf(match.winners[0]));
  $("end-note").textContent = match.raised ? t().raised(match.target) : "";
  $("scores").replaceChildren(
    make("tr", {}, ...[t().player, t().points, t().total].map((x) => make("th", { textContent: x }))),
    ...match.out.map((seat, place) => make("tr", { className: seat === ME ? "me" : "" }, make("td", { textContent: nameOf(seat) }), make("td", { textContent: `+${Game.POINTS[place]}` }), make("td", { textContent: match.players[seat].score }))));
  $("next").textContent = over ? t().again : t().next;
  if (!$("end").open) $("end").showModal();
}

// ---------- playing

function go(next) {
  const wasOn = match.phase === "play";
  match = next;
  picked = [];
  message = "";
  if (wasOn && (match.phase === "end" || match.phase === "over")) {
    stats.hands++;
    if (match.out[0] === ME) stats.first++;
    if (match.phase === "over") { stats.matches++; if (match.winners.includes(ME)) stats.won++; }
  }
  save();
  draw();
  run();
}

function run() {
  clearTimeout(timer);
  if (match.phase === "end" || match.phase === "over") { timer = setTimeout(showEnd, 700); return; }
  if (match.phase === "swap") {
    if (match.swap.winner !== ME) go(Game.giveBack(match, Bot.giveBack(match.players[match.swap.winner].hand, Game.returnable(match))));
    return;
  }
  if (match.turn === ME) return;
  const wait = match.out.includes(ME) ? Math.min(300, DELAY[options.speed]) : DELAY[options.speed];
  timer = setTimeout(() => {
    const seat = match.turn;
    const ids = Bot.choose(Game.seen(match, seat), options.level);
    const next = ids ? Game.play(match, seat, ids) : Game.pass(match, seat);
    go(next);
  }, wait);
}

$("play").addEventListener("click", () => {
  if (match.phase === "swap") { if (picked.length) go(Game.giveBack(match, picked[0])); return; }
  const next = Game.play(match, ME, picked);
  if (next.error) { message = t()[next.error] || ""; drawHand(); } else go(next);
});
$("pass").addEventListener("click", () => { const next = Game.pass(match, ME); if (!next.error) go(next); });
$("hint").addEventListener("click", () => {
  const ids = Bot.choose(Game.seen(match, ME), "hard");
  picked = ids || [];
  message = ids ? "" : `${t().hint}: ${t().pass.toLowerCase()}`;
  drawHand();
});
$("next").addEventListener("click", () => {
  $("end").close();
  go(match.phase === "over" ? newMatch() : Game.deal(match));
});
$("end").addEventListener("cancel", (event) => event.preventDefault());

// ---------- settings and rules

function fillSettings() {
  const form = $("options").elements;
  for (const [key, list] of [["level", t().levels], ["speed", t().speeds]]) form[key].replaceChildren(...Object.entries(list).map(([value, textContent]) => make("option", { value, textContent })));
  for (const key of ["lang", "level", "speed", "target"]) form[key].value = options[key];
  form.swap.checked = options.swap;
  $("stats").textContent = t().stats(stats.matches, stats.won, stats.hands, stats.first);
}
$("open-settings").addEventListener("click", () => { fillSettings(); $("sure").hidden = true; $("settings").showModal(); });
$("options").addEventListener("change", () => {
  const form = $("options").elements;
  options = { lang: form.lang.value, level: form.level.value, speed: form.speed.value, target: Number(form.target.value), swap: form.swap.checked };
  save();
  draw();
  fillSettings();
});
$("new-game").addEventListener("click", () => {
  const started = match.round > 1 || match.used.length > 0;
  if (started && $("sure").hidden) { $("sure").hidden = false; return; }
  $("settings").close();
  go(newMatch());
});
$("open-rules").addEventListener("click", () => {
  $("rules-list").replaceChildren(...t().rulesText.flatMap(([title, text]) => [make("dt", { textContent: title }), make("dd", { textContent: text })]));
  $("rules").showModal();
});
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));

draw();
run();
