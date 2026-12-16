// 오프라인 캐시. 민감 정보 없음, 같은 출처의 GET 과 글꼴·스타일 CDN 만 다룬다.
// 그 밖의 요청(POST, 다른 사이트)은 손대지 않으므로 항상 네트워크로 간다.
// 미리 받는 파일 목록이나 전략을 바꾸면 VERSION 을 올린다 (옛 캐시가 지워진다).
const VERSION = 'v1';
const CACHE = `card-news-${VERSION}`;
const SHELL = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
const CDN = /^https:\/\/(cdn\.tailwindcss\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(SHELL);
  // 자주 보는 페이지 = 최근 3일치 카드뉴스. 실패해도 설치는 계속한다.
  try {
    const res = await fetch('news/index.json', { cache: 'no-cache' });
    const list = await res.clone().json();
    await cache.put('news/index.json', res);
    await cache.addAll(list.slice(0, 3).filter(e => /^\d{4}-\d{2}-\d{2}$/.test(e.date)).map(e => `news/${e.date}.json`));
  } catch {}
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const same = url.origin === location.origin;
  if (!same && !CDN.test(req.url)) return;
  // 페이지와 카드 데이터는 매일 바뀌므로 네트워크 우선, 오프라인이면 캐시.
  if (same && (req.mode === 'navigate' || url.pathname.endsWith('.json'))) e.respondWith(networkFirst(req));
  else e.respondWith(staleWhileRevalidate(req));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) await cache.put(req, res.clone());
    return res;
  } catch {
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    if (req.mode === 'navigate') return cache.match('offline.html');
    return new Response('offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  const net = fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  }).catch(() => hit);
  return hit || net;
}
