// U비서 알림: 받은 소식을 보여 주고, 누르면 그 화면을 엽니다
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
function mine() { return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) { return L.filter(function (c) { return new URL(c.url).pathname.indexOf('/ubiseo/') === 0; }); }); }
self.addEventListener('push', function (e) {
  var m = {}; try { m = e.data.json(); } catch (x) { }
  var d = m.data || {};
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'U비서', { body: d.body || '새 소식이 있습니다', icon: './icon-192.png', badge: './badge.png', tag: d.tag || 'ubiseo', renotify: true, data: { url: d.url || './?open=home' } }),
    mine().then(function (L) { L.forEach(function (c) { c.postMessage({ got: 1 }); }); })
  ]));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var u = (e.notification.data && e.notification.data.url) || './?open=home';
  e.waitUntil(mine().then(function (L) { if (L.length) { L[0].postMessage({ ub: u }); return L[0].focus(); } return self.clients.openWindow(u); }));
});
