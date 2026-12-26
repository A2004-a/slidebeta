;
/* JS#327 id=sf_s8_js (L33913-34171) */
/* Step 8 · Text: paragraph spacing, tab stops and columns (like PowerPoint Home > Paragraph dialog, Tabs dialog and Columns).
   Open "¶ Paragraph & tabs" (Home > Paragraph). Three tabs:
   SPACING: line spacing (single, 1.15, 1.5, double, multiple, exactly), space before and after, indent before text and from the right, first-line or hanging indent, alignment, four presets,
   "Lines → paragraphs" (turns soft line breaks into real paragraphs so each can have its own spacing) and Reset. Acts on the paragraphs you selected, or on the whole box.
   TABS: a ruler for the box - tap to add a stop, drag to move, double-tap to remove. Left, centre, right and decimal stops with dot, dash or line leaders, default tab spacing, 3 ready-made layouts (contents page, two columns, price list).
   Press Tab while typing to insert a tab (Shift+Tab removes it; Tab at the start of a bullet still indents the bullet).
   COLUMNS: 1 to 6 columns, spacing and a line between. The PowerPoint file keeps the paragraph spacing, indents, tab stops (leaders are a Pencil feature only) and columns.
   Text you never touch with these tools stays exactly as it was. */
(function(){try{
if(window.sfS8||!window.sfPlan||!window.sfq2)return;
var frame=document.getElementById('frame');if(!frame)return;
var BLK=/^(P|DIV|LI|H[1-6]|BLOCKQUOTE|PRE)$/,BSEL='p,div,li,h1,h2,h3,h4,h5,h6,blockquote,pre',INLN=/^(SPAN|B|I|U|STRONG|EM|A|FONT|BR|SMALL|SUB|SUP|MARK|CODE)$/;
var NOTXT=/^(IMG|SVG|TABLE|VIDEO|AUDIO|CANVAS|IFRAME)$/;
function $(s,r){return(r||document).querySelector(s)}
function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
function say(m){try{sfPlan.toast(m)}catch(e){}}
function pre(){try{_fc()}catch(e){}try{lt=0;hpush();lt=0}catch(e){}}
function post(){try{lt=0}catch(e){}try{commit()}catch(e){}}
function px(v){v=parseFloat(v);return isNaN(v)?0:v}
function num(v,d){v=parseFloat(v);return isNaN(v)?d:v}
function r1(v){return Math.round(v*10)/10}
function r2(v){return Math.round(v*100)/100}
function slide(){return $('#frame .slide')}
function K(){var s=slide();return s?(s.getBoundingClientRect().width/(s.offsetWidth||960))||1:1}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}

/* ---------- boxes and paragraphs ---------- */
var LAST=null; /* last caret / selection inside a text box */
function editableOf(n){var e=n&&(n.nodeType===1?n:n.parentNode);while(e&&e!==frame){if(e.isContentEditable&&e.getAttribute&&e.getAttribute('contenteditable')==='true')return e;e=e.parentNode}return null}
document.addEventListener('selectionchange',function(){var s=getSelection();if(!s||!s.rangeCount)return;var a=s.anchorNode;if(!a||!frame.contains(a))return;var b=editableOf(a);if(!b||b.closest&&b.closest('.sf8'))return;LAST={box:b,range:s.getRangeAt(0).cloneRange()}});
var KEEP=null; /* the app deselects the box when the panel is tapped, so the panel remembers the box it is working on */
document.addEventListener('pointerdown',function(e){var t=e.target;if(t&&t.closest&&(t.closest('.sf8')||t.closest('#sf_s8_btn')))return;setTimeout(function(){KEEP=null;LAST=LAST&&getSelection().anchorNode&&frame.contains(getSelection().anchorNode)?LAST:null},0)},true);
function boxesNow(){var l=[];try{l=sfq2.current()||[]}catch(e){}var out=[];
 l.forEach(function(e){if(!e||!e.isConnected||NOTXT.test(e.tagName))return;if(e.textContent.trim()||e.isContentEditable)out.push(e)});
 if(!out.length&&LAST&&LAST.box.isConnected&&frame.contains(LAST.box)&&getSelection().anchorNode&&frame.contains(getSelection().anchorNode))out.push(LAST.box);
 if(out.length)KEEP=out;else if(KEEP){out=KEEP.filter(function(e){return e.isConnected&&frame.contains(e)});if(!out.length)KEEP=null}
 return out}
function isBlk(n){return n.nodeType===1&&BLK.test(n.tagName)&&!n.hasAttribute('data-tab')}
function leaves(box){return $$(BSEL,box).filter(function(b){return !b.hasAttribute('data-tab')&&!b.querySelector(BSEL)})}
/* wrap loose text in a box into paragraphs, so each paragraph can carry its own settings */
function offs(box){var s=getSelection();if(!s.rangeCount)return null;var r=s.getRangeAt(0);if(!box.contains(r.startContainer)||!box.contains(r.endContainer))return null;
 function o(n,f){var q=document.createRange();q.selectNodeContents(box);q.setEnd(n,f);return q.toString().length}return{a:o(r.startContainer,r.startOffset),b:o(r.endContainer,r.endOffset)}}
function at(box,n){var w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT,null),acc=0,t;while((t=w.nextNode())){var l=t.nodeValue.length;if(acc+l>=n)return[t,n-acc];acc+=l}return[box,box.childNodes.length]}
function rest(box,c){if(!c)return;try{var a=at(box,c.a),b=at(box,c.b),r=document.createRange();r.setStart(a[0],a[1]);r.setEnd(b[0],b[1]);var s=getSelection();s.removeAllRanges();s.addRange(r);LAST={box:box,range:r.cloneRange()}}catch(e){}}
function norm(box){var c=offs(box),ch=false;
 var kids=[].slice.call(box.childNodes),run=[];
 function flush(){if(!run.length)return;var ws=run.every(function(n){return n.nodeType===3&&!n.nodeValue.trim()});if(!ws){var d=document.createElement('div');box.insertBefore(d,run[0]);run.forEach(function(n){d.appendChild(n)});ch=true}run=[]}
 kids.forEach(function(n){if(n.nodeType===3||(n.nodeType===1&&(INLN.test(n.tagName)||n.hasAttribute('data-tab'))))run.push(n);else flush()});
 flush();
 if(!box.firstChild||!box.textContent.length&&!box.querySelector('br,img,[data-tab]')&&!box.querySelector(BSEL)){var d=document.createElement('div');d.innerHTML='<br>';box.innerHTML='';box.appendChild(d);ch=true}
 if(ch&&c)rest(box,c);return box}
function pick(box,L){var r=LAST&&LAST.box===box?LAST.range:null;if(!r)return L;
 var m=L.filter(function(p){try{return r.intersectsNode(p)}catch(e){return false}});return m.length?m:L}
var S={whole:false,tab:'sp',sel:-1,type:'l',ld:'none',def:48};
function targets(){var out=[];boxesNow().forEach(function(b){var L=leaves(b);var ps=L.length?(S.whole?L:pick(b,L)):[b];out.push({b:b,ps:ps})});return out}
function allParas(){var a=[];targets().forEach(function(t){t.ps.forEach(function(p){a.push(p)})});return a}
function run(fn,msg){var bx=boxesNow();if(!bx.length){say('Tap a text box first');return false}
 pre();var n=0;
 bx.forEach(function(b){norm(b);var L=leaves(b);var ps=S.whole?L:pick(b,L);ps.forEach(function(p){fn(p,b);p.setAttribute('data-s8','1');n++})});
 post();relayoutAll();fill();if(msg)say(msg);return n>0}

/* ---------- paragraph settings ---------- */
function plain(p){var c=getComputedStyle(p);return !(px(c.borderTopWidth)||px(c.borderBottomWidth)||px(c.borderLeftWidth))&&(/rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(c.backgroundColor)||!c.backgroundColor)&&c.backgroundImage==='none'}
function getLH(p){var d=p.getAttribute('data-lh');if(d)return{k:d[0],v:num(d.slice(1),1)};var c=getComputedStyle(p),fs=px(c.fontSize)||16,l=parseFloat(c.lineHeight);if(isNaN(l))return{k:'m',v:1};return{k:'m',v:r2(l/(fs*1.2))}}
function setLH(p,k,v){if(!(v>0))return;p.setAttribute('data-lh',k+v);p.style.lineHeight=k==='x'?v+'px':String(r2(v*1.2))}
function getSB(p){var d=p.getAttribute('data-sb');if(d!=null&&d!=='')return num(d,0);var c=getComputedStyle(p);return r1(px(c.marginTop)+px(c.paddingTop))}
function getSA(p){var d=p.getAttribute('data-sa');if(d!=null&&d!=='')return num(d,0);var c=getComputedStyle(p);return r1(px(c.marginBottom)+px(c.paddingBottom))}
function setSpace(p,b,a){var pl=plain(p);p.setAttribute('data-sm',pl?'p':'m');p.setAttribute('data-sb',b);p.setAttribute('data-sa',a);
 if(pl){p.style.marginTop='0';p.style.marginBottom='0';p.style.paddingTop=b+'px';p.style.paddingBottom=a+'px'}else{p.style.marginTop=b+'px';p.style.marginBottom=a+'px'}}
function getInd(p){var c=getComputedStyle(p),ti=px(c.textIndent);return{l:r1(px(c.paddingLeft)),r:r1(px(c.paddingRight)),sp:ti>0.4?'f':ti<-0.4?'h':'n',by:r1(Math.abs(ti))}}
function setInd(p,l,r,sp,by){by=Math.max(0,by||0);p.style.paddingLeft=l+'px';p.style.paddingRight=r+'px';
 if(p.tagName==='LI')return;
 if(sp==='f')p.style.textIndent=by+'px';else if(sp==='h'){if(l<by)p.style.paddingLeft=by+'px';p.style.textIndent=(-by)+'px'}else p.style.textIndent=''}
function alignOf(p){var a=getComputedStyle(p).textAlign;return a==='start'?'left':a==='end'?'right':a}
var PRESETS={tight:[1,0,0],normal:[1,0,6],open:[1.3,0,12],double:[2,0,12]};
function splitLines(){var cnt=0;
 var bx=boxesNow();if(!bx.length){say('Tap a text box first');return}
 pre();
 bx.forEach(function(b){norm(b);var L=leaves(b);var ps=S.whole?L:pick(b,L);
  ps.forEach(function(p){var brs=[].filter.call(p.childNodes,function(n){return n.nodeType===1&&n.tagName==='BR'});
   if(!brs.length||p.tagName==='LI'&&false)return;
   var groups=[[]];[].slice.call(p.childNodes).forEach(function(n){if(n.nodeType===1&&n.tagName==='BR')groups.push([]);else groups[groups.length-1].push(n)});
   var host=p.parentNode,ref=p,made=[];
   groups.forEach(function(g,i){var q=p.cloneNode(false);if(i>0)q.removeAttribute('id');var ws=!g.length||g.every(function(n){return n.nodeType===3&&!n.nodeValue.trim()});
    if(ws)q.innerHTML='<br>';else g.forEach(function(n){q.appendChild(n)});made.push(q)});
   made.forEach(function(q){host.insertBefore(q,ref)});host.removeChild(p);cnt+=made.length-1})});
 post();relayoutAll();fill();say(cnt?('Made '+cnt+' new paragraph'+(cnt>1?'s':'')+' from line breaks'):'No soft line breaks to split')}
function resetParas(){run(function(p){['lineHeight','marginTop','marginBottom','paddingTop','paddingBottom','paddingLeft','paddingRight','textIndent','textAlign'].forEach(function(k){p.style[k]=''});
 ['data-lh','data-sb','data-sa','data-sm','data-tabs','data-tabdef'].forEach(function(a){p.removeAttribute(a)})},'Paragraph settings reset');
 /* run() re-marks them; clear the mark so exports treat them as untouched */
 allParas().forEach(function(p){p.removeAttribute('data-s8')});relayoutAll()}

/* ---------- tab stops ---------- */
var LDR={n:'none',d:'dots',h:'dash',u:'line'};
function parseTabs(p){var s=p.getAttribute('data-tabs')||'';return s.split(';').map(function(x){var a=x.split(':');return{p:num(a[0],NaN),a:/^[lcrd]$/.test(a[1])?a[1]:'l',l:/^(none|dots|dash|line)$/.test(a[2])?a[2]:'none'}}).filter(function(t){return !isNaN(t.p)}).sort(function(a,b){return a.p-b.p})}
function tabStr(a){return a.map(function(t){return r1(t.p)+':'+t.a+':'+t.l}).join(';')}
function setTabs(p,a){if(a&&a.length)p.setAttribute('data-tabs',tabStr(a));else p.removeAttribute('data-tabs')}
function nextStop(x,stops,def){for(var i=0;i<stops.length;i++)if(stops[i].p>x+0.5)return stops[i];
 var last=stops.length?stops[stops.length-1].p:0,b=Math.max(x,last);return{p:(Math.floor(b/def)+1)*def,a:'l',l:'none'}}
function afterRange(sp,p){var r=document.createRange();r.setStartAfter(sp);var w=document.createTreeWalker(p,NodeFilter.SHOW_ELEMENT,null),end=null;w.currentNode=sp;
 while(w.nextNode()){var e=w.currentNode;if(e.hasAttribute('data-tab')||e.tagName==='BR'){end=e;break}}
 if(end)r.setEndBefore(end);else r.setEnd(p,p.childNodes.length);return r}
function lineExt(r,top){var l=1e9,rr=-1e9;[].forEach.call(r.getClientRects(),function(q){if(q.width<=0&&q.height<=0)return;if(Math.abs(q.top-top)<Math.max(4,q.height*.6)){l=Math.min(l,q.left);rr=Math.max(rr,q.right)}});return rr>l?[l,rr]:null}
function followWidth(sp,p,dec){var r=afterRange(sp,p),top=sp.getBoundingClientRect().top,k=K();
 if(!r.toString().length)return 0;
 if(dec){var w=document.createTreeWalker(r.commonAncestorContainer,NodeFilter.SHOW_TEXT,null),t;
  while((t=w.nextNode())){if(!r.intersectsNode(t))continue;var v=t.nodeValue,i=v.search(/[.,]/);if(i>=0){var q=document.createRange();q.setStart(r.startContainer,r.startOffset);q.setEnd(t,i);var e=lineExt(q,top);return e?(e[1]-e[0])/k:0}}}
 var e2=lineExt(r,top);return e2?(e2[1]-e2[0])/k:0}
function leafOf(sp,box){var e=sp.parentNode;while(e&&e!==box){if(isBlk(e))return e;e=e.parentNode}return box}
function leaderCss(sp,ld){var cs=getComputedStyle(sp),fs=px(cs.fontSize)||16,H=sp.offsetHeight||fs*1.2,off=Math.max(0,(H-fs*1.2)/2)+fs*.2;
 var base='display:inline-block;white-space:normal;vertical-align:baseline;';
 if(ld==='dots')return base+'background-image:radial-gradient(circle,currentColor 0.9px,transparent 1.3px);background-size:6px 4px;background-repeat:repeat-x;background-position:right 0 bottom '+r1(off)+'px;';
 if(ld==='dash')return base+'background-image:linear-gradient(90deg,currentColor 0 60%,transparent 60%);background-size:10px 1.6px;background-repeat:repeat-x;background-position:right 0 bottom '+r1(off+fs*.06)+'px;';
 if(ld==='line')return base+'background-image:linear-gradient(currentColor,currentColor);background-size:100% 1px;background-repeat:no-repeat;background-position:left bottom '+r1(off+fs*.06)+'px;';
 return base}
function layoutPara(p,box){var spans=$$('[data-tab]',p).filter(function(s){return leafOf(s,box)===p});if(!spans.length)return;
 var stops=parseTabs(p),def=num(p.getAttribute('data-tabdef'),48)||48,k=K(),cs=getComputedStyle(p);
 var R=p.getBoundingClientRect(),org=R.left+px(cs.borderLeftWidth),maxX=(R.right-px(cs.paddingRight)-px(cs.borderRightWidth)-org)/k;
 spans.forEach(function(sp){sp.setAttribute('data-ld',sp.getAttribute('data-ld')||'none');sp.style.cssText=leaderCss(sp,'none')+'width:0px;';
  var x=(sp.getBoundingClientRect().left-org)/k,st=nextStop(x,stops,def),w;
  if(st.a==='l')w=st.p-x;else{var tw=followWidth(sp,p,st.a==='d');w=st.a==='c'?st.p-x-tw/2:st.p-x-tw}
  var lim=maxX-x;if(w>lim)w=lim;if(!(w>=1))w=1;
  sp.setAttribute('data-ld',st.l);sp.style.cssText=leaderCss(sp,st.l)+'width:'+r1(w)+'px;'})}
function layoutBox(box){if(!box||!box.isConnected||!box.querySelector('[data-tab]'))return;var L=leaves(box);if(!L.length)L=[box];L.forEach(function(p){layoutPara(p,box)})}
var _rt=0;function relayoutAll(){var sl=slide();if(!sl||!sl.querySelector('[data-tab]'))return;$$('[data-tab]',sl).map(function(s){return editableOf(s)||s.parentNode}).filter(function(b,i,a){return b&&a.indexOf(b)===i}).forEach(layoutBox)}
function relayoutSoon(){clearTimeout(_rt);_rt=setTimeout(relayoutAll,40)}
function mkTab(){return '<span class="sf-tab" data-tab="1" data-ld="none" contenteditable="false" style="display:inline-block;width:24px;white-space:normal">\u200b</span>'}
function insertTab(){var bx=boxesNow(),box=null;var a=getSelection().anchorNode;if(a&&frame.contains(a))box=editableOf(a);if(!box)box=bx[0];if(!box){say('Tap inside a text box first');return false}
 pre();var c=offs(box);norm(box);if(c)rest(box,c);box.focus();
 if(LAST&&LAST.box===box){try{var s=getSelection();s.removeAllRanges();s.addRange(LAST.range)}catch(e){}}
 document.execCommand('insertHTML',false,mkTab());
 var s2=getSelection(),an=s2.anchorNode,spn=an&&(an.nodeType===1?an:an.parentNode);spn=spn&&spn.closest?spn.closest('[data-tab]'):null;
 if(spn){var rg2=document.createRange();rg2.setStartAfter(spn);rg2.collapse(true);s2.removeAllRanges();s2.addRange(rg2);LAST={box:box,range:rg2.cloneRange()};var lp=leafOf(spn,box);if(lp&&lp!==box)lp.setAttribute('data-s8','1');else leaves(box).forEach(function(x){x.setAttribute('data-s8','1')})}
 else leaves(box).forEach(function(x){x.setAttribute('data-s8','1')});
 relayoutAll();post();fill();return true}
frame.addEventListener('keydown',function(e){if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;var t=e.target;if(!t||!t.isContentEditable||(t.closest&&t.closest('td,th,table')))return;
 var sel=getSelection(),n=sel.anchorNode,box=editableOf(n);if(!box)return;
 var li=n&&(n.nodeType===1?n:n.parentNode);li=li&&li.closest?li.closest('li'):null;
 if(li&&box.contains(li)){var q=document.createRange();q.selectNodeContents(li);q.setEnd(sel.anchorNode,sel.anchorOffset);if(!q.toString().replace(/\u200b/g,'').length){e.preventDefault();e.stopImmediatePropagation();document.execCommand(e.shiftKey?'outdent':'indent');return}}
 e.preventDefault();e.stopImmediatePropagation();
 if(e.shiftKey){var sp=null;if(sel.isCollapsed&&n){var pv=n.nodeType===3&&sel.anchorOffset===0?n.previousSibling:n.nodeType===1?n.childNodes[sel.anchorOffset-1]:null;if(pv&&pv.nodeType===1&&pv.hasAttribute('data-tab'))sp=pv;else if(n.nodeType===3&&sel.anchorOffset===0&&n.previousSibling&&n.previousSibling.hasAttribute&&n.previousSibling.hasAttribute('data-tab'))sp=n.previousSibling}
  if(sp){pre();sp.remove();relayoutAll();post()}return}
 insertTab()},true);
frame.addEventListener('input',function(e){var t=e.target;if(t&&t.querySelector&&t.querySelector('[data-tab]'))relayoutSoon()},true);
/* keep tab widths right after any other tool changes the slide */
var _c=window.commit;if(typeof _c==='function'&&!_c.__s8){window.commit=function(){try{relayoutAll()}catch(e){}return _c.apply(this,arguments)};window.commit.__s8=1}
try{new MutationObserver(function(){relayoutSoon()}).observe(frame,{childList:true})}catch(e){}

/* ---------- columns ---------- */
function colInfo(e){try{var c=getComputedStyle(e),n=parseInt(c.columnCount);if(!(n>1)||!e.textContent.trim())return null;var g=parseFloat(c.columnGap);if(isNaN(g))g=px(c.fontSize);
 return{n:n,gap:g,l:px(c.paddingLeft)+px(c.borderLeftWidth),t:px(c.paddingTop)+px(c.borderTopWidth),r:px(c.paddingRight)+px(c.borderRightWidth),b:px(c.paddingBottom)+px(c.borderBottomWidth)}}catch(_){return null}}
function setCols(n,gap,line){var bx=boxesNow();if(!bx.length){say('Tap a text box first');return}
 pre();bx.forEach(function(b){if(n>1){b.style.columnCount=String(n);b.style.columnGap=gap+'px';b.style.columnRule=line?'1.5px solid rgba(128,128,128,.75)':'';b.style.columnFill='balance'}else{b.style.columnCount='';b.style.columnGap='';b.style.columnRule='';b.style.columnFill=''}});
 post();relayoutAll();say(n>1?(n+' columns'):'One column')}

/* ---------- PowerPoint export helpers (used by the text writer) ---------- */
function exPr(el,box){try{var forced=!!(box&&box!==el&&colInfo(box));if(!forced&&!(el.hasAttribute&&el.hasAttribute('data-s8')))return null;
 var c=getComputedStyle(el),o={};o.pl=px(c.paddingLeft);o.pr=px(c.paddingRight);o.ti=el.tagName==='LI'?0:px(c.textIndent);o.al=c.textAlign;o.li=el.tagName==='LI';
 if(forced){var a=el.parentNode;while(a&&a!==box&&a.nodeType===1){var ac=getComputedStyle(a);o.pl+=px(ac.paddingLeft)+px(ac.marginLeft);a=a.parentNode}}
 var lh=el.getAttribute('data-lh');o.lh=lh||null;
 var sb=el.getAttribute('data-sb'),sa=el.getAttribute('data-sa'),pl=el.getAttribute('data-sm')==='p';
 o.sb=sb!=null&&sb!==''?num(sb,0):(forced?px(c.marginTop):0);o.sa=sa!=null&&sa!==''?num(sa,0):(forced?px(c.marginBottom):0);
 o.ys=!forced&&pl?o.sb:0;o.ye=!forced&&pl?o.sa:0;
 o.tabs=parseTabs(el);var d=el.getAttribute('data-tabdef');o.def=d?num(d,0):(el.querySelector('[data-tab]')?48:0);
 return o}catch(_){return null}}

/* ---------- the panel ---------- */
var CSS='.sf8{width:min(520px,94vw);max-height:78vh;overflow:auto;font:13px system-ui}.sf8 h4{margin:0 0 6px;font-size:14px}.sf8 .tb{display:flex;gap:4px;margin:0 0 8px}.sf8 .tb button{flex:1}.sf8 button,.sf8 select,.sf8 input[type=number]{font:inherit;color:inherit;background:transparent;border:1px solid #8886;border-radius:7px;padding:5px 8px;min-height:32px}.sf8 button{cursor:pointer}.sf8 button:hover{background:#2a5bff22}.sf8 button.on{background:#2a5bff;color:#fff;border-color:#2a5bff}'+
'.sf8 .r{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin:6px 0}.sf8 .r .l{min-width:58px;opacity:.7;font-size:12px}.sf8 .g{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}.sf8 .g label{display:flex;flex-direction:column;gap:2px;font-size:12px;opacity:.95}.sf8 .g input,.sf8 .g select{width:100%;box-sizing:border-box}.sf8 .nfo{font-size:12px;opacity:.75;margin:6px 0}.sf8 .sec{display:none}.sf8 .sec.on{display:block}'+
'.sf8 .rl{position:relative;height:40px;margin:6px 0 4px;background:#8882;border-radius:6px;touch-action:none;cursor:crosshair;overflow:hidden;user-select:none}.sf8 .rl .t{position:absolute;bottom:0;width:1px;background:#888a}.sf8 .rl .n{position:absolute;top:2px;font-size:9px;opacity:.7;transform:translateX(2px)}.sf8 .rl .m{position:absolute;top:12px;width:18px;margin-left:-9px;height:22px;text-align:center;line-height:22px;font:700 11px system-ui;background:#2a5bff;color:#fff;border-radius:4px;cursor:ew-resize;touch-action:none}.sf8 .rl .m.on{background:#e5484d}'+
'.sf8 .chips{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}.sf8 .chip{border:1px solid #8886;border-radius:14px;padding:3px 9px;font-size:12px;cursor:pointer}.sf8 .chip.on{background:#2a5bff22;border-color:#2a5bff}';
var st=document.createElement('style');st.id='sf_s8_css';st.textContent=CSS;document.head.appendChild(st);
var PANEL=null;
function fill(){var P=PANEL;if(!P||!P.isConnected)return;var ps=allParas();var info=$('#s8_info',P);
 var n=ps.length,bx=boxesNow().length;
 if(info)info.textContent=!bx?'Tap a text box first.':(S.whole?'Whole box: ':'Selected: ')+n+' paragraph'+(n===1?'':'s')+(bx>1?' in '+bx+' boxes':'')+(S.whole?'':' (select words to choose paragraphs)');
 if(!ps.length)return;var p=ps[0],lh=getLH(p),ind=getInd(p),al=alignOf(p);
 var ls=$('#s8_ls',P),lv=$('#s8_lv',P),pres=[['1','1'],['1.15','1.15'],['1.5','1.5'],['2','2']];
 var key=lh.k==='x'?'x':(pres.filter(function(x){return Math.abs(num(x[0],0)-lh.v)<.011}).length?String(pres.filter(function(x){return Math.abs(num(x[0],0)-lh.v)<.011})[0][0]):'m');
 if(ls&&document.activeElement!==ls)ls.value=key;if(lv&&document.activeElement!==lv){lv.value=lh.v;lv.step=lh.k==='x'?'1':'0.05';lv.disabled=(key!=='m'&&key!=='x')}
 function sv(id,v){var e=$(id,P);if(e&&document.activeElement!==e)e.value=v}
 sv('#s8_sb',getSB(p));sv('#s8_sa',getSA(p));sv('#s8_il',ind.l);sv('#s8_ir',ind.r);sv('#s8_sp',ind.sp);sv('#s8_by',ind.by);
 var by=$('#s8_by',P);if(by)by.disabled=ind.sp==='n'||p.tagName==='LI';var sp=$('#s8_sp',P);if(sp)sp.disabled=p.tagName==='LI';
 $$('[data-al]',P).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-al')===al||(al==='justify'&&b.getAttribute('data-al')==='justify'))});
 S.tabsFrom=p;var t=parseTabs(p);S.tabs=t;S.W=Math.max(60,Math.floor(p.getBoundingClientRect().width/K()));S.def=num(p.getAttribute('data-tabdef'),48)||48;
 sv('#s8_df',S.def);drawTabs();
 var b0=bx?boxesNow()[0]:null,ci=b0?colInfo(b0):null;sv('#s8_cn',ci?ci.n:(b0?'1':'1'));sv('#s8_cg',ci?r1(ci.gap):28);var cl=$('#s8_cl',P);if(cl&&b0)cl.checked=!!(b0.style.columnRule&&b0.style.columnRule!=='none')}
function drawTabs(){var P=PANEL;if(!P)return;var rl=$('#s8_rl',P);if(!rl)return;var W=S.W||600,h='';
 for(var x=0;x<=W;x+=12){var big=x%72===0,mid=x%36===0;h+='<i class="t" style="left:'+(x/W*100)+'%;height:'+(big?14:mid?10:6)+'px"></i>';if(big&&x)h+='<span class="n" style="left:'+(x/W*100)+'%">'+x+'</span>'}
 (S.tabs||[]).forEach(function(t,i){h+='<b class="m'+(i===S.sel?' on':'')+'" data-i="'+i+'" style="left:clamp(9px,'+(Math.min(t.p,W)/W*100)+'%,calc(100% - 9px))">'+{l:'L',c:'C',r:'R',d:'D'}[t.a]+'</b>'});
 rl.innerHTML=h;
 var ch=$('#s8_chips',P);if(ch){ch.innerHTML=(S.tabs||[]).map(function(t,i){return'<span class="chip'+(i===S.sel?' on':'')+'" data-i="'+i+'">'+r1(t.p)+' · '+{l:'Left',c:'Centre',r:'Right',d:'Decimal'}[t.a]+(t.l!=='none'?' · '+t.l:'')+'</span>'}).join('')||'<span class="nfo">No custom stops: default stops every '+S.def+' pt.</span>'}
 var cur=(S.tabs||[])[S.sel];if(cur){var pe=$('#s8_tp',P);if(pe&&document.activeElement!==pe)pe.value=r1(cur.p);var ta=$('#s8_ta',P);if(ta)ta.value=cur.a;var tl=$('#s8_tl',P);if(tl)tl.value=cur.l}}
function writeTabs(msg){var a=(S.tabs||[]).slice().sort(function(x,y){return x.p-y.p});run(function(p){setTabs(p,a)},msg);}
function build(p,close){PANEL=p;p.classList.add('sf8');
 p.innerHTML='<h4>¶ Paragraph, tabs and columns</h4><div class="tb"><button data-t="sp">Spacing</button><button data-t="tb">Tabs</button><button data-t="co">Columns</button></div>'+
 '<div class="nfo" id="s8_info"></div>'+
 '<div class="sec" data-s="sp"><div class="r"><span class="l">Align</span><button data-al="left" title="Left">⇤</button><button data-al="center" title="Centre">↔</button><button data-al="right" title="Right">⇥</button><button data-al="justify" title="Justify">☰</button></div>'+
 '<div class="r"><span class="l">Presets</span><button data-ps="tight">Tight</button><button data-ps="normal">Normal</button><button data-ps="open">Open</button><button data-ps="double">Double</button></div>'+
 '<div class="g"><label>Line spacing<select id="s8_ls"><option value="1">Single</option><option value="1.15">1.15</option><option value="1.5">1.5</option><option value="2">Double</option><option value="m">Multiple…</option><option value="x">Exactly…</option></select></label><label>At (× or pt)<input id="s8_lv" type="number" step="0.05" min="0.1"></label>'+
 '<label>Space before (pt)<input id="s8_sb" type="number" min="0" step="1"></label><label>Space after (pt)<input id="s8_sa" type="number" min="0" step="1"></label>'+
 '<label>Indent before text (pt)<input id="s8_il" type="number" min="0" step="2"></label><label>Indent from right (pt)<input id="s8_ir" type="number" min="0" step="2"></label>'+
 '<label>Special<select id="s8_sp"><option value="n">None</option><option value="f">First line</option><option value="h">Hanging</option></select></label><label>By (pt)<input id="s8_by" type="number" min="0" step="2"></label></div>'+
 '<div class="r"><label><input type="checkbox" id="s8_wh"> Whole box (ignore the words selected)</label></div>'+
 '<div class="r"><button id="s8_split" title="Turn Shift+Enter line breaks into real paragraphs">Lines → paragraphs</button><button id="s8_reset">Reset</button></div>'+
 '<div class="nfo">1 = single spacing, as in PowerPoint. Bullets use the list indent, so Special applies to plain paragraphs.</div></div>'+
 '<div class="sec" data-s="tb"><div class="nfo">Tap the ruler to add a stop, drag to move, double-tap a stop to remove it. Tab key inserts a tab while typing.</div><div class="rl" id="s8_rl"></div><div class="chips" id="s8_chips"></div>'+
 '<div class="g"><label>Position (pt)<input id="s8_tp" type="number" min="0" step="1"></label><label>Alignment<select id="s8_ta"><option value="l">Left</option><option value="c">Centre</option><option value="r">Right</option><option value="d">Decimal</option></select></label>'+
 '<label>Leader<select id="s8_tl"><option value="none">None</option><option value="dots">Dots ......</option><option value="dash">Dashes - - -</option><option value="line">Line ______</option></select></label><label>Default spacing (pt)<input id="s8_df" type="number" min="12" step="6"></label></div>'+
 '<div class="r"><button id="s8_set">Set</button><button id="s8_clr">Clear</button><button id="s8_clrall">Clear all</button><button id="s8_ins">Insert tab</button></div>'+
 '<div class="r"><span class="l">Layouts</span><button data-tp="toc">Contents</button><button data-tp="two">Two columns</button><button data-tp="price">Price list</button></div></div>'+
 '<div class="sec" data-s="co"><div class="g"><label>Columns<select id="s8_cn"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label><label>Spacing (pt)<input id="s8_cg" type="number" min="0" step="2"></label></div>'+
 '<div class="r"><label><input type="checkbox" id="s8_cl"> Line between columns</label></div><div class="nfo">Text flows down one column, then the next, like PowerPoint. The PowerPoint file keeps the number of columns and the spacing (not the line between).</div></div>';
 function tabTo(t){S.tab=t;$$('.tb button',p).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-t')===t)});$$('.sec',p).forEach(function(s){s.classList.toggle('on',s.getAttribute('data-s')===t)});fill()}
 $$('.tb button',p).forEach(function(b){b.onclick=function(){tabTo(b.getAttribute('data-t'))}});
 /* spacing */
 $$('[data-al]',p).forEach(function(b){b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){var v=b.getAttribute('data-al');run(function(q){q.style.textAlign=v},'Aligned '+v)}});
 $$('[data-ps]',p).forEach(function(b){b.onclick=function(){var d=PRESETS[b.getAttribute('data-ps')];run(function(q){setLH(q,'m',d[0]);setSpace(q,d[1],d[2])},b.textContent+' spacing')}});
 $('#s8_ls',p).onchange=function(){var v=this.value;if(v==='m'||v==='x'){var q=allParas()[0],lh=q?getLH(q):{v:1};var lv=$('#s8_lv',p);lv.disabled=false;if(v==='x'){var fs=q?px(getComputedStyle(q).fontSize):24;lv.value=Math.round(fs*1.2);lv.step='1';run(function(z){setLH(z,'x',num(lv.value,28))})}else{lv.step='0.05';if(!(num(lv.value,0)>0))lv.value=1}}else run(function(z){setLH(z,'m',num(v,1))},'Line spacing '+v)};
 $('#s8_lv',p).onchange=function(){var k=$('#s8_ls',p).value==='x'?'x':'m',v=num(this.value,NaN);if(!(v>0))return;run(function(z){setLH(z,k,v)},'Line spacing set')};
 function sp2(){var b=num($('#s8_sb',p).value,0),a=num($('#s8_sa',p).value,0);run(function(z){setSpace(z,Math.max(0,b),Math.max(0,a))},'Spacing set')}
 $('#s8_sb',p).onchange=sp2;$('#s8_sa',p).onchange=sp2;
 function in2(){var l=Math.max(0,num($('#s8_il',p).value,0)),r=Math.max(0,num($('#s8_ir',p).value,0)),s=$('#s8_sp',p).value,by=num($('#s8_by',p).value,0);if(s!=='n'&&!(by>0)){by=s==='h'?18:24;$('#s8_by',p).value=by}run(function(z){setInd(z,l,r,s,by)},'Indent set')}
 ['#s8_il','#s8_ir','#s8_sp','#s8_by'].forEach(function(i){$(i,p).onchange=in2});
 $('#s8_wh',p).onchange=function(){S.whole=this.checked;fill()};
 $('#s8_split',p).onclick=splitLines;$('#s8_reset',p).onclick=resetParas;
 /* tabs */
 var rl=$('#s8_rl',p);
 function posAt(ev){var r=rl.getBoundingClientRect();return Math.max(0,Math.min(S.W,Math.round((ev.clientX-r.left)/r.width*S.W)))}
 rl.addEventListener('pointerdown',function(ev){var m=ev.target.closest('.m');
  if(m){var i=+m.getAttribute('data-i');S.sel=i;drawTabs();var moved=false;rl.setPointerCapture(ev.pointerId);
   var mv=function(e2){var x=posAt(e2);if(S.tabs[i]&&Math.abs(x-S.tabs[i].p)>=1){S.tabs[i].p=x;moved=true;drawTabs()}};
   var up=function(){rl.removeEventListener('pointermove',mv);rl.removeEventListener('pointerup',up);if(moved){S.tabs.sort(function(a,b){return a.p-b.p});S.sel=-1;writeTabs('Tab stop moved')}};
   rl.addEventListener('pointermove',mv);rl.addEventListener('pointerup',up);ev.preventDefault();return}
  var x=posAt(ev);S.tabs=(S.tabs||[]).filter(function(t){return Math.abs(t.p-x)>3});S.tabs.push({p:x,a:$('#s8_ta',p).value,l:$('#s8_tl',p).value});S.tabs.sort(function(a,b){return a.p-b.p});S.sel=S.tabs.map(function(t){return t.p}).indexOf(x);writeTabs('Tab stop added at '+x+' pt')});
 rl.addEventListener('dblclick',function(ev){var m=ev.target.closest('.m');if(!m)return;var i=+m.getAttribute('data-i');S.tabs.splice(i,1);S.sel=-1;writeTabs('Tab stop removed')});
 $('#s8_chips',p).onclick=function(ev){var c=ev.target.closest('.chip');if(!c)return;S.sel=+c.getAttribute('data-i');drawTabs()};
 $('#s8_set',p).onclick=function(){var x=num($('#s8_tp',p).value,NaN);if(isNaN(x)||x<0){say('Type a position in pt');return}x=Math.round(x*10)/10;S.tabs=(S.tabs||[]).filter(function(t){return Math.abs(t.p-x)>0.5});S.tabs.push({p:x,a:$('#s8_ta',p).value,l:$('#s8_tl',p).value});S.tabs.sort(function(a,b){return a.p-b.p});S.sel=S.tabs.map(function(t){return t.p}).indexOf(x);writeTabs('Tab stop set at '+x+' pt')};
 $('#s8_clr',p).onclick=function(){if(S.sel<0||!S.tabs[S.sel]){var x=num($('#s8_tp',p).value,NaN);S.tabs=(S.tabs||[]).filter(function(t){return Math.abs(t.p-x)>0.5})}else S.tabs.splice(S.sel,1);S.sel=-1;writeTabs('Tab stop cleared')};
 $('#s8_clrall',p).onclick=function(){S.tabs=[];S.sel=-1;writeTabs('All tab stops cleared')};
 $('#s8_ta',p).onchange=$('#s8_tl',p).onchange=function(){var c=(S.tabs||[])[S.sel];if(c){c.a=$('#s8_ta',p).value;c.l=$('#s8_tl',p).value;writeTabs('Tab stop changed')}};
 $('#s8_df',p).onchange=function(){var d=Math.max(12,num(this.value,48));S.def=d;run(function(z){z.setAttribute('data-tabdef',d)},'Default tab spacing '+d+' pt')};
 $('#s8_ins',p).onmousedown=function(e){e.preventDefault()};$('#s8_ins',p).onclick=function(){insertTab()&&say('Tab inserted')};
 $$('[data-tp]',p).forEach(function(b){b.onclick=function(){var W=S.W||600,pr=0;var q=allParas()[0];if(q)pr=px(getComputedStyle(q).paddingRight);var e=Math.floor(W-pr),k=b.getAttribute('data-tp');
  S.tabs=k==='toc'?[{p:e,a:'r',l:'dots'}]:k==='two'?[{p:Math.round(W/2),a:'l',l:'none'}]:[{p:Math.round(W*.7),a:'d',l:'dots'}];S.sel=0;writeTabs('Tab layout set')}});
 /* columns */
 function co(){var n=num($('#s8_cn',p).value,1),g=Math.max(0,num($('#s8_cg',p).value,28));setCols(n,g,$('#s8_cl',p).checked)}
 $('#s8_cn',p).onchange=co;$('#s8_cg',p).onchange=co;$('#s8_cl',p).onchange=co;
 tabTo(S.tab);
 var tick=setInterval(function(){if(!p.isConnected||!p.classList.contains('on')){clearInterval(tick);return}if(!p.contains(document.activeElement))fill()},700)}
var ui=sfPlan.add('sf_s8','¶ Paragraph & tabs','Paragraph spacing and indents, tab stops with leaders, and columns for the selected text',build);
window.sfS8={ui:ui,run:run,leaves:leaves,paras:allParas,setLH:setLH,setSpace:setSpace,setInd:setInd,setTabs:setTabs,parseTabs:parseTabs,layout:relayoutAll,insertTab:insertTab,splitLines:splitLines,setCols:setCols,norm:norm,state:S};
window.sfT8={pr:exPr,col:colInfo};
try{var rb=window.sfRibbon;if(rb&&rb.tabs){var T=rb.tabs;var g=(T.Home||[]).filter(function(x){return x[0]==='Paragraph'})[0];if(g&&g[1].indexOf('#sf_s8_btn')<0)g[1].push('#sf_s8_btn');else if(!g)(T.Home=T.Home||[]).push(['Paragraph',['#sf_s8_btn']]);rb.render()}}catch(e){}
try{var hp=$('#hlp');if(hp&&!hp.querySelector('[data-s8]'))hp.insertAdjacentHTML('beforeend','<table data-s8><tr><td>Paragraph, tabs and columns</td><td>Tap a text box, then Home > “¶ Paragraph &amp; tabs”. Spacing: line spacing (single, 1.15, 1.5, double, multiple, exactly), space before and after, indent before text and from the right, first-line or hanging indent, alignment, four presets, “Lines → paragraphs” and Reset. Select some words to change only those paragraphs, or tick Whole box. Tabs: a ruler for the box; tap to add a stop, drag to move, double-tap to remove. Left, centre, right and decimal stops with dot, dash or line leaders, default tab spacing, and three ready layouts (contents, two columns, price list). Press Tab while typing to insert a tab; Shift+Tab removes it. Columns: 1 to 6 columns with spacing and an optional line. The PowerPoint download keeps spacing, indents, tab stops (not the leaders) and columns. Undo reverses each change</td></tr></table>')}catch(e){}
}catch(e){try{console.error('sf s8',e)}catch(_){}}})();
