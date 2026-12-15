// 일본어·영어 카드 오프라인 준비: 페이지는 인터넷이 되면 항상 새로 받고, 끊기면 마지막에 받은 것을 보여 줘요.
const CACHE = 'cards-v1';
const SHELL = ['./', './index.html', './ex-read.json?v=20261215d', './topics.json?v=20261215d', './en/', './en/index.html', './manifest.webmanifest', './en/manifest.webmanifest', './icon-192.png', './en/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 구글 시트·폰트는 그대로 보내요
  if (url.pathname.includes('/kvg/') || /\.png$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })));
    return;
  }
  e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(hit => hit || caches.match(url.pathname.endsWith('/en/') || url.pathname.endsWith('/en/index.html') ? './en/' : './'))));
});
