;
/* JS#325 id=sf_t6_js (L33399-33730) */
/* Step 6 · Table tools (like PowerPoint Table Design + Layout).
   Click any table cell and a "Table tools" bar appears with two tabs.
   TABLE DESIGN: Header row / Total row / First column / Last column / Banded rows / Banded columns, a gallery of table styles that follows the slide theme, shading, text colour and a border painter (all, outside, inside, top, bottom, left, right) with pen colour, weight and dash.
   LAYOUT: select table / row / column, insert and delete rows and columns, Merge cells (Shift+click a range), Split cells into columns x rows, row height and column width, distribute rows and columns, AutoFit, alignment, text direction, cell margins and sort.
   Also: Tab moves to the next cell and adds a new row after the last one; Insert > Table... has a size grid.
   Tables you never touch with these tools stay exactly as they were. */
(function(){try{
if(window.sfT6)return;
var Q={},frame=document.getElementById('frame');if(!frame)return;
var S02=window.sfr02||null,cur=null,anchor=null,tabNow='design',pen={c:'#222222',w:'2',s:'solid'};
function $(s,r){return(r||document).querySelector(s)}
function say(m){try{window.sfPlan&&sfPlan.toast?sfPlan.toast(m):($('#stat').textContent=m)}catch(e){}}
function pre(){try{_fc()}catch(e){}try{lt=0;hpush();lt=0}catch(e){}}
function post(){try{lt=0}catch(e){}try{commit()}catch(e){}}

/* ---------- grid helpers (handle merged cells) ---------- */
function grid(t){var g=[];[].forEach.call(t.rows,function(tr,r){g[r]=g[r]||[];var c=0;[].forEach.call(tr.cells,function(td){while(g[r][c])c++;for(var i=0;i<(td.rowSpan||1);i++)for(var j=0;j<(td.colSpan||1);j++){g[r+i]=g[r+i]||[];g[r+i][c+j]=td}c+=td.colSpan||1})});return g}
function width(g){var w=0;g.forEach(function(r){if(r&&r.length>w)w=r.length});return w}
function pos(g,td){for(var r=0;r<g.length;r++)for(var c=0;c<(g[r]||[]).length;c++)if(g[r][c]===td)return[r,c];return null}
function cmap(g){var M=new Map();g.forEach(function(row,r){(row||[]).forEach(function(x,c){if(!x)return;var m=M.get(x);if(!m)M.set(x,{r0:r,r1:r,c0:c,c1:c});else{m.r0=Math.min(m.r0,r);m.r1=Math.max(m.r1,r);m.c0=Math.min(m.c0,c);m.c1=Math.max(m.c1,c)}})});return M}
function mk(like){var n=like.cloneNode(false);n.removeAttribute('colspan');n.removeAttribute('rowspan');n.classList.remove('sfr_s');n.textContent='\u00a0';return n}
function curTable(){return cur&&cur.isConnected&&frame.contains(cur)?cur.closest('table'):null}
function sels(t){var s=[].slice.call(t.querySelectorAll('td.sfr_s,th.sfr_s'));if(!s.length&&cur&&cur.closest('table')===t)s=[cur];return s}
function bounds(t,cells){var g=grid(t),r0=1e9,r1=-1,c0=1e9,c1=-1;g.forEach(function(row,r){(row||[]).forEach(function(x,c){if(cells.indexOf(x)>=0){r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}})});if(r1<0){r0=r1=c0=c1=0}return{g:g,r0:r0,r1:r1,c0:c0,c1:c1}}
function clearSel(t){[].forEach.call((t||frame).querySelectorAll('.sfr_s'),function(x){x.classList.remove('sfr_s')})}
function hasTh(t){var r=t.rows[0];return !!(r&&r.querySelector('th'))}

/* ---------- colours that follow the slide theme ---------- */
function rgb(s){var m=(s||'').match(/[\d.]+/g);return m&&m.length>=3?[+m[0],+m[1],+m[2]]:null}
function hex(c){return'#'+c.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16)}).join('')}
function mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function lum(c){return(.2126*c[0]+.7152*c[1]+.0722*c[2])/255}
function contrast(c){return lum(c)>.58?[17,17,17]:[255,255,255]}
function probe(v){var p=document.createElement('i');p.style.cssText='position:fixed;left:-9px;top:-9px;visibility:hidden;color:'+v;document.body.appendChild(p);var c=rgb(getComputedStyle(p).color);p.remove();return c}
var palC={key:'',p:null};
function pal(){var s=$('#frame .slide'),cs=s?getComputedStyle(s):null;
 var raws=['--ac','--ac2','--fg'].map(function(n){return cs?cs.getPropertyValue(n).trim():''}),key=raws.join('|')+'|'+(cs?cs.color:'');
 if(palC.key===key&&palC.p)return palC.p;
 var fg=(raws[2]&&probe(raws[2]))||(cs&&rgb(cs.color))||[17,17,17],ac=(raws[0]&&probe(raws[0]))||[42,91,255],ac2=(raws[1]&&probe(raws[1]))||mix(ac,[255,120,60],.5),dark=lum(fg)>.6;
 var p={fg:fg,ac:ac,ac2:ac2,dark:dark,base:dark?[20,24,36]:[255,255,255],key:key};palC={key:key,p:p};return p}
var NONE='0px solid transparent';
function ln(w,c){return w+'px solid '+hex(c)}

/* ---------- table styles ---------- */
var STY=[
 ['bs','Basic',function(p){var l=ln(1,mix(p.fg,p.base,.78));return{band:mix(p.fg,p.base,.93),bandc:mix(p.fg,p.base,.93),ih:l,oh:l,hl:ln(2,p.ac),tl:ln(2,p.fg)}}],
 ['ac','Accent',function(p){var l=ln(1,mix(p.ac,p.base,.6));return{hbg:p.ac,band:mix(p.ac,p.base,.86),bandc:mix(p.ac,p.base,.86),totbg:mix(p.ac,p.base,.7),fcbg:mix(p.ac,p.base,.78),lcbg:mix(p.ac,p.base,.78),ih:l,oh:l,tl:ln(2,p.ac)}}],
 ['a2','Accent 2',function(p){var l=ln(1,mix(p.ac2,p.base,.6));return{hbg:p.ac2,band:mix(p.ac2,p.base,.86),bandc:mix(p.ac2,p.base,.86),totbg:mix(p.ac2,p.base,.7),fcbg:mix(p.ac2,p.base,.78),lcbg:mix(p.ac2,p.base,.78),ih:l,oh:l,tl:ln(2,p.ac2)}}],
 ['dk','Dark header',function(p){var l=ln(1,mix(p.fg,p.base,.8));return{hbg:p.dark?[232,234,240]:[31,36,51],band:mix(p.fg,p.base,.92),bandc:mix(p.fg,p.base,.92),totbg:mix(p.fg,p.base,.84),fcbg:mix(p.fg,p.base,.88),lcbg:mix(p.fg,p.base,.88),ih:l,oh:l,tl:ln(2,p.fg)}}],
 ['gr','Light grid',function(p){var l=ln(1,mix(p.fg,p.base,.6));return{hbg:mix(p.fg,p.base,.88),hfg:null,band:mix(p.fg,p.base,.95),bandc:mix(p.fg,p.base,.95),totbg:mix(p.fg,p.base,.88),fcbg:mix(p.fg,p.base,.92),lcbg:mix(p.fg,p.base,.92),ih:l,iv:l,oh:l,ov:l,hl:ln(2,p.fg),tl:ln(2,p.fg)}}],
 ['mg','Medium grid',function(p){var l=ln(2,p.ac);return{hbg:p.ac,band:mix(p.ac,p.base,.88),bandc:mix(p.ac,p.base,.88),totbg:mix(p.ac,p.base,.75),fcbg:mix(p.ac,p.base,.75),lcbg:mix(p.ac,p.base,.75),ih:l,iv:l,oh:l,ov:l}}],
 ['mn','Minimal',function(p){return{band:mix(p.fg,p.base,.94),bandc:mix(p.fg,p.base,.94),oh:ln(2,p.fg),hl:ln(1,p.fg),tl:ln(1,p.fg)}}],
 ['ol','Outline',function(p){var l=ln(2,p.ac);return{band:mix(p.ac,p.base,.9),bandc:mix(p.ac,p.base,.9),oh:l,ov:l,hl:l,tl:l}}],
 ['sf','Soft',function(p){var h=mix(p.ac,p.base,.7);return{hbg:h,band:mix(p.ac,p.base,.88),bandc:mix(p.ac,p.base,.88),totbg:mix(p.ac,p.base,.8),fcbg:mix(p.ac,p.base,.8),lcbg:mix(p.ac,p.base,.8)}}],
 ['cb','Colour tiles',function(p){var l=ln(3,p.base),hs=[p.ac,p.ac2,mix(p.ac,p.ac2,.5),mix(p.ac,[255,200,60],.5)];return{hcyc:hs,bodybg:mix(p.ac,p.base,.94),band:mix(p.ac,p.base,.88),bandc:mix(p.ac,p.base,.88),totbg:mix(p.ac2,p.base,.75),fcbg:mix(p.ac2,p.base,.75),lcbg:mix(p.ac2,p.base,.75),ih:l,iv:l,oh:l,ov:l}}],
 ['mo','Mono',function(p){var l=ln(1,mix(p.fg,p.base,.7));return{hbg:p.dark?[200,205,215]:[55,65,81],band:mix(p.fg,p.base,.93),bandc:mix(p.fg,p.base,.93),totbg:mix(p.fg,p.base,.85),fcbg:mix(p.fg,p.base,.9),lcbg:mix(p.fg,p.base,.9),ih:l,iv:l,oh:l,ov:l}}]
];
function spec(id,p){for(var i=0;i<STY.length;i++)if(STY[i][0]===id)return STY[i][2](p);return null}

/* a style value written by a style is remembered per cell (data-t6r); a value the user set by hand is never overwritten */
function put(td,rec,prop,val){var curv=td.style[prop],was=rec[prop];
 if(was===undefined){if(curv)return 0}else if(curv!==was){delete rec[prop];return 0}
 if(curv===val&&was!==undefined)return 0;
 var before=td.style.cssText;td.style[prop]=val;var rb=td.style[prop];if(val&&rb)rec[prop]=rb;else delete rec[prop];return td.style.cssText!==before?1:0}
function recOf(td){try{return JSON.parse(td.dataset.t6r||'{}')}catch(e){return{}}}
function saveRec(td,rec){var k=Object.keys(rec);if(k.length)td.dataset.t6r=JSON.stringify(rec);else delete td.dataset.t6r}
function opts(t){var o=t.dataset.t6o;return o!==undefined?o:(hasTh(t)?'h':'')}

function restyle(t,P){var id=t.dataset.t6s;if(!id)return 0;var sp=spec(id,P||pal());if(!sp)return 0;
 var o=opts(t),H=o.indexOf('h')>=0,T=o.indexOf('t')>=0,F=o.indexOf('f')>=0,L=o.indexOf('l')>=0,Br=o.indexOf('r')>=0,Bc=o.indexOf('c')>=0;
 var g=grid(t),R=g.length,C=width(g),M=cmap(g),ch=0;
 function hE(r){var v;if(r===0||r===R)v=sp.oh;else if(H&&r===1&&sp.hl)v=sp.hl;else if(T&&r===R-1&&sp.tl)v=sp.tl;else v=sp.ih;return v||NONE}
 function vE(c){var v=(c===0||c===C)?sp.ov:sp.iv;return v||NONE}
 M.forEach(function(m,td){var rec=recOf(td),r=m.r0,c=m.c0,rs=m.r1-m.r0+1,cs=m.c1-m.c0+1;
  var isH=H&&r===0,isT=T&&!isH&&m.r1===R-1,isF=F&&c===0,isL=L&&m.c1===C-1;
  var bg=null,fg=null,fw='';
  if(isH){bg=sp.hcyc?sp.hcyc[c%sp.hcyc.length]:(sp.hbg||null);fg=sp.hfg===undefined?(bg?hex(contrast(bg)):null):(sp.hfg?hex(sp.hfg):null);fw='700'}
  else if(isT){bg=sp.totbg||null;fg=bg&&lum(bg)<.35?hex(contrast(bg)):null;fw='700'}
  else{bg=sp.bodybg||null;if(Br&&((r-(H?1:0))%2===0))bg=sp.band;if(Bc&&((c-(F?1:0))%2===0))bg=sp.bandc||bg;if(isF){if(sp.fcbg)bg=sp.fcbg;fw='700'}if(isL){if(sp.lcbg)bg=sp.lcbg;fw='700'}}
  if(td.tagName==='TH'&&!isH){fg=fg||'inherit';if(!fw)fw='400'}
  if(td.tagName==='TH'&&r===0&&!H){fg='inherit';fw='400'}
  ch+=put(td,rec,'backgroundColor',bg?hex(bg):'');ch+=put(td,rec,'color',fg||'');ch+=put(td,rec,'fontWeight',fw);
  ch+=put(td,rec,'borderTop',hE(r));ch+=put(td,rec,'borderBottom',hE(r+rs));ch+=put(td,rec,'borderLeft',vE(c));ch+=put(td,rec,'borderRight',vE(c+cs));
  saveRec(td,rec)});
 return ch}
function clearStyle(t){[].forEach.call(t.querySelectorAll('td,th'),function(td){var rec=recOf(td);Object.keys(rec).forEach(function(k){if(td.style[k]===rec[k])td.style[k]=''});delete td.dataset.t6r;if(!td.getAttribute('style'))td.removeAttribute('style')});delete t.dataset.t6s;delete t.dataset.t6o}

/* ---------- column widths (percent based, so the table always fits its box) ---------- */
function colgroup(t){for(var i=0;i<t.children.length;i++)if(t.children[i].tagName==='COLGROUP')return t.children[i];return null}
function ensureCols(t){var g=grid(t),C=width(g),cg=colgroup(t);if(cg&&cg.children.length===C)return cg;
 var tw=t.offsetWidth||1,w=[],known=0,unk=0;
 for(var c=0;c<C;c++){var x=null;for(var r=0;r<g.length;r++){var y=g[r][c];if(y&&(y.colSpan||1)===1){x=y;break}}w[c]=x?x.offsetWidth/tw*100:null;if(w[c]===null)unk++;else known+=w[c]}
 for(c=0;c<C;c++)if(w[c]===null)w[c]=Math.max(4,(100-known)/Math.max(1,unk));
 var sum=w.reduce(function(a,b){return a+b},0)||100;w=w.map(function(v){return v*100/sum});
 if(!cg){cg=document.createElement('colgroup');t.insertBefore(cg,t.firstChild)}else cg.innerHTML='';
 w.forEach(function(p){var e=document.createElement('col');e.style.width=p.toFixed(3)+'%';cg.appendChild(e)});t.style.tableLayout='fixed';return cg}
function widths(cg){return[].map.call(cg.children,function(e){return parseFloat(e.style.width)||0})}
function paint(cg,w){w.forEach(function(p,i){if(cg.children[i])cg.children[i].style.width=p.toFixed(3)+'%'})}
function setColW(t,c,px){var cg=ensureCols(t),w=widths(cg),tw=t.offsetWidth||1,np=Math.max(4,Math.min(96,px/tw*100)),oth=0;w.forEach(function(v,i){if(i!==c)oth+=v});var rest=100-np;w=w.map(function(v,i){return i===c?np:(oth?v*rest/oth:rest/(w.length-1))});paint(cg,w)}
function reconcile(t){var cg=colgroup(t);if(!cg)return;var C=width(grid(t));if(cg.children.length===C)return;cg.innerHTML='';for(var i=0;i<C;i++){var e=document.createElement('col');e.style.width=(100/C).toFixed(3)+'%';cg.appendChild(e)}t.style.tableLayout='fixed'}

/* ---------- sync: keep styled tables correct after row / column / theme changes ---------- */
var syncT=0;
function syncTable(t,force){if(!t||!t.isConnected)return 0;reconcile(t);if(!t.dataset.t6s)return 0;var P=pal(),sig=[t.rows.length,t.querySelectorAll('td,th').length,t.dataset.t6s,t.dataset.t6o,P.key].join('/');if(!force&&t._t6sig===sig)return 0;t._t6sig=sig;return restyle(t,P)}
function syncAll(){syncT=0;var ch=0;[].forEach.call(frame.querySelectorAll('table[data-t6s],table>colgroup'),function(x){var t=x.tagName==='TABLE'?x:x.parentNode;ch+=syncTable(t)});if(ch){try{if(!document.getElementById('pres').classList.contains('on'))commit()}catch(e){}}}
try{new MutationObserver(function(){if(!syncT)syncT=setTimeout(syncAll,60)}).observe(frame,{childList:true,subtree:true,attributes:true,attributeFilter:['data-th','data-t6s','data-t6o']})}catch(e){}

/* ---------- actions ---------- */
function act(fn){var t=curTable();if(!t){say('Click a table cell first');return}
 var g0=grid(t),p0=pos(g0,cur)||[0,0];pre();var res;try{res=fn(t)}catch(e){console.error('sfT6',e)}
 if(t.isConnected){syncTable(t,true)}
 if(cur&&!cur.isConnected&&t.isConnected&&t.rows.length){var tr=t.rows[Math.min(p0[0],t.rows.length-1)];cur=tr&&tr.cells[0]||null;anchor=cur}
 post();refresh();return res}
function toggleOpt(flag,on){act(function(t){var o=opts(t);if(!t.dataset.t6s)t.dataset.t6s='bs';o=o.replace(flag,'');if(on)o+=flag;t.dataset.t6o=o})}
function applyStyle(id){act(function(t){if(id==='none'){clearStyle(t);return}t.dataset.t6s=id;if(t.dataset.t6o===undefined)t.dataset.t6o='hr'})}
function shade(v){act(function(t){sels(t).forEach(function(x){x.style.backgroundColor=v})})}
function shadeReset(){act(function(t){sels(t).forEach(function(x){var rec=recOf(x);delete rec.backgroundColor;saveRec(x,rec);x.style.backgroundColor=''})})}
function txtColor(v){act(function(t){sels(t).forEach(function(x){x.style.color=v})})}
function sty(p,v){act(function(t){sels(t).forEach(function(x){x.style[p]=v})})}
function penVal(){return pen.w+'px '+pen.s+' '+pen.c}
function borders(where){act(function(t){var s=sels(t),b=bounds(t,s),g=b.g,val=where==='none'?NONE:penVal(),R=g.length;
 function S(x,side,v){if(x)x.style['border'+side]=v}
 function top(){for(var c=b.c0;c<=b.c1;c++){S(g[b.r0][c],'Top',val);if(b.r0>0)S(g[b.r0-1][c],'Bottom',val)}}
 function bot(){for(var c=b.c0;c<=b.c1;c++){S(g[b.r1][c],'Bottom',val);if(g[b.r1+1])S(g[b.r1+1][c],'Top',val)}}
 function lef(){for(var r=b.r0;r<=b.r1;r++){S(g[r][b.c0],'Left',val);if(b.c0>0)S(g[r][b.c0-1],'Right',val)}}
 function rig(){for(var r=b.r0;r<=b.r1;r++){S(g[r][b.c1],'Right',val);S(g[r][b.c1+1],'Left',val)}}
 function ih(){for(var r=b.r0;r<b.r1;r++)for(var c=b.c0;c<=b.c1;c++)if(g[r][c]!==g[r+1][c]){S(g[r][c],'Bottom',val);S(g[r+1][c],'Top',val)}}
 function iv(){for(var r=b.r0;r<=b.r1;r++)for(var c=b.c0;c<b.c1;c++)if(g[r][c]!==g[r][c+1]){S(g[r][c],'Right',val);S(g[r][c+1],'Left',val)}}
 if(where==='top')top();else if(where==='bot')bot();else if(where==='left')lef();else if(where==='right')rig();else if(where==='ih')ih();else if(where==='iv')iv();
 else if(where==='out'){top();bot();lef();rig()}else if(where==='in'){ih();iv()}else{top();bot();lef();rig();ih();iv()}})}

function selectRow(){var t=curTable();if(!t)return;var g=grid(t),p=pos(g,cur);if(!p)return;clearSel(t);var rs=cur.rowSpan||1;for(var i=0;i<rs;i++)(g[p[0]+i]||[]).forEach(function(x){x&&x.classList.add('sfr_s')});refresh()}
function selectCol(){var t=curTable();if(!t)return;var g=grid(t),p=pos(g,cur);if(!p)return;clearSel(t);var cs=cur.colSpan||1;g.forEach(function(row){for(var j=0;j<cs;j++){var x=(row||[])[p[1]+j];x&&x.classList.add('sfr_s')}});refresh()}
function selectAll(){var t=curTable();if(!t)return;clearSel(t);[].forEach.call(t.querySelectorAll('td,th'),function(x){x.classList.add('sfr_s')});refresh()}
function rangeSel(a,b){var t=a.closest('table');if(!t||t!==b.closest('table'))return;var g=grid(t),M=cmap(g),A=M.get(a),B=M.get(b);if(!A||!B)return;
 var r0=Math.min(A.r0,B.r0),r1=Math.max(A.r1,B.r1),c0=Math.min(A.c0,B.c0),c1=Math.max(A.c1,B.c1),ok=false;
 while(!ok){ok=true;for(var r=r0;r<=r1;r++)for(var c=c0;c<=c1;c++){var m=M.get(g[r][c]);if(!m)continue;if(m.r0<r0){r0=m.r0;ok=false}if(m.r1>r1){r1=m.r1;ok=false}if(m.c0<c0){c0=m.c0;ok=false}if(m.c1>c1){c1=m.c1;ok=false}}}
 clearSel(t);for(var r2=r0;r2<=r1;r2++)for(var c2=c0;c2<=c1;c2++)g[r2][c2]&&g[r2][c2].classList.add('sfr_s')}

function ins(name,where){act(function(t){if(!S02){say('Row and column tools are unavailable');return}var s=sels(t),b=bounds(t,s),g=b.g,target;
 if(name==='rowAbove')target=g[b.r0][b.c0];else if(name==='rowBelow')target=g[b.r1][b.c0];else if(name==='colLeft')target=g[b.r0][b.c0];else target=g[b.r0][b.c1];
 S02.cell(target);S02.run(name)})}
function del(kind){act(function(t){if(!S02)return;var s=sels(t),b=bounds(t,s);
 if(kind==='table'){S02.cell(cur);S02.run('delTable');cur=null;return}
 if(kind==='row'){for(var r=b.r1;r>=b.r0;r--){var g=grid(t);if(!g[r]||!t.isConnected)break;S02.cell(g[r][Math.min(b.c0,g[r].length-1)]);S02.run('delRow');if(!t.isConnected)break}}
 else{for(var c=b.c1;c>=b.c0;c--){var g2=grid(t);if(!t.isConnected)break;var x=null;for(var rr=0;rr<g2.length&&!x;rr++)x=(g2[rr]||[])[c];if(!x)continue;S02.cell(x);S02.run('delCol');if(!t.isConnected)break}}})}

function mergeCells(){act(function(t){var s=sels(t),b=bounds(t,s),g=b.g,M=cmap(g),ok=false;
 while(!ok){ok=true;for(var r=b.r0;r<=b.r1;r++)for(var c=b.c0;c<=b.c1;c++){var m=M.get(g[r][c]);if(!m)continue;if(m.r0<b.r0){b.r0=m.r0;ok=false}if(m.r1>b.r1){b.r1=m.r1;ok=false}if(m.c0<b.c0){b.c0=m.c0;ok=false}if(m.c1>b.c1){b.c1=m.c1;ok=false}}}
 if(b.r0===b.r1&&b.c0===b.c1){var x0=g[b.r0][b.c0],m0=M.get(x0),nx=(g[m0.r0]||[])[m0.c1+1],mn=nx&&M.get(nx);
  if(mn&&mn.r0===m0.r0&&mn.r1===m0.r1)b.c1=mn.c1;else{var dn=(g[m0.r1+1]||[])[m0.c0],md=dn&&M.get(dn);if(md&&md.c0===m0.c0&&md.c1===m0.c1)b.r1=md.r1;else{say('Shift+click another cell to merge a range');return}}}
 var first=g[b.r0][b.c0],seen=[first];
 for(var r2=b.r0;r2<=b.r1;r2++)for(var c2=b.c0;c2<=b.c1;c2++){var x=g[r2][c2];if(seen.indexOf(x)>=0)continue;seen.push(x);
  if((x.textContent||'').replace(/\u00a0/g,'').trim()){var fe=!(first.textContent||'').replace(/\u00a0/g,'').trim();first.innerHTML=fe?x.innerHTML:first.innerHTML+'<br>'+x.innerHTML}x.remove()}
 var cs=b.c1-b.c0+1,rs=b.r1-b.r0+1;cs>1?first.colSpan=cs:first.removeAttribute('colspan');rs>1?first.rowSpan=rs:first.removeAttribute('rowspan');
 clearSel(t);first.classList.add('sfr_s');cur=first;anchor=first})}
function unmerge(t,td){var g=grid(t),p=pos(g,td),r=p[0],c=p[1],cs=td.colSpan||1,rs=td.rowSpan||1;if(cs===1&&rs===1)return;td.removeAttribute('colspan');td.removeAttribute('rowspan');
 for(var i=0;i<rs;i++){var tr=t.rows[r+i];if(!tr)continue;var ref=null;for(var k=c+cs;k<(g[r+i]||[]).length;k++){var x=g[r+i][k];if(x&&x!==td&&x.parentNode===tr){ref=x;break}}
  for(var j=(i===0?1:0);j<cs;j++){var n=mk(td);ref?tr.insertBefore(n,ref):tr.appendChild(n)}}}
function addColAt(t,r,rs,at){var g=grid(t),done=[];
 for(var i=0;i<g.length;i++){
  if(i>=r&&i<r+rs){var like=g[i][at-1],tr=t.rows[i],ref=null;for(var k=at;k<(g[i]||[]).length;k++){var x=g[i][k];if(x&&x.parentNode===tr){ref=x;break}}var n=mk(like);ref?tr.insertBefore(n,ref):tr.appendChild(n)}
  else{var y=(g[i]||[])[at-1];if(y&&done.indexOf(y)<0){done.push(y);y.colSpan=(y.colSpan||1)+1}}}}
function addRowAt(t,c,n,at){var g=grid(t),C=width(g),tr0=t.rows[at-1],nt=tr0.cloneNode(false),done=[];nt.removeAttribute('id');
 for(var col=0;col<C;col++){var x=g[at-1][col];if(col>=c&&col<c+n){nt.appendChild(mk(x))}else if(x&&done.indexOf(x)<0){done.push(x);x.rowSpan=(x.rowSpan||1)+1}}
 tr0.after(nt)}
function splitCell(n,m){act(function(t){var td=cur,g=grid(t),p=pos(g,td);if(!p)return;var r=p[0],c=p[1],cs=td.colSpan||1,rs=td.rowSpan||1;
 if(n<cs||m<rs){say('A merged cell splits into at least as many columns and rows as it spans');return}
 unmerge(t,td);for(var k=0;k<n-cs;k++)addColAt(t,r,rs,c+cs);for(var q=0;q<m-rs;q++)addRowAt(t,c,n,r+rs);
 var g2=grid(t);clearSel(t);for(var i=r;i<r+m;i++)for(var j=c;j<c+n;j++)g2[i][j]&&g2[i][j].classList.add('sfr_s');cur=g2[r][c];anchor=cur})}

function rowH(v){act(function(t){var s=sels(t),b=bounds(t,s);for(var r=b.r0;r<=b.r1;r++)if(t.rows[r])t.rows[r].style.height=Math.max(10,v)+'px'})}
function colW(v){act(function(t){var s=sels(t),b=bounds(t,s);if(b.c0===b.c1)setColW(t,b.c0,Math.max(20,v));else{var each=Math.max(20,v);for(var c=b.c0;c<=b.c1;c++)setColW(t,c,each)}})}
function distCols(){act(function(t){var s=sels(t),b=bounds(t,s),cg=ensureCols(t),w=widths(cg),c0=b.c0,c1=b.c1;if(c1<=c0){c0=0;c1=w.length-1}var tot=0;for(var c=c0;c<=c1;c++)tot+=w[c];for(c=c0;c<=c1;c++)w[c]=tot/(c1-c0+1);paint(cg,w)})}
function distRows(){act(function(t){var s=sels(t),b=bounds(t,s),r0=b.r0,r1=b.r1;if(r1<=r0){r0=0;r1=t.rows.length-1}var tot=0;for(var r=r0;r<=r1;r++)tot+=t.rows[r].offsetHeight;var h=Math.round(tot/(r1-r0+1));for(r=r0;r<=r1;r++)t.rows[r].style.height=h+'px'})}
function autoFit(){act(function(t){var cg=colgroup(t);if(cg)cg.remove();t.style.tableLayout='';[].forEach.call(t.rows,function(tr){tr.style.height='';if(!tr.getAttribute('style'))tr.removeAttribute('style')});if(!t.getAttribute('style'))t.removeAttribute('style')})}
function margins(k){act(function(t){var s=sels(t);s.forEach(function(x){if(k==='m'){x.style.padding='';if(!x.getAttribute('style'))x.removeAttribute('style')}else x.style.padding=k==='n'?'4px 8px':'20px 28px'})})}
function dirn(k){act(function(t){sels(t).forEach(function(x){x.style.writingMode=k==='h'?'':(k==='v90'?'vertical-rl':'sideways-lr');if(k!=='h'){x.style.textAlign='center'}})})}
function sortCol(desc){act(function(t){if([].some.call(t.querySelectorAll('td,th'),function(x){return x.rowSpan>1||x.colSpan>1})){say('Unmerge cells before sorting');return}
 var g=grid(t),p=pos(g,cur),c=p?p[1]:0,o=opts(t),from=o.indexOf('h')>=0?1:0,to=t.rows.length-(o.indexOf('t')>=0?1:0),rows=[].slice.call(t.rows,from,to);if(rows.length<2)return;
 function v(tr){var x=tr.cells[c];return x?(x.innerText||x.textContent||'').trim():''}function nm(s){var n=parseFloat(s.replace(/[,$€£%\s]/g,''));return isNaN(n)?null:n}
 var last=rows[rows.length-1],ref=last.nextSibling,par=last.parentNode;
 rows.sort(function(a,b){var x=v(a),y=v(b),nx=nm(x),ny=nm(y),d=(nx!==null&&ny!==null)?nx-ny:x.localeCompare(y,undefined,{numeric:true,sensitivity:'base'});return desc?-d:d});
 rows.forEach(function(tr){par.insertBefore(tr,ref)})})}

/* ---------- Tab key: next cell, new row after the last one ---------- */
addEventListener('keydown',function(e){if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target&&/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName))return;try{if(document.getElementById('pres').classList.contains('on'))return}catch(_){}var td=e.target&&e.target.closest&&e.target.closest('td,th');if(!td){var sl=getSelection(),nn=sl&&sl.anchorNode;nn=nn&&(nn.nodeType===1?nn:nn.parentNode);td=nn&&nn.closest&&nn.closest('td,th')}if(!td&&cur&&cur.isConnected&&e.target&&e.target.contains&&e.target.contains(cur))td=cur;if(!td||!frame.contains(td)||!td.closest('table'))return;
 var t=td.closest('table'),g=grid(t),seen=[],order=[];g.forEach(function(row){(row||[]).forEach(function(x){if(x&&seen.indexOf(x)<0){seen.push(x);order.push(x)}})});
 var i=order.indexOf(td),n=e.shiftKey?i-1:i+1;if(n<0)return;e.preventDefault();e.stopPropagation();
 cur=td;
 if(n>=order.length){act(function(t2){var gg=grid(t2),R=gg.length,last=gg[R-1][0];if(S02){S02.cell(td);S02.run('rowBelow')}});var nr=t.rows[t.rows.length-1];n=-1;var nx=nr&&nr.cells[0];if(nx)goTo(nx);return}
 goTo(order[n])},true);
function goTo(x){cur=x;anchor=x;clearSel(x.closest('table'));try{x.focus&&x.focus();var r=document.createRange();r.selectNodeContents(x);r.collapse(false);var s=getSelection();s.removeAllRanges();s.addRange(r)}catch(e){}refresh()}

/* ---------- tracking the clicked cell ---------- */
addEventListener('mouseup',function(e){if(bar.contains(e.target)||pop.contains(e.target))e.stopImmediatePropagation()},true);
function shiftHit(e){if(!e.shiftKey||!anchor||!anchor.isConnected||bar.contains(e.target))return null;var td=e.target.closest&&e.target.closest('td,th');return td&&frame.contains(td)&&td!==anchor&&td.closest('table')===anchor.closest('table')?td:null}
['pointerdown','mousedown'].forEach(function(n){addEventListener(n,function(e){if(shiftHit(e)){e.stopImmediatePropagation();e.preventDefault()}},true)});
addEventListener('click',function(e){if(bar.contains(e.target)||pop.contains(e.target))return;var tg=e.target,shift=e.shiftKey;
 setTimeout(function(){var td=tg.closest&&tg.closest('td,th');
  if(td&&frame.contains(td)&&td.closest('table')){cur=td;if(shift&&anchor&&anchor!==td&&anchor.isConnected&&anchor.closest('table')===td.closest('table'))rangeSel(anchor,td);else anchor=td}
  else if(frame.contains(tg)||tg===frame){cur=null;anchor=null}
  refresh()},25)},true);
document.addEventListener('keyup',function(e){if(e.key==='Tab')return;var s=getSelection();if(s&&s.anchorNode){var n=s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentNode,td=n&&n.closest&&n.closest('td,th');if(td&&frame.contains(td)&&td.closest('table')){if(td!==cur){cur=td;if(!e.shiftKey)anchor=td;refresh()}}}});
['render','stage','go'].forEach(function(n){var o=window[n];if(typeof o==='function'&&!o.__t6){window[n]=function(){var r=o.apply(this,arguments);try{if(cur&&!cur.isConnected){cur=null;anchor=null}refresh(true)}catch(_){}return r};window[n].__t6=1}});

/* ---------- the bar ---------- */
var bar=document.createElement('div');bar.id='sft6_bar';bar.setAttribute('aria-label','Table tools');
var pop=document.createElement('div');pop.id='sft6_pop';
var st=document.createElement('style');st.id='sf_t6_css';st.textContent=`#sfr_tb{display:none!important}
#sft6_bar{display:none;flex:0 0 auto;background:var(--ub,#fff);color:var(--uf,#111);border-bottom:1px solid var(--ul,#ddd);font:12px system-ui,sans-serif;position:relative;z-index:31;max-width:100vw}
#sft6_bar.on{display:block}
#sft6_bar .t6t{display:flex;align-items:center;gap:2px;padding:3px 8px 0;overflow-x:auto;scrollbar-width:none}
#sft6_bar .t6t::-webkit-scrollbar{display:none}
#sft6_bar .t6t b{font:700 11px system-ui;color:#fff;background:#2a5bff;border-radius:6px;padding:3px 8px;margin-right:6px;white-space:nowrap}
#sft6_bar .t6t button.tab{border:0;background:none;color:inherit;font:600 12.5px system-ui;padding:6px 12px;border-radius:8px 8px 0 0;cursor:pointer;white-space:nowrap;border-bottom:2px solid transparent}
#sft6_bar .t6t button.tab[aria-selected=true]{color:#1d4ed8;border-bottom-color:#1d4ed8;background:rgba(42,91,255,.1)}
html[data-theme="dark"] #sft6_bar .t6t button.tab[aria-selected=true],html[data-mode="dark"] #sft6_bar .t6t button.tab[aria-selected=true]{color:#93c5fd;border-bottom-color:#93c5fd;background:rgba(147,197,253,.14)}
#sft6_bar .t6t .sp{flex:1}
#sft6_bar .t6t button.x{border:1px solid var(--ul,#ccc);background:none;color:inherit;border-radius:7px;padding:3px 9px;cursor:pointer}
#sft6_bar .t6p{display:none;align-items:stretch;padding:6px 8px 4px;overflow-x:auto;scrollbar-width:thin;min-height:64px}
#sft6_bar .t6p.on{display:flex}
#sft6_bar .g{display:flex;flex-direction:column;padding:0 8px;border-right:1px solid var(--ul,#ddd);flex:0 0 auto}
#sft6_bar .g:last-child{border-right:0}
#sft6_bar .gi{display:flex;flex-wrap:wrap;gap:3px;align-content:flex-start;align-items:center;flex:1;max-width:340px}
#sft6_bar .gl{font-size:10.5px;opacity:.6;text-align:center;margin-top:3px;white-space:nowrap}
#sft6_bar button.c,#sft6_bar select,#sft6_bar input[type=number]{border:1px solid transparent;background:rgba(128,128,128,.1);color:inherit;border-radius:7px;padding:4px 8px;font:12px system-ui;cursor:pointer;white-space:nowrap;min-height:26px}
#sft6_bar button.c:hover{background:rgba(42,91,255,.16);border-color:rgba(42,91,255,.4)}
#sft6_bar input[type=number]{width:62px;cursor:text}
#sft6_bar input[type=color]{width:30px;height:26px;padding:0;border:1px solid #8886;border-radius:6px;background:none;cursor:pointer}
#sft6_bar label.k{display:flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer;padding:2px 6px 2px 2px;min-width:118px}
#sft6_bar .sm{font-size:11px;opacity:.7}
#sft6_bar button:focus-visible,#sft6_bar select:focus-visible,#sft6_bar input:focus-visible{outline:2px solid #2a5bff;outline-offset:1px}
#sft6_pop{position:fixed;z-index:200;display:none;background:var(--panel,#fff);color:inherit;border:1px solid #8886;border-radius:12px;box-shadow:0 10px 34px #0005;padding:10px;font:12px system-ui;max-width:min(460px,96vw);max-height:70vh;overflow:auto}
#sft6_pop.on{display:block}
#sft6_pop h5{margin:0 0 6px;font:700 12px system-ui}
#sft6_pop .gal{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#sft6_pop .gal button{border:2px solid transparent;border-radius:8px;background:rgba(128,128,128,.08);padding:4px;cursor:pointer;color:inherit;font:11px system-ui;text-align:center}
#sft6_pop .gal button:hover,#sft6_pop .gal button.cur{border-color:#2a5bff}
#sft6_pop .th{display:grid;grid-template-columns:repeat(4,1fr);width:84px;margin:0 auto 3px;border-radius:3px;overflow:hidden}
#sft6_pop .th i{display:block;height:11px;border:1px solid transparent}
#sft6_pop .pk{display:grid;gap:2px}
#sft6_pop .pk i{display:block;width:20px;height:20px;border:1px solid #8888;border-radius:3px}
#sft6_pop .pk i.on{background:#2a5bff55;border-color:#2a5bff}
#sft6_pop .row{display:flex;gap:8px;align-items:center;margin:6px 0}
#sft6_pop input[type=number]{width:64px;padding:4px;border:1px solid #8886;border-radius:6px;background:transparent;color:inherit}
#sft6_pop button.go{padding:5px 12px;border:0;border-radius:8px;background:#2a5bff;color:#fff;cursor:pointer;font:600 12px system-ui}
#sft6_pop button.ca{padding:5px 12px;border:1px solid #8886;border-radius:8px;background:none;color:inherit;cursor:pointer;font:12px system-ui}
#frame td.sfr_s,#frame th.sfr_s{outline:2px solid #2a5bff;outline-offset:-2px;background-image:linear-gradient(#2a5bff22,#2a5bff22)}
@media (min-width:701px){body.sft6-on #sf_rb .rb{display:none!important}body.sft6-on #sf_rb{border-bottom:0}}
#sft6_bar .t6p{min-height:58px;padding:4px 8px 3px}
#sf_tt{display:none!important}
`;document.head.appendChild(st);
var rbEl=document.getElementById('sf_rb'),toolsEl=document.getElementById('tools');
if(rbEl&&rbEl.parentNode)rbEl.parentNode.insertBefore(bar,rbEl.nextSibling);else if(toolsEl&&toolsEl.parentNode)toolsEl.parentNode.insertBefore(bar,toolsEl);else document.body.insertBefore(bar,document.body.firstChild);
document.body.appendChild(pop);
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function btn(label,title,fn){var b=el('button','c',label);b.type='button';b.title=title||label;b.onclick=function(ev){fn(ev,b)};return b}
function chk(label,flag){var l=el('label','k'),i=document.createElement('input');i.type='checkbox';i.dataset.f=flag;i.onchange=function(){toggleOpt(flag,i.checked)};l.appendChild(i);l.appendChild(document.createTextNode(label));return l}
function colr(title,val,fn){var i=document.createElement('input');i.type='color';i.title=title;i.value=val;i.onchange=function(){fn(i.value)};return i}
function menu(title,os,fn){var s=document.createElement('select');s.title=title;s.setAttribute('aria-label',title);os.forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];s.appendChild(op)});s.onchange=function(){var v=s.value;s.value='';if(v)fn(v)};return s}
function num(title,fn){var i=document.createElement('input');i.type='number';i.min=10;i.max=900;i.title=title;i.setAttribute('aria-label',title);i.onchange=function(){var v=parseFloat(i.value);if(v>0)fn(v)};return i}
function grp(name,els){var g=el('div','g'),gi=el('div','gi');els.forEach(function(x){gi.appendChild(x)});g.appendChild(gi);g.appendChild(el('div','gl',name));return g}
var tt=el('div','t6t');tt.setAttribute('role','tablist');tt.appendChild(el('b',null,'Table tools'));
var tabs={};[['design','Table Design'],['layout','Layout']].forEach(function(x){var b=el('button','tab',x[1]);b.type='button';b.setAttribute('role','tab');b.onclick=function(){tabNow=x[0];showTab()};tt.appendChild(b);tabs[x[0]]=b});
tt.appendChild(el('span','sp'));var hb=el('button','x','✕');hb.type='button';hb.title='Close table tools and show the ribbon again';hb.onclick=function(){cur=null;anchor=null;refresh()};tt.appendChild(hb);bar.appendChild(tt);
var pDesign=el('div','t6p'),pLayout=el('div','t6p');bar.appendChild(pDesign);bar.appendChild(pLayout);
function showTab(){tabs.design.setAttribute('aria-selected',tabNow==='design');tabs.layout.setAttribute('aria-selected',tabNow==='layout');pDesign.classList.toggle('on',tabNow==='design');pLayout.classList.toggle('on',tabNow==='layout')}
var rhIn=num('Row height (px)',rowH),cwIn=num('Column width (px)',colW);
var og=grp('Table style options',[chk('Header row','h'),chk('First column','f'),chk('Banded rows','r'),chk('Total row','t'),chk('Last column','l'),chk('Banded columns','c')]);og.firstChild.style.maxWidth='400px';pDesign.appendChild(og);
var styBtn=btn('🎨 Styles…','Table styles gallery',function(ev,b){openStyles(b)});
pDesign.appendChild(grp('Table styles',[styBtn,btn('Clear style','Remove the table style and go back to the plain table',function(){applyStyle('none')})]));
pDesign.appendChild(grp('Shading',[colr('Shading colour for the selected cells','#ffe08a',shade),btn('No fill','No fill for the selected cells',function(){shade('transparent')}),btn('↺ Style','Give the selected cells back to the table style',shadeReset),colr('Text colour for the selected cells','#222222',txtColor)]));
pDesign.appendChild(grp('Borders',[menu('Apply borders',[['','Borders…'],['all','All borders'],['out','Outside borders'],['in','Inside borders'],['ih','Inside horizontal'],['iv','Inside vertical'],['top','Top border'],['bot','Bottom border'],['left','Left border'],['right','Right border'],['none','No border']],borders),colr('Pen colour','#222222',function(v){pen.c=v}),menu('Pen weight',[['','Weight'],['1','1 px'],['2','2 px'],['3','3 px'],['4','4 px'],['6','6 px']],function(v){pen.w=v}),menu('Pen style',[['','Pen'],['solid','Solid'],['dashed','Dashed'],['dotted','Dotted'],['double','Double']],function(v){pen.s=v})]));
pLayout.appendChild(grp('Select',[btn('Table','Select the whole table',selectAll),btn('Row','Select this row',selectRow),btn('Column','Select this column',selectCol)]));
pLayout.appendChild(grp('Rows & columns',[btn('Insert above','Insert a row above',function(){ins('rowAbove')}),btn('Insert below','Insert a row below',function(){ins('rowBelow')}),btn('Insert left','Insert a column on the left',function(){ins('colLeft')}),btn('Insert right','Insert a column on the right',function(){ins('colRight')}),btn('Delete row','Delete the selected rows',function(){del('row')}),btn('Delete column','Delete the selected columns',function(){del('col')}),btn('🗑 Table','Delete the table',function(){del('table')})]));
pLayout.appendChild(grp('Merge',[btn('Merge cells','Merge the selected cells (Shift+click a range first)',mergeCells),btn('Split cells…','Split the cell into columns and rows',function(ev,b){openSplit(b)})]));
pLayout.appendChild(grp('Cell size',[el('span','sm','Row'),rhIn,el('span','sm','Col'),cwIn,btn('Rows =','Distribute rows evenly',distRows),btn('Cols =','Distribute columns evenly',distCols),btn('AutoFit','Reset column widths and row heights',autoFit)]));
var dirOpts=[['','Text direction…'],['h','Horizontal'],['v90','Rotate 90°']];try{if(window.CSS&&CSS.supports('writing-mode','sideways-lr'))dirOpts.push(['v270','Rotate 270°'])}catch(e){}
pLayout.appendChild(grp('Alignment',[btn('⇤','Align left',function(){sty('textAlign','left')}),btn('↔','Align centre',function(){sty('textAlign','center')}),btn('⇥','Align right',function(){sty('textAlign','right')}),btn('⤒','Align top',function(){sty('verticalAlign','top')}),btn('↕','Align middle',function(){sty('verticalAlign','middle')}),btn('⤓','Align bottom',function(){sty('verticalAlign','bottom')}),menu('Text direction',dirOpts,dirn),menu('Cell margins',[['','Cell margins…'],['n','Narrow'],['m','Normal'],['w','Wide']],margins)]));
pLayout.appendChild(grp('Data',[btn('Sort A→Z','Sort rows by this column, ascending',function(){sortCol(false)}),btn('Sort Z→A','Sort rows by this column, descending',function(){sortCol(true)})]));
bar.addEventListener('mousedown',function(e){if(!/^(INPUT|SELECT|OPTION)$/.test(e.target.tagName))e.preventDefault()});
showTab();

/* ---------- popups ---------- */
var popFor=null;
function openPop(anchorEl,build){pop.innerHTML='';build(pop);pop.classList.add('on');popFor=anchorEl||null;
 var r=anchorEl?anchorEl.getBoundingClientRect():{left:innerWidth/2-170,bottom:110,top:110};pop.style.left=Math.max(6,Math.min(innerWidth-pop.offsetWidth-6,r.left))+'px';pop.style.top=Math.max(6,Math.min(innerHeight-pop.offsetHeight-6,r.bottom+6))+'px'}
function closePop(){pop.classList.remove('on');popFor=null}
document.addEventListener('mousedown',function(e){if(pop.classList.contains('on')&&!pop.contains(e.target)&&!(popFor&&popFor.contains(e.target)))closePop()},true);
addEventListener('keydown',function(e){if(e.key==='Escape'&&pop.classList.contains('on'))closePop()});
function thumb(sp,P){var o=sp,cells='',H=true,rows=4,cols=4;function col(c){return c?hex(c):'transparent'}
 for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var bg=null;if(r===0)bg=o.hcyc?o.hcyc[c%o.hcyc.length]:o.hbg;else{bg=o.bodybg||null;if(r%2===1)bg=o.band||bg}
  var lineC=function(s){return s?s.split(' solid ')[1]||'#8884':'transparent'};var bd=(r===0&&o.hl)?o.hl:(o.ih||o.oh);
  cells+='<i style="background:'+col(bg)+';border-bottom-color:'+lineC(bd)+';border-right-color:'+lineC(o.iv)+'"></i>'}
 return'<div class="th" style="background:'+hex(P.base)+'">'+cells+'</div>'}
function openStyles(anchorEl){var t=curTable();if(!t){say('Click a table cell first');return}var P=pal(),now=t.dataset.t6s||'none';
 openPop(anchorEl,function(p){p.appendChild(el('h5',null,'Table styles'));var gal=el('div','gal'),none=el('button',null,'None');none.type='button';
  none.innerHTML='<div class="th" style="background:'+hex(P.base)+';opacity:.6">'+'<i></i>'.repeat(16)+'</div>None';if(now==='none')none.classList.add('cur');none.onclick=function(){closePop();applyStyle('none')};gal.appendChild(none);
  STY.forEach(function(s){var b=el('button',null);b.type='button';b.innerHTML=thumb(s[2](P),P)+s[1];if(now===s[0])b.classList.add('cur');b.onclick=function(){closePop();applyStyle(s[0])};gal.appendChild(b)});p.appendChild(gal)})}
function openSplit(anchorEl){var t=curTable();if(!t||!cur){say('Click a table cell first');return}var cs=cur.colSpan||1,rs=cur.rowSpan||1;
 openPop(anchorEl,function(p){p.appendChild(el('h5',null,'Split cell'));var r1=el('div','row'),a=document.createElement('input'),b=document.createElement('input');a.type=b.type='number';a.min=b.min=1;a.max=b.max=10;a.value=Math.max(2,cs);b.value=rs;
  r1.appendChild(el('span',null,'Columns'));r1.appendChild(a);r1.appendChild(el('span',null,'Rows'));r1.appendChild(b);p.appendChild(r1);
  var r2=el('div','row'),go=el('button','go','Split'),ca=el('button','ca','Cancel');go.type=ca.type='button';go.onclick=function(){var n=Math.max(1,Math.min(10,parseInt(a.value)||1)),m=Math.max(1,Math.min(10,parseInt(b.value)||1));closePop();splitCell(n,m)};ca.onclick=closePop;r2.appendChild(go);r2.appendChild(ca);p.appendChild(r2)})}

/* ---------- Insert table with a size grid ---------- */
function insertTable(rows,cols){var sl=$('#frame .slide');if(!sl){return}
 var w=Math.min(840,150*cols+60),l=Math.round((960-w)/2),h='<div class="fx" style="left:'+l+'px;top:150px;width:'+w+'px"><table class="tbl" data-t6s="ac" data-t6o="hr">';
 for(var r=0;r<rows;r++){h+='<tr>';for(var c=0;c<cols;c++){h+=r===0?'<th>Column '+(c+1)+'</th>':'<td>&nbsp;</td>'}h+='</tr>'}h+='</table></div>';
 pre();addfx(h);var f=sl.lastElementChild,t=f&&f.querySelector('table');if(t){syncTable(t,true);post();var td=t.rows[1]&&t.rows[1].cells[0]||t.rows[0].cells[0];cur=td;anchor=td;refresh()}}
function openInsert(anchorEl){openPop(anchorEl||null,function(p){p.appendChild(el('h5',null,'Insert table'));var R=8,C=10,pk=el('div','pk'),lab=el('div','sm','Pick a size'),cells=[];pk.style.gridTemplateColumns='repeat('+C+',20px)';
  for(var r=0;r<R;r++)for(var c=0;c<C;c++){(function(r,c){var i=document.createElement('i');i.onmouseover=function(){cells.forEach(function(x){x.i.classList.toggle('on',x.r<=r&&x.c<=c)});lab.textContent=(c+1)+' columns × '+(r+1)+' rows'};i.onclick=function(){closePop();insertTable(r+1,c+1)};cells.push({i:i,r:r,c:c});pk.appendChild(i)})(r,c)}
  p.appendChild(pk);p.appendChild(lab)})}
if(toolsEl){var ib=document.createElement('button');ib.type='button';ib.className='btn';ib.id='sft6_ins';ib.textContent='▦ Table…';ib.title='Insert a table: pick the number of columns and rows';ib.onclick=function(){openInsert(null)};toolsEl.appendChild(ib)}
try{var rb=window.sfRibbon;if(rb&&rb.tabs&&rb.tabs.Insert){var tg=rb.tabs.Insert.filter(function(g){return g[0]==='Tables & charts'})[0];if(tg&&tg[1].indexOf('#sft6_ins')<0)tg[1].unshift('#sft6_ins');rb.render&&rb.render()}}catch(e){}

/* ---------- show / hide and keep the numbers in the bar fresh ---------- */
var wasOn=false;
function refresh(quiet){var t=curTable(),on=!!t;
 if(on!==wasOn){wasOn=on;bar.classList.toggle('on',on);document.body.classList.toggle('sft6-on',on);if(!on)closePop();try{dispatchEvent(new Event('resize'))}catch(e){}}
 if(!on)return;var o=opts(t);[].forEach.call(bar.querySelectorAll('input[data-f]'),function(i){var v=o.indexOf(i.dataset.f)>=0;if(i.checked!==v)i.checked=v});
 var g=grid(t),p=pos(g,cur);if(p){var tr=t.rows[p[0]];if(tr&&document.activeElement!==rhIn)rhIn.value=Math.round(tr.offsetHeight);if(document.activeElement!==cwIn)cwIn.value=(cur.colSpan||1)===1?Math.round(cur.offsetWidth):''}
 var nm='None';STY.forEach(function(s){if(t.dataset.t6s===s[0])nm=s[1]});styBtn.textContent='🎨 Styles'+(t.dataset.t6s?': '+nm:'…')}

/* ---------- Help ---------- */
try{var hp=document.getElementById('hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Table tools</h4><table><tr><td>Table Design</td><td>Click any table cell: the Table tools bar opens. Turn Header row, Total row, First / Last column, Banded rows and Banded columns on or off, pick a style from the gallery (colours follow the slide theme), shade cells and paint borders with a pen colour, weight and dash.</td></tr><tr><td>Layout</td><td>Select table / row / column, insert and delete rows and columns, merge cells, split a cell into columns × rows, set row height and column width, distribute rows and columns, AutoFit, alignment, text direction, cell margins and sort.</td></tr><tr><td>Select cells</td><td>Click a cell, then Shift+click another cell to select the whole range between them.</td></tr><tr><td>Tab / Shift+Tab</td><td>Move to the next / previous cell. Tab in the last cell adds a new row.</td></tr><tr><td>Insert › Table…</td><td>Pick the number of columns and rows from a size grid.</td></tr></table>')}catch(e){}

Q.restyle=function(t){return syncTable(t,true)};Q.apply=applyStyle;Q.merge=mergeCells;Q.split=splitCell;Q.sort=sortCol;Q.setCell=function(c){cur=c;anchor=c;refresh()};Q.cell=function(){return cur};Q.grid=grid;Q.borders=borders;Q.toggle=toggleOpt;Q.rowH=rowH;Q.colW=colW;Q.distCols=distCols;Q.distRows=distRows;Q.insert=insertTable;Q.range=rangeSel;Q.styles=STY.map(function(s){return s[0]});Q.bar=bar;Q.act=act;Q.selectRow=selectRow;Q.selectCol=selectCol;Q.ins=ins;Q.del=del;Q.sync=syncAll;Q.pal=pal;
window.sfT6=Q;
}catch(e){try{console.error('sf t6',e)}catch(_){}}})();
