/* 화면을 움직이는 코드. 서류를 읽고(Reader) 검산하고(Check) 분류해 계산한 뒤(Report) 쪽을 그린다(Pages).
   고객 자료는 「자료 저장」을 눌렀을 때만 이 기기에 남기고(kept.js), 그 밖에 남기는 것은 담당자 이름, 바꾼 권장 금액, 고른 칸, 오늘 만든 보고서 수뿐이다. */
{
'use strict';
const $=id=>document.getElementById(id),esc=Pages.esc,num=v=>Number(v).toLocaleString('en-US'),wait=ms=>new Promise(r=>setTimeout(r,ms)),two=v=>String(v).padStart(2,'0');
const PAGE={Cover:'표지',All:'전체 보장 가입 현황',Core:'핵심 보장 가입 현황',Trend:'최신 의료 트렌드와 보장',Claim:'진단 · 치료 보험금 청구 안내',Event:'수술 · 입원 · 사고 보험금 청구 안내',Rider:'특약별 보험금 청구 안내',Money:'보장성 · 저축성 보험',Renew:'갱신 안내'},caps=()=>S.R.names.map((n,i)=>(i?i+'쪽 ':'')+PAGE[n]);
/* 유니스페이스 안에서는 로그인한 사람마다 따로 남긴다 (여럿이 함께 쓰는 PC). UN = 유니스페이스에 넣을 때만 있는 부품(uni.js) */
const UN=self.UNI||null,PRE='caremap.'+(UN?UN.id+'.':''),store={get(k){try{return localStorage.getItem(PRE+k)||''}catch(e){return ''}},set(k,v){try{localStorage.setItem(PRE+k,v)}catch(e){}}};
/* 담당자가 바꾼 권장 금액만 남긴다. 33가지 밖의 이름이나 숫자가 아닌 것은 버린다 */
const keepRec=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>Ready.REC[k]>0&&+v>0&&+v!==Ready.REC[k]).map(([k,v])=>[k,+v])),oldRec=()=>{try{return keepRec(JSON.parse(store.get('rec2')||'{}'))}catch(e){return {}}};
/* 담당자가 고른 칸은 이 기기에 남겨 다음 서류에서도 쓴다. 특약 이름에 사람 이름이 붙은 것은 남기지 않는다 */
const oldPicks=()=>{try{return Pick.keep(JSON.parse(store.get('picks')||'{}'))}catch(e){return {}}},keepPicks=o=>store.set('picks',JSON.stringify(Object.fromEntries(Object.entries(o).filter(([k])=>{const n=k.split('\u0001')[1];return Report.noname(n)===n}).slice(-400))));
/* 담당자 이름은 한 번만 적고 이 기기가 기억한다 (직급도 이름 뒤에 함께 적는다). 유니스페이스에 넣을 때는 로그인 정보로 채운다 */
const oldWho=()=>{const w=store.get('who'),t=store.get('title');if(!t)return w;const v=w?w+' '+t:'';store.set('who',v);store.set('title','');return v};
const S={inbox:UN?UN.send:null,ready:UN?UN.ready:null,sent:null,who:UN?UN.who:oldWho(),reg:Mark.reg(store.get('reg')),cust:'',doc:null,rep:null,chk:null,R:null,rec:oldRec(),picks:oldPicks(),raw:null,hand:{},at:null,asked:[],names:[],sid:'',no:'',issue:'',today:null,run:0,cancel:false,turn:0};
window.CareMap=S;

/* ---------- 색이 차오르는 사람: 찬 높이가 준비도다. 발표 화면과 같은 그림을 이 화면에서도 쓴다 ---------- */
const CORE=Rules.CORE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const Fig=(()=>{ const box=document.createElement('div');box.className='fig';box.setAttribute('aria-hidden','true');
  box.innerHTML='<i class="orb"></i><i class="orb b"></i><i class="fl"></i><canvas></canvas><div class="lv"><small></small><p><b>0</b><i>점</i></p><em></em></div>';
  const cv=box.querySelector('canvas'),lv=box.querySelector('.lv'),nb=lv.querySelector('b'),nm=lv.querySelector('small'),em=lv.querySelector('em'),body=Figure.make(cv),A={a:0,k:0},tw={};let raf=0,seen=true,num=null,last='';
  new IntersectionObserver(L=>{seen=L[L.length-1].isIntersecting}).observe(box);
  const to=(k,v,ms)=>{tw[k]={f:A[k],v,t0:performance.now(),ms:calm?1:ms}},kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  function frame(t){ raf=0;if(!box.isConnected||!box.offsetParent)return;const mv=!!tw.a; for(const k in tw){const w=tw[k],x=Math.min(1,Math.max(0,(t-w.t0)/w.ms));A[k]=w.f+(w.v-w.f)*(1-Math.pow(1-x,3));if(x>=1)delete tw[k]}
    if(seen&&!document.querySelector('#pt[open],#view[open]')){ const w=box.clientWidth,h=box.clientHeight,d=Math.min(2,devicePixelRatio||1),W=Math.round(w*d),HH=Math.round(h*d);if(cv.width!==W||cv.height!==HH){cv.width=W;cv.height=HH;last=''}
      const now=A.a.toFixed(2)+'|'+A.k.toFixed(3);if(body&&W&&HH&&!((body.flat||calm)&&now===last)){last=now;body.draw({a:A.a,k:A.k,rot:calm?-.28:-.3+.05*Math.sin(t/2600),wave:calm?0:mv?1.5:.35,t:t/520})}
      if(num)num.textContent=Math.round(A.a) }
    kick() }
  /* el 자리로 옮긴다. num: 점수를 적는다 (true 면 그림 옆, 칸을 주면 그 칸), zero: 처음부터 차오른다 */
  function at(el,x={}){ if(box.parentNode!==el)el.append(box);num=x.num===true?nb:x.num||null;last='';lv.classList.toggle('on',num===nb);nm.textContent=x.label||'';em.textContent='';if(x.zero){A.a=A.k=0;box.classList.remove('nx');for(const k in tw)delete tw[k]}kick() }
  /* v 찬 높이, k 색의 깊이 (0 지금, 1 제안 뒤), note 점수 아래 작은 글 */
  return {at,set(v,k=0,ms=1500,note=''){lv.classList.toggle('c3',v>=99.5);box.classList.toggle('nx',k>.5);em.textContent=note;to('a',v,ms);to('k',k,ms);kick()}} })();

/* ---------- 첫 화면 ---------- */
Fig.at($('map1'),{zero:true});Fig.set(100,0,2600);
const whoLine=()=>{$('whoB').innerHTML=S.who?`담당 <b>${esc(S.who)}</b><u>${S.reg?'바꾸기':'고유번호 적기'}</u>`:'<u>담당자 이름 적기</u>'},setReg=v=>{S.reg=Mark.reg(v);store.set('reg',S.reg);whoLine()},setWho=v=>{S.who=String(v||'').replace(/\s+/g,' ').trim().slice(0,24);store.set('who',S.who);whoLine()};
/* 이름을 모르면 창을 띄워 한 번 묻는다 -> 적으면 true, 그만두면 false. 고유번호는 적고 싶을 때만 적는다 (종이 맨 위에 들어간다). 유니스페이스에서는 이름이 로그인한 사람으로 정해져 있어 고유번호만 적는다.
   이름만 다른 사람으로 바꾸면 앞사람 번호가 따라가지 않게 한 번 더 확인을 받는다 */
const askWho=again=>S.who&&!again?Promise.resolve(true):new Promise(res=>{ const d=$('wn'),i=$('wnI'),q=$('wnR'),m=$('wnM'),HOW='청약서나 상품설명서의 설계사 정보에 있습니다. 적으면 종이의 쪽마다 맨 위에 들어갑니다.',hint=(t,b)=>{m.textContent=t;m.classList.toggle('bad',!!b)};i.value=S.who;i.readOnly=!!UN;q.value=S.reg;hint(HOW);q.oninput=()=>hint(HOW);let done=false,seen=false;const first=v=>String(v||'').trim().split(/\s+/)[0];const end=v=>{if(done)return;done=true;if(d.open)d.close();res(v)};
  $('wnF').onsubmit=e=>{e.preventDefault();if(!i.value.trim())return i.focus();const n=q.value.replace(/\D/g,'').length;if(q.value.trim()&&n!==Mark.LONG){hint(`고유번호는 숫자 ${Mark.LONG}자리입니다. 적으신 것은 ${n}자리입니다.`,1);return q.focus()}if(!UN&&!seen&&S.reg&&S.who&&Mark.reg(q.value)===S.reg&&first(i.value)!==first(S.who)){seen=true;hint(`이름이 바뀌었습니다. ${first(i.value)} 님의 고유번호가 맞는지 확인해 주십시오.`,1);q.focus();return q.select()}if(!UN)setWho(i.value);setReg(q.value);end(true)};$('wnX').onclick=()=>end(false);d.oncancel=()=>end(false);d.showModal();const f=UN||S.who&&!S.reg?q:i;f.focus();f.select() });
whoLine();$('whoB').onclick=()=>askWho(true);$('form').addEventListener('submit',e=>e.preventDefault());
$('pdf').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)start(f)});
for(const n of ['dragover','drop','dragleave'])document.addEventListener(n,e=>{ if(n!=='dragleave')e.preventDefault(); $('drop').classList.toggle('over',n==='dragover'); if(n==='drop'){const f=e.dataTransfer&&e.dataTransfer.files[0];if(f&&!$('home').hidden)start(f)} });
const show=v=>{for(const id of ['home','work','fail','result','fix','plan'])$(id).hidden=id!==v;$('more').hidden=!['result','fix','plan'].includes(v);$('goPlan').hidden=v==='plan';$('goFix').hidden=v==='fix';menu(false);unpick();scrollTo(0,0)};
/* 고객과 함께 보는 화면이라 담당자가 할 일은 모두 점 세 개 안에 둔다. 하나를 고르거나 밖을 누르면 닫힌다 */
const MN=$('menu'),menu=on=>{MN.hidden=!on;$('more').setAttribute('aria-expanded',!!on);if(!on)arm(false)}; $('more').onclick=()=>menu(MN.hidden);
document.addEventListener('pointerdown',e=>{if(!MN.hidden&&!e.target.closest('#menu,#more'))menu(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!MN.hidden){menu(false);$('more').focus()}});
MN.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id!=='fresh')menu(false)});
/* 화면 아래에 잠깐 뜨는 글. ms 가 0 이면 다음 글이 올 때까지 둔다 */
let tt=0; const tell=(t,ms=4600)=>{const b=$('toast');clearTimeout(tt);b.textContent=t;b.classList.add('on');if(ms)tt=setTimeout(()=>b.classList.remove('on'),ms)};
/* 저장하지 않은 고객은 실수로 지워지지 않게 두 번 눌러야 처음으로 간다 */
let at2=0; const arm=on=>{const b=$('fresh');clearTimeout(at2);b.classList.toggle('armed',on);b.querySelector('b').textContent=on?'저장하지 않고 나가기':'처음 화면';$('keep').classList.toggle('hot',on);if(on)at2=setTimeout(()=>arm(false),4000)}; $('fresh').onclick=async()=>{if(S.sid){try{await S.flush()}catch(e){return}return home()}$('fresh').classList.contains('armed')?home():arm(true)};
const home=()=>{S.run++;S.cancel=true;for(const k of ['doc','raw','rep','chk','R','X'])S[k]=null;S.asked=[];S.hand={};S.cust=S.sid='';S.rec=oldRec();if(S.onHome)S.onHome();$('strip').innerHTML='';$('slides').innerHTML='';show('home');Fig.at($('map1'),{zero:true});Fig.set(100,0,2600)};
$('stop').onclick=$('again').onclick=home; $('brand').onclick=()=>{if(!$('plan').hidden||!$('fix').hidden)back();else if($('result').hidden)home()};

/* ---------- 서류 읽기 ---------- */
/* 파일 하나로 묶은 판에서는 self.ONE 이 글꼴과 부품을 파일 안에서 꺼내 준다 */
let lib=null; const pdfjs=()=>lib||(lib=self.ONE?ONE.pdfjs().catch(e=>{lib=null;throw e}):new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';ok(pdfjsLib)};s.onerror=()=>{lib=null;no(new Error('PDF 읽는 부품을 불러오지 못했습니다. 인터넷 연결을 확인하십시오.'))};document.head.append(s)}));
(window.requestIdleCallback||(f=>setTimeout(f,900)))(()=>pdfjs().catch(()=>{}));
const ask=(why,T)=>new Promise(res=>{ const d=$('pw'),bad=why===2; T=Array.isArray(T)?T:['비밀번호가 걸린 서류입니다','서류를 열 비밀번호를 적으십시오. 비밀번호는 저장하지 않습니다.']; $('pwT').textContent=T[0]; $('pwS').textContent=bad?'비밀번호가 맞지 않습니다. 다시 적으십시오.':T[1]; $('pwS').className=bad?'bad':''; $('pwI').value=''; let done=false; const end=v=>{if(done)return;done=true;$('pwI').value='';if(d.open)d.close();res(v)};
  $('pwF').onsubmit=e=>{e.preventDefault();const v=$('pwI').value;if(v)end(v)}; $('pwX').onclick=()=>{S.cancel=true;end(null)}; d.oncancel=()=>{S.cancel=true;end(null)}; d.showModal(); $('pwI').focus() });
/* text = 접수함으로 보낼 글 (Fresh.stop). 고칠 것이 있어 멈춘 서류에만 준다. 특약을 보낼 때와 같은 단추를 쓴다 */
let stopped=null; function fail(t,s,list,text){ $('failT').textContent=t;$('failS').textContent=s||'';$('failL').innerHTML=(list||[]).slice(0,40).map(x=>`<li>${esc(x)}</li>`).join('');$('failL').hidden=!(list||[]).length;stopped=text?{text,at:'',going:false}:null;stopUI();show('fail') }
function stopUI(){ const x=stopped,b=$('failSend'); b.hidden=$('failM').hidden=!x;$('again').className=x?'line':'gold'; if(!x)return; b.disabled=x.going;b.classList.toggle('done',!!x.at);b.innerHTML=x.going?'보내는 중':x.at?CK+'보냈습니다':'접수함으로 보내기';$('failM').textContent=x.at?`${x.at}에 보냈습니다.`:'고객 이름은 보내지 않습니다.' }
$('failSend').onclick=async()=>{ const x=stopped; if(!x||x.going||x.at)return; x.going=true;stopUI(); x.at=await deliver({items:[],policy:[],fix:x.text},()=>x.text,'보낼 내용을'); x.going=false; if(stopped===x)stopUI() };
/* 읽은 서류나 저장한 고객을 올려 계산한다. o = {chk 합계와 대조한 수, cust 이름, hand 손으로 고친 것, X 제안, no 발행 번호} -> 계산이 맞지 않으면 까닭들. 고른 칸이나 고친 것 때문에 맞지 않으면 그것만 빼고 올린다 */
function seat(doc,o){ const D=Learn.put(Rules.pay(Learn.strip(doc))),P=Learn.size?Rules.pay(Learn.strip(doc)):D,d=new Date(),day=`${d.getFullYear()}-${two(d.getMonth()+1)}${two(d.getDate())}`,hand=o.hand||{}; let t=null; S.today=[d.getFullYear(),d.getMonth()+1]; S.issue=`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
  for(const [raw,picks,h] of [D,...D===P?[]:[P]].flatMap(x=>[[x,S.picks,hand],[x,{},hand],[x,S.picks,{}],[x,{},{}]])){ const a=Hand.put(Pick.put(raw,picks).doc,h),rep=Report.build(a.doc,S.today); t={raw,picks,hand:h,doc:a.doc,at:a.at,rep}; if(!rep.errs.length)break } if(t.rep.errs.length)return t.rep.errs.map(String);
  if(o.no&&o.no.includes(' '+day+'-'))S.no=o.no; else{ let c={}; try{c=JSON.parse(store.get('no')||'{}')}catch(e){} const n=c.d===S.issue?c.n+1:1; store.set('no',JSON.stringify({d:S.issue,n})); S.no=`No. ${day}-${two(n)}` }
  Object.assign(S,t,{asked:Check.names(Rules.run(t.raw)),chk:o.chk,X:o.X||null,cust:o.cust,names:Check.names(t.rep)}); return null }
async function start(file){ if(!S.who)await askWho(); const id=++S.run,rd=S.ready?S.ready():null;S.cancel=false; const live=()=>id===S.run; show('work');Fig.at($('map2'),{zero:true});$('cnt').innerHTML='';$('step').textContent='서류를 여는 중입니다'; const t0=performance.now();
  try{ const data=new Uint8Array(await file.arrayBuffer()),js=await pdfjs();
    let doc=await Reader.read(js,data,{password:ask,progress:(p,n)=>{ if(!live())throw new Error('stop'); Fig.set(p/n*100,0,500);$('cnt').innerHTML=`${p}<small>/ ${n}쪽</small>`;$('step').textContent='서류를 읽고 있습니다' }}); if(!live())return;
    const kd=Check.kind(doc); if(!kd.ok)return fail(kd.t,kd.s);
    $('step').textContent='서류 합계와 대조하고 있습니다'; await wait(60); const chk=Check.totals(doc); if(rd)await rd; if(!live())return; if(!chk.ok)return fail('서류 합계와 맞지 않아 멈췄습니다.','잘못된 금액이 고객에게 나가지 않도록 보고서를 만들지 않았습니다. 접수함으로 보내시면 읽는 방법을 고치겠습니다.',chk.bad,Fresh.stop(doc,'서류 합계와 맞지 않음',chk.bad,chk.who));
    doc=Rules.pay(doc);      /* 서류 합계와 맞춘 뒤에, 가입금액으로 적힌 특약을 받는 금액으로 바꾼다 */
    const er=seat(doc,{chk,cust:doc.name.length===1?doc.name[0]:''}); if(er)return fail('계산을 다시 확인해야 합니다.','같은 금액을 두 가지 방법으로 더한 값이 서로 다릅니다. 접수함으로 보내시면 계산을 고치겠습니다.',er,Fresh.stop(doc,'두 가지로 더한 값이 다름',er,doc.contracts.flatMap((c,i)=>er.some(t=>t.includes(Rules.SHOW[c.company]||c.company))?[i]:[]))); $('step').textContent='보고서를 그리고 있습니다'; await wait(30); await draw(); if(!live())return; S.ms=Math.round(performance.now()-t0); result() }
  catch(e){ if(!live())return; if(S.cancel)return home(); console.error(e); if(e&&e.name==='InvalidPDFException')return fail('열 수 없는 파일입니다.','PDF 파일이 아니거나 파일이 손상되었습니다. 보장분석지를 다시 저장해 넣어 주십시오.');
    const m=String(e&&e.message||e); if(/인터넷/.test(m))return fail('서류를 읽지 못했습니다.',m); fail('서류를 읽지 못했습니다.','처음 보는 모양의 서류일 수 있습니다. 접수함으로 보내시면 읽는 방법을 고치겠습니다.',[m],Fresh.stop(null,'서류를 읽지 못함',[m,...String(e&&e.stack||'').split('\n').filter(t=>/:\d+:\d+/.test(t)).slice(0,4).map(t=>t.trim().replace(/\(?(?:https?|file|blob):\S*\/([^\/\s)]+)\)?/,'$1'))])) } }

/* ---------- 쪽 그리기와 결과 화면 ---------- */
const opt=()=>({name:S.cust||'고객',who:S.who,date:S.doc.date[0].split('-').map(Number),issue:S.issue,no:S.no,reg:S.reg,rec:S.rec,pol:Object.values(S.hand).some(e=>Hand.size(e)>0||e.ok)});
async function draw(){ const id=++S.turn,R=await Pages.build(S.rep,opt(),Sheet.measure); if(id===S.turn)S.R=R; return R }
const seen=new ResizeObserver(L=>{for(const e of L)e.target.style.setProperty('--s',e.contentRect.width/794)});
const paper=(html,live)=>{const p=document.createElement('div');p.className='paper';p.innerHTML=`<div class="sheet">${html}</div>`;p.firstElementChild.inert=!live;seen.observe(p);return p};
/* 쪽 그림을 늘어놓는다. nm = {t 제목, f 파일 이름 앞부분, redo 다시 그려 받기} (인쇄할 때 쓴다) */
const own=()=>({t:`유니스 케어맵 ${S.cust||'고객'} 님`,f:`유니스_케어맵_${S.cust||'고객'}님`,redo:async()=>{await draw();strip();return S.R.html}});
const CK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.4 10.4l3.1 3.1 6.1-6.7"/></svg>';
function strip(b,H,C,nm){ b=b||$('strip');H=H||S.R.html;C=C||caps(); if(b.children.length!==H.length){b.innerHTML=H.map((_,i)=>`<div class="pg" data-i="${i}"><button type="button" class="pv"><div></div><span></span></button><button type="button" class="ck" aria-pressed="false">${CK}</button></div>`).join('');if(PS&&PS.b===b)unpick()}
  [...b.children].forEach((g,i)=>{const v=g.firstElementChild;v.setAttribute('aria-label',C[i]+' 크게 보기');v.lastElementChild.textContent=C[i];v.firstElementChild.replaceWith(paper(H[i]));const k=g.lastElementChild;k.title='인쇄할 장으로 고르기';k.setAttribute('aria-label',C[i]+' 인쇄할 장으로 고르기')});
  if(PS&&PS.b===b)Object.assign(PS,{H,C,nm:nm||own()});
  b.onclick=e=>{const g=e.target.closest('.pg');if(!g)return;const i=+g.dataset.i;if(e.target.closest('.ck')){if(!PS||PS.b!==b)PS={b,on:new Set()};Object.assign(PS,{H,C,nm:nm||own()});PS.on.has(i)?PS.on.delete(i):PS.on.add(i);bar()}else open(H,C,i,nm)} }
/* ---------- 여러 장 골라 인쇄: 하나라도 고르면 화면 아래에 단추가 나온다 ---------- */
let PS=null; const PB=$('pbar'),unpick=()=>{if(!PS)return;const b=PS.b;PS=null;PB.hidden=true;document.body.classList.remove('picking');b.querySelectorAll('.pg').forEach(g=>{g.classList.remove('on');g.lastElementChild.setAttribute('aria-pressed',false)})};
function bar(){ if(!PS.on.size)return unpick(); const all=PS.on.size===PS.H.length; [...PS.b.children].forEach((g,i)=>{const on=PS.on.has(i);g.classList.toggle('on',on);g.lastElementChild.setAttribute('aria-pressed',on)}); $('pbN').textContent=PS.on.size;$('pbA').hidden=all;PB.hidden=false;document.body.classList.add('picking') }
/* 쪽 번호로 적는 이름: 「표지_1_2_5쪽」 */
const tailOf=C=>{const L=C.map(c=>(/^(\d+)쪽/.exec(c)||[])[1]||c);return L.join(' ')+(/^\d+$/.test(L[L.length-1])?'쪽':'')};
async function outSome(pdf){ if(!PS||outing)return; const mine=PS.b===$('strip'),L=()=>[...PS.on].sort((x,y)=>x-y),go=async()=>{const I=L(),P=I.map(i=>PS.H[i]),nm=PS.nm,tail=tailOf(I.map(i=>PS.C[i])),what=I.length===PS.H.length?'전체를':`고른 ${I.length}장을`; if(pdf){if(await savePdf(low,P,nm.t,`${nm.f}_${tail.replace(/[\s·,/]+/g,'_')}_${S.issue}.pdf`,end))end.textContent=`${what} PDF로 저장했습니다.`}else await printOut(P,nm,tail,low,end,what)};
  if(mine)return paperOut(go); if(!S.who){if(!await askWho())return;if(PS&&PS.nm.redo)await PS.nm.redo()} if(!PS)return; outing=true;try{await go()}finally{outing=false} }
$('pbA').onclick=()=>{PS.H.forEach((_,i)=>PS.on.add(i));bar()}; $('pbX').onclick=unpick; $('pbS').onclick=()=>outSome(true); $('pbP').onclick=()=>outSome(false);
const OKI='<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#1F181A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="10"/><path d="M6.8 11.3l2.9 2.9 5.6-6.1"/></svg>';
/* 이름 칸은 적은 만큼만 넓어진다 */
const cv=document.createElement('canvas').getContext('2d'); const grow=()=>{const e=$('cust'),c=getComputedStyle(e),t=e.value;if(!t){e.style.width='';return} cv.font=`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;e.style.width=Math.ceil(cv.measureText(t).width+[...t].length*(parseFloat(c.letterSpacing)||0)+parseFloat(c.fontSize)*.12)+'px'};
addEventListener('resize',()=>{if(S.rep)grow()}); if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{if(S.rep)grow()});
/* 보장 준비도 세 가지. 권장 금액을 바꾸면 여기와 보고서, 제안이 함께 바뀐다 */
const LN=[['core','핵심 보장'],['all','전체 보장'],['trend','최신 의료 트렌드']];
function score(){ const sc=Ready.scores(Ready.table(S.rep.M,Object.assign({},Ready.REC,S.rec),Check.ask(S.rep)));S.sc=sc; const b=$('sc3');
  if(!b.children.length)b.innerHTML='<h2>보장 준비도</h2>'+LN.map(([k,t])=>`<div class="${k}"><span>${t}</span><p><b>0</b><i>점</i></p><u aria-hidden="true"><i></i></u></div>`).join('');
  LN.forEach(([k],i)=>{const e=b.children[i+1],v=e.querySelector('u i');e.classList.toggle('c3',sc[k]>99);if(i)e.querySelector('b').textContent=sc[k];requestAnimationFrame(()=>requestAnimationFrame(()=>v.style.width=sc[k]+'%'))});
  const n=Object.keys(S.rec).length;$('recN').textContent=n?n+'가지 바꿈':'';if(!$('result').hidden){Fig.at($('map3'),{num:b.children[1].querySelector('b')});Fig.set(sc.core)} }
/* 숫자는 고친 자료로 세고, 서류 합계와의 대조는 처음 읽은 자료로 한 것을 그대로 알린다 */
function facts(){ const {rep,chk}=S,n=Object.values(S.hand).reduce((a,e)=>a+Hand.size(e),0);
  $('stat').innerHTML=[['월 보험료',num(rep.prem),'원'],['보험사',rep.cos.length,'곳'],['계약',chk.contracts,'건'],['특약',num(S.doc.contracts.reduce((a,c)=>a+c.riders.length,0)),'개'],['조회 기준일',S.doc.date[0].split('-').map(Number).join('. ')+'.','']].map(([a,b,c])=>`<div><dt>${a}</dt><dd>${b}<small>${c}</small></dd></div>`).join('');
  $('okay').innerHTML=OKI+`<span><b>서류 합계와 모두 일치합니다.</b> 특약 ${num(chk.riders)}개를 다시 더해 서류의 숫자 ${num(chk.cells)}개와 하나씩 대조했습니다.${chk.skip?' 「3대비급여실손」 금액은 보고서에 쓰지 않아 대조에서 뺐습니다.':''}${n?` <b class="by2">그 뒤 담당자가 ${n}곳을 고쳤습니다.</b>`:''}</span>` }
function result(){
  $('cust').value=S.cust;$('msg').textContent=S.cust?'':'고객 이름을 적어 주십시오.'; allH=allN=false; S.sent=null; onC=0; opC.clear(); $('whQ').value=''; facts(); holds(); news(); places();
  strip(); show('result'); grow(); Fig.at($('map3'),{zero:true}); score() }
/* ---------- 확인할 것: 들어갈 칸을 정하지 못한 특약과, 서류에 묶음 이름만 온 계약. 줄마다 할 일을 하나씩 적는다 ---------- */
let allH=false,HL=[],HW=0,WC=new Set(); const ro=s=>{const c=s.replace(/[^가-힣]+$/,'').slice(-1).charCodeAt(0)-44032;return c%28&&c%28!==8?'으로':'로'},amtW=a=>+a?Ready.man(+a):'가입',coN=c=>Rules.SHOW[c.company]||c.company;
function holds(){ const L=S.asked.map(h=>({k:'r',id:Pick.id(h.co,h.name,h.std),co:h.co,name:h.name,std:h.std,amt:h.amt,n:h.n,ci:h.rs[0].ci})),m=new Map(L.map(x=>[x.id,x]));
  S.raw.contracts.forEach((c,ci)=>c.riders.forEach(r=>{const id=Pick.of(c,r);if(!S.picks[id])return;const x=m.get(id);if(!x){const y={k:'r',id,co:coN(c),name:r.name,std:r.std,amt:+r.amt||0,n:1,ci,mv:1};m.set(id,y);L.push(y)}else if(x.mv){x.n++;x.amt=Math.max(x.amt,+r.amt||0)}}));
  const live=new Set();S.doc.contracts.forEach(c=>c.riders.forEach(r=>live.add(Pick.of(c,r))));
  const A=L.filter(x=>live.has(x.id)).map(x=>({...x,pick:S.picks[x.id]||null,pn:Report.pname(S.raw.contracts[x.ci])})),B=S.raw.contracts.map((c,ci)=>({k:'c',ci,co:coN(c),name:Report.pname(c),e:S.hand[ci]||{}})).filter(x=>Hand.vague(S.raw.contracts[x.ci])),wait=x=>x.k==='c'?!x.e.ok:!x.pick;
  HL=[...A.filter(wait),...B.filter(wait),...A.filter(x=>!wait(x)),...B.filter(x=>!wait(x))]; const w=HL.filter(wait).length,few=!allH&&HL.length>8;
  $('fixN').textContent=w?w+'건':'';$('moreD').hidden=!w;$('more').setAttribute('aria-label','담당자 메뉴'+(w?`, 확인할 것 ${w}건`:''));WC=new Set([...HL.filter(wait).map(x=>x.ci),...S.asked.filter(h=>!S.picks[Pick.id(h.co,h.name,h.std)]).flatMap(h=>h.rs.map(q=>q.ci))]);HW=w;
  const todo=x=>x.k==='c'?(wait(x)?'증권을 보고 특약 이름과 금액을 맞추십시오.':`증권과 맞췄습니다.${Hand.size(x.e)?` ${Hand.said(x.e)}.`:''}`):wait(x)?(Rules.bundle(x.name)?'여러 보장을 더한 특약입니다. 맞는 특약명과 받는 금액을 고르십시오.':'맞는 특약명을 고르십시오.'):x.pick.ks[0]==='skip'?'33가지 밖의 특약으로 두었습니다.':`「${Pick.where(x.pick)}」${ro(Pick.where(x.pick))} 바꿨습니다.${x.pick.cond?` ${Pick.when(x.pick.cond)}.`:''}`,
    cost=x=>{if(x.k==='r')return amtW(x.pick&&x.pick.rate?Rules.cut1(x.amt*x.pick.rate):x.amt)+(x.n>1?` · ${x.n}개`:'');const c=S.doc.contracts[x.ci];return c.no_premium?'':c.paid_up?'납입 완료':num(c.premium||0)+'원'};
  $('hold').innerHTML=(few?HL.slice(0,6):HL).map((x,i)=>`<li class="${wait(x)?'':'ok'}"><b>${esc(x.co)}</b><span>${esc(Report.noname(x.name))}<small>${esc(todo(x))}</small></span><i>${cost(x)}</i><button type="button" class="hb" data-h="${i}">특약 수정</button></li>`).join('');
  $('holdMore').hidden=!few;$('holdMore').textContent=`${HL.length}건 모두 보기` }
$('goFix').onclick=()=>show('fix'); $('fBack').onclick=()=>back(); $('holdMore').onclick=()=>{allH=true;holds()}; $('hold').addEventListener('click',e=>{const b=e.target.closest('[data-h]'),x=b&&HL[+b.dataset.h];if(x)x.k==='c'?mend(x.ci):choose(x)});
/* ---------- 처음 보는 특약: 하나씩 확인한 적이 아직 없는 이름. 확인할 것 바로 아래에 두고, 저절로 넣은 특약명을 보여 준다 ---------- */
let allN=false,NL=[],NS=[]; const edits=()=>Object.values(S.hand).reduce((a,e)=>a+Hand.size(e),0);
function news(){ NL=Fresh.list(S.raw,S.picks,S.asked,S.hand); const up=new Set(HL.filter(x=>x.k==='r').map(x=>x.id)),n=edits(); NS=NL.filter(x=>!up.has(x.id)); const k=NS.length,h=HL.length;
  $('holdBox').hidden=!h&&!NL.length&&!n; $('hh').textContent=HW?`확인할 것 ${HW}건`:h?'확인을 마쳤습니다':k?`처음 보는 특약 ${num(k)}개`:`직접 고친 특약 ${n}곳`;
  $('holdS').textContent=HW?'고르시면 보고서, PT 화면, 제안서가 함께 바뀝니다. 잘 모르는 특약은 고르지 않고 그대로 보내셔도 됩니다.':h?`${h}건을 모두 확인했습니다. 접수함으로 보내면 다음 고객부터 저절로 맞게 들어갑니다.`:k?'케어맵이 아직 확인한 적 없는 이름입니다. 접수함으로 보내면 하나씩 확인해 다음부터 나오지 않게 합니다.':'접수함으로 보내면 다음 고객부터 저절로 맞게 읽도록 고칩니다.';
  $('hold').hidden=!h; $('newBox').hidden=!k; $('nh').hidden=!h; $('nh').textContent=`처음 보는 특약 ${num(k)}개`; $('newS').hidden=!h; $('newS').textContent='이름을 보고 저절로 넣었습니다. 함께 보내면 하나씩 확인합니다.';
  $('newMore').textContent=allN?'목록 닫기':'목록 보기';$('newMore').setAttribute('aria-expanded',allN);$('newL').hidden=!allN;
  $('newL').innerHTML=allN?NS.map((x,i)=>`<li class="ok"><b>${esc(x.co)}</b><span>${esc(Report.noname(x.name))}<small>${esc(Fresh.where(x))}</small></span><i>${amtW(x.amt)}${x.n>1?` · ${x.n}개`:''}</i><button type="button" class="hb" data-n="${i}">특약 수정</button></li>`).join(''):''; sendUI() }
$('newMore').onclick=()=>{allN=!allN;news()}; $('newL').addEventListener('click',e=>{const b=e.target.closest('[data-n]'),x=b&&NS[+b.dataset.n];if(x)mend(x.ci,{ri:x.ri})});
/* ---------- 접수함으로 보내기: 한 번 누르면 확인할 것, 처음 보는 특약, 직접 고친 것이 모두 들어간다. 고객 이름은 보내지 않는다.
   S.inbox 는 유니스페이스에 넣을 때 연결한다. 연결되지 않은 시험판에서는 보냈다고 하지 않고, 보낼 목록을 복사해 준다 ---------- */
/* 증권을 봐야 하는 계약: 서류에 묶음 이름만 있는 특약의 이름과 금액까지 보낸다 */
const policy=()=>HL.filter(x=>x.k==='c'&&!x.e.ok).map(x=>({co:x.co,pn:Report.noname(x.name),riders:S.raw.contracts[x.ci].riders.filter(Hand.vague1).map(r=>({name:Report.noname(r.name),std:r.std,amt:+r.amt||0}))}));
let going=false; const parcel=()=>({items:Fresh.pack(NL),policy:policy(),fix:edits()?Hand.text(Pick.put(S.raw,S.picks).doc,S.hand):''}),mark=p=>JSON.stringify([p.items,p.policy,p.fix]),count=()=>NL.filter(x=>!x.one).length+policy().length+edits();
function sendUI(){ const s=S.sent,same=!!s&&s.mark===mark(parcel()),b=$('send'); b.disabled=going; b.classList.toggle('done',same&&!going); b.innerHTML=going?'보내는 중':same?CK+'보냈습니다':s?'바뀐 내용 다시 보내기':'접수함으로 보내기'; $('sendS').textContent=same?`${s.at}에 ${s.n}건을 보냈습니다.`:'고객 이름은 보내지 않습니다.' }
/* 접수함으로 보내고 보낸 때를 돌려준다 ('' = 보내지 못함). 연결되지 않은 시험판에서는 보낼 글을 복사해 준다 */
async function deliver(p,text,what){ if(!S.inbox){ const ok=await copy(text());tell(ok?`접수함은 유니스페이스에 올린 뒤에 열립니다. 우선 ${what} 복사했습니다.`:'접수함은 유니스페이스에 올린 뒤에 열립니다.',9000);return '' }
  try{ await S.inbox({...p,who:S.who}); const d=new Date(); return `${d.getMonth()+1}월 ${d.getDate()}일 ${two(d.getHours())}:${two(d.getMinutes())}` }catch(e){ console.warn(e);tell(e&&e.say||'접수함으로 보내지 못했습니다. 인터넷 연결을 확인하고 다시 누르십시오.',9000);return '' } }
$('send').onclick=async()=>{ if(going||S.sent&&S.sent.mark===mark(parcel()))return; const p=parcel(),n=count(),run=S.run; if(S.inbox){going=true;sendUI()}
  const at=await deliver(p,()=>[Fresh.text(NL,p.policy),p.fix].filter(Boolean).join('\n\n'),`보낼 목록 ${n}건을`); if(at&&run===S.run)S.sent={mark:mark(p),n,at}; going=false; if(S.rep)sendUI() };
/* 칸을 바꾸면 서류의 그 특약에 표시를 붙여 처음부터 다시 계산한다. 계산이 맞지 않으면 바꾸지 않는다 */
function remake(picks,hand){ const {doc,at}=Hand.put(Pick.put(S.raw,picks).doc,hand),rep=Report.build(doc,S.today);if(rep.errs.length){console.error(rep.errs);return false}
  Object.assign(S,{picks,hand,doc,at,rep,names:Check.names(rep)});facts();holds();news();places();score();return true }
function setPick(id,p){ const o=Object.assign({},S.picks);if(p)o[id]=p;else delete o[id];if(!remake(o,S.hand))return false;keepPicks(o);return true }
const setHand=(ci,f)=>remake(S.picks,Hand.edit(S.hand,ci,f));
/* 쪽을 다시 그리고, 크게 보고 있던 쪽도 새 그림으로 바꾼다 */
async function anew(){ const was=S.R&&S.R.html;await draw();strip();if(V.open&&LH===was){LH=S.R.html;LC=caps();reset()}if(S.onRec)S.onRec() }
/* 고르는 창 */
const PK=$('pk');let pk=null; const paintPk=Pick.wire(PK,()=>pk,p=>settle(p));
function choose(h,now){ const s=h.pick||now;pk={...h,name:h.name,had:!!h.pick,sel:s?Pick.pack(s):{ks:[],cond:''}};PK.innerHTML='';paintPk();PK.showModal();PK.focus() }
async function settle(p){ const h=pk; if(!(h.one?setHand(h.one[0],e=>{e.pick=e.pick||{};if(p)e.pick[h.one[1]]=p;else delete e.pick[h.one[1]]}):setPick(h.id,p))){PK.querySelector('.pkf p').textContent='이 특약명으로 바꾸면 금액 계산이 맞지 않습니다. 다른 특약명을 고르십시오.';return} PK.close(); if(HN.open){dirty=true;HE.paint();return} await anew() }
/* ---------- 특약 수정: 어디서 누르든 이 창 하나다. 증권을 보고 더하고, 고치고, 빼고, 칸을 옮긴다 ---------- */
let dirty=false; const HN=$('hn'),rawC=ci=>Pick.put({contracts:[S.raw.contracts[ci]]},S.picks).doc.contracts[0];
/* 묶음 이름만 온 특약은 다른 고객의 같은 이름과 내용이 다를 수 있어 이 계약의 것만 바꾸고, 이름이 분명한 특약은 이 기기에 남겨 다음 서류에서도 쓴다 */
function move(ci,i){ const c=rawC(ci),r=c.riders[i],e=S.hand[ci]||{},id=Pick.of(c,r),mine=(e.pick||{})[i],am=e.amt||{},x={co:coN(c),pn:Report.pname(c),name:r.name,std:r.std,amt:i in am?am[i]:Pick.base(r)};
  if(mine||Hand.vague1(r)&&!S.picks[id])return choose({...x,one:[ci,i],id:'',n:1,pick:mine||null},Pick.now(r,c)); let n=0;S.raw.contracts.forEach(k=>k.riders.forEach(q=>{if(Pick.of(k,q)===id)n++}));choose({...x,id,n,pick:S.picks[id]||null},Pick.now(r,c)) }
const HE=Hand.make({asked:(c,r)=>S.asked.some(h=>Pick.id(h.co,h.name,h.std)===Pick.of(c,r)),raw:rawC,e:ci=>S.hand[ci],set:(ci,f)=>{const ok=setHand(ci,f);if(ok)dirty=true;return ok},close:()=>HN.close(),row:move});
/* x = {ri: 서류의 특약 번호} 또는 {aj: 담당자가 더한 특약의 차례} */
function mend(ci,x){ dirty=false;HE.open(HN,ci,x);HN.showModal();HE.toMark();HN.focus({preventScroll:true}) }
HN.addEventListener('click',e=>{const t=e.target;if(t===HN||t.closest('.x'))return HN.close();HE.click(t)});HN.addEventListener('input',e=>HE.input(e.target));HN.addEventListener('change',e=>HE.change(e.target));
HN.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||!e.target.matches('input:not([type=checkbox])'))return;e.preventDefault();const t=e.target;if(t.matches('[data-hn]')){const m=HN.querySelector('[data-hm]');m.focus();m.select()}else if(t.matches('[data-hm]')){HE.change(t);HE.save()}else t.blur()});
/* 표를 보다가 고쳤으면 보던 칸을 새로 계산한 내용으로 다시 보여 준다 */
HN.addEventListener('close',async()=>{HN.innerHTML='';if(!dirty)return;dirty=false;const k=V.open&&LH===S.R.html&&!CX.hidden?spot:'',co=spotCo;await anew();if(!k)return;if(keys().includes(k))inspect(k,co);else shut()});
/* 결과 화면으로 돌아올 때 (특약을 고치거나 제안서를 만들고 온 뒤) */
const back=()=>{show('result');grow();score()};
/* ---------- 권장 금액 ---------- */
function setRec(o){ S.rec=keepRec(o);store.set('rec2',JSON.stringify(S.rec)); if(S.rep){score();clearTimeout(tm);tm=setTimeout(async()=>{if(!S.rep)return;await draw();strip();if(S.onRec)S.onRec()},300)} }
const RC=$('rc'),full=()=>Object.assign({},Ready.REC,S.rec); $('goRec').onclick=()=>{RC.innerHTML=Compose.recs(full());RC.showModal();RC.focus()};
RC.addEventListener('click',e=>{const t=e.target;if(t===RC||t.closest('.x')||t.closest('[data-rec1]'))return RC.close();if(t.closest('[data-rec0]')){setRec({});RC.innerHTML=Compose.recs(full())}});
RC.addEventListener('change',e=>{const i=e.target.closest('[data-rec]');if(!i)return;const k=i.dataset.rec,v=Compose.rec(i.value);setRec(Object.assign({},S.rec,{[k]:v||Ready.REC[k]}));i.value=num(full()[k]);i.classList.toggle('mod',k in S.rec)});
let tm=0; const redraw=()=>{clearTimeout(tm);tm=setTimeout(async()=>{if(!S.rep)return;await draw();strip()},450)};
$('cust').addEventListener('input',e=>{grow();S.cust=e.target.value.replace(/\s+/g,' ').trim();redraw()});
async function copy(t){ let ok=false; try{await navigator.clipboard.writeText(t);ok=true}catch(e){ const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(x){}a.remove() } return ok }

/* ---------- PDF 저장 ---------- */
const dl=self.claude&&claude.use?claude.use('downloads').catch(()=>null):null, FONT={}, font=nm=>FONT[nm]||(FONT[nm]=(async()=>{if(self.ONE)return ONE.font(nm);const r=await fetch('fonts/'+nm+'.ttf');if(!r.ok)throw new Error('글꼴 파일을 불러오지 못했습니다.');return new Uint8Array(await r.arrayBuffer())})().catch(e=>{delete FONT[nm];throw e}));
async function put(data,filename,type='application/pdf'){ if(dl){ const d=await Promise.race([dl,wait(8000).then(()=>null)]); if(!d)throw {code:'unavailable'}; await d.save({filename,data}); return } const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000) }
const WHY={declined:'저장을 취소했습니다.',host_unavailable:'이 앱에서는 파일을 저장할 수 없습니다. 휴대폰의 크롬이나 PC에서 이 화면을 열어 저장하십시오.',unavailable:'여기에서는 파일을 저장할 수 없습니다. 휴대폰의 크롬이나 PC에서 이 화면을 열어 저장하십시오.',rate_limited:'저장 확인 창이 이미 열려 있습니다. 잠시 뒤 다시 누르십시오.',extension_not_enabled:'이 화면에서는 PDF 저장이 꺼져 있습니다. PC에서 열어 저장하십시오.'};
async function savePdf(b,htmls,title,filename,msg){ const o=b.textContent; b.disabled=true; msg.textContent=''; try{ if(!PdfOut.ok())throw new Error('이 브라우저는 PDF 만들기를 지원하지 않습니다. 크롬이나 사파리 최신판에서 여십시오.');
    b.textContent='PDF를 만드는 중'; const out=await Sheet.using(htmls,els=>PdfOut.make(els,font,{title,progress:(i,n)=>b.textContent=`PDF를 만드는 중 ${i} / ${n}`})); if(out.miss.length)console.warn('글꼴에 없는 글자',out.miss.join('')); await put(out.data,filename); msg.textContent='저장했습니다. '+filename;return true }
  catch(e){ msg.textContent=WHY[e&&e.code]||(e&&e.code?WHY.unavailable:'PDF를 만들지 못했습니다. '+(e&&e.message||'')); if(!e||!e.code)console.error(e) } finally{ b.disabled=false;b.textContent=o } }
/* 메뉴에서 저장하고 인쇄할 때는 진행과 결과를 화면 아래 글로 알린다 */
let outing=false; const low={disabled:false,get textContent(){return ''},set textContent(v){if(v)tell(v,0)}},end={set textContent(v){if(v)tell(v,8000)}};
const paperOut=async f=>{ if(outing||!S.rep)return; if(!S.cust){if($('result').hidden)back();$('msg').textContent='고객 이름을 적어 주십시오.';$('cust').focus();return} if(!await askWho())return; outing=true; try{clearTimeout(tm);await draw();strip();await f()}finally{outing=false} };
$('save').onclick=()=>paperOut(()=>savePdf(low,S.R.html,`유니스 케어맵 ${S.cust} 님`,`유니스_케어맵_${S.cust}님_${S.issue}.pdf`,end)); $('prAll').onclick=()=>paperOut(()=>printOut(S.R.html,own(),'',low,end));

/* ---------- 계약과 특약 모두 (riders.js): 넓은 화면은 왼쪽에서 계약을 고르고, 휴대폰은 계약을 누르면 그 아래에 펼친다 ---------- */
let onC=0; const opC=new Set();
function places(){ const rep=S.rep,q=$('whQ').value.trim(),L=$('whL'),y=L.querySelector('.wc'),top=y?y.scrollTop:0,o=Riders.html({rep,q,wide:wide.matches,on:onC,open:opC,wait:WC,said:i=>Hand.size(S.hand[i])?Hand.said(S.hand[i]):''});
  $('whT').textContent=`계약 ${rep.CS.length}건, 특약 ${num(S.doc.contracts.reduce((a,c)=>a+c.riders.length,0))}개`;L.className='wh '+(q?'all':wide.matches?'two':'one');L.innerHTML=o.html;$('whN').textContent=q?`${num(o.n)}개를 찾았습니다.`:'';if(top)L.querySelector('.wc').scrollTop=top }
let wq=0; $('whQ').addEventListener('input',()=>{clearTimeout(wq);wq=setTimeout(places,200)});
function pickC(i){ const L=$('whL'),W=wide.matches,on=W||!opC.has(i); if(W)onC=i;else on?opC.add(i):opC.delete(i); L.querySelectorAll('[data-wc]').forEach(b=>{const k=+b.dataset.wc,v=W?k===i:opC.has(k);b.classList.toggle('on',v);b.setAttribute(W?'aria-pressed':'aria-expanded',v)}); L.querySelectorAll('[data-wp]').forEach(p=>p.hidden=W?+p.dataset.wp!==i:!opC.has(+p.dataset.wp));
  if(W){const p=L.querySelector('.wps').getBoundingClientRect();if(p.top<0)scrollTo({top:scrollY+p.top-24})} }
$('whL').addEventListener('click',e=>{const f=e.target.closest('[data-fx]');if(f)return mend(+f.dataset.fx);const w=e.target.closest('[data-wc]');if(w)return pickC(+w.dataset.wc);const b=e.target.closest('button[data-k]');if(b){open(S.R.html,caps(),+b.dataset.p);inspect(b.dataset.k,b.dataset.co)}});

/* ---------- 크게 보기 ---------- */
let at=0,LH=[],LC=[],LV=null; const V=$('view'),SL=$('slides'),CX=$('cell'),wide=matchMedia('(min-width:1000px)'),fill=i=>{const s=SL.children[i];if(s&&!s.firstElementChild)s.append(paper(LH[i],true))},leaf=()=>SL.children[at];
function go(i,jump){ const was=at; at=Math.max(0,Math.min(LH.length-1,i));if(at!==was)shut();for(const k of [at,at-1,at+1])fill(k);$('vT').textContent=LC[at];$('vH').hidden=!leaf().querySelector('[data-c]');$('vP').disabled=!at;$('vN').disabled=at===LH.length-1;if(jump!==null)SL.scrollTo({left:at*SL.clientWidth,behavior:jump?'auto':'smooth'}) }
wide.addEventListener('change',()=>{if(S.rep)places()});
const reset=()=>{SL.innerHTML='<div class="slide"></div>'.repeat(LH.length);go(at,true)};
function open(H,C,i,nm){LH=H;LC=C;LV=nm||own();$('vM').textContent='';shut();SL.innerHTML='<div class="slide"></div>'.repeat(H.length);V.classList.remove('zoom');$('vZ').textContent='실제 크기';V.showModal();go(i,true);SL.focus()}
SL.addEventListener('scroll',()=>{if(V.classList.contains('zoom'))return;const i=Math.round(SL.scrollLeft/SL.clientWidth);if(i!==at)go(i,null)},{passive:true}); $('vP').onclick=()=>go(at-1);$('vN').onclick=()=>go(at+1);$('vX').onclick=()=>V.close();V.addEventListener('close',()=>{shut();SL.innerHTML=''});
$('vZ').onclick=()=>{const z=V.classList.toggle('zoom');$('vZ').textContent=z?'화면에 맞추기':'실제 크기';go(at,true);if(!CX.hidden)toRow()}; V.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(at-1)}if(e.key==='ArrowRight'){e.preventDefault();go(at+1)}if(e.key==='Enter'&&e.target===SL){const k=keys()[0];if(k)inspect(k)}}); addEventListener('resize',()=>{if(V.open)go(at,true)});

/* ---------- 인쇄: 보고 있는 한 장이나 전체. 인쇄 창을 열 수 없는 곳(Claude 안)에서는 PDF로 저장한다 ---------- */
async function sheetsOut(htmls,title){ const box=$('pr'),t=document.title;let ok=false;const on=()=>{ok=true},off=()=>{removeEventListener('beforeprint',on);box.innerHTML='';document.title=t};
  box.innerHTML=htmls.map(h=>`<div class="sheet">${h}</div>`).join('');await Promise.all([...box.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));   /* 사람 그림이 다 펼쳐진 뒤에 인쇄 창을 연다 */
  document.title=title;addEventListener('beforeprint',on);addEventListener('afterprint',off,{once:true});try{print()}catch(e){}if(!ok)off();return ok }
/* P = 쪽들, nm = {t 제목, f 파일 이름 앞부분}, tail = 어느 쪽인지, b = 누른 단추, msg = 알릴 자리, what = 무엇을 저장했는지 */
async function printOut(P,nm,tail,b,msg,what){ if(!dl&&await sheetsOut(P,nm.t))return true; const ok=await savePdf(b,P,nm.t,`${nm.f}_${tail?tail.replace(/[\s·,/]+/g,'_')+'_':''}${S.issue}.pdf`,msg);if(ok)msg.textContent=`${what||(tail?'이 장을':'전체를')} PDF로 저장했습니다. 파일을 열어 인쇄하십시오.`;return ok }
const vOut=all=>async e=>{ if(!S.who&&await askWho()&&LV.redo){LH=await LV.redo();reset()} await printOut(all?LH:[LH[at]],LV,all?'':LC[at],e.currentTarget||e.target,$('vM')) };
$('v1').onclick=vOut(false);$('vA').onclick=vOut(true);

/* 표의 칸이나 줄을 누르면 그 자리에 어떤 특약이 들어갔는지 보여 준다. 누른 줄은 종이 위에 표시한다 */
let spot='',spotCo='',CH=[]; const keys=()=>[...new Set([...leaf().querySelectorAll('[data-c]')].map(e=>e.dataset.c.split('|')[0]))], off=()=>SL.querySelectorAll('.hit,.hit2').forEach(e=>e.classList.remove('hit','hit2')), shut=()=>{off();CX.hidden=true;V.classList.remove('side');spot=''};
const said=(key,co)=>{const e=leaf().querySelector(`[data-c="${key}|${co}"]`);if(!e)return '';const t=e.innerText.replace(/\s+/g,' ').split(co).join('').replace(/^[ ·]+|[ ·]+$/g,'');return /^[\d,.]+$/.test(t)?t+'만원':/^[\d,]+억$/.test(t)?t+'원':t.replace(/ (계약 \d+건)$/,' · $1')};
function toRow(){ const s=leaf(),e=s.querySelector('.hit2')||s.querySelector('.hit'); if(!e)return; const a=e.getBoundingClientRect(),b=s.getBoundingClientRect(),room=wide.matches?b.height:b.height-CX.offsetHeight; if(a.top<b.top+30||a.bottom>b.top+room-44)s.scrollTop+=a.top-b.top-room/2+a.height/2; if(a.left<b.left||a.right>b.right)s.scrollLeft+=a.left-b.left-b.width/3 }
function inspect(key,co){ const s=leaf(),I=Report.inside(S.rep,key),K=keys(),n=K.indexOf(key); off(); spot=key;spotCo=co; s.querySelectorAll(`[data-c="${key}"]`).forEach(e=>{if(!/^d:\d+$/.test(key)||!co)e.classList.add('hit')}); if(co)s.querySelectorAll(`[data-c="${key}|${co}"]`).forEach(e=>e.classList.add('hit2'));
  $('cT').textContent=I.t; $('cS').textContent=I.how; $('cS').hidden=!I.how; const L=[...I.cos].sort((a,b)=>(b[0]===co)-(a[0]===co));CH=[];
  $('cL').innerHTML=L.map(([c,Q])=>{ const g=new Map(); for(const q of Q){ const A=g.get(q.ci)||g.set(q.ci,[]).get(q.ci),w=q.w.join('|'),x=A.find(x=>x.r.name===q.r.name&&x.r.amt===q.r.amt&&x.w.join('|')===w&&x.hu===q.hu); if(x){x.n++;x.u=x.u||q.u}else A.push({...q,n:1}) } const t=said(key,c); return `<section class="${c===co?'me':''}"><h3><b>${esc(c)}</b>${t?`<span>표에 적힌 금액 <b>${esc(t)}</b></span>`:''}</h3>${[...g].map(([ci,X])=>{const k=S.rep.CS[ci];return `<h4>${esc(k.name)} <small>${k.start} 가입</small></h4><ul>${X.map(q=>`<li><span>${esc(q.r.name)}</span><i>${amtW(q.pk?q.a:q.r.amt)}</i>${`<p>${(q.w.length||!q.hu?q.w:[q.hu]).map(w=>`<em>${esc(w)}</em>`).join('')}${q.n>1?`<small>조회 자료에 ${q.n}줄로 나옵니다.</small>`:''}${q.u?'':'<small>종류가 같은 특약 가운데 가장 큰 금액만 표에 적었습니다.</small>'}${q.pk?`<small>${esc(Report.parted(q.pk,q.r.amt))}</small>`:q.r.base?`<small>${esc(Report.basis(q.r,q.r.amt))}</small>`:''}${q.r.hand==='add'?'<small>담당자가 더한 특약입니다.</small>':q.r.hand==='amt'?`<small>서류에는 ${amtW(q.r.was)}</small>`:''}<button type="button" class="mvb" data-mv="${CH.push(q)-1}">특약 수정</button></p>`}</li>`).join('')}</ul>`}).join('')}</section>` }).join('')+(L.length?'<div class="tell">금액이나 특약명이 다르면 「특약 수정」을 누르십시오.</div>':'<p class="none">이 줄에 들어간 특약이 없습니다.</p>');
  $('cP').disabled=n<=0;$('cN').disabled=n<0||n===K.length-1; CX.hidden=false; V.classList.add('side'); $('cL').scrollTop=0; toRow(); CX.focus({preventScroll:true}) }
SL.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(!c){if(!CX.hidden)shut();return}const [k,co]=c.dataset.c.split('|');inspect(k,co)}); const step=d=>{const K=keys(),i=K.indexOf(spot)+d;if(K[i])inspect(K[i])}; $('cL').addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(!b)return;const q=CH[+b.dataset.mv];mend(q.ci,q.r.hand==='add'?{aj:q.r.hi}:{ri:S.at.get(q.r)})});$('cP').onclick=()=>step(-1);$('cN').onclick=()=>step(1);$('cX').onclick=()=>{shut();SL.focus()};
V.addEventListener('cancel',e=>{if(!CX.hidden){e.preventDefault();shut();SL.focus()}});
Object.assign(S,{start,seat,result,ask,store,keepRec,keepPicks,WHY,home,draw,strip,savePdf,printOut,put,tell,show,back,inspect,setRec,setPick,setHand,setWho,setReg,askWho,mend,holds,news,anew,own,caps,Fig});
}
