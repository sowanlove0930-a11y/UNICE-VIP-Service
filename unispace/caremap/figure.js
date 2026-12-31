/* 색이 차오르는 사람. 점이나 선 없이 매끈한 몸에, 준비된 만큼 발끝에서부터 색이 그라데이션으로 차오른다.
   draw({a 찬 높이 0~100, k 색의 깊이 0 지금 ~ 1 제안 뒤, foc [아래, 위, 세기] 그 높이만 물들이기, rot 도는 각도, wave 물결, t 시각})
   입체 그림을 쓸 수 없는 기기에서는 같은 몸을 한 번 그려 두고 색만 차오르게 한다. */
const Figure=(()=>{
'use strict';
const VS=`attribute vec3 p,n;uniform mat4 m;uniform mat3 r;varying vec3 N,P,E;void main(){N=r*n;P=p/30000.;E=r*P;gl_Position=m*vec4(p,1.);}`;
const FS=`precision highp float;varying vec3 N,P,E;uniform float a,wv,ph;uniform vec3 c0,c1,c2,c3,ec2,eye,fo;
vec3 ramp(float t){return t<.38?mix(c0,c1,t/.38):t<.74?mix(c1,c2,(t-.38)/.36):mix(c2,c3,clamp((t-.74)/.26,0.,1.));}
void main(){float h=(P.y+1.)*50.,top=a+wv*(sin(P.x*13.+ph)+.5*sin(P.z*17.-ph*1.3)),f=1.-smoothstep(top-6.,top+2.1,h);if(a>99.5)f=1.;if(a<.5)f=0.;
 float b=fo.z*smoothstep(fo.x-4.5,fo.x+1.5,h)*(1.-smoothstep(fo.y-1.5,fo.y+4.5,h));f=max(f,b);
 vec3 n=normalize(N),v=normalize(eye-E);float d=clamp(dot(n,normalize(vec3(-.55,.6,.6)))*.5+.5,0.,1.),c=clamp(dot(n,v),0.,1.);
 vec3 C=ramp(mix(clamp(h/100.,0.,1.),clamp(.22+.34*(h-fo.x)/max(fo.y-fo.x,1.),.16,.6),step(.02,fo.z)*step(a,.5))),W=vec3(1.);
 C*=1.-.09*(1.-smoothstep(.10,.82,d));C=mix(C,ec2,.40*pow(1.-c,1.8)*(1.-.5*d));C+=.10*pow(d,6.);
 W*=1.-.05*(1.-smoothstep(.10,.82,d));W=mix(W,vec3(.867,.749,.690),.5*pow(1.-c,1.6)*(1.-.5*d));
 float g=.3*exp(-pow((h-top)/6.6,2.))*step(.5,a)*step(a,99.5),A=mix(.62+.38*pow(1.-c,1.4),1.,f);
 gl_FragColor=vec4(mix(mix(W,C,f),vec3(1.),g)*A,A);}`;
/* 아래에서 위로 네 색과 가장자리 색: 지금, 제안 뒤 */
const NOW=['#F29BB0','#FFB09A','#FFCBA0','#FFE6BE','#EE7F7A'],NEW=['#EE6F8F','#FF8F7A','#FFB47C','#FFDF9F','#E0566A'],hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),N0=NOW.map(hx),N1=NEW.map(hx);
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const BOT=.045,TOP=.975,DD=9,K=1/30000,y=v=>1-(BOT+(TOP-BOT)*v/100);let G=null;
function geo(){ if(G)return G;const s=atob(window.FIG),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const [nv,ni]=new Uint32Array(u.buffer,0,2),pad=n=>(n+3)&~3;let o=8;const p=new Int16Array(u.buffer,o,nv*3);o+=pad(nv*6);const n=new Int8Array(u.buffer,o,nv*3);o+=pad(nv*3);return G={p,n,ni,nv,idx:new Uint16Array(u.buffer,o,ni)} }
/* 몸 전체가 화면 높이의 4.5% ~ 97.5% 에 오도록 */
const SPAN=2/(TOP-BOT),MID=-1-BOT*SPAN+SPAN/2,FV=DD*2/SPAN;
const rotm=rot=>{const c=Math.cos(rot),s=Math.sin(rot),ct=Math.cos(.05),st=Math.sin(.05);return [c,s*st,-s*ct,0,ct,st,s,-c*st,c*ct]};
function solid(cv){ let gl=null,g,L,on=false;
 const init=()=>{gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return false;g=geo();const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o},Q=gl.createProgram();gl.attachShader(Q,sh(gl.VERTEX_SHADER,VS));gl.attachShader(Q,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(Q);if(!gl.getProgramParameter(Q,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(Q));gl.useProgram(Q);
  const A=gl.ARRAY_BUFFER,buf=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW)},at=(k,d,t,w)=>{buf(A,d);const l=gl.getAttribLocation(Q,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,t,w,0,0)};at('p',g.p,gl.SHORT,false);at('n',g.n,gl.BYTE,true);buf(gl.ELEMENT_ARRAY_BUFFER,g.idx);
  const U={};L=k=>U[k]||(U[k]=gl.getUniformLocation(Q,k));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);return on=true};
 if(!init())return null;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();on=false});cv.addEventListener('webglcontextrestored',init);
 return {draw({a=0,k=0,foc=null,rot=-.3,wave=0,t=0}){ if(!on)return;const W=cv.width,HH=cv.height;gl.viewport(0,0,W,HH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const R=rotm(rot),M=new Float32Array([R[0]*K,R[1]*K,R[2]*K,0,R[3]*K,R[4]*K,R[5]*K,0,R[6]*K,R[7]*K,R[8]*K,0,0,-MID,-DD,1]),Pm=new Float32Array([FV*HH/W,0,0,0,0,FV,0,0,0,0,-17/15,-1,0,0,-32/15,0]);
  gl.uniformMatrix4fv(L('m'),false,mul(Pm,M));gl.uniformMatrix3fv(L('r'),false,new Float32Array(R));gl.uniform3f(L('eye'),0,MID,DD);gl.uniform1f(L('a'),a);gl.uniform1f(L('wv'),wave);gl.uniform1f(L('ph'),t);gl.uniform3f(L('fo'),...(foc||[0,0,0]));
  ['c0','c1','c2','c3','ec2'].forEach((n,i)=>gl.uniform3fv(L(n),N0[i].map((v,j)=>v+(N1[i][j]-v)*k)));gl.drawElements(gl.TRIANGLES,g.ni,gl.UNSIGNED_SHORT,0)}} }
/* 평면 그림: 흰 몸과 물든 몸을 한 번씩 그려 두고, 찬 높이까지만 물든 몸을 겹친다 */
function flat(cv){ const x=cv.getContext('2d');if(!x)return null;let W=0,HH=0,P=null;
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ramp=(C,t)=>t<.38?mix(C[0],C[1],t/.38):t<.74?mix(C[1],C[2],(t-.38)/.36):mix(C[2],C[3],Math.min(1,(t-.74)/.26)),css=c=>`rgb(${c.map(v=>Math.round(255*Math.max(0,Math.min(1,v)))).join(' ')})`,ss=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 function bake(){ W=cv.width;HH=cv.height;const g=geo(),R=rotm(-.28),n=g.nv,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),S=new Float32Array(n),C=new Float32Array(n);
  for(let i=0;i<n;i++){const a=g.p[i*3]*K,b=g.p[i*3+1]*K,c=g.p[i*3+2]*K,ex=R[0]*a+R[3]*b+R[6]*c,ey=R[1]*a+R[4]*b+R[7]*c,ez=R[2]*a+R[5]*b+R[8]*c,w=DD-ez,p=g.n[i*3]/127,q=g.n[i*3+1]/127,r=g.n[i*3+2]/127,nx=R[0]*p+R[3]*q+R[6]*r,ny=R[1]*p+R[4]*q+R[7]*r,nz=R[2]*p+R[5]*q+R[8]*r;X[i]=W/2+FV*ex/w*HH/2;Y[i]=HH/2-FV*(ey-MID)/w*HH/2;Z[i]=ez;S[i]=Math.max(0,Math.min(1,(-.55*nx+.6*ny+.6*nz)/1.0112*.5+.5));C[i]=Math.max(0,nz)}
  const T=[];for(let i=0;i<g.ni;i+=3){const a=g.idx[i],b=g.idx[i+1],c=g.idx[i+2];if((X[b]-X[a])*(Y[c]-Y[a])-(Y[b]-Y[a])*(X[c]-X[a])<0)T.push([Z[a]+Z[b]+Z[c],a,b,c])}T.sort((p,q)=>p[0]-q[0]);
  const lay=C0=>{const o=document.createElement('canvas');o.width=W;o.height=HH;const u=o.getContext('2d');u.lineWidth=1;u.lineJoin='round';for(const [,a,b,c] of T){const d=(S[a]+S[b]+S[c])/3,e=(C[a]+C[b]+C[c])/3,h=((g.p[a*3+1]+g.p[b*3+1]+g.p[c*3+1])/3*K+1)/2;let q;if(C0){q=ramp(C0,h).map(v=>v*(1-.09*(1-ss(.1,.82,d))));q=mix(q,C0[4],.4*Math.pow(1-e,1.8)*(1-.5*d)).map(v=>v+.1*Math.pow(d,6))}else q=mix([1,1,1].map(v=>v*(1-.05*(1-ss(.1,.82,d)))),[.867,.749,.69],.5*Math.pow(1-e,1.6)*(1-.5*d));u.fillStyle=u.strokeStyle=css(q);u.beginPath();u.moveTo(X[a],Y[a]);u.lineTo(X[b],Y[b]);u.lineTo(X[c],Y[c]);u.closePath();u.fill();u.stroke()}return o};
  const o=document.createElement('canvas');o.width=W;o.height=HH;P={w:lay(null),a:lay(N0),b:lay(N1),t:o} }
 return {flat:true,draw({a=0,k=0,foc=null}){ if(cv.width<2)return;if(!P||W!==cv.width||HH!==cv.height)bake();x.clearRect(0,0,W,HH);x.globalAlpha=.9;x.drawImage(P.w,0,0);x.globalAlpha=1;
  const u=P.t.getContext('2d'),put=(hi,lo,al,kk)=>{u.globalCompositeOperation='source-over';u.clearRect(0,0,W,HH);u.globalAlpha=1;u.drawImage(P.a,0,0);u.globalAlpha=kk;u.drawImage(P.b,0,0);u.globalAlpha=1;u.globalCompositeOperation='destination-in';const m=u.createLinearGradient(0,0,0,HH),f=v=>Math.max(0,Math.min(1,v));m.addColorStop(0,`rgba(0,0,0,${hi>99.5?1:0})`);if(hi<=99.5){m.addColorStop(f(y(hi+2)),'rgba(0,0,0,0)');m.addColorStop(f(y(hi-6)),'#000')}if(lo>0){m.addColorStop(f(y(lo+2)),'#000');m.addColorStop(f(y(lo-5)),'rgba(0,0,0,0)')}m.addColorStop(1,lo>0?'rgba(0,0,0,0)':'#000');u.fillStyle=m;u.fillRect(0,0,W,HH);x.globalAlpha=al;x.drawImage(P.t,0,0);x.globalAlpha=1};
  if(a>=.5)put(a,0,1,k);if(foc&&foc[2]>.02)put(foc[1]>=99?100:foc[1],foc[0],foc[2],1)}} }
const make=cv=>{try{return solid(cv)||flat(cv)}catch(e){console.warn(e);return null}};
/* 종이에 넣을 그림: 바탕, 해, 그림자, 색이 찬 몸을 한 장(JPEG)으로 굽는다. 종이와 PDF에는 색 번짐을 그림으로만 넣을 수 있다.
   o = {w,h 크기, a 찬 높이, k 색의 깊이, bg 바탕색, sun:[가운데 가로, 세로, 반지름], fig:[가운데 가로, 위, 높이], q 배율} */
const kept=new Map();let one=null;
function still(o){ const key=JSON.stringify(o);if(kept.has(key))return kept.get(key);if(typeof document==='undefined')return '';let r='';
 try{ if(!one){const c=document.createElement('canvas');one={c,f:make(c)}}const {c,f}=one;if(!f)return '';const q=o.q||3,[fx,fy,fh]=o.fig,H=f.flat?1500:Math.round(fh*q),W=Math.round(H*.6);if(c.height!==H||c.width!==W){c.width=W;c.height=H}f.draw({a:o.a,k:o.k||0});
  const p=document.createElement('canvas');p.width=Math.round(o.w*q);p.height=Math.round(o.h*q);const x=p.getContext('2d');x.scale(q,q);x.fillStyle=o.bg||'#FFFFFF';x.fillRect(0,0,o.w,o.h);
  if(o.sun){const [sx,sy,sr]=o.sun,g=x.createRadialGradient(sx-.32*sr,sy-.52*sr,0,sx-.32*sr,sy-.52*sr,2.013*sr);(o.k>.5?[[0,'#FFF1E8'],[.48,'#FFE0CF'],[1,'#FFC9AE']]:[[0,'#FFF8F2'],[.5,'#FFEFE4'],[1,'#FFE2D2']]).forEach(z=>g.addColorStop(...z));x.fillStyle=g;x.beginPath();x.arc(sx,sy,sr,0,7);x.fill()}
  const ex=fh*.2,ey=fh*.02,yb=fy+fh*.957;x.save();x.translate(fx,yb);x.scale(1,ey/ex);const s=x.createRadialGradient(0,0,0,0,0,ex);s.addColorStop(0,'rgba(90,45,35,.2)');s.addColorStop(1,'rgba(90,45,35,0)');x.fillStyle=s;x.beginPath();x.arc(0,0,ex,0,7);x.fill();x.restore();
  x.imageSmoothingQuality='high';x.drawImage(c,fx-fh*.3,fy,fh*.6,fh);r=p.toDataURL('image/jpeg',.92) }catch(e){console.warn(e)}
 if(r){if(kept.size>40)kept.delete(kept.keys().next().value);kept.set(key,r)}return r }
return {make,y,flat,still}})();
