;
/* JS#296 id=sf_q01_js (L31444-31502) */
/* Step 1 · PowerPoint-style direct manipulation: 8 resize handles, rotation handle, drag-by-border, Shift keeps ratio / snaps 15°, Alt resizes from centre. */
(function(){try{
if(window.sfq)return;var Q=window.sfq={};
document.body.classList.add('sf-dm-clean');
var box=document.getElementById('stagebox'),frame=document.getElementById('frame');if(!box||!frame)return;
if(getComputedStyle(box).position==='static')box.style.position='relative';
var st=document.createElement('style');st.textContent='#sfq_ov{position:absolute;left:0;top:0;width:0;height:0;display:none;z-index:30;pointer-events:none;transform-origin:0 0}'+
'#sfq_ov .h{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;background:#fff;border:2px solid #2a5bff;border-radius:3px;pointer-events:auto;touch-action:none;box-sizing:border-box;box-shadow:0 1px 4px #0004}'+
'#sfq_ov .h[data-h="n"],#sfq_ov .h[data-h="s"]{width:16px;height:7px;margin:-3.5px 0 0 -8px;border-radius:4px}'+
'#sfq_ov .h[data-h="e"],#sfq_ov .h[data-h="w"]{width:7px;height:16px;margin:-8px 0 0 -3.5px;border-radius:4px}'+
'#sfq_ov .h.r{width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;border:2px solid #2a5bff;cursor:grab}'+
'#sfq_ov.flat .h[data-h="n"],#sfq_ov.flat .h[data-h="s"],#sfq_ov.thin .h[data-h="e"],#sfq_ov.thin .h[data-h="w"]{display:none}'+
'#sfq_ov .rot-stem{position:absolute;left:50%;top:-22px;width:1.5px;height:22px;margin-left:-0.75px;background:#2a5bff;pointer-events:none}'+
'#sfq_ov .ln{position:absolute;background:#2a5bff;pointer-events:none}'+
'#sfq_ov .e{position:absolute;pointer-events:auto;cursor:move;touch-action:none;background:transparent}#sfq_ov .bd{position:absolute;inset:0;border:1.5px solid #2a5bff;pointer-events:none}'+
'#sfq_tip{position:absolute;background:#111d;color:#fff;font:600 11px system-ui;padding:2px 7px;border-radius:5px;pointer-events:none;display:none;z-index:31;white-space:nowrap;box-shadow:0 4px 12px #0004}';
document.head.appendChild(st);
var ov=document.createElement('div');ov.id='sfq_ov';box.appendChild(ov);
var tip=document.createElement('div');tip.id='sfq_tip';box.appendChild(tip);
var HS=[['nw',0,0,-1,-1,'nwse-resize'],['n',.5,0,0,-1,'ns-resize'],['ne',1,0,1,-1,'nesw-resize'],['e',1,.5,1,0,'ew-resize'],['se',1,1,1,1,'nwse-resize'],['s',.5,1,0,1,'ns-resize'],['sw',0,1,-1,1,'nesw-resize'],['w',0,.5,-1,0,'ew-resize']];
ov.innerHTML='<div class="bd"></div><div class="rot-stem"></div>';
['t','b','l','r'].forEach(function(s){var d=document.createElement('div');d.className='e';d.dataset.e=s;
 d.style.cssText=s==='t'?'left:0;right:0;top:-5px;height:10px':s==='b'?'left:0;right:0;bottom:-5px;height:10px':s==='l'?'top:0;bottom:0;left:-5px;width:10px':'top:0;bottom:0;right:-5px;width:10px';ov.appendChild(d)});
HS.forEach(function(h){var d=document.createElement('div');d.className='h';d.dataset.h=h[0];d.style.left=h[1]*100+'%';d.style.top=h[2]*100+'%';d.style.cursor=h[5];ov.appendChild(d)});
var rot=document.createElement('div');rot.className='h r';rot.dataset.h='rot';rot.style.left='50%';rot.style.top='-26px';rot.title='Drag to rotate (Shift = 15° snap)';ov.appendChild(rot);
var cur=null;
function K(){var s=frame.querySelector('.slide');return s?s.getBoundingClientRect().width/(s.offsetWidth||960):1}
function ang(e){var m=/rotate\(([-\d.]+)deg\)/.exec(e.style.transform||'');return m?parseFloat(m[1]):0}
function geo(e){return{l:parseFloat(e.style.left)||e.offsetLeft,t:parseFloat(e.style.top)||e.offsetTop,w:e.offsetWidth,h:e.offsetHeight,a:ang(e)}}
function primary(){var all=frame.querySelectorAll('.slide .sel');if(!all.length)return null;
 var p=(cur&&cur.classList.contains('sel')&&cur.isConnected)?cur:all[all.length-1];
 all.forEach(function(x){if(x!==p&&!x.classList.contains('sfm'))x.classList.remove('sel')});return p}
function place(){var e=primary();cur=e;
 if(!e||e.classList.contains('s')||document.querySelector('dialog[open]')||(document.getElementById('sfv4_pres_dock')||{}).classList&&document.getElementById('sfv4_pres_dock').classList.contains('on')||(document.getElementById('pres')||{}).classList&&document.getElementById('pres').classList.contains('on')){ov.style.display='none';return}
 var g=geo(e),k=K(),sl=frame.querySelector('.slide').getBoundingClientRect(),b=box.getBoundingClientRect();
 ov.style.display='block';ov.style.left=(sl.left-b.left+g.l*k)+'px';ov.style.top=(sl.top-b.top+g.t*k)+'px';
 ov.style.width=g.w*k+'px';ov.style.height=g.h*k+'px';ov.classList.toggle('flat',g.h*k<28);ov.classList.toggle('thin',g.w*k<28);ov.style.transform='rotate('+g.a+'deg)';ov.style.transformOrigin='50% 50%'}
Q.place=place;Q.cur=function(){return cur};
function tipAt(x,y,t,bRect){tip.style.display='block';tip.textContent=t;var b=bRect||box.getBoundingClientRect();tip.style.left=(x-b.left+14)+'px';tip.style.top=(y-b.top+14)+'px'}
function drag(ev,mode,hd){var e=cur;if(!e)return;ev.preventDefault();ev.stopPropagation();var g0=geo(e),k=K(),x0=ev.clientX,y0=ev.clientY,r=g0.a*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);
 var cx=g0.l+g0.w/2,cy=g0.t+g0.h/2,H=hd&&HS.filter(function(h){return h[0]===hd})[0];
 try{ev.target.setPointerCapture(ev.pointerId)}catch(_){}
 e.style.width=g0.w+'px';if(mode==='size')e.style.height=g0.h+'px';var moved=false,bRect=box.getBoundingClientRect(),oc=ov.getBoundingClientRect(),rc={x:oc.left+oc.width/2,y:oc.top+oc.height/2};
 var raf=0,lastEv=null;
 function frameStep(){raf=0;if(!lastEv)return;var m=lastEv;moved=true;var dx=(m.clientX-x0)/k,dy=(m.clientY-y0)/k;
  if(mode==='move'){e.style.left=Math.round(g0.l+dx)+'px';e.style.top=Math.round(g0.t+dy)+'px';tipAt(m.clientX,m.clientY,Math.round(g0.l+dx)+', '+Math.round(g0.t+dy),bRect)}
  else if(mode==='rot'){var a=g0.a+(Math.atan2(m.clientY-rc.y,m.clientX-rc.x)-Math.atan2(y0-rc.y,x0-rc.x))*180/Math.PI;
   if(m.shiftKey)a=Math.round(a/15)*15;a=Math.round(a*10)/10;e.style.transform=(e.style.transform||'').replace(/rotate\([^)]*\)/,'').trim()+' rotate('+a+'deg)';tipAt(m.clientX,m.clientY,Math.round(((a%360)+360)%360)+'°',bRect)}
  else{var lx=dx*cs+dy*sn,ly=-dx*sn+dy*cs,sx=H[3],sy=H[4],fac=m.altKey?2:1;
   var nw=sx?Math.max(14,g0.w+sx*lx*fac):g0.w,nh=sy?Math.max(14,g0.h+sy*ly*fac):g0.h;
   if((m.shiftKey||e.dataset.lockAr==='1')&&sx&&sy){var s=Math.max(nw/g0.w,nh/g0.h);nw=Math.max(14,g0.w*s);nh=Math.max(14,g0.h*s)}
   var ddw=nw-g0.w,ddh=nh-g0.h,lcx=m.altKey?0:sx*ddw/2,lcy=m.altKey?0:sy*ddh/2,ncx=cx+lcx*cs-lcy*sn,ncy=cy+lcx*sn+lcy*cs;
   e.style.width=Math.round(nw)+'px';e.style.height=Math.round(nh)+'px';e.style.left=Math.round(ncx-nw/2)+'px';e.style.top=Math.round(ncy-nh/2)+'px';tipAt(m.clientX,m.clientY,Math.round(nw)+' × '+Math.round(nh),bRect)}
  if(window.sfConnectors&&window.sfConnectors.updateAll)window.sfConnectors.updateAll();
  place()}
 function mv(m){lastEv=m;if(!raf)raf=requestAnimationFrame(frameStep)}
 function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(raf){cancelAnimationFrame(raf);frameStep()}tip.style.display='none';if(moved){try{commit();if(typeof window.hpush==='function')window.hpush(true)}catch(_){}}place()}
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
ov.addEventListener('pointerdown',function(ev){var t=ev.target;if(t.dataset.h==='rot')return drag(ev,'rot');if(t.dataset.h)return drag(ev,'size',t.dataset.h);if(t.dataset.e)return drag(ev,'move')});
/* Drag an object by its body, not only its border. Text that is already being edited still selects as usual; the border moves it. */
var bs=document.createElement('style');bs.textContent='#frame .slide>.fx:not(:focus-within):not([data-lock]){cursor:move}';document.head.appendChild(bs);
frame.addEventListener('pointerdown',function(ev){
 if(ev.button||ev.shiftKey||ev.ctrlKey||ev.metaKey)return;
 var s=frame.querySelector('.slide'),t=ev.target,it=t.closest&&t.closest('.fx');
 if(!it||it.parentNode!==s||it.hasAttribute('data-lock')||it.classList.contains('sfm'))return;
 if(t.closest('button,input,select,textarea,video,audio,iframe,canvas,td,th,.sf-split-handle'))return;
 if(ev.pointerType==='touch'&&!it.classList.contains('sel'))return;
 if(it.contains(document.activeElement)&&it.textContent.trim())return;
 var x0=ev.clientX,y0=ev.clientY,k=K();
 function stop(){removeEventListener('pointermove',mv,true);removeEventListener('pointerup',stop,true);removeEventListener('pointercancel',stop,true)}
 function mv(m){if(m.pointerId!==ev.pointerId)return;try{dr=null;drShape=null}catch(_){}/* the older corner and strip drags */
  if(Math.hypot(m.clientX-x0,m.clientY-y0)/k<3)return;stop();if(!it.isConnected)return;
  if(document.activeElement&&it.contains(document.activeElement))document.activeElement.blur();getSelection().removeAllRanges();
  try{pick(it)}catch(_){}cur=it;document.body.classList.add('sfq-drag','sfq-body');
  drag({target:it,pointerId:ev.pointerId,clientX:x0,clientY:y0,preventDefault:function(){},stopPropagation:function(){}},'move');
  function eat(c){c.stopImmediatePropagation();c.preventDefault()}
  addEventListener('click',eat,true);
  function end(){removeEventListener('pointerup',end);removeEventListener('pointercancel',end);document.body.classList.remove('sfq-drag','sfq-body');getSelection().removeAllRanges();setTimeout(function(){removeEventListener('click',eat,true)},0)}
  addEventListener('pointerup',end);addEventListener('pointercancel',end)}
 addEventListener('pointermove',mv,true);addEventListener('pointerup',stop,true);addEventListener('pointercancel',stop,true)},true);
['pointerup','keyup','click','input'].forEach(function(n){addEventListener(n,function(){setTimeout(place,30)},true)});
addEventListener('resize',place);var sc=document.getElementById('work');if(sc)sc.addEventListener('scroll',place);
try{var _fr1=document.getElementById('frame');if(_fr1&&window.ResizeObserver)new ResizeObserver(place).observe(_fr1)}catch(_){}
var _h=window.hpos;if(typeof _h==='function')window.hpos=function(){var r=_h.apply(this,arguments);try{place()}catch(_){}return r};
Q.place=place;
Q.version=1;
}catch(e){try{console.error('sfq1',e)}catch(_){}}})();
;
/* JS#297 id=sf_q02_js (L31503-31572) */
/* Step 2 · Selection like PowerPoint: drag a marquee on empty space, Shift/Ctrl-click to add or remove items, Ctrl+A, move the whole selection by dragging, arrow keys nudge (Shift = 10 px), Delete removes all, Esc clears. */
(function(){try{
if(window.sfq2||!window.sfq)return;var Q=window.sfq2={};
var frame=document.getElementById('frame'),box=document.getElementById('stagebox');
var st=document.createElement('style');st.textContent='.sfm{outline:2px dashed #2a5bff!important;outline-offset:2px}body.sfq-multi #sfq_ov,body.sfq-multi #hd,body.sfq-multi #hx{display:none!important}body.sfq-drag{user-select:none;-webkit-user-select:none}'+
'#sfq_mq{position:fixed;border:1.5px solid #2a5bff;background:#2a5bff22;z-index:60;pointer-events:none;display:none}#sfq_mb{position:absolute;border:1.5px dashed #2a5bff;z-index:29;display:none;cursor:move;touch-action:none}'+
'#sfq_mb b{position:absolute;right:0;top:-22px;background:#2a5bff;color:#fff;font:600 11px system-ui;padding:2px 7px;border-radius:5px;white-space:nowrap}';
document.head.appendChild(st);
var mq=document.createElement('div');mq.id='sfq_mq';document.body.appendChild(mq);
var mb=document.createElement('div');mb.id='sfq_mb';mb.innerHTML='<b></b>';box.appendChild(mb);
function S(){return frame.querySelector('.slide')}
function items(){var s=S();return s?[].filter.call(s.children,function(e){return !e.classList.contains('s')&&e.offsetWidth>0&&e.id!=='sfq_ov'&&!e.hasAttribute('data-lock')}):[]}
function marked(){return items().filter(function(e){return e.classList.contains('sfm')})}
function current(){var m=marked();if(m.length>1)return m;var c=window.sfq.cur&&window.sfq.cur();return c&&c.parentNode===S()?[c]:[]}
function k(){var s=S();return s?s.getBoundingClientRect().width/(s.offsetWidth||960):1}
function union(){var m=marked();if(m.length<2){mb.style.display='none';return}
 var L=1e9,T=1e9,R=-1e9,B=-1e9;m.forEach(function(e){var r=e.getBoundingClientRect();L=Math.min(L,r.left);T=Math.min(T,r.top);R=Math.max(R,r.right);B=Math.max(B,r.bottom)});
 var b=box.getBoundingClientRect();mb.style.display='block';mb.style.left=(L-b.left)+'px';mb.style.top=(T-b.top)+'px';mb.style.width=(R-L)+'px';mb.style.height=(B-T)+'px';mb.firstChild.textContent=m.length+' items selected'}
function setSel(list){items().forEach(function(e){e.classList.remove('sfm')});
 if(list.length>1){list.forEach(function(e){e.classList.add('sfm','sel')});document.body.classList.add('sfq-multi')}
 else document.body.classList.remove('sfq-multi');
 if(list.length){try{pick(list[list.length-1])}catch(_){}}else{try{deselect()}catch(_){}}
 union()}
Q.set=setSel;Q.items=items;Q.current=current;Q.union=union;
/* keep the saved HTML free of the multi-select mark */
var _s=window.snap;if(typeof _s==='function')window.snap=function(){var m=marked();m.forEach(function(e){e.classList.remove('sfm')});try{return _s.apply(this,arguments)}finally{m.forEach(function(e){e.classList.add('sfm')})}};
var mod=function(e){return e.shiftKey||e.ctrlKey||e.metaKey};
function itemOf(t){var s=S();while(t&&t.parentNode!==s)t=t.parentNode;return t&&t.nodeType===1&&!t.classList.contains('s')?t:null}
function onMod(e){if(!mod(e)||e.button>0)return;var it=itemOf(e.target);if(!it||it===document.activeElement)return;
 e.stopImmediatePropagation();e.preventDefault();if(e.type!=='pointerdown')return;
 var cur=current(),i=cur.indexOf(it);if(i>=0)cur.splice(i,1);else cur.push(it);setSel(cur)}
['pointerdown','mousedown','click','touchstart'].forEach(function(n){frame.addEventListener(n,onMod,true)});
/* marquee */
frame.addEventListener('pointerdown',function(e){if(e.button>0||mod(e))return;var s=S();if(!s)return;
 if(!(e.target===s||e.target.classList.contains('s')||e.target===frame))return;
 var x0=e.clientX,y0=e.clientY,on=false;
 function mv(m){if(!on&&Math.abs(m.clientX-x0)+Math.abs(m.clientY-y0)<6)return;if(!on){on=true;document.body.classList.add('sfq-drag');mq.style.display='block'}
  var L=Math.min(x0,m.clientX),T=Math.min(y0,m.clientY),W=Math.abs(m.clientX-x0),H=Math.abs(m.clientY-y0);
  mq.style.left=L+'px';mq.style.top=T+'px';mq.style.width=W+'px';mq.style.height=H+'px';
  setSel(items().filter(function(i){var r=i.getBoundingClientRect();return r.left<L+W&&r.right>L&&r.top<T+H&&r.bottom>T}))}
 function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);mq.style.display='none';document.body.classList.remove('sfq-drag')}
 addEventListener('pointermove',mv);addEventListener('pointerup',up)},true);
/* clicking elsewhere (no modifier) ends a multi-selection */
addEventListener('pointerdown',function(e){if(mod(e)||!marked().length)return;if(e.target===mb||mb.contains(e.target))return;
 var it=itemOf(e.target);if(it&&it.classList.contains('sfm'))return;items().forEach(function(x){x.classList.remove('sfm')});document.body.classList.remove('sfq-multi');union()},true);
/* drag the whole selection */
mb.addEventListener('pointerdown',function(e){e.preventDefault();var m=marked(),kk=k(),x0=e.clientX,y0=e.clientY,moved=false;
 var o=m.map(function(el){return[el,parseFloat(el.style.left)||el.offsetLeft,parseFloat(el.style.top)||el.offsetTop]});
 function mv(p){moved=true;var dx=(p.clientX-x0)/kk,dy=(p.clientY-y0)/kk;o.forEach(function(a){a[0].style.left=Math.round(a[1]+dx)+'px';a[0].style.top=Math.round(a[2]+dy)+'px'});union()}
 function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved)try{commit()}catch(_){}}
 addEventListener('pointermove',mv);addEventListener('pointerup',up)});
/* keyboard */
function typing(){var a=document.activeElement;if(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))return true;
 var g=getSelection();return !!(g&&!g.isCollapsed&&frame.contains(g.anchorNode))}
var ct=0;function later(){clearTimeout(ct);ct=setTimeout(function(){try{commit()}catch(_){}},350)}
addEventListener('keydown',function(e){var p=document.getElementById('pres');if(p&&p.classList.contains('on'))return;if(typing())return;
 if(document.querySelector('dialog[open],.modal.on,.pop.on'))return;
 var cur=current();
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='a'||e.key==='A')){var it=items();if(!it.length)return;e.preventDefault();e.stopImmediatePropagation();setSel(it);return}
 if(e.key==='Escape'&&cur.length){setSel([]);return}
 if(!cur.length)return;
 var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(d){e.preventDefault();e.stopImmediatePropagation();var n=e.shiftKey?10:1;cur.forEach(function(el){el.style.left=((parseFloat(el.style.left)||el.offsetLeft)+d[0]*n)+'px';el.style.top=((parseFloat(el.style.top)||el.offsetTop)+d[1]*n)+'px'});union();try{window.sfq.place()}catch(_){}later();return}
 if((e.key==='Delete'||e.key==='Backspace')&&cur.length>1){e.preventDefault();e.stopImmediatePropagation();cur.forEach(function(el){el.remove()});setSel([]);try{commit()}catch(_){}}
},true);
try{if(window.ResizeObserver&&box)new ResizeObserver(function(){if(document.body.classList.contains('sfq-multi'))union()}).observe(box)}catch(_){}
addEventListener('resize',function(){if(document.body.classList.contains('sfq-multi'))union()});
}catch(e){try{console.error('sfq2',e)}catch(_){}}})();
;
/* JS#298 id=sf_q03_js (L31573-31608) */
/* Step 3 · Clipboard and arrange shortcuts: Ctrl+C / X / V (works across slides), Ctrl+D duplicate, Ctrl+] / [ forward / backward, Ctrl+Shift+] / [ to front / back. Native copy/paste inside text is untouched. */
(function(){try{
if(window.sfq3||!window.sfq2)return;var Q=window.sfq3={},Q2=window.sfq2,clip=[],pasteN=0;
function S(){return document.querySelector('#frame .slide')}
function typing(){var a=document.activeElement;if(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))return true;
 var g=getSelection();return !!(g&&!g.isCollapsed&&document.getElementById('frame').contains(g.anchorNode))}
function toast(m){try{sfPlan.toast(m)}catch(_){}}
function clean(n){n.classList.remove('sel','sfm');n.removeAttribute('id');n.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});return n}
function copy(){var c=Q2.current();if(!c.length)return false;clip=c.map(function(e){return clean(e.cloneNode(true)).outerHTML});window.__sfLastCopiedHtml=clip.join('\n');pasteN=0;return true}
function paste(off){if(!clip.length)return false;var s=S();if(!s)return false;pasteN++;var out=[];
 clip.forEach(function(h){var t=document.createElement('div');t.innerHTML=h;var n=t.firstElementChild;if(!n)return;
  if(window.sfDoc&&window.sfDoc.reassignIds)window.sfDoc.reassignIds(n);
  n.style.left=((parseFloat(n.style.left)||0)+off*pasteN)+'px';n.style.top=((parseFloat(n.style.top)||0)+off*pasteN)+'px';s.appendChild(n);out.push(n)});
 try{prep()}catch(_){}
 out=Q2.items().filter(function(e){return out.some(function(o){return o===e})});Q2.set(out);try{commit()}catch(_){}return out.length>0}
function dup(){if(!copy())return false;var ok=paste(20);pasteN=0;return ok}
function order(mode){var c=Q2.current();if(!c.length)return false;var s=S(),kids=[].slice.call(s.children),base=kids.filter(function(e){return e.classList.contains('s')}).length;
 c=c.slice().sort(function(a,b){return kids.indexOf(a)-kids.indexOf(b)});
 if(mode==='front')c.forEach(function(e){s.appendChild(e)});
 else if(mode==='back')c.slice().reverse().forEach(function(e){s.insertBefore(e,s.children[base])});
 else if(mode==='fwd'){c.slice().reverse().forEach(function(e){var n=e.nextElementSibling;if(n&&!c.includes(n))s.insertBefore(n,e)})}
 else{c.forEach(function(e){var p=e.previousElementSibling;if(p&&!p.classList.contains('s')&&!c.includes(p))s.insertBefore(e,p)})}
 try{commit()}catch(_){}toast({front:'Brought to front',back:'Sent to back',fwd:'Moved forward',bwd:'Moved backward'}[mode]);return true}
Q.copy=copy;Q.paste=function(){return paste(20)};Q.dup=dup;Q.order=order;Q.cut=function(){if(!copy())return false;Q2.current().forEach(function(e){e.remove()});Q2.set([]);try{commit()}catch(_){}return true};
addEventListener('keydown',function(e){var p=document.getElementById('pres');if(p&&p.classList.contains('on'))return;if(typing())return;
 if(!(e.ctrlKey||e.metaKey)||e.altKey)return;var k=e.key.toLowerCase(),done=false;
 if(k==='c')done=copy()&&(toast('Copied'),true);
 else if(k==='x'){done=Q.cut();if(done)toast('Cut')}
 else if(k==='v')done=paste(20);
 else if(k==='d')done=dup();
 else if(e.key===']'||e.key==='}')done=order(e.shiftKey?'front':'fwd');
 else if(e.key==='['||e.key==='{')done=order(e.shiftKey?'back':'bwd');
 if(done){e.preventDefault();e.stopImmediatePropagation()}},true);
}catch(e){try{console.error('sfq3',e)}catch(_){}}})();
;
/* JS#299 id=sf_q04_js (L31609-31655) */
/* Step 4 · Right-click (or long-press) context menu: cut/copy/paste/duplicate/delete, arrange, align & distribute, flip, reset rotation, select all, plus slide-level add and paste. */
(function(){try{
if(window.sfq4||!window.sfq3)return;var Q=window.sfq4={},Q2=window.sfq2,Q3=window.sfq3,frame=document.getElementById('frame');
var st=document.createElement('style');st.textContent='#sfq_cm{position:fixed;z-index:200;min-width:210px;max-height:calc(100vh - 16px);overflow:auto;background:var(--ub,#fff);color:var(--uf,#1a1f2c);border:1px solid var(--ul,#8885);border-radius:12px;box-shadow:0 12px 36px #0005;padding:5px;font:13px -apple-system,BlinkMacSystemFont,system-ui;display:none}#sfq_cm .ro{display:flex;gap:2px;padding:0 4px 4px}#sfq_cm .ro button{width:32px;height:30px;padding:0;justify-content:center;align-items:center;flex:none}#sfq_cm .ro .sfi{width:16px;height:16px}'+
'#sfq_cm.on{display:block}#sfq_cm button{display:flex;justify-content:space-between;gap:18px;width:100%;text-align:left;background:none;border:0;color:inherit;padding:7px 10px;border-radius:6px;cursor:pointer;font:inherit}#sfq_cm button:hover,#sfq_cm button:focus{background:#2a5bff22;outline:0}#sfq_cm small{opacity:.55}#sfq_cm hr{border:0;border-top:1px solid #8884;margin:4px 2px}#sfq_cm .g{font-size:10px;letter-spacing:.06em;text-transform:uppercase;opacity:.55;padding:6px 10px 2px}';
document.head.appendChild(st);
var MAC=/Mac|iPhone|iPad/.test(navigator.platform||''),ALI={"AL": "<svg class=\"sfi\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 3v18\"/><rect x=\"7\" y=\"5\" width=\"13\" height=\"5\" rx=\"1\"/><rect x=\"7\" y=\"14\" width=\"8\" height=\"5\" rx=\"1\"/></svg>", "AC": "<svg class=\"sfi\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v2M12 10v4M12 19v2\"/><rect x=\"5\" y=\"5\" width=\"14\" height=\"5\" rx=\"1\"/><rect x=\"8\" y=\"14\" width=\"8\" height=\"5\" rx=\"1\"/></svg>", "AR": "<svg class=\"sfi\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 3v18\"/><rect x=\"4\" y=\"5\" width=\"13\" height=\"5\" rx=\"1\"/><rect x=\"9\" y=\"14\" width=\"8\" height=\"5\" rx=\"1\"/></svg>", "AT": "<svg class=\"sfi\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 3h18\"/><rect x=\"5\" y=\"7\" width=\"5\" height=\"13\" rx=\"1\"/><rect x=\"14\" y=\"7\" width=\"5\" height=\"8\" rx=\"1\"/></svg>", "AM": "<svg class=\"sfi\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12h2M10 12h4M19 12h2\"/><rect x=\"5\" y=\"5\" width=\"5\" height=\"14\" rx=\"1\"/><rect x=\"14\" y=\"8\" width=\"5\" height=\"8\" rx=\"1\"/></svg>", "AB": "<svg class=\"sfi\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 21h18\"/><rect x=\"5\" y=\"4\" width=\"5\" height=\"13\" rx=\"1\"/><rect x=\"14\" y=\"9\" width=\"5\" height=\"8\" rx=\"1\"/></svg>"};
var m=document.createElement('div');m.id='sfq_cm';m.setAttribute('role','menu');document.body.appendChild(m);
function S(){return frame.querySelector('.slide')}
function num(e,p){return parseFloat(e.style[p])||(p==='left'?e.offsetLeft:e.offsetTop)}
function ref(c){if(c.length>1){var L=1e9,T=1e9,R=-1e9,B=-1e9;c.forEach(function(e){L=Math.min(L,num(e,'left'));T=Math.min(T,num(e,'top'));R=Math.max(R,num(e,'left')+e.offsetWidth);B=Math.max(B,num(e,'top')+e.offsetHeight)});return[L,T,R-L,B-T]}var s=S();return[0,0,s.offsetWidth||960,s.offsetHeight||540]}
function align(how){var c=Q2.current();if(!c.length)return;var r=ref(c);
 c.forEach(function(e){var w=e.offsetWidth,h=e.offsetHeight;
  if(how==='l')e.style.left=r[0]+'px';if(how==='c')e.style.left=Math.round(r[0]+(r[2]-w)/2)+'px';if(how==='r')e.style.left=Math.round(r[0]+r[2]-w)+'px';
  if(how==='t')e.style.top=r[1]+'px';if(how==='m')e.style.top=Math.round(r[1]+(r[3]-h)/2)+'px';if(how==='b')e.style.top=Math.round(r[1]+r[3]-h)+'px'});
 Q2.union();try{commit()}catch(_){}}
function dist(axis){var c=Q2.current();if(c.length<3)return;var p=axis==='h'?'left':'top',d=axis==='h'?'offsetWidth':'offsetHeight';
 c=c.slice().sort(function(a,b){return num(a,p)-num(b,p)});var first=num(c[0],p),last=num(c[c.length-1],p)+c[c.length-1][d],tot=0;c.forEach(function(e){tot+=e[d]});
 var gap=(last-first-tot)/(c.length-1),x=first;c.forEach(function(e){e.style[p]=Math.round(x)+'px';x+=e[d]+gap});Q2.union();try{commit()}catch(_){}}
function flip(ax){Q2.current().forEach(function(e){var t=e.style.transform||'',re=new RegExp('scale'+ax+'\\(-1\\)');e.style.transform=re.test(t)?t.replace(re,'').trim():(t+' scale'+ax+'(-1)').trim()});try{commit()}catch(_){}}
function unrot(){Q2.current().forEach(function(e){e.style.transform=(e.style.transform||'').replace(/rotate\([^)]*\)/,'').trim()});try{commit()}catch(_){}}
function add(id){var b=document.getElementById(id);if(b)b.click()}
function open(x,y,onItem){var c=Q2.current(),multi=c.length>1,A=[];
 if(onItem){A.push(['Cut','Ctrl+X',Q3.cut],['Copy','Ctrl+C',Q3.copy],['Paste','Ctrl+V',Q3.paste],['Duplicate','Ctrl+D',Q3.dup],['Delete','Del',function(){c.forEach(function(e){e.remove()});Q2.set([]);try{commit()}catch(_){}}],'-',
  ['g','Arrange'],['Bring to front','Ctrl+Shift+]',function(){Q3.order('front')}],['Bring forward','Ctrl+]',function(){Q3.order('fwd')}],['Send backward','Ctrl+[',function(){Q3.order('bwd')}],['Send to back','Ctrl+Shift+[',function(){Q3.order('back')}],'-',
  ['g',multi?'Align to each other':'Align to slide'],['row',[['Align left','AL',function(){align('l')}],['Align centre','AC',function(){align('c')}],['Align right','AR',function(){align('r')}],['Align top','AT',function(){align('t')}],['Align middle','AM',function(){align('m')}],['Align bottom','AB',function(){align('b')}]]]);
  if(c.length>2)A.push(['Distribute horizontally','',function(){dist('h')}],['Distribute vertically','',function(){dist('v')}]);
  A.push('-',['Flip horizontal','',function(){flip('X')}],['Flip vertical','',function(){flip('Y')}],['Reset rotation','',unrot])}
 else A.push(['Paste','Ctrl+V',Q3.paste],['Select all','Ctrl+A',function(){Q2.set(Q2.items())}],'-',['Add text box','',function(){add('atx')}],['Add shape','',function(){add('abx')}]);
 m.innerHTML='';A.forEach(function(a){if(a==='-'){m.appendChild(document.createElement('hr'));return}
  if(a[0]==='g'){var g=document.createElement('div');g.className='g';g.textContent=a[1];m.appendChild(g);return}
  if(a[0]==='row'){var ro=document.createElement('div');ro.className='ro';a[1].forEach(function(x){var k=document.createElement('button');k.type='button';k.setAttribute('role','menuitem');k.title=x[0];k.setAttribute('aria-label',x[0]);k.innerHTML=ALI[x[1]];k.onclick=function(){close();try{x[2]()}catch(e){}};ro.appendChild(k)});m.appendChild(ro);return}
  var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.innerHTML='<span></span><small></small>';b.firstChild.textContent=a[0];b.lastChild.textContent=MAC&&a[1]?a[1].replace('Ctrl+Shift+','⇧⌘').replace('Ctrl+','⌘').replace('Del','⌫'):a[1]||'';
  b.onclick=function(){close();try{a[2]()}catch(e){}};m.appendChild(b)});
 m.classList.add('on');at=[x,y];place();var f=m.querySelector('button');if(f)f.focus({preventScroll:true})}
var at=[0,0];function place(){if(!m.classList.contains('on'))return;m.style.left=Math.max(8,Math.min(at[0],innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(at[1],innerHeight-m.offsetHeight-8))+'px'}
/* other parts of the editor add items after the menu opens */
new MutationObserver(place).observe(m,{childList:true});
function close(){m.classList.remove('on')}
function itemOf(t){var s=S();while(t&&t.parentNode!==s)t=t.parentNode;return t&&t.nodeType===1&&!t.classList.contains('s')?t:null}
function show(e,x,y){var it=itemOf(e.target);if(it){var c=Q2.current();if(c.indexOf(it)<0)Q2.set([it])}else if(!(e.target.id==='sfq_mb'||e.target.closest&&e.target.closest('#sfq_mb'))&&e.target!==S()&&!e.target.classList.contains('s'))return false;
 open(x,y,!!it||!!(e.target.closest&&e.target.closest('#sfq_mb')));return true}
frame.addEventListener('contextmenu',function(e){if(show(e,e.clientX,e.clientY)){e.preventDefault();e.stopImmediatePropagation()}},true);
var mbx=document.getElementById('sfq_mb');if(mbx)mbx.addEventListener('contextmenu',function(e){e.preventDefault();open(e.clientX,e.clientY,true)});
var lp=0;frame.addEventListener('pointerdown',function(e){if(e.pointerType!=='touch')return;var x=e.clientX,y=e.clientY,t=e.target;clearTimeout(lp);lp=setTimeout(function(){show({target:t},x,y)},600)},true);
['pointerup','pointermove','pointercancel'].forEach(function(n){addEventListener(n,function(e){if(n==='pointermove'&&e.pointerType!=='touch')return;clearTimeout(lp)},true)});
addEventListener('pointerdown',function(e){if(!m.contains(e.target))close()},true);addEventListener('keydown',function(e){if(e.key==='Escape')close()},true);addEventListener('scroll',close,true);addEventListener('resize',close);
Q.open=open;Q.align=align;Q.dist=dist;Q.flip=flip;
}catch(e){try{console.error('sfq4',e)}catch(_){}}})();
;
/* JS#300 id=sf_q05_js (L31656-31709) */
/* Step 5 · Smart guides and precision: snapping to slide centre/edges and to other items while you drag (hold Alt to bypass), optional grid, rulers with drag-out guides. Toggles sit bottom-left of the stage. */
(function(){try{
if(window.sfq5||!window.sfq4)return;var Q=window.sfq5={},Q2=window.sfq2,frame=document.getElementById('frame'),box=document.getElementById('stagebox');
var KEY='sfq-prec',P={snap:1,grid:0,rul:0};try{Object.assign(P,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(_){}
function sv(){try{localStorage.setItem(KEY,JSON.stringify(P))}catch(_){}}
var st=document.createElement('style');st.textContent='.sfq_g{position:absolute;background:#ff2d95;pointer-events:none;z-index:35}'+
'.sfq_gap{position:absolute;z-index:36;pointer-events:none;border-top:1.5px solid #f59e0b;display:flex;align-items:center;justify-content:center}'+
'.sfq_gap b{background:#f59e0b;color:#111;font:700 10px system-ui;padding:0 4px;border-radius:4px;white-space:nowrap}'+
'#sfq_chips{display:flex;align-items:center;gap:4px;padding:3px 10px;border-top:1px solid var(--ul,#ddd);background:var(--ub,#fff);overflow-x:auto;scrollbar-width:none;flex:0 0 auto;min-height:28px}'+
'#sfq_chips::-webkit-scrollbar{display:none}'+
'#sfq_chips button{font:600 11px/1.2 system-ui;padding:3px 9px;border-radius:99px;border:1px solid var(--ul,#8885);background:var(--ui,rgba(128,128,128,.08));color:inherit;cursor:pointer;white-space:nowrap;flex:none}#sfq_chips button.on{background:#2a5bff;color:#fff;border-color:#2a5bff}'+
'.sfq_r{position:absolute;background:#eef0f6;color:#556;font:9px system-ui;overflow:hidden;z-index:28;user-select:none;touch-action:none}.sfq_r span{position:absolute}#sfq_rh{height:16px;cursor:ns-resize}#sfq_rv{width:16px;cursor:ew-resize}.sfq_gl{position:absolute;background:#16b3b3;z-index:34;touch-action:none}.sfq_gl.h{height:1px;cursor:ns-resize}.sfq_gl.v{width:1px;cursor:ew-resize}.sfq_gl:after{content:"";position:absolute;inset:-4px}#sfq_grid{position:absolute;pointer-events:none;z-index:20;display:none}';
document.head.appendChild(st);
var S=function(){return frame.querySelector('.slide')};
var rh=document.createElement('div');rh.id='sfq_rh';rh.className='sfq_r';var rv=document.createElement('div');rv.id='sfq_rv';rv.className='sfq_r';var gr=document.createElement('div');gr.id='sfq_grid';
box.append(rh,rv,gr);
var chips=document.createElement('div');chips.id='sfq_chips';
var workEl=document.getElementById('work'),s10El=document.getElementById('sf_s10');
if(workEl&&s10El&&s10El.parentNode===workEl)workEl.insertBefore(chips,s10El);
else if(workEl)workEl.appendChild(chips);
else document.body.appendChild(chips);
[['snap','Snap'],['grid','Grid'],['rul','Rulers']].forEach(function(c){var b=document.createElement('button');b.type='button';b.textContent=c[1];b.title='Toggle '+c[1].toLowerCase();b.onclick=function(){P[c[0]]=P[c[0]]?0:1;sv();lay()};b.dataset.k=c[0];chips.appendChild(b)});
function G(){var d=window.deck;d.sfguides=d.sfguides||{x:[],y:[]};return d.sfguides}
function geom(){var s=S();if(!s)return null;var r=s.getBoundingClientRect(),b=box.getBoundingClientRect(),k=r.width/(s.offsetWidth||960);return{k:k,L:r.left-b.left,T:r.top-b.top,W:r.width,H:r.height,sw:s.offsetWidth||960,sh:s.offsetHeight||540,cl:r.left,ct:r.top}}
var gls=[];
function lay(){chips.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',!!P[b.dataset.k])});var g=geom();if(!g)return;
 rh.style.display=rv.style.display=P.rul?'block':'none';
 if(P.rul){rh.style.left=g.L+'px';rh.style.top=(g.T-16)+'px';rh.style.width=g.W+'px';rv.style.left=(g.L-16)+'px';rv.style.top=g.T+'px';rv.style.height=g.H+'px';
  var h='',v='';for(var i=0;i<=g.sw;i+=100)h+='<span style="left:'+i*g.k+'px;top:3px">│'+i+'</span>';for(var j=0;j<=g.sh;j+=100)v+='<span style="top:'+j*g.k+'px;left:1px;writing-mode:vertical-rl">─'+j+'</span>';rh.innerHTML=h;rv.innerHTML=v}
 gr.style.display=P.grid?'block':'none';if(P.grid){var u=48*g.k;gr.style.cssText+=';left:'+g.L+'px;top:'+g.T+'px;width:'+g.W+'px;height:'+g.H+'px;background-image:linear-gradient(#8884 1px,transparent 1px),linear-gradient(90deg,#8884 1px,transparent 1px);background-size:'+u+'px '+u+'px'}
 gls.forEach(function(x){x.remove()});gls=[];var gg=G();
 [['x','v'],['y','h']].forEach(function(a){(gg[a[0]]||[]).forEach(function(val,idx){var d=document.createElement('div');d.className='sfq_gl '+a[1];
  if(a[1]==='v'){d.style.left=(g.L+val*g.k)+'px';d.style.top=g.T+'px';d.style.height=g.H+'px'}else{d.style.top=(g.T+val*g.k)+'px';d.style.left=g.L+'px';d.style.width=g.W+'px'}
  d.onpointerdown=function(e){e.preventDefault();gdrag(e,a[0],idx)};d.ondblclick=function(){gg[a[0]].splice(idx,1);try{save()}catch(_){}lay()};box.appendChild(d);gls.push(d)})})}
function gdrag(e,ax,idx){var gg=G();function mv(m){var g=geom(),v=Math.round(((ax==='x'?m.clientX-g.cl:m.clientY-g.ct)/g.k));gg[ax][idx]=v;lay()}
 function up(m){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);var g=geom(),v=gg[ax][idx];if(v<0||v>(ax==='x'?g.sw:g.sh))gg[ax].splice(idx,1);try{save()}catch(_){}lay()}
 addEventListener('pointermove',mv);addEventListener('pointerup',up)}
[[rh,'y'],[rv,'x']].forEach(function(r){r[0].addEventListener('pointerdown',function(e){e.preventDefault();var g=geom(),gg=G();gg[r[1]].push(0);gdrag(e,r[1],gg[r[1]].length-1)})});
/* snapping */
var drag=null,lines=[];
function clearLines(){lines.forEach(function(l){l.remove()});lines=[]}
function line(ax,val,g){var d=document.createElement('div');d.className='sfq_g';if(ax==='x'){d.style.cssText+=';left:'+(g.L+val*g.k)+'px;top:'+g.T+'px;width:1px;height:'+g.H+'px'}else{d.style.cssText+=';top:'+(g.T+val*g.k)+'px;left:'+g.L+'px;height:1px;width:'+g.W+'px'}box.appendChild(d);lines.push(d)}
function begin(list){drag=list}
document.addEventListener('pointerdown',function(e){var t=e.target;if(t.closest&&t.closest('#sfq_ov')&&t.dataset.e)begin([window.sfq.cur()]);else if(t.closest&&t.closest('#sfq_mb'))begin(Q2.items().filter(function(x){return x.classList.contains('sfm')}));else drag=null},true);
addEventListener('pointerup',function(){drag=null;clearLines()},true);
var _snapRaf=0;addEventListener('pointermove',function(e){if(!drag||!P.snap||e.altKey)return;if(_snapRaf)return;_snapRaf=requestAnimationFrame(function(){_snapRaf=0;snapNow(false)})},false);
function snapNow(alt){if(!drag||!P.snap||alt||!drag.length||!drag[0])return;var g=geom();if(!g)return;clearLines();
 var L=1e9,T=1e9,R=-1e9,B=-1e9;drag.forEach(function(el){var l=parseFloat(el.style.left)||0,t=parseFloat(el.style.top)||0;L=Math.min(L,l);T=Math.min(T,t);R=Math.max(R,l+el.offsetWidth);B=Math.max(B,t+el.offsetHeight)});
 var tx=[0,g.sw/2,g.sw].concat(G().x),ty=[0,g.sh/2,g.sh].concat(G().y);
 Q2.items().forEach(function(o){if(drag.indexOf(o)>=0)return;var l=parseFloat(o.style.left)||0,t=parseFloat(o.style.top)||0;tx.push(l,l+o.offsetWidth/2,l+o.offsetWidth);ty.push(t,t+o.offsetHeight/2,t+o.offsetHeight)});
 if(P.grid){tx.push(Math.round(L/48)*48,Math.round(R/48)*48);ty.push(Math.round(T/48)*48,Math.round(B/48)*48)}
 var thr=7/g.k*g.k,bx=null,by=null;
 [[L],[ (L+R)/2],[R]].forEach(function(c){tx.forEach(function(v){var d=v-c[0];if(Math.abs(d)<=thr&&(!bx||Math.abs(d)<Math.abs(bx[0])))bx=[d,v]})});
 [[T],[(T+B)/2],[B]].forEach(function(c){ty.forEach(function(v){var d=v-c[0];if(Math.abs(d)<=thr&&(!by||Math.abs(d)<Math.abs(by[0])))by=[d,v]})});
 if(bx){drag.forEach(function(el){el.style.left=Math.round((parseFloat(el.style.left)||0)+bx[0])+'px'});line('x',bx[1],g)}
 if(by){drag.forEach(function(el){el.style.top=Math.round((parseFloat(el.style.top)||0)+by[0])+'px'});line('y',by[1],g)}
 if(bx||by){try{window.sfq.place();Q2.union()}catch(_){}}}
addEventListener('keydown',function(e){if(e.altKey&&e.key==="'"){P.grid=P.grid?0:1;sv();lay();e.preventDefault();e.stopImmediatePropagation()}},true);
try{var _fr5=document.getElementById('frame');if(_fr5&&window.ResizeObserver)new ResizeObserver(lay).observe(_fr5)}catch(_){}
try{['render','stage','go'].forEach(function(fn){var o=window[fn];if(typeof o==='function'&&!o.__sfq5){window[fn]=function(){var r=o.apply(this,arguments);try{lay()}catch(_){}return r};window[fn].__sfq5=1}})}catch(_){}
addEventListener('resize',lay);lay();Q.P=P;Q.lay=lay;
}catch(e){try{console.error('sfq5',e)}catch(_){}}})();
