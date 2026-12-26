;
/* JS#321 id=sf_m3_js (L32861-33019) */
/* Step 3 · Slide Master and layout editor */
(function(){try{
if(window.sfSlideMaster)return;
var $=function(s,r){return(r||document).querySelector(s)},say=function(t){var e=$('#stat');if(e)e.textContent=t};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var uid=function(){return Math.random().toString(36).slice(2,8)};
var FONTS=['','Trebuchet MS','Segoe UI','Georgia','Times New Roman','Arial','Verdana','Courier New','Impact','Palatino Linotype'];
var LAY0=[['Title Slide',[80,170,800,110],[80,300,800,70]],['Title and Content',[60,40,840,80],[60,140,840,340]],['Section Header',[80,190,800,100],null],['Two Content',[60,40,840,80],[60,140,410,340],[490,140,410,340]],['Title Only',[60,40,840,80],null],['Blank',null,null]];
function mk(){return{items:[],ftr:{},layouts:LAY0.map(function(a){var p={};if(a[1])p.t=a[1].slice();if(a[2])p.b=a[2].slice();if(a[3])p.b2=a[3].slice();return{id:uid(),name:a[0],items:[],ph:p}})}}
var M=function(){return deck.master&&deck.master.layouts?deck.master:null};
function ensure(){if(!M())deck.master=mk();return deck.master}
function lay(id){var m=M();if(!m||!id)return null;for(var i=0;i<m.layouts.length;i++)if(m.layouts[i].id===id)return m.layouts[i];return null}
/* ---------- drawing the master layer (used by slides, thumbnails, present, print) ---------- */
function ih(o){var s='position:absolute;left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px;height:'+o.h+'px;opacity:'+(o.op==null?1:o.op)+';'+(o.r?'transform:rotate('+o.r+'deg);':'');
 if(o.t==='text')return'<div style="'+s+'display:flex;align-items:center;justify-content:'+({l:'flex-start',c:'center',r:'flex-end'}[o.al||'l'])+';color:'+(o.c||'#fff')+';font:'+(o.b?'700 ':'400 ')+(o.fs||24)+'px system-ui,sans-serif;white-space:pre-wrap">'+esc(o.tx)+'</div>';
 if(o.t==='img')return'<img alt="" src="'+esc(o.src)+'" style="'+s+'object-fit:'+(o.fit||'cover')+'">';
 return'<div style="'+s+'background:'+esc(o.f||'#4c6fff')+';border:'+(o.sw||0)+'px solid '+esc(o.sc||'transparent')+';box-sizing:border-box;border-radius:'+(o.t==='ell'?'50%':(o.rd||0)+'px')+'"></div>'}
function bgcss(b){if(!b)return'';return /^(data:|https?:)/.test(b)?'background:url("'+esc(b)+'") center/cover no-repeat;':'background:'+esc(b)+';'}
function layerL(L,m){m=m||M();if(!m)return'';var bg=(L&&L.bg)||m.bg||'',its=(L&&L.hide?[]:m.items).concat(L?L.items:[]);
 return'<div class="ftr sfm" data-lay="'+(L?L.id:'m')+'" aria-hidden="true" style="position:absolute;inset:0;z-index:-1;pointer-events:none;'+bgcss(bg)+'">'+its.map(ih).join('')+'</div>'}
var sty=document.createElement('style');sty.id='sfm_css';document.head.appendChild(sty);
function css(){var m=M();if(!m){sty.textContent='';return}var o='.slide:has(>.sfm){isolation:isolate}';
 function R(sel,c){var r='',v='';if(c.fg)v+='--fg:'+c.fg+';';if(c.ac)v+='--ac:'+c.ac+';';if(v)r+=sel+'{'+v+'}';
  if(c.hf)r+=sel+' .s :is(h1,h2,h3,h4){font-family:"'+c.hf+'",sans-serif!important}';
  if(c.bf)r+=sel+' .s :is(p,li,td,th,blockquote){font-family:"'+c.bf+'",sans-serif!important}';
  if(c.ts)r+=sel+' .s :is(h1,h2){font-size:'+c.ts+'px!important}';
  if(c.bs)r+=sel+' .s :is(p,li){font-size:'+c.bs+'px!important}';return r}
 o+=R('.slide:has(>.sfm)',m);m.layouts.forEach(function(L){o+=R('.slide:has(>.sfm[data-lay="'+L.id+'"])',L)});
 var f=m.ftr||{},fs='';if(f.sz)fs+='font-size:'+f.sz+'px!important;';if(f.c)fs+='color:'+f.c+'!important;';if(f.op!=null&&f.op!=='')fs+='opacity:'+f.op+'!important;';if(f.bt!=null&&f.bt!=='')fs+='bottom:'+f.bt+'px!important;';
 if(fs)o+='.slide:has(>.sfm)>.ftr:not(.sfm){'+fs+'}';sty.textContent=o}
var _ft=ft;ft=function(i){var b=_ft.apply(this,arguments);if(i==null||!M()||!deck.slides[i])return b;return layerL(lay(deck.slides[i].lay))+b};
css();
/* ---------- editor ---------- */
var st={id:'m',sel:null,H:[],hi:-1},dlg,k=1;
var el=function(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild};
function stx(){return JSON.stringify({m:deck.master,l:deck.slides.map(function(s){return s.lay||null})})}
function hpu(){var v=stx();if(st.H[st.hi]===v)return;st.H=st.H.slice(0,st.hi+1);st.H.push(v);if(st.H.length>60)st.H.shift();st.hi=st.H.length-1}
function hun(d){var n=st.hi+d;if(n<0||n>=st.H.length)return;st.hi=n;var o=JSON.parse(st.H[n]);deck.master=o.m;deck.slides.forEach(function(s,i){if(o.l[i])s.lay=o.l[i];else delete s.lay});if(!lay(st.id))st.id='m';st.sel=null;css();draw()}
function held(){return st.id==='m'?M():lay(st.id)}
function target(){var h=held();if(!st.sel)return null;if(st.sel[0]==='i')return h.items[st.sel[1]]||null;return h.ph&&h.ph[st.sel[1]]?h.ph[st.sel[1]]:null}
var CSS='#sfm_d{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;border:0;padding:0;background:var(--ui);color:var(--uf);font:13px system-ui,sans-serif}#sfm_d::backdrop{background:#000}'+
'#sfm_d .g{display:grid;grid-template-columns:210px 1fr 270px;grid-template-rows:auto 1fr auto;height:100%}'+
'#sfm_d .tb{grid-column:1/4;display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid var(--ul);background:var(--ub)}'+
'#sfm_d .tb b{margin-right:8px;font-size:15px}#sfm_d button,#sfm_d select,#sfm_d input,#sfm_d textarea{font:inherit;color:var(--uf);background:var(--ub);border:1px solid var(--ul);border-radius:8px;padding:5px 8px}'+
'#sfm_d button{cursor:pointer}#sfm_d button:hover{background:var(--ui)}#sfm_d button.p{background:#254bdb;border-color:#254bdb;color:#fff}'+
'#sfm_d .ls{overflow:auto;border-right:1px solid var(--ul);padding:8px;background:var(--ub)}#sfm_d .li{padding:7px 8px;border-radius:6px;cursor:pointer;display:flex;justify-content:space-between;gap:4px}#sfm_d .li.on{background:#254bdb;color:#fff}#sfm_d .li small{opacity:.7}'+
'#sfm_d .cv{overflow:auto;padding:14px;display:flex;justify-content:center;align-items:flex-start;background:color-mix(in srgb,var(--ui) 88%,#64748b)}#sfm_d .pr{overflow:auto;border-left:1px solid var(--ul);padding:10px;background:var(--ub)}'+
'#sfm_d .pr h4{margin:12px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;opacity:.7}#sfm_d .r{display:flex;gap:6px;align-items:center;margin:4px 0}#sfm_d .r label{flex:0 0 78px;opacity:.85}#sfm_d .r input,#sfm_d .r select{flex:1;min-width:0;width:100%}#sfm_d .r input[type=color]{padding:0;height:28px}#sfm_d .r input[type=checkbox]{flex:0 0 auto;width:auto}'+
'#sfm_d .ft{grid-column:1/4;display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 10px;border-top:1px solid var(--ul);background:var(--ub)}#sfm_d .ft span{flex:1;opacity:.7}'+
'#sfm_ov>div{position:absolute;box-sizing:border-box;cursor:move;pointer-events:auto}#sfm_ov .ph{border:2px dashed #7c9cff;color:#7c9cffcc;font:600 14px system-ui;padding:2px 6px}#sfm_ov .it:hover{outline:1px dashed #7c9cff}#sfm_ov .on{outline:2px solid #ffb86b!important}#sfm_ov .hd{position:absolute;right:-7px;bottom:-7px;width:14px;height:14px;background:#ffb86b;border-radius:3px;cursor:nwse-resize}';
function draw(){if(!dlg)return;var m=ensure(),L=st.id==='m'?null:lay(st.id),h=L||m;
 /* list */
 var ls='<div class="li'+(st.id==='m'?' on':'')+'" data-id="m"><span>Slide Master</span></div>';
 m.layouts.forEach(function(x){var n=deck.slides.filter(function(s){return s.lay===x.id}).length;ls+='<div class="li'+(st.id===x.id?' on':'')+'" data-id="'+x.id+'"><span>'+esc(x.name)+'</span><small>'+(n?n+' slide'+(n>1?'s':''):'')+'</small></div>'});
 $('.ls',dlg).innerHTML=ls+'<div style="margin-top:10px;display:flex;gap:4px;flex-wrap:wrap"><button data-a="addl">+ Layout</button><button data-a="dupl">Duplicate</button><button data-a="dell">Delete</button><button data-a="up">▲</button><button data-a="dn">▼</button></div>';
 /* stage */
 var ph='';if(L){[['t','Title','h1','Click to edit the title',44],['b','Content','p','Click to edit text<br>Second level',24],['b2','Content 2','p','Click to edit text',24]].forEach(function(p){var b=L.ph&&L.ph[p[0]];if(!b)return;ph+='<div class="s" style="inset:auto;left:'+b[0]+'px;top:'+b[1]+'px;width:'+b[2]+'px;height:'+b[3]+'px;padding:4px 8px;justify-content:'+(p[0]==='t'?'center':'flex-start')+';opacity:.75"><'+p[2]+' style="margin:0;font-size:'+p[4]+'px">'+p[3]+'</'+p[2]+'></div>'})}
 else ph='<div class="s" style="inset:auto;left:60px;top:40px;width:840px;height:90px;padding:4px 8px;opacity:.75"><h1 style="margin:0;font-size:44px">Click to edit the master title</h1></div><div class="s" style="inset:auto;left:60px;top:150px;width:840px;height:300px;padding:4px 8px;justify-content:flex-start;opacity:.75"><p style="margin:0;font-size:24px">Click to edit master text styles</p></div>';
 var fb=(deck.foot||'')+(deck.num?'   #':'');
 var ov='';(h.items||[]).forEach(function(o,i){ov+='<div class="it'+(st.sel&&st.sel[0]==='i'&&st.sel[1]===i?' on':'')+'" data-k="i'+i+'" style="left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px;height:'+o.h+'px;'+(o.r?'transform:rotate('+o.r+'deg)':'')+'">'+(st.sel&&st.sel[0]==='i'&&st.sel[1]===i?'<span class="hd" data-h="1"></span>':'')+'</div>'});
 if(L&&L.ph)['t','b','b2'].forEach(function(p){var b=L.ph[p];if(!b)return;var on=st.sel&&st.sel[0]==='p'&&st.sel[1]===p;ov+='<div class="ph'+(on?' on':'')+'" data-k="p'+p+'" style="left:'+b[0]+'px;top:'+b[1]+'px;width:'+b[2]+'px;height:'+b[3]+'px">'+({t:'Title',b:'Content',b2:'Content 2'}[p])+(on?'<span class="hd" data-h="1"></span>':'')+'</div>'});
 var cw=$('.cv',dlg).clientWidth-28,chh=$('.cv',dlg).clientHeight-28;k=Math.max(.2,Math.min(cw/960,chh/540,1.6));
 $('.cv',dlg).innerHTML='<div style="width:'+960*k+'px;height:'+540*k+'px;flex:none"><div id="sfm_w" style="width:960px;height:540px;transform:scale('+k+');transform-origin:0 0;position:relative"><div class="slide" style="width:960px;height:540px">'+layerL(L,m)+ph+'<div class="ftr" style="position:absolute;left:0;right:0;bottom:14px;padding:0 44px;display:flex;justify-content:space-between;font:16px system-ui,sans-serif;opacity:.6"><span>'+esc(deck.foot||'Footer')+'</span><span>#</span></div></div><div id="sfm_ov" style="position:absolute;inset:0">'+ov+'</div></div></div>';
 props()}
function R(l,inp){return'<div class="r"><label>'+l+'</label>'+inp+'</div>'}
function I(sc,f,v,t,ex){return'<input data-s="'+sc+'" data-f="'+f+'" type="'+(t||'text')+'" value="'+esc(v==null?'':v)+'" '+(ex||'')+'>'}
function props(){var m=M(),L=st.id==='m'?null:lay(st.id),h=L||m,t=target(),o='';
 if(t&&st.sel[0]==='i'){var it=t;o+='<h4>Object · '+({text:'text',img:'picture',rect:'rectangle',ell:'ellipse'}[it.t])+'</h4>';
  ['x','y','w','h','r'].forEach(function(f){o+=R({x:'X',y:'Y',w:'Width',h:'Height',r:'Rotate°'}[f],I('t',f,Math.round(it[f]||0),'number','data-n="1"'))});
  o+=R('Opacity',I('t','op',it.op==null?1:it.op,'number','data-n="1" step="0.1" min="0" max="1"'));
  if(it.t==='text'){o+=R('Text','<textarea data-s="t" data-f="tx" rows="3" style="flex:1">'+esc(it.tx)+'</textarea>')+R('Size',I('t','fs',it.fs||24,'number','data-n="1"'))+R('Colour',I('t','c',it.c||'#ffffff','color'))+R('Bold','<input type="checkbox" data-s="t" data-f="b" data-c="1" '+(it.b?'checked':'')+'>')+R('Align','<select data-s="t" data-f="al"><option value="l"'+((it.al||'l')==='l'?' selected':'')+'>Left</option><option value="c"'+(it.al==='c'?' selected':'')+'>Centre</option><option value="r"'+(it.al==='r'?' selected':'')+'>Right</option></select>')}
  else if(it.t==='img'){o+=R('Fit','<select data-s="t" data-f="fit"><option value="cover"'+((it.fit||'cover')==='cover'?' selected':'')+'>Fill</option><option value="contain"'+(it.fit==='contain'?' selected':'')+'>Fit</option></select>')}
  else{o+=R('Fill',I('t','f',/^#[0-9a-f]{6}$/i.test(it.f||'')?it.f:'#4c6fff','color'))+R('Outline',I('t','sc',/^#[0-9a-f]{6}$/i.test(it.sc||'')?it.sc:'#ffffff','color'))+R('Outline px',I('t','sw',it.sw||0,'number','data-n="1" min="0"'));if(it.t==='rect')o+=R('Corners',I('t','rd',it.rd||0,'number','data-n="1" min="0"'))}
  o+='<div class="r"><button data-a="dup">Duplicate</button><button data-a="fr">Front</button><button data-a="bk">Back</button><button data-a="del">Delete</button></div>'}
 else if(t){o+='<h4>Placeholder</h4>'+['x','y','w','h'].map(function(f,i){return R(['X','Y','Width','Height'][i],'<input type="number" data-s="p" data-i="'+i+'" value="'+Math.round(t[i])+'">')}).join('')+'<div class="r"><button data-a="delph">Remove placeholder</button></div>'}
 else{o+='<h4>'+(L?'Layout':'Master')+'</h4>';if(L)o+=R('Name',I('h','name',L.name))+R('Hide master graphics','<input type="checkbox" data-s="h" data-f="hide" data-c="1" '+(L.hide?'checked':'')+'>');
  o+='<h4>Background</h4>'+R('Colour',I('h','bg',/^#[0-9a-f]{6}$/i.test(h.bg||'')?h.bg:'#ffffff','color'))+R('Gradient','<select data-s="h" data-f="bg"><option value="">Theme / inherit</option><option value="linear-gradient(135deg,#06283d,#0b4f6c)">Ocean</option><option value="linear-gradient(135deg,#2b1055,#4270d2)">Dusk</option><option value="linear-gradient(135deg,#fdfbfb,#ebedee)">Soft grey</option><option value="linear-gradient(180deg,#111827,#1f2937)">Charcoal</option><option value="linear-gradient(135deg,#ffecd2,#fcb69f)">Peach</option></select>')+'<div class="r"><button data-a="bgimg">Picture…</button><button data-a="bgclr">Clear</button></div>'+
  '<h4>Theme overrides</h4>'+R('Text colour',I('h','fg',/^#[0-9a-f]{6}$/i.test(h.fg||'')?h.fg:'#000000','color'))+R('Accent',I('h','ac',/^#[0-9a-f]{6}$/i.test(h.ac||'')?h.ac:'#4c6fff','color'))+
  R('Title font','<select data-s="h" data-f="hf">'+FONTS.map(function(f){return'<option'+(h.hf===f||(!h.hf&&!f)?' selected':'')+'>'+f+'</option>'}).join('')+'</select>')+R('Body font','<select data-s="h" data-f="bf">'+FONTS.map(function(f){return'<option'+(h.bf===f||(!h.bf&&!f)?' selected':'')+'>'+f+'</option>'}).join('')+'</select>')+R('Title px',I('h','ts',h.ts||'','number','data-n="1" placeholder="auto"'))+R('Body px',I('h','bs',h.bs||'','number','data-n="1" placeholder="auto"'))+
  '<div class="r"><button data-a="clrth">Clear overrides</button></div>';
  if(!L){var f=m.ftr||{};o+='<h4>Footer &amp; number style</h4>'+R('Size px',I('f','sz',f.sz||'','number','data-n="1" placeholder="auto"'))+R('Colour',I('f','c',/^#[0-9a-f]{6}$/i.test(f.c||'')?f.c:'#888888','color'))+R('Opacity',I('f','op',f.op==null?'':f.op,'number','data-n="1" step="0.1" min="0" max="1" placeholder="auto"'))+R('From bottom',I('f','bt',f.bt==null?'':f.bt,'number','data-n="1" placeholder="14"'))+'<div style="opacity:.7;margin-top:4px">Footer text and slide numbers are set in Insert › Footer / numbers.</div>'}
  else{o+='<h4>Placeholders</h4><div class="r"><button data-a="addph">+ Add placeholder</button></div>'}
  o+='<div style="opacity:.7;margin-top:10px">Click an object on the slide to edit it. Drag to move, drag the corner square to resize.</div>'}
 $('.pr',dlg).innerHTML=o}
function chg(){css();/* live: no full redraw of props */var m=M(),L=st.id==='m'?null:lay(st.id);var sl=$('.slide',dlg);if(sl){var old=$('.sfm',sl);if(old)old.outerHTML=layerL(L,m)}}
function addItem(o){hpu();var h=held();h.items.push(o);st.sel=['i',h.items.length-1];css();draw()}
function readImg(f,mx,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);var png=/png|svg|gif/.test(f.type);cb(c.toDataURL(png?'image/png':'image/jpeg',.86),im.width/im.height)};im.onerror=function(){say('Could not read that picture')};im.src=r.result};r.readAsDataURL(f)}
function pickImg(cb,mx){var i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=function(){if(i.files[0])readImg(i.files[0],mx,cb)};i.click()}
function applyTo(ids){hpu();if(typeof hpush==='function')hpush(true);deck.slides.forEach(function(s,i){var v=ids(i);if(v)s.lay=v;else delete s.lay});flush();draw()}
function flush(){css();if(typeof save==='function')save();if(typeof hpush==='function')hpush()}
function build(){if(dlg)return;var st0=document.createElement('style');st0.textContent=CSS;document.head.appendChild(st0);
 dlg=document.createElement('dialog');dlg.id='sfm_d';dlg.innerHTML='<div class="g"><div class="tb"><b>Slide Master</b><button data-a="t">+ Text</button><button data-a="r">+ Rectangle</button><button data-a="e">+ Ellipse</button><button data-a="l">+ Line</button><button data-a="i">+ Picture</button><span style="flex:1"></span><button data-a="un">↶ Undo</button><button data-a="re">↷ Redo</button><button data-a="x" class="p">Close master view</button></div><div class="ls"></div><div class="cv"></div><div class="pr"></div><div class="ft"><span id="sfm_n"></span><button data-a="this">Use on this slide</button><button data-a="all">Use on all slides</button><button data-a="auto">Auto by slide type</button><button data-a="snap">Snap slide text to placeholders</button><button data-a="sv">Save master…</button><button data-a="ld">Load master…</button></div></div>';
 document.body.appendChild(dlg);
 dlg.addEventListener('cancel',function(e){e.preventDefault();close()});
 dlg.addEventListener('click',function(e){var b=e.target.closest('[data-a]'),li=e.target.closest('.li');
  if(li&&li.dataset.id){st.id=li.dataset.id;st.sel=null;draw();return}if(!b)return;var a=b.dataset.a,m=ensure(),h=held();
  if(a==='x')close();else if(a==='un')hun(-1);else if(a==='re')hun(1);
  else if(a==='t')addItem({t:'text',x:60,y:480,w:300,h:40,tx:'Your text',fs:20,c:'#888888'});
  else if(a==='r')addItem({t:'rect',x:0,y:0,w:960,h:14,f:'#4c6fff'});else if(a==='e')addItem({t:'ell',x:820,y:30,w:90,h:90,f:'#ffb86b',op:.9});else if(a==='l')addItem({t:'rect',x:60,y:130,w:840,h:3,f:'#4c6fff'});
  else if(a==='i')pickImg(function(u,ar){var w=160;addItem({t:'img',src:u,x:780,y:20,w:w,h:Math.round(w/ar)})},1000);
  else if(a==='dup'){hpu();var c=JSON.parse(JSON.stringify(target()));c.x+=20;c.y+=20;h.items.push(c);st.sel=['i',h.items.length-1];css();draw()}
  else if(a==='del'){hpu();h.items.splice(st.sel[1],1);st.sel=null;css();draw()}
  else if(a==='fr'){hpu();var o=h.items.splice(st.sel[1],1)[0];h.items.push(o);st.sel=['i',h.items.length-1];css();draw()}
  else if(a==='bk'){hpu();var o2=h.items.splice(st.sel[1],1)[0];h.items.unshift(o2);st.sel=['i',0];css();draw()}
  else if(a==='delph'){hpu();delete h.ph[st.sel[1]];st.sel=null;draw()}
  else if(a==='addph'){hpu();var ks=['t','b','b2'].filter(function(x){return!h.ph[x]})[0];if(!ks)return say('A layout can hold a title and two content placeholders');h.ph[ks]=ks==='t'?[60,40,840,80]:ks==='b'?[60,140,840,340]:[490,140,410,340];draw()}
  else if(a==='bgimg')pickImg(function(u){hpu();h.bg=u;flush();draw()},1920);else if(a==='bgclr'){hpu();delete h.bg;flush();draw()}
  else if(a==='clrth'){hpu();['fg','ac','hf','bf','ts','bs'].forEach(function(f){delete h[f]});flush();draw()}
  else if(a==='addl'){hpu();var nl={id:uid(),name:'Custom layout',items:[],ph:{t:[60,40,840,80],b:[60,140,840,340]}};m.layouts.push(nl);st.id=nl.id;st.sel=null;draw()}
  else if(a==='dupl'&&st.id!=='m'){hpu();var cp=JSON.parse(JSON.stringify(lay(st.id)));cp.id=uid();cp.name+=' copy';m.layouts.push(cp);st.id=cp.id;draw()}
  else if(a==='dell'&&st.id!=='m'){if(m.layouts.length<2)return say('Keep at least one layout');hpu();var id=st.id;m.layouts=m.layouts.filter(function(x){return x.id!==id});deck.slides.forEach(function(s){if(s.lay===id)delete s.lay});st.id='m';st.sel=null;flush();draw()}
  else if((a==='up'||a==='dn')&&st.id!=='m'){hpu();var ix=m.layouts.findIndex(function(x){return x.id===st.id}),j=ix+(a==='up'?-1:1);if(j>=0&&j<m.layouts.length){var t=m.layouts[ix];m.layouts[ix]=m.layouts[j];m.layouts[j]=t}draw()}
  else if(a==='this'){hpu();if(st.id==='m')delete deck.slides[cur].lay;else deck.slides[cur].lay=st.id;flush();draw();$('#sfm_n').textContent='Applied to slide '+(cur+1)}
  else if(a==='all'){applyTo(function(){return st.id==='m'?null:st.id});$('#sfm_n').textContent='Applied to all slides'}
  else if(a==='auto'){var T=m.layouts.filter(function(x){return/title slide/i.test(x.name)})[0],C=m.layouts.filter(function(x){return/title and content/i.test(x.name)})[0];applyTo(function(i){return i===0&&T?T.id:C?C.id:null});$('#sfm_n').textContent='First slide → Title Slide, others → Title and Content'}
  else if(a==='snap')snapPh();else if(a==='sv'){var A=document.createElement('a');A.href=URL.createObjectURL(new Blob([JSON.stringify(deck.master)],{type:'application/json'}));A.download='slide-master.json';A.click()}
  else if(a==='ld'){var f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=function(){var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o.layouts||!o.items)throw 0;hpu();deck.master=o;st.id='m';st.sel=null;flush();draw();$('#sfm_n').textContent='Master loaded'}catch(e){say('That file is not a slide master')}};r.readAsText(f.files[0])};f.click()}});
 /* property inputs */
 function setv(e){var x=e.target;if(!x.dataset.s)return;var m=ensure(),v=x.type==='checkbox'?x.checked:(x.dataset.n?(x.value===''?'':parseFloat(x.value)):x.value);
  if(x.dataset.s==='t'){var t=target();if(!t)return;if(x.dataset.f==='op'||x.dataset.n){if(v!==''&&isNaN(v))return}t[x.dataset.f]=v}
  else if(x.dataset.s==='h'){var h=held();if(v===''||v==null)delete h[x.dataset.f];else h[x.dataset.f]=v;if(x.dataset.f==='name'){var li=$('.li.on span',dlg);if(li)li.textContent=v}}
  else if(x.dataset.s==='f'){m.ftr=m.ftr||{};if(v===''||isNaN(v)&&x.dataset.n)delete m.ftr[x.dataset.f];else m.ftr[x.dataset.f]=v}
  else if(x.dataset.s==='p'){var tp=target();if(tp&&!isNaN(v))tp[+x.dataset.i]=v}
  chg();if(x.dataset.s==='t'||x.dataset.s==='p')syncOv()}
 dlg.addEventListener('focusin',function(e){if(e.target.dataset&&e.target.dataset.s)hpu()});
 dlg.addEventListener('input',setv);dlg.addEventListener('change',function(e){setv(e);if(e.target.dataset&&e.target.dataset.c)props();flush()});
 /* drag / resize */
 dlg.addEventListener('pointerdown',function(e){var ob=e.target.closest('#sfm_ov>div');if(!ob){if(e.target.closest('#sfm_w')||e.target.closest('.cv')){if(st.sel){st.sel=null;draw()}}return}
  var kk=ob.dataset.k,h=held(),sel=kk[0]==='i'?['i',+kk.slice(1)]:['p',kk.slice(1)];var rs=!!e.target.dataset.h;
  var same=st.sel&&st.sel[0]===sel[0]&&st.sel[1]===sel[1];st.sel=sel;if(!same){draw();ob=$('#sfm_ov [data-k="'+kk+'"]')}
  var t=target();if(!t)return;hpu();var g=kk[0]==='i'?t:null,arr=kk[0]==='p'?t:null,sx=e.clientX,sy=e.clientY,o0=g?{x:g.x,y:g.y,w:g.w,h:g.h}:{x:arr[0],y:arr[1],w:arr[2],h:arr[3]};
  function mv(ev){var dx=Math.round((ev.clientX-sx)/k),dy=Math.round((ev.clientY-sy)/k),n=rs?{x:o0.x,y:o0.y,w:Math.max(10,o0.w+dx),h:Math.max(4,o0.h+dy)}:{x:o0.x+dx,y:o0.y+dy,w:o0.w,h:o0.h};
   if(g){g.x=n.x;g.y=n.y;g.w=n.w;g.h=n.h}else{arr[0]=n.x;arr[1]=n.y;arr[2]=n.w;arr[3]=n.h}chg();syncOv()}
  function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);props();flush()}
  addEventListener('pointermove',mv);addEventListener('pointerup',up);e.preventDefault()});
 dlg.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;var t=target();if(!t||st.sel[0]!=='i')return;var s=e.shiftKey?10:1,d={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(d){e.preventDefault();hpu();t.x+=d[0];t.y+=d[1];chg();syncOv();props();flush()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();hpu();held().items.splice(st.sel[1],1);st.sel=null;css();draw();flush()}})}
function syncOv(){var h=held(),t=target();if(!t)return;var key=st.sel[0]==='i'?'i'+st.sel[1]:'p'+st.sel[1],d=$('#sfm_ov [data-k="'+key+'"]');if(!d)return;if(st.sel[0]==='i'){d.style.cssText='left:'+t.x+'px;top:'+t.y+'px;width:'+t.w+'px;height:'+t.h+'px;'+(t.r?'transform:rotate('+t.r+'deg)':'')}else{d.style.left=t[0]+'px';d.style.top=t[1]+'px';d.style.width=t[2]+'px';d.style.height=t[3]+'px'}
 var sh=$('.slide',dlg);if(sh&&st.sel[0]==='p'&&st.id!=='m'){var idx={t:0,b:1,b2:2}[st.sel[1]],ss=sh.querySelectorAll(':scope>.s')[idx];if(ss){ss.style.left=t[0]+'px';ss.style.top=t[1]+'px';ss.style.width=t[2]+'px';ss.style.height=t[3]+'px'}}}
function snapPh(){var L=lay(st.id);if(!L||!L.ph)return $('#sfm_n').textContent='Pick a layout (not the master) to snap to';
 var go=function(){var s=$('#frame .slide .s');var os=s?[].slice.call(s.querySelectorAll(':scope>[data-sfo]')):[];if(!os.length){say('Turn the slide into Free layout first (Home › Free layout), then try again');return}
  var txt=function(e){return(e.textContent||'').trim().length},T=os.filter(function(e){return/^H[1-3]$/.test(e.tagName)||e.querySelector('h1,h2')})[0],B=os.filter(function(e){return e!==T&&txt(e)>0&&!e.querySelector('img,svg,canvas,table')}).sort(function(a,b){return txt(b)-txt(a)})[0];
  var put=function(e,b){if(!e||!b)return;e.style.left=b[0]+'px';e.style.top=b[1]+'px';e.style.width=b[2]+'px';e.style.height=b[3]+'px'};put(T,L.ph.t);put(B,L.ph.b);commit();say('Slide text snapped to the '+L.name+' placeholders')};
 var cur_=deck.slides[cur];if(!$('#frame .slide .s>[data-sfo]')){var fb=[].slice.call(document.querySelectorAll('button')).filter(function(b){return(b.textContent||'').trim()==='Free layout'})[0];if(fb){close();fb.click();setTimeout(go,500);return}}close();go()}
function open(id){ensure();css();build();st.id=id&&(id==='m'||lay(id))?id:(lay(deck.slides[cur].lay)?deck.slides[cur].lay:'m');st.sel=null;st.H=[];st.hi=-1;hpu();if(!dlg.open)dlg.showModal();draw();$('#sfm_n').textContent='Editing '+(st.id==='m'?'the master':lay(st.id).name)+' · slide '+(cur+1)+' uses '+(lay(deck.slides[cur].lay)?lay(deck.slides[cur].lay).name:'the master only')}
function close(){if(dlg&&dlg.open)dlg.close();css();if(typeof hpush==='function')hpush(true);render();say('Slide master updated')}
/* quick "Apply layout" menu for the current slide */
function pick(){var m=ensure();css();var d=document.createElement('dialog');d.style.cssText='border:1px solid #2b3244;border-radius:12px;padding:14px;background:#161b28;color:#e8ecf5;font:13px system-ui;min-width:260px';
 d.innerHTML='<b>Apply layout to slide '+(cur+1)+'</b><div style="display:grid;gap:6px;margin:10px 0"></div><button class="btn" data-x="1">Cancel</button>';var g=d.querySelector('div');
 [['','Master only']].concat(m.layouts.map(function(x){return[x.id,x.name]})).forEach(function(x){var b=document.createElement('button');b.className='btn';b.textContent=(deck.slides[cur].lay||'')===x[0]?'✓ '+x[1]:x[1];b.onclick=function(){if(typeof hpush==='function')hpush(true);if(x[0])deck.slides[cur].lay=x[0];else delete deck.slides[cur].lay;d.close();d.remove();css();render();if(typeof hpush==='function')hpush(true);say('Layout: '+x[1])};g.appendChild(b)});
 d.querySelector('[data-x]').onclick=function(){d.close();d.remove()};document.body.appendChild(d);d.showModal()}
window.sfSlideMaster={open:open,pick:pick,layer:layerL,ensure:ensure};
/* toolbar buttons + ribbon */
var tools=$('#tools');function btn(t,tt,fn){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=t;b.title=tt;b.onclick=fn;if(tools)tools.appendChild(b);return b}
btn('Slide Master','Edit the slide master and layouts (like PowerPoint View › Slide Master)',function(){open()});btn('Apply layout','Choose a master layout for this slide',pick);
try{var rb=window.sfRibbon;if(rb&&rb.tabs){var T=rb.tabs;if(T.View)T.View.push(['Master views',['Slide Master','Apply layout']]);else T.View=[['Master views',['Slide Master','Apply layout']]];if(T.Design&&T.Design[2]&&T.Design[2][1])T.Design[2][1].push('Slide Master','Apply layout');rb.render()}}catch(e){}
}catch(e){try{console.error('slide master',e)}catch(_){}}})();
