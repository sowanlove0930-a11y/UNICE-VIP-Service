/* 유니스 케어맵 · 리포트에 들어갈 내용 계산 (손으로 적는 숫자는 없다) */
const Report=(()=>{
'use strict';
const R=typeof Rules!=='undefined'?Rules:require('./rules.js');
/* 회사 이름을 두 줄로 나눠 적는 법 (여기 없는 회사는 끝말로 나눈다) */
const LAB={'현대해상':['현대','해상'],'새마을금고중앙회':['새마을','금고'],'신한라이프':['신한','라이프'],'KB라이프':['KB','라이프'],'iM라이프':['iM','라이프'],'우체국':['우체국',''],'신협중앙회':['신협','중앙회'],'예별손보':['예별손보','(구 MG)'],'우체국보험':['우체국','보험']};
const FULL={'예별손보':'예별손보 (구 MG손보)'};      // 이름이 바뀐 보험사는 고객센터와 계약 목록에 옛 이름도 적는다
const lab=co=>LAB[co]||(m=>m?[m[1],m[2]]:[co,''])(/^(.+?)(생명|손보|화재|해상|라이프|손해보험|공제|금고)$/.exec(co));
/* 고객센터 대표번호: 보험사 공식 안내 · 공식 청구서에서 확인한 것만. 없으면 담당자 안내로 둔다 */
const TEL={'우체국보험':'1599-0100','새마을금고중앙회':'1599-9010','한화생명':'1588-6363','삼성생명':'1588-3114','라이나생명':'1588-0058','현대해상':'1588-5656','한화손보':'1566-8000','DB손보':'1588-0100','하나생명':'1577-1112','흥국생명':'1588-2288','메트라이프생명':'1588-9600','하나손보':'1566-3000','메리츠화재':'1566-7711','미래에셋생명':'1588-0220','AIA생명':'1588-9898','삼성화재':'1588-5114','교보생명':'1588-1810','신한라이프':'1588-5580','KB손보':'1544-0114','KDB생명':'1588-4040','흥국화재':'1688-1688','롯데손보':'1588-3344','예별손보':'1588-5959','NH농협생명':'1544-4000','동양생명':'1577-1004','KB라이프':'1588-3374','ABL생명':'1588-6500'};
const round=v=>{const f=Math.floor(v),d=v-f;return d<.5?f:d>.5?f+1:f%2?f+1:f}, comma=R.comma;
const fm=v=>{v=round(v);if(v>=1e4){const b=v%1e4;return Math.floor(v/1e4)+'억'+(b?' '+comma(b):'')}return comma(v)};
const won=v=>fm(v)+(v>=1e4&&v%1e4===0?'원':'만원');
const isRen=t=>/갱신/.test(t.replace(/비갱신|무갱신/g,'')), sum=a=>a.reduce((x,y)=>x+y,0), cmp=(a,b)=>a<b?-1:a>b?1:0;
const strip=(s,ch)=>{let a=0,b=s.length;while(a<b&&(ch?ch.includes(s[a]):/\s/.test(s[a])))a++;while(b>a&&(ch?ch.includes(s[b-1]):/\s/.test(s[b-1])))b--;return s.slice(a,b)};
const pet=r=>(r.name+r.std).includes('반려동물');

/* 옛 서류의 전각 글자(ＡＩＡ, ２형)는 보통 글자로 */
const half=t=>String(t).replace(/[\uFF01-\uFF5E]/g,x=>String.fromCharCode(x.charCodeAt(0)-0xFEE0));
/* 상품 이름 다듬기 (회사 이름 · 종 구분 · 해약환급금 유형 표기를 뺀다) */
function pname(c){ let s=half(c.product).replace(/\(저해약환급금형\)/g,'').replace(/\(무\)|無|무배당/g,' ').replace(/\([多]\)/g,'');
  s=s.split(/해약환급금|일반가입형|보장형 계약|필요한 보장만|간편가입형|표준체|_|\s[12]종|\)[123]종|\)표준/)[0];
  s=s.replace(/\((?=[^)]*(?:세만기형|Hi\d|건강고지|납입면제|프리미엄|갱신형|사업비|고급|종[,)]|,))[^)]*\)?/g,'').replace(/\[[^\]]*갱신형\]|\(저해약환급금형\)|\(\d\d\.\d\d\)|\(\s*\)/g,'');
  s=strip(s.replace(/\(\s*$|\(\s*,?\s*\)/g,'')); for(let i=0;i<2;i++)s=strip(s.replace(/^(한화생명|삼성생명|현대해상|흥국생명|삼성화재|라이나|메리츠|AIG|AXA|삼성|한화|KB(?=\s))\s*/,''));
  s=strip(s.replace(/\s{2,}/g,' '),' (·'); s=strip(s.replace(/([가-힣\s])\d{4}$/,'$1')); s=s.replace(/\s일반형$/,'').replace(/\s*기본플랜$/,'');
  /* 판매 시기 번호 · 환급 유형처럼 고객에게 뜻이 없는 꼬리말 */
  s=strip(s.replace(/\((?:\d{4}(?:\.\d+)?|[wW]\d[\d.]*|DM|최초|보증비용부과형|순수보장형|종합형|만기-\d+세형|\d+%환급형|만기환급형[^)]*|(?:무|저)?해[지약]환급[^)]*)\)|\s*\[D\]|\[[^\]]*$|\((?:표준|해[지약]환급)[^)]*\)?$|-보장형.*$|\s*\d종\s*갱신형.*$|(?<=보험)\d종$|\s\d형$/g,'').replace(/\s{2,}/g,' ')).replace(/(?<=보험)\d종$/,'');
  return s.split('(').length>s.split(')').length?s+')':s }
const CI=/(?:^|[^A-Za-z])[CG]I(?![A-Za-z])/, ACC=/상해|교통|골절|화상|깁스|자동차|벌금|변호사|배상|강력범죄|보복/, MAINSTD=/^(?:(?:일반|질병|상해)사망|(?:질병|상해)80%이상후유장해)$/;
/* 특약 없이 주계약만 있는 종신보험인지 (대표 12-30 00:50: 저축성으로 분류). CI · GI보험은 주계약이 진단비를 주므로 제외 */
function mainOnly(c){ const n=c.product; if(!/종신|변액유니버/.test(n)||CI.test(n)||!c.period.split('~')[1].trim().startsWith('9999'))return false;
  const L=c.riders.filter(r=>r.amt),S=L.map(r=>r.std.replace(/\s|\(유병자\)/g,'')); return L.length>0&&S.every(x=>MAINSTD.test(x))&&new Set(S).size===S.length&&new Set(L.map(r=>r.amt)).size===1 }
function kind(c){ const n=c.product,L=c.riders; if(L.length&&L.every(r=>r.kind==='실손'))return '실손'; if(/연금|저축|적립/.test(n)||mainOnly(c))return '저축성'; if(n.includes('종신')||CI.test(n))return '종신';
  if(/어린이|자녀|태아/.test(n))return '어린이'; if(/변액유니버/.test(n))return '종신'; if(n.includes('치아'))return '치아'; if(/펫|반려/.test(n))return '반려동물';
  if(/운전자|상해/.test(n)||(L.length&&L.filter(r=>ACC.test(r.std+r.name)).length/L.length>=.8))return '상해 · 운전자'; return '건강' }
const ORDER=['건강','종신','어린이','상해 · 운전자','치아','반려동물','실손','저축성'];
const ym=d=>d.slice(0,4)+'.'+d.slice(5,7), span=c=>c.period.split('~').map(x=>x.trim());
function nextRen(c,whole){ const [b,e]=span(c),y=new Set([...(c.product+c.riders.map(r=>r.name).join(' ')).matchAll(/(\d+)년\s*갱신/g)].map(m=>+m[1])); return whole&&y.size===1&&y.has(+e.slice(0,4)-+b.slice(0,4))&&e.slice(4)===b.slice(4)?ym(e):'' }
function contracts(D,today){ return D.contracts.map((c,i)=>{ const [b,e]=span(c),m=/\/(\d+)년\//.exec(c.pay||''),yrs=m?+m[1]:0,pe=yrs&&yrs<90?`${+b.slice(0,4)+yrs}.${b.slice(5,7)}`:'',[py,pm]=pe.split('.').map(Number),done=!!(c.paid_up||(pe&&(py<today[0]||(py===today[0]&&pm<=today[1])))),ren=c.riders.filter(r=>c.renew||isRen(r.name)),wh=!!c.renew||isRen(c.product)||(ren.length>0&&ren.length===c.riders.length);
  return {i,co:c.company,name:pname(c),kind:kind(c),prem:c.no_premium?null:c.premium,start:ym(b),end:e.startsWith('9999')?'종신':ym(e),payend:done?'납입 완료':yrs>=90?'종신 납입':pe,paid:done,ren,whole:wh,n:c.riders.length,mainonly:mainOnly(c),c,next:nextRen(c,wh)} }) }

/* 갱신형 특약 짧은 이름 */
function rname(r,c){ const n=half(r.name),s=r.std,q=x=>x.replace(/\s/g,'').slice(0,14); let t=c.company==='삼성생명'&&!s.startsWith('기타')&&!/가발/.test(n)?s:q(n)===q(half(c.product))?s:n; if(n.includes('생활비주는암보험'))t='암 진단 생활비 (매월 나누어 지급, 총액)';
  const X=(re,b)=>{t=t.replace(re,b)},W=(...p)=>{for(let i=0;i<p.length;i+=2)t=t.split(p[i]).join(p[i+1])};
  if(r.kind==='실손'&&/^(상해|질병)(\+질병)? ?\((전체|일반)/.test(n)&&!/의료비\(입원\+통원\)/.test(s))return /처방|약제/.test(s)?'실손의료비 약제':/통원|외래/.test(s)?'실손의료비 통원 1회':/입원/.test(s)?'실손의료비 입원':'실손의료비';
  X(/\(\s*무배당\s*,\s*/g,'('); X(/^유\/전특정암\d?$/,'유방암 · 전립선암 등 특정암 진단'); X(/^\((\d+)년갱신\)(.+)$/,'$2 ($1년 갱신)'); X(/\(간편,\s*갱신형?\)|\((?:맞춤_)?간편(?:맞춤)?(?:고지|가입)?[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]*\)|\(간편[A-Z]?\d+\/갱신형\)|\(유병자[^)]*\)|\(수술회당지급\)|\[간편\]|\(무해[약지]\)|\(\d\.\d+\.\d+\)|\(1년50%\)/g,''); X(/\[\d+년갱신형\]|\((?:연간1회한,)?\d+일면책\)/g,'');
  X(/\[갱신형\]|\(갱신형\)|\(갱신\)|무배당|無|\(갱신[^)]*\)|\(해약환급금[^)]*\)|\(3\.\d\.\d\)|간편고지|_?고지우량체|_1종.*$|\(기타피부암및갑상선암제외\)|\(특정4대질병제외\)|\(유병자\)/g,'');
  X(/\((?:1회한|연간1회한|치료당,진단후10년|7일면책,연간1회한|\d종, ?연간1회한|만기시[^)]*|주피[^)]*|1일이상[^)]*|3~100%|운전자용)\)/g,'');
  X(/(담보|보장특약|특약)(?=$|_|ⅡN15|N15)|ⅡN15|N15|Ⅱ$/g,''); X(/\((기타피부암및갑상선암)\)/g,' (갑상선암 · 기타피부암)');
  W('항암방사선(세기조절)치료','세기조절 방사선','항암방사선(양성자)치료','양성자 방사선','항암방사선(중입자)치료','항암 중입자 치료','항암방사선(주요방사성의약품)치료','주요 방사성의약품 치료','다빈치로봇수술비','로봇수술','갑상선암및전립선암제외','갑상선암 · 전립선암 제외','갑상선암/전립선암제외','갑상선암 · 전립선암 제외','갑상선암/전립선암','갑상선암 · 전립선암 ','갑상선암및전립선암','갑상선암 · 전립선암 ','자궁및난소특정질환','자궁 · 난소 질환 ','4대유사암제외','유사암 제외','독감(인플루엔자)','독감 ','특정항암호르몬약물허가치료비',' 호르몬 치료','항암호르몬약물허가치료(치료당)','항암 호르몬 치료','갑상선암수술후호르몬약물치료','갑상선암 수술 후 호르몬 치료','표적항암약물허가치료','표적항암 치료','항바이러스제치료비','치료비','항바이러스제치료','치료비');
  W('7대기관양성신생물(3대기관폴립포함)수술','7대기관 양성종양 수술','치핵절제수술','치핵 수술','뇌출혈진단','뇌출혈 진단','급성심근경색진단','급성심근경색 진단','소액암진단(유사암진단)','유사암 진단','특정질병수술','특정질병 수술','기타수술','특정질병 수술','특정질병입원일당','특정질병 입원','질병입원일당','질병 입원','상해입원일당','상해 입원','암입원일당','암 입원','암통원','암 통원','암진단','암 진단','상해사망','상해 사망');
  X(/치매특정신약치료(?:특약)?_(\d+)회이상/g,'치매 특정신약 치료 ($1회 이상)'); X(/\((?:갱,무|갱신,무|갱신형,무배당|갱신형\/본인|갱신형\/주피|해약[^)]*|맞춤고지[^)]*|유병자)\)?|\[[^\]]*\]?|\.\.\.$/g,''); X(/\(충수의기타질환제외\)/g,'');
  W('수술보장','수술','선암 제외)로봇','선암 제외) 로봇','암(갑상선암','암 (갑상선암'); X(/\(상급종합병원\(국립암센터포함\)\)?/g,' (상급종합병원)'); X(/\((?:갱신형?|해약[^)]*)$/g,'');
  W('암(유사암 제외)','암 (유사암 제외)','충수염수술','충수염 수술','급성심근경색증진단','급성심근경색 진단','고액.특정암 진단','고액 · 특정암 진단','암사망','암 사망','유방병변초음파유도진공보조절제치료비','유방병변 초음파유도 진공보조절제 치료비');
  t={'정기':'질병 · 상해 사망 (정기특약)','플러스암 진단':'유사암 진단 (플러스암)'}[strip(t)]||t; return strip(t.replace(/\s{2,}/g,' '),' _') }
/* 서류에서 이름이 잘려 닫히지 않은 괄호: 뜻이 없는 조각은 지우고, 뜻이 있으면 괄호를 닫는다 */
function shut(t){ const m=/^(.*[^\s(])\s*\(([^()]*)$/.exec(t); return !m?t:/^(기타피|방사|간편|맞춤|치료당|요양|무|해|각|급|갱|\d|$)/.test(m[2])&&m[2].length<8?m[1]:t+')' }
function renew(CS){ return CS.filter(c=>c.ren.length||c.whole).map(c=>{ const L=c.whole?c.c.riders:c.ren,g=new Map(); for(const r of L){const k=shut(rname(r,c.c));g.has(k)?g.get(k).push(r.amt):g.set(k,[r.amt])} return [c,[...g].map(([k,v])=>[k,[...new Set(v)].sort((a,b)=>b-a)]),L.length] }) }

/* 상황별 청구 */
const SHORT={'중대한 암 진단 시':'중대한 암','비급여 치료 시':'비급여','비급여 표적항암 치료 시':'비급여 표적항암','세기조절 방사선 치료 시':'세기조절','양성자 방사선 치료 시':'양성자','산정특례 등록 시':'산정특례','5대기관 수술 시':'5대기관','관상동맥성형술 시':'관상동맥성형술','뇌동맥류 수술 시':'뇌동맥류','중대한 심혈관 수술 시':'중대한 심혈관','중대한 수술 시':'중대한 수술','관상동맥 · 뇌동맥류 수술 시':'관상동맥 · 뇌동맥류','관상동맥 수술 시':'관상동맥','치매 · 간병상태 진단 시':'CI보험',
 '유방암 진단 시':'유방암','삼중음성 유방암 진단 시':'삼중음성 유방암','유방암 치료 시':'유방암','로봇수술 시':'로봇수술','전이암 치료 시':'전이암','관상동맥우회술 시':'관상동맥우회술','혈전 치료 시':'혈전 치료','상급종합병원 입원 시':'상급종합병원','상급종합병원 통원 시':'상급종합병원','상급종합병원 수술 시':'상급종합병원','종합병원 수술 시':'종합병원','상해 수술만':'상해','상해 입원만':'상해','10대 주요암 치료 시':'10대 주요암','뇌졸중 · 급성심근경색 치료 시':'뇌졸중 · 급성심근경색','하이클래스 치료 시':'하이클래스','상급종합병원 치료 시':'상급종합병원','중증갑상선암':'중증 갑상선암',
 '유사암 치료 시':'유사암','유사암 수술 시':'유사암','제자리암 · 경계성종양 수술 시':'제자리암 · 경계성종양','특정암 로봇수술 시':'특정암 로봇수술','갑상선암 · 전립선암 로봇수술 시':'갑상선암 · 전립선암 로봇수술','방광 · 신장 · 전립선 로봇수술 시':'방광 · 신장 · 전립선 로봇수술','호르몬 치료 시':'호르몬 치료','갑상선암 호르몬 치료 시':'갑상선암 호르몬 치료','표적항암방사선 치료 시':'표적 방사선','중환자실 입원 시':'중환자실 입원','특정 중증치료 시':'특정 중증치료','요양병원 입원 시':'요양병원','181일째부터':'181일째부터',
 '장기요양 생활자금':'생활자금 (매월)','인지지원등급 생활자금':'인지지원등급 생활자금 (매월)','인지지원등급 판정 시':'인지지원등급','치매 신약 치료 시':'치매 신약 (회차별)','치매 약물 치료 시':'치매 약물','치매 · 뇌혈관질환 통원 시':'치매 · 뇌혈관질환',
 '유방암 수술 시':'유방암','자궁암 수술 시':'자궁암','여성생식기암 수술 시':'여성생식기암','부정맥 시술 시':'부정맥 시술','카티(CAR-T) 치료 시':'카티(CAR-T)','방사성의약품 치료 시':'방사성의약품','경증 순환계질환 치료 시':'경증 순환계질환','중등증 순환계질환 치료 시':'중등증 순환계질환','중증 순환계질환 치료 시':'중증 순환계질환','순환계질환 통합진단 시':'순환계질환 통합진단','같은 특약의 다른 금액':'같은 특약의 다른 금액','치매로 입원 시':'치매 입원','경증치매 진단 시':'경증치매','재가급여 이용 시':'재가급여','시설 입소 시':'시설 입소','복지용구 이용 시':'복지용구','처음 30일 입원 시':'처음 30일','종합병원 이상 입원 시':'종합병원 이상','상해 의료비만':'상해 의료비','질병 의료비만':'질병 의료비',
 [R.FIB]:'심방세동 · 빈맥',[R.BREAST]:'유방암 · 전립선암',[R.BREAST2]:'유방암 · 전립선암',[R.PRIVATE]:'남녀특정암',[R.BORDER]:'경계성종양',[R.LESS]:'일부 암',[R.SECOND]:'두 번째 암',[R.THYB]:'갑상선암 · 경계성종양',[R.SKIN]:'제자리암 · 기타피부암',[R.BREAST1]:'유방암일 때',[R.PROST1]:'전립선암일 때',[R.MONTH3]:'매월 (3년)',[R.LATER]:'약관에서 정한 나이부터','여성생식기암 진단 시':'여성생식기암','뇌졸중 · 급성심근경색 수술 시':'뇌졸중 · 급성심근경색'}, sh=x=>SHORT[x]||x;
const rng=(lo,hi)=>(lo!==hi?fm(lo)+'~':'')+fm(hi), E=(M,k)=>Object.entries(M[k]||{}), split=e=>e.types.length&&e.types[0]!==e.types[1];
/* 항목 하나 -> [[보험사, 앞말, 금액 글자, 조건 여부, 정렬값]]. 청구할 때 보는 글이므로, 치료마다 따로 나오는 특약(up)은 한 해에 모두 더한 금액이 아니라 치료 한 가지에 받는 금액을 적고 「치료별」이라고 밝힌다 */
const EVERY='치료별',range=L=>rng(Math.min(...L),Math.max(...L)),per1=e=>{const L=Object.values(e.by),one=e.one;return new Set(L).size>1?range(L):rng(one.lo,one.hi)};
function pills(M,key){ const o=[]; for(const [co,e0] of E(M,key)){ const e=e0.one||e0,t=split(e)?rng(...e.types):e0.up?per1(e0):rng(e.lo,e.hi),out=(key==='ca_out'||key==='bh_out')&&e.mark!=='lim'&&e.n.length>0&&e.n.every(x=>x.includes('상급종합'))?'상급종합병원':''; let pre=out; if(e.mark==='lim')pre=sh(e.lim); else if(e.mark==='note'&&['target','chemo','radio','ca_out','ca_main'].includes(key))pre=(out?out+' ':'')+(key==='ca_out'?'치료 1회':'1회');
    if(e0.up&&e.lim!==R.CLOT)pre=(pre?pre+' ':'')+EVERY; o.push([co,pre,t,e.mark==='lim',e.hi]); const ex=new Map(),more=w=>w!==R.CLOT&&e0!==e&&sum(e0.extra.filter(x=>x[0]===w).map(x=>x[1]))>sum(e.extra.filter(x=>x[0]===w).map(x=>x[1])); for(const [w,a] of e.extra){const k=sh(w)+(more(w)?' '+EVERY:'');ex.has(k)?ex.get(k).push(a):ex.set(k,[a])} for(const [w,v] of ex)o.push([co,w,range(v),true,Math.max(...v)]); for(const [w,lo,hi] of e.alt)o.push([co,sh(w),rng(lo,hi),true,hi]);
    if(key==='ca'||key==='minor')for(const k in e.kinds)if(e.mark!=='lim'||k!==e.lim)o.push([co,sh(k),'+'+fm(e.kinds[k]),true,e.kinds[k]]) }
  const q=x=>x[2].startsWith('+')&&key==='minor'; return o.sort((a,b)=>(a[3]-b[3])||(q(a)-q(b))||(b[4]-a[4])||cmp(a[0],b[0])) }
const total=(M,k)=>sum(E(M,k).filter(([,e])=>e.mark!=='lim').map(([,e])=>e.hi));
/* 항목 하나를 보험사별로: 보험사 -> [[계약 번호, 묶음키, 금액, 갱신형인지]] */
function parts(D,key,kinds){ const o=new Map(); D.contracts.forEach((c,ci)=>{ const w=!!c.renew||isRen(c.product),best=new Map(); for(const r of c.riders){ if(pet(r))continue; for(const [it,k,a,lim] of R.rules(r,c)){ if(it!==key||(lim&&!kinds.includes(lim)))continue; if(!best.has(k)||a>best.get(k)[0])best.set(k,[a,w||isRen(r.name)]) } } for(const [k,[a,rn]] of best)(o.get(c.company)||o.set(c.company,[]).get(c.company)).push([ci,k,a,rn]) }); return o }
function fixedRen(D,key,kinds){ const P=[...parts(D,key,kinds).values()].flat(); return [sum(P.filter(x=>!x[3]).map(x=>x[2])),sum(P.filter(x=>x[3]).map(x=>x[2]))] }

function disease(D,M,errs){
  const scen=(key,ks,also)=>{ const o=[]; for(const [co,e] of E(M,key)){ const v=(e.mark!=='lim'?e.hi:0)+sum(ks.map(x=>e.kinds[x]||0)),w=v+sum((also||[]).map(x=>e.kinds[x]||0)); if(w)o.push([co,v,w]) } return o.sort((a,b)=>b[2]-a[2]||cmp(a[0],b[0])) };
  const chips=(key,ks)=>{ const P=parts(D,key,ks); return scen(key,ks).map(([co,v,w])=>{ const q=P.get(co)||[]; if(Math.abs(sum(q.map(x=>x[2]))-w)>=.5)errs.push(`${co} ${R.NAME[key]}를 두 가지 방법으로 더한 값이 서로 다릅니다.`); return [co,w,new Set(q.map(x=>x[0])).size] }) };
  const line=(L,w1)=>L.map(([co,v,w])=>[co,v?'':w1||'',v?rng(v,w):fm(w),!v&&!!w1,w]), tot=L=>{const a=sum(L.map(x=>x[1])),b=sum(L.map(x=>x[2]));return (a!==b?fm(a)+'~':'')+fm(b)}, rows=L=>L.filter(x=>x&&x[1].length), out=[], T=k=>total(M,k)?fm(total(M,k)):'', pre=(k,w,f)=>pills(M,k).filter(f||(()=>true)).map(([c,p,t,l,v])=>[c,w+(p.endsWith(EVERY)?' '+EVERY:''),t,l,v]);
  const ca=chips('ca',[]),alone=[R.BREAST,R.PRIVATE,R.LESS,R.BREAST1,R.PROST1,R.SECOND],BP=[R.BREAST,R.BREAST1,R.PROST1],extra=pills(M,'ca').filter(x=>x[3]&&!x[1].startsWith('매월')&&!alone.some(w=>sh(w)===x[1])),only=(w,p)=>pills(M,'ca').filter(x=>x[1]===sh(w)).map(([c,,t,l,v])=>[c,p||'',t,l,v]),live=E(M,'ca').flatMap(([co,e])=>[[e.lim,e.hi],...e.extra].flatMap(([w,a])=>{const m=/^매월 ([\d,]+)만원씩 (\d+)년/.exec(w);return m?[[co,'매월',`${m[1]} (${m[2]}년)`,true,a]]:[]})),
    mon=k=>E(M,k).flatMap(([co,e])=>[[e.lim,e.lo,e.hi],...e.alt].filter(x=>x[0]===R.MONTH3).map(([,lo,hi])=>[co,'매월',`${rng(lo,hi)} (3년)`,true,hi])),isMon=w=>w===R.MONTH3;
  const grave=key=>E(M,key).filter(([,e])=>e.lim.startsWith('중대한')).map(([co,e])=>[co,'',fm(e.hi),true,e.hi]).concat(E(M,key).flatMap(([co,e])=>Object.entries(e.kinds).filter(([k])=>k.startsWith('중대한')).map(([,a])=>[co,'','+'+fm(a),true,a])));
  /* 유사암(갑상선암 · 기타피부암 등) 치료 특약은 치료마다 흩어 적지 않고 보험사별 한 줄로 모은다 */
  const mild=new Map(); for(const k of ['ca_main','ca_np','target','chemo','radio','carbon','ca_out'])for(const [co,e0] of E(M,k)){ const e=e0.one||e0,v=(e.lim===R.MILD?[e.lo,e.hi]:[]).concat(e.alt.filter(x=>x[0]===R.MILD).flatMap(x=>[x[1],x[2]])); if(v.length)mild.set(co,(mild.get(co)||[]).concat(v)) }
  const soft=[...mild].map(([co,v])=>[co,'',rng(Math.min(...v),Math.max(...v)),true,Math.max(...v)]).sort((a,b)=>b[4]-a[4]||cmp(a[0],b[0])), hard=(k,no)=>pills(M,k).filter(x=>x[1]!==sh(R.MILD)&&!(no&&no.test(x[1])));
  const c=hard('chemo'),r=hard('radio'),every=()=>true,not=w=>w!==R.MILD,drug=JSON.stringify(c)===JSON.stringify(r)?[['항암약물 · 방사선',c,'',[['chemo',not],['radio',not]]]]:[['항암약물 치료',c,'',[['chemo',not]]],['항암방사선 치료',r,'',[['radio',not]]]];
  out.push(['암 진단 시','일반암 진단비 합계',sum(ca.map(x=>x[1])),ca,rows([['특정 암 추가',extra,'',[['ca',w=>w&&!w.startsWith('매월')&&!alone.includes(w)]]],['유방 · 전립선암 진단',only(R.BREAST).concat(only(R.BREAST1,'유방암'),only(R.PROST1,'전립선암')),'',[['ca',w=>BP.includes(w)]]],['남녀특정암 진단',only(R.PRIVATE),'',[['ca',w=>w===R.PRIVATE]]],['일부 암 진단',only(R.LESS),'',[['ca',w=>w===R.LESS]]],['두 번째 암 진단',only(R.SECOND),'',[['ca',w=>w===R.SECOND]]],['암 진단 생활비',live,'',[['ca',w=>w.startsWith('매월')]]],['유사암 진단',pills(M,'minor'),T('minor'),[['minor',every]]],['전이암 진단',pills(M,'meta').concat(pre('meta_live','매월')),'',[['meta',every],['meta_live',every]]],['암 수술',pills(M,'ca_op'),'',[['ca_op',every]]],...drug,['표적항암 치료',hard('target'),'',[['target',not]]],['중입자 치료',hard('carbon'),'',[['carbon',not]]],
    ['암 주요치료',hard('ca_main').concat(pre('ca_np','비급여',x=>x[1]!=='비급여 표적항암'&&x[1]!==sh(R.MILD)),pre('ca_sel','선별급여')),'',[['ca_main',not],['ca_np',w=>w!=='비급여 표적항암 치료 시'&&w!==R.MILD],['ca_sel',every]]],['암 통원',hard('ca_out',/호르몬/),'',[['ca_out',w=>not(w)&&!/호르몬/.test(w)]]],['유사암 치료',soft,'',['ca_main','ca_np','target','chemo','radio','carbon','ca_out'].map(k=>[k,w=>w===R.MILD])]]),[['ca',w=>!w]]]);
  const hem=chips('brain',['뇌졸중','뇌출혈']),inf=scen('brain',['뇌졸중','뇌경색'],['중증뇌경색']); let oth=scen('brain',['뇌동맥류 등']);
  out.push(['뇌출혈 진단 시','뇌출혈 진단비 합계',sum(hem.map(x=>x[1])),hem,rows([['뇌경색 진단',line(inf,'중증'),tot(inf),[['brain',w=>['','뇌졸중','뇌경색','중증뇌경색'].includes(w)]]],['그 외 뇌혈관질환 진단',line(oth),tot(oth),[['brain',w=>!w||w==='뇌동맥류 등']]],['중대한 뇌졸중',grave('brain'),'',[['brain',w=>w.startsWith('중대한')]]],['뇌출혈 생활비',mon('brain'),'',[['brain',isMon]]]]),[['brain',w=>['','뇌졸중','뇌출혈'].includes(w)]]]);
  const mi=chips('heart',['급성심근경색']); oth=scen('heart',['협심증 등'],['협심증']);
  out.push(['급성심근경색 진단 시','급성심근경색 진단비 합계',sum(mi.map(x=>x[1])),mi,rows([['협심증 등 진단',line(oth,'협심증'),tot(oth),[['heart',w=>!w||w==='협심증 등'||w==='협심증']]],['중대한 급성심근경색',grave('heart'),'',[['heart',w=>w.startsWith('중대한')]]],['급성심근경색 생활비',mon('heart'),'',[['heart',isMon]]],['심장질환(부정맥) 진단',pills(M,'arr'),T('arr'),[['arr',every]]]]),[['heart',w=>['','급성심근경색'].includes(w)]]]);
  out.push(['뇌 · 심장 치료 시','보험사별 지급',0,[],rows([['수술','bh_op'],['주요치료(순환계)','bh_main'],['순환계 통합치료','circ_all'],['약제','drug'],['통원 1일','bh_out']].map(([l,k])=>[l,pills(M,k),'',[[k,every]]])),[]]);
  return out.filter(x=>x[3].length||x[4].length) }

/* 이름 끝에 붙은 사람 이름(「일반사망보험_○○○」)은 뗀다 */
const noname=t=>String(t).replace(/(보험금?|특약|담보)_(?!표준|순수|캠페인|기본|본인|배우자|자녀|간편|종합|일반|체증|고급)[가-힣]{2,4}$/,'$1');
/* 서류에서 이름이 길어 잘린 괄호: 뜻이 없는 말(해약환급금, 갱신형, 간편고지 등)이면 떼고, 뜻이 있으면 줄임표를 달아 닫는다 */
const close=t=>{ for(let n=0;n<4;n++){ const d=[];[...t].forEach((c,i)=>{if(c==='('||c==='[')d.push(i);else if(c===')'||c===']')d.pop()}); if(!d.length)break; const i=d[d.length-1],w=t.slice(i+1).replace(/\.+$/,''); t=w.length<3||/^(해약?$|해약환급|무$|무해|무배당|갱신?|간편|맞춤|뉴노?|최초계약)/.test(w)?t.slice(0,i):t.replace(/\.+$/,'')+(n?'':'…')+(t[i]==='('?')':']') } return t };
/* 특약을 고르는 창에 적을 이름: 그 상품의 특약마다 똑같이 붙는 말만 떼고, 무엇을 보장하는지는 서류 그대로 둔다 */
const plain=t=>{const x=close(half(noname(t)).replace(/^\((?:맞춤_)?(?:간편|맞춤)[^()]*\)\s*/,'').replace(/\)담\.\.\.$/,')')).replace(/_(캠페인|간편고지|맞춤고지|고지우량체?).*$/,'').replace(/[[(](?:무배당|유배당|비?갱신형|\d+년갱신형?|건강고지|맞춤고지|간편고지|무?해[약지]환급금|납입면제|만기지급형|최초계약|\d\.\d+\.\d+)[^[\]()]*[\])]/g,'').replace(/\((?:해약환급|갱신?|맞춤|무배당|간편)?[^()]*\.\.\.$/,'').replace(/(?<=\))\s*\.\.\.$/,'').replace(/^\s*무배당\s*/,'').replace(/^(간편고지|새로담는|브레인케어)(?=[가-힣])/,'').replace(/(?<=\S)\s*담보$/,'').replace(/_(\d종)$/,' $1').replace(/\s{2,}/g,' ').trim();return x||String(t)};
/* 특약별 안내에 적을 이름. 회사마다 다른 끝말(담보 · 특약 · 보장)을 떼고 「진단비 · 수술비 · 치료비」로 맞춰, 같은 보장은 보험사가 달라도 한 줄이 되게 한다 */
const SEP=[['자동차사고부상','자동차사고 부상'],['자동차사고치아','자동차사고 치아'],['자동차사고성형','자동차사고 성형'],['상해흉터','상해 흉터'],['외모특정상해','외모 특정상해'],['중대한특정','중대한 특정'],['인터넷직거래사기','인터넷 직거래 사기'],['무릎인대파열 연골손상','무릎 인대파열 · 연골손상'],['관절(무릎 고관절)','관절 (무릎 · 고관절)'],['외상성척추손상','외상성 척추손상']];
function tidy(t){ t=t.replace(/^(운전자용|새로담는|브레인케어|\(건강고지\))\s*/,'').replace(/(?<=[가-힣)])(수술비|치료비|진단비|입원비|통원비|피해)$/,' $1').replace(/(?<=[가-힣)])(수술비|치료비)(?=\()/g,' $1 '); for(const [a,b] of SEP)t=t.split(a).join(b); return {'특정질병 수술':'특정질병 수술비','특정질병 입원':'특정질병 입원일당 (1일)'}[t]||t }
const STDLAB={'특정질병진단':'특정 질병 진단비','특정질병수술':'특정 질병 수술비','기타수술':'특정 수술비','특정상해수술':'특정 상해 수술비','인공관절수술':'인공관절 수술비','골절수술':'골절 수술비','화상수술':'화상 수술비','특정질병입원일당':'특정 질병 입원일당 (1일)','기타입원일당':'입원일당 (1일)','상해장기입원비':'상해 장기입원비','특정질병통원':'특정 질병 통원비','상해통원':'상해 통원비','특정질병후유장해':'특정 질병 후유장해','화재벌금담보':'화재 벌금','업무상과실 중과실치사상 벌금':'업무상과실 · 중과실치사상 벌금','과실치사상 벌금':'과실치사상 벌금','민사소송법률비용':'민사소송 법률비용','교통사고 벌금(스쿨존)':'교통사고 벌금 (스쿨존)','치과치료(보존)':'치아 보존치료 (크라운 등)','보철치료(영구치)':'치아 보철치료 (임플란트 등)','기타치과치료비':'치과 치료비','치과통원':'치과 통원비'};
/* 자주 나오는 이름의 띄어쓰기와 통일. 여기 없는 이름은 서류에 적힌 그대로 둔다 */
const WORD=[[/^유방주요\s*치료비\s*\((?=\S)/,''],[/^재해장해_대중교통$/,'대중교통 재해 장해'],[/^재해수술_특정재해$/,'특정 재해 수술비'],[/^뇌심입원종합(보장)?.*$/,'뇌 · 심장질환 입원'],[/^특정뇌심질환\s*진단(보장)?.*$/,'특정 뇌심질환 진단'],[/^특정신약치료(보장)?.*$/,'특정 신약 치료'],[/^생활질환입원$/,'생활질환 입원'],
 [/통합\s*양성신생물\s*(수술비?)\s*\(뇌·심장양성신생물\)/,'뇌 · 심장 양성종양 $1'],[/^(\d+)대\s*폴립/,'$1대 폴립'],[/^상해입원후통원일당.*$/,'상해 입원 후 통원일당 (3일 이상 입원)'],[/^상해통원수술.*$/,'상해 통원수술비 (당일 입원 포함)'],[/^(?:질병특정고도장해재활)\s*치료비?/,'질병 특정고도장해 재활치료비'],[/^자궁내막증진단\(중증포함\)\(자궁내막증\)/,'자궁내막증 진단'],[/^자궁내막증진단\(중증포함\)\(중증자궁내막증\)/,'중증 자궁내막증 진단'],
 [/^특정질환\s*로봇수술\s*\(특정내분비및소화계질환\).*$/,'내분비 · 소화계 질환 로봇수술'],[/^특정질환\s*로봇수술\s*\(특정자궁및난소질환\).*$/,'자궁 · 난소 질환 로봇수술'],[/^특정질환\s*로봇수술\s*\(특정전립선및방광질환\).*$/,'전립선 · 방광 질환 로봇수술'],[/^다빈치로봇특정\s*수술/,'특정 질환 로봇수술'],[/^가족강력범죄피해\s*\((\d+)개월초과\)/,'가족 강력범죄 피해 ($1개월 초과)'],
 [/^면허정지일당.*$/,'면허정지 일당'],[/^면허취소보험금/,'면허취소 보험금'],[/^자동차보험료할증지원금\s*\((.+)\)/,(m,x)=>'자동차보험료 할증지원금 ('+x.replace(/,\s*/g,' · ')+')'],[/^의료사고법률비용/,'의료사고 법률비용'],[/^가전제품고장수리비용/,'가전제품 고장수리비용'],[/^익사및추락사고상해\s*사망/,'익사 · 추락사고 사망'],[/^특정질병사망$/,'특정 질병 사망'],[/^항암가발비용지원.*$/,'항암 가발 비용지원'],[/^급여상해\s*(CT|MRI)\s*검사지원비.*$/,'상해 $1 검사지원비'],
 [/^급여창상\s*봉합술\s*\(안면부\)\s*치료비/,'창상 봉합술 치료비 (안면부)'],[/^급여창상\s*봉합술/,'창상 봉합술'],[/진단급여금/,' 진단비'],[/^다발(성)?경화증/,'다발성경화증'],[/^식중독\s*입원(?:비|일당)?.*$/,'식중독 입원'],[/^특정질병\s*수술\s*\(여성\)/,'특정 질병 수술비 (여성)'],[/^시각질환\s*\(백내장,녹내장\)\s*수술비?/,'시각질환 수술비 (백내장 · 녹내장)'],[/^심한상해/,'심한 상해'],[/^특정전염병/,'특정 전염병'],[/^말기(간경화|신부전증)/,'말기 $1'],[/^만성당뇨합병증/,'만성 당뇨합병증'],[/^중증루푸스신염/,'중증 루푸스신염'],[/^(중대한|중증)재생불량성빈혈/,'$1 재생불량성빈혈'],
 [/^치과통원$/,'치과 통원비'],[/^간편통합재해/,'통합재해'],[/^질병통합\s*치료비?[ⅠⅡⅢ]?\s*\(실속형\)\s*\(전신마취수술\)\s*\((\d+)시간이상\).*$/,'질병통합 치료비 (전신마취 수술 $1시간 이상)'],[/^질병통합\s*치료비?[ⅠⅡⅢ]?\s*\(실속형\)\s*\((CT|MRI|PET)검사\).*$/,'질병통합 치료비 ($1 검사)'],[/^소액치과치료$|^치아추가$/,'치과 통원비'],[/^시니어특정질환/,'시니어 특정질환'],[/^다빈치로봇3대\s*수술/,'다빈치로봇 3대 수술'],[/^기초응급자금.*$/,'기초응급자금 입원'],[/(특정)?(\d+)대기관\s*양성\s*(종양|신생물?|신생풀)[^수진]*(?=\s*수술)/,'$2대 기관 양성종양 · 폴립'],[/위[.,·]\s*십이지장(및대장)?\s*양성\s*(종양|신생물)[^수진]*(?=\s*진단)/,'위 · 십이지장 양성종양 · 폴립'],[/7대 ?기관 양성종양(?= 수술)/,'7대 기관 양성종양 · 폴립'],
 [/통합갑상선질환진단및\s*치료비?\s*\((?:특정)?(.+)\)$/,'$1'],[/^특정외상성(?=\S)/,'특정 외상성 '],[/^세번받는3대만성질환\(고고당\)/,'3대 만성질환(고고당) '],[/대상포진\s*눈병/,'대상포진 눈병'],[/중등도이상\s*/,'중등도 이상 '],[/자궁경부이형성증/,'자궁경부 이형성증'],[/^중증무릎관절연골손상/,'중증 무릎관절 연골손상'],[/유방절제후림프부종/,'유방절제 후 림프부종'],[/갑상선암수술후비대성흉터/,'갑상선암 수술 후 비대성 흉터'],
 [/^(정신계질환|신경계질환|순환계질환)(통합|주요)/,'$1 $2'],[/(통합|주요)\s+(치료비)/,'$1$2'],[/^(\d+)대(장기이식|골절|기관질병)/,'$1대 $2'],[/^항암치료후특정질병및재해$/,'항암치료 후 특정 질병 · 재해 후유장해'],[/^급여척추고정/,'척추고정'],[/^상급종합병원(?=\S)/,'상급종합병원 '],[/^자궁및난소특정질환\s*/,'자궁 · 난소 질환 '],[/여성생식기암으로인한자궁적출/,'여성생식기암 자궁적출'],[/여성특정생식기질환/,'여성 생식기질환'],[/^유방,갑상선,여성생식기질환\(일반질환\)통합/,'유방 · 갑상선 · 여성생식기 질환 통합'],
 [/자궁근종(및자궁선근증)?\s*고강도초음파집속술\s*\(HIFU\)/,'자궁근종 하이푸(HIFU)'],[/유방병변\s*초음파유도\s*진공보조절제|특정유방병변진공흡인절제/,'유방병변 진공흡인 절제'],[/(갑상선|유방)바늘생검조직병리\s*(검사|진단)비?/,'$1 바늘생검 조직검사비'],[/특정NGS유전자패널검사/,'암 유전자패널(NGS) 검사'],[/^유방암예후예측검사비.*$/,'유방암 예후예측 검사비'],[/\(엉덩,무릎\)(\s*수술비)/,'$1 (엉덩 · 무릎)'],[/\(엉덩,무릎\)/,'(엉덩 · 무릎)'],[/충수염\s*\(맹장염\)/,'충수염'],[/(충수염 수술비)\s*\(맹장염\)/,'$1'],[/독감\s*\(인플루엔자\)\s*/,'독감 '],[/항바이러스제\s*치료비/,'치료비'],
 [/일상생활중강력범죄위로금/,'강력범죄 위로금'],[/보복운전\s*피해(손해)?/,'보복운전 피해'],[/^상해치료비(보장)?[ⅠⅡⅢ]?(\(본인\))?$/,'상해 치료비'],[/심장판막협착증\(대동맥판막\)/,'심장판막협착증 (대동맥)'],[/에크모\s*치료비\s*\([^)]*\)/,'에크모(ECMO) 치료비'],[/류마티스관절염\s*\([^)]*\)/,'류마티스관절염 약제'],[/^특정류마티스관절염/,'류마티스관절염'],[/급성간염(\s*진단비)\s*\(A,B및C형\)/,'급성간염$1 (A · B · C형)'],[/추간판탈출증신경차단술/,'추간판탈출증 신경차단술'],[/중대한화상,부식/,'중대한 화상 · 부식'],[/창상봉합술/,'창상 봉합술'],[/탈구염좌,과긴장/,'탈구 · 염좌 · 과긴장'],[/골절철심제거/,'골절 철심제거'],[/외상성머리손상/,'외상성 머리손상'],
 [/^5대 ?기관질병\s*수술비?\s*_?\s*(간|신장|폐)질환수술\s*(\([^)]*\))?/,'5대 기관 수술비 ($1질환)'],[/^뇌혈관·허혈성심장질환 특정검사/,'뇌혈관 · 허혈성심장질환 검사'],[/^암 특정검사/,'암 검사'],[/^특정 암 합병증 및 항암부작용 약제/,'암 합병증 · 항암 부작용 약제'],[/^특정 항구토제/,'항구토제'],[/^중대질환 종합병원 중환자실 입원지원금/,'중환자실 입원지원금 (중대질환)'],[/^고혈압\(원발성\)약물/,'고혈압 약물'],[/^보험료납입지원(보장)?\s*(?:\d+%)?\s*\((.+?)진단\)/,(m,a,b)=>'보험료 납입지원 ('+b.replace(/(경증|중증)?(장기요양)/,(q,x,y)=>(x?x+' ':'')+y)+' 진단 시)'],[/^(암|기타피부암[,·]갑상선암)\s*치료비지원.*$/,'$1 치료비 지원'],[/기타피부암[,·]갑상선암/,'갑상선암 · 기타피부암'],[/^요양병원암/,'요양병원 암'],[/^실버특정/,'실버 특정'],[/^성인주요질환/,'성인 주요질환']];
function bname(r,c,why){ const s=r.std,z=(r.name+s).replace(/\s/g,''); if(/갑상선암\(초기제외\)/.test(z))return '갑상선암 진단비 (초기 제외)'; if(/납입면제/.test(z))return '보험료 납입면제'; if(/화재상해사망후유장해/.test(z))return '화재상해 사망 · 후유장해'; if(why==='CI보험 주계약')return 'CI보험 주계약 (그 밖의 중대한 질병)'; if(s==='응급치료'||/응급실내원/.test(z))return /응급\/비응급/.test(z)?'응급실 내원비 (응급 · 비응급)':/비응급/.test(z)?'응급실 내원비 (비응급)':'응급실 내원비 (응급)'; if(/치아추가보장/.test(z)&&!/치과통원/.test(s))return /수술/.test(s)?'치아 추가보장 수술비':'치아 추가보장 입원일당 (1일)';
  if(!/자동차/.test(z)&&(/벌금|민사소송|치과|보철/.test(s)||/^(골절|화상|인공관절)수술$/.test(s)))return STDLAB[s]||s;
  /* 횟수 · 한도 · 급여 표시는 떼고, 끝말을 맞춘다 */
  let t=tidy(rname(r,c)).replace(/\[(건강|기본계약|맞춤고지[^\]]*)\]/g,'').replace(/_(캠페인|간편고지).*$/,'').replace(/\(([^()]*)\)/g,(m,x)=>{const L=x.split(',').map(y=>y.trim()).filter(y=>y&&!/회한|회당|회지급|면책|한도|^급여$|맞춤고지|건강고지|제외$|상해|질병|이차성|켈로이드|폴립포함|안면부제외/.test(y));return L.length?`(${L.join(',')})`:''}).replace(/\s*(보장)?특약\s*[ⅠⅡⅢⅣⅤ]?\s*$/,'').replace(/(?<=[가-힣)])\s*[ⅠⅡⅢⅣⅤ](?=$|\s|\()/g,'').trim();
  for(const [a,b] of WORD)t=t.replace(a,b); t=t.replace(/\s*(진단|수술|치료|검사|통원)비?$/,' $1비').replace(/\s*입원비?$/,' 입원일당 (1일)').replace(/(통합|주요)\s+치료비/,'$1치료비').replace(/\s*(수술비|치료비|진단비)(?=\s*\()/,' $1').replace(/(비)\(/g,'$1 (').replace(/조직 검사비/,'조직검사비').replace(/로봇 수술비/,'로봇수술비').replace(/\(\s*\)/g,'').replace(/\s*\([^()]*$/,'').replace(/\s{2,}/g,' ').trim();
  if(!/진단|수술|치료|검사|입원|일당|통원|벌금|위로금|지원|피해|간병비|응급|후유장해|배상|비용|판정/.test(t)&&STDLAB[s])t+=' '+STDLAB[s]; return {'특정질병 진단비':'특정 질병 진단비','특정질병 수술비':'특정 질병 수술비','특정질병 통원비':'특정 질병 통원비','특정질병 입원일당 (1일)':'특정 질병 입원일당 (1일)','상해간병비':'상해 간병비','기타입원일당':'주계약 입원일당 (1일)'}[t]||t }
const GROUP5=['특정 질병 진단','특정 질병 · 상해 수술','치료 · 검사','입원 · 응급 · 통원','치아','운전 · 생활','반려동물','그 밖의 특약'];
function group5(r,t){ const s=r.std,x=r.name+s; if(pet(r))return 6; if(/^화재상해|가전제품|사고 사망$|^특정 질병 사망$/.test(t))return 7; if(/^면허/.test(t))return 5; if(/가발/.test(t))return 2; if(/치과|보철|치아(?!파절)/.test(x)&&!/자동차/.test(x))return 4; if(/벌금|처리지원금|변호사|법률|배상|보복|강력범죄|직거래|자동차|교통|위로금/.test(x))return 5; if(/납입면제|납입지원/.test(x))return 7;
  if(/치료비|검사비|검사지원|약제|판정|생활자금|신약/.test(t))return 2; if(/수술비|봉합/.test(t)||/수술$/.test(s)&&!/진단비/.test(t))return 1; if(/진단비/.test(t)||/후유장해|중대한 질병/.test(t))return 0; if(/입원|응급|통원|내원|중환자실|간병비/.test(t))return 3; return 7 }

function events(D,M){
  const out=[],sum1=m=>sum([...m.values()]),each=f=>D.contracts.forEach((c,ci)=>c.riders.forEach(r=>f(r,c,ci))),inc=(m,k,v)=>m.set(k,(m.get(k)||0)+v),ALT=R.ALT;
  /* 줄 하나: [구분, 상황, 보험사 -> [금액 글자, 조건], 합계 글자, 들어간 특약 [{ci 계약 번호, r 특약}]] */
  const add=(g,l,c,t,rs)=>{if(c.size)out.push([g,l,c,t||'',rs||[]])};
  const apart=(key,w)=>ALT.has(w)||(key==='op'&&w.includes('종합병원'));      // 기본 금액과 한 칸에 적지 않고 줄을 따로 두는 조건
  function item(g,l,key,o){ o=o||{}; const c=new Map(),rs=[],W=new Map(),put=(w,co,lo,hi,e)=>{if(o.only&&!o.only.includes(w))return;const q=W.get(w)||W.set(w,[new Map(),[]]).get(w);q[0].set(co,[rng(lo,hi),'']);q[1].push(...e.r.filter(x=>x.lim===w))};
    for(const [co,e] of E(M,key)){ const ex=new Map(); for(const [w,a] of e.extra)ex.has(w)?ex.get(w).push(a):ex.set(w,[a]);
      if(apart(key,e.lim))put(e.lim,co,e.lo,e.hi,e); else {c.set(co,[split(e)?rng(...e.types):rng(e.lo,e.hi),e.mark==='lim'?sh(e.lim):'']);rs.push(...e.r.filter(x=>!apart(key,x.lim)&&!ex.has(x.lim)))}
      for(const [w,v] of ex)put(w,co,Math.min(...v),Math.max(...v),e); for(const [w,lo,hi] of e.alt)put(w,co,lo,hi,e) }
    add(g,l,c,'',rs); const seq=['상급종합병원 수술 시','종합병원 수술 시',R.NURSING,R.LONG],at=w=>{const i=seq.indexOf(w);return i<0?9:i}; for(const [w,[m,q]] of [...W].sort((x,y)=>at(x[0])-at(y[0])))add(g,o.name?o.name(w):`${l} (${sh(w)})`,m,'',q) }
  const by=f=>{const g=new Map(),rs=[];each((r,c,ci)=>{if(!pet(r)&&f(r)){inc(g,c.company,r.amt);rs.push({ci,r})}});return [g,rs]}, is=(...w)=>r=>w.includes(r.std);
  const std=(g,l,f,tot)=>{const [v,rs]=by(f);add(g,l,new Map([...v].map(([co,x])=>[co,[fm(x),'']])),tot&&v.size?fm(sum1(v)):'',rs);return v};
  /* 등급이나 종류마다 금액이 다른 특약: 가장 작은 금액 ~ 가장 큰 금액 (up = 모두 받을 때까지 더한 금액) */
  const span=(g,l,f,up)=>{const v=new Map(),rs=[];each((r,c,ci)=>{if(!pet(r)&&f(r)&&r.amt){(v.get(c.company)||v.set(c.company,[]).get(c.company)).push(r.amt);rs.push({ci,r})}});add(g,l,new Map([...v].map(([co,x])=>[co,[rng(Math.min(...x),up?sum(x):Math.max(...x)),'']])),'',rs)};
  item('수술','종수술 (최고액)','op_grade');item('수술','N대 질병 수술 (최고액)','op_n');item('수술','질병 · 상해 수술 (1회당)','op',{name:w=>w.replace(' 수술 시','')+' 수술 (1회당)'});
  item('입원','질병 · 상해 입원','hosp',{name:w=>w===R.LATER?'입원 (정해진 나이부터)':w.replace(/^(질병|상해) · (.+) 입원 시$/,'$2 입원 ($1)')});std('입원','암 입원',is('암입원일당'));for(const [k,l] of [['up1','상급종합병원 1인실'],['up2','상급종합병원 2~3인실'],['gen1','종합병원 1인실'],['gen2','종합병원 2~3인실']])item('입원',l,k);
  {const [a,ra]=by(is('질병중환자실입원일당')),[b,rb]=by(is('상해중환자실입원일당')),c=new Map();for(const co of new Set([...a.keys(),...b.keys()])){const x=a.get(co),y=b.get(co);c.set(co,x&&y?[rng(Math.min(x,y),Math.max(x,y)),'']:[fm(x||y),x?'':'상해'])}add('입원','중환자실',c,'',ra.concat(rb))}
  span('입원','교통사고 입원',is('교통상해입원일당','특정상해입원일당'),1);
  item('간병','간병인 사용','carer');item('간병','간호간병통합병동','ward');item('간병','치매 · 장기요양 (최고액)','dementia',{only:[R.FUND],name:()=>'장기요양 생활자금 (매월)'});
  std('상해','골절 진단',is('골절진단'),1);std('상해','5대 골절 등 중대 골절 진단',is('중대골절진단'));std('상해','깁스 · 부목',r=>r.std==='깁스치료'||/부목치료(?!\s*제외)/.test(r.name));std('상해','화상 진단',is('화상진단'));std('상해','중대한 화상 진단',is('중대화상진단'));
  /* AIA생명(옛 AIG생명) 다보장의료보험의 「재해장해1급」은 재해사망보장특약의 장해 보험금이다. 2005년 5월까지는 1급 장해, 6월부터는 합산 장해지급률 80% 이상일 때 전액 (약관 2003.4 · 2005.6 판 9조) */
  /* 후유장해: 이름에 적힌 비율로 나눈다. 비율이 없는 특약은 3% 이상으로 넣고 어느 특약인지 남겨 둔다 (대표 12-30 00:46) */
  const dis=new Map(),nopct=[]; D.contracts.forEach((c,ci)=>{ const pair=new Set(c.riders.filter(r=>r.std==='상해후유장해').map(r=>r.name)); for(const r of c.riders){ const n=r.name,sd=r.std,both=sd==='상해사망'&&n.includes('후유장해')&&!pair.has(n)&&!n.includes('교통'); if(!/^(상해|질병|교통상해)(\d+%이상)?후유장해$/.test(sd)&&!both)continue;
      const g=/(\d)\s*(?:급?\s*[~∼-]\s*(\d)\s*)?급/.exec(n.normalize('NFKC')),m=/(\d+)\s*[~∼-]\s*100\s*%/.exec(n)||/(\d+)\s*%\s*이상/.exec(sd+n),q=m?+m[1]:g?(R.multi(c)&&g[1]==='1'&&!g[2]&&c.start>='2005-06'?80:g[1]+(g[2]?'~'+g[2]:'')+'급'):3; if(!m&&!g)nopct.push([c.company,sd]); const k=(sd.startsWith('교통')?'교통사고':sd.slice(0,2))+'|'+q; if(!dis.has(k))dis.set(k,[new Map(),[]]); inc(dis.get(k)[0],c.company,r.amt);dis.get(k)[1].push({ci,r}) } });
  const DO=['상해','질병','교통사고']; for(const [k,[v,rs]] of [...dis].sort((a,b)=>{const [x,p]=a[0].split('|'),[y,q]=b[0].split('|');return (DO.indexOf(x)-DO.indexOf(y))||(/급/.test(p)-/급/.test(q))||(parseInt(p)-parseInt(q))})){const [w,q]=k.split('|');add('후유<br>장해',/급/.test(q)?`${w} ${q} 장해`:`${w} ${q}% 이상 후유장해`,new Map([...v].map(([co,x])=>[co,[fm(x),'']])),q==='3'&&w!=='교통사고'?fm(sum1(v)):'',rs)}
  /* 처리지원금: 사망 · 중상해 · 부상으로 나뉜 특약은 더하지 않고 가장 작은 금액 ~ 가장 큰 금액으로 적는다 */
  {const A=new Map(),rs=[]; D.contracts.forEach((c,ci)=>{const q=c.riders.filter(r=>!pet(r)&&/^(교통사고처리지원금|(중상해|타인사망|타인부상)교통사고처리지원금|형사합의지원금)$/.test(r.std)); if(!q.length)return; const b=sum(q.filter(r=>r.std==='교통사고처리지원금').map(r=>r.amt)),x=q.filter(r=>r.std!=='교통사고처리지원금').map(r=>r.amt),o=A.get(c.company)||[0,0]; A.set(c.company,[o[0]+b+(x.length?Math.min(...x):0),o[1]+b+(x.length?Math.max(...x):0)]); q.forEach(r=>rs.push({ci,r}))}); add('운전','교통사고 처리지원금',new Map([...A].map(([co,[lo,hi]])=>[co,[rng(lo,hi),'']])),'',rs)}
  for(const [l,...n] of [['처리지원금 (6주 미만 진단)','교통사고 처리지원금(6주미만 진단)'],['변호사 선임비용','자동차사고 변호사선임비용','방어비용'],['벌금 (대인)','교통사고 벌금(대인)'],['벌금 (대물)','교통사고 벌금(대물)']])std('운전',l,is(...n));
  span('운전','자동차사고 부상 (등급별)',r=>r.std==='자동차사고부상위로금'||/자동차사고\s*부상/.test(r.name));
  std('배상','가족생활 배상책임',is('가족생활배상책임','일상생활배상책임','자녀배상책임'));
  const sil=new Map(),rq=[[],[],[]],both=r=>/의료비\(입원\+통원\)/.test(r.std)&&!R.three(r); D.contracts.forEach((c,ci)=>{ const L=c.riders.filter(r=>r.kind==='실손'&&!(r.std+r.name).includes('반려')&&/의료비|처방조제/.test(r.std)&&!both(r)&&!R.three(r)); if(!L.length)return; const W=[['입원의료비'],['외래의료비','통원의료비'],['처방조제료']],hit=L.map(r=>{const i=W.findIndex(w=>w.some(x=>r.std.includes(x)));rq[i<0?0:i].push({ci,r});return i});
    const o=sil.get(c.company)||sil.set(c.company,[0,0,0,new Set()]).get(c.company); L.forEach((r,j)=>{const i=hit[j];if(i>=0)o[i]=Math.max(o[i],r.amt)}); o[3].add(R.generation(c.start)) });
  const gens=[...new Set([...sil.values()].flatMap(v=>[...v[3]]))].sort(); ['실손 입원 (한도)','실손 통원 1회','실손 약제'].forEach((l,i)=>add('실손',l,new Map([...sil].filter(([,v])=>v[i]).map(([co,v])=>[co,[fm(v[i]),'']])),i===0&&sil.size?gens.join('·')+'세대':'',rq[i]));
  /* 도수치료 · 비급여 주사 · 비급여 MRI (2017년 4월 뒤의 실손): 한 해 한도가 저마다 달라 줄을 나눈다 */
  {const G=new Map(),KIND=[['도수 · 충격파 · 증식',/도수|충격파|증식/],['비급여 주사',/주사/],['비급여 MRI',/MRI|MRA|자기\s*공명/i]]; D.contracts.forEach((c,ci)=>c.riders.forEach(r=>{ if(!R.three(r)||!r.amt)return; const h=KIND.filter(x=>x[1].test(r.name+' '+r.std)),l=(h.length===1?h[0][0]:'3대 비급여 (도수 · 주사 · MRI)'),q=G.get(l)||G.set(l,[new Map(),[]]).get(l); q[0].set(c.company,Math.max(q[0].get(c.company)||0,r.amt)); q[1].push({ci,r}) }));
    for(const l of [...KIND.map(x=>x[0]),'3대 비급여 (도수 · 주사 · MRI)'])if(G.has(l)){const [v,rs]=G.get(l);add('실손',l.includes('(')?l:l+' (연간)',new Map([...v].map(([co,x])=>[co,[fm(x),'']])),'',rs)}}
  for(const w of ['상해','질병'])std('실손',`${w} 의료비 (입원 · 통원)`,r=>both(r)&&r.std.startsWith(w)&&!r.std.startsWith('상해+질병'));      // 옛 상해 의료비 특약: 실손의료비와 따로 적는다
  const got=new Set(out.flatMap(x=>x[4].map(y=>y.r)));      // 여기까지 금액이 적힌 특약. 치아 · 반려동물은 줄만 두고 금액은 특약별 안내에 적는다
  const tooth=new Map(),pc=new Map(),tr=[],pr=[]; each((r,c,ci)=>{if(pet(r)||/펫|반려/.test(c.product)){pc.set(c.company,(pc.get(c.company)||new Set()).add(ci));pr.push({ci,r})}else if(c.product.includes('치아')||r.std.includes('치과')||r.std.includes('보철')){if(!got.has(r)&&!r.std.includes('사망')){tooth.set(c.company,['가입','']);tr.push({ci,r})}}}); add('기타','치아 치료',tooth,'',tr); add('기타','반려동물 치료',new Map([...pc].map(([co,n])=>[co,[n.size+'건','']])),'',pr);
  const dd=std('사망','질병 사망',r=>r.std.startsWith('질병사망'),1),da=std('사망','상해 사망',r=>r.std.startsWith('상해사망'),1);std('사망','교통사고 사망',is('교통상해사망'));std('사망','대중교통 이용 중 사망',is('대중교통상해사망'));std('사망','암 사망',is('암사망'));
  return [out,{nopct,dd:sum1(dd),da:sum1(da),sil:new Map([...sil].map(([co,v])=>[co,[...v[3]].sort()]))}] }

/* 특약별 안내: 33가지와 상황별 표에 금액이 적히지 않은 특약을 모두 이름과 금액으로 적는다. 규칙에 없는 특약도 여기 남으므로 보고서에서 빠지는 특약이 없다.
   where: 특약 -> 적힌 곳 [[쪽, 이름, 보험사]] */
const LABEL5={[R.NEWDRUG]:'치매 신약 치료비 (회차별)','치매 약물 치료 시':'치매 급여약물 치료비','인지지원등급 판정 시':'장기요양 인지지원등급 판정','인지지원등급 생활자금':'인지지원등급 생활자금 (매월)'},IN5=new Set(Object.keys(LABEL5));
function others(D,M,ev,sums){ const where=new Map(),to=(r,p,t,co,key)=>{const W=where.get(r)||where.set(r,[]).get(r);if(!W.some(w=>w[0]===p&&w[1]===t&&w[2]===co))W.push([p,t,co,key||''])},five=new Set(),done=new Set(),G=new Map();
  for(const [k,,nm] of R.ITEMS)for(const [co,e] of E(M,k))for(const x of e.r){to(x.r,1,`${R.NO[k]} ${nm}`,co,'k:'+k);if(IN5.has(x.lim))five.add(x.r);else done.add(x.r)}
  for(const [i,[,l,,,rs]] of ev.entries())for(const {ci,r} of rs){to(r,5,l,D.contracts[ci].company,'e:'+i);if(l!=='치아 치료'&&l!=='반려동물 치료')done.add(r)}
  D.contracts.forEach((c,ci)=>c.riders.forEach(r=>{ if(done.has(r)&&!five.has(r))return; const q=pet(r)?[]:R.rules(r,c),[it,why]=q[0]||['','']; if(it==='sum'){to(r,0,why,c.company);return}
    const lim=q.length?q[0][3]:'',t=IN5.has(lim)?LABEL5[lim]:pet(r)?r.name.replace(/\(갱신형?\)/g,'').replace(/^반려동물\s*/,'반려동물 ').replace(/\s*\(/g,' (').trim():it==='hold'||why===R.PICKOUT?plain(r.name).replace(/^\((?:간편|맞춤)[^()]*\)|^\[간편\]/,''):bname(r,c,why),g=group5(r,t),k=g+'\u0001'+t,o=G.get(k)||G.set(k,{g,t,co:new Map(),hold:false}).get(k),m=o.co.get(c.company)||o.co.set(c.company,new Map()).get(c.company);
    (m.get(ci)||m.set(ci,[]).get(ci)).push(r); if(it==='hold')o.hold=true; to(r,6,t,c.company,k) }));
  const list=[...G.values()].map(o=>{ const P=[...o.co].map(([co,m])=>{const v=[...m.values()],A=v.map(L=>{const q=L.map(r=>+r.amt||0),p=q.filter(x=>x>0);return p.length?p:q}),one=o.g===6||o.t==='치아 보존치료 (크라운 등)',f=one?(x=>x):sum,lo=one?Math.min(...A.flat()):sum(A.map(x=>Math.min(...x))),hi=one?Math.max(...A.flat()):sum(A.map(x=>Math.max(...x))),same=!one&&v.length===1&&A[0].length>1&&lo===hi;return {co,lo,hi,t:o.t==='보험료 납입면제'||!hi?'가입':rng(lo,hi)+(same?` × ${A[0].length}`:''),n:v.reduce((a,L)=>a+L.length,0),rs:v.flat()}}).sort((x,y)=>y.hi-x.hi||cmp(x.co,y.co)); return {g:o.g,t:o.t,hold:o.hold,p:P,top:Math.max(...P.map(x=>x.hi))} });
  list.sort((a,b)=>a.g-b.g||a.hold-b.hold||a.t.localeCompare(b.t,'ko'));      // 이름으로 찾기 쉽게 가나다순
  const LK=new Map(list.map((x,i)=>[x.g+'\u0001'+x.t,'l:'+i])); for(const W of where.values())for(const w of W)if(w[0]===6)w[3]=LK.get(w[3]);
  const lost=[]; D.contracts.forEach((c,ci)=>c.riders.forEach(r=>{if(!where.has(r))lost.push([c.company,r.std,r.name,r.amt])})); return {list,where,lost} }

/* 줄 하나에 들어간 특약 (화면에서 표의 칸을 눌렀을 때). key: k:항목 · d:진단 묶음[.줄] · e:상황 · l:특약별 줄
   -> {t 줄 이름, how 금액을 적은 방법, cos: 보험사 -> [{ci 계약 번호, r 특약, w 조건, u 같은 종류에서 가장 큰 금액인지, a 표에 넣은 금액, pk 묶음 특약을 나눈 줄, hu 다쳐서 받을 때의 특약 (합계에 들지 않음)}]} */
/* 표에 적은 금액이 서류의 금액과 다른 까닭. 묶음 특약은 무엇을 더한 금액인지, 가입금액으로 적힌 특약은 몇 %인지 적는다 */
const PIECE={ca_main:'암',ca_np:'비급여 암',bh_main:'뇌 · 심장질환'},parted=(L,a)=>`서류의 ${won(a)}은 여러 보장을 더한 금액입니다. 치료 한 가지에 `+L.map(([k,,v,w])=>`${w?sh(w):PIECE[k]} ${won(v)}`).join(', '),basis=(r,a)=>!r.base||!a?'':R.bundle(r.name)?`서류에는 여러 보장을 더한 ${won(r.base)}`:`가입금액 ${won(r.base)}의 ${+(100*a/r.base).toFixed(2)}%`;
const DX=new Set(['협심증 등','협심증','뇌동맥류 등','뇌출혈','뇌경색','중증뇌경색','뇌졸중','급성심근경색','고액암','특정암','중증갑상선암','갑상선암']);
const HOW={ca_out:'가장 큰 금액을 적었습니다. 치료당 특약은 항암치료 1회 금액입니다.',drug:'가장 작은 금액과 가장 큰 금액을 적었습니다.',op_grade:'질병 수술 특약마다 가장 높은 종의 금액을 더했습니다.',op_n:'한 계약 안에서는 가장 큰 금액의 특약을 넣었습니다. 이름이 같은 갱신형과 비갱신형은 함께 지급되어 더했습니다.',op:'질병 수술 1회의 금액이고, 특약이 여러 개면 모두 더한 금액까지 적었습니다.',hosp:'질병 입원 특약을 더했습니다. 질병 특약이 없으면 상해 금액을 적었습니다.',silson:'입원 한도가 가장 큰 계약의 금액입니다.'};
for(const k of ['up1','up2','gen1','gen2'])HOW[k]=HOW.hosp; for(const k of ['bh_op','bh_main','circ_all','bh_out','carer','ward'])HOW[k]='한 계약 안에서는 가장 큰 금액 하나만 넣고, 계약끼리는 더했습니다.';
const HOW0='조건 없이 지급되는 특약을 더했습니다. 한 계약에 종류가 같은 특약이 여러 개면 가장 큰 금액 하나만 넣었습니다.',UP=' 치료마다 따로 나오는 특약은 한 해에 치료를 모두 받을 때의 금액을 넣었습니다.';
/* 한 번에 받지 않고 나누어 받는 특약: 서류의 금액은 모두 더한 것이다. 1 약관이나 이름에서 확인한 것, 2 이름으로 보아 그럴 수 있는 것 (매월 받는 금액을 그대로 적은 특약은 금액이 작아 가려진다) */
const drip=(r,c)=>!((+r.amt||0)>=1000)?0:R.rules(r,c).some(x=>String(x[1]).startsWith('나누어'))||/^삼성화재/.test(c.company)&&/소득보상금/.test(r.name)?1:/소득보상금|생활자금|재활자금|생활지원금/.test(r.name)?2:0,DRIP=['','여러 번 나누어 받는 금액을 모두 더한 것','나누어 받을 수 있어 약관 확인 필요'];
/* 치료마다 따로 나오는 특약에서 치료 한 가지에 받는 금액 「1,000만원」 「1,500만~3,000만원」 */
const each1=ev=>{const L=ev.q.map(q=>R.cut1(ev.one*q)),a=Math.min(...L),b=Math.max(...L);return a===b?won(b):won(a).replace(/원$/,'')+'~'+won(b)};
/* 병명으로 나눈 짝 진단비(pair): 진단마다 그 병을 보장하는 특약만 보이고, 항목을 눌렀을 때는 두 특약 옆에 병명을 적는다 */
/* 치료마다 따로 나오는 특약(ev.w): 항목을 눌렀을 때는 한 해의 금액(a)과 치료 한 가지의 금액(ev.one)을 함께, 청구 안내에서는 치료 한 가지의 금액을 준다 */
/* 금액 옆에 함께 알릴 지급 조건. 손해보험 5곳(삼성화재 · 현대해상 · DB손보 · KB손보 · 한화손보) 약관에서 확인한 것만 적는다.
   L = [{co,name,start,pd 상품 이름}] 그 보장에 드는 특약, on = 오늘 날짜 */
const CUT=new Set('ca,minor,meta,ca_op,target,chemo,radio,carbon,ca_main,ca_np,ca_sel,brain,heart,arr,bh_op,bh_main,circ_all,op_grade,op_n'.split(',')), WAIT=new Set('ca,meta,ca_op,target,chemo,radio,carbon,ca_main,ca_np,ca_sel,ca_out,meta_live'.split(',')), FULLPAY=/삭감\s*없|무삭감|감액\s*없|무감액/;
/* 입원 · 간병 · 질병 수술 · 통원 · 약제비는 1년 안 감액을 약관에서 본 보험사만 (DB손보 간편간병보험 81 · 88쪽, KB손보 간병인보험 203 · 210쪽, 현대해상 Hi2511 314 · 382 · 440 · 786쪽).
   라이나생명은 간병인 · 간호간병 · 병실료 · 질병 수술 · 통원 특약이 모두 1년 안에 절반이고 재해는 감액이 없다 (R01200 · R01202 · R02007 · R01168 · R01177). 신한라이프 질병 수술은 1년 안에 절반. 삼성생명 질병·재해수술보장특약ⅢUT (종합병원이상 · 상급종합병원 포함)도 1년 안에는 절반이고 재해는 감액이 없다 (2024 The간편한 다모은 건강보험 약관).
   한화생명 실속가득 · 시그니처 H통합보험의 재해통합치료보장특약과 수술보장특약(회당)은 지급기준표에 경과기간이 없어 감액이 없다 (2026-07 약관 438 · 716쪽, 2026-10 약관 1357 · 2055쪽).
   0 감액 없음, 1 가입 1년 안에는 절반, 2 첫 90일에는 10%까지 (현대해상 357~369쪽, KB손보 137~143쪽, DB손보 유사암 134쪽). 한화손보 암 치료비는 감액이 없다 (시그니처 여성 497~502쪽) */
const some=(k,r)=>r.co==='라이나생명'?/^(hosp|up1|up2|gen1|gen2|ward|carer|op|ca_out|bh_out)$/.test(k)&&!/상해|재해/.test(r.name):r.co==='신한라이프'&&k==='op'?/질병/.test(r.name):r.co==='삼성생명'&&k==='op'?/질병.*재해수술.*보장특약Ⅲ?UT/.test(r.name.replace(/\s/g,'')):/^(hosp|up1|up2|gen1|gen2|ward|carer)$/.test(k)?/질병/.test(r.name)&&/^(DB손보|KB손보|현대해상)$/.test(r.co)||/1년\s*50/.test(r.name):k==='op'?r.co==='현대해상'&&/질병/.test(r.name):/^(ca_out|drug)$/.test(k)&&r.co==='현대해상';
const hlw=r=>r.co==='한화생명'?R.hl(r.pf||r.pd,r.start):'', hlFull=(k,r)=>{if(k!=='op_grade')return false;const w=hlw(r);return w==='silsok'||w==='sig'&&/^상해/.test(r.name)};
const cutOf=(k,r)=>FULLPAY.test(r.name)||r.co==='한화손보'&&/^(ca_main|ca_np|radio)$/.test(k)||hlFull(k,r)||!CUT.has(k)&&!some(k,r)?0:/^(현대해상|KB손보)$/.test(r.co)&&/^(brain|heart|arr|bh_op|drug)$/.test(k)||r.co==='DB손보'&&k==='minor'?2:1;
const day=(s,y,d)=>new Date(Date.UTC(+s.slice(0,4)+y,s.slice(5,7)-1,+s.slice(8,10)+d)).toISOString().slice(0,10), kday=s=>`${+s.slice(0,4)}년 ${+s.slice(5,7)}월 ${+s.slice(8,10)}일`;
/* 오늘과 조회 기준일 가운데 늦은 날 */
const now=d=>{const t=new Date(),z=x=>String(x).padStart(2,'0'),a=`${t.getFullYear()}-${z(t.getMonth()+1)}-${z(t.getDate())}`,b=[].concat(d||'').map(z).join('-');return b>a?b:a};
/* 가입한 지 1년이 안 된 계약: 진단비 · 수술비 · 치료비가 절반만 나오는 특약이 많고, 암 보장은 계약일부터 90일이 지난 다음 날 시작된다 */
const jo=(t,a,b)=>{const c=t.replace(/[^가-힣]+$/,'').slice(-1).charCodeAt(0)-0xAC00;return t+(c>=0&&c%28?a:b)};
function fresh(L,on,cut,wait){ let low=0; const N=new Map(),W=new Map(),add=(M,c,s,d)=>{const o=M.get(c.co)||M.set(c.co,new Map()).get(c.co);o.set(s.slice(0,7),d)}; for(const c of L){const s=(c.start||'').slice(0,10);if(!/^\d{4}-\d\d-\d\d$/.test(s)||day(s,1,0)<=on)continue; const z=cut(c);if(z){add(N,c,s,'');if(z>1&&day(s,0,90)>on)low=1} if(wait(c)&&day(s,0,90)>on)add(W,c,s,day(s,0,90))}
  if(!N.size&&!W.size)return ''; const ms=o=>{let y='';return [...o.keys()].sort().map(m=>{const t=(m.slice(2,4)===y?'':m.slice(2,4)+'년 ')+ +m.slice(5)+'월';y=m.slice(2,4);return t}).join(' · ')};
  const by=new Map(); for(const [co,o] of W)for(const [m,d] of o)by.set(d,(by.get(d)||[]).concat(N.size?co:`${co}(${m.slice(2,4)}년 ${+m.slice(5)}월 가입)`)); const D=[...by].sort((a,b)=>a[0]<b[0]?-1:1),lone=N.size===1&&D.length===1&&[...N.values()][0].size===1&&N.has(D[0][1][0])&&D[0][1].length===1;
  const list=D.map(([d,S],i)=>`${(i?t=>t:t=>jo(t,'이','가'))([...new Set(S)].join(' · ')+(/\)$/.test(S[S.length-1])?' 계약':''))} ${kday(d)}`).join(', ');
  return N.size?`가입한 지 1년이 안 된 ${[...N].map(([co,o])=>`${co}(${ms(o)})`).join(' · ')} 특약은 ${low?'절반 이하로':'절반만'} 나올 수 있`+(lone?`고, 암 보장은 ${kday(D[0][0])}부터 시작됩니다.`:'습니다.'+(D.length?` 이 가운데 암 보장은 ${list}부터 시작됩니다.`:'')):`암 보장은 ${list}부터 시작됩니다.` }
/* 갑상선암을 일반암으로 지급하는 옛 특약: AIA생명(옛 AIG생명)이 2005년 6월 ~ 2006년 3월에 판 암 특약 (약관 별표의 암 분류표에 C73이 들어 있다) */
const thyroid=r=>/^AI[AG]생명$/.test(r.co)&&/^(일반암진단|소액암)$/.test(r.name)&&r.start>='2005-06'&&r.start<'2006-04', THY=c=>`갑상선암은 ${c}에서 유사암이 아니라 일반암 진단비로 지급됩니다.`;
const thyroidOf=D=>{const c=[...new Set(D.contracts.flatMap(c=>c.riders.some(r=>thyroid({co:c.company,name:r.name,start:c.start||''}))?[c.company]:[]))].join(' · ');return c?THY(c):''};
/* 생명보험사 약관(2026-12-31 확인)에서 병이나 치료에 따라 금액이 달라지는 특약: [보장, 보험사, 특약 이름, 적을 말, 가입하고 몇 년 안에만 적을지, 상품 이름]
   라이나생명 심뇌혈관질환수술Ⅱ (R01159) · 통합암진단 (R01146) · 브레인케어 장기요양 (R02736~) / 교보생명 뇌심질환수술보장 (2024.5) · 소액암진단특약 (2021 · 2023 · 2026) · 암보험 주계약 / 신한라이프 고액.특정암 · 생활비 (2016.3 약관 48 · 123쪽) · 남녀특정암[기본] · 암주요치료비(치료별) (2026.1 약관 4131쪽) / AIA생명 건강+ 암보험 (2024.10 약관 219 · 244쪽) */
const SAY=[[['bh_op'],'라이나생명',/심뇌혈관질환수술/,'스텐트처럼 열지 않고 하는 시술이면 절반만 나옵니다.'],[['bh_op'],'교보생명',/뇌심질환수술보장/,'뇌심질환 수술보장 특약은 열어서 하는 수술의 금액입니다. 스텐트 같은 시술이면 10분의 1이 나옵니다.'],
 [['ca'],'라이나생명',/통합암진단/,'통합암 진단 특약은 유방암, 여성생식기암, 방광암이면 절반만 나옵니다.'],[['ca'],'신한라이프',/^고액\.?특정암진단특약|생활비주는암보험/,'고액 · 특정암 특약과 매월 나오는 생활비는 유방암, 전립선암이면 나오지 않습니다. 백혈병, 뇌암 같은 고액암이면 고액 · 특정암 특약에서 두 배가 나옵니다.'],[['ca'],'신한라이프',/남녀특정암/,'남녀특정암 특약은 가입하고 2년 안에는 절반, 4년 안에는 75%만 나올 수 있습니다.',4],
 [['ca'],'교보생명',/^주계약$/,'암보험 주계약은 전립선암과 초기 유방암(2cm 이하)이면 일반암이 아니라 소액암 금액으로 나옵니다.',0,/암보험/],[['minor'],'교보생명',/^소액암/,'소액암 특약은 갑상선암, 초기 유방암, 전립선암처럼 암 종류마다 금액이 다릅니다. 가장 큰 금액을 적었습니다.'],
 [['ca_main','ca_np'],'신한라이프',/암주요치료비특약.*치료별연간1회/,'같은 해에 항암약물과 항암방사선 치료를 모두 받으면 한 번 더 나옵니다.'],[['ca_main'],'AIA생명',/^일반암직접치료/,'일반암직접치료 특약은 유방암이나 전립선암을 치료할 때는 나오지 않습니다.'],[['dementia'],'라이나생명',/장기요양[1-5]등급/,'판정받은 등급의 특약에서만 나옵니다. 가장 큰 금액을 적었습니다.'],
 /* 한화생명 (2026-12-31 저녁, 약관 4권): 암진단보장특약은 「암(유방암, 전립선암, 기타피부암, 갑상선암, 대장점막내암 제외)」, 소액암진단보장특약은 「유방암, 전립선암, 초기 이외의 갑상선암」
    (The H 1043 · 738쪽, 실속가득 562 · 424쪽, 시그니처 1848 · 1341쪽). 뇌심H건강보험은 주요치료(수술)(연1회) 245쪽 + 회당주는 수술 305 · 319쪽 (관혈 100%, 비관혈 30%). 맨 끝 = 약관을 읽은 판 (rules.js HLP) */
 [['ca'],'한화생명',/^(유병자)?암진단$/,'한화생명 암 진단 특약은 유방암, 전립선암이면 나오지 않습니다. 소액암 진단 특약에 가입했으면 거기서 나옵니다.',0,null,['theh','silsok','sig']],
 [['minor'],'한화생명',/^소액암진단$/,'한화생명 소액암 진단 특약은 유방암, 전립선암, 갑상선암(초기 제외)에 나옵니다. 제자리암, 경계성종양에는 나오지 않을 수 있습니다.',0,null,['theh','silsok','sig']],
 [['bh_op'],'한화생명',/^(뇌혈관질환|허혈성심장질환)수술$/,'1년에 한 번 나오는 주요치료 특약과 수술할 때마다 나오는 특약을 더한 금액일 수 있습니다. 수술할 때마다 나오는 특약은 스텐트 같은 시술이면 30%만 나옵니다.',0,null,['noesim']]];
/* 그 보험사의 특약 아래에 적을 말. L = 한 보험사의 특약 */
const says=(k,L,on)=>SAY.filter(([ks,c1,nm,,late,pd,hw])=>ks.includes(k)&&L.some(r=>r.co===c1&&nm.test(r.name.replace(/\s/g,''))&&(!pd||pd.test(String(r.pd||'').replace(/\s/g,'')))&&(!late||r.start&&day(r.start,late,0)>on)&&(!hw||hw.includes(R.hl(r.pf||r.pd,r.start))))).map(x=>x[3]);
/* 창 위쪽에 적을 말 */
function tips(k,L,on){ const q=[],co=f=>[...new Set(L.filter(f).map(r=>r.co))].join(' · ');
  if(k==='ca'||k==='minor'){const c=co(thyroid);if(c)q.push(THY(c))}
  if(k==='chemo'||k==='radio'){const c=co(r=>/^(DB손보|라이나생명|예별손보)$/.test(r.co)&&/항암방사선[,.·ㆍ/ ]*약물/.test(r.name));if(c)q.push(`${c} 특약은 항암방사선과 항암약물 가운데 먼저 받은 치료에 한 번만 나옵니다.`)}
  if(k==='carer'&&L.length)q.push('간병비를 하루 7만원보다 적게 쓰면 절반만 나올 수 있습니다.');
  q.push(fresh(L,on,r=>cutOf(k,r),()=>WAIT.has(k))); return q.filter(Boolean) }
/* 청구 안내의 한 줄을 눌렀을 때: 진단 · 치료 줄에만 적는다 (유사암은 90일을 기다리지 않는다) */
const claimTip=(rep,key,I,on)=>{ if(key[0]!=='d')return ''; const ca=/^암/.test(rep.dis[parseInt(key.slice(2))][0]);      // 암 특약이 없는 고객은 첫 줄이 뇌출혈이라 번호로 가리지 않는다
  return fresh([...I.cos].flatMap(([c,A])=>A.map(r=>({co:sh(c),name:r.r.name,start:rep.D.contracts[r.ci].start}))),on,r=>/통원|약제/.test(I.t)||FULLPAY.test(r.name)?0:!ca&&/^(현대해상|KB손보)$/.test(r.co)?2:1,()=>ca&&!I.t.includes('유사암')) };
/* 종이에 적을 같은 말: 계약 표에 가입한 때가 적혀 있어 보험사 이름은 다시 적지 않는다. 33가지 보장에 드는 특약이 있는 계약만 본다 */
function young(rep,on){ let cut=0,wait=0,low=0; for(const k of new Set([...CUT,...WAIT]))for(const [co,e] of Object.entries(rep.M[k]||{}))for(const q of e.r){const s=(rep.D.contracts[q.ci].start||'').slice(0,10);if(!/^\d{4}-\d\d-\d\d$/.test(s)||day(s,1,0)<=on)continue;const z=CUT.has(k)?cutOf(k,{co,name:q.r.name,start:s,pf:rep.D.contracts[q.ci].product}):0;if(z)cut=1;if(z>1&&day(s,0,90)>on)low=1;if(WAIT.has(k)&&day(s,0,90)>on)wait=1}
  return cut?'가입한 지 1년이 안 된 계약은 진단비 · 수술비가 '+(low?'절반 이하로':'절반만')+' 지급될 수 있'+(wait?'고, 암 보장은 가입하고 90일이 지나야 시작됩니다.':'습니다.'):wait?'새로 가입한 계약의 암 보장은 가입하고 90일이 지나야 시작됩니다.':'' }
function inside(rep,key){ const kd=key[0],x=key.slice(2),{D,M}=rep,cos=new Map(),put=(ci,r,w,u,a,ev,pr,hu,own)=>{const co=D.contracts[ci].company,L=cos.get(co)||cos.set(co,[]).get(co),h=own===undefined?L.find(q=>q.r===r&&q.own===undefined):L.find(q=>q.r===r&&q.own!==undefined&&q.w.join()===(w||''));if(h&&own!==undefined)h.u=h.u||u;else if(!h){const pk=a===undefined?null:R.unpack(r,D.contracts[ci]);L.push(Object.assign({ci,r,w:w?[w]:[],u,a:a===undefined?+r.amt||0:a},ev&&ev.w?{ev}:{},pr?{pr}:{},hu?{hu}:{},pk?{pk}:{},own===undefined?{}:{own}))}else if(h.pr&&w&&h.w.includes(w)){h.a+=a;h.u=h.u||u}else if(h.pk){h.u=h.u||u;if(!w&&h.w.length){h.w=[];h.a=a}}else{if(w&&!h.w.includes(w)){h.w.push(w);h.s=(h.s||h.a)+(a===undefined?0:a);if(Math.abs(h.s-(+r.amt||0))<.5)h.a=h.s}h.u=h.u||u}};
  const from=P=>{for(const [k,f] of P)for(const e of Object.values(M[k]||{}))for(const q of e.r){const w=q.pair||q.lim;if(f(w))put(q.ci,q.r,DX.has(w)?w+' 진단 시':w,q.top,kd==='d'&&q.ev?q.ev.one:q.a,q.ev,q.pair,kd==='k'&&q.hurt?'상해 '+R.SIDE[x]+' 시':'',q.own)}}; let t='',how='';
  if(kd==='k'){from([[x,()=>true]]);t=`${R.NO[x]} ${R.NAME[x]}`;how=(HOW[x]||HOW0)+(Object.values(M[x]||{}).some(e=>e.up)?UP:'')}
  else if(kd==='d'){const [i,j]=x.split('.').map(Number),b=rep.dis[i];if(j===undefined){from(b[5]);t=b[1]}else{from(b[4][j][3]);t=b[4][j][0]}}
  else if(kd==='e'){const b=rep.ev[+x];t=b[1];for(const {ci,r} of b[4])put(ci,r,'',true)}
  else {const b=rep.list[+x],at=new Map();D.contracts.forEach((c,ci)=>c.riders.forEach(r=>at.set(r,ci)));t=b.t;how=b.hold?'지급 조건을 약관에서 확인해야 하는 특약입니다.':'';for(const p of b.p)for(const r of p.rs)put(at.get(r),r,'',true)}
  return {t,how,cos} }

function build(doc,today){ const errs=[],o=R.run(doc),D=o.D,M=o.M,CS=contracts(D,today||[2026,12]),dis=disease(D,M,errs),[ev,sm]=events(D,M),oth=others(D,M,ev,o.sums),REN=renew(CS),share=[['암 진단비','ca',[]],['뇌출혈 진단비','brain',['뇌졸중','뇌출혈']],['급성심근경색 진단비','heart',['급성심근경색']]].map(([n,k,ks])=>[n,...fixedRen(D,k,ks)]);
  const prem=sum(CS.filter(c=>!c.c.paid_up).map(c=>c.prem||0)),cos=[...new Set(CS.map(c=>c.co))].sort(cmp);
  if(oth.lost.length)errs.push(`보고서에 적히지 않은 특약이 ${oth.lost.length}개 있습니다.`);
  return {D,M,skip:o.skip,hold:o.hold,rest:o.rest,CS,dis,ev,list:oth.list,where:oth.where,lost:oth.lost,sum:sm,REN,share,prem,cos,errs} }
/* 약관의 비율로 나눈 특약: 무엇에 얼마가 나오는지 한 문장으로. L = 규칙이 나눈 줄, a = 서류의 금액 */
const shares=(L,a)=>{const T=L.filter(x=>x[5]!==undefined),mon=(v,w)=>w===R.MONTH3?`매월 ${won(v)}씩 3년`:/^매월/.test(w||'')?w.replace(/ 지급$/,''):'',one=([k,,v,w])=>mon(v,w)||`${w?sh(w):R.NAME[k]} ${won(v)}`;
  if(T.length>1&&T.every(x=>x[3]&&x[0]===T[0][0]&&Math.abs(x[2]-a)<.05))return T.map((x,i)=>i<T.length-1?jo(sh(x[3]),'이나','나'):sh(x[3])).join(' ')+'일 때 나오는 금액입니다.';      // 금액은 서류와 같고 때만 둘 이상인 특약
  if(T.length>1)return '약관대로 나누면 '+T.map(one).join(', ')+'입니다.';const x=T[0];return !x?'':mon(x[2],x[3])?mon(x[2],x[3])+' 동안 나오는 금액입니다.':Math.abs(x[2]-a)>2?`약관의 비율로 계산하면 ${one(x)}입니다.`:''};
return {build,inside,tips,says,shares,thyroidOf,claimTip,young,now,EVERY,each1,drip,DRIP,parted,basis,contracts,pills,total,parts,fm,won,rng,isRen,lab,sh,TEL,FULL,ORDER,GROUP5,IN5,round,pname,rname,tidy,noname,plain,cmp} })();
if(typeof module!=='undefined')module.exports=Report;
