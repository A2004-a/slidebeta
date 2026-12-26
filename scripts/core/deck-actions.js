/* Deck actions: named, scriptable operations on the open deck (window.sfX). The Actions window, the JSON tools and the MCP editor bridge all run these.
   Slide numbers start at 1. Each action takes one object and returns a short sentence saying what it did. */
(()=>{
if(window.sfX)return;const $=s=>document.querySelector(s);
const COL={red:'#e5484d',orange:'#f5a524',yellow:'#f2d100',green:'#30a46c',blue:'#2d5bff',purple:'#8e4ec6',none:''};
const N=()=>deck.slides.length,ok=i=>Number.isInteger(i)&&i>=0&&i<N();
const one=v=>ok(+v-1)?+v-1:-1;
const many=a=>{let v=a.indices!=null?a.indices:a.index;if(v==null||v==='all')return deck.slides.map((_,i)=>i);return(Array.isArray(v)?v:[v]).map(x=>+x-1).filter(ok)};
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const texts=d=>{const o=[],w=document.createTreeWalker(d,4);let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style'))o.push(n);return o};
const txt=s=>P(s.h).textContent.replace(/\s+/g,' ').trim();
const words=s=>txt(s).split(' ').filter(Boolean).length;
const editText=(idx,f)=>{let c=0;idx.forEach(i=>{const d=P(deck.slides[i].h);texts(d).forEach(n=>{const v=f(n.nodeValue,n);if(v!==n.nodeValue){n.nodeValue=v;c++}});deck.slides[i].h=d.innerHTML});return c};
const tc=s=>s.toLowerCase().replace(/(^|[\s\-–—:(])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(A|An|And|As|At|But|By|For|In|Nor|Of|On|Or|The|To|Vs)\b(?!$)/g,(m,w,o)=>o?w.toLowerCase():w);
const click=s=>{const b=$(s);if(b)b.click();return!!b};
const btn=t=>{const b=[...document.querySelectorAll('#t2 .btn')].find(x=>x.textContent===t);if(b)b.click();return!!b};
const A={
 set_label:a=>{const i=one(a.index);if(i<0)return'No such slide';deck.slides[i].lb=COL[a.color]!==undefined?COL[a.color]:a.color||'';render();return`Slide ${i+1} labelled ${a.color||'none'}`},
 label_matching:a=>{const q=String(a.query||'').toLowerCase();if(!q)return'Need a query';let c=0;deck.slides.forEach((s,i)=>{if((txt(s)+' '+(s.n||'')).toLowerCase().includes(q)){s.lb=COL[a.color]!==undefined?COL[a.color]:COL.blue;c++}});render();return`Labelled ${c} slide${c===1?'':'s'} mentioning "${a.query}"`},
 clear_labels:()=>{deck.slides.forEach(s=>delete s.lb);render();return'Cleared all colour labels'},
 hide_slides:a=>{const h=a.hide!==false,l=many(a);l.forEach(i=>{if(h)deck.slides[i].hide=1;else delete deck.slides[i].hide});render();return`${h?'Hid':'Unhid'} ${l.length} slide${l.length===1?'':'s'} in the show`},
 duplicate_slide:a=>{const i=one(a.index);if(i<0)return'No such slide';const n=Math.min(10,Math.max(1,+a.count||1));for(let k=0;k<n;k++)deck.slides.splice(i+1,0,JSON.parse(JSON.stringify(deck.slides[i])));cur=i+1;render();return`Duplicated slide ${i+1} ${n} time${n>1?'s':''}`},
 move_slide:a=>{const f=one(a.from),t=one(a.to);if(f<0||t<0)return'No such slide';const[s]=deck.slides.splice(f,1);deck.slides.splice(t,0,s);cur=t;render();return`Moved slide ${f+1} to position ${t+1}`},
 delete_slides:a=>{const l=many(a);if(!l.length||l.length>=N())return'Refusing: nothing selected, or that would delete every slide';deck.slides=deck.slides.filter((_,i)=>!l.includes(i));cur=Math.min(cur,N()-1);render();return`Deleted ${l.length} slide${l.length>1?'s':''} (Undo brings them back)`},
 remove_empty_slides:()=>{const k=deck.slides.filter(s=>words(s)>0||/<img|<svg|<table/.test(s.h));if(!k.length||k.length===N())return'No empty slides found';const n=N()-k.length;deck.slides=k;cur=Math.min(cur,N()-1);render();return`Removed ${n} empty slide${n>1?'s':''}`},
 reverse_slides:()=>{deck.slides.reverse();cur=0;render();return'Reversed the slide order'},
 set_notes:a=>{const l=many(a);l.forEach(i=>{const s=deck.slides[i],t=String(a.text||'');s.n=a.append&&s.n?s.n+'\n'+t:t});render();return`Notes set on ${l.length} slide${l.length===1?'':'s'}`},
 clear_notes:a=>{const l=many(a);l.forEach(i=>delete deck.slides[i].n);render();return`Cleared notes on ${l.length} slide${l.length===1?'':'s'}`},
 get_notes:a=>{const i=one(a.index);return i<0?'No such slide':`Notes for slide ${i+1}: ${deck.slides[i].n||'(none)'}`},
 set_alt:a=>{const l=many(a);let c=0;l.forEach(i=>{const d=P(deck.slides[i].h);d.querySelectorAll('img').forEach(im=>{if(a.only_missing&&im.alt)return;im.setAttribute('alt',String(a.alt||'').slice(0,200));c++});deck.slides[i].h=d.innerHTML});render();return`Alt text set on ${c} picture${c===1?'':'s'}`},
 replace_text:a=>{if(!a.find)return'Need find text';const re=new RegExp(String(a.find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),c=editText(many(a),v=>v.replace(re,()=>String(a.replace||'')));render();return`Replaced in ${c} text run${c===1?'':'s'}`},
 case_titles:a=>{const m=a.mode||'title',l=many(a);let c=0;l.forEach(i=>{const d=P(deck.slides[i].h);d.querySelectorAll('h1,h2,h3').forEach(h=>{if(h.children.length)return;const v=h.textContent,n=m==='upper'?v.toUpperCase():m==='lower'?v.toLowerCase():tc(v);if(n!==v){h.textContent=n;c++}});deck.slides[i].h=d.innerHTML});render();return`Changed ${c} heading${c===1?'':'s'} to ${m} case`},
 clean_text:a=>{const c=editText(many(a),v=>v.replace(/[ \t\u00a0]{2,}/g,' ').replace(/(^|[\s(])"/g,'$1\u201c').replace(/"/g,'\u201d').replace(/(\w)'(\w)/g,'$1\u2019$2').replace(/ +([,.;:!?])/g,'$1').replace(/\.\.\./g,'\u2026'));render();return`Tidied ${c} text run${c===1?'':'s'} (spaces, quotes, punctuation)`},
 strip_animations:a=>{const l=many(a);let c=0;l.forEach(i=>{const d=P(deck.slides[i].h);d.querySelectorAll('[data-an]').forEach(e=>{['data-an','data-ad','data-adl'].forEach(k=>e.removeAttribute(k));c++});deck.slides[i].h=d.innerHTML});render();return`Removed animations from ${c} item${c===1?'':'s'}`},
 compress_images:()=>btn('Compress pictures')?'Compressing large pictures…':'Compress tool not available',
 deck_stats:a=>{const w=deck.slides.reduce((t,s)=>t+words(s),0),nw=deck.slides.reduce((t,s)=>t+(s.n||'').split(/\s+/).filter(Boolean).length,0),im=deck.slides.reduce((t,s)=>t+(s.h.match(/<img/g)||[]).length,0),wpm=+a.wpm||130;return`${N()} slides · ${w} words on slides · ${im} picture${im===1?'':'s'} · notes on ${deck.slides.filter(s=>s.n).length}/${N()} · ${deck.slides.filter(s=>s.hide).length} hidden · talk time about ${Math.max(1,Math.round(nw/wpm))} min at ${wpm} wpm`},
 talk_time:a=>A.deck_stats(a),
 find_slides:a=>{const q=String(a.query||'').toLowerCase(),r=deck.slides.map((s,i)=>(txt(s)+' '+(s.n||'')).toLowerCase().includes(q)?i+1:0).filter(Boolean);return r.length?`"${a.query}" appears on slides ${r.join(', ')}`:`No slide mentions "${a.query}"`},
 go_to:a=>{const i=one(a.index);if(i<0)return'No such slide';cur=i;render();return`Opened slide ${i+1}`},
 rename_deck:a=>{if(!a.name)return'Need a name';deck.name=String(a.name).slice(0,120);render();return`Renamed to ${deck.name}`},
 set_theme:a=>{const o=[...$('#theme').options].map(x=>x.value);if(!o.includes(a.theme))return'Themes: '+o.join(', ');deck.theme=a.theme;delete deck.cfg;render();return`Theme set to ${a.theme}`},
 toggle_grid:()=>{const on=$('#frame').classList.toggle('grid');return`Grid overlay ${on?'on':'off'}`},
 vision:a=>{const s=document.querySelector('[aria-label="Colour-blind preview"]');if(!s)return'Preview not available';const m={normal:'',protanopia:0,deuteranopia:1,tritanopia:2,greyscale:3,grayscale:3}[String(a.mode||'normal').toLowerCase()];s.selectedIndex=m===''||m===undefined?0:m+1;s.onchange();return`Vision preview: ${s.options[s.selectedIndex].text}`},
 export_project:()=>click('#sv')?'Saving the project file…':'Save button not found',
 start_show:a=>{if(a.index){const i=one(a.index);if(i>=0){cur=i;render()}}return click('#play')?'Starting the slideshow':'Present button not found'},
 undo_last:()=>click('#un')?'Undid the last change':'Undo not available',
 redo_last:()=>click('#re')?'Redid the change':'Redo not available'
};
const SIG={set_label:'index,color:red|orange|yellow|green|blue|purple|none',label_matching:'query,color',clear_labels:'',hide_slides:'indices:[..] or all,hide:true|false',duplicate_slide:'index,count',move_slide:'from,to',delete_slides:'indices:[..]',remove_empty_slides:'',reverse_slides:'',set_notes:'index or indices or all,text,append:true|false',clear_notes:'indices',get_notes:'index',set_alt:'index or all,alt,only_missing:true',replace_text:'find,replace,index optional',case_titles:'mode:title|upper|lower,index optional',clean_text:'index optional',strip_animations:'index optional',compress_images:'',deck_stats:'wpm optional',talk_time:'wpm',find_slides:'query',go_to:'index',rename_deck:'name',set_theme:'theme',toggle_grid:'',vision:'mode:normal|protanopia|deuteranopia|tritanopia|greyscale',export_project:'',start_show:'index optional',undo_last:'',redo_last:''};
const doc=Object.keys(A).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
const base={has:t=>Object.prototype.hasOwnProperty.call(A,t),run:a=>{try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}},doc,names:Object.keys(A)};

window.sfX=base;
})();
(()=>{
const X=window.sfX;if(!X||X.names.includes('swap_slides'))return;
const N=()=>deck.slides.length,one=v=>{v=+v-1;return Number.isInteger(v)&&v>=0&&v<N()?v:-1};
const list=a=>{let v=a.indices!=null?a.indices:a.index;if(v==null||v==='all')return deck.slides.map((_,i)=>i);return(Array.isArray(v)?v:[v]).map(x=>+x-1).filter(i=>i>=0&&i<N())};
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const title=s=>{const h=P(s.h).querySelector('h1,h2,h3');return h?h.textContent.trim():''};
const words=s=>P(s.h).textContent.split(/\s+/).filter(Boolean).length;
const LBO=['#e5484d','#f5a524','#f2d100','#30a46c','#2d5bff','#8e4ec6'];
const A={
 swap_slides:a=>{const x=one(a.a),y=one(a.b);if(x<0||y<0)return'No such slide';[deck.slides[x],deck.slides[y]]=[deck.slides[y],deck.slides[x]];cur=y;render();return`Swapped slides ${x+1} and ${y+1}`},
 lock_slides:a=>{const l=list(a),on=a.lock!==false&&a.lock!=='false';l.forEach(i=>{if(on)deck.slides[i].lk=1;else delete deck.slides[i].lk});render();return`${on?'Locked':'Unlocked'} ${l.length} slide${l.length===1?'':'s'}`},
 get_outline:()=>deck.slides.map((s,i)=>`${i+1}. ${title(s)||'(no heading)'}${s.hide?' [hidden]':''}${s.lk?' [locked]':''}`).join('\n'),
 list_missing:a=>{const w=a.what||'notes',r=deck.slides.map((s,i)=>{const d=P(s.h);const bad=w==='notes'?!(s.n||'').trim():w==='alt'?[...d.querySelectorAll('img')].some(m=>!m.alt):w==='titles'?!d.querySelector('h1,h2,h3'):false;return bad?i+1:0}).filter(Boolean);return r.length?`Slides missing ${w}: ${r.join(', ')}`:`No slides are missing ${w}`},
 fill_missing_notes:a=>{const t=String(a.text||'Talking points: ');let c=0;deck.slides.forEach(s=>{if(!(s.n||'').trim()){s.n=a.text?t:t+(title(s)||'this slide');c++}});render();return`Added starter notes to ${c} slide${c===1?'':'s'}`},
 number_titles:a=>{let n=+a.start||1,c=0;list(a).forEach(i=>{const d=P(deck.slides[i].h),h=d.querySelector('h1,h2');if(h&&!h.children.length&&!/^\d+[.)]\s/.test(h.textContent)){h.textContent=`${n++}. ${h.textContent}`;deck.slides[i].h=d.innerHTML;c++}});render();return`Numbered ${c} heading${c===1?'':'s'}`},
 strip_title_numbers:a=>{let c=0;list(a).forEach(i=>{const d=P(deck.slides[i].h),h=d.querySelector('h1,h2');if(h&&!h.children.length&&/^\d+[.)]\s/.test(h.textContent)){h.textContent=h.textContent.replace(/^\d+[.)]\s+/,'');deck.slides[i].h=d.innerHTML;c++}});render();return`Removed numbers from ${c} heading${c===1?'':'s'}`},
 keep_slides:a=>{const l=list(a);if(!l.length||l.length===N())return'Nothing to remove (give the slides to keep)';deck.slides=l.sort((x,y)=>x-y).map(i=>deck.slides[i]);cur=0;render();return`Kept ${l.length} slide${l.length===1?'':'s'}, removed the rest (Undo restores them)`},
 sort_by_label:()=>{const k=s=>{const i=LBO.indexOf(s.lb);return i<0?99:i},cs=deck.slides[cur];deck.slides=deck.slides.map((s,i)=>[s,i]).sort((p,q)=>k(p[0])-k(q[0])||p[1]-q[1]).map(p=>p[0]);cur=Math.max(0,deck.slides.indexOf(cs));render();return'Grouped slides by label colour (red, orange, yellow, green, blue, purple, then unlabelled)'},
 longest_slides:a=>{const n=Math.min(10,+a.count||3);return'Most text: '+deck.slides.map((s,i)=>[i+1,words(s)]).sort((p,q)=>q[1]-p[1]).slice(0,n).map(p=>`slide ${p[0]} (${p[1]} words)`).join(', ')},
 replace_in_notes:a=>{if(!a.find)return'Need find text';const re=new RegExp(String(a.find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');let c=0;list(a).forEach(i=>{const s=deck.slides[i];if(s.n&&re.test(s.n)){re.lastIndex=0;s.n=s.n.replace(re,()=>String(a.replace||''));c++}});render();return`Updated notes on ${c} slide${c===1?'':'s'}`},
 copy_notes:a=>{const f=one(a.from),t=one(a.to);if(f<0||t<0)return'No such slide';deck.slides[t].n=deck.slides[f].n||'';render();return`Copied notes from slide ${f+1} to slide ${t+1}`},
 export_slides:a=>{const l=list(a);if(!l.length)return'No slides selected';const b=new Blob([JSON.stringify({name:deck.name+' (excerpt)',theme:deck.theme,cfg:deck.cfg,slides:l.map(i=>deck.slides[i])})],{type:'application/json'}),u=document.createElement('a');u.href=URL.createObjectURL(b);u.download=(deck.name||'deck').replace(/[^\w-]+/g,'_')+'-excerpt.json';u.click();setTimeout(()=>URL.revokeObjectURL(u.href),4000);return`Exported ${l.length} slide${l.length===1?'':'s'} as a project file (open it with Open project)`}
};
const SIG={swap_slides:'a,b',lock_slides:'indices:[..] or all,lock:true|false',get_outline:'',list_missing:'what:notes|alt|titles',fill_missing_notes:'text optional',number_titles:'start optional,index optional',strip_title_numbers:'index optional',keep_slides:'indices:[..]',sort_by_label:'',longest_slides:'count optional',replace_in_notes:'find,replace,index optional',copy_notes:'from,to',export_slides:'indices:[..]'};
const oh=X.has,or=X.run;
X.has=t=>Object.prototype.hasOwnProperty.call(A,t)||oh(t);
X.run=a=>{if(Object.prototype.hasOwnProperty.call(A,a.type)){try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}}return or(a)};
X.names=X.names.concat(Object.keys(A));
X.doc+=' '+Object.keys(A).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
})();
(()=>{
const X=window.sfX;if(!X||X.names.includes('add_comment'))return;
const N=()=>deck.slides.length,one=v=>{v=+v-1;return Number.isInteger(v)&&v>=0&&v<N()?v:-1};
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const words=s=>P(s.h).textContent.split(/\s+/).filter(Boolean).length,title=s=>{const h=P(s.h).querySelector('h1,h2,h3');return h?h.textContent.trim():''};
let mem=[];const gs=()=>{try{return JSON.parse(localStorage.getItem('sfx-snaps')||'[]')}catch(e){return mem}},ps=a=>{mem=a;try{localStorage.setItem('sfx-snaps',JSON.stringify(a))}catch(e){}};
const fmt=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
const tools=()=>[...document.querySelectorAll('header .btn,#tools .btn,#t2 .btn')].filter(b=>b.tagName==='BUTTON'&&b.textContent.trim()&&!/^(delete|⚡ actions)$/i.test(b.textContent.trim()));
const A={
 add_comment:a=>{const i=one(a.index);if(i<0||!a.text)return'Need a slide and comment text';(deck.slides[i].cmt=deck.slides[i].cmt||[]).push({t:String(a.text).slice(0,300),ts:Date.now()});render();return`Comment added to slide ${i+1}`},
 list_comments:()=>{const r=[];deck.slides.forEach((s,i)=>(s.cmt||[]).forEach(c=>r.push(`Slide ${i+1}: ${c.t}`)));return r.length?r.join('\n'):'No comments yet'},
 clear_comments:a=>{const l=a.index==null||a.index==='all'?deck.slides.map((_,i)=>i):[one(a.index)].filter(i=>i>=0);l.forEach(i=>delete deck.slides[i].cmt);render();return`Cleared comments on ${l.length} slide${l.length===1?'':'s'}`},
 save_snapshot:a=>{const n=String(a.name||'Snapshot '+new Date().toLocaleTimeString()).slice(0,40),l=gs().filter(x=>x.name!==n);l.push({name:n,ts:Date.now(),data:JSON.stringify(deck)});ps(l.slice(-8));return`Saved snapshot "${n}" (${N()} slides). Keeps the last 8.`},
 list_snapshots:()=>{const l=gs();return l.length?l.map(x=>`"${x.name}" · ${new Date(x.ts).toLocaleString()}`).join('\n'):'No snapshots saved'},
 restore_snapshot:a=>{const l=gs(),s=a.name?l.find(x=>x.name.toLowerCase()===String(a.name).toLowerCase()):l[l.length-1];if(!s)return'No such snapshot. Try list_snapshots.';deck=JSON.parse(s.data);cur=0;render();return`Restored "${s.name}" (${N()} slides). Undo goes back.`},
 run_tool:a=>{const q=String(a.name||'').trim().toLowerCase();if(!q)return'Need a tool name';const l=tools(),b=l.find(x=>x.textContent.trim().toLowerCase()===q)||l.find(x=>x.textContent.toLowerCase().includes(q));if(!b)return`No tool matching "${a.name}". Try list_tools.`;const t=b.textContent.trim();b.click();return`Opened: ${t}`},
 list_tools:()=>[...new Set(tools().map(b=>b.textContent.trim()))].slice(0,80).join(' · '),
 time_plan:a=>{const m=Math.max(1,+a.minutes||10),tot=m*60,w=deck.slides.map(s=>s.hide?0:Math.max(8,words(s))),sum=w.reduce((x,y)=>x+y,0)||1;deck.slides.forEach((s,i)=>{if(w[i])s.tt=Math.round(tot*w[i]/sum);else delete s.tt});render();return`Time plan for ${m} min:\n`+deck.slides.map((s,i)=>s.tt?`${i+1}. ${title(s)||'slide'} – ${fmt(s.tt)}`:null).filter(Boolean).join('\n')},
 get_slide_text:a=>{const i=one(a.index);return i<0?'No such slide':`Slide ${i+1}: ${P(deck.slides[i].h).textContent.replace(/\s+/g,' ').trim().slice(0,1200)||'(no text)'}`},
 flag_long_slides:a=>{const m=+a.max||60;let c=[];deck.slides.forEach((s,i)=>{if(words(s)>m){s.lb='#f5a524';c.push(i+1)}});render();return c.length?`Labelled slides over ${m} words orange: ${c.join(', ')}`:`No slide is over ${m} words`},
 notes_from_text:a=>{const l=a.index==null||a.index==='all'?deck.slides.map((_,i)=>i):[one(a.index)].filter(i=>i>=0);let c=0;l.forEach(i=>{const s=deck.slides[i];if((s.n||'').trim()&&!a.overwrite)return;const t=P(s.h).textContent.replace(/\s+/g,' ').trim();if(t){s.n='Say: '+t;c++}});render();return`Drafted notes from slide text on ${c} slide${c===1?'':'s'}`},
 sort_slides:a=>{const by=a.by==='title'?s=>title(s).toLowerCase():s=>words(s),d=a.order==='desc'?-1:1,cs=deck.slides[cur];deck.slides=deck.slides.map((s,i)=>[s,i]).sort((p,q)=>{const x=by(p[0]),y=by(q[0]);return(x<y?-1:x>y?1:0)*d||p[1]-q[1]}).map(p=>p[0]);cur=Math.max(0,deck.slides.indexOf(cs));render();return`Sorted slides by ${a.by==='title'?'title':'word count'}${d<0?' (high to low)':''}`}
};
const SIG={add_comment:'index,text',list_comments:'',clear_comments:'index optional',save_snapshot:'name',list_snapshots:'',restore_snapshot:'name optional',run_tool:'name:text of any toolbar button',list_tools:'',time_plan:'minutes',get_slide_text:'index',flag_long_slides:'max optional',notes_from_text:'index optional,overwrite:true',sort_slides:'by:words|title,order:asc|desc'};
const oh=X.has,or=X.run,own=t=>Object.prototype.hasOwnProperty.call(A,t);
X.has=t=>own(t)||oh(t);X.run=a=>own(a.type)?(()=>{try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}})():or(a);
X.names=X.names.concat(Object.keys(A));X.doc+=' '+Object.keys(A).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
/* comment badges on thumbnails */
const side=document.querySelector('#side'),badge=()=>document.querySelectorAll('#side .item').forEach(it=>{const n=((deck.slides[+it.dataset.i]||{}).cmt||[]).length;if(n&&!it.querySelector('.sfcm')){const b=document.createElement('i');b.className='sfcm';b.textContent='💬 '+n;it.appendChild(b)}});
new MutationObserver(badge).observe(side,{childList:true});badge();
})();
