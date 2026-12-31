/* 유니스 케어맵 · 서류 읽기
   KB손보 보장분석지(기준담보 37개 양식) PDF를 이 기기 안에서 코드로만 읽는다. 밖으로 보내는 것은 없다.
   읽은 뒤에는 서류에 적힌 합계와 다시 더한 값을 한 칸씩 맞춰 보고(check), 하나라도 다르면 결과를 만들지 않는다. */
const Reader=(()=>{
'use strict';
const ITEMS=['상해사망','질병사망','상해80%미만후유장해','질병80%미만후유장해','장기요양간병비','경증치매진단','간병인/간호간병상해일당','간병인/간호간병질병일당',
 '일반암','유사암','고액암','고액(표적)항암치료비','뇌혈관질환','뇌졸중','뇌출혈','허혈성심장질환','급성심근경색증','상해입원의료비','상해통원의료비','질병입원의료비',
 '질병통원의료비','3대비급여실손','상해수술비','질병수술비','암수술비','뇌혈관질환수술비','허혈성심장질환수술비','상해입원일당','질병입원일당','벌금(대인/스쿨존/대물)',
 '교통사고처리지원금','변호사선임비용','자동차사고부상','골절진단비','보철치료비','가족/일상/자녀배상','화재벌금'];
const TOK='(?:\\d+억(?: ?[\\d,]+만)?(?: ?\\d천)?|[\\d,]+만(?: ?\\d천)?|\\d천|-|0)', FULL=new RegExp('^'+TOK+'$'), quote=s=>s.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&');
const LINE=ITEMS.map(it=>[it,new RegExp('^[^\\d]*?'+quote(it)+'\\s+((?:'+TOK+'\\s*)+)$'),new RegExp('^\\s*\\S{1,6}\\s+'+quote(it))]);
/* 만원 단위로 바꾼다 (「1억 2,000만」 -> 12000, 「5천」 -> 0.5) */
function amt(s){ s=s.replace(/[, ]/g,''); if(s===''||s==='0'||s==='-')return 0; const m=/^(?:(\d+)억)?(?:(\d+)만)?(?:(\d+)천)?$/.exec(s); return m?(+m[1]||0)*1e4+(+m[2]||0)+(+m[3]||0)/10:null }

/* 글자 조각 -> 낱말 (조각 사이가 1.5pt 넘게 벌어지거나 빈칸 글자가 있으면 다른 낱말) */
function words(tc,H){ const it=tc.items.filter(i=>i.str).map(i=>({s:i.str,x:i.transform[4],y:H-i.transform[5],e:i.transform[4]+i.width})).sort((a,b)=>a.y-b.y||a.x-b.x), lines=[];
  for(const i of it){ const l=lines[lines.length-1]; if(l&&i.y-l.y<2.2)l.a.push(i); else lines.push({y:i.y,a:[i]}) }
  const out=[]; for(const l of lines){ l.a.sort((a,b)=>a.x-b.x); let w=null,brk=true,end=-99;
    for(const i of l.a){ if(!i.s.trim()){brk=true;continue}
      if(i.x-end>1.5)brk=true; const L=[...i.s].reduce((n,c)=>n+(c>'\u2e7f'?1:.5),0)||1; let at=0;
      i.s.split(/(\s+)/).forEach(t=>{ if(!t)return; const n=[...t].reduce((n,c)=>n+(c>'\u2e7f'?1:.5),0); if(/^\s+$/.test(t)){brk=true;at+=n;return}
        const x=i.x+(i.e-i.x)*at/L; if(brk||!w){w={s:t,x,y:l.y,e:0};out.push(w);brk=false}else w.s+=t; at+=n; w.e=i.x+(i.e-i.x)*at/L }); end=i.e } }
  return out }
/* 낱말 -> 줄 글 (표 한 줄 = 글 한 줄). 칸 사이가 넓으면 빈칸을 여러 개 두어, 옆 칸의 「1억」과 「100만」이 한 금액으로 붙지 않게 한다 */
function rows(ws){ const o=[]; for(const w of ws){const r=o[o.length-1]; if(r&&Math.abs(w.y-r.y)<3)r.a.push(w); else o.push({y:w.y,a:[w]})} o.forEach(r=>{r.a.sort((a,b)=>a.x-b.x);r.t=r.a.map((w,i)=>(i?(w.x-r.a[i-1].e>7?'   ':' '):'')+w.s).join('')}); return o }
const text=a=>{ const s=[...a].sort((p,q)=>p.y-q.y), L=[]; for(const w of s){const l=L[L.length-1]; if(l&&w.y-l.y<2.5)l.a.push(w); else L.push({y:w.y,a:[w]})} return L.map(l=>l.a.sort((p,q)=>p.x-q.x).map(w=>w.s).join(' ')).join(' ') };

async function read(pdfjs,data,opt){ opt=opt||{};
  const task=pdfjs.getDocument(Object.assign({data,isEvalSupported:false,verbosity:0},opt.pdf||{})); if(opt.password)task.onPassword=(set,why)=>opt.password(why).then(v=>v==null?task.destroy():set(v));
  const doc=await task.promise, n=doc.numPages, totals={},matrix={},contracts=[],list=[],bad=[],meta={},dates=new Set(),names=new Set(); let cur=null,kinds={tot:0,mat:0,lst:0,det:0},chars=0;
  for(let p=1;p<=n;p++){ const pg=await doc.getPage(p),H=pg.view[3]-pg.view[1],ws=words(await pg.getTextContent(),H),R=rows(ws),head=R.slice(0,5).map(r=>r.t).join(' ').replace(/\s+/g,' '); chars+=ws.length;
    if(p<=3){ const T=R.map(r=>r.t).join('\n'); let m; const re=/(20\d\d)-(\d\d)-(\d\d) \d\d:\d\d:\d\d/g; while(m=re.exec(T))dates.add(m.slice(1,4).join('-'));
      const a=/([가-힣]{2,5})\s*\(\s*\d+\s*세[^)]*\)\s*님/g,b=/([가-힣]{2,5})\s*님의 건강/g; while(m=a.exec(T))names.add(m[1]); while(m=b.exec(T))names.add(m[1]) }
    const isTot=head.includes('전체 보장현황');
    if(isTot||head.includes('상품별 가입현황')){ kinds[isTot?'tot':'mat']++;
      for(const {t} of R)for(const [it,re,pre] of LINE){ const m=re.exec(t); if(m&&(t.trim().startsWith(it)||pre.test(t))){ const v=m[1].match(new RegExp(TOK,'g')).map(amt); if(isTot)totals[it]=v; else (matrix[it]=matrix[it]||[]).push(v); break } } }
    else if(head.includes('전체 계약리스트')){ kinds.lst++;
      for(const {t} of R){ const m=/(\d{4}-\d{2}-\d{2})\s+(?:(\S*납)\s+)?(\S+)\s+(\S+)\s+(?:([\d,]+)\s?원|(보험료미제공))/.exec(t); if(m)list.push({start:m[1],cycle:m[2]||null,pay:m[3],mat:m[4],premium:m[5]?+m[5].replace(/,/g,''):null});
        const h=/^\s*(\d{1,3})\s+([\d,]{1,12})\s*$/.exec(t); if(h&&!meta.head)meta.head=[+h[1],+h[2].replace(/,/g,'')] } }
    else if(head.includes('상품별 가입담보상세')){ kinds.det++; const hd=ws.find(w=>w.s==='가입일자'); let top=60;
      if(hd){ const y0=hd.y, same=(w,y,d)=>Math.abs(w.y-y)<(d||4), per=ws.find(w=>/^\d{4}-\d{2}-\d{2}~\d{4}-\d{2}-\d{2}$/.test(w.s)), st=ws.find(w=>same(w,y0)&&/^\d{4}-\d{2}-\d{2}$/.test(w.s));
        if(!per||!st){bad.push([p,'계약 머리']);continue}
        const pr=ws.map(w=>same(w,per.y)&&/^(?:\(납입완료\))?([\d,]+)원$/.exec(w.s)).find(Boolean), pay=ws.find(w=>/\/\d+년\//.test(w.s)&&w.y<per.y&&w.x>300);
        cur={company:ws.filter(w=>same(w,y0)&&w.x<440).sort((a,b)=>a.x-b.x).map(w=>w.s).join(' '),product:text(ws.filter(w=>w.y>y0+8&&w.y<per.y-28)),start:st.s,period:per.s,pay:pay?pay.s:null,premium:pr?+pr[1].replace(/,/g,''):null,riders:[],page:p,
          paid_up:ws.some(w=>w.s.includes('납입완료')&&same(w,per.y,8)),no_premium:ws.some(w=>w.s.includes('보험료미제공')&&same(w,per.y,8))}; contracts.push(cur); top=per.y+12 }
      const foot=Math.min(9999,...ws.filter(w=>w.s.startsWith('부산GA')||(/^\d+\/\d+$/.test(w.s)&&w.y>H-70)).map(w=>w.y)), body=ws.filter(w=>w.y>top&&w.y<foot-3), A=body.filter(w=>w.x<60&&/^\d{1,3}$/.test(w.s)).sort((a,b)=>a.y-b.y);
      A.forEach((a,i)=>{ const lo=i?(A[i-1].y+a.y)/2:a.y-9,hi=i+1<A.length?(A[i+1].y+a.y)/2:a.y+9,rw=body.filter(w=>w.y>=lo&&w.y<hi),col=(x0,x1)=>rw.filter(w=>w.x>=x0&&w.x<x1);
        const kind=text(col(60,90)).replace(/ /g,''),name=text(col(90,365)),std=text(col(365,505)),am=text(col(505,1e4)),v=FULL.test(am)?amt(am):null;
        if((kind==='정액'||kind==='실손')&&name&&std&&v!==null&&cur)cur.riders.push({no:+a.s,kind,name,std,amt:v}); else bad.push([p,a.s,kind,name,std,am]) }) }
    pg.cleanup(); if(opt.progress)opt.progress(p,n) }
  const merged=[]; for(const c of contracts){ c.product=c.product.replace(/\s*\(\d+\/\d+\)\s*$/,''); const q=merged[merged.length-1];
    if(q&&c.riders.length&&q.riders.length&&c.riders[0].no===q.riders[q.riders.length-1].no+1&&c.riders[0].no>1&&q.company===c.company&&q.start===c.start){q.riders.push(...c.riders);(q.pages=q.pages||[q.page]).push(c.page)} else merged.push(c) }
  doc.destroy(); return {meta,pages:n,totals,matrix,contracts:merged,list,bad,kinds,chars,date:[...dates],name:[...names]} }

/* 특약을 기준담보 37개로 다시 더해, 서류의 계약별 표와 한 칸씩 맞춘다 */
const ALLMED='상해+질병(전체상해 및 전체질병을 포괄)', ALLOUT=['통원의료비','외래의료비','처방조제료'].map(x=>ALLMED+x), MAP={'상해사망':['상해사망','상해사망(유병자)'],'질병사망':['질병사망','질병사망(유병자)'],'상해80%미만후유장해':['상해후유장해','상해50%이상후유장해'],'질병80%미만후유장해':['질병후유장해','질병50%이상후유장해'],
 '장기요양간병비':['장기요양간병비','장기간병요양진단(1급)','장기간병요양진단(1,2급)','장기간병요양진단(1,2,3급)','장기간병요양진단(1,2,3,4급)','장기간병요양진단(1,2,3,4,5급)'],'경증치매진단':['경증치매진단','치매진단(경증)'],'간병인/간호간병상해일당':['간병인상해입원일당','상해 간호·간병통합서비스사용일당'],
 '간병인/간호간병질병일당':['간병인질병입원일당','질병 간호·간병통합서비스사용일당'],'일반암':['암진단','암진단(유병자)'],'유사암':['소액암진단(유사암진단)'],'고액암':['고액암진단'],
 '고액(표적)항암치료비':['고액항암치료비'],'뇌혈관질환':['뇌혈관질환진단'],'뇌졸중':['뇌졸중진단'],'뇌출혈':['뇌출혈진단'],'허혈성심장질환':['허혈성심장질환진단'],'급성심근경색증':['급성심근경색진단'],
 '상해입원의료비':[ALLMED+'입원의료비',...ALLOUT,'상해(일반상해,전체상해를 의미)입원의료비','상해(일반상해,전체상해를 의미)의료비(입원+통원)'],'질병입원의료비':[ALLMED+'입원의료비',...ALLOUT,'질병(전체질병을 의미)입원의료비','질병(전체질병을 의미)의료비(입원+통원)'],'상해통원의료비':[...ALLOUT,'상해(일반상해,전체상해를 의미)통원의료비','상해(일반상해,전체상해를 의미)외래의료비','상해(일반상해,전체상해를 의미)처방조제료'],'질병통원의료비':[...ALLOUT,'질병(전체질병을 의미)통원의료비','질병(전체질병을 의미)외래의료비','질병(전체질병을 의미)처방조제료'],
 '가족/일상/자녀배상':['가족생활배상책임'],'화재벌금':['화재벌금담보'],'상해수술비':['상해수술','상해수술(유병자)'],'질병수술비':['질병수술','질병수술(유병자)'],'암수술비':['암수술'],'뇌혈관질환수술비':['뇌혈관질환수술'],'허혈성심장질환수술비':['허혈성심장질환수술'],
 '상해입원일당':['상해입원일당'],'질병입원일당':['질병입원일당'],'벌금(대인/스쿨존/대물)':['교통사고 벌금(대인)','교통사고 벌금(대물)','교통사고 벌금(스쿨존)'],
 '교통사고처리지원금':['교통사고처리지원금','교통사고 처리지원금(6주미만 진단)','중상해교통사고처리지원금','타인사망교통사고처리지원금','타인부상교통사고처리지원금','형사합의지원금'],'변호사선임비용':['자동차사고 변호사선임비용','방어비용'],'자동차사고부상':['자동차사고부상위로금'],'골절진단비':['골절진단'],'보철치료비':['보철치료(영구치)']};
return {read,ITEMS,MAP,amt,words,rows} })();
if(typeof module!=='undefined')module.exports=Reader;
