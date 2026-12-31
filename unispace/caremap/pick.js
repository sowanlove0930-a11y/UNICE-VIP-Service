/* 자리를 정하지 못한 특약을 담당자가 33가지 가운데 맞는 칸에 넣는다. 고른 칸은 특약에 붙여 두므로(r.pick) 보고서, 발표 화면, 제안서가 모두 같은 규칙으로 다시 계산된다.
   고른 것은 같은 보험사의 이름과 서류 분류가 같은 특약에 모두 적용하고, 언제든 되돌릴 수 있다. */
const Pick=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):Rules,RP=N?require('./report.js'):Report,RD=N?require('./ready.js'):Ready,CK=N?require('./check.js'):Check;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),co=c=>R.SHOW[c.company]||c.company,id=(c,name,std)=>[c,name,std].join('\u0001'),of=(c,r)=>id(co(c),r.name,r.std);
const GR=[['암',RD.ALL.slice(0,13)],['뇌 · 심장',RD.ALL.slice(13,21)],['공통',RD.ALL.slice(21)]];
/* ---------- 지급 조건 ---------- */
/* 칸마다 자주 쓰는 조건. 계산 규칙이 아는 말과 같은 말로 적는다 */
const COND={ca:['고액암','특정암'],brain:['뇌졸중','뇌출혈','뇌경색','뇌동맥류 등'],heart:['급성심근경색','협심증 등'],ca_op:['로봇수술 시','상급종합병원 수술 시'],target:['치료 1회당'],chemo:['치료 1회당'],radio:['치료 1회당'],ca_main:[R.TREAT,'상급종합병원 치료 시','치료 1회당'],ca_np:[R.TREAT,'비급여 표적항암 치료 시','로봇수술 시'],bh_main:[R.TREAT,'중환자실 입원 시','상급종합병원 치료 시'],bh_op:['중대한 수술 시','로봇수술 시'],op:['로봇수술 시','상급종합병원 수술 시'],op_n:['로봇수술 시'],op_grade:['로봇수술 시'],hosp:['상급종합병원 입원 시','중환자실 입원 시'],carer:['요양병원 입원 시','181일째부터'],ward:['상급종합병원 입원 시','181일째부터'],dementia:['재가급여 이용 시','시설 입소 시','장기요양 생활자금'],silson:['상해 의료비만','질병 의료비만'],ca_out:['상급종합병원 통원 시']};
const ACT={'진단 시':'진단 시','수술 1회':'수술 시','치료 시':'치료 시','연 1회':'치료 시','연간 한도':'치료 시','통원 1회':'통원 시','통원 1일':'통원 시','1일':'입원 시','최고액':'수술 시'},unit=Object.fromEntries(R.ITEMS.map(x=>[x[0],x[3]]));
/* 이름에 적힌 조건: 로봇수술, 상급종합병원처럼 특약 이름만 보아도 알 수 있는 것 */
function hints(name){ const n=String(name).replace(/\s/g,''),o=[],m=/(\d+)일이상/.exec(n); if(/로봇/.test(n))o.push('로봇수술 시'); if(m)o.push(m[1]+'일 이상 입원 시'); return o }
const conds=(ks,name)=>[...new Set([...hints(name),...ks.flatMap(k=>COND[k]||[])])].slice(0,6);
/* 적은 말을 「…할 때」 모양으로 맞춘다: 로봇수술 → 로봇수술 시 */
function clean(ks,t){ t=String(t||'').replace(/[()[\]<>|]/g,' ').replace(/\s+/g,' ').trim().slice(0,24); if(!t)return ''; const x=t.replace(/\s*(?:진단\s*)?(?:시|때|경우)$/,'').trim(); if(R.NARROW.includes(x))return x; if(R.NARROW.includes(t))return t;
  if(/만$|째부터$|1회당$|연 1회$|생활자금$|합계$/.test(t))return t; if(/(시|때|경우)$/.test(t)&&t.length>2)return t.replace(/\s*(시|때|경우)$/,' 시'); if(/(진단|수술|치료|입원|통원|판정|등록|이용|입소|사용|발생|시술)$/.test(t))return t+' 시'; return t+' '+(ks[0]==='dementia'?'판정 시':ACT[unit[ks[0]]]||'시') }
/* ---------- 고른 것을 서류에 붙이기 ---------- */
/* 받는 금액의 비율: 1 = 적힌 금액 그대로, 0.01 = 적힌 금액(가입금액)의 1% */
const rated=(x,p)=>{ const b=x.base||+x.amt||0; if(p&&p.rate&&p.rate<1)Object.assign(x,{amt:R.cut1(b*p.rate),base:b,rate:p.rate}); return x }, unrate=x=>{ if(x.pick&&x.pick.rate<1){x.amt=x.base;delete x.base;delete x.rate} return x };
const pack=p=>Object.assign({ks:p.ks.slice(),cond:p.cond||''},p.rate?{rate:p.rate}:{}), base=r=>r.base||+r.amt||0;
/* picks = {id: {ks, cond, rate}} (id = 보험사 · 이름 · 서류 분류). 바뀐 계약만 새로 만들어, 앞서 만든 계산과 섞이지 않게 한다 */
/* r.sure = 대표가 확인한 특약명(learn.js). 담당자가 고른 것이 없으면 그것으로 둔다 */
const paid=r=>r.base&&!(r.sure&&r.sure.rate<1),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function put(doc,picks){ let n=0; const contracts=doc.contracts.map(c=>{ let ch=false; const wait=new Set(c.riders.map(r=>[of(c,r),r]).filter(([id,r])=>{const q=picks[id];return q&&!q.rate&&q.ks[0]!=='skip'&&!paid(r)&&(R.big(q.ks,base(r))||R.bundle(r.name))}).map(x=>x[0])),riders=c.riders.map(r=>{ const id=of(c,r),p=wait.has(id)?null:picks[id],was=r.pick,q=p||r.sure; if(p)n++; if(!q&&!was)return r; if(q&&was&&same(q,was))return r; ch=true; const x=unrate(Object.assign({},r)); if(q)rated(x,q).pick=pack(q); else delete x.pick; return x }); return ch?Object.assign({},c,{riders}):c }); return {doc:Object.assign({},doc,{contracts}),n} }
/* 담당자가 따로 고른 것인지 (대표가 확인한 그대로면 아니다) */
const mine=r=>!!r.pick&&!(r.sure&&same(pack(r.pick),pack(r.sure)));
const keep=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,p])=>k.split('\u0001').length===3&&p&&Array.isArray(p.ks)&&p.ks.length>0&&p.ks.every(x=>x==='skip'||R.NAME[x])).map(([k,p])=>[k,Object.assign({ks:p.ks.slice(0,6),cond:String(p.cond||'').slice(0,24)},p.rate>0&&p.rate<=1?{rate:+p.rate}:{})]));
/* 규칙이 지금 넣어 둔 칸 (이미 표에 들어간 특약의 칸을 바꿀 때 처음 모습) */
function now(r,c){ const L=R.rules(r,c),A=L.filter(x=>R.NAME[x[0]]); if(A.length&&A[0][5]!==undefined)return {ks:[A[0][0]],cond:A[0][3]||''}; if(R.unpack(r,c))return {ks:[...new Set(A.map(x=>x[0]))],cond:''}; return A.length?{ks:[...new Set(A.map(x=>x[0]))],cond:(A.find(x=>x[3]&&x[3]!=='같은 특약의 다른 금액')||[])[3]||(A.some(x=>x[4]&&x[4].w)?R.TREAT:'')}:L[0]&&L[0][0]==='skip'?{ks:['skip'],cond:''}:null }
const where=p=>!p?'':p.ks[0]==='skip'?'표에 넣지 않음':p.ks.map(k=>R.NO[k]+' '+R.NAME[k]).join(', ');
/* ---------- 고르는 창 ---------- */
/* o = {co, pn 상품, name, std, amt, n, sel:{ks,cond}, had 되돌릴 것이 있는지} */
const won=a=>+a?RD.man(+a):'',pct=r=>+(r*100).toFixed(2)+'%';
/* 서류의 금액이 고른 칸에 견주어 너무 크면 받는 금액을 묻는다. 고르기 전에는 넣을 수 없다 */
const asks=o=>o.sel.ks[0]!=='skip'&&(R.big(o.sel.ks,o.amt)||R.bundle(o.name)),ready=o=>o.sel.ks.length>0&&(!asks(o)||o.sel.rate>0),RT=[.01,.1,1];
const money=o=>{ if(!asks(o))return ''; const a=+o.amt,r=o.sel.rate,pk=R.bundle(o.name),RQ=pk?[1]:RT,own=r&&!RQ.includes(r); return `<section class="pkc"><h3>실제로 받는 금액이 얼마입니까?</h3><p class="pkn">서류에 적힌 ${won(a)}은 ${pk?'여러 보장을 더한 금액일':'가입금액일'} 수 있습니다. 증권이나 약관에서 확인해 주십시오.</p><div class="pks">${RQ.map(x=>`<button type="button" data-rt="${x}" aria-pressed="${r===x}" class="${r===x?'on':''}">${x<1?`${won(R.cut1(a*x))} (가입금액의 ${pct(x)})`:`${won(a)} 그대로`}</button>`).join('')}</div><label class="${own?'on':''}"><span>직접 적기</span><input data-ra inputmode="text" maxlength="12" autocomplete="off" placeholder="예: 60" value="${own?RD.num(R.cut1(a*r)):''}"><span>만원</span></label></section>` };
function body(o){ const g=CK.guess(o.name,o.std),S=[...new Set([...(o.first||[]).filter(k=>k!=='skip'),...g.m,...g.s])],on=k=>o.sel.ks.includes(k),chip=(k,big)=>`<button type="button" data-pk="${k}" aria-pressed="${on(k)}" class="${on(k)?'on':''}">${big?`<i>${R.NO[k]}</i>`:''}${R.NAME[k]}</button>`,skip=o.sel.ks[0]==='skip',ks=o.sel.ks.filter(k=>k!=='skip'),C=conds(ks,o.name),own=o.sel.cond&&!C.includes(o.sel.cond);
  return `${S.length?`<section><h3>이름으로 짐작한 특약명</h3><div class="pks">${S.map(k=>chip(k,1)).join('')}</div></section>`:''}
<details${S.length&&(!ks.length||ks.every(k=>S.includes(k)))&&!skip?'':' open'}><summary>33가지에서 고르기</summary>${GR.map(([t,A])=>`<section><h3>${t}</h3><div class="pks sm">${A.map(k=>chip(k)).join('')}</div></section>`).join('')}<div class="pks sm"><button type="button" data-pk="skip" aria-pressed="${skip}" class="out${skip?' on':''}">33가지 밖의 특약 (특약별 안내에만 적기)</button></div></details>
${ks.length&&!o.plain?`<section class="pkc"><h3>언제 지급됩니까?</h3><div class="pks"><button type="button" data-cd="" aria-pressed="${!o.sel.cond}" class="${o.sel.cond?'':'on'}">조건 없음</button>${C.map(t=>`<button type="button" data-cd="${esc(t)}" aria-pressed="${o.sel.cond===t}" class="${o.sel.cond===t?'on':''}">${esc(t)}</button>`).join('')}</div><label class="${own?'on':''}"><span>직접 적기</span><input data-ct maxlength="24" autocomplete="off" placeholder="예: 로봇수술 시" value="${own?esc(o.sel.cond):''}"></label></section>`:''}${money(o)}` }
/* o.one: 이 계약에만 적용한다 (서류에 묶음 이름만 온 특약은 다른 고객의 같은 이름과 내용이 다를 수 있다) */
function html(o){ return `<div class="pkw"><div class="pkh"><div><h2>${o.t||'맞는 특약명 고르기'}</h2></div><button type="button" class="x" aria-label="닫기">×</button></div><div class="pkb">
<div class="pkr"><b>${esc(o.co)}</b><small>${esc(RP.noname(o.pn||''))}</small><p>${esc(RP.noname(o.name))}</p><em>${won(o.amt)}${o.n>1?` · ${o.n}개`:''}</em><small>${o.one?'이 계약의 특약 하나만 바꿉니다.':'서류의 분류: '+esc(o.std)}</small></div>
${body(o)}
</div><div class="pkf"><p>${foot(o)}</p>${o.had?'<button type="button" class="ghost" data-pu>되돌리기</button>':''}<button type="button" class="navy" data-po${ready(o)?'':' disabled'}>${o.go||'넣기'}</button></div></div>` }
/* 지급 조건을 읽는 말로 */
const when=c=>/ 시$/.test(c)?c+'에만 지급':/(생활자금|합계)$/.test(c)?c+'으로 지급':/(만|째부터|1회당|연 1회)$/.test(c)?c+' 지급':c+'일 때만 지급';
const foot=o=>{const ks=o.sel.ks,r=o.sel.rate;return ks[0]==='skip'?(o.plus?'':'표에서 빼고 ')+'특약별 청구 안내에 이름과 금액을 적습니다.':ks.length?esc(ks.map(k=>R.NO[k]+' '+R.NAME[k]).join(', '))+(asks(o)?`<small>${r?won(R.cut1(o.amt*r))+'으로 넣습니다.':'실제로 받는 금액을 고르십시오.'}</small>`:'')+(o.sel.cond?`<small>${esc(when(o.sel.cond))}</small>`:''):'두 가지에 모두 해당하면 둘 다 누르십시오.'};
/* 창 안을 눌렀을 때 고른 것을 바꾼다. 바뀌면 true */
function press(o,t){ const k=t.closest('[data-pk]'),c=t.closest('[data-cd]'),m=t.closest('[data-rt]'),s=o.sel; if(m){s.rate=+m.dataset.rt;return true} if(k){const v=k.dataset.pk;if(v==='skip')s.ks=s.ks[0]==='skip'?[]:['skip'];else{s.ks=s.ks.filter(x=>x!=='skip');s.ks=s.ks.includes(v)?s.ks.filter(x=>x!==v):s.ks.concat(v).sort((a,b)=>R.NO[a]-R.NO[b])}if(!s.ks.length||s.ks[0]==='skip')s.cond='';if(!asks(o))delete s.rate;return true} if(c){s.cond=c.dataset.cd;return true} return false }
/* 받는 금액을 직접 적을 때: 적힌 금액에 대한 비율로 바꿔 둔다. 같은 특약의 다른 가입금액에도 맞게 쓰인다 */
function typed(o,v){ const a=+String(v||'').replace(/[,\s]|만원?$/g,''); if(a>0&&a<=+o.amt)o.sel.rate=a/o.amt; else delete o.sel.rate; return !!o.sel.rate }
/* 창에서 고른 것을 저장할 모양으로 */
const sel=o=>Object.assign({ks:o.sel.ks.slice(),cond:o.sel.cond||''},asks(o)&&o.sel.rate?{rate:o.sel.rate}:{});
/* 창(d)을 움직인다. get = 지금 고르는 것, done(고른 것, 되돌리기를 누르면 null). 창을 다시 그리는 함수를 돌려준다. 결과 화면과 접수함이 함께 쓴다 */
function wire(d,get,done){ const $=q=>d.querySelector(q),say=()=>{$('.pkf p').innerHTML=foot(get())},paint=()=>{const b=$('.pkb'),y=b?b.scrollTop:0,q=$('details'),op=q&&q.open;d.innerHTML=html(get());if(op)$('details').open=true;$('.pkb').scrollTop=y};
  d.addEventListener('click',e=>{const t=e.target,o=get();if(t===d||t.closest('.x'))return d.close();if(t.closest('[data-po]'))return ready(o)&&done(sel(o));if(t.closest('[data-pu]'))return done(null);if(press(o,t))paint()});
  d.addEventListener('input',e=>{ const o=get(),m=e.target.closest('[data-ra]'),i=e.target.closest('[data-ct]'),off=(q,f)=>d.querySelectorAll(q).forEach(b=>{const on=f(b);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
    if(m){const ok=typed(o,m.value);off('[data-rt]',()=>false);m.closest('label').classList.toggle('on',ok);$('[data-po]').disabled=!ready(o);say()} else if(i){const c=o.sel.cond=clean(o.sel.ks,i.value);off('[data-cd]',b=>b.dataset.cd===c);i.closest('label').classList.toggle('on',!!c);say()} });
  d.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('[data-ct],[data-ra]')){e.preventDefault();e.target.blur()}});
  return paint }
/* ---------- 보내는 글: 고객 이름은 넣지 않는다 ---------- */
const text=L=>[`케어맵 확인 특약 ${L.length}건`,...L.map((x,i)=>[`${i+1}. ${x.co}${x.pn?` / ${RP.noname(x.pn)}`:''}`,`특약: ${RP.noname(x.name)}${x.amt?' '+won(x.amt):''}`,`서류 분류: ${x.std}`,`고른 특약명: ${x.pick?where(x.pick)+(x.pick.cond?` (${x.pick.cond})`:'')+(x.pick.rate?` · 받는 금액 ${won(R.cut1(x.amt*x.pick.rate))}`:''):'아직 고르지 않음'}`].join('\n'))].join('\n\n');
return {id,of,put,mine,unrate,keep,now,where,conds,clean,html,body,foot,when,press,text,won,GR,pct,rated,pack,base,asks,ready,typed,sel,wire} })();
if(typeof module!=='undefined')module.exports=Pick;
