/* 유니스 케어맵 · 제안 계산
   발표 화면(pt.js)과 A4 제안서(handout.js)가 이 계산 하나를 같이 쓴다. 금액은 여기에서만 더한다. */
const PlanCore=(()=>{
'use strict';
const num=v=>Math.round(v).toLocaleString('ko-KR');
const man=v=>{v=Math.round(v);if(!v)return '0원';const a=Math.floor(v/1e4),b=v%1e4;return (a?a+'억':'')+(a&&b?' ':'')+(b?num(b)+'만':'')+'원'};
const PRE={ca_main:'연 ',ca_np:'연 ',bh_main:'연 ',carer:'1일 ',ward:'1일 ',op_grade:'최고 ',op_n:'최고 '};
const label=id=>id==='now'?'현재':id==='my'?'직접 구성':'플랜 '+id;
const DIS={ca:{t:'암',c:{op:['수술 치료',{op:1,tg:0,np:0,y:1,d:10,cr:0}],chemo:['표적항암 치료',{op:1,tg:1,np:0,y:1,d:20,cr:0}],long:['3년 장기 치료',{op:1,tg:1,np:1,y:3,d:40,cr:1}]}},
  brain:{t:'뇌혈관질환',c:{hem:['뇌출혈',{bh:1,y:1,d:30,cr:1}],inf:['뇌경색',{bh:1,y:1,d:20,cr:1}],etc:['뇌동맥류 등',{bh:1,y:1,d:10,cr:0}]}},
  heart:{t:'심장질환',c:{ami:['급성심근경색',{bh:1,y:1,d:10,cr:0}],ang:['협심증',{bh:1,y:1,d:5,cr:0}],arr:['부정맥',{bh:0,y:1,d:5,cr:0}]}},
  care:{t:'입원 · 간병',c:{carer:['간병인을 쓰는 입원',{d:30,cr:1}],ward:['간호간병통합병동 입원',{d:30,wd:1}]}}};
const tot=L=>L.reduce((s,x)=>s+x.base+x.add,0);
function make(D){
const C={},ITEM={}; D.contracts.forEach(c=>C[c.id]=c); D.items.forEach(x=>ITEM[x.k]=x); const BASE=D.contracts.filter(c=>!c.new&&!c.of).map(c=>c.id);
function agg(ids){ const o={ids,prem:0,left:0,core:{},pay:{},cond:[]};
  ids.map(i=>C[i]).forEach(c=>{ if(!c.paid){o.prem+=c.prem;o.left+=c.prem*c.months}
    for(const k in c.core){const v=c.core[k],t=o.core[k]||(o.core[k]={base:0,add:0,full:0,part:0}); if(v.st==='full'){t.full++;t[c.new?'add':'base']+=v.amt;if(v.gen)t.gen=v.gen}else t.part++}
    for(const k in c.pay){const t=o.pay[k]||(o.pay[k]={base:0,add:0,by:[]});t[c.new?'add':'base']+=c.pay[k];t.by.push([c.plus?c.co+' (더한 특약)':c.new?'신규 '+c.name:c.co,c.pay[k],c.new,c.id])}
    c.cond.forEach(x=>o.cond.push(Object.assign({co:c.co},x))) }); return o }
const now=agg(BASE);
const P=(a,k)=>a.pay[k]?a.pay[k].base+a.pay[k].add:0;
function st(a,k){ const t=a.core[k]; if(t&&t.full)return t.base&&t.add?'mix':t.base?'full':'new'; if(t)return 'part'; return now.core[k]&&now.core[k].full?'lost':'none' }
function val(a,k){ const t=a.core[k],s=st(a,k); if(s==='none')return '미가입'; if(s==='lost')return '해지로 없어짐';
  if(s==='part'){ if(k==='brain')return P(a,'b_inf')?'뇌졸중만 '+man(P(a,'b_inf')):P(a,'b_hem')?'뇌출혈만 '+man(P(a,'b_hem')):'중대한 뇌졸중만'; if(k==='heart')return P(a,'h_ami')?'급성심근경색만 '+man(P(a,'h_ami')):'중대한 급성심근경색만'; return '조건부 보장' }
  if(k==='silson')return t.gen.join(' · ')+'세대'; return (PRE[k]||'')+man(t.base+t.add) }
const ncore=a=>D.core.filter(k=>a.core[k]&&a.core[k].full).length;
/* 특약을 빼거나 더한 계약은 「번호@플랜」 「번호+플랜」으로 바꾸어 넣는다 */
const ids=s=>BASE.filter(i=>!s.out.has(i)).flatMap(i=>[C[i+'@'+s.plan]?i+'@'+s.plan:i].concat(C[i+'+'+s.plan]?[i+'+'+s.plan]:[])).concat(D.contracts.filter(c=>c.new&&!c.of&&s.add.has(c.id)).map(c=>c.id));
const planState=id=>{const p=D.plans.find(x=>x.id===id);return {plan:id,out:new Set(p?p.out.map(String):[]),add:new Set(p?p.add:[])}};
/* 줄어드는 보장: 지금 계약이 주는 보장을 모두 더한 값과 바꾼 뒤를 비교해, 금액이 줄거나 없어지는 것을 하나도 빼지 않고 돌려준다 */
const bens=a=>{const o={};a.ids.forEach(i=>Object.entries(C[i].ben).forEach(([k,[g,t,v]])=>{const x=o[k]||(o[k]={g,t,v:0,n:0});x.v+=v;x.n++}));return o}, base0=bens(now);
/* 금액이 없는 것(실손 세대)은 계약 수로 견준다. w = 금액 대신 적을 말 */
const less=a=>{const A=bens(a),sil=Object.keys(A).filter(k=>/^silson:\d/.test(k)).map(k=>+k.slice(7)).sort((p,q)=>p-q);return Object.entries(base0).filter(([k,x])=>!A[k]||A[k].v<x.v-.001||!x.v&&A[k].n<x.n).map(([k,x])=>{const y=A[k]?A[k].v:0,w=x.v?'':A[k]?`${x.n}건 → ${A[k].n}건`:/^silson:\d/.test(k)&&sil.length?sil.join(' · ')+'세대로 바뀜':'없어짐';return {k,g:x.g,t:x.t,x:x.v,y,w,s:w||man(x.v)+' → '+(y?man(y):'없음')}}).sort((p,q)=>p.g-q.g||q.x-p.x)};
function steps(a,dis,cs,o){ const L=[],/* 이 상황에서 받지 않는 치료는 줄을 만들지 않는다 (「없음」이라고 적으면 보장이 없는 것으로 읽힌다) */ add=(t,k,m,P)=>{if(!m)return;const v={base:0,add:0},by=new Map();for(const [q,n] of P||[[k,m]]){const x=a.pay[q];if(!x)continue;v.base+=x.base*n;v.add+=x.add*n;for(const [co,w,,id] of x.by){const h=by.get(id);h?h[1]+=w*n:by.set(id,[co,w*n])}} L.push({t,k,base:v.base,add:v.add,by:[...by.values()]})};
  /* 주요치료비: 그 상황에서 받는 치료로 나오는 금액만 넣는다. 암은 첫해에 수술(과 항암약물), 다음 해부터 항암약물 */
  if(dis==='ca'){add('암 진단','ca_dx',1);add(`암 수술 ${o.op}회`,'ca_op',o.op);add('표적항암 치료','target',o.tg);add('비급여(하이클래스) 암 치료','ca_np',o.np,[['ca_np@rx',o.np]]);add(o.y>1?`암 주요치료 ${o.y}년`:o.tg?'암 주요치료 (수술 · 항암약물)':'암 주요치료 (수술)','ca_main',o.y,o.tg?[['ca_main@y1',1],['ca_main@y2',o.y-1]]:[['ca_main@op',o.y]])}
  if(dis==='brain'||dis==='heart'){add(DIS[dis].c[cs][0]+' 진단',cs==='arr'?'arr':(dis==='brain'?'b_':'h_')+cs,1);add(`뇌심(순환계) 주요치료 (${cs==='inf'?'혈전용해':'수술'})`,'bh_main',o.bh,[[cs==='inf'?'bh_main@rt':'bh_main@op',o.bh]])}
  add(`질병 입원 ${o.d}일`,'d_ill',o.d); if(dis==='ca')add(`암 입원 ${o.d}일`,'d_ca',o.d); if(o.cr)add(`간병인 사용 ${o.d}일`,'d_carer',o.d); if(o.wd)add(`간호간병통합병동 ${o.d}일`,'d_ward',o.d); return L }
return {D,C,ITEM,BASE,now,agg,P,st,val,ncore,ids,planState,steps,tot,less} }
/* 일부만 보장할 때 칸에 적는 금액 */
const part=(K,a,k)=>k==='brain'?(K.P(a,'b_inf')||K.P(a,'b_hem')):k==='heart'?K.P(a,'h_ami'):0;
return {make,num,man,label,DIS,tot,part} })();

if(typeof module!=='undefined')module.exports=PlanCore;
