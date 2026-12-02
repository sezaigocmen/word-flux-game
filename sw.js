// Word Flux · internetsiz çalışma. Önce ağ, ağ yoksa önbellek. Oyun dosyaları ilk açılışta önbelleğe alınır.
// Yeni sürüm yayınlanınca SURUM değişir, eski önbellek silinir.
const SURUM = 'wf-1.0.0';
const DOSYALAR = ['./', 'index.html', 'css/oyun.css', 'js/main.js', 'js/kural.js', 'js/kayit.js', 'js/kelimeler.js', 'js/ses.js',
  'img/logo.webp', 'manifest.webmanifest', 'ikon/ikon-192.png', 'ikon/ikon-512.png', 'ikon/apple-touch-icon.png', 'ikon/favicon-32.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Yazı tipleri: önce önbellek, yoksa ağ (ve sakla)
  if (u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.open(SURUM + '-font').then(c => c.match(e.request).then(r => r || fetch(e.request).then(y => { c.put(e.request, y.clone()); return y; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  // Oyun dosyaları: önce ağ (her zaman en yeni sürüm), ağ yoksa önbellek
  e.respondWith(fetch(e.request).then(y => { if (y.ok) { const k = y.clone(); caches.open(SURUM).then(c => c.put(e.request, k)); } return y; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
