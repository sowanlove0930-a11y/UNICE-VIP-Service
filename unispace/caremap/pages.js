/* 유니스 케어맵 · 고객용 보장분석 (표지 + 8장, 특약별 안내에 적을 것이 없으면 표지 + 7장). 발표 화면 1~8번과 같은 순서다.
   숫자와 이름은 모두 report.js(서류의 특약 줄)에서, 준비도와 「부족」은 ready.js, 한 문장은 say.js 에서 온다.
   칸에 붙은 data-c 는 화면에서 그 칸을 눌렀을 때 어떤 특약이 들어갔는지 찾는 열쇠다 (종이와 PDF에는 보이지 않는다).
   PDF로 옮기는 프로그램(pdfout.js)이 색 번짐과 그림자를 그리지 못하므로 한 가지 색으로만 칠하고, 표지의 사람만 구운 그림(figure.js still)으로 넣는다. h- 로 시작하는 모양은 handout.js 의 CSS 에 있다. */
const Pages=(()=>{
'use strict';
const node=typeof require!=='undefined'&&typeof module!=='undefined',R=node?require('./rules.js'):Rules,P=node?require('./report.js'):Report,RD=()=>node?require('./ready.js'):Ready,CK=()=>node?require('./check.js'):Check,SY=()=>node?require('./say.js'):Say,HO=()=>node?require('./handout.js'):Handout;
/* INK 글자와 굵은 줄과 가진 보장, COND 조건이 있는 특약의 테두리, LACK 부족과 확인 필요, CELL 보험사별 금액 칸, GAUGE 합계 칸에서 아직 차지 않은 곳, AMBER 갱신형, SAVE 저축성 */
const INK='#1F181A',COND='#B9ABA4',LACK='#A6364B',GREY='#6B5D5F',INK2='#4B3F41',LINE='#EAE2DC',END='#B9ABA4',CELL='#EFE8E3',GAUGE='#F8F2EE',NONE='#FBF9F7',NON='#746769',PANEL='#FAF5F1',EDGE='#E3D9D2',AMBER='#CE6F7D',SAVE='#C9B3A4',TRACK='#EFE8E3';
/* 색의 뜻은 하나씩이다 (대표 12-31 「색깔 구분이 많이 헷갈림」): 회색 칸 = 보험사별 금액, 살구색(B1) = 합계. 권장 금액이 있는 1~3쪽에서는 합계 칸이 권장 금액을 채운 만큼만 살구색으로 찬다 (ready.js 의 ratio, 쪽 위의 준비도는 이 몫의 평균). 장미색 = 갱신형 */
const B1={b:'#FFC3A3',l:'#FFAF87',x:'#4A1B08',s:'#7A2A0B',d:'nw'},B2={b:'#FFE7DB',l:'#FFD2BC',x:'#B93F12',s:'#8A3512',d:'ad'},B0={b:'#F6F1ED',l:'#EAE2DC',x:NON,s:NON,d:'no'},BS={b:'#F1E9E3',l:'#E3D9D2',x:INK2,s:GREY},R1={b:'#F6D3D8',l:'#EDBBC3',x:'#7E1F33',s:'#8A2C40'},R2={b:'#FBEBED',l:'#F2D8DC',x:'#9A3146',s:'#8A4A56'},BQ={b:'#FFFFFF',l:'#EAE2DC',x:LACK,s:GREY,d:'no'},BAND={full:B1,low:B1,part:B1,none:B0,ask:BQ},BC={b:CELL,l:LINE,x:INK,s:GREY};
/* 채운 만큼 색이 차는 바탕 (글자보다 먼저 그린다) */
const fill=(v,w,r)=>{const u=v>0?Math.max(r,Math.round(v*w*10)/10):0;return u?`<div aria-hidden="true" style="position: absolute; left: 0px; top: 0px; bottom: 0px; width: ${u>=w-r?'100%':u+'px'}; border-radius: ${u>=w-r?r+'px':`${r}px 0 0 ${r}px`}; background: ${B1.b}"></div>`:''};
const ITEM=R.NAME,GRP={},UNIT={}; R.ITEMS.forEach(([k,g,,u])=>{GRP[k]=g;UNIT[k]=u}); UNIT.ca_op=UNIT.bh_op=UNIT.op='수술 시';
const ALL=R.ITEMS.map(x=>x[0]),DIAG=['ca','minor','meta','brain','heart','arr'];
const DESC={ca:'일반암 진단 시',minor:'갑상선암 · 기타피부암 등 진단 시',target:'표적항암약물 허가치료 시',ca_main:'암 주요 치료 시 · 연간 1회',ca_np:'건강보험이 적용되지 않는 암 치료 시',brain:'뇌출혈 · 뇌경색 등 진단 시',heart:'급성심근경색 · 협심증 등 진단 시',arr:'부정맥 질환 진단 시',bh_main:'수술 · 혈전용해치료 등 주요 치료 시',op_grade:'수술 종류별 지급 · 최고액',op_n:'약관에서 정한 질병 수술 시 · 최고액',carer:'입원 중 간병인 사용 시 · 1일',ward:'간호간병통합병동 입원 시 · 1일',silson:'실제 부담한 의료비 보상 · 입원 한도'};
const WHY={'유방암 진단 시':'유방암 진단','삼중음성 유방암 진단 시':'삼중음성 유방암 진단','유방암 치료 시':'유방암 치료','갑상선암':'갑상선암 진단','로봇수술 시':'로봇수술','전이암 치료 시':'전이암 치료','뇌출혈 · 뇌졸중':'뇌출혈 · 뇌졸중 진단','뇌출혈':'뇌출혈 진단','뇌졸중':'뇌졸중 진단','뇌경색':'뇌경색 진단','급성심근경색':'급성심근경색 진단','관상동맥우회술 시':'관상동맥우회술','혈전 치료 시':'혈전 치료','상급종합병원 입원 시':'상급종합병원 입원','종합병원 입원 시':'종합병원 입원','상해 수술만':'상해 수술','상해 입원만':'상해 입원','상해 · 상급종합병원 입원 시':'상해로 상급종합병원 입원','상해 · 종합병원 입원 시':'상해로 종합병원 입원'};
const fm=P.fm,comma=R.comma,cmp=P.cmp,lab=P.lab,sum=a=>a.reduce((x,y)=>x+y,0),uniq=a=>[...new Set(a)],vals=o=>Object.values(o||{}),px=v=>`${v}px`;
const whyt=t=>WHY[t]||P.sh(t).replace(/ 시$/,''), why=e=>whyt(e.lim), add=e=>e.narrow||e.more||0, si=t=>/(합계|지급)$/.test(t)?t:t+' 시';
function conds(L){ L=uniq(L).sort(cmp); if(L.length>1&&L.every(x=>x.endsWith(' 진단')))return uniq(L.flatMap(x=>x.slice(0,-3).split(' · '))).sort(cmp).join(' · ')+' 진단 시'; return L.map(si).join(' / ') }
const MK=()=>typeof Mark!=='undefined'?Mark:require('./mark.js');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const page=(inner,pad)=>MK().put(`<section class="ho"${pad?` style="padding: ${pad}"`:''}>
${inner}
</section>`);
const TIGHT='26px 40px 20px';
const tw=(t,fs)=>[...t].reduce((n,c)=>n+(c>='가'&&c<='힣'?.866:' ,./·'.includes(c)?.28:c>='A'&&c<='Z'?.7:.615),0)*fs;      /* 글자 폭 어림 */
const key=(sty,t)=>`<div style="display: flex; align-items: center; gap: 6px; white-space: nowrap"><div aria-hidden="true" style="width: 20px; height: 13px; border-radius: 4px; ${sty}"></div><div>${t}</div></div>`;
/* 띠 폭에 맞춘 글자 크기 */
const size=(t,w,max,min)=>Math.max(min,Math.min(max,Math.floor(w/(tw(t,1)*.955)*4)/4));
const mark=(r,on)=>{const w=r+3,q=on?-1:0;return `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}" style="position: absolute; right: ${q}px; top: ${q}px"><path d="M0 0H3A${r} ${r} 0 0 1 ${w} ${r}V${w}Z" fill="${COND}"></path></svg>`};
const bar=(left,keys,top)=>`<div style="margin-top: ${top}px; display: flex; justify-content: space-between; align-items: center; gap: 16px; font-size: 12.5px; color: ${GREY}">
<div>${left}</div>
<div style="display: flex; align-items: center; gap: 14px">${keys}</div>
</div>`;
const notes=(L,top)=>`<div style="margin-top: ${top}px; display: flex; flex-direction: column; gap: 1px; font-size: 12px; line-height: 1.45; letter-spacing: -0.015em; color: ${GREY}">
`+L.map(t=>`<div style="display: flex; gap: 6px"><div aria-hidden="true">·</div><div style="text-wrap: pretty">${t}</div></div>\n`).join('')+'</div>';
const para=(L,top)=>`<p style="margin: ${top}px 0 0; font-size: 12px; line-height: 1.42; letter-spacing: -0.02em; color: ${GREY}">${L.join(' ')}</p>`;
const foot=t=>`<p class="h-ft">${t.replace(/조회 기준일 [\d. ]+$/,m=>`<span style="white-space: nowrap">${m}</span>`)}</p>`;
const h2=(t,right,top)=>`<div style="margin-top: ${top}px; display: flex; justify-content: space-between; align-items: baseline; gap: 16px">
<h2>${t}</h2>
<div style="font-size: 12.5px; color: ${GREY}">${right}</div>
</div>`;
const pc=w=>`${(w/714*100).toFixed(3)}%`, f1=v=>Number.isInteger(v*4)?(P.round(v*10)/10).toFixed(1):v.toFixed(1);
/* 여러 특약을 한 줄로 줄인 이름 */
function merge(L){ const o=new Map(); for(const [a,v] of L){const m=/^(.*?)\s*\(([^()]*)\)$/.exec(a),b=m?m[1]:a,w=m?m[2]:'';(o.get(b)||o.set(b,[]).get(b)).push([w,v])}
  const out=[],mx=v=>Math.max(...v); for(const [b,X] of o){ if(X.length===1){const [w,v]=X[0];out.push([b+(w?` (${w})`:''),v.slice(0,2).map(fm).join(' · '),mx(v),1]);continue}
    const base=X.filter(x=>!x[0]).map(x=>x[1]),rest=X.filter(x=>x[0]),am=new Set(X.map(x=>mx(x[1]))),top=Math.max(...X.map(x=>mx(x[1])));
    if(!base.length&&am.size===1){ const t=rest.map(([w])=>/^(\d+)(회) 이상$/.exec(w)),w=t.every(Boolean)?t.map(x=>+x[1]).sort((p,q)=>p-q).map(n=>n+'회').join(' · ')+' 이상':rest.length>=5&&/암/.test(b)?`부위별 ${rest.length}종`:rest.map(x=>x[0]).join(rest.some(x=>x[0].includes(' · '))?' / ':' · '); out.push([`${b} (${w})`,'각 '+fm([...am][0]),top,X.length]) }
    else if(base.length)out.push([b,base[0].slice(0,2).map(fm).join(' · ')+rest.map(([w,v])=>`<span style="font-weight: 400; color: ${INK2}"> (${w} ${fm(mx(v))})</span>`).join(''),top,X.length]);
    else for(const [w,v] of rest)out.push([`${b} (${w})`,fm(mx(v)),mx(v),1]) }
  return out }

/* rep = Report.build 결과, o = {name 고객 이름, who 담당자 이름, title 직급, office 소속, date [년,월,일] 조회일, issue 'YYYY-MM-DD' 발행일, no 발행 번호, rec 담당자가 바꾼 권장 금액} */
function make(rep,o){
  const M=rep.M,NM=esc(o.name),coverFs=n=>Math.min(56,Math.floor(338/([...n].reduce((q,c)=>q+(/[\u1100-\uffff]/.test(c)?1:c===' '?.3:.62),0)+1.3))),DATE=`조회 기준일 ${o.date[0]}. ${o.date[1]}. ${o.date[2]}.`,warn=[];
  const count=pairs=>{const c=new Map();for(const co of pairs)c.set(co,(c.get(co)||0)+1);return c};
  const order=c=>{const L=[...c.keys()],life=x=>/(생명|라이프)$/.test(x),s=a=>a.sort((x,y)=>c.get(y)-c.get(x)||cmp(x,y));return s(L.filter(life)).concat(s(L.filter(x=>!life(x))))};
  const FIVE=rep.list.length>0,PAGES=FIVE?8:7,YOUNG=P.young(rep,P.now(o.date)),cols=order(count(Object.values(M).flatMap(x=>Object.keys(x)))),st=n=>R.status(M,n),cnt=L=>['가입','일부','미가입'].map(s=>L.filter(n=>st(n)===s).length);
  /* 준비도: 화면과 같은 계산 (권장 금액은 담당자가 바꾼 것까지) */
  const Q=RD(),T=Q.table(M,Object.assign({},Q.REC,o.rec||{}),CK().ask(rep)),SC=Q.scores(T),say=k=>SY().list({S:{now:{T}}},'now',k);
  const val=(n,e)=>P.rng(e.lo,e.hi)+(['target','chemo','radio','ca_main'].includes(n)&&e.mark==='note'?'/회':''),total=n=>P.total(M,n);
  const unit=n=>['ca_main','ca_np','ca_sel','bh_main','drug'].includes(n)&&M[n]?(vals(M[n]).every(e=>e.n.every(x=>/연간?1회/.test(x)))?'연 1회':'치료 시'):UNIT[n];
  const has=(co,n)=>M[n]&&M[n][co];
  const lims=L=>L.flatMap(n=>cols.filter(co=>{const e=has(co,n);return e&&(e.mark==='lim'||e.more||e.alt.length||e.extra.length)}).map(co=>[n,co]));
  /* 조건이 붙은 특약을 항목 · 보험사마다 조건과 금액으로 적는다. 치료마다 나뉜 유사암 · 호르몬 특약은 번호를 묶어 한 번만 적는다 */
  const WIDE=[R.MILD,'호르몬 치료 시'];
  function condlist(L){ const out=[],W=new Map(); for(const [n,co] of lims(L)){ const e=has(co,n),part=[],five=[],add=(w,lo,hi)=>{ if(w==='갑상선암 호르몬 치료 시')w='호르몬 치료 시'; if(FIVE&&P.IN5.has(w)){if(!five.includes(w))five.push(w);return} if(WIDE.includes(w)){const k=co+'\u0001'+w,x=W.get(k);if(x){if(!x.items.includes(n))x.items.push(n);x.v.push(lo,hi)}else{const y={items:[n],co,w,v:[lo,hi]};W.set(k,y);out.push(y)}} else {const x=part.find(q=>q[0]===w);x?x.push(lo,hi):part.push([w,lo,hi])} };
      if(e.mark==='lim'){const t=e.types.length&&e.types[0]!==e.types[1];add(e.lim,t?e.types[0]:e.lo,t?e.types[1]:e.hi)} for(const [w,a] of e.extra)add(w,a,a); for(const [w,lo,hi] of e.alt)add(w,lo,hi);
      if(five.length)part.push([five.map(w=>P.sh(w).replace(/ \(.*\)$/,'')).filter((w,i,a)=>!/생활자금/.test(w)||!a.includes('인지지원등급')).join(' · ')+'은 6쪽']);
      if(part.length){const only=e.mark==='lim'&&part.length===1&&part[0][0]===e.lim&&!(e.types.length&&e.types[0]!==e.types[1]); out.push({items:[n],co,t:part.map(([w,...v])=>v.length?whyt(w)+(only?'':' '+P.rng(Math.min(...v),Math.max(...v))):w).join(' · ')})} }
    for(const x of out)if(x.w)x.t=whyt(x.w)+' '+P.rng(Math.min(...x.v),Math.max(...x.v));
    for(const x of out)if(x.w&&x.items.length===1){const y=out.find(z=>!z.w&&!z.off&&z.co===x.co&&z.items[0]===x.items[0]);if(y){y.t+=' · '+x.t;x.off=true}}   /* 한 항목에만 있는 유사암 · 호르몬 금액은 그 보험사 줄에 이어 적는다 */
    const G=new Map(); for(const x of out){if(x.off)continue;const k=x.items.join(),g=G.get(k)||G.set(k,{items:x.items,L:[]}).get(k),y=g.L.find(q=>q.t===x.t);y?y.cos.push(x.co):g.L.push({t:x.t,cos:[x.co]})} return [...G.values()].sort((a,b)=>L.indexOf(a.items[0])-L.indexOf(b.items[0])||a.items.length-b.items.length) }
  const strip=no=>{const l=`${o.name} 님 · 유니스 케어맵`,r=`${no} / ${PAGES}`,[t,z]=MK().by(o,l,r);return `<div class="h-strip"><b>${esc(l)}</b><span${z<12.5?` style="font-size: ${z}px"`:''}>${esc(t)}<i class="h-pgn">${r}</i></span></div>`};
  /* 쪽 머리: 제목, 한 문장, 오른쪽에 준비도 */
  const head=(no,t,line,right,sm)=>`${strip(no)}
<div class="h-hd"${sm?' style="margin-top: 9px"':''}><div><h1${sm?' style="font-size: 25px"':''}>${t}</h1><p class="h-say"${sm?' style="margin-top: 2px; font-size: 14.5px"':''}>${line}</p></div>${right||''}</div>
`;
  const score=(k,sm)=>`<div class="h-sc"><small>${Q.LNAME[k]} 준비도</small><p${sm?' style="font-size: 38px"':''}>${SC[k]}<i>점</i></p></div>`;
  const dot=e=>e.alt.length||e.extra.length&&!e.more;      // 칸에 적은 금액 말고도 조건별 금액이 더 있음
  const HALF=`<div style="display: flex; align-items: center; gap: 6px; white-space: nowrap"><div aria-hidden="true" style="position: relative; width: 34px; height: 13px; border-radius: 4px; background: ${GAUGE}">${fill(.55,34,4)}</div><div>합계: 권장 금액을 채운 만큼 색칠</div></div>`;
  function legend(L,extra,top){ let ks=key(`background: ${CELL}`,'보험사별 금액'); if(L.some(n=>vals(M[n]).some(e=>e.mark==='lim')))ks+=key(`background: #FFFFFF; border: 1px solid ${COND}`,'조건이 있는 특약'); if(L.some(n=>vals(M[n]).some(dot)))ks+=`<div style="display: flex; align-items: center; gap: 6px; white-space: nowrap"><div aria-hidden="true" style="position: relative; width: 20px; height: 13px; border-radius: 4px; background: ${CELL}">${mark(4)}</div><div>조건별 금액이 더 있음</div></div>`; ks+=HALF; return bar(extra,ks,top) }

  /* 글이 많은 쪽은 먼저 머리와 설명을 촘촘하게 바꾸고(TI), 줄 높이는 그다음에 줄인다 */
  const TI={All:false,Core:false,Rider:false};
  /* 띠에 적는 금액: 조건부 보장도 금액을 적고 까닭은 옆이나 아래에 적는다 */
  const amt=(n,t)=>(t.st==='part'&&(t.v||t.per)?Q.pre(t)+Q.man(t.v||t.per):Q.text(t)).replace(/^연 최대 /,'연 ').replace(/^최초 1회 /,'');      // 띠가 좁아 「최대」와 「최초 1회」는 이름 아래와 쪽 아래에 적는다
  const desc=n=>{const t=T[n],w=t.up?'한 해 최대':t.first?'최초 1회':'';return !w||!/^(ca_main|bh_main)$/.test(n)?DESC[n]:n==='ca_main'?'암 주요 치료 시 · '+w:'수술 · 혈전용해치료 등 · '+w};
  /* 1 · 2쪽: 보장 항목 x 보험사 표. 합계는 색 띠 안에, 부족한 금액이나 조건은 그 옆에 적는다. 보험사가 적으면 글자를 키운다 */
  const TICK=`<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" style="margin-left: auto"><path d="M2.4 7.4L5.7 10.6L11.6 3.8" fill="none" stroke="#C8461A" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
  function table(L,big,ROW,TWO){ TWO=TWO||(ROW<19.5?32:34); const cs=cols.filter(c=>L.some(n=>has(c,n))),few=cs.length<6,fs=big?(few?15:14):few&&ROW>21?13:12,TS=Math.min(42,Math.round(ROW-9)); let need=cs.map(co=>{let w=Math.max(...lab(co).map(x=>tw(x,12)*.95));for(const n of L){const e=has(co,n);if(e)w=Math.max(w,tw(val(n,e),fs)+3,add(e)?tw('+'+fm(add(e)),12):0)}return w+9});
    const side=!big||714-(TS+13)-190-150-92-sum(need)>-4*need.length,[groupw,numw,namew,barw]=big?[TS+13,0,few?202:178,side?92:0]:[35,25,few?170:146,few?96:82],resw=big?(few?168:side?150:128):few?112:84,room=714-groupw-numw-namew-barw-resw,k=(room-sum(need))/need.length; if(k<=-8){const w=`보험사가 ${cs.length}곳이라 표의 칸이 좁습니다. 글자가 겹치는지 보아 주십시오.`;if(!warn.includes(w))warn.push(w)}
    const mg=k<-1?1:1.5,ls=k<-3?-.045:k<-1?-.035:-.02,wide=few?Math.max(0,k-(big?46:40)):0; need=need.map(w=>w+k-wide);
    const nw=namew+wide*need.length,pad=few?14:9,TH=`vertical-align: bottom; padding: 0 0 6px; border-bottom: 1px solid ${INK}`,hd=(w,t,al,ex)=>`<th scope="col" style="width: ${pc(w)}; text-align: ${al||'left'}; ${TH};${ex||''} font-size: 12px; font-weight: 500; color: ${GREY}"><div>${t||'<br>'}</div></th>\n`;
    let th=hd(groupw,''); if(!big)th+=hd(numw,''); th+=hd(nw,'보장 항목');
    cs.forEach((co,i)=>{const [a,b]=lab(co);th+=`<th scope="col" style="width: ${pc(need[i])}; text-align: center; ${TH}; font-size: 12px; line-height: 1.25; font-weight: 700; letter-spacing: -0.05em; color: ${INK}"><div>${a}<br>${b}</div></th>\n`});
    th+=`<th scope="col" style="width: ${pc(resw)}; text-align: right; vertical-align: bottom; padding: 0 ${pad}px 6px; border-bottom: 1px solid ${INK}; font-size: 13.5px; font-weight: 700; color: ${INK}"><div>합계</div></th>\n`; if(barw)th+=hd(barw,big?'권장 금액':'권장 대비','right');
    let body=''; L.forEach((n,i)=>{ const row=M[n]||{},t=T[n],z=t.st,B=BAND[z],off=Q.nil(t),g0=i===0||GRP[L[i-1]]!==GRP[n],last=i===L.length-1||!big&&GRP[L[i+1]]!==GRP[n],two=vals(row).some(add),h=big||!two?ROW:TWO,bb=`border-bottom: 1px solid ${last?END:LINE}`,sp=!big&&GRP[n].startsWith('뇌'); let g=g0?GRP[n]:'';
      if(sp&&g0)g=two?'뇌 ·<br>심장':'뇌 ·'; else if(sp&&i&&GRP[L[i-1]]===GRP[n]&&(i===1||GRP[L[i-2]]!==GRP[n])&&!vals(M[L[i-1]]).some(add))g='심장';
      let r=big?`<td style="height: ${h}px; padding: 0 0 0 2px; ${bb}">${HO().cls(HO().disc(n,TS,off?'no':'on'))}</td>\n`:`<th scope="row" style="height: ${h}px; padding: 0; text-align: left; vertical-align: middle; border-bottom: 1px solid ${last?END:'#FFFFFF'}"><div style="font-size: 13px; line-height: 1.2; font-weight: 700; color: ${INK}; white-space: nowrap">${g}</div></th>\n`;
      if(!big)r+=`<td style="padding: 0 0 0 5px; vertical-align: middle; ${bb}"><div style="font-size: 12px; color: ${GREY}">${R.NO[n]}</div></td>\n`;
      let nm=`<div style="font-size: ${big?(few?16:15):few?13.5:12.5}px; line-height: 1.3; font-weight: ${big?700:500}; letter-spacing: -0.03em; white-space: nowrap${z==='none'?`; color: ${big?INK2:NON}`:''}">${ITEM[n]}</div>`; if(big)nm+=`<div style="font-size: 12px; line-height: 1.35; letter-spacing: -0.035em; color: ${GREY}; white-space: nowrap">${desc(n)}</div>`;
      r+=`<td style="padding: 0; vertical-align: middle; ${bb}"><div>${nm}</div></td>\n`;
      const ch=h-(big?8:4); for(const co of cs){ const e=row[co],box=`position: relative; margin: 0 ${mg}px; height: ${ch}px; border-radius: ${big?8:5}px; display: flex; flex-direction: column; align-items: center; justify-content: center; white-space: nowrap; letter-spacing: ${ls}em; line-height: ${!big&&h<33?1.08:big&&h<43?1.12:1.2}`; let c;
        if(e){const look=e.mark==='lim'?`background: #FFFFFF; border: 1px solid ${COND}`:`background: ${CELL}`;c=`<div style="${box}; ${look}"><div style="font-size: ${fs}px; font-weight: 500">${val(n,e)}</div>`+(add(e)?`<div style="font-size: 12px; color: ${GREY}">+${fm(add(e))}</div>`:'')+(dot(e)?mark(big?6:4,e.mark==='lim'):'')+'</div>'}
        else if(!off)c=`<div style="margin: 0 ${mg}px; height: ${ch}px; border-radius: ${big?8:5}px; background: ${NONE}"></div>`; else c='<div style="height: 1px"></div>';
        r+=`<td${e?` data-c="k:${n}|${co}"`:''} style="padding: 0; vertical-align: middle; ${bb}">${c}</td>\n` }
      const a=amt(n,t),bw=resw-pad*2-(big?6:4),why2=z==='part'&&(t.v||t.per)?Q.text(t):'',nd=Q.need(n,t.need).replace('최고 ','');
      let c=`<div style="font-size: ${off?(big?14:12.5):size(a,bw,big?(few?20:18):few?15:13,big?14:12)}px; line-height: 1.22; font-weight: ${z==='none'?400:700}; letter-spacing: -0.045em; white-space: nowrap; color: ${B.x}">${a}</div>`;
      if(big&&!side){ const sub=z==='low'?Q.lack(t):z==='part'?why2:z==='ask'?'확인할 특약 있음':n==='silson'?'':Q.each(t)?(t.v?`1회마다 ${Q.man(t.per)} 추가`:'치료받을 때마다 지급'):'권장 '+nd; if(sub)c=`<div>${c}<div style="font-size: 12px; line-height: 1.3; letter-spacing: -0.035em; font-weight: ${z==='low'||z==='part'?500:400}; color: ${B.s}; white-space: nowrap">${sub}</div></div>` }
      r+=`<td style="padding: 0 0 0 ${big?6:4}px; vertical-align: middle; ${bb}"><div style="position: relative; height: ${ch}px; border-radius: ${big?8:5}px; background: ${z==='ask'?`#FFFFFF; border: 1px dashed ${END}`:GAUGE}">${off?'':fill(t.ratio,resw-(big?6:4),big?8:5)}<div style="position: relative; height: 100%; padding: 0 ${pad}px; display: flex; align-items: center; justify-content: flex-end; text-align: right">${c}</div></div></td>\n`;
      if(big&&side){ const sub=z==='low'?[Q.lack(t),LACK,500]:z==='part'?[why2,INK2,500]:z==='ask'?['확인할 특약 있음',GREY,400]:Q.each(t)?[t.v?`1회마다 ${Q.man(t.per)}`:'치료 때마다 지급',GREY,400]:z==='full'&&n!=='silson'?['권장 금액 이상','#C8461A',500]:['',GREY,400]; r+=`<td style="padding: 0; text-align: right; vertical-align: middle; ${bb}"><div style="font-size: 13px; line-height: 1.3; letter-spacing: -0.03em; color: ${INK2}; white-space: nowrap">${n==='silson'?'가입':nd}</div>${sub[0]?`<div style="font-size: ${size(sub[0],barw-3,12.5,12)}px; line-height: 1.3; letter-spacing: -0.04em; font-weight: ${sub[2]}; color: ${sub[1]}; white-space: nowrap">${sub[0]}</div>`:''}</td>\n` }
      if(!big){ let q=z==='low'?[Q.short(t.lack)+' 부족',LACK,700]:z==='part'?[why2,INK2,500]:z==='ask'?['약관 확인',GREY,400]:['',GREY,400],w=barw-6,p=[q[0]]; if(q[0]&&tw(q[0],12)*.94>w){const c=[...q[0]].map((x,j)=>x===' '&&q[0][j-1]!=='·'&&q[0][j+1]!=='·'?j:-1).filter(j=>j>0),m=q[0].length/2,j=c.sort((x,y)=>Math.abs(x-m)-Math.abs(y-m))[0];if(j)p=[q[0].slice(0,j),q[0].slice(j+1)]}
        r+=`<td style="padding: 0; text-align: right; vertical-align: middle; ${bb}">${z==='full'?TICK:q[0]?`<div style="font-size: ${p.length>1?12:few?13:12}px; line-height: ${p.length>1?1.08:1.2}; letter-spacing: -0.05em; font-weight: ${q[2]}; color: ${q[1]}; white-space: nowrap">${p.join('<br>')}</div>`:'<br>'}</td>\n` }
      body+=`<tr data-c="k:${n}">\n${r}</tr>\n` });
    return `<table class="t" style="width: 100%; margin-top: 7px">\n<thead>\n<tr>\n${th}</tr>\n</thead>\n<tbody>\n${body}</tbody>\n</table>` }
  function limhead(L,big,dense){ const every=condlist(L),by=dense?every.filter(g=>g.items.some(n=>!R.CORE.includes(n))):every,left=every.length>by.length; if(!every.length)return ''; const one=x=>`<span style="font-weight: 500; color: ${INK2}">${x.cos.join(' · ')}</span> ${x.t}`,nb=t=>`<span style="white-space: nowrap">${t}</span>`;
    if(big)return `<div style="margin-top: 9px; font-size: 12px; line-height: 1.45; letter-spacing: -0.02em; color: ${GREY}"><div style="font-weight: 700; color: ${INK}">조건이 있는 특약 (만원)</div><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 20px; row-gap: 0; grid-auto-flow: dense">${by.map(g=>{const nm=g.items.map(n=>ITEM[n]).join(' · '),w=tw(nm+' '+g.L.map(x=>x.cos.join(' · ')+' '+x.t).join('   '),12)*.98;return `<div style="${w>340?'grid-column: 1 / -1; ':''}display: flex; gap: 7px"><div style="font-weight: 700; color: ${INK2}; white-space: nowrap">${nm}</div><div>${g.L.map(x=>nb(one(x))).join('&ensp;')}</div></div>`}).join('')}</div></div>`;
    return `<div style="margin-top: 6px; font-size: 12px; line-height: 1.42; letter-spacing: -0.02em; color: ${GREY}"><span style="font-weight: 700; color: ${INK}; white-space: nowrap">조건이 있는 특약 (번호 · 만원)</span>${by.map(g=>`&ensp; `+g.L.map((x,i)=>nb((i?'':`<b style="font-weight: 700; color: ${INK}">${g.items.map(n=>R.NO[n]).join('·')}</b> `)+one(x))).join('&ensp;')).join('')}${left?`&ensp; <span style="color: ${INK2}">핵심 보장 항목의 조건은 2쪽에 적었습니다.</span>`:''}</div>` }
  /* 부위별로 나뉜 통합암 특약은 한 부위 금액만 넣는다 (회사 · 종수 · 금액은 서류에서 센다) */
  const organs=()=>{const m=new Map();for(const c of rep.D.contracts)for(const r of c.riders)if(r.name.includes('통합암(전이포함)진단'))(m.get(c.company)||m.set(c.company,[]).get(c.company)).push(r);return [...m].map(([co,L])=>{const a=uniq(L.map(r=>r.amt)),n=uniq(L.map(r=>r.name)).length;return n<2?'':a.length===1?`${co} 통합암 진단 특약(부위별 ${n}종, 각 ${comma(a[0])}만원)은 1개 부위 ${comma(a[0])}만원만 넣었습니다.`:`${co} 통합암 진단 특약(부위별 ${n}종)은 금액이 가장 큰 1개 부위만 넣었습니다.`}).filter(Boolean)};
  function common(L,big,dense){ const q=[],es=L.flatMap(n=>vals(M[n])); if(es.some(e=>e.mark==='note')){const cs=uniq(L.flatMap(n=>Object.entries(M[n]||{}).filter(([,e])=>e.mark==='note').map(([co])=>co)));q.push(`「/회」는 ${cs.join(' · ')} 치료당 특약으로, 항암치료를 받을 때마다 지급됩니다.`+(big?'':' 암 통원비에도 넣었습니다.'))}
    const nar=es.some(e=>e.narrow),mor=es.some(e=>e.more),lim=es.some(e=>e.mark==='lim'),ONLY=L.some(n=>T[n].st==='part'&&(T[n].v||T[n].per))?' 테두리 금액만 있는 보장은 그 금액을 적었습니다.':''; if(nar)q.push((mor?'+ 금액은 정해진 병이나 치료일 때만 더해지는 최고액입니다. ':'+ 금액은 고액암 · 뇌출혈 · 급성심근경색처럼 정해진 병에만 더해지는 최고액입니다. ')+(lim?'합계에는 + 금액과 테두리 금액을 넣지 않았습니다.'+ONLY:'합계에는 + 금액을 넣지 않았습니다.')); else { const t=[]; if(mor)t.push('+ 금액은 정해진 치료일 때만 더해지는 최고액입니다.'); if(DIAG.some(n=>L.includes(n)&&vals(M[n]).some(e=>e.mark==='lim'||e.alt.length)))t.push('합계에는 테두리 금액을 넣지 않았습니다.'+ONLY); if(t.length)q.push(t.join(' ')) }
    const di=L.includes('ca_main')?Object.entries(M.ca_main||{}).filter(([,e])=>e.n.some(x=>x.includes('통합암직접치료'))).map(([co])=>co):[]; if(di.length&&!dense)q.push(`${di.join(' · ')} 암 직접치료 특약은 암 한 종류의 금액입니다.`);
    const each=L.filter(n=>T[n].up),once=L.filter(n=>T[n].once>0&&Q.PRE[n]==='연 '),part=L.filter(n=>T[n].split>0),names=A=>A.map(n=>ITEM[n]).join(' · ');
    if(each.length)q.push(`${dense?each.map(n=>R.NO[n]).join(' · ')+'번은':names(each)+'는'} 한 해에 치료를 모두 받을 때의 금액입니다. 치료 한 가지의 금액은 4쪽에 있습니다.`);
    if(once.length)q.push(once.map(n=>`${ITEM[n]}${T[n].first?'는':` 가운데 ${Q.man(T[n].once)}은`}`).join(', ')+' 처음 한 번만 지급되는 금액입니다.');
    if(part.length)q.push(part.map(n=>`${ITEM[n]} 금액${T[n].split>=T[n].v?'은':` 가운데 ${Q.man(T[n].split)}은`}`).join(', ')+' 매월 나누어 받는 금액을 모두 더한 것입니다.');
    const up=new Map(); for(const n of ['ca_out','bh_out']){const cs=L.includes(n)?Object.entries(M[n]||{}).filter(([,e])=>e.mark!=='note'&&e.n.every(x=>x.includes('상급종합'))).map(([co])=>co).join(' · '):'';if(cs)(up.get(cs)||up.set(cs,[]).get(cs)).push(ITEM[n])} for(const [cs,v] of up)q.push(`${cs} ${v.join('와 ')}는 상급종합병원 통원 시 지급됩니다.`);
    if(!dense&&es.some(e=>e.lim.startsWith('중대한')||Object.keys(e.kinds).some(k=>k.startsWith('중대한'))))q.push('CI보험 주계약은 약관에서 정한 「중대한」 질병 · 수술일 때 최초 1회 지급되고, 사망보험금에서 먼저 지급하는 구조입니다.');
    if(!dense&&vals(M.ca).some(e=>e.n.some(x=>x.includes('통합암(전이포함)'))))q.push(...organs()); return q }
  /* 조건부 보장의 까닭과, 확인이 필요한 특약의 이름 */
  const short=t=>P.tidy(P.plain(t));
  function reasons(L){ const A=L.filter(n=>T[n].st==='part'),B=L.filter(n=>T[n].st==='ask'),q=[]; if(A.length)q.push('<b style="font-weight: 700">조건부 보장</b> '+[...A.reduce((m,n)=>{const t=esc(Q.told(T[n].lims.map(x=>x[0])));return m.set(t,(m.get(t)||[]).concat(ITEM[n]))},new Map())].map(([t,N])=>`${N.join(' · ')}: ${t}`).join(' '));
    if(B.length)q.push('<b style="font-weight: 700">확인 필요</b> '+B.map(n=>`${ITEM[n]}: ${T[n].ask.map(x=>`${x.co} ${esc(short(x.name))}${x.amt?` ${fm(x.amt)}만원`.replace('억만원','억원'):''}`).join(', ')}`).join(' · ')+'. 지급 조건을 약관에서 확인한 뒤 적습니다.'); return q }
  function full(ROW){ const L=ALL,dense=TI.All,sm=dense,hd=limhead(L,false,dense),q=reasons(L).concat(common(L,false,dense));
    return page(head(1,'전체 보장 가입 현황',say('all'),score('all',sm),sm)+legend(L,'단위: 만원',sm?6:9)+table(L,false,ROW)+hd+(dense?para(q,4):notes(q,hd?2:8))+foot('금액은 가입금액 기준입니다. 준비도는 권장 금액을 얼마나 채웠는지를 나타내며, 조건부 보장은 절반으로 봅니다.'+Q.eachNote(T,L)+(YOUNG.includes('절반')?` 가입한 지 1년이 안 된 특약은 ${YOUNG.includes('절반 이하')?'절반 이하로':'절반만'} 지급될 수 있습니다(${PAGES-1}쪽).`:'')+' 실제 지급은 약관에 따릅니다. '+DATE),sm?TIGHT:'') }
  function core(BIG){ const L=R.CORE,tight=TI.Core,hd=limhead(L,true),nt=reasons(L).slice(T&&L.some(n=>T[n].st==='part')?1:0).concat(common(L,true)).concat([`보완 방안은 담당자가 별도 제안서로 안내합니다.`]);
    return page(head(2,'핵심 보장 가입 현황',say('core'),score('core',tight),tight)+legend(L,'단위: 만원',tight?7:11)+table(L,true,BIG)+hd+(tight?para(nt,5):notes(nt,hd?6:10))+foot('금액은 가입금액, 권장 금액은 유니스 상담 기준이며'+(L.some(n=>T[n].st==='part')?' 조건부 보장은 절반으로 봅니다.':'')+' 실제 지급은 약관에 따릅니다. '+DATE),tight?TIGHT:'') }

  /* 3쪽: 최신 의료 트렌드와 보장 (제안서 4쪽과 같은 모양) */
  function trend(k){ return page(head(3,'최신 의료 트렌드와 보장',say('trend'),score('trend'))+HO().cls(HO().trend(T,k))+foot(esc(Q.yearlyNote(T))+' 실제 지급은 약관에 따릅니다. '+DATE)) }

  /* 4쪽: 암 · 뇌혈관 · 심장 청구 안내 */
  function money(v,big,small){ v=Math.trunc(v); const a=Math.floor(v/1e4),b=v%1e4,u=t=>`<span style="font-size: ${small}px; font-weight: 500">${t}</span>`; return (a?`${a}${u('억')}`:'')+(a&&b?' ':'')+(b?`${comma(b)}${u('만원')}`:u('원')) }
  const joined=q=>q.reduce((L,t)=>{const l=L.length-1;l>=0&&tw(L[l]+' '+t,12)<680?L[l]+=' '+t:L.push(t);return L},[]);
  const byco=ps=>{const m=new Map();for(const p of ps)(m.get(p[0])||m.set(p[0],[]).get(p[0])).push(p);return m};
  function claim(G){ let blocks=''; const tight=G<0,rp=1.4+1.5*G,bp=9+2.4*G,D=rep.dis,fs=G<-.3?12.5:G>1?13.5:13,lh=tight?1.38:1.42;
    D.forEach(([t,cap,tot,ch,L],i)=>{ const n=Math.min(4,Math.max(3,ch.length)),B=tot?B1:BC,chips=ch.length?`<div style="display: grid; grid-template-columns: repeat(${n}, minmax(0, 1fr)); gap: 8px">${ch.map(([co,v,k])=>`<div data-c="d:${i}|${co}" style="padding: ${tight?6:8}px ${n>3?10:12}px ${tight?7:9}px; border-radius: 10px; background: ${CELL}"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px; font-size: 13px; line-height: 1.35; letter-spacing: -0.02em; white-space: nowrap"><b style="font-weight: 700; color: ${INK}">${n>3?co.replace('새마을금고중앙회','새마을금고'):co}</b>${n>3?(k>1?`<span style="font-size: 12px; color: ${GREY}">${k}건</span>`:''):`<span style="font-size: 12px; color: ${GREY}">계약 ${k}건</span>`}</div><div style="font-size: ${n>3?18:20}px; line-height: 1.3; font-weight: 700; letter-spacing: -0.035em; color: ${INK}; white-space: nowrap">${money(v,n>3?18:20,n>3?13:14)}</div></div>`).join('')}</div>`:'';
      const rows=L.map(([l,ps,x],j)=>`<div data-c="d:${i}.${j}" style="display: grid; grid-template-columns: 118px minmax(0, 1fr) ${x?'max-content':'0px'}; column-gap: 10px; align-items: start; padding: ${f1(Math.max(.4,rp))}px 0; font-size: ${fs}px; line-height: ${lh}; letter-spacing: -0.02em${j<L.length-1?`; border-bottom: 1px solid ${rp>1.5?LINE:'#FFFFFF'}`:''}"><div style="font-weight: 700; color: ${INK2}; white-space: nowrap">${l}</div><div style="color: ${INK2}">${[...byco(ps)].map(([co,L])=>`<span data-c="d:${i}.${j}|${co}" style="display: inline-block; max-width: 100%; margin-right: 14px">${L.map(([,p,a],m)=>`<span style="white-space: nowrap">${m?'':co+' '}${p?p.replace(/ · /g,'·')+' ':''}<b style="font-weight: 700; color: ${INK}">${a}</b>${m<L.length-1?' ·':''}</span>`).join(' ')}</span>`).join(' ')}</div><div style="text-align: right; font-weight: 700; color: ${B2.x}; white-space: nowrap">${x?'합계 '+x:''}</div></div>`).join('');
      const hd=tot?`<div style="margin-left: -1px; font-size: 27px; line-height: 1.24; font-weight: 700; letter-spacing: -0.05em; white-space: nowrap">${money(tot,27,17)}</div>`:'';
      blocks+=`<div${ch.length?` data-c="d:${i}"`:''} style="display: grid; grid-template-columns: 176px minmax(0, 1fr); margin-top: ${i?(tight?7:P.round(8+2.5*G)):tight?9:13}px">
<div style="display: flex; flex-direction: column; gap: ${tight?1:3}px; padding: ${f1(bp)}px 10px ${f1(bp)}px 16px; border-radius: 14px 0 0 14px; background: ${B.b}; color: ${B.x}"><div style="font-size: ${tight?16:17}px; line-height: 1.3; font-weight: 700; letter-spacing: -0.03em; white-space: nowrap">${t}</div>${hd}<div style="font-size: 12.5px; line-height: 1.4; color: ${B.s}">${cap}</div></div>
<div style="padding: ${f1(bp)}px 0 ${f1(Math.max(3,bp-4))}px 16px; border-top: 1px solid ${B.l}; border-bottom: 1px solid ${B.l}">${chips}${rows?`<div style="margin-top: ${ch.length?P.round(5+2*G):0}px">${rows}</div>`:''}</div>
</div>` });
    const each=D.flatMap(x=>x[4].flatMap(([l,ps])=>ps.map(q=>[l,q]))),q=[]; if(each.some(([,x])=>x[3]))q.push('금액 앞에 적힌 병이나 치료(예: 유방암, 로봇수술)는 그 조건에 해당할 때만 지급되는 특약입니다. + 금액은 기본 진단비에 더해집니다.'); if(each.some(([,x])=>x[1]==='매월'))q.push('「매월」은 진단 이후 약정한 기간 동안 매달 지급되는 금액입니다.'); if(each.some(([l,x])=>l==='뇌경색 진단'&&x[2].includes('~')))q.push('뇌경색 진단의 금액 범위는 중증 여부에 따른 차이입니다.');
    const thy=P.thyroidOf(rep.D); if(thy)q.push(thy);
    if(each.some(([,x])=>x[1].includes(P.EVERY)))q.push(`「${P.EVERY}」은 수술, 항암방사선, 항암약물, 혈전용해 같은 치료마다 1년에 한 번씩 지급되는 금액입니다. 같은 해에 여러 치료를 받으면 각각 청구하십시오.`);
    const alone=[['유방 · 전립선암 진단','에 적힌 특약은 유방암이나 전립선암일 때 일반암 진단비 대신 그 금액을 지급합니다.'],['일부 암 진단','에 적힌 특약은 약관에서 정한 암일 때 일반암 진단비 대신 그 금액을 지급합니다.'],['두 번째 암 진단','에 적힌 특약은 가입하기 전에 앓은 암과 다른 새로운 암이나 전이암일 때만 지급합니다.'],['남녀특정암 진단',' 특약이 일반암 진단비와 함께 지급되는지는 약관에서 확인한 뒤 안내합니다.']]; for(const [t,w] of alone)if(each.some(([l])=>l===t))q.push(`「${t}」${w}`);
    return page(head(4,'진단 · 치료 보험금 청구 안내','암, 뇌혈관, 심장 질환일 때 <b>청구할 보험사와 금액입니다.</b>','<p class="h-by">단위: 만원</p>',tight)+`<div>${blocks}</div>`+notes(tight?joined(q):q,tight?8:11)+foot('실제 지급 여부와 금액은 약관과 심사 결과에 따릅니다. 수술 · 입원 · 사고 · 사망은 5쪽에 있습니다. '+DATE),tight?TIGHT:'') }

  /* 보험사 고객센터 (특약별 안내 쪽 아래, 그 쪽이 없으면 5쪽 아래) */
  function calls(tight){ const at=order(count(rep.ev.flatMap(x=>[...x[2].keys()]))).concat(rep.cos),tel=rep.cos.slice().sort((x,y)=>at.indexOf(x)-at.indexOf(y)),grid=tel.map(co=>`<div style="display: flex; flex-direction: column; gap: 1px"><div style="font-size: 12.5px; line-height: 1.35; color: ${INK2}; white-space: nowrap">${P.FULL[co]||co}</div><div style="font-size: ${tight?14.5:15.5}px; line-height: 1.35; font-weight: 700; letter-spacing: -0.02em; color: ${INK}; white-space: nowrap">${P.TEL[co]||'담당자 안내'}</div></div>`).join('');
    return `<div style="margin-top: ${tight?8:12}px; padding: ${tight?'9px 20px 10px':'13px 20px 14px'}; border-radius: 16px; background: ${PANEL}">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 16px"><div style="font-size: 15px; font-weight: 700; color: ${INK}">보험사 고객센터</div><div style="font-size: 12.5px; color: ${INK2}">청구 접수와 구비 서류는 담당자가 안내합니다.</div></div>
<div style="margin-top: ${tight?6:9}px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); column-gap: 14px; row-gap: ${tight?5:8}px">${grid}</div>
</div>` }

  /* 5쪽: 그 밖의 상황 x 보험사 표 */
  function events(ROW){ const E=rep.ev,cs=order(count(E.flatMap(x=>[...x[2].keys()]))),gw=cs.length>8?36:42,rw=cs.length>8?72:84; let nw=150,need=cs.map(co=>Math.max(...lab(co).map(x=>tw(x,12)*.95),...E.filter(x=>x[2].has(co)).map(x=>tw(x[2].get(co)[0],cs.length>8?12:12.8)))+(cs.length>8?8:9)); let lw=Math.max(150,...E.map(x=>tw(x[1],13)*.97+4)),k=(714-gw-lw-rw-sum(need))/need.length,dense=k<0; if(dense){lw=Math.max(150,...E.map(x=>tw(x[1],12.5)*.95+3));k=(714-gw-lw-rw-sum(need))/need.length} if(k<=-8)warn.push(`보험사가 ${cs.length}곳이라 상황별 표의 칸이 좁습니다. 글자가 겹치는지 보아 주십시오.`); const few=cs.length<6,ef=few&&ROW>24?14:dense?(k<-3?11.5:12):12.5; need=need.map(w=>Math.min(w+k,few?132:96)); nw=714-gw-rw-sum(need);
    const TH=`vertical-align: bottom; padding: 0 0 6px; border-bottom: 1px solid ${INK}; font-size: 12px`; let th=`<th scope="col" style="width: ${pc(gw)}; text-align: left; ${TH}; font-weight: 500; color: ${GREY}"><div>구분</div></th>\n<th scope="col" style="width: ${pc(nw)}; text-align: left; ${TH}; font-weight: 500; color: ${GREY}"><div>상황</div></th>\n`;
    cs.forEach((co,i)=>{th+=`<th scope="col" style="width: ${pc(need[i])}; text-align: center; ${TH}; line-height: 1.25; font-weight: 700; letter-spacing: -0.05em; color: ${INK}"><div>${lab(co)[0]}<br>${lab(co)[1]}</div></th>\n`}); th+=`<th scope="col" style="width: ${pc(rw)}; text-align: right; ${TH}; padding-right: 10px; font-size: 13px; font-weight: 700; color: ${INK}"><div>합계</div></th>\n`;
    let body=''; const cond=new Map(); E.forEach(([g,l,c,x],i)=>{ const g0=i===0||E[i-1][0]!==g,last=i===E.length-1||E[i+1][0]!==g,bb=`border-bottom: 1px solid ${last?END:LINE}`,gs=g.split('<br>'); let gt='<br>'; if(g0)gt=gs[0]; else if(gs.length>1&&((i>1&&E[i-1][0]===g&&E[i-2][0]!==g)||i===1))gt=gs[1];
      let r=`<th scope="row" style="height: ${ROW}px; padding: 0; text-align: left; vertical-align: middle; border-bottom: 1px solid ${last?END:'#FFFFFF'}"><div style="font-size: 13px; line-height: 1.1; font-weight: 700; color: ${INK}; white-space: nowrap">${gt}</div></th>\n<td style="padding: 0; vertical-align: middle; ${bb}"><div style="font-size: ${dense?12.5:few&&ROW>24?14:13}px; line-height: 1.3; font-weight: 500; letter-spacing: -${dense?.045:.03}em; white-space: nowrap">${l}</div></td>\n`;
      for(const co of cs){ const v=c.get(co),box=`margin: 0 ${dense?1.5:2}px; height: ${ROW-4}px; border-radius: 6px; display: flex; align-items: center; justify-content: center; white-space: nowrap; font-size: ${ef}px; line-height: 1; font-weight: 700; color: ${INK}; letter-spacing: ${dense?-.045:-.03}em`;
        if(v){ if(v[1]){const w=v[1].replace(/ 시$/,''),q=l+'\u0001'+w;(cond.get(q)||cond.set(q,[l,w,[]]).get(q))[2].push(co)} r+=`<td data-c="e:${i}|${co}" style="padding: 0; vertical-align: middle; ${bb}"><div style="${box}; ${v[1]?`background: #FFFFFF; border: 1px solid ${COND}`:`background: ${CELL}`}">${v[0]}</div></td>\n` } else r+=`<td style="padding: 0; vertical-align: middle; ${bb}"><div style="margin: 0 ${dense?1.5:2}px; height: ${ROW-4}px; border-radius: 6px; background: ${NONE}"></div></td>\n` }
      const w=x&&!x.includes('세대'); r+=`<td style="padding: 0 0 0 4px; vertical-align: middle; ${bb}">${w?`<div style="height: ${ROW-4}px; padding: 0 10px 0 4px; border-radius: 6px; background: ${B1.b}; color: ${B1.x}; display: flex; align-items: center; justify-content: flex-end; font-size: ${size(x,rw-20,few?15:13.5,12)}px; line-height: 1; font-weight: 700; letter-spacing: -0.035em; white-space: nowrap">${x}</div>`:x?`<div style="padding-right: 10px; text-align: right; font-size: 13px; color: ${GREY}">${x}</div>`:'<br>'}</td>\n`; body+=`<tr data-c="e:${i}">\n${r}</tr>\n` });
    const ks=key(`background: ${CELL}`,'보험사별 금액')+(E.some(x=>x[3]&&!x[3].includes('세대'))?key(`background: ${B1.b}`,'합계'):'')+(cond.size?key(`background: #FFFFFF; border: 1px solid ${COND}`,'조건이 있는 특약'):''),q=[]; if(cond.size)q.push('조건이 있는 특약: '+[...cond.values()].map(([l,w,v])=>`${v.join(' · ')} ${l.replace(/ [(]최고액[)]/g,'')}(${w})`).join(' · '));
    const pq=uniq(E.map(x=>/(\d+)% 이상 후유장해/.exec(x[1])).filter(Boolean).map(m=>+m[1])).sort((x,y)=>x-y),hi=pq.filter(x=>x>3); if(pq.length)q.push('후유장해의 %는 장해 정도입니다.'+(pq.includes(3)?' 3% 이상은 장해 정도에 비례하여 지급됩니다.':'')+(hi.length?` ${hi.map(x=>x+'%').join(' · ')} 이상은 그 정도 이상일 때만 지급됩니다.`:''));
    if(E.some(x=>x[1]==='자동차사고 부상 (등급별)'&&[...x[2].values()].some(v=>v[0].includes('~'))))q.push('자동차사고 부상은 부상 등급에 따라 금액이 달라 가장 작은 금액과 가장 큰 금액을 적었습니다.');
    /* 나누어 받는 금액을 모두 더해 적은 특약 */
    const DV=[[],[],[]];for(const c of rep.D.contracts)for(const r of c.riders){const z=(rep.where.get(r)||[]).some(w=>w[0]===5)?P.drip(r,c):0,m=z&&/소득보상금|생활자금|재활자금|생활지원금/.exec(r.name);if(z)DV[z].push(c.company+' '+(m?m[0]:short(r.name)))} if(DV[1].length)q.push(uniq(DV[1]).join(' · ')+'은 여러 번 나누어 받는 금액을 모두 더한 것입니다.');if(DV[2].length)q.push(uniq(DV[2]).join(' · ')+'은 나누어 받는 금액일 수 있어, 약관에서 확인한 뒤 안내합니다.');
    const t=`<table class="t" style="width: 100%; margin-top: 7px">\n<thead>\n<tr>\n${th}</tr>\n</thead>\n<tbody>\n${body}</tbody>\n</table>`,many=E.length>(FIVE?34:30),claimlaw='보험금 청구권의 소멸시효는 3년입니다(상법 제662조). ';
    return page(head(5,'수술 · 입원 · 사고 보험금 청구 안내','수술, 입원, 간병, 사고, 사망일 때 <b>청구할 보험사와 금액입니다.</b>','',many)+bar('단위: 만원',ks,many?6:10)+t+(q.length?notes(q,many?6:8):'')+(FIVE?'':calls(many))+foot('실제 지급 여부와 금액은 약관과 심사 결과에 따릅니다. '+(FIVE?'특정 질병 · 수술 · 치료 특약은 6쪽에 있습니다. ':claimlaw)+DATE),many?TIGHT:'') }

  /* 6쪽: 특약별 안내. 앞의 표에 금액이 적히지 않은 특약을 빠짐없이 이름과 금액으로 적는다 (두 단) */
  function riders(ROW){ const L=rep.list,CW=343,big=!TI.Rider,fs=big?(ROW>28?13.5:13):12.5,val=p=>p.map(x=>`${x.co} ${x.t}`).join(' · '),lines=x=>{const a=tw(x.t+(x.hold?' *':''),fs)*.97,b=tw(val(x.p),fs)*.97+12*x.p.length;return a+b+12<=CW?1:1+Math.ceil(b/CW)};
    /* 두 단의 높이가 비슷해지는 곳에서 나눈다. 묶음 제목만 단 끝에 남기지 않는다 */
    const HEAD=ROW+9,items=[]; L.forEach((x,i)=>{if(!i||L[i-1].g!==x.g)items.push({h:HEAD,g:x.g});items.push({h:ROW+(lines(x)-1)*(fs*1.35),x,i})}); const all=sum(items.map(x=>x.h)); let cut=items.length,best=1e9,acc=0; items.forEach((x,i)=>{ if(i&&!items[i-1].x){acc+=x.h;return} const right=all-acc+(x.x?HEAD:0),d=Math.max(acc,right)+(x.x&&L.filter(y=>y.g===x.x.g).length<6?ROW*2.5:0);   /* 몇 줄 안 되는 묶음은 되도록 두 단으로 쪼개지 않는다 */
      if(i&&d<best){best=d;cut=i} acc+=x.h }); if(L.length<8)cut=items.length;
    const hd=(g,more)=>`<h2 style="height: ${HEAD}px; padding-bottom: 3px; display: flex; align-items: flex-end; border-bottom: 1px solid ${INK}; font-size: 15px; line-height: 1.25; font-weight: 700; color: ${INK}">${P.GROUP5[g]}${more?`<span style="font-size: 12px; font-weight: 400; color: ${GREY}">&ensp;이어서</span>`:`<span style="margin-left: 7px; font-size: 14px; font-weight: 500; color: ${B2.x}">${L.filter(x=>x.g===g).length}</span>`}</h2>`;
    const line=({x,i})=>`<div data-c="l:${i}" style="min-height: ${ROW}px; box-sizing: border-box; padding: ${f1((ROW-1-fs*1.35)/2)}px 0; border-bottom: 1px solid ${LINE}; display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: 10px; font-size: ${fs}px; line-height: 1.35; letter-spacing: -0.03em"><div style="font-weight: 500; white-space: nowrap">${esc(x.t)}${x.hold?' *':''}</div><div style="margin-left: auto; text-align: right; color: ${INK2}">${x.p.map((q,j)=>`<span data-c="l:${i}|${q.co}" style="white-space: nowrap">${q.co} <b style="padding: 1px 6px; border-radius: 6px; background: ${CELL}; font-weight: 700; color: ${INK}">${q.t}</b></span>`).join('&ensp;')}</div></div>`;
    const col=(Q,first)=>`<div>${first!==undefined?hd(first,true):''}${Q.map(q=>q.x?line(q):hd(q.g)).join('')}</div>`,A=items.slice(0,cut),B=items.slice(cut),body=B.length?`<div style="margin-top: 4px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 28px; align-items: start">${col(A)}${col(B,B[0].x?B[0].x.g:undefined)}</div>`:`<div style="margin-top: 4px">${col(A)}</div>`;
    const q=[]; if(L.some(x=>x.g===7&&/납입면제/.test(x.t)))q.push('보험료 납입면제는 약관에서 정한 질병 · 장해일 때 이후 보험료를 내지 않는 특약입니다.'); if(L.some(x=>x.p.some(y=>y.t.includes('×'))))q.push('「×」는 같은 금액의 특약이 여러 개라는 뜻입니다.'); if(L.some(x=>x.p.some(y=>y.t.includes('~'))))q.push('금액이 범위로 적힌 특약은 종류나 수술 방법에 따라 지급액이 다릅니다.'); const star=L.some(x=>x.hold);
    return page(head(6,'특약별 보험금 청구 안내',`앞 쪽에 없는 특약 <b>${L.length}가지도 모두 적었습니다.</b>`,'<p class="h-by">단위: 만원</p>',!big)+body+(q.length||star?notes((q.length?[q.join(' ')]:[]).concat(star?['이름 뒤에 * 표시가 있는 특약은 지급 조건을 약관에서 확인한 뒤 안내합니다.']:[]),8):'')+calls(!big)+foot('실제 지급 여부와 금액은 약관과 심사 결과에 따릅니다. 보험금 청구권의 소멸시효는 3년입니다(상법 제662조). '+DATE),big?'':TIGHT) }

  /* 보장성 · 저축성 */
  const KN={'상해 · 운전자':'상해<br>운전자','반려동물':'반려<br>동물'},tile=(l,big,sub,C)=>`<div style="display: flex; flex-direction: column; gap: 2px; padding: 13px 18px 14px; border-radius: 16px; background: ${C.b}; color: ${C.x}"><div style="font-size: 13.5px; font-weight: 700; letter-spacing: -0.02em">${l}</div><div style="font-size: 29px; line-height: 1.24; font-weight: 700; letter-spacing: -0.055em; white-space: nowrap">${big}</div><div style="font-size: 12.5px; line-height: 1.4; color: ${C.s}">${sub}</div></div>`,wonp=v=>`${comma(v)}<span style="font-size: 16px; font-weight: 500">원</span>`;
  function moneyPage(ROW){ const CS=rep.CS,live=c=>c.c.paid_up?0:c.prem||0,sav=CS.filter(c=>c.kind==='저축성'),pro=CS.filter(c=>c.kind!=='저축성'),A=sum(pro.map(live)),S=sum(sav.map(live)),T1=A+S,rate=v=>T1?P.round(v*100/T1):0;
    const tiles=`<div style="margin-top: 14px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px">
${tile('월 보험료 합계',wonp(T1),`계약 ${CS.length}건 · 보험사 ${rep.cos.length}곳`,B1)}
${tile('보장성 보험',wonp(A),`${pro.length}건 · 월 보험료의 ${rate(A)}%`,BC)}
${tile('저축성 보험',wonp(S),sav.length?`${sav.length}건 · 월 보험료의 ${rate(S)}%`:'조회된 계약 없음',BC)}
</div>`;
    const G=P.ORDER.map(g=>[g,CS.filter(c=>c.kind===g)]).filter(x=>x[1].length),mx=Math.max(...G.map(x=>sum(x[1].map(live))))||1;
    const bars=G.map(([g,L])=>{const v=sum(L.map(live)),nop=L.every(c=>c.prem===null);return `<div style="display: grid; grid-template-columns: 118px minmax(0, 1fr) 92px 40px; column-gap: 10px; align-items: center; height: ${CS.length>22?21:23}px; font-size: 13.5px"><div style="white-space: nowrap"><b style="font-weight: 700">${g}</b> <span style="color: ${GREY}">${L.length}건</span></div><div style="height: 9px; border-radius: 5px; background: ${TRACK}"><div style="width: ${(v?Math.max(v/mx*100,1.5):0).toFixed(2)}%; height: 9px; border-radius: 5px; background: ${g==='저축성'?SAVE:INK}"></div></div><div style="text-align: right; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap">${nop?'별도 표시 없음':comma(v)+'원'}</div><div style="text-align: right; color: ${GREY}">${nop?'':v>0&&v*100/T1<.5?'1% 미만':rate(v)+'%'}</div></div>`}).join('');
    const th=[['구분',50,'left'],['보험사',95,'left'],['상품',216,'left'],['월 보험료',96,'right'],['가입',60,'right'],['납입 종료',66,'right'],['보장 종료',64,'right'],['갱신',67,'right']].map(([t,w,al])=>`<th scope="col" style="width: ${pc(w)}; text-align: ${al}; `+(t==='월 보험료'?`padding: 6px 11px 6px 0; font-size: 13px; font-weight: 700; color: ${INK}; background: ${CELL}; border-radius: 10px 10px 0 0; border-bottom: 1px solid ${INK}`:`padding: 0 0 6px; font-size: 12.5px; font-weight: 500; color: ${GREY}; border-bottom: 1px solid ${INK}`)+`"><div>${t}</div></th>\n`).join('');
    let body=''; for(const [g,L] of G)L.forEach((c,i)=>{ const last=i===L.length-1,fin=last&&g===G[G.length-1][0],W={b:CELL,l:EDGE,x:INK},mb=`padding: 0 11px 0 0; background: ${W.b}; border-bottom: 1px solid ${fin?W.b:W.l};${fin?' border-radius: 0 0 10px 10px;':''}`,bb=`border-bottom: 1px solid ${last?END:LINE}`,ls=(KN[g]||g).split('<br>'); let gt=i<ls.length?ls[i]:'<br>'; if(ls.length>1&&L.length===1)gt=g.replace('상해 · 운전자','운전자').replace('반려동물','동물');
      let ren=c.whole?'전체':c.ren.length?`특약 ${c.ren.length}개`:''; if(c.kind==='실손'&&!ren)ren='실손';
      const rc=ren?`<div style="display: flex; justify-content: flex-end"><div style="padding: 0 7px; border-radius: 9px; background: ${R1.b}; color: ${R1.x}; font-size: 12px; line-height: 18px; font-weight: 700; white-space: nowrap">${ren}</div></div>`:`<div style="font-size: 13px; color: ${END}">–</div>`,nm=esc(c.name),fs=tw(c.name,12.5)<214?12.5:12,td=(t,al,s)=>`<td style="padding: 0; text-align: ${al||'left'}; vertical-align: middle; ${bb}"><div style="font-size: 12.5px; white-space: nowrap; ${s||''}">${t}</div></td>\n`;
      body+=`<tr>\n<th scope="row" style="height: ${ROW}px; padding: 0; text-align: left; vertical-align: middle; border-bottom: 1px solid ${last?END:'#FFFFFF'}"><div style="font-size: 13px; line-height: 1.1; font-weight: 700; color: ${INK}; white-space: nowrap">${gt}</div></th>\n`+td(c.co,'',tw(c.co,13)<92?'font-weight: 700; font-size: 13px; letter-spacing: -0.02em':'font-weight: 700; font-size: 12px; letter-spacing: -0.06em')+td(nm,'',`font-size: ${fs}px; letter-spacing: -0.035em; color: ${INK2}`)+`<td style="text-align: right; vertical-align: middle; ${mb}"><div style="font-size: ${c.prem===null?12.5:14}px; font-weight: ${c.prem===null?400:700}; letter-spacing: -0.03em; color: ${c.prem===null?GREY:W.x}; white-space: nowrap">${c.prem===null?'표시 없음':comma(c.prem)+'원'}</div></td>\n`+td(c.start,'right',`color: ${INK2}`)+td(c.payend||'–','right',`color: ${INK2}`)+td(c.end,'right',`color: ${INK2}`)+`<td style="padding: 0; text-align: right; vertical-align: middle; ${bb}">${rc}</td>\n</tr>\n` });
    const q=[],np=uniq(CS.filter(c=>c.prem===null).map(c=>c.co)),fx=CS.filter(c=>c.c.product.includes('달러')).map(c=>c.co+' '+esc(c.name)),npk=CS.filter(c=>c.prem===null).every(c=>c.kind==='실손'); if(np.length)q.push(`${np.join(' · ')} ${npk?'실손의료비의 보험료는':'일부 계약의 보험료는'} 조회 자료에 따로 표시되지 않습니다.`); if(CS.some(c=>c.c.paid_up))q.push('납입이 끝난 계약은 월 보험료 합계에 넣지 않았습니다.'); if(fx.length)q.push(`${fx.join(' · ')}은 달러 계약으로, 원화 금액은 환율에 따라 달라집니다.`);
    if(CS.some(c=>c.mainonly&&c.kind==='저축성'))q.push('특약 없이 주계약만 있는 종신보험은 저축성으로 분류했습니다. 종신보험은 사망을 보장하는 보장성 상품입니다.'); q.push(`갱신 표시는 상품명과 특약명 기준이며, 자세한 내용은 ${PAGES}쪽 갱신 안내에 있습니다.`); if(YOUNG)q.push(esc(YOUNG));
    return page(head(PAGES-1,'보장성 · 저축성 보험 현황',!T1?'현재 내는 보험료가 없습니다.':S?`매달 내는 ${comma(T1)}원 가운데 <b>${comma(A)}원이 보장에 쓰입니다.</b>`:`매달 내는 <b>${comma(T1)}원이 모두 보장에 쓰입니다.</b>`)+tiles+h2('월 보험료 구성','',17)+`<div style="margin-top: 6px">${bars}</div>`+h2('계약 현황',`보장성 ${pro.length}건 · 저축성 ${sav.length}건`,17)+`<table class="t" style="width: 100%; margin-top: 7px">\n<thead><tr>\n${th}</tr></thead>\n<tbody>\n${body}</tbody>\n</table>`+notes(q,8)+foot('실효 · 해지 계약은 포함하지 않았습니다. 보장분석 조회 자료 기준. '+DATE)) }

  /* 갱신 안내 */
  function renewPage(G,LIM){ const CS=rep.CS,RN=rep.REN,nR=sum(RN.map(x=>x[2])),whole=RN.filter(x=>x[0].whole).map(x=>x[0]),sil=CS.filter(c=>c.kind==='실손'||c.c.riders.some(r=>r.kind==='실손'&&r.std.includes('의료비')&&!/의료비\(입원\+통원\)/.test(r.std))),gen=uniq(sil.map(c=>R.generation(c.c.start))).sort(),anyNext=RN.some(x=>x[0].next);
    const cut=count(CS.flatMap(c=>c.whole?[]:c.c.riders.filter(r=>r.name.trimEnd().endsWith('..')&&!P.isRen(r.name)).map(()=>c.co))),mx=Math.max(1,...rep.share.map(x=>x[1]+x[2]));
    const share=rep.share.filter(x=>x[1]+x[2]).map(([n,f,g])=>{ let seg=''; if(f)seg+=`<div style="width: ${(f/mx*100).toFixed(2)}%; height: 14px; border-radius: 5px; background: ${INK}"></div>`; if(g)seg+=`<div style="width: ${(g/mx*100).toFixed(2)}%; height: 14px; ${f?'margin-left: 2px; ':''}border-radius: 5px; background: ${AMBER}"></div>`;
      return `<div style="display: grid; grid-template-columns: 132px minmax(0, 1fr) 236px; column-gap: 14px; align-items: center; height: 30px; font-size: 13px"><div style="font-weight: 700; white-space: nowrap">${n}</div><div style="display: flex">${seg}</div><div style="display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; white-space: nowrap"><div style="text-align: right"><span style="color: ${GREY}">비갱신형</span> <b style="font-weight: 700">${f?fm(f):'없음'}</b></div><div style="text-align: right"><span style="color: ${GREY}">갱신형</span> <b style="font-weight: 700${g?`; color: ${R2.x}`:''}">${g?fm(g):'없음'}</b></div></div></div>` }).join('');
    const PRI=[['암 진단',0],['뇌',1],['심장',1],['심근경색',1],['유사암 진단',2]],rank=x=>Math.min(9,...PRI.filter(([w])=>x[0].includes(w)&&x[0].includes('진단')).map(p=>p[1]).concat(PRI.some(([w])=>x[0].includes(w)&&x[0].includes('진단'))?[]:[9]));
    const names=L=>{L=merge(L).sort((a,b)=>rank(a)-rank(b)||b[2]-a[2]);return L.slice(0,LIM).map(([a,v])=>`<div>${a} <b style="font-weight: 700; color: ${R2.x}">${v}</b></div>`).join('')+(L.length>LIM?`<div style="white-space: nowrap; color: ${GREY}">외 ${sum(L.slice(LIM).map(x=>x[3]))}개</div>`:'')};
    const tp=4.5+3.5*G,wrap=t=>`<div style="display: flex; flex-wrap: wrap; column-gap: 14px">${t}</div>`,th=[['보험사 · 상품',27,'left'],['갱신형 특약 (만원)',47,'left'],['보장 종료',10,'right'],['다음 갱신일',16,'right']].map(([t,w,al])=>`<th scope="col" style="width: ${w}%; text-align: ${al}; `+(t==='다음 갱신일'?`padding: 6px 12px 6px 0; font-size: 13px; font-weight: 700; color: ${R2.x}; background: ${R2.b}; border-radius: 10px 10px 0 0; border-bottom: 1px solid ${R1.l}`:`padding: 0 ${t==='보장 종료'?14:0}px 6px 0; font-size: 12.5px; font-weight: 500; color: ${GREY}; border-bottom: 1px solid ${INK}`)+`"><div>${t}</div></th>\n`).join('');
    const extra=sil.length&&!sil.every(c=>c.whole)?1:0,tot=RN.length+extra,tr=(co,nm,mid,end,last,nx)=>{const bb=`border-bottom: 1px solid ${last?END:LINE}`;return `<tr>
<td style="padding: ${f1(tp)}px 12px ${f1(tp)}px 0; vertical-align: top; ${bb}"><div><div style="font-size: 13.5px; line-height: 1.4; font-weight: 700">${co}</div><div style="font-size: 12.5px; line-height: 1.4; letter-spacing: -0.03em; color: ${INK2}">${esc(nm)}</div></div></td>
<td style="padding: ${f1(tp)}px 0; vertical-align: top; ${bb}"><div style="font-size: 12.5px; line-height: 1.5; letter-spacing: -0.025em; color: ${INK2}">${mid}</div></td>
<td style="padding: ${f1(tp)}px 14px ${f1(tp)}px 0; text-align: right; vertical-align: top; ${bb}"><div style="font-size: 13px; line-height: 1.5; white-space: nowrap">${end}</div></td>
<td style="padding: ${f1(tp)}px 12px; vertical-align: top; background: ${R2.b};${last?' border-radius: 0 0 10px 10px;':''} border-bottom: 1px solid ${last?R2.b:R2.l}">${nx?`<div style="text-align: right; font-size: 13.5px; line-height: 1.5; font-weight: 700; color: ${R2.x}; white-space: nowrap">${nx}</div>`:'<br>'}</td>
</tr>
`};
    let body=''; RN.forEach(([c,L],i)=>{body+=tr(c.co,c.name,wrap((c.whole?'<div style="font-weight: 700; color: #9A3146">계약 전체 갱신형</div>':'')+names(L)),c.end,i+1===tot,c.next)});
    if(extra){const g2=gen.map(x=>x+'세대').join(' · '),cyc={1:'3년 또는 5년',2:'1년 또는 3년'},s0=sil.find(c=>!c.whole)||sil[0];body+=tr(s0.co,s0.name,`<b style="font-weight: 700; color: #9A3146">실손의료비 (${g2})</b>&nbsp; 보험료가 갱신됩니다.`+(gen.length===1&&cyc[gen[0]]?` ${gen[0]}세대의 갱신 주기는 ${cyc[gen[0]]}입니다.`:''),s0.end,true,'')}
    const u=t=>`<span style="font-size: 16px; font-weight: 500">${t}</span>`,tiles=`<div style="margin-top: 14px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px">
${tile('갱신형 특약',nR+u('개'),`계약 ${CS.length}건 가운데 ${RN.length}건`,nR?R1:BC)}
${tile('계약 전체가 갱신형',whole.length+u('건'),whole.length?`월 보험료 ${comma(sum(whole.map(c=>c.prem||0)))}원`:'해당 계약 없음',whole.length?R1:BC)}
${tile('실손의료비',sil.length+u('건'),sil.length?gen.map(x=>x+'세대').join(' · ')+' · 보험료 갱신':'조회된 계약 없음',sil.length?R1:BC)}
</div>`;
    const chk=[[1,'갱신 주기와 다음 갱신일','증권과 보험사 조회로 확인'],[2,'갱신 후 보험료','갱신 시점의 나이와 위험률로 산정'],[3,'비갱신형 대안','같은 보장의 비갱신형 가입 가능 여부']].map(([i,a,b])=>`<div style="display: flex; gap: 10px; align-items: baseline"><div style="font-size: 16px; line-height: 1; font-weight: 700; color: ${R2.x}">${i}</div><div><div style="font-size: 13.5px; line-height: 1.4; font-weight: 700">${a}</div><div style="font-size: 12.5px; line-height: 1.45; color: ${INK2}">${b}</div></div></div>`).join(''),ks=key(`background: ${INK}`,'비갱신형')+key(`background: ${AMBER}`,'갱신형');
    const tbl=RN.length||extra?h2('갱신형 특약이 있는 계약',anyNext?`빈칸은 담당자가 확인하여 기재합니다.`:`다음 갱신일은 담당자가 확인하여 기재합니다.`,12+6*G)+`<table class="t" style="width: 100%; margin-top: 7px">\n<thead><tr>\n${th}</tr></thead>\n<tbody>\n${body}</tbody>\n</table>`:h2('갱신형 특약이 있는 계약','조회된 계약 없음',12+6*G);
    return page(head(PAGES,'갱신 안내',nR?`보험료가 오를 수 있는 <b>갱신형 특약이 ${nR}개 있습니다.</b>`:'보험료가 오르는 <b>갱신형 특약이 없습니다.</b>')+tiles+(share?h2('진단비 가운데 갱신형 비중',`<div style="display: flex; gap: 14px"><div>단위: 만원</div>${ks}</div>`,14+6*G)+`<div style="margin-top: 5px">${share}</div>`:'')+tbl+`<div style="margin-top: ${P.round(10+6*G)}px; padding: ${P.round(9+4*G)}px 20px ${P.round(11+4*G)}px; border-radius: 16px; background: ${PANEL}">
<div style="font-size: 13.5px; font-weight: 700">담당자 확인 사항</div>
<div style="margin-top: 8px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px">${chk}</div>
</div>`+(cut.size?notes([[...cut].map(([co,k])=>`${co} 특약 ${k}개`).join(' · ')+'는 조회 자료에 이름이 끝까지 나오지 않아 갱신 여부를 별도로 확인합니다.'],8):'')+foot('갱신형 특약은 갱신할 때 보험료가 다시 산정됩니다. '+(anyNext?'다음 갱신일은 이름에 갱신 주기가 적힌 상품만 표시했고, 그 밖의 갱신 주기와 갱신 후 보험료는 별도로 확인합니다. ':'갱신 주기 · 다음 갱신일 · 갱신 후 보험료는 조회 자료에 나오지 않아 별도로 확인합니다. ')+'갱신형 여부는 상품명과 특약명 기준입니다. '+DATE)) }

  /* 표지: 왼쪽에 이름과 핵심 보장 준비도, 오른쪽에 그 점수만큼 색이 찬 사람 */
  function cover(){ const [y,m,d]=o.issue.split('-').map(Number),nxt=`${y+1}년 ${m}월`,H=672;
    const line=(k)=>`<div style="display: grid; grid-template-columns: 118px 142px 50px; align-items: center; height: 34px"><div style="font-size: 14px; color: ${INK2}; white-space: nowrap">${Q.LNAME[k]}</div><div style="height: 5px; border-radius: 3px; background: #EADFD8"><div style="width: ${SC[k]?Math.max(SC[k],3):0}%; height: 5px; border-radius: 3px; background: ${INK}"></div></div><div style="text-align: right; font-size: 20px; line-height: 1; font-weight: 500; letter-spacing: -0.045em; white-space: nowrap">${SC[k]}<span style="font-size: 12.5px; letter-spacing: 0; margin-left: 1px">점</span></div></div>`;
    const big=(k,v,u,C)=>`<div style="padding: 11px 16px 12px; border-radius: 14px; background: ${C.b}; color: ${C.x}"><div style="font-size: 13px; font-weight: 500; color: ${C.s}">${k}</div><div style="font-size: 27px; line-height: 1.2; font-weight: 700; letter-spacing: -0.05em; white-space: nowrap">${v}<span style="font-size: 15px; font-weight: 500; letter-spacing: 0; margin-left: 2px">${u}</span></div></div>`;
    const B0C=BC,meta=(k,v)=>`<div style="display: flex; flex-direction: column; gap: 2px"><div style="font-size: 12px; color: ${GREY}">${k}</div><div style="font-size: 13.5px; font-weight: 500">${v}</div></div>`;
    const LS=['전체 보장 가입 현황','핵심 보장 가입 현황','최신 의료 트렌드와 보장','진단 · 치료 청구 안내','수술 · 입원 · 사고 청구 안내'].concat(FIVE?['특약별 청구 안내']:[],['보장성 · 저축성 보험 현황','갱신 안내']),half=Math.ceil(LS.length/2),item=(t,i)=>`<div style="display: grid; grid-template-columns: 26px minmax(0, 1fr); align-items: center; height: 30px; border-bottom: 1px solid ${LINE}"><div style="font-size: 14px; font-weight: 700; color: ${B2.x}">${i+1}</div><div style="font-size: 14px; font-weight: 500; white-space: nowrap">${t}</div></div>`;
    return MK().put(`<section class="ho" style="padding: 0">
<div style="position: relative; height: ${H}px; flex-shrink: 0; background: #FBF9F7; overflow: hidden">
${HO().man3({w:430,h:H,a:SC.core,k:0,bg:'#FBF9F7',sun:[214,350,196],fig:[214,66,578]},'position: absolute; right: 0px; top: 0px')}
<div style="position: absolute; left: 56px; top: 54px; font-size: 14px; font-weight: 700; color: #C8461A">최신 의료 트렌드 보장 컨설팅 케어맵</div>
<div style="position: absolute; left: 56px; top: 118px; width: 350px">
<h1 style="font-size: ${coverFs(o.name)}px; line-height: 1.24">${NM}<span style="font-weight: 300; color: ${INK2}"> 님<br>케어맵</span></h1>
<div style="margin-top: 16px; font-size: 16.5px; line-height: 1.5; color: ${INK2}">유니스 VIP 고객님에게만 제공되는<br>프리미엄 서비스입니다.</div>
</div>
<div style="position: absolute; left: 56px; top: 368px">
<div style="font-size: 14px; font-weight: 500; color: ${INK2}">핵심 보장 준비도</div>
<div style="margin-left: -7px; font-size: 124px; line-height: 1.06; font-weight: 250; letter-spacing: -0.065em; white-space: nowrap">${SC.core}<span style="font-size: 23px; font-weight: 500; letter-spacing: 0; margin-left: 7px">점</span></div>
</div>
<div style="position: absolute; left: 56px; top: 548px">
${['all','trend'].map(line).join('\n')}
</div>
</div>
<div style="flex-grow: 1; padding: 20px 56px 22px; display: flex; flex-direction: column; justify-content: space-between">
<div style="display: grid; grid-template-columns: 116px 116px 128px minmax(0, 1fr); gap: 12px">
${big('보험사',rep.cos.length,'곳',B0C)}${big('계약',rep.CS.length,'건',B0C)}${big('특약',comma(sum(rep.D.contracts.map(c=>c.riders.length))),'개',B0C)}${big('월 보험료',comma(rep.prem),'원',B1)}
</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 36px; border-top: 1px solid ${INK}">
<div>${LS.slice(0,half).map(item).join('')}</div>
<div>${LS.slice(half).map((t,i)=>item(t,i+half)).join('')}</div>
</div>
<div style="display: grid; grid-template-columns: repeat(4, max-content); justify-content: space-between">
${meta('발행 번호',esc(o.no))}${meta('발행일',`${y}년 ${m}월 ${d}일`)}${meta('기준 자료',`보장분석 조회 ${DATE.replace('조회 기준일 ','')}${o.pol?', 보험증권':''}`)}${meta('다음 정기 점검',nxt)}
</div>
<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 32px">
<div style="display: flex; flex-direction: column; gap: 2px"><div style="font-size: 12px; color: ${GREY}">분석 · 담당</div><div style="font-size: 17px; font-weight: 700">${esc(o.who||'○○○')}</div><div style="font-size: 13px; line-height: 1.5; color: ${INK2}">${o.office?esc(o.office):'한화생명금융서비스<br>VIP금융사업부 유니스'}${MK().reg(o.reg)?`<br>보험설계사 고유번호 ${MK().reg(o.reg)}`:''}</div></div>
<div style="width: 210px; padding-bottom: 8px; border-bottom: 1px solid ${INK}; font-size: 12px; color: ${GREY}">서명</div>
</div>
<p style="font-size: 12px; line-height: 1.5; color: ${GREY}">이 보고서는 ${NM} 님 본인 확인용입니다. 본인 외 열람 및 전달을 금합니다.</p>
</div>
</section>`) }
  const draw=(nm,v)=>({Cover:cover,All:()=>full(v),Core:()=>core(v),Trend:()=>trend(v),Claim:()=>claim(v),Event:()=>events(v),Rider:()=>riders(v),Money:()=>moneyPage(v),Renew:()=>renewPage(...v)})[nm]();
  return {draw,TI,cols,cnt,st,warn,names:NAMES.filter(n=>n!=='Rider'||FIVE),start:()=>({Cover:null,All:26,Core:50,Trend:1.25,Claim:3,Event:rep.ev.length>26?28:rep.ev.length>19?33:38,Rider:rep.list.length>44?26:rep.list.length>30?29:33,Money:rep.CS.length>14?29:rep.CS.length>9?34:42,Renew:[rep.REN.length>4?1:2,12]})} }

const NAMES=['Cover','All','Core','Trend','Claim','Event','Rider','Money','Renew'],MIN={All:17.5,Core:36,Event:17.5,Rider:17,Money:19},LOOSE={All:20.5,Core:46,Rider:20.5};
/* 한 쪽(A4)에 맞을 때까지 줄 높이를 스스로 줄인다. measure(html들) -> [{end,limit,rows,wide}] */
async function build(rep,o,measure){ const d=make(rep,o),V=d.start(),top={...V},html={},bad=[],grown=new Set(); let todo=d.names.slice(),turn=0;
  const per=(nm,x)=>nm==='Rider'?Math.max(6,rep.list.length/2):x.rows||10,GAP=9;      // 맨 아래 줄과 적어도 이만큼은 띄운다
  for(;turn<16&&todo.length;turn++){ for(const nm of todo)html[nm]=d.draw(nm,V[nm]); const m=await measure(todo.map(nm=>html[nm])),nxt=[];
    todo.forEach((nm,i)=>{ const x=m[i]; let over=x.end-x.limit; if(over<=.5&&MIN[nm]&&V[nm]>MIN[nm]&&(x.free||0)<GAP-1)over=GAP-(x.free||0); if(x.wide.length&&turn===0)bad.push([nm,'옆으로 넘침',x.wide]);
      if(over<=.5||nm==='Cover'){ if(MIN[nm]&&V[nm]<top[nm]&&!grown.has(nm)){grown.add(nm);const up=Math.min(top[nm],V[nm]+Math.floor(((x.free||0)-GAP)/per(nm,x)*2)/2);if(up>V[nm]){V[nm]=up;nxt.push(nm)}} return } let ok=true;
      if(MIN[nm]){const was=V[nm];V[nm]=Math.max(MIN[nm],was-Math.max(.5,Math.ceil(over/per(nm,x)*2)/2));ok=V[nm]<was;if(d.TI[nm]===false&&V[nm]<LOOSE[nm]){d.TI[nm]=true;V[nm]=top[nm];grown.delete(nm);ok=true}}
      else if(nm==='Trend'){V[nm]=Math.round((V[nm]-.05)*100)/100;ok=V[nm]>=.9}
      else if(nm==='Claim'){V[nm]=Math.round((V[nm]-(over>60&&V[nm]>.25?.5:.25))*100)/100;ok=V[nm]>=-.75} else{const [g,l]=V[nm];V[nm]=g>0||(l<=6&&g>-.5)?[Math.round((g-.5)*100)/100,l]:[g,l-2];ok=V[nm][1]>=3}
      if(ok)nxt.push(nm);else bad.push([nm,'한 쪽에 안 들어감',[Math.round(over)+'px']]) }); todo=nxt }
  return {names:d.names,html:d.names.map(n=>html[n]),V,turn,bad:bad.concat(todo.map(n=>[n,'한 쪽에 안 들어감',[]])),warn:d.warn,d} }
return {make,build,NAMES,ALL,DIAG,esc} })();
if(typeof module!=='undefined')module.exports=Pages;