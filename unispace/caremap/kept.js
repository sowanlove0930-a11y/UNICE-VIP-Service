/* 자료 저장과 불러오기. 「자료 저장」을 한 번 누르면 그 뒤로 바뀐 것은 저절로 저장한다.
   옆에 다른 고객이 있을 수 있어 첫 화면에는 몇 명인지만 보이고, 이름은 눌러야 나온다. 저장하는 자리와 파일은 keep.js */
{
'use strict';
const S=CareMap,$=id=>document.getElementById(id),esc=Pages.esc,two=v=>String(v).padStart(2,'0'),used=S.planUsed,flat=t=>String(t).replace(/\s/g,'').toLowerCase();
let last='',when=0,line=Promise.resolve(),can=true;
const tell=S.tell;
const why=e=>e&&e.name==='QuotaExceededError'?'이 기기의 저장 공간이 모자라 저장하지 못했습니다. 저장한 고객을 줄인 뒤 다시 누르십시오.':'이 화면에서는 저장하지 못했습니다. 시크릿 창이 아닌 크롬이나 엣지에서 여십시오.';
const day=ms=>{const d=new Date(ms),n=new Date(),k=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),g=Math.round((k(n)-k(d))/864e5),h=` ${d.getHours()}:${two(d.getMinutes())}`;return g===0?'오늘'+h:g===1?'어제'+h:(d.getFullYear()===n.getFullYear()?'':d.getFullYear()+'년 ')+`${d.getMonth()+1}월 ${d.getDate()}일`};
const paint=()=>{const b=$('keep'),on=!!S.sid;b.classList.toggle('on',on);$('keepS').textContent=on?'저장됨':'';b.title=on?`${day(when)}에 저장했습니다. 바뀐 내용은 저절로 저장합니다.`:''};
/* ---------- 저장 ---------- */
let nm='';
function save(){ const r=Keep.pack(S,used,{id:S.sid,made:S.made,at:Date.now()});if(r.name)nm=r.name;else r.name=nm;last=Keep.mark(S,used);when=r.at;S.made=r.made;
  const p=line.catch(()=>{}).then(()=>Keep.put(r));line=p;return p.then(()=>{if(S.sid===r.id)paint()},e=>{if(S.sid===r.id){S.sid='';paint()}tell(why(e));throw e}) }
const moved=()=>S.sid&&S.rep&&Keep.mark(S,used)!==last;
S.flush=()=>moved()?save():line.catch(()=>{}); setInterval(()=>{if(moved())save().catch(()=>{})},1200);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&moved())save().catch(()=>{})});addEventListener('pagehide',()=>{if(moved())save().catch(()=>{})});
/* 묻는 창: L = [값, 글, 모양] */
const askOne=(t,s,L)=>new Promise(res=>{ const d=$('ka');let done=false;const end=v=>{if(done)return;done=true;if(d.open)d.close();res(v)};$('kaT').textContent=t;$('kaS').textContent=s;$('kaB').innerHTML=L.map(([v,x,c])=>`<button type="button" class="${c}" data-v="${v}">${x}</button>`).join('');$('kaB').onclick=e=>{const b=e.target.closest('button');if(b)end(b.dataset.v)};d.oncancel=()=>end('');d.showModal() });
let busy=false; $('keep').onclick=async()=>{ if(busy||!S.rep)return;
  if(!S.cust){if($('result').hidden)S.back();$('msg').textContent='고객 이름을 적은 뒤 저장하십시오.';$('cust').focus();return}
  busy=true;try{ if(S.sid){await save();return tell('저장했습니다.')}
    const run=S.run,L=(await Keep.all()).filter(x=>x.name===S.cust),x=L[0];let o=null;
    if(!S.store.get('keep')&&await askOne('이 기기에 저장합니다','고객 이름과 보험 계약이 이 기기에만 남고 다른 곳으로 보내지 않습니다. 여럿이 함께 쓰는 PC라면 저장하지 마십시오.',[['y','저장','navy'],['','취소','ghost']])!=='y')return;S.store.set('keep','1');
    if(x){const a=await askOne(`${S.cust} 님이 이미 저장되어 있습니다`,`${day(x.at)}에 저장한 것입니다.${x.plans?' 현재 자료로 바꾸면 그때 만든 제안은 지워집니다.':''}`,[['o','현재 자료로 바꾸기','navy'],['n','따로 저장','ghost'],['','취소','ghost']]);if(!a)return;o=a==='o'?x:null}
    if(run!==S.run)return;S.sid=o?o.id:Keep.id();S.made=o?o.made:0;await save();tell('저장했습니다. 바뀐 내용은 저절로 저장하고, 첫 화면의 「자료 불러오기」에서 다시 엽니다.') }
  catch(e){console.warn(e);if(!S.sid)tell(why(e))} finally{busy=false} };
/* ---------- 불러오기 ---------- */
async function load(id){ const r=await Keep.get(id);if(!r)throw new Error('gone'); if(D.open)D.close(); const run=++S.run,live=()=>run===S.run;S.cancel=false;
  S.show('work');S.Fig.at($('map2'),{zero:true});S.Fig.set(100,0,900);$('cnt').innerHTML='';$('step').textContent='저장한 고객을 여는 중입니다';await new Promise(f=>setTimeout(f,40));if(!live())return;
  try{ if(S.ready)await S.ready();if(!live())return; S.rec=S.keepRec(r.rec);if(!S.who&&r.who)S.setWho(r.who); const er=S.seat(Rules.pay(r.raw),{chk:r.chk,cust:r.name,hand:r.hand,X:r.X,no:r.no});if(er)throw new Error(er[0]);
    S.sid=r.id;S.made=r.made;nm=r.name;when=r.at;last=Keep.mark(S,used); await S.draw();if(!live())return;S.result();paint() }
  catch(e){console.error(e);if(!live())return;S.home();tell('저장한 고객을 열지 못했습니다. 보장분석지를 다시 넣어 주십시오.')} }
/* ---------- 목록 창 ---------- */
const D=$('kp');let L=[],row='',mode='';
const say=(t,bad)=>{$('kpM').textContent=t||'이 기기에만 저장됩니다. 인터넷 사용 기록을 지우면 함께 지워질 수 있으니 중요한 고객은 파일로도 남기십시오.';$('kpM').classList.toggle('bad',!!bad)};
function list(){ const q=flat($('kpQ').value),F=L.filter(x=>flat(x.name).includes(q));$('kpT').textContent=L.length?`저장한 고객 ${L.length}명`:'저장한 고객';$('kpF').hidden=L.length<6;
  $('kpL').innerHTML=F.map(x=>{const n=esc(x.name||'이름 없음');
    if(x.id===row&&mode==='del')return `<li class="op"><p><b>${n}</b> 님을 지울까요?<small>지우면 되돌릴 수 없습니다.</small></p><p class="btns"><button type="button" class="navy" data-dy="${x.id}">지우기</button><button type="button" class="ghost" data-no>그대로 두기</button></p></li>`;
    if(x.id===row&&mode==='out')return `<li class="op"><p><b>${n}</b> 님을 파일로 만듭니다.<small>다른 기기의 케어맵에서 「파일에서 불러오기」로 엽니다. 비밀번호를 잊으면 열 수 없습니다.</small></p><p class="btns"><input id="kpP" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" aria-label="파일 비밀번호" placeholder="파일 비밀번호 (6자리 이상)"><button type="button" class="navy" data-fy="${x.id}">파일 만들기</button><button type="button" class="ghost" data-no>취소</button></p></li>`;
    return `<li><button type="button" class="ko" data-o="${x.id}"><b>${n}<small> 님</small></b><span>${day(x.at)} 저장</span><i>계약 ${+x.n}건${x.plans?` · 제안 ${+x.plans}개`:''}</i></button>${Keep.sealed()?`<button type="button" class="kx" data-f="${x.id}" aria-label="${n} 님을 파일로 저장">파일로 저장</button>`:''}<button type="button" class="kx" data-d="${x.id}" aria-label="${n} 님 지우기">삭제</button></li>` }).join('')||`<li class="none">${L.length?'찾는 고객이 없습니다.':'아직 저장한 고객이 없습니다. 보장분석지를 넣은 뒤 오른쪽 위 점 세 개에서 「자료 저장」을 누르면 여기에 모입니다.'}</li>` }
const count=async()=>{ try{L=await Keep.all()}catch(e){can=false;L=[]} $('kept').hidden=!can;$('keptN').textContent=L.length?L.length+'명':'' };
S.onHome=()=>{paint();count()};
$('kept').onclick=async()=>{ await count();row=mode='';$('kpQ').value='';say();list();$('kpB').hidden=!Keep.sealed();D.showModal();D.focus();D.querySelector('.kpb').scrollTop=0 };
const EX={file:'케어맵에서 만든 파일이 아닙니다.',shape:'이 파일의 내용을 읽을 수 없습니다. 파일을 다시 만들어 주십시오.',newer:'더 새로운 케어맵에서 만든 파일입니다. 새 화면에서 여십시오.'};
D.addEventListener('click',async e=>{ const t=e.target;if(t===D||t.closest('.x'))return D.close();const b=t.closest('button');if(!b)return;const d=b.dataset;
  if(d.o)return load(d.o).catch(()=>{count().then(list);say('이 고객을 열지 못했습니다.',true)}); if(d.f||d.d){row=d.f||d.d;mode=d.f?'out':'del';say();list();const i=$('kpP');if(i)i.focus();else D.querySelector('[data-no]').focus();return} if('no' in d){row=mode='';say();return list()}
  if(d.dy){try{await Keep.del(d.dy)}catch(x){return say('지우지 못했습니다. 다시 누르십시오.',true)}row=mode='';await count();list();return say('지웠습니다.')}
  if(d.fy)return out(d.fy,b); if(b.id==='kpB')$('kpI').click() });
D.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='kpP'&&!e.isComposing){e.preventDefault();D.querySelector('[data-fy]').click()}});$('kpQ').addEventListener('input',()=>{row=mode='';list()});
/* 고른 칸은 기기마다 따로라서, 이 고객의 특약에 고른 칸은 파일에 함께 넣는다 */
async function out(id,b){ const pw=$('kpP').value.trim();if(pw.length<6){say('비밀번호를 6자리 이상 적으십시오.',true);return $('kpP').focus()} b.disabled=true;b.textContent='만드는 중';
  try{ const r=await Keep.get(id),ks=new Set();r.raw.contracts.forEach(c=>c.riders.forEach(x=>ks.add(Pick.of(c,x))));r.picks=Object.fromEntries(Object.entries(S.picks).filter(([k])=>ks.has(k)));
    await S.put(await Keep.lock(r,pw),`유니스_케어맵_${r.name}님.json`,'application/json');row=mode='';list();say('파일을 만들었습니다. 파일과 비밀번호는 따로 보내십시오.') }
  catch(x){b.disabled=false;b.textContent='파일 만들기';if(!x||!x.code)console.error(x);say(S.WHY[x&&x.code]||S.WHY.unavailable,true)} }
$('kpI').addEventListener('change',async e=>{ const f=e.target.files[0];e.target.value='';if(!f)return;say();
  try{ if(f.size>3e7)throw {code:'file'};const box=Keep.peek(await f.text());let r=null,w=1; while(!r){const pw=await S.ask(w,['저장한 고객 파일을 엽니다','파일을 만들 때 적은 비밀번호를 적으십시오.']);if(!pw)return;try{r=await Keep.unlock(box,pw.trim())}catch(x){if(x.code!=='pw')throw x;w=2}}
    const P=Pick.keep(r.picks);delete r.picks;if(Object.keys(P).some(k=>!S.picks[k])){S.picks={...P,...S.picks};S.keepPicks(S.picks)}
    const old=await Keep.get(r.id),apart=old&&old.at>r.at;if(apart)r.id=Keep.id();await Keep.put(r);await load(r.id);if(apart)tell('이 기기에 더 최근에 저장한 것이 있어, 파일의 것은 따로 저장했습니다.') }
  catch(x){if(!x||!x.code)console.error(x);if(!D.open&&!$('home').hidden)D.showModal();say(EX[x&&x.code]||'파일을 열지 못했습니다. 다시 눌러 주십시오.',true)} });
paint();count();
Object.assign(S,{load,savedList:()=>L});
}
