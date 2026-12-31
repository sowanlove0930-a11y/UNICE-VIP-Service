/* 계약마다의 특약 목록 (특약 확인과 수정 화면).
   크게 적는 이름은 보고서에 적힌 이름이고, 서류의 이름은 그 아래에 작게 둔다. 같은 보장으로 들어간 특약은 이름을 한 번만 적고 금액을 줄로 나눈다.
   계산은 하지 않는다: 어느 쪽 어느 줄에 들어갔는지는 Report 가 정한 것을 그대로 보여 준다. */
const Riders=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):Rules,RP=N?require('./report.js'):Report,RD=N?require('./ready.js'):Ready,CP=N?require('./compose.js'):Compose;
const num=RD.num,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),flat=t=>String(t).replace(/\s/g,'').toLowerCase();
/* 갈래: 이름과 그림 */
const G=[['암','ca'],['뇌 · 심장','brain'],['수술','op'],['입원 · 간병','hosp'],['치매 · 장기요양','dementia'],['진단 · 치료 · 검사','g_dx'],['상해 · 후유장해','g_op'],['사망','k_life'],['운전 · 배상 · 생활','g_car'],['실손의료비','silson'],['치아 · 반려동물','g_tooth'],['그 밖의 특약','g_etc'],['한 번 더 적힌 줄','k_save']];
const ofItem=i=>i<13?0:i<21?1:i<24?2:i<31?3:i<32?4:9, ofEv={'수술':2,'입원':3,'간병':3,'상해':6,'후유<br>장해':6,'운전':8,'배상':8,'사망':7,'실손':9,'기타':10}, ofList=[5,2,5,3,10,8,10,11], KEYS=R.ITEMS.map(x=>x[0]);
/* 적힌 곳 하나 [쪽, 글, 보험사, 키] → {g 갈래, o 차례, t 이름, k 항목} */
function spot(rep,w){ const [a,b]=String(w[3]||'').split(':'); if(a==='k'){const i=KEYS.indexOf(b);return {g:ofItem(i),o:i,t:R.NAME[b],k:b}} if(a==='e'){const g=ofEv[rep.ev[+b][0]];return {g:g===undefined?11:g,o:100+ +b,t:w[1],k:''}} if(a==='l')return {g:ofList[rep.list[+b].g],o:200+ +b,t:w[1],k:'',hold:rep.list[+b].hold}; return {g:12,o:999,t:'',k:''} }
/* 치료마다 따로 나오는 특약(ev)은 치료 한 가지에 받는 금액을 적는다 */
const won=(r,k,ev)=>{const p=k&&RD.PRE[k]||'';return !(+r.amt)?'가입':ev?RP.EVERY+' '+RP.each1(ev):(/최고/.test(p)?'':p==='연 '&&/최초1회/.test(r.name.replace(/\s/g,''))?'최초 1회 ':p)+RD.man(+r.amt)};
/* 서류 이름에서 마지막 괄호를 떼어 본다: 「질병수술Ⅱ(1-5종)(3종)」 → [「질병수술Ⅱ(1-5종)」, 「3종」] */
const tail=t=>{const m=/^(.*\S)\s*\(([^()]*)\)$/.exec(t)||/^(.*[^\s_])_([^_]+)$/.exec(t);return m?[m[1],m[2]]:[t,'']};
/* 한 계약의 특약을 갈래별 묶음으로. hit = 찾는 말에 맞는지 가리는 함수. 계약이 통째로 갱신되면 특약마다 갱신형이라고 되풀이하지 않는다 */
function blocks(rep,ci,hit){ const c=rep.D.contracts[ci],whole=!!rep.CS[ci].whole,m=new Map(); let n=0;
  c.riders.forEach((r,ri)=>{ const W=rep.where.get(r)||[],S=W.map(w=>({...spot(rep,w),w})),K=S.filter(x=>x.k),A=(K.length?K:S.filter(x=>x.t)).sort((a,b)=>a.o-b.o),no=!A.length,pn=RP.plain(r.name),t=no?pn:[...new Set(A.map(x=>x.t))].join(' · '),x=A[0]||{g:12,o:999};
    if(hit&&!hit(t+r.name+r.std))return; n++; const key=no?'0'+ri:x.g+'|'+t,b=m.get(key)||m.set(key,{g:x.g,o:x.o,t,k:K.length===1?K[0].k:'',hold:S.some(s=>s.hold),at:[],L:[]}).get(key);
    for(const s of S)if(s.w[0]&&!b.at.some(p=>p[0]===s.w[0]))b.at.push(s.w);
    const pk=R.unpack?R.unpack(r,c):null,q=b.k&&!(pk&&pk.length)?R.rules(r,c).find(x=>x[0]===b.k&&x[4]&&x[4].w):null,note=[pk&&pk.length?RP.parted(pk,r.amt):r.base?RP.basis(r,r.amt):'',RP.shares(R.rules(r,c),+r.amt||0),q?`치료마다 1년에 한 번 지급됩니다. 모두 받으면 한 해에 ${RD.man(q[2])}입니다.`:'',r.hand==='add'?'담당자가 더한 특약입니다.':r.hand==='amt'?`서류에는 ${+r.was?RD.man(r.was):'금액 없음'}`:''].filter(Boolean).join(' '),am=won(r,pk&&pk.length?'':b.k,q&&q[4]),ren=!whole&&RP.isRen(r.name),same=b.L.find(q=>q.pn===pn&&q.am===am&&q.std===r.std&&q.ren===ren&&!note&&!q.note);
    if(same)same.n++;else b.L.push({pn,am,v:+r.amt||0,std:r.std,note,ren,n:1,ri,full:r.name}) });
  return {n,L:[...m.values()].sort((a,b)=>a.g-b.g||a.o-b.o)} }
/* 묶음 하나 그리기: 이름과 금액이 한 줄, 그 아래에 서류의 이름과 보고서 쪽 */
const REN='<u class="rn">갱신형</u>',page=b=>`<span class="pgs">${b.at.sort((x,y)=>x[0]-y[0]).map(([p,t,c,k])=>`<button type="button" data-p="${p}" data-k="${k}" data-co="${esc(c)}" aria-label="보고서 ${p}쪽 ${esc(t)} 보기" title="보고서 ${p}쪽에서 보기">${p}쪽</button>`).join('')}</span>`;
function block(b){ const one=b.L.length===1&&b.L[0],sure=b.hold?'<em>확인 필요</em>':'',x=o=>o.n>1?`<small> × ${o.n}</small>`:'',all=b.L.every(o=>o.ren),h=`<h5>${esc(b.t)}${all?REN:''}${sure}</h5>`;
  if(one)return `<li class="rv">${h}<b>${one.am}${x(one)}</b><p>${flat(one.pn)===flat(b.t)?'':`<span title="${esc(one.full)}">${esc(one.pn)}</span>`}${one.note?`<small>${esc(one.note)}</small>`:''}</p>${page(b)}</li>`;
  /* 마지막 괄호나 밑줄 뒤만 다른 이름은 앞부분을 한 번만 적고 들여 쓴다. 혼자인 이름을 먼저 적어, 어느 이름에 딸린 것인지 헷갈리지 않게 한다. 이름이 같은 것은 서류의 분류를 덧붙인다 */
  const C=new Map(); for(const o of b.L){const [f,l]=tail(o.pn),k=f+(l?'(':'');(C.get(k)||C.set(k,[]).get(k)).push({...o,f,l})}
  const twin=o=>b.L.some(q=>q!==o&&q.pn===o.pn&&q.std!==o.std),row=(o,t,s)=>`<li${s?' class="sb"':''}><span title="${esc(o.full)}">${esc(t)}${twin(b.L.find(q=>q.ri===o.ri))?` <i>${esc(o.std)}</i>`:''}${o.ren&&!all?REN:''}${o.note?`<small>${esc(o.note)}</small>`:''}</span><b>${o.am}${x(o)}</b></li>`;
  const part=[...C.values()].map(A=>{ const jong=A.every(o=>/^\d+종$/.test(o.l)); if(jong)A.sort((p,q)=>parseInt(p.l,10)-parseInt(q.l,10));
    if(A.length<2||new Set(A.map(o=>o.pn)).size<2)return [0,A.map(o=>row(o,o.pn)).join('')]; return [1,`<li class="hd">${esc(A[0].f)}</li>`+(jong?`<li class="jo sb">${A.map(o=>`<span>${o.l}<b>${o.am}${x(o)}</b></span>`).join('')}</li>`:A.map(o=>row(o,o.l,1)).join(''))] }).sort((p,q)=>p[0]-q[0]).map(q=>q[1]).join('');
  return `<li class="rv m">${h}${page(b)}<ul>${part}</ul></li>` }
const body=B=>{ let h='',g=-1; for(const b of B.L){ if(b.g!==g){h+=(g<0?'':'</ul></section>')+`<section><h4><i>${CP.icon(G[b.g][1])}</i>${G[b.g][0]}</h4><ul>${b.g===12?'<li class="dup">세부 특약의 금액을 더해 한 번 더 적은 줄이라 보고서에는 세부 특약만 적었습니다.</li>':''}`;g=b.g} h+=block(b) } return h?h+'</ul></section>':'<p class="none">특약이 없는 계약입니다.</p>' };
const day=t=>/^\d{4}\.\d\d$/.test(t)?`${+t.slice(0,4)}년 ${+t.slice(5)}월`:t, prem=c=>c.prem===null?(c.c.no_premium?'표시 없음':'모름'):c.c.paid_up?'납입 완료':num(c.prem)+'원', ico=c=>CP.icon(CP.K7[c.kind]||'k_health');
/* o = {rep, q 찾는 말, wide 넓은 화면인지, on 넓은 화면에서 고른 계약, open 휴대폰에서 펼친 계약들, said 손으로 고친 내용(계약 번호), wait 확인할 것이 남은 계약 번호들} → {html, n 찾은 수} */
function html(o){ const {rep,q}=o,f=q?flat(q):'',said=o.said||(()=>''),wait=o.wait||new Set(),is=i=>o.wide?i===o.on:!!o.open&&o.open.has(i),tag=c=>c.whole?REN:''; let n=0;
  const fact=c=>`<dl>${[['월 보험료',prem(c)],['가입',day(c.start)],['납입',c.payend&&/^\d/.test(c.payend)?day(c.payend)+'까지':c.payend||'–'],['보장',/^\d/.test(c.end)?day(c.end)+'까지':c.end||'–']].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`,fix=i=>`<button type="button" class="mvb" data-fx="${i}">특약 수정</button>`,edit=i=>said(i)?`<p class="ed">${esc(said(i))}</p>`:'';
  if(f){ const L=rep.CS.map((c,i)=>{const own=flat(c.co+c.name).includes(f),B=blocks(rep,i,own?null:t=>flat(t).includes(f));n+=B.n;return B.n?`<article><header><i>${ico(c)}</i><div><h3>${esc(c.co)}${tag(c)}</h3><p>${esc(c.name)}</p></div>${fix(i)}</header>${edit(i)}<div class="gs">${body(B)}</div></article>`:''}).join(''); return {html:L?`<div class="fd">${L}</div>`:'<p class="none">찾는 특약이 없습니다.</p>',n} }
  const key=(c,i)=>`<button type="button" class="wk${is(i)?' on':''}" data-wc="${i}" ${o.wide?'aria-pressed':'aria-expanded'}="${is(i)}"><i>${ico(c)}</i><span><b>${esc(c.co)}${wait.has(i)?'<u title="확인할 것이 있습니다"></u>':''}</b><small>${esc(c.name)}</small></span><em>${prem(c)}<small>특약 ${c.n}개</small></em></button>`;
  const inner=(c,i)=>`${fact(c)}${edit(i)}<div class="gs">${body(blocks(rep,i))}</div>`;
  if(o.wide)return {html:`<div class="wc">${rep.CS.map(key).join('')}</div><div class="wps">${rep.CS.map((c,i)=>`<article class="wp" data-wp="${i}"${is(i)?'':' hidden'}><header><i>${ico(c)}</i><div><h3>${esc(c.co)}${tag(c)}</h3><p>${esc(c.name)}</p></div>${fix(i)}</header>${inner(c,i)}</article>`).join('')}</div>`,n};
  return {html:rep.CS.map((c,i)=>`<div class="wr">${key(c,i)}<article class="wp" data-wp="${i}"${is(i)?'':' hidden'}>${inner(c,i)}<p class="fx">${tag(c)}${fix(i)}</p></article></div>`).join(''),n} }
return {html,blocks,G} })();
if(typeof module!=='undefined')module.exports=Riders;
