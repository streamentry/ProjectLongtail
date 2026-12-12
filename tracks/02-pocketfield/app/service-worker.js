/* Increment this version whenever a shell file changes. Scope is only this app directory. */
const PREFIX = `pocketfield:${new URL(self.registration.scope).pathname}:`;
const CACHE = `${PREFIX}v2`;
const SHELL = ['./', './index.html', './styles.css', './app.js', './model.mjs', './strings.mjs', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
const absolute = path => new URL(path, self.registration.scope).href;
const SHELL_URLS = new Set(SHELL.map(absolute));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll fails atomically if any essential file cannot be cached.
    await cache.addAll(SHELL.map(path => new Request(absolute(path), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  // Cache only our known application shell, never arbitrary requests or field data.
  url.search = '';
  url.hash = '';
  if (!SHELL_URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url.href);
    return cached || fetch(event.request);
  })());
});
