/* 유니스 케어맵 · 분석 기준 33가지 (대표 12-29 23:17 ~ 12-30 01:12 결정)
   특약 이름 -> 항목 · 금액. 금액은 서류의 특약 줄에서만 가져온다. 범위가 좁은 특약은 이유(lim)를 붙이고, 모르는 특약은 확인 필요(hold)로 남긴다. */
const Rules=(()=>{
'use strict';
const ITEMS=[
['ca','암','암 진단비','진단 시'],['minor','암','유사암 진단비','진단 시'],['meta','암','전이암 진단비','진단 시'],['ca_op','암','암 수술비','수술 1회'],['target','암','표적항암 치료비','치료 시'],['chemo','암','항암약물 치료비','치료 시'],['radio','암','항암방사선 치료비','치료 시'],
['carbon','암','항암 중입자 치료비','치료 시'],['ca_main','암','암 주요치료비','연 1회'],['ca_np','암','비급여(하이클래스) 암 치료비','연 1회'],['ca_sel','암','선별급여 암 치료비','연 1회'],['ca_out','암','암 통원비','통원 1회'],['meta_live','암','전이암 생활비','매월'],
['brain','뇌 · 심장','뇌혈관질환 진단비','진단 시'],['heart','뇌 · 심장','허혈성심장질환 진단비','진단 시'],['arr','뇌 · 심장','심장질환(부정맥) 진단비','진단 시'],['bh_op','뇌 · 심장','뇌 · 심장 수술비','수술 1회'],['bh_main','뇌 · 심장','뇌심(순환계) 주요치료비','연 1회'],['circ_all','뇌 · 심장','순환계질환 통합치료비','연간 한도'],['drug','뇌 · 심장','뇌 · 심장 약제비','연 1회'],['bh_out','뇌 · 심장','뇌 · 심장 통원비','통원 1일'],
['op_grade','공통','종수술비','최고액'],['op_n','공통','N대 수술비','최고액'],['op','공통','질병 · 상해 수술비','수술 1회'],['hosp','공통','질병 · 상해 입원일당','1일'],['up1','공통','상급종합병원 입원비 1인실','1일'],['up2','공통','상급종합병원 입원비 2~3인실','1일'],['gen1','공통','종합병원 입원비 1인실','1일'],['gen2','공통','종합병원 입원비 2~3인실','1일'],
['carer','공통','간병인사용 입원일당','1일'],['ward','공통','간호간병통합병동 입원일당','1일'],['dementia','공통','치매 · 장기요양','최고액'],['silson','공통','실손의료비','입원 한도']];
const NAME={},NO={}; ITEMS.forEach(([k,,t],i)=>{NAME[k]=t;NO[k]=i+1});
const SHOW={'신한라이프생명':'신한라이프','예별손보(구MG손보)':'예별손보','우정사업본부':'우체국보험'};
const CORE=['ca','minor','target','ca_main','ca_np','brain','heart','arr','bh_main','op_grade','op_n','carer','ward','silson'];
const ARR=/부정맥|심방세동|심방조동|[IⅠ]\s*49(?!\s*제외)/, CARE=/간호.{0,2}간병통합/;
const NARROW=['중대한 암','고액암','특정암','중증갑상선암','중대한 뇌졸중','중대한 급성심근경색','뇌출혈','뇌경색','중증뇌경색','뇌졸중','뇌동맥류 등','급성심근경색','협심증 등','협심증'];
const MINOR=/\((기타피부암및갑상선암|기타피부암 및 갑상선암)\)|기타피부암및갑상선암치료급여금|기타피부암[,·및 ]*갑상선암(?:주요치료|치료비지원)|(?:\d대|특정)\s*유사암(?!\s*(?:포함|제외))/;
const ORGAN=/(유방암|갑상선암|전립선암|여성생식기암|위암|대장암|폐암)/;
const CI=/(?:^|[^A-Za-z])[CG]I(?![A-Za-z])/;
const CIMAP={'암진단':['ca','중대한 암 진단 시'],'뇌졸중진단':['brain','중대한 뇌졸중 진단 시'],'급성심근경색진단':['heart','중대한 급성심근경색 진단 시'],'치매진단':['dementia','치매 · 간병상태 진단 시'],'간병':['dementia','치매 · 간병상태 진단 시'],'특정질병수술':['bh_op','중대한 수술 시'],'특정질병진단':['skip','CI보험 주계약 (그 밖의 중대한 질병)']};
/* 같은 보장이지만 지급되는 때가 달라 기본 금액에 더하지 않고 따로 적는 조건 (대표 12-30 08:06: 빼지 말고 모두 적는다) */
const MILD='유사암 치료 시',NURSING='요양병원 입원 시',LONG='181일째부터',FUND='장기요양 생활자금',NEWDRUG='치매 신약 치료 시',HOME='재가급여 이용 시',CIRC='순환계질환 통합진단 시',DUP='같은 특약의 다른 금액',CUREMED='방사성의약품 치료 시',FIB='심방세동 · 빈맥 진단 시',CLOT='혈전 치료 시',LESS='일부 암 진단 시',BREAST='유방암 · 전립선암 진단 시',PRIVATE='남녀특정암 진단 시',BORDER='경계성종양 진단 시',SECOND='두 번째 암 진단 시',THYB='갑상선암 · 경계성종양 진단 시',SKIN='제자리암 · 기타피부암 진단 시',BREAST1='유방암으로 진단 시',PROST1='전립선암으로 진단 시',MONTH3='진단 뒤 3년 동안 매월',LATER='약관에서 정한 나이부터',ROB3='방광 · 신장 · 전립선 로봇수술 시',BREAST2='유방암 · 전립선암 치료 시',
 RANGE=new Set([NEWDRUG,HOME,CIRC,DUP,CUREMED]),      // 여러 금액을 더하지 않고 가장 작은 금액 ~ 가장 큰 금액으로 적는 조건
 ALT=new Set([MILD,NURSING,LONG,FUND,NEWDRUG,HOME,CIRC,DUP,CUREMED,FIB,LESS,BREAST,PRIVATE,BORDER,SECOND,THYB,SKIN,BREAST1,PROST1,MONTH3,BREAST2,'여성생식기암 진단 시','로봇수술 시','시설 입소 시','복지용구 이용 시','경증치매 진단 시','치매로 입원 시','유방암 수술 시','자궁암 수술 시','여성생식기암 수술 시','부정맥 시술 시','카티(CAR-T) 치료 시','경증 순환계질환 치료 시','중등증 순환계질환 치료 시','중증 순환계질환 치료 시','처음 30일 입원 시','종합병원 이상 입원 시','상급종합병원 통원 시','유사암 수술 시','제자리암 · 경계성종양 수술 시','특정암 로봇수술 시','갑상선암 · 전립선암 로봇수술 시',ROB3,'호르몬 치료 시','갑상선암 호르몬 치료 시','인지지원등급 판정 시','인지지원등급 생활자금','치매 약물 치료 시','치매 · 뇌혈관질환 통원 시']);
const TYPE1=['기타피부암','제자리암','상피내암','경계성','점막내암','갑상선암'];
const RATIO=/(?:경계|피부|상피|제자리|갑상)[가-힣]*(\d{1,2})(?=[/\]·,\s])/g;
const multi=c=>/^AI[AG]생명/.test(c.company)&&/다보장의료보험/.test(String(c.product).normalize('NFKC'));      // 옛 AIG생명의 다보장의료보험 (약관 2003.11 · 2005.6 판으로 확인)
const comma=n=>String(n).replace(/^-?\d+/,m=>m.replace(/\B(?=(\d{3})+$)/g,','));
const fm=v=>{ if(v>=1e4){const n=Math.trunc(v),b=n%1e4;return Math.floor(n/1e4)+'억'+(b?comma(b):'')} return comma(v) };
const sum=a=>a.reduce((x,y)=>x+y,0), has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), isCa=s=>s==='암진단'||s==='암진단(유병자)';
function peak(k){ const g=x=>k[x]||0,b=g('뇌졸중'); return g('중대한 암')+g('중대한 뇌졸중')+g('중대한 급성심근경색')+Math.max(b+g('뇌출혈'),b+g('뇌경색')+g('중증뇌경색'),g('뇌동맥류 등'),g('급성심근경색'),g('협심증 등')+g('협심증'),g('고액암'),g('특정암'),g('중증갑상선암')) }
/* 3대 비급여 특약 = 도수 · 체외충격파 · 증식치료, 비급여 주사, 비급여 MRI. 2017년 4월 뒤의 실손의료비에 따로 붙는다. 담보명이 여러 가지로 적히므로 이름에 든 말로 찾는다 */
const three=r=>r.kind==='실손'&&/3\s*대\s*비급여|도수|체외\s*충격파|증식\s*치료|주사|MRI|MRA|자기\s*공명/i.test(r.name+' '+r.std)&&!/반려/.test(r.name+r.std);
const generation=s=>{s=s||'';return s<'2009-10'?1:s<'2017-04'?2:s<'2021-07'?3:s<'2026-05-06'?4:5};
/* CI형 주계약의 금액. 이름에 CI가 없어도 특약 하나가 암 · 급성심근경색 · 중대한 화상을 모두 같은 금액으로 주면 CI형으로 본다 (삼성생명 퍼펙트통합보험) */
function ciAmt(c){ if(CI.test(c.product))return Math.max(0,...c.riders.filter(r=>r.std==='중대화상진단').map(r=>+r.amt||0))||null;
  const by=new Map(); for(const r of c.riders){if(!by.has(r.name))by.set(r.name,{});by.get(r.name)[r.std]=+r.amt||0} for(const q of by.values()){const a=q['중대화상진단'];if(a&&q['암진단']===a&&q['급성심근경색진단']===a)return a}
  const g=k=>Math.max(0,...c.riders.filter(r=>r.std===k&&r.name.replace(/\s/g,'')===k).map(r=>+r.amt||0)),x=g('중대화상진단'); return x&&/종신/.test(c.product)&&['특정질병진단','특정질병수술','뇌졸중진단'].every(k=>g(k)===x)&&g('급성심근경색진단')>=x?x:null }
/* 약관의 소액 지급 암(유사암)인지: 같은 특약이 「암진단」으로도 적혀 있고 그 금액의 20% 이하일 때 */
function smallCa(r,c){ const m=c.riders.filter(x=>x.name===r.name&&isCa(x.std)).map(x=>x.amt||0); return m.length>0&&(r.amt||0)>0&&(r.amt||0)<=.2*Math.max(...m) }

/* 괄호를 모두 뺀 이름 */
const bare=x=>{let d=0,o='';for(const c of x.replace(/\s/g,'')){if(c==='('||c==='[')d++;else if(c===')'||c===']')d=Math.max(0,d-1);else if(!d)o+=c}return o};
/* 세부 금액을 더해 한 번 더 적은 줄인지 (124대질병수술비 870 = 30+20+10+…): 괄호를 빼면 이름이 같은 특약이 둘 이상이고 그 합이 같을 때 */
function isSum(r,c){ const n=r.name.replace(/\s/g,''),a=+r.amt||0; if(!a||/[([]/.test(n))return false; const L=c.riders.filter(x=>x!==r&&x.name!==r.name&&bare(x.name)===n); return L.length>1&&Math.abs(sum(L.map(x=>+x.amt||0))-a)<.5 }
/* 이름이 끝에서 잘려 「제외」가 보이지 않는 짝 특약: 이름이 같은 두 줄 가운데 금액이 작은 쪽이 유사암용이다 */
const CUT=/[([](?:(?:치료당|갱신|간편|맞춤|해약|기타피)[^()[\]]*)?$/,cutPair=(r,c)=>{const more=q=>c.riders.some(x=>x.name===r.name&&x.std===r.std&&(+x.amt||0)*q>=(+r.amt||0)&&(+x.amt||0)>(+r.amt||0)); return /\(기타피부암[^)]*\.\.\.?$/.test(r.name)?more(1):/암|방사선/.test(r.name)&&!r.name.includes('방사성의약품')&&CUT.test(r.name)&&more(.2)};
/* 한 특약이 금액 두 개로 적힌 경우(이름과 서류 분류가 모두 같음): 큰 금액을 기본으로 하고, 작은 금액은 더하지 않고 따로 적는다 */
const dup=(r,c)=>c.riders.some(x=>x!==r&&x.name===r.name&&x.std===r.std&&(+x.amt||0)>(+r.amt||0)), DUPOK=new Set(['ca','minor','meta','brain','heart','arr']);

/* ---------- 병명을 둘로 나눈 짝 진단비 ----------
   하나는 급성심근경색이나 뇌졸중만, 다른 하나는 그것을 뺀 나머지 병만 맡는다. 한 병에 둘 다 나오지 않으므로 더하지 않는다.
   둘 다 있으면 작은 금액이 어느 병이든 나오는 금액이고, 차이만큼은 그 병일 때만 더 나온다. 하나만 있으면 그 병일 때만 나온다.
   보험사마다 번호의 뜻이 달라 (현대해상 · KB손보 · 한화손보는 (Ⅱ)가, 롯데손보는 (Ⅰ)이 급성심근경색) 서류의 분류로 가린다.
   근거: 현대해상 Hi2511 약관 별표30~34 (뇌혈관질환(Ⅰ) I64 · I67~I69, (Ⅱ) I60~I63 · I65 · I66 · 심혈관질환(특정Ⅰ) I20 · I24 · I25 · I47~I50, (특정Ⅱ) I21~I23)
         KB손보 심장질환(특정Ⅰ) · 한화손보 · 농협손보 심혈관특정질환Ⅰ · DB손보 심장질환진단비Ⅰ~Ⅲ 분류표 (insurancebridge.co.kr/terms) */
const TWIN=[['heart',/심(?:장|혈관)(?:특정질환|질환(?:진단비?)?\((?:특정)?(?:심장질환)?)([ⅠⅡⅢ]|I{1,3})(?![\dI])/,'허혈성심장질환진단','협심증 등','급성심근경색진단','급성심근경색'],
 ['brain',/뇌혈관(?:특정질환|질환(?:진단비?)?\((?:특정)?)([ⅠⅡ]|II?)(?![\dI])/,'뇌혈관질환진단','뇌동맥류 등','뇌졸중진단','뇌졸중']];
const APART=/^(?:현대해상|KB손보|한화손보|DB손보|(?:NH)?농협손보)/,I49=/^(?:한화손보|(?:NH)?농협손보)/,NOARR=/(?:[IⅠ]\s*49|부정맥)\s*제외/;
function twin(r,c){ const z=x=>x.name.replace(/\s/g,''),n=z(r),a=+r.amt||0; if(!/진단/.test(n+r.std)||/통합|치료|수술|입원|통원|중대한/.test(n))return null;
  for(const [k,re,S1,rest,S2,hit] of TWIN){ const m=re.exec(n); if(!m)continue; const q=r.std===S1?1:r.std===S2?2:0,arr=k==='heart'&&q!==2&&APART.test(c.company)?[['arr',r.name,a,I49.test(c.company)&&!NOARR.test(n)?'':FIB]]:[];
    if(!q)return /^DB손보/.test(c.company)&&/Ⅲ|III/.test(m[1])?arr:null;      // DB손보 (Ⅲ): 판막 · 심부전 · 빈맥
    const b=Math.max(0,...c.riders.filter(x=>x!==r&&x.std===(q===1?S2:S1)&&re.test(z(x))).map(x=>+x.amt||0)),w=q===1?rest:hit; if(!b&&q===1&&!APART.test(c.company))return null;
    return (b?[[k,'짝',Math.min(a,b),'']]:[]).concat(a>b?[[k,'좁음|'+w+'|'+r.name,a-b,w]]:[],/^DB손보/.test(c.company)?[]:arr) }
  return null }

/* 특약 한 줄 -> [[항목, 묶음키, 금액, 한정 이유 또는 '']]. 묶음키가 같으면 한 계약에서 한 번만(가장 큰 금액) 센다 */
/* 담당자가 칸을 고른 특약 (r.pick = {ks:[항목…] 또는 ['skip'], cond: 지급 조건}). 규칙보다 앞선다 */
const PICKOUT='담당자가 표에서 뺀 특약',KNOWN=k=>k==='skip'||has(NAME,k);
function picked(r,c){ const ks=r.pick.ks.filter(KNOWN),w=r.pick.cond===TREAT?'':r.pick.cond||'',a=+r.amt||0,n=r.name,ns=n+r.std,sick=/상해|재해/.test(ns)&&!/질병/.test(ns)?'상해':'질병',per=n.includes('치료당')||w==='치료 1회당';
  if(!ks.length||ks[0]==='skip')return [['skip',PICKOUT,a,'']];
  return ks.flatMap(k=>k==='silson'?[[k,'실손'+generation(c.start)+(w?'|고른':''),a,w]]
    :k==='bh_op'?(o=>(o.length?o:['뇌','허']).map(x=>[k,'수술|'+x+'|고른|'+n,a,w]))(['뇌','허'].filter(x=>(x==='뇌'?/뇌/:/심|허혈|관상/).test(n)))
    :/^(up|gen)[12]$/.test(k)?[[k,w?sick+'|'+w:sick,a,w]]:k==='op'||k==='hosp'||k==='op_grade'?[[k,sick+'|고른|'+n,a,w]]
    :k==='ca_out'&&per?[[k,'치료당|고른|'+n,a,w==='치료 1회당'?'':w]]:NARROW.includes(w)&&['ca','minor','brain','heart'].includes(k)?[[k,'좁음|'+w+'|고른|'+n,a,w]]:[[k,'고른|'+n,a,w]]) }
/* ---------- 서류에 받는 금액 대신 가입금액이 적힌 특약 ----------
   약관의 비율을 곱해 실제 받는 금액으로 바꾼다 (base = 서류에 적힌 금액, rate = 비율). 서류 합계와 대조한 뒤에 바꾼다.
   신한라이프 통합건강보험 원(ONE): 질병수술 · 재해수술 · 상급종합병원질병수술 특약은 수술 1회에, 간호간병통합서비스사용입원 · 첫날부터입원 특약은 하루에 가입금액의 1% (상품요약서, sindok.ai/product/277).
   같은 특약이 받는 금액으로 적혀 올 때도 있어, 받는 금액으로는 볼 수 없는 크기(min, 만원)부터만 바꾼다 */
const PAID=[{nm:/^(?:\([^)]*\))?(?:상급종합병원)?(?:질병|재해)수술(?:\([^()]*제외\))?특약/,rate:.01,min:1000},{nm:/^(?:\([^)]*\))?(?:간호[ ·.]?간병통합서비스사용입원|첫날부터입원)특약/,rate:.01,min:100}].map(x=>Object.assign({co:/^신한라이프/,pn:/\(ONE\)|ONE더/},x));
const cut1=v=>Math.round(v*10)/10,paidRate=(name,c,a)=>(PAID.find(x=>+a>=x.min&&x.co.test(c.company)&&x.pn.test(c.product||'')&&x.nm.test(name))||{}).rate||0;
function pay(doc){ let any=false; const contracts=doc.contracts.map(c=>{ let ch=false; const riders=c.riders.map(r=>{ const p=r.base||r.hand||r.key||r.pick?0:paidRate(r.name,c,r.amt); if(!p)return r; ch=true; return Object.assign({},r,{amt:cut1(r.amt*p),base:+r.amt,rate:p}) }); if(!ch)return c; any=true; return Object.assign({},c,{riders}) }); return any?Object.assign({},doc,{contracts}):doc }
/* ---------- 여러 보장을 한 줄에 더해 적은 묶음 특약 ----------
   삼성화재 「종합병원 암 특정치료비Ⅱ 패키지」는 가입금액 하나로 다섯 가지를 보장하고, 서류에는 다섯 가지를 모두 더한 금액이 적힌다 (3,200 = 1,000 × 3.2).
   약관의 지급 비율대로 나눈다. 여기에 적는 것은 치료 한 가지를 받을 때의 금액이고, 치료마다 각각 연 1회 지급되는 것은 아래 EACH 에서 곱한다. 종합병원 이상에서 치료받을 때 지급된다.
   근거: 보장어카운트(2505.1) 약관 61 · 67 · 80 · 83쪽 (1종 samsungfire.com/publication/pdf/ZPB429010_0_20250507_file1.pdf, 2종 ZPB430010, 3종 ZPB431010)
   L = [항목, 묶음키, 가입금액에 대한 비율, 조건] */
const TEN='10대 주요암 치료 시',SEVERE='뇌졸중 · 급성심근경색 치료 시',bundle=n=>/패키지/.test(n);
const PACK=[{nm:/암특정치료비(?:Ⅱ|II)패키지\(기가입/,L:[['ca_main','암주요',1,''],['ca_np','비급여암',1,''],['ca_main','암주요|10대',1,TEN],['ca_main','전이암주요',1,'전이암 치료 시'],['ca_main','유사암주요',.2,MILD]]},
 {nm:/암특정치료비(?:Ⅱ|II)패키지/,L:[['ca_main','암주요',1,''],['ca_np','비급여암',1,''],['ca_main','암주요|10대',.5,TEN],['ca_main','전이암주요',.5,'전이암 치료 시'],['ca_main','유사암주요',.2,MILD]]},
 {nm:/뇌혈관.*특정치료비(?:Ⅱ|II)패키지/,L:[['bh_main','주요치료',1,''],['bh_main','주요치료|뇌졸중',1,SEVERE]]}].map(x=>Object.assign({co:/^삼성화재/,sum:x.L.reduce((s,y)=>s+y[2],0)},x));
/* 묶음 특약을 나눈 줄. 구성을 모르거나 금액이 비율과 맞지 않으면 null, 담당자가 고친 특약은 나누지 않는다. 금액은 치료 한 가지를 받을 때의 금액 */
function unpack(r,c){ if(r.key||r.hand||r.pick||r.guess||!bundle(r.name))return null; const n=r.name.replace(/\s/g,''),a=+r.amt||0,p=PACK.find(x=>x.co.test(c.company)&&x.nm.test(n)); if(!p||!a)return null; const x=Math.round(a/p.sum); return x%100===0&&Math.abs(x*p.sum-a)<.5?p.L.map(([k,key,q,w])=>[k,key,cut1(x*q),w]):null }
/* ---------- 치료마다 따로 나오는 특약 (대표 12-31 07:58) ----------
   암 · 뇌심 주요치료비에는 두 가지가 있다: 한 해에 한 번만 나오는 특약과, 수술 · 항암방사선 · 항암약물처럼 치료마다 각각 연 1회 나오는 특약.
   이름에 적힌 「연간1회한」으로는 가릴 수 없어서 (현대해상은 두 가지가 모두 「연간1회한」이다) 약관이나 보험사 안내에서 확인한 특약만 적는다. 여기에 없는 특약은 한 해에 한 번으로 본다.
   표에는 한 해에 그 치료를 모두 받을 때의 금액(연 최대)을 넣고, 치료 한 가지의 금액은 따로 갖고 있다가 청구 안내와 설명에 적는다.
   삼성화재 특정치료비Ⅱ: 약관 61 · 67 · 73 · 77 · 80 · 83쪽 「각 치료행위별로 각각 연간 1회」 (하이클래스 암 특정치료비는 연 1회)
   현대해상 Hi2511 약관 628 · 941쪽 심뇌혈관질환주요치료비 · 796 · 805쪽 전이암주요치료비 · 842쪽 암주요치료비Ⅲ(주요치료) 「각각 연간 1회」 (암주요치료비Ⅱ 498쪽, 하이클래스 760쪽은 연 1회)
   라이나생명 (lina.co.kr 상품공시실 약관) 통합암직접치료 · 갑상선암기타피부암직접치료Ⅲ: 「암직접치료별로 각각, 치료종류별 매년 1회한」 · 순환계질환Ⅰ주요치료 (R02500): 수술 100%, 혈전용해 · 혈전제거 · 중환자실 50% · 특정심뇌혈관주요치료 (R01173 · R01296 · R01366 · R01435)와 하이클래스 (R01174 · R01297): 혈전용해와 혈전제거 각각 연 1회
   신한라이프 암주요치료비특약(치료별연간1회): 수술 · 항암약물 · 항암방사선에 더해, 한 해에 항암약물과 항암방사선을 모두 받으면 「항암복합치료」로 한 번 더 (shinhanlife.co.kr 상품공시실 2026.1 약관 3791 · 4114 · 4131쪽) · 한화손보 주요순환계질환Ⅰ특정치료비: 「세부보장별로 각각 연간 1회」 (3N5 2606 약관 857쪽), 합 3.5배 (insjournal.co.kr idxno=34215)
   한 해에 한 번이 맞다고 약관에서 확인한 특약: DB손보 암주요치료비Ⅱ(연간1회한)(10년지급대상) 2510 약관 79 · 80쪽 · KB손보 2대질병 주요치료비(진단후 10년, 연간1회한)Ⅲ 25.04 약관 143 · 145쪽 · 한화손보 하이클래스Ⅱ암특정치료비 (3N5 2606 약관 773 · 775쪽), 경증 · 중등증 · 중증순환계질환특정치료비 (364 · 369쪽) · 라이나생명 암직접치료특약 (R01623: 수술 · 항암약물 · 항암방사선 「중 어느 하나」, 매년 1회 최대 10년), 갑상선암기타피부암직접치료특약 (R01624), 비급여(전액본인부담포함)암직접치료 (R02498), 순환계질환Ⅱ주요치료 (R02503)
   아직 약관을 못 본 특약: 미래에셋생명 암주요치료비특약, 한화손보 암특정치료비(상급종합병원Ⅱ)(연간1회한)
   w = 따로 나오는 치료, q = 치료마다의 비율 (없으면 모두 1) */
const TREAT='치료마다 각각 연 1회',CA3=['수술','항암방사선','항암약물'],BH3=['수술','혈전용해','혈전제거'],ICU='중환자실 입원',MAIN=new Set(['ca_main','ca_np','bh_main']);
const EACH=[{co:/^삼성화재/,nm:/암.*특정치료비(?:Ⅱ|II)/,no:/하이클래스|진단후10년/,w:CA3},{co:/^삼성화재/,nm:/(?:뇌혈관|허혈성?심장|뇌졸중).*특정치료비(?:Ⅱ|II)/,w:BH3},
 {co:/^현대해상/,nm:/심뇌혈관질환주요치료비.*수술및혈전용해치료/,w:['수술','혈전용해']},{co:/^현대해상/,nm:/전이암주요치료비|암주요치료비Ⅲ.*\(주요치료\)/,w:CA3},
 {co:/^라이나/,nm:/통합암직접치료|피부암직접치료특약(?:Ⅲ|III)/,no:/비급여|전액본인/,w:CA3},{co:/^라이나/,nm:/순환계질환Ⅰ주요치료특약/,w:[...BH3,ICU],q:[1,.5,.5,.5]},{co:/^라이나/,nm:/특정심뇌혈관주요치료/,w:['혈전용해','혈전제거']},
 {co:/^신한라이프/,nm:/암주요치료비특약.*치료별연간1회/,w:CA3,both:1},{co:/^한화손보/,nm:/주요순환계질환Ⅰ특정치료비/,w:[...BH3,ICU],q:[1,1,1,.5]}];
/* 이름이 스스로 「치료별 연 1회」 「각 연간1회한」이라고 적은 암 특약 (한화손보 3N5 2606 약관 758 · 773 · 857쪽: 「각연간1회한」은 세부보장별로 각각, 「연간1회한」은 한 해 한 번), 치료 한 가지만 맡는 특약 (교보생명 순환계질환주요치료특약: 수술과 혈전용해치료를 따로 가입) */
const SELF=/(?:치료(?:행위|종류)?별(?:로)?(?:각각?)?|각각?)연간?1회/,ONE=/\((수술|혈전용해|혈전제거|항암방사선|항암약물)(?:치료|수술|술)?\)/;
/* 비급여 암 치료 특약 가운데 치료 한 가지만 맡는 것 (한화손보 하이클래스Ⅲ 항암방사선치료비 · 항암약물치료비, 라이나생명 비급여 항암약물치료특약) */
const solo=(z,a)=>{const L=[['수술',/암수술|수술비/],['항암방사선',/항암방사선/],['항암약물',/항암약물/]].filter(x=>x[1].test(z));return L.length===1?[{one:a,part:L[0][0]}]:[]};
/* 담당자가 「치료마다 각각 연 1회」라고 고르거나(r.pick) 적은(r.each) 특약에서 따로 나오는 치료. 뇌심은 그 보험사의 특약을 따른다 */
const ways=(it,c)=>{const e=it==='bh_main'&&EACH.find(x=>x.w.includes('혈전용해')&&x.co.test(c.company)),w=e?e.w:it==='bh_main'?BH3:CA3;return {w,q:e&&e.q||w.map(()=>1)}},times=(it,co)=>sum(ways(it,{company:co||''}).q);
/* 한 줄에 치료마다의 몫을 붙인다: one 치료 한 가지의 금액, w 따로 나오는 치료, q 비율 · part 이 특약이 맡은 치료 한 가지 */
function apiece(L,r,c){ if(!L.some(x=>MAIN.has(x[0])))return L; if(r.each||r.pick&&r.pick.cond===TREAT)return L.map(x=>{const [it,k,a,w]=x;if(!MAIN.has(it)||!a)return x;const v=ways(it,c);return [it,k,cut1(a*sum(v.q)),w,{one:a,...v}]});
  if(r.key||r.rate||r.pick&&!r.pick.cond||bundle(r.name)&&(r.hand||r.pick))return L;      // 담당자가 받는 금액을 적었거나 「조건 없음」을 고른 특약은 그대로 둔다
  const z=r.name.replace(/\s/g,''),e=EACH.find(x=>x.co.test(c.company)&&x.nm.test(z)&&!(x.no&&x.no.test(z))),p=!e&&/주요치료|특정치료비/.test(z)&&ONE.exec(z);
  return L.map(x=>{ const [it,k,a,w]=x; if(!MAIN.has(it)||!a||w==='치료 1회당')return x; if(p)return [it,k+'|'+p[1],a,w,{one:a,part:p[1]}]; const t=e?e.w:SELF.test(z)&&it!=='bh_main'?CA3:null; if(!t)return x; const q=e&&e.q||t.map(()=>1); return [it,k,cut1(a*(sum(q)+(e&&e.both||0))),w,Object.assign({one:a,w:t,q},e&&e.both?{both:1}:{})] }) }
/* 한 계약에서 치료 하나씩 맡은 특약은 한 해에 모두 받을 수 있어 더하고, 같은 치료끼리는 가장 큰 금액만 넣는다. one = 치료 한 가지만 받을 때, S = 그해에 받은 치료들 (없으면 모두 받을 때) */
const yearOf=(V,one,S)=>{const P={},W=[],q=v=>v.ev.w.reduce((n,t,i)=>n+(S.includes(t)?v.ev.q[i]:0),v.ev.both&&S.includes('항암방사선')&&S.includes('항암약물')?1:0);for(const v of V){const p=v.ev&&v.ev.part;if(!p)W.push(S&&v.ev?cut1(v.ev.one*q(v)):v.a);else if(!S||S.includes(p))P[p]=Math.max(P[p]||0,v.a)}const L=Object.values(P);return Math.max(0,...W,one?Math.max(0,...L):sum(L))};
/* 여러 특약의 한 해 금액을 더한다: 치료 하나씩 맡은 특약은 계약마다 yearOf 로, 나머지는 묶음키마다 더한다. V = [{ci 계약, key 묶음키, a 금액, ev}] */
const addUp=(V,one,S)=>{const g=new Map();for(const v of V){const k=v.ev&&v.ev.part?v.ci:v.ci+'\u0001'+v.key;g.has(k)?g.get(k).push(v):g.set(k,[v])}return sum([...g.values()].map(L=>yearOf(L,one,S)))};
/* ---------- 약관을 읽고 지급 금액을 확인한 특약 (2026-12-31) ----------
   서류의 이름과 분류만으로는 언제 얼마가 나오는지 알 수 없는 특약을, 그 상품 약관의 보험금 지급기준표대로 나눈다. 서류에 없는 금액은 지급기준표의 비율로 구한다.
   co 보험사, pn 상품 이름, nm 특약 이름 (빈칸을 뺀 것), std 서류의 분류, f(a 금액, n 이름, r 특약, c 계약) -> [[항목, 묶음키, 금액, 조건, , 금액을 구한 방법]]. 금액이 지급기준표와 맞지 않으면 null 을 돌려 보통 규칙을 따른다.
   라이나생명 (lina.co.kr 상품공시실) OK암보험 2019.6 약관 10 · 23쪽: 가입 전에 앓은 암과 다른 두 번째 암만 보장 · 라이나100세암보험 2019.4 23쪽: 가입금액의 200%, 유방암 · 전립선암 40%, 유사암은 종류마다 20%
     브레인케어 장기요양 N등급 특약 (R02736~R02741 · R02748~R02753) 3조: 「장기요양 N등급으로 판정받은 경우」 = 판정받은 등급의 특약 하나에서만 나온다 · 전에없던 치매 집에서 집중케어특약 (R00357) 12 · 19쪽: 치매로 재가급여를 이용하면 가입금액의 3%, 중증치매면 6%를 더해 9%, 저마다 달마다 한 번. 서류에는 둘을 더한 금액이 적힌다 · 성인주요질환수술특약Ⅱ (R01167): 병을 정해 두고 수술 1회마다 심장 · 뇌혈관 15%, 갑상선 · 신부전 · 담석 10%, 당뇨 · 관절 등 5% → N대 수술비
   신한라이프 (shinhanlife.co.kr 상품공시실) 생활비주는암보험 2016.3 약관 123쪽 고액.특정암진단특약: 유방암 · 전립선암과 유사암을 뺀 암에 나오고 고액암이면 두 배 · 97쪽 플러스암진단특약: 가입금액 1,000만원에 유방암 800, 전립선암 400, 유사암 종류마다 200
   교보생명 (kyobo.com 상품공시실) 암진단특약(갱신형)Ⅶ 2016.12 약관 445쪽: 40%는 모든 암, 60%는 유방암(여성) · 전립선암을 뺀 암, 기타피부암 · 제자리암 10%, 갑상선암 · 경계성종양 20%
     생활보장특약[암플랜] 2017.11 123쪽: 1,000 모든 암 + 500과 매월 50씩 36번은 유방암(여성) · 전립선암을 뺀 암, 유사암 500 · 다이렉트플러스건강보험 58쪽 주계약: 1,500 + 매월 50씩 36번 · 2대질병수술특약 2형: 뇌졸중 · 급성심근경색으로 수술할 때마다
     특정뇌심질환진단보장특약 2024.5: 협심증 100%, 부정맥 · 특정심근병증 50%, 일과성뇌허혈 20% · 다빈치로봇3대수술특약(갱신형) 2023.4 가입 판 약관 1104 · 1120쪽: 근치적 방광절제 · 신부분절제 · 근치적 전립선절제를 다빈치 로봇으로 받을 때 수술마다 연 1회 (병을 가리지 않지만 암을 떼어 내는 수술이라 암 수술비에 조건과 함께 적는다) · 여성보장특약 2014.1 154쪽: 특정암 = 여성생식기암, 기타수술 = 유방암으로 유방 절제 · 보전 수술 · NEW종신보험 2015.7: 주계약 입원급여금은 제2보험기간부터
     소액암진단특약(갱신형)2형 2019.10: 갑상선암 · 초기 유방암 · 전립선암 40%, 기타피부암 · 제자리암 · 대장점막내암 10%
   AIA생명 (mypage.aia.co.kr 상품공시실, 옛 AIG생명) 다보장의료보험의 암진단특약Ⅱ 2005.6 판 14조: 소액암으로 적힌 금액은 경계성종양 금액이고, 기타피부암 · 상피내암은 그 절반. 갑상선암은 일반암으로 지급 (별표 3)
     건강+ 암보험(갱신형) 2형 2024.10 약관 219 · 244쪽: 신일반암직접치료는 유방암 · 전립선암과 유사암을 치료할 때 나오지 않고, 그때는 특정소액암직접치료(신일반암 제외한 암직접치료, 20%)가 나온다. 수술 · 항암약물 · 항암방사선 중 하나를 받은 해마다 한 번, 최대 5년 */
const RATE='약관의 지급 비율로 계산',same=(r,c)=>c.riders.filter(x=>x.name===r.name&&x.std===r.std).map(x=>+x.amt||0).filter(x=>x>0);
const TERMS=[
 {co:/^라이나/,pn:/치료하였어도OK암보험/,std:/^암진단/,f:(a,n)=>[['ca','두번째암|'+n,a,SECOND]]},
 {co:/^라이나/,pn:/라이나100세암보험/,std:/^암진단/,f:(a,n)=>[['ca',n,a,''],['ca','일부암|'+n,a*.2,BREAST],['minor','약관|'+n,a*.1,'']]},
 {co:/^라이나/,nm:/브레인케어장기요양[1-5]등급보장/,f:a=>[['dementia','등급별',a,'']]},{co:/^라이나/,nm:/브레인케어장기요양[1-5]등급생활자금/,f:a=>[['dementia','생활자금|등급별',a,FUND]]},
 {co:/^라이나/,nm:/성인주요질환수술특약/,f:(a,n)=>[['op_n','N대|'+n,a,'']]},
 {co:/^신한/,nm:/^고액\.?특정암진단특약/,std:/^암진단/,f:(a,n)=>[['ca',n,a,'']]},
 {co:/^신한/,nm:/^플러스암진단특약/,std:/^소액암진단/,f:(a,n)=>[['minor',n,a,''],['ca','일부암|유방|'+n,a*4,BREAST1],['ca','일부암|전립선|'+n,a*2,PROST1]]},
 {co:/^교보/,nm:/^교보암진단특약\(갱신형\)(?:Ⅶ|VII)/,std:/^암진단/,f:(a,n,r,c)=>{const L=same(r,c),T=sum(L),lo=Math.min(...L);return L.length!==2||Math.abs(lo-T*.4)>.6?null:a>lo?[['ca','암Ⅱ|'+n,a,'']]:[['ca','암Ⅰ|'+n,a,''],['ca','일부암|'+n,a,BREAST],['minor','약관|'+n,T*.1,''],['minor','약관|갑상선|'+n,T*.2,THYB]]}},
 {co:/^교보/,nm:/^생활보장특약\[암플랜\]/,std:/^암진단/,f:(a,n,r,c)=>{const L=same(r,c),I=Math.max(...L),m=I/20,near=x=>Math.abs(a-x)<=1.5;return L.length<2?null:a===I?[['ca','암Ⅰ|'+n,a,''],['ca','일부암|'+n,a,BREAST],['minor','약관|'+n,I/2,'']]:near(I/2)?[['ca','암Ⅱ|'+n,I/2,'']]:near(m)?[['ca','생활비|'+n,m*36,`매월 ${fm(m)}만원씩 3년 지급`,,`매월 ${fm(m)}만원씩 36번`]]:null}},
 {co:/^교보/,pn:/교보다이렉트플러스건강보험/,nm:/^주계약$/,std:/^(뇌출혈|급성심근경색)진단/,f:(a,n,r,c)=>{const B=Math.max(...same(r,c)),w=r.std.replace('진단',''),k=w==='뇌출혈'?'brain':'heart';return a===B?[[k,'좁음|'+w+'|'+n,a,w]]:Math.abs(a-B/30)<=1.5?[[k,'생활비|'+n,B/30,MONTH3,,w+' 진단 뒤 매월']]:null}},
 {co:/^교보/,nm:/^교보2대질병수술특약\(갱신형\)2형/,std:/^(뇌혈관질환|허혈성심장질환)수술/,f:(a,n,r)=>[['bh_op','수술|'+r.std[0]+'|'+n,a,'뇌졸중 · 급성심근경색 수술 시']]},
 {co:/^교보/,nm:/^특정뇌심질환진단보장특약/,std:/^특정질병진단/,f:(a,n)=>[['arr',n,a/2,''],['heart','좁음|협심증|'+n,a,'협심증']]},
 {co:/^교보/,pn:/교보여성CI보험/,nm:/^여성보장특약$/,std:/^특정암진단/,f:(a,n)=>[['ca','여성생식기암|'+n,a,'여성생식기암 진단 시']]},{co:/^교보/,pn:/교보여성CI보험/,nm:/^여성보장특약$/,std:/^기타수술/,f:(a,n)=>[['ca_op','유방암|'+n,a,'유방암 수술 시']]},
 {co:/^교보/,pn:/교보NEW종신보험/,nm:/^주계약$/,std:/^(질병|상해)입원일당/,f:(a,n,r)=>[['hosp',r.std.slice(0,2)+'|'+n,a,LATER]]},
 {co:/^라이나/,nm:/치매집에서집중케어특약/,std:/^간병$/,f:(a,n)=>a>300?null:[['dementia','재가|치매|'+n,a/3,HOME,,'치매로 재가급여를 이용한 달마다'],['dementia','재가|중증치매|'+n,a,HOME,,'중증치매로 재가급여를 이용한 달마다']]},
 {co:/^교보/,nm:/^다빈치로봇3대수술특약/,f:(a,n)=>[['ca_op','로봇3대|'+n,a,ROB3]]},
 {co:/^교보/,nm:/^소액암진단특약\(갱신형\)2형/,std:/^소액암진단/,f:(a,n,r,c)=>{const L=same(r,c),hi=Math.max(...L);return L.length!==2||Math.abs(hi-4*Math.min(...L))>1?null:a===hi?[['minor',n,a,'']]:[['minor','약관|피부|'+n,a,SKIN]]}},
 {co:/^AIA생명/,nm:/^특정소액암직접치료/,f:(a,n)=>[['ca_main','유사암직접',a,MILD],['ca_main','일부암직접|'+n,a,BREAST2]]},
 {co:/^AI[AG]생명/,pn:/다보장의료보험/,std:/^소액암진단/,f:(a,n,r,c)=>c.riders.some(x=>isCa(x.std)&&Math.abs((+x.amt||0)-5*a)<.5)?[['minor',n,a/2,''],['minor','경계성|'+n,a,BORDER]]:null}];
function terms(r,c){ const n=r.name,z=n.replace(/\s/g,''),p=String(c.product||'').replace(/\s/g,''),a=+r.amt||0; if(r.key||!a)return null;
  for(const t of TERMS){ if(!t.co.test(c.company)||t.pn&&!t.pn.test(p)||t.nm&&!t.nm.test(z)||t.std&&!t.std.test(r.std))continue; const L=t.f(a,n,r,c); if(L)return L.map(x=>{const v=cut1(x[2]);return [x[0],x[1],v,x[3],undefined,x[5]||(Math.abs(v-a)>.05?RATE:'')]}) }
  return null }
/* 매월 나누어 받는 치매 · 장기요양 특약. 서류에는 두 가지로 적힌다: 한 달에 받는 금액(300만원 이하)은 「생활자금 (매월)」로 따로 적고, 나누어 받는 금액을 모두 더한 것은 최고액에 넣되 나누어 받는다고 알린다 (묶음키 「나누어」).
   흥국생명 가족사랑치매간병보험 중증치매: 매월 100만원씩, 서류에는 모두 더한 12,000만원 (서울신문 2018-08-02) */
const monthly=n=>/생활자금|생활비|연금/.test(n),SPLIT=[{co:/^흥국생명/,pn:/가족사랑치매간병/,nm:/중증치매/}];
/* 한 번이나 하루에 받는 금액으로 보기에는 너무 큰 금액 (만원). 가입금액이 적힌 것일 수 있어, 표에 넣지 않고 담당자에게 받는 금액을 묻는다 */
const BIG={op:1000,hosp:100,up1:200,up2:200,gen1:200,gen2:200,carer:100,ward:100,bh_out:300,ca_out:1500},big=(ks,a)=>ks.some(k=>BIG[k]&&+a>=BIG[k]);
/* 새 상품은 표에서 칸을 따로 쓰려고 company 에 상품 이름을 두므로, 보험사마다 다른 규칙은 insurer 로 맞춘다 */
function rules(r,c){ if(c.insurer&&c.insurer!==c.company)c=Object.assign({},c,{company:c.insurer}); return apiece(lines(r,c),r,c) }
function lines(r,c){ if(r.pick)return picked(r,c); const U=unpack(r,c)||terms(r,c); if(U)return U; const L=place(r,c); if(!r.key&&!r.hand&&!r.guess&&bundle(r.name)&&L.some(x=>has(NAME,x[0])))return [['hold','여러 보장을 더한 특약',+r.amt||0,'']];      // 구성을 모르는 묶음 특약은 금액을 짐작하지 않고 담당자에게 묻는다
  if(!r.key&&!r.hand&&!r.guess&&L.some(x=>BIG[x[0]]&&x[2]>=BIG[x[0]]))return [['hold','받는 금액을 확인할 특약',+r.amt||0,'']]; return !r.key&&L.length&&L.some(x=>DUPOK.has(x[0])&&!ALT.has(x[3]))&&dup(r,c)?L.map(x=>DUPOK.has(x[0])?[x[0],'다른 금액|'+x[1],x[2],DUP]:x):L }
function place(r,c){
  const n=r.name,s=r.std,a=+r.amt||0,t=(re,x)=>re.test(x===undefined?n:x),i=(...w)=>w.every(x=>n.includes(x)),per=i('치료당'),ns=n+s,z=n.replace(/\s/g,'');
  if(r.key)return [[r.key,r.key==='silson'?'실손'+generation(c.start):r.own||'적은 특약',a,'']];      // 담당자가 항목을 골라 적은 특약 (새 상품 · 더한 특약)
  if(isSum(r,c))return [['sum','세부 금액을 더한 줄',a,'']];
  if(/보험료납입(지원|면제)/.test(bare(n)))return [];      // 진단받으면 보험료를 대신 내 주는 특약: 진단비가 아니다
  const how=()=>i('표적')?'target':t(/방사선|양성자|세기조절/)?'radio':i('약물')?'chemo':'';
  /* 유사암(갑상선암 · 기타피부암)에만 지급되는 짝 특약: 같은 항목에 조건으로 적는다 */
  if(t(MINOR)||cutPair(r,c)){ const w=how(); if(i('치료비지원'))return [['minor','유사암 치료비지원',a,'']]; if(!per&&t(/하이클래스|비급여|전액본인/))return [['ca_np','유사암|'+n,a,MILD,...solo(z,a)]];
    if(per)return [['ca_out','치료당|유사암|'+n,a,MILD],i('주요치료')?['ca_main','유사암주요',a,MILD]:[w||'chemo','유사암|'+n,a,MILD]]; if(i('주요치료')||i('치료급여금')||i('특정치료비'))return [['ca_main','유사암주요',a,MILD]]; if(w)return [[w,'유사암|'+n,a,MILD]];
    if(i('수술'))return [['ca_op','유사암수술',a,'유사암 수술 시']]; if(i('통원'))return [['ca_out','유사암|'+n,a,MILD]];
    return t(/진단(?!후)/,ns)?[['minor',n,a,'']]:[['hold','유사암 특약 (지급 조건 확인)',a,'']] }
  if(has(CIMAP,s)&&a){ const x=ciAmt(c); if(a===x){const [k,w]=CIMAP[s];return [[k,'CI보험 주계약',a,k!=='skip'?w:'']]}
    if(x&&a>x&&s==='급성심근경색진단'&&z===s&&!CI.test(c.product))return [['heart','CI보험 주계약',x,CIMAP[s][1]],['heart','좁음|급성심근경색|'+n,a-x,'급성심근경색']] }      // 주계약 금액과 따로 든 금액이 한 줄에 더해져 있는 경우
  /* 암 */
  if(i('생활비주는암보험'))return [['ca','생활비',a,`매월 ${fm(a/60)}만원씩 5년 지급`]];
  if(isCa(s)&&t(/고액|특정암/)&&!i('제외'))return [['ca','좁음|고액암|'+n,a,'고액암']];
  if(i('생활','암')&&!t(/간병|장기요양|교통/))return i('전이암')?[['meta_live',n,a,'']]:[['hold','암 생활비 (지급 조건 확인)',a,'']];
  if(t(/재진단|재발|두번째|2차암/)&&i('암'))return [['skip','재진단암 진단비 (표에서 뺀 항목)',a,'']];
  if(i('통합전이암')&&!i('치료'))return [['meta',n,a,'']];
  if(i('통합암(전이포함)진단'))return [['ca','통합암 부위별',a,''],['meta','통합암 부위별',a,'']];
  if(t(/유방암[A-D]타입진단비/))return [['ca','유방암 유형별',a,'유방암 진단 시']];
  if(isCa(s)){ const q=[...n.matchAll(RATIO)].map(m=>+m[1]); return [['ca',ns,a,'']].concat(q.length?[['minor','비율|'+n,a*Math.max(...q)/100,'']]:[]) }
  if(s==='특정암진단'&&smallCa(r,c))return [['minor','소액|'+n,a,'']];
  /* 암진단비보다 적은 금액이 같은 특약에 「특정암」으로 적힌 것: 그 암에는 암진단비 대신 이 금액만 나온다 (신한케어받는암보험: 유방암 · 전립선암은 30%, store.shinhan-on.co.kr/promotion/13/a) */
  if(s==='특정암진단'&&c.riders.some(x=>x.name===n&&isCa(x.std)&&(+x.amt||0)>a))return [['ca','일부암|'+n,a,/^신한/.test(c.company)&&/케어받는암보험/.test(z)?BREAST:LESS]];
  /* 유방암 · 전립선암만 맡는 특약: 신한라이프 (암진단특약D · 남녀특정암)와 AIA생명 (유/전특정암)은 일반암 진단비에서 유방암 · 전립선암을 빼고 이 특약으로만 지급한다 (sindok.ai/product/277, direct.aia.co.kr 건강+암진단특약). 일반암 진단비에 더하지 않고 따로 적는다.
     다른 보험사의 남녀특정암 특약은 일반암 진단비와 함께 나오는지 확인하지 못해, 더하지 않고 금액만 따로 적는다 */
  if(s==='특정암진단'&&/유[/／]전특정암|남녀특정암/.test(z))return [['ca','남녀특정암|'+n,a,/^(?:신한|AIA)/.test(c.company)?BREAST:PRIVATE]];
  if(s.startsWith('소액암진단'))return [['minor',i('갑상선')&&!i('피부암')?'통합갑상선':TYPE1.filter(x=>i(x)).length===1?'유사암 종류별':n,a,i('갑상선')&&!i('피부암')?'갑상선암':'']];      // 제자리암 · 경계성종양처럼 종류마다 나뉜 특약은 한 가지 금액만
  if(i('비급여','표적항암')&&!i('방사선'))return [['target','비급여표적',a,'비급여 치료 시'],['ca_np','비급여표적',a,'비급여 표적항암 치료 시']];
  if(i('암치료비지원'))return [['ca','암치료비지원',a,'']];      // 이름은 치료비지만 암으로 진단받으면 한 번 나온다 (DB손보 약관 2510 91쪽: 「암(유사암제외)으로 진단확정된 경우 최초 1회에 한하여」)
  if(i('하이클래스')&&t(/심|뇌|순환계/))return i('암')?[['hold','하이클래스 특약 (암인지 심뇌혈관인지 확인)',a,'']]:[['bh_main','하이클래스',a,/^라이나/.test(c.company)?'상급종합병원 치료 시':'하이클래스 치료 시']];      // 라이나생명: 기본 특정심뇌혈관 주요치료에 더해지는 특약. 상급종합병원이나 권역심뇌혈관질환센터에서 치료받을 때 나온다 (약관 R01174 · R01297)
  if(t(/하이클래스.*암|암.*하이클래스|비급여.*암|암.*비급여|전액본인부담.*암/))return [['ca_np',n,a,'',...solo(z,a)]];
  if(i('통합치료','암')&&!t(/심장|심뇌|뇌심|순환계/))return [['hold','암 통합치료비 (지급 조건 확인)',a,'']];
  if(i('선별급여','암'))return [['ca_sel',n,a,'']];
  /* 라이나생명 통합암 직접치료: 암 종류(8가지)마다 특약이 하나씩이고, 암 수술 · 항암방사선 · 항암약물 치료마다 각각 연 1회 지급. 한 가지 암의 금액만 넣는다 */
  if(i('통합암직접치료'))return i('상급종합')?[['ca_main','통합암직접|상급',a,'상급종합병원 치료 시']]:[['ca_main','통합암직접',a,'']];
  if(i('피부암직접치료'))return [['ca_main','유사암직접',a,MILD]];
  /* 수술 · 항암약물 · 항암방사선 가운데 하나를 받으면 나오는 특약. 조회 자료에 암수술과 항암치료 두 줄로 적혀 있어도 보험금은 하나다 (AIA생명 상품요약서 2024.12 일반암직접치료: 「중 하나의 치료를 받았을 경우 최초 진단확정일로부터 최대 5년간, 매년 1회」) */
  if(i('암직접치료')&&!t(/입원|통원/))return i('소액암')?[['ca_main','유사암직접',a,MILD]]:[i('상급종합')?['ca_main','통합암직접|상급',a,'상급종합병원 치료 시']:['ca_main','통합암직접',a,'']];
  if(per&&t(/암.*주요치료/)&&!t(/심|순환계/))return [['ca_out','치료당|'+n,a,''],['ca_main','치료당',a,'치료 1회당']];
  if(t(/암.*주요치료|암\s*(?:\([^)]*제외\))?\s*특정치료비/)&&!t(/심|순환계/))return [['ca_main',i('전이암')?'전이암주요':t(/10대\s*주요암/)?'암주요|10대':i('호르몬')?'암주요|호르몬':i('상급종합')?'암주요|상급':'암주요',a,i('전이암')?'전이암 치료 시':t(/10대\s*주요암/)?TEN:i('호르몬')?'호르몬 치료 시':i('상급종합')?'상급종합병원 치료 시':'']];
  if(t(/호르몬[^()]*(치료|약물|요법)/)&&!i('진단')&&(per||i('암'))){const w=i('갑상선암')?'갑상선암 호르몬 치료 시':'호르몬 치료 시';return (per?[['ca_out','치료당|호르몬|'+n,a,w]]:[]).concat([['chemo','호르몬|'+n,a,w]])}
  if(per){ const kind=how()||'radio',o=[['ca_out','치료당|'+n,a,'']]; if(!t(/세기조절|양성자/))o.push([kind,'치료당',a,'치료 1회당']); return o }
  if(t(/방사선/)&&t(/세기조절|양성자/)){const w=i('양성자')?'양성자':'세기조절';return [['radio',w,a,w+' 방사선 치료 시']]}
  if(t(/표적항암[^()]{0,3}방사선/))return [['radio','표적방사선',a,'표적항암방사선 치료 시']];
  if(i('표적항암')){const m=ORGAN.exec(n);return [['target',n,a,m?m[1]+' 치료 시':'']]}
  if(i('중입자'))return [['carbon',n,a,'']];
  if(t(/부작용|구토|유전자|검사/)&&i('암'))return [['skip','보조 치료 · 검사',a,'']];
  if(t(/카티|CAR-?T/i)&&i('항암'))return [['chemo','카티',a,'카티(CAR-T) 치료 시']];
  if(i('방사성의약품'))return [['radio','방사성의약품|'+a,a,CUREMED]];
  if(t(/항암방사선[,.·ㆍ/ ]*약물/))return [['chemo',n,a,''],['radio',n,a,'']];
  if(t(/항암.*약물/))return [['chemo',n,a,'']];
  if(t(/항암.*방사선/))return [['radio',n,a,'']];
  if(s==='항암방사선약물치료비'&&!i('가발'))return [['chemo',n,a,''],['radio',n,a,'']];      // 이름만으로는 모르지만 서류가 항암방사선 · 약물 치료비로 나눈 특약
  if(i('로봇','암')){ const K='갑상선암 · 전립선암 로봇수술 시',out=/갑상선암(?:및|[·,/])전립선암제외/,all=/갑상선암(?:및|[·,/])전립선암포함/.test(z)||!/갑상선|전립선|특정암/.test(z)&&c.riders.some(x=>x!==r&&/로봇/.test(x.name)&&out.test(x.name.replace(/\s/g,''))); if(all)return [['ca_op','로봇|모든 암',a,'로봇수술 시'],['ca_op','로봇|'+K,a,K]];      // 「포함」형은 모든 암에 나와, 갑상선암 · 전립선암을 뺀 특약과 함께 받는다 (신한라이프 ONE 2025.9 약관 2514 · 2526쪽, 교보통합암보험 2026.10)
    const w=/갑상선암(및|[·,])전립선암(?!제외)/.test(z)?'갑상선암 · 전립선암 로봇수술 시':/\(특정암\)/.test(z)?'특정암 로봇수술 시':'로봇수술 시';return [['ca_op',w==='로봇수술 시'?'로봇':'로봇|'+w,a,w]]}
  if(t(/제자리암|경계성/))return ns.includes('수술')?[['ca_op','제자리암',a,'제자리암 · 경계성종양 수술 시']]:ns.includes('진단')?[['minor','유사암 종류별',a,'']]:[['skip','제자리암 · 경계성종양 특약',a,'']];
  {const w=/(유방암|자궁암|여성생식기암)(?:으로\s*인한)?[^()]*수술/.exec(n);if(w&&!t(/재건|수술후|림프|흉터|로봇/))return [['ca_op',w[1]+'|'+n,a,w[1]+' 수술 시']]}
  if(s==='암수술'||s==='특정암수술')return t(/유사암수술/)||s==='특정암수술'&&c.riders.some(x=>x.name===n&&x.std==='암수술'&&(+x.amt||0)*.2>=a)?[['ca_op','유사암수술',a,'유사암 수술 시']]:[['ca_op',/1회한|최초1회/.test(z)&&!z.includes('연간')?'암수술|첫 수술':'암수술',a,'']];      // 처음 수술할 때만 나오는 특약은 매번 나오는 특약에 더해진다
  if(s==='암통원')return [['ca_out',n,a,i('상급종합')&&c.riders.some(x=>x.std==='암통원'&&!x.name.replace(/\s/g,'').includes('상급종합'))?'상급종합병원 통원 시':'']];
  if(s==='고액암진단')return [['ca','좁음|고액암|'+n,a,'고액암']];
  if(s==='특정암진단')return i('갑상선')?[['minor','좁음|중증갑상선암|'+n,a,'중증갑상선암']]:i('삼중음성')?[['ca','삼중음성|'+n,a,'삼중음성 유방암 진단 시']]:[['ca','좁음|특정암|'+n,a,'특정암']];
  /* 뇌 · 심장 */
  {const w=twin(r,c);if(w)return w}
  if(/^현대해상/.test(c.company)&&/심혈관질환\(특정2대\)진단/.test(z))return [['arr',n,a,'']];      // 방실차단 · 기타 부정맥 (I44 · I45 · I49)
  if(I49.test(c.company)&&s==='허혈성심장질환진단'&&/심혈관질환(?:\([^)]*제외\))?진단/.test(z))return [['heart',n,a,''],['arr',n,a,NOARR.test(z)?FIB:'']];      // 심혈관질환진단비: 허혈성심장질환과 부정맥을 함께 맡는다 (한화손보 별표32 · 33)
  if(t(ARR)&&ns.includes('진단'))return [['arr',n,a,'']];
  if(t(ARR)&&t(/절제술|시술|고주파|냉각/))return [['bh_op','부정맥시술',a,'부정맥 시술 시']];
  if(t(/심(장|혈관)질환\(특정/)&&ns.includes('진단')&&s!=='허혈성심장질환진단'&&s!=='급성심근경색진단')return [['hold','심장질환(특정) 진단비 (대상 질병 확인)',a,'']];
  if(i('순환계','통합진단')&&(s==='뇌혈관질환진단'||s==='허혈성심장질환진단'))return [[s[0]==='뇌'?'brain':'heart','순환계통합|'+n,a,CIRC]];
  if(i('순환계','진단')&&!t(/치료|수술/))return [['hold','순환계질환 진단비 (대상 질병 확인)',a,'']];
  if(i('통합치료')&&t(/순환계|심뇌혈관|뇌심|뇌혈관|심장질환|2대질/))return [['circ_all','통합치료',a,'']];
  if(i('순환계','생활'))return [['hold','순환계 주요치료 생활비 (지급 조건 확인)',a,'']];
  if(t(/순환계.*주요치료/)&&t(/비급여|전액본인부담/))return [['bh_main','비급여',a,'비급여 치료 시']];
  if(i('순환계')&&t(/비급여|전액본인부담/))return [['hold','비급여 순환계질환 치료비 (대상 치료 확인)',a,'']];
  if(i('약제치료비')&&t(/심|뇌|순환계/))return [['drug',n,a,'']];
  if(t(/(심뇌혈관|심혈관|뇌혈관|2대|순환계).*주요치료/))return i('중환자실')?[['bh_main','중환자실',a,'중환자실 입원 시']]:i('중증치료')?[['bh_main','중증치료',a,'특정 중증치료 시']]:[['bh_main','주요치료',a,'']];
  /* 한화손보 순환계질환 특정치료비: 수술 · 혈전용해치료 · 혈전제거술마다 연 1회 (보험저널 idxno=34215). 경증 · 중등증 · 중증으로 나뉘면 가장 작은 금액을 기본으로, 더 큰 금액은 조건으로 적는다 */
  if(t(/순환계질환[ⅠⅡⅢ]?특정치료비/)){ const W=/(중등증|경증|중증)/,w=W.exec(n),G=c.riders.filter(x=>/순환계질환[ⅠⅡⅢ]?특정치료비/.test(x.name)&&W.test(x.name)); if(!w)return [['bh_main','주요치료',a,'']];
    return new Set(G.map(x=>W.exec(x.name)[1])).size===3&&a===Math.min(...G.map(x=>+x.amt||0))?[['bh_main','주요치료',a,'']]:[['bh_main','순환계특정|'+w[1],a,w[1]+' 순환계질환 치료 시']] }
  if(t(/(뇌혈관|허혈성?\s*심장|뇌졸중)[^()]*특정치료비/)&&!i('검사'))return i('뇌졸중')?[['bh_main','주요치료|뇌졸중',a,SEVERE]]:[['bh_main','주요치료',a,'']];      // 삼성화재: 수술 · 혈전용해 · 혈전제거마다 연 1회
  if(ns.includes('산정특례')&&t(/뇌혈관|심장|순환계/,ns))return [['bh_main','산정특례',a,'산정특례 등록 시']];
  /* 혈전용해치료(약)와 혈전제거술(시술)은 서로 다른 특약이라 각각 나온다 (현대해상 Hi2511 약관 517 · 598쪽). 뇌졸중용 · 심장용처럼 병만 다른 특약끼리는 더하지 않는다 */
  if(t(/혈전(용해|제거)/)){const p=t(/혈전제거/)?'혈전제거':'혈전용해';return [['bh_main','혈전|'+p,a,CLOT,{one:a,part:p}]]}
  if(t(/(뇌혈관|심장|순환계).*통원/))return i('치매')?[['bh_out','치매통원|'+n,a,'치매 · 뇌혈관질환 통원 시']]:[['bh_out','통원',a,'']];
  if(i('순환계'))return i('수술')?[['bh_op','순환계수술',a,'']]:[['hold','순환계질환 특약 (지급 조건 확인)',a,'']];
  if(s==='뇌혈관질환진단')return [['brain',n,a,'']];
  if(s==='뇌출혈진단'&&c.riders.some(x=>x!==r&&x.name===n&&x.std==='뇌졸중진단'&&(+x.amt||0)===a))return [['sum','같은 특약을 두 번 적은 줄',a,'']];      // 교보생명 뇌출혈및뇌경색증진단특약
  if(s==='뇌졸중진단'||s==='뇌출혈진단')return [['brain','좁음|'+s.slice(0,3)+'|'+n,a,s.slice(0,3)]];
  if(i('뇌경색')&&ns.includes('진단')){const k=i('중증')?'중증뇌경색':'뇌경색';return [['brain','좁음|'+k+'|'+n,a,k]]}
  if(s==='허혈성심장질환진단')return [['heart',n,a,'']];
  if(s==='급성심근경색진단')return [['heart','좁음|급성심근경색|'+n,a,'급성심근경색']];
  if(i('관상동맥우회'))return [['bh_op','우회',a,'관상동맥우회술 시']];
  if(i('관상동맥성형'))return [['bh_op','성형',a,'관상동맥성형술 시']];
  if(i('뇌동맥류','수술'))return [['bh_op','뇌동맥류',a,'뇌동맥류 수술 시']];
  if(i('5대기관')&&t(/뇌질환|심장질환/))return [['bh_op',n,a,'5대기관 수술 시']];
  if(i('심혈관수술'))return [['bh_op',n,a,'중대한 심혈관 수술 시']];
  if(t(/뇌혈관질환.{0,3}심장(?:관련)?질(?:병|환).*수술/)&&s!=='뇌혈관질환수술'&&s!=='허혈성심장질환수술')return [['bh_op','수술|뇌|'+n,a,''],['bh_op','수술|허|'+n,a,'']];      // 뇌혈관질환 · 심장질환 어느 수술이든 같은 금액을 주는 특약
  if(s==='뇌혈관질환수술'||s==='허혈성심장질환수술')return [['bh_op','수술|'+s[0]+'|'+n,a,'']];
  /* 공통 */
  const m=/(상급)?종합병원.*?(\d)\s*(?:[-~∼,·]\s*(\d))?\s*인실/.exec(n);
  if(m){const lo=+m[2],hi=+(m[3]||lo),up=i('상급종합'),w=i('질병')?'질병':'상해',o=[];if(lo<=1&&hi>=1)o.push([up?'up1':'gen1',w,a,'']);if(hi>=2)o.push([up?'up2':'gen2',w,a,'']);return o}
  const sick=s[0]==='질'?'질병':s[0]==='상'?'상해':/질병/.test(n)?'질병':'상해';
  if(t(/질병수술\(\d+대\s*특정수술\s*제외\)/))return [['op','질병|'+n,a,'']];
  if(t(/\d+대(?:특정|주요|중증|생활)*질병(\(|수술)/)&&s!=='암수술')return [['op_n','N대|'+z.replace(/\(비?갱신형?\)|비?갱신형?/g,''),a,'']];
  /* AIA생명(옛 AIG생명) 다보장의료보험: 약관에 병을 정해 두고 수술 1회마다 주는 특약이라 N대 수술비와 같다. 주요질병 = 고혈압 · 당뇨 · 위십이지장궤양 · 심장 · 뇌혈관 · 간 · 만성호흡기 · 갑상선, 생활질환 = 관절염 · 비뇨기 · 백내장 · 중이염 · 충수염 등 (약관 2003.11 · 2005.6 판, 별표 1 · 5) */
  if(multi(c)&&t(/^(주요질병|생활질환)수술$/))return [['op_n','N대|'+n,a,'']];
  if(s==='질병종수술'||s==='상해종수술'||(s==='기타수술'&&t(/(질병|상해)수술[^()]*\(1-\d종\)/)))return [['op_grade',sick+'|'+n.replace(/\d종/g,'종'),a,'']];
  if(i('종합병원','수술')&&!t(/관절|척추|암|뇌|심장/))return [['op',(s.includes('상해')?'상해':'질병')+'|'+n,a,(i('상급')?'상급종합병원':'종합병원')+' 수술 시']];
  if(s==='질병수술'||s==='질병수술(유병자)')return [['op','질병|'+n,a,'']];
  if(s==='상해수술'||s==='상해수술(유병자)')return [['op','상해|'+n,a,'']];
  if(s==='질병입원일당'||s==='상해입원일당')return [['hosp',sick+'|'+n,a,'']];
  if(t(/종합병원.*(질병|상해)입원일당/,s)&&!i('인실'))return [['hosp','병원|'+n,a,(s.includes('상해')?'상해 · ':'질병 · ')+(s.includes('상급')?'상급종합병원':'종합병원')+' 입원 시']];
  if(t(CARE)&&!t(/간호.{0,2}간병[^,()]*제외/)){ if(z.includes('181일이상'))return [['ward','간호간병|181일',a,LONG]];
    if(z.includes('종합병원이상'))return [['ward','간호간병|종합',a,'종합병원 이상 입원 시']]; if(i('상급종합'))return [['ward','간호간병|상급',a,'상급종합병원 입원 시']];
    return z.includes('30일한도')&&c.riders.some(x=>x!==r&&x.std===s&&CARE.test(x.name)&&!/30일\s*한도|종합병원|181일/.test(x.name))?[['ward','간호간병|30일',a,'처음 30일 입원 시']]:[['ward','간호간병',a,'']] }
  if(i('간병인','치매'))return [['carer','간병인|치매',a,'치매로 입원 시']];
  if(i('간병인')&&/요양병원(?!제외)/.test(z))return [['carer','간병인|요양병원',a,NURSING]];
  if(i('간병인')&&z.includes('181일이상'))return [['carer','간병인|181일',a,LONG]];
  if(i('간병인'))return i('상급종합')?[['carer','간병인|상급',a,'상급종합병원 입원 시']]:[['carer','간병인',a,'']];
  if(s==='간병')return [['hold','간병 진단 (장기간병상태 조건 확인)',a,'']];
  if(i('재가급여'))return [['dementia','재가|'+n,a,HOME]];
  if(t(/요양.*시설\s*입소|시설\s*입소.*요양/))return [['dementia','시설|'+n,a,'시설 입소 시']];
  if(i('복지용구'))return [['dementia','복지용구|'+n,a,'복지용구 이용 시']];
  if(i('인지지원등급'))return i('생활자금')?[['dementia','인지지원|생활자금',a,'인지지원등급 생활자금']]:[['dementia','인지지원',a,'인지지원등급 판정 시']];
  if(i('치매','신약'))return [['dementia','치매신약|'+n,a,NEWDRUG]];
  if(i('치매','약물'))return [['dementia','치매약물|'+n,a,'치매 약물 치료 시']];
  if(s.startsWith('장기간병요양진단')||t(/장기요양.*등급/))return monthly(n)?a>300?[['dementia','나누어|'+n,a,'']]:[['dementia','생활자금|'+n,a,FUND]]:[['dementia',n,a,'']];
  if(s.startsWith('치매진단')&&(i('경증치매')||s.includes('경증'))&&c.riders.some(x=>x!==r&&/중증치매/.test(x.name)))return [['dementia','경증치매|'+n,a,'경증치매 진단 시']];
  if(s.startsWith('치매진단')||t(/치매.*진단/))return monthly(n)&&a<=300?[['dementia','생활자금|'+n,a,FUND]]:[['dementia',(monthly(n)||SPLIT.some(x=>x.co.test(c.company)&&x.pn.test(c.product||'')&&x.nm.test(n))?'나누어|':'치매|')+n,a,'']];
  if(r.kind==='실손'&&s.includes('입원의료비'))return [['silson','실손'+generation(c.start),a,'']];
  if(r.kind==='실손'&&/급여/.test(ns)&&/상해|질병|중증/.test(ns)&&!/통원|외래|처방|약제|반려|도수|체외\s*충격파|증식|주사|MRI|MRA|자기\s*공명|3\s*대/i.test(ns))return [['silson','실손'+generation(c.start),a,'']];      // 4 · 5세대: 급여와 비급여를 나누어 적은 실손의료비
  if(r.kind==='실손'&&s.includes('의료비(입원+통원)')&&/^(상해|질병)(?!\+)/.test(s))return [['silson','실손'+generation(c.start)+'|'+s.slice(0,2),a,s.slice(0,2)+' 의료비만']];
  return [] }

function run(doc){
  doc=pay(doc); const cs=doc.contracts.map(c=>Object.assign({},c,{company:SHOW[c.company]||c.company})),raw={},skip=[],hold=[],rest=[],sums=[];
  cs.forEach((c,ci)=>c.riders.forEach(r=>{ if((r.name+r.std).includes('반려동물'))return; const got=rules(r,c); if(got.length&&got[0][0]==='sum'){sums.push([c.company,got[0][1],r.name,r.amt]);return}
    if(!got.length){rest.push([c.company,r.std,r.name,r.amt,r,ci]);return}
    for(const [it,key,a,lim,ev,own] of got){ if(it==='skip')skip.push([c.company,key,r.name,a,r,ci]); else if(it==='hold')hold.push([c.company,key,r.name,a,r,ci]); else {const q=raw[it]=raw[it]||{};(q[c.company]=q[c.company]||[]).push([ci,key,a,lim,r.name,r,ev,own])} } }));
  /* 치료마다 따로 나오는 특약이 있으면 치료 한 가지만 받을 때의 칸(one)도 함께 만든다. up = 한 해에 모두 받으면 그보다 많은지 */
  const M={}; for(const it in raw)for(const co in raw[it]){ const L=raw[it][co],e=cell(it,L); if(L.some(x=>x[6])){e.one=cell(it,L.map(x=>x[6]?[x[0],x[1],x[6].one,...x.slice(3)]:x),1);e.up=e.hi>e.one.hi} (M[it]=M[it]||{})[co]=e }
  return {D:Object.assign({},doc,{contracts:cs}),M,skip,hold,rest,sums} }
/* 병으로 받을 때와 다쳐서 받을 때의 특약이 따로 있는 항목. 칸과 합계에는 병으로 받을 때의 금액을 적는다 */
const SIDE={op:'수술',op_grade:'수술',hosp:'입원',up1:'입원',up2:'입원',gen1:'입원',gen2:'입원'},hurt=(key,lim)=>key.startsWith('상해')||/^상해/.test(lim||'');
/* 한 항목에서 한 보험사의 칸. L = [[계약 번호, 묶음키, 금액, 조건, 특약 이름, 특약, 치료마다의 몫]], one = 치료 한 가지만 받을 때 */
function cell(it,L,one){ const best=new Map();
    for(const [ci,key,a,lim,nm,r,ev] of L){const k=ci+'\u0001'+key,b=best.get(k);
      if(b&&it==='op_n'&&/갱신/.test(nm.replace(/비갱신/g,''))!==/갱신/.test(b.nm.replace(/비갱신/g,''))&&b.rs.length<2){b.a+=a;b.rs.push(r);continue}      // 이름이 같은 갱신형 · 비갱신형 특약은 둘 다 지급된다
      if(b&&key==='전이암주요'&&/림프절\s*전이\s*제외/.test(nm)!==/림프절\s*전이\s*제외/.test(b.nm)&&b.rs.length<2){b.a+=a;b.rs.push(r);if(b.ev&&ev)b.ev=Object.assign({},b.ev,{one:b.ev.one+ev.one});continue}      // 현대해상: 모든 전이암 특약과 갑상선 림프절 전이를 뺀 특약은 함께 지급된다 (Hi2511 약관 796 · 805쪽)
      if(b&&key==='짝'){b.rs.push(r);continue}      // 병명으로 나눈 짝 진단비: 두 특약이 한 금액을 함께 이룬다
      if(!b||(key==='유방암 유형별'?a<b.a:a>b.a))best.set(k,{ci,key,a,lim,nm,r,ev,rs:[r]})}
    if(it==='op_n'){const top=new Map();for(const v of best.values()){const t=top.get(v.ci);if(!v.lim&&(!t||v.a>t.a))top.set(v.ci,v)} best.forEach((v,k)=>{if(!v.lim&&top.get(v.ci)!==v)best.delete(k)})}      // N대 수술비는 한 계약에서 가장 큰 묶음 하나만 (조건이 붙은 특약은 따로 적는다)
    const add1=x=>addUp(x,one);
    /* 지급되는 때가 다른 조건(ALT)은 따로 두고, 그것만 있으면 금액이 가장 큰 조건을 칸에 적는다 */
    const every=[...best.values()],wide=['target','chemo','radio','ca_out','bh_out'].includes(it),tot=q=>{const g=new Map();for(const v of q)g.has(v.lim)?g.get(v.lim).push(v):g.set(v.lim,[v]);return [...g].map(([w,x])=>{const y=x.map(v=>v.a);return [w,wide||RANGE.has(w)?Math.min(...y):add1(x),wide||RANGE.has(w)?Math.max(...y):add1(x),x.map(v=>v.nm)]})};
    let B=every.filter(v=>!ALT.has(v.lim)),alt=tot(every.filter(v=>ALT.has(v.lim))),only=null; if(!B.length){only=alt.slice().sort((x,y)=>y[2]-x[2])[0];alt=alt.filter(x=>x!==only);B=every.filter(v=>v.lim===only[0])}
    const nar=B.filter(v=>v.key.startsWith('좁음')),full=B.filter(v=>!v.lim),note=B.filter(v=>v.lim==='치료 1회당');let lims=B.filter(v=>v.lim&&!nar.includes(v)&&!note.includes(v));
    const kd=q=>{const o={};for(const v of q){const k=v.key.split('|')[1];o[k]=(o[k]||0)+v.a}return o},low=v=>Math.min(...L.filter(x=>x[0]===v.ci&&x[1]===v.key).map(x=>x[2])),two=v=>v.key.startsWith('통합암직접'),ci=it==='ca'||it==='brain'||it==='heart'?lims.filter(v=>v.key==='CI보험 주계약'):[];
    let use=full.length?full:note.length?note:lims.length?lims:nar,plus=[]; if(use===lims&&nar.length&&ci.length===lims.length&&peak(kd(nar))>sum(ci.map(v=>v.a)))use=nar;      // CI 주계약과 뇌출혈 특약처럼 둘 다 조건이 있을 때는 큰 쪽을 앞에 적는다
    if(use!==lims){ lims=lims.filter(v=>!ci.includes(v)); plus=ci.map(v=>Object.assign({},v,{key:'좁음|'+v.lim.replace(/ 진단 시/g,'')+'|CI'})) }      // CI보험 주계약은 「+ 금액」 줄로 보인다
    const rank=x=>NARROW.includes(x)?NARROW.indexOf(x):99;
    let why=full.length?'':[...new Set(use.map(v=>v.lim))].sort((x,y)=>rank(x)-rank(y)||(x<y?-1:x>y?1:0)).join(' · '),mark=full.length?'':note.length?'note':'lim';
    const kinds=kd(nar.concat(plus)),narrow=use===nar?peak(kd(plus)):nar.length+plus.length?peak(kinds):0,vals=use!==nar?use.map(v=>v.a):[peak(kd(nar))],extra=full.length||note.length?lims.map(v=>[v.lim,v.a,v.nm]).concat(lims.filter(v=>two(v)&&low(v)<v.a).map(v=>[v.lim,low(v),v.nm])):[],typ=L.filter(x=>x[1]==='유방암 유형별').map(x=>x[2]).sort((x,y)=>x-y);
    let lo=null,hi=null,more=0; if((it==='ca_main'||it==='bh_main')&&extra.length)more=Math.max(...[...new Set(lims.map(v=>v.lim))].map(w=>add1(lims.filter(v=>v.lim===w))))      // 정해진 치료 조건일 때 더해지는 금액 (조건이 여러 가지면 가장 큰 것)
    const by=f=>{const g={};for(const v of use){const k=f(v);g[k]=(g[k]||0)+v.a}return g},ill=use.filter(v=>v.key.startsWith('질병')).map(v=>v.a);
    if(it==='ca_out'){const x=use.filter(v=>v.key.startsWith('치료당')).map(v=>v.a);if(x.length){lo=Math.min(...x);hi=Math.max(...x);why='항암치료 1회당';mark='note'}else hi=lo=Math.max(...vals)}
    else if(it==='drug'){lo=Math.min(...vals);hi=Math.max(...vals)}
    else if(it==='ca_main'){lo=add1(use.map(v=>two(v)?Object.assign({},v,{a:low(v)}):v));hi=add1(use)}
    else if(it==='ca_np')hi=lo=add1(use);
    else if(it==='op_grade'){const g=by(v=>v.key.split('|')[0]);hi=lo=has(g,'질병')?g['질병']:Math.max(...Object.values(g));why=!has(g,'질병')?'상해 수술만':full.length?'':why;mark=why?'lim':''}
    else if(it==='op'||it==='hosp'){ if(ill.length){lo=it==='op'?Math.min(...ill):sum(ill);hi=sum(ill)}else{lo=hi=sum(vals);why=why||(it==='op'?'상해 수술만':'상해 입원만');mark='lim'} }
    else if(it==='up1'||it==='up2'||it==='gen1'||it==='gen2'){const g=by(v=>v.key.split('|')[0]);hi=lo=has(g,'질병')?g['질병']:g['상해'];why=!has(g,'질병')?'상해 입원만':full.length?'':why;mark=why?'lim':''}
    else if(['bh_op','bh_main','circ_all','bh_out','op_n','carer','ward','silson'].includes(it)){ const per=new Map(),dis=new Map(),up=(k,v)=>per.set(k,Math.max(per.get(k)||0,v));
      for(const v of use){ if(v.key.startsWith('수술|')){const k=v.ci+'|'+v.key.split('|')[1];dis.set(k,(dis.get(k)||0)+v.a)}else if(it!=='bh_main')up(v.ci,v.a) } for(const [k,v] of dis)up(+k.split('|')[0],v); if(it==='bh_main')for(const c of new Set(use.map(v=>v.ci)))up(c,yearOf(use.filter(v=>v.ci===c),one));
      if(it==='bh_op'&&why.split('술 시').length>2)why=why.includes('뇌동맥류')?'관상동맥 · 뇌동맥류 수술 시':'관상동맥 수술 시';
      const q=[...per.values()];hi=lo=it==='silson'?Math.max(...q):sum(q) }
    else hi=lo=sum(vals);
    if(only){[why,lo,hi]=only;mark='lim'}
    /* first 처음 한 번만 나오는 특약뿐인지, split 매월 나누어 받는 금액의 합계, by 치료마다 받는 금액 (치료마다 따로 나오는 특약이 있을 때), rest 거기에 없는 치료를 받을 때의 금액 */
    const kin=[...new Set(use.flatMap(v=>!v.ev?[]:v.ev.part?[v.ev.part]:v.ev.w))],by1=t=>it==='bh_main'?sum([...new Set(use.map(v=>v.ci))].map(c=>yearOf(use.filter(v=>v.ci===c),0,[t]))):addUp(use,0,[t]);
    const both=SIDE[it]&&full.length?[0,1].map(z=>sum(full.filter(v=>+hurt(v.key,v.lim)===z).map(v=>v.a))):null;      // [병으로 받을 때, 다쳐서 받을 때]
    const e={lo,hi,lim:why,mark,both,narrow,more,extra,alt,kinds,by:Object.fromEntries(kin.map(t=>[t,by1(t)])),rest:kin.length?by1(''):0,types:typ.length?[typ[0],typ[typ.length-1]]:[],n:B.map(v=>v.nm),first:use.length>0&&use.every(v=>/최초1회/.test(v.nm.replace(/\s/g,''))),split:sum(use.filter(v=>v.key.startsWith('나누어')).map(v=>v.a)),r:L.map(([ci,key,a,lim,,r,ev,own])=>({ci,r,a,lim,ev,own,hurt:!!SIDE[it]&&hurt(key,lim),pair:key==='짝'?TWIN.filter(x=>x[0]===it).map(x=>r.std===x[2]?x[3]:x[5])[0]:'',top:every.some(v=>v.rs.includes(r)&&v.key===key)}))}; if(it==='silson')e.gen=use.map(v=>parseInt(v.key.slice(2))); return e }
/* 몇 번 나오는지 (대표 12-31 「각각 1회인지, 연간 1회인지, 딱 한 번인지 써 줘야」): 수술 특약만, 약관에서 확인했거나 특약 이름에 적혀 있을 때만 적는다. 모르면 비운다 (짐작 X).
   FQ 한 줄 = [보험사, 특약 이름 (띄어쓰기 없이), 이 해부터 가입한 계약에만 (읽은 약관보다 5년 앞까지), 병으로 수술할 때, 다쳐서 수술할 때, 둘을 한 줄로 모았을 때]
   근거 약관과 쪽 번호는 handover 약관_목록.md 의 「몇 번 나오는지」에 있다 */
const FQW={ev:'수술할 때마다',ac:'같은 사고는 한 번',il:'같은 병은 1년에 한 번',yr:'1년에 한 번',ea:'질병 · 상해 각각',gy:'종마다 1년에 한 번',on:'처음 한 번만',i1:'같은 병은 한 번'};
const FQ=(W=>[
  ['삼성생명',/^질병[·ㆍ]재해수술(\((종합병원이상|상급종합병원)\))?보장특약Ⅲ?UT/,2019,W.yr,W.yr,[W.ea,W.yr]],['삼성생명',/^질병\(특정질병제외\)[·ㆍ]재해수술보장특약(UT|P)/,2019,W.il,W.ac],['삼성생명',/^질병[·ㆍ]재해수술보장ⅡN/,2018,W.yr,W.yr,W.yr],
  ['삼성생명',/^153대질병수술보장특약/,2019,W.ev],['삼성생명',/^파워수술(\(1-5종\))?보장특약/,2019,W.ev],['삼성생명',/^無?상해치료비보장Ⅲ/,2002,W.ev],
  ['라이나생명',/(새로담는|간편고지|새로담는간편)(상급종합병원|종합병원)?질병수술특약/,2020,W.il],['라이나생명',/(새로담는|간편고지|새로담는간편)수술특약\(연1회한\)/,2020,W.gy],['라이나생명',/(새로담는|간편고지|새로담는간편)수술특약/,2020,W.ev],
  ['신한라이프',/^\(간편\)(상급종합병원)?질병수술(\(8대특정수술제외\))?특약/,2020,W.il],['신한라이프',/^\(간편\)1-5종수술특약/,2020,W.ev],
  ['현대해상',/^상해수술(\(갱신형\))?담보$/,2012,W.ac],['현대해상',/^상해입원수술\(당일입원제외\)(\(갱신형\))?담보$/,2012,W.ac],['현대해상',/^질병수술(\(갱신형\))?담보$/,2012,W.il],
  ['삼성화재',/^상해입원수술비\(당일입원제외\)$/,2017,W.ac],
  ['한화손보',/^상해(종합병원|상급종합병원)?수술비$/,2021,W.ac],['한화손보',/^질병(종합병원|상급종합병원)?수술비$/,2021,W.il],['한화손보',/^124대질병\(.+\)수술비$/,2021,W.ev],['한화손보',/^(상해|질병)?1[-~]5종수술비/,2021,W.ev],
  ['KB손보',/^상해수술비(\(\d+년갱신형\))?$/,2018,W.ac],['KB손보',/^질병수술비\(맞춤고지\)$/,2019,W.il],['KB손보',/^112대질병수술비[ⅠⅡⅢⅣⅤⅥ]\(맞춤고지\)$/,2019,W.ev],['KB손보',/^(뇌혈관질환|허혈성심장질환|심장질환)수술비\(맞춤고지\)$/,2019,W.ev],['KB손보',/^(뇌혈관질환|허혈성심장질환)수술비\(30%체증형\)\(맞춤고지\)$/,2019,W.ev],
  ['예별손보',/^일반상해수술비$/,2015,W.ac],['예별손보',/^질병수술비$/,2015,W.il],['예별손보',/^1~5종수술비$/,2015,W.ev],['예별손보',/^암수술비$/,2015,W.ev],['예별손보',/^(112대|7대)특정질병수술비/,2015,W.ev]])(FQW);
/* 특약 이름에 적힌 말: 보험사가 이름에 지급 횟수를 적어 둔 특약 */
const FQN=[[/매회|수술1회당|수술회당|1회당/,FQW.ev],[/동일사고당1회/,FQW.ac],[/동일질병당1회/,FQW.i1],[/연간?1회한?/,FQW.yr],[/최초1회한?/,FQW.on]];
/* 한화생명은 서류(KB 보장분석)에 특약 이름이 없고 「상해종수술」처럼 종류별로 더한 금액만 나온다 → 상품 이름과 가입일(읽은 약관을 판 기간)로 가린다. 이름에 (납입면제형)이 붙은 상품은 약관이 달라 넣지 않는다.
   theh 간편가입 The H 건강보험(Basic) 2024-10~12 판, noesim 뇌심H건강보험 2025-02~03 판, silsok 실속가득 H통합보험 2026-07-15~08-31 판, sig 시그니처 H통합보험 2026-10~12 판 (쪽 번호는 handover 약관_목록.md 의 한화생명) */
const HLP=[['theh',/간편가입TheH건강보험\(Basic\)/,'2024-10-01','2024-12-31'],['noesim',/^(한화생명)?뇌심H건강보험/,'2025-02-01','2025-03-31'],['silsok',/^(한화생명)?실속가득H통합보험/,'2026-07-15','2026-08-31'],['sig',/^(한화생명)?시그니처H통합보험/,'2026-10-01','2026-12-31']];
const hl=(pd,start)=>{const p=String(pd||'').replace(/\s/g,''),s=String(start||'').slice(0,10),x=/납입면제형/.test(p)?null:HLP.find(x=>x[1].test(p)&&s>=x[2]&&s<=x[3]);return x?x[0]:''};
/* 한화생명 수술: c = 그 계약. 같은 계약의 다른 줄을 보고 어느 특약인지 가리고, 가릴 수 없으면 비운다.
   The H: 1~5종 수술분류표를 쓰는 특약이 모두 1회당 (수술보장특약(회당) 787쪽 · 상급종합병원 565쪽 · 회당주는다빈도시니어 1587쪽).
   실속가득: 질병 종수술은 수술보장특약(회당)뿐이고 (432쪽) 상해 종수술도 금액이 같으면 그 특약, 상해 종수술만 있으면 재해통합치료보장특약 (716 · 754 · 792쪽, 종별 연간 1회한), 상해수술만 있고 골절진단이 그 60%면 재해수술 및 골절진단특약Ⅱ (684쪽, 1회당).
   시그니처: 질병통합치료 · 재해통합치료가 함께 있어 금액이 같아도 가릴 수 없다. 상해 쪽만 있을 때만 적는다 (2023 · 2055쪽) */
function hlFreq(n,c){ const k=c?hl(c.product,c.start):''; if(!k||k==='noesim')return [];
  const am=t=>{const r=(c.riders||[]).find(r=>String(r.std||'').replace(/\s/g,'')===t||String(r.name||'').replace(/\s/g,'')===t);return r?+r.amt||0:0},i=am('질병종수술'),h=am('상해종수술');
  if(/^(질병|상해)종수술$/.test(n))return k==='theh'||k==='silsok'&&i&&(n==='질병종수술'||i===h)?[FQW.ev]:k!=='theh'&&!i&&h&&n==='상해종수술'?[FQW.gy]:[];
  return k!=='theh'&&n==='상해수술'&&!am('질병수술')&&am('골절진단')&&Math.abs(am('골절진단')-.6*am('상해수술'))<.01?[FQW.ev]:[] }
/* name 특약 이름, stds 한 줄로 모은 담보명들 (질병수술 · 상해수술처럼), co 보험사, start 가입일 → 금액 아래에 적을 글 (없으면 빈 배열, 병과 사고가 다르면 두 줄, 「질병 · 상해 각각」도 자리가 좁아 두 줄) */
function freq(name,stds,co,start,c){ const n=String(name||'').replace(/\s/g,''),S=(stds||[]).map(String); if(!/수술/.test(n+S.join('')))return [];
  if(co==='한화생명'){const a=hlFreq(n,c);if(a.length)return a}
  const y=parseInt(String(start||'').slice(0,4))||0,q=FQ.find(x=>x[0]===co&&x[1].test(n)&&y>=x[2]),w=q?null:FQN.find(x=>x[0].test(n)); if(!q)return w?[w[1]]:[];
  const il=q[3],hu=q[4]===undefined?il:q[4],side=new Set(S.map(s=>/상해|재해/.test(s)?'h':'i')); if(side.size<2)return [side.has('h')?hu:il].filter(Boolean);
  return q[5]?[].concat(q[5]):il===hu?[il]:[il,hu].filter(Boolean) }
const status=(M,it)=>!M[it]?'미가입':Object.values(M[it]).some(e=>e.mark!=='lim')?'가입':'일부';
return {ITEMS,NAME,NO,CORE,SIDE,SHOW,CIMAP,NARROW,PICKOUT,ALT,RANGE,MILD,NURSING,LONG,FUND,NEWDRUG,HOME,CIRC,DUP,CUREMED,FIB,CLOT,LESS,BREAST,PRIVATE,BORDER,SECOND,THYB,SKIN,BREAST1,PROST1,MONTH3,LATER,BREAST2,RATE,multi,MAIN,TREAT,times,BIG,big,bundle,unpack,apiece,yearOf,addUp,pay,paidRate,cut1,rules,run,status,freq,FQW,hl,fm,comma,generation,peak,ciAmt,bare,isSum,three} })();
if(typeof module!=='undefined')module.exports=Rules;
