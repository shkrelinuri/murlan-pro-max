// Friends: your code, requests, and who is here to play.

function friendRow(f, acts, note) {
  const state = Online.stateOf(f.id);
  const text = note || { on: t().stateOn, busy: t().stateBusy, off: t().stateOff }[state];
  return make("li", { className: state === "off" && !note ? "off" : "" }, avatar(f.avatar ?? 5), make("div", {}, make("b", { textContent: f.name || t().guest }), make("span", { className: `small${state === "on" && !note ? " on" : ""}`, textContent: text })), make("div", { className: "acts" }, ...acts));
}
function inviteButton(f) {
  const node = make("button", { type: "button", className: "main", textContent: t().inviteFriend, disabled: Online.stateOf(f.id) !== "on" });
  node.onclick = () => {
    if (!hasName()) return;
    Online.invite(f.id);
    node.disabled = true;
    node.textContent = t().invited;
  };
  return node;
}
function hasName() { if (profile.name) return true; toast(t().needName); startEdit(); return false; }

async function askFriend(person) {
  if (!hasName() || !(await ask(t().addSure(person.name || t().guest), t().add, t().cancel))) return;
  addFriend(person);
}
function addFriend(person) {
  if (!net.friends.some((f) => f.id === person.id)) net = { ...net, asked: [...net.asked.filter((f) => f.id !== person.id), person].slice(-50), blocked: net.blocked.filter((id) => id !== person.id) };
  save();
  Online.send({ type: "add", id: person.id });
  if (screen === "game") draw(); else if (screen === "friends") drawFriends();
}

function drawFriends() {
  if (Online.canUse() && Online.status() === "off") Online.connect();
  const button = (text, go, className = "") => { const node = make("button", { type: "button", className, textContent: text }); node.onclick = go; return node; };
  const typed = $("friend-code")?.value || "";
  const code = make("input", { id: "friend-code", className: "code-in", maxLength: 8, autocomplete: "off", value: typed });
  code.setAttribute("autocapitalize", "characters");
  code.setAttribute("aria-label", t().friendCode);
  const error = make("p", { className: "error" });
  error.setAttribute("role", "alert");
  const form = make("form", { className: "join" }, code, make("button", { className: "main", textContent: t().add }));
  form.onsubmit = (event) => {
    event.preventDefault();
    const id = code.value.trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{8}$/.test(id)) { error.textContent = t().netErrors.badFriend; return; }
    if (id === net.id) { error.textContent = t().netErrors.ownCode; return; }
    if (!hasName()) return;
    code.value = "";
    addFriend({ id, name: id });
  };
  const order = { on: 0, busy: 1, off: 2 };
  const friends = [...net.friends].sort((a, b) => order[Online.stateOf(a.id)] - order[Online.stateOf(b.id)]);
  const requests = Online.requests();
  const remove = (f) => button(t().removeFriend, async () => {
    if (!(await ask(t().removeFriendSure(f.name || t().guest), t().removeFriend, t().cancel, true))) return;
    net = { ...net, friends: net.friends.filter((x) => x.id !== f.id) };
    save();
    Online.send({ type: "unfriend", id: f.id });
    drawFriends();
  }, "quiet");
  $("friends-body").replaceChildren(
    ...(typeof Demo !== "undefined" ? [make("p", { className: "notice", textContent: t().demo })] : []),
    ...(Online.canUse() ? [] : [make("p", { className: "notice", textContent: t().notOpen })]),
    ...(requests.length ? [make("h2", { textContent: t().requests }), make("ul", { className: "people" }, ...requests.map((r) => friendRow(r, [button(t().accept, () => Online.send({ type: "accept", id: r.id }), "main"), button(t().refuse, () => Online.refuse(r.id))], r.id)))] : []),
    make("h2", { textContent: t().yourFriends }),
    friends.length || net.asked.length ? make("ul", { className: "people" }, ...friends.map((f) => friendRow(f, Online.stateOf(f.id) === "off" ? [remove(f)] : [inviteButton(f), remove(f)])), ...net.asked.map((f) => friendRow(f, [], t().stateAsked))) : make("p", { textContent: t().noFriends }),
    make("h2", { textContent: t().addFriend }), form, error,
    make("h2", { textContent: t().myCode }), make("p", { textContent: t().myCodeLead }), make("strong", { className: "code small-code", textContent: net.id || "…" }),
    Object.assign(button(t().share, async () => { if (hasName() && await Native.share(`${t().friendShare(net.id)} ${CONFIG.site}`) === "copied") toast(t().copied); }, "big"), { disabled: !net.id }));
}
