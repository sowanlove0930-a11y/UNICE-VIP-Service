/* 케어맵 특약 접수함. FP가 보낸 특약을 대표가 확인하면 모든 FP의 케어맵에 그 특약명으로 들어간다.
   넓은 화면은 왼쪽에 목록, 오른쪽에 한 건. 좁은 화면은 카드로 이어서 보여 준다. 고객 이름은 처음부터 들어오지 않는다. */
if(self.UNI){
'use strict';
const $=id=>document.getElementById(id),R=Rules,esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=v=>Number(v).toLocaleString('en-US'),wide=matchMedia('(min-width:1000px)'),MAIN=$('main');
const GR={ask:'확인할 특약',new:'처음 보는 특약',etc:'그 밖의 접수',done:'확인한 특약'};
let D=null,tab='ask',cur='',err='',q='',more=40,at=0;
const all=()=>D?[...D.wait,...D.done]:[],rows=t=>!D?[]:t==='done'?D.done:D.wait.filter(x=>x.g===t),cnt=t=>t==='done'&&D?Math.max(D.doneN,D.done.length):rows(t).length;
const shown=()=>{const L=rows(tab),w=q.replace(/\s/g,'').toLowerCase();return w?L.filter(x=>(x.co+x.pn+x.name+title(x)).replace(/\s/g,'').toLowerCase().includes(w)):L};
/* ---------- 읽는 말 ---------- */
const last=s=>{const c=String(s).replace(/[^가-힣0-9]+$/,'').slice(-1),n=c.charCodeAt(0)-44032;return n>=0?n%28>0:/[013678]/.test(c)},ul=s=>last(s)?'을':'를',nm=k=>k==='skip'?'33가지 밖의 특약':R.NAME[k]||k;
const name=d=>d.to.map(nm).join(', '),said=d=>`「${name(d)}${d.cond?` (${d.cond})`:''}」`,day=t=>{const m=/^(\d+)-(\d+)-(\d+) (\d+:\d+)/.exec(t||'');return m?`${+m[2]}월 ${+m[3]}일 ${m[4]}`:''},dot=t=>{const m=/^\d+-(\d+)-(\d+)/.exec(t||'');return m?`${+m[1]}. ${+m[2]}.`:''};
/* 케어맵이 서류에서 멈췄을 때 FP가 보낸 것: 고쳐야 그 서류를 쓸 수 있으므로 확인할 것의 맨 위에 둔다. 첫 줄은 「멈춘 서류: 까닭」 */
const halt=x=>x.t==='고침'&&/^멈춘 서류/.test(x.text||x.name),why1=x=>String(x.text||x.name).split('\n')[0].replace(/^멈춘 서류:?\s*/,''),rest=x=>String(x.text||'').split('\n').slice(1).join('\n').trim();
/* 멈춘 서류의 글: 앞의 두 묶음 = 어떤 서류가 왜 멈췄는지, 그 뒤 = 그 계약에서 읽은 줄 모두 (고칠 때만 보므로 접어 둔다) */
const told=x=>{const B=rest(x).split(/\n\s*\n/),more=B.slice(2).join('\n\n');return `<p class="lead">${esc(why1(x))}</p><pre>${esc(B.slice(0,2).join('\n\n'))}</pre>${more?`<details class="rd"><summary>서류에서 읽은 내용 보기</summary><pre>${esc(more)}</pre></details>`:''}`};
const from=x=>(x.by[0]&&x.by[0].n?x.by[0].n+' ':'')+'FP',title=x=>x.t==='계약'?x.pn||'상품 이름 없음':halt(x)?'멈춘 서류':x.t==='고침'?'직접 고친 특약':x.name;
/* 돈은 숫자를 크게, 단위를 작게 */
const money=a=>{a=+a;if(!a)return '';const e=Math.floor(a/10000),m=Math.round(a%10000*10)/10;return (e?`${num(e)}<i>억${m?'':'원'}</i>`:'')+(m?`${e?' ':''}${num(m)}<i>만원</i>`:'')};
const lg=h=>h.replace(/<[^>]*>/g,'').length>8?' lg':'';
/* ---------- 같은 뜻인지: 서버(_cmSame)와 같게 견준다 ---------- */
const same=(a,b)=>!!a&&!!b&&a.to.slice().sort().join()===b.to.slice().sort().join()&&(a.cond||'')===(b.cond||'')&&(!a.rate||!b.rate||Math.abs(a.rate-b.rate)<1e-7);
/* 고른 것들을 뜻이 같은 것끼리 모은다: {d 고른 것, who FP 이름들, auto 케어맵이 저절로 넣음, cl Claude, was 앞서 확인함} */
function views(x){ const O=[],to=d=>{let o=O.find(o=>same(o.d,d));if(!o)O.push(o={d:{to:d.to.slice(),cond:d.cond||'',rate:+d.rate||0},who:[],auto:[]});else if(!o.d.rate&&d.rate)o.d.rate=+d.rate;return o};
  for(const b of x.by)if(b.by==='fp'&&b.to.length)to(b).who.push(b.n); for(const b of x.by)if(b.by==='auto'&&b.to.length)to(b).auto.push(b.n); if(x.dec)to(x.dec).was=true; if(x.hint)to(x.hint).cl=true;
  return O.sort((a,b)=>b.who.length-a.who.length||!!b.cl-!!a.cl||b.auto.length-a.auto.length) }
/* 「확인」을 누르면 들어갈 것. 의견이 갈리면 null */
const pick=x=>{if(x.st!=='대기')return x.dec||null;const O=views(x);return O.length===1?O[0].d:null},split=x=>x.st==='대기'&&views(x).length>1;
/* 그 특약명으로 들어갈 때 받는 금액: {h 큰 숫자, t 작은 글}. 패키지는 케어맵이 보장마다 나눠 넣는다 */
function pays(x,d,big){ if(d.to[0]==='skip')return {h:'',t:'특약별 청구 안내에만 적습니다.'}; if(!x.amt)return {h:'',t:'서류에 금액이 없습니다.'}; if(R.bundle(x.name)&&!d.rate)return {h:'',t:'보장마다 나눠 넣습니다.'}; if(d.rate&&d.rate<1)return {h:money(R.cut1(x.amt*d.rate)),t:(big?'가입금액의 ':`${Ready.man(x.amt)}의 `)+Pick.pct(d.rate)}; return {h:money(x.amt),t:''} }
/* 서류의 금액이 가입금액으로 보이는데 받는 금액을 모르면 먼저 물어야 한다 (저절로 넣은 것과 같을 때는 케어맵이 이미 셈을 안다) */
const needs=(x,d)=>!d.rate&&!views(x).some(o=>o.auto.length&&same(o.d,d))&&Pick.asks({sel:{ks:d.to},amt:x.amt,name:x.name});
const orb=(ks,c='')=>`<span class="orb${ks[0]==='skip'?' q':''}${c}">${ks[0]==='skip'?'<i>–</i>':`<svg viewBox="0 0 48 48" aria-hidden="true">${Icons[ks[0]]||''}</svg>`}</span>`,orbs=ks=>ks.length<2?orb(ks):`<span class="orbs n${Math.min(ks.length,3)}">${ks.slice(0,3).map(k=>orb([k])).join('')}</span>`;
const ARR='<svg viewBox="0 0 56 20" fill="none" stroke="#B5A8A4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 10H53M45 2.5L53.5 10L45 17.5"/></svg>';
/* ---------- FP가 고른 것과 Claude 의견 ---------- */
function fps(x){ const P=x.by.filter(b=>b.by==='fp'&&b.to.length),A=x.by.filter(b=>b.by==='auto'),N=x.by.length-P.length-A.length,O=views(x).filter(o=>o.who.length),who=x.by.map(b=>b.n).filter(Boolean);
  if(!P.length)return {t:A.length?'케어맵이 넣은 특약명':'FP가 고른 특약명',s:A.length?`이름을 보고 ${said(A[0])}${ul(name(A[0]))} 저절로 넣었습니다.`:'고르지 않고 보냈습니다.',who};
  const one=O.length===1,s=one?`${x.by.length===1?'':P.length===x.by.length?`${P.length}명 모두 `:`FP ${P.length}명이 `}${said(O[0].d)}${ul(name(O[0].d))} 골랐습니다.`:O.map(o=>`${o.who.length}명은 ${said(o.d)}`).join(', ')+`${ul(name(O[O.length-1].d))} 골랐습니다.`;
  return {t:'FP가 고른 특약명',s:s+(N?` ${N}명은 고르지 않았습니다.`:''),who} }
const link=x=>x.url&&/^https:\/\/[^\s"'<>]+$/.test(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">자료 보기</a>`:'';
const claude=x=>x.say?esc(x.say)+link(x):x.hint?`${said(x.hint)}${last(name(x.hint))?'이':'가'} 맞다고 봅니다.${link(x)}`:'';
const tag=x=>x.st!=='대기'?[dot(x.at),'']:x.t!=='특약'?[`FP ${x.by.length||1}명`,'']:split(x)?['의견 다름','two']:x.g==='new'?[pick(x)?name(pick(x)):'','nm']:[`FP ${x.by.length||1}명`,''];
/* ---------- 넓은 화면 ---------- */
const row=x=>{const [t,c]=tag(x);return `<button type="button" class="row${x.k===cur?' on':''}" data-k="${x.k}"${x.k===cur?' aria-current="true"':''}><small>${esc(x.co||from(x))}</small><b>${esc(title(x))}</b><em class="${c}">${esc(t)}</em></button>`};
const sure=()=>tab==='new'?rows('new').filter(x=>x.hint&&pick(x)):[];
const bulk=()=>{const n=sure().length;return n>1?`<button type="button" class="bulk" data-a="all">Claude가 맞다고 본 ${n}건 모두 확인</button>`:''},find=()=>rows(tab).length>12?`<label class="fq"><span class="sr">보험사나 특약 이름 찾기</span><input id="q" type="search" autocomplete="off" placeholder="보험사나 특약 이름 찾기" value="${esc(q)}"></label>`:'';
const tabs=()=>`<nav class="tabs" aria-label="다른 목록">${Object.keys(GR).filter(t=>t!==tab&&(cnt(t)||t==='ask')).map(t=>`<button type="button" data-t="${t}">${GR[t]} <i>${num(cnt(t))}건</i></button>`).join('')}</nav>`;
function detail(x){ if(!x)return `<div class="none"><span class="orb"><svg viewBox="0 0 48 48"><path d="M14 25l7 7 13-15"/></svg></span><h2>${q?'찾는 특약이 없습니다.':tab==='ask'?'확인할 특약이 없습니다.':'모두 확인하셨습니다.'}</h2><p>${tab==='ask'&&!q?'FP가 접수함으로 보내면 여기에 모입니다.':''}</p></div>`;
  const F=fps(x),done=x.st!=='대기',d=pick(x),dl=[]; let mid='',b='',p='';
  if(x.t==='계약'){ mid=`<p class="lead">서류에 특약 이름이 없어 증권을 봐야 하는 계약입니다.</p><ul class="rl">${(x.riders||[]).map(r=>`<li><span>${esc(r.name)}</span><b>${r.amt?Ready.man(r.amt):'금액 없음'}</b></li>`).join('')}</ul>`; dl.push(['보낸 FP',esc(F.who.join(', '))]) }
  else if(x.t==='고침'){ mid=halt(x)?told(x):`<p class="lead">FP가 증권을 보고 직접 고친 내용입니다.</p><pre>${esc(x.text||x.name)}</pre>`; dl.push(['보낸 FP',esc(F.who.join(', '))]) }
  else{ if(split(x)&&!d)mid=`<p class="ask">${opinion(x)}</p>${opts(x)}`; else if(d){const m=pays(x,d,true);mid=`<div class="flow"><div class="from"><p>서류의 금액</p><div class="num${lg(money(x.amt))}">${money(x.amt)||'없음'}</div></div>${ARR}<div class="to n${Math.min(d.to.length,3)}">${orbs(d.to)}<p>${esc(name(d))}${d.cond?`<small>${esc(Pick.when(d.cond))}</small>`:''}</p><div>${m.h?`<div class="num${lg(m.h)}">${m.h}</div>`:''}<small>${esc(m.t)}</small></div></div></div>`}
    else mid=`<div class="flow"><div class="from"><p>서류의 금액</p><div class="num${lg(money(x.amt))}">${money(x.amt)||'없음'}</div></div>${ARR}<div class="to no"><span class="orb q"><i>?</i></span><p>아직 고르지 않음</p><div><small>FP가 고르지 않고 보냈습니다.</small></div></div></div>`;
    if(!done&&x.dec)dl.push(['앞서 확인한 것',`${said(x.dec)}<small>${day(x.at)}에 확인하셨고, 지금도 이대로 적용됩니다.</small>`]); if(done)dl.push(['확인한 때',day(x.at)]); dl.push([F.t,`${esc(F.s)}${F.who.length?`<small>${esc(F.who.slice(0,12).join(', '))}${F.who.length>12?` 외 ${F.who.length-12}명`:''}</small>`:''}`]); dl.push(['Claude 의견',claude(x)||'<span class="mu">아직 적지 않았습니다.</span>']) }
  if(done){ if(x.t==='특약'&&x.st==='확인')b=`<button type="button" class="sub" data-a="pick">특약명 바꾸기</button>`; if(x.undo)b+='<button type="button" class="sub" data-a="undo">되돌리기</button>'; p=x.t!=='특약'?'':x.st==='반영'?'케어맵의 규칙에 넣었습니다.':'지금 모든 FP의 케어맵에 적용되고 있습니다.' }
  else if(x.t!=='특약'){b='<button type="button" class="go" data-a="ok">확인</button>';p='확인을 누르면 확인한 목록으로 옮깁니다.'}
  else if(d){b='<button type="button" class="go" data-a="ok">확인</button><button type="button" class="sub" data-a="pick">특약명 바꾸기</button>';p='확인을 누르면 모든 FP의 케어맵에 바로 적용됩니다.'}
  else if(split(x)){b='<button type="button" class="sub" data-a="pick">다른 특약명 고르기</button>';p='누르시면 모든 FP의 케어맵에 바로 적용됩니다.'}
  else{b='<button type="button" class="go" data-a="pick">특약명 고르기</button>';p='고르시면 모든 FP의 케어맵에 바로 적용됩니다.'}
  return `<div class="scr" tabindex="-1"><p class="co">${esc(x.co||from(x))}${x.pn&&x.t==='특약'?`<i>${esc(x.pn)}</i>`:''}</p><h2>${esc(title(x))}</h2>${mid}<dl class="why">${dl.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div><div class="btns">${b}${p?`<p>${p}</p>`:''}</div>` }
/* 의견이 갈린 까닭을 한 줄로 */
const opinion=x=>{const O=views(x),f=O.filter(o=>o.who.length);return f.length>1?'FP마다 고른 특약명이 다릅니다. 맞는 것을 누르십시오.':x.dec&&!same(x.dec,(f[0]||O[0]).d)?'앞서 확인한 것과 다르게 골랐습니다. 맞는 것을 누르십시오.':O.some(o=>o.cl&&!o.who.length)?'Claude 의견이 다릅니다. 맞는 것을 누르십시오.':'케어맵이 넣은 것과 FP가 고른 것이 다릅니다. 맞는 것을 누르십시오.'};
const opts=x=>`<div class="opt">${views(x).slice(0,6).map((o,i)=>{const m=pays(x,o.d),w=[o.who.length?`FP ${o.who.length}명`:'',o.was?'앞서 확인':'',!o.who.length&&o.auto.length?'케어맵이 넣음':'',o.cl?'Claude 의견':''].filter(Boolean).join(' · ');return `<button type="button" data-o="${i}">${orbs(o.d.to)}<b>${esc(name(o.d))}</b>${o.d.cond?`<small>${esc(Pick.when(o.d.cond))}</small>`:''}${o.d.rate&&o.d.rate<1&&m.h?`<small>${esc(Ready.man(R.cut1(x.amt*o.d.rate)))} (${esc(m.t)})</small>`:''}<small>${w}</small></button>`}).join('')}</div>`;
/* ---------- 좁은 화면 ---------- */
function card(x){ const done=x.st!=='대기',d=x.t==='특약'?pick(x):null,F=fps(x),c=claude(x); let mid='',b='',s='';
  if(x.t==='계약'){mid=`<ul class="rl">${(x.riders||[]).slice(0,40).map(r=>`<li><span>${esc(r.name)}</span><b>${r.amt?Ready.man(r.amt):'금액 없음'}</b></li>`).join('')}</ul>`;s=`<p class="say">증권을 봐야 하는 계약입니다. ${esc(F.who.join(', '))} FP가 보냈습니다.</p>`} else if(x.t==='고침'){mid=halt(x)?told(x):`<pre>${esc(x.text||x.name)}</pre>`;s=`<p class="say">${esc(F.who.join(', '))} FP가 ${halt(x)?'보냈습니다':'직접 고친 내용입니다'}.</p>`}
  else{ if(split(x)&&!d)mid=`<p class="ask">${opinion(x)}</p>${opts(x)}`; else if(d){const m=pays(x,d);mid=`<div class="mv${d.to.length>1?' many':''}">${orbs(d.to)}<p>${esc(name(d))}</p><small>${esc([d.cond?Pick.when(d.cond):'',m.t].filter(Boolean).join(' · '))}</small><div class="num${lg(m.h)}">${m.h}</div></div>`} else mid=`<div class="mv no"><span class="orb q"><i>?</i></span><p>아직 고르지 않음</p><small>FP가 고르지 않고 보냈습니다.</small><div class="num${lg(money(x.amt))}">${money(x.amt)}</div></div>`;
    const P=x.by.filter(b=>b.by==='fp').length; s=(done?`<p class="say">${day(x.at)}에 확인하셨습니다.${x.st==='반영'?' 케어맵의 규칙에 넣었습니다.':''}</p>`:!d&&!split(x)?'':split(x)?'':`<p class="say">${P?P===1&&x.by.length===1?`${esc(F.who[0]||'')} FP가 골랐습니다.`:P===x.by.length?`FP ${P}명이 모두 이 특약명을 골랐습니다.`:`FP ${P}명이 이 특약명을 골랐습니다.`:x.hint&&!x.by.some(b=>b.by==='auto')?'FP가 고르지 않아 Claude가 골랐습니다.':'케어맵이 이름을 보고 넣었습니다.'}</p>`)+(c&&!done?`<p class="say${d?'':' w'}">${d?'<b>Claude 의견</b> ':''}${c}</p>`:'')+(!done&&x.dec?`<p class="say">앞서 확인한 ${said(x.dec)}${ul(name(x.dec))} 지금도 쓰고 있습니다.</p>`:'') }
  if(done)b=(x.t==='특약'&&x.st==='확인'?'<button type="button" class="sub" data-a="pick">특약명 바꾸기</button>':'')+(x.undo?'<button type="button" class="sub" data-a="undo">되돌리기</button>':''); else if(x.t!=='특약')b='<button type="button" class="go wide1" data-a="ok">확인</button>'; else if(d)b='<button type="button" class="go" data-a="ok">확인</button><button type="button" class="sub" data-a="pick">특약명 바꾸기</button>'; else b=split(x)?'<button type="button" class="sub wide1" data-a="pick">다른 특약명 고르기</button>':'<button type="button" class="go wide1" data-a="pick">특약명 고르기</button>';
  return `<article class="card" data-k="${x.k}"><small>${esc(x.co||from(x))}</small><h2>${esc(title(x))}</h2>${mid}${s}${b?`<div class="bt${done?' two':''}">${b}</div>`:''}</article>` }
/* ---------- 그리기 ---------- */
const ERR={login:['다시 로그인해 주십시오.','유니스페이스 로그인을 확인하지 못했습니다.','다시 확인'],old:['접수함 서버가 아직 열리지 않았습니다.','서버 파일을 새 버전으로 배포하신 뒤에 열립니다.','다시 불러오기'],net:['불러오지 못했습니다.','인터넷 연결을 확인하고 다시 눌러 주십시오.','다시 불러오기']};
const count=()=>`<p class="big">${num(cnt(tab))}<i>건<span> ${tab==='ask'&&D.wait.some(halt)?'확인할 것':GR[tab]}</span></i></p>`;
let seenK='';
function draw(){ const box=MAIN.querySelector('.rows'),y=box?box.scrollTop:0,sc=MAIN.querySelector('.scr'),y2=sc?sc.scrollTop:0,L=shown(),A=document.activeElement,f=A&&A.id==='q'?[A.selectionStart]:null; document.title=(D&&cnt('ask')?`(${cnt('ask')}) `:'')+'케어맵 특약 접수함';
  if(err&&!D){const [a,b,c]=ERR[err]||['불러오지 못했습니다.',err,'다시 불러오기'];MAIN.className='panel one1';MAIN.innerHTML=`<div class="none"><span class="orb q"><i>!</i></span><h2>${a}</h2><p>${esc(b)}</p><button type="button" class="go" data-a="load">${c}</button></div>`;return}
  if(!D){MAIN.className='panel one1';MAIN.innerHTML='<div class="none"><span class="orb wait"></span><h2>불러오는 중입니다.</h2><p></p></div>';return}
  if(!L.some(x=>x.k===cur))cur=L.length?L[0].k:'';
  if(wide.matches){ MAIN.className='panel'; MAIN.innerHTML=`<aside class="list"><h1>케어맵 특약 접수함</h1>${count()}${bulk()}${find()}<div class="rows">${L.map(row).join('')}</div>${tabs()}</aside><section class="one" aria-label="고른 특약">${detail(L.find(x=>x.k===cur))}</section>`; MAIN.querySelector('.rows').scrollTop=y; const n=MAIN.querySelector('.scr');if(n){if(seenK===cur)n.scrollTop=y2;else n.classList.add('in')} seenK=cur }
  else{ MAIN.className='cards'; MAIN.innerHTML=`<div class="hd"><h1>${tab==='ask'?'케어맵<br>특약 접수함':GR[tab].replace(' ','<br>')}</h1>${count()}</div>${bulk()}${find()}${L.slice(0,more).map(card).join('')||`<div class="card nil"><h2>${q?'찾는 특약이 없습니다.':tab==='ask'?'확인할 특약이 없습니다.':'모두 확인하셨습니다.'}</h2>${tab==='ask'&&!q?'<p class="say">FP가 접수함으로 보내면 여기에 모입니다.</p>':''}</div>`}${L.length>more?`<button type="button" class="sub mo" data-a="more">${num(L.length-more)}건 더 보기</button>`:''}${tabs()}` }
  if(f){const i=$('q');if(i){i.focus();i.setSelectionRange(f[0],f[0])}} }
/* ---------- 불러오기 ---------- */
let loading=null; const load=()=>loading||(loading=UNI.post({action:'cmList'}).then(r=>{ if(!r.ok){err=r.denied?'대표님만 여실 수 있습니다.':UNI.why(r)||r.msg||'net';return} err='';at=Date.now();if(!Q.length&&!flying)D={wait:(r.wait||[]).map(x=>halt(x)?{...x,g:'ask'}:x).sort((a,b)=>halt(b)-halt(a)||b.by.length-a.by.length),done:r.done||[],doneN:r.doneN||0} }).catch(()=>{err='net'}).finally(()=>{loading=null;if(!$('pk').open)draw()}));
/* ---------- 확인 · 되돌리기: 누르는 대로 화면을 먼저 바꾸고, 서버에는 차례로 보낸다 (이어 누른 것은 한 번에) ---------- */
let Q=[],flying=null,tm=0; const tell=(t,un,bad)=>{const b=$('tos');clearTimeout(tm);b.className='tos'+(bad?' bad':'');b.innerHTML=`<span>${esc(t)}</span>${un?'<button type="button">되돌리기</button>':''}`;b.hidden=false;if(un)b.querySelector('button').onclick=()=>{b.hidden=true;undo(un)};tm=setTimeout(()=>{b.hidden=true},un?9000:5000)};
const next=()=>{const L=shown(),i=L.findIndex(x=>x.k===cur);cur=(L[i+1]||L[i-1]||{}).k||''};
async function fly(){ if(flying)return; while(Q.length){ const a=Q[0].a,B=[];while(Q.length&&Q[0].a===a&&B.length<200)B.push(Q.shift()); const J=B.flatMap(o=>o.list); flying=B; let r;try{r=await UNI.post({action:a,list:J})}catch(e){r={ok:false,msg:'인터넷 연결을 확인하고 다시 눌러 주십시오.'}} flying=null;
    if(!r.ok||r.miss){Q=[];tell(r.ok?`${r.miss}건은 그 사이에 바뀌어 새로 불러왔습니다.`:`${a==='cmOk'?'확인하지':'되돌리지'} 못했습니다. ${UNI.why(r)==='login'?'유니스페이스에 다시 로그인해 주십시오.':r.msg||''}`,null,true);await load();if(err)D=null;cur=J[0].k;draw();return}
    B[B.length-1].then() } load() }
const put=(a,list,then)=>{Q.push({a,list,then});fly()};
const stamp=()=>{const d=new Date(Date.now()+9*36e5).toISOString();return d.slice(0,10)+' '+d.slice(11,19)};
/* L = [{x 줄, d 고른 것}] */
function ok(L){ L=L.filter(o=>o.x); if(!L.length)return; const was=L[0].x.st!=='대기',S=new Set(L.map(o=>o.x)); if(!was&&wide.matches&&L.length===1)next();
  D.wait=D.wait.filter(x=>!S.has(x)); D.done=[...L.map(({x,d})=>({...x,st:'확인',at:stamp(),undo:1,dec:d||x.dec})),...D.done.filter(x=>!S.has(x))]; if(!was)D.doneN+=L.length; if(was)cur=L[0].x.k; draw();
  const ks=L.map(o=>o.x.k),t=L[0].x.t; put('cmOk',L.map(({x,d})=>({k:x.k,...(d||{})})),()=>tell(L.length>1?`${L.length}건을 확인했습니다. 모든 FP의 케어맵에 적용됩니다.`:t!=='특약'?'확인했습니다.':`${said(L[0].d)}${ul(name(L[0].d))} 모든 FP의 케어맵에 적용했습니다.`,ks)) }
function undo(ks){ const S=new Set(ks),n=ks.length; cur=ks[0]; put('cmUndo',ks.map(k=>({k})),()=>tell(n>1?`${n}건을 되돌렸습니다.`:'되돌렸습니다.')); $('tos').hidden=true; back1(S) }
/* 되돌린 줄은 서버에서 새로 받을 때까지 확인할 것으로 옮겨 둔다 */
const back1=S=>{const B=D.done.filter(x=>S.has(x.k));D.done=D.done.filter(x=>!S.has(x.k));D.doneN=Math.max(0,D.doneN-B.length);D.wait=[...B.map(x=>({...x,st:'대기',dec:null,g:halt(x)?'ask':x.g||(x.t==='특약'?'ask':'etc')})),...D.wait];if(tab==='done'&&!rows('done').length)tab='ask';draw()};
/* ---------- 특약명 바꾸기 ---------- */
const PK=$('pk');let pk=null; const paint=Pick.wire(PK,()=>pk,p=>{const x=pk.x;PK.close();ok([{x,d:{to:p.ks,cond:p.cond,rate:p.rate||0}}])});
function choose(x,d){ const s=d||pick(x)||(views(x)[0]||{}).d; pk={x,t:x.st==='대기'&&!s?'특약명 고르기':'특약명 바꾸기',go:'확인',co:x.co,pn:x.pn,name:x.name,std:x.std||'없음',amt:x.amt,n:1,had:false,first:[...new Set(views(x).flatMap(o=>o.d.to))],sel:s?{ks:s.to.slice(),cond:s.cond||'',...(s.rate?{rate:s.rate}:{})}:{ks:[],cond:''}}; PK.innerHTML='';paint();PK.showModal();PK.focus() }
PK.addEventListener('close',()=>{PK.innerHTML='';draw()});
/* ---------- 누르기 ---------- */
MAIN.addEventListener('click',e=>{ const t=e.target.closest('button');if(!t||!MAIN.contains(t))return; const c=t.closest('.card'),k=c?c.dataset.k:cur,x=all().find(x=>x.k===k),a=t.dataset.a;
  if(t.dataset.t){tab=t.dataset.t;cur='';q='';more=40;draw();return scrollTo(0,0)} if(t.dataset.k&&t.classList.contains('row')){cur=t.dataset.k;draw();const n=MAIN.querySelector('.row.on');return n&&n.focus({preventScroll:true})}
  if(a==='load'){err='';draw();return load()} if(a==='more'){more+=60;return draw()} if(a==='all')return ok(sure().map(x=>({x,d:pick(x)}))); if(!x)return;
  if(t.dataset.o){const d=views(x)[+t.dataset.o].d;return needs(x,d)?choose(x,d):ok([{x,d}])} if(a==='pick')return choose(x); if(a==='undo')return undo([x.k]);
  if(a==='ok'){if(x.t!=='특약')return ok([{x}]);const d=pick(x);return needs(x,d)?choose(x,d):ok([{x,d}])} });
MAIN.addEventListener('keydown',e=>{ if(!/^Arrow(Up|Down)$/.test(e.key)||!e.target.classList.contains('row'))return; e.preventDefault();const L=shown(),i=L.findIndex(x=>x.k===cur)+(e.key==='ArrowDown'?1:-1);if(!L[i])return;cur=L[i].k;draw();const n=MAIN.querySelector('.row.on');n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'}) });
MAIN.addEventListener('input',e=>{if(e.target.id!=='q')return;q=e.target.value;draw()});
let wasWide=wide.matches; wide.addEventListener('change',()=>{if(wasWide!==wide.matches){wasWide=wide.matches;draw()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-at>45000&&!Q.length&&!flying)load()});
addEventListener('beforeunload',e=>{if(Q.length||flying)e.preventDefault()});
window.Inbox={get D(){return D},get tab(){return tab},get busy(){return !!(Q.length||flying||loading)},load,views,pick}; draw(); load();
}
