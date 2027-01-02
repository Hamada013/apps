/* Offline worker of the parents' board. The board's own files and the apps' goal files come from the network first, so
   what the therapist changes shows at once, and from the saved copy when there is no connection. Logos: saved copy first. */
const CACHE = 'apps-v20', SHELL = ['./', 'pro/', 'pro.webmanifest', 'assets/pro.css', 'assets/pro.js', 'index.html', 'apps.json', 'manifest.webmanifest', 'family.webmanifest', 'icons/icon-192.png', 'icons/family-192.png', 'assets/board.css', 'assets/suite-motion.css', 'assets/suite-motion.js', 'assets/update-note.js', 'assets/board.js', 'assets/clinic.js', 'assets/forget.js', 'assets/app-data.js', 'assets/avatars.js', 'assets/home-tips.js', 'assets/logo.webp', 'assets/fonts/cairo-arabic-wght-normal.woff2', 'assets/fonts/cairo-latin-wght-normal.woff2'];
const fresh = url => new Request(url, { cache: 'no-cache' });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(fresh))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^apps-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const still = /\.(png|webp|woff2)$/.test(url.pathname), hit = still && await c.match(e.request); if (hit) return hit;
    try { const r = await fetch(e.request.mode === 'navigate' ? e.request : fresh(e.request.url)); if (r.ok && e.request.cache !== 'no-store') c.put(e.request.mode === 'navigate' ? url.pathname : e.request, r.clone()); return r; }
    catch (error) { const saved = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match(url.pathname.includes('/pro') ? 'pro/' : 'index.html')); if (saved) return saved; throw error; }
  }));
});
