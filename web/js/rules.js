// What may be played and what beats what. Nothing here knows about players or the page.
const Rules = (() => {
  // 3 is lowest, then up to the ace (14), the 2 (15), the black joker (16) and the red joker (17).
  const NAMES = { 11: "J", 12: "Q", 13: "K", 14: "A", 15: "2", 16: "JOKER", 17: "JOKER" };
  const SUITS = ["S", "C", "D", "H"];
  const BLACK_JOKER = 16;
  const RED_JOKER = 17;

  const card = (value, suit) => ({ id: `${value}${suit}`, value, suit });
  const name = (value) => NAMES[value] || String(value);

  function deck() {
    const cards = [];
    for (let value = 3; value <= 15; value++) for (const suit of SUITS) cards.push(card(value, suit));
    return [...cards, card(BLACK_JOKER, "J"), card(RED_JOKER, "J")];
  }

  const sort = (cards) => [...cards].sort((a, b) => a.value - b.value || SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit));

  // In a scale the 2 stands below the 3, and the ace goes below the 2 or above the king.
  function scaleTop(values) {
    if (values.length < 5 || values.some((v) => v >= BLACK_JOKER) || new Set(values).size !== values.length) return null;
    const two = values.includes(15);
    const places = values.map((v) => (v === 15 ? 2 : v === 14 && two ? 1 : v)).sort((a, b) => a - b);
    return places[places.length - 1] - places[0] === places.length - 1 ? places[places.length - 1] : null;
  }

  // { kind: "group" | "scale", size, top } or null when the cards don't belong together.
  function read(cards) {
    const values = cards.map((c) => c.value);
    if (!values.length) return null;
    if (values.every((v) => v === values[0])) return values.length <= 4 ? { kind: "group", size: values.length, top: values[0] } : null;
    const top = scaleTop(values);
    return top ? { kind: "scale", size: values.length, top } : null;
  }

  const isFour = (play) => play.kind === "group" && play.size === 4;

  function beats(play, table) {
    if (!table) return true;
    if (isFour(play) && !isFour(table)) return true;
    return play.kind === table.kind && play.size === table.size && play.top > table.top;
  }

  return { deck, card, name, sort, read, beats, isFour, SUITS, BLACK_JOKER, RED_JOKER };
})();

if (typeof module !== "undefined") module.exports = Rules;
