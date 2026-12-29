/* the three self-introduction sheets. H = helpers from maker.js; everything shown comes from the visitor's own answers */
function looksInit(H) {
  const {E, I} = H, W = 794;
  const ICON = ['messages-square','heart','smile','clipboard-check','sparkles','target','badge-check','sun','trending-up','book-open','timer'];
  const kwIdx = t => MKW.findIndex(k => k[0] === t);
  const isHome = d => MJOB[d.job].k === 'home';
  const did3 = d => H.did(d), jobName = d => d.ed && d.ed.work != null ? d.ed.work : isHome(d) ? '살림' : MJOB[d.job].w;
  /* ---- A: career curve, same landscape as the event cover ---- */
  function spline(P) {   // monotone cubic: never overshoots the points
    const n = P.length, D = [], M = [];
    for (let i = 0; i < n - 1; i++) D.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) M.push(i === 0 ? D[0] : i === n - 1 ? D[n - 2] : D[i - 1] * D[i] <= 0 ? 0 : 2 / (1 / D[i - 1] + 1 / D[i]));
    return x => { let i = 0; while (i < n - 2 && x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * M[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * M[i + 1]; };
  }
  function curve(d, ph) {
    const Hh = 296, amp = ph ? 118 : 146, dot = 640, g = d.g > 0 && !isHome(d), all = d.y + d.g, x0 = 58, x1 = 560, cut = g ? x0 + (x1 - x0) * Math.min(.66, Math.max(.4, d.y / all)) : 380;
    const pk = g ? x0 + (cut - x0) * .56 : 250, dip = g ? cut + (x1 - cut) * .42 : 0;
    const f = spline(g ? [[-60, .1], [pk, .56], [dip, .16], [dot, 1], [880, .46]] : [[-60, .08], [pk, .46], [dot, 1], [880, .5]]);
    const line = (k, a, b) => { let s = ''; for (let x = a; x <= b; x += 7) s += (s ? 'L' : 'M') + x + ' ' + (Hh - 96 - f(x) * amp * Math.pow(1 - k / 30, 1.7) + k * 6.2 + Math.sin(x / 90 + k / 3) * k * .16).toFixed(1); return s; };
    const Y = x => Hh - 96 - f(x) * amp; let L = '';
    for (let k = 27; k > 0; k--) L += '<path d="' + line(k, -10, 806) + '" opacity="' + (.62 - k * .017).toFixed(2) + '"/>';
    const tag = (x, t, s, c) => '<g transform="translate(' + x + ' ' + Y(x).toFixed(1) + ')"><circle r="5" fill="' + (c || '#fff') + '"/><text y="-40" text-anchor="middle" class="t1">' + E(t) + '</text><text y="-17" text-anchor="middle" class="t2">' + E(s) + '</text></g>';
    return '<svg class="cv" viewBox="0 0 ' + W + ' ' + Hh + '" aria-hidden="true"><defs><radialGradient id="gl"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient></defs>' +
     '<g fill="none" stroke="#7fb2cf" stroke-width="1.15">' + L + '<path d="' + line(0, -10, 806) + '" stroke="#e8f4fb" stroke-width="2.4"/></g>' +
     '<path d="' + line(0, Math.round(g ? dip : pk), dot) + '" fill="none" stroke="#ff8a3d" stroke-width="5.5" stroke-linecap="round"/>' +
     '<circle cx="' + dot + '" cy="' + Y(dot).toFixed(1) + '" r="62" fill="url(#gl)"/><circle cx="' + dot + '" cy="' + Y(dot).toFixed(1) + '" r="12" fill="#ffd9bd"/>' +
     tag(pk, H.yt(d), jobName(d)) + (g ? tag(dip, d.g + '년', '공백 기간') : '') + '<text x="' + dot + '" y="' + (Y(dot) - 34).toFixed(1) + '" text-anchor="middle" class="t1 o">새로운 시작</text></svg>';
  }
  function A(p, d) {
    const ph = H.photo(p), kw = H.kwP(d), ce = H.certs(d);
    return '<div class="sh a"><header' + (ph ? ' class="wp"' : '') + '><p class="nm"><b>' + E(p.name) + '</b>' + E(H.fe(d)) + ' 지원</p><h3>' + H.mark(H.big(d)) + '</h3>' + (ph ? '<img class="ph" src="' + ph + '" alt="' + E(p.name) + '">' : '') + curve(d, ph) + '</header>' +
     (kw.length ? '<ul class="kw n' + Math.min(kw.length, 5) + '">' + kw.map(k => '<li>' + I(ICON[kwIdx(k[0])] || 'star') + '<b>' + E(k[0]) + '</b><span>' + E(k[1]) + '</span></li>').join('') + '</ul>' : '') +
     '<div class="md"><div class="st">' + H.story(d).map(x => '<p>' + E(x) + '</p>').join('') + '</div><div class="wk"><h4>주요 업무</h4><ul>' + did3(d).map(x => '<li>' + E(x) + '</li>').join('') + '</ul></div></div>' +
     (H.nt(d) ? '<blockquote><svg viewBox="0 0 44 34" width="44" height="34" aria-hidden="true"><path d="M0 34V19C0 8 6 1 17 0l2 6C13 8 10 11 10 16h8v18zM25 34V19C25 8 31 1 42 0l2 6c-6 2-9 5-9 10h8v18z" fill="#ff7a29"/></svg><p>' + E(H.formal(H.nt(d))) + '</p></blockquote>' : '') +
     '<footer>' + (d.vow.length ? '<div class="vw">' + d.vow.map(i => '<span>' + I('check') + MVOW[i] + '</span>').join('') + '</div>' : '') + '<dl><div><dt>근무 가능 시간</dt><dd>' + E(H.tm(d)) + '</dd></div>' + (ce.length ? '<div><dt>자격 및 보유 능력</dt><dd>' + E(ce.join(', ')) + '</dd></div>' : '<div><dt>지원 분야</dt><dd>' + E(H.fe(d)) + '</dd></div>') + '</dl></footer></div>';
  }
  /* ---- B: a real product manual, with a line figure and called-out parts ---- */
  const PART = [[140, 109],[158, 200],[146, 106],[198, 226],[157, 243],[166, 54],[182, 158],[160, 186],[168, 66],[156, 32],[172, 352]];
  const FIG = '<g fill="#fff" stroke="#141414" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path d="M86 94C80 40 104 16 130 16s50 24 44 78c0 20-3 32-10 36H96c-7-4-10-16-10-36z" fill="#141414"/><path d="M118 116v30q12 10 24 0v-30z"/><path d="M99 82c0-28 13-40 31-40s31 12 31 40c0 24-14 40-31 40S99 106 99 82z"/><path d="M98 84c0-30 14-44 32-44s32 14 32 44c-10-5-17-13-21-24-9 12-25 21-43 24z" fill="#141414"/>' +
   '<path d="M74 168c-14 28-24 58-28 86l17 5c6-22 13-42 21-60z"/><circle cx="54" cy="268" r="10.5"/><path d="M76 272l8 138h38l8-108 8 108h38l8-138z"/><path d="M82 410v9q0 8 8 8h32v-17zM178 410v9q0 8-8 8h-32v-17z" fill="#141414"/>' +
   '<path d="M108 143c-18 3-31 10-34 26l-8 105h128l-8-105c-3-16-16-23-34-26q-22 16-44 0z"/><path d="M130 153v121M84 236h26" fill="none"/><path d="M146 190h62v78h-62z" fill="#ffd21f"/><path d="M156 206h36M156 218h26" fill="none"/><path d="M185 164c17 22 24 48 18 72l-41 13-4-14 29-12c0-14-4-24-10-32z"/><circle cx="156" cy="243" r="10.5"/></g><g fill="#141414"><circle cx="119" cy="92" r="2.8"/><circle cx="142" cy="92" r="2.8"/></g><path d="M121 105q9.500 8 19 0" fill="none" stroke="#141414" stroke-width="3" stroke-linecap="round"/>';
  function B(p, d) {
    const ph = H.photo(p), kw = H.kwP(d).slice(0, 5), re = H.restR(d), ce = H.certs(d), FH = 404, k = .9, ox = 6, oy = 6, used = {};
    const pts = kw.map((w, i) => { const j = kwIdx(w[0]), a = PART[j >= 0 ? j : [3, 6, 0, 10, 4][i]].slice(); while (used[a]) a[1] += 16; used[a] = 1; return {w, x:ox + a[0] * k, y:oy + a[1] * k}; }).sort((a, b) => a.y - b.y);
    const gap = Math.min(118, 330 / Math.max(1, pts.length - 1)), top = pts.length > 1 ? (FH - gap * (pts.length - 1)) / 2 - 8 : 130;
    const nm = p.name + (H.bat(p.name) ? '은' : '는'), row = (t, v) => v ? '<tr><th>' + t + '</th><td>' + E(v) + '</td></tr>' : '';
    const step = [['clipboard-check', '이렇게 맡겨 주세요', H.ak(d)], ['clock-3', '이 시간에 만나요', H.tm(d)]].concat(H.nt(d) ? [['lightbulb', '실제 사례', H.formal(H.nt(d))]] : []);
    return '<div class="sh b"><header><div><h3>' + E(p.name) + '</h3><p>설명서</p></div>' + (ph ? '<img class="ph" src="' + ph + '" alt="' + E(p.name) + '">' : '<svg class="bk" viewBox="0 0 64 64" width="78" height="78" aria-hidden="true"><path d="M32 16C26 10 16 9 6 11v40c10-2 20-1 26 5 6-6 16-7 26-5V11c-10-2-20-1-26 5zm0 0v40" fill="none" stroke="#141414" stroke-width="3.4" stroke-linejoin="round"/><path d="M14 22c4-.5 8 0 11 1.500M14 31c4-.5 8 0 11 1.500M39 23.500c3-1.500 7-2 11-1.500M39 32.500c3-1.500 7-2 11-1.500" fill="none" stroke="#141414" stroke-width="2.6" stroke-linecap="round"/></svg>') + '</header>' +
     '<p class="big">' + H.mark(H.big(d)) + '</p>' +
     '<section class="f1"><h4><i>1</i>각 부분의 이름과 기능</h4><div class="fg" style="height:' + FH + 'px"><svg viewBox="0 0 678 ' + FH + '" width="678" height="' + FH + '" aria-hidden="true"><g transform="translate(' + ox + ' ' + oy + ') scale(' + k + ')">' + FIG + '</g>' +
      pts.map((q, i) => { const y = top + i * gap; return '<path d="M' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + 'L254 ' + y.toFixed(1) + 'H296" fill="none" stroke="#141414" stroke-width="2"/><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="5" fill="#ffd21f" stroke="#141414" stroke-width="2.4"/>'; }).join('') + '</svg>' +
      pts.map((q, i) => '<div class="co" style="top:' + (top + i * gap - 24).toFixed(0) + 'px"><i>' + 'ABCDE'[i] + '</i><div><b>' + E(q.w[0]) + '</b><span>' + E(q.w[1]) + '</span></div></div>').join('') + '</div></section>' +
     '<section class="f2"><div><h4><i>2</i>제원</h4><table>' + row('지원 분야', H.fe(d)) + row('주요 경력', H.wk(d) + ' ' + H.yt(d)) + row('주요 업무', did3(d).join(', ')) + (re.length ? row('공백 기간', (d.g ? d.g + '년, ' : '') + re.join(', ')) : '') + row('자격', ce.join(', ')) + '</table></div>' +
     '<div><h4><i>3</i>함께 일하는 방법</h4><ol>' + step.map(s => '<li>' + I(s[0]) + '<div><b>' + s[1] + '</b><span>' + E(s[2]) + '</span></div></li>').join('') + '</ol></div></section>' +
     (d.vow.length ? '<section class="wr"><svg viewBox="0 0 110 110" width="104" height="104" aria-hidden="true"><path d="' + star(55, 55, 52, 45, 22) + '" fill="#ffd21f" stroke="#141414" stroke-width="2.6" stroke-linejoin="round"/><circle cx="55" cy="55" r="35" fill="none" stroke="#141414" stroke-width="2"/><text x="55" y="51" text-anchor="middle">품질</text><text x="55" y="73" text-anchor="middle">보증</text></svg><div><b>' + E(nm) + ' 다음을 보증합니다</b><p>' + d.vow.map(i => '<span>' + I('check') + MVOW[i] + '</span>').join('') + '</p></div></section>' : '') + '</div>';
  }
  function star(cx, cy, r, q, n) { let s = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n, l = i % 2 ? q : r; s += (i ? 'L' : 'M') + (cx + Math.sin(a) * l).toFixed(1) + ' ' + (cy - Math.cos(a) * l).toFixed(1); } return s + 'z'; }
  /* ---- C: front page ---- */
  function C(p, d) {
    const gp = isHome(d) ? 0 : d.g;
    const ph = H.photo(p), re = H.restR(d), kw = H.kwP(d), ce = H.certs(d), t = new Date(), day = t.getFullYear() + '년 ' + (t.getMonth() + 1) + '월 ' + t.getDate() + '일 ' + '일월화수목금토'[t.getDay()] + '요일';
    const nn = p.name.length > 2 ? p.name.slice(1) : p.name, all = d.y + gp, w1 = gp ? Math.min(.6, Math.max(.34, d.y / all * .74)) * 100 : 66, w2 = gp ? Math.max(20, 74 - w1) : 0;
    const chart = '<figure class="gr' + (ph ? ' sm' : '') + '"><b>그래프로 본 ' + E(p.name) + ' 씨의 시간</b><div class="bars"><div class="b1" style="width:' + w1 + '%"><strong>' + E(H.yt(d)) + '</strong><span>' + E(jobName(d)) + '</span></div>' + (gp ? '<div class="b2" style="width:' + w2 + '%"><strong>' + gp + '년</strong><span>공백</span></div>' : '') + '<div class="b3"><strong>지금</strong><span>새 출발</span></div></div>' +
     (ph ? '' : '<div class="un"><p style="width:' + w1 + '%">' + E(did3(d).join(', ')) + '</p>' + (gp ? '<p style="width:' + w2 + '%">' + E(re.join(', ')) + '</p>' : '') + '<p>' + E(H.fe(d)) + '</p></div>') + '</figure>';
    const iv = [H.nt(d) ? ['가장 기억에 남는 일은?', H.nt(d) + '.'] : null, ['어떤 일을 맡기면 좋을까?', H.ak(d) + '.'], d.vow.length ? ['일할 때 꼭 지키는 것은?', d.vow.map(i => MVOW[i]).join(', ') + '입니다.'] : null].filter(Boolean);
    return '<div class="sh c"><header><p>부산 여성<br>일자리박람회 특집</p><h3>' + E(nn) + '일보</h3><p>' + E(H.fe(d)) + '<br>지원자 소식</p></header><div class="dt"><span>' + day + '</span><span>사람과 일을 잇는 신문</span><span>1면</span></div>' +
     '<h4 class="hd">' + E(H.head(d)) + '</h4><p class="dk">' + H.mark(H.big(d)) + '</p>' +
     '<div class="cols"><div class="mn">' + (ph ? '<figure class="pt"><span><img src="' + ph + '" alt="' + E(p.name) + '"></span><figcaption>' + E(H.fe(d)) + ' 분야에 지원한 ' + E(p.name) + ' 씨</figcaption></figure>' : chart) + '<div class="ar">' + H.report(p, d).map(x => '<p>' + E(x) + '</p>').join('') + '</div></div>' +
     '<aside><h5>일문일답</h5>' + iv.map(q => '<p class="q">' + q[0] + '</p><p>“' + E(q[1]) + '”</p>').join('') + (ph ? chart : '') + '</aside></div>' +
     (kw.length ? '<section class="kk"><h5>' + E(p.name) + ' 씨의 강점</h5><ol class="r' + (kw.length === 4 ? 2 : 3) + '" style="grid-template-columns:repeat(' + (kw.length === 4 ? 2 : Math.min(3, kw.length)) + ',1fr)">' + kw.map(k => '<li><b>' + E(k[0]) + '</b>' + E(k[1]) + '</li>').join('') + '</ol></section>' : '') +
     '<div class="ad"><div><small>함께 일할 사장님을 찾습니다</small><b>' + E(p.name) + '</b></div><dl><div><dt>희망 분야</dt><dd>' + E(H.fe(d)) + '</dd></div><div><dt>근무 가능 시간</dt><dd>' + E(H.tm(d)) + '</dd></div>' + (ce.length ? '<div><dt>자격</dt><dd>' + E(ce.join(', ')) + '</dd></div>' : '') + '</dl></div></div>';
  }
  return [A, B, C];
}
