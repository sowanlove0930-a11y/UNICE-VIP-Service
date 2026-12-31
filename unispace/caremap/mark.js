/* 종이의 유니스 무늬와, 쪽마다 맨 위에 적는 담당 · 고유번호 · 발행 번호. 어느 쪽을 따로 떼거나 복사해도 누가 언제 낸 것인지 남는다 (대표 2026-12-31) */
const Mark=(()=>{
'use strict';
/* 「UNICE」 글자 모양 (Pretendard Bold 21px, 글자 사이 1.5px, 너비 68.8px). tools/mkmark.js 가 글꼴 파일에서 뽑은 길이라 PDF에 글꼴을 더 넣지 않는다 */
const WORD='M13.54 -14.85L13.54 -5.2Q13.54 -3.6 12.77 -2.38Q12.01 -1.16 10.61 -0.48Q9.22 0.21 7.39 0.21Q5.56 0.21 4.17 -0.48Q2.79 -1.16 2.03 -2.38Q1.26 -3.6 1.26 -5.2L1.26 -14.85L4.34 -14.85L4.34 -5.46Q4.34 -4.61 4.72 -3.94Q5.1 -3.27 5.79 -2.89Q6.49 -2.5 7.39 -2.5Q8.31 -2.5 9 -2.89Q9.7 -3.27 10.07 -3.94Q10.45 -4.61 10.45 -5.46L10.45 -14.85ZM29.91 0L27.25 0L20.73 -9.43L20.61 -9.43L20.61 0L17.54 0L17.54 -14.85L20.24 -14.85L26.71 -5.42L26.85 -5.42L26.85 -14.85L29.91 -14.85ZM37.01 0L33.94 0L33.94 -14.85L37.01 -14.85ZM47.71 -12.33Q46.55 -12.33 45.68 -11.75Q44.82 -11.17 44.34 -10.06Q43.85 -8.96 43.85 -7.42Q43.85 -5.84 44.34 -4.75Q44.82 -3.66 45.68 -3.09Q46.55 -2.52 47.68 -2.52Q48.53 -2.52 49.21 -2.83Q49.89 -3.14 50.35 -3.71Q50.8 -4.28 50.94 -5.07L54.07 -5.03Q53.89 -3.64 53.07 -2.44Q52.24 -1.24 50.85 -0.52Q49.45 0.21 47.64 0.21Q45.65 0.21 44.08 -0.7Q42.51 -1.61 41.62 -3.34Q40.74 -5.07 40.74 -7.42Q40.74 -9.8 41.63 -11.53Q42.53 -13.25 44.1 -14.15Q45.66 -15.05 47.64 -15.05Q49.35 -15.05 50.73 -14.42Q52.12 -13.78 52.99 -12.57Q53.85 -11.35 54.07 -9.67L50.94 -9.67Q50.83 -10.49 50.39 -11.09Q49.96 -11.69 49.26 -12.01Q48.56 -12.33 47.71 -12.33ZM57.72 -14.85L67.69 -14.85L67.69 -12.3L60.8 -12.3L60.8 -8.7L67.16 -8.7L67.16 -6.16L60.8 -6.16L60.8 -2.54L67.71 -2.54L67.71 0L57.72 0Z',WIDE=68.8,TALL=15,W=794,H=1123;
/* 연한 글자를 비스듬히 엇갈려 쪽 전체에 깐다. 숫자를 가리지 않을 만큼 옅고, 흑백으로 뽑아도 남는다 */
const COL='#7A3A22',DARK=.055,DEG=-28,DX=212,DY=96;
const spots=()=>{const L=[],t=DEG*Math.PI/180,co=Math.cos(t),si=Math.sin(t);for(let r=-2;r*DY<H+80;r++)for(let c=-2;c*DX<W+DX;c++){const x=c*DX+(((r%2)+2)%2?DX/2:0),y=r*DY,P=[[0,0],[WIDE,0],[0,-TALL],[WIDE,-TALL]].map(([a,b])=>[x+a*co-b*si,y+a*si+b*co]);if(P.some(p=>p[0]>0&&p[0]<W&&p[1]>0&&p[1]<H))L.push([x,y])}return L};
const layer=`<div aria-hidden="true" style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; overflow: hidden; pointer-events: none; z-index: 5"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><path id="uniceword" d="${WORD}"></path></defs><g fill="${COL}" fill-opacity="${DARK}">${spots().map(([x,y])=>`<use href="#uniceword" transform="translate(${x} ${y}) rotate(${DEG})"></use>`).join('')}</g></svg></div>`;
/* 쪽의 맨 끝에 넣어 색칠한 칸 위에도 보이게 한다 */
const put=html=>{const i=html.lastIndexOf('</section>');return i<0?html:html.slice(0,i)+layer+html.slice(i)};
/* 보험설계사 고유번호: 숫자 14자리. 다른 모양이면 적지 않는다 */
const LONG=14,reg=v=>{const d=String(v||'').replace(/\D/g,'');return d.length===LONG?d:''};
const wide=t=>[...String(t)].reduce((n,c)=>n+(c>='가'&&c<='힣'?.866:' ,./·'.includes(c)?.28:c>='A'&&c<='Z'?.7:.615),0);
/* 맨 위 오른쪽 글. o = {who 이름과 직급, reg 고유번호, no 발행 번호}, left = 왼쪽 글, tail = 쪽 번호. 한 줄에 들어가지 않으면 글자를 줄이고, 그래도 안 되면 표지에도 있는 발행 번호를 뺀다 -> [글, 크기] */
function by(o,left,tail){ const room=714-24-14-wide(left)*12.5-wide(tail)*12.5,A=[o.who||'',reg(o.reg)&&'고유번호 '+reg(o.reg),o.no&&'No. '+String(o.no).replace(/^No\.\s*/,'')].filter(Boolean);
  for(const L of [A,A.filter(t=>!/^No\./.test(t))])for(const fs of [12.5,12,11.5,11])if(wide(L.join(' · '))*fs<=room)return [L.join(' · '),fs];
  return [reg(o.reg)?'고유번호 '+reg(o.reg):'',11] }
return {put,layer,reg,by,wide,LONG,spots} })();
if(typeof module!=='undefined')module.exports=Mark;
