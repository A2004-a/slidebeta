;
/* JS#023 (L5994-6059) */
(()=>{
const t2=$('#t2'),st=m=>{$('#stat').textContent=m};
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b);return b};
const fr=()=>$('#frame .slide'),selIn=q=>sel&&sel.closest?sel.closest(q):null;
const cc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
/* ---- pie type: reuse the donut renderer with a fat stroke ---- */
/* ---- image helpers ---- */
const shrink=(f,max=1400)=>new Promise((ok,no)=>{if(!f||!/^image\//.test(f.type))return no(new Error('not an image'));const r=new FileReader();r.onerror=()=>no(r.error);r.onload=()=>{const im=new Image();im.onerror=()=>no(new Error('unreadable'));im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);let s=c.toDataURL('image/jpeg',.84);if(/^image\/(png|gif|webp|svg)/.test(f.type)){const p=document.createElement('canvas');p.width=c.width;p.height=c.height;p.getContext('2d').drawImage(im,0,0,c.width,c.height);const u=p.toDataURL('image/png');if(u.length<1200000)s=u}ok({src:s,alt:(f.name||'image').replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ')})};im.src=r.result};r.readAsDataURL(f)});
const put=(slot,d)=>{slot.innerHTML='';const g=document.createElement('img');g.src=d.src;g.alt=d.alt;slot.appendChild(g)};
const slots=()=>[...fr().querySelectorAll('.imgslot')];
/* fill every image slot on this slide from several files, empty slots first */
B('Fill slots from files…',()=>{if(!slots().length)return st('This slide has no image slots. Pick a template from “Deep writing + data” or “Heavy writing + media”.');$('#mif').click()});
$('#mif').onchange=async e=>{const fs=[...e.target.files].filter(f=>/^image\//.test(f.type));e.target.value='';if(!fs.length)return;const all=slots(),emp=all.filter(s=>!s.querySelector('img')),tgt=emp.length?emp.concat(all.filter(s=>!emp.includes(s))):all;let n=0;st('Loading images…');
 for(const f of fs.slice(0,tgt.length)){try{put(tgt[n],await shrink(f));n++}catch(_){}}commit();st(n+' image'+(n===1?'':'s')+' placed'+(fs.length>tgt.length?' ('+(fs.length-tgt.length)+' extra not used: this slide has '+tgt.length+' slots)':''))};
/* one new full-picture slide per file */
B('Images → slides…',()=>$('#mis').click());
$('#mis').onchange=async e=>{const fs=[...e.target.files].filter(f=>/^image\//.test(f.type));e.target.value='';if(!fs.length)return;st('Loading images…');let at=cur,n=0;
 for(const f of fs.slice(0,40)){try{const d=await shrink(f,1600),cap=d.alt.replace(/\b\w/g,c=>c.toUpperCase());
  const h=`<div class="s" style="padding:0"><div class="imgslot" style="position:absolute;inset:0;border-radius:0;border-width:0"><img src="${cc(d.src)}" alt="${cc(d.alt)}"></div><div${E} style="position:absolute;left:44px;bottom:34px;max-width:760px;background:#000b;color:#fff;padding:8px 18px;border-radius:10px;font:600 26px/1.25 Georgia,serif">${cc(cap)}</div></div>`;
  deck.slides.splice(++at,0,{h,...(deck.slides[cur].th?{th:deck.slides[cur].th}:{})});n++}catch(_){}}
 if(n){go(cur+1);st(n+' picture slide'+(n===1?'':'s')+' added after slide '+(cur))}else st('No readable images')};
/* fit, focus, corners, remove */
const slotOf=()=>selIn('.imgslot')||slots().find(s=>s.querySelector('img'))||null;
B('Image fit: fill / whole',()=>{const s=slotOf(),i=s&&s.querySelector('img');if(!i)return st('Add an image to a slot first (or tap the slot)');const w=i.style.objectFit==='contain';i.style.objectFit=w?'cover':'contain';s.style.background=w?'':'#0000';commit();st(w?'Image fills the slot (may crop)':'Whole image shown (may leave gaps)')});
const FOC=['50% 50%','50% 0%','50% 100%','0% 50%','100% 50%'],FN=['centre','top','bottom','left','right'];
B('Image focus',()=>{const s=slotOf(),i=s&&s.querySelector('img');if(!i)return st('Add an image to a slot first');const k=((+i.dataset.fk||0)+1)%FOC.length;i.dataset.fk=k;i.style.objectPosition=FOC[k];commit();st('Cropping around the '+FN[k])});
B('Slot corners',()=>{const s=slotOf();if(!s)return st('This slide has no image slot');const v=parseInt(s.style.borderRadius)||10,r=v>=40?0:v>=20?40:v>=10?20:10;s.style.borderRadius=r+'px';commit();st('Corner radius '+r+'px')});
B('Remove image',()=>{const s=slotOf();if(!s||!s.querySelector('img'))return st('No image to remove');s.innerHTML='';commit();st('Image removed, slot is ready for another')});
/* paste a picture straight into the first empty slot */
addEventListener('paste',async e=>{const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;if($('#pres').classList.contains('on'))return;const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(x=>/^image\//.test(x.type));if(!f)return;const s=selIn('.imgslot')||slots().find(x=>!x.querySelector('img'));if(!s)return;e.preventDefault();e.stopImmediatePropagation();try{put(s,await shrink(f));commit();st('Pasted picture placed in the slot')}catch(_){st('Could not read that picture')}},true);
/* ---- graph data dialog ---- */
const d=$('#cdd'),ta=$('#cda'),cs=$('#cdc'),ty=$('#cdt'),pv=$('#cdv'),ms=$('#cdm');
const charts=()=>[...fr().querySelectorAll('.chart')];
const parse=t=>{const rows=[];t.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l)return;let p;if(l.includes('\t'))p=l.split('\t');else if(/[;]/.test(l)&&!/,/.test(l))p=l.split(';');else if(l.includes(',')){const m=l.match(/^"?(.*?)"?\s*,\s*(-?[\d.]+%?)\s*$/);p=m?[m[1],m[2]]:l.split(',')}else{const i=l.lastIndexOf(':');p=i<0?null:[l.slice(0,i),l.slice(i+1)]}
 if(!p||p.length<2)return;const v=parseFloat(String(p[p.length-1]).replace(/[^0-9.\-]/g,''));const lab=p.slice(0,-1).join(' ').trim().replace(/^"|"$/g,'').replace(/\|/g,'/');if(lab&&isFinite(v))rows.push([lab.slice(0,24),v])});return rows.slice(0,12)};
const dump=(L,V)=>L.map((l,i)=>l+', '+V[i]).join('\n');
let cur0=null;
let COL=[];
const PALS={vivid:['#2563eb','#f59e0b','#10b981','#ef4444','#8b5cf6','#ec4899','#14b8a6','#eab308','#3b82f6','#f97316','#64748b','#84cc16'],pastel:['#93c5fd','#fcd34d','#86efac','#fca5a5','#c4b5fd','#f9a8d4','#99f6e4','#fde68a','#bfdbfe','#fdba74','#cbd5e1','#d9f99d'],warm:['#b91c1c','#ea580c','#f59e0b','#facc15','#be123c','#fb7185','#c2410c','#fbbf24','#9a3412','#fdba74','#e11d48','#a16207'],cool:['#1d4ed8','#0891b2','#0d9488','#6366f1','#0ea5e9','#2dd4bf','#4338ca','#14b8a6','#3b82f6','#22d3ee','#7c3aed','#38bdf8'],earth:['#78350f','#65a30d','#b45309','#4d7c0f','#a16207','#92400e','#3f6212','#ca8a04','#713f12','#84cc16','#854d0e','#a3a380'],neon:['#00f5d4','#f15bb5','#fee440','#9b5de5','#00bbf9','#ff6b35','#39ff14','#ff1744','#00e5ff','#c6ff00','#ff4081','#7c4dff']};
const hexOf=c=>{const e=document.createElement('i');e.style.cssText='position:absolute;visibility:hidden;color:'+c;fr().appendChild(e);const v=getComputedStyle(e).color;e.remove();const m=v.match(/[\d.]+/g)||[0,0,0];return '#'+m.slice(0,3).map(n=>(+n|0).toString(16).padStart(2,'0')).join('')};
const mono=n=>{const b=hexOf('var(--ac)'),k=[parseInt(b.slice(1,3),16),parseInt(b.slice(3,5),16),parseInt(b.slice(5,7),16)];return Array.from({length:n},(_,i)=>{const t=n<2?0:i/(n-1)*.62;return '#'+k.map(v=>Math.round(v+(255-v)*t).toString(16).padStart(2,'0')).join('')})};
const defCol=i=>{const t=ty.value;return hexOf(t==='bar'||t==='line'||t==='area'?(t==='bar'?'var(--ac)':(i===0&&t!=='bar'?'var(--ac)':'var(--ac2)')):(t==='hbar'?(i%2?'var(--ac2)':'var(--ac)'):sfPal[i%sfPal.length]))};
const cols=n=>Array.from({length:n},(_,i)=>COL[i]||'');
const drawCols=r=>{const box=$('#cdcol');box.innerHTML='';r.forEach((x,i)=>{const l=document.createElement('label'),inp=document.createElement('input'),sp=document.createElement('span'),dot=document.createElement('i');inp.type='color';inp.value=COL[i]||defCol(i);sp.textContent=x[0];l.title='Colour for '+x[0]+(t=>t==='line'||t==='area'?' (line colour follows the first point; each dot has its own)':'')(ty.value);if(COL[i])l.className='set';
 inp.oninput=()=>{COL[i]=inp.value;l.className='set';pv.innerHTML='<svg viewBox="0 0 480 280">'+sfChartSvg(ty.value,r.map(y=>y[0]),r.map(y=>y[1]),{c:cols(r.length)})+'</svg>'};l.append(dot,inp,sp);box.appendChild(l)})};
const prev=()=>{const r=parse(ta.value);if(r.length<2){pv.innerHTML='';ms.textContent='Need at least two rows like  Q1, 10';return null}if(/^(pie|donut|gauge|funnel)$/.test(ty.value)&&r.some(x=>x[1]<0)){ms.textContent='Negative values are not supported by pie, donut, gauge or funnel graphs';return null}
 pv.innerHTML='<svg viewBox="0 0 480 280">'+sfChartSvg(ty.value,r.map(x=>x[0]),r.map(x=>x[1]),{c:cols(r.length)})+'</svg>';drawCols(r);ms.textContent=r.length+' points';return r};
const load=i=>{const a=charts();cur0=a[i]||null;if(cur0){ta.value=dump(cur0.dataset.l.split('|'),cur0.dataset.v.split('|'));ty.value=cur0.dataset.ct||'bar';COL=(cur0.dataset.c||'').split('|')}else if(!ta.value.trim()){ta.value='Q1, 12\nQ2, 18\nQ3, 15\nQ4, 24';ty.value='bar';COL=[]}prev()};
$('#cdok').disabled=false;
B('Graph data…',()=>{const a=charts();cs.innerHTML=a.length?a.map((c,i)=>'<option value="'+i+'">Graph '+(i+1)+(c.dataset.l?': '+cc(c.dataset.l.split('|').slice(0,3).join(', '))+'…':'')+'</option>').join(''):'<option value="-1">No graph on this slide yet</option>';
 const at=selIn('.chart'),k=Math.max(0,a.indexOf(at));cs.value=a.length?k:-1;ta.value='';load(a.length?k:-1);$('#cdok').style.display=a.length?'':'none';d.showModal()});
cs.onchange=()=>{ta.value='';load(+cs.value)};ta.oninput=prev;ty.onchange=prev;
$('#cdx').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
$('#cdf').onclick=()=>$('#cdi').click();$('#cdi').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const r=new FileReader();r.onload=()=>{ta.value=String(r.result).slice(0,20000);prev()};r.readAsText(f)};
const rw=f=>()=>{const r=parse(ta.value);if(r.length<2)return;r.forEach((x,i)=>x[2]=COL[i]||'');f(r);COL=r.map(x=>x[2]||'');ta.value=r.map(x=>x[0]+', '+x[1]).join('\n');prev()};
$('#cds1').onclick=rw(r=>r.sort((a,b)=>b[1]-a[1]));$('#cds2').onclick=rw(r=>r.sort((a,b)=>a[1]-b[1]));$('#cdrv').onclick=rw(r=>r.reverse());
$('#cdpc').onclick=rw(r=>{const t=r.reduce((s,x)=>s+x[1],0)||1;r.forEach(x=>x[1]=Math.round(x[1]/t*1000)/10)});
$('#cdok').onclick=()=>{const r=prev();if(!r||!cur0||!cur0.isConnected)return;cur0.dataset.l=r.map(x=>x[0]).join('|');cur0.dataset.v=r.map(x=>x[1]).join('|');cur0.dataset.ct=ty.value;{const cc=cols(r.length).join('|');if(cc.replace(/\|/g,''))cur0.dataset.c=cc;else cur0.removeAttribute('data-c')}sfChartDraw(cur0);commit();d.close();st('Graph updated: '+r.length+' points, '+ty.value)};
$('#cdn').onclick=()=>{const r=prev();if(!r)return;d.close();addfx(`<div class="fx" style="left:170px;top:110px;width:560px;height:320px">${sfChart(ty.value,r.map(x=>x[0]),r.map(x=>x[1]),'height:100%',{c:cols(r.length)})}</div>`);st('New graph added: drag it, resize it, or reopen Graph data to edit')};
$('#cdpal').onchange=()=>{const v=$('#cdpal').value,n=Math.max(2,parse(ta.value).length);if(!v)return;COL=v==='theme'?[]:v==='mono'?mono(n):PALS[v].slice(0,12);$('#cdpal').value='';prev()};
$('#cdrc').onclick=()=>{COL=[];prev()};
/* let the older chart-type button cycle through pie too */
const hp=$('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Deep writing, images and graph data</h4><table><tr><td>Graph data…</td><td>Edit points in a table-style box, paste from Excel/Sheets, import a CSV, sort, convert to %, choose bar / line / area / donut / pie, or insert a new graph</td></tr><tr><td>Fill slots from files…</td><td>Pick several pictures at once; they fill the empty image slots in order</td></tr><tr><td>Images → slides…</td><td>One new full-picture slide per file, with an editable caption</td></tr><tr><td>Ctrl/⌘ + V</td><td>Paste a copied picture into the first empty image slot</td></tr><tr><td>Image fit / focus / corners</td><td>Show the whole picture, choose which edge to crop around, round the slot</td></tr></table>');
})();
;
/* JS#024 (L6060-6070) */
/* quick access: Graph data and photo buttons appear whenever the current slide has a chart or an image slot */
(()=>{const t=document.querySelector('#tools'),q=(id,l,tx)=>{const b=document.createElement('button');b.className='btn';b.id=id;b.textContent=l;b.hidden=true;b.onclick=()=>{const x=[...document.querySelectorAll('#t2 button')].find(y=>y.textContent.trim()===tx);if(x)x.click()};t.querySelector('#fmtb').after(b);return b};
const g=q('gdq','📊 Graph data','Graph data…'),m=q('imq','🖼 Add photos','Fill slots from files…'),f=document.querySelector('#frame');
const upd=()=>{g.hidden=!f.querySelector('.chart');m.hidden=!f.querySelector('.imgslot')};
new MutationObserver(upd).observe(f,{childList:true,subtree:true});upd()})();
/* gallery: new writing + data categories first; help entry for the quick buttons */
(()=>{const gc=document.querySelector('#gc');if(gc){const rc=[...gc.options].find(o=>o.value==='__recent');['Data stories + data','Case files + data','Field notes + data','Student projects + data','Student decks + data'].forEach(c=>{const o=[...gc.options].find(x=>x.value===c);if(o){o.value=c;o.textContent='New · '+c;rc.after(o)}})}
(window.__mediaCats||[]).forEach(mc=>{const gc2=document.querySelector('#gc'),o=[...gc2.options].find(x=>x.value===mc),b=[...gc2.options].find(x=>x.value===mc.replace(/ \+ media$/,''));if(o&&b)b.after(o)});
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Writing + data templates</h4><table><tr><td>📊 Graph data</td><td>Shown next to Format when the slide has a chart: edit points, paste from Excel, import CSV</td></tr><tr><td>🖼 Add photos</td><td>Shown when the slide has photo slots: pick several pictures at once (or double-click one slot)</td></tr><tr><td>Gallery → “New” categories</td><td>Case files + data and Field notes + data: 108 templates with written paragraphs, photo slots and charts</td></tr><tr><td>Gallery → “New · Student decks + data”</td><td>One click inserts a complete 10-slide student presentation (cover, plan, method, results, data, conclusion, limits, sources), or a 6-slide short version (cover, plan, method, results, conclusion, thanks), or a 9-slide group version with a team slide and hand-over cues for four speakers with a speaker script for each slide. You are asked for your name, class and title, which replace the sample details on every slide</td></tr><tr><td>Gallery → “New · Student projects + data”</td><td>132 single-slide templates (including team covers and team slides) from 11 class projects: science, history, maths, geography, PE, English, business, computing, music and more</td></tr></table>')})();
