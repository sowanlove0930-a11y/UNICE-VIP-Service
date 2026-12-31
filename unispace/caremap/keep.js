/* 고객별 저장. 이 기기의 브라우저(IndexedDB)에만 두고 밖으로 보내지 않는다. 다른 기기로 옮길 때는 비밀번호를 건 파일로 만든다.
   한 고객 = {id, v, name, date 조회일, made 처음 저장, at 마지막 저장, n 계약 수, plans 제안 수, no 발행 번호, who 담당자,
             raw 읽은 서류, chk 서류 합계와 대조한 수, hand 손으로 고친 것, rec 바꾼 권장 금액, X 제안}. 표와 점수는 저장하지 않고 열 때마다 다시 계산한다. */
const Keep=(()=>{
'use strict';
const LN=typeof module!=='undefined'?require('./learn.js'):Learn,DB='caremap'+(typeof UNI!=='undefined'&&UNI.id?'_'+UNI.id:'');
const V=1,LITE=['id','v','name','date','made','at','n','plans'],own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
/* ---------- 이 기기의 저장 자리: list 에는 목록에 보이는 것만, data 에는 전부 ---------- */
let db=null;
const start=()=>db||(db=new Promise((ok,no)=>{ const q=indexedDB.open(DB,1);
  q.onupgradeneeded=()=>{for(const n of ['list','data'])q.result.createObjectStore(n,{keyPath:'id'})};
  q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();db=null};d.onclose=()=>{db=null};ok(d)};q.onerror=()=>no(q.error||new Error('열지 못함'));q.onblocked=()=>no(new Error('다른 탭이 쓰고 있음')) }).catch(e=>{db=null;throw e}));
const tx=(mode,f)=>start().then(d=>new Promise((ok,no)=>{ const t=d.transaction(['list','data'],mode);let r=null;t.oncomplete=()=>ok(r?r.result:undefined);t.onerror=t.onabort=()=>no(t.error||new Error('저장하지 못함'));r=f(t.objectStore('list'),t.objectStore('data')) }));
const all=()=>tx('readonly',l=>l.getAll()).then(L=>L.sort((a,b)=>b.at-a.at)),get=id=>tx('readonly',(l,d)=>d.get(id));
const put=r=>tx('readwrite',(l,d)=>{l.put(Object.fromEntries(LITE.map(k=>[k,r[k]])));return d.put(r)}),del=id=>tx('readwrite',(l,d)=>{l.delete(id);return d.delete(id)});
const id=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
/* ---------- 한 고객으로 묶기 ---------- */
const json=o=>JSON.parse(JSON.stringify(o));
/* 아무것도 적지 않은 제안은 저장하지 않는다 */
const plans=(X,used)=>X&&(X.prods.length||X.plans.some(p=>used(p)||p.concepts.length||p.name||p.text))?X:null;
function pack(S,used,o){ const X=plans(S.X,used),c=S.chk;return json({id:o.id,v:V,name:S.cust,date:S.raw.date[0],made:o.made||o.at,at:o.at,n:S.raw.contracts.length,plans:X?X.plans.filter(used).length:0,no:S.no,who:S.who,raw:LN.strip(S.raw),chk:{contracts:c.contracts,riders:c.riders,cells:c.cells,skip:c.skip||0},hand:S.hand,rec:S.rec,X}) }
/* 바뀐 것이 있는지 견주는 글 */
const mark=(S,used)=>JSON.stringify([S.cust,S.hand,S.rec,plans(S.X,used)]);
/* ---------- 파일에서 온 것은 모양을 확인하고 아는 것만 남긴다 ---------- */
const bad=c=>{const e=new Error(c);e.code=c;throw e},txt=(v,n)=>typeof v==='string'?v.replace(/[<>]/g,'').slice(0,n):'',int=v=>Number.isFinite(+v)?+v:0,may=v=>v==null?null:int(v),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[],nums=o=>Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>/^[\w:]{1,24}$/.test(k)&&Number.isFinite(+v)).map(([k,v])=>[k,+v]));
const soft=v=>typeof v==='string'?txt(v,200):typeof v==='number'?int(v):typeof v==='boolean'?v:Array.isArray(v)?v.slice(0,500).map(soft):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).slice(0,500).map(([k,x])=>[txt(k,200),soft(x)])):null;
function clean(r){ if(!r||typeof r!=='object'||!r.raw)bad('shape');if(!(r.v<=V))bad('newer'); const d=r.raw;
  if(!Array.isArray(d.contracts)||!d.contracts.length||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(arr(d.date)[0]))bad('shape');
  const contracts=d.contracts.map(c=>{ if(!c||typeof c.company!=='string'||typeof c.product!=='string'||typeof c.start!=='string'||!Array.isArray(c.riders))bad('shape');
    return Object.assign({},c,{premium:may(c.premium),riders:c.riders.map(x=>{if(!x||typeof x.name!=='string'||typeof x.std!=='string')bad('shape');const y=Object.assign({},x,{amt:may(x.amt)});for(const k of ['base','rate','no'])if(own(y,k))y[k]=int(y[k]);delete y.pick;delete y.hand;delete y.sure;return y})}) }),n=contracts.length,has=i=>/^\d+$/.test(i)&&+i<n;
  const hand=Object.fromEntries(Object.entries(obj(r.hand)).filter(([i])=>has(i)).map(([i,e])=>[i,soft(e)])),X0=r.X&&typeof r.X==='object'?r.X:null,P=['A','B','C'],ids=new Set();
  const X=X0&&{n:int(X0.n),sel:P.includes(X0.sel)?X0.sel:'A',prods:arr(X0.prods).slice(0,60).map(p=>{const i=txt(p.id,8);ids.add(i);return {id:i,co:txt(p.co,14),name:txt(p.name,26),prem:int(p.prem),years:int(p.years),end:txt(p.end,8),renew:!!p.renew,cov:nums(p.cov),ill:nums(p.ill),more:arr(p.more).slice(0,60).map(m=>[txt(arr(m)[0],30),int(arr(m)[1])])}}),
    plans:P.map(i=>{const p=obj(arr(X0.plans).find(q=>q&&q.id===i));return {id:i,concepts:arr(p.concepts).map(c=>txt(c,12)),name:txt(p.name,40),text:txt(p.text,300),out:arr(p.out).map(Number).filter(k=>has(k)),add:arr(p.add).filter(k=>ids.has(k)),mod:Object.fromEntries(Object.entries(obj(p.mod)).filter(([k])=>has(k)||ids.has(k)).map(([k,m])=>[k,soft(m)]))}})};
  return {id:/^[0-9a-f]{24}$/.test(r.id)?r.id:id(),v:V,name:txt(r.name,24),date:d.date[0],made:int(r.made),at:int(r.at),n,plans:int(r.plans),no:txt(r.no,40),who:txt(r.who,24),raw:Object.assign({},d,{contracts}),chk:nums(r.chk),hand,rec:nums(r.rec),X,picks:obj(r.picks)} }
/* ---------- 비밀번호를 건 파일 ---------- */
const ROUND=310000,te=new TextEncoder(),td=new TextDecoder(),sealed=()=>typeof crypto!=='undefined'&&!!crypto.subtle;
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},un64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const key=async(pw,salt,iterations)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},await crypto.subtle.importKey('raw',te.encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function lock(r,pw){ const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),d=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw,salt,ROUND),te.encode(JSON.stringify(r)));return JSON.stringify({caremap:1,round:ROUND,salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(d))}) }
/* 케어맵에서 만든 파일인지 -> 잠긴 내용 */
function peek(t){ let f=null;try{f=JSON.parse(t)}catch(e){} if(!f||f.caremap!==1||typeof f.data!=='string'||!(f.round>0&&f.round<=2000000))bad('file');return f }
async function unlock(f,pw){ let t;try{t=td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(f.iv)},await key(pw,un64(f.salt),f.round),un64(f.data)))}catch(e){bad('pw')} let r;try{r=JSON.parse(t)}catch(e){bad('shape')} return clean(r) }
return {V,all,get,put,del,id,pack,mark,plans,clean,lock,peek,unlock,sealed} })();
if(typeof module!=='undefined')module.exports=Keep;
