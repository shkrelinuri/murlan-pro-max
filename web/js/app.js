const $ = (id) => document.getElementById(id);
const ME = 0;
const BOTS = ["Noel", "Ajla", "Ergi"];
const DELAY = { slow: 1700, normal: 950, fast: 350 };
const SCREENS = ["home", "game", "login", "profile", "options", "rules", "solo", "online", "shop", "learn", "about", "cup", "friends"];
const WITH_BAR = ["home", "friends", "shop", "profile", "options"];
const DEFAULTS = {
  lang: (navigator.language || "").startsWith("en") ? "en" : "sq", level: "medium", speed: "normal", target: 21, seconds: 20, swap: true,
  table: "green", back: "red", fourColours: false, strongFirst: false, autoPass: false, chatter: true, showChat: true, smart: true, teams: false, sound: true, vibrate: true,
};

let options, stats, profile, wallet;
let net; // this player online: the secret key, friends, who was asked and who was refused
let match; // the match on the table
let solo; // the saved match against the computer
let mode = "solo"; // solo, daily, cup or online
let earned = 0;
let wasGame = false;
const bubbles = [null, null, null, null];
let chat = []; // what was said at this table
let unread = false;
let screen = "home";
let picked = [];
let message = "";
let under = null;
let drawnTable = "";
let dealtRound = "";
let timer;
let signingUp = false;
let afterLogin = "home";
let chosenFace = 0;

function loadPlayer() {
  if (Online.room()) Online.leave();
  const data = Account.load();
  profile = { name: "", avatar: 5, ...data.profile };
  options = { ...DEFAULTS, ...data.options };
  stats = Stats.fill(data.stats);
  solo = match = data.match || newMatch();
  mode = "solo";
  net = { key: null, id: null, friends: [], asked: [], blocked: [], ...data.net };
  wallet = Economy.today(Economy.fill(data.wallet));
  // Looks chosen before there was a shop stay yours.
  if (!data.wallet) for (const kind of ["back", "table"]) if (typeof Economy.price(kind, options[kind]) === "number" && !Economy.owns(wallet, kind, options[kind])) wallet.owned.push(`${kind}:${options[kind]}`);
  picked = [];
  message = "";
  under = null;
  drawnTable = dealtRound = "";
  Online.restart();
}
function save() {
  if (mode === "solo") solo = match;
  if (mode === "daily") wallet.daily = { ...wallet.daily, match };
  if (mode === "cup" && wallet.cup) wallet.cup = { ...wallet.cup, match };
  const kept = Account.save({ options, stats, match: solo, profile, wallet, net });
  if (Account.waiting() && !sending) sending = setTimeout(syncNow, 15000);
  return kept;
}
// Sends the save to the server and takes a newer one from another device, but never in the middle of a match.
let sending = null;
async function syncNow(last = false) {
  clearTimeout(sending);
  sending = null;
  if (!Account.token()) return;
  const { changed, out } = await Account.sync(() => screen !== "game" && !Online.room() && !document.querySelector("dialog[open]"), last === true);
  if (changed || out) { const where = screen; loadPlayer(); if (out) toast(t().loggedOut); if (where !== "login") show(where); }
}
// "Who plays" is one choice on the page: everyone alone, teams, or one against one.
const kind = () => ({ teams: options.teams === true, players: options.teams === "duel" ? 2 : 4 });
const kindOf = (settings) => (settings.players === 2 ? "duel" : Boolean(settings.teams));
const others = () => Game.seats(match).filter((seat) => seat !== ME);
function newMatch() { return { ...Game.start({ target: Number(options.target), swap: options.swap, ...kind() }), cast: Cup.cast(3, profile?.avatar) }; }
const levelNow = () => (mode === "solo" ? options.level : mode === "cup" ? Cup.ROUNDS[wallet.cup.round].level : "medium");

const t = () => TEXT[options.lang];
const nameOf = (seat) => (seat === ME ? t().you : mode === "online" ? Online.seat(seat)?.name || t().guest : match.cast?.[seat - 1].name || BOTS[seat - 1]);
const faceOf = (seat) => {
  if (seat === ME) return profile.avatar;
  if (mode === "online") return Online.seat(seat)?.avatar ?? 5;
  if (match.cast && match.cast[seat - 1].avatar !== profile.avatar) return match.cast[seat - 1].avatar;
  // The computer players never wear the same face as you.
  const own = [12, 1, 2];
  return own[seat - 1] === profile.avatar ? [14, 6, 7][seat - 1] : own[seat - 1];
};
const started = () => solo.phase !== "over" && (solo.round > 1 || solo.used.length > 0);

function make(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const saveLater = () => { if (document.hidden) syncNow(true); };
document.addEventListener("visibilitychange", saveLater);
addEventListener("online", () => syncNow());

const avatar = (i) => make("span", { className: "avatar", innerHTML: Art.face(i) });

const isJoker = (c) => c.value >= Rules.BLACK_JOKER;
const SIGNS = { S: "♠", C: "♣", D: "♦", H: "♥" };
const SUIT_WORDS = { S: "spade", C: "club", D: "diamond", H: "heart" };
const words = (c) => (isJoker(c) ? t().joker[c.value - Rules.BLACK_JOKER].replace(/^the /, "") : `${Rules.name(c.value)}${t().of}${t()[SUIT_WORDS[c.suit]]}`);
const short = (c) => (isJoker(c) ? words(c) : Rules.name(c.value) + SIGNS[c.suit]);

function cardNode(c, tag = "span") {
  const kind = isJoker(c) ? `joker ${c.value === Rules.RED_JOKER ? "RJ" : "BJ"}` : c.suit;
  const node = make(tag, { className: `card ${kind}` }, make("b", { textContent: isJoker(c) ? "Joker" : Rules.name(c.value) }), make("i", { innerHTML: Art.suit(c.suit) }));
  node.dataset.id = c.id;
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

const sound = (name) => { if (options.sound) Sound.play(name); };
const buzz = (strong = false) => { if (options.vibrate) Native.buzz(strong); };

let toasting;
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("on");
  clearTimeout(toasting);
  toasting = setTimeout(() => $("toast").classList.remove("on"), 2600);
}

// A yes or no question.
function ask(text, yes, no, danger = false) {
  $("ask-text").textContent = text;
  $("ask-yes").textContent = yes;
  $("ask-no").textContent = no;
  $("ask-yes").classList.toggle("danger", danger);
  $("ask").showModal();
  return new Promise((done) => {
    const close = (answer) => { $("ask").close(); done(answer); };
    $("ask-yes").onclick = () => close(true);
    $("ask-no").onclick = () => close(false);
    $("ask").oncancel = () => done(false);
  });
}

// ---------- screens

function show(name) {
  screen = SCREENS.includes(name) ? name : "home";
  if (screen === "login" && Account.loggedIn()) screen = "profile";
  if (mode === "cupEnd" && screen !== "game") { mode = "solo"; match = solo; }
  for (const id of SCREENS) $(id).hidden = id !== screen;
  $("bar").hidden = !WITH_BAR.includes(screen);
  document.body.classList.toggle("barred", WITH_BAR.includes(screen));
  $("bar").querySelectorAll("a").forEach((a) => a.toggleAttribute("aria-current", a.hash === `#${screen}`));
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  clearTimeout(timer);
  scrollTo(0, 0);
  // Options and rules go back to where they were opened from.
  if (screen === "game" || screen === "home") { wasGame = screen === "game"; $("rules-back").href = `#${screen}`; }
  $("options-back").hidden = !wasGame;
  drawScreen();
  if (screen === "game") run();
}
function goTo(name) { if (location.hash === `#${name}`) show(name); else location.hash = name; }

function look() {
  const root = document.documentElement;
  root.lang = options.lang;
  root.dataset.table = options.table;
  root.classList.toggle("four", options.fourColours);
  root.style.setProperty("--back", Art.weave(options.back));
  root.style.setProperty("--band", Art.weave("red"));
  root.style.setProperty("--crown", Art.weave("crown"));
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--ground").trim();
  document.querySelectorAll("[data-text]").forEach((n) => { n.textContent = t()[n.dataset.text]; });
  document.querySelectorAll("[data-icon]").forEach((n) => { n.innerHTML = Art.ICONS[n.dataset.icon]; n.dataset.name ? n.append(make("span", { textContent: t()[n.dataset.name] })) : n.setAttribute("aria-label", t()[n.dataset.label]); });
}

function drawScreen() {
  look();
  ({ home: drawHome, game: draw, login: drawLogin, profile: drawProfile, options: drawOptions, rules: drawRules, solo: drawSolo, online: drawOnline, shop: drawShop, learn: drawLearn, about: drawAbout, cup: drawCup, friends: drawFriends })[screen]();
}

const choice = (key, list) => {
  const box = make("div");
  for (const [value, text, colour] of list) {
    const label = make("span", {});
    if (colour) label.append(make("em", { style: `background:${colour}` }));
    label.append(text);
    box.append(make("label", {}, make("input", { type: "radio", name: key, value, checked: String(options[key]) === String(value) }), label));
  }
  return make("fieldset", { className: `choice${list[0][2] ? " swatches" : ""}` }, make("legend", { textContent: { lang: t().language, back: t().cardBack }[key] || t()[key] }), box);
};
const toggle = (key, text, note) => make("label", { className: "switch" }, make("span", {}, text, ...(note ? [make("small", { textContent: note })] : [])), make("input", { type: "checkbox", name: key, checked: options[key] }));

function changed(event) {
  const { name, type, value, checked } = event.target;
  if (!(name in DEFAULTS)) return;
  options[name] = type === "checkbox" ? checked : name === "target" || name === "seconds" ? Number(value) : name === "teams" ? value === "duel" ? value : value === "true" : value;
  save();
  if (name === "sound") sound("first");
  if (name === "vibrate") buzz();
  if (name === "lang") {
    drawScreen();
    document.querySelector(`input[name="lang"][value="${value}"]`)?.focus();
  } else look();
}
$("setup").addEventListener("change", changed);
$("option-list").addEventListener("change", changed);
for (const id of ["setup", "option-list"]) $(id).addEventListener("submit", (e) => e.preventDefault());

// ---------- home

$("fan").append(...[
  ["back"], [3, "S"], [14, "D"], [13, "C"], [17, "J"],
].map(([value, s], i) => {
  const node = value === "back" ? make("span", { className: "card back" }) : make("span", { className: `card ${value === 17 ? "joker RJ" : s}`, innerHTML: `<b>${value === 17 ? "Joker" : Rules.name(value)}</b><i>${Art.suit(s)}</i>` });
  node.style.setProperty("--turn", `${(i - 2) * 15}deg`);
  return node;
}));

// ---------- log in

function faces(box, at, pick) {
  const mine = Array.from({ length: Art.faces }, (_, i) => i).filter((i) => Economy.owns(wallet, "face", i));
  box.replaceChildren(...mine.map((i) => {
    const node = make("button", { type: "button", innerHTML: Art.face(i) });
    node.setAttribute("aria-pressed", i === at);
    node.setAttribute("aria-label", `${t().chooseFace} ${i + 1}`);
    node.onclick = () => { box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === node)); pick(i); };
    return node;
  }));
}

function drawLogin() {
  $("login-title").textContent = signingUp ? t().signUp : t().logIn;
  $("tab-in").setAttribute("aria-pressed", !signingUp);
  $("tab-up").setAttribute("aria-pressed", signingUp);
  $("login-lead").textContent = signingUp ? t().signUpLead : t().logInLead;
  $("login-go").textContent = signingUp ? t().signUp : t().logIn;
  $("face-field").hidden = !signingUp;
  $("password").type = "password";
  $("password").autocomplete = signingUp ? "new-password" : "current-password";
  $("peek").textContent = t().show;
  $("login-error").textContent = "";
  chosenFace = profile.avatar;
  faces($("login-faces"), chosenFace, (i) => { chosenFace = i; });
}
$("tab-in").addEventListener("click", () => { signingUp = false; drawLogin(); });
$("tab-up").addEventListener("click", () => { signingUp = true; drawLogin(); });
$("peek").addEventListener("click", () => {
  const hidden = $("password").type === "password";
  $("password").type = hidden ? "text" : "password";
  $("peek").textContent = hidden ? t().hide : t().show;
});
$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const details = { name: $("username").value, password: $("password").value, avatar: chosenFace };
  $("login-error").textContent = "";
  $("login-go").disabled = true;
  save();
  const result = await (signingUp ? Account.signUp(details) : Account.logIn(details)).catch(() => ({ error: "noCrypto" }));
  $("login-go").disabled = false;
  if (result.error) {
    $("login-error").textContent = t().errors[result.error] || t().errors.noServer;
    $(["badPassword", "wrong"].includes(result.error) ? "password" : "username").focus();
    return;
  }
  $("login-form").reset();
  loadPlayer();
  save();
  goTo(afterLogin);
  afterLogin = "home";
});
$("without").addEventListener("click", () => { goTo(afterLogin); afterLogin = "home"; });

// ---------- profile

function drawProfile() {
  const inside = Account.loggedIn();
  const rank = Stats.rank(stats);
  const date = (at) => new Date(at).toLocaleDateString(options.lang === "sq" ? "de-DE" : "en-GB", options.lang === "sq" ? { day: "numeric", month: "numeric", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" });
  const edit = make("button", { type: "button", textContent: t().editProfile, className: "quiet" });
  edit.style.textDecoration = "underline";
  edit.onclick = startEdit;
  const track = make("div", { className: "track" }, make("span"));
  track.firstChild.style.width = `${Math.round(rank.part * 100)}%`;
  $("card").replaceChildren(avatar(profile.avatar),
    make("div", {}, make("h2", { textContent: profile.name || t().guest }), ...(inside ? [make("p", { className: "small", textContent: t().since(date(Account.since())) })] : [])), edit,
    make("div", { className: "level" }, make("strong", { textContent: t().ranks[rank.at] }), track, make("span", { className: "small", textContent: rank.to ? t().toRank(rank.to - stats.points, t().ranks[rank.at + 1]) : t().topRank })));
  $("guest").hidden = inside;
  $("leave").hidden = !inside;
  const numbers = { points: stats.points, won: stats.won, rate: stats.matches ? `${Math.round((stats.won / stats.matches) * 100)}%` : "0%", first: stats.first, hands: stats.hands, best: stats.best };
  $("numbers").replaceChildren(...Object.entries(numbers).map(([key, value]) => make("div", {}, make("dt", { textContent: t().numbers[key] }), make("dd", { textContent: value }))));
  $("badges").replaceChildren(...Stats.badges(stats).map(({ key, goal, have, done }, i) => make("li", { className: done ? "done" : "" },
    make("span", { className: "mark", innerHTML: Art.suit("HSDCJ"[i % 5]) }), make("b", { textContent: t().badge[key][0] }),
    make("span", { textContent: `${t().badge[key][1]}${!done && goal > 1 ? ` (${have}/${goal})` : ""}` }))));
  $("recent").replaceChildren(...(stats.history.length ? stats.history.map((m) => make("li", {}, make("b", { textContent: m.won ? t().wonShort : t().place(m.place) }), make("span", { textContent: `${m.score} ${t().points.toLowerCase()}` }), make("time", { textContent: date(m.at) })))
    : [make("li", { className: "soft", textContent: t().noMatches })]));
}
$("guest-up").addEventListener("click", () => { signingUp = true; });
$("guest-in").addEventListener("click", () => { signingUp = false; });
$("log-out").addEventListener("click", async () => {
  save();
  $("log-out").disabled = true;
  await Account.logOut();
  $("log-out").disabled = false;
  loadPlayer();
  goTo("home");
});
$("remove").addEventListener("click", async () => {
  if (!(await ask(t().removeSure, t().removeYes, t().cancel, true))) return;
  if ((await Account.remove()).error) { toast(t().errors.noServer); return; }
  loadPlayer();
  goTo("home");
});

function startEdit() {
  chosenFace = profile.avatar;
  $("edit-name").value = profile.name;
  // An account's name is also what you log in with, so only guests change it here.
  $("edit-name").disabled = Account.loggedIn();
  $("edit-error").textContent = "";
  faces($("edit-faces"), chosenFace, (i) => { chosenFace = i; });
  $("edit").showModal();
}
$("edit-cancel").addEventListener("click", () => $("edit").close());
$("edit-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = Account.clean($("edit-name").value);
  if (name && !Account.validName(name)) { $("edit-error").textContent = t().errors.badName; return; }
  profile = { ...profile, avatar: chosenFace, name };
  save();
  $("edit").close();
  Online.introduce();
  drawScreen();
});

// ---------- options and rules

const FELTS = { green: "#1e5a3e", red: "#7c1f2e", blue: "#1c4f78", night: "#33303d", wood: "#6d4324", crown: "#1a1613" };
function drawOptions() {
  const head = (key) => make("h2", { textContent: t().groups[key] });
  $("option-list").replaceChildren(
    head("game"),
    choice("level", Object.entries(t().levels)),
    choice("speed", Object.entries(t().speeds)),
    toggle("smart", t().smart, t().smartNote),
    toggle("autoPass", t().autoPass),
    toggle("chatter", t().chatter),
    ...(canOnline() ? [toggle("showChat", t().showChat)] : []),
    head("look"),
    choice("table", Object.entries(t().tables).filter(([value]) => Economy.owns(wallet, "table", value)).map(([value, text]) => [value, text, FELTS[value]])),
    choice("back", Art.backs.filter((value) => Economy.owns(wallet, "back", value)).map((value) => [value, t().backs[value], Art.weave(value)])),
    toggle("fourColours", t().fourColours),
    toggle("strongFirst", t().strongFirst),
    head("more"),
    choice("lang", [["sq", "Shqip"], ["en", "English"]]),
    toggle("sound", t().sound),
    ...(Native.canBuzz ? [toggle("vibrate", t().vibrate)] : []),
  );
}
function drawRules() {
  $("rules-list").replaceChildren(...t().rulesText.flatMap(([title, text]) => [make("dt", { textContent: title }), make("dd", { textContent: text })]));
}

// ---------- the table

function draw() {
  const teams = match.settings.teams;
  $("target").textContent = mode === "daily" ? t().daily : mode === "cup" ? `${t().cup}: ${t().cupRounds[wallet.cup.round].toLowerCase()}` : teams ? t().teamScore(Game.total(match, 0), Game.total(match, 1), match.target) : t().to(match.target);

  $("others").classList.toggle("duel", Game.isDuel(match));
  $("others").replaceChildren(...others().map((seat) => {
    const p = match.players[seat];
    const place = match.out.indexOf(seat);
    const last = match.last[seat];
    const turn = match.phase === "play" && match.turn === seat;
    const left = make("span", { className: `left${place < 0 && p.hand.length <= 3 ? " few" : ""}` });
    if (turn && mode !== "online") left.append(make("span", { className: "dots" }, make("i")));
    else if (place < 0) left.append(make("span", { className: "card back" }), t().cards(p.hand.length));
    const pic = make("button", { type: "button", className: "pic", onclick: () => openPlayer(seat) }, avatar(faceOf(seat)), make("span", { className: "score", textContent: p.score }));
    const side = teams ? (seat === 2 ? " ours" : " theirs") : "";
    const plate = make("div", { className: "plate" }, make("strong", { textContent: nameOf(seat) }), left);
    const node = make("div", { className: `seat${side}${turn ? " turn" : ""}${place >= 0 || last === "pass" ? " quiet" : ""}` }, pic, plate);
    node.dataset.seat = seat;
    if (teams && seat === 2) plate.append(make("span", { className: "small", textContent: t().partner }));
    if (mode === "online" && Online.seat(seat) && !Online.seat(seat).here) plate.append(make("span", { className: "small", textContent: t().away }));
    const who = mode === "online" && Online.seat(seat);
    if (who?.id && !net.blocked.includes(who.id) && !net.friends.some((f) => f.id === who.id) && !net.asked.some((f) => f.id === who.id)) {
      pic.append(make("span", { className: "befriend", textContent: "+" }));
    }
    if (place >= 0) pic.append(make("span", { className: "did place", textContent: t().place(place) }));
    else if (last === "pass") pic.append(make("span", { className: "did", textContent: t().passed }));
    if (bubbles[seat]) pic.append(make("span", { className: "bubble", textContent: bubbles[seat] }));
    return node;
  }));

  $("open-say").classList.toggle("unread", unread);
  drawPlayed();
  $("who").textContent = match.table ? t().took(nameOf(match.by)) : match.phase === "play" && match.turn !== ME ? t().lead(nameOf(match.turn)) : "";
  $("note").textContent = swapNote();
  $("mine").className = `${match.phase === "play" && match.turn === ME ? "turn" : ""}${teams ? " ours" : ""}`;
  const place = match.out.indexOf(ME);
  // You sit at the near side of the table, with the same marks as everyone else.
  const me = make("span", { className: "pic" }, avatar(profile.avatar), make("span", { className: "score", textContent: match.players[ME].score }));
  if (place >= 0) me.append(make("span", { className: "did place", textContent: t().place(place) }));
  else if (match.last[ME] === "pass") me.append(make("span", { className: "did", textContent: t().passed }));
  $("mine").replaceChildren(me);
  if (bubbles[ME]) $("mine").append(make("span", { className: "bubble", textContent: bubbles[ME] }));
  drawHand();
  Online.clock();
}

function drawPlayed() {
  const put = (box, cards) => {
    const size = innerWidth >= 860 ? (innerHeight <= 820 ? 64 : 84) : 64;
    const room = Math.min(innerWidth - 60, 620);
    box.style.setProperty("--over", `${cards.length > 1 ? Math.min(6, (room - size) / (cards.length - 1) - size) : 0}px`);
    box.classList.toggle("tight", cards.length > 1 && (room - size) / (cards.length - 1) < size);
    box.replaceChildren(...sorted(cards).map((c) => cardNode(c)));
  };
  put($("played"), match.table || []);
  put($("under"), match.table && under ? under : []);
  const key = match.table ? match.table.map((c) => c.id).join() : "";
  $("played").classList.remove("fresh");
  if (key && key !== drawnTable) {
    const [x, y] = [["0", "160px"], ["-45%", "-60px"], ["0", "-130px"], ["45%", "-60px"]][match.by];
    $("played").style.setProperty("--x", x);
    $("played").style.setProperty("--y", y);
    void $("played").offsetWidth;
    if (match.by !== ME || !Hand.fly()) $("played").classList.add("fresh");
  }
  drawnTable = key;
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

const isSwapping = () => match.phase === "swap" && match.swap.winner === ME;
const isMyTurn = () => match.phase === "play" && match.turn === ME;
const nothingBeats = () => isMyTurn() && Boolean(match.table) && !Bot.options(Game.seen(match, ME));

// A card in the hand also has its suit under the number, because the next card covers the rest.
function handCard(c) {
  const node = cardNode(c, "button");
  node.type = "button";
  node.append(make("i", { className: "big", innerHTML: Art.suit(c.suit) }));
  if (c.value === 10) node.classList.add("ten");
  node.onclick = () => Hand.tap(c);
  return node;
}

function drawHand() {
  const swapping = isSwapping();
  const allowed = swapping ? Game.returnable(match).map((c) => c.id) : null;
  const hand = options.strongFirst ? [...match.players[ME].hand].reverse() : match.players[ME].hand;
  const kept = new Map([...$("hand").children].map((n) => [n.dataset.id, n]));
  const nodes = hand.map((c) => {
    const node = kept.get(c.id) || handCard(c);
    node.disabled = swapping && !allowed.includes(c.id);
    return node;
  });
  for (const [id, n] of kept) if (!hand.some((c) => c.id === id)) n.remove();
  nodes.forEach((n, i) => { if ($("hand").children[i] !== n) $("hand").insertBefore(n, $("hand").children[i] || null); });
  Hand.fan();
  const round = `${match.round}/${match.players.map((p) => p.score).join()}`;
  const fresh = !match.used.length && round !== dealtRound;
  $("hand").classList.toggle("deal", fresh);
  if (fresh) { dealtRound = round; sound("deal"); }
  drawPicked();
}

// With two players the card that has to open is not always the 3 of spades.
const opening = (key) => (Game.isDuel(match) ? t()[`${key}With`](short(match.players[ME].hand.find((c) => c.id === match.opening))) : t()[key]);

function drawPicked() {
  const swapping = isSwapping(), myTurn = isMyTurn(), nothing = nothingBeats();
  document.querySelectorAll("#hand .card").forEach((n) => n.setAttribute("aria-pressed", picked.includes(n.dataset.id)));
  $("play").textContent = swapping ? t().give : t().play;
  const out = !swapping && !match.players[ME].hand.length;
  for (const id of ["hint", "pass", "play"]) $(id).hidden = out || (swapping && id !== "play");
  $("skip").hidden = !out || mode === "online" || match.phase !== "play";
  $("play").disabled = !picked.length || !(swapping || myTurn);
  $("pass").disabled = !myTurn || !match.table;
  $("hint").disabled = !myTurn || nothing;
  $("pass").className = nothing ? "main" : "";

  const ready = myTurn && picked.length > 0 && !Game.check(match, ME, picked);
  let text = "";
  if (swapping) text = t().swapWin(nameOf(match.swap.loser), short(match.swap.given));
  else if (match.phase === "play" && match.out.includes(ME)) text = t().out;
  else if (myTurn) text = message || (ready ? t().good(describe(match.players[ME].hand.filter((c) => picked.includes(c.id)))) : match.mustOpen ? opening("open") : !match.table ? t().yourLead : nothing ? (options.autoPass ? t().autoPassing : t().cannot) : t().yourTurn(describe(match.table)));
  else if (match.phase === "play") text = t().waiting(nameOf(match.turn));
  $("status").textContent = text;
  $("status").className = message ? "bad" : myTurn || swapping ? "now" : "";
}

function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 36; i++) {
    const bit = make("span", { className: "bit" });
    bit.style.cssText = `left:${Math.random() * 100}%;background:${["#a51d2b", "#e0a52e", "#f4ead4", "#1b1512"][i % 4]};--x:${Math.random() * 120 - 60}px;--t:${2 + Math.random() * 2}s;--d:${Math.random()}s`;
    $("end").append(bit);
    setTimeout(() => bit.remove(), 5200);
  }
}

function showEnd() {
  const over = match.phase === "over";
  const daily = mode === "daily";
  const team = match.settings.teams;
  $("end-title").textContent = !over ? t().handOver(match.round) : match.winners.length > 1 ? t().tie(match.winners.map(nameOf).join(", ")) : match.winners[0] === ME ? t().won : t().lost(nameOf(match.winners[0]));
  if (over && team) $("end-title").textContent = match.winners.includes(ME) ? t().won : t().lost(match.winners.map(nameOf).join(", "));
  if (mode === "cupEnd") $("end-title").textContent = { won: t().cupWon, lost: t().cupLost, ready: t().cupThrough }[wallet.cup.state];
  if (daily) $("end-title").textContent = t().dailyEnd(t().place(match.out.indexOf(ME)).toLowerCase());
  $("end-note").textContent = daily ? t().dailyStreak(wallet.streak) : match.raised ? t().raised(match.target) : team ? t().teamScore(Game.total(match, 0), Game.total(match, 1), match.target) : "";
  $("earned").innerHTML = Art.coin;
  $("earned").append(`+${earned}`);
  $("open-review").hidden = !match.dealt || !match.log;
  $("end-share").hidden = !daily;
  $("next").hidden = daily;
  $("next").disabled = false;
  $("scores").replaceChildren(
    make("tr", {}, ...[t().player, t().points, t().total].map((x) => make("th", { textContent: x }))),
    ...match.out.map((seat, place) => make("tr", { className: seat === ME ? "me" : "" }, make("td", {}, avatar(faceOf(seat)), nameOf(seat)), make("td", { textContent: `+${Game.points(match)[place]}` }), make("td", { textContent: match.players[seat].score }))));
  $("next").textContent = over ? (mode === "online" ? t().toTable : mode === "cupEnd" ? t().cupToCup : t().again) : t().next;
  if ($("end").open) return;
  $("end").showModal();
  if (over && match.winners.includes(ME) && !(mode === "cupEnd" && wallet.cup.state === "lost")) { celebrate(); sound("win"); buzz(true); }
}

// ---------- playing

// "skipped" means next is several moves later.
function go(next, skipped = false) {
  clearTimeout(timer);
  const old = match;
  match = next;
  picked = [];
  message = "";
  under = match.table && old.table && match.table.map((c) => c.id).join() !== old.table.map((c) => c.id).join() ? old.table : match.table ? under : null;
  if (old.phase === "play") {
    const count = match.used.length - old.used.length;
    if (count > 0 && !skipped) moved(old.turn, Rules.read(match.used.slice(-count)), old);
    sound(!count ? "pass" : match.out.length > old.out.length && match.out[0] === ME && !old.out.length ? "first" : "card");
    if (match.phase === "end" || match.phase === "over") settle();
  }
  save();
  draw();
  run();
}

function pay(changes) {
  const result = Economy.count(wallet, changes);
  wallet = result.wallet;
  for (const task of result.done) toast(t().taskDone(t().task[task.key], task.coins));
}
// After anyone plays cards.
function moved(seat, play, old) {
  const four = play.kind === "group" && play.size === 4;
  if (seat === ME) {
    stats = Stats.move(stats, play, match, ME);
    pay({ fours: four ? 1 : 0, scales: play.kind === "scale" ? 1 : 0 });
  }
  if (mode === "online" || !options.chatter) return;
  const talkers = others().filter((s) => s !== seat && match.players[s].hand.length);
  const other = talkers[Math.floor(Math.random() * talkers.length)];
  if (four && other) say(other, Math.random() < 0.5 ? 6 : 0);
  else if (match.out.length > old.out.length && match.out.length === 1) say(seat === ME ? other || others()[0] : seat, seat === ME ? 0 : 7);
}
// After a hand: totals, tasks and coins.
function settle() {
  const points = Game.points(match)[match.out.indexOf(ME)];
  const won = match.phase === "over" && match.winners.includes(ME);
  stats = Stats.hand(stats, match, ME, levelNow(), Game.points(match));
  const before = wallet.coins;
  wallet.coins += Economy.forHand(points) + (won ? Economy.forWin(levelNow()) : 0);
  pay({ hands: 1, points, first: match.out[0] === ME ? 1 : 0, won: won ? 1 : 0, daily: mode === "daily" ? 1 : 0 });
  if (mode === "daily") wallet = Economy.finishDaily(wallet, match.out.indexOf(ME), wallet.daily.day).wallet;
  if (mode === "cup" && match.phase === "over") {
    playedRound = wallet.cup.round;
    wallet.cup = Cup.finish(wallet.cup, match);
    if (wallet.cup.state === "won") {
      const day = Economy.dayOf();
      wallet.coins += wallet.cupDay === day ? Cup.PRIZE.again : Cup.PRIZE.first;
      wallet.cupDay = day;
      stats = { ...stats, cups: stats.cups + 1 };
    }
    mode = "cupEnd";
  }
  earned = wallet.coins - before;
}

let playedRound = 0;
const talking = [];
// "what" is the number of a phrase, or a written message.
function say(seat, what) {
  if (typeof what === "string" && seat !== ME && mode === "online" && !options.showChat) return;
  bubbles[seat] = typeof what === "string" ? what : t().phrases[what];
  chat = [...chat, { name: nameOf(seat), mine: seat === ME, text: bubbles[seat] }].slice(-40);
  if ($("say").open) drawChat(); else if (seat !== ME && typeof what === "string") unread = true;
  clearTimeout(talking[seat]);
  talking[seat] = setTimeout(() => { bubbles[seat] = null; if (screen === "game") draw(); }, typeof what === "string" ? 5000 : 2600);
  if (screen === "game") draw();
}

function run() {
  clearTimeout(timer);
  if (screen !== "game" || document.hidden) return;
  if (match.phase === "end" || match.phase === "over") { timer = setTimeout(showEnd, 700); return; }
  if (mode === "online") return;
  if (match.phase === "swap") {
    if (match.swap.winner !== ME) go(Game.giveBack(match, Bot.giveBack(match.players[match.swap.winner].hand, Game.returnable(match))));
    return;
  }
  if (match.turn === ME) {
    if (options.autoPass && nothingBeats()) timer = setTimeout(() => go(Game.pass(match, ME)), 900);
    else { buzz(); if (match.used.length) timer = setTimeout(() => sound("turn"), 180); }
    return;
  }
  const wait = match.out.includes(ME) ? Math.min(300, DELAY[options.speed]) : DELAY[options.speed];
  timer = setTimeout(() => {
    const seat = match.turn;
    const ids = Bot.choose(Game.seen(match, seat), levelNow(), undefined, undefined, match.cast?.[seat - 1].nerve);
    go(ids ? Game.play(match, seat, ids) : Game.pass(match, seat));
  }, wait);
}

function no(text) { message = text; sound("no"); drawPicked(); }
$("play").addEventListener("click", () => {
  if (match.phase === "swap") {
    if (!picked.length) return;
    if (mode === "online") Online.send({ type: "give", id: picked[0] }); else go(Game.giveBack(match, picked[0]));
    return;
  }
  const error = Game.check(match, ME, picked);
  if (error) no(error === "mustOpen" ? opening(error) : t()[error] || "");
  else if (mode === "online") Online.send({ type: "play", ids: picked });
  else go(Game.play(match, ME, picked));
});
$("pass").addEventListener("click", () => { if (mode === "online") { Online.send({ type: "pass" }); return; } const next = Game.pass(match, ME); if (!next.error) go(next); });
$("hint").addEventListener("click", () => {
  const ids = Bot.choose(Game.seen(match, ME), "hard");
  picked = ids || [];
  message = ids ? "" : `${t().hint}: ${t().pass.toLowerCase()}`;
  drawPicked();
});
$("skip").addEventListener("click", () => {
  let next = match;
  while (next.phase === "play") { const ids = Bot.choose(Game.seen(next, next.turn), "medium"); next = ids ? Game.play(next, next.turn, ids) : Game.pass(next, next.turn); }
  go(next, true);
});
$("next").addEventListener("click", () => {
  if (mode === "online") { Online.next(); return; }
  $("end").close();
  if (mode === "cupEnd") { goTo("cup"); return; }
  go(match.phase === "over" ? newMatch() : Game.deal(match));
});
$("open-review").addEventListener("click", () => { drawReview(); $("review").showModal(); $("review").scrollTop = 0; });
$("end-home").addEventListener("click", () => (mode === "online" ? leaveGame() : goTo("home")));
$("end-share").addEventListener("click", () => shareDaily());
$("end").addEventListener("cancel", (event) => event.preventDefault());

// ---------- the menu on the table

function drawMenu() {
  $("counter-note").textContent = Game.isDuel(match) ? t().counterDuel : t().counterNote;
  $("mute").textContent = options.sound ? t().soundOff : t().soundOn;
  const known = new Set([...match.used, ...match.players[ME].hand].map((c) => c.id));
  const left = {};
  for (const c of Rules.deck()) if (!known.has(c.id)) left[c.value] = (left[c.value] || 0) + 1;
  $("counter").replaceChildren(...Array.from({ length: 15 }, (_, i) => 17 - i).map((v) => make("li", { className: left[v] ? "" : "gone" }, make("b", { textContent: v === 17 ? "★" : v === 16 ? "☆" : Rules.name(v), title: v > 15 ? t().joker[v - 16] : "" }), make("span", { textContent: left[v] || 0 }))));
}
$("open-menu").addEventListener("click", () => { drawMenu(); $("menu").showModal(); });
$("mute").addEventListener("click", () => { options.sound = !options.sound; save(); drawMenu(); sound("card"); });
function drawChat() {
  const list = $("chat");
  list.replaceChildren(...(chat.length ? chat.map((line) => make("li", { className: line.mine ? "mine" : "" }, make("b", { textContent: line.name }), make("span", { textContent: line.text }))) : [make("li", { className: "small", textContent: t().chatEmpty })]),
    ...(mode === "online" && !options.showChat ? [make("li", { className: "small", textContent: t().chatOff })] : []));
  list.scrollTop = list.scrollHeight;
}
$("say-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("say-text").value.trim();
  if (!text) return;
  $("say-text").value = "";
  $("say").close();
  if (mode === "online") { Online.send({ type: "say", text }); return; }
  say(ME, text);
  if (options.chatter) setTimeout(() => say(others()[Math.floor(Math.random() * others().length)], [0, 6, 7][Math.floor(Math.random() * 3)]), 1100);
});
$("open-say").addEventListener("click", () => {
  unread = false;
  $("open-say").classList.remove("unread");
  $("say-text").placeholder = t().write;
  $("say-text").setAttribute("aria-label", t().write);
  $("phrases").replaceChildren(...t().phrases.map((text, i) => {
    const node = make("button", { type: "button", textContent: text });
    node.onclick = () => {
      $("say").close();
      if (mode === "online") { Online.send({ type: "say", phrase: i }); return; }
      say(ME, i);
      if (options.chatter) setTimeout(() => say(others()[Math.floor(Math.random() * others().length)], [3, 7, 0, 7, 3, 0, 6, 7][i]), 900);
    };
    return node;
  }));
  $("say").showModal();
  drawChat();
});
async function leaveGame() {
  if (mode === "online") {
    if (match.phase !== "over" && !(await ask(t().leaveOnline, t().leaveYes, t().stay))) return;
    Online.leave();
  }
  goTo("home");
}
$("game-back").addEventListener("click", leaveGame);
$("menu-leave").addEventListener("click", () => { $("menu").close(); leaveGame(); });
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
for (const id of ["menu", "say", "review", "player"]) $(id).addEventListener("click", (event) => { if (event.target === $(id)) $(id).close(); });


// Keyboard: Enter plays, P passes, H hints. Enter on a card still picks that card.
addEventListener("keydown", (event) => {
  if (screen !== "game" || event.repeat || event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
  const button = { p: "pass", h: "hint", Enter: document.activeElement === document.body ? "play" : null }[event.key.length === 1 ? event.key.toLowerCase() : event.key];
  if (button && !$(button).disabled && !$(button).hidden) { event.preventDefault(); $(button).click(); }
});
let resizing;
addEventListener("resize", () => { clearTimeout(resizing); resizing = setTimeout(() => { if (screen === "game") draw(); }, 120); });
addEventListener("hashchange", () => show(location.hash.slice(1)));
