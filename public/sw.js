// Offline-Modus: App-Dateien werden zwischengespeichert. KI- und Produktanfragen gehen immer ins Netz.
// Teilen an Lockin (Android): geteilte Links, Texte und Bilder kommen hier an, werden kurz abgelegt
// und von der App beim Öffnen unter "Gemerkt" gespeichert.
const CACHE = 'lockin-v2', SHARE = 'lockin-share';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== SHARE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function takeShare(req) {
  const scope = self.registration.scope;
  try {
    const f = await req.formData();
    const files = f.getAll('images').filter(x => x && x.size).slice(0, 4);
    const c = await caches.open(SHARE);
    await c.put(new URL('shared.json', scope).href, new Response(JSON.stringify({
      title: f.get('title') || '', text: f.get('text') || '', url: f.get('url') || '', n: files.length,
    }), { headers: { 'content-type': 'application/json' } }));
    for (let i = 0; i < files.length; i++) {
      await c.put(new URL('shared-' + i, scope).href, new Response(files[i], { headers: { 'content-type': files[i].type || 'image/jpeg' } }));
    }
  } catch (err) { /* App öffnet trotzdem */ }
  return Response.redirect(new URL('./?shared=1', scope).href, 303);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.method === 'POST' && u.pathname.endsWith('/share-target')) { e.respondWith(takeShare(e.request)); return; }
  if (e.request.method !== 'GET') return;
  // Seite selbst: erst Netz (für Updates), sonst Cache. Assets: erst Cache, dann Netz.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  })));
});
