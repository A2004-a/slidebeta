;
/* JS#262 id=sf_p01_js (L29289-29358) */
(function(){try{
 if(window.sfTableTools)return;
 var bar=document.createElement('div');bar.id='sf_tt';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Table tools');
 var B=[
  ['Rows',[['↑+','Insert row above','ra'],['↓+','Insert row below','rb'],['Row','Delete this row','rd']]],
  ['Columns',[['←+','Insert column left','cl'],['→+','Insert column right','cr'],['Col','Delete this column','cd']]],
  ['Cells',[['Merge →','Merge with the cell on the right','mg'],['Split','Split a merged cell','sp']]],
  ['Look',[['Header','Turn the first row into a header row (or back)','hd'],['Lines','Style: lines between rows','s:lines'],['Grid','Style: full grid','s:grid'],['Zebra','Style: striped rows','s:zebra'],['Filled','Style: filled header','s:fill'],['Plain','Style: no borders','s:plain']]],
  ['Data',[['A→Z','Sort this column A to Z (numbers sorted as numbers)','so'],['Z→A','Sort this column Z to A','sd'],['⇤','Align column left','al:left'],['⇔','Centre column','al:center'],['⇥','Align column right','al:right']]]
 ];
 B.forEach(function(g){var d=document.createElement('div');d.className='g';d.setAttribute('role','group');d.setAttribute('aria-label',g[0]);
  g[1].forEach(function(b){var x=document.createElement('button');x.type='button';x.textContent=b[0];x.title=b[1];x.setAttribute('aria-label',b[1]);x.dataset.a=b[2];d.appendChild(x)});bar.appendChild(d)});
 var cg=document.createElement('div');cg.className='g';cg.innerHTML='<label title="Fill colour of this cell"><span>Fill</span><input type="color" id="sf_tt_fill" value="#3b5bff" aria-label="Cell fill colour"></label><button type="button" data-a="nf" title="Remove this cell\'s fill" aria-label="Remove cell fill">No fill</button>';
 bar.appendChild(cg);document.body.appendChild(bar);
 var act=null;
 function slideRoot(){return document.querySelector('#frame .slide')}
 function cellOf(n){if(!n)return null;var e=n.nodeType===1?n:n.parentElement;var c=e&&e.closest&&e.closest('td,th');if(!c)return null;var s=slideRoot();return s&&s.contains(c)&&c.closest('table')?c:null}
 function place(){if(!act||!act.isConnected){hide();return}
  var t=act.closest('table').getBoundingClientRect(),h=bar.offsetHeight||44,w=bar.offsetWidth||300;
  var y=t.top-h-8;if(y<8)y=Math.min(innerHeight-h-8,t.bottom+8);
  var x=Math.max(8,Math.min(t.left,innerWidth-w-8));bar.style.top=Math.max(8,y)+'px';bar.style.left=x+'px'}
 function show(c){act=c;bar.classList.add('on');place()}
 function hide(){act=null;bar.classList.remove('on')}
 function pres(){var p=document.getElementById('pres');return p&&p.classList.contains('on')}
 document.addEventListener('selectionchange',function(){if(pres()){hide();return}
  var s=getSelection();if(!s||!s.anchorNode)return;if(bar.contains(s.anchorNode))return;
  var c=cellOf(s.anchorNode);if(c)show(c);else if(act&&!bar.contains(document.activeElement))hide()});
 document.addEventListener('mousedown',function(e){if(bar.classList.contains('on')&&!bar.contains(e.target)&&!cellOf(e.target)&&!e.target.closest('#frame'))hide()},true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bar.classList.contains('on')&&!pres())hide()});
 addEventListener('resize',place);
 var fr=document.getElementById('frame');if(fr)fr.addEventListener('scroll',place,true);
 bar.addEventListener('mousedown',function(e){if(e.target.closest('button'))e.preventDefault()});
 function mk(tag,from){var n=document.createElement(tag);for(var i=0;i<from.attributes.length;i++)n.setAttribute(from.attributes[i].name,from.attributes[i].value);n.innerHTML=from.innerHTML;return n}
 function blank(like){var n=document.createElement(like.tagName.toLowerCase());if(like.hasAttribute('contenteditable'))n.setAttribute('contenteditable',like.getAttribute('contenteditable'));var st=like.getAttribute('style');if(st)n.setAttribute('style',st);n.innerHTML='<br>';return n}
 function clearLook(t){[].forEach.call(t.querySelectorAll('td,th'),function(c){['background','background-color','border','border-top','border-bottom','border-left','border-right'].forEach(function(p){c.style.removeProperty(p)})});[].forEach.call(t.rows,function(r){r.style.removeProperty('background')})}
 function style(t,k){clearLook(t);var rows=[].slice.call(t.rows);
  var line='1px solid var(--cd,#8884)';
  if(k==='lines'){return}
  if(k==='plain'){[].forEach.call(t.querySelectorAll('td,th'),function(c){c.style.borderBottom='0'});return}
  if(k==='grid'){[].forEach.call(t.querySelectorAll('td,th'),function(c){c.style.border=line})}
  if(k==='zebra'){rows.forEach(function(r,i){if(i>0&&i%2===0)[].forEach.call(r.cells,function(c){c.style.background='rgba(128,128,128,.14)'})})}
  if(k==='fill'){if(rows[0])[].forEach.call(rows[0].cells,function(c){c.style.background='var(--ac,#3b5bff)';c.style.color='#fff'})}}
 function colIdx(c){return c.cellIndex}
 function sortCol(t,ci,dir){var rows=[].slice.call(t.rows);if(rows.length<3)return;var head=rows[0].querySelector('th')?rows.shift():null;
  var num=function(s){var n=parseFloat(String(s).replace(/[^0-9.\-]/g,''));return isNaN(n)?null:n};
  rows.sort(function(a,b){var x=(a.cells[ci]||{}).textContent||'',y=(b.cells[ci]||{}).textContent||'';var nx=num(x),ny=num(y);var r=(nx!==null&&ny!==null)?nx-ny:x.localeCompare(y,undefined,{numeric:true,sensitivity:'base'});return dir*r});
  var p=rows[0].parentNode;rows.forEach(function(r){p.appendChild(r)})}
 function done(c){try{commit()}catch(e){}if(c&&c.isConnected){c.focus&&c.focus();show(c)}else place()}
 function run(a){if(!act||!act.isConnected)return;var c=act,t=c.closest('table'),r=c.parentElement,ci=colIdx(c),msg='';
  if(a==='ra'||a==='rb'){var n=document.createElement('tr');[].forEach.call(r.cells,function(x){n.appendChild(blank(x.tagName==='TH'&&a==='rb'?document.createElement('td'):x))});if(a==='ra')r.parentNode.insertBefore(n,r);else r.parentNode.insertBefore(n,r.nextSibling);
    [].forEach.call(n.cells,function(x){x.removeAttribute('colspan')});return done(n.cells[Math.min(ci,n.cells.length-1)])}
  if(a==='rd'){if(t.rows.length<2){toast('A table needs at least one row');return}var nx=r.nextElementSibling||r.previousElementSibling;r.remove();return done(nx&&nx.cells[Math.min(ci,nx.cells.length-1)])}
  if(a==='cl'||a==='cr'){var f=null;[].forEach.call(t.rows,function(row){var ref=row.cells[Math.min(ci,row.cells.length-1)];if(!ref)return;var n=blank(ref);n.removeAttribute('colspan');if(a==='cl')row.insertBefore(n,ref);else row.insertBefore(n,ref.nextSibling);if(row===r)f=n});return done(f)}
  if(a==='cd'){if(r.cells.length<2){toast('A table needs at least one column');return}[].slice.call(t.rows).forEach(function(row){var x=row.cells[Math.min(ci,row.cells.length-1)];if(x)x.remove()});return done(r.cells[Math.min(ci,r.cells.length-1)])}
  if(a==='mg'){var nx2=c.nextElementSibling;if(!nx2){toast('There is no cell to the right to merge with');return}var tx=(nx2.textContent||'').trim();c.colSpan=(c.colSpan||1)+(nx2.colSpan||1);if(tx&&tx!==(c.textContent||'').trim())c.appendChild(document.createTextNode(' '+tx));nx2.remove();return done(c)}
  if(a==='sp'){var n2=c.colSpan||1;if(n2<2){toast('This cell is not merged');return}c.removeAttribute('colspan');for(var i=1;i<n2;i++)c.parentNode.insertBefore(blank(c),c.nextSibling);return done(c)}
  if(a==='hd'){var first=t.rows[0],isH=first.querySelector('th');var cells=[].slice.call(first.cells);cells.forEach(function(x){var n=mk(isH?'td':'th',x);x.parentNode.replaceChild(n,x);if(x===c)c=n});return done(c)}
  if(a.indexOf('s:')===0){style(t,a.slice(2));return done(c)}
  if(a==='so'||a==='sd'){sortCol(t,ci,a==='so'?1:-1);return done(c)}
  if(a.indexOf('al:')===0){var v=a.slice(3);[].forEach.call(t.rows,function(row){var x=row.cells[Math.min(ci,row.cells.length-1)];if(x)x.style.textAlign=v});return done(c)}
  if(a==='nf'){c.style.removeProperty('background');return done(c)}}
 function toast(m){try{if(typeof window.sfToast==='function')return window.sfToast(m)}catch(e){}var s=document.getElementById('stat');if(s)s.textContent=m}
 bar.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b.dataset.a)run(b.dataset.a)});
 var fill=bar.querySelector('#sf_tt_fill');
 fill.addEventListener('input',function(){if(act&&act.isConnected){act.style.background=fill.value}});
 fill.addEventListener('change',function(){if(act&&act.isConnected)done(act)});
 window.sfTableTools={version:'plan-step-01',run:run,bar:bar,active:function(){return act}};
}catch(e){try{console.error('plan01',e)}catch(_){}}})();
;
/* JS#263 id=sf_p01_fix (L29360-29368) */
/* Plan step 1 (bug fix): the "Add your first slide" start overlay stayed on top after you added a table/box with the toolbar buttons (it only went away when you typed). It now goes as soon as the slide has content. */
(function(){try{
 var _c=window.commit;if(typeof _c!=='function'||_c.__sfp1)return;
 var empty=/^\s*<div class="s"><\/div>\s*$/;
 window.commit=function(){var r=_c.apply(this,arguments);try{if(!empty.test(deck.slides[cur].h||'')){var o=document.querySelectorAll('#frame .sfempty');for(var i=0;i<o.length;i++)o[i].remove()}}catch(e){}return r};
 window.commit.__sfp1=1;
}catch(e){try{console.error('plan01fix',e)}catch(_){}}})();
;
/* JS#264 id=sf_p02_js (L29381-29439) */
(function(){try{
 if(window.sfGrid)return;
 var W=960,H=540,KEY='sf-grid-v1',st={show:false,snap:false,rul:false,step:20};
 try{var q=JSON.parse(localStorage.getItem(KEY)||'null');if(q)for(var k in st)if(k in q)st[k]=q[k]}catch(e){}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
 var g=document.createElement('div');g.id='sf_grid';g.setAttribute('aria-hidden','true');
 var rt=document.createElement('div'),rl=document.createElement('div');rt.id='sf_rt';rl.id='sf_rl';rt.setAttribute('aria-hidden','true');rl.setAttribute('aria-hidden','true');
 document.body.appendChild(g);document.body.appendChild(rt);document.body.appendChild(rl);
 function slide(){return document.querySelector('#frame .slide')}
 function pres(){var p=document.getElementById('pres');return p&&p.classList.contains('on')}
 var busy=0;
 function draw(){busy=0;var s=slide();var vis=s&&!pres()&&s.getBoundingClientRect().width>40&&!(btn&&btn.offsetParent);/* the expanded More-tools panel (where this button lives) overlaps the slide, so the overlay steps aside while it is open */
  if(!vis){g.style.display=rt.style.display=rl.style.display='none';return}
  var r=s.getBoundingClientRect(),k=r.width/W,px=st.step*k;
  if(st.show){g.style.cssText='display:block;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;background-image:linear-gradient(to right,rgba(120,140,255,.38) 1px,transparent 1px),linear-gradient(to bottom,rgba(120,140,255,.38) 1px,transparent 1px);background-size:'+px+'px '+px+'px'}else g.style.display='none';
  if(st.rul){var T=18,tk=60,svgT='',svgL='';
   for(var x=0;x<=W;x+=20){var big=x%tk===0,xx=x*k;svgT+='<line x1="'+xx+'" x2="'+xx+'" y1="'+(big?4:12)+'" y2="'+T+'" stroke="currentColor" opacity=".6"/>'+(big?'<text x="'+(xx+2)+'" y="10" fill="currentColor">'+x+'</text>':'')}
   for(var y=0;y<=H;y+=20){var bg=y%tk===0,yy=y*k;svgL+='<line y1="'+yy+'" y2="'+yy+'" x1="'+(bg?4:12)+'" x2="'+T+'" stroke="currentColor" opacity=".6"/>'+(bg?'<text x="1" y="'+(yy+10)+'" fill="currentColor">'+y+'</text>':'')}
   rt.style.cssText='display:block;left:'+r.left+'px;top:'+(r.top-T)+'px;width:'+r.width+'px;height:'+T+'px';rt.innerHTML='<svg width="'+r.width+'" height="'+T+'">'+svgT+'</svg>';
   rl.style.cssText='display:block;left:'+(r.left-T)+'px;top:'+r.top+'px;width:'+T+'px;height:'+r.height+'px';rl.innerHTML='<svg width="'+T+'" height="'+r.height+'">'+svgL+'</svg>'}
  else{rt.style.display=rl.style.display='none'}
  var tl=document.getElementById('tools'),tb=tl?tl.getBoundingClientRect().bottom:0;
  [[g,r.top],[rt,r.top-18],[rl,r.top]].forEach(function(a){a[0].style.clipPath=tb>a[1]?'inset('+Math.ceil(tb-a[1])+'px 0 0 0)':'none'})}
 function sched(){if(!busy){busy=1;requestAnimationFrame(draw)}}
 var sig='',iv=0;
 function watch(){var on=st.show||st.rul;if(on&&!iv){iv=setInterval(function(){var s=slide(),t=document.getElementById('tools');if(!s)return;var r=s.getBoundingClientRect(),tb=t?t.getBoundingClientRect().bottom:0,n=[r.left,r.top,r.width,tb].map(Math.round).join()+(btn&&btn.offsetParent?'o':'c');if(n!==sig){sig=n;sched()}},200)}else if(!on&&iv){clearInterval(iv);iv=0}}
 var mo=null,so=null;
 function attach(){var s=slide();if(!s)return;if(mo)mo.disconnect();mo=new MutationObserver(sched);mo.observe(s,{attributes:true,attributeFilter:['style','class']});if(window.ResizeObserver){if(so)so.disconnect();so=new ResizeObserver(sched);so.observe(s)}sched()}
 var fr=document.getElementById('frame');
 if(fr){new MutationObserver(function(){attach()}).observe(fr,{childList:true})}
 addEventListener('resize',sched);addEventListener('scroll',sched,true);
 var pr=document.getElementById('pres');if(pr)new MutationObserver(sched).observe(pr,{attributes:true,attributeFilter:['class']});
 var tl0=document.getElementById('tools');if(tl0&&window.ResizeObserver)new ResizeObserver(sched).observe(tl0);
 attach();setTimeout(sched,800);
 /* snap on drop */
 var d0=null;
 document.addEventListener('pointerdown',function(e){var f=e.target.closest&&e.target.closest('#frame .slide .fx');if(!f||!st.snap||e.altKey){d0=null;return}var o={el:f,l:parseFloat(f.style.left)||0,t:parseFloat(f.style.top)||0,w:f.style.width,h:f.style.height};d0=o},true);
 document.addEventListener('pointerup',function(){var o=d0;d0=null;if(!o||!st.snap)return;setTimeout(function(){var f=o.el;if(!f.isConnected)return;
  var l=parseFloat(f.style.left)||0,t=parseFloat(f.style.top)||0;if(Math.abs(l-o.l)<.5&&Math.abs(t-o.t)<.5)return;if(f.style.width!==o.w||f.style.height!==o.h)return;
  var w=f.offsetWidth,h=f.offsetHeight,S=st.step,near=function(a,b){return Math.abs(a-b)<.75};
  var cx=near(l+w/2,W/2),ex=near(l,0)||near(l+w,W),cy=near(t+h/2,H/2),ey=near(t,0)||near(t+h,H);
  var nl=(cx||ex)?l:Math.round(l/S)*S,nt=(cy||ey)?t:Math.round(t/S)*S;
  if(nl!==l||nt!==t){f.style.left=nl+'px';f.style.top=nt+'px';try{commit()}catch(e){}}},30)},true);
 /* menu */
 var m=document.createElement('div');m.id='sf_gm';m.setAttribute('role','dialog');m.setAttribute('aria-label','Grid and rulers');
 m.innerHTML='<label><input type="checkbox" data-k="show"> Show grid</label><label><input type="checkbox" data-k="snap"> Snap to grid</label><label><input type="checkbox" data-k="rul"> Rulers</label><label>Grid size <select data-k="step"><option>10</option><option>20</option><option>30</option><option>40</option><option>60</option></select></label><div style="font-size:12px;opacity:.7;padding:4px 6px">Hold Alt while dragging to skip snapping. Ctrl+\' toggles the grid.</div>';
 document.body.appendChild(m);
 function sync(){m.querySelectorAll('[data-k]').forEach(function(i){var k=i.dataset.k;if(i.type==='checkbox')i.checked=!!st[k];else i.value=String(st[k])});btn.setAttribute('aria-pressed',st.show||st.snap||st.rul?'true':'false')}
 m.addEventListener('change',function(e){var i=e.target;if(!i.dataset.k)return;st[i.dataset.k]=i.type==='checkbox'?i.checked:+i.value;save();sync();sched();watch()});
 var btn=document.createElement('button');btn.type='button';btn.className='btn';btn.id='sf_grid_btn';btn.textContent='▦ Grid';btn.title='Grid, snap and rulers (Ctrl+\')';btn.setAttribute('aria-haspopup','dialog');
 var tools=document.getElementById('tools');if(tools){tools.appendChild(btn)}else document.body.appendChild(btn);
 btn.addEventListener('click',function(e){e.stopPropagation();if(m.classList.contains('on')){m.classList.remove('on');return}sync();var r=btn.getBoundingClientRect();m.style.top=(r.bottom+6)+'px';m.style.left=Math.max(8,Math.min(r.left,innerWidth-230))+'px';m.classList.add('on')});
 document.addEventListener('click',function(e){if(!m.contains(e.target)&&e.target!==btn)m.classList.remove('on')});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')m.classList.remove('on');if((e.ctrlKey||e.metaKey)&&e.key==="'"){e.preventDefault();st.show=!st.show;save();sync();sched();watch()}});
 sync();watch();
 window.sfGrid={state:st,redraw:sched};
}catch(e){try{console.error('plan02',e)}catch(_){}}})();
;
/* JS#265 id=sf_p03_js (L29450-29489) */
(function(){try{
 if(!window.sfPlan){
  window.sfPlan={
   pops:[],
   closeAll:function(){this.pops.forEach(function(p){p.classList.remove('on')})},
   /* adds a button to the tool row and a popover that fills itself via build(el) each time it opens */
   add:function(id,label,title,build){var self=this,b=document.createElement('button');b.type='button';b.className='btn';b.id=id+'_btn';b.textContent=label;b.title=title;b.setAttribute('aria-haspopup','dialog');
    var p=document.createElement('div');p.className='sfp-pop';p.id=id+'_pop';p.setAttribute('role','dialog');p.setAttribute('aria-label',title);document.body.appendChild(p);self.pops.push(p);
    var t=document.getElementById('tools');if(t)t.appendChild(b);else document.body.appendChild(b);
    b.addEventListener('click',function(e){e.stopPropagation();var was=p.classList.contains('on');self.closeAll();if(was)return;p.innerHTML='';build(p,function(){p.classList.remove('on')});var r=b.getBoundingClientRect();p.style.top=Math.min(r.bottom+6,innerHeight-120)+'px';p.style.left=Math.max(8,Math.min(r.left,innerWidth-Math.min(520,innerWidth*.94)-8))+'px';p.classList.add('on')});
    return{btn:b,pop:p,open:function(){b.click()}}},
   toast:function(m){var s=document.getElementById('stat');if(s)s.textContent=m;try{if(typeof window.sfToast==='function')window.sfToast(m)}catch(e){}}
  };
  document.addEventListener('click',function(e){var inside=false;try{inside=(e.composedPath?e.composedPath():[]).some(function(n){return n&&n.classList&&n.classList.contains('sfp-pop')})}catch(x){}if(!inside&&!e.target.closest('.sfp-pop'))window.sfPlan.closeAll()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')window.sfPlan.closeAll()});
 }
 if(window.sfFontPairs)return;
 var PAIRS=[
  ['Classic','Georgia','Trebuchet MS'],['Modern clean','Segoe UI','Segoe UI'],['Editorial','Palatino Linotype','Gill Sans MT'],
  ['Bold headline','Impact','Calibri'],['Business','Cambria','Calibri'],['Newspaper','Times New Roman','Arial'],
  ['Friendly','Verdana','Georgia'],['Elegant','Garamond','Century Gothic'],['Tech','Consolas','Arial'],['Warm book','Book Antiqua','Tahoma'],
  ['Rounded','Trebuchet MS','Verdana'],['Strong serif','Rockwell','Calibri']];
 var st=document.createElement('style');st.id='sf_p03_font';document.head.appendChild(st);
 function fonts(){return window.deck&&deck.cfg&&deck.cfg.fonts||null}
 function paint(){var f=fonts();st.textContent=f?'body .slide h1,body .slide h2,body .slide h3,body .slide .big,body .slide .q{font-family:"'+f.h+'",Georgia,serif}\nbody .slide{font-family:"'+f.b+'","Segoe UI",sans-serif}':''}
 function set(h,b){if(!deck.cfg||typeof deck.cfg!=='object')deck.cfg={};if(h)deck.cfg.fonts={h:h,b:b};else delete deck.cfg.fonts;paint();try{save()}catch(e){}}
 ['render','stage'].forEach(function(n){var o=window[n];if(typeof o!=='function'||o.__p03)return;window[n]=function(){var r=o.apply(this,arguments);try{paint()}catch(e){}return r};window[n].__p03=1});
 paint();
 /* PowerPoint export: the file's theme fonts follow the chosen pair (text boxes use theme fonts, so they change with it in PowerPoint) */
 try{var Px=window.sfPx;if(Px&&typeof Px.post==='function'&&!Px.post.__p03){var _p=Px.post;Px.post=function(blob){var f=fonts();if(f&&Px.thl)Px.thl.forEach(function(t){if(t){t.hf=f.h;t.bf=f.b}});return _p.call(this,blob)};Px.post.__p03=1}}catch(e){}
 var ui=sfPlan.add('sf_p03','Aa Fonts','Font pairs for the whole deck',function(p,close){
  var cur=fonts();p.insertAdjacentHTML('beforeend','<h4>Heading + body font pairs (whole deck)</h4>');
  PAIRS.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='sfp-i'+(cur&&cur.h===x[1]&&cur.b===x[2]?' on':'');b.setAttribute('aria-label',x[0]+': '+x[1]+' with '+x[2]);
   b.innerHTML='<div style="font:700 20px \''+x[1]+'\',serif">'+x[0]+' · Heading</div><div style="font:14px \''+x[2]+'\',sans-serif;opacity:.8">'+x[1]+' + '+x[2]+' — body text looks like this.</div>';
   b.onclick=function(){set(x[1],x[2]);sfPlan.toast('Fonts: '+x[1]+' + '+x[2]);close()};p.appendChild(b)});
  var r=document.createElement('button');r.type='button';r.className='sfp-i';r.textContent='↺ Back to the theme fonts';r.onclick=function(){set(null);sfPlan.toast('Theme fonts restored');close()};p.appendChild(r)});
 window.sfFontPairs={pairs:PAIRS,set:set,get:fonts,ui:ui};
}catch(e){try{console.error('plan03',e)}catch(_){}}})();
;
/* JS#266 id=sf_p04_js (L29500-29516) */
(function(){try{
 if(window.sfIcons||!window.sfPlan)return;
 var L=sfIconLibrary;
 var NS='<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
 function insert(name,inner){var h='<div class="fx sficon" role="img" aria-label="'+name+' icon" style="left:420px;top:200px;width:120px;height:120px">'+NS+inner+'</svg></div>';addfx(h)}
 var ui=sfPlan.add('sf_p04','◇ Icons','Icon library ('+L.length+' icons, change colour with the colour tool)',function(p,close){
  var q=document.createElement('input');q.type='search';q.className='sfp-s';q.placeholder='Search icons: arrow, money, team, security…';q.setAttribute('aria-label','Search icons');
  var g=document.createElement('div');g.className='sfp-ig';var cnt=document.createElement('div');cnt.style.cssText='font-size:12px;opacity:.7;margin:8px 4px 0';
  p.appendChild(q);p.appendChild(g);p.appendChild(cnt);
  function draw(){var t=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean),n=0;g.innerHTML='';
   L.forEach(function(x){if(t.every(function(w){return (x[0]+' '+x[1]).indexOf(w)>-1})){n++;var b=document.createElement('button');b.type='button';b.title=x[0];b.setAttribute('aria-label','Insert '+x[0]+' icon');b.innerHTML=NS+x[2]+'</svg>';b.onclick=function(){insert(x[0],x[2]);close()};g.appendChild(b)}});
   cnt.textContent=n?n+' icons · click to add, drag to move, resize with W+ / H+':'No icon matches. Try another word.'}
  q.addEventListener('input',draw);q.addEventListener('keydown',function(e){e.stopPropagation()});draw();setTimeout(function(){q.focus()},30)});
 window.sfIcons={count:L.length,list:L,insert:insert,ui:ui};
}catch(e){try{console.error('plan04',e)}catch(_){}}})();
;
/* JS#267 id=sf_p05_js (L29533-29626) */
(function(){try{
 if(window.sfWordArt||!window.sfPlan)return;
 /* every inline property an effect may set; the values that were there before are stored on the element so "Remove effect" restores them */
 var PROPS=['color','-webkit-text-fill-color','background-image','-webkit-background-clip','background-clip','-webkit-text-stroke','paint-order','text-shadow','letter-spacing','text-transform','filter','width','margin-left','margin-right'];
 function stack(n,dx,dy,col){var s=[];for(var i=1;i<=n;i++)s.push((dx*i)+'px '+(dy*i)+'px 0 '+col);return s}
 function grad(g,a){var o={'color':a||'#888','-webkit-text-fill-color':'transparent','background-image':g,'-webkit-background-clip':'text','background-clip':'text'};return o}
 /* n = how many colour pickers apply; fit = gradient text needs the box to hug the text */
 var FX=[
  {id:'outline',name:'Outline',n:1,a:'#ffffff',b:'#000000',css:function(a){return{'color':a,'-webkit-text-fill-color':'transparent','-webkit-text-stroke':'2px '+a}}},
  {id:'neon',name:'Neon glow',n:2,a:'#22d3ee',b:'#0891b2',css:function(a,b){return{'color':'#ffffff','text-shadow':'0 0 6px '+a+',0 0 14px '+a+',0 0 28px '+a+',0 0 50px '+b}}},
  {id:'glow',name:'Soft glow',n:1,a:'#fde047',b:'#000000',css:function(a){return{'color':a,'text-shadow':'0 0 12px '+a+',0 0 30px '+a+'aa'}}},
  {id:'gradient',name:'Gradient',n:2,a:'#f97316',b:'#ec4899',fit:1,css:function(a,b){return grad('linear-gradient(90deg,'+a+','+b+')',a)}},
  {id:'rainbow',name:'Rainbow',n:0,a:'#ef4444',b:'#3b82f6',fit:1,css:function(){return grad('linear-gradient(90deg,#ef4444,#f97316,#facc15,#22c55e,#06b6d4,#6366f1,#d946ef)','#f97316')}},
  {id:'chrome',name:'Chrome',n:0,a:'#9aa4b2',b:'#2b3340',fit:1,css:function(){var o=grad('linear-gradient(180deg,#ffffff 0%,#9aa4b2 45%,#2b3340 50%,#c9d1dc 58%,#ffffff 100%)','#9aa4b2');o.filter='drop-shadow(0 2px 2px rgba(0,0,0,.45))';return o}},
  {id:'gold',name:'Gold',n:0,a:'#d4a017',b:'#7a5200',fit:1,css:function(){var o=grad('linear-gradient(180deg,#fff3b0 0%,#f4c430 35%,#7a5200 52%,#ffd75e 75%,#fff3b0 100%)','#d4a017');o.filter='drop-shadow(0 2px 2px rgba(0,0,0,.4))';return o}},
  {id:'fire',name:'Fire',n:0,a:'#f97316',b:'#dc2626',fit:1,css:function(){var o=grad('linear-gradient(180deg,#fde047 0%,#f97316 55%,#dc2626 100%)','#f97316');o.filter='drop-shadow(0 0 10px rgba(249,115,22,.65))';return o}},
  {id:'ice',name:'Ice',n:0,a:'#38bdf8',b:'#ffffff',fit:1,css:function(){var o=grad('linear-gradient(180deg,#ffffff 0%,#a5f3fc 50%,#38bdf8 100%)','#38bdf8');o.filter='drop-shadow(0 0 8px rgba(56,189,248,.7))';return o}},
  {id:'extrude',name:'3D block',n:2,a:'#fde047',b:'#b45309',css:function(a,b){return{'color':a,'text-shadow':stack(8,1,1,b).concat(['12px 14px 20px rgba(0,0,0,.4)']).join(',')}}},
  {id:'longshadow',name:'Long shadow',n:2,a:'#ffffff',b:'#1e3a8a',css:function(a,b){return{'color':a,'text-shadow':stack(34,1,1,b).join(',')}}},
  {id:'retro',name:'Retro',n:2,a:'#fde047',b:'#ec4899',css:function(a,b){return{'color':a,'text-shadow':'4px 4px 0 '+b+',8px 8px 0 '+a+'66','letter-spacing':'.04em'}}},
  {id:'emboss',name:'Emboss',n:1,a:'#cbd5e1',b:'#000000',css:function(a){return{'color':a,'text-shadow':'-1px -1px 1px rgba(255,255,255,.9),1px 1px 2px rgba(0,0,0,.5)'}}},
  {id:'engrave',name:'Engrave',n:1,a:'#475569',b:'#000000',css:function(a){return{'color':a,'text-shadow':'0 1px 0 rgba(255,255,255,.55),0 -1px 0 rgba(0,0,0,.45)'}}},
  {id:'glitch',name:'Glitch',n:1,a:'#ffffff',b:'#000000',css:function(a){return{'color':a,'text-shadow':'3px 0 #ff2d55,-3px 0 #00e5ff'}}},
  {id:'comic',name:'Comic',n:2,a:'#fde047',b:'#ec4899',css:function(a,b){return{'color':a,'-webkit-text-stroke':'6px #111111','paint-order':'stroke fill','text-shadow':'5px 5px 0 '+b}}},
  {id:'sticker',name:'Sticker',n:1,a:'#3b5bff',b:'#000000',css:function(a){return{'color':a,'-webkit-text-stroke':'10px #ffffff','paint-order':'stroke fill','filter':'drop-shadow(0 4px 6px rgba(0,0,0,.35))'}}},
  {id:'hollow',name:'Hollow + shadow',n:2,a:'#22d3ee',b:'#ec4899',css:function(a,b){return{'color':a,'-webkit-text-fill-color':'transparent','-webkit-text-stroke':'2px '+a,'text-shadow':'4px 4px 0 '+b}}},
  {id:'stamp',name:'Stamp',n:1,a:'#ef4444',b:'#000000',css:function(a){return{'color':a,'text-transform':'uppercase','letter-spacing':'.12em','-webkit-text-stroke':'1px '+a,'text-shadow':'0 0 1px '+a}}},
  {id:'spaced',name:'Spaced caps',n:1,a:'#ffffff',b:'#000000',css:function(a){return{'color':a,'text-transform':'uppercase','letter-spacing':'.3em'}}}
 ];
 function byId(id){for(var i=0;i<FX.length;i++)if(FX[i].id===id)return FX[i];return null}
 function selNow(){try{return typeof sel!=='undefined'?sel:null}catch(e){return null}}
 var last=null,cur=FX[3],ca=cur.a,cb=cur.b;
 function usable(el){return !!(el&&el.isConnected&&el.nodeType===1&&!/^(IMG|TABLE|SVG|VIDEO|AUDIO)$/i.test(el.tagName)&&(el.textContent||'').trim()&&el.closest&&el.closest('#frame .slide'))}
 function target(){var s=selNow();if(usable(s)){last=s;return s}return usable(last)?last:null}
 function save(){try{commit()}catch(e){}}
 function clear(el){
  var o=el.getAttribute('data-wa-o');
  if(o!==null){var m={};try{m=JSON.parse(o)||{}}catch(e){}
   PROPS.forEach(function(p){if(m[p])el.style.setProperty(p,m[p]);else el.style.removeProperty(p)})}
  el.removeAttribute('data-wa');el.removeAttribute('data-wa-o');el.removeAttribute('data-wa-c');
  if(!el.getAttribute('style'))el.removeAttribute('style')}
 function apply(el,fx,a,b,quiet){
  if(!usable(el)||!fx)return false;
  clear(el);
  var o={};PROPS.forEach(function(p){var v=el.style.getPropertyValue(p);if(v)o[p]=v});
  el.setAttribute('data-wa-o',JSON.stringify(o));
  var css=fx.css(a,b);
  if(fx.fit){var cs=getComputedStyle(el);if(cs.position!=='absolute'&&cs.position!=='fixed'){css.width='fit-content';if(cs.textAlign==='center'||cs.textAlign==='-webkit-center'){css['margin-left']='auto';css['margin-right']='auto'}else if(cs.textAlign==='right'||cs.textAlign==='end'){css['margin-left']='auto'}}}
  Object.keys(css).forEach(function(p){el.style.setProperty(p,css[p])});
  el.setAttribute('data-wa',fx.id);el.setAttribute('data-wa-c',a+','+b);
  if(!quiet)save();
  return true}
 function insert(fx,a,b){
  var h='<div class="fx" contenteditable="true" style="left:120px;top:190px;width:720px;text-align:center;padding:10px;font:900 96px/1.1 \'Trebuchet MS\',\'Segoe UI\',sans-serif">WordArt</div>';
  addfx(h);var s=selNow();if(s){last=s;if(fx)apply(s,fx,a,b)}return s}
 var note,pa,pb,rowC;
 function noteText(){var t=target();if(!note)return;
  if(!t){note.textContent='Nothing selected: click a text box or heading on the slide, or pick an effect to add new WordArt text.';return}
  var cur0=t.getAttribute('data-wa'),n=(t.textContent||'').trim().replace(/\s+/g,' ');if(n.length>34)n=n.slice(0,33)+'…';
  note.textContent='Applies to: “'+n+'”'+(cur0?' · now: '+(byId(cur0)||{name:cur0}).name:'')}
 function showPickers(){if(!rowC)return;pa.parentNode.style.display=cur.n>=1?'':'none';pb.parentNode.style.display=cur.n>=2?'':'none'}
 function pick(fx,grid){
  cur=fx;ca=fx.a;cb=fx.b;pa.value=ca;pb.value=cb;showPickers();
  [].forEach.call(grid.children,function(c){c.classList.toggle('on',c.dataset.id===fx.id)});
  var t=target();
  if(t){apply(t,fx,ca,cb);sfPlan.toast('Text effect: '+fx.name)}
  else{insert(fx,ca,cb);sfPlan.toast('Added WordArt text: '+fx.name+' (type over the word “WordArt”)')}
  noteText()}
 var ui=sfPlan.add('sf_p05','WordArt','WordArt-style text effects: outline, neon, gold, 3D and more',function(p,close){
  p.insertAdjacentHTML('beforeend','<h4>Text effects (select a text box first)</h4>');
  note=document.createElement('div');note.className='sfp-wn';note.setAttribute('aria-live','polite');p.appendChild(note);
  rowC=document.createElement('div');rowC.className='sfp-wr';
  rowC.innerHTML='<label>Colour 1 <input type="color" aria-label="Effect colour 1"></label><label>Colour 2 <input type="color" aria-label="Effect colour 2"></label><button type="button" data-k="new">＋ New WordArt</button><button type="button" data-k="rm">↺ Remove effect</button>';
  p.appendChild(rowC);
  var ins=rowC.querySelectorAll('input');pa=ins[0];pb=ins[1];pa.value=ca;pb.value=cb;showPickers();
  var grid=document.createElement('div');grid.className='sfp-wa';p.appendChild(grid);
  FX.forEach(function(fx){
   var b=document.createElement('button');b.type='button';b.dataset.id=fx.id;b.setAttribute('aria-label','Text effect '+fx.name);if(fx===cur)b.className='on';
   var pv=document.createElement('span');pv.className='pv';pv.textContent='Word';
   var c=fx.css(fx.a,fx.b);Object.keys(c).forEach(function(k){pv.style.setProperty(k,c[k])});
   var cp=document.createElement('span');cp.className='cp';cp.textContent=fx.name;b.appendChild(pv);b.appendChild(cp);
   b.onclick=function(){pick(fx,grid)};grid.appendChild(b)});
  function recolour(){ca=pa.value;cb=pb.value;var t=target();if(t&&t.getAttribute('data-wa')===cur.id){apply(t,cur,ca,cb,true)}}
  function recommit(){var t=target();if(t&&t.getAttribute('data-wa')===cur.id){apply(t,cur,ca,cb)}}
  [pa,pb].forEach(function(i){i.addEventListener('input',recolour);i.addEventListener('change',recommit);i.addEventListener('keydown',function(e){e.stopPropagation()})});
  rowC.addEventListener('click',function(e){var k=e.target.closest('button');if(!k)return;
   if(k.dataset.k==='new'){insert(cur,ca,cb);sfPlan.toast('Added WordArt text: '+cur.name);noteText()}
   else if(k.dataset.k==='rm'){var t=target();if(t&&t.hasAttribute('data-wa')){clear(t);save();sfPlan.toast('Text effect removed')}else sfPlan.toast('This text has no effect to remove');noteText()}});
  var t0=target();if(t0&&t0.getAttribute('data-wa-c')){var q=t0.getAttribute('data-wa-c').split(','),f0=byId(t0.getAttribute('data-wa'));if(f0){cur=f0;ca=q[0]||f0.a;cb=q[1]||f0.b;pa.value=ca;pb.value=cb;showPickers();[].forEach.call(grid.children,function(c){c.classList.toggle('on',c.dataset.id===f0.id)})}}
  noteText()});
 window.sfWordArt={effects:FX,apply:function(el,id,a,b){var fx=byId(id);return apply(el,fx,a||fx.a,b||fx.b)},clear:function(el){clear(el);save()},insert:function(id){var fx=byId(id||'gradient');return insert(fx,fx.a,fx.b)},target:target,ui:ui};
}catch(e){try{console.error('plan05',e)}catch(_){}}})();
