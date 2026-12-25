// Framestack service worker: makes the app installable and lets it work offline.
// The page is fetched fresh when online, so updates show up. Videos are never stored.
const CACHE = 'framestack-v8';
const CORE = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './lib/mediabunny.min.mjs', './lib/mp4-muxer.js', './crowd.js', './crowd.css', './crowd-worker.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('framestack-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || !/^https?:$/.test(url.protocol)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./', copy)); } return r; }).catch(() => caches.match('./')));
  } else if (url.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => keep(req, r))));
  }
});
