/* 서류에 빠졌거나 다르게 적힌 특약을 담당자가 증권을 보고 고친다. 고친 것은 계약마다 따로 모아 두고(hand), 서류에서 읽은 자료는 바꾸지 않는다.
   서류 합계와의 대조는 늘 처음 읽은 자료로 하고, 보고서 · 발표 화면 · 제안서는 고친 자료로 만든다.
   hand = {계약 번호: {off:[뺀 특약 번호], amt:{특약 번호: 만원}, pick:{특약 번호: {ks,cond,rate}}, add:[{name,amt,ks,cond,w,ren,rate}], prem: 월 보험료(원), ok: 증권과 대조함}} */
const Hand=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):Rules,RP=N?require('./report.js'):Report,RD=N?require('./ready.js'):Ready,CK=N?require('./check.js'):Check,PK=N?require('./pick.js'):Pick,PD=N?require('./ptdata.js'):PtData,CP=N?require('./compose.js'):Compose;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=RD.num,man=RD.man,flat=t=>String(t||'').replace(/[\s()·,\[\]]/g,'');
const ETC='기타 인보험(정액)담보',PAIRS=new Set([...Object.keys(PD.PAIR),'op_grade']);
/* ---------- 증권과 대조할 계약 ---------- */
/* 실제 특약 이름 대신 서류의 분류 이름만 온 특약 */
const vague1=r=>flat(r.name)===flat(r.std),HEALTH=/암|뇌|심장|심근|질환|질병|수술|입원|통원|치료|간병|치매/,NOT=/사망|후유장해|반려|벌금|배상|교통|처리지원|법률/;
/* 건강 보장 특약의 절반 이상이 그런 계약. 요즘 치료비 특약이 나오기 전(2020년 앞) 계약은 이름이 단순해 넣지 않는다 */
function vague(c){ if(+String(c.start).slice(0,4)<2020)return false; const L=c.riders.filter(r=>HEALTH.test(r.std)&&!NOT.test(r.std)),n=L.filter(vague1).length; return n>0&&n*2>=L.length }
/* ---------- 더한 특약 하나를 서류의 특약 줄로 ---------- */
/* 이름만 보고 규칙이 아는 자리 (없으면 짐작한 자리) */
function spot(name,c){ const r={no:0,kind:'정액',name:String(name||''),std:ETC,amt:1000,guess:1};if(!r.name.trim())return {ks:[],cond:''}; const same=Object.keys(R.NAME).find(k=>flat(R.NAME[k])===flat(r.name));if(same)return {ks:[same],cond:''}; const sd=PD.stdOf(r.name);if(sd)r.std=sd; const cc=Object.assign({},c,{riders:[r]}),L=R.rules(r,cc).filter(x=>R.NAME[x[0]]);
  if(L.length)return {ks:[...new Set(L.map(x=>x[0]))],cond:(L.find(x=>x[3])||[])[3]||(L.some(x=>x[4]&&x[4].w)?R.TREAT:'')}; if(sd)return {ks:['skip'],cond:''}; const g=CK.guess(r.name,'').m,ks=g.length===1?g:g.length&&/[·,\/]|및|2대|3대/.test(r.name)?g:g.slice(0,1),cond=tight(ks[0],flat(r.name)); return cond===null?{ks:[],cond:''}:{ks,cond} }
/* 짐작한 칸보다 이름이 좁을 때의 조건. 무엇일 때 주는지 알 수 없으면 null (담당자가 고르게 비워 둔다) */
const tight=(k,n)=>/로봇/.test(n)?'로봇수술 시':k==='ca'&&/(유방|위|간|폐|대장|췌장|자궁|난소|전립선|뇌|백혈병|림프|혈액|담낭|담도|식도|신장|방광|구강|후두|남성|여성|생식기).*(암|백혈병|림프종)/.test(n)?'특정암':k==='heart'&&!/허혈|협심증|심근경색|관상동맥/.test(n)?null:k==='op'&&!/질병|상해|재해|^수술/.test(n)?null:k==='hosp'&&/중환자실/.test(n)?'중환자실 입원 시':k==='hosp'&&/상급종합/.test(n)?'상급종합병원 입원 시':'';
const side=n=>/질병/.test(n)&&/상해|재해/.test(n)?'both':/상해|재해/.test(n)?'hurt':/질병/.test(n)?'ill':'';
function made(x,j){ const k=x.ks&&x.ks[0],base=Object.assign({no:0,kind:'정액',amt:+x.amt||0,hand:'add',hi:j},x.rate&&x.rate<1?{amt:R.cut1(x.amt*x.rate),base:+x.amt,rate:x.rate}:{}),ren=t=>x.ren&&!/갱신/.test(t)?t+' (갱신형)':t,own=String(x.name||'').trim();
  if(!k||k==='skip'){const s=PD.stdOf(own);return [Object.assign(base,{name:ren(own),std:s||ETC},s?{}:{pick:{ks:['skip'],cond:''}})]}
  if(k==='silson')return PD.riders({silson:1}).map(r=>Object.assign(r,{hand:'add',hi:j},own?{name:ren(own)}:{}));
  const one=(t,w)=>Object.assign({},base,{name:ren(t),std:ETC,pick:{ks:x.ks.slice(),cond:x.cond||''}}); if(!x.ks.some(q=>PAIRS.has(q)))return [one(own||x.ks.map(q=>R.NAME[q]).join(', '))];
  const W=x.w==='hurt'?['상해']:x.w==='both'?['질병','상해']:['질병'],P=PD.PAIR[k];
  return W.map(w=>one(own?(side(own)&&W.length===1?own:side(own)==='both'?own+` (${w})`:own.includes(w)?own:own+` (${w})`):P?P[w==='상해'?1:0][0]:w+' '+R.NAME[k])) }
/* ---------- 고친 것을 자료에 옮기기 ---------- */
const size=e=>!e?0:(e.off||[]).length+Object.keys(e.amt||{}).length+Object.keys(e.pick||{}).length+(e.add||[]).length+(e.prem>0?1:0);
/* 세부 금액을 더해 한 번 더 적은 줄은 세부 특약을 하나라도 고치면 함께 뺀다 -> {doc, at: 특약 -> 서류에서의 번호} */
function put(doc,hand){ const at=new Map(),contracts=doc.contracts.map((c,ci)=>{ const e=(hand||{})[ci];c.riders.forEach((r,i)=>at.set(r,i));if(!size(e))return c;
    const off=new Set(e.off||[]),am=e.amt||{},pk=e.pick||{},cut=c.riders.filter((r,i)=>(off.has(i)||i in am)&&!R.isSum(r,c)).map(r=>R.bare(r.name)),L=[];
    c.riders.forEach((r,i)=>{ if(off.has(i)||cut.length&&R.isSum(r,c)&&cut.includes(r.name.replace(/\s/g,'')))return; if(!(i in am)&&!pk[i]){L.push(r);return} const x=Object.assign({},r);if(i in am){x.amt=am[i];x.was=+r.amt||0;x.hand='amt'}if(i in am){delete x.base;delete x.rate} if(pk[i]){if(!(i in am))PK.unrate(x);PK.rated(x,pk[i]).pick=PK.pack(pk[i]);x.hand=x.hand||'pick'}at.set(x,i);L.push(x) });
    (e.add||[]).forEach((x,j)=>L.push(...made(x,j))); return Object.assign({},c,{riders:L},e.prem>0?{premium:e.prem,no_premium:false}:{}) });
  return {doc:Object.assign({},doc,{contracts}),at} }
/* 고친 것 하나를 바꾼 새 묶음. 빈 것은 지운다 */
function edit(hand,ci,f){ const h=Object.assign({},hand),e=JSON.parse(JSON.stringify(h[ci]||{}));f(e); for(const k of ['amt','pick'])if(e[k]&&!Object.keys(e[k]).length)delete e[k]; for(const k of ['off','add'])if(e[k]&&!e[k].length)delete e[k]; if(!(e.prem>0))delete e.prem; if(Object.keys(e).length)h[ci]=e;else delete h[ci]; return h }
/* ---------- 읽는 말 ---------- */
const place=(r,c)=>{const p=r.pick||PK.now(r,c);return !p?'':p.ks[0]==='skip'?'33가지 밖':p.ks.map(k=>R.NO[k]+' '+R.NAME[k]).join(', ')+(p.cond?` (${p.cond})`:'')};
const said=e=>{const n=(e.add||[]).length,o=(e.off||[]).length,a=Object.keys(e.amt||{}).length,p=Object.keys(e.pick||{}).length;return [n?`특약 ${n}개를 더함`:'',a?`금액 ${a}개를 고침`:'',o?`특약 ${o}개를 뺌`:'',p?`특약명 ${p}개를 바꿈`:'',e.prem>0?'보험료를 고침':''].filter(Boolean).join(', ')};
/* 보내는 글: 고객 이름은 넣지 않는다 */
function text(doc,hand){ const out=[];let n=0; doc.contracts.forEach((c,ci)=>{const e=hand[ci];if(!size(e))return;const L=[];n+=size(e); const nm=i=>RP.noname(c.riders[i].name),am=a=>+a?man(+a):'가입';
    (e.add||[]).forEach((x,j)=>made(x,j).forEach(r=>L.push(`더함: ${RP.noname(r.name)} ${am(r.amt)} → ${place(r,c)}`)));Object.entries(e.amt||{}).forEach(([i,a])=>L.push(`금액: ${nm(i)} ${am(c.riders[i].amt)} → ${am(a)}`));(e.off||[]).forEach(i=>L.push(`뺌: ${nm(i)} ${am(c.riders[i].amt)}`));Object.entries(e.pick||{}).forEach(([i,p])=>L.push(`특약명: ${nm(i)} → ${PK.where(p)}${p.cond?` (${p.cond})`:''}`));if(e.prem>0)L.push(`월 보험료: ${c.no_premium?'표시 없음':num(c.premium||0)+'원'} → ${num(e.prem)}원`);
    out.push([`${out.length+1}. ${R.SHOW[c.company]||c.company} / ${RP.noname(RP.pname(c))}`,...L].join('\n')) });
  return [`케어맵에서 손으로 고친 특약 ${n}건`,...out].join('\n\n') }
/* ---------- 창 ---------- */
/* 단추는 어디서나 「특약 수정」 하나다. 누른 특약이 보이는 자리에서 열리고, 금액 · 칸 · 빼기 · 더하기를 이 창에서 모두 한다.
   o = {raw: 번호 -> 서류의 계약(고른 칸까지), e: 번호 -> 고친 것, set:(번호, f) -> 되면 true, row:(번호, 특약 번호) 칸 고르기 창, close, asked: 특약 -> 확인이 필요한지} */
function make(o){ let ci=0,view='list',q='',note='',A=null,root=null,sure=false,mark=-1;
  const C=()=>o.raw(ci),E=()=>o.e(ci)||{},head=(t,s)=>`<div class="pkh"><div><h2>${esc(t)}</h2>${s?`<p>${esc(s)}</p>`:''}</div><button type="button" class="x" aria-label="닫기">×</button></div>`;
  const fit=t=>!q||flat(t).toLowerCase().includes(flat(q).toLowerCase());
  function rows(){ const c=C(),e=E(),off=new Set(e.off||[]);let n=0; const L=c.riders.map((r,i)=>{ if(R.isSum(r,c)||!fit(r.name+r.std))return ''; n++; const am=e.amt||{},pk=(e.pick||{})[i],a=i in am?am[i]:+r.amt||0,x=pk?Object.assign({},r,{pick:pk}):r,g=off.has(i),sil=r.kind==='실손',w=place(x,c),ask=!w&&o.asked&&o.asked(c,r),chg=i in am||!!pk||PK.mine(r);
      return `<li class="${g?'off':chg?'chg':''}${i===mark?' at':''}"${i===mark?' data-at':''}><div><b>${esc(RP.noname(r.name))}</b><button type="button" class="wh1${ask?' q':w?'':' o'}" data-hk="${i}"${g?' disabled':''}>${ask?'특약명 고르기':w?esc(w):'33가지 밖'}</button></div>${sil?'<span class="hu"><i>가입</i></span>':`<span class="hu"><input data-ha="${i}" inputmode="text" maxlength="12" autocomplete="off" aria-label="${esc(RP.noname(r.name))} 가입금액" value="${a?num(a):''}" placeholder="가입"${g?' disabled':''}><i>만원</i></span>`}<button type="button" class="hx" data-hx="${i}">${g?'되돌리기':'빼기'}</button>${i in am&&!g?`<small>서류에는 ${+r.amt?man(+r.amt):'가입'}</small>`:r.base&&!g?`<small>${esc(RP.basis(r,+r.amt))}</small>`:!g&&R.unpack(x,c)?`<small>${esc(RP.parted(R.unpack(x,c),+r.amt))}</small>`:''}</li>` }).join('');
    return {L,n} }
  function list(){ const c=C(),e=E(),v=vague(c),add=e.add||[],all=c.riders.filter(r=>!R.isSum(r,c)).length,{L,n}=rows();
    return head('특약 수정',`${R.SHOW[c.company]||c.company} · ${RP.noname(RP.pname(c))} · ${String(c.start).replace(/-/g,'. ')} 가입`)+`<div class="pkb">${v?'<p class="hnt">서류에 실제 특약 이름 대신 「뇌혈관질환수술」 같은 묶음 이름만 나온 계약입니다. 증권에 있는 특약은 더하고, 증권에 없는 이름은 빼고, 금액이 다르면 고치십시오.</p>':''}
<label class="hnp"><span>월 보험료</span><span class="hu"><input data-hp inputmode="text" maxlength="12" autocomplete="off" value="${e.prem>0?num(e.prem):c.no_premium||!c.premium?'':num(c.premium)}" placeholder="${c.no_premium?'표시 없음':''}"><i>원</i></span>${e.prem>0?`<small>서류에는 ${c.no_premium?'표시 없음':num(c.premium||0)+'원'}</small>`:c.paid_up?'<small>납입 완료</small>':''}</label>
${add.length?`<section><h3>더한 특약 ${add.length}개</h3><ul class="hnl">${add.map((x,j)=>{const m=made(x,j);return `<li class="new"><div><b>${esc(m.map(r=>r.name).join(', '))}</b><button type="button" class="wh1" data-he="${j}">${esc(place(m[0],c))}</button></div><span class="hu"><i>${x.ks[0]==='silson'?'가입':man(m[0].amt)}</i></span><button type="button" class="hx" data-hd="${j}">지우기</button>${m[0].base?`<small>가입금액 ${man(m[0].base)}의 ${PK.pct(m[0].rate)}</small>`:''}</li>`}).join('')}</ul></section>`:''}
<section><h3>서류의 특약 ${all}개</h3>${all>12?`<input class="hq" type="search" data-hq autocomplete="off" placeholder="특약 이름 찾기" aria-label="특약 이름 찾기" value="${esc(q)}">`:''}<ul class="hnl" data-hl>${L||'<li class="none">찾는 특약이 없습니다.</li>'}</ul></section></div><div class="pkf">${foot()}</div>` }
  function foot(){ const e=E(),v=vague(C()),n=size(e),s=said(e);return `<p>${note?`<span class="er">${esc(note)}</span>`:sure?'<span class="er">이 계약에서 고친 것을 모두 지웁니다. 한 번 더 누르십시오.</span>':s?esc(s):'고친 특약은 보고서, PT 화면, 제안서에 모두 들어갑니다.'}</p>${n?`<button type="button" class="ghost" data-h0>${sure?'모두 지우기':'처음대로'}</button>`:''}<button type="button" class="ghost" data-h1>특약 더하기</button><button type="button" class="navy" data-ho>${v?'증권 확인 완료':'완료'}</button>` }
  /* 특약 더하기: 이름을 적으면 들어갈 칸이 저절로 골라진다. 칸을 직접 누르면 그 뒤로는 바꾸지 않는다 */
  const need=()=>A.sel.ks[0]&&A.sel.ks[0]!=='silson',pair=()=>A.sel.ks.some(k=>PAIRS.has(k));
  const now=()=>{const a=CP.amt(A.amt||''),o={name:A.name,std:'',sel:A.sel,amt:a>0?a:0,first:A.auto?A.sel.ks:[],plain:A.sel.ks[0]==='silson',plus:1};if(!PK.asks(o)){delete A.sel.rate}else if(!A.sel.rate){const p=R.paidRate(A.name,C(),o.amt);if(p)A.sel.rate=p}return o};
  function pickers(){ const k=A.sel.ks[0];return PK.body(now())+(pair()?`<section><h3>질병과 상해</h3><div class="pks">${[['both','질병 · 상해 모두'],['ill','질병만'],['hurt','상해만']].map(([w,t])=>`<button type="button" data-hw="${w}" aria-pressed="${A.w===w}" class="${A.w===w?'on':''}">${t}</button>`).join('')}</div></section>`:'')+(k&&k!=='silson'&&!/갱신/.test(A.name)?`<label class="hck"><input type="checkbox" data-hr${A.ren?' checked':''}><span>갱신형 특약</span></label>`:'') }
  const adds=()=>{const c=C();return head(A.j<0?'특약 더하기':'더한 특약 수정',`${R.SHOW[c.company]||c.company} · ${RP.noname(RP.pname(c))}`)+`<div class="pkb"><div class="hnf"><label><span>증권에 적힌 특약 이름</span><input data-hn maxlength="40" autocomplete="off" enterkeyhint="next" value="${esc(A.name)}" placeholder="예: 순환계질환 통합치료비"></label><label><span>가입금액</span><span class="hu"><input data-hm inputmode="text" maxlength="12" autocomplete="off" enterkeyhint="done" value="${esc(A.amt)}" placeholder="1,000"><i>만원</i></span></label></div><div data-hs>${pickers()}</div></div><div class="pkf"><p data-hf>${afoot()}</p><button type="button" class="ghost" data-hb>돌아가기</button><button type="button" class="navy" data-hg>${A.j<0?'넣기':'저장'}</button></div>`};
  const afoot=()=>note?`<span class="er">${esc(note)}</span>`:A.sel.ks.length?PK.foot(now()):'증권의 이름을 적거나 맞는 특약명을 고르십시오.';
  function paint(keep){ const b=root.querySelector('.pkb'),y=keep&&b?b.scrollTop:0;root.innerHTML=`<div class="pkw">${view==='list'?list():adds()}</div>`;root.querySelector('.pkb').scrollTop=y }
  /* 누른 특약이 창 가운데에 오게 한다 (창이 화면에 열린 뒤에 부른다) */
  const toMark=()=>{const b=root&&root.querySelector('.pkb'),e=b&&b.querySelector('[data-at]');if(e){const x=e.getBoundingClientRect(),y=b.getBoundingClientRect();b.scrollTop+=x.top-y.top-(y.height-x.height)/2}};
  /* 이름을 적는 동안에는 칸과 아래 글만 바꾸어 적던 자리를 지킨다 */
  function soft(){ const s=root.querySelector('[data-hs]'),d=s.querySelector('details'),op=d&&d.open,was=!!s.querySelector('details');s.innerHTML=pickers();const n=s.querySelector('details');if(n&&was&&op)n.open=true;root.querySelector('[data-hf]').innerHTML=afoot() }
  const fresh=(x,j)=>{A={j:j===undefined?-1:j,name:x?x.name:'',amt:x&&x.amt?num(x.amt):'',sel:x?PK.pack(x):{ks:[],cond:''},w:x&&x.w||'both',ren:!!(x&&x.ren),auto:!x,wm:!!x};view='add';note=''};
  const back=()=>{view='list';A=null;note=''};
  /* x = {ri: 서류의 특약 번호, aj: 더한 특약의 차례} */
  function open(el,n,x={}){ root=el;ci=+n;q='';sure=false;back();mark=x.ri>=0?x.ri:-1;if(x.aj>=0&&(E().add||[])[x.aj])fresh(E().add[x.aj],x.aj);paint() }
  const set=f=>{note='';if(o.set(ci,f))return true;note='이렇게 고치면 금액 계산이 맞지 않습니다. 다시 확인해 주십시오.';return false};
  function click(t){ if(!root||!root.contains(t))return false; const g=s=>t.closest(s),was=sure;let b;if(g('button'))sure=false;
    if(view==='add'){ if((b=g('[data-pk]'))||g('[data-cd]')||g('[data-rt]')){A.auto=A.auto&&!b;if(PK.press(now(),t)){if(b&&!A.wm)A.w=side(A.name)||'both';note='';soft()}return true} if(b=g('[data-hw]')){A.w=b.dataset.hw;A.wm=true;soft();return true} if(g('[data-hb]')){back();paint();return true} if(g('[data-hg]')){save();return true} return false }
    if(b=g('[data-hx]')){const i=+b.dataset.hx;set(e=>{const L=e.off||[];e.off=L.includes(i)?L.filter(x=>x!==i):L.concat(i)});paint(1);return true}
    if(b=g('[data-hk]')){o.row(ci,+b.dataset.hk);return true} if(b=g('[data-he]')){fresh(E().add[+b.dataset.he],+b.dataset.he);paint();return true}
    if(b=g('[data-hd]')){const j=+b.dataset.hd;set(e=>{e.add.splice(j,1)});paint(1);return true}
    if(g('[data-h0]')&&!was){sure=true;root.querySelector('.pkf').innerHTML=foot();return true} if(g('[data-h0]')){set(e=>{for(const k of Object.keys(e))delete e[k]});paint(1);return true} if(g('[data-h1]')){fresh();paint();const i=root.querySelector('[data-hn]');if(matchMedia('(hover:hover)').matches)i.focus();return true}
    if(g('[data-ho]')){if(vague(C()))set(e=>{e.ok=1});o.close();return true} return false }
  function save(){ const v=need()?CP.amt(A.amt):A.sel.ks[0]==='silson'?1:0,say=(t,s)=>{note=t;root.querySelector('[data-hf]').innerHTML=afoot();const i=s&&root.querySelector(s);if(i){i.classList.add('bad');i.focus()}note=''};
    if(!A.sel.ks.length)return say(A.name.trim()?'맞는 특약명을 고르십시오. 33가지에 없으면 「33가지 밖의 특약」을 누르십시오.':'특약 이름을 적으십시오.',A.name.trim()?'':'[data-hn]'); if(A.sel.ks[0]==='skip'&&!A.name.trim())return say('33가지 밖의 특약은 이름을 적으십시오.','[data-hn]'); if(need()&&!(v>0))return say('가입금액을 숫자로 적으십시오. 예: 1,000 또는 1억','[data-hm]'); if(!PK.ready(now()))return say('실제로 받는 금액을 고르십시오.','');
    const x={name:A.name.trim(),amt:v,ks:A.sel.ks.slice(),cond:A.sel.cond||'',w:pair()?A.w:'',ren:A.ren&&!/갱신/.test(A.name)},j=A.j; if(A.sel.rate)x.rate=A.sel.rate; if(!set(e=>{e.add=e.add||[];j<0?e.add.push(x):e.add[j]=x})){root.querySelector('[data-hf]').innerHTML=afoot();return} back();paint() }
  function input(t){ if(!root||!root.contains(t))return; t.classList.remove('bad'); if(t.matches('[data-hq]')){q=t.value;root.querySelector('[data-hl]').innerHTML=rows().L||'<li class="none">찾는 특약이 없습니다.</li>';return}
    if(view!=='add')return; if(t.matches('[data-hn]')){A.name=t.value;if(A.auto)A.sel=spot(A.name,C());if(!A.wm)A.w=side(A.name)||'both';soft()} if(t.matches('[data-hm]')){const was=PK.asks(now());A.amt=t.value;if(was||PK.asks(now()))soft()} if(t.matches('[data-ra]')){const ok=PK.typed(now(),t.value);root.querySelectorAll('[data-rt]').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed',false)});t.closest('label').classList.toggle('on',ok);root.querySelector('[data-hf]').innerHTML=afoot()} if(t.matches('[data-ct]')){A.sel.cond=PK.clean(A.sel.ks,t.value);root.querySelector('[data-hf]').innerHTML=afoot();root.querySelectorAll('[data-cd]').forEach(b=>{const on=b.dataset.cd===A.sel.cond;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})} if(t.matches('[data-hr]'))A.ren=t.checked }
  function change(t){ if(!root||!root.contains(t))return; if(t.matches('[data-ha]')){const i=+t.dataset.ha,r=C().riders[i],v=t.value.trim()?CP.amt(t.value):0;if(isNaN(v)){t.classList.add('bad');note='가입금액을 숫자로 적으십시오. 예: 1,000 또는 1억';root.querySelector('.pkf').innerHTML=foot();note='';return}set(e=>{e.amt=e.amt||{};if(v===(+r.amt||0))delete e.amt[i];else e.amt[i]=v});paint(1)}
    if(t.matches('[data-hp]')){const c=C(),v=t.value.trim()?CP.cash(t.value):0;if(isNaN(v)){t.classList.add('bad');return}set(e=>{e.prem=v===(c.premium||0)?0:v});paint(1)} if(A&&t.matches('[data-hm]')){const v=CP.amt(t.value);if(t.value.trim()&&!isNaN(v)){t.value=num(v);A.amt=t.value}} }
  return {open,click,input,change,save:()=>view==='add'&&save(),toMark,paint:()=>root&&root.firstElementChild&&paint(1),get no(){return ci},get view(){return view}} }
return {vague,vague1,spot,made,size,put,edit,place,said,text,make} })();
if(typeof module!=='undefined')module.exports=Hand;
