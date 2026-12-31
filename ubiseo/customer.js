/* U비서 고객용 화면 정리. 기존 앱의 선택·저장·제출 처리는 그대로 둔다. */
(function(){
  'use strict';
  var root=document.getElementById('c');
  if(!root||!window.MutationObserver)return;
  function calmAccount(root,pg){
  var body=root.querySelector('.body');
  if(!body||body.__easyAccount===pg)return;
  body.__easyAccount=pg;
  function q(sel){return body.querySelector(sel)}
  function all(sel){return Array.prototype.slice.call(body.querySelectorAll(sel))}
  function el(tag,cl,text){var a=document.createElement(tag);a.className=cl;if(text)a.textContent=text;return a}
  function put(node,s){if(node)node.textContent=s}
  function tidy(node){return node?node.textContent.replace(/\s+/g,'').trim():''}
  function wrap(nodes,caption,opened){
    if(!nodes.length||!nodes[0]||!nodes[0].parentNode)return;
    var d=el('details','ce-more'),sm=el('summary','',caption);
    if(opened)d.open=true;
    d.appendChild(sm);nodes[0].parentNode.insertBefore(d,nodes[0]);
    nodes.forEach(function(n){d.appendChild(n)});return d;
  }
  if(pg==='home'){
    var services=q('.uh-services'),rep=q('.uh-report');
    if(services&&rep&&rep.parentNode===services.parentNode)services.parentNode.insertBefore(rep,services.nextSibling);
    put(q('.uh-grid [data-v="hc"] span'),'헬스케어');
    put(q('.uh-grid [data-v="chk"] span'),'건강검진');
    var badge=q('.uh-stamp'),stamp=q('.spt-w:not(.win)');
    if(badge&&stamp&&stamp.getAttribute('data-v')==='stamp'&&!stamp.querySelector('a,button,[data-a]')&&stamp.querySelector('.sts')&&!/당첨|선물받|수령|축하/.test(stamp.textContent)){
      stamp.classList.add('ce-mini-stamp');
      var sub=stamp.querySelector('.rw p');
      if(sub&&/벌써/.test(sub.textContent)&&/경품/.test(sub.textContent))put(sub,'도장을 다 모으면 추첨 대상이 돼요.');
    }
    var first=q('.uh-today'),page=q('.uh-page');
    if(first&&page&&first.dataset.v==='ddi'&&!q('.ce-fun')){
      var other=first.dataset.v==='ddi'?'vote':'ddi',btn=el('button','ce-jump ce-fun');
      btn.type='button';btn.dataset.a='to';btn.dataset.v=other;
      btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(other==='vote'?'<path d="M7 6h10c3 0 4 5 4 10 0 4-3 4-6-1H9c-3 5-6 5-6 1 0-5 1-10 4-10Z"/><path d="M7 10h4M9 8v4m6-1h.1m2-2h.1"/>':'<path d="m12 2 2.5 7L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-3Z"/>')+'</svg>';
      btn.appendChild(el('span','',other==='vote'?'오늘의 한 판':'오늘의 띠BTI'));
      btn.appendChild(el('small','',other==='vote'?'오늘의 게임과 퀴즈':'오늘의 조언'));
      if(rep&&rep.parentNode===page)page.insertBefore(btn,rep.nextSibling);else page.appendChild(btn);
    }
    var shortcut=q('.pg-home-link');if(shortcut&&rep&&rep.parentNode===page)page.insertBefore(shortcut,rep.nextSibling);
    var m=q('.uh-report-text small');
    if(m&&m.firstChild&&m.firstChild.nodeType===3&&/오늘의 중요 보고/.test(m.firstChild.nodeValue))m.firstChild.nodeValue='오늘의 생활 정보';
  }
  if(pg==='my'){
    var tools=q('.um-tools'),done=all('section.uh-list').filter(function(v){return /^완료/.test(tidy(v.querySelector('h2')))&&!v.querySelector('[data-kind="active"]')})[0];
    var visible=!!q('[data-kind="active"],.um-drafts,.uh-list-cap');
    if(tools){
      var hide=tools.querySelector('[data-v="hide"]'),show=tools.querySelector('[data-v="show"]');
      put(hide,'완료 건 숨기기');
      if(show)show.textContent=show.textContent.replace(/(건)$/, '$1 다시 보기');
    }
    if(done){
      var h=done.querySelector('h2'),grp=wrap([done],h.textContent,!visible);h.hidden=true;
      if(tools&&hide)grp.insertBefore(hide,done);
    }
    if(tools){
      if(tools.querySelector('button'))body.appendChild(tools);else tools.remove();
    }
    all('.uh-list .uh-row small').forEach(function(line){
      var v=line.textContent.split(' · ');
      if(v.length===2&&/^\d+월 \d+일$/.test(v[0])&&/^담당 FP가 (전화드립니다|전화로 알려 드립니다|먼저 전화드립니다)$/.test(v[1]))line.textContent=v[0]+' · 담당 FP가 전화드려요';
    });
    var ah=all('.uh-list h2').filter(function(x){return /^진행/.test(tidy(x))})[0];
    if(ah)ah.textContent=ah.textContent.replace('진행 중인 신청 · ','진행 중 ');
  }
  if(pg==='req'){
    var tag=q('.tk small'),top=root.querySelector('.top b'),current=q('.tl .n b');
    if(top&&tag&&tidy(top)===tidy(tag)&&current&&/^신청을잘받았습니다$/.test(tidy(q('.tk b')))){
      put(tag,'현재 진행 상황');put(q('.tk b'),current.textContent);
      q('.tk').classList.add('ce-current');
      var list=q('.tl');
      if(list&&!list.querySelector('button,a,input,[data-a]')&&list.querySelectorAll('li').length>1)wrap([list],'신청 과정 보기',false);
    }
    var act=q('.um-action'),line=q('.ce-more')||q('ol.tl'),tel=q('.fpc');
    if(act&&line&&line.parentNode===act.parentNode)line.parentNode.insertBefore(act,line.nextSibling);
    if(tel&&tel.tagName==='BUTTON'&&tel.dataset.a==='call'&&tel.querySelector('small'))put(tel.querySelector('small'),'담당 FP에게 전화');
  }
  if(pg==='fp'){
    var pending=all('.cd[data-a="to"][data-v="req"]'),cap=all('.lb').filter(function(x){return /지금 도와드리고/.test(x.textContent)})[0];
    if(cap&&pending.length){
      var jump=el('button','ce-jump','진행 중인 신청');
      jump.type='button';jump.dataset.a='tab';jump.dataset.v='my';
      jump.appendChild(el('b','',pending.length+'건'));
      cap.parentNode.insertBefore(jump,cap);
      cap.remove();pending.forEach(function(n){n.remove()});
    }
    var call=root.querySelector('.foot [data-a="call"]');
    if(call&&call.querySelector('span'))put(call.querySelector('span'),'담당 FP에게 전화하기');
    if(!call&&q('.tk p')&&/전화로/.test(tidy(q('.tk p'))))put(q('.tk p'),'등록된 전화번호가 없어요.');
    if(call&&q('.tk p')&&/전화로/.test(tidy(q('.tk p'))))put(q('.tk p'),'아래 버튼으로 전화하세요.');
    put(q('[data-a="pol"] h3'),'내 정보 보관 안내');
    var detail=q('[data-a="pol"] p');if(detail&&/무엇을/.test(detail.textContent))detail.remove();
    put(q('[data-v="pick"] h3'),'아침 화면');
  }
  if(pg==='ins'){
    var t=q('h3.tt');
    if(t&&/아직넣은보험이없습니다/.test(tidy(t)))t.innerHTML='아직 등록한<span>보험이 없어요</span>';
    var prompt=q('.nt');if(prompt&&/새로 가입/.test(prompt.textContent))put(prompt,'유니스에서 새로 가입한 보험은 담당 FP가 등록해 드려요.');
    all('.cd .rw h3').forEach(function(x){
      if(tidy(x)==='상품이름은담당FP가확인합니다'&&x.parentNode.querySelector('p')){
        var sub=x.parentNode.querySelector('p');if(!sub.textContent)return;
        x.textContent=sub.textContent;sub.textContent='상품명은 담당 FP가 확인해요';
        x.parentNode.insertBefore(x,sub);
      }
    });
    var link=q('.dash[data-v="addi"]');
    if(link&&link.lastChild&&link.lastChild.nodeType===3)link.lastChild.nodeValue='보험 등록하기';
  }
  if(pg==='addi'){
    var photo=q('[data-a="doc"][data-k="ins"]'),head=q('.tt'),lb=q('.lb'),fields=all('.fd');
    if(head&&/상품이름은/.test(tidy(head)))head.innerHTML='상품명을 몰라도<span>등록할 수 있어요</span>';
    if(photo&&lb&&/적기어려우시면/.test(tidy(lb))){
       put(lb,'직접 적기 어려우세요?');
       put(photo.querySelector('h3'),'보험증권 사진으로 대신하기');
       put(photo.querySelector('p'),'첫 장만 찍어 주세요');
    }
    if(root.querySelector('[data-a="addp"]')&&fields.length&&fields.every(function(v){return v.querySelector('select')&&!v.querySelector('.err')})){
      fields.forEach(function(f){f.hidden=true});
      put(head,'보내실 사진을 확인해 주세요');
      if(lb)lb.hidden=true;
      if(photo)put(photo.querySelector('h3'),'보험증권 사진');
    }
  }
  if(pg==='alarm'){
    var no=root.querySelector('.foot [data-a="alno"] span');
    put(no,'홈으로 가기');
    if(q('.ex')&&/휴대폰 설정에서/.test(q('.ex').textContent))put(q('.ex'),'휴대폰 설정에서 U비서 알림을 켜 주세요. 도움이 필요하면 담당 FP에게 문의하세요.');
  }
  if(pg==='stamp'){
    var cal=q('.spt-h'),intro=q('.spt-w>div:first-child>p'),rules=q('.iv-st');
    if(cal&&cal.parentNode.querySelector('.cal'))wrap([cal.parentNode],cal.textContent.replace('도장','도장 · '),false);
    if(rules&&rules.parentNode.querySelector('h4')&&/추첨/.test(rules.parentNode.querySelector('h4').textContent))wrap([rules.parentNode],'추첨 방법 보기',false);
    if(intro&&/벌써/.test(intro.textContent)&&/경품/.test(intro.textContent))put(intro,'앱을 열면 도장이 자동으로 찍혀요.');
  }
  if(pg==='rep'){
    var title=root.querySelector('.top b');
    if(tidy(title)==='오늘의중요보고')put(title,'오늘의 생활 정보');
    var ask=q('.bf-cv p');
    if(tidy(ask)==='먼저맞혀보세요')put(ask,'정답을 골라 보세요.');
    put(q('.bf-re[data-v="reps"]'),'지난 생활 정보 보기');
    var later=q('.bf-tm small');
    if(tidy(later)==='내일보고')put(later,'내일의 이야기');
    var mark=root.querySelector('.foot [data-a="bfok"] span');
    if(tidy(mark)==='챙김표시')put(mark,'챙겼어요');
  }
  if(pg==='reps'){
    var titleList=root.querySelector('.top b');
    if(tidy(titleList)==='지난보고모음')put(titleList,'지난 생활 정보');
    var note=q('.bf-ln p');if(note&&/아직못본보고/.test(tidy(note)))put(note,'궁금한 제목을 눌러 보세요.');
  }
  if(pg==='vote'){
    var play=root.querySelector('[data-a="bngo"] span');
    if(tidy(play)==='시작하기')put(play,'오늘의 한 판 시작');
    var quiz=q('[data-a="bnex"] small');
    if(tidy(quiz)==='덤문제')put(quiz,'가볍게 퀴즈 풀기');
    var slots=q('.bn-w4');
    if(slots&&slots.querySelectorAll('button').length>4&&!slots.querySelector('button:not([disabled])'))wrap([slots],'별로 받을 선물 보기',false);
    var more=q('[data-a="bnbs"] small');if(tidy(more)==='놀이아홉가지')put(more,'다른 놀이 보기');
  }
  if(pg==='ext'){
    var titleX=root.querySelector('.top b');
    if(tidy(titleX)==='덤문제')put(titleX,'오늘의 퀴즈');
    put(root.querySelector('.foot [data-a="ans"] span'),'정답 보기');
  }
}

function calmClaim(root,pg){
  if(!root || !/^(claim|fpc|docg|self[a-z0-9]*)$/.test(pg)) return;
  var box=root.querySelector('.body');
  if(!box || box.classList.contains('calm-claim')) return;
  box.classList.add('calm-claim');
  function find(q){return box.querySelector(q);}
  function each(q,fn){Array.prototype.forEach.call(box.querySelectorAll(q),fn);}
  function line(node,value){
    if(!node || !value) return;
    for(var i=0;i<node.childNodes.length;i++){
      var child=node.childNodes[i];
      if(child.nodeType===3 && child.nodeValue.trim()){child.nodeValue=value;return;}
    }
  }
  function heading(a,b){
    var h=find('.tt');
    if(h && h.querySelector('span')){line(h,a);line(h.querySelector('span'),b);}
  }
  if(pg==='claim'){
    var direct=find('[data-a=self]');
    var title=find('.bf-cv h3'),intro=find('.bf-cv p');
    function two(el,first,second){
      if(el && el.querySelector('br') && el.firstChild.nodeType===3 && el.lastChild.nodeType===3){
        el.firstChild.nodeValue=first;el.lastChild.nodeValue=second;
      }
    }
    if(direct) two(title,'청구서는 누가','쓸까요?');
    two(intro,'보험사에는','담당 설계사(FP)가 보내요');
    line(find('[data-v=fpc] p'),'서류 없이도 요청할 수 있어요');
    line(find('[data-a=self] p b'),'직접 작성하기');
    line(find('[data-a=self] p'),'7단계로 청구서를 쓰고 서명해요');
    line(find('[data-v=docg] p'),'병원에서 받을 서류를 확인해요');
    var list=find('[data-s=st0] ol.iv-st');
    if(list && !list.querySelector('input,button,a,select,textarea')){
      var detail=document.createElement('details'),titleRow=document.createElement('summary');
      detail.className='cc-more';
      titleRow.textContent='신청한 다음엔 어떻게 되나요?';
      detail.appendChild(titleRow);
      var how=list.previousElementSibling;
      if(how && how.matches('h4')) how.classList.add('cc-duplicate');
      list.parentNode.insertBefore(detail,list);
      detail.appendChild(list);
    }
    return;
  }
  if(pg==='docg'){
    // 필요한 서류명과 발급 비용, 조건은 항상 보이고 설명만 항목 안에서 여닫는다.
    each('ol.gd li',function(item){
      var row=item.querySelector('.gn'),para=item.querySelector('p');
      if(!row||!para||item.querySelector('button,a,input,details')||/먼저 통화|미리 확인|전화해|비싼 서류/.test(para.textContent))return;
      var more=document.createElement('details'),name=document.createElement('summary');
      more.className='ce-file';more.setAttribute('name','needed-file');
      item.insertBefore(more,row);more.appendChild(name);name.appendChild(row);more.appendChild(para);
    });
    var glossary=find('.cd.gk');
    if(glossary&&glossary.previousElementSibling&&glossary.previousElementSibling.matches('p.lb')&&!glossary.querySelector('input,a,button')){
      var details=document.createElement('details'),label=document.createElement('summary');
      details.className='cc-more';label.textContent='서류를 받기 전 알아둘 점';
      glossary.previousElementSibling.classList.add('cc-duplicate');
      glossary.parentNode.insertBefore(details,glossary);details.appendChild(label);details.appendChild(glossary);
    }

    heading('어떤 서류가','필요할까요?');
    var group=find('.ch.gc'),hint=find('.gx');
    if(group && group.previousElementSibling && group.previousElementSibling.matches('.lb')){
      var txt=group.previousElementSibling;
      line(txt,'해당되는 것 모두 선택');
      var count=group.querySelectorAll('button[aria-pressed=true],button.on').length;
      if(count){
        var picked=document.createElement('span');
        picked.className='cc-count';
        picked.textContent=count+'개 선택';
        txt.appendChild(picked);
      }
    }
    if(hint && hint.querySelector('br') && hint.textContent.indexOf('입원이나 수술')===0)
      hint.textContent='입원이나 수술도 함께 고르면 추가로 필요한 서류가 보여요.';
    return;
  }
  var steps={self1:'치료받은 분과 보험사',selfb:'치료 날짜와 병원비',selfx:'보험사 확인 항목',selfc:'보험금 받을 분과 계좌',self2:'서류 사진',self3:'동의와 서명',self4:'보내기 전 확인',selfbig:'병원비 확인',selftraf:'교통사고 안내'};
  line(find('.ub-step > span'),steps[pg]);
  var labels={'제가 다녀왔습니다':'본인','다른 분입니다':'다른 분','처음입니다':'처음 청구해요','네, 했습니다':'전에 청구했어요','진료만 받았습니다':'입원 안 했어요','입원했습니다':'입원했어요','100만 원까지':'100만 원 이하','100만 원 넘음':'100만 원 초과'};
  each('.ch button[data-k=who],.ch button[data-k=nw],.ch button[data-k=way],.ch button[data-k=amt]',function(el){
    line(el,labels[el.textContent.trim()]);
  });
  each('p.lb',function(el){
    if(el.textContent==='같은 병이나 사고로 전에도 청구하셨나요?') line(el,'같은 병이나 사고로 청구한 적 있나요?');
    if(el.textContent==='통화 가능 시간') line(el,'언제 전화드리면 좋을까요?');
  });
  if(pg==='selfb') heading('치료받은 내용을','알려 주세요');
  if(pg==='self4' && find('.ub-step') && find('.tt') && find('.tt').textContent.indexOf('완성됐습니다')!==-1)
    heading('보내기 전에','눌러서 확인해 주세요');
  if(pg==='fpc'){
    heading('서류가 없어도','도움을 요청하세요');
    var field=find('.fd select[data-i=co]');
    if(field){
      var prev=field.closest('.fd').previousElementSibling;
      if(prev && prev.matches('p.lb') && prev.textContent.trim()==='보험회사') prev.classList.add('cc-duplicate');
      if(prev && prev.matches('.ch')) line(field.closest('.fd').querySelector('span'),'다른 보험회사 선택');
    }
    var photo=find('button.dc[data-a=doc]');
    if(photo && photo.previousElementSibling && photo.previousElementSibling.matches('p.lb') && photo.previousElementSibling.textContent==='서류'){
      var pics=box.querySelectorAll('button.dc[data-a=doc]');
      var photoLabel=photo.previousElementSibling;
      line(photoLabel,'서류 사진 (선택)');
      if(!find('.dc.on,.dc.hi,.dc.ub-attention,.dc .ub-tiles,.dc img,.dc[aria-invalid=true]') &&
         Array.prototype.every.call(pics,function(el){
           var action=el.querySelector('strong');
           return action && action.textContent.trim()==='사진 찍기' && el.textContent.indexOf('다시 찍어')<0;
         })){
        var show=document.createElement('button');
        show.type='button';
        show.className='cc-toggle cc-pics';
        show.textContent='서류 사진 올리기 (선택)';
        photoLabel.classList.add('cc-duplicate');
        box.insertBefore(show,photo);
        var reveal=function(open){
          show.setAttribute('aria-expanded',open?'true':'false');
          Array.prototype.forEach.call(pics,function(el){el.classList.toggle('cc-folded',!open);});
        };
        reveal(false);
        show.addEventListener('click',function(){reveal(show.getAttribute('aria-expanded')!=='true');});
      }
    }
    var agree=find('[data-a=hs]');
    if(agree && agree.parentElement===box){
      var caption=document.createElement('p');
      caption.className='lb cc-hs';
      caption.textContent='사진을 첨부할 때만 필요한 동의';
      box.insertBefore(caption,agree);
    }
  }
  if(pg==='fpc' || pg==='self2'){
    var fax=find('.fq'),input=find('.fq input[data-i=fno]');
    if(!fax || !input || input.value || input.required || fax.querySelector('.er,.ub-attention,[aria-invalid=true]') || fax.matches('.ub-attention,.er')) return;
    var lb=fax.previousElementSibling;
    if(!lb || !lb.matches('p.lb') || lb.textContent.indexOf('팩스번호')===-1 || fax.textContent.indexOf('비워 두셔도')===-1) return;
    var toggle=document.createElement('button');
    toggle.type='button';
    toggle.className='cc-toggle';
    toggle.textContent=lb.textContent.trim()+' 입력 (선택)';
    lb.classList.add('cc-duplicate');
    box.insertBefore(toggle,fax);
    function expand(open){
      toggle.setAttribute('aria-expanded',open?'true':'false');
      fax.classList.toggle('cc-folded',!open);
    }
    expand(false);
    toggle.addEventListener('click',function(){
      expand(!!input.value || toggle.getAttribute('aria-expanded')!=='true');
      if(input.value) input.focus();
    });
    input.addEventListener('input',function(){expand(true);});
    input.addEventListener('invalid',function(){expand(true);});
  }
}

// Existing controls and their values stay in the native application.
function calmCare(root,pg) {
  'use strict';
  if(!root || !/^(hc|hci|chk|adj|law|car|hosp|pharm)$/.test(pg))return;
  var panel=root.querySelector('.bf.iv'),doc=root.ownerDocument;
  if(!panel || panel.hasAttribute('data-care'))return;
  var one=function(q){return panel.querySelector(q);};
  if(!one('.bf-sh'))return;
  if(pg==='hci'&&one('[data-s=need]'))pg='hc';
  panel.setAttribute('data-care',pg);
  function copy(q,value){
    var el=one(q);
    if(!el||el.querySelector('button,input,select,textarea,a,svg,img,label,[data-i]'))return;
    el.textContent=value;
  }
  function intro(first,second,sub){
    var h=one('.bf-cv h3');
    if(h&&!h.querySelector('button,input,select,textarea,svg,img,a')){
      h.textContent=first;
      if(second){h.appendChild(doc.createElement('br'));h.appendChild(doc.createTextNode(second));}
    }
    if(sub)copy('.bf-cv > p',sub);
  }
  function note(parent,text,cls,first){
    var el=doc.createElement('p');el.className=cls;el.textContent=text;
    parent.insertBefore(el,first?parent.firstChild:null);
  }
  function foldInfo(q,cap){
    var el=one(q);
    if(!el||el.closest('.cc-extra')||el.querySelector('input,textarea,select,button,a,label,[data-a],[data-i],.er'))return;
    var wrap=doc.createElement('details'),title=doc.createElement('summary');
    wrap.className='cc-extra';
    title.textContent=cap;wrap.appendChild(title);
    el.parentNode.insertBefore(wrap,el);wrap.appendChild(el);
  }
  if(pg==='adj'||pg==='law'||pg==='car'){
    var car=pg==='car';
    if(car){
      intro('자동차보험','견적 비교','다이렉트 보험료를 비교해 카카오톡으로 알려 드려요.');
      var steps=one('[data-s=st0]'), prep=one('[data-s=rd]'), time=one('[data-s=when]');
      if(time&&steps&&prep&&steps.querySelector('.iv-st')&&prep.querySelector('.bf-ul')){
        // Keep the native time section in place, including validation and focus.
        note(time,'담당 FP가 전화로 차량 번호와 자동차보험 만기일을 여쭤봐요.','cc-ready');
        foldInfo('[data-s=st0]','견적은 어떻게 받나요?');
        foldInfo('[data-s=rd]','차량 번호와 만기일 확인 방법');
      }
    }else{
      intro('담당 FP가','전화드려요','상담 주제와 통화 시간만 골라 주세요.');
      copy('.uv-choice > h4','상담 주제');
    }
    copy('[data-s=when] > h4','통화하기 편한 시간');
    var cta=one('.foot button[data-a="'+(car?'car':pg==='law'?'ivlaw':'ivadj')+'"] span');
    if(cta&&!cta.querySelector('*')){
      function update(){
        var pick=one('[data-k=when][aria-pressed=true]');
        var topic=car||one('.uv-topic[aria-pressed=true]');
        var t=pick&&pick.getAttribute('data-v');
        var chosen=topic&&/^(오전|오후|저녁)$/.test(t);
        var text=car?'비교 견적 신청하기':'상담 전화 신청하기';
        if(chosen)text=car?t+' 통화로 견적 신청하기':t+' 상담 전화 신청하기';
        if(cta.textContent!==text)cta.textContent=text;
      }
      update();
      panel.addEventListener('click',function(e){
        if(e.target.closest('button[data-a=set]'))setTimeout(function(){if(root.contains(panel))update();},0);
      });
    }
  }else if(pg==='hc'){
    var count=one('.bf-cv p b');
    intro('어떤 도움이','필요하세요?',count?'':'원하는 서비스를 골라 보세요.');
    copy('[data-k=need][data-v=doc] span','명의 찾기');
    var needs=one('[data-s=need] > h4');
    if(needs){needs.classList.add('cc-visually-hidden');var chooser=one('[data-s=need] .bf-op');if(chooser){chooser.setAttribute('role','group');chooser.setAttribute('aria-label','필요한 서비스');}}
    copy('[data-s=mine] > h4','내 보험의 헬스케어 혜택');
    copy('[data-s=mine] > .iv-p','가입한 보험을 추가하면 받을 수 있는 서비스를 확인할 수 있어요.');
    var section=one('[data-s=n1]'), eg=one('[data-s=n1] > .iv-ex');
    if(section&&eg&&section.querySelector('.iv-ls')){
      foldInfo('[data-s=n1] > .iv-ex','이 서비스가 필요한 경우');
      var wrap=section.querySelector('.cc-extra');
      if(wrap)section.appendChild(wrap);
    }
    if(section){
      Array.prototype.forEach.call(section.querySelectorAll('h4'),function(h){
        if(h.textContent==='가입하신 보험으로 받는 서비스')h.textContent='내 보험으로 신청하기';
        if(h.textContent==='함께 쓰시면 좋은 것')h.textContent='함께 알아두면 좋은 정보';
      });
    }
  }else if(pg==='hci'){
    if(one('.foot [data-a=hcc]')&&one('[data-s=c1]')){
      copy('[data-s=c1] > h4','먼저 이용 대상인지 확인해요');
      copy('.foot [data-a=hcc] span','담당 FP에게 대상 확인 요청');
      var stepsList=one('[data-s=c1] > .bf-ul');
      if(stepsList&&stepsList.children.length===2&&!stepsList.querySelector('[data-a],input,select,textarea,button,a,label')){
        note(stepsList.parentNode,'담당 FP가 가입 상품과 날짜를 확인해 결과를 알려 드려요. 대상이면 이 화면에서 서비스를 신청할 수 있어요.','cc-ready');
        stepsList.classList.add('cc-recap');
      }
    }else{
      copy('[data-s=dep] > h4','진료과를 골라 주세요');
      copy('[data-s=hosp] > h4','희망 병원과 의료진 (선택)');
    }
  }else if(pg==='chk'){
    intro('한화생명','건강검진','가입 조건에 따라 연 1회 이용할 수 있어요.');
    var title=one('[data-s=n0] > h4');
    if(title&&title.textContent.replace(/\s/g,'')==='한화생명보험료가월10만원이상일때드립니다')title.textContent='한화생명 월 보험료 10만 원 이상';
    copy('[data-s=n1] > h4','다른 검진 알아보기');
    copy('[data-s=hw] > h4','검진받을 분');
    copy('[data-s=sx] > h4','검진받을 분의 성별');
    copy('[data-s=ag2] > h4','검진받을 분의 나이');
  }else{
    intro('문 연 '+(pg==='hosp'?'병원':'약국'),'찾기','방문 전 운영 시간을 전화로 확인해 주세요.');
    copy('.spt-wh > h4','어디에서 찾을까요?');
    var deps=one('.spt-dp');
    if(deps){
      var cap=doc.createElement('h4');cap.className='cc-dep';cap.textContent='진료과';
      deps.parentNode.insertBefore(cap,deps);
      deps.setAttribute('role','group');deps.setAttribute('aria-label','진료과');
    }
    var gu=one('select#gu');
    if(gu&&!gu.value){
      copy('.spt-g2 label small','지역 선택');
      copy('.spt-g2 label b','동네 찾기');
    }
  }
}

// 설치·가입·본인 확인. 현재 행의 안내만 바꾸고 입력·동의·진행 상태와 원래 처리기는 유지한다.
function calmStart(root,pg){
  if(!root||!/^(inst|insth|instok|pc|join1|pick|join2|join3|wait|none|bad|net|ubwt|ubwn|gone|sj)$/.test(pg))return;
  var q=function(sel){return root.querySelector(sel)}, body=q('.body');
  if(!body)return;
  body.setAttribute('data-calm-start',pg);
  function txt(sel,s){
    var el=q(sel);
    if(el&&!el.children.length&&el.textContent!==s)el.textContent=s;
  }
  function head(s){
    var h=q('.body>.tt');
    if(h&&(!h.children.length||(h.children.length===1&&h.firstElementChild.tagName==='SPAN'))&&h.textContent!==s)h.textContent=s;
  }
  function change(el,from,to){
    if(!el)return;
    for(var i=0;i<el.childNodes.length;i++){
      var n=el.childNodes[i];
      if(n.nodeType===3&&n.nodeValue===from)n.nodeValue=to;
    }
  }
  function status(title,lines){
    var el=q('.body>.emp');
    if(!el||!el.querySelector('b'))return;
    txt('.body>.emp>b',title);
    var children=el.childNodes,j=0;
    for(var i=0;i<children.length;i++){
      var n=children[i];
      if(n.nodeType===3&&n.nodeValue.trim()&&j<lines.length){
        if(n.nodeValue!==lines[j])n.nodeValue=lines[j];
        j++;
      }
    }
  }
  function hint(after,copy){
    if(!after||q('.cs-hint'))return;
    var tag=root.ownerDocument.createElement('p');
    tag.className='cs-hint';tag.textContent=copy;
    after.parentNode.insertBefore(tag,after.nextSibling);
  }
  var ex=q('.body>.ex'),title=q('.top>b'),lab=title?title.textContent:'',msg=q('.body>.emp>b');
  switch(pg){
    case 'inst':
      txt('[data-a=inst] span','U비서 설치하기');
      txt('[data-a=instno]','설치 없이 시작하기');
      txt('.im>span:nth-child(2)>b','약 1분');
      change(q('.if>div:first-child p'),'서류를 찍으면 담당 FP에게 갑니다','서류 사진을 담당 FP에게 보내요');
      change(q('.if>div:last-child p'),'궁금한 것은 바로 물어보세요','궁금한 점을 바로 물어보세요');
      break;
    case 'insth':
      head('홈 화면에 U비서 추가하기');
      txt('[data-a=instno]','설치 없이 시작하기');
      change(q('.body>.nt'),'홈 화면에 U비서가 생기면 그 그림을 눌러 시작하세요.','홈 화면에서 U비서 아이콘을 눌러 시작하세요.');
      break;
    case 'instok':
      status('홈 화면에서 시작하세요',['잠시 뒤 홈 화면에 나타나는','U비서 아이콘을 눌러 주세요.']);
      txt('[data-a=instno] span','여기서 계속하기');
      break;
    case 'pc':
      head('휴대폰으로 QR 코드를 찍어 주세요');
      txt('.body>.ex','카메라에 표시된 링크를 누르면 설치 화면이 열려요.');
      txt('[data-a=instno]','이 컴퓨터에서 계속하기');
      break;
    case 'join1':
      if(lab==='U비서'){
        head('본인 정보를 다시 확인해요');
        change(ex,'새로 여신 휴대폰이나 홈 화면 아이콘이라','새 휴대폰이나 홈 화면에서 여셨어요.');
        change(ex,'성함과 생년월일을 한 번 더 여쭙니다.','성함과 생년월일을 다시 입력해 주세요.');
      }else head('본인 정보를 입력해 주세요');
      txt('.body>.lb','필수 동의 3가지');
      txt('[data-a=pol]','개인정보 저장·이용 안내 보기');
      txt('[data-a=j1] span','본인 정보 확인하기');
      break;
    case 'pick':
      head('아침에 무엇을 보실래요?');
      // 실제 앱과 달리 체험판은 선택 클래스를 직접 전환한다. 두 경우 모두 같은 선택 표시를 사용한다.
      Array.prototype.forEach.call(body.querySelectorAll('[data-a=pk]'),function(btn){
        var p=btn.querySelector('p'),badge=btn.querySelector('em');
        if(p&&p.querySelector('br'))p.textContent=btn.dataset.v==='d'?'사주와 MBTI로 보는 오늘':'매일 하나씩 달라지는 게임';
        if(badge)badge.setAttribute('aria-hidden','true');
      });
      txt('.body>.nt','아침 화면은 나중에 바꿀 수 있어요.');
      break;
    case 'join2':
      head('한 줄에 하나씩 골라 주세요');
      txt('.body>.ex','네 글자로 내 성향을 띠BTI에 반영해요.');
      if(lab==='MBTI 넣기'||lab==='MBTI 설정'){
        txt('.top>b','MBTI 설정');
        txt('[data-a=j2no]','MBTI 없이 보기');
        hint(q('.mb'),'‘MBTI 없이 보기’를 누르면 저장한 MBTI가 지워져요.');
      }else txt('[data-a=j2no]','MBTI 없이 계속하기');
      break;
    case 'join3':
      if(q('.dash[data-v=addi]')){
        head('보험은 나중에 추가해도 돼요');
        txt('.body>.ex','보험사와 보험료를 알려 주시면 받을 수 있는 혜택을 찾아드려요.');
        txt('[data-a=j3] span','나중에 추가하기');
      }else if(q('.body>.tt')&&q('.body>.tt').textContent.indexOf('찾아 두었습니다')>=0){
        head('가입한 보험이 맞나요?');
        txt('.foot [data-v=addi]','빠진 보험 추가하기');
      }
      break;
    case 'wait':
      txt('.body>.emp>b','U비서를 여는 중이에요');
      break;
    case 'none':
      status('초대 링크로 시작해 주세요',['U비서는 유니스 고객 전용 앱이에요.','담당 FP가 카카오톡으로 보낸 링크를 눌러 주세요.']);
      break;
    case 'bad':
      status('이 링크는 쓸 수 없어요',['사용이 끝났거나 새 링크가 발급됐어요.','담당 FP에게 새 초대 링크를 요청해 주세요.']);
      break;
    case 'net':
      status('연결할 수 없어요',['인터넷 연결을 확인한 뒤 다시 시도해 주세요.']);
      txt('[data-a=again] span','다시 시도하기');
      break;
    case 'ubwt':
      head('새 휴대폰에서 여셨나요?');
      txt('.body>.ex','내 정보 보호를 위해 본인 확인이 필요해요.');
      txt('.nph.hi>b','이전 휴대폰이 있다면');
      txt('.nph:not(.hi)>b','이전 휴대폰이 없다면');
      change(q('.nph.hi>p'),'쓰시던 휴대폰에서 U비서를 열고','이전 휴대폰에서 U비서를 열고');
      change(q('.nph.hi>p'),'「네, 제가 열었습니다」를 눌러 주세요.','‘네, 제가 열었습니다’를 눌러 주세요.');
      change(q('.nphs'),'확인되면 저절로 열립니다','확인되면 자동으로 열려요');
      break;
    case 'ubwn':
      if(msg&&msg.textContent.indexOf('시간')!==-1)status('확인 시간이 지났어요',['하루 안에 본인 확인이 되지 않았어요.','다시 시도하거나 담당 FP에게 전화해 주세요.']);
      else status('새 휴대폰 연결이 거절됐어요',['본인이 아니라는 답을 받았어요.','직접 요청하셨다면','담당 FP에게 전화해 주세요.']);
      txt('[data-a=again]','다시 시도하기');
      break;
    case 'gone':
      if(msg)status('U비서 이용이 종료됐어요',['저장된 정보를 모두 지웠어요.','그동안 이용해 주셔서 감사합니다.','다시 이용하려면 담당 FP에게 말씀해 주세요.']);
      else head('U비서 이용이 종료됐어요');
      break;
    case 'sj':
      txt('.top>b','태어난 시간');
      head('태어난 시간대를 골라 주세요');
      txt('.body>.ex',ex&&ex.textContent.indexOf('절기')>=0?'절기가 바뀐 날이에요. 시간을 모르면 낮 12시를 기준으로 풀어요.':'기억나지 않으면 ‘모름’을 선택하세요.');
      txt('.body>.nt','선택한 정보는 이 휴대폰에만 저장돼요.');
      txt('[data-a=sjl][data-v="0"]','양력');
      txt('[data-a=sjl][data-v="1"]','음력');
      break;
  }
}

  function improve(){
    var pg=root.getAttribute('data-view');
    if(!pg||pg==='ddi'||!root.querySelector('.body')||root.querySelector('.body.ub21'))return;
    if(/^(claim|fpc|docg|self)/.test(pg))calmClaim(root,pg);
    else if(/^(hc|hci|chk|adj|law|car|hosp|pharm)$/.test(pg))calmCare(root,pg);
    else if(/^(inst|insth|instok|pc|join1|pick|join2|join3|wait|none|bad|net|ubwt|ubwn|gone|sj)$/.test(pg))calmStart(root,pg);
    else calmAccount(root,pg);
  }
  new MutationObserver(improve).observe(root,{childList:true,attributes:true,attributeFilter:['data-view']});
  improve();
})();
