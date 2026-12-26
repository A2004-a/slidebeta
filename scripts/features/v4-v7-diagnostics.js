;
/* JS#245 id=sf_v3_s05_js (L28807-28821) */
(function(){try{
 var bar=document.getElementById('cmode');if(!bar)return;
 bar.querySelectorAll('button').forEach(function(b){
  if(b.querySelector('.lb'))return;
  var t=b.textContent.trim(),i=t.indexOf(' ');if(i<1)return;
  var ic=t.slice(0,i),lb=t.slice(i+1);
  b.textContent='';
  var a=document.createElement('span');a.className='ic';a.textContent=ic;
  var l=document.createElement('span');l.className='lb';l.textContent='\u00a0'+lb;
  b.appendChild(a);b.appendChild(l);
  b.setAttribute('aria-label',lb);if(!b.title)b.title=lb;
 });
}catch(e){try{console.error('step5',e)}catch(_){}}})();
;
/* JS#246 id=sf_v3_s08 (L28822-28834) */
/* Step 8: typed text was never committed to the deck (the input handler that arms window.__sfCi is missing, so _fc() had nothing to flush). Result: text typed on a slide was lost when you changed slide, reloaded, or closed the tab. Restored: commit 400ms after typing stops, flush on focus loss / tab hide / unload. */
(function(){try{
 var fr=document.getElementById('frame');if(!fr||typeof commit!=='function')return;
 function arm(){clearTimeout(window.__sfCi);window.__sfCi=setTimeout(function(){if(window.__sfCi){window.__sfCi=0;try{commit()}catch(e){}}},400)}
 fr.addEventListener('input',arm,true);
 fr.addEventListener('focusout',function(e){if(!fr.contains(e.relatedTarget)){try{_fc()}catch(x){}}},true);
 function flushAll(){try{_fc();if(typeof flushSave==='function')flushSave()}catch(e){}}
 document.addEventListener('visibilitychange',function(){if(document.hidden)flushAll()});
 addEventListener('pagehide',flushAll);addEventListener('beforeunload',flushAll);
 window.sfFlushTyping=flushAll;
}catch(e){try{console.error('step8',e)}catch(_){}}})();
;
/* JS#247 id=sf_v4_s01 (L28842-28852) */
/* Step 1 (v4): the browser tab title now follows the deck name ("My talk – SlideBeta"), and the full name shows as a tooltip when it is long */
(function(){try{
 var n=document.getElementById('name');if(!n)return;
 var base='SlideBeta';
 function sync(){var v=(n.value||'').trim();var t=v?v+' \u2013 '+base:base+' \u2013 Presentation Studio';
  if(document.title!==t)document.title=t;if(n.title!==v)n.title=v}
 ['input','change','blur'].forEach(function(e){n.addEventListener(e,sync)});
 setInterval(sync,1000);sync();
}catch(e){try{console.error('v4s01',e)}catch(_){}}})();
;
/* JS#248 id=sf_v4_s02 (L28863-28887) */
/* Step 2 (v4): the app called the browser's alert() about 50 times. Those popups block the whole page, look like a different site, and are suppressed in many phone/in-app browsers (so the message was lost). alert() now shows a non-blocking message at the top; errors stay until closed. Nothing else changes: alert() never returned a value, so every caller still works. */
(function(){try{
 var box=null,queue=[];
 function host(){if(box&&box.isConnected)return box;box=document.createElement('div');box.id='sf_msgs';box.setAttribute('role','region');box.setAttribute('aria-label','Messages');document.body.appendChild(box);return box}
 function presenting(){var p=document.getElementById('pres');return !!(p&&p.classList.contains('on'))}
 function show(text){
  var h=host(),err=/fail|could not|couldn.t|error|not a valid|cannot|can.t|unable|denied|invalid/i.test(text);
  while(h.children.length>=3)h.removeChild(h.firstChild);
  var m=document.createElement('div');m.className='m'+(err?' err':'');m.setAttribute('role',err?'alert':'status');
  var s=document.createElement('span');s.textContent=text;
  var x=document.createElement('button');x.type='button';x.textContent='\u00d7';x.setAttribute('aria-label','Dismiss message');
  function close(){clearTimeout(t);if(m.parentNode)m.parentNode.removeChild(m)}
  x.addEventListener('click',close);m.appendChild(s);m.appendChild(x);h.appendChild(m);
  var t=setTimeout(close,err?12000:Math.min(9000,3200+text.length*45));
 }
 var qTimer=0;
 function sfAlert(msg){
  var text=String(msg===undefined?'':msg);if(!text)return;
  if(presenting()){queue.push(text);if(!qTimer){qTimer=setInterval(function(){if(queue.length&&!presenting()){show(queue.splice(0).join('\n'));clearInterval(qTimer);qTimer=0}else if(!queue.length){clearInterval(qTimer);qTimer=0}},500)}return}
  show(text);
 }
 window.alert=sfAlert;
}catch(e){try{console.error('v4s02',e)}catch(_){}}})();
;
/* JS#249 id=sf_v4_s03 (L28894-28918) */
/* Step 3 (v4): the app already tracked saving, but its "Saved hh:mm" text was hidden (display:none on desktop, inside a closed menu on phones), so nobody could tell whether work was safe. It now shows in the status bar under the slide: green = saved with the time, red = NOT saved (storage full). */
(function(){try{
 var el=null;
 function ensure(){
  var info=document.querySelector('.sf13info');if(!info)return null;
  if(el&&el.isConnected&&el.previousElementSibling===info)return el;
  if(!el){el=document.createElement('span');el.id='sf_v4_saved';el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.innerHTML='<i aria-hidden="true"></i><b></b>';}
  info.insertAdjacentElement('afterend',el);return el;
 }
 var last='';
 function tick(){
  var e=ensure();if(!e)return;
  var chip=document.getElementById('chip'),t=chip?(chip.textContent||'').trim():'',bad=false,txt;
  try{if(typeof saveOK!=='undefined'&&saveOK===false)bad=true}catch(_){}
  if(/^\u26a0|not saved/i.test(t))bad=true;
  if(bad)txt='Not saved \u2013 storage full. Use File \u25be to download a copy';
  else if(/browser database/i.test(t))txt='Saved \u00b7 large deck (browser database)';
  else{var m=/^Saved[^\u00b7]*/.exec(t);txt=m?m[0].trim().replace(/^Saved\s*/,'Saved \u00b7 '):'Autosave on'}
  var key=(bad?'1':'0')+txt;if(key===last)return;last=key;
  e.className=bad?'bad':(/^Autosave/.test(txt)?'idle':'');e.lastChild.textContent=txt;
 }
 if(last!==(false?'':'x')){};
 tick();setTimeout(tick,300);
 var _chipEl=document.getElementById('chip');
 if(_chipEl&&window.MutationObserver)new MutationObserver(tick).observe(_chipEl,{childList:true,characterData:true,subtree:true});
 if(typeof window.save==='function'){var _sv3=window.save;window.save=function(){var r=_sv3.apply(this,arguments);tick();return r}}
}catch(e){try{console.error('v4s03',e)}catch(_){}}})();
;
/* JS#250 id=sf_v4_s05 (L28929-28942) */
/* Step 5 (v4): BUG FIX. Ctrl/Cmd+K opened the command palette AND the "Ask AI" panel at once (two separate handlers), stacked on top of each other. The palette is what the key is labelled for ("Type a command... (Ctrl+K)"), and Ask AI has its own "AI" button, so if that keypress opened Ask AI it is closed again and focus goes to the palette. */
(function(){try{
 var was=false;
 function isK(e){return (e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&String(e.key).toLowerCase()==='k'}
 addEventListener('keydown',function(e){if(!isK(e))return;var d=document.getElementById('sf-b5-ask');was=!!(d&&d.open)},true);
 addEventListener('keydown',function(e){
  if(!isK(e))return;var d=document.getElementById('sf-b5-ask'),cp=document.getElementById('cp');
  if(!d||was||!d.open||!cp||!(cp.open||cp.offsetParent))return;
  try{d.close()}catch(x){}
  var i=document.getElementById('cpi');if(i)i.focus();
 },false);
}catch(e){try{console.error('v4s05',e)}catch(_){}}})();
;
/* JS#251 id=sf_v7s01_js (L28955-28978) */
(function(){try{

/* Step 7.01 · integrity: single main landmark, one h1, clear banner name */
function fix(){
 var main=document.querySelector('main');
 var sb=document.getElementById('stagebox');
 if(sb&&sb.getAttribute('role')==='main'){sb.setAttribute('role','region');sb.setAttribute('aria-label','Slide canvas')}
 if(main&&!main.getAttribute('aria-label'))main.setAttribute('aria-label','Slide editor');
 document.querySelectorAll('[role=main]').forEach(function(e,i){if(i>0&&e.tagName!=='MAIN'){e.setAttribute('role','region')}});
 var hd=document.querySelector('header[role=banner]');
 if(hd&&hd.getAttribute('aria-label')==='Toolbar')hd.setAttribute('aria-label','SlideBeta header');
 if(!document.getElementById('sf_h1')){
  var h=document.createElement('h1');h.id='sf_h1';h.className='sf-vh';
  var upd=function(){var n=document.getElementById('name');var v=n&&(n.value||n.textContent)||'Untitled presentation';h.textContent='SlideBeta – '+v.trim()};
  upd();document.body.insertBefore(h,document.body.firstChild);
  var n=document.getElementById('name');if(n){n.addEventListener('input',upd);n.addEventListener('change',upd)}
 }
}
fix();setTimeout(fix,1500);
window.sfV7=window.sfV7||{};window.sfV7.s01=true;

}catch(e){try{console.error("v7s01",e)}catch(_){}}})();
;
/* JS#252 id=sf_v7s02_js (L28993-28997) */
(function(){try{
window.sfV7=window.sfV7||{};window.sfV7.s02=true;
}catch(e){try{console.error("v7s02",e)}catch(_){}}})();
;
/* JS#253 id=sf_v7s03_js (L29010-29025) */
(function(){try{

/* Step 7.03 · full names on hover for the clipped controls + live tooltip for the deck name */
var n=document.getElementById('name'),t=document.getElementById('tr'),th=document.getElementById('theme');
function tip(){
 if(n){n.title=(n.value||n.textContent||'Untitled presentation')+' — click to rename'}
 if(t&&t.selectedIndex>=0){t.title='Slide transition: '+t.options[t.selectedIndex].text}
 if(th&&th.selectedIndex>=0){th.title='Theme: '+th.options[th.selectedIndex].text}
}
tip();
['input','change'].forEach(function(ev){[n,t,th].forEach(function(e){e&&e.addEventListener(ev,tip)})});
window.sfV7=window.sfV7||{};window.sfV7.s03=true;

}catch(e){try{console.error("v7s03",e)}catch(_){}}})();
;
/* JS#254 id=sf_v7s04_js (L29037-29052) */
(function(){try{

var t=document.getElementById('tools'),w=document.getElementById('work');
if(t&&w){
 var names={cmb:'Find a command (Ctrl+K)',un:'Undo (Ctrl+Z)',re:'Redo (Ctrl+Y)'};
 Object.keys(names).forEach(function(id){var b=document.getElementById(id);if(b){if(!b.getAttribute('aria-label')||/^\s*$/.test(b.getAttribute('aria-label')))b.setAttribute('aria-label',names[id]);if(!b.title)b.title=names[id]}});
 var last=null;
 var apply=function(){var c=w.getBoundingClientRect().width<1000;if(c!==last){last=c;t.classList.toggle('sf-compact',c)}};
 apply();
 if(window.ResizeObserver)new ResizeObserver(apply).observe(w);else addEventListener('resize',apply);
}
window.sfV7=window.sfV7||{};window.sfV7.s04=true;

}catch(e){try{console.error("v7s04",e)}catch(_){}}})();
;
/* JS#255 id=sf_v7s05_js (L29066-29092) */
(function(){try{

var s=document.getElementById('chs'),ci=document.getElementById('chi');
if(s){
 var upd=function(){var m=s.scrollWidth-s.clientWidth;s.classList.toggle('sf-noscroll',m<=2);s.classList.toggle('sf-scrolled',s.scrollLeft>4);s.classList.toggle('sf-atend',s.scrollLeft>=m-4)};
 s.addEventListener('scroll',upd,{passive:true});
 s.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&s.scrollWidth>s.clientWidth){s.scrollLeft+=e.deltaY;e.preventDefault();upd()}},{passive:false});
 /* drag to scroll with mouse */
 var down=false,x0=0,l0=0,moved=false;
 s.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=false;x0=e.clientX;l0=s.scrollLeft});
 addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-x0;if(Math.abs(d)>5)moved=true;if(moved)s.scrollLeft=l0-d});
 addEventListener('pointerup',function(){down=false});
 s.addEventListener('click',function(e){if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
 if(window.ResizeObserver)new ResizeObserver(upd).observe(s);
 setTimeout(upd,300);setTimeout(upd,2000);
}
if(ci){
 var SHORT='Ask or type a command…  e.g. s1 big circle red';
 var set=function(){if(ci.placeholder!==SHORT&&!ci.value)ci.placeholder=SHORT};
 set();ci.addEventListener('blur',function(){setTimeout(set,50)});setTimeout(set,1500);
 ci.title='Type 1 to 3 tasks. Enter sends, Shift+Enter adds a new line. Try /commands';
}
window.sfV7=window.sfV7||{};window.sfV7.s05=true;

}catch(e){try{console.error("v7s05",e)}catch(_){}}})();
;
/* JS#256 id=sf_v7s06_js (L29105-29137) */
(function(){try{

var st=window.sfV7=window.sfV7||{};
var M={longTasks:0,longMs:0,worst:0,frames:0,fps:0,t0:performance.now(),loadMs:0};
try{var nav=performance.getEntriesByType('navigation')[0];M.loadMs=Math.round((nav&&nav.domContentLoadedEventEnd>0)?nav.domContentLoadedEventEnd:performance.now())}catch(e){}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){M.longTasks++;M.longMs+=e.duration;if(e.duration>M.worst)M.worst=e.duration})}).observe({entryTypes:['longtask']})}catch(e){}
var lastF=0,cnt=0,fpsRaf=0;
function loop(t){if(!el.classList.contains('on')){fpsRaf=0;return}if(!lastF)lastF=t;cnt++;if(t-lastF>=1000){M.fps=Math.round(cnt*1000/(t-lastF));cnt=0;lastF=t}fpsRaf=requestAnimationFrame(loop)}
function snap(){
 var heap=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null;
 var slides=0;try{slides=(window.deck&&deck.slides&&deck.slides.length)||0}catch(e){}
 return{loadMs:M.loadMs,fps:M.fps,longTasks:M.longTasks,longMs:Math.round(M.longMs),worstMs:Math.round(M.worst),nodes:document.getElementsByTagName('*').length,heapMB:heap,slides:slides,observers:(window.sfPerf&&sfPerf.observers)||0,batches:(window.sfPerf&&sfPerf.batches)||0};
}
st.perf=snap;
var el=document.createElement('div');el.id='sf_perf';el.setAttribute('role','status');el.setAttribute('aria-label','Performance monitor');
el.innerHTML='<div class="h"><b>Performance</b><button type="button" aria-label="Close performance monitor">✕</button></div><div id="sf_perf_b"></div>';
document.body.appendChild(el);
var timer=0;
function cls(v,a,b){return v<=a?'ok':(v<=b?'warn':'bad')}
function paint(){var s=snap(),h='';
 function row(k,v,c){h+='<div class="r"><span>'+k+'</span><span class="'+(c||'')+'">'+v+'</span></div>'}
 row('Load',s.loadMs+' ms',cls(s.loadMs,1500,3000));row('FPS',s.fps,s.fps>=50?'ok':(s.fps>=30?'warn':'bad'));
 row('Long tasks',s.longTasks+' ('+s.longMs+' ms)',cls(s.longMs,300,1200));row('Worst task',s.worstMs+' ms',cls(s.worstMs,100,300));
 row('DOM nodes',s.nodes.toLocaleString(),cls(s.nodes,8000,15000));row('JS heap',s.heapMB==null?'n/a':s.heapMB+' MB',s.heapMB==null?'':cls(s.heapMB,120,250));
 row('Slides',s.slides);document.getElementById('sf_perf_b').innerHTML=h}
function toggle(on){el.classList.toggle('on',on);clearInterval(timer);if(on){cnt=0;lastF=0;M.fps=60;if(!fpsRaf)fpsRaf=requestAnimationFrame(loop);paint();timer=setInterval(paint,1000)}else if(fpsRaf){cancelAnimationFrame(fpsRaf);fpsRaf=0}}
el.querySelector('button').addEventListener('click',function(){toggle(false)});
addEventListener('keydown',function(e){if(e.ctrlKey&&e.shiftKey&&(e.key==='P'||e.key==='p')){e.preventDefault();toggle(!el.classList.contains('on'))}},true);
st.togglePerf=toggle;st.s06=true;

}catch(e){try{console.error("v7s06",e)}catch(_){}}})();
;
/* JS#257 id=sf_v7s07_js (L29138-29149) */
(function(){try{

var b=document.getElementById('sf_boot');
function done(){if(!b||!b.parentNode)return;b.classList.add('out');setTimeout(function(){b&&b.parentNode&&b.parentNode.removeChild(b)},300);document.documentElement.removeAttribute('aria-busy')}
function ready(){requestAnimationFrame(function(){requestAnimationFrame(done)})}
if(document.readyState==='complete')ready();else addEventListener('load',ready);
setTimeout(done,6000); /* failsafe: never block the editor */
window.sfV7=window.sfV7||{};window.sfV7.s07=true;

}catch(e){try{console.error("v7s07",e)}catch(_){}}})();
;
/* JS#258 id=sf_v7s08_js (L29160-29184) */
(function(){try{

var n=document.getElementById('notes');
if(n&&n.parentNode&&!document.getElementById('sf_nbar')){
 var bar=document.createElement('div');bar.id='sf_nbar';
 bar.innerHTML='<button type="button" id="sf_ntog" aria-expanded="true" aria-controls="notes">Hide notes</button><span class="c" id="sf_ncount" aria-live="off">Notes: 0 words</span>';
 n.parentNode.insertBefore(bar,n);
 var KEY='sf_v7_notes',st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
 var save=function(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
 var cnt=function(){var t=(n.value||'').trim(),w=t?t.split(/\s+/).length:0,m=Math.max(1,Math.round(w/130*10)/10);
  document.getElementById('sf_ncount').textContent='Notes: '+w+' word'+(w===1?'':'s')+(w?' · ~'+m+' min to say':'')};
 var tog=document.getElementById('sf_ntog');
 var setC=function(c){n.classList.toggle('sf-collapsed',c);tog.textContent=c?'Show notes':'Hide notes';tog.setAttribute('aria-expanded',String(!c));st.c=c;save()};
 tog.addEventListener('click',function(){setC(!n.classList.contains('sf-collapsed'))});
 ['input','change'].forEach(function(ev){n.addEventListener(ev,cnt)});
 if(typeof window.stage==='function'){var _st8=window.stage;window.stage=function(){var r=_st8.apply(this,arguments);cnt();return r}}
 if(st.h)n.style.height=st.h+'px';
 if(window.ResizeObserver)new ResizeObserver(function(){var h=Math.round(n.getBoundingClientRect().height);if(h>30&&h!==st.h){st.h=h;save()}}).observe(n);
 var setC2=function(c){setC(c);if(typeof window.fit==='function')requestAnimationFrame(function(){window.fit(true)})};
 tog.onclick=function(){setC2(!n.classList.contains('sf-collapsed'))};
 if(st.c===undefined&&!n.value.trim())setC(true);else if(st.c)setC(true);cnt();
}
window.sfV7=window.sfV7||{};window.sfV7.s08=true;

}catch(e){try{console.error("v7s08",e)}catch(_){}}})();
;
/* JS#259 id=sf_v7s09_js (L29201-29212) */
(function(){try{

function tag(){var c=document.getElementById('chat');if(!c)return false;var e=[].slice.call(c.querySelectorAll('span,div,b,small')).filter(function(x){return x.children.length===0&&/^\d+\s*\/\s*\d+$/.test(x.textContent.trim())})[0];if(e){e.classList.add('sf-cnt');return true}return false}
if(!tag()){var _cEl=document.getElementById('chat');if(_cEl&&window.MutationObserver){var _tmo=new MutationObserver(function(){if(tag())_tmo.disconnect()});_tmo.observe(_cEl,{childList:true,subtree:true})}}
/* refit the header after switching Light/Dark UI (label widths change) */
var m=document.getElementById('mode');
if(m)m.addEventListener('click',function(){setTimeout(function(){dispatchEvent(new Event('resize'))},120);setTimeout(function(){dispatchEvent(new Event('resize'))},600)});
window.sfV7=window.sfV7||{};window.sfV7.s09=true;

}catch(e){try{console.error("v7s09",e)}catch(_){}}})();
;
/* JS#260 id=sf_v7s10_js (L29221-29252) */
(function(){try{

/* Step 7.10 · error capture + copyable diagnostics (Ctrl+Shift+D, or the button in the performance monitor) */
var st=window.sfV7=window.sfV7||{},log=[];
function add(kind,msg,where){log.push({t:new Date().toISOString().slice(11,19),kind:kind,msg:String(msg).slice(0,300),where:where?String(where).slice(-80):''});if(log.length>30)log.shift()}
addEventListener('error',function(e){if(e&&e.message)add('error',e.message,(e.filename||'')+':'+(e.lineno||''))},true);
addEventListener('unhandledrejection',function(e){var r=e&&e.reason;add('promise',(r&&(r.message||r))||'rejected')});
var ce=console.error;console.error=function(){try{add('console',[].slice.call(arguments).map(function(a){return a&&a.message||a}).join(' '))}catch(_){}return ce.apply(console,arguments)};
function report(){
 var p=st.perf?st.perf():{},d={};
 try{d={name:deck.name,slides:deck.slides.length,theme:deck.theme}}catch(e){}
 var L=['SlideBeta diagnostics','Time: '+new Date().toString(),'URL: '+location.protocol+'//'+(location.pathname.split('/').pop()||''),'Browser: '+navigator.userAgent,'Viewport: '+innerWidth+'x'+innerHeight+' @'+devicePixelRatio+'x','Online: '+navigator.onLine,'Deck: '+JSON.stringify(d),'Perf: '+JSON.stringify(p),'Steps active: '+Object.keys(st).filter(function(k){return /^s\d\d$/.test(k)}).join(','),'','Recent problems ('+log.length+'):'];
 log.forEach(function(x){L.push('['+x.t+'] '+x.kind+': '+x.msg+(x.where?' @ '+x.where:''))});
 if(!log.length)L.push('none');
 return L.join('\n');
}
var toast=document.createElement('div');toast.id='sf_diag_toast';toast.setAttribute('role','status');document.body.appendChild(toast);
function say(t){toast.textContent=t;toast.classList.add('on');setTimeout(function(){toast.classList.remove('on')},2200)}
function copy(){
 var txt=report();
 function fb(){var ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();say(ok?'Diagnostics copied':'Copy blocked – see console');if(!ok)console.log(txt)}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){say('Diagnostics copied')},fb);else fb();
}
st.diagnostics=report;st.copyDiagnostics=copy;st.errorLog=function(){return log.slice()};
addEventListener('keydown',function(e){if(e.ctrlKey&&e.shiftKey&&(e.key==='D'||e.key==='d')){e.preventDefault();copy()}},true);
var pf=document.getElementById('sf_perf');
if(pf&&!pf.querySelector('.sf-dg')){var b=document.createElement('button');b.type='button';b.className='sf-dg';b.textContent='Copy diagnostics (Ctrl+Shift+D)';b.addEventListener('click',copy);pf.appendChild(b)}
st.s10=true;

}catch(e){try{console.error("v7s10",e)}catch(_){}}})();
;
/* JS#261 id=sf_v7s11_js (L29262-29275) */
(function(){try{

var m=document.querySelector('main'),c=document.getElementById('chat');
if(m&&c){
 var apply=function(){var none=getComputedStyle(c).display==='none';if(m.classList.contains('sf-nochat')!==none)m.classList.toggle('sf-nochat',none)};
 apply();
 if(window.MutationObserver)new MutationObserver(apply).observe(c,{attributes:true,attributeFilter:['class','style','hidden']});
 addEventListener('resize',apply);
}
window.sfV7=window.sfV7||{};window.sfV7.s11=true;

}catch(e){try{console.error("v7s11",e)}catch(_){}}})();
