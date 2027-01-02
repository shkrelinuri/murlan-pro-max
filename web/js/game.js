// A whole match: dealing, turns, going out, swapping cards and points.
// Every function takes a match and returns a new one, or { error } when the move is not allowed.
const Game = (() => {
  const R = typeof Rules !== "undefined" ? Rules : require("./rules.js");
  const TARGETS = [11, 21, 31, 41, 51];
  const POINTS = [3, 2, 1, 0];
  const OPENING = "3S";
  const DUEL = [3, 0], DUEL_CARDS = 14;
  const DEFAULTS = { target: 21, swap: true, teams: false, players: 4 };

  // One against one uses two seats across the table. The other two stay empty, and so does the rest of the deck.
  const isDuel = (match) => match.settings.players === 2;
  const seats = (match) => (isDuel(match) ? [0, 2] : [0, 1, 2, 3]);
  const points = (match) => (isDuel(match) ? DUEL : POINTS);

  const copy = (match) => JSON.parse(JSON.stringify(match));
  const active = (match) => match.players.map((p, seat) => seat).filter((seat) => match.players[seat].hand.length > 0);

  function shuffle(cards, random) {
    const list = [...cards];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function start(options = {}, random = Math.random) {
    const settings = { ...DEFAULTS, ...options };
    const match = {
      settings, target: settings.target, round: 0, dealer: Math.floor(random() * 4), winners: [],
      players: [0, 1, 2, 3].map(() => ({ hand: [], score: 0 })), out: [], phase: "end",
    };
    return deal(match, random);
  }

  function deal(old, random = Math.random) {
    const match = copy(old);
    const previous = match.out;
    match.round += 1;
    match.dealer = (match.dealer + 1) % 4;
    for (const p of match.players) p.hand = [];
    const order = [1, 2, 3, 4].map((i) => (match.dealer + i) % 4).filter((seat) => seats(match).includes(seat));
    const cards = shuffle(R.deck(), random);
    (isDuel(match) ? cards.slice(0, DUEL_CARDS * 2) : cards).forEach((c, i) => match.players[order[i % order.length]].hand.push(c));
    for (const p of match.players) p.hand = R.sort(p.hand);
    Object.assign(match, { phase: "play", table: null, by: null, passed: [], out: [], used: [], last: [null, null, null, null], mustOpen: false, swap: null, raised: false, log: [], dealt: match.players.map((p) => p.hand) });

    if (match.round === 1) {
      // With two players the 3 of spades may not be dealt, so the lowest card starts.
      match.opening = isDuel(match) ? R.sort(match.players.flatMap((p) => p.hand))[0].id : OPENING;
      match.turn = match.players.findIndex((p) => p.hand.some((c) => c.id === match.opening));
      match.mustOpen = true;
      return match;
    }

    const winner = previous[0], loser = previous[previous.length - 1];
    match.turn = loser;
    if (!match.settings.swap) return match;
    const hand = match.players[loser].hand;
    if (hand.filter((c) => c.value >= R.BLACK_JOKER).length === 2) {
      // Both jokers: the loser shows them, keeps the cards, and the winner leads.
      match.swap = { winner, loser, jokers: true };
      match.turn = winner;
      return match;
    }
    const best = hand.pop();
    match.players[winner].hand = R.sort([...match.players[winner].hand, best]);
    match.swap = { winner, loser, given: best, back: null };
    match.phase = "swap";
    return match;
  }

  // The winner may return any card from 3 to 10. Without one, only the lowest card is left to give.
  function returnable(match) {
    const hand = match.players[match.swap.winner].hand.filter((c) => c.id !== match.swap.given.id || c.value <= 10);
    const low = hand.filter((c) => c.value <= 10);
    return low.length ? low : hand.slice(0, 1);
  }

  function giveBack(old, id) {
    if (old.phase !== "swap") return { error: "notNow" };
    if (!returnable(old).some((c) => c.id === id)) return { error: "notReturnable" };
    const match = copy(old);
    const { winner, loser } = match.swap;
    const back = match.players[winner].hand.find((c) => c.id === id);
    match.players[winner].hand = match.players[winner].hand.filter((c) => c.id !== id);
    match.players[loser].hand = R.sort([...match.players[loser].hand, back]);
    match.swap.back = back;
    match.dealt = match.players.map((p) => p.hand);
    match.phase = "play";
    return match;
  }

  function check(match, seat, ids) {
    if (match.phase !== "play" || match.turn !== seat) return "notYourTurn";
    const cards = match.players[seat].hand.filter((c) => ids.includes(c.id));
    if (!ids.length || cards.length !== ids.length || new Set(ids).size !== ids.length) return "notYourCards";
    const play = R.read(cards);
    if (!play) return "noCombination";
    if (match.mustOpen && !ids.includes(match.opening || OPENING)) return "mustOpen";
    const table = match.table && R.read(match.table);
    if (R.beats(play, table)) return null;
    return play.kind === table.kind && play.size === table.size ? "tooLow" : "wrongKind";
  }

  function play(old, seat, ids) {
    const error = check(old, seat, ids);
    if (error) return { error };
    const match = copy(old);
    const player = match.players[seat];
    const cards = player.hand.filter((c) => ids.includes(c.id));
    player.hand = player.hand.filter((c) => !ids.includes(c.id));
    Object.assign(match, { table: cards, by: seat, mustOpen: false });
    match.used.push(...cards);
    match.last[seat] = cards;
    match.log?.push({ seat, cards });
    if (!player.hand.length) match.out.push(seat);
    return next(match);
  }

  function pass(old, seat) {
    if (old.phase !== "play" || old.turn !== seat) return { error: "notYourTurn" };
    if (!old.table) return { error: "mustLead" };
    const match = copy(old);
    match.passed.push(seat);
    match.last[seat] = "pass";
    match.log?.push({ seat, cards: null });
    return next(match);
  }

  function next(match) {
    const left = active(match);
    if (left.length === 1) return finish(match, left[0]);
    for (let i = 1; i <= 4; i++) {
      const seat = (match.turn + i) % 4;
      if (seat !== match.by && left.includes(seat) && !match.passed.includes(seat)) {
        match.turn = seat;
        return match;
      }
    }
    // Everyone passed. The last one to play leads, or the next player if that one is out.
    let leader = match.by;
    while (!left.includes(leader)) leader = (leader + 1) % 4;
    match.log?.push(null); // the table is cleared
    Object.assign(match, { turn: leader, table: null, passed: [], last: [null, null, null, null] });
    return match;
  }

  // In teams the player across the table is your partner and your points count together.
  const partner = (match, seat) => (match.settings.teams ? (seat + 2) % 4 : null);
  const total = (match, seat) => match.players[seat].score + (match.settings.teams ? match.players[(seat + 2) % 4].score : 0);

  function finish(match, lastSeat) {
    match.out.push(lastSeat);
    match.out.forEach((seat, place) => { match.players[seat].score += points(match)[place]; });
    const there = match.players.map((p, seat) => seat).filter((seat) => total(match, seat) >= match.target);
    const sides = match.settings.teams ? new Set(there.map((seat) => seat % 2)).size : there.length;
    const higher = TARGETS.find((n) => n > match.target);
    match.phase = "end";
    if (sides === 1 || (sides > 1 && !higher)) {
      const most = Math.max(...there.map((seat) => total(match, seat)));
      match.winners = match.settings.teams ? there.filter((seat) => total(match, seat) === most) : there;
      match.phase = "over";
    } else if (sides > 1) Object.assign(match, { target: higher, raised: true });
    return match;
  }

  // Everything one player is allowed to know. The computer players get this and nothing else.
  function seen(match, seat) {
    return {
      seat, hand: match.players[seat].hand, counts: match.players.map((p) => p.hand.length), scores: match.players.map((p) => p.score),
      table: match.table, by: match.by, passed: match.passed, used: match.used, mustOpen: match.mustOpen, opening: parseInt(match.opening || OPENING, 10), out: match.out, partner: partner(match, seat),
    };
  }

  return { start, deal, giveBack, returnable, check, play, pass, active, seen, partner, total, seats, isDuel, points, TARGETS, POINTS };
})();

if (typeof module !== "undefined") module.exports = Game;
