;
/* JS#126 (L19735-19762) */
/* Charts step 1: old CSS bar charts (.bars) in every template become real editable graphs (data, colours, type) */
(()=>{
const conv=h=>{
 if(typeof h!=='string'||!/class="[^"]*\bbars\b/.test(h)||!window.sfChart)return h;
 const t=document.createElement('template');t.innerHTML=h;let n=0;
 t.content.querySelectorAll('.bars').forEach(b=>{
  const k=[...b.children].filter(c=>c.tagName==='DIV');if(k.length<2||k.length>12)return;
  const tx=k.map(c=>(c.textContent||'').trim());
  const V=tx.map(s=>{const m=s.replace(/,/g,'').match(/^-?\d+(\.\d+)?/);return m?Math.max(0,parseFloat(m[0])):NaN});
  const P=k.map(c=>parseFloat(c.style.height)||0);
  const ok=V.every(isFinite)&&V.some(v=>v>0);
  const vals=ok?V:P.map(v=>v||1);
  const lab=tx.map((s,i)=>ok||!s?'Item '+(i+1):s.slice(0,24));
  const w=document.createElement('div');
  w.innerHTML=sfChart('bar',lab,vals,'width:100%;height:'+(b.style.height||'270px')+';flex:none');
  b.replaceWith(w.firstElementChild);n++;
 });
 return n?t.innerHTML:h};
const _sk1=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_sk1.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_sk1.size>400)_sk1.clear();_sk1.add(s.h)}})}catch(e){console.warn('chart upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Template bar charts</h4><table><tr><td>Bar chart templates</td><td>Every bar chart in the templates is now a real graph: use 📊 Graph data to edit labels, values, colours and type (bar, line, area, donut, pie)</td></tr></table>');
})();
;
/* JS#127 (L19763-19796) */
/* Charts step 2: old conic-gradient donut / gauge templates become real editable donut-pie graphs */
(()=>{
const conv=h=>{
 if(typeof h!=='string'||!/class="[^"]*\bdonut\b/.test(h)||!window.sfChart)return h;
 const t=document.createElement('template');t.innerHTML=h;let n=0;
 t.content.querySelectorAll('.donut').forEach(d=>{
  if(d.closest('.chart'))return;
  const bg=d.getAttribute('style')||'',i=bg.indexOf('conic-gradient(');let ends=[45,75,100],cs=['','','var(--cd)'];
  if(i>=0){let dp=0,s=i+15,j=s;for(;j<bg.length;j++){const c=bg[j];if(c==='(')dp++;else if(c===')'){if(!dp)break;dp--}}
   const st=bg.slice(s,j).split(',').map(x=>x.trim());
   ends=st.map(x=>{const q=x.match(/(\d+(?:\.\d+)?)%\s*$/);return q?+q[1]:null});
   cs=st.map(x=>x.replace(/(\s+[\d.]+%?){1,2}\s*$/,''))}
  let prev=0,V=[],C=[];ends.forEach((e,k)=>{const end=e==null?100:e,v=end-prev;prev=Math.max(prev,end);if(v>0&&V.length<12){V.push(Math.round(v*100)/100);C.push(cs[k])}});
  if(V.length<2)return;
  const pal=window.sfPal||[];C=C.map((c,k)=>c===pal[k]?'':c);
  let L=V.length===2?['Reached','Remaining']:V.map((_,k)=>'Part '+String.fromCharCode(65+k));
  const nx=d.nextElementSibling,ps=nx?[...nx.querySelectorAll('p')]:[],
   rows=ps.map(p=>(p.textContent||'').match(/^\s*(\d+(?:\.\d+)?)\s*%\s*[·\-–—:|]\s*(.+?)\s*$/));
  if(ps.length&&rows.every(Boolean)&&rows.length<=12&&rows.length>=2){V=rows.map(r=>+r[1]);L=rows.map(r=>r[2].slice(0,24));C=C.slice(0,V.length);ps.forEach(p=>p.remove())}
  const w=parseFloat(d.style.width)||280,full=d.style.width==='100%';
  const sty=full?'width:100%;height:100%':'width:'+Math.round(w*1.7)+'px;height:'+(parseFloat(d.style.height)||w)+'px;flex:none'+(d.style.margin?';margin:'+d.style.margin:'');
  const x=document.createElement('div');x.innerHTML=sfChart('donut',L,V,sty,{c:C});
  d.replaceWith(x.firstElementChild);n++});
 return n?t.innerHTML:h};
const _sk2=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_sk2.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_sk2.size>400)_sk2.clear();_sk2.add(s.h)}})}catch(e){console.warn('donut upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Donut and gauge templates</h4><table><tr><td>Donut / gauge templates</td><td>Now real graphs: 📊 Graph data edits slices, values and colours, and can switch donut ↔ pie. The big number beside a gauge is separate text you still type yourself</td></tr></table>');
})();
;
/* JS#128 (L19797-19839) */
/* Charts step 3: ranking bars (.hb), progress bars (.pg) and funnels (.fun) become real editable horizontal-bar graphs */
(()=>{
const lb=s=>{s=(s||'').replace(/\s+/g,' ').trim();return s.length>16?s.slice(0,15)+'…':s||'Item'};
const mk=(L,V,h,s)=>{const x=document.createElement('div');x.innerHTML=sfChart('hbar',L,V,'width:100%;height:'+h+'px;flex:none'+(s||''));return x.firstElementChild};
const conv=h=>{
 if(typeof h!=='string'||!/class="[^"]*\b(hb|pg|fun)\b/.test(h)||!window.sfChart)return h;
 const t=document.createElement('template');t.innerHTML=h;const R=t.content;let n=0;
 const wv=i=>{const v=parseFloat(i&&i.style.width);return isFinite(v)?v:NaN};
 /* funnels: one chart per .fun */
 R.querySelectorAll('.fun').forEach(f=>{
  const k=[...f.children].filter(c=>c.tagName==='DIV');if(k.length<2||k.length>12)return;
  const L=[],V=[];k.forEach(c=>{const s=(c.textContent||'').replace(/\s+/g,' ').trim(),m=s.match(/^(.*?)\s*(\d[\d,]*(?:\.\d+)?)\b/),w=parseFloat(c.style.width);
   if(m&&m[1]){L.push(lb(m[1]));V.push(parseFloat(m[2].replace(/,/g,'')))}else{L.push(lb(s));V.push(isFinite(w)?w:1)}});
  if(V.some(v=>!isFinite(v)||v<0))return;
  f.replaceWith(mk(L,V,Math.min(340,k.length*62+20)));n++});
 /* rows (.hb) and progress bars (.pg): collect items, then merge neighbours into one graph */
 const items=[];
 R.querySelectorAll('.hb').forEach(r=>{const i=r.querySelector('i'),b=r.querySelector('b'),em=r.querySelector('em');let v=wv(i);if(!isFinite(v)&&em)v=parseFloat(em.textContent);
  if(isFinite(v))items.push({rows:[r],par:r.parentElement,L:lb(b&&b.textContent),V:v})});
 R.querySelectorAll('.pg').forEach(g=>{if(g.closest('.chart'))return;const v=wv(g.querySelector('i'));if(!isFinite(v))return;
  const par=g.parentElement,sp=par&&par!==R&&par.children.length<=3?[...par.children].find(c=>c!==g&&c.tagName==='SPAN'):null;
  if(sp&&par.querySelector('.pg')===g&&par.getAttribute('style')&&/flex/.test(par.getAttribute('style'))){items.push({rows:[par],par:par.parentElement,L:lb(sp.textContent),V:v,pgb:1});return}
  const p=g.previousElementSibling;if(p&&p.tagName==='P')items.push({rows:[p,g],par:par,L:lb(p.textContent.replace(/\s*[·\-–:]\s*[\d.,]+\s*%?\s*$/,'')),V:v,pgb:1})});
 const used=new Set();
 items.sort((a,b)=>(a.rows[0].compareDocumentPosition(b.rows[0])&4)?-1:1);
 for(let a=0;a<items.length;){let b=a+1;
  while(b<items.length&&b-a<12&&items[b].par===items[a].par&&items[b].rows[0].previousElementSibling===items[b-1].rows[items[b-1].rows.length-1])b++;
  const g=items.slice(a,b);
  if(g.length>=2&&!g.some(x=>x.rows.some(r=>used.has(r)))){
   const ch=mk(g.map(x=>x.L),g.map(x=>x.V),Math.min(340,g.length*60+20));if(g.every(x=>x.pgb))window.__sfPgm&&window.__sfPgm(ch);g[0].rows[0].before(ch);
   g.forEach(x=>x.rows.forEach(r=>{used.add(r);r.remove()}));n++}
  a=b}
 return n?t.innerHTML:h};
const _sk3=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_sk3.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_sk3.size>400)_sk3.clear();_sk3.add(s.h)}})}catch(e){console.warn('bar upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Ranking, progress and funnel templates</h4><table><tr><td>Ranking bars, progress bars, funnels</td><td>Now real horizontal-bar graphs: 📊 Graph data edits labels, values and colours, or switches the type. Bars are scaled to the largest value</td></tr></table>');
})();
;
/* JS#129 (L19840-19865) */
/* Charts step 4: static line / area chart templates become real editable graphs */
(()=>{
const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const conv=h=>{
 if(typeof h!=='string'||h.indexOf('viewBox="0 0 800 260"')<0||!window.sfChart)return h;
 const t=document.createElement('template');t.innerHTML=h;let n=0;
 t.content.querySelectorAll('svg').forEach(s=>{
  if(s.getAttribute('viewBox')!=='0 0 800 260'||s.closest('.chart'))return;
  const pl=s.querySelector('polyline');if(!pl)return;
  const ys=(pl.getAttribute('points')||'').trim().split(/\s+/).map(p=>parseFloat(p.split(',')[1]));
  if(ys.length<3||ys.length>12||ys.some(y=>!isFinite(y)))return;
  const V=ys.map(y=>Math.max(0,Math.round((260-y)/260*100))),L=V.map((_,i)=>MO[i]);
  const hh=parseFloat(s.style.height)||300,x=document.createElement('div');
  x.innerHTML=sfChart(s.querySelector('polygon')?'area':'line',L,V,'width:100%;height:'+hh+'px');
  s.replaceWith(x.firstElementChild);n++});
 return n?t.innerHTML:h};
const _sk4=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_sk4.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_sk4.size>400)_sk4.clear();_sk4.add(s.h)}})}catch(e){console.warn('line upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Line and area templates</h4><table><tr><td>Trend line, Cumulative growth</td><td>Now real graphs: 📊 Graph data edits the points (labels start as Jan, Feb…), colours and type</td></tr></table>');
})();
;
/* JS#130 (L19866-19912) */
/* Charts step 5: label + progress-bar rows inside cards, zigzag/flow/rail grids and text lists become one real editable horizontal-bar graph */
(()=>{
const lb=s=>{s=(s||'').replace(/\s+/g,' ').replace(/\s*[·\-–:]?\s*[\d.,]+\s*%?\s*$/,'').trim();return s.length>16?s.slice(0,15)+'…':s||'Item'};
const mk=(L,V,h,w)=>{const x=document.createElement('div');x.innerHTML=sfChart('hbar',L,V,'width:'+(w||'100%')+';height:'+h+'px;flex:none');return x.firstElementChild};
const conv=h=>{
 if(typeof h!=='string'||!/class="[^"]*\bpg\b/.test(h)||!window.sfChart)return h;
 const t=document.createElement('template');t.innerHTML=h;const R=t.content;let n=0;
 const items=[];
 R.querySelectorAll('.pg').forEach(g=>{
  if(g.closest('.chart'))return;
  const v=parseFloat(g.firstElementChild&&g.firstElementChild.style.width);if(!isFinite(v))return;
  const par=g.parentElement;if(!par)return;
  let label='',row=null;
  /* A: <div flex><b>Label</b><div.pg></div> (optionally inside a width wrapper) */
  const b=par.querySelector(':scope > b,:scope > span,:scope > p,:scope > h3');
  if(b&&b.nextElementSibling===g&&par.children.length<=3){
   label=b.textContent;row=par;
   const w=par.parentElement;
   if(w&&w.children.length===1&&w.getAttribute('style')&&/width/.test(w.getAttribute('style')))row=w}
  /* B: <div flex space-between><span>Label</span><span>78%</span></div><div.pg> */
  else{const p=g.previousElementSibling;
   if(p&&p.tagName==='DIV'&&p.children.length>=1&&p.children.length<=3&&!p.querySelector('.pg')&&p.querySelector('span,b')){
    label=p.firstElementChild.textContent;row=[p,g]}}
  if(!row)return;
  const rows=Array.isArray(row)?row:[row];
  items.push({rows,par:rows[0].parentElement,L:lb(label),V:v,w:(rows[0].getAttribute('style')||'').match(/width:\s*([\d.]+%)/)})});
 const used=new Set();
 items.sort((a,b)=>(a.rows[0].compareDocumentPosition(b.rows[0])&4)?-1:1);
 const last=x=>x.rows[x.rows.length-1];
 for(let a=0;a<items.length;){let b=a+1;
  while(b<items.length&&b-a<12&&items[b].par===items[a].par&&items[b].rows[0].previousElementSibling===last(items[b-1]))b++;
  const g=items.slice(a,b);
  if(g.length>=2&&!g.some(x=>x.rows.some(r=>used.has(r)))){
   const ch=mk(g.map(x=>x.L),g.map(x=>x.V),Math.min(340,g.length*58+20),g[0].w&&parseFloat(g[0].w[1])<100?g[0].w[1]:'100%');window.__sfPgm&&window.__sfPgm(ch);
   g[0].rows[0].before(ch);g.forEach(x=>x.rows.forEach(r=>{used.add(r);r.remove()}));n++}
  a=b}
 return n?t.innerHTML:h};
const _sk5=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_sk5.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_sk5.size>400)_sk5.clear();_sk5.add(s.h)}})}catch(e){console.warn('progress upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Progress rows in card templates</h4><table><tr><td>Skill bars, scorecards, zigzag / flow / rail bar layouts</td><td>Rows of label + progress bar now become one real graph: 📊 Graph data edits labels, values and colours</td></tr></table>');
})();
;
/* JS#131 (L19913-19948) */
/* Charts step 6: every remaining progress bar (timeline, mosaic, stack, scorecard, summary layouts) is gathered into one real editable graph per slide */
(()=>{
const lb=s=>{s=(s||'').replace(/\s+/g,' ').trim();return s.length>16?s.slice(0,15)+'…':s||'Item'};
const numOnly=s=>/^[\s\d.,/%x×+\-–]*$/.test(s||'');
const conv=h=>{
 if(typeof h!=='string'||!/class="[^"]*\bpg\b/.test(h)||!window.sfChart)return h;
 const t=document.createElement('template');t.innerHTML=h;const R=t.content;
 const pgs=[...R.querySelectorAll('.pg')].filter(g=>!g.closest('.chart')&&isFinite(parseFloat(g.firstElementChild&&g.firstElementChild.style.width)));
 if(pgs.length<2||pgs.length>12)return h;
 const root=R.firstElementChild;if(!root)return h;
 const items=pgs.map(g=>{
  let row=g;
  while(row.parentElement&&row.parentElement!==root&&row.parentElement.querySelectorAll('.pg').length===1&&row.parentElement.parentElement)row=row.parentElement;
  const lab=[...row.querySelectorAll('b,h3,h4,strong,span,p')].find(e=>!e.contains(g)&&!numOnly(e.textContent)&&e.textContent.trim().length<40&&!e.querySelector('b,h3,span,p'));
  return{g,row,lab,L:lb(lab&&lab.textContent),V:parseFloat(g.firstElementChild.style.width)}});
 if(new Set(items.map(x=>x.row)).size<items.length)return h;
 const ch=document.createElement('div');
 ch.innerHTML=sfChart('hbar',items.map(x=>x.L),items.map(x=>x.V),'width:100%;height:'+Math.min(340,items.length*56+20)+'px;flex:none');
 const c=ch.firstElementChild;window.__sfPgm&&window.__sfPgm(c);
 items[0].row.before(c);
 items.forEach(x=>{
  x.g.remove();if(x.lab)x.lab.remove();
  x.row.querySelectorAll('span,b').forEach(e=>{if(numOnly(e.textContent)&&!e.querySelector('*'))e.remove()});
  /* drop rows left empty */
  let r=x.row;while(r&&r!==root&&!r.textContent.trim()&&!r.querySelector('img,.chart,svg')){const p=r.parentElement;r.remove();r=p}});
 return t.innerHTML};
const _sk6=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_sk6.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_sk6.size>400)_sk6.clear();_sk6.add(s.h)}})}catch(e){console.warn('progress upgrade 2',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
if(up())try{render()}catch(e){console.warn(e)}
const hp=document.querySelector('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Remaining progress bars</h4><table><tr><td>Timeline, mosaic, stack, scorecard, summary layouts</td><td>All progress bars on a slide become one graph: 📊 Graph data edits labels, values and colours. Short notes under a bar stay as text</td></tr></table>');
})();
;
/* JS#132 (L19949-19991) */
/* Charts step 7: every insert button makes a real editable graph (+ Donut, + Bars, + Pie, + Line, Table → chart), and Set value / Graph data find the graph you selected */
(()=>{
const $$=q=>document.querySelector(q),st=m=>{const s=$$('#stat');if(s)s.textContent=m};
const D={
 bar:['Q1','Q2','Q3','Q4'],
 pie:['Online','Retail','Direct','Other'],
 line:['Jan','Feb','Mar','Apr','May','Jun']
};
const V={bar:[20,35,50,70],donut:[45,30,25],pie:[45,30,15,10],line:[20,35,30,55,48,70]};
const add=(t,L,Vv,l,tp,w,h)=>addfx(`<div class="fx" style="left:${l}px;top:${tp}px;width:${w}px;height:${h}px">${sfChart(t,L,Vv,'width:100%;height:100%')}</div>`);
const bind=(id,f)=>{const b=$$(id);if(b)b.onclick=f};
bind('#adn',()=>{add('donut',['Online','Retail','Direct'],V.donut,190,110,560,320);st('Donut added: 📊 Graph data edits slices, colours and type')});
bind('#abr',()=>{add('bar',D.bar,V.bar,180,120,600,300);st('Bar chart added: 📊 Graph data edits labels, values and colours')});
const abr=$$('#abr');
const mkBtn=(id,label,f)=>{if($$(id))return;const b=document.createElement('button');b.className='btn';b.id=id;b.textContent=label;b.onclick=f;return b};
const bp=mkBtn('apie','+ Pie',()=>{add('pie',D.pie,V.pie,190,110,560,320);st('Pie added: 📊 Graph data edits slices, colours and type')});
const bl=mkBtn('aline','+ Line',()=>{add('line',D.line,V.line,170,120,620,300);st('Line graph added: 📊 Graph data edits points, colours and type')});
const ba=mkBtn('aarea','+ Area',()=>{add('area',D.line,V.line,170,120,620,300);st('Area graph added: 📊 Graph data edits points, colours and type')});
const bh=mkBtn('ahbar','+ Ranking',()=>{add('hbar',['First','Second','Third','Fourth'],[90,74,58,41],180,120,600,300);st('Ranking graph added: 📊 Graph data edits labels and values')});
if(abr)[bp,bl,ba,bh].filter(Boolean).reverse().forEach(b=>abr.after(b));
/* the old "+ Line chart" picture shape in the Insert row is now an editable graph too */
const lineOld=[...document.querySelectorAll('#t2 button')].find(b=>b.textContent.trim()==='+ Line chart');
if(lineOld)lineOld.onclick=()=>{add('line',D.line,V.line,170,120,620,300);st('Line graph added: 📊 Graph data edits points, colours and type')};
/* Table → graph: real graph, choose bar / line / area / donut / pie / ranking by typing a type once */
window.sfBarsFromTable=t=>{const rows=[...t.rows].slice(1,11).map(r=>[r.cells[0]?r.cells[0].textContent.trim().replace(/\|/g,'/').slice(0,24)||'Item':'Item',parseFloat(((r.cells[1]&&r.cells[1].textContent)||'').replace(/[^\d.\-]/g,''))]).filter(r=>isFinite(r[1])&&r[1]>=0);
 if(rows.length<2)return'';
 return `<div class="fx" style="left:120px;top:110px;width:720px;height:320px">${sfChart('bar',rows.map(r=>r[0]),rows.map(r=>r[1]),'width:100%;height:100%')}</div>`};
const tb=[...document.querySelectorAll('#t2 button')].find(b=>b.textContent.trim()==='Table → bar chart');
if(tb){tb.textContent='Table → graph';tb.title='Select a table (or a cell). First column = labels, second column = numbers (needs 2+ rows). Switch type later in 📊 Graph data';
 const old=tb.onclick;tb.onclick=function(){old.apply(this,arguments);if($$('#stat').textContent.indexOf('Bar chart added')===0)st('Graph added from the table: 📊 Graph data edits it and switches type (bar, line, area, donut, pie)')}}
/* Set value on a graph opens Graph data instead of the old "select a bar" alert */
const gd=()=>[...document.querySelectorAll('#t2 button')].find(b=>b.textContent.trim()==='Graph data…');
const chartIn=()=>{if(typeof sel==='undefined'||!sel||!sel.isConnected)return null;return sel.closest?sel.closest('.chart')||sel.querySelector&&sel.querySelector('.chart'):null};
const val=$$('#val');
if(val){const ov=val.onclick;val.onclick=function(e){const c=chartIn();if(c&&gd()){gd().click();return}return ov.apply(this,arguments)}}
/* Graph data opens the graph you selected, even when you selected the box around it */
const fixSel=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;if(!(b.id==='gdq'||(b.parentElement&&b.parentElement.id==='t2'&&b.textContent.trim()==='Graph data…')))return;
 const c=chartIn();if(c){const keep=sel;window.__sfKeepSel=keep;sel=c;setTimeout(()=>{if(window.__sfKeepSel===keep){sel=keep}},0)}};
document.addEventListener('click',fixSel,true);
const hp=$$('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Insert graphs</h4><table><tr><td>+ Donut, + Bars, + Pie, + Line, + Area, + Ranking</td><td>Each adds a real graph you can drag and resize. Use 📊 Graph data to edit labels, values, colours and type</td></tr><tr><td>Table → graph</td><td>Turns a table (labels in column 1, numbers in column 2) into a graph</td></tr><tr><td>Set value on a graph</td><td>Opens Graph data for the selected graph</td></tr></table>');
})();
;
/* JS#133 (L19992-20031) */
/* Charts step 8: per-graph display options in Graph data: show/hide values, gridlines, prefix and suffix ($, %, k…) */
(()=>{
const q=s=>document.querySelector(s);
const rd=c=>{try{return c&&c.dataset.x?JSON.parse(c.dataset.x):null}catch(e){return null}};
const post=(s,t,x)=>{
 if(!x)return s;
 const pre=(x.p||'').slice(0,4),suf=(x.s||'').slice(0,4);
 s=s.replace(/<text\b([^>]*)>([^<]*)<\/text>/g,(m,a,c)=>{
  const bold=/font-weight:\s*(700|800)/.test(a),num=/^-?[\d.]+$/.test(c.trim());
  if(bold&&num){if(x.v===0&&!/font:24px/.test(a))return '';return `<text${a}>${pre}${c}${suf}</text>`}
  if(x.v===0&&/fill:#fff/.test(a)&&/%$/.test(c))return '';
  return m});
 if(x.g&&/^(bar|line|area)$/.test(t)){let l='';for(let k=1;k<=4;k++){const y=(250-(226*k/4)).toFixed(1);l+=`<line x1="10" x2="470" y1="${y}" y2="${y}" style="stroke:currentColor;opacity:.14;stroke-dasharray:4 4"/>`}s=l+s}
 return s};
const o0=window.sfChartSvg;
window.sfChartSvg=function(t,L,V,o){o=o||{};const x=o.x!==undefined?o.x:window.__sfX;return post(o0.call(this,t,L,V,o),t,x)};
window.sfChartDraw=c=>{c.querySelector('svg').innerHTML=sfChartSvg(c.dataset.ct,c.dataset.l.split('|'),c.dataset.v.split('|').map(Number),{c:(c.dataset.c||'').split('|'),x:rd(c)})};
/* controls inside the Graph data dialog */
const box=q('#cdcol');if(!box)return;
const w=document.createElement('div');w.className='row';w.id='cdx8';w.style.alignItems='center';
w.innerHTML='<b style="font-size:13px">Display</b><label style="display:flex;gap:5px;align-items:center;font-size:12.5px"><input type="checkbox" id="gvl8" checked>Values</label><label style="display:flex;gap:5px;align-items:center;font-size:12.5px"><input type="checkbox" id="ggr8">Gridlines</label><label style="display:flex;gap:5px;align-items:center;font-size:12.5px">Before <input id="gpf8" maxlength="4" style="width:46px" placeholder="$"></label><label style="display:flex;gap:5px;align-items:center;font-size:12.5px">After <input id="gsf8" maxlength="4" style="width:46px" placeholder="% k"></label>';
box.after(w);
const ctl=()=>({v:q('#gvl8').checked?1:0,g:q('#ggr8').checked?1:0,p:q('#gpf8').value,s:q('#gsf8').value});
const dflt=x=>x.v===1&&!x.g&&!x.p&&!x.s;
const set=x=>{x=x||{v:1,g:0,p:'',s:''};q('#gvl8').checked=x.v!==0;q('#ggr8').checked=!!x.g;q('#gpf8').value=x.p||'';q('#gsf8').value=x.s||''};
const cur=()=>{const a=[...document.querySelectorAll('#frame .slide .chart')];return a[+q('#cdc').value]||null};
const sync=()=>{window.__sfX=ctl();q('#cda').dispatchEvent(new Event('input'))};
['#gvl8','#ggr8'].forEach(i=>q(i).onchange=sync);['#gpf8','#gsf8'].forEach(i=>q(i).oninput=sync);
const load=()=>{setTimeout(()=>{set(rd(cur()));window.__sfX=ctl();q('#cda').dispatchEvent(new Event('input'))},0)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&(b.id==='gdq'||(b.parentElement&&b.parentElement.id==='t2'&&b.textContent.trim()==='Graph data…')))load()},false);
q('#cdc').addEventListener('change',load);
const clear=()=>{window.__sfX=null};
q('#cdd').addEventListener('close',clear);
const save=c=>{if(!c)return;const x=ctl();if(dflt(x))c.removeAttribute('data-x');else c.dataset.x=JSON.stringify(x);sfChartDraw(c);commit()};
q('#cdok').addEventListener('click',()=>{const c=cur();if(c)save(c)});
q('#cdn').addEventListener('click',()=>{const a=[...document.querySelectorAll('#frame .slide .fx .chart')];save(a[a.length-1])});
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graph display options</h4><table><tr><td>Graph data → Display</td><td>Show or hide the value labels, add dashed gridlines, and put a symbol before or after every number ($, %, k, kg…)</td></tr></table>');
})();
;
/* JS#134 (L20032-20061) */
/* Charts step 9: graph title and a note under the graph (units, source) in Graph data */
(()=>{
const q=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const o1=window.sfChartSvg;
window.sfChartSvg=function(t,L,V,o){o=o||{};const tt=o.tt!==undefined?o.tt:(window.__sfTT||''),tn=o.tn!==undefined?o.tn:(window.__sfTN||'');
 const s=o1.call(this,t,L,V,o);if(!tt&&!tn)return s;
 const top=tt?30:6,bot=tn?20:4,k=(280-top-bot)/280,tx=(480-480*k)/2,ty=top;
 const T=(y,z,c,w)=>`<text x="240" y="${y}" text-anchor="middle" style="fill:currentColor;font:${w} ${z}px system-ui;${c}">${esc(c==='n'?'':'')}`;
 return (tt?`<text x="240" y="21" text-anchor="middle" style="fill:currentColor;font:700 17px system-ui">${esc(tt)}</text>`:'')+
  `<g transform="translate(${tx.toFixed(1)},${ty}) scale(${k.toFixed(3)})">${s}</g>`+
  (tn?`<text x="240" y="275" text-anchor="middle" style="fill:currentColor;opacity:.7;font:12px system-ui">${esc(tn)}</text>`:'')};
window.sfChartDraw=c=>{c.querySelector('svg').innerHTML=sfChartSvg(c.dataset.ct,c.dataset.l.split('|'),c.dataset.v.split('|').map(Number),{c:(c.dataset.c||'').split('|'),x:(()=>{try{return c.dataset.x?JSON.parse(c.dataset.x):null}catch(e){return null}})(),tt:c.dataset.tt||'',tn:c.dataset.tn||''})};
const w=document.createElement('div');w.className='row';w.style.alignItems='center';
w.innerHTML='<label style="display:flex;gap:5px;align-items:center;font-size:12.5px;flex:1;min-width:150px">Title <input id="gtt9" maxlength="60" style="flex:1;min-width:0" placeholder="Graph title"></label><label style="display:flex;gap:5px;align-items:center;font-size:12.5px;flex:1;min-width:150px">Note <input id="gtn9" maxlength="80" style="flex:1;min-width:0" placeholder="Units, source…"></label>';
const a=q('#cdx8');if(!a)return;a.after(w);
const cur=()=>{const l=[...document.querySelectorAll('#frame .slide .chart')];return l[+q('#cdc').value]||null};
const sync=()=>{window.__sfTT=q('#gtt9').value;window.__sfTN=q('#gtn9').value;q('#cda').dispatchEvent(new Event('input'))};
q('#gtt9').oninput=sync;q('#gtn9').oninput=sync;
const load=()=>setTimeout(()=>{const c=cur();q('#gtt9').value=c&&c.dataset.tt||'';q('#gtn9').value=c&&c.dataset.tn||'';window.__sfTT=q('#gtt9').value;window.__sfTN=q('#gtn9').value;q('#cda').dispatchEvent(new Event('input'))},5);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&(b.id==='gdq'||(b.parentElement&&b.parentElement.id==='t2'&&b.textContent.trim()==='Graph data…')))load()},false);
q('#cdc').addEventListener('change',load);
q('#cdd').addEventListener('close',()=>{window.__sfTT='';window.__sfTN=''});
const save=(c,t,n)=>{if(!c)return;t?c.dataset.tt=t:c.removeAttribute('data-tt');n?c.dataset.tn=n:c.removeAttribute('data-tn');sfChartDraw(c);commit()};
q('#cdok').addEventListener('click',()=>{save(cur(),q('#gtt9').value,q('#gtn9').value)});
q('#cdn').addEventListener('click',()=>{const l=[...document.querySelectorAll('#frame .slide .fx .chart')];save(l[l.length-1],q('#gtt9').value,q('#gtn9').value)});
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graph title and note</h4><table><tr><td>Graph data → Title / Note</td><td>Adds a heading above the graph and a small line under it for units or the source</td></tr></table>');
})();
