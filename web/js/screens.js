// Home, single matches, the hand of the day, the shop, learning and about.

const canOnline = () => Boolean(CONFIG.server) || CONFIG.preview || typeof Demo !== "undefined";
const canPay = () => Payments.connected || CONFIG.preview;
const purse = (node) => { node.innerHTML = Art.coin; node.append(make("span", { textContent: wallet.coins })); node.setAttribute("aria-label", t().coins(wallet.coins)); };

// ---------- home

const today = () => Economy.dayOf();
const dailyState = () => (wallet.lastDay === today() ? "done" : wallet.daily?.day === today() && wallet.daily.match ? "on" : "new");

function drawHome() {
  wallet = Economy.today(wallet);
  const online = Online.playing();
  const fresh = !stats.hands && !started();
  $("account").replaceChildren(avatar(profile.avatar), make("span", { textContent: Account.loggedIn() ? profile.name : t().logIn }));
  purse($("purse"));
  $("language").textContent = options.lang === "sq" ? "English" : "Shqip";
  $("resume").hidden = !started() && !online;
  $("resume-title").textContent = online ? t().toTable : t().resume;
  $("resume-note").textContent = online ? t().online : solo.settings.teams ? t().teamScore(Game.total(solo, 0), Game.total(solo, 1), solo.target) : t().resumeNote(solo.round, solo.players[ME].score, Math.max(...solo.players.map((p) => p.score)));
  $("go-solo").classList.toggle("main", $("resume").hidden);
  $("go-online").hidden = !canOnline();
  $("go-learn").hidden = !fresh || wallet.learned;
  $("learn-link").hidden = !$("go-learn").hidden;
  $("cup-note").textContent = wallet.cup && ["ready"].includes(wallet.cup.state) && (wallet.cup.round || wallet.cup.match) ? t().cupOn(wallet.cup.round + 1) : t().cupNew;
  const state = dailyState();
  $("daily").disabled = state === "done";
  $("daily-note").textContent = state === "done" ? t().dailyDone(t().place(wallet.daily.place), Economy.streak(wallet)) : state === "on" ? t().dailyOn : t().dailyNew;
  $("tasks").replaceChildren(...wallet.tasks.list.map((task) => {
    const done = task.have >= task.goal;
    const track = make("span", { className: "track" }, make("span"));
    track.firstChild.style.width = `${(task.have / task.goal) * 100}%`;
    const prize = make("span", { className: "prize", innerHTML: done ? "" : Art.coin });
    prize.append(done ? t().done : `+${task.coins}`);
    return make("li", { className: done ? "done" : "" }, make("b", { textContent: t().task[task.key] }), prize, track);
  }));
}
$("account").addEventListener("click", () => { signingUp = false; afterLogin = "home"; goTo(Account.loggedIn() ? "profile" : "login"); });
$("language").addEventListener("click", () => { options.lang = options.lang === "sq" ? "en" : "sq"; save(); drawScreen(); });
$("resume").addEventListener("click", () => { if (Online.playing()) Online.back(); else sitDown("solo", solo); });
$("daily").addEventListener("click", () => {
  const day = today();
  if (dailyState() === "new") wallet.daily = { day, place: null, match: Game.start({ target: 999, swap: false }, Economy.seeded(`hand ${day}`)) };
  sitDown("daily", wallet.daily.match);
});

// Puts a match on the table and opens it.
function sitDown(how, next) {
  if (mode === "solo") solo = match;
  if (mode === "cup") save();
  if (how !== "online" && Online.playing()) Online.leave();
  mode = how;
  match = next;
  picked = [];
  message = "";
  under = null;
  drawnTable = dealtRound = "";
  chat = [];
  unread = false;
  if (how !== "online") save();
  goTo("game");
}

async function shareDaily() {
  const [y, m, d] = wallet.daily.day.split("-");
  const text = `${t().dailyShare(`${Number(d)}.${Number(m)}.${y}`, t().place(wallet.daily.place).toLowerCase(), wallet.streak)} ${CONFIG.site}`;
  if (await Native.share(text) === "copied") $("end-share").textContent = t().copied;
}

// ---------- the cup

function drawCup() {
  const cup = wallet.cup || Cup.start(profile.avatar);
  const manner = (p) => t().manners[p.nerve > 0.1 ? "bold" : p.nerve < -0.08 ? "careful" : "calm"];
  const over = cup.state === "won" || cup.state === "lost";
  const go = make("button", { type: "button", className: "main big", textContent: over ? t().cupAgain : wallet.cup ? t().cupPlay : t().cupStart });
  go.onclick = () => {
    if (over) { wallet.cup = Cup.start(profile.avatar); save(); drawCup(); scrollTo(0, 0); return; }
    wallet.cup = cup;
    const next = cup.match || { ...Game.start({ target: Cup.TARGET }), cast: cup.cast[cup.round] };
    sitDown("cup", next);
  };
  $("cup-body").replaceChildren(
    make("p", { textContent: cup.state === "won" ? t().cupWon : cup.state === "lost" ? t().cupLost : t().cupLead }),
    make("ol", { className: "rounds" }, ...Cup.ROUNDS.map(({ level }, i) => {
      const done = i < cup.round || cup.state === "won", now = i === cup.round && !over, out = i === cup.round && cup.state === "lost";
      return make("li", { className: done ? "done" : now ? "now" : out ? "out" : "" }, make("h2", { textContent: t().cupRounds[i] }), make("span", { className: "small", textContent: done ? t().cupPassed : t().levels[level] }),
        ...(i <= cup.round ? [make("ul", {}, ...cup.cast[i].map((p) => make("li", {}, avatar(p.avatar), make("b", { textContent: p.name }), ...(now ? [make("span", { className: "small", textContent: manner(p) })] : []))))] : []));
    })), go, make("p", { className: "small", textContent: `${t().cupPrize(Cup.PRIZE.first)}. ${t().cupsWon(stats.cups)}.` }));
}

// ---------- a match against the computer

function drawSolo() {
  const go = make("button", { className: "main big", textContent: t().soloStart });
  $("setup").replaceChildren(choice("teams", Object.entries(t().teamKinds)), choice("level", Object.entries(t().levels)), choice("target", [11, 21, 31, 51].map((n) => [n, String(n)])), toggle("swap", t().swap), go);
}
$("setup").addEventListener("submit", async () => {
  if (started() && !(await ask(t().sure, t().yes, t().no))) return;
  sitDown("solo", newMatch());
});

// ---------- shop

function drawShop(note = "") {
  purse($("shop-purse"));
  const names = { back: (id) => t().backs[id], table: (id) => t().tables[id], face: (id) => `${t().chooseFace} ${Number(id) + 1}` };
  const inUse = (kind, id) => (kind === "face" ? profile.avatar === Number(id) : options[kind] === id);
  const use = (kind, id) => { if (kind === "face") profile = { ...profile, avatar: Number(id) }; else options[kind] = id; save(); look(); drawShop(); };
  const shelf = (kind) => make("ul", { className: `shelf ${kind}` }, ...Object.keys(Economy.SHOP[kind]).filter((id) => canPay() || Economy.price(kind, id) !== "plus" || wallet.plus).map((id) => {
    const cost = Economy.price(kind, id), mine = Economy.owns(wallet, kind, id), used = inUse(kind, id);
    const picture = make("span", { className: "picture" });
    if (kind === "face") picture.append(avatar(Number(id)));
    else if (kind === "back") { const card = make("span", { className: "card back" }); card.style.setProperty("--back", Art.weave(id)); picture.append(card); } else picture.append(make("span", { className: "cloth", style: `background:${FELTS[id]}` }));
    const button = make("button", { type: "button", disabled: used });
    if (used) button.textContent = t().using; else if (mine) button.textContent = t().use;
    else if (cost === "plus") button.textContent = t().crowns;
    else { button.innerHTML = Art.coin; button.append(t().buyFor(cost)); button.className = wallet.coins >= cost ? "main" : ""; }
    button.setAttribute("aria-label", `${names[kind](id)}: ${used ? t().using : mine ? t().use : cost === "plus" ? t().crowns : t().coins(cost)}`);
    button.onclick = () => {
      if (mine) { use(kind, id); return; }
      const result = Economy.buy(wallet, kind, id);
      if (result.error === "needCoins") { toast(t().needCoins(result.missing)); return; }
      if (result.error) { $("plus").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      wallet = result.wallet;
      sound("first");
      use(kind, id);
    };
    return make("li", {}, picture, ...(kind === "face" ? [] : [make("b", { textContent: names[kind](id) })]), button);
  }));
  const paid = [];
  if (canPay()) {
    const buy = async (id) => {
      const result = await Payments.buy(id);
      if (!result.ok) { if (result.error !== "cancelled") toast(t().notConnected); return; }
      wallet = Economy.grant(wallet, Payments.products.find((p) => p.id === id));
      save();
      drawShop();
    };
    const [plus, ...packs] = Payments.products;
    const get = make("button", { type: "button", className: "main big", textContent: t().getPlus(plus.price) });
    get.onclick = () => buy("plus");
    const restore = make("button", { type: "button", className: "quiet", textContent: t().restore });
    restore.onclick = async () => {
      const result = await Payments.restore();
      if (result.owned?.includes("plus")) { wallet = Economy.grant(wallet, { id: "plus" }); save(); drawShop(); } else toast(result.error ? t().notConnected : t().nothingFound);
    };
    paid.push(make("div", { id: "plus" }, make("h2", { textContent: t().plusTitle }), make("p", { textContent: wallet.plus ? t().plusHave : t().plusLead }), ...(wallet.plus ? [] : [get]), restore));
    paid.push(make("h2", { textContent: t().morecoins }), make("div", { className: "row packs" }, ...packs.map((p) => {
      const node = make("button", { type: "button", className: "two big" });
      node.append(make("b", { textContent: t().coins(p.coins) }), make("span", { textContent: p.price }));
      node.onclick = () => buy(p.id);
      return node;
    })));
  }
  $("shop-body").replaceChildren(make("p", { textContent: t().shopLead }), make("h2", { textContent: t().cardBack }), shelf("back"), make("h2", { textContent: t().table }), shelf("table"), make("h2", { textContent: t().faces }), shelf("face"), ...paid);
}

// ---------- learning

const CARDS = (text) => text.split(" ").map((x) => { const suit = x.slice(-1), name = x.slice(0, -1); return name === "*" ? Rules.card(suit === "R" ? 17 : 16, "J") : Rules.card({ J: 11, Q: 12, K: 13, A: 14, 2: 15 }[name] || Number(name), suit); });
const LESSONS = [
  { table: "9H", hand: "5S 7D QC KH" }, { table: "6S 6H", hand: "4S 4D 10C 10H KS" }, { table: "", hand: "3S 4H 5C 6D 7S JH JC", scale: true },
  { table: "3C 4D 5H 6S 7C", hand: "4S 5S 6H 7H 8D KD 2C" }, { table: "*R", hand: "5S 5C 5D 5H AH 2S" }, { table: "2S 2H", hand: "3D 8C KS KH AC" },
];
let lesson = 0;
let lessonPicked = [];

function drawLearn() { if (lesson >= LESSONS.length) lesson = 0; lessonPicked = []; drawLesson(); }
function drawLesson(state = "") {
  const { table, hand, scale } = LESSONS[lesson];
  const [title, text] = t().lessons[lesson];
  const on = table ? CARDS(table) : null, mine = CARDS(hand);
  const line = make("p", { className: `verdict ${state}`, textContent: state === "right" ? t().right : state === "wrong" ? t().tryAgain : "" });
  line.setAttribute("role", "status");
  const cards = make("div", { className: "lesson-hand" }, ...mine.map((c) => {
    const node = cardNode(c, "button");
    node.type = "button";
    node.disabled = state === "right";
    node.setAttribute("aria-pressed", lessonPicked.includes(c.id));
    node.onclick = () => { lessonPicked = lessonPicked.includes(c.id) ? lessonPicked.filter((id) => id !== c.id) : [...lessonPicked, c.id]; node.setAttribute("aria-pressed", lessonPicked.includes(c.id)); line.textContent = ""; };
    return node;
  }));
  const end = (good) => { sound(good ? "first" : "no"); drawLesson(good ? "right" : "wrong"); };
  const pass = make("button", { type: "button", textContent: t().pass, disabled: !on });
  pass.onclick = () => end(lesson === 5);
  const play = make("button", { type: "button", className: "main", textContent: t().play });
  play.onclick = () => { const what = Rules.read(mine.filter((c) => lessonPicked.includes(c.id))); end(Boolean(what) && (!scale || what.kind === "scale") && Rules.beats(what, on && Rules.read(on))); };
  const next = make("button", { type: "button", className: "main", textContent: t().lessonNext });
  next.onclick = () => { lesson++; lessonPicked = []; if (lesson < LESSONS.length) drawLesson(); else drawLessonEnd(); };
  $("lesson").replaceChildren(
    make("div", { className: "steps", ariaLabel: t().lessonOf(lesson + 1, LESSONS.length) }, ...LESSONS.map((_, i) => make("span", { className: i < lesson || (i === lesson && state === "right") ? "done" : i === lesson ? "now" : "" }))),
    make("h2", { textContent: title }), make("p", { textContent: text }),
    make("div", { className: `lesson-table${on && on.length > 3 ? " many" : ""}` }, ...(on ? on.map((c) => cardNode(c)) : [])), line, cards,
    make("div", { className: "row" }, ...(state === "right" ? [next] : [pass, play])));
}
function drawLessonEnd() {
  const first = !wallet.learned;
  if (first) { wallet = { ...wallet, learned: true, coins: wallet.coins + 50 }; save(); }
  sound("win");
  const go = make("button", { type: "button", className: "main big", textContent: stats.hands ? t().solo : t().firstMatch });
  go.onclick = () => goTo("solo");
  $("lesson").replaceChildren(make("h2", { textContent: t().lessonEnd }), make("p", { textContent: first ? t().lessonCoins : "" }), make("h2", { textContent: t().gestures[0] }), make("p", { textContent: t().gestures[1] }), go);
}

// ---------- about

function drawAbout() {
  const link = (href, text) => make("a", { className: "button", href, textContent: text });
  const report = link("https://github.com/shkrelinuri/murlan-pro-max/issues", t().report);
  report.target = "_blank";
  report.rel = "noopener";
  $("about-body").replaceChildren(make("p", { textContent: t().aboutText }), make("div", { className: "stack" }, link("privacy.html", t().privacy), link("#rules", t().rules), report), make("p", { className: "small", textContent: t().version(CONFIG.version) }));
}
