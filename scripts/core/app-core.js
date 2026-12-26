const $=s=>document.querySelector(s);
var deck={name:'Untitled presentation',theme:'white',slides:[{h:'<div class="s"></div>'}]},cur=0,pi=0,sel=null;
const sfOldSample=d=>!!(d&&d.name==='Untitled presentation'&&Array.isArray(d.slides)&&d.slides.length===4&&/Presentation title: state the main point/.test(d.slides[0].h)&&/Action title: say the conclusion/.test(d.slides[1].h)&&/Results at a glance/.test(d.slides[2].h));
try{const d=JSON.parse(localStorage.getItem('slidebeta-deck')||'null');if(d&&Array.isArray(d.slides)&&d.slides.length&&d.slides.every(x=>x&&typeof x.h==='string')&&!sfOldSample(d))deck=d;/* an untouched blank deck from before white was the default */if(deck.theme==='ocean'&&deck.name==='Untitled presentation'&&deck.slides.length===1&&!deck.cfg&&/^<div class="s"[^>]*>\s*<\/div>$/.test(deck.slides[0].h))deck.theme='white'}catch(e){}
let saveOK=true,wt=0;
const idb=()=>new Promise((ok,no)=>{try{const r=indexedDB.open('slidebeta',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('k'))r.result.createObjectStore('k')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const idbPut=t=>idb().then(d=>new Promise((ok,no)=>{const x=d.transaction('k','readwrite');x.objectStore('k').put(t,'deck');x.oncomplete=()=>{d.close();ok()};x.onerror=x.onabort=()=>{d.close();no(x.error)}}));
const idbGet=()=>idb().then(d=>new Promise((ok,no)=>{const q=d.transaction('k').objectStore('k').get('deck');q.onsuccess=()=>{d.close();ok(q.result)};q.onerror=()=>{d.close();no(q.error)}}));
let _lsBad=0;function flushSave(){_fc();clearTimeout(wt);wt=0;deck.ts=Date.now();const t=JSON.stringify(deck);if(window.sfDoc&&window.sfDoc.writeRecovery)window.sfDoc.writeRecovery(t);window.__sfSaved=t;let ls=true;if(_lsBad&&Date.now()-_lsBad<60000){ls=false}else{try{localStorage.setItem('slidebeta-deck',t);_lsBad=0}catch(e){ls=false;_lsBad=Date.now()}}
 saveOK=ls;const chip=document.getElementById('chip');
 if(ls&&chip&&chip.textContent&&chip.textContent.includes('NOT saved'))chip.textContent='Saved locally';
 idbPut(t).then(()=>{if(!ls){saveOK=true;if(chip)chip.textContent='Saved in the browser database (large deck)'}}).catch(()=>{if(!ls){saveOK=false;if(chip)chip.textContent='NOT saved (storage full) – use Save project'}})}
let _ht=0;function save(){if(window.sfCmd)window.sfCmd.setDirty(true);clearTimeout(_ht);_ht=setTimeout(()=>{_ht=0;hpush()},900);clearTimeout(wt);wt=setTimeout(flushSave,2500)}
addEventListener('pagehide',()=>flushSave());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushSave()});
const _PC=new Map();const plain=h=>{let v=_PC.get(h);if(v!==undefined)return v;v=h.replace(/ contenteditable="true"/g,'');if(_PC.size>400)_PC.clear();_PC.set(h,v);return v};
let _fitRaf=0;
function _fitNow(){
 const galEl=$('#gal'),galOn=!!(galEl&&galEl.classList.contains('on'));
 const srtEl=$('#srt'),srtOn=!!(srtEl&&srtEl.hasAttribute('open'));
 const presEl=$('#pres'),presOn=!!(presEl&&presEl.classList.contains('on'));
 const sideEl=$('#side'),s0=sideEl&&sideEl.querySelector('.th');
 const srtgEl=srtOn?$('#srtg'):null,r0=srtgEl&&srtgEl.querySelector('.th');
 const gridEl=galOn?$('#grid'):null,t0=gridEl&&gridEl.querySelector('.tc:not([style*="none"]) .th');
 const f=$('#frame'),box=$('#stagebox');
 const zoomMode=(window.sfCanvasZoom&&window.sfCanvasZoom.getZoom)?window.sfCanvasZoom.getZoom().mode:'fit';
 // Batch all DOM reads before any writes to avoid forced layout thrashing
 const sw=s0?s0.clientWidth:0;
 const rw=r0?r0.clientWidth:0;
 const gw=t0?t0.clientWidth:0;
 const bw=box?Math.max(200,box.clientWidth-24):0;
 const bh=box?Math.max(120,box.clientHeight-20):0;
 let fw=f?(f.clientWidth||(window.innerWidth?Math.max(300,window.innerWidth-24):480)):0;
 let fitTarget=null;
 if(f&&box&&zoomMode==='fit'&&bw>0&&bh>0){
  const sh=window.SFH||540,sw0=window.SFW||960;
  const fk=Math.max(0.18,Math.min(bw/sw0,bh/sh,1.5));
  fitTarget={k:fk,w:Math.round(sw0*fk),h:Math.round(sh*fk)};
  fw=fitTarget.w;
 }
 const ps=presOn?presEl.querySelector('.slide'):null;
 // Batch all writes and memoize values so untouched nodes aren't invalidated
 const setK=(el,k)=>{if(!el)return;const ks=String(k);if(el._sfK!==ks){el._sfK=ks;el.style.setProperty('--k',ks)}};
 if(gw)setK(gridEl,gw/SFW);
 if(sw)setK(sideEl,sw/SFW);
 if(rw)setK(srtgEl,rw/SFW);
 if(fitTarget&&f){
  if(f._sfW!==fitTarget.w){f._sfW=fitTarget.w;f.style.width=fitTarget.w+'px'}
  if(f._sfH!==fitTarget.h){f._sfH=fitTarget.h;f.style.height=fitTarget.h+'px'}
  f.style.maxWidth='100%';
  setK(f,fitTarget.k);
 }else if(fw){setK(f,Math.max(0.18,fw/SFW))}
 if(ps){const tr=`scale(${Math.min(innerWidth/SFW,innerHeight/SFH)})`;if(ps._sfTr!==tr){ps._sfTr=tr;ps.style.transform=tr}}
}
function fit(sync){
 if(sync===true){if(_fitRaf){cancelAnimationFrame(_fitRaf);_fitRaf=0}_fitNow();return}
 if(_fitRaf)return;
 _fitRaf=requestAnimationFrame(()=>{_fitRaf=0;_fitNow()});
}
window.sfFitNow=_fitNow;
function side(){
 if(window.sfVirt&&window.sfVirt.renderSide&&window.sfVirt.renderSide())return;
 $('#side').innerHTML=deck.slides.map((s,i)=>`<div class="item${i===cur?' on':''}" data-i="${i}" draggable="true" role="button" tabindex="0" aria-label="Slide ${i+1}"><small>${i+1}</small><div class="th"><div class="slide"${sa(s)}>${plain(s.h)}${ft(i)}</div></div></div>`).join('');
 fit();
}
function stage(){if(!deck.slides||!deck.slides.length)deck.slides=[{h:'<div class="s"></div>'}];cur=Math.max(0,Math.min(deck.slides.length-1,cur|0));$('#frame').innerHTML=`<div class="slide"${sa(deck.slides[cur])}>${deck.slides[cur].h}${ft(cur)}</div>`;prep();fit(true);$('#notes').value=deck.slides[cur].n||'';$('#sth').value=deck.slides[cur].th||'';$('#str').value=deck.slides[cur].tr||''}
function sa(s){return s.th?` data-th="${String(s.th).replace(/[^\w-]/g,'')}"`:''}
function render(){if(!deck.slides||!deck.slides.length)deck.slides=[{h:'<div class="s"></div>'}];cur=Math.max(0,Math.min(deck.slides.length-1,cur|0));$('#tr').value=deck.tr||'';document.body.dataset.th=deck.theme;$('#theme').value=deck.theme;$('#name').value=deck.name;side();stage();if(!UN&&typeof hpush==='function')hpush(true);save()}
function go(i){_fc();const o=cur,n=Math.max(0,Math.min(deck.slides.length-1,i));cur=n;const its=document.querySelectorAll('#side .item');if(window.__sfNav&&o!==n&&its.length===deck.slides.length){if(its[o])its[o].classList.remove('on');if(its[n])its[n].classList.add('on');window.__sfNav()}else render();const it=$('#side .on');if(it)it.scrollIntoView({block:'nearest',inline:'nearest'})}
$('#side').onclick=e=>{const it=e.target.closest('.item');if(!it)return;if(mv){endMv();mvTo(cur,+it.dataset.i)}else go(+it.dataset.i)};
$('#side').onkeydown=e=>{const it=e.target.closest('.item');if(!it)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();go(+it.dataset.i)}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();go(+it.dataset.i+(e.key==='ArrowDown'?1:-1));const n=$('#side .item.on');if(n)n.focus()}};
const SEL='.fx,.tile,.circ,.chev,.card,.sf-code-card,[data-sf-widget],[data-sfr-shape],[data-sfr-line],[data-shape="S-Media"],.bars>div,.fun>div,.donut,.orb,.bar,div[style*="gradient"]:not(.s),h1,h2,h3,p,ul,ol,table,.big,.ico';
function autoEd(){$('#frame').querySelectorAll('.slide *').forEach(x=>{if(x.closest('svg')||x.closest('.ftr')||x.isContentEditable)return;if([...x.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))x.setAttribute('contenteditable','true')})}
function prep(){autoEd();if(window.sfDoc&&window.sfDoc.ensureIds)window.sfDoc.ensureIds($('#frame .slide'));sel=null;$('#tg').textContent='Slide background';hpos();
 $('#frame').querySelectorAll('.tile,.circ,.ed,div[style*="gradient"]:not(.s)').forEach(x=>{
  if(x.classList.contains('ed')||(!x.children.length&&!x.textContent.trim()&&!/absolute/.test(x.getAttribute('style')||'')&&!x.classList.contains('donut'))){x.classList.add('ed');x.setAttribute('contenteditable','true')}});
 if(window.sfPowerSuite&&window.sfPowerSuite.retrofitCodeBlocks)window.sfPowerSuite.retrofitCodeBlocks()}
function snap(){const sl=$('#frame .slide');if(!sl)return'';if(window.sfDoc&&window.sfDoc.ensureIds)window.sfDoc.ensureIds(sl);const c=sl.cloneNode(true);c.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));c.querySelectorAll('.sfr_s').forEach(x=>x.classList.remove('sfr_s'));c.querySelectorAll('[data-an]').forEach(x=>{x.style.removeProperty('animation');if(!x.getAttribute('style'))x.removeAttribute('style')});c.querySelectorAll('.ftr').forEach(x=>x.remove());return c.innerHTML}
function commit(){if(typeof H!=='undefined'&&!H.length&&!UN&&typeof hpush==='function')hpush(true);deck.slides[cur].h=snap();if(window.sfConnectors&&window.sfConnectors.updateAll)window.sfConnectors.updateAll();const th=$('#side .on .slide');if(th)th.innerHTML=plain(deck.slides[cur].h)+ft(cur);save();hpos()}
function _fc(){if(window.__sfCi){clearTimeout(window.__sfCi);window.__sfCi=0;commit()}}
function deselect(){if(sel){try{sel.classList.remove('sel')}catch(_){}sel=null}const tg=$('#tg');if(tg)tg.textContent='Slide background';hpos()}
window.sfDeselect=deselect;
$('#frame').addEventListener('click',e=>{
 const f=$('#frame');let b=e.target.closest(SEL);
 if(!b||b===f||b.classList.contains('s')||b.classList.contains('slide')||e.target===f||e.target.classList.contains('s')||e.target.classList.contains('slide')){
  const under=(document.elementsFromPoint?document.elementsFromPoint(e.clientX,e.clientY):[]).find(x=>x&&x.classList&&(x.classList.contains('orb')||x.classList.contains('bar')));
  if(under&&f.contains(under)){b=under}
  else{deselect();return}
 }
 if(sel&&sel!==b)sel.classList.remove('sel');
 sel=f.contains(b)?b:null;
 if(sel){
  sel.classList.add('sel');
  $('#tg').textContent=sel.classList.contains('orb')?'Selected circle':sel.classList.contains('bar')?'Selected line':'Selected block';
  hpos();if(typeof window.sfPlaceToolbar==='function')window.sfPlaceToolbar();
 }else{deselect()}
});
const tgt=()=>sel||$('#frame .s');
function paint(){const t=tgt();if(!t)return;if(t.dataset.shape){t.style.color=$('#c1').value;commit();return}t.style.filter='none';t.style.background=$('#gr').checked?`linear-gradient(135deg,${$('#c1').value},${$('#c2').value})`:$('#c1').value;commit()}
$('#c1').oninput=$('#c2').oninput=$('#gr').onchange=paint;
$('#c3').oninput=()=>{if(hasTxt())document.execCommand('foreColor',false,$('#c3').value);else{const t=tgt();if(t)t.style.color=$('#c3').value}commit()};
function addfx(h){const sl=$('#frame .slide');sl.insertAdjacentHTML('beforeend',h);const f=sl.lastElementChild;prep();sel=f;f.classList.add('sel');$('#tg').textContent=f.classList.contains('bar')?'Selected line':f.classList.contains('orb')?'Selected circle':'Selected block';commit()}
const GR='background:linear-gradient(135deg,var(--ac),var(--ac2))';
$('#atx').onclick=()=>addfx('<div class="fx" contenteditable="true" style="left:220px;top:200px;width:420px;font-size:34px;padding:28px 10px 10px">Type your text</div>');
$('#abx').onclick=()=>addfx(`<div class="fx ed" contenteditable="true" style="left:300px;top:170px;width:300px;height:190px;border-radius:18px;${GR}"></div>`);
$('#aci').onclick=()=>addfx(`<div class="fx ed" contenteditable="true" style="left:380px;top:170px;width:200px;height:200px;border-radius:50%;${GR}"></div>`);
const _aln=$('#aln');if(_aln)_aln.onclick=()=>addfx(`<div class="fx bar" style="left:260px;top:260px;width:140px;height:6px;border-radius:3px;${GR}"></div>`);
$('#aim').onclick=()=>$('#imgf').click();
$('#imgf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onerror=()=>alert('Could not read that image.');im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const w=360,h=Math.round(w*c.height/c.width);let src=/^image\/(png|gif|webp|svg)/.test(f.type)?c.toDataURL('image/png'):'';
 if(!src||src.length>1400000){const c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;const x2=c2.getContext('2d');x2.fillStyle='#fff';x2.fillRect(0,0,c.width,c.height);x2.drawImage(c,0,0);src=c2.toDataURL('image/jpeg',.82)}
 const alt=(f.name||'').replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ');addfx(`<div class="fx" style="left:300px;top:150px;width:${w}px;height:${h}px"><img src="${src}" alt="${xe(alt)}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;pointer-events:none;display:block"></div>`)};im.src=r.result};r.readAsDataURL(f);e.target.value=''};
$('#rmx').onclick=()=>{if(sel&&sel.parentNode){sel.remove();sel=null;$('#tg').textContent='Slide background';commit()}};
const fz=d=>{if(sel){sel.style.fontSize=Math.max(10,parseFloat(getComputedStyle(sel).fontSize)+d)+'px';commit()}};
$('#fm').onclick=()=>fz(-4);$('#fp').onclick=()=>fz(4);
let dr=null,drShape=null;
$('#frame').addEventListener('pointerdown',e=>{
 let sh=e.target.closest('.orb,.bar');
 if(!sh){
  const under=(document.elementsFromPoint?document.elementsFromPoint(e.clientX,e.clientY):[]).find(x=>x&&x.classList&&(x.classList.contains('orb')||x.classList.contains('bar')));
  if(under&&$('#frame').contains(under))sh=under;
 }
 if(sh&&sh===sel){
  e.preventDefault();
  const k=$('#frame').clientWidth/SFW*(+$('#frame').style.zoom||1);
  drShape={el:sh,startX:e.clientX,startY:e.clientY,ox:+sh.dataset.x||0,oy:+sh.dataset.y||0,k,moved:false};
  try{sh.setPointerCapture(e.pointerId)}catch(_){}
  return;
 }
 const f=e.target.closest('.fx');if(!f||!f.classList.contains('sel')||document.body.classList.contains('sf-dm-clean'))return; /* direct-manip.js moves and resizes objects */
 const r=f.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,m=(x>r.width-30&&y>r.height-30)?'r':(y<26||f.querySelector('img'))?'m':null;if(!m)return;
 e.preventDefault();dr={f,m,x:e.clientX,y:e.clientY,l:f.offsetLeft,t:f.offsetTop,w:f.offsetWidth,h:f.offsetHeight,k:$('#frame').clientWidth/SFW*(+$('#frame').style.zoom||1)}});
addEventListener('pointermove',e=>{
 if(drShape){
  const dx=(e.clientX-drShape.startX)/drShape.k,dy=(e.clientY-drShape.startY)/drShape.k;
  if(!drShape.moved&&Math.hypot(dx,dy)<3)return;
  drShape.moved=true;
  const x=drShape.ox+dx,y=drShape.oy+dy;
  drShape.el.dataset.x=x;drShape.el.dataset.y=y;
  drShape.el.style.transform=`translate(${x}px,${y}px) scale(${+drShape.el.dataset.z||1})`;
  hpos();
  return;
 }
 if(!dr)return;const dx=(e.clientX-dr.x)/dr.k,dy=(e.clientY-dr.y)/dr.k,s=dr.f.style;
 if(dr.m==='m'){s.left=dr.l+dx+'px';s.top=dr.t+dy+'px'}else{s.width=Math.max(60,dr.w+dx)+'px';s.height=Math.max(40,dr.h+dy)+'px'}});
addEventListener('pointerup',()=>{
 if(drShape){const m=drShape.moved;drShape=null;if(m)commit()}
 if(dr){dr=null;commit()}});
const hasTxt=()=>{const w=getSelection();return !!(w&&!w.isCollapsed&&$('#frame').contains(w.anchorNode))};
function pick(b){if(sel)sel.classList.remove('sel');sel=b;if(b)b.classList.add('sel');$('#tg').textContent=b?(b.classList.contains('orb')?'Selected circle':b.classList.contains('bar')?'Selected line':'Selected block'):'Slide background';hpos();if(typeof window.sfPlaceToolbar==='function')window.sfPlaceToolbar()}
$('#fmtb').onclick=()=>{$('#fmt').classList.toggle('on');fit()};
['pointerdown','mousedown'].forEach(v=>$('#fmt').addEventListener(v,e=>{if(e.target.closest('button'))e.preventDefault()}));
const BL={bold:['fontWeight','700','400'],italic:['fontStyle','italic','normal'],underline:['textDecoration','underline','none'],justifyLeft:['textAlign','left'],justifyCenter:['textAlign','center'],justifyRight:['textAlign','right']};
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;
 if(hasTxt()||/^insert/.test(c))document.execCommand(c);
 else if(sel){const [p,v,o]=BL[c];sel.style[p]=(o&&sel.style[p]===v)?o:v}
 else return;commit()});
$('#ff').onchange=e=>{const v=e.target.value;if(!v)return;if(hasTxt())document.execCommand('fontName',false,v);else if(sel)sel.style.fontFamily=`'${v}'`;commit()};
$('#op').oninput=e=>{if(sel){sel.style.opacity=e.target.value/100;commit()}};
$('#rd').oninput=e=>{if(sel){sel.style.borderRadius=e.target.value+'px';commit()}};
function tf(dx,dy,ds){if(!sel)return;const x=(+sel.dataset.x||0)+dx,y=(+sel.dataset.y||0)+dy,z=Math.max(.2,(+sel.dataset.z||1)+ds);sel.dataset.x=x;sel.dataset.y=y;sel.dataset.z=z;sel.style.transform=`translate(${x}px,${y}px) scale(${z})`;commit()}
$('#nl').onclick=()=>tf(-10,0,0);$('#nr').onclick=()=>tf(10,0,0);$('#nu').onclick=()=>tf(0,-10,0);$('#nd').onclick=()=>tf(0,10,0);$('#zm').onclick=()=>tf(0,0,-.1);$('#zp').onclick=()=>tf(0,0,.1);
const lay=v=>{if(!sel)return;if(getComputedStyle(sel).position==='static')sel.style.position='relative';sel.style.zIndex=v;commit()};
$('#fr').onclick=()=>lay(20);$('#bk').onclick=()=>lay(-1);
$('#pa').onclick=()=>{const p=sel&&sel.parentElement&&sel.parentElement.closest(SEL);if(p&&$('#frame').contains(p))pick(p)};
$('#dupi').onclick=()=>{if(!sel)return;const o=sel;o.classList.remove('sel');const c=o.cloneNode(true);if(window.sfDoc&&window.sfDoc.reassignIds)window.sfDoc.reassignIds(c);
 if(c.classList.contains('fx')){c.style.left=(o.offsetLeft+24)+'px';c.style.top=(o.offsetTop+24)+'px'}
 else{const x=(+o.dataset.x||0)+20,y=(+o.dataset.y||0)+20;c.dataset.x=x;c.style.transform=`translate(${x}px,${y}px) scale(${o.dataset.z||1})`}
 o.after(c);sel=null;prep();pick(c);commit()};
let H=[],hi=-1,UN=false,lt=0,hL=0;
const hs=()=>JSON.stringify([deck.slides,deck.theme,deck.cfg||null,deck.tr||'',deck.foot||'',!!deck.num,deck.name||'',deck.master||null,deck.sec||deck.sections||null,deck.customShows||null,deck.logo||null,deck.brand||null,deck.auto||0,!!deck.useT,deck.target||0,!!deck.loop,deck.show||null]);
let _tv=null;
function hpush(forceDistinct){if(UN)return;const v=hs();if(H[hi]===v)return;if(v===_tv){H[hi]=v;_tv=null;return}_tv=null;const n=Date.now();
 const L=deck.slides.length;if(!forceDistinct&&n-lt<700&&hi>0&&hi===H.length-1&&L===hL)H[hi]=v;else{H=H.slice(0,hi+1);H.push(v);if(H.length>60)H.shift();let tot=H.reduce((a,x)=>a+x.length,0);while(H.length>5&&tot>30e6){tot-=H.shift().length}hi=H.length-1}lt=n;hL=deck.slides.length}
function undo(d){_fc();if(_ht){clearTimeout(_ht);_ht=0;hpush()}const n=hi+d;if(n<0||n>=H.length)return;hi=n;const st=JSON.parse(H[n]);const [sl,th,cf,tr0,ft0,nm0,dname,mast,secs,cshows,dlogo,dbrand,dauto,duseT,dtarg,dloop,dshow]=st;deck.slides=sl;deck.theme=th;if(cf)deck.cfg=cf;else delete deck.cfg;deck.tr=tr0||'';deck.foot=ft0||'';deck.num=!!nm0;if(dname!=null)deck.name=dname;if(mast)deck.master=mast;else delete deck.master;if(secs){if(deck.sections!==undefined)deck.sections=secs;else deck.sec=secs}else{delete deck.sec;delete deck.sections}if(cshows)deck.customShows=cshows;else delete deck.customShows;if(dlogo)deck.logo=dlogo;else delete deck.logo;if(dbrand)deck.brand=dbrand;else delete deck.brand;deck.auto=dauto||0;deck.useT=!!duseT;deck.target=dtarg||0;deck.loop=!!dloop;if(dshow)deck.show=dshow;else delete deck.show;cur=Math.min(cur,sl.length-1);UN=true;render();
 /* drawing can tidy a slide: remember what that looks like, so saving it later is not taken for a new step (undo would stop here) */
 try{const s=deck.slides[cur],h=s.h;s.h=snap();_tv=hs();s.h=h}catch(e){_tv=null}UN=false}
/* every click, drag or shortcut starts its own undo step; only typing is gathered into one */
function hstep(){if(UN)return;if(_ht){clearTimeout(_ht);_ht=0;hpush(true)}lt=0}
['pointerdown','click','drop'].forEach(t=>addEventListener(t,hstep,true));
addEventListener('keydown',e=>{if(!e.isComposing&&!/^(Shift|Control|Alt|Meta)$/.test(e.key)&&(e.metaKey||e.ctrlKey||e.altKey||/^(Delete|F\d+)$/.test(e.key)&&!(e.target.isContentEditable&&e.key==='Delete')))hstep()},true);
window.sfUndoPush=hpush;window.sfUndoStep=undo;
window.sfUndoInfo=()=>({hi,len:H.length,canUndo:hi>0||!!_ht,canRedo:hi<H.length-1});
window.sfUndoJump=idx=>{const d=idx-hi;if(d!==0&&idx>=0&&idx<H.length)undo(d)};
$('#un').onclick=()=>undo(-1);$('#re').onclick=()=>undo(1);
addEventListener('keydown',e=>{if($('#pres').classList.contains('on'))return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&!(e.ctrlKey||e.metaKey)===false&&/^[zy]$/i.test(e.key))return;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&e.key==='Delete')return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(m&&k==='z'){e.preventDefault();undo(e.shiftKey?1:-1)}else if(m&&k==='y'){e.preventDefault();undo(1)}
 else if((e.key==='Delete'||e.key==='Backspace')&&sel&&!(document.activeElement&&document.activeElement.isContentEditable)&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement&&document.activeElement.tagName)||'')){e.preventDefault();$('#rmx').click()}});
$('#hl').oninput=e=>{if(hasTxt())document.execCommand('hiliteColor',false,e.target.value);commit()};
const bord=()=>{if(sel){const w=$('#bw').value;sel.style.border=w==='0'?'none':`${w}px solid ${$('#bc').value}`;commit()}};
$('#bw').onchange=$('#bc').oninput=bord;
$('#sh').onclick=()=>{if(sel){sel.style.boxShadow=sel.style.boxShadow?'':'0 12px 30px #0006';commit()}};
const ls=d=>{if(!sel)return;const c=getComputedStyle(sel),f=parseFloat(c.fontSize);sel.style.lineHeight=Math.max(.8,(parseFloat(c.lineHeight)||f*1.3)/f+d).toFixed(2);commit()};
const sp=d=>{if(!sel)return;sel.style.letterSpacing=((parseFloat(getComputedStyle(sel).letterSpacing)||0)+d)+'px';commit()};
$('#l1').onclick=()=>ls(.1);$('#l2').onclick=()=>ls(-.1);$('#s1').onclick=()=>sp(1);$('#s2').onclick=()=>sp(-1);
$('#cH').onclick=()=>{if(sel&&sel.classList.contains('fx')){sel.style.left=(960-sel.offsetWidth)/2+'px';commit()}else if(sel){sel.dataset.x=0;sel.style.transform=`translate(0px,${+sel.dataset.y||0}px) scale(${+sel.dataset.z||1})`;commit();hpos()}};
$('#cV').onclick=()=>{if(sel&&sel.classList.contains('fx')){sel.style.top=(540-sel.offsetHeight)/2+'px';commit()}else if(sel){sel.dataset.y=0;sel.style.transform=`translate(${+sel.dataset.x||0}px,0px) scale(${+sel.dataset.z||1})`;commit();hpos()}};
$('#tr').onchange=e=>{deck.tr=e.target.value;save()};
function hpos(){const h=$('#hd'),x=$('#hx');if(!sel||!sel.isConnected||!(sel.closest&&sel.closest('#frame'))){if(h)h.style.display='none';if(x)x.style.display='none';const rzp=$('#rzp'),rzg=$('#rzg');if(rzp)rzp.style.display='none';if(rzg)rzg.style.display='none';if(typeof window.sfPlaceToolbar==='function'){window.sfPlaceToolbar()}else{const bar=$('#sfx'),hs=$('#sfh_s'),hr=$('#sfh_r');if(bar)bar.classList.remove('on');if(hs)hs.classList.remove('on');if(hr)hr.classList.remove('on')}return}const r=sel.getBoundingClientRect(),b=$('#stagebox').getBoundingClientRect();if(h){h.style.display='flex';h.style.left=Math.max(0,r.left-b.left-8)+'px';h.style.top=Math.max(0,r.top-b.top-8)+'px'}if(x){x.style.display='flex';x.style.left=Math.min(b.width-34,Math.max(0,r.right-b.left-17))+'px';x.style.top=Math.max(0,r.top-b.top-17)+'px'}if(typeof window.sfPlaceToolbar==='function')window.sfPlaceToolbar()}
document.addEventListener('pointerdown',e=>{if(!sel)return;if(e.target.closest('#frame'))return;if(e.target.closest('#hd,#hx,#sfh_s,#sfh_r,#sfx,#rzp,#rzg,#paint,#tools,#tb,#fmt,#tg,dialog,button,input,select,textarea,.btn,#sf_ctx_menu'))return;deselect()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sel)deselect()});
const hd=$('#hd');let hg=null;
hd.addEventListener('pointerdown',e=>{if(!sel)return;e.preventDefault();hd.setPointerCapture(e.pointerId);hg={fx:sel.classList.contains('fx'),x:e.clientX,y:e.clientY,l:sel.offsetLeft,t:sel.offsetTop,ox:+sel.dataset.x||0,oy:+sel.dataset.y||0,k:$('#frame').clientWidth/SFW*(+$('#frame').style.zoom||1)}});
hd.addEventListener('pointermove',e=>{if(!hg||!sel)return;const dx=(e.clientX-hg.x)/hg.k,dy=(e.clientY-hg.y)/hg.k;
 if(hg.fx){sel.style.left=hg.l+dx+'px';sel.style.top=hg.t+dy+'px'}
 else{const x=hg.ox+dx,y=hg.oy+dy;sel.dataset.x=x;sel.dataset.y=y;sel.style.transform=`translate(${x}px,${y}px) scale(${+sel.dataset.z||1})`}hpos()});
hd.addEventListener('pointerup',()=>{if(hg){hg=null;commit()}});
let sfMenu=null;
const closeMenu=()=>{if(sfMenu){sfMenu.remove();sfMenu=null}};
document.addEventListener('pointerdown',e=>{if(sfMenu&&!sfMenu.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sfMenu)closeMenu()});
$('#frame').addEventListener('contextmenu',e=>{
 const f=$('#frame');let b=e.target.closest(SEL);
 if(!b||b===f||b.classList.contains('s')||b.classList.contains('slide')){
  const under=(document.elementsFromPoint?document.elementsFromPoint(e.clientX,e.clientY):[]).find(x=>x&&x.classList&&(x.classList.contains('orb')||x.classList.contains('bar')));
  if(under&&f.contains(under))b=under;
 }
 if(!b||b===f||b.classList.contains('s')||b.classList.contains('slide'))return;
 e.preventDefault();closeMenu();pick(b);
 const isOrb=b.classList.contains('orb'),isBar=b.classList.contains('bar');
 const name=isOrb?'Circle':isBar?'Accent line':'Element';
 sfMenu=document.createElement('div');sfMenu.id='sf_ctx_menu';
 sfMenu.style.cssText='position:fixed;z-index:99999;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,0.25);padding:6px;min-width:185px;font:13px/1.3 system-ui,sans-serif;user-select:none;backdrop-filter:blur(10px);';
 const acts=[
  {t:'Delete '+name,a:()=>$('#rmx').click(),d:true},
  {s:1},
  {t:'Duplicate',a:()=>$('#dupi').click()},
  {t:'Edit Color / Fill',a:()=>{const p=$('#paint');if(p)p.scrollIntoView({behavior:'smooth',block:'nearest'});$('#c1').click()}},
  {t:'Bring to Front',a:()=>$('#fr').click()},
  {t:'Send to Back',a:()=>$('#bk').click()},
  {t:'↔ Center Horizontally',a:()=>$('#cH').click()},
  {t:'↺ Reset Position',a:()=>{if(sel){delete sel.dataset.x;delete sel.dataset.y;delete sel.dataset.z;sel.style.transform='';sel.style.translate='';commit();hpos()}}}
 ];
 acts.forEach(x=>{
  if(x.s){const d=document.createElement('div');d.style.cssText='height:1px;background:var(--ul,#d5dae6);margin:4px 0;opacity:.6';sfMenu.appendChild(d);return}
  const bt=document.createElement('button');bt.type='button';bt.textContent=x.t;
  bt.style.cssText='display:flex;align-items:center;width:100%;border:0;background:none;padding:7px 10px;border-radius:6px;font:inherit;color:'+(x.d?'#e5484d':'inherit')+';cursor:pointer;text-align:left;font-weight:'+(x.d?'600':'400');
  bt.onmouseover=()=>{bt.style.background=x.d?'#fee2e2':'var(--ui,#eef1f6)'};
  bt.onmouseout=()=>{bt.style.background='none'};
  bt.onclick=()=>{closeMenu();x.a()};
  sfMenu.appendChild(bt);
 });
 document.body.appendChild(sfMenu);
 const mw=sfMenu.offsetWidth,mh=sfMenu.offsetHeight;
 sfMenu.style.left=Math.min(window.innerWidth-mw-10,Math.max(10,e.clientX))+'px';
});
let mv=false;
function endMv(){mv=false;$('#mvb').textContent='⇄ Move slide';$('#mvb').classList.remove('p');document.body.classList.remove('mv')}
function mvTo(a,b){if(a===b||b<0||b>=deck.slides.length)return;if(_ht){clearTimeout(_ht);_ht=0;hpush()}else hpush();const [x]=deck.slides.splice(a,1);deck.slides.splice(b,0,x);cur=b;render();hpush(true)}
$('#mvb').onclick=()=>{if(mv)return endMv();mv=true;$('#mvb').textContent='Tap where to place it';$('#mvb').classList.add('p');document.body.classList.add('mv')};
$('#side').addEventListener('dragstart',e=>{const it=e.target.closest('.item');if(it)e.dataTransfer.setData('text/plain',it.dataset.i)});
$('#side').addEventListener('dragover',e=>e.preventDefault());
$('#side').addEventListener('drop',e=>{e.preventDefault();const it=e.target.closest('.item'),f=e.dataTransfer.getData('text/plain');if(it&&f!=='')mvTo(+f,+it.dataset.i)});

$('#frame').addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text'))});
$('#name').oninput=e=>{deck.name=e.target.value;save()};
$('#theme').onchange=e=>{deck.theme=e.target.value;render()};
$('#add').onclick=()=>{$('#gal').classList.add('on');fit()};
$('#gx').onclick=()=>$('#gal').classList.remove('on');
$('#gal').onclick=e=>{if(e.target.id==='gal')$('#gal').classList.remove('on')};
$('#add').addEventListener('click',()=>requestAnimationFrame(fit));
$('#q').oninput=e=>{const v=e.target.value.toLowerCase();document.querySelectorAll('#grid .tc').forEach(b=>b.style.display=b.dataset.n.includes(v)?'':'none');fit()};
/* two-choice dialog used when inserting a set of templates */
function sfAsk(title,msg,opts){return new Promise(res=>{
 const d=document.createElement('dialog');d.className='sfask';
 d.innerHTML=`<b style="font-size:16px"></b><p style="margin:8px 0 12px;opacity:.8"></p><div class="sfa"></div>`;
 d.querySelector('b').textContent=title;d.querySelector('p').textContent=msg;
 const box=d.querySelector('.sfa');let out=null;
 opts.forEach(([v,l,sub],i)=>{const bt=document.createElement('button');bt.className='btn'+(i?'':' p');bt.innerHTML='<b></b><small></small>';bt.firstChild.textContent=l;bt.lastChild.textContent=sub||'';bt.onclick=()=>{out=v;d.close()};box.appendChild(bt)});
 const c=document.createElement('button');c.className='btn';c.textContent='Cancel';c.onclick=()=>d.close();box.appendChild(c);
 d.addEventListener('close',()=>{d.remove();res(out)});
 document.body.appendChild(d);d.showModal();box.firstChild.focus()})}
/* The app's own versions of prompt() and confirm(). Agents and scripts that replace those two still answer them. */
/* a template as written, without measuring it (measuring hundreds of them takes seconds) */
function sfRawTpl(k){const p=window.__peek;window.__peek=true;try{return T[k].h}finally{window.__peek=p}}
/* does a list of jobs a few at a time, so previews never hold up a click; starting a new list for the same key drops the old one */
const sfBatchN={};function sfBatch(key,jobs){const id=sfBatchN[key]=(sfBatchN[key]||0)+1;let i=0;const go=()=>{if(sfBatchN[key]!==id)return;const t=performance.now();while(i<jobs.length&&performance.now()-t<14)jobs[i++]();if(i<jobs.length)setTimeout(go,0)};go()}
function toast(m){m=[].concat(m).join(' ');if(window.sfToast)window.sfToast(m);else{const s=$('#stat');if(s)s.textContent=m}}
let sfAskQ=Promise.resolve();
function sfBox(msg,def,yes,no){const run=()=>new Promise(res=>{
 const t=String(msg),cut=t.search(/\n|[a-z”"]{3}\. |[?:](?=\s|$)|\s\(/),head=(cut>0&&cut<90?t.slice(0,/[a-z”"]/.test(t[cut])?cut+3:cut+(t[cut]==='?'?1:0)):t.length<90?t:'').trim(),rest=(head?t.slice(head.length):t).replace(/^[\s:.]+/,'').replace(/^\(([^()]*)\):?$/,(m,x)=>x[0].toUpperCase()+x.slice(1)).replace(/:$/,'').trim();
 const S=getSelection(),rg=S.rangeCount?S.getRangeAt(0).cloneRange():null,was=document.activeElement,d=document.createElement('dialog'),ask=def!==undefined,big=ask&&/paste|csv|spreadsheet/i.test(t)&&!/link|url/i.test(t);
 d.className='sfask sfbox';d.setAttribute('aria-label',head||'Question');
 d.innerHTML='<form method="dialog"><b class="h"></b><p></p>'+(ask?big?'<textarea rows="6"></textarea>':'<input type="text" autocomplete="off">':'')+'<div class="sfbf"><button type="button" class="btn n"></button><button type="submit" class="btn p"></button></div></form>';
 const h=d.querySelector('.h'),p=d.querySelector('p'),i=d.querySelector('input,textarea'),n=d.querySelector('.n'),y=d.querySelector('.p');let out=ask?null:no?null:false;
 h.textContent=head;h.hidden=!head;p.textContent=rest;p.hidden=!rest;if(i){i.value=def==null?'':def;i.setAttribute('aria-label',head||t)}
 const verb=(t.match(/^(Delete|Replace|Open|Restore|Reset|Reverse|Remove|Add|Discard|Apply|Start|Insert)\b/)||[])[1];y.textContent=yes||(ask?'OK':verb||'OK');n.textContent=no||'Cancel';if(/^(Delete|Discard)/.test(verb||''))y.classList.add('bad');
 d.querySelector('form').onsubmit=e=>{e.preventDefault();out=ask?i.value:true;d.close()};n.onclick=()=>{if(no)out=false;d.close()};
 d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&big&&(e.metaKey||e.ctrlKey))y.click()});d.addEventListener('click',e=>{if(e.target===d)d.close()});
 d.addEventListener('close',()=>{d.remove();try{if(was&&was.isConnected&&was!==document.body)was.focus({preventScroll:true});if(rg&&rg.startContainer.isConnected){S.removeAllRanges();S.addRange(rg)}}catch(_){}res(out)});
 document.body.appendChild(d);d.showModal();if(i){i.focus();i.select()}else y.focus()});
 const r=sfAskQ.then(run);sfAskQ=r.catch(()=>{});return r}
const sfNat=f=>/\[native code\]/.test(Function.prototype.toString.call(f));
function sfPrompt(msg,def){return sfNat(window.prompt)?sfBox(msg,def==null?'':def):Promise.resolve(window.prompt(msg,def))}
function sfConfirm(msg,yes,no){return sfNat(window.confirm)?sfBox(msg,undefined,yes,no):Promise.resolve(window.confirm(msg))}
$('#grid').onclick=async e=>{const b=e.target.closest('.tc');if(!b)return;let gt=null,how='add';
 try{const r=JSON.parse(localStorage.getItem('slidebeta-recent')||'[]').filter(x=>x!==b.dataset.k);r.unshift(b.dataset.k);localStorage.setItem('slidebeta-recent',JSON.stringify(r.slice(0,12)))}catch(_){}
 {const tk=T[b.dataset.k],ks=tk.deck||[b.dataset.k],th=deck.slides[cur].th;let rep=null;
 if(tk.isCustom){
  if(tk.deck){
    how=await sfAsk('Apply custom deck template','Your presentation already has '+deck.slides.length+' slide'+(deck.slides.length>1?'s':'')+'. What should happen?',[['replace','Replace all my slides with template','The template becomes your entire presentation (Undo brings old slides back)'],['add','Keep my slides and add this template','Inserts all template slides after slide '+(cur+1)]]);
    if(!how)return;
    const ns=ks.map(k=>({h:T[k].h,...(T[k].sn?{n:T[k].sn}:{}),...(T[k].th?{th:T[k].th}:{})}));
    if(how==='replace'){deck.slides.splice(0,deck.slides.length,...ns);if(tk.deckTheme)deck.theme=tk.deckTheme;gt=0}
    else deck.slides.splice(cur+1,0,...ns);
    $('#gal').classList.remove('on');go(gt!=null?gt:cur+1);
    try{toast(['Applied template: '+tk.n])}catch(_){}
    return;
  }else{
    const ns=[{h:tk.h,...(tk.sn?{n:tk.sn}:{}),...(tk.th?{th:tk.th}:(th?{th}:{}))}];
    deck.slides.splice(cur+1,0,...ns);
    $('#gal').classList.remove('on');go(cur+1);
    try{toast(['Inserted template: '+tk.n])}catch(_){}
    return;
  }
 }
 if(tk.deck&&deck.slides.length){how=await sfAsk('Insert this set of templates','Your deck already has '+deck.slides.length+' slide'+(deck.slides.length>1?'s':'')+'. What should happen to them?',[['replace','Replace all my slides','The set becomes the whole deck (Undo brings the old slides back)'],['add','Keep my slides and add this set','Adds the set after slide '+(cur+1)]]);if(!how)return}
 if(tk.deck){const A=(await sfPrompt((tk.pa||'Your name (or team name), class and teacher, for example  Ali K. · Grade 8 · Mr. Shah, Science')+'\n(Cancel or leave empty to keep the sample)',''));const B=(await sfPrompt((tk.pb||'Your project title')+'\n(Cancel or leave empty to keep the sample)',''));const x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').trim();
  rep=[];if(A&&A.trim()){rep.push([tk.by,x(A)]);const f=A.trim().split(/[\s·,]+/)[0];if(f)rep.push(['I am '+tk.nm,'I am '+x(f)])}if(B&&B.trim())rep.push([tk.tt,x(B)])}
 const ap=s=>{s=(tk.sub||[]).reduce((r,[a,c])=>r.split(a).join(c),s);return rep?rep.reduce((r,[a,c])=>r.split(a).join(c),s):s};
 const ns=ks.map((k,i)=>{const nn=(tk.gn&&tk.gn[i])||T[k].sn;return {h:ap(T[k].h),...(nn?{n:ap(nn)}:{}),...(th?{th}:{})}});if(how==='replace'){deck.slides.splice(0,deck.slides.length,...ns);gt=0}else deck.slides.splice(cur+1,0,...ns)}$('#gal').classList.remove('on');go(gt!=null?gt:cur+1)};
$('#dup').onclick=()=>{if(_ht){clearTimeout(_ht);_ht=0;hpush()}else hpush();deck.slides.splice(cur+1,0,{...deck.slides[cur]});go(cur+1);hpush(true)};
$('#del').onclick=()=>{if(deck.slides.length<2)return;if(_ht){clearTimeout(_ht);_ht=0;hpush()}else hpush();deck.slides.splice(cur,1);go(Math.min(cur,deck.slides.length-1));hpush(true)};
$('#up').onclick=()=>{if(cur>0){if(_ht){clearTimeout(_ht);_ht=0;hpush()}else hpush();[deck.slides[cur-1],deck.slides[cur]]=[deck.slides[cur],deck.slides[cur-1]];go(cur-1);hpush()}};
$('#dn').onclick=()=>{if(cur<deck.slides.length-1){if(_ht){clearTimeout(_ht);_ht=0;hpush()}else hpush();[deck.slides[cur+1],deck.slides[cur]]=[deck.slides[cur],deck.slides[cur+1]];go(cur+1);hpush()}};
$('#mode').onclick=()=>{const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark';$('#mode').textContent=dark?'Dark UI':'Light UI'};$('#mode').textContent=matchMedia('(prefers-color-scheme:dark)').matches?'Light UI':'Dark UI';
function show(){$('#pres .slide')?.remove();const s=document.createElement('div');s.className='slide';if(deck.slides[pi].th)s.dataset.th=deck.slides[pi].th;{const tr=deck.slides[pi].tr||deck.tr;if(tr&&tr!=='none')s.style.animation=tr+' .5s ease'}s.innerHTML=plain(deck.slides[pi].h)+ft(pi);$('#pres').prepend(s);s.querySelectorAll('[data-an]').forEach((el,i)=>el.style.animation=`an${el.dataset.an} ${el.dataset.ad||.6}s ${el.dataset.ae||'ease'} ${.3+(+el.dataset.ay||0)+i*.4}s both`);$('#pnotes').textContent=deck.slides[pi].n||'(no notes for this slide)';tick();clearTimeout(window._at);if(deck.auto>0)window._at=setTimeout(()=>{if(!$('#pres').classList.contains('on'))return;if(pi<deck.slides.length-1){pi++;show()}else if(deck.loop){pi=0;show()}else stop()},deck.auto*1000);$('#pbar').style.width=(pi+1)/deck.slides.length*100+'%';fit()}
let t0=0,tm=0;function tick(){const q=(Date.now()-t0)/1000|0;$('#pn').textContent=`${pi+1} / ${deck.slides.length}  ·  ${q/60|0}:${String(q%60).padStart(2,'0')}`}
function play(){_fc();pi=cur;$('#pres').classList.remove('blk','lz');t0=Date.now();clearInterval(tm);tm=setInterval(()=>{$('#pres').classList.contains('on')?tick():clearInterval(tm)},1000);$('#pres').classList.add('on');show();try{$('#pres').requestFullscreen()?.catch(()=>{})}catch(e){}}
function stop(){clearTimeout(window._at);$('#pres').classList.remove('on');if(document.fullscreenElement)document.exitFullscreen();go(pi)}
$('#play').onclick=play;
$('#pres').onclick=e=>{if(e.clientX<innerWidth*.25)pi=Math.max(0,pi-1);else if(pi<deck.slides.length-1)pi++;else return stop();show()};
$('#pdf').onclick=()=>{$('#pr').innerHTML=deck.slides.map((s,i)=>s.hide&&deck.slides.some(x=>!x.hide)?'':`<div class="slide"${sa(s)}>${plain(s.h)}${ft(i)}</div>`).join('');window.print()};
document.addEventListener('keydown',e=>{
 if($('#pres').classList.contains('on')){
  if(e.key==='Escape')stop();
  else if(e.key==='n'||e.key==='N')$('#pres').classList.toggle('notes');
  else if(e.key==='b'||e.key==='B'||e.key==='.')$('#pres').classList.toggle('blk');
  else if(e.key==='l'||e.key==='L')$('#pres').classList.toggle('lz');
  else if(e.key==='Home'){pi=0;show()}
  else if(e.key==='End'){pi=deck.slides.length-1;show()}
  else if(['ArrowRight','ArrowDown',' ','PageDown'].includes(e.key)){e.preventDefault();if(pi<deck.slides.length-1){pi++;show()}}
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();pi=Math.max(0,pi-1);show()}
 }else if(e.key==='Escape')$('#gal').classList.remove('on');
});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('#pres').classList.contains('on'))stop()});
let _rf=0;const _rfit=()=>{if(_rf)return;_rf=requestAnimationFrame(()=>{_rf=0;_fitNow();hpos()})};addEventListener('resize',_rfit);
try{const ro=new ResizeObserver(_rfit);ro.observe($('#frame'));if($('#stagebox'))ro.observe($('#stagebox'))}catch(_){}
$('#pres').addEventListener('mousemove',e=>{const z=$('#lz');z.style.left=e.clientX+'px';z.style.top=e.clientY+'px'});
let tx=0;$('#pres').addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
$('#pres').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)<60)return;e.preventDefault();if(d<0&&pi<deck.slides.length-1)pi++;else if(d>0)pi=Math.max(0,pi-1);show()});
$('#notes').oninput=()=>{deck.slides[cur].n=$('#notes').value;save()};
$('#notes').addEventListener('keydown',e=>e.stopPropagation());
$('#pnotes').onclick=e=>e.stopPropagation();
$('#sv').onclick=()=>{if(window.sfCmd)window.sfCmd.setDirty(false);const safeObj={app:'slidebeta',name:deck.name,theme:deck.theme,tr:deck.tr||'',num:!!deck.num,foot:deck.foot||'',logo:deck.logo||null,brand:deck.brand||null,master:deck.master||null,sec:deck.sec||deck.sections||null,customShows:deck.customShows||null,auto:deck.auto||0,useT:!!deck.useT,target:deck.target||0,loop:!!deck.loop,cfg:deck.cfg||null,slides:deck.slides};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(safeObj)],{type:'application/json'}));a.download=((deck.name||'').replace(/[^\w\- ]+/g,'').trim()||'presentation')+'.slidebeta.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
$('#opn').onclick=()=>$('#pf').click();
/* strip anything executable from slide HTML that comes from a file (shared projects are untrusted) */
window.sfClean=h=>{const t=document.createElement('template');t.innerHTML=String(h==null?'':h);
 t.content.querySelectorAll('script,object,embed,link,meta,base,form,frame,frameset,applet,foreignObject').forEach(n=>n.remove());
 t.content.querySelectorAll('iframe').forEach(n=>{const src=(n.getAttribute('src')||'').trim();if(!/^https?:\/\//i.test(src)){n.remove();return}n.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');[...n.attributes].forEach(a=>{if(a.name.toLowerCase().startsWith('on'))n.removeAttribute(a.name)})});
 t.content.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{const k=a.name.toLowerCase(),v=a.value.replace(/[\s\u0000-\u001f]/g,'').toLowerCase();
  if(k.startsWith('on')||(/^(href|src|xlink:href|action|formaction|data|poster)$/.test(k)&&/^(javascript|vbscript|data:text\/html)/.test(v))||(k==='style'&&/(expression\s*\(|javascript\s*:|@import\b)/i.test(v))){n.removeAttribute(a.name)}})});
 if(window.sfDoc&&window.sfDoc.ensureIds)window.sfDoc.ensureIds(t.content,true);
 return t.innerHTML};
/* slide master, layouts, sections, custom shows and file details: cleaned like the slides, because projects can come from anyone */
window.sfRestoreExtras=(to,d)=>{
 const cl=(v,n)=>{if(n>12)return null;if(typeof v==='string')return /</.test(v)?sfClean(v):v.replace(/(expression\s*\(|javascript\s*:|@import\b)/gi,'');if(Array.isArray(v))return v.map(x=>cl(x,n+1));if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))if(k!=='__proto__')o[k]=cl(v[k],n+1);return o}return v};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),arr=v=>Array.isArray(v)&&v.length;
 if(obj(d.master))to.master=cl(d.master,0);
 for(const k of['masters','layouts','sec','sections','customShows','assets'])if(arr(d[k])||(k==='sec'||k==='sections')&&obj(d[k]))to[k]=cl(d[k],0);
 if(obj(d.meta))to.meta=cl(d.meta,0);
};
$('#pf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.slides)||!d.slides.length||d.slides.some(x=>typeof x.h!=='string'))throw 0;
 if(!(window.sfFiles&&sfFiles.skipConfirm())&&!(await sfConfirm('Open "'+(d.name||f.name)+'"? It replaces the current deck (Undo brings it back).')))return;const id=v=>String(v==null?'':v).replace(/[^\w-]/g,'');d.slides.forEach(x=>{x.h=sfClean(x.h);if(x.n!=null)x.n=String(x.n);if(x.th!=null)x.th=id(x.th);if(x.tr!=null)x.tr=id(x.tr)});deck={name:String(d.name||'Untitled presentation'),theme:id(d.theme)||'ocean',tr:id(d.tr),num:!!d.num,foot:d.foot||'',auto:+d.auto||0,useT:!!d.useT,target:+d.target||0,loop:!!d.loop,slides:d.slides};if(d.cfg&&typeof d.cfg==='object'&&!Array.isArray(d.cfg))deck.cfg=d.cfg;if(d.logo&&/^data:image\/(png|jpe?g|gif|webp);base64,[\w+\/=]+$/i.test(d.logo.src||''))deck.logo={src:d.logo.src,pos:/^(tl|tr|bl|br)$/.test(d.logo.pos)?d.logo.pos:'tr',w:Math.max(30,Math.min(300,+d.logo.w||110)),first:!!d.logo.first};try{sfRestoreExtras(deck,d)}catch(_){}try{deck.brand=SFB.clean(d.brand)||undefined;if(!deck.brand)delete deck.brand}catch(_){}cur=0;render()}catch(x){alert('Not a valid SlideBeta project file.')}};
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const fname=()=>sfSafeName(deck.name);
/* ===== everything-editable extras ===== */
const selOK=()=>{if(!sel||!sel.isConnected){alert('Tap an item on the slide first.');return false}return true};
$('#ew').oninput=e=>{if(sel){sel.style.width=e.target.value+'%';sel.style.maxWidth='none';sel.style.flex='none';commit()}};
$('#eh').oninput=e=>{if(sel){sel.style.height=e.target.value+'%';commit()}};
$('#val').onclick=async ()=>{if(!selOK())return;
 const pg=sel.matches('.pg')?sel.firstElementChild:(sel.closest('.pg i')||sel.querySelector('.pg>i')),bar=sel.closest('.bars>div'),dn=sel.closest('.donut')||sel.querySelector('.donut');
 if(pg){const v=(await sfPrompt('Progress (0-100):',parseInt(pg.style.width)||50));if(v!==null){pg.style.width=Math.max(0,Math.min(100,+v||0))+'%';commit()}}
 else if(bar){const v=(await sfPrompt('Bar height (0-100 %):',parseInt(bar.style.height)||50));if(v!==null){bar.style.height=Math.max(2,Math.min(100,+v||0))+'%';commit()}}
 else if(dn){const v=(await sfPrompt('Donut fill (0-100 %):',72));if(v!==null){dn.style.background=`conic-gradient(var(--ac) 0 ${Math.max(0,Math.min(100,+v||0))}%,var(--cd) 0)`;commit()}}
 else alert('Select a progress bar, a chart bar or a donut, then tap Set value.');
};
const tbl=()=>{if(!selOK())return null;const t=sel.closest('table')||sel.querySelector('table');if(!t)alert('Select a table (or a cell in it) first.');return t};
$('#trp').onclick=()=>{const t=tbl();if(!t)return;const r=sel.closest('tr')||t.rows[t.rows.length-1],n=r.cloneNode(true);[...n.cells].forEach(c=>{c.textContent='New';c.setAttribute('contenteditable','true')});r.after(n);commit()};
$('#trm').onclick=()=>{const t=tbl();if(!t||t.rows.length<2)return;(sel.closest('tr')||t.rows[t.rows.length-1]).remove();sel=t;commit()};
$('#tcp').onclick=()=>{const t=tbl();if(!t)return;const ci=sel.closest('td,th')?sel.closest('td,th').cellIndex:-1;[...t.rows].forEach(r=>{const b=r.cells[ci<0?r.cells.length-1:ci],c=document.createElement(b.tagName);c.textContent='New';c.setAttribute('contenteditable','true');b.after(c)});commit()};
$('#tcm').onclick=()=>{const t=tbl();if(!t||t.rows[0].cells.length<2)return;const ci=sel.closest('td,th')?sel.closest('td,th').cellIndex:t.rows[0].cells.length-1;[...t.rows].forEach(r=>r.cells[ci]&&r.cells[ci].remove());sel=t;commit()};
$('#atb').onclick=()=>addfx('<div class="fx" style="left:120px;top:160px;width:720px"><table class="tbl"><tr><th>Name</th><th>Value</th></tr><tr><td>Item one</td><td>10</td></tr><tr><td>Item two</td><td>20</td></tr><tr><td>Item three</td><td>30</td></tr></table></div>');
$('#apg').onclick=()=>addfx('<div class="fx" style="left:200px;top:230px;width:520px"><div class="pg"><i style="width:60%"></i></div></div>');
$('#adn').onclick=()=>addfx('<div class="fx" style="left:380px;top:150px;width:200px;height:200px"><div class="donut" style="width:100%;height:100%;background:conic-gradient(var(--ac) 0 72%,var(--cd) 0)"></div></div>');
$('#abr').onclick=()=>addfx('<div class="fx" style="left:180px;top:120px;width:600px;height:300px"><div class="bars" style="height:100%"><div style="height:35%">20</div><div style="height:55%">35</div><div style="height:75%">50</div><div style="height:100%">70</div></div></div>');
$('#ali').onclick=()=>addfx('<div class="fx" style="left:200px;top:180px;width:520px"><ul contenteditable="true"><li>First point</li><li>Second point</li><li>Third point</li></ul></div>');
/* ===== slide colours ===== */
const CV={};
const setVars=(h,fn)=>{const d=document.createElement('div');d.innerHTML=h;const r=d.querySelector('.s');if(r)fn(r);return d.innerHTML};
const cvApply=r=>{if(CV.a)r.style.setProperty('--ac',CV.a);if(CV.b)r.style.setProperty('--ac2',CV.b);if(CV.t)r.style.color=CV.t};
[['#ca','a'],['#cb','b'],['#ct','t']].forEach(([id,k])=>$(id).oninput=e=>{CV[k]=e.target.value;const r=$('#frame .s');if(r){cvApply(r);commit()}});
$('#cap').onclick=()=>{if(!Object.keys(CV).length)return alert('Pick an accent, accent 2 or text colour first.');deck.slides=deck.slides.map(s=>({...s,h:setVars(s.h,cvApply)}));render()};
$('#crs').onclick=()=>{const r=$('#frame .s');if(!r)return;['--ac','--ac2'].forEach(p=>r.style.removeProperty(p));r.style.removeProperty('color');r.style.removeProperty('background');r.style.removeProperty('filter');commit()};
const SWC=['#ffffff','#000000','#ef4444','#f59e0b','#facc15','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899'];
$('#sws').innerHTML=SWC.map(c=>`<button class="btn sw" data-c2="${c}" aria-label="Colour ${c}" style="background:${c}"></button>`).join('');
$('#sws').onclick=e=>{const b=e.target.closest('[data-c2]');if(!b)return;const c=b.dataset.c2;
 if(hasTxt())document.execCommand('foreColor',false,c);else{const t=tgt();if(!t)return;if(t.dataset.shape)t.style.color=c;else{t.style.filter='none';t.style.background=c}}commit()};
/* ===== 28 themes, per-slide theme ===== */
const XT=[
['sunset','Sunset','linear-gradient(135deg,#e42500,#dc2275)','#ffffff','#ffe29f','#ffffff','#ffffff22'],
['forest','Forest','linear-gradient(135deg,#0b3d2e,#1e6f4f)','#f0fff4','#9be564','#ffd166','#ffffff18'],
['lavender','Lavender','#f3ecff','#2a1f4d','#7c4dff','#ff7eb6','#7c4dff14'],
['midnight','Midnight','linear-gradient(135deg,#0a0e27,#1a1f4d)','#eef0ff','#6c8cff','#b388ff','#ffffff14'],
['rose','Rose','linear-gradient(135deg,#ffe4ec,#ffc2d4)','#4a1230','#d6336c','#7048e8','#d6336c14'],
['mint','Mint','#e6fbf3','#0f3d33','#12b886','#228be6','#12b88614'],
['sand','Sand','#f7f1e3','#3a2e1f','#c0702a','#6b8e23','#c0702a14'],
['crimson','Crimson','linear-gradient(135deg,#3a0a12,#8b1c2c)','#fff5f5','#ffa8a8','#ffd43b','#ffffff18'],
['slate','Slate','linear-gradient(135deg,#1e293b,#334155)','#f1f5f9','#38bdf8','#a78bfa','#ffffff14'],
['neon','Neon','#0b0b12','#f5f5ff','#00f5d4','#f15bb5','#ffffff10'],
['coffee','Coffee','linear-gradient(135deg,#3b2a20,#6f4e37)','#fdf6ee','#e6b17e','#f4d9b5','#ffffff16'],
['arctic','Arctic','linear-gradient(135deg,#e8f4fd,#cfe8fb)','#0b2a44','#0077b6','#00b4d8','#0077b614'],
['gold','Gold','linear-gradient(135deg,#1a1a1a,#2b2b2b)','#f8f0d8','#d4af37','#f5d76e','#ffffff12'],
['candy','Candy','linear-gradient(135deg,#ffd6ff,#c8b6ff)','#2b1b4a','#c2185b','#6a5acd','#ff4d9d14'],
['emerald','Emerald','linear-gradient(135deg,#053b2c,#0a7a5a)','#ecfff7','#5eead4','#fde047','#ffffff16'],
['royal','Royal','linear-gradient(135deg,#1b1464,#3b2fa1)','#f3f0ff','#ffd166','#ff8fab','#ffffff16'],
['peach','Peach','linear-gradient(135deg,#fff1e6,#ffd9c0)','#4a2412','#ff6b35','#e63946','#ff6b3514'],
['graphite','Graphite','#17181c','#e9e9ee','#8ab4f8','#f28b82','#ffffff10'],
['lime','Lime','#f6ffe0','#1c2b00','#65a30d','#0ea5e9','#65a30d14'],
['ruby','Ruby','linear-gradient(135deg,#1c0510,#5c0f2e)','#fff0f6','#ff6b9a','#ffd6e7','#ffffff14'],
['sky','Sky','linear-gradient(135deg,#0174d9,#007e9f)','#ffffff','#ffe66d','#ffffff','#ffffff22'],
['aurora','Aurora','linear-gradient(135deg,#0f2027,#2c5364)','#eafffb','#5eead4','#a78bfa','#ffffff14'],
['cream','Cream','#fffaf0','#2b2b2b','#e07a5f','#3d405b','#e07a5f14']];
{const st=document.createElement('style');st.textContent=XT.map(t=>`[data-th="${t[0]}"]{--bg:${t[2]};--fg:${t[3]};--ac:${t[4]};--ac2:${t[5]};--cd:${t[6]}}`).join('\n');document.head.appendChild(st);
 XT.forEach(t=>$('#theme').insertAdjacentHTML('beforeend',`<option value="${t[0]}">${t[1]}</option>`));
 $('#sth').innerHTML='<option value="">Slide theme: same as deck</option>'+$('#theme').innerHTML}
$('#sth').onchange=e=>{const v=e.target.value;if(v)deck.slides[cur].th=v;else delete deck.slides[cur].th;render()};
/* ===== footer + slide numbers ===== */
function ft(i){if(i<1||(!deck.num&&!deck.foot))return'';return`<div class="ftr" style="position:absolute;left:0;right:0;bottom:14px;padding:0 44px;display:flex;justify-content:space-between;font:16px system-ui,sans-serif;opacity:.6;pointer-events:none"><span>${xe(deck.foot||'')}</span><span>${deck.num?i+1:''}</span></div>`}
$('#ftb').onclick=async ()=>{const f=(await sfPrompt('Footer text for every slide except the first (empty = none):',deck.foot||''));if(f===null)return;deck.foot=f.trim();deck.num=(await sfConfirm('Show slide numbers? (OK = yes, Cancel = no)'));render()};
