/* 두 번 검산하고, 분류하지 못한 특약을 골라낸다.
   1) totals: 서류에 적힌 합계와, 특약 줄을 다시 더한 값을 한 칸씩 맞춘다. 하나라도 다르면 결과를 내지 않는다.
   2) names : 33가지에 넣지 않은 특약 가운데, 넣어야 할 수도 있는 이름을 「확인 필요」로 알린다.
   3) guess, ask : 그 특약이 들어갈 만한 칸을 이름으로 짐작해, 비어 있는 칸을 「미가입」으로 단정하지 않고 「확인 필요」로 적게 한다. */
const Check=(()=>{
'use strict';
const node=typeof require!=='undefined'&&typeof module!=='undefined',R=node?require('./read.js'):typeof Reader!=='undefined'?Reader:null;
const won=n=>Number(n).toLocaleString('en-US'), near=(a,b)=>Math.abs(a-b)<.01;
/* 서류 종류부터 본다 */
function kind(d){ const k=d.kinds; if(d.chars<60)return {ok:false,code:'scan',t:'글자를 읽을 수 없는 PDF입니다.',s:'사진으로 찍거나 스캔한 파일은 읽지 못합니다. KB손해보험 시스템에서 PDF로 저장한 원본을 넣어 주십시오.'};
  if(!k.tot&&!k.mat&&!k.lst&&!k.det)return {ok:false,code:'other',t:'KB손해보험 보장분석지가 아닙니다.',s:'이 프로그램은 KB손해보험 보장분석지만 읽습니다. 다른 보험사 양식은 아직 읽지 못합니다.'};
  const no=[['tot','전체 보장현황'],['mat','상품별 가입현황'],['lst','전체 계약리스트'],['det','상품별 가입담보상세']].filter(([x])=>!k[x]).map(x=>x[1]);
  return no.length?{ok:false,code:'part',t:'서류에 빠진 쪽이 있습니다.',s:`「${no.join('」, 「')}」 쪽이 없습니다. 보장분석지 전체를 PDF로 저장해 다시 넣어 주십시오.`}:{ok:true} }
/* 「3대비급여실손」 = 도수치료 · 비급여 주사료 · 비급여 MRI. 2017년 4월 뒤에 가입한 실손의료비에 따로 붙는 특약이라 옛 실손만 있는 서류에는 없다. 담보명이 여러 가지로 적히므로 이름에 든 말로 찾는다.
   보고서에는 실손의료비의 가입 여부와 세대만 쓰고 이 금액은 쓰지 않는다. 그래서 특약 줄과 맞으면 맞춘 숫자로 세고, 적는 방식이 달라 맞지 않으면 대조에서 뺐다고 알린다 (skip = 1). */
const NP3='3대비급여실손',three=r=>(node?require('./rules.js'):Rules).three(r);
/* 서류의 합계에 드는데 아직 본 적 없는 담보명: 모자란 금액이 그 특약과 꼭 같으면 줄은 맞게 읽은 것이다. 멈추지 않고, 그 특약은 33가지에서 「확인 필요」로 알린다 */
const fresh=(c,gap)=>{ const g=new Map(); for(const r of c.riders)if(!OUT.has(r.std)&&!SEEN.has(r.std)&&!STD.has(r.std)&&!r.std.startsWith('반려동물')&&!three(r))g.set(r.std,(g.get(r.std)||0)+r.amt); const v=[...g.values()]; return gap>0&&(v.some(x=>near(x,gap))||near(v.reduce((a,b)=>a+b,0),gap)) };
function totals(d){ const bad=[],n=d.contracts.length,riders=d.contracts.reduce((a,c)=>a+c.riders.length,0),h=d.meta.head; let cells=0,skip=0; const who=new Set();      // who = 맞지 않은 계약의 번호
  if(d.bad.length)bad.push(`읽지 못한 줄이 ${d.bad.length}개 있습니다. (${[...new Set(d.bad.map(b=>b[0]))].slice(0,6).join(', ')}쪽)`);
  if(!h)bad.push('서류 첫머리의 계약 수와 월 보험료를 찾지 못했습니다.'); else { if(h[0]!==n)bad.push(`계약 수: 서류 ${h[0]}건, 읽은 값 ${n}건`); const p=d.contracts.reduce((a,c)=>a+(c.paid_up?0:c.premium||0),0); if(h[1]!==p)bad.push(`월 보험료: 서류 ${won(h[1])}원, 읽은 값 ${won(p)}원`) }
  if(d.list.length!==n)bad.push(`계약 목록 ${d.list.length}건과 담보상세 ${n}건의 수가 다릅니다.`); else d.list.forEach((l,i)=>{const c=d.contracts[i];if(l.start!==c.start||l.premium!==c.premium){who.add(i);bad.push(`${i+1}번째 계약(${c.company})의 가입일이나 보험료가 목록과 다릅니다.`)}});
  for(const it of R.ITEMS){ const rows=d.matrix[it],t=d.totals[it]; if(!rows||!t){bad.push(`「${it}」 합계를 찾지 못했습니다.`);continue} const col=rows.flatMap(r=>r.slice(1)),s=col.reduce((a,b)=>a+b,0); if(col.length!==n){bad.push(`「${it}」 칸이 ${col.length}개로, 계약 ${n}건과 다릅니다.`);continue}
    const some=()=>col.forEach((v,i)=>v&&who.add(i)); if(!rows.every(r=>near(r[0],s))||!near(t[0],s)){some();bad.push(`「${it}」 합계: 서류 ${won(t[0])}만원, 다시 더한 값 ${won(s)}만원`)}
    if(it===NP3){ if(s){const hit=col.map((v,i)=>{const a=d.contracts[i].riders.filter(three).map(r=>r.amt);return near(a.reduce((x,y)=>x+y,0),v)||v>0&&near(Math.max(0,...a),v)});if(hit.every(Boolean))cells+=col.filter(Boolean).length;else skip=1}continue }
    if(!R.MAP[it]){if(s){some();bad.push(`「${it}」은 특약 줄과 대조하는 방법이 아직 없습니다.`)}continue}
    col.forEach((v,i)=>{const c=d.contracts[i],m=c.riders.filter(r=>R.MAP[it].includes(r.std)).reduce((a,r)=>a+r.amt,0);cells++;if(!near(m,v)&&!fresh(c,v-m)){who.add(i);bad.push(`${i+1}번째 계약(${c.company}) 「${it}」: 서류 ${won(v)}만원, 특약을 더한 값 ${won(m)}만원`)}}) }
  if(d.date.length!==1)bad.push(d.date.length?'조회일이 두 가지로 적혀 있습니다.':'조회일을 찾지 못했습니다.');
  return {ok:!bad.length,bad,who:[...who].sort((a,b)=>a-b),skip,cells,items:R.ITEMS.length,contracts:n,riders,premium:h?h[1]:0} }

/* 서류의 표준 담보명만 보고도 33가지 밖이라고 알 수 있는 것 */
const OUT=new Set(['상해사망','상해사망(유병자)','질병사망','질병사망(유병자)','교통상해사망','대중교통상해사망','암사망','상해후유장해','상해80%이상후유장해','상해50%이상후유장해','질병후유장해','질병80%이상후유장해','질병50%이상후유장해','교통상해후유장해','교통상해80%이상후유장해','교통상해50%이상후유장해','특정질병후유장해',
 '골절진단','중대골절진단','화상진단','중대화상진단','깁스치료','특정상해수술','골절수술','화상수술','인공관절수술','자동차사고부상위로금','교통사고 벌금(대인)','교통사고 벌금(대물)','교통사고 벌금(스쿨존)','교통사고처리지원금','교통사고 처리지원금(6주미만 진단)','자동차사고 변호사선임비용','업무상과실 중과실치사상 벌금','과실치사상 벌금','민사소송법률비용','화재벌금담보','가족생활배상책임','기타위로금',
 '상해중환자실입원일당','질병중환자실입원일당','응급치료','암입원일당','특정질병입원일당','교통상해입원일당','특정상해입원일당','상해장기입원비','기타입원일당','상해통원','치과치료(보존)','보철치료(영구치)','기타치과치료비',
 '상해(일반상해,전체상해를 의미)외래의료비','상해(일반상해,전체상해를 의미)처방조제료','질병(전체질병을 의미)외래의료비','질병(전체질병을 의미)처방조제료','상해+질병(전체상해 및 전체질병을 포괄)통원의료비','상해+질병(전체상해 및 전체질병을 포괄)외래의료비','상해+질병(전체상해 및 전체질병을 포괄)처방조제료','질병(전체질병을 의미)통원의료비','상해(일반상해,전체상해를 의미)통원의료비','상해(일반상해,전체상해를 의미)의료비(입원+통원)',
 '중상해교통사고처리지원금','타인사망교통사고처리지원금','타인부상교통사고처리지원금','형사합의지원금','방어비용','암요양병원입원일당',
 '특정상해진단','특정상해사망','특정상해후유장해','특정상해통원','대중교통상해후유장해','특정질병사망','의료사고법률비용','가전제품고장수리비용','자동차부상치료비','면허취소위로금','자동차보험료할증지원금','생활질환입원일당','여성/부인과질환입원일당','뇌혈관질환입원일당','허혈성심장질환입원일당','치과통원']);
/* 여러 가지가 섞여 있는 담보명은 이름을 본다: 33가지와 닿는 말이 있으면 확인, 이미 살펴본 이름이면 통과 */
const KEY=/암|종양|표적|항암|방사선|중입자|양성자|로봇|뇌|심장|심근|심혈관|관상동맥|허혈|부정맥|순환계|혈전|스텐트|간병|간호|치매|장기요양|파킨슨|실손|입원의료비|종수술|\d\s*[~-]\s*\d\s*종|\d+\s*대[^가-힣]{0,2}(?:질병|질환|주요)?[^]{0,6}수술|인실|상급병실|주요치료|통합치료|생활비/;
const PASS=/납입면제|납입지원|검사비|유전자패널|항구토|중환자실|응급|에크모|가발|흉터|림프부종|머리손상|고혈압|고고당|만성질환|독감|외상성|정신계질환|질병통합치료비|\(일반질환\)통합치료/;      // 이 말이 있으면 33가지 밖
/* 33가지와 닿는 글자가 들어 있지만 33가지 밖인 말. 신경계질환 통합 · 주요치료 = 파킨슨병 · 뇌전증 · 알츠하이머병처럼 분류번호가 G로 시작하는 병의 검사 · 수술 · 재활이고, 뇌혈관질환 · 순환계질환(I)은 들지 않는다 (라이나생명 R02769 약관 9 · 12쪽). 이 말을 뺀 나머지에 닿는 말이 또 있으면 확인으로 올린다 (「뇌혈관질환 · 심장관련질병 · 인공관절수술비」가 관절 때문에 지나가지 않게) */
const OWN=/신경계질환\s*(?:통합|주요)\s*치료|갑상선암\(초기제외\)|유방주요치료비|\([^()]*양성\s*신생물\)|심혈관질환\(주요심장염증\)|심장판막[가-힣]*|판막|심근병증|양성\s*뇌종양|양성\s*(?:종양|신생물?)|폴립|\d+대\s*기관(?:질병)?(?:수술비?)?|\d*대?\s*장기이식(?:수술비?)?|관절|척추|자궁근종|유방병변|갑상선질환|여성생식기질환|성형|특정질환\s*(?:다빈치)?로봇수술|(?:다빈치)?로봇특정수술|\([^()]*전신마취[^()]*\)/g;
const known=t=>PASS.test(t)||!KEY.test(t.replace(OWN,' '));
/* rep = Report.build 또는 Rules.run 의 결과. 같은 보험사의 이름과 서류 분류가 같은 특약은 한 줄로 묶는다.
   -> [{co, why, name, std, amt, n 개수, rs:[{r 특약, ci 계약 번호}]}] */
function names(rep){ const out=[],o=new Map(),add=(co,why,name,amt,r,ci)=>{const std=r?r.std:'',k=[co,why,name,std].join('\u0001'),x=o.get(k);if(x){x.n++;x.rs.push({r,ci});return}const y={co,why,name,std,amt,n:1,rs:[{r,ci}]};o.set(k,y);out.push(y)};
  for(const h of rep.hold)add(h[0],'지급 조건 확인',h[2],h[3],h[4],h[5]);
  for(const [co,std,name,amt,r,ci] of rep.rest){ if(OUT.has(std)||r&&three(r)||/납입(지원|면제)/.test(name.replace(/\([^()]*\)/g,'')))continue; if(KEY.test(name)){if(!known(name))add(co,'분류 확인',name,amt,r,ci);continue} if(!SEEN.has(std))add(co,'처음 보는 담보',name,amt,r,ci) }
  return out }
/* 이름과 서류 분류에 적힌 말로 짐작하는 칸 -> {m: 가장 그럴듯한 칸, s: 그다음으로 살펴볼 칸} */
function guess(name,std){ const n=String(name).replace(/\s/g,''),x=n+String(std||'').replace(/\s/g,''),t=re=>re.test(n),q=re=>re.test(x),g=(m,...s)=>({m:[].concat(m),s:s.flat().filter(k=>![].concat(m).includes(k))});
  const ca=q(/암|종양/),br=q(/뇌|신경계/),he=q(/심장|심혈관|심근|심뇌|뇌심|허혈|관상동맥/),ci=q(/순환계|심뇌|뇌심|2대질|3대질/),bh=br||he||ci;
  if(q(/간호.{0,2}간병/))return g('ward','carer'); if(q(/간병인/))return g('carer','ward');
  if(q(/치매|인지|장기요양|요양등급|재가급여|시설급여|복지용구|간병/))return g('dementia','carer');
  if(q(/실손|의료비\(입원/))return g('silson');
  if(t(/인실/))return t(/상급/)?g(t(/1인실/)?'up1':'up2','up1','up2'):g(t(/1인실/)?'gen1':'gen2','gen1','gen2');
  if((t(/수술|시술|절제/)||q(/수술/)&&!t(/치료|진단/))&&!t(/수술[^()]*제외\)?[^()]*진단/)){ if(ca)return g('ca_op','op_n','op'); if(bh&&!t(/\d+대[^()]*제외/))return g('bh_op','op_n','op'); if(q(/(^|[^용])종수술|\d[~-]\d종/))return g('op_grade','op_n','op'); return t(/\d+대(?![^()]*제외)/)?g('op_n','op','op_grade'):g('op','op_n','op_grade') }
  if(t(/통원/))return ca?g('ca_out','chemo'):bh?g('bh_out','bh_main'):g([],'ca_out','bh_out');
  if(q(/치료|요법|약제/)){ if(t(/표적/))return g('target','chemo','ca_np'); if(t(/중입자/))return g('carbon','radio'); if(t(/방사선|양성자|세기조절/))return g('radio','carbon','ca_main');
    if(ca){ if(t(/하이클래스|비급여|전액본인/))return g('ca_np','ca_main','target'); if(t(/선별급여/))return g('ca_sel','ca_main'); if(t(/약물|항암/))return g('chemo','target','ca_main'); return g('ca_main','ca_np','chemo','radio') }
    if(bh){ if(t(/통합치료/))return g('circ_all','bh_main'); if(t(/약제/))return g('drug','bh_main'); return g('bh_main','circ_all','drug') }
    if(t(/항암/))return g('chemo','target','radio') }
  if(q(/입원/))return g('hosp','up2','gen2');
  if(ca){ if(t(/생활/))return g('ca','meta_live','ca_main'); if(t(/전이/))return g('meta','ca'); if(q(/유사암|소액암|갑상선암|피부암|제자리|상피내|경계성/))return g('minor','ca'); return g('ca','minor','ca_main') }
  if(q(/부정맥|심방세동/))return g('arr','heart'); if(br&&he||ci)return g(['brain','heart'],'arr','bh_main'); if(br)return g('brain','bh_main'); if(he)return g('heart','arr','bh_main');
  return g([]) }
/* 아직 자리를 정하지 못한 특약이 들어갈 만한 칸 -> {항목: [{co, name, amt}]} */
function ask(rep){ const o={}; for(const x of names(rep))for(const k of guess(x.name,x.std).m)(o[k]=o[k]||[]).push({co:x.co,name:x.name,amt:x.amt}); return o }
/* 어디에 드는지 이미 아는 담보명 (서류 합계 37개에는 들지 않는 것) */
const STD=new Set(['간병','뇌질환통원','심장질환통원','질병통원','암통원','상급종합병원 상해입원일당','상급종합병원 질병입원일당','종합병원이하 상해입원일당','종합병원이하 질병입원일당','상해종수술','질병종수술','특정암수술','특정암진단','항암방사선약물치료비','중증질환(뇌혈관)산정특례대상','중증질환(심장)산정특례대상','특정중증질환산정특례대상',...(R?Object.values(R.MAP).flat():[])]);
const SEEN=new Set(['기타 인보험(정액)담보','특정질병진단','기타수술','특정질병수술','치매진단','특정질병통원']);
return {kind,totals,names,guess,ask,OUT,KEY,known} })();
if(typeof module!=='undefined')module.exports=Check;
