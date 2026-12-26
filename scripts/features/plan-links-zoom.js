;
/* JS#268 id=sf_p06_js (L29648-29791) */
(function(){try{
 if(window.sfLinks||!window.sfPlan)return;
 var OK=/^(https?:|mailto:|tel:)/i;
 function $(s,r){return (r||document).querySelector(s)}
 function slideEl(){return $('#frame .slide')}
 function selNow(){try{return typeof sel!=='undefined'?sel:null}catch(e){return null}}
 function nSlides(){try{return deck.slides.length}catch(e){return 0}}
 function titleOf(h){var d=document.createElement('div');d.innerHTML=h||'';var t=d.querySelector('h1,h2,h3');return ((t||d).textContent||'').replace(/\s+/g,' ').trim().slice(0,38)}
 function commitSafe(){try{commit()}catch(e){}}
 function say(m){sfPlan.toast(m)}
 /* ---- normalise what the person typed into a safe link ---- */
 function makeUrl(kind,v,v2){
  v=(v||'').trim();
  if(kind==='web'){if(!v)return{err:'Type the web address first.'};if(!OK.test(v)){if(/^[a-z][a-z0-9+.-]*:/i.test(v))return{err:'Only http(s), mailto and tel links are allowed.'};v='https://'+v.replace(/^\/+/,'')}
   if(/^https?:\/\/$/i.test(v)||!/^https?:\/\/[^\s/]+\.[^\s/]+|^https?:\/\/localhost/i.test(v))return{err:'That does not look like a web address (example: www.school.edu).'};return{url:v}}
  if(kind==='mail'){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return{err:'Type a valid email address.'};var s=(v2||'').trim();return{url:'mailto:'+v+(s?'?subject='+encodeURIComponent(s):'')}}
  if(kind==='tel'){var d=v.replace(/[^\d+]/g,'');if(d.replace(/\D/g,'').length<5)return{err:'Type a phone number (at least 5 digits).'};return{url:'tel:'+d}}
  return{err:'Choose a link type.'}}
 /* ---- describe / read an existing link ---- */
 function readLink(el){
  var g=el.getAttribute('data-goto');if(g===null)g=el.getAttribute('data-go');
  if(g!==null){var n=parseInt(g,10);if(n===0)return{kind:'back',text:'Back to the previous slide'};
   var ok=n>=1&&n<=nSlides();return{kind:'slide',n:n,bad:!ok,text:ok?'Slide '+n+' · '+(titleOf(deck.slides[n-1].h)||'untitled'):'Slide '+n+' (does not exist)'}}
  var u=(el.getAttribute('data-href')||el.getAttribute('href')||'').trim();
  if(/^mailto:/i.test(u)){var m=u.slice(7).split('?');return{kind:'mail',v:m[0],v2:(/subject=([^&]*)/i.exec(m[1]||'')||[])[1]?decodeURIComponent(/subject=([^&]*)/i.exec(m[1])[1]):'',text:'✉ '+m[0]}}
  if(/^tel:/i.test(u))return{kind:'tel',v:u.slice(4),text:'☎ '+u.slice(4)};
  if(/^https?:/i.test(u))return{kind:'web',v:u,text:u.replace(/^https?:\/\//i,'')};
  return{kind:'bad',bad:true,text:u?'Not allowed: '+u.slice(0,30):'Empty link'}}
 function linkEls(root){return [].filter.call(root.querySelectorAll('a[href],[data-href],[data-go],[data-goto]'),function(n){return !n.closest('.ftr')})}
 /* ---- remove ---- */
 function unwrap(a){var p=a.parentNode;if(!p)return;while(a.firstChild)p.insertBefore(a.firstChild,a);p.removeChild(a)}
 function removeLink(el){
  if(el.tagName==='A'){unwrap(el)}
  else{['data-href','data-goto','data-go','data-sfl'].forEach(function(k){el.removeAttribute(k)});if(!el.getAttribute('style'))el.removeAttribute('style')}
  commitSafe()}
 /* ---- put a link on an object ---- */
 function setObject(el,kind,url,n){
  ['data-href','data-goto','data-go'].forEach(function(k){el.removeAttribute(k)});
  el.setAttribute('data-sfl','1');
  if(kind==='slide'){el.setAttribute('data-goto',String(n));el.setAttribute('data-go',String(n))}
  else if(kind==='back'){el.setAttribute('data-go','0')}
  else el.setAttribute('data-href',url);
  commitSafe()}
 /* ---- put a link on (or update) text ---- */
 function styleAnchor(a,kind,url,n){
  ['href','data-go','data-goto','target','rel'].forEach(function(k){a.removeAttribute(k)});
  a.setAttribute('data-sfl','1');
  if(kind==='slide'){a.setAttribute('href','#');a.setAttribute('data-go',String(n))}
  else if(kind==='back'){a.setAttribute('href','#');a.setAttribute('data-go','0')}
  else{a.setAttribute('href',url);if(/^https?:/i.test(url)){a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer')}}
  a.style.color='var(--ac,#60a5fa)';a.style.textDecoration='underline'}
 function setText(range,existing,kind,url,n){
  if(existing){styleAnchor(existing,kind,url,n);commitSafe();return true}
  var s=getSelection(),host=range.commonAncestorContainer;host=host.nodeType===1?host:host.parentElement;
  var ed=host&&host.closest&&host.closest('[contenteditable="true"],[contenteditable=""]');
  if(ed&&ed.focus)ed.focus();
  s.removeAllRanges();s.addRange(range);
  var marker='https://sf-link.invalid/'+Date.now();
  document.execCommand('createLink',false,marker);
  var sl=slideEl(),hit=0;
  if(sl)[].forEach.call(sl.querySelectorAll('a[href^="https://sf-link.invalid/"]'),function(a){hit++;styleAnchor(a,kind,url,n)});
  if(hit)commitSafe();return hit>0}
 /* ---- what is the person pointing at? ---- */
 function context(){
  var sl=slideEl(),s=getSelection(),ctx={mode:null};if(!sl)return ctx;
  if(s&&s.rangeCount&&s.anchorNode&&sl.contains(s.anchorNode)){
   var r=s.getRangeAt(0),st=r.startContainer;st=st.nodeType===1?st:st.parentElement;
   var a=st&&st.closest&&st.closest('a[href],a[data-go]');
   if(a&&sl.contains(a)){ctx={mode:'text',range:r.cloneRange(),anchor:a,label:(a.textContent||'').trim().slice(0,40)};return ctx}
   if(!s.isCollapsed&&!/^(IMG|TABLE)$/i.test((st||{}).tagName||'')){ctx={mode:'text',range:r.cloneRange(),anchor:null,label:String(s).replace(/\s+/g,' ').trim().slice(0,40)};if(ctx.label)return ctx}}
  var o=selNow();
  if(o&&o.isConnected&&sl.contains(o)&&o!==sl){var ex=o.matches('[data-href],[data-go],[data-goto]')?o:null;ctx={mode:'object',el:o,label:(o.textContent||'').replace(/\s+/g,' ').trim().slice(0,40)||o.tagName.toLowerCase()}}
  return ctx}
 var ui=sfPlan.add('sf_p06','🔗 Links','Links on text and objects: web, email, phone, jump to a slide',function(p,close){
  p.classList.add('sfp-lk');
  var ctx=context(),cur0=null;
  if(ctx.mode==='text'&&ctx.anchor)cur0=readLink(ctx.anchor);
  else if(ctx.mode==='object'&&ctx.el.matches('[data-href],[data-go],[data-goto]'))cur0=readLink(ctx.el);
  var h='<h4>Links</h4>';
  if(!ctx.mode)h+='<div class="ctx">Select some text, or click a picture, shape or text box on the slide, then add a link. The links already on this slide are listed below.</div>';
  else h+='<div class="ctx">'+(ctx.mode==='text'?(ctx.anchor?'Editing the link on the text':'Link for the selected text')+': “'+esc(ctx.label)+'”':'Link for the selected object: “'+esc(ctx.label)+'”')+'</div>';
  if(ctx.mode){
   h+='<label for="sf_lk_k">Link to</label><select id="sf_lk_k"><option value="web">A web page</option><option value="mail">An email address</option><option value="tel">A phone number</option><option value="slide">Another slide in this deck</option><option value="back">Back to the slide I came from</option></select>'+
    '<div id="sf_lk_f"></div><div class="rw"><button type="button" class="pri" id="sf_lk_ok">'+(cur0?'Update link':'Add link')+'</button>'+(cur0?'<button type="button" id="sf_lk_rm">Remove link</button>':'')+'</div><div id="sf_lk_e" role="alert" style="color:#dc2626;font-size:13px;min-height:16px;margin:2px"></div>'}
  p.insertAdjacentHTML('beforeend',h);
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  /* fields change with the link type */
  var K=$('#sf_lk_k',p),F=$('#sf_lk_f',p),E=$('#sf_lk_e',p);
  function fields(){
   var k=K.value,pre=cur0&&cur0.kind===k?cur0:{};
   if(k==='web')F.innerHTML='<label for="sf_lk_a">Web address</label><input type="url" id="sf_lk_a" placeholder="www.example.com" value="'+esc(pre.v||'')+'" autocomplete="off">';
   else if(k==='mail')F.innerHTML='<label for="sf_lk_a">Email address</label><input type="email" id="sf_lk_a" placeholder="name@school.edu" value="'+esc(pre.v||'')+'" autocomplete="off"><label for="sf_lk_b">Subject (optional)</label><input type="text" id="sf_lk_b" value="'+esc(pre.v2||'')+'">';
   else if(k==='tel')F.innerHTML='<label for="sf_lk_a">Phone number</label><input type="tel" id="sf_lk_a" placeholder="+91 98765 43210" value="'+esc(pre.v||'')+'" autocomplete="off">';
   else if(k==='slide'){var o='';for(var i=0;i<nSlides();i++)o+='<option value="'+(i+1)+'"'+(pre.n===i+1?' selected':'')+'>'+(i+1)+' · '+esc(titleOf(deck.slides[i].h)||'untitled')+'</option>';F.innerHTML='<label for="sf_lk_a">Slide to jump to</label><select id="sf_lk_a">'+o+'</select>'}
   else F.innerHTML='<div class="ctx" style="margin-top:8px">In the slide show, clicking jumps back to the slide you were on before.</div>';
   var a=$('#sf_lk_a',p);if(a&&a.tagName==='INPUT'){a.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();doOk()}})}
   var b=$('#sf_lk_b',p);if(b)b.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();doOk()}});
   E.textContent=''}
  if(ctx.mode){
   if(cur0&&cur0.kind&&cur0.kind!=='bad')K.value=cur0.kind;
   K.addEventListener('change',fields);fields();
   function doOk(){
    var k=K.value,a=$('#sf_lk_a',p),b=$('#sf_lk_b',p),url=null,n=null;
    if(k==='slide'){n=parseInt(a.value,10);if(!(n>=1&&n<=nSlides())){E.textContent='Pick a slide from the list.';return}}
    else if(k!=='back'){var r=makeUrl(k,a&&a.value,b&&b.value);if(r.err){E.textContent=r.err;if(a)a.focus();return}url=r.url}
    var okk=ctx.mode==='text'?setText(ctx.range,ctx.anchor,k,url,n):(setObject(ctx.el,k,url,n),true);
    if(okk){say(cur0?'Link updated':'Link added');close()}else E.textContent='Could not add the link here. Select the text inside a text box first.'}
   $('#sf_lk_ok',p).addEventListener('click',doOk);
   var rm=$('#sf_lk_rm',p);if(rm)rm.addEventListener('click',function(){removeLink(ctx.mode==='text'?ctx.anchor:ctx.el);say('Link removed');close()});
   setTimeout(function(){var a=$('#sf_lk_a',p);if(a)a.focus()},30)}
  /* links on this slide */
  var sl=slideEl(),L=sl?linkEls(sl):[];
  p.insertAdjacentHTML('beforeend','<h5>Links on this slide ('+L.length+')</h5>');
  var box=document.createElement('div');p.appendChild(box);
  function drawList(){box.innerHTML='';var sl2=slideEl(),L2=sl2?linkEls(sl2):[];
   if(!L2.length){box.innerHTML='<div class="lr"><span>No links yet.</span></div>';return}
   L2.forEach(function(el){var d=readLink(el),row=document.createElement('div');row.className='lr';
    var lab=(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,24)||(el.tagName.toLowerCase()==='img'?'picture':'object');
    row.innerHTML='<span'+(d.bad?' class="bad"':'')+' title="'+esc(d.text)+'">'+esc(lab)+' → '+esc(d.text)+'</span>';
    var t=document.createElement('button');t.type='button';t.textContent='Remove';t.setAttribute('aria-label','Remove link from '+lab);
    t.onclick=function(e){e.stopPropagation();removeLink(el);drawList();say('Link removed')};row.appendChild(t);box.appendChild(row)})}
  drawList();
  /* whole-deck check */
  var cb=document.createElement('div');cb.className='rw';cb.innerHTML='<button type="button" id="sf_lk_chk">Check every slide for broken links</button>';p.appendChild(cb);
  var res=document.createElement('div');p.appendChild(res);
  $('#sf_lk_chk',p).addEventListener('click',function(){
   var bad=checkDeck();res.innerHTML='';
   if(!bad.length){res.innerHTML='<div class="ctx">All links look fine across '+nSlides()+' slides.</div>';return}
   res.insertAdjacentHTML('beforeend','<h5>'+bad.length+' problem'+(bad.length>1?'s':'')+' found</h5>');
   bad.forEach(function(b){var row=document.createElement('div');row.className='lr';row.innerHTML='<span class="bad" title="'+esc(b.msg)+'">Slide '+(b.i+1)+' · '+esc(b.label)+': '+esc(b.msg)+'</span>';
    var g=document.createElement('button');g.type='button';g.textContent='Go';g.onclick=function(e){e.stopPropagation();try{go(b.i)}catch(_){}close()};row.appendChild(g);res.appendChild(row)})})});
 function checkDeck(){var out=[];
  try{deck.slides.forEach(function(s,i){var d=document.createElement('div');d.innerHTML=s.h||'';
   linkEls(d).forEach(function(n){var r=readLink(n);if(r.bad)out.push({i:i,label:(n.textContent||'').replace(/\s+/g,' ').trim().slice(0,22)||'object',msg:r.kind==='slide'?'jumps to slide '+r.n+', which does not exist':r.text})})})}catch(e){}
  return out}
 /* the slide show: a plain web/mail link on text must open in a new tab, never replace the app */
 document.addEventListener('click',function(e){
  var a=e.target&&e.target.closest&&e.target.closest('#pres a[href]');if(!a||a.hasAttribute('data-go'))return;
  e.preventDefault();var u=(a.getAttribute('href')||'').trim();
  if(OK.test(u)){e.stopPropagation();if(/^https?:/i.test(u))window.open(u,'_blank','noopener,noreferrer');else window.open(u,'_self')}},true);
 window.sfLinks={read:readLink,remove:removeLink,setObject:setObject,setText:setText,makeUrl:makeUrl,check:checkDeck,list:function(){var s=slideEl();return s?linkEls(s):[]},ui:ui};
}catch(e){try{console.error('plan06',e)}catch(_){}}})();
;
/* JS#269 id=sf_p07_js (L29809-29956) */
(function(){try{
 if(window.sfZoom||!window.sfPlan)return;
 var MAXN=16,AX=44,AW=872,AY=118,AH=382,GAP=16,CAP=30;
 function dims(){AW=(window.SFW||960)-88;AH=(window.SFH||540)-AY-40}
 function asp(){return (window.SFH||540)/(window.SFW||960)}
 function $(s,r){return (r||document).querySelector(s)}
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function nS(){return deck.slides.length}
 function titleOf(h){var d=document.createElement('div');d.innerHTML=h||'';var t=d.querySelector('h1,h2,h3');return ((t||d).textContent||'').replace(/\s+/g,' ').trim().slice(0,60)}
 function isAgenda(s){return !!(s&&/data-sfz="tile"/.test(s.h||''))}
 function zid(s){if(!s.zid)s.zid='z'+Math.random().toString(36).slice(2,9);return s.zid}
 function say(m){sfPlan.toast(m)}
 /* ---- thumbnail: the slide drawn the same way the PowerPoint export draws it, at 480x270 ---- */
 var cssCache=null;
 function cssText(){if(cssCache!==null)return cssCache;
  cssCache=[].map.call(document.styleSheets,function(s){try{return [].map.call(s.cssRules,function(r){return r.cssText}).join('\n')}catch(e){return''}}).join('\n').replace(/\]\]>/g,']] >');return cssCache}
 var api={};
 api.thumb=function(s){
  return new Promise(function(ok){
   try{
    var VARS=['--bg','--fg','--ac','--ac2','--cd'],TW=480,TH=Math.round(480*asp());
    var el=document.createElement('div');el.className='slide';if(s.th)el.dataset.th=String(s.th).replace(/[^\w-]/g,'');
    var d=document.createElement('div');d.innerHTML=s.h||'';[].forEach.call(d.querySelectorAll('script,iframe,video,audio,object,embed'),function(x){x.remove()});
    el.innerHTML=d.innerHTML;
    var host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';host.appendChild(el);document.body.appendChild(host);
    var c=getComputedStyle(el);el.setAttribute('style',VARS.map(function(k){return k+':'+c.getPropertyValue(k)}).join(';'));
    var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+TW+'" height="'+TH+'" viewBox="0 0 '+(window.SFW||960)+' '+(window.SFH||540)+'"><foreignObject width="'+(window.SFW||960)+'" height="'+(window.SFH||540)+'"><style xmlns="http://www.w3.org/1999/xhtml"><![CDATA['+cssText()+']]></style>'+new XMLSerializer().serializeToString(el)+'</foreignObject></svg>';
    host.remove();
    var img=new Image(),done=false;
    function fin(v){if(done)return;done=true;ok(v)}
    img.onload=function(){try{var cv=document.createElement('canvas');cv.width=TW;cv.height=TH;var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,TW,TH);cx.drawImage(img,0,0,TW,TH);fin(cv.toDataURL('image/jpeg',.72))}catch(e){fin(null)}};
    img.onerror=function(){fin(null)};
    setTimeout(function(){fin(null)},8000);
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
   }catch(e){ok(null)}})}
 /* ---- keep existing slide-number links correct when a slide is inserted ---- */
 function shiftLinks(fromNum,delta){
  deck.slides.forEach(function(s){
   if(!s.h||!/data-go/.test(s.h))return;
   var d=document.createElement('div'),ch=false;d.innerHTML=s.h;
   [].forEach.call(d.querySelectorAll('[data-go],[data-goto]'),function(n){['data-go','data-goto'].forEach(function(k){var v=n.getAttribute(k);if(v===null)return;v=parseInt(v,10);if(v>=fromNum){n.setAttribute(k,String(v+delta));ch=true}})});
   if(ch)s.h=d.innerHTML})}
 /* ---- geometry ---- */
 function autoCols(n){return n<=4?2:n<=9?3:4}
 function layout(n,cols){
  dims();
  var c=Math.max(1,Math.min(cols||autoCols(n),n)),r=Math.ceil(n/c);
  var w1=(AW-GAP*(c-1))/c,hAv=(AH-GAP*(r-1))/r,w2=(hAv-CAP)/asp(),w=Math.floor(Math.min(w1,w2)),h=Math.round(w*asp());
  var gw=c*w+(c-1)*GAP,x0=Math.round(AX+(AW-gw)/2),out=[];
  for(var i=0;i<n;i++){out.push({x:x0+(i%c)*(w+GAP),y:AY+Math.floor(i/c)*(h+CAP+GAP),w:w,h:h})}
  return out}
 function tileHtml(num,title,zi,g,src){
  var cap=num+' · '+(title||'Slide '+num);
  var pic=src?'<img src="'+src+'" alt="Slide '+num+': '+esc(title)+'" style="width:100%;height:'+g.h+'px;object-fit:cover;border-radius:10px;border:1px solid rgba(128,128,128,.45);display:block;pointer-events:none">'
   :'<div role="img" aria-label="Slide '+num+': '+esc(title)+'" style="width:100%;height:'+g.h+'px;box-sizing:border-box;border-radius:10px;border:1px solid rgba(128,128,128,.45);background:var(--cd,rgba(128,128,128,.2));display:flex;align-items:center;justify-content:center;padding:8px;text-align:center;font:700 '+Math.max(13,Math.round(g.w/12))+'px/1.2 system-ui,sans-serif;overflow:hidden;pointer-events:none">'+esc(title||'Slide '+num)+'</div>';
  return '<div class="fx" data-sfz="tile" data-sfz-id="'+zi+'" data-sfl="1" data-goto="'+num+'" data-go="'+num+'" role="link" aria-label="Go to slide '+num+': '+esc(title)+'" style="left:'+g.x+'px;top:'+g.y+'px;width:'+g.w+'px;height:'+(g.h+CAP)+'px">'+pic+
   '<div style="margin-top:6px;font:600 15px/1.2 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(cap)+'</div></div>'}
 function agendaHtml(title,tiles){
  return '<div class="s" style="justify-content:flex-start;padding-top:36px;padding-bottom:0"><h2 contenteditable="true" style="margin-bottom:0">'+esc(title||'Agenda')+'</h2></div>'+tiles.join('')}
 function backHtml(agNum){
  return '<div class="fx" data-sfz="back" data-sfl="1" data-goto="'+agNum+'" data-go="'+agNum+'" role="link" aria-label="Back to the agenda" style="left:'+((window.SFW||960)-152)+'px;top:14px;width:128px;height:40px;border-radius:20px;background:rgba(128,128,128,.28);font:600 14px/40px system-ui,sans-serif;text-align:center;z-index:5">↩ Agenda</div>'}
 function stripBack(h){if(!/data-sfz="back"/.test(h||''))return h;var d=document.createElement('div');d.innerHTML=h;[].forEach.call(d.querySelectorAll('[data-sfz="back"]'),function(n){n.remove()});return d.innerHTML}
 function addBack(s,agNum){s.h=stripBack(s.h)+backHtml(agNum)}
 function flush(){try{_fc()}catch(e){}}
 /* a duplicated slide copies the id of the original; keep the id on the first one only so a refresh always finds the right slide */
 function heal(){var seen={};deck.slides.forEach(function(s){if(s.zid){if(seen[s.zid])delete s.zid;else seen[s.zid]=1}})}
 try{var db=$('#dup');if(db&&typeof db.onclick==='function'&&!db.__zm){var d0=db.onclick;db.__zm=1;db.onclick=function(){var n=nS(),r=d0.apply(this,arguments);try{if(nS()===n+1&&deck.slides[cur]&&deck.slides[cur].zid)delete deck.slides[cur].zid}catch(e){}return r}}}catch(e){}
 /* ---- build a new agenda ---- */
 async function build(o){
  flush();heal();
  var idx=o.idx.filter(function(i){return i>=0&&i<nS()&&!isAgenda(deck.slides[i])}).slice(0,MAXN);
  if(!idx.length)return{err:'Choose at least one slide.'};
  var at=o.pos==='end'?nS():o.pos==='two'?Math.min(1,nS()):Math.min(cur+1,nS());
  var base=idx.map(function(i){var s=deck.slides[i];zid(s);return{s:s,zi:s.zid,title:titleOf(s.h),i:i}});
  var thumbs=[];for(var k=0;k<base.length;k++){if(o.progress)o.progress(k+1,base.length);thumbs.push(await api.thumb(base[k].s))}
  flush();
  if(!(at<=nS()))at=nS();
  shiftLinks(at+1,1);
  var g=layout(base.length,o.cols),tiles=base.map(function(b,j){return tileHtml(b.i+1+(b.i>=at?1:0),b.title,b.zi,g[j],thumbs[j])});
  var ns={h:agendaHtml(o.title,tiles)};var th=deck.slides[Math.min(cur,nS()-1)];if(th&&th.th)ns.th=th.th;
  deck.slides.splice(at,0,ns);
  if(o.back)base.forEach(function(b){addBack(deck.slides[b.i+(b.i>=at?1:0)],at+1)});
  cur=at;render();
  return{ok:true,at:at,count:base.length}}
 /* ---- refresh the agenda on the slide being shown ---- */
 async function refresh(o){
  o=o||{};flush();heal();
  var ag=deck.slides[cur];if(!isAgenda(ag))return{err:'Open an agenda slide first.'};
  var d=document.createElement('div');d.innerHTML=ag.h;
  var tn=[].slice.call(d.querySelectorAll('[data-sfz="tile"]')),h2=d.querySelector('h2'),title=h2?h2.textContent.trim():'Agenda';
  var found=[],seen={};
  function look(byNum){tn.forEach(function(t){var zi=t.getAttribute('data-sfz-id'),n=parseInt(t.getAttribute('data-goto'),10),s=null,i=-1;
    if(!byNum){for(var j=0;j<nS();j++){if(deck.slides[j].zid===zi&&!isAgenda(deck.slides[j])){s=deck.slides[j];i=j;break}}}
    else if(n>=1&&n<=nS()&&!isAgenda(deck.slides[n-1])){s=deck.slides[n-1];i=n-1}
    if(s&&!seen[i]){seen[i]=1;found.push({s:s,i:i,zi:zid(s),title:titleOf(s.h)})}})}
  look(false);
  /* only when the slides carry no ids at all (an older saved file) fall back to the numbers on the thumbnails */
  if(!found.length&&!deck.slides.some(function(s){return tn.some(function(t){return s.zid===t.getAttribute('data-sfz-id')})}))look(true);
  found.sort(function(a,b){return a.i-b.i});
  if(!found.length)return{err:'None of the slides on this agenda exist any more.'};
  var thumbs=[];for(var k=0;k<found.length;k++){if(o.progress)o.progress(k+1,found.length);thumbs.push(await api.thumb(found[k].s))}
  var c0=o.cols||0,g=layout(found.length,c0),tiles=found.map(function(b,j){return tileHtml(b.i+1,b.title,b.zi,g[j],thumbs[j])});
  flush();ag.h=agendaHtml(title,tiles);
  var had=false;deck.slides.forEach(function(s){if(/data-sfz="back"/.test(s.h||''))had=true});
  if(o.back!==false&&had||o.back===true)found.forEach(function(b){addBack(b.s,cur+1)});
  render();return{ok:true,count:found.length,dropped:tn.length-found.length}}
 function removeBack(){var n=0;deck.slides.forEach(function(s){if(/data-sfz="back"/.test(s.h||'')){s.h=stripBack(s.h);n++}});flush();render();return n}
 /* ---- popover ---- */
 var ui=sfPlan.add('sf_p07','▦ Agenda zoom','Summary zoom: an agenda slide with clickable thumbnails of your slides',function(p,close){
  p.classList.add('sfp-zm');
  var onAg=isAgenda(deck.slides[cur]),busy=false;
  var h='<h4>Summary zoom</h4>';
  if(onAg)h+='<div class="ctx">This is an agenda slide. Refresh it after you change, add or reorder slides: thumbnails, titles and numbers are updated.</div><div class="rw"><button type="button" class="pri" id="sf_zm_rf">↻ Refresh this agenda</button><button type="button" id="sf_zm_rb">Remove all “↩ Agenda” buttons</button></div>';
  h+='<div class="hd">'+(onAg?'Or make another agenda':'Make an agenda from your slides')+'</div><div class="ctx">In the slide show, clicking a thumbnail jumps to that slide. The “↩ Agenda” button on that slide brings you back.</div>'+
   '<label class="fl" for="sf_zm_t">Agenda title</label><input type="text" id="sf_zm_t" value="Agenda" maxlength="60">'+
   '<div class="hd">Slides to show (up to '+MAXN+')</div><div class="rw" style="margin:4px 0"><button type="button" id="sf_zm_all">All</button><button type="button" id="sf_zm_no">None</button></div><div class="lst" id="sf_zm_l" role="group" aria-label="Slides to show"></div><div id="sf_zm_c" aria-live="polite" style="font-size:12px;opacity:.75;margin:4px 2px"></div>'+
   '<label class="fl" for="sf_zm_cols">Thumbnails per row</label><select id="sf_zm_cols"><option value="0">Automatic</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select>'+
   '<label class="fl" for="sf_zm_pos">Where to put the agenda</label><select id="sf_zm_pos"><option value="after">After this slide</option><option value="two">As slide 2</option><option value="end">At the end</option></select>'+
   '<label class="ck"><input type="checkbox" id="sf_zm_bk" checked> Add a “↩ Agenda” button to each chosen slide</label>'+
   '<div class="rw"><button type="button" class="pri" id="sf_zm_go">Create agenda</button></div><div id="sf_zm_s" role="status" aria-live="polite" style="font-size:13px;min-height:18px;margin:2px"></div>';
  p.insertAdjacentHTML('beforeend',h);
  var L=$('#sf_zm_l',p),cnt=$('#sf_zm_c',p),S=$('#sf_zm_s',p),boxes=[];
  deck.slides.forEach(function(s,i){var ag=isAgenda(s),lb=document.createElement('label');lb.className='ck';
   var cb=document.createElement('input');cb.type='checkbox';cb.value=String(i);cb.disabled=ag;cb.checked=!ag&&i>0&&boxes.filter(function(b){return b.checked}).length<MAXN;boxes.push(cb);
   lb.appendChild(cb);lb.appendChild(document.createTextNode((i+1)+' · '+(ag?'(an agenda)':(titleOf(s.h)||'untitled'))));L.appendChild(lb);cb.addEventListener('change',count)});
  function chosen(){return boxes.filter(function(b){return b.checked}).map(function(b){return +b.value})}
  function count(){var n=chosen().length;cnt.textContent=n+' selected'+(n>MAXN?' · only the first '+MAXN+' fit on one agenda':'');cnt.style.color=n>MAXN?'#dc2626':''}
  $('#sf_zm_all',p).onclick=function(){var k=0;boxes.forEach(function(b){b.checked=!b.disabled&&k++<MAXN});count()};
  $('#sf_zm_no',p).onclick=function(){boxes.forEach(function(b){b.checked=false});count()};count();
  function lock(v){busy=v;[].forEach.call(p.querySelectorAll('button'),function(b){b.disabled=v})}
  function prog(a,b){S.textContent='Making thumbnails '+a+' of '+b+'…'}
  $('#sf_zm_go',p).onclick=async function(){
   if(busy)return;lock(true);S.textContent='Working…';
   try{var r=await build({idx:chosen(),title:$('#sf_zm_t',p).value,cols:+$('#sf_zm_cols',p).value,pos:$('#sf_zm_pos',p).value,back:$('#sf_zm_bk',p).checked,progress:prog});
    if(r.err){S.textContent=r.err;lock(false);return}
    say('Agenda added with '+r.count+' linked thumbnail'+(r.count>1?'s':''));close()}
   catch(e){S.textContent='Could not make the agenda: '+(e&&e.message||e);lock(false)}};
  var rf=$('#sf_zm_rf',p);if(rf)rf.onclick=async function(){
   if(busy)return;lock(true);S.textContent='Working…';
   try{var r=await refresh({progress:prog});if(r.err){S.textContent=r.err;lock(false);return}
    say('Agenda refreshed'+(r.dropped?' ('+r.dropped+' removed slide'+(r.dropped>1?'s':'')+' dropped)':''));close()}
   catch(e){S.textContent='Could not refresh: '+(e&&e.message||e);lock(false)}};
  var rb=$('#sf_zm_rb',p);if(rb)rb.onclick=function(){var n=removeBack();say(n?'Removed the ↩ Agenda button from '+n+' slide'+(n>1?'s':''):'No ↩ Agenda buttons found');close()};
 });
 window.sfZoom={build:build,refresh:refresh,removeBack:removeBack,layout:layout,isAgenda:isAgenda,api:api,ui:ui};
}catch(e){try{console.error('plan07',e)}catch(_){}}})();
;
/* JS#270 id=sf_p08_js (L29974-30032) */
(function(){try{
 if(window.sfSize||!window.sfPlan)return;
 var PRE=[['169','16:9 widescreen',960,540],['1610','16:10',960,600],['43','4:3 standard',960,720],['a4l','A4 landscape',960,679],['a4p','A4 portrait',679,960],['916','9:16 phone / story',540,960],['sq','Square 1:1',720,720],['45','4:5 social post',672,840]];
 var MIN=240,MAX=1600,applied='';
 function $(s,r){return (r||document).querySelector(s)}
 function sizeNow(){var s=window.deck&&deck.cfg&&deck.cfg.size;if(s&&+s.w>=MIN&&+s.w<=MAX&&+s.h>=MIN&&+s.h<=MAX)return{w:Math.round(+s.w),h:Math.round(+s.h),id:String(s.id||'custom')};return{w:960,h:540,id:'169'}}
 var st=document.createElement('style');st.id='sf_p08_page';document.head.appendChild(st);
 function apply(){var c=sizeNow(),k=c.w+'x'+c.h;if(k===applied)return false;applied=k;
  window.SFW=c.w;window.SFH=c.h;var r=document.documentElement.style;
  r.setProperty('--sw',c.w+'px');r.setProperty('--sh',c.h+'px');r.setProperty('--ar',c.w+'/'+c.h);r.setProperty('--arn',(c.w/c.h).toFixed(4));
  st.textContent='@page{size:'+c.w+'px '+c.h+'px;margin:0}';
  return true}
 /* move and resize placed objects so a size change keeps the layout */
 function pxv(v){return /^-?[\d.]+px$/.test(v||'')?parseFloat(v):null}
 function scaleObjs(html,sx,sy){
  if(!/position|fx/.test(html))return html;
  var d=document.createElement('div');d.innerHTML=html;var su=Math.min(sx,sy),ch=false;
  [].forEach.call(d.querySelectorAll('[style]'),function(el){
   if(el.closest('svg'))return;
   var par=el.parentNode;if(!(par===d||(par.classList&&par.classList.contains('s')&&par.parentNode===d)))return;
   var cs=el.style;if(!(el.classList.contains('fx')||cs.position==='absolute'))return;
   var uni=el.classList.contains('orb')||el.classList.contains('ico')||(cs.borderRadius||'').indexOf('50%')>=0;
   [['left',sx],['right',sx],['top',sy],['bottom',sy],['width',uni?su:sx],['height',uni?su:sy]].forEach(function(q){var v=pxv(cs[q[0]]);if(v!==null){cs[q[0]]=Math.round(v*q[1]*10)/10+'px';ch=true}});
   var fs=pxv(cs.fontSize);if(fs!==null&&el.classList.contains('fx')){cs.fontSize=Math.round(fs*su)+'px';ch=true}});
  return ch?d.innerHTML:html}
 function setSize(w,h,id,scale){
  w=Math.max(MIN,Math.min(MAX,Math.round(+w)||960));h=Math.max(MIN,Math.min(MAX,Math.round(+h)||540));
  var o=sizeNow();try{_fc()}catch(e){}try{hpush()}catch(e){}
  if(scale&&(w!==o.w||h!==o.h)){var sx=w/o.w,sy=h/o.h;deck.slides.forEach(function(s){s.h=scaleObjs(s.h,sx,sy)})}
  if(!deck.cfg||typeof deck.cfg!=='object')deck.cfg={};
  if(w===960&&h===540)delete deck.cfg.size;else deck.cfg.size={id:id||'custom',w:w,h:h};
  render();try{hpush()}catch(e){}try{save()}catch(e){}
  return{w:w,h:h}}
 /* apply on every render (start-up, open project, undo/redo, size change) */
 var _r=window.render;
 if(typeof _r==='function'&&!_r.__p08){window.render=function(){var ch=apply();var r=_r.apply(this,arguments);if(ch){try{fit()}catch(e){}setTimeout(function(){try{fit()}catch(e){}},60)}return r};window.render.__p08=1}
 if(apply()){try{fit()}catch(e){}setTimeout(function(){try{fit()}catch(e){}},60)}
 function ratio(w,h){var g=function(a,b){return b?g(b,a%b):a},d=g(w,h);return d>0&&w/d<=32?(w/d)+':'+(h/d):(w/h).toFixed(2)+':1'}
 var ui=sfPlan.add('sf_p08','▭ Slide size','Slide size: 16:9, 4:3, A4, 9:16, square or custom',function(p,close){
  p.classList.add('sfp-sz');var c=sizeNow(),pick=null;
  p.insertAdjacentHTML('beforeend','<h4>Slide size</h4><div class="ctx">Now: '+c.w+' × '+c.h+' ('+ratio(c.w,c.h)+'). Text slides re-flow by themselves. The same size is used for the show, PNG images, PDF and PowerPoint.</div><div class="pg" id="sf_sz_pg"></div>'+
   '<div class="cu"><label for="sf_sz_w">Custom</label><input id="sf_sz_w" type="number" min="'+MIN+'" max="'+MAX+'" value="'+c.w+'" aria-label="Width in pixels"> × <input id="sf_sz_h" type="number" min="'+MIN+'" max="'+MAX+'" value="'+c.h+'" aria-label="Height in pixels"></div>'+
   '<label class="ck"><input type="checkbox" id="sf_sz_sc" checked> Move and resize placed objects to match the new shape</label>'+
   '<div class="rw"><button type="button" class="pri" id="sf_sz_go">Apply size</button></div><div id="sf_sz_s" role="status" aria-live="polite" style="font-size:12px;min-height:16px;margin:2px"></div>');
  var g=$('#sf_sz_pg',p),wi=$('#sf_sz_w',p),hi=$('#sf_sz_h',p);
  PRE.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='sfp-i'+(x[2]===c.w&&x[3]===c.h?' on':'');b.setAttribute('aria-label',x[1]+', '+x[2]+' by '+x[3]);
   var m=Math.max(x[2],x[3]),iw=Math.round(30*x[2]/m),ih=Math.round(30*x[3]/m);
   b.innerHTML='<span class="ic"><i style="width:'+iw+'px;height:'+ih+'px"></i></span><span><span class="nm">'+x[1]+'</span><br><span class="dm">'+x[2]+' × '+x[3]+'</span></span>';
   b.onclick=function(){pick=x;wi.value=x[2];hi.value=x[3];[].forEach.call(g.children,function(n){n.classList.remove('on')});b.classList.add('on')};g.appendChild(b)});
  function typed(){pick=null;[].forEach.call(g.children,function(n){n.classList.remove('on')})}
  wi.oninput=hi.oninput=typed;
  $('#sf_sz_go',p).onclick=function(){var w=+wi.value,h=+hi.value,S=$('#sf_sz_s',p);
   if(!(w>=MIN&&w<=MAX&&h>=MIN&&h<=MAX)){S.textContent='Width and height must be between '+MIN+' and '+MAX+'.';return}
   if(w===c.w&&h===c.h){S.textContent='The slides already have this size.';return}
   var r=setSize(w,h,pick?pick[0]:'custom',$('#sf_sz_sc',p).checked);sfPlan.toast('Slide size: '+r.w+' × '+r.h+' ('+ratio(r.w,r.h)+')');close()}});
 window.sfSize={presets:PRE,set:setSize,get:sizeNow,apply:apply,scaleObjs:scaleObjs,ui:ui};
}catch(e){try{console.error('plan08',e)}catch(_){}}})();
;
/* JS#271 id=sf-p08-help (L30033-30033) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p08]'))hp.insertAdjacentHTML('beforeend','<table data-p08><tr><td>Slide size</td><td>The “▭ Slide size” button sets the whole deck to 16:9, 16:10, 4:3, A4 (landscape or portrait), 9:16, square, 4:5 or a custom size. Placed objects can move and resize with it. The show, PNG images, web page, print/PDF and PowerPoint file all use the chosen size. Undo brings the old size back</td></tr></table>')}catch(e){}})();
;
/* JS#272 id=sf_p09_js (L30076-30267) */
(function(){try{
 if(window.sfColors||!window.sfPlan)return;
 var KEY='sf_recent_colours',MAXR=16,MAXP=16,mem=[],mode='text',curCol='#2d5bff',lastRange=null,editing=false,hMode='comp';
 function $(s,r){return (r||document).querySelector(s)}
 function say(m){sfPlan.toast(m)}
 function h2(n){return ('0'+Math.max(0,Math.min(255,Math.round(+n))).toString(16)).slice(-2)}
 function hex(c){
  if(!c)return null;c=String(c).trim().toLowerCase();var m;
  if((m=c.match(/^#([0-9a-f]{3})$/)))return '#'+m[1].split('').map(function(x){return x+x}).join('');
  if((m=c.match(/^#([0-9a-f]{6})$/)))return '#'+m[1];
  if((m=c.match(/^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/))){
   var a=m[4]==null?1:(/%$/.test(m[4])?parseFloat(m[4])/100:parseFloat(m[4]));if(!(a>=0.05))return null;
   return '#'+h2(m[1])+h2(m[2])+h2(m[3])}
  return null}
 /* ---- recent colours (kept in this browser) ---- */
 function recent(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(v))return v.map(hex).filter(Boolean).slice(0,MAXR)}catch(e){}return mem.slice()}
 function addRecent(c){c=hex(c);if(!c)return;var r=recent().filter(function(x){return x!==c});r.unshift(c);r=r.slice(0,MAXR);mem=r;try{localStorage.setItem(KEY,JSON.stringify(r))}catch(e){}}
 /* ---- deck palette (saved in the file) ---- */
 function pal(){var p=deck&&deck.cfg&&deck.cfg.palette;return Array.isArray(p)?p.map(hex).filter(Boolean).slice(0,MAXP):[]}
 function setPal(a){try{_fc()}catch(e){}try{lt=0;hpush()}catch(e){}
  if(!deck.cfg||typeof deck.cfg!=='object')deck.cfg={};
  if(a.length)deck.cfg.palette=a.slice(0,MAXP);else delete deck.cfg.palette;
  try{lt=0;hpush()}catch(e){}try{save()}catch(e){}}
 /* ---- colours used in the deck ---- */
 var RE=/(?<![&\w])#[0-9a-fA-F]{6}(?![0-9a-fA-F])|(?<![&\w])#[0-9a-fA-F]{3}(?![0-9a-fA-F])|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*[\d.]+\s*)?\)/g;
 function deckColours(){var cnt={};
  (deck.slides||[]).forEach(function(s){var m=(s.h||'').match(RE);if(m)m.forEach(function(x){var c=hex(x);if(c)cnt[c]=(cnt[c]||0)+1})});
  return Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]}).slice(0,18).map(function(c){return{h:c,n:cnt[c]}})}
 function themeColours(){var out=[],el=$('#frame .slide')||document.body,cs=getComputedStyle(el);
  [['--ac','Accent'],['--ac2','Accent 2'],['--fg','Text']].forEach(function(k){var c=hex(cs.getPropertyValue(k[0]));if(c)out.push({h:c,n:k[1]})});
  var bg=cs.getPropertyValue('--bg'),m=bg&&bg.match(/#[0-9a-fA-F]{3,6}\b|rgba?\([^)]+\)/);var b=m&&hex(m[0]);if(b)out.push({h:b,n:'Background'});
  var seen={};return out.filter(function(x){if(seen[x.h])return false;seen[x.h]=1;return true})}
 /* ---- replace one colour everywhere ---- */
 function replaceAll(from,to){
  from=hex(from);to=hex(to);if(!from||!to||from===to)return 0;
  try{_fc()}catch(e){}
  var f3=(from[1]===from[2]&&from[3]===from[4]&&from[5]===from[6])?'#'+from[1]+from[3]+from[5]:null;
  var r=parseInt(from.substr(1,2),16),g=parseInt(from.substr(3,2),16),b=parseInt(from.substr(5,2),16);
  var R=parseInt(to.substr(1,2),16),G=parseInt(to.substr(3,2),16),B=parseInt(to.substr(5,2),16);
  var sp='\\s*',re=new RegExp('(?<![&\\w])'+from+'(?![0-9a-fA-F])'+(f3?'|(?<![&\\w])'+f3+'(?![0-9a-fA-F])':'')+'|rgb\\('+sp+r+sp+','+sp+g+sp+','+sp+b+sp+'\\)|rgba\\('+sp+r+sp+','+sp+g+sp+','+sp+b+sp+',','gi');
  var n=0,out=[];
  deck.slides.forEach(function(s){var c=0,h=(s.h||'').replace(re,function(m){c++;var l=m.toLowerCase();return l.indexOf('rgba(')===0?'rgba('+R+','+G+','+B+',':l.indexOf('rgb(')===0?'rgb('+R+','+G+','+B+')':to});if(c){out.push([s,h]);n+=c}});
  if(!n)return 0;
  try{lt=0;hpush()}catch(e){}
  out.forEach(function(o){o[0].h=o[1]});
  var p=pal(),i=p.indexOf(from);if(i>=0){p[i]=to;if(!deck.cfg)deck.cfg={};deck.cfg.palette=p}
  render();try{lt=0;hpush()}catch(e){}try{save()}catch(e){}
  return n}
 /* ---- apply a colour to the selected item or the highlighted text ---- */
 function selEl(){try{return (typeof sel!=='undefined'&&sel&&sel.isConnected&&sel.closest&&sel.closest('#frame'))?sel:null}catch(e){return null}}
 document.addEventListener('selectionchange',function(){var s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed){var r=s.getRangeAt(0),f=$('#frame');if(f&&f.contains(r.commonAncestorContainer))lastRange=r.cloneRange()}});
 document.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('#frame'))lastRange=null},true);
 function applyColour(c){
  c=hex(c);if(!c)return null;addRecent(c);curCol=c;
  if(mode==='text'&&lastRange&&lastRange.commonAncestorContainer.isConnected){
   try{var s=getSelection();s.removeAllRanges();s.addRange(lastRange);document.execCommand('styleWithCSS',false,true);document.execCommand('foreColor',false,c);commit();return'the highlighted text'}catch(e){}}
  var el=selEl();if(!el)return null;
  if(mode==='text'||(mode==='fill'&&el.dataset&&el.dataset.shape))el.style.color=c;
  else if(mode==='fill')el.style.background=c;
  else{el.style.borderColor=c;var w=parseFloat(getComputedStyle(el).borderTopWidth)||0;if(!w)el.style.border='4px solid '+c}
  commit();return'the selected item'}
 /* ---- eyedropper ---- */
 function eye(){if(!window.EyeDropper)return Promise.resolve(null);return new EyeDropper().open().then(function(r){return hex(r.sRGBHex)},function(){return null})}
 function sample(e,kind){
  var el=e.target,f=$('#frame');
  try{if(el.tagName==='IMG'&&el.naturalWidth){var r=el.getBoundingClientRect(),cv=document.createElement('canvas');cv.width=cv.height=1;var cx=cv.getContext('2d');
   cx.drawImage(el,(e.clientX-r.left)/r.width*el.naturalWidth,(e.clientY-r.top)/r.height*el.naturalHeight,1,1,0,0,1,1);var d=cx.getImageData(0,0,1,1).data;return '#'+h2(d[0])+h2(d[1])+h2(d[2])}}catch(x){}
  if(kind==='text'){var t=hex(getComputedStyle(el).color);if(t)return t}
  for(var n=el;n&&n!==f&&n.nodeType===1;n=n.parentElement){var cs=getComputedStyle(n);
   if(n.dataset&&n.dataset.shape){var sc=hex(cs.color);if(sc)return sc}
   var b=hex(cs.backgroundColor);if(b)return b;
   var gi=cs.backgroundImage,m=gi&&gi!=='none'&&gi.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,6}\b/);if(m){var g=hex(m[0]);if(g)return g}}
  var sl=$('#frame .slide');if(sl){var cs2=getComputedStyle(sl),bb=hex(cs2.backgroundColor);if(bb)return bb;var gm=cs2.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,6}\b/);if(gm)return hex(gm[0])}
  return null}
 var pickBar=null,pickOff=null;
 function stopPick(){if(pickOff)pickOff();pickOff=null;if(pickBar)pickBar.classList.remove('on');document.body.classList.remove('sf-p09-pick')}
 function pickFromSlide(kind,done){
  var f=$('#frame');if(!f)return;stopPick();
  if(!pickBar){pickBar=document.createElement('div');pickBar.id='sf_p09_pick';pickBar.setAttribute('role','status');document.body.appendChild(pickBar)}
  pickBar.textContent='Tap the slide where you want to copy the '+(kind==='text'?'text':'fill')+' colour (Esc cancels)';pickBar.classList.add('on');document.body.classList.add('sf-p09-pick');
  var types=['pointerdown','mousedown','mouseup','touchstart','touchend'];
  function eat(e){e.stopImmediatePropagation();e.preventDefault()}
  function click(e){eat(e);var c=sample(e,kind);stopPick();done(c)}
  function key(e){if(e.key==='Escape'){stopPick()}}
  types.forEach(function(t){f.addEventListener(t,eat,true)});f.addEventListener('click',click,true);document.addEventListener('keydown',key,true);
  var to=setTimeout(stopPick,30000);
  pickOff=function(){clearTimeout(to);types.forEach(function(t){f.removeEventListener(t,eat,true)});f.removeEventListener('click',click,true);document.removeEventListener('keydown',key,true)}}
 /* ---- colour maths: harmonies, contrast, palette text ---- */
 function rgb(c){c=hex(c);return[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
 function toHsl(c){var a=rgb(c).map(function(v){return v/255}),mx=Math.max(a[0],a[1],a[2]),mn=Math.min(a[0],a[1],a[2]),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
  if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===a[0]?(a[1]-a[2])/d+(a[1]<a[2]?6:0):mx===a[1]?(a[2]-a[0])/d+2:(a[0]-a[1])/d+4;h*=60}
  return[h,s,l]}
 function fromHsl(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));
  var k=function(n){return(n+h/30)%12},a=s*Math.min(l,1-l),f=function(n){return l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)))};
  return '#'+h2(f(0)*255)+h2(f(8)*255)+h2(f(4)*255)}
 function lum(c){var a=rgb(c).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
 function ratio(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 var HARM=[['comp','Complementary'],['analog','Analogous (neighbours)'],['triad','Triadic'],['split','Split complementary'],['tetra','Square (4 colours)'],['shades','Shades of this colour'],['tints','Tints and tones']];
 function harmony(c,t){var q=toHsl(c),H=q[0],S=q[1],L=q[2],o=[c];
  function at(d){return fromHsl(H+d,S,L)}
  if(t==='comp')o.push(at(180),fromHsl(H,S,Math.min(.9,L+.18)),fromHsl(H+180,S,Math.max(.1,L-.18)));
  else if(t==='analog')o.push(at(-30),at(30),at(-60),at(60));
  else if(t==='triad')o.push(at(120),at(240));
  else if(t==='split')o.push(at(150),at(210));
  else if(t==='tetra')o.push(at(90),at(180),at(270));
  else if(t==='shades')[.12,.25,.38,.62,.8].forEach(function(l){o.push(fromHsl(H,S,l))});
  else{[.2,.4,.6].forEach(function(k){o.push(fromHsl(H,S*(1-k*.6),L+(1-L)*k))});o.push(fromHsl(H,S*.25,L))}
  var seen={};return o.map(hex).filter(function(x){if(!x||seen[x])return false;seen[x]=1;return true})}
 function slideBg(){var el=$('#frame .slide');if(!el)return'#ffffff';var cs=getComputedStyle(el),b=hex(cs.backgroundColor);if(b)return b;
  var m=cs.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,6}\b/);if(m){var g=hex(m[0]);if(g)return g}
  var t=themeColours().filter(function(x){return x.n==='Background'})[0];return t?t.h:'#ffffff'}
 function parseList(t){var m=String(t||'').match(/#?[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)||[],o=[],seen={};
  m.forEach(function(x){var c=hex(x[0]==='#'?x:'#'+x);if(c&&!seen[c]){seen[c]=1;o.push(c)}});return o}
 /* native colour boxes anywhere in the app now suggest the deck palette and recent colours */
 function syncList(){try{var dl=document.getElementById('sf_p09_dl');if(!dl){dl=document.createElement('datalist');dl.id='sf_p09_dl';document.body.appendChild(dl)}
  var all=pal().concat(recent()),seen={},h='';all.forEach(function(c){if(!seen[c]){seen[c]=1;h+='<option value="'+c+'"></option>'}});dl.innerHTML=h;
  [].forEach.call(document.querySelectorAll('input[type="color"]'),function(i){if(!i.getAttribute('list'))i.setAttribute('list','sf_p09_dl')})}catch(e){}}
 document.addEventListener('focusin',function(e){if(e.target&&e.target.matches&&e.target.matches('input[type="color"]'))syncList()},true);
 document.addEventListener('pointerdown',function(e){if(e.target&&e.target.matches&&e.target.matches('input[type="color"]'))syncList()},true);
 /* ---- popover ---- */
 var ui=sfPlan.add('sf_p09','🎨 Colours','Eyedropper, recent colours and the deck palette',function(p,close){
  p.classList.add('sfp-cl');
  var msg,fromSel=null;
  function swatch(c,title,fn,extra){var b=document.createElement('button');b.type='button';b.className='sw'+(c===curCol?' on':'')+(extra||'');b.style.background=c;b.title=title||c;b.setAttribute('aria-label',(title||'Colour')+' '+c);b.onclick=function(){fn(c)};return b}
  function row(list,fn,none,extra){var d=document.createElement('div');d.className='row';if(!list.length){d.innerHTML='<span class="none">'+none+'</span>';return d}list.forEach(function(x){d.appendChild(swatch(x.h||x,x.n&&typeof x.n==='string'?x.n+' '+(x.h||x):(x.h||x),fn,extra))});return d}
  function use(c,quiet){c=hex(c);if(!c)return;var r=applyColour(c);if(r){msg='Applied '+c+' to '+r;}else{msg=c+' is ready. Select an item (or highlight text) to use it.'}
   if(!quiet)say(msg);draw()}
  function draw(){
   p.innerHTML='';
   var h='<h4>Colours</h4><div class="cur"><div class="big" style="background:'+curCol+'"></div><input type="text" id="sf_cl_hex" value="'+curCol+'" maxlength="7" aria-label="Colour as hex code" spellcheck="false" autocomplete="off"><input type="color" id="sf_cl_pk" value="'+curCol+'" aria-label="Choose a colour"></div>'+
    '<div class="seg" role="group" aria-label="Apply colour to"><button type="button" data-m="text" class="'+(mode==='text'?'on':'')+'">Text</button><button type="button" data-m="fill" class="'+(mode==='fill'?'on':'')+'">Fill</button><button type="button" data-m="border" class="'+(mode==='border'?'on':'')+'">Border</button></div><div class="rw" id="sf_cl_tools"></div><div class="ctx" id="sf_cl_msg" role="status" aria-live="polite"></div><div class="ct" id="sf_cl_ct"></div>';
   p.insertAdjacentHTML('beforeend',h);
   $('#sf_cl_msg',p).textContent=msg||'Tap a colour to use it on the selected item or the highlighted text.';
   (function(){var bg=slideBg(),r=ratio(curCol,bg),lv=r>=7?['AAA','ok']:r>=4.5?['AA','ok']:r>=3?['Large text only','mid']:['Too low','no'],e=$('#sf_cl_ct',p);
    e.innerHTML='<span class="pv" style="background:'+bg+';color:'+curCol+'">Sample</span><span>'+r.toFixed(1)+' : 1 on this slide\'s background</span><span class="bd '+lv[1]+'">'+lv[0]+'</span>'})();
   var hx=$('#sf_cl_hex',p),pk=$('#sf_cl_pk',p);
   hx.onchange=function(){var c=hex(hx.value.trim().charAt(0)==='#'?hx.value:'#'+hx.value.trim());if(!c){msg='That is not a colour code. Use 6 characters such as #2d5bff.';draw();return}use(c)};
   pk.onchange=function(){use(pk.value)};
   [].forEach.call(p.querySelectorAll('.seg button'),function(b){b.onclick=function(){mode=b.dataset.m;draw()}});
   var T=$('#sf_cl_tools',p);
   function btn(t,fn,cls,title){var b=document.createElement('button');b.type='button';b.textContent=t;if(cls)b.className=cls;if(title)b.title=title;b.onclick=fn;T.appendChild(b);return b}
   if(window.EyeDropper){btn('👁 Eyedropper',function(){eye().then(function(c){if(c)use(c)})},'pri','Pick any colour on your screen')}
   else{btn('👁 Copy text colour from slide',function(){pickFromSlide('text',function(c){if(c)use(c);else{msg='Could not read a colour there.';draw()}})},'pri','Tap the slide to copy a text colour');
    btn('👁 Copy fill colour from slide',function(){pickFromSlide('fill',function(c){if(c)use(c);else{msg='Could not read a colour there.';draw()}})},'','Tap the slide to copy a fill colour')}
   btn('Copy code',function(){try{navigator.clipboard.writeText(curCol).then(function(){msg='Copied '+curCol;draw()},function(){msg='Could not copy. The code is '+curCol;draw()})}catch(e){msg='Could not copy. The code is '+curCol;draw()}});
   /* deck palette */
   var pl=pal(),H5=document.createElement('h5');H5.innerHTML='<span>Deck palette (saved with the file)</span>';
   var eb=document.createElement('button');eb.type='button';eb.textContent=editing?'Done':'Remove…';eb.disabled=!pl.length;eb.onclick=function(){editing=!editing;draw()};H5.appendChild(eb);p.appendChild(H5);
   p.appendChild(row(pl,function(c){if(editing){setPal(pal().filter(function(x){return x!==c}));msg='Removed '+c+' from the deck palette';draw()}else use(c)},'Empty. Add the current colour, or fill it from the deck.',editing?' rm':''));
   if(pl.length){var hn=document.createElement('div');hn.className='none';hn.textContent='These colours also become the theme colours in a PowerPoint download.';p.appendChild(hn)}
   var PR=document.createElement('div');PR.className='rw';
   var ab=document.createElement('button');ab.type='button';ab.textContent='＋ Add current colour';ab.onclick=function(){var a=pal();if(a.indexOf(curCol)>=0){msg=curCol+' is already in the palette';draw();return}if(a.length>=MAXP){msg='The palette holds up to '+MAXP+' colours. Remove one first.';draw();return}a.push(curCol);setPal(a);msg='Added '+curCol+' to the deck palette';draw()};PR.appendChild(ab);
   var fb=document.createElement('button');fb.type='button';fb.textContent='Fill from deck';fb.title='Add the colours this deck uses most';fb.onclick=function(){var a=pal();themeColours().concat(deckColours()).forEach(function(x){if(a.length<MAXP&&a.indexOf(x.h)<0)a.push(x.h)});setPal(a);msg='Deck palette now has '+a.length+' colours';draw()};PR.appendChild(fb);p.appendChild(PR);
   /* theme + used + recent */
   var h5=function(t){var e=document.createElement('h5');e.innerHTML='<span>'+t+'</span>';p.appendChild(e)};
   h5('Theme colours');p.appendChild(row(themeColours(),use,'None found'));
   var dc=deckColours();h5('Used in this deck');p.appendChild(row(dc.map(function(x){return{h:x.h,n:x.n+'×'}}),use,'No colours found yet'));
   h5('Recent');if(recent().length){var rh=p.lastChild,cr=document.createElement('button');cr.type='button';cr.textContent='Clear';cr.onclick=function(){try{localStorage.removeItem(KEY)}catch(e){}mem=[];msg='Recent colours cleared';draw()};rh.appendChild(cr)}p.appendChild(row(recent(),use,'Colours you pick will appear here'));
   /* harmonies */
   h5('Matching colours for '+curCol);
   var HM=document.createElement('div');HM.className='hm';var hs=document.createElement('select');hs.setAttribute('aria-label','Colour scheme');
   HARM.forEach(function(x){var o=document.createElement('option');o.value=x[0];o.textContent=x[1];if(x[0]===hMode)o.selected=true;hs.appendChild(o)});
   hs.onchange=function(){hMode=hs.value;draw()};HM.appendChild(hs);p.appendChild(HM);
   var hl=harmony(curCol,hMode);p.appendChild(row(hl,use,'None'));
   var HB=document.createElement('div');HB.className='rw';var ha=document.createElement('button');ha.type='button';ha.textContent='＋ Add these to the deck palette';
   ha.onclick=function(){var a=pal(),n=0;hl.forEach(function(c){if(a.length<MAXP&&a.indexOf(c)<0){a.push(c);n++}});setPal(a);msg=n?'Added '+n+' colour'+(n>1?'s':'')+' to the deck palette':'Those colours are already in the palette (or it is full)';draw()};HB.appendChild(ha);p.appendChild(HB);
   /* palette as text */
   h5('Share the palette as text');
   var ta=document.createElement('textarea');ta.setAttribute('aria-label','Palette as hex codes');ta.spellcheck=false;ta.placeholder='Paste hex codes here, e.g. #2d5bff #00b3a4 #ffe066';ta.value=pal().join(' ');p.appendChild(ta);
   var TB=document.createElement('div');TB.className='rw';
   var cb=document.createElement('button');cb.type='button';cb.textContent='Copy palette';cb.onclick=function(){var t=pal().join(' ');if(!t){msg='The deck palette is empty.';draw();return}try{navigator.clipboard.writeText(t).then(function(){msg='Copied '+pal().length+' colours';draw()},function(){ta.focus();ta.select();msg='Press Ctrl+C to copy the selected codes'})}catch(e){ta.focus();ta.select();msg='Press Ctrl+C to copy the selected codes'}};
   var ib=document.createElement('button');ib.type='button';ib.textContent='Use pasted codes as palette';ib.onclick=function(){var a=parseList(ta.value).slice(0,MAXP);if(!a.length){msg='No colour codes found. Use codes such as #2d5bff.';draw();return}setPal(a);msg='Palette set to '+a.length+' colour'+(a.length>1?'s':'');draw()};
   TB.appendChild(cb);TB.appendChild(ib);p.appendChild(TB);syncList();
   /* replace everywhere */
   h5('Change one colour in all slides');
   var RP=document.createElement('div');RP.className='rp';
   var sl=document.createElement('select');sl.setAttribute('aria-label','Colour to replace');
   if(!dc.length)sl.innerHTML='<option value="">No colours to replace</option>';else dc.forEach(function(x){var o=document.createElement('option');o.value=x.h;o.textContent=x.h+' · '+x.n+' use'+(x.n>1?'s':'');sl.appendChild(o)});
   if(fromSel&&dc.some(function(x){return x.h===fromSel}))sl.value=fromSel;
   var mini=document.createElement('span');mini.className='mini';mini.style.background=sl.value||'transparent';
   sl.onchange=function(){fromSel=sl.value;mini.style.background=sl.value||'transparent'};
   var to=document.createElement('input');to.type='color';to.value=curCol;to.setAttribute('aria-label','New colour');
   var go=document.createElement('button');go.type='button';go.textContent='Replace';go.className='sfp-i';go.style.cssText='width:auto;margin:0;min-height:40px;padding:5px 12px';go.disabled=!dc.length;
   go.onclick=function(){var f=sl.value;if(!f)return;var n=replaceAll(f,to.value);msg=n?'Changed '+f+' to '+hex(to.value)+' in '+n+' place'+(n>1?'s':'')+'. Theme colours are not changed.':'Nothing changed.';say(msg);draw()};
   RP.appendChild(mini);RP.appendChild(sl);RP.appendChild(to);RP.appendChild(go);p.appendChild(RP)}
  draw()});
 /* record every colour chosen with any colour box in the app */
 document.addEventListener('change',function(e){var t=e.target;if(t&&t.matches&&t.matches('input[type="color"]')&&!t.closest('.sfp-cl'))addRecent(t.value)},true);
 window.sfColors={harmony:harmony,contrast:ratio,parseList:parseList,syncList:syncList,hex:hex,recent:recent,addRecent:addRecent,palette:pal,setPalette:setPal,deckColours:deckColours,themeColours:themeColours,replaceAll:replaceAll,apply:applyColour,eyedropper:eye,pickFromSlide:pickFromSlide,ui:ui};
}catch(e){try{console.error('plan09',e)}catch(_){}}})();
;
/* JS#273 id=sf-p09-help (L30268-30268) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p09]'))hp.insertAdjacentHTML('beforeend','<table data-p09><tr><td>Colours: eyedropper, recent and deck palette</td><td>The “🎨 Colours” button opens a colour panel. Pick a colour with the eyedropper (Chrome or Edge on a computer; on a phone, tap the slide to copy a colour), or tap a recent, theme, deck-palette or used-in-deck colour, then apply it to the selected item or highlighted text as Text, Fill or Border. The deck palette is saved with the file and becomes the theme colours of a PowerPoint download. “Change one colour in all slides” swaps a colour everywhere at once (Undo brings it back). The panel also shows the contrast of the chosen colour on the slide background (AA / AAA), suggests matching colours (complementary, analogous, triadic, shades and more) that you can add to the palette in one tap, and lets you copy the palette as text or paste hex codes to set it. Every colour box in the app now offers the deck palette and recent colours as suggestions</td></tr></table>')}catch(e){}})();
;
/* JS#274 id=sf_p10_js (L30286-30427) */
(function(){try{
 if(window.sfMorph||!window.sfPlan)return;
 /* ---- engine: works on any two slide elements, also copied into the exported web page ---- */
 function sfMorphNorm(s){return String(s||'').replace(/\s+/g,' ').trim().toLowerCase().slice(0,80)}
 function sfMorphUnits(sl){
  var all=[].slice.call(sl.querySelectorAll('*')),out=[],SR=sl.getBoundingClientRect(),area=SR.width*SR.height,skip=null;
  for(var i=0;i<all.length&&out.length<80;i++){var e=all[i];
   if(skip&&skip.contains(e))continue;
   var tg=e.tagName.toLowerCase();
   if(tg==='style'||tg==='script'||tg==='br'||(tg!=='svg'&&e.closest&&e.closest('svg')))continue;
   var cs=getComputedStyle(e);
   if(cs.display==='none'||cs.visibility==='hidden'||cs.display==='inline'||cs.display==='contents')continue;
   var r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
   if(r.width*r.height>area*0.9)continue;
   var kind=null;
   if(tg==='img'||tg==='svg'||tg==='video'||tg==='canvas')kind='media';
   else{
    var blocks=0;for(var c=e.firstElementChild;c;c=c.nextElementSibling){var cd=getComputedStyle(c).display;if(cd!=='inline'&&cd!=='none'&&cd!=='contents'&&c.tagName!=='BR')blocks++}
    var txt=(e.textContent||'').trim();
    if(!blocks&&txt)kind='text';
    else if(e.hasAttribute('data-morph'))kind='shape';
    else{var bg=cs.backgroundColor,vis=(bg&&!/rgba\(0, 0, 0, 0\)|transparent/.test(bg))||(cs.backgroundImage&&cs.backgroundImage!=='none')||parseFloat(cs.borderTopWidth)>0||(cs.boxShadow&&cs.boxShadow!=='none');if(vis)kind='shape'}
   }
   if(!kind)continue;
   out.push({el:e,idx:i,kind:kind});
   if(kind==='text'||kind==='media')skip=e}
  return out}
 function sfMorphItems(sl,R,k){
  return sfMorphUnits(sl).map(function(u){var e=u.el,r=e.getBoundingClientRect(),cs=getComputedStyle(e),tg=e.tagName.toLowerCase(),key=null,nm=e.getAttribute('data-morph');
   if(nm)key='n:'+nm;else if(u.kind==='text')key='t:'+tg+':'+sfMorphNorm(e.textContent);else if(tg==='img'){var s=e.getAttribute('src')||'';key='i:'+s.length+':'+s.slice(0,60)+s.slice(-30)}
   return{el:e,idx:u.idx,kind:u.kind,key:key,x:(r.left-R.left)/k,y:(r.top-R.top)/k,w:r.width/k,h:r.height/k,op:parseFloat(cs.opacity),col:cs.color,bg:cs.backgroundColor,rad:cs.borderTopLeftRadius}})}
 function sfMorphSnap(sl){
  if(!sl||!sl.getBoundingClientRect||!sl.cloneNode)return null;
  try{[].forEach.call((sl.parentNode||document).querySelectorAll('.sf-morph-ov'),function(n){n.remove()})}catch(e){}
  var R=sl.getBoundingClientRect();if(!R.width)return null;
  var k=R.width/(sl.offsetWidth||R.width)||1;
  return{items:sfMorphItems(sl,R,k),clone:sl.cloneNode(true)}}
 function sfMorphRun(snap,ns,host,ms){
  if(!snap||!ns||!host||!ns.animate)return 0;
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return 0}catch(e){}
  ms=ms||700;
  var R=ns.getBoundingClientRect(),k=R.width/(ns.offsetWidth||R.width)||1,cur=sfMorphItems(ns,R,k),old=snap.items,used={},matched=0;
  cur.forEach(function(n){if(!n.key)return;for(var j=0;j<old.length;j++){if(!used[j]&&old[j].key===n.key){used[j]=1;n.m=old[j];break}}});
  var cand=[];
  cur.forEach(function(n,a){if(n.m||n.kind==='text'||(n.key&&n.key.charAt(0)==='n'))return;
   old.forEach(function(o,j){if(used[j]||o.kind!==n.kind||(o.key&&o.key.charAt(0)==='n'))return;
    cand.push([Math.abs(o.x+o.w/2-n.x-n.w/2)+Math.abs(o.y+o.h/2-n.y-n.h/2)+Math.abs(o.w-n.w)+Math.abs(o.h-n.h),a,j])})});
  cand.sort(function(x,y){return x[0]-y[0]});
  var lim=(ns.offsetWidth||960)*1.2;
  cand.forEach(function(c){var n=cur[c[1]];if(n.m||used[c[2]]||c[0]>lim)return;used[c[2]]=1;n.m=old[c[2]]});
  var EZ='cubic-bezier(.4,0,.2,1)';
  cur.forEach(function(n){var e=n.el;
   if(n.m){matched++;var o=n.m,sx=n.w?o.w/n.w:1,sy=n.h?o.h/n.h:1,dx=o.x-n.x,dy=o.y-n.y;
    var moved=Math.abs(dx)+Math.abs(dy)>0.5||Math.abs(sx-1)>0.005||Math.abs(sy-1)>0.005;
    var a={transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',transformOrigin:'0 0'},b={transform:'none',transformOrigin:'0 0'},ch=false;
    if(o.col!==n.col){a.color=o.col;b.color=n.col;ch=true}
    if(o.bg!==n.bg){a.backgroundColor=o.bg;b.backgroundColor=n.bg;ch=true}
    if(Math.abs((o.op||1)-(n.op||1))>0.01){a.opacity=o.op;b.opacity=n.op;ch=true}if(o.rad&&n.rad&&o.rad!==n.rad){a.borderRadius=o.rad;b.borderRadius=n.rad;ch=true}
    if(moved||ch)e.animate([a,b],{duration:ms,easing:EZ,fill:'backwards'})}
   else e.animate([{opacity:0},{opacity:n.op||1}],{duration:ms*0.55,delay:ms*0.45,easing:'ease-out',fill:'backwards'})});
  var ov=document.createElement('div');ov.className='sf-morph-ov';
  ov.style.cssText='position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:4;overflow:hidden';
  var cl=snap.clone;cl.style.animation='none';
  [].forEach.call(cl.querySelectorAll('[style*="animation"]'),function(x){x.style.animation='none'});
  var all=cl.querySelectorAll('*');old.forEach(function(o,j){if(used[j]&&all[o.idx])all[o.idx].style.visibility='hidden'});
  ov.appendChild(cl);host.appendChild(ov);
  var fo=ov.animate([{opacity:1},{opacity:0}],{duration:ms*0.5,easing:'ease-in',fill:'forwards'});
  fo.onfinish=function(){if(ov.parentNode)ov.parentNode.removeChild(ov)};
  setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov)},ms+900);
  return matched}
 var SRC=[sfMorphNorm,sfMorphUnits,sfMorphItems,sfMorphSnap,sfMorphRun].map(function(f){return f.toString()}).join('\n');
 /* ---- slide show: replace the older simple Morph with this one ---- */
 function $(s,r){return (r||document).querySelector(s)}
 function say(m){sfPlan.toast(m)}
 function msNow(){var m=deck&&deck.cfg&&deck.cfg.morph&&+deck.cfg.morph.ms;return m>=200&&m<=3000?m:700}
 var lastPi=-1,base=window.show;
 if(typeof base==='function'&&!base.__p10){
  window.show=function(){
   var pres=document.getElementById('pres'),use=false;
   try{use=!!(pres&&pres.classList.contains('on')&&(deck.tr==='mo'||deck.slides.some(function(s){return s.tr==='mo'})))}catch(e){}
   if(!use){lastPi=pi;return base.apply(this,arguments)}
   var snap=null,saved=[],from=lastPi,back=false;try{back=from>pi&&deck.slides[from]&&((deck.slides[from].tr||deck.tr)==='mo')}catch(e){}
   try{if(lastPi>=0&&lastPi!==pi)snap=sfMorphSnap(pres.querySelector('.slide'))}catch(e){snap=null}
   if(deck.tr==='mo'){saved.push([deck,'tr']);deck.tr='none'}
   deck.slides.forEach(function(s){if(s.tr==='mo'){saved.push([s,'tr']);s.tr='none'}});
   var r;try{r=base.apply(this,arguments)}finally{saved.forEach(function(x){x[0][x[1]]='mo'})}
   try{var ns=pres.querySelector('.slide');if(snap&&ns&&lastPi!==pi&&deck.slides[pi]&&(((deck.slides[pi].tr||deck.tr)==='mo')||back))sfMorphRun(snap,ns,pres,msNow())}catch(e){}
   lastPi=pi;return r};
  window.show.__p10=1;
  try{new MutationObserver(function(){var p=document.getElementById('pres');if(p&&!p.classList.contains('on'))lastPi=-1}).observe(document.getElementById('pres'),{attributes:true,attributeFilter:['class']})}catch(e){}}
 /* ---- which objects will glide (read from the slide code) ---- */
  function keysOf(h){var d=new DOMParser().parseFromString('<div>'+(h||'')+'</div>','text/html'),t=[],im=[],nm=[],sh=0;
   [].forEach.call(d.body.querySelectorAll('[data-morph]'),function(e){nm.push(e.getAttribute('data-morph'))});
   [].forEach.call(d.body.querySelectorAll('img'),function(e){var u=e.getAttribute('src')||'';im.push(u.length+':'+u.slice(0,60)+u.slice(-30))});
   [].forEach.call(d.body.querySelectorAll('h1,h2,h3,h4,p,li,span,div'),function(e){if(e.querySelector('h1,h2,h3,h4,p,li,div'))return;var x=sfMorphNorm(e.textContent);if(x)t.push(x)});
   [].forEach.call(d.body.querySelectorAll('[style*="background"],[data-shape]'),function(){sh++});
   return{t:t,im:im,nm:nm,sh:sh}}
  function common(a,b){var n=0,u=b.slice();a.forEach(function(x){var i=u.indexOf(x);if(i>=0){u.splice(i,1);n++}});return n}
  function checkAll(){var out=[];
   deck.slides.forEach(function(s,i){if(!((s.tr||deck.tr)==='mo'))return;
    if(i===0){out.push({w:1,t:'Slide 1 has Morph but no slide before it, so it will just appear.'});return}
    var a=keysOf(deck.slides[i-1].h),b=keysOf(s.h),n=common(a.nm,b.nm)+common(a.t,b.t)+common(a.im,b.im),sh=Math.min(a.sh,b.sh);
    if(!n&&!sh)out.push({w:1,t:'Slide '+(i+1)+': nothing is shared with slide '+i+', so it will only fade. Duplicate the previous slide and change the copy.'});
    else out.push({w:0,t:'Slide '+(i+1)+': '+n+' matched by words, name or picture'+(sh?', plus up to '+sh+' shapes matched by position':'')+'.'})});
   return out}
  function badges(){try{var side=document.getElementById('side');if(!side)return;
   [].forEach.call(side.querySelectorAll('.item'),function(it){var i=+it.dataset.i,s=deck.slides[i],on=s&&((s.tr||deck.tr)==='mo'),b=it.querySelector('.sf-mo-b');
    if(on&&!b){b=document.createElement('span');b.className='sf-mo-b';b.textContent='⇄';b.title='Morph transition into this slide';if(getComputedStyle(it).position==='static')it.style.position='relative';it.appendChild(b)}else if(!on&&b)b.remove()})}catch(e){}}
  try{var sd=document.getElementById('side');if(sd){new MutationObserver(badges).observe(sd,{childList:true});badges()}}catch(e){}
  /* ---- popover ---- */
 var ui=sfPlan.add('sf_p10','⇄ Morph','Morph transition: objects glide from one slide to the next',function(p,close){
  p.classList.add('sfp-mo');var msg='';
  function undoPt(){try{_fc()}catch(e){}try{hpush()}catch(e){}}
  function draw(){
   p.innerHTML='';var sT=deck.slides[cur]&&deck.slides[cur].tr==='mo',dT=deck.tr==='mo',ms=msNow(),selOk=false,nm='';
   try{selOk=typeof sel!=='undefined'&&sel&&sel.isConnected&&sel.closest&&sel.closest('#frame');if(selOk)nm=sel.getAttribute('data-morph')||''}catch(e){}
   p.insertAdjacentHTML('beforeend','<h4>Morph transition</h4><div class="ctx">In the slide show, objects that appear on two slides in a row glide, resize and change colour from one place to the other. Text matches by its words, pictures by their file, and shapes by position. New objects fade in. Duplicate a slide, change the copy, and give the copy a Morph. Going back from a Morph slide glides in reverse. Slides with Morph show a ⇄ badge in the slide list.</div>'+
    '<div class="rw"><button type="button" class="'+(sT?'on':'')+'" id="sf_mo_s" aria-pressed="'+sT+'">'+(sT?'✓ Slide '+(cur+1)+' uses Morph (tap to remove)':'Use Morph into slide '+(cur+1))+'</button></div>'+
    '<div class="rw"><button type="button" class="'+(dT?'on':'')+'" id="sf_mo_d" aria-pressed="'+dT+'">'+(dT?'✓ Whole deck uses Morph (tap to remove)':'Use Morph for the whole deck')+'</button></div>'+
    '<div class="rw"><button type="button" id="sf_mo_ck">✔ Check all Morph slides</button></div><div id="sf_mo_res" aria-live="polite"></div>'+
     '<div class="rw"><button type="button" id="sf_mo_dup">⧉ Duplicate this slide as a Morph step</button><button type="button" class="pri" id="sf_mo_pv">▶ Preview this transition</button></div>'+
    '<h5>Speed</h5><select id="sf_mo_ms" aria-label="Morph speed"><option value="450">Fast (0.45 s)</option><option value="700">Normal (0.7 s)</option><option value="1100">Slow (1.1 s)</option><option value="1600">Very slow (1.6 s)</option></select>'+
    '<h5>Match objects by name (optional)</h5><input type="text" id="sf_mo_nm" maxlength="30" placeholder="'+(selOk?'Name for the selected object':'Select an object on the slide first')+'" aria-label="Morph name of the selected object" value="'+nm.replace(/"/g,'&quot;')+'"'+(selOk?'':' disabled')+'>'+
    '<div class="rw"><button type="button" id="sf_mo_set"'+(selOk?'':' disabled')+'>Set name</button><button type="button" id="sf_mo_clr"'+(selOk&&nm?'':' disabled')+'>Clear name</button></div><div class="ctx" id="sf_mo_msg" role="status" aria-live="polite"></div>');
   $('#sf_mo_msg',p).textContent=msg||'Objects with the same name on two slides always morph into each other, even if their words change.';
   var sel0=$('#sf_mo_ms',p);sel0.value=String(ms);if(sel0.value!==String(ms)){var o=document.createElement('option');o.value=String(ms);o.textContent=(ms/1000)+' s';sel0.appendChild(o);sel0.value=String(ms)}
   sel0.onchange=function(){undoPt();if(!deck.cfg||typeof deck.cfg!=='object')deck.cfg={};deck.cfg.morph={ms:+sel0.value};try{save()}catch(e){}msg='Morph speed set to '+(+sel0.value/1000)+' s';say(msg);draw()};
   $('#sf_mo_s',p).onclick=function(){undoPt();var s=deck.slides[cur];if(s.tr==='mo'){delete s.tr}else s.tr='mo';var b=$('#str');if(b)b.value=s.tr||'';try{save()}catch(e){}msg=s.tr?'Slide '+(cur+1)+' will morph in from the slide before it.':'Morph removed from slide '+(cur+1);say(msg);draw()};
   $('#sf_mo_d',p).onclick=function(){undoPt();if(deck.tr==='mo')deck.tr='';else deck.tr='mo';var b=$('#tr');if(b)b.value=deck.tr||'';try{save()}catch(e){}msg=deck.tr==='mo'?'Every slide morphs from the one before.':'Deck transition cleared';say(msg);draw()};
   $('#sf_mo_dup',p).onclick=function(){undoPt();var c=Object.assign({},deck.slides[cur]);delete c.zid;c.tr='mo';deck.slides.splice(cur+1,0,c);go(cur+1);msg='Slide copied with Morph. Change the copy: move, resize or recolour objects.';say(msg);draw()};
   $('#sf_mo_ck',p).onclick=function(){var r=checkAll(),h=$('#sf_mo_res',p);h.innerHTML='';if(!r.length){h.innerHTML='<div class="ck">No slide uses Morph yet.</div>';return}r.forEach(function(x){var d=document.createElement('div');d.className='ck'+(x.w?' w':'');d.textContent=(x.w?'⚠ ':'✓ ')+x.t;h.appendChild(d)})};
    $('#sf_mo_pv',p).onclick=function(){if(cur<1){msg='Morph needs a slide before this one. Add or choose a later slide.';draw();return}
    if(!(deck.slides[cur].tr==='mo'||deck.tr==='mo')){msg='Turn on Morph for this slide first.';draw();return}
    var t=cur;close();go(t-1);play();setTimeout(function(){try{pi=t;show()}catch(e){}},1000)};
   $('#sf_mo_set',p).onclick=function(){var v=$('#sf_mo_nm',p).value.trim().replace(/[^\w \-]/g,'').slice(0,30);if(!v){msg='Type a name first.';draw();return}
    try{sel.setAttribute('data-morph',v);commit();msg='Named “'+v+'”. Give the same name to an object on the next slide.'}catch(e){msg='Select an object first.'}draw()};
   $('#sf_mo_clr',p).onclick=function(){try{sel.removeAttribute('data-morph');commit();msg='Name removed'}catch(e){}draw()}}
  draw()});
 window.sfMorph={check:checkAll,src:SRC,snap:sfMorphSnap,run:sfMorphRun,units:sfMorphUnits,ui:ui,ms:msNow};
}catch(e){try{console.error('plan10',e)}catch(_){}}})();
;
/* JS#275 id=sf_p11_js (L30449-30558) */
(function(){try{
 if(window.sfPics||!window.sfPlan)return;
 function $(s,r){return (r||document).querySelector(s)}
 function say(m){sfPlan.toast(m)}
 function heart(){var o=[];for(var i=0;i<40;i++){var t=i/40*2*Math.PI,x=16*Math.pow(Math.sin(t),3),y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);o.push(((x+17)/34*100).toFixed(1)+'% '+((17-y-1)/34*100+3).toFixed(1)+'%')}return'polygon('+o.join(',')+')'}
 var SHAPES=[
  ['rect','Rectangle',{rad:'0',clip:''}],['round','Rounded',{rad:'18%',clip:''}],['circle','Circle / oval',{rad:'50%',clip:''}],['pill','Pill',{rad:'999px',clip:''}],
  ['tri','Triangle',{clip:'polygon(50% 0,100% 100%,0 100%)'}],['dia','Diamond',{clip:'polygon(50% 0,100% 50%,50% 100%,0 50%)'}],
  ['pent','Pentagon',{clip:'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)'}],['hex','Hexagon',{clip:'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)'}],
  ['oct','Octagon',{clip:'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)'}],
  ['star','Star',{clip:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'}],
  ['heart','Heart',{clip:heart()}],['para','Slanted',{clip:'polygon(20% 0,100% 0,80% 100%,0 100%)'}],
  ['chev','Chevron',{clip:'polygon(0 0,75% 0,100% 50%,75% 100%,0 100%,25% 50%)'}],['arrow','Arrow',{clip:'polygon(0 20%,60% 20%,60% 0,100% 50%,60% 100%,60% 80%,0 80%)'}],
  ['talk','Speech bubble',{clip:'polygon(0 0,100% 0,100% 75%,40% 75%,20% 100%,22% 75%,0 75%)'}],['plus','Cross',{clip:'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)'}]];
 var SQ={circle:1,tri:0,dia:1,pent:1,hex:1,oct:1,star:1,heart:1,plus:1};
 var PRE=[['none','Original',{}],['bw','Black & white',{g:100}],['noir','Noir',{g:100,c:135,b:90}],['sepia','Sepia',{se:80}],['vint','Vintage',{se:35,c:90,b:105,s:80}],
  ['warm','Warm',{se:20,s:120,h:-12}],['cool','Cool',{h:14,s:110}],['vivid','Vivid',{s:155,c:110}],['fade','Faded',{c:80,b:112,s:80}],['drama','Dramatic',{c:145,s:120,b:88}],['bright','Bright',{b:122,c:105,s:110}],['blur','Soft blur',{bl:5}]];
 var DEF={b:100,c:100,s:100,h:0,bl:0,g:0,se:0};
 function fstr(f){var o=[];if(f.b!==100)o.push('brightness('+f.b+'%)');if(f.c!==100)o.push('contrast('+f.c+'%)');if(f.s!==100)o.push('saturate('+f.s+'%)');if(f.h)o.push('hue-rotate('+f.h+'deg)');if(f.g)o.push('grayscale('+f.g+'%)');if(f.se)o.push('sepia('+f.se+'%)');if(f.bl)o.push('blur('+f.bl+'px)');return o.join(' ')}
 function selImg(){try{var s=(typeof sel!=='undefined'&&sel&&sel.isConnected&&sel.closest&&sel.closest('#frame'))?sel:null;
  if(s){if(s.tagName==='IMG')return s;var i=s.querySelector('img');if(i)return i;var sl=s.closest('.imgslot');if(sl){i=sl.querySelector('img');if(i)return i}}
  var all=document.querySelectorAll('#frame .slide img');if(all.length===1&&!s)return all[0]}catch(e){}return null}
 function wrap(img){return img.parentElement}
 function getS(img){var f=Object.assign({},DEF),z=1,px=50,py=50,fh=0,fv=0,sh='',op=100,bw=0,bc='#ffffff',rad=null;
  try{var j=JSON.parse(img.getAttribute('data-sf-f')||'{}');Object.keys(DEF).forEach(function(k){if(typeof j[k]==='number')f[k]=j[k]})}catch(e){}
  try{var v=JSON.parse(img.getAttribute('data-sf-v')||'{}');if(v.z>=1&&v.z<=4)z=v.z;if(v.x>=0&&v.x<=100)px=v.x;if(v.y>=0&&v.y<=100)py=v.y;fh=v.fh?1:0;fv=v.fv?1:0}catch(e){}
  sh=wrap(img).getAttribute('data-sf-shape')||img.getAttribute('data-sf-shape')||'';
  var o=parseFloat(img.style.opacity);if(o>=0&&o<=1)op=Math.round(o*100);
  bw=parseFloat(img.style.borderTopWidth)||0;var cs=img.style.borderColor;if(cs){var m=cs.match(/\d+/g);if(m&&m.length>=3)bc='#'+m.slice(0,3).map(function(n){return('0'+(+n).toString(16)).slice(-2)}).join('')}
  var rr=parseFloat(img.style.borderRadius);rad=isNaN(rr)?null:rr;
  return{f:f,z:z,x:px,y:py,fh:fh,fv:fv,sh:sh,op:op,bw:bw,bc:bc,rad:rad}}
 function applyF(img,f){var s=fstr(f);img.style.filter=s;if(s)img.setAttribute('data-sf-f',JSON.stringify(f));else img.removeAttribute('data-sf-f')}
 function applyV(img,v){var w=wrap(img),z=v.z,tx=(0.5-v.x/100)*(z-1)*100,ty=(0.5-v.y/100)*(z-1)*100,sx=z*(v.fh?-1:1),sy=z*(v.fv?-1:1);
  img.style.transformOrigin='50% 50%';
  img.style.transform=(z===1&&!v.fh&&!v.fv)?'':'translate('+tx.toFixed(2)+'%,'+ty.toFixed(2)+'%) scale('+sx+','+sy+')';
  if(z>1){w.style.overflow='hidden'}else if(w.style.overflow==='hidden'&&!wrap(img).classList.contains('imgslot')){w.style.overflow=''}
  if(z===1&&!v.fh&&!v.fv)img.removeAttribute('data-sf-v');else img.setAttribute('data-sf-v',JSON.stringify({z:z,x:v.x,y:v.y,fh:v.fh,fv:v.fv}))}
 function applyShape(img,key){var d=SHAPES.filter(function(x){return x[0]===key})[0];if(!d)return;var w=wrap(img),o=d[2];
  w.style.clipPath=o.clip||'';w.style.webkitClipPath=o.clip||'';
  if(o.clip){w.style.overflow='hidden';img.style.borderRadius='0'}else{img.style.borderRadius=o.rad||'0'}
  if(key==='rect'||key==='round'||key==='circle'||key==='pill'){w.removeAttribute('data-sf-shape')}else w.setAttribute('data-sf-shape',key);
  if(key==='circle'||key==='pill'||key==='round'||key==='rect'){img.setAttribute('data-sf-shape',key)}else img.removeAttribute('data-sf-shape')}
 function bake(img,cb){
  try{var w=wrap(img),S=getS(img),bw=w.offsetWidth||img.width,bh=w.offsetHeight||img.height,sc=Math.min(2,2400/Math.max(bw,bh,1)*1),nw=img.naturalWidth,nh=img.naturalHeight;
   if(!nw){cb('This picture has not loaded yet.');return}
   var W=Math.round(Math.max(bw*Math.max(1,Math.min(2,nw/bw)),40)),H=Math.round(W*bh/bw);if(W>2400){H=Math.round(H*2400/W);W=2400}
   var cv=document.createElement('canvas');cv.width=W;cv.height=H;var cx=cv.getContext('2d');
   cx.filter=fstr(S.f)||'none';
   var k=Math.max(W/nw,H/nh),dw=nw*k,dh=nh*k,tx=(0.5-S.x/100)*(S.z-1)*W,ty=(0.5-S.y/100)*(S.z-1)*H;
   cx.translate(W/2+tx,H/2+ty);cx.scale(S.z*(S.fh?-1:1),S.z*(S.fv?-1:1));cx.drawImage(img,-dw/2,-dh/2,dw,dh);
   var png=/^data:image\/(png|webp|gif|svg)/i.test(img.getAttribute('src')||''),u=cv.toDataURL(png?'image/png':'image/jpeg',0.92);
   img.setAttribute('src',u);img.style.filter='';img.style.transform='';img.removeAttribute('data-sf-f');img.removeAttribute('data-sf-v');cb('')}
  catch(e){cb('The browser would not let me flatten this picture (it comes from another website). Filters still work on screen.')}}
 var ui=sfPlan.add('sf_p11','🖼 Picture tools','Crop to a shape, zoom, flip, filters, border and corners for the selected picture',function(p,close){
  p.classList.add('sfp-pt');var img=null,msg='';
  function undoPt(){try{_fc()}catch(e){}try{lt=0;hpush()}catch(e){}}
  function done(m){try{commit()}catch(e){}try{lt=0;hpush()}catch(e){}if(m){msg=m;say(m);var c=$('#sf_pt_msg',p);if(c)c.textContent=m}}
  function sl(id,l,mn,mx,st,u){return '<div class="sl"><label for="'+id+'">'+l+'</label><input type="range" id="'+id+'" min="'+mn+'" max="'+mx+'" step="'+st+'"><output id="'+id+'o" data-u="'+(u||'')+'"></output></div>'}
  var h='<h4>Picture tools</h4><div class="ctx" id="sf_pt_msg" role="status" aria-live="polite"></div><fieldset id="sf_pt_fs">'+
   '<h5>Crop to shape</h5><div class="gr" id="sf_pt_sh"></div><div class="rw"><button type="button" id="sf_pt_sq">Make it 1:1 (square frame)</button></div>'+sl('sf_pt_rad','Corners',0,50,1,'%')+
   '<h5>Zoom and move inside the frame</h5>'+sl('sf_pt_z','Zoom',100,400,5,'%')+sl('sf_pt_x','Left ↔ right',0,100,1,'')+sl('sf_pt_y','Up ↕ down',0,100,1,'')+
   '<div class="rw"><button type="button" id="sf_pt_fh" aria-pressed="false">⇋ Flip left-right</button><button type="button" id="sf_pt_fv" aria-pressed="false">⇅ Flip up-down</button><button type="button" id="sf_pt_zr">Reset crop</button></div>'+
   '<h5>Filters</h5><div class="gr" id="sf_pt_pr"></div>'+sl('sf_pt_b','Brightness',50,150,1,'%')+sl('sf_pt_c','Contrast',50,160,1,'%')+sl('sf_pt_s','Colour',0,200,1,'%')+sl('sf_pt_h','Hue shift',-180,180,1,'°')+sl('sf_pt_bl','Blur',0,12,1,'px')+
   '<h5>Border and see-through</h5>'+sl('sf_pt_bw','Border',0,16,1,'px')+'<div class="rw"><label for="sf_pt_bc">Border colour</label><input type="color" id="sf_pt_bc" value="#ffffff"></div>'+sl('sf_pt_op','Opacity',20,100,1,'%')+
   '<div class="rw"><button type="button" class="pri" id="sf_pt_bk" title="Make the filters and crop part of the picture itself (best before exporting to PowerPoint)">Flatten into picture</button><button type="button" id="sf_pt_rs">Reset picture</button></div></fieldset>';
  p.insertAdjacentHTML('beforeend',h);
  var gs=$('#sf_pt_sh',p);SHAPES.forEach(function(d){var b=document.createElement('button');b.type='button';b.dataset.k=d[0];b.setAttribute('aria-label',d[1]);b.title=d[1];
   var i=document.createElement('i');if(d[2].clip)i.style.clipPath=d[2].clip;else i.style.borderRadius=d[2].rad==='0'?'0':d[2].rad;b.appendChild(i);b.appendChild(document.createTextNode(d[1]));gs.appendChild(b)});
  var gp=$('#sf_pt_pr',p);
  function sync(){img=selImg();var fs=$('#sf_pt_fs',p);fs.disabled=!img;
   $('#sf_pt_msg',p).textContent=msg||(img?'Editing the selected picture. Changes show right away.':'Select a picture on the slide first (tap it), or add one with “+ Image”.');
   gp.innerHTML='';
   PRE.forEach(function(d){var b=document.createElement('button');b.type='button';b.dataset.k=d[0];b.title=d[1];b.setAttribute('aria-label',d[1]+' filter');var t=document.createElement('img');t.alt='';if(img)t.src=img.getAttribute('src');var f=Object.assign({},DEF,d[2]);t.style.filter=fstr(f);b.appendChild(t);b.appendChild(document.createTextNode(d[1]));gp.appendChild(b)});
   if(!img)return;var S=getS(img);
   function set(id,v){var e=$('#'+id,p);e.value=v;var o=$('#'+id+'o',p);o.textContent=v+(o.dataset.u||'')}
   set('sf_pt_z',Math.round(S.z*100));set('sf_pt_x',S.x);set('sf_pt_y',S.y);set('sf_pt_b',S.f.b);set('sf_pt_c',S.f.c);set('sf_pt_s',S.f.s);set('sf_pt_h',S.f.h);set('sf_pt_bl',S.f.bl);set('sf_pt_bw',S.bw);set('sf_pt_op',S.op);
   set('sf_pt_rad',S.rad==null?0:Math.min(50,Math.round(S.rad)));$('#sf_pt_bc',p).value=S.bc;
   $('#sf_pt_fh',p).classList.toggle('on',!!S.fh);$('#sf_pt_fh',p).setAttribute('aria-pressed',!!S.fh);$('#sf_pt_fv',p).classList.toggle('on',!!S.fv);$('#sf_pt_fv',p).setAttribute('aria-pressed',!!S.fv);
   [].forEach.call(gs.children,function(b){b.classList.toggle('on',b.dataset.k===S.sh)});
   var fk=fstr(S.f);[].forEach.call(gp.children,function(b){var d=PRE.filter(function(x){return x[0]===b.dataset.k})[0];b.classList.toggle('on',fstr(Object.assign({},DEF,d[2]))===fk)})}
  sync();
  function cur(){return getS(img)}
  function liveF(id,key){var e=$('#'+id,p),o=$('#'+id+'o',p);e.addEventListener('input',function(){if(!img)return;o.textContent=e.value+(o.dataset.u||'');var S=cur();S.f[key]=+e.value;applyF(img,S.f)});e.addEventListener('change',function(){if(!img)return;undoPt();var S=cur();S.f[key]=+e.value;applyF(img,S.f);done();sync()})}
  liveF('sf_pt_b','b');liveF('sf_pt_c','c');liveF('sf_pt_s','s');liveF('sf_pt_h','h');liveF('sf_pt_bl','bl');
  function liveV(id,key,sc){var e=$('#'+id,p),o=$('#'+id+'o',p);function go(){var S=cur();S[key]=key==='z'?(+e.value)/100:+e.value;applyV(img,S)}
   e.addEventListener('input',function(){if(!img)return;o.textContent=e.value+(o.dataset.u||'');go()});e.addEventListener('change',function(){if(!img)return;undoPt();go();done()})}
  liveV('sf_pt_z','z');liveV('sf_pt_x','x');liveV('sf_pt_y','y');
  $('#sf_pt_rad',p).addEventListener('input',function(){if(!img)return;var v=+this.value;$('#sf_pt_rado',p).textContent=v+'%';wrap(img).style.clipPath='';img.style.borderRadius=v+'%'});
  $('#sf_pt_rad',p).addEventListener('change',function(){if(!img)return;undoPt();var v=+this.value;wrap(img).style.clipPath='';wrap(img).removeAttribute('data-sf-shape');img.style.borderRadius=v+'%';done();sync()});
  $('#sf_pt_bw',p).addEventListener('input',function(){if(!img)return;$('#sf_pt_bwo',p).textContent=this.value+'px';img.style.boxSizing='border-box';img.style.border=(+this.value)?this.value+'px solid '+$('#sf_pt_bc',p).value:'0'});
  $('#sf_pt_bw',p).addEventListener('change',function(){if(!img)return;undoPt();done()});
  $('#sf_pt_bc',p).addEventListener('change',function(){if(!img)return;undoPt();var w=+$('#sf_pt_bw',p).value||4;img.style.boxSizing='border-box';img.style.border=w+'px solid '+this.value;$('#sf_pt_bw',p).value=w;$('#sf_pt_bwo',p).textContent=w+'px';done()});
  $('#sf_pt_op',p).addEventListener('input',function(){if(!img)return;$('#sf_pt_opo',p).textContent=this.value+'%';img.style.opacity=this.value>=100?'':(this.value/100)});
  $('#sf_pt_op',p).addEventListener('change',function(){if(!img)return;undoPt();done()});
  gs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!img)return;undoPt();applyShape(img,b.dataset.k);var w=wrap(img);
   if(SQ[b.dataset.k]){var s=Math.min(w.offsetWidth,w.offsetHeight);if(w.style.width&&w.style.height){w.style.width=s+'px';w.style.height=s+'px'}}
   done('Shape: '+b.title);sync()});
  $('#sf_pt_sq',p).onclick=function(){if(!img)return;undoPt();var w=wrap(img),s=Math.min(w.offsetWidth,w.offsetHeight);w.style.width=s+'px';w.style.height=s+'px';done('Frame is now '+s+' × '+s+' px');sync()};
  gp.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!img)return;var d=PRE.filter(function(x){return x[0]===b.dataset.k})[0];undoPt();applyF(img,Object.assign({},DEF,d[2]));done('Filter: '+d[1]);sync()});
  function flip(k){return function(){if(!img)return;undoPt();var S=cur();S[k]=S[k]?0:1;applyV(img,S);done();sync()}}
  $('#sf_pt_fh',p).onclick=flip('fh');$('#sf_pt_fv',p).onclick=flip('fv');
  $('#sf_pt_zr',p).onclick=function(){if(!img)return;undoPt();applyV(img,{z:1,x:50,y:50,fh:0,fv:0});done('Crop reset');sync()};
  $('#sf_pt_bk',p).onclick=function(){if(!img)return;undoPt();bake(img,function(m){done(m||'Filters and crop are now part of the picture.');sync()})};
  $('#sf_pt_rs',p).onclick=function(){if(!img)return;undoPt();var w=wrap(img);applyF(img,Object.assign({},DEF));applyV(img,{z:1,x:50,y:50,fh:0,fv:0});w.style.clipPath='';w.style.webkitClipPath='';w.removeAttribute('data-sf-shape');img.removeAttribute('data-sf-shape');img.style.borderRadius='10px';img.style.border='';img.style.opacity='';done('Picture reset');sync()};
  var f=$('#frame');if(f){var on=function(){setTimeout(function(){if(p.classList.contains('on'))sync()},60)};f.addEventListener('click',on);p._off=on}
 });
 window.sfPics={shapes:SHAPES,presets:PRE,filter:fstr,state:getS,applyShape:applyShape,applyFilter:applyF,applyView:applyV,bake:bake,img:selImg,ui:ui};
}catch(e){try{console.error('plan11',e)}catch(_){}}})();
;
/* JS#276 id=sf-p11-help (L30559-30559) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p11]'))hp.insertAdjacentHTML('beforeend','<table data-p11><tr><td>Picture tools: crop to shape and filters</td><td>Tap a picture, then open “🖼 Picture tools”. Crop it to a circle, star, heart, hexagon and 12 more shapes, zoom and move the picture inside its frame, flip it, add a filter (black and white, sepia, vintage and more) or fine-tune brightness, contrast, colour, hue and blur, and add a border, rounded corners or see-through. The PowerPoint download keeps the crop shape, filters, zoom, flips, border and see-through automatically. “Flatten into picture” makes the look part of the picture itself for good. Undo reverses each change</td></tr></table>')}catch(e){}})();
;
/* JS#277 id=sf-p10-help (L30561-30561) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p10]'))hp.insertAdjacentHTML('beforeend','<table data-p10><tr><td>Morph transition</td><td>The “⇄ Morph” button makes objects glide, resize and change colour from one slide to the next in the show. Duplicate a slide, change the copy, then use Morph on it. Text matches by its words and pictures by file; give objects the same name to force a match. It works in the exported web page too. In PowerPoint the slide plays a fade instead. It is skipped if your device asks for reduced motion</td></tr></table>')}catch(e){}})();
;
/* JS#278 id=sf_p11b_js (L30563-30616) */
/* Step 11 (v2) · the PowerPoint download used to place the ORIGINAL photo: crop shape, filters, zoom, flips, border and see-through set in Picture tools were lost. Now each edited picture is rendered with its look (shape cut-out with transparent corners, filters, zoom/move, flips, border, opacity) just before the download, and the saved deck is not changed. */
(function(){try{
 if(window.sfPicsExport||!window.sfPics||typeof window.exportPptx!=='function')return;
 function $$(r,s){return [].slice.call(r.querySelectorAll(s))}
 function needs(im){var w=im.parentElement,st=im.style||{};
  return im.hasAttribute('data-sf-f')||im.hasAttribute('data-sf-v')||im.hasAttribute('data-sf-shape')||!!(w&&(w.hasAttribute('data-sf-shape')||(w.style&&w.style.clipPath)))||(parseFloat(st.borderTopWidth)||0)>0||(st.opacity!==''&&+st.opacity<1)}
 function num(t,len,sc){t=String(t).trim();var v=parseFloat(t);if(isNaN(v))return 0;return /%$/.test(t)?v/100*len:(/px$/.test(t)?v*sc:v*sc)}
 function poly(str,W,H,sc){var m=String(str||'').match(/polygon\(([^)]*)\)/i);if(!m)return null;var pts=m[1].split(',').map(function(p){var a=p.trim().split(/\s+/);return a.length>=2?[num(a[0],W,sc),num(a[1],H,sc)]:null}).filter(Boolean);return pts.length>=3?pts:null}
 function path(cx,W,H,pts,rx,ry){cx.beginPath();
  if(pts){pts.forEach(function(p,i){i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])});cx.closePath()}
  else if((rx>0||ry>0)&&cx.roundRect){cx.roundRect(0,0,W,H,[{x:Math.min(rx,W/2),y:Math.min(ry,H/2)}])}
  else cx.rect(0,0,W,H)}
 async function bakeOne(h,th){
  if(typeof h!=='string'||h.indexOf('<img')<0)return h;
  var t=document.createElement('template');t.innerHTML=h;var timgs=$$(t.content,'img'),flags=timgs.map(needs);
  if(!flags.some(Boolean))return h;
  var host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:'+(window.SFW||960)+'px;height:'+(window.SFH||540)+'px;pointer-events:none';
  var el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=typeof plain==='function'?plain(h):h;host.appendChild(el);document.body.appendChild(host);
  var changed=false;
  try{var ims=$$(el,'img');
   for(var i=0;i<ims.length&&i<timgs.length;i++){
    if(!flags[i])continue;var im=ims[i],ti=timgs[i];
    if(!/^data:image\//.test(im.getAttribute('src')||''))continue;
    try{if(!im.complete||!im.naturalWidth)await im.decode()}catch(e){continue}
    var nw=im.naturalWidth,nh=im.naturalHeight;if(!nw)continue;
    var slot=im.closest('.imgslot'),box=slot||im,bw=box.offsetWidth,bh=box.offsetHeight;if(bw<8||bh<8)continue;
    var S=sfPics.state(im),wr=im.parentElement,sc=Math.min(2,Math.max(1,nw/bw)),W=Math.round(bw*sc),H=Math.round(bh*sc);
    if(Math.max(W,H)>2400){var q=2400/Math.max(W,H);W=Math.round(W*q);H=Math.round(H*q);sc*=q}
    var clip=(wr&&wr.style&&wr.style.clipPath)||'',pts=poly(clip,W,H,sc),rx=0,ry=0,br=im.style.borderRadius||'';
    if(!pts&&br){if(/%/.test(br)){var v=parseFloat(br);rx=v/100*W;ry=v/100*H}else{var pv=parseFloat(br)||0;rx=ry=Math.min(pv*sc,Math.min(W,H)/2)}}
    var cv=document.createElement('canvas');cv.width=W;cv.height=H;var cx=cv.getContext('2d');if(!cx)continue;
    var fit=getComputedStyle(im).objectFit,k=(fit==='contain'||fit==='scale-down')?Math.min(W/nw,H/nh):Math.max(W/nw,H/nh),dw=nw*k,dh=nh*k;if(fit==='fill'){dw=W;dh=H}
    var tx=(0.5-S.x/100)*(S.z-1)*W,ty=(0.5-S.y/100)*(S.z-1)*H,op=S.op/100,F=sfPics.filter(S.f);
    cx.save();path(cx,W,H,pts,rx,ry);cx.clip();cx.globalAlpha=op;try{cx.filter=F||'none'}catch(e){}
    cx.translate(W/2+tx,H/2+ty);cx.scale(S.z*(S.fh?-1:1),S.z*(S.fv?-1:1));cx.drawImage(im,-dw/2,-dh/2,dw,dh);cx.restore();
    if(S.bw>0){cx.save();path(cx,W,H,pts,rx,ry);cx.clip();cx.globalAlpha=op;cx.lineWidth=2*S.bw*sc;cx.strokeStyle=S.bc;path(cx,W,H,pts,rx,ry);cx.stroke();cx.restore()}
    var needPng=!!pts||rx>0||ry>0||op<1||/^data:image\/(png|svg|gif|webp)/i.test(im.getAttribute('src')||'');
    var url=cv.toDataURL(needPng?'image/png':'image/jpeg',0.92);
    ti.setAttribute('src',url);['data-sf-f','data-sf-v','data-sf-shape'].forEach(function(a){ti.removeAttribute(a)});
    var tw=ti.parentElement;if(tw){tw.removeAttribute('data-sf-shape');if(tw.style){tw.style.clipPath='';tw.style.webkitClipPath=''}}
    ti.style.filter='';ti.style.transform='';ti.style.opacity='';ti.style.border='0';ti.style.borderRadius='0';ti.style.objectFit='cover';changed=true}
  }finally{host.remove()}
  return changed?t.innerHTML:h}
 var _ex=window.exportPptx;
 window.exportPptx=async function(only){
  var SL=Array.isArray(only)?only:(typeof deck!=='undefined'&&deck&&deck.slides)||[],saved=[];
  try{try{_fc()}catch(e){}
   for(var i=0;i<SL.length;i++){var s=SL[i];if(!s||typeof s.h!=='string')continue;var nh=await bakeOne(s.h,s.th);if(nh!==s.h){saved.push([s,s.h]);s.h=nh}}}
  catch(e){try{console.warn('sfPics export',e)}catch(_){}}
  try{return await _ex.apply(this,arguments)}finally{saved.forEach(function(a){a[0].h=a[1]})}};
 window.sfPicsExport={bakeSlide:bakeOne,needs:needs};
}catch(e){try{console.error('plan11b',e)}catch(_){}}})();
