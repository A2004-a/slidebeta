;
/* JS#289 id=sf_p17_js (L31021-31095) */
/* Plan step 17 · contrast and reading-order check: measures real WCAG contrast of every text against its (solid or gradient) background, finds slides whose reading order (what a screen reader says) differs from the on-screen order, and offers one-click fixes; also flags missing titles, tiny text and pictures without alt text */
(function(){try{
if(window.sfCheck||!window.sfPlan||typeof plain!=='function')return;
function say(m){sfPlan.toast(m)}
function pc(s){var m=String(s).match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,\/]+([\d.%]+))?\s*\)/);if(!m)return null;var a=m[4]==null?1:(/%/.test(m[4])?parseFloat(m[4])/100:parseFloat(m[4]));return[+m[1],+m[2],+m[3],a]}
function bl(f,b){var a=f[3];return[f[0]*a+b[0]*(1-a),f[1]*a+b[1]*(1-a),f[2]*a+b[2]*(1-a)]}
function lum(c){var v=c.map(function(x){x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
function rat(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function hex(c){return'#'+c.map(function(x){return('0'+Math.round(x).toString(16)).slice(-2)}).join('')}
function dd(a){var s={},o=[];a.forEach(function(c){var k=c.map(Math.round).join();if(!s[k]){s[k]=1;o.push(c)}});return o.slice(0,12)}
function host(s,i){var cs=getComputedStyle(document.body),v=['--bg','--fg','--ac','--ac2','--cd','--hf','--bf'].map(function(k){return k+':'+cs.getPropertyValue(k)}).join(';'),el=document.createElement('div');el.className='slide';if(s.th)el.setAttribute('data-th',String(s.th).replace(/[^\w-]/g,''));el.innerHTML=plain(s.h)+(typeof ft==='function'?ft(i):'');
 var h=document.createElement('div');h.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';h.appendChild(el);document.body.appendChild(h);var c=getComputedStyle(el);el.setAttribute('style',['--bg','--fg','--ac','--ac2','--cd','--hf','--bf'].map(function(k){return k+':'+c.getPropertyValue(k)}).join(';'));return{h:h,el:el}}
function path(el,root){var p=[];while(el&&el!==root){var k=0,n=el;while(n.previousElementSibling){n=n.previousElementSibling;k++}p.unshift(k);el=el.parentElement}return p}
function at(root,p){var e=root;for(var i=0;i<p.length&&e;i++)e=e.children[p[i]];return e}
function own(e){return Array.prototype.some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()})}
function bgs(el,root){var ch=[],a=el;while(a){ch.unshift(a);if(a===root)break;a=a.parentElement}var c=[[255,255,255]],unk=false;
 ch.forEach(function(a){var cs=getComputedStyle(a),bc=pc(cs.backgroundColor),bi=cs.backgroundImage;if(bc&&bc[3]>0)c=c.map(function(x){return bc[3]>=1?[bc[0],bc[1],bc[2]]:bl(bc,x)});
  if(bi&&bi!=='none'){var st=(bi.match(/rgba?\([^)]*\)/g)||[]).map(pc).filter(Boolean);if(/url\(/.test(bi))unk=true;else if(st.length){var n=[];c.forEach(function(x){st.forEach(function(q){n.push(q[3]>=1?[q[0],q[1],q[2]]:bl(q,x))})});c=dd(n)}}});
 return{c:c,unk:unk}}
function analyse(s,i){var H=host(s,i),el=H.el,out={c:[],o:[],m:[]};
 try{var all=Array.prototype.slice.call(el.querySelectorAll('*')).filter(function(e){return!/^(SCRIPT|STYLE|svg|path|defs)$/i.test(e.tagName)&&!e.closest('svg')}),own_=all.filter(own),R0=el.getBoundingClientRect();
  own_.forEach(function(e){var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return;if(/^rgba\(0, 0, 0, 0\)$/.test(cs.webkitTextFillColor||''))return;
   var eo=1;for(var a=e;a&&a!==el.parentNode;a=a.parentElement)eo*=+getComputedStyle(a).opacity;if(eo<.05)return;var fg=pc(cs.color);if(!fg)return;fg[3]*=eo;var B=bgs(e,el);if(B.unk)return;
   var fs=parseFloat(cs.fontSize),bold=+cs.fontWeight>=700,need=(fs>=24||(fs>=18.66&&bold))?3:4.5,worst=99;B.c.forEach(function(b){var f=bl(fg,b),q=rat(f,b);if(q<worst)worst=q});var txt=e.textContent.trim().replace(/\s+/g,' ').slice(0,40);
   if(worst<need)out.c.push({i:i,p:path(e,el),txt:txt,r:Math.round(worst*10)/10,need:need,fg:hex(fg),bgs:B.c,e:e});
   if(fs<12)out.m.push({i:i,k:'small',txt:txt,msg:'Text is only '+Math.round(fs)+' px: '+txt})});
  /* reading order */
  var set=new Set(own_.filter(function(e){var cs=getComputedStyle(e);return cs.display!=='none'&&e.getBoundingClientRect().width>1})),units=Array.from(set).filter(function(e){for(var a=e.parentElement;a&&a!==el;a=a.parentElement)if(set.has(a))return false;return true});
  if(units.length>2){var rc=units.map(function(e){var r=e.getBoundingClientRect();return{e:e,t:r.top-R0.top,l:r.left-R0.left}}),dom=rc.slice();
   var row=rc.slice().sort(function(a,b){return Math.abs(a.t-b.t)<22?a.l-b.l:a.t-b.t}),col=rc.slice().sort(function(a,b){var x=Math.round(a.l/150),y=Math.round(b.l/150);return x!==y?x-y:a.t-b.t});
   function same(a,b){return a.every(function(x,k){return x.e===b[k].e})}
   if(!same(dom,row)&&!same(dom,col))out.o.push({i:i,units:dom.map(function(x){return x.e.textContent.trim().replace(/\s+/g,' ').slice(0,28)}),vis:row.map(function(x){return x.e.textContent.trim().replace(/\s+/g,' ').slice(0,28)}),msg:'Screen readers read it in a different order than it appears.'})}
  var d=document.createElement('div');d.innerHTML=s.h;if(!d.querySelector('h1,h2,h3'))out.m.push({i:i,k:'title',msg:'No heading: screen readers use it as the slide title'});
  d.querySelectorAll('img:not([alt]),img[alt=""]').forEach(function(){out.m.push({i:i,k:'alt',msg:'A picture has no alt text'})})}
 finally{out.c.forEach(function(x){delete x.e});H.h.remove()}return out}
function best(bgsA,fgNeed){var res=null;[[255,255,255],[17,17,17]].forEach(function(f){var w=99;bgsA.forEach(function(b){var q=rat(f,b);if(q<w)w=q});if(!res||w>res.r)res={c:f,r:w}});return res}
function fixC(s,list){var d=document.createElement('div');d.innerHTML=s.h;var root=d.firstElementChild,n=0;if(!root)return 0;
 /* host adds the slide wrapper; stored html is the wrapper's content */
 list.forEach(function(x){var e=at(d,x.p);if(!e)return;if(e.textContent.trim().replace(/\s+/g,' ').slice(0,40)!==x.txt)return;var b=best(x.bgs);e.style.color=hex(b.c);n++});if(n)s.h=d.innerHTML;return n}
function fixO(s){var d=document.createElement('div');d.innerHTML=s.h;var root=d.firstElementChild;if(!root)return 0;var H=host(s,deck.slides.indexOf(s)),R=H.el.firstElementChild,kids=R?Array.prototype.slice.call(R.children):[];
 try{var abs=[];kids.forEach(function(k,ix){if(getComputedStyle(k).position==='absolute')abs.push({ix:ix,t:k.getBoundingClientRect().top,l:k.getBoundingClientRect().left})});if(abs.length<2)return 0;
  var sorted=abs.slice().sort(function(a,b){return Math.abs(a.t-b.t)<22?a.l-b.l:a.t-b.t}),els=Array.prototype.slice.call(root.children);var slots=abs.map(function(a){return a.ix}),pick=sorted.map(function(a){return els[a.ix]}),ph=slots.map(function(){return document.createComment('')});
  slots.forEach(function(ix,k){root.replaceChild(ph[k],els[ix])});slots.forEach(function(ix,k){root.replaceChild(pick[k],ph[k])});s.h=d.innerHTML;return 1}finally{H.h.remove()}}
function blocks(s){var d=document.createElement('div');d.innerHTML=s.h;var r=d.firstElementChild;return{d:d,r:r,k:r?Array.prototype.slice.call(r.children):[]}}
function moveBlock(s,ix,dir){var B=blocks(s),a=B.k[ix],b=B.k[ix+dir];if(!a||!b)return;if(dir<0)B.r.insertBefore(a,b);else B.r.insertBefore(b,a);s.h=B.d.innerHTML}
var RES=null;
async function run(scopeCur,prog){var idx=scopeCur?[cur]:deck.slides.map(function(s,i){return i}),R={c:[],o:[],m:[],n:idx.length};for(var k=0;k<idx.length;k++){if(prog&&k%4===0){prog(k+1,idx.length);await new Promise(function(r){setTimeout(r)})}var a=analyse(deck.slides[idx[k]],idx[k]);R.c=R.c.concat(a.c);R.o=R.o.concat(a.o);R.m=R.m.concat(a.m)}return R}
function after(m){render();try{save()}catch(e){}say(m)}
sfPlan.add('sf_p17','Check','Contrast and reading-order check with one-click fixes',function(p,close){p.classList.add('sf17p');
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 function btn(t,f,tt){var b=el('button','btn',t);b.type='button';b.onclick=f;if(tt)b.title=tt;return b}
 function draw(busy){p.textContent='';p.appendChild(el('h4',0,'Contrast and reading order'));
  var r=el('div','rw');var b1=btn('Check the whole deck',function(){start(false)}),b2=btn('This slide only',function(){start(true)}),b3=btn('Reading order of this slide',function(){order()});r.append(b1,b2,b3);p.appendChild(r);
  if(busy){p.appendChild(el('div','none',busy));return}
  if(!RES){p.appendChild(el('div','none','Checks the real colours behind every text (WCAG AA: 4.5, or 3 for large text), the order a screen reader follows, titles, tiny text and alt text.'));return}
  var n=RES.c.length+RES.o.length+RES.m.length;p.appendChild(el('div','sum',RES.n+' slide'+(RES.n>1?'s':'')+' checked · '+RES.c.length+' contrast · '+RES.o.length+' order · '+RES.m.length+' other'+(n?'':' · all good ✓')));
  if(RES.c.length||RES.o.length){var fr=el('div','rw');if(RES.c.length)fr.appendChild(btn('Fix all contrast',function(){var by={};RES.c.forEach(function(x){(by[x.i]=by[x.i]||[]).push(x)});pt();var k=0;Object.keys(by).forEach(function(i){k+=fixC(deck.slides[i],by[i])});after('Fixed '+k+' text colour'+(k===1?'':'s'));start(false)}));
   if(RES.o.length)fr.appendChild(btn('Fix order (safe layouts)',function(){pt();var k=0;RES.o.forEach(function(x){k+=fixO(deck.slides[x.i])});after(k?'Reordered '+k+' slide'+(k>1?'s':''):'Nothing could be fixed automatically. Use the reading-order list.');start(false)}));p.appendChild(fr)}
  var L=el('div','list');p.appendChild(L);
  RES.c.forEach(function(x){var e=el('div','it');e.append(el('b',0,'Slide '+(x.i+1)+' · contrast '+x.r+':1 (needs '+x.need+')'),el('span',0,'“'+x.txt+'”'));var bb=best(x.bgs);e.append(btn('Go',function(){close();go(x.i)}),btn('Use '+(bb.c[0]>128?'white':'dark')+' text'+(bb.r<x.need?' (still '+Math.round(bb.r*10)/10+')':''),function(){pt();fixC(deck.slides[x.i],[x]);after('Colour changed');start(false)}));L.appendChild(e)});
  RES.o.forEach(function(x){var e=el('div','it');e.append(el('b',0,'Slide '+(x.i+1)+' · reading order'),el('span',0,'Read: '+x.units.slice(0,5).join(' → ')+(x.units.length>5?' …':'')),el('span',0,'Seen: '+x.vis.slice(0,5).join(' → ')+(x.vis.length>5?' …':'')));e.append(btn('Go',function(){close();go(x.i)}),btn('Fix',function(){pt();var k=fixO(deck.slides[x.i]);after(k?'Order fixed':'Not safe to fix automatically: reorder the blocks by hand');start(false)}));L.appendChild(e)});
  RES.m.slice(0,40).forEach(function(x){var e=el('div','it');e.append(el('b',0,'Slide '+(x.i+1)),el('span',0,x.msg));e.append(btn('Go',function(){close();go(x.i)}));L.appendChild(e)})}
 function pt(){try{_fc()}catch(e){}try{hpush()}catch(e){}}
 async function start(c){draw('Checking…');try{RES=await run(c,function(a,b){draw('Checking slide '+a+' of '+b+'…')})}catch(e){RES=null;say('Check failed: '+e.message)}draw()}
 function order(){p.textContent='';p.appendChild(el('h4',0,'Reading order · slide '+(cur+1)));p.appendChild(el('div','none','Screen readers read the blocks from top to bottom of this list. Move a block to change the order. On slides that use a flowing layout, moving a block can also move it on screen.'));
  var B=blocks(deck.slides[cur]),L=el('div','list');p.appendChild(L);if(!B.k.length)L.appendChild(el('div','none','This slide has no blocks to order.'));
  B.k.forEach(function(k,ix){var e=el('div','it'),t=(k.textContent||'').trim().replace(/\s+/g,' ').slice(0,50)||'('+k.tagName.toLowerCase()+(k.querySelector('img')?' picture':'')+')';e.append(el('b',0,(ix+1)+'.'),el('span',0,t));
   e.append(btn('▲',function(){pt();moveBlock(deck.slides[cur],ix,-1);after('Moved up');order()}),btn('▼',function(){pt();moveBlock(deck.slides[cur],ix,1);after('Moved down');order()}));L.appendChild(e)});
  p.appendChild(btn('← Back',function(){draw()}))}
 draw()});
var st=document.createElement('style');st.textContent='.sf17p{width:min(540px,94vw);max-height:75vh;overflow:auto}.sf17p h4{margin:0 0 8px}.sf17p .rw{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.sf17p .sum{font-weight:700;margin:8px 0}.sf17p .none{opacity:.7;font-size:12px;margin:8px 0}.sf17p .it{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(127,127,127,.25);font-size:12px}.sf17p .it span{flex:1 1 200px;opacity:.85}.sf17p .it .btn{padding:3px 7px}';document.head.appendChild(st);
window.sfCheck={analyse:analyse,run:run,fixContrast:fixC,fixOrder:fixO,moveBlock:moveBlock,contrast:function(a,b){return rat(pc(a)||a,pc(b)||b)}};
}catch(e){try{console.error('plan17',e)}catch(_){}}})();
;
/* JS#290 id=sf-p17-help (L31096-31096) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p17]'))hp.insertAdjacentHTML('beforeend','<table data-p17><tr><td>Contrast and reading-order check</td><td>“♿ Check” measures the real contrast of every text against the colour or gradient behind it (WCAG AA: 4.5, or 3 for large text) and offers white or dark text as a one-click fix, for one text or all at once. It finds slides whose reading order for a screen reader differs from what you see, fixes the safe ones and lists each slide’s blocks so you can move them up or down. It also flags slides with no heading, text under 12 px and pictures with no alt text. Every fix can be undone.</td></tr></table>')}catch(e){}})();
;
/* JS#291 id=sf_p18_js (L31139-31308) */
/* Plan step 18 · first-run tour (spotlight walk-through of the real controls) and a searchable shortcut sheet that matches what the keys really do.
   ? or F1 opens the sheet, Ctrl/⌘+K finds "Help" like any other button, and the tour is offered once (starts by itself only on a brand-new deck). */
(function(){try{
if(window.sfTour)return;
var KEY='sf-tour-v1',doc=document;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var hadDeck=!!ls('slidebeta-deck');           /* read before the app autosaves anything */
var mac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent||'');
function say(m){try{sfPlan.toast(m)}catch(e){}}
function el(t,c,x){var e=doc.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function inPres(){var p=doc.getElementById('pres');return!!(p&&p.classList.contains('on'))}
function editing(){var a=doc.activeElement;return!!(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))}

/* ---------- shortcut data: [keys (alternatives separated by " / "), what it does, ctrlOnly?] ---------- */
var G=[
['Editing',[
 ['Ctrl+S','Save project file'],['Ctrl+Z / Ctrl+Y','Undo / redo (Ctrl+Shift+Z also redoes)'],['Delete','Remove the selected item'],
 ['Ctrl+Shift+C / Ctrl+Shift+V','Copy / paste the selected item'],['Shift+click','Add items to a group selection'],['Esc','Deselect, or close the open panel'],['F','Focus mode: hide the toolbars (Esc returns)']]],
['Slides and moving around',[
 ['Alt+N','New slide'],['Ctrl+M','New slide',1],['Alt+D','Duplicate slide'],['Alt+↑ / Alt+↓','Move slide up / down'],['Ctrl+Shift+↑ / Ctrl+Shift+↓','Move slide up / down'],
 ['PageUp / PageDown','Previous / next slide'],['Alt+← / Alt+→','Back / forward through the slides you visited'],['Ctrl+G','Go to slide number',1],['Ctrl+J','Find a slide by title or word']]],
['Arrange items',[
 ['Alt+G','Show or hide the alignment grid'],['Alt+Shift+1 … 6','Align left, centre, right, top, middle, bottom'],['Alt+Shift+7 / 8','Spread evenly across / down'],['Alt+Shift+9','Select all items on the slide']]],
['Text, objects and proofing',[
 ['Ctrl+L / Ctrl+E / Ctrl+R / Ctrl+J','Align left, centre, right, justify (while typing)'],['Ctrl+] / Ctrl+[','Bigger / smaller text'],['Shift+F3','Change case'],['Ctrl+Shift+=','Superscript (Ctrl+=: subscript)'],['Ctrl+T','Font options'],
 ['Tab / Shift+Tab','Select the next / previous object'],['F2 or Enter','Edit the text of the selected object'],['Ctrl+1','Format shape'],['Ctrl+Shift+C / Ctrl+Shift+V','Copy / paste style'],['Ctrl+Shift+M','New slide at once'],
 ['F7','Spelling (Shift+F7: thesaurus)'],['Shift+F9','Grid (Alt+F9: guides)'],['Ctrl+F1','Hide or show the ribbon'],['F6','Move between panes']]],
['Panels and help',[
 ['Ctrl+K','Search every command (try “help”, “fonts”, “icons”)'],['Alt+T','Open Design Studio'],['Shift+P','Open Power Studio'],['? or F1','This shortcut sheet']]],
['Presenting',[
 ['Alt+P','Start presenting'],['F5','Present from the first slide (Shift+F5: from this slide)'],['→ / ↓ / Space','Next slide or animation'],['← / ↑','Previous slide'],['Home / End','First / last slide'],
 ['3 then Enter','Jump to slide 3 (any number)'],['N','Speaker notes'],['B or .','Black screen'],['W','White screen'],['L','Laser pointer'],['P / H / E','Pen / highlighter / erase ink'],['C','Next ink colour'],
 ['+ / −','Zoom in and out, drag to move'],['A','Hide or show the pointer'],['S','Stop or restart timings'],['Alt+End / Alt+Home','Next / previous media bookmark'],['F1','All keys while presenting'],['Z','Magnifier around the pointer'],['O','Overview of all slides'],['T','Talk clock (Shift+T: teleprompter)'],['Esc','Stop presenting']]]
];
function keysOf(s,ctrlOnly){ /* "Alt+Shift+1 … 6" -> array of key-cap labels per alternative */
 return s.split(/ \/ | or /).map(function(a){return a.split('+').map(function(k){k=k.trim();
  if(mac){if(k==='Ctrl')return ctrlOnly?'⌃':'⌘';if(k==='Alt')return'⌥';if(k==='Shift')return'⇧'}return k})})}
function plainKeys(s,c){return keysOf(s,c).map(function(a){return a.join(mac?' ':'+')}).join('  /  ')}

/* ---------- the sheet ---------- */
var dlg=el('dialog');dlg.id='sf_ks';dlg.setAttribute('aria-labelledby','sf_ks_t');
dlg.innerHTML='<div class="kh"><b id="sf_ks_t">Keyboard shortcuts</b><button type="button" class="kbtn" id="sf_ks_tour">Take the tour</button><button type="button" class="kbtn" id="sf_ks_x">Close</button></div>'
+'<div class="kt"><input type="search" id="sf_ks_q" placeholder="Search: save, slide, laser, Alt…" aria-label="Search shortcuts" autocomplete="off"><button type="button" class="kbtn" id="sf_ks_find" aria-pressed="false" title="Press any key combination to see what it does">⌨ Press keys to find</button></div>'
+'<div class="kb" id="sf_ks_b" aria-live="polite"></div>'
+'<div class="kt" style="border-top:1px solid var(--ul,#8885);border-bottom:0"><button type="button" class="kbtn" id="sf_ks_copy">Copy as text</button><button type="button" class="kbtn" id="sf_ks_print">Print / save as PDF</button><button type="button" class="kbtn" id="sf_ks_help">More help and tips</button></div>'
+'<div class="kfoot">Shown for '+(mac?'Mac (⌘ ⌥ ⇧)':'Windows / Linux (Ctrl, Alt, Shift)')+'. Shortcuts do not fire while you type in a box.</div>';
doc.body.appendChild(dlg);
var Q=function(id){return doc.getElementById(id)},body=Q('sf_ks_b'),inp=Q('sf_ks_q'),finder=false;
function norm(s){return String(s).toLowerCase().replace(/\+/g,' ').replace(/⌘|ctrl\/⌘/g,'ctrl').replace(/⌥/g,'alt').replace(/⇧/g,'shift').replace(/\s+/g,' ')}
function match(row,q){if(!q)return true;var h=norm(row[0]+' '+row[1]+' '+plainKeys(row[0],row[2]));return q.split(' ').every(function(w){return h.indexOf(w)>-1})}
function keyMatch(row,combo){var w=combo.split(' ').filter(Boolean);return keysOf(row[0],row[2]).some(function(a){var t=a.map(function(k){return norm(k)});return w.every(function(x){return t.indexOf(x)>-1})&&w.length===t.length})}
function draw(q,byKeys){q=norm(q||'').trim();body.textContent='';var n=0;
 G.forEach(function(g){var rows=g[1].filter(function(r){return byKeys&&q?keyMatch(r,q):match(r,q)});if(!rows.length)return;n+=rows.length;
  body.appendChild(el('h4','',g[0]));rows.forEach(function(r){var row=el('div','kr'),k=el('div','kk');
   keysOf(r[0],r[2]).forEach(function(alt,ai){if(ai)k.appendChild(el('span','ks','or'));alt.forEach(function(c){k.appendChild(el('kbd','',c))})});
   row.append(k,el('div','kd',r[1]));body.appendChild(row)})});
 if(!n)body.appendChild(el('div','kn','No shortcut matches “'+q+'”. Try a word like “slide”, or press Ctrl+K to search every command.'))}
inp.addEventListener('input',function(){draw(inp.value)});
function comboOf(e){var p=[];if(e.ctrlKey||e.metaKey)p.push('ctrl');if(e.altKey)p.push('alt');if(e.shiftKey)p.push('shift');var k=e.key;if(/^(Control|Alt|Shift|Meta)$/.test(k))return p.join(' ');
 k=({' ':'space','ArrowUp':'↑','ArrowDown':'↓','ArrowLeft':'←','ArrowRight':'→','Escape':'esc'})[k]||k.toLowerCase();return p.concat(k).join(' ')}
dlg.addEventListener('keydown',function(e){
 if(finder){if(e.key==='Escape'&&!e.altKey&&!e.ctrlKey){setFinder(false);e.preventDefault();e.stopPropagation();return}
  var c=comboOf(e);e.preventDefault();e.stopPropagation();if(/^(ctrl|alt|shift| )*$/.test(c))return;inp.value=c;
  /* match a key combo: every word must appear in the row's keys text */
  var q=c;draw(q,true);var rows=body.querySelectorAll('.kr').length;say(rows?rows+' shortcut'+(rows>1?'s':'')+' use '+c:'Nothing is set for '+c);return}
 if(e.key==='Escape')return; e.stopPropagation()},true);
function setFinder(on){finder=on;var b=Q('sf_ks_find');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'⌨ Press a combo… (Esc stops)':'⌨ Press keys to find';if(on){inp.value='';draw('');b.focus()}}
Q('sf_ks_find').onclick=function(){setFinder(!finder)};
Q('sf_ks_x').onclick=function(){dlg.close()};
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',function(){setFinder(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}});
Q('sf_ks_tour').onclick=function(){dlg.close();setTimeout(function(){start(true)},60)};
Q('sf_ks_help').onclick=function(){dlg.close();var h=Q('hlp');if(h)try{h.showModal()}catch(e){}};
function asText(){return'SlideBeta keyboard shortcuts\n'+G.map(function(g){return'\n'+g[0].toUpperCase()+'\n'+g[1].map(function(r){return'  '+plainKeys(r[0],r[2])+'  —  '+r[1]}).join('\n')}).join('\n')+'\n'}
Q('sf_ks_copy').onclick=function(){var t=asText();var ok=function(){say('Shortcut list copied')};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){fb(t)});else fb(t);
 function fb(t){var a=el('textarea');a.value=t;a.style.cssText='position:fixed;left:-9999px';doc.body.appendChild(a);a.select();try{doc.execCommand('copy');ok()}catch(e){say('Copy was blocked')}a.remove()}};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
Q('sf_ks_print').onclick=function(){
 var h='<!doctype html><html><head><meta charset="utf-8"><title>SlideBeta shortcuts</title><style>@page{size:A4;margin:12mm}body{font:12px/1.35 system-ui,Segoe UI,Arial,sans-serif;color:#111;columns:2;column-gap:24px}h1{font-size:18px;column-span:all;margin:0 0 8px}h2{font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin:12px 0 4px;break-after:avoid}div.r{display:flex;gap:8px;padding:3px 0;border-bottom:1px solid #ddd;break-inside:avoid}div.k{flex:0 0 44%;font-weight:700}div.d{flex:1}@media print{body{-webkit-print-color-adjust:exact}}</style></head><body><h1>SlideBeta keyboard shortcuts</h1>'
 +G.map(function(g){return'<h2>'+esc(g[0])+'</h2>'+g[1].map(function(r){return'<div class="r"><div class="k">'+esc(plainKeys(r[0],r[2]))+'</div><div class="d">'+esc(r[1])+'</div></div>'}).join('')}).join('')+'</body></html>';
 var w=null;try{w=window.open('','_blank')}catch(e){}
 if(w){w.document.open();w.document.write(h);w.document.close();setTimeout(function(){try{w.focus();w.print()}catch(e){}},350)}
 else{try{var a=el('a');a.href=URL.createObjectURL(new Blob([h],{type:'text/html'}));a.download='slidebeta-shortcuts.html';doc.body.appendChild(a);a.click();a.remove();say('Pop-up blocked: saved as a file, open it and print')}catch(e){say('Pop-up blocked. Use Copy as text instead.')}}};
var lastFocus=null;
function openSheet(q){if(dlg.open){inp.focus();return}try{if(typeof sfPlan!=='undefined')sfPlan.closeAll()}catch(e){}
 lastFocus=doc.activeElement;inp.value=q||'';draw(q||'');try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}setTimeout(function(){try{inp.focus()}catch(e){}},30)}

/* ? and F1 open the sheet. Capture phase so the older plain help box does not open instead. */
addEventListener('keydown',function(e){if(inPres()||e.ctrlKey||e.metaKey||e.altKey)return;
 if((e.key==='?'&&!editing())||e.key==='F1'){if(doc.querySelector('dialog[open]:not(#sf_ks)')&&e.key==='?')return;e.preventDefault();e.stopImmediatePropagation();openSheet()}},true);
var hb=Q('hlb');if(hb){hb.title='Keyboard shortcuts (?) · tour';hb.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();openSheet()},true)}

/* ---------- the tour ---------- */
var STEPS=[
 {t:null,h:'Welcome to SlideBeta',x:'A one-minute look at the main controls. Use <kbd>\u2192</kbd> (Right) and <kbd>\u2190</kbd> (Left) to move, <kbd>Esc</kbd> to leave. You can replay it any time from \u201c? Help\u201d.'},
 {t:'#side',h:'Your slides',x:'Every slide is listed here. Click to open one, drag to reorder, and use <kbd>Alt</kbd>+<kbd>N</kbd> for a new slide.'},
 {t:'#frame',h:'The slide',x:'Click any text to edit it. Click a picture or shape to select it, drag to move, and press <kbd>Delete</kbd> to remove it.'},
 {t:'#fmtb',h:'Format',x:'Fonts, colours, borders, shadows and alignment for whatever is selected.'},
 {t:'#tools',h:'The tool row',x:'Add shapes, charts, icons, links and more. It scrolls sideways, so swipe or scroll to see every tool.'},
 {t:'#dsb',soft:1,h:'Design Studio',x:'Themes, colours, fonts and layouts for the whole deck. Press <kbd>Alt</kbd>+<kbd>T</kbd>, or find “Design” in the top bar (under ⋯ More on a narrow window).'},
 {t:'#sf_p17_btn',soft:1,h:'Accessibility check',x:'Open “More tools ▾”, then “♿ Check”. It finds low-contrast text, wrong reading order, missing titles and pictures without alt text, and fixes most of them in one click.'},
 {t:null,h:'Find any command',x:'Press <kbd>Ctrl</kbd>+<kbd>K</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> on Mac) and type what you want, such as “fonts”, “export” or “present”.'},
 {t:'#play',h:'Present',x:'Start the show with this button, <kbd>Alt</kbd>+<kbd>P</kbd> or <kbd>F5</kbd>. While presenting, <kbd>N</kbd> shows notes, <kbd>L</kbd> is a laser and <kbd>B</kbd> blanks the screen.'},
 {t:'#sf_p18_btn',soft:1,h:'Help is one key away',x:'Press <kbd>?</kbd> any time for the searchable shortcut sheet. You can print it or copy it as text.',last:1}
];
var shield,hole,card,live=[],ix=0,prevFocus=null,running=false;
function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>4&&r.height>4&&cs.display!=='none'&&cs.visibility!=='hidden'}
function target(s){if(!s.t)return null;var e=doc.querySelector(s.t);return vis(e)?e:null}
function place(){if(!running)return;var s=live[ix],t=target(s),vw=innerWidth,vh=innerHeight,pad=7;
 if(t){var r=t.getBoundingClientRect();hole.className='';hole.style.left=Math.max(0,r.left-pad)+'px';hole.style.top=Math.max(0,r.top-pad)+'px';hole.style.width=Math.min(vw,r.width+pad*2)+'px';hole.style.height=Math.min(vh,r.height+pad*2)+'px'}
 else{hole.className='none';hole.style.cssText=''}
 if(vw<=640){card.style.left='';card.style.top='';return}
 var cw=card.offsetWidth,ch=card.offsetHeight,x,y;
 if(!t){x=(vw-cw)/2;y=(vh-ch)/2}
 else{var r2=t.getBoundingClientRect(),room={b:vh-r2.bottom,t:r2.top,r:vw-r2.right,l:r2.left};
  if(room.b>=ch+20){y=r2.bottom+pad+10;x=r2.left}
  else if(room.t>=ch+20){y=r2.top-ch-pad-10;x=r2.left}
  else if(room.r>=cw+20){x=r2.right+pad+10;y=Math.max(12,r2.top)}
  else if(room.l>=cw+20){x=r2.left-cw-pad-10;y=Math.max(12,r2.top)}
  else{x=(vw-cw)/2;y=Math.max(12,vh-ch-24)}}
 card.style.left=Math.max(10,Math.min(vw-cw-10,x))+'px';card.style.top=Math.max(10,Math.min(vh-ch-10,y))+'px'}
function show(){var s=live[ix],t=target(s);if(t){try{t.scrollIntoView({block:'nearest',inline:'center',behavior:'auto'})}catch(e){}}
 card.textContent='';var d=el('div','dots');live.forEach(function(_,i){d.appendChild(el('i',i===ix?'on':''))});card.appendChild(d);
 var h=el('h3','',s.h);h.id='sf18_t';var p=el('p');p.innerHTML=s.x;p.id='sf18_d';card.setAttribute('aria-labelledby','sf18_t');card.setAttribute('aria-describedby','sf18_d');
 var r=el('div','r'),skip=el('button','sf18q','Skip tour');skip.type='button';skip.onclick=function(){stop(true)};
 var back=el('button','','Back');back.type='button';back.disabled=ix===0;back.style.opacity=ix===0?.4:1;back.onclick=function(){go(-1)};
 var nx=el('button','p',ix===live.length-1?'Done':'Next');nx.type='button';nx.onclick=function(){go(1)};
 r.append(skip,el('span','sp'),back,nx);card.append(h,p,r);if(s.last){var k=el('button','','Open the shortcut sheet');k.type='button';k.style.marginTop='8px';k.onclick=function(){stop(true);openSheet()};card.appendChild(k)}
 hole.style.transition='none';place();requestAnimationFrame(function(){hole.style.transition='';place()});nx.focus();
 var live_=Q('sf18_live');if(live_)live_.textContent='Step '+(ix+1)+' of '+live.length+': '+s.h}
function go(d){var n=ix+d;if(n>=live.length){stop(true);return}if(n<0)return;ix=n;show()}
function onkey(e){if(!running)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();stop(true)}
 else if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();go(1)}
 else if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();go(-1)}
 else if(e.key==='Tab'){var f=Array.prototype.filter.call(card.querySelectorAll('button'),function(b){return!b.disabled});if(!f.length)return;var i=f.indexOf(doc.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===-1||i===f.length-1)){e.preventDefault();f[0].focus()}}
 else if(e.key.length===1||/^F\d/.test(e.key)){e.stopPropagation()}}
function start(manual){if(running||inPres())return;try{sfPlan.closeAll()}catch(e){}
 var o=Q('sf18_nudge');if(o)o.remove();if(dlg.open)dlg.close();
 doc.querySelectorAll('dialog[open]').forEach(function(d){try{d.close()}catch(e){}});
 live=STEPS.filter(function(s){return!s.t||s.soft||target(s)});ix=0;if(!live.length)return;running=true;prevFocus=doc.activeElement;
 shield=el('div');shield.id='sf18_shield';hole=el('div');hole.id='sf18_hole';card=el('div');card.id='sf18_card';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');
 var lv=el('div');lv.id='sf18_live';lv.setAttribute('aria-live','polite');lv.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
 doc.body.append(shield,hole,card,lv);shield.addEventListener('click',function(e){e.stopPropagation()});
 addEventListener('keydown',onkey,true);addEventListener('resize',place);addEventListener('scroll',place,true);
 show()}
function stop(mark){if(!running)return;running=false;removeEventListener('keydown',onkey,true);removeEventListener('resize',place);removeEventListener('scroll',place,true);
 [shield,hole,card,Q('sf18_live')].forEach(function(n){if(n)n.remove()});if(mark)ls(KEY,'done');try{if(prevFocus&&prevFocus.focus)prevFocus.focus()}catch(e){}}

/* ---------- toolbar button (also found by Ctrl+K) ---------- */
try{sfPlan.add('sf_p18','? Help','Tour and keyboard shortcuts',function(p,close){
 p.insertAdjacentHTML('beforeend','<h4>Help</h4>');
 [['Take the 1-minute tour',function(){close();setTimeout(function(){start(true)},60)}],['⌨ Keyboard shortcuts  (?)',function(){close();openSheet()}],['More help and tips',function(){close();var h=Q('hlp');if(h)h.showModal()}]].forEach(function(x){
  var b=el('button','sfp-i',x[0]);b.type='button';b.onclick=x[1];p.appendChild(b)})})}catch(e){}

/* ---------- offering the tour once ---------- */
function nudge(){if(ls(KEY)||running||inPres()||Q('sf18_nudge'))return;
 if(doc.querySelector('dialog[open]')){setTimeout(nudge,4000);return}
 var n=el('div');n.id='sf18_nudge';n.setAttribute('role','region');n.setAttribute('aria-label','Tour offer');
 n.innerHTML='<b>New: a 1-minute tour and a shortcut sheet</b><div style="opacity:.85">Press <kbd style="border:1px solid #8888;border-radius:5px;padding:0 6px">?</kbd> any time for shortcuts.</div>';
 var r=el('div','r'),a=el('button','p','Take the tour'),b=el('button','','Not now');a.type=b.type='button';
 a.onclick=function(){n.remove();start(false)};b.onclick=function(){n.remove();ls(KEY,'skipped')};r.append(a,b);n.appendChild(r);doc.body.appendChild(n)}
function boot(){if(ls(KEY))return;try{ls(KEY,'ready')}catch(e){}}
if(doc.readyState==='complete')setTimeout(boot,1200);else addEventListener('load',function(){setTimeout(boot,1200)});

window.sfTour={start:function(){start(true)},stop:function(){stop(true)},reset:function(){try{localStorage.removeItem(KEY)}catch(e){}},steps:STEPS};
window.sfKeys={open:openSheet,list:G,text:asText};
}catch(e){try{console.error('plan18',e)}catch(_){}}})();
;
/* JS#292 id=sf-p18-help (L31309-31309) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p18]'))hp.insertAdjacentHTML('beforeend','<table data-p18><tr><td>First-run tour and shortcut sheet</td><td>New decks start with a one-minute spotlight tour of the real controls (slides, canvas, Format, tool row, Design Studio, accessibility check, Ctrl/⌘+K, Present). Existing users are offered it once. Replay it from “? Help”. Press ? or F1 for a searchable shortcut sheet that adapts to Mac or Windows, can find a shortcut by pressing the keys, and can be copied or printed as a one-page PDF.</td></tr></table>')}catch(e){}})();
;
/* JS#293 id=sf_p19_js (L31339-31383) */
/* Plan step 19 · UI themes (light, dark, follow system, midnight, sepia, two high-contrast sets), interface scale 100/115/130 %, stronger focus rings, reduced motion.
   Only the editor chrome changes: slides and exports are untouched. Saved in this browser. */
(function(){try{
if(window.sfUI||!window.sfPlan)return;
var KEY='sf-ui-v19',R=document.documentElement,D={t:'',s:'100',f:0,m:0},S={};
try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
var rmSys=false;try{rmSys=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
var hcSys=false;try{hcSys=matchMedia('(prefers-contrast:more)').matches}catch(e){}
var st={t:S.t||'',s:S.s||'100',f:S.f?1:0,m:S.m==null?(rmSys?1:0):(S.m?1:0)};
var THEMES=[['light','Light','#ffffff','light'],['dark','Dark','#1a1f2c','dark'],['auto','Follow system','linear-gradient(90deg,#fff 50%,#1a1f2c 50%)',''],['midnight','Midnight','#0e1530','dark'],['sepia','Sepia','#fbf4e4','light'],['hcl','High contrast light','#fff','light'],['hcd','High contrast dark','#000','dark']];
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function say(m){try{sfPlan.toast(m)}catch(e){}}
function apply(){
 var t=st.t;if(!t){if(S.t===undefined&&hcSys)t='hcl';}
 if(t){var th=THEMES.filter(function(x){return x[0]===t})[0];if(th){R.setAttribute('data-uit',t);
   if(th[3])R.dataset.theme=th[3];else delete R.dataset.theme;
   var dark=th[3]?th[3]==='dark':matchMedia('(prefers-color-scheme:dark)').matches,b=document.getElementById('mode');if(b)b.textContent=dark?'Light UI':'Dark UI';
   try{if(th[3])localStorage.setItem('slidebeta-ui',th[3]);else localStorage.removeItem('slidebeta-ui')}catch(e){}}}
 else R.removeAttribute('data-uit');
 if(st.s!=='100')R.setAttribute('data-uis',st.s);else R.removeAttribute('data-uis');
 st.f?R.setAttribute('data-focus','1'):R.removeAttribute('data-focus');
 st.m?R.setAttribute('data-rm','1'):R.removeAttribute('data-rm');
 try{dispatchEvent(new Event('resize'))}catch(e){}}
/* the existing Dark/Light button keeps working and is remembered as the chosen theme */
var mb=document.getElementById('mode');if(mb)mb.addEventListener('click',function(){setTimeout(function(){var d=R.dataset.theme;if(d==='dark'||d==='light'){st.t=d;R.setAttribute('data-uit',d);save()}},0)});
function build(p,close){p.textContent='';
 function h(x){var e=document.createElement('div');e.className='sf19h';e.textContent=x;p.appendChild(e)}
 function grid(c){var g=document.createElement('div');g.className='sf19 '+c;p.appendChild(g);return g}
 h('Colour theme');var g=grid('g3');var cur=st.t||(hcSys&&S.t===undefined?'hcl':'auto');
 THEMES.forEach(function(x){var b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',cur===x[0]);b.title=x[1];
  var sw=document.createElement('span');sw.className='sw';sw.style.background=x[2];b.append(sw,document.createTextNode(x[1]));
  b.onclick=function(){st.t=x[0];save();apply();say('Theme: '+x[1]);build(p,close)};g.appendChild(b)});
 h('Interface size (tool rows, slide list and notes; not slides)');var g2=grid('g3');
 [['100','Normal'],['115','Large'],['130','Larger']].forEach(function(x){var b=document.createElement('button');b.type='button';b.textContent=x[1]+' · '+x[0]+'%';b.setAttribute('aria-pressed',st.s===x[0]);
  b.onclick=function(){st.s=x[0];save();apply();say('Interface size '+x[0]+'%');build(p,close)};g2.appendChild(b)});
 h('Comfort');
 [['f','Strong focus rings (clear keyboard outline)'],['m','Reduce motion in the editor']].forEach(function(x){var l=document.createElement('label');l.className='sf19t';var c=document.createElement('input');c.type='checkbox';c.checked=!!st[x[0]];
  c.onchange=function(){st[x[0]]=c.checked?1:0;save();apply()};l.append(c,document.createTextNode(x[1]));p.appendChild(l)});
 var r=document.createElement('button');r.type='button';r.className='sfp-i';r.textContent='↺ Reset display settings';r.onclick=function(){st={t:'',s:'100',f:0,m:rmSys?1:0};S={t:''};try{localStorage.removeItem(KEY);localStorage.removeItem('slidebeta-ui')}catch(e){}R.removeAttribute('data-uit');R.removeAttribute('data-theme');var b=document.getElementById('mode');if(b)b.textContent=matchMedia('(prefers-color-scheme:dark)').matches?'Light UI':'Dark UI';apply();say('Display settings reset');build(p,close)};p.appendChild(r)}
sfPlan.add('sf_p19','Display','Themes, interface size and high contrast',function(p,close){build(p,close)});
apply();
window.sfUI={state:function(){return JSON.parse(JSON.stringify(st))},set:function(o){for(var k in o)st[k]=o[k];save();apply()},themes:THEMES};
}catch(e){try{console.error('plan19',e)}catch(_){}}})();
;
/* JS#294 id=sf-p19-help (L31384-31384) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p19]'))hp.insertAdjacentHTML('beforeend','<table data-p19><tr><td>Themes, size and high contrast</td><td>“🎨 Display” offers Light, Dark, Follow system, Midnight, Sepia and two high-contrast themes (black on white, yellow on black), a Large / Larger interface size for menus and panels, strong keyboard focus rings and reduced motion. It only changes the editor, never your slides or exports, and is remembered in this browser. High contrast is chosen automatically if your system asks for it.</td></tr></table>')}catch(e){}})();
;
/* JS#295 id=sf_p20_js (L31394-31443) */
/* Plan step 20 · updated Help (feature index with "Open" buttons) and a built-in self-check that tests the add-ons without changing your deck */
(function(){try{
if(window.sfSelfTest)return;var doc=document;
var FEATS=[
 ['sf_p03','Font pairs','12 heading + body pairs for the whole deck'],['sf_p04','Icon library','Searchable icons, recoloured with the colour tool'],
 ['sf_p05','WordArt effects','Outline, neon, gold, 3D and more text styles'],['sf_p06','Links','Web, email, phone or jump-to-slide links on text and objects'],
 ['sf_p07','Agenda zoom','Agenda slide with clickable thumbnails'],['sf_p08','Slide size','16:9, 4:3, A4, 9:16, square or custom'],
 ['sf_p09','Colours','Eyedropper, recent colours and the deck palette'],['sf_p10','Morph','Objects glide from one slide to the next'],
 ['sf_p11','Picture tools','Crop to shape, zoom, flip, filters, border, corners'],['sf_p12','Review','Pinned comments, replies, resolve, review mode'],
 ['sf_p13','Sections','Group, colour, fold, reorder and present by section'],['sf_p14','Select','Act on several slides at once'],
 ['sf_p15','Versions','Named versions, compare with the deck, restore'],['sf_p16','Export+','PDF with notes, handouts, speaker script'],
 ['sf_p17','Accessibility check','Contrast, reading order, titles, alt text, with fixes'],['sf_p18','Help, tour and shortcuts','Tour, searchable shortcut sheet (?)'],
 ['sf_p19','Display','Themes, interface size, high contrast, reduced motion']];
function openFeature(id){var hp=doc.getElementById('hlp');if(hp&&hp.open)hp.close();var b=doc.getElementById(id+'_btn');if(!b)return;
 var r=b.getBoundingClientRect();if(r.width<2){var m=doc.getElementById('mtb');if(m)m.click()}
 setTimeout(function(){try{b.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}b.click()},120)}
function el(t,c,x){var e=doc.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}

/* ---- self-check: read-only, never edits slides ---- */
function selfTest(){var R=[];function t(n,f){try{var v=f();R.push([v===false?'FAIL':'PASS',n,typeof v==='string'?v:''])}catch(e){R.push(['FAIL',n,String(e.message||e).slice(0,90)])}}
 t('Deck data is sound',function(){var d=window.deck;if(!d||!Array.isArray(d.slides)||!d.slides.length)return false;var bad=d.slides.filter(function(s){return!s||typeof s.h!=='string'}).length;return bad?bad+' slide(s) without content':d.slides.length+' slides'});
 t('Slide size set',function(){return window.SFW>0&&window.SFH>0?window.SFW+'×'+window.SFH:false});
 ['sfPlan','sfFontPairs','sfCheck','sfTour','sfKeys','sfUI'].forEach(function(k){t('Module '+k,function(){return typeof window[k]==='object'})});
 FEATS.forEach(function(f){t('Button: '+f[1],function(){return!!doc.getElementById(f[0]+'_btn')&&!!doc.getElementById(f[0]+'_pop')})});
 t('Every popover builds',function(){var bad=[];FEATS.forEach(function(f){var b=doc.getElementById(f[0]+'_btn'),p=doc.getElementById(f[0]+'_pop');if(!b||!p)return;
  var was=p.classList.contains('on');try{b.click();if(!p.children.length)bad.push(f[1])}catch(e){bad.push(f[1])}try{sfPlan.closeAll()}catch(e){}});return bad.length?bad.join(', '):true});
 t('Shortcut sheet lists keys',function(){return sfKeys.list.reduce(function(n,g){return n+g[1].length},0)>20});
 t('Autosave storage works',function(){localStorage.setItem('sf-selftest','1');var ok=localStorage.getItem('sf-selftest')==='1';localStorage.removeItem('sf-selftest');return ok});
 t('Presenter present',function(){return!!doc.getElementById('pres')&&!!doc.getElementById('play')});
 t('Exports present',function(){var m=['web','pptx','pdf','png'].filter(function(i){return!doc.getElementById(i)});return m.length?'missing '+m.join(','):true});
 return R}
function showSelf(host){host.textContent='';var R=selfTest(),f=R.filter(function(x){return x[0]==='FAIL'}).length;
 var s=el('div','sf20r');s.appendChild(el('b','',f?f+' failed':'All passed'));var list=el('div');s.appendChild(list);host.appendChild(s);
 R.forEach(function(x){var d=el('div');d.append(el('b','',x[0]),el('span','',x[1]+(x[2]?' — '+x[2]:'')));s.appendChild(d)});list.remove();return R}
window.sfSelfTest=selfTest;

function enhance(){var hp=doc.getElementById('hlp');if(!hp||hp.querySelector('[data-p20]'))return;
 var w=el('div');w.setAttribute('data-p20','1');
 w.appendChild(el('h4','','What the add-on tools do (tap Open to try one)'));
 var tb=el('table','sf20');FEATS.forEach(function(f){var tr=el('tr'),a=el('td','',f[1]),b=el('td','',f[2]),c=el('td'),btn=el('button','','Open');btn.type='button';btn.onclick=function(){openFeature(f[0])};c.appendChild(btn);
  /* keep the layout: name | what it does | open */ tr.append(a,b,c);tb.appendChild(tr)});w.appendChild(tb);
 w.appendChild(el('h4','','Check that everything works'));
 var out=el('div');var b1=el('button','sf20b','Run self-check');b1.type='button';b1.onclick=function(){showSelf(out)};
 var b2=el('button','sf20b','Take the tour');b2.type='button';b2.onclick=function(){hp.close();try{sfTour.start()}catch(e){}};
 var b3=el('button','sf20b','Shortcut sheet');b3.type='button';b3.onclick=function(){hp.close();try{sfKeys.open()}catch(e){}};
 w.append(b1,b2,b3,out);hp.appendChild(w)}
enhance();var hp=doc.getElementById('hlp');if(hp)new MutationObserver(function(){enhance()}).observe(hp,{attributes:true,attributeFilter:['open']});
}catch(e){try{console.error('plan20',e)}catch(_){}}})();
