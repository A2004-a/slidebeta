;
/* JS#316 id=sf_t01_js (L32391-32504) */
/* Template step 1 · Free layout: turn any template slide into independent objects you can move, resize and rotate like PowerPoint.
   Every title, text block, card, picture and shape becomes its own object with a fixed box; the look stays pixel-identical.
   "Flow layout" puts the slide back the way the template had it. */
(function(){try{
 var $q=function(s){return document.querySelector(s)},say=function(t){var e=$q('#stat');if(e)e.textContent=t};
 var st=document.createElement('style');st.id='sf_t01_css';
 st.textContent='#frame .slide .s>[data-sfo]{position:absolute!important;box-sizing:border-box;margin:0!important;max-width:none!important}'+
  '#frame .slide .s>[data-sfo]:hover{outline:2px dashed #7c9cff99;outline-offset:2px}'+
  '#frame .slide .s>[data-sfo].sel{outline:2px solid #4c6fff;outline-offset:2px}'+
  '#sf_t01_pill{position:fixed;right:14px;bottom:70px;z-index:9;background:#1f2937;color:#fff;border-radius:999px;padding:6px 12px;font:600 12px system-ui;display:none;box-shadow:0 4px 14px #0004}'+
  'body.sf-t01-free #sf_t01_pill{display:block}';
 document.head.appendChild(st);
 var INH=['color','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','textAlign','letterSpacing','textTransform','textShadow'];
 var LEAF=/^(H1|H2|H3|H4|H5|H6|P|UL|OL|TABLE|IMG|SVG|BLOCKQUOTE|PRE|FIGURE|CANVAS|VIDEO|BUTTON|I|B|SPAN|A)$/;
 function visual(cs){
  var bg=cs.backgroundColor,a=1;var m=/rgba?\(([^)]+)\)/.exec(bg);if(m){var p=m[1].split(',');if(p.length>3)a=parseFloat(p[3])}
  return (a>0.01&&bg!=='transparent')||cs.backgroundImage!=='none'||(parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none')||(parseFloat(cs.borderLeftWidth)>0&&cs.borderLeftStyle!=='none')||cs.boxShadow!=='none';
 }
 function hasOwnText(el){return[].some.call(el.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()})}
 function isUnit(el){
  var cs=getComputedStyle(el);
  if(cs.position==='absolute'||cs.position==='fixed')return null;           /* already free */
  if(cs.display==='none')return null;
  if(LEAF.test(el.tagName))return true;
  if(/(^|\s)(card|tile|circ|chev|big|ico|donut|bars|fun|chart|imgslot|ed|fx)(\s|$)/.test(el.className||''))return true;
  if(el.hasAttribute('data-sf-widget'))return true;
  if(el.querySelector('.s')||el.querySelector('canvas,video,iframe'))return true;   /* nested slide preview / media: one object */
  if(cs.overflow==='hidden'||cs.overflowX==='hidden'||cs.transform!=='none')return true;
  if(hasOwnText(el))return true;
  if(!el.children.length)return true;                                        /* empty decorative box */
  if(visual(cs))return true;                                                 /* panel with a look: keep as one object */
  return false;                                                              /* plain wrapper (cols/row/grid): look inside */
 }
 var ZA=new WeakMap();
 function collect(parent,out,za){
  za=za||1;
  [].forEach.call(parent.children,function(el){
   var u=isUnit(el);
   if(u===null)return;
   if(u){ZA.set(el,za);out.push(el)}else collect(el,out,za*(parseFloat(getComputedStyle(el).zoom)||1));
  });
 }
 function slideEl(){return $q('#frame .slide')}
 function isFree(s){return !!(s&&s.querySelector(':scope>[data-sfo]'))}
 function makeFree(){
  var sl=slideEl();if(!sl)return 0;var s=sl.querySelector('.s');if(!s)return 0;
  if(typeof sel!=='undefined'&&sel&&typeof deselect==='function')deselect();
  var sr=s.getBoundingClientRect(),k=sr.width/(s.offsetWidth||1)||1;
  var list=[];collect(s,list);
  if(!list.length)return 0;
  var scs=getComputedStyle(s);
  var data=list.map(function(el){
   var r=el.getBoundingClientRect(),cs=getComputedStyle(el),inh={};
   if(el.parentNode!==s){INH.forEach(function(p){if(cs[p]!==scs[p])inh[p]=cs[p]})}
   var z=(parseFloat(cs.zoom)||1)*(ZA.get(el)||1);
   var cw=s.clientWidth-parseFloat(scs.paddingLeft)-parseFloat(scs.paddingRight),pad=(r.width/k/z<cw*0.97&&hasOwnText(el))?4:0;
   return{z:z,el:el,x:(r.left-sr.left)/k/z-(cs.textAlign==='center'?pad/2:(cs.textAlign==='right'||cs.textAlign==='end')?pad:0),y:(r.top-sr.top)/k/z,w:r.width/k/z+pad,h:r.height/k/z,inh:inh,mt:cs.marginTop};
  });
  /* remember how the slide was, so Flow layout can undo this */
  var rec=deck.slides[cur];rec.flow=s.innerHTML;
  var wrappers=new Set();
  data.forEach(function(d){
   var el=d.el;if(el.parentNode!==s)wrappers.add(el.parentNode);
   Object.keys(d.inh).forEach(function(p){el.style[p]=d.inh[p]});
   if(d.z!==1)el.style.zoom=String(Math.round(d.z*1000)/1000);
   el.style.position='absolute';
   el.style.left=Math.round(d.x*10)/10+'px';el.style.top=Math.round(d.y*10)/10+'px';
   el.style.width=Math.round(d.w*10)/10+'px';el.style.height=Math.round(d.h*10)/10+'px';
   el.style.margin='0';el.style.maxWidth='none';
   if(el.tagName==='UL'||el.tagName==='OL')el.style.overflow='visible';
   el.setAttribute('data-sfo','1');
   if(el.parentNode!==s)s.appendChild(el);
  });
  wrappers.forEach(function(w){if(w!==s&&!w.querySelector('*')&&!hasOwnText(w))w.remove()});
  /* remove wrappers that are now empty up the tree */
  wrappers.forEach(function(w){var p=w;while(p&&p!==s&&p.parentNode&&!p.children.length&&!hasOwnText(p)){var n=p.parentNode;p.remove();p=n}});
  s.style.display='block';
  if(typeof prep==='function')prep();
  commit();
  return data.length;
 }
 function flowBack(){
  var sl=slideEl();if(!sl)return false;var s=sl.querySelector('.s');var rec=deck.slides[cur];
  if(!s||!rec||!rec.flow)return false;
  s.innerHTML=rec.flow;s.style.display='';delete rec.flow;
  if(typeof prep==='function')prep();commit();return true;
 }
 function refresh(){
  var s=slideEl()&&slideEl().querySelector('.s'),f=isFree(s);
  document.body.classList.toggle('sf-t01-free',f);
  var b=$q('#sf_t01_b');if(b){b.textContent=f?'Flow layout':'Free layout';b.title=f?'Put the template back in its original flowing layout (undoes Free layout)':'Make every title, text, card and shape an independent object you can drag, resize and rotate'}
 }
 var b=document.createElement('button');b.className='btn';b.id='sf_t01_b';b.textContent='Free layout';
 var anchor=$q('#abx');if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(b,anchor);else document.body.appendChild(b);
 var pill=document.createElement('div');pill.id='sf_t01_pill';pill.textContent='Free layout · every object moves on its own';document.body.appendChild(pill);
 b.onclick=function(){
  var s=slideEl()&&slideEl().querySelector('.s');
  if(isFree(s)){say(flowBack()?'Flow layout restored':'Nothing to restore for this slide')}
  else{var n=makeFree();say(n?'Free layout: '+n+' objects can now be moved, resized and rotated on their own':'This slide has nothing to unlock')}
  refresh();
 };
 /* all slides at once */
 window.sfFreeAll=function(){
  var keep=cur,total=0;
  for(var i=0;i<deck.slides.length;i++){go(i);var s=slideEl()&&slideEl().querySelector('.s');if(s&&!isFree(s))total+=makeFree()}
  go(keep);refresh();say('Free layout applied to every slide ('+total+' objects)');return total;
 };
 window.sfFreeLayout={make:makeFree,back:flowBack,isFree:function(){return isFree(slideEl()&&slideEl().querySelector('.s'))},all:window.sfFreeAll};
 new MutationObserver(function(){refresh()}).observe($q('#frame'),{childList:true,subtree:false});
 refresh();
 var hp=$q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Free layout (templates like PowerPoint)</h4><table><tr><td>Free layout</td><td>Turns the template on this slide into separate objects. Every title, text block, card, picture and shape gets its own box, so you can drag it, resize it, rotate it, align it and layer it. The slide looks the same as before.</td></tr><tr><td>Flow layout</td><td>Puts the slide back the way the template built it, so text pushes other text down again. Edits made after Free layout are not kept.</td></tr></table>');
}catch(e){try{console.error('sf_t01',e)}catch(_){}}})();
;
/* JS#317 id=sf_t02_js (L32506-32601) */
/* Template step 2 · Eight resize handles, size/angle readout and keyboard resizing on every object (templates, cards, text, shapes, pictures).
   Drag a side to change one dimension, a corner to change both. Shift keeps the proportions, Alt resizes from the centre.
   Alt + arrow keys resize by 1 px (Shift: 10 px). The rotate handle shows its angle while you drag. */
(function(){try{
 var $q=function(s){return document.querySelector(s)},say=function(t){var e=$q('#stat');if(e)e.textContent=t};
 var st=document.createElement('style');
 st.textContent='#sf_t02{position:fixed;left:0;top:0;width:0;height:0;z-index:30;pointer-events:none;display:none;transform-origin:0 0}'+
  '#sf_t02.on{display:block}'+
  '#sf_t02 .h{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;background:#fff;border:2px solid #4c6fff;border-radius:3px;box-shadow:0 1px 4px #0005;pointer-events:auto;touch-action:none}'+
  '#sf_t02 .h.m{width:18px;height:10px;margin:-5px 0 0 -9px;border-radius:5px}'+
  '#sf_t02 .h.v{width:10px;height:18px;margin:-9px 0 0 -5px;border-radius:5px}'+
  '#sf_t02 .ln{position:absolute;left:0;top:0;border:1px solid #4c6fff88;pointer-events:none}'+
  '#sf_t02_tip{position:fixed;z-index:12;background:#111827;color:#fff;font:600 12px system-ui;padding:4px 8px;border-radius:6px;pointer-events:none;display:none;white-space:nowrap}'+
  'body:has(#sf_t02.on) #rzg{display:none!important}'+
  '@media (pointer:coarse){#sf_t02 .h{width:22px;height:22px;margin:-11px 0 0 -11px}#sf_t02 .h.m{width:30px;height:16px;margin:-8px 0 0 -15px}#sf_t02 .h.v{width:16px;height:30px;margin:-15px 0 0 -8px}}';
 document.head.appendChild(st);
 var box=document.createElement('div');box.id='sf_t02';box.innerHTML='<div class="ln"></div>';document.body.appendChild(box);
 var tip=document.createElement('div');tip.id='sf_t02_tip';document.body.appendChild(tip);
 var DIRS=[[-1,-1,'nwse-resize',''],[0,-1,'ns-resize','m'],[1,-1,'nesw-resize',''],[1,0,'ew-resize','v'],[1,1,'nwse-resize',''],[0,1,'ns-resize','m'],[-1,1,'nesw-resize',''],[-1,0,'ew-resize','v']];
 var hs=DIRS.map(function(d){var h=document.createElement('div');h.className='h '+d[3];h.style.cursor=d[2];h.dataset.dx=d[0];h.dataset.dy=d[1];box.appendChild(h);return h});
 var ln=box.firstChild;
 function fr(){return $q('#frame')}
 function S(){var f=fr();return f&&f.querySelector('.sel')}
 function ang(s){var r=getComputedStyle(s).rotate;if(r&&r!=='none'){var m=/(-?[\d.]+)(deg|rad|turn)?/.exec(r);if(m){var v=parseFloat(m[1]);return m[2]==='rad'?v*180/Math.PI:m[2]==='turn'?v*360:v}}
  var t=getComputedStyle(s).transform;if(t&&t!=='none'){var q=/matrix\(([^)]+)\)/.exec(t);if(q){var a=q[1].split(',').map(parseFloat);return Math.atan2(a[1],a[0])*180/Math.PI}}return 0}
 function scale(){var f=fr();return f.getBoundingClientRect().width/(window.SFW||960)}
 function geo(s){var cs=getComputedStyle(s),z=parseFloat(cs.zoom)||1;return{sc:+s.dataset.z||1,z:z,w:parseFloat(cs.width)||s.offsetWidth,h:parseFloat(cs.height)||s.offsetHeight,abs:cs.position==='absolute'}}
 function place(){
  var s=S();
  if(!s||!s.parentNode||document.querySelector('dialog[open]')||($q('#pres')&&$q('#pres').classList.contains('on'))||s.classList.contains('slide')||s.classList.contains('s')){box.classList.remove('on');return}
  var r=s.getBoundingClientRect(),g=geo(s),k=scale(),a=ang(s);
  var W=g.w*g.z*g.sc*k,H=g.h*g.z*g.sc*k,cx=r.left+r.width/2,cy=r.top+r.height/2;
  box.style.transform='translate('+cx+'px,'+cy+'px) rotate('+a+'deg) translate('+(-W/2)+'px,'+(-H/2)+'px)';
  ln.style.width=W+'px';ln.style.height=H+'px';
  hs.forEach(function(h){var dx=+h.dataset.dx,dy=+h.dataset.dy;h.style.left=((dx+1)/2*W)+'px';h.style.top=((dy+1)/2*H)+'px';h.style.display=(!dx&&H<28)||(!dy&&W<28)?'none':''});/* no room for middle handles on a thin line */
  box.classList.add('on');
 }
 var drag=null;
 function showTip(x,y,t){tip.textContent=t;tip.style.left=Math.min(innerWidth-120,x+14)+'px';tip.style.top=(y+16)+'px';tip.style.display='block'}
 hs.forEach(function(h){
  h.addEventListener('pointerdown',function(e){
   var s=S();if(!s)return;e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId);
   var g=geo(s),cs=getComputedStyle(s);
   drag={s:s,dx:+h.dataset.dx,dy:+h.dataset.dy,x:e.clientX,y:e.clientY,w:g.w,h:g.h,z:g.z,sc:g.sc,k:scale(),a:ang(s)*Math.PI/180,abs:g.abs,
    l:parseFloat(cs.left)||0,t:parseFloat(cs.top)||0,ox:+s.dataset.x||0,oy:+s.dataset.y||0,sc:+s.dataset.z||1,img:!!s.querySelector('img')||s.tagName==='IMG'||s.classList.contains('orb')};
  });
  h.addEventListener('pointermove',function(e){
   if(!drag)return;var d=drag,s=d.s;
   var ex=(e.clientX-d.x)/d.k,ey=(e.clientY-d.y)/d.k,c=Math.cos(-d.a),sn=Math.sin(-d.a);
   var lx=(ex*c-ey*sn)/(d.z*d.sc),ly=(ex*sn+ey*c)/(d.z*d.sc);               /* delta in the object's own (rotated) space */
   var dw=d.dx*lx*(e.altKey?2:1),dh=d.dy*ly*(e.altKey?2:1);
   if(d.dx&&d.dy&&(e.shiftKey||d.img)||(e.shiftKey&&(d.dx||d.dy))){
    var r=d.w/d.h;if(d.dx&&d.dy){if(Math.abs(dw)/d.w>=Math.abs(dh)/d.h)dh=dw/r;else dw=dh*r}else if(d.dx)dh=dw/r;else dw=dh*r;
   }
   var nw=Math.max(16,d.w+dw),nh=Math.max(12,d.h+dh);dw=nw-d.w;dh=nh-d.h;
   s.style.width=Math.round(nw*10)/10+'px';
   if(d.dy||e.shiftKey||d.img||s.style.height||d.abs)s.style.height=Math.round(nh*10)/10+'px';
   s.style.minHeight='0';
   /* keep the opposite edge (or the centre with Alt) where it was */
   var sx=e.altKey?-dw/2:(d.dx===-1?-dw:0),sy=e.altKey?-dh/2:(d.dy===-1?-dh:0);
   var cc=Math.cos(d.a),ss=Math.sin(d.a);
   var cxl=(e.altKey?0:d.dx*dw/2*d.sc),cyl=(e.altKey?0:d.dy*dh/2*d.sc);
   var gx=(cxl*cc-cyl*ss),gy=(cxl*ss+cyl*cc);                  /* centre moves in the page by this much */
   var px=gx-dw/2+(e.altKey?0:0),py=gy-dh/2;
   if(e.altKey){px=-dw/2;py=-dh/2}
   if(d.abs){s.style.left=Math.round((d.l+px)*10)/10+'px';s.style.top=Math.round((d.t+py)*10)/10+'px'}
   else if(px||py){var X=d.ox+px*d.z,Y=d.oy+py*d.z;s.dataset.x=X;s.dataset.y=Y;s.style.transform='translate('+X+'px,'+Y+'px) scale('+d.sc+')'}
   place();showTip(e.clientX,e.clientY,Math.round(nw)+' × '+Math.round(nh));
  });
  function end(e){if(!drag)return;drag=null;tip.style.display='none';try{h.releasePointerCapture(e.pointerId)}catch(_){}if(typeof commit==='function')commit();place()}
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
 });
 /* angle readout while rotating with the existing handle */
 var hr=$q('#sfh_r');
 if(hr){
  hr.addEventListener('pointerdown',function(){document.addEventListener('pointermove',rm,true);document.addEventListener('pointerup',ru,true)});
  var rm=function(e){var s=S();if(s)showTip(e.clientX,e.clientY,Math.round(ang(s))+'°')};
  var ru=function(){tip.style.display='none';document.removeEventListener('pointermove',rm,true);document.removeEventListener('pointerup',ru,true);place()};
 }
 /* keyboard: Alt + arrows */
 document.addEventListener('keydown',function(e){
  if(!e.altKey||e.ctrlKey||e.metaKey||!/^Arrow/.test(e.key))return;
  var s=S();if(!s)return;var ae=document.activeElement;if(ae&&ae!==s&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'||ae.tagName==='SELECT'))return;
  e.preventDefault();e.stopPropagation();
  var g=geo(s),v=e.shiftKey?10:1;
  if(e.key==='ArrowRight')s.style.width=(g.w+v)+'px';else if(e.key==='ArrowLeft')s.style.width=Math.max(16,g.w-v)+'px';
  else if(e.key==='ArrowDown'){s.style.height=(g.h+v)+'px';s.style.minHeight='0'}else{s.style.height=Math.max(12,g.h-v)+'px';s.style.minHeight='0'}
  if(typeof commit==='function')commit();place();say('Size '+Math.round(parseFloat(s.style.width)||g.w)+' × '+Math.round(parseFloat(s.style.height)||g.h));
 },true);
 var _pRaf=0;function placeSoon(){if(_pRaf||drag)return;_pRaf=requestAnimationFrame(function(){_pRaf=0;if(!drag)place()})}
 var _h2=window.hpos;if(typeof _h2==='function'){window.hpos=function(){var r=_h2.apply(this,arguments);placeSoon();return r}}
 ['click','pointerup','input','keyup'].forEach(function(ev){var f=fr();if(f)f.addEventListener(ev,placeSoon,true)});
 try{var f0=fr();if(f0&&window.ResizeObserver)new ResizeObserver(placeSoon).observe(f0);if(f0&&window.MutationObserver)new MutationObserver(placeSoon).observe(f0,{childList:true})}catch(_){}
 addEventListener('resize',placeSoon);
 var hp=$q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Resize handles</h4><table><tr><td>Drag a handle</td><td>Eight handles surround the selected object. Sides change one dimension, corners change both. A small label shows the size while you drag.</td></tr><tr><td>Shift / Alt</td><td>Shift keeps the proportions. Alt resizes from the centre.</td></tr><tr><td>Alt + arrow keys</td><td>Resize by 1 px (Shift: 10 px). Works on rotated objects too.</td></tr></table>');
 window.sfResizeHandles={place:place};
}catch(e){try{console.error('sf_t02',e)}catch(_){}}})();
;
/* JS#318 id=sf_t03_js (L32603-32723) */
/* Template step 3 · Change layout (visual picker that keeps your text) and Reset layout.
   Change layout lists layouts that fit the amount and kind of text on the slide, shows real previews, and pours the titles, paragraphs and
   bullets of the current slide into the one you pick. Objects you added yourself (text boxes, shapes, pictures) stay on the slide. */
(function(){try{
 var $q=function(s){return document.querySelector(s)},say=function(t){var e=$q('#stat');if(e)e.textContent=t};
 var st=document.createElement('style');
 st.textContent='#sf_t03{width:min(980px,96vw);max-height:90vh;border:1px solid #2b3244;border-radius:16px;padding:0;background:#fff;color:#111}'+
 '#sf_t03::backdrop{background:#0008}'+
 '#sf_t03 .hd{display:flex;gap:8px;align-items:center;padding:12px 14px;border-bottom:1px solid #0002;flex-wrap:wrap}'+
 '#sf_t03 .hd b{font-size:16px;flex:1 1 auto}#sf_t03 .hd input{flex:1 1 180px;min-width:120px;padding:7px 10px;border:1px solid #9aa3b5;border-radius:8px;font:inherit}'+
 '#sf_t03 .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;padding:14px;overflow:auto;max-height:68vh}'+
 '#sf_t03 .c{cursor:pointer;border:2px solid transparent;border-radius:10px;padding:4px;background:#f3f4f8;text-align:left;font:600 12px system-ui;color:#111}'+
 '#sf_t03 .c:hover,#sf_t03 .c:focus{border-color:#4c6fff;outline:none}'+
 '#sf_t03 .th{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:6px;pointer-events:none;background:#000}'+
 '#sf_t03 .th .slide{position:absolute;left:0;top:0;transform-origin:0 0}'+
 '#sf_t03 .ft{padding:10px 14px;border-top:1px solid #0002;font:12px system-ui;color:#556}';
 document.head.appendChild(st);
 var dlg=document.createElement('dialog');dlg.id='sf_t03';
 dlg.innerHTML='<div class="hd"><b>Change layout · your text is kept</b><input type="search" id="sf_t03_q" placeholder="Search layouts (timeline, quote, cards…)" aria-label="Search layouts"><button class="btn" id="sf_t03_m">More like this</button><button class="btn" id="sf_t03_x">Close</button></div><div class="gr" id="sf_t03_g"></div><div class="ft" id="sf_t03_f"></div>';
 document.body.appendChild(dlg);
 var LEAF='h1,h2,h3,h4,p,li,span,b,div,blockquote,td,th,figcaption';
 function role(e){var t=e.tagName;if(t==='H1'||t==='H2')return'h';if(t==='H3'||t==='H4')return'h3';if(t==='LI')return'li';return'p'}
 function leaves(root){
  var out=[];root.querySelectorAll('*').forEach(function(x){
   if(x.closest('svg')||x.closest('.ftr')||x.closest('.fx')||x.closest('[data-sf-widget],table,.chart,[data-ct],.donut,[style*="conic-gradient"]'))return;
   if(!x.matches(LEAF))return;
   if(![].some.call(x.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()}))return;
   if(out.some(function(o){return o.contains(x)}))return;
   out.push(x)});
  return out;
 }
 var MEDIA='table,.chart,.bars,.donut,img,video,[data-sf-widget]',topFx=function(d){return[].filter.call(d.querySelectorAll('.fx,.sfgrp'),function(x){return!x.parentElement.closest('.fx,.sfgrp')})};
 /* text from a free box keeps bold, italics and links, and takes size, colour and font from the new layout */
 function plainText(x){var c=x.cloneNode(true);c.querySelectorAll('[style]').forEach(function(e){['font-size','color','font-family','line-height','margin','letter-spacing','background'].forEach(function(k){e.style.removeProperty(k)});if(e.style.fontWeight==='400')e.style.removeProperty('font-weight');if(!e.getAttribute('style'))e.removeAttribute('style')});c.querySelectorAll('span:not([style]):not([class])').forEach(function(e){e.replaceWith.apply(e,e.childNodes)});return c.innerHTML.trim()}
 function extract(html){
  var d=document.createElement('div');d.innerHTML=html;var s=d.querySelector('.s'),live=$q('#frame .slide');
  var L=s?leaves(s):[],texts=L.map(function(x){return{r:role(x),t:x.innerHTML.trim(),big:x.matches('h1')||x.matches('h2')||(x.className||'').indexOf('big')>-1}});
  var fx=topFx(d),lf=live?topFx(live):[],used=[];
  if(!texts.length){
   /* decks made by agents, the outline or PowerPoint keep their text in free boxes: the title first, then from top to bottom */
   var B=fx.filter(function(x){return x.classList.contains('fx')&&x.textContent.trim()&&!x.dataset.shape&&!x.dataset.boxShape&&!x.style.background&&!x.style.border&&!x.querySelector('svg,canvas,.chart,table,img,video,iframe,[data-sf-widget]')});
   if(B.length){
    var size=function(x){var l=lf[fx.indexOf(x)],m=0;(l?[l].concat([].slice.call(l.querySelectorAll('*'))):[]).forEach(function(e){if([].some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()}))m=Math.max(m,parseFloat(getComputedStyle(e).fontSize)||0)});return m},top=function(x){return parseFloat(x.style.top)||0};
    var ti=B.find(function(x){return x.dataset.ph==='t'||x.querySelector('h1,h2')})||B.slice().sort(function(a,b){return size(b)-size(a)||top(a)-top(b)})[0];
    B.sort(function(a,b){return(b===ti)-(a===ti)||top(a)-top(b)||(parseFloat(a.style.left)||0)-(parseFloat(b.style.left)||0)});
    B.forEach(function(x){var P=[].filter.call(x.querySelectorAll('h1,h2,h3,h4,p,li,div'),function(e){return e.textContent.trim()&&!e.querySelector('h1,h2,h3,h4,p,li,div')});if(!P.length)P=[x];
     if(x===ti)texts.push({r:'h',t:P.map(plainText).join(' '),big:true});else P.forEach(function(e){var r=role(e);texts.push({r:r==='h'?'h3':r,t:plainText(e)})});used.push(x)});
   }
  }
  var keep=fx.filter(function(x){return used.indexOf(x)<0}).map(function(x){return{h:x.outerHTML,out:!(s&&s.contains(x))}});
  /* tables, charts and pictures of the old layout stay where they are, as free objects */
  var lost=0,find=function(r){return r?[].filter.call(r.querySelectorAll(MEDIA),function(x){return!x.closest('.fx,.sfgrp')&&!x.parentElement.closest(MEDIA)}):[]},M=find(s),V=find(live&&live.querySelector('.s')),R=live&&live.getBoundingClientRect(),k=R&&R.width?R.width/SFW:1;
  M.forEach(function(x,i){var b=V.length===M.length&&V[i].getBoundingClientRect(),w=b?b.width/k:0,h=b?b.height/k:0;if(w<60||h<40||w*h>SFW*SFH*.7){if(w>=60&&h>=40||!b)lost++;return}
   var c=x.cloneNode(true);c.style.cssText+=';position:static;margin:0;width:100%;height:100%';
   keep.push({out:true,raw:x.outerHTML,kind:x.matches('table')?'table':x.matches('.chart,.bars,.donut')?'.chart,.bars,.donut':x.matches('img,video')?'img,video':'',h:'<div class="fx" style="left:'+Math.round((b.left-R.left)/k)+'px;top:'+Math.round((b.top-R.top)/k)+'px;width:'+Math.round(w)+'px;height:'+Math.round(h)+'px">'+c.outerHTML+'</div>'})});
  return{texts:texts,keep:keep,extras:lost,theme:null};
 }
 function pour(targetHtml,src){
  var d=document.createElement('div');d.innerHTML=targetHtml;var s=d.querySelector('.s');if(!s)return null;
  var L=leaves(s),q={h:[],h3:[],li:[],p:[]};
  src.texts.forEach(function(x){q[x.r].push(x.t)});
  var firstH=true;
  function take(r){
   var order=r==='h'?['h','h3','p','li']:r==='h3'?['h3','h','p','li']:r==='li'?['li','p','h3','h']:['p','li','h3','h'];
   for(var i=0;i<order.length;i++){if(q[order[i]].length)return q[order[i]].shift()}return null;
  }
  var gone=[];
  var pos=L.length===src.texts.length;
  L.forEach(function(x,i){var t=pos?src.texts[i].t:take(role(x));if(t===null)gone.push(x);else x.innerHTML=t});
  if(pos)q={h:[],h3:[],li:[],p:[]};
  var left=0;for(var k in q)left+=q[k].length;
  gone.forEach(function(x){
   var p=x.parentNode;x.remove();
   while(p&&p!==s&&!p.children.length&&!p.textContent.trim()&&!/(^|\s)(s|slide)(\s|$)/.test(p.className||'')&&p.parentNode){var n=p.parentNode;if(/(card|tile|circ|chev|cell|col|item)/.test(p.className||'')||p.children.length===0&&p.tagName!=='I'){p.remove();p=n}else break}
  });
  if(left)s.insertAdjacentHTML('beforeend','<div class="fx" contenteditable="true" data-nm="Text that did not fit" style="left:48px;top:'+Math.max(300,500-left*24)+'px;width:864px;font-size:16px;line-height:1.4">'+['h','h3','p','li'].map(function(k){return q[k].map(function(t){return'<p style="margin:0">'+t+'</p>'}).join('')}).join('')+'</div>');
  var slots=[].filter.call(s.querySelectorAll(MEDIA),function(x){return!x.closest('.fx,.sfgrp')&&!x.parentElement.closest(MEDIA)});
  src.keep.forEach(function(o){var i=o.kind?slots.findIndex(function(x){return x.matches(o.kind)}):-1;if(i>=0){slots.splice(i,1)[0].outerHTML=o.raw;return}(o.out?d:s).insertAdjacentHTML('beforeend',o.h)});
  return{html:d.innerHTML,left:left};
 }
 function sig(h){return{n:(h.match(/contenteditable/g)||[]).length,li:(h.match(/<li/g)||[]).length,h3:(h.match(/<h3/g)||[]).length,p:(h.match(/<p[ >]/g)||[]).length}}
 function dist(a,b){return (a.n<b.n?(b.n-a.n)*1.2:(a.n-b.n)*5)+Math.abs(a.li-b.li)+Math.abs(a.h3-b.h3)+Math.abs(a.p-b.p)*.5}
 var order=null,page=0,srcSig=null,info={};
 /* what the picker needs to know about a layout, read once per layout */
 function learn(k){var h=sfRawTpl(k),i=info[k]={ok:!!h};if(!h)return;i.sig=sig(h);i.len=h.length;var bare=h.replace(/>[^<]+</g,'><');i.sk=bare.replace(/style="[^"]*"/g,'').length+':'+bare.replace(/\s+/g,'').slice(0,160)}
 function keys(){return Object.keys(T).filter(function(k){var t=T[k];return t&&!t.deck&&!/^__c_/.test(k)&&(!info[k]||info[k].ok)})}
 function build(){
  var g=$q('#sf_t03_g'),f=$q('#sf_t03_f'),qv=($q('#sf_t03_q').value||'').toLowerCase().trim();
  var cur0=deck.slides[cur].h,src=extract(cur0);
  if(!src||!src.texts.length){g.innerHTML='<p style="padding:20px">This slide has no text to carry over. Pick a layout from the template gallery instead.</p>';return}
  srcSig=sig(cur0);
  var ks=keys(),todo=ks.filter(function(k){return!info[k]});
  if(todo.length){
   if(!g.children.length||!dlg.open)g.innerHTML='<p style="padding:20px">Finding layouts that fit…</p>';f.textContent='';
   var steps=[];for(var i=0;i<todo.length;i+=25)(function(L){steps.push(function(){L.forEach(learn)})})(todo.slice(i,i+25));
   steps.push(function(){if(dlg.open)build()});setTimeout(function(){sfBatch('t03i',steps)},0);return}
  if(qv)ks=ks.filter(function(k){return(T[k].n||'').toLowerCase().indexOf(qv)>-1||k.toLowerCase()===qv});
  var sc=ks.map(function(k){var o=info[k];return{k:k,d:dist(srcSig,o.sig)+(o.len===cur0.length&&sfRawTpl(k)===cur0?99:0)+(/long case study|heavy writing/i.test(T[k].n||'')?3:0)}}).filter(function(x){return x.d<99});
  sc.sort(function(a,b){return a.d-b.d});
  var seen={},kinds={},list=[];
  sc.forEach(function(x){var sk=info[x.k].sk;if(seen[sk])return;seen[sk]=1;var kind=(T[x.k].n||x.k).split(' · ').slice(-1)[0];kinds[kind]=(kinds[kind]||0)+1;if(kinds[kind]>2)return;list.push(x.k)});
  var start=(page*24)%Math.max(24,list.length);
  var show=list.slice(start,start+24);if(show.length<24&&!qv)show=show.concat(list.slice(0,24-show.length));
  g.innerHTML='';
  var jobs=[];show.forEach(function(k){
   var b=document.createElement('button');b.type='button';b.className='c';b.dataset.k=k;
   jobs.push(function(){var pv=pour(T[k].h,src),t=b.querySelector('.th');t.firstChild.innerHTML=pv?pv.html:T[k].h;t.firstChild.style.transform='scale('+((t.clientWidth||192)/960)+')'});
   b.innerHTML='<div class="th"><div class="slide" style="--sw:960px;--sh:540px;transform:scale(.2)"></div></div><div style="padding:6px 4px 2px">'+(T[k].n||k).replace(/</g,'&lt;')+'</div>';
   g.appendChild(b);
  });
  f.textContent=src.texts.length+' text items on this slide · '+list.length+' layouts match'+(qv?' “'+qv+'”':'')+'. Free-placed objects you added are kept.'+(src.extras>0?' Heads-up: '+src.extras+' table/chart/picture item'+(src.extras>1?'s':'')+' in the slide body will not move to the new layout (Undo brings them back).':'');
  setTimeout(function(){sfBatch('t03',jobs)},0);
  /* scale thumbs to their real width */
  requestAnimationFrame(function(){g.querySelectorAll('.th').forEach(function(t){var sl=t.firstChild;if(sl)sl.style.transform='scale('+(t.clientWidth/960)+')'})});
 }
 function apply(k){
  var cur0=deck.slides[cur],src=extract(cur0.h),r=pour(T[k].h,src);if(!r)return false;
  deck.slides[cur].h=r.html;delete deck.slides[cur].flow;
  if(typeof render==='function')render();
  if(typeof go==='function')go(cur);
  say('Layout changed to “'+(T[k].n||k)+'”'+(src.extras>0?' · '+src.extras+' table/chart/picture item(s) were not carried over':'')+(r.left?' · '+r.left+' text item'+(r.left>1?'s':'')+' did not fit and '+(r.left>1?'are':'is')+' in a text box at the bottom':'')+'. Undo brings the old one back.');
  return true;
 }
 function open(){if(typeof commit==='function')try{commit()}catch(_){}page=0;$q('#sf_t03_q').value='';build();if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
 $q('#sf_t03_g').addEventListener('click',function(e){var b=e.target.closest('.c');if(!b)return;if(apply(b.dataset.k))dlg.close()});
 $q('#sf_t03_x').onclick=function(){dlg.close()};
 $q('#sf_t03_m').onclick=function(){page++;build()};
 $q('#sf_t03_q').addEventListener('input',function(){page=0;build()});
 /* reset layout */
 function resetLayout(){
  var rec=deck.slides[cur];
  if(rec&&rec.flow&&window.sfFreeLayout&&window.sfFreeLayout.back()){say('Layout reset to the template');return true}
  var sl=$q('#frame .slide');if(!sl)return false;var n=0;
  sl.querySelectorAll('.s *').forEach(function(e){
   if(e.dataset&&(e.dataset.x||e.dataset.y||e.dataset.z)){delete e.dataset.x;delete e.dataset.y;delete e.dataset.z;n++}
   if(e.style&&(e.style.transform||e.style.rotate||e.style.translate)){e.style.transform='';e.style.rotate='';e.style.translate='';n++}
   if(e.style&&!e.hasAttribute('data-sfo')&&!e.classList.contains('fx')&&(e.style.width||e.style.height)&&e.matches('h1,h2,h3,p,ul,ol,.card,.tile,.big')){e.style.width='';e.style.height='';e.style.minHeight='';n++}
  });
  if(typeof commit==='function')commit();
  say(n?'Layout reset: moved, resized and rotated objects are back in place':'Nothing to reset on this slide');return true;
 }
 var anchor=$q('#sf_t01_b')||$q('#abx');
 var b1=document.createElement('button');b1.className='btn';b1.id='sf_t03_b';b1.textContent='Change layout';b1.title='Pick another layout; your text moves into it';b1.onclick=open;
 var b2=document.createElement('button');b2.className='btn';b2.id='sf_t03_r';b2.textContent='Reset layout';b2.title='Undo moves, resizes and rotations on this slide';b2.onclick=resetLayout;
 if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(b1,anchor);anchor.parentNode.insertBefore(b2,anchor)}else{document.body.appendChild(b1);document.body.appendChild(b2)}
 window.sfChangeLayout={open:open,apply:apply,reset:resetLayout,extract:extract,pour:pour};
 var hp=$q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Change layout / Reset layout</h4><table><tr><td>Change layout</td><td>Shows layouts that suit the amount and kind of text on this slide, with real previews. Pick one and your titles, paragraphs and bullets move into it. Text boxes, shapes and pictures you added stay. Search by name, or press More like this for other options. Undo restores the old layout.</td></tr><tr><td>Reset layout</td><td>Puts moved, resized or rotated objects back where the template had them. After Free layout it returns the slide to the flowing layout.</td></tr></table>');
}catch(e){try{console.error('sf_t03',e)}catch(_){}}})();
;
/* JS#319 id=sf_p1_js (L32731-32739) */
(function(){try{
 function refit(){try{window.sfHeaderFit&&window.sfHeaderFit.refit()}catch(e){}}
 [300,1200,2500,5000,9000].forEach(function(t){setTimeout(refit,t)});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refit);
 addEventListener('load',refit);
 var nm=document.getElementById('name');if(nm)nm.addEventListener('input',function(){setTimeout(refit,50)});
}catch(e){}})();
