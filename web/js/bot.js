// The computer players. Suits don't matter in Murlan, so a hand is thought of as
// how many cards there are of each value.
const Bot = (() => {
  const R = typeof Rules !== "undefined" ? Rules : require("./rules.js");
  const VALUES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  // Places in a scale, from the low ace to the high ace.
  const PLACE = [0, 14, 15, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

  const tally = (cards) => { const n = new Array(18).fill(0); for (const c of cards) n[c.value]++; return n; };
  const total = (n) => n.reduce((a, b) => a + b, 0);

  function moves(n, table) {
    const list = [];
    const add = (m) => { if (R.beats(m, table)) list.push(m); };
    for (const v of VALUES) for (let size = 1; size <= n[v]; size++) add({ kind: "group", size, top: v, values: new Array(size).fill(v) });
    if (!table || table.kind === "scale") {
      for (let low = 1; low <= 10; low++) {
        for (let high = low; high <= Math.min(14, low + 12) && n[PLACE[high]]; high++) {
          if (high - low >= 4) add({ kind: "scale", size: high - low + 1, top: high, values: PLACE.slice(low, high + 1) });
        }
      }
    }
    return list;
  }

  const without = (n, m) => { const left = n.slice(); for (const v of m.values) left[v]--; return left; };

  // How much a set of cards still costs to get rid of. Weak ones cost about one turn,
  // strong ones pay for themselves because they win the lead.
  function groupCost(size, v) {
    const high = (v - 3) / 14;
    if (size === 4) return -0.55 - high * 0.2;
    if (size === 1) return 1.05 - 1.45 * high ** 2.2;
    if (size === 2) return 1 - 1.35 * ((v - 3) / 12) ** 1.7;
    return 0.75 - 0.9 * ((v - 3) / 12) ** 1.4;
  }
  const scaleCost = (size, top) => 0.62 - (size - 5) * 0.07 - 0.35 * (top / 14);

  function cost(n, depth = 1) {
    let best = 0;
    for (const v of VALUES) if (n[v]) best += groupCost(n[v], v);
    if (!depth) return best;
    const plain = best;
    for (let low = 1; low <= 10; low++) {
      let change = 0;
      for (let high = low; high <= Math.min(14, low + 12); high++) {
        const v = PLACE[high];
        if (!n[v]) break;
        change += (n[v] > 1 ? groupCost(n[v] - 1, v) : 0) - groupCost(n[v], v);
        if (high - low < 4) continue;
        const now = plain + change + scaleCost(high - low + 1, high);
        if (now < best - 0.01) best = now;
      }
    }
    return best;
  }

  // Can anyone still beat this? "rest" is what the other players hold together.
  function unbeatable(m, rest) {
    if (moves(rest, m).length === 0) return true;
    return false;
  }

  function strength(m) {
    if (R.isFour(m)) return 1;
    if (m.kind === "scale") return 0.6 + 0.4 * (m.top / 14);
    return m.size === 1 ? ((m.top - 3) / 14) ** 2 : ((m.top - 3) / 12) ** (m.size === 2 ? 1.5 : 1);
  }

  // A sensible move from rules of thumb. Returns null to pass.
  function think(n, table, counts, seat, rest, nerve = 0) {
    const options = moves(n, table);
    if (!options.length) return null;
    const mine = total(n);
    const all = options.find((m) => m.values.length === mine);
    if (all) return all;
    const others = [1, 2, 3].map((i) => counts[(seat + i) % 4]).filter(Boolean);
    const fewest = Math.min(...others);
    const danger = fewest <= 1 ? 1.5 : fewest <= 3 ? 0.8 : fewest <= 5 ? 0.35 : 0;

    let best = null, bestScore = table ? cost(n) + 0.12 + nerve + danger * 0.35 : Infinity;
    for (const m of options) {
      const left = without(n, m);
      const sure = rest && mine - m.values.length <= 8 && unbeatable(m, rest);
      let score = cost(left) - (0.35 + danger * 0.55) * (sure ? 1.15 : strength(m));
      // A sure lead with one set left after it is a win.
      if (sure && moves(left, null).some((l) => l.values.length === mine - m.values.length)) score -= 10;
      // Don't hand a last card to someone who has one card.
      if (!table && fewest <= 1 && m.size === 1 && m.kind === "group") score += 1.2 - strength(m);
      if (!table && m.values.length === fewest) score += 0.25;
      if (R.isFour(m) && danger < 0.8 && mine > 8) score += 0.35;
      if (score < bestScore) { best = m; bestScore = score; }
    }
    return best;
  }

  function easy(n, table, random) {
    const options = moves(n, table).filter((m) => !R.isFour(m) || random() < 0.3);
    if (!options.length || (table && random() < 0.25)) return table ? null : moves(n, null)[0];
    options.sort((a, b) => a.top - b.top || b.size - a.size);
    return options[Math.floor(random() ** 2 * Math.min(options.length, 5))];
  }

  // Play the hand to the end with think() for everyone and return the points for "me".
  function playOut(hands, turn, table, by, passed, done, me) {
    const counts = hands.map(total);
    const rest = new Array(18).fill(0);
    for (const h of hands) for (const v of VALUES) rest[v] += h[v];
    const out = done.slice();
    for (let step = 0; step < 400; step++) {
      if (out.includes(me)) return 3 - out.indexOf(me);
      const left = [0, 1, 2, 3].filter((s) => counts[s]);
      if (left.length === 1) return 0;
      let next = -1;
      for (let i = 0; i < 4; i++) { const s = (turn + i) % 4; if (counts[s] && s !== by && !passed.includes(s)) { next = s; break; } }
      if (next < 0) {
        turn = by;
        while (!counts[turn]) turn = (turn + 1) % 4;
        table = null; by = -1; passed = [];
        next = turn;
      }
      const others = rest.slice();
      for (const v of VALUES) others[v] -= hands[next][v];
      const m = think(hands[next], table, counts, next, others);
      if (m) {
        hands[next] = without(hands[next], m);
        for (const v of m.values) rest[v]--;
        counts[next] -= m.values.length;
        table = m; by = next;
        if (!counts[next]) out.push(next);
      } else passed = [...passed, next];
      turn = (next + 1) % 4;
    }
    return 1;
  }

  // Try the best few moves on many possible deals of the cards nobody has seen.
  function hard(view, n, table, counts, rest, random, budget) {
    const { seat } = view;
    let options = moves(n, table);
    if (view.mustOpen) options = options.filter((m) => m.values.includes(view.opening));
    if (options.length + (table ? 1 : 0) < 2) return options[0] || null;
    const mine = total(n);
    const all = options.find((m) => m.values.length === mine);
    if (all) return all;
    const quick = think(n, table, counts, seat, rest);
    const rated = options.map((m) => ({ m, score: cost(without(n, m)) - 0.4 * strength(m) })).sort((a, b) => a.score - b.score).slice(0, 5).map((r) => r.m);
    const list = [...new Set([...rated, ...(quick && options.includes(quick) ? [quick] : [])])];
    if (quick && !list.some((m) => same(m, quick)) && options.some((m) => same(m, quick))) list.push(quick);
    if (table) list.push(null);

    const unseen = VALUES.flatMap((v) => new Array(rest[v]).fill(v));
    const sums = list.map((m) => (m === quick || (m && quick && same(m, quick)) ? 0.6 : 0));
    const until = Date.now() + budget.ms;
    let deals = 0;
    while (deals < budget.deals && (deals < 4 || Date.now() < until)) {
      for (let i = unseen.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [unseen[i], unseen[j]] = [unseen[j], unseen[i]]; }
      let at = 0;
      const hands = [0, 1, 2, 3].map((s) => {
        if (s === seat) return n;
        const h = new Array(18).fill(0);
        for (let i = 0; i < counts[s]; i++) h[unseen[at++]]++;
        return h;
      });
      list.forEach((m, i) => {
        const now = hands.map((h) => h.slice());
        if (!m) sums[i] += playOut(now, (seat + 1) % 4, table, view.by, [...view.passed, seat], view.out, seat);
        else {
          now[seat] = without(n, m);
          sums[i] += playOut(now, (seat + 1) % 4, m, seat, view.passed, view.out, seat);
        }
      });
      deals++;
    }
    return list[sums.indexOf(Math.max(...sums))];
  }

  const same = (a, b) => a.kind === b.kind && a.size === b.size && a.top === b.top;

  // view comes from Game.seen(). Returns the ids to play, or null to pass.
  // nerve: above 0 spends strong cards sooner, below 0 holds on to them.
  function choose(view, level = "medium", random = Math.random, budget = { ms: 220, deals: 40 }, nerve = 0) {
    const n = tally(view.hand);
    const table = view.table && R.read(view.table);
    const rest = tally(R.deck());
    for (const c of [...view.used, ...view.hand]) rest[c.value]--;
    let m;
    if (level === "hard") m = hard(view, n, table, view.counts, rest, random, budget);
    else if (view.mustOpen) m = moves(n, null).filter((o) => o.values.includes(view.opening)).sort((a, b) => cost(without(n, a)) - cost(without(n, b)))[0];
    else m = level === "easy" ? easy(n, table, random) : think(n, table, view.counts, view.seat, rest, nerve);
    if (!m) return null;
    // Leave a partner's good play alone, unless this move takes you out.
    if (table && view.partner != null && view.by === view.partner && m.values.length < view.hand.length) {
      const cheap = table.kind === "group" && table.size < 3 && table.top <= 9 && m.top <= 12 && view.counts[view.partner] > 3;
      if (!cheap) return null;
    }
    // Turn values back into cards. The card that has to open sorts first among its kind, so it is taken.
    const need = m.values.reduce((o, v) => ({ ...o, [v]: (o[v] || 0) + 1 }), {});
    return view.hand.filter((c) => need[c.value]-- > 0).map((c) => c.id);
  }

  // Which card to return to the loser: the one that helps your own hand least.
  function giveBack(hand, allowed) {
    const n = tally(hand);
    return allowed.map((c) => ({ c, left: cost(without(n, { values: [c.value] })) })).sort((a, b) => a.left - b.left)[0].c.id;
  }

  // Every different move for the person playing, weakest first. Used for hints.
  function options(view) {
    const n = tally(view.hand);
    let list = moves(n, view.table && R.read(view.table));
    if (view.mustOpen) list = list.filter((m) => m.values.includes(view.opening));
    return list.length;
  }

  return { choose, giveBack, options };
})();

if (typeof module !== "undefined") module.exports = Bot;
