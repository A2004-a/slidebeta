;
/* JS#324 id=sf_s5_js (L33232-33398) */
/* Step 5 · Animation timeline (like PowerPoint Animations > Animation Pane + Timing + Motion Paths).
   Every animated item gets a Start (On click / With previous / After previous), a Delay and a Duration, shown as bars on a timeline you can drag.
   "Motion path…" moves an item along a line, arc, circle, wave, spiral or a path you draw point by point; it plays after the item's own effect (or on its own).
   When presenting, "On click" items wait for a click, Space, → or Page Down; everything else follows its timing automatically.
   Decks that never touch these settings play exactly as before. */
(function(){try{
if(window.sfAnim)return;var Q={},NS='http://www.w3.org/2000/svg';
function $(s,r){return(r||document).querySelector(s)}
function say(m){try{window.sfPlan&&sfPlan.toast?sfPlan.toast(m):($('#stat').textContent=m)}catch(e){}}
function pre(){try{_fc()}catch(e){}try{lt=0;hpush();lt=0}catch(e){}}
function post(){try{lt=0}catch(e){}try{commit()}catch(e){}}
function slideEl(){return $('#frame .slide')}
function num(v,d){v=parseFloat(v);return isNaN(v)?d:v}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function curEl(){var l=[];try{l=sfq2.current()||[]}catch(e){}if(l.length===1)return l[0];try{if(typeof sel!=='undefined'&&sel&&sel.isConnected)return sel}catch(e){}return null}

/* ---------- effect names and kinds (from the Animation menu) ---------- */
var anm=$('#anm');
if(anm&&!anm.querySelector('option[value="mpath"]')){var og=document.createElement('optgroup');og.label='Motion path';og.innerHTML='<option value="mpath">Motion path only</option>';anm.appendChild(og)}
function names(){var m={},k={};if(anm)[].forEach.call(anm.options,function(o){if(!o.value)return;m[o.value]=o.textContent;var g=o.parentNode.label||'';k[o.value]=/^Exit/i.test(g)?'x':/^Emphasis/i.test(g)?'m':/^Motion/i.test(g)?'p':'e'});return{n:m,k:k}}
var st=document.createElement('style');st.id='sfa_css';st.textContent='@keyframes anmpath{from{opacity:1}to{opacity:1}}'+
'#sfa_tl{position:fixed;left:12px;right:12px;bottom:84px;max-width:960px;margin:0 auto;max-height:40vh;overflow:auto;display:none;z-index:158;background:var(--panel,var(--ub,#fff));color:inherit;border:1px solid #8886;border-radius:12px;box-shadow:0 10px 30px #0005;font:12px system-ui;padding:8px 10px}#sfa_tl.on{display:block}'+
'#sfa_tl h4{margin:0 0 6px;display:flex;gap:6px;align-items:center;font-size:13px}#sfa_tl h4 .sp{flex:1}#sfa_tl button,#sfa_tl select,#sfa_tl input{font:inherit;color:inherit;background:transparent;border:1px solid #8886;border-radius:6px;padding:2px 6px}#sfa_tl button{cursor:pointer}#sfa_tl button:hover{background:#2a5bff22}'+
'#sfa_tl .r{display:grid;grid-template-columns:22px minmax(110px,1.1fr) 112px 52px 52px minmax(160px,2.4fr) auto;gap:6px;align-items:center;padding:3px 4px;border-radius:7px;min-width:720px}#sfa_tl .r.on{background:#3b6cff22;outline:1px solid #3b6cff}#sfa_tl .r.hd{opacity:.65;font-size:11px}#sfa_tl .r input{width:100%;box-sizing:border-box}#sfa_tl .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}'+
'#sfa_tl .tr{position:relative;height:20px;background:#8882;border-radius:5px;overflow:hidden}#sfa_tl .sfab{position:absolute;top:3px;height:14px;border-radius:4px;cursor:ew-resize;min-width:3px;touch-action:none}#sfa_tl .cm{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed #f80}'+
'#sfa_tl .e{background:#2ea44f}#sfa_tl .x{background:#d9423b}#sfa_tl .m{background:#e8a317}#sfa_tl .p{background:#2a5bff}#sfa_tl small{display:block;opacity:.7;margin-top:6px}'+
'#sfa_dr{position:fixed;z-index:210;cursor:crosshair;display:none;touch-action:none}#sfa_dr svg{position:absolute;inset:0;width:100%;height:100%}#sfa_dt{position:fixed;z-index:211;display:none;gap:6px;align-items:center;padding:6px 8px;background:var(--panel,#fff);color:inherit;border:1px solid #8886;border-radius:10px;box-shadow:0 8px 24px #0005;font:12px system-ui;left:50%;transform:translateX(-50%);top:70px}#sfa_dt button{font:inherit;color:inherit;background:transparent;border:1px solid #8886;border-radius:6px;padding:3px 8px;cursor:pointer}'+
'#sfa_pv{position:fixed;z-index:60;pointer-events:none;display:none}#sfa_pv svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#sfa_mp{width:min(420px,94vw);max-height:80vh;border:1px solid #8886;border-radius:14px;background:var(--ub,#fff);color:var(--uf,#111);padding:12px;font:12px system-ui}#sfa_mp .gd{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}#sfa_mp button{padding:7px 6px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit;font:inherit;cursor:pointer}#sfa_mp button:hover{background:#2a5bff22}';
document.head.appendChild(st);

/* ---------- motion path to CSS keyframes ---------- */
function parsePath(el){var s=el.dataset.amp;if(!s)return null;var p=s.split(';').map(function(t){var q=t.split(',');return[+q[0],+q[1]]}).filter(function(q){return!isNaN(q[0])&&!isNaN(q[1])});return p.length>1?p:null}
function sample(p,smooth){if(!smooth||p.length<3)return p.slice();var o=[],n=p.length;for(var i=0;i<n-1;i++){var a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(n-1,i+2)];for(var k=0;k<12;k++){var t=k/12,t2=t*t,t3=t2*t;o.push([.5*((2*b[0])+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),.5*((2*b[1])+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)])}}o.push(p[n-1]);return o}
function easeF(e){return e==='linear'?function(t){return t}:e==='ease-in'?function(t){return t*t}:e==='ease-out'?function(t){return 1-(1-t)*(1-t)}:function(t){return t*t*(3-2*t)}}
var made={};function kfName(el){var p=parsePath(el);if(!p)return null;var pts=sample(p,el.dataset.amps==='1'),L=[0];for(var i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));var T=L[L.length-1];if(T<1)return null;
 var ez=easeF(el.dataset.ae==='linear'||el.dataset.ae==='ease-in'||el.dataset.ae==='ease-out'?el.dataset.ae:''),fr=[];
 for(var k=0;k<=48;k++){var t=k/48,s=ez(t)*T,j=1;while(j<L.length-1&&L[j]<s)j++;var seg=L[j]-L[j-1]||1,u=Math.min(1,Math.max(0,(s-L[j-1])/seg)),x=pts[j-1][0]+(pts[j][0]-pts[j-1][0])*u,y=pts[j-1][1]+(pts[j][1]-pts[j-1][1])*u;fr.push((t*100).toFixed(2)+'%{translate:'+x.toFixed(1)+'px '+y.toFixed(1)+'px}')}
 var body=fr.join(''),h=0;for(var q=0;q<body.length;q++)h=(h*31+body.charCodeAt(q))|0;var nm='sfmp'+(h>>>0).toString(36);
 if(!made[nm]){made[nm]=1;var sh=document.getElementById('sfa_kf');if(!sh){sh=document.createElement('style');sh.id='sfa_kf';document.head.appendChild(sh)}sh.appendChild(document.createTextNode('@keyframes '+nm+'{'+body+'}'))}return nm}

/* ---------- schedule (pure timing, shared by the panel, preview and presenting) ---------- */
function plan(root){var els=[].slice.call(root.querySelectorAll('[data-an]')),rows=[],step=0,pS=0,pE=0,kind=names().k;
 els.forEach(function(el,i){var d=el.dataset,mode=d.as==='click'||d.as==='with'||d.as==='after'?d.as:'after',an=d.an,eDur=an==='mpath'?0:num(d.ad,.6),delay=Math.max(0,num(d.ay,0)),hasP=!!parsePath(el),mDur=hasP?Math.max(.2,num(d.amd,2)):0,start;
  if(mode==='click'){step++;start=0}else if(mode==='with')start=i?pS:0;else start=i?pE:0;
  var begin=start+delay;rows.push({el:el,mode:mode,explicit:!!d.as,step:step,start:start,delay:delay,eDur:eDur,mDur:mDur,begin:begin,end:begin+eDur+mDur,kind:kind[an]||'e'});pS=start;pE=begin+eDur+mDur});
 return rows}
function needsNew(root){return[].some.call(root.querySelectorAll('[data-an]'),function(e){return e.dataset.as||e.dataset.amp||e.dataset.an==='mpath'})}
function animStr(r,extra){var d=r.el.dataset,an=d.an,ease=d.ae||'ease',parts=[],t=r.begin+extra;
 if(an!=='mpath')parts.push('an'+an+' '+r.eDur+'s '+ease+' '+t+'s both');
 var kf=r.mDur?kfName(r.el):null;if(kf)parts.push(kf+' '+r.mDur+'s linear '+(t+r.eDur)+'s both');
 return parts.join(',')||'none'}
function restart(el,v){el.style.animation='none';void el.offsetWidth;el.style.animation=v}

/* arm(root): lay the timing onto a slide element. Returns a controller, or null when the slide uses no new settings. */
function arm(root,base){if(!root||!needsNew(root))return null;var rows=plan(root),steps=[];
 rows.forEach(function(r){(steps[r.step]=steps[r.step]||[]).push(r)});
 for(var i=0;i<steps.length;i++)if(!steps[i])steps[i]=[];
 var C={rows:rows,steps:steps,cursor:0,root:root};
 C.pending=function(){return Math.max(0,steps.length-1-C.cursor+1-1)};
 steps.forEach(function(g,k){g.forEach(function(r){r.el.style.animation=animStr(r,k===0?base:1e5)})});
 C.cursor=1;C.pending=function(){return steps.length-C.cursor};
 C.next=function(){if(C.cursor>=steps.length)return false;steps[C.cursor].forEach(function(r){restart(r.el,animStr(r,.05))});C.cursor++;return true};
 C.duration=function(k){var m=0;(steps[k]||[]).forEach(function(r){m=Math.max(m,r.end)});return m};
 C.clear=function(){rows.forEach(function(r){r.el.style.removeProperty('animation');if(!r.el.getAttribute('style'))r.el.removeAttribute('style')})};
 return C}

/* ---------- presenting: wrap each slide that appears in #pres; clicks and keys advance builds ---------- */
var pres=$('#pres');
if(pres){new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1&&n.classList.contains('slide')&&n.parentNode===pres){try{n._sfa=arm(n,.3)}catch(e){console.error('sfa',e)}}})})}).observe(pres,{childList:true});
 function ctl(){var s=pres.querySelector(':scope>.slide');return s&&s._sfa&&s._sfa.pending()>0?s._sfa:null}
 pres.addEventListener('click',function(e){if(!pres.classList.contains('on'))return;if(e.target.closest&&e.target.closest('button,input,select,a,textarea,[contenteditable]'))return;if(e.clientX<innerWidth*.25)return;var c=ctl();if(c){e.stopImmediatePropagation();e.preventDefault();c.next()}},true);
 window.addEventListener('keydown',function(e){if(!pres.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].indexOf(e.key)<0)return;var c=ctl();if(c){e.preventDefault();e.stopImmediatePropagation();c.next()}},true)}

/* ---------- panel preview in the editor ---------- */
var prev=null,ptm=[];
function stopPrev(){ptm.forEach(clearTimeout);ptm=[];if(prev){prev.clear();prev=null}}
function preview(){stopPrev();var s=slideEl();if(!s||!s.querySelector('[data-an]')){say('No animations yet: select an item, then pick an animation');return}
 var c=arm(s,.2);if(!c){[].forEach.call(s.querySelectorAll('[data-an]'),function(e,i){e.style.animation='an'+e.dataset.an+' '+num(e.dataset.ad,.6)+'s '+(e.dataset.ae||'ease')+' '+(.2+num(e.dataset.ay,0)+i*.4)+'s both'});prev={clear:function(){[].forEach.call(s.querySelectorAll('[data-an]'),function(e){e.style.removeProperty('animation')})}};ptm.push(setTimeout(stopPrev,[].length+s.querySelectorAll('[data-an]').length*400+4500));return}
 prev=c;var t=(c.duration(0)+.2+.7)*1000;
 for(var k=1;k<c.steps.length;k++)(function(k,at){ptm.push(setTimeout(function(){if(prev===c)c.next()},at))})(k,t),t+=(c.duration(k)+.7)*1000;
 ptm.push(setTimeout(stopPrev,t+400))}

/* ---------- motion path drawing and presets ---------- */
function slideBox(){var s=slideEl();if(!s)return null;var r=s.getBoundingClientRect();return{r:r,k:r.width/(s.offsetWidth||1)||1}}
function centre(el){var b=slideBox(),r=el.getBoundingClientRect();return[(r.left+r.width/2-b.r.left)/b.k,(r.top+r.height/2-b.r.top)/b.k]}
function setPath(el,pts,smooth){pre();el.dataset.amp=pts.map(function(p){return Math.round(p[0])+','+Math.round(p[1])}).join(';');if(smooth)el.dataset.amps='1';else delete el.dataset.amps;if(!el.dataset.an)el.dataset.an='mpath';if(!el.dataset.amd)el.dataset.amd='2';post();say('Motion path set. Press ▶ Preview in the timeline to see it');refresh()}
function clearPath(el){if(!el)return;pre();delete el.dataset.amp;delete el.dataset.amps;delete el.dataset.amd;if(el.dataset.an==='mpath')delete el.dataset.an;post();refresh()}
var PRE=[['Line →',function(){return[[0,0],[260,0]]},0],['Line ←',function(){return[[0,0],[-260,0]]},0],['Line ↑',function(){return[[0,0],[0,-200]]},0],['Line ↓',function(){return[[0,0],[0,200]]},0],['Diagonal ↘',function(){return[[0,0],[220,150]]},0],
 ['Arc',function(){var o=[];for(var i=0;i<=12;i++){var a=Math.PI*i/12;o.push([-140*Math.cos(a)+140,-120*Math.sin(a)])}return o},1],
 ['Circle',function(){var o=[];for(var i=0;i<=24;i++){var a=Math.PI/2+2*Math.PI*i/24;o.push([100*Math.cos(a),100*Math.sin(a)-100])}return o},1],
 ['Wave',function(){var o=[];for(var i=0;i<=16;i++)o.push([i*20,-45*Math.sin(i/16*4*Math.PI)]);return o},1],
 ['Zigzag',function(){return[[0,0],[80,-70],[160,0],[240,-70],[320,0]]},0],
 ['Spiral',function(){var o=[];for(var i=0;i<=36;i++){var a=i/36*4*Math.PI,r=i/36*120;o.push([r*Math.cos(a)-0,r*Math.sin(a)])}return o},1]];
var mpd=null;
function openMP(){var el=curEl();if(!el||!slideEl()||!slideEl().contains(el)){say('Select the item you want to move first');return}
 if(!mpd){mpd=document.createElement('dialog');mpd.id='sfa_mp';mpd.addEventListener('click',function(e){if(e.target===mpd)mpd.close()});document.body.appendChild(mpd)}
 mpd.innerHTML='<b style="font-size:14px">Motion path</b><p style="margin:4px 0;opacity:.75">The item moves from where it is now along the path. It plays after its own effect.</p><div class="gd">'+PRE.map(function(p,i){return'<button type="button" data-i="'+i+'">'+p[0]+'</button>'}).join('')+'</div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button type="button" data-a="draw">✎ Draw my own path</button>'+(parsePath(el)?'<button type="button" data-a="rm">Remove path</button>':'')+'<button type="button" data-a="x">Close</button></div>';
 mpd.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.i!=null){var p=PRE[+b.dataset.i];mpd.close();setPath(el,p[1](),p[2])}else if(b.dataset.a==='draw'){mpd.close();draw(el)}else if(b.dataset.a==='rm'){mpd.close();clearPath(el)}else if(b.dataset.a==='x')mpd.close()};
 mpd.showModal()}
var dr=null,dt=null;
function draw(el){var b=slideBox();if(!b)return;var c0=centre(el),pts=[[0,0]],smooth=true;
 if(!dr){dr=document.createElement('div');dr.id='sfa_dr';document.body.appendChild(dr);dt=document.createElement('div');dt.id='sfa_dt';document.body.appendChild(dt)}
 function pos(){var r=slideEl().getBoundingClientRect();dr.style.cssText='display:block;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'}
 function paint(){var k=slideBox().k,all=sample(pts,smooth),d=all.map(function(p){return(c0[0]+p[0])*k+','+(c0[1]+p[1])*k}).join(' ');dr.innerHTML='<svg><polyline points="'+d+'" fill="none" stroke="#2a5bff" stroke-width="3" stroke-dasharray="7 5"/>'+pts.map(function(p,i){return'<circle cx="'+(c0[0]+p[0])*k+'" cy="'+(c0[1]+p[1])*k+'" r="'+(i?5:7)+'" fill="'+(i?'#2a5bff':'#2ea44f')+'" stroke="#fff" stroke-width="2"/>'}).join('')+'</svg>';dt.innerHTML='<b>Draw path</b> click to add points · '+(pts.length-1)+' pt <label><input type="checkbox" id="sfa_sm"'+(smooth?' checked':'')+'> Smooth</label><button data-a="u">Undo point</button><button data-a="d">Done</button><button data-a="c">Cancel</button>';dt.querySelector('#sfa_sm').onchange=function(){smooth=this.checked;paint()}}
 function end(ok){dr.style.display='none';dt.style.display='none';document.removeEventListener('keydown',kd,true);dr.onpointerdown=null;if(ok&&pts.length>1)setPath(el,pts,smooth);else if(ok)say('Add at least one point to make a path')}
 function kd(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(false)}else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();end(true)}}
 dr.onpointerdown=function(e){e.preventDefault();var k=slideBox().k,r=slideEl().getBoundingClientRect();pts.push([(e.clientX-r.left)/k-c0[0],(e.clientY-r.top)/k-c0[1]]);paint()};
 dr.ondblclick=function(){end(true)};
 dt.onclick=function(e){var a=e.target.closest('button');if(!a)return;if(a.dataset.a==='u'){if(pts.length>1)pts.pop();paint()}else if(a.dataset.a==='d')end(true);else if(a.dataset.a==='c')end(false)};
 document.addEventListener('keydown',kd,true);pos();dt.style.display='flex';paint()}

/* ---------- live path preview on the slide while the panel is open ---------- */
var pv=document.createElement('div');pv.id='sfa_pv';document.body.appendChild(pv);
function showPath(){var el=curEl(),s=slideEl();if(!panelOn||!el||!s||!s.contains(el)||!parsePath(el)){pv.style.display='none';return}
 var r=s.getBoundingClientRect(),k=slideBox().k,c=centre(el),all=sample(parsePath(el),el.dataset.amps==='1'),d=all.map(function(p){return(c[0]+p[0])*k+','+(c[1]+p[1])*k}).join(' '),a=all[0],z=all[all.length-1];
 pv.style.cssText='display:block;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
 pv.innerHTML='<svg><polyline points="'+d+'" fill="none" stroke="#2a5bff" stroke-width="2.5" stroke-dasharray="6 4"/><circle cx="'+(c[0]+a[0])*k+'" cy="'+(c[1]+a[1])*k+'" r="6" fill="#2ea44f" stroke="#fff" stroke-width="2"/><circle cx="'+(c[0]+z[0])*k+'" cy="'+(c[1]+z[1])*k+'" r="6" fill="#d9423b" stroke="#fff" stroke-width="2"/></svg>'}

/* ---------- the timeline panel ---------- */
var P=document.createElement('div');P.id='sfa_tl';document.body.appendChild(P);var panelOn=false,sig='',drag=null;
function label(e){var t=(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,24);return t||(e.querySelector&&e.querySelector('img')?'Picture':(e.dataset.shape||e.tagName.toLowerCase()))}
function paintPanel(){var s=slideEl();if(!s){P.innerHTML='';return}var rows=plan(s),N=names().n,me=curEl(),h='<h4>Animation timeline <span class="sp"></span><button data-a="play">▶ Preview</button><button data-a="stop">■ Stop</button><button data-a="mp">〰 Motion path…</button><button data-a="x" title="Close">✕</button></h4>';
 if(!rows.length){P.innerHTML=h+'<small>No animations on this slide yet. Select an item and pick one from the Animation menu, then set when it starts here.</small>';return}
 var off=[0],t=0,total=.5;rows.forEach(function(r){if(r.step>=off.length){off[r.step]=t+.5}t=Math.max(t,off[r.step]+r.end)});total=Math.max(1,t);
 h+='<div class="r hd"><span>#</span><span>Item · effect</span><span>Start</span><span>Delay</span><span>Time</span><span>Timeline (drag a bar to change its delay)</span><span></span></div>';
 var cm='';for(var k=1;k<off.length;k++)cm+='<i class="cm" style="left:'+(off[k]/total*100)+'%" title="Click '+k+'"></i>';
 rows.forEach(function(r,i){var o=off[r.step]||0,L=(o+r.begin)/total*100,e1=r.eDur/total*100,m1=r.mDur/total*100;
  h+='<div class="r'+(r.el===me?' on':'')+'" data-i="'+i+'"><b>'+(i+1)+'</b><span class="nm" title="Select this item" data-a="sel">'+esc(label(r.el))+' · '+esc(N[r.el.dataset.an]||r.el.dataset.an)+(r.mDur?' + path':'')+'</span>'+
  '<select data-f="as"><option value="click"'+(r.mode==='click'?' selected':'')+'>On click</option><option value="with"'+(r.mode==='with'?' selected':'')+'>With previous</option><option value="after"'+(r.mode==='after'?' selected':'')+'>After previous</option></select>'+
  '<input type="number" min="0" max="30" step=".1" value="'+r.delay+'" data-f="ay" title="Delay (s)"><input type="number" min=".1" max="30" step=".1" value="'+(r.eDur||r.mDur)+'" data-f="'+(r.eDur?'ad':'amd')+'" title="Duration (s)">'+
  '<div class="tr">'+cm+(r.eDur?'<div class="sfab '+r.kind+'" data-bar="ay" style="left:'+L+'%;width:'+e1+'%"></div>':'')+(r.mDur?'<div class="sfab p" data-bar="ay" style="left:'+(L+e1)+'%;width:'+m1+'%"></div>':'')+'</div>'+
  '<span><button data-a="up" title="Play earlier">↑</button><button data-a="dn" title="Play later">↓</button>'+(r.mDur?'<button data-a="rp" title="Remove motion path">✕ path</button>':'')+'</span></div>'});
 h+='<small>On click = waits for a click when presenting. With previous = starts together with the one above. After previous = starts when the one above finishes. Orange lines show where clicks happen.'+(rows.some(function(r){return!r.explicit})?' Items you have not set yet use After previous.':'')+'</small>';
 P.innerHTML=h;P._total=total}
function refresh(){if(panelOn){paintPanel();showPath()}}
function toggle(on){panelOn=on==null?!panelOn:on;P.classList.toggle('on',panelOn);if(panelOn){paintPanel();showPath()}else{stopPrev();pv.style.display='none'}}
function rowEl(t){var r=t.closest('.r');if(!r||r.dataset.i==null)return null;return plan(slideEl())[+r.dataset.i]}
P.addEventListener('change',function(e){var t=e.target,f=t.dataset.f;if(!f)return;var r=rowEl(t);if(!r)return;pre();var v=t.value;if(f==='as')r.el.dataset.as=v;else if(f==='ay')v>0?r.el.dataset.ay=String(Math.max(0,+v)):delete r.el.dataset.ay;else r.el.dataset[f]=String(Math.max(.1,+v||.6));post();refresh()});
P.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
 if(a==='x')return toggle(false);if(a==='play')return preview();if(a==='stop'){stopPrev();return}if(a==='mp')return openMP();
 var r=rowEl(b);if(!r)return;var el=r.el;
 if(a==='sel'){try{pick(el)}catch(x){}refresh();return}
 if(a==='rp'){clearPath(el);return}
 if(a==='up'||a==='dn'){var an=[].slice.call(slideEl().querySelectorAll('[data-an]')),j=an.indexOf(el),o=an[j+(a==='up'?-1:1)];if(o&&o.parentNode===el.parentNode){pre();a==='up'?o.before(el):o.after(el);post();refresh()}}});
P.addEventListener('pointerdown',function(e){var bar=e.target.closest('[data-bar]');if(!bar)return;var r=rowEl(bar),tr=bar.parentNode;if(!r)return;e.preventDefault();drag={el:r.el,x:e.clientX,d0:r.delay,w:tr.getBoundingClientRect().width,total:P._total||1,pre:false};try{bar.setPointerCapture(e.pointerId)}catch(x){}});
P.addEventListener('pointermove',function(e){if(!drag)return;var ds=(e.clientX-drag.x)/drag.w*drag.total,nd=Math.max(0,Math.round((drag.d0+ds)*10)/10);if(!drag.pre){if(Math.abs(e.clientX-drag.x)<3)return;pre();drag.pre=true}if(nd>0)drag.el.dataset.ay=String(nd);else delete drag.el.dataset.ay;paintPanel()});
P.addEventListener('pointerup',function(){if(!drag)return;var d=drag;drag=null;if(d.pre){post();refresh()}});
P.addEventListener('pointercancel',function(){drag=null});
setInterval(function(){if(!panelOn||document.hidden||drag)return;var s=slideEl(),me=curEl();var g=(s?[].map.call(s.querySelectorAll('[data-an]'),function(e){return[e.dataset.an,e.dataset.as,e.dataset.ay,e.dataset.ad,e.dataset.amp,e.dataset.amd].join('/')+(e===me?'*':'')}).join('|'):'')+(s?s.children.length:0);if(g!==sig){sig=g;paintPanel();showPath()}},500);
addEventListener('resize',function(){if(panelOn)showPath()});

/* ---------- buttons, ribbon, help ---------- */
var tools=$('#tools');function tb(t,tt,fn){if(!tools)return;var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=t;b.title=tt;b.onclick=fn;tools.appendChild(b)}
function setMode(m,label){var l=[];try{l=sfq2.current()||[]}catch(e){}if(!l.length){var c=curEl();if(c)l=[c]}l=l.filter(function(e){return e.dataset&&e.dataset.an});if(!l.length){say('Select an animated item first (pick an animation for it in the Animation menu)');return}pre();l.forEach(function(e){e.dataset.as=m});post();refresh();say('Start '+label+' for '+l.length+' item'+(l.length>1?'s':''))}
tb('⏱ Animation timeline','Timing for every animation on this slide: start, delay, duration and order',function(){toggle()});
tb('🖱 Start on click','The selected animation waits for a click when presenting',function(){setMode('click','on click')});
tb('⤵ Start with previous','The selected animation starts together with the one before it',function(){setMode('with','with previous')});
tb('⏭ Start after previous','The selected animation starts when the one before it finishes',function(){setMode('after','after previous')});
tb('〰 Motion path…','Move the selected item along a path (line, arc, circle, wave, spiral, or draw your own)',openMP);
var ch=document.getElementById('sfq_chips');if(ch){var c=document.createElement('button');c.type='button';c.textContent='Timeline';c.title='Animation timeline';c.onclick=function(){toggle()};ch.appendChild(c)}
try{var rb=window.sfRibbon;if(rb&&rb.tabs){var T=rb.tabs;(T.Animations=T.Animations||[]).push(['Timing',['🖱 Start on click','⤵ Start with previous','⏭ Start after previous']],['Motion',['〰 Motion path…']]);var ad=T.Animations.filter(function(g){return g[0]==='Advanced'})[0];if(ad)ad[1].unshift('⏱ Animation timeline');rb.render()}}catch(e){}
try{var hp=$('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Animation timeline and motion paths</h4><table><tr><td>Animation timeline</td><td>Animations tab › Advanced, or the Timeline chip. Set Start (on click, with previous, after previous), delay and duration for each item. Drag a bar to change its delay</td></tr><tr><td>Motion path…</td><td>Select an item › Animations › Motion. Pick a shape or draw your own path point by point (Enter or double-click to finish)</td></tr><tr><td>Presenting</td><td>On-click items wait for a click, Space, → or Page Down. Everything else follows its timing</td></tr></table>')}catch(e){}
Q.plan=plan;Q.arm=arm;Q.preview=preview;Q.stop=stopPrev;Q.toggle=toggle;Q.setPath=setPath;Q.presets=PRE;window.sfAnim=Q;
}catch(e){try{console.error('sf anim',e)}catch(_){}}})();
