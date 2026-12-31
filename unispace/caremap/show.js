/* 유니스 케어맵 발표 화면. 차례는 종이와 같다: 표지, 케어맵 결과 1~8, 제안 9~15.
   이 파일은 틀(크기 맞추기, 넘기기, 색이 차오르는 사람, 눌렀을 때 뜨는 창)이고 화면마다의 내용은 scenes.js 에 있다.
   견본이면 window.EXAMPLE 로 바로 열고, 프로그램 안에서는 부모 화면이 넘겨준 자료로 연다. */
const Show=(()=>{
'use strict';
const $=s=>document.querySelector(s),R=Ready,num=Model.num,man=R.man,st=$('#st'),pg=$('#pg'),sd=$('#sd'),cd=$('#cd'),co=$('#co'),cvs=$('#bd'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,INAPP=parent!==self&&!window.EXAMPLE;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),sum=a=>a.reduce((x,y)=>x+y,0);
let X=null,M=null,SC=null,SEQ=[0],tick=0;
const S={n:0,plan:'now',view:'pic',tab:{},pick:{}},H={$,st,pg,sd,cd,S,R,num,man,esc,sum,calm,INAPP};
const two=()=>S.n>=9,cur=()=>two()?S.plan:'now',Q=()=>M.S[cur()],N0=()=>M.S.now,def=()=>SC[S.n],isPh=()=>st.classList.contains('flow');
const NAME=Object.fromEntries(Rules.ITEMS.map(x=>[x[0],x[2]]));
/* ---------- 그림 칸 ---------- */
const icon=(k,c)=>`<svg${c?` class="${c}"`:''} viewBox="0 0 48 48" aria-hidden="true">${Icons[k]||''}</svg>`,RING='<svg class="rg" viewBox="-54 -54 108 108" aria-hidden="true"><g transform="rotate(-90)"><circle r="45"/><circle class="v" r="45"/></g></svg>';
/* 고리는 하나: 찬 만큼이 권장 금액에 견준 준비도다. 늘어난 보장은 고리와 바탕이 주황이 된다 */
const pic=k=>`<span class="pic"><i></i>${RING}${icon(k,'ic')}</span>`;
const tile=(k,nm,i,o={})=>`<button class="tl" data-k="${k}" style="--d:${o.still?0:Math.round(i*(o.gap||45))}ms">${pic(k)}<b>${nm.replace('|','<br>')}</b><em></em><small></small></button>`;
const val=(o,z)=>{let t=R.text(o);if(o.st==='part')return t;if(o.k==='op_grade'||o.k==='op_n')t=t.replace('최고 ','');if(z)t=t.replace(/^(연 최대|최초 1회|연|1일|1회|월) /,'').replace(/(억 [\d,]+만)원$/,'$1');return t};
/* 제안으로 달라진 한 칸: c 금액 앞의 작은 말, t 큰 글자, f 아래 작은 글, x 조건부 보장의 까닭. 신규와 범위가 넓어진 보장은 받는 금액을, 증액과 감액은 차이를 크게 적는다 */
const much=o=>o.v||o.per,unit=o=>{const p=R.pre(o);return /^최고/.test(p)?'':p},had=o=>'현재 '+(R.nil(o)?'미가입':o.st==='part'||o.k==='silson'?R.text(o):unit(o)+R.short(much(o)));
function chg(k,s){ const o=M.S[s].T[k],w=N0().T[k],mv=R.move(w,o),d=much(o)-much(w),part=o.st==='part',x=part&&much(o)?R.text(o):'';
 if(mv==='down')return R.nil(o)?{c:'',t:'없어짐',f:had(w),x:''}:k==='silson'||part&&w.st!=='part'||d>=0?{c:'',t:R.text(o),f:had(w),x:''}:{c:'',t:'−'+man(-d),f:part?'현재 '+unit(w)+R.short(much(w)):had(w),x};
 if(k==='silson'||!much(o))return {c:'',t:R.text(o),f:R.nil(w)?'':had(w),x:''};
 if(R.nil(w)||w.st==='part'&&!part||!w.v!==!o.v||d<=0)return {c:unit(o).trim(),t:man(much(o)),f:R.nil(w)?'':had(w),x};
 return {c:'',t:'+'+man(d),f:w.st==='part'?'현재 '+unit(w)+R.short(much(w)):had(w),x} }
/* 한 칸을 상태 s 로 칠한다 */
function paint(el,s){ const k=el.dataset.k,q=M.S[s],o=q.T[k],w=N0().T[k],p=q.sp[k],mv=s==='now'?'same':R.move(w,o),z=el.closest('.g33'),pc=el.querySelector('.pic'),em=el.querySelector('em'),sm=el.querySelector('small');
 el.className='tl '+o.st+(mv==='up'?' up':mv==='down'?' down':'');fill(pc,p); em.innerHTML=val(o,z).replace(/[&<>]/g,'').replace(/^(연 최대|최초 1회) /,'<i>$1</i> ');sm.className='';sm.textContent='';if(z)return;if(o.st==='low'&&s==='now'){sm.className='lk';sm.textContent=R.lack(o)} }
const fill=(pc,p)=>{const v=Math.max(0,Math.min(1,p.r1||0));pc.style.setProperty('--v',v.toFixed(3));pc.classList.toggle('z',v<.005)};
const paintAll=s=>st.querySelectorAll('#pg .tl[data-k]:not(.g),#sd .tl[data-k]').forEach(e=>paint(e,s));
/* 다음다음 그림에서 바꾸어야 움직임이 보인다 */
const later=f=>requestAnimationFrame(()=>requestAnimationFrame(f));
/* ---------- 전화 ---------- */
const PHONE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.6L9.6 8.4L7.6 10.4C8.8 13 11 15.2 13.6 16.4L15.6 14.4L20.4 16.8V19.6C20.4 20.4 19.8 21 19 21C10.6 21 3 13.4 3 5C3 4.2 3.6 3.6 4.4 3.6Z"/></svg>';
const tel=c=>{const t=Report.TEL[c];return t?`<a class="tel" href="tel:${t.replace(/[^\d]/g,'')}">${PHONE}${t}</a>`:'<span class="tel no">담당자 안내</span>'};
/* ---------- 눌렀을 때 뜨는 창 ---------- */
const X_='<button class="x" aria-label="닫기">×</button>';
function card(h,cls){ told=new Set();cd.innerHTML=`<div class="card ${cls||''}" role="dialog">${h}</div>`;cd.hidden=false;const l=cd.querySelector('.ls');if(l)l.scrollTop=0 }
const shut=()=>{cd.hidden=true;cd.innerHTML=''};
const amt=r=>r.kind==='실손'?'가입':r.a||r.amt?man(r.a||r.amt):'가입',hd=t=>`<li class="hd">${t}</li>`;
/* 금액 아래의 작은 글: 해지했는지, 치료 한 가지의 금액인지, 가입금액의 몇 %인지 */
const sub=r=>r.off?r.off:r.pk?'':r.bs?esc(r.bs):r.a&&r.a!==r.amt&&r.kind!=='실손'?`가입금액 ${man(r.amt)}의 ${Math.round(100*r.a/r.amt)}%`:'';
/* 몇 번 나오는지: 약관에서 확인했거나 이름에 적힌 수술 특약만 금액 아래에 한 줄 더 적는다. sd = 한 줄로 모은 담보명들 */
const fqh=A=>A.map(t=>`<small class="fq">${esc(t)}</small>`).join(''),fq=(r,sd)=>r.off?'':fqh(Rules.freq(r.name,sd||[r.std],r.ck,r.st,r.cx));
/* 1종 · 2종처럼 종만 다른 특약은 한 줄로 모은다. u = 합계에 드는 특약인지 */
const grade=n=>{const m=n.match(/(^|[^-~\d])([1-9])종/);return m?+m[2]:0},ungrade=n=>n.replace(/\([1-9]종(수술)?\)|_[1-9]종/,'').replace(/\([1-9]종, */,'(').replace(/^[1-9]종/,'');
/* 서류에 담보명만 다르게 두 줄로 적힌 한 특약(암수술 · 항암방사선약물치료비처럼)은 그 가운데 하나만 합계에 들므로 한 줄로 모은다 */
const hurt=t=>/상해|재해/.test(t)?'상해':/질병/.test(t)?'질병':'',twice=(k,x,r)=>x&&!x.sd.includes(r.std)&&(k==='bh_op'||!(x.u&&r.u)||r.w.length>0&&hurt(x.sd[0])!==hurt(r.std));
/* 계약은 다른데 이름과 조건이 똑같은 줄에는 가입한 때를 적어 가린다. pd = 상품 이름이 함께 보이는 창 */
function since(out,pd){ const D=new Map();out.forEach(x=>{const t=[whole(x),x.tag,x.r.w.join(),x.r.off||'',x.r.neu||'',pd?x.r.pd:''].join('|');(D.get(t)||D.set(t,[]).get(t)).push(x)});
 D.forEach(A=>{if(new Set(A.map(x=>x.r.no)).size<2)return;const ym=x=>String(x.r.st||'').slice(0,7),yr=new Set(A.map(x=>ym(x).slice(0,4))).size===A.length;A.forEach(x=>{const [y,m]=ym(x).split('-');if(+y&&+m)x.tag=[x.tag,`${+y}년 ${yr?'':+m+'월 '}가입`].filter(Boolean).join(', ')})}) }
function gather(k,L,pd){ const G=new Map(),P=new Map(),out=[];L.forEach(r=>{const g=k==='op_grade'&&!r.w.length?grade(r.name):0,key=[r.no,r.off||'',ungrade(r.name)].join('|'),h=g?G.get(key):null;if(h&&!h.gs.some(x=>x[0]===g)){h.gs.push([g,r.a||r.amt]);h.u=h.u||r.u;return}const tk=g||r.pr?'':[r.no,r.off||'',r.name,r.a||r.amt,cond(r)].join('|'),y=tk&&P.get(tk);if(twice(k,y,r)){y.sd.push(r.std);y.u=y.u||!!r.u;return}const x={r,u:!!r.u,gs:g?[[g,r.a||r.amt]]:[],sd:[r.std]};if(g&&!h)G.set(key,x);if(tk&&!y)P.set(tk,x);out.push(x)});
 out.forEach(x=>{x.gs.sort((a,b)=>a[0]-b[0]);x.many=x.gs.length>1;x.v=x.many?Math.max(...x.gs.map(g=>g[1])):x.r.a||x.r.amt||0;x.nm=x.many?ungrade(x.r.name):sil(x.r)});called(out);out.forEach(x=>{const T=out.filter(y=>y.nm===x.nm&&!y.r.w.length&&y.r.no===x.r.no);x.tag=x.sd.length>1?x.r.w.length?[...new Set(x.sd.map(hurt))].filter(Boolean).sort().reverse().join(' · '):x.sd.join(' · '):T.length>1&&new Set(T.map(y=>y.r.std)).size===T.length?x.r.std:'';x.dim=!x.u&&out.some(y=>y.u&&y.v>x.v)});since(out,pd);return out.sort((a,b)=>b.u-a.u||b.v-a.v) }
/* 실손은 서류의 특약 이름이 「상해(일반상해,전체상해를 의미)」뿐이라, 담보명을 풀어 「상해 입원의료비」로 적는다 */
const sil=r=>r.kind==='실손'&&/(의미|포괄)\)/.test(r.std||'')?r.std.replace(/^상해\+질병\([^)]*\)/,'상해 · 질병 ').replace(/^(상해|질병)\([^)]*\)/,'$1 ').replace('(입원+통원)',' (입원 · 통원)').trim():r.name;
const grid5=x=>x.many?`<p class="gl">${x.gs.map(([g,a])=>`<span${a===x.v?' class="on"':''}><i>${g}종</i>${R.short(a)}</span>`).join('')}</p>`:'';
const cond=r=>r.w.length?r.w.join(', '):r.hu,lines=x=>x.sd.length>1?` data-n="${x.sd.length}"`:'';
/* 긴 특약 이름은 괄호 앞에서 줄이 바뀌게 한다. 주계약은 어느 상품의 것인지 함께 적는다 */
const cw=t=>esc(t).replace(/ 시(?=,|$)/g,'\u00a0시'),nmh=t=>esc(t).replace(/(?!^)([(\[])/g,'<wbr>$1'),whole=x=>/^(주계약|보통약관|기본계약)/.test(x.sn)&&x.r&&x.r.pd?x.r.pd+' '+x.sn:x.sn;
const called=X=>{const N=new Map();X.forEach(x=>{const k=Report.plain(x.nm)||x.nm;(N.get(k)||N.set(k,new Set()).get(k)).add(x.nm);x.sn=k});X.forEach(x=>{if(N.get(x.sn).size>1)x.sn=x.nm});return X};
/* 약관에서 확인한 지급 조건: 한 번만 나오는 특약, 간병비 기준, 가입한 지 1년이 안 된 계약 */
const known=L=>L.filter(r=>!r.off&&!r.neu).map(r=>({co:r.co,name:r.name,start:r.st,pd:r.pd,pf:r.pf})),tips=(k,L)=>Report.tips(k,known(L),Report.now(M.doc.date)).map(t=>`<p class="tx">${esc(t)}</p>`).join('');
/* 약관에서 확인한 그 보험사만의 조건: 그 보험사의 특약 아래에 한 번만 적는다 */
let told=new Set();const says=(k,L)=>Report.says(k,known(L),Report.now(M.doc.date)).filter(t=>!told.has(t)&&told.add(t)).map(t=>`<p class="sy">${esc(t)}</p>`).join('');
/* 보험사마다 한 묶음: 이름과 그 보험사의 금액을 위에 한 번만 적고 특약은 그 아래에 모은다. 몇 번 나오는지는 늘 특약 줄의 오른쪽에 적는다 (특약이 하나뿐이어도). all = 그 보험사의 금액 (없으면 특약마다 적는다), o.hu 조건 자리에 상해라고 적을지 */
function firms(k,L,all,o={}){ const G=new Map(),say=r=>o.hu?cond(r):r.w.join(', ');L.forEach(r=>{const z=r.ck+(r.off?' ×':'');(G.get(z)||G.set(z,[]).get(z)).push(r)});
 const line=(x,one)=>{const r=x.r,s=sub(r),f=fq(r,x.sd),t=[say(r),x.tag].filter(Boolean).join(', '),c=one?(f?`<div class="am">${f}</div>`:''):`<div class="am"><span>${x.many?man(x.v):amt(r)}</span>${s?`<small>${s}</small>`:''}${f}</div>`;return `<div class="rl${!one&&x.dim&&!r.off&&!o.if?' dim':''}${r.neu&&!r.off?' new':''}"${lines(x)}><p>${nmh(whole(x))}${t?` <span>(${cw(t)})</span>`:''}${r.plus?'<i class="chip g">더한 특약</i>':''}${r.pk?`<small class="pq">${esc(r.pk)}</small>`:''}</p>${c}${grid5(x)}</div>`};
 return [...G.values()].map(A=>{const X=gather(k,A);return {A,X,v:all?all(A[0].ck):X.length>1?0:X[0].v}}).sort((a,b)=>(b.v||b.X[0].v)-(a.v||a.X[0].v)).map(({A,X,v})=>{const h=A[0],one=X.length===1,s=one?sub(X[0].r):'';
  return `<li class="fm${h.off?' off':A.every(r=>r.neu)?' new':''}${o.if?' if':''}"><b>${h.neu&&!h.plus?'신규 '+esc(h.pd):esc(h.co)}</b><div class="am"><span>${one?(X[0].many?man(X[0].v):amt(X[0].r)):v?man(v):''}</span>${s?`<small>${s}</small>`:''}</div>${X.map(x=>line(x,one)).join('')}${says(k,A)}</li>`}).join('') }
const twin=L=>L.some(r=>r.pr)?' 병에 따라 두 특약 가운데 하나에서만 나오는 보험금은 한 번만 넣었습니다.':'';
/* 병으로 받을 때와 다쳐서 받을 때로 나누는 제목 */
const SD=Rules.SIDE,sec=(t,s,v,c)=>`<li class="sec${c||''}"><div><b>${t}</b><small>${s}</small></div>${v?`<em>${man(v)}</em>`:''}</li>`,IF=()=>sec('조건이 맞을 때 따로 나오는 보장','합계에 넣지 않은 금액',0,' hs');
function sides(k,A,B,E){ const z=SD[k],tot=(L,i)=>sum([...new Set(L.map(r=>r.ck))].map(c=>E[c].both[i]));if(!z||!B.length)return firms(k,A,c=>z&&E[c].both?E[c].both[0]:E[c].hi);
 return (A.length?sec(`질병 ${z}`,`병으로 ${z}할 때, 합계에 넣은 금액`,tot(A,0))+firms(k,A,c=>E[c].both[0]):'')+sec(`상해 ${z}`,`다쳐서 ${z}할 때, 합계에 넣지 않은 금액`,tot(B,1),' hs')+firms(k,B,c=>E[c].both[1]) }
/* 창의 특약 목록: 합계에 드는 특약 먼저, 다쳐서 받는 특약과 조건이 맞을 때만 나오는 특약은 따로, 해지하거나 뺀 특약은 맨 아래 */
function listing(k,s,L){ const E=M.S[s].run.M[k]||{},o=M.S[s].T[k],on=L.filter(r=>!r.off),Z=L.filter(r=>r.off),gone=Z.length?hd('없어지는 보장')+firms(k,Z):'';
 if(o.st==='part')return firms(k,on,c=>E[c].hi,{hu:1})+gone;
 const once=!o.v&&o.per,A=on.filter(r=>(!r.w.length||r.pr||once&&E[r.ck].mark==='note')&&!r.hu),B=on.filter(r=>r.hu&&!r.w.length&&E[r.ck].both),C=on.filter(r=>!A.includes(r)&&!B.includes(r));
 return sides(k,A,B,E)+(C.length?IF()+firms(k,C,null,{if:1,hu:1}):'')+gone }
/* 33가지 가운데 하나. c 가 있으면 표에서 그 보험사의 칸을 누른 것이다 */
function open(k,c){ const s=cur(),q=M.S[s];if(c&&q.run.M[k]&&q.run.M[k][c])return mine(k,c); const o=q.T[k],w=N0().T[k],mv=s==='now'?'same':R.move(w,o),I=M.inside(s,k),L=I.rows,tr=R.TREND.includes(k)&&(SC[S.n]||{}).list==='trend',F=R.FACT[k],part=o.st==='part',on=L.filter(r=>!r.off),Z=L.filter(r=>r.off);
 const rows=(o.ask||[]).length?hd('이 보장에 들어갈 수 있는지 확인할 특약')+o.ask.map(r=>`<li class="if"><b>${esc(r.co)}</b><p>${esc(Report.noname(r.name))}</p><div class="am"><span>${r.amt?man(r.amt):'가입'}</span></div></li>`).join('')+(Z.length?hd('없어지는 보장')+firms(k,Z):''):listing(k,s,L);
 const how=gather(k,on).length>1&&!part&&k!=='silson'?I.how+twin(on):'',base=SD[k]&&!part&&o.v?`<i class="std">질병 ${SD[k]} 기준</i>`:'';
 const need=o.need?`<div class="rc"><span>권장 금액 <b>${R.need(k,o.need)}</b></span>${o.st==='low'?`<span class="lk">${R.lack(o)}</span>`:o.st==='full'?'<b>채웠습니다</b>':part?'<span class="lk">조건부 보장</span>':o.st==='ask'?'<span class="lk">확인할 특약 있음</span>':'<span class="lk">가입한 특약 없음</span>'}</div>`:'';
 card(`<div class="ch"><div class="tl ${o.st}${mv==='up'?' up':''}">${pic(k)}</div><div><h2>${NAME[k]}</h2><p class="bg ${o.st} ${mv==='up'?'up':''}">${val(o)}${base}</p>${mv!=='same'?`<p class="wa">현재 ${w.st==='none'?'미가입':val(w)}</p>`:''}</div>${X_}</div>${need}${part?`<p class="tx">${R.told(o.lims.map(x=>x[0]))}</p>`:R.each(o)?`<p class="tx">치료받을 때마다 ${man(o.per)}이 나오는 특약이 있어 채운 것으로 봅니다.</p>`:o.st==='ask'?'<p class="tx">지급 조건을 약관에서 확인한 뒤 금액을 적습니다.</p>':''}${R.notes(o).map(t=>`<p class="tx">${t}</p>`).join('')}${o.st==='ask'?'':tips(k,on)}${rows?`<ul class="ls">${rows}${how?`<li class="hd how">${how}</li>`:''}</ul>`:''}${tr&&F?`<div class="ft"><b>${F[0]}</b><p>${F[1]}</p>${F[2]?`<small>자료: ${F[2]}</small>`:''}</div>`:''}`);
 const pc=cd.querySelector('.pic');later(()=>fill(pc,q.sp[k])) }
/* 표에서 한 보험사의 칸을 눌렀을 때: 그 보험사의 특약만 보이고, 조건부 보장이면 그 까닭을 먼저 적는다 */
function mine(k,c){ const s=cur(),q=M.S[s],e=q.run.M[k][c],o=q.T[k],I=M.inside(s,k),L=I.rows.filter(r=>r.ck===c&&!r.off),lim=e.mark==='lim',h=L[0]||{co:c},E={[c]:e},z=SD[k],fake=e.mark==='note'&&k!=='ca_out'?{k,v:0,per:e.hi}:{k,v:e.hi,per:0,first:e.first,up:e.up};
 const big=k==='silson'?(e.gen||[]).join(' · ')+'세대':(R.pre(fake).replace('최고 ','')+man(e.hi)).replace(/^(연 최대|최초 1회) /,'<i>$1</i> ');
 const same=lim&&new Set(L.map(cond)).size<2,each=(L,i)=>gather(k,L,1).map(x=>{const r=x.r,s=sub(r),w=[i||same?'':cond(r),x.tag].filter(Boolean).join(', ');return `<li class="my${r.neu?' new':''}${x.dim&&!r.w.length?' dim':''}"${lines(x)}><b class="sm">${nmh(x.sn)}${r.plus?'<i class="chip g">더한 특약</i>':''}</b><p>${esc(r.pd)}${w?` <span>(${cw(w)})</span>`:''}${r.pk?`<small class="pq">${esc(r.pk)}</small>`:''}</p><div class="am"><span>${x.many?man(x.v):amt(r)}</span>${s?`<small>${s}</small>`:''}${fq(r,x.sd)}</div>${grid5(x)}</li>`}).join('');
 const free=r=>!r.w.length||r.pr||e.mark==='note',A=L.filter(r=>free(r)&&!r.hu),B=L.filter(r=>free(r)&&r.hu),C=L.filter(r=>!free(r));
 const rows=lim?each(L):(z&&B.length&&A.length?sec(`질병 ${z}`,`병으로 ${z}할 때, 합계에 넣은 금액`,e.both[0])+each(A,1)+sec(`상해 ${z}`,`다쳐서 ${z}할 때, 합계에 넣지 않은 금액`,e.both[1],' hs')+each(B,1):each(A.concat(B)))+(C.length?IF()+each(C):'');
 const why=lim?`<div class="why"><b>조건부 보장</b><p>${same?R.tell(e.lim):R.told([e.lim,...L.map(cond)])}${o.st==='part'?'':o.v?` 그래서 합계 ${man(o.v)}에는 넣지 않았습니다.`:' 그래서 합계에는 넣지 않았습니다.'}</p></div>`:'';
 card(`<div class="ch"><div class="tl g1"><span class="pic"><i></i>${icon(k,'ic')}</span></div><div><h2>${h.neu&&!h.plus?'신규 '+esc(h.pd):esc(h.co)}</h2><p class="wa">${NAME[k]}</p><p class="bg${h.neu&&!h.plus?' up':''}">${big}${z&&!lim?`<i class="std">질병 ${z} 기준</i>`:''}</p></div>${X_}</div>${why}${tips(k,L)}${says(k,L)}<ul class="ls">${rows}${!lim&&gather(k,A).length>1&&k!=='silson'&&I.how?`<li class="hd how">${I.how}${twin(L)}</li>`:''}</ul><div class="ft end"><button data-all="${k}">모든 보험사 보기</button></div>`) }
/* 청구 안내의 한 줄: 보험사마다 특약과 고객센터. 1종 · 2종처럼 종만 다른 특약(gr)과 보이는 글이 똑같은 특약은 한 줄로 모으고, 무엇이 다른지 이름 옆에 적는다 */
function once(A,rep,gr){ const X=[],K=new Map(),G=new Map();A.forEach(r=>{const v=r.a||r.r.amt,g=gr&&!r.w.length?grade(r.r.name):0,k=g?[r.ci,hurt(r.r.name.replace(/질병[ㆍ·,.\/ ]*(재해|상해)|(재해|상해)[ㆍ·,.\/ ]*질병/,''))||hurt(r.r.std),ungrade(r.r.name)].join('|'):'',h=k&&K.get(k);if(h&&!h.gs.some(x=>x[0]===g)){h.gs.push([g,v]);return}const x={r,gs:g?[[g,v]]:[]};if(k&&!h)K.set(k,x);X.push(x)});
 X.forEach(x=>{x.gs.sort((a,b)=>a[0]-b[0]);x.many=x.gs.length>1;x.v=x.many?Math.max(...x.gs.map(g=>g[1])):0;x.nm=x.many?ungrade(x.r.r.name):x.r.r.name});
 called(X).forEach(x=>{const r=x.r,D=rep.D.contracts[r.ci],am=x.many?man(x.v):r.r.kind==='실손'&&!r.a?'가입':r.ev&&!r.pk?Report.each1(r.ev):r.a?man(r.a):'가입',sm=r.pk?'':r.ev?'치료마다 1년에 한 번':Report.drip(r.r,D)?Report.DRIP[Report.drip(r.r,D)]:r.own||Report.basis(r.r,r.a)||'',pk=r.pk?Report.parted(r.pk,r.r.amt):'',pd=Report.pname(D),t=[x.sn,pd,r.w.join(),am,sm,pk,x.gs.join()].join('|'),g=G.get(t)||G.set(t,{r,sn:x.sn,am,sm,pk,pd,five:grid5(x),sd:[],ci:new Set(),n:0,k:0}).get(t);g.n++;g.k+=x.gs.length||1;g.ci.add(r.ci);if(!g.sd.includes(r.r.std))g.sd.push(r.r.std)});
 return [...G.values()].map(g=>{const h=[...new Set(g.sd.map(hurt))];g.t=[g.r.w.join(', '),g.sd.length<2?'':h.length===2&&!h.includes('')?'질병 · 상해':g.r.w.length?'':g.sd.join(' · '),g.ci.size>1?`계약 ${g.ci.size}건`:g.n>g.sd.length?`서류에 ${g.n}줄`:''].filter(Boolean).join(', ');const D=rep.D.contracts[g.r.ci];g.fq=Rules.freq(g.r.r.name,g.sd,D.company,D.start,D);return g}) }
function claim(key,o={}){ const rep=N0().rep,I=Report.inside(rep,key),L=[...I.cos],tp=Report.claimTip(rep,key,I,Report.now(M.doc.date));
 card(`<div class="ch t2"><div><h2>${esc(o.t||I.t)}</h2>${o.v?`<p class="bg">${o.v}</p>`:''}</div>${X_}</div>${tp?`<p class="tx">${esc(tp)}</p>`:''}<ul class="ls">${L.map(([c,A])=>`<li class="hd cop"><b>${esc(c)}</b>${tel(c)}</li>`+once(A,rep,/종수술/.test(I.t)).map(g=>`<li class="cr${g.r.w.length?' if':''}" data-n="${g.k}"><b class="sm">${nmh(g.sn)}</b><p>${esc(g.pd)}${g.t?` <span>(${cw(g.t)})</span>`:''}${g.pk?`<small class="pq">${esc(g.pk)}</small>`:''}</p><div class="am"><span>${g.am}</span>${g.sm?`<small>${esc(g.sm)}</small>`:''}${fqh(g.fq)}</div>${g.five}</li>`).join('')).join('')}${I.how?`<li class="hd how">${I.how}</li>`:''}</ul>`) }
/* 계약 하나: 모든 특약 */
function contract(i){ const c=N0().rep.CS[i],D=c.c,ren=new Set(c.ren&&c.ren.map?c.ren:[]);const L=D.riders.filter(r=>!Rules.isSum(r,D));
 card(`<div class="ch t2"><div><h2>${esc(c.co)}</h2><p class="pn">${esc(c.name)}</p></div>${X_}</div><dl class="kv"><div><dt>월 보험료</dt><dd>${c.prem===null?'표시 없음':D.paid_up?'납입 완료':num(c.prem)+'원'}</dd></div><div><dt>납입 종료</dt><dd>${c.payend||'–'}</dd></div><div><dt>보장 종료</dt><dd>${c.end||'–'}</dd></div><div><dt>특약</dt><dd>${L.length}개</dd></div></dl><ul class="ls">${L.map(r=>`<li><b class="sm">${esc(r.name)}</b>${c.whole||Report.isRen(r.name)?'<p><i class="chip r">갱신형</i></p>':''}<div class="am"><span>${r.kind==='실손'&&!r.amt?'가입':r.amt?man(r.amt):'가입'}</span></div></li>`).join('')}</ul>${tel(c.co)?`<div class="ft tl_">${tel(c.co)}</div>`:''}`) }
function calls(){ card(`<div class="ch t2"><div><h2>보험사 고객센터</h2><p class="pn">전화번호를 누르면 바로 연결됩니다.</p></div>${X_}</div><div class="cl">${N0().rep.cos.map(c=>`<div><b>${esc(c)}</b>${tel(c)}</div>`).join('')}</div>`) }
/* 차례 */
function toc(){ const L=SEQ.filter(n=>n),li=n=>`<li><button data-go="${n}" class="${n===S.n?'on':''}"><i>${n}</i>${SC[n].t}</button></li>`,B=L.filter(n=>n>8);
 card(`<div class="ch t2"><div><h2>차례</h2></div>${X_}</div><div class="toc"><div><h3>케어맵 결과</h3><ol>${L.filter(n=>n<9).map(li).join('')}</ol></div>${B.length?`<div><h3>제안</h3><ol>${B.map(li).join('')}</ol></div>`:''}</div><div class="ft end"><button data-go="0">표지로</button>${INAPP?'<button data-out>발표 끝내기</button>':''}</div>`,'wide') }
/* 권장 금액 */
function recs(){ cd.innerHTML='<div class="card wide tall rcc" role="dialog">'+Compose.recs(M.rec)+'</div>';cd.hidden=false }
/* ---------- 그리기 ---------- */
function draw(o={}){ H.still=!!o.quiet&&!o.pop;const n=S.n,d=def(),id=++tick,tab=!!d.table&&S.view==='tbl';if(!d.table)S.view='pic';
 st.classList.toggle('two',two());st.classList.toggle('tab',tab||!!d.wide);st.dataset.hero=d.hero;st.dataset.l=d.list||'';st.dataset.n=n;
 $('#no').textContent=n||'';$('#pv').disabled=!SEQ.indexOf(n);$('#nx').disabled=SEQ.indexOf(n)===SEQ.length-1;
 if(d.hero==='side'){sd.className='sd s'+n;sd.innerHTML=d.side?d.side(H):''}else if(sd.innerHTML)setTimeout(()=>{if(def().hero!=='side')sd.innerHTML=''},450);
 if(!n){st.classList.remove('nx');pg.innerHTML=d.body(H)}else{
  const seq=two()&&S.plan!=='now'&&!tab&&!o.quiet&&d.anim!==false;
  pg.innerHTML=`<header class="tt"><div><h1>${d.t}</h1><p id="say">${say()}</p></div>${tab?(d.legend?d.legend(H):''):d.top?d.top(H):''}</header><div class="bd">${tab?d.table(H):d.body(H)}</div>`;put();if(d.fit)d.fit();if(!o.quiet)pg.querySelector('.tt').classList.add('in');
  /* 제안 화면은 현재 모습을 먼저 보여 준 뒤 늘어난 만큼 주황으로 바뀐다 */
  later(()=>{if(id!==tick||tab)return;up(seq?'now':cur(),true);if(seq)setTimeout(()=>{if(id===tick)up(cur())},calm?0:1250)});
  if(d.list){$('#wc').textContent=X.cust+' 고객님';$('#wl').textContent=R.LNAME[d.list]+' 준비도'}else if(d.hero==='focus'||d.hero==='body'){$('#wc').textContent=X.cust+' 고객님';$('#wl').textContent=d.who?d.who(H):''}
  callout();size();lights(seq) }
 if(!n){size();lights()} bar() }
/* 「2억 1,767만원」이 줄 끝에서 갈라지지 않게 한다 */
const say=()=>def().say(H).replace(/(억|만원|월) (?=[\d,]+만?원)/g,'$1\u00a0');
/* 한 문장은 되도록 한 줄에 */
const put=()=>{const e=$('#say');if(!e)return;e.innerHTML=say();e.classList.remove('sq');if(isPh())return;const r=e.parentNode.nextElementSibling,room=(st.classList.contains('tab')?H.W-72:H.W-54-parseFloat(getComputedStyle(st).getPropertyValue('--pw')))-(r?r.offsetWidth+12:0),
 wide=()=>{e.style.cssText='display:inline-block;white-space:nowrap';const w=e.offsetWidth;e.style.cssText='';return w>room};if(wide()){e.classList.add('sq');if(wide())e.classList.remove('sq')}};
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{if(!M)return;put();const d=def();if(d.fit)d.fit()});
const up=(s,first)=>{st.classList.toggle('nx',s!=='now');paintAll(s);const d=def();if(d.up)d.up(H,s,!!first)};
function callout(){ const d=def(),c=d.call&&d.call(H);co.classList.toggle('on',!!c);if(!c)return;co.innerHTML=`<span>${c.t}</span><b class="${c.v.replace(/<[^>]*>/g,'').length>7?'wd':''}">${c.v}</b>${c.s?`<small>${c.s}</small>`:''}`;foc.want=c.f||[0,0] }
/* 아래 줄 */
function bar(){ const d=def(),sw=$('#sw'),T=!two()&&d.tabs?d.tabs(H):null;
 sw.className=two()?'pl':T?'tb':'';sw.innerHTML=two()?[['now','현재'],...X.plans.map(p=>[p.id,'플랜 '+p.id])].map(([i,t])=>`<button data-s="${i}" class="${S.plan===i?'on ':''}${i==='now'?'':'p'}" aria-pressed="${S.plan===i}"><small>${t}</small><b>${num(M.S[i].prem)}원</b></button>`).join(''):T?T.map(([i,t])=>`<button data-tab="${i}" class="${S.tab[S.n]===i?'on':''}" aria-pressed="${S.tab[S.n]===i}">${t}</button>`).join(''):'';
 const a=d.table?[S.view==='tbl'?(d.back||'그림으로 보기'):(d.view||'보험사별로 보기'),'view']:d.act?d.act(H):null,g=d.sub?d.sub(H):d.list?['권장 금액','recs']:null,b=$('#vw'),e=$('#gb');const on=T&&sw.querySelector('.on');if(on)sw.scrollLeft=on.offsetLeft-(sw.clientWidth-on.offsetWidth)/2;b.hidden=!a;if(a){b.textContent=a[0];b.dataset.act=a[1]}e.hidden=!g;if(g){e.textContent=g[0];e.dataset.act=g[1]} }
/* 플랜을 바꾸면 있는 칸을 그대로 두고 채워진 높이만 바꾼다 */
function pick(i){ if(S.plan===i)return;S.plan=i;++tick;const d=def();if(S.view==='tbl'||!d.up&&!d.list)return draw({quiet:1});if(d.redraw)return draw({quiet:1,pop:1});up(cur());put();lights();bar() }
/* 셈이 바뀌었을 때 (특약을 빼거나 넣고, 권장 금액을 바꾸었을 때) */
function remake(o={}){ M=Model.make(X,M);H.M=M;SEQ=order();if(INAPP&&!o.silent)parent.postMessage({cm:'save',plans:JSON.parse(JSON.stringify(X.plans)),rec:X.rec},'*');if(!M.S[S.plan])S.plan='now';++tick;const d=def();if(o.full||!d.live)draw({quiet:1});else{d.live(H);put();lights();bar()} }
const order=()=>Object.keys(SC).map(Number).sort((a,b)=>a-b).filter(n=>n<9||X.plans.length);
function go(n){ if(!SEQ.includes(n)||n===S.n)return;shut();const was=S.n;S.n=n;if(!n)S.view='pic';if(n>=9&&(S.plan==='now'||!M.S[S.plan])&&X.plans.length)S.plan=best();const d=def();if(d.tabs){const T=d.tabs(H);if(!T.some(t=>t[0]===S.tab[n]))S.tab[n]=T.length?T[0][0]:''}draw({was});if(isPh())scrollTo(0,0);if(INAPP)parent.postMessage({cm:'scene',n},'*') }
/* 처음 보일 플랜: 핵심 보장 준비도가 가장 높은 플랜 */
const best=()=>X.first&&M.S[X.first]?X.first:X.plans.map(p=>[p.id,M.S[p.id].sc.core]).sort((a,b)=>b[1]-a[1])[0][0];
const step=d=>{const i=SEQ.indexOf(S.n)+d;if(SEQ[i]!==undefined)go(SEQ[i])};
/* ---------- 색이 차오르는 사람: a 찬 높이, k 제안 뒤의 깊은 색, f0 · f1 · fz 그 높이만 물들이기 ---------- */
const body=Figure.make(cvs),A={a:0,k:0,m:0,f0:0,f1:0,fz:0},tw={},foc={want:[0,0]};let HH=600,k=1;
const to=(key,v,ms,wait=0)=>{tw[key]={f:A[key],v,t0:performance.now()+(calm?0:wait),ms:calm?1:ms}};
function lights(seq){ const d=def(),L=d.list||d.score; if(d.hero==='cover'){A.a=calm?100:0;to('a',100,2300,350);to('k',0,300);to('fz',0,300);return} if(d.hero==='side'){to('fz',0,300);return}
 if(d.hero==='focus'){const [x,y]=foc.want,part=y-x<99;to('k',0,400);to('a',part?0:100,900);if(part){const cold=A.fz<.05;to('f0',x,cold?1:700);to('f1',y,cold?1:700);to('fz',1,700,cold?250:0)}else to('fz',0,400);return}
 to('fz',0,300);const now=cur()==='now',t0=N0().sc[L],t1=Q().sc[L];
 if(seq){to('a',t0,700);to('k',0,500);const id=tick;setTimeout(()=>{if(id!==tick)return;to('a',t1,1700);to('k',1,1500)},calm?0:1200)}else{to('a',now?t0:t1,1300);to('k',now?0:1,1200)} }
const ease=x=>1-Math.pow(1-x,3),lv=$('#lv'),lvn=lv.querySelector('b'),l0=$('#l0'),l0b=l0.querySelector('b'),ld=$('#ld'),lc=$('#lc'),lead=ld.parentNode;
/* 줄이 닿는 자리: 몸 가운데에서 왼쪽으로 (그림 높이에 견준 몫) */
const halfW=m=>m>88?.026:.07;
function frame(t){ for(const key in tw){const w=tw[key],x=(t-w.t0)/w.ms;if(x<0)continue;A[key]=x>=1?w.v:w.f+(w.v-w.f)*ease(x);if(x>=1)delete tw[key]}
 requestAnimationFrame(frame);if(!SC)return;const d=def(),he=d.hero,off=he==='side'||st.classList.contains('tab');lead.style.opacity=he==='focus'&&!off&&co.classList.contains('on')&&!isPh()?1:0;if(off)return;
 const mv=tw.a||tw.fz;if(body)body.draw({a:A.a,k:A.k,foc:[A.f0,A.f1,A.fz],rot:calm?-.28:-.3+.05*Math.sin(t/2600),wave:calm?0:mv?1.5:.35,t:t/520});
 if(he==='focus'){ const [x,y]=foc.want,part=y-x<99,m=part?(A.f0+A.f1)/2:63,h=cvs.clientHeight||526,yy=cvs.offsetTop+Figure.y(m)*h,ex=cx()-halfW(m)*h,bx=co.offsetLeft,by=co.offsetTop+co.offsetHeight+8,mx=Math.min(ex-14,bx+Math.max(96,co.offsetWidth));
  ld.setAttribute('d',`M${bx} ${by}H${mx.toFixed(1)}L${ex.toFixed(1)} ${yy.toFixed(1)}`);lc.setAttribute('cx',ex.toFixed(1));lc.setAttribute('cy',yy.toFixed(1))}
 gain();if(he==='body'){const L=d.list||d.score,t0=N0().sc[L],now=cur()==='now',v=Math.round(A.a),big=Math.max(t0,now?0:Q().sc[L])>99;if(lvn.textContent!==String(v))lvn.textContent=v;lv.classList.toggle('c3',big);l0.classList.toggle('on',!now&&A.k>.5&&v!==t0);l0b.textContent=t0+'점'} }
/* 제안으로 높아진 몫: 몸 옆에 괄호로 잇고 「+32점」을 적는다. 넓은 화면은 오른쪽, 휴대폰은 왼쪽 */
const gn=document.createElement('div');gn.className='gain';gn.setAttribute('aria-hidden','true');gn.innerHTML='<i></i><b></b>';st.appendChild(gn);const l0e=l0.querySelector('em');let gk='',gy=0;
function gain(){ const d=def(),L=d.list||d.score,on=d.hero==='body'&&two()&&S.plan!=='now'&&!!L&&!st.classList.contains('tab'),t0=on?N0().sc[L]:0,t1=on?Q().sc[L]:0;gn.classList.toggle('on',on&&t1>t0&&A.k>.4);if(!on||t1<=t0){if(l0e.textContent)l0e.textContent='';return}
 const h=cvs.clientHeight,y=v=>cvs.offsetTop+Figure.y(v)*h,a=y(Math.min(99,A.a)),b=y(t0),far=t0>74?.12:.19,x=isPh()?cvs.offsetLeft+cvs.clientWidth/2-h*(far+.01):cx()+h*far;gn.classList.toggle('lf',isPh());gn.style.cssText=`left:${x.toFixed(1)}px;top:${a.toFixed(1)}px;height:${Math.max(2,b-a).toFixed(1)}px`;gn.lastChild.textContent=`+${t1-t0}점`;
 /* 오른쪽의 큰 숫자 (「8가지」) 와 나란히 놓여 한 말처럼 읽히지 않게 비켜 적는다 */
 const top=y(Math.min(99,t1)),m=(top+b)/2,ok=v=>!(H.marks||[]).some(([p,q])=>v+13>p&&v-13<q);let at=m;for(let e=0;e<(b-top)/2+34;e+=3){if(ok(m+e)){at=m+e;break}if(ok(m-e)){at=m-e;break}}gn.lastChild.style.top=(at-a).toFixed(1)+'px';
 /* 휴대폰에서 괄호가 점수 글과 나란하면 「현재 71점」 옆에 이어 적는다 */
 const key=isPh()?tick+S.plan+innerWidth:'';if(key!==gk){gk=key;gy=key?l0.getBoundingClientRect().bottom-st.getBoundingClientRect().top:0}const by=!!key&&at-13<gy+3,tx=by?`+${t1-t0}점`:'';gn.classList.toggle('bare',by);if(l0e.textContent!==tx)l0e.textContent=tx }
/* 몸의 가운데 자리 */
const cx=()=>{const m=/matrix\(([^)]+)\)/.exec(getComputedStyle(cvs).transform),dx=m?+m[1].split(',')[4]:0;return cvs.offsetLeft+dx+cvs.clientWidth/2};
/* ---------- 크기 맞추기: 넓은 화면은 한 장에 꽉 차게, 휴대폰은 아래로 이어서 ---------- */
function fit(){ const E=document.documentElement,w=E.clientWidth||innerWidth,h=E.clientHeight||innerHeight,r=w/h,W=r>=1.6?Math.min(1130,600*r):960;HH=r>=1.6?600:Math.min(740,960/r);k=Math.min(w/W,h/HH);const ph=k<.72;
 E.classList.toggle('ph',ph);st.classList.toggle('flow',ph);const tn=$('#tn');tn.hidden=ph||r>=1;tn.style.top=(h+HH*k)/2+26+'px';st.style.setProperty('--W',W+'px');st.style.setProperty('--H',HH+'px');H.W=ph?w:W;H.H=HH;H.ph=ph;
 if(ph){st.style.width=st.style.height=st.style.transform=''}else{st.style.width=W+'px';st.style.height=HH+'px';st.style.transform=`translate(${((w-W*k)/2).toFixed(1)}px,${((h-HH*k)/2).toFixed(1)}px) scale(${k})`} size() }
function size(){ const d=Math.min(2.5,(devicePixelRatio||1)*(isPh()?1:k)),w=Math.round((cvs.clientWidth||352)*d),h=Math.round((cvs.clientHeight||526)*d);if(cvs.width!==w||cvs.height!==h){cvs.width=w;cvs.height=h} }
/* ---------- 누르기 ---------- */
const ACT={view:()=>{S.view=S.view==='pic'?'tbl':'pic';draw()},recs,calls,start:()=>step(1),next:()=>step(1)};
function press(e){ const t=e.target;if(!SC)return;if(t.closest('a'))return;
 if(!cd.hidden){ if(t===cd||t.closest('.x')){shut();return} const g=t.closest('[data-go]');if(g){shut();return go(+g.dataset.go)} const al=t.closest('[data-all]');if(al)return open(al.dataset.all); if(t.closest('[data-out]'))return parent.postMessage({cm:'close'},'*');
  if(t.closest('[data-rec0]')){X.rec={};cd.querySelectorAll('[data-rec]').forEach(i=>{i.value=num(R.REC[i.dataset.rec]);i.classList.remove('mod')});return remake()} if(t.closest('[data-rec1]'))return shut(); const f=def().press;if(f)f(H,t,e);return }
 const f=def().press;if(f&&f(H,t,e))return;
 const b=t.closest('[data-k]');if(b){const c=t.closest('[data-co]');return open(b.dataset.k,c?c.dataset.co:'')}const c=t.closest('[data-c]');if(c)return contract(+c.dataset.c);const q=t.closest('[data-q]');if(q)return claim(q.dataset.q,{t:q.dataset.t,v:q.dataset.v});
 const p=t.closest('[data-s]');if(p)return pick(p.dataset.s);const w=t.closest('[data-tab]');if(w){if(S.tab[S.n]!==w.dataset.tab){S.tab[S.n]=w.dataset.tab;S.pick[S.n]=null;draw({quiet:1,tab:1})}return}
 if(t.closest('#pv'))return step(-1);if(t.closest('#nx'))return step(1);if(t.closest('#no'))return toc();const a=t.closest('[data-act]');if(a){const g=ACT[a.dataset.act]||(def().acts||{})[a.dataset.act];return g&&g(H)}
 if(!S.n&&!t.closest('footer'))step(1) }
document.addEventListener('click',press);
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('[data-rec]');if(i){const v=Compose.rec(i.value),k=i.dataset.rec;X.rec=Object.assign({},X.rec);if(v&&v!==R.REC[k])X.rec[k]=v;else delete X.rec[k];i.value=num(v||R.REC[k]);i.classList.toggle('mod',X.rec[k]!==undefined);return remake()}const f=SC&&def().change;if(f)f(H,e.target,e)});
document.addEventListener('input',e=>{const f=SC&&def().input;if(f)f(H,e.target,e)});
addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('input')){const f=e.target.closest('[data-enter]'),b=f&&f.querySelector('.pri');if(b){e.preventDefault();b.click();return}}if(!SC||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape'){if(!cd.hidden)return shut();if(INAPP&&!document.fullscreenElement)parent.postMessage({cm:'close'},'*');return}if(!cd.hidden)return;if(['ArrowRight','PageDown'].includes(e.key))step(1);if(['ArrowLeft','PageUp'].includes(e.key))step(-1)});
let tx=null;addEventListener('touchstart',e=>{tx=e.touches.length===1&&cd.hidden&&!e.target.closest('.tbw,#sw,input,.noswipe')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});addEventListener('touchend',e=>{if(!tx)return;const c=e.changedTouches[0],dx=c.clientX-tx[0],dy=c.clientY-tx[1];if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))step(dx<0?1:-1);tx=null},{passive:true});
addEventListener('resize',()=>{const was=H.ph,h=H.H;fit();if(SC&&S.n&&(was!==H.ph||!H.ph&&Math.abs(h-H.H)>1&&def().refit))draw({quiet:1});else if(SC&&S.n&&def().fit)def().fit()});
/* ---------- 열기 ---------- */
function boot(x){ X=Object.assign({plans:[],prods:[],rec:{},cust:'',who:'',date:[2026,12,30]},x);X.orig=JSON.parse(JSON.stringify(X.plans));M=Model.make(X,M);Object.assign(H,{X,M,body,cvs,cur,Q,N0,two,NAME,GRP:[['암',R.ALL.slice(0,13)],['뇌 · 심장',R.ALL.slice(13,21)],['공통',R.ALL.slice(21)]],icon,pic,tile,val,chg,paint,fill,later,tel,card,shut,hd,open,claim,contract,calls,draw,pick,go,remake,bar,amt,tick:()=>tick,isPh,X_});
 SC=Scenes(H);SEQ=order();$('#out').hidden=$('#prn').hidden=!INAPP;fit();S.n=-1;go(SEQ.includes(x.scene)?x.scene:0);fit() }
$('#out').onclick=()=>parent.postMessage({cm:'close'},'*');
/* 이 화면과 같은 종이 한 장을 인쇄한다: 종이는 바깥 화면이 만들고, 끝나면 한 줄로 알려 준다 */
let tt=0;const tell=t=>{const e=$('#ts');e.textContent=t;e.hidden=!t;clearTimeout(tt);if(t)tt=setTimeout(()=>{e.hidden=true},6000)};
$('#prn').onclick=()=>{tell('종이를 준비하고 있습니다.');parent.postMessage({cm:'print',n:S.n,plan:S.plan,plans:JSON.parse(JSON.stringify(X.plans)),rec:X.rec},'*')};
addEventListener('message',e=>{if(e.source===parent&&e.data&&e.data.cm==='printed')tell(e.data.text||'')});
fit();requestAnimationFrame(frame);
if(window.EXAMPLE)boot(window.EXAMPLE);else{let on=false;addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.cm!=='data'||on)return;on=true;try{boot(e.data)}catch(x){console.error(x);pg.innerHTML='<p class="bad">PT 화면을 열지 못했습니다. 닫고 다시 열어 주십시오.</p>'}});if(parent!==self)parent.postMessage({cm:'ready'},'*')}
return {S,H,go,pick,open,claim,draw,remake,view:v=>{S.view=v;draw()},tab:v=>{S.tab[S.n]=v;S.pick[S.n]=null;draw({quiet:1})},get M(){return M},get X(){return X},get SEQ(){return SEQ}} })();
window.SHOW=Show;
