/* one round of taps -> self-introduction (3 looks), resume, interview card */
function makerInit(X) {
  const {S, me, E, I, toast} = X;
  const bat = w => { const c = String(w).replace(/[^가-힣]+$/, ''), n = c.charCodeAt(c.length - 1) - 44032; return n >= 0 && n % 28 > 0; };
  const eul = w => w + (bat(w) ? '을' : '를');
  const P = {}; let rec = null;
  S.mk = S.mk || {};
  function st() {
    const p = me(); if (S.mk[p.id]) return S.mk[p.id];
    return S.mk[p.id] = blank(p);
  }
  /* nothing is filled in for the visitor except what the test already told us */
  const blank = p => ({step:0, out:'intro', look:0, pick:0, ai:null, fi:0, job:-1, y:0, did:[], cert:[], rest:[], g:0, proud:-1, note:'', vow:[], ct:p.tel ? {tel:p.tel} : {}, kw:strong(p).slice(0, 3), time:p.time || ''});
  const ready = d => d.job >= 0 && d.y > 0;
  /* strengths come from the 50 answers, best first */
  function strong(p) { if (p.str) return p.str; const m = q => q.reduce((t, n) => t + p.ans[n - 1], 0) / q.length; return STR.map((s, i) => ({i, m:m(s[1])})).sort((a, b) => (b.m - a.m) || (a.i - b.i)).map(x => x.i); }
  const fld = () => { const p = me(), d = S.mk[p.id]; return p.ft || FIELDS[p.mentor[d && d.fi || 0]].t; };
  /* d.ed = what the visitor retyped on their own phone; it wins over the generated text */
  const o = (d, k, v) => d.ed && d.ed[k] != null ? d.ed[k] : v, lines = v => String(v).split('\n').map(x => x.trim()).filter(Boolean);
  const fe = d => o(d, 'field', fld()), tm = d => o(d, 'time', d.time) || '협의 가능', hasT = d => /\d ?시|오전|오후|저녁|평일|주말/.test(tm(d)) && !/협의|가능|상관/.test(tm(d)), yt = d => o(d, 'y', d.y + '년'), nt = d => String(o(d, 'note', d.note)).trim();
  const wk = d => o(d, 'work', MJOB[d.job].k === 'home' ? '집안 살림' : MJOB[d.job].t), ak = d => o(d, 'ask', MJOB[d.job].ask);
  const restR = d => d.ed && d.ed.rest != null ? lines(d.ed.rest) : d.g ? d.rest.map(i => MREST[i].r) : [];
  const kwP = d => d.ed && d.ed.kw != null ? lines(d.ed.kw).map(l => { const i = l.indexOf(':'); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }) : d.kw.map(i => [MKW[i][0], MKW[i][1]]);
  function bigs(d) {
    if (d.ai && d.ai.bigs) return d.ai.bigs;
    const j = MJOB[d.job], k = d.kw.map(i => MKW[i][2]), y = d.y + '년', out = [];
    if (d.g && d.rest.length) out.push([d.g + '년의 쉼표 뒤에, ' + y + '의 경험을 다시 꺼냅니다', y + '의 경험']);
    else out.push([y + ' 동안 해 온 일, 여기서 이어 가겠습니다', y]);
    if (k.length > 1) out.push([k[0] + ', ' + k[1] + ' 일합니다', k[0]]);
    else out.push([j.w + ' 일 ' + y + ', 손에 익은 대로 해내겠습니다', '손에 익은 대로']);
    out.push(d.vow.length ? MVOWS[d.vow[0]] : ['배운 것은 바로 쓰고, 모르는 것은 바로 묻겠습니다', '바로 묻겠습니다']);
    return out;
  }
  const mark = b => { const i = b[0].indexOf(b[1]); return b[1] && i >= 0 ? E(b[0].slice(0, i)) + '<em' + (b[1].length < 13 ? ' class="nb"' : '') + '>' + E(b[1]) + '</em>' + E(b[0].slice(i + b[1].length)) : E(b[0]); };
  const big = d => { if (d.ed && d.ed.big != null) return [d.ed.big, '']; const l = bigs(d); return l[Math.min(d.pick, l.length - 1)]; };
  const did = d => d.ed && d.ed.did != null ? lines(d.ed.did) : d.did.map(i => MJOB[d.job].did[i]).filter(Boolean);
  const certs = d => d.ed && d.ed.cert != null ? lines(d.ed.cert) : d.cert.map(i => MCERT[i]);
  /* "...했어요" -> "...했습니다" when the visitor's own words are used in a written line */
  const formal = t => String(t).trim().replace(/[.\s]+$/, '').replace(/([가-힣])어요$/, (m, c) => (c.charCodeAt(0) - 44032) % 28 === 20 ? c + '습니다' : m);
  const join = (a, end) => a.map((x, i) => x[i < a.length - 1 ? 0 : 1]).join(', ') + end;
  const didC = d => d.ed && d.ed.did != null ? null : d.did.map(i => (MDID[MJOB[d.job].k] || [])[i]).filter(Boolean);
  const then = a => a.map((s, i) => i < a.length - 1 ? s.replace(/습니다$/, '고') : s).join(', ');
  /* strengths are quoted as test results only when the test really ranked them in the top three */
  const top3 = d => { const t = strong(me()).slice(0, 3); return d.ed && d.ed.kw != null ? [] : d.kw.filter(i => t.includes(i)).slice(0, 2).map(i => '「' + MKW[i][0] + '」'); };
  const gwa = l => l.length > 1 ? l[0] + (bat(l[0]) ? '과 ' : '와 ') + l[1] : l[0];
  function story(d) {
    if (d.ed && d.ed.story != null) return lines(d.ed.story);
    if (d.ai && d.ai.story) return d.ai.story;
    const j = MJOB[d.job], l = did(d), c = didC(d), t = top3(d), v = d.vow.map(i => MVOWC[i]), a = [];
    a.push((j.k === 'home' ? '집안 살림을 ' + d.y + '년 맡아 왔습니다.' : j.w + ' 일을 ' + d.y + '년 했습니다.') + (c && c.length ? ' ' + join(c, ' 일이 제 몫이었습니다.') : l.length ? ' ' + eul(l.join(', ')) + ' 맡았습니다.' : '') + (t.length ? ' 적성검사에서도 ' + gwa(t) + (bat(t[t.length - 1]) ? '이' : '가') + ' 높게 나왔습니다.' : ''));
    if (d.rest.length && (d.g || j.k === 'home')) a.push((j.k === 'home' ? '' : '그 뒤 ' + d.g + '년은 일터를 떠나 있었습니다. ') + '그동안 ' + then(d.rest.map(i => MREST[i].s)) + '.');
    a.push('이제 ' + fe(d) + ' 분야에서 ' + (d.g && j.k !== 'home' ? '다시 시작하려 합니다.' : j.k === 'home' ? '일을 시작하려 합니다.' : '그 경험을 이어 가려 합니다.') + (v.length ? ' ' + join(v, ' 사람으로 함께하겠습니다.') : ''));
    return a;
  }
  const plain = t => t.replace(/습니다/g, '다');
  function report(p, d) {
    if (d.ed && d.ed.report != null) return lines(d.ed.report);
    const j = MJOB[d.job], l = did(d), c = didC(d), t = top3(d), s = p.name.slice(0, 1) + ' 씨', a = [];
    a.push(p.name + ' 씨가 ' + (d.g && j.k !== 'home' ? d.g + '년 만에 다시 일터의 문을 두드린다. ' : '새 일터의 문을 두드린다. ') + (j.k === 'home' ? '집안 살림을 ' + d.y + '년 맡아 온 살림꾼이다.' : j.w + ' 일을 ' + d.y + '년 한 경력자다.'));
    if (c && c.length) a.push(join(c, ' 일이 ' + s + '의 몫이었다.')); else if (l.length) a.push(eul(l.join(', ')) + ' 맡았다.');
    if (d.rest.length && (d.g || j.k === 'home')) a.push((j.k === 'home' ? '그동안 ' : '일터를 떠나 있던 ' + d.g + '년도 비워 두지 않았다. ') + plain(then(d.rest.map(i => MREST[i].s))) + '.');
    if (t.length) a.push('박람회 직무적성검사에서는 ' + gwa(t) + (bat(t[t.length - 1]) ? '이' : '가') + ' 높게 나왔다.');
    a.push('희망 분야는 ' + fe(d) + (bat(fe(d)) ? '이다. ' : '다. ') + (hasT(d) ? '근무 가능 시간은 ' + tm(d) + (bat(tm(d)) ? '이다.' : '다.') : '근무 시간은 협의할 수 있다.'));
    return a;
  }
  const qa = d => qa0(d).map((x, i) => [x[0], o(d, 'qa' + i, x[1]), x[2]]);
  function qa0(d) {
    if (d.ai && d.ai.qa) return d.ai.qa;
    const j = MJOB[d.job], l = did(d), r = d.rest.map(i => MREST[i].s), k = d.kw.map(i => MKW[i]);
    return [
     d.g ? [d.g + '년을 쉬셨는데, 다시 일하려는 이유가 있으세요?', (r.length ? '쉬는 동안에도 ' + r[0] + '. ' : '') + (hasT(d) ? '이제 ' + tm(d) + '에 꾸준히 일할 수 있습니다.' : '이제 꾸준히 일할 수 있습니다.'), '쉰 이유는 한 문장으로 간단히 말합니다.'] : ['지금 일을 옮기려는 이유가 있으세요?', j.w + ' 일을 하며 익힌 것을 ' + fe(d) + ' 쪽에서 써 보고 싶습니다.', '이전 직장의 단점보다 하고 싶은 일을 말합니다.'],
     ['예전 일에서 가장 기억에 남는 일은요?', d.note ? d.note.replace(/[.\s]+$/, '') + '.' : '기억에 남는 일 하나를 골라 보세요.', '언제, 무엇을, 어떻게 됐는지 순서로 말합니다.'],
     [j.q, j.a, '실제 경험을 한 가지 덧붙입니다.'],
     ['본인의 강점을 한 가지만 말씀해 주시겠어요?', k.length ? '「' + k[k.length > 1 ? 1 : 0][0] + '」입니다. ' + k[k.length > 1 ? 1 : 0][1] + '.' : '가장 자신 있는 것 하나만 골라 보세요.', '강점은 하나만 정해 분명하게 말합니다.'],
     ['AI 같은 새 도구를 써 보신 적 있으세요?', '박람회에서 제 소개서를 화면으로 직접 만들어 봤습니다. 새로운 도구도 배워서 쓰겠습니다.', '오늘 직접 해 본 경험을 그대로 말합니다.']];
  }
  /* ---------- sheets ---------- */
  const headOf = d => { const j = MJOB[d.job]; return d.ai && d.ai.head ? d.ai.head : (j.k === 'home' ? '살림 ' + d.y + '년' : j.w + ' 경력 ' + d.y + '년') + ', ' + (d.g && j.k !== 'home' ? d.g + '년 만에 돌아온다' : '새 일터를 찾는다'); };
  const LOOK = looksInit({E, I, bat, fe, tm, yt, nt, wk, ak, restR, kwP, did, certs, story, report, mark, big, formal, photo:p => P[p.id], head:d => d.ed && d.ed.head != null ? d.ed.head : headOf(d)});
  /* typed on this device only: never part of the AI prompt; an empty one stays as a line to write on */
  const CT = {tel:['연락처','tel','010-0000-0000','tel'], mail:['이메일','email','name@example.com','email'], co:['회사 이름','text','예: 부산무역','off'], term:['일한 기간','text','예: 2010년 3월 ~ 2020년 2월','off']};
  const slot = (d, k) => '<span data-slot="' + k + '"' + (d.ct && d.ct[k] ? ' class="on"' : '') + '>' + CT[k][0] + (d.ct && d.ct[k] ? '<b>' + E(d.ct[k]) + '</b>' : '') + '</span>';
  const ctBox = d => '<div class="card mct"><h3 class="ml">이력서 기재 정보<small>입력하면 바로 반영됩니다</small></h3><div>' + Object.keys(CT).filter(k => MJOB[d.job].k !== 'home' || k === 'tel' || k === 'mail').map(k => '<label>' + CT[k][0] + '<input class="inp" data-ct="' + k + '" type="' + CT[k][1] + '" maxlength="40" autocomplete="' + CT[k][3] + '" placeholder="' + CT[k][2] + '" value="' + E(d.ct && d.ct[k] || '') + '"></label>').join('') + '</div><p>연락처와 이메일은 AI에 전송하지 않으며, 서버에 저장하지 않습니다. 비워 두면 직접 쓸 수 있는 칸이 남습니다.</p></div>';
  function contact(t) {
    const d = st(), k = t.dataset.ct; let v = t.value;
    if (k === 'tel') v = tel(t);
    (d.ct = d.ct || {})[k] = v.trim(); document.querySelector('.mz').innerHTML = sheet(); fit(); keep();
  }
  function tel(t) {
    let v = t.value; { const n = v.replace(/\D/g, '').slice(0, 11), m = n.length > 10 ? 7 : 6; v = n.length < 4 || n.slice(0, 2) === '02' ? n : n.length < 7 ? n.slice(0, 3) + '-' + n.slice(3) : n.slice(0, 3) + '-' + n.slice(3, m) + '-' + n.slice(m); if (t.value !== v) t.value = v; }
    return v;
  }
  const more = d => (d.ed && d.ed.more || []).filter(m => m.work || m.co || m.term || m.did);
  function resume(p, d) {
    const j = MJOB[d.job], ul = a => '<ul>' + a.map(x => '<li>' + E(x) + '</li>').join('') + '</ul>', sec = (t, h) => '<section><h4>' + t + '</h4>' + h + '</section>', on = (t, v) => '<span class="on">' + t + '<b>' + E(v) + '</b></span>';
    return '<div class="sh r"><h3>' + E(p.name) + '</h3><p class="ln">' + E(big(d)[0]) + '</p><div class="ct">' + slot(d, 'tel') + slot(d, 'mail') + '</div>' + sec('지원 분야', '<p>' + E(fe(d)) + '</p>') +
     sec('경력', '<p class="cr">' + E(wk(d)) + '<small>' + E(yt(d)) + '</small></p>' + (j.k === 'home' ? '' : '<div class="ct in">' + slot(d, 'co') + slot(d, 'term') + '</div>') + ul(did(d)) + (nt(d) ? '<p class="nt">「' + E(nt(d)) + '」</p>' : '') +
      more(d).map(m => '<p class="cr mo">' + E(m.work || m.co) + '</p>' + (m.co && m.work || m.term ? '<div class="ct in">' + (m.co && m.work ? on('회사 이름', m.co) : '') + (m.term ? on('일한 기간', m.term) : '') + '</div>' : '') + (m.did ? ul(lines(m.did)) : '')).join('')) +
     (restR(d).length ? sec('공백 기간 활동', ul(restR(d))) : '') + (kwP(d).length ? sec('강점', ul(kwP(d).map(k => k[0] + (k[1] ? ': ' + k[1] : '')))) : '') +
     '<div class="ct sx">' + (certs(d).length ? sec('자격 및 보유 능력', '<p>' + E(certs(d).join(', ')) + '</p>') : '') + sec('근무 가능 시간', '<p>' + E(tm(d)) + '</p>') + '</div></div>';
  }
  function cardQa(p, d) {
    return '<div class="sh iq"><p class="k">예상 질문 5개와 답변 예시</p><h3>' + E(p.name) + ' 면접 예상 질문지</h3>' + qa(d).map((x, i) => '<div class="qi"><b><i>' + (i + 1) + '</i>' + E(x[0]) + '</b><p>' + E(x[1]) + '</p>' + (x[2] ? '<small>' + E(x[2]) + '</small>' : '') + '<u>나의 답변</u></div>').join('') + '<p class="ft">답변을 직접 적은 뒤 소리 내어 두 번 읽어 보세요.</p></div>';
  }
  const sheetOf = (p, d) => d.out === 'intro' ? LOOK[d.look](p, d) : d.out === 'resume' ? resume(p, d) : cardQa(p, d), sheet = () => sheetOf(me(), st());
  const keep = () => { if (X.save) X.save(st(), P[me().id]); };
  /* ---------- questions ---------- */
  const chip = (f, i, t, on, ic) => '<button type="button" data-mk="' + f + ':' + i + '" aria-pressed="' + !!on + '" class="chip' + (on ? ' on' : '') + '">' + (ic ? I(ic) : '') + '<span>' + t + '</span></button>';
  const num = (f, v, u, five) => '<div class="numr"><div class="num"><button type="button" data-mk="' + f + ':-1" aria-label="줄이기">−</button><b>' + v + '<small>' + u + '</small></b><button type="button" data-mk="' + f + ':1" aria-label="늘리기">+</button></div>' + (five ? '<button type="button" class="n5" data-mk="' + f + ':5">5년 더하기</button>' : '') + '</div>';
  const lab = (t, s) => '<h3 class="ml">' + t + (s ? '<small>' + s + '</small>' : '') + '</h3>';
  const STEP = [
   d => (me().mentor.length > 1 ? lab('지원 분야', '하나를 선택해 주세요') + '<div class="chips">' + me().mentor.map((m, i) => chip('fi', i, FIELDS[m].t, (d.fi || 0) === i)).join('') + '</div>' : '') + lab('가장 오래 하신 일을 선택해 주세요') + '<div class="chips big3">' + MJOB.map((j, i) => chip('job', i, j.t, d.job === i, j.ic)).join('') + '</div>' + lab('근무 기간') + num('y', d.y, '년', 1),
   d => lab('주요 업무를 선택해 주세요', '최대 3개') + '<div class="chips">' + MJOB[d.job].did.map((t, i) => chip('did', i, t, d.did.includes(i))).join('') + '</div>' + lab('자격 및 보유 능력', '해당 없으면 다음으로') + '<div class="chips">' + MCERT.map((t, i) => chip('cert', i, t, d.cert.includes(i))).join('') + '</div>',
   d => lab('경력 공백 기간', '없으면 0년') + num('g', d.g, '년') + (d.g || d.job >= 0 && MJOB[d.job].k === 'home' ? lab(d.g ? '공백 기간의 활동' : '그동안의 활동', '최대 2개') + '<div class="chips">' + MREST.map((x, i) => chip('rest', i, x.t, d.rest.includes(i))).join('') + '</div>' : ''),
   d => lab('가장 보람 있었던 경험') + '<div class="chips">' + MPROUD.map((x, i) => chip('proud', i, x.t, d.proud === i)).join('') + '</div><label class="ml" for="mnote">' + (d.proud < 0 ? '기억에 남는 일을 적어 주세요' : MPROUD[d.proud].ex) + '<small>한 문장</small></label><textarea id="mnote" class="inp" rows="3" maxlength="70" placeholder="비워 두면 서류에 넣지 않습니다">' + E(d.note) + '</textarea>' + ((window.SpeechRecognition || window.webkitSpeechRecognition) && !S.nomic ? '<div class="q"><button type="button" class="mic" data-mk="mic:0">음성으로 입력</button></div>' : ''),
   d => lab('나의 강점', '적성검사 결과 반영, 최대 3개') + '<div class="chips">' + strong(me()).map(i => chip('kw', i, MKW[i][0], d.kw.includes(i))).join('') + '</div>' + lab('직장에서의 약속', '최대 3개') + '<div class="chips">' + MVOW.map((t, i) => chip('vow', i, t, d.vow.includes(i))).join('') + '</div><label class="ml" for="mtime">근무 가능 시간<small>예: 평일 10시 ~ 15시</small></label><input id="mtime" class="inp" maxlength="30" placeholder="비워 두면 협의 가능으로 표시됩니다" value="' + E(d.time) + '">'];
  const NAME = ['지원 분야와 경력','업무와 자격','공백 기간','대표 경험','강점과 약속'], OUT = [['intro','자기소개서'],['resume','이력서'],['qa','면접 예상 질문지']], LN = ['기본형','설명서형','신문형'];
  function left(d) {
    return '<div class="mfrom">' + I('clipboard-check') + '<p><b>적성검사 결과가 반영되었습니다</b>강점 3개, 지원 분야(' + E(fld()) + '), 근무 가능 시간(' + E(tm(d)) + ')</p></div><div class="mprog">' + NAME.map((n, i) => '<button type="button" data-mk="step:' + i + '" aria-label="' + (i + 1) + '번 ' + n + '"' + (d.step === i ? ' aria-current="step"' : '') + ' class="' + (i < d.step ? 'ok' : '') + '"' + (i && !ready(d) ? ' disabled' : '') + '>' + (i + 1) + '</button>').join('') + '<span>' + NAME[d.step] + '</span></div>' +
     STEP[d.step](d) + '<div class="mnav">' + (d.step ? '<button type="button" class="btn gh" data-mk="step:' + (d.step - 1) + '">이전</button>' : '') + (d.step < 4 ? '<button type="button" class="btn" data-mk="step:' + (d.step + 1) + '"' + (ready(d) ? '' : ' disabled') + '>' + (d.job < 0 ? '하신 일을 선택해 주세요' : d.y ? '다음' : '근무 기간을 입력해 주세요') + '</button>' : '<button type="button" class="btn" data-mk="ai:1"' + (S.mbusy ? ' disabled' : '') + '>' + I('sparkles') + (S.mbusy ? 'AI가 작성하고 있습니다' : 'AI 문장 완성') + '</button>') + '</div>' +
     '<div class="mre"><button type="button" data-mk="reset:0">' + (S.rst ? '한 번 더 누르면 지워집니다' : '새로 작성') + '</button></div>';
  }
  const sendBox = () => '<div class="card msend"><h3 class="ml">인쇄</h3><div class="msb"><button type="button" class="btn" data-doc="print:all">' + I('book-open') + '세 가지 모두 인쇄</button><button type="button" class="btn gh" data-doc="print:one">이 서류만 인쇄</button></div>' +
   '<h3 class="ml">참가자에게 보내기<small>참가자가 휴대폰에서 직접 수정합니다</small></h3><div class="msb"><button type="button" class="btn kk" data-doc="kakao">카카오톡으로 보내기</button><button type="button" class="btn gh" data-doc="sms">문자로 보내기</button></div><button type="button" class="mopen" data-doc="open">이 기기에서 직접 수정하기</button></div>';
  function right(d) {
    if (!ready(d)) return '<div class="wait mwait"><div>' + I('clipboard-check') + '<p><b>자기소개서, 이력서, 면접 예상 질문지</b><br>하신 일과 근무 기간을 입력하시면<br>세 가지 서류가 함께 작성됩니다.</p></div></div>';
    return '<div class="mout" role="group" aria-label="서류 종류">' + OUT.map(o => '<button type="button" data-mk="out:' + o[0] + '" aria-pressed="' + (d.out === o[0]) + '">' + o[1] + '</button>').join('') + '</div>' +
     (d.out === 'intro' ? '<div class="mlook" role="group" aria-label="양식">' + LN.map((n, i) => '<button type="button" data-mk="look:' + i + '" aria-pressed="' + (d.look === i) + '">' + n + '</button>').join('') + '<label class="mph">' + I('camera') + '사진 등록<input id="mphoto" type="file" accept="image/*"></label></div>' : '') +
     (d.out === 'resume' ? ctBox(d) : '') + '<div class="mbox"><div class="mz">' + sheet() + '</div></div>' +
     sendBox() + '<p class="note">' + (d.ai ? 'AI가 작성한 문장입니다. 참가자와 함께 사실 여부를 확인해 주세요.' : '선택하신 답변으로 작성한 문장입니다.') + '</p>';
  }
  const pickBig = d => !ready(d) ? '' : '<h3 class="ml">대표 문구<small>한 가지를 선택해 주세요</small></h3>' + bigs(d).map((b, i) => '<button type="button" data-mk="pick:' + i + '" aria-pressed="' + (d.pick === i) + '">' + mark(b) + '</button>').join('');
  /* scale to the box, and shrink a long sheet until it is one A4 page */
  function fit() {
    const b = document.querySelector('.mbox'), z = b && b.firstChild, s = z && z.firstChild; if (!s) return;
    z.style.zoom = b.clientWidth / 794; shrink(s);
  }
  function shrink(s) {
    for (let k = 1; k > .7; k -= .02) {
      s.style.zoom = k; s.style.width = 794 / k + 'px'; s.style.minHeight = 1123 / k + 'px';
      const r = s.getBoundingClientRect(); if (r.height / r.width < 1.4165) break;
    }
  }
  /* A4 pages on paper: each sheet is its own page */
  function print(list, title) {
    let q = document.getElementById('prt'); if (q) q.remove();
    q = document.createElement('div'); q.id = 'prt'; q.innerHTML = list.map(h => '<div class="pg">' + h + '</div>').join(''); document.body.append(q);
    q.querySelectorAll('.sh').forEach(shrink);
    const t = document.title; document.title = title; document.body.classList.add('prt');
    const done = () => { removeEventListener('afterprint', done); document.body.classList.remove('prt'); document.title = t; q.remove(); };
    addEventListener('afterprint', done);
    const go = () => { try { window.print(); } catch (e) { done(); toast('인쇄 창을 열 수 없습니다'); } };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => Promise.all(Array.from(q.querySelectorAll('img')).map(i => i.decode ? i.decode().catch(() => {}) : 0))).then(() => setTimeout(go, 60));
  }
  function view() {
    const d = st(); setTimeout(fit, 0);
    return '<div class="hero"><h2>취업서류 작성</h2><p class="lead">5개 문항에 답하시면 자기소개서, 이력서, 면접 예상 질문지가 함께 작성됩니다.</p></div><div class="mk"><div class="card" id="mL">' + left(d) + '</div><div class="card mbig" id="mB"' + (ready(d) ? '' : ' hidden') + '>' + pickBig(d) + '</div><div id="mR">' + right(d) + '</div></div>';
  }
  function paint(l) { const d = st(); if (l !== false) document.getElementById('mL').innerHTML = left(d); { const m = document.getElementById('mB'); m.innerHTML = pickBig(d); m.hidden = !ready(d); } document.getElementById('mR').innerHTML = right(d); fit(); keep(); }
  function flip(a, i, max) { const k = a.indexOf(i); if (k >= 0) a.splice(k, 1); else { if (a.length >= max) a.shift(); a.push(i); } }
  function click(v) {
    const d = st(), c = v.indexOf(':'), f = v.slice(0, c), x = v.slice(c + 1), n = +x;
    if (f === 'step') d.step = n; else if (f === 'out') { d.out = x; return paint(false); } else if (f === 'look') { d.look = n; return paint(false); } else if (f === 'pick') { d.pick = n; return paint(false); }
    else if (f === 'mic') return listen(); else if (f === 'ai') return polish();
    else if (f === 'reset') { if (!S.rst) { S.rst = setTimeout(() => { S.rst = 0; paint(); }, 3000); return paint(); } clearTimeout(S.rst); S.rst = 0; delete P[me().id]; S.mk[me().id] = blank(me()); }
    else {
      if (S.mbusy) return; d.ai = null;
      if (f === 'fi') d.fi = n; else if (f === 'job') { if (d.job !== n) { d.job = n; d.did = []; } } else if (f === 'y') d.y = Math.min(45, Math.max(1, d.y + n)); else if (f === 'g') d.g = Math.min(30, Math.max(0, d.g + n));
      else if (f === 'did') flip(d.did, n, 3); else if (f === 'cert') flip(d.cert, n, 8); else if (f === 'rest') flip(d.rest, n, 2); else if (f === 'kw') flip(d.kw, n, 3); else if (f === 'vow') flip(d.vow, n, 3); else if (f === 'proud') d.proud = d.proud === n ? -1 : n;
    }
    const b = f + ':' + x; paint(); const el = document.querySelector('#mL [data-mk="' + b + '"]'); if (el) el.focus({preventScroll:true});
  }
  function input(t) { const d = st(); if (t.id === 'mtime') d.time = t.value.trim(); else d.note = t.value; d.ai = null; paint(false); }
  function listen() {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition, b = document.querySelector('[data-mk="mic:0"]');
    if (rec) return rec.stop();
    rec = new R(); rec.lang = 'ko-KR'; b.classList.add('on'); b.textContent = '음성을 듣고 있습니다. 누르면 종료됩니다';
    rec.onresult = e => { const t = document.getElementById('mnote'); t.value = Array.from(e.results).map(r => r[0].transcript).join(' ').slice(0, 70); input(t); };
    rec.onerror = e => { if (/not-allowed|audio-capture|service/.test(e.error)) { S.nomic = true; toast('마이크를 사용할 수 없습니다. 글로 입력해 주세요'); } };
    rec.onend = () => { rec = null; paint(); };
    try { rec.start(); } catch (e) { rec = null; paint(); }
  }
  /* only the tapped answers go to the AI: no name, phone, email or company. the prompt itself is written on the server */
  const answers = d => ({field:fld(), job:MJOB[d.job].t, y:d.y, did:did(d), cert:certs(d), g:d.g, rest:d.rest.map(i => MREST[i].r), proud:d.proud < 0 ? '' : MPROUD[d.proud].t, note:d.note.trim(), kw:d.kw.map(i => MKW[i][0]), vow:d.vow.map(i => MVOW[i]), time:hasT(d) ? tm(d) : ''});
  const pair = a => Array.isArray(a) && a.length > 1 && a.every(x => typeof x === 'string');
  async function polish() {
    const p = me(), d = st(); let r = null, msg = '';
    S.mbusy = true; paint();
    try { const x = await X.ai(answers(d)); r = x && x.ok ? x.r : null; msg = x && x.msg || ''; } catch (e) { r = null; }
    S.mbusy = false;
    if (r && Array.isArray(r.bigs) && r.bigs.length && r.bigs.every(pair) && Array.isArray(r.story) && r.story.every(x => typeof x === 'string') && Array.isArray(r.qa) && r.qa.length && r.qa.every(pair)) { d.ai = {bigs:r.bigs.slice(0, 3), story:r.story.slice(0, 4), head:typeof r.head === 'string' ? r.head : '', qa:r.qa.slice(0, 5)}; d.pick = 0; }
    else toast(msg || 'AI에 연결되지 않아 기본 문장을 사용합니다');
    keep();
    if (S.tab === 'make' && me().id === p.id) { paint(); if (d.ai && innerWidth < 900) document.getElementById('mR').scrollIntoView({behavior:'smooth', block:'start'}); }
  }
  /* a phone photo is several MB: keep a 700px copy */
  function photo(file, then) {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 700 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); P[me().id] = c.toDataURL('image/jpeg', .86); if (then) then(P[me().id]); else paint(false); };
    im.onerror = () => { URL.revokeObjectURL(u); toast('이 사진은 열 수 없습니다. 다른 사진을 선택해 주세요'); };
    im.src = u;
  }
  addEventListener('resize', fit);
  return {view, click, input, contact, photo, sheet, st, fit, tel, sheetOf, print, ready, strong, fld, CT, OUT, LN, eul, bigs, setPhoto:(id, u) => { if (u) P[id] = u; else delete P[id]; }, hasPhoto:id => !!P[id],
   get:{big:d => big(d)[0], field:fe, time:tm, y:yt, note:nt, work:wk, ask:ak, head:d => o(d, 'head', headOf(d)), did:d => did(d).join('\n'), cert:d => certs(d).join('\n'), rest:d => restR(d).join('\n'), kw:d => kwP(d).map(k => k[0] + (k[1] ? ': ' + k[1] : '')).join('\n'), story:d => story(d).join('\n'), report:(d, p) => report(p, d).join('\n'), qa}, more, lines};
}
