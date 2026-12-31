/* 제안 만들기와 발표 화면 열기. 플랜 A · B · C 를 하나씩 고르며 컨셉을 정하고, 계약을 유지하거나 해지하고, 특약을 빼거나 넣고, 새 상품을 더한다.
   셈은 model.js 한 곳에서만 하고, 발표 화면(show.html)과 A4 제안서(handout.js)도 같은 자료를 쓴다. 적은 내용은 이 탭의 메모리에만 있다. */
{
'use strict';
const S=CareMap,$=id=>document.getElementById(id),esc=Pages.esc,{num,man}=Model,R=Ready,CORE=R.CORE,ID=['A','B','C'],REST=R.ALL.filter(k=>!CORE.includes(k)),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const all=(q,el)=>[...(el||document).querySelectorAll(q)],has=Compose.has,used=Compose.used,icon=Compose.icon,K7=Compose.K7,json=o=>JSON.parse(JSON.stringify(o));
let M=null,tm=0,turn=0;
const X=()=>S.X||(S.X={prods:[],n:0,sel:'A',plans:ID.map(Compose.blank)}),plan=i=>X().plans.find(p=>p.id===(i||X().sel)),Q=()=>M.S[X().sel];
const data=o=>Object.assign({doc:S.doc,today:S.today,rec:S.rec,prods:X().prods,plans:X().plans},o);
const calc=()=>{M=Model.make(data(),M&&M.X.doc===S.doc?M:{X:{doc:S.doc},doc:S.doc,S:{now:{rep:S.rep}}})};
const olds=()=>M.D.contracts.filter(c=>!c.new&&!c.of),news=()=>M.D.contracts.filter(c=>c.new&&!c.of);

/* ---------- 플랜 고르기 ---------- */
const gap=d=>d?`${d>0?'+':'−'}${num(Math.abs(d))}원`:'같음';
function tabs(){ const b=$('pTabs'),n=M.S.now;if(b.children.length!==4)b.innerHTML='<div class="ptab now"><small>현재</small><b></b><i></i></div>'+ID.map(i=>`<button type="button" class="ptab" data-p="${i}"><small>플랜 ${i}</small><b></b><i></i></button>`).join('');
  all('.ptab',b).forEach(e=>{const i=e.dataset.p||'now',q=M.S[i],on=i===X().sel;e.classList.toggle('on',on);if(i!=='now'){e.setAttribute('aria-pressed',on);e.classList.toggle('mt',!used(plan(i)))}e.querySelector('b').textContent=num(q.prem)+'원';e.querySelector('i').textContent=`핵심 ${q.sc.core}점`}) }
/* ---------- 컨셉, 이름, 고객에게 드리는 설명 ---------- */
/* 대표 12-31 16:41 「이 부분도 간소하게」: 열두 가지는 「컨셉 고르기」를 눌렀을 때만 펼치고, 접혀 있을 때는 고른 것만 보인다 */
let conOn=false;
function cons(){ const b=$('pCons'),p=plan(),t=$('pConB');if(!b.children.length)b.innerHTML=Concept.LIST.map(x=>`<button type="button" data-k="${x.id}">${x.t}</button>`).join('');all('button',b).forEach(e=>{const on=p.concepts.includes(e.dataset.k);e.classList.toggle('on',on);e.setAttribute('aria-pressed',on)});
  b.classList.toggle('few',!conOn);b.classList.toggle('none',!conOn&&!p.concepts.length);$('pConH').hidden=!conOn;t.textContent=conOn?'접기':'컨셉 고르기';t.setAttribute('aria-expanded',conOn) }
function words(){ const p=plan(),a=document.activeElement,n=$('pName'),t=$('pText');if(a!==n)n.value=Concept.title(p);if(a!==t)t.value=used(p)||p.text?Concept.intro(M,p):'';high(n);high(t);$('pAuto').hidden=!(p.name||p.text);
  const W=used(p)?Concept.warn(p.concepts,Concept.facts(M,p)):[];$('pWarn').hidden=!W.length;$('pWarn').innerHTML=W.map(w=>`<li>${esc(w)}</li>`).join('') }
const high=t=>{t.style.height='auto';t.style.height=Math.min(200,t.scrollHeight+2)+'px'};
/* ---------- 계약과 상품 줄 ---------- */
const won=c=>c.paid?'납입 완료':c.na?'표시 없음':num(c.prem)+'원',tog=(k,id)=>`<button type="button" class="ctg${k==='pd'?' gd':''}" data-${k}="${id}"><u></u></button>`;
function rows(){ const O=olds(),N=news(),row=c=>`<div class="prw" data-id="${c.id}"><button type="button" class="po" data-${c.new?'ed':'cn'}="${c.id}"><i>${icon(K7[c.kind]||'k_health')}</i><span><b>${esc(c.new?c.name:c.co)}</b><small>${esc(c.new?(c.co==='신규 가입'?'':c.co):c.name)}</small></span><em><b></b><small></small></em></button>${tog(c.new?'pd':'ct',c.id)}</div>`;
  $('pNew').innerHTML=N.map(row).join('');$('pOld').innerHTML=O.map(row).join('');$('pNone').hidden=!!N.length;$('pAdd').hidden=!N.length;$('pOldT').textContent=`현재 계약 ${O.length}건` }
const put=(e,on,t,say)=>{e.classList.toggle('off',!on);e.firstElementChild.textContent=t;e.setAttribute('aria-pressed',on);e.setAttribute('aria-label',say+' '+t)};
function mark(){ const p=plan();
  for(const c of olds()){ const e=$('pOld').querySelector(`[data-id="${c.id}"]`),z=Compose.state(M,p,+c.id),q=e.querySelector('em');e.classList.toggle('out',z.out);e.classList.toggle('cg',z.ch&&!z.out);e.classList.toggle('ask',z.ask);put(e.querySelector('.ctg'),!z.out,z.out?'해지':'유지',`${c.co} ${c.name}`);
    q.firstElementChild.textContent=z.out||!(z.m.prem>0)?won(c):num(z.prem)+'원';q.lastElementChild.textContent=z.out?'':z.ask?'새 보험료 확인':z.ch?[z.off.length?z.off.length+'개 뺌':'',z.plus?z.plus+'개 더함':''].filter(Boolean).join(' · '):`특약 ${c.n}개` }
  for(const c of news()){ const e=$('pNew').querySelector(`[data-id="${c.id}"]`),on=has(p.add,c.id),q=e.querySelector('em');e.classList.toggle('in',on);put(e.querySelector('.ctg'),on,on?'가입':'넣기',c.name);q.firstElementChild.textContent=num(c.prem)+'원';q.lastElementChild.textContent=[...new Set(M.D.src[c.id].riders.map(r=>r.key||r.name))].length+'가지 보장' }
  const n=M.S[p.id].ask.length,a=$('pAsk');a.hidden=!n;a.textContent=`특약을 바꾼 계약 ${n}건은 새 보험료를 보험사에 확인해 적으십시오. 그 전에는 현재 보험료로 계산합니다.`;
  const from=used(p)?null:X().plans.find(x=>x.id!==p.id&&used(x)),cp=$('pCopy');cp.hidden=!from;if(from){cp.textContent=`플랜 ${from.id} 구성 가져오기`;cp.dataset.f=from.id} }
/* ---------- 오른쪽 (폰에서는 위쪽) 요약 ---------- */
const LN=[['all','전체 보장'],['core','핵심 보장'],['trend','최신 의료 트렌드']];
function side(){ const n=M.S.now,q=Q(),d=q.prem-n.prem,L=q.less.length,b=$('pSum');if(!b.children.length)b.innerHTML='<dl class="ps1"></dl><div class="ps3"></div><button type="button" class="lk1 cut" id="pCut"></button>';
  b.children[0].innerHTML=`<div><dt>월 보험료</dt><dd>${num(q.prem)}<small>원</small></dd><p class="${d>0?'up':d<0?'dn':''}">${d?`${num(Math.abs(d))}원 ${d>0?'늘어남':'줄어듦'}`:'현재와 같음'}</p></div><div><dt>갱신형 특약</dt><dd>${q.ren}<small>개</small></dd><p>${q.ren===n.ren?'현재와 같음':`현재 ${n.ren}개`}</p></div>`;
  const T=b.children[1];if(!T.children.length)T.innerHTML=LN.map(([k,t])=>`<div><span>${t}</span><u><i></i></u><b></b></div>`).join('');LN.forEach(([k],i)=>{const e=T.children[i],a=n.sc[k],v=q.sc[k];e.querySelector('i').style.width=v+'%';e.lastElementChild.innerHTML=a===v?v:`<s>${a}</s>${v}`;e.classList.toggle('dn',v<a);e.classList.toggle('up',v>a)});
  const c=b.children[2];c.hidden=!L;c.textContent=`줄어드는 보장 ${L}가지`;S.Fig.set(q.sc.core,q.sc.core>n.sc.core?1:0,900,used(plan())?`현재 ${n.sc.core}점`:'') }
/* ---------- 줄어드는 보장과 제안서 ---------- */
function below(){ const i=X().sel,L=Q().less,on=used(plan());$('pLess').hidden=!L.length;$('pLessT').textContent=`플랜 ${i}에서 줄어드는 보장 ${L.length}가지`;
  $('pLessL').innerHTML=[...new Set(L.map(x=>x.g))].map(g=>`<div><h3>${esc(M.D.groups[g])}</h3><ul>${L.filter(x=>x.g===g).map(x=>`<li><span>${esc(x.t)}</span><b>${x.s}</b></li>`).join('')}</ul></div>`).join('');
  $('pOutT').textContent=`플랜 ${i} 제안서`;$('pSave').hidden=!on;$('pHint').hidden=on;$('pStrip').hidden=!on;clearTimeout(tm);if(on)tm=setTimeout(preview,400) }
/* 제안서에는 바뀐 것이 있는 플랜만 넣는다 */
async function pages(i){ const m=Model.make(data({plans:X().plans.filter(used)}),M),H=Handout.pages(m,i,{cust:S.cust||'고객',who:S.who||'○○○',reg:S.reg,no:S.no,date:S.issue.replace(/-/g,'.')});let bad=0;const out=await Sheet.using(H.html,els=>els.map(e=>{if(Handout.fit(e)===false)bad++;return e.outerHTML}));if(bad)console.warn('제안서 쪽 넘침',bad);S.over=bad;return {html:out,cap:H.cap} }
/* 인쇄할 때 쓰는 제목과 파일 이름 */
const paperOf=i=>({t:`유니스 보장 제안서 ${S.cust||'고객'} 님`,f:`유니스_보장제안서_${S.cust||'고객'}님_플랜${i}`,redo:async()=>{const H=await pages(i);S.strip($('pStrip'),H.html,H.cap,paperOf(i));return H.html}});
async function preview(){ const id=++turn,H=await pages(X().sel);if(id!==turn||$('plan').hidden)return;S.strip($('pStrip'),H.html,H.cap,paperOf(X().sel)) }
function paint(full){ calc();$('pMsg2').textContent='';if(full)rows();tabs();cons();words();mark();side();below() }

/* ---------- 특약 빼고 넣기 창 ---------- */
const CM=$('cm'),CE=Compose.make({M:()=>M,plan:()=>plan(),change:()=>paint(),close:()=>CM.close()});
CM.addEventListener('click',e=>{const t=e.target;if(t===CM||t.closest('.x'))return CM.close();CE.click(CM,t)});CM.addEventListener('change',e=>CE.change(CM,e.target));CM.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches('input'))return;const f=e.target.closest('[data-enter]'),b=f&&f.querySelector('.pri');if(b){e.preventDefault();b.click()}});CM.addEventListener('close',()=>{CM.innerHTML=''});
/* ---------- 누르는 것 ---------- */
$('plan').addEventListener('click',e=>{ const b=e.target.closest('button');if(!b||!M)return;const p=plan(),d=b.dataset;
  if(b.matches('.ptab')){if(d.p===X().sel)return;if(document.activeElement)document.activeElement.blur();X().sel=d.p;$('pMsg').textContent='';return paint()}
  if(d.k){p.concepts=p.concepts.includes(d.k)?p.concepts.filter(k=>k!==d.k):p.concepts.concat(d.k);return paint()}
  if(d.ct!==undefined){Compose.contract(p,d.ct);return paint()} if(d.pd){Compose.product(p,d.pd);return paint()}
  if(d.cn!==undefined){CM.innerHTML=CE.html(d.cn);CM.showModal();CM.focus();return} if(d.ed)return form(d.ed);
  if(b.id==='pConB'){conOn=!conOn;return cons()} if(b.id==='pAuto'){p.name=p.text='';return paint()} if(b.id==='pCopy'){const f=json(plan(d.f));Object.assign(p,{out:f.out,add:f.add,mod:f.mod||{}});return paint()}
  if(b.id==='pCut')return $('pLess').scrollIntoView({behavior:still?'auto':'smooth',block:'start'}) });
$('pName').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.target.blur()}});$('pName').addEventListener('input',e=>{plan().name=e.target.value.replace(/\n/g,' ');high(e.target);$('pAuto').hidden=false;clearTimeout(tm);tm=setTimeout(()=>paint(),600)});$('pText').addEventListener('input',e=>{plan().text=e.target.value;high(e.target);$('pAuto').hidden=false;clearTimeout(tm);tm=setTimeout(()=>paint(),600)});
for(const [i,k] of [['pName','name'],['pText','text']])$(i).addEventListener('blur',e=>{const p=plan(),v=e.target.value.replace(/\s+/g,' ').trim();if(p[k]){p[k]=v}setTimeout(()=>M&&S.X&&words(),0)});
$('goPlan').onclick=()=>{ if(!S.rep)return;conOn=false;$('pCust').textContent=(S.cust||'고객')+' 님 제안서';$('pWho').textContent=S.who?`담당 ${S.who}`:'';$('pMsg').textContent='';for(const i of ['pStrip','pSum'])$(i).innerHTML='';S.show('plan');S.Fig.at($('map4'),{num:true,label:'핵심 보장 준비도',zero:true});paint(true) };
$('pBack').onclick=()=>S.back();$('pAdd').onclick=$('pAdd2').onclick=()=>form();
const names=async(m,here)=>{ if(!S.cust){m.textContent=(here?'':'결과 화면에서 ')+'고객 이름을 적으십시오.';if(here)$('cust').focus();return false}const ok=await S.askWho();if(ok)$('pWho').textContent=`담당 ${S.who}`;return ok };
$('pSave').onclick=async()=>{ const i=X().sel,m=$('pMsg');if(!used(plan())||!await names(m))return;clearTimeout(tm);const H=await pages(i);if(S.over){m.textContent='내용이 많아 한 쪽에 다 들어가지 않습니다. 이 화면과 서류를 전달해 주십시오.';return}await S.savePdf($('pSave'),H.html,`유니스 보장 제안서 ${S.cust} 님`,`유니스_보장제안서_${S.cust}님_플랜${i}_${S.issue}.pdf`,m) };

/* ---------- 상품 적기 ---------- */
const amt=Compose.amt,cash=Compose.cash;let ed=null;
const more=(t,a)=>`<li><input class="mt" maxlength="30" autocomplete="off" enterkeyhint="next" placeholder="특약 이름 찾기 (예: 로봇수술)" aria-label="특약 이름" value="${esc(t||'')}"><span class="u"><input class="ma" inputmode="text" maxlength="12" aria-label="가입금액" value="${a?esc(num(a)):''}"><i>만원</i></span><button type="button" class="rm" aria-label="이 줄 지우기">×</button><small class="go"></small></li>`;
/* 적은 이름이 33가지 가운데 어느 칸에 들어가는지 */
const goes=li=>{const t=li.querySelector('.mt').value.trim(),w=t?PtData.goesTo(t):'';li.querySelector('.go').innerHTML=w?`들어가는 특약명 <b>${esc(w)}</b>`:''};
let FL=[];
Find.attach($('pd'),{sel:'.mt',list:()=>FL,tabs:PtData.TABS,free:PtData.goesTo,pick:(i,x)=>{ const li=i.closest('li');
  if(x.k){ i.value='';if($('fMore').children.length>1&&!li.querySelector('.ma').value.trim())li.remove();else goes(li);count();const f=$('f_'+x.k),d=f.closest('details');if(d)d.open=true;f.focus();f.closest('li').scrollIntoView({block:'center'});return }
  i.value=x.t;goes(li);count();const a=li.querySelector('.ma');a.focus();a.select() }});
Find.attach($('pd'),{sel:'#fCo',lazy:1,float:1,none:'목록에 없는 보험사는 그대로 적으십시오.',list:()=>Object.keys(Report.TEL).map(t=>({t})),pick:(i,x)=>{i.value=x.t;all('.fcov .two',$('pd')).forEach(yearly);$('fNm').focus()}});
/* 주요치료비: 치료마다 따로 나오는 특약이면 적은 금액은 치료 한 가지의 것이다. 한 해에 모두 받을 때의 금액을 옆에 보여 준다 */
const yearly=li=>{const c=li.querySelector('.ea [data-il]'),v=c&&amt(li.querySelector('[data-k]').value);if(c)c.parentNode.querySelector('em').textContent=c.checked&&v>0?` · 한 해에 모두 받으면 ${man(v*Rules.times(c.dataset.il,$('fCo').value.trim()))}`:''};
const field=p=>k=>{ const o=M.S.now.T[k],v=p&&p.cov[k],ill=p&&p.ill&&p.ill[k],now=o.st==='none'?'현재 미가입':'현재 '+R.text(o).replace(/^연 최대 /,'연 '),each=Rules.MAIN.has(k),pre=each?'연 1회':(R.PRE[k]||'').trim();
  return `<li class="${o.st}${each?' two':''}"><label for="f_${k}"><b>${esc(Rules.NAME[k])}${pre&&pre!=='최고'?` <small>${pre}</small>`:''}</b><small>${esc(now)}${k==='silson'?'':` · 권장 ${man(M.rec[k])}`}</small></label>${PtData.PAIR[k]?`<label class="il"${v?'':' hidden'}><input type="checkbox" data-il="${k}"${ill?' checked':''}><span>질병만</span></label>`:''}${k==='silson'?`<span class="u ck"><input type="checkbox" id="f_${k}" data-k="${k}"${v?' checked':''}><i>포함</i></span>`:`<span class="u"><input id="f_${k}" data-k="${k}" inputmode="text" maxlength="12" autocomplete="off" value="${v?esc(num(v)):''}"><i>만원</i></span>`}${each?`<label class="il ea"${v?'':' hidden'}><input type="checkbox" data-il="${k}"${ill?' checked':''}><span>치료마다 따로 나오는 특약<em></em></span></label>`:''}</li>` };
const count=()=>{const n=all('#fCov2 [data-k]').filter(t=>t.type==='checkbox'?t.checked:t.value.trim()).length,m=[...$('fMore').children].filter(l=>l.querySelector('.mt').value.trim()).length;$('fAllN').textContent=n?n+'가지 적음':'';$('fOthN').textContent=m?m+'가지 적음':''};
function form(id){ const p=X().prods.find(x=>x.id===id);ed=p?p.id:null;$('pdT').textContent=p?'새 상품 고치기':'새 상품 적기';$('fCo').value=p?p.co:'';$('fNm').value=p?p.name:'';$('fPr').value=p?num(p.prem):'';$('fYr').value=p?p.years:20;$('fEnd').value=p?p.end:'90세';$('fRe').checked=!!(p&&p.renew);
  FL=PtData.finds(M.D);
  $('fCov').innerHTML=CORE.map(field(p)).join('');$('fCov2').innerHTML=REST.map(field(p)).join('');$('fMore').innerHTML=(p&&p.more.length?p.more:[['',0]]).map(x=>more(...x)).join('');[...$('fMore').children].forEach(goes);all('.fcov .two',$('pd')).forEach(yearly);$('fAll').open=!!p&&REST.some(k=>p.cov[k]);$('fOth').open=!!p&&p.more.length>0;count();
  $('fIn').innerHTML=ID.map(i=>`<label><input type="checkbox" value="${i}"${(p?has(plan(i).add,p.id):i===X().sel)?' checked':''}><span>플랜 ${i}</span></label>`).join('');$('fDel').hidden=!p;$('fMsg').textContent='';$('pd').showModal();$('pd').querySelector('.db').scrollTop=0;if(!p&&matchMedia('(hover:hover)').matches)$('fCo').focus();else $('pd').focus() }
$('fMoreAdd').onclick=()=>{$('fMore').insertAdjacentHTML('beforeend',more());$('fMore').lastElementChild.querySelector('input').focus()};$('fMore').addEventListener('click',e=>{const b=e.target.closest('.rm');if(b){const l=b.closest('li');if($('fMore').children.length>1)l.remove();else{l.querySelector('.mt').value=l.querySelector('.ma').value='';goes(l)}count()}});
/* 적은 금액을 읽어 다시 보여 준다 */
$('pd').addEventListener('input',e=>{const t=e.target;$('fMsg').textContent='';t.classList.remove('bad');const l=t.dataset.k&&t.closest('li').querySelector('.il');if(l)l.hidden=!t.value.trim();if(t.matches('.mt'))goes(t.closest('li'));if(t.id==='fCo')all('.fcov .two',$('pd')).forEach(yearly);else if(t.closest('.two'))yearly(t.closest('.two'));count()});
$('pd').addEventListener('focusout',e=>{const t=e.target;if(t.matches('.u input:not([type=checkbox])')){const v=amt(t.value);t.classList.toggle('bad',isNaN(v));if(v&&!isNaN(v))t.value=num(v)}else if(t.id==='fPr'){const v=cash(t.value);t.classList.toggle('bad',!!t.value&&isNaN(v));if(v)t.value=num(v)}else if(t.id==='fEnd'&&/^\d+$/.test(t.value.trim()))t.value=t.value.trim()+'세'});
$('pdX').onclick=()=>$('pd').close();$('pd').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input:not([type=checkbox])')){e.preventDefault();e.target.blur()}});
$('fDel').onclick=()=>{ if(!ed)return;X().prods=X().prods.filter(x=>x.id!==ed);X().plans.forEach(p=>p.add=p.add.filter(i=>i!==ed));$('pd').close();paint(true) };
$('pdF').onsubmit=e=>{ e.preventDefault();const say=(t,el)=>{$('fMsg').textContent=t;if(el){const d=el.closest('details');if(d)d.open=true;el.focus();el.classList.add('bad')}},prem=cash($('fPr').value),yr=+$('fYr').value,cov={},ill={},mo=[];all('.bad',$('pd')).forEach(x=>x.classList.remove('bad'));
  if(!$('fNm').value.trim())return say('상품 이름을 적으십시오.',$('fNm'));if(!(prem>0))return say('월 보험료를 숫자로 적으십시오.',$('fPr'));if(!(yr>=1&&yr<=60))return say('납입 기간을 1년에서 60년 사이로 적으십시오.',$('fYr'));
  for(const t of all('.fcov [data-k]',$('pd'))){ const k=t.dataset.k;if(t.type==='checkbox'){if(t.checked)cov[k]=1;continue}const v=amt(t.value);if(isNaN(v))return say('가입금액을 숫자로 적으십시오. 예: 3000, 1억',t);if(v){cov[k]=v;const c=t.closest('li').querySelector('[data-il]');if(c&&c.checked)ill[k]=1} }
  for(const li of $('fMore').children){ const t=li.querySelector('.mt'),a=li.querySelector('.ma'),v=amt(a.value);if(!t.value.trim()&&!a.value.trim())continue;if(!t.value.trim())return say('보장 이름을 적으십시오.',t);if(!(v>0))return say('가입금액을 숫자로 적으십시오. 예: 3000, 1억',a);mo.push([t.value.trim(),v]) }
  if(!Object.keys(cov).length&&!mo.length)return say('가입금액을 하나 이상 적으십시오.',$('f_ca'));
  const x=X(),p={id:ed||'p'+(++x.n),co:$('fCo').value.trim(),name:$('fNm').value.trim(),prem,years:yr,end:$('fEnd').value.trim(),renew:$('fRe').checked,cov,ill,more:mo},i=x.prods.findIndex(y=>y.id===p.id);i<0?x.prods.push(p):x.prods[i]=p;
  const on=all('#fIn input').filter(c=>c.checked).map(c=>c.value);x.plans.forEach(q=>{q.add=q.add.filter(y=>y!==p.id);if(on.includes(q.id))q.add.push(p.id)});if(on.length&&!on.includes(x.sel))x.sel=on[0];$('pd').close();paint(true) };

/* ---------- 발표 화면 ---------- */
const box=$('pt');let send=null,late=false;
function present(scene){ if(!S.rep)return;const x=X(),[y,m,d]=S.issue.split('-').map(Number);send=json({cm:'data',doc:S.doc,today:S.today,rec:S.rec,prods:x.prods,plans:x.plans.filter(used),first:used(plan())?x.sel:'',cust:S.cust||'고객',who:S.who||'○○○',date:[y,m,d],scene});
  const f=document.createElement('iframe');f.title='PT 화면';f.allow='fullscreen';if(self.ONE)f.srcdoc=ONE.show();else f.src='show.html?v=408';box.replaceChildren(f);box.showModal();f.addEventListener('load',()=>f.focus()) }
/* 발표 화면에서 바꾼 구성과 권장 금액을 그대로 받아 온다 */
function take(m){ for(const q of Array.isArray(m.plans)?m.plans:[]){const p=X().plans.find(z=>z.id===q.id);if(p&&Array.isArray(q.out)&&Array.isArray(q.add))Object.assign(p,{out:q.out.map(Number).filter(i=>S.doc.contracts[i]),add:q.add.filter(i=>X().prods.some(z=>z.id===i)),mod:q.mod||{}})}late=true;if(JSON.stringify(m.rec||{})!==JSON.stringify(S.rec))S.setRec(m.rec||{}) }
addEventListener('message',e=>{ const f=box.firstElementChild;if(!f||e.source!==f.contentWindow||!e.data)return;const k=e.data.cm;if(k==='ready'&&send)f.contentWindow.postMessage(send,'*');if(k==='save')take(e.data);if(k==='print')one(e.data);if(k==='close')box.close() });
/* 발표 화면에서 「이 장 인쇄」: 0은 표지, 1~8은 보고서의 같은 쪽, 9~15는 고른 플랜의 제안서에서 같은 내용의 쪽 */
async function one(m){ const f=box.firstElementChild,n=+m.n,say=t=>{if(f.contentWindow)f.contentWindow.postMessage({cm:'printed',text:t},'*')},fake={disabled:false,textContent:''},note={textContent:''};take(m);
  try{ let h='',nm,cap; if(n<9){const R=await S.draw();h=R.html[n];nm=S.own();cap=S.caps()[n]}
    else{const i=X().plans.some(p=>p.id===m.plan&&used(p))?m.plan:(X().plans.find(used)||{}).id;if(!i)return say('플랜을 고르면 인쇄할 수 있습니다.');const H=await pages(i);h=H.html[n-9];nm=paperOf(i);cap=H.cap[n-9]}
    if(!h)return say('이 장은 종이로 준비되지 않았습니다.');await S.printOut([h],nm,cap,fake,note);say(note.textContent||'인쇄 창을 열었습니다.') }catch(x){console.error(x);say('종이를 만들지 못했습니다. 다시 눌러 주십시오.')} }
box.addEventListener('close',()=>{box.replaceChildren();send=null;if(late&&!$('plan').hidden)paint(true);late=false});
$('goPt').onclick=async()=>{if(await names($('msg'),true))present(0)};
$('pShow').onclick=async()=>{ const m=$('pMsg2');m.textContent='';if(!await names(m))return;if(!X().plans.some(used)){m.textContent='넣을 상품이나 바꿀 계약을 먼저 고르십시오.';return}present(9) };
S.onRec=()=>{if(S.X&&!$('plan').hidden&&!box.open)paint(true)};
Object.assign(S,{present,planData:data,planPages:pages,planModel:()=>M,planUsed:used});
}
