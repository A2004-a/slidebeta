;
/* JS#149 id=sf-editable-templates (L21078-21262) */
/* ---- Step 1: the last static data visuals in templates (labelled / axis line plots, single progress bars) become editable graphs ---- */
(()=>{try{
if(window.__sfEd01)return;window.__sfEd01=1;
const num=s=>{const m=String(s).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):null};
const aff=s=>{const m=String(s).trim().match(/^([^\d\-.]*)-?[\d.,]+\s*(.*)$/);return m?{p:m[1].trim().slice(0,3),s:(m[2]||'').trim().slice(0,4)}:{p:'',s:''}};
const mkc=(t,L,V,style,o)=>{o=o||{};const d=document.createElement('div');d.innerHTML=sfChart(t,L,V,style,{c:o.c||[]});const c=d.firstElementChild;
 ['x','k','z'].forEach(a=>{if(o[a]&&Object.keys(o[a]).length)c.dataset[a]=JSON.stringify(o[a])});try{sfChartDraw(c)}catch(e){}return c};
const pts=pl=>(pl.getAttribute('points')||'').trim().split(/\s+/).map(p=>p.split(',').map(Number)).filter(p=>p.length===2&&isFinite(p[0])&&isFinite(p[1]));
const convSvg=svg=>{if(svg.closest('.chart,.ico,.fx[data-shape]'))return null;const pl=svg.querySelector('polyline');if(!pl||svg.querySelectorAll('polyline').length!==1)return null;
 const P=pts(pl);if(P.length<3||P.length>12)return null;const vb=(svg.getAttribute('viewBox')||'').split(/\s+/).map(Number);if(vb.length<4)return null;
 const T=[...svg.querySelectorAll('text')].map(t=>({x:parseFloat(t.getAttribute('x')),y:parseFloat(t.getAttribute('y')),s:t.textContent.trim(),rot:t.hasAttribute('transform')}));
 const w=parseFloat(svg.style.width),W=svg.style.width&&/px/.test(svg.style.width)?w:null,asp=vb[3]/vb[2];
 const style=(W?`width:${W}px;height:${Math.round(W*asp)}px;flex:none`:`width:100%;height:${Math.min(300,parseFloat(svg.style.maxHeight)||300)}px`);
 /* labelled plot: a number above and a label under every point */
 const col=P.map(p=>T.filter(t=>!t.rot&&Math.abs(t.x-p[0])<3));
 if(col.every(c=>c.length>=2)){const V=[],L=[];let ok=true;col.forEach(c=>{const n=c.find(t=>/\d/.test(t.s)&&t.s.length<12&&!/^[A-Za-z]{3,}\s/.test(t.s)),lb=c.filter(t=>t!==n).sort((a,b)=>b.y-a.y)[0];if(!n||!lb||num(n.s)==null){ok=false;return}V.push(num(n.s));L.push(lb.s.slice(0,24))});
  if(ok){const a=aff(col[0].find(t=>/\d/.test(t.s)).s),x={};if(a.p)x.p=a.p;if(a.s)x.s=a.s;const z={},tg=T.find(t=>/target|goal/i.test(t.s)&&num(t.s)!=null);if(tg){z.tg=num(tg.s);z.tl=(tg.s.replace(/[\d.,%$€£]+/g,'').trim()||'target').slice(0,16)}
   return mkc(svg.querySelector('polygon')?'area':'line',L,V,style,{x,z})}}
 /* plain axis plot: values are read from the drawn heights (0-100 % of the axis) */
 let top=Math.min(...P.map(p=>p[1]))-10,base=Math.max(...P.map(p=>p[1]))+20;const ax=svg.querySelector('path[d^="M"]');if(ax){const m=(ax.getAttribute('d')||'').match(/^M\s*[\d.]+[ ,]\s*([\d.]+)\s*V\s*([\d.]+)/);if(m){top=+m[1];base=+m[2]}}
 const V=P.map(p=>Math.max(0,Math.round((base-p[1])/(base-top)*1000)/10)),L=P.map((_,i)=>String(i+1)),k={};
 const yt=T.find(t=>t.rot),xt=T.find(t=>!t.rot&&t.y>=base-2);if(yt)k.yt=yt.s.slice(0,30);if(xt)k.xt=xt.s.slice(0,30);
 return mkc(svg.querySelector('polygon')?'area':'line',L,V,style,{k})};
const pgOf=pg=>{const i=pg.firstElementChild;const w=i&&parseFloat(i.style.width);return isFinite(w)?Math.max(0,Math.min(100,w)):null};
const convPg=(pg,root)=>{if(pg.closest('.chart'))return null;const v=pgOf(pg);if(v==null)return null;const pw=parseFloat(pg.style.width);const W=/px/.test(pg.style.width)?Math.min(420,pw):360;
 const txt=(pg.parentElement?pg.parentElement.textContent:'');const two=/spent/i.test(txt)&&/left/i.test(txt);
 const c=mkc('gauge',two?['Spent','Left']:['Done','Remaining'],[v,Math.round((100-v)*10)/10],`width:${W}px;height:${Math.round(W*.58)}px;flex:none;max-width:100%`);c.style.margin='6px 0';return c};
const conv=h=>{if(typeof h!=='string'||!window.sfChart||!/<polyline|class="pg"/.test(h))return h;
 const t=document.createElement('template');t.innerHTML=h;let n=0;
 t.content.querySelectorAll('svg').forEach(s=>{const c=convSvg(s);if(c){s.replaceWith(c);n++}});
 /* one single progress bar on the slide (several are already merged into one graph by the older upgrade) */
 const pgs=[...t.content.querySelectorAll('.pg')];if(pgs.length===1){const c=convPg(pgs[0],t.content);if(c){pgs[0].replaceWith(c);n++}}
 return n?t.innerHTML:h};
const _skE1=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_skE1.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_skE1.size>400)_skE1.clear();_skE1.add(s.h)}})}catch(e){console.warn('static upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
window.sfEd01=conv;
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Last static visuals</h4><table><tr><td>Churn line, cooling curve, single progress bars</td><td>Now real graphs: 📊 Graph data edits points, labels, colours and type. A single progress bar becomes a gauge (done / remaining)</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 1',err)}})();

/* ---- Step 2: older bar, donut and ring templates keep their real labels, units and parts when they turn into graphs ---- */
(()=>{try{
if(window.__sfEd02)return;window.__sfEd02=1;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* "$0.6M" -> {p:'$',n:0.6,s:'M'}; "8 cm" -> {p:'',n:8,s:' cm'} */
const num=t=>{const m=String(t||'').replace(/ /g,' ').trim().match(/^([^\d\-.]*?)(-?\d[\d,]*\.?\d*|-?\.\d+)\s*(.*)$/);if(!m)return null;const n=parseFloat(m[2].replace(/,/g,''));if(!isFinite(n))return null;const u=m[3].trim(),s=u?(/^[%×°]/.test(u)||u.length===1?u:' '+u):'';return{p:m[1].trim().slice(0,3),n,s:s.slice(0,4)}};
const mk=(t,L,V,style,o)=>{o=o||{};const d=document.createElement('div');d.innerHTML=sfChart(t,L,V,style,{c:o.c||[]});const c=d.firstElementChild;
 if(o.x&&Object.keys(o.x).length)c.dataset.x=JSON.stringify(o.x);try{sfChartDraw(c)}catch(e){}return c};
const labelRow=(el,n)=>{const s=el.nextElementSibling;return s&&s.children.length===n&&[...s.children].every(x=>/^(P|SPAN|DIV|B)$/.test(x.tagName)&&x.textContent.trim().length<28&&!x.children.length)?s:null};
const convBars=root=>{let n=0;root.querySelectorAll('.bars').forEach(b=>{if(b.closest('.chart'))return;const kids=[...b.children].filter(x=>x.tagName==='DIV');if(kids.length<2)return;
 const P=kids.map(k=>num(k.textContent));if(P.some(x=>!x))return;const lr=labelRow(b,kids.length);
 const L=lr?[...lr.children].map(x=>x.textContent.trim()||'·'):kids.map((_,i)=>String(i+1)),x={};if(P[0].p)x.p=P[0].p;if(P[0].s)x.s=P[0].s;
 b.replaceWith(mk('bar',L,P.map(q=>q.n),`width:100%;height:${parseInt(b.style.height)||250}px`,{x}));if(lr)lr.remove();n++});return n};
const splitTop=s=>{const o=[];let d=0,c='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){o.push(c);c=''}else c+=ch}if(c.trim())o.push(c);return o};
const DEF='var(--ac) 0 45%,var(--ac2) 45% 75%,var(--cd) 75% 100%';
const parseConic=st=>{const m=(st||'').match(/conic-gradient\((.*)\)/);let prev=0;const segs=[];splitTop(m?m[1]:DEF).forEach((s,i,a)=>{const t=s.trim().split(/\s+(?![^()]*\))/),last=t[t.length-1];let end=/%$/.test(last)?parseFloat(last):null;if(end==null)end=(i===a.length-1?100:prev);const v=end-prev;prev=Math.max(prev,end);if(v>0.001)segs.push({col:t[0],v,rest:/--cd/.test(t[0])})});return segs};
const isRing=el=>el.tagName==='DIV'&&!el.closest('.chart')&&(el.classList.contains('donut')||(/conic-gradient/.test(el.getAttribute('style')||'')&&/border-radius:\s*50%/.test(el.getAttribute('style')||'')));
const item=el=>{const t=el.textContent.replace(/\s+/g,' ').trim();
 if(el.tagName==='DIV'){const sp=el.querySelector('span'),b=el.querySelector('b');if(!sp||!b)return null;const tk=b.textContent.split(/[·|]/).map(num).filter(Boolean);if(!tk.length)return null;const q=/%/.test(b.textContent)&&tk.length>1?tk[1]:tk[0];return{l:sp.textContent.trim().slice(0,24),v:q.n,p:q.p,s:q.s,el}}
 const m=t.match(/^[^\d%]{0,2}(\d+(?:\.\d+)?)\s*(%?)\s*(?:[·:\-–—]\s*)?(.*)$/);if(!m||!m[3])return null;return{l:cap(m[3].trim()).slice(0,24),v:parseFloat(m[1]),p:'',s:'',el,pct:!!m[2]}};
const gather=tb=>{if(!tb)return null;for(const g of [[...tb.querySelectorAll('li')],[...tb.querySelectorAll('p')].filter(p=>/^\s*[^\d%]{0,2}\d+(\.\d+)?\s*%/.test(p.textContent)),[...tb.children].filter(x=>x.tagName==='DIV'&&x.querySelector('span')&&x.querySelector('b'))]){if(g.length<2||g.length>12)continue;const it=g.map(item);if(it.some(x=>!x))continue;return it}return null};
const convRings=root=>{let n=0;[...root.querySelectorAll('div')].filter(isRing).forEach(ring=>{
 const segs=parseConic(ring.getAttribute('style')),sz=Math.min(320,parseInt(ring.style.height)||parseInt(ring.style.width)||(ring.classList.contains('donut')?280:240));
 const tb=ring.nextElementSibling||(ring.parentElement&&ring.parentElement.nextElementSibling),items=gather(tb);let c;
 if(items&&items.length>=2){const x={};if(items[0].p)x.p=items[0].p;if(items[0].s&&!items[0].pct)x.s=items[0].s;
  c=mk('donut',items.map(i=>i.l),items.map(i=>i.v),`width:${Math.round(sz*1.72)}px;height:${sz}px;flex:none`,{x});
  items.forEach(i=>{const p=i.el.parentElement;i.el.remove();if(p&&/^(UL|OL)$/.test(p.tagName)&&!p.children.length)p.remove()})}
 else if(segs.length===2&&segs[1].rest){const v=Math.round(segs[0].v*10)/10;c=mk('gauge',['Reached','Remaining'],[v,Math.round((100-v)*10)/10],`width:${Math.round(sz*1.9)}px;height:${Math.round(sz*1.18)}px;flex:none`);
  const big=tb&&tb.querySelector&&tb.querySelector('.big');if(big&&/^\s*\d+(\.\d+)?\s*%\s*$/.test(big.textContent))big.remove()}
 else return;
 ring.replaceWith(c);n++});return n};
const conv=h=>{if(typeof h!=='string'||!window.sfChart||!/class="(?:bars|donut)"|conic-gradient/.test(h))return h;
 const t=document.createElement('template');t.innerHTML=h;const n=convBars(t.content)+convRings(t.content);return n?t.innerHTML:h};
const _skE2=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_skE2.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_skE2.size>400)_skE2.clear();_skE2.add(s.h)}})}catch(e){console.warn('label upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
window.sfEd02=conv;
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Bar, donut and ring templates</h4><table><tr><td>Results, Traction, Revenue, Donut, Where the money goes…</td><td>Graph labels, units ($, M, cm) and every part now come from the slide itself instead of placeholders like “Item 1”</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 2',err)}})();

/* ---- Step 3: PowerPoint download keeps graphs as real PowerPoint charts (data + colours editable in PowerPoint). This step: column bars + framework ---- */
(()=>{try{
if(window.sfPx)return;
const Px=window.sfPx={types:{},log:[]};
const enc=new TextEncoder(),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const xe=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const NSC='xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
/* ---------- zip reading (the exporter writes stored entries) ---------- */
Px.unzip=u=>{const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)return null;
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[],dec=new TextDecoder();
 for(let i=0;i<n;i++){if(dv.getUint32(p,true)!==0x02014b50)return null;const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  const name=dec.decode(u.subarray(p+46,p+46+nl));if(meth!==0)return null;const ls=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);out.push([name,u.slice(ls,ls+cs)]);p+=46+nl+el+cl}
 return out};
/* ---------- tiny workbook for "Edit data" in PowerPoint ---------- */
Px.xlsx=async rows=>{const ss=[],si=s=>{let i=ss.indexOf(s);if(i<0){ss.push(s);i=ss.length-1}return i};
 const col=n=>String.fromCharCode(65+n);
 const sh=rows.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>v===''||v==null?'':typeof v==='number'?`<c r="${col(j)}${i+1}"><v>${v}</v></c>`:`<c r="${col(j)}${i+1}" t="s"><v>${si(String(v))}</v></c>`).join('')}</row>`).join('');
 const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const f=[['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
 ['_rels/.rels',H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
 ['xl/workbook.xml',H+`<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
 ['xl/_rels/workbook.xml.rels',H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/sharedStrings" Target="sharedStrings.xml"/><Relationship Id="rId3" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
 ['xl/worksheets/sheet1.xml',H+`<worksheet xmlns="${M}"><sheetData>${sh}</sheetData></worksheet>`],
 ['xl/sharedStrings.xml',H+`<sst xmlns="${M}" count="${ss.length}" uniqueCount="${ss.length}">${ss.map(s=>`<si><t xml:space="preserve">${xe(s)}</t></si>`).join('')}</sst>`],
 ['xl/styles.xml',H+`<styleSheet xmlns="${M}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]].map(([n,s])=>[n,enc.encode(s)]);
 return new Uint8Array(await zip(f).arrayBuffer())};
/* ---------- colours: resolve var(--ac) etc. for the slide's theme ---------- */
Px.probe=th=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;const pr=document.createElement('i');el.appendChild(pr);host.appendChild(el);document.body.appendChild(host);
 const hex=c=>{try{pr.style.color='';pr.style.color=c;const v=getComputedStyle(pr).color,m=v.match(/[\d.]+/g)||[0,0,0];return m.slice(0,3).map(n=>(Math.round(+n)).toString(16).padStart(2,'0')).join('').toUpperCase()}catch(e){return '2D5BFF'}};
 const fg=hex('var(--fg)'),bg=hex('var(--bg)');return{hex,fg,bg,done:()=>host.remove()}};
/* ---------- graph -> plain spec ---------- */
const PALD=['var(--ac)','var(--ac2)','#f59e0b','#ef4444','#8b5cf6','#10b981','#ec4899','#64748b','#14b8a6','#eab308','#3b82f6','#f97316'];
Px.spec=(c,pb)=>{const t=c.dataset.ct,L=(c.dataset.l||'').split('|'),V=(c.dataset.v||'').split('|').map(Number),C=(c.dataset.c||'').split('|'),x=rj(c.dataset.x)||{},k=rj(c.dataset.k)||{},y=rj(c.dataset.y)||{},z=rj(c.dataset.z)||{};
 const p=(x.p||'').slice(0,4),s=(x.s||'').slice(0,4);
 return{t,L,V,C,x,k,y,z,name:((c.dataset.sn||'').split('|')[0]||'').trim()||undefined,neg:V.some(v=>v<0),tt:c.dataset.tt||'',tn:c.dataset.tn||'',fmt:(p?'"'+p.replace(/"/g,'')+'"':'')+'General'+(s?'"'+s.replace(/"/g,'')+'"':''),pb,
  raw:Object.assign({},c.dataset),col:(i,d)=>pb.hex(C[i]||d)}};
/* ---------- xml helpers shared by every chart type ---------- */
const sf=h=>`<a:solidFill><a:srgbClr val="${h}"/></a:solidFill>`;
const tx=(sp,sz,b,col)=>`<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${sz||1100}" b="${b?1:0}">${sf(col||sp.pb.fg)}<a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
Px.title=(t,sp,sz,rot)=>`<c:title><c:tx><c:rich><a:bodyPr${rot?` rot="${rot}" vert="horz"`:''}/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${sz}" b="${sz>1200?1:0}">${sf(sp.pb.fg)}</a:defRPr></a:pPr><a:r><a:rPr lang="en-US" sz="${sz}" b="${sz>1200?1:0}">${sf(sp.pb.fg)}</a:rPr><a:t>${xe(t)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>`;
Px.strRef=(f,arr)=>`<c:strRef><c:f>${f}</c:f><c:strCache><c:ptCount val="${arr.length}"/>${arr.map((v,i)=>`<c:pt idx="${i}"><c:v>${xe(v)}</c:v></c:pt>`).join('')}</c:strCache></c:strRef>`;
Px.numRef=(f,arr,fc)=>`<c:numRef><c:f>${f}</c:f><c:numCache><c:formatCode>${xe(fc||'General')}</c:formatCode><c:ptCount val="${arr.length}"/>${arr.map((v,i)=>`<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('')}</c:numCache></c:numRef>`;
Px.space=(inner,sp)=>H+`<c:chartSpace ${NSC}><c:date1904 val="0"/><c:roundedCorners val="0"/><c:chart>${sp.tt?Px.title(sp.tt,sp,1400):''}<c:autoTitleDeleted val="${sp.tt?0:1}"/>${inner}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${tx(sp,1100)}<c:externalData r:id="rId1"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`;
/* a worksheet: header row + one row per point */
Px.rows=sp=>[['',sp.name||'Value'],...sp.L.map((l,i)=>[l,sp.V[i]])];
const CN=n=>String.fromCharCode(65+n);
Px.catAx=(sp,id,cross,pos,opts)=>{opts=opts||{};return`<c:catAx><c:axId val="${id}"/><c:scaling><c:orientation val="${opts.rev?'maxMin':'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${pos}"/>${sp.k.xt?Px.title(sp.k.xt,sp,1100,pos==='l'?'-5400000':null):''}<c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="${sp.neg?"low":"nextTo"}"/><c:spPr><a:ln w="12700">${sf(sp.pb.fg)}</a:ln></c:spPr>${tx(sp,1100)}<c:crossAx val="${cross}"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>`};
Px.valAx=(sp,id,cross,pos,opts)=>{opts=opts||{};const g=sp.x.g?`<c:majorGridlines><c:spPr><a:ln w="6350">${sf(sp.pb.fg)}</a:ln></c:spPr></c:majorGridlines>`:'';
 const mx=+sp.k.ym>0?`<c:max val="${+sp.k.ym}"/>`:'';return`<c:valAx><c:axId val="${id}"/><c:scaling><c:orientation val="minMax"/>${mx}${sp.neg?'':'<c:min val="0"/>'}</c:scaling><c:delete val="${opts.show?0:1}"/><c:axPos val="${pos}"/>${g}${sp.k.yt?Px.title(sp.k.yt,sp,1100,pos==='l'?'-5400000':null):''}<c:numFmt formatCode="${xe(sp.fmt)}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${tx(sp,1100)}<c:crossAx val="${cross}"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx>`};
Px.dLbls=(sp,pos,extra)=>sp.x.v===0?`<c:dLbls><c:delete val="1"/></c:dLbls>`:`<c:dLbls><c:numFmt formatCode="${xe(sp.fmt)}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${tx(sp,1100,1)}${pos?`<c:dLblPos val="${pos}"/>`:''}<c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/>${extra||''}</c:dLbls>`;
/* ---------- type: column bars ---------- */
Px.zOk=c=>{const z=rj(c.dataset.z)||{};return !(z.av||z.tg>0)};
Px.types.bar={dir:'col',ok:c=>c.dataset.s2==null&&Px.zOk(c),build:sp=>{const n=sp.V.length,gap=Math.round((1/Math.min(1,Math.max(.1,(sp.y.bw!=null?+sp.y.bw:70)/100))-1)*100);
 const dpt=sp.V.map((_,i)=>`<c:dPt><c:idx val="${i}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr>${sf(sp.col(i,PALD[0]))}</c:spPr></c:dPt>`).join('');
 const ser=`<c:ser><c:idx val="0"/><c:order val="0"/><c:tx>${Px.strRef('Sheet1!$B$1',[sp.name||'Value'])}</c:tx><c:spPr>${sf(sp.col(0,PALD[0]))}</c:spPr><c:invertIfNegative val="0"/>${dpt}${Px.dLbls(sp,'outEnd')}<c:cat>${Px.strRef('Sheet1!$A$2:$A$'+(n+1),sp.L)}</c:cat><c:val>${Px.numRef('Sheet1!$B$2:$B$'+(n+1),sp.V,sp.fmt)}</c:val></c:ser>`;
 return`<c:plotArea><c:layout/><c:barChart><c:barDir val="${Px.types.bar.dir}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${ser}<c:gapWidth val="${gap}"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart>${Px.catAx(sp,5001,5002,'b')}${Px.valAx(sp,5002,5001,'l')}<c:spPr><a:noFill/></c:spPr></c:plotArea>`}};
/* PowerPoint has no gauge, funnel, waterfall... of ours: the settings travel in an extension, for opening the file here again.
   They count only while the numbers, labels and kind of graph are still the same (see import-pptx.js) */
Px.sig=doc=>{const T=n=>[...doc.getElementsByTagNameNS('*',n)];return T('plotArea').flatMap(p=>[...p.children].map(e=>e.localName).filter(n=>/Chart$/.test(n))).concat(T('ser').flatMap(s=>['cat','val','xVal','yVal','bubbleSize'].flatMap(k=>[...s.children].filter(e=>e.localName===k).flatMap(e=>[...e.getElementsByTagNameNS('*','v')].map(v=>v.textContent))))).join('|')};
Px.keepData=c=>{const d={};Object.keys(c.dataset).forEach(k=>{if(!/^(sfid|an|a[dyse]|as|amp|amps|nm|px)$/.test(k))d[k]=c.dataset[k]});return d};
Px.keep=(xml,c)=>{try{const d=Px.keepData(c);const sig=Px.sig(new DOMParser().parseFromString(xml,'text/xml'));
 return xml.replace(/<\/c:chartSpace>\s*$/,`<c:extLst><c:ext uri="{7A1C9B52-3E0D-4F6B-9C55-51D0BE7A0001}"><sb:src xmlns:sb="urn:slidebeta:chart" sig="${xe(sig)}" d="${xe(JSON.stringify(d))}"/></c:ext></c:extLst></c:chartSpace>`)}catch(e){return xml}};
/* ---------- type: stock (high, low, close) ---------- */
Px.types.stock={ok:c=>!!(c.dataset.s2&&c.dataset.s3),
 rows:sp=>{const h=sp.raw.s2.split('|').map(Number),l=sp.raw.s3.split('|').map(Number);return[['','High','Low','Close'],...sp.L.map((x,i)=>[x,h[i],l[i],sp.V[i]])]},
 build:sp=>{const n=sp.V.length,no='<c:spPr><a:ln w="19050"><a:noFill/></a:ln></c:spPr>',sr=(i,nm,v,mk)=>{const k='BCD'[i];return`<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx>${Px.strRef('Sheet1!$'+k+'$1',[nm])}</c:tx>${no}<c:marker>${mk}</c:marker><c:cat>${Px.strRef('Sheet1!$A$2:$A$'+(n+1),sp.L)}</c:cat><c:val>${Px.numRef('Sheet1!$'+k+'$2:$'+k+'$'+(n+1),v.slice(0,n),sp.fmt)}</c:val><c:smooth val="0"/></c:ser>`},hid='<c:symbol val="none"/>';
  return`<c:plotArea><c:layout/><c:stockChart>${sr(0,'High',sp.raw.s2.split('|').map(Number),hid)}${sr(1,'Low',sp.raw.s3.split('|').map(Number),hid)}${sr(2,'Close',sp.V,`<c:symbol val="dash"/><c:size val="12"/><c:spPr>${sf(sp.col(0,PALD[0]))}</c:spPr>`)}<c:hiLowLines><c:spPr><a:ln w="25400">${sf(sp.pb.fg)}</a:ln></c:spPr></c:hiLowLines><c:axId val="5001"/><c:axId val="5002"/></c:stockChart>${Px.catAx(sp,5001,5002,'b')}${Px.valAx(Object.assign({},sp,{neg:true}),5002,5001,'l',{show:1})}<c:spPr><a:noFill/></c:spPr></c:plotArea>`}};
/* ---------- export plumbing ---------- */
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string'||!/\bchart\b/.test(h))return _shot.apply(this,arguments);
 const t=document.createElement('template');t.innerHTML=h;const pb=Px.probe(th),specs=[];
 try{t.content.querySelectorAll('.chart').forEach(c=>{const ty=Px.types[c.dataset.ct];if(!ty||!c.dataset.l||!c.dataset.v||(ty.ok&&!ty.ok(c)))return;let sp;try{sp=Px.spec(c,pb);sp.name=(sp.name||c.dataset.tt||'Value').slice(0,60);sp.rows=(ty.rows||Px.rows)(sp);sp.xml=Px.keep(Px.space(ty.build(sp),sp),c)}catch(e){console.warn('sfPx',c.dataset.ct,e);return}
  sp.id=specs.length;specs.push(sp);c.innerHTML='<span>__SFCH'+sp.id+'__</span>'})}finally{pb.done()}
 const r=await _shot.call(this,t.innerHTML,th,fi,keep,jpg);
 r.items=r.items.filter(o=>{const m=/__SFCH(\d+)__/.exec(o.P.map(p=>p.map(q=>q.t).join('')).join(' '));if(m&&specs[+m[1]]){specs[+m[1]].rect={x:o.x,y:o.y,w:o.w,h:o.h};return false}return true});
 const out=specs.filter(s=>s.rect).map(s=>({rect:s.rect,rows:s.rows,xml:s.xml}));(Px.list=Px.list||[])[Px.cur]=out;return r};
const E=12700,RT='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PR='application/vnd.openxmlformats-officedocument.';
Px.post=async blob=>{const files=Px.unzip(new Uint8Array(await blob.arrayBuffer()));if(!files)return blob;const M=new Map(files);const dec=new TextDecoder(),get=n=>dec.decode(M.get(n)),put=(n,s)=>M.set(n,typeof s==='string'?enc.encode(s):s);
 let ct=get('[Content_Types].xml'),nc=0,any=false;const adds=[];
 for(let n=1;;n++){const sx='ppt/slides/slide'+n+'.xml';if(!M.has(sx))break;const L=(Px.list||[])[n-1];if(!L||!L.length)continue;
  let sl=get(sx),rel=get('ppt/slides/_rels/slide'+n+'.xml.rels'),frames='',rr='';
  for(let j=0;j<L.length;j++){const c=L[j];nc++;any=true;const cn='ppt/charts/chart'+nc+'.xml',xn='ppt/embeddings/Microsoft_Excel_Sheet'+nc+'.xlsx',rid='rIdChart'+(j+1);
   put(cn,c.xml);put('ppt/charts/_rels/chart'+nc+'.xml.rels',H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}/package" Target="../embeddings/Microsoft_Excel_Sheet${nc}.xlsx"/></Relationships>`);
   put(xn,await Px.xlsx(c.rows));adds.push(`<Override PartName="/${cn}" ContentType="${PR}drawingml.chart+xml"/>`);
   rr+=`<Relationship Id="${rid}" Type="${RT}/chart" Target="../charts/chart${nc}.xml"/>`;
   frames+=`<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${300+j}" name="Chart ${j+1}"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${Math.round(c.rect.x*E)}" y="${Math.round(c.rect.y*E)}"/><a:ext cx="${Math.round(c.rect.w*E)}" cy="${Math.round(c.rect.h*E)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="${RT}" r:id="${rid}"/></a:graphicData></a:graphic></p:graphicFrame>`}
  put(sx,sl.replace('</p:spTree>',frames+'</p:spTree>'));put('ppt/slides/_rels/slide'+n+'.xml.rels',rel.replace('</Relationships>',rr+'</Relationships>'))}
 if(!any)return blob;
 if(!/Extension="xlsx"/.test(ct))adds.push(`<Default Extension="xlsx" ContentType="${PR}spreadsheetml.sheet"/>`);
 const defs=adds.filter(a=>a.startsWith('<Default')),ovs=adds.filter(a=>!a.startsWith('<Default'));
 ct=ct.replace(/(<Types[^>]*>)/,'$1'+defs.join('')).replace('</Types>',ovs.join('')+'</Types>');put('[Content_Types].xml',ct);
 return zip([...M.entries()])};
/* capture the file the exporter builds, then add the charts before it downloads */
const _cu=URL.createObjectURL.bind(URL),_ck=HTMLAnchorElement.prototype.click;let cap=null;
URL.createObjectURL=function(b){if(Px.on&&b&&/presentationml/.test(b.type||''))cap=b;return _cu(b)};
HTMLAnchorElement.prototype.click=function(){const a=this;if(Px.on&&cap&&/\.pptx$/i.test(a.download||'')){const b=cap;cap=null;Px.on=false;
  (async()=>{let out=b;try{out=await Px.post(b)}catch(e){console.warn('sfPx post',e)}Px.lastBlob=out;try{window.dispatchEvent(new CustomEvent('sf:pptx-ready',{detail:out}))}catch(_){}if(Px.quiet)return;const u=_cu(out);a.href=u;_ck.call(a);setTimeout(()=>URL.revokeObjectURL(u),4000)})();return}
 return _ck.apply(this,arguments)};
const _ex=window.exportPptx;
window.exportPptx=async function(only){Px.on=true;clearTimeout(Px._offT);Px.list=[];let k=0;const sh=window.shot;
 /* number the slides in the order the exporter shoots them */
 Px.cur=0;const wrap=async function(){Px.cur=k++;return sh.apply(this,arguments)};window.shot=wrap;
 try{return await _ex.apply(this,arguments)}finally{window.shot=sh;clearTimeout(Px._offT);Px._offT=setTimeout(()=>{Px.on=false},20000)}};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>PowerPoint download</h4><table><tr><td>PowerPoint (.pptx)</td><td>Column-bar graphs download as real PowerPoint charts: in PowerPoint, click the chart → Chart Design → Edit Data to change numbers, labels and colours</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 3',err)}})();
;
/* JS#150 id=sf-editable-templates-4 (L21263-21288) */
/* ---- Step 4: pie, donut, line, area and horizontal-bar graphs also download as real PowerPoint charts (data + colours editable in PowerPoint) ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||Px.types.pie)return;
const sf=h=>`<a:solidFill><a:srgbClr val="${h}"/></a:solidFill>`,single=c=>c.dataset.s2==null&&Px.zOk(c);
const n$=sp=>sp.V.length,cat=sp=>`<c:cat>${Px.strRef('Sheet1!$A$2:$A$'+(n$(sp)+1),sp.L)}</c:cat>`,val=sp=>`<c:val>${Px.numRef('Sheet1!$B$2:$B$'+(n$(sp)+1),sp.V,sp.fmt)}</c:val>`,tt=sp=>`<c:tx>${Px.strRef('Sheet1!$B$1',[sp.name||'Value'])}</c:tx>`;
const PD=['var(--ac)','var(--ac2)','#f59e0b','#ef4444','#8b5cf6','#10b981','#ec4899','#64748b','#14b8a6','#eab308','#3b82f6','#f97316'];
const slices=sp=>sp.V.map((_,i)=>`<c:dPt><c:idx val="${i}"/><c:bubble3D val="0"/><c:spPr>${sf(sp.col(i,PD[i%12]))}<a:ln w="19050">${sf(sp.pb.bg)}</a:ln></c:spPr></c:dPt>`).join('');
const pieLbl=sp=>sp.x.v===0?'<c:dLbls><c:delete val="1"/></c:dLbls>':`<c:dLbls><c:numFmt formatCode="0%" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${'<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1200" b="1">'+sf('FFFFFF')+'</a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>'}<c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/><c:showLeaderLines val="0"/></c:dLbls>`;
const legend=sp=>`<c:legend><c:legendPos val="r"/><c:overlay val="0"/>${'<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1200">'+sf(sp.pb.fg)+'</a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>'}</c:legend>`;
const ring=(sp,tag,extra)=>`<c:plotArea><c:layout/><c:${tag}><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/>${tt(sp)}${slices(sp)}${pieLbl(sp)}${cat(sp)}${val(sp)}</c:ser><c:firstSliceAng val="0"/>${extra||''}</c:${tag}></c:plotArea>${legend(sp)}`;
Px.types.pie={ok:Px.zOk,build:sp=>ring(sp,'pieChart').replace('<c:firstSliceAng val="0"/>','')};
Px.types.donut={ok:Px.zOk,build:sp=>ring(sp,'doughnutChart','<c:holeSize val="55"/>')};
const mk=(sp,tag,ser,tail)=>`<c:plotArea><c:layout/><c:${tag}>${tag==='lineChart'?'<c:grouping val="standard"/>':'<c:grouping val="standard"/>'}<c:varyColors val="0"/>${ser}${tail}<c:axId val="5001"/><c:axId val="5002"/></c:${tag}>${Px.catAx(sp,5001,5002,'b')}${Px.valAx(sp,5002,5001,'l')}<c:spPr><a:noFill/></c:spPr></c:plotArea>`;
Px.types.line={ok:single,build:sp=>{const col=sp.col(0,PD[0]);
 const ser=`<c:ser><c:idx val="0"/><c:order val="0"/>${tt(sp)}<c:spPr><a:ln w="44450" cap="rnd">${sf(col)}<a:round/></a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="9"/><c:spPr>${sf(col)}<a:ln><a:noFill/></a:ln></c:spPr></c:marker>${Px.dLbls(sp,'t')}${cat(sp)}${val(sp)}<c:smooth val="0"/></c:ser>`;
 return mk(sp,'lineChart',ser,'<c:marker val="1"/>')}};
Px.types.area={ok:single,build:sp=>{const col=sp.col(0,PD[0]);
 const ser=`<c:ser><c:idx val="0"/><c:order val="0"/>${tt(sp)}<c:spPr><a:solidFill><a:srgbClr val="${col}"><a:alpha val="45000"/></a:srgbClr></a:solidFill><a:ln w="31750">${sf(col)}</a:ln></c:spPr>${Px.dLbls(sp)}${cat(sp)}${val(sp)}</c:ser>`;
 return mk(sp,'areaChart',ser,'')}};
Px.types.hbar={ok:single,build:sp=>{let x=Px.types.bar.build(sp);
 x=x.replace('<c:barDir val="col"/>','<c:barDir val="bar"/>').replace('<c:axPos val="b"/>','<c:axPos val="@L"/>').replace('<c:axPos val="l"/>','<c:axPos val="b"/>').replace('<c:axPos val="@L"/>','<c:axPos val="l"/>').replace('<c:orientation val="minMax"/>','<c:orientation val="maxMin"/>');
 return x}};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Pie, donut, line, area, horizontal bars</td><td>These graphs also download as real PowerPoint charts: Chart Design → Edit Data changes numbers, labels and colours</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 4',err)}})();
;
/* JS#151 id=sf-editable-templates-5 (L21289-21321) */
/* ---- Step 5: graphs with 2 or 3 series (side by side or stacked) download as real PowerPoint charts with one editable column per series (name, numbers, colour) ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.types.line||Px.multi)return;Px.multi=1;
const sf=h=>`<a:solidFill><a:srgbClr val="${h}"/></a:solidFill>`,PD=['var(--ac)','var(--ac2)','#f59e0b'],CL=k=>String.fromCharCode(66+k);
const _sp=Px.spec;
Px.spec=(c,pb)=>{const sp=_sp(c,pb),num=s=>(s||'').split('|').map(Number).map(v=>isFinite(v)?v:0),S=[sp.V];
 sfSK.forEach(k=>{if(c.dataset[k]!=null)S.push(num(c.dataset[k]))});
 const sn=(c.dataset.sn||'').split('|'),sc=(c.dataset.sc||'').split('|'),y=sp.y||{};
 sp.S=S;sp.SN=S.map((_,k)=>(sn[k]||'').trim()||'Series '+(k+1));sp.SC=S.map((_,k)=>pb.hex(sc[k]||PD[k]||sfPal[k%sfPal.length]));sp.pct=y.mode==='pct'&&S.length>1&&/^(bar|hbar|area)$/.test(sp.t);sp.stack=sp.pct||y.mode==='stack'&&/^(bar|hbar|area)$/.test(sp.t);sp.neg=S.some(s=>s.some(v=>v<0));return sp};
const rows=sp=>[[''].concat(sp.SN),...sp.L.map((l,i)=>[l].concat(sp.S.map(s=>s[i]||0)))];
const ref=(sp,k)=>{const n=sp.L.length;return `<c:tx>${Px.strRef('Sheet1!$'+CL(k)+'$1',[sp.SN[k]])}</c:tx>`},
 cat=sp=>`<c:cat>${Px.strRef('Sheet1!$A$2:$A$'+(sp.L.length+1),sp.L)}</c:cat>`,
 val=(sp,k)=>`<c:val>${Px.numRef('Sheet1!$'+CL(k)+'$2:$'+CL(k)+'$'+(sp.L.length+1),sp.S[k],sp.fmt)}</c:val>`,
 leg=sp=>`<c:legend><c:legendPos val="b"/><c:overlay val="0"/><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1200">${sf(sp.pb.fg)}</a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr></c:legend>`,
 axes=sp=>Px.catAx(sp,5001,5002,'b')+Px.valAx(sp,5002,5001,'l')+'<c:spPr><a:noFill/></c:spPr>';
const multi=(sp,t)=>{const K=sp.S.length,ids='<c:axId val="5001"/><c:axId val="5002"/>',lbl=sp.stack?(sp.x.v===0?Px.dLbls(sp):Px.dLbls(sp,'ctr')):Px.dLbls(sp,t==='line'?'t':(t==='area'?null:'outEnd'));
 const ser=f=>sp.S.map((_,k)=>`<c:ser><c:idx val="${k}"/><c:order val="${k}"/>${ref(sp,k)}${f(sp.SC[k])}${lbl}${cat(sp)}${val(sp,k)}${t==='line'?'<c:smooth val="0"/>':''}</c:ser>`).join('');
 let g;
 if(t==='line')g=`<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${ser(c=>`<c:spPr><a:ln w="38100" cap="rnd">${sf(c)}<a:round/></a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="8"/><c:spPr>${sf(c)}<a:ln><a:noFill/></a:ln></c:spPr></c:marker>`)}<c:marker val="1"/>${ids}</c:lineChart>`;
 else if(t==='area')g=`<c:areaChart><c:grouping val="${sp.pct?'percentStacked':sp.stack?'stacked':'standard'}"/><c:varyColors val="0"/>${ser(c=>`<c:spPr><a:solidFill><a:srgbClr val="${c}"><a:alpha val="${sp.stack?70000:40000}"/></a:srgbClr></a:solidFill><a:ln w="25400">${sf(c)}</a:ln></c:spPr>`)}${ids}</c:areaChart>`;
 else{const gap=Math.round((1/Math.min(1,Math.max(.1,(sp.y.bw!=null?+sp.y.bw:70)/100))-1)*100);
  g=`<c:barChart><c:barDir val="${t==='hbar'?'bar':'col'}"/><c:grouping val="${sp.pct?'percentStacked':sp.stack?'stacked':'clustered'}"/><c:varyColors val="0"/>${ser(c=>`<c:spPr>${sf(c)}</c:spPr><c:invertIfNegative val="0"/>`)}<c:gapWidth val="${gap}"/>${sp.stack?'<c:overlap val="100"/>':'<c:overlap val="-5"/>'}${ids}</c:barChart>`}
 let a=axes(sp);
 if(t==='hbar')a=a.replace('<c:axPos val="b"/>','<c:axPos val="@L"/>').replace('<c:axPos val="l"/>','<c:axPos val="b"/>').replace('<c:axPos val="@L"/>','<c:axPos val="l"/>').replace('<c:orientation val="minMax"/>','<c:orientation val="maxMin"/>');
 return `<c:plotArea><c:layout/>${g}${a}</c:plotArea>${leg(sp)}`};
['bar','hbar','line','area'].forEach(t=>{const ty=Px.types[t],ob=ty.build,orow=ty.rows;
 ty.ok=c=>Px.zOk(c);
 ty.build=sp=>sp.S&&sp.S.length>1?multi(sp,t):ob(sp);
 ty.rows=sp=>sp.S&&sp.S.length>1?rows(sp):(orow||Px.rows)(sp)});
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Graphs with 2–3 series</td><td>Side-by-side and stacked columns, bars, lines and areas download as real PowerPoint charts: Edit Data shows one column per series</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 5',err)}})();
;
/* JS#152 id=sf-editable-templates-6 (L21322-21353) */
/* ---- Step 6: average / target lines, highlight one portion, thousands separators + decimals, pie start angle / pull-apart / legend position all carry into the PowerPoint charts ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.multi||Px.s6)return;Px.s6=1;
const sf=h=>`<a:solidFill><a:srgbClr val="${h}"/></a:solidFill>`,xe=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const mix=(a,b,t)=>{const f=h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16));const x=f(a),y=f(b);return x.map((v,i)=>Math.round(v*(1-t)+y[i]*t).toString(16).padStart(2,'0')).join('').toUpperCase()};
const _sp=Px.spec;
Px.spec=(c,pb)=>{const sp=_sp(c,pb),z=sp.z||{};
 if(z.hi!=null){const oc=sp.col;sp.col=(i,d)=>{const h=oc(i,d);return i===+z.hi?h:mix(h,pb.bg,.68)}}
 if(z.th||z.dec!=null){const p=(sp.x.p||'').slice(0,4).replace(/"/g,''),s=(sp.x.s||'').slice(0,4).replace(/"/g,''),d=+z.dec>0?'.'+'0'.repeat(Math.min(4,+z.dec)):'';
  sp.fmt=(p?'"'+p+'"':'')+(z.th?'#,##0':'0')+d+(s?'"'+s+'"':'')}
 const V=sp.V,avg=V.length?V.reduce((a,b)=>a+b,0)/V.length:0;
 sp.ref=[];if(z.av)sp.ref.push({n:'Average',v:Math.round(avg*100)/100,c:'F59E0B',d:'dash'});if(z.tg>0)sp.ref.push({n:(z.tl||'Target').slice(0,24),v:+z.tg,c:'EF4444',d:'sysDot'});
 return sp};
const refOk=c=>{const z=(()=>{try{return JSON.parse(c.dataset.z||'{}')}catch(e){return{}}})();if(!(z.av||z.tg>0))return true;return c.dataset.s2==null&&c.dataset.ct!=='hbar'};
const refSer=sp=>sp.ref.map((r,j)=>{const col=String.fromCharCode(67+j),n=sp.L.length;return `<c:ser><c:idx val="${9+j}"/><c:order val="${9+j}"/><c:tx>${Px.strRef('Sheet1!$'+col+'$1',[r.n])}</c:tx><c:spPr><a:ln w="28575" cap="rnd">${sf(r.c)}<a:prstDash val="${r.d}"/></a:ln></c:spPr><c:marker><c:symbol val="none"/></c:marker><c:dLbls><c:delete val="1"/></c:dLbls><c:cat>${Px.strRef('Sheet1!$A$2:$A$'+(n+1),sp.L)}</c:cat><c:val>${Px.numRef('Sheet1!$'+col+'$2:$'+col+'$'+(n+1),sp.L.map(()=>r.v))}</c:val><c:smooth val="0"/></c:ser>`}).join('');
['bar','line','area'].forEach(t=>{const ty=Px.types[t],ob=ty.build,orow=ty.rows,ook=ty.ok;
 ty.ok=c=>ook(c)&&refOk(c);
 ty.build=sp=>{let x=ob(sp);if(!sp.ref||!sp.ref.length)return x;const ids='<c:axId val="5001"/><c:axId val="5002"/>';
  if(t==='line')return x.replace('<c:marker val="1"/>',refSer(sp)+'<c:marker val="1"/>');
  return x.replace(/(<\/c:(?:barChart|areaChart)>)/,`$1<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${refSer(sp)}<c:marker val="1"/>${ids}</c:lineChart>`)};
 ty.rows=sp=>{const r=orow(sp);if(!sp.ref||!sp.ref.length)return r;r[0]=r[0].concat(sp.ref.map(q=>q.n));for(let i=1;i<r.length;i++)r[i]=r[i].concat(sp.ref.map(q=>q.v));return r}});
['pie','donut'].forEach(t=>{const ty=Px.types[t],ob=ty.build,ook=ty.ok;
 ty.ok=c=>{let k={};try{k=JSON.parse(c.dataset.k||'{}')}catch(e){}return ook(c)&&!k.rv};
 ty.build=sp=>{let x=ob(sp).replace(/<c:firstSliceAng val="\d+"\/>/,''),k=sp.k||{},sa=((Math.round(+k.sa||0)%360)+360)%360,pd=Math.max(0,Math.min(40,Math.round(+k.pd||0)));
  if(t==='pie'&&pd)x=x.replace(/<c:bubble3D val="0"\/><c:spPr>/g,`<c:bubble3D val="0"/><c:explosion val="${pd}"/><c:spPr>`);
  x=t==='donut'?x.replace('<c:holeSize','<c:firstSliceAng val="'+sa+'"/><c:holeSize'):x.replace('</c:pieChart>','<c:firstSliceAng val="'+sa+'"/></c:pieChart>');
  if(k.lg===0)x=x.replace(/<c:legend>[\s\S]*?<\/c:legend>/,'');else if(k.lp==='b')x=x.replace('<c:legendPos val="r"/>','<c:legendPos val="b"/>');
  return x}});
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Average / target line, highlight, number format</td><td>These stay in the PowerPoint chart: lines are extra series in Edit Data, the highlighted bar or slice keeps its colour, numbers keep $, %, thousands separators and decimals. Pie start angle, pulled-apart slices and legend position carry over too (reversed-direction pies stay a picture)</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 6',err)}})();
;
/* JS#153 id=sf-editable-templates-7 (L21354-21387) */
/* ---- Step 7: Gauge, Radar and Funnel graphs (and every template built on them) also download as real PowerPoint charts ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.s6||Px.s7)return;Px.s7=1;
const sf=h=>`<a:solidFill><a:srgbClr val="${h}"/></a:solidFill>`,xe=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const PD=['var(--ac)','var(--ac2)','#f59e0b','#ef4444','#8b5cf6','#10b981','#ec4899','#64748b','#14b8a6','#eab308','#3b82f6','#f97316'];
const one=c=>c.dataset.s2==null&&Px.zOk(c),dec=new TextDecoder();
const cat=(sp,L)=>`<c:cat>${Px.strRef('Sheet1!$A$2:$A$'+(L.length+1),L)}</c:cat>`,tt=(sp,col,n)=>`<c:tx>${Px.strRef('Sheet1!$'+col+'$1',[n])}</c:tx>`;
/* workbook cells may carry a formula: {f:'SUM(B2:B4)',v:number} */
const ox=Px.xlsx;
Px.xlsx=async rows=>{const F=[],plain=rows.map((r,i)=>r.map((v,j)=>{if(v&&typeof v==='object'){F.push([i,j,v.f]);return v.v}return v}));const b=await ox(plain);if(!F.length)return b;
 const M=new Map(Px.unzip(b)),n='xl/worksheets/sheet1.xml';let x=dec.decode(M.get(n));
 F.forEach(([i,j,f])=>{const ref=String.fromCharCode(65+j)+(i+1);x=x.replace('<c r="'+ref+'"><v>','<c r="'+ref+'"><f>'+xe(f)+'</f><v>')});M.set(n,new TextEncoder().encode(x));return new Uint8Array(await zip([...M.entries()]).arrayBuffer())};
/* ---- gauge: half doughnut = parts + one hidden half ---- */
Px.types.gauge={ok:Px.zOk,rows:sp=>{const n=sp.V.length,tot=sp.V.reduce((a,b)=>a+b,0);return[['',sp.name||'Value'],...sp.L.map((l,i)=>[l,sp.V[i]]),['Hidden half (keep = total)',{f:'SUM(B2:B'+(n+1)+')',v:tot}]]},
 build:sp=>{const n=sp.V.length,tot=sp.V.reduce((a,b)=>a+b,0)||1,L=sp.L.concat(['Hidden half']),V=sp.V.concat([tot]),hole=Math.min(90,Math.max(20,+(sp.y&&sp.y.hole)||62));
 const dpt=sp.V.map((_,i)=>`<c:dPt><c:idx val="${i}"/><c:bubble3D val="0"/><c:spPr>${sf(sp.col(i,PD[i%12]))}<a:ln w="19050">${sf(sp.pb.bg)}</a:ln></c:spPr></c:dPt>`).join('')+`<c:dPt><c:idx val="${n}"/><c:bubble3D val="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:dPt>`;
 const lb=Px.dLbls(sp,null).replace('<c:dLbls>',`<c:dLbls><c:dLbl><c:idx val="${n}"/><c:delete val="1"/></c:dLbl>`);
 const lg=`<c:legend><c:legendPos val="b"/><c:legendEntry><c:idx val="${n}"/><c:delete val="1"/></c:legendEntry><c:overlay val="0"/><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1200">${sf(sp.pb.fg)}</a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr></c:legend>`;
 return`<c:plotArea><c:layout/><c:doughnutChart><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/>${tt(sp,'B',sp.name||'Value')}${dpt}${lb}${cat(sp,L)}<c:val>${Px.numRef('Sheet1!$B$2:$B$'+(n+2),V,sp.fmt)}</c:val></c:ser><c:firstSliceAng val="270"/><c:holeSize val="${hole}"/></c:doughnutChart></c:plotArea>${lg}`}};
/* ---- radar ---- */
Px.types.radar={ok:Px.zOk,build:sp=>{const col=sp.col(0,PD[0]),g=Object.assign({},sp,{x:Object.assign({},sp.x,{g:1})}),n=sp.V.length;
 const ser=`<c:ser><c:idx val="0"/><c:order val="0"/>${tt(sp,'B',sp.name||'Value')}<c:spPr><a:ln w="38100">${sf(col)}</a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="8"/><c:spPr>${sf(col)}<a:ln><a:noFill/></a:ln></c:spPr></c:marker>${Px.dLbls(sp,null)}${cat(sp,sp.L)}<c:val>${Px.numRef('Sheet1!$B$2:$B$'+(n+1),sp.V,sp.fmt)}</c:val></c:ser>`;
 return`<c:plotArea><c:layout/><c:radarChart><c:radarStyle val="marker"/><c:varyColors val="0"/>${ser}<c:axId val="5001"/><c:axId val="5002"/></c:radarChart>${Px.catAx(g,5001,5002,'b')}${Px.valAx(g,5002,5001,'l',{show:1})}<c:spPr><a:noFill/></c:spPr></c:plotArea>`}};
/* ---- funnel: stacked horizontal bars with a transparent spacer that centres each stage (formula keeps it centred when you edit the numbers) ---- */
Px.types.funnel={ok:Px.zOk,rows:sp=>{const n=sp.V.length,mx=Math.max(...sp.V,0);return[['','Spacer (auto)',sp.name||'Value'],...sp.L.map((l,i)=>[l,{f:`(MAX($C$2:$C$${n+1})-C${i+2})/2`,v:(mx-sp.V[i])/2},sp.V[i]])]},
 build:sp=>{const n=sp.V.length,mx=Math.max(...sp.V,0),sp2=sp.V.map(v=>(mx-v)/2);
 const dpt=sp.V.map((_,i)=>`<c:dPt><c:idx val="${i}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr>${sf(sp.col(i,PD[i%12]))}</c:spPr></c:dPt>`).join('');
 const s1=`<c:ser><c:idx val="0"/><c:order val="0"/>${tt(sp,'B','Spacer')}<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:invertIfNegative val="0"/><c:dLbls><c:delete val="1"/></c:dLbls>${cat(sp,sp.L)}<c:val>${Px.numRef('Sheet1!$B$2:$B$'+(n+1),sp2)}</c:val></c:ser>`,
 s2=`<c:ser><c:idx val="1"/><c:order val="1"/>${tt(sp,'C',sp.name||'Value')}<c:spPr>${sf(sp.col(0,PD[0]))}</c:spPr><c:invertIfNegative val="0"/>${dpt}${Px.dLbls(sp,'ctr')}${cat(sp,sp.L)}<c:val>${Px.numRef('Sheet1!$C$2:$C$'+(n+1),sp.V,sp.fmt)}</c:val></c:ser>`;
 return`<c:plotArea><c:layout/><c:barChart><c:barDir val="bar"/><c:grouping val="stacked"/><c:varyColors val="0"/>${s1}${s2}<c:gapWidth val="12"/><c:overlap val="100"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart>${Px.catAx(sp,5001,5002,'l',{rev:true})}${Px.valAx(sp,5002,5001,'b')}<c:spPr><a:noFill/></c:spPr></c:plotArea>`}};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Gauge, Radar, Funnel</td><td>Download as real PowerPoint charts. Gauge: the last row in Edit Data is the hidden half (keeps the total). Funnel: change the Value column, the spacer centres the stages by itself</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 7',err)}})();
;
/* JS#154 id=sf-editable-templates-8 (L21388-21432) */
/* ---- Step 8: tables in templates download as real PowerPoint tables (click a cell and type; colours, borders, widths and heights are kept) ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.s7||Px.s8)return;Px.s8=1;Px.tlist=[];
const xe=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),E=12700,enc=new TextEncoder(),dec=new TextDecoder();
const rgb=c=>{const m=(c||'').match(/[\d.]+/g);if(!m||m.length<3)return null;const a=m.length>3?+m[3]:1;if(a<.05)return null;return m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,'0')).join('').toUpperCase()};
const fill=h=>h?`<a:solidFill><a:srgbClr val="${h}"/></a:solidFill>`:'<a:noFill/>';
const ln=(tag,cs,side)=>{const w=parseFloat(cs['border'+side+'Width'])||0,h=cs['border'+side+'Style']!=='none'&&w>0?rgb(cs['border'+side+'Color']):null;return h?`<a:${tag} w="${Math.max(3175,Math.round(w*E))}">${fill(h)}</a:${tag}>`:`<a:${tag} w="0"><a:noFill/></a:${tag}>`};
const measure=(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=typeof plain==='function'?plain(h):h;host.appendChild(el);document.body.appendChild(host);
 const out=[];try{const R0=el.getBoundingClientRect();el.querySelectorAll('table').forEach((t,ti)=>{
  if(t.closest('.chart')||t.querySelector('table'))return;const rows=[...t.rows];if(!rows.length||rows.length>30)return;
  const cells=rows.flatMap(r=>[...r.cells]);if(!cells.length||cells.length>240||cells.some(c=>c.rowSpan>1))return;
  const tr=t.getBoundingClientRect(),edges=[];cells.forEach(c=>{const r=c.getBoundingClientRect();[r.left-R0.left,r.right-R0.left].forEach(v=>{if(!edges.some(e=>Math.abs(e-v)<1.5))edges.push(v)})});edges.sort((a,b)=>a-b);
  if(edges.length<2||edges.length>16)return;const ix=v=>edges.findIndex(e=>Math.abs(e-v)<1.5);
  const tcs=getComputedStyle(t),trs=rows.map(r=>{const rr=r.getBoundingClientRect(),rc=getComputedStyle(r);return{h:rr.height,bg:rgb(rc.backgroundColor),cells:[...r.cells].map(c=>{const r2=c.getBoundingClientRect(),cs=getComputedStyle(c);let tx=(c.innerText||'').replace(/\r/g,'').trim();if(cs.textTransform==='uppercase')tx=tx.toUpperCase();
   const a=ix(r2.left-R0.left),b=ix(r2.right-R0.left);return{tx,a,b,fs:parseFloat(cs.fontSize)||14,col:rgb(cs.color)||'000000',bd:+cs.fontWeight>=600||cs.fontWeight==='bold',it:cs.fontStyle==='italic',al:{center:'ctr',right:'r',end:'r'}[cs.textAlign]||'l',bg:rgb(cs.backgroundColor)||rgb(rc.backgroundColor)||rgb(tcs.backgroundColor),f:cs.fontFamily.split(',')[0].replace(/["']/g,'').trim(),pl:parseFloat(cs.paddingLeft)||0,pr:parseFloat(cs.paddingRight)||0,pt:parseFloat(cs.paddingTop)||0,pb:parseFloat(cs.paddingBottom)||0,
    vt:cs.writingMode,va:cs.verticalAlign,L:ln('lnL',cs,'Left'),R:ln('lnR',cs,'Right'),T:ln('lnT',cs,'Top'),B:ln('lnB',cs,'Bottom')}})}});
  if(trs.some(r=>r.cells.some(c=>c.a<0||c.b<=c.a)))return;
  out.push({i:ti,x:tr.left-R0.left,y:tr.top-R0.top,w:tr.width,h:tr.height,mt:tcs.margin,edges,trs})})}finally{host.remove()}return out};
const cellXml=(c,span)=>{const p=c.tx.split('\n').map(l=>`<a:p><a:pPr algn="${c.al}"/>${l?`<a:r><a:rPr lang="en-US" sz="${Math.round(c.fs*100)}" b="${+c.bd}" i="${+c.it}">${fill(c.col)}<a:latin typeface="${xe(/system-ui|apple|segoe/i.test(c.f)?'Calibri':c.f)}"/></a:rPr><a:t>${xe(l)}</a:t></a:r>`:''}<a:endParaRPr lang="en-US" sz="${Math.round(c.fs*100)}"/></a:p>`).join('');
 return`<a:tc${span>1?` gridSpan="${span}"`:''}><a:txBody><a:bodyPr/><a:lstStyle/>${p}</a:txBody><a:tcPr marL="${Math.round(c.pl*E)}" marR="${Math.round(c.pr*E)}" marT="${Math.round(c.pt*E)}" marB="${Math.round(c.pb*E)}" anchor="${({top:'t',bottom:'b'})[c.va]||'ctr'}"${c.vt==='vertical-rl'?' vert="vert"':c.vt==='sideways-lr'?' vert="vert270"':''}>${c.L}${c.R}${c.T}${c.B}${fill(c.bg)}</a:tcPr></a:tc>`+(span>1?Array(span-1).fill('<a:tc hMerge="1"><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></a:txBody><a:tcPr/></a:tc>').join(''):'')};
const frame=(t,id)=>{const n=t.edges.length-1;let g='';for(let k=0;k<n;k++)g+=`<a:gridCol w="${Math.round((t.edges[k+1]-t.edges[k]+12)*E)}"/>`;
 const trs=t.trs.map(r=>{let x='',k=0;const cs=r.cells.slice().sort((a,b)=>a.a-b.a);cs.forEach(c=>{while(k<c.a){x+=cellXml({tx:'',fs:12,col:'000000',bd:0,it:0,al:'l',bg:null,f:'Calibri',pl:0,pr:0,pt:0,pb:0,L:'',R:'',T:'',B:''},1);k++}x+=cellXml(c,c.b-c.a);k=c.b});while(k<n){x+=cellXml({tx:'',fs:12,col:'000000',bd:0,it:0,al:'l',bg:null,f:'Calibri',pl:0,pr:0,pt:0,pb:0,L:'',R:'',T:'',B:''},1);k++}return`<a:tr h="${Math.round(r.h*E)}">${x}</a:tr>`}).join('');
 return`<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table ${id-399}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${Math.round(t.x*E)}" y="${Math.round(t.y*E)}"/><a:ext cx="${Math.round((t.w+12*n)*E)}" cy="${Math.round(t.h*E)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr/><a:tblGrid>${g}</a:tblGrid>${trs}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`};
/* swap each table for an empty box of the same size, so the slide picture keeps its layout but not the table */
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string'||h.indexOf('<table')<0)return _shot.apply(this,arguments);
 let ms=[];try{ms=measure(h,th)}catch(e){console.warn('sfPx tables',e)}
 if(!ms.length)return _shot.apply(this,arguments);
 const t=document.createElement('template');t.innerHTML=h;const tabs=[...t.content.querySelectorAll('table')];
 ms.forEach(m=>{const el=tabs[m.i];if(!el)return;const d=document.createElement('div');d.style.cssText=`width:${m.w}px;height:${m.h}px;margin:${m.mt};flex:none`;el.replaceWith(d)});
 (Px.tlist[Px.cur]=Px.tlist[Px.cur]||[]).push(...ms);
 return _shot.call(this,t.innerHTML,th,fi,keep,jpg)};
const _post=Px.post;
Px.post=async blob=>{let b=await _post(blob);if(!Px.tlist.some(a=>a&&a.length))return b;
 const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);let any=false;
 for(let n=1;;n++){const sx='ppt/slides/slide'+n+'.xml';if(!M.has(sx))break;const L=Px.tlist[n-1];if(!L||!L.length)continue;
  let x=dec.decode(M.get(sx));x=x.replace('</p:spTree>',L.map((t,j)=>frame(t,400+j)).join('')+'</p:spTree>');M.set(sx,enc.encode(x));any=true}
 Px.tlist=[];return any?zip([...M.entries()]):b};
const _ex=window.exportPptx;
window.exportPptx=async function(){Px.tlist=[];return _ex.apply(this,arguments)};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Tables</td><td>Tables in templates download as real PowerPoint tables: click a cell and type, add rows or columns, change colours in PowerPoint. Merged-row tables stay a picture</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 8',err)}})();
;
/* JS#155 id=sf-editable-templates-9 (L21433-21477) */
/* ---- Step 9: photos added to image slots (and other pictures) download as real PowerPoint pictures: click to replace, crop, resize or move them in PowerPoint ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.s8||Px.s9)return;Px.s9=1;Px.ilist=[];
const xe=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),E=12700,enc=new TextEncoder(),dec=new TextDecoder(),RT='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const bytes=(img,png)=>{const nw=img.naturalWidth,nh=img.naturalHeight,k=Math.min(1,1600/Math.max(nw,nh)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(nw*k));cv.height=Math.max(1,Math.round(nh*k));const cx=cv.getContext('2d');if(!png){cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height)}cx.drawImage(img,0,0,cv.width,cv.height);
 const u=png?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',.9),b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const measure=async(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=typeof plain==='function'?plain(h):h;host.appendChild(el);document.body.appendChild(host);
 const out=[];try{const R0=el.getBoundingClientRect(),imgs=[...el.querySelectorAll('img')];
  for(let ii=0;ii<imgs.length;ii++){const im=imgs[ii];if(im.closest('.chart')||!/^data:image\//.test(im.getAttribute('src')||''))continue;
   try{if(!im.complete||!im.naturalWidth)await im.decode()}catch(e){continue}if(!im.naturalWidth)continue;
   const slot=im.closest('.imgslot'),box=slot||im,r=box.getBoundingClientRect();if(r.width<8||r.height<8)continue;
   const cs=getComputedStyle(im),bs=getComputedStyle(box),fit=cs.objectFit,nw=im.naturalWidth,nh=im.naturalHeight,W=r.width,Hh=r.height;
   let x=r.left-R0.left,y=r.top-R0.top,w=W,h=Hh,crop='';
   /* where the whole picture lies, and which part of it can be seen: object-fit, an inset crop, or a frame that hides the rest */
   if(fit==='cover'||fit==='contain'||fit==='scale-down'){const s=Math[fit==='cover'?'max':'min'](W/nw,Hh/nh);w=nw*s;h=nh*s;x+=(W-w)/2;y+=(Hh-h)/2}
   const fr=!slot&&im.closest('.fx'),fc=fr&&getComputedStyle(fr),hid=fc&&/hidden|clip/.test(fc.overflow),I={x,y,w,h};let vis=[r.left-R0.left,r.top-R0.top,r.right-R0.left,r.bottom-R0.top];
   const ins=/^inset\(([^)]*?)(?: round .*)?\)$/.exec(cs.clipPath);if(ins){const q=ins[1].split(/\s+/),v=k=>q[k]==null?(k===1?q[0]:k===2?q[0]:q[1]==null?q[0]:q[1]):q[k],n=(k,d)=>/%$/.test(v(k))?parseFloat(v(k))*d/100:parseFloat(v(k))||0;vis=[vis[0]+n(3,W),vis[1]+n(0,Hh),vis[2]-n(1,W),vis[3]-n(2,Hh)]}
   if(hid&&getComputedStyle(fr).rotate==='none'){const z=fr.getBoundingClientRect();vis=[Math.max(vis[0],z.left-R0.left),Math.max(vis[1],z.top-R0.top),Math.min(vis[2],z.right-R0.left),Math.min(vis[3],z.bottom-R0.top)]}
   vis=[Math.max(vis[0],I.x),Math.max(vis[1],I.y),Math.min(vis[2],I.x+I.w),Math.min(vis[3],I.y+I.h)];if(vis[2]-vis[0]<2||vis[3]-vis[1]<2)continue;
   {const f=(a,b)=>Math.max(0,Math.round(a/b*1e5)),c=[f(vis[0]-I.x,I.w),f(vis[1]-I.y,I.h),f(I.x+I.w-vis[2],I.w),f(I.y+I.h-vis[3],I.h)];if(c.some(v=>v>150))crop=`<a:srcRect l="${c[0]}" t="${c[1]}" r="${c[2]}" b="${c[3]}"/>`;x=vis[0];y=vis[1];w=vis[2]-vis[0];h=vis[3]-vis[1]}
   let png=/^data:image\/(png|svg|gif|webp)/.test(im.getAttribute('src'));let b;try{b=bytes(im,png)}catch(e){continue}
   const rad=Math.min(Math.max(parseFloat(bs.borderTopLeftRadius)||0,hid?parseFloat(fc.borderTopLeftRadius)||0:0),Math.min(w,h)/2),ar=Math.round(rad/Math.max(1,Math.min(w,h))*1e5);
   out.push({i:ii,kp:im.dataset.sfkeep||'',slot:!!slot,x,y,w,h,W,Hh,crop,png,b,ar:Math.min(50000,ar),alt:im.getAttribute('alt')||'Picture',sty:slot?slot.getAttribute('style')||'':'',cls:slot?slot.className.replace(/\bimgslot\b/,'').trim():'',mg:bs.margin})}
 }finally{host.remove()}return out};
/* graphs PowerPoint's classic charts do not have (treemap, sunburst, box) go in as a picture of their own, with the numbers kept for opening the file here again */
const drawn=(h,th)=>{const T=document.createElement('template');T.innerHTML=h;const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=typeof plain==='function'?plain(h):h;host.appendChild(el);document.body.appendChild(host);let n=0;
 try{const live=[...el.querySelectorAll('.chart')];[...T.content.querySelectorAll('.chart')].forEach((c,i)=>{const o=live[i],s=o&&o.querySelector('svg'),ty=Px.types[c.dataset.ct];if(!s||!c.dataset.v||(ty&&!(c.dataset.ct==='stock'&&!ty.ok(c))))return;const r=s.getBoundingClientRect(),b=o.getBoundingClientRect();if(r.width<8||r.height<8)return;
  const q=s.cloneNode(true),A=[s,...s.querySelectorAll('*')],B=[q,...q.querySelectorAll('*')];A.forEach((a,j)=>{const cs=getComputedStyle(a);B[j].setAttribute('style',['fill','stroke','stroke-width','opacity','fill-opacity','font-family','font-size','font-weight','text-anchor'].map(k=>k+':'+cs.getPropertyValue(k).replace(/"/g,"'")).join(';'))});
  q.setAttribute('xmlns','http://www.w3.org/2000/svg');q.setAttribute('width',Math.round(r.width*2));q.setAttribute('height',Math.round(r.height*2));
  const im=document.createElement('img'),L=c.dataset.l.split('|'),V=c.dataset.v.split('|');im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(q));im.alt=c.dataset.ct[0].toUpperCase()+c.dataset.ct.slice(1)+' chart'+(c.dataset.tt?', '+c.dataset.tt:'')+': '+L.slice(0,12).map((l,k)=>l+' '+V[k]).join(', ');
  im.dataset.sfkeep=JSON.stringify(Px.keepData(c));im.setAttribute('style',(c.getAttribute('style')||'')+`;width:${b.width}px;height:${b.height}px;object-fit:contain;display:block`);c.replaceWith(im);n++})}finally{host.remove()}
 return n?T.innerHTML:h};
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(Px.on&&typeof h==='string'&&/data-ct="(treemap|sunburst|box|stock)"/.test(h))try{h=drawn(h,th)}catch(e){console.warn('sfPx drawn charts',e)}
 if(!Px.on||typeof h!=='string'||h.indexOf('<img')<0)return _shot.apply(this,arguments);
 let ms=[];try{ms=await measure(h,th)}catch(e){console.warn('sfPx images',e)}
 if(!ms.length)return _shot.call(this,h,th,fi,keep,jpg);
 const t=document.createElement('template');t.innerHTML=h;const imgs=[...t.content.querySelectorAll('img')];
 ms.forEach(m=>{const im=imgs[m.i];if(!im)return;const tgt=m.slot?im.closest('.imgslot'):im,d=document.createElement('div');if(m.slot){d.setAttribute('style',m.sty);d.className=m.cls}
  d.style.width=m.W+'px';d.style.height=m.Hh+'px';d.style.flex='none';d.style.background='none';d.style.border='0';tgt.replaceWith(d)});
 (Px.ilist[Px.cur]=Px.ilist[Px.cur]||[]).push(...ms);
 return _shot.call(this,t.innerHTML,th,fi,keep,jpg)};
const pic=(m,id,rid)=>`<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${m.kp?'Chart':'Picture'} ${id-499}" descr="${xe(m.alt)}"${m.kp?`><a:extLst><a:ext uri="{7A1C9B52-3E0D-4F6B-9C55-51D0BE7A0001}"><sb:src xmlns:sb="urn:slidebeta:chart" d="${xe(m.kp)}"/></a:ext></a:extLst></p:cNvPr>`:'/>'}<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/>${m.crop}<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${Math.round(m.x*E)}" y="${Math.round(m.y*E)}"/><a:ext cx="${Math.round(m.w*E)}" cy="${Math.round(m.h*E)}"/></a:xfrm><a:prstGeom prst="${m.ar>0?'roundRect':'rect'}"><a:avLst>${m.ar>0?`<a:gd name="adj" fmla="val ${m.ar}"/>`:''}</a:avLst></a:prstGeom></p:spPr></p:pic>`;
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);if(!Px.ilist.some(a=>a&&a.length))return b;
 const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);let ct=dec.decode(M.get('[Content_Types].xml')),nm=0,any=false,exts=new Set();
 for(let n=1;;n++){const sx='ppt/slides/slide'+n+'.xml',rx='ppt/slides/_rels/slide'+n+'.xml.rels';if(!M.has(sx))break;const L=Px.ilist[n-1];if(!L||!L.length||!M.has(rx))continue;
  let x=dec.decode(M.get(sx)),rl=dec.decode(M.get(rx)),ps='',rr='';
  L.forEach((m,j)=>{nm++;const ext=m.png?'png':'jpeg',rid='rIdSfImg'+(j+1);exts.add(ext);M.set('ppt/media/sfimg'+nm+'.'+ext,m.b);rr+=`<Relationship Id="${rid}" Type="${RT}/image" Target="../media/sfimg${nm}.${ext}"/>`;ps+=pic(m,500+j,rid)});
  const k=x.indexOf('</p:pic>');if(k<0)continue;x=x.slice(0,k+8)+ps+x.slice(k+8);M.set(sx,enc.encode(x));M.set(rx,enc.encode(rl.replace('</Relationships>',rr+'</Relationships>')));any=true}
 exts.forEach(e=>{if(!new RegExp('Extension="'+e+'"','i').test(ct))ct=ct.replace(/(<Types[^>]*>)/,`$1<Default Extension="${e}" ContentType="image/${e}"/>`)});M.set('[Content_Types].xml',enc.encode(ct));
 Px.ilist=[];return any?zip([...M.entries()]):b};
const _ex=window.exportPptx;
window.exportPptx=async function(){Px.ilist=[];return _ex.apply(this,arguments)};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Photos</td><td>Photos you add to image slots download as real PowerPoint pictures: click one to replace it (Picture Format → Change Picture), crop, resize or move it. Web-linked images stay part of the slide picture</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 9',err)}})();
;
/* JS#156 id=sf-editable-templates-10 (L21478-21483) */
/* ---- Step 10: final check. Help panel lists what is editable in the PowerPoint download and what stays a picture ---- */
(()=>{try{
const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-sf10]'))hp.insertAdjacentHTML('beforeend','<h4 data-sf10>PowerPoint download: what is editable</h4><table><tr><td>Real PowerPoint objects</td><td>Text, graphs (column, horizontal bar, line, area, pie, donut, gauge, radar, funnel, 1–3 series), tables, photos you added</td></tr><tr><td>Still part of the slide picture</td><td>Backgrounds, cards, icons and shapes, empty image slots, web-linked images, reversed-direction pies, tables with merged rows, graphs with an average/target line and 2–3 series, horizontal bars with an average/target line</td></tr><tr><td>Tip</td><td>If a graph looks different in PowerPoint, edit it in SlideBeta and download again</td></tr></table>');
}catch(err){console.warn('SlideBeta editable templates step 10',err)}})();
;
/* JS#157 id=sf-editable-b2-2 (L21484-21611) */
/* ---- Batch 2, steps 1-3: solid and gradient cards, boxes, pills, orbs and bars, with transparency and soft shadows, plus circles, thin dividers and lines (solid, dashed, dotted), download as real PowerPoint shapes ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.s9||Px.b1)return;Px.b1=1;Px.slist=[];
const E=12700,enc=new TextEncoder(),dec=new TextDecoder();
const col=c=>{const m=(c||'').match(/[\d.]+/g);if(!m||m.length<3)return null;const a=m.length>3?+m[3]:1;if(a<.04)return null;return{h:m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,'0')).join('').toUpperCase(),a}};
const top=(v)=>{const o=[];let d=0,c='';for(const ch of v){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){o.push(c.trim());c=''}else c+=ch}if(c.trim())o.push(c.trim());return o};
const KW={'to top':0,'to right':90,'to bottom':180,'to left':270,'to top right':45,'to right top':45,'to bottom right':135,'to right bottom':135,'to bottom left':225,'to left bottom':225,'to top left':315,'to left top':315};
const grad=v=>{if(!v||v==='none')return null;const m=v.match(/^(linear|radial)-gradient\((.*)\)$/s);if(!m)return null;const a=top(m[2]);if(top(v).length>1)return null;let ang=180,i=0,rad=m[1]==='radial';
 if(a[0]&&!/rgba?\(/.test(a[0])){if(!rad){const k=a[0].trim();if(/deg$/.test(k))ang=parseFloat(k);else if(k in KW)ang=KW[k];else return null}i=1}
 const st=[];for(;i<a.length;i++){const c=col(a[i].match(/rgba?\([^)]*\)/)?.[0]||'');const q=a[i].replace(/rgba?\([^)]*\)/,'').trim();const pm=q.match(/^(-?[\d.]+)%$/);if(!c&&!/rgba?\(\d+,\s*\d+,\s*\d+,\s*0(?:\.0+)?\)/.test(a[i]))return null;st.push({c:c||{h:(a[i].match(/\d+/g)||[0,0,0]).slice(0,3).map(n=>(+n|0).toString(16).padStart(2,'0')).join('').toUpperCase(),a:0},p:pm?+pm[1]:(q?null:null)})}
 if(st.length<2||st.length>8)return null;/* Batch 3, step 5: a fade to transparent keeps the colour it fades from */st.forEach((q,k)=>{if(q.c.a===0){let best=null,bd=1e9;st.forEach((z,j)=>{if(z.c.a>0&&Math.abs(j-k)<bd){bd=Math.abs(j-k);best=z}});if(best)q.c={h:best.c.h,a:0}}});if(st[0].p==null)st[0].p=0;if(st[st.length-1].p==null)st[st.length-1].p=100;
 for(let k=1;k<st.length-1;k++)if(st[k].p==null){let j=k;while(st[j].p==null)j++;const p0=st[k-1].p,p1=st[j].p,n=j-k+1;for(let t=k;t<j;t++)st[t].p=p0+(p1-p0)*(t-k+1)/n}
 return{rad,ang,st}};
/* Batch 3, step 4: shadows. Several shadows on one block, glows and soft blur become PowerPoint's own shadow, glow and soft-edge effects */
const shadow=v=>{if(!v||v==='none')return null;const a=top(v);const L=[],IN=[];
 for(const t0 of a){const ins=/\binset\b/.test(t0),t=t0.replace(/\binset\b/,'');const m=t.match(/rgba?\([^)]*\)/);if(!m)return null;const c=col(m[0]);const n=t.replace(m[0],'').trim().split(/\s+/).map(parseFloat);if(n.length<2||n.some(x=>isNaN(x)))return null;if(!c)continue;(ins?IN:L).push({x:n[0],y:n[1],b:n[2]||0,sp:n[3]||0,c})}
 if(!L.length&&!IN.length)return null;
 /* Batch 3, step 4: inner shadow, layered shadows, spread */
 const inn=IN[0]?{x:IN[0].x,y:IN[0].y,b:Math.max(0,IN[0].b+IN[0].sp),c:IN[0].c}:null;
 const all=L.filter(q=>Math.hypot(q.x,q.y)>.4),soft=all.filter(q=>q.b>0),solid=all.filter(q=>q.b===0);
 let hard=null,ex=[];
 if(soft.length){const k=soft.reduce((p,q)=>q.b>p.b?q:p);hard={x:k.x,y:k.y,b:Math.max(0,k.b+k.sp),c:soft.length>1?{h:k.c.h,a:Math.min(.85,soft.reduce((t,q)=>t+q.c.a,0)*.8)}:k.c};ex=solid.slice(0,3)}
 else if(solid.length){hard=solid[0];hard={x:hard.x,y:hard.y,b:0,c:hard.c};ex=solid.slice(1,4)}
 const halo=L.find(q=>Math.hypot(q.x,q.y)<=.4&&(q.b>0||q.sp>0));
 if(!hard&&!halo&&!inn)return null;
 return{x:hard?hard.x:0,y:hard?hard.y:0,b:hard?hard.b:0,c:hard?hard.c:null,gl:halo?{r:halo.b+Math.max(0,halo.sp),c:halo.c}:null,inn,ex:ex.map(q=>({x:q.x,y:q.y,c:q.c}))}};
/* filter: blur(Npx) on a plain shape = soft edge; filter: drop-shadow(...) = shadow */
const filt=(f,e)=>{if(!f||f==='none')return{soft:0,ds:null};if(e.children.length||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return null;let soft=0,ds=null,rest=f;
 rest=rest.replace(/blur\(([\d.]+)px\)/g,(m,v)=>{soft+=+v;return''});
 rest=rest.replace(/drop-shadow\((rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?\)/g,(m,c,x,y,b)=>{const cc=col(c);if(cc&&!ds)ds={x:+x,y:+y,b:+(b||0),c:cc};return''});
 if(rest.trim())return null;return{soft,ds}};
const MEDIA=/^(svg|img|canvas|video|iframe|table|object)$/i;
const pureRot=t=>{const m=t.match(/matrix\(([^)]+)\)/);if(!m)return null;const v=m[1].split(',').map(Number);if(v.length<6||v.some(isNaN))return null;const[a,b,c,d]=v;if(Math.abs(a*a+b*b-1)>.02||Math.abs(c*c+d*d-1)>.02||Math.abs(a*c+b*d)>.02||a*d-b*c<.95)return null;return Math.atan2(b,a)*180/Math.PI};
const measure=(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=h;host.appendChild(el);document.body.appendChild(host);
 const out=[];try{const R0=el.getBoundingClientRect(),all=[...el.querySelectorAll('*')],info=new Map();
  const pseudo=e=>['::before','::after'].some(p=>{const s=getComputedStyle(e,p);return s.content!=='none'&&s.content!=='normal'&&s.display!=='none'});
  const vis=e=>{const cs=getComputedStyle(e),bw=['Top','Right','Bottom','Left'].some(s=>(parseFloat(cs['border'+s+'Width'])||0)>0&&cs['border'+s+'Style']!=='none');
   return MEDIA.test(e.tagName)||e.classList.contains('chart')||e.classList.contains('imgslot')||bw||cs.boxShadow!=='none'||(cs.backgroundImage!=='none'&&cs.backgroundClip!=='text')||cs.filter!=='none'||!!col(cs.backgroundColor)||pseudo(e)};
  const selfOk=e=>{if(e.closest('svg,table,.chart,.imgslot'))return null;if(getComputedStyle(e).backgroundClip==='text')return null;const cs=getComputedStyle(e),c=BO.has(e)?BO.get(e):col(cs.backgroundColor),SD=['Top','Right','Bottom','Left'].map(k=>{const w=parseFloat(cs['border'+k+'Width'])||0,st=cs['border'+k+'Style'];return{k,w:st==='none'?0:w,st,c:col(cs['border'+k+'Color'])}}),act=SD.filter(q=>q.w>0),gr=grad(cs.backgroundImage),sh0=shadow(cs.boxShadow),FL=filt(cs.filter,e);if(!c&&!act.length&&!gr)return null;if(cs.backgroundImage!=='none'&&!gr)return null;if(cs.boxShadow!=='none'&&!sh0)return null;if(FL===null)return null;
   let sh=sh0;if(FL.ds){sh=sh||{x:0,y:0,b:0,c:null,gl:null};if(!sh.c){sh.x=FL.ds.x;sh.y=FL.ds.y;sh.b=FL.ds.b;sh.c=FL.ds.c}}
   if(act.some(q=>!/^(solid|dashed|dotted)$/.test(q.st)||!q.c))return null;
   if(cs.backdropFilter&&cs.backdropFilter!=='none'||(cs.mixBlendMode!=='normal'&&!BO.has(e))||cs.visibility!=='visible'||pseudo(e))return null;
   let rot=0,aop=1;for(let a=e;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(a!==e&&s.mixBlendMode!=='normal')return null;if(a===e&&s.transform!=='none'){rot=pureRot(s.transform);if(rot===null||e.children.length||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return null;if(Math.abs(rot)<.05)rot=0}else if(s.transform!=='none')return null;if(s.display==='none')return null;if(a!==e&&+s.opacity<1)aop*=+s.opacity}
   const r=e.getBoundingClientRect();if(r.width<.4||r.height<.4)return null;
   for(let a=e.parentElement;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(/hidden|clip|auto|scroll/.test(s.overflow)){const q=a.getBoundingClientRect();if(q.width>=912&&q.height>=513)continue;if(r.left<q.left-1||r.top<q.top-1||r.right>q.right+1||r.bottom>q.bottom+1)return null}}
   const rs=['TopLeft','TopRight','BottomRight','BottomLeft'].map(k=>cs['border'+k+'Radius'].split(' ')[0]),W=rot?e.offsetWidth:r.width,Hh=rot?e.offsetHeight:r.height,m=Math.min(W,Hh),px=v=>v.endsWith('%')?(parseFloat(v)>=50?1e9:parseFloat(v)*m/100):parseFloat(v)||0,rv=rs.map(px);
   if(Math.max(...rv)-Math.min(...rv)>.5)return null;
   if(rot&&(!W||!Hh))return null;
   const X=rot?r.left+r.width/2-R0.left-W/2:r.left-R0.left,Y=rot?r.top+r.height/2-R0.top-Hh/2:r.top-R0.top;let bu=null,bs=[];
   if(act.length===4&&act.every(q=>q.w===act[0].w&&q.c.h===act[0].c.h&&q.c.a===act[0].c.a&&q.st===act[0].st))bu={w:act[0].w,c:act[0].c,st:act[0].st};
   else if(act.length){const ri=Math.min(rv[0]*.5,Math.min(W,Hh)/4);SD.forEach(q=>{if(q.w>0){const t=q.w;bs.push(q.k==='Left'?{x:X,y:Y+ri,w:t,h:Hh-2*ri,c:q.c,st:q.st}:q.k==='Right'?{x:X+W-t,y:Y+ri,w:t,h:Hh-2*ri,c:q.c,st:q.st}:q.k==='Top'?{x:X+ri,y:Y,w:W-2*ri,h:t,c:q.c,st:q.st}:{x:X+ri,y:Y+Hh-t,w:W-2*ri,h:t,c:q.c,st:q.st})}})}
   if(rot&&bs.length)return null;const T=Math.min(W,Hh),LN=!rot&&!bu&&!bs.length&&!gr&&!sh&&!!c&&T<=3&&Math.max(W,Hh)>=T*6;return{x:X,y:Y,w:W,h:Hh,r:rv[0],c,bu,bs,g:gr,sh,se:FL.soft,ln:LN,op:BO.has(e)?1:+cs.opacity*aop,rot}};
  const memo=new Map(),clean=e=>{if(memo.has(e))return memo.get(e);let ok;if(info.has(e))ok=true;else ok=!vis(e)&&[...e.children].every(clean);memo.set(e,ok);return ok};
  /* Batch 4, step 3: blend modes. A solid block with a blend mode (multiply, screen, overlay ...) that sits on a plain background with nothing else under it becomes a real shape in the exact colour the blend gives, so it matches the slide and stays editable. Any other blended block stays in the slide picture, and shapes below it that it overlaps stay in the picture too, so the overlap keeps its blended look instead of being covered */
  const BO=new Map(),BL=all.filter(q=>getComputedStyle(q).mixBlendMode!=='normal');
  const HLt=(b,s)=>s<=.5?b*2*s:b+(2*s-1)-b*(2*s-1),BF={multiply:(b,s)=>b*s,screen:(b,s)=>b+s-b*s,overlay:(b,s)=>HLt(s,b),'hard-light':HLt,darken:Math.min,lighten:Math.max,difference:(b,s)=>Math.abs(b-s),exclusion:(b,s)=>b+s-2*b*s,'color-dodge':(b,s)=>b===0?0:s>=1?1:Math.min(1,b/(1-s)),'color-burn':(b,s)=>b>=1?1:s<=0?0:1-Math.min(1,(1-b)/s),'soft-light':(b,s)=>s<=.5?b-(1-2*s)*b*(1-b):b+(2*s-1)*((b<=.25?((16*b-12)*b+4)*b:Math.sqrt(b))-b)};
  BL.forEach(e=>{try{const cs=getComputedStyle(e),F=BF[cs.mixBlendMode];if(!F)return;
   if(e.children.length||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
   const src=col(cs.backgroundColor);if(!src||cs.backgroundImage!=='none'||cs.filter!=='none'||cs.boxShadow!=='none'||cs.transform!=='none')return;
   let bg=null;for(let a=e.parentElement;a;a=a.parentElement){const q=getComputedStyle(a);if(q.backgroundImage!=='none'||q.transform!=='none'||+q.opacity<1||q.mixBlendMode!=='normal'||q.filter!=='none')return;const c=col(q.backgroundColor);if(c&&c.a>=.995){bg=c;break}if(a===el)break}
   if(!bg)return;const r=e.getBoundingClientRect();
   let under=null,stop=false;
   for(const o of all){if(o===e||e.contains(o)||o.contains(e))continue;const q=o.getBoundingClientRect();if(q.right<=r.left+.5||q.left>=r.right-.5||q.bottom<=r.top+.5||q.top>=r.bottom-.5)continue;const co=getComputedStyle(o);if(co.display==='none')continue;
    if(vis(o)||[...o.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){
     /* Batch 4, step 5: one plain solid block right under the blended one (a card with a tint on it) gives the backdrop colour */
     const oc=col(co.backgroundColor),txt=[...o.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
     const plain=!under&&oc&&oc.a>=.995&&!txt&&!o.children.length&&co.backgroundImage==='none'&&co.filter==='none'&&co.transform==='none'&&+co.opacity>=1&&co.mixBlendMode==='normal'&&co.boxShadow==='none'&&co.zIndex==='auto'&&getComputedStyle(e).zIndex==='auto'
      &&['TopLeft','TopRight','BottomRight','BottomLeft'].every(k=>parseFloat(co['border'+k+'Radius'])===0)&&['Top','Right','Bottom','Left'].every(k=>!(parseFloat(co['border'+k+'Width'])>0)&&true)
      &&all.indexOf(o)<all.indexOf(e)&&q.left<=r.left+.5&&q.right>=r.right-.5&&q.top<=r.top+.5&&q.bottom>=r.bottom-.5&&!pseudo(o);
     if(plain){under=oc;continue}stop=true;break}}
   if(stop)return;if(under)bg=under;
   const a=src.a*(+cs.opacity),ch=(h,i)=>parseInt(h.substr(i*2,2),16)/255,o=[0,1,2].map(i=>{const b=ch(bg.h,i),sv=ch(src.h,i);return Math.round(255*Math.min(1,Math.max(0,(1-a)*b+a*F(b,sv))))});
   BO.set(e,{h:o.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase(),a:1})}catch(_){}});
  all.forEach(e=>{const s=selfOk(e);if(s)info.set(e,s)});
  /* an element becomes a shape only when everything painted inside it is text or another shape */
  const keep=new Set();[...info.keys()].reverse().forEach(e=>{if([...e.children].every(clean)){keep.add(e)}else info.delete(e)});
  /* Batch 4, step 3: shapes under a blended block that stays in the picture must stay in the picture too */
  BL.filter(b=>!BO.has(b)).forEach(b=>{const rb=b.getBoundingClientRect(),ib=all.indexOf(b);[...keep].forEach(q=>{if(all.indexOf(q)>ib||q===b||q.contains(b)||b.contains(q))return;const r=q.getBoundingClientRect();if(r.right<=rb.left+.5||r.left>=rb.right-.5||r.bottom<=rb.top+.5||r.top>=rb.bottom-.5)return;keep.delete(q);info.delete(q)})});
  /* second pass: a child may have been dropped, re-check parents */
  let ch=true;while(ch){ch=false;memo.clear();[...keep].forEach(e=>{if(![...e.children].every(clean)){keep.delete(e);info.delete(e);ch=true}})}
  all.forEach((e,i)=>{if(keep.has(e)){const s=info.get(e);out.push(Object.assign({i},s))}})
 }finally{host.remove()}return out};
const _shot=window.shot;Px.measureShapes=measure;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string')return _shot.apply(this,arguments);
 let ms=[];try{ms=measure(h,th)}catch(e){console.warn('sfPx shapes',e)}
 if(!ms.length)return _shot.apply(this,arguments);
 const t=document.createElement('template');t.innerHTML=h;const all=[...t.content.querySelectorAll('*')];
 ms.forEach(m=>{const e=all[m.i];if(e){e.style.setProperty('background-color','transparent','important');if(m.g)e.style.setProperty('background-image','none','important');if(m.sh)e.style.setProperty('box-shadow','none','important');e.style.setProperty('filter','none','important');if(m.bu||m.bs.length)e.style.setProperty('border-color','transparent','important')}});
 Px.slist[Px.cur]=(Px.slist[Px.cur]||[]).concat(ms);
 return _shot.call(this,t.innerHTML,th,fi,keep,jpg)};
const clr=(c,op)=>{const al=c.a*(op==null?1:op);return`<a:srgbClr val="${c.h}">${al<.995?`<a:alpha val="${Math.round(al*1e5)}"/>`:''}</a:srgbClr>`};
let NID=600;
const fillX=(m)=>{if(m.g){const g=m.g,gs=g.st.map(t=>`<a:gs pos="${Math.round(t.p*1000)}">${clr(t.c,m.op)}</a:gs>`).join('');return`<a:gradFill rotWithShape="1"><a:gsLst>${gs}</a:gsLst>${g.rad?'<a:path path="circle"><a:fillToRect l="50000" t="50000" r="50000" b="50000"/></a:path>':`<a:lin ang="${Math.round((((g.ang-90)%360)+360)%360*60000)}" scaled="0"/>`}</a:gradFill>`}
 return m.c?`<a:solidFill>${clr(m.c,m.op)}</a:solidFill>`:'<a:noFill/>'};
const effX=(sh,se,L,rot)=>{if(!sh&&!(se>0))return'';let ef='';const k=L?Math.sqrt(Math.abs(L.a*L.d-L.b*L.c)):1;
 if(sh&&sh.gl)ef+=`<a:glow rad="${Math.round(Math.min(sh.gl.r*k*1.2,200)*E)}">${clr(sh.gl.c)}</a:glow>`;
 if(sh&&sh.inn){let vx=sh.inn.x,vy=sh.inn.y;if(L){vx=L.a*sh.inn.x+L.c*sh.inn.y;vy=L.b*sh.inn.x+L.d*sh.inn.y}const d=Math.hypot(vx,vy),dir=((Math.atan2(vy,vx)*180/Math.PI+(rot||0))%360+360)%360;ef+=`<a:innerShdw blurRad="${Math.round(sh.inn.b*k*E)}" dist="${Math.round(d*E)}" dir="${Math.round(dir*60000)}">${clr(sh.inn.c)}</a:innerShdw>`}
 if(sh&&sh.c){let vx=sh.x,vy=sh.y;if(L){vx=L.a*sh.x+L.c*sh.y;vy=L.b*sh.x+L.d*sh.y}const d=Math.hypot(vx,vy),dir=((Math.atan2(vy,vx)*180/Math.PI+(rot||0))%360+360)%360;ef+=`<a:outerShdw blurRad="${Math.round(sh.b*k*E)}" dist="${Math.round(d*E)}" dir="${Math.round(dir*60000)}" algn="ctr" rotWithShape="0">${clr(sh.c)}</a:outerShdw>`}
 if(se>0)ef+=`<a:softEdge rad="${Math.round(Math.min(se*k*1.5,100)*E)}"/>`;
 return ef?`<a:effectLst>${ef}</a:effectLst>`:''};
const shX=(sh,rot,se)=>effX(sh,se,null,rot);
const dashX=s=>s==='dashed'?'<a:prstDash val="sysDash"/>':s==='dotted'?'<a:prstDash val="sysDot"/>':'';
/* a real PowerPoint line (straight connector): pick it and change colour, weight or dash in Shape Format */
const lineX=(id,x1,y1,x2,y2,w,c,op,o)=>{o=o||{};const x=Math.min(x1,x2),y=Math.min(y1,y2),cx=Math.abs(x2-x1),cy=Math.abs(y2-y1);
 return`<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id}" name="${o.nm||'Line'} ${id-599}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr><a:xfrm${x2<x1?' flipH="1"':''}${y2<y1?' flipV="1"':''}><a:off x="${Math.round(x*E)}" y="${Math.round(y*E)}"/><a:ext cx="${Math.round(cx*E)}" cy="${Math.round(cy*E)}"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="${Math.max(1,Math.round(w*E))}" cap="${o.cap||'flat'}"><a:solidFill>${clr(c,op)}</a:solidFill>${o.dash||''}${o.join||''}</a:ln></p:spPr></p:cxnSp>`};
const geo=(x,y,w,h,r,m,ln,bar)=>{const id=NID++,mn=Math.min(w,h),ell=r>=1e6||r>=mn/2-.5&&Math.abs(w-h)<2,rr=r>0.5&&!ell,adj=Math.min(50000,Math.round(r/mn*1e5));
 const fill=bar?`<a:solidFill>${clr(bar.c,m.op)}</a:solidFill>`:fillX(m);
 return`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id-599}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm${m.rot?` rot="${Math.round(((m.rot%360)+360)%360*60000)}"`:''}><a:off x="${Math.round(x*E)}" y="${Math.round(y*E)}"/><a:ext cx="${Math.round(w*E)}" cy="${Math.round(h*E)}"/></a:xfrm><a:prstGeom prst="${ell?'ellipse':rr?'roundRect':'rect'}"><a:avLst>${rr?`<a:gd name="adj" fmla="val ${adj}"/>`:''}</a:avLst></a:prstGeom>${fill}${ln?`<a:ln w="${Math.round(ln.w*E)}"><a:solidFill>${clr(ln.c,m.op)}</a:solidFill>${dashX(ln.st)}</a:ln>`:'<a:ln><a:noFill/></a:ln>'}${bar?'':shX(m.sh,m.rot,m.se)}</p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`};
const side=(q,m)=>{const hz=q.w>=q.h;return hz?lineX(NID++,q.x,q.y+q.h/2,q.x+q.w,q.y+q.h/2,q.h,q.c,m.op,{dash:dashX(q.st)}):lineX(NID++,q.x+q.w/2,q.y,q.x+q.w/2,q.y+q.h,q.w,q.c,m.op,{dash:dashX(q.st)})};
const shp=m=>{if(m.mk)return m.mk(NID++);
 if(m.ln){const t=Math.min(m.w,m.h),hz=m.w>=m.h,pill=m.r>=t/2-.2&&Math.max(m.w,m.h)>t*2,ins=pill?t/2:0,o={cap:pill?'rnd':'flat'};
  return hz?lineX(NID++,m.x+ins,m.y+m.h/2,m.x+m.w-ins,m.y+m.h/2,m.h,m.c,m.op,o):lineX(NID++,m.x+m.w/2,m.y+ins,m.x+m.w/2,m.y+m.h-ins,m.w,m.c,m.op,o)}
 let o;if(m.bu){const t=m.bu.w/2;o=geo(m.x+t,m.y+t,m.w-m.bu.w,m.h-m.bu.w,Math.max(0,m.r-t),m,m.bu)}else o=geo(m.x,m.y,m.w,m.h,m.r,m,null);
 const exs=(!m.bu&&m.sh&&m.sh.ex||[]).slice().reverse().map(q=>geo(m.x+q.x,m.y+q.y,m.w,m.h,m.r,Object.assign({},m,{sh:null,g:null,c:q.c,se:0}),null)).join('');
 return exs+o+(m.bs||[]).map(q=>Math.min(q.w,q.h)<=3&&Math.max(q.w,q.h)>=6?side(q,m):geo(q.x,q.y,q.w,q.h,0,m,null,q)).join('')};
Px.x={E,clr,fillX,dashX,lineX,col,grad,shadow,filt,effX};
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);if(!Px.slist.some(a=>a&&a.length))return b;
 const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);let any=false;
 for(let n=1;;n++){const sx='ppt/slides/slide'+n+'.xml';if(!M.has(sx))break;const L=Px.slist[n-1];if(!L||!L.length)continue;
  NID=600;let x=dec.decode(M.get(sx));const k=x.indexOf('</p:pic>');if(k<0)continue;x=x.slice(0,k+8)+L.map(m=>shp(m)).join('')+x.slice(k+8);M.set(sx,enc.encode(x));any=true}
 Px.slist=[];return any?zip([...M.entries()]):b};
const _ex=window.exportPptx;
window.exportPptx=async function(){Px.slist=[];return _ex.apply(this,arguments)};
}catch(err){console.warn('SlideBeta batch2 step 1',err)}})();
;
/* JS#158 id=sf-editable-b2-3 (L21612-21769) */
/* ---- Batch 2, step 3: lines, circles and simple shapes drawn inside diagrams (lines, circles, ellipses, rectangles, polygons, polylines, straight and curved paths) and their text labels download as real PowerPoint shapes and text. Batch 3, step 2 adds arcs and curves: circle arcs (A / a in a path), progress rings and gauges drawn as dashed circles, rotated circles, ellipses and rectangles ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||Px.b3)return;Px.b3=1;
const X=Px.x,E=X.E;
const col=c=>{const m=typeof c==='string'&&c.startsWith('rgb')?c.match(/[\d.]+/g):null;if(!m||m.length<3)return null;const a=m.length>3?+m[3]:1;return{h:m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,'0')).join('').toUpperCase(),a}};
const SKIP='defs,clipPath,mask,pattern,marker,symbol,linearGradient,radialGradient,filter,title,desc,metadata,style,script';
const PAINT=new Set(['line','circle','ellipse','rect','polyline','polygon','path','text','image','use','foreignobject']);
/* split an SVG path into commands; returns null for anything this converter does not draw (arcs) */
/* ---- Batch 3, step 2: arcs. An SVG arc (A / a) is turned into cubic curves of at most a quarter turn each, which PowerPoint draws exactly ---- */
const arcC=(x1,y1,rx,ry,ph,fa,fs,x2,y2)=>{if(x1===x2&&y1===y2)return[];rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry)return[['L',x2,y2]];
 const c=Math.cos(ph*Math.PI/180),sn=Math.sin(ph*Math.PI/180),dx=(x1-x2)/2,dy=(y1-y2)/2,x1p=c*dx+sn*dy,y1p=-sn*dx+c*dy,lam=x1p*x1p/(rx*rx)+y1p*y1p/(ry*ry);
 if(lam>1){const k=Math.sqrt(lam);rx*=k;ry*=k}
 const nu=rx*rx*ry*ry-rx*rx*y1p*y1p-ry*ry*x1p*x1p,de=rx*rx*y1p*y1p+ry*ry*x1p*x1p,co=(fa===fs?-1:1)*Math.sqrt(Math.max(0,nu/de)),cxp=co*rx*y1p/ry,cyp=-co*ry*x1p/rx,cx=c*cxp-sn*cyp+(x1+x2)/2,cy=sn*cxp+c*cyp+(y1+y2)/2;
 const ux=(x1p-cxp)/rx,uy=(y1p-cyp)/ry,vx=(-x1p-cxp)/rx,vy=(-y1p-cyp)/ry,th1=Math.atan2(uy,ux);let dth=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);
 if(!fs&&dth>0)dth-=2*Math.PI;else if(fs&&dth<0)dth+=2*Math.PI;
 const m=Math.max(1,Math.ceil(Math.abs(dth)/(Math.PI/2)-1e-9)),dt=dth/m,t=4/3*Math.tan(dt/4),o=[];let a=th1;
 const mp=(u,v)=>[c*rx*u-sn*ry*v+cx,sn*rx*u+c*ry*v+cy];
 for(let k=0;k<m;k++){const b2=a+dt,p1=mp(Math.cos(a)-t*Math.sin(a),Math.sin(a)+t*Math.cos(a)),p2=mp(Math.cos(b2)+t*Math.sin(b2),Math.sin(b2)-t*Math.cos(b2)),p3=k===m-1?[x2,y2]:mp(Math.cos(b2),Math.sin(b2));o.push(['C',p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]]);a=b2}
 return o};
/* ---- Batch 3, step 2: part of an ellipse from angle t0 to t1 (radians, clockwise on screen) as a start point plus cubic curves ---- */
const ellArc=(cx,cy,rx,ry,t0,t1)=>{const m=Math.max(1,Math.ceil(Math.abs(t1-t0)/(Math.PI/2)-1e-9)),dt=(t1-t0)/m,k=4/3*Math.tan(dt/4),pt=t=>[cx+rx*Math.cos(t),cy+ry*Math.sin(t)],o=[['M',...pt(t0)]];let a=t0;
 for(let i=0;i<m;i++){const b2=a+dt,c1=[cx+rx*(Math.cos(a)-k*Math.sin(a)),cy+ry*(Math.sin(a)+k*Math.cos(a))],c2=[cx+rx*(Math.cos(b2)+k*Math.sin(b2)),cy+ry*(Math.sin(b2)-k*Math.cos(b2))],e=i===m-1&&Math.abs(t1-t0)>=2*Math.PI-1e-9?pt(t0):pt(b2);o.push(['C',c1[0],c1[1],c2[0],c2[1],e[0],e[1]]);a=b2}
 return o};
/* ---- Batch 3, step 2: where the dashes of a dashed circle really sit. Progress rings and gauges are drawn as dashed circles; this finds each visible stretch (start and end, in length along the circle) ---- */
const dashSpans=(len,arr,off)=>{const T=arr.reduce((a,b)=>a+b,0);if(!(T>0))return null;const sp=[];let s=-(((off%T)+T)%T);let k=0;let guard=0;
 while(s<len&&guard++<400){const d=arr[k%arr.length];if(k%2===0){const a=Math.max(0,s),b2=Math.min(len,s+d);if(b2>a+1e-6)sp.push([a,b2])}s+=d;k++}
 return sp};
const parseD=d=>{if(!d)return null;const s=String(d),L=s.length;let i=0;const out=[];let cmd='',x=0,y=0,sx=0,sy=0,px=0,py=0,pc='';
 const ws=()=>{while(i<L&&(s[i]===' '||s[i]===','||s[i]==='\n'||s[i]==='\t'||s[i]==='\r'))i++};
 const RX=/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
 const n=()=>{ws();RX.lastIndex=i;const m=RX.exec(s);if(!m)return NaN;i=RX.lastIndex;return parseFloat(m[0])};
 const fl=()=>{ws();const c=s[i];if(c==='0'||c==='1'){i++;return+c}return NaN};
 const num=()=>{ws();return i<L&&/[-+.\d]/.test(s[i])};
 while(true){ws();if(i>=L)break;
  if(/[a-zA-Z]/.test(s[i]))cmd=s[i++];else if(!cmd)return null;
  const rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase();
  if(!'MLHVCSQTAZ'.includes(C))return null;
  if(C==='Z'){out.push(['Z']);x=sx;y=sy;pc='Z';continue}
  if(!num())return null;
  if(C==='A'){while(num()){const rx=n(),ry=n(),ph=n(),fa=fl(),fs=fl();let e=n(),f=n();if([rx,ry,ph,fa,fs,e,f].some(isNaN))return null;if(rel){e+=x;f+=y}
    arcC(x,y,rx,ry,ph,fa,fs,e,f).forEach(q=>out.push(q));x=e;y=f;pc='A'}continue}
  if(C==='M'){let first=true;while(num()){let a=n(),b2=n();if(isNaN(a)||isNaN(b2))return null;if(rel){a+=x;b2+=y}x=a;y=b2;if(first){out.push(['M',x,y]);sx=x;sy=y;first=false}else out.push(['L',x,y])}pc='M';cmd=rel?'l':'L';continue}
  if(C==='L'){while(num()){let a=n(),b2=n();if(isNaN(a)||isNaN(b2))return null;if(rel){a+=x;b2+=y}x=a;y=b2;out.push(['L',x,y])}pc='L';continue}
  if(C==='H'){while(num()){let a=n();if(isNaN(a))return null;if(rel)a+=x;x=a;out.push(['L',x,y])}pc='L';continue}
  if(C==='V'){while(num()){let a=n();if(isNaN(a))return null;if(rel)a+=y;y=a;out.push(['L',x,y])}pc='L';continue}
  if(C==='C'){while(num()){let a=n(),b2=n(),c=n(),d2=n(),e=n(),f=n();if([a,b2,c,d2,e,f].some(isNaN))return null;if(rel){a+=x;b2+=y;c+=x;d2+=y;e+=x;f+=y}out.push(['C',a,b2,c,d2,e,f]);px=c;py=d2;x=e;y=f;pc='C'}continue}
  if(C==='S'){while(num()){let c=n(),d2=n(),e=n(),f=n();if([c,d2,e,f].some(isNaN))return null;if(rel){c+=x;d2+=y;e+=x;f+=y}const a=pc==='C'?2*x-px:x,b2=pc==='C'?2*y-py:y;out.push(['C',a,b2,c,d2,e,f]);px=c;py=d2;x=e;y=f;pc='C'}continue}
  if(C==='Q'){while(num()){let a=n(),b2=n(),e=n(),f=n();if([a,b2,e,f].some(isNaN))return null;if(rel){a+=x;b2+=y;e+=x;f+=y}out.push(['Q',a,b2,e,f]);px=a;py=b2;x=e;y=f;pc='Q'}continue}
  if(C==='T'){while(num()){let e=n(),f=n();if(isNaN(e)||isNaN(f))return null;if(rel){e+=x;f+=y}const a=pc==='Q'?2*x-px:x,b2=pc==='Q'?2*y-py:y;out.push(['Q',a,b2,e,f]);px=a;py=b2;x=e;y=f;pc='Q'}continue}
  return null}
 return out.length&&out[0][0]==='M'?out:null};
const meas=(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=h;host.appendChild(el);document.body.appendChild(host);
 const shapes=[],texts=[];
 try{const R0=el.getBoundingClientRect(),all=[...el.querySelectorAll('*')],ix=new Map(all.map((e,i)=>[e,i]));
  const svgs=[...el.querySelectorAll('svg')].filter(s=>!s.closest('.chart,.imgslot,table')&&!s.parentElement.closest('svg'));
  for(const sv of svgs){
   let bad=false;for(let a=sv;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(s.display==='none'||s.visibility==='hidden'||(a!==sv&&(s.transform!=='none'||+s.opacity<1||s.filter!=='none'||s.mixBlendMode!=='normal')))bad=true}
    if(bad)continue;
   const sr=sv.getBoundingClientRect();if(sr.width<2||sr.height<2)continue;
   const cand=[],other=[];
   [...sv.querySelectorAll('*')].forEach(e=>{const tg=e.tagName.toLowerCase();if(!PAINT.has(tg))return;if(e.closest(SKIP))return;
    const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;
    const bb=e.getBoundingClientRect();const box={l:bb.left,t:bb.top,r:bb.right,b:bb.bottom};
    const M=e.getScreenCTM();let rec=null;
    try{rec=M?conv(e,tg,cs,M,R0,sv):null}catch(err){rec=null}
    if(rec==='none')return;
    if(!rec){other.push(box);return}
    rec.box=box;rec.i=ix.get(e);cand.push(rec)});
   cand.forEach(r=>{if(r.kind==='text'){texts.push(r);return}
    const p=(r.sw||0)/2+1.5;
    if(other.some(o=>!(r.box.r+p<o.l||r.box.l-p>o.r||r.box.b+p<o.t||r.box.t-p>o.b)))return;
    shapes.push(r)})
  }
 }finally{host.remove()}
 return{shapes,texts}};
const sh=(e,cs,sv,sc)=>{if(cs.filter!=='none'||cs.clipPath!=='none'||cs.mask!=='none'||cs.mixBlendMode!=='normal'||cs.markerStart!=='none'||cs.markerMid!=='none'||cs.markerEnd!=='none')return null;
 let op=1;for(let a=e;a&&a!==sv.parentElement;a=a.parentElement)op*=+getComputedStyle(a).opacity;
 const fc=cs.fill==='none'?null:col(cs.fill),sc2=cs.stroke==='none'?null:col(cs.stroke);
 if(cs.fill!=='none'&&!fc)return null;if(cs.stroke!=='none'&&!sc2)return null;
 const sw=sc2?(parseFloat(cs.strokeWidth)||0)*sc:0;
 const f=fc&&fc.a*(+cs.fillOpacity)*op>.02?{h:fc.h,a:fc.a*(+cs.fillOpacity)*op}:null,s=sc2&&sw>.05&&sc2.a*(+cs.strokeOpacity)*op>.02?{h:sc2.h,a:sc2.a*(+cs.strokeOpacity)*op}:null;
 if(!f&&!s)return'none';
 let dash='';if(s&&cs.strokeDasharray&&cs.strokeDasharray!=='none'){const v=cs.strokeDasharray.split(/[ ,]+/).map(parseFloat).filter(n=>!isNaN(n));if(v.length&&v.some(n=>n>0)){const a=v.length%2?v.concat(v):v;dash='<a:custDash>'+a.reduce((o,n,k,A)=>k%2?o:o+`<a:ds d="${Math.max(1,Math.round(n*sc/sw*1e5))}" sp="${Math.max(1,Math.round(A[k+1]*sc/sw*1e5))}"/>`,'')+'</a:custDash>'}}
 const cap={butt:'flat',round:'rnd',square:'sq'}[cs.strokeLinecap]||'flat',join=cs.strokeLinejoin==='round'?'<a:round/>':cs.strokeLinejoin==='bevel'?'<a:bevel/>':'<a:miter lim="800000"/>';
 return{f,s,sw,dash,cap,join}};
const lnX=p=>p.s?`<a:ln w="${Math.max(1,Math.round(p.sw*E))}" cap="${p.cap}"><a:solidFill>${X.clr(p.s)}</a:solidFill>${p.dash}${p.join}</a:ln>`:'<a:ln><a:noFill/></a:ln>';
const flX=p=>p.f?`<a:solidFill>${X.clr(p.f)}</a:solidFill>`:'<a:noFill/>';
const spX=(id,nm,x,y,w,h,geom,p,rot)=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${nm} ${id-599}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm${rot?` rot="${Math.round(((rot%360)+360)%360*60000)}"`:''}><a:off x="${Math.round(x*E)}" y="${Math.round(y*E)}"/><a:ext cx="${Math.round(w*E)}" cy="${Math.round(h*E)}"/></a:xfrm>${geom}${flX(p)}${lnX(p)}</p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`;
/* tight edges of a curve: the shape's frame hugs the drawn curve, not its control points */
const crit=(p0,p1,p2,p3)=>{const a=-p0+3*p1-3*p2+p3,b=2*(p0-2*p1+p2),c=p1-p0,r=[];if(Math.abs(a)<1e-9){if(Math.abs(b)>1e-9)r.push(-c/b)}else{const D=b*b-4*a*c;if(D>=0){const q=Math.sqrt(D);r.push((-b+q)/(2*a),(-b-q)/(2*a))}}return r.filter(t=>t>0&&t<1)};
const bz=(a,b2,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b2+3*u*t*t*c+t*t*t*d};
const mkFree=(segs,pp,nm,e)=>{const xs=[],ys=[];let qx=0,qy=0;
 segs.forEach(s=>{if(s[0]==='C'){xs.push(s[5]);ys.push(s[6]);
   /* every curve turning point, both coordinates */
   [...crit(qx,s[1],s[3],s[5]),...crit(qy,s[2],s[4],s[6])].forEach(t=>{xs.push(bz(qx,s[1],s[3],s[5],t));ys.push(bz(qy,s[2],s[4],s[6],t))});qx=s[5];qy=s[6]}
  else if(s[0]==='Q'){xs.push(s[3]);ys.push(s[4]);const tx=(qx-s[1])/(qx-2*s[1]+s[3]),ty=(qy-s[2])/(qy-2*s[2]+s[4]);[tx,ty].forEach(t=>{if(t>0&&t<1){const u=1-t;xs.push(u*u*qx+2*u*t*s[1]+t*t*s[3]);ys.push(u*u*qy+2*u*t*s[2]+t*t*s[4])}});qx=s[3];qy=s[4]}
  else if(s[0]!=='Z'){xs.push(s[1]);ys.push(s[2]);qx=s[1];qy=s[2]}});
 const x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,W=Math.max(1,Math.round(w*E)),H=Math.max(1,Math.round(h*E)),pt=(a,b2)=>`<a:pt x="${Math.round((a-x0)*E)}" y="${Math.round((b2-y0)*E)}"/>`;
 const pth=segs.map(s=>s[0]==='M'?`<a:moveTo>${pt(s[1],s[2])}</a:moveTo>`:s[0]==='L'?`<a:lnTo>${pt(s[1],s[2])}</a:lnTo>`:s[0]==='C'?`<a:cubicBezTo>${pt(s[1],s[2])}${pt(s[3],s[4])}${pt(s[5],s[6])}</a:cubicBezTo>`:s[0]==='Q'?`<a:quadBezTo>${pt(s[1],s[2])}${pt(s[3],s[4])}</a:quadBezTo>`:'<a:close/>').join('');
 return{kind:e.tagName.toLowerCase(),sw:pp.sw,mk:id=>spX(id,nm,x0,y0,w,h,`<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${W}" h="${H}"${pp.f?'':' fill="none"'}>${pth}</a:path></a:pathLst></a:custGeom>`,pp)}};
const conv=(e,tg,cs,M,R0,sv)=>{
 const sc=Math.sqrt(Math.abs(M.a*M.d-M.b*M.c)),rot=Math.abs(M.b)>1e-4||Math.abs(M.c)>1e-4,P=(x,y)=>[M.a*x+M.c*y+M.e-R0.left,M.b*x+M.d*y+M.f-R0.top];
 if(tg==='text'){
  if(rot||e.children.length||M.a<=0||M.d<=0||Math.abs(M.a-M.d)>1e-3)return null;
  const t=e.textContent.replace(/\s+/g,' ').trim();if(!t)return'none';
  let op=1;for(let a=e;a&&a!==sv.parentElement;a=a.parentElement)op*=+getComputedStyle(a).opacity;
  const fc=col(cs.fill);if(!fc||fc.a*(+cs.fillOpacity)*op<.95||cs.filter!=='none'||cs.textDecorationLine!=='none'&&cs.textDecorationLine!=='')return null;
  if(parseFloat(cs.letterSpacing)>0||cs.textTransform!=='none')return null;
  const r=e.getBoundingClientRect(),x0=r.left-R0.left,y0=r.top-R0.top,w0=r.width,pad=w0*.12+6,an=cs.textAnchor,fs=(parseFloat(cs.fontSize)||16)*sc;
  const x=an==='middle'?x0-pad/2:an==='end'?x0-pad:x0;
  return{kind:'text',item:{x,y:y0,w:w0+pad,h:r.height,li:false,al:an==='middle'?'center':an==='end'?'right':'left',lh:'normal',fs,P:[[{t,fs,c:cs.fill,b:+cs.fontWeight>=600||cs.fontWeight==='bold',i:cs.fontStyle==='italic',u:false,f:cs.fontFamily.split(',')[0].replace(/["']/g,'').trim()}]]}}}
 if(tg==='image'||tg==='use'||tg==='foreignobject')return null;
 const p=sh(e,cs,sv,sc);if(!p||p==='none')return p;const n=v=>parseFloat(v)||0,at=a=>e.getAttribute(a);
 const mk=f=>({kind:tg,sw:p.sw,mk:f});
 if(tg==='line'){const[a,b]=P(n(at('x1')),n(at('y1'))),[c,d]=P(n(at('x2')),n(at('y2')));if(!p.s)return'none';return mk(id=>X.lineX(id,a,b,c,d,p.sw,p.s,1,{cap:p.cap,dash:p.dash,join:p.join}))}
 const mapSegs=(sg,P)=>sg.map(s=>{const o=[s[0]];for(let k=1;k<s.length;k+=2){const q=P(s[k],s[k+1]);o.push(q[0],q[1])}return o});
 let segs=null,closed=false;
 if(tg==='circle'||tg==='ellipse'){const rx=tg==='circle'?n(at('r')):n(at('rx')),ry=tg==='circle'?n(at('r')):n(at('ry'));if(rx<=0||ry<=0)return'none';const ccx=n(at('cx')),ccy=n(at('cy')),[cx,cy]=P(ccx,ccy);
  /* a dashed circle with no fill is a ring or gauge: draw each visible stretch as a real arc */
  if(tg==='circle'&&p.s&&!p.f&&cs.strokeDasharray&&cs.strokeDasharray!=='none'){const arr0=cs.strokeDasharray.split(/[ ,]+/).map(parseFloat).filter(v=>!isNaN(v)&&v>=0);
   if(arr0.length&&arr0.some(v=>v>0)){const arr=arr0.length%2?arr0.concat(arr0):arr0,len=2*Math.PI*rx,sp=dashSpans(len,arr,parseFloat(cs.strokeDashoffset)||0);
    if(sp&&sp.length===0)return'none';
    if(sp&&sp.length<=6&&!(sp.length===1&&sp[0][1]-sp[0][0]>=len-1e-6)){
     const sg=[];sp.forEach(q=>ellArc(ccx,ccy,rx,rx,q[0]/rx,q[1]/rx).forEach(z=>sg.push(z)));segs=mapSegs(sg,P);closed=false;
     const pp=Object.assign({},p,{f:null,dash:''});
     return mkFree(segs,pp,'Arc',e)}}}
  if(!rot){const w=2*rx*M.a,h=2*ry*M.d;return mk(id=>spX(id,'Oval',cx-w/2,cy-h/2,w,h,'<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom>',p))}
  /* turned (not skewed) circles and ellipses stay real ovals that keep their angle */
  const la=Math.hypot(M.a,M.b),lc=Math.hypot(M.c,M.d);
  if(Math.abs(la-lc)<1e-3*Math.max(la,lc)&&Math.abs(M.a*M.c+M.b*M.d)<1e-3*la*lc&&M.a*M.d-M.b*M.c>0){const w=2*rx*la,h=2*ry*la,th=Math.atan2(M.b,M.a)*180/Math.PI;return mk(id=>spX(id,'Oval',cx-w/2,cy-h/2,w,h,'<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom>',p,th))}
  segs=mapSegs(ellArc(ccx,ccy,rx,ry,0,2*Math.PI),P);closed=true}
 else if(tg==='rect'){const w0=n(at('width')),h0=n(at('height'));if(w0<=0||h0<=0)return'none';const x0=n(at('x')),y0=n(at('y'));
  if(!rot){const w=w0*M.a,h=h0*M.d,[x,y]=P(x0,y0);let rx=at('rx'),ry=at('ry');rx=rx!=null?n(rx):ry!=null?n(ry):0;const r=rx*M.a,mn=Math.min(w,h);const rr=r>.5;
   return mk(id=>spX(id,'Rectangle',x,y,w,h,`<a:prstGeom prst="${rr?(r>=mn/2-.5&&Math.abs(w-h)<2?'ellipse':'roundRect'):'rect'}"><a:avLst>${rr?`<a:gd name="adj" fmla="val ${Math.min(50000,Math.round(r/mn*1e5))}"/>`:''}</a:avLst></a:prstGeom>`,p))}
  if(n(at('rx'))>0||n(at('ry'))>0)return null;
  /* turned or skewed square-cornered rectangle: four corners */
  const c4=[[x0,y0],[x0+w0,y0],[x0+w0,y0+h0],[x0,y0+h0]].map(q=>P(q[0],q[1]));segs=c4.map((q,k)=>[k?'L':'M',q[0],q[1]]);closed=true}
 else if(tg==='polyline'||tg==='polygon'){const pts=[...e.points].map(q=>P(q.x,q.y));if(pts.length<2)return null;segs=pts.map((q,k)=>[k?'L':'M',q[0],q[1]]);closed=tg==='polygon'}
 else if(tg==='path'){const d=parseD(at('d'));if(!d)return null;segs=mapSegs(d,P);closed=d.some(s=>s[0]==='Z')}
 else return null;
 const pp=Object.assign({},p);if(!closed&&!(tg==='polyline'&&p.f)&&!(tg==='path'&&p.f))pp.f=null;
 if(!pp.f&&!pp.s)return'none';
 return mkFree(segs,pp,tg==='path'?'Freeform':tg==='polygon'?'Polygon':tg==='polyline'?'Polyline':tg==='rect'?'Rectangle':'Oval',e)};
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string'||h.indexOf('<svg')<0)return _shot.apply(this,arguments);
 let R={shapes:[],texts:[]};try{R=meas(h,th)}catch(e){console.warn('sfPx svg',e)}
 if(!R.shapes.length&&!R.texts.length)return _shot.apply(this,arguments);
 const t=document.createElement('template');t.innerHTML=h;const all=[...t.content.querySelectorAll('*')];
 [...R.shapes,...R.texts].forEach(m=>{const e=all[m.i];if(e)e.style.setProperty('visibility','hidden','important')});
 const r=await _shot.call(this,t.innerHTML,th,fi,keep,jpg);
 Px.slist[Px.cur]=(Px.slist[Px.cur]||[]).concat(R.shapes);
 R.texts.forEach(m=>r.items.push(m.item));
 return r};
Px.measureSvg=meas;
}catch(err){console.warn('SlideBeta batch2 step 3',err)}})();
;
/* JS#159 id=sf-editable-b2-4 (L21770-21802) */
/* ---- Batch 2, step 4: the slide background (solid colour or gradient) downloads as the real PowerPoint slide background: Design > Format Background to change it ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.x.grad||Px.b4)return;Px.b4=1;Px.bgl=[];
const X=Px.x;
const bgOf=th=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;host.appendChild(el);document.body.appendChild(host);
 try{const c=getComputedStyle(el);el.setAttribute('style',['--bg','--fg','--ac','--ac2','--cd','--hf','--bf'].map(k=>k+':'+c.getPropertyValue(k)).join(';'));
  const s=getComputedStyle(el),bi=s.backgroundImage,bc=X.col(s.backgroundColor);
  if(bi!=='none'){const g=X.grad(bi);return g?{g,op:1}:null}
  return bc&&bc.a>=.99?{c:bc,op:1}:null}finally{host.remove()}};
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string')return _shot.apply(this,arguments);
 let bg=null;try{bg=bgOf(th)}catch(e){console.warn('sfPx bg',e)}
 if(!bg)return _shot.apply(this,arguments);
 /* draw this slide without its background, as a transparent picture; the background itself is written into the slide */
 const SZ=XMLSerializer.prototype.serializeToString;
 XMLSerializer.prototype.serializeToString=function(n){try{if(n&&n.nodeType===1&&n.classList&&n.classList.contains('slide')&&n.parentElement&&n.parentElement.style.left==='-99999px')n.style.setProperty('background','none','important')}catch(e){}return SZ.apply(this,arguments)};
 let r;try{r=await _shot.call(this,h,th,fi,keep,false)}finally{XMLSerializer.prototype.serializeToString=SZ}
 Px.bgl[Px.cur]=bg;return r};
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);if(!Px.bgl.some(Boolean))return b;
 const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files),dec=new TextDecoder(),enc=new TextEncoder();let any=false;
 for(let n=1;;n++){const sx='ppt/slides/slide'+n+'.xml',rx='ppt/slides/_rels/slide'+n+'.xml.rels';if(!M.has(sx))break;const bg=Px.bgl[n-1];if(!bg||!M.has('ppt/media/image'+n+'.jpg'))continue;
  let x=dec.decode(M.get(sx));if(x.indexOf('<p:cSld><p:spTree>')<0)continue;
  x=x.replace('<p:cSld><p:spTree>','<p:cSld><p:bg><p:bgPr>'+X.fillX(bg)+'<a:effectLst/></p:bgPr></p:bg><p:spTree>');M.set(sx,enc.encode(x));
  M.set(rx,enc.encode(dec.decode(M.get(rx)).replace('../media/image'+n+'.jpg','../media/image'+n+'.png')));
  const im=M.get('ppt/media/image'+n+'.jpg');M.delete('ppt/media/image'+n+'.jpg');M.set('ppt/media/image'+n+'.png',im);any=true}
 Px.bgl=[];return any?window.zip?window.zip([...M.entries()]):zip([...M.entries()]):b};
const _ex=window.exportPptx;
window.exportPptx=async function(){Px.bgl=[];return _ex.apply(this,arguments)};
}catch(err){console.warn('SlideBeta batch2 step 4',err)}})();
;
/* JS#160 id=sf-editable-b2-5 (L21803-21808) */
/* ---- Batch 2, step 5: progress bars and rings. Progress bars are real PowerPoint bar graphs whose scale stops at 100%, so 60% looks 60% full; rings, gauges and donuts are real doughnut graphs (edit their numbers and colours in PowerPoint: Chart Design > Edit Data) ---- */
(()=>{try{
window.__sfPgm=c=>{try{let k={};try{k=JSON.parse(c.dataset.k||'{}')||{}}catch(e){}k.ym=100;c.dataset.k=JSON.stringify(k);if(window.sfChartDraw)window.sfChartDraw(c)}catch(e){console.warn('SlideBeta step 5',e)}};
}catch(err){console.warn('SlideBeta batch2 step 5',err)}})();
;
/* JS#161 id=sf-editable-b2-6 (L21809-21861) */
/* ---- Batch 2, step 6: theme colours and fonts. The PowerPoint file now carries the deck's own colour scheme and fonts as its PowerPoint theme, and slides, shapes, text and graphs point at them: Design > Variants > Colors / Fonts recolours and re-fonts everything that is a real object ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.post||!Px.unzip||Px.b6)return;Px.b6=1;Px.thl=[];
const enc=new TextEncoder(),dec=new TextDecoder(),esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const lum=h=>{const c=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const mix=(a,b,t)=>[0,2,4].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('').toUpperCase();
const fam=e=>{const v=getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'').trim();return !v||/system-ui|apple/.test(v)?'Calibri':v};
const fonts=th=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML='<h1>A</h1><p>A</p>';host.appendChild(el);document.body.appendChild(host);
 try{return{hf:fam(el.firstChild),bf:fam(el.lastChild)}}finally{host.remove()}};
/* remember each slide's palette and fonts while the exporter draws it */
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 const r=await _shot.apply(this,arguments);
 if(Px.on&&typeof h==='string'){try{
  const pb=Px.probe(th);let fg,ac,a2;try{fg=pb.fg.toUpperCase();ac=pb.hex('var(--ac)').toUpperCase();a2=pb.hex('var(--ac2)').toUpperCase()}finally{pb.done()}
  const f=fonts(th),bg=Px.bgl&&Px.bgl[Px.cur];let A,B;
  if(bg&&bg.g&&bg.g.st&&bg.g.st.length){A=bg.g.st[0].c.h;B=bg.g.st[bg.g.st.length-1].c.h}else if(bg&&bg.c){A=B=bg.c.h}
  if(!A){A=lum(fg)>.5?'0F172A':'FFFFFF';B=A}
  Px.thl[Px.cur]={A:A.toUpperCase(),B:B.toUpperCase(),fg,ac,a2,hf:f.hf,bf:f.bf}}catch(e){console.warn('sfPx theme',e)}}
 return r};
const key=t=>[t.A,t.B,t.fg,t.ac,t.a2,t.hf,t.bf].join('|');
/* swap literal colours for theme colours (shadows keep their own black) */
const mapClr=(x,m)=>x.split(/(<a:outerShdw\b[\s\S]*?<\/a:outerShdw>)/).map((p,i)=>i%2?p:p.replace(/<a:srgbClr val="([0-9A-Fa-f]{6})"(\/>|>([\s\S]*?)<\/a:srgbClr>)/g,(w,h,t,k)=>{const s=m.get(h.toUpperCase());return s?(t==='/>'?`<a:schemeClr val="${s}"/>`:`<a:schemeClr val="${s}">${k}</a:schemeClr>`):w})).join('');
/* swap the deck's heading and body fonts for the theme's heading (+mj-lt) and body (+mn-lt) fonts */
const fontX=(x,t)=>x.replace(/<a:rPr\b[^>]*[^\/]>[\s\S]*?<\/a:rPr>/g,w=>w.replace(/<a:latin typeface="([^"]*)"\/>/,(q,f)=>{f=f.replace(/&amp;/g,'&');const sz=+((w.match(/\bsz="(\d+)"/)||[])[1]||0),Hh=f===t.hf,Bb=f===t.bf;return Hh&&(!Bb||sz>=2400)?'<a:latin typeface="+mj-lt"/>':Bb?'<a:latin typeface="+mn-lt"/>':q}));
Px.themeParts=T=>{
 const dark=lum(T.A)<lum(T.fg);
 const S=dark?{dk1:T.A,lt1:T.fg,dk2:T.B,lt2:mix(T.fg,T.A,.2)}:{lt1:T.A,dk1:T.fg,lt2:T.B,dk2:mix(T.fg,T.A,.2)};
 const cs=(k,h)=>`<a:${k}><a:srgbClr val="${h}"/></a:${k}>`,DEF=['F59E0B','EF4444','8B5CF6','10B981'],PX=(()=>{try{const u=new Set([T.A,T.fg,T.B,T.ac,T.a2].map(x=>String(x).toUpperCase())),o=[];((window.sfColors&&sfColors.palette())||[]).forEach(c=>{const h=String(c).replace('#','').toUpperCase();if(/^[0-9A-F]{6}$/.test(h)&&!u.has(h)&&o.indexOf(h)<0)o.push(h)});return o}catch(e){return[]}})(),AC=[T.ac,T.a2].concat(DEF.map((d,i)=>PX[i]||d));
 const clr=`<a:clrScheme name="SlideBeta">`+cs('dk1',S.dk1)+cs('lt1',S.lt1)+cs('dk2',S.dk2)+cs('lt2',S.lt2)+AC.map((h,i)=>cs('accent'+(i+1),h)).join('')+cs('hlink',T.ac)+cs('folHlink',T.a2)+`</a:clrScheme>`;
 const m=new Map(),add=(h,s)=>{if(h&&!m.has(h))m.set(h,s)};
 add(T.A,'bg1');add(T.fg,'tx1');add(T.ac,'accent1');add(T.a2,'accent2');add(T.B,'bg2');AC.slice(2).forEach((h,i)=>add(h,'accent'+(i+3)));
 const cm=`<p:clrMap bg1="${dark?'dk1':'lt1'}" tx1="${dark?'lt1':'dk1'}" bg2="${dark?'dk2':'lt2'}" tx2="${dark?'lt2':'dk2'}" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>`;
 return{clr,m,cm,dark}};
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);const L=Px.thl.filter(Boolean);if(!L.length)return b;
 const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;
 const M=new Map(files),get=n=>dec.decode(M.get(n)),put=(n,s)=>M.set(n,enc.encode(s));
 /* the theme is the palette most slides use; slides with a different palette keep their literal colours */
 const cnt={};L.forEach(t=>cnt[key(t)]=(cnt[key(t)]||0)+1);const dk=Object.keys(cnt).sort((a,c)=>cnt[c]-cnt[a])[0],T=L.find(t=>key(t)===dk),P=Px.themeParts(T);
 if(M.has('ppt/theme/theme1.xml'))put('ppt/theme/theme1.xml',get('ppt/theme/theme1.xml').replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/,P.clr).replace(/<a:fontScheme name="[^"]*">[\s\S]*?<\/a:fontScheme>/,`<a:fontScheme name="SlideBeta"><a:majorFont><a:latin typeface="${esc(T.hf)}"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="${esc(T.bf)}"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>`));
 if(M.has('ppt/slideMasters/slideMaster1.xml'))put('ppt/slideMasters/slideMaster1.xml',get('ppt/slideMasters/slideMaster1.xml').replace(/<p:clrMap [^>]*\/>/,P.cm).replace('<p:cSld><p:spTree>','<p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>'));
 let any=false;
 for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const t=Px.thl[n-1];if(!t||key(t)!==dk)continue;
  const sx='ppt/slides/slide'+n+'.xml',rx='ppt/slides/_rels/slide'+n+'.xml.rels';put(sx,fontX(mapClr(get(sx),P.m),T));any=true;
  if(M.has(rx))(get(rx).match(/charts\/chart\d+\.xml/g)||[]).forEach(c=>{const cn='ppt/'+c;if(M.has(cn))put(cn,mapClr(get(cn),P.m).replace(/<a:latin typeface="[^"]*"\/>/g,'<a:latin typeface="+mn-lt"/>'))})}
 Px.thl=[];return zip([...M.entries()])};
const _ex=window.exportPptx;
window.exportPptx=async function(){Px.thl=[];return _ex.apply(this,arguments)};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Theme colours and fonts</td><td>The PowerPoint file carries your deck\u2019s colours and fonts as its theme. In PowerPoint: Design \u2192 Variants \u2192 Colors or Fonts recolours and re-fonts the text, shapes, backgrounds and graphs. Parts that are still a picture keep their colours, and slides that use a different theme from most of the deck keep their own colours</td></tr></table>');
}catch(err){console.warn('SlideBeta batch2 step 6',err)}})();
;
/* JS#162 id=sf-editable-b2-7 (L21862-21916) */
/* ---- Batch 2, step 7: icons and badges. Chevrons, triangles, hexagons and other clip-path shapes download as real PowerPoint freeform shapes (they used to become plain rectangles), and round dots and badges drawn with ::before / ::after (timeline dots and the like) become real circles and bars ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.slist||Px.b7)return;Px.b7=1;
const X=Px.x,E=X.E;
const splitTop=(s,ch)=>{const o=[];let d=0,c='';for(const k of s){if(k==='(')d++;if(k===')')d--;if(!d&&(ch===' '?/\s/.test(k):k===ch)){o.push(c);c=''}else c+=k}o.push(c);return o.map(x=>x.trim()).filter(Boolean)};
const ev=(s,L)=>{const inner=s.trim().replace(/^calc\(/,'').replace(/\)$/,'');let t=0,ok=false;inner.replace(/([+-])?\s*(-?[\d.]+)(%|px)?/g,(w,sg,n,u)=>{ok=true;let v=parseFloat(n)*(u==='%'?L/100:1);if(sg==='-')v=-v;t+=v;return w});return ok?t:NaN};
const poly=(v,W,H)=>{const m=(v||'').match(/^polygon\(([\s\S]*)\)$/);if(!m)return null;const a=splitTop(m[1],',');if(a.length&&/^(evenodd|nonzero)$/i.test(a[0]))a.shift();if(a.length<3||a.length>24)return null;
 const pts=[];for(const p of a){const q=splitTop(p,' ');if(q.length!==2)return null;const x=ev(q[0],W),y=ev(q[1],H);if(!isFinite(x)||!isFinite(y)||x<-1||y<-1||x>W+1||y>H+1)return null;pts.push([Math.max(0,Math.min(W,x)),Math.max(0,Math.min(H,y))])}return pts};
/* a real PowerPoint freeform: pick it and change fill, outline or "Edit Points" */
const mkPoly=(m,pts)=>id=>{const w=Math.round(m.w*E),h=Math.round(m.h*E),P=pts.map(([x,y])=>`<a:pt x="${Math.round(x*E)}" y="${Math.round(y*E)}"/>`);
 return`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Freeform ${id-599}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(m.x*E)}" y="${Math.round(m.y*E)}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${w}" h="${h}"><a:moveTo>${P[0]}</a:moveTo>${P.slice(1).map(p=>`<a:lnTo>${p}</a:lnTo>`).join('')}<a:close/></a:path></a:pathLst></a:custGeom>${X.fillX(m)}<a:ln><a:noFill/></a:ln></p:spPr></p:sp>`};
Px.t7={poly,mkPoly,ev};
const SIDES=['Top','Right','Bottom','Left'];
const meas=(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=h;host.appendChild(el);document.body.appendChild(host);
 const clips=[],ps=[];
 try{const R0=el.getBoundingClientRect(),all=[...el.querySelectorAll('*')];
  const chain=e=>{for(let a=e;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(s.transform!=='none'||s.display==='none'||+s.opacity<.99)return false}return true};
  all.forEach((e,i)=>{if(e.closest('svg,table,.chart,.imgslot'))return;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility!=='visible')return;
   /* clip-path polygons */
   const cp=cs.clipPath;if(cp&&cp.indexOf('polygon(')===0){const r=e.getBoundingClientRect();if(r.width>1&&r.height>1){const pts=poly(cp,r.width,r.height);if(pts)clips.push({i,pts})}}
   /* absolutely placed dots and bars drawn with ::before / ::after */
   ['before','after'].forEach(w=>{const q=getComputedStyle(e,'::'+w);
    if(q.position!=='absolute'||q.display==='none'||!/^(""|'')$/.test(q.content))return;
    if(q.transform!=='none'||q.filter!=='none'||q.boxShadow!=='none'||q.clipPath!=='none'||q.mixBlendMode!=='normal'||(q.maskImage&&q.maskImage!=='none')||q.visibility!=='visible')return;
    if(SIDES.some(k=>(parseFloat(q['border'+k+'Width'])||0)>0&&q['border'+k+'Style']!=='none'))return;
    const W=parseFloat(q.width),Hh=parseFloat(q.height),Lf=parseFloat(q.left),Tp=parseFloat(q.top);if(![W,Hh,Lf,Tp].every(isFinite)||W<1||Hh<1)return;
    const gr=X.grad(q.backgroundImage);if(q.backgroundImage!=='none'&&!gr)return;const c=X.col(q.backgroundColor);if(!c&&!gr)return;
    if(!chain(e))return;
    let cb=e;while(cb&&cb!==el&&getComputedStyle(cb).position==='static')cb=cb.parentElement;if(!cb)return;
    const cr=cb.getBoundingClientRect(),cc=getComputedStyle(cb),vx=cr.left+(parseFloat(cc.borderLeftWidth)||0)+Lf,vy=cr.top+(parseFloat(cc.borderTopWidth)||0)+Tp;
    for(let a=e;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(/hidden|clip|auto|scroll/.test(s.overflow)){const z=a.getBoundingClientRect();if(vx<z.left-1||vy<z.top-1||vx+W>z.right+1||vy+Hh>z.bottom+1)return}}
    const mn=Math.min(W,Hh),rv=['TopLeft','TopRight','BottomRight','BottomLeft'].map(k=>{const t=q['border'+k+'Radius'].split(' ')[0];return t.endsWith('%')?parseFloat(t)*mn/100:parseFloat(t)||0});
    if(Math.max(...rv)-Math.min(...rv)>.5)return;
    ps.push({i,w,m:{x:vx-R0.left,y:vy-R0.top,w:W,h:Hh,r:rv[0],c,g:gr,op:+q.opacity,bu:null,bs:[],sh:null,ln:false}})})});
 }finally{host.remove()}
 return{clips,ps}};
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string')return _shot.apply(this,arguments);
 let M7=null;try{M7=meas(h,th)}catch(e){console.warn('sfPx badges',e)}
 if(!M7||(!M7.clips.length&&!M7.ps.length))return _shot.apply(this,arguments);
 let h2=h;
 if(M7.ps.length){try{const t=document.createElement('template');t.innerHTML=h;const all=[...t.content.querySelectorAll('*')];
  M7.ps.forEach(p=>{const e=all[p.i];if(e)e.setAttribute(p.w==='before'?'data-sfb':'data-sfa','1')});
  /* the dot is drawn as a real shape, so the picture must not draw it as well (style goes last so element numbering stays the same) */
  h2=t.innerHTML+'<style>[data-sfb]::before{content:none!important}[data-sfa]::after{content:none!important}</style>'}catch(e){h2=h;M7.ps=[]}}
 const r=await _shot.call(this,h2,th,fi,keep,jpg);
 try{const L=Px.slist[Px.cur]=Px.slist[Px.cur]||[];
  M7.clips.forEach(c=>{const m=L.find(q=>q.i===c.i&&!q.mk);if(m)m.mk=mkPoly(m,c.pts)});
  M7.ps.forEach(p=>L.push(p.m))}catch(e){console.warn('sfPx badges add',e)}
 return r};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Icons and badges</td><td>Chevrons, triangles, hexagons, ribbons and other cut-corner shapes download as real PowerPoint freeform shapes (Shape Format \u2192 Edit Points), and timeline dots and small bars drawn as decorations become real circles and bars. Emoji icons stay editable text; drawn SVG icons keep their lines and circles as shapes where possible</td></tr></table>');
}catch(err){console.warn('SlideBeta batch2 step 7',err)}})();
;
/* JS#163 id=sf-editable-b2-8 (L21917-21982) */
/* ---- Batch 2, step 8: your animations carried into PowerPoint. Entrance, exit and emphasis effects (fade, fly, zoom, wipe, circle, diamond, pulse, spin, teeter) with your speed, easing and extra delay play on their own when the slide opens, in the same order as in SlideBeta; edit them in PowerPoint's Animations tab and Animation Pane ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.post||!Px.unzip||Px.b8)return;Px.b8=1;Px.anl=[];
const E=12700,enc=new TextEncoder(),dec=new TextDecoder();
/* ---- SlideBeta animation code -> PowerPoint effect ---- */
const EN={fd:'fade',fl:'fb',ftp:'ft',flf:'fl',frt:'fr',flt:'fb',drp:'ft',zm:'zin',zot:'zout',zrt:'zin',spn:'zin',fpx:'fade',fpy:'fade',bn:'zin',pop:'zin',rub:'zin',swg:'fade',shk:'fade',blr:'fade',glw:'fade',exh:'zin',exv:'zin',wp:'wl',wpr:'wr',wpd:'wt',wpu:'wb',crc:'circle',dia:'diamond',typ:'wl',su:'fb',sd:'ft',sl:'fl',sr:'fr',rol:'fl',skw:'fl',tlt:'fb',foc:'zout',unf:'wt',crn:'zin',crb:'zin',ela:'zin',bnl:'fl',trk:'fade',blk:'fade',cvh:'fade',cvv:'fade'};
const EX={xfd:'fade',xzm:'zin',xfu:'ft',xfw:'fb',xfl:'fl',xfr:'fr',xsp:'zin',xbl:'fade',xwp:'wl',xcr:'circle',xdr:'fb'};
const EM={epl:'sc',ehb:'sc',egrw:'sc',etd:'sc',efl:'sc',ehue:'sc',eglp:'sc',eshn:'sc',eflp:'sc',ewb:'te',eswg:'te',evib:'te',ejl:'te',ebn:'te',eli:'te',espn:'sp'};
const kindOf=c=>EM[c]?['emph',EM[c]]:EX[c]?['exit',EX[c]]:['entr',EN[c]||'fade'];
const T=s=>`<p:tgtEl><p:spTgt spid="${s}"/></p:tgtEl>`;
const V=v=>typeof v==='number'?`<p:fltVal val="${v}"/>`:`<p:strVal val="${v}"/>`;
const setV=(s,v,d,n)=>`<p:set><p:cBhvr><p:cTn id="${n()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${d}"/></p:stCondLst></p:cTn>${T(s)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="${v}"/></p:to></p:set>`;
const aEff=(s,f,tr,d,ac,n)=>`<p:animEffect transition="${tr}" filter="${f}"><p:cBhvr><p:cTn id="${n()}" dur="${d}"${ac}/>${T(s)}</p:cBhvr></p:animEffect>`;
const an=(s,at,a,b,d,ac,n)=>`<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="${n()}" dur="${d}" fill="hold"${ac}/>${T(s)}<p:attrNameLst><p:attrName>${at}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val>${V(a)}</p:val></p:tav><p:tav tm="100000"><p:val>${V(b)}</p:val></p:tav></p:tavLst></p:anim>`;
const FLY={fb:[4,'#ppt_x','#ppt_x','1+#ppt_h/2','#ppt_y'],ft:[1,'#ppt_x','#ppt_x','0-#ppt_h/2','#ppt_y'],fl:[8,'0-#ppt_w/2','#ppt_x','#ppt_y','#ppt_y'],fr:[2,'1+#ppt_w/2','#ppt_x','#ppt_y','#ppt_y']};
const WIPE={wl:[8,'wipe(left)'],wr:[2,'wipe(right)'],wt:[1,'wipe(up)'],wb:[4,'wipe(down)']};
/* one effect on one shape: returns [presetID, subtype, inner XML] */
const body=(cls,k,s,d,ac,n)=>{const out=cls==='exit',tr=out?'out':'in',ds=Math.round(d);
 const fin=out?setV(s,'hidden',ds,n):'',st=out?'':setV(s,'visible',0,n);
 if(cls==='emph'){
  if(k==='sp')return[8,0,`<p:animRot by="21600000"><p:cBhvr><p:cTn id="${n()}" dur="${ds}" fill="hold"${ac}/>${T(s)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>`];
  if(k==='te')return[32,0,`<p:animRot by="300000"><p:cBhvr><p:cTn id="${n()}" dur="${Math.max(60,Math.round(ds/8))}" autoRev="1" repeatCount="4000" fill="hold"/>${T(s)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>`];
  return[6,0,`<p:animScale><p:cBhvr><p:cTn id="${n()}" dur="${ds}" autoRev="1" fill="hold"${ac}/>${T(s)}</p:cBhvr><p:by x="120000" y="120000"/></p:animScale>`]}
 if(FLY[k]){const f=FLY[k];const x0=out?f[2]:f[1],x1=out?f[1]:f[2],y0=out?f[4]:f[3],y1=out?f[3]:f[4];return[2,f[0],st+an(s,'ppt_x',x0,x1,ds,ac,n)+an(s,'ppt_y',y0,y1,ds,ac,n)+fin]}
 if(WIPE[k])return[22,WIPE[k][0],st+aEff(s,WIPE[k][1],tr,ds,ac,n)+fin];
 if(k==='circle')return[6,16,st+aEff(s,'circle('+tr+')',tr,ds,ac,n)+fin];
 if(k==='diamond')return[8,16,st+aEff(s,'diamond('+tr+')',tr,ds,ac,n)+fin];
 if(k==='zin'||k==='zout'){const w=k==='zin'?(out?['#ppt_w',0]:[0,'#ppt_w']):(out?['#ppt_w','5*#ppt_w']:['5*#ppt_w','#ppt_w']),h=k==='zin'?(out?['#ppt_h',0]:[0,'#ppt_h']):(out?['#ppt_h','5*#ppt_h']:['5*#ppt_h','#ppt_h']);
  return[53,k==='zin'?16:528,st+an(s,'ppt_w',w[0],w[1],ds,ac,n)+an(s,'ppt_h',h[0],h[1],ds,ac,n)+aEff(s,'fade',tr,ds,'',n)+fin]}
 return[10,0,st+aEff(s,'fade',tr,ds,ac,n)+fin]};
const accel=e=>e==='ease-in'?' accel="100000"':e==='ease-out'?' decel="100000"':e==='ease-in-out'?' accel="50000" decel="50000"':'';
/* ---- build the <p:timing> block for one slide ---- */
Px.timing=(effs,bld)=>{let c=4;const n=()=>++c;
 effs.sort((a,b)=>a.delay-b.delay);
 const parts=effs.map((f,i)=>{const[cls,k]=kindOf(f.an),ac=accel(f.ae),d=Math.max(50,Math.round(f.dur*1000));const grp=f.text?' grpId="0"':'';
  const id=n(),[pid,sub,inner]=body(cls,k,f.spid,d,ac,n);
  return`<p:par><p:cTn id="${id}" presetID="${pid}" presetClass="${cls}" presetSubtype="${sub}" fill="hold"${grp} nodeType="${i?'withEffect':'afterEffect'}"><p:stCondLst><p:cond delay="${Math.round(f.delay*1000)}"/></p:stCondLst><p:childTnLst>${inner}</p:childTnLst></p:cTn></p:par>`}).join('');
 const bl=[...new Set(effs.filter(f=>f.text).map(f=>f.spid))].map(s=>`<p:bldP spid="${s}" grpId="0"/>`).join('');
 return`<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst><p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst><p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${parts}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>${bl?`<p:bldLst>${bl}</p:bldLst>`:''}</p:timing>`};
/* ---- which PowerPoint objects belong to which animated block ---- */
Px.animTargets=(xml,A)=>{const O=[...xml.matchAll(/<p:(sp|cxnSp|pic|graphicFrame)>([\s\S]*?)<\/p:\1>/g)].map(m=>{const id=+((m[2].match(/<p:cNvPr id="(\d+)"/)||[])[1]),o=m[2].match(/<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/);if(!id||!o)return null;
  const w=+o[3]/E,h=+o[4]/E;if(m[1]==='pic'&&w>=950&&h>=530)return null;return{id,cx:+o[1]/E+w/2,cy:+o[2]/E+h/2,text:m[1]==='sp'&&/<p:txBody>/.test(m[2])&&/<a:t>/.test(m[2])}}).filter(Boolean);
 const effs=[];O.forEach(o=>{let best=null;A.forEach(a=>{if(o.cx>=a.x-3&&o.cx<=a.x+a.w+3&&o.cy>=a.y-3&&o.cy<=a.y+a.h+3&&(!best||a.w*a.h<best.w*best.h))best=a});
  if(best)effs.push({spid:o.id,text:o.text,an:best.an,ae:best.ae,dur:best.ad,delay:.3+best.ay+best.k*.4})});
 return effs};
/* ---- remember each slide's animated blocks while the exporter draws it ---- */
const meas=(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=h;host.appendChild(el);document.body.appendChild(host);
 try{const R0=el.getBoundingClientRect();return[...el.querySelectorAll('[data-an]')].map((e,k)=>{const r=e.getBoundingClientRect(),d=e.dataset;return{k,an:d.an,ad:parseFloat(d.ad)||.6,ae:d.ae||'',ay:parseFloat(d.ay)||0,x:r.left-R0.left,y:r.top-R0.top,w:r.width,h:r.height}}).filter(a=>a.an&&a.w>1&&a.h>1)}finally{host.remove()}};
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(Px.on&&typeof h==='string'&&h.indexOf('data-an')>=0){try{Px.anl[Px.cur]=meas(h,th)}catch(e){console.warn('sfPx anim',e)}}
 return _shot.apply(this,arguments)};
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);if(!Px.anl.some(a=>a&&a.length))return b;
 const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);let any=false;
 for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const A=Px.anl[n-1];if(!A||!A.length)continue;
  const sx='ppt/slides/slide'+n+'.xml';let x=dec.decode(M.get(sx));if(x.indexOf('<p:timing')>=0||x.indexOf('</p:sld>')<0)continue;
  const effs=Px.animTargets(x,A);if(!effs.length)continue;
  M.set(sx,enc.encode(x.replace('</p:sld>',Px.timing(effs)+'</p:sld>')));any=true}
 Px.anl=[];return any?zip([...M.entries()]):b};
const _ex=window.exportPptx;
window.exportPptx=async function(){Px.anl=[];return _ex.apply(this,arguments)};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Animations in PowerPoint</td><td>Animations you set (fade, fly, zoom, wipe, circle, diamond, exits, pulse, spin, wobble) download as real PowerPoint animations that start by themselves when the slide opens, one after another, with your speed, easing and delay. Edit them in PowerPoint: Animations tab \u2192 Animation Pane. They move the editable text, shapes, graphs, tables and photos inside the block; parts of a block that are still part of the slide picture stay still. Bounce, rubber band, flip and similar effects become the closest PowerPoint effect (zoom or fade)</td></tr></table>');
}catch(err){console.warn('SlideBeta batch2 step 8',err)}})();
;
/* JS#164 id=sf-editable-b2-9 (L21983-22096) */
/* ---- Batch 2, step 9: shapes grouped and named, with alt text. Every object in the PowerPoint file gets a meaningful name (Title: ..., Card 2, Divider, Pie chart: Revenue, Photo ...) so the Selection Pane (Home > Arrange > Selection Pane) reads clearly; each card, box or panel is grouped with the text and shapes sitting on it, so it moves and resizes as one; graphs, tables and photos carry alt text for screen readers, and purely decorative shapes are marked decorative ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.post||!Px.unzip||!Px.b8||Px.b9)return;Px.b9=1;
const E=12700,enc=new TextEncoder(),dec=new TextDecoder();
const NP='http://schemas.openxmlformats.org/presentationml/2006/main',NA='http://schemas.openxmlformats.org/drawingml/2006/main',NC='http://schemas.openxmlformats.org/drawingml/2006/chart';
const DECO='<a:extLst xmlns:a="'+NA+'"><a:ext uri="{C183D7F6-B498-43B3-948B-1728B52AA6E4}"><adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst>';
const cut=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s};
const P=(s,t)=>new DOMParser().parseFromString(s,'application/xml');
const q=(n,ns,t)=>[...n.getElementsByTagNameNS(ns,t)];
/* ---- read a graph's own XML so its alt text can state the numbers ---- */
Px.chartInfo=cx=>{try{const d=P(cx),pa=q(d,NC,'plotArea')[0];if(!pa)return null;
 const ch=[...pa.children].find(n=>/Chart$/.test(n.localName));if(!ch)return null;const k=ch.localName;
 const bd=q(ch,NC,'barDir')[0],gp=q(ch,NC,'grouping')[0],stk=gp&&/stacked/i.test(gp.getAttribute('val')||'');
 const type=({pieChart:'Pie chart',doughnutChart:'Donut chart',lineChart:'Line graph',areaChart:'Area graph',radarChart:'Radar chart',barChart:(bd&&bd.getAttribute('val')==='bar'?'Horizontal bar graph':'Column graph')+(stk?' (stacked)':''),scatterChart:'Scatter graph',bubbleChart:'Bubble graph'})[k]||'Graph';
 const vals=n=>q(n,NC,'v').map(v=>v.textContent);
 const ser=q(ch,NC,'ser').map(s=>{const tx=q(s,NC,'tx')[0],ct=q(s,NC,'cat')[0],vl=q(s,NC,'val')[0];return{name:tx?vals(tx).join(' '):'',cats:ct?vals(ct):[],vals:vl?vals(vl):[]}});
 return{type,ser}}catch(e){return null}};
const chartText=ci=>{if(!ci||!ci.ser.length)return{name:'Graph',alt:'Graph'};const s0=ci.ser[0],nm=s0.name&&s0.name!=='Value'?ci.type+': '+cut(s0.name,28):ci.type;
 const lim=8,one=ci.ser.length===1;let body;
 if(one)body=s0.cats.slice(0,lim).map((c,i)=>c+' '+(s0.vals[i]==null?'':s0.vals[i])).join(', ')+(s0.cats.length>lim?', and '+(s0.cats.length-lim)+' more':'');
 else body=ci.ser.slice(0,4).map(s=>(s.name||'Series')+': '+s.vals.slice(0,lim).join(', ')).join('; ')+(s0.cats.length?'. Categories: '+s0.cats.slice(0,lim).join(', '):'');
 return{name:nm,alt:ci.type+(s0.name&&s0.name!=='Value'?' of '+s0.name:'')+'. '+body+'.'}};
/* ---- organise one slide's XML ---- */
Px.organize=(xml,chartOf,n)=>{
 const doc=P(xml);if(doc.getElementsByTagName('parsererror').length)return xml;
 const tree=q(doc,NP,'spTree')[0];if(!tree)return xml;
 const OBJ=['sp','pic','cxnSp','graphicFrame'];
 const kids=[...tree.children].filter(c=>OBJ.includes(c.localName));if(!kids.length)return xml;
 const anim=new Set(q(doc,NP,'spTgt').map(e=>+e.getAttribute('spid')));
 let maxId=0;q(doc,NP,'cNvPr').forEach(c=>{maxId=Math.max(maxId,+c.getAttribute('id')||0)});
 const rectOf=o=>{const xf=q(o,NA,'xfrm')[0]||q(o,NP,'xfrm')[0];if(!xf)return null;const of=q(xf,NA,'off')[0],ex=q(xf,NA,'ext')[0];if(!of||!ex)return null;
  return{x:+of.getAttribute('x')/E,y:+of.getAttribute('y')/E,w:+ex.getAttribute('cx')/E,h:+ex.getAttribute('cy')/E}};
 const ser=new XMLSerializer(),effOf=new Map();
 q(doc,NP,'par').filter(p=>p.firstElementChild&&p.firstElementChild.localName==='cTn'&&p.firstElementChild.hasAttribute('presetID')).forEach(p=>{const t=q(p,NP,'spTgt')[0];if(t)effOf.set(+t.getAttribute('spid'),p)});
 const sig=p=>ser.serializeToString(p).replace(/ id="\d+"/g,'').replace(/spid="\d+"/g,'spid="0"').replace(/ nodeType="\w+"/,'').replace(/ grpId="\d+"/,'');
 const info=new Map();
 kids.forEach(o=>{const c=q(o,NP,'cNvPr')[0],r=rectOf(o);if(!c||!r)return;
  const t=q(o,NA,'t').map(x=>x.textContent).join(' ').replace(/\s+/g,' ').trim(),sz=Math.max(0,...q(o,NA,'rPr').map(x=>+x.getAttribute('sz')||0));
  const pg=q(o,NA,'prstGeom')[0],cg=q(o,NA,'custGeom')[0],gd=q(o,NA,'gd')[0];
  let kind=o.localName;if(kind==='graphicFrame')kind=q(o,NA,'tbl').length?'table':q(o,NA,'graphicData').some(g=>/chart$/.test(g.getAttribute('uri')||''))?'chart':'frame';
  else if(kind==='sp'&&t)kind='text';
  info.set(o,{rot:!!(q(o,NA,'xfrm')[0]&&q(o,NA,'xfrm')[0].getAttribute('rot')),c,r,t,sz,kind,geom:pg?pg.getAttribute('prst'):cg?'custGeom':'',adj:gd?+((gd.getAttribute('fmla')||'').replace(/\D/g,''))||0:0,id:+c.getAttribute('id')})});
 const bg=kids.find(o=>{const i=info.get(o);return i&&i.kind==='pic'&&i.r.w>=950&&i.r.h>=530});
 const vis=kids.filter(o=>info.has(o));
 /* ---- grouping: a card/panel + everything whose centre sits on it ---- */
 const SA=960*540,isBox=o=>{const i=info.get(o);return i.kind==='sp'&&!i.rot&&(i.geom==='rect'||i.geom==='roundRect')&&i.r.w>=60&&i.r.h>=14&&i.r.w*i.r.h<SA*.85};
 const boxes=vis.filter(o=>o!==bg&&isBox(o));
 const area=o=>info.get(o).r.w*info.get(o).r.h,ctr=o=>{const r=info.get(o).r;return[r.x+r.w/2,r.y+r.h/2]};
 const inside=(p,o)=>{const r=info.get(o).r;return p[0]>=r.x-1&&p[0]<=r.x+r.w+1&&p[1]>=r.y-1&&p[1]<=r.y+r.h+1};
 const mem=new Map(boxes.map(b=>[b,[]]));
 vis.forEach(o=>{const i=info.get(o);if(o===bg||boxes.includes(o)||i.kind==='table'||i.kind==='chart'||i.kind==='frame')return;
  let best=null;boxes.forEach(b=>{if(inside(ctr(o),b)&&(!best||area(b)<area(best)))best=b});if(best)mem.get(best).push(o)});
 /* a box nested inside a bigger box is not folded into it; it forms its own group */
 const gIds=new Map(),made=[];
 const live=()=>[...tree.children].filter(c=>OBJ.includes(c.localName)||c.localName==='grpSp');
 const rectNow=o=>info.has(o)?info.get(o).r:gb.get(o);const gb=new Map();
 const hit=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>6&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>6;
 boxes.sort((a,b)=>area(a)-area(b)).forEach(b=>{
  const m=mem.get(b);if(!m.length)return;
  const set=[b,...m],ids=set.map(o=>info.get(o).id),ae=ids.filter(i=>effOf.has(i));
  /* an animated card moves into a group only when every part of it has the very same effect, so the group can carry that one effect */
  if(ae.length&&(ae.length!==ids.length||new Set(ae.map(i=>sig(effOf.get(i)))).size>1))return;
  const L=live(),idx=o=>L.indexOf(o),zs=set.map(idx);if(zs.some(z=>z<0))return;
  const lo=Math.min(...zs),hi=Math.max(...zs);
  for(let z=lo+1;z<hi;z++){const O=L[z];if(set.includes(O))continue;const ro=rectNow(O);if(!ro)continue;
   if(set.some(s=>idx(s)>z&&hit(ro,info.get(s).r)))return}
  const bx=set.map(o=>info.get(o).r),x0=Math.min(...bx.map(r=>r.x)),y0=Math.min(...bx.map(r=>r.y)),x1=Math.max(...bx.map(r=>r.x+r.w)),y1=Math.max(...bx.map(r=>r.y+r.h));
  const txt=m.map(o=>info.get(o)).filter(i=>i.t).sort((a,b)=>b.sz-a.sz||a.r.y-b.r.y)[0];
  made.push({set,x0,y0,x1,y1,label:txt?cut(txt.t,26):''});
  const id=++maxId,g=doc.importNode(P(`<p:grpSp xmlns:p="${NP}" xmlns:a="${NA}"><p:nvGrpSpPr><p:cNvPr id="${id}" name="Card"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="${Math.round(x0*E)}" y="${Math.round(y0*E)}"/><a:ext cx="${Math.round((x1-x0)*E)}" cy="${Math.round((y1-y0)*E)}"/><a:chOff x="${Math.round(x0*E)}" y="${Math.round(y0*E)}"/><a:chExt cx="${Math.round((x1-x0)*E)}" cy="${Math.round((y1-y0)*E)}"/></a:xfrm></p:grpSpPr></p:grpSp>`).documentElement,true);
  g.removeAttribute('xmlns:p');g.removeAttribute('xmlns:a');
  const first=set.slice().sort((a,c)=>idx(a)-idx(c));tree.insertBefore(g,first[0]);first.forEach(o=>g.appendChild(o));
  if(ae.length){const ps=ids.map(i=>effOf.get(i)).sort((a,c)=>(a.compareDocumentPosition(c)&4)?-1:1),keep=ps[0];
   q(keep,NP,'spTgt').forEach(t=>t.setAttribute('spid',id));keep.firstElementChild.removeAttribute('grpId');
   ps.slice(1).forEach(p=>p.parentNode.removeChild(p));
   q(doc,NP,'bldP').filter(e=>ids.includes(+e.getAttribute('spid'))).forEach(e=>{const l=e.parentNode;l.removeChild(e);if(!l.children.length)l.parentNode.removeChild(l)});
   ids.forEach(i=>effOf.delete(i));effOf.set(id,keep)}
  gb.set(g,{x:x0,y:y0,w:x1-x0,h:y1-y0});gIds.set(g,made[made.length-1])});
 /* ---- names, alt text, decorative marks ---- */
 const cnt={};const nx=l=>(cnt[l]=(cnt[l]||0)+1);
 const txtBoxes=vis.filter(o=>info.get(o).kind==='text');const bigSz=Math.max(0,...txtBoxes.map(o=>info.get(o).sz));
 const titleBox=bigSz>=1800?txtBoxes.filter(o=>info.get(o).sz===bigSz).sort((a,b)=>info.get(a).r.y-info.get(b).r.y)[0]:null;
 const hasKids=new Set();[...gIds.values()].forEach(g=>g.set.forEach(o=>hasKids.add(o)));
 const deco=c=>{if(!c.getElementsByTagNameNS(NA,'extLst').length)c.appendChild(doc.importNode(P(DECO).documentElement,true));c.removeAttribute('descr')};
 const label=(o,i)=>{const{r,geom,adj}=i,mn=Math.min(r.w,r.h),mx=Math.max(r.w,r.h);
  if(i.rot)return mn<=24?'Rotated bar':'Rotated shape';
  if(i.kind==='cxnSp')return mn<3?'Divider':'Line';
  if(geom==='ellipse')return Math.abs(r.w-r.h)<=2?(mx<=18?'Dot':'Circle'):'Oval';
  if(geom==='custGeom')return mx<=90?'Icon':'Freeform';
  if(geom==='rect'||geom==='roundRect'){if(mn<=12&&mx>=mn*3)return'Bar';if(geom==='roundRect'&&r.h<=46&&r.w>=r.h*1.5&&adj>=35000)return'Pill';return hasKids.has(o)?(r.h<=30&&r.w>=r.h*6?'Row':'Card'):'Box'}
  return'Shape'};
 vis.forEach(o=>{const i=info.get(o),c=i.c;
  if(o===bg){c.setAttribute('name','Slide '+n+' picture');return}
  if(i.kind==='text'){c.setAttribute('name',(o===titleBox?'Title: ':'Text: ')+cut(i.t,32));return}
  if(i.kind==='pic'){c.setAttribute('name','Photo '+nx('Photo'));return}
  if(i.kind==='table'){const rows=q(o,NA,'tr'),cols=q(o,NA,'gridCol').length,hd=rows[0]?q(rows[0],NA,'t').map(t=>t.textContent).filter(Boolean):[];
   c.setAttribute('name','Table '+nx('Table')+(hd[0]?': '+cut(hd.join(' / '),30):''));c.setAttribute('descr','Table with '+rows.length+' rows and '+cols+' columns'+(hd.length?'. Header row: '+hd.join(', '):'')+'.');return}
  if(i.kind==='chart'){const rid=(q(o,NC,'chart')[0]||{getAttribute(){}}).getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'),cx=chartOf(rid),ct=chartText(cx?Px.chartInfo(cx):null);
   c.setAttribute('name',ct.name);c.setAttribute('descr',ct.alt);return}
  if(i.kind==='sp'||i.kind==='cxnSp'){const l=label(o,i);c.setAttribute('name',l+' '+nx(l));deco(c)}});
 for(const [g,m] of gIds){const c=q(g,NP,'cNvPr')[0];c.setAttribute('name',(m.label?'Card: '+m.label:'Group '+nx('Group')))}
 const out=new XMLSerializer().serializeToString(doc);
 return(/^<\?xml/.test(xml)&&!/^<\?xml/.test(out)?xml.slice(0,xml.indexOf('?>')+2)+'\n':'')+out};
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);
 const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);let any=false;
 for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const sx='ppt/slides/slide'+n+'.xml',rx='ppt/slides/_rels/slide'+n+'.xml.rels',rels=M.has(rx)?dec.decode(M.get(rx)):'';
  const chartOf=rid=>{if(!rid)return null;const m=rels.match(new RegExp('<Relationship [^>]*Id="'+rid+'"[^>]*>')),t=m&&(m[0].match(/Target="([^"]+)"/)||[])[1];if(!t)return null;const f=M.get('ppt/'+t.replace(/^\.\.\//,''));return f?dec.decode(f):null};
  try{const x=dec.decode(M.get(sx)),y=Px.organize(x,chartOf,n);if(y!==x){M.set(sx,enc.encode(y));any=true}}catch(e){console.warn('sfPx organize slide '+n,e)}}
 return any?zip([...M.entries()]):b};
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<table><tr><td>Names, groups and alt text in PowerPoint</td><td>Everything in the PowerPoint download has a readable name (Title: …, Card 2, Divider, Pie chart: Revenue, Photo 1) so the Selection Pane (Home \u2192 Arrange \u2192 Selection Pane) is easy to follow. Each card or panel is grouped with the text and shapes on it, so one drag or resize moves it all (click twice to pick a single item inside; Shape Format \u2192 Ungroup to split it). Cards that have an animation stay ungrouped so their effect keeps working. Graphs, tables and photos carry alt text (graphs list their numbers) for screen readers, and shapes that are only decoration are marked decorative</td></tr></table>');
}catch(err){console.warn('SlideBeta batch2 step 9',err)}})();
;
/* JS#165 id=sf-editable-b2-10 (L22097-22108) */
/* ---- Batch 2, step 10: final check. The Help panel now has one summary of what is editable in the PowerPoint download and what stays part of the slide picture ---- */
(()=>{try{
if(window.sfPx&&window.sfPx.b10)return;if(window.sfPx)window.sfPx.b10=1;
const hp=document.querySelector('#hlp');if(!hp)return;
hp.insertAdjacentHTML('beforeend','<h4>PowerPoint download: what you can edit</h4><table>'
+'<tr><td>Editable in PowerPoint</td><td>Text (click and type) \u00b7 graphs of every kind, with their numbers, labels and colours (Chart Design \u2192 Edit Data) \u00b7 tables \u00b7 photos (replace, crop, resize) \u00b7 cards, boxes, pills, bars, circles, dividers and lines, with solid or gradient fills, transparency and soft shadows \u00b7 progress bars and rings \u00b7 icons and badges drawn as shapes \u00b7 the slide background (Design \u2192 Format Background) \u00b7 theme colours and fonts (Design \u2192 Variants) \u00b7 animations (Animations tab) \u00b7 speaker notes and slide transitions</td></tr>'
+'<tr><td>Organised for you</td><td>Every object has a readable name (Selection Pane), each card is grouped with what sits on it, graphs, tables and photos have alt text, and purely decorative shapes are marked decorative</td></tr>'
+'<tr><td>Stays part of the slide picture</td><td>Anything PowerPoint cannot draw the same way: blur and glow effects, blend modes, filters,. It looks exactly the same, but is not clickable. If you need it editable, rebuild that part with a plain card, text box or graph in SlideBeta before downloading</td></tr>'
+'</table>')
}catch(err){console.warn('SlideBeta batch2 step 10',err)}})();
;
/* JS#166 id=sf-editable-b3-1 (L22109-22111) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-1]'))hp.insertAdjacentHTML('beforeend','<table data-b3-1><tr><td>Tilted, skewed and scaled blocks in PowerPoint</td><td>Tilted cards, sticky notes, ribbons and badges (with their text), vertical labels, skewed bands and parallelograms download as real PowerPoint shapes and text boxes that keep their angle, colour, gradient, transparency, shadow and border. A tilted card is grouped with the text on it: drag its round handle to rotate it, or set the angle in Shape Format \u2192 Size. Vertical text keeps its direction (Shape Format \u2192 Text Options \u2192 Text direction). Text in zoomed or scaled layouts now keeps its true size. Letters inside a skewed block stay straight (PowerPoint cannot slant text), and tilted blocks that hold pictures, graphs or tables stay part of the slide picture</td></tr></table>')}catch(e){console.warn('b3-1',e)}})();
;
/* JS#167 id=sf-editable-b3-1b (L22111-22244) */
/* ---- Batch 3, step 1: rotated and skewed blocks. Tilted cards, sticky notes, ribbons and badges (with their text), vertical labels, skewed bands, parallelograms and scaled blocks download as real PowerPoint shapes and text boxes that keep their angle ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||Px.b3r)return;
if(typeof tb!=='function'||typeof runsOf!=='function'||typeof INL==='undefined'||typeof zip!=='function'||!Px.unzip){console.warn('b3-1b: exporter parts missing');return}
Px.b3r=1;Px.rl=[];
const X=Px.x,E=12700,enc=new TextEncoder(),dec=new TextDecoder();
const MEDIA=/^(svg|img|canvas|video|iframe|table|object)$/i,SKIP='svg,table,.chart,.imgslot';
const ang=v=>{const m=String(v).match(/^(-?[\d.]+(?:e[+-]?\d+)?)(deg|rad|turn|grad)$/i);if(!m)return null;const n=parseFloat(m[1]),u=m[2].toLowerCase();return u==='deg'?n:u==='rad'?n*180/Math.PI:u==='turn'?n*360:n*.9};
/* the linear part of everything that moves an element: rotate, scale, then transform (translation does not matter: the centre is read from the page) */
const own=cs=>{let m=new DOMMatrix();
 if(cs.rotate&&cs.rotate!=='none'){const p=cs.rotate.split(/\s+/);let a=null;if(p.length===1)a=ang(p[0]);else if(p.length===4&&+p[0]===0&&+p[1]===0&&+p[2]!==0)a=ang(p[3])*Math.sign(+p[2]);if(a!=null)m=m.rotate(a)}
 if(cs.scale&&cs.scale!=='none'){const p=cs.scale.split(/\s+/).map(Number);if(p.every(isFinite))m=m.scale(p[0],p.length>1?p[1]:p[0])}
 if(cs.transform&&cs.transform!=='none'){try{m=m.multiply(new DOMMatrix(cs.transform))}catch(e){}}
 return m};
const vertOf=e=>{const c=getComputedStyle(e),w=c.writingMode||'';if(!/^(vertical|sideways)/.test(w))return null;return c.textOrientation==='upright'?'wordArtVert':w==='sideways-lr'?'vert270':'vert'};
const isId=m=>Math.abs(m.a-1)<1e-3&&Math.abs(m.d-1)<1e-3&&Math.abs(m.b)<1e-3&&Math.abs(m.c)<1e-3;
const one=v=>X.shadow(v);
const pseudo=e=>['::before','::after'].some(p=>{const s=getComputedStyle(e,p);return s.content!=='none'&&s.content!=='normal'&&s.display!=='none'});
const PL=h=>typeof plain==='function'?plain(h):String(h);
/* read one slide: which text boxes and blocks sit inside a tilted, skewed or scaled parent, and where they really are */
const study=(h,th)=>{
 const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';
 const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=PL(h);host.appendChild(el);document.body.appendChild(host);
 const out={texts:[],shapes:[],conv:[],any:false};
 try{
  const R0=el.getBoundingClientRect(),all=[...el.querySelectorAll('*')],Lm=new Map(),Zm=new Map();
  /* CSS zoom (used by the fit-to-slide wrapper and the mini slides) changes the real text size without changing the number the page reports */
  const walk=(e,pm,pz)=>{const cs=getComputedStyle(e),m=pm.multiply(own(cs)),z=pz*(parseFloat(cs.zoom)||1);Lm.set(e,m);Zm.set(e,z);[...e.children].forEach(c=>walk(c,m,z))};[...el.children].forEach(c=>walk(c,new DOMMatrix(),1));
  const zoomed=e=>Math.abs((Zm.get(e)||1)-1)>.001;
  const isT=e=>{const m=Lm.get(e);return !!m&&!isId(m)};
  if(!all.some(e=>isT(e)||vertOf(e)||zoomed(e)))return out;
  /* text boxes, found the same way the exporter finds them */
  const boxes=[],scan=e=>{if(e.tagName==='svg'||e.tagName==='STYLE'||!e.textContent.trim())return;if(window.sfT8&&window.sfT8.col&&window.sfT8.col(e)){boxes.push(e);return}if([...e.querySelectorAll('*')].every(x=>INL.test(x.tagName))){boxes.push(e);return}[...e.children].forEach(scan)};scan(el);
  const tbx=boxes.filter(b=>(isT(b)||vertOf(b)||zoomed(b))&&!b.closest(SKIP));
  /* blocks with their own colour, gradient, border or shadow */
  /* a plain tilted decoration (no text, no children, only 'transform: rotate') is already drawn well by the earlier shape step: leave it there */
  const pureRot=m=>Math.abs(m.a*m.a+m.b*m.b-1)<.02&&Math.abs(m.c*m.c+m.d*m.d-1)<.02&&Math.abs(m.a*m.c+m.b*m.d)<.02&&m.a*m.d-m.b*m.c>.95;
  const plainTilt=e=>{const cs=getComputedStyle(e);if((cs.rotate&&cs.rotate!=='none')||(cs.scale&&cs.scale!=='none')||cs.transform==='none')return false;if(e.children.length||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return false;
   try{if(!pureRot(new DOMMatrix(cs.transform)))return false}catch(x){return false}
   for(let a=e.parentElement;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(s.transform!=='none'||(s.rotate&&s.rotate!=='none')||(s.scale&&s.scale!=='none'))return false}return true};
  const selfS=e=>{if(e.closest(SKIP)||MEDIA.test(e.tagName)||!isT(e)||plainTilt(e))return null;const cs=getComputedStyle(e);
   const c=X.col(cs.backgroundColor),SD=['Top','Right','Bottom','Left'].map(k=>{const w=parseFloat(cs['border'+k+'Width'])||0,st=cs['border'+k+'Style'];return{w:st==='none'?0:w,st,c:X.col(cs['border'+k+'Color'])}}),act=SD.filter(q=>q.w>0),gr=X.grad(cs.backgroundImage),sh=one(cs.boxShadow);
   if(!c&&!act.length&&!gr)return null;if(cs.backgroundImage!=='none'&&!gr)return null;if(cs.boxShadow!=='none'&&!sh)return null;
   if(act.length&&(act.length!==4||act.some(q=>!q.c||q.w!==act[0].w||q.st!==act[0].st||q.c.h!==act[0].c.h||q.c.a!==act[0].c.a||!/^(solid|dashed|dotted)$/.test(q.st))))return null;
   if(cs.filter!=='none'||(cs.backdropFilter&&cs.backdropFilter!=='none')||cs.mixBlendMode!=='normal'||cs.visibility!=='visible'||pseudo(e))return null;
   for(let a=e.parentElement;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(+s.opacity<1||s.display==='none')return null;if(/hidden|clip|auto|scroll/.test(s.overflow)){const q=a.getBoundingClientRect();if(!(q.width>=912&&q.height>=513))return null}}
   const rs=['TopLeft','TopRight','BottomRight','BottomLeft'].map(k=>cs['border'+k+'Radius'].split(' ')[0]);
   return{e,c,bu:act.length?{w:act[0].w,c:act[0].c,st:act[0].st}:null,g:gr,sh,op:+cs.opacity,rs}};
  const vis=e=>{const cs=getComputedStyle(e),bw=['Top','Right','Bottom','Left'].some(s=>(parseFloat(cs['border'+s+'Width'])||0)>0&&cs['border'+s+'Style']!=='none');return MEDIA.test(e.tagName)||e.classList.contains('chart')||e.classList.contains('imgslot')||bw||cs.boxShadow!=='none'||cs.backgroundImage!=='none'||cs.filter!=='none'||!!X.col(cs.backgroundColor)||pseudo(e)};
  const info=new Map();all.forEach(e=>{const s=selfS(e);if(s)info.set(e,s)});
  const memo=new Map(),clean=e=>{if(memo.has(e))return memo.get(e);const ok=info.has(e)||plainTilt(e)||(!vis(e)&&[...e.children].every(clean));memo.set(e,ok);return ok};
  let ch=true;while(ch){ch=false;memo.clear();[...info.keys()].forEach(e=>{if(![...e.children].every(clean)){info.delete(e);ch=true}})}
  /* where everything is while tilted (the page's own boxes), then straightened */
  const box=r=>({x:r.left-R0.left,y:r.top-R0.top,w:r.width,h:r.height});
  const aabb=new Map();[...tbx,...info.keys()].forEach(e=>aabb.set(e,box(e.getBoundingClientRect())));
  /* turn the separate rotate / scale properties into one transform, so nothing else in the exporter mistakes a tilted block for a straight one */
  all.forEach((e,i)=>{if(!isT(e))return;const cs=getComputedStyle(e);if((cs.rotate&&cs.rotate!=='none')||(cs.scale&&cs.scale!=='none')){const m=own(cs);out.conv.push([i,m.toString()])}});
  const runs=boxes.length?new Map(tbx.map(e=>[e,runsOf(e)])):null;
  const cssOf=new Map();[...tbx,...info.keys()].forEach(e=>{const c=getComputedStyle(e);cssOf.set(e,{al:c.textAlign,lh:c.lineHeight,fs:parseFloat(c.fontSize),li:e.tagName==='LI',v:vertOf(e)})});
  const untilt=[];all.forEach(e=>{if(isT(e))untilt.push(e)});
  untilt.forEach(e=>{e.style.setProperty('transform','none','important');e.style.setProperty('rotate','none','important');e.style.setProperty('scale','none','important')});
  const lay=new Map();[...tbx,...info.keys()].forEach(e=>lay.set(e,box(e.getBoundingClientRect())));
  const idx=new Map(all.map((e,i)=>[e,i]));
  /* document order, so a tilted card sits under its own text */
  const order=[...tbx.map(e=>({k:'t',e})),...[...info.keys()].map(e=>({k:'s',e}))].sort((p,q)=>(p.e.compareDocumentPosition(q.e)&4)?-1:(p.e===q.e?0:1));
  order.forEach(({k,e})=>{const m=Lm.get(e),A=aabb.get(e),Ly=lay.get(e),L={a:m.a,b:m.b,c:m.c,d:m.d};const base={e,i:idx.get(e),L,z:Zm.get(e)||1,cx:A.x+A.w/2,cy:A.y+A.h/2,x0:Ly.x,y0:Ly.y,w0:Ly.w,h0:Ly.h};
   if(k==='t'){const cs=cssOf.get(e),RS=runs.get(e);out.texts.push(Object.assign(base,{aabb:A,css:cs,P:RS.map(p=>p.map(([t,s,fx],i)=>{t=s.textTransform==='uppercase'?t.toUpperCase():t;if(i===0)t=t.replace(/^[^\S\t]+/,'');if(i===p.length-1)t=t.replace(/[^\S\t]+$/,'');return Object.assign({t,fs:parseFloat(s.fontSize),c:s.color,b:+s.fontWeight>=600||s.fontWeight==='bold',i:s.fontStyle==='italic',u:s.textDecorationLine.includes('underline'),f:s.fontFamily.split(',')[0].replace(/["']/g,'').trim()},runX(s,fx))})) }));}
   else{const s=info.get(e),mn=Math.min(base.w0,base.h0),px=v=>v.endsWith('%')?(parseFloat(v)>=50?1e9:parseFloat(v)*mn/100):parseFloat(v)||0,rv=s.rs.map(px);if(Math.max(...rv)-Math.min(...rv)>.5)return;out.shapes.push(Object.assign(base,{s,r:rv[0]}))}});
  out.any=out.texts.length>0||out.shapes.length>0||out.conv.length>0;
 }finally{host.remove()}
 return out};
Px.b3study=study;
/* ---- PowerPoint XML for one tilted or skewed block ---- */
const geoOf=L=>{const sx=Math.hypot(L.a,L.b),sy0=Math.hypot(L.c,L.d),det=L.a*L.d-L.b*L.c,sy=sx?Math.abs(det)/sx:sy0;return{sx,sy,det,th:Math.atan2(L.b,L.a)*180/Math.PI,sim:det>0&&Math.abs(sx-sy0)/Math.max(sx,sy0)<.02&&Math.abs((L.a*L.c+L.b*L.d)/(sx*sy0||1))<.02}};
const xeA=v=>String(v).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const rot60=t=>Math.round((((t%360)+360)%360)*60000);
const shdX=(sh,L)=>X.effX(sh,0,L);
const shapeXml=o=>{const{L,s}=o,g=geoOf(L),bw=s.bu?s.bu.w:0,ln=s.bu?`<a:ln w="${Math.max(1,Math.round(bw*Math.sqrt(Math.abs(g.det))*E))}"><a:solidFill>${X.clr(s.bu.c,s.op)}</a:solidFill>${X.dashX(s.bu.st)}</a:ln>`:'<a:ln><a:noFill/></a:ln>';
 const fill=X.fillX({g:s.g,c:s.c,op:s.op}),w=o.w0-bw,h=o.h0-bw,r=Math.max(0,o.r-bw/2),sh=shdX(s.sh,L),nm=g.sim?'Rotated shape':'Skewed shape';
 if(g.sim){const W=w*g.sx,H=h*g.sx,mn=Math.min(W,H),rr=r*g.sx,ell=rr>=1e6||rr>=mn/2-.5&&Math.abs(W-H)<2,rd=rr>.5&&!ell,adj=Math.min(50000,Math.round(rr/mn*1e5));
  return`<p:sp><p:nvSpPr><p:cNvPr id="@@ID@@" name="${nm}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm rot="${rot60(g.th)}"><a:off x="${Math.round((o.cx-W/2)*E)}" y="${Math.round((o.cy-H/2)*E)}"/><a:ext cx="${Math.round(W*E)}" cy="${Math.round(H*E)}"/></a:xfrm><a:prstGeom prst="${ell?'ellipse':rd?'roundRect':'rect'}"><a:avLst>${rd?`<a:gd name="adj" fmla="val ${adj}"/>`:''}</a:avLst></a:prstGeom>${fill}${ln}${sh}</p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`}
 /* skewed, stretched or mirrored: a freeform outline (rounded corners are kept) */
 const hw=w/2,hh=h/2,rc=Math.min(r,hw,hh),pts=[];const arc=(cx,cy,a0)=>{const n=rc>.5?8:0;if(!n){pts.push([cx+Math.cos(a0*Math.PI/180)*0,cy]);return}for(let k=0;k<=n;k++){const a=(a0+90*k/n)*Math.PI/180;pts.push([cx+Math.cos(a)*rc,cy+Math.sin(a)*rc])}};
 if(rc>.5){arc(-hw+rc,-hh+rc,180);arc(hw-rc,-hh+rc,270);arc(hw-rc,hh-rc,0);arc(-hw+rc,hh-rc,90)}else pts.push([-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]);
 const T=pts.map(([x,y])=>[o.cx+L.a*x+L.c*y,o.cy+L.b*x+L.d*y]),x0=Math.min(...T.map(p=>p[0])),y0=Math.min(...T.map(p=>p[1])),x1=Math.max(...T.map(p=>p[0])),y1=Math.max(...T.map(p=>p[1])),W=Math.max(1,Math.round((x1-x0)*E)),H=Math.max(1,Math.round((y1-y0)*E)),q=p=>`<a:pt x="${Math.round((p[0]-x0)*E)}" y="${Math.round((p[1]-y0)*E)}"/>`;
 return`<p:sp><p:nvSpPr><p:cNvPr id="@@ID@@" name="${nm}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x0*E)}" y="${Math.round(y0*E)}"/><a:ext cx="${W}" cy="${H}"/></a:xfrm><a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${W}" h="${H}"><a:moveTo>${q(T[0])}</a:moveTo>${T.slice(1).map(p=>`<a:lnTo>${q(p)}</a:lnTo>`).join('')}<a:close/></a:path></a:pathLst></a:custGeom>${fill}${ln}${sh}</p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`};
const textXml=o=>{const g=geoOf(o.L),s=(Math.sqrt(Math.abs(g.det))||1)*(o.z||1),W0=o.w0*g.sx,H0=o.h0*g.sy,V=o.css.v,ex=(!V&&Math.abs(g.th)<.01&&Math.abs(g.det-1)<.001)?0:Math.min(24,(V?H0:W0)*.08),W=V?W0:W0+ex,H=V?H0+ex:H0,rad=g.th*Math.PI/180,sh=V||/^(center)$/.test(o.css.al)?0:/^(right|end)$/.test(o.css.al)?-ex/2:ex/2,cx=o.cx+Math.cos(rad)*sh,cy=o.cy+Math.sin(rad)*sh;
 /* a little spare width, so a different font in PowerPoint does not wrap the last word */
 const x=tb({x:cx-W/2,y:cy-H/2,w:W,h:H,li:o.css.li,al:o.css.al,lh:o.css.lh,fs:o.css.fs,P:o.P.map(p=>p.map(r=>Object.assign({},r,{fs:r.fs*s})))},'@@ID@@');
 return (V?x.replace('<a:bodyPr wrap="square"',`<a:bodyPr vert="${V}" wrap="square"`).replace('anchor="t"','anchor="ctr"'):x).replace('<a:xfrm>',`<a:xfrm rot="${rot60(g.th)}">`).replace(/name="Text [^"]*"/,'name="Text: '+xeA(o.P.map(p=>p.map(r=>r.t).join('')).join(' ').slice(0,32))+'"')};
/* ---- while a slide is shot: draw tilted blocks as real shapes and text, and keep the picture free of them ---- */
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string')return _shot.apply(this,arguments);
 let st=null;try{st=study(h,th)}catch(e){console.warn('b3-1b study',e)}
 if(!st||!st.any)return _shot.apply(this,arguments);
 const t=document.createElement('template');t.innerHTML=PL(h);const all=[...t.content.querySelectorAll('*')];
 st.conv.forEach(([i,m])=>{const e=all[i];if(e){e.style.setProperty('rotate','none');e.style.setProperty('scale','none');e.style.setProperty('transform',m)}});
 st.shapes.forEach(o=>{const e=all[o.i];if(!e)return;e.style.setProperty('background-color','transparent','important');if(o.s.g)e.style.setProperty('background-image','none','important');if(o.s.sh)e.style.setProperty('box-shadow','none','important');if(o.s.bu)e.style.setProperty('border-color','transparent','important')});
 const r=await _shot.call(this,t.innerHTML,th,fi,keep,jpg);
 /* swap the page's flat text boxes for tilted ones */
 const txt=it=>it.P.map(p=>p.map(q=>q.t).join('')).join(' '),mine=[];
 const done=new Set();
 st.texts.forEach(o=>{const A=o.aabb,want=o.P.map(p=>p.map(q=>q.t).join('')).join(' '),k=r.items.findIndex((it,j)=>!done.has(j)&&Math.abs(it.x-A.x)<1.6&&Math.abs(it.y-A.y)<1.6&&Math.abs(it.w-A.w)<1.6&&Math.abs(it.h-A.h)<1.6&&txt(it)===want);if(k>=0){done.add(k);o.hit=k}});
 const gone=new Set(st.texts.filter(o=>o.hit!=null).map(o=>o.hit));
 r.items=r.items.filter((it,j)=>!gone.has(j));
 const list=[];
 /* shapes and text in page order */
 const seq=[...st.shapes.map(o=>({k:'s',o})),...st.texts.filter(o=>o.hit!=null).map(o=>({k:'t',o}))].sort((p,q)=>(p.o.e.compareDocumentPosition?0:0)||p.o.i-q.o.i||(p.k==='s'?-1:1));
 /* a tilted block can only be dropped from the picture when its own shape is drawn, which it is: seq holds it */
 const inShape=(o,S)=>S!==o&&S.e.contains(o.e);
 const tops=st.shapes.filter(S=>!st.shapes.some(Q=>inShape(S,Q)));const grouped=new Set(),groups=new Map();
 tops.forEach(S=>{const mem=seq.filter(q=>q.o===S||inShape(q.o,S));if(mem.length<2)return;mem.forEach(q=>grouped.add(q.o));groups.set(S,mem)});
 const cut=(t,n)=>t.length>n?t.slice(0,n-1)+'\u2026':t;
 const bb=o=>{const L=o.L,hw=o.w0/2,hh=o.h0/2;let P;if(o.s){P=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([x,y])=>[o.cx+L.a*x+L.c*y,o.cy+L.b*x+L.d*y])}else{const g=geoOf(L),c=Math.cos(g.th*Math.PI/180),n=Math.sin(g.th*Math.PI/180),w=o.w0*g.sx/2,h=o.h0*g.sy/2;P=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>[o.cx+c*x-n*y,o.cy+n*x+c*y])}return[Math.min(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[0])),Math.max(...P.map(q=>q[1]))]};
 seq.forEach(({k,o})=>{try{
  if(grouped.has(o)){const G=[...groups.entries()].find(([S,mem])=>mem[0].o===o);if(!G)return;const [S,mem]=G,xs=mem.map(q=>bb(q.o)),x0=Math.min(...xs.map(b=>b[0])),y0=Math.min(...xs.map(b=>b[1])),x1=Math.max(...xs.map(b=>b[2])),y1=Math.max(...xs.map(b=>b[3])),lead=mem.filter(q=>q.k==='t').sort((a,b)=>Math.max(...b.o.P.flat().map(r=>r.fs))-Math.max(...a.o.P.flat().map(r=>r.fs)))[0],lab=lead?cut(lead.o.P.map(p=>p.map(r=>r.t).join('')).join(' '),26):'';
   const kids=mem.map(q=>q.k==='s'?shapeXml(q.o):textXml(q.o)).join(''),X0=Math.round(x0*E),Y0=Math.round(y0*E),W=Math.max(1,Math.round((x1-x0)*E)),H=Math.max(1,Math.round((y1-y0)*E));
   list.push(`<p:grpSp><p:nvGrpSpPr><p:cNvPr id="@@ID@@" name="${xeA('Card'+(lab?': '+lab:''))}"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="${X0}" y="${Y0}"/><a:ext cx="${W}" cy="${H}"/><a:chOff x="${X0}" y="${Y0}"/><a:chExt cx="${W}" cy="${H}"/></a:xfrm></p:grpSpPr>${kids}</p:grpSp>`);return}
  if(grouped.has(o))return;
  list.push(k==='s'?shapeXml(o):textXml(o))}catch(e){console.warn('b3-1b xml',e)}});
 (Px.rl=Px.rl||[])[Px.cur]=list;
 return r};
/* ---- after the file is built: put the tilted shapes in, just above the slide picture ---- */
const _post=Px.post;
Px.post=async blob=>{let b=blob;
 try{if((Px.rl||[]).some(a=>a&&a.length)){const files=Px.unzip(new Uint8Array(await blob.arrayBuffer()));if(files){const M=new Map(files);let any=false;
  for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const L=(Px.rl||[])[n-1];if(!L||!L.length)continue;const sx='ppt/slides/slide'+n+'.xml';let x=dec.decode(M.get(sx));const k=x.indexOf('</p:pic>');if(k<0)continue;let id=20000;const add=L.map(s=>s.replace(/@@ID@@/g,()=>id++)).join('');M.set(sx,enc.encode(x.slice(0,k+8)+add+x.slice(k+8)));any=true}
  if(any)b=zip([...M.entries()])}}}catch(e){console.warn('b3-1b post',e)}
 return _post(b)};
const _ex=window.exportPptx;window.exportPptx=async function(){Px.rl=[];return _ex.apply(this,arguments)};
}catch(err){console.warn('SlideBeta batch3 step 1',err)}})();
;
/* JS#168 id=sf-editable-b3-3 (L22245-22274) */
/* ---- Batch 3, step 3: text effects. Letter spacing, outlined text, text shadows and glow, gradient text and strikethrough carry into the PowerPoint text itself (Home > Font, Shape Format > Text Fill / Text Outline / Text Effects) ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.x.grad||Px.b33)return;Px.b33=1;
const X=Px.x,E=X.E;
/* "rgba(0, 0, 0, 0.5) 2px 2px 4px, ..." -> [{c,x,y,b}] */
const shadows=v=>{if(!v||v==='none')return[];const out=[];let d=0,cur='';for(const ch of v){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){out.push(cur);cur=''}else cur+=ch}out.push(cur);
 return out.map(t=>{const m=t.match(/rgba?\([^)]*\)/);if(!m)return null;const c=X.col(m[0]);if(!c)return null;const n=t.replace(m[0],'').match(/-?[\d.]+px/g)||[];const k=n.map(parseFloat);if(k.length<2)return null;return{c,x:k[0],y:k[1],b:k[2]||0}}).filter(Boolean)};
window.sfTxFx=r=>{const q={a:'',ln:'',fill:'',ef:''};
 /* letter spacing: 1 px on a 960 px slide is 1 pt, PowerPoint counts in hundredths of a point */
 const ls=parseFloat(r.ls);if(ls&&isFinite(ls)&&Math.abs(ls)>=.01)q.a+=` spc="${Math.round(Math.max(-40000,Math.min(40000,ls*100)))}"`;
 if(r.sx)q.a+=' strike="sngStrike"';
 /* fill: gradient text, see-through text (outline only), or the normal colour */
 const tfc=r.tf===undefined?null:X.col(r.tf),g=r.gr?X.grad(r.gr):null;
 if(g)q.fill=X.fillX({g});
 else if(r.gr){const m=(r.gr.match(/rgba?\([^)]*\)/)||[])[0],c0=m&&X.col(m);q.fill=c0?`<a:solidFill>${X.clr(c0)}</a:solidFill>`:''}
 else if(r.tf!==undefined&&!tfc)q.fill='<a:noFill/>';
 else if(tfc&&(r.tf!==r.c||tfc.a<.995))q.fill=`<a:solidFill>${X.clr(tfc)}</a:solidFill>`;
 /* outline: -webkit-text-stroke */
 const sw=parseFloat(r.sw)||0,sk=r.sk?X.col(r.sk):null;
 if(sw>.05&&sk)q.ln=`<a:ln w="${Math.max(1,Math.round(sw*E))}"><a:solidFill>${X.clr(sk)}</a:solidFill></a:ln>`;
 /* shadows: the first one with an offset is the PowerPoint shadow, one with no offset (a halo) is the glow */
 const sh=shadows(r.ts);let ef='';
 const hard=sh.find(s=>Math.hypot(s.x,s.y)>.4),halo=sh.find(s=>Math.hypot(s.x,s.y)<=.4&&s.b>0);
 if(halo)ef+=`<a:glow rad="${Math.round(Math.min(halo.b*1.5,150)*E)}">${X.clr(halo.c)}</a:glow>`;
 if(hard){const d=Math.hypot(hard.x,hard.y),dir=((Math.atan2(hard.y,hard.x)*180/Math.PI)%360+360)%360;ef+=`<a:outerShdw blurRad="${Math.round(hard.b*E)}" dist="${Math.round(d*E)}" dir="${Math.round(dir*60000)}" algn="ctr" rotWithShape="0">${X.clr(hard.c)}</a:outerShdw>`}
 if(ef)q.ef=`<a:effectLst>${ef}</a:effectLst>`;
 return q};
}catch(err){console.warn('SlideBeta batch3 step 3',err)}})();
;
/* JS#169 id=sf-editable-b3-2 (L22276-22353) */
/* ---- Batch 3, step 2: arcs and curves. Progress rings (a circle with coloured border sides) become real PowerPoint block arcs, and blocks with uneven corner radii (domes, leaves, tabs, quarter circles) become real freeform shapes with true curved corners ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.x.grad||Px.b32)return;Px.b32=1;Px.al=[];
const X=Px.x,E=X.E||12700,enc=new TextEncoder(),dec=new TextDecoder();
const PL=h=>typeof plain==='function'?plain(h):String(h);
const MED=/^(svg|img|canvas|video|iframe|table|object|picture)$/i,SIDES=['Top','Right','Bottom','Left'];
const paints=e=>{const c=getComputedStyle(e);return MED.test(e.tagName)||e.classList.contains('chart')||e.classList.contains('imgslot')||c.backgroundImage!=='none'||!!X.col(c.backgroundColor)||c.boxShadow!=='none'||c.filter!=='none'||SIDES.some(s=>(parseFloat(c['border'+s+'Width'])||0)>0&&c['border'+s+'Style']!=='none')};
const hasPseudo=e=>['::before','::after'].some(p=>{const s=getComputedStyle(e,p);return s.content!=='none'&&s.content!=='normal'&&s.display!=='none'});
/* one corner: "50%" or "120px 60px" -> [horizontal, vertical] in px */
const corner=(v,w,h)=>{const p=String(v).trim().split(/\s+/),f=(s,m)=>s.endsWith('%')?parseFloat(s)*m/100:(parseFloat(s)||0);return[f(p[0],w),f(p[1]||p[0],h)]};
const study=(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=PL(h);host.appendChild(el);document.body.appendChild(host);
 const out=[];try{const R0=el.getBoundingClientRect(),all=[...el.querySelectorAll('*')];
  all.forEach((e,i)=>{
   if(e.closest('svg,table,.chart,.imgslot')||MED.test(e.tagName))return;
   const cs=getComputedStyle(e);
   if(cs.display==='none'||cs.visibility!=='visible'||cs.transform!=='none'||cs.rotate!=='none'||cs.scale!=='none'||cs.mixBlendMode!=='normal'||(cs.backdropFilter&&cs.backdropFilter!=='none')||cs.boxShadow!=='none'||cs.filter!=='none'||hasPseudo(e))return;
   if(cs.webkitBackgroundClip==='text'||cs.backgroundClip==='text')return;
   for(let a=e.parentElement;a&&a!==el;a=a.parentElement){const s=getComputedStyle(a);if(s.transform!=='none'||s.rotate!=='none'||s.scale!=='none'||+s.opacity<1||s.display==='none')return;
    if(/hidden|clip|auto|scroll/.test(s.overflow)){const q=a.getBoundingClientRect(),r=e.getBoundingClientRect();if(!(q.width>=912&&q.height>=513)&&(r.left<q.left-1||r.top<q.top-1||r.right>q.right+1||r.bottom>q.bottom+1))return}}
   if([...e.querySelectorAll('*')].some(paints))return;
   const r=e.getBoundingClientRect(),W=r.width,H=r.height;if(W<4||H<4)return;
   const x=r.left-R0.left,y=r.top-R0.top,op=+cs.opacity;
   const rad=['TopLeft','TopRight','BottomRight','BottomLeft'].map(k=>corner(cs['border'+k+'Radius'],W,H));
   /* CSS shrinks radii that do not fit */
   const fs=Math.min(1,W/Math.max(1,rad[0][0]+rad[1][0]),W/Math.max(1,rad[3][0]+rad[2][0]),H/Math.max(1,rad[1][1]+rad[2][1]),H/Math.max(1,rad[0][1]+rad[3][1]));
   const R=rad.map(q=>[q[0]*fs,q[1]*fs]);
   const SD=SIDES.map(k=>{const w=parseFloat(cs['border'+k+'Width'])||0,st=cs['border'+k+'Style'];return{k,w:st==='none'?0:w,st,c:X.col(cs['border'+k+'Color'])}});
   const act=SD.filter(q=>q.w>0),bg=X.col(cs.backgroundColor),gr=X.grad(cs.backgroundImage);
   if(cs.backgroundImage!=='none'&&!gr)return;
   const round=R.some(q=>q[0]>.5||q[1]>.5),uni=Math.max(...R.map(q=>q[0]))-Math.min(...R.map(q=>q[0]))<=.5&&Math.max(...R.map(q=>q[1]))-Math.min(...R.map(q=>q[1]))<=.5;
   /* A. progress ring: a circle whose border sides have different colours */
   const circ=Math.abs(W-H)<2&&R.every(q=>q[0]>=W/2-.5&&q[1]>=H/2-.5);
   if(circ&&act.length===4&&act.every(q=>q.w===act[0].w&&q.st==='solid')&&!bg&&!gr){
    const cols=SD.map(q=>q.c?q.c.h+'/'+q.c.a:'');
    if(new Set(cols).size>1){
     /* each side owns a quarter: top 225-315 degrees, right 315-45, bottom 45-135, left 135-225 (clockwise from 3 o'clock) */
     const A0={Top:225,Right:315,Bottom:45,Left:135},runs=[];
     [0,1,2,3].forEach(k=>{const q=SD[k];if(!q.c)return;const st=A0[q.k],last=runs[runs.length-1];if(last&&last.key===cols[k]&&last.end===st)last.end=(st+90)%360;else runs.push({key:cols[k],c:q.c,st,end:(st+90)%360})});
     if(runs.length>1&&runs[0].key===runs[runs.length-1].key&&runs[0].st===runs[runs.length-1].end){const l=runs.pop();runs[0].st=l.st}
     out.push({i,kind:'ring',x,y,w:W,h:H,t:act[0].w,runs,op});return}
   }
   /* B. uneven corners: a dome, leaf, tab or quarter circle with a flat colour or gradient */
   if(round&&!uni&&!act.length&&(bg||gr)){out.push({i,kind:'corners',x,y,w:W,h:H,R,c:bg,g:gr,op})}
  })
 }finally{host.remove()}return out};
/* ---- PowerPoint XML ---- */
const sp=(nm,x,y,w,h,geom,fill,ln)=>`<p:sp><p:nvSpPr><p:cNvPr id="@@ID@@" name="${nm}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x*E)}" y="${Math.round(y*E)}"/><a:ext cx="${Math.round(w*E)}" cy="${Math.round(h*E)}"/></a:xfrm>${geom}${fill}${ln||'<a:ln><a:noFill/></a:ln>'}</p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`;
const ang=a=>Math.round(((a%360)+360)%360*60000);
const ringXml=o=>{const th=Math.min(50000,Math.round(o.t/Math.min(o.w,o.h)*100000));
 return o.runs.map(r=>sp('Ring arc',o.x,o.y,o.w,o.h,`<a:prstGeom prst="blockArc"><a:avLst><a:gd name="adj1" fmla="val ${ang(r.st)}"/><a:gd name="adj2" fmla="val ${ang(r.end)}"/><a:gd name="adj3" fmla="val ${th}"/></a:avLst></a:prstGeom>`,`<a:solidFill>${X.clr(r.c,o.op)}</a:solidFill>`)).join('')+
 /* four equal sides never get here; a full ring made of two or more colours is drawn arc by arc */''};
const cornersXml=o=>{const W=Math.round(o.w*E),H=Math.round(o.h*E),R=o.R.map(q=>[Math.round(q[0]*E),Math.round(q[1]*E)]);
 const [tl,tr,br,bl]=R,pt=(x,y)=>`<a:pt x="${x}" y="${y}"/>`,arc=(q,st)=>q[0]>0&&q[1]>0?`<a:arcTo wR="${q[0]}" hR="${q[1]}" stAng="${st}" swAng="5400000"/>`:'';
 const path=`<a:moveTo>${pt(tl[0],0)}</a:moveTo><a:lnTo>${pt(W-tr[0],0)}</a:lnTo>${arc(tr,16200000)}<a:lnTo>${pt(W,H-br[1])}</a:lnTo>${arc(br,0)}<a:lnTo>${pt(bl[0],H)}</a:lnTo>${arc(bl,5400000)}<a:lnTo>${pt(0,tl[1])}</a:lnTo>${arc(tl,10800000)}<a:close/>`;
 return sp('Curved shape',o.x,o.y,o.w,o.h,`<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${W}" h="${H}">${path}</a:path></a:pathLst></a:custGeom>`,X.fillX({g:o.g,c:o.c,op:o.op}))};
Px.b32study=study;
/* ---- while a slide is shot: take these borders and fills out of the picture ---- */
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string')return _shot.apply(this,arguments);
 let st=[];try{st=study(h,th)}catch(e){console.warn('b3-2 study',e)}
 if(!st.length)return _shot.apply(this,arguments);
 const t=document.createElement('template');t.innerHTML=PL(h);const all=[...t.content.querySelectorAll('*')];
 st.forEach(o=>{const e=all[o.i];if(!e)return;e.style.setProperty('background-color','transparent','important');e.style.setProperty('background-image','none','important');e.style.setProperty('border-color','transparent','important')});
 const r=await _shot.call(this,t.innerHTML,th,fi,keep,jpg);
 (Px.al=Px.al||[])[Px.cur]=st.map(o=>{try{return o.kind==='ring'?ringXml(o):cornersXml(o)}catch(e){console.warn('b3-2 xml',e);return''}}).filter(Boolean);
 return r};
/* ---- after the file is built: put the arcs in, just above the slide picture ---- */
const _post=Px.post;
Px.post=async blob=>{let b=blob;
 try{if((Px.al||[]).some(a=>a&&a.length)){const files=Px.unzip(new Uint8Array(await blob.arrayBuffer()));if(files){const M=new Map(files);let any=false;
  for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const L=(Px.al||[])[n-1];if(!L||!L.length)continue;const sx='ppt/slides/slide'+n+'.xml';let x=dec.decode(M.get(sx));const k=x.indexOf('</p:pic>');if(k<0)continue;let id=30000;const add=L.map(s=>s.replace(/@@ID@@/g,()=>id++)).join('');M.set(sx,enc.encode(x.slice(0,k+8)+add+x.slice(k+8)));any=true}
  if(any)b=zip([...M.entries()])}}}catch(e){console.warn('b3-2 post',e)}
 return _post(b)};
const _ex=window.exportPptx;window.exportPptx=async function(){Px.al=[];return _ex.apply(this,arguments)};
}catch(err){console.warn('SlideBeta batch3 step 2',err)}})();
;
/* JS#170 id=sf-editable-b3-2h (L22354-22354) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-2]'))hp.insertAdjacentHTML('beforeend','<table data-b3-2><tr><td>Rings, arcs and curved corners in PowerPoint</td><td>Progress rings (a circle with a coloured arc) download as real PowerPoint block arcs: pick one and drag its yellow handles to change where the arc starts, ends and how thick it is. Blocks with uneven rounded corners (domes, leaves, tabs, quarter circles) download as real freeform shapes with true curved corners. Circle arcs, rings and curved paths inside drawings were already real shapes</td></tr></table>')}catch(e){}})();
;
/* JS#171 id=sf-editable-b3-3h (L22355-22355) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-3]'))hp.insertAdjacentHTML('beforeend','<table data-b3-3><tr><td>Text effects in PowerPoint</td><td>Letter spacing, strikethrough, outlined text, gradient text, text shadow and text glow download as real PowerPoint text formatting. Change them in Home \u2192 Font, or Shape Format \u2192 Text Fill, Text Outline and Text Effects. PowerPoint allows one shadow and one glow per text, so when a text has several shadows the first offset shadow and the first halo are kept</td></tr></table>')}catch(e){}})();
;
/* JS#172 id=sf-editable-b3-4h (L22356-22356) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-4]'))hp.insertAdjacentHTML('beforeend','<table data-b3-4><tr><td>Shadows, glow and blur in PowerPoint</td><td>Box shadows, inner shadows, glows, glow rings, drop-shadow filters and blur on shapes download as PowerPoint shadow, inner shadow, glow and soft-edge effects (Shape Format \u2192 Shape Effects). PowerPoint allows one soft outer shadow per shape, so layered soft shadows are merged into one, and extra hard offset shadows become copies of the shape underneath. Blur on blocks that hold text, pictures or graphs stays part of the slide picture</td></tr></table>')}catch(e){}})();
;
/* JS#173 id=sf-editable-b3-5h (L22357-22357) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-5]'))hp.insertAdjacentHTML('beforeend','<table data-b3-5><tr><td>Fades, overlays and transparency in PowerPoint</td><td>Faded blocks and faded groups (a card and its text inside a half-transparent wrapper), see-through text colours, and gradients that fade out to transparent download as real PowerPoint transparency (Shape Format \u2192 Fill \u2192 Transparency, Font colour). Blend modes such as multiply, screen and overlay have no PowerPoint equivalent, so those blocks stay part of the slide picture and look exactly the same</td></tr></table>')}catch(e){}})();
;
/* JS#174 id=sf-editable-b3-6 (L22358-22414) */
/* ---- Batch 3, step 6: video and audio. A YouTube, Vimeo, MP4 or MP3 block downloads with a clickable "play" area on top of its picture: in PowerPoint's slide show a click opens the video or audio at its web address ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||Px.b36)return;Px.b36=1;Px.ml=[];
const E=12700,enc=new TextEncoder(),dec=new TextDecoder();
const PL=h=>typeof plain==='function'?plain(h):String(h);
const xa=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
/* the player address -> the page address a person can open */
const target=(src,kind)=>{let u;try{u=new URL(src)}catch(e){return null}if(!/^https?:$/.test(u.protocol))return null;
 let m;if(/youtube/.test(u.hostname)&&(m=u.pathname.match(/\/embed\/([\w-]{6,})/)))return'https://www.youtube.com/watch?v='+m[1];
 if(u.hostname==='player.vimeo.com'&&(m=u.pathname.match(/\/video\/(\d+)/)))return'https://vimeo.com/'+m[1];return u.href};
const study=(h,th)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=PL(h);host.appendChild(el);document.body.appendChild(host);
 const out=[];try{const R0=el.getBoundingClientRect();el.querySelectorAll('[data-embed]').forEach(n=>{const m=n.querySelector('iframe,video,audio'),src=m&&m.getAttribute('src'),url=src&&target(src);if(!url)return;const r=n.getBoundingClientRect();if(r.width<4||r.height<4)return;
  out.push({x:r.left-R0.left,y:r.top-R0.top,w:r.width,h:r.height,url,src,kind:n.getAttribute('data-label')||'Media'})})}finally{host.remove()}return out};
const shapeXml=(o,rid)=>{const nm=xa('Play '+o.kind+' (click in slide show)');return`<p:sp><p:nvSpPr><p:cNvPr id="@@ID@@" name="${nm}" descr="${xa(o.kind+': '+o.url)}"><a:hlinkClick r:id="${rid}" tooltip="${xa('Play '+o.kind)}"/></p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(o.x*E)}" y="${Math.round(o.y*E)}"/><a:ext cx="${Math.round(o.w*E)}" cy="${Math.round(o.h*E)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="000000"><a:alpha val="1000"/></a:srgbClr></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`};
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||typeof h!=='string'||h.indexOf('data-embed')<0)return _shot.apply(this,arguments);
 let st=[];try{st=study(h,th)}catch(e){console.warn('b3-6 study',e)}
 (Px.ml=Px.ml||[])[Px.cur]=st;
 if(!st.length)return _shot.apply(this,arguments);
 /* in the picture, swap the player (blank offline) for a labelled poster */
 const t=document.createElement('template');t.innerHTML=h;
 t.content.querySelectorAll('[data-embed]').forEach(n=>{const m=n.querySelector('iframe,video,audio'),u=m&&m.getAttribute('src'),o=u&&st.find(q=>q.url===target(u));if(!o)return;const a=o.kind==='Audio';
  n.removeAttribute('data-embed');n.style.cssText+=';background:#0b0d12;border-radius:10px;overflow:hidden';n.innerHTML='<div style="position:absolute;left:0;top:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;color:#fff;font-family:system-ui,sans-serif"><div style="font-size:'+(a?20:34)+'px;font-weight:700">\u25B6\uFE0E '+(a?'Play audio':'Play '+o.kind.toLowerCase()==='play video'?'Play video':'Play '+o.kind)+'</div><div style="font-size:'+(a?12:14)+'px;opacity:.7">'+o.url.replace(/^https?:\/\//,'').slice(0,60).replace(/[<&]/g,'')+'</div></div>'});
 return _shot.call(this,t.innerHTML,th,fi,keep,jpg)};
/* Batch 4, step 4: real media objects. YouTube and Vimeo become PowerPoint online video, MP4/MP3 addresses become linked video/audio, each with a poster picture. */
const sfIsAudio=o=>o.kind==='Audio'||/\.(mp3|m4a|wav|ogg|oga|aac|flac)(\?|#|$)/i.test(o.src||o.url||'');
const sfMediaUrl=o=>{const u=o.src||o.url;try{const q=new URL(u);if(/youtube/.test(q.hostname)&&/\/embed\//.test(q.pathname))return q.origin+q.pathname+'?feature=oembed'}catch(e){}return u};
const sfPoster=async o=>{const W=Math.max(160,Math.min(960,Math.round(o.w*2))),H=Math.max(90,Math.round(W*o.h/Math.max(1,o.w))),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');if(!g)return null;
 g.fillStyle='#0b0d12';g.fillRect(0,0,W,H);const a=sfIsAudio(o),R=Math.min(W,H)*(a?.2:.16),cx=W/2,cy=H/2-(a?0:H*.04);
 g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(cx,cy,R*1.5,0,6.2832);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(cx-R*.55,cy-R*.75);g.lineTo(cx-R*.55,cy+R*.75);g.lineTo(cx+R*.8,cy);g.closePath();g.fill();
 g.textAlign='center';g.fillStyle='#fff';g.font='700 '+Math.round(H*.08)+'px system-ui,Arial,sans-serif';g.fillText(a?'Audio':(o.kind==='Media'?'Video':o.kind),cx,H*.86);
 const bl=await new Promise(r=>c.toBlob(r,'image/png'));return bl?new Uint8Array(await bl.arrayBuffer()):null};
const sfMediaXml=(o,rid,aud)=>{const nm=xa((aud?'Audio':'Video')+': '+o.url);const tag=aud?'a:audioFile':'a:videoFile';
 return`<p:pic><p:nvPicPr><p:cNvPr id="@@ID@@" name="${nm}" descr="${xa(o.kind+': '+o.url)}"><a:hlinkClick r:id="" action="ppaction://media"/></p:cNvPr><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr><${tag} r:link="${rid}v"/><p:extLst><p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}"><p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:link="${rid}m"/></p:ext></p:extLst></p:nvPr></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}i"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${Math.round(o.x*E)}" y="${Math.round(o.y*E)}"/><a:ext cx="${Math.round(o.w*E)}" cy="${Math.round(o.h*E)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`};
const _post=Px.post;
/* b4-4: media objects are added after the rest of the file is built, so they stay at the top level (PowerPoint cannot group a video) */
Px.post=async blob0=>{const blob=await _post(blob0);let b=blob;
 try{if((Px.ml||[]).some(a=>a&&a.length)){const files=Px.unzip(new Uint8Array(await blob.arrayBuffer()));if(files){const M=new Map(files);let any=false,posters=false;
  for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const L=(Px.ml||[])[n-1];if(!L||!L.length)continue;const sx='ppt/slides/slide'+n+'.xml',rx='ppt/slides/_rels/slide'+n+'.xml.rels';if(!M.has(rx))continue;
   let x=dec.decode(M.get(sx)),rels=dec.decode(M.get(rx)),add='',rl='',id=40000;const rects=[];
   for(let k=0;k<L.length;k++){const o=L[k],rid='rIdSfMedia'+(k+1);let done=false;
    try{if(Px.realMedia!==false&&!/\.(webm|ogv)(\?|#|$)/i.test(o.src||'')){const pb=await sfPoster(o);if(pb){const pn='sfposter'+n+'_'+(k+1)+'.png',aud=sfIsAudio(o),RT='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',mu=xa(sfMediaUrl(o));
     M.set('ppt/media/'+pn,pb);posters=true;
     rl+=`<Relationship Id="${rid}v" Type="${RT}${aud?'audio':'video'}" Target="${mu}" TargetMode="External"/><Relationship Id="${rid}m" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="${mu}" TargetMode="External"/><Relationship Id="${rid}i" Type="${RT}image" Target="../media/${pn}"/>`;
     add+=sfMediaXml(o,rid,aud).replace(/@@ID@@/g,()=>id++);done=true;rects.push(o)}}}catch(e){console.warn('b4-4 media',e)}
    if(!done){rl+=`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${xa(o.url)}" TargetMode="External"/>`;add+=shapeXml(o,rid).replace(/@@ID@@/g,()=>id++)}}
   if(rects.length)x=x.replace(/<p:grpSp>(?:(?!<\/?p:grpSp>)[\s\S])*<\/p:grpSp>/g,g=>{if(!/name="Card: [^"]*Play/.test(g))return g;const m=g.match(/<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/);if(!m)return g;return rects.some(o=>Math.abs(+m[1]-o.x*E)<76200&&Math.abs(+m[2]-o.y*E)<76200&&Math.abs(+m[3]-o.w*E)<152400&&Math.abs(+m[4]-o.h*E)<152400)?'':g});
   const k=x.lastIndexOf('</p:spTree>');if(k<0)continue;
   M.set(sx,enc.encode(x.slice(0,k)+add+x.slice(k)));M.set(rx,enc.encode(rels.replace('</Relationships>',rl+'</Relationships>')));any=true}
  if(posters&&M.has('[Content_Types].xml')){let ct=dec.decode(M.get('[Content_Types].xml'));if(!/Extension="png"/i.test(ct))M.set('[Content_Types].xml',enc.encode(ct.replace(/(<Types[^>]*>)/,'$1<Default Extension="png" ContentType="image/png"/>')))}
  if(any)b=zip([...M.entries()])}}}catch(e){console.warn('b3-6 post',e)}
 return b};
const _ex=window.exportPptx;window.exportPptx=async function(){Px.ml=[];return _ex.apply(this,arguments)};
}catch(err){console.warn('SlideBeta batch3 step 6',err)}})();
;
/* JS#175 id=sf-editable-b3-6h (L22415-22415) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-6]'))hp.insertAdjacentHTML('beforeend','<table data-b3-6><tr><td>Video and audio in PowerPoint</td><td>YouTube and Vimeo blocks download as real PowerPoint online videos, and .mp4 and .mp3 addresses as linked video and audio objects, each with a poster picture. Select one and use the Playback or Video Format tab, or press Play in Slide Show (it needs an internet connection). The file itself is not stored inside the .pptx, which keeps it small. If a media object cannot be written, the block falls back to a clickable picture that opens the address</td></tr></table>')}catch(e){}})();
;
/* JS#176 id=sf-editable-b3-7 (L22416-22484) */
/* ---- Batch 3, step 7: master slide and layouts. The file now carries a real master (title and text styles) and five layouts: Title Slide, Title and Content, Section Header, Title Only and Blank. Each slide's title (and subtitle or main text) becomes a real placeholder on the matching layout, so New Slide, Layout and Reset in PowerPoint work ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.unzip||Px.b37)return;Px.b37=1;
const enc=new TextEncoder(),dec=new TextDecoder();
const A='http://schemas.openxmlformats.org/drawingml/2006/main',P='http://schemas.openxmlformats.org/presentationml/2006/main';
const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',NS=`xmlns:a="${A}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="${P}"`;
const RT='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',PR='application/vnd.openxmlformats-officedocument.presentationml.';
const grp='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
const xf=(x,y,w,h)=>`<a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm>`;
const ph=(id,nm,attrs,geom,body,prompt)=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${nm}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${attrs}/></p:nvPr></p:nvSpPr><p:spPr>${geom||''}</p:spPr><p:txBody>${body||'<a:bodyPr/><a:lstStyle/>'}<a:p><a:r><a:rPr lang="en-US"/><a:t>${prompt}</a:t></a:r></a:p></p:txBody></p:sp>`;
const lvl=(n,mar,ind,sz,bu)=>`<a:lvl${n}pPr marL="${mar}" indent="${ind}" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPts val="${n===1?1000:500}"/></a:spcBef>${bu?'<a:buFont typeface="Arial"/><a:buChar char="&#8226;"/>':'<a:buNone/>'}<a:defRPr sz="${sz}" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl${n}pPr>`;
const txStyles=`<p:txStyles><p:titleStyle><a:lvl1pPr algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="90000"/></a:lnSpc><a:spcBef><a:spcPct val="0"/></a:spcBef><a:buNone/><a:defRPr sz="4400" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/><a:ea typeface="+mj-ea"/><a:cs typeface="+mj-cs"/></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle>${lvl(1,228600,-228600,2800,1)}${lvl(2,685800,-228600,2400,1)}${lvl(3,1143000,-228600,2000,1)}${lvl(4,1600200,-228600,1800,1)}${lvl(5,2057400,-228600,1800,1)}</p:bodyStyle><p:otherStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:otherStyle></p:txStyles>`;
const T=ph(2,'Title Placeholder 1','type="title"',xf(838200,365125,10515600,1325563),'<a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0" anchor="ctr"><a:normAutofit/></a:bodyPr><a:lstStyle/>','Click to edit Master title style');
const B=ph(3,'Text Placeholder 2','type="body" idx="1"',xf(838200,1825625,10515600,4351338),'<a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0"><a:normAutofit/></a:bodyPr><a:lstStyle/>','Click to edit Master text styles');
/* layouts: [file name, display name, type, shapes] */
const L=[
 ['Title Slide','title',ph(2,'Title 1','type="ctrTitle"',xf(1524000,1122363,9144000,2387600),'<a:bodyPr anchor="b"/><a:lstStyle><a:lvl1pPr algn="ctr"><a:defRPr sz="6000"/></a:lvl1pPr></a:lstStyle>','Click to edit Master title style')+ph(3,'Subtitle 2','type="subTitle" idx="1"',xf(1524000,3602038,9144000,1655762),'<a:bodyPr/><a:lstStyle><a:lvl1pPr marL="0" indent="0" algn="ctr"><a:buNone/><a:defRPr sz="2400"/></a:lvl1pPr></a:lstStyle>','Click to edit Master subtitle style')],
 ['Title and Content','obj',ph(2,'Title 1','type="title"','','','Click to edit Master title style')+ph(3,'Content Placeholder 2','idx="1"','','','Click to edit Master text styles')],
 ['Section Header','secHead',ph(2,'Title 1','type="title"',xf(831850,1709738,10515600,2852737),'<a:bodyPr anchor="b"/><a:lstStyle><a:lvl1pPr><a:defRPr sz="6000"/></a:lvl1pPr></a:lstStyle>','Click to edit Master title style')+ph(3,'Text Placeholder 2','type="body" idx="1"',xf(831850,4589463,10515600,1500187),'<a:bodyPr/><a:lstStyle><a:lvl1pPr marL="0" indent="0"><a:buNone/><a:defRPr sz="2400"/></a:lvl1pPr></a:lstStyle>','Click to edit Master text styles')],
 ['Title Only','titleOnly',ph(2,'Title 1','type="title"','','','Click to edit Master title style')]
];/* layout1 stays the Blank layout; these become layout2..5 */
const layoutXml=(nm,ty,sh)=>H+`<p:sldLayout ${NS} type="${ty}" preserve="1"><p:cSld name="${nm}"><p:spTree>${grp}${sh}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
const LAY={title:2,obj:3,secHead:4,titleOnly:5,blank:1};
/* decide each slide's layout and which text boxes become placeholders */
const mkPh=(doc,sp,nm,attrs)=>{const nv=sp.getElementsByTagNameNS(P,'nvSpPr')[0],c=nv.getElementsByTagNameNS(P,'cNvPr')[0],cs=nv.getElementsByTagNameNS(P,'cNvSpPr')[0],np=nv.getElementsByTagNameNS(P,'nvPr')[0];
 c.setAttribute('name',nm);cs.removeAttribute('txBox');while(cs.firstChild)cs.removeChild(cs.firstChild);const lk=doc.createElementNS(A,'a:spLocks');lk.setAttribute('noGrp','1');cs.appendChild(lk);
 while(np.firstChild)np.removeChild(np.firstChild);const p=doc.createElementNS(P,'p:ph');Object.keys(attrs).forEach(k=>p.setAttribute(k,attrs[k]));np.appendChild(p)};
const plan=(xml,idx)=>{const doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.getElementsByTagName('parsererror').length)return null;
 const info=[...doc.getElementsByTagNameNS(P,'sp')].filter(sp=>{const cs=sp.getElementsByTagNameNS(P,'cNvSpPr')[0];if(!cs||cs.getAttribute('txBox')!=='1'||sp.parentNode.localName!=='spTree')return false;const x=sp.getElementsByTagNameNS(A,'xfrm')[0],b=sp.getElementsByTagNameNS(A,'bodyPr')[0];return x&&!(+x.getAttribute('rot'))&&!(b&&b.getAttribute('vert'))})
  .map(sp=>{const rs=[...sp.getElementsByTagNameNS(A,'rPr')],sz=Math.max(0,...rs.map(r=>+r.getAttribute('sz')||0)),off=sp.getElementsByTagNameNS(A,'off')[0],txt=[...sp.getElementsByTagNameNS(A,'t')].map(t=>t.textContent).join(' ').trim();return{sp,sz,y:+off.getAttribute('y'),len:txt.length}}).filter(o=>o.len>0);
 if(!info.length)return{doc,lay:'blank'};
 const ord=info.slice().sort((a,b)=>b.sz-a.sz||a.y-b.y),t=ord[0];if(t.sz<2400||t.len>140)return{doc,lay:'blank'};
 const rest=info.filter(o=>o!==t),sub=rest.filter(o=>o.y>=t.y).sort((a,b)=>b.len-a.len)[0];
 let lay;
 if(idx===0&&rest.length<=3){lay='title';mkPh(doc,t.sp,'Title',{type:'ctrTitle'});if(sub)mkPh(doc,sub.sp,'Subtitle',{type:'subTitle',idx:'1'})}
 else if(rest.length<=2&&t.sz>=4000){lay='secHead';mkPh(doc,t.sp,'Title',{type:'title'});if(sub&&sub.sz<t.sz)mkPh(doc,sub.sp,'Text',{type:'body',idx:'1'})}
 else if(sub){lay='obj';mkPh(doc,t.sp,'Title',{type:'title'});mkPh(doc,sub.sp,'Content',{idx:'1'})}
 else{lay='titleOnly';mkPh(doc,t.sp,'Title',{type:'title'})}
 return{doc,lay}};
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);
 try{const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);
  if(!M.has('ppt/slideMasters/slideMaster1.xml')||!M.has('[Content_Types].xml'))return b;
  /* master: title and text placeholders + text styles + layout list */
  let m=dec.decode(M.get('ppt/slideMasters/slideMaster1.xml'));
  if(/<p:ph /.test(m)||!m.includes('</p:spTree>')||!m.includes('<p:sldLayoutIdLst>'))return b;
  m=m.replace('</p:spTree>',T+B+'</p:spTree>');
  const ids=L.map((l,i)=>`<p:sldLayoutId id="${2147483650+i}" r:id="rIdSfL${i+2}"/>`).join('');
  m=m.replace('<p:sldLayoutIdLst>','<p:sldLayoutIdLst>'+ids);
  if(!/<p:txStyles>/.test(m))m=m.replace(/<\/p:sldLayoutIdLst>/,'</p:sldLayoutIdLst>'+txStyles);
  M.set('ppt/slideMasters/slideMaster1.xml',enc.encode(m));
  let mr=dec.decode(M.get('ppt/slideMasters/_rels/slideMaster1.xml.rels'));
  mr=mr.replace('</Relationships>',L.map((l,i)=>`<Relationship Id="rIdSfL${i+2}" Type="${RT}slideLayout" Target="../slideLayouts/slideLayout${i+2}.xml"/>`).join('')+'</Relationships>');
  M.set('ppt/slideMasters/_rels/slideMaster1.xml.rels',enc.encode(mr));
  let ct=dec.decode(M.get('[Content_Types].xml'));
  ct=ct.replace('</Types>',L.map((l,i)=>`<Override PartName="/ppt/slideLayouts/slideLayout${i+2}.xml" ContentType="${PR}slideLayout+xml"/>`).join('')+'</Types>');
  M.set('[Content_Types].xml',enc.encode(ct));
  L.forEach((l,i)=>{M.set(`ppt/slideLayouts/slideLayout${i+2}.xml`,enc.encode(layoutXml(l[0],l[1],l[2])));M.set(`ppt/slideLayouts/_rels/slideLayout${i+2}.xml.rels`,enc.encode(H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>`))});
  /* the Blank layout gets its proper marker */
  let l1=dec.decode(M.get('ppt/slideLayouts/slideLayout1.xml'));if(!/preserve=/.test(l1))M.set('ppt/slideLayouts/slideLayout1.xml',enc.encode(l1.replace('type="blank"','type="blank" preserve="1"')));
  /* slides */
  for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const sx='ppt/slides/slide'+n+'.xml',rx='ppt/slides/_rels/slide'+n+'.xml.rels';if(!M.has(rx))continue;
   try{const r=plan(dec.decode(M.get(sx)),n-1);if(!r||r.lay==='blank')continue;
    M.set(sx,enc.encode(new XMLSerializer().serializeToString(r.doc)));
    let rels=dec.decode(M.get(rx));rels=rels.replace('../slideLayouts/slideLayout1.xml','../slideLayouts/slideLayout'+LAY[r.lay]+'.xml');M.set(rx,enc.encode(rels))}catch(e){console.warn('b3-7 slide',n,e)}}
  return zip([...M.entries()])}catch(e){console.warn('b3-7',e);return b}};
}catch(err){console.warn('SlideBeta batch3 step 7',err)}})();
;
/* JS#177 id=sf-editable-b3-7h (L22485-22485) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-7]'))hp.insertAdjacentHTML('beforeend','<table data-b3-7><tr><td>Master slide and layouts in PowerPoint</td><td>The .pptx now has a real slide master with title and text styles, and five layouts: Title Slide, Title and Content, Section Header, Title Only and Blank. Each slide picks the layout that fits it, and its title (plus subtitle or main text) is a real placeholder. In PowerPoint, use Home \u2192 New Slide and Layout to add or switch slides, and Reset to put placeholders back in the layout position. Fonts and colours follow Design \u2192 Variants</td></tr></table>')}catch(e){}})();
;
/* JS#178 id=sf-editable-b3-8 (L22486-22584) */
/* ---- Batch 3, step 8: slide numbers, footers and hyperlinks. The footer text and slide number become real PowerPoint footer and slide-number placeholders (the number is a live field), the master and every layout get footer and number placeholders, links inside text become clickable PowerPoint links, and link hotspots and linked pictures become clickable areas (web address or jump to a slide) ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.post||!Px.unzip||Px.b38)return;Px.b38=1;Px.fl8=[];Px.hl8=[];Px.hs8=[];
const E=12700,enc=new TextEncoder(),dec=new TextDecoder();
const PL=h=>typeof plain==='function'?plain(h):String(h);
const xa=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const RT='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
/* an invisible tag (zero-width characters, no line break and no width) marks each link run so it can be found again in the finished file */
const MKR=/\u2060[\u200C\u200D]+\u2060/g,MKT=/\u2060[\u200C\u200D]+\u2060/;
const mk=i=>'\u2060'+i.toString(2).split('').map(c=>c==='1'?'\u200D':'\u200C').join('')+'\u2060';
const unmk=s=>parseInt(s.slice(1,-1).split('').map(c=>c==='\u200D'?'1':'0').join(''),2);
const okUrl=u=>/^(https?:|mailto:|tel:)/i.test(u);
const prep=h=>{const t=document.createElement('template');t.innerHTML=h;const hr=[];
 t.content.querySelectorAll('a[href]').forEach(a=>{const u=(a.getAttribute('href')||'').trim();if(!okUrl(u))return;let i=hr.indexOf(u);if(i<0)i=hr.push(u)-1;
  const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),ns=[];let n;while((n=w.nextNode()))ns.push(n);
  ns.forEach(n=>{if(n.nodeValue.trim())n.nodeValue=n.nodeValue.replace(/^(\s*)/,'$1'+mk(i+1))})});
 return{h:t.innerHTML,hr}};
/* measure the footer, the slide number and the clickable areas exactly as the picture draws them */
const study=(h,th,fi)=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';
 const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=PL(h)+(typeof ft==='function'&&fi!=null&&fi>=1?ft(fi):'');host.appendChild(el);document.body.appendChild(host);
 const o={f:null,hs:[]};
 try{const R0=el.getBoundingClientRect();
  const fr=[...el.querySelectorAll('.ftr')].find(n=>!n.classList.contains('sflogo')&&n.querySelector('span'));
  if(fr){const eo=+getComputedStyle(fr).opacity||1,sp=[...fr.querySelectorAll(':scope > span')];
   const rc=n=>{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return{x:r.left-R0.left,y:r.top-R0.top,w:r.width,h:r.height,c:c.color,eo,fs:parseFloat(c.fontSize)||16,f:c.fontFamily.split(',')[0].replace(/["']/g,'').trim(),t:n.textContent.trim()}};
   const a=sp[0]&&sp[0].textContent.trim()?rc(sp[0]):null,b=sp[1]&&sp[1].textContent.trim()?rc(sp[1]):null;if(a||b)o.f={foot:a,num:b}}
  const seen=new Set();
  el.querySelectorAll('[data-go],[data-href],a[href]').forEach(n=>{if(n.closest('.ftr')||seen.has(n))return;
   let url=null,go=null;
   if(n.hasAttribute('data-go')){const g=parseInt(n.getAttribute('data-go'),10);if(g>=1)go=g}
   else if(n.hasAttribute('data-href')){const u=(n.getAttribute('data-href')||'').trim();if(okUrl(u))url=u}
   else{const u=(n.getAttribute('href')||'').trim();if(!okUrl(u)||n.textContent.trim()||!n.querySelector('img'))return;url=u}
   if(!url&&!go)return;seen.add(n);const r=n.getBoundingClientRect();if(r.width<4||r.height<4)return;
   o.hs.push({x:r.left-R0.left,y:r.top-R0.top,w:r.width,h:r.height,url,go,label:(n.textContent||'').replace(/\s+/g,' ').trim().slice(0,40)})})
 }finally{host.remove()}
 return o};
const _shot=window.shot;
window.shot=async function(h,th,fi,keep,jpg){
 if(!Px.on||keep||typeof h!=='string')return _shot.apply(this,arguments);
 const k=Px.cur;let st={f:null,hs:[]},pr=null,args=[...arguments];
 try{st=study(h,th,fi)}catch(e){console.warn('b3-8 study',e)}
 try{if(/<a\s[^>]*href/i.test(h)){pr=prep(h);args[0]=pr.h}}catch(e){console.warn('b3-8 links',e)}
 (Px.fl8=Px.fl8||[])[k]=st.f;(Px.hs8=Px.hs8||[])[k]=st.hs;(Px.hl8=Px.hl8||[])[k]=pr?pr.hr:[];
 /* with a real footer the text is left out of the picture and of the text boxes (a logo stays in the picture) */
 const D=typeof deck!=='undefined'?deck:null,f0=D&&D.foot,n0=D&&D.num,hide=!!(st.f&&D);
 if(hide){D.foot='';D.num=false}
 try{return await _shot.apply(this,args)}finally{if(hide){D.foot=f0;D.num=n0}}};
/* ---- file parts ---- */
const GUID='{B6F15528-21DE-4FAA-801E-634DDDAF4B2B}';
const col=(c,eo)=>{const m=(String(c).match(/[\d.]+/g)||[0,0,0]).map(Number),h=m.slice(0,3).map(n=>(n|0).toString(16).padStart(2,'0')).join(''),al=(m.length>3?m[3]:1)*(eo==null?1:eo);return`<a:srgbClr val="${h}">${al<.995?`<a:alpha val="${Math.max(0,Math.round(al*1e5))}"/>`:''}</a:srgbClr>`};
const fam=f=>xa(/system-ui|apple|sans-serif/.test(f)?'Calibri':f);
const rpr=o=>`<a:rPr lang="en-US" sz="${Math.round(o.fs*100)}" b="0" i="0"><a:solidFill>${col(o.c,o.eo)}</a:solidFill><a:latin typeface="${fam(o.f)}"/></a:rPr>`;
const BP='<a:bodyPr wrap="square" lIns="50800" tIns="0" rIns="50800" bIns="0" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>';
const shell=(id,nm,ph,x,y,w,h,body)=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${nm}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x*E)}" y="${Math.round(y*E)}"/><a:ext cx="${Math.round(w*E)}" cy="${Math.round(h*E)}"/></a:xfrm></p:spPr><p:txBody>${BP}${body}</p:txBody></p:sp>`;
const footXml=(f,n)=>{let s='';const nx=f.num?f.num.x:916;
 if(f.foot){const x=f.foot.x-4,w=Math.max(60,Math.min(f.foot.w+90,nx-14-x));s+=shell(41001,'Footer Placeholder 1','type="ftr" sz="quarter" idx="11"',x,f.foot.y,w,f.foot.h,`<a:p><a:pPr algn="l"/><a:r>${rpr(f.foot)}<a:t>${xa(f.foot.t)}</a:t></a:r></a:p>`)}
 if(f.num){const r=f.num.x+f.num.w+4,w=Math.max(80,f.num.w+40);s+=shell(41002,'Slide Number Placeholder 2','type="sldNum" sz="quarter" idx="12"',r-w,f.num.y,w,f.num.h,`<a:p><a:pPr algn="r"/><a:fld id="${GUID}" type="slidenum">${rpr(f.num)}<a:t>${n}</a:t></a:fld></a:p>`)}
 return s};
const ext='<a:extLst><a:ext uri="{A12FA001-AC4F-418D-AE19-62706E023703}"><ahyp:hlinkClr xmlns:ahyp="http://schemas.microsoft.com/office/drawing/2018/hyperlinkcolor" val="tx"/></a:ext></a:extLst>';
const hotXml=(o,rid,id)=>{const nm=xa((o.go?'Go to slide '+o.go:'Link')+(o.label?': '+o.label:''));const act=o.go?' action="ppaction://hlinksldjump"':'';
 return`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${nm}" descr="${xa(o.go?'Jump to slide '+o.go:o.url)}"><a:hlinkClick r:id="${rid}"${act}/></p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(o.x*E)}" y="${Math.round(o.y*E)}"/><a:ext cx="${Math.round(o.w*E)}" cy="${Math.round(o.h*E)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="000000"><a:alpha val="1000"/></a:srgbClr></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`};
/* master and layout placeholders: Insert > Header and Footer works, and footer and number follow the layout */
const mph=(id,nm,ph,x,w,algn,fld)=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${nm}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x*E}" y="${500*E}"/><a:ext cx="${w*E}" cy="${28*E}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr vert="horz" lIns="50800" tIns="0" rIns="50800" bIns="0" rtlCol="0" anchor="ctr"/><a:lstStyle><a:lvl1pPr algn="${algn}"><a:defRPr sz="1600"><a:solidFill><a:schemeClr val="tx1"><a:alpha val="60000"/></a:schemeClr></a:solidFill></a:defRPr></a:lvl1pPr></a:lstStyle><a:p>${fld?`<a:fld id="${GUID}" type="slidenum"><a:rPr lang="en-US"/><a:t>\u2039#\u203A</a:t></a:fld>`:''}<a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`;
const lph=(id,nm,ph,fld)=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${nm}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p>${fld?`<a:fld id="${GUID}" type="slidenum"><a:rPr lang="en-US"/><a:t>\u2039#\u203A</a:t></a:fld>`:''}<a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp>`;
const MF=mph(20,'Footer Placeholder 19','type="ftr" sz="quarter" idx="3"',44,560,'l',0),MN=mph(21,'Slide Number Placeholder 20','type="sldNum" sz="quarter" idx="4"',776,140,'r',1);
const LF=lph(20,'Footer Placeholder 19','type="ftr" sz="quarter" idx="11"',0),LN=lph(21,'Slide Number Placeholder 20','type="sldNum" sz="quarter" idx="12"',1);
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);
 try{const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);let any=false;
  const get=n=>dec.decode(M.get(n)),put=(n,s)=>M.set(n,enc.encode(s));
  /* master and layouts */
  const mp='ppt/slideMasters/slideMaster1.xml';
  if(M.has(mp)){const m=get(mp);if(!/type="sldNum"/.test(m)&&m.includes('</p:spTree>')){put(mp,m.replace('</p:spTree>',MF+MN+'</p:spTree>'));any=true}}
  for(let n=1;M.has('ppt/slideLayouts/slideLayout'+n+'.xml');n++){const lp='ppt/slideLayouts/slideLayout'+n+'.xml',l=get(lp);if(!/type="sldNum"/.test(l)&&l.includes('</p:spTree>')){put(lp,l.replace('</p:spTree>',LF+LN+'</p:spTree>'));any=true}}
  /* slides */
  for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const sx='ppt/slides/slide'+n+'.xml',rx='ppt/slides/_rels/slide'+n+'.xml.rels';if(!M.has(rx))continue;
   let x=get(sx),rels=get(rx),rl='',add='',hot='',ch=false;
   const hr=(Px.hl8||[])[n-1]||[],f=(Px.fl8||[])[n-1],hs=(Px.hs8||[])[n-1]||[];
   /* links inside text */
   if(hr.length&&MKT.test(x)){const used=new Map();
    x=x.replace(/<a:r>((?:(?!<\/a:rPr>)[\s\S])*)<\/a:rPr><a:t>(\u2060[\u200C\u200D]+\u2060)([\s\S]*?)<\/a:t><\/a:r>/g,(all,pre,tag,txt)=>{const u=hr[unmk(tag)-1];if(!u)return`<a:r>${pre}</a:rPr><a:t>${txt}</a:t></a:r>`;
     let rid=used.get(u);if(!rid){rid='rIdSfH'+(used.size+1);used.set(u,rid);rl+=`<Relationship Id="${rid}" Type="${RT}hyperlink" Target="${xa(u)}" TargetMode="External"/>`}
     return`<a:r>${pre}<a:hlinkClick r:id="${rid}">${ext}</a:hlinkClick></a:rPr><a:t>${txt}</a:t></a:r>`});ch=true}
   if(MKT.test(x)){x=x.replace(MKR,'');ch=true}
   /* footer and slide number */
   if(f&&(f.foot||f.num)){add+=footXml(f,n);ch=true}
   /* hotspots and linked pictures */
   hs.forEach((o,k)=>{const rid='rIdSfHot'+(k+1);
    if(o.go){if(Px.sub8||!M.has('ppt/slides/slide'+o.go+'.xml'))return;rl+=`<Relationship Id="${rid}" Type="${RT}slide" Target="slide${o.go}.xml"/>`}
    else rl+=`<Relationship Id="${rid}" Type="${RT}hyperlink" Target="${xa(o.url)}" TargetMode="External"/>`;
    hot+=hotXml(o,rid,41100+k);ch=true});
   if(!ch)continue;
   const e=x.lastIndexOf('</p:spTree>');if(e<0)continue;
   put(sx,x.slice(0,e)+add+hot+x.slice(e));if(rl)put(rx,rels.replace('</Relationships>',rl+'</Relationships>'));any=true}
  return any?zip([...M.entries()]):b}catch(e){console.warn('b3-8',e);return b}};
const _ex=window.exportPptx;window.exportPptx=async function(only){Px.fl8=[];Px.hl8=[];Px.hs8=[];Px.sub8=Array.isArray(only);return _ex.apply(this,arguments)};
}catch(err){console.warn('SlideBeta batch3 step 8',err)}})();
;
/* JS#179 id=sf-editable-b3-8h (L22585-22585) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-8]'))hp.insertAdjacentHTML('beforeend','<table data-b3-8><tr><td>Slide numbers, footers and links in PowerPoint</td><td>The footer text and slide number download as real footer and slide-number placeholders: the number is a live field that renumbers when you move slides, and Insert \u2192 Header &amp; Footer works because the master and every layout carry both. Links you add with \ud83d\udd17 Link are clickable in PowerPoint (Ctrl+click while editing, a plain click in Slide Show). Link hotspots, and pictures with a link, become clickable areas that open the web address or jump to the slide you chose. The first slide has no footer, as in SlideBeta</td></tr></table>')}catch(e){}})();
;
/* JS#180 id=sf-editable-b3-9 (L22586-22707) */
/* ---- Batch 3, step 9: round trip. A .pptx downloaded from SlideBeta carries a compressed copy of the editable deck in a standard PowerPoint custom-data part, and every slide is named. Opening that file again restores the real editable slides (charts, shapes, positions, animations), merges text you changed in PowerPoint, follows the slide order you left, takes your notes, hidden slides and brand-new slides, instead of flattening to text and pictures ---- */
(()=>{try{
const Px=window.sfPx;if(!Px||!Px.x||!Px.post||!Px.unzip||!Px.b38||Px.b39)return;Px.b39=1;
const enc=new TextEncoder(),dec=new TextDecoder();
const NSD='urn:slidebeta:deck',RT='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',PRT='application/vnd.openxmlformats-officedocument.';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),CE=' contenteditable="true"';
const say=m=>{const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui;max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),5000)};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pipe=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const gz=u=>pipe(u,new CompressionStream('gzip')),gunz=u=>pipe(u,new DecompressionStream('gzip'));
const XD=s=>new DOMParser().parseFromString(s,'application/xml');
const all=(n,l)=>[...n.getElementsByTagName('*')].filter(x=>l==='*'||x.localName===l);
const norm=p=>{const o=[];p.split('/').forEach(s=>{if(s==='..')o.pop();else if(s&&s!=='.')o.push(s)});return o.join('/')};
const inPh=p=>{for(let a=p;a;a=a.parentNode){if(a.localName==='sp'){const ph=all(a,'ph')[0],t=ph&&ph.getAttribute('type')||'';return /^(sldNum|ftr|dt|hdr)$/.test(t)}}return false};
/* the text of a slide as a list of paragraphs, footer and number left out: used to see what changed in PowerPoint */
const fpOf=doc=>all(doc,'p').filter(p=>!inPh(p)).map(p=>all(p,'t').map(t=>t.textContent).join('').trim()).filter(Boolean);
/* ---- export: name every slide and embed the deck ---- */
const _ex=window.exportPptx;
window.exportPptx=async function(only){
 try{const L=Array.isArray(only)?only:deck.slides,meta={app:'slidebeta',name:deck.name,theme:deck.theme,tr:deck.tr||'',num:!!deck.num,foot:deck.foot||'',logo:deck.logo||null,brand:deck.brand||null,auto:deck.auto||0,useT:!!deck.useT,target:deck.target||0,loop:!!deck.loop,cfg:deck.cfg||null,show:deck.show||null,meta:deck.meta||null,handout:deck.handout||null,final:deck.final||0,trDur:deck.trDur||0,trDir:deck.trDir||''};
  Px.rt9={id:Math.random().toString(36).slice(2,8),meta,slides:JSON.parse(JSON.stringify(L))}}catch(e){Px.rt9=null;console.warn('b3-9 snapshot',e)}
 return _ex.apply(this,arguments)};
const _post=Px.post;
Px.post=async blob=>{const b=await _post(blob);const R=Px.rt9;Px.rt9=null;if(!R||!window.CompressionStream)return b;
 try{const files=Px.unzip(new Uint8Array(await b.arrayBuffer()));if(!files)return b;const M=new Map(files);
  if(!M.has('ppt/_rels/presentation.xml.rels')||!M.has('[Content_Types].xml'))return b;
  const slides=R.slides;
  for(let n=1;M.has('ppt/slides/slide'+n+'.xml');n++){const sx='ppt/slides/slide'+n+'.xml';let x=dec.decode(M.get(sx));const key='sf'+R.id+'_'+n;
   x=x.replace(/<p:cSld(?=[\s>])([^>]*)>/,(m,a)=>/\sname=/.test(a)?m:`<p:cSld name="${key}"${a}>`);M.set(sx,enc.encode(x));
   if(slides[n-1]){slides[n-1].__k=key;slides[n-1].__fp=fpOf(XD(x))}}
  const payload=b64(await gz(enc.encode(JSON.stringify(Object.assign({},R.meta,{slides})))));
  const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',G='{5E0F2C1A-7B34-4B8E-9C61-5F1D2A9B7C40}';
  M.set('customXml/item1.xml',enc.encode(H+`<sfdeck xmlns="${NSD}" v="1" enc="gz64">${payload}</sfdeck>`));
  M.set('customXml/itemProps1.xml',enc.encode(H+`<ds:datastoreItem ds:itemID="${G}" xmlns:ds="http://schemas.openxmlformats.org/officeDocument/2006/customXml"><ds:schemaRefs><ds:schemaRef ds:uri="${NSD}"/></ds:schemaRefs></ds:datastoreItem>`));
  M.set('customXml/_rels/item1.xml.rels',enc.encode(H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}customXmlProps" Target="itemProps1.xml"/></Relationships>`));
  let pr=dec.decode(M.get('ppt/_rels/presentation.xml.rels'));M.set('ppt/_rels/presentation.xml.rels',enc.encode(pr.replace('</Relationships>',`<Relationship Id="rIdSfDeck" Type="${RT}customXml" Target="../customXml/item1.xml"/></Relationships>`)));
  let ct=dec.decode(M.get('[Content_Types].xml'));M.set('[Content_Types].xml',enc.encode(ct.replace('</Types>',`<Override PartName="/customXml/itemProps1.xml" ContentType="${PRT}customXmlProperties+xml"/></Types>`)));
  return zip([...M.entries()])}catch(e){console.warn('b3-9',e);return b}};
/* ---- import ---- */
async function unzipA(buf){const v=new DataView(buf),u=new Uint8Array(buf),td=new TextDecoder();let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('not a .pptx file');
 const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out={};
 for(let i=0;i<n&&v.getUint32(p,true)===0x02014b50;i++){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true);
  const name=td.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  out[name]=async()=>{const s=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),d=u.subarray(s,s+cs);return m===0?d:pipe(d,new DecompressionStream('deflate-raw'))}}
 out.__text=async k=>out[k]?td.decode(await out[k]()):null;return out}
const readSF=async f=>{if(!window.DecompressionStream)return null;const z=await unzipA(await f.arrayBuffer());
 for(const k of Object.keys(z).filter(k=>/^customXml\/item\d+\.xml$/.test(k))){const t=await z.__text(k);if(!t||t.indexOf(NSD)<0)continue;
  const root=XD(t).documentElement;if(!root||root.namespaceURI!==NSD)continue;const body=(root.textContent||'').trim();let json;
  if(root.getAttribute('enc')==='gz64')json=dec.decode(await gunz(unb64(body)));else json=dec.decode(unb64(body));
  const d=JSON.parse(json);if(d&&d.app==='slidebeta'&&Array.isArray(d.slides))return{z,data:d}}
 return null};
const nz=s=>s.replace(/\s+/g,' ').trim(),reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* put text edited in PowerPoint back into the original slide HTML, paragraph by paragraph */
const applyEdits=(h,pairs)=>{const t=document.createElement('template');t.innerHTML=h;let miss=0;
 const texts=()=>{const o=[],w=document.createTreeWalker(t.content,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const p=n.parentNode;if(p&&p.closest&&p.closest('style,script'))continue;o.push(n)}return o};
 for(const [o,nw] of pairs){const ol=o.toLowerCase(),tn=texts();
  let hit=tn.find(n=>nz(n.nodeValue).toLowerCase()===ol);
  if(hit){const m=hit.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);hit.nodeValue=m[1]+nw+m[2];continue}
  hit=tn.find(n=>nz(n.nodeValue).toLowerCase().includes(ol));
  if(hit){hit.nodeValue=nz(hit.nodeValue).replace(new RegExp(reEsc(o),'i'),()=>nw);continue}
  const els=[...t.content.querySelectorAll('*')].filter(e=>!e.closest('style,script,svg')&&nz(e.textContent).toLowerCase()===ol),el=els[els.length-1];
  if(el){let first=true;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){if(first){n.nodeValue=nw;first=false}else n.nodeValue=''}if(!first)continue}
  miss++}
 return{h:t.innerHTML,miss}};
const b64img=async(z,t)=>{const ex=((t.match(/\.(\w+)$/)||[])[1]||'').toLowerCase(),mt={png:'png',jpg:'jpeg',jpeg:'jpeg',gif:'gif',webp:'webp'}[ex];if(!mt||!z[t])return null;const u=await z[t]();return u.length>1.5e6?null:'data:image/'+mt+';base64,'+b64(u)};
async function roundTrip(f,sf,replace){
 const {z,data}=sf;
 try{
  const rels=async path=>{const d=path.replace(/[^/]+$/,''),t=await z.__text(d+'_rels/'+path.replace(/^.*\//,'')+'.rels'),m={};
   if(t)all(XD(t),'Relationship').forEach(r=>{const g=r.getAttribute('Target');m[r.getAttribute('Id')]={t:g[0]==='/'?g.slice(1):norm(d+g),y:r.getAttribute('Type')||''}});return m};
  const pr=await rels('ppt/presentation.xml'),pres=XD(await z.__text('ppt/presentation.xml'));
  const sfiles=all(pres,'sldId').map(s=>pr[s.getAttribute('r:id')]).filter(Boolean).map(r=>r.t);
  if(!sfiles.length)throw new Error('no slides found');
  const byKey=new Map(data.slides.map(s=>[s.__k,s]));
  const S=[],st={ok:0,edit:0,miss:0,struct:[],fresh:0,skip:0};
  for(let i=0;i<sfiles.length;i++){
   const doc=XD(await z.__text(sfiles[i])),rl=await rels(sfiles[i]),csld=all(doc,'cSld')[0],key=csld&&csld.getAttribute('name')||'',fp=fpOf(doc);
   const hide=doc.documentElement.getAttribute('show')==='0';
   let nt;const nr=Object.values(rl).find(r=>/notesSlide$/.test(r.y));
   if(nr){const t=await z.__text(nr.t);nt=t?all(XD(t),'sp').filter(s=>{const p=all(s,'ph')[0];return p&&p.getAttribute('type')==='body'}).map(s=>all(s,'p').map(p=>all(p,'t').map(t=>t.textContent).join('').trim()).filter(Boolean).join('\n')).join('\n').trim():''}else nt='';
   const orig=byKey.get(key);
   if(orig){const o=JSON.parse(JSON.stringify(orig)),ofp=o.__fp||[];delete o.__k;delete o.__fp;
    if(JSON.stringify(ofp)!==JSON.stringify(fp)){
     if(ofp.length===fp.length){const r=applyEdits(o.h,ofp.map((a,j)=>[a,fp[j]]).filter(([a,b])=>a!==b));o.h=r.h;st.edit++;st.miss+=r.miss}
     else st.struct.push(i+1)}
    if(nt!==String(o.n||'').trim()){if(nt)o.n=nt;else delete o.n}
    if(hide)o.hide=true;else delete o.hide;
    st.ok++;S.push(o);continue}
   /* a slide added in PowerPoint: title and text become a normal editable slide */
   let title='';const body=[],imgs=[];
   for(const el of all(doc,'*')){const k=el.localName;
    if(k==='sp'){const ph=all(el,'ph')[0],ty=ph&&ph.getAttribute('type')||'';if(/^(sldNum|ftr|dt|hdr)$/.test(ty))continue;
     const ps=all(el,'p').map(p=>all(p,'t').map(t=>t.textContent).join('').trim()).filter(Boolean);if(!ps.length)continue;
     if(/title/i.test(ty)&&!title)title=ps.join(' ');else body.push(...ps)}
    else if(k==='pic'){const bl=all(el,'blip')[0],r=bl&&rl[bl.getAttribute('r:embed')],u=r&&await b64img(z,r.t);if(u)imgs.push(u);else if(r)st.skip++}}
   const li=body.map(t=>`<li${CE}>${esc(t)}</li>`).join(''),tx=body.length>1?`<ul>${li}</ul>`:body.length?`<p${CE}>${esc(body[0])}</p>`:'',
    im=imgs.map(s=>`<img src="${s}" alt="" style="max-width:100%;max-height:340px;object-fit:contain;border-radius:10px">`).join('');
   const sl={h:`<div class="s">${title?`<h2${CE}>${esc(title)}</h2>`:''}${tx}${im}</div>`};if(nt)sl.n=nt;if(hide)sl.hide=true;S.push(sl);st.fresh++}
  const rep=replace||(await sfConfirm('This PowerPoint was made by SlideBeta, so its editable slides can be restored exactly.\nReplace the current deck, or add its slides after the current slide?','Replace','Add'));if(rep===null)return{cancelled:true,slides:0,warnings:[]};
  const idc=v=>String(v==null?'':v).replace(/[^\w-]/g,'');
  if(rep){const prj=Object.assign({},data,{slides:S});const fileObj=new File([JSON.stringify(prj)],'roundtrip.slidebeta.json',{type:'application/json'});
   const c0=window.confirm;window.confirm=()=>true;try{await document.querySelector('#pf').onchange({target:{files:[fileObj],value:''}})}finally{window.confirm=c0}}
  else{S.forEach(x=>{x.h=typeof sfClean==='function'?sfClean(x.h):x.h;if(x.n!=null)x.n=String(x.n);if(x.th!=null)x.th=idc(x.th);if(x.tr!=null)x.tr=idc(x.tr)});deck.slides.splice(cur+1,0,...S);go(cur+1)}
  const parts=[`${st.ok} editable slide${st.ok===1?'':'s'} restored`];
  if(st.edit)parts.push(`text changes merged on ${st.edit}`+(st.miss?` (${st.miss} edit${st.miss>1?'s':''} could not be placed)`:''));
  if(st.struct.length)parts.push(`slide${st.struct.length>1?'s':''} ${st.struct.join(', ')}: text boxes were added or removed in PowerPoint, so the SlideBeta layout was kept`);
  if(st.fresh)parts.push(`${st.fresh} new slide${st.fresh>1?'s':''} added as text`);
  if(st.skip)parts.push(`${st.skip} picture${st.skip>1?'s':''} skipped`);
  say(parts.join(' · ')+'. Undo brings the old deck back.');
 }catch(err){say('Could not open that file: '+err.message)}}
const isPp=f=>f&&/\.pptx$/i.test(f.name);
window.sfRoundTrip={read:readSF,run:roundTrip};
/* catch the file before the older importers see it; files without a SlideBeta copy go to them unchanged */
addEventListener('change',async e=>{const t=e.target;if(!t||t.tagName!=='INPUT'||t.type!=='file'||!/pptx/i.test(t.accept||''))return;const f=t.files&&t.files[0];if(!isPp(f))return;
 e.stopImmediatePropagation();let sf=null;try{sf=await readSF(f)}catch(x){console.warn('b3-9 read',x)}
 if(sf){t.value='';await roundTrip(f,sf)}else if(typeof t.onchange==='function')t.onchange({target:t})},true);
addEventListener('drop',async e=>{const f=[...(e.dataTransfer&&e.dataTransfer.files||[])].find(isPp);if(!f)return;e.stopImmediatePropagation();e.preventDefault();
 let sf=null;try{sf=await readSF(f)}catch(x){console.warn('b3-9 read',x)}
 if(sf)await roundTrip(f,sf);else{const i=document.querySelector('#pimf');if(i&&i.onchange)i.onchange({target:{files:[f],value:''}})}},true);
}catch(err){console.warn('SlideBeta batch3 step 9',err)}})();
;
/* JS#181 id=sf-editable-b3-9h (L22708-22708) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b3-9]'))hp.insertAdjacentHTML('beforeend','<table data-b3-9><tr><td>Round trip: PowerPoint and back</td><td>A .pptx downloaded from SlideBeta carries a hidden copy of your editable deck. Open it again (Open PowerPoint or Import .pptx, or drop the file on the page) and the real slides come back with charts, shapes, positions and animations, not a flat picture. Text you changed in PowerPoint is merged in, and slide order, notes, hidden slides and new slides follow the file. If you added or removed text boxes on a slide in PowerPoint, that slide keeps its SlideBeta layout and a message tells you which. Charts edited in PowerPoint are not read back. Files from other sources open as before</td></tr></table>')}catch(e){}})();
;
/* JS#182 id=sf-b4-1 (L22709-22737) */
/* ===== Batch 4, step 1: colours and opacity layers. Modern CSS colours (color-mix, color(), oklch, lab, hwb) used to come out of the PowerPoint export as near-black, so mixed-colour circles, overlaps, glass cards and tinted bars turned grey. Every colour read during a PowerPoint download is now turned into plain sRGB first. ===== */
(()=>{try{
if(window.sfCol)return;
const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
const CF=/(?:color-mix|color|oklch|oklab|lab|lch|hwb)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g,COLP=/(?:color-mix|color|oklch|oklab|lab|lch|hwb)\(/;
const cache=new Map(),r255=v=>Math.max(0,Math.min(255,Math.round(v)));
const alphaOf=a=>a==null?1:(/%$/.test(a)?parseFloat(a)/100:parseFloat(a));
const fmt=(r,g,b,a)=>a>=0.999?`rgb(${r}, ${g}, ${b})`:`rgba(${r}, ${g}, ${b}, ${+a.toFixed(4)})`;
const conv=s=>{let v=cache.get(s);if(v)return v;
 const m=s.match(/^color\(\s*(srgb|srgb-linear|display-p3)\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)\s*(?:\/\s*([\d.%]+)\s*)?\)$/i);
 try{
  if(m&&m[1].toLowerCase()==='srgb'){v=fmt(r255(m[2]*255),r255(m[3]*255),r255(m[4]*255),alphaOf(m[5]))}
  else{/* any other colour space: let the browser convert an opaque copy, keep the alpha separately */
   const am=s.match(/\/\s*([\d.]+%?)\s*\)$/),a=am?alphaOf(am[1]):1,base=am?s.replace(/\s*\/\s*[\d.]+%?\s*\)$/,')'):s;
   cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=base;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;v=fmt(d[0],d[1],d[2],a)}
 }catch(e){v=s}
 if(cache.size>4000)cache.clear();cache.set(s,v);return v};
const fix=v=>typeof v==='string'&&COLP.test(v)?v.replace(CF,conv):v;
const og=window.getComputedStyle;
const S=window.sfCol={n:0,conv:fix,on(){return this.n>0},
 /* run f with colour fixing switched on */
 wrap(f){return function(){S.n++;let r;try{r=f.apply(this,arguments)}catch(e){S.n--;throw e}
   if(r&&typeof r.then==='function')return r.then(x=>{S.n--;return x},e=>{S.n--;throw e});S.n--;return r}}};
window.getComputedStyle=function(e,ps){const cs=og.call(window,e,ps);if(S.n<1)return cs;
 return new Proxy(cs,{get(t,p){const v=Reflect.get(t,p,t);if(typeof v==='function')return p==='getPropertyValue'?(n=>fix(t.getPropertyValue(n))):v.bind(t);return fix(v)}})};
if(typeof window.exportPptx==='function')window.exportPptx=S.wrap(window.exportPptx);
const Px=window.sfPx;if(Px&&typeof Px.post==='function')Px.post=S.wrap(Px.post);
}catch(err){console.warn('SlideBeta batch4 step 1',err)}})();
;
/* JS#183 id=sf-b4-2 (L22738-22738) */
/* Batch 4, step 2: repeat downloads. A second PowerPoint download started within 20 seconds of the first used to come out flat (one layout, no round-trip copy, shapes left in the picture) because the first download's leftover timer switched the shape reader off in the middle of the second. The timer is now cancelled when a new download starts. (Fixed in the exporter above.) */
;
/* JS#184 id=sf-b4-3 (L22739-22741) */
/* Batch 4, step 3: blend modes. A solid block with mix-blend-mode (multiply, screen, overlay, soft-light, darken, lighten, difference, exclusion, dodge, burn) on a plain background with nothing under it downloads as a real shape in the exact blended colour. Other blended blocks stay in the slide picture, and shapes below them that they overlap stay in the picture too (before this, a real shape could cover the blended overlap). */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b4-3]'))hp.insertAdjacentHTML('beforeend','<table data-b4-3><tr><td>Blend modes in PowerPoint</td><td>PowerPoint has no blend modes, so SlideBeta works out the colour the blend gives. A blended block on a plain background becomes a real shape in that colour (editable). Where a blended block overlaps other shapes, the overlap stays part of the slide picture so it keeps the same look; those parts are not separately editable</td></tr></table>')}catch(e){}})();
;
/* JS#185 id=sf-b4-4 (L22742-22742) */
/* Batch 4, step 4: real media objects. YouTube and Vimeo blocks download as PowerPoint online videos and .mp4/.mp3 addresses as linked video/audio objects with a poster picture, kept at the top level after the shapes are grouped (PowerPoint cannot group a video). The duplicate editable "Play" card under each one is dropped. WebM/OGV files, or any failure, fall back to the clickable picture. Set sfPx.realMedia=false to switch it off. (The code lives in the Batch 3 step 6 block above.) */
;
/* JS#186 id=sf-b4-5 (L22743-22745) */
/* Batch 4, step 5: baseline report in Help. All 5,750 templates export with 0 failures (average 22 shapes, 3.6 groups, 19.5 text runs; 139 with shadow/glow effects, 244 with freeform shapes). */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b4-5]'))hp.insertAdjacentHTML('beforeend','<table data-b4-5><tr><td>PowerPoint export test (before report)</td><td>All 5,750 templates were exported to PowerPoint: 0 failures. On average a template downloads as 22 real shapes, 3.6 groups and 19.5 text runs. 139 templates carry real shadow, glow or soft-edge effects and 244 carry freeform shapes (curved corners, skews). 143 take more than 3 seconds and 460 files are over 1.5 MB. Not tested in real PowerPoint</td></tr></table>')}catch(e){}})();
;
/* JS#187 id=sf-b4-6 (L22746-22748) */
/* Batch 4, step 6: blend modes over a plain solid block. A blended block (multiply, screen, overlay ...) that sits fully inside one plain solid, square-cornered block now downloads as a real shape in the exact blended colour, and the block under it stays a real shape too. Blends over gradients, pictures or several layers stay in the slide picture. */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-b4-6]'))hp.insertAdjacentHTML('beforeend','<table data-b4-6><tr><td>Blend modes over a card</td><td>A tint or overlay with a blend mode that sits on one plain coloured block (not only on the slide background) downloads as a real shape in the colour the blend gives, and the block under it stays editable. Blends over gradients, pictures, rounded blocks or several overlapping layers have no PowerPoint equivalent and stay part of the slide picture</td></tr></table>')}catch(e){}})();
;
/* JS#188 id=sf-b4-7 (L22749-22784) */
/* Batch 4, step 7: replace any picture or emoji icon with your own. Tap an emoji icon, a picture, or an empty picture slot on the slide, press "Replace image", pick a file. Emoji icons become the picture at the same size; existing pictures keep their position and size. "Restore emoji" puts an icon back. */
(()=>{try{
const $q=s=>document.querySelector(s),fr=()=>$q('#frame .slide');
const EMO=/\p{Extended_Pictographic}/u,ONLY=/^[\p{Extended_Pictographic}\p{Emoji_Component}\u200d\ufe0f\s]+$/u;
let last=null,target=null;
const toast=m=>{let t=$q('#sficot');if(!t){t=document.createElement('div');t.id='sficot';t.setAttribute('role','status');t.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#111e;color:#fff;padding:10px 16px;border-radius:12px;font:600 14px system-ui;z-index:99999;max-width:86vw;text-align:center;pointer-events:none';document.body.appendChild(t)}t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2600)};
const inSlide=el=>el&&el.nodeType===1&&fr()&&fr().contains(el)&&el!==fr()&&!el.closest('.ftr,.sflogo');
const isIcon=el=>{if(!inSlide(el))return false;if(el.dataset.sficoOrig!=null)return true;if(el.children.length)return false;const t=(el.textContent||'').trim();return !!t&&t.length<=24&&ONLY.test(t)&&EMO.test(t)};
const LEAD=/^\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)/u;
const leadInfo=el=>{if(!inSlide(el)||el.tagName==='IMG'||el.closest('svg'))return null;const f=el.firstChild;if(!f)return null;if(f.nodeType===1&&f.tagName==='IMG'&&f.dataset.sficoLead!=null)return{img:f,emo:f.dataset.sficoLead};if(f.nodeType===3){const m=f.textContent.match(LEAD);if(m)return{node:f,emo:m[1]}}return null};
const asPic=el=>{if(!inSlide(el))return null;if(el.tagName==='IMG')return el;if(el.classList.contains('imgslot')||el.classList.contains('fx')){const i=el.querySelector('img');if(i)return i;if(el.classList.contains('imgslot'))return el}
 if(el.querySelector&&el.children.length===1&&el.children[0].tagName==='IMG'&&!(el.textContent||'').trim())return el.children[0];return null};
const climb=n=>{for(let a=n&&n.nodeType===1?n:n&&n.parentElement;a&&a!==fr();a=a.parentElement){if(isIcon(a))return a;const p=asPic(a);if(p)return p;if(leadInfo(a))return a}return null};
const all=()=>{const s=new Set();fr().querySelectorAll('*').forEach(x=>{if(isIcon(x))s.add(x);else{const p=asPic(x);if(p)s.add(p);else if(leadInfo(x))s.add(x)}});return [...s]};
document.addEventListener('pointerdown',e=>{const f=fr();if(f&&f.contains(e.target))last=climb(e.target)||last},true);
const find=()=>{if(typeof sel!=='undefined'&&sel){const a=climb(sel);if(a)return a}if(last&&last.isConnected&&fr().contains(last))return last;const l=all();return l.length===1?l[0]:(l.length?'many':null)};
const shrink=(f,max)=>new Promise((ok,no)=>{const r=new FileReader();r.onerror=()=>no();r.onload=()=>{const im=new Image();im.onerror=()=>no();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);let s=c.toDataURL('image/png');if(s.length>(max>400?1200000:450000)||!/^image\/(png|gif|webp|svg)/.test(f.type)){const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d.width,d.height);x.drawImage(c,0,0);s=d.toDataURL('image/jpeg',.86)}ok(s)};im.src=r.result};r.readAsDataURL(f)});
const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.hidden=true;fi.id='sf_fi_img_picker3';fi.name='sf_fi_img_picker3';document.body.appendChild(fi);
const done=()=>{try{commit()}catch(e){}};
fi.onchange=async()=>{const f=fi.files[0];fi.value='';const el=target;target=null;if(!f||!el||!el.isConnected)return;if(!/^image\//.test(f.type)){toast('Please choose a picture file');return}
 try{const alt=(f.name||'image').replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ');
  if(el.tagName==='IMG'){el.src=await shrink(f,1000);el.alt=alt;el.removeAttribute('srcset');done();toast('Picture replaced');return}
  if(el.classList.contains('imgslot')){const src=await shrink(f,1000),im=document.createElement('img');im.src=src;im.alt=alt;el.innerHTML='';el.appendChild(im);done();toast('Picture added');return}
  const li=!isIcon(el)&&leadInfo(el);
  if(li){const src=await shrink(f,320);let im=li.img;if(!im){im=document.createElement('img');im.setAttribute('data-sfico-lead',li.emo);im.style.cssText='height:1.1em;width:auto;vertical-align:-.2em;object-fit:contain;display:inline-block;pointer-events:none';li.node.textContent=' '+li.node.textContent.replace(LEAD,'').replace(/^\s+/,'');el.insertBefore(im,li.node)}im.src=src;im.alt=alt;done();toast('Icon replaced with your picture');return}
  const src=await shrink(f,320);
  if(el.dataset.sficoOrig==null)el.dataset.sficoOrig=(el.textContent||'').trim();
  el.innerHTML='';const im=document.createElement('img');im.src=src;im.alt=alt;im.setAttribute('data-sfico','1');im.style.cssText='height:1.15em;width:auto;max-width:100%;object-fit:contain;display:block;pointer-events:none';el.appendChild(im);el.setAttribute('contenteditable','false');
  done();toast('Icon replaced with your picture')}catch(e){toast('Could not read that picture')}};
const go=()=>{let el=find();if(!el){toast('This slide has no picture or icon');return}if(el==='many'){toast('Tap the picture or icon you want to replace first, then press Replace image');return}
 if(el.tagName==='IMG'&&el.dataset.sfico){const p=el.parentElement;if(p&&p.dataset.sficoOrig!=null)el=p}
 target=el;fi.click()};
const back=()=>{let el=find();if(el&&el!=='many'&&el.tagName==='IMG'&&el.parentElement&&el.parentElement.dataset.sficoOrig!=null)el=el.parentElement;const lj=el&&el!=='many'&&leadInfo(el);if(lj&&lj.img){lj.img.replaceWith(document.createTextNode(lj.emo));done();toast('Emoji restored');return}if(!el||el==='many'||el.dataset.sficoOrig==null){toast('Tap a replaced icon first');return}el.textContent=el.dataset.sficoOrig;delete el.dataset.sficoOrig;el.setAttribute('contenteditable','true');done();toast('Emoji restored')};
window.sfPicAll=all;window.sfPicClimb=climb;const aim=$q('#aim');if(aim&&!$q('#icb')){aim.insertAdjacentHTML('afterend','<button class="btn" id="icb" title="Tap a picture or emoji icon on the slide, then press this to use your own picture instead">Replace image</button><button class="btn" id="icr" title="Put the original emoji back">Restore emoji</button>');$q('#icb').onclick=go;$q('#icr').onclick=back}
const hp=$q('#hlp');if(hp&&!hp.querySelector('[data-b4-7]'))hp.insertAdjacentHTML('beforeend','<table data-b4-7><tr><td>Replace a picture or icon</td><td>Tap any picture, empty picture slot or emoji icon on a slide, press Replace image and choose a file from your device. Pictures keep their place and size; emoji icons become the picture at the same size. Restore emoji puts an icon back</td></tr></table>')}catch(e){console.error('sf-b4-7',e)}})();
