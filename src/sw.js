// Keeps a copy of the game on the phone, so it opens with a weak signal or none.
// The build fills in the version and the file list (see vite.config.ts).
const PREFIX = 'nod-along-';
const CACHE = PREFIX + '__VERSION__';
const FILES = ['__FILES__'];
const PATIENCE_MS = 3000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // Other games on the same site have their own caches; only clear old copies of this one.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(request.mode === 'navigate' ? page(request) : asset(request));
});

/** The page itself: the newest one if the network answers soon, the saved one if not. */
async function page(request) {
  const saved = await caches.open(CACHE).then((cache) => cache.match('./index.html'));
  // Ask the site itself, not the browser's own cache, which can be ten minutes behind.
  const fresh = fetch(request, { cache: 'no-cache' });
  if (!saved) return fresh;
  const late = new Promise((resolve) => setTimeout(() => resolve(saved), PATIENCE_MS));
  return Promise.race([fresh.then((res) => (res.ok ? res : saved)).catch(() => saved), late]);
}

/** Scripts, styles and icons: the saved copy first, since their names change with their contents. */
async function asset(request) {
  const saved = await caches.open(CACHE).then((cache) => cache.match(request));
  return saved ?? fetch(request);
}
