/* the page a visitor opens from the message: every line can be retyped, then saved as Word or PDF.
   the content comes from the link (after #) and what is retyped stays on this phone only */
(function () {
  const $ = id => document.getElementById(id), KEY = 'jfmy';
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const I = n => '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
  const S = {md:'resume', mk:{}}; let P = null, D = null, hash = '';
  const me = () => P, who = me, pull = () => ({d:D, name:P.name}), cur = () => Object.assign(D, {out:S.md});
  function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('on'), 3200); }
  const MK = makerInit({S, me, E, I, toast}), G = MK.get;
  const DOC = {resume:'이력서', intro:'자기소개서', qa:'면접 예상 질문지'}, FILE = {resume:'이력서', intro:'자기소개서', qa:'면접예상질문지'};
  const UA = navigator.userAgent, talk = /KAKAOTALK/i.test(UA);
  const area = (k, t, v, n, tip) => '<label class="mf">' + t + (tip ? '<small>' + tip + '</small>' : '') + '<textarea class="inp" data-ed="' + k + '" rows="' + n + '" maxlength="600">' + E(v) + '</textarea></label>';
  const line = (k, t, v, ph, type) => '<label class="mf">' + t + '<input class="inp" data-ed="' + k + '" type="' + (type || 'text') + '" maxlength="80" placeholder="' + (ph || '') + '" value="' + E(v) + '"></label>';
  const rows = v => Math.min(6, Math.max(2, v.split('\n').reduce((t, x) => t + Math.ceil((x.length || 1) / 24), 0)));
  const auto = (k, t, v, tip) => area(k, t, v, rows(v), tip);
  const grp = (t, h) => '<fieldset class="mg"><legend>' + t + '</legend>' + h + '</fieldset>';
  function form() {
    const d = cur(), ct = d.ct, home = MJOB[d.job].k === 'home', EACH = '한 줄에 하나씩', KW = '한 줄에 하나씩, 「강점: 설명」';
    if (S.md === 'qa') return grp('답변', G.qa(d).map((x, i) => auto('qa' + i, (i + 1) + '. ' + E(x[0]), x[1])).join(''));
    if (S.md === 'intro') {
      const lk = '<div class="mlook" role="group" aria-label="양식">' + MK.LN.map((n, i) => '<button type="button" data-mine="look:' + i + '" aria-pressed="' + (d.look === i) + '">' + n + '</button>').join('') + '<label class="mph">' + I('camera') + (MK.hasPhoto('me') ? '사진 변경' : '사진 등록') + '<input id="mphoto" type="file" accept="image/*"></label></div>' + (MK.hasPhoto('me') ? '<button type="button" class="mdel" data-mine="nophoto">사진 빼기</button>' : '');
      return lk + grp('소개', line('name', '이름', who().name) + auto('big', '대표 문구', G.big(d)) + (d.look === 2 ? auto('head', '기사 제목', G.head(d)) + auto('report', '기사 본문', G.report(d, who())) : d.look === 0 ? auto('story', '소개 문장', G.story(d)) : auto('ask', '권장 업무', G.ask(d)))) +
       grp('강점과 경험', auto('kw', '강점', G.kw(d), KW) + auto('note', '대표 경험', G.note(d)) + (d.look < 2 ? auto('did', '주요 업무', G.did(d), EACH) : '') + (d.look === 1 ? auto('rest', '공백 기간 활동', G.rest(d), EACH) : '') + auto('cert', '자격 및 보유 능력', G.cert(d), EACH) + line('time', '근무 가능 시간', G.time(d)));
    }
    return grp('기본 정보', line('name', '이름', who().name) + line('tel', '연락처', ct.tel || '', '010-0000-0000', 'tel') + line('mail', '이메일', ct.mail || '', 'name@example.com', 'email') + line('field', '지원 분야', G.field(d)) + auto('big', '대표 문구', G.big(d))) +
     grp('경력', line('work', '직무', G.work(d)) + (home ? '' : line('co', '회사 이름', ct.co || '', '예: 부산무역') + line('term', '일한 기간', ct.term || '', '예: 2010년 3월 ~ 2020년 2월')) + line('y', '총 경력', G.y(d)) + auto('did', '주요 업무', G.did(d), EACH) + auto('note', '대표 경험', G.note(d))) +
     d.ed.more.map((m, i) => grp('추가 경력 ' + (i + 1), line('m' + i + '.work', '직무', m.work || '', '예: 매장 판매') + line('m' + i + '.co', '회사 이름', m.co || '') + line('m' + i + '.term', '일한 기간', m.term || '') + area('m' + i + '.did', '주요 업무', m.did || '', 2, EACH) + '<button type="button" class="mdel" data-mine="del:' + i + '">이 경력 삭제</button>')).join('') +
     (d.ed.more.length < 3 ? '<button type="button" class="btn gh madd" data-mine="add">경력 추가</button>' : '') +
     grp('강점과 조건', auto('kw', '강점', G.kw(d), KW) + auto('rest', '공백 기간 활동', G.rest(d), EACH) + auto('cert', '자격 및 보유 능력', G.cert(d), EACH) + line('time', '근무 가능 시간', G.time(d)));
  }
  /* ---------- Word ---------- */
  function blocks() {
    const p = who(), d = cur(), ct = d.ct, L = v => MK.lines(v), li = v => L(v).map(x => ['li', x]), B = [], h = (t, l) => { if (l.length) B.push(['h', t], ...l); }, one = v => v.trim() ? [['p', v]] : [];
    if (S.md === 'qa') { B.push(['title', p.name + ' 면접 예상 질문지'], ['sub', '예상 질문 5개와 답변']); G.qa(d).forEach((x, i) => { B.push(['b', (i + 1) + '. ' + x[0]], ['p', x[1]]); if (x[2]) B.push(['s', x[2]]); }); return B; }
    if (S.md === 'intro') {
      B.push(['title', p.name], ['sub', G.big(d)]);
      if (d.look === 2) { h(G.head(d), L(G.report(d, p)).map(x => ['p', x])); } else if (d.look === 0) h('소개', L(G.story(d)).map(x => ['p', x]));
      h('강점', li(G.kw(d))); h('대표 경험', one(G.note(d)));
      if (d.look < 2) h('주요 업무', li(G.did(d))); if (d.look === 1) { h('공백 기간 활동', li(G.rest(d))); h('권장 업무', one(G.ask(d))); }
      h('직장에서의 약속', d.vow.map(i => ['li', MVOW[i]]));
      B.push(['h', '지원 정보'], ['table', [['지원 분야', G.field(d)], ['근무 가능 시간', G.time(d)]].concat(L(G.cert(d)).length ? [['자격 및 보유 능력', L(G.cert(d)).join(', ')]] : [])]); return B;
    }
    B.push(['title', p.name], ['sub', G.big(d)], ['table', [['연락처', ct.tel || ''], ['이메일', ct.mail || ''], ['지원 분야', G.field(d)], ['근무 가능 시간', G.time(d)]].concat(L(G.cert(d)).length ? [['자격 및 보유 능력', L(G.cert(d)).join(', ')]] : [])], ['h', '경력'],
     ['table', [['직무', G.work(d) + ' (' + G.y(d) + ')']].concat(MJOB[d.job].k === 'home' ? [] : [['회사 이름', ct.co || ''], ['일한 기간', ct.term || '']])], ...li(G.did(d)));
    if (G.note(d)) B.push(['p', '「' + G.note(d) + '」']);
    MK.more(d).forEach(m => B.push(['table', [['직무', m.work || ''], ['회사 이름', m.co || ''], ['일한 기간', m.term || '']]], ...li(m.did || '')));
    h('공백 기간 활동', li(G.rest(d))); h('강점', li(G.kw(d))); return B;
  }
  /* ---------- keep on this phone ---------- */
  let tm = 0;
  function keep() { clearTimeout(tm); tm = setTimeout(flush, 350); }
  function flush() { clearTimeout(tm); tm = 0; const o = {h:hash, name:P.name, d:D, photo:S.photo || ''}; try { localStorage.setItem(KEY, JSON.stringify(o)); $('kept').textContent = '이 휴대폰에 저장되었습니다'; } catch (e) { try { o.photo = ''; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e2) { $('kept').textContent = ''; } } }
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.h === hash && o.d ? o : null; } catch (e) { return null; } }
  const phone = () => '<div class="mout" role="group" aria-label="서류 종류">' + Object.keys(DOC).map(k => '<button type="button" data-mine="doc:' + k + '" aria-pressed="' + (S.md === k) + '">' + DOC[k] + '</button>').join('') + '</div>' + form();
  function draw() {
    $('nm').textContent = P.name + '님의 취업서류';
    $('view').innerHTML = '<div class="mine"><div class="mp"><div class="mp-in" id="mpi">' + phone() + '</div></div><div class="mv"><h3 class="ml">완성된 서류<small id="mdn">' + DOC[S.md] + '</small></h3><div class="mbox" id="mvb"><div class="mz">' + MK.sheetOf(who(), cur()) + '</div></div><button type="button" class="mreset" data-mine="reset">처음 받은 내용으로 되돌리기</button></div></div>';
    MK.fit(); $('bar').hidden = false;
  }
  const sheet = () => { document.querySelector('#mvb .mz').innerHTML = MK.sheetOf(who(), cur()); MK.fit(); };
  const redo = () => { $('mpi').innerHTML = phone(); $('mdn').textContent = DOC[S.md]; sheet(); };
  function input(t) {
    const k = t.dataset.ed, m = /^m(\d)\.(\w+)$/.exec(k);
    if (k === 'name') { P.name = t.value.trim().slice(0, 20); $('nm').textContent = (P.name || '참가자') + '님의 취업서류'; } else if (k === 'tel') D.ct.tel = MK.tel(t); else if (MK.CT[k]) D.ct[k] = t.value.trim(); else if (m) D.ed.more[+m[1]][m[2]] = t.value; else D.ed[k] = t.value;
    sheet(); keep();
  }
  /* KakaoTalk's own browser cannot save or print: hand the page, with the edits, to the phone's browser */
  async function outside() {
    const u = location.href.split('#')[0] + '#' + await JFLINK.enc(JFLINK.pack({name:P.name, ft:P.ft, str:P.str}, D));
    toast('휴대폰 인터넷 화면에서 다시 열립니다. 그 화면에서 저장해 주세요'); setTimeout(() => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(u); }, 500);
  }
  function word() {
    if (talk) return outside();
    const f = (P.name || '참가자').replace(/[\\/:*?"<>|]/g, '') + '_' + FILE[S.md] + '.docx', b = docxBlob(blocks()), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = f; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Word 파일을 저장했습니다');
  }
  function pdf() { if (talk) return outside(); MK.print([MK.sheetOf(who(), cur())], (P.name || '참가자') + '_' + FILE[S.md]); }
  function click(v) {
    const i = v.indexOf(':'), f = i < 0 ? v : v.slice(0, i), x = i < 0 ? '' : v.slice(i + 1);
    if (f === 'word') return word(); if (f === 'pdf') return pdf(); if (f === 'out') return outside();
    if (f === 'doc') { S.md = x; redo(); $('view').scrollIntoView(); }
    else if (f === 'look') { D.look = +x; redo(); keep(); }
    else if (f === 'nophoto') { S.photo = ''; MK.setPhoto('me', ''); redo(); keep(); }
    else if (f === 'add') { D.ed.more.push({}); redo(); const e = document.querySelector('[data-ed="m' + (D.ed.more.length - 1) + '.work"]'); e.focus(); e.scrollIntoView({block:'center'}); keep(); }
    else if (f === 'del') { D.ed.more.splice(+x, 1); redo(); keep(); }
    else if (f === 'reset') { if (!S.rst) { S.rst = setTimeout(() => { S.rst = 0; const b = document.querySelector('.mreset'); if (b) b.textContent = '처음 받은 내용으로 되돌리기'; }, 3000); document.querySelector('.mreset').textContent = '한 번 더 누르면 고친 내용이 지워집니다'; return; } clearTimeout(S.rst); S.rst = 0; try { localStorage.removeItem(KEY); } catch (e) {} S.photo = ''; MK.setPhoto('me', ''); start(true); }
  }
  document.addEventListener('click', e => { const sl = e.target.closest('[data-slot]'); if (sl) { const f = document.querySelector('[data-ed="' + sl.dataset.slot + '"]'); if (f) { f.focus(); f.scrollIntoView({block:'center'}); } return; } const b = e.target.closest('button[data-mine]'); if (b) click(b.dataset.mine); });
  document.addEventListener('input', e => { if (e.target.dataset.ed) input(e.target); });
  document.addEventListener('change', e => { if (e.target.id === 'mphoto' && e.target.files[0]) MK.photo(e.target.files[0], u => { S.photo = u; redo(); keep(); }); });
  addEventListener('pagehide', () => { if (tm) flush(); });
  async function start(fresh) {
    hash = location.hash.slice(1);
    try {
      const o = JFLINK.unpack(await JFLINK.dec(hash)), k = fresh ? null : load();
      P = o.p; D = o.d; S.photo = '';
      if (k) { P.name = k.name; D = k.d; if (k.photo) { S.photo = k.photo; MK.setPhoto('me', k.photo); } $('kept').textContent = '이전에 수정하신 내용을 불러왔습니다'; }
      $('talk').hidden = !talk; draw();
    } catch (e) { $('nm').textContent = '취업서류'; $('bar').hidden = true; $('view').innerHTML = '<div class="card" style="margin-top:22px"><h2>링크를 열 수 없습니다</h2><p class="lead">링크가 중간에 잘렸을 수 있습니다. 받으신 메시지의 버튼을 다시 눌러 주시거나, 여성취업센터에 다시 보내 달라고 말씀해 주세요.</p></div>'; }
  }
  addEventListener('hashchange', () => start());
  start();
})();
