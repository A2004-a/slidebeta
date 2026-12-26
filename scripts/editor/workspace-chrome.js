;
/* JS#223 id=sf_s01_js (L28040-28054) */
(function(){try{
 /* move the orphan "AI Action Titles" button into the AI menu once that exists, never leave it loose in the page */
 function fix(){
  var b=document.getElementById('sfat');
  if(b&&b.parentElement===document.body){var m=document.getElementById('sfaimenu')||document.getElementById('tools');if(m&&!m.contains(b)){b.style.display='';m.appendChild(b)}}
  var t=document.getElementById('sftoast');
  if(t&&!(t.textContent||'').trim()){try{t.hidePopover&&t.matches(':popover-open')&&t.hidePopover()}catch(e){}t.style.display='none'}
  else if(t){t.style.display=''}
 }
 var n=0,iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},700);
 new MutationObserver(fix).observe(document.body,{childList:true});
 window.sfStep01=true;
}catch(e){}})();
;
/* JS#224 id=sf_s02_js (L28065-28073) */
(function(){try{
 var h=document.querySelector('header');if(!h)return;
 function chk(){h.classList.toggle('sf-at-end',h.scrollLeft+h.clientWidth>=h.scrollWidth-4)}
 h.addEventListener('scroll',chk,{passive:true});addEventListener('resize',chk);
 h.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&h.scrollWidth>h.clientWidth){h.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 setTimeout(chk,500);setTimeout(chk,2500);
}catch(e){}})();
;
/* JS#225 id=sf_s03_js (L28091-28118) */
(function(){try{
 var K='sf_chat_w',KM='sf_chat_min',root=document.documentElement,main=document.querySelector('main'),chat=document.getElementById('chat');
 if(!main||!chat)return;
 function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
 function setW(w){w=Math.max(260,Math.min(720,w|0));root.style.setProperty('--sf-chat-w',w+'px');return w}
 var sw=+ls(K);if(sw)setW(sw);else setW(316);
 var grip=document.createElement('div');grip.id='sf_chat_grip';grip.setAttribute('role','separator');grip.setAttribute('aria-label','Resize assistant panel');grip.tabIndex=0;chat.appendChild(grip);
 var tab=document.createElement('button');tab.id='sf_chat_tab';tab.type='button';tab.textContent='✦ Assistant';tab.setAttribute('aria-label','Show assistant panel');document.body.appendChild(tab);
 function setMin(m){main.classList.toggle('sf-chat-min',m);document.body.classList.toggle('sf-chat-min',m);ls(KM,m?'1':'0');
  try{window.dispatchEvent(new Event('resize'))}catch(e){}}
 var drag=false;
 grip.addEventListener('pointerdown',function(e){drag=true;grip.classList.add('on');grip.setPointerCapture(e.pointerId);e.preventDefault()});
 grip.addEventListener('pointermove',function(e){if(!drag)return;setW(innerWidth-e.clientX)});
 function up(){if(!drag)return;drag=false;grip.classList.remove('on');ls(K,String(parseInt(getComputedStyle(root).getPropertyValue('--sf-chat-w'))||360));window.dispatchEvent(new Event('resize'))}
 grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',up);
 grip.addEventListener('dblclick',function(){setW(316);ls(K,'316')});
 grip.addEventListener('keydown',function(e){var c=parseInt(getComputedStyle(root).getPropertyValue('--sf-chat-w'))||360;
  if(e.key==='ArrowLeft'){setW(c+20);e.preventDefault()}else if(e.key==='ArrowRight'){setW(c-20);e.preventDefault()}});
 tab.onclick=function(){setMin(false)};
 /* collapse button in the panel header */
 var hd=document.getElementById('chh');
 if(hd){var b=document.createElement('button');b.type='button';b.className='btn';b.id='sf_chat_hide';b.title='Hide panel (Ctrl+J)';b.setAttribute('aria-label','Hide assistant panel');b.textContent='⇥';b.onclick=function(){setMin(true)};hd.appendChild(b)}
 addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.key==='j'||e.key==='J')){e.preventDefault();setMin(!main.classList.contains('sf-chat-min'))}});
 if(ls(KM)!=='0')setMin(true);
 setTimeout(function(){try{window.dispatchEvent(new Event('resize'))}catch(e){}},60);
 window.sfStep03={setW:setW,setMin:setMin};
}catch(e){}})();
;
/* JS#226 id=sf_s04_js (L28131-28151) */
(function(){try{
 function findBtn(re){var a=document.querySelectorAll('button');for(var i=0;i<a.length;i++){if(re.test((a[i].textContent||'').trim())&&a[i].offsetParent!==null&&!a[i].closest('#frame'))return a[i]}return null}
 function upgrade(){
  var e=document.querySelector('#frame .sfempty');if(!e||e.querySelector('.sf4'))return;
  var old=e.querySelector('button');if(old)old.style.display='none';
  var d=document.createElement('div');d.className='sf4';
  d.innerHTML='<h2>Start your presentation</h2><p>Pick how you want to begin. You can change anything later.</p><div class="row"></div>';
  var row=d.querySelector('.row');
  function add(label,fn,main){var b=document.createElement('button');b.type='button';b.textContent=label;if(main)b.className='main';b.onclick=fn;row.appendChild(b)}
  add('＋ Blank slide',function(){/* Step 6: add an empty slide straight away (#add opens the template gallery) */var a=document.getElementById('addb')||document.getElementById('add');a.click()},true);
  add('✦ Build with AI',function(){var c=document.getElementById('chi');if(window.sfStep03&&document.getElementById('main'))window.sfStep03.setMin(false);try{window.sfStep03.setMin(false)}catch(x){}if(c){c.focus();c.placeholder='e.g. Make a 10-slide pitch deck about…'}});
  add('🧩 Templates',function(){var b=findBtn(/templates/i);if(b)b.click()});
  add('📝 From outline',function(){var b=document.getElementById('outb');if(b)b.click()});
  e.appendChild(d);
 }
 var f=document.getElementById('frame');
 if(f){new MutationObserver(upgrade).observe(f,{childList:true,subtree:true});}
 setTimeout(upgrade,600);setTimeout(upgrade,2500);
}catch(e){}})();
;
/* JS#227 id=sf_s05_js (L28161-28186) */
(function(){try{
 var a=document.createElement('a');a.id='sf_skip';a.href='#frame';a.textContent='Skip to slide editor';
 a.onclick=function(e){e.preventDefault();var f=document.getElementById('frame');if(f){f.setAttribute('tabindex','-1');f.focus()}};
 document.body.insertBefore(a,document.body.firstChild);
 /* landmarks + names for controls that had none */
 var lm={header:'Toolbar',main:'Presentation editor',aside:null};
 for(var k in lm){var e=document.querySelector(k);if(e&&lm[k]&&!e.getAttribute('aria-label'))e.setAttribute('aria-label',lm[k])}
 var fr=document.getElementById('frame');if(fr&&!fr.getAttribute('aria-label')){fr.setAttribute('role','region');fr.setAttribute('aria-label','Slide canvas')}
 var tried=new WeakSet();/* Step 21: each control is examined once, and only newly added UI nodes are inspected */
 var SKIP_ANC='#grid,#side,#frame .slide,#pr,#srtg,#sf_cm_ov,#gal,#hlp,#sf_powers';
 function isSkipped(el){return !!(el.closest&&el.closest(SKIP_ANC))}
 function label(root){
  if(!root||(root.nodeType!==1&&root!==document))return 0;
  if(root!==document&&isSkipped(root))return 0;
  var n=0,sel='button:not([aria-label]),select:not([aria-label]),input:not([aria-label]):not([type=hidden]),textarea:not([aria-label])';
  var scope=root===document?document.querySelectorAll('header,#tools,#t2,#fmt,#sf_rb,#chat,#stagebox > :not(#frame),dialog[open]'):[root];
  scope.forEach(function(sc){
   var list=[];
   if(sc.matches&&sc.matches(sel))list.push(sc);
   if(sc.querySelectorAll)sc.querySelectorAll(sel).forEach(function(x){list.push(x)});
   for(var i=0;i<list.length;i++){
    var el=list[i];
    if(tried.has(el))continue;tried.add(el);
    if((el.classList&&el.classList.contains('tc'))||isSkipped(el))continue;
    var t=(el.tagName==='BUTTON'?(el.textContent||'').trim():'')||el.title||el.placeholder||el.name||'';
    if(!t&&el.id)t=el.id.replace(/[_-]/g,' ');
    if(/^[^\w]*$/.test(t)&&el.title)t=el.title;
    if(t&&!(el.labels&&el.labels.length)){el.setAttribute('aria-label',t.replace(/\s+/g,' ').slice(0,60));n++}
   }
  });
  return n}
 var qNodes=[];var pend=0;
 function flushNodes(){pend=0;var nodes=qNodes.splice(0,120);qNodes.length=0;for(var i=0;i<nodes.length;i++)label(nodes[i])}
 new MutationObserver(function(recs){
  for(var i=0;i<recs.length;i++){
   var tgt=recs[i].target;
   if(tgt&&tgt.nodeType===1&&isSkipped(tgt))continue;
   var ad=recs[i].addedNodes;
   for(var j=0;j<ad.length;j++){var nd=ad[j];if(nd.nodeType===1&&!isSkipped(nd))qNodes.push(nd)}
  }
  if(qNodes.length&&!pend)pend=setTimeout(flushNodes,500);
 }).observe(document.body,{childList:true,subtree:true});
 function run(){label(document)}
 setTimeout(run,600);
 /* dialogs announce themselves */
 document.querySelectorAll('dialog').forEach(function(d){if(!d.getAttribute('aria-label')){var h=d.querySelector('b,h2,h3');d.setAttribute('aria-label',h?h.textContent.trim().slice(0,50):'Dialog')}});
 window.sfStep05={label:label};
}catch(e){}})();
;
/* JS#228 id=sf_s06_js (L28207-28207) */
window.sfStep06=true;
;
/* JS#229 id=sf_s07_js (L28220-28241) */
(function(){try{
 var box=document.getElementById('stagebox'),root=document.documentElement,z=1;
 if(!box)return;
 function apply(v,keep){z=Math.max(.5,Math.min(3,Math.round(v*100)/100));root.style.setProperty('--sf-zoom',z);
  out.textContent=Math.round(z*100)+'%';
  try{fit()}catch(e){}try{window.dispatchEvent(new Event('resize'))}catch(e){}}
 var bar=document.createElement('div');bar.id='sf_s07_zoom';bar.setAttribute('role','group');bar.setAttribute('aria-label','Canvas zoom');
 var out=document.createElement('output');out.textContent='100%';
 function mk(t,l,fn){var b=document.createElement('button');b.type='button';b.textContent=t;b.title=l;b.setAttribute('aria-label',l);b.onclick=fn;return b}
 bar.appendChild(mk('−','Zoom out (Ctrl −)',function(){apply(z-.1)}));bar.appendChild(out);
 bar.appendChild(mk('+','Zoom in (Ctrl +)',function(){apply(z+.1)}));
 bar.appendChild(mk('Fit','Fit to window (Ctrl 0)',function(){apply(1);box.scrollTo(0,0)}));
 bar.appendChild(mk('1:1','Zoom to 150%',function(){apply(1.5)}));
 document.body.appendChild(bar);
 box.addEventListener('wheel',function(e){if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();apply(z+(e.deltaY<0?.1:-.1))},{passive:false});
 addEventListener('keydown',function(e){
  if(!(e.ctrlKey||e.metaKey)||e.altKey)return;var t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||(t&&t.isContentEditable))return;
  if(e.key==='='||e.key==='+'){e.preventDefault();apply(z+.1)}else if(e.key==='-'){e.preventDefault();apply(z-.1)}else if(e.key==='0'){e.preventDefault();apply(1)}});
 window.sfStep07={zoom:apply,get:function(){return z}};
}catch(e){}})();
;
/* JS#230 id=sf_s08_js (L28253-28278) */
(function(){try{
 var side=document.getElementById('side');if(!side)return;
 var m=document.createElement('div');m.id='sf_s08_menu';m.setAttribute('role','menu');document.body.appendChild(m);
 var items=[['＋ New slide after','add',''],['⧉ Duplicate','dup','Ctrl+D'],['↑ Move up','up',''],['↓ Move down','dn',''],null,['🗑 Delete','del','Del']];
 function build(){m.innerHTML='';items.forEach(function(it){
  if(!it){m.appendChild(document.createElement('hr'));return}
  var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');if(it[1]==='del')b.className='danger';
  b.innerHTML='<span>'+it[0]+'</span><kbd>'+it[2]+'</kbd>';
  b.onclick=function(){close();var t=document.getElementById(it[1]);if(t&&!t.disabled)t.click()};m.appendChild(b)})}
 function close(){m.classList.remove('on')}
 side.addEventListener('contextmenu',function(e){
  var it=e.target.closest('.item');if(!it)return;
  e.preventDefault();e.stopPropagation();
  var i=+it.dataset.i;if(typeof cur!=='undefined'&&cur!==i){try{go(i)}catch(x){it.click()}}
  build();m.classList.add('on');
  var w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.min(e.clientX,innerWidth-w-8)+'px';m.style.top=Math.min(e.clientY,innerHeight-h-8)+'px';
  var f=m.querySelector('button');if(f)f.focus();
 },true);
 document.addEventListener('click',function(e){if(!m.contains(e.target))close()});
 addEventListener('keydown',function(e){if(e.key==='Escape')close();
  if(m.classList.contains('on')&&(e.key==='ArrowDown'||e.key==='ArrowUp')){var b=[].slice.call(m.querySelectorAll('button')),i=b.indexOf(document.activeElement);i=(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length;b[i].focus();e.preventDefault()}});
 addEventListener('blur',close);side.addEventListener('scroll',close);
 window.sfStep08={close:close};
}catch(e){}})();
;
/* JS#231 id=sf_s09_js (L28294-28339) */
/* Step 09: real Find & Replace dialog (live matches, case / whole-word, jump to slide, undo) replacing the old pop-up prompts; Ctrl+F / Ctrl+H open it */
(function(){try{
 var d=document.createElement('dialog');d.id='sf_s09';d.setAttribute('aria-label','Find and replace');
 d.innerHTML='<h3>Find &amp; replace</h3><div class="r"><input type="text" id="sf9f" placeholder="Find…" aria-label="Find"></div><div class="r"><input type="text" id="sf9r" placeholder="Replace with…" aria-label="Replace with"></div>'+
 '<div class="r"><label><input type="checkbox" id="sf9c"> Match case</label><label><input type="checkbox" id="sf9w"> Whole word</label><label><input type="checkbox" id="sf9n" checked> Include speaker notes</label></div>'+
 '<div class="cnt" id="sf9cnt" aria-live="polite"></div><div class="res" id="sf9res" hidden></div>'+
 '<div class="r" style="justify-content:flex-end;margin-top:10px"><button class="btn" type="button" id="sf9x">Close</button><button class="btn p" type="button" id="sf9go">Replace all</button></div>';
 document.body.appendChild(d);
 var $=function(i){return document.getElementById(i)};
 function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
 function he(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
 function rx(){var f=$('sf9f').value;if(!f)return null;var src=esc(f);if($('sf9w').checked)src='\\b'+src+'\\b';return new RegExp(src,$('sf9c').checked?'g':'gi')}
 function texts(h){var w=document.createElement('div');w.innerHTML=h;var tw=document.createTreeWalker(w,NodeFilter.SHOW_TEXT),a=[];while(tw.nextNode()){var n=tw.currentNode;if(!/^(STYLE|SCRIPT)$/.test(n.parentNode.tagName))a.push(n)}return{root:w,nodes:a}}
 function scan(){
  var re=rx(),res=$('sf9res'),cnt=$('sf9cnt');res.innerHTML='';
  if(!re){cnt.textContent='';res.hidden=true;return 0}
  var total=0,rows=[];
  deck.slides.forEach(function(s,i){var t=texts(s.h),line='';t.nodes.forEach(function(n){var m=n.textContent.match(re);if(m){total+=m.length;if(!line)line=n.textContent}});
   if($('sf9n').checked&&s.n){var m2=s.n.match(re);if(m2){total+=m2.length;if(!line)line='(notes) '+s.n}}
   if(line)rows.push([i,line])});
  cnt.textContent=total?total+' match'+(total>1?'es':'')+' on '+rows.length+' slide'+(rows.length>1?'s':''):'No matches';
  res.hidden=!rows.length;
  rows.slice(0,60).forEach(function(r){var b=document.createElement('button');b.type='button';
   var txt=r[1].trim().slice(0,110);b.innerHTML='<b>Slide '+(r[0]+1)+'</b>'+he(txt).replace(new RegExp(he(esc($('sf9f').value)),$('sf9c').checked?'g':'gi'),function(x){return '<mark>'+x+'</mark>'});
   b.onclick=function(){try{go(r[0])}catch(e){}};res.appendChild(b)});
  return total}
 ['sf9f','sf9c','sf9w','sf9n'].forEach(function(i){$(i).addEventListener('input',scan);$(i).addEventListener('change',scan)});
 $('sf9x').onclick=function(){d.close()};
 $('sf9go').onclick=function(){
  var re=rx();if(!re)return;var snap=deck.slides.map(function(s){return{h:s.h,n:s.n}}),rep=$('sf9r').value,n=0;
  if(typeof hpush==='function')hpush(true);
  deck.slides.forEach(function(s){var t=texts(s.h);t.nodes.forEach(function(x){x.textContent=x.textContent.replace(re,function(){n++;return rep})});s.h=t.root.innerHTML;
   if($('sf9n').checked&&s.n)s.n=s.n.replace(re,function(){n++;return rep})});
  if(!n){$('sf9cnt').textContent='Nothing to replace';return}
  if(typeof hpush==='function')hpush(true);
  try{render()}catch(e){}scan();
  var msg=n+' replaced. ';var c=$('sf9cnt');c.textContent=msg;var u=document.createElement('button');u.className='btn';u.type='button';u.textContent='Undo';
  u.onclick=function(){snap.forEach(function(o,i){if(deck.slides[i]){deck.slides[i].h=o.h;deck.slides[i].n=o.n}});try{render()}catch(e){}scan();c.textContent='Restored.'};c.appendChild(u)};
 function open(){if(!d.open)d.showModal();var f=$('sf9f');try{var sel=getSelection().toString();if(sel&&sel.length<80&&!f.value)f.value=sel}catch(e){}f.focus();f.select();scan()}
 var b=$('farb');if(b){b.onclick=open;b.title='Find and replace (Ctrl+F or Ctrl+H)'}
 addEventListener('keydown',function(e){
  if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;var k=(e.key||'').toLowerCase();if(k!=='f'&&k!=='h')return;
  var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable)&&!d.open)return;
  e.preventDefault();open()},true);
 window.sfStep09={open:open,scan:scan};
}catch(e){console.error('step09',e)}})();
;
/* JS#232 id=sf_s10_js (L28347-28368) */
/* Step 10: clearer status bar: slide x of y, words on slide, notes words, whole-deck speaking time */
(function(){try{
 var anchor=document.getElementById('nsec');if(!anchor)return;
 var el=document.createElement('div');el.id='sf_s10';el.setAttribute('role','status');anchor.after(el);
 function words(h){var d=document.createElement('div');d.innerHTML=h||'';d.querySelectorAll('style,script').forEach(function(x){x.remove()});return(d.textContent.match(/\S+/g)||[]).length}
 var t=0;
 function upd(){t=0;try{
  var n=deck.slides.length,i=(typeof cur==='number'?cur:0),s=deck.slides[i]||{},sw=words(s.h),nw=((s.n||'').match(/\S+/g)||[]).length;
  var talk=0;deck.slides.forEach(function(x){var nn=((x.n||'').match(/\S+/g)||[]).length;talk+=nn>0?nn:Math.round(words(x.h)*.6)});
  var min=talk/130,mm=min<1?'<1':Math.round(min);
  var tgt=el.querySelector('.sf13info');if(!tgt){tgt=document.createElement('div');tgt.className='sf13info';el.insertBefore(tgt,el.firstChild)}
  tgt.innerHTML='<span>Slide <b>'+(i+1)+'</b> of '+n+'</span><span>'+sw+' words on slide</span><span>'+nw+' in notes</span><span title="About 130 words a minute, using speaker notes where you wrote them">⏱ ~'+mm+' min to present</span>'+(sw>90?'<span class="warn">Dense slide: consider splitting</span>':'');
 }catch(e){}}
 function sched(){if(t)return;t=setTimeout(upd,120)}
 var fr=document.getElementById('frame'),nt=document.getElementById('notes');
 if(fr)new MutationObserver(sched).observe(fr,{childList:true,subtree:true,characterData:true});
 if(nt)nt.addEventListener('input',sched);
 var sd=document.getElementById('side');if(sd)new MutationObserver(sched).observe(sd,{childList:true});
 document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('#frame'))sched()});
 setTimeout(upd,500);setTimeout(upd,2500);window.sfStep10={update:upd};
}catch(e){console.error('step10',e)}})();
;
/* JS#233 id=sf_s11_js (L28373-28397) */
/* Step 11: keyboard navigation in the slide list (Up/Down, Home/End, Enter, Ctrl+Up/Down moves) and the current thumbnail always scrolls into view */
(function(){try{
 var side=document.getElementById('side');if(!side)return;
 var pend=null,pt=0;
 function items(){return[].slice.call(side.querySelectorAll('.item'))}
 function focusItem(i){var a=items();i=Math.max(0,Math.min(a.length-1,i));pend=i;clearTimeout(pt);pt=setTimeout(function(){pend=null},400);var it=a[i];if(!it)return;try{go(i)}catch(e){it.click()}
  setTimeout(function(){var b=items()[i];if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',behavior:'smooth'})}},60)}
 document.addEventListener('keydown',function(e){
  var it=e.target.closest&&e.target.closest('#side .item');if(!it&&pend==null)return;
  var i=(pend!=null?pend:+it.dataset.i),k=e.key;
  if(e.ctrlKey||e.metaKey){if(k==='ArrowUp'||k==='ArrowDown'){var b=document.getElementById(k==='ArrowUp'?'up':'dn');if(b&&!b.disabled){e.preventDefault();b.click();setTimeout(function(){focusItem(i+(k==='ArrowUp'?-1:1))},80)}}return}
  if(e.altKey||e.shiftKey)return;
  if(k==='ArrowDown'||k==='ArrowRight'){e.preventDefault();focusItem(i+1)}
  else if(k==='ArrowUp'||k==='ArrowLeft'){e.preventDefault();focusItem(i-1)}
  else if(k==='Home'){e.preventDefault();focusItem(0)}
  else if(k==='End'){e.preventDefault();focusItem(items().length-1)}
  else if(k==='Enter'||k===' '){e.preventDefault();try{go(i)}catch(x){}var f=document.getElementById('frame');if(f){f.setAttribute('tabindex','-1');f.focus()}}
 });
 /* keep the active slide in view when navigating from anywhere */
 function reveal(){var on=side.querySelector('.item.on');if(on){var r=on.getBoundingClientRect(),s=side.getBoundingClientRect();if(r.top<s.top||r.bottom>s.bottom||r.left<s.left||r.right>s.right)on.scrollIntoView({block:'nearest',inline:'nearest'})}}
 new MutationObserver(function(){setTimeout(reveal,30)}).observe(side,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
 window.sfStep11={reveal:reveal};
}catch(e){console.error('step11',e)}})();
;
/* JS#234 id=sf_s13_js (L28415-28432) */
(function(){try{
 var el=document.getElementById('sf_s10'),bar=document.getElementById('sf_s07_zoom');
 if(el&&bar){
  var info=el.querySelector('.sf13info')||document.createElement('div');info.className='sf13info';
  /* keep .sf13info at start, keep #sfv4_views and #sf_s07_zoom untouched */
  function fold(){var kids=[].slice.call(el.childNodes).filter(function(n){return n!==bar&&n!==info&&!(n.id&&/^(sfv4_views|sf_side_tog|sf_s07_zoom|sf_zoom_bar)$/.test(n.id))});
   if(kids.length){info.innerHTML='';kids.forEach(function(n){info.appendChild(n)})}
   if(el.firstChild!==info){var tog=document.getElementById('sf_side_tog');if(tog&&tog.parentElement===el){if(el.firstChild!==tog)el.insertBefore(tog,el.firstChild);if(tog.nextSibling!==info)el.insertBefore(info,tog.nextSibling)}else el.insertBefore(info,el.firstChild)}if(bar.parentElement!==el)el.appendChild(bar)}
  if(info.parentElement!==el)el.insertBefore(info,el.firstChild);el.appendChild(bar);
  new MutationObserver(function(){fold()}).observe(el,{childList:true});fold();
 }
 /* tips fade out by themselves after 9s (errors stay until dismissed) */
 var t=document.getElementById('sftoast');
 if(t)new MutationObserver(function(){[].forEach.call(t.querySelectorAll('.sfti:not(.err):not([data-sf13])'),function(i){i.setAttribute('data-sf13','1');setTimeout(function(){var b=i.querySelector('button');if(b)b.click();else i.remove()},4200)})}).observe(t,{childList:true,subtree:true});
 window.sfStep13=true;
}catch(e){console.error('step13',e)}})();
;
/* JS#235 id=sf_s14_js (L28440-28440) */
window.sfStep14=true;
;
/* JS#236 id=sf_s15_js (L28442-28452) */
/* Step 15: BUG FIX. Power Studio read the deck through window.deck / window.cur, but the editor keeps them as page-level variables that are not on window,
   so ~50 Power Studio actions (health score, executive summary, charts, translate, export, tone, polish…) silently did nothing. They are now linked. */
(function(){try{
 function link(name,get,set){try{var d=Object.getOwnPropertyDescriptor(window,name);if(d&&(d.get||('value' in d&&d.value!==undefined)))return;
  Object.defineProperty(window,name,{get:get,set:set,configurable:true})}catch(e){}}
 link('deck',function(){return deck},function(v){try{deck=v}catch(e){}});
 link('cur',function(){return cur},function(v){try{cur=v}catch(e){}});
 window.sfStep15=true;
}catch(e){console.error('step15',e)}})();
;
/* JS#237 id=sf_s16_js (L28454-28462) */
/* Step 16: Power Studio's "Standalone HTML" export was a bare 2 KB page that lost the theme, animations, transitions and hidden-slide settings (and End/Home did nothing).
   It now uses the editor's own full web export, which keeps all of those. */
(function(){try{
 var ps=window.sfPowerSuite;if(!ps)return;
 ps.exportStandaloneHTML=function(){var b=document.getElementById('web');if(b)b.click();else alert('Web export is not available.')};
 window.sfStep16=true;
}catch(e){console.error('step16',e)}})();
;
/* JS#238 id=sf_s17_js (L28464-28480) */
/* Step 17: the Power Studio docs said T = teleprompter and W = whiteout, but the editor already uses T for the clock and W for the white screen,
   so the teleprompter key never fired. Teleprompter is now Shift+T while presenting; docs and HUD tooltips updated to match. */
(function(){try{
 function docs(){
  document.querySelectorAll('#sf_powers .sf-hud-table tr').forEach(function(tr){var k=tr.querySelector('kbd'),td=tr.children[1];
   if(k&&td&&k.textContent.trim()==='T'&&/Teleprompter/i.test(td.textContent)){k.textContent='Shift + T'}
   if(k&&td&&k.textContent.trim()==='W'){td.textContent='White screen (toggle)'}
   if(k&&td&&/^B/.test(k.textContent.trim())&&/Blank/i.test(td.textContent)){td.textContent='Blank (black) screen'}});
  document.querySelectorAll('#sf_powers .sf-kbd-tag b').forEach(function(b){if(b.textContent.trim()==='T')b.textContent='Shift+T'});
  var hb=document.getElementById('sf_hb_tp');if(hb)hb.title='Teleprompter (Shift+T)';
 }
 docs();setTimeout(docs,1500);
 var d=document.getElementById('sf_powers');if(d)new MutationObserver(docs).observe(d,{attributes:true,attributeFilter:['open']});
 window.sfStep17=true;
}catch(e){console.error('step17',e)}})();
;
/* JS#239 id=sf_s18_header (L28499-28539) */
(function(){try{
 if(window.sfHeaderFit)return;
 var H=document.querySelector('header');if(!H)return;
 /* lowest priority first: fold overflow items cleanly into ⋯ More so ⋯ More & Present never clip */
 var ORDER=['sfwikibtn','sfaiimgbtn','sfwebbtn','sf_powers_btn','sfprobtn','t50b','sf_manage_tpl_btn','sf_save_tpl_btn','srb','aub','sf_qat_bar','tr','theme','sftools','mode','sfagbtn'];
 var more=document.createElement('div');more.id='sf_hmore';
 var mb=document.createElement('button');mb.className='btn';mb.type='button';mb.id='sf_hmore_btn';mb.textContent='⋯ More';mb.setAttribute('aria-haspopup','true');mb.setAttribute('aria-expanded','false');mb.title='More tools';
 more.appendChild(mb);
 var menu=document.createElement('div');menu.id='sf_hmenu';menu.setAttribute('role','menu');document.body.appendChild(menu);
 var play=document.getElementById('play');
 if(play)H.insertBefore(more,play);else H.appendChild(more);
 var busy=0,hidden=[];
 function visW(){var w=0,n=0,cs=getComputedStyle(H),gap=parseFloat(cs.columnGap)||8;
  for(var i=0;i<H.children.length;i++){var c=H.children[i];if(c.id==='name')continue;var r=c.getBoundingClientRect();if(r.width>0&&c.tagName!=='SCRIPT'){w+=r.width;n++}}
  return w+gap*(n)+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)}
 function fit(){busy=0;
  if(window.innerWidth<=700){hidden.forEach(function(e){e.classList.remove('sf-hid')});hidden=[];more.classList.remove('on');return}
  hidden.forEach(function(e){e.classList.remove('sf-hid')});hidden=[];more.classList.add('on');
  var nm=document.getElementById('name');
  var nmMin=nm?(parseFloat(getComputedStyle(nm).minWidth)||140):0;
  var avail=H.clientWidth-6;
  var k=0;
  function over(){return visW()+nmMin>avail||H.scrollWidth>H.clientWidth+1}
  while(over()&&k<ORDER.length){var e=document.getElementById(ORDER[k++]);if(e&&e.getBoundingClientRect().width>0){e.classList.add('sf-hid');hidden.push(e)}}
  if(!hidden.length)more.classList.remove('on');
 }
 function sched(){if(!busy){busy=1;requestAnimationFrame(fit)}}
 function build(){menu.innerHTML='';hidden.forEach(function(e){var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=(e.textContent||e.title||'').trim().replace(/\s+/g,' ');b.onclick=function(ev){ev.stopPropagation();close();try{e.click()}catch(x){}};menu.appendChild(b)})}
 function close(){menu.classList.remove('on');mb.setAttribute('aria-expanded','false')}
 mb.addEventListener('click',function(ev){ev.stopPropagation();if(menu.classList.contains('on')){close();return}build();var r=mb.getBoundingClientRect();menu.style.top=(r.bottom+6)+'px';menu.style.right=Math.max(8,innerWidth-r.right)+'px';menu.style.left='auto';menu.classList.add('on');mb.setAttribute('aria-expanded','true');var f=menu.querySelector('button');if(f)f.focus()});
 document.addEventListener('click',function(e){if(!menu.contains(e.target))close()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 window.addEventListener('resize',sched);
 if(window.ResizeObserver)new ResizeObserver(sched).observe(H);
 /* late add-on buttons appear after load: refit when the header's children change */
 new MutationObserver(sched).observe(H,{childList:true});
 setTimeout(fit,0);setTimeout(fit,1500);setTimeout(fit,4000);
 window.sfHeaderFit={refit:fit,hidden:function(){return hidden.map(function(e){return e.id})}};
}catch(e){try{console.error('step18',e)}catch(_){}}})();
;
/* JS#240 id=sf_s19_layout (L28554-28571) */
(function(){try{
 if(window.sfLayoutFix)return;
 var fab=function(){return document.getElementById('sfaifab')};
 function place(){var f=fab(),chat=document.getElementById('chat'),work=document.getElementById('work');if(!f)return;
  var cw=chat?chat.getBoundingClientRect().width:0;
  if(innerWidth>900&&cw>40&&work){var wr=work.getBoundingClientRect();f.style.right=Math.max(8,innerWidth-wr.right+12)+'px';f.style.bottom='108px'}
  else{f.style.right='12px';f.style.bottom='82px'}}
 var t=0;function sched(){clearTimeout(t);t=setTimeout(place,60)}
 addEventListener('resize',sched);
 var chat=document.getElementById('chat');if(window.ResizeObserver&&chat)new ResizeObserver(sched).observe(chat);
 setTimeout(place,500);setTimeout(place,2500);
 /* wheel over the tool row scrolls it sideways */
 var tl=document.getElementById('tools');
 if(tl)tl.addEventListener('wheel',function(e){if(tl.scrollWidth>tl.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){tl.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 window.sfLayoutFix={place:place};
}catch(e){try{console.error('step19',e)}catch(_){}}})();
;
/* JS#241 id=sf_s20_a11y (L28573-28615) */
/* Step 20 · accessibility semantics: wrong/blank dialog names fixed, emoji removed from spoken labels, current slide announced, toggles report their state, duplicate skip links removed, main regions named */
(function(){try{
 if(window.sfA11y)return;
 var EMO=/[←-⯿\u{1F000}-\u{1FFFF}️‍]+/gu;
 var q=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
 function clean(t){return String(t||'').replace(EMO,'').replace(/\s+/g,' ').trim()}
 function fixDialogs(){q('dialog,[role=dialog]').forEach(function(d){
  var cur=d.getAttribute('aria-label'),by=d.getAttribute('aria-labelledby');if(by)return;
  var h=d.querySelector('h1,h2,h3,h4,b,strong,.ttl,.hd');var ht=h?clean(h.textContent):'';
  var name=clean(cur);
  if(d.id==='sf_powers')name='Power Studio';
  else if(!name||/^dialog$/i.test(name)){var NM={cp:'Command palette',ssd:'Search all slides',gt:'Go to slide',ins:'Inspector',sfxdlg:'Extra tools'};var inp=d.querySelector('input[aria-label]');name=ht||NM[d.id]||(inp&&clean(inp.getAttribute('aria-label')))||'Dialog'}
  if(name!==cur){d.setAttribute('aria-label',name)}
  if(d.tagName==='DIALOG'&&!d.getAttribute('role'))d.setAttribute('role','dialog');
 })}
 function skip(){var s=q('a.sf-skip,a#sfskip,a#sf_skip');for(var i=1;i<s.length;i++)s[i].remove()}
 function cur(){var sd=document.getElementById('side');if(!sd)return;q('.item',sd).forEach(function(e){if(e.classList.contains('on'))e.setAttribute('aria-current','true');else e.removeAttribute('aria-current')})}
 function toggles(){
  /* Step 1: write only when the value changed - an unconditional write re-fired this very observer ~80x/second while idle */
  var m=document.getElementById('mode');if(m){var on=/Light/i.test(m.textContent)?'true':'false';if(m.getAttribute('aria-pressed')!==on)m.setAttribute('aria-pressed',on)}
  var f=document.getElementById('fmtb');if(f){var fp=f.classList.contains('p')?'true':'false';if(f.getAttribute('aria-pressed')!==fp)f.setAttribute('aria-pressed',fp)}
 }
 var _a11yT=new WeakSet();
 function regions(){
  var t=document.getElementById('tools');if(t){t.setAttribute('role','toolbar');t.setAttribute('aria-label','Editing tools');t.setAttribute('aria-orientation','horizontal')}
  var w=document.getElementById('work');if(w&&!w.getAttribute('aria-label'))w.setAttribute('aria-label','Workspace');
  var lg=document.querySelector('header .logo');if(lg&&!lg.getAttribute('role')){lg.setAttribute('role','heading');lg.setAttribute('aria-level','1')}
  var h=document.querySelector('header');if(h&&!h.getAttribute('aria-label'))h.setAttribute('aria-label','Presentation controls');
  var n=document.getElementById('notes');if(n&&!n.getAttribute('aria-label'))n.setAttribute('aria-label','Speaker notes for this slide');
  /* spoken labels without emoji (visible text unchanged) - skip slide/gallery DOM */
  q('[aria-label]').forEach(function(e){
   if(_a11yT.has(e))return;_a11yT.add(e);
   if(e.closest&&e.closest('#grid,#side,#frame .slide,#pr,#srtg'))return;
   var a=e.getAttribute('aria-label');if(EMO.test(a)){EMO.lastIndex=0;var c=clean(a);if(c)e.setAttribute('aria-label',c)}EMO.lastIndex=0;
  });
 }
 function run(){fixDialogs();skip();cur();toggles();regions()}
 var t=0;function sched(){clearTimeout(t);t=setTimeout(run,150)}
 var side=document.getElementById('side');
 if(side)new MutationObserver(function(){cur()}).observe(side,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
 var m=document.getElementById('mode');if(m)new MutationObserver(toggles).observe(m,{childList:true,characterData:true,subtree:true,attributes:true});
 document.addEventListener('click',function(){setTimeout(toggles,0)},true);
 run();setTimeout(run,1500);
 new MutationObserver(function(recs){
  for(var i=0;i<recs.length;i++){
   var ad=recs[i].addedNodes;
   for(var j=0;j<ad.length;j++){var nd=ad[j];if(nd.nodeType===1&&(nd.tagName==='DIALOG'||nd.getAttribute('role')==='dialog'||/^(HEADER|MAIN|ASIDE)$/.test(nd.tagName))){sched();return}}
  }
 }).observe(document.body,{childList:true});
 window.sfA11y={run:run};
}catch(e){try{console.error('step20',e)}catch(_){}}})();
