/* 대표가 접수함에서 확인한 특약. 유니스페이스에서 받아 와 서류를 읽은 직후에 그 특약명으로 넣는다 (r.pick 과 r.sure). 담당자가 이 기기에서 따로 고른 것이 있으면 그것이 앞선다.
   서류의 금액이 가입금액으로 보일 만큼 클 때만 확인한 비율을 곱한다. 비율을 모르는데 금액이 크면 넣지 않고 담당자에게 묻는다.
   저장하거나 파일로 만들 때는 넣은 것을 떼고(strip), 열 때 그때의 확인 내용으로 다시 넣는다. */
const Learn=(()=>{
'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):Rules,PK=N?require('./pick.js'):Pick,F=N?require('./fresh.js'):Fresh;
let by=new Map();
/* d = {rules:[[보험사, 특약 이름, 서류 분류, [보장 열쇠], 조건, 비율, 정한 때]], known:[저절로 맞게 넣는 특약의 표식]} -> 받은 규칙 수 */
function set(d){ by=new Map(); for(const x of d&&Array.isArray(d.rules)?d.rules:[]){ if(!Array.isArray(x)||!x[0]||!x[1]||!Array.isArray(x[3]))continue;const p=Object.values(PK.keep({[PK.id('a','b','c')]:{ks:x[3],cond:x[4],rate:+x[5]||0}}))[0];if(p)by.set(F.rid(x[0],x[1],x[2]||''),{p,t:String(x[6]||'')}) }
  F.learn(d&&Array.isArray(d.known)?d.known:[],[...by.keys()]);return by.size }
const co=c=>R.SHOW[c.company]||c.company,find=(c,r)=>by.get(F.rid(co(c),r.name,r.std));
const strip=doc=>doc.contracts.some(c=>c.riders.some(r=>r.sure))?Object.assign({},doc,{contracts:doc.contracts.map(c=>c.riders.some(r=>r.sure)?Object.assign({},c,{riders:c.riders.map(r=>{if(!r.sure)return r;const x=PK.unrate(Object.assign({},r));delete x.pick;delete x.sure;return x})}):c)}):doc;
/* 확인한 특약에 특약명을 붙인다. 붙일 것이 없으면 받은 자료를 그대로 돌려준다 */
function put(doc){ if(!by.size)return doc; let any=false; const contracts=doc.contracts.map(c=>{
    const G=c.riders.map(r=>r.pick||r.hand||R.isSum(r,c)?null:find(c,r)||null); if(!G.some(Boolean))return c;
    /* 한 계약에 같은 특약이 여러 금액으로 적혀 있으면 하나라도 가입금액으로 보일 때 모두 그렇게 본다 */
    const big=new Set(G.filter((g,i)=>{const r=c.riders[i];return g&&!r.base&&g.p.ks[0]!=='skip'&&(R.big(g.p.ks,+r.amt||0)||R.bundle(r.name))})); let ch=false;
    const riders=c.riders.map((r,i)=>{ const g=G[i],b=g&&!r.base&&big.has(g);if(!g||b&&!g.p.rate)return r; ch=true;const q=Object.assign({ks:g.p.ks,cond:g.p.cond},b?{rate:g.p.rate}:{}),x=PK.rated(Object.assign({},r),q);x.pick=PK.pack(q);x.sure=PK.pack(q);return x });
    if(!ch)return c;any=true;return Object.assign({},c,{riders}) }); return any?Object.assign({},doc,{contracts}):doc }
/* 새로 확인했거나 바뀐 특약은 이 기기에서 예전에 고른 것을 지운다. seen = {특약: 정한 때} -> {picks, seen, n 지운 수} */
function clear(picks,seen){ const s={},hot=new Set();let n=0;for(const [k,g] of by){s[k]=g.t;if((seen||{})[k]!==g.t)hot.add(k)} const o=Object.fromEntries(Object.entries(picks||{}).filter(([id])=>{const [c,name,std]=id.split('\u0001');if(!hot.has(F.rid(c,name,std)))return true;n++;return false}));return {picks:o,seen:s,n} }
return {set,put,strip,clear,find,get size(){return by.size}} })();
if(typeof module!=='undefined')module.exports=Learn;
