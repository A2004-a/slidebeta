;
/* JS#242 id=sf_s23_guides (L28624-28681) */
/* Step 23 · smart guides: while you drag an object it snaps (within 6 px) to the slide centre/edges and to the edges/centres of other objects, and pink guide lines show what it lines up with. Hold Alt to drag without snapping. New "+ Box / + Text / + Image" objects no longer land exactly on top of the previous one. */
(function(){try{
 if(window.sfGuides)return;
 var W=960,H=540,TH=6;
 var layer=document.createElement('div');layer.id='sf_guides';document.body.appendChild(layer);
 var down=false,alt=false,startG=null,el0=null,touched=new Set(),busy=false,on=true;
 function slide(){return document.querySelector('#frame .slide')}
 function geom(e){return{l:parseFloat(e.style.left)||0,t:parseFloat(e.style.top)||0,w:parseFloat(e.style.width)||e.offsetWidth,h:parseFloat(e.style.height)||e.offsetHeight}}
 function clear(){layer.innerHTML=''}
 function line(kind,pos,a,b,sr,k){var i=document.createElement('i');i.className=kind;
  if(kind==='v'){i.style.left=(sr.left+pos*k)+'px';i.style.top=(sr.top+a*k)+'px';i.style.height=((b-a)*k)+'px'}
  else{i.style.top=(sr.top+pos*k)+'px';i.style.left=(sr.left+a*k)+'px';i.style.width=((b-a)*k)+'px'}
  layer.appendChild(i)}
 function snapNow(){busy=false;
  if(!down||!on||alt||!el0||touched.size!==1||!touched.has(el0)||!startG)return;
  var s=slide();if(!s||!el0.isConnected)return;var g=geom(el0);
  if(Math.abs(g.w-startG.w)>.5||Math.abs(g.h-startG.h)>.5)return; /* resizing, not moving */
  var xs=[0,W/2,W],ys=[0,H/2,H];
  [].forEach.call(s.querySelectorAll('.fx'),function(o){if(o===el0)return;var q=geom(o);xs.push(q.l,q.l+q.w/2,q.l+q.w);ys.push(q.t,q.t+q.h/2,q.t+q.h)});
  function best(own,cands){var bd=TH+1,bo=0,bc=null;own.forEach(function(v){cands.forEach(function(c){var d=Math.abs(c-v);if(d<bd){bd=d;bo=c-v;bc=c}})});return bd<=TH?{off:bo,at:bc}:null}
  var bx=best([g.l,g.l+g.w/2,g.l+g.w],xs),by=best([g.t,g.t+g.h/2,g.t+g.h],ys);
  var changed=false;
  if(bx&&bx.off){el0.style.left=(g.l+bx.off)+'px';changed=true}
  if(by&&by.off){el0.style.top=(g.t+by.off)+'px';changed=true}
  clear();var sr=s.getBoundingClientRect(),k=sr.width/W,g2=geom(el0);
  if(bx)line('v',bx.at,0,H,sr,k);if(by)line('h',by.at,0,W,sr,k);
 }
 function mutated(recs){if(!down)return;recs.forEach(function(r){var t=r.target;if(t&&t.classList&&t.classList.contains('fx')){touched.add(t)}});
  if(!busy){busy=true;Promise.resolve().then(snapNow)}}
 var mo=new MutationObserver(mutated);
 function watch(){var s=slide();if(s)mo.observe(s,{attributes:true,attributeFilter:['style'],subtree:true})}
 document.addEventListener('pointerdown',function(e){
  var t=e.target&&e.target.closest?e.target.closest('#frame .fx'):null;
  alt=e.altKey;down=true;touched.clear();clear();el0=t;startG=t?geom(t):null;
  /* a drag may start from the floating selection frame, so use the selected object when the press was not on an object */
  if(!t){var sel=document.querySelectorAll('#frame .fx.sel');if(sel.length===1){el0=sel[0];startG=geom(el0)}}
  watch();
 },true);
 function up(){down=false;touched.clear();clear();el0=null}
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 document.addEventListener('keydown',function(e){if(e.key==='Alt')alt=true},true);
 document.addEventListener('keyup',function(e){if(e.key==='Alt')alt=false},true);
 /* cascade new objects */
 var lastAdd=0;
 ['abx','atx','aim'].forEach(function(id){var b=document.getElementById(id);if(b)b.addEventListener('click',function(){lastAdd=Date.now()},true)});
 new MutationObserver(function(recs){
  if(Date.now()-lastAdd>800)return;var s=slide();if(!s)return;
  recs.forEach(function(r){[].forEach.call(r.addedNodes,function(n){
   if(!n.classList||!n.classList.contains('fx'))return;
   for(var tries=0;tries<12;tries++){var g=geom(n),dup=false;
    [].forEach.call(s.querySelectorAll('.fx'),function(o){if(o===n)return;var q=geom(o);if(Math.abs(q.l-g.l)<2&&Math.abs(q.t-g.t)<2&&Math.abs(q.w-g.w)<2)dup=true});
    if(!dup)break;n.style.left=(g.l+24)+'px';n.style.top=(g.t+24)+'px'}
  })})
 }).observe(document.getElementById('stagebox')||document.body,{childList:true,subtree:true});
 window.sfGuides={enable:function(v){on=v!==false},threshold:TH};
}catch(e){try{console.error('step23',e)}catch(_){}}})();
;
/* JS#243 id=sf_s24_multi (L28692-28748) */
/* Step 24 · drag a box on an empty part of the slide to select several objects at once, and a small bar appears with Align left / centre / right / top / middle / bottom and Spread. Uses the editor's own align and group tools, so undo and everything else works the same. */
(function(){try{
 if(window.sfMarquee)return;
 var q=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
 var marq=document.createElement('div');marq.id='sf_marq';document.body.appendChild(marq);
 var bar=document.createElement('div');bar.id='sf_abar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Align selected objects');document.body.appendChild(bar);
 var DEF=[['⇤','Align left','⇤ Left'],['↔','Align centre','↔ Centre'],['⇥','Align right','⇥ Right'],'|',['⤒','Align top','⤒ Top'],['↕','Align middle','↕ Middle'],['⤓','Align bottom','⤓ Bottom'],'|',['⬌','Spread horizontally','Spread ↔'],['⬍','Spread vertically','Spread ↕'],'|',['✕','Clear selection','Clear group']];
 var cnt=document.createElement('span');cnt.className='cnt';bar.appendChild(cnt);
 function tool(label){return q('#t2 button').filter(function(b){return b.textContent.trim()===label})[0]}
 DEF.forEach(function(d){if(d==='|'){var s=document.createElement('span');s.className='sep';bar.appendChild(s);return}
  var b=document.createElement('button');b.type='button';b.textContent=d[0];b.title=d[1];b.setAttribute('aria-label',d[1]);
  b.addEventListener('mousedown',function(e){e.preventDefault()});
  b.addEventListener('click',function(){var t=tool(d[2]);if(t)t.click();setTimeout(refresh,60)});bar.appendChild(b)});
 function selCount(){var box=document.getElementById('stagebox');if(!box)return 0;var m=/(\d+) selected/.exec(box.innerText||'');return m?+m[1]:0}
 function refresh(){var n=selCount();
  if(n<2){bar.classList.remove('on');return}
  cnt.textContent=n+' selected';bar.classList.add('on');
  var sb=document.getElementById('stagebox').getBoundingClientRect();
  bar.style.left=Math.max(8,sb.left+sb.width/2-bar.offsetWidth/2)+'px';bar.style.top=Math.max(60,sb.bottom-bar.offsetHeight-12)+'px'}
 var t=0;function sched(){clearTimeout(t);t=setTimeout(refresh,50)}
 var sbx=document.getElementById('stagebox');
 if(sbx)new MutationObserver(sched).observe(sbx,{childList:true,subtree:true,characterData:true});
 addEventListener('resize',sched);
 /* ----- rubber-band selection ----- */
 var st=null;
 function slideEl(){return document.querySelector('#frame .slide')}
 document.addEventListener('pointerdown',function(e){
  if(e.button!==0||e.altKey)return;var t=e.target;if(!t||!t.closest)return;
  if(!t.closest('#stagebox'))return;
  if(t.closest('.fx,[contenteditable],button,select,input,textarea,a,#sf_abar,.sfempty,dialog,[popover]'))return;
  st={x:e.clientX,y:e.clientY,on:false,shift:e.shiftKey};
 },true);
 document.addEventListener('pointermove',function(e){if(!st)return;
  var dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.on&&Math.hypot(dx,dy)<8)return;st.on=true;
  var l=Math.min(st.x,e.clientX),tp=Math.min(st.y,e.clientY);
  marq.style.cssText='display:block;left:'+l+'px;top:'+tp+'px;width:'+Math.abs(dx)+'px;height:'+Math.abs(dy)+'px';
 },true);
 function pick(rect){var s=slideEl();if(!s)return[];
  return q('.fx',s).filter(function(o){var r=o.getBoundingClientRect();return r.width>0&&!(r.right<rect.l||r.left>rect.r||r.bottom<rect.t||r.top>rect.b)})}
 function selectAll(list,i){
  if(i>=list.length){setTimeout(refresh,80);return}
  var o=list[i];
  o.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,shiftKey:true,clientX:o.getBoundingClientRect().left+8,clientY:o.getBoundingClientRect().top+8,view:window}));
  setTimeout(function(){selectAll(list,i+1)},25)}
 document.addEventListener('pointerup',function(e){
  if(!st)return;var s=st;st=null;marq.style.display='none';if(!s.on)return;
  var rect={l:Math.min(s.x,e.clientX),r:Math.max(s.x,e.clientX),t:Math.min(s.y,e.clientY),b:Math.max(s.y,e.clientY)};
  var list=pick(rect);if(list.length<2)return;
  var clr=tool('Clear group');if(clr&&!s.shift)clr.click();
  setTimeout(function(){selectAll(list,0)},30);
 },true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape'){var c=tool('Clear group');if(c&&selCount()>1){c.click();setTimeout(refresh,60)}}});
 window.sfMarquee={refresh:refresh};
}catch(e){try{console.error('step24',e)}catch(_){}}})();
;
/* JS#244 id=sf_s25_layers (L28757-28805) */
/* Step 25 · Layers: the Selection pane gets Lock (locked objects can't be dragged by accident), Rename (double-click the name) and Delete per row, and a visible "Layers" button on the tool row (Alt+F10 still works). */
(function(){try{
 if(window.sfLayers)return;
 var q=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
 var P=document.getElementById('sfp');if(!P)return;
 function slide(){return document.querySelector('#frame .slide')}
 function items(){var s=slide();return s?q('.fx,[data-an]',s).filter(function(e,i,a){return a.indexOf(e)===i}):[]}
 function aug(){
  if(!P.classList.contains('on')||!/Selection pane/.test(P.textContent))return;
  var its=items();
  q('.r',P).forEach(function(r){
   if(r.querySelector('.sfx25'))return;
   var e=its[+r.dataset.i];if(!e)return;
   var sp=r.querySelector('span');
   if(e.dataset.name&&sp){sp.textContent=e.dataset.name;sp.setAttribute('data-nm','1')}
   if(sp){sp.title='Double-click to rename';sp.setAttribute('role','button');sp.tabIndex=0}
   var lock=document.createElement('button');lock.className='sfx25';lock.dataset.s25='lock';lock.title=e.dataset.lock==='1'?'Unlock':'Lock (can\'t be dragged by accident)';lock.setAttribute('aria-label',lock.title);lock.textContent=e.dataset.lock==='1'?'🔒':'🔓';
   var del=document.createElement('button');del.className='sfx25';del.dataset.s25='del';del.title='Delete this object';del.setAttribute('aria-label','Delete this object');del.textContent='🗑';
   r.appendChild(lock);r.appendChild(del)})}
 new MutationObserver(function(){aug()}).observe(P,{childList:true});
 function commitSafe(){try{commit()}catch(e){}}
 P.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-s25]');if(!b)return;
  ev.stopPropagation();ev.preventDefault();
  var r=b.closest('.r'),e=items()[+r.dataset.i];if(!e)return;
  if(b.dataset.s25==='lock'){if(e.dataset.lock==='1')delete e.dataset.lock;else e.dataset.lock='1';commitSafe();r.querySelectorAll('.sfx25').forEach(function(x){x.remove()});aug()}
  else if(b.dataset.s25==='del'){e.remove();commitSafe();r.remove()}
 },true);
 /* the pane redraws on the first click, so the browser never reports a dblclick: detect two quick clicks on the same row's name ourselves */
 var lastC={i:-1,t:0};
 P.addEventListener('click',function(ev){
  var sp=ev.target.closest&&ev.target.closest('.r > span');var r=sp&&sp.closest('.r');if(!r){lastC.i=-1;return}
  var i=+r.dataset.i,now=Date.now();
  if(lastC.i===i&&now-lastC.t<500){lastC.i=-1;
   setTimeout(async function(){var e=items()[i];if(!e)return;var cur=e.dataset.name||(P.querySelectorAll('.r')[i]&&P.querySelectorAll('.r')[i].querySelector('span').textContent)||'';
    var v=(await sfPrompt('Name this object',cur));if(v===null)return;v=v.trim();if(v)e.dataset.name=v;else delete e.dataset.name;commitSafe();
    q('.r .sfx25',P).forEach(function(x){x.remove()});q('.r',P).forEach(function(rr){var ee=items()[+rr.dataset.i],s2=rr.querySelector('span');if(ee&&ee.dataset.name&&s2){s2.textContent=ee.dataset.name;s2.setAttribute('data-nm','1')}});aug()},0);
  }else{lastC.i=i;lastC.t=now}
 },true);
 /* visible entry point */
 var tools=document.getElementById('tools'),mt=document.getElementById('mtb');
 if(tools){var b=document.createElement('button');b.className='btn';b.id='sf_layers_btn';b.type='button';b.textContent='Layers';b.title='Layers: list, lock, rename, hide and reorder every object (Alt+F10)';
  b.onclick=function(){var t=q('#t2 button').filter(function(x){return x.textContent.trim()==='Selection pane'})[0];if(t)t.click()};
  tools.insertBefore(b,mt||tools.children[1]||null)}
 window.sfLayers={aug:aug};
}catch(e){try{console.error('step25',e)}catch(_){}}})();
