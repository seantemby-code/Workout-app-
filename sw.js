/* Offline cache — bump VERSION when you change files */
const VERSION = 'hifi-v14';
const META = 'hifi-meta'; // reminder schedule mirrored by the page
const ASSETS = ['./', 'index.html', 'css/styles.css', 'js/utils.js', 'js/data.js', 'js/art.js', 'js/store.js', 'js/ui.js', 'js/game.js', 'js/app.js', 'js/train.js', 'js/player.js', 'js/home.js', 'js/wellness.js', 'js/week.js', 'js/wayhome.js', 'js/purpose.js', 'js/reminders.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== META).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) { // fonts: cache as we go
    e.respondWith(caches.open(VERSION).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }).catch(() => hit))));
    return;
  }
  // cached copy first so the app opens instantly on a weak signal; refresh the cache in the background
  // (a new version shows the next time the app is opened)
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: url.pathname.endsWith('/') || url.pathname.endsWith('index.html') });
    const fresh = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(fresh.catch(() => { })); return hit; }
    return fresh.catch(() => c.match('index.html'));
  }));
});

/* ---------- Reminders ---------- */
const z = n => String(n).padStart(2, '0');
async function checkReminders() {
  const cache = await caches.open(META);
  const res = await cache.match('./__reminders.json');
  if (!res) return;
  const d = await res.json();
  if (!d.on) return;
  // if the app is visible it handles reminders itself
  const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
  if (wins.some(w => w.visibilityState === 'visible')) return;
  const now = new Date(), today = `${now.getFullYear()}-${z(now.getMonth() + 1)}-${z(now.getDate())}`;
  const mins = now.getHours() * 60 + now.getMinutes();
  d.swFired = d.swFired || {};
  let changed = false;
  for (const x of d.list) {
    if (!x.on || !x.days.includes(now.getDay())) continue;
    const [h, m] = x.time.split(':').map(Number), t = h * 60 + m;
    if (mins < t || mins > t + (x.window || d.window || 180)) continue;
    if ((d.fired || {})[x.id] === today || d.swFired[x.id] === today) continue;
    d.swFired[x.id] = today; changed = true;
    const fresh = d.today === today;
    if (fresh && x.doneToday) continue; // smart skip
    const opts = { body: fresh ? x.body : x.generic, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'hifi-' + x.id, data: { url: x.url, action: x.action } };
    await self.registration.showNotification(x.title, opts);
  }
  if (changed) await cache.put('./__reminders.json', new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } }));
}
self.addEventListener('periodicsync', e => { if (e.tag === 'hifi-reminders') e.waitUntil(checkReminders()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.url) || '#/home';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws[0];
    if (w) { w.postMessage({ type: 'hifi-open', hash }); return w.focus(); }
    return clients.openWindow(new URL('./' + hash, self.registration.scope).href);
  }));
});
