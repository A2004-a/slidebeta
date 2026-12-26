;
/* JS#097 (L16634-16658) */
(function(){try{
const hd=document.querySelector('header');if(!hd)return;
const ids=['sfimp','sfout','sfchk','sfpv','sfcam','sfcoach','sftp','sffix','sfsent','sfbk','sfplus'];
const wrap=document.createElement('div');wrap.className='mn';wrap.id='sftools';
const t=document.createElement('button');t.className='btn';t.type='button';t.textContent='Tools ▾';
t.setAttribute('aria-haspopup','menu');t.setAttribute('aria-expanded','false');
const pop=document.createElement('div');pop.className='mp';pop.setAttribute('role','menu');
wrap.append(t,pop);
const play=document.getElementById('play');hd.insertBefore(wrap,document.getElementById('sfagbtn')||play);
function sweep(){ids.forEach(id=>{const b=document.getElementById(id);if(b&&b.parentNode!==pop){b.setAttribute('role','menuitem');pop.appendChild(b)}})}
sweep();
new MutationObserver(sweep).observe(hd,{childList:true});
function close(){pop.classList.remove('on');t.setAttribute('aria-expanded','false')}
function open(){document.querySelectorAll('.mp.on').forEach(x=>x.classList.remove('on'));
 const r=t.getBoundingClientRect();pop.classList.add('on');const w=pop.offsetWidth;
 pop.style.top=(r.bottom+4)+'px';pop.style.left=Math.max(6,Math.min(r.left,innerWidth-w-6))+'px';
 t.setAttribute('aria-expanded','true');const f=pop.querySelector('button');f&&f.focus()}
t.addEventListener('click',e=>{e.stopPropagation();pop.classList.contains('on')?close():open()});
pop.addEventListener('click',()=>setTimeout(close,0));
document.addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()},true);
addEventListener('resize',close);
}catch(err){console.error('Step1 tools menu failed',err)}})();
;
/* JS#098 (L16685-16707) */
(()=>{try{
const bar=document.getElementById('tools'),work=document.getElementById('work');
if(!bar||!work)return;
const mk=(c,t,l)=>{const b=document.createElement('button');b.type='button';b.className='sfarr '+c;b.textContent=t;b.setAttribute('aria-label',l);work.appendChild(b);return b};
const L=mk('l','‹','Scroll toolbar left'),R=mk('r','›','Scroll toolbar right');
const upd=()=>{const max=bar.scrollWidth-bar.clientWidth,x=bar.scrollLeft,l=x>4,r=x<max-4;
 bar.classList.toggle('sf-l',l);bar.classList.toggle('sf-r',r);
 L.classList.toggle('on',l);R.classList.toggle('on',r);
 const top=bar.offsetTop+Math.max(0,(bar.offsetHeight-30)/2);L.style.top=R.style.top=top+'px'};
const go=d=>bar.scrollBy({left:d*Math.max(200,bar.clientWidth*.6),behavior:'smooth'});
L.onclick=()=>go(-1);R.onclick=()=>go(1);
bar.addEventListener('scroll',upd,{passive:true});
/* mouse wheel scrolls the toolbar sideways */
bar.addEventListener('wheel',e=>{if(bar.scrollWidth<=bar.clientWidth||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;bar.scrollLeft+=e.deltaY;e.preventDefault()},{passive:false});
/* keep the focused button in view when tabbing through the toolbar */
bar.addEventListener('focusin',e=>{try{e.target.scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}});
addEventListener('resize',upd);
new ResizeObserver(upd).observe(bar);
new MutationObserver(upd).observe(bar,{childList:true,subtree:true});
upd();setTimeout(upd,600);setTimeout(upd,2000);
}catch(err){console.error('SlideBeta v2 step1 failed',err)}})();
;
/* JS#099 (L16745-16804) */
(()=>{try{
const hd=document.querySelector('header'),play=document.getElementById('play');
if(!hd||!play)return;
const mq=matchMedia('(max-width:600px)');
const btn=document.createElement('button');btn.type='button';btn.className='btn';btn.id='sfmenu';
btn.innerHTML='<span aria-hidden="true">☰</span> Menu';btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','sfmsheet');
const back=document.createElement('div');back.id='sfmback';
const sheet=document.createElement('div');sheet.id='sfmsheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Menu');
hd.insertBefore(btn,play);hd.insertBefore(sheet,play);document.body.appendChild(back);
const keep=new Set(['sfmenu','sfmsheet','play','name','pf','slidebetaLocalhostBtn']);
const moved=new Map();   // element -> placeholder comment
const movable=()=>[...hd.children].filter(e=>!keep.has(e.id)&&!e.classList.contains('logo')&&!(e.tagName==='A')&&e.tagName!=='SCRIPT'&&e.tagName!=='INPUT'&&e.id!=='chip'&&(e.tagName==='SELECT'||e.tagName==='BUTTON'||e.classList.contains('mn')));
function head(t){const h=document.createElement('div');h.className='sfmh';h.textContent=t;return h}
function label(e){return e.id==='theme'?'Theme':e.id==='tr'?'Transition':''}
function toPhone(){
 const els=movable();
 sheet.append(head('Deck'));
 els.filter(e=>e.tagName==='SELECT').forEach(e=>{const ph=document.createComment('sfm');e.before(ph);moved.set(e,ph);sheet.append(e)});
 sheet.append(head('Menus'));
 els.filter(e=>e.tagName!=='SELECT').forEach(e=>{const ph=document.createComment('sfm');e.before(ph);moved.set(e,ph);sheet.append(e)});
 const chip=document.getElementById('chip');if(chip){const ph=document.createComment('sfm');chip.before(ph);moved.set(chip,ph);sheet.append(chip)}
}
function toWide(){
 close();
 [...moved].forEach(([e,ph])=>{if(ph.parentNode)ph.parentNode.insertBefore(e,ph);ph.remove()});
 moved.clear();sheet.querySelectorAll('.sfmh').forEach(h=>h.remove());
}
function sync(){
 hd.style.removeProperty('--sfh');
 if(mq.matches){if(!moved.size)toPhone()}else if(moved.size)toWide();
}
function open(){
 if(!mq.matches)return;
 document.documentElement.style.setProperty('--sfh',Math.round(hd.getBoundingClientRect().bottom)+'px');
 sheet.classList.add('on');back.classList.add('on');btn.setAttribute('aria-expanded','true');
 const f=sheet.querySelector('select,button');f&&f.focus();
}
function close(){
 const was=sheet.classList.contains('on');
 sheet.classList.remove('on');back.classList.remove('on');btn.setAttribute('aria-expanded','false');
 if(was&&sheet.contains(document.activeElement))btn.focus();
}
btn.addEventListener('click',e=>{e.stopPropagation();sheet.classList.contains('on')?close():open()});
back.addEventListener('click',close);
sheet.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='mode')return;                                   // let people watch the theme flip
 const p=b.parentElement;
 if(p&&p.classList.contains('mn')&&p.querySelector(':scope>.mp'))return; // File / Export / View / Tools open their own list
 setTimeout(close,0);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('on')&&!document.querySelector('.mp.on'))close()});
addEventListener('resize',()=>{if(sheet.classList.contains('on'))open()});
mq.addEventListener?mq.addEventListener('change',sync):mq.addListener(sync);
/* anything another script adds to the header later goes into the sheet on phones */
new MutationObserver(()=>{if(mq.matches&&!sheet.classList.contains('busy')){const n=movable();if(n.length){sheet.classList.add('busy');n.forEach(e=>{const ph=document.createComment('sfm');e.before(ph);moved.set(e,ph);sheet.append(e)});sheet.classList.remove('busy')}}}).observe(hd,{childList:true});
sync();
}catch(err){console.error('SlideBeta v2 step2 failed',err)}})();
;
/* JS#100 (L16830-16860) */
(function(){try{
const $=id=>document.getElementById(id);
/* skip link */
const a=document.createElement('a');a.className='sf-skip';a.href='#frame';a.textContent='Skip to slide editor';
a.addEventListener('click',e=>{e.preventDefault();const f=$('frame');if(f){f.setAttribute('tabindex','-1');f.focus({preventScroll:false})}});
document.body.insertBefore(a,document.body.firstChild);
/* landmarks + toolbar roles */
const hd=document.querySelector('header');if(hd&&!hd.getAttribute('role'))hd.setAttribute('role','banner');
const mn=document.querySelector('main');if(mn&&!mn.getAttribute('aria-label'))mn.setAttribute('aria-label','Slide editor');
[['tools','Slide tools'],['fmt','Formatting tools']].forEach(([id,l])=>{const e=$(id);if(e){e.setAttribute('role','toolbar');e.setAttribute('aria-label',l);e.setAttribute('aria-orientation','horizontal')}});
/* arrow-key movement between buttons (Tab still works; fields keep their own arrow keys) */
function items(bar){return[...bar.querySelectorAll('button,select,input[type=color],input[type=range],input[type=checkbox]')].filter(x=>!x.disabled&&x.offsetParent!==null)}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const k=e.key;if(k!=='ArrowRight'&&k!=='ArrowLeft'&&k!=='Home'&&k!=='End')return;
 const t=e.target;if(!t||t.tagName!=='BUTTON')return;
 const bar=t.closest('[role=toolbar]');if(!bar)return;
 const l=items(bar),i=l.indexOf(t);if(i<0)return;
 let n=k==='Home'?0:k==='End'?l.length-1:(i+(k==='ArrowRight'?1:-1)+l.length)%l.length;
 e.preventDefault();l[n].focus();l[n].scrollIntoView({block:'nearest',inline:'nearest'});
},true);
/* announce toolbar position once when entering */
const live=document.createElement('div');live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';document.body.appendChild(live);
document.addEventListener('focusin',e=>{const t=e.target,bar=t&&t.closest&&t.closest('[role=toolbar]');
 if(!bar||t.tagName!=='BUTTON'||bar._in)return;bar._in=1;
 live.textContent=(bar.getAttribute('aria-label')||'Toolbar')+', '+items(bar).length+' controls. Use left and right arrow keys, Home and End to move.';
});
document.addEventListener('focusout',e=>{const bar=e.target&&e.target.closest&&e.target.closest('[role=toolbar]');if(bar&&!bar.contains(e.relatedTarget))bar._in=0});
}catch(err){console.error('Step4 a11y failed',err)}})();
;
/* JS#101 (L16895-16907) */
(function(){try{
const f=document.getElementById('fmt');if(!f)return;
function upd(){const m=f.scrollWidth>f.clientWidth+4;
 f.classList.toggle('sf-fl',m&&f.scrollLeft>4);
 f.classList.toggle('sf-fr',m&&f.scrollLeft+f.clientWidth<f.scrollWidth-4)}
f.addEventListener('scroll',upd,{passive:true});
addEventListener('resize',upd);
if('ResizeObserver' in window)new ResizeObserver(upd).observe(f);
f.addEventListener('focusin',e=>{if(e.target.scrollIntoView)e.target.scrollIntoView({block:'nearest',inline:'nearest'});setTimeout(upd,50)});
upd();
}catch(err){console.error('Step5 touch failed',err)}})();
;
/* JS#102 (L16920-16964) */
(function(){try{
const MAX=6,$=id=>document.getElementById(id);
const open=()=>new Promise((ok,no)=>{try{const r=indexedDB.open('slidebeta-points',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'t'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const tx=(mode,fn)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction('p',mode);const r=fn(t.objectStore('p'));t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}));
const body=()=>{const c=Object.assign({},deck);delete c.ts;return JSON.stringify(c)};
let last='';
function toast(m){let t=$('sftoast');if(!t){t=document.createElement('div');t.id='sftoast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>{t.hidden=true},6000)}
function prune(){return tx('readonly',s=>s.getAllKeys()).then(k=>{k.sort((a,b)=>b-a);const old=k.slice(MAX);if(old.length)return tx('readwrite',s=>{old.forEach(x=>s.delete(x))})})}
function addPoint(label,force){const b=body();if(!force&&b===last)return Promise.resolve();last=b;
 return tx('readwrite',s=>{s.put({t:Date.now(),n:deck.slides.length,name:deck.name||'Untitled',l:label||'Auto',j:JSON.stringify(deck)})}).then(prune).catch(()=>{})}
/* make the browser less likely to evict autosaved work, and warn before space runs out */
let asked=0;
function durable(){if(asked)return;asked=1;try{navigator.storage&&navigator.storage.persist&&Promise.resolve(navigator.storage.persist()).catch(function(){})}catch(e){}}
addEventListener('pointerdown',durable,{once:true});addEventListener('keydown',durable,{once:true});
function quota(){try{if(!navigator.storage||!navigator.storage.estimate)return;navigator.storage.estimate().then(e=>{if(e&&e.quota&&e.usage/e.quota>0.8)toast('Browser storage is over 80% full. Use “Save project” to keep a copy of this deck.')}).catch(function(){})}catch(e){}}
setTimeout(()=>{addPoint('Auto');quota()},20000);
setInterval(()=>{addPoint('Auto');quota()},120000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')addPoint('Auto')});
/* dialog */
function show(){
 let d=$('sfpd');if(!d){d=document.createElement('dialog');d.id='sfpd';d.setAttribute('aria-label','Restore points');document.body.appendChild(d)}
 d.innerHTML='<div class="h"><span>Restore points</span><button class="btn" type="button" id="sfpx" aria-label="Close">✕</button></div><div class="b" id="sfpl">Loading…</div>';
 $('sfpx').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 if(!d.open)d.showModal();
 addPoint('Now').then(()=>tx('readonly',s=>s.getAll())).then(a=>{a=(a||[]).sort((x,y)=>y.t-x.t);const l=$('sfpl');
  if(!a.length){l.textContent='No restore points yet. One is saved every couple of minutes while you edit.';return}
  l.innerHTML='';a.forEach(p=>{const r=document.createElement('div');r.className='r';
   const w=document.createElement('div');const b=document.createElement('b');b.textContent=new Date(p.t).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
   const s=document.createElement('small');s.textContent=p.n+' slide'+(p.n===1?'':'s')+' · '+(p.name||'Untitled');w.append(b,s);
   const bt=document.createElement('button');bt.type='button';bt.className='btn';bt.textContent='Restore';
   bt.onclick=()=>restore(p,d);r.append(w,bt);l.appendChild(r)});
  const n=document.createElement('p');n.textContent='Restoring first saves your current deck as a new restore point, so you can switch back.';l.appendChild(n)
 }).catch(()=>{$('sfpl').textContent='Restore points are not available in this browser (private mode?). Use “Save project” instead.'})}
function restore(p,d){let o;try{o=JSON.parse(p.j)}catch(e){return toast('That restore point could not be read.')}
 if(!o||!Array.isArray(o.slides)||!o.slides.length)return toast('That restore point could not be read.');
 addPoint('Before restore',true).then(()=>{deck=o;cur=0;render();flushSave();last=body();d.close();toast('Restored the deck from '+new Date(p.t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'.')})}
/* menu entry (inside the Tools menu when it exists, otherwise in the header) */
const b=document.createElement('button');b.className='btn';b.type='button';b.id='sfpts';b.textContent='Restore points';b.title='Go back to an earlier automatic copy of this deck';
b.addEventListener('click',show);
const pop=document.querySelector('#sftools .mp');
if(pop){b.setAttribute('role','menuitem');pop.appendChild(b)}else{const h=document.querySelector('header'),p=$('play');h&&h.insertBefore(b,p||null)}
}catch(err){console.error('Step6 restore points failed',err)}})();
;
/* JS#103 (L16975-16987) */
(function(){try{
/* pictures in thumbnails and the sorter decode off the main thread and load only when near the screen */
const sel='#side img,#gal img';
function tune(root){(root.querySelectorAll?root.querySelectorAll(sel):[]).forEach(i=>{if(!i.hasAttribute('decoding'))i.decoding='async';if(!i.hasAttribute('loading'))i.loading='lazy'})}
tune(document);
let q=0;
const mo=new MutationObserver(()=>{if(q)return;q=1;(window.requestIdleCallback||(f=>setTimeout(f,120)))(()=>{q=0;tune(document)})});
['side','gal'].forEach(id=>{const e=document.getElementById(id);if(e)mo.observe(e,{childList:true,subtree:true})});
/* the 30-second data refresh only matters while presenting; skip it in a hidden tab */
document.addEventListener('visibilitychange',()=>{document.documentElement.toggleAttribute('data-hidden',document.hidden)});
}catch(err){console.error('Step7 speed failed',err)}})();
