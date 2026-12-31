/* 계약마다 특약을 빼고 넣는 창. 발표 화면 9번과 「제안 만들기」가 같이 쓴다.
   플랜 p = {id, concepts, name, text, out:[해지할 계약 번호], add:[가입할 상품 id], mod:{계약 번호:{off:[뺀 특약 이름], add:{항목:만원}, ill:{항목:1}, more:[[이름,만원]], prem:보험사에 확인한 새 보험료}}}
   보장은 남은 특약으로 다시 계산한다. 서류에는 특약마다의 보험료가 없으므로 새 보험료는 확인한 금액을 적을 때까지 지금 보험료를 그대로 쓴다. */
const Compose=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):Rules,RP=N?require('./report.js'):Report,RD=N?require('./ready.js'):Ready,PD=N?require('./ptdata.js'):PtData,FD=N?require('./find.js'):Find;
const num=RD.num,man=RD.man,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GR=[['암',RD.ALL.slice(0,13)],['뇌 · 심장',RD.ALL.slice(13,21)],['수술',['op_grade','op_n','op']],['입원 · 간병',['hosp','up1','up2','gen1','gen2','carer','ward']],['치매 · 실손',['dementia','silson']]];
/* 특약 넣기 창의 묶음: 다섯 줄에 다 들어가게 */
const PK=[GR[0],GR[1],GR[3],['수술 · 치매 · 실손',GR[2][1].concat(GR[4][1])]];
/* 33가지 밖의 특약: PtData.group 번호 → [묶음 이름, 그림] */
const EX=[['그 밖의 특약','silson'],['사망','k_life'],['후유장해','g_dx'],['그 밖의 진단','g_dx'],['그 밖의 수술 · 치료','g_op'],['그 밖의 입원','g_bed'],['배상 · 비용','g_car'],['그 밖의 특약','g_etc']];
const icon=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${(typeof Icons!=='undefined'&&Icons[k])||''}</svg>`;
/* ---------- 금액 읽기 ---------- */
/* 「1억 5천」 「3,000」 「500만원」 → 만원. 단위 없이 큰 수는 원으로 적은 것으로 본다 */
function amt(s){ s=String(s).replace(/[\s,원]/g,''); if(!s)return 0; if(/^\d+(\.\d+)?$/.test(s)){const v=+s;return v>=1e6?v/1e4:v} const m=/^(?:(\d+(?:\.\d+)?)억)?(?:(\d+(?:\.\d+)?)천)?(?:(\d+(?:\.\d+)?)백)?(?:(\d+(?:\.\d+)?))?만?$/.exec(s); if(!m||!m.slice(1).some(Boolean))return NaN; return (+m[1]||0)*1e4+(+m[2]||0)*1e3+(+m[3]||0)*100+(+m[4]||0) }
/* 「8만4천」 「84,000」 → 원 */
function cash(s){ s=String(s).replace(/[\s,원]/g,''); if(!s)return 0; if(/^\d+$/.test(s))return +s; const m=/^(?:(\d+(?:\.\d+)?)만)?(?:(\d+)천)?(?:(\d+)백)?(\d+)?$/.exec(s); return m&&m.slice(1).some(Boolean)?Math.round((+m[1]||0)*1e4+(+m[2]||0)*1e3+(+m[3]||0)*100+(+m[4]||0)):NaN }
/* ---------- 플랜 고치기 ---------- */
const blank=id=>({id,concepts:[],name:'',text:'',out:[],add:[],mod:{}});
const has=(L,x)=>L.some(y=>String(y)===String(x)),flip=(L,x)=>has(L,x)?L.filter(y=>String(y)!==String(x)):L.concat(x);
const mod=(p,no)=>{p.mod=p.mod||{};return p.mod[no]=p.mod[no]||{off:[],add:{},ill:{},more:[],prem:0}},tidy=(p,no)=>{const m=p.mod&&p.mod[no];if(m&&!(m.off||[]).length&&!Object.keys(m.add||{}).length&&!(m.more||[]).length)delete p.mod[no]};
const contract=(p,no)=>{p.out=flip(p.out,+no)},product=(p,id)=>{p.add=flip(p.add,id)};
const rider=(p,no,name)=>{const m=mod(p,no);m.off=flip(m.off||[],name);tidy(p,no)};
const put=(p,no,k,v,ill)=>{const m=mod(p,no);m.add=Object.assign({},m.add,{[k]:v});m.ill=Object.assign({},m.ill);if(ill)m.ill[k]=1;else delete m.ill[k]},drop=(p,no,k)=>{const m=mod(p,no);m.add=Object.assign({},m.add);delete m.add[k];tidy(p,no)};
const putMore=(p,no,t,v)=>{const m=mod(p,no);m.more=(m.more||[]).filter(x=>x[0]!==t).concat([[t,v]])},dropMore=(p,no,t)=>{const m=mod(p,no);m.more=(m.more||[]).filter(x=>x[0]!==t);tidy(p,no)};
const prem=(p,no,won)=>{mod(p,no).prem=won>0?won:0;tidy(p,no)},reset=(p,no)=>{if(p.mod)delete p.mod[no]};
const used=p=>!!p&&(p.out.length>0||p.add.length>0||Object.values(p.mod||{}).some(PD.used));
/* 계약 하나가 플랜에서 어떤 모습인지 */
function state(M,p,no){ const m=(p&&p.mod||{})[no]||{},out=!!p&&has(p.out,no),c=M.doc.contracts[no],off=(m.off||[]).filter(t=>c.riders.some(r=>r.name===t)),plus=Object.keys(m.add||{}).length+(m.more||[]).length,ch=off.length+plus>0;
 return {m,out,off,plus,ch,base:c.premium||0,paid:!!c.paid_up,na:!!c.no_premium,prem:m.prem>0?m.prem:c.premium||0,ask:!out&&ch&&!(m.prem>0)&&!c.paid_up&&!c.no_premium} }
/* ---------- 특약 줄 ---------- */
/* 주계약은 뺄 수 없다: 이름에 적혀 있거나, 특약 이름이 상품 이름과 같은 줄 */
const word=t=>String(t).replace(/\([^)]*\)|\[[^\]]*\]/g,'').replace(/무배당|유배당|비?갱신형?|해약환급금[^ ]*?형|표준체?|월납|순수보장형|특약|본인|[^가-힣A-Za-z]/g,'');
const lcs=(a,b)=>{let m=0;for(let i=0;i<a.length;i++)for(let j=i+m+1;j<=a.length;j++){if(b.includes(a.slice(i,j)))m=j-i;else break}return m};
const lock=(r,c)=>/보통약관|주계약|기본계약|주보험/.test(r.name)||(()=>{const a=word(r.name),n=/보험|종신|연금|유니버설/.test(a)?lcs(a,word(c.product)):0;return n>=3&&n/a.length>=.6})();
function riders(M,no){ const c=M.doc.contracts[no],by=new Map();
 for(const r of c.riders){ if(R.isSum(r,c))continue; const a=r.kind==='실손'?0:+r.amt||0,o=by.get(r.name); if(o){o.n++;if(!o.am.includes(a))o.am.push(a);continue}
  const k=(R.rules(r,c).find(x=>R.NAME[x[0]])||[''])[0],g=k?GR.findIndex(x=>x[1].includes(k)):5+PD.group(PD.STDNAME[r.std]||r.name);
  by.set(r.name,{name:r.name,k,g:g===5?12:g,ic:k||EX[g-5][1],am:[a],n:1,lock:lock(r,c),ren:!!c.renew||RP.isRen(r.name)}) }
 const L=[...by.values()],T={};for(const x of L){x.t=RP.plain(x.name);T[x.t]=(T[x.t]||0)+1}for(const x of L)if(T[x.t]>1)x.t=RP.noname(x.name);
 return L.map((x,i)=>({x,i})).sort((a,b)=>a.x.g-b.x.g||a.i-b.i).map(z=>z.x) }
const gname=g=>g<5?GR[g][0]:g===12?EX[7][0]:EX[g-5][0];
const won=e=>{const L=e.am.filter(Boolean).sort((a,b)=>b-a);return !L.length?'가입':L.length===1?(e.n>1?`${man(L[0])} × ${e.n}`:man(L[0])):L.length<3&&e.n<3?L.map(man).join(' · '):man(L[0])+' 등'};
/* ---------- 창 ---------- */
/* o = {M:()=>계산 결과, plan:()=>플랜, change:()=>다시 계산, icon} */
function make(o){ let no=0,view='list',key='',ill=0,note='';
 const P=()=>o.plan(),S=()=>state(o.M(),P(),no),C=()=>o.M().doc.contracts[no],row=()=>o.M().D.contracts.find(x=>x.id===String(no));
 const tg=(out)=>`<button type="button" class="ctg${out?' off':''}" data-cm="out" aria-pressed="${!out}"><u>${out?'해지':'유지'}</u></button>`;
 function money(){ const s=S(); if(s.paid)return '<span>월 보험료</span><b>납입 완료</b>';if(s.na)return '<span>월 보험료</span><b>서류에 표시 없음</b>';
  return `<span>월 보험료</span><b class="${s.out||s.m.prem>0?'st':''}">${num(s.base)}원</b>`+(s.out?'<b class="ct">0원</b>':s.ch?`<label class="${s.m.prem>0?'ok':''}" data-enter><input data-pm inputmode="text" maxlength="12" value="${s.m.prem>0?num(s.m.prem):''}" placeholder="새 보험료" aria-label="보험사에 확인한 새 월 보험료"><i>원</i><button type="button" class="pri" data-cm="prem">반영</button></label>${s.m.prem>0?'':'<small>보험사에 확인한 금액을 적으십시오. 그 전에는 현재 보험료로 계산합니다.</small>'}`:'') }
 function added(){ const m=S().m,A=Object.entries(m.add||{}).map(([k,v])=>[k,R.NAME[k]+((m.ill||{})[k]?R.MAIN.has(k)?' (치료마다)':' (질병)':''),k==='silson'?'가입':man(v),k]).concat((m.more||[]).map(([t,v])=>['',t,man(v),EX[PD.group(t)][1]]));
  return A.length?`<h3>더한 특약</h3><div class="cmg n">${A.map(([k,t,v,ic])=>`<div class="crd new"><i>${icon(ic)}</i><b>${esc(t)}</b><em>${v}</em><button type="button" class="rm" data-dl="${k}" data-dt="${k?'':esc(t)}" aria-label="${esc(t)} 지우기">×</button></div>`).join('')}</div>`:'' }
 function list(){ const L=riders(o.M(),no),s=S(),live=L.filter(e=>!e.lock&&!s.off.includes(e.name)),only=!L.some(e=>e.lock)&&live.length<2&&!s.plus;let h='',g=-1;
  for(const e of L){ if(e.g!==g){const n=L.filter(x=>x.g===e.g).length;h+=(g<0?'':'</div></section>')+`<section class="${n>7?'bk':''}"><h3>${gname(e.g)}<i>${n}</i></h3><div class="cmg">`;g=e.g}const off=s.off.includes(e.name),k=e.lock||(only&&!off);
   h+=`<button type="button" class="crd${off?' off':''}${k?' lock':''}" ${k?'':`data-rd="${esc(e.name)}"`} aria-pressed="${!off}"><i>${icon(e.ic)}</i><b title="${esc(RP.noname(e.name))}">${esc(e.t)}${e.ren?'<small class="rn">갱신형</small>':''}</b><em>${won(e)}</em>${k?`<s class="lk">${e.lock?'주계약':'필수'}</s>`:'<s class="csw"></s>'}</button>` }
  return h+(g<0?'':'</div></section>') }
 const foot=()=>{const s=S(),n=s.off.length;return `<p>${s.out?'해지하면 이 계약의 보장이 모두 없어집니다.':n||s.plus?`${[n?`특약 ${n}개를 뺐습니다`:'',s.plus?`특약 ${s.plus}개를 더했습니다`:''].filter(Boolean).join(', ').replace('뺐습니다, ','빼고 ')}. 가능한지는 보험사에서 확인합니다.`:'주계약과 의무 특약은 뺄 수 없습니다. 뺄 수 있는지는 보험사에서 확인합니다.'}</p>${s.ch&&!s.out?'<button type="button" class="btn" data-cm="reset">처음대로</button>':''}${s.out?'':'<button type="button" class="btn" data-cm="add">특약 넣기</button>'}<button type="button" class="btn pri" data-cm="ok">완료</button>`};
 /* 직접 적기: 이름을 찾거나 그대로 적는다. 33가지에 드는 이름이면 그 칸의 규칙대로 들어간다 */
 const byName=()=>`<div class="cmq" data-enter><input class="nm" data-ot maxlength="30" autocomplete="off" enterkeyhint="next" placeholder="특약 이름 찾기 (예: 로봇수술)" aria-label="특약 이름"><label><input data-am inputmode="text" maxlength="12" autocomplete="off" placeholder="금액" aria-label="가입금액"><i>만원</i></label><button type="button" class="btn pri" data-cm="put">넣기</button></div><p class="cer" role="alert">${note}</p><div class="cmd" data-fd></div><div class="cma"><p>이름의 일부만 적어도 찾습니다.</p><button type="button" class="btn" data-pk="">그림에서 고르기</button></div>`;
 const Fs=new WeakMap(),hov=()=>matchMedia('(hover:hover)').matches,finder=root=>{ let f=Fs.get(root);if(!f)Fs.set(root,f=FD.attach(root,{sel:'[data-ot]',stay:1,into:i=>i.closest('.cmw').querySelector('[data-fd]'),list:()=>PD.finds(o.M().D),tabs:PD.TABS,free:PD.goesTo,pick:(i,x)=>{const w=i.closest('.cmw');if(x.k){key=x.k;ill=0;note='';sync(root,1)}else i.value=x.t;const a=w.querySelector('[data-am]');if(a){a.focus();a.select()}}}));return f };
 function pick(){ const T=o.M().S[P().id].T,rec=o.M().rec,k=key; const G=PK.map(([t,A])=>`<div><h3>${t}</h3><div>${A.map(x=>`<button type="button" class="cpk ${T[x].st}${x===k?' on':''}" data-pk="${x}"><i>${icon(x)}</i><b>${RD.SHORT[x].replace('|','<br>')}</b></button>`).join('')}</div></div>`).join('');
  const need=k&&k!=='*'&&k!=='silson'?Math.max(0,(rec[k]||0)-(T[k].st==='part'?0:T[k].v))||rec[k]||0:0,pair=!!PD.PAIR[k],each=R.MAIN.has(k),IL=each?['한 해에 한 번','치료마다 따로']:['질병 · 상해','질병만'],first=each&&ill?Math.ceil(need/R.times(k,row().co)/100)*100:need;
  if(k==='*')return byName();
  return `<div class="cmk">${G}</div><div class="cma" ${k?'data-enter':''}>${k?`<b>${R.NAME[k]}</b>${pair||each?`<span class="cps">${IL.map((t,i)=>`<button type="button" data-il="${i}" class="${ill===i?'on':''}">${t}</button>`).join('')}</span>`:''}${k==='silson'?'':`<label><input data-am inputmode="text" maxlength="12" value="${num(first)}" aria-label="가입금액"><i>만원</i></label>`}<button type="button" class="btn pri" data-cm="put">넣기</button>`
   :'<p>넣을 특약을 누르십시오.</p>'}<button type="button" class="btn" data-pk="*">이름으로 찾기</button></div><p class="cer" role="alert">${note}</p>` }
 function html(n){ if(n!==undefined){no=+n;view='list';key='';ill=0;note=''} const c=row(),s=S();
  const hd=`<div class="cmh"><i>${icon(K7[c.kind]||'k_health')}</i><div><h2>${esc(c.co)}</h2><p>${esc(c.name)}</p></div>${view==='list'?tg(s.out):'<button type="button" class="btn" data-cm="back">돌아가기</button>'}<button type="button" class="x" aria-label="닫기">×</button></div>`;
  return view==='list'?hd+`<div class="cmp">${money()}</div><div class="cml ls${s.out?' dis':''}"><div class="cmx">${added()}</div><div class="cmr">${list()}</div></div><div class="cmf">${foot()}</div>`:hd+pick() }
 /* 고친 곳만 바꾸어 스크롤과 움직임을 지킨다 */
 function sync(root,full){ const w=root.querySelector('.cmw');if(!w)return;if(full){const l=w.querySelector('.cml,.cmk'),y=l?l.scrollTop:0,was=l&&l.className.slice(0,3);w.innerHTML=html();const m=w.querySelector('.cml,.cmk');if(m&&m.className.slice(0,3)===was)m.scrollTop=y;return}
  const s=S(),L=riders(o.M(),no),live=L.filter(e=>!e.lock&&!s.off.includes(e.name)),only=!L.some(e=>e.lock)&&live.length<2&&!s.plus;if(only||w.querySelector('.crd.lock .lk')&&[...w.querySelectorAll('.lk')].some(e=>e.textContent==='필수'))return sync(root,1);
  w.querySelectorAll('[data-rd]').forEach(e=>{const f=s.off.includes(e.dataset.rd);e.classList.toggle('off',f);e.setAttribute('aria-pressed',!f)});const t=w.querySelector('.ctg');if(t){t.classList.toggle('off',s.out);t.firstElementChild.textContent=s.out?'해지':'유지';t.setAttribute('aria-pressed',!s.out)}
  w.querySelector('.cml').classList.toggle('dis',s.out);w.querySelector('.cmp').innerHTML=money();w.querySelector('.cmf').innerHTML=foot() }
 const go=(root,full)=>{o.change();sync(root,full);return true};
 function click(root,t){ const w=t.closest('.cmw');if(!w||!P())return false;const p=P();
  const r=t.closest('[data-rd]');if(r){rider(p,no,r.dataset.rd);return go(root)}
  const d=t.closest('[data-dl]');if(d){d.dataset.dl?drop(p,no,d.dataset.dl):dropMore(p,no,d.dataset.dt);return go(root,1)}
  const k=t.closest('[data-pk]');if(k){key=k.dataset.pk;ill=0;note='';sync(root,1);const i=w.querySelector('[data-ot],.cma input');if(key==='*')finder(root).open(i);if(i&&hov()){i.focus();i.select()}else if(i)i.scrollIntoView({block:'nearest'});return true}
  const l=t.closest('[data-il]');if(l){ill=+l.dataset.il;const i=w.querySelector('[data-am]'),v=i.value,own=v!==i.defaultValue;sync(root,1);if(own)w.querySelector('[data-am]').value=v;return true}
  const b=t.closest('[data-cm]');if(!b)return false;const a=b.dataset.cm;
  if(a==='out'){contract(p,no);return go(root)} if(a==='reset'){reset(p,no);return go(root,1)} if(a==='ok'){o.close();return true} if(a==='add'||a==='back'){view=a==='add'?'add':'list';key='';note='';sync(root,1);return true}
  if(a==='prem'){const v=cash(w.querySelector('[data-pm]').value);if(isNaN(v)){w.querySelector('[data-pm]').classList.add('bad');return true}prem(p,no,v);return go(root)}
  if(a==='put'){ const e=w.querySelector('[data-am]'),v=key==='silson'?1:amt(e.value); if(!(v>0)){note='금액을 숫자로 적으십시오. 예: 3000, 1억';w.querySelector('.cer').textContent=note;return true}
   if(key==='*'){const t=w.querySelector('[data-ot]').value.trim();if(!t){w.querySelector('.cer').textContent='특약 이름을 적으십시오.';return true}putMore(p,no,t,v)}else put(p,no,key,v,ill); view='list';key='';note='';go(root,1);const m=w.querySelector('.cml');if(m)m.scrollTop=0;return true }
  return false }
 /* 새 보험료는 칸을 벗어나면 바로 반영한다 */
 function change(root,t){ if(!t.matches||!t.matches('[data-pm]')||!P())return false;const v=cash(t.value);if(isNaN(v)){t.classList.add('bad');return true}if(v===(S().m.prem||0))return true;prem(P(),no,v);return go(root) }
 return {html:n=>`<div class="cmw">${html(n)}</div>`,click,change,sync:(root,full)=>sync(root,full),get no(){return no}} }
const K7={'건강':'k_health','상해 · 운전자':'g_car','실손':'silson','종신':'k_life','어린이':'k_child','치아':'g_tooth','반려동물':'g_paw','저축성':'k_save'};
/* ---------- 권장 금액 창 (발표 화면과 결과 화면이 같이 쓴다) ---------- */
const RN={up1:'상급종합병원 1인실',up2:'상급종합병원 2~3인실',gen1:'종합병원 1인실',gen2:'종합병원 2~3인실',ward:'간호간병통합병동'},unit=k=>{const p=(RD.PRE[k]||'').trim();return p&&p!=='최고'?`<small>${p}</small>`:''};
const recs=rec=>`<div class="rcw"><div class="rch"><div><h2>권장 금액</h2><p>바꾸면 부족 표시와 보장 준비도가 바로 달라집니다. 단위 만원</p></div><button type="button" class="x" aria-label="닫기">×</button></div><div class="rcg">${[['암',RD.ALL.slice(0,13)],['뇌 · 심장',RD.ALL.slice(13,21)],['공통',RD.ALL.slice(21,32)]].map(([t,A])=>`<div><h3>${t}</h3>${A.map(k=>`<label><span>${RN[k]||R.NAME[k]}${unit(k)}</span><input inputmode="numeric" data-rec="${k}" class="${rec[k]!==RD.REC[k]?'mod':''}" value="${num(rec[k])}" aria-label="${R.NAME[k]} 권장 금액"></label>`).join('')}</div>`).join('')}</div><div class="rcf"><button type="button" data-rec0>유니스 기준으로 되돌리기</button><button type="button" class="pri" data-rec1>완료</button></div></div>`;
/* 적은 권장 금액 읽기. 읽을 수 없거나 비었으면 0 (유니스 기준으로) */
const rec=t=>{const v=amt(t);return v>0?Math.round(v):0};
return {recs,rec,make,blank,used,state,riders,contract,product,rider,put,drop,putMore,dropMore,prem,reset,amt,cash,has,lock,icon,K7,GR} })();
if(typeof module!=='undefined')module.exports=Compose;
