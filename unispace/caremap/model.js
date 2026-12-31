/* 화면과 종이에 쓸 값. 지금과 플랜마다 계약 묶음을 만들어 같은 규칙(rules.js)으로 통째로 다시 계산하므로, 어느 화면에서든 숫자가 같다.
   X = {doc 읽은 서류, today [년,월], rec 바꾼 권장 금액, prods 새 상품, plans [{id, out 해지, add 가입, mod 특약 빼고 넣기}]} */
const Model=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):Rules,RP=N?require('./report.js'):Report,RD=N?require('./ready.js'):Ready,PD=N?require('./ptdata.js'):PtData,PC=N?require('./plan_core.js'):PlanCore,CK=N?require('./check.js'):Check;
const num=v=>Math.round(v).toLocaleString('ko-KR'),sum=a=>a.reduce((x,y)=>x+y,0),man=PC.man;
/* old: 앞서 만든 것. 서류가 같으면 지금 보고서를 다시 만들지 않는다 */
function make(X,old){
 const today=X.today||[2026,12],rec=Object.assign({},RD.REC,X.rec||{}),like=old&&old.X.doc===X.doc,doc=like?old.doc:R.pay(X.doc),base=like?old.S.now.rep:RP.build(doc,today),prods=X.prods||[],plans=X.plans||[];
 const D=PD.make(doc,base,{today,prods,plans}),K=PC.make(D),NEW={},tag={};
 for(const p of prods){ const nm=p.product||p.name||'새 상품'; let t='신규 '+nm; while(NEW[t])t+=' '; tag[p.id]=t; NEW[t]={co:p.co||'',name:nm,id:p.id,neu:true} }      // 새 상품은 보험사 칸을 따로 쓴다
 const who=co=>NEW[co]||{co,name:co,neu:false};
 function one(id){ const ids=id==='now'?K.BASE:K.ids(K.planState(id)),L=[];
   for(const i of ids){ const w=K.C[i],c=D.src[i]; if(w.plus){const h=L.find(x=>x.no===w.of);h.plus=c.riders;h.c=Object.assign({},h.c,{riders:h.c.riders.concat(c.riders)})} else L.push({id:i,no:w.of||i,c:w.new?Object.assign({},c,{company:tag[i]}):c,keep:w.new?null:c,neu:!!w.new,w,plus:null}) }
   const run=R.run({contracts:L.map(x=>x.c)}),old0=L.filter(x=>!x.neu),kept=old0.length===L.length&&!L.some(x=>x.plus)?run:R.run({contracts:old0.map(x=>x.keep)}),T=RD.table(run.M,rec,CK.ask(run)),T0=kept===run?T:RD.table(kept.M,rec,CK.ask(kept)),sp={},a=K.agg(ids);
   RD.ALL.forEach(k=>sp[k]=RD.split(T0,T[k])); let rep=id==='now'?base:null,ls=null,co=null;
   return {id,ids,L,run,kept,T,T0,sp,sc:RD.scores(T),a,prem:a.prem,ren:sum(ids.map(i=>K.C[i].ren)),n:sum(L.map(x=>x.c.riders.length)),ask:L.filter(x=>x.w.ask),
     get rep(){return rep||(rep=RP.build(Object.assign({},doc,{contracts:L.map(x=>x.c)}),today))},
     get less(){return ls||(ls=K.less(a))},
     /* 보험사 줄: 33가지 가운데 하나라도 보장하는 보험사만, 새 상품은 뒤에 */
     get cols(){return co||(co=[...new Set(run.D.contracts.map(c=>c.company))].filter(c=>RD.ALL.some(k=>run.M[k]&&run.M[k][c])).map(c=>Object.assign({key:c},who(c))).sort((x,y)=>x.neu-y.neu||RP.cmp(x.key,y.key)))}} }
 const S={now:one('now')}; for(const p of plans)S[p.id]=one(p.id);
 /* 보장 하나에 드는 특약. 플랜에서는 해지하거나 뺀 특약도 off 를 붙여 함께 돌려준다 */
 function inside(s,k){ const q=S[s],get=z=>RP.inside({D:z.run.D,M:z.run.M},'k:'+k),rows=[],seen=new Set(),I=get(q);
   const row=(x,co,r,o)=>Object.assign({ck:co,hu:r.hu||'',pr:!!r.pr,co:who(co).co||co,pd:x.neu?who(co).name:RP.pname(x.c),name:r.r.name,std:r.r.std,amt:r.r.amt,base:r.r.base,rate:r.r.rate,kind:r.r.kind,w:r.w,u:r.u,a:r.a,pk:r.pk&&RP.parted(r.pk,r.r.amt),bs:r.ev?'치료 한 가지에 '+RP.each1(r.ev):r.own!==undefined?r.own:RP.basis(r.r,r.a||r.r.amt),no:x.no,st:x.neu?'':x.c.start||'',pf:x.neu?'':x.c.product||'',cx:x.neu?null:(S.now.L.find(y=>y.no===x.no)||x).c},o);
   I.cos.forEach((A,co)=>A.forEach(r=>{const x=q.L[r.ci];seen.add(r.r);rows.push(row(x,co,r,{neu:x.neu||!!(x.plus&&x.plus.includes(r.r)),plus:!x.neu&&!!(x.plus&&x.plus.includes(r.r))}))}));
   if(s!=='now')get(S.now).cos.forEach((A,co)=>A.forEach(r=>{if(seen.has(r.r))return;const x=S.now.L[r.ci];rows.push(row(x,co,r,{neu:false,off:q.L.some(y=>y.no===x.no)?'특약 뺌':'해지'}))}));
   return {rows,how:I.how} }
 /* 앞으로 낼 월 보험료: 지금부터 m달 뒤 */
 const pay=s=>{const L=S[s].ids.map(i=>K.C[i]).filter(c=>!c.paid&&c.prem>0);return m=>sum(L.map(c=>c.months>m?c.prem:0))};
 return {X,doc,S,D,K,rec,today,who,inside,pay,num,man} }
return {make,num,man} })();
if(typeof module!=='undefined')module.exports=Model;
