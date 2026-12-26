const CACHE_NAME = 'english-guru-v1.3.0';
const FONT_CACHE = 'english-guru-fonts-v1';
const ASSETS = [
  './',
  './index.html',
  './eg-fonts.css',
  './style.css',
  './storage.js',
  './curriculum_data.js',
  './voice_engine.js',
  './ai_engine.js',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== FONT_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url || '';
  if (url.includes('generativelanguage.googleapis.com') || url.includes('openrouter.ai') || url.includes('api.openai.com')) {
    return;
  }
  if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
    e.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(e.request).then((hit) => {
          const net = fetch(e.request).then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) cache.put(e.request, res.clone()).catch(() => {});
            return res;
          }).catch(() => hit);
          return hit || net;
        })
      )
    );
    return;
  }
  e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request).catch(() => caches.match('./index.html'))));
});
