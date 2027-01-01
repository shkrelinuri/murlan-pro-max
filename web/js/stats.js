// What the profile shows: totals, rank, badges and the last matches.
const Stats = (() => {
  const EMPTY = { matches: 0, won: 0, hands: 0, first: 0, points: 0, streak: 0, best: 0, hardWins: 0, fours: 0, longest: 0, swift: 0, cups: 0, history: [] };
  const RANKS = [0, 40, 120, 300, 700];
  const KEEP = 12;

  // Older saves only have matches, won, hands and first.
  const fill = (old = {}) => ({ ...EMPTY, points: (old.first || 0) * 3, ...old, history: [...(old.history || [])] });

  // After a move by this player. "play" is what Rules.read() says about the cards.
  function move(stats, play, match, seat) {
    const next = { ...stats };
    if (play.kind === "group" && play.size === 4) next.fours++;
    if (play.kind === "scale") next.longest = Math.max(next.longest, play.size);
    const others = match.players.filter((p, i) => i !== seat);
    if (match.out[0] === seat && match.out.length === 1 && others.every((p) => p.hand.length >= 5)) next.swift++;
    return next;
  }

  // After a hand. Also closes the match when that was the last one.
  function hand(stats, match, seat, level, points, now = Date.now()) {
    const next = { ...stats, hands: stats.hands + 1, points: stats.points + points[match.out.indexOf(seat)] };
    if (match.out[0] === seat) next.first++;
    if (match.phase !== "over") return next;
    const won = match.winners.includes(seat);
    const scores = match.players.map((p, i) => p.score + (match.settings?.teams ? match.players[(i + 2) % 4].score : 0));
    next.matches++;
    next.streak = won ? next.streak + 1 : 0;
    next.best = Math.max(next.best, next.streak);
    if (won) next.won++;
    if (won && level === "hard") next.hardWins++;
    next.history = [{ at: now, won, place: scores.filter((s) => s > scores[seat]).length, score: scores[seat], top: Math.max(...scores), level }, ...stats.history].slice(0, KEEP);
    return next;
  }

  function rank(stats) {
    const at = RANKS.filter((n) => stats.points >= n).length - 1;
    const from = RANKS[at], to = RANKS[at + 1];
    return { at, to, part: to ? (stats.points - from) / (to - from) : 1 };
  }

  const GOALS = { won: 1, first: 10, best: 3, hardWins: 1, fours: 1, longest: 7, swift: 1, hands: 100, cups: 1 };
  const badges = (stats) => Object.entries(GOALS).map(([key, goal]) => ({ key, goal, have: Math.min(stats[key], goal), done: stats[key] >= goal }));

  return { fill, move, hand, rank, badges };
})();

if (typeof module !== "undefined") module.exports = Stats;
