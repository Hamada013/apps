/* Offline worker for تطبيقاتي: the page and apps.json are network-first (so a new app shows at once), logos cache-first. */
const CACHE = 'apps-v1', SHELL = ['./', 'index.html', 'apps.json', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const shell = url.pathname.startsWith(new URL('./', location).pathname) && !/\.png$/.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async c => {
    if (shell) { try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch { return (await c.match(e.request, { ignoreSearch: true })) || c.match('index.html'); } }
    const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  }));
});
