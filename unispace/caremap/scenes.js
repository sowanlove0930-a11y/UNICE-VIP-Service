/* 발표 화면마다의 내용. 위에는 제목과 한 문장만, 화면에는 그림과 이름과 금액만 두고 설명은 눌렀을 때 보여 준다. */
const Scenes=H=>{
'use strict';
const {R,num,man,esc,sum,S,NAME,GRP,tile,tel,icon,chg}=H,N0=()=>H.N0(),Q=()=>H.Q(),cur=()=>H.cur(),X=H.X,sf=v=>man(v).replace(/만원$/,'만'),on=n=>n!==0;
const NC=R.CNAME;
const NM=R.SHORT;
const NT={ca_main:'매년 반복|치료',ca_np:'비급여|치료',carbon:'중입자|치료',target:'표적항암|치료',ca_out:'통원|치료',ca_sel:'선별급여|치료',meta_live:'전이암|생활비',bh_main:'뇌 · 심장|주요치료',circ_all:'순환계|통합치료',arr:'심장질환|(부정맥)',ward:'간호간병|통합병동',dementia:'치매 ·|장기요양'};
const NS={ca_np:'비급여(하이클래스)',ca_sel:'선별급여 치료비',carbon:'항암 중입자',radio:'항암방사선',chemo:'항암약물',target:'표적항암',heart:'허혈성심장질환',brain:'뇌혈관질환',arr:'심장질환(부정맥)',bh_main:'뇌심(순환계) 주요',circ_all:'순환계 통합치료',op:'질병 · 상해 수술',hosp:'입원일당',up1:'상급종합 1인실',up2:'상급종합 2~3인실',gen1:'종합병원 1인실',gen2:'종합병원 2~3인실',carer:'간병인사용',ward:'간호간병통합병동',dementia:'치매 · 장기요양'};
/* 받침이 있으면 앞, 없으면 뒤 */
const jo=(t,a,b)=>{const c=t.replace(/[^가-힣]+$/,'').slice(-1).charCodeAt(0)-0xAC00;return t+(c>=0&&c%28?a:b)};
const cut=t=>num(t)+'원';
/* ================= 1 · 2 · 3, 10 · 11 · 12: 보장 현황과 변화 ================= */
const sayL=L=>Say.list(H.M,cur(),L);
const grid=L=>L==='core'?`<div class="g14">${['ca','minor','target','ca_main','ca_np','brain','heart','arr','bh_main','silson','op_grade','op_n','carer','ward'].map((k,i)=>tile(k,NC[k],i)).join('')}</div>`
 :L==='all'?`<div class="g33">${GRPS().map(([t,A],g)=>`<div><h3>${t}</h3><ul style="grid-template-columns:repeat(${[4,2,3][g]},1fr)">${A.map((k,i)=>`<li>${tile(k,NM[k],i+g*5,{gap:26})}</li>`).join('')}</ul></div>`).join('')}</div>`
 :`<div class="g10">${['carbon','target','ca_out','ca_sel','meta_live','bh_main','circ_all','arr','ward','dementia'].map((k,i)=>tile(k,NT[k],i)).join('')}</div>`;
const GRPS=()=>H.GRP;
/* 제안 화면: 바뀐 보장만 앞으로 모아 크게 보여 준다. 신규 보장, 증액 보장, 줄어드는 보장 차례이고 그대로인 것은 맨 아래에 글로만 적는다 */
const ORD={core:['ca','minor','target','ca_main','ca_np','brain','heart','arr','bh_main','silson','op_grade','op_n','carer','ward'],all:R.ALL,trend:R.TREND},LBL={core:NC,all:NM,trend:NT},GT=[['nw','신규 보장'],['ad','증액 보장'],['dw','줄어드는 보장']],moved=(n,L)=>n>9&&cur()!=='now'&&R.LIST[L].some(k=>R.move(N0().T[k],Q().T[k])!=='same');
/* 두 줄 이름과, 한 줄로 이어 적을 때의 이름 */
const ONE={heart:'허혈성심장질환 진단비',arr:'심장질환(부정맥) 진단비',ward:'간호간병통합병동',hosp:'입원일당'},nmL=(L,k)=>LBL[L][k].replace('|','<br>'),nm1=(L,k)=>L==='trend'&&k==='arr'?'심장질환(부정맥)':L!=='core'&&ONE[k]||LBL[L][k].replace('|',' ').replace(/ \((최고액|1일)\)$/,'');
const gtile=(L,k,c,i)=>{const x=chg(k,cur());return `<li><button class="tl g ${c}" data-k="${k}" style="--d:${120+i*55}ms"><span class="pic"><i></i>${icon(k,'ic')}</span><span class="tx2"><b><span>${nmL(L,k)}</span><span>${nm1(L,k)}</span></b><em>${x.c?`<u>${x.c}</u>`:''}${x.t}</em>${[x.x,x.f].filter(Boolean).map(t=>`<small>${esc(t)}</small>`).join('')}</span></button></li>`};
function grouped(L){ const g=R.group(N0().T,Q().T,ORD[L]);let i=0;const q=[['유지',g.same,''],['확인 필요',g.ask,'no'],['미가입',g.none,'no']].filter(x=>x[1].length);
 return `<div class="gb${H.still?' still':''}">${GT.map(([c,t])=>g[c].length?`<section class="${c}"><header><p><b>${g[c].length}</b><i>가지</i></p><h2>${t}</h2></header><ul>${g[c].map(k=>gtile(L,k,c,i++)).join('')}</ul></section>`:'').join('')}${q.length?`<div class="qt">${q.map(([t,A,c])=>`<p class="${c}"><b>${t} ${A.length}가지</b><span>${A.map(k=>`<i>${nm1(L,k)}</i>`).join(' ')}</span></p>`).join('')}</div>`:''}</div>` }
/* 바뀐 보장이 몇 가지든 한 화면에 모두 들어오도록, 들어가는 가장 큰 크기를 찾는다. 한 줄에 놓는 수는 가장 긴 글자가 옆 칸에 닿지 않는 데까지만 늘린다.
   모양: '' 그림 아래에 글 → h 그림 옆에 두 줄 → s 그림 옆에 세 줄 (한 줄에 넷까지) → n 그림 없이 세 줄. 마지막에는 맨 아래의 이름을 접고 수만 적는다 (q0).
   휴대폰은 아래로 이어지므로 너비만 맞춘다 */
const STEP=[1.5,1.3,1.15,1,.9,.8,.7,.6,.5,.4,.3,.2,.1,0].map(z=>['',z,0]).concat([1,.8,.6,.4,.2,0].flatMap(z=>[['h',z,0],['s',z,0]]),[1,.6,.3,0].map(z=>['n',z,0]),[.6,.3,0].map(z=>['s',z,1]),[.6,.3,0].map(z=>['n',z,1])),CAP={'':8,h:3,s:4,n:5};
function fitG(){ const g=H.pg.querySelector('.gb');H.marks=[];if(!g)return;H.pg.style.transition='none';size1(g);H.marks=H.ph?[]:[...g.querySelectorAll('header')].map(e=>{let y=0;for(let n=e;n&&!n.classList.contains('stage');n=n.offsetParent)y+=n.offsetTop;return [y,y+e.offsetHeight]});H.pg.style.transition='' }
function size1(g){ const ph=H.ph,U=[...g.querySelectorAll('ul')].map(u=>({u,A:[...u.children].map(e=>e.firstElementChild),n:u.children.length})),N=sum(U.map(x=>x.n)),first=ph?1:N<=3?1.5:N<=5?1.15:1;
 /* a 는 금액과 줄 사이의 크기. 이름이 길어 그림과 이름을 줄여야 할 때도 높이가 남으면 금액은 키운다 */
 const set=(m,z,q,a)=>{const GAP=ph?6:m==='s'?8:10;['h','s','n'].forEach(c=>g.classList.toggle(c,c===m));g.classList.toggle('q0',!!q);g.style.setProperty('--z',z);g.style.setProperty('--a',a);let ok=true;
  const F=U.map(({u,A})=>Math.floor((u.clientWidth+GAP)/(Math.max(...A.map(e=>e.offsetWidth))+GAP))),even=(n,c)=>Math.ceil(n/Math.ceil(n/c));let C;
  if(ph)C=U.map(({n},i)=>{const w=n===2||n===4?2:Math.min(3,n);if(F[i]<w)ok=false;return even(n,Math.max(1,Math.min(w,F[i])))});
  /* 그림 옆에 글이 있는 모양은 위아래 줄이 맞도록 칸 수를 같게 한다 */
  else if(m){const f=Math.min(CAP[m],...F),most=Math.max(...U.map(x=>x.n));if(f<Math.min(3,most))ok=false;C=U.map(()=>Math.max(...U.map(({n})=>even(n,Math.max(1,Math.min(n,f))))))}
  else C=U.map(({n},i)=>{if(F[i]<1)ok=false;return even(n,Math.max(1,Math.min(n,CAP[m],F[i])))});
  U.forEach(({u},i)=>u.style.setProperty('--c',C[i]));
  /* scrollHeight 는 나타나는 움직임까지 재므로 마지막 줄이 끝나는 자리로 잰다 */
  const e=g.lastElementChild;return ok&&(ph||e.offsetTop+e.offsetHeight-g.offsetTop<=g.clientHeight+1)};
 for(const [m,z,q] of STEP){ if(!m&&z>first)continue;if(ph&&m)break;if(!set(m,z,q,z))continue;if(m)for(const a of [1,.8,.6,.4,.2])if(a>z&&set(m,z,q,a))return;return set(m,z,q,z) } }
/* 암 5년: 1년차 진단비, 2~5년차는 치료받는 해마다 나오는 금액. 조건이 붙은 금액은 옅게 그리고 조건을 함께 적는다. 제안으로 늘어난 몫만 주황 */
function years(s){ const q=H.M.S[s],p=N0(),free=o=>o.st==='part'?0:o.v,Y=R.yearly(q.T),Y0=R.yearly(p.T),y=Y.v,plus=x=>x.w||x.each?0:x.v,d0=free(p.T.ca)+plus(Y0),d1=free(q.T.ca)+plus(Y),h=moved(S.n,'trend')?(H.ph?150:196):104,top=Math.max(d1,d0,y*(Y.w?h/84:1),1),hh=v=>Math.max(24,h*v/top),b=y?hh(y):Y.k?40:58,[w,t]=R.yearlyText(Y),up=s!=='now'&&d1>d0,yu=s!=='now'&&!!Y.k&&(!Y0.k||Y.v>Y0.v||!!Y0.w&&!Y.w);
 return `<li class="a"><b class="${up?'up':''}">${d1?sf(d1):'없음'}</b><i style="height:${h*(d1/top)||24}px">${up?`<u style="height:${(100*(d1-Math.min(d0,d1))/d1).toFixed(1)}%"></u>`:''}</i><span>1년차</span></li>${[2,3,4,5].map(n=>`<li class="${Y.k?(Y.w?'y w':'y')+(yu?' up':''):'z'}"><i style="${Y.k?`height:${b.toFixed(0)}px;animation-delay:${n*110}ms`:''}"></i><span>${n}년차</span></li>`).join('')}<p class="${yu?'up':Y.k?'':'no'}" style="bottom:${b+36}px">${w?`<small>${esc(w)}</small>`:''}${t}</p>` }
/* 제안 화면에서는 두 칸이 오른쪽으로 모이므로 막대를 크게 그린다 */
const factHTML=big=>`<h2>암 5년 생존율</h2><button class="v" data-alive>74.4<i>%</i></button><ol class="yr${big?' big':''}"></ol>${big?'':`<div class="duo">${tile('ca_main',NT.ca_main,0)}${tile('ca_np',NT.ca_np,1)}</div>`}`;
function alive(){const F=R.FACT.alive;H.card(`<div class="ch t2"><div><h2>암 5년 생존율</h2><p class="bg">${F[0]}</p></div>${H.X_}</div><p class="tx">${F[1]}</p><div class="ft"><small>자료: ${F[2]}</small></div>`)}
/* 보험사별 표 */
const CO=(n,nar)=>{n=n.replace(/중앙회$/,'').replace(/생명보험$/,'생명');const m=n.match(/^(.+?)(생명|화재|손보|해상|금고|라이프|손해보험)$/);if(!m||n.length<4)return n;if(nar&&m[1].length===4)return m[1].slice(0,2)+'<br>'+m[1].slice(2);if(m[1].length<5)return m[1]+'<br>'+m[2];const t=m[1].endsWith('라이프')?m[1]:n,c=t.endsWith('라이프')?t.length-3:Math.ceil(t.length/2);return t.slice(0,c)+'<br>'+t.slice(c)},UNIT=(k,o,big)=>{const p=(R.PRE[k]||'').trim().replace('최고','최고액'),t=o&&p==='연'&&!R.nil(o)?R.pre(o).trim():p;return big||t===p?t:t==='최초 1회'?'1회':p};
const head=(c,nar)=>c.neu?'신규<br>'+esc(nar?c.name.replace(/보험.*$/,'').slice(0,2)||'상품':c.name.replace(/보험.*$/,'보험').replace('종합건강보험','종합건강')):CO(c.name,nar);
function cell(q,k,c){ const e=q.run.M[k]&&q.run.M[k][c.key];if(!e)return '<td></td>';const p=q.id!=='now'&&!c.neu?(q.kept.M[k]||{})[c.key]:null,more=c.neu||q.id!=='now'&&(!p||e.hi>p.hi);return `<td data-co="${esc(c.key)}" class="${e.mark==='lim'?'part ':''}${more?'new':''}"><span>${k==='silson'?(e.gen||[]).join('·')+'세대':num(e.hi)}</span></td>` }
function table(L){ const q=Q(),C=q.cols,ph=H.ph,h=H.H-600,big=L!=='all'&&!ph,G=GRPS(),has=A=>C.filter(c=>A.some(k=>q.run.M[k]&&q.run.M[k][c.key])),H1=C.length<=5?C:has(G[0][1]),H2=C.length<=5?C:has([...G[1][1],...G[2][1]]),
 /* 보험사가 많으면 암 쪽과 나머지 쪽에 그쪽 보험사만 세워 한 화면에 다 보이게 한다 */
 cw=(H.W-72-30-2*(C.length<=5?172:152))/Math.max(1,H1.length+H2.length),b2=!big&&!ph&&cw>=35,nar=b2&&cw<46,rh=ph?30:big?(L==='core'?27:31)+h*.05:b2?17.3+h*.045:21,fs=ph?13.5:big?16:(cw<39?12:12.5)+h*.01,nw=ph?124:big?238:nar?108:Math.round(118+h*.12);let i=0;
 const line=C=>k=>{const o=q.T[k],mv=cur()==='now'?'':R.move(N0().T[k],o);return `<tr class="${o.st}${mv==='up'?' up':''}" data-k="${k}" style="--d:${(i++)*(big?28:14)}ms"><th>${big?NAME[k]:NS[k]||NAME[k]}${UNIT(k,o,big)?`<small>${UNIT(k,o,big)}</small>`:''}</th>${C.map(c=>cell(q,k,c)).join('')}<td>${o.st==='none'?'미가입':o.st==='ask'?(big?'확인 필요':'확인'):o.st==='part'?(big?`<small>${R.text(o)}</small>`:'조건부'):k==='silson'?o.gen.join('·')+'세대':!o.v&&o.per?'1회 '+num(o.per):num(o.v)}</td></tr>`};
 const hd=C=>`<colgroup><col style="width:${nw}px">${C.map(()=>'<col>').join('')}<col style="width:${big?112:nar?44:54}px"></colgroup><thead><tr><th>단위 만원</th>${C.map(c=>`<th class="${c.neu?'new':''}">${head(c,b2&&cw<57)}</th>`).join('')}<th>합계</th></tr></thead>`;
 const tb=(G,C)=>`<table class="${nar?'nar':''}" style="--rh:${rh}px;--fs:${fs}px;--mw:${nw+C.length*(big?74:ph?50:58)+(ph?56:60)}px">${hd(C)}<tbody>${G.map(([t,A])=>(t?`<tr class="gh"><th colspan="${C.length+2}">${t}</th></tr>`:'')+A.map(line(C)).join('')).join('')}</tbody></table>`;
 return `<div class="tbw ${b2?'b2':big?'':'sc1'}"${b2&&C.length>5?` style="grid-template-columns:${152+cw*H1.length}fr ${152+cw*H2.length}fr"`:''}>${L!=='all'?tb([['',R.LIST[L]]],C):b2?tb([G[0]],H1)+tb([G[1],G[2]],H2):tb(G,C)}</div>` }
const legend=()=>`<div class="lg"><span><i></i>현재 보장</span>${cur()==='now'?'':'<span class="g"><i></i>새로 넣는 보장</span>'}<span class="p"><i></i>조건부 보장</span></div>`;
const cover=(n,L,t)=>({t,list:L,hero:L==='trend'?'side':'body',say:()=>n>9&&Say.good(H.M,cur(),L)||sayL(L),body:()=>moved(n,L)?grouped(L):grid(L),fit:n>9?fitG:null,redraw:n>9,table:()=>table(L),legend,side:L==='trend'?()=>factHTML(moved(n,L)):null,
 top:L==='trend'?()=>{const a=N0().sc.trend,b=Q().sc.trend;return `<div class="sc${b>a?' up':''}"><small>준비도</small>${a!==b?`<s>${a}</s><u>→</u>`:''}<b>${b}</b><i>점</i></div>`}:null,
 up:L==='trend'?(H,s)=>{const y=H.sd.querySelector('.yr');if(y)y.innerHTML=years(s)}:()=>{},
 press:L==='trend'?(H,t)=>{if(t.closest('[data-alive]')){alive();return true}}:null});
/* ================= 0 표지 ================= */
const front={hero:'cover',act:()=>['시작하기','start'],body:()=>{const q=N0();return `<div class="cv in"><h1>최신 의료 트렌드<br>보장 컨설팅 케어맵</h1><p class="vip">유니스 VIP 고객님에게만 제공되는<br>프리미엄 서비스입니다.</p><p class="nm">${esc(X.cust)} 고객님</p><dl><div><dt>보험사</dt><dd>${q.rep.cos.length}<small>곳</small></dd></div><div><dt>계약</dt><dd>${q.L.length}<small>건</small></dd></div><div><dt>특약</dt><dd>${q.n}<small>개</small></dd></div><div><dt>월 보험료</dt><dd>${num(q.prem)}<small>원</small></dd></div></dl><p class="of">담당 <b>${esc(X.who)}</b><br>한화생명금융서비스<br>VIP금융사업부 유니스<br>${X.date[0]}년 ${X.date[1]}월 ${X.date[2]}일</p></div>`}};
/* ================= 4 진단 청구 ================= */
const TAB4=[['ca','암',/^암/,[56,75]],['brain','뇌혈관질환',/^뇌출혈/,[90,100]],['heart','심장질환',/^급성심근/,[70,81]]];
const IC4={'암 진단':'ca','특정 암 추가':'ca_plus','유방 · 전립선암 진단':'ca','남녀특정암 진단':'ca_plus','일부 암 진단':'ca','두 번째 암 진단':'ca_plus','암 진단 생활비':'meta_live','뇌출혈 생활비':'b_hem','급성심근경색 생활비':'heart','유사암 진단':'minor','전이암 진단':'meta','암 수술':'ca_op','항암약물 · 방사선':'chemo','항암약물 치료':'chemo','항암방사선 치료':'radio','표적항암 치료':'target','중입자 치료':'carbon','암 주요치료':'ca_main','암 통원':'ca_out','유사암 치료':'minor_tx','뇌출혈 진단':'b_hem','뇌경색 진단':'b_inf','그 외 뇌혈관질환 진단':'b_etc','중대한 뇌졸중':'b_big','급성심근경색 진단':'heart','협심증 등 진단':'h_ang','중대한 급성심근경색':'h_big','심장질환(부정맥) 진단':'arr','수술':'bh_op','주요치료(순환계)':'bh_main','순환계 통합치료':'circ_all','약제':'drug','통원 1일':'bh_out'};
const NM4={'특정 암 추가':'특정 암|추가','유방 · 전립선암 진단':'유방 · 전립선암|진단','남녀특정암 진단':'남녀특정암|진단','일부 암 진단':'일부 암|진단','두 번째 암 진단':'두 번째 암|진단','뇌출혈 생활비':'뇌출혈|생활비','급성심근경색 생활비':'급성심근경색|생활비','암 진단':'암|진단','암 진단 생활비':'암 진단|생활비','유사암 진단':'유사암|진단','전이암 진단':'전이암|진단','암 수술':'암|수술','항암약물 · 방사선':'항암약물 ·|방사선','항암약물 치료':'항암약물|치료','항암방사선 치료':'항암방사선|치료','표적항암 치료':'표적항암|치료','중입자 치료':'중입자|치료','암 주요치료':'암|주요치료','암 통원':'암|통원','유사암 치료':'유사암|치료','뇌출혈 진단':'뇌출혈|진단','뇌경색 진단':'뇌경색|진단','그 외 뇌혈관질환 진단':'그 외 뇌혈관|질환 진단','중대한 뇌졸중':'중대한|뇌졸중','급성심근경색 진단':'급성심근경색|진단','협심증 등 진단':'협심증 등|진단','중대한 급성심근경색':'중대한 급성|심근경색','심장질환(부정맥) 진단':'심장질환|(부정맥)','수술':'뇌 · 심장|수술','주요치료(순환계)':'순환계|주요치료','순환계 통합치료':'순환계|통합치료','약제':'뇌 · 심장|약제','통원 1일':'뇌 · 심장|통원'};
/* 청구할 때 하는 말 */
const DO4={'특정 암 추가':'정해진 암 진단을 받으시면','유방 · 전립선암 진단':'유방암이나 전립선암 진단을 받으시면','남녀특정암 진단':'남녀특정암 진단을 받으시면','일부 암 진단':'일부 암 진단을 받으시면','두 번째 암 진단':'앞서 앓은 암과 다른 암 진단을 받으시면','뇌출혈 생활비':'뇌출혈 진단을 받으시면 매월','급성심근경색 생활비':'급성심근경색 진단을 받으시면 매월','암 진단 생활비':'암 진단을 받으시면 매월','암 수술':'암 수술을 받으시면','항암약물 · 방사선':'항암치료를 받으시면','항암약물 치료':'항암약물 치료를 받으시면','항암방사선 치료':'항암방사선 치료를 받으시면','표적항암 치료':'표적항암 치료를 받으시면','중입자 치료':'중입자 치료를 받으시면','암 주요치료':'암 주요치료를 받으시면','암 통원':'암으로 통원하시면','유사암 치료':'유사암 치료를 받으시면','그 외 뇌혈관질환 진단':'뇌동맥류 등 그 밖의 뇌혈관질환 진단을 받으시면','중대한 뇌졸중':'중대한 뇌졸중 진단을 받으시면','협심증 등 진단':'협심증 등 진단을 받으시면','중대한 급성심근경색':'중대한 급성심근경색 진단을 받으시면','수술':'뇌나 심장 수술을 받으시면','주요치료(순환계)':'뇌나 심장의 주요치료를 받으시면','순환계 통합치료':'순환계질환 통합치료를 받으시면','약제':'뇌나 심장 약제 치료를 받으시면','통원 1일':'뇌나 심장 질환으로 통원하시면'};
const amtW=t=>/[억만]$/.test(t)?t+(t.endsWith('억')?'원':'원'):/\d$/.test(t)?t+'만원':t;
/* 한 탭의 상황들: [{t, key, tot, co:[{co, v 보이는 금액, n 정렬값, w 조건, more}]}] */
function sits(id){ const rep=N0().rep,T=TAB4.find(x=>x[0]===id),i=rep.dis.findIndex(d=>T[2].test(d[0])),j=rep.dis.findIndex(d=>/치료 시$/.test(d[0])),out=[],first=T[0]==='ca'?'암 진단':T[0]==='brain'?'뇌출혈 진단':'급성심근경색 진단';
 const by=ps=>{const m=new Map();ps.forEach(p=>(m.get(p[0])||m.set(p[0],[]).get(p[0])).push(p));return [...m].map(([co,L])=>{const free=L.filter(p=>!p[3]),A=(free.length?free:L).slice().sort((a,b)=>b[4]-a[4])[0];return {co,v:amtW(A[2]),n:A[4],w:A[3]||A[1]?A[1]:'',more:L.length-1}}).sort((a,b)=>b.n-a.n)};
 if(i<0)return [{t:first,key:'',tot:'',n:0,co:[]}].concat(j>=0&&id!=='ca'?rows(j):[]); const d=rep.dis[i];
 out.push({t:first,key:'d:'+i,tot:d[2]?man(d[2]):'',n:d[2],co:d[3].map(([co,v,n])=>({co,v:man(v),n:v,w:'',more:0,k:n})).sort((a,b)=>b.n-a.n)});
 function rows(z){return rep.dis[z][4].map(([t,ps,x],m)=>{const c=by(ps),free=ps.filter(p=>!p[3]);return {t,key:`d:${z}.${m}`,tot:x?amtW(x):c.length===1?c[0].v:'',n:c[0]?c[0].n:0,co:c,cond:!free.length}})}
 return out.concat(rows(i),j>=0&&id!=='ca'?rows(j):[]) }
/* 처음에는 보험사가 있는 첫 상황을 고른다 */
const pick4=()=>{const L=sits(S.tab[4]),k=S.pick[4];return [L,L.find(x=>x.t===k)||L[0]]};
const claim4={t:'진단 · 치료 보험금 청구 안내',hero:'focus',tabs:()=>TAB4.map(x=>[x[0],x[1]]),who:()=>'어디에 청구하는지',sub:()=>['고객센터','calls'],
 call:()=>{const [,x]=pick4();return {t:x.t,v:x.co.length?big(x.tot||x.co[0].v):'없음',s:x.tot?'':x.co.length>1?'가장 큰 금액':'',f:TAB4.find(t=>t[0]===S.tab[4])[3]}},
 say:()=>{const [,x]=pick4(),a=DO4[x.t]||jo(x.t,'을','를')+' 받으시면';return x.co.length?`${a} <b>보험사 ${x.co.length}곳에 청구하십시오.</b>`:`${a} <b>받는 보험금이 없습니다.</b>`},
 body:()=>{const [L,x]=pick4(),mx=Math.max(1,...x.co.map(c=>c.n)),n=x.co.length,sm=L.length>7;
  return `<div class="q4${sm?' sm':''}"><ul class="st4" style="--n:${sm?Math.ceil(L.length/2):Math.max(5,L.length)};--pn:${L.length===5?5:4}">${L.map((s,i)=>`<li><button class="s4 ${s===x?'on':''} ${s.co.length?'':'z'}" data-sit="${esc(s.t)}" style="--d:${i*30}ms"><i>${icon(IC4[s.t]||'ca','')}</i><b>${(NM4[s.t]||s.t).replace('|','<br>')}</b></button></li>`).join('')}</ul>
  <div class="ins ${n>3||n===2?'c2':n===1?'c1':''} ${n>6?'cp':''}">${n?x.co.map((c,i)=>`<div class="in4" data-q="${x.key}" data-t="${esc(x.t)}" style="--d:${120+i*70}ms"><div class="nm4"><b>${esc(c.co)}</b>${tel(c.co)}</div><div class="am4"><b>${big(c.v)}</b>${c.w||c.more?`<small>${[c.w,c.more?`외 ${c.more}가지`:''].filter(Boolean).join(' · ')}</small>`:''}</div><u style="--w:${(100*c.n/mx).toFixed(1)}%"></u></div>`).join(''):`<p class="non4">가입한 보장이 없습니다.</p>`}</div></div>`},
 press:(H,t)=>{const b=t.closest('[data-sit]');if(!b)return false;S.pick[4]=b.dataset.sit;H.draw({quiet:1});return true}};
/* 금액 글자: 숫자는 크게, 단위는 작게 */
const big=t=>String(t).replace(/(억|만원|만|원)/g,'<i>$1</i>');
/* ================= 5 수술 · 입원 · 사고 청구 ================= */
const TAB5=[['op','수술',['수술'],[50,66]],['bed','입원 · 간병',['입원','간병'],[0,100]],['hurt','상해 · 후유장해',['상해','후유<br>장해'],[0,52]],['car','운전 · 배상',['운전','배상'],[0,100]],['real','실손 · 기타',['실손','기타'],[0,100]],['life','사망',['사망'],[0,100]]];
const DO5={op:'수술을 받으시면',bed:'입원하시면',hurt:'다치시면',car:'운전 중 사고가 나면',real:'병원비를 내시면',life:'가족이 받는 보험금은'};
const ev5=id=>{const T=TAB5.find(x=>x[0]===id);return N0().rep.ev.map((e,i)=>({e,i})).filter(({e})=>T[2].includes(e[0]))};
const top5=(id,L)=>{const W={op:[/질병 · 상해 수술 \(1회당\)$/,/종수술/],bed:[/^질병 · 상해 입원$/],hurt:[/골절 진단/],car:[/교통사고 처리지원금/],real:[/실손 입원/],life:[/질병 사망/,/상해 사망/]}[id];for(const w of W){const x=L.find(({e})=>w.test(e[1]));if(x)return x}return L[0]};
const KEY5=[[/^질병 · 상해 입원$/,'hosp'],[/^질병 · 상해 수술 \(1회당\)$/,'op'],[/^종수술/,'op_grade']];
const tot5=e=>{const z=KEY5.find(x=>x[0].test(e[1])),o=z&&N0().T[z[1]];if(o&&o.v&&o.st!=='part')return man(o.v);if(e[3]&&!/세대/.test(e[3]))return amtW(e[3]);const v=[...e[2].values()].map(x=>x[0]);return v.length===1?amtW(v[0]):amtW(v.slice().sort((a,b)=>mv(b)-mv(a))[0])},mv=t=>{const s=String(t).split('~').pop(),a=/([\d,.]+)억/.exec(s),b=/([\d,.]+)(만|$)/.exec(s.replace(/^.*억\s*/,''));const f=x=>x?+x[1].replace(/,/g,''):0;return f(a)*1e4+f(b)};
const event5={t:'수술 · 입원 · 사고 보험금 청구 안내',hero:'focus',tabs:()=>TAB5.filter(t=>ev5(t[0]).length).map(x=>[x[0],x[1]]),who:()=>'어디에 청구하는지',act:()=>['고객센터','calls'],
 call:()=>{const id=S.tab[5],L=ev5(id);if(!L.length)return null;const {e}=top5(id,L);const w=[...e[2].values()],all=w.every(x=>x[1]);return {t:e[1].replace('<br>',''),v:big(tot5(e)),s:/세대/.test(e[3])?e[3]:all?w.slice().sort((a,b)=>mv(b[0])-mv(a[0]))[0][1]:'',f:TAB5.find(t=>t[0]===id)[3]}},
 say:()=>{const id=S.tab[5],L=ev5(id);if(!L.length)return '가입한 보장이 없습니다.';const {e}=top5(id,L),n=new Set(L.flatMap(x=>[...x.e[2].keys()])).size,v=tot5(e);
  return id==='life'?`가족이 받는 보험금은 <b>${esc(e[1])} ${v}</b>입니다.`:id==='bed'?`하루 입원하시면 <b>${v.replace(/만원$/,'만원')}</b>을 받습니다. 청구할 곳은 ${n}곳입니다.`:`${DO5[id]} <b>보험사 ${n}곳에 청구하십시오.</b>`},
 body:()=>{const id=S.tab[5],L=ev5(id),C=[...new Set(L.flatMap(x=>[...x.e[2].keys()]))].sort((a,b)=>L.filter(x=>x.e[2].has(b)).length-L.filter(x=>x.e[2].has(a)).length||N0().rep.cos.indexOf(a)-N0().rep.cos.indexOf(b)),avail=H.H-600+424-44,rh=Math.max(21,Math.min(L.length<5?64:50,Math.floor(avail/Math.max(1,L.length)))),fs=Math.min(L.length<5?19:16.5,Math.max(13,rh*.5)),sumc=L.some(x=>x.e[3]&&!/세대/.test(x.e[3])),nw=Math.round(Math.min(C.length>7?170:230,Math.max(116,Math.max(0,...L.map(x=>x.e[1].length))*fs*.8+10))),tw=L.some(x=>/억/.test(x.e[3]))?84:66,cw=(H.W-396-nw-(sumc?tw:0))/Math.max(1,C.length)-4,vs=H.ph?14:Math.min(fs,cw/2.62),pick=top5(id,L);let i=0;
  return `<div class="tbw sc1"><table class="ev${sumc?'':' nos'}" style="--rh:${H.ph?34:rh}px;--fs:${H.ph?14:fs}px;--vs:${vs.toFixed(1)}px;--hf:${C.length>7?11.5:C.length>5?12:13.5}px;--mw:${(H.ph?140:nw)+C.length*62+(sumc?tw:0)}px"><colgroup><col style="width:${H.ph?140:nw}px">${C.map(()=>'<col>').join('')}${sumc?`<col style="width:${tw}px">`:''}</colgroup><thead><tr><th>단위 만원</th>${C.map(c=>`<th>${CO(c)}</th>`).join('')}${sumc?'<th>합계</th>':''}</tr></thead><tbody>${L.map(({e,i:n})=>`<tr data-q="e:${n}" data-t="${esc(e[1])}" class="${pick&&pick.i===n?'pk':''}" style="--d:${(i++)*26}ms"><th>${e[1]}</th>${C.map(c=>{const v=e[2].get(c);return v?`<td class="${v[1]?'part':''}"><span${C.length>6&&/억 ./.test(v[0])?' class="l2"':''}>${C.length>6?v[0].replace('억 ','억<br>'):v[0]}</span></td>`:'<td></td>'}).join('')}${sumc?`<td>${/세대/.test(e[3])?'':e[3]}</td>`:''}</tr>`).join('')}</tbody></table></div>`}};
/* ================= 6 특약별 청구 ================= */
const G6=['g_dx','g_op','g_tx','g_bed','g_tooth','g_car','g_paw','g_etc'],N6=['특정 질병|진단','특정 질병 ·|상해 수술','치료 ·|검사','입원 · 응급|통원','치아','운전 ·|생활','반려동물','그 밖의|특약'];
const list6=()=>{const L=N0().rep.list.map((x,i)=>({x,i})),f=(S.find||'').replace(/\s/g,'');return f?L.filter(({x})=>(x.t+x.p.map(p=>p.co).join('')).replace(/\s/g,'').includes(f)):L.filter(({x})=>x.g===+S.tab[6])};
const rows6=()=>{const L=list6();return L.length?L.map(({x,i})=>`<button class="r6" data-q="l:${i}" data-t="${esc(x.t)}"><b>${esc(x.t)}${x.hold?' *':''}</b><span>${x.p.map(p=>`${esc(p.co)} <i>${p.t}</i>`).join(' ')}</span></button>`).join(''):'<p class="non4">찾는 특약이 없습니다.</p>'};
const fill6=()=>{const e=H.pg.querySelector('.l6');e.style.setProperty('--rh',rh6()+'px');e.classList.toggle('lo',rh6()<41);e.innerHTML=rows6();e.scrollTop=0};
const rh6=()=>Math.max(37,Math.min(62,(H.H-600+430)/Math.ceil(Math.max(1,list6().length)/2)));
const rider6={refit:true,t:'특약별 보험금 청구 안내',hero:'side',act:()=>['고객센터','calls'],tabs:null,
 say:()=>{const n=N0().rep.list.length;return n?`앞 화면에 없는 특약 <b>${n}가지도 모두 적었습니다.</b>`:'모든 특약이 앞 화면에 있습니다.'},
 side:()=>{const L=N0().rep.list,c=g=>L.filter(x=>x.g===g).length,G=G6.map((k,g)=>g).filter(c);if(S.tab[6]==null||!G.includes(+S.tab[6]))S.tab[6]=G.slice().sort((a,b)=>c(b)-c(a))[0];return `<h2>그 밖의 특약</h2><p class="v7">${L.length}<i>가지</i></p><label class="fd"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><input id="fd6" placeholder="특약 찾기" value="${esc(S.find||'')}" autocomplete="off"></label><div class="m6">${G.map((g,i)=>`<button data-g6="${g}" class="${!S.find&&g===+S.tab[6]?'on':''}" style="--d:${i*50}ms"><i>${icon(G6[g],'')}</i><b>${N6[g].replace('|','<br>')}</b><em>${c(g)}</em></button>`).join('')}</div>`},
 body:()=>`<div class="l6 ${rh6()<41?'lo':''}" style="--rh:${rh6()}px">${rows6()}</div>`,
 press:(H,t)=>{const b=t.closest('[data-g6]');if(!b)return false;S.tab[6]=b.dataset.g6;S.find='';H.sd.querySelector('#fd6').value='';H.sd.querySelectorAll('[data-g6]').forEach(e=>e.classList.toggle('on',e===b));fill6();return true},
 input:(H,t)=>{if(t.id!=='fd6')return;S.find=t.value.trim();H.sd.querySelectorAll('[data-g6]').forEach(e=>e.classList.toggle('on',!S.find&&e.dataset.g6===S.tab[6]));fill6()}};
/* ================= 기둥 ================= */
/* parts: [[값, 색]] 아래에서 위로. 매끈하고 둥근 기둥. h 는 높이, w 는 너비, max 는 기둥 꼭대기의 값 */
function pillar(parts,o={}){ const h=o.h||PH(),w=o.w||64,T=o.max||sum(parts.map(p=>p[0]))||1,L=parts.filter(p=>p[0]>0);
 return `<div class="pil ${L.length?'':'nil'}" style="width:${w}px${o.at!==undefined?`;left:${o.at}px`:''}" aria-hidden="true">${L.map(([v,c])=>`<i class="${c}" style="height:${Math.max(9,h*v/T-(L.length>1?3:0)).toFixed(0)}px"></i>`).join('')}</div>` }
/* 기둥 높이: 넓은 화면은 화면 높이에 맞추고 휴대폰은 정해 둔다 */
const PH=()=>H.ph?198:Math.round(H.H-268);
/* at: 기둥 아래에서부터의 자리 (0~100) */
const mark=(at,cls,t,v,s,o={})=>`<div class="mk ${cls}" style="bottom:${(10+44+(o.h||PH())*at/100).toFixed(0)}px${o.x?`;left:${o.x}px`:''}"><span>${t}</span><b>${v}</b>${s?`<small>${s}</small>`:''}</div>`;
/* 두 덩이의 글자가 겹치지 않게 자리를 벌린다 */
const spread=(a,b,gap)=>{let x=a,y=b;if(y-x<gap){const m=(x+y)/2;x=m-gap/2;y=m+gap/2}const lo=Math.max(0,8-x);x+=lo;y+=lo;const hi=Math.max(0,y-92);return [x-hi,y-hi]};
/* ================= 7 보장성 · 저축성 ================= */
const live=c=>c.c.paid_up?0:c.prem||0,K7={'건강':'k_health','상해 · 운전자':'g_car','실손':'silson','종신':'k_life','어린이':'k_child','치아':'g_tooth','반려동물':'g_paw','저축성':'k_save'};
const con=(c,i,o={})=>`<button class="c7" data-c="${i}" style="--d:${(o.d||0)*40}ms"><i>${icon(K7[c.kind]||'k_health','')}</i><span><b>${esc(c.co)}</b><small>${esc(c.name)}</small></span><em>${o.v||(c.c.paid_up?'납입 완료':c.prem===null?'표시 없음':num(c.prem)+'원')}</em></button>`;
const money7={t:'보장성 · 저축성 보험 현황',hero:'side',refit:true,say:()=>{const L=N0().rep.CS,a=sum(L.filter(c=>c.kind!=='저축성').map(live)),b=sum(L.filter(c=>c.kind==='저축성').map(live)),t=a+b;return !t?'현재 내는 보험료가 없습니다.':b?`매달 내는 ${num(t)}원 가운데 <b>${num(a)}원이 보장에 쓰입니다.</b>`:`매달 내는 <b>${num(t)}원이 모두 보장에 쓰입니다.</b>`},
 side:()=>{const L=N0().rep.CS,A=L.filter(c=>c.kind!=='저축성'),B=L.filter(c=>c.kind==='저축성'),a=sum(A.map(live)),b=sum(B.map(live)),t=a+b||1,p=100*a/t,[x,y]=b?spread(p/2,p+(100-p)/2,26):[p/2,0];return `<h2>월 보험료</h2><p class="v7">${num(a+b)}<i>원</i></p>`+pillar([[a,'nv'],[b,'sk']])+mark(x,'nv','보장성 '+A.length+'건',num(a)+'<i>원</i>',Math.round(p)+'%')+(B.length?mark(b?y:92,'sk','저축성 '+B.length+'건',b?num(b)+'<i>원</i>':'납입 완료',b?Math.round(100-p)+'%':''):'')},
 body:()=>{const L=N0().rep.CS.map((c,i)=>({c,i})),A=Report.ORDER.flatMap(g=>L.filter(x=>x.c.kind===g&&g!=='저축성')),B=L.filter(x=>x.c.kind==='저축성'),n=A.length,two=n>7,h=Math.max(27,Math.min(58,(H.H-600+424-31-(B.length?40:0))/Math.max(1,(two?Math.ceil(n/2):n)+(B.length?(two?Math.ceil(B.length/2):B.length):0))));return `<div class="b7 ${two?'w2':''} ${h<44?'lo':''} ${h<34?'xs':''}" style="--ch:${h.toFixed(1)}px"><h3><i class="nv"></i>보장성 보험</h3><div>${A.map((x,j)=>con(x.c,x.i,{d:j})).join('')}</div>${B.length?`<h3><i class="sk"></i>저축성 보험</h3><div>${B.map((x,j)=>con(x.c,x.i,{d:n+j})).join('')}</div>`:''}</div>`}};
/* ================= 8 갱신 ================= */
const ren8=q=>({n:q.n,r:q.ren});
const share8=rep=>rep.share.filter(x=>x[1]+x[2]).map(([n,f,g])=>`<div class="sh8"><b>${n}</b><u><i class="nv" style="width:${100*f/(f+g)}%"></i><i class="rn" style="width:${100*g/(f+g)}%"></i></u><span>${g?`갱신형 <em>${man(g)}</em>`:'모두 비갱신형'}</span></div>`).join('');
const renew8={t:'갱신 안내',hero:'side',refit:true,say:()=>{const n=N0().ren;return n?`보험료가 오를 수 있는 <b>갱신형 특약이 ${n}개 있습니다.</b>`:'보험료가 오르는 <b>갱신형 특약이 없습니다.</b>'},
 side:()=>{const {n,r}=ren8(N0()),f=n-r,p=100*f/n,[x,y]=r&&f?spread(p/2,p+(100-p)/2,26):[50,50];return `<h2>특약</h2><p class="v7">${num(n)}<i>개</i></p>`+pillar([[f,'nv'],[r,'rn']])+(f?mark(x,'nv','비갱신형',num(f)+'<i>개</i>','보험료가 그대로'):'')+(r?mark(y,'rn','갱신형',num(r)+'<i>개</i>','보험료가 오를 수 있음'):'')},
 body:()=>{const rep=N0().rep,RN=rep.REN,ix=c=>rep.CS.indexOf(c);return `<div class="b8">${share8(rep)?`<div class="s8"><h3>진단비 가운데 갱신형</h3>${share8(rep)}</div>`:''}${RN.length?`<h3>갱신형 특약이 있는 계약</h3><div class="c8 ${RN.length>4?'t3':''} ${RN.length>6&&H.H<680||RN.length>9?'xs':''}">${RN.map(([c,,n],i)=>`<button data-r8="${i}" style="--d:${i*60}ms"><b>${esc(c.co)}</b><small>${esc(c.name)}</small><em>${n}<i>개</i></em><u>${c.next?'다음 갱신 '+c.next:'갱신 시기 확인 필요'}</u></button>`).join('')}</div>`:''}</div>`},
 press:(H,t)=>{const b=t.closest('[data-r8]');if(!b)return false;const [c,L,n]=N0().rep.REN[+b.dataset.r8];H.card(`<div class="ch t2"><div><h2>${esc(c.co)}</h2><p class="pn">${esc(c.name)}</p></div>${H.X_}</div><dl class="kv"><div><dt>갱신형 특약</dt><dd>${n}개</dd></div><div><dt>다음 갱신일</dt><dd>${c.next||'확인 필요'}</dd></div><div><dt>보장 종료</dt><dd>${c.end||'–'}</dd></div></dl>${c.whole?'<p class="tx">계약 전체가 갱신형입니다. 갱신할 때 보험료가 다시 정해집니다.</p>':''}<ul class="ls">${L.map(([t,v])=>`<li><b class="sm">${esc(t)}</b><div class="am"><span>${v.map(x=>x?man(x):'가입').join(' · ')}</span></div></li>`).join('')}</ul>`);return true}};
const SC={0:front,1:cover(1,'all','전체 보장 가입 현황'),2:cover(2,'core','핵심 보장 가입 현황'),3:cover(3,'trend','최신 의료 트렌드와 보장'),4:claim4,5:event5,6:rider6,7:money7,8:renew8,10:cover(10,'all','전체 보장 변화'),11:cover(11,'core','핵심 보장 변화'),12:cover(12,'trend','최신 의료 트렌드 변화')};
if(!N0().rep.list.length)delete SC[6];
if(typeof ScenesPlan!=='undefined')Object.assign(SC,ScenesPlan(H,{pillar,mark,spread,big,jo,sf,NM,K7,PH}));
return SC };
