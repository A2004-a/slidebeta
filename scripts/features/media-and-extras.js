;
/* JS#083 (L15236-15271) */
/* ===== SlideBeta add-on: Insert video/audio, text columns, lines & arrows, read notes aloud, presenter magnifier ===== */
(()=>{
const t2=document.getElementById('t2'),say=m=>{const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui;max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),3200)};
const btn=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const sel2=(l,o,f)=>{const s=document.createElement('select');s.className='btn';const slug2='sf_sel2_'+l.replace(/\W+/g,'_').toLowerCase();s.id=slug2;s.name=slug2;s.setAttribute('autocomplete','off');s.setAttribute('aria-label',l);s.innerHTML=`<option value="">${l}</option>`+o.map(x=>`<option>${x}</option>`).join('');s.onchange=()=>{if(s.value)f(s.value);s.value=''};t2.appendChild(s)};
/* 1. Insert video / audio from a file on this device */
const fi=document.createElement('input');fi.type='file';fi.accept='video/*,audio/*';fi.hidden=true;fi.id='sf_fi_media_upload';fi.name='sf_fi_media_upload';document.body.appendChild(fi);
fi.onchange=()=>{const f=fi.files[0];fi.value='';if(!f)return;if(f.size>8e6&&!confirm('This file is '+(f.size/1e6).toFixed(1)+' MB. Big media makes the project slow to save. Insert anyway?'))return;
 const r=new FileReader();r.onload=()=>{const v=f.type.startsWith('video');
  addfx(`<div class="fx" data-shape="S-Media" style="left:${v?200:260}px;top:${v?120:230}px;width:${v?560:440}px"><${v?'video':'audio'} controls playsinline src="${r.result}" style="width:100%;display:block;border-radius:10px"></${v?'video':'audio'}></div>`);say((v?'Video':'Audio')+' added. It plays with its own controls in Present mode.')};r.readAsDataURL(f)};
btn('+ Video / audio…',()=>fi.click());
document.addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('#pres')&&/^(VIDEO|AUDIO)$/.test(t.tagName))e.stopPropagation()},true);
/* 2. Text columns for the selected text box */
sel2('Columns',['1 column','2 columns','3 columns'],v=>{if(!sel||!sel.isConnected){say('Tap a text box first');return}const n=+v[0];sel.style.columnCount=n>1?n:'';sel.style.columnGap=n>1?'32px':'';commit()});
/* 3. Lines and arrows */
const LN={'Line':'','Arrow':'url(#ah)','Double arrow':'url(#ah)','Dashed line':''};
sel2('+ Line / arrow',Object.keys(LN),k=>{const mid='ah'+Date.now().toString(36)+Math.floor(Math.random()*1e3),d=k==='Dashed line'?' stroke-dasharray="14 10"':'',e=k==='Line'||k==='Dashed line'?'':` marker-end="url(#${mid})"`,s=k==='Double arrow'?` marker-start="url(#${mid})"`:'';
 addfx(`<div class="fx" data-shape="S-Line" style="left:250px;top:250px;width:460px;height:40px;color:var(--ac)"><svg viewBox="0 0 460 40" preserveAspectRatio="none" style="width:100%;height:100%;display:block;overflow:visible;pointer-events:none"><defs><marker id="${mid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs><line x1="6" y1="20" x2="454" y2="20" stroke="currentColor" stroke-width="6" stroke-linecap="round"${d}${e}${s}/></svg></div>`)});
/* 4. Read speaker notes aloud (button + R key in Present mode) */
let rd=false;const ss=window.speechSynthesis;
const speak=()=>{if(!ss)return;ss.cancel();if(!rd)return;const n=(deck.slides[pi]||{}).n;if(n){const u=new SpeechSynthesisUtterance(n);u.lang=document.documentElement.lang||'en';ss.speak(u)}};
const rb=btn('🔊 Read notes: off',()=>{if(!ss){say('This browser has no speech voices');return}rd=!rd;rb.textContent='🔊 Read notes: '+(rd?'on':'off');say(rd?'Notes will be read aloud in Present mode (press R there to switch).':'Reading turned off');if(!rd)ss.cancel()});
if(typeof show==='function'){const _s=show;show=function(){const r=_s.apply(this,arguments);speak();return r}}
/* 5. Presenter magnifier (Z) */
const pr=document.getElementById('pres');let mg=false;
pr.addEventListener('mousemove',e=>{if(mg)pr.style.transformOrigin=(e.clientX/innerWidth*100)+'% '+(e.clientY/innerHeight*100)+'%'});
const live=()=>getComputedStyle(pr).display!=='none';
addEventListener('keydown',e=>{const t=e.target;if(e.ctrlKey||e.metaKey||e.altKey||(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName))))return;
 if(e.key==='Escape'){mg=false;pr.style.scale='';ss&&ss.cancel();return}
 if(!live())return;
 if(e.key==='z'||e.key==='Z'){mg=!mg;pr.style.scale=mg?'2':'';pr.style.transition='scale .2s'}
 else if(e.key==='r'||e.key==='R'){if(!ss)return;rd=!rd;rb.textContent='🔊 Read notes: '+(rd?'on':'off');speak()}},true);
const hp=document.getElementById('hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>New in Present mode</h4><table><tr><td>Z</td><td>Magnifier: zoom in around the pointer (Z again or Esc to reset)</td></tr><tr><td>R</td><td>Read speaker notes aloud on/off</td></tr></table>');
})();
;
/* JS#084 (L15273-15348) */
/* ===== SlideBeta add-on 2: Word cloud, Countdown, Equation, Text effects, Theme from picture, Reuse slides, Record narration, W white screen ===== */
(()=>{
const t2=document.getElementById('t2'),$1=q=>document.querySelector(q);
const say=m=>{const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui;max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),3400)};
const btn=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const pick=(acc,cb)=>{const i=document.createElement('input');i.type='file';i.accept=acc;i.onchange=()=>{const f=i.files[0];if(f)cb(f)};i.click()};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');

/* 1. Word cloud from this slide's text */
const STOP=new Set('the a an and or of to in on for with is are was were be by at as it this that from your our you we they their its not but can will has have had more most into over than then also about what which who how why when'.split(' '));
btn('+ Word cloud',()=>{const sl=$1('#frame .slide');if(!sl)return;const c={};((sl.innerText||sl.textContent||'').toLowerCase().match(/[a-z\u00c0-\u024f]{3,}/g)||[]).forEach(w=>{if(!STOP.has(w))c[w]=(c[w]||0)+1});
 const w=Object.entries(c).sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length).slice(0,20);if(w.length<3){say('Write some text on the slide first');return}
 const mx=w[0][1],cols=['var(--ac)','var(--ac2)','currentColor'];
 const h=w.sort(()=>Math.random()-.5).map(([t,n],i)=>`<span style="font-size:${22+Math.round(38*n/mx)}px;font-weight:${n>1?800:500};color:${cols[i%3]};margin:4px 10px;display:inline-block">${esc(t)}</span>`).join('');
 addfx(`<div class="fx" data-shape="S-Cloud" style="left:180px;top:150px;width:600px;text-align:center;line-height:1.15">${h}</div>`)});

/* 2. Countdown timer (runs when presenting) */
btn('+ Countdown',()=>{const m=prompt('Countdown length in minutes:','5');if(m===null||isNaN(+m)||+m<=0)return;const s=Math.round(+m*60),f=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 addfx(`<div class="fx cdw" data-shape="S-Countdown" data-sec="${s}" style="left:330px;top:200px;font:800 96px/1 ui-monospace,Menlo,monospace;color:var(--ac);text-align:center">${f(s)}</div>`)});
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#pres .cdw');if(!c)return;e.stopPropagation();if(c.dataset.p){c.dataset.t0=+c.dataset.t0+(Date.now()-c.dataset.p);delete c.dataset.p;c.style.opacity=''}else{c.dataset.p=Date.now();c.style.opacity='.55'}},true);
setInterval(()=>{if(!document.querySelector('#pres.on'))return;document.querySelectorAll('#pres .cdw').forEach(e=>{if(!e.dataset.t0)e.dataset.t0=Date.now();if(e.dataset.p)return;const r=Math.max(0,+e.dataset.sec-Math.floor((Date.now()-e.dataset.t0)/1000));e.textContent=String(Math.floor(r/60)).padStart(2,'0')+':'+String(r%60).padStart(2,'0');e.style.color=r===0?'#ff4d6d':r<=10?'#ffb703':''})},250);

/* 3. Equation: type x^2, a/b, sqrt(x), pi, <=, ->, alpha... */
btn('+ Equation',()=>{const q=prompt('Type an equation. Examples:\nx^2 + y^2 = r^2\n(a+b)/2\nsqrt(b^2-4ac)\nE = mc^2  ·  x_1 <= 3  ·  alpha -> pi','E = mc^2');if(!q)return;
 const G={alpha:'α',beta:'β',gamma:'γ',delta:'δ',theta:'θ',lambda:'λ',mu:'μ',sigma:'σ',omega:'ω',pi:'π',infinity:'∞'};
 let s=q.replace(/<=/g,'≤').replace(/>=/g,'≥').replace(/!=/g,'≠').replace(/\+-/g,'±').replace(/->/g,'→').replace(/\*/g,'×').replace(/\b(alpha|beta|gamma|delta|theta|lambda|mu|sigma|omega|pi|infinity)\b/g,m=>G[m]);
 s=esc(s);const P='(\\([^()]*\\)|[\\w.α-ωπ]+)';
 s=s.replace(/sqrt\(([^()]*)\)/g,'√<span style="border-top:2px solid currentColor;padding:0 2px">$1</span>')
    .replace(new RegExp(P+'\\/'+P,'g'),(m,a,b)=>`<span style="display:inline-block;text-align:center;vertical-align:middle"><span style="display:block;border-bottom:2px solid currentColor;padding:0 4px">${a.replace(/^\((.*)\)$/,'$1')}</span><span style="display:block;padding:0 4px">${b.replace(/^\((.*)\)$/,'$1')}</span></span>`)
    .replace(/\^(\([^()]*\)|[\w.+-]+?)(?=[\s)=+*×\/]|$)/g,(m,a)=>'<sup>'+a.replace(/^\((.*)\)$/,'$1')+'</sup>').replace(/_(\([^()]*\)|\w+)/g,(m,a)=>'<sub>'+a.replace(/^\((.*)\)$/,'$1')+'</sub>');
 addfx(`<div class="fx" contenteditable="true" data-shape="S-Equation" style="left:200px;top:220px;width:560px;text-align:center;font:italic 48px/1.4 Georgia,serif">${s}</div>`)});

/* 4. Text effects on the selected item */
const fx=document.createElement('select');fx.className='btn';fx.id='sf_fx_text';fx.name='sf_fx_text';fx.setAttribute('autocomplete','off');fx.setAttribute('aria-label','Text effect');
fx.innerHTML='<option value="">Text effect…</option><option value="o">Outline text</option><option value="g">Gradient text</option><option value="w">Outline + fill white</option><option value="c">Clear effect</option>';
fx.onchange=()=>{const v=fx.value;fx.value='';if(!v)return;if(!sel||!sel.isConnected){say('Tap a text item first');return}const s=sel.style;
 s.webkitTextStroke='';s.webkitTextFillColor='';s.backgroundClip='';s.webkitBackgroundClip='';s.paintOrder='';
 if(v==='o'){s.webkitTextStroke='2px currentColor';s.webkitTextFillColor='transparent'}
 if(v==='w'){s.webkitTextStroke='3px var(--ac)';s.webkitTextFillColor='#fff';s.paintOrder='stroke fill'}
 if(v==='g'){s.background='linear-gradient(90deg,var(--ac),var(--ac2))';s.webkitBackgroundClip='text';s.backgroundClip='text';s.webkitTextFillColor='transparent'}
 commit()};t2.appendChild(fx);

/* 5. Theme colours from a picture */
btn('🎨 Theme from picture',()=>pick('image/*',f=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(im,0,0,48,48);const d=x.getImageData(0,0,48,48).data,B={};
 for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const k=(d[i]>>5)+','+(d[i+1]>>5)+','+(d[i+2]>>5),o=B[k]||(B[k]={n:0,r:0,g:0,b:0});o.n++;o.r+=d[i];o.g+=d[i+1];o.b+=d[i+2]}
 const L=Object.values(B).map(o=>{const r=o.r/o.n,g=o.g/o.n,b=o.b/o.n,mx=Math.max(r,g,b),mn=Math.min(r,g,b);return{n:o.n,r,g,b,s:mx?(mx-mn)/mx:0,l:(.2126*r+.7152*g+.0722*b)/255}}).sort((a,b)=>b.n-a.n);
 if(!L.length){say('Could not read that picture');return}
 const bg=L[0],dist=(a,b)=>Math.hypot(a.r-b.r,a.g-b.g,a.b-b.b),vivid=L.filter(o=>o.s>.3&&o.l>.2&&o.l<.9&&dist(o,bg)>70),a1=vivid[0]||L[1]||bg,a2=vivid.find(o=>dist(o,a1)>80)||L.find(o=>dist(o,a1)>80&&dist(o,bg)>50)||a1;
 const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
 set('d_bm','s');set('d_b1',hex(bg.r,bg.g,bg.b));set('d_b2',hex(bg.r,bg.g,bg.b));set('d_fg',bg.l<.5?'#f5f5f5':'#161616');set('d_ac',hex(a1.r,a1.g,a1.b));set('d_ac2',hex(a2.r,a2.g,a2.b));
 say('Custom theme built from your picture. Fine-tune it in Design.')};im.src=URL.createObjectURL(f)}));

/* 6. Reuse slides from another .slidebeta.json project (adds them to the end) */
btn('Reuse slides from file…',()=>pick('.json,application/json',async f=>{try{const j=JSON.parse(await f.text());if(!Array.isArray(j.slides)||!j.slides.length||j.slides.some(s=>typeof s.h!=='string'))throw 0;
 if(!confirm('Add '+j.slides.length+' slide(s) from "'+(j.name||f.name)+'" to the end of this deck? (Themes stay as in this deck.)'))return;
 if(typeof hpush==='function')hpush(true);
 j.slides.forEach(s=>{const cl={h:typeof sfClean==='function'?sfClean(s.h):String(s.h),...(s.n!=null?{n:String(s.n)}:{}),...(s.lay?{lay:String(s.lay).replace(/[^\w-]/g,'')}:{}),...(s.tr?{tr:String(s.tr).replace(/[^\w-]/g,'')}:{})};deck.slides.push(cl)});save();if(typeof hpush==='function')hpush(true);go(deck.slides.length-j.slides.length);say(j.slides.length+' slides added')}catch(e){say('That is not a SlideBeta project file')}}));

/* 7. Record narration: records your microphone while you present, downloads a .webm on exit */
let rec=null;
const nb=btn('🎙 Record narration',async()=>{if(rec){if(rec.state==='recording')rec.stop();return}
 if(!navigator.mediaDevices||!window.MediaRecorder){say('This browser cannot record audio');return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){say('Microphone permission was blocked');return}
 const ch=[],mr=new MediaRecorder(st);rec=mr;mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
 mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());rec=null;nb.textContent='🎙 Record narration';clearInterval(w);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(ch,{type:mr.mimeType||'audio/webm'}));a.download=((deck.name||'').replace(/[^\w\- ]+/g,'').trim()||'presentation')+'-narration.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('Narration saved as a .webm audio file')};
 mr.start();nb.textContent='⏹ Stop recording';say('Recording. Present your slides; press Esc when finished.');document.getElementById('play').click();
 const w=setInterval(()=>{if(!document.getElementById('pres').classList.contains('on')&&mr.state==='recording')mr.stop()},400)});

/* 8. W = white screen while presenting (B is black) */
addEventListener('keydown',e=>{const p=document.getElementById('pres');if(!p||!p.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='w'||e.key==='W'){let o=document.getElementById('wsc');if(o){o.remove()}else{o=document.createElement('div');o.id='wsc';o.style.cssText='position:absolute;inset:0;background:#fff;z-index:9';p.appendChild(o)}e.stopPropagation()}
 else{const o=document.getElementById('wsc');if(o)o.remove()}},true);
const hp=document.getElementById('hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>W</td><td>White screen while presenting (again to return)</td></tr></table>');
})();
;
/* JS#085 (L15350-15375) */
/* ===== SlideBeta add-on 3: table sort + cell colour, clean exit from Present, safer media size ===== */
(()=>{
const t2=document.getElementById('t2'),say=m=>{const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui;max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),3400)};
const tb=()=>{if(!sel||!sel.isConnected)return null;return sel.closest('table')||sel.querySelector('table')};
const btn=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
/* Sort the table by the column of the selected cell (asc, then desc on repeat); first row stays as header */
btn('Sort table ↕',()=>{const t=tb();if(!t){say('Tap a cell in a table first');return}
 const c=sel.closest('td,th'),ci=c?c.cellIndex:0,rows=[...t.rows];if(rows.length<3){say('Need at least 2 data rows');return}
 const head=rows.shift(),num=v=>{const n=parseFloat(String(v).replace(/[^0-9.\-]/g,''));return isNaN(n)?null:n},asc=t.dataset.sortc!==ci+'a';
 rows.sort((a,b)=>{const x=(a.cells[ci]||{}).textContent||'',y=(b.cells[ci]||{}).textContent||'',nx=num(x),ny=num(y),r=nx!==null&&ny!==null?nx-ny:x.localeCompare(y,undefined,{numeric:true});return asc?r:-r});
 rows.forEach(r=>head.parentNode.appendChild(r));t.dataset.sortc=ci+(asc?'a':'d');commit();say('Sorted by column '+(ci+1)+(asc?' (low → high)':' (high → low)'))});
/* Colour for the selected cell (or whole row / column) */
const cp=document.createElement('input');cp.type='color';cp.value='#ffe066';cp.title='Cell colour';cp.className='btn';cp.id='sf_cp_cell_color';cp.name='sf_cp_cell_color';cp.setAttribute('aria-label','Cell colour');cp.style.cssText='width:38px;padding:1px';t2.appendChild(cp);
const scope=document.createElement('select');scope.className='btn';scope.id='sf_tbl_scope';scope.name='sf_tbl_scope';scope.setAttribute('autocomplete','off');scope.setAttribute('aria-label','Colour applies to');scope.innerHTML='<option value="c">Cell</option><option value="r">Row</option><option value="k">Column</option><option value="a">Whole table</option>';t2.appendChild(scope);
btn('Fill cells',()=>{const t=tb();if(!t){say('Tap a cell in a table first');return}const c=sel.closest('td,th');if(!c&&scope.value!=='a'){say('Tap a cell first');return}
 let L=[];if(scope.value==='a')L=[...t.querySelectorAll('td,th')];else if(scope.value==='r')L=[...c.parentNode.cells];else if(scope.value==='k')L=[...t.rows].map(r=>r.cells[c.cellIndex]).filter(Boolean);else L=[c];
 const v=cp.value,l=(parseInt(v.slice(1,3),16)*.299+parseInt(v.slice(3,5),16)*.587+parseInt(v.slice(5,7),16)*.114)/255;L.forEach(x=>{x.style.background=v;x.style.color=l>.6?'#111':'#fff'});commit()});
btn('Clear cell fill',()=>{const t=tb();if(!t)return;const c=sel.closest('td,th');(scope.value==='a'||!c?[...t.querySelectorAll('td,th')]:[c]).forEach(x=>{x.style.background='';x.style.color=''});commit()});
/* Leaving Present mode by any route: stop speech, reset magnifier and white screen */
const p=document.getElementById('pres');
new MutationObserver(()=>{if(!p.classList.contains('on')){try{speechSynthesis.cancel()}catch(e){}p.style.scale='';const w=document.getElementById('wsc');if(w)w.remove()}}).observe(p,{attributes:true,attributeFilter:['class']});
/* Big media files fill the browser's autosave space: warn earlier than before */
document.addEventListener('change',e=>{const i=e.target;if(i&&i.type==='file'&&/video|audio/.test(i.accept||'')&&i.files[0]&&i.files[0].size>2.5e6)say('Tip: files over ~2.5 MB may not autosave. Use "Save project" to keep this deck.')},true);
})();
;
/* JS#086 (L15377-15427) */
/* ===== SlideBeta add-on 4: QR codes (works offline; tested with a QR decoder for 1 to 213 bytes) ===== */
(()=>{
const QR=(()=>{
const EC=[0,10,16,26,18,24,16,18,22,22,26],NB=[0,1,1,1,2,2,4,4,4,5,5];
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const a=Math.floor(v/7)+2;r-=(25*a-10)*a-55;if(v>=7)r-=36}return r};
const cap=v=>Math.floor(raw(v)/8)-EC[v]*NB[v];
const rs=(dat,deg)=>{const dv=new Array(deg).fill(0);dv[deg-1]=1;let root=1;for(let i=0;i<deg;i++){for(let j=0;j<deg;j++){dv[j]=mul(dv[j],root);if(j+1<deg)dv[j]^=dv[j+1]}root=mul(root,2)}
 const r=new Array(deg).fill(0);for(const b of dat){const f=b^r.shift();r.push(0);dv.forEach((c,i)=>{r[i]^=mul(c,f)})}return r};
function make(text){
 const u=new TextEncoder().encode(text);let ver=0;
 for(let v=1;v<=10;v++){if(4+(v<10?8:16)+u.length*8<=cap(v)*8){ver=v;break}}
 if(!ver)return null;
 const bits=[],put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};
 put(4,4);put(u.length,ver<10?8:16);u.forEach(b=>put(b,8));
 const cb=cap(ver)*8;put(0,Math.min(4,cb-bits.length));while(bits.length%8)bits.push(0);
 for(let p=0xEC;bits.length<cb;p^=0xEC^0x11)put(p,8);
 const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=b<<1|bits[i+j];data.push(b)}
 const nb=NB[ver],el=EC[ver],rc=Math.floor(raw(ver)/8),ns=nb-rc%nb,sl=Math.floor(rc/nb),blocks=[];
 for(let i=0,k=0;i<nb;i++){const d=data.slice(k,k+sl-el+(i<ns?0:1));k+=d.length;const e=rs(d,el);if(i<ns)d.push(0);blocks.push(d.concat(e))}
 const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-el||j>=ns)all.push(b[i])});
 const n=ver*4+17,M=Array.from({length:n},()=>new Array(n).fill(false)),F=Array.from({length:n},()=>new Array(n).fill(false)),setF=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
 for(let i=0;i<n;i++){setF(6,i,i%2===0);setF(i,6,i%2===0)}
 const fp=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;if(xx>=0&&xx<n&&yy>=0&&yy<n)setF(xx,yy,d!==2&&d!==4)}};
 fp(3,3);fp(n-4,3);fp(3,n-4);
 const na=ver===1?0:Math.floor(ver/7)+2,ap=[];
 if(na){const st=Math.ceil((ver*4+4)/(na*2-2))*2;ap.push(6);for(let p=n-7;ap.length<na;p-=st)ap.splice(1,0,p)}
 for(let i=0;i<na;i++)for(let j=0;j<na;j++){if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)setF(ap[i]+dx,ap[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
 const fmt=m=>{const d=m;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>((b>>>i)&1)!==0;
  for(let i=0;i<=5;i++)setF(8,i,g(i));setF(8,7,g(6));setF(8,8,g(7));setF(7,8,g(8));for(let i=9;i<15;i++)setF(14-i,8,g(i));
  for(let i=0;i<8;i++)setF(n-1-i,8,g(i));for(let i=8;i<15;i++)setF(8,n-15+i,g(i));setF(8,n-8,true)};
 fmt(0);
 if(ver>=7){let r=ver;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(ver<<12)|r;for(let i=0;i<18;i++){const c=((b>>>i)&1)!==0,a=n-11+i%3,q=Math.floor(i/3);setF(a,q,c);setF(q,a,c)}}
 let k=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?n-1-vert:vert;if(!F[y][x]&&k<all.length*8){M[y][x]=((all[k>>>3]>>>(7-(k&7)))&1)!==0;k++}}}
 const mk=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v;switch(m){case 0:v=(x+y)%2===0;break;case 1:v=y%2===0;break;case 2:v=x%3===0;break;case 3:v=(x+y)%3===0;break;case 4:v=(Math.floor(x/3)+Math.floor(y/2))%2===0;break;case 5:v=x*y%2+x*y%3===0;break;case 6:v=(x*y%2+x*y%3)%2===0;break;default:v=((x+y)%2+x*y%3)%2===0}if(!F[y][x]&&v)M[y][x]=!M[y][x]}};
 const pen=()=>{let p=0,dark=0;for(let a=0;a<n;a++)for(const H of[true,false]){let run=1;for(let b=1;b<n;b++){const c=H?M[a][b]:M[b][a],pv=H?M[a][b-1]:M[b-1][a];if(c===pv){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(M[y][x])dark++;if(x&&y&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x]&&M[y][x]===M[y-1][x-1])p+=3}
  return p+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10};
 let best=0,bp=1e9;for(let m=0;m<8;m++){mk(m);fmt(m);const p=pen();if(p<bp){bp=p;best=m}mk(m)}
 mk(best);fmt(best);return M}
const svg=M=>{const n=M.length;let d='';M.forEach((r,y)=>r.forEach((v,x)=>{if(v)d+=`M${x+4} ${y+4}h1v1h-1z`}));return `<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" style="width:100%;height:100%;display:block;pointer-events:none"><rect width="${n+8}" height="${n+8}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`};
window.sfMakeQrSvg=t=>{const m=make(String(t||'').trim());return m?svg(m):null};
return{make,svg}})();

const t2=document.getElementById('t2'),say=m=>{const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui;max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),3600)};
const btn=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const ask=d=>{const v=prompt('Link or text for the QR code (up to about 200 characters):',d||'https://');if(v===null)return null;const t=v.trim();if(!t)return null;const M=QR.make(t);if(!M){say('That is too long for a QR code. Use a shorter link.');return null}return{t,h:QR.svg(M)}};
btn('+ QR code',()=>{const r=ask();if(!r)return;addfx(`<div class="fx" data-shape="S-QR" data-qr="${r.t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}" style="left:380px;top:170px;width:200px;height:200px;background:#fff;border-radius:6px">${r.h}</div>`);say('QR code added. Keep it on a light background and at least 2 cm wide when printed.')});
btn('Edit QR text',()=>{if(!sel||!sel.isConnected||!sel.dataset.qr){say('Tap a QR code first');return}const r=ask(sel.dataset.qr);if(!r)return;sel.dataset.qr=r.t;sel.innerHTML=r.h;commit()});
})();
;
/* JS#087 (L15439-15455) */
/* ===== add-on 5: provider test button + accessible names for unlabeled controls ===== */
(()=>{
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('#ag_rh');if(!r)return;const o=document.getElementById('ag_tres');try{window.sfFree.resetHealth();o.textContent='Provider memory cleared. The app will re-learn which services are fast and reliable.'}catch(x){o.textContent='Nothing to reset.'}});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#ag_test');if(!b)return;const o=document.getElementById('ag_tres');if(!window.sfFree||!window.sfFree.probe){o.textContent='Not available.';return}
 b.disabled=true;o.textContent='Testing…';
 try{const r=await window.sfFree.probe();o.innerHTML=r.map(x=>'<div>'+(x.ok?'✅ ':'⚠️ ')+x.name+' — '+(x.ok?x.ms+' ms':x.why.replace(/[<>&]/g,''))+'</div>').join('')+(()=>{const H=window.sfFree.health()||{},t=Object.entries(H).filter(([k,v])=>!k.startsWith('g:')&&v.ok).sort((a,b)=>b[1].ok-a[1].ok||a[1].ms-b[1].ms).slice(0,3).map(([k,v])=>k+' ('+v.ms+' ms)');return t.length?'<div style="margin-top:4px">Best so far: '+t.join(', ').replace(/[<>&]/g,'')+'</div>':''})()+'<div style="opacity:.65;margin-top:4px">The app remembers which providers are fast and reliable, tries those first, and pauses ones that are rate-limited or offline.</div>'}
 catch(x){o.textContent='Test failed.'}finally{b.disabled=false}});
const label=el=>{if(el.type==='hidden'||el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.title||(el.labels&&el.labels.length)||el.closest('label'))return;
 let t=el.placeholder||'';if(!t){const p=el.previousElementSibling;if(p&&/^(LABEL|SPAN|B|SMALL|H\d)$/.test(p.tagName))t=p.textContent;}
 if(!t){const g=el.parentElement&&el.parentElement.firstChild;if(g&&g.nodeType===3)t=g.textContent}
 if(!t)t=el.id.replace(/^[a-z]{1,3}_/,'').replace(/[_-]+/g,' ');t=String(t).trim().slice(0,60);if(t)el.setAttribute('aria-label',t)};
const run=root=>{try{(root.querySelectorAll?root:document).querySelectorAll('input,select,textarea').forEach(label);(root.querySelectorAll?root:document).querySelectorAll('button:not([aria-label])').forEach(b=>{if(!b.textContent.trim()&&!b.title)b.setAttribute('aria-label',(b.id||'button').replace(/[_-]+/g,' '))})}catch(x){}};
let q=0,added=new Set();new MutationObserver(recs=>{for(const r of recs)for(const n of r.addedNodes)if(n.nodeType===1)added.add(n);if(!added.size)return;clearTimeout(q);q=setTimeout(()=>{const l=[...added];added.clear();l.forEach(n=>{if(n.isConnected)run(n)})},300)}).observe(document.body,{childList:true,subtree:true});
run(document);
})();
