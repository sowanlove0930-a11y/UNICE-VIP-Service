/* 플랜 컨셉 열두 가지. 담당자가 의도를 고르면 (여러 개 가능) 플랜 이름과 소개 문장을 계산된 값으로 적는다.
   문장 틀은 정해져 있고 숫자만 계산에서 온다. 고른 의도와 결과가 다르면 담당자에게만 먼저 알린다. */
const Concept=(()=>{
'use strict';
const N=typeof module!=='undefined',RD=N?require('./ready.js'):Ready,PC=N?require('./plan_core.js'):PlanCore,num=v=>Math.round(v).toLocaleString('ko-KR'),man=PC.man;
/* [이름표, 단추, 이어 주는 말, 꾸미는 말] */
const LIST=[['fill','부족한 보장 채우기','부족한 보장은 채우고','부족한 보장을 채운'],['core','핵심 보장 모두 갖추기','핵심 보장은 모두 갖추고','핵심 보장을 모두 갖춘'],['new','최신 치료 보장 더하기','최신 치료 보장은 더하고','최신 치료 보장을 더한'],
 ['ca','암 보장 집중하기','암 보장에 집중하고','암 보장에 집중한'],['bh','뇌 · 심장 보장 집중하기','뇌 · 심장 보장에 집중하고','뇌 · 심장 보장에 집중한'],['care','입원과 간병 준비하기','입원과 간병은 준비하고','입원과 간병을 준비한'],['dem','치매와 장기요양 준비하기','치매와 장기요양은 준비하고','치매와 장기요양을 준비한'],
 ['save','보험료 줄이기','보험료는 줄이고','보험료를 줄인'],['same','비슷한 보험료로 보장 늘리기','비슷한 보험료로 보장은 늘리고','비슷한 보험료로 보장을 늘린'],['ren','갱신형 줄이기','갱신형은 줄이고','갱신형을 줄인'],['pay','은퇴 전에 납입 끝내기','은퇴 전에 납입은 끝내고','은퇴 전에 납입을 끝내는'],['keep','현재 계약은 그대로 두고 더하기','현재 계약은 그대로 두고','현재 계약에 더한']].map(([id,t,a,b])=>({id,t,a,b}));
const BY=Object.fromEntries(LIST.map(x=>[x.id,x]));
/* 이름: 고른 순서대로 두 가지까지 */
const name=ids=>{const L=(ids||[]).map(i=>BY[i]).filter(Boolean);return !L.length?'':L.length===1?L[0].b+' 플랜':L[0].a+' '+L[1].b+' 플랜'};
/* 플랜 이름: 직접 적은 것, 컨셉, 바꾼 것 순서로 */
const title=p=>(p.name||'').trim()||name(p.concepts)||[p.add.length?`새 상품 ${p.add.length}건`:'',p.out.length?`해지 ${p.out.length}건`:'',Object.keys(p.mod||{}).length?'특약 조정':''].filter(Boolean).join(' · ')||'현재 계약 유지';
const CA=RD.ALL.slice(0,13),BH=RD.ALL.slice(13,21),avg=(T,L)=>Math.round(L.reduce((s,k)=>s+T[k].ratio,0)/L.length*100);
/* 계산에서 가져오는 값. M = Model.make 결과, p = 플랜 */
function facts(M,p){ const a=M.S.now,b=M.S[p.id],{K,D}=M,up=L=>L.filter(k=>a.T[k].st==='none'&&!RD.nil(b.T[k])).length,none=L=>L.filter(k=>RD.nil(b.T[k])).length,f={d:b.prem-a.prem,prem:[a.prem,b.prem],sc:[a.sc,b.sc],
   fill:up(RD.ALL),core:[K.ncore(a.a),K.ncore(b.a)],core0:none(RD.CORE),n:RD.CORE.length,trend:up(RD.TREND),ren:[a.ren,b.ren],ca:[avg(a.T,CA),avg(b.T,CA)],bh:[avg(a.T,BH),avg(b.T,BH)],hosp:[a.T.hosp,b.T.hosp],carer:[a.T.carer,b.T.carer],ward:[a.T.ward,b.T.ward],dem:[a.T.dementia,b.T.dementia],
   keep:b.L.filter(x=>!x.neu).length,out:a.L.length-b.L.filter(x=>!x.neu).length,cut:b.L.filter(x=>!x.neu&&x.c!==x.w&&(p.mod||{})[x.no]&&((p.mod[x.no].off||[]).length)).length,neu:b.L.filter(x=>x.neu).length,ask:b.ask.length};
  const last=L=>{const m=Math.max(0,...L.map(i=>K.C[i]).filter(c=>!c.paid&&c.prem>0).map(c=>c.months));if(!m)return '';const y=D.base[0]+Math.floor((D.base[1]-1+m)/12),q=(D.base[1]-1+m)%12+1;return `${y}년 ${q}월`}; f.last=[last(a.ids),last(b.ids)];
  /* 암 치료 한 해 (수술 1회, 표적항암, 주요치료, 입원 20일) · 뇌출혈 진단과 치료 한 해 */
  const run=(x,d,c)=>PC.tot(K.steps(x.a,d,c,PC.DIS[d].c[c][1])); f.caPay=[run(a,'ca','chemo'),run(b,'ca','chemo')]; f.bhPay=[run(a,'brain','hem'),run(b,'brain','hem')]; return f }
const day=(o,t)=>o.st==='full'||o.st==='low'?`${t} 하루 ${man(o.v)}`:'';
const LINE={
 fill:f=>f.fill?`비어 있던 보장 ${f.fill}가지를 채웁니다.`:'',
 core:f=>f.core0?(f.core[1]>f.core[0]?`핵심 보장이 ${f.core[0]}가지에서 ${f.core[1]}가지로 늘어납니다.`:''):`핵심 보장 ${f.n}가지를 모두 갖춥니다.`,
 new:f=>f.sc[1].trend>f.sc[0].trend?`최신 의료 트렌드 보장 준비도가 ${f.sc[0].trend}점에서 ${f.sc[1].trend}점으로 높아집니다.`:'',
 ca:f=>f.caPay[1]>f.caPay[0]?`암 진단과 치료 첫해에 받는 보험금이 ${man(f.caPay[0])}에서 ${man(f.caPay[1])}으로 늘어납니다.`:'',
 bh:f=>f.bhPay[1]>f.bhPay[0]?`뇌출혈 진단과 치료 첫해에 받는 보험금이 ${man(f.bhPay[0])}에서 ${man(f.bhPay[1])}으로 늘어납니다.`:'',
 care:f=>{const L=[f.carer[1].v>f.carer[0].v?day(f.carer[1],'간병인을 쓰면'):'',f.ward[1].v>f.ward[0].v?day(f.ward[1],'간호간병통합병동에 입원하면'):'',f.hosp[1].v>f.hosp[0].v?day(f.hosp[1],'입원하면'):''].filter(Boolean).slice(0,2);return L.length?L.join(', ')+'을 받습니다.':''},
 dem:f=>!RD.nil(f.dem[1])&&f.dem[1].v>f.dem[0].v?`치매와 장기요양에 ${man(f.dem[1].v)}을 준비합니다.`:'',
 save:()=>'',
 same:f=>f.sc[1].all>f.sc[0].all?`전체 보장 준비도가 ${f.sc[0].all}점에서 ${f.sc[1].all}점으로 높아집니다.`:'',
 ren:f=>f.ren[1]<f.ren[0]?(f.ren[1]?`갱신형 특약이 ${f.ren[0]}개에서 ${f.ren[1]}개로 줄어듭니다.`:'갱신형 특약이 모두 없어집니다.'):'',
 pay:f=>f.last[1]?`보험료 납입은 ${f.last[1]}에 끝납니다.`:'',
 keep:f=>f.out||f.cut?'':`현재 계약 ${f.keep}건을 그대로 유지합니다.`};
const prem=f=>f.d>0?`월 보험료는 ${num(f.d)}원 늘어납니다.`:f.d<0?`월 보험료는 ${num(-f.d)}원 줄어듭니다.`:'월 보험료는 현재와 같습니다.';
/* 소개 문장: 의도마다 한 문장, 마지막에 보험료 */
const text=(ids,f)=>[...new Set((ids||[]).map(i=>LINE[i]&&LINE[i](f)).filter(Boolean))].slice(0,3).concat(prem(f)).join(' ');
/* 직접 적은 글이 있으면 그 글을 쓴다 */
const intro=(M,p)=>(p.text||'').trim()||text(p.concepts,facts(M,p));
/* 담당자에게만 보이는 확인 말 */
const WARN={fill:f=>f.fill?'':'비어 있던 보장 가운데 새로 채워지는 것이 없습니다.',core:f=>f.core0?`핵심 보장 ${f.core0}가지가 아직 비어 있습니다.`:'',new:f=>f.sc[1].trend>f.sc[0].trend?'':'최신 의료 트렌드 보장이 늘어나지 않았습니다.',ca:f=>f.caPay[1]>f.caPay[0]?'':'암 보험금이 늘어나지 않았습니다.',bh:f=>f.bhPay[1]>f.bhPay[0]?'':'뇌 · 심장 보험금이 늘어나지 않았습니다.',
 care:f=>LINE.care(f)?'':'입원과 간병 보장이 늘어나지 않았습니다.',dem:f=>LINE.dem(f)?'':'치매와 장기요양 보장이 늘어나지 않았습니다.',save:f=>f.d<0?'':'월 보험료가 줄지 않았습니다.',same:f=>Math.abs(f.d)<=f.prem[0]*.1?(f.sc[1].all>f.sc[0].all?'':'보장 준비도가 높아지지 않았습니다.'):`월 보험료 차이가 ${num(Math.abs(f.d))}원입니다. 현재 보험료의 10%를 넘습니다.`,
 ren:f=>f.ren[1]<f.ren[0]?'':'갱신형 특약이 줄지 않았습니다.',pay:f=>`마지막 납입이 ${f.last[1]||'없음'}입니다. 고객의 은퇴 시기와 맞는지 확인하십시오.`,keep:f=>f.out||f.cut?'해지하거나 특약을 뺀 계약이 있습니다.':''};
const warn=(ids,f)=>(ids||[]).map(i=>WARN[i]&&WARN[i](f)).filter(Boolean);
return {LIST,BY,name,title,intro,facts,text,warn,prem} })();
if(typeof module!=='undefined')module.exports=Concept;
