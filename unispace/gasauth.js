// UNISPACE login check, client side (app 400 + GAS 27z).
// Every request to the UNISPACE server carries who is asking (_me) and the key that login gave this device (_tk).
// An older server ignores both. When the server says the key is missing or old, the password is asked for once.
// Loaded first in the head of the staff pages, so it is the innermost window.fetch.
(function () {
  if (window.__gasAuth || typeof window.fetch !== 'function') return;
  window.__gasAuth = 1;
  var ID = 'AKfycbx3dE8zn0pkrjsklnrWP-dLUJQ_PyLfVPGd49YsX28U-Wc6ifM4TxdNBgB14b9bOyvL';
  var BASE = 'https://script.google.com/macros/s/' + ID + '/exec';
  var raw = window.fetch.bind(window), asking = null, started = Date.now(), held = 0, sending = 0;
  var WRITE = /[?&]action=(save|set|add|delete|remove|update|checkin|admin|make|notify|mark|dedupe|att|job|mw|rates|reset)/i;
  var BACK = /^(get|job(Applies|List|Get|Stats|RcAck)|mw(List|Get|Stats|Touch)|cp(Init|List|Scripts|Audio)|goji(List|Load)|rcSub(List|Mine))/;   // the page asks these by itself

  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function user() { var u = null; try { u = JSON.parse(get('unispace_user') || 'null'); } catch (e) {} return u && u.id ? u : null; }
  function uid() { var u = user(); return u ? String(u.id).trim().toLowerCase() : ''; }
  function key(id) { return id ? get('unispace_gojitok_' + id) : ''; }
  function mine(url) { return String(url).indexOf('/macros/s/' + ID + '/') >= 0; }
  function sign(url) {
    url = String(url);
    if (!mine(url) || /[?&]_tk=/.test(url) || /[?&]action=(login|changePw)(&|$)/.test(url)) return url;
    var id = uid(), k = key(id);
    if (!k) return url;
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + '_me=' + encodeURIComponent(id) + '&_tk=' + encodeURIComponent(k);
  }

  window.fetch = function (input, init) {
    if (typeof input !== 'string' || !mine(input)) return raw(input, init);
    var write = (init && String(init.method || '').toUpperCase() === 'POST') || WRITE.test(input);
    var p = raw(sign(input), init);
    return write && user() ? p.then(function (r) { return hold(input, init, r); }) : p;
  };
  function later() { var t = 0; try { t = +sessionStorage.getItem('unispace_sec_later') || 0; } catch (e) {} return Date.now() - t < 3600000; }
  function act(url, init) {
    var m = /[?&]action=(\w+)/.exec(url); if (m) return m[1];
    m = /"action":"(\w+)"/.exec(String((init && init.body) || '').slice(0, 200)); return m ? m[1] : '';
  }
  // a refused save waits for the password and is sent again, so nothing a person typed is lost
  function hold(url, init, res) {
    var c; try { c = res.clone(); } catch (e) { return res; }
    return c.text().then(function (t) {
      if (t.length > 900 || t.indexOf('"needLogin":true') < 0) return res;
      if (later() && BACK.test(act(url, init))) return res;   // 나중에 was pressed: only a save asks again
      held++;
      return ask().then(function (ok) {
        held--;
        if (!ok || (init && init.signal && init.signal.aborted)) return res;   // the page gave up on this one
        var o = {}, k; for (k in (init || {})) if (k !== 'signal') o[k] = init[k];
        sending++;
        return raw(sign(url), o).then(function (r) { sending--; return r; }, function (e) { sending--; throw e; });
      });
    }, function () { return res; });
  }

  function login(id, pw) {
    return raw(BASE, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'login', fp: id, pw: pw }) }).then(function (r) { return r.json(); });
  }
  function keep(res) {
    var id = String((res && res.id) || uid()).trim().toLowerCase();
    if (!id || !res) return false;
    if (res.mySchedTok) put('unispace_myschedtok_' + id, res.mySchedTok);
    if (res.gojiTok) { put('unispace_gojitok_' + id, res.gojiTok); return true; }
    return false;
  }
  function el(tag, css, text) { var e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; }
  // one window at a time; true = the key is here now
  function ask() {
    try { if (window.top !== window && window.top.__gasAsk) return window.top.__gasAsk(); } catch (e) {}
    if (asking) return asking;
    asking = new Promise(function (done) {
      var F = 'font-family:inherit;box-sizing:border-box;', id = uid(), u = user() || {}, early = Date.now() - started < 15000;
      if (!id || !document.body) { asking = null; done(false); return; }
      var ov = el('div', F + 'position:fixed;inset:0;z-index:2147483000;background:rgba(15,20,40,.55);display:flex;align-items:center;justify-content:center;padding:20px;overscroll-behavior:contain;touch-action:none');
      ov.id = 'gasAuthOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '비밀번호 확인');
      var bx = el('form', F + 'width:100%;max-width:340px;margin:0;background:#fff;color:#1a2744;border-radius:20px;padding:26px 22px 14px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.3)');
      bx.appendChild(el('div', F + 'font-size:19px;font-weight:800;letter-spacing:-.02em;line-height:1.4', '비밀번호를 한 번만 확인할게요'));
      bx.appendChild(el('div', F + 'font-size:14px;line-height:1.55;color:#56617a;margin:8px 0 16px;word-break:keep-all', '고객 정보를 지키기 위한 확인입니다.'));
      var un = el('input', 'display:none'); un.type = 'text'; un.name = 'username'; un.autocomplete = 'username'; un.value = id; bx.appendChild(un);
      var pw = el('input', F + 'display:block;width:100%;height:50px;border:1.5px solid #cfd6e4;border-radius:13px;padding:0 15px;font-size:17px;color:#1a2744;background:#fff;outline:none;-webkit-appearance:none;touch-action:auto');
      pw.type = 'password'; pw.name = 'password'; pw.autocomplete = 'current-password'; pw.placeholder = (u.name ? u.name + '님 ' : '') + '비밀번호'; bx.appendChild(pw);
      var er = el('div', F + 'min-height:20px;font-size:13px;line-height:20px;color:#c0392b;margin:6px 0 4px'); er.setAttribute('role', 'alert'); bx.appendChild(er);
      var ok = el('button', F + 'display:block;width:100%;height:50px;border:0;border-radius:13px;background:#1a2744;color:#fff;font-size:16px;font-weight:700;cursor:pointer;touch-action:manipulation', '확인'); ok.type = 'submit'; bx.appendChild(ok);
      var no = el('button', F + 'display:block;width:100%;height:44px;margin-top:4px;border:0;background:none;color:#7a859b;font-size:14px;cursor:pointer;touch-action:manipulation', '나중에'); no.type = 'button'; bx.appendChild(no);
      ov.appendChild(bx); document.body.appendChild(ov);
      setTimeout(function () { try { pw.focus(); } catch (e) {} }, 60);
      function close(v) { if (ov.parentNode) ov.parentNode.removeChild(ov); asking = null; done(v); }
      no.onclick = function () { try { sessionStorage.setItem('unispace_sec_later', String(Date.now())); } catch (e) {} close(false); };
      bx.onsubmit = function (ev) {
        ev.preventDefault(); if (ok.disabled) return false;
        if (!pw.value) { er.textContent = '비밀번호를 입력해 주세요'; return false; }
        ok.disabled = true; ok.textContent = '확인 중'; er.textContent = '';
        login(id, pw.value.trim()).then(function (res) {
          ok.disabled = false; ok.textContent = '확인';
          if (!res || !res.ok) { er.textContent = (res && res.msg) || '비밀번호를 확인해 주세요'; pw.value = ''; pw.focus(); return; }
          if (!keep(res)) { er.textContent = '잠시 뒤 다시 눌러 주세요'; return; }
          close(true);
          // asked right after opening: load the lists again once the waiting requests are through
          if (early) (function again(n) { setTimeout(function () { if (sending > 0 && n < 40) again(n + 1); else location.reload(); }, 200); })(0);
        }, function () { ok.disabled = false; ok.textContent = '확인'; er.textContent = '연결이 불안합니다. 다시 눌러 주세요'; });
        return false;
      };
    });
    return asking;
  }
  window.__gasAsk = ask;

  // is this device's key still good? asked at most every 6 hours, every hour on a server without the check
  function check() {
    var id = uid(), k = key(id), now = Date.now(), m = get('unispace_sec_ok').split('|');
    if (!id || asking) return;
    try { if (window.top !== window) return; } catch (e) { return; }
    if (m[0] === id + ':' + k.slice(0, 10) && now - (+m[1] || 0) < (m[2] === '1' ? 21600000 : 3600000) && now >= (+m[1] || 0)) return;
    if (later()) return;
    raw(sign(BASE + '?action=secPing&_=' + now), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || uid() !== id || key(id) !== k) return;
      if (!res.sec || res.auth) { put('unispace_sec_ok', id + ':' + k.slice(0, 10) + '|' + now + '|' + (res.sec ? '1' : '0')); return; }
      ask();
    }).catch(function () {});
  }
  window.__gasSign = sign;    // for requests that do not go through fetch (script tags, the service worker's check-in)
  window.__gasKeep = keep;    // a changed password brings a new key
  window.addEventListener('load', function () { setTimeout(check, 1500); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(check, 800); });
})();
