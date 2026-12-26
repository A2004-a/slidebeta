;
/* JS#116 (L19209-19209) */
(function(){var m=document.getElementById('sfmenu');if(m){m.setAttribute('aria-label','Menu');m.title='Menu'}})();
;
/* JS#117 (L19225-19260) */
(function(){
var tools=document.getElementById('tools'),t2=document.getElementById('t2');if(!tools)return;
var PRIMARY={fmtb:1,mtb:1,cmb:1,un:1,re:1,add:1,addb:1,atx:1,abx:1,aim:1,dup:1,del:1,fsb:1,pvb:1,imq:1,gdq:1,gsq:1};
var ORDER=['fmtb','mtb','cmb','un','re','add','addb','atx','abx','aim','dup','del','fsb'];
var G=[['Slide',200,['str','sth','up','dn','mvb','hdb','LAYOUT','SMARTART']],
['Insert',300,['shp','aci','sfchart','sfvid','sflogo']],
['Background',400,['bgi','bgd','bgx']],
['Text & item',500,['fm','fp','rmx','sfpaint']],
['Deck',600,['ftb','outb','farb','spb']]];
function key(el){if(el.id)return el.id;var t=(el.textContent||'').trim();if(/Layout$/.test(t))return'LAYOUT';if(/SmartArt$/.test(t))return'SMARTART';return''}
function place(){
 var kids=[].slice.call(tools.children);
 kids.forEach(function(el){
  if(el.classList.contains('sfgl'))return;
  var k=key(el),oi=ORDER.indexOf(k);
  if(oi>-1){el.style.order=String(10+oi);el.classList.remove('sfsec');return}
  if(PRIMARY[k]){return}
  el.classList.add('sfsec');
  var done=false;
  G.forEach(function(g){var i=g[2].indexOf(k);if(i>-1){el.style.order=String(g[1]+1+i);done=true}});
  if(!done)el.style.order='900';
 });
 G.forEach(function(g){
  var id='sfgl_'+g[1],l=document.getElementById(id);
  if(!l){l=document.createElement('span');l.id=id;l.className='sfgl sfsec';l.textContent=g[0];l.setAttribute('aria-hidden','true');tools.appendChild(l)}
  l.style.order=String(g[1]);
 });
 if(!document.getElementById('sfgl_900')){var o=document.createElement('span');o.id='sfgl_900';o.className='sfgl sfsec';o.textContent='Other';o.setAttribute('aria-hidden','true');o.style.order='899';tools.appendChild(o)}
}
function sync(){if(t2)tools.classList.toggle('sf-open',!t2.classList.contains('off'))}
place();sync();
if(t2)new MutationObserver(sync).observe(t2,{attributes:true,attributeFilter:['class']});
var busy=false;new MutationObserver(function(){if(busy)return;busy=true;setTimeout(function(){place();busy=false},60)}).observe(tools,{childList:true});
})();
;
/* JS#118 (L19271-19310) */
(function(){try{
if(window.sfStep05)return;window.sfStep05=1;window.sfVersion='step05-recent-tools';
var tools=document.getElementById('tools'),t2=document.getElementById('t2'),fmt=document.getElementById('fmt');
if(!tools)return;
var KEY='sf-recent',MAX=6;
var SKIP={fmtb:1,mtb:1,cmb:1,un:1,re:1,add:1,del:1,up:1,dn:1,hx:1};
var list=[];try{var r=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(r))list=r.filter(function(x){return x&&typeof x.k==='string'&&typeof x.t==='string'}).slice(0,MAX)}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}}
var row=document.createElement('div');row.id='sfrec';row.setAttribute('role','group');row.setAttribute('aria-label','Recently used tools');
(t2||tools).after(row);
function label(el){return (el.getAttribute('aria-label')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,28)}
function keyOf(el){return el.id?'#'+el.id:'t:'+(el.textContent||'').replace(/\s+/g,' ').trim()}
function scope(){return [].slice.call(document.querySelectorAll('#tools button,#t2 button,#fmt button'))}
function find(k){if(k.charAt(0)==='#'){return document.getElementById(k.slice(1))}
 var t=k.slice(2),all=scope();for(var i=0;i<all.length;i++){if(all[i].closest('#sfrec'))continue;if((all[i].textContent||'').replace(/\s+/g,' ').trim()===t)return all[i]}return null}
function paint(){
 row.textContent='';
 if(!list.length){row.classList.remove('on');return}
 var l=document.createElement('span');l.className='rl';l.textContent='Recent';row.appendChild(l);
 list.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=it.t;b.title='Run again: '+it.t;
  b.onclick=function(){var el=find(it.k);if(el&&!el.disabled)el.click();else{var s=document.getElementById('stat');if(s)s.textContent='That tool is not available right now'}};row.appendChild(b)});
 var x=document.createElement('button');x.type='button';x.className='btn rx';x.textContent='✕';x.title='Clear recent tools';x.setAttribute('aria-label','Clear recent tools');
 x.onclick=function(){list=[];save();paint()};row.appendChild(x);
 row.classList.add('on');
}
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button'):null;
 if(!b||b.closest('#sfrec'))return;
 if(!b.closest('#tools')&&!b.closest('#t2')&&!b.closest('#fmt'))return;
 if(b.id&&SKIP[b.id])return;
 if(b.hasAttribute('aria-expanded')||b.hasAttribute('data-nohist')||b.closest('.sfarr'))return;
 var t=label(b);if(!t||t.length<2)return;
 var k=keyOf(b);
 list=list.filter(function(x){return x.k!==k});list.unshift({k:k,t:t});list=list.slice(0,MAX);save();paint();
},true);
window.sfRecent={list:function(){return list.slice()},clear:function(){list=[];save();paint()}};
paint();
}catch(err){console.warn('SlideBeta step5',err)}})();
;
/* JS#119 (L19322-19382) */
(function(){try{
if(window.sfStep06)return;window.sfStep06=1;window.sfVersion='step06-pinned-tools';
var tools=document.getElementById('tools'),t2=document.getElementById('t2');
if(!tools)return;
var KEY='sf-pins',MAX=8;
var SKIP={fmtb:1,mtb:1,cmb:1,un:1,re:1,add:1,del:1,hx:1};
var pins=[];try{var r=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(r))pins=r.filter(function(x){return x&&typeof x.k==='string'&&typeof x.t==='string'}).slice(0,MAX)}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(pins))}catch(e){}}
function say(m){var s=document.getElementById('stat');if(s)s.textContent=m}
var row=document.createElement('div');row.id='sfpin';row.setAttribute('role','group');row.setAttribute('aria-label','Pinned tools');
var rec=document.getElementById('sfrec');if(rec)rec.before(row);else (t2||tools).after(row);
function norm(s){return (s||'').replace(/\s+/g,' ').trim()}
function label(el){return norm(el.getAttribute('aria-label')||el.textContent).slice(0,28)}
function keyOf(el){return el.id?'#'+el.id:'t:'+norm(el.textContent)}
function scope(){return [].slice.call(document.querySelectorAll('#tools button,#t2 button,#fmt button'))}
function find(k){if(k.charAt(0)==='#')return document.getElementById(k.slice(1));
 var t=k.slice(2),all=scope();for(var i=0;i<all.length;i++){if(all[i].closest('#sfrec,#sfpin'))continue;if(norm(all[i].textContent)===t)return all[i]}return null}
function pinnable(b){return b&&b.closest&&b.closest('#tools,#t2,#fmt')&&!b.closest('#sfrec,#sfpin')&&!(b.id&&SKIP[b.id])&&!b.hasAttribute('aria-expanded')&&!b.hasAttribute('data-nohist')&&label(b).length>1}
function mark(){scope().forEach(function(b){if(b.closest('#sfrec,#sfpin'))return;b.classList.toggle('sfpinned',pins.some(function(p){return p.k===keyOf(b)}))})}
function paint(){
 row.textContent='';
 if(!pins.length){row.classList.remove('on');mark();return}
 var l=document.createElement('span');l.className='rl';l.textContent='Pinned';row.appendChild(l);
 pins.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=it.t;b.title=it.t+' (right-click or long-press to unpin)';
  b.onclick=function(){var el=find(it.k);if(el&&!el.disabled)el.click();else say('That tool is not available right now')};
  b.oncontextmenu=function(e){e.preventDefault();toggle(it.k,it.t)};row.appendChild(b)});
 row.classList.add('on');mark();
}
function toggle(k,t){
 var i=-1;pins.forEach(function(p,j){if(p.k===k)i=j});
 if(i>-1){pins.splice(i,1);say('Unpinned: '+t)}
 else{if(pins.length>=MAX){say('You can pin up to '+MAX+' tools. Unpin one first.');return}pins.push({k:k,t:t});say('Pinned: '+t+'. Right-click or long-press it again to unpin.')}
 save();paint();
}
var lastLP=0,timer=0,sx=0,sy=0,supp=false;
document.addEventListener('contextmenu',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button'):null;
 if(!pinnable(b))return;
 e.preventDefault();
 if(Date.now()-lastLP<900)return;
 toggle(keyOf(b),label(b));
},true);
document.addEventListener('touchstart',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button'):null;
 clearTimeout(timer);if(!pinnable(b)||!e.touches||e.touches.length!==1)return;
 sx=e.touches[0].clientX;sy=e.touches[0].clientY;
 timer=setTimeout(function(){lastLP=Date.now();supp=true;toggle(keyOf(b),label(b));try{navigator.vibrate&&navigator.vibrate(20)}catch(_){}},600);
},{passive:true,capture:true});
document.addEventListener('touchmove',function(e){if(!timer||!e.touches[0])return;if(Math.abs(e.touches[0].clientX-sx)>10||Math.abs(e.touches[0].clientY-sy)>10){clearTimeout(timer);timer=0}},{passive:true,capture:true});
['touchend','touchcancel'].forEach(function(n){document.addEventListener(n,function(){clearTimeout(timer);timer=0},{passive:true,capture:true})});
/* a long-press must not also run the tool */
document.addEventListener('click',function(e){if(supp&&Date.now()-lastLP<1500){supp=false;e.preventDefault();e.stopPropagation()}},true);
new MutationObserver(function(){clearTimeout(paint._t);paint._t=setTimeout(mark,120)}).observe(tools,{childList:true});
if(t2)new MutationObserver(function(){clearTimeout(paint._t);paint._t=setTimeout(mark,120)}).observe(t2,{childList:true});
window.sfPins={list:function(){return pins.slice()},clear:function(){pins=[];save();paint()}};
paint();
/* Step 6: show the pin tip only once the person has real slide content (not on top of the start screen); it is marked as seen only when it is actually shown */
if(!pins.length&&!localStorage.getItem('sf-pinhint')&&!document.body.classList.contains('sf-rb')){var tipN=0,tipT=setInterval(function(){tipN++;if(tipN>300||document.body.classList.contains('sf-rb')){clearInterval(tipT);return}if(document.querySelector('#frame .sfempty')||!document.querySelector('#frame'))return;clearInterval(tipT);setTimeout(function(){try{if(localStorage.getItem('sf-pinhint')||document.querySelector('#pres.on')||document.body.classList.contains('sf-rb'))return;localStorage.setItem('sf-pinhint','1')}catch(e){}say('Tip: right-click (or long-press on a phone) any tool to pin it to the bar')},2000)},1000)}
}catch(err){console.warn('SlideBeta step6',err)}})();
;
/* JS#120 (L19390-19426) */
(function(){try{
if(window.sfStep07)return;window.sfStep07=1;window.sfVersion='step07-contextual-toolbar';
var fmt=document.getElementById('fmt'),frame=document.getElementById('frame');
if(!fmt||!frame)return;
var KEY='sf-ctx-all',showAll=false;try{showAll=localStorage.getItem(KEY)==='1'}catch(e){}
var G={
 table:['trp','trm','tcp','tcm'],
 value:['val']
};
function el(id){return document.getElementById(id)}
function setHidden(ids,hide){
 ids.forEach(function(id,i){var b=el(id);if(!b)return;b.classList.toggle('sfctx-h',hide);
  if(i===0){var p=b.previousElementSibling;if(p&&p.classList.contains('sep'))p.classList.toggle('sfctx-h',hide)}})}
function curSel(){try{return (typeof sel!=='undefined'&&sel&&sel.isConnected&&frame.contains(sel))?sel:null}catch(e){return null}}
function caretTable(){var w=getSelection&&getSelection();if(!w||!w.anchorNode)return false;var n=w.anchorNode.nodeType===1?w.anchorNode:w.anchorNode.parentElement;return !!(n&&frame.contains(n)&&n.closest('table'))}
function upd(){
 var s=curSel(),inTable=false,inChart=false;
 if(s){inTable=!!(s.closest('table')||s.querySelector('table'));
  inChart=!!(s.matches('.pg')||s.closest('.pg i')||s.querySelector('.pg>i')||s.closest('.bars>div')||s.closest('.donut')||s.querySelector('.donut'))}
 if(!inTable)inTable=caretTable();
 setHidden(G.table,!showAll&&!inTable);
 setHidden(G.value,!showAll&&!inChart);
}
var raf=0;function soon(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;upd()})}
frame.addEventListener('click',function(){setTimeout(soon,0)});
frame.addEventListener('keyup',soon);
document.addEventListener('selectionchange',soon);
new MutationObserver(soon).observe(frame,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
var b=document.createElement('button');b.type='button';b.className='btn';b.id='sfctxb';
function lab(){b.textContent=showAll?'Show only relevant':'Show all controls';b.setAttribute('aria-pressed',showAll?'true':'false');b.title=showAll?'Hide table and chart controls until you select one':'Always show table and chart controls'}
b.onclick=function(){showAll=!showAll;try{localStorage.setItem(KEY,showAll?'1':'0')}catch(e){}lab();upd()};
lab();fmt.appendChild(b);
window.sfContext={refresh:upd,showAll:function(v){showAll=!!v;lab();upd()}};
upd();setTimeout(upd,500);
}catch(err){console.warn('SlideBeta step7',err)}})();
;
/* JS#121 (L19434-19483) */
(function(){try{
if(window.sfStep08)return;window.sfStep08=1;window.sfVersion='step08-smart-states';
var mac=/Mac|iPhone|iPad/i.test(navigator.platform||navigator.userAgent||'');
var C=mac?'⌘':'Ctrl+',A=mac?'⌥':'Alt+';
function $id(i){return document.getElementById(i)}
/* shortcut hints (only where the button has no tooltip yet) */
var TIPS={un:'Undo ('+C+'Z)',re:'Redo ('+C+'Y)',add:'New slide ('+A+'N)',up:'Move this slide up ('+A+'↑)',dn:'Move this slide down ('+A+'↓)',del:'Delete this slide',sv:'Save project file ('+C+'S)',play:'Present ('+A+'P)',dupi:'Duplicate the selected item',fr:'Bring the selected item to the front',bk:'Send the selected item to the back'};
var BASE={};
Object.keys(TIPS).forEach(function(id){var b=$id(id);if(b){BASE[id]=b.getAttribute('title')||TIPS[id];b.setAttribute('title',BASE[id])}});
function setState(id,off,why){
 var b=$id(id);if(!b)return;
 var was=b.getAttribute('aria-disabled')==='true';
 if(off!==was){if(off)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled')}
 var t=off&&why?(BASE[id]||'')+' — '+why:(BASE[id]||'');
 if(t&&b.getAttribute('title')!==t)b.setAttribute('title',t);
}
function g(f,d){try{return f()}catch(e){return d}}
function upd(){
 var hi_=g(function(){return hi},null),H_=g(function(){return H.length},null),pend=g(function(){return !!_ht},true);
 var n=g(function(){return deck.slides.length},0),c=g(function(){return cur},0);
 if(hi_!==null&&H_!==null){
  setState('un',hi_<=0&&!pend,'nothing to undo');
  setState('re',hi_>=H_-1,'nothing to redo');
 }
 if(n){
  setState('up',c<=0,'this is the first slide');
  setState('dn',c>=n-1,'this is the last slide');
  setState('del',n<2,'a deck needs at least one slide');
 }
}
/* a disabled-looking button must not act (it stays focusable for keyboard users) */
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button[aria-disabled="true"]'):null;
 if(!b||!b.closest('#tools,#fmt,#sfrec,#sfpin'))return;
 e.preventDefault();e.stopImmediatePropagation();
 var s=$id('stat');if(s)s.textContent=(b.getAttribute('title')||'That action is not available right now').replace(/^.*— /,'Not available: ');
},true);
var last='';
function tick(){if(document.hidden)return;
 var sig=g(function(){return [hi,H.length,!!_ht,deck.slides.length,cur].join('|')},'x');
 if(sig!==last){last=sig;upd()}}
['render','stage','go','commit','save'].forEach(function(fn){try{var o=window[fn];if(typeof o==='function'&&!o.__sf8){window[fn]=function(){var r=o.apply(this,arguments);tick();return r};window[fn].__sf8=1}}catch(_){}});
document.addEventListener('visibilitychange',tick);
document.addEventListener('click',function(){setTimeout(tick,0)});
document.addEventListener('keyup',function(){setTimeout(tick,0)});
upd();
window.sfStates={refresh:upd};
}catch(err){console.warn('SlideBeta step8',err)}})();
;
/* JS#122 (L19493-19518) */
(function(){try{
if(window.sfStep09)return;window.sfStep09=1;window.sfVersion='step09-toolbar-density';
var t2=document.getElementById('t2');if(!t2)return;
var KEY='sf-density',compact=false;try{compact=localStorage.getItem(KEY)==='compact'}catch(e){}
function say(m){var s=document.getElementById('stat');if(s)s.textContent=m}
var d=document.createElement('button');d.type='button';d.className='btn';d.id='sfdens';d.setAttribute('data-nohist','1');
function paint(){document.body.classList.toggle('sf-compact',compact);d.textContent='Toolbar: '+(compact?'Compact':'Comfortable');d.setAttribute('aria-pressed',compact?'true':'false');d.title='Switch toolbar spacing ('+(compact?'Comfortable':'Compact')+')';dispatchEvent(new Event('resize'))}
function setD(v){compact=!!v;try{localStorage.setItem(KEY,compact?'compact':'comfortable')}catch(e){}paint()}
d.onclick=function(){setD(!compact);say('Toolbar spacing: '+(compact?'compact':'comfortable'))};
var r=document.createElement('button');r.type='button';r.className='btn';r.id='sfreset';r.setAttribute('data-nohist','1');r.textContent='Reset toolbar';r.title='Clear pinned and recent tools, spacing and context settings';
r.onclick=function(){
 if(!confirm('Reset the toolbar? This clears your pinned tools, recent tools and toolbar layout settings. Your slides are not affected.'))return;
 try{window.sfPins&&window.sfPins.clear()}catch(e){}
 try{window.sfRecent&&window.sfRecent.clear()}catch(e){}
 try{window.sfContext&&window.sfContext.showAll(false)}catch(e){}
 try{['sf-pinhint','sf-ctx-all'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
 setD(false);
 var m=document.getElementById('mtb');if(m&&m.getAttribute('aria-expanded')==='true')m.click();
 say('Toolbar reset to its defaults');
};
t2.appendChild(d);t2.appendChild(r);
window.sfToolbar={density:function(v){if(v===undefined)return compact?'compact':'comfortable';setD(v==='compact')},reset:function(){r.click()}};
paint();
}catch(err){console.warn('SlideBeta step9',err)}})();
;
/* JS#123 (L19533-19561) */
(function(){try{
if(window.sfStep10)return;window.sfStep10=1;window.sfVersion='step10-fixes-toast';
var box=document.createElement('div');box.id='sftoast';box.setAttribute('popover','manual');box.setAttribute('role','status');box.setAttribute('aria-live','polite');
document.body.appendChild(box);
function show(){try{if(box.showPopover&&!box.matches(':popover-open'))box.showPopover()}catch(e){}
 try{if(box.showPopover&&box.matches(':popover-open')){box.hidePopover();box.showPopover()}}catch(e){}}
function toast(msg,o){o=o||{};msg=String(msg==null?'':msg);if(!msg.trim())return;
 var items=box.querySelectorAll('.sfti');for(var i=0;i<items.length;i++)if(items[i].firstChild.textContent===msg){items[i].remove()}
 while(box.children.length>=3)box.firstChild.remove();
 var it=document.createElement('div');it.className='sfti'+(o.error?' err':'');
 var sp=document.createElement('span');sp.textContent=msg;
 var x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Dismiss message');
 function kill(){clearTimeout(t);it.remove();if(!box.children.length){try{box.hidePopover()}catch(e){}}}
 x.onclick=kill;it.appendChild(sp);it.appendChild(x);box.appendChild(it);show();
 var t=setTimeout(kill,o.ms||(o.error?7500:Math.min(4800,2600+msg.length*28)));
 var st=document.getElementById('stat');if(st&&!o.error)st.textContent=msg.slice(0,140)}
/* alert() freezes the whole editor (and is blocked inside embedded frames): show a toast instead */
var nativeAlert=window.alert;
window.alert=function(m){toast(m)};
window.sfToast=toast;window.sfNativeAlert=nativeAlert;
/* friendly safety net: one calm message instead of a silent failure */
var lastErr=0;
function oops(m){var n=Date.now();if(n-lastErr<12000)return;lastErr=n;
 toast('Something did not work: '+String(m).slice(0,120)+'\nYour slides are autosaved. If it keeps happening, use Save project and reload.',{error:1,ms:9000})}
window.addEventListener('error',function(e){var m=e&&e.message;if(!m||/ResizeObserver|^Script error/i.test(m))return;if(e.target&&e.target!==window)return;console.warn('SlideBeta error',e.error||m);oops(m)});
window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason,m=r&&(r.message||r);if(!m||/abort|cancel|stopped|NotAllowed|ResizeObserver/i.test(String(m)))return;console.warn('SlideBeta rejected',r);oops(m)});
}catch(err){console.warn('SlideBeta step10',err)}})();
;
/* JS#124 (L19562-19614) */
/* ===== Step 11: accessibility - every control gets a name, dialogs return focus, landmarks, skip link ===== */
(function(){try{
if(window.__sfA11y)return;window.__sfA11y=1;
var SKIP=/^(hidden|file)$/;
function human(id){return String(id||'').replace(/^[a-z]_/,'').replace(/[_\-]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').trim()}
function txt(n){return (n&&n.textContent||'').replace(/\s+/g,' ').trim()}
function nameOf(el){
 var l=el.closest&&el.closest('label');
 if(l){var c=l.cloneNode(true);c.querySelectorAll('input,select,textarea,button').forEach(function(x){x.remove()});var t=txt(c);if(t)return t.slice(0,60)}
 if(el.id){var f=document.querySelector('label[for="'+el.id.replace(/"/g,'')+'"]');if(f&&txt(f))return txt(f).slice(0,60)}
 var p=el.previousElementSibling;
 if(p&&!/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(p.tagName)){var t2=txt(p);if(t2&&t2.length<=40)return t2}
 var pn=el.previousSibling;if(pn&&pn.nodeType===3){var t3=pn.textContent.replace(/\s+/g,' ').trim();if(t3&&t3.length<=40)return t3}
 if(el.placeholder)return el.placeholder.slice(0,60);
 if(el.title)return el.title;
 return human(el.id||el.name||el.type||el.tagName.toLowerCase())}
function nameAll(root){
 var _r=root||document,_l=[].slice.call(_r.querySelectorAll('input,select,textarea,button'));if(_r.matches&&_r.matches('input,select,textarea,button'))_l.unshift(_r);
 _l.forEach(function(el){
  if(SKIP.test(el.type||'')||el.hasAttribute('aria-label')||el.hasAttribute('aria-labelledby')||el.hasAttribute('title'))return;
  if(el.tagName==='BUTTON'&&txt(el))return;
  if(el.closest('label')&&(el.type==='checkbox'||el.type==='radio')&&txt(el.closest('label')))return;
  var n=nameOf(el);if(n)el.setAttribute('aria-label',n)})}
function landmarks(){
 var set=function(s,role,label){var e=document.querySelector(s);if(!e)return;if(!e.getAttribute('role')&&!/^(MAIN|NAV|ASIDE|SECTION)$/.test(e.tagName))e.setAttribute('role',role);if(!e.getAttribute('aria-label'))e.setAttribute('aria-label',label)};
 set('#side','navigation','Slide list');set('#stagebox','main','Slide editor');set('#notes','textbox','Speaker notes');
 var f=document.getElementById('frame');if(f&&!f.getAttribute('aria-label'))f.setAttribute('aria-label','Current slide')}
function skip(){
 if(document.getElementById('sfskip'))return;var m=document.getElementById('stagebox');if(!m)return;
 if(!m.hasAttribute('tabindex'))m.setAttribute('tabindex','-1');
 var st=document.createElement('style');st.textContent='#sfskip{position:fixed;left:8px;top:-60px;z-index:100000;padding:8px 14px;border-radius:8px;background:#111;color:#fff;font:600 14px system-ui;text-decoration:none;transition:top .15s}#sfskip:focus{top:8px;outline:3px solid #7aa7ff}';
 document.head.appendChild(st);
 var a=document.createElement('a');a.id='sfskip';a.href='#stagebox';a.textContent='Skip to slide editor';
 a.addEventListener('click',function(e){e.preventDefault();m.focus({preventScroll:false})});
 document.body.insertBefore(a,document.body.firstChild)}
/* give focus back to the button that opened a dialog */
var last=null;
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('button');if(b&&!b.closest('dialog'))last=b},true);
document.addEventListener('close',function(e){var d=e.target;if(!d||d.tagName!=='DIALOG')return;setTimeout(function(){if(last&&last.isConnected&&!document.querySelector('dialog[open]'))try{last.focus({preventScroll:true})}catch(_){}},0)},true);
/* keep names fresh as dialogs and panels are built */
var q=0,pend=[];
var HEAVY='#grid,#side,#frame,#pres,#gal .box,.slide';
function later(recs){
 for(var i=0;i<recs.length;i++){var a=recs[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeType===1&&!(n.matches&&n.matches('.tc,.item,.slide'))&&!(n.closest&&n.closest(HEAVY)))pend.push(n)}}
 if(q||!pend.length)return;
 q=(window.requestIdleCallback||function(f){return setTimeout(f,120)})(function(){q=0;var l=pend.splice(0,200);pend.length=0;l.forEach(function(n){try{if(n.isConnected)nameAll(n)}catch(_){}})},{timeout:600})}
new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
function boot(){nameAll(document.querySelector('header')||document);document.querySelectorAll('dialog,#t2,#tools,#fmt,#chat,aside,footer').forEach(function(e){nameAll(e)});nameAll(document.getElementById('stagebox')||document);landmarks();skip()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setTimeout(boot,1500);
}catch(err){console.warn('SlideBeta step11 a11y',err)}})();
;
/* JS#125 (L19648-19734) */
(function(){try{
const $=s=>document.querySelector(s);
const K1=['title','agenda','content','two','section','stats','compare','timeline','image','statement','quote','team','pricing','steps','swot','checklist','faq','contact','progress','table','bars','donut','features','beforeafter','problem','testimonial','split','number','icons','funnel','goals','venn','pyramid','cycle','matrix','hero','numlist','vtime','takeaways','org','chevrons','casestudy','stats4','proscons','budget','milestones','journey','featurematrix','questions','thanks'].filter(k=>T[k]);let K=K1,pg=1;
const d=$('#t50'),g=$('#t50g'),ex=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const b=document.createElement('button');b.className='btn';b.id='t50b';b.textContent='★ Top 50';b.title='Top 50 templates';
const pl=$('#play');{const cb=$('#cbt');/* Step 4: on phones #cbt has been moved out of this row; inserting before a non-sibling threw and aborted the whole Top 50 / quick edit script */pl.parentNode.insertBefore(b,cb&&cb.parentNode===pl.parentNode?cb:pl)}
function fitT(){const t=g.querySelector('.th');if(t&&t.clientWidth)g.style.setProperty('--k',t.clientWidth/SFW)}
function nextN(a,z){const used=new Set(K1);return Object.keys(T).filter(k=>!used.has(k)&&!T[k].deck&&T[k].h).slice(a,z)}
function show(n){pg=n;K=n==1?K1:n==2?nextN(0,50):nextN(50,150);$('#t50a').classList.toggle('p',n==1);$('#t50n').classList.toggle('p',n==2);$('#t50h').classList.toggle('p',n==3);g.innerHTML=K.map((k,i)=>`<button class="tc" data-k="${k}"><div class="th"><div class="slide">${plain(T[k].h)}</div></div><small>${i+1}</small>${ex(T[k].n)}</button>`).join('');$('#t50all').textContent='Insert all '+K.length+' as a deck';if(!d.open)d.showModal();fitT();requestAnimationFrame(fitT)}
b.onclick=()=>show(pg);$('#t50a').onclick=()=>show(1);$('#t50n').onclick=()=>show(2);$('#t50h').onclick=()=>show(3);
addEventListener('resize',()=>{if(d.open)fitT()});
$('#t50x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
const mk=k=>({h:T[k].h,...(T[k].sn?{n:T[k].sn}:{}),...(deck.slides[cur]&&deck.slides[cur].th?{th:deck.slides[cur].th}:{})});
g.onclick=e=>{const c=e.target.closest('.tc');if(!c)return;deck.slides.splice(cur+1,0,mk(c.dataset.k));d.close();go(cur+1)};
$('#t50all').onclick=()=>{if(!confirm('Add all '+K.length+' templates after the current slide?'))return;deck.slides.splice(cur+1,0,...K.map(mk));d.close();go(cur+1)};
/* ---- quick edit toolbar ---- */
const bar=$('#sfx'),fr=$('#frame'),hs=$('#sfh_s'),hr=$('#sfh_r');let drag=null;
const S=()=>fr.querySelector('.sel');
function _placeNow(){const s=S();if(!s||document.querySelector('dialog[open]')||$('#pres.on')||document.querySelector('#sfv4_pres_dock.on')){bar.classList.remove('on');hs.classList.remove('on');hr.classList.remove('on');return}
 const r=s.getBoundingClientRect(),fb=fr.getBoundingClientRect(),sbEl=document.getElementById('stagebox'),sb=sbEl?sbEl.getBoundingClientRect():fb;if(r.bottom<fb.top||r.top>fb.bottom){bar.classList.remove('on');hs.classList.remove('on');hr.classList.remove('on');return}
 const cs=getComputedStyle(s),rad=parseFloat(cs.borderTopLeftRadius)||0,op=Math.round((+cs.opacity||1)*100);
 bar.style.maxWidth=Math.max(220,Math.min(540,Math.round(sb.width-16)))+'px';
 bar.classList.add('on');
 const w=bar.offsetWidth,h=bar.offsetHeight;
 hs.style.left=(r.right-8)+'px';hs.style.top=(r.bottom-8)+'px';hr.style.left=(r.left+r.width/2-8)+'px';hr.style.top=(r.top-26)+'px';hs.classList.add('on');hr.classList.add('on');
 const minX=Math.max(8,sb.left+8),maxX=Math.max(minX,Math.min(innerWidth-w-8,sb.right-w-8));
 let x=Math.min(Math.max(minX,r.left),maxX),y=r.top-h-34;if(y<(sb.top+6)){y=r.bottom+14;if(y+h>sb.bottom-6)y=Math.max(sb.top+6,Math.min(sb.bottom-h-6,r.top+8))}
 bar.style.left=Math.round(x)+'px';bar.style.top=Math.round(y)+'px';
 $('#sfx_r').value=rad;$('#sfx_o').value=op}
let _plRaf=0;
function place(){if(_plRaf)return;_plRaf=requestAnimationFrame(()=>{_plRaf=0;_placeNow()})}
window.sfPlaceToolbar=_placeNow;
fr.addEventListener('click',place);
['scroll','resize'].forEach(n=>addEventListener(n,place,true));
document.addEventListener('keyup',e=>{if(fr.contains(e.target))place()});
bar.addEventListener('mousedown',e=>{if(!e.target.closest('input'))e.preventDefault()});
const hex=c=>{const m=c.match(/\d+/g);return m?'#'+m.slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join(''):'#000000'};
const txt=()=>{const x=getSelection();return x&&!x.isCollapsed&&fr.contains(x.anchorNode)};
const done=()=>{commit();place()};
bar.addEventListener('click',e=>{const a=e.target.closest('button'),s=S();if(!a||!s)return;const k=a.dataset.a;
 if(k==='b'||k==='i'||k==='u'){if(txt())document.execCommand({b:'bold',i:'italic',u:'underline'}[k]);else{const p={b:['fontWeight','700','400'],i:['fontStyle','italic','normal'],u:['textDecoration','underline','none']}[k],c=getComputedStyle(s)[p[0]];s.style[p[0]]=(String(c).includes(p[1])||(k==='b'&&+c>=600))?p[2]:p[1]}}
 else if(k==='l'||k==='c'||k==='r')s.style.textAlign={l:'left',c:'center',r:'right'}[k];
 else if(k==='s+'||k==='s-')s.style.fontSize=Math.max(10,parseFloat(getComputedStyle(s).fontSize)+(k==='s+'?3:-3))+'px';
 else if(k==='w+'||k==='w-'||k==='h+'||k==='h-'){
  const r=s.getBoundingClientRect(),z=(fr.clientWidth/SFW)||1,v=k[1]=='+'?24:-24;
  if(s.classList.contains('bar')){
   if(k[0]==='w'){s.style.width=Math.max(20,Math.round(r.width/z+v))+'px'}
   else{const curH=parseFloat(s.style.height)||(r.height/z)||8;s.style.height=Math.max(1,Math.min(60,Math.round(curH+(k==='h+'?2:-2))))+'px'}
  }else if(s.classList.contains('orb')){
   const curW=parseFloat(s.style.width)||(r.width/z)||200;
   const nw=Math.max(30,Math.round(curW+v))+'px';
   s.style.width=nw;s.style.height=nw;
  }else if(k[0]=='w'){s.style.width=Math.max(40,r.width/z+v)+'px'}
  else{s.style.height=Math.max(24,r.height/z+v)+'px';s.style.minHeight='0'}
 }
 else if(k==='lh+'||k==='lh-'){const fs=parseFloat(getComputedStyle(s).fontSize),lh=parseFloat(getComputedStyle(s).lineHeight)/fs||1.3;s.style.lineHeight=Math.min(3,Math.max(.8,lh+(k==='lh+'?.1:-.1))).toFixed(2)}
 else if(k==='ls'){const v=parseFloat(getComputedStyle(s).letterSpacing)||0;s.style.letterSpacing=(v+(e.shiftKey?-1:1))+'px'}
 else if(k==='bl'){const l=s.matches('ul,ol')?s:s.closest('ul,ol');if(!l)return;const c=getComputedStyle(l).listStyleType;l.style.listStyleType=c==='disc'?'decimal':c==='decimal'?'none':'disc'}
 else if(k==='img'){pick(s);return}
 else if(k==='sh')s.style.boxShadow=s.style.boxShadow&&s.style.boxShadow!=='none'?'none':'0 8px 24px rgba(0,0,0,.25)';
 else if(k==='rs'){['translate','width','height','minHeight','opacity','transform','rotate','letterSpacing','lineHeight'].forEach(p=>s.style[p]='');delete s.dataset.x;delete s.dataset.y;delete s.dataset.z}
 else if(k==='pv'&&s.previousElementSibling)s.parentNode.insertBefore(s,s.previousElementSibling);
 else if(k==='nx'&&s.nextElementSibling)s.parentNode.insertBefore(s.nextElementSibling,s);
 else if(k==='add'){const c=s.cloneNode(true);c.classList.remove('sel');s.after(c);sel=c;s.classList.remove('sel');c.classList.add('sel')}
 else if(k==='del'){s.remove();sel=null;$('#tg').textContent='Slide background';bar.classList.remove('on');commit();return}
 else return;done()});
$('#sfx_t').oninput=e=>{const s=S();if(!s)return;if(txt())document.execCommand('foreColor',false,e.target.value);else s.style.color=e.target.value;commit()};
$('#sfx_f').oninput=e=>{const s=S();if(!s)return;s.style.filter='none';s.style.background=e.target.value;commit()};
const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.hidden=true;fi.id='sf_fi_img_picker2';fi.name='sf_fi_img_picker2';document.body.appendChild(fi);let tgt=null;
function pick(el){tgt=el;fi.click()}
fi.onchange=()=>{const f=fi.files[0],el=tgt;fi.value='';if(!f||!el)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.82);if(el.tagName==='IMG')el.src=u;else{el.style.filter='none';el.style.backgroundImage='url('+u+')';el.style.backgroundSize='cover';el.style.backgroundPosition='center'}commit();place()};im.src=r.result};r.readAsDataURL(f)};
fr.addEventListener('dblclick',e=>{const t=e.target;if(!t||t.closest('.ftr'))return;const el=t.tagName==='IMG'?t:t.closest('.ed,.tile,.circ,.card,.fx');if(!el||!fr.contains(el)||(el.tagName!=='IMG'&&[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())))return;pick(el)});
$('#sfx_ff').onchange=e=>{const s=S();if(!s||!e.target.value)return;if(txt())document.execCommand('fontName',false,e.target.value);else s.style.fontFamily='"'+e.target.value+'",sans-serif';e.target.value='';commit();place()};
$('#sfx_h').oninput=e=>{const s=S();if(!s)return;if(txt())document.execCommand('hiliteColor',false,e.target.value);else s.style.background=e.target.value;commit()};
let rz=null;
hs.addEventListener('pointerdown',e=>{const s=S();if(!s)return;e.preventDefault();hs.setPointerCapture(e.pointerId);const r=s.getBoundingClientRect(),k=(fr.clientWidth/SFW)||1;rz={x:e.clientX,y:e.clientY,w:r.width/k,h:r.height/k,k}});
hs.addEventListener('pointermove',e=>{const s=S();if(!rz||!s)return;
 if(s.classList.contains('orb')){const d=Math.max(30,Math.round(Math.max(rz.w+(e.clientX-rz.x)/rz.k,rz.h+(e.clientY-rz.y)/rz.k)));s.style.width=d+'px';s.style.height=d+'px'}
 else if(s.classList.contains('bar')){s.style.width=Math.max(20,Math.round(rz.w+(e.clientX-rz.x)/rz.k))+'px';s.style.height=Math.max(2,Math.min(50,Math.round(rz.h+(e.clientY-rz.y)/rz.k)))+'px'}
 else{s.style.width=Math.max(40,rz.w+(e.clientX-rz.x)/rz.k)+'px';s.style.height=Math.max(24,rz.h+(e.clientY-rz.y)/rz.k)+'px'}
 s.style.minHeight='0';place()});
hs.addEventListener('pointerup',()=>{if(rz){rz=null;commit()}});
let ro=null;
hr.addEventListener('pointerdown',e=>{const s=S();if(!s)return;e.preventDefault();hr.setPointerCapture(e.pointerId);const r=s.getBoundingClientRect();ro={cx:r.left+r.width/2,cy:r.top+r.height/2}});
hr.addEventListener('pointermove',e=>{const s=S();if(!ro||!s)return;let a=Math.atan2(e.clientY-ro.cy,e.clientX-ro.cx)*180/Math.PI+90;if(e.shiftKey)a=Math.round(a/15)*15;s.style.rotate=a.toFixed(1)+'deg'});
hr.addEventListener('pointerup',()=>{if(ro){ro=null;commit();place()}});
$('#sfx_b').oninput=e=>{const s=S();if(s){s.style.border='3px solid '+e.target.value;commit()}};
$('#sfx_r').oninput=e=>{const s=S();if(s){s.style.borderRadius=e.target.value+'px';commit()}};
$('#sfx_o').oninput=e=>{const s=S();if(s){s.style.opacity=e.target.value/100;commit()}};
bar.addEventListener('pointerdown',e=>{const m=e.target.closest('.mv'),s=S();if(!m||!s)return;e.preventDefault();m.setPointerCapture(e.pointerId);const t=(s.style.translate||'0px 0px').split(' ');drag={x:e.clientX,y:e.clientY,tx:parseFloat(t[0])||0,ty:parseFloat(t[1])||0,k:(fr.clientWidth/SFW)||1}});
bar.addEventListener('pointermove',e=>{const s=S();if(!drag||!s)return;s.style.translate=(drag.tx+(e.clientX-drag.x)/drag.k).toFixed(1)+'px '+(drag.ty+(e.clientY-drag.y)/drag.k).toFixed(1)+'px';place()});
bar.addEventListener('pointerup',()=>{if(drag){drag=null;commit()}});
}catch(err){console.warn('SlideBeta Top 50 / quick edit',err)}})();
