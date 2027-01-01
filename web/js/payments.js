// Buying with real money. Nothing is connected yet.
// To connect it: set "connected" to true, let list() return the prices from the App Store or Google Play,
// and let buy() and restore() answer { ok: true } only after the store confirms the purchase.
const Payments = {
  connected: false,
  products: [
    { id: "plus", price: "3,99 €" },
    { id: "coins500", price: "1,99 €", coins: 500 },
    { id: "coins1500", price: "4,99 €", coins: 1500 },
  ],
  async list() { return Payments.products; },
  async buy() { return { error: "notConnected" }; },
  async restore() { return { error: "notConnected", owned: [] }; },
};
if (typeof module !== "undefined") module.exports = Payments;
