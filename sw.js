const C = 'tariqi-v6';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.css',
  'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.js'];
const KEEP = h => h === 'cdn.jsdelivr.net' || h === 'tiles.openfreemap.org' || h === 'server.arcgisonline.com' || h === 'photon.komoot.io' || h.endsWith('fonts.gstatic.com');
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname === 'api.anthropic.com') return;
  const own = u.origin === location.origin;
  // network first (own files always re-checked with the server, so updates show up at once); cache when offline
  const req = own ? fetch(u.href, { cache: 'no-cache' }) : fetch(e.request);
  e.respondWith(req.then(r => {
    if (r.ok && (own || KEEP(u.hostname))) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: own })));
});
