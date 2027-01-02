// Handling the cards: tapping, sliding across several, pushing them up to play, and moving them smoothly.
const Hand = (() => {
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = () => [...$("hand").children];
  const cardOf = (id) => match.players[ME].hand.find((c) => c.id === id);
  let last = { id: null, at: 0 };
  let touch = null;
  let quiet = 0; // clicks right after a slide don't count

  function tap(c) {
    if (Date.now() < quiet) return;
    const same = match.players[ME].hand.filter((x) => x.value === c.value).map((x) => x.id);
    const twice = last.id === c.id && Date.now() - last.at < 320;
    last = { id: c.id, at: Date.now() };
    message = "";
    if (isSwapping()) picked = picked.includes(c.id) ? [] : [c.id];
    else if (twice && same.length > 1) picked = [...new Set([...picked, ...same])];
    else if (picked.includes(c.id)) picked = picked.filter((id) => id !== c.id);
    else picked = [...picked, ...(wanted(c, same) || [c.id])];
    drawPicked();
  }
  // With a pair on the table, tapping one 9 picks two, when that can be played.
  function wanted(c, same) {
    const table = match.table && Rules.read(match.table);
    if (!options.smart || picked.length || !isMyTurn() || table?.kind !== "group" || table.size < 2 || same.length < table.size || c.value <= table.top) return null;
    return [c.id, ...same.filter((id) => id !== c.id)].slice(0, table.size);
  }

  const under = (event) => document.elementFromPoint(event.clientX, event.clientY)?.closest("#hand .card");
  $("hand").addEventListener("pointerdown", (event) => {
    const node = event.target.closest(".card");
    if (!node || node.disabled || event.button) return;
    touch = { x: event.clientX, y: event.clientY, id: node.dataset.id, kind: null, on: !picked.includes(node.dataset.id), before: picked };
    node.classList.add("touched"); // shows which card is under the finger
  });
  addEventListener("pointermove", (event) => {
    if (!touch) return;
    const dx = event.clientX - touch.x, dy = event.clientY - touch.y;
    if (!touch.kind) {
      if (Math.hypot(dx, dy) < 12) return;
      unmark();
      touch.kind = -dy > Math.abs(dx) ? "push" : Math.abs(dx) > Math.abs(dy) && !isSwapping() ? "slide" : "none";
      message = "";
      if (touch.kind === "push" && touch.on) { picked = isSwapping() ? [touch.id] : [...picked, ...(wanted(cardOf(touch.id), match.players[ME].hand.filter((x) => x.value === cardOf(touch.id).value).map((x) => x.id)) || [touch.id])]; drawPicked(); }
    }
    if (touch.kind === "slide") {
      for (const id of [touch.id, under(event)?.dataset.id]) if (id && picked.includes(id) !== touch.on) { picked = touch.on ? [...picked, id] : picked.filter((x) => x !== id); drawPicked(); }
    }
    if (touch.kind === "push") for (const n of all()) if (picked.includes(n.dataset.id)) { n.style.transition = "none"; n.style.setProperty("--px", `${dx}px`); n.style.setProperty("--py", `${Math.min(0, dy)}px`); }
  });
  const unmark = () => { for (const n of all()) n.classList.remove("touched"); };
  function drop(event) {
    unmark();
    if (!touch) return;
    const { kind, y, before } = touch;
    touch = null;
    if (!kind) return;
    quiet = Date.now() + 60;
    if (kind !== "push") return;
    if (event.type === "pointerup" && y - event.clientY > 60 && !$("play").disabled) {
      const round = match;
      $("play").click();
      if (match !== round || mode === "online") { if (mode === "online") letGo(); return; }
    } else picked = before;
    letGo();
    drawPicked();
  }
  const letGo = () => { for (const n of all()) { n.style.transition = ""; n.style.removeProperty("--px"); n.style.removeProperty("--py"); } };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
  $("hand").addEventListener("dragstart", (event) => event.preventDefault());

  // Everything in one line, overlapping and slightly curved, like cards held in a hand.
  function fan() {
    const list = all(), n = list.length;
    if (!n) return;
    const room = $("hand").clientWidth, wide = innerWidth >= 860;
    const w = wide ? 96 : Math.min(74, room * 0.185);
    const turn = Math.min(wide ? 26 : 22, n * 2.4) / Math.max(1, n - 1);
    const edge = w * 0.16; // turned cards stick out at both ends
    const step = n > 1 ? Math.min(w * 0.62, (room - w - edge * 2) / (n - 1)) : 0;
    $("hand").style.setProperty("--w", `${w}px`);
    $("hand").classList.toggle("close", step < w * 0.34);
    list.forEach((node, i) => {
      const from = i - (n - 1) / 2;
      const r = from * turn;
      node.style.setProperty("--x", `${from * step}px`);
      // The ends hang lower, as on a circle.
      node.style.setProperty("--y", `${(Math.abs(from) ** 2) * step * Math.sin((turn * Math.PI) / 180) * 0.5}px`);
      node.style.setProperty("--r", `${r}deg`);
      node.style.setProperty("--i", i);
    });
  }

  const places = () => new Map(all().map((n) => [n.dataset.id, n.getBoundingClientRect()]));
  function slide(node, from, time) {
    const to = node.getBoundingClientRect();
    if (!to.width || !from.width) return;
    const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2;
    if (Math.hypot(x, y) < 2) return;
    node.animate([{ transform: `translate(${x}px, ${y}px) scale(${$("hand").firstElementChild.offsetWidth / node.offsetWidth})` }, { transform: "none" }], { duration: time, easing: "cubic-bezier(.2, .8, .3, 1)" });
  }
  // Your cards go from your hand to the table. Runs before the hand is drawn again, so they are still there.
  function fly() {
    if (still()) return false;
    const from = places();
    const cards = [...$("played").children];
    if (!cards.length || !cards.every((n) => from.has(n.dataset.id))) return false;
    for (const n of cards) slide(n, from.get(n.dataset.id), 260);
    return true;
  }
  return { tap, fan, fly };
})();

// ---------- how the hand was played

function drawReview() {
  const small = (c) => { const n = cardNode(c); n.classList.add("mini"); return n; };
  const row = (seat) => make("li", {}, avatar(faceOf(seat)), make("div", {}, make("b", { textContent: nameOf(seat) }), make("span", { className: "minis" }, ...match.dealt[seat].map(small))));
  const tricks = [[]];
  for (const move of match.log) if (move) tricks[tricks.length - 1].push(move); else tricks.push([]);
  $("review-body").replaceChildren(make("p", { textContent: t().reviewLead }), make("h3", { textContent: t().dealtCards }), make("ul", { className: "dealt" }, ...Game.seats(match).map(row)),
    make("h3", { textContent: t().moves }), make("ol", { className: "tricks" }, ...tricks.filter((x) => x.length).map((moves) => make("li", {}, ...moves.map(({ seat, cards }) => make("p", { className: cards ? "" : "passed" }, make("b", { textContent: nameOf(seat) }), cards ? make("span", { className: "minis" }, ...sorted(cards).map(small)) : t().passed))))));
}
