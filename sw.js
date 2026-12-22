/* Uso sin conexión. Siempre se intenta primero la red (así nunca queda una versión vieja con internet)
   y, si no responde, se usa la última copia guardada. La API y los datos de la cuenta no pasan por acá. */
const V = 'oz-1', BASE = ['./', 'manifest.webmanifest', 'icon-192.png', 'vendor/taller/taller.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => Promise.allSettled(BASE.map(u => c.add(u))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const guardar = (req, r) => { if (r && (r.ok && r.status === 200 || r.type === 'opaque')) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)).catch(() => {}); } return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || q.headers.has('range')) return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(caches.match(q).then(r => r || fetch(q).then(x => guardar(q, x)))); return; }
  if (u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const key = q.mode === 'navigate' && !/\.[a-z0-9]+$/i.test(u.pathname) ? new Request('./') : q;
  e.respondWith((async () => {
    const red = fetch(q).then(r => guardar(key, r)); red.catch(() => {});
    const copia = await caches.match(key);
    if (!copia) return red;
    const lenta = new Promise(r => setTimeout(() => r(copia.clone()), 6000));
    return Promise.race([red, lenta]).catch(() => copia);
  })());
});
