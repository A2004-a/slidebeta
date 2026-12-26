/* ===== polish: status bar, autosave indicator, help, Ctrl+S, slide background image ===== */
(()=>{
const $$=q=>document.querySelector(q);let saved='';
const WC=new Map();const words=h=>{let n=WC.get(h);if(n!==undefined)return n;const d=document.createElement('div');d.innerHTML=h;n=(d.textContent.match(/\S+/g)||[]).length;if(WC.size>400)WC.clear();WC.set(h,n);return n};
function stat(){const w=deck.slides.map(x=>words(x.h)),tot=w.reduce((a,b)=>a+b,0),mins=Math.max(1,Math.round(tot/130));
 $$('#stat').innerHTML=`<span>Slide <b>${cur+1}</b> of <b>${deck.slides.length}</b></span><span><b>${w[cur]||0}</b> words here · <b>${tot}</b> total</span><span>≈ <b>${mins}</b> min to present</span><span>${saved}</span>`}
const _sv=save;save=function(){_sv.apply(this,arguments);const t=new Date();saved=saveOK?'● Saved '+t.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'Not saved in this browser (storage full) – use Save project';stat()};
const _cm=commit;commit=function(){const r=_cm.apply(this,arguments);stat();return r};
const _rn=render;render=function(){const r=_rn.apply(this,arguments);stat();return r};window.__sfStat=stat;
// help
$$('#hlb').onclick=()=>$$('#hlp').showModal();$$('#hlx').onclick=()=>$$('#hlp').close();
addEventListener('keydown',e=>{if($$('#pres').classList.contains('on'))return;const ed=document.activeElement&&(document.activeElement.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(window.sfFiles)sfFiles.save(e.shiftKey);else $$('#sv').click()}
 else if(e.key==='?'&&!ed){e.preventDefault();$$('#hlp').showModal()}});
// background image behind the slide
$$('#aim').insertAdjacentHTML('afterend','<button class="btn" id="bgi">Background image</button><select id="bgd" class="btn" aria-label="Background dimming"><option value="0.15">Dim: light</option><option value="0.35" selected>Dim: medium</option><option value="0.55">Dim: strong</option><option value="0.75">Dim: heavy</option></select><button class="btn" id="bgx">Remove background</button><input type="file" id="bgf" accept="image/*" hidden>');
const lum=el=>{const m=getComputedStyle(el).color.match(/[\d.]+/g)||[0,0,0];return .3*m[0]+.59*m[1]+.11*m[2]};
function paintBg(url){const s=$$('#frame .s');if(!s)return;const d=+$$('#bgd').value,c=lum(s)>140?'0,0,0':'255,255,255',o=`rgba(${c},${d})`;
 s.style.background=`linear-gradient(${o},${o}),url("${url}") center/cover no-repeat`;s.dataset.bgi='1';commit()}
$$('#bgi').onclick=()=>$$('#bgf').click();
$$('#bgf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const img=new Image(),u=URL.createObjectURL(f);
 img.onload=()=>{const k=Math.min(1,1280/img.width),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);paintBg(c.toDataURL('image/jpeg',.78))};
 img.onerror=()=>{URL.revokeObjectURL(u);alert('Could not read that image.')};img.src=u};
$$('#bgd').onchange=()=>{const s=$$('#frame .s');if(!s)return;const m=(s.style.backgroundImage||'').match(/url\("?([^")]+)"?\)/);if(m)paintBg(m[1])};
$$('#bgx').onclick=()=>{const s=$$('#frame .s');if(!s)return;s.style.removeProperty('background');delete s.dataset.bgi;commit()};
stat();
})();

/* ===== present mode: on-screen Back / Next / Exit, tap-to-reveal, phone Back button exits ===== */
(()=>{
const $$=q=>document.querySelector(q),pres=$$('#pres');
const bar=document.createElement('div');bar.id='pctl';bar.innerHTML='<button id="pcb" aria-label="Previous slide">◀ Back</button><button id="pcx" aria-label="Exit presentation">Exit</button><button id="pcn" aria-label="Next slide">Next ▶</button>';
const xt=document.createElement('button');xt.id='pxt';xt.setAttribute('aria-label','Exit presentation');xt.textContent='✕';
pres.append(bar,xt);
let hide=0;
function upd(){$$('#pcb').disabled=pi<=0;$$('#pcn').textContent=pi>=deck.slides.length-1?'Finish ✓':'Next ▶'}
function reveal(){upd();bar.classList.add('on');clearTimeout(hide);hide=setTimeout(()=>bar.classList.remove('on'),3500)}
const stop_=e=>e.stopPropagation();
['click','pointerdown','touchstart','touchend'].forEach(t=>{bar.addEventListener(t,stop_,{passive:true});xt.addEventListener(t,stop_,{passive:true})});
$$('#pcb').onclick=()=>{if(pi>0){pi--;show()}reveal()};
$$('#pcn').onclick=()=>{if(pi<deck.slides.length-1){pi++;show();reveal()}else exit()};
$$('#pcx').onclick=xt.onclick=()=>exit();
function exit(){if(pres.classList.contains('on'))stop()}
['pointerdown','mousemove'].forEach(t=>pres.addEventListener(t,()=>{if(pres.classList.contains('on'))reveal()},{passive:true}));
// keep the counter in sync when slides change any other way
new MutationObserver(()=>{if(pres.classList.contains('on'))upd()}).observe($$('#pn'),{childList:true,characterData:true,subtree:true});
// Android / browser Back button leaves the presentation instead of the whole page
let pushed=false;
new MutationObserver(()=>{const on=pres.classList.contains('on');
 if(on&&!pushed){history.pushState({sfp:1},'');pushed=true;reveal()}
 else if(!on&&pushed){pushed=false;if(history.state&&history.state.sfp)history.back()}
}).observe(pres,{attributes:true,attributeFilter:['class']});
addEventListener('popstate',()=>{if(pushed&&pres.classList.contains('on')){pushed=false;stop()}});
})();
;
/* JS#011 (L5482-5530) */
(()=>{
/* toolbar buttons */
$('#tools').insertAdjacentHTML('beforeend','<button class="btn" id="pvb" hidden style="display:none" aria-hidden="true">Presenter view</button><button class="btn" id="fsb">▶ From start</button><button class="btn" id="hdb">Hide / show slide</button>');
$('#fsb').onclick=()=>{go(0);$('#play').click()};
$('#hdb').onclick=()=>{deck.slides[cur].hide=!deck.slides[cur].hide;save();side();$('#stat').textContent=deck.slides[cur].hide?'Slide hidden: skipped in the show':'Slide visible again'};
/* mark hidden slides in the sidebar */
const _side=side;side=function(){_side();document.querySelectorAll('#side .item').forEach((e,i)=>e.classList.toggle('hid',!!deck.slides[i].hide))};
/* skip hidden slides + refresh presenter view + clear ink */
let last=-2;const _show=show;
new MutationObserver(()=>{if(!$('#pres').classList.contains('on'))last=-2}).observe($('#pres'),{attributes:true,attributeFilter:['class']});
show=function(){const H=i=>deck.slides[i]&&deck.slides[i].hide;
 if(H(pi)){const step=pi===last+1,d=pi>=last?1:-1;let j=pi;while(H(j))j+=d;if(!deck.slides[j]){if(step&&d>0){pi=last;stop();return}j=pi;while(H(j))j-=d}if(deck.slides[j])pi=j}
 last=pi;_show();clr();pv()};
/* pen / highlighter (P, H, E) */
const pres=$('#pres'),cv=document.createElement('canvas');cv.id='pcv';pres.appendChild(cv);
const cx=cv.getContext('2d');let ink=null,draw=false;const PC=['#ff3355','#ffd166','#4dd0e1','#ffffff'];let pci=0;
const clr=()=>{cx.clearRect(0,0,cv.width,cv.height)};
const setInk=k=>{if(ink===k){ink=null;pres.classList.remove('pen');return}ink=k;if(cv.width!==pres.clientWidth||cv.height!==pres.clientHeight){cv.width=pres.clientWidth;cv.height=pres.clientHeight}pres.classList.add('pen')};
new MutationObserver(()=>{if(!pres.classList.contains('on')&&ink){ink=null;pres.classList.remove('pen');clr()}}).observe(pres,{attributes:true,attributeFilter:['class']});
cv.onclick=e=>e.stopPropagation();
cv.onpointerdown=e=>{draw=true;cv.setPointerCapture(e.pointerId);cx.beginPath();cx.moveTo(e.offsetX,e.offsetY)};
cv.onpointermove=e=>{if(!draw)return;cx.lineCap=cx.lineJoin='round';cx.lineWidth=ink==='h'?26:4;cx.strokeStyle=ink==='h'?'rgba(255,224,60,.4)':pci===0&&deck.show&&deck.show.pen||PC[pci];cx.lineTo(e.offsetX,e.offsetY);cx.stroke()};
cv.onpointerup=()=>{draw=false};
/* go to slide by typing a number + Enter */
const gb=document.createElement('div');gb.id='pgo';pres.appendChild(gb);let buf='';
/* presenter view window */
let pw=null;
const box=(i,k)=>i<deck.slides.length?`<div class="w" style="width:${SFW*k}px;height:${SFH*k}px"><div class="slide"${sa(deck.slides[i])} style="transform:scale(${k});transform-origin:0 0">${plain(deck.slides[i].h)}${ft(i)}</div></div>`:'<p style="opacity:.6">End of show</p>';
function pv(){if(!pw||pw.closed)return;const d=pw.document;d.getElementById('c').innerHTML=box(pi,.5);d.getElementById('n').innerHTML=box(pi+1,.34);d.getElementById('t').textContent=deck.slides[pi].n||'(no notes for this slide)';d.getElementById('i').textContent=`${pi+1} / ${deck.slides.length}`}
let _pwTimer=0;
function startPwClock(){clearInterval(_pwTimer);_pwTimer=setInterval(()=>{if(!pw||pw.closed){clearInterval(_pwTimer);_pwTimer=0;return}const q=(Date.now()-t0)/1000|0;pw.document.getElementById('m').textContent=`${q/60|0}:${String(q%60).padStart(2,'0')}`},1000)}
$('#pvb').onclick=()=>{pw=open('','sfpv','width=1100,height=700');if(!pw){if(window.sfStudioV4&&window.sfStudioV4.openDockedPresenter){window.sfStudioV4.openDockedPresenter();return}alert('Allow pop-ups to use Presenter view.');return}
 const st=window.sfPopupHeadCss();
 pw.document.open();pw.document.write(`<!DOCTYPE html><title>Presenter view</title>${st}<style>body{display:block;overflow:auto;padding:16px}.w{overflow:hidden;border-radius:6px;box-shadow:0 4px 20px #0005}.r{display:flex;gap:20px;flex-wrap:wrap}#t{white-space:pre-wrap;font-size:20px;line-height:1.5;background:var(--ub);padding:14px;border-radius:10px;flex:1;min-width:260px;max-height:380px;overflow:auto}#m{font:700 30px system-ui}</style><body data-th="${deck.theme}"><div class="r"><div><small>NOW</small><div id="c"></div></div><div><small>NEXT</small><div id="n"></div></div></div><p><span id="m">0:00</span> &nbsp; <span id="i"></span></p><p><button class="btn" onclick="opener.nav(-1)">◀ Prev</button> <button class="btn p" onclick="opener.nav(1)">Next ▶</button> <button class="btn" onclick="opener.document.getElementById('pres').classList.toggle('blk')">Black</button></p><div id="t"></div></body>`);pw.document.close();
 play();pv();startPwClock()};
window.nav=d=>{pi=Math.max(0,Math.min(deck.slides.length-1,pi+d));show()};
/* keys */
addEventListener('keydown',e=>{
 if(pres.classList.contains('on')){const k=e.key.toLowerCase();
  if(k==='p')setInk('p');else if(k==='h')setInk('h');else if(k==='e'||k==='x')clr();else if(k==='c')pci=(pci+1)%PC.length;
  else if(/^\d$/.test(e.key)){buf+=e.key;gb.textContent='Go to '+buf;gb.style.display='block';clearTimeout(gb._t);gb._t=setTimeout(()=>{buf='';gb.style.display='none'},2500)}
  else if(e.key==='Enter'&&buf){pi=Math.max(0,Math.min(deck.slides.length-1,+buf-1));buf='';gb.style.display='none';show()}
  return}
 const a=document.activeElement,mod=e.ctrlKey||e.metaKey;if(!sel||e.altKey||(a&&(a.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(a.tagName))))return;
 const m=mod?(e.key.toLowerCase()==='d'&&!e.shiftKey?'#dupi':null):{ArrowLeft:'#nl',ArrowUp:'#nu',ArrowDown:'#nd',ArrowRight:'#nr'}[e.key];
 if(m){e.preventDefault();$(m).click()}
});
})();
