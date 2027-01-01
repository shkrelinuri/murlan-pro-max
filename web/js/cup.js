// The cup: three matches in a row against other opponents each time. The first two send on the best two players, the final has to be won.
const Cup = (() => {
  const PEOPLE = [
    { name: "Agimi", avatar: 0, nerve: 0 }, { name: "Drita", avatar: 1, nerve: -0.12 }, { name: "Besniku", avatar: 2, nerve: 0.15 }, { name: "Xhevdeti", avatar: 3, nerve: -0.15 },
    { name: "Teuta", avatar: 4, nerve: 0.12 }, { name: "Liria", avatar: 6, nerve: 0 }, { name: "Genti", avatar: 7, nerve: 0.08 }, { name: "Hatixhja", avatar: 8, nerve: -0.1 },
    { name: "Luani", avatar: 9, nerve: 0.18 }, { name: "Mira", avatar: 10, nerve: -0.05 },
  ];
  const ROUNDS = [{ level: "easy", through: 2 }, { level: "medium", through: 2 }, { level: "hard", through: 1 }];
  const TARGET = 11;
  const PRIZE = { first: 100, again: 30 };

  function cast(count, mine, random = Math.random) {
    const list = PEOPLE.filter((p) => p.avatar !== mine);
    const out = [];
    while (out.length < count) out.push(list.splice(Math.floor(random() * list.length), 1)[0]);
    return out;
  }
  const start = (mine, random) => { const all = cast(9, mine, random); return { round: 0, state: "ready", cast: [all.slice(0, 3), all.slice(3, 6), all.slice(6, 9)], match: null }; };
  // Where a player stands when the match is over: 1 is best.
  const placeOf = (match, seat) => (match.winners.includes(seat) ? 1 : 1 + match.players.filter((p, i) => i !== seat && (p.score > match.players[seat].score || match.winners.includes(i))).length);
  function finish(cup, match, seat = 0) {
    const through = placeOf(match, seat) <= ROUNDS[cup.round].through;
    if (!through) return { ...cup, state: "lost", match: null };
    if (cup.round === ROUNDS.length - 1) return { ...cup, state: "won", match: null };
    return { ...cup, round: cup.round + 1, state: "ready", match: null };
  }
  return { PEOPLE, ROUNDS, TARGET, PRIZE, cast, start, finish, placeOf };
})();
if (typeof module !== "undefined") module.exports = Cup;
