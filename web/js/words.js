// Cleans what players write to each other. Runs on the server. It catches the common bad words in Albanian and English, not everything:
// players can also block and report each other.
const Words = (() => {
  const LONGEST = 80;
  // Whole words, and beginnings of words. Kept apart because "kar" is a bad word but "kartë" is a card.
  const WHOLE = ["kar", "kari", "karin", "karit", "mut", "muti", "mutin", "mutit", "qi", "qir", "qire", "qiva", "dick", "cock", "fag", "robt", "ropt"];
  const START = ["pidh", "qifsh", "qirj", "byth", "kurv", "lavir", "peder", "pederast", "ropqi", "robqi", "rrotkar", "trapkar", "fuck", "shit", "bitch", "cunt", "nigg", "faggot", "whore", "asshol", "motherf"];
  const SWAPS = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "!": "i" };
  const plain = (word) => word.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[013457@$!]/g, (c) => SWAPS[c]).replace(/[^a-z]/g, "").replace(/(.)\1{2,}/g, "$1");
  const bad = (word) => { const w = plain(word), once = w.replace(/(.)\1+/g, "$1"); return [w, once].some((x) => WHOLE.includes(x) || START.some((s) => x.startsWith(s))); };

  function clean(text) {
    const line = String(text ?? "").normalize("NFC").replace(/[\p{C}\p{Zl}\p{Zp}]/gu, " ").replace(/\p{M}{3,}/gu, "").replace(/\s+/g, " ").trim();
    return [...line].slice(0, LONGEST).join("")
      // No links: strangers use them for scams.
      .replace(/(https?:\/\/|www\.)\S+|\b[\w-]+\.(com|net|org|al|io|me|ru|link|app|xyz|info)\b\S*/gi, "•••")
      .split(" ").map((word) => (bad(word) ? "•••" : word)).join(" ");
  }
  return { clean, LONGEST };
})();
if (typeof module !== "undefined") module.exports = Words;
