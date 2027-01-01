// Keeps a copy of the game so it opens without internet. The newest version is used whenever there is a connection.
const STORE = "murlan-5";
const FILES = ["./", "index.html", "style.css", "privacy.html", "manifest.webmanifest", "fonts/alfa-slab-one.woff2", "fonts/archivo.woff2", "icons/icon-192.png",
  ...["config", "text", "text-more", "rules", "game", "bot", "art", "sound", "account", "stats", "economy", "payments", "native", "cup", "app", "hand", "screens", "online", "friends", "start"].map((name) => `js/${name}.js`)];
self.addEventListener("install", (event) => event.waitUntil(caches.open(STORE).then((store) => store.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (event) => event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("murlan-") && key !== STORE).map((key) => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(fetch(event.request).then((answer) => {
    if (answer.ok) { const copy = answer.clone(); caches.open(STORE).then((store) => store.put(event.request, copy)); }
    return answer;
  }).catch(() => caches.match(event.request, { ignoreSearch: true }).then((kept) => kept || caches.match("index.html"))));
});
