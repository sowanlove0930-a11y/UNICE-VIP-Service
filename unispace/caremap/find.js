/* 이름 찾기. 적는 대로 맞는 이름을 바로 아래에 보여 준다 (상품 적기의 특약 이름과 보험사, 특약 넣기의 직접 적기).
   띄어쓰기 · 가운뎃점 · 괄호는 없는 셈 치고, 글자를 다 적지 않았거나 첫소리만 적어도 찾는다. */
const Find=(()=>{
'use strict';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JONG=['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'],VOW={8:[9,10,11],13:[14,15,16],18:[19]};
const syl=c=>{const n=c.charCodeAt(0)-0xAC00;return n>=0&&n<11172?[n/588|0,(n%588)/28|0,n%28]:null},SKIP=/[\s·・.,()\[\]~\-_\/「」]/;
const letters=t=>{const o=[];[...String(t||'')].forEach((c,i)=>{if(!SKIP.test(c))o.push([c.toLowerCase(),i])});return o},flat=t=>letters(t).map(x=>x[0]).join('');
/* 후보 글자 a 와 적은 글자 b. 마지막 글자는 덜 적었어도 맞는 것으로 본다 (로보 → 로봇, 호 → 화) */
function same(a,b,last){ if(a===b)return true; const A=syl(a),i=CHO.indexOf(b); if(A&&i>=0)return A[0]===i; if(!last||!A)return false; const B=syl(b); if(!B||A[0]!==B[0])return false; return A[1]===B[1]?JONG[A[2]].startsWith(JONG[B[2]]):!B[2]&&(VOW[B[1]]||[]).includes(A[1]) }
/* 받침이 다음 글자의 첫소리로 넘어가는 중 (숫 → 수술) */
const carry=q=>{const c=q[q.length-1],s=c&&syl(c);if(!s||!s[2])return '';const j=JONG[s[2]],k=JONG.indexOf(j.length>1?j[0]:'');return q.slice(0,-1).join('')+String.fromCharCode(0xAC00+s[0]*588+s[1]*28+k)+j[j.length-1]};
/* 흔히 달리 부르는 말 */
const ALIAS=[['후유장애','후유장해'],['다빈치','로봇'],['로보트','로봇'],['재해','상해'],['맹장','충수염'],['기브스','깁스'],['자부상','자동차사고부상'],['일상생활배상','가족생활배상'],['응급실','응급'],['산정특례','중증질환'],['심방세동','부정맥'],['2대질환','뇌심']];
const ways=w=>{const a=[...w],o=[w],c=carry(a);if(c)o.push(c);for(const [x,y] of ALIAS)if(w.includes(x))o.push(w.replace(x,y));return o};
function at(L,w){ const q=[...w];if(!q.length||q.length>L.length)return -1; for(let s=0;s+q.length<=L.length;s++){let j=0;while(j<q.length&&same(L[s+j][0],q[j],j===q.length-1))j++;if(j===q.length)return s} return -1 }
/* 이름 하나와 적은 말 -> {r: 순위(작을수록 앞), m: [[처음, 끝]] 칠할 자리} 또는 null */
function hit(t,q,more){ const L=letters(t),W=String(q||'').trim().split(/\s+/).map(flat).filter(Boolean);if(!W.length)return {r:0,m:[]}; const all=W.join('');
  for(const w of ways(all)){const s=at(L,w);if(s>=0)return {r:L.length===[...w].length?0:s?2:1,m:[[L[s][1],L[s+[...w].length-1][1]+1]]}}
  const m=[];let r=3; for(const w0 of W){ let ok=false; for(const w of ways(w0)){const s=at(L,w);if(s>=0){m.push([L[s][1],L[s+[...w].length-1][1]+1]);ok=true;break}} if(!ok&&more&&ways(w0).some(w=>at(letters(more),w)>=0)){ok=true;r=4} if(!ok)return null }
  return {r,m} }
const paint=(t,m)=>{let o='',i=0;for(const [a,b] of m.slice().sort((x,y)=>x[0]-y[0])){if(a<i)continue;o+=esc(t.slice(i,a))+'<mark>'+esc(t.slice(a,b))+'</mark>';i=b}return o+esc(t.slice(i))};
/* items = [{t 이름, h 묶음 제목, g 갈래, w 더 찾을 말, to 들어가는 칸, only 적었을 때만}] -> 맞는 것만, 묶음 안에서 순위대로 */
function search(items,q,g){ const o=[],HS=[]; items.forEach((x,i)=>{if(!String(q||'').trim()&&x.only)return;if(g&&x.g!==g)return;const k=hit(x.t,q,x.w);if(!k)return;if(!HS.includes(x.h))HS.push(x.h);o.push({x,i,...k})});
  return o.sort((a,b)=>HS.indexOf(a.x.h)-HS.indexOf(b.x.h)||a.r-b.r||a.i-b.i) }
/* 창에 붙인다. o = {sel 적는 칸, list:(칸)=>items, pick:(칸, 고른 것), tabs:[갈래], free:(글)=>들어가는 칸 (목록에 없는 이름도 쓸 때), float 칸 아래에 띄울지, none 없을 때 할 말, into:(칸)=>붙일 자리, stay 늘 펼쳐 둘지, lazy 누르거나 적을 때만 펼칠지} */
function attach(root,o){ let el=null,inp=null,L=[],cur=-1,g='',ALL=[]; const id='fnd'+Math.random().toString(36).slice(2,7);
  const mark=()=>{el.querySelectorAll('[data-fi]').forEach((b,i)=>{b.classList.toggle('on',i===cur);b.setAttribute('aria-selected',i===cur)});const b=el.querySelectorAll('[data-fi]')[cur];if(b){inp.setAttribute('aria-activedescendant',b.id);b.scrollIntoView({block:'nearest'})}else inp.removeAttribute('aria-activedescendant')};
  function draw(){ const q=inp.value.trim(),R=search(ALL,q,g);L=R.map(r=>r.x); let h='',last=null;
    R.forEach((r,i)=>{if(r.x.h!==last){last=r.x.h;if(last)h+=`<h4>${esc(last)}</h4>`}h+=`<button type="button" role="option" id="${id}_${i}" data-fi="${i}" tabindex="-1"><b>${paint(r.x.t,r.m)}</b>${r.x.to?`<small>${esc(r.x.to)}</small>`:''}</button>`});
    if(q&&o.free&&!R.some(r=>flat(r.x.t)===flat(q))){const to=o.free(q);L.push({t:q,free:1});h+=`<button type="button" role="option" id="${id}_${L.length-1}" data-fi="${L.length-1}" tabindex="-1" class="fr"><b>「${esc(q)}」 그대로 적기</b>${to?`<small>${esc(to)}</small>`:''}</button>`}
    el.querySelector('.fnl').innerHTML=h||`<p>${esc(o.none||'찾는 이름이 없습니다.')}</p>`;el.querySelectorAll('[data-fg]').forEach(b=>{const on=b.dataset.fg===g;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});cur=-1;mark() }
  const up=()=>el&&el.isConnected;
  function open(i){ if(inp===i&&up())return;close();inp=i;g='';ALL=o.list(i);el=document.createElement('div');el.className='fnd'+(o.float?' fl':'')+(o.stay?' st':'');el.innerHTML=(o.tabs?`<div class="fng">${[['','전체'],...o.tabs.map(t=>[t,t])].map(([k,t])=>`<button type="button" data-fg="${esc(k)}" tabindex="-1">${esc(t)}</button>`).join('')}</div>`:'')+`<div class="fnl" id="${id}" role="listbox" aria-label="찾은 이름"></div>`;
    (o.into?o.into(i):i.closest(o.host||'li,label,div')).append(el);i.setAttribute('role','combobox');i.setAttribute('aria-autocomplete','list');i.setAttribute('aria-controls',id);i.setAttribute('aria-expanded','true');draw();
    if(!o.float&&!o.stay)requestAnimationFrame(()=>{if(el)matchMedia('(hover:hover)').matches?el.scrollIntoView({block:'nearest'}):i.closest(o.host||'li').scrollIntoView({block:'start'})}) }
  function close(){ if(el)el.remove();el=null;if(inp){inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant')}inp=null;cur=-1 }
  function take(x){ const i=inp;if(!o.stay)close();o.pick(i,x);if(o.stay&&up())draw() }
  root.addEventListener('focusin',e=>{const i=e.target;if(i.matches&&i.matches(o.sel)){if(!o.lazy)open(i)}else if(el&&!o.stay&&!el.contains(i))close()});
  root.addEventListener('focusout',e=>{if(el&&!o.stay&&e.target===inp&&!(e.relatedTarget&&el.contains(e.relatedTarget)))setTimeout(()=>{if(el&&document.activeElement!==inp&&!el.contains(document.activeElement))close()},120)});
  root.addEventListener('input',e=>{if(e.target.matches(o.sel)){if(!up()||inp!==e.target)open(e.target);else draw()}});
  root.addEventListener('mousedown',e=>{if(el&&el.contains(e.target))e.preventDefault()});      // 적는 칸에서 벗어나지 않게 (휴대폰 자판이 닫히지 않는다)
  root.addEventListener('click',e=>{ const t=e.target; if(el&&el.contains(t)){e.stopPropagation();const b=t.closest('[data-fi]'),k=t.closest('[data-fg]');if(b)return take(L[+b.dataset.fi]);if(k){g=k.dataset.fg;draw();inp.focus()}return} if(t.matches&&t.matches(o.sel)&&!up())open(t) },true);
  root.addEventListener('keydown',e=>{ if(e.isComposing||!e.target.matches||!e.target.matches(o.sel))return; if(!up()){if(e.key==='ArrowDown'){e.preventDefault();open(e.target)}return} const n=L.length;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(n){cur=cur<0?(e.key==='ArrowDown'?0:n-1):(cur+(e.key==='ArrowDown'?1:n-1))%n;mark()}}
    else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();const q=inp.value.trim(),x=cur>=0?L[cur]:q?L.find(y=>flat(y.t)===flat(q))||(L.length===1?L[0]:o.free?{t:q,free:1}:null):null;if(x)take(x);else if(!o.stay){const i=inp;close();i.blur()}}
    else if(e.key==='Escape'&&!o.stay){e.preventDefault();e.stopPropagation();close()} },true);
  root.addEventListener('close',close); return {close,open,get on(){return !!up()}} }
return {hit,search,attach,flat,paint} })();
if(typeof module!=='undefined')module.exports=Find;
