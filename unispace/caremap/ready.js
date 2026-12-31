/* 유니스 케어맵 · 권장 금액과 보장 준비도
   준비도 = 권장 금액을 얼마나 채웠는지의 평균 (100점 만점). 권장 금액 이상 1, 모자라면 비율, 조건부 보장은 그 절반, 미가입 0.
   실손의료비는 가입이면 1, 치료할 때마다 나오는 특약(치료 1회당)은 채운 것으로 본다. 권장 금액은 화면에서 담당자가 바꿀 수 있다. */
const Ready=(()=>{
'use strict';
const R=typeof Rules!=='undefined'?Rules:require('./rules.js'), RP=typeof Report!=='undefined'?Report:require('./report.js');
const REC={ca:10000,minor:2000,meta:2000,ca_op:1000,target:5000,chemo:3000,radio:3000,carbon:10000,ca_main:2000,ca_np:3000,ca_sel:1000,ca_out:30,meta_live:100,
 brain:3000,heart:3000,arr:1000,bh_op:1000,bh_main:2000,circ_all:1000,drug:100,bh_out:10,
 op_grade:1000,op_n:1000,op:100,hosp:3,up1:30,up2:5,gen1:20,gen2:5,carer:20,ward:7,dementia:3000};   /* 대표가 정한 기본값 (2026-12-31 00:31), 만원 */
const ALL=R.ITEMS.map(x=>x[0]), CORE=R.CORE, TREND=['ca_main','ca_np','carbon','target','ca_out','ca_sel','meta_live','bh_main','circ_all','arr','ward','dementia'];
const LIST={all:ALL,core:CORE,trend:TREND}, LNAME={all:'전체 보장',core:'핵심 보장',trend:'최신 의료 트렌드'};
/* 그림 칸에 두 줄로 적는 이름: 핵심 보장 화면 / 전체 보장 화면 */
const CNAME={ca:'암|진단비',minor:'유사암|진단비',target:'표적항암|치료비',ca_main:'암 주요|치료비',ca_np:'비급여(하이클래스)|암 치료비',brain:'뇌혈관질환|진단비',heart:'허혈성심장질환|진단비',arr:'심장질환(부정맥)|진단비',bh_main:'뇌심(순환계)|주요치료비',op_grade:'종수술비|(최고액)',op_n:'N대 수술비|(최고액)',carer:'간병인사용|입원일당',ward:'간호간병통합병동|입원일당',silson:'실손|의료비'},
 SHORT={...CNAME,meta:'전이암|진단비',ca_op:'암|수술비',chemo:'항암약물|치료비',radio:'항암방사선|치료비',carbon:'항암 중입자|치료비',ca_np:'비급여 암|(하이클래스)',ca_sel:'선별급여|암 치료비',ca_out:'암|통원비',meta_live:'전이암|생활비',heart:'허혈성심장|질환 진단비',arr:'심장질환|(부정맥)',bh_op:'뇌 · 심장|수술비',circ_all:'순환계질환|통합치료비',drug:'뇌 · 심장|약제비',bh_out:'뇌 · 심장|통원비',op:'질병 · 상해|수술비',hosp:'입원일당|(1일)',up1:'상급종합|1인실',up2:'상급종합|2~3인실',gen1:'종합병원|1인실',gen2:'종합병원|2~3인실',ward:'간호간병|통합병동',dementia:'치매 ·|장기요양'};
/* 금액 앞에 붙는 말 */
const PRE={ca_main:'연 ',ca_np:'연 ',ca_sel:'연 ',bh_main:'연 ',circ_all:'연 ',drug:'연 ',hosp:'1일 ',up1:'1일 ',up2:'1일 ',gen1:'1일 ',gen2:'1일 ',carer:'1일 ',ward:'1일 ',ca_out:'1회 ',bh_out:'1일 ',meta_live:'월 ',op_grade:'최고 ',op_n:'최고 '};
/* 실제로 적을 때: 처음 한 번만 나오는 특약뿐이면 「최초 1회」, 치료마다 따로 나오는 특약이 있어 한 해에 모두 받을 때의 금액이면 「연 최대」, 치료할 때마다 나오는 특약뿐이면 「1회」 */
const pre=o=>!o.v&&o.per?'1회 ':PRE[o.k]!=='연 '?PRE[o.k]||'':o.first?'최초 1회 ':o.up?'연 최대 ':'연 ';
const num=v=>Math.round(v).toLocaleString('ko-KR');
const man=v=>{v=Math.round(v);if(!v)return '0원';const a=Math.floor(v/1e4),b=v%1e4;return (a?a+'억':'')+(a&&b?' ':'')+(b?num(b)+'만':'')+'원'};
const short=v=>man(v).replace(/만원$/,'만').replace(/억원$/,'억');
/* 조건부 보장: 칸에 적는 까닭 */
const WHY={'상해 의료비만':'상해 의료비만','질병 의료비만':'질병 의료비만','상해 수술만':'상해 수술만','상해 입원만':'상해 입원만','고액암':'고액암만','특정암':'특정암만','중증뇌경색':'중증 뇌경색만','중환자실 입원 시':'중환자실만','181일째부터':'181일째부터만','치매 · 간병상태 진단 시':'간병 상태만','장기요양 생활자금':'생활자금만','인지지원등급 생활자금':'인지지원등급만','특정 중증치료 시':'특정 중증만','질병 · 종합병원 입원 시':'종합병원만','상급종합병원 입원 시':'상급종합병원만',[R.MONTH3]:'생활비만',[R.LATER]:'정한 나이부터',[R.BREAST1]:'유방암만',[R.PROST1]:'전립선암만'};
const why=lim=>WHY[lim]||(/^매월/.test(lim)?'생활비만':RP.sh(lim).replace(/\s*\((매월|회차별)\)$/,'').replace(/\s*(진단|치료|수술|입원|등록|판정|통원)\s*시$/,(m,x)=>/^(수술|입원|통원)$/.test(x)?' '+x:'')+'만');
const CI1=' CI보험의 진단비와 수술비는 모두 통틀어 한 번만 나옵니다.';
const TELL={'치매 · 간병상태 진단 시':'CI보험에서 나오는 금액입니다. 약관에서 정한 치매나 간병 상태로 진단받을 때만 지급됩니다.','뇌졸중':'뇌출혈과 뇌경색으로 진단받을 때만 지급됩니다. 뇌동맥류 같은 그 밖의 뇌혈관질환은 지급 대상이 아닙니다.','뇌출혈':'뇌출혈로 진단받을 때만 지급됩니다. 뇌경색과 뇌동맥류 같은 그 밖의 뇌혈관질환은 지급 대상이 아닙니다.','뇌경색':'뇌경색으로 진단받을 때만 지급됩니다. 그 밖의 뇌혈관질환은 지급 대상이 아닙니다.','급성심근경색':'급성심근경색으로 진단받을 때만 지급됩니다. 협심증 같은 그 밖의 심장질환은 지급 대상이 아닙니다.',
 '상해 의료비만':'다쳐서 치료받을 때만 지급됩니다. 병으로 치료받을 때는 지급 대상이 아닙니다.','질병 의료비만':'병으로 치료받을 때만 지급됩니다. 다쳐서 치료받을 때는 지급 대상이 아닙니다.','상해 수술만':'다쳐서 수술할 때만 지급됩니다. 병으로 수술할 때는 지급 대상이 아닙니다.','상해 입원만':'다쳐서 입원할 때만 지급됩니다. 병으로 입원할 때는 지급 대상이 아닙니다.','중대한 암 진단 시':'약관에서 정한 「중대한 암」일 때만 지급됩니다.'+CI1,'중대한 뇌졸중 진단 시':'약관에서 정한 「중대한 뇌졸중」일 때만 지급됩니다.'+CI1,'중대한 급성심근경색 진단 시':'약관에서 정한 「중대한 급성심근경색」일 때만 지급됩니다.'+CI1,'중대한 수술 시':'약관에서 정한 「중대한 수술」일 때만 지급됩니다.'+CI1,'협심증 등':'협심증 같은 심장질환으로 진단받을 때만 지급됩니다. 급성심근경색은 지급 대상이 아닙니다.','뇌동맥류 등':'뇌동맥류 같은 뇌혈관질환으로 진단받을 때만 지급됩니다. 뇌출혈과 뇌경색은 지급 대상이 아닙니다.',[R.FIB]:'심방세동이나 빈맥으로 진단받을 때만 지급됩니다. 그 밖의 부정맥은 지급 대상이 아닙니다.',[R.BREAST]:'유방암이나 전립선암으로 진단받을 때만 지급됩니다.',[R.BREAST2]:'유방암이나 전립선암을 치료할 때만 지급됩니다.',[R.PRIVATE]:'약관에서 정한 남녀특정암으로 진단받을 때만 지급됩니다.',[R.LESS]:'약관에서 정한 일부 암으로 진단받을 때만 지급됩니다.',[R.SECOND]:'가입하기 전에 앓은 암과 다른 새로운 암이나 전이암으로 진단받을 때만 지급됩니다.',[R.BREAST1]:'유방암으로 진단받을 때만 지급됩니다.',[R.PROST1]:'전립선암으로 진단받을 때만 지급됩니다.',[R.MONTH3]:'진단받은 뒤 3년 동안 매월 지급되는 생활비입니다. 한 번에 받는 금액이 아닙니다.',[R.LATER]:'약관에서 정한 나이가 된 뒤에 입원할 때만 지급됩니다.','협심증':'협심증으로 진단받을 때만 지급됩니다. 급성심근경색은 지급 대상이 아닙니다.',
 '10대 주요암 치료 시':'식도, 간, 담낭, 담도, 췌장, 폐, 뼈, 뇌, 림프 · 조혈기관의 암을 치료할 때만 지급됩니다.'};
const tell=lim=>TELL[lim]||(/^매월/.test(lim)?'진단 뒤 매월 나누어 지급되는 생활비입니다. 한 번에 받는 금액이 아닙니다.':`「${lim.replace(/ 시$/,'')}」에 해당할 때만 지급됩니다.`);
/* 조건이 서로 다른 특약이 여럿이면 앞의 두 가지를 보기로 든다. 뇌졸중 · 급성심근경색처럼 한 조건이 나머지를 품으면 그 조건만 적는다. L = 조건들 (범위가 가장 넓은 것이 앞) */
const told=L=>{const u=[...new Set(L.filter(Boolean).map(t=>t.replace(/( 진단)? 시$/,'')))],q=u.filter(t=>!/매월|나이부터/.test(t));return u.length<2||wide(L[0])>1||!q.length?tell(L[0]):`${q.slice(0,2).join(', ')}처럼 특약마다 정한 조건에 해당할 때만 지급됩니다.`};
/* 보장 하나의 상태. M = 규칙이 만든 표 (보험사별), rec = 권장 금액, ask = 자리를 정하지 못한 특약이 들어갈 만한 칸 (Check.ask)
   full 채움 · low 부족 · part 조건부 보장 · none 미가입 · ask 확인 필요 (가입한 특약은 없지만, 이 칸일 수 있는 특약이 서류에 있다)
   up 치료마다 따로 나오는 특약이 있어 v 가 한 해에 모두 받을 때의 금액 (by = 치료마다 그것만 받을 때, one = 그 가운데 가장 큰 금액) · once v 가운데 처음 한 번만 나오는 몫 · first 모두 처음 한 번만 · split v 가운데 매월 나누어 받는 금액 */
function item(M,k,rec,ask){ const L=Object.values(M[k]||{}),need=k==='silson'?0:+(rec||REC)[k]||0,o={k,st:'none',v:0,per:0,lim:'',lims:[],ratio:0,lack:0,need,up:false,by:{},one:0,once:0,first:false,split:0}; if(!L.length){if(ask&&ask[k]){o.st='ask';o.ask=ask[k]}return o}
  if(k==='silson'&&L.every(e=>e.mark==='lim')){o.st='part';o.ratio=.5;o.lims=L.map(e=>[e.lim,e.hi]).sort((a,b)=>b[1]-a[1]);o.lim=o.lims[0][0];o.gen=[...new Set(L.flatMap(e=>e.gen||[]))].sort((a,b)=>a-b);o.v=Math.max(...L.map(e=>e.hi));return o}
  if(k==='silson'){o.st='full';o.ratio=1;o.gen=[...new Set(L.flatMap(e=>e.gen||[]))].sort((a,b)=>a-b);o.v=Math.max(...L.map(e=>e.hi));return o}
  let pv=0; const use=[],tot=f=>use.reduce((n,e)=>n+f(e),0),kind=()=>{const by=e=>e.by||{},T=[...new Set(use.flatMap(e=>Object.keys(by(e))))];o.by=Object.fromEntries(T.map(t=>[t,tot(e=>Object.keys(by(e)).length?by(e)[t]===undefined?e.rest:by(e)[t]:e.hi)]));o.one=T.length?Math.max(...Object.values(o.by)):tot(e=>e.hi);o.up=tot(e=>e.hi)>o.one;o.once=tot(e=>e.first?e.hi:0);o.first=use.length>0&&use.every(e=>e.first);o.split=tot(e=>e.split||0)};
  for(const e of L){ if(e.mark==='lim'){pv+=e.hi;o.lims.push([e.lim,e.hi,!!e.first,!!e.up])} else if(e.mark==='note'&&k!=='ca_out')o.per=Math.max(o.per,e.hi); else{o.v+=e.hi;use.push(e)} }
  if(o.lims.length===L.length){ use.push(...L);kind();o.st='part';o.v=pv;o.lims.sort((a,b)=>wide(b[0])-wide(a[0])||b[1]-a[1]);o.lim=o.lims[0][0];o.ratio=(need?Math.min(1,pv/need):1)*.5;return o }
  kind();o.ratio=o.per||!need?1:Math.min(1,o.v/need); o.lack=o.ratio<1?need-o.v:0; o.st=o.lack>0?'low':'full'; return o }
/* 조건부 보장이 여럿이면 범위가 가장 넓은 것을 앞에 적는다 */
const wide=l=>/^중대한/.test(l)?0:/^(뇌졸중|급성심근경색)$/.test(l)?3:/^뇌(출혈|경색)$/.test(l)?2:1;
const table=(M,rec,ask)=>Object.fromEntries(ALL.map(k=>[k,item(M,k,rec,ask)]));
const score=(T,list)=>{const L=LIST[list];return Math.round(L.reduce((s,k)=>s+T[k].ratio,0)/L.length*100)};
const scores=T=>({all:score(T,'all'),core:score(T,'core'),trend:score(T,'trend')});
const count=(T,list)=>{const o={full:0,low:0,part:0,none:0,ask:0};LIST[list].forEach(k=>o[T[k].st]++);return o};
/* 칸에 적는 글자 */
const nil=o=>o.st==='none'||o.st==='ask';      // 표에 적을 금액이 없는 칸
const text=o=>o.st==='none'?'미가입':o.st==='ask'?'확인 필요':o.st==='part'?why(o.lim):o.k==='silson'?o.gen.join(' · ')+'세대':pre(o)+man(o.v||o.per);
/* 치료마다 따로 나오는 특약: 하나만 받을 때와 모두 받을 때의 금액을 한 문장으로 */
const cure=L=>L.join(' · ').replace(/(항암방사선|항암약물|혈전용해|혈전제거)(?! · (항암방사선|항암약물|혈전용해|혈전제거))/g,'$1 치료');
const ways=o=>{ if(!o.up)return '';const g=new Map();Object.entries(o.by).forEach(([t,v])=>g.set(v,(g.get(v)||[]).concat(t)));return '한 해에 '+[...g].sort((a,b)=>b[0]-a[0]).map(([v,L])=>`${cure(L)}${L.length>1?' 가운데 하나':''}만 받으면 ${man(v)}`).join(', ')+`, 모두 받으면 ${man(o.v)}입니다.`};
/* 칸을 눌렀을 때 금액 아래에 적는 말: 치료마다 따로 나오는지, 처음 한 번만 나오는지, 매월 나누어 받는지 */
const notes=o=>[ways(o),!o.once||PRE[o.k]!=='연 '?'':o.first?'처음 한 번만 지급되는 보장입니다.':`이 가운데 ${man(o.once)}은 처음 한 번만 지급됩니다.`,!o.split?'':o.split>=o.v?'매월 나누어 받는 금액을 모두 더한 것입니다.':`이 가운데 ${man(o.split)}은 매월 나누어 받는 금액을 더한 것입니다.`].filter(Boolean);
const lack=o=>o.st==='low'?man(o.lack)+' 부족':'';
/* 금액은 권장보다 적어도, 치료받을 때마다 나오는 특약이 있어 채운 것으로 본 칸 */
const each=o=>!!o.per&&o.v<o.need, eachNote=(T,L)=>L.some(k=>each(T[k]))?' 치료받을 때마다 나오는 특약이 있으면 채운 것으로 봅니다.':'';
const need=(k,v)=>k==='silson'?'가입':(PRE[k]||'')+man(v);
/* 제안 뒤 한 칸을 남색 몫(남겨 둔 계약)과 금색 몫(새로 채워지는 것)으로 나눈다. keep = 남겨 둔 계약만의 표, to = 제안 뒤 표 */
function split(keep,to){ const a=keep[to.k]||{st:'none',ratio:0},r1=to.ratio,r0=nil(to)||nil(a)?0:to.st==='part'?Math.min(r1,a.ratio):a.st==='part'?0:to.v>0||to.k==='silson'?Math.min(r1,a.ratio):r1; return {r0,r1,half:to.st==='part'} }
/* 현재(a)와 제안 뒤(b)를 견준다: up 늘어남 · down 줄어듦 · same 같음 */
const RANK={none:0,ask:0,part:1,low:2,full:2};
const move=(a,b)=>{ const x=RANK[a.st],y=RANK[b.st]; if(x!==y)return y>x?'up':'down';
  /* 실손은 금액이 아니라 세대를 견준다. 옛 세대가 없어지고 새 세대만 남으면 자기부담이 달라지므로 「같음」이라고 적지 않는다 */
  if(a.k==='silson'){const g=o=>Math.min(...(o.gen&&o.gen.length?o.gen:[9]));return a.st!=='full'||g(a)===g(b)?'same':g(b)>g(a)?'down':'up'} if(a.st==='part'&&a.lim!==b.lim&&a.v===b.v)return 'same'; const v=o=>o.v||o.per; return v(b)>v(a)?'up':v(b)<v(a)?'down':'same' };
/* 암 치료를 받는 해마다 나오는 금액 (최신 의료 트렌드의 막대). 하나하나 = {k 보장, w 조건, v 금액, each 치료 1회마다, up 한 해에 치료를 모두 받을 때의 금액}. 처음 한 번만 나오는 특약은 넣지 않는다
   조건 없는 암 주요치료비가 있으면 그것을, 없으면 조건이 붙은 것 가운데 큰 금액을 적는다 */
function yearlies(T){ const m=T.ca_main,n=T.ca_np,L=[],part=(k,o)=>{const g=new Map();o.lims.forEach(([w,v,f,up])=>{if(f)return;const a=g.get(w)||{k,w,v:0};a.v+=v;if(up)a.up=1;g.set(w,a)});L.push(...g.values())},
   whole=(k,w,o)=>{const v=o.v-o.once;if(v>0)L.push(o.up?{k,w,v,up:1}:{k,w,v});else if(o.per)L.push({k,w,v:o.per,each:1})};
  if(m.st==='part')part('ca_main',m); else if(!nil(m))whole('ca_main','',m);
  if(n.st==='part')part('ca_np',n); else if(!nil(n))whole('ca_np','비급여 치료 시',n);
  return L }
const yearly=T=>{const L=yearlies(T);return L.find(x=>!x.w)||L.sort((a,b)=>b.v-a.v)[0]||{k:'',w:'',v:0,ask:T.ca_main.st==='ask'||T.ca_np.st==='ask'}};
/* 제안 뒤 막대(y) 가운데 현재(T)도 있던 몫 */
const yearlyHad=(T,y)=>{const a=y.k&&yearlies(T).find(x=>x.k===y.k&&x.w===y.w&&!x.each===!y.each);return a?Math.min(a.v,y.v):0};
const yearlyWhen=y=>y.w;
/* 막대 위에 적는 두 줄 [조건, 금액] */
const yearlyText=y=>!y.k?['',y.ask?'해마다 나오는 보장 확인 필요':'해마다 나오는 보장 없음']:[yearlyWhen(y),(y.each?(y.w?'1회마다 ':'치료받을 때마다 '):y.w?'해마다 ':'치료받는 해마다 ')+(y.up?'최대 ':'')+(y.v?man(y.v):'지급')];
/* 종이 아래에 적는 막대 설명 */
const yearlyNote=T=>{const y=yearly(T),a='막대는 진단받은 해의 암 진단비';return (!y.k?a+'입니다. '+(y.ask?'해마다 나오는 보장은 지급 조건을 약관에서 확인한 뒤 적습니다.':'암 주요치료비가 없으면 다음 해부터 나오는 금액이 없습니다.'):y.w?`막대는 암 진단비, 옅은 막대는 「${yearlyWhen(y).replace(/ 시$/,'')}」에 ${y.each?'해당할 때마다':'해당하는 해에'} 나오는 금액입니다.`:`${a}와, 치료받${y.each?'을 때마다':'는 해마다'} 나오는 암 주요치료비입니다.`)+(y.up?' 해마다 나오는 금액은 한 해에 수술 · 항암방사선 · 항암약물 치료를 모두 받을 때의 금액입니다.':'')};
/* 최신 의료 트렌드 그림을 눌렀을 때 나오는 설명. 숫자는 모두 자료 쪽을 열어 확인한 것만 적는다 (2026.12) */
const TNAME={ca_main:'매년 반복 치료',ca_np:'비급여 치료',carbon:'중입자 치료',target:'표적항암 치료',ca_out:'통원 치료',ca_sel:'선별급여 치료',meta_live:'전이암 생활비',bh_main:'뇌 · 심장 주요치료',circ_all:'순환계 통합치료',arr:'부정맥',ward:'간호간병 병동',dementia:'치매 · 장기요양'};
/* [큰 숫자, 화면에서 눌렀을 때 나오는 설명, 자료, 종이에 적는 짧은 말] */
const FACT={
 alive:['74.4%','2020년부터 2024년 사이에 암을 진단받은 분이 5년 넘게 생존한 비율입니다. 약 20년 전에는 54.2%였습니다.','보건복지부 · 국립암센터 2026년 12월'],
 ca_main:['치료받는 해마다','암 진단비는 한 번 나옵니다. 암 주요치료비는 수술이나 항암치료를 받는 해마다 나옵니다.','','암 진단비는 한 번만 나옵니다'],
 ca_np:['2,000만~3,000만원','로봇수술 한 건에 드는 비용입니다. 건강보험이 되지 않습니다.','머니투데이 2026년 11월','로봇수술 한 건의 비급여 비용'],
 carbon:['약 5,000만원','중입자 치료에 드는 비용입니다. 건강보험이 되지 않습니다.','한국경제 2025년 12월','건강보험이 되지 않는 중입자 치료 비용'],
 target:['4명 중 1명','비급여 항암제를 권유받은 암 환자 가운데 비용 때문에 포기한 비율입니다.','대한종양내과학회 2026년 9월, 환자 132명','권유받은 비급여 항암제를 비용 때문에 포기'],
 ca_out:['6시간 이내','국립암센터 낮병동에서 항암주사를 맞고 귀가하는 시간입니다. 통원해서 치료받을 때마다 받는 보험금이 암 통원비입니다.','머니투데이 2026년 2월, 국립암센터','항암주사를 맞고 그날 귀가 (국립암센터 낮병동)'],
 ca_sel:['30~80%','선별급여 치료에서 환자가 내는 비율입니다. 건강보험이 되는 암 치료는 5%입니다.','데일리팜 2026년 9월, 국민건강보험공단','선별급여 환자 부담 (건강보험 암 치료는 5%)'],
 meta_live:['28.7%','다른 장기로 멀리 퍼진 암의 5년 생존율입니다. 치료하는 동안 생활비가 필요합니다.','보건복지부 · 국립암센터 2026년 12월','다른 장기로 멀리 퍼진 암의 5년 생존율'],
 bh_main:['한 해 11만 건','뇌졸중 발생 수입니다. 5건 가운데 1건은 재발입니다.','질병관리청 2026년 12월','뇌졸중 발생, 5건 중 1건은 재발'],
 circ_all:['한 해 3만 4천 건','심근경색 발생 수입니다. 10건 가운데 1건은 재발입니다.','질병관리청 2026년 12월','심근경색 발생, 10건 중 1건은 재발'],
 arr:['94만 명','2022년 심방세동 환자 수입니다. 2013년의 두 배가 넘습니다.','대한부정맥학회 2024년','2022년 심방세동 환자, 9년 사이 두 배 넘게 증가'],
 ward:['177만 명','2024년에 간호간병통합서비스를 이용한 환자 수입니다.','머니투데이 2026년 6월','2024년 간호간병통합서비스 이용 환자'],
 dementia:['101만 명','2026년 치매 환자 수 전망입니다. 장기요양 인정자는 123만 명입니다.','보건복지부, 국민건강보험공단 2026년 6월','2026년 치매 환자 전망, 장기요양 인정 123만 명']};
/* 종이에 한 번에 적는 자료 출처: 같은 자료끼리 묶는다 */
function sources(){ const g=new Map();['alive',...TREND].forEach(k=>{const s=FACT[k][2];if(s)g.set(s,(g.get(s)||[]).concat(k==='alive'?'암 5년 생존율':TNAME[k]))});return [...g].map(([s,L])=>`${s.replace(/(\d{4})년 (\d+)월(, )?/g,(m,y,d,c)=>`${y}. ${d}.${c?' · ':''}`)} (${L.join(', ')})`).join(', ') }
/* 달라지는 모습대로 나눈다: nw 신규 · ad 증액 · dw 줄어드는 보장 · same 유지 · ask 확인 필요 · none 미가입. 화면과 종이가 같은 것을 쓴다 */
const group=(A,B,L)=>{const g={nw:[],ad:[],dw:[],same:[],ask:[],none:[]};for(const k of L){const a=A[k],b=B[k],m=move(a,b);(m==='up'?(nil(a)?g.nw:g.ad):m==='down'?g.dw:b.st==='ask'?g.ask:nil(b)?g.none:g.same).push(k)}return g};
return {REC,ALL,CORE,TREND,LIST,LNAME,PRE,pre,TNAME,CNAME,SHORT,FACT,sources,item,table,score,scores,count,text,nil,ways,notes,lack,need,each,eachNote,why,tell,told,split,move,group,num,man,short,yearly,yearlies,yearlyHad,yearlyText,yearlyWhen,yearlyNote} })();
if(typeof module!=='undefined')module.exports=Ready;
