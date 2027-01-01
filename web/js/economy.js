// Coins, the shop, the hand of the day and the daily tasks. Coins are only won by playing and only buy looks.
// There is no betting and nothing random to open.
const Economy = (() => {
  const SHOP = {
    back: { red: 0, blue: 0, green: 120, black: 200, sea: 300, plum: 300, gold: 500, crown: "plus" },
    table: { green: 0, red: 0, blue: 120, night: 200, wood: 350, crown: "plus" },
    face: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 250, 9: 250, 12: 0, 13: 0, 14: 0, 15: 0, 10: 400, 11: "plus" },
  };
  const TASKS = {
    hands: { goal: 5, coins: 20 }, first: { goal: 2, coins: 30 }, won: { goal: 1, coins: 40 }, points: { goal: 10, coins: 25 },
    fours: { goal: 1, coins: 30 }, scales: { goal: 3, coins: 25 }, daily: { goal: 1, coins: 20 },
  };
  const WIN = { easy: 15, medium: 30, hard: 50 };

  const pad = (n) => String(n).padStart(2, "0");
  const dayOf = (time = Date.now()) => { const d = new Date(time); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const before = (day) => { const [y, m, d] = day.split("-").map(Number); return dayOf(new Date(y, m - 1, d - 1, 12).getTime()); };

  // The same text always gives the same numbers, so everyone gets the same hand on the same day.
  function seeded(text) {
    let a = 2166136261;
    for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let n = Math.imul(a ^ (a >>> 15), 1 | a);
      n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  const fill = (old = {}) => ({ coins: 0, owned: [], plus: false, tasks: null, daily: null, streak: 0, lastDay: "", learned: false, cup: null, cupDay: "", ...old });

  const price = (kind, id) => SHOP[kind][id];
  function owns(wallet, kind, id) {
    const cost = price(kind, id);
    return cost === 0 || wallet.plus || wallet.owned.includes(`${kind}:${id}`);
  }
  function buy(wallet, kind, id) {
    const cost = price(kind, id);
    if (owns(wallet, kind, id)) return { wallet };
    if (typeof cost !== "number") return { error: "needPlus" };
    if (wallet.coins < cost) return { error: "needCoins", missing: cost - wallet.coins };
    return { wallet: { ...wallet, coins: wallet.coins - cost, owned: [...wallet.owned, `${kind}:${id}`] } };
  }
  // Called only after a store has confirmed a purchase.
  function grant(wallet, product) {
    return product.id === "plus" ? { ...wallet, plus: true } : { ...wallet, coins: wallet.coins + (product.coins || 0) };
  }

  function today(wallet, day = dayOf()) {
    if (wallet.tasks?.day === day) return wallet;
    const random = seeded(`tasks ${day}`);
    const keys = Object.keys(TASKS);
    const list = [];
    while (list.length < 3) { const key = keys.splice(Math.floor(random() * keys.length), 1)[0]; list.push({ key, have: 0, ...TASKS[key] }); }
    return { ...wallet, tasks: { day, list } };
  }
  // Adds to the tasks and pays the finished ones. Returns what was finished so the page can show it.
  function count(old, changes, day = dayOf()) {
    const wallet = today(old, day);
    const done = [];
    const list = wallet.tasks.list.map((task) => {
      const have = Math.min(task.goal, task.have + (changes[task.key] || 0));
      if (have === task.goal && task.have < task.goal) done.push(task);
      return { ...task, have };
    });
    return { wallet: { ...wallet, tasks: { ...wallet.tasks, list }, coins: wallet.coins + done.reduce((sum, task) => sum + task.coins, 0) }, done };
  }

  const forHand = (points) => points * 2;
  const forWin = (level) => WIN[level] || WIN.medium;

  function finishDaily(wallet, place, day) {
    if (wallet.lastDay === day) return { wallet, coins: 0 };
    const streak = wallet.lastDay === before(day) ? wallet.streak + 1 : 1;
    const coins = [30, 20, 15, 10][place] + Math.min(streak, 7) * 5;
    return { wallet: { ...wallet, streak, lastDay: day, coins: wallet.coins + coins, daily: { ...wallet.daily, day, place } }, coins };
  }
  const streak = (wallet, day = dayOf()) => (wallet.lastDay === day || wallet.lastDay === before(day) ? wallet.streak : 0);

  return { SHOP, fill, price, owns, buy, grant, today, count, forHand, forWin, finishDaily, streak, seeded, dayOf };
})();
if (typeof module !== "undefined") module.exports = Economy;
