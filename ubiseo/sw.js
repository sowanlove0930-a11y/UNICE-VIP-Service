// U비서 알림: 받은 소식을 보여 주고, 누르면 그 화면을 엽니다
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
function mine() { return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) { return L.filter(function (c) { return new URL(c.url).pathname.indexOf('/ubiseo/') === 0; }); }); }
self.addEventListener('push', function (e) {
  var m = {}; try { m = e.data.json(); } catch (x) { }
  var d = m.data || {};
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'U비서', { body: d.body || '새 소식이 있습니다', icon: './icon-192.png?v=bb8928ff0d7f', badge: './badge.png?v=b34a59b7950a', tag: d.tag || 'ubiseo', renotify: true, data: { url: d.url || './?open=home' } }),
    mine().then(function (L) { L.forEach(function (c) { c.postMessage({ got: 1 }); }); })
  ]));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var u = (e.notification.data && e.notification.data.url) || './?open=home';
  e.waitUntil(mine().then(function (L) { if (L.length) { L[0].postMessage({ ub: u }); return L[0].focus(); } return self.clients.openWindow(u); }));
});


// A connection failure at app entry shows a retry page. Never cache an invitation, identity or claim.
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET'||r.mode!=='navigate')return;
  var u=new URL(r.url),scope=new URL(self.registration.scope);
  if(u.origin!==scope.origin||(u.pathname!==scope.pathname&&u.pathname!==scope.pathname+'index.html'))return;
  e.respondWith(fetch(r).catch(function(){
    var page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>U비서</title>'+
      '<style>body{margin:0;height:100vh;display:grid;place-content:center;font:17px/1.65 system-ui,sans-serif;text-align:center;color:#12314c}h1{font-size:23px}main{padding:22px}p{color:#526578}button{display:block;width:100%;border:0;font:inherit;padding:13px 16px;border-radius:16px;background:#ac4936;color:white;font-weight:700;text-decoration:none}</style></head>'+
      '<body><main><b>U비서</b><h1>인터넷 연결을 확인해 주세요</h1><p>연결되면 다시 열어 주세요.</p><button type="button" id="retry">다시 열기</button><script>document.getElementById("retry").onclick=function(){location.reload()}</script></main></body></html>';
    return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',"Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-TtEh05qvf1WOcUJwc7Jf5N4fb3K6ZKoMSC47E95/Afw='; base-uri 'none'; form-action 'none'"}})
  }));
});
