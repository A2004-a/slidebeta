;
/* JS#012 (L5538-5599) */
(()=>{
const t2=document.createElement('div');t2.id='t2';$('#tools').after(t2);
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onclick=f;t2.appendChild(b)};
const S=(l,o,f)=>{const s=document.createElement('select');s.className='btn';const slug='sf_sel_'+l.replace(/\W+/g,'_').toLowerCase();s.id=slug;s.name=slug;s.setAttribute('autocomplete','off');s.innerHTML=`<option value="">${l}</option>`+o.map(x=>`<option>${x}</option>`).join('');s.onchange=()=>{if(s.value)f(s.value);s.value=''};t2.appendChild(s)};
const X=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const K='left:350px;top:170px;';
/* insert: shapes, chart, note, date, emoji, link, agenda */
const SP={Star:'<polygon points="50,5 61,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 39,38"/>',Triangle:'<polygon points="50,8 95,92 5,92"/>',Arrow:'<polygon points="5,35 60,35 60,12 95,50 60,88 60,65 5,65"/>',Hexagon:'<polygon points="25,8 75,8 98,50 75,92 25,92 2,50"/>',Heart:'<path d="M50 90C10 60 5 30 27 20 40 15 50 25 50 32 50 25 60 15 73 20 95 30 90 60 50 90Z"/>',Diamond:'<polygon points="50,4 96,50 50,96 4,50"/>',Plus:'<polygon points="38,5 62,5 62,38 95,38 95,62 62,62 62,95 38,95 38,62 5,62 5,38 38,38"/>',Bubble:'<path d="M8 10H92V70H40L20 92 24 70H8Z"/>'};
S('+ Shape',Object.keys(SP),k=>addfx(`<div class="fx" data-shape="S-${k}" style="${K}width:200px;height:200px;color:var(--ac)"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;display:block;pointer-events:none"><g fill="currentColor">${SP[k]}</g></svg></div>`));
B('+ Line chart',()=>addfx(`<div class="fx" data-shape="S-Chart" style="left:200px;top:170px;width:560px;height:260px;color:var(--ac)"><svg viewBox="0 0 300 150" preserveAspectRatio="none" style="width:100%;height:100%;display:block;pointer-events:none"><polyline fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" points="0,120 60,90 120,100 180,50 240,60 300,15"/><g fill="currentColor"><circle cx="0" cy="120" r="6"/><circle cx="60" cy="90" r="6"/><circle cx="120" cy="100" r="6"/><circle cx="180" cy="50" r="6"/><circle cx="240" cy="60" r="6"/><circle cx="300" cy="15" r="6"/></g></svg></div>`));
B('+ Sticky note',()=>addfx(`<div class="fx" contenteditable="true" style="${K}width:240px;padding:18px;background:#ffe066;color:#222;font-size:22px;rotate:-3deg;box-shadow:0 6px 14px #0004">Note…</div>`));
B('+ Date',()=>addfx(`<p class="fx" contenteditable="true" style="left:60px;top:470px;font-size:20px">${new Date().toLocaleDateString(undefined,{dateStyle:'long'})}</p>`));
S('+ Emoji',['😀','🚀','⭐','💡','✅','❤️','🔥','🎯','📈','🏆','🌍','🔒'],e=>addfx(`<div class="fx ico" contenteditable="true" style="left:400px;top:200px;font-size:96px">${e}</div>`));
B('Link',async ()=>{if(!hasTxt())return alert('Select some text first.');let u=((await sfPrompt('Link URL','https://'))||'').trim();if(u){if(!/^(https?:|mailto:|tel:|#)/i.test(u)){if(/^[a-z][a-z0-9+.-]*:/i.test(u))return alert('Only http(s), mailto and tel links are allowed.');u='https://'+u}document.execCommand('createLink',false,u);commit()}});
B('+ Agenda slide',()=>{const l=deck.slides.map(s=>{const h=X(s.h).querySelector('h1,h2');return h&&h.textContent.trim()}).filter(Boolean);deck.slides.splice(cur+1,0,{h:`<div class="s"><h2 contenteditable="true">Agenda</h2><ol>${l.map(x=>`<li contenteditable="true">${xe(x)}</li>`).join('')}</ol></div>`});go(cur+1)});
/* arrange: align, copy/paste, rotate, flip */
S('Align',['Left','Right','Top','Bottom','Middle','Center'],a=>{if(!selOK())return;const f=$('#frame').getBoundingClientRect(),r=sel.getBoundingClientRect(),k=f.width/SFW,c=getComputedStyle(sel),m=40*k;let dx=0,dy=0;
 if(a==='Left')dx=f.left+m-r.left;if(a==='Right')dx=f.right-m-r.right;if(a==='Center')dx=f.left+f.width/2-r.left-r.width/2;
 if(a==='Top')dy=f.top+m-r.top;if(a==='Bottom')dy=f.bottom-m-r.bottom;if(a==='Middle')dy=f.top+f.height/2-r.top-r.height/2;
 if(c.position==='static')sel.style.position='relative';sel.style.left=(parseFloat(c.left)||0)+dx/k+'px';sel.style.top=(parseFloat(c.top)||0)+dy/k+'px';commit()});
let clip='';
const cp=()=>{if(selOK())clip=sel.outerHTML.replace(/(class="[^"]*?)\bsel\b\s*/,'$1')},ps=()=>{if(!clip)return;addfx(clip);const c=getComputedStyle(sel);sel.style.left=(parseFloat(c.left)||0)+24+'px';sel.style.top=(parseFloat(c.top)||0)+24+'px';commit()};
B('Copy item',cp);B('Paste item',ps);
B('⟲ 15°',()=>{if(selOK()){sel.style.rotate=(parseFloat(sel.style.rotate)||0)-15+'deg';commit()}});
B('⟳ 15°',()=>{if(selOK()){sel.style.rotate=(parseFloat(sel.style.rotate)||0)+15+'deg';commit()}});
B('Flip ↔',()=>{if(selOK()){sel.style.scale=sel.style.scale==='-1 1'?'1':'-1 1';commit()}});
B('Flip ↕',()=>{if(selOK()){sel.style.scale=sel.style.scale==='1 -1'?'1':'1 -1';commit()}});
/* text tools */
B('Aa Case',()=>{if(!selOK())return;const c=['uppercase','lowercase','capitalize','none'];sel.style.textTransform=c[(c.indexOf(sel.style.textTransform)+1)%4];commit()});
B('• ⇄ 1.',()=>{if(!selOK())return;const l=sel.closest('ul,ol');if(!l)return alert('Select a list first.');const n=document.createElement(l.tagName==='UL'?'ol':'ul');n.innerHTML=l.innerHTML;n.setAttribute('style',l.getAttribute('style')||'');l.replaceWith(n);pick(n);commit()});
B('Clear format',()=>{document.execCommand('removeFormat');commit()});
B('Spellcheck',()=>{const f=$('#frame');f.spellcheck=!f.spellcheck;$('#stat').textContent='Spellcheck '+(f.spellcheck?'on':'off')});
/* deck tools */
B('Stats',()=>{const w=deck.slides.reduce((n,s)=>n+X(s.h).textContent.split(/\s+/).filter(Boolean).length,0);alert(`${deck.slides.length} slides · ${w} words · about ${Math.ceil(w/130)} min to present`)});
const lines=i=>[...X(deck.slides[i].h).querySelectorAll('h1,h2,h3,li,p')].map(x=>(x.tagName==='LI'?'  - ':'')+x.textContent.trim()).filter(Boolean);
B('Outline (.txt)',()=>dl(new Blob([deck.slides.map((_,i)=>`${i+1}. `+lines(i).join('\n')).join('\n\n')],{type:'text/plain'}),fname()+'-outline.txt'));
B('Notes (.txt)',()=>dl(new Blob([deck.slides.map((s,i)=>`Slide ${i+1}: ${s.n||''}`).join('\n\n')],{type:'text/plain'}),fname()+'-notes.txt'));
B('Handout (print)',()=>{const w=open('','_blank');if(!w)return alert('Allow pop-ups.');const st=window.sfPopupHeadCss();
 w.document.write(`<!DOCTYPE html><title>Handout</title>${st}<style>body{display:block!important;overflow:auto!important;background:#fff!important;color:#000}.hr{display:flex;gap:16px;margin:12px;break-inside:avoid}.hw{width:480px;height:270px;overflow:hidden;flex:none;border:1px solid #ccc}.hn{flex:1;font:14px system-ui;white-space:pre-wrap;background:repeating-linear-gradient(#fff 0 27px,#ccc 27px 28px)}</style><body data-th="${deck.theme}">`+deck.slides.map((s,i)=>`<div class="hr"><div class="hw"><div class="slide"${sa(s)} style="transform:scale(.5);transform-origin:0 0">${plain(s.h)}${ft(i)}</div></div><div class="hn">${xe(s.n||'')}</div></div>`).join('')+'</body>');w.document.close();setTimeout(()=>w.print(),500)});
B('New deck',async ()=>{if((await sfConfirm('Start a new blank presentation? Unsaved work is lost.'))){const _bk=deck.brand,_lg=deck.logo;deck={name:'Untitled presentation',theme:'white',slides:[{h:'<div class="s"></div>'}]};if(_bk&&_bk.on){deck.brand=_bk;if(_lg)deck.logo=_lg}cur=0;render()}});
/* slide-show extras: spotlight (S), overview (O), talk timer (T) */
const pres=$('#pres');let tend=0;
const sp=document.createElement('div');sp.id='spot';const tm=document.createElement('div');tm.id='ptm';const ov=document.createElement('div');ov.id='ov';pres.append(sp,tm,ov);
pres.addEventListener('mousemove',e=>{sp.style.setProperty('--x',e.clientX+'px');sp.style.setProperty('--y',e.clientY+'px')});
ov.onclick=e=>{e.stopPropagation();const t=e.target.closest('[data-i]');if(t){pi=+t.dataset.i;show()}ov.style.display='none'};
setInterval(()=>{if(!tend||!pres.classList.contains('on')){tm.style.display='none';return}const r=Math.round((tend-Date.now())/1e3),a=Math.abs(r);tm.style.display='block';tm.style.color=r<0?'#ff6b6b':'#fff';tm.textContent=(r<0?'-':'')+`${a/60|0}:${String(a%60).padStart(2,'0')}`},500);
/* keyboard */
addEventListener('keydown',async e=>{const k=e.key.toLowerCase();
 if(pres.classList.contains('on')){if(k==='s')sp.classList.toggle('on');else if(k==='o'){ov.innerHTML=deck.slides.map((s,i)=>`<div class="ot" data-i="${i}"><div class="slide"${sa(s)}>${plain(s.h)}${ft(i)}</div></div>`).join('');ov.style.display='grid'}else if(k==='t'){const m=+(await sfPrompt('Talk length in minutes?',15));if(m>0)tend=Date.now()+m*6e4}return}
 const a=document.activeElement,ed=a&&(a.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(a.tagName));
 if(e.key==='F5'){e.preventDefault();if(!e.shiftKey)go(0);$('#play').click()}

 else if(e.ctrlKey&&k==='m'){e.preventDefault();$('#add').click()}
 else if(e.ctrlKey&&e.shiftKey&&e.key==='ArrowUp'){e.preventDefault();$('#up').click()}
 else if(e.ctrlKey&&e.shiftKey&&e.key==='ArrowDown'){e.preventDefault();$('#dn').click()}
 else if(e.ctrlKey&&e.shiftKey&&k==='c'){e.preventDefault();cp()}
 else if(e.ctrlKey&&e.shiftKey&&k==='v'){e.preventDefault();ps()}
 else if(!ed&&e.key==='PageDown')go(cur+1);else if(!ed&&e.key==='PageUp')go(cur-1);
});
})();
;
/* JS#013 (L5607-5660) */
(()=>{
const pres=$('#pres'),t2=$('#t2');
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onclick=f;t2.appendChild(b)};
const X=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
/* status chip: saved time, slide n/N, words */
$('header').insertAdjacentHTML('beforeend','<span id="chip" style="font-size:12px;opacity:.7;white-space:nowrap"></span>');
const _sv=save;save=function(){_sv();const _h=deck.slides[cur].h,_W=(window.__sfW=window.__sfW||new Map());let w=_W.get(_h);if(w===undefined){w=X(_h.replace(/<img\b[^>]*>/gi,'')).textContent.split(/\s+/).filter(Boolean).length;if(_W.size>400)_W.clear();_W.set(_h,w)}$('#chip').textContent=`${saveOK?'Saved':'NOT saved (storage full)'} ${new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})} · slide ${cur+1}/${deck.slides.length} · ${w} words`};
/* drop or paste an image onto the slide */
const feed=f=>{if(!f||!/^image\//.test(f.type))return false;const dt=new DataTransfer();dt.items.add(f);const i=$('#imgf');i.files=dt.files;i.dispatchEvent(new Event('change'));return true};
$('#stagebox').addEventListener('dragover',e=>e.preventDefault());
$('#stagebox').addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(feed(f)){e.preventDefault();return}
 if(f&&/\.json$/i.test(f.name)){e.preventDefault();const dt=new DataTransfer();dt.items.add(f);const i=$('#pf');i.files=dt.files;i.dispatchEvent(new Event('change'))}});
addEventListener('paste',e=>{const a=document.activeElement;if(a&&(a.isContentEditable||/INPUT|TEXTAREA/.test(a.tagName)))return;const it=[...(e.clipboardData?e.clipboardData.items:[])].find(x=>x.type.startsWith('image/'));if(it&&feed(it.getAsFile()))e.preventDefault()});
/* right-click menu on slide thumbnails */
const cm=document.createElement('div');cm.id='cm';document.body.appendChild(cm);let acts=[];
$('#side').addEventListener('contextmenu',e=>{const it=e.target.closest('.item');if(!it)return;e.preventDefault();go(+it.dataset.i);
 acts=[['Duplicate',()=>$('#dup').click()],['Hide / show',()=>$('#hdb').click()],['Move to first',()=>mvTo(cur,0)],['Move to last',()=>mvTo(cur,deck.slides.length-1)],['New slide after',()=>$('#add').click()],['Delete',()=>$('#del').click()]];
 cm.innerHTML=acts.map((a,j)=>`<button data-j="${j}">${a[0]}</button>`).join('');cm.style.display='flex';cm.style.left=Math.min(e.clientX,innerWidth-170)+'px';cm.style.top=Math.min(e.clientY,innerHeight-260)+'px'});
cm.onclick=e=>{const b=e.target.closest('button');if(b)acts[+b.dataset.j][1]()};
(()=>{let tm=0,lp=0,x0=0,y0=0;const sd=$('#side');
 sd.addEventListener('touchstart',e=>{const it=e.target.closest('.item');if(!it||e.touches.length!==1)return;const t=e.touches[0];x0=t.clientX;y0=t.clientY;clearTimeout(tm);
  tm=setTimeout(()=>{lp=Date.now();it.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:x0,clientY:y0}))},550)},{passive:true});
 sd.addEventListener('touchmove',e=>{const t=e.touches[0];if(Math.abs(t.clientX-x0)+Math.abs(t.clientY-y0)>10)clearTimeout(tm)},{passive:true});
 ['touchend','touchcancel'].forEach(k=>sd.addEventListener(k,()=>clearTimeout(tm),{passive:true}));
 sd.addEventListener('click',e=>{if(Date.now()-lp<900){e.stopPropagation();e.preventDefault();lp=0}},true)})();
document.addEventListener('click',()=>{cm.style.display='none'});
/* focus mode */
document.body.insertAdjacentHTML('beforeend','<button class="btn" id="fxb">Exit focus</button>');
const foc=()=>{document.body.classList.toggle('foc');dispatchEvent(new Event('resize'))};
B('Focus mode',foc);$('#fxb').onclick=foc;
/* rehearse timings */
let rec=false,pl=-1,pt=0;
const mark=()=>{if(rec&&pl>=0)deck.slides[pl].dur=Math.max(1,Math.round((Date.now()-pt)/1e3))};
const _sh=show;show=function(){mark();_sh();pl=pi;pt=Date.now();
 if(!rec&&deck.useT&&deck.slides[pi].dur){clearTimeout(window._at);window._at=setTimeout(()=>{if(pres.classList.contains('on')&&pi<deck.slides.length-1){pi++;show()}},deck.slides[pi].dur*1e3)}};
new MutationObserver(()=>{if(!pres.classList.contains('on')&&rec){mark();rec=false;pl=-1;deck.useT=true;save();$('#stat').textContent='Timings saved and switched on'}}).observe(pres,{attributes:true,attributeFilter:['class']});
B('Rehearse timings',()=>{rec=true;pl=-1;go(0);$('#play').click()});
B('Use timings: '+(deck.useT?'on':'off'),function(){deck.useT=!deck.useT;this.textContent='Use timings: '+(deck.useT?'on':'off');save()});
/* more insert / edit tools */
B('+ Code block',()=>addfx(`<pre class="fx" contenteditable="true" style="left:80px;top:150px;width:800px;padding:20px;background:#0d1117;color:#e6edf3;font:22px/1.4 'Courier New',monospace;border-radius:10px;white-space:pre-wrap;margin:0">function hello() {\n  return "hi";\n}</pre>`));
B('Auto-fit text',()=>{if(!selOK())return;let f=parseFloat(getComputedStyle(sel).fontSize),n=0;while(sel.scrollHeight>sel.clientHeight+2&&f>10&&n++<60){f-=2;sel.style.fontSize=f+'px'}commit()});
B('Alt text',async ()=>{if(!selOK())return;const im=sel.matches('img')?sel:sel.querySelector('img');if(!im)return alert('Select an image first.');const a=(await sfPrompt('Describe this image for accessibility',im.alt||''));if(a!==null){im.alt=a;commit()}});
/* keys: W white screen; Ctrl+G go to slide; F focus */
addEventListener('keydown',async e=>{const k=e.key.toLowerCase();
 if(pres.classList.contains('on')){if(k==='w')pres.classList.toggle('wht');return}
 const a=document.activeElement,ed=a&&(a.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(a.tagName));
 if(e.ctrlKey&&k==='g'){e.preventDefault();const n=+(await sfPrompt('Go to slide number',cur+1));if(n)go(n-1)}
 else if(!ed&&!e.ctrlKey&&!e.altKey&&k==='f')foc();
 else if(e.key==='Escape'&&document.body.classList.contains('foc'))foc();
});
save();
})();
;
/* JS#014 (L5671-5724) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m},X=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const B=(l,f,id)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;if(id)b.id=id;b.onclick=f;t2.appendChild(b)};
const D=(id,h)=>{const d=document.createElement('dialog');d.id=id;d.innerHTML=h;document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.close()});return d};
const nm=()=>(deck.name||'presentation').replace(/[^\w\- ]+/g,'')||'presentation';
/* 1. Command palette (Ctrl/Cmd+K) */
const cp=D('cp','<input id="cpi" placeholder="Type a command…  (Ctrl+K)" aria-label="Command"><div id="cpl"></div>');
let it=[],fi=0;
const draw=()=>{const q=$('#cpi').value.toLowerCase();it=[...document.querySelectorAll('header .btn,#tools .btn,#t2 .btn')].filter(b=>b.tagName==='BUTTON'&&b.textContent.trim()&&b.textContent.toLowerCase().includes(q)).slice(0,40);fi=Math.min(fi,Math.max(0,it.length-1));$('#cpl').innerHTML=it.map((b,i)=>`<button data-i="${i}" class="${i===fi?'on':''}">${xe(b.textContent.trim())}</button>`).join('')||'<p style="opacity:.6;padding:8px">No match</p>'};
const run=i=>{const b=it[i];if(b){cp.close();setTimeout(()=>b.click(),30)}};
const openCP=()=>{$('#cpi').value='';fi=0;draw();cp.showModal();$('#cpi').focus()};
$('#cpi').oninput=()=>{fi=0;draw()};
$('#cpi').onkeydown=e=>{if(e.key==='ArrowDown'){fi=Math.min(it.length-1,fi+1);draw();e.preventDefault()}else if(e.key==='ArrowUp'){fi=Math.max(0,fi-1);draw();e.preventDefault()}else if(e.key==='Enter'){e.preventDefault();run(fi)}e.stopPropagation()};
$('#cpl').onclick=e=>{const b=e.target.closest('button');if(b)run(+b.dataset.i)};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!$('#pres').classList.contains('on')){e.preventDefault();openCP()}});
B('⌘ Commands',openCP);
/* 2. Deck check */
const ck=D('ck','<div style="display:flex;justify-content:space-between;align-items:center"><b>Deck check</b><button class="btn" id="ckx">Close</button></div><div id="ckl" style="margin-top:8px;max-height:60vh;overflow:auto"></div>');
$('#ckx').onclick=()=>ck.close();
B('Deck check',()=>{const o=[],n=deck.slides.length;
 deck.slides.forEach((s,i)=>{const d=X(s.h),w=d.textContent.split(/\s+/).filter(Boolean).length,k=i+1,add=m=>{if(!o.some(r=>r[0]===k&&r[1]===m))o.push([k,m])};
  if(!d.querySelector('h1,h2'))add('No heading');
  if(w>90)add(`Text-heavy (${w} words)`);
  if(w<3&&!d.querySelector('img,h1,h2'))add('Nearly empty');
  {const tx=d.textContent,ph=/Presentation title|Your name|Your company|Your role|Your presentation title|name@example\.com|Replace this text|Add amount|Add your answer|Metric (one|two|three)|Type your text|Option [AB]\b|Slide heading|New section name/i.exec(tx);if(ph)add('Sample text left: "'+ph[0]+'"')}
  if(s.hide)add('Hidden in the show');
  d.querySelectorAll('img').forEach(im=>{if(!im.alt)add('Image missing alt text')});
  d.querySelectorAll('[style*="font-size"]').forEach(e=>{const f=parseFloat(e.style.fontSize);if(f&&f<16&&e.textContent.trim())add(`Tiny text (${f}px)`)});
  if(!(s.n||'').trim()&&i>0&&i<n-1)add('No speaker notes')});
 $('#ckl').innerHTML=o.length?o.map(r=>`<button class="ckr" data-i="${r[0]-1}"><b>Slide ${r[0]}</b> · ${xe(r[1])}</button>`).join(''):'<p>No issues found across '+n+' slides.</p>';
 ck.showModal()});
$('#ckl').onclick=e=>{const b=e.target.closest('[data-i]');if(b){ck.close();go(+b.dataset.i)}};
/* 3. Snapshots (version history, kept in this browser) */
const sn=D('sn','<div style="display:flex;justify-content:space-between;align-items:center"><b>Snapshots</b><span><button class="btn" id="snn">Save snapshot</button> <button class="btn" id="snx">Close</button></span></div><div id="snl" style="margin-top:8px;max-height:60vh;overflow:auto"></div>');
const getS=()=>{try{return JSON.parse(localStorage.getItem('slidebeta-snaps')||'[]')}catch(e){return[]}};
const putS=a=>{try{localStorage.setItem('slidebeta-snaps',JSON.stringify(a))}catch(e){alert('Not enough browser storage for another snapshot. Delete an old one or use Save project.')}};
const drawS=()=>{const a=getS();$('#snl').innerHTML=a.length?a.map((s,i)=>`<div class="sr"><span>${xe(s.l)}<br><small style="opacity:.6">${new Date(s.t).toLocaleString()} · ${s.d.slides.length} slides</small></span><button class="btn" data-r="${i}">Restore</button><button class="btn" data-x="${i}">Delete</button></div>`).join(''):'<p style="opacity:.7">No snapshots yet. Save one before a big change.</p>'};
$('#snx').onclick=()=>sn.close();
$('#snn').onclick=async ()=>{const l=(await sfPrompt('Snapshot name',deck.name||'Snapshot'));if(l===null)return;const a=getS();a.unshift({l:l||'Snapshot',t:Date.now(),d:JSON.parse(JSON.stringify(deck))});putS(a.slice(0,15));drawS()};
$('#snl').onclick=async e=>{const a=getS(),r=e.target.dataset.r,x=e.target.dataset.x;
 if(r!=null&&(await sfConfirm('Replace the current deck with this snapshot?'))){deck=JSON.parse(JSON.stringify(a[r].d));cur=0;render();save();sn.close();st('Snapshot restored')}
 else if(x!=null){a.splice(+x,1);putS(a);drawS()}};
B('Snapshots',()=>{drawS();sn.showModal()});
/* 4. Extra exports */
B('PowerPoint: this slide',()=>exportPptx([deck.slides[cur]]));
B('Slide → PNG',async()=>{try{st('Rendering…');const s=await shot(deck.slides[cur].h,deck.slides[cur].th,cur,true);dl(new Blob([s.png],{type:'image/png'}),`${nm()}-slide-${cur+1}.png`);st('PNG downloaded')}catch(e){alert('PNG export failed: '+e.message)}});
B('Markdown (.md)',()=>{const md=deck.slides.map((s,i)=>{const d=X(s.h),h=d.querySelector('h1,h2'),t=h?h.textContent.trim():'Slide '+(i+1);
 const body=[...d.querySelectorAll('li,p,h3,td,th')].filter(e=>!h||!h.contains(e)).map(e=>e.tagName==='LI'?'- '+e.textContent.trim():e.tagName==='H3'?'### '+e.textContent.trim():e.textContent.trim()).filter(Boolean);
 return `## ${t}\n\n${body.join('\n')}${s.n?`\n\n> Notes: ${s.n.replace(/\n/g,' ')}`:''}`}).join('\n\n---\n\n');
 dl(new Blob([`# ${deck.name}\n\n${md}\n`],{type:'text/markdown'}),nm()+'.md')});
B('Reverse order',async ()=>{if((await sfConfirm('Reverse the order of all slides?'))){deck.slides.reverse();cur=0;render();save()}});
})();
;
/* JS#015 (L5725-5728) */
/* auto-snapshot before destructive actions */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!/^(New deck|Reverse order)$/.test(b.textContent.trim()))return;try{const a=JSON.parse(localStorage.getItem('slidebeta-snaps')||'[]');a.unshift({l:'Auto: before '+b.textContent.trim().toLowerCase(),t:Date.now(),d:JSON.parse(JSON.stringify(deck))});localStorage.setItem('slidebeta-snaps',JSON.stringify(a.slice(0,15)))}catch(_){}},true);
;
/* JS#016 (L5729-5797) */
$('#hx').onclick=e=>{e.stopPropagation();$('#rmx').click()};
/* Paste as table: turns copied spreadsheet cells (tabs) or CSV text into an editable table */
(()=>{const t2=$('#t2');
const parse=t=>{const sep=t.includes('\t')?'\t':',';return t.replace(/\r/g,'').split('\n').filter(l=>l.trim()).slice(0,12).map(l=>l.split(sep).slice(0,8).map(c=>c.trim().replace(/^"(.*)"$/,'$1')))};
const html=rows=>{const n=Math.max(...rows.map(r=>r.length));const cell=(tag,c)=>`<${tag} contenteditable="true">${xe(c||'')}</${tag}>`;
 return `<div class="fx" style="left:100px;top:150px;width:760px"><table class="tbl">${rows.map((r,i)=>'<tr>'+Array.from({length:n},(_,j)=>cell(i?'td':'th',r[j])).join('')+'</tr>').join('')}</table></div>`};
window.sfTableFromText=t=>{const r=parse(t);return r.length?html(r):''};
const b=document.createElement('button');b.className='btn';b.textContent='Paste as table';b.title='Copy cells from Excel/Sheets (or CSV text), then click';
b.onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(_){}
 if(!t||!t.trim())t=(await sfPrompt('Paste your spreadsheet cells or CSV text here:'))||'';
 const h=window.sfTableFromText(t);if(!h){$('#stat').textContent='Nothing to turn into a table';return}
 addfx(h);$('#stat').textContent='Table added: tap a cell to edit, use + Row / + Col to grow it'};
t2.appendChild(b)})();
/* Table -> bar chart: first column = labels, second column = numbers */
(()=>{const t2=$('#t2');
window.sfBarsFromTable=t=>{const rows=[...t.rows].slice(1,11).map(r=>[r.cells[0]?r.cells[0].textContent.trim():'',parseFloat(((r.cells[1]&&r.cells[1].textContent)||'').replace(/[^\d.\-]/g,''))]).filter(r=>isFinite(r[1]));
 if(!rows.length)return'';const mx=Math.max(...rows.map(r=>Math.abs(r[1])),1e-9);
 return `<div class="fx" style="left:120px;top:110px;width:720px;height:320px"><div class="bars" style="height:100%;gap:14px">${rows.map(r=>`<div contenteditable="true" style="height:${Math.max(6,Math.round(Math.abs(r[1])/mx*100))}%;font-size:18px">${xe(r[0])}<br>${xe(String(r[1]))}</div>`).join('')}</div></div>`};
const b=document.createElement('button');b.className='btn';b.textContent='Table → bar chart';b.title='Select a table (or a cell). First column = labels, second column = numbers';
b.onclick=()=>{const t=(sel&&sel.isConnected&&(sel.closest('table')||sel.querySelector('table')))||document.querySelector('#frame .slide table');
 if(!t){$('#stat').textContent='Select or add a table first';return}
 const h=window.sfBarsFromTable(t);if(!h){$('#stat').textContent='Need numbers in the second column';return}
 addfx(h);$('#stat').textContent='Bar chart added: tap a bar, then Set value to change it'};
t2.appendChild(b)})();
/* slide list: hover / screen-reader title = the slide's heading */
(()=>{const _s=side;side=function(){_s.apply(this,arguments);const d=document.createElement('div'),TC=(window.__sfTC=window.__sfTC||new Map());
 document.querySelectorAll('#side .item').forEach((el,i)=>{const sl=deck.slides[i];if(!sl)return;let t=TC.get(sl.h);if(t===undefined){d.innerHTML=sl.h.replace(/<img\b[^>]*>/gi,'').replace(/url\(\s*["']?data:[^)]*\)/gi,'');const h=d.querySelector('h1,h2,h3,p');t=(h?h.textContent:'').replace(/\s+/g,' ').trim().slice(0,70);if(TC.size>500)TC.clear();TC.set(sl.h,t)}
  el.title=t?`${i+1}. ${t}`:`Slide ${i+1}`;el.setAttribute('aria-label',t?`Slide ${i+1}: ${t}`:`Slide ${i+1}`)})};side()})();
/* footer stats: number of words and number of slide (clean, no clutter) */
(()=>{const n=$('#notes'),o=$('#nsec');
 const getSlideWords=()=>{try{const frSl=document.querySelector('#frame .slide');if(frSl){return(frSl.textContent.match(/\S+/g)||[]).length}const sl=(typeof deck!=='undefined'&&deck.slides&&deck.slides[cur])?deck.slides[cur]:null;if(!sl)return 0;const tmp=document.createElement('div');tmp.innerHTML=sl.h||'';return(tmp.textContent.match(/\S+/g)||[]).length}catch(e){return 0}};
 let _updT=0;
 const updNow=()=>{if(!o)return;
  const nw=(n&&n.value?n.value.match(/\S+/g)||[]:[]).length;
  const sw=getSlideWords();
  const w=nw>0?nw:sw;
  const total=(typeof deck!=='undefined'&&deck.slides&&deck.slides.length)?deck.slides.length:1;
  const slideNum=(typeof cur!=='undefined'?cur+1:1);
  o.textContent=`${w} word${w===1?'':'s'} · Slide ${slideNum} of ${total}`;
  o.title=`Slide ${slideNum} of ${total} (${sw} words on slide, ${nw} words in notes)`;
 };
 const updSoon=()=>{clearTimeout(_updT);_updT=setTimeout(updNow,120)};
 if(n)n.addEventListener('input',updSoon);
 document.addEventListener('input',e=>{if(e.target&&e.target.closest&&e.target.closest('#frame'))updSoon()});
 const _st=stage;stage=function(){_st.apply(this,arguments);updNow()};
 const _go=typeof go==='function'?go:null;if(_go){go=function(){const r=_go.apply(this,arguments);updNow();return r}};
 const _side=typeof side==='function'?side:null;if(_side){side=function(){const r=_side.apply(this,arguments);updNow();return r}};
 updNow();
 try{const stEl=document.getElementById('stat');if(stEl){let _last='';/* Step 22: toast() writes back into #stat, which re-triggered this observer forever - toasts never expired and the page re-rendered them every frame. Only a genuinely new status text is toasted now. */new MutationObserver(()=>{const txt=(stEl.textContent||'').trim();if(txt&&txt!==_last&&window.sfToast&&!/^Slide \d+ of \d+/.test(txt)){_last=txt;window.sfToast(txt);_last=(stEl.textContent||'').trim()}}).observe(stEl,{childList:true,characterData:true,subtree:true})}}catch(e){}
})();
/* two tabs open on the same deck: never silently overwrite the other tab's work */
(()=>{let stale=false,nv=null;const bar=document.createElement('div');bar.id='stb';bar.setAttribute('role','alert');
 bar.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);top:8px;z-index:300;background:#b45309;color:#fff;padding:8px 12px;border-radius:10px;font:13px system-ui,sans-serif;box-shadow:0 6px 20px #0006;gap:8px;align-items:center;flex-wrap:wrap;max-width:94vw';
 bar.innerHTML='<span>This deck was changed in another tab.</span><button class="btn" id="stl">Load that version</button><button class="btn" id="stk">Keep this one</button>';document.body.appendChild(bar);
 const hide=()=>{stale=false;bar.style.display='none'};
 const _f=flushSave;flushSave=function(){if(stale)return;return _f.apply(this,arguments)};
 addEventListener('storage',e=>{if(e.key!=='slidebeta-deck'||!e.newValue)return;try{const d=JSON.parse(e.newValue);if(!d||!Array.isArray(d.slides)||!d.slides.length||(d.ts&&d.ts===deck.ts))return;nv=d}catch(_){return}stale=true;bar.style.display='flex'});
 $('#stl').onclick=()=>{if(nv){deck=nv;cur=Math.min(cur,deck.slides.length-1)}hide();render()};
 $('#stk').onclick=()=>{hide();flushSave()}})();
/* remember light / dark interface choice */
try{const u=localStorage.getItem('slidebeta-ui');if(u==='dark'||u==='light'){document.documentElement.dataset.theme=u;$('#mode').textContent=u==='dark'?'Light UI':'Dark UI'}}catch(_){}
$('#mode').addEventListener('click',()=>{try{localStorage.setItem('slidebeta-ui',document.documentElement.dataset.theme)}catch(_){}});
/* restore a newer copy from the browser database (used when localStorage is full or was cleared) */
try{idbGet().then(t=>{if(!t)return;const d=JSON.parse(t);if(d&&Array.isArray(d.slides)&&d.slides.length&&!sfOldSample(d)&&(d.ts||0)>(deck.ts||0)){deck=d;cur=0;render()}}).catch(()=>{})}catch(e){}
(()=>{const t2=$('#t2');let on=false;try{on=localStorage.getItem('slidebeta-more')==='1'}catch(e){}
$('#fmtb').insertAdjacentHTML('afterend','<button class="btn" id="mtb" aria-expanded="false">More tools ▾</button><button class="btn" id="cmb" title="Search every command (Ctrl+K)">Find a command</button>');
const set=v=>{on=v;t2.classList.toggle('off',!on);$('#mtb').textContent=on?'More tools ▴':'More tools ▾';$('#mtb').setAttribute('aria-expanded',on);try{localStorage.setItem('slidebeta-more',on?'1':'0')}catch(e){}dispatchEvent(new Event('resize'))};
$('#mtb').onclick=()=>set(!on);
$('#cmb').onclick=()=>{const b=[...t2.children].find(x=>x.textContent.trim()==='⌘ Commands');if(b)b.click()};
set(on)})();
;
/* JS#017 (L5802-5838) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m},pres=$('#pres');
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onclick=f;t2.appendChild(b)};
const D=(id,h)=>{const d=document.createElement('dialog');d.id=id;d.style.cssText='width:min(520px,92vw);border:1px solid var(--ul);border-radius:12px;background:var(--ub);color:var(--uf)';d.innerHTML=h;document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.close()});return d};
const E=' contenteditable="true"';
/* 1. Shapes gallery */
const SH={Rectangle:'',Rounded:'',Triangle:'polygon(50% 0,100% 100%,0 100%)',Diamond:'polygon(50% 0,100% 50%,50% 100%,0 50%)',Pentagon:'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)',Hexagon:'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)',Star:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)','Arrow →':'polygon(0 25%,60% 25%,60% 0,100% 50%,60% 100%,60% 75%,0 75%)',Chevron:'polygon(0 0,70% 0,100% 50%,70% 100%,0 100%,30% 50%)',Callout:'polygon(0 0,100% 0,100% 75%,30% 75%,15% 100%,15% 75%,0 75%)',Cross:'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',Banner:'polygon(0 0,100% 0,90% 50%,100% 100%,0 100%)'};
const sd=D('shd','<b>Insert shape</b><div class="shg"></div>');
sd.querySelector('.shg').innerHTML=Object.keys(SH).map(k=>`<button>${k}</button>`).join('');
sd.querySelector('.shg').onclick=e=>{const k=e.target.textContent;if(!(k in SH))return;sd.close();
 addfx(`<div class="fx"${E} style="left:340px;top:170px;width:280px;height:200px;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font-size:26px;background:linear-gradient(135deg,var(--ac),var(--ac2));${SH[k]?'clip-path:'+SH[k]+';':''}${k==='Rounded'?'border-radius:32px;':''}">${k}</div>`)};
B('+ More shapes',()=>sd.showModal());
/* 2. Diagram builder */
const dg=D('dgd','<b>Insert diagram</b><div class="shg"><button>Process</button><button>Cycle</button><button>Pyramid</button><button>Funnel</button><button>Hierarchy</button><button>Venn</button></div><p style="font-size:12px;opacity:.7">Every box is editable text.</p>');
const bx=(l,t,w,h,x,y,c)=>`<div class="fx"${E} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font-size:24px;background:${c||'linear-gradient(135deg,var(--ac),var(--ac2))'};${t}">${l}</div>`;
const DG={
Process:()=>[1,2,3,4].map((n,i)=>bx('Step '+n,'clip-path:polygon(0 0,85% 0,100% 50%,85% 100%,0 100%,15% 50%)',230,110,50+i*215,215)).join(''),
Cycle:()=>[0,1,2,3].map(i=>{const a=i*Math.PI/2-Math.PI/2;return bx('Stage '+(i+1),'border-radius:60px',180,90,390+Math.cos(a)*250,235+Math.sin(a)*150)}).join(''),
Pyramid:()=>[0,1,2,3].map(i=>{const w=120+i*170,pw=i?w-170:0,n=((w-pw)/2/w*100).toFixed(1);return bx('Level '+(4-i),i?`clip-path:polygon(${n}% 0,${100-n}% 0,100% 100%,0 100%)`:'clip-path:polygon(50% 0,100% 100%,0 100%)',w,80,480-w/2,120+i*90)}).join(''),
Funnel:()=>[0,1,2,3].map(i=>{const w=760-i*170,nw=i<3?w-170:w*.5,n=((w-nw)/2/w*100).toFixed(1);return bx('Stage '+(i+1),`clip-path:polygon(0 0,100% 0,${100-n}% 100%,${n}% 100%)`,w,80,480-w/2,120+i*90,`hsl(${215-i*20} 70% ${45+i*6}%)`)}).join(''),
Hierarchy:()=>bx('Top','',200,80,380,110)+[0,1,2].map(i=>bx('Team '+(i+1),'',200,80,130+i*250,300)).join(''),
Venn:()=>[0,1,2].map(i=>bx('Set '+'ABC'[i],'border-radius:50%;opacity:.7',250,250,[260,400,330][i],[130,130,260][i],['var(--ac)','var(--ac2)','#e8a13a'][i])).join('')};
dg.querySelector('.shg').onclick=e=>{const f=DG[e.target.textContent];if(!f)return;dg.close();const sl=$('#frame .slide');sl.insertAdjacentHTML('beforeend',f());prep();commit();st('Diagram added: tap any box to restyle')};
B('+ Diagram',()=>dg.showModal());
/* 3. Symbols / emoji */
const sy=D('syd','<b>Insert symbol</b><div class="shg" style="grid-template-columns:repeat(8,1fr)"></div>');
sy.querySelector('.shg').innerHTML='✓ ✗ ★ ☆ ♥ ⚡ ☀ ☁ ➜ ⇒ ⚠ ✉ ☎ ⚙ ⌚ ✎ 🚀 💡 🎯 📈 📊 🔒 🌍 ⭐ 👍 🔥 ✅ ❌ 📌 🧠 ⏰ 🏆'.split(' ').map(s=>`<button>${s}</button>`).join('');
sy.querySelector('.shg').onclick=e=>{const s=e.target.textContent;if(s.length>4)return;sy.close();addfx(`<div class="fx"${E} style="left:420px;top:210px;font-size:96px;line-height:1">${s}</div>`)};
B('+ Symbol',()=>sy.showModal());
/* 5. Duplicate slide xN, slide background gradient, guides */
B('Duplicate ×N',async ()=>{const n=Math.min(20,+(await sfPrompt('How many copies?','3'))||0);for(let i=0;i<n;i++)deck.slides.splice(cur+1,0,JSON.parse(JSON.stringify(deck.slides[cur])));render();save()});
B('Random background',()=>{const r=()=>Math.floor(Math.random()*360),a=r();const sl=$('#frame .slide .s')||$('#frame .slide');sl.style.background=`linear-gradient(${r()}deg,hsl(${a} 65% 32%),hsl(${(a+50)%360} 70% 22%))`;sl.style.color='#fff';commit()});
const gd=document.createElement('div');gd.id='gd';$('#stagebox').appendChild(gd);
B('Guides',()=>{gd.style.display=gd.style.display==='block'?'none':'block'});
})();
;
/* JS#018 (L5839-5868) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m},fmt=$('#fmt');
const B=(l,f,p)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;(p||t2).appendChild(b);return b};
const ok=()=>{if(!sel||!sel.isConnected){st('Tap an item on the slide first.');return false}return true};
/* text: strikethrough, superscript, subscript */
[['S̶','strikeThrough','Strikethrough'],['x²','superscript','Superscript'],['x₂','subscript','Subscript']].forEach(([l,c,t])=>{const b=B(l,()=>{document.execCommand(c);commit()},fmt);b.title=t;b.setAttribute('aria-label',t)});
/* align item to slide edges */
const al=document.createElement('select');al.className='btn';al.id='sf_al_edge';al.name='sf_al_edge';al.setAttribute('autocomplete','off');al.setAttribute('aria-label','Align to slide edge');al.innerHTML='<option value="">Align to edge…</option><option value="l">Left edge</option><option value="r">Right edge</option><option value="t">Top edge</option><option value="b">Bottom edge</option>';t2.appendChild(al);
al.onchange=()=>{const k=al.value;al.value='';if(!k||!ok())return;const fr=$('#frame').getBoundingClientRect(),r=sel.getBoundingClientRect(),s=fr.width/SFW,M=24;
 let dx=0,dy=0;if(k==='l')dx=(fr.left-r.left)/s+M;if(k==='r')dx=(fr.right-r.right)/s-M;if(k==='t')dy=(fr.top-r.top)/s+M;if(k==='b')dy=(fr.bottom-r.bottom)/s-M;
 const x=(+sel.dataset.x||0)+dx,y=(+sel.dataset.y||0)+dy;sel.dataset.x=x;sel.dataset.y=y;sel.style.transform=`translate(${x}px,${y}px) scale(${+sel.dataset.z||1})`;commit()};
/* lock / unlock item */
const hd=$('#hd');['pointerdown','mousedown','touchstart'].forEach(ev=>hd.addEventListener(ev,e=>{if(sel&&sel.dataset.lock){e.stopImmediatePropagation();e.preventDefault();st('Item is locked: use Lock / unlock to move it')}},true));
B('Lock / unlock',()=>{if(!ok())return;if(sel.dataset.lock){delete sel.dataset.lock;st('Item unlocked')}else{sel.dataset.lock='1';st('Item locked: it cannot be dragged')}commit()});
/* format painter */
let ps=null;const KEEP=/^(left|top|width|height|transform|position)$/;
B('Copy style',()=>{if(!ok())return;ps=[...sel.style].filter(p=>!KEEP.test(p)).map(p=>[p,sel.style.getPropertyValue(p)]);st('Style copied: select another item, then Paste style')});
B('Paste style',()=>{if(!ok())return;if(!ps)return st('Copy a style first');ps.forEach(([p,v])=>sel.style.setProperty(p,v));commit();st('Style pasted')});
/* image filters */
const FL=['','grayscale(1)','sepia(.8)','blur(3px)','brightness(1.3)','contrast(1.4)','saturate(2)','invert(1)'],FN=['none','Grayscale','Sepia','Blur','Bright','Contrast','Vivid','Invert'];
B('Image filter',()=>{if(!ok())return;const im=sel.matches('img')?sel:sel.querySelector('img');if(!im)return st('Select an image first');const i=(FL.indexOf(im.style.filter)+1)%FL.length;im.style.filter=FL[i];commit();st('Filter: '+FN[i])});
/* text outline / glow */
B('Text glow',()=>{if(!ok())return;sel.style.textShadow=sel.style.textShadow?'':'0 0 12px var(--ac),0 0 28px var(--ac2)';commit()});
/* apply this slide's background to all slides */
B('Background → all slides',async ()=>{const bg=($('#frame .slide .s')||{style:{}}).style.background;if(!bg)return st('Set a background on this slide first (Random background or colour pickers)');
 if(!(await sfConfirm('Apply this slide\'s background to every slide?')))return;deck.slides.forEach(s=>{const d=document.createElement('div');d.innerHTML=s.h;const e=d.querySelector('.s');if(e){e.style.background=bg;e.style.color=$('#frame .slide .s').style.color||''}s.h=d.innerHTML});render();save()});

})();
;
/* JS#019 (L5869-5905) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m},pres=$('#pres');
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const ok=()=>{if(!sel||!sel.isConnected){st('Tap an item on the slide first.');return false}return true};
const mv=(x,y)=>{sel.dataset.x=x;sel.dataset.y=y;sel.style.transform=`translate(${x}px,${y}px) scale(${+sel.dataset.z||1})`};
/* editor zoom */
const zm=document.createElement('select');zm.className='btn';zm.id='sf_zoom';zm.name='sf_zoom';zm.setAttribute('autocomplete','off');zm.setAttribute('aria-label','Editor zoom');zm.innerHTML='<option value="1">Zoom: fit</option><option value="1.25">125%</option><option value="1.5">150%</option><option value="2">200%</option>';t2.appendChild(zm);
const sb=$('#stagebox');
zm.onchange=()=>{const z=+zm.value;$('#frame').style.zoom=z===1?'':z;sb.style.overflow=z===1?'':'auto';sb.style.alignItems=z===1?'':'flex-start';sb.style.justifyContent=z===1?'':'flex-start';dispatchEvent(new Event('resize'))};
/* one-step layering */
const lay=d=>()=>{if(!ok())return;const o=d>0?sel.nextElementSibling:sel.previousElementSibling;if(!o||o.classList.contains('ftr'))return st('Already at the '+(d>0?'front':'back'));d>0?o.after(sel):o.before(sel);commit();st(d>0?'Moved forward one layer':'Moved back one layer')};
B('Forward 1',lay(1));B('Backward 1',lay(-1));
/* copy / paste size */
let sz=null;
B('Copy size',()=>{if(!ok())return;sz=[sel.style.width,sel.style.height];st('Size copied')});
B('Paste size',()=>{if(!ok())return;if(!sz)return st('Copy a size first');sel.style.width=sz[0];sel.style.height=sz[1];commit()});
/* duplicate as grid */
B('Duplicate as grid',async ()=>{if(!ok())return;const v=((await sfPrompt('Columns x rows, e.g. 3x2','3x2'))||'').match(/^(\d+)\s*[x×]\s*(\d+)$/i);if(!v)return;const c=Math.min(8,+v[1]),r=Math.min(8,+v[2]);
 const k=$('#frame').getBoundingClientRect().width/SFW,w=sel.getBoundingClientRect().width/k,h=sel.getBoundingClientRect().height/k,x0=+sel.dataset.x||0,y0=+sel.dataset.y||0,g=16;
 for(let j=0;j<r;j++)for(let i=0;i<c;i++){if(!i&&!j)continue;const n=sel.cloneNode(true);n.classList.remove('sel');n.dataset.x=x0+i*(w+g);n.dataset.y=y0+j*(h+g);n.style.transform=`translate(${n.dataset.x}px,${n.dataset.y}px) scale(${+sel.dataset.z||1})`;sel.parentNode.appendChild(n)}
 const s=sel;prep();commit();st(c*r+' items in a grid')});
/* exact rotation */
B('Rotate to…',async ()=>{if(!ok())return;const a=(await sfPrompt('Angle in degrees (0 resets)',parseFloat(sel.style.rotate)||0));if(a===null||isNaN(+a))return;sel.style.rotate=(+a)+'deg';commit()});
/* table styles */
const TS=[['var(--ac)',''],['#1f2937','rgba(255,255,255,.06)'],['var(--ac2)','rgba(0,0,0,.12)'],['#b91c1c','']];let ti=0;
B('Table style',()=>{const t=sel&&(sel.matches('table')?sel:sel.querySelector('table'))||document.querySelector('#frame .slide table');if(!t)return st('Add or select a table first');const [h,z]=TS[ti++%TS.length];
 t.querySelectorAll('tr').forEach((r,i)=>[...r.children].forEach(c=>{if(i===0){c.style.background=h;c.style.color='#fff';c.style.fontWeight='700'}else c.style.background=(z&&i%2===0)?z:''}));commit();st('Table style '+(((ti-1)%TS.length)+1)+'/'+TS.length)});
/* presenting: Z = magnifier (2.2x around the pointer) */
let mag=false;const setO=e=>{const s=pres.querySelector('.slide');if(!s)return;const r=s.getBoundingClientRect();s.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`};
addEventListener('mousemove',e=>{if(mag&&pres.classList.contains('on'))setO(e)});
addEventListener('keydown',e=>{if(!pres.classList.contains('on')||e.ctrlKey||e.metaKey||e.key.toLowerCase()!=='z')return;mag=!mag;const s=pres.querySelector('.slide');if(s)s.style.scale=mag?2.2:''});
new MutationObserver(()=>{if(!pres.classList.contains('on')){mag=false}}).observe(pres,{attributes:true,attributeFilter:['class']});
const _sh=show;show=function(){mag=false;_sh.apply(this,arguments)};
const hp=$('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>More</h4><table><tr><td>Z (presenting)</td><td>Magnifier around the pointer</td></tr><tr><td>Ctrl+Shift+C / V</td><td>Copy / paste the selected item</td></tr></table>');
})();
;
/* JS#020 (L5907-5933) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m},pres=$('#pres');
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const items=()=>[...document.querySelectorAll('#frame .slide .fx')];
const K=()=>$('#frame').getBoundingClientRect().width/SFW*(+$('#frame').style.zoom||1)/(+$('#frame').style.zoom||1);
const by=(e,dx,dy)=>{const x=(+e.dataset.x||0)+dx,y=(+e.dataset.y||0)+dy;e.dataset.x=x;e.dataset.y=y;e.style.transform=`translate(${x}px,${y}px) scale(${+e.dataset.z||1})`};
const L=e=>{const r=e.getBoundingClientRect(),f=$('#frame').getBoundingClientRect(),k=f.width/SFW;return{l:(r.left-f.left)/k,t:(r.top-f.top)/k,w:r.width/k,h:r.height/k}};
/* distribute all items evenly */
const dist=h=>()=>{const a=items();if(a.length<3)return st('Need at least 3 items on the slide');const M=40,p=a.map(e=>({e,...L(e)})).sort((x,y)=>h?x.l-y.l:x.t-y.t);
 const tot=p.reduce((s,q)=>s+(h?q.w:q.h),0),g=((h?960:540)-2*M-tot)/(p.length-1);let pos=M;
 p.forEach(q=>{h?by(q.e,pos-q.l,0):by(q.e,0,pos-q.t);pos+=(h?q.w:q.h)+g});commit();st('Items distributed '+(h?'horizontally':'vertically'))};
B('Distribute ↔',dist(true));B('Distribute ↕',dist(false));
/* snap everything to an 8px grid */
B('Tidy to grid',()=>{const a=items();a.forEach(e=>{const q=L(e);by(e,Math.round(q.l/8)*8-q.l,Math.round(q.t/8)*8-q.t)});commit();st(a.length+' items snapped to the 8px grid')});
/* remove empty text boxes from the whole deck */
B('Clean empty boxes',async ()=>{let n=0;const out=deck.slides.map(s=>{const d=document.createElement('div');d.innerHTML=s.h;d.querySelectorAll('.fx').forEach(e=>{if(!e.textContent.trim()&&!e.children.length&&!/background|border/.test(e.getAttribute('style')||'')){e.remove();n++}});return d.innerHTML});
 if(!n)return st('No empty boxes found');if(!(await sfConfirm(n+' empty text box'+(n>1?'es':'')+' found. Remove them?')))return;deck.slides.forEach((s,i)=>s.h=out[i]);render();save();st(n+' removed')});
/* copy slide as image to clipboard */
B('Copy slide image',async()=>{try{st('Rendering…');const s=await shot(deck.slides[cur].h,deck.slides[cur].th,cur,true);await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([s.png],{type:'image/png'})})]);st('Slide image copied: paste it into a chat, email or document')}catch(e){st('Could not copy: '+e.message+' (use Slide → PNG instead)')}});
/* talk length target with countdown while presenting */
const tg=document.createElement('div');tg.id='tgt';document.body.appendChild(tg);let t0=0,ti=0;
B('Talk length: '+(deck.target?deck.target+' min':'off'),async function(){const v=(await sfPrompt('Target talk length in minutes (0 turns it off)',deck.target||10));if(v===null||isNaN(+v))return;deck.target=Math.max(0,Math.min(600,+v));this.textContent='Talk length: '+(deck.target?deck.target+' min':'off');save()});
const tick=()=>{const left=deck.target*60-Math.floor((Date.now()-t0)/1e3),a=Math.abs(left);tg.textContent=(left<0?'+':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0')+' left'.replace(' left',left<0?' over':' left');tg.className=left<0?'over':''};
new MutationObserver(()=>{clearInterval(ti);if(pres.classList.contains('on')&&deck.target>0){t0=Date.now();tg.style.display='block';tick();ti=setInterval(tick,1000)}else tg.style.display='none'}).observe(pres,{attributes:true,attributeFilter:['class']});
})();
;
/* JS#021 (L5934-5949) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m};
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onclick=f;t2.appendChild(b);return b};
B('Loop show: '+(deck.loop?'on':'off'),function(){deck.loop=!deck.loop;this.textContent='Loop show: '+(deck.loop?'on':'off');save();st(deck.loop?'The show restarts after the last slide (needs Auto-advance)':'Loop off')});
const d=document.createElement('dialog');d.id='ssd';d.style.cssText='width:min(520px,92vw);border:1px solid var(--ul);border-radius:12px;background:var(--ub);color:var(--uf)';
d.innerHTML='<input id="ssi" placeholder="Search text in all slides and notes…" style="width:100%;padding:10px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:var(--uf)"><div id="ssl" style="max-height:50vh;overflow:auto;margin-top:8px"></div>';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.close()});
const run=()=>{const q=$('#ssi').value.trim().toLowerCase(),o=[];if(q)deck.slides.forEach((s,i)=>{const x=document.createElement('div');x.innerHTML=s.h;const t=(x.textContent+' '+(s.n||'')).replace(/\s+/g,' '),k=t.toLowerCase().indexOf(q);if(k>=0)o.push([i,t.slice(Math.max(0,k-25),k+q.length+40)])});
 $('#ssl').innerHTML=q?(o.length?o.map(r=>`<button class="btn" style="display:block;width:100%;text-align:left;margin:3px 0" data-i="${r[0]}"><b>Slide ${r[0]+1}</b> · ${xe(r[1])}</button>`).join(''):'<p>No matches.</p>'):''};
$('#ssi').oninput=run;$('#ssl').onclick=e=>{const b=e.target.closest('[data-i]');if(b){d.close();go(+b.dataset.i)}};
B('Search slides',()=>{$('#ssi').value='';run();d.showModal();$('#ssi').focus()});
function syncBtns(){[...t2.children].forEach(b=>{const t=b.textContent;if(t.startsWith('Use timings:'))b.textContent='Use timings: '+(deck.useT?'on':'off');else if(t.startsWith('Talk length:'))b.textContent='Talk length: '+(deck.target?deck.target+' min':'off');else if(t.startsWith('Loop show:'))b.textContent='Loop show: '+(deck.loop?'on':'off')})}
const _r9=render;render=function(){const r=_r9.apply(this,arguments);syncBtns();return r};syncBtns();window.__sfNav=()=>{stage();if(window.__sfStat)window.__sfStat();syncBtns()};
addEventListener('beforeunload',e=>{flushSave();if(!saveOK){e.preventDefault();e.returnValue=''}});
})();
;
/* JS#022 (L5950-5975) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m};
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const fr=()=>$('#frame .slide'),selIn=q=>sel&&sel.closest?sel.closest(q):null;
const CT=['bar','hbar','line','area','donut','pie'];
const draw=c=>sfChartDraw(c);
const chartOf=()=>selIn('.chart')||fr().querySelector('.chart');
B('Edit chart data',async ()=>{const c=chartOf();if(!c)return st('This slide has no chart');const L=c.dataset.l.split('|'),V=c.dataset.v.split('|');
 const r=(await sfPrompt('Chart data as Label:Value, separated by commas',L.map((l,i)=>l+':'+V[i]).join(', ')));if(r===null)return;
 const p=r.split(',').map(x=>{const i=x.lastIndexOf(':');return i<0?null:[x.slice(0,i).trim().replace(/\|/g,'/'),parseFloat(x.slice(i+1))]}).filter(x=>x&&x[0]&&isFinite(x[1])).slice(0,12);
 if(p.length<2)return st('Use at least two points, like Q1:10, Q2:14');c.dataset.l=p.map(x=>x[0]).join('|');c.dataset.v=p.map(x=>x[1]).join('|');draw(c);commit();st('Chart updated')});
B('Chart type',()=>{const c=chartOf();if(!c)return st('This slide has no chart');c.dataset.ct=CT[(CT.indexOf(c.dataset.ct)+1)%CT.length];draw(c);commit();st('Chart type: '+c.dataset.ct)});
const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.hidden=true;fi.id='sf_fi_img_picker1';fi.name='sf_fi_img_picker1';document.body.appendChild(fi);let ts=null;
const load=(f,s)=>{if(!f||!/^image\//.test(f.type)||!s)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onerror=()=>st('Could not read that image');im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 let src=/^image\/(png|gif|webp|svg)/.test(f.type)?c.toDataURL('image/png'):'';if(!src||src.length>1400000){const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d.width,d.height);x.drawImage(c,0,0);src=d.toDataURL('image/jpeg',.85)}
 s.innerHTML='';const g=document.createElement('img');g.src=src;g.alt=(f.name||'image').replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ');s.appendChild(g);commit();st('Image added to the slot')};im.src=r.result};r.readAsDataURL(f)};
const slotOf=()=>selIn('.imgslot')||[...fr().querySelectorAll('.imgslot')].find(x=>!x.querySelector('img'))||fr().querySelector('.imgslot');
B('Add image to slot',()=>{ts=slotOf();if(!ts)return st('This slide has no image slot');fi.click()});
B('Clear image slot',()=>{const s=slotOf();if(!s)return st('This slide has no image slot');s.innerHTML='';commit();st('Slot cleared')});
fi.onchange=()=>{load(fi.files[0],ts);fi.value=''};
$('#frame').addEventListener('dblclick',e=>{const s=e.target.closest('.imgslot');if(s){ts=s;fi.click()}});
$('#frame').addEventListener('drop',e=>{const s=e.target.closest('.imgslot'),f=e.dataTransfer&&e.dataTransfer.files[0];if(s&&f&&/^image\//.test(f.type)){e.preventDefault();e.stopPropagation();load(f,s)}},true);
const hp=$('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Images &amp; charts in templates</h4><table><tr><td>Double-click an image slot</td><td>Pick a picture (or drop one onto it)</td></tr><tr><td>Edit chart data</td><td>Type Label:Value pairs for the selected chart</td></tr><tr><td>Chart type</td><td>Cycle bar, horizontal bar, line, area, donut</td></tr></table>');
})();
