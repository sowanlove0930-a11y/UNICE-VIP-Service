/* 화면에 그린 쪽(HTML)을 A4 PDF로 만든다. 글자는 그림이 아니라 글자로 들어가서 크게 봐도 선명하고, 찾기와 복사가 된다.
   인쇄 창을 띄울 수 없는 곳(휴대폰 앱 안 화면 등)에서도 파일을 만들 수 있게 바깥 프로그램 없이 직접 쓴다. */
const PdfOut=(()=>{
'use strict';
const W=794,H=1123,PW=595.28,PH=841.89,enc=new TextEncoder();
const ok=()=>typeof DecompressionStream!=='undefined'&&typeof CompressionStream!=='undefined';
const pipe=async(u8,s)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(s)).arrayBuffer());
const gunzip=u8=>pipe(u8,new DecompressionStream('gzip')), deflate=u8=>pipe(u8,new CompressionStream('deflate'));
const n=v=>{const s=(Math.round(v*1000)/1000).toFixed(3).replace(/\.?0+$/,'');return s==='-0'||s===''?'0':s};

/* ---------- 글꼴 파일(TrueType) 읽기와, 쓴 글자만 남긴 새 글꼴 만들기 ---------- */
function font(u8){
  const d=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),T={},N=d.getUint16(4);
  for(let i=0;i<N;i++){const p=12+i*16;T[String.fromCharCode(u8[p],u8[p+1],u8[p+2],u8[p+3])]=[d.getUint32(p+8),d.getUint32(p+12)]}
  const h=T.head[0],hh=T.hhea[0],upm=d.getUint16(h+18),long=d.getInt16(h+50),nH=d.getUint16(hh+34),nG=d.getUint16(T.maxp[0]+4),hm=T.hmtx[0],lo=T.loca[0],gl=T.glyf[0],cm=T.cmap[0];
  let f4=0,f12=0; for(let i=0,k=d.getUint16(cm+2);i<k;i++){const o=cm+d.getUint32(cm+4+i*8+4),f=d.getUint16(o);if(f===4)f4=o;if(f===12)f12=o}
  const seg4=f4&&(()=>{const c=d.getUint16(f4+6)/2,e=f4+14,s=e+c*2+2,dl=s+c*2,ro=dl+c*2;return {c,e,s,dl,ro}})();
  const memo=new Map();
  function gid(cp){ if(memo.has(cp))return memo.get(cp); let g=0;
    if(f12){ const k=d.getUint32(f12+12); let a=0,b=k-1; while(a<=b){const m=(a+b)>>1,o=f12+16+m*12,s=d.getUint32(o),e=d.getUint32(o+4);if(cp<s)b=m-1;else if(cp>e)a=m+1;else{g=d.getUint32(o+8)+cp-s;break}} }
    else if(seg4&&cp<0x10000){ const {c,e,s,dl,ro}=seg4; let a=0,b=c-1; while(a<b){const m=(a+b)>>1;if(d.getUint16(e+m*2)<cp)a=m+1;else b=m}
      const st=d.getUint16(s+a*2); if(st<=cp&&d.getUint16(e+a*2)>=cp){const r=d.getUint16(ro+a*2),del=d.getInt16(dl+a*2);if(!r)g=(cp+del)&65535;else{const x=d.getUint16(ro+a*2+r+(cp-st)*2);g=x?(x+del)&65535:0}} }
    memo.set(cp,g); return g }
  const adv=g=>d.getUint16(hm+Math.min(g,nH-1)*4), lsb=g=>g<nH?d.getInt16(hm+g*4+2):d.getInt16(hm+nH*4+(g-nH)*2);
  const loc=i=>long?d.getUint32(lo+i*4):d.getUint16(lo+i*2)*2, glyph=g=>u8.subarray(gl+loc(g),gl+loc(g+1));
  const asc=d.getInt16(hh+4),desc=d.getInt16(hh+6),box=[36,38,40,42].map(o=>d.getInt16(h+o));
  /* used = 원래 글리프 번호 목록 (새 번호는 목록의 순서, 0번은 빈 칸 글리프) */
  function cut(used){
    const G=[0,...used],k=G.length,parts=G.map(glyph),len=parts.map(p=>(p.length+3)&~3),tot=len.reduce((a,b)=>a+b,0);
    const glyf=new Uint8Array(tot),loca=new Uint8Array((k+1)*4),hmtx=new Uint8Array(k*4),L=new DataView(loca.buffer),M=new DataView(hmtx.buffer); let o=0;
    G.forEach((g,i)=>{L.setUint32(i*4,o);glyf.set(parts[i],o);o+=len[i];M.setUint16(i*4,adv(g));M.setInt16(i*4+2,lsb(g))}); L.setUint32(k*4,o);
    const copy=t=>u8.slice(T[t][0],T[t][0]+T[t][1]),head=copy('head'),hhea=copy('hhea'),maxp=copy('maxp');
    const hd=new DataView(head.buffer); hd.setUint32(8,0); hd.setInt16(50,1); new DataView(hhea.buffer).setUint16(34,k); new DataView(maxp.buffer).setUint16(4,k);
    const tb={glyf,head,hhea,hmtx,loca,maxp}; for(const t of ['cvt ','fpgm','prep'])if(T[t])tb[t]=copy(t);
    const names=Object.keys(tb).sort(),m=names.length,es=Math.floor(Math.log2(m)),size=12+m*16+names.reduce((a,t)=>a+((tb[t].length+3)&~3),0),out=new Uint8Array(size),v=new DataView(out.buffer);
    v.setUint32(0,0x00010000);v.setUint16(4,m);v.setUint16(6,16<<es);v.setUint16(8,es);v.setUint16(10,m*16-(16<<es)); let p=12+m*16,headAt=0;
    const sum=(a,b)=>{let s=0;for(let i=a;i<b;i+=4)s=(s+v.getUint32(i))>>>0;return s};
    names.forEach((t,i)=>{const b=tb[t],q=12+i*16;for(let j=0;j<4;j++)out[q+j]=t.charCodeAt(j);out.set(b,p);const e=p+((b.length+3)&~3);v.setUint32(q+4,sum(p,e));v.setUint32(q+8,p);v.setUint32(q+12,b.length);if(t==='head')headAt=p;p=e});
    v.setUint32(headAt+8,(0xB1B0AFBA-sum(0,size))>>>0); return out }
  return {gid,adv,cut,upm,asc,desc,box} }

/* ---------- 화면에서 그릴 것 모으기 ---------- */
const col=s=>{const m=/rgba?\(([^)]+)\)/.exec(s||'');if(!m)return null;const v=m[1].split(/[\s,/]+/).filter(Boolean).map(Number);return {c:v.slice(0,3).map(x=>x/255),a:v.length>3?v[3]:1}};
/* 줄 높이를 정하는 값 (글꼴의 위와 아래), 굵기마다 쓰는 파일 */
const AD=[952,241];
const pick=(fam,w)=>w<=300?'250':w<=450?'400':w<=600?'500':'700';
function collect(root){
  const ops=[],R0=root.getBoundingClientRect(),k=W/R0.width,X=v=>(v-R0.left)*k,Y=v=>(v-R0.top)*k,rg=document.createRange(),doc=root.ownerDocument;
  const rect=r=>({x:X(r.left),y:Y(r.top),w:r.width*k,h:r.height*k});
  function text(node,cs){
    const s=node.data; if(!s.trim())return; const fs=parseFloat(cs.fontSize),f=pick(cs.fontFamily,+cs.fontWeight||400),ls=(parseFloat(cs.letterSpacing)||0),c=col(cs.color); if(!c||!c.a)return;
    let run=null; const strike=(()=>{for(let e=node.parentElement;e&&e!==root;e=e.parentElement){const q=getComputedStyle(e);if(q.textDecorationLine.includes('line-through'))return col(q.textDecorationColor)||c;if(!/^inline/.test(q.display))break}return null})();
    for(let i=0;i<s.length;){ const cp=s.codePointAt(i),l=cp>65535?2:1; rg.setStart(node,i);rg.setEnd(node,i+l); const L=rg.getClientRects(),q=L[L.length-1]; i+=l;
      if(!q||(!q.width&&/\s/.test(String.fromCodePoint(cp))))continue; const y=Y(q.top),x=X(q.left),h=q.height*k;
      if(!run||Math.abs(run.y-y)>.6||x<run.end-2){run={t:'text',f,fs,ls,c,y,h,x,g:[],strike};ops.push(run)}
      run.g.push([/\s/.test(String.fromCodePoint(cp))?32:cp,x]); run.end=x+q.width*k } }
  function gradient(r,img,round){
    let m=/^repeating-radial-gradient\((.*)\)$/.exec(img); const cut=s=>{const o=[];let d=0,b='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){o.push(b.trim());b=''}else b+=ch}o.push(b.trim());return o};
    const stop=t=>{const c=col(t),p=(t.replace(/rgba?\([^)]*\)/,'').match(/-?[\d.]+(?=px)/g)||[]).map(Number);return {c,p}};
    if(m){ const S=cut(m[1]).filter(t=>/rgb/.test(t)).map(stop),per=Math.max(...S.flatMap(s=>s.p)),vis=S.filter(s=>s.c.a>0),a=Math.min(...vis.flatMap(s=>s.p)),b=Math.max(...vis.flatMap(s=>s.p)); ops.push({t:'rings',r,per,a,b,c:vis[0].c,max:round?r.w/2:Infinity});return }
    m=/^repeating-linear-gradient\((-?[\d.]+)deg,(.*)\)$/.exec(img); if(m){ const S=cut(m[2]).map(stop),per=Math.max(...S.flatMap(s=>s.p)); ops.push({t:'rect',r,c:S[0].c}); const b=S[S.length-1]; ops.push({t:'stripe',r,deg:+m[1],per,a:Math.min(...b.p),b:per,c:b.c});return }
    throw new Error('PDF로 옮기지 못하는 바탕: '+img.slice(0,60)) }
  function box(el,cs){
    const r=rect(el.getBoundingClientRect()),rad=['TopLeft','TopRight','BottomRight','BottomLeft'].map(s=>{const v=cs['border'+s+'Radius'].split(' ')[0];return v.endsWith('%')?parseFloat(v)/100*r.w:parseFloat(v)||0}),fit=Math.min(1,...[[r.w,0,1],[r.w,3,2],[r.h,0,3],[r.h,1,2]].map(([s,a,b])=>rad[a]+rad[b]?s/(rad[a]+rad[b]):1)),round=rad.some(Boolean),bg=col(cs.backgroundColor);
    if(!r.w||!r.h)return r; if(fit<1)rad.forEach((v,i)=>rad[i]=v*fit); if(bg&&bg.a)ops.push({t:'rect',r,c:bg,rad:round?rad:null}); if(cs.backgroundImage!=='none')gradient(r,cs.backgroundImage,round);
    const sh=/^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset$/.exec(cs.boxShadow); if(sh)ops.push({t:'line4',r,w:+sh[2],c:col(sh[1])}); else if(cs.boxShadow!=='none')throw new Error('PDF로 옮기지 못하는 그림자: '+cs.boxShadow);
    const S=['Top','Right','Bottom','Left'].map(s=>({w:cs['border'+s+'Style']==='none'?0:parseFloat(cs['border'+s+'Width'])||0,c:col(cs['border'+s+'Color']),st:cs['border'+s+'Style']})),v=S.map(s=>s.w>0&&s.c&&s.c.a>0);
    if(v.every(Boolean)&&S.every(s=>s.w===S[0].w&&String(s.c.c)===String(S[0].c.c)))ops.push({t:'line4',r,w:S[0].w,c:S[0].c,rad:round?rad:null,dash:S[0].st==='dashed'});
    else { const {x,y,w,h}=r; if(v[0])ops.push({t:'rect',r:{x,y,w,h:S[0].w},c:S[0].c}); if(v[2])ops.push({t:'rect',r:{x,y:y+h-S[2].w,w,h:S[2].w},c:S[2].c}); if(v[1])ops.push({t:'rect',r:{x:x+w-S[1].w,y,w:S[1].w,h},c:S[1].c}); if(v[3])ops.push({t:'rect',r:{x,y,w:S[3].w,h},c:S[3].c}) }
    return r }
  function svg(el){ const tag=el.tagName.toLowerCase(); if(/^(defs|pattern|clippath|title|desc)$/.test(tag))return; const cs=getComputedStyle(el); if(cs.display==='none')return;
    if(tag==='svg'||tag==='g'||tag==='a'){for(const c of el.children)svg(c);return}
    const m=el.getScreenCTM(),mt=[m.a*k,m.b*k,m.c*k,m.d*k,X(m.e),Y(m.f)],A=a=>parseFloat(el.getAttribute(a))||0;
    if(tag==='text'){ svgText(el,mt); return }
    let d; if(tag==='path')d=el.getAttribute('d'); else if(tag==='use'){const q=doc.getElementById((el.getAttribute('href')||'').slice(1));if(!q||q.tagName.toLowerCase()!=='path')throw new Error('PDF로 옮기지 못하는 그림: use');d=q.getAttribute('d')} else if(tag==='circle')d=ellipse(A('cx'),A('cy'),A('r'),A('r')); else if(tag==='ellipse')d=ellipse(A('cx'),A('cy'),A('rx'),A('ry')); else if(tag==='line')d=`M${A('x1')} ${A('y1')}L${A('x2')} ${A('y2')}`;
    else if(tag==='rect'){const x=A('x'),y=A('y'),w=A('width'),h=A('height');d=`M${x} ${y}H${x+w}V${y+h}H${x}Z`} else if(tag==='polyline'||tag==='polygon')d='M'+el.getAttribute('points').trim().split(/[\s,]+/).reduce((o,v,i)=>o+(i?(i%2?' ':'L'):'')+v,'')+(tag==='polygon'?'Z':''); else throw new Error('PDF로 옮기지 못하는 그림: '+tag);
    const o=+cs.opacity,al=(c,q)=>c&&{c:c.c,a:c.a*(+q)*o},pat=/url\(["']?#([^"')]+)/.exec(cs.fill),op={t:'path',m:mt,d,fill:pat?null:al(col(cs.fill),cs.fillOpacity),stroke:cs.stroke==='none'?null:al(col(cs.stroke),cs.strokeOpacity),sw:parseFloat(cs.strokeWidth)||0,cap:{butt:0,round:1,square:2}[cs.strokeLinecap]||0,join:{miter:0,round:1,bevel:2}[cs.strokeLinejoin]||0,even:cs.fillRule==='evenodd'};
    if(pat){ const p=doc.getElementById(pat[1]),q=[...p.children],per=+p.getAttribute('width'),rot=/rotate\(([-\d.]+)/.exec(p.getAttribute('patternTransform')||''),b=el.getBBox(); op.hatch={bg:col(getComputedStyle(q[0]).fill),c:col(getComputedStyle(q[1]).fill),w:+q[1].getAttribute('width'),per,rot:rot?+rot[1]:0,b:[b.x,b.y,b.width,b.height]} }
    ops.push(op) }
  function svgText(el,mt){ const N=el.getNumberOfChars(),full=[]; (function w(e){for(const c of e.childNodes){if(c.nodeType===3){const cs=getComputedStyle(e);for(const ch of c.data)full.push([ch,cs])}else if(c.nodeType===1)w(c)}})(el);
    /* 화면에 나오지 않는 앞뒤 빈칸은 글자 수에 들어가지 않는다 */
    let L=full; if(L.length!==N){L=[];let sp=true;for(const q of full){const b=/\s/.test(q[0]);if(b&&sp)continue;sp=b;L.push(b?[' ',q[1]]:q)}while(L.length>N&&L[L.length-1][0]===' ')L.pop()} if(L.length!==N)throw new Error('그림 속 글자 수가 맞지 않습니다');
    L.forEach(([ch,cs],i)=>{ if(ch===' ')return; const p=el.getStartPositionOfChar(i),a=el.getRotationOfChar(i)*Math.PI/180,c=col(cs.fill); ops.push({t:'glyph',f:pick(cs.fontFamily,+cs.fontWeight||400),fs:parseFloat(cs.fontSize),c,cp:ch.codePointAt(0),m:mt,x:p.x,y:p.y,a}) }) }
  (function walk(el){
    if(el.namespaceURI==='http://www.w3.org/2000/svg'){svg(el);return}
    const cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden')return; const r=cs.display==='contents'?null:box(el,cs),al=+cs.opacity<1,clip=r&&cs.overflowX!=='visible'&&el!==root;
    if(el.tagName==='IMG'){if(r&&r.w&&r.h)ops.push({t:'img',r,src:el.getAttribute('src')||''});return}
    if(al)ops.push({t:'alpha',a:+cs.opacity}); if(clip)ops.push({t:'clip',r}); for(const c of el.childNodes){if(c.nodeType===3)text(c,cs);else if(c.nodeType===1)walk(c)} if(clip)ops.push({t:'end'}); if(al)ops.push({t:'end'})
  })(root);
  return ops }

/* ---------- 도형 길 ---------- */
const KA=.5522847498;
const ellipse=(x,y,a,b)=>`M${x+a} ${y}C${x+a} ${y+b*KA} ${x+a*KA} ${y+b} ${x} ${y+b}C${x-a*KA} ${y+b} ${x-a} ${y+b*KA} ${x-a} ${y}C${x-a} ${y-b*KA} ${x-a*KA} ${y-b} ${x} ${y-b}C${x+a*KA} ${y-b} ${x+a} ${y-b*KA} ${x+a} ${y}Z`;
function path(d){ const T=d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g)||[]; let i=0,c='',x=0,y=0,sx=0,sy=0,o='',px=0,py=0; const num=()=>+T[i++],P=(a,b)=>n(a)+' '+n(b)+' ';
  while(i<T.length){ if(/[a-zA-Z]/.test(T[i]))c=T[i++]; const r=c===c.toLowerCase(),C=c.toUpperCase(),bx=r?x:0,by=r?y:0;
    if(C==='M'){x=bx+num();y=by+num();sx=x;sy=y;o+=P(x,y)+'m ';c=r?'l':'L'}
    else if(C==='L'){x=bx+num();y=by+num();o+=P(x,y)+'l '} else if(C==='H'){x=bx+num();o+=P(x,y)+'l '} else if(C==='V'){y=by+num();o+=P(x,y)+'l '}
    else if(C==='C'||C==='S'){ let a=C==='C'?bx+num():2*x-px,b=C==='C'?by+num():2*y-py; const p=bx+num(),q=by+num(); x=bx+num();y=by+num();o+=P(a,b)+P(p,q)+P(x,y)+'c ';px=p;py=q; continue }
    else if(C==='Q'){const a=bx+num(),b=by+num(),X=bx+num(),Y=by+num();o+=P(x+(a-x)*2/3,y+(b-y)*2/3)+P(X+(a-X)*2/3,Y+(b-Y)*2/3)+P(X,Y)+'c ';x=X;y=Y}
    else if(C==='A'){ let rx=Math.abs(num()),ry=Math.abs(num());const ph=num()*Math.PI/180;
      /* 큰 호 표시와 방향 표시는 「001」처럼 붙어 적힐 수 있다 */
      const flag=()=>{const t=T[i];if(t.length>1&&/^[01]/.test(t)&&!/^[01]\./.test(t)){T[i]=t.slice(1);return +t[0]}i++;return +t}; const fa=flag(),fs=flag(),X=bx+num(),Y=by+num();
      const co=Math.cos(ph),si=Math.sin(ph),dx=(x-X)/2,dy=(y-Y)/2,x1=co*dx+si*dy,y1=-si*dx+co*dy,l=x1*x1/rx/rx+y1*y1/ry/ry; if(l>1){rx*=Math.sqrt(l);ry*=Math.sqrt(l)}
      const q=Math.max(0,(rx*rx*ry*ry-rx*rx*y1*y1-ry*ry*x1*x1)/(rx*rx*y1*y1+ry*ry*x1*x1)),s=(fa===fs?-1:1)*Math.sqrt(q),cx1=s*rx*y1/ry,cy1=-s*ry*x1/rx,cx=co*cx1-si*cy1+(x+X)/2,cy=si*cx1+co*cy1+(y+Y)/2;
      const t1=Math.atan2((y1-cy1)/ry,(x1-cx1)/rx); let dt=Math.atan2((-y1-cy1)/ry,(-x1-cx1)/rx)-t1; if(fs&&dt<0)dt+=2*Math.PI; if(!fs&&dt>0)dt-=2*Math.PI;
      const k=Math.max(1,Math.ceil(Math.abs(dt)/(Math.PI/2)-1e-9)),st=dt/k,h=4/3*Math.tan(st/4),pt=(u,v)=>[cx+co*rx*u-si*ry*v,cy+si*rx*u+co*ry*v];
      for(let j=0;j<k;j++){const a=t1+j*st,b=a+st,A=pt(Math.cos(a)-h*Math.sin(a),Math.sin(a)+h*Math.cos(a)),B=pt(Math.cos(b)+h*Math.sin(b),Math.sin(b)-h*Math.cos(b)),E=j===k-1?[X,Y]:pt(Math.cos(b),Math.sin(b));o+=P(...A)+P(...B)+P(...E)+'c '} x=X;y=Y }
    else if(C==='Z'){o+='h ';x=sx;y=sy} else throw new Error('그림 길을 읽지 못했습니다: '+c);
    px=x;py=y }
  return o }
const rrect=(r,rad)=>{const {x,y,w,h}=r,[a,b,c,d]=rad,q=(X,Y)=>n(X)+' '+n(Y)+' ',K=1-KA;
  return q(x+a,y)+'m '+q(x+w-b,y)+'l '+(b?q(x+w-b*K,y)+q(x+w,y+b*K)+q(x+w,y+b)+'c ':'')+q(x+w,y+h-c)+'l '+(c?q(x+w,y+h-c*K)+q(x+w-c*K,y+h)+q(x+w-c,y+h)+'c ':'')+q(x+d,y+h)+'l '+(d?q(x+d*K,y+h)+q(x,y+h-d*K)+q(x,y+h-d)+'c ':'')+q(x,y+a)+'l '+(a?q(x,y+a*K)+q(x+a*K,y)+q(x+a,y)+'c ':'')+'h '};
const bleed=r=>{let {x,y,w,h}=r;if(x<=.5&&x+w>=W-.5){x-=2;w+=4;if(y<=.5){y-=2;h+=2}if(y+h>=H-.5)h+=2}return {x,y,w,h}};
const re=r=>`${n(r.x)} ${n(r.y)} ${n(r.w)} ${n(r.h)} re `;

/* ---------- PDF 쓰기 ---------- */
/* els = 쪽 요소들, load(이름) = 글꼴 파일(Uint8Array, 압축을 푼 것), o = {title, progress} */
async function make(els,load,o){
  o=o||{}; const lists=[]; for(let i=0;i<els.length;i++){lists.push(collect(els[i])); if(o.progress){o.progress(i+1,els.length);await new Promise(r=>setTimeout(r))}}
  /* 1 필요한 글꼴 고르기: 자주 쓰는 글자는 기본 파일(b), 없으면 나머지 파일(x) */
  const need={},F={},miss=new Set(); for(const L of lists)for(const p of L){if(p.t==='text')for(const [cp] of p.g)(need[p.f]=need[p.f]||new Set()).add(cp);if(p.t==='glyph')(need[p.f]=need[p.f]||new Set()).add(p.cp)}
  const get=async nm=>F[nm]||(F[nm]={nm,font:font(await load(nm)),cid:new Map(),used:[],uni:[]}); await Promise.all(Object.keys(need).map(f=>get('p'+f+'b')));
  const where={}; for(const f of Object.keys(need)){ const w=where[f]=new Map(); for(const cp of need[f]){ let hit=null; for(const nm of ['p'+f+'b','p'+(f==='250'?'400':f)+'x','n400b','n400x']){const q=await get(nm),g=q.font.gid(cp);if(g){hit=[q,g];break}}
      if(!hit){miss.add(cp);continue} const [q,g]=hit; let c=q.cid.get(cp); if(!c){q.used.push(g);q.uni.push(cp);c=q.used.length;q.cid.set(cp,c)} w.set(cp,[q,c,q.font.adv(g)/q.font.upm]) } }
  const fonts=Object.values(F).filter(q=>q.used.length); fonts.forEach((q,i)=>q.id='F'+(i+1));
  /* 2 쪽마다 그리는 명령 */
  const IM=new Map(),image=src=>{ if(IM.has(src))return IM.get(src);const m=/^data:image\/jpeg;base64,(.+)$/.exec(src);if(!m)throw new Error('PDF로 옮기지 못하는 그림: '+src.slice(0,40));const b=atob(m[1]),d=new Uint8Array(b.length);for(let i=0;i<b.length;i++)d[i]=b.charCodeAt(i);
    let w=0,h=0;for(let i=2;i<d.length-9;){if(d[i]!==255){i++;continue}const k=d[i+1];if(k>=0xC0&&k<=0xCF&&k!==0xC4&&k!==0xC8&&k!==0xCC){h=d[i+5]<<8|d[i+6];w=d[i+7]<<8|d[i+8];break}i+=2+(d[i+2]<<8|d[i+3])}if(!w||!h)throw new Error('그림의 크기를 읽지 못했습니다');const o={id:'I'+(IM.size+1),d,w,h};IM.set(src,o);return o };
  const gs=new Map(),GS=a=>{a=Math.round(a*1000)/1000;if(!gs.has(a))gs.set(a,'G'+(gs.size+1));return gs.get(a)}, hex=c=>c.toString(16).padStart(4,'0').toUpperCase(), rgb=(c,s)=>c.c.map(n).join(' ')+(s?' RG ':' rg ');
  const paint=(c,s)=>(c.a<1?`/${GS(c.a)} gs `:'')+rgb(c,s), wrap=(c,b)=>c.a<1?'q '+b+' Q\n':b+'\n';
  function stripes(r,deg,per,a,b,c){ const t=deg*Math.PI/180,dx=Math.sin(t),dy=-Math.cos(t),cx=r.x+r.w/2,cy=r.y+r.h/2,L=Math.abs(r.w*Math.sin(t))+Math.abs(r.h*Math.cos(t)),q=Math.hypot(r.w,r.h); let s=`q ${re(r)}W n `+paint(c);
    const P=(u,v)=>n(cx+dx*(u-L/2)-dy*v)+' '+n(cy+dy*(u-L/2)+dx*v)+' '; for(let i=0;i*per<L;i++)s+=P(i*per+a,-q)+'m '+P(i*per+b,-q)+'l '+P(i*per+b,q)+'l '+P(i*per+a,q)+'l h '; return s+'f Q\n' }
  const content=L=>{ let s=`${n(PW/W)} 0 0 ${n(-PH/H)} 0 ${n(PH)} cm\n`.replace(/^[^ ]+/,(PW/W).toFixed(6)).replace(/ -[\d.]+ 0 /,` -${(PH/H).toFixed(6)} 0 `);
    for(const p of L){
      if(p.t==='rect')s+=wrap(p.c,paint(p.c)+(p.rad?rrect(p.r,p.rad):re(bleed(p.r)))+'f');
      else if(p.t==='line4'){const h=p.w/2,r={x:p.r.x+h,y:p.r.y+h,w:p.r.w-p.w,h:p.r.h-p.w};s+=wrap(p.c,paint(p.c,1)+n(p.w)+' w '+(p.dash?'[3 3] 0 d ':'')+(p.rad?rrect(r,p.rad.map(v=>Math.max(0,v-h))):re(r))+'S'+(p.dash?' [] 0 d':''))}
      else if(p.t==='rings'){const cx=p.r.x+p.r.w/2,cy=p.r.y+p.r.h/2,M=Math.hypot(p.r.w,p.r.h)/2;s+=`q ${re(p.r)}W n `+paint(p.c,1)+n(p.b-p.a)+' w ';for(let q=(p.a+p.b)/2;q<Math.min(M,p.max);q+=p.per)s+=path(ellipse(cx,cy,q,q))+'S ';s+='Q\n'}
      else if(p.t==='img'){const im=image(p.src);s+=`q ${n(p.r.w)} 0 0 ${n(-p.r.h)} ${n(p.r.x)} ${n(p.r.y+p.r.h)} cm /${im.id} Do Q\n`}
      else if(p.t==='stripe')s+=stripes(p.r,p.deg,p.per,p.a,p.b,p.c);
      else if(p.t==='alpha')s+=`q /${GS(p.a)} gs\n`; else if(p.t==='clip')s+=`q ${re(p.r)}W n\n`; else if(p.t==='end')s+='Q\n';
      else if(p.t==='path'){ const d=path(p.d); s+='q '+p.m.map((v,i)=>i<4?v.toFixed(5):n(v)).join(' ')+' cm ';
        if(p.hatch){const h=p.hatch,b=h.b,t=h.rot*Math.PI/180,co=Math.cos(t),si=Math.sin(t),R=Math.hypot(Math.abs(b[0])+b[2],Math.abs(b[1])+b[3]);s+='q '+d+'W n '+rgb(h.bg)+`${n(b[0])} ${n(b[1])} ${n(b[2])} ${n(b[3])} re f ${rgb(h.c)}${co.toFixed(5)} ${si.toFixed(5)} ${(-si).toFixed(5)} ${co.toFixed(5)} 0 0 cm `;
          /* 줄무늬는 돌린 좌표에서 이 도형을 덮는 칸만 그린다 */
          const xs=[[b[0],b[1]],[b[0]+b[2],b[1]],[b[0],b[1]+b[3]],[b[0]+b[2],b[1]+b[3]]].map(([x,y])=>co*x+si*y);for(let i=Math.floor(Math.min(...xs)/h.per);i*h.per<Math.max(...xs);i++)s+=`${n(i*h.per)} ${n(-R)} ${n(h.w)} ${n(2*R)} re `;s+='f Q '}
        const f=p.fill&&p.fill.a>0,st=p.stroke&&p.stroke.a>0&&p.sw>0; if(f&&p.fill.a<1||st&&p.stroke.a<1)s+=`/${GS(Math.min(f?p.fill.a:1,st?p.stroke.a:1))} gs `; if(f)s+=rgb(p.fill); if(st)s+=rgb(p.stroke,1)+n(p.sw)+` w ${p.cap} J ${p.join} j `; if(f||st)s+=d+(f&&st?(p.even?'B*':'B'):f?(p.even?'f*':'f'):'S'); s+=' Q\n' }
      else if(p.t==='glyph'){ const w=where[p.f].get(p.cp); if(!w)continue; const co=Math.cos(p.a),si=Math.sin(p.a); s+='q '+p.m.map((v,i)=>i<4?v.toFixed(5):n(v)).join(' ')+` cm BT ${paint(p.c)}/${w[0].id} ${n(p.fs)} Tf ${co.toFixed(5)} ${si.toFixed(5)} ${si.toFixed(5)} ${(-co).toFixed(5)} ${n(p.x)} ${n(p.y)} Tm <${hex(w[1])}> Tj ET Q\n` }
      else if(p.t==='text'){ const [as,de]=AD,A=Math.round(as*p.fs/1000),D=Math.round(de*p.fs/1000),base=p.y+(Math.abs(p.h-A-D)<.6?A:p.h*as/(as+de)); let cur=null,b='BT '+paint(p.c)+n(p.ls)+' Tc ',pen=0,open=false,str='';
        const flush=()=>{if(str){b+=str+'>';str=''}if(open){b+='] TJ ';open=false}};
        for(const [cp,x] of p.g){ const w=where[p.f].get(cp); if(!w)continue; if(w[0]!==cur){flush();cur=w[0];b+=`/${cur.id} ${n(p.fs)} Tf 1 0 0 -1 ${n(x)} ${n(base)} Tm [`;open=true;pen=x}
          const e=x-pen; if(Math.abs(e)>.03){if(str){b+=str+'>';str=''}b+=n(-e*1000/p.fs)+' ';pen=x} str=str||'<'; str+=hex(w[1]); pen+=w[2]*p.fs+p.ls }
        flush(); s+=wrap(p.c,b+'ET'); if(p.strike){const x0=p.g[0][1],y=base-p.fs*.32;s+=paint(p.strike)+re({x:x0,y,w:p.end-x0,h:Math.max(1,p.fs/14)})+'f\n'} } }
    return s };
  /* 3 파일 묶기 */
  const objs=[],add=b=>{objs.push(b);return objs.length},u8=s=>typeof s==='string'?enc.encode(s):s, stream=async(dict,data)=>{const z=await deflate(u8(data));return [`<< ${dict} /Filter /FlateDecode /Length ${z.length} >>\nstream\n`,z,'\nendstream']};
  const u16=s=>'<FEFF'+[...Array(s.length).keys()].map(i=>s.charCodeAt(i).toString(16).padStart(4,'0')).join('').toUpperCase()+'>';
  const cat=add(''),pgs=add(''),fid={}; let bytes=0;
  for(const q of fonts){ const f=q.font,ttf=f.cut(q.used),S=v=>Math.round(v*1000/f.upm),tag=[...Array(6).keys()].map(i=>String.fromCharCode(65+(q.used.length*(i+3)+q.nm.charCodeAt(i%q.nm.length)*7+i*11)%26)).join(''),nm=tag+'+'+(q.nm[0]==='p'?'UnisSans-':'NotoSansKR-')+{2:'Light',4:'Regular',5:'Medium',7:'Bold'}[q.nm[1]];
    const file=add(await stream(`/Length1 ${ttf.length}`,ttf)),desc=add(`<< /Type /FontDescriptor /FontName /${nm} /Flags 4 /FontBBox [${f.box.map(S).join(' ')}] /ItalicAngle 0 /Ascent ${S(f.asc)} /Descent ${S(f.desc)} /CapHeight 733 /StemV ${/7/.test(q.nm)?140:80} /FontFile2 ${file} 0 R >>`);
    const w=q.used.map(g=>S(f.adv(g))),cid=add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nm} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /DW 1000 /W [1 [${w.join(' ')}]] >>`);
    const uh=cp=>cp>65535?hex(0xD800+((cp-65536)>>10))+hex(0xDC00+((cp-65536)&1023)):hex(cp); let cm='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
    for(let i=0;i<q.uni.length;i+=100){const L=q.uni.slice(i,i+100);cm+=L.length+' beginbfchar\n'+L.map((cp,j)=>`<${hex(i+j+1)}> <${uh(cp)}>`).join('\n')+'\nendbfchar\n'} cm+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
    const tu=add(await stream('',cm)); fid[q.id]=add(`<< /Type /Font /Subtype /Type0 /BaseFont /${nm} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${tu} 0 R >>`) }
  const bodies=lists.map(content),kids=[],res=add('');
  /* 그림(JPEG)은 받은 그대로 넣는다 */
  const xo=[];for(const im of IM.values())xo.push(`/${im.id} ${add([`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.d.length} >>\nstream\n`,im.d,'\nendstream'])} 0 R`);
  objs[res-1]=`<< /ProcSet [/PDF /Text /ImageC] /XObject << ${xo.join(' ')} >> /Font << ${Object.entries(fid).map(([a,b])=>`/${a} ${b} 0 R`).join(' ')} >> /ExtGState << ${[...gs].map(([a,g])=>`/${g} << /ca ${a} /CA ${a} >>`).join(' ')} >> >>`;
  for(const b of bodies){const c=add(await stream('',b));kids.push(add(`<< /Type /Page /Parent ${pgs} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources ${res} 0 R /Contents ${c} 0 R >>`))}
  objs[pgs-1]=`<< /Type /Pages /Count ${kids.length} /Kids [${kids.map(k=>k+' 0 R').join(' ')}] >>`; objs[cat-1]=`<< /Type /Catalog /Pages ${pgs} 0 R /Lang (ko-KR) /ViewerPreferences << /DisplayDocTitle true >> >>`;
  const D=new Date(),z=v=>String(v).padStart(2,'0'),info=add(`<< /Title ${u16(o.title||'유니스 케어맵')} /Producer ${u16('유니스 케어맵')} /CreationDate (D:${D.getFullYear()}${z(D.getMonth()+1)}${z(D.getDate())}${z(D.getHours())}${z(D.getMinutes())}${z(D.getSeconds())}) >>`);
  const out=[],off=[],put=b=>{b=u8(b);out.push(b);bytes+=b.length}; put('%PDF-1.7\n'); put(new Uint8Array([37,0xE2,0xE3,0xCF,0xD3,10]));
  objs.forEach((b,i)=>{off.push(bytes);put(`${i+1} 0 obj\n`);(Array.isArray(b)?b:[b]).forEach(put);put('\nendobj\n')}); const at=bytes;
  put(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${at}\n%%EOF\n`);
  const all=new Uint8Array(bytes);let q=0;for(const b of out){all.set(b,q);q+=b.length} return {data:all,miss:[...miss].map(c=>String.fromCodePoint(c)),fonts:fonts.map(q=>[q.nm,q.used.length])} }
return {make,gunzip,ok,collect,font} })();
if(typeof module!=='undefined')module.exports=PdfOut;
