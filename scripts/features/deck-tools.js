/* Deck tools: contrast, colour-blind preview, slide labels, visited-slide history, slide timing, picture descriptions, compression,
   accessibility check, chart from pasted data, backups and design polish. Everything runs on this device. */
(()=>{
const box=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const T=window.sfDeckTools={
 $:s=>document.querySelector(s),box,
 esc:s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
 toast:m=>{if(window.sfToast)window.sfToast(m);else{const s=document.getElementById('stat');if(s)s.textContent=m}},
 undoPoint:()=>{try{_fc();hpush()}catch(e){}},
 slideTexts:i=>[...box((deck.slides[i]||{}).h||'').querySelectorAll('h1,h2,h3,h4,p,li,td,th')].map(e=>e.textContent.trim()).filter(Boolean),
 slideTitle:i=>{const h=box((deck.slides[i]||{}).h||'').querySelector('h1,h2,h3');return(h?h.textContent:T.slideTexts(i)[0]||'').replace(/\s+/g,' ').trim().slice(0,60)},
 button:(id,label,run,title)=>{const host=document.getElementById('t2')||document.getElementById('tools');if(!host||document.getElementById(id))return;const b=document.createElement('button');b.type='button';b.className='btn';b.id=id;b.textContent=label;if(title)b.title=title;b.onclick=run;host.appendChild(b)}
};
})();
(()=>{
const $=s=>document.querySelector(s),t2=document.getElementById('t2')||$('#tools');
if(!t2||$('#sfxdlg'))return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const B=(l,f,tt)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;if(tt)b.title=tt;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const dlg=document.createElement('dialog');dlg.id='sfxdlg';document.body.appendChild(dlg);
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const show=h=>{dlg.innerHTML=h+'<div class="rw"><button class="btn" id="sfxc">Close</button></div>';$('#sfxc').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal()};
const fmt=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
/* ---- 1. Contrast checker (WCAG AA) ---- */
const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
const rgb=c=>{probe.style.color='';probe.style.color=c;const m=getComputedStyle(probe).color.match(/[\d.]+/g)||[0,0,0];return m.slice(0,4).map(Number)};
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function bgOf(el){for(let e=el;e&&e!==document.body;e=e.parentElement){const cs=getComputedStyle(e),c=rgb(cs.backgroundColor);if(c[3]===undefined||c[3]>.5)if(cs.backgroundColor!=='rgba(0, 0, 0, 0)')return c.slice(0,3);
 const g=cs.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/i);if(g&&/gradient/.test(cs.backgroundImage))return rgb(g[0]).slice(0,3);if(e.classList.contains('slide'))break}return[255,255,255]}
function scan(){const out=[];document.querySelectorAll('#frame .slide *').forEach(el=>{if(el.closest('svg')||el.closest('.ftr'))return;
 if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const cs=getComputedStyle(el),fg=rgb(cs.color).slice(0,3),bg=bgOf(el),r=ratio(fg,bg),px=parseFloat(cs.fontSize),big=px>=24||(px>=18.66&&+cs.fontWeight>=700),need=big?3:4.5;
 if(r<need)out.push({el,r,need,fg,bg,txt:el.textContent.trim().slice(0,40)})});return out}
function contrast(){const l=scan();
 show('<h3>Contrast check · slide '+(cur+1)+'</h3>'+(l.length?'<table><tr><th>Text</th><th>Ratio</th><th>Needs</th></tr>'+l.map(x=>`<tr><td><span class="sw2" style="background:rgb(${x.fg})"></span>${esc(x.txt)}</td><td>${x.r.toFixed(2)}</td><td>${x.need}:1</td></tr>`).join('')+'</table><div class="rw"><button class="btn p" id="sfxf">Auto-fix all</button></div>':'<p>Every text item on this slide meets WCAG AA.</p>'));
 const f=$('#sfxf');if(f)f.onclick=()=>{l.forEach(x=>{x.el.style.color=ratio([255,255,255],x.bg)>=ratio([0,0,0],x.bg)?'#ffffff':'#111111'});commit();dlg.close()}}
B('Contrast check',contrast,'Find low-contrast text on this slide and fix it');
/* ---- 2. Colour-blind preview ---- */
const cb=document.createElement('select');cb.className='btn';cb.id='sf_cb_preview';cb.name='sf_cb_preview';cb.setAttribute('autocomplete','off');cb.setAttribute('aria-label','Colour-blind preview');
cb.innerHTML='<option value="">Vision: normal</option><option value="url(#sfcb-p)">Protanopia (red-blind)</option><option value="url(#sfcb-d)">Deuteranopia (green-blind)</option><option value="url(#sfcb-t)">Tritanopia (blue-blind)</option><option value="grayscale(1)">Greyscale</option>';
cb.onchange=()=>{$('#frame').style.filter=cb.value};t2.appendChild(cb);
/* ---- 3. Slide colour labels ---- */
const LB=['','#e5484d','#f5a524','#f2d100','#30a46c','#2d5bff','#8e4ec6'];
function deco(){document.querySelectorAll('#side .item').forEach(it=>{if(it.querySelector('.sflb'))return;const c=deck.slides[+it.dataset.i]&&deck.slides[+it.dataset.i].lb;if(c){const d=document.createElement('i');d.className='sflb';d.style.background=c;it.appendChild(d)}})}
new MutationObserver(deco).observe($('#side'),{childList:true});deco();
B('● Label slide',()=>{const s=deck.slides[cur];s.lb=LB[(LB.indexOf(s.lb||'')+1)%LB.length];render()},'Cycle a colour label on this slide (shown on its thumbnail)');
B('Go to next labelled',()=>{const n=deck.slides.length;for(let k=1;k<=n;k++){const i=(cur+k)%n;if(deck.slides[i].lb){go(i);return}}},'Jump to the next slide that has a colour label');
/* ---- 4. Back / forward through visited slides ---- */
let hist=[cur],hi=0,nav=false,last=cur;
function _trackHist(){if(cur!==last){last=cur;if(nav){nav=false;return}hist=hist.slice(0,hi+1);hist.push(cur);hi=hist.length-1}}
['go','render'].forEach(fn=>{try{const o=window[fn];if(typeof o==='function'&&!o.__sfnlh){window[fn]=function(){const r=o.apply(this,arguments);_trackHist();return r};window[fn].__sfnlh=1}}catch(_){}});
const hgo=d=>{const j=hi+d;if(j<0||j>=hist.length)return;hi=j;nav=true;go(hist[j])};
B('◀ Back',()=>hgo(-1),'Previously viewed slide (Alt+←)');B('Fwd ▶',()=>hgo(1),'Next viewed slide (Alt+→)');
addEventListener('keydown',e=>{if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!$('#pres').classList.contains('on')){e.preventDefault();hgo(e.key==='ArrowLeft'?-1:1)}});
/* ---- 5. Rehearsal timer with per-slide timings ---- */
let R=null,rt=0;const rh=$('#sfrh');
const words=i=>(deck.slides[i].n||'').split(/\s+/).filter(Boolean).length;
const where=()=>$('#pres').classList.contains('on')?pi:cur;
function rtick(){if(!R)return;const now=Date.now(),w=where();if(w!==R.at){R.t[R.at]=(R.t[R.at]||0)+(now-R.s)/1000;R.at=w;R.s=now}
 $('#sfrt').textContent=fmt((now-R.t0)/1000);$('#sfrs').textContent='slide '+(w+1)}
function rfin(){if(!R)return;clearInterval(rt);rt=0;const now=Date.now();R.t[R.at]=(R.t[R.at]||0)+(now-R.s)/1000;const t=R.t,tot=(now-R.t0)/1000,mx=Math.max(1,...Object.values(t));R=null;rh.classList.remove('on');
 const rows=deck.slides.map((s,i)=>{const a=t[i]||0,p=words(i)/130*60;return`<tr><td>${i+1}</td><td>${fmt(a)}</td><td>${p?fmt(p):'–'}</td><td style="width:40%"><div class="bar2" style="width:${a/mx*100}%"></div></td></tr>`}).join('');
 const est=deck.slides.reduce((a,_,i)=>a+words(i)/130*60,0);
 show('<h3>Rehearsal results</h3><p>Total <b>'+fmt(tot)+'</b>'+(est?' · notes suggest about '+fmt(est)+' at 130 words/min':'')+'</p><table><tr><th>#</th><th>Actual</th><th>By notes</th><th></th></tr>'+rows+'</table>')}
B('⏺ Time each slide',()=>{if(R){rfin();return}R={t0:Date.now(),s:Date.now(),at:where(),t:{}};rh.classList.add('on');rtick();rt=setInterval(rtick,250)},'Time yourself per slide; start presenting (F5) and click through');
$('#sfrx').onclick=rfin;
})();

(()=>{
const $=s=>document.querySelector(s),t2=$('#t2')||$('#tools'),dlg=$('#sfxdlg');
if(!t2||!dlg)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const B=(l,f,tt)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;if(tt)b.title=tt;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b)};
const show=h=>{dlg.innerHTML=h+'<div class="rw"><button class="btn" id="sfxc">Close</button></div>';$('#sfxc').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal()};
const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
const size=()=>{const t=window.__sfSaved;if(t)return t.length;try{return JSON.stringify(deck).length}catch(e){return 0}};
const parse=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const imgs=()=>{const o=[];deck.slides.forEach((s,i)=>parse(s.h).querySelectorAll('img').forEach((im,j)=>o.push({i,j,src:im.getAttribute('src')||'',alt:im.getAttribute('alt')||''})));return o};
/* Alt-text editor: every picture in the deck in one list */
function alts(){const l=imgs();
 show('<h3>Picture descriptions</h3>'+(l.length?'<p style="font-size:12px;opacity:.7">Screen readers read these aloud. '+l.filter(x=>!x.alt).length+' of '+l.length+' are empty.</p>'+l.map((x,k)=>`<div class="rw"><img src="${esc(x.src)}" style="width:64px;height:40px;object-fit:cover;border-radius:6px"><span>Slide ${x.i+1}</span><input data-k="${k}" value="${esc(x.alt)}" placeholder="Describe this picture" style="flex:1;min-width:140px;padding:6px;border:1px solid var(--ul);border-radius:6px;background:var(--ui)"></div>`).join('')+'<div class="rw"><button class="btn p" id="sfas">Save descriptions</button></div>':'<p>No pictures in this deck.</p>'));
 const b=$('#sfas');if(b)b.onclick=()=>{const v=[...dlg.querySelectorAll('input[data-k]')].map(e=>e.value.trim()),by={};l.forEach((x,k)=>{(by[x.i]=by[x.i]||[])[x.j]=v[k]});
  Object.keys(by).forEach(i=>{const d=parse(deck.slides[i].h);d.querySelectorAll('img').forEach((im,j)=>{if(by[i][j]!==undefined)im.setAttribute('alt',by[i][j])});deck.slides[i].h=d.innerHTML});dlg.close();render()}}
B('Picture descriptions',alts,'Edit alt text for every picture in the deck');
/* Compress pictures: shrink big embedded images so the deck saves and exports smaller */
const load=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src});
async function shrink(src,max){const im=await load(src),k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
 const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);const x=c.getContext('2d');
 x.drawImage(im,0,0,c.width,c.height);let alpha=false;try{const p=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<p.length;i+=64)if(p[i]<250){alpha=true;break}}catch(e){return src}
 const out=alpha?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.82);return out.length<src.length?out:src}
async function compress(){const before=size(),l=imgs().filter(x=>/^data:image\//.test(x.src)&&x.src.length>150000);
 if(!l.length){show('<h3>Compress pictures</h3><p>Deck size: <b>'+kb(before)+'</b>. No large embedded pictures to shrink.</p>');return}
 show('<h3>Compress pictures</h3><p>Shrinking '+l.length+' picture'+(l.length>1?'s':'')+'…</p>');
 for(const s of deck.slides){const d=parse(s.h);let ch=false;for(const im of d.querySelectorAll('img')){const u=im.getAttribute('src')||'';if(/^data:image\//.test(u)&&u.length>150000){try{const n=await shrink(u,1600);if(n!==u){im.setAttribute('src',n);ch=true}}catch(e){}}}if(ch)s.h=d.innerHTML}
 render();show('<h3>Compress pictures</h3><p>Deck size: <b>'+kb(before)+'</b> → <b>'+kb(size())+'</b>. Use Undo if the quality looks too low.</p>')}
B('Compress pictures',compress,'Shrink large embedded pictures (max 1600 px)');
/* Live deck size in the tab title area */
const chip=document.createElement('span');chip.style.cssText='font-size:12px;opacity:.65;padding:0 6px;white-space:nowrap';chip.title='Approximate size of the saved deck';t2.appendChild(chip);
let _szT=0,_szD=0;
function updSizeChip(){try{if(deck.ts===_szT)return;_szT=deck.ts;chip.textContent=deck.slides.length+' slides · '+kb(size())}catch(e){}}
try{const _s=window.save;if(typeof _s==='function'){window.save=function(){const r=_s.apply(this,arguments);clearTimeout(_szD);_szD=setTimeout(updSizeChip,300);return r}}}catch(_){}
setTimeout(updSizeChip,500);
})();

/* ---- Accessibility check: picture descriptions, contrast, missing titles ---- */
(()=>{try{
const B=window.sfDeckTools;
const $=B.$,esc=B.esc;
const frame=$('#frame');if(!frame)return;
/* ----- colour maths ----- */
const rgbOf=s=>{const m=String(s).match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\s*\)/i);if(!m)return null;let a=m[4]==null?1:(/%/.test(m[4])?parseFloat(m[4])/100:parseFloat(m[4]));return{r:+m[1],g:+m[2],b:+m[3],a}};
const lum=c=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const ratio=(a,b)=>{const x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return(hi+.05)/(lo+.05)};
const bgStops=el=>{for(let e=el;e&&e.nodeType===1;e=e.parentElement){const cs=getComputedStyle(e);const bi=cs.backgroundImage;if(bi&&bi!=='none'){const st=[...bi.matchAll(/rgba?\([^)]*\)/g)].map(m=>rgbOf(m[0])).filter(c=>c&&c.a>.5);if(st.length)return st}
  const bc=rgbOf(cs.backgroundColor);if(bc&&bc.a>.5)return[bc]}return null};
/* ----- scan the whole deck ----- */
const host=()=>{const live=frame.querySelector('.slide');const h=live?live.cloneNode(false):document.createElement('div');h.removeAttribute('id');h.classList.add('sf-b5-ghost');h.style.cssText=(live?live.style.cssText:'')+';position:absolute;left:-99999px;top:0;pointer-events:none;visibility:hidden';
 if(live){h.style.width=live.offsetWidth+'px';h.style.height=live.offsetHeight+'px'}return h};
const scan=()=>{try{if(typeof _fc==='function')_fc()}catch(e){}
 const out={alt:[],low:[],notitle:[],n:deck.slides.length};
 const g=host();frame.appendChild(g);
 try{deck.slides.forEach((s,i)=>{const th=s.th;if(th)g.dataset.th=th;else delete g.dataset.th;
   g.innerHTML=s.h;
   g.querySelectorAll('img').forEach((im,k)=>{const alt=(im.getAttribute('alt')||'').trim();if(!alt&&im.getAttribute('role')!=='presentation')out.alt.push({i,k,src:im.getAttribute('src')||''})});
   const all=[...g.querySelectorAll('*')];
   all.forEach((el,idx)=>{if(el.closest('svg,style,script,.ftr'))return;if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
    const cs=getComputedStyle(el),fg=rgbOf(cs.color);if(!fg||fg.a<.2)return;const bgs=bgStops(el);if(!bgs)return;
    const worst=Math.min(...bgs.map(b=>ratio(fg,b)));const px=parseFloat(cs.fontSize)||16,bold=(parseInt(cs.fontWeight,10)||400)>=700,large=px>=24||(px>=18.6&&bold);const need=large?3:4.5;
    if(worst<need)out.low.push({i,idx,ratio:Math.round(worst*10)/10,need,text:(el.textContent||'').trim().slice(0,40),bgs})});
   const hasT=g.querySelector('h1,h2,h3');if(i>0&&!hasT&&B.slideTexts(i).length)out.notitle.push(i)})}
 finally{g.remove()}
 return out};
B.a11yScan=scan;
/* ----- fixes ----- */
const setHtml=(i,h)=>{deck.slides[i].h=h};
const applyAlt=(items)=>{B.undoPoint();const by={};items.forEach(it=>{(by[it.i]=by[it.i]||[]).push(it)});
 Object.keys(by).forEach(i=>{const d=B.box(deck.slides[i].h),ims=[...d.querySelectorAll('img')];by[i].forEach(it=>{const im=ims[it.k];if(im&&it.alt)im.setAttribute('alt',it.alt.slice(0,160))});setHtml(+i,d.innerHTML)});
 if(typeof render==='function')render()};
const fixContrast=(rows)=>{B.undoPoint();const by={};rows.forEach(r=>{(by[r.i]=by[r.i]||[]).push(r)});
 Object.keys(by).forEach(i=>{const d=B.box(deck.slides[i].h),all=[...d.querySelectorAll('*')];by[i].forEach(r=>{const el=all[r.idx];if(!el)return;
  const dark={r:0,g:0,b:0,a:1},light={r:255,g:255,b:255,a:1};const sd=Math.min(...r.bgs.map(b=>ratio(dark,b))),sl=Math.min(...r.bgs.map(b=>ratio(light,b)));
  el.style.color=sd>=sl?'#111111':'#ffffff'});setHtml(+i,d.innerHTML)});
 if(typeof render==='function')render()};
/* ----- dialog ----- */
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-a11y';dlg.style.width='min(96vw,680px)';dlg.setAttribute('aria-label','Accessibility check');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const goTo=i=>{dlg.close();const it=document.querySelectorAll('#side .item')[i];if(it)it.click()};
let R=null,ALT=null;
const section=(h,n,body)=>'<h4 style="margin:14px 0 6px;font-size:14px">'+h+' <span style="opacity:.6;font-weight:400">('+n+')</span></h4>'+body;
const draw=()=>{R=R||scan();ALT=ALT||R.alt.map(it=>Object.assign({alt:''},it));
 let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\u267F Accessibility check</h3><button class="btn" id="a1x">Close</button></div><p class="h" style="margin:6px 0 4px">Checks pictures without descriptions, hard-to-read text colours and slides with no title, across '+R.n+' slides.</p>';
 const total=R.alt.length+R.low.length+R.notitle.length;
 if(!total)h+='<div class="pxc"><b>All clear.</b> No problems found.</div>';
 /* alt text */
 let ab='';if(R.alt.length){if(ALT.length){ab=ALT.map((it,n)=>'<div class="pxr"><img alt="" src="'+esc(it.src)+'" style="width:54px;height:40px;object-fit:cover;border-radius:6px;flex:none"><span><small>Slide '+(it.i+1)+'</small><input data-n="'+n+'" value="'+esc(it.alt)+'" maxlength="160" placeholder="Describe this picture (leave empty if decorative)" style="width:100%;padding:5px 8px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:inherit"></span></div>').join('')+'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button class="btn p" id="a1ap">Apply descriptions</button></div>'}}
 else ab='<p class="h">Every picture has a description.</p>';
 h+=section('Pictures without descriptions',R.alt.length,ab);
 /* contrast */
 let cb='';if(R.low.length){cb=R.low.slice(0,8).map(r=>'<div class="pxr"><span><small>Slide '+(r.i+1)+' \u00B7 contrast '+r.ratio+':1 (needs '+r.need+':1)</small>'+esc(r.text)+'</span><button class="btn" data-go="'+r.i+'">Go</button></div>').join('')+(R.low.length>8?'<p class="h">...and '+(R.low.length-8)+' more</p>':'')+'<div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn p" id="a1fx">Fix all contrast</button></div>'}else cb='<p class="h">Text colours are easy to read.</p>';
 h+=section('Hard-to-read text',R.low.length,cb);
 /* titles */
 let tb=R.notitle.length?R.notitle.slice(0,10).map(i=>'<div class="pxr"><span>Slide '+(i+1)+' has no title</span><button class="btn" data-go="'+i+'">Go</button></div>').join(''):'<p class="h">Every slide has a title.</p>';
 h+=section('Slides without a title',R.notitle.length,tb);
 h+='<div style="display:flex;justify-content:space-between;margin-top:14px"><button class="btn" id="a1rs">Scan again</button></div><p class="h" id="a1st" style="margin-top:8px"></p>';
 dlg.innerHTML=h;const st=t=>{const o=dlg.querySelector('#a1st');if(o)o.textContent=t};
 dlg.querySelector('#a1x').onclick=()=>dlg.close();dlg.querySelector('#a1rs').onclick=()=>{R=null;ALT=null;draw()};
 dlg.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goTo(+b.dataset.go));
 const ap=dlg.querySelector('#a1ap');if(ap)ap.onclick=()=>{dlg.querySelectorAll('input[data-n]').forEach(inp=>{ALT[+inp.dataset.n].alt=inp.value.trim()});const ok=ALT.filter(x=>x.alt);if(!ok.length){st('Type at least one description first.');return}applyAlt(ok);B.toast('Added '+ok.length+' picture description'+(ok.length>1?'s':''));R=null;ALT=null;draw()};
 const fx=dlg.querySelector('#a1fx');if(fx)fx.onclick=()=>{fixContrast(R.low);B.toast('Contrast fixed on '+new Set(R.low.map(r=>r.i)).size+' slide(s). Undo works.');R=null;draw()}};
B.openA11y=()=>{R=null;ALT=null;draw();dlg.showModal()};
/* entry points */
const t2=$('#t2');if(t2&&!$('#b5a11yb')){const b=document.createElement('button');b.className='btn';b.id='b5a11yb';b.textContent='\u267F Access';b.title='Check pictures, colours and titles for accessibility';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openA11y();t2.appendChild(b)}
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-3]'))hp.insertAdjacentHTML('beforeend','<table data-b5-3><tr><td>Accessibility check</td><td>Press Access in the toolbar. It lists pictures with no description you can fill in, text that is hard to read against its background (one click fixes it) and slides with no title. Undo reverses any fix</td></tr></table>');
}catch(e){console.error('sf-b5-3',e)}})();

/* ---- Chart from pasted data: a table, a list or a sentence with numbers ---- */
(()=>{try{
const B=window.sfDeckTools;
const $=B.$,esc=B.esc;
const TYPES=[['bar','Columns'],['hbar','Bars'],['line','Line'],['area','Area'],['donut','Donut']];
const S={text:'',type:'bar',title:'',labels:[],values:[],note:'',src:''};
const num=t=>{let s=String(t).trim().replace(/[$\u20AC\u00A3\u20B9\u00A5%]/g,'').replace(/,(?=\d{3}\b)/g,'');const m=s.match(/^(-?\d*\.?\d+)\s*([kKmMbB])?$/);if(!m)return NaN;let v=parseFloat(m[1]);const x=(m[2]||'').toLowerCase();if(x==='k')v*=1e3;else if(x==='m')v*=1e6;else if(x==='b')v*=1e9;return v};
/* offline reader: "Label: 12", "Label, 12", "Label<TAB>12", tables with a header, or "Q1 10, Q2 14" on one line */
const parse=txt=>{txt=String(txt||'').replace(/\r/g,'').trim();if(!txt)return null;const lines=txt.split('\n').map(l=>l.trim()).filter(Boolean);let L=[],V=[];
 const sep=/\t|\s*\|\s*|\s*;\s*|\s*,\s*(?=[^,]*$)|\s*[:=]\s*/;
 if(lines.length>=2){const rows=lines.map(l=>l.split(/\t|\s*\|\s*|\s*;\s*|\s*,\s*/).map(c=>c.trim()).filter(c=>c!==''));
  const ncol=Math.max(...rows.map(r=>r.length));
  if(ncol>=2){let col=-1;for(let c=1;c<ncol&&col<0;c++){const ok=rows.filter(r=>r.length>c&&isFinite(num(r[c]))).length;if(ok>=Math.max(2,rows.length-1))col=c}
   if(col>0){rows.forEach(r=>{if(r.length>col&&isFinite(num(r[col]))&&r[0]){L.push(r[0].slice(0,20));V.push(num(r[col]))}});if(L.length>=2)return{labels:L,values:V,note:ncol>2?'Used the first numeric column.':''}}}
  L=[];V=[];lines.forEach(l=>{const m=l.match(/^(.*?)[\s:=\-\u2013]+(-?[$\u20AC\u00A3\u20B9]?\d[\d,]*\.?\d*\s*[kKmMbB%]?)\s*$/);if(m&&m[1]&&isFinite(num(m[2]))){L.push(m[1].replace(/[:=\-\u2013\s]+$/,'').slice(0,20));V.push(num(m[2]))}});if(L.length>=2)return{labels:L,values:V,note:''}}
 L=[];V=[];{const t=txt.replace(/(\d),(?=\d{3}\b)/g,'$1');const segs=t.split(/\s*(?:,|;|\n|\band\b|\bthen\b)\s*/i).map(x=>x.trim()).filter(Boolean);
  const NUM=/(?<![A-Za-z0-9.])(-?[$\u20AC\u00A3\u20B9]?\d+(?:\.\d+)?\s*[kKmMbB%]?)(?![A-Za-z0-9])/g;
  segs.forEach(seg=>{const ms=[...seg.matchAll(NUM)];if(!ms.length)return;const m=ms[ms.length-1],v=num(m[1]);if(!isFinite(v))return;const before=seg.slice(0,m.index).trim(),after=seg.slice(m.index+m[0].length).trim();let lab='';
   const pm=after.match(/\b(?:in|on|for|during|at|by)\s+(.+)$/i);
   if(pm)lab=pm[1];else if(before&&/[A-Za-z]/.test(before))lab=before.replace(/^(?:we|they|there|it)\s+(?:got|had|were|was|is|made|reached)\s+/i,'');else lab=after;
   lab=lab.replace(/^(?:the|a|an|in|on|of|at|is|was)\s+/i,'').replace(/[\s:=\-\u2013]+$/,'').replace(/\s+(?:is|was|at|of)$/i,'').trim();
   if(lab&&/[A-Za-z0-9]/.test(lab)){L.push(lab.slice(0,20));V.push(v)}})}
 return L.length>=2?{labels:L,values:V,note:'Read from the sentence. Check the labels.'}:null};
const guessType=(L,V)=>{const sum=V.reduce((a,b)=>a+Math.abs(b),0);if(V.length<=6&&V.every(v=>v>=0)&&Math.abs(sum-100)<1.5)return'donut';if(L.some(l=>/^(q[1-4]|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|mon|tue|wed|thu|fri|sat|sun|19\d\d|20\d\d|week|day|month|year)/i.test(l)))return'line';if(L.some(l=>l.length>11)&&V.length>=4)return'hbar';return'bar'};
const headline=(L,V)=>{let hi=0,lo=0;V.forEach((v,i)=>{if(v>V[hi])hi=i;if(v<V[lo])lo=i});return'Highest: '+L[hi]+' ('+V[hi]+')'};
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-chart';dlg.style.width='min(96vw,680px)';dlg.setAttribute('aria-label','Chart from data');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const EX=[['Quarterly sales','Q1 10, Q2 14, Q3 9, Q4 18'],['Market share','Brand A: 45%\nBrand B: 30%\nBrand C: 15%\nOthers: 10%'],['Messy sentence','We got 120 sign-ups in March, 180 in April and 150 in May']];
const preview=()=>{if(S.labels.length<2||typeof window.sfChart!=='function')return'';try{return window.sfChart(S.type,S.labels,S.values,'height:100%')}catch(e){return''}};
const draw=()=>{const has=S.labels.length>=2;
 let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\uD83D\uDCCA Chart from data</h3><button class="btn" id="a7x">Close</button></div><p class="h" style="margin:6px 0 8px">Paste a table, a list or even a sentence with numbers. The reader finds the labels and values for you.</p>'
 +'<textarea id="a7t" rows="5" maxlength="4000" placeholder="e.g. Q1 10, Q2 14, Q3 9, Q4 18" style="width:100%;border:1px solid var(--ul);border-radius:8px;padding:8px;background:var(--ui);color:inherit;resize:vertical;font:13px ui-monospace,monospace">'+esc(S.text)+'</textarea>'
 +'<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;align-items:center"><small class="h">Try:</small>'+EX.map((x,i)=>'<button class="btn" data-ex="'+i+'" style="font-size:12px;padding:4px 10px;border-radius:99px">'+x[0]+'</button>').join('')+'</div>'
 +'<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn p" id="a7r">Read data</button></div>';
 if(S.note)h+='<p class="h" role="status" style="margin:8px 0">'+esc(S.note)+'</p>';
 if(has){h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">'+TYPES.map(t=>'<button class="btn" data-t="'+t[0]+'" style="font-size:12px;padding:4px 10px;border-radius:99px;'+(S.type===t[0]?'outline:2px solid var(--up,#2d5bff)':'')+'">'+t[1]+'</button>').join('')+'</div>'
  +'<div style="height:220px;border:1px solid var(--ul);border-radius:10px;padding:8px;background:#fff;color:#111;overflow:hidden">'+preview()+'</div>'
  +'<label style="display:block;margin:10px 0 4px;font-size:13px">Chart title <input id="a7ti" class="btn" maxlength="80" value="'+esc(S.title)+'" style="width:100%"></label><small class="h">'+S.labels.length+' values: '+esc(S.labels.slice(0,6).join(', '))+(S.labels.length>6?'...':'')+'</small>'
  +'<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px"><button class="btn" id="a7s">Add to this slide</button><button class="btn p" id="a7n">New chart slide</button></div>'}
 dlg.innerHTML=h;const q=s=>dlg.querySelector(s);q('#a7x').onclick=()=>dlg.close();
 const t=q('#a7t');t.oninput=()=>{S.text=t.value};
 dlg.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{S.text=EX[+b.dataset.ex][1];S.note='';S.labels=[];draw()});
 const take=(r,type,title)=>{S.labels=r.labels.slice(0,12);S.values=r.values.slice(0,12);S.type=type||guessType(S.labels,S.values);S.title=title||headline(S.labels,S.values);S.note=(r.note||'')+(r.labels.length>12?' Only the first 12 values are used.':'')};
 q('#a7r').onclick=()=>{S.text=t.value;const r=parse(S.text);if(!r){S.labels=[];S.note='Could not find two or more labelled numbers. Try "Label: value" on each line.';draw();return}take(r);draw()};
 dlg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.type=b.dataset.t;draw()});
 const ti=q('#a7ti');if(ti)ti.oninput=()=>{S.title=ti.value};
 const put=slide=>{let html='';try{html=window.sfChart(S.type,S.labels,S.values,'height:100%')}catch(e){}if(!html){S.note='That data could not be charted.';draw();return}
  B.undoPoint();dlg.close();const box=t=>'<div class="fx" style="left:'+(slide?'200px;top:130px;width:560px;height:320px':'70px;top:130px;width:820px;height:360px')+'">'+html+'</div>';
  if(slide){addfx(box())}else{deck.slides.splice(cur+1,0,{h:'<div class="s"><h2>'+esc(S.title||'Chart')+'</h2></div>'+box()});go(cur+1);save()}B.toast('Chart added. Double-click it to edit the data.')};
 const bs=q('#a7s');if(bs)bs.onclick=()=>put(true);const bn=q('#a7n');if(bn)bn.onclick=()=>put(false)};
B.openChart=()=>{draw();dlg.showModal()};
B.parseChartData=parse;
const t2=$('#t2');if(t2&&!$('#b5chtb')){const b=document.createElement('button');b.className='btn';b.id='b5chtb';b.textContent='\uD83D\uDCCA Chart';b.title='Make a chart from pasted data or a sentence';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openChart();t2.appendChild(b)}
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-7]'))hp.insertAdjacentHTML('beforeend','<table data-b5-7><tr><td>Chart from data</td><td>Press Chart, paste a table, a list or a sentence with numbers, and choose Read data. It picks a chart type you can change. Add it to this slide or as a new chart slide</td></tr></table>');
}catch(e){console.error('sf-b5-7',e)}})();

/* ---- Backups: up to 10 rolling copies in this browser (every minute while you edit, and when the window is hidden) ---- */
(function(){try{
 var DB='slidebeta-backups',MAX=10,last='',lastT=0;
 function db(){return new Promise(function(ok,no){try{var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore('b',{keyPath:'t'})};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}catch(e){no(e)}})}
 function all(){return db().then(function(d){return new Promise(function(ok,no){var q=d.transaction('b').objectStore('b').getAll();q.onsuccess=function(){d.close();ok((q.result||[]).sort(function(a,b){return b.t-a.t}))};q.onerror=function(){d.close();no(q.error)}})})}
 function put(rec){return db().then(function(d){return new Promise(function(ok,no){var x=d.transaction('b','readwrite'),st=x.objectStore('b');st.put(rec);
  var q=st.getAllKeys();q.onsuccess=function(){var k=(q.result||[]).sort(function(a,b){return a-b});while(k.length>MAX)st.delete(k.shift())};
  x.oncomplete=function(){d.close();ok()};x.onerror=x.onabort=function(){d.close();no(x.error)}})})}
 function snapNow(force,tag){
  var t=window.__sfSaved;if(typeof t!=='string'||!t)return Promise.resolve(false);
  if(!force&&(t===last||Date.now()-lastT<55000))return Promise.resolve(false);
  var n=0,nm='';try{var j=JSON.parse(t);n=(j.slides||[]).length;nm=String(j.name||'')}catch(e){return Promise.resolve(false)}
  if(n<1)return Promise.resolve(false);
  last=t;lastT=Date.now();
  return put({t:Date.now(),name:nm,n:n,tag:tag||'',json:t}).then(function(){return true}).catch(function(){return false})}
 function restore(rec){
  return snapNow(true,'before restore').then(function(){
   var d=JSON.parse(rec.json);deck=d;cur=0;
   try{render();go(0)}catch(e){}
   try{flushSave()}catch(e){}
   last=rec.json;lastT=Date.now()})}
 function fmt(t){var d=new Date(t);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}
 function open(){
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>Backups</h3><p style="margin:0 0 8px;opacity:.8">Up to '+MAX+' automatic copies of your deck, stored only in this browser.</p><div class="bk-l" style="overflow:auto;max-height:50vh"></div><div style="text-align:right;margin-top:10px"><button class="btn bk-n">Back up now</button> <button class="btn bk-x">Close</button></div>';
  var L=dlg.querySelector('.bk-l');
  function draw(){all().then(function(a){L.innerHTML='';if(!a.length){L.innerHTML='<p style="opacity:.7">No backups yet. One is made about a minute after you start editing.</p>';return}
   a.forEach(function(r){var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--ul)';
    var tx=document.createElement('span');tx.textContent=fmt(r.t)+' \u00B7 '+(r.name||'Untitled')+' \u00B7 '+r.n+' slide'+(r.n===1?'':'s')+' \u00B7 '+Math.round(r.json.length/1024)+' KB'+(r.tag?' ('+r.tag+')':'');
    var b=document.createElement('button');b.className='btn';b.textContent='Restore';
    b.onclick=async function(){if(!(await sfConfirm('Replace the open deck with this backup? Your current deck is backed up first.')))return;b.disabled=true;restore(r).then(function(){dlg.close()})};
    row.append(tx,b);L.appendChild(row)})}).catch(function(){L.textContent='Backups are not available in this browser.'})}
  dlg.querySelector('.bk-n').onclick=function(){snapNow(true,'manual').then(draw)};
  dlg.querySelector('.bk-x').onclick=function(){dlg.close()};dlg.onclose=function(){dlg.remove()};
  document.body.appendChild(dlg);dlg.showModal();draw()}
 window.sfBackupNow=function(tag){return snapNow(true,tag)};
 /* periodic + on hide */
 setInterval(function(){snapNow(false)},20000);
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')snapNow(false)});
 /* button */
 window.sfDeckTools.button('sfbkp','Backups',open,'Restore one of the last 10 automatic copies');
 window.sfBackups={now:function(tag){try{flushSave()}catch(e){}return snapNow(true,tag)},open:open,list:all,restore:restore};
 /* offer recovery if the deck came back as a brand-new default deck but backups exist */
 setTimeout(function(){try{
  if(deck&&!deck.ts)all().then(function(a){
   if(!a.length)return;var r=a[0];
   var bar=document.createElement('div');bar.setAttribute('role','alert');
   bar.style.cssText='position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:99999;padding:8px 12px;border-radius:10px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--up,#2d5bff);font:13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);display:flex;gap:8px;align-items:center;justify-content:space-between';
   var t=document.createElement('span');t.textContent='Found a backup from '+fmt(r.t)+' ('+r.n+' slides, "'+(r.name||'Untitled')+'"). Restore it?';
   var y=document.createElement('button');y.className='btn';y.textContent='Restore';y.onclick=function(){restore(r).then(function(){bar.remove()})};
   var x=document.createElement('button');x.className='btn';x.textContent='No';x.onclick=function(){bar.remove()};
   var w=document.createElement('span');w.style.cssText='display:flex;gap:6px;flex:none';w.append(y,x);bar.append(t,w);document.body.appendChild(bar);setTimeout(function(){bar.remove()},30000)}).catch(function(){})
 }catch(e){}},2500);
}catch(e){}})();

/* ---- Design Polish: contrast, tiny text, text off the slide and overlapping text, checked on this device ---- */
(function(){try{
 var MINPX=14,FIXPX=16;
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rgba(c){if(!c)return null;var m=c.match(/rgba?\(([^)]+)\)/);if(m){var p=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3&&isFinite(p[3])?p[3]:1}}
  m=c.match(/color\(srgb ([^)]+)\)/);if(m){var q=m[1].split(/[ \/]+/).map(parseFloat);return{r:q[0]*255,g:q[1]*255,b:q[2]*255,a:q.length>3&&isFinite(q[3])?q[3]:1}}return null}
 function lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)}
 function ratio(a,b){var x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return(hi+0.05)/(lo+0.05)}
 function blend(f,b){var a=f.a;return{r:f.r*a+b.r*(1-a),g:f.g*a+b.g*(1-a),b:f.b*a+b.b*(1-a),a:1}}
 function bgOf(el,root){
  /* returns a list of possible background colours behind el (several for gradients) */
  for(var n=el;n;n=n.parentElement){var cs=getComputedStyle(n),bi=cs.backgroundImage,c=rgba(cs.backgroundColor);
   if(bi&&bi!=='none'){var g=(bi.match(/rgba?\([^)]+\)/g)||[]).map(rgba).filter(Boolean).filter(function(x){return x.a>=.5});if(g.length)return g;return null}
   if(c&&c.a>=.5)return[{r:c.r,g:c.g,b:c.b,a:1}];
   if(n===root)break}
  return[{r:255,g:255,b:255,a:1}]}
 function opac(el,root){var o=1;for(var n=el;n;n=n.parentElement){o*=parseFloat(getComputedStyle(n).opacity)||0;if(n===root)break}return o}
 function ownText(el){for(var i=0;i<el.childNodes.length;i++){var c=el.childNodes[i];if(c.nodeType===3&&c.nodeValue.replace(/\s+/g,'')!=='')return true}return false}
 function shorten(t){t=t.replace(/\s+/g,' ').trim();return t.length>28?t.slice(0,27)+'\u2026':t}
 var box=null;
 function stage(){if(!box){box=document.createElement('div');box.setAttribute('aria-hidden','true');box.style.cssText='position:fixed;left:-12000px;top:0;width:960px;height:540px;pointer-events:none;visibility:hidden';document.body.appendChild(box)}return box}
 function scanSlide(s){
  var res=[],b=stage(),at='';try{if(typeof sa==='function')at=sa(s)}catch(e){}
  b.innerHTML='<div class="slide"'+at+'>'+s.h+'</div>';
  var sl=b.firstElementChild,all=sl.querySelectorAll('*'),sr=sl.getBoundingClientRect(),texts=[];
  b.style.visibility='visible';
  for(var i=0;i<all.length&&res.length<14;i++){var el=all[i];
   if(el.closest('svg')||el.closest('.chart')||!ownText(el))continue;
   var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;
   var r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;
   var name=shorten(el.textContent||''),fs=parseFloat(cs.fontSize)||0,fw=parseInt(cs.fontWeight)||400;
   texts.push({el:el,r:r,name:name,i:i});
   /* contrast */
   var fg=rgba(cs.color),bgs=bgOf(el,sl);
   if(fg&&bgs){fg.a=(fg.a===undefined?1:fg.a)*opac(el,sl);
    var worst=21,bestW=null;bgs.forEach(function(g){var f=blend(fg,g),q=ratio(f,g);if(q<worst)worst=q});
    var large=fs>=24||(fs>=18.66&&fw>=700),need=large?3:4.5;
    if(worst<need-0.05){
     var dark={r:17,g:17,b:17,a:1},light={r:255,g:255,b:255,a:1},wd=21,wl=21;
     bgs.forEach(function(g){wd=Math.min(wd,ratio(dark,g));wl=Math.min(wl,ratio(light,g))});
     var col=wd>=wl?'#111111':'#ffffff',got=Math.max(wd,wl);
     res.push({k:'contrast',i:i,name:name,msg:'Low contrast ('+worst.toFixed(1)+':1, needs '+need+':1)',fix:got>=need-0.05||got>worst?{prop:'color',val:col}:null})}}
   /* small text */
   if(fs>0&&fs<MINPX)res.push({k:'small',i:i,name:name,msg:'Text is only '+Math.round(fs)+'px',fix:{prop:'font-size',val:FIXPX+'px'}});
   /* off slide */
   if(r.right>sr.right+2||r.bottom>sr.bottom+2||r.left<sr.left-2||r.top<sr.top-2)res.push({k:'off',i:i,name:name,msg:'Runs off the edge of the slide',fix:null})}
  /* overlapping text blocks (neither inside the other) */
  for(var a=0;a<texts.length&&res.length<18;a++)for(var c=a+1;c<texts.length;c++){var A=texts[a],B=texts[c];
   if(A.el.contains(B.el)||B.el.contains(A.el))continue;
   var ox=Math.min(A.r.right,B.r.right)-Math.max(A.r.left,B.r.left),oy=Math.min(A.r.bottom,B.r.bottom)-Math.max(A.r.top,B.r.top);
   if(ox<=4||oy<=4)continue;var sm=Math.min(A.r.width*A.r.height,B.r.width*B.r.height);
   if(sm>0&&ox*oy/sm>.3){res.push({k:'overlap',i:A.i,name:A.name+' / '+B.name,msg:'Two text blocks overlap',fix:null});break}}
  var n=all.length;b.style.visibility='hidden';b.innerHTML='';return{issues:res,count:n}}
 function scanAll(done,prog){
  var out=[],i=0;
  (function step(){var t=Date.now();
   while(i<deck.slides.length&&Date.now()-t<40){var s=deck.slides[i];if(!s.hide){try{var r=scanSlide(s);if(r.issues.length)out.push({si:i,count:r.count,issues:r.issues})}catch(e){}}i++}
   if(prog)prog(i);
   if(i<deck.slides.length)setTimeout(step,0);else done(out)})()}
 function applyFixes(list){
  var fixed=0,prev=deck.slides.map(function(s){return s.h});
  list.forEach(function(g){var s=deck.slides[g.si];if(!s)return;var fx=g.issues.filter(function(x){return x.fix});if(!fx.length)return;
   var d=document.createElement('div');d.innerHTML=s.h;var els=d.querySelectorAll('*');if(els.length!==g.count)return;
   fx.forEach(function(x){var el=els[x.i];if(!el)return;if(x.fix.prop==='color')el.style.setProperty('color',x.fix.val,'important');else el.style.setProperty(x.fix.prop,x.fix.val);fixed++});
   s.h=d.innerHTML});
  return{fixed:fixed,prev:prev}}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(258px + env(safe-area-inset-bottom,0px));z-index:99993;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.25);max-width:92vw';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 var LAB={contrast:'Contrast',small:'Small text',off:'Off the slide',overlap:'Overlap'};
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var dlg=document.createElement('dialog');dlg.className='sfx';dlg.id='sfpolish';
  dlg.innerHTML='<h3>Design Polish</h3><p style="margin:0 0 8px;opacity:.8">Checks contrast, tiny text, text off the slide and overlapping text. It runs on your device and sends nothing anywhere.</p><p class="dp-m" style="margin:0;min-height:1.4em;font-size:13px">Checking\u2026</p><div class="dp-l" style="overflow:auto;max-height:46vh;margin-top:6px"></div><div style="text-align:right;margin-top:10px"><button class="btn dp-f" style="display:none">Fix contrast &amp; tiny text</button> <button class="btn dp-r">Check again</button> <button class="btn dp-x">Close</button></div>';
  var tx=dlg.querySelector('.dp-m'),L=dlg.querySelector('.dp-l'),F=dlg.querySelector('.dp-f'),R=dlg.querySelector('.dp-r'),found=[],gone=false;
  dlg.querySelector('.dp-x').onclick=function(){gone=true;dlg.close()};dlg.onclose=function(){gone=true;dlg.remove()};
  function show(out){
   found=out;L.innerHTML='';var tot={contrast:0,small:0,off:0,overlap:0},fx=0;
   out.forEach(function(g){g.issues.forEach(function(x){tot[x.k]++;if(x.fix)fx++})});
   var n=tot.contrast+tot.small+tot.off+tot.overlap;
   if(!n){tx.textContent='All '+deck.slides.length+' slides look good: no contrast, size, overflow or overlap problems found.';F.style.display='none';return}
   tx.textContent=n+' issue'+(n===1?'':'s')+' on '+out.length+' slide'+(out.length===1?'':'s')+'. '+fx+' can be fixed automatically.';
   F.style.display=fx?'':'none';
   out.forEach(function(g){var h=document.createElement('div');h.style.cssText='display:flex;align-items:center;gap:8px;margin:8px 0 2px';
    var go1=document.createElement('button');go1.className='btn';go1.textContent='Go';go1.style.padding='2px 10px';go1.onclick=function(){dlg.close();try{go(g.si)}catch(e){}};
    var b=document.createElement('b');b.textContent='Slide '+(g.si+1);h.append(b,go1);L.appendChild(h);
    g.issues.forEach(function(x){var p=document.createElement('div');p.style.cssText='font-size:13px;margin:2px 0 2px 6px';p.innerHTML='<small style="opacity:.7">'+esc(LAB[x.k])+'</small> \u00b7 '+esc(x.msg)+(x.name?' <small style="opacity:.7">\u2014 '+esc(x.name)+'</small>':'')+(x.fix?'':'');L.appendChild(p)})})}
  function run(){L.innerHTML='';F.style.display='none';R.disabled=true;tx.textContent='Checking '+deck.slides.length+' slides\u2026';
   scanAll(function(out){R.disabled=false;if(gone)return;show(out)},function(i){if(!gone)tx.textContent='Checking slide '+Math.min(i+1,deck.slides.length)+' of '+deck.slides.length+'\u2026'})}
  R.onclick=run;
  F.onclick=function(){var here=cur,r=applyFixes(found);if(!r.fixed){tx.textContent='Nothing could be fixed automatically.';return}
   try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}
   dlg.close();toast('Fixed '+r.fixed+' thing'+(r.fixed===1?'':'s')+'. Use Design Polish again to check.',function(){r.prev.forEach(function(h,i){if(deck.slides[i])deck.slides[i].h=h});try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}})};
  document.body.appendChild(dlg);dlg.showModal();run()}
 window.sfPolish={open:open,scan:scanSlide,scanAll:scanAll,fix:applyFixes};
 window.sfDeckTools.button('sfdpbtn','Design Polish',open,'Check contrast, text size, overflow and overlaps on every slide');
}catch(e){}})();
