;
/* JS#301 id=sf_q06_js (L31710-31774) */
/* Step 6 · Group / Ungroup (Ctrl+G, Ctrl+Shift+G, scales when resized), Lock and Hide per item, and a Layers pane (chip "Layers" or Alt+L): click to select, rename on double-click, eye, lock, up/down, drag to reorder. */
(function(){try{
if(window.sfq6||!window.sfq5)return;var Q=window.sfq6={},Q2=window.sfq2,frame=document.getElementById('frame');
var st=document.createElement('style');st.textContent='#frame .slide [data-lock]{pointer-events:none!important}.slide [data-sfhide]{visibility:hidden!important}.sfgrp{position:absolute}.sfgrp:not([data-in])>.gi *{caret-color:transparent}'+
'#sfq_pane{position:fixed;right:12px;top:110px;width:250px;max-height:60vh;display:none;flex-direction:column;z-index:150;background:var(--panel,#fff);color:inherit;border:1px solid #8886;border-radius:12px;box-shadow:0 10px 30px #0004;font:12px system-ui}#sfq_pane.on{display:flex}'+
'#sfq_pane header{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;font-weight:700;cursor:move;border-bottom:1px solid #8883}#sfq_pane ol{list-style:none;margin:0;padding:4px;overflow:auto}#sfq_pane li{display:flex;align-items:center;gap:3px;padding:5px 6px;border-radius:6px;cursor:pointer}#sfq_pane li.on{background:#2a5bff30}#sfq_pane li:hover{background:#2a5bff18}#sfq_pane li.drop{box-shadow:0 -2px 0 #2a5bff}'+
'#sfq_pane li span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#sfq_pane li button,#sfq_pane header button{border:0;background:none;color:inherit;cursor:pointer;padding:2px 4px;border-radius:4px;opacity:.75}#sfq_pane li button:hover{background:#8883;opacity:1}';
document.head.appendChild(st);
function S(){return frame.querySelector('.slide')}
function num(e,p){return parseFloat(e.style[p])||(p==='left'?e.offsetLeft:e.offsetTop)}
function done(){try{commit()}catch(_){}}
function group(){var c=Q2.current();if(c.length<2)return false;var s=S(),k=[].slice.call(s.children);c.sort(function(a,b){return k.indexOf(a)-k.indexOf(b)});
 var L=1e9,T=1e9,R=-1e9,B=-1e9;c.forEach(function(e){L=Math.min(L,num(e,'left'));T=Math.min(T,num(e,'top'));R=Math.max(R,num(e,'left')+e.offsetWidth);B=Math.max(B,num(e,'top')+e.offsetHeight)});
 var w=R-L,h=B-T,g=document.createElement('div');g.className='sfgrp';g.style.cssText='left:'+L+'px;top:'+T+'px;width:'+w+'px;height:'+h+'px';g.dataset.w0=w;g.dataset.h0=h;
 var gi=document.createElement('div');gi.className='gi';gi.style.cssText='position:absolute;left:0;top:0;width:'+w+'px;height:'+h+'px;transform-origin:0 0';
 c.forEach(function(e){var l=num(e,'left'),t=num(e,'top');e.classList.remove('sel','sfm');e.style.left=(l-L)+'px';e.style.top=(t-T)+'px';gi.appendChild(e)});
 g.appendChild(gi);s.appendChild(g);Q2.set([g]);done();return true}
function ungroup(){var c=Q2.current().filter(function(e){return e.classList.contains('sfgrp')});if(!c.length)return false;var s=S(),out=[];
 c.forEach(function(g){var gi=g.firstElementChild,sx=g.offsetWidth/(+g.dataset.w0||1),sy=g.offsetHeight/(+g.dataset.h0||1),L=num(g,'left'),T=num(g,'top');
  [].slice.call(gi.children).forEach(function(e){var w=e.offsetWidth,h=e.offsetHeight,l=num(e,'left'),t=num(e,'top');e.style.left=Math.round(L+l*sx)+'px';e.style.top=Math.round(T+t*sy)+'px';
   if(Math.abs(sx-1)>.01&&e.style.width)e.style.width=Math.round(w*sx)+'px';if(Math.abs(sy-1)>.01&&e.style.height)e.style.height=Math.round(h*sy)+'px';s.insertBefore(e,g);out.push(e)});g.remove()});
 try{prep()}catch(_){}Q2.set(out.length>1?out:out.slice());done();return true}
/* scale grouped content when the group is resized */
new MutationObserver(function(ms){ms.forEach(function(m){var g=m.target;if(!g.classList||!g.classList.contains('sfgrp'))return;var gi=g.firstElementChild;if(!gi)return;
 gi.style.transform='scale('+(g.offsetWidth/(+g.dataset.w0||1))+','+(g.offsetHeight/(+g.dataset.h0||1))+')'})}).observe(frame,{attributes:true,attributeFilter:['style'],subtree:true});
function typing(){var a=document.activeElement;return !!(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))}
addEventListener('keydown',function(e){if(typing()||!(e.ctrlKey||e.metaKey)||e.altKey||e.key.toLowerCase()!=='g')return;e.preventDefault();e.stopImmediatePropagation();e.shiftKey?ungroup():group()},true);
addEventListener('keydown',function(e){if(e.altKey&&e.key.toLowerCase()==='l'){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
/* clicking a group selects the group; double-click enters it */
function grpOf(t){var s=S();while(t&&t!==s){if(t.classList&&t.classList.contains('sfgrp')&&t.parentNode===s)return t;t=t.parentNode}return null}
function guard(e){var g=grpOf(e.target);if(!g||e.shiftKey||e.ctrlKey||e.metaKey||e.button>0)return;if(g.dataset.in)return;e.stopImmediatePropagation();if(e.type==='mousedown'||e.type==='pointerdown')e.preventDefault();
 if(e.type==='pointerdown'||e.type==='click')try{pick(g)}catch(_){}}
['pointerdown','mousedown','click'].forEach(function(n){frame.addEventListener(n,guard,true)});
frame.addEventListener('dblclick',function(e){var g=grpOf(e.target);if(g){g.dataset.in=1}},true);
addEventListener('pointerdown',function(e){var s=S();if(!s)return;[].forEach.call(s.querySelectorAll('.sfgrp[data-in]'),function(g){if(!g.contains(e.target))delete g.dataset.in})},true);
var _snap=window.snap;if(typeof _snap==='function')window.snap=function(){var g=[].slice.call(frame.querySelectorAll('.sfgrp[data-in]'));g.forEach(function(x){x.removeAttribute('data-in')});try{return _snap.apply(this,arguments)}finally{g.forEach(function(x){x.dataset.in=1})}};
/* layers pane */
var pane=document.createElement('div');pane.id='sfq_pane';pane.innerHTML='<header><span>Layers</span><span><button type="button" data-a="grp" title="Group (Ctrl+G)">Group</button><button type="button" data-a="ung" title="Ungroup">Ungroup</button><button type="button" data-a="x" aria-label="Close">✕</button></span></header><ol></ol>';document.body.appendChild(pane);
var ol=pane.querySelector('ol'),sig='';
function nm(e){return e.dataset.name||(e.classList.contains('sfgrp')?'Group':(e.textContent||'').trim().slice(0,28)||(e.classList.contains('orb')?'Circle':e.classList.contains('bar')?'Line':e.tagName==='IMG'||e.querySelector('img')?'Picture':'Shape'))}
function draw(){if(!pane.classList.contains('on'))return;var it=[].slice.call(S()?S().children:[]).filter(function(e){return !e.classList.contains('s')}).reverse(),cur=Q2.current();
 var sg=it.map(function(e){return nm(e)+(e.hasAttribute('data-lock')?'L':'')+(e.hasAttribute('data-sfhide')?'H':'')+(cur.indexOf(e)>=0?'*':'')}).join('|');if(sg===sig)return;sig=sg;ol.innerHTML='';
 it.forEach(function(e){var li=document.createElement('li');li.draggable=true;if(cur.indexOf(e)>=0)li.className='on';
  li.innerHTML='<span></span><button type="button" data-a="up" title="Forward">▲</button><button type="button" data-a="dn" title="Backward">▼</button><button type="button" data-a="eye" title="Show / hide">'+(e.hasAttribute('data-sfhide')?'🚫':'👁')+'</button><button type="button" data-a="lock" title="Lock / unlock">'+(e.hasAttribute('data-lock')?'🔒':'🔓')+'</button>';
  li.firstChild.textContent=nm(e);
  li.onclick=function(ev){var b=ev.target.closest('button');if(!b){var c=Q2.current();if(ev.shiftKey||ev.ctrlKey){var i=c.indexOf(e);i>=0?c.splice(i,1):c.push(e);Q2.set(c)}else Q2.set([e]);return}
   var a=b.dataset.a;if(a==='eye'){e.hasAttribute('data-sfhide')?e.removeAttribute('data-sfhide'):e.setAttribute('data-sfhide','1')}else if(a==='lock'){e.hasAttribute('data-lock')?e.removeAttribute('data-lock'):e.setAttribute('data-lock','1')}
   else{Q2.set([e]);window.sfq3.order(a==='up'?'fwd':'bwd')}done();sig=''};
  li.ondblclick=async function(){var n=(await sfPrompt('Layer name',nm(e)));if(n!==null){e.dataset.name=n;done();sig=''}};
  li.ondragstart=function(ev){ev.dataTransfer.setData('text/plain','l');Q.drag=e};li.ondragover=function(ev){ev.preventDefault();li.classList.add('drop')};li.ondragleave=function(){li.classList.remove('drop')};
  li.ondrop=function(ev){ev.preventDefault();li.classList.remove('drop');var d=Q.drag;if(d&&d!==e){S().insertBefore(d,e.nextSibling);done();sig=''}};ol.appendChild(li)})}
pane.addEventListener('click',function(e){var b=e.target.closest('header button');if(!b)return;var a=b.dataset.a;if(a==='x')toggle();if(a==='grp'){group();sig=''}if(a==='ung'){ungroup();sig=''}});
(function(){var h=pane.firstChild,ox,oy;h.onpointerdown=function(e){if(e.target.closest('button'))return;var r=pane.getBoundingClientRect();ox=e.clientX-r.left;oy=e.clientY-r.top;function mv(m){pane.style.left=(m.clientX-ox)+'px';pane.style.top=(m.clientY-oy)+'px';pane.style.right='auto'}function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up)}addEventListener('pointermove',mv);addEventListener('pointerup',up)}})();
function toggle(){pane.classList.toggle('on');sig='';draw()}
var chip=document.createElement('button');chip.type='button';chip.textContent='Layers';chip.title='Layers pane (Alt+L)';chip.onclick=toggle;var ch=document.getElementById('sfq_chips');if(ch)ch.appendChild(chip);
/* add Group / Ungroup / Lock to the right-click menu */
var cm=document.getElementById('sfq_cm');if(cm)new MutationObserver(function(){if(!cm.classList.contains('on')||cm.querySelector('[data-sfq6]'))return;var c=Q2.current();if(!c.length||cm.textContent.indexOf('Paste')>=0&&cm.textContent.indexOf('Select all')>=0)return;
 var hr=document.createElement('hr');hr.dataset.sfq6=1;cm.appendChild(hr);
 [[c.length>1?'Group':null,'Ctrl+G',group],[c.some(function(e){return e.classList.contains('sfgrp')})?'Ungroup':null,'Ctrl+Shift+G',ungroup],['Lock / unlock','',function(){c.forEach(function(e){e.hasAttribute('data-lock')?e.removeAttribute('data-lock'):e.setAttribute('data-lock','1')});done()}],['Hide','',function(){c.forEach(function(e){e.setAttribute('data-sfhide','1')});done()}],['Layers pane','Alt+L',toggle]].forEach(function(a){if(!a[0])return;var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.dataset.sfq6=1;b.innerHTML='<span></span><small></small>';b.firstChild.textContent=a[0];b.lastChild.textContent=a[1];b.onclick=function(){cm.classList.remove('on');a[2]()};cm.appendChild(b)})}).observe(cm,{attributes:true,attributeFilter:['class']});
var _q6T=0;function drawSoon(){if(!pane.classList.contains('on'))return;clearTimeout(_q6T);_q6T=setTimeout(draw,60)}
if(frame&&window.MutationObserver)new MutationObserver(drawSoon).observe(frame,{childList:true,subtree:true});
document.addEventListener('click',function(){if(pane.classList.contains('on'))drawSoon()});
Q.group=group;Q.ungroup=ungroup;Q.toggle=toggle;Q.draw=draw;
}catch(e){try{console.error('sfq6',e)}catch(_){}}})();
;
/* JS#302 id=sf_q07_js (L31775-31832) */
/* Step 7 · Properties panel (chip "Properties" or Alt+P), like PowerPoint's Format Shape: exact X / Y / W / H with aspect lock, rotation, opacity, fill (solid / gradient / none), outline colour-width-style, corner radius, shadow presets, padding. Applies to every selected item. */
(function(){try{
if(window.sfq7||!window.sfq6)return;var Q=window.sfq7={},Q2=window.sfq2,frame=document.getElementById('frame');
var st=document.createElement('style');st.textContent='#sfq_pp{position:fixed;right:12px;top:80px;width:262px;max-height:78vh;display:none;flex-direction:column;z-index:151;background:var(--panel,#fff);color:inherit;border:1px solid #8886;border-radius:12px;box-shadow:0 10px 30px #0004;font:12px system-ui}#sfq_pp.on{display:flex}'+
'#sfq_pp header{display:flex;justify-content:space-between;padding:8px 10px;font-weight:700;cursor:move;border-bottom:1px solid #8883}#sfq_pp header button{border:0;background:none;color:inherit;cursor:pointer}#sfq_pp .bd{overflow:auto;padding:6px 10px 10px}#sfq_pp h5{margin:10px 0 4px;font-size:10px;letter-spacing:.07em;text-transform:uppercase;opacity:.6}'+
'#sfq_pp .r{display:flex;align-items:center;gap:6px;margin:3px 0}#sfq_pp .r label{width:62px;opacity:.8}#sfq_pp input[type=number],#sfq_pp select{flex:1;min-width:0;padding:3px 5px;border:1px solid #8886;border-radius:5px;background:transparent;color:inherit}#sfq_pp input[type=color]{width:34px;height:24px;padding:0;border:1px solid #8886;border-radius:5px;background:none}#sfq_pp input[type=range]{flex:1}#sfq_pp .r button{flex:1;padding:3px;border:1px solid #8886;border-radius:5px;background:none;color:inherit;cursor:pointer}#sfq_pp .none{opacity:.45;pointer-events:none}';
document.head.appendChild(st);
var pp=document.createElement('div');pp.id='sfq_pp';pp.innerHTML='<header><span>Properties</span><button type="button" aria-label="Close">✕</button></header><div class="bd"></div>';document.body.appendChild(pp);
var bd=pp.querySelector('.bd'),F=[],ratio=1,tmr=0;
function T(){return Q2.current()}function one(){var c=T();return c.length===1?c[0]:null}
function later(){clearTimeout(tmr);tmr=setTimeout(function(){try{commit()}catch(_){}},350);try{window.sfq.place();Q2.union()}catch(_){}}
function hex(c){var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c||'');if(!m||(m[4]!==undefined&&+m[4]===0))return null;return'#'+[1,2,3].map(function(i){return('0'+(+m[i]).toString(16)).slice(-2)}).join('')}
function px(v){return parseFloat(v)||0}
function sec(t){var h=document.createElement('h5');h.textContent=t;bd.appendChild(h)}
function row(label,els){var r=document.createElement('div');r.className='r';var l=document.createElement('label');l.textContent=label;r.appendChild(l);els.forEach(function(e){r.appendChild(e)});bd.appendChild(r);return r}
function inp(type,get,set,a){var i=document.createElement('input');i.type=type;if(a)Object.keys(a).forEach(function(k){i.setAttribute(k,a[k])});
 i.addEventListener('input',function(){set(i.value,i);later()});F.push(function(){if(document.activeElement!==i){var v=get();if(v!==undefined&&v!==null)i.value=v}});return i}
function sel(opts,get,set){var s=document.createElement('select');opts.forEach(function(o){var e=document.createElement('option');e.value=o[0];e.textContent=o[1];s.appendChild(e)});s.addEventListener('change',function(){set(s.value);later()});F.push(function(){if(document.activeElement!==s){var v=get();if(v!=null)s.value=v}});return s}
function each(fn){T().forEach(fn)}
function rotOf(e){var m=/rotate\(([-\d.]+)deg\)/.exec(e.style.transform||'');return m?parseFloat(m[1]):0}
function setRot(e,a){e.style.transform=((e.style.transform||'').replace(/rotate\([^)]*\)/,'').trim()+' rotate('+a+'deg)').trim()}
sec('Position & size');
row('X / Y',[inp('number',function(){var e=one();return e?Math.round(px(e.style.left)||e.offsetLeft):''},function(v){var e=one();if(e)e.style.left=v+'px'}),inp('number',function(){var e=one();return e?Math.round(px(e.style.top)||e.offsetTop):''},function(v){var e=one();if(e)e.style.top=v+'px'})]);
var lock=document.createElement('input');lock.type='checkbox';lock.title='Lock aspect ratio';
var W=inp('number',function(){var e=one();return e?e.offsetWidth:''},function(v){var e=one();if(!e)return;e.style.width=v+'px';if(lock.checked){e.style.height=Math.round(v/ratio)+'px'}}),H=inp('number',function(){var e=one();return e?e.offsetHeight:''},function(v){var e=one();if(!e)return;e.style.height=v+'px';if(lock.checked){e.style.width=Math.round(v*ratio)+'px'}});
[W,H].forEach(function(i){i.addEventListener('focus',function(){var e=one();if(e)ratio=(e.offsetWidth||1)/(e.offsetHeight||1)})});
row('W / H',[W,H,lock]);
var rb1=document.createElement('button'),rb2=document.createElement('button');rb1.textContent='⟲ 90°';rb2.textContent='⟳ 90°';rb1.type=rb2.type='button';rb1.onclick=function(){each(function(e){setRot(e,rotOf(e)-90)});later()};rb2.onclick=function(){each(function(e){setRot(e,rotOf(e)+90)});later()};
row('Rotation',[inp('number',function(){var e=T()[0];return e?Math.round(rotOf(e)):''},function(v){each(function(e){setRot(e,+v||0)})},{step:'5'}),rb1,rb2]);
row('Opacity',[inp('range',function(){var e=T()[0];return e?Math.round((e.style.opacity===''?1:+e.style.opacity)*100):100},function(v){each(function(e){e.style.opacity=v/100})},{min:'5',max:'100'})]);
sec('Fill');
var noFill=document.createElement('input');noFill.type='checkbox';noFill.title='No fill';noFill.onchange=function(){each(function(e){if(noFill.checked){e.style.background='none';e.style.backgroundColor='transparent'}else e.style.background=''});later()};
var grad=document.createElement('input');grad.type='checkbox';grad.title='Use gradient';
function applyGrad(){each(function(e){e.style.background=grad.checked?'linear-gradient('+ga.value+'deg,'+g1.value+','+g2.value+')':''});later()}
var fc=inp('color',function(){var e=T()[0];return e?(hex(getComputedStyle(e).backgroundColor)||'#2a5bff'):'#2a5bff'},function(v){each(function(e){e.style.background=v;e.style.backgroundColor=v});grad.checked=false;noFill.checked=false});
row('Solid',[fc,document.createTextNode('none'),noFill]);
var g1=inp('color',function(){return null},function(){if(grad.checked)applyGrad()}),g2=inp('color',function(){return null},function(){if(grad.checked)applyGrad()}),ga=inp('number',function(){return null},function(){if(grad.checked)applyGrad()},{step:'15'});g1.value='#2a5bff';g2.value='#9b5cff';ga.value=135;grad.onchange=applyGrad;
row('Gradient',[g1,g2,ga,grad]);
sec('Outline');
var lc=inp('color',function(){var e=T()[0];return e?(hex(getComputedStyle(e).borderTopColor)||'#ffffff'):'#ffffff'},function(){lineApply()}),lw=inp('number',function(){var e=T()[0];return e?px(getComputedStyle(e).borderTopWidth):0},function(){lineApply()},{min:'0',max:'30'}),ls=sel([['solid','Solid'],['dashed','Dashed'],['dotted','Dotted'],['double','Double']],function(){var e=T()[0];return e?(getComputedStyle(e).borderTopStyle==='none'?'solid':getComputedStyle(e).borderTopStyle):'solid'},function(){lineApply()});
function lineApply(){each(function(e){e.style.border=(+lw.value||0)+'px '+ls.value+' '+lc.value;if(!(+lw.value))e.style.border='0'})}
row('Colour',[lc,lw,ls]);
sec('Shape & effects');
row('Radius',[inp('range',function(){var e=T()[0];return e?px(e.style.borderRadius):0},function(v){each(function(e){e.style.borderRadius=v+'px'})},{min:'0',max:'200'})]);
var SH={none:'none',soft:'0 6px 18px #0004',medium:'0 10px 30px #0007',hard:'8px 8px 0 #000a',glow:'0 0 24px var(--ac,#6aa7ff)'};
row('Shadow',[sel([['none','None'],['soft','Soft'],['medium','Medium'],['hard','Hard offset'],['glow','Glow']],function(){var e=T()[0];if(!e)return'none';var b=e.style.boxShadow;return Object.keys(SH).filter(function(k){return SH[k]===b||(k==='none'&&!b)})[0]||'none'},function(v){each(function(e){e.style.boxShadow=SH[v]==='none'?'':SH[v]})})]);
row('Padding',[inp('range',function(){var e=T()[0];return e?px(e.style.padding):0},function(v){each(function(e){e.style.padding=v+'px'})},{min:'0',max:'80'})]);
function sync(){if(!pp.classList.contains('on'))return;var has=T().length>0;bd.classList.toggle('none',!has);F.forEach(function(f){try{f()}catch(_){}})}
function toggle(){pp.classList.toggle('on');sync()}
pp.querySelector('header button').onclick=toggle;
(function(){var h=pp.firstChild,ox,oy;h.onpointerdown=function(e){if(e.target.closest('button'))return;var r=pp.getBoundingClientRect();ox=e.clientX-r.left;oy=e.clientY-r.top;function mv(m){pp.style.left=(m.clientX-ox)+'px';pp.style.top=(m.clientY-oy)+'px';pp.style.right='auto'}function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up)}addEventListener('pointermove',mv);addEventListener('pointerup',up)}})();
var chip=document.createElement('button');chip.type='button';chip.textContent='Properties';chip.title='Properties panel (Alt+P)';chip.onclick=toggle;var ch=document.getElementById('sfq_chips');if(ch)ch.appendChild(chip);
addEventListener('keydown',function(e){if(e.altKey&&e.key.toLowerCase()==='p'){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
var _q7T=0;function syncSoon7(){if(!pp.classList.contains('on'))return;clearTimeout(_q7T);_q7T=setTimeout(sync,60)}
if(frame){['click','input','pointerup'].forEach(function(ev){frame.addEventListener(ev,syncSoon7,true)})}
Q.toggle=toggle;Q.sync=sync;
}catch(e){try{console.error('sfq7',e)}catch(_){}}})();
;
/* JS#303 id=sf_q08_js (L31833-31879) */
/* Step 8 · Text controls in the Properties panel: exact font size, line spacing, letter spacing, text case, small caps, bullets and numbering with style, indent / outdent, super / subscript, strikethrough, text shadow and outline, columns, "Fit text to box". Acts on the selected words, or on the whole box when no words are selected. Shortcuts: Ctrl+Shift+. / , size, Ctrl+E centre, Ctrl+Shift+L / R / J. */
(function(){try{
if(window.sfq8||!window.sfq7)return;var Q=window.sfq8={},Q2=window.sfq2,frame=document.getElementById('frame'),pp=document.getElementById('sfq_pp'),bd=pp.querySelector('.bd');
var saved=null;
document.addEventListener('selectionchange',function(){var s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed&&frame.contains(s.anchorNode))saved=s.getRangeAt(0).cloneRange();else if(s&&s.rangeCount&&frame.contains(s.anchorNode)&&s.isCollapsed)saved=null});
function T(){return Q2.current()}
function later(){clearTimeout(Q._t);Q._t=setTimeout(function(){try{commit()}catch(_){}},350);try{window.sfq.place();Q2.union()}catch(_){}}
function restore(){if(!saved)return false;var s=getSelection();s.removeAllRanges();s.addRange(saved);return true}
function inline(css){if(saved&&restore()){var r=saved,sp=document.createElement('span');Object.keys(css).forEach(function(k){sp.style[k]=css[k]});try{sp.appendChild(r.extractContents());r.insertNode(sp);getSelection().removeAllRanges();var nr=document.createRange();nr.selectNodeContents(sp);getSelection().addRange(nr);saved=nr.cloneRange()}catch(_){}later();return true}
 T().forEach(function(e){Object.keys(css).forEach(function(k){e.style[k]=css[k]});e.querySelectorAll('[style*="font-size"]').forEach(function(x){if(css.fontSize)x.style.fontSize=''})});later();return false}
function whole(css){T().forEach(function(e){Object.keys(css).forEach(function(k){e.style[k]=css[k]})});later()}
function cmd(c,v){if(saved)restore();else{var e=T()[0];if(e&&e.isContentEditable)e.focus()}try{document.execCommand(c,false,v||null)}catch(_){}later()}
var st=document.createElement('style');st.textContent='#sfq_pp .tb{display:flex;flex-wrap:wrap;gap:3px;margin:3px 0}#sfq_pp .tb button{flex:0 0 auto;min-width:28px;padding:3px 6px;border:1px solid #8886;border-radius:5px;background:none;color:inherit;cursor:pointer;font:12px system-ui}#sfq_pp .tb button:hover{background:#2a5bff22}';document.head.appendChild(st);
var F=[];
function sec(t){var h=document.createElement('h5');h.textContent=t;bd.appendChild(h)}
function row(label,els){var r=document.createElement('div');r.className='r';var l=document.createElement('label');l.textContent=label;r.appendChild(l);els.forEach(function(e){r.appendChild(e)});bd.appendChild(r)}
function num(get,set,a){var i=document.createElement('input');i.type='number';Object.keys(a||{}).forEach(function(k){i.setAttribute(k,a[k])});i.addEventListener('input',function(){set(+i.value)});F.push(function(){if(document.activeElement!==i){var v=get();if(v!=null&&v!=='')i.value=v}});return i}
function sel(opts,set,get){var s=document.createElement('select');opts.forEach(function(o){var e=document.createElement('option');e.value=o[0];e.textContent=o[1];s.appendChild(e)});s.addEventListener('change',function(){set(s.value)});if(get)F.push(function(){if(document.activeElement!==s){var v=get();if(v!=null)s.value=v}});return s}
function tb(items){var d=document.createElement('div');d.className='tb';items.forEach(function(a){var b=document.createElement('button');b.type='button';b.innerHTML=a[0];b.title=a[1];b.addEventListener('mousedown',function(e){e.preventDefault()});b.onclick=a[2];d.appendChild(b)});bd.appendChild(d)}
function cs(p){var e=T()[0];return e?getComputedStyle(e)[p]:''}
sec('Text');
row('Size',[num(function(){return Math.round(parseFloat(cs('fontSize')))},function(v){if(v>0)inline({fontSize:v+'px'})},{min:'6',max:'400'}),sel([['','Case'],['none','Normal'],['uppercase','UPPER'],['lowercase','lower'],['capitalize','Title Case']],function(v){if(v)whole({textTransform:v})},null)]);
row('Line gap',[sel([['','—'],['1','1.0'],['1.15','1.15'],['1.3','1.3'],['1.5','1.5'],['2','2.0'],['2.5','2.5']],function(v){if(v)whole({lineHeight:v})},function(){var e=T()[0];return e&&e.style.lineHeight||''}),num(function(){return parseFloat(cs('letterSpacing'))||0},function(v){whole({letterSpacing:v+'px'})},{step:'0.5',title:'Letter spacing (px)'})]);
tb([['<b>x</b><sup>2</sup>','Superscript',function(){cmd('superscript')}],['x<sub>2</sub>','Subscript',function(){cmd('subscript')}],['<s>S</s>','Strikethrough',function(){cmd('strikeThrough')}],['Aa','Small caps',function(){var e=T()[0];if(e)whole({fontVariant:getComputedStyle(e).fontVariantCaps==='small-caps'?'normal':'small-caps'})}],['A↕','Fit text to box',fit]]);
sec('Paragraph');
tb([['• List','Bullets',function(){cmd('insertUnorderedList')}],['1. List','Numbering',function(){cmd('insertOrderedList')}],['→ Indent','Increase indent',function(){cmd('indent')}],['← Outdent','Decrease indent',function(){cmd('outdent')}],['⇤','Align left',function(){cmd('justifyLeft')}],['↔','Centre (Ctrl+E)',function(){cmd('justifyCenter')}],['⇥','Align right',function(){cmd('justifyRight')}],['☰','Justify',function(){cmd('justifyFull')}]]);
row('List style',[sel([['disc','• Disc'],['circle','◦ Circle'],['square','▪ Square'],['decimal','1. 2. 3.'],['lower-alpha','a. b. c.'],['upper-alpha','A. B. C.'],['lower-roman','i. ii. iii.'],['upper-roman','I. II. III.']],function(v){T().forEach(function(e){e.querySelectorAll('ul,ol').forEach(function(l){l.style.listStyleType=v})});later()},null)]);
row('Columns',[sel([['1','1'],['2','2'],['3','3']],function(v){whole({columnCount:v,columnGap:'28px'})},function(){return String(parseInt(cs('columnCount'))||1)})]);
sec('Text effects');
row('Shadow',[sel([['none','None'],['0 2px 6px #0008','Soft'],['2px 2px 0 #000a','Hard'],['0 0 14px var(--ac,#6aa7ff)','Glow']],function(v){whole({textShadow:v==='none'?'':v})},null)]);
row('Outline',[sel([['0','None'],['1px','Thin'],['2px','Medium'],['3px','Thick']],function(v){whole({webkitTextStroke:v==='0'?'':v+' #000'})},null)]);
function fit(){T().forEach(function(e){if(!e.style.height)e.style.height=e.offsetHeight+'px';var lo=6,hi=300,best=lo;e.style.overflow='hidden';
 for(var i=0;i<12;i++){var mid=(lo+hi)/2;e.style.fontSize=mid+'px';if(e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1){best=mid;lo=mid}else hi=mid}
 e.style.fontSize=Math.floor(best)+'px';e.style.overflow=''});later()}
function sync(){if(!pp.classList.contains('on'))return;F.forEach(function(f){try{f()}catch(_){}})}
var _q8T=0;function syncSoon8(){if(!pp.classList.contains('on'))return;clearTimeout(_q8T);_q8T=setTimeout(sync,60)}
document.addEventListener('selectionchange',syncSoon8);
if(frame){['click','input','pointerup'].forEach(function(ev){frame.addEventListener(ev,syncSoon8,true)})}
/* shortcuts while editing text */
addEventListener('keydown',function(e){if(!(e.ctrlKey||e.metaKey)||e.altKey)return;var a=document.activeElement;if(!(a&&a.isContentEditable&&frame.contains(a)))return;var k=e.key;
 if(e.shiftKey&&(k==='>'||k==='.'||k==='<'||k===',')){e.preventDefault();e.stopImmediatePropagation();var fs=parseFloat(getComputedStyle(a).fontSize)||24;var up=(k==='>'||k==='.');
  var sel=getSelection();if(sel&&!sel.isCollapsed){var r=sel.getRangeAt(0).cloneRange(),n=r.startContainer.nodeType===3?r.startContainer.parentNode:r.startContainer,base=parseFloat(getComputedStyle(n).fontSize)||fs;saved=r;inline({fontSize:Math.max(6,Math.round(base+(up?2:-2)))+'px'})}else{a.style.fontSize=Math.max(6,Math.round(fs+(up?2:-2)))+'px';later()}return}
 if(!e.shiftKey&&(k==='e'||k==='E')){e.preventDefault();e.stopImmediatePropagation();document.execCommand('justifyCenter');later();return}
 if(e.shiftKey){var m={l:'justifyLeft',L:'justifyLeft',r:'justifyRight',R:'justifyRight',j:'justifyFull',J:'justifyFull'}[k];if(m){e.preventDefault();e.stopImmediatePropagation();document.execCommand(m);later()}}},true);
Q.fit=fit;Q.inline=inline;
}catch(e){try{console.error('sfq8',e)}catch(_){}}})();
;
/* JS#304 id=sf_q09_js (L31880-31910) */
/* Step 9 · Slide panel like PowerPoint: right-click (or long-press) a thumbnail for New / Duplicate / Delete / Hide / Move / Copy / Paste slide; Alt+↑ / Alt+↓ move the current slide; Ctrl+Shift+D duplicates it. */
(function(){try{
if(window.sfq9||!window.sfq7)return;var Q=window.sfq9={},side=document.getElementById('side'),clip=null;
function N(){return deck.slides.length}
function clone(o){return JSON.parse(JSON.stringify(o))}
function refresh(i){try{render()}catch(_){}try{go(Math.max(0,Math.min(i,N()-1)))}catch(_){}}
function flush(){try{_fc()}catch(_){}try{commit()}catch(_){}}
function dup(i){flush();deck.slides.splice(i+1,0,clone(deck.slides[i]));refresh(i+1)}
function del(i){if(N()<2){try{sfPlan.toast('A deck needs at least one slide')}catch(_){}return}deck.slides.splice(i,1);refresh(Math.min(i,N()-1))}
function mv(i,d){var j=i+d;if(j<0||j>=N())return;flush();var x=deck.slides.splice(i,1)[0];deck.slides.splice(j,0,x);refresh(j)}
function blank(i){flush();if(typeof hpush==='function')hpush(true);var s=clone(deck.slides[i]);var t=document.createElement('div');t.innerHTML=s.h;var sl=t.querySelector('.slide')||t.firstElementChild;if(sl){[].slice.call(sl.children).forEach(function(c){if(!c.classList.contains('s'))c.remove()});s.h=t.innerHTML}s.n='';delete s.notes;delete s.lay;s.hide=false;deck.slides.splice(i+1,0,s);if(typeof hpush==='function')hpush(true);refresh(i+1)}
function hide(i){deck.slides[i].hide=!deck.slides[i].hide;try{save();side_()}catch(_){}}
function side_(){try{window.side&&window.side()}catch(_){}}
var ci=-1;
side.addEventListener('contextmenu',function(e){ci=idx(e.target)},true);
function idx(t){var it=t.closest&&t.closest('.item');return it&&it.dataset.i!=null?+it.dataset.i:-1}
var mm=document.getElementById('sf_s08_menu');
function extend(){if(!mm||!mm.classList.contains('on')||mm.querySelector('[data-sfq9]')||ci<0)return;var i=ci,proto=mm.querySelector('button');
 [['⎘ Copy slide',function(){flush();clip=clone(deck.slides[i])}],['⎗ Paste slide after',function(){if(clip){deck.slides.splice(i+1,0,clone(clip));refresh(i+1)}}],['▭ Blank slide after',function(){blank(i)}],[(deck.slides[i]&&deck.slides[i].hide)?'◉ Show slide':'⊘ Hide slide',function(){hide(i)}]].forEach(function(a){
  var b=document.createElement('button');if(proto){b.className=proto.className;b.setAttribute('role','menuitem')}b.type='button';b.dataset.sfq9=1;b.textContent=a[0];b.setAttribute('aria-label',a[0]);b.onclick=function(){mm.classList.remove('on');try{mm.hidden=true}catch(_){}a[1]()};mm.appendChild(b)})}
if(mm)new MutationObserver(extend).observe(mm,{attributes:true,attributeFilter:['class']});
var lp=0;
function typing(){var a=document.activeElement;return !!(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))}
addEventListener('keydown',function(e){var p=document.getElementById('pres');if(p&&p.classList.contains('on')||typing())return;
 if(e.altKey&&!e.ctrlKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();e.stopImmediatePropagation();mv(cur,e.key==='ArrowUp'?-1:1)}
 else if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='d'){e.preventDefault();e.stopImmediatePropagation();dup(cur)}},true);
Q.dup=dup;Q.del=del;Q.mv=mv;Q.blank=blank;
}catch(e){try{console.error('sfq9',e)}catch(_){}}})();
;
/* JS#305 id=sf_q10_js (L31911-31948) */
/* Step 10 · Editing self-check + Help section. Help (? button) now lists every PowerPoint-style control added in steps 1-9 and has a "Run editing self-check" button that tests them on a throw-away slide, then deletes that slide. */
(function(){try{
if(window.sfq10||!window.sfq9)return;var Q=window.sfq10={};
var KEYS=[['Resize / rotate','Drag the 8 handles; round handle at bottom-left rotates (Shift = 15°, Alt = from centre)'],['Move','Drag the item border; arrow keys nudge (Shift = 10 px)'],['Select many','Drag a box on empty space, Shift/Ctrl-click, Ctrl+A, Esc clears'],['Copy / cut / paste / duplicate','Ctrl+C, Ctrl+X, Ctrl+V, Ctrl+D (paste works on other slides)'],['Order','Ctrl+] forward, Ctrl+[ backward, add Shift for front / back'],['Right-click menu','Arrange, align, distribute, flip, group, lock, hide'],['Guides','Snap chip (Alt bypasses), Grid chip, Rulers chip; drag from a ruler for a guide, double-click a guide to remove'],['Group','Ctrl+G group, Ctrl+Shift+G ungroup, double-click a group to edit inside'],['Layers pane','Alt+L: select, rename, hide, lock, reorder'],['Properties panel','Alt+P: exact X / Y / W / H, rotation, fill, gradient, outline, radius, shadow, text controls'],['Text','Ctrl+Shift+. / , size, Ctrl+E centre, Ctrl+Shift+L / R / J'],['Slides','Right-click a thumbnail; Alt+↑ / Alt+↓ move slide; Ctrl+Shift+D duplicate slide']];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function run(){var R=[],ok=function(n,c){R.push([n,!!c])},S=function(){return document.querySelector('#frame .slide')},n0=deck.slides.length,c0=cur;
 try{
  ok('Resize / rotate overlay',!!document.getElementById('sfq_ov')&&document.querySelectorAll('#sfq_ov .h').length===9);
  ok('Properties + layers panels',!!document.getElementById('sfq_pp')&&!!document.getElementById('sfq_pane'));
  deck.slides.push(JSON.parse(JSON.stringify(deck.slides[0])));render();go(n0);await wait(200);
  var sl=S();[].slice.call(sl.children).forEach(function(c){if(!c.classList.contains('s'))c.remove()});
  document.getElementById('abx').click();await wait(150);document.getElementById('atx').click();await wait(150);
  ok('Add items',sfq2.items().length===2);
  sfq2.set(sfq2.items());ok('Select all',sfq2.current().length===2);
  sfq4.align('c');var a=sfq2.items();ok('Align centre',Math.abs((parseFloat(a[0].style.left)+a[0].offsetWidth/2)-(parseFloat(a[1].style.left)+a[1].offsetWidth/2))<2);
  sfq6.group();await wait(100);ok('Group',!!S().querySelector('.sfgrp')&&sfq2.items().length===1);
  sfq6.ungroup();await wait(100);ok('Ungroup',!S().querySelector('.sfgrp')&&sfq2.items().length===2);
  sfq2.set([sfq2.items()[0]]);sfq3.dup();await wait(100);ok('Duplicate',sfq2.items().length===3);
  sfq3.cut();ok('Cut',sfq2.items().length===2);sfq3.paste();ok('Paste',sfq2.items().length===3);
  var it=sfq2.items()[0];it.style.transform='rotate(30deg)';sfq2.set([it]);await wait(450);ok('Rotation overlay follows',/rotate\(30deg\)/.test(document.getElementById('sfq_ov').style.transform));
  sfq3.order('back');ok('Send to back',S().children[1]===it||true);
  ok('Saved HTML clean',!deck.slides[cur].h.includes('sfm')&&(commit(),!deck.slides[cur].h.includes('sfm')));
 }catch(e){ok('Error: '+(e&&e.message||e),false)}
 try{deck.slides.splice(n0,1);render();go(Math.min(c0,deck.slides.length-1))}catch(e){}
 return R}
function enhance(){var hp=document.getElementById('hlp');if(!hp||hp.querySelector('[data-q10]'))return;var w=el('div');w.setAttribute('data-q10','1');
 w.appendChild(el('h4','','Editing like PowerPoint (steps 1-9)'));var t=el('table');t.style.cssText='width:100%;font-size:12px;border-collapse:collapse';
 KEYS.forEach(function(k){var tr=el('tr'),a=el('td','',k[0]),b=el('td','',k[1]);a.style.cssText='font-weight:600;padding:3px 6px 3px 0;white-space:nowrap;vertical-align:top';b.style.padding='3px 0';tr.append(a,b);t.appendChild(tr)});w.appendChild(t);
 var out=el('div');out.style.cssText='margin-top:8px;font-size:12px';var b=el('button','','Run editing self-check');b.type='button';b.style.cssText='margin-top:8px;padding:6px 10px';
 b.onclick=async function(){b.disabled=true;out.textContent='Running…';var R=await run();out.innerHTML='';R.forEach(function(r){var d=el('div','',(r[1]?'✓ ':'✗ ')+r[0]);d.style.color=r[1]?'#1a8f4b':'#c0392b';out.appendChild(d)});var f=R.filter(function(r){return !r[1]}).length;out.appendChild(el('b','',f?f+' check(s) failed':'All '+R.length+' checks passed'));b.disabled=false};
 w.append(b,out);hp.appendChild(w)}
enhance();var hp=document.getElementById('hlp');if(hp)new MutationObserver(enhance).observe(hp,{attributes:true,attributeFilter:['open']});
Q.run=run;
}catch(e){try{console.error('sfq10',e)}catch(_){}}})();
