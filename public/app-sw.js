// Eduvelto app shell cache (v0.2.2, 10 Dec 2026) — REPEAT OPENS ONLY.
// NOT offline: this worker caches ONLY hashed /assets/* JS/CSS/WASM
// (immutable filenames — a new deploy ships new names, so a stale
// entry is never requested again). Navigations and HTML are always
// network-first, so an offline open still shows the Connection
// Required screen. The owner's online-only decision (23 Nov 2026)
// stands: this worker never serves the app offline, never precaches,
// and never intercepts anything outside /assets/*.
//
// Scope is /app/ (registered from AppShell). Version the CACHE name
// when this file's logic changes.
const CACHE = 'eduvelto-app-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith('/assets/')) return;
  if (!/\.(js|css|mjs|wasm)$/.test(url.pathname)) return;
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(event.request).then(
        (hit) =>
          hit ||
          fetch(event.request).then((res) => {
            if (res.ok) cache.put(event.request, res.clone());
            return res;
          }),
      ),
    ),
  );
});
