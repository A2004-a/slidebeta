;
/* JS#046 (L10269-10408) */
/* SlideBeta add-on: Import .pptx, Outline export, Deck check, jump-to-slide while presenting */
(()=>{
const $x=s=>document.querySelector(s),say=t=>{const e=$x('#stat');if(e)e.textContent=t},esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pl=$x('#play');
[['sfimp','Import .pptx'],['sfout','Outline (.md)'],['sfchk','Check deck']].forEach(([id,t])=>{const b=document.createElement('button');b.className='btn';b.id=id;b.textContent=t;pl.before(b)});
const fi=document.createElement('input');fi.type='file';fi.accept='.pptx';fi.hidden=true;fi.id='sf_fi_pptx_import';fi.name='sf_fi_pptx_import';document.body.appendChild(fi);
const dec=new TextDecoder();
async function inflate(u,maxOut){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();const rd=ds.readable.getReader(),chunks=[];let tot=0;while(true){const res=await rd.read();if(res.done)break;tot+=res.value.byteLength;if(tot>(maxOut||25000000)){try{await rd.cancel()}catch(_){}throw new Error('Archive entry exceeds safe size limit')}chunks.push(res.value)}const out=new Uint8Array(tot);let off=0;for(const c of chunks){out.set(c,off);off+=c.byteLength}return out}
async function unzip(buf){
 if(!buf||buf.byteLength>100000000)throw new Error('Archive file too large (>100 MB)');
 const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;
 while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error('Not a valid .pptx file');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out={};
 if(n>4000||p>=u.length)throw new Error('Unsafe or malformed ZIP directory');
 let totalOut=0;const MAX_TOTAL=120000000;
 for(let i=0;i<n;i++){
  if(p+46>u.length)break;
  const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),us=dv.getUint32(p+24,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
  if(p+46+nl>u.length)break;
  const name=dec.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  const med=/^ppt\/media\/[^\/]+\.(png|jpe?g|gif|webp|svg)$/i.test(name);
  if(!med&&!/^ppt\/(presentation\.xml|slides\/(_rels\/)?slide\d+\.xml(\.rels)?|notesSlides\/notesSlide\d+\.xml)$/.test(name))continue;
  if(cs>25000000||us>25000000||(cs>1024&&us>cs*150))continue;
  if(med&&cs>2500000)continue;
  if(off+30>u.length)continue;
  const lh=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true);
  if(lh<0||lh+cs>u.length)continue;
  const d=u.subarray(lh,lh+cs);
  const raw=m?await inflate(d,25000000):d;
  totalOut+=raw.byteLength;if(totalOut>MAX_TOTAL)throw new Error('Archive exceeds safe uncompressed limit');
  out[name]=med?raw:dec.decode(raw)}
 return out}
const paras=x=>[...x.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('').trim()).filter(Boolean);
const xml=s=>new DOMParser().parseFromString(s,'application/xml');
const b64=u=>{let r='';for(let i=0;i<u.length;i+=32768)r+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(r)};
const MT={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml'};
function pictures(s,z,k,K){
 const rel=z[k.replace('slides/','slides/_rels/')+'.rels']||'',map={};
 for(const r of xml(rel).getElementsByTagNameNS('*','Relationship'))map[r.getAttribute('Id')]=r.getAttribute('Target');
 const out=[];
 for(const pc of xml(s).getElementsByTagNameNS('*','pic')){
  if(out.length>=6)break;
  const bl=pc.getElementsByTagNameNS('*','blip')[0],id=bl&&(bl.getAttribute('r:embed')||bl.getAttributeNS('*','embed'));
  const t=map[id];if(!t)continue;
  const f='ppt/media/'+t.split('/').pop(),d=z[f];if(!d||typeof d==='string')continue;
  const o=pc.getElementsByTagNameNS('*','off')[0],e=pc.getElementsByTagNameNS('*','ext')[0];if(!o||!e)continue;
  const nv=pc.getElementsByTagNameNS('*','cNvPr')[0],ex=f.split('.').pop().toLowerCase();
  out.push({src:'data:'+(MT[ex]||'image/png')+';base64,'+b64(d),x:+o.getAttribute('x')*K,y:+o.getAttribute('y')*K,w:+e.getAttribute('cx')*K,h:+e.getAttribute('cy')*K,alt:(nv&&nv.getAttribute('descr'))||''})}
 return out}
function tables(s,K){
 const out=[];
 for(const gf of xml(s).getElementsByTagNameNS('*','graphicFrame')){
  const tb=gf.getElementsByTagNameNS('*','tbl')[0];if(!tb||out.length>=2)continue;
  const o=gf.getElementsByTagNameNS('*','off')[0],e=gf.getElementsByTagNameNS('*','ext')[0];if(!o||!e)continue;
  const rows=[...tb.getElementsByTagNameNS('*','tr')].slice(0,12).map(tr=>[...tr.getElementsByTagNameNS('*','tc')].slice(0,8).map(tc=>paras(tc).join(' ')));
  if(!rows.length)continue;
  const big=rows.length>7||rows[0].length>5,cell=(t,h)=>'<'+(h?'th':'td')+'>'+esc(t)+'</'+(h?'th':'td')+'>';
  const html='<div class="fx" style="left:'+Math.round(+o.getAttribute('x')*K)+'px;top:'+Math.round(+o.getAttribute('y')*K)+'px;width:'+Math.round(+e.getAttribute('cx')*K)+'px'+(big?';font-size:16px':'')+'"><table class="tbl">'+rows.map((r,i)=>'<tr>'+r.map(t=>cell(t,!i)).join('')+'</tr>').join('')+'</table></div>';
  out.push({html,x:+o.getAttribute('x')*K})}
 return out}
function parseSlide(s){
 let title='';const body=[];
 for(const sp of xml(s).getElementsByTagNameNS('*','sp')){
  const ph=sp.getElementsByTagNameNS('*','ph')[0],ty=ph?ph.getAttribute('type')||'':'',ps=paras(sp);
  if(!ps.length)continue;
  if(!title&&/title/i.test(ty))title=ps.join(' ');else if(!/^(sldNum|ftr|dt)$/.test(ty))body.push(...ps)}
 if(!title&&body.length)title=body.shift();
 return{title,body}}
function build(t,b,first,pics){
 const d=document.createElement('div');
 if(first&&b.length<2){d.innerHTML=T.title.h;const h1=d.querySelector('h1');h1.textContent=t;
  const ps=[...d.querySelectorAll('p')],sub=ps.find(p=>h1.compareDocumentPosition(p)&Node.DOCUMENT_POSITION_FOLLOWING);
  ps.forEach(p=>{if(p!==sub)p.remove()});if(sub){if(b[0])sub.textContent=b[0];else sub.remove()}}
 else{d.innerHTML=T.content.h;d.querySelector('h2').textContent=t||'Untitled';const ul=d.querySelector('ul');ul.innerHTML='';
  b.slice(0,8).forEach(x=>{const li=document.createElement('li');li.textContent=x;ul.appendChild(li)});
  if(!b.length)ul.remove();
  const L=b.slice(0,8).join('').length;if(L>420)d.querySelectorAll('li').forEach(l=>l.style.fontSize='20px')}
 if(pics&&pics.length){
  const sl=d.querySelector('.s');if(sl&&pics.some(q=>q.x>420))sl.style.paddingRight='420px';
  pics.forEach(q=>{if(q.html){d.insertAdjacentHTML('beforeend',q.html);return}const c=n=>Math.round(n),bx=document.createElement('div');bx.className='fx';
   bx.setAttribute('style','left:'+c(q.x)+'px;top:'+c(q.y)+'px;width:'+c(q.w)+'px;height:'+c(q.h)+'px');
   const im=document.createElement('img');im.src=q.src;im.alt=q.alt;im.setAttribute('style','width:100%;height:100%;object-fit:cover;border-radius:10px;pointer-events:none;display:block');
   bx.appendChild(im);d.appendChild(bx)})}
 return d.innerHTML}
$x('#sfimp').onclick=()=>fi.click();
fi.onchange=async()=>{
 const f=fi.files[0];fi.value='';if(!f)return;
 try{
  say('Reading '+f.name+'…');const z=await unzip(await f.arrayBuffer());
  const names=Object.keys(z).filter(k=>/slides\/slide\d+\.xml$/.test(k)).sort((a,b)=>a.match(/\d+/)[0]-b.match(/\d+/)[0]);
  if(!names.length)throw new Error('No slides found');
  const sw=(z['ppt/presentation.xml']||'').match(/<p:sldSz[^>]*\scx="(\d+)"/),K=960/(sw?+sw[1]:12192000);
  const add=[];let np=0;
  for(const k of names){
   const {title,body}=parseSlide(z[k]),rel=z[k.replace('slides/','slides/_rels/')+'.rels']||'',nm=rel.match(/notesSlides\/(notesSlide\d+\.xml)/);
   const notes=nm&&z['ppt/notesSlides/'+nm[1]]?paras(xml(z['ppt/notesSlides/'+nm[1]])).filter(x=>!/^\d+$/.test(x)).join('\n'):'';
   const pics=pictures(z[k],z,k,K).concat(tables(z[k],K));np+=pics.length;add.push({h:build(title,body,!add.length,pics),n:notes})}
  const at=deck.slides.length;deck.slides.push(...add);go(at);
  say('Imported '+add.length+' slides from '+f.name+' (text, notes, '+np+' picture/table object'+(np===1?'':'s')+'; shapes and charts are not imported)')
 }catch(e){say('Import failed: '+e.message)}};
function outline(){
 let md='# '+deck.name+'\n\n';
 deck.slides.forEach((s,i)=>{
  const d=document.createElement('div');d.innerHTML=s.h;
  const t=(d.querySelector('h1,h2')||{}).textContent||'Slide '+(i+1);
  md+='## '+(i+1)+'. '+t.trim()+(s.hide?'  (hidden)':'')+'\n\n';
  d.querySelectorAll('h3,p,li').forEach(e=>{const x=e.textContent.trim();if(x)md+=(e.tagName==='LI'?'- ':'')+x+'\n'});
  if(s.n)md+='\n> Notes: '+s.n.trim().replace(/\n/g,'\n> ')+'\n';
  md+='\n'});
 return md}
$x('#sfout').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([outline()],{type:'text/markdown'}));
 a.download=(deck.name||'presentation').replace(/[^\w-]+/g,'_')+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('Outline saved')};
const PH=/Presentation title|Slide heading|First key point|Explain the (first|second)|Metric (one|two)|Write a quote|Option A vs|Name, Role|New section name|A short line that says/;
function check(){
 const r=[];
 deck.slides.forEach((s,i)=>{
  const d=document.createElement('div');d.innerHTML=s.h;const tx=d.textContent||'',w=(tx.match(/\S+/g)||[]).length;
  if(!d.querySelector('h1,h2'))r.push([i,'No title','Add a heading so viewers and screen readers can navigate']);
  if(PH.test(tx))r.push([i,'Placeholder','Template text is still on this slide']);
  if(w>80)r.push([i,'Too much text',w+' words; consider splitting the slide']);
  const im=[...d.querySelectorAll('img')].filter(x=>!x.getAttribute('alt'));
  if(im.length)r.push([i,'Image alt text',im.length+' picture'+(im.length>1?'s':'')+' without a description']);
  if(!(s.n||'').trim()&&!s.hide)r.push([i,'No speaker notes','Optional'])});
 return r}
$x('#sfchk').onclick=()=>{
 const r=check(),d=document.createElement('dialog');d.className='sfx';
 const real=r.filter(x=>x[1]!=='No speaker notes').length;
 d.innerHTML='<h3>Deck check</h3><p style="margin:0 0 10px;opacity:.8"></p><div style="overflow:auto;max-height:52vh"></div><div style="text-align:right;margin-top:10px"><button class="btn">Close</button></div>';
 d.querySelector('p').textContent=deck.slides.length+' slides · '+real+' issue'+(real===1?'':'s')+' · '+(r.length-real)+' without notes';
 const box=d.querySelector('div');
 if(!r.length)box.innerHTML='<p class="ok">Everything looks good.</p>';
 r.sort((a,b)=>(a[1]==='No speaker notes')-(b[1]==='No speaker notes')||a[0]-b[0]).forEach(([i,k,m])=>{
  const e=document.createElement('div');e.className='row';e.innerHTML='<b></b><span></span>';
  e.firstChild.textContent='Slide '+(i+1);e.lastChild.textContent=k+' — '+m;e.onclick=()=>{d.close();go(i)};box.appendChild(e)});
 d.querySelector('.btn').onclick=()=>d.close();d.onclose=()=>d.remove();
 document.body.appendChild(d);d.showModal()};
let buf='',bt=0;const jb=$x('#sfjump');
addEventListener('keydown',e=>{
 if(!$x('#pres').classList.contains('on'))return;
 if(/^\d$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  buf=(buf+e.key).slice(0,3);jb.textContent='Go to '+buf+'  ⏎';jb.style.display='block';
  clearTimeout(bt);bt=setTimeout(()=>{buf='';jb.style.display='none'},2500);e.stopImmediatePropagation();e.preventDefault()}
 else if(buf&&(e.key==='Enter')){
  const n=Math.max(1,Math.min(deck.slides.length,+buf));buf='';jb.style.display='none';pi=n-1;show();e.stopImmediatePropagation();e.preventDefault()}
 else if(buf&&e.key==='Escape'){buf='';jb.style.display='none';e.stopImmediatePropagation()}
},true);
})();
;
/* JS#047 (L10409-10523) */
/* SlideBeta add-on 2: Presenter view (second window) + editable Charts */
(()=>{
const $x=s=>document.querySelector(s),say=t=>{const e=$x('#stat');if(e)e.textContent=t};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- Presenter view ---------- */
const pb=document.createElement('button');pb.className='btn';pb.id='sfpv';pb.textContent='Presenter view';$x('#play').before(pb);
let pw=null,last=-1,t0=0;
const shows=()=>deck.slides.map((s,i)=>i).filter(i=>!deck.slides[i].hide);
const nextIdx=()=>{const a=shows();return a.find(i=>i>pi)};
const sl=i=>i==null?'<div class="end">End of show</div>':'<div class="slide"'+sa(deck.slides[i])+'>'+plain(deck.slides[i].h)+ft(i)+'</div>';
function fitPv(){if(!pw||pw.closed)return;pw.document.querySelectorAll('.box').forEach(b=>{const s=b.querySelector('.slide');if(s)s.style.transform='scale('+(b.clientWidth/SFW)+')'})}
function sync(){
 if(!pw||pw.closed){pw=null;return}
 try{
  const d=pw.document,n=nextIdx(),c=d.getElementById('cur'),x=d.getElementById('nxt'),t=d.getElementById('nt'),p=d.getElementById('pos');
  if(!c||!x||!t||!p){pw=null;return}/* popup was navigated/reloaded: drop it instead of throwing every tick */
  c.innerHTML=sl(pi);x.innerHTML=sl(n);
  t.textContent=(deck.slides[pi]&&deck.slides[pi].n)||'(No notes for this slide)';
  p.textContent='Slide '+(pi+1)+' of '+deck.slides.length;fitPv();last=pi
 }catch(e){pw=null}}
function openPv(){
 pw=window.open('','sfpv','width=1100,height=720');
 if(!pw){say('Your browser blocked the pop-up. Allow pop-ups for this page and try again.');return}
 const css=window.sfPopupHeadCss();
 pw.document.open();
 pw.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Presenter view</title>'+css+'<style>html,body{height:100%;margin:0;overflow:auto;display:block}body{padding:14px;background:#12151d;color:#eee;font:15px system-ui}.g{display:grid;grid-template-columns:2fr 1fr;gap:14px}.box{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:8px;background:#000}.box .slide{position:absolute;left:0;top:0;transform-origin:0 0}.end{color:#999;display:grid;place-items:center;height:100%}h4{margin:0 0 6px;opacity:.7;font-weight:600}#nt{white-space:pre-wrap;font-size:20px;line-height:1.45;background:#1b2030;border-radius:8px;padding:14px;margin-top:14px;min-height:120px}.bar{display:flex;gap:10px;align-items:center;margin-top:12px}.bar button{font:inherit;padding:9px 16px;border-radius:8px;border:1px solid #39415a;background:#232a3d;color:#fff;cursor:pointer}#tm{font:700 30px ui-monospace,monospace;margin-left:auto}</style></head><body><div class="g"><div><h4>Current</h4><div class="box" id="cur"></div></div><div><h4>Next</h4><div class="box" id="nxt"></div><div class="bar"><span id="pos"></span></div></div></div><div id="nt"></div><div class="bar"><button id="pv">← Previous</button><button id="nx">Next →</button><button id="rs">Reset timer</button><button id="pvbl">Blank (B)</button><button id="pvlz">Laser (L)</button><button id="pvfm">A−</button><button id="pvfp">A+</button><label>Target <input id="pvtg" type="number" min="1" max="180" placeholder="min" style="width:60px;font:inherit;padding:6px;border-radius:6px;border:1px solid #39415a;background:#232a3d;color:#fff"></label><span id="tm">0:00</span></div></body></html>');
 pw.document.close();
 const key=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
 pw.document.getElementById('pv').onclick=()=>key('ArrowLeft');
 pw.document.getElementById('nx').onclick=()=>key('ArrowRight');
 pw.document.getElementById('rs').onclick=()=>{t0=Date.now()};
 pw.document.getElementById('pvbl').onclick=()=>key('b');
 pw.document.getElementById('pvlz').onclick=()=>key('l');
 let fs=20;const ntx=pw.document.getElementById('nt'),sz=d=>{fs=Math.max(12,Math.min(48,fs+d));ntx.style.fontSize=fs+'px'};
 pw.document.getElementById('pvfm').onclick=()=>sz(-2);pw.document.getElementById('pvfp').onclick=()=>sz(2);
 pw.addEventListener('keydown',e=>{if(['ArrowRight',' ','PageDown'].includes(e.key)){e.preventDefault();key('ArrowRight')}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();key('ArrowLeft')}else if(e.key==='Escape')key('Escape');else if(/^[blBL]$/.test(e.key)&&e.target.tagName!=='INPUT')key(e.key)});
 pw.addEventListener('resize',fitPv);
 t0=Date.now();last=-1;sync()}
pb.onclick=()=>{
 if(pw&&!pw.closed){pw.focus();return}
 openPv();if(!pw)return;
 if(!$x('#pres').classList.contains('on'))play();
 setTimeout(sync,150)};
setInterval(()=>{
 if(!pw)return;if(pw.closed){pw=null;return}
 if(pi!==last)sync();
 let tm=null;try{tm=pw.document.getElementById('tm')}catch(e){pw=null;return}const s=Math.floor((Date.now()-t0)/1000);
 if(tm){const tgE=pw.document.getElementById('pvtg'),tg=tgE?(+tgE.value||0):0,f=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  if(tg){const r=tg*60-s;tm.textContent=(r<0?'−':'')+f(Math.abs(r));tm.style.color=r<0?'#ff6b6b':r<60?'#ffd166':''}
  else{tm.textContent=f(s);tm.style.color=''}}},400);
addEventListener('beforeunload',()=>{try{pw&&pw.close()}catch(e){}});
/* ---------- Charts ---------- */
const cb=document.createElement('button');cb.className='btn';cb.id='sfchart';cb.textContent='+ Chart';$x('#aci').after(cb);
const PAL=['var(--ac)','var(--ac2)','#ffb86b','#ff6fa8','#4dd0e1','#8bc34a','#b388ff','#ff8a65'];
function nice(m){const p=Math.pow(10,Math.floor(Math.log10(m||1))),f=m/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p}
const fmt=v=>Math.abs(v)>=1e6?(v/1e6).toFixed(1).replace(/\.0$/,'')+'M':Math.abs(v)>=1e4?(v/1e3).toFixed(0)+'k':String(Math.round(v*100)/100);
function chartSVG(c){
 const W=560,H=340,r=c.rows,k=Math.max(1,...r.map(q=>q.length-1)),nm=(c.names&&c.names.length?c.names:[]),sn=i=>nm[i]||('Series '+(i+1)),tx='fill="currentColor"',top=c.title?38:14;let g='';
 const V=(q,i)=>Math.max(0,+q[i+1]||0);
 if(c.title)g+=`<text x="${W/2}" y="24" text-anchor="middle" font-size="20" font-weight="700" ${tx}>${esc(c.title)}</text>`;
 const lab=s=>esc(s.length>11?s.slice(0,10)+'…':s);
 if(c.type==='pie'||c.type==='donut'){
  const tot=r.reduce((a,b)=>a+V(b,0),0)||1,cx=170,cy=top+(H-top)/2,R=Math.min(130,(H-top-10)/2);let a0=-Math.PI/2;
  r.forEach((q,i)=>{const v=V(q,0),a1=a0+v/tot*2*Math.PI,big=a1-a0>Math.PI?1:0,f=PAL[i%PAL.length];
   if(v/tot>.9999)g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${f}"/>`;
   else if(v>0)g+=`<path d="M${cx} ${cy}L${cx+R*Math.cos(a0)} ${cy+R*Math.sin(a0)}A${R} ${R} 0 ${big} 1 ${cx+R*Math.cos(a1)} ${cy+R*Math.sin(a1)}Z" fill="${f}" stroke="var(--bg,#fff)" stroke-width="2"/>`;
   const ly=top+12+i*26;g+=`<rect x="340" y="${ly-12}" width="14" height="14" rx="3" fill="${f}"/><text x="362" y="${ly}" font-size="16" ${tx}>${esc(q[0])} · ${Math.round(v/tot*100)}%</text>`;a0=a1});
  if(c.type==='donut')g+=`<circle cx="${cx}" cy="${cy}" r="${R*.55}" fill="var(--bg,#fff)"/>`;
 }else{
  const L=48,B=H-40,T=top+10+(k>1?22:0),mx=nice(Math.max(1,...r.flatMap(q=>q.slice(1).map(x=>+x||0)))),iw=(W-L-16)/r.length;
  for(let j=0;j<=4;j++){const y=B-(B-T)*j/4;g+=`<line x1="${L}" x2="${W-8}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".18"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="12" opacity=".7" ${tx}>${fmt(mx*j/4)}</text>`}
  if(k>1){let lx=L;for(let s=0;s<k;s++){const t=sn(s);g+=`<rect x="${lx}" y="${top-4}" width="12" height="12" rx="3" fill="${PAL[s%PAL.length]}"/><text x="${lx+18}" y="${top+7}" font-size="14" ${tx}>${esc(t)}</text>`;lx+=30+Math.min(t.length,16)*8}}
  const lines=[];for(let s=0;s<k;s++)lines.push([]);
  r.forEach((q,i)=>{const x=L+iw*i,cxm=x+iw/2;
   if(c.type==='bar'){const gw=Math.min(iw*.74,70*k),bw=gw/k;
    for(let s=0;s<k;s++){const h=(B-T)*V(q,s)/mx,bx=cxm-gw/2+s*bw;
     g+=`<rect x="${bx+(k>1?1:0)}" y="${B-h}" width="${Math.max(1,bw-(k>1?2:0))}" height="${h}" rx="4" fill="${PAL[s%PAL.length]}"/>`;
     if(k<=2||r.length<=4)g+=`<text x="${bx+bw/2}" y="${B-h-6}" text-anchor="middle" font-size="${k>1?11:13}" font-weight="700" ${tx}>${fmt(V(q,s))}</text>`}}
   else for(let s=0;s<k;s++)lines[s].push([cxm,B-(B-T)*V(q,s)/mx,V(q,s)]);
   g+=`<text x="${cxm}" y="${B+20}" text-anchor="middle" font-size="13" ${tx}>${lab(q[0])}</text>`});
  lines.forEach((pts,s)=>{if(!pts.length||c.type==='bar')return;const f=PAL[s%PAL.length];
   g+=`<polyline points="${pts.map(p=>p[0]+','+p[1]).join(' ')}" fill="none" stroke="${f}" stroke-width="4" stroke-linejoin="round"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${f}"/>`+(k===1?`<text x="${p[0]}" y="${p[1]-12}" text-anchor="middle" font-size="13" font-weight="700" ${tx}>${fmt(p[2])}</text>`:'')).join('')})
 }
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc((c.title||'Chart')+': '+r.map(q=>q[0]+' '+q.slice(1).join('/')).join(', '))}" style="display:block;pointer-events:none">${g}</svg>`}
function parse(t){
 const cells=t.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l.split(/\s*[,;\t]\s*/));
 let names=[];
 if(cells.length&&cells[0].length>1&&cells[0].slice(1).every(x=>x!==''&&!isFinite(parseFloat(x.replace('%',''))))){names=cells.shift().slice(1)}
 const rows=cells.map(a=>{const n=a.slice(1).map(x=>parseFloat(x.replace('%','')));return a.length>1&&n.every(isFinite)?[a[0]||'—',...n]:null}).filter(Boolean).slice(0,12);
 return{names:names.slice(0,4),rows:rows.map(q=>q.slice(0,5))}}
const asText=c=>(c.names&&c.names.length?['Label'].concat(c.names).join(', ')+'\n':'')+c.rows.map(r=>r.join(', ')).join('\n');
function dlg(cur,done){
 const d=document.createElement('dialog');d.className='sfx';
 d.innerHTML='<h3></h3><label style="display:block;margin:6px 0">Chart type <select class="btn" id="sfcty"><option value="bar">Bar</option><option value="line">Line</option><option value="pie">Pie</option><option value="donut">Donut</option></select></label><input class="btn" id="sfcti" placeholder="Chart title (optional)" style="width:100%;margin:6px 0"><textarea id="sfcda" rows="7" style="width:100%;border:1px solid var(--ul);border-radius:8px;padding:8px;background:var(--ui);color:inherit;font:14px ui-monospace,monospace" spellcheck="false"></textarea><p style="margin:6px 0;opacity:.7;font-size:13px">One row per line: <b>Label, Value</b>. Add more values for more series (up to 4) and an optional first line with series names. Up to 12 rows; no thousands separators. Pie and donut use the first value.</p><p id="sfcer" style="color:#e5484d;margin:0"></p><div style="text-align:right;margin-top:8px"><button class="btn" id="sfcca">Cancel</button> <button class="btn p" id="sfcok">Insert</button></div>';
 d.querySelector('h3').textContent=cur?'Edit chart':'Insert chart';
 const q=s=>d.querySelector(s);
 q('#sfcty').value=cur?cur.type:'bar';q('#sfcti').value=cur?cur.title:'';q('#sfcda').value=cur?asText(cur):'Quarter, Sales, Costs\nQ1, 12, 8\nQ2, 19, 11\nQ3, 15, 9\nQ4, 24, 13';
 q('#sfcca').onclick=()=>d.close();
 q('#sfcok').onclick=()=>{const pr=parse(q('#sfcda').value),rows=pr.rows;if(rows.length<2){q('#sfcer').textContent='Add at least two rows like “Label, 10”.';return}
  done({type:q('#sfcty').value,title:q('#sfcti').value.trim(),names:pr.names,rows});d.close()};
 d.onclose=()=>d.remove();d.addEventListener('keydown',e=>e.stopPropagation());
 document.body.appendChild(d);d.showModal()}
const wrap=c=>`<div class="fx" data-chart="${encodeURIComponent(JSON.stringify(c))}" style="left:180px;top:110px;width:600px;height:364px;color:var(--fg)">${chartSVG(c)}</div>`;
function place(html){
 const sl=$x('#frame .slide'),s0=sl&&sl.querySelector('.s');
 if(s0&&s0.querySelector('h2')&&s0.querySelector('ul,p,.cols')&&!s0.dataset.sfSplit){s0.style.paddingRight='440px';html=html.replace('left:180px;top:110px;width:600px;height:364px','left:520px;top:130px;width:400px;height:300px')}
 addfx(html)}
cb.onclick=()=>dlg(null,c=>{place(wrap(c));say('Chart added. Double-click it to edit the data.')});
$x('#frame').addEventListener('dblclick',e=>{
 const b=e.target.closest('[data-chart]');if(!b)return;
 let c;try{c=JSON.parse(decodeURIComponent(b.dataset.chart))}catch(x){return}
 dlg(c,n=>{b.dataset.chart=encodeURIComponent(JSON.stringify(n));b.innerHTML=chartSVG(n);commit();say('Chart updated')})});
})();
;
/* JS#048 (L10524-10566) */
/* SlideBeta add-on 3: Notes pages & handouts (print), Format painter */
(()=>{
const $x=s=>document.querySelector(s),say=t=>{const e=$x('#stat');if(e)e.textContent=t};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- Notes pages & handouts ---------- */
const nb=document.createElement('button');nb.className='btn';nb.id='sfnp';nb.textContent='Notes & handouts';$x('#pdf').after(nb);
function thumb(i,w){return '<div class="th2" style="width:'+w+'px;height:'+Math.round(w*SFH/SFW)+'px"><div class="slide"'+sa(deck.slides[i])+' style="transform:scale('+(w/SFW)+')">'+plain(deck.slides[i].h)+ft(i)+'</div></div>'}
function build(mode){
 const M=deck.handout||{},per=+M.per||3,idx=deck.slides.map((s,i)=>i).filter(i=>!deck.slides[i].hide),ln=n=>M.lines===false?'':'<span class="lines"></span>'.repeat(n),P=[];
 const hd=x=>'<div class="hd"><span>'+esc(M.head==null?deck.name||'Presentation':M.head)+x+'</span>'+(M.date?'<span>'+new Date().toLocaleDateString()+'</span>':'')+'</div>';
 if(mode==='notes')idx.forEach(i=>P.push(hd(' · Slide '+(i+1))+thumb(i,640)+'<div class="nt" style="font-size:'+(+M.size||14)+'px">'+(deck.slides[i].n&&deck.slides[i].n.trim()?esc(deck.slides[i].n):ln(6))+'</div>'));
 else for(let k=0;k<idx.length;k+=per)P.push(hd('')+(per>3?'<div style="display:grid;grid-template-columns:repeat('+(per>6?3:2)+',max-content);gap:18px 22px">'+idx.slice(k,k+per).map(i=>'<div>'+thumb(i,per>6?205:310)+'<b>'+(i+1)+'</b></div>').join('')+'</div>':idx.slice(k,k+per).map(i=>per===1?thumb(i,640)+'<div class="ln">'+ln(8)+'</div>':'<div class="row">'+thumb(i,per===2?390:300)+'<div class="ln"><b>'+(i+1)+'</b>'+ln(5)+'</div></div>').join('')));
 const pages=P.map((h,k)=>'<section class="pg">'+h+(M.foot||M.num!==false?'<div class="hd" style="margin:14px 0 0;font-weight:400;font-size:12px"><span>'+esc(M.foot||'')+'</span>'+(M.num!==false?'<span>'+(k+1)+' / '+P.length+'</span>':'')+'</div>':'')+'</section>').join('');
 const css=window.sfPopupHeadCss();
 return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+esc(deck.name||'Presentation')+'</title>'+css+'<style>@page{size:A4 portrait;margin:14mm}body>section.pg:not(#pr){display:block!important;height:auto;margin:0;background:none;border-radius:0}html,body{height:auto!important;overflow:visible!important;display:block!important;background:#fff!important;color:#111!important;font:14px/1.5 system-ui,sans-serif}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pg{break-after:page;padding:4px 0}.pg:last-child{break-after:auto}.hd{font-weight:700;margin:0 0 10px;color:#555;display:flex;justify-content:space-between;gap:20px}.th2{position:relative;overflow:hidden;border:1px solid #bbb;border-radius:4px}.th2 .slide{position:absolute;left:0;top:0;transform-origin:0 0}.nt{margin-top:16px;font-size:15px;white-space:pre-wrap}.lines{display:block;border-bottom:1px solid #999;height:26px}.row{display:flex;gap:20px;align-items:flex-start;margin-bottom:26px;break-inside:avoid}.ln{flex:1;padding-top:6px}.ln b{color:#777}</style></head><body data-th="'+esc(document.body.dataset.th||'')+'">'+pages+'</body></html>'}
nb.onclick=async()=>{
 let m=null;
 try{m=await sfAsk('Notes pages & handouts','Choose a print layout. Hidden slides are left out.',[['notes','Notes pages','One slide per page with its speaker notes'],['hand','Handout',((deck.handout&&deck.handout.per)||3)+' slides on each page. Change it in View › Handout & notes master']])}catch(e){}
 if(m&&typeof m==='object')m=m.key||m.value||m[0];
 if(m!=='notes'&&m!=='hand')return;
 const f=document.createElement('iframe');f.src='about:blank';f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';
 document.body.appendChild(f);const d=f.contentDocument;d.open();d.write(build(m));d.close();
 setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){say('Printing failed: '+e.message)}setTimeout(()=>f.remove(),60000)},400);
 say('Choose “Save as PDF” in the print dialog to keep a file')};
/* ---------- Format painter ---------- */
const fb=document.createElement('button');fb.className='btn';fb.id='sfpaint';fb.textContent='Format painter';$x('#rmx').after(fb);
let clip=null;
const SKIP=/^(left|top|right|bottom|inset|width|height|transform|z-index|position|margin|animation|max-width|min-width)/;
function grab(el){
 const o={},cs=getComputedStyle(el);
 for(let i=0;i<el.style.length;i++){const p=el.style[i];if(!SKIP.test(p))o[p]=el.style.getPropertyValue(p)}
 ['color','font-size','font-family','font-weight','font-style','text-align'].forEach(p=>{if(!(p in o))o[p]=cs.getPropertyValue(p)});
 return o}
fb.onclick=()=>{
 if(clip){clip=null;fb.classList.remove('p');say('Format painter off');return}
 if(!sel||!sel.parentNode){say('Select an item first, then click Format painter, then click the item to restyle');return}
 clip=grab(sel);fb.classList.add('p');say('Format copied. Click the item you want to restyle.')};
document.addEventListener('click',e=>{
 if(!clip)return;const fr=$x('#frame');if(!fr||!fr.contains(e.target))return;
 const t=e.target.closest('.fx,.tile,.card,h1,h2,h3,p,li');if(!t||t.classList.contains('slide')||t.classList.contains('s'))return;
 for(const p in clip)t.style.setProperty(p,clip[p]);
 clip=null;fb.classList.remove('p');commit();say('Format applied')},true);
})();
;
/* JS#049 (L10567-10571) */
(()=>{const h=document.getElementById('hlp');if(!h)return;const d=document.createElement('div');d.style.cssText='margin-top:12px;font-size:13px;opacity:.85';
d.innerHTML='<b>Newer tools</b><br>Import .pptx (text, notes, pictures) · Outline (.md) · Check deck · Presenter view (second window with notes and timer) · + Chart (double-click to edit) · Format painter · Notes &amp; handouts (File menu). While presenting, type a slide number and press Enter to jump.';
h.appendChild(d)})();
;
/* JS#050 (L10580-10623) */
/* SlideBeta add-on 4: online video / audio embeds */
(()=>{
const $x=s=>document.querySelector(s),say=t=>{const e=$x('#stat');if(e)e.textContent=t};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=document.createElement('button');b.className='btn';b.id='sfvid';b.textContent='+ Video / audio';$x('#sfchart').after(b);
function embed(u){
 let m,url;try{url=new URL(u.trim())}catch(e){return null}
 if(!/^https?:$/.test(url.protocol))return null;
 const h=url.hostname.replace(/^www\./,''),p=url.pathname;
 let id=null;
 if(h==='youtu.be')id=p.slice(1).split('/')[0];
 else if(/(^|\.)youtube(-nocookie)?\.com$/.test(h))id=url.searchParams.get('v')||((m=p.match(/^\/(?:embed|shorts|live)\/([\w-]{6,})/))&&m[1]);
 if(id&&/^[\w-]{6,}$/.test(id))return{kind:'YouTube',h:'<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?rel=0" title="YouTube video" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>',w:560,ht:315};
 if((h==='vimeo.com'&&(m=p.match(/^\/(\d+)/)))||(h==='player.vimeo.com'&&(m=p.match(/^\/video\/(\d+)/))))return{kind:'Vimeo',h:'<iframe src="https://player.vimeo.com/video/'+m[1]+'" title="Vimeo video" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>',w:560,ht:315};
 if(/\.(mp4|webm|ogv|mov)$/i.test(p))return{kind:'Video',h:'<video src="'+esc(url.href)+'" controls preload="metadata" playsinline></video>',w:560,ht:315};
 if(/\.(mp3|wav|m4a|ogg|oga|aac)$/i.test(p))return{kind:'Audio',h:'<audio src="'+esc(url.href)+'" controls preload="none"></audio>',w:480,ht:60};
 return null}
b.onclick=()=>{
 const d=document.createElement('dialog');d.className='sfx';
 d.innerHTML='<h3>Insert video or audio</h3><input class="btn" id="sfvu" placeholder="Paste a YouTube, Vimeo, .mp4 or .mp3 link" style="width:100%;margin:6px 0"><p style="margin:6px 0;opacity:.7;font-size:13px">Needs an internet connection when you present. The video plays in the slide show; in the editor and in PDF exports it appears as a labelled placeholder. In a .pptx download it is a real PowerPoint video or audio object (WebM files stay a clickable picture).</p><p id="sfve" style="color:#e5484d;margin:0"></p><div style="text-align:right;margin-top:8px"><button class="btn" id="sfvc">Cancel</button> <button class="btn p" id="sfvo">Insert</button></div>';
 const q=s=>d.querySelector(s);
 q('#sfvc').onclick=()=>d.close();
 q('#sfvo').onclick=()=>{
  const r=embed(q('#sfvu').value);
  if(!r){q('#sfve').textContent='That link isn’t supported. Use a YouTube or Vimeo link, or a direct .mp4 / .webm / .mp3 file link.';return}
  const w=r.w,hh=r.ht,l=Math.round((960-w)/2),t=r.kind==='Audio'?440:Math.round((540-hh)/2)+20;
  addfx('<div class="fx" data-embed="1" data-label="'+r.kind+'" style="left:'+l+'px;top:'+t+'px;width:'+w+'px;height:'+hh+'px">'+r.h+'</div>');
  d.close();say(r.kind+' added. Click Present to play it.')};
 q('#sfvu').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')q('#sfvo').click()});
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.onclose=()=>d.remove();document.body.appendChild(d);d.showModal();q('#sfvu').focus()};
/* opening a project file strips iframes; rebuild embeds from a validated link instead */
const _clean=window.sfClean;
if(typeof _clean==='function')window.sfClean=function(h){
 const t=document.createElement('template');t.innerHTML=h;
 t.content.querySelectorAll('[data-embed]').forEach(n=>{const m=n.querySelector('iframe,video,audio'),u=m&&m.getAttribute('src');n.textContent='';if(u)n.setAttribute('data-esrc',u);else n.removeAttribute('data-embed')});
 const t2=document.createElement('template');t2.innerHTML=_clean(t.innerHTML);
 t2.content.querySelectorAll('[data-embed]').forEach(n=>{const u=n.getAttribute('data-esrc');n.removeAttribute('data-esrc');const r=u&&embed(u);if(r){n.innerHTML=r.h;n.setAttribute('data-label',r.kind)}else n.remove()});
 return t2.innerHTML};
/* clicks on media controls must not advance the slide */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#pres [data-embed]'))e.stopPropagation()},true);
})();
;
/* JS#051 (L10624-10653) */
/* SlideBeta add-on 5: logo on every slide (slide-master style) */
(()=>{
const $x=s=>document.querySelector(s),say=t=>{const e=$x('#stat');if(e)e.textContent=t};
const b=document.createElement('button');b.className='btn';b.id='sflogo';b.textContent='Logo';$x('#sfvid').after(b);
const POS={tl:'left:28px;top:24px',tr:'right:28px;top:24px',bl:'left:28px;bottom:44px',br:'right:28px;bottom:44px'};
const _ft=ft;
ft=function(i){
 let r=_ft(i);const L=deck.logo;
 if(L&&L.src&&(i>0||L.first))r+='<div class="ftr sflogo" style="position:absolute;'+(POS[L.pos]||POS.tr)+';width:'+(+L.w||110)+'px;pointer-events:none;z-index:5"><img src="'+L.src+'" alt="" style="width:100%;display:block"></div>';
 return r};
function shrink(file,done){
 const r=new FileReader();r.onload=()=>{const im=new Image();
  im.onerror=()=>say('Could not read that image.');
  im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
   let u=c.toDataURL('image/png');if(u.length>400000)u=c.toDataURL('image/webp',.85);if(u.length>500000){say('That logo is too detailed. Try a simpler or smaller image.');return}done(u)};
  im.src=r.result};r.readAsDataURL(file)}
b.onclick=()=>{
 const L=deck.logo||{src:'',pos:'tr',w:110,first:false},d=document.createElement('dialog');d.className='sfx';
 d.innerHTML='<h3>Logo on every slide</h3><input type="file" id="sflf" accept="image/*" style="margin:6px 0;max-width:100%"><div id="sflp" style="min-height:40px;margin:6px 0"></div><label style="display:block;margin:6px 0">Position <select class="btn" id="sflpos"><option value="tr">Top right</option><option value="tl">Top left</option><option value="br">Bottom right</option><option value="bl">Bottom left</option></select></label><label style="display:block;margin:6px 0">Size <input type="range" id="sflw" min="40" max="260" style="vertical-align:middle"></label><label style="display:block;margin:6px 0"><input type="checkbox" id="sflfirst"> Also show on the first slide</label><div style="text-align:right;margin-top:10px"><button class="btn" id="sflrm">Remove logo</button> <button class="btn" id="sflc">Cancel</button> <button class="btn p" id="sflok">Apply</button></div>';
 const q=s=>d.querySelector(s);let src=L.src;
 const pv=()=>{q('#sflp').innerHTML=src?'<img alt="" style="max-height:60px;max-width:100%;background:#8884;border-radius:6px;padding:4px">':'<span style="opacity:.6">No logo yet</span>';if(src)q('#sflp img').src=src};
 q('#sflpos').value=L.pos||'tr';q('#sflw').value=L.w||110;q('#sflfirst').checked=!!L.first;pv();
 q('#sflf').onchange=e=>{const f=e.target.files[0];if(f)shrink(f,u=>{src=u;pv()})};
 q('#sflc').onclick=()=>d.close();
 q('#sflrm').onclick=()=>{delete deck.logo;d.close();render();say('Logo removed')};
 q('#sflok').onclick=()=>{if(!src){say('Choose an image first');d.close();return}deck.logo={src,pos:q('#sflpos').value,w:+q('#sflw').value,first:q('#sflfirst').checked};d.close();render();say('Logo added to every slide')};
 d.addEventListener('keydown',e=>e.stopPropagation());d.onclose=()=>d.remove();document.body.appendChild(d);d.showModal()};
})();
;
/* JS#052 (L10654-10742) */
/* ===== SlideBeta v2 add-on: open PowerPoint (.pptx), outline export, drag & drop ===== */
(()=>{
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),E=' contenteditable="true"';
const say=m=>{const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui;max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),3500)};
const dl=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const fname=()=>sfSafeName(deck.name);
const all=(n,l)=>[...n.getElementsByTagName('*')].filter(x=>l==='*'||x.localName===l);
const X=s=>new DOMParser().parseFromString(s,'application/xml');
const norm=p=>{const o=[];p.split('/').forEach(s=>{if(s==='..')o.pop();else if(s&&s!=='.')o.push(s)});return o.join('/')};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};

async function unzip(buf){
 const v=new DataView(buf),u=new Uint8Array(buf),td=new TextDecoder();let e=buf.byteLength-22;
 while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error('not a .pptx file');
 const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out={};
 for(let i=0;i<n&&v.getUint32(p,true)===0x02014b50;i++){
  const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true);
  const name=td.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  out[name]=async()=>{const s=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),d=u.subarray(s,s+cs);if(m===0)return d;
   return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())};
 }
 out.__text=async k=>out[k]?td.decode(await out[k]()):null;
 return out}

async function importPptx(file){
 if(!window.DecompressionStream){say('This browser cannot open .pptx files. Try a recent Chrome, Edge, Safari or Firefox.');return}
 say('Reading '+file.name+'…');
 try{
  const z=await unzip(await file.arrayBuffer());
  const rels=async path=>{const d=path.replace(/[^/]+$/,''),t=await z.__text(d+'_rels/'+path.replace(/^.*\//,'')+'.rels'),m={};
   if(t)all(X(t),'Relationship').forEach(r=>{const g=r.getAttribute('Target');m[r.getAttribute('Id')]={t:g[0]==='/'?g.slice(1):norm(d+g),y:r.getAttribute('Type')||''}});return m};
  const pr=await rels('ppt/presentation.xml'),pres=X(await z.__text('ppt/presentation.xml'));
  const files=all(pres,'sldId').map(s=>pr[s.getAttribute('r:id')]).filter(Boolean).map(r=>r.t);
  if(!files.length)throw new Error('no slides found');
  const paras=n=>all(n,'p').map(p=>all(p,'t').map(t=>t.textContent).join('').trim()).filter(Boolean);
  const S=[];let skipped=0;
  for(let i=0;i<files.length;i++){
   const doc=X(await z.__text(files[i])),rl=await rels(files[i]);
   let title='',cover=false;const body=[],imgs=[],tabs=[];
   for(const el of all(doc,'*')){
    const k=el.localName;
    if(k==='sp'){const ph=all(el,'ph')[0],ty=ph&&ph.getAttribute('type')||'';
     if(/^(sldNum|ftr|dt|hdr)$/.test(ty))continue;const ps=paras(el);if(!ps.length)continue;
     if(/title/i.test(ty)&&!title){title=ps.join(' ');if(ty==='ctrTitle')cover=true}else body.push(...ps)}
    else if(k==='tbl')tabs.push(all(el,'tr').map(r=>all(r,'tc').map(c=>paras(c).join(' '))));
    else if(k==='pic'){const bl=all(el,'blip')[0],r=bl&&rl[bl.getAttribute('r:embed')];
     if(r&&z[r.t]){const ex=(r.t.match(/\.(\w+)$/)||[])[1]||'',mt={png:'png',jpg:'jpeg',jpeg:'jpeg',gif:'gif',webp:'webp'}[ex.toLowerCase()];
      if(!mt){skipped++;continue}const u=await z[r.t]();if(u.length>1.5e6){skipped++;continue}imgs.push('data:image/'+mt+';base64,'+b64(u))}}
   }
   let notes='';const nr=Object.values(rl).find(r=>/notesSlide$/.test(r.y));
   if(nr){const nt=await z.__text(nr.t);if(nt)notes=all(X(nt),'sp').filter(s=>{const p=all(s,'ph')[0];return p&&p.getAttribute('type')==='body'}).map(s=>paras(s).join('\n')).join('\n')}
   if(i===0&&!imgs.length&&!tabs.length&&body.length<=2)cover=true;
   const li=body.map(t=>`<li${E}>${esc(t)}</li>`).join(''),
    tx=body.length>1?`<ul>${li}</ul>`:body.length?`<p${E}>${esc(body[0])}</p>`:'',
    tb=tabs.map(t=>`<table class="tbl">${t.map((row,ri)=>'<tr>'+row.map(c=>`<${ri?'td':'th'}${E}>${esc(c)}</${ri?'td':'th'}>`).join('')+'</tr>').join('')}</table>`).join(''),
    im=imgs.map(s=>`<img src="${s}" alt="" style="max-width:100%;max-height:340px;object-fit:contain;border-radius:10px">`).join(''),
    main=imgs.length&&(tx||tb)?`<div class="cols"><div>${tx}${tb}</div><div style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap">${im}</div></div>`:tx+tb+im;
   const h=cover?`<div class="s"><h1${E}>${esc(title||'Untitled')}</h1>${body.length?`<p${E}>${esc(body.join(' · '))}</p>`:''}<i class="bar"></i></div>`
    :`<div class="s">${title?`<h2${E}>${esc(title)}</h2>`:''}${main}</div>`;
   S.push(notes?{h,n:notes}:{h});
  }
  const fresh=deck.name==='Untitled presentation';
  deck.slides.splice(cur+1,0,...S);
  if(fresh)deck.name=file.name.replace(/\.pptx$/i,'');
  go(cur+1);
  say(`Added ${S.length} slide${S.length>1?'s':''} from PowerPoint`+(skipped?` (${skipped} unsupported picture${skipped>1?'s':''} skipped)`:'')+'. Undo brings the old deck back.');
 }catch(err){say('Could not open that file: '+err.message)}
}

function outline(){
 const md=['# '+(deck.name||'Presentation'),''];
 deck.slides.forEach((s,i)=>{const d=document.createElement('div');d.innerHTML=s.h;const t=d.querySelector('h1,h2,h3'),ti=t?t.textContent.trim():'Slide '+(i+1),seen=new Set([ti]);
  md.push('## '+(i+1)+'. '+ti);
  d.querySelectorAll('li,p,td,th').forEach(x=>{const v=x.textContent.trim();if(v&&!seen.has(v)){seen.add(v);md.push('- '+v)}});
  if(s.n)md.push('','> Notes: '+s.n.replace(/\n/g,'\n> '));md.push('')});
 dl(new Blob([md.join('\n')],{type:'text/markdown'}),fname()+'-outline.md');
}

const pp=$('#pptx');
pp.insertAdjacentHTML('beforebegin','<button class="btn" id="pimp" title="Open a PowerPoint file and add its slides">Open PowerPoint</button><input type="file" id="pimf" accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" hidden><button class="btn" id="pout" title="Download slide titles, text and speaker notes as Markdown">Outline (.md)</button>');
$('#pimp').onclick=()=>$('#pimf').click();
$('#pimf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importPptx(f)};
$('#pout').onclick=outline;
addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files'))e.preventDefault()});
addEventListener('drop',e=>{const f=[...(e.dataTransfer?.files||[])].find(f=>/\.pptx$/i.test(f.name));if(f){e.preventDefault();importPptx(f)}});
})();
;
/* JS#053 (L10743-10860) */
/* ===== SlideBeta v3 add-on: more themes, align & distribute, image-based templates ===== */
(()=>{
const say=m=>{const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui;max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),3200)};
/* ---------- 1. 24 more themes ---------- */
const NT=[['cyber','Cyber','#08010f','#f1e9ff','#ff2bd6','#00e5ff','#ffffff12'],['vintage','Vintage','#f4ecd8','#3b2f2f','#b5533c','#5b7c8d','#b5533c14'],['citrus','Citrus','linear-gradient(135deg,#fff8dc,#ffe27a)','#3a2a00','#e85d04','#2a9d8f','#e85d0414'],['berry','Berry','linear-gradient(135deg,#3a0ca3,#7209b7)','#fff0fb','#ff9ecd','#ffd166','#ffffff18'],['steel','Steel','linear-gradient(135deg,#232b34,#3d4a5a)','#eef2f6','#7fd1ff','#ffb454','#ffffff14'],['cherry','Cherry','#fff5f5','#3b0d15','#d90429','#8d99ae','#d9042914'],['teal','Teal','linear-gradient(135deg,#00393b,#00706f)','#e6fffd','#ffd166','#7ee8e0','#ffffff16'],['noir','Noir','#000000','#f2f2f2','#e5e5e5','#ffb703','#ffffff10'],['denim','Denim','linear-gradient(135deg,#14213d,#274c77)','#f1f5fb','#fca311','#8ecae6','#ffffff14'],['matcha','Matcha','linear-gradient(135deg,#e9f5db,#cfe1b9)','#1d2b12','#588157','#bc6c25','#58815714'],['blush','Blush','linear-gradient(135deg,#fff0f3,#ffccd5)','#4a1a2a','#c9184a','#590d22','#c9184a14'],['copper','Copper','linear-gradient(135deg,#2a1810,#5a3826)','#fdeee0','#e07a3f','#f2c078','#ffffff16'],['galaxy','Galaxy','linear-gradient(135deg,#0b0033,#370031)','#f5eaff','#9d4edd','#ff9e00','#ffffff14'],['ice','Ice','linear-gradient(135deg,#f0fbff,#d6f0ff)','#0a2540','#0091ff','#00c2a8','#0091ff14'],['tangerine','Tangerine','linear-gradient(135deg,#c74f00,#e42500)','#ffffff','#fff3b0','#ffffff','#ffffff24'],['mono','Mono','#f4f4f4','#111111','#111111','#777777','#00000010'],['olive','Olive','#2f3a1e','#f3f5e6','#c8d96f','#f4a261','#ffffff14'],['plum','Plum','linear-gradient(135deg,#2d0a3f,#5b2a6e)','#faf0ff','#f4a6ff','#ffd6a5','#ffffff16'],['abyss','Abyss','linear-gradient(135deg,#000814,#001d3d)','#e8f1fb','#ffc300','#4cc9f0','#ffffff12'],['saffron','Saffron','#fff8e7','#3a2a05','#f4a300','#6d597a','#f4a30018'],['pearl','Pearl','linear-gradient(135deg,#ffffff,#eef1f6)','#1b2436','#5a6cff','#ff6b8b','#5a6cff10'],['ember','Ember','linear-gradient(135deg,#1a0500,#6b1d00)','#fff1e8','#ff8c42','#ffd166','#ffffff14'],['jade','Jade','linear-gradient(135deg,#f0fff4,#c6f6d5)','#12372a','#2f855a','#d69e2e','#2f855a14'],['lagoon','Lagoon','linear-gradient(135deg,#0079c0,#2f8077)','#ffffff','#fff59d','#ffffff','#ffffff22']];
{const st=document.createElement('style');st.textContent=NT.map(t=>`[data-th="${t[0]}"]{--bg:${t[2]};--fg:${t[3]};--ac:${t[4]};--ac2:${t[5]};--cd:${t[6]}}`).join('\n');document.head.appendChild(st);
 const o=NT.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('');
 ['#theme','#sth'].forEach(q=>{const s=$(q),c=s.querySelector('option[value=custom]');if(c)c.insertAdjacentHTML('beforebegin',o);else s.insertAdjacentHTML('beforeend',o)});
 $('#theme').value=deck.theme}
/* ---------- 2. Align & distribute ---------- */
const t2=$('#t2'),G=[],bx=document.createElement('div');
bx.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:6';$('#stagebox').appendChild(bx);
const drawG=()=>{G.splice(0,G.length,...G.filter(e=>e.isConnected));bx.innerHTML='';const b=$('#stagebox').getBoundingClientRect();
 G.forEach(e=>{const r=e.getBoundingClientRect(),d=document.createElement('div');d.style.cssText=`position:absolute;left:${r.left-b.left-2}px;top:${r.top-b.top-2}px;width:${r.width+4}px;height:${r.height+4}px;border:2px dashed #ffb703;box-sizing:border-box`;bx.appendChild(d)});if(G.length>1){const r=G.map(e=>e.getBoundingClientRect()),l=Math.min(...r.map(a=>a.left)),t=Math.min(...r.map(a=>a.top)),d=document.createElement('div');d.style.cssText=`position:absolute;left:${l-b.left-6}px;top:${t-b.top-6}px;width:${Math.max(...r.map(a=>a.right))-l+12}px;height:${Math.max(...r.map(a=>a.bottom))-t+12}px;border:2px solid #ffb703;box-sizing:border-box`;const c=document.createElement('span');c.textContent=G.length+' selected';c.style.cssText='position:absolute;left:-2px;top:-22px;background:#ffb703;color:#111;font:700 11px system-ui;padding:2px 6px;border-radius:4px';d.appendChild(c);bx.appendChild(d)}};
{const _h=hpos;hpos=function(){_h();drawG()}}
const AT={v:'group'};const SL=()=>$('#frame .slide'),
 rc=e=>{const s=SL().getBoundingClientRect(),k=s.width/SFW,r=e.getBoundingClientRect();return{l:(r.left-s.left)/k,t:(r.top-s.top)/k,w:r.width/k,h:r.height/k}},
 mv=(e,dx,dy)=>{const x=(+e.dataset.x||0)+dx,y=(+e.dataset.y||0)+dy,z=+e.dataset.z||1;e.dataset.x=x;e.dataset.y=y;e.dataset.z=z;e.style.transform=`translate(${x}px,${y}px) scale(${z})`},
 items=()=>{G.splice(0,G.length,...G.filter(e=>e.isConnected));return G.length>1?[G.slice(),true]:sel&&sel.isConnected?[[sel],false]:[[],false]},
 done=()=>{commit();drawG()};
const A=k=>{const[L,m]=items();if(!L.length){say('Tap an item first, or use Group + on two or more items');return}
 const R=L.map(rc),b=(m&&AT.v!=='slide')?{l:Math.min(...R.map(r=>r.l)),t:Math.min(...R.map(r=>r.t)),r:Math.max(...R.map(r=>r.l+r.w)),b:Math.max(...R.map(r=>r.t+r.h))}:{l:0,t:0,r:960,b:540};
 L.forEach((e,i)=>{const r=R[i];let dx=0,dy=0;
  if(k==='l')dx=b.l-r.l;if(k==='c')dx=(b.l+b.r)/2-(r.l+r.w/2);if(k==='r')dx=b.r-r.l-r.w;
  if(k==='t')dy=b.t-r.t;if(k==='m')dy=(b.t+b.b)/2-(r.t+r.h/2);if(k==='b')dy=b.b-r.t-r.h;mv(e,dx,dy)});done()};
const D=ax=>{const[L]=items();if(L.length<3){say('Distribute needs 3 or more items in the group');return}
 const S=L.map(e=>({e,...rc(e)})).sort((a,b)=>ax==='h'?a.l-b.l:a.t-b.t),h=ax==='h',p=h?'l':'t',z=h?'w':'h',
  gap=((S[S.length-1][p]+S[S.length-1][z])-S[0][p]-S.reduce((a,s)=>a+s[z],0))/(S.length-1);let pos=S[0][p];
 S.forEach(s=>{mv(s.e,h?pos-s.l:0,h?0:pos-s.t);pos+=s[z]+gap});done()};
const M=dim=>{const[L,m]=items();if(!m){say('Group two or more items; the first one you add sets the size');return}
 const r=rc(L[0]);L.slice(1).forEach(e=>{e.style[dim]=(dim==='width'?r.w:r.h)/(+e.dataset.z||1)+'px'});done()};
const SA=()=>{const q=[...SL().querySelectorAll('.fx')],L=q.length?q:[...(SL().querySelector('.s')||SL()).children].filter(e=>!e.classList.contains('ftr')&&e.style.zIndex!=='-1');if(!L.length){say('Nothing to select on this slide');return}G.splice(0,G.length,...L);drawG();say(L.length+' items selected. Now align or spread them.')};
const GP=async ax=>{const[L]=items();if(L.length<2){say('Group 2 or more items first');return}const v=(await sfPrompt('Gap between items in pixels (slide is 960 × 540):','24'));if(v===null||v.trim()===''||isNaN(+v))return;const h=ax==='h',p=h?'l':'t',z=h?'w':'h',S=L.map(e=>({e,...rc(e)})).sort((a,b)=>a[p]-b[p]);let pos=S[0][p];S.forEach(x=>{mv(x.e,h?pos-x.l:0,h?0:pos-x.t);pos+=x[z]+ +v});done()};
const CG=()=>{const[L]=items();if(!L.length){say('Tap an item first');return}const R=L.map(rc),l=Math.min(...R.map(r=>r.l)),t=Math.min(...R.map(r=>r.t)),rr=Math.max(...R.map(r=>r.l+r.w)),bb=Math.max(...R.map(r=>r.t+r.h)),dx=480-(l+rr)/2,dy=270-(t+bb)/2;L.forEach(e=>mv(e,dx,dy));done()};
const tog=()=>{if(!sel||!sel.isConnected){say('Tap an item first');return}const i=G.indexOf(sel);i<0?G.push(sel):G.splice(i,1);drawG();say(G.length?G.length+' in group. Add more, then align or distribute.':'Group cleared')};
[['Group +',tog],['Select all',SA],['Clear group',()=>{G.length=0;drawG()}],['⇤ Left',()=>A('l')],['↔ Centre',()=>A('c')],['⇥ Right',()=>A('r')],['⤒ Top',()=>A('t')],['↕ Middle',()=>A('m')],['⤓ Bottom',()=>A('b')],['Spread ↔',()=>D('h')],['Spread ↕',()=>D('v')],['Gap ↔…',()=>GP('h')],['Gap ↕…',()=>GP('v')],['Centre on slide',CG],['Same width',()=>M('width')],['Same height',()=>M('height')],['Same size',()=>{M('width');M('height')}]].forEach(([l,f])=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onmousedown=e=>e.preventDefault();b.onclick=f;t2.appendChild(b)});
{const at=document.createElement('select');at.className='btn';at.id='sf_align_to';at.name='sf_align_to';at.setAttribute('autocomplete','off');at.setAttribute('aria-label','Align to');at.innerHTML='<option value="group">Align to: group (or slide if 1 item)</option><option value="slide">Align to: slide edges</option>';at.onchange=()=>{AT.v=at.value};const f0=t2.querySelector('button');t2.insertBefore(at,[...t2.children].find(x=>x.textContent==='⇤ Left'))}
addEventListener('keydown',e=>{if(!e.altKey||!e.shiftKey||e.ctrlKey||e.metaKey)return;const t=e.target;if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName)))return;const f={Digit1:()=>A('l'),Digit2:()=>A('c'),Digit3:()=>A('r'),Digit4:()=>A('t'),Digit5:()=>A('m'),Digit6:()=>A('b'),Digit7:()=>D('h'),Digit8:()=>D('v'),Digit9:SA}[e.code];if(f){e.preventDefault();f()}});
document.addEventListener('click',e=>{if(e.shiftKey&&e.target.closest&&e.target.closest('#frame'))setTimeout(()=>{if(sel&&sel.isConnected)tog()},0)});
/* ---------- 3. Image-based templates (drawn in code, work offline) ---------- */
const R=s=>()=>((s=(s*1664525+1013904223)>>>0)/4294967296),
 svg=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice">${b}</svg>`,
 gd=(a,b)=>`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="960" height="540" fill="url(#g)"/>`,
 ridge=(y0,amp,c,seed,st,op)=>{const r=R(seed);let d=`M0 540V${y0}`;for(let x=0;x<=960+st;x+=st)d+=`L${x} ${(y0-r()*amp).toFixed(0)}`;return`<path d="${d}V540Z" fill="${c}" opacity="${op||1}"/>`},
 wave=(y0,amp,len,ph,c,op)=>{let d=`M0 540V${y0}`;for(let x=0;x<=960;x+=16)d+=`L${x} ${(y0+amp*Math.sin(x/len+ph)).toFixed(1)}`;return`<path d="${d}V540Z" fill="${c}" opacity="${op||1}"/>`},
 cir=(n,seed,f,rmin,rmax,op)=>{const r=R(seed);let s='';for(let i=0;i<n;i++)s+=`<circle cx="${(r()*960).toFixed(0)}" cy="${(r()*540).toFixed(0)}" r="${(rmin+r()*(rmax-rmin)).toFixed(0)}" fill="${f[i%f.length]}" opacity="${(op[0]+r()*(op[1]-op[0])).toFixed(2)}"/>`;return s},
 trees=(y,sz,c,seed)=>{const r=R(seed);let s='';for(let x=-20;x<980;x+=sz*.7){const h=sz*(1.1+r()*.7);s+=`<polygon points="${x},${y} ${x+sz/2},${y-h} ${x+sz},${y}" fill="${c}"/>`}return s+`<rect x="0" y="${y-2}" width="960" height="${542-y}" fill="${c}"/>`};
const SC=[
['Mountains',()=>gd('#ffb88c','#ffe5b4')+'<circle cx="700" cy="190" r="70" fill="#fff3c4"/>'+ridge(300,120,'#7b6fa8',1,80)+ridge(380,110,'#5a4f8a',2,70)+ridge(450,90,'#3b3466',3,60)],
['Sunset sea',()=>gd('#2b1055','#ff7b54')+'<circle cx="480" cy="330" r="90" fill="#ffd166"/>'+wave(340,6,40,0,'#3a2a6b')+wave(385,8,55,1,'#2b1f55')+wave(435,10,70,2,'#1c1440')+wave(487,10,90,3,'#120c2e')],
['City night',()=>{const r=R(7);let s=gd('#0b1026','#3a2a6b');for(let x=0;x<960;){const w=44+r()*50,h=120+r()*250;s+=`<rect x="${x}" y="${540-h}" width="${w-3}" height="${h}" fill="#0a0d1f"/>`;for(let y=540-h+14;y<520;y+=22)for(let k=8;k<w-14;k+=16)if(r()>.55)s+=`<rect x="${x+k}" y="${y}" width="7" height="10" fill="#ffd166" opacity=".8"/>`;x+=w}return s}],
['Forest',()=>gd('#cfe8d5','#eef7e9')+trees(380,90,'#8fc39b',1)+trees(450,110,'#4f9a6a',2)+trees(540,140,'#1f5a3e',3)],
['Dunes',()=>gd('#ffd8a8','#fff1d6')+'<circle cx="220" cy="150" r="60" fill="#fff7e0"/>'+wave(360,28,140,0,'#f3b573')+wave(410,30,120,2,'#e59a52')+wave(470,26,100,4,'#c97b3a')],
['Starry night',()=>gd('#02030f','#1b1f4b')+cir(90,5,['#fff'],1,3,[.4,1])+'<circle cx="760" cy="120" r="46" fill="#f5f0d6"/>'+ridge(470,60,'#05061a',9,90)],
['Soft blobs',()=>gd('#7f5af0','#2cb67d')+cir(9,3,['#fff','#ffd6ff','#c8fff0'],70,220,[.1,.22])],
['Triangles',()=>{const r=R(11),P=['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#4dabf7','#9775fa'];let s='<rect width="960" height="540" fill="#1e1e2f"/>';for(let j=0;j<6;j++)for(let i=0;i<11;i++){const x=i*96-20,y=j*96;s+=`<polygon points="${x},${y} ${x+96},${y} ${x},${y+96}" fill="${P[(r()*6)|0]}" opacity="${(.35+r()*.5).toFixed(2)}"/><polygon points="${x+96},${y} ${x+96},${y+96} ${x},${y+96}" fill="${P[(r()*6)|0]}" opacity="${(.2+r()*.5).toFixed(2)}"/>`}return s}],
['Tech grid',()=>{const r=R(4);let s=gd('#020b1a','#052a4a'),d='';for(let x=0;x<=960;x+=48)d+=`M${x} 0V540`;for(let y=0;y<=540;y+=48)d+=`M0 ${y}H960`;s+=`<path d="${d}" stroke="#1fb6ff" stroke-width="1" opacity=".16"/>`;for(let i=0;i<9;i++){const x=((r()*20)|0)*48,y=((r()*11)|0)*48;s+=`<path d="M${x} ${y}h${48*(1+(r()*4|0))}v${48*(1+(r()*3|0))}" stroke="#1fb6ff" stroke-width="3" fill="none" opacity=".6"/><circle cx="${x}" cy="${y}" r="6" fill="#7df9ff"/>`}return s}],
['Contours',()=>{let s=gd('#0f766e','#134e4a');for(let i=1;i<=14;i++)s+=`<ellipse cx="${560+i*6}" cy="${300-i*4}" rx="${i*46}" ry="${i*26}" fill="none" stroke="#5eead4" stroke-width="2" opacity="${(.5-i*.03).toFixed(2)}"/>`;return s}],
['Bokeh',()=>gd('#1a0b2e','#4a1d6b')+cir(34,8,['#ff9ecd','#ffd166','#7ee8e0','#a78bfa'],14,70,[.15,.45])],
['Paper layers',()=>gd('#ffdde1','#ee9ca7')+wave(250,26,120,0,'#f8b4c0')+wave(320,30,100,1.5,'#e58fa3')+wave(390,28,90,3,'#c9677f')+wave(455,24,80,4.5,'#9d4368')+wave(505,16,70,6,'#6a2a49')]];
SC.push(
['Aurora',()=>{let s=gd('#020617','#0b2a3f')+cir(70,61,['#fff'],1,2.2,[.3,1]);[['#34d399',150,.32],['#a78bfa',210,.26],['#22d3ee',270,.2]].forEach(([c,y,o],i)=>{s+=wave(y,34,90+i*30,i*1.7,c,o)});return s+ridge(480,50,'#020a12',9,70)}],
['Snow peaks',()=>gd('#8ec5fc','#e8f4fb')+ridge(340,170,'#ffffff',21,130,.9)+ridge(400,120,'#c7d9ea',22,100)+ridge(470,80,'#8fa9c4',23,80)+trees(520,70,'#2d5a4e',24)],
['Canyon',()=>gd('#ffb37a','#ffe6c7')+'<circle cx="760" cy="150" r="56" fill="#fff4d6"/>'+ridge(310,150,'#e08a62',31,120)+ridge(390,120,'#b5563a',32,100)+ridge(470,90,'#7d3524',33,80)],
['Planet',()=>gd('#03001c','#1a1150')+cir(90,41,['#fff'],1,2.4,[.3,1])+'<circle cx="690" cy="330" r="180" fill="#5b3fd1"/><circle cx="640" cy="285" r="140" fill="#7b5cff" opacity=".65"/><ellipse cx="690" cy="330" rx="300" ry="46" fill="none" stroke="#ffd6a5" stroke-width="9" opacity=".75" transform="rotate(-16 690 330)"/>'],
['Hexagons',()=>{const r=R(13);let s=gd('#1b1b3a','#693668');for(let j=0;j<10;j++)for(let i=0;i<12;i++){const x=i*88+(j%2?44:0),y=j*60,p=[0,1,2,3,4,5].map(k=>`${(x+50*Math.cos(k*Math.PI/3+Math.PI/6)).toFixed(0)},${(y+50*Math.sin(k*Math.PI/3+Math.PI/6)).toFixed(0)}`).join(' ');s+=`<polygon points="${p}" fill="#fff" fill-opacity="${(r()*.16).toFixed(2)}" stroke="#fff" stroke-opacity=".12"/>`}return s}],
['Blossom',()=>gd('#ffe3ec','#fff8fa')+cir(46,51,['#ff9ebb','#ffc2d6','#ffffff'],8,30,[.4,.9])+ridge(510,30,'#9bc0a0',52,60,.7)],
['Deep sea',()=>gd('#48cae4','#03045e')+wave(200,10,60,0,'#ffffff',.08)+wave(300,14,80,1,'#ffffff',.08)+wave(400,16,100,2,'#0077b6',.5)+cir(20,71,['#fff'],4,14,[.08,.25])],
['Golden field',()=>gd('#ffe29f','#ff9a8b')+'<circle cx="480" cy="300" r="80" fill="#fff6d5"/>'+wave(360,14,110,0,'#e9b44c')+wave(415,16,90,2,'#c98a1b')+wave(470,14,70,4,'#8a5a0f')]);
const UR={},uri=i=>UR[i]||(UR[i]='data:image/svg+xml;base64,'+btoa(svg(SC[i][1]()))),ce=' contenteditable="true"';
const LT={
'Full-bleed cover':bg=>`<div class="s" style="${bg};justify-content:flex-end;padding-bottom:64px"><div style="position:absolute;inset:0;background:linear-gradient(0deg,#000c,#0000 70%);z-index:-1"></div><h1${ce} style="color:#fff">Title that fills the frame</h1><p${ce} style="color:#ffffffd0">Subtitle or presenter · date</p></div>`,
'Centered title':bg=>`<div class="s" style="${bg};text-align:center;align-items:center"><div style="position:absolute;inset:0;background:#0006;z-index:-1"></div><h1${ce} style="color:#fff">Centered title</h1><p${ce} style="color:#ffffffd0">A single line that says what this is about</p></div>`,
'Half image':bg=>`<div class="s" style="flex-direction:row;padding:0"><div style="flex:1;${bg}"></div><div style="flex:1;padding:56px 44px;display:flex;flex-direction:column;justify-content:center"><h2${ce}>Title beside the picture</h2><ul${ce}><li>First point</li><li>Second point</li><li>Third point</li></ul></div></div>`,
'Top banner':bg=>`<div class="s" style="padding:0;justify-content:flex-start"><div style="height:210px;flex:none;${bg}"></div><div style="padding:26px 64px"><h2${ce} style="margin-top:0">Title under the banner</h2><ul${ce}><li>First point</li><li>Second point</li><li>Third point</li></ul></div></div>`,
'Glass card':bg=>`<div class="s" style="${bg};padding:54px 60px;align-items:flex-start"><div style="width:470px;background:#000a;border-radius:16px;padding:30px 34px;color:#fff"><h2${ce} style="color:#fff;margin-top:0">Title on a card</h2><ul${ce}><li>First point</li><li>Second point</li><li>Third point</li></ul></div></div>`,
'Quote over image':bg=>`<div class="s" style="${bg}"><div style="position:absolute;inset:0;background:#0007;z-index:-1"></div><div style="font:900 120px/.6 Georgia,serif;color:#fff;opacity:.6">“</div><p${ce} style="font:600 38px/1.3 Georgia,serif;color:#fff;margin:0">A short quote that deserves the whole slide.</p><p${ce} style="color:#fffc;margin-top:20px">— Source</p></div>`,
'Section over image':bg=>`<div class="s" style="${bg}"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#000b,#0000 80%);z-index:-1"></div><div${ce} style="font:900 130px/1 Georgia,serif;color:#fff;opacity:.85">02</div><h1${ce} style="color:#fff">Section title</h1></div>`,
'Caption bar':bg=>`<div class="s" style="${bg};padding:0;justify-content:flex-end"><div style="background:#000b;padding:26px 64px 30px;color:#fff"><h2${ce} style="color:#fff;margin:0 0 6px">Caption title</h2><p${ce} style="margin:0;color:#ffffffd0">One sentence about what the picture shows.</p></div></div>`,
'Picture right':bg=>`<div class="s" style="flex-direction:row;padding:0"><div style="flex:1;padding:56px 44px;display:flex;flex-direction:column;justify-content:center"><h2${ce}>Title beside the picture</h2><ul${ce}><li>First point</li><li>Second point</li><li>Third point</li></ul></div><div style="flex:1;${bg}"></div></div>`,
'Three cards':bg=>`<div class="s" style="${bg};padding:54px 56px"><div style="position:absolute;inset:0;background:#0007;z-index:-1"></div><h2${ce} style="color:#fff;margin-top:0">Three ideas</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">${[1,2,3].map(n=>`<div style="background:#ffffff26;border-radius:14px;padding:22px;color:#fff"><b${ce} style="font-size:34px">0${n}</b><p${ce} style="margin:8px 0 0">Short point ${n}</p></div>`).join('')}</div></div>`,
'Big number':bg=>`<div class="s" style="${bg}"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#000b,#0000 85%);z-index:-1"></div><div${ce} style="font:900 170px/1 Georgia,serif;color:#fff">87%</div><p${ce} style="color:#fff;font-size:32px;margin:0">of people notice this first</p></div>`,
'Agenda':bg=>`<div class="s" style="${bg};flex-direction:row;padding:0;justify-content:flex-start"><div style="width:470px;background:#000c;padding:54px 48px;color:#fff;display:flex;flex-direction:column;justify-content:center"><h2${ce} style="color:#fff;margin-top:0">Agenda</h2>${['Welcome','The problem','Our approach','Next steps'].map((t,i)=>`<p${ce} style="margin:0 0 12px;font-size:26px"><b style="color:var(--ac)">0${i+1}</b>  ${t}</p>`).join('')}</div></div>`,
'Circle spotlight':bg=>`<div class="s" style="flex-direction:row;align-items:center;gap:48px"><div style="flex:none;width:340px;height:340px;border-radius:50%;${bg};box-shadow:0 12px 40px #0005"></div><div><h2${ce}>Title next to the picture</h2><p${ce}>Two short sentences that explain the picture.</p></div></div>`,
'Polaroid (add your photo)':bg=>`<div class="s" style="${bg};align-items:center"><div style="position:absolute;inset:0;background:#0005;z-index:-1"></div><div style="background:#fff;padding:18px 18px 56px;transform:rotate(-3deg);box-shadow:0 20px 50px #0008;width:420px"><div class="imgslot" style="width:100%;height:270px"></div><p${ce} style="color:#222;text-align:center;margin:14px 0 0;font:italic 26px Georgia,serif">Caption in your handwriting</p></div></div>`,
'Full-bleed (swap in your photo)':bg=>`<div class="s" style="padding:0;justify-content:flex-end"><div class="imgslot" style="position:absolute;inset:0;border-radius:0;border-width:0;${bg}"></div><div style="position:relative;background:linear-gradient(0deg,#000c,#0000);padding:80px 64px 44px;color:#fff;pointer-events:none"><h1${ce} style="color:#fff;pointer-events:auto">Your photo here</h1></div></div>`,
'Thank you':bg=>`<div class="s" style="${bg};text-align:center;align-items:center"><div style="position:absolute;inset:0;background:#0006;z-index:-1"></div><h1${ce} style="color:#fff">Thank you</h1><p${ce} style="color:#ffffffd0">name@example.com · www.example.com</p></div>`};
const dg=document.createElement('dialog');dg.className='pxd';dg.id='imgd';
dg.innerHTML=`<h3>Image-based templates</h3><p class="h" style="font-size:12px;opacity:.7">Pick a layout, then tap a built-in picture or “Use my photo”. Built-in pictures are drawn in code, so they work offline and stay sharp. Layouts marked “add your photo” have a slot you can double-click.</p><select id="imgl" class="btn" style="width:100%;margin:6px 0">${Object.keys(LT).map(k=>`<option>${k}</option>`).join('')}<option>Background only (keep this slide's text)</option></select><div class="pxg" id="imgg"></div><p style="text-align:right;margin:12px 0 0"><button class="btn" id="imgx">Close</button></p>`;
document.body.appendChild(dg);dg.addEventListener('click',e=>{if(e.target===dg)dg.close()});
$('#imgx').onclick=()=>dg.close();
const apply=(u,nm)=>{const k=$('#imgl').value,bg=`background:url(${u}) center/cover no-repeat`;
 if(LT[k]){deck.slides.splice(cur+1,0,{h:LT[k](bg)});dg.close();go(cur+1);say(k+': '+nm+' added as a new slide')}
 else{const d=document.createElement('div');d.innerHTML=deck.slides[cur].h;let s=d.querySelector('.s');if(!s){d.querySelectorAll('.fx[data-nm="Background"][data-lock]').forEach(x=>x.remove());s=document.createElement('div');s.className='s';d.prepend(s)}
  s.style.cssText+=';'+bg+';color:#fff';s.insertAdjacentHTML('afterbegin','<div style="position:absolute;inset:0;background:#0007;z-index:-1"></div>');deck.slides[cur].h=d.innerHTML;dg.close();render();say('Picture set as this slide\'s background')}};
$('#imgg').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i==='me'){pf.click();return}apply(uri(+b.dataset.i),SC[+b.dataset.i][0])};
const pf=document.createElement('input');pf.type='file';pf.accept='image/*';pf.hidden=true;pf.id='sf_pf_img_upload';pf.name='sf_pf_img_upload';document.body.appendChild(pf);
pf.onchange=()=>{const f=pf.files[0];pf.value='';if(!f)return;const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);apply(c.toDataURL('image/jpeg',.85),'Your photo')};im.onerror=()=>say('That file could not be read as a picture');im.src=u};
const ib=document.createElement('button');ib.className='btn';ib.textContent='Image slides';ib.onmousedown=e=>e.preventDefault();
ib.onclick=()=>{if(!$('#imgg').children.length)$('#imgg').innerHTML='<button data-i="me"><span style="display:flex;width:100%;height:72px;border-radius:8px;border:2px dashed currentColor;align-items:center;justify-content:center;font-size:28px;margin-bottom:4px">📁</span>Use my photo</button>'+SC.map(([n],i)=>`<button data-i="${i}"><img alt="" src="${uri(i)}" style="width:100%;height:72px;object-fit:cover;border-radius:8px;display:block;margin-bottom:4px;pointer-events:none">${n}</button>`).join('');dg.showModal()};
t2.appendChild(ib);
{const N2=[['aqua','Aqua','linear-gradient(135deg,#e0fbfc,#c2dfe3)','#12333a','#0096c7','#f77f00','#0096c714'],['dracula','Dracula','#282a36','#f8f8f2','#bd93f9','#50fa7b','#ffffff12'],['nord','Nord','#2e3440','#eceff4','#88c0d0','#ebcb8b','#ffffff12'],['solar','Solarized','#fdf6e3','#586e75','#268bd2','#cb4b16','#268bd214'],['sakura','Sakura','linear-gradient(135deg,#fff0f5,#ffd6e7)','#5a1f3a','#e75480','#7a9e7e','#e7548014'],['mocha','Mocha','linear-gradient(135deg,#2a1d16,#5a3d2b)','#f6ebe0','#d9a066','#a3b18a','#ffffff14'],['deepsea','Deep sea','linear-gradient(160deg,#001219,#005f73)','#e9fbff','#94d2bd','#ee9b00','#ffffff14'],['sunrise','Sunrise','linear-gradient(135deg,#fff3b0,#ffcf99 60%,#ff9e9e)','#4a2600','#d1495b','#00798c','#d1495b14'],['terminal','Terminal','#0a0f0a','#c8ffc8','#39ff14','#ffe600','#39ff1418'],['blueprint','Blueprint','#0b3a75','#e8f1ff','#7fd0ff','#ffe066','#ffffff16'],['chalk','Chalkboard','#2f3e46','#f1f5f2','#cad2c5','#f4a261','#ffffff14'],['lilac','Lilac','linear-gradient(135deg,#efe6ff,#dbe4ff)','#26215c','#5f3dc4','#e64980','#5f3dc414'],['terracotta','Terracotta','#f8ede3','#3c2a21','#c8553d','#588157','#c8553d14'],['ash','Ash','#0f0f0f','#f2f2f2','#ffffff','#9aa0a6','#ffffff12'],['tropic','Tropic','linear-gradient(135deg,#008273,#5e7f23)','#ffffff','#fff275','#ffc2b8','#ffffff22'],['wine','Wine','linear-gradient(135deg,#2b0a1a,#6d1a36)','#fff1f4','#f4a6b8','#e9c46a','#ffffff14'],['sage','Sage','#eef2ea','#26332a','#6a994e','#bc6c25','#6a994e14'],['ultra','Ultraviolet','linear-gradient(135deg,#120078,#9d0191)','#ffffff','#ffd319','#00f5ff','#ffffff18'],['newsprint','Newsprint','#f2efe6','#1a1a1a','#c1121f','#003049','#c1121f12'],['glacier','Glacier','linear-gradient(135deg,#0d1b2a,#1b263b)','#e0e1dd','#778da9','#e0b1cb','#ffffff14']];
 const css=document.createElement('style');css.textContent=N2.map(t=>`[data-th="${t[0]}"]{--bg:${t[2]};--fg:${t[3]};--ac:${t[4]};--ac2:${t[5]};--cd:${t[6]}}`).join('\n');document.head.appendChild(css);
 const o=N2.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('');
 ['#theme','#sth'].forEach(q=>{const x=$(q),c=x.querySelector('option[value=custom]');c?c.insertAdjacentHTML('beforebegin',o):x.insertAdjacentHTML('beforeend',o)});$('#theme').value=deck.theme;
 const ALL=[['white','White'],['ocean','Ocean'],['dusk','Dusk'],['moss','Moss'],['paper','Paper'],['ink','Ink']].concat(XT.map(t=>[t[0],t[1]]),NT.map(t=>[t[0],t[1]]),N2.map(t=>[t[0],t[1]]));
 const td=document.createElement('dialog');td.className='pxd';td.style.width='min(94vw,760px)';
 td.innerHTML=`<h3>Theme gallery</h3><p class="h">${ALL.length} themes. Choose where to apply, then tap one.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select id="tgs" class="btn"><option value="deck">Apply to: whole deck</option><option value="slide">Apply to: this slide only</option></select><select id="tgf" class="btn"><option value="">All</option><option value="l">Light</option><option value="d">Dark</option></select><input id="tgq" class="btn" placeholder="Search" aria-label="Search themes" style="flex:1;min-width:120px"></div><div class="pxg" id="tgg" style="grid-template-columns:repeat(auto-fill,minmax(104px,1fr))"></div><p style="text-align:right;margin:12px 0 0"><button class="btn" id="tgx">Close</button></p>`;
 document.body.appendChild(td);td.addEventListener('click',e=>{if(e.target===td)td.close()});$('#tgx').onclick=()=>td.close();
 const lum=c=>{const m=(c||'').match(/#([0-9a-f]{6})/i);if(!m)return 1;const n=parseInt(m[1],16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
 const build=()=>{const g=$('#tgg');g.innerHTML=ALL.map(([id,n])=>`<button data-t="${id}" data-th="${id}" data-n="${n.toLowerCase()}" style="background:var(--bg);color:var(--fg);border-color:var(--ac)"><b style="font:700 22px Georgia,serif;color:var(--ac)">Aa</b><span style="width:80%;height:5px;border-radius:3px;background:var(--fg);opacity:.55"></span><span style="display:flex;gap:4px"><i style="width:18px;height:8px;border-radius:4px;background:var(--ac)"></i><i style="width:18px;height:8px;border-radius:4px;background:var(--ac2)"></i></span><span>${n}</span></button>`).join('');[...g.children].forEach(b=>{b.dataset.l=lum(getComputedStyle(b).getPropertyValue('--bg'))>.5?'l':'d'})};
 const filt=()=>{const f=$('#tgf').value,q=$('#tgq').value.trim().toLowerCase();[...$('#tgg').children].forEach(b=>{b.style.display=(!f||b.dataset.l===f)&&(!q||b.dataset.n.includes(q))?'':'none'})};
 $('#tgf').onchange=filt;$('#tgq').oninput=filt;
 $('#tgg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const one=$('#tgs').value==='slide';if(one)deck.slides[cur].th=b.dataset.t;else deck.theme=b.dataset.t;render();say('Theme: '+b.lastElementChild.textContent+(one?' (this slide)':''))};
 const tb=document.createElement('button');tb.className='btn';tb.textContent='Theme gallery';tb.onmousedown=e=>e.preventDefault();tb.onclick=()=>{if(!$('#tgg').children.length)build();td.showModal()};t2.appendChild(tb)}
})();
