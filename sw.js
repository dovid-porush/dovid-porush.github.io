// Service Worker – מאפשר עבודה גם בלי אינטרנט (אחרי הביקור הראשון). נוצר אוטומטית מ-sw.template.js
const CACHE = 'lingoheb-20261203120008';
const FILES = [
 "./",
 "index.html",
 "manifest.webmanifest",
 "css/app.css",
 "js/app.js",
 "js/cloud-config.js",
 "js/content.js",
 "js/core.js",
 "js/en-translit.js",
 "js/exercises.js",
 "js/membership.js",
 "js/method.js",
 "js/rewards.js",
 "js/speech.js",
 "js/srs.js",
 "js/store.js",
 "js/sync.js",
 "js/text.js",
 "js/tour.js",
 "js/translit.js",
 "js/tutor-engine.js",
 "js/ui.js",
 "js/yiddish.js",
 "js/views/account.js",
 "js/views/admin.js",
 "js/views/games.js",
 "js/views/help.js",
 "js/views/home.js",
 "js/views/learn.js",
 "js/views/listen.js",
 "js/views/settings.js",
 "js/views/stats.js",
 "js/views/tutor.js",
 "js/views/vocab.js",
 "js/data/en.js",
 "js/data/method-en.js",
 "js/data/method-ru.js",
 "js/data/method-yi.js",
 "js/data/ru.js",
 "js/data/scenarios-en.js",
 "js/data/scenarios-ru.js",
 "js/data/scenarios-yi.js",
 "js/data/yi.js",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // רשת קודם (כדי לקבל עדכונים), ונפילה למטמון כשאין חיבור
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else if (url.host.includes('fonts.g')) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })));
  }
});
