/* 처음 보는 특약. 지금까지 하나씩 확인한 특약(보험사 · 이름 · 서류 분류, known.js)이 아니면, 저절로 칸에 넣었더라도 모두 모아 알린다.
   확인한 목록에는 이름을 적지 않고 짧은 표식만 둔다. 보내는 글에 고객 이름은 넣지 않는다. */
const Fresh=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):Rules,RP=N?require('./report.js'):Report,PK=N?require('./pick.js'):Pick,K=N?(()=>{try{return require('./known.js')}catch(e){return new Set()}})():KNOWN;
const bare=t=>String(t||'').replace(/\s/g,''), hash=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)};
/* 보장과 상관없는 말(무배당, 갱신형, 간편가입, 해약환급금 표시)은 빼고 견준다. Ⅱ, 2.0 같은 판 표시는 보장이 다를 수 있어 남긴다 */
const norm=n=>bare(RP.noname(String(n||''))).replace(/무배당|비갱신형?|\d+년만기|\d+년갱신형?|갱신형?|간편(가입|고지|심사)?|유병자|(무|저|미)?해약환급금[^)\],]*|해지환급금[^)\],]*/g,'').replace(/\((무|[,·\/]*)\)|\[[,·\/]*\]/g,'').replace(/[(\[][,·]+/g,'(').replace(/[,·]+[)\]]/g,')').toLowerCase();
const key=(co,name,std)=>hash(bare(co)+'|'+norm(name)+'|'+bare(std));
/* 접수함과 주고받을 때 같은 특약인지 견주는 글. 접수함은 <> 와 맨 앞의 = + - @ 를 지우고 적으므로 여기서도 뺀다. sid = 그 짧은 표식 */
const rid=(co,name,std)=>bare(co)+'|'+norm(String(name||'').replace(/[<>]/g,'').replace(/^[\s=+\-@]+/,''))+'|'+bare(String(std||'').replace(/[<>]/g,'')),sid=(co,name,std)=>key(co,name,std)+'.'+hash('2|'+rid(co,name,std));
/* 대표가 확인한 특약 (learn.js 가 넣어 준다): 이제 처음 보는 특약이 아니다 */
let more=new Set(),sure=new Set(); const learn=(keys,rids)=>{more=new Set(keys);sure=new Set(rids)};
const known=(co,name,std)=>{const k=key(co,name,std);return K.has(k)||more.has(k)||sure.size>0&&sure.has(rid(co,name,std))};
/* doc = 처음 읽은 자료, asked = 칸을 정하지 못한 특약, picks = 담당자가 고른 칸, hand = 계약마다 손으로 고친 것 */
function list(doc,picks,asked,hand){ const m=new Map(),ask=new Set((asked||[]).map(h=>PK.id(h.co,h.name,h.std)));
  doc.contracts.forEach((c,ci)=>c.riders.forEach((r,ri)=>{ if(R.isSum(r,c))return; const id=PK.of(c,r),co=R.SHOW[c.company]||c.company,one=(((hand||{})[ci]||{}).pick||{})[ri]||null,pick=one||(picks||{})[id]||null; if(known(co,r.name,r.std)&&!pick&&!ask.has(id))return;
    const x=m.get(id);if(x){x.n++;x.amt=Math.max(x.amt,+r.amt||0);return} /* 묻지 않는데 들어간 특약명이 없으면 케어맵이 33가지 밖으로 본 것 (골절, 벌금 …) */ const w=ask.has(id)?null:PK.now(r,c)||{ks:['skip'],cond:''}; m.set(id,Object.assign({id,co,pn:RP.pname(c),name:r.name,std:r.std,amt:+r.amt||0,base:r.base||0,rate:r.rate||0,n:1,ci,ri,pick,now:w},one?{one:1}:{})) }));
  return [...m.values()] }
const where=x=>{const p=x.pick||x.now;return !p?'아직 고르지 않음':p.ks[0]==='skip'?'33가지 밖':p.ks.map(k=>R.NO[k]+' '+R.NAME[k]).join(', ')+(p.cond?` (${p.cond})`:'')+(x.pick&&p.rate&&p.rate!==1?` · 받는 금액 ${won(R.cut1((x.base||x.amt)*p.rate))}`:'')};
const won=a=>+a?PK.won(+a):'금액 없음';
function text(L,P){ const G=new Map();for(const x of L){const k=x.co+' / '+RP.noname(x.pn);if(!G.has(k))G.set(k,[]);G.get(k).push(x)}
  return [...L.length?[`케어맵 처음 보는 특약 ${L.length}개`]:[],...[...G].map(([k,A])=>[`[${k}]`,...A.map(x=>`- ${RP.noname(x.name)} ${x.base?`${won(x.base)} (받는 금액 ${won(x.amt)})`:won(x.amt)} | 서류 분류: ${x.std} | ${x.pick?'담당자가 고른 특약명: ':'들어간 특약명: '}${where(x)}`)].join('\n')),
    ...(P||[]).length?[`증권을 봐야 하는 계약 ${P.length}건`,...P.map(c=>[`[${c.co} / ${c.pn}]`,...c.riders.map(r=>`- ${r.name} ${won(r.amt)}`)].join('\n'))]:[]].join('\n\n') }
/* 접수함으로 보낼 자료. 특약 하나가 한 줄이고, 고객 이름은 넣지 않는다 (이름 끝에 사람 이름이 붙은 특약은 떼고 보낸다). by = 담당자가 고름 / 저절로 넣음 / 아직 고르지 않음 */
/* 이 계약에서만 바꾼 것(one: 서류에 묶음 이름만 온 특약)은 다른 고객에게 맞지 않을 수 있어 넣지 않는다. 그것은 직접 고친 것을 적은 글에 들어간다. amt = 케어맵에 넣은 금액, base = 서류에 적힌 가입금액 */
const pack=L=>L.filter(x=>!x.one).map(x=>{const p=x.pick||x.now;return {k:sid(x.co,x.name,x.std),co:x.co,pn:RP.noname(x.pn),name:RP.noname(x.name),std:x.std,amt:x.amt,base:x.base||0,n:x.n,to:p?p.ks.slice():[],cond:p&&p.cond||'',rate:p&&p.rate||(!x.pick&&p&&x.base&&x.rate)||0,by:x.pick?'fp':x.now?'auto':''}});
/* 멈춘 서류를 접수함으로 보낼 글: 멈춘 까닭과, 걸린 계약(who)의 보험사 · 상품 · 가입 연월 · 서류 합계표의 금액 · 특약. 고객 이름은 넣지 않고, 다른 글에 섞여 있어도 지운다.
   접수함은 한 줄에 200자, 모두 200줄과 8,000자까지 받는다. 그 안에서 적고, 다 적지 못한 특약은 수만 적는다 */
function stop(doc,title,why,who){ const D=doc&&Array.isArray(doc.contracts)?doc:null,nm=(D&&D.name||[]).filter(n=>String(n).length>1),hide=t=>nm.reduce((s,n)=>s.split(n).join('고객'),RP.noname(String(t==null?'':t).replace(/\s+/g,' ').trim())),n0=v=>Number(v).toLocaleString('en-US'),out=[],cut=t=>{for(let s=hide(t);s;s=s.slice(190))out.push(s.slice(0,190))};
  out.push('멈춘 서류: '+title); if(D)out.push(`계약 ${D.contracts.length}건 · 특약 ${D.contracts.reduce((a,c)=>a+c.riders.length,0)}개${D.date&&D.date[0]?` · 조회 ${String(D.date[0]).slice(0,7)}`:''}`);
  out.push('','까닭'); why.slice(0,40).forEach(t=>cut('- '+t)); if(!D)return out.join('\n');
  if((D.bad||[]).length){out.push('','읽지 못한 줄');D.bad.slice(0,20).forEach(b=>cut(`- ${b[0]}쪽: ${b.slice(1).filter(x=>x!=null&&x!=='').join(' | ')}`))}
  const mt=i=>Object.entries(D.matrix||{}).map(([it,rows])=>[it,rows.flatMap(r=>r.slice(1))[i]]).filter(x=>x[1]).map(([it,v])=>`${it} ${n0(v)}`).join(' · '),L=who&&who.length?who:D.contracts.map((_,i)=>i),all=!!(who&&who.length); let left=0;
  for(const i of L){ const c=D.contracts[i]; if(!c)continue; out.push(''); cut(`${i+1}번째 계약: ${c.company} · ${c.product||''} · ${String(c.start||'').slice(0,7)} 가입`); if(!all)continue; const m=mt(i); if(m)cut('서류 합계표: '+m);
    for(const r of c.riders){ if(out.length>185||out.join('\n').length>7500){left++;continue} cut(`- ${r.name} | ${r.std} | ${r.kind==='실손'?'실손 ':''}${n0(+r.amt||0)}`) } }
  if(left)out.push(`(특약 ${left}개는 다 적지 못했습니다.)`); return out.join('\n').slice(0,7900) }
return {key,rid,sid,norm,known,learn,list,where,text,pack,stop,hash} })();
if(typeof module!=='undefined')module.exports=Fresh;
