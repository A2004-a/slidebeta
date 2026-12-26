;
/* JS#061 (L13728-13782) */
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
 show('<h3>Contrast check · slide '+(cur+1)+'</h3>'+(l.length?'<table><tr><th>Text</th><th>Ratio</th><th>Needs</th></tr>'+l.map(x=>`<tr><td><span class="sw2" style="background:rgb(${x.fg})"></span>${esc(x.txt)}</td><td>${x.r.toFixed(2)}</td><td>${x.need}:1</td></tr>`).join('')+'</table><div class="rw"><button class="btn p" id="sfxf">Auto-fix all</button></div>':'<p>✔ Every text item on this slide meets WCAG AA.</p>'));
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
;
/* JS#062 (L13783-13816) */
(()=>{
const $=s=>document.querySelector(s),t2=$('#t2')||$('#tools'),dlg=$('#sfxdlg');
if(!t2||!dlg||window.sfMedia)return;window.sfMedia=1;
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
;
/* JS#063 (L13817-13874) */
(()=>{
if(window.sfX)return;const $=s=>document.querySelector(s);
const COL={red:'#e5484d',orange:'#f5a524',yellow:'#f2d100',green:'#30a46c',blue:'#2d5bff',purple:'#8e4ec6',none:''};
const N=()=>deck.slides.length,ok=i=>Number.isInteger(i)&&i>=0&&i<N();
const one=v=>ok(+v-1)?+v-1:-1;
const many=a=>{let v=a.indices!=null?a.indices:a.index;if(v==null||v==='all')return deck.slides.map((_,i)=>i);return(Array.isArray(v)?v:[v]).map(x=>+x-1).filter(ok)};
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const texts=d=>{const o=[],w=document.createTreeWalker(d,4);let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style'))o.push(n);return o};
const txt=s=>P(s.h).textContent.replace(/\s+/g,' ').trim();
const words=s=>txt(s).split(' ').filter(Boolean).length;
const editText=(idx,f)=>{let c=0;idx.forEach(i=>{const d=P(deck.slides[i].h);texts(d).forEach(n=>{const v=f(n.nodeValue,n);if(v!==n.nodeValue){n.nodeValue=v;c++}});deck.slides[i].h=d.innerHTML});return c};
const tc=s=>s.toLowerCase().replace(/(^|[\s\-–—:(])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(A|An|And|As|At|But|By|For|In|Nor|Of|On|Or|The|To|Vs)\b(?!$)/g,(m,w,o)=>o?w.toLowerCase():w);
const click=s=>{const b=$(s);if(b)b.click();return!!b};
const btn=t=>{const b=[...document.querySelectorAll('#t2 .btn')].find(x=>x.textContent===t);if(b)b.click();return!!b};
const A={
 set_label:a=>{const i=one(a.index);if(i<0)return'No such slide';deck.slides[i].lb=COL[a.color]!==undefined?COL[a.color]:a.color||'';render();return`Slide ${i+1} labelled ${a.color||'none'}`},
 label_matching:a=>{const q=String(a.query||'').toLowerCase();if(!q)return'Need a query';let c=0;deck.slides.forEach((s,i)=>{if((txt(s)+' '+(s.n||'')).toLowerCase().includes(q)){s.lb=COL[a.color]!==undefined?COL[a.color]:COL.blue;c++}});render();return`Labelled ${c} slide${c===1?'':'s'} mentioning "${a.query}"`},
 clear_labels:()=>{deck.slides.forEach(s=>delete s.lb);render();return'Cleared all colour labels'},
 hide_slides:a=>{const h=a.hide!==false,l=many(a);l.forEach(i=>{if(h)deck.slides[i].hide=1;else delete deck.slides[i].hide});render();return`${h?'Hid':'Unhid'} ${l.length} slide${l.length===1?'':'s'} in the show`},
 duplicate_slide:a=>{const i=one(a.index);if(i<0)return'No such slide';const n=Math.min(10,Math.max(1,+a.count||1));for(let k=0;k<n;k++)deck.slides.splice(i+1,0,JSON.parse(JSON.stringify(deck.slides[i])));cur=i+1;render();return`Duplicated slide ${i+1} ${n} time${n>1?'s':''}`},
 move_slide:a=>{const f=one(a.from),t=one(a.to);if(f<0||t<0)return'No such slide';const[s]=deck.slides.splice(f,1);deck.slides.splice(t,0,s);cur=t;render();return`Moved slide ${f+1} to position ${t+1}`},
 delete_slides:a=>{const l=many(a);if(!l.length||l.length>=N())return'Refusing: nothing selected, or that would delete every slide';deck.slides=deck.slides.filter((_,i)=>!l.includes(i));cur=Math.min(cur,N()-1);render();return`Deleted ${l.length} slide${l.length>1?'s':''} (Undo brings them back)`},
 remove_empty_slides:()=>{const k=deck.slides.filter(s=>words(s)>0||/<img|<svg|<table/.test(s.h));if(!k.length||k.length===N())return'No empty slides found';const n=N()-k.length;deck.slides=k;cur=Math.min(cur,N()-1);render();return`Removed ${n} empty slide${n>1?'s':''}`},
 reverse_slides:()=>{deck.slides.reverse();cur=0;render();return'Reversed the slide order'},
 set_notes:a=>{const l=many(a);l.forEach(i=>{const s=deck.slides[i],t=String(a.text||'');s.n=a.append&&s.n?s.n+'\n'+t:t});render();return`Notes set on ${l.length} slide${l.length===1?'':'s'}`},
 clear_notes:a=>{const l=many(a);l.forEach(i=>delete deck.slides[i].n);render();return`Cleared notes on ${l.length} slide${l.length===1?'':'s'}`},
 get_notes:a=>{const i=one(a.index);return i<0?'No such slide':`Notes for slide ${i+1}: ${deck.slides[i].n||'(none)'}`},
 set_alt:a=>{const l=many(a);let c=0;l.forEach(i=>{const d=P(deck.slides[i].h);d.querySelectorAll('img').forEach(im=>{if(a.only_missing&&im.alt)return;im.setAttribute('alt',String(a.alt||'').slice(0,200));c++});deck.slides[i].h=d.innerHTML});render();return`Alt text set on ${c} picture${c===1?'':'s'}`},
 replace_text:a=>{if(!a.find)return'Need find text';const re=new RegExp(String(a.find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),c=editText(many(a),v=>v.replace(re,()=>String(a.replace||'')));render();return`Replaced in ${c} text run${c===1?'':'s'}`},
 case_titles:a=>{const m=a.mode||'title',l=many(a);let c=0;l.forEach(i=>{const d=P(deck.slides[i].h);d.querySelectorAll('h1,h2,h3').forEach(h=>{if(h.children.length)return;const v=h.textContent,n=m==='upper'?v.toUpperCase():m==='lower'?v.toLowerCase():tc(v);if(n!==v){h.textContent=n;c++}});deck.slides[i].h=d.innerHTML});render();return`Changed ${c} heading${c===1?'':'s'} to ${m} case`},
 clean_text:a=>{const c=editText(many(a),v=>v.replace(/[ \t\u00a0]{2,}/g,' ').replace(/(^|[\s(])"/g,'$1\u201c').replace(/"/g,'\u201d').replace(/(\w)'(\w)/g,'$1\u2019$2').replace(/ +([,.;:!?])/g,'$1').replace(/\.\.\./g,'\u2026'));render();return`Tidied ${c} text run${c===1?'':'s'} (spaces, quotes, punctuation)`},
 strip_animations:a=>{const l=many(a);let c=0;l.forEach(i=>{const d=P(deck.slides[i].h);d.querySelectorAll('[data-an]').forEach(e=>{['data-an','data-ad','data-adl'].forEach(k=>e.removeAttribute(k));c++});deck.slides[i].h=d.innerHTML});render();return`Removed animations from ${c} item${c===1?'':'s'}`},
 compress_images:()=>btn('Compress pictures')?'Compressing large pictures…':'Compress tool not available',
 deck_stats:a=>{const w=deck.slides.reduce((t,s)=>t+words(s),0),nw=deck.slides.reduce((t,s)=>t+(s.n||'').split(/\s+/).filter(Boolean).length,0),im=deck.slides.reduce((t,s)=>t+(s.h.match(/<img/g)||[]).length,0),wpm=+a.wpm||130;return`${N()} slides · ${w} words on slides · ${im} picture${im===1?'':'s'} · notes on ${deck.slides.filter(s=>s.n).length}/${N()} · ${deck.slides.filter(s=>s.hide).length} hidden · talk time about ${Math.max(1,Math.round(nw/wpm))} min at ${wpm} wpm`},
 talk_time:a=>A.deck_stats(a),
 find_slides:a=>{const q=String(a.query||'').toLowerCase(),r=deck.slides.map((s,i)=>(txt(s)+' '+(s.n||'')).toLowerCase().includes(q)?i+1:0).filter(Boolean);return r.length?`"${a.query}" appears on slides ${r.join(', ')}`:`No slide mentions "${a.query}"`},
 go_to:a=>{const i=one(a.index);if(i<0)return'No such slide';cur=i;render();return`Opened slide ${i+1}`},
 rename_deck:a=>{if(!a.name)return'Need a name';deck.name=String(a.name).slice(0,120);render();return`Renamed to ${deck.name}`},
 set_theme:a=>{const o=[...$('#theme').options].map(x=>x.value);if(!o.includes(a.theme))return'Themes: '+o.join(', ');deck.theme=a.theme;delete deck.cfg;render();return`Theme set to ${a.theme}`},
 toggle_grid:()=>{const on=$('#frame').classList.toggle('grid');return`Grid overlay ${on?'on':'off'}`},
 vision:a=>{const s=document.querySelector('[aria-label="Colour-blind preview"]');if(!s)return'Preview not available';const m={normal:'',protanopia:0,deuteranopia:1,tritanopia:2,greyscale:3,grayscale:3}[String(a.mode||'normal').toLowerCase()];s.selectedIndex=m===''||m===undefined?0:m+1;s.onchange();return`Vision preview: ${s.options[s.selectedIndex].text}`},
 export_project:()=>click('#sv')?'Saving the project file…':'Save button not found',
 start_show:a=>{if(a.index){const i=one(a.index);if(i>=0){cur=i;render()}}return click('#play')?'Starting the slideshow':'Present button not found'},
 undo_last:()=>click('#un')?'Undid the last change':'Undo not available',
 redo_last:()=>click('#re')?'Redid the change':'Redo not available'
};
const SIG={set_label:'index,color:red|orange|yellow|green|blue|purple|none',label_matching:'query,color',clear_labels:'',hide_slides:'indices:[..] or all,hide:true|false',duplicate_slide:'index,count',move_slide:'from,to',delete_slides:'indices:[..]',remove_empty_slides:'',reverse_slides:'',set_notes:'index or indices or all,text,append:true|false',clear_notes:'indices',get_notes:'index',set_alt:'index or all,alt,only_missing:true',replace_text:'find,replace,index optional',case_titles:'mode:title|upper|lower,index optional',clean_text:'index optional',strip_animations:'index optional',compress_images:'',deck_stats:'wpm optional',talk_time:'wpm',find_slides:'query',go_to:'index',rename_deck:'name',set_theme:'theme',toggle_grid:'',vision:'mode:normal|protanopia|deuteranopia|tritanopia|greyscale',export_project:'',start_show:'index optional',undo_last:'',redo_last:''};
const doc=Object.keys(A).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
window.sfX={has:t=>Object.prototype.hasOwnProperty.call(A,t),run:a=>{try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}},doc,names:Object.keys(A)};
/* slash commands: /x <action> key=value ...   and  /tools */
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c),prev=window.sfCmdExt;
window.sfCmdExt=(c,arg)=>{if(c==='tools'){say('Extra assistant actions ('+window.sfX.names.length+'): '+window.sfX.names.join(', ')+'.\nRun one yourself with /x hide_slides indices=2,3 hide=true');return true}
 if(c==='x'){const p=String(arg||'').trim().split(/\s+/),t=p.shift();if(!window.sfX.has(t)){say('Unknown action. Type /tools for the list.');return true}const a={type:t};p.join(' ').replace(/(\w+)=("[^"]*"|\S+)/g,(m,k,v)=>{v=v.replace(/^"|"$/g,'');a[k]=k==='indices'&&v!=='all'?v.split(',').map(Number):v==='true'?true:v==='false'?false:/^\d+$/.test(v)?+v:v});say(window.sfX.run(a));return true}
 return prev?prev(c,arg):false};
window.sfCmdList=(window.sfCmdList||[]).concat([['/tools','','List the extra assistant actions'],['/x','<action> key=value','Run an extra action directly']]);
})();
;
/* JS#064 (L13875-13893) */
(()=>{
const X=window.sfX,dlg=document.querySelector('#sfxdlg'),t2=document.querySelector('#t2')||document.querySelector('#tools');
if(!X||!dlg||!t2||window.sfXui)return;window.sfXui=1;
const G={'Slides':['duplicate_slide','move_slide','delete_slides','remove_empty_slides','reverse_slides','hide_slides','go_to'],
 'Labels':['set_label','label_matching','clear_labels'],'Notes & pictures':['set_notes','clear_notes','get_notes','set_alt','compress_images'],
 'Text':['replace_text','case_titles','clean_text','strip_animations'],'Info':['deck_stats','find_slides'],'Deck & view':['rename_deck','set_theme','toggle_grid','vision','start_show','undo_last','redo_last','export_project']};
const ask={set_label:{color:'red, orange, yellow, green, blue, purple or none'},case_titles:{mode:'title, upper or lower'},vision:{mode:'normal, protanopia, deuteranopia, tritanopia or greyscale'}};
const nice=n=>n.replace(/_/g,' ');
function open(){dlg.innerHTML='<h3>⚡ Assistant actions</h3><p style="font-size:12px;opacity:.7">The same actions the assistant can run. Slide numbers start at 1; leave optional answers blank.</p>'+Object.entries(G).map(([g,l])=>`<h4 style="margin:12px 0 4px;font-size:12px;opacity:.6;text-transform:uppercase">${g}</h4><div class="rw">${l.map(n=>`<button class="btn" data-a="${n}">${nice(n)}</button>`).join('')}</div>`).join('')+'<div class="rw"><span id="sfxr" style="font-size:13px;flex:1"></span><button class="btn" id="sfxc">Close</button></div>';
 document.querySelector('#sfxc').onclick=()=>dlg.close();dlg.showModal()}
dlg.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-a]');if(!b)return;const n=b.dataset.a,sig=(X.doc.match(new RegExp('- '+n+'\\{([^}]*)\\}'))||[])[1]||'',a={type:n};
 for(const raw of sig.split(',').filter(Boolean)){const k=raw.split(':')[0].replace(/ or .*$/,'').trim(),opt=/optional/.test(raw)||/only_missing|append|hide|count|wpm/.test(k);
  const v=prompt(nice(n)+' – '+k+(ask[n]&&ask[n][k]?' ('+ask[n][k]+')':'')+(opt?' (optional)':''),'');if(v===null)return;if(v==='')continue;
  a[k]=k==='indices'?(v==='all'?'all':v.split(/[ ,]+/).map(Number)):v==='true'?true:v==='false'?false:/^\d+$/.test(v)?+v:v}
 const r=X.run(a);document.querySelector('#sfxr').textContent=r||'Done'});
const b=document.createElement('button');b.className='btn p';b.textContent='⚡ Actions';b.title='Run assistant actions by hand';b.onclick=open;t2.insertBefore(b,t2.firstChild);
})();
;
/* JS#065 (L13894-13929) */
(()=>{
const X=window.sfX;if(!X||X.names.includes('swap_slides'))return;
const N=()=>deck.slides.length,one=v=>{v=+v-1;return Number.isInteger(v)&&v>=0&&v<N()?v:-1};
const list=a=>{let v=a.indices!=null?a.indices:a.index;if(v==null||v==='all')return deck.slides.map((_,i)=>i);return(Array.isArray(v)?v:[v]).map(x=>+x-1).filter(i=>i>=0&&i<N())};
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const title=s=>{const h=P(s.h).querySelector('h1,h2,h3');return h?h.textContent.trim():''};
const words=s=>P(s.h).textContent.split(/\s+/).filter(Boolean).length;
const LBO=['#e5484d','#f5a524','#f2d100','#30a46c','#2d5bff','#8e4ec6'];
const A={
 swap_slides:a=>{const x=one(a.a),y=one(a.b);if(x<0||y<0)return'No such slide';[deck.slides[x],deck.slides[y]]=[deck.slides[y],deck.slides[x]];cur=y;render();return`Swapped slides ${x+1} and ${y+1}`},
 lock_slides:a=>{const l=list(a),on=a.lock!==false&&a.lock!=='false';l.forEach(i=>{if(on)deck.slides[i].lk=1;else delete deck.slides[i].lk});render();return`${on?'Locked':'Unlocked'} ${l.length} slide${l.length===1?'':'s'}`},
 get_outline:()=>deck.slides.map((s,i)=>`${i+1}. ${title(s)||'(no heading)'}${s.hide?' [hidden]':''}${s.lk?' [locked]':''}`).join('\n'),
 list_missing:a=>{const w=a.what||'notes',r=deck.slides.map((s,i)=>{const d=P(s.h);const bad=w==='notes'?!(s.n||'').trim():w==='alt'?[...d.querySelectorAll('img')].some(m=>!m.alt):w==='titles'?!d.querySelector('h1,h2,h3'):false;return bad?i+1:0}).filter(Boolean);return r.length?`Slides missing ${w}: ${r.join(', ')}`:`No slides are missing ${w}`},
 fill_missing_notes:a=>{const t=String(a.text||'Talking points: ');let c=0;deck.slides.forEach(s=>{if(!(s.n||'').trim()){s.n=a.text?t:t+(title(s)||'this slide');c++}});render();return`Added starter notes to ${c} slide${c===1?'':'s'}`},
 number_titles:a=>{let n=+a.start||1,c=0;list(a).forEach(i=>{const d=P(deck.slides[i].h),h=d.querySelector('h1,h2');if(h&&!h.children.length&&!/^\d+[.)]\s/.test(h.textContent)){h.textContent=`${n++}. ${h.textContent}`;deck.slides[i].h=d.innerHTML;c++}});render();return`Numbered ${c} heading${c===1?'':'s'}`},
 strip_title_numbers:a=>{let c=0;list(a).forEach(i=>{const d=P(deck.slides[i].h),h=d.querySelector('h1,h2');if(h&&!h.children.length&&/^\d+[.)]\s/.test(h.textContent)){h.textContent=h.textContent.replace(/^\d+[.)]\s+/,'');deck.slides[i].h=d.innerHTML;c++}});render();return`Removed numbers from ${c} heading${c===1?'':'s'}`},
 keep_slides:a=>{const l=list(a);if(!l.length||l.length===N())return'Nothing to remove (give the slides to keep)';deck.slides=l.sort((x,y)=>x-y).map(i=>deck.slides[i]);cur=0;render();return`Kept ${l.length} slide${l.length===1?'':'s'}, removed the rest (Undo restores them)`},
 sort_by_label:()=>{const k=s=>{const i=LBO.indexOf(s.lb);return i<0?99:i},cs=deck.slides[cur];deck.slides=deck.slides.map((s,i)=>[s,i]).sort((p,q)=>k(p[0])-k(q[0])||p[1]-q[1]).map(p=>p[0]);cur=Math.max(0,deck.slides.indexOf(cs));render();return'Grouped slides by label colour (red, orange, yellow, green, blue, purple, then unlabelled)'},
 longest_slides:a=>{const n=Math.min(10,+a.count||3);return'Most text: '+deck.slides.map((s,i)=>[i+1,words(s)]).sort((p,q)=>q[1]-p[1]).slice(0,n).map(p=>`slide ${p[0]} (${p[1]} words)`).join(', ')},
 replace_in_notes:a=>{if(!a.find)return'Need find text';const re=new RegExp(String(a.find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');let c=0;list(a).forEach(i=>{const s=deck.slides[i];if(s.n&&re.test(s.n)){re.lastIndex=0;s.n=s.n.replace(re,()=>String(a.replace||''));c++}});render();return`Updated notes on ${c} slide${c===1?'':'s'}`},
 copy_notes:a=>{const f=one(a.from),t=one(a.to);if(f<0||t<0)return'No such slide';deck.slides[t].n=deck.slides[f].n||'';render();return`Copied notes from slide ${f+1} to slide ${t+1}`},
 export_slides:a=>{const l=list(a);if(!l.length)return'No slides selected';const b=new Blob([JSON.stringify({name:deck.name+' (excerpt)',theme:deck.theme,cfg:deck.cfg,slides:l.map(i=>deck.slides[i])})],{type:'application/json'}),u=document.createElement('a');u.href=URL.createObjectURL(b);u.download=(deck.name||'deck').replace(/[^\w-]+/g,'_')+'-excerpt.json';u.click();setTimeout(()=>URL.revokeObjectURL(u.href),4000);return`Exported ${l.length} slide${l.length===1?'':'s'} as a project file (open it with Open project)`}
};
const SIG={swap_slides:'a,b',lock_slides:'indices:[..] or all,lock:true|false',get_outline:'',list_missing:'what:notes|alt|titles',fill_missing_notes:'text optional',number_titles:'start optional,index optional',strip_title_numbers:'index optional',keep_slides:'indices:[..]',sort_by_label:'',longest_slides:'count optional',replace_in_notes:'find,replace,index optional',copy_notes:'from,to',export_slides:'indices:[..]'};
const oh=X.has,or=X.run;
X.has=t=>Object.prototype.hasOwnProperty.call(A,t)||oh(t);
X.run=a=>{if(Object.prototype.hasOwnProperty.call(A,a.type)){try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}}return or(a)};
X.names=X.names.concat(Object.keys(A));
X.doc+=' '+Object.keys(A).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
const dlg=document.querySelector('#sfxdlg');
if(dlg)new MutationObserver(()=>{if(!dlg.querySelector('h3')||!/Assistant actions/.test(dlg.querySelector('h3').textContent)||dlg.querySelector('#sfx2'))return;
 const r=[...dlg.querySelectorAll('.rw')].pop(),d=document.createElement('div');d.id='sfx2';
 d.innerHTML='<h4 style="margin:12px 0 4px;font-size:12px;opacity:.6;text-transform:uppercase">More</h4><div class="rw">'+Object.keys(A).map(n=>`<button class="btn" data-a="${n}">${n.replace(/_/g,' ')}</button>`).join('')+'</div>';r.before(d)}).observe(dlg,{childList:true});
})();
;
/* JS#066 (L13930-13991) */
/* Improvement: change any word or phrase by naming it, in many phrasings:
   "S3 results change to amiyo" · "change faster to quicker" · "s2 replace 2.4x with 3x" · "use amiyo instead of results"
   "rename Q3 to Q4 on all slides" · "results -> amiyo" · "make results say amiyo".  Word-level (the rest of the line stays). */
(()=>{
const X=window.sfX,chi=document.querySelector('#chi'),chn=document.querySelector('#chn');if(!X||!chi||!chn)return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
const und=[['↶ Undo',()=>X.run({type:'undo_last'})]];
const S='(?:s|sl|sld|slide|page)\\s*#?',V='(?:change|changes|changed|make|set|rename|edit|update|replace|correct|fix|swap|turn|becomes?|write|put)',CN='(?:to|as|with|into|by|for|\\u2192|->|=>|=)';
const SC='(?:\\s+(?:on|in|for|of|at)\\s+(?:'+S+'(\\d{1,3})|(all slides|every slide|all the slides|the deck|the whole deck|the whole presentation|everywhere|all pages)))?$';
const R=[
 [new RegExp('^'+S+'(\\d{1,3})\\s*[:,-]?\\s+(?:please\\s+)?(?:'+V+'\\s+)?(?:the\\s+)?(?:word\\s+|text\\s+)?(.+?)\\s+(?:'+V+'\\s+)?'+CN+'\\s+(.+)$','i'),m=>({n:+m[1],a:m[2],b:m[3]})],
 [new RegExp('^'+V+'\\s+(?:the\\s+)?(?:word\\s+|text\\s+|phrase\\s+)?(.+?)\\s+'+CN+'\\s+(.+?)'+SC,'i'),m=>({a:m[1],b:m[2],n:m[3]?+m[3]:0,all:!!m[4]})],
 [new RegExp('^(?:use|write|put|type)\\s+(.+?)\\s+(?:instead of|in place of|rather than|over)\\s+(.+?)'+SC,'i'),m=>({a:m[2],b:m[1],n:m[3]?+m[3]:0,all:!!m[4]})],
 [new RegExp('^(?:make|turn)\\s+(?:the\\s+)?(?:word\\s+)?(.+?)\\s+(?:say|read|into|become)\\s+(.+?)'+SC,'i'),m=>({a:m[1],b:m[2],n:m[3]?+m[3]:0,all:!!m[4]})],
 [new RegExp('^(.+?)\\s+(?:\\u2192|->|=>)\\s+(.+?)'+SC,'i'),m=>({a:m[1],b:m[2],n:m[3]?+m[3]:0,all:!!m[4]})]
];
const EXC=/^(?:the\s+)?(?:\d+(?:st|nd|rd|th)|first|second|third|fourth|fifth|last|title|subtitle|heading|line|row|bullet|bullets|background|bg|theme|layout|font|colou?rs?|notes?|footer|slide|slides|image|picture|photo|circle|shape|transition|animation|chart|table|move|go|jump|delete|remove|duplicate|copy|add|hide|lock|unlock)\b/i;
const clean=t=>String(t).trim().replace(/^(?:the\s+)?(?:word\s+|text\s+|phrase\s+)?/i,'').replace(/^["“'‘]+|["”'’.]+$/g,'').trim();
const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const nodes=d=>{const o=[],w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const pe=n.parentElement;if(pe&&!pe.closest('svg,style,script,.ftr')&&n.nodeValue.trim())o.push(n)}return o};
function parse(raw){const t=String(raw).trim().replace(/[!?]+$/,'').replace(/\s+/g,' ');
 if(!t||t.length>170||/[;]|\bthen\b/i.test(t)||t[0]==='/'||/,\s*(?:s|sl|slide)\s*\d/i.test(t))return null;
 for(const[re,f]of R){const m=re.exec(t);if(!m)continue;const q=f(m);q.a=clean(q.a);q.b=q.b.trim().replace(/^["“'‘]+|["”'’]+$/g,'').replace(/\.$/,'').trim();
  if(!q.a||!q.b||EXC.test(q.a))continue;return q}return null}
const rxWord=a=>{try{return new RegExp('(?<![\\p{L}\\p{N}])'+esc(a)+'(?![\\p{L}\\p{N}])','iu')}catch(e){return new RegExp(esc(a),'i')}};
const gl=r=>new RegExp(r.source,r.flags.replace('g','')+'g');
const fitCase=(m,b)=>/[A-Z]/.test(b)?b:(m.length>1&&m===m.toUpperCase()&&/[a-z]/i.test(m)?b.toUpperCase():(/^[A-Z]/.test(m)?b.charAt(0).toUpperCase()+b.slice(1):b));
function plan(q){const N=deck.slides.length;
 let idx=q.all?deck.slides.map((_,i)=>i):(q.n?[q.n-1]:null);
 if(idx&&idx.some(i=>i<0||i>=N))return{bad:1};
 const tryR=[rxWord(q.a),new RegExp(esc(q.a),'i')];
 for(const rx of tryR){
  const test=i=>{const d=document.createElement('div');d.innerHTML=deck.slides[i].h;return nodes(d).some(x=>rx.test(x.nodeValue))};
  let use=idx;if(!use){use=test(cur)?[cur]:deck.slides.map((_,i)=>i).filter(test)}
  const hit=use.filter(test);if(hit.length)return{rx,use:hit}}
 return{none:1}}
function apply(q){
 const pl=plan(q);if(pl.bad){say('There is no slide '+q.n+'. This deck has '+deck.slides.length+' slides.');return true}
 if(pl.none)return false;
 let hit=0,skip=0;const done=[];
 pl.use.forEach(i=>{const sl=deck.slides[i];if(sl.lk){skip++;return}
  const d=document.createElement('div');d.innerHTML=sl.h;const rg=gl(pl.rx);let c=0;
  nodes(d).forEach(n=>{if(pl.rx.test(n.nodeValue)){n.nodeValue=n.nodeValue.replace(rg,mm=>{c++;return fitCase(mm,q.b)})}});
  if(c){sl.h=d.innerHTML;hit+=c;done.push(i+1)}});
 if(!hit){say(skip?'That slide is locked 🔒, so I left it alone.':'I could not find “'+q.a+'”.');return true}
 cur=done[0]-1;render();try{flushSave()}catch(e){}
 say('Changed “'+q.a+'” to “'+q.b+'” '+hit+' time'+(hit===1?'':'s')+' on slide'+(done.length>1?'s ':' ')+done.join(', ')+(skip?' · '+skip+' locked skipped':'')+'.\nTo replace a whole line, say: s'+done[0]+' change 1st line to …',und);
 return true}
const agentOn=()=>{const b=document.querySelector('#cmode [data-m=agent]');return !!b&&b.getAttribute('aria-pressed')==='true'};
function take(e){const t=chi.value.trim();if(!t||agentOn()||chn.classList.contains('stop'))return;const q=parse(t);if(!q)return;
 const pl=plan(q);if(pl.none)return;   // text not found: let the other commands try
 e.stopImmediatePropagation();e.preventDefault();
 chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'));
 const l=document.querySelector('#chl');if(l){const b=document.createElement('div');b.className='cm u';b.textContent=t;l.appendChild(b)}
 try{apply(q)}catch(x){say('Could not change that: '+x.message)}}
window.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn'))take(e)},true);
window.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
const o=window.sfChatSend;if(typeof o==='function'){const w=function(t){if(typeof t==='string'&&!agentOn()){const q=parse(t);if(q&&!plan(q).none){const l=document.querySelector('#chl');if(l){const b=document.createElement('div');b.className='cm u';b.textContent=t;l.appendChild(b)}apply(q);return}}return o.apply(this,arguments)};w.__nl=o.__nl;w.__dash=o.__dash;window.sfChatSend=w}
window.sfTextEditParse=parse;
})();
;
/* JS#067 (L13992-14058) */
/* Improvement: many more colour phrasings. Shades ("light blue", "dark green", "sky blue", "off white"),
   any CSS colour name, spaces or "and" between colours, gradients, scopes (s1-s4, odd, even, all),
   and ~30 named palettes ("pastel", "neon", "luxury", "midnight"...). Say "colour combos" for the list. */
(()=>{
const X=window.sfX,chi=document.querySelector('#chi'),chn=document.querySelector('#chn');if(!X||!chi||!chn)return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
const PALX={pastel:['#fdf2f8','#f9a8d4','#a5b4fc'],neon:['#0b0b1a','#39ff14','#ff2ec4'],earth:['#3b2f2f','#c8a165','#7a8b5c'],corporate:['#0f2942','#2f80ed','#e5e7eb'],retro:['#2b2d42','#ef8354','#edf2f4'],coffee:['#3e2723','#d7ccc8','#a1887f'],berry:['#3b0a45','#e0457b','#f8c8dc'],lavender:['#f3e8ff','#7c3aed','#c4b5fd'],midnight:['#0b132b','#5bc0be','#f8f9fa'],tropical:['#00798c','#edae49','#d1495b'],autumn:['#5c2a0c','#e67e22','#f1c40f'],winter:['#eaf4ff','#1e3a5f','#7fb3d5'],spring:['#f0fff4','#f472b6','#84cc16'],summer:['#fff7d6','#ff7043','#29b6f6'],rainbow:['#e5484d','#f5c518','#30a46c','#2d5bff','#8e4ec6'],'dark mode':['#111827','#38bdf8','#a78bfa'],'light mode':['#ffffff','#2563eb','#0ea5e9'],'high contrast':['#000000','#ffff00','#ffffff'],christmas:['#0b3d20','#d62828','#ffd166'],halloween:['#1a1a1a','#ff7518','#7b2cbf'],valentine:['#fff0f3','#e63946','#ff8fa3'],luxury:['#0d0d0d','#d4af37','#f5f5f5'],'black and gold':['#0d0d0d','#d4af37','#f5f5f5'],candyfloss:['#ffe4f1','#ff6fb5','#8ecae6'],mint:['#e8fff4','#10b981','#0ea5e9'],burgundy:['#4a0d1c','#e9c46a','#f8edeb'],slate:['#1e293b','#94a3b8','#f1f5f9'],'sunrise':['#fff1e0','#ff7b54','#ffb26b'],'ocean blue':['#023e8a','#48cae4','#caf0f8'],'forest green':['#1b4332','#95d5b2','#d8f3dc'],'military':['#3a4a2c','#c2b280','#e9e5d0']};
const SP={'sky blue':'#87ceeb','navy blue':'#14213d','royal blue':'#2b4acb','off white':'#f5f5f0','hot pink':'#ff2d95','neon green':'#39ff14','neon pink':'#ff2ec4','neon blue':'#1f51ff','neon yellow':'#f4ff2b','neon orange':'#ff8c00','rose gold':'#b76e79','forest green':'#228b22','lime green':'#32cd32','sea green':'#2e8b57','baby blue':'#89cff0','baby pink':'#f4c2c2','charcoal':'#36454f','mustard':'#e1ad01','burgundy':'#800020','peach':'#ffcba4','mint':'#98ff98','offwhite':'#f5f5f0','teal':'#12a594','navy':'#14213d','emerald':'#10b981','ruby':'#c2185b','sapphire':'#1e40af','amber':'#ffbf00','sand':'#e3cfa0','rust':'#b7410e','lemon':'#fff44f','sunshine':'#ffd60a','blood red':'#8a0303','army green':'#4b5320','olive green':'#6b8e23','bottle green':'#0b6e4f','light gold':'#f0d879'};
const MODS={light:[255,.45],pale:[255,.65],pastel:[255,.6],baby:[255,.6],soft:[255,.5],lighter:[255,.6],dark:[0,.4],deep:[0,.3],darker:[0,.55],dusty:[128,.35],muted:[128,.35],bright:null,vivid:null,neon:null,hot:null};
const FILL=new Set('use apply set make change give put colour color colours colors combo combination combinations scheme theme palette background bg the a an of to for on in slide slides page pages this current it as my please with using make me want i like text font'.split(' '));
const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
const valid=w=>!!(w&&window.CSS&&CSS.supports('color',w));
const toRgb=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2]]};
const hx=r=>'#'+r.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const KN='red orange yellow green blue purple pink teal navy black white grey gray brown gold cyan lime maroon cream violet indigo silver magenta beige coral turquoise crimson olive salmon ivory khaki lavender'.split(' ');
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const known=w=>SP[w]||valid(w)?w:null;
const fz=w=>{if(known(w))return w;if(w.length<4)return null;let b=null,bd=9;KN.forEach(k=>{const d=lev(w,k);if(d<bd){bd=d;b=k}});return bd<=(w.length>5?2:1)?b:null};
const base=w=>SP[w]||w;
const SCRE=/(?:\b(?:for|on|in|to)\s+)?\b(all(?: slides?)?|every slide|odd(?: slides?)?|even(?: slides?)?|(?:s|slides?\s*|pages?\s*)\d+(?:\s*(?:-|to|,|&|and)\s*(?:s|slides?\s*|pages?\s*)?\d+)*)\s*$/i;
function parse(raw){
 let t=' '+String(raw).toLowerCase().replace(/[“”"'’]/g,' ').replace(/[!?.]+\s*$/,'').replace(/[\u2010-\u2015\u2212]/g,'-')+' ';
 t=t.replace(/\s+/g,' ').trim();{const vm=/^(write|type|put)\s+(?![+,&])(.+)$/.exec(t);if(vm&&(/[+,&]/.test(vm[2])||vm[2].split(' ').some(w=>known(w))))t=vm[2]}
 if(!t||t.length>90||/[a-z]{2,}\d{2,}/.test(t)&&false)return null;
 let scope;const sm=SCRE.exec(t);
 if(sm){scope=sm[1].replace(/^every slide$/,'all').replace(/^all slides?$/,'all').replace(/^(odd|even) slides?$/,'$1');t=t.slice(0,sm.index).trim()}
 else{const lm=/^(s\d+(?:\s*-\s*s?\d+)?|slides? \d+(?:\s*(?:-|to)\s*\d+)?)\s+(.*)$/.exec(t);if(lm){scope=lm[1];t=lm[2]}}
 if(scope)scope=scope.replace(/\bslides?\s*/g,'').replace(/^s(?=\d)/,'').replace(/-s(?=\d)/,'-').replace(/\s+/g,'');
 const grad=/\bgradient\b/.test(t);t=t.replace(/\bgradient\b/g,' ');
 let cols=null,key=Object.keys(PALX).sort((a,b)=>b.length-a.length).find(k=>new RegExp('\\b'+k+'\\b').test(t));
 const kw=/\b(colou?rs?|combos?|combination|palette|scheme|background|bg)\b/.test(t);
 if(key){const rest=t.replace(new RegExp('\\b'+key+'\\b'),' ').split(/\s+/).filter(w=>w&&!FILL.has(w)&&w!=='and'&&w!=='then');if(rest.length)return null;cols=PALX[key]}
 else{
  const w=t.replace(/[+,&\/]/g,' ').split(/\s+/).filter(x=>x&&!['and','then'].includes(x)),out=[];
  for(let i=0;i<w.length;i++){
   const two=w[i]+' '+w[i+1];
   if(w[i+1]&&SP[two]){out.push(SP[two]);i++;continue}
   if(w[i+1]&&valid(w[i]+w[i+1])&&w[i] in MODS){out.push(hx(toRgb(w[i]+w[i+1])));i++;continue}
   if(w[i+1]&&w[i] in MODS){const b=fz(w[i+1]);if(b){const r=toRgb(base(b)),m=MODS[w[i]];out.push(hx(m?r.map(v=>v+(m[0]-v)*m[1]):r));i++;continue}}
   if(FILL.has(w[i]))continue;
   const f=fz(w[i]);if(!f)return null;out.push(hx(toRgb(base(f))))}
  if(!out.length)return null;if(out.length<2&&!scope&&!kw)return null;cols=out}
 if(grad&&cols.length<2)return null;
 return{cols,scope,mode:grad?'gradient':'combo'}}
window.sfColourParse=parse;
const list=()=>'Colour combos I understand:\n• Any colours: red+yellow+green for s1-s4 · black and gold s2 · light blue dark green for all\n• Shades: light, pale, dark, deep, sky blue, navy blue, off white, hot pink, neon green, rose gold…\n• Gradient: gradient red to blue for s3\n• Scope: s3 · s1-s4 · odd · even · all\n• Palettes: '+Object.keys(PALX).join(', ')+'\n• Typos are fixed for you (write → white).';
const agentOn=()=>{const b=document.querySelector('#cmode [data-m=agent]');return !!b&&b.getAttribute('aria-pressed')==='true'};
function run(t){
 if(/^\s*(colou?r combos?|colou?r combinations?|more colou?rs?|colou?r help|palettes?|list colou?rs?)\s*$/i.test(t)){say(list());return true}
 const q=parse(t);if(!q)return false;
 const a={type:'apply_colors',colors:q.cols,mode:q.mode};if(q.scope)a.indices=q.scope;
 say(String(X.run(a)),[['↶ Undo',()=>X.run({type:'undo_last'})]]);return true}
function take(e){const t=chi.value.trim();if(!t||t[0]==='/'||agentOn()||chn.classList.contains('stop'))return;
 let ok=false;const l=document.querySelector('#chl');
 try{ok=run.length&&(()=>{const isList=/^\s*(colou?r combos?|colou?r combinations?|more colou?rs?|colou?r help|palettes?|list colou?rs?)\s*$/i.test(t);if(!isList&&!parse(t))return false;return true})()}catch(x){ok=false}
 if(!ok)return;e.stopImmediatePropagation();e.preventDefault();
 chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'));
 if(l){const d=document.createElement('div');d.className='cm u';d.textContent=t;l.appendChild(d)}
 try{run(t)}catch(x){say('Could not apply that: '+x.message)}}
window.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn'))take(e)},true);
window.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
const o=window.sfChatSend;if(typeof o==='function'){const w=function(t){if(typeof t==='string'&&t[0]!=='/'&&!agentOn()&&(parse(t)||/^\s*(colou?r combos?|more colou?rs?|palettes?)\s*$/i.test(t))){const l=document.querySelector('#chl');if(l){const d=document.createElement('div');d.className='cm u';d.textContent=t;l.appendChild(d)}run(t);return}return o.apply(this,arguments)};w.__nl=o.__nl;w.__dash=o.__dash;window.sfChatSend=w}
window.sfCmdList=(window.sfCmdList||[]).concat([['/colours','','List the colour combinations I understand']]);
const pc=window.sfCmdExt;window.sfCmdExt=(c,a)=>{if(c==='colours'||c==='colors'){say(list());return true}return pc?pc(c,a):false};
})();
;
/* JS#068 (L14059-14112) */
(()=>{
const X=window.sfX,chi=document.querySelector('#chi'),chn=document.querySelector('#chn');
if(!X||!chi||!chn||window.sfNL)return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
const nums=s=>{const o=[];String(s).replace(/(\d+)\s*(?:-|to|through)\s*(\d+)|(\d+)/g,(m,a,b,c)=>{if(c)o.push(+c);else for(let i=+a;i<=Math.min(+b,+a+60);i++)o.push(i);return m});return o};
const N='(\\d+(?:\\s*(?:,|and|&|-|to|through)\\s*\\d+)*)',S='slides?\\s+(?:number\\s+)?',Q='["\u201c\u2018\']([^"\u201d\u2019\']+)["\u201d\u2019\']';
const COLS='red|orange|yellow|green|blue|purple|none';
const R=[ /* [regex, builder, changes deck?] */
 [`(?:un-?hide|show)\\s+${S}${N}(?:\\s+again)?`,m=>({type:'hide_slides',indices:nums(m[1]),hide:false}),1],
 [`hide\\s+${S}${N}`,m=>({type:'hide_slides',indices:nums(m[1]),hide:true}),1],
 [`(?:delete|remove)\\s+${S}${N}`,m=>({type:'delete_slides',indices:nums(m[1])}),1],
 [`(?:duplicate|copy|clone)\\s+slide\\s+(\\d+)(?:\\s+(\\d+|twice|three)\\s*(?:times)?)?`,m=>({type:'duplicate_slide',index:+m[1],count:m[2]==='twice'?2:m[2]==='three'?3:+m[2]||1}),1],
 [`move\\s+slide\\s+(\\d+)\\s+(?:to|after)\\s+(?:position\\s+|slide\\s+)?(\\d+)`,m=>({type:'move_slide',from:+m[1],to:+m[2]}),1],
 [`swap\\s+slides?\\s+(\\d+)\\s+(?:and|with|&)\\s+(\\d+)`,m=>({type:'swap_slides',a:+m[1],b:+m[2]}),1],
 [`(?:go to|open|jump to|show me)\\s+slide\\s+(\\d+)`,m=>({type:'go_to',index:+m[1]})],
 [`(?:label|tag|mark)\\s+${S}${N}\\s+(?:as\\s+)?(${COLS})`,m=>nums(m[1]).map(i=>({type:'set_label',index:i,color:m[2]})),1],
 [`(?:label|tag|mark)\\s+(?:every |all )?slides?\\s+(?:mentioning|about|containing|with)\\s+${Q}\\s+(?:as\\s+)?(${COLS})`,m=>({type:'label_matching',query:m[1],color:m[2]}),1],
 [`(un)?lock\\s+${S}${N}`,m=>({type:'lock_slides',indices:nums(m[2]),lock:!m[1]}),1],
 [`(?:lock|freeze)\\s+(?:all|every)\\s+slides?`,()=>({type:'lock_slides',indices:'all',lock:true}),1],
 [`(?:show |give me |what is |what's )?(?:the )?(?:outline|slide list|list (?:of )?(?:the )?slides|list slides)`,()=>({type:'get_outline'})],
 [`(?:show |give me |what are )?(?:the )?(?:deck )?(?:stats|statistics|word count|how long (?:is|will) (?:it|this|the (?:talk|deck))(?: take)?)`,()=>({type:'deck_stats'})],
 [`(?:which|what) slides (?:are )?(?:missing|without|lack(?:ing)?|need) (notes|alt|titles)(?: text)?`,m=>({type:'list_missing',what:m[1]})],
 [`(?:where|which slides?)\\s+(?:is|are|mentions?|has|have)\\s+${Q}`,m=>({type:'find_slides',query:m[1]})],
 [`(?:find|search for)\\s+${Q}`,m=>({type:'find_slides',query:m[1]})],
 [`replace\\s+${Q}\\s+with\\s+${Q}(?:\\s+everywhere)?`,m=>({type:'replace_text',find:m[1],replace:m[2]}),1],
 [`(?:reverse|flip)\\s+(?:the )?(?:slide )?order`,()=>({type:'reverse_slides'}),1],
 [`(?:remove|delete) (?:all )?(?:the )?empty slides`,()=>({type:'remove_empty_slides'}),1],
 [`(?:clean up|tidy|fix)\\s+(?:the )?(?:text|quotes|spacing)`,()=>({type:'clean_text'}),1],
 [`number\\s+(?:the )?(?:slide )?(?:titles|headings)`,()=>({type:'number_titles'}),1],
 [`(?:un-?number|remove numbers from)\\s+(?:the )?(?:slide )?(?:titles|headings)`,()=>({type:'strip_title_numbers'}),1],
 [`(?:remove|strip|clear)\\s+(?:all )?(?:the )?animations`,()=>({type:'strip_animations'}),1],
 [`(?:clear|remove|delete)\\s+(?:all )?(?:the )?(?:speaker )?notes(?: on (?:slides? )?${N})?`,m=>({type:'clear_notes',indices:m[1]?nums(m[1]):'all'}),1],
 [`(?:add|fill in|fill)\\s+(?:starter |placeholder )?notes (?:to|for) (?:all|every|the empty|empty|missing) ?(?:slides?)?`,()=>({type:'fill_missing_notes'}),1],
 [`(?:compress|shrink)\\s+(?:the )?(?:pictures|images|photos)`,()=>({type:'compress_images'})],
 [`(?:sort|group)\\s+(?:the )?slides\\s+by\\s+(?:label|colou?r)`,()=>({type:'sort_by_label'}),1],
 [`(?:turn on|show|hide|toggle)\\s+(?:the )?grid`,()=>({type:'toggle_grid'})],
 [`(?:simulate|preview|show)\\s+(protanopia|deuteranopia|tritanopia|greyscale|grayscale)`,m=>({type:'vision',mode:m[1]})],
 [`(?:vision|colou?r.?blind) (?:preview )?(?:off|normal)`,()=>({type:'vision',mode:'normal'})],
 [`(?:switch|change|set)\\s+(?:the )?theme\\s+(?:to\\s+)?(ocean|dusk|moss|paper|ink)`,m=>({type:'set_theme',theme:m[1]}),1],
 [`rename\\s+(?:the )?(?:deck|presentation)\\s+(?:to|as)\\s+${Q}`,m=>({type:'rename_deck',name:m[1]}),1],
 [`(?:start|begin|run)\\s+(?:the )?(?:slide ?show|presentation|show)`,()=>({type:'start_show'})],
 [`undo(?: that| the last(?: change)?)?`,()=>({type:'undo_last'})],
 [`redo(?: that)?`,()=>({type:'redo_last'})]
].map(r=>[new RegExp('^\\s*(?:please\\s+|can you\\s+|could you\\s+)?'+r[0]+'\\s*[.!?]?\\s*$','i'),r[1],r[2]]);
function tryNL(text){for(const[re,fn,ch]of R){const m=re.exec(text);if(!m)continue;const acts=[].concat(fn(m)),out=[];
  for(const a of acts){if(a.indices&&Array.isArray(a.indices)&&!a.indices.length)continue;out.push(X.run(a))}
  say(out.filter(Boolean).join('\n')||'Nothing to do',ch?[['↶ Undo',()=>X.run({type:'undo_last'})]]:undefined);return true}return false}
window.sfNL=tryNL;
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||!tryNL(t))return false;e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'));return true};
document.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
})();
;
/* JS#069 (L14114-14176) */
(()=>{
const X=window.sfX;if(!X||X.names.includes('add_comment'))return;
const N=()=>deck.slides.length,one=v=>{v=+v-1;return Number.isInteger(v)&&v>=0&&v<N()?v:-1};
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const words=s=>P(s.h).textContent.split(/\s+/).filter(Boolean).length,title=s=>{const h=P(s.h).querySelector('h1,h2,h3');return h?h.textContent.trim():''};
let mem=[];const gs=()=>{try{return JSON.parse(localStorage.getItem('sfx-snaps')||'[]')}catch(e){return mem}},ps=a=>{mem=a;try{localStorage.setItem('sfx-snaps',JSON.stringify(a))}catch(e){}};
const fmt=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
const tools=()=>[...document.querySelectorAll('header .btn,#tools .btn,#t2 .btn')].filter(b=>b.tagName==='BUTTON'&&b.textContent.trim()&&!/^(delete|⚡ actions)$/i.test(b.textContent.trim()));
const A={
 add_comment:a=>{const i=one(a.index);if(i<0||!a.text)return'Need a slide and comment text';(deck.slides[i].cmt=deck.slides[i].cmt||[]).push({t:String(a.text).slice(0,300),ts:Date.now()});render();return`Comment added to slide ${i+1}`},
 list_comments:()=>{const r=[];deck.slides.forEach((s,i)=>(s.cmt||[]).forEach(c=>r.push(`Slide ${i+1}: ${c.t}`)));return r.length?r.join('\n'):'No comments yet'},
 clear_comments:a=>{const l=a.index==null||a.index==='all'?deck.slides.map((_,i)=>i):[one(a.index)].filter(i=>i>=0);l.forEach(i=>delete deck.slides[i].cmt);render();return`Cleared comments on ${l.length} slide${l.length===1?'':'s'}`},
 save_snapshot:a=>{const n=String(a.name||'Snapshot '+new Date().toLocaleTimeString()).slice(0,40),l=gs().filter(x=>x.name!==n);l.push({name:n,ts:Date.now(),data:JSON.stringify(deck)});ps(l.slice(-8));return`Saved snapshot "${n}" (${N()} slides). Keeps the last 8.`},
 list_snapshots:()=>{const l=gs();return l.length?l.map(x=>`"${x.name}" · ${new Date(x.ts).toLocaleString()}`).join('\n'):'No snapshots saved'},
 restore_snapshot:a=>{const l=gs(),s=a.name?l.find(x=>x.name.toLowerCase()===String(a.name).toLowerCase()):l[l.length-1];if(!s)return'No such snapshot. Try list_snapshots.';deck=JSON.parse(s.data);cur=0;render();return`Restored "${s.name}" (${N()} slides). Undo goes back.`},
 run_tool:a=>{const q=String(a.name||'').trim().toLowerCase();if(!q)return'Need a tool name';const l=tools(),b=l.find(x=>x.textContent.trim().toLowerCase()===q)||l.find(x=>x.textContent.toLowerCase().includes(q));if(!b)return`No tool matching "${a.name}". Try list_tools.`;const t=b.textContent.trim();b.click();return`Opened: ${t}`},
 list_tools:()=>[...new Set(tools().map(b=>b.textContent.trim()))].slice(0,80).join(' · '),
 time_plan:a=>{const m=Math.max(1,+a.minutes||10),tot=m*60,w=deck.slides.map(s=>s.hide?0:Math.max(8,words(s))),sum=w.reduce((x,y)=>x+y,0)||1;deck.slides.forEach((s,i)=>{if(w[i])s.tt=Math.round(tot*w[i]/sum);else delete s.tt});render();return`Time plan for ${m} min:\n`+deck.slides.map((s,i)=>s.tt?`${i+1}. ${title(s)||'slide'} – ${fmt(s.tt)}`:null).filter(Boolean).join('\n')},
 get_slide_text:a=>{const i=one(a.index);return i<0?'No such slide':`Slide ${i+1}: ${P(deck.slides[i].h).textContent.replace(/\s+/g,' ').trim().slice(0,1200)||'(no text)'}`},
 flag_long_slides:a=>{const m=+a.max||60;let c=[];deck.slides.forEach((s,i)=>{if(words(s)>m){s.lb='#f5a524';c.push(i+1)}});render();return c.length?`Labelled slides over ${m} words orange: ${c.join(', ')}`:`No slide is over ${m} words`},
 notes_from_text:a=>{const l=a.index==null||a.index==='all'?deck.slides.map((_,i)=>i):[one(a.index)].filter(i=>i>=0);let c=0;l.forEach(i=>{const s=deck.slides[i];if((s.n||'').trim()&&!a.overwrite)return;const t=P(s.h).textContent.replace(/\s+/g,' ').trim();if(t){s.n='Say: '+t;c++}});render();return`Drafted notes from slide text on ${c} slide${c===1?'':'s'}`},
 sort_slides:a=>{const by=a.by==='title'?s=>title(s).toLowerCase():s=>words(s),d=a.order==='desc'?-1:1,cs=deck.slides[cur];deck.slides=deck.slides.map((s,i)=>[s,i]).sort((p,q)=>{const x=by(p[0]),y=by(q[0]);return(x<y?-1:x>y?1:0)*d||p[1]-q[1]}).map(p=>p[0]);cur=Math.max(0,deck.slides.indexOf(cs));render();return`Sorted slides by ${a.by==='title'?'title':'word count'}${d<0?' (high to low)':''}`}
};
const SIG={add_comment:'index,text',list_comments:'',clear_comments:'index optional',save_snapshot:'name',list_snapshots:'',restore_snapshot:'name optional',run_tool:'name:text of any toolbar button',list_tools:'',time_plan:'minutes',get_slide_text:'index',flag_long_slides:'max optional',notes_from_text:'index optional,overwrite:true',sort_slides:'by:words|title,order:asc|desc'};
const oh=X.has,or=X.run,own=t=>Object.prototype.hasOwnProperty.call(A,t);
X.has=t=>own(t)||oh(t);X.run=a=>own(a.type)?(()=>{try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}})():or(a);
X.names=X.names.concat(Object.keys(A));X.doc+=' '+Object.keys(A).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
/* comment badges on thumbnails */
const side=document.querySelector('#side'),badge=()=>document.querySelectorAll('#side .item').forEach(it=>{const n=((deck.slides[+it.dataset.i]||{}).cmt||[]).length;if(n&&!it.querySelector('.sfcm')){const b=document.createElement('i');b.className='sfcm';b.textContent='💬 '+n;it.appendChild(b)}});
new MutationObserver(badge).observe(side,{childList:true});badge();
/* actions panel extra section */
const dlg=document.querySelector('#sfxdlg');
if(dlg)new MutationObserver(()=>{const h=dlg.querySelector('h3');if(!h||!/Assistant actions/.test(h.textContent)||dlg.querySelector('#sfx3'))return;const r=[...dlg.querySelectorAll('.rw')].pop(),d=document.createElement('div');d.id='sfx3';d.innerHTML='<h4 style="margin:12px 0 4px;font-size:12px;opacity:.6;text-transform:uppercase">Comments, snapshots, planning</h4><div class="rw">'+Object.keys(A).map(n=>`<button class="btn" data-a="${n}">${n.replace(/_/g,' ')}</button>`).join('')+'</div>';r.before(d)}).observe(dlg,{childList:true});
/* plain-English rules (runs after the earlier rule set if that one did not match) */
const chi=document.querySelector('#chi'),chn=document.querySelector('#chn'),say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
const Q='["\u201c\u2018\']?(.+?)["\u201d\u2019\']?';
const R=[
 [/^comment (?:on|for) slide (\d+)\s*[:\-]\s*(.+)$/i,m=>({type:'add_comment',index:+m[1],text:m[2]}),1],
 [/^(?:add a )?(?:comment|note to self)\s+(?:on|for) slide (\d+)\s+(?:saying|that)\s+(.+)$/i,m=>({type:'add_comment',index:+m[1],text:m[2]}),1],
 [/^(?:show|list|what are)(?: me)?(?: all| the)? comments\??$/i,()=>({type:'list_comments'})],
 [/^clear (?:all )?comments$/i,()=>({type:'clear_comments'}),1],
 [/^(?:save|take|make)(?: a)? snapshot(?: (?:called|named|as))?\s*(.*)$/i,m=>({type:'save_snapshot',name:m[1].replace(/^["\u201c']|["\u201d']$/g,'')||undefined})],
 [/^snapshot\s+(.+)$/i,m=>({type:'save_snapshot',name:m[1].replace(/^["\u201c']|["\u201d']$/g,'')})],
 [/^(?:list|show)(?: my)? snapshots$/i,()=>({type:'list_snapshots'})],
 [/^restore(?: the)?(?: last| latest)? snapshot\s*(.*)$/i,m=>({type:'restore_snapshot',name:m[1].replace(/^["\u201c']|["\u201d']$/g,'')||undefined}),1],
 [/^(?:open|show|launch|run|use)(?: the)?\s+(.+?)(?: tool| panel| dialog)?$/i,m=>({type:'run_tool',name:m[1]}),0,1],
 [/^(?:list|show)(?: all)?(?: the)? tools$/i,()=>({type:'list_tools'})],
 [/^(?:plan|time plan|make a time plan)(?: for)?\s+(\d+)\s*(?:min|minutes?)(?: talk)?$/i,m=>({type:'time_plan',minutes:+m[1]}),1],
 [/^(?:what does|read|show me the text of) slide (\d+)(?: say)?\??$/i,m=>({type:'get_slide_text',index:+m[1]})],
 [/^(?:flag|mark) slides over (\d+) words$/i,m=>({type:'flag_long_slides',max:+m[1]}),1],
 [/^(?:draft|make|write) notes from (?:the )?(?:slide )?text$/i,()=>({type:'notes_from_text'}),1],
 [/^sort (?:the )?slides by (words|title)(?: (?:high to low|descending))?$/i,m=>({type:'sort_slides',by:m[1].toLowerCase(),order:/high|desc/i.test(m[0])?'desc':'asc'}),1]
];
function tryNL(t){for(const[re,fn,ch,soft]of R){const m=re.exec(t);if(!m)continue;const a=fn(m);
 if(soft){const q=a.name.toLowerCase(),ok=tools().some(b=>b.textContent.toLowerCase().includes(q));if(!ok)continue}
 say(X.run(a)||'Done',ch?[['↶ Undo',()=>X.run({type:'undo_last'})]]:undefined);return true}return false}
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||!tryNL(t))return;e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'))};
document.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
window.sfNL2=tryNL;
})();
