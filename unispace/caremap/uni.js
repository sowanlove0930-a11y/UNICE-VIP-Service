/* 유니스페이스에 넣을 때만 쓰는 부품 (시연용 파일과 시험판 링크에는 없다). 케어맵과 접수함이 다른 것보다 먼저 읽는다.
   로그인한 사람을 알아내고, 서버와 주고받고, 「접수함으로 보내기」와 대표가 확인한 특약을 케어맵에 이어 준다. */
(()=>{
'use strict';
/* 누가 새 케어맵을 여는지: boss 대표만 · mgr 지점장까지 · all 제니스 케어맵을 쓸 수 있는 모든 FP. 유니스페이스 index.html 의 _CM2_OPEN 과 같게 둔다 */
const OPEN='boss';
const GAS='https://script.google.com/macros/s/AKfycbx3dE8zn0pkrjsklnrWP-dLUJQ_PyLfVPGd49YsX28U-Wc6ifM4TxdNBgB14b9bOyvL/exec',HOME='../index.html';
const get=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},json=(t,d)=>{try{return JSON.parse(t)||d}catch(e){return d}},wait=ms=>new Promise(r=>setTimeout(r,ms));
const U=json(get('unispace_user'),{}),id=U.id?String(U.id).trim().toLowerCase():'',boss=!!id&&(id==='ktk01'||U.role==='대표');
/* 로그인하지 않았거나 열 수 없는 사람은 유니스페이스 첫 화면으로 돌려보낸다. 접수함은 늘 대표만 연다 */
if(!id||!(boss||document.documentElement.dataset.need!=='boss'&&U.jenius!==false&&(OPEN==='all'||OPEN==='mgr'&&U.role==='지점장'))){document.documentElement.style.display='none';location.replace(HOME);return}
/* ---------- 서버 ---------- */
async function post(b){ const go=()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);return fetch(GAS,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...b,fp:id,tok:get('unispace_gojitok_'+id)}),signal:c.signal}).then(r=>r.json()).finally(()=>clearTimeout(t))};
  let r=await go(); if(r&&r.auth===false&&self.__gasAsk&&await self.__gasAsk())r=await go(); if(r&&r.err==='busy'){await wait(1800);r=await go()} return r||{ok:false} }
/* 서버가 거절한 까닭: login 로그인 · old 서버가 아직 옛 판 · 그 밖은 서버가 적은 글 */
const why=r=>r.needLogin||r.auth===false?'login':/알 수 없는 액션/.test(r.msg||'')?'old':'';
const no=r=>Object.assign(new Error('접수함 '+JSON.stringify(r).slice(0,200)),{say:{login:'유니스페이스에 다시 로그인한 뒤 보내 주십시오.',old:'접수함이 아직 열리지 않았습니다. 대표님께 알려 주십시오.'}[why(r)]||r.msg||''});
/* ---------- FP가 보내는 것. 고객 이름은 처음부터 들어 있지 않다 (fresh.js pack) ---------- */
async function send(p){ const two=(...a)=>{const t=JSON.stringify(a);return Fresh.hash(t)+'.'+Fresh.hash('2|'+t)};
  const b={action:'cmAdd',items:p.items.map(x=>({k:x.k,co:x.co,pn:x.pn,name:x.name,std:x.std,amt:x.base||x.amt,to:x.to,cond:x.cond,rate:x.rate,by:x.by})),policy:p.policy.map(c=>({k:two('c',c.co,c.pn,c.riders),...c}))};
  if(p.fix)b.fix={k:two('f',p.fix),text:p.fix}; const r=await post(b); if(!r.ok)throw no(r); return r }
/* ---------- 대표가 확인한 특약. 서류를 넣을 때마다 새로 묻고(바뀐 것이 없으면 짧은 답), 서버가 늦으면 이 기기에 받아 둔 것을 쓴다 ---------- */
const RK='caremap.'+id+'.rules',SK='caremap.'+id+'.seen'; let L=json(get(RK),null),used=null,at=0,run=null;
const pull=()=>run||(Date.now()-at<60000?Promise.resolve():run=post({action:'cmRules',v:L?L.v:''}).then(r=>{if(!r.ok)return;at=Date.now();if(r.same)return;L={v:r.v,rules:r.rules,known:r.known};put(RK,JSON.stringify(L))}).catch(()=>{}).finally(()=>{run=null}));
function use(){ if(!L||used===L)return; used=L; Learn.set(L); const S=self.CareMap,q=Learn.clear(S.picks,json(get(SK),{})); put(SK,JSON.stringify(q.seen)); if(q.n){S.picks=q.picks;S.keepPicks(q.picks)} }
const ready=async()=>{await Promise.race([pull(),wait(L?2500:6000)]);use()};
/* 유니스페이스에서 새 창으로 열었으면 창을 닫고, 같은 창에서 왔으면 뒤로 간다 */
const back=()=>{ if(self.opener&&!self.opener.closed){self.close();return setTimeout(()=>{location.href=HOME},400)} if(/\/unispace\/(index\.html)?([?#]|$)/.test(document.referrer)&&history.length>1)history.back();else location.href=HOME };
self.UNI={id,who:[String(U.name||'').trim().replace(/(대표|지점장)?님$/,''),id==='ktk01'?'대표':String(U.title||U.role||'FP').trim()].filter(Boolean).join(' '),boss,post,why,send,ready,back};
addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('uback');if(b)b.onclick=back;if(self.CareMap)pull()});
})();
