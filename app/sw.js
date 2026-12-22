// Version web de Planning SSIAP : disponible hors connexion.
// La copie en cache s'affiche tout de suite ; une nouvelle version publiée est prise à l'ouverture suivante.
const CACHE = 'planning-ssiap';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(['./', './index.html']);
    await c.add('./apple-touch-icon.png').catch(() => {});
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const cached = await c.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await c.put(e.request, r.clone()); return r; });
    if (!cached) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return cached;
  }));
});
