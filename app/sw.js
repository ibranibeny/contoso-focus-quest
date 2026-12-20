// Offline app shell: network-first for our own files, cached copy when offline.
// Requests to any other origin are never touched (the app makes none).
const CACHE = 'focus-quest-v2';
const SHELL = [
  './', './index.html', './css/app.css', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png',
  './js/main.js', './js/i18n.js', './js/store.js', './js/ui/dom.js', './js/ui/mascot.js',
  './js/domain/timer.js', './js/domain/routine.js', './js/domain/rewards.js', './js/domain/session.js',
  './js/domain/privacy.js', './js/domain/report.js', './js/domain/defaults.js', './js/domain/pause.js',
];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html'))),
  );
});
