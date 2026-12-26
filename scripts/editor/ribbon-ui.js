;
/* JS#320 id=sf_p2_js (L32765-32860) */
(function(){try{
 if(window.sfRibbon)return;
 var tools=document.getElementById('tools');if(!tools||!tools.parentNode)return;
 var LS='sf_rb_v1',st={tab:'Home',col:false,classic:false};
 try{var s=JSON.parse(localStorage.getItem(LS)||'{}');for(var k in s)st[k]=s[k]}catch(e){}
 function save(){try{localStorage.setItem(LS,JSON.stringify(st))}catch(e){}}
 var rb=document.createElement('div');rb.id='sf_rb';rb.setAttribute('aria-label','Ribbon');
 tools.parentNode.insertBefore(rb,tools);
 function norm(t){return (t||'').replace(/\s+/g,' ').trim()}
 var _btnIdx=null,_btnDirty=true;
 function _buildBtnIdx(){
  _btnDirty=false;
  var byText=new Map();
  var bs=document.querySelectorAll('header button, #tools button, #t2 button, #fmt button, #work button, body > button');
  if(!bs.length||bs.length<20)bs=document.querySelectorAll('button');
  for(var i=0;i<bs.length;i++){
   var b=bs[i];if(rb.contains(b)||(b.closest&&b.closest('#grid,#side,#frame')))continue;
   var nt=norm(b.textContent),tt=norm(b.title);
   if(nt&&!byText.has(nt))byText.set(nt,b);
   if(tt&&!byText.has(tt))byText.set(tt,b);
  }
  _btnIdx=byText;
 }
 /* item spec: 'label' (exact text of an existing button) | '#id' | ['Shown label','match text','scope selector'] */
 function find(spec){
  var lab,txt,scope=null,id=null;
  if(typeof spec==='string'){if(spec.charAt(0)==='#')id=spec.slice(1);else{txt=spec;lab=spec}}
  else{lab=spec[0];txt=spec[1];scope=spec[2]||null;if(txt&&txt.charAt(0)==='#'){id=txt.slice(1)}}
  if(id){var e=document.getElementById(id);return e?{el:e,lab:lab||norm(e.textContent||e.title)}:null}
  if(!scope){
   if(!_btnIdx||_btnDirty)_buildBtnIdx();
   var hit=_btnIdx.get(txt);
   if(hit&&hit.isConnected)return{el:hit,lab:lab};
  }
  var root=scope?document.querySelector(scope):document,bs;if(!root)return null;
  bs=root.querySelectorAll('button');
  for(var i=0;i<bs.length;i++){var b=bs[i];if(rb.contains(b))continue;if(norm(b.textContent)===txt||norm(b.title)===txt)return{el:b,lab:lab}}
  return null}
 var TABS={
 File:[['Project',['Save project','Open project','Import .pptx','New deck','Backups','Restore points','🕘 Versions','Snapshots']],
       ['Export',['PowerPoint (.pptx)','Print / PDF','PNG images (.zip)','Web page (.html)','Notes & handouts','Outline (.md)','Markdown (.md)','Slide → PNG','⬇ Export+','Open PowerPoint']],
       ['Templates',['⭐ Save as template...','📚 My saved templates']]],
 Home:[['Slides',['+ New slide','Blank','Duplicate','Delete','Change layout','Reset layout','Free layout','Hide / show slide','Move up','Move down']],
       ['Font',[['B','B','#fmt'],['I','I','#fmt'],['U','U','#fmt'],'A−','A+','Aa Case','Clear format','Text glow',['Shadow','Shadow','#fmt']]],
       ['Paragraph',[['Left','⇤','#fmt'],['Center','↔','#fmt'],['Right','⇥','#fmt'],['• List','• List','#fmt'],['1. List','1. List','#fmt'],'• ⇄ 1.',['Line +','Line +','#fmt'],['Line −','Line −','#fmt'],['Space +','Space +','#fmt'],['Space −','Space −','#fmt']]],
       ['Drawing',['+ Box','+ Circle','+ Line','Group +','Clear group','Forward 1','Backward 1',['Front','Front','#fmt'],['Back','Back','#fmt'],'Lock / unlock','Flip ↔','Flip ↕','⟲ 15°','⟳ 15°']],
       ['Arrange',['⇤ Left','↔ Centre','⇥ Right','⤒ Top','↕ Middle','⤓ Bottom','Spread ↔','Spread ↕','Same size','Centre on slide','Tidy to grid']],
       ['Clipboard',['Copy item','Paste item','Format painter','Copy style','Paste style','Copy size','Paste size']],
       ['Editing',['Find & replace','Select all','Selection pane','Eyedropper','Fix spelling']]],
 Insert:[['Slides',['+ New slide','Blank','+ Agenda slide','Reuse slides from file…','🖼 Image slides','⚡ From a sentence']],
       ['Images',['+ Image','🖼 Add photos','🖼 AI picture','#sfwebbtn','#sfwikibtn','#sfaiimgbtn','Logo','🎨 Theme from picture']],
       ['Picture format',[]],
       ['Illustrations',['+ Box','+ Circle','+ Line','+ More shapes','✦ SmartArt','◇ Icons','+ Symbol','+ Diagram','+ QR code']],
       ['Tables & charts',[['+ Table','+ Table','#fmt'],'+ Chart','+ Line chart',['+ Pie','+ Pie','#fmt'],['+ Bars','+ Bars','#fmt'],['+ Donut','+ Donut','#fmt'],['+ Gauge','+ Gauge','#fmt'],['+ Radar','+ Radar','#fmt'],['+ Area','+ Area','#fmt'],'Paste as table','Table → graph','📊 Graph data','▦ Data grid']],
       ['Text',['+ Text','✦ WordArt','+ Equation','+ Code block','+ Date','+ Sticky note','Footer / numbers','+ Word cloud','+ Countdown']],
       ['Links',['🔗 Link','↪ Slide link','🎯 Hotspot','🔗 Links','🔗 Live data']],
       ['Media',['+ Video / audio','🎙 Record narration','📷 Camera bubble']]],
 Design:[['Themes',['🎨 Theme gallery','🎨 Colours','Aa Fonts','🎨 Display']],
       ['Background',['Background image','Background → all slides','Random background','Remove background']],
       ['Customize',['▭ Slide size','▦ Layout','#sfM','▦ Grid','Guides']],
       ['Designer',['✨ Fix my slide','#sfdpbtn','Contrast check','#sfbk','🎨 Brand kit']]],
 Transitions:[['Transition',[]],
       ['Timing',['Use timings: off','Rehearse timings','⏺ Time each slide','#aub','Loop show: off']],
       ['Morph',['⇄ Morph']]],
 Animations:[['Animation',[['Animate slide','Animate slide','#fmt'],['Preview','Preview animations','#fmt'],['Clear','Clear animations','#fmt']]],
       ['Advanced',['Animation pane','Selection pane']]],
 'Slide Show':[['Start',['▶ From start','#play','#sfpv','▶ Custom show…','Loop show: off','Talk length: off','Focus mode']],
       ['Set up',['Use timings: off','🎙 Record narration','Hide / show slide','Go to next labelled','● Label slide']],
       ['Presenter aids',['#sfcam','#sfcoach','#sftp','🔊 Read notes: off','🎤 Speaker coach: off']]],
 Review:[['Proofing',['Fix spelling','Spellcheck','Stats','Contrast check']],
       ['Comments',['💬 Comments','👁 Review','Insights']],
       ['Accessibility',['♿ Check','♿ Accessibility','Alt text','Picture descriptions','#sfalt','#sfA']],
       ['AI review',['#sfdoc','#sfcsbtn','#sftb-qa','#sftb-rc','#sftr','#sfrw','#sfsn']],
       ['Deck',['Deck check','#sfchk','Compress pictures']]],
 View:[['Views',['#srb','#sfM','Focus mode','🕘 Versions']],
       ['Show',['#gdb','Guides','Selection pane']],
       ['Window',['#mode','🎨 Display','#sf_p18_btn','? Help','Toolbar: Comfortable','Reset toolbar']],
       ['Tools',['#cmb','#sfstudiobtn','#sf_powers_btn','#sfprobtn']]]
 };
 var ORDER=['File','Home','Insert','Design','Transitions','Animations','Slide Show','Review','View'];
 var tabs=document.createElement('div');tabs.className='rt';tabs.setAttribute('role','tablist');
 var bodyWrap=document.createElement('div');bodyWrap.className='rb-wrap';
 var arrL=document.createElement('button');arrL.type='button';arrL.className='rb-arr l';arrL.setAttribute('aria-label','Scroll ribbon left');arrL.textContent='‹';
 var body=document.createElement('div');body.className='rb';body.setAttribute('role','tabpanel');
 var arrR=document.createElement('button');arrR.type='button';arrR.className='rb-arr r';arrR.setAttribute('aria-label','Scroll ribbon right');arrR.textContent='›';
 bodyWrap.appendChild(arrL);bodyWrap.appendChild(body);bodyWrap.appendChild(arrR);
 rb.appendChild(tabs);rb.appendChild(bodyWrap);
 function syncArrows(){
  var over=body.scrollWidth>body.clientWidth+4;
  arrL.classList.toggle('on',over&&body.scrollLeft>2);
  arrR.classList.toggle('on',over&&body.scrollLeft+body.clientWidth<body.scrollWidth-2);
  body.classList.toggle('sf-l',over&&body.scrollLeft>2);
  body.classList.toggle('sf-r',over&&body.scrollLeft+body.clientWidth<body.scrollWidth-2);
 }
 arrL.onclick=function(){body.scrollBy({left:-260,behavior:'smooth'})};
 arrR.onclick=function(){body.scrollBy({left:260,behavior:'smooth'})};
 body.addEventListener('scroll',syncArrows,{passive:true});
 body.addEventListener('wheel',function(e){if(body.scrollWidth>body.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){body.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 window.addEventListener('resize',syncArrows);
 try{if(window.ResizeObserver)new ResizeObserver(syncArrows).observe(body)}catch(_){}
 ORDER.forEach(function(n){var b=document.createElement('button');b.type='button';b.className='tab';b.setAttribute('role','tab');b.textContent=n;b.dataset.t=n;
  b.onclick=function(){if(st.tab===n&&!st.col){st.col=true}else{st.tab=n;st.col=false}save();render()};
  b.ondblclick=function(){st.col=!st.col;save();render()};
  b.onkeydown=function(e){var i=ORDER.indexOf(n),j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:-1;if(j<0)return;j=(j+ORDER.length)%ORDER.length;st.tab=ORDER[j];st.col=false;save();render();var t=tabs.querySelector('[data-t="'+ORDER[j]+'"]');if(t)t.focus();e.preventDefault()};
  tabs.appendChild(b)});
 var sp=document.createElement('span');sp.className='sp';tabs.appendChild(sp);
 function q(label,title,fn){var b=document.createElement('button');b.type='button';b.className='q';b.textContent=label;b.title=title;b.onclick=fn;tabs.appendChild(b);return b}
 q('↶','Undo (Ctrl+Z)',function(){var f=find('#un');f&&f.el.click()});
 var uh=q('▾','Undo history steps',function(ev){ev.stopPropagation();if(window.sfStudioV4&&window.sfStudioV4.toggleUndoMenu)window.sfStudioV4.toggleUndoMenu(uh)});uh.id='sf_undo_hist';uh.style.padding='2px 5px';
 q('↷','Redo (Ctrl+Y)',function(){var f=find('#re');f&&f.el.click()});
 q('🔍 Find','Find a command',function(){var f=find('#cmb');f&&f.el.click()});
 q('Classic','Switch between the ribbon and the classic toolbar',function(){st.classic=!st.classic;save();apply()});
 function transSel(){var ss=document.querySelectorAll('header select');for(var i=0;i<ss.length;i++){var o=ss[i].options;for(var j=0;j<o.length;j++)if(/^no trans/i.test(o[j].text))return ss[i]}return null}
 function render(){
  Array.prototype.forEach.call(tabs.querySelectorAll('.tab'),function(b){var on=b.dataset.t===st.tab;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1});
  rb.classList.toggle('col',!!st.col);body.innerHTML='';
  var animPaneOn=!!(document.getElementById('sfp')&&document.getElementById('sfp').classList.contains('on')&&/Animation pane/i.test(document.getElementById('sfp').textContent||''));
  var tlOn=!!(document.getElementById('sfa_tl')&&document.getElementById('sfa_tl').classList.contains('on'));
  document.body.classList.toggle('sf-anim-badges',st.tab==='Animations'||animPaneOn||tlOn);
  if(st.col){if(typeof window.fit==='function')requestAnimationFrame(function(){window.fit(true)});return}
  (TABS[st.tab]||[]).forEach(function(g){
   var gd=document.createElement('div');gd.className='g';var gi=document.createElement('div');gi.className='gi';var n=0,seenG={};
   if(st.tab==='Transitions'&&g[0]==='Transition'){
    var ts=transSel();if(ts){var c=ts.cloneNode(true);c.removeAttribute('id');c.value=ts.value;c.setAttribute('aria-label','Slide transition');c.onchange=function(){ts.value=c.value;ts.dispatchEvent(new Event('change',{bubbles:true}));ts.dispatchEvent(new Event('input',{bubbles:true}))};gi.appendChild(c);n++}}
   g[1].forEach(function(spec){
    if(spec&&typeof spec==='object'&&spec.el&&!spec.length){gi.appendChild(spec.el);n++;return}
    var f=find(spec);if(!f)return;
    var el=f.el;
    if(el.tagName==='SELECT'||el.tagName==='INPUT'){
     var c=el.cloneNode(true);c.removeAttribute('id');c.value=el.value;
     c.onchange=function(){el.value=c.value;el.dispatchEvent(new Event('change',{bubbles:true}));el.dispatchEvent(new Event('input',{bubbles:true}))};
     gi.appendChild(c);n++;return;
    }
    var blab=f.lab.replace(/^[^\w+#▶↶↷⇤↔⇥⤒↕⤓⟲⟳•]+\s*(?=\S)/,function(m){return m});
    var bk=norm(blab).toLowerCase();if(seenG[bk])return;seenG[bk]=1;
    var b=document.createElement('button');b.type='button';b.textContent=blab;b.title=f.lab;
    b.onclick=function(){var cur=find(spec);if(cur)cur.el.click()};gi.appendChild(b);n++});
   if(!n)return;var gl=document.createElement('div');gl.className='gl';gl.textContent=g[0];gd.appendChild(gi);gd.appendChild(gl);body.appendChild(gd)});
  if(!body.children.length){var e=document.createElement('div');e.style.cssText='opacity:.6;padding:8px';e.textContent='No tools found on this tab.';body.appendChild(e)}
  if(typeof window.sfRibbonAfterRender==='function')try{window.sfRibbonAfterRender(st.tab,body)}catch(_){}
  syncArrows();requestAnimationFrame(syncArrows);
  if(typeof window.fit==='function')requestAnimationFrame(function(){window.fit(true)});
 }
 var _lastBtnCount=0;
 function apply(){document.body.classList.toggle('sf-rb',!st.classic);}
 apply();render();
 /* late add-on buttons appear after load: rebuild ONLY once if toolbar button count actually changed */
 [document.getElementById('tools'),document.getElementById('t2'),document.getElementById('fmt'),document.querySelector('header')].forEach(function(el){
  if(el)new MutationObserver(function(){_btnDirty=true}).observe(el,{childList:true});
 });
 setTimeout(function(){
  _btnDirty=true;
  var c=document.querySelectorAll('#tools button, #t2 button, #fmt button, header button').length;
  if(c!==_lastBtnCount){_lastBtnCount=c;render()}
 },800);
 window.sfRibbon={render:render,tabs:TABS,find:find,state:st};
}catch(e){try{console.error('ribbon',e)}catch(_){}}})();
