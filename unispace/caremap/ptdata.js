/* 발표 화면과 제안서에 들어갈 자료. 계약 하나마다 「핵심 보장에 무엇을 얼마」(core), 「어떤 일이 생기면 얼마」(pay), 「주는 보장 전부」(ben)를 따로 구해 두어,
   화면에서 계약을 빼고 넣을 때마다 바로 더할 수 있게 한다. 새 상품과 더한 특약은 서류의 특약 줄과 같은 모양으로 바꾸어, 지금 계약과 똑같은 규칙과 계산을 거친다. */
const PtData=(()=>{
'use strict';
const R=typeof Rules!=='undefined'?Rules:require('./rules.js'), RP=typeof Report!=='undefined'?Report:require('./report.js');
const GROUP=['실손의료비','사망','후유장해','진단비','수술 · 치료비','입원 · 간병','배상 · 벌금 · 비용','그 밖의 보장'];
const PAYNAME={ca_dx:[3,'암 진단비'],minor:[3,'유사암 진단비'],b_hem:[3,'뇌출혈 진단비'],b_inf:[3,'뇌경색 진단비'],b_etc:[3,'뇌동맥류 등 뇌혈관질환 진단비'],h_ami:[3,'급성심근경색 진단비'],h_ang:[3,'협심증 등 심장질환 진단비'],arr:[3,'심장질환(부정맥) 진단비'],
 ca_op:[4,'암 수술비 (1회)'],target:[4,'표적항암 치료비'],ca_main:[4,'암 주요치료비 (한 해 최대)'],ca_np:[4,'비급여(하이클래스) 암 치료비 (한 해 최대)'],bh_main:[4,'뇌심(순환계) 주요치료비 (한 해 최대)'],op_grade:[4,'종수술비 (최고액)'],op_n:[4,'N대 수술비 (최고액)'],
 d_ill:[5,'질병 입원일당 (1일)'],d_ca:[5,'암 입원일당 (1일)'],d_carer:[5,'간병인사용 입원일당 (1일)'],d_ward:[5,'간호간병통합병동 입원일당 (1일)']};
const STDNAME={'상해사망':'상해 사망','상해사망(유병자)':'상해 사망','질병사망':'질병 사망','질병사망(유병자)':'질병 사망','암사망':'암 사망','교통상해사망':'교통상해 사망','대중교통상해사망':'대중교통 이용 중 상해 사망','상해후유장해':'상해 후유장해 (3% 이상)','질병후유장해':'질병 후유장해 (3% 이상)','교통상해후유장해':'교통상해 후유장해 (3% 이상)',
 '골절진단':'골절 진단비','화상진단':'화상 진단비','중대화상진단':'중대한 화상 진단비','치매진단':'치매 진단비','고액암진단':'고액암 진단비','상해수술':'상해 수술비 (1회)','상해수술(유병자)':'상해 수술비 (1회)','질병수술':'질병 수술비 (1회)','질병수술(유병자)':'질병 수술비 (1회)','골절수술':'골절 수술비','화상수술':'화상 수술비','인공관절수술':'인공관절 수술비',
 '상해입원일당':'상해 입원일당 (1일)','질병입원일당':'질병 입원일당 (1일)','암입원일당':'암 입원일당 (1일)','상해중환자실입원일당':'상해 중환자실 입원일당 (1일)','질병중환자실입원일당':'질병 중환자실 입원일당 (1일)','교통상해입원일당':'교통상해 입원일당 (1일)','종합병원이하 상해입원일당':'종합병원 상해 입원일당 (1일)','종합병원이하 질병입원일당':'종합병원 질병 입원일당 (1일)','상급종합병원 상해입원일당':'상급종합병원 상해 입원일당 (1일)','상급종합병원 질병입원일당':'상급종합병원 질병 입원일당 (1일)','상해장기입원비':'상해 장기입원비',
 '뇌혈관질환수술':'뇌혈관질환 수술비','허혈성심장질환수술':'허혈성심장질환 수술비','자동차사고부상위로금':'자동차사고 부상 치료비','응급치료':'응급실 내원비','깁스치료':'깁스 치료비','교통사고 벌금(대인)':'교통사고 벌금 (대인)','교통사고 벌금(대물)':'교통사고 벌금 (대물)','화재벌금담보':'화재 벌금','업무상과실 중과실치사상 벌금':'업무상과실 · 중과실치사상 벌금','과실치사상 벌금':'과실치사상 벌금','가족생활배상책임':'가족생활 배상책임','교통사고처리지원금':'교통사고 처리지원금','교통사고 처리지원금(6주미만 진단)':'교통사고 처리지원금 (6주 미만 진단)','자동차사고 변호사선임비용':'자동차사고 변호사 선임비용','민사소송법률비용':'민사소송 법률비용','암통원':'암 통원비 (1회)','간병인상해입원일당':'간병인사용 상해 입원일당 (1일)','상해 간호·간병통합서비스사용일당':'간호간병통합병동 상해 입원일당 (1일)','중대골절진단':'중대골절 진단비'};
/* 상품마다 특약 이름이 달라도 같은 항목이면 같은 보장으로 견주는 것 (조건 없이 나올 때만) */
const ITEM={meta:[3,'전이암 진단비'],chemo:[4,'항암약물 치료비'],radio:[4,'항암방사선 치료비'],carbon:[4,'항암 중입자 치료비'],ca_sel:[4,'선별급여 암 치료비 (연 1회)'],ca_out:[5,'암 통원비 (1회)'],meta_live:[4,'전이암 생활비 (매월)'],circ_all:[4,'순환계질환 통합치료비'],bh_out:[5,'뇌 · 심장 통원비 (1회)']};
const OWN=/^(기타|특정|고액항암|항암방사선|뇌질환통원|심장질환통원|질병통원|상해통원|장기간병|보철|치과|상해종수술|질병종수술|중증질환)/;      // 서로 다른 특약을 묶어 둔 분류는 특약 이름으로 적는다
const CALL=[[/상급종합.*통합암직접치료/,'상급종합병원 암 직접치료비 (암 한 종류)',1],[/피부암직접치료/,'갑상선암 · 기타피부암 직접치료비',1],[/하이클래스.*심뇌혈관/,'하이클래스 뇌심 주요치료비'],[/제자리암.*경계성종양.*수술/,'제자리암 · 경계성종양 수술비'],[/통합전이암(?!.*치료)/,'전이암 진단비']];      // [이름에 든 말, 적을 이름, 1 = 여러 특약이라도 한 번에 하나만 지급]
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), r2=v=>Math.round(v*100)/100, two=v=>String(v).padStart(2,'0');
const group=t=>{for(const [g,w] of [[1,/사망/],[2,/후유장해/],[3,/진단/],[6,/배상|벌금|처리지원금|변호사|법률/],[5,/입원|간병|간호|통원|내원/],[4,/수술|치료|산정특례/]])if(w.test(t))return g;return 7};
const SIM=['ca_op','target','ca_main','ca_np','bh_main','arr'], BR={'':['hem','inf','etc'],'뇌졸중':['hem','inf'],'뇌출혈':['hem'],'뇌경색':['inf']}, HE={'':['ami','ang'],'급성심근경색':['ami'],'협심증':['ang']};

/* 주요치료비는 치료마다 따로 나오는 특약이 있어, 한 해에 모두 받을 때의 금액(ca_main) 말고도 상황마다 받는 치료로 나오는 금액을 따로 구해 둔다 (「ca_main@y1」)
   op 수술 · y1 수술과 항암약물을 받은 해 · y2 그다음 해의 항암약물 · rx 비급여 항암약물 · rt 혈전용해 */
const CURE={ca_main:{op:['수술'],y1:['수술','항암약물'],y2:['항암약물']},ca_np:{rx:['항암약물']},bh_main:{op:['수술'],rt:['혈전용해']}};
/* 계약 하나에서 상황별로 나오는 금액(만원). 조건이 붙은 특약은 합계에 넣지 않고 cond 에 따로 적는다 */
function pay(c){ const best=new Map(),cond=[],year={},put=(k,key,a)=>{const m=k+'\u0001'+key;if(a>(best.get(m)||0))best.set(m,a)};
  for(const r of c.riders){ if((r.name+r.std).includes('반려동물'))continue;
    for(const [it,key,a,lim,ev] of R.rules(r,c)){ const hurt=r.std.includes('상해');
      if(CURE[it]){ if(!lim){const y=year[it]||(year[it]=new Map());if(a>((y.get(key)||{}).a||0))y.set(key,{ci:0,key,a,ev,once:/최초1회/.test(r.name.replace(/\s/g,''))})} if(lim.startsWith('중대한'))cond.push({it,why:lim.replace(' 진단 시','').replace(' 시',''),amt:a}); continue }
      if(it==='ca'&&!lim)put('ca_dx',key,a); else if(it==='brain')for(const k of BR[lim]||[])put('b_'+k,key,a); else if(it==='heart')for(const k of HE[lim]||[])put('h_'+k,key,a);
      else if(SIM.includes(it)&&!lim)put(it,key,a); else if(it==='carer'&&!lim&&!hurt)put('d_carer',key,a); else if(it==='ward'&&!lim&&!hurt)put('d_ward',key,a);
      if(lim.startsWith('중대한'))cond.push({it,why:lim.replace(' 진단 시','').replace(' 시',''),amt:a}) }
    if(r.std==='암입원일당')put('d_ca',r.name,+r.amt||0); if(r.std==='질병입원일당'&&!R.rules(r,c).some(x=>x[3]===R.LATER))put('d_ill',r.name,+r.amt||0) }
  const o={}; for(const [m,a] of best){const k=m.split('\u0001')[0];o[k]=(o[k]||0)+a}
  for(const it in year){const V=[...year[it].values()];o[it]=R.addUp(V);for(const s in CURE[it]){const v=R.addUp(s==='y2'?V.filter(x=>!x.once):V,0,CURE[it][s]);if(v)o[it+'@'+s]=v}} return [o,cond] }
function core(M){ const o={}; for(const [k] of R.ITEMS)for(const e of Object.values(M[k]||{})){ const lim=e.mark==='lim'; o[k]={st:lim?'part':'full',amt:e.hi,lim:lim?e.lim:''}; if(k==='silson')o[k].gen=e.gen;
    if((k==='brain'||k==='heart')&&lim)o[k].kinds=Object.keys(e.kinds).length?e.kinds:{[e.lim.replace(' 진단 시','')]:e.hi} } return o }
/* 계약 하나가 주는 보장 전부. 계약을 뺄 때 무엇이 얼마나 줄어드는지 빠짐없이 적으려고 핵심 보장이 아닌 특약까지 모두 담는다 */
function benefits(c,p,co,M){ const own=k=>{const e=Object.values(M[k]||{})[0];return e&&!e.mark?e.hi:0}, o={},put=(key,g,t,a)=>{if(a)o[key]=[g,t,has(o,key)?r2(o[key][2]+a):a]};
  for(const k in PAYNAME)put(k,...PAYNAME[k],k==='minor'||k==='op_grade'||k==='op_n'?(co[k]&&co[k].st==='full'?co[k].amt:0):p[k]);
  for(const k in ITEM)put('i:'+k,...ITEM[k],own(k)); /* 실손은 세대마다 따로 견준다 (1세대를 해지하고 5세대에 들면 1세대가 없어진 것). 다친 것만 · 아픈 것만 보장하는 실손은 금액으로 견준다 */
  if(co.silson){if(co.silson.st==='part')o['silson:'+co.silson.lim]=[0,co.silson.lim.replace(/만$/,'')+' (실손)',co.silson.amt];else for(const g of new Set(co.silson.gen))o['silson:'+g]=[0,`실손의료비 (${g}세대)`,0]}
  const ci=R.ciAmt(c),best=new Map();
  for(const r of c.riders){ let a=+r.amt||0; const sd=r.std,got=R.rules(r,c);
    if(ci&&a===ci&&(has(R.CIMAP,sd)||sd==='중대화상진단')){o.ci=[3,'CI보험 진단 · 수술 (중대한 암 · 뇌졸중 등)',a];continue}
    if(/의료비|처방조제/.test(sd)&&r.kind==='실손'&&!sd.includes('반려'))continue; if(got.length&&got[0][0]==='sum')continue; if(got.some(([it,,,lim])=>ITEM[it]&&!lim&&own(it)))continue;
    if(got.some(([it,,,lim])=>(['ca','minor','arr','ca_op','target','ca_main','ca_np','bh_main','op_grade','op_n'].includes(it)&&!lim)||((it==='brain'||it==='heart')&&['','뇌졸중','뇌출혈','뇌경색','급성심근경색'].includes(lim))||((it==='carer'||it==='ward')&&!lim&&!sd.includes('상해'))))continue;
    const trm=got.find(x=>x[5]!==undefined&&x[3]&&R.NAME[x[0]]),late=!!trm&&trm[3]===R.LATER; if(sd==='질병입원일당'&&!late||sd==='암입원일당')continue; const call=CALL.find(([w])=>w.test(r.name)); if(call&&call[2]){best.set(call[1],Math.max(best.get(call[1])||0,a));continue}
    const m=/^(상해|질병|교통상해)(\d+)%이상후유장해$/.exec(sd), z=got.find(x=>x[3]&&R.NAME[x[0]]), t=call?call[1]:late?STDNAME[sd].replace(' (1일)','')+` (${trm[3]})`:trm&&(OWN.test(sd)||!has(STDNAME,sd))?`${R.NAME[trm[0]]} (${trm[3]})`:OWN.test(sd)?RP.tidy(RP.rname(r,c)):STDNAME[sd]||(m&&`${m[1]} ${m[2]}% 이상 후유장해`)||(z?`${R.NAME[z[0]]} (${z[3]})`:sd);
    if(trm&&t.endsWith(`(${trm[3]})`))a=trm[2];      // 약관의 비율로 나눈 금액
    if(sd==='응급치료'){best.set(t,Math.max(best.get(t)||0,a));continue} put('s:'+t,group(t),t,a) }
  for(const [t,a] of best)put('s:'+t,group(t),t,a); return o }

/* 담당자가 적은 특약 -> 서류의 특약 줄. [적을 이름, 서류의 보장 분류, 묶음키], 질병 · 상해 짝이 있는 것은 둘째 줄이 상해 */
const DAY=' 입원일당', MAKE={ca:['암진단'],minor:['소액암진단(유사암진단)'],meta:['암진단'],ca_op:['암수술'],target:['고액항암치료비'],chemo:['항암방사선약물치료비'],radio:['항암방사선약물치료비'],carbon:['고액항암치료비'],ca_out:['암통원'],meta_live:['특정암진단'],brain:['뇌혈관질환진단'],heart:['허혈성심장질환진단'],arr:['특정질병진단'],op_n:['특정질병수술'],dementia:['장기간병요양진단(1,2,3,4급)'],
 bh_op:[['뇌혈관질환 수술비','뇌혈관질환수술','수술|뇌|적은'],['허혈성심장질환 수술비','허혈성심장질환수술','수술|허|적은']],bh_out:[['뇌혈관질환 통원비','뇌질환통원','통원'],['심장질환 통원비','심장질환통원','통원']],
 op_grade:[['종수술비','질병종수술','질병|종']],silson:[['실손의료비 (입원)','상해+질병(전체상해 및 전체질병을 포괄)입원의료비','']]};
const PAIR={op:[['질병 수술비','질병수술','질병|수술'],['상해 수술비','상해수술','상해|수술']],hosp:[['질병'+DAY,'질병입원일당','질병|입원'],['상해'+DAY,'상해입원일당','상해|입원']],
 carer:[['간병인사용'+DAY+' (질병)','간병인질병입원일당','간병인'],['간병인사용'+DAY+' (상해)','간병인상해입원일당','간병인']],ward:[['간호간병통합병동'+DAY+' (질병)','질병 간호·간병통합서비스사용일당','간호간병'],['간호간병통합병동'+DAY+' (상해)','상해 간호·간병통합서비스사용일당','간호간병']]};
for(const [k,h,n] of [['up1','상급종합병원','1인실'],['up2','상급종합병원','2~3인실'],['gen1','종합병원','1인실'],['gen2','종합병원','2~3인실']])PAIR[k]=['질병','상해'].map(w=>[`${h} ${n}${DAY} (${w})`,(h==='종합병원'?'종합병원이하':h)+` ${w}입원일당`,w]);
const flat=t=>String(t).replace(/[\s·・,()~\-]/g,''), KEYOF={}, STDOF={};
R.ITEMS.forEach(([k,,t])=>KEYOF[flat(t)]=k); for(const k in PAYNAME)if(R.NAME[k])KEYOF[flat(PAYNAME[k][1])]=k; for(const k in ITEM)KEYOF[flat(ITEM[k][1])]=k; for(const [t,k] of [['암 주요치료비','ca_main'],['비급여(하이클래스) 암 치료비','ca_np'],['뇌심(순환계) 주요치료비','bh_main']])KEYOF[flat(t+' (연 1회)')]=k;      // 앞서 저장한 자료의 이름
  for(const s in STDNAME)if(!STDOF[flat(STDNAME[s])])STDOF[flat(STDNAME[s])]=s; Object.assign(STDOF,{[flat(PAYNAME.d_ill[1])]:'질병입원일당',[flat(PAYNAME.d_ca[1])]:'암입원일당'});
/* cov: {항목: 만원} · ill: {항목: 1} 질병만 (주요치료비는 「치료마다 따로」: 적은 금액이 치료 한 가지의 것) · more: [[보장 이름, 만원]] 33가지 밖의 보장 */
function riders(cov,ill,more){ const o=[],put=(key,[t,std,own],a,kind)=>o.push(Object.assign({no:0,kind:kind||'정액',name:t,std,amt:a,key,own,typed:true},R.MAIN.has(key)&&ill&&ill[key]?{each:1}:{}));
  const item=(k,a)=>{ if(!(a>0))return; if(PAIR[k]){PAIR[k].slice(0,ill&&ill[k]?1:2).forEach(x=>put(k,x,a));return} const m=MAKE[k]; if(k==='silson')put(k,m[0],5000,'실손'); else if(m&&Array.isArray(m[0]))m.forEach(x=>put(k,x,a)); else put(k,[R.NAME[k],m?m[0]:'기타 인보험(정액)담보','적은 특약'],a) };
  for(const [k] of R.ITEMS)item(k,+(cov||{})[k]||0);
  for(const [t0,a0] of more||[]){ const t=String(t0||'').trim(),a=+a0||0,f=flat(t); if(!t||!a)continue; const sd=STDOF[f]||(KEYOF[f]?'':stdOf(t)); if(sd)o.push({no:0,kind:'정액',name:t,std:sd,amt:a,typed:true}); else if(KEYOF[f])item(KEYOF[f],a); else o.push({no:0,kind:'정액',name:t,std:'기타 인보험(정액)담보',amt:a,typed:true}) }
  return o }
/* 새 상품 -> 서류의 계약과 같은 모양 */
const after=([ty,tm])=>tm===12?[ty+1,1]:[ty,tm+1];
function contract(p,today){ if(p.riders)return Object.assign({company:'신규',insurer:p.co||'',page:0,paid_up:false,no_premium:false},p); const [y,m]=after(today),d=`${y}-${two(m)}-01`;
  return {company:p.company||'신규',insurer:p.company||p.co||'',product:p.name||'새 상품',start:d,period:`${d}~${p.end==='종신'?'9999-12-31':`${y+100}-${two(m)}-01`}`,pay:`월납/${+p.years||20}년/${p.end||''}만기`,premium:+p.prem||0,page:0,paid_up:false,no_premium:false,renew:!!p.renew,riders:riders(p.cov||p.core,p.ill,p.more)} }
/* 계약에서 특약을 뺀 모습. 세부 금액을 더해 한 번 더 적은 줄은 세부 특약을 하나라도 빼면 같이 뺀다 */
function cut(c,m){ const off=new Set(m.off||[]),gone=c.riders.filter(r=>off.has(r.name)&&!R.isSum(r,c)).map(r=>R.bare(r.name)); return Object.assign({},c,m.prem>0?{premium:+m.prem,no_premium:false}:{},{riders:c.riders.filter(r=>!off.has(r.name)&&!(gone.length&&R.isSum(r,c)&&gone.includes(r.name.replace(/\s/g,''))))}) }
const used=m=>!!m&&((m.off||[]).length>0||Object.values(m.add||{}).some(a=>+a>0)||(m.more||[]).some(x=>x[0]&&+x[1]>0)||m.prem>0);

/* doc: 읽은 서류 · rep: Report.build 결과 · o = {today:[년,월], prods:[새 상품], plans:[{id,name,out,add,mod}]}
   mod = {계약 번호: {off:[뺄 특약 이름], add:{항목:만원}, ill, more, prem: 보험사에 확인한 새 보험료}} -> 「번호@플랜」 = 뺀 뒤의 계약, 「번호+플랜」 = 더한 특약 */
function make(doc,rep,o){ const [ty,tm]=o.today,by=tm===12?ty+1:ty,bm=tm===12?1:tm+1, ym=(y,m)=>y+'.'+two(m);      // 남은 납입 기간은 다음 달부터 센다
  const one=c=>{const q=R.run({contracts:[c]}),cc=q.D.contracts[0],k=core(q.M),[p,cond]=pay(cc);return {cc,core:k,pay:p,cond,ben:benefits(cc,p,k,q.M),rk:cc.riders.map(x=>(R.rules(x,cc).find(g=>R.CORE.includes(g[0]))||[''])[0])}};
  const left=c=>{const m=/\/(\d+)년\//.exec(c.pay||'');return c.paid_up||!m?0:Math.max(0,(+c.start.slice(0,4)+ +m[1]-by)*12+(+c.start.slice(5,7)-bm))};
  const src={},L=rep.CS.map((s,i)=>{ const c=doc.contracts[i],x=one(c),mo=left(c),gen=x.core.silson&&x.core.silson.gen, ci=x.cond.length>0;
    const sub=[gen?gen.join(' · ')+'세대 실손의료비 포함':'',c.paid_up?'보험료 납입 완료':mo&&mo<=36?s.payend.replace('.','년 ').replace(/ 0?(\d+)$/,' $1월')+' 납입 완료 예정':'',ci?'CI보험':''].filter(Boolean).join(' · ');
    src[i]=c; return {id:String(i),new:false,co:s.co,name:s.name,kind:s.kind,prem:c.premium||0,paid:!!c.paid_up,na:!!c.no_premium,start:s.start,end:s.end,payend:s.payend,months:mo,n:c.riders.length,ren:s.whole?s.n:s.ren.length,core:x.core,pay:x.pay,cond:x.cond,sub,rk:x.rk,ben:x.ben} });
  for(const p of o.prods||[]){ const c=contract(p,o.today),s=RP.contracts(R.run({contracts:[c]}).D,o.today)[0],x=one(c),end=p.riders?s.end:p.end||''; src[p.id]=c;
    L.push({id:p.id,new:true,co:p.co||'신규 가입',name:p.product||p.name||'새 상품',kind:s.kind,prem:c.premium||0,paid:false,start:s.start,end,payend:s.payend,months:left(c),n:c.riders.length,ren:s.whole?s.n:s.ren.length,core:x.core,pay:x.pay,cond:x.cond,sub:p.sub||[p.co,!p.riders&&end&&(end==='종신'?'종신 보장':end+' 만기')].filter(Boolean).join(' · '),rk:x.rk,ben:x.ben}) }
  for(const p of o.plans||[])for(const i in p.mod||{}){ const m=p.mod[i],c=src[i],row=L[+i]; if(!c||!row||row.new||!used(m)||(p.out||[]).map(String).includes(String(i)))continue;
    const v=cut(c,m),x=one(v),s=RP.contracts(R.run({contracts:[v]}).D,o.today)[0],id=i+'@'+p.id; src[id]=v;
    L.push(Object.assign({},row,{id,of:String(i),kind:s.kind,prem:v.premium||0,na:!!v.no_premium,ask:!(m.prem>0)&&!v.paid_up&&!v.no_premium,n:v.riders.length,ren:s.whole?s.n:s.ren.length,core:x.core,pay:x.pay,cond:x.cond,rk:x.rk,ben:x.ben}));
    const add=riders(m.add,m.ill,m.more); if(!add.length)continue; const a=Object.assign({},c,{riders:add,premium:0}),y=one(a),k=i+'+'+p.id; src[k]=a;
    L.push(Object.assign({},row,{id:k,of:String(i),new:true,plus:true,prem:0,months:0,n:add.length,ren:c.renew||RP.isRen(c.product)?add.length:0,core:y.core,pay:y.pay,cond:y.cond,sub:'더한 특약',rk:y.rk,ben:y.ben})) }
  const claims=rep.dis.filter(e=>e[3].length).map(([t,,tt,ch,q])=>({ev:t,sum:tt,rows:ch.map(([co,v,n])=>({co,amt:v,n})),more:q.map(([lab,ps])=>({lab,p:ps.map(([co,pre,tx,l])=>({co,pre,t:tx,lim:l}))}))}));
  const events=rep.ev.map(([g,lab,c,x])=>({g:g.replace('<br>',''),lab,p:[...c].map(([co,[t,w]])=>({co,t,w})),x}));
  return {doc:{n:rep.CS.length,riders:rep.CS.reduce((s,c)=>s+c.n,0),prem:rep.prem,cos:rep.cos,date:doc.date[0].replace(/-/g,'.')},base:[by,bm],groups:GROUP,items:R.ITEMS.map(([k,g,t,u])=>({k,g,t,u,core:R.CORE.includes(k)})),core:R.CORE,contracts:L,src,plans:o.plans||[],claims,events,tel:Object.fromEntries(rep.cos.map(co=>[co,RP.TEL[co]||'']))} }
/* 이름 찾기에 쓸 보장 이름: 33가지 안의 보장(적으면 그 칸으로 안내) · 지금 계약에 있는 것 · 흔한 것 */
const COMMON=`골절 진단비|골절 진단비 (치아파절 제외)|5대골절 진단비|중대골절 진단비|화상 진단비|중대한 화상 진단비|뇌졸중 진단비|뇌출혈 진단비|급성심근경색 진단비|고액암 진단비|특정암 진단비|심근병증 진단비|심장판막협착증 진단비|양성뇌종양 진단비|대상포진 진단비|대상포진 눈병 진단비|통풍 진단비|당뇨병 진단비|크론병 진단비|녹내장 진단비|요로결석 진단비|급성신우신염 진단비|급성간염 진단비|말기신부전증 진단비|다발경화증 진단비|류마티스관절염 진단비|갑상선기능저하증 진단비|자궁내막증 진단비|외상성 머리손상 진단비|특정전염병 진단비|결핵 진단비
질병 수술비|상해 수술비|질병 1~5종 수술비|상해 1~5종 수술비|골절 수술비|5대골절 수술비|화상 수술비|인공관절 수술비|관절증 수술비 (엉덩 · 무릎)|추간판장애 수술비|충수염 수술비|뇌혈관질환 수술비|허혈성심장질환 수술비|조혈모세포이식 수술비|5대장기이식 수술비|각막이식 수술비|상해 흉터복원 수술비|창상봉합술 치료비|깁스 치료비|부목 치료비|독감 치료비|독감 항바이러스제 치료비|암 로봇수술비|제자리암 · 경계성종양 수술비|항암 호르몬 치료비|항암 양성자방사선 치료비|항암 세기조절방사선 치료비|카티(CAR-T) 항암 치료비|비급여 표적항암 치료비|혈전용해 치료비|혈전제거 치료비|자궁근종 하이푸(HIFU) 치료비|신경차단술 치료비|자동차사고 부상 치료비|응급실 내원비|암 특정검사비|뇌혈관 · 심장질환 특정검사비|치아 보존치료비 (크라운)|치아 보철치료비 (임플란트 · 틀니 · 브릿지)
질병 입원일당|상해 입원일당|암 입원일당 (1일)|질병 중환자실 입원일당 (1일)|상해 중환자실 입원일당 (1일)|교통상해 입원일당 (1일)|상해 장기입원비|독감 입원비|식중독 입원일당|암 요양병원 입원일당|간병인사용 질병 입원일당|간병인사용 상해 입원일당 (1일)
질병 사망|상해 사망|암 사망|교통상해 사망|대중교통 이용 중 상해 사망|상해 후유장해 (3% 이상)|질병 후유장해 (3% 이상)|상해 50% 이상 후유장해|질병 50% 이상 후유장해|상해 80% 이상 후유장해|질병 80% 이상 후유장해|교통상해 후유장해 (3% 이상)
가족생활 배상책임|교통사고 처리지원금|교통사고 처리지원금 (6주 미만 진단)|교통사고 벌금 (대인)|교통사고 벌금 (대물)|자동차사고 변호사 선임비용|화재 벌금|과실치사상 벌금|업무상과실 · 중과실치사상 벌금|민사소송 법률비용|의료사고 법률비용|반려동물 배상책임
보험료 납입면제|보험료 납입지원 (유사암 진단)|면허정지일당|면허취소 위로금|보복운전 피해|강력범죄 피해|가전제품 고장수리비용|반려동물 입원비|반려동물 통원비|반려동물 수술비`.split(/[|\n]/);
const TABS=['진단비','수술 · 치료비','입원 · 통원','사망 · 후유장해','배상 · 벌금','그 밖'], tab=t=>TABS[/면허정지|반려동물 [입통수]/.test(t)?5:/응급실/.test(t)?1:({1:3,2:3,3:0,4:1,5:2,6:4})[group(t)]??5];
/* 33가지를 다르게 부르는 말 */
const CALLED={ca:'일반암 암진단',minor:'갑상선암 기타피부암 제자리암 경계성종양 소액암',target:'표적항암약물 허가치료',chemo:'항암약물',ca_main:'암주요치료 항암 방사선 수술',ca_np:'암주요치료 전액본인부담',meta_live:'암 생활자금 매월',brain:'뇌졸중 뇌출혈 뇌경색 뇌혈관질환',heart:'급성심근경색 협심증 허혈성심장질환',arr:'심방세동 부정맥',bh_op:'뇌혈관질환 허혈성심장질환',bh_main:'2대질환 순환계 뇌혈관 심장 혈전',drug:'약제',op_grade:'1~5종 1~7종 1~8종',op_n:'112대 119대 질병 수술',op:'질병 상해 재해 수술비',hosp:'질병 상해 재해 입원비',carer:'간병인 지원 사용',ward:'간호간병 통합서비스',dementia:'치매 장기요양 요양등급 재가급여 시설급여',silson:'실비 실손'};
/* 적은 이름이 33가지 가운데 들어가는 칸 (상품 적기와 똑같은 규칙) -> {ks, cond} */
const GO={}; function goes(t){ const f=flat(t); if(GO[f])return GO[f]; if(KEYOF[f])return GO[f]={ks:[KEYOF[f]],cond:''}; const c=contract({more:[[t,10]]},[2026,12]),g=c.riders.length?R.rules(c.riders[0],c).filter(x=>R.NAME[x[0]]):[]; return GO[f]={ks:[...new Set(g.map(x=>x[0]))],cond:(g.find(x=>x[3])||[])[3]||''} }
const only=c=>/시$/.test(c)?c:c+'만', goesTo=t=>{const g=goes(t);return g.ks.length?g.ks.map(k=>R.NO[k]+' '+R.NAME[k]).join(', ')+(g.cond?` · ${only(g.cond)}`:''):''};
function finds(D){ const o=R.ITEMS.map(([k])=>({t:R.NAME[k],k,h:'위에 있는 특약명',w:CALLED[k]||'',g:tab(R.NAME[k]),only:1,to:R.CORE.includes(k)?'핵심 보장':'그 밖의 보장'})),had=new Set(o.map(x=>flat(x.t))),add=(t,h)=>{const f=flat(t);if(had.has(f))return;had.add(f);o.push({t,h,g:tab(t),to:goesTo(t)})};
  D.contracts.filter(c=>!c.new&&!c.of).forEach(c=>Object.entries(c.ben).forEach(([k,[,t]])=>{if(k.startsWith('s:')&&!KEYOF[flat(t)]&&!KEYOF[flat(t)+'비']&&!/^(질병|상해) (수술비|입원일당)/.test(t)&&!/다른 금액/.test(t))add(t,'현재 계약에 있는 특약')})); const own=o.length; COMMON.forEach(t=>add(t,'자주 쓰는 특약'));
  const kr=(a,b)=>TABS.indexOf(a.g)-TABS.indexOf(b.g)||a.t.localeCompare(b.t,'ko'); return o.slice(0,R.ITEMS.length).concat(o.slice(R.ITEMS.length,own).sort(kr),o.slice(own)) }
/* 증권과 가입설계서에 흔히 적는 이름 -> 서류의 분류. 뇌졸중만, 급성심근경색만 주는 특약을 뇌혈관 · 허혈성 전체로 넣지 않게, 서류와 똑같은 규칙을 거치게 한다 */
const LIKE=[[/^(뇌졸중|뇌출혈|뇌혈관질환|허혈성심장질환|고액암|특정암)진단$/,m=>m[1]+'진단'],[/^허혈심장질환진단$/,()=>'허혈성심장질환진단'],[/^급성심근경색증?진단$/,()=>'급성심근경색진단'],[/^(일반)?암진단$/,()=>'암진단'],[/^(소액암|유사암)진단$/,()=>'소액암진단(유사암진단)'],
 [/^(질병|상해|재해)수술$/,m=>(m[1]==='질병'?'질병':'상해')+'수술'],[/^(질병|상해|재해)?(1[5-9])?종수술$/,m=>(m[1]==='상해'||m[1]==='재해'?'상해':'질병')+'종수술'],[/^암수술$/,()=>'암수술'],[/^뇌혈관질환수술$/,()=>'뇌혈관질환수술'],[/^허혈성?심장질환수술$/,()=>'허혈성심장질환수술'],
 [/^(질병|상해|재해|암)입원(일당)?$/,m=>(m[1]==='재해'?'상해':m[1])+'입원일당'],[/^(질병|상해)중환자실입원(일당)?$/,m=>m[1]+'중환자실입원일당'],[/^암통원$/,()=>'암통원'],[/^간병인(사용|지원)?(질병|상해)입원(일당)?$/,m=>`간병인${m[2]}입원일당`],[/^간호간병통합(병동|서비스)(사용)?(질병|상해)?입원(일당)?$/,m=>`${m[3]||'질병'} 간호·간병통합서비스사용일당`],[/^(재해|상해|질병|암)사망$/,m=>(m[1]==='재해'?'상해':m[1])+'사망']];
/* 보장 이름이 서류의 어느 분류인지 (모르면 빈 말) */
const TAIL=/(비?갱신형?|\d+년갱신형?|무배당|[ⅠⅡⅢⅣ])+$/;
const stdOf=t=>{ const f=flat(t).replace(TAIL,''),g=f.replace(/(특약|보장|담보)$/,''),h=g.replace(/(비|보험금|급여금|자금)$/,''),x=STDOF[f]||STDOF[g]||(STDNAME[h]?h:''); if(x)return x; for(const [w,to] of LIKE){const m=w.exec(h);if(m)return to(m)} return '' };
return {make,contract,riders,cut,used,finds,goes,goesTo,TABS,group,stdOf,PAYNAME,STDNAME,PAIR} })();
if(typeof module!=='undefined')module.exports=PtData;
