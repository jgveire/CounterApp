// Opens from the saved copy, so starting doesn't wait for the network. Each start also fetches the files in the
// background, so a new version shows up the next time the app is opened.

const worker = /** @type {ServiceWorkerGlobalScope} */ (/** @type {unknown} */ (self));
// Raise the number with every change to this file, so a new worker never touches the files of the one in use.
const CACHE = 'count-v6';
// Long enough for the page to load completely from the saved copy before that is replaced.
const REFRESH_DELAY_MS = 3000;
const FILES = [
  './', 'style.css', 'app.js', 'counting.js', 'speech.js', 'wake-lock.js', 'ticker.js',
  'motivation.js', 'settings.js', 'press.js', 'language.js', 'texts.js', 'storage.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
];

// A new worker takes over once the app is closed, so an open page never gets files of two versions.
worker.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

worker.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('count-') && key !== CACHE) await caches.delete(key);
    }
    await worker.clients.claim();
  })());
});

// Saves the files only when all of them arrived, so the saved copy never mixes two versions.
async function refresh() {
  await new Promise((resolve) => setTimeout(resolve, REFRESH_DELAY_MS));
  const responses = await Promise.all(FILES.map((file) => fetch(file, { cache: 'no-cache' })));
  if (!responses.every((response) => response.ok)) return;
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((file, index) => cache.put(file, responses[index])));
}

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') event.waitUntil(refresh().catch(() => { /* Offline: keep the saved copy. */ }));
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    try {
      return await fetch(request);
    } catch {
      return (request.mode === 'navigate' ? await cache.match('./') : undefined) ?? Response.error();
    }
  })());
});
