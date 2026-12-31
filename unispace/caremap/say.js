/* 화면과 종이에 적는 한 문장. 보험료 변화를 앞세우고, 줄어드는 보장이 있으면 늘어나는 것만 말하지 않고 함께 말한다.
   발표 화면(scenes.js, scenes_plan.js)과 A4 제안서(handout.js)가 같이 써서 화면과 종이의 말이 같다.
   M = Model.make 결과, s = 'now' 또는 플랜 이름 */
const Say=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./ready.js'):Ready,PC=N?require('./plan_core.js'):PlanCore,CP=N?require('./compose.js'):Compose,num=R.num,man=R.man,DIS=PC.DIS,tot=PC.tot;
const diff=(M,s)=>M.S[s].prem-M.S.now.prem;
/* 보험료 변화를 앞세우는 말. how: 1 = 담담하게, 'but' = 보장이 나빠질 때, 'and' = 보장이 그대로일 때 */
function lead(M,s,how){ const d=diff(M,s),v=`<b>${num(Math.abs(d))}원</b>`;
 if(how==='but')return d<0?`월 보험료를 ${v} 줄이는 대신 `:d>0?`월 ${v}을 더 내지만 `:'';if(how==='and')return d<0?`월 보험료가 ${v} 줄고 `:d>0?`월 보험료가 ${v} 늘고 `:'';
 return d>0?`월 ${v}을 더해 `:d<0?`월 보험료를 ${v} 줄이고${how?'':'도'} `:'현재 보험료 그대로 ' }
/* 전체 · 핵심 · 최신 의료 트렌드의 제안 뒤 한 문장. 좋아지는 보장이 없으면 빈 글자를 돌려주고 list 의 말을 쓴다 */
function good(M,s,L){ const g=R.group(M.S.now.T,M.S[s].T,R.LIST[L]),u=g.nw.length+g.ad.length,z=g.dw.length,d=diff(M,s),t={all:'보장',core:'핵심 보장',trend:'최신 치료 보장'}[L];
 if(s==='now'||!u)return '';if(!z)return `${lead(M,s)}<b class="up">${t} ${u}가지가 좋아집니다.</b>`;
 return `${d<0?`월 보험료를 <b>${num(-d)}원</b> 줄이면서 `:lead(M,s)}${t} <b class="up">${u}가지는 좋아지고</b> <b class="dn">${z}가지는 줄어듭니다.</b>` }
/* 비어 있는 것, 제안 뒤에는 늘고 줄어드는 것 */
function list(M,s,L){ const A=R.LIST[L],T=M.S.now.T,q=M.S[s],{none,ask}=R.count(T,L),nm={all:'33가지 보장',core:'핵심 보장 14가지',trend:'최신 치료에 맞는 보장 12가지'}[L];
 if(s==='now'&&ask)return none?`${L==='trend'?'최신 치료 보장 12가지':nm} 가운데 <b>${none}가지가 비어 있고</b> ${ask}가지는 확인이 필요합니다.`:`${nm} 가운데 <b>${ask}가지는 확인이 필요합니다.</b>`;
 if(s==='now')return none===A.length?`${nm}가 <b>모두 비어 있습니다.</b>`:none?`${nm} 가운데 <b>${none}가지가 비어 있습니다.</b>`:`${nm}가 <b>모두 있습니다.</b>`;
 const f=A.filter(k=>T[k].st==='none'&&q.T[k].st!=='none').length,g=A.filter(k=>T[k].st!=='none'&&R.move(T[k],q.T[k])==='up').length,z=A.filter(k=>R.move(T[k],q.T[k])==='down').length,d=diff(M,s),a=lead(M,s);
 if(z)return f+g?`${lead(M,s,1)}보장 <b class="up">${f+g}가지가 늘고</b> <b class="dn">${z}가지가 줄어듭니다.</b>`:d<0?`월 보험료가 <b>${num(-d)}원</b> 줄고 <b class="dn">보장 ${z}가지가 줄어듭니다.</b>`:`<b class="dn">보장 ${z}가지가 줄어듭니다.</b>`;
 if(f)return g?`${a}<b class="up">${f}가지가 새로 생기고 ${g}가지가 늘어납니다.</b>`:`${a}<b class="up">${f}가지가 새로 생깁니다.</b>`;
 if(g)return `${a}<b class="up">${g}가지의 금액을 늘립니다.</b>`; return d<0?`월 보험료가 <b>${num(-d)}원</b> 줄어듭니다.`:d>0?`월 보험료가 <b>${num(d)}원</b> 늘어납니다.`:'현재와 같습니다.' }
/* 상품 구성: 무엇을 바꾸는지와 월 보험료 */
function box(M,s){ const p=M.X.plans.find(x=>x.id===s),L=M.D.contracts.filter(c=>!c.new&&!c.of);if(!p)return `현재 계약 ${L.length}건에 매달 <b>${num(M.S.now.prem)}원</b>을 냅니다.`;
 const d=diff(M,s),ch=L.filter(c=>{const z=CP.state(M,p,+c.id);return z.ch&&!z.out}).length,n=p.add.length,o=p.out.length,w=[n?`새 상품 ${n}건을 넣고`:'',o?`계약 ${o}건을 해지하고`:'',ch?`계약 ${ch}건의 특약을 바꾸고`:''].filter(Boolean);if(!w.length)return '현재 계약을 모두 유지합니다. <b>누르면 바꿀 수 있습니다.</b>';
 const a=w.length>2?`새 상품 ${n}건, 해지 ${o}건, 특약 변경 ${ch}건으로`:w.join(' ').replace(/넣고$/,'넣으면').replace(/해지하고$/,'해지하면').replace(/바꾸고$/,'바꾸면');return `${a} 월 보험료가 <b>${d?`${num(Math.abs(d))}원 ${d>0?'늘어납니다':'줄어듭니다'}`:'현재와 같습니다'}.</b>` }
/* 받는 보험금 */
const CASE={op:'암 수술 때',chemo:'표적항암 치료 때',long:'3년 암 치료 때',hem:'뇌출혈 치료 때',inf:'뇌경색 치료 때',etc:'뇌동맥류 등 치료 때',ami:'급성심근경색 치료 때',ang:'협심증 치료 때',arr:'부정맥 치료 때',carer:'간병인을 쓰는 30일 입원 때',ward:'간호간병통합병동 30일 입원 때'};
const steps=(M,s,d,k)=>M.K.steps(M.S[s].a,d,k,DIS[d].c[k][1]);
function pay(M,s,d,k){ const t=CASE[k],a=tot(steps(M,'now',d,k)),b=tot(steps(M,s,d,k)),v=b-a;if(s==='now')return a?`${t} 받는 보험금은 <b>${man(a)}</b>입니다.`:`${t} <b>받는 보험금이 없습니다.</b>`;
 return v>0?`${lead(M,s)}${t} 보험금이 <b class="up">${man(v)} 늘어납니다.</b>`:v<0?`${lead(M,s,'but')}${t} 보험금이 <b class="dn">${man(-v)} 줄어듭니다.</b>`:`${lead(M,s,'and')}${t} 보험금은 <b>현재와 같습니다.</b>` }
/* 종이 한 쪽에 모든 상황을 함께 적을 때 */
function pays(M,s){ const L=Object.entries(DIS).flatMap(([d,x])=>Object.keys(x.c).map(k=>tot(steps(M,s,d,k))-tot(steps(M,'now',d,k)))),n=L.length,u=L.filter(v=>v>0).length,z=L.filter(v=>v<0).length;
 if(u&&z)return `${lead(M,s,1)}${n}가지 상황 가운데 <b class="up">${u}가지에서 보험금이 늘고</b> <b class="dn">${z}가지에서 줄어듭니다.</b>`;if(z)return `${lead(M,s,'but')}${n}가지 상황 가운데 <b class="dn">${z}가지에서 보험금이 줄어듭니다.</b>`;
 return u?`${lead(M,s)}${n}가지 상황 ${u===n?'모두에서':`가운데 ${u}가지에서`} <b class="up">보험금이 늘어납니다.</b>`:`${lead(M,s,'and')}받는 보험금은 <b>현재와 같습니다.</b>` }
/* 갱신형 특약 */
function renew(M,s){ const a=M.S.now.ren,b=M.S[s].ren;if(s==='now')return a?`보험료가 오를 수 있는 <b>갱신형 특약이 ${a}개 있습니다.</b>`:'보험료가 오르는 <b>갱신형 특약이 없습니다.</b>';
 return b<a?`${lead(M,s)}갱신형 특약을 <b>${a}개에서 ${b?b+'개로 줄입니다.':'하나도 없게 합니다.'}</b>`:b>a?`${lead(M,s,'and')}갱신형 특약이 <b class="dn">${a}개에서 ${b}개로 늘어납니다.</b>`:a?`${lead(M,s,'and')}갱신형 특약은 <b>현재와 같은 ${a}개</b>입니다.`:`${lead(M,s,'and')}갱신형 특약은 <b>없습니다.</b>` }
/* 플랜 비교 */
function plans(M,s){ const a=M.S.now.sc.core;if(s==='now')return `현재 핵심 보장 준비도는 <b>${a}점</b>입니다.`;const b=M.S[s].sc.core;
 return b<a?`플랜 ${s}는 ${lead(M,s,'but')}<b class="dn">핵심 보장 준비도가 ${a}점에서 ${b}점으로 낮아집니다.</b>`:b>a?`플랜 ${s}는 ${lead(M,s)}핵심 보장 준비도를 <b class="up">${a}점에서 ${b}점으로 높입니다.</b>`:`플랜 ${s}는 ${lead(M,s)}핵심 보장 준비도를 <b>${a}점 그대로 둡니다.</b>` }
return {lead,good,list,box,pay,pays,renew,plans,steps,CASE} })();
if(typeof module!=='undefined')module.exports=Say;
