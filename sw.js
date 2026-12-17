// غيّري الرقم ده (v1 → v2) كل ما تعدّلي في الصفحة، عشان الموبايلات تاخد النسخة الجديدة
const CACHE = 'room-app-v1';
const FILES = [
  './', 'index.html', 'manifest.json', 'cairo.css',
  'cairo-arabic.woff2', 'cairo-latin.woff2', 'cairo-latin-ext.woff2',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // الصفحة نفسها: من النت لو فيه (عشان التحديثات توصل)، ولو مفيش نت من المحفوظ
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  // الخط والأيقونات: من المحفوظ الأول
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
