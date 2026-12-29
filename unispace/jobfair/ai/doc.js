/* AI outlook + document maker, opened over the job fair tab (iframe). the tab hands over one visitor and keeps the draft while it is open; nothing is saved on a server */
(function () {
  const $ = id => document.getElementById(id);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const I = n => '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
  const TO = location.origin && location.origin !== 'null' ? location.origin : '*', send = m => { if (parent !== window) parent.postMessage(m, TO); };
  const S = {tab:'ai', mk:{}, cur:null}; let P = null, waits = {}, seq = 0;
  const me = () => P;
  function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('on'), 2800); }
  const bar = f => '<span class="bar ' + LV[f.lv].c + '"><i style="width:' + f.s + '%"></i></span>';
  function calc(p) {
    const areas = AREAS.map((r, i) => ({k:r[0], n:r[1], jobs:r[4], i, s:r[3].reduce((t, q) => t + p.ans[q - 1], 0)})).sort((x, y) => (y.s - x.s) || ((x.k === 'fin') - (y.k === 'fin')) || (x.i - y.i));
    const jobs = p.want.map(f => ({f, from:'희망'}));
    areas.slice(0, 3).forEach((a, i) => { const f = a.jobs.find(x => !jobs.some(o => o.f === x)); if (f != null && jobs.length < p.want.length + 2) jobs.push({f, from:'적성 ' + (i + 1) + '위'}); });
    return {top:areas.slice(0, 3), st:MK.strong(p).slice(0, 2).map(i => STR[i][0]), jobs};
  }
  function detail(f) {
    const lane = (c, ic, t, l) => '<div class="lane ' + c + '"><b>' + I(ic) + t + '</b><ul>' + l.map(x => '<li><span>' + E(x[0]) + '</span></li>').join('') + '</ul></div>', o = f.out;
    return '<h2>' + E(f.t) + ' <span class="lab ' + LV[f.lv].c + '">' + LV[f.lv].a + '</span></h2><p class="lead">전문가들은 10년 안에 이 일의 <b>' + f.s + '%</b>까지 AI와 로봇이 대신할 수 있다고 전망했습니다. ' + LV[f.lv].b + '.</p><div class="split">' +
     (f.now.length ? lane('hot', 'laptop', '현재 AI로 가능한 업무', f.now) : '') + (f.mix.length ? lane('mid', 'handshake', 'AI와 함께하는 업무', f.mix) : '') +
     (f.human.length || f.trust ? lane('cool', 'hand-heart', '사람이 맡는 업무', f.trust ? [['고객과 믿음을 쌓고 곁을 지키기 (보험연구원)']] : f.human) : '') + '</div>' +
     (o ? '<div class="out">' + I(o[0] === 'up' ? 'trending-up' : o[0] === 'down' ? 'chevron-down' : 'badge-check') + '<div><b>' + E(o[1]) + '</b><small>' + E(o[2]) + ' 기준, 2025~2035년</small></div></div>' : '') +
     '<div class="tip"><b>준비 방향</b>' + E(f.tip) + '</div><p class="note">' + (f.robot ? '키오스크와 로봇을 포함한 수치로, 현재 AI의 업무 범위보다 큽니다. ' : '') + '10년 전망 수치는 「' + E(f.src) + '」 기준입니다.</p>';
  }
  function heads(p, r) {
    const own = p.want.length > 0, w = (own ? p.want : r.jobs.map(j => j.f)).map(m => FIELDS[m]).sort((a, b) => b.y - a.y)[0], c = r.jobs.map(j => FIELDS[j.f]).sort((a, b) => a.y - b.y)[0], n = E(p.name) + '님의 ' + (own ? '희망' : '추천') + ' 직무는<br>';
    if (w.lv === 1) return [n + 'AI 대체 가능성이 낮습니다', '전문가들이 전망한 10년 내 대체 가능성이 낮은 직무입니다. 예약과 기록은 AI를 활용하고, 사람을 돌보고 손으로 하는 업무에 집중하시면 됩니다.'];
    return [n + '10년 내 ' + w.s + '%까지 대체될 수 있습니다', '변화가 가장 큰 ' + w.t + ' 기준입니다. 일자리가 모두 사라진다는 뜻이 아니라 업무 내용이 바뀐다는 의미입니다.' + (w.y - c.y > 10 ? ' 변화가 가장 적은 직무는 ' + c.t + '(' + c.s + '%)입니다.' : '')];
  }
  function vAi() {
    const p = P, r = calc(p), cur = S.cur != null ? S.cur : r.jobs[0].f, H = heads(p, r);
    const own = f => { const j = r.jobs.find(x => x.f === f); return j ? '<small>' + j.from + '</small>' : ''; };
    const G = [['hot','대체 가능성 높음'],['mid','대체 가능성 중간'],['cool','대체 가능성 낮음']], ord = FIELDS.map((f, i) => i).sort((a, b) => FIELDS[b].y - FIELDS[a].y);
    const want = p.want.map(m => FIELDS[m].t).join(', ');
    return '<div class="hero"><div><h2>' + H[0] + '</h2></div><p class="lead">' + E(H[1]) + '</p></div>' +
     '<div class="grid2"><div><div class="card"><div class="sec">' + I('target') + (p.want.length ? '희망 · 추천' : '추천') + ' 직무의 AI 대체 가능성</div><div class="jobs">' +
      r.jobs.map(j => { const f = FIELDS[j.f]; return '<button type="button" class="job' + (cur === j.f ? ' on' : '') + '" data-pick="' + j.f + '" aria-pressed="' + (cur === j.f) + '"><span class="bi">' + I(f.ic) + '</span><span class="nm">' + E(f.t) + '<span class="from">' + j.from + '</span></span><span class="sc">' + f.s + '<small>%</small></span>' + bar(f) + '</button>'; }).join('') +
      '</div><p class="note">전문가 846명 조사에서 10년 내 AI와 로봇이 대체할 수 있다고 답한 비율의 평균입니다. 직무를 선택하시면 상세 내용을 볼 수 있습니다.</p></div>' +
     '<div class="card all" style="margin-top:18px"><div class="sec">' + I('search') + '다른 직무와 비교</div>' + G.map(g => '<p class="grp"><span class="lab ' + g[0] + '">' + g[1] + '</span></p>' + ord.filter(i => LV[FIELDS[i].lv].c === g[0]).map(i => { const f = FIELDS[i]; return '<button type="button" data-pick="' + i + '" class="' + (cur === i ? 'on' : '') + (own(i) ? ' own' : '') + '" aria-pressed="' + (cur === i) + '">' + I(f.ic) + '<span>' + E(f.t) + own(i) + '</span>' + bar(f) + '<em>' + f.s + '%</em></button>'; }).join('')).join('') + '</div></div>' +
     '<div><div class="card det stick">' + detail(FIELDS[cur]) + '</div></div></div>' +
     '<div class="grid2 even" style="margin-top:18px"><div class="card"><div class="sec">' + I('star') + '강점 분석</div><ul class="st">' + r.st.map(x => '<li>' + I('star') + E(x) + '</li>').join('') + '</ul><p class="note">적합 분야: ' + r.top.map((a, i) => (i + 1) + '위 ' + E(a.n) + ' ' + a.s + '/25').join(', ') + '</p></div>' +
     '<div class="card"><div class="sec">' + I('compass') + '다음 단계</div><ol class="next"><li><i>1</i><div><b>취업서류 작성</b><span>자기소개서, 이력서, 면접 예상 질문지</span></div></li><li><i>2</i><div><b>' + (want ? E(want) + ' 멘토링' : '희망 분야 멘토링 신청') + '</b><span>참여 기업 멘토 배정 후 개별 연락</span></div></li></ol><div class="row"><button type="button" class="btn" data-go="make">' + I('sparkles') + '취업서류 작성하기</button></div></div></div>' +
     '<div class="foot"><p>10년 내 대체 가능성: 한국고용정보원 연구보고서 2025-40 부록 표 2-1, 전문가 846명 조사 평균 (연구진의 견해이며 기관의 공식 입장이 아닙니다). 기술이 충분히 발전했을 때의 가능성으로, 당장 사라진다는 뜻이 아닙니다. 일자리 수: 한국고용정보원 2025~2035 정성적 일자리 전망. 현재 AI로 가능한 업무: 국제노동기구(ILO) 연구보고서 140호, 2025 (CC BY 4.0, 번역 및 요약). FP의 사람 몫: 보험연구원 2025-14.</p></div>';
  }
  const askAi = a => new Promise(ok => { const id = ++seq; waits[id] = ok; send({t:'jfd:ai', id, a}); setTimeout(() => { if (waits[id]) { delete waits[id]; ok({ok:false, msg:'AI 응답이 늦어 기본 문장을 사용합니다'}); } }, 100000); });
  const MK = makerInit({S, me, E, I, toast, ai:askAi, save:(d, photo) => send({t:'jfd:save', id:P.id, d:JSON.parse(JSON.stringify(d)), photo:photo || ''})});
  const NAMES = {intro:'자기소개서', resume:'이력서', qa:'면접예상질문지'};
  async function link() { const d = MK.st(); return new URL('jobfair-my.html', location.href).href.split(/[?#]/)[0] + '#' + await JFLINK.enc(JFLINK.pack({name:P.name, ft:MK.fld(), str:MK.strong(P)}, d)); }
  async function act(v) {
    const d = MK.st();
    if (v === 'print:one') return MK.print([MK.sheetOf(P, d)], P.name + '_' + NAMES[d.out]);
    if (v === 'print:all') return MK.print(['intro', 'resume', 'qa'].map(o => MK.sheetOf(P, Object.assign({}, d, {out:o}))), P.name + '_취업서류');
    const url = await link();
    if (v === 'open') window.open(url, '_blank', 'noopener'); else send({t:'jfd:share', kind:v, id:P.id, url});
  }
  function draw(top) {
    if (!P) return;
    $('who').textContent = P.name + '님';
    document.querySelectorAll('[data-go]').forEach(b => { if (b.closest('.dtop')) b.setAttribute('aria-current', b.dataset.go === S.tab ? 'page' : 'false'); });
    $('view').innerHTML = S.tab === 'ai' ? vAi() : MK.view(); if (top) scrollTo(0, 0);
  }
  document.addEventListener('click', e => {
    const sl = e.target.closest('[data-slot]'); if (sl) { const f = document.querySelector('[data-ct="' + sl.dataset.slot + '"]'); if (f) f.focus(); return; }
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.mk) return MK.click(d.mk); if (d.doc) return act(d.doc);
    if (d.close != null) return send({t:'jfd:close'});
    if (d.go) { S.tab = d.go; return draw(true); }
    if (d.pick) { S.cur = +d.pick; const y = scrollY; draw(); scrollTo(0, y); if (innerWidth < 900) document.querySelector('.det').scrollIntoView({behavior:'smooth', block:'start'}); }
  });
  document.addEventListener('input', e => { const t = e.target; if (t.id === 'mnote' || t.id === 'mtime') MK.input(t); if (t.dataset.ct) MK.contact(t); });
  document.addEventListener('change', e => { if (e.target.id === 'mphoto' && e.target.files[0]) MK.photo(e.target.files[0]); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.target.closest('input,textarea')) send({t:'jfd:close'}); });
  addEventListener('message', ev => {
    const m = ev.data; if (ev.source !== parent || parent === window || (TO !== '*' && ev.origin !== TO) || !m || typeof m !== 'object') return;
    if (m.t === 'jfd:init' && m.p && Array.isArray(m.p.ans) && m.p.ans.length === 50) {
      P = m.p; P.want = (P.mentor || []).map(k => FIELDS.findIndex(f => f.k === k)).filter(i => i >= 0);
      const r = calc(P); P.mentor = P.want.length ? P.want : r.jobs.map(j => j.f);
      if (m.d) S.mk[P.id] = m.d; if (m.photo) MK.setPhoto(P.id, m.photo);
      S.tab = m.view === 'make' ? 'make' : 'ai'; draw(true);
    } else if (m.t === 'jfd:ai' && waits[m.id]) { const f = waits[m.id]; delete waits[m.id]; f(m.r); }
    else if (m.t === 'jfd:toast') toast(String(m.msg || ''));
  });
  send({t:'jfd:ready'});
})();
