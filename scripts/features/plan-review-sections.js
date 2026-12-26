;
/* JS#279 id=sf_p12_js (L30651-30752) */
/* Step 12 · comments and review mode: pin a comment to a spot on the slide, reply in threads, resolve, step through comments one by one in review mode (editing paused), and export everything as text */
(function(){try{
 if(window.sfReview||!window.sfPlan)return;
 var KA='slidebeta-author',KP='sf_cm_pins',review=false,placing=false,filter='open',active=null,sig='',pend=false,armDel=null;
 function $(s,r){return (r||document).querySelector(s)}
 function el(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
 function author(){try{return localStorage.getItem(KA)||''}catch(e){return''}}
 function setAuthor(v){v=String(v||'').trim().slice(0,30);if(!v)return;try{localStorage.setItem(KA,v)}catch(e){}}
 function me(){return author()||'Me'}
 function showPins(){try{return localStorage.getItem(KP)!=='0'}catch(e){return true}}
 function fmt(ts){try{return new Date(ts).toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return''}}
 function nm(){return (window.deck&&(deck.name||deck.title))||'SlideBeta deck'}
 function curI(){try{return typeof cur==='number'?cur:0}catch(e){return 0}}
 function all(){var o=[];if(!window.deck||!deck.slides)return o;deck.slides.forEach(function(s,i){['cm','cmt'].forEach(function(k){(s[k]||[]).forEach(function(c){if(c&&typeof c==='object')o.push({i:i,k:k,c:c})})})});return o}
 function aut(it){return it.c.a||(it.k==='cmt'?'Note':'Someone')}
 function list(){return all().filter(function(it){return filter==='all'||(filter==='open'?!it.c.done:!!it.c.done)})}
 function counts(){var a=all(),o=0;a.forEach(function(it){if(!it.c.done)o++});return{open:o,done:a.length-o,slides:new Set(a.map(function(x){return x.i})).size}}
 function pinned(i){return all().filter(function(it){return it.i===i&&typeof it.c.x==='number'&&typeof it.c.y==='number'}).sort(function(a,b){return (a.c.ts||0)-(b.c.ts||0)})}
 function persist(){try{save()}catch(e){}try{side()}catch(e){}refresh(true)}
 function say(m){sfPlan.toast(m)}
 /* ---------- actions ---------- */
 function add(i,text,x,y){text=String(text||'').trim();if(!text)return null;var s=deck.slides[i];if(!s)return null;var c={a:me(),t:text.slice(0,1000),ts:Date.now()};if(typeof x==='number'){c.x=Math.round(x*10)/10;c.y=Math.round(y*10)/10}(s.cm=s.cm||[]).push(c);persist();return c}
 function reply(it,text){text=String(text||'').trim();if(!text)return;(it.c.r=it.c.r||[]).push({a:me(),t:text.slice(0,1000),ts:Date.now()});persist()}
 function resolve(it,v){it.c.done=!!v;persist()}
 function del(it){var s=deck.slides[it.i],a=s&&s[it.k];if(!a)return;var k=a.indexOf(it.c);if(k>=0)a.splice(k,1);if(!a.length)delete s[it.k];if(active===it.c)active=null;persist()}
 function exportText(){var L=['# Review comments: '+nm()],n=0;all().forEach(function(it){n++;var c=it.c;L.push('','## Slide '+(it.i+1)+' · '+(c.done?'Resolved':'Open'),'**'+aut(it)+'** ('+fmt(c.ts)+'): '+c.t);(c.r||[]).forEach(function(r){L.push('  - Reply from '+(r.a||'Someone')+': '+r.t)})});if(!n)L.push('','No comments yet.');return L.join('\n')}
 function copyAll(){var t=exportText();try{navigator.clipboard.writeText(t).then(function(){say('Comments copied')},function(){dl()})}catch(e){dl()}}
 function dl(){try{var b=new Blob([exportText()],{type:'text/markdown'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='review-comments.md';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);say('Comments downloaded')}catch(e){say('Could not download the comments')}}
 /* ---------- thread card ---------- */
 function card(it,box){box.textContent='';var c=it.c,d=el('div',null,'cc'+(c.done?' dn':'')),n=pinned(it.i).indexOf(it);
  d.appendChild(el('small',(n>=0?'Pin '+(n+1)+' · ':'')+'Slide '+(it.i+1)+' · '+aut(it)+' · '+fmt(c.ts)+(c.done?' · resolved':'')));d.appendChild(el('p',c.t));
  (c.r||[]).forEach(function(r){var q=el('div',null,'rp');q.appendChild(el('small',(r.a||'Someone')+' · '+fmt(r.ts)));q.appendChild(el('p',r.t));d.appendChild(q)});
  var ta=el('textarea');ta.rows=2;ta.placeholder='Reply…';ta.setAttribute('aria-label','Reply');ta.addEventListener('keydown',function(e){e.stopPropagation()});d.appendChild(ta);
  var rw=el('div',null,'rw'),b1=el('button','Reply','pri'),b2=el('button',c.done?'Re-open':'Resolve'),b3=el('button',armDel===c?'Tap again to delete':'Delete');b1.type=b2.type=b3.type='button';b1.disabled=true;
  ta.addEventListener('input',function(){b1.disabled=!ta.value.trim()});
  b1.onclick=function(){reply(it,ta.value)};b2.onclick=function(){resolve(it,!c.done)};
  b3.onclick=function(){if(armDel===c){armDel=null;del(it);closePop()}else{armDel=c;b3.textContent='Tap again to delete';setTimeout(function(){if(armDel===c){armDel=null;try{b3.textContent='Delete'}catch(e){}}},4000)}};
  rw.append(b1,b2,b3);d.appendChild(rw);box.appendChild(d)}
 /* ---------- floating popover (new comment or thread) ---------- */
 var pop=el('div');pop.id='sf_cm_pop';pop.className='sfcm';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Comment');document.body.appendChild(pop);
 function closePop(){pop.classList.remove('on');pop.textContent='';pop._it=null}
 function place(px,py){if(innerWidth<=700)return;var w=Math.min(320,innerWidth*.94);pop.style.left=Math.max(8,Math.min(px+18,innerWidth-w-8))+'px';pop.style.top=Math.max(8,Math.min(py-14,innerHeight-320))+'px'}
 function openThread(it,px,py){closePop();pop._it=it;active=it.c;var h=el('h4','Comment'),x=el('button','Close');x.type='button';x.onclick=closePop;h.appendChild(x);pop.appendChild(h);var box=el('div');pop.appendChild(box);card(it,box);place(px,py);pop.classList.add('on');refresh(true)}
 function openNew(i,x,y,px,py){closePop();var h=el('h4','New comment'),cx=el('button','Cancel');cx.type='button';cx.onclick=closePop;h.appendChild(cx);pop.appendChild(h);
  var nmI=el('input');nmI.type='text';nmI.value=author();nmI.placeholder='Your name';nmI.setAttribute('aria-label','Your name');nmI.maxLength=30;nmI.addEventListener('keydown',function(e){e.stopPropagation()});
  var ta=el('textarea');ta.rows=3;ta.placeholder='Write a comment…';ta.setAttribute('aria-label','Comment');ta.addEventListener('keydown',function(e){e.stopPropagation()});
  var b=el('button','Add comment','pri');b.type='button';b.disabled=true;ta.addEventListener('input',function(){b.disabled=!ta.value.trim()});
  b.onclick=function(){setAuthor(nmI.value);var c=add(i,ta.value,x,y);closePop();if(c){active=c;var it=all().filter(function(q){return q.c===c})[0];say('Comment added')}};
  pop.append(nmI,ta,b);place(px,py);pop.classList.add('on');setTimeout(function(){try{ta.focus()}catch(e){}},30)}
 /* ---------- overlay: pins and the click-catcher ---------- */
 var ov=el('div');ov.id='sf_cm_ov';document.body.appendChild(ov);
 function slideRect(){var s=$('#frame .slide');if(!s)return null;var r=s.getBoundingClientRect();return r.width>20?r:null}
 function presenting(){var p=$('#pres');return !!(p&&p.classList.contains('on'))}
 function refresh(force){if(pend&&!force)return;pend=true;requestAnimationFrame(function(){pend=false;try{paint(force)}catch(e){}})}
 function paint(force){
  var i=curI(),P=pinned(i),c=counts();
  try{var _bt=(review?'Reviewing':'Review')+(c.open?' ('+c.open+')':'');if(ui.btn.textContent!==_bt)ui.btn.textContent=_bt}catch(e){}
  var presOn=presenting(),needPins=!presOn&&(review||placing||(showPins()&&P.length>0));
  if(!needPins){if(ov.firstChild){ov.textContent='';sig=''}return}
  var r=slideRect();
  var show=!!r&&needPins;
  var s=[show,r&&[r.left|0,r.top|0,r.width|0,r.height|0].join(),i,review,placing,showPins(),active&&active.ts,P.map(function(it){return it.c.ts+':'+(it.c.done?1:0)+':'+it.c.x+':'+it.c.y}).join()].join('|');
  if(s===sig&&!force)return;sig=s;ov.textContent='';if(!show)return;
  if(review||placing){var ct=el('div',null,'catch');ct.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';ct.setAttribute('aria-label','Tap where the comment belongs');
   ct.addEventListener('click',function(e){var q=slideRect();if(!q)return;var x=(e.clientX-q.left)/q.width*100,y=(e.clientY-q.top)/q.height*100;placing=false;refresh(true);openNew(curI(),x,y,e.clientX,e.clientY)});ov.appendChild(ct)}
  if(showPins()||review)P.forEach(function(it,n){var b=el('button',String(n+1),'pin'+(it.c.done?' dn':'')+(active===it.c?' on':''));b.type='button';
   b.style.left=(r.left+it.c.x/100*r.width)+'px';b.style.top=(r.top+it.c.y/100*r.height)+'px';b.setAttribute('aria-label','Comment '+(n+1)+' by '+aut(it)+(it.c.done?' (resolved)':''));b.title=aut(it)+': '+it.c.t.slice(0,60);
   b.addEventListener('click',function(e){e.stopPropagation();var q=b.getBoundingClientRect();if(review){closePop();select(it)}else openThread(it,q.right,q.top)});ov.appendChild(b)})}
 var _fr12=$('#frame'),_pr12=$('#pres'),_wk12=$('#work');
 if(_fr12&&window.MutationObserver)new MutationObserver(function(){refresh()}).observe(_fr12,{childList:true});
 if(_pr12&&window.MutationObserver)new MutationObserver(function(){refresh()}).observe(_pr12,{attributes:true,attributeFilter:['class']});
 if(_fr12&&window.ResizeObserver)new ResizeObserver(function(){refresh()}).observe(_fr12);
 if(_wk12)_wk12.addEventListener('scroll',function(){refresh()},{passive:true});
 addEventListener('resize',function(){refresh()});
 ['render','stage','go'].forEach(function(n){var o=window[n];if(typeof o!=='function'||o.__p12)return;window[n]=function(){var r=o.apply(this,arguments);try{refresh()}catch(e){}return r};window[n].__p12=1});
 /* ---------- review mode ---------- */
 var rv=el('div');rv.id='sf_rv';rv.className='sfcm';rv.setAttribute('role','region');rv.setAttribute('aria-label','Review mode');document.body.appendChild(rv);
 function select(it){active=it.c;if(it.i!==curI()){try{go(it.i)}catch(e){}}refresh(true);drawRv()}
 function step(d){var L=list();if(!L.length)return;var k=L.findIndex(function(it){return it.c===active});k=k<0?(d>0?0:L.length-1):(k+d+L.length)%L.length;select(L[k]);closePop()}
 function drawRv(){if(!review)return;rv.textContent='';var h=el('h4','Review mode'),ex=el('button','Exit review','pri');ex.type='button';ex.onclick=function(){setReview(false)};h.appendChild(ex);rv.appendChild(h);
  rv.appendChild(el('div','Editing is paused. Tap the slide to leave a comment where you tap.','ban'));
  var nmI=el('input');nmI.type='text';nmI.value=author();nmI.placeholder='Your name (shown on your comments)';nmI.setAttribute('aria-label','Your name');nmI.maxLength=30;nmI.addEventListener('keydown',function(e){e.stopPropagation()});nmI.addEventListener('change',function(){setAuthor(nmI.value)});rv.appendChild(nmI);
  var fs=el('select');fs.setAttribute('aria-label','Show comments');[['open','Open comments'],['resolved','Resolved comments'],['all','All comments']].forEach(function(o){var op=el('option',o[1]);op.value=o[0];if(o[0]===filter)op.selected=true;fs.appendChild(op)});fs.onchange=function(){filter=fs.value;active=null;drawRv();refresh(true)};rv.appendChild(fs);
  var L=list(),k=L.findIndex(function(it){return it.c===active}),nv=el('div',null,'nav'),pv=el('button','◀ Prev'),nx=el('button','Next ▶'),ct=el('span',L.length?((k>=0?k+1:'–')+' of '+L.length):'None');pv.type=nx.type='button';pv.disabled=nx.disabled=!L.length;pv.onclick=function(){step(-1)};nx.onclick=function(){step(1)};nv.append(pv,ct,nx);rv.appendChild(nv);
  var box=el('div');rv.appendChild(box);if(k>=0)card(L[k],box);else if(!L.length)box.appendChild(el('div',filter==='open'?'No open comments. Tap the slide to add one.':'Nothing here.','none'));
  var g=el('button','＋ Comment on this slide (no pin)');g.type='button';g.onclick=function(){openNew(curI(),null,null,innerWidth-380,120)};rv.appendChild(g);
  if(L.length){rv.appendChild(el('h5','All '+filter+' comments'));L.forEach(function(it){var b=el('button','S'+(it.i+1)+' · '+aut(it)+': '+it.c.t,'li'+(it.c===active?' on':''));b.type='button';b.onclick=function(){closePop();select(it)};rv.appendChild(b)})}
  var rw=el('div',null,'rw'),c1=el('button','Copy as text'),c2=el('button','Download .md');c1.type=c2.type='button';c1.onclick=copyAll;c2.onclick=dl;rw.append(c1,c2);rv.appendChild(rw)}
 function setReview(v){review=!!v;document.body.classList.toggle('sf-reviewing',review);rv.classList.toggle('on',review);closePop();placing=false;if(review){active=null;drawRv()}else rv.textContent='';refresh(true);say(review?'Review mode on. Editing is paused.':'Review mode off')}
 /* pause editing while reviewing: toolbar, keys and drops are blocked, navigation stays */
 document.addEventListener('click',function(e){if(!review)return;var t=e.target;if(!t||!t.closest)return;if(t.closest('#tools')&&!t.closest('#sf_p12_btn')){e.preventDefault();e.stopImmediatePropagation();say('Review mode is on. Exit it to edit.')}},true);
 document.addEventListener('keydown',function(e){if(!review)return;var t=e.target;if(t&&t.closest&&t.closest('#sf_rv,#sf_cm_pop'))return;var k=e.key||'';
  if(/^(Arrow(Left|Right)|PageUp|PageDown|Home|End|Tab|Escape|F\d+)$/.test(k))return;if((e.ctrlKey||e.metaKey)&&/^[cap]$/i.test(k))return;e.preventDefault();e.stopImmediatePropagation()},true);
 ['paste','drop','cut'].forEach(function(n){document.addEventListener(n,function(e){if(!review)return;var t=e.target;if(t&&t.closest&&t.closest('#sf_rv,#sf_cm_pop'))return;e.preventDefault();e.stopImmediatePropagation()},true)});
 document.addEventListener('pointerdown',function(e){var t=e.target;if(pop.classList.contains('on')&&t&&t.closest&&!t.closest('#sf_cm_pop')&&!t.closest('.pin')&&!t.closest('#sf_rv'))closePop()},true);
 /* ---------- launcher ---------- */
 var ui=sfPlan.add('sf_p12','Review','Comments and review mode: pin comments on a slide, reply, resolve, step through them',function(p,close){
  p.classList.add('sfcm');var c=counts();p.appendChild(el('h4','Comments and review'));
  p.appendChild(el('div',c.open+' open · '+c.done+' resolved · on '+c.slides+' slide'+(c.slides===1?'':'s'),'none'));
  var rw=el('div',null,'rw'),b1=el('button',review?'Exit review mode':'▶ Start review mode','pri'),b2=el('button','Pin a comment on the slide');b1.type=b2.type='button';
  b1.onclick=function(){close();setReview(!review)};b2.onclick=function(){close();if(review){say('Tap the slide to add a comment');return}placing=true;refresh(true);say('Tap the slide where the comment belongs')};rw.append(b1,b2);p.appendChild(rw);
  var lb=el('label'),cb=el('input');cb.type='checkbox';cb.checked=showPins();cb.onchange=function(){try{localStorage.setItem(KP,cb.checked?'1':'0')}catch(e){}refresh(true)};lb.append(cb,document.createTextNode('Show comment pins on the slide'));p.appendChild(lb);
  var r2=el('div',null,'rw'),c1=el('button','Copy all comments'),c2=el('button','Download (.md)'),c3=el('button','Resolve all on this slide');c1.type=c2.type=c3.type='button';c1.onclick=copyAll;c2.onclick=dl;
  c3.onclick=function(){var n=0;all().forEach(function(it){if(it.i===curI()&&!it.c.done){it.c.done=true;n++}});persist();say(n?'Resolved '+n+' comment'+(n>1?'s':''):'Nothing open on this slide');close()};r2.append(c1,c2,c3);p.appendChild(r2);
  p.appendChild(el('div','Pins and replies are saved with the file. The 💬 Comments button still lists every comment.','none'))});
 window.sfReview={add:add,reply:reply,resolve:resolve,remove:del,all:all,list:list,start:function(){setReview(true)},stop:function(){setReview(false)},isOn:function(){return review},next:function(){step(1)},prev:function(){step(-1)},exportText:exportText,setFilter:function(f){filter=f;drawRv();refresh(true)},ui:ui};
 refresh(true);
}catch(e){try{console.error('plan12',e)}catch(_){}}})();
;
/* JS#280 id=sf-p12-help (L30753-30753) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p12]'))hp.insertAdjacentHTML('beforeend','<table data-p12><tr><td>Comments and review mode</td><td>The “👁 Review” button starts review mode: editing is paused, you tap the slide to pin a comment exactly where it belongs, reply in a thread, resolve it, and step through every open comment with Prev and Next. You can also pin a single comment without review mode, hide the pins, resolve everything on a slide, and copy or download all comments as text. Comments added through MCP show up here too. Pins and replies are saved with the file and never appear in the presentation or the PowerPoint download</td></tr></table>')}catch(e){}})();
;
/* JS#281 id=sf_p13_js (L30755-30836) */
/* Plan step 13 · slide sections: coloured collapsible headers in the slide list, sections that follow their slides when you move/delete/copy them, a manager panel (rename, colour, reorder, copy, remove, present, skip) and PowerPoint section export */
(function(){try{
if(window.sfSections||!window.sfPlan)return;
var COL=['#7c3aed','#2563eb','#0d9488','#16a34a','#d97706','#dc2626','#db2777','#475569'],K=['sec','secid','secc'],LS='sf13-collapsed',prev=null,drag=null;
var CO=new Set();try{CO=new Set(JSON.parse(localStorage.getItem(LS)||'[]'))}catch(e){}
function keep(){try{localStorage.setItem(LS,JSON.stringify(Array.from(CO)))}catch(e){}}
function uid(){return 's'+Math.random().toString(36).slice(2,9)}
function say(m){sfPlan.toast(m)}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function secs(){var S=deck.slides,o=[];S.forEach(function(s,i){if(s.sec)o.push({id:s.secid||('i'+i),n:s.sec,c:(s.secc|0)%COL.length,from:i,to:i,m:s});else if(o.length)o[o.length-1].to=i});
 if(o.length&&o[0].from>0)o.unshift({id:'def',n:'Default section',c:7,from:0,to:o[0].from-1,m:null,def:1});return o}
/* markers live on the first slide of a section; this keeps them on the right slide after moves, deletes and copies */
function norm(){var S=deck.slides,ch=0,seen={};
 S.forEach(function(s){if(!s.sec)return;if(!s.secid)s.secid=uid(),ch=1;else if(seen[s.secid]){K.forEach(function(k){delete s[k]});ch=1;return}seen[s.secid]=1});
 if(prev){var inD=new Set(S),known=new Set(prev.order);if(prev.order.some(function(x){return inD.has(x)}))prev.secs.forEach(function(P){
  /* the same slide with new contents (an edit from outside, undo, reopening) still carries its own marker */
  if(S.some(function(s){return s!==P.m&&s.sec&&s.secid===P.id}))return;
  var oth=P.mem.filter(function(x){return x!==P.m&&inD.has(x)});if(!oth.length)return;
  var i=S.indexOf(P.m),ok=i>=0&&P.m.secid===P.id;
  if(ok&&(oth.indexOf(S[i+1])>=0||(S[i+1]&&!known.has(S[i+1])))&&oth.every(function(x){return S.indexOf(x)>i}))return;
  var f=oth.sort(function(a,b){return S.indexOf(a)-S.indexOf(b)})[0];if(f.sec)return;
  K.forEach(function(k){if(P.m[k]!==undefined){f[k]=P.m[k];if(ok)delete P.m[k]}});ch=1})}
 prev={order:S.slice(),secs:secs().filter(function(s){return!s.def}).map(function(s){return{id:s.id,m:s.m,mem:S.slice(s.from,s.to+1)}})};
 if(ch)try{save()}catch(e){}}
function sideEl(){return document.getElementById('side')}
function header(s,n){var h=document.createElement('div');h.className='sf13h';h.dataset.id=s.id;if(s.def)h.dataset.def=1;h.style.setProperty('--c',COL[s.c]);h.draggable=!s.def;h.setAttribute('role','button');h.tabIndex=0;
 h.title=s.def?'Slides before the first section':'Click to fold. Double-click to rename. Drag to move the whole section.';
 var t=document.createElement('span');t.className='t';var b=document.createElement('b');b.textContent=s.n;var c=document.createElement('small');c.textContent=n+(n===1?' slide':' slides');h.append(t,b,c);return h}
function decorate(){var sd=sideEl();if(!sd)return;sd.querySelectorAll('.sf13h').forEach(function(n){n.remove()});
 var L=secs(),it=sd.querySelectorAll('.item');if(!L.length||it.length!==deck.slides.length)return;
 L.forEach(function(s){if(it[s.from])sd.insertBefore(header(s,s.to-s.from+1),it[s.from])});reveal()}
function reveal(){var sd=sideEl();if(!sd)return;var L=secs(),it=sd.querySelectorAll('.item');if(it.length!==deck.slides.length)return;
 L.forEach(function(s){var c=CO.has(s.id);for(var i=s.from;i<=s.to;i++)if(it[i])it[i].classList.toggle('sf13x',c&&i!==cur);
  var h=sd.querySelector('.sf13h[data-id="'+s.id+'"]');if(h){h.classList.toggle('shut',c);h.firstChild.textContent=c?'▸':'▾'}})}
function redo(){prev=null;render();try{save()}catch(e){}}
function reorder(L,a,b){var S=deck.slides,parts=L.map(function(s){return S.slice(s.from,s.to+1)}),x=parts.splice(a,1)[0],cs=S[cur];parts.splice(b,0,x);deck.slides=[].concat.apply([],parts);cur=Math.max(0,deck.slides.indexOf(cs));redo()}
function move(k,d){var L=secs(),b=k+d,lo=L[0]&&L[0].def?1:0;if(b<lo||b>=L.length||L[k].def)return say('Cannot move it further');reorder(L,k,b)}
async function addHere(){var S=deck.slides,s=S[cur];if(!s)return;if(s.sec){return rename(secs().filter(function(x){return x.from===cur})[0])}
 var n=secs().filter(function(x){return!x.def}).length,v=(await sfPrompt('Name for the new section, starting at slide '+(cur+1),'Section '+(n+1)));if(!v||!v.trim())return;
 s.sec=v.trim().slice(0,40);s.secid=uid();s.secc=n%COL.length;redo();say('Section “'+s.sec+'” starts at slide '+(cur+1))}
async function rename(s){if(!s||!s.m)return;var v=(await sfPrompt('Rename section',s.n));if(v&&v.trim()){s.m.sec=v.trim().slice(0,40);redo()}}
function recolor(s){if(!s||!s.m)return;s.m.secc=((s.m.secc|0)+1)%COL.length;redo()}
function dup(s){var S=deck.slides,c=S.slice(s.from,s.to+1).map(function(x){return JSON.parse(JSON.stringify(x))});K.forEach(function(k){delete c[0][k]});
 c[0].sec=(s.def?'Default section':s.n)+' copy';c[0].secid=uid();c[0].secc=s.def?0:s.c;S.splice.apply(S,[s.to+1,0].concat(c));cur=s.to+1;redo();say('Section copied')}
async function remove(s,withSlides){var S=deck.slides;if(s.def&&!withSlides)return say('Slides before the first section stay in the default section');
 if(withSlides){if(s.to-s.from+1>=S.length)return say('A deck needs at least one slide');if(!(await sfConfirm('Delete section “'+s.n+'” and its '+(s.to-s.from+1)+' slide(s)?')))return;S.splice(s.from,s.to-s.from+1);cur=Math.max(0,Math.min(cur,S.length-1));CO.delete(s.id)}
 else K.forEach(function(k){delete s.m[k]});redo()}
function skip(s){var S=deck.slides.slice(s.from,s.to+1),all=S.every(function(x){return x.hide});S.forEach(function(x){if(all)delete x.hide;else x.hide=1});redo();say(all?'Slides will be shown again':'Slides will be skipped in the show')}
function present(s){var b=Array.prototype.slice.call(document.querySelectorAll('button')).filter(function(x){return/Custom show/.test(x.textContent)})[0];if(!b)return say('Presenting needs the Custom show button');
 var op=window.prompt;window.prompt=function(){return(s.from+1)+'-'+(s.to+1)};try{b.click()}finally{window.prompt=op}}
function fold(s,v){if(v===undefined)v=!CO.has(s.id);if(v)CO.add(s.id);else CO.delete(s.id);keep();reveal()}
function all(v){secs().forEach(function(s){if(v)CO.add(s.id);else CO.delete(s.id)});keep();reveal()}
var _s=side;side=function(){try{norm()}catch(e){console.error('p13',e)}var r=_s.apply(this,arguments);try{decorate()}catch(e){console.error('p13',e)}return r};
var _g=go;go=function(){var r=_g.apply(this,arguments);try{reveal()}catch(e){}return r};
var sd=sideEl();
sd.addEventListener('click',function(e){var h=e.target.closest('.sf13h');if(!h)return;e.stopPropagation();var s=secs().filter(function(x){return x.id===h.dataset.id})[0];if(s)fold(s)},true);
sd.addEventListener('dblclick',function(e){var h=e.target.closest('.sf13h');if(!h||h.dataset.def)return;rename(secs().filter(function(x){return x.id===h.dataset.id})[0])});
sd.addEventListener('keydown',function(e){var h=e.target.closest&&e.target.closest('.sf13h');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();h.click()}},true);
sd.addEventListener('dragstart',function(e){var h=e.target.closest&&e.target.closest('.sf13h');if(h&&!h.dataset.def){drag=h.dataset.id;try{e.dataTransfer.setData('text/plain','');e.dataTransfer.effectAllowed='move'}catch(x){}}});
sd.addEventListener('dragend',function(){drag=null});
sd.addEventListener('drop',function(e){var h=e.target.closest('.sf13h');if(!drag||!h)return;e.preventDefault();var L=secs(),a=L.findIndex(function(x){return x.id===drag}),b=L.findIndex(function(x){return x.id===h.dataset.id});drag=null;if(a>=0&&b>=0&&a!==b&&!L[b].def)reorder(L,a,b)});
/* PowerPoint section list, written into presentation.xml by the exporter */
window.sfSecXml=function(SL){if(!SL.some(function(s){return s.sec}))return'';var o=[],c=null;SL.forEach(function(s,i){if(s.sec){c={n:s.sec,ids:[]};o.push(c)}else if(!c){c={n:'Default Section',ids:[]};o.push(c)}c.ids.push(256+i)});
 return'<p:extLst><p:ext uri="{521415D9-36F7-43E2-AB2F-B90AF26B5E84}"><p14:sectionLst xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main">'+o.map(function(x,k){return'<p14:section name="'+esc(x.n)+'" id="{0000000'+(k%10)+'-0000-4000-8000-'+('000000000000'+(k+1)).slice(-12)+'}"><p14:sldIdLst>'+x.ids.map(function(i){return'<p14:sldId id="'+i+'"/>'}).join('')+'</p14:sldIdLst></p14:section>'}).join('')+'</p14:sectionLst></p:ext></p:extLst>'};
/* panel */
Array.prototype.slice.call(document.querySelectorAll('#tools button')).forEach(function(b){if(b.textContent.trim()==='§ Sections')b.remove()});
function btn(t,tt,f){var b=document.createElement('button');b.type='button';b.textContent=t;b.title=tt;b.onclick=f;return b}
sfPlan.add('sf_p13','§ Sections','Sections: group slides, colour, fold, reorder, copy, present',function(p){p.classList.add('sf13p');
 (function draw(){p.textContent='';var h=document.createElement('h4');h.textContent='Sections';p.appendChild(h);var L=secs();
  if(!L.length){var e=document.createElement('div');e.className='none';e.textContent='No sections yet. Go to the slide where a group begins and add one. It runs until the next section.';p.appendChild(e)}
  L.forEach(function(s,k){var r=document.createElement('div'),a=function(f){return function(){var v=f();draw();if(v&&v.then)v.then(draw)}};r.className='r';var d=document.createElement('button');d.type='button';d.className='sw';d.style.background=COL[s.c];d.title=s.def?'':'Change colour';d.onclick=a(function(){recolor(s)});
   var nm=document.createElement('span');nm.className='nm';var b=document.createElement('b');b.textContent=s.n;var sm=document.createElement('small');sm.textContent='Slides '+(s.from+1)+(s.to>s.from?'–'+(s.to+1):'')+' · '+(s.to-s.from+1);nm.append(b,sm);
   r.append(d,nm,btn('Go','Go to the first slide',function(){go(s.from)}),btn(CO.has(s.id)?'▸':'▾','Fold or unfold in the slide list',a(function(){fold(s)})));
   if(!s.def)r.append(btn('✎','Rename',a(function(){return rename(s)})),btn('▲','Move section up',a(function(){move(k,-1)})),btn('▼','Move section down',a(function(){move(k,1)})));
   r.append(btn('▶','Present only this section',function(){p.classList.remove('on');present(s)}),btn('⧉','Copy section',a(function(){dup(s)})),btn('⊘','Skip or show its slides in the show',a(function(){skip(s)})));
   if(!s.def)r.append(btn('✕','Remove the section, keep its slides',a(function(){return remove(s)})));r.append(btn('🗑','Delete section and its slides',a(function(){remove(s,1)})));p.appendChild(r)});
  var f=document.createElement('div');f.className='rw';f.append(btn('＋ Section at slide '+(cur+1),'Start a new section at the current slide',function(){addHere().then(draw)}),btn('Fold all','Fold every section',function(){all(1);draw()}),btn('Unfold all','Unfold every section',function(){all(0);draw()}));p.appendChild(f);
  var n=document.createElement('div');n.className='none';n.textContent='Sections follow their slides when you move, copy or delete them. They are saved in the file and exported to PowerPoint.';p.appendChild(n)})()});
var st=document.createElement('style');st.textContent='#side .sf13h{display:flex;align-items:center;gap:6px;flex:none;margin:8px 2px 3px;padding:5px 8px;border-left:5px solid var(--c);background:rgba(127,127,127,.14);border-radius:6px;font:12px system-ui;cursor:pointer;white-space:nowrap;overflow:hidden}#side .sf13h b{overflow:hidden;text-overflow:ellipsis;flex:1}#side .sf13h small{opacity:.65}#side .sf13h .t{width:12px;color:var(--c)}#side .sf13h.shut{opacity:.8}#side .sf13h:focus-visible{outline:2px solid var(--c)}#side .item.sf13x{display:none}#side .item .pxs{display:none}.sf13p{width:min(520px,94vw);max-height:70vh;overflow:auto}.sf13p h4{margin:0 0 8px}.sf13p .r{display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:5px 0;border-bottom:1px solid rgba(127,127,127,.25)}.sf13p .nm{flex:1 1 120px;min-width:90px}.sf13p .nm b,.sf13p .nm small{display:block}.sf13p .nm small{opacity:.65}.sf13p .sw{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.7);padding:0;cursor:pointer}.sf13p .r button{padding:3px 7px}.sf13p .rw{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.sf13p .none{opacity:.7;font-size:12px;margin-top:8px}';document.head.appendChild(st);
window.sfSections={list:secs,add:addHere,rename:rename,move:move,copy:dup,remove:remove,fold:fold,foldAll:all,present:present,norm:norm};
try{side()}catch(e){}
}catch(e){try{console.error('plan13',e)}catch(_){}}})();
;
/* JS#282 id=sf-p13-help (L30837-30837) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p13]'))hp.insertAdjacentHTML('beforeend','<table data-p13><tr><td>Slide sections</td><td>The “§ Sections” button manages sections: add one at the current slide, rename, colour, copy, move up or down, present only that section, skip its slides, or remove it. In the slide list, click a section bar to fold it, double-click to rename, drag it to move the whole section. Sections follow their slides when you move, copy or delete them, are saved with the file and are written into the PowerPoint export.</td></tr></table>')}catch(e){}})();
;
/* JS#283 id=sf_p14_js (L30838-30885) */
/* Plan step 14 · bulk actions on selected slides: Ctrl/⌘-click or Shift-click in the slide list (or "Select" mode on touch screens), then duplicate, delete, skip, move, transition, theme, section, present or export just those slides */
(function(){try{
if(window.sfBulk||!window.sfPlan)return;
var SEL=new Set(),anchor=null,MODE=false;
function say(m){sfPlan.toast(m)}
function pt(){try{_fc()}catch(e){}try{hpush()}catch(e){}}
function idx(){var o=[];deck.slides.forEach(function(s,i){if(SEL.has(s))o.push(i)});return o}
function prune(){var st=new Set(deck.slides);SEL.forEach(function(s){if(!st.has(s))SEL.delete(s)})}
function paint(){prune();var it=document.querySelectorAll('#side .item');if(it.length===deck.slides.length)it.forEach(function(e,i){e.classList.toggle('sf14s',SEL.has(deck.slides[i]))});bar()}
function set(arr,msg){pt();var cs=deck.slides[cur];deck.slides=arr;var k=arr.indexOf(cs);cur=k>=0?k:Math.max(0,Math.min(cur,arr.length-1));render();try{save()}catch(e){}paint();say(msg)}
function each(f,msg){if(!SEL.size)return;pt();SEL.forEach(f);render();try{save()}catch(e){}paint();say(msg)}
function pick(f,label){SEL.clear();deck.slides.forEach(function(s,i){if(f(s,i))SEL.add(s)});paint();say(label+': '+SEL.size+' slide'+(SEL.size===1?'':'s'))}
var B=document.createElement('div');B.id='sf14b';B.setAttribute('role','toolbar');B.setAttribute('aria-label','Selected slides');document.body.appendChild(B);
function mk(t,tt,f){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=t;b.title=tt;b.onclick=f;return b}
function opts(src,ph,f){var s=document.createElement('select');s.className='btn';s.setAttribute('aria-label',ph);var o=document.createElement('option');o.textContent=ph;o.value='\u0001';s.appendChild(o);
 var q=document.querySelector(src);if(q)Array.prototype.slice.call(q.options).forEach(function(x,i){if(src==='#str'&&i===0)return;var p=document.createElement('option');p.value=x.value;p.textContent=x.textContent;s.appendChild(p)});
 s.onchange=function(){if(s.value!=='\u0001')f(s.value,s.options[s.selectedIndex].textContent);s.value='\u0001'};return s}
function dup(){var o=[],n=0;deck.slides.forEach(function(s){o.push(s);if(SEL.has(s)){var c=JSON.parse(JSON.stringify(s));['sec','secid','secc','zid'].forEach(function(k){delete c[k]});o.push(c);n++}});set(o,'Duplicated '+n+' slides')}
async function del2(){var n=SEL.size;if(n>=deck.slides.length)return say('A deck needs at least one slide');if(!(await sfConfirm('Delete '+n+' selected slide'+(n>1?'s':'')+'? Undo brings them back.')))return;var k=deck.slides.filter(function(s){return!SEL.has(s)});SEL.clear();set(k,'Deleted '+n+' slides')}
function skip(){var all=idx().every(function(i){return deck.slides[i].hide});each(function(s){if(all)delete s.hide;else s.hide=1},all?'Slides will be shown again':'Slides will be skipped in the show')}
function nudge(d){var S=deck.slides.slice(),n=S.length,t,i;if(d<0){for(i=1;i<n;i++)if(SEL.has(S[i])&&!SEL.has(S[i-1])){t=S[i];S[i]=S[i-1];S[i-1]=t}}else{for(i=n-2;i>=0;i--)if(SEL.has(S[i])&&!SEL.has(S[i+1])){t=S[i];S[i]=S[i+1];S[i+1]=t}}set(S,'Moved '+(d<0?'up':'down'))}
function edge(end){var a=deck.slides.filter(function(s){return SEL.has(s)}),b=deck.slides.filter(function(s){return!SEL.has(s)});set(end?b.concat(a):a.concat(b),'Moved to the '+(end?'end':'start'))}
function sect(){var i=idx()[0];if(i==null)return;go(i);if(window.sfSections)sfSections.add()}
function show(){var b=Array.prototype.slice.call(document.querySelectorAll('button')).filter(function(x){return/Custom show/.test(x.textContent)})[0];if(!b)return say('Presenting needs the Custom show button');var r=idx().map(function(i){return i+1}).join(',');var op=window.prompt;window.prompt=function(){return r};try{b.click()}finally{window.prompt=op}}
function exp(){if(typeof exportPptx!=='function')return say('Export is not available');exportPptx(deck.slides.filter(function(s){return SEL.has(s)}));say('Exporting the selected slides…')}
function build(){var c=document.createElement('span');c.className='c';B.appendChild(c);
 [['⧉','Duplicate selected slides',dup],['🗑','Delete selected slides',del2],['⊘','Skip or show in the slide show',skip],['▲','Move up',function(){nudge(-1)}],['▼','Move down',function(){nudge(1)}],['⤒','Move to start',function(){edge(0)}],['⤓','Move to end',function(){edge(1)}],['§','Start a section at the first selected slide',sect],['▶','Present only the selected slides',show],['⬇ .pptx','Export only the selected slides',exp]].forEach(function(x){B.appendChild(mk(x[0],x[1],x[2]))});
 B.appendChild(opts('#str','Transition…',function(v,t){each(function(s){if(v)s.tr=v;else delete s.tr},'Transition: '+t)}));
 B.appendChild(opts('#sth','Theme…',function(v,t){each(function(s){if(v)s.th=v;else delete s.th},'Theme: '+t)}));
 B.appendChild(mk('✕','Clear selection',function(){SEL.clear();paint()}))}
function bar(){var n=SEL.size;B.classList.toggle('on',n>0);if(!n)return;if(!B.firstChild)build();B.querySelector('.c').textContent=n+' selected'}
var sd=document.getElementById('side');
sd.addEventListener('click',function(e){var it=e.target.closest('.item');if(!it||!(MODE||e.ctrlKey||e.metaKey||e.shiftKey))return;e.stopPropagation();e.preventDefault();var i=+it.dataset.i,s=deck.slides[i];if(!s)return;
 if(e.shiftKey){var a=anchor==null?cur:anchor,lo=Math.min(a,i),hi=Math.max(a,i);if(!(e.ctrlKey||e.metaKey))SEL.clear();for(var k=lo;k<=hi;k++)SEL.add(deck.slides[k])}
 else{if(SEL.has(s))SEL.delete(s);else SEL.add(s);anchor=i}paint()},true);
document.addEventListener('keydown',function(e){if(e.key!=='Escape'||!SEL.size)return;var t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;SEL.clear();paint()});
var _s=side;side=function(){var r=_s.apply(this,arguments);try{paint()}catch(e){}return r};
sfPlan.add('sf_p14','Select','Select several slides, then act on them together',function(p,close){p.classList.add('sf14p');var h=document.createElement('h4');h.textContent='Select slides';p.appendChild(h);
 var t=document.createElement('div');t.className='none';t.textContent='Ctrl/⌘-click toggles a slide, Shift-click selects a range, Esc clears. On a touch screen turn on tap-to-select.';p.appendChild(t);
 var r=document.createElement('div');r.className='rw';p.appendChild(r);
 var m=mk(MODE?'Tap-to-select: ON':'Tap-to-select: off','Tapping a slide adds or removes it from the selection',function(){MODE=!MODE;m.textContent=MODE?'Tap-to-select: ON':'Tap-to-select: off';say(MODE?'Tap slides to select them':'Tap-to-select is off')});r.appendChild(m);
 [['All',function(){return 1}],['None',function(){return 0}],['Invert',function(s){return!SEL.has(s)}],['Odd',function(s,i){return i%2===0}],['Even',function(s,i){return i%2===1}],['Skipped',function(s){return!!s.hide}],['No notes',function(s){return!(s.n||'').trim()}],['With comments',function(s){return!!(s.cm&&s.cm.length)||!!(s.cmt&&s.cmt.length)}]].forEach(function(x){r.appendChild(mk(x[0],'Select: '+x[0],function(){pick(x[1],x[0]);close()}))});
 if(window.sfSections){var L=sfSections.list();if(L.length){var q=document.createElement('div');q.className='rw';p.appendChild(q);L.forEach(function(s){q.appendChild(mk('§ '+s.n,'Select every slide in this section',function(){pick(function(x,i){return i>=s.from&&i<=s.to},s.n);close()}))})}}});
var st=document.createElement('style');st.textContent='#side .item.sf14s .th{outline:3px solid #2563eb;outline-offset:1px}#side .item.sf14s small{color:#2563eb;font-weight:700}#sf14b{display:none;position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9998;max-width:96vw;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 10px;border-radius:12px;background:var(--panel,#fff);color:inherit;border:1px solid rgba(127,127,127,.4);box-shadow:0 8px 28px rgba(0,0,0,.28)}#sf14b.on{display:flex}#sf14b .c{font:700 12px system-ui;padding:0 6px}.sf14p{width:min(480px,94vw)}.sf14p h4{margin:0 0 6px}.sf14p .rw{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.sf14p .none{opacity:.7;font-size:12px}';document.head.appendChild(st);
window.sfBulk={select:function(a){SEL.clear();a.forEach(function(i){if(deck.slides[i])SEL.add(deck.slides[i])});paint()},selected:idx,duplicate:dup,remove:del2,skip:skip,nudge:nudge,edge:edge,clear:function(){SEL.clear();paint()}};
}catch(e){try{console.error('plan14',e)}catch(_){}}})();
;
/* JS#284 id=sf-p14-help (L30886-30886) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p14]'))hp.insertAdjacentHTML('beforeend','<table data-p14><tr><td>Bulk actions on slides</td><td>Ctrl/⌘-click slides in the list to select several, Shift-click for a range, Esc to clear. A bar appears: duplicate, delete, skip in the show, move up/down/start/end, start a section, present or export only those slides, and set the transition or theme for all of them. “☑ Select” selects all, odd, even, skipped, slides without notes or a whole section, and has a tap-to-select mode for touch screens. Every bulk action can be undone.</td></tr></table>')}catch(e){}})();
;
/* JS#285 id=sf_p15_js (L30887-30942) */
/* Plan step 15 · named versions and compare: full snapshots (slides, notes, sections, transitions, theme) kept in IndexedDB; side-by-side compare of any version with the deck or with another version; restore a whole version or single slides; an automatic snapshot is taken before every restore */
(function(){try{
if(window.sfVersions||!window.sfPlan)return;
var DB=null,mem=[],MAX=40;
function say(m){sfPlan.toast(m)}
function opn(){return new Promise(function(res){if(DB)return res(DB);try{var r=indexedDB.open('sf-versions',1);r.onupgradeneeded=function(){r.result.createObjectStore('v',{keyPath:'id'})};r.onsuccess=function(){DB=r.result;res(DB)};r.onerror=function(){res(null)};r.onblocked=function(){res(null)}}catch(e){res(null)}})}
function list(){return opn().then(function(d){if(!d)return mem.slice().sort(function(a,b){return b.t-a.t});return new Promise(function(res){var q=d.transaction('v').objectStore('v').getAll();q.onsuccess=function(){res(q.result.sort(function(a,b){return b.t-a.t}))};q.onerror=function(){res(mem.slice())}})})}
function put(v){return opn().then(function(d){if(!d){mem=mem.filter(function(x){return x.id!==v.id});mem.push(v);return}return new Promise(function(res){var tx=d.transaction('v','readwrite');tx.objectStore('v').put(v);tx.oncomplete=tx.onerror=tx.onabort=function(){res()}})})}
function rm(id){return opn().then(function(d){if(!d){mem=mem.filter(function(x){return x.id!==id});return}return new Promise(function(res){var tx=d.transaction('v','readwrite');tx.objectStore('v').delete(id);tx.oncomplete=tx.onerror=tx.onabort=function(){res()}})})}
function data(v){try{return JSON.parse(v.d)}catch(e){return{slides:[]}}}
function snap(name,auto){try{_fc()}catch(e){}var v={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:name,t:Date.now(),auto:!!auto,n:deck.slides.length,d:JSON.stringify({slides:deck.slides,theme:deck.theme,cfg:deck.cfg||null,tr:deck.tr||'',foot:deck.foot||'',name:deck.name||''})};
 return put(v).then(function(){return list()}).then(function(L){var a=0,drop=[];L.forEach(function(x,i){if(x.auto&&++a>8)drop.push(x.id);else if(i>=MAX)drop.push(x.id)});return Promise.all(drop.map(rm))}).then(function(){return v})}
function restoreAll(v){return snap('Before restoring “'+v.name+'”',true).then(function(){var d=data(v);try{hpush()}catch(e){}deck.slides=d.slides.length?d.slides:deck.slides;if(d.theme)deck.theme=d.theme;if(d.cfg)deck.cfg=d.cfg;else delete deck.cfg;deck.tr=d.tr||'';deck.foot=d.foot||'';if(d.name)deck.name=d.name;cur=Math.min(cur,deck.slides.length-1);render();try{save()}catch(e){}say('Restored “'+v.name+'”. A snapshot of the deck before is in the list.')})}
/* compare */
var META=['n','tr','hide','th','sec'];
function metaDiff(a,b){return META.some(function(k){return String(a[k]||'')!==String(b[k]||'')})}
function diff(A,B){var n=A.length,m=B.length,L=[],i,j;for(i=0;i<=n;i++){L.push(new Array(m+1).fill(0))}
 for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--)L[i][j]=A[i].h===B[j].h?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 var rows=[],ga=[],gb=[];function flush(){var k=Math.max(ga.length,gb.length);for(var q=0;q<k;q++){var a=ga[q],b=gb[q];rows.push(a&&b?{t:'changed',a:A[a.i],b:B[b.i],ai:a.i,bi:b.i}:a?{t:'removed',a:A[a.i],ai:a.i}:{t:'added',b:B[b.i],bi:b.i})}ga=[];gb=[]}
 i=0;j=0;while(i<n||j<m){if(i<n&&j<m&&A[i].h===B[j].h){flush();rows.push({t:metaDiff(A[i],B[j])?'meta':'same',a:A[i],b:B[j],ai:i,bi:j});i++;j++}else if(j>=m||(i<n&&L[i+1][j]>=L[i][j+1])){ga.push({i:i});i++}else{gb.push({i:j});j++}}
 flush();return rows}
function thumb(s){var w=document.createElement('div');w.className='t15';if(!s){w.classList.add('none');w.textContent='—';return w}var sl=document.createElement('div');sl.className='slide';if(s.th)sl.setAttribute('data-th',String(s.th).replace(/[^\w-]/g,''));sl.innerHTML=typeof plain==='function'?plain(s.h):s.h;w.appendChild(sl);return w}
function title(s){var d=document.createElement('div');d.innerHTML=s.h;var h=d.querySelector('h1,h2,h3');return((h?h.textContent:d.textContent)||'').trim().slice(0,60)||'(no text)'}
var D=document.createElement('dialog');D.id='sf15d';D.setAttribute('aria-label','Compare versions');document.body.appendChild(D);
var LBL={same:'Same',meta:'Notes, transition or section differs',changed:'Changed',removed:'Only in the old version',added:'Only in the new one'};
function compare(va,vb,only){list().then(function(L){var A=data(va).slides,B=vb?data(vb).slides:deck.slides,rows=diff(A,B),c={};rows.forEach(function(r){c[r.t]=(c[r.t]||0)+1});
 D.textContent='';var h=document.createElement('h3');h.textContent='Compare';D.appendChild(h);
 var bar=document.createElement('div');bar.className='bar15';D.appendChild(bar);var sa=document.createElement('b');sa.textContent=va.name;bar.append(sa,document.createTextNode(' → '));
 var sel=document.createElement('select');sel.setAttribute('aria-label','Compare against');var o=document.createElement('option');o.value='';o.textContent='Current deck';sel.appendChild(o);L.forEach(function(x){if(x.id!==va.id){var p=document.createElement('option');p.value=x.id;p.textContent=x.name;if(vb&&vb.id===x.id)p.selected=true;sel.appendChild(p)}});sel.onchange=function(){compare(va,L.filter(function(x){return x.id===sel.value})[0]||null,only)};bar.appendChild(sel);
 var lb=document.createElement('label'),cb=document.createElement('input');cb.type='checkbox';cb.checked=only;cb.onchange=function(){compare(va,vb,cb.checked)};lb.append(cb,document.createTextNode(' Hide unchanged'));bar.appendChild(lb);
 var x=document.createElement('button');x.type='button';x.className='btn';x.textContent='Close';x.onclick=function(){D.close()};bar.appendChild(x);
 var s=document.createElement('p');s.className='sum15';s.textContent=(c.changed||0)+' changed · '+(c.added||0)+' added · '+(c.removed||0)+' removed · '+(c.meta||0)+' notes/transition/section · '+(c.same||0)+' same';D.appendChild(s);
 var box=document.createElement('div');box.className='rows15';D.appendChild(box);var at=0;
 rows.forEach(function(r){if(r.bi!=null)at=r.bi+1;if(only&&r.t==='same')return;var e=document.createElement('div');e.className='row15 '+r.t;
  var l=document.createElement('div');l.append(thumb(r.a),document.createTextNode(r.a?'Old '+(r.ai+1)+' · '+title(r.a):''));var rt=document.createElement('div');rt.append(thumb(r.b),document.createTextNode(r.b?'New '+(r.bi+1)+' · '+title(r.b):''));
  var m=document.createElement('div');m.className='m15';var tag=document.createElement('b');tag.textContent=LBL[r.t];m.appendChild(tag);
  if(!vb&&r.t!=='same'&&r.t!=='added'){var bt=document.createElement('button');bt.type='button';bt.className='btn';bt.textContent=r.t==='removed'?'Bring it back':'Use the old slide';var pos=at;
   bt.onclick=function(){try{hpush()}catch(e){}var cl=JSON.parse(JSON.stringify(r.a));if(r.t==='removed'){['sec','secid','secc'].forEach(function(k){delete cl[k]});deck.slides.splice(Math.min(pos,deck.slides.length),0,cl)}else{var cu=deck.slides[r.bi];['sec','secid','secc'].forEach(function(k){if(cu[k]!==undefined)cl[k]=cu[k];else delete cl[k]});deck.slides[r.bi]=cl}render();try{save()}catch(e){}say('Slide restored');compare(va,null,only)};m.appendChild(bt)}
  e.append(l,m,rt);box.appendChild(e)});if(!box.firstChild){var z=document.createElement('p');z.textContent='No differences.';box.appendChild(z)}
 if(!D.open)D.showModal()})}
/* panel */
sfPlan.add('sf_p15','Versions','Named versions: save, compare with the deck, restore',function(p,close){p.classList.add('sf15p');
 (function draw(){p.textContent='';var h=document.createElement('h4');h.textContent='Versions';p.appendChild(h);
  var r=document.createElement('div');r.className='rw';var inp=document.createElement('input');inp.type='text';inp.maxLength=60;inp.placeholder='Name this version (for example “Before client review”)';inp.setAttribute('aria-label','Version name');inp.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter')sv.click()});
  var sv=document.createElement('button');sv.type='button';sv.className='btn p';sv.textContent='Save version';sv.onclick=function(){var nm=inp.value.trim()||('Version '+new Date().toLocaleString());snap(nm,false).then(function(){say('Saved “'+nm+'”');draw()})};r.append(inp,sv);p.appendChild(r);
  var box=document.createElement('div');p.appendChild(box);list().then(function(L){if(!L.length){box.className='none';box.textContent='No versions yet. Save one before a big change, then compare or restore later.';return}
   L.forEach(function(v){var e=document.createElement('div');e.className='v15';var nm=document.createElement('span');nm.className='nm';var b=document.createElement('b');b.textContent=(v.auto?'⟲ ':'')+v.name;var sm=document.createElement('small');sm.textContent=new Date(v.t).toLocaleString()+' · '+v.n+' slides';nm.append(b,sm);e.appendChild(nm);
    function bt(t,tt,f){var x=document.createElement('button');x.type='button';x.textContent=t;x.title=tt;x.onclick=f;e.appendChild(x)}
    bt('Compare','Compare with the current deck',function(){close();compare(v,null,true)});bt('Restore','Restore the whole deck (a snapshot of the current deck is kept)',async function(){if((await sfConfirm('Restore “'+v.name+'”? The current deck is saved as a version first.'))){close();restoreAll(v)}});
    bt('✎','Rename',async function(){var n=(await sfPrompt('Rename version',v.name));if(n&&n.trim()){v.name=n.trim().slice(0,60);v.auto=false;put(v).then(draw)}});bt('✕','Delete this version',async function(){if((await sfConfirm('Delete “'+v.name+'”?')))rm(v.id).then(draw)});box.appendChild(e)})});
  var n=document.createElement('div');n.className='none';n.textContent='Versions keep slides, notes, sections, transitions and the theme. They stay in this browser (up to '+MAX+').';p.appendChild(n)})()});
var st=document.createElement('style');st.textContent='.sf15p{width:min(520px,94vw);max-height:70vh;overflow:auto}.sf15p h4{margin:0 0 8px}.sf15p .rw{display:flex;gap:6px}.sf15p .rw input{flex:1;min-width:0;padding:6px 8px}.sf15p .v15{display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid rgba(127,127,127,.25)}.sf15p .nm{flex:1 1 140px;min-width:100px}.sf15p .nm b,.sf15p .nm small{display:block}.sf15p .nm small{opacity:.65}.sf15p .v15 button{padding:3px 7px}.sf15p .none{opacity:.7;font-size:12px;margin-top:8px}#sf15d{width:min(980px,96vw);max-height:90vh;overflow:auto;border-radius:12px;border:1px solid rgba(127,127,127,.4);padding:14px;background:var(--panel,#fff);color:inherit}#sf15d .bar15{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#sf15d .sum15{font-size:13px;opacity:.8}#sf15d .row15{display:grid;grid-template-columns:1fr 150px 1fr;gap:10px;align-items:start;padding:8px;margin:6px 0;border-radius:8px;border-left:5px solid #94a3b8;background:rgba(127,127,127,.08);font-size:12px}#sf15d .row15.changed{border-color:#d97706}#sf15d .row15.added{border-color:#16a34a}#sf15d .row15.removed{border-color:#dc2626}#sf15d .row15.meta{border-color:#2563eb}#sf15d .m15{text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center}.t15{width:192px;height:108px;overflow:hidden;position:relative;border:1px solid rgba(127,127,127,.4);border-radius:4px;margin-bottom:4px}.t15.none{display:flex;align-items:center;justify-content:center;opacity:.5}.t15 .slide{position:absolute;left:0;top:0;width:960px;height:540px;transform:scale(.2);transform-origin:0 0}@media(max-width:700px){#sf15d .row15{grid-template-columns:1fr}}';document.head.appendChild(st);
window.sfVersions={save:function(n){return snap(n||'Version',false)},list:list,compare:compare,diff:diff,restore:restoreAll,remove:rm};
}catch(e){try{console.error('plan15',e)}catch(_){}}})();
;
/* JS#286 id=sf-p15-help (L30943-30943) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p15]'))hp.insertAdjacentHTML('beforeend','<table data-p15><tr><td>Named versions and compare</td><td>“🕘 Versions” saves a named snapshot of the whole deck (slides, notes, sections, transitions, theme). Compare shows old and new slides side by side with changed, added and removed marked, and lets you bring back one slide or restore everything. Restoring first saves the current deck as a version, so nothing is lost. Versions stay in this browser.</td></tr></table>')}catch(e){}})();
;
/* JS#287 id=sf_p16_js (L30944-31019) */
/* Plan step 16 · export extras: real PDF files (slides, notes pages, handouts, grid) without the print dialog, and a speaker script (.md, .txt or Word .doc) built from the notes, with sections and time estimates */
(function(){try{
if(window.sfExport2||!window.sfPlan||typeof shot!=='function')return;
function say(m){sfPlan.toast(m)}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function title(s){var d=document.createElement('div');d.innerHTML=s.h;var h=d.querySelector('h1,h2,h3');return((h?h.textContent:d.textContent)||'').replace(/\s+/g,' ').trim().slice(0,80)||'Untitled slide'}
function stext(s){var d=document.createElement('div');d.innerHTML=String(s.h).replace(/<\/(p|div|h[1-6]|li|td|tr)>|<br\s*\/?>/gi,'$&\n');return(d.innerText||d.textContent||'').replace(/\n{3,}/g,'\n\n').trim()}
function fname(x){return(deck.name||'presentation').replace(/[^\w-]+/g,'_').replace(/^_+|_+$/g,'')+x}
function save(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}
function scope(kind,hidden){var o=[];if(kind==='sel'&&window.sfBulk)o=sfBulk.selected();else if(kind==='sec'&&window.sfSections){var L=sfSections.list().filter(function(s){return cur>=s.from&&cur<=s.to})[0];if(L)for(var i=L.from;i<=L.to;i++)o.push(i)}else o=deck.slides.map(function(s,i){return i});
 if(!o.length)o=deck.slides.map(function(s,i){return i});return o.filter(function(i){return hidden||!deck.slides[i].hide})}
/* ---- PDF writer: one JPEG per page plus an invisible text layer so text can be searched and copied ---- */
function lat(t){return String(t).replace(/[^\x20-\x7e]/g,function(c){return c.charCodeAt(0)<256?c:'?'}).replace(/[\\()]/g,'\\$&')}
function pdf(pages){var enc=new TextEncoder(),ch=[],off=0,xr=[];function w(s){var b=typeof s==='string'?enc.encode(s):s;ch.push(b);off+=b.length}
 function o(n,s){xr[n]=off;w(n+' 0 obj\n'+s+'\nendobj\n')}
 w('%PDF-1.4\n');o(1,'<< /Type /Catalog /Pages 2 0 R >>');var kids=pages.map(function(p,i){return(4+i*3)+' 0 R'}).join(' ');o(2,'<< /Type /Pages /Kids ['+kids+'] /Count '+pages.length+' >>');o(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
 pages.forEach(function(p,i){var b=4+i*3,tl=(p.text||'').replace(/\s+/g,' ').match(/.{1,110}(\s|$)/g)||[],tx='BT 3 Tr /F1 6 Tf 4 '+Math.round(p.h-10)+' Td 7 TL '+tl.slice(0,400).map(function(l){return'('+lat(l.trim())+') Tj T*'}).join(' ')+' ET',cs='q '+p.w+' 0 0 '+p.h+' 0 0 cm /Im0 Do Q '+tx;
  o(b,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+p.w+' '+p.h+'] /Resources << /XObject << /Im0 '+(b+2)+' 0 R >> /Font << /F1 3 0 R >> >> /Contents '+(b+1)+' 0 R >>');
  o(b+1,'<< /Length '+enc.encode(cs).length+' >>\nstream\n'+cs+'\nendstream');
  xr[b+2]=off;w((b+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+p.iw+' /Height '+p.ih+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.jpg.length+' >>\nstream\n');w(p.jpg);w('\nendstream\nendobj\n')});
 var n=4+pages.length*3,x=off;w('xref\n0 '+n+'\n0000000000 65535 f \n');for(var k=1;k<n;k++)w(String(xr[k]).padStart(10,'0')+' 00000 n \n');w('trailer\n<< /Size '+n+' /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF');
 var tot=ch.reduce(function(a,b){return a+b.length},0),out=new Uint8Array(tot),q=0;ch.forEach(function(b){out.set(b,q);q+=b.length});return out}
function cvJpg(cv){return new Promise(function(r){cv.toBlob(function(b){b.arrayBuffer().then(function(a){r(new Uint8Array(a))})},'image/jpeg',.9)})}
function bmp(j){return createImageBitmap(new Blob([j],{type:'image/jpeg'}))}
function wrap(c,t,mw){var out=[];String(t).split('\n').forEach(function(par){if(!par.trim()){out.push('');return}var line='';par.split(/(\s+)/).forEach(function(wd){var tt=line+wd;if(c.measureText(tt).width<=mw){line=tt;return}if(line.trim())out.push(line.trim());line='';if(c.measureText(wd).width>mw){Array.from(wd).forEach(function(ch){if(c.measureText(line+ch).width>mw){out.push(line);line=ch}else line+=ch})}else line=wd.trimStart()});if(line.trim())out.push(line.trim())});return out}
function page(P,S){var cv=document.createElement('canvas');cv.width=P.w*S;cv.height=P.h*S;var c=cv.getContext('2d');c.scale(S,S);c.fillStyle='#fff';c.fillRect(0,0,P.w,P.h);c.textBaseline='top';return{cv:cv,c:c}}
var FONT='system-ui,"Segoe UI",Arial,sans-serif';
async function build(kind,idxs,paper,prog){var pages=[],N=idxs.length,SW=window.SFW||960,SH=window.SFH||540,P=paper==='letter'?{w:612,h:792}:{w:595,h:842},S=2;
 for(var k=0;k<N;k++){var i=idxs[k],s=deck.slides[i];prog('Rendering slide '+(k+1)+' of '+N+'…');var sh;try{sh=await shot(s.h,s.th,i,true,true)}catch(e){sh=null}var txt=(sh&&sh.txt||'')+' '+(s.n||'');
  if(kind==='slides'){var jp=sh?sh.png:null,iw=SW*2,ih=SH*2;if(!jp){var f=page({w:SW,h:SH},2);f.c.font='28px '+FONT;f.c.fillStyle='#333';f.c.fillText(title(s),40,40);jp=await cvJpg(f.cv)}pages.push({w:SW,h:SH,iw:iw,ih:ih,jpg:jp,text:txt});continue}
  var im=sh?await bmp(sh.png):null;
  if(kind==='notes'){var m=40,sw=P.w-2*m,shh=sw*SH/SW,lh=15,L=null,first=true,q=0;
   var pg=page(P,S);L=wrap(pg.c,'',1);pg.c.font='11px '+FONT;L=wrap(pg.c,(s.n||'').trim()||'(No speaker notes for this slide.)',sw);
   while(first||q<L.length){var g=first?pg:page(P,S),c=g.c;c.fillStyle='#6b7280';c.font='10px '+FONT;c.fillText((deck.name||'Presentation')+' · Slide '+(i+1)+(first?'':' (continued)')+' · '+title(s).slice(0,60),m,22);var y=40;
    if(first){if(im){c.drawImage(im,m,y,sw,shh);c.strokeStyle='#cbd5e1';c.strokeRect(m,y,sw,shh)}y+=shh+22}
    c.fillStyle=(s.n||'').trim()?'#111':'#9ca3af';c.font='11px '+FONT;while(q<L.length&&y+lh<P.h-36){c.fillText(L[q],m,y);y+=lh;q++}
    pages.push({w:P.w,h:P.h,iw:P.w*S,ih:P.h*S,jpg:await cvJpg(g.cv),text:first?txt:(s.n||'')});first=false}
   continue}
  var per=kind==='grid'?6:3;if(k%per===0){var G=page(P,S);G.hdr=true;G.c.fillStyle='#6b7280';G.c.font='10px '+FONT;G.c.fillText(deck.name||'Presentation',40,20);G.txt='';G.n=0;pages.push({w:P.w,h:P.h,iw:P.w*S,ih:P.h*S,_g:G})}
  var Gp=pages[pages.length-1]._g,c2=Gp.c,j=k%per;Gp.txt+=' '+txt;
  if(kind==='grid'){var cw=(P.w-100)/2,chh=cw*SH/SW,x=40+(j%2)*(cw+20),y2=44+Math.floor(j/2)*(chh+34);if(im){c2.drawImage(im,x,y2,cw,chh);c2.strokeStyle='#cbd5e1';c2.strokeRect(x,y2,cw,chh)}c2.fillStyle='#374151';c2.font='10px '+FONT;c2.fillText((i+1)+'. '+title(s).slice(0,48),x,y2+chh+6)}
  else{var cw3=300,ch3=cw3*SH/SW,y3=44+j*(ch3+34);if(im){c2.drawImage(im,40,y3,cw3,ch3);c2.strokeStyle='#cbd5e1';c2.strokeRect(40,y3,cw3,ch3)}c2.fillStyle='#374151';c2.font='bold 11px '+FONT;c2.fillText(String(i+1),352,y3);c2.strokeStyle='#d1d5db';for(var r=1;r<=6;r++){var ly=y3+r*(ch3/6.4);c2.beginPath();c2.moveTo(370,ly);c2.lineTo(P.w-40,ly);c2.stroke()}}
  if(im&&im.close)im.close()}
 for(var z=0;z<pages.length;z++){if(pages[z]._g){pages[z].jpg=await cvJpg(pages[z]._g.cv);pages[z].text=pages[z]._g.txt;delete pages[z]._g}}
 return pdf(pages)}
/* ---- speaker script ---- */
function words(t){return(t.trim().match(/\S+/g)||[]).length}
function script(idxs,withText){var secs=window.sfSections?sfSections.list():[],total=0,miss=0,rows=[];
 idxs.forEach(function(i){var s=deck.slides[i],n=(s.n||'').trim(),sec=secs.filter(function(x){return x.from===i&&!x.def})[0];total+=words(n);if(!n)miss++;rows.push({i:i,t:title(s),n:n,x:withText?stext(s):'',sec:sec?sec.n:(i===0&&secs.length&&secs[0].def?'Default section':'')})});
 return{rows:rows,words:total,miss:miss,min:Math.max(1,Math.round(total/130))}}
function md(r){var o='# '+(deck.name||'Presentation')+' — speaker script\n\n'+r.rows.length+' slides · about '+r.min+' min at 130 words per minute'+(r.miss?' · '+r.miss+' slide'+(r.miss>1?'s':'')+' without notes':'')+'\n\n';r.rows.forEach(function(x){if(x.sec)o+='---\n\n## Section: '+x.sec+'\n\n';o+='### Slide '+(x.i+1)+' — '+x.t+'\n\n';if(x.x)o+='> On the slide: '+x.x.replace(/\n+/g,' · ')+'\n\n';o+=(x.n||'_(no notes)_')+'\n\n'});return o}
function txtv(r){var o=(deck.name||'Presentation').toUpperCase()+' — SPEAKER SCRIPT\n'+r.rows.length+' slides, about '+r.min+' min\n\n';r.rows.forEach(function(x){if(x.sec)o+='=== '+x.sec.toUpperCase()+' ===\n\n';o+='SLIDE '+(x.i+1)+': '+x.t+'\n';if(x.x)o+='[On the slide: '+x.x.replace(/\n+/g,' · ')+']\n';o+=(x.n||'(no notes)')+'\n\n'});return o}
function doc(r){var h='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>'+esc(deck.name||'Script')+'</title><style>body{font:12pt Calibri,Arial,sans-serif}h1{font-size:20pt}h2{font-size:15pt;color:#7c3aed}h3{font-size:12pt;margin-bottom:2pt}p{margin:0 0 8pt}.x{color:#6b7280;font-size:10pt}</style></head><body><h1>'+esc(deck.name||'Presentation')+' — speaker script</h1><p class="x">'+r.rows.length+' slides · about '+r.min+' min</p>';
 r.rows.forEach(function(x){if(x.sec)h+='<h2>'+esc(x.sec)+'</h2>';h+='<h3>Slide '+(x.i+1)+' — '+esc(x.t)+'</h3>';if(x.x)h+='<p class="x">On the slide: '+esc(x.x.replace(/\n+/g,' · '))+'</p>';h+=(x.n?x.n.split(/\n+/).map(function(p){return'<p>'+esc(p)+'</p>'}).join(''):'<p class="x"><i>(no notes)</i></p>')});return h+'</body></html>'}
/* ---- panel ---- */
sfPlan.add('sf_p16','Export+','Export extras: PDF with notes, handouts, speaker script',function(p,close){p.classList.add('sf16p');var h=document.createElement('h4');h.textContent='Export extras';p.appendChild(h);
 function row(lbl,el){var l=document.createElement('label');l.className='r16';var s=document.createElement('span');s.textContent=lbl;l.append(s,el);p.appendChild(l);return el}
 function sel(a){var s=document.createElement('select');a.forEach(function(x){var o=document.createElement('option');o.value=x[0];o.textContent=x[1];s.appendChild(o)});return s}
 var fm=row('Export as',sel([['pdf-slides','PDF · slides'],['pdf-notes','PDF · notes pages (slide + speaker notes)'],['pdf-hand','PDF · handout, 3 per page with note lines'],['pdf-grid','PDF · grid, 6 slides per page'],['md','Speaker script · Markdown (.md)'],['txt','Speaker script · plain text (.txt)'],['doc','Speaker script · Word (.doc)']]));
 var sc=row('Slides',sel([['all','Whole deck'],['sel','Selected slides'+(window.sfBulk&&sfBulk.selected().length?' ('+sfBulk.selected().length+')':'')],['sec','Current section']]));
 var pp=row('Paper',sel([['a4','A4'],['letter','US Letter']]));
 var hd=document.createElement('input');hd.type='checkbox';row('Include skipped slides',hd);var tx=document.createElement('input');tx.type='checkbox';row('Script: add the text on each slide',tx);
 var info=document.createElement('div');info.className='none';p.appendChild(info);
 function upd(){var ix=scope(sc.value,hd.checked),r=script(ix,false);info.textContent=ix.length+' slides · '+r.miss+' without notes · script about '+r.min+' min'}
 [fm,sc,hd].forEach(function(e){e.onchange=upd});upd();
 var go2=document.createElement('button');go2.type='button';go2.className='btn p';go2.textContent='Export';p.appendChild(go2);
 go2.onclick=async function(){var k=fm.value,ix=scope(sc.value,hd.checked);if(!ix.length)return say('No slides to export');go2.disabled=true;
  try{if(k.indexOf('pdf-')===0){var bytes=await build(k.slice(4),ix,pp.value,function(m){go2.textContent=m;say(m)});save(new Blob([bytes],{type:'application/pdf'}),fname('-'+k.slice(4)+'.pdf'));say('PDF saved: '+ix.length+' slides')}
   else{var r=script(ix,tx.checked);if(k==='md')save(new Blob([md(r)],{type:'text/markdown'}),fname('-script.md'));else if(k==='txt')save(new Blob([txtv(r)],{type:'text/plain'}),fname('-script.txt'));else save(new Blob(['\ufeff'+doc(r)],{type:'application/msword'}),fname('-script.doc'));say('Script saved: about '+r.min+' min'+(r.miss?', '+r.miss+' slide(s) have no notes':''))}}
  catch(e){say('Export failed: '+(e&&e.message||e))}go2.disabled=false;go2.textContent='Export'};
 var n=document.createElement('div');n.className='none';n.textContent='PDFs are saved straight to a file (no print dialog). Text stays searchable for Latin letters; the pages are images so every font and language looks right.';p.appendChild(n)});
var st=document.createElement('style');st.textContent='.sf16p{width:min(460px,94vw);max-height:75vh;overflow:auto}.sf16p h4{margin:0 0 8px}.sf16p .r16{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0;font-size:13px}.sf16p select{max-width:280px}.sf16p .none{opacity:.7;font-size:12px;margin:8px 0}.sf16p .btn.p{margin-top:4px}';document.head.appendChild(st);
window.sfExport2={pdf:build,script:script,md:md,txt:txtv,doc:doc,scope:scope};
}catch(e){try{console.error('plan16',e)}catch(_){}}})();
;
/* JS#288 id=sf-p16-help (L31020-31020) */
(()=>{try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-p16]'))hp.insertAdjacentHTML('beforeend','<table data-p16><tr><td>Export extras</td><td>“⬇ Export+” saves a real PDF file without the print dialog: slides, notes pages (slide plus speaker notes, long notes continue on the next page), a 3-per-page handout with note lines, or a 6-per-page grid. It can export the whole deck, the selected slides or the current section, with or without skipped slides. It also writes a speaker script (.md, .txt or Word .doc) from your notes, with section headings, optional slide text and a time estimate.</td></tr></table>')}catch(e){}})();
