/* 394 박람회 오프닝: one tap = full screen. cover, film (locked file: only a signed-in staff account gets the key from the server), five slides, then the test */
(function () {
  const GUIDE = [['guide_cover_wave', '부산 여성 일자리박람회'], ['opening', '오프닝 영상'], ['guide_3', '2026년 사라진 일자리'], ['guide_4', 'AI가 대신하는 전문직 업무'], ['guide_5', '직업을 고르는 질문'], ['guide_6', '박람회 개최 취지'], ['guide_7', '박람회 개최 배경']];
  const CSS = '.jfsh{position:fixed;inset:0;z-index:99990;background:#04111d;outline:0;cursor:pointer;-webkit-user-select:none;user-select:none;touch-action:manipulation;font-family:inherit}.jfsh.idle{cursor:none}.jfsh .sw{position:absolute;inset:0;display:grid;place-items:center}.jfsh img,.jfsh video{display:block;width:100%;height:100%;object-fit:contain;-webkit-user-drag:none}' +
    '.jfsh button{font:inherit;border:0;background:none;color:inherit;cursor:pointer}.jfsh .sb{position:absolute;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:6px;padding:6px;border-radius:16px;background:rgba(4,17,29,.78);color:#fff;transition:opacity .3s}.jfsh.idle .sb{opacity:0}.jfsh .sb:focus-within{opacity:1}.jfsh .sb button{min-height:44px;padding:0 15px;border-radius:11px;font-size:16px;font-weight:700;color:#fff}.jfsh .sb button:hover{background:rgba(255,255,255,.16)}.jfsh .sb button:disabled{opacity:.35}.jfsh .sn{font-size:15px;font-weight:700;color:#f3c98b;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.jfsh .se{text-align:center;color:#fff;padding:24px;cursor:default}.jfsh .se p{font-size:clamp(24px,3.4vw,46px);font-weight:800;letter-spacing:-.035em;line-height:1.35;margin:0 0 28px;word-break:keep-all}.jfsh .se button{min-height:64px;padding:0 38px;border-radius:18px;background:#f3c98b;color:#2b1608;font-size:22px;font-weight:800}' +
    '.jfsh .ld{position:relative;width:100%;height:100%}.jfsh .ld img{opacity:.22}.jfsh .ld .m{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:14px;padding:0 24px;text-align:center;color:#fff;font-size:20px;font-weight:700;line-height:1.5;word-break:keep-all}.jfsh .ld u{display:block;width:min(320px,70vw);height:6px;border-radius:6px;background:rgba(255,255,255,.22);overflow:hidden;text-decoration:none}.jfsh .ld u i{display:block;height:100%;width:0;background:#f3c98b}.jfsh .ld .b{display:flex;gap:10px}.jfsh .ld .b button{min-height:48px;padding:0 22px;border-radius:14px;background:rgba(255,255,255,.16);color:#fff;font-size:16px;font-weight:700}.jfsh .ld .b button:first-child{background:#f3c98b;color:#2b1608}' +
    '@media(max-width:600px){.jfsh .sb{left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));justify-content:space-between}.jfsh .sb button{padding:0 10px}}';
  let opt = null, i = 0, box = null, tm = 0, fs = false;
  /* ── film: download, unlock, keep for this visit */
  let url = '', job = null, pct = 0, err = '';
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function fetchFilm() {
    const r = await fetch(BASE + 'film1.bin?v=1'); if (!r.ok) throw new Error('film ' + r.status);
    const n = +r.headers.get('content-length') || 14680833;
    if (!r.body || !r.body.getReader) return new Uint8Array(await r.arrayBuffer());
    const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const x = await rd.read(); if (x.done) break; parts.push(x.value); got += x.value.length; pct = Math.min(99, Math.round(got / n * 100)); bar(); }
    const all = new Uint8Array(got); let o = 0; parts.forEach(p => { all.set(p, o); o += p.length; }); return all;
  }
  function film() {
    if (url || job) return job || Promise.resolve(url);
    err = ''; pct = 0;
    job = Promise.all([opt.key(), fetchFilm()]).then(async x => {
      const k = x[0]; if (!k || !k.ok || !k.k) { const e = new Error('key'); e.say = k && k.auth === false ? '박람회 첫 화면에서 유니스페이스 비밀번호를 입력하시면 영상이 열립니다' : k && /서버 업데이트/.test(k.msg || '') ? '서버 업데이트(27y) 후에 영상이 열립니다' : ''; throw e; }
      const key = await crypto.subtle.importKey('raw', b64(k.k), 'AES-GCM', false, ['decrypt']);
      const out = await crypto.subtle.decrypt({name:'AES-GCM', iv:x[1].subarray(0, 12)}, key, x[1].subarray(12));
      url = URL.createObjectURL(new Blob([out], {type:'video/mp4'})); return url;
    }).catch(e => { err = e.say || '영상을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요'; return ''; }).then(u => { job = null; if (box && i < GUIDE.length && GUIDE[i][0] === 'opening') draw(); return u; });
    return job;
  }
  function bar() { const b = box && box.querySelector('.ld u i'); if (b) b.style.width = pct + '%'; }
  const BASE = (document.currentScript && document.currentScript.src || 'jobfair/ai/show.js').replace(/show\.js.*$/, '');
  const img = n => BASE + 'img/' + n + '.jpg?v=' + (opt.v || '');
  /* ── screen */
  const awake = () => { if (!box) return; box.classList.remove('idle'); clearTimeout(tm); tm = setTimeout(() => box && box.classList.add('idle'), 2600); };
  function draw() {
    const g = GUIDE[i], s = box.querySelector('.sw'), last = i === GUIDE.length;
    if (last) s.innerHTML = '<div class="se"><p>이어서 직무적성검사를 진행합니다</p><button type="button" data-sw="test">적성검사 시작</button></div>';
    else if (g[0] === 'opening' && url) {
      s.innerHTML = '<video playsinline webkit-playsinline poster="' + img('opening') + '" aria-label="오프닝 영상"></video>';
      const v = s.firstChild; v.addEventListener('ended', () => { if (box && box.contains(v)) go(1); }); v.src = url;
      const q = v.play(); if (q) q.catch(() => { v.controls = true; });
    } else if (g[0] === 'opening') {
      s.innerHTML = '<div class="ld"><img alt="" src="' + img('opening') + '"><div class="m">' + (err ? '<span>' + err + '</span><div class="b"><button type="button" data-sw="retry">다시 시도</button><button type="button" data-sw="next">영상 건너뛰기</button></div>' : '<span>영상을 준비하고 있습니다</span><u><i style="width:' + pct + '%"></i></u>') + '</div></div>';
      if (!err) film();
    } else s.innerHTML = '<img alt="' + g[1] + '" src="' + img(g[0]) + '">';
    box.querySelector('.sn').textContent = last ? '' : (i + 1) + ' / ' + GUIDE.length;
    box.querySelector('.sb [data-sw=prev]').disabled = !i; box.querySelector('.sb [data-sw=next]').disabled = last;
    const n = GUIDE[i + 1]; if (n) new Image().src = img(n[0]);
  }
  function go(n) { if (!box) return; const k = i + n; if (k < 0 || k > GUIDE.length) return; i = k; draw(); }
  function close() { if (!box) return; const b = box; box = null; clearTimeout(tm); b.remove(); document.documentElement.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  function open(o) {
    if (box) return; opt = o; i = 0; fs = false; err = '';
    if (!document.getElementById('jfshCss')) { const c = document.createElement('style'); c.id = 'jfshCss'; c.textContent = CSS; document.head.append(c); }
    box = document.createElement('div'); box.className = 'jfsh'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '박람회 오프닝'); box.tabIndex = -1;
    box.innerHTML = '<div class="sw"></div><div class="sb"><button type="button" data-sw="prev">이전</button><span class="sn"></span><button type="button" data-sw="next">다음</button><button type="button" data-sw="close">닫기</button></div>';
    document.body.append(box); document.documentElement.style.overflow = 'hidden'; box.focus();
    if (box.requestFullscreen) box.requestFullscreen().then(() => { fs = true; }).catch(() => {});
    box.addEventListener('pointermove', awake); box.addEventListener('touchmove', e => e.preventDefault(), {passive:false});
    box.addEventListener('click', e => {
      e.stopPropagation(); awake(); const b = e.target.closest('[data-sw]');
      if (b) { const k = b.dataset.sw; if (k === 'close') close(); else if (k === 'test') { close(); opt.onEnd(); } else if (k === 'retry') { err = ''; draw(); } else go(k === 'next' ? 1 : -1); return; }
      if (e.target.closest('video') && e.target.controls) return;
      if (i < GUIDE.length && !e.target.closest('.m')) go(1);
    });
    draw(); awake(); film();
  }
  document.addEventListener('fullscreenchange', () => { if (box && fs && !document.fullscreenElement) close(); });
  window.addEventListener('keydown', e => {   /* window first: the app closes its own windows on Esc */
    if (!box) return; const k = e.key, btn = e.target.closest && e.target.closest('button');
    if (k === 'Escape') { close(); } else if (/^(ArrowRight|PageDown|ArrowDown)$/.test(k) || (/^( |Enter)$/.test(k) && !btn)) { e.preventDefault(); if (!e.repeat) go(1); }
    else if (/^(ArrowLeft|PageUp|ArrowUp)$/.test(k)) { e.preventDefault(); if (!e.repeat) go(-1); }
    e.stopImmediatePropagation();
  }, true);
  window.JFSHOW = {open, close, isOpen:() => !!box};
})();
