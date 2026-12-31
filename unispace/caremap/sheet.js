/* 화면 밖에 진짜 크기(A4 794px)로 쪽을 그려서 재고, PDF로 만들 쪽을 내준다. */
const Sheet=(()=>{
'use strict';
const CSS=`.sheets{position:absolute;left:-9999px;top:0;width:794px;pointer-events:none}.sheet{width:794px;height:1123px;overflow:hidden;font-size:16px;line-height:normal;letter-spacing:normal;font-family:P,P2,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;font-weight:400;text-align:left;color:#1F181A;-webkit-text-size-adjust:none;text-size-adjust:none}.sheet .t{border-collapse:separate;border-spacing:0;overflow:clip}.sheet h1,.sheet h2,.sheet p{font-weight:inherit}`;
let box=null;
const host=()=>{ if(box)return box; const s=document.createElement('style');s.textContent=CSS+(typeof Handout!=='undefined'?Handout.CSS:'');document.head.append(s);box=document.createElement('div');box.className='sheets';box.setAttribute('aria-hidden','true');box.inert=true;document.body.append(box);return box };
/* 쪽에 쓰인 글자의 글꼴 조각을 모두 받은 뒤에 재야 줄바꿈이 맞는다 */
async function fonts(text){ if(!document.fonts||!document.fonts.load)return false; const T=[...new Set(text)].join(''); try{ const r=await Promise.race([Promise.all(['P','P2'].map(f=>document.fonts.load('400 14px '+f,T))),new Promise(r=>setTimeout(()=>r(null),12000))]); await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]); return !!r&&r[0].length>0 }catch(e){return false} }
const put=h=>{const d=document.createElement('div');d.className='sheet';d.innerHTML=h;host().append(d);return d};
const plain=h=>h.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
let loaded=new Set();
async function measure(htmls){
  const T=plain(htmls.join('')),fresh=[...new Set(T)].filter(c=>!loaded.has(c)); if(fresh.length){await fonts(fresh.join(''));fresh.forEach(c=>loaded.add(c))}
  const els=htmls.map(put); try{ return els.map(d=>{ const root=d.firstElementChild,top=root.getBoundingClientRect().top,st=getComputedStyle(root),ps=root.querySelectorAll('p'),last=ps[ps.length-1],f=last.getBoundingClientRect(),prev=last.previousElementSibling;
    const wide=[...root.querySelectorAll('div,h1,h2,p,td,th')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1&&!e.querySelector('[aria-hidden][style*="border-radius: 50%"]')).map(e=>(e.innerText||'').slice(0,30).replace(/\n/g,'/')+' '+e.scrollWidth+'>'+e.clientWidth);
    const cell=[...root.querySelectorAll('td>div>div, th>div, td>div')].filter(e=>{const c=e.closest('td,th').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return q.width>0&&q.right>c.right+1.5}).map(e=>'칸 밖 '+e.innerText.slice(0,24));
    return {end:f.bottom-top,limit:1123-(parseFloat(st.paddingBottom)||0),free:prev?Math.max(0,f.top-prev.getBoundingClientRect().bottom):0,rows:root.querySelectorAll('tbody tr').length,wide:wide.concat(cell).slice(0,6)} }) } finally { els.forEach(e=>e.remove()) } }
/* 쪽 HTML 들을 진짜 크기로 놓고 일을 시킨 뒤 치운다 */
async function using(htmls,fn){ await fonts(plain(htmls.join(''))); const els=htmls.map(put); try{return await fn(els.map(e=>e.firstElementChild))}finally{els.forEach(e=>e.remove())} }
return {measure,using,fonts,CSS} })();
