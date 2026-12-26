;
/* JS#189 (L22785-22870) */
/* ===== SlideBeta b5 step 1: shared AI helpers + "Ask AI" command box (Ctrl/Cmd+K) ===== */
(()=>{try{
const A=window.sfAI;
if(!A||!A.send||!A.llm){console.warn('sf-b5-1: AI bridge missing');return}
const $=s=>document.querySelector(s);
const LSG=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const LSS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const B=window.sfB5=window.sfB5||{};
B.$=$;B.LSG=LSG;B.LSS=LSS;B.esc=esc;
B.words=s=>String(s||'').split(/\s+/).filter(Boolean).length;
B.toast=m=>{try{if(window.sfToast)window.sfToast(m)}catch(e){}};
/* make a restore point so Undo returns to the state before an AI change */
B.undoPoint=()=>{try{if(typeof _fc==='function')_fc();if(typeof hpush==='function')hpush()}catch(e){}};
B.modelOn=()=>{try{return A.modelOn()}catch(e){return ''}};
/* one click: switch the assistant to the free, no-sign-in models */
B.connectFree=()=>{const s=$('#cpv');if(!s)return false;s.value='free';s.dispatchEvent(new Event('change',{bubbles:true}));return true};
/* tolerant JSON reader: strips code fences and finds the first {...} or [...] */
B.json=t=>{if(t==null)return null;t=String(t).replace(/```(?:json)?/gi,'').trim();try{return JSON.parse(t)}catch(e){}
 const a=t.search(/[\[{]/);if(a<0)return null;const open=t[a],close=open==='{'?'}':']',z=t.lastIndexOf(close);if(z<=a)return null;
 try{return JSON.parse(t.slice(a,z+1))}catch(e){}
 try{return JSON.parse(t.slice(a,z+1).replace(/,\s*([}\]])/g,'$1'))}catch(e){return null}};
/* plain-text ask: returns the model's text, or throws a friendly error */
B.ask=async(system,user)=>{if(!B.modelOn())throw new Error('No AI model is connected yet. Press "Use free AI" to connect one.');
 const r=await A.llm([{role:'user',content:String(user)}],String(system));if(r==null||!String(r).trim())throw new Error('The model sent back nothing. Try again.');return String(r)};
/* ask for JSON and retry once if the reply could not be read */
B.askJSON=async(system,user)=>{const sys=system+'\nReply with ONLY valid JSON. No markdown fences, no commentary.';let t=await B.ask(sys,user),j=B.json(t);
 if(j==null){t=await B.ask(sys+'\nYour previous reply was not valid JSON. Reply with JSON only.',user);j=B.json(t)}
 if(j==null)throw new Error('The model reply could not be read. Try again or pick another model.');return j};
/* deck helpers */
B.agent=()=>window.sfAgent||{};
B.html=i=>{try{return deck.slides[i].h}catch(e){return''}};
B.box=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
B.slideTexts=i=>{try{return B.agent().slotsOf(B.html(i))}catch(e){return[]}};
B.slideTitle=i=>{try{const e=B.box(B.html(i)).querySelector('h1,h2,h3');return(e?e.textContent:(B.slideTexts(i)[0]||'')).replace(/\s+/g,' ').trim().slice(0,60)}catch(e){return''}};
B.deckDigest=(max)=>{try{return deck.slides.map((s,i)=>(i+1)+'. '+B.slideTitle(i)+' | '+B.slideTexts(i).slice(0,8).join(' / ')).join('\n').slice(0,max||6000)}catch(e){return''}};
B.cur=()=>{try{return cur}catch(e){return 0}};
/* run a model call with a busy label on a button */
B.busy=async(btn,label,fn)=>{if(!btn)return fn();const o=btn.textContent;btn.disabled=true;btn.textContent=label;try{return await fn()}finally{btn.disabled=false;btn.textContent=o}};

/* ---------- Ask AI dialog ---------- */
const RK='slidebeta-b5-recent';
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-ask';dlg.style.width='min(96vw,640px)';dlg.setAttribute('aria-label','Ask AI');
document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const SUG=[['Punchier','Make the wording punchier and more direct'],['Add an example','Add one concrete example to each point'],['3 bullets max','Cut every list to at most 3 short bullets'],['For beginners','Rewrite for a complete beginner, with plain words'],['For executives','Rewrite for senior executives: lead with the outcome'],['Add a story hook','Open with a one-line story hook, then keep the facts'],['Fix flow','Make the slides flow in a clearer order with smoother wording']];
const recent=()=>{const r=LSG(RK,[]);return Array.isArray(r)?r.filter(x=>typeof x==='string').slice(0,6):[]};
const draw=()=>{const M=B.modelOn(),rc=recent();
 dlg.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\u2728 Ask AI</h3><button class="btn" id="b5x">Close</button></div>'
 +'<p class="h" style="margin:6px 0 8px">Type what you want in plain words. Shortcut: Ctrl/Cmd + K.</p>'
 +(M?'':'<div class="pxc" id="b5nm"><b>No AI model is connected.</b><p style="margin:4px 0">Free models need no key or sign-in.</p><button class="btn p" id="b5free">Use free AI</button> <button class="btn" id="b5set">Other options</button></div>')
 +'<textarea id="b5i" rows="3" maxlength="600" placeholder="e.g. Make this slide punchier and add a concrete example" style="width:100%;border:1px solid var(--ul);border-radius:8px;padding:8px;background:var(--ui);color:inherit;resize:vertical"></textarea>'
 +'<div class="aiop" style="margin-top:8px"><label>Apply to <select id="b5sc" class="btn"><option value="slide">This slide</option><option value="deck">Whole deck</option></select></label>'
 +'<label>Mode <select id="b5md" class="btn"><option value="text">Rewrite text only</option><option value="any">Anything (slides, design, notes)</option></select></label>'
 +'<label><input type="checkbox" id="b5pv"> Preview first</label></div>'
 +'<div class="cch" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">'+SUG.map((s,i)=>'<button class="btn" data-s="'+i+'" style="font-size:12px;padding:4px 10px;border-radius:99px">'+esc(s[0])+'</button>').join('')+'</div>'
 +(rc.length?'<h4 class="aig" style="margin:10px 0 6px;font-size:13px;opacity:.7">Recent</h4><div style="display:flex;flex-wrap:wrap;gap:6px">'+rc.map((s,i)=>'<button class="btn" data-r="'+i+'" style="font-size:12px;padding:4px 10px;border-radius:99px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(s.slice(0,48))+'</button>').join('')+'</div>':'')
 +'<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn p" id="b5go">Run \u2728</button></div>';
 const ta=dlg.querySelector('#b5i');
 dlg.querySelector('#b5x').onclick=()=>dlg.close();
 const f=dlg.querySelector('#b5free');if(f)f.onclick=()=>{B.connectFree();B.toast('Free AI connected');draw()};
 const st=dlg.querySelector('#b5set');if(st)st.onclick=()=>{dlg.close();const g=$('#chg');if(g)g.click()};
 dlg.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ta.value=SUG[+b.dataset.s][1];ta.focus()});
 dlg.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ta.value=recent()[+b.dataset.r];ta.focus()});
 ta.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();go()}};
 dlg.querySelector('#b5go').onclick=go};
const prompt1=(ins,sc,mode)=>{const tgt=sc==='deck'?'every slide (1 to '+deck.slides.length+')':'slide '+(B.cur()+1)+' only';
 if(mode==='any')return'The user asks: "'+ins+'". Scope: '+tgt+'. Do exactly this using whichever actions fit best. Keep every fact; never invent statistics. If you rewrite text use fill_slide with the same number of texts as the slide has.';
 return'Apply this instruction to '+tgt+': "'+ins+'". Keep the same meaning, facts and number of text slots; never invent statistics. Reply with one fill_slide action per slide (index, texts with the same number of items as the slide has, null for any text that should stay). No other actions.'};
function go(){const ta=dlg.querySelector('#b5i'),ins=(ta.value||'').trim().replace(/"/g,"'");if(!ins){ta.focus();return}
 if(!B.modelOn()){B.toast('Connect a model first: press "Use free AI"');return}
 const sc=dlg.querySelector('#b5sc').value,md=dlg.querySelector('#b5md').value,pv=dlg.querySelector('#b5pv').checked;
 LSS(RK,[ins,...recent().filter(x=>x!==ins)].slice(0,6));dlg.close();
 try{if(typeof A.setOpen==='function')A.setOpen(true);if(pv&&A.forceReview)A.forceReview()}catch(e){}
 A.send(prompt1(ins,sc,md))}
B.openAsk=(preset)=>{draw();dlg.showModal();const ta=dlg.querySelector('#b5i');if(preset&&typeof preset==='string')ta.value=preset;ta.focus()};

/* toolbar button + AI tools card + keyboard shortcut */
const t2=$('#t2');if(t2&&!$('#b5askb')){const b=document.createElement('button');b.className='btn';b.id='b5askb';b.textContent='\u2728 Ask AI';b.title='Tell the AI what to change (Ctrl/Cmd + K)';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openAsk();t2.appendChild(b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='askai'))A.tasks.unshift({k:'askai',g:'Custom',l:'Ask AI',d:'Type any instruction in your own words',sc:0,m:()=>{setTimeout(()=>B.openAsk(),0);return null}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&String(e.key).toLowerCase()==='k'){const d=document.querySelector('dialog[open]');if(d&&d!==dlg)return;e.preventDefault();if(dlg.open)dlg.querySelector('#b5i').focus();else B.openAsk()}});
/* help table */
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-1]'))hp.insertAdjacentHTML('beforeend','<table data-b5-1><tr><td>Ask AI</td><td>Press Ctrl/Cmd + K or the Ask AI button, type what you want in your own words, choose this slide or the whole deck, and run it. No model yet? Press Use free AI. Preview first lets you untick changes before they apply</td></tr></table>');
}catch(e){console.error('sf-b5-1',e)}})();
;
/* JS#190 (L22871-22919) */
/* ===== SlideBeta b5 step 2: select text on a slide, get an AI rewrite menu ===== */
(()=>{try{
const B=window.sfB5;if(!B||!B.ask){console.warn('sf-b5-2: helpers missing');return}
const $=B.$,esc=B.esc;
const frame=$('#frame');if(!frame)return;
const bar=document.createElement('div');bar.id='sf-b5-sel';bar.hidden=true;bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','AI text tools');
bar.style.cssText='position:fixed;z-index:99990;display:flex;flex-wrap:wrap;gap:4px;max-width:min(94vw,420px);padding:6px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);border-radius:12px;box-shadow:0 6px 24px #0004;font:13px system-ui';
document.body.appendChild(bar);
const ACT=[['Shorten','Make it much shorter, keep the key phrase only.'],['Clearer','Make it clearer and easier to read, same meaning.'],['Expand','Add one concrete detail, a little longer.'],['Formal','Make the tone more formal and professional.'],['Friendly','Make the tone warmer and conversational.'],['Fix','Fix spelling, grammar and punctuation only.'],['Translate','__translate'],['Ask\u2026','__ask']];
let saved=null,working=false;
const inFrame=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return !!(e&&e.closest&&e.closest('#frame .slide')&&!e.closest('.ftr'))};
const hide=()=>{if(working)return;bar.hidden=true};
const css='padding:4px 9px;border:1px solid var(--ul,#d5dae6);border-radius:8px;background:var(--ui,#eef1f6);color:inherit;cursor:pointer;font:inherit;font-size:12px';
const showMenu=(rect)=>{bar.innerHTML='<button data-x="ai" style="'+css+';font-weight:700" disabled>\u2728 AI</button>'+ACT.map((a,i)=>'<button data-i="'+i+'" style="'+css+'">'+a[0]+'</button>').join('');
 bar.hidden=false;const w=bar.offsetWidth,h=bar.offsetHeight;let x=rect.left+rect.width/2-w/2,y=rect.top-h-8;if(y<4)y=rect.bottom+8;x=Math.max(4,Math.min(innerWidth-w-4,x));y=Math.max(4,Math.min(innerHeight-h-4,y));bar.style.left=x+'px';bar.style.top=y+'px'};
const check=()=>{if(working)return;const s=getSelection();if(!s||s.rangeCount===0||s.isCollapsed){hide();return}
 const r=s.getRangeAt(0),t=s.toString().trim();if(t.length<3||t.length>600||!inFrame(r.commonAncestorContainer)){hide();return}
 saved={range:r.cloneRange(),text:t};const rc=r.getBoundingClientRect();if(!rc.width&&!rc.height){hide();return}showMenu(rc)};
let _t;const sched=()=>{clearTimeout(_t);_t=setTimeout(check,120)};
document.addEventListener('mouseup',sched);document.addEventListener('keyup',e=>{if(e.shiftKey||/Arrow|Home|End/.test(e.key))sched()});document.addEventListener('touchend',sched);
document.addEventListener('mousedown',e=>{if(!bar.contains(e.target))hide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
frame.addEventListener('scroll',hide,true);
bar.addEventListener('mousedown',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
const cleanOut=(t,orig)=>{t=String(t).trim().replace(/^```[a-z]*\s*|\s*```$/g,'').replace(/^["'\u201c\u2018]+|["'\u201d\u2019]+$/g,'').replace(/\s*\n+\s*/g,' ').trim();
 const lim=Math.max(80,Math.round(orig.length*2.6));return t.slice(0,lim)};
const SYS='You rewrite short text for presentation slides. You receive the slide title for context, then the selected text. Reply with ONLY the rewritten text: no quotes, no labels, no explanation, no markdown. Keep the original language unless told to translate. Never invent statistics, dates or quotes.';
const replace=(text)=>{const r=saved.range,s=getSelection();const ed=(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement).closest('[contenteditable]');
 B.undoPoint();if(ed)ed.focus();s.removeAllRanges();s.addRange(r);let ok=false;try{ok=document.execCommand('insertText',false,text)}catch(e){}
 if(!ok){r.deleteContents();r.insertNode(document.createTextNode(text));if(ed)ed.dispatchEvent(new Event('input',{bubbles:true}))}
};
const run=async(label,instr)=>{if(!saved||working)return;if(!B.modelOn()){B.toast('Connect a model first: open Ask AI and press Use free AI');return}
 working=true;const btns=[...bar.querySelectorAll('button')];btns.forEach(b=>b.disabled=true);const mark=bar.querySelector('[data-x]');mark.textContent='\u2728 Working...';
 try{const cur=B.cur(),ctx=B.slideTitle(cur);
  const out=await B.ask(SYS,'Slide title: '+ctx+'\nInstruction: '+instr+'\nSelected text: '+saved.text);
  const t=cleanOut(out,saved.text);if(!t)throw new Error('Empty reply');
  working=false;replace(t);B.toast(label+': done. Ctrl/Cmd + Z undoes it.');bar.hidden=true}
 catch(e){working=false;B.toast('AI could not rewrite that: '+(e&&e.message||e));btns.forEach(b=>b.disabled=false);mark.textContent='\u2728 AI';mark.disabled=true}};
bar.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const a=ACT[+b.dataset.i];
 if(a[1]==='__translate'){const l=prompt('Translate the selected text into which language?','Spanish');if(l&&l.trim())run('Translate','Translate into '+l.trim().slice(0,40)+'.');return}
 if(a[1]==='__ask'){bar.innerHTML='<input id="b5si" maxlength="200" placeholder="What should the AI do with this text?" style="flex:1;min-width:220px;padding:6px 8px;border:1px solid var(--ul,#d5dae6);border-radius:8px;background:var(--ui,#eef1f6);color:inherit;font:inherit"><button data-go="1" style="'+css+';font-weight:700">Go</button>';const inp=bar.querySelector('#b5si');inp.focus();
  const go=()=>{const v=inp.value.trim();if(v)run('Ask AI',v.replace(/\n/g,' '))};inp.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();go()}if(ev.key==='Escape')hide()};bar.querySelector('[data-go]').onclick=go;return}
 run(a[0],a[1])});
B.selectionAI={run,bar};
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-2]'))hp.insertAdjacentHTML('beforeend','<table data-b5-2><tr><td>AI on selected text</td><td>Select a few words on a slide and a small AI menu appears: Shorten, Clearer, Expand, Formal, Friendly, Fix, Translate, or Ask... with your own instruction. Ctrl/Cmd + Z undoes it</td></tr></table>');
}catch(e){console.error('sf-b5-2',e)}})();
;
/* JS#191 (L22920-23000) */
/* ===== SlideBeta b5 step 3: accessibility check (alt text with AI, contrast fix, missing titles) ===== */
(()=>{try{
const B=window.sfB5,A=window.sfAI;if(!B||!A){console.warn('sf-b5-3: helpers missing');return}
const $=B.$,esc=B.esc;
const frame=$('#frame');if(!frame)return;
/* ----- colour maths ----- */
const rgbOf=s=>{const m=String(s).match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\s*\)/i);if(!m)return null;let a=m[4]==null?1:(/%/.test(m[4])?parseFloat(m[4])/100:parseFloat(m[4]));return{r:+m[1],g:+m[2],b:+m[3],a}};
const lum=c=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const ratio=(a,b)=>{const x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return(hi+.05)/(lo+.05)};
const bgStops=el=>{for(let e=el;e&&e.nodeType===1;e=e.parentElement){const cs=getComputedStyle(e);const bi=cs.backgroundImage;if(bi&&bi!=='none'){const st=[...bi.matchAll(/rgba?\([^)]*\)/g)].map(m=>rgbOf(m[0])).filter(c=>c&&c.a>.5);if(st.length)return st}
  const bc=rgbOf(cs.backgroundColor);if(bc&&bc.a>.5)return[bc]}return null};
/* ----- scan the whole deck ----- */
const host=()=>{const live=frame.querySelector('.slide');const h=live?live.cloneNode(false):document.createElement('div');h.removeAttribute('id');h.classList.add('sf-b5-ghost');h.style.cssText=(live?live.style.cssText:'')+';position:absolute;left:-99999px;top:0;pointer-events:none;visibility:hidden';
 if(live){h.style.width=live.offsetWidth+'px';h.style.height=live.offsetHeight+'px'}return h};
const scan=()=>{try{if(typeof _fc==='function')_fc()}catch(e){}
 const out={alt:[],low:[],notitle:[],n:deck.slides.length};
 const g=host();frame.appendChild(g);
 try{deck.slides.forEach((s,i)=>{const th=s.th;if(th)g.dataset.th=th;else delete g.dataset.th;
   g.innerHTML=s.h;
   g.querySelectorAll('img').forEach((im,k)=>{const alt=(im.getAttribute('alt')||'').trim();if(!alt&&im.getAttribute('role')!=='presentation')out.alt.push({i,k,src:im.getAttribute('src')||''})});
   const all=[...g.querySelectorAll('*')];
   all.forEach((el,idx)=>{if(el.closest('svg,style,script,.ftr'))return;if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
    const cs=getComputedStyle(el),fg=rgbOf(cs.color);if(!fg||fg.a<.2)return;const bgs=bgStops(el);if(!bgs)return;
    const worst=Math.min(...bgs.map(b=>ratio(fg,b)));const px=parseFloat(cs.fontSize)||16,bold=(parseInt(cs.fontWeight,10)||400)>=700,large=px>=24||(px>=18.6&&bold);const need=large?3:4.5;
    if(worst<need)out.low.push({i,idx,ratio:Math.round(worst*10)/10,need,text:(el.textContent||'').trim().slice(0,40),bgs})});
   const hasT=g.querySelector('h1,h2,h3');if(i>0&&!hasT&&B.slideTexts(i).length)out.notitle.push(i)})}
 finally{g.remove()}
 return out};
B.a11yScan=scan;
/* ----- fixes ----- */
const setHtml=(i,h)=>{deck.slides[i].h=h};
const applyAlt=(items)=>{B.undoPoint();const by={};items.forEach(it=>{(by[it.i]=by[it.i]||[]).push(it)});
 Object.keys(by).forEach(i=>{const d=B.box(deck.slides[i].h),ims=[...d.querySelectorAll('img')];by[i].forEach(it=>{const im=ims[it.k];if(im&&it.alt)im.setAttribute('alt',it.alt.slice(0,160))});setHtml(+i,d.innerHTML)});
 if(typeof render==='function')render()};
const fixContrast=(rows)=>{B.undoPoint();const by={};rows.forEach(r=>{(by[r.i]=by[r.i]||[]).push(r)});
 Object.keys(by).forEach(i=>{const d=B.box(deck.slides[i].h),all=[...d.querySelectorAll('*')];by[i].forEach(r=>{const el=all[r.idx];if(!el)return;
  const dark={r:0,g:0,b:0,a:1},light={r:255,g:255,b:255,a:1};const sd=Math.min(...r.bgs.map(b=>ratio(dark,b))),sl=Math.min(...r.bgs.map(b=>ratio(light,b)));
  el.style.color=sd>=sl?'#111111':'#ffffff'});setHtml(+i,d.innerHTML)});
 if(typeof render==='function')render()};
/* ----- AI alt text ----- */
const genAlt=async(items)=>{const ctx=items.map((it,n)=>({n,slide:it.i+1,title:B.slideTitle(it.i),text:B.slideTexts(it.i).slice(0,6).join(' / ').slice(0,300),file:/^data:/.test(it.src)?'embedded picture':it.src.split('/').pop().split('?')[0].slice(0,60)}));
 const sys='You write alt text for pictures in presentation slides, for people who use screen readers. You cannot see the pictures: infer what each most likely shows from the slide title, the slide text and the file name, and describe it in plain words (at most 14 words, no "image of" or "picture of"). If a picture is probably just decoration, reply with an empty string for it. Reply with a JSON array of objects {"n":number,"alt":string}, one per picture.';
 const j=await B.askJSON(sys,JSON.stringify(ctx));const arr=Array.isArray(j)?j:(j&&Array.isArray(j.items)?j.items:[]);const m={};arr.forEach(x=>{if(x&&x.n!=null)m[x.n]=String(x.alt||'').trim()});return items.map((it,n)=>Object.assign({},it,{alt:m[n]||''}))};
/* ----- dialog ----- */
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-a11y';dlg.style.width='min(96vw,680px)';dlg.setAttribute('aria-label','Accessibility check');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const goTo=i=>{dlg.close();const it=document.querySelectorAll('#side .item')[i];if(it)it.click()};
let R=null,ALT=null;
const section=(h,n,body)=>'<h4 style="margin:14px 0 6px;font-size:14px">'+h+' <span style="opacity:.6;font-weight:400">('+n+')</span></h4>'+body;
const draw=()=>{R=R||scan();const M=B.modelOn();
 let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\u267F Accessibility check</h3><button class="btn" id="a1x">Close</button></div><p class="h" style="margin:6px 0 4px">Checks pictures without descriptions, hard-to-read text colours and slides with no title, across '+R.n+' slides.</p>';
 const total=R.alt.length+R.low.length+R.notitle.length;
 if(!total)h+='<div class="pxc"><b>All clear.</b> No problems found.</div>';
 /* alt text */
 let ab='';if(R.alt.length){if(ALT){ab=ALT.map((it,n)=>'<div class="pxr"><img alt="" src="'+esc(it.src)+'" style="width:54px;height:40px;object-fit:cover;border-radius:6px;flex:none"><span><small>Slide '+(it.i+1)+'</small><input data-n="'+n+'" value="'+esc(it.alt)+'" maxlength="160" placeholder="Describe this picture (leave empty if decorative)" style="width:100%;padding:5px 8px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:inherit"></span></div>').join('')+'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button class="btn" id="a1re">Write again</button><button class="btn p" id="a1ap">Apply descriptions</button></div>'}
  else ab='<div class="pxr"><span>'+R.alt.length+' picture'+(R.alt.length>1?'s':'')+' with no description (slides '+[...new Set(R.alt.map(x=>x.i+1))].slice(0,12).join(', ')+')</span>'+(M?'<button class="btn p" id="a1ai">\u2728 Write with AI</button>':'<button class="btn" id="a1fr">Use free AI</button>')+'</div>'}
 else ab='<p class="h">Every picture has a description.</p>';
 h+=section('Pictures without descriptions',R.alt.length,ab);
 /* contrast */
 let cb='';if(R.low.length){cb=R.low.slice(0,8).map(r=>'<div class="pxr"><span><small>Slide '+(r.i+1)+' \u00B7 contrast '+r.ratio+':1 (needs '+r.need+':1)</small>'+esc(r.text)+'</span><button class="btn" data-go="'+r.i+'">Go</button></div>').join('')+(R.low.length>8?'<p class="h">...and '+(R.low.length-8)+' more</p>':'')+'<div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn p" id="a1fx">Fix all contrast</button></div>'}else cb='<p class="h">Text colours are easy to read.</p>';
 h+=section('Hard-to-read text',R.low.length,cb);
 /* titles */
 let tb=R.notitle.length?R.notitle.slice(0,10).map(i=>'<div class="pxr"><span>Slide '+(i+1)+' has no title</span><button class="btn" data-go="'+i+'">Go</button></div>').join(''):'<p class="h">Every slide has a title.</p>';
 h+=section('Slides without a title',R.notitle.length,tb);
 h+='<div style="display:flex;justify-content:space-between;margin-top:14px"><button class="btn" id="a1rs">Scan again</button></div><p class="h" id="a1st" style="margin-top:8px"></p>';
 dlg.innerHTML=h;const st=t=>{const o=dlg.querySelector('#a1st');if(o)o.textContent=t};
 dlg.querySelector('#a1x').onclick=()=>dlg.close();dlg.querySelector('#a1rs').onclick=()=>{R=null;ALT=null;draw()};
 dlg.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goTo(+b.dataset.go));
 const fr=dlg.querySelector('#a1fr');if(fr)fr.onclick=()=>{B.connectFree();draw()};
 const ai=dlg.querySelector('#a1ai');if(ai)ai.onclick=async()=>{try{await B.busy(ai,'Writing...',async()=>{ALT=await genAlt(R.alt.slice(0,20))});draw()}catch(e){st('AI could not do that: '+(e.message||e))}};
 const re=dlg.querySelector('#a1re');if(re)re.onclick=async()=>{try{await B.busy(re,'Writing...',async()=>{ALT=await genAlt(R.alt.slice(0,20))});draw()}catch(e){st('AI could not do that: '+(e.message||e))}};
 const ap=dlg.querySelector('#a1ap');if(ap)ap.onclick=()=>{dlg.querySelectorAll('input[data-n]').forEach(inp=>{ALT[+inp.dataset.n].alt=inp.value.trim()});const ok=ALT.filter(x=>x.alt);if(!ok.length){st('Type or generate at least one description first.');return}applyAlt(ok);B.toast('Added '+ok.length+' picture description'+(ok.length>1?'s':''));R=null;ALT=null;draw()};
 const fx=dlg.querySelector('#a1fx');if(fx)fx.onclick=()=>{fixContrast(R.low);B.toast('Contrast fixed on '+new Set(R.low.map(r=>r.i)).size+' slide(s). Undo works.');R=null;draw()}};
B.openA11y=()=>{R=null;ALT=null;draw();dlg.showModal()};
/* entry points */
const t2=$('#t2');if(t2&&!$('#b5a11yb')){const b=document.createElement('button');b.className='btn';b.id='b5a11yb';b.textContent='\u267F Access';b.title='Check pictures, colours and titles for accessibility';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openA11y();t2.appendChild(b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='a11y'))A.tasks.push({k:'a11y',g:'Review',l:'Accessibility check',d:'Alt text, colour contrast, titles',o:()=>{setTimeout(()=>B.openA11y(),0);return{reply:'Opening the accessibility check.',actions:[]}}});
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-3]'))hp.insertAdjacentHTML('beforeend','<table data-b5-3><tr><td>Accessibility check</td><td>Press Access in the toolbar. It lists pictures with no description (AI can write them for you to edit), text that is hard to read against its background (one click fixes it) and slides with no title. Undo reverses any fix</td></tr></table>');
}catch(e){console.error('sf-b5-3',e)}})();
;
/* JS#192 (L23001-23053) */
/* ===== SlideBeta b5 step 4: talk-time planner + AI speaker scripts that fit your time ===== */
(()=>{try{
const B=window.sfB5,A=window.sfAI;if(!B||!A){console.warn('sf-b5-4: helpers missing');return}
const $=B.$,esc=B.esc,SK='slidebeta-b5-talk';
const cfg=()=>Object.assign({min:10,wpm:130},B.LSG(SK,{}));
const save=c=>B.LSS(SK,c);
const notesOf=i=>String(deck.slides[i].n||'').trim();
const slideWords=i=>B.words(B.slideTexts(i).join(' '));
const secs=(i,wpm)=>{const n=B.words(notesOf(i));return Math.max(10,Math.round((n?n:slideWords(i)*1.6)/wpm*60))};
const fmt=s=>{const m=Math.floor(s/60),r=Math.round(s%60);return m+':'+String(r).padStart(2,'0')};
const plan=(c)=>{const N=deck.slides.length,tot=c.min*c.wpm;const w=deck.slides.map((s,i)=>{const t=B.slideTitle(i),end=/^(thank|questions|q ?& ?a|the end)/i.test(t);const base=i===0?.5:end?.35:.7+Math.min(slideWords(i)/50,.7);return base});
 const sum=w.reduce((a,b)=>a+b,0)||1;return w.map(x=>Math.max(15,Math.round(tot*x/sum)))};
/* ----- AI script writer ----- */
const SYS='You are a speech coach writing speaker notes for a live talk. For each slide write what the speaker will SAY: first person, spoken and conversational, short sentences, no bullet characters. Aim for the given targetWords (within 15 percent). Add a brief natural transition into the next slide unless it is the last one. Use only facts and numbers that appear on the slides; never invent statistics, quotes or dates. Write in the same language as the slides. Reply with a JSON array of {"n":number,"notes":string}, one per slide given.';
const writeAll=async(c,mode,onProg)=>{const N=deck.slides.length,tw=plan(c),titles=deck.slides.map((s,i)=>(i+1)+'. '+B.slideTitle(i)).join(' | ').slice(0,1200);
 const idx=[];for(let i=0;i<N;i++){if(mode==='empty'&&notesOf(i))continue;idx.push(i)}
 const out={};const CH=6;for(let p=0;p<idx.length;p+=CH){const part=idx.slice(p,p+CH);onProg&&onProg(p,idx.length);
  const payload={deckOutline:titles,slides:part.map(i=>({n:i+1,title:B.slideTitle(i),text:B.slideTexts(i).slice(0,8).join(' / ').slice(0,420),targetWords:tw[i],next:i+1<N?B.slideTitle(i+1):''}))};
  const j=await B.askJSON(SYS,JSON.stringify(payload));const arr=Array.isArray(j)?j:(j&&Array.isArray(j.slides)?j.slides:[]);
  arr.forEach(x=>{const n=parseInt(x&&x.n,10);if(n>=1&&n<=N&&x.notes)out[n-1]=String(x.notes).replace(/\s+/g,' ').trim().slice(0,1800)})}
 onProg&&onProg(idx.length,idx.length);return out};
/* ----- dialog ----- */
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-talk';dlg.style.width='min(96vw,700px)';dlg.setAttribute('aria-label','Talk time planner');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
let DRAFT=null;
const draw=()=>{const c=cfg(),N=deck.slides.length,M=B.modelOn(),tw=plan(c);const S=deck.slides.map((s,i)=>secs(i,c.wpm)),T=S.reduce((a,b)=>a+b,0),goal=c.min*60,diff=T-goal;
 const verdict=Math.abs(diff)<=goal*.1?'<b style="color:#16a34a">On target</b>':diff>0?'<b style="color:#e5484d">'+fmt(diff)+' over</b>':'<b style="color:#d97706">'+fmt(-diff)+' under</b>';
 const mx=Math.max(...S,1);const noNotes=deck.slides.filter((s,i)=>!notesOf(i)).length;
 let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\uD83C\uDFA4 Talk time planner</h3><button class="btn" id="a4x">Close</button></div>'
 +'<div class="aiop" style="margin:10px 0"><label>Talk length <input id="a4m" type="number" min="1" max="180" value="'+c.min+'" class="btn" style="width:70px"> min</label><label>Pace <select id="a4w" class="btn"><option value="110"'+(c.wpm==110?' selected':'')+'>Slow (110 wpm)</option><option value="130"'+(c.wpm==130?' selected':'')+'>Normal (130 wpm)</option><option value="150"'+(c.wpm==150?' selected':'')+'>Fast (150 wpm)</option></select></label></div>'
 +'<div class="pxc"><b>Estimated '+fmt(T)+'</b> for a '+c.min+' min talk: '+verdict+'<br><small>'+N+' slides \u00B7 '+(N-noNotes)+' with speaker notes. Slides without notes are estimated from their on-slide text.</small></div>'
 +'<div style="margin:8px 0">'+S.map((s,i)=>'<div style="display:flex;align-items:center;gap:8px;margin:3px 0;font-size:12px"><span style="width:26px;text-align:right;opacity:.7">'+(i+1)+'</span><div style="flex:1;height:10px;background:var(--ui);border-radius:6px;overflow:hidden"><div style="height:100%;width:'+Math.round(s/mx*100)+'%;background:'+(notesOf(i)?'var(--up,#2d5bff)':'#94a3b8')+'"></div></div><span style="width:44px;opacity:.8">'+fmt(s)+'</span></div>').join('')+'</div>'
 +'<p class="h">Blue = from your speaker notes, grey = estimated from slide text.</p>';
 if(DRAFT){const ks=Object.keys(DRAFT).map(Number).sort((a,b)=>a-b);h+='<h4 style="margin:12px 0 6px;font-size:14px">New speaker notes (edit before applying)</h4>'+ks.map(i=>'<div class="pxc"><small>Slide '+(i+1)+' \u00B7 '+esc(B.slideTitle(i))+' \u00B7 about '+B.words(DRAFT[i])+' words (target '+tw[i]+')</small><textarea data-i="'+i+'" rows="3" style="width:100%;margin-top:4px;border:1px solid var(--ul);border-radius:8px;padding:6px;background:var(--ub);color:inherit">'+esc(DRAFT[i])+'</textarea></div>').join('')
  +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="a4d">Discard</button><button class="btn p" id="a4a">Apply notes</button></div>'}
 else h+='<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:8px">'+(M?'<button class="btn" id="a4e">\u2728 Write notes for slides without any</button><button class="btn p" id="a4f">\u2728 Write all notes to fit '+c.min+' min</button>':'<button class="btn p" id="a4fr">Use free AI to write notes</button>')+'</div>';
 h+='<p class="h" id="a4s" style="margin-top:8px"></p>';dlg.innerHTML=h;
 const st=t=>{const o=dlg.querySelector('#a4s');if(o)o.textContent=t};
 dlg.querySelector('#a4x').onclick=()=>dlg.close();
 dlg.querySelector('#a4m').onchange=e=>{const v=Math.max(1,Math.min(180,parseInt(e.target.value,10)||10));save(Object.assign(cfg(),{min:v}));draw()};
 dlg.querySelector('#a4w').onchange=e=>{save(Object.assign(cfg(),{wpm:+e.target.value}));draw()};
 const fr=dlg.querySelector('#a4fr');if(fr)fr.onclick=()=>{B.connectFree();draw()};
 const run=(btn,mode)=>async()=>{try{await B.busy(btn,'Writing...',async()=>{DRAFT=await writeAll(cfg(),mode,(d,t)=>{st('Writing slide notes: '+Math.min(d,t)+' of '+t+'...')})});if(!Object.keys(DRAFT).length){DRAFT=null;st('Nothing to write: every slide already has notes.');return}draw()}catch(e){DRAFT=null;st('AI could not finish: '+(e.message||e))}};
 const be=dlg.querySelector('#a4e');if(be)be.onclick=run(be,'empty');const bf=dlg.querySelector('#a4f');if(bf)bf.onclick=run(bf,'all');
 const bd=dlg.querySelector('#a4d');if(bd)bd.onclick=()=>{DRAFT=null;draw()};
 const ba=dlg.querySelector('#a4a');if(ba)ba.onclick=()=>{B.undoPoint();let n=0;dlg.querySelectorAll('textarea[data-i]').forEach(t=>{const v=t.value.trim();if(v){deck.slides[+t.dataset.i].n=v;n++}});DRAFT=null;if(typeof render==='function')render();B.toast('Speaker notes added to '+n+' slide'+(n>1?'s':''));draw()}};
B.openTalk=()=>{DRAFT=null;draw();dlg.showModal()};
const t2=$('#t2');if(t2&&!$('#b5talkb')){const b=document.createElement('button');b.className='btn';b.id='b5talkb';b.textContent='\uD83C\uDFA4 Talk time';b.title='Plan your talk length and write speaker notes with AI';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openTalk();t2.appendChild(b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='talkplan'))A.tasks.push({k:'talkplan',g:'Speaker notes',l:'Talk time planner',d:'Fit speaker notes to your talk length',o:()=>{setTimeout(()=>B.openTalk(),0);return{reply:'Opening the talk time planner.',actions:[]}}});
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-4]'))hp.insertAdjacentHTML('beforeend','<table data-b5-4><tr><td>Talk time planner</td><td>Set how long you will speak. See the time each slide takes, and let AI write speaker notes sized to fit (all slides, or only those without notes). Edit the notes before applying; Undo reverses it</td></tr></table>');
}catch(e){console.error('sf-b5-4',e)}})();
;
/* JS#193 (L23054-23102) */
/* ===== SlideBeta b5 step 5: AI picture for this slide (prompt from slide text, 3 options, one click to add) ===== */
(()=>{try{
const B=window.sfB5,A=window.sfAI;if(!B||!A){console.warn('sf-b5-5: helpers missing');return}
const $=B.$,esc=B.esc;
const STY=[['Photo','realistic photograph, natural light, high detail'],['Illustration','clean digital illustration, soft colours'],['Flat vector','flat vector illustration, simple shapes, bold colours'],['3D render','soft 3D render, studio lighting, smooth materials'],['Watercolor','watercolor painting, gentle brush strokes'],['Line art','minimal line art, single colour on plain background']];
const SHAPE={wide:[1024,576],square:[768,768],tall:[576,1024]};
const S={style:0,shape:'wide',prov:'auto',prompt:'',res:[],sel:-1,busy:false,stop:false,note:''};
const offlinePrompt=i=>{const t=B.slideTitle(i),x=B.slideTexts(i).filter(s=>s!==t).slice(0,3).join(', ');return(t+(x?', '+x:'')).replace(/\s+/g,' ').slice(0,200)};
const aiPrompt=async i=>{const sys='You write short prompts for an AI image generator. Given a presentation slide, describe ONE clear visual scene that illustrates it: concrete subject, setting, mood. No text, letters, logos or real people names. Maximum 28 words. Reply with ONLY the prompt.';
 const r=await B.ask(sys,'Deck: '+(B.slideTitle(0)||'')+'\nSlide title: '+B.slideTitle(i)+'\nSlide text: '+B.slideTexts(i).slice(0,6).join(' / ').slice(0,400));return r.replace(/^["'\s]+|["'\s]+$/g,'').replace(/\s*\n+\s*/g,' ').slice(0,260)};
const toFile=d=>{const m=String(d).match(/^data:([^;]+);base64,(.*)$/);if(!m)return null;const bin=atob(m[2]),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);return new File([u],'ai-picture.'+((m[1].split('/')[1]||'png').replace('jpeg','jpg')),{type:m[1]})};
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-pic';dlg.style.width='min(96vw,680px)';dlg.setAttribute('aria-label','AI picture');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const full=()=>S.prompt.trim()+', '+STY[S.style][1]+', no text, no letters, no watermark, no logo';
const gen=async()=>{if(!window.sfFree||!window.sfFree.image){S.note='The image engine is not available in this file.';draw();return}
 if(!S.prompt.trim()){S.note='Describe the picture first.';draw();return}
 S.busy=true;S.stop=false;S.note='';S.res=[];S.sel=-1;draw();const [w,h]=SHAPE[S.shape],dead={};
 for(let k=0;k<3&&!S.stop;k++){S.note='Making picture '+(k+1)+' of 3...';draw();
  try{const r=await Promise.race([window.sfFree.image(full(),w,h,{img:S.prov,dead,cancel:()=>S.stop}),new Promise((_,no)=>setTimeout(()=>no(new Error('timed out')),75000))]);if(r&&r.src){S.res.push({src:r.src,by:r.by||''});if(S.sel<0)S.sel=0}}
  catch(e){S.note='Picture '+(k+1)+' failed: '+String(e&&e.message||e).slice(0,90);if(/Stopped/.test(S.note))break}}
 S.busy=false;if(!S.res.length&&!S.note)S.note='No picture could be made. Check your connection or pick Offline art.';else if(S.res.length&&!S.stop)S.note='Pick the one you like, then press Add to slide.';draw()};
const add=()=>{const p=S.res[S.sel];if(!p)return;const f=toFile(p.src),inp=$('#imgf');if(!f||!inp){S.note='Could not add that picture.';draw();return}
 B.undoPoint();try{const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){S.note='Your browser blocked adding it: '+e.message;draw();return}
 dlg.close();B.toast('Picture added. Drag it to place it; Undo removes it.')};
function draw(){const M=B.modelOn();
 dlg.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\uD83D\uDDBC AI picture</h3><button class="btn" id="a5x">Close</button></div>'
 +'<p class="h" style="margin:6px 0 8px">Makes three picture options for slide '+(B.cur()+1)+'. Free generators need no sign-in.</p>'
 +'<textarea id="a5p" rows="3" maxlength="260" placeholder="Describe the picture, or press Write from slide" style="width:100%;border:1px solid var(--ul);border-radius:8px;padding:8px;background:var(--ui);color:inherit;resize:vertical">'+esc(S.prompt)+'</textarea>'
 +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"><button class="btn" id="a5w">\u2728 Write from slide'+(M?'':' (basic)')+'</button></div>'
 +'<div class="cch" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">'+STY.map((s,i)=>'<button class="btn" data-st="'+i+'" aria-pressed="'+(S.style===i)+'" style="font-size:12px;padding:4px 10px;border-radius:99px;'+(S.style===i?'outline:2px solid var(--up,#2d5bff)':'')+'">'+s[0]+'</button>').join('')+'</div>'
 +'<div class="aiop"><label>Shape <select id="a5s" class="btn"><option value="wide"'+(S.shape==='wide'?' selected':'')+'>Wide</option><option value="square"'+(S.shape==='square'?' selected':'')+'>Square</option><option value="tall"'+(S.shape==='tall'?' selected':'')+'>Tall</option></select></label>'
 +'<label>Source <select id="a5v" class="btn"><option value="auto"'+(S.prov==='auto'?' selected':'')+'>Automatic</option><option value="pollinations"'+(S.prov==='pollinations'?' selected':'')+'>Pollinations</option><option value="horde"'+(S.prov==='horde'?' selected':'')+'>AI Horde (slow)</option><option value="art"'+(S.prov==='art'?' selected':'')+'>Offline art</option></select></label></div>'
 +(S.res.length?'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:10px 0">'+S.res.map((r,i)=>'<button data-p="'+i+'" class="btn" style="padding:4px;'+(S.sel===i?'outline:3px solid var(--up,#2d5bff)':'')+'"><img alt="Option '+(i+1)+'" src="'+esc(r.src)+'" style="width:100%;height:96px;object-fit:cover;border-radius:6px;display:block"><small>Option '+(i+1)+(r.by?' \u00B7 '+esc(r.by):'')+'</small></button>').join('')+'</div>':'')
 +'<p class="h" id="a5n" style="margin:8px 0" role="status">'+esc(S.note)+'</p>'
 +'<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">'+(S.busy?'<button class="btn" id="a5st">Stop</button>':'<button class="btn" id="a5g">'+(S.res.length?'Make 3 more':'Make 3 pictures')+'</button>')+'<button class="btn p" id="a5a"'+(S.sel<0||S.busy?' disabled':'')+'>Add to slide</button></div>';
 const q=s=>dlg.querySelector(s);q('#a5x').onclick=()=>{S.stop=true;dlg.close()};
 q('#a5p').oninput=e=>{S.prompt=e.target.value};
 q('#a5w').onclick=async()=>{const b=q('#a5w');const i=B.cur();try{if(M){await B.busy(b,'Writing...',async()=>{S.prompt=await aiPrompt(i)})}else S.prompt=offlinePrompt(i);S.note='';draw()}catch(e){S.prompt=offlinePrompt(i);S.note='AI was unavailable, so a basic prompt was used.';draw()}};
 dlg.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{S.style=+b.dataset.st;draw()});
 q('#a5s').onchange=e=>{S.shape=e.target.value};q('#a5v').onchange=e=>{S.prov=e.target.value};
 dlg.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{S.sel=+b.dataset.p;draw()});
 const g=q('#a5g');if(g)g.onclick=gen;const st=q('#a5st');if(st)st.onclick=()=>{S.stop=true;S.note='Stopping...'};q('#a5a').onclick=add}
B.openPic=async()=>{S.res=[];S.sel=-1;S.note='';S.busy=false;S.prompt=offlinePrompt(B.cur());draw();dlg.showModal();if(B.modelOn()){try{const i=B.cur(),p=await aiPrompt(i);if(dlg.open&&!S.res.length&&S.prompt===offlinePrompt(i)){S.prompt=p;draw()}}catch(e){}}};
const aim=$('#aim');if(aim&&!$('#b5picb')){const b=document.createElement('button');b.className='btn';b.id='b5picb';b.textContent='\uD83D\uDDBC AI picture';b.title='Make a picture for this slide with AI';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openPic();aim.insertAdjacentElement('afterend',b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='aipic'))A.tasks.push({k:'aipic',g:'Add slides',l:'AI picture for this slide',d:'Three options, one click to add',o:()=>{setTimeout(()=>B.openPic(),0);return{reply:'Opening the AI picture maker.',actions:[]}}});
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-5]'))hp.insertAdjacentHTML('beforeend','<table data-b5-5><tr><td>AI picture</td><td>Press AI picture next to Add image. The AI writes a picture prompt from the slide; choose a style and shape, make three options and add your favourite. Offline art works without internet</td></tr></table>');
}catch(e){console.error('sf-b5-5',e)}})();
;
/* JS#194 (L23103-23143) */
/* ===== SlideBeta b5 step 6: AI deck review with a "Fix it" button on every problem ===== */
(()=>{try{
const B=window.sfB5,A=window.sfAI;if(!B||!A||!A.send){console.warn('sf-b5-6: helpers missing');return}
const $=B.$,esc=B.esc;
const AREAS={clarity:'Clarity',story:'Story',design:'Design',data:'Evidence',length:'Length',tone:'Tone'};
const SEV={high:['#e5484d','Important'],med:['#d97706','Worth fixing'],low:['#64748b','Nice to have']};
const SYS='You are a senior presentation coach reviewing a slide deck. Judge clarity of the main message, story flow, text density, evidence, consistency and tone. Be specific and honest. Reply with JSON: {"score":0-100,"summary":"two sentences on the deck as a whole","strengths":["short phrase", ...up to 3],"issues":[{"slide":number or 0 for the whole deck,"area":"clarity|story|design|data|length|tone","severity":"high|med|low","problem":"one sentence naming what is wrong","fix":"one sentence instruction that an editor could carry out"}]} . Give at most 8 issues, most important first. Only list problems that are visible in the text you were given. Never invent facts about the deck.';
let R=null,FIXED={};
const digest=()=>deck.slides.slice(0,30).map((s,i)=>(i+1)+'. '+B.slideTitle(i)+' | '+B.slideTexts(i).slice(0,8).join(' / ').slice(0,320)+((s.n||'').trim()?' | NOTES: '+String(s.n).slice(0,140):'')).join('\n').slice(0,9000);
const review=async()=>{const j=await B.askJSON(SYS,'Deck name: '+(deck.name||'')+'\nSlides: '+deck.slides.length+'\n'+digest());
 const iss=(Array.isArray(j.issues)?j.issues:[]).map(x=>({slide:Math.max(0,Math.min(deck.slides.length,parseInt(x&&x.slide,10)||0)),area:AREAS[x&&x.area]?x.area:'clarity',sev:SEV[x&&x.severity]?x.severity:'med',problem:String(x&&x.problem||'').slice(0,240),fix:String(x&&x.fix||'').slice(0,240)})).filter(x=>x.problem&&x.fix).slice(0,8);
 return{score:Math.max(0,Math.min(100,Math.round(+j.score||0))),summary:String(j.summary||'').slice(0,400),strengths:(Array.isArray(j.strengths)?j.strengths:[]).map(s=>String(s).slice(0,80)).slice(0,3),issues:iss,at:Date.now(),n:deck.slides.length}};
const fixPrompt=x=>{const where=x.slide?'slide '+x.slide+' only':'the whole deck (one fill_slide per slide that needs a change)';return'Fix this problem on '+where+': '+x.problem.replace(/"/g,"'")+' Suggested fix: '+x.fix.replace(/"/g,"'")+' Use fill_slide with the same number of text slots as the slide has, or another fitting action for the same slide. Keep every fact; never invent statistics.'};
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-review';dlg.style.width='min(96vw,700px)';dlg.setAttribute('aria-label','Deck review');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const goTo=i=>{dlg.close();const it=document.querySelectorAll('#side .item')[i-1];if(it)it.click()};
const draw=(msg)=>{const M=B.modelOn();let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\uD83D\uDD0D Deck review</h3><button class="btn" id="a6x">Close</button></div>';
 if(!R){h+='<p class="h" style="margin:6px 0 10px">An AI coach reads the whole deck and lists the most useful improvements. Each one has a Fix it button.</p>';
  if(!M){const hl=(A.tasks.find(t=>t.k==='health')||{}).o;let t='';try{t=hl?hl('deck').reply:''}catch(e){}h+='<div class="pxc"><b>No AI model is connected.</b><p style="margin:4px 0">Here is the offline check meanwhile:</p><p style="white-space:pre-wrap">'+esc(t)+'</p><button class="btn p" id="a6fr">Use free AI</button></div>'}
  else h+='<div style="display:flex;justify-content:flex-end"><button class="btn p" id="a6go">\u2728 Review my deck</button></div>'}
 else{const sc=R.score,col=sc>=80?'#16a34a':sc>=60?'#d97706':'#e5484d';
  h+='<div class="pxc"><div style="display:flex;gap:12px;align-items:center"><div style="font:700 28px system-ui;color:'+col+';min-width:64px;text-align:center">'+sc+'<small style="font-size:12px;opacity:.6">/100</small></div><div>'+esc(R.summary)+'</div></div>'+(R.strengths.length?'<p style="margin:8px 0 0"><b>Working well:</b> '+R.strengths.map(esc).join(' \u00B7 ')+'</p>':'')+'</div>';
  if(!R.issues.length)h+='<div class="pxc"><b>No problems found.</b> This deck looks ready.</div>';
  R.issues.forEach((x,k)=>{const sv=SEV[x.sev],done=FIXED[k];h+='<div class="pxc" style="'+(done?'opacity:.6':'')+'"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span style="background:'+sv[0]+';color:#fff;border-radius:6px;padding:1px 7px;font:700 11px system-ui">'+sv[1]+'</span><small>'+AREAS[x.area]+' \u00B7 '+(x.slide?'Slide '+x.slide:'Whole deck')+'</small></div><p style="margin:6px 0 2px">'+esc(x.problem)+'</p><small>Fix: '+esc(x.fix)+'</small><div style="display:flex;gap:6px;justify-content:flex-end;margin-top:6px">'+(x.slide?'<button class="btn" data-g="'+x.slide+'">Go to slide</button>':'')+'<button class="btn '+(done?'':'p')+'" data-f="'+k+'">'+(done?'Fix sent \u2713 (again)':'\u2728 Fix it')+'</button></div></div>'});
  h+='<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:8px"><small class="h">Reviewed '+R.n+' slides. After you fix things, review again to see the new score.</small><span style="display:flex;gap:8px"><button class="btn" id="a6go">Review again</button>'+(R.issues.length>1?'<button class="btn p" id="a6top">Fix the top 3</button>':'')+'</span></div>'}
 h+='<p class="h" id="a6s" style="margin-top:8px" role="status">'+esc(msg||'')+'</p>';dlg.innerHTML=h;
 const st=t=>{const o=dlg.querySelector('#a6s');if(o)o.textContent=t};
 dlg.querySelector('#a6x').onclick=()=>dlg.close();
 const fr=dlg.querySelector('#a6fr');if(fr)fr.onclick=()=>{B.connectFree();draw()};
 const go=dlg.querySelector('#a6go');if(go)go.onclick=async()=>{try{await B.busy(go,'Reading your deck...',async()=>{try{if(typeof _fc==='function')_fc()}catch(e){}R=await review();FIXED={}});draw()}catch(e){st('AI could not review the deck: '+(e.message||e))}};
 dlg.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>goTo(+b.dataset.g));
 const send=ks=>{if(!ks.length)return;dlg.close();try{A.setOpen(true)}catch(e){}B.undoPoint();ks.forEach(k=>{FIXED[k]=1;A.send(fixPrompt(R.issues[k]))})};
 dlg.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>send([+b.dataset.f]));
 const tp=dlg.querySelector('#a6top');if(tp)tp.onclick=()=>send(R.issues.map((x,k)=>k).filter(k=>!FIXED[k]).slice(0,3))};
B.openReview=()=>{draw();dlg.showModal()};
const t2=$('#t2');if(t2&&!$('#b5revb')){const b=document.createElement('button');b.className='btn';b.id='b5revb';b.textContent='\uD83D\uDD0D Review';b.title='AI coach reviews the whole deck and offers one-click fixes';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openReview();t2.appendChild(b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='aireview'))A.tasks.push({k:'aireview',g:'Review',l:'Deck review with fixes',d:'Score, problems and a Fix it button for each',o:()=>{setTimeout(()=>B.openReview(),0);return{reply:'Opening the deck review.',actions:[]}}});
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-6]'))hp.insertAdjacentHTML('beforeend','<table data-b5-6><tr><td>Deck review</td><td>Press Review. An AI coach scores the deck and lists up to eight problems, each with a Fix it button that asks the assistant to repair that slide. Fix the top 3 queues the most important ones</td></tr></table>');
}catch(e){console.error('sf-b5-6',e)}})();
;
/* JS#195 (L23144-23206) */
/* ===== SlideBeta b5 step 7: chart from pasted data or plain sentences (offline parser + AI reader) ===== */
(()=>{try{
const B=window.sfB5,A=window.sfAI;if(!B||!A){console.warn('sf-b5-7: helpers missing');return}
const $=B.$,esc=B.esc;
const TYPES=[['bar','Columns'],['hbar','Bars'],['line','Line'],['area','Area'],['donut','Donut']];
const S={text:'',type:'bar',title:'',labels:[],values:[],note:'',src:''};
const num=t=>{let s=String(t).trim().replace(/[$\u20AC\u00A3\u20B9\u00A5%]/g,'').replace(/,(?=\d{3}\b)/g,'');const m=s.match(/^(-?\d*\.?\d+)\s*([kKmMbB])?$/);if(!m)return NaN;let v=parseFloat(m[1]);const x=(m[2]||'').toLowerCase();if(x==='k')v*=1e3;else if(x==='m')v*=1e6;else if(x==='b')v*=1e9;return v};
/* offline reader: "Label: 12", "Label, 12", "Label<TAB>12", tables with a header, or "Q1 10, Q2 14" on one line */
const parse=txt=>{txt=String(txt||'').replace(/\r/g,'').trim();if(!txt)return null;const lines=txt.split('\n').map(l=>l.trim()).filter(Boolean);let L=[],V=[];
 const sep=/\t|\s*\|\s*|\s*;\s*|\s*,\s*(?=[^,]*$)|\s*[:=]\s*/;
 if(lines.length>=2){const rows=lines.map(l=>l.split(/\t|\s*\|\s*|\s*;\s*|\s*,\s*/).map(c=>c.trim()).filter(c=>c!==''));
  const ncol=Math.max(...rows.map(r=>r.length));
  if(ncol>=2){let col=-1;for(let c=1;c<ncol&&col<0;c++){const ok=rows.filter(r=>r.length>c&&isFinite(num(r[c]))).length;if(ok>=Math.max(2,rows.length-1))col=c}
   if(col>0){rows.forEach(r=>{if(r.length>col&&isFinite(num(r[col]))&&r[0]){L.push(r[0].slice(0,20));V.push(num(r[col]))}});if(L.length>=2)return{labels:L,values:V,note:ncol>2?'Used the first numeric column.':''}}}
  L=[];V=[];lines.forEach(l=>{const m=l.match(/^(.*?)[\s:=\-\u2013]+(-?[$\u20AC\u00A3\u20B9]?\d[\d,]*\.?\d*\s*[kKmMbB%]?)\s*$/);if(m&&m[1]&&isFinite(num(m[2]))){L.push(m[1].replace(/[:=\-\u2013\s]+$/,'').slice(0,20));V.push(num(m[2]))}});if(L.length>=2)return{labels:L,values:V,note:''}}
 L=[];V=[];{const t=txt.replace(/(\d),(?=\d{3}\b)/g,'$1');const segs=t.split(/\s*(?:,|;|\n|\band\b|\bthen\b)\s*/i).map(x=>x.trim()).filter(Boolean);
  const NUM=/(?<![A-Za-z0-9.])(-?[$\u20AC\u00A3\u20B9]?\d+(?:\.\d+)?\s*[kKmMbB%]?)(?![A-Za-z0-9])/g;
  segs.forEach(seg=>{const ms=[...seg.matchAll(NUM)];if(!ms.length)return;const m=ms[ms.length-1],v=num(m[1]);if(!isFinite(v))return;const before=seg.slice(0,m.index).trim(),after=seg.slice(m.index+m[0].length).trim();let lab='';
   const pm=after.match(/\b(?:in|on|for|during|at|by)\s+(.+)$/i);
   if(pm)lab=pm[1];else if(before&&/[A-Za-z]/.test(before))lab=before.replace(/^(?:we|they|there|it)\s+(?:got|had|were|was|is|made|reached)\s+/i,'');else lab=after;
   lab=lab.replace(/^(?:the|a|an|in|on|of|at|is|was)\s+/i,'').replace(/[\s:=\-\u2013]+$/,'').replace(/\s+(?:is|was|at|of)$/i,'').trim();
   if(lab&&/[A-Za-z0-9]/.test(lab)){L.push(lab.slice(0,20));V.push(v)}})}
 return L.length>=2?{labels:L,values:V,note:'Read from the sentence. Check the labels.'}:null};
const guessType=(L,V)=>{const sum=V.reduce((a,b)=>a+Math.abs(b),0);if(V.length<=6&&V.every(v=>v>=0)&&Math.abs(sum-100)<1.5)return'donut';if(L.some(l=>/^(q[1-4]|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|mon|tue|wed|thu|fri|sat|sun|19\d\d|20\d\d|week|day|month|year)/i.test(l)))return'line';if(L.some(l=>l.length>11)&&V.length>=4)return'hbar';return'bar'};
const headline=(L,V)=>{let hi=0,lo=0;V.forEach((v,i)=>{if(v>V[hi])hi=i;if(v<V[lo])lo=i});return'Highest: '+L[hi]+' ('+V[hi]+')'};
const AISYS='You read messy text or tables and turn them into data for one chart. Reply with JSON: {"labels":[up to 12 short strings],"values":[numbers, same length],"chart":"bar|hbar|line|area|donut","title":"a headline that states the takeaway in under 10 words","note":"one short caution if anything was guessed or left out, else empty"}. Use only numbers present in the text; never invent data. Use plain numbers (no currency symbols or units) and put units in the title if needed.';
const aiRead=async()=>{const j=await B.askJSON(AISYS,S.text.slice(0,3500));const L=(Array.isArray(j.labels)?j.labels:[]).map(x=>String(x).slice(0,20)),V=(Array.isArray(j.values)?j.values:[]).map(Number);const n=Math.min(L.length,V.length,12);
 if(n<2||V.slice(0,n).some(v=>!isFinite(v)))throw new Error('The AI could not find at least two labelled numbers in that text.');return{labels:L.slice(0,n),values:V.slice(0,n),type:TYPES.some(t=>t[0]===j.chart)?j.chart:'',title:String(j.title||'').slice(0,80),note:String(j.note||'').slice(0,160)}};
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-chart';dlg.style.width='min(96vw,680px)';dlg.setAttribute('aria-label','Chart from data');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const EX=[['Quarterly sales','Q1 10, Q2 14, Q3 9, Q4 18'],['Market share','Brand A: 45%\nBrand B: 30%\nBrand C: 15%\nOthers: 10%'],['Messy sentence','We got 120 sign-ups in March, 180 in April and 150 in May']];
const preview=()=>{if(S.labels.length<2||typeof window.sfChart!=='function')return'';try{return window.sfChart(S.type,S.labels,S.values,'height:100%')}catch(e){return''}};
const draw=()=>{const M=B.modelOn(),has=S.labels.length>=2;
 let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\uD83D\uDCCA Chart from data</h3><button class="btn" id="a7x">Close</button></div><p class="h" style="margin:6px 0 8px">Paste a table, a list or even a sentence with numbers. The reader finds the labels and values for you.</p>'
 +'<textarea id="a7t" rows="5" maxlength="4000" placeholder="e.g. Q1 10, Q2 14, Q3 9, Q4 18" style="width:100%;border:1px solid var(--ul);border-radius:8px;padding:8px;background:var(--ui);color:inherit;resize:vertical;font:13px ui-monospace,monospace">'+esc(S.text)+'</textarea>'
 +'<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;align-items:center"><small class="h">Try:</small>'+EX.map((x,i)=>'<button class="btn" data-ex="'+i+'" style="font-size:12px;padding:4px 10px;border-radius:99px">'+x[0]+'</button>').join('')+'</div>'
 +'<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn p" id="a7r">Read data</button><button class="btn" id="a7a"'+(M?'':' title="Needs a connected model"')+'>\u2728 Let AI read it</button></div>';
 if(S.note)h+='<p class="h" role="status" style="margin:8px 0">'+esc(S.note)+'</p>';
 if(has){h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">'+TYPES.map(t=>'<button class="btn" data-t="'+t[0]+'" style="font-size:12px;padding:4px 10px;border-radius:99px;'+(S.type===t[0]?'outline:2px solid var(--up,#2d5bff)':'')+'">'+t[1]+'</button>').join('')+'</div>'
  +'<div style="height:220px;border:1px solid var(--ul);border-radius:10px;padding:8px;background:#fff;color:#111;overflow:hidden">'+preview()+'</div>'
  +'<label style="display:block;margin:10px 0 4px;font-size:13px">Chart title <input id="a7ti" class="btn" maxlength="80" value="'+esc(S.title)+'" style="width:100%"></label><small class="h">'+S.labels.length+' values: '+esc(S.labels.slice(0,6).join(', '))+(S.labels.length>6?'...':'')+'</small>'
  +'<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px"><button class="btn" id="a7s">Add to this slide</button><button class="btn p" id="a7n">New chart slide</button></div>'}
 dlg.innerHTML=h;const q=s=>dlg.querySelector(s);q('#a7x').onclick=()=>dlg.close();
 const t=q('#a7t');t.oninput=()=>{S.text=t.value};
 dlg.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{S.text=EX[+b.dataset.ex][1];S.note='';S.labels=[];draw()});
 const take=(r,type,title)=>{S.labels=r.labels.slice(0,12);S.values=r.values.slice(0,12);S.type=type||guessType(S.labels,S.values);S.title=title||headline(S.labels,S.values);S.note=(r.note||'')+(r.labels.length>12?' Only the first 12 values are used.':'')};
 q('#a7r').onclick=()=>{S.text=t.value;const r=parse(S.text);if(!r){S.labels=[];S.note='Could not find two or more labelled numbers. Try "Label: value" on each line, or press Let AI read it.';draw();return}take(r);draw()};
 q('#a7a').onclick=async()=>{S.text=t.value;if(!S.text.trim()){S.note='Paste some data first.';draw();return}if(!B.modelOn()){B.connectFree();}
  try{await B.busy(q('#a7a'),'Reading...',async()=>{const r=await aiRead();take(r,r.type,r.title)});draw()}catch(e){S.note='AI could not read it: '+(e.message||e);draw()}};
 dlg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.type=b.dataset.t;draw()});
 const ti=q('#a7ti');if(ti)ti.oninput=()=>{S.title=ti.value};
 const put=slide=>{const ag=window.sfAgent;if(!ag||!ag.apply){S.note='The chart engine is not available.';draw();return}B.undoPoint();
  const a={type:'add_chart',chart:S.type,title:S.title||'Chart',labels:S.labels,values:S.values};if(slide)a.index=B.cur()+1;
  let r=null;try{r=ag.apply(a)}catch(e){}if(!r){S.note='That data could not be charted.';draw();return}if(typeof render==='function')render();dlg.close();B.toast(r)};
 const bs=q('#a7s');if(bs)bs.onclick=()=>put(true);const bn=q('#a7n');if(bn)bn.onclick=()=>put(false)};
B.openChart=()=>{draw();dlg.showModal()};
B.parseChartData=parse;
const t2=$('#t2');if(t2&&!$('#b5chtb')){const b=document.createElement('button');b.className='btn';b.id='b5chtb';b.textContent='\uD83D\uDCCA Chart';b.title='Make a chart from pasted data or a sentence';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openChart();t2.appendChild(b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='datachart'))A.tasks.push({k:'datachart',g:'Add slides',l:'Chart from data',d:'Paste numbers or a sentence, get a chart',o:()=>{setTimeout(()=>B.openChart(),0);return{reply:'Opening the chart maker.',actions:[]}}});
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-7]'))hp.insertAdjacentHTML('beforeend','<table data-b5-7><tr><td>Chart from data</td><td>Press Chart, paste a table, a list or a sentence with numbers, and choose Read data. Let AI read it handles messy text and suggests a chart type and a headline. Add it to this slide or as a new chart slide</td></tr></table>');
}catch(e){console.error('sf-b5-7',e)}})();
;
/* JS#196 (L23207-23267) */
/* ===== SlideBeta b5 step 8: audience Q&A rehearsal (AI asks tough questions, scores your answers) ===== */
(()=>{try{
const B=window.sfB5,A=window.sfAI;if(!B||!A){console.warn('sf-b5-8: helpers missing');return}
const $=B.$,esc=B.esc;
const PERSONAS={friendly:['Friendly audience','kind and curious, asks easy clarifying questions'],exec:['Skeptical executive','time-poor, challenges the business case, asks about cost, risk and results'],expert:['Technical expert','probes accuracy, method, evidence and edge cases'],beginner:['Curious beginner','new to the topic, asks what terms mean and why it matters'],customer:['Customer','asks what is in it for them, about price, delivery and proof']};
const S={persona:'exec',count:5,qs:[],i:0,ans:[],fb:[],stage:'setup',note:'',t0:0,mic:null};
const digest=()=>deck.slides.slice(0,30).map((s,k)=>(k+1)+'. '+B.slideTitle(k)+' | '+B.slideTexts(k).slice(0,8).join(' / ').slice(0,300)+((s.n||'').trim()?' | NOTES: '+String(s.n).slice(0,200):'')).join('\n').slice(0,9000);
const QSYS=p=>'You play an audience member at a talk. Persona: '+PERSONAS[p][0]+', '+PERSONAS[p][1]+'. Read the deck and ask the hardest realistic questions this persona would ask AFTER the talk. Questions must be answerable from the deck or from the speaker\'s own knowledge, specific to this deck, one sentence each. Reply with JSON: {"questions":[{"q":"the question","slide":number of the slide it relates to,"why":"what this question tests, 8 words"}]}.';
const FSYS=p=>'You are '+PERSONAS[p][0]+' ('+PERSONAS[p][1]+') who just asked a question after a talk, and now also a kind but honest speaking coach. Judge the speaker\'s spoken answer for directness, accuracy against the deck, clarity and brevity. Reply with JSON: {"score":1-5,"good":"one sentence on what worked","improve":"one sentence on what to change","better":"a model answer of at most 60 words in first person"}. Never invent facts that are not in the deck; if the deck lacks the facts, say the speaker should prepare them.';
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-qa';dlg.style.width='min(96vw,680px)';dlg.setAttribute('aria-label','Q and A practice');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg){stopMic();dlg.close()}});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const stopMic=()=>{try{S.mic&&S.mic.stop()}catch(e){}S.mic=null;try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}};
const say=t=>{try{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=1;speechSynthesis.speak(u)}catch(e){}};
const startQ=async()=>{if(!B.modelOn()){B.connectFree()}
 const j=await B.askJSON(QSYS(S.persona)+' Ask exactly '+S.count+' questions.','Deck: '+(deck.name||'')+'\n'+digest());
 const arr=(Array.isArray(j)?j:(j.questions||[])).map(x=>({q:String(x&&x.q||'').slice(0,260),slide:Math.max(0,Math.min(deck.slides.length,parseInt(x&&x.slide,10)||0)),why:String(x&&x.why||'').slice(0,80)})).filter(x=>x.q).slice(0,8);
 if(!arr.length)throw new Error('No questions came back.');S.qs=arr;S.i=0;S.ans=arr.map(()=>'');S.fb=arr.map(()=>null);S.stage='ask';S.t0=Date.now()};
const grade=async()=>{const q=S.qs[S.i],a=S.ans[S.i].trim();if(!a)throw new Error('Type or say your answer first.');
 const j=await B.askJSON(FSYS(S.persona),'Deck:\n'+digest()+'\n\nQuestion: '+q.q+'\nSpeaker answer ('+Math.round((Date.now()-S.t0)/1000)+' seconds): '+a.slice(0,1500));
 S.fb[S.i]={score:Math.max(1,Math.min(5,Math.round(+j.score||3))),good:String(j.good||'').slice(0,240),improve:String(j.improve||'').slice(0,240),better:String(j.better||'').slice(0,500)}};
const stars=n=>'\u2605'.repeat(n)+'\u2606'.repeat(5-n);
const draw=()=>{stopMicOnly();const M=B.modelOn();let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\uD83C\uDFAF Q&amp;A practice</h3><button class="btn" id="a8x">Close</button></div>';
 if(S.stage==='setup'){h+='<p class="h" style="margin:6px 0 10px">The AI plays an audience member, asks questions about your deck, and scores your answers. Type, or press the mic to speak.</p>'
  +'<div class="aiop"><label>Audience <select id="a8p" class="btn">'+Object.keys(PERSONAS).map(k=>'<option value="'+k+'"'+(S.persona===k?' selected':'')+'>'+PERSONAS[k][0]+'</option>').join('')+'</select></label><label>Questions <select id="a8c" class="btn">'+[3,5,7].map(n=>'<option'+(S.count===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label></div>'
  +(M?'':'<div class="pxc"><b>No AI model is connected.</b> Starting will switch on the free models, which need no sign-in.</div>')
  +'<div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn p" id="a8s">Start rehearsal</button></div>'}
 else if(S.stage==='ask'){const q=S.qs[S.i],f=S.fb[S.i];
  h+='<p class="h" style="margin:6px 0">Question '+(S.i+1)+' of '+S.qs.length+' \u00B7 '+esc(PERSONAS[S.persona][0])+'</p>'
  +'<div class="pxc" style="font-size:16px"><b>'+esc(q.q)+'</b>'+(q.slide?'<br><small>About slide '+q.slide+' \u00B7 '+esc(q.why)+'</small>':'')+'<div style="margin-top:6px"><button class="btn" id="a8r" title="Read the question aloud">\uD83D\uDD0A Read aloud</button> '+(q.slide?'<button class="btn" id="a8g">Show slide</button>':'')+'</div></div>'
  +'<textarea id="a8a" rows="5" maxlength="1500" placeholder="Answer as you would on stage..." style="width:100%;border:1px solid var(--ul);border-radius:8px;padding:8px;background:var(--ui);color:inherit;resize:vertical"'+(f?' readonly':'')+'>'+esc(S.ans[S.i])+'</textarea>'
  +'<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:8px"><span>'+(SR&&!f?'<button class="btn" id="a8m">\uD83C\uDFA4 Speak</button>':'')+'</span><span style="display:flex;gap:8px">'
  +(f?'':'<button class="btn" id="a8k">Skip</button><button class="btn p" id="a8f">\u2728 Score my answer</button>')+'</span></div>';
  if(f){h+='<div class="pxc" style="margin-top:10px"><div style="font:700 20px system-ui;color:'+(f.score>=4?'#16a34a':f.score>=3?'#d97706':'#e5484d')+'">'+stars(f.score)+'</div><p style="margin:6px 0"><b>Worked:</b> '+esc(f.good)+'</p><p style="margin:6px 0"><b>Improve:</b> '+esc(f.improve)+'</p><p style="margin:6px 0"><b>A stronger answer:</b> '+esc(f.better)+'</p></div>'
   +'<div style="display:flex;justify-content:flex-end"><button class="btn p" id="a8n">'+(S.i+1<S.qs.length?'Next question':'See results')+'</button></div>'}}
 else{const done=S.fb.filter(Boolean),avg=done.length?(done.reduce((a,x)=>a+x.score,0)/done.length):0;
  h+='<div class="pxc"><b style="font-size:18px">'+(done.length?avg.toFixed(1)+' / 5 average':'No answers scored')+'</b><br><small>'+done.length+' of '+S.qs.length+' answered</small></div>'
  +S.qs.map((q,k)=>'<div class="pxc"><small>'+(S.fb[k]?stars(S.fb[k].score):'skipped')+(q.slide?' \u00B7 slide '+q.slide:'')+'</small><p style="margin:4px 0"><b>'+esc(q.q)+'</b></p>'+(S.fb[k]?'<small>'+esc(S.fb[k].improve)+'</small>':'')+'</div>').join('')
  +'<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px"><button class="btn" id="a8w">Practice again</button>'+(done.length?'<button class="btn p" id="a8v">Save stronger answers to speaker notes</button>':'')+'</div>'}
 h+='<p class="h" id="a8n2" style="margin-top:8px" role="status">'+esc(S.note)+'</p>';dlg.innerHTML=h;S.note='';
 const q=s=>dlg.querySelector(s),st=t=>{const o=q('#a8n2');if(o)o.textContent=t};
 q('#a8x').onclick=()=>{stopMic();dlg.close()};
 const sb=q('#a8s');if(sb){q('#a8p').onchange=e=>{S.persona=e.target.value};q('#a8c').onchange=e=>{S.count=+e.target.value};sb.onclick=async()=>{try{await B.busy(sb,'Preparing questions...',startQ);draw()}catch(e){st('Could not start: '+(e.message||e))}}}
 const ta=q('#a8a');if(ta)ta.oninput=()=>{S.ans[S.i]=ta.value};
 const rd=q('#a8r');if(rd)rd.onclick=()=>say(S.qs[S.i].q);
 const gs=q('#a8g');if(gs)gs.onclick=()=>{const it=document.querySelectorAll('#side .item')[S.qs[S.i].slide-1];if(it)it.click()};
 const mk=q('#a8m');if(mk)mk.onclick=()=>{if(S.mic){stopMic();mk.textContent='\uD83C\uDFA4 Speak';return}try{const r=new SR();r.lang=document.documentElement.lang||'en-US';r.interimResults=false;r.continuous=true;const base=ta.value;r.onresult=e=>{let t='';for(let k=e.resultIndex;k<e.results.length;k++)if(e.results[k].isFinal)t+=e.results[k][0].transcript;if(t){ta.value=(ta.value.trim()+' '+t.trim()).trim();S.ans[S.i]=ta.value}};r.onerror=e=>{st('Microphone: '+(e.error||'error'));S.mic=null;mk.textContent='\uD83C\uDFA4 Speak'};r.onend=()=>{S.mic=null;mk.textContent='\uD83C\uDFA4 Speak'};r.start();S.mic=r;mk.textContent='\u23F9 Stop'}catch(e){st('Microphone not available here.')}};
 const sk=q('#a8k');if(sk)sk.onclick=()=>{stopMic();advance()};
 const sf=q('#a8f');if(sf)sf.onclick=async()=>{stopMic();S.ans[S.i]=ta.value;try{await B.busy(sf,'Scoring...',grade);draw()}catch(e){st(e.message||String(e))}};
 const nx=q('#a8n');if(nx)nx.onclick=advance;
 const aw=q('#a8w');if(aw)aw.onclick=()=>{S.stage='setup';S.qs=[];draw()};
 const sv=q('#a8v');if(sv)sv.onclick=()=>{B.undoPoint();let n=0;S.qs.forEach((x,k)=>{const f=S.fb[k];if(!f||!f.better)return;const i=Math.max(0,Math.min(deck.slides.length-1,(x.slide||deck.slides.length)-1));const old=String(deck.slides[i].n||'').trim();deck.slides[i].n=(old?old+'\n\n':'')+'Q&A prep. Q: '+x.q+' A: '+f.better;n++});if(typeof render==='function')render();B.toast('Saved '+n+' answer'+(n>1?'s':'')+' to speaker notes');st('Saved '+n+' stronger answers to the matching slides\' speaker notes.')}};
const stopMicOnly=()=>{try{S.mic&&S.mic.stop()}catch(e){}S.mic=null};
function advance(){if(S.i+1<S.qs.length){S.i++;S.t0=Date.now()}else S.stage='done';draw()}
B.openQA=()=>{S.stage='setup';S.qs=[];S.i=0;draw();dlg.showModal()};
const t2=$('#t2');if(t2&&!$('#b5qab')){const b=document.createElement('button');b.className='btn';b.id='b5qab';b.textContent='\uD83C\uDFAF Q&A practice';b.title='Practise answering tough audience questions';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openQA();t2.appendChild(b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='qapractice'))A.tasks.push({k:'qapractice',g:'Review',l:'Q&A practice',d:'Answer tough audience questions, get scored',o:()=>{setTimeout(()=>B.openQA(),0);return{reply:'Opening Q&A practice.',actions:[]}}});
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-8]'))hp.insertAdjacentHTML('beforeend','<table data-b5-8><tr><td>Q&amp;A practice</td><td>Pick an audience type. The AI asks questions about your deck, you answer by typing or speaking, and it scores each answer with a stronger model answer. Save the best answers to speaker notes at the end</td></tr></table>');
}catch(e){console.error('sf-b5-8',e)}})();
;
/* JS#197 (L23268-23298) */
/* ===== SlideBeta b5 step 9: AI consistency pass (tone, capitalisation, bullet style) with a before/after preview ===== */
(()=>{try{
const B=window.sfB5,A=window.sfAI;if(!B||!A){console.warn('sf-b5-9: helpers missing');return}
const $=B.$,esc=B.esc;
const O={caps:'sentence',bul:'phrases',tone:'keep',terms:''};
const sysFor=()=>'You make a slide deck consistent. Rules: titles in '+(O.caps==='title'?'Title Case':O.caps==='sentence'?'sentence case':'their current capitalisation')+'; bullets as '+(O.bul==='phrases'?'short phrases without full stops':O.bul==='sentences'?'complete sentences ending with a full stop':'their current style')+'; tone '+(O.tone==='keep'?'unchanged':O.tone)+'; one spelling variant throughout; the same word for the same thing'+(O.terms?'; also: '+O.terms:'')+'. Change only wording style, never facts, numbers or meaning. Keep the same number of text items per slide and each item roughly the same length. Reply with JSON: [{"n":slide number,"texts":[string or null for unchanged, one per item]}] and include only slides that change.';
let R=null;
const run=async()=>{const N=deck.slides.length,out=[];try{if(typeof _fc==='function')_fc()}catch(e){}
 for(let p=0;p<N;p+=6){const part=[];for(let i=p;i<Math.min(N,p+6);i++)part.push({n:i+1,texts:B.slideTexts(i)});
  const j=await B.askJSON(sysFor(),JSON.stringify(part));const arr=Array.isArray(j)?j:(j&&Array.isArray(j.slides)?j.slides:[]);
  arr.forEach(x=>{const i=(parseInt(x&&x.n,10)||0)-1;if(i<0||i>=N||!Array.isArray(x.texts))return;const old=B.slideTexts(i);const nt=old.map((o,k)=>{const v=x.texts[k];return v==null||String(v).trim()===o?null:String(v).trim()});if(nt.some(v=>v!=null))out.push({i,old,nt,on:true})})}
 return out};
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.id='sf-b5-cons';dlg.style.width='min(96vw,700px)';dlg.setAttribute('aria-label','Make consistent');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const sel=(id,v,opts)=>'<select id="'+id+'" class="btn">'+opts.map(o=>'<option value="'+o[0]+'"'+(v===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
const draw=msg=>{let h='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">\uD83E\uDDF9 Make consistent</h3><button class="btn" id="a9x">Close</button></div><p class="h" style="margin:6px 0 8px">AI evens out capitalisation, bullet style and tone across every slide. You review each change before it is applied.</p>'
 +'<div class="aiop"><label>Titles '+sel('a9c',O.caps,[['sentence','Sentence case'],['title','Title Case'],['keep','Keep']])+'</label><label>Bullets '+sel('a9b',O.bul,[['phrases','Short phrases'],['sentences','Full sentences'],['keep','Keep']])+'</label><label>Tone '+sel('a9t',O.tone,[['keep','Keep'],['formal','Formal'],['friendly','Friendly'],['neutral','Neutral']])+'</label></div>'
 +'<input id="a9m" class="btn" maxlength="160" placeholder="Optional: extra rule, e.g. always write customers, not clients" value="'+esc(O.terms)+'" style="width:100%;margin:6px 0"><div style="display:flex;justify-content:flex-end"><button class="btn p" id="a9g">\u2728 '+(R?'Check again':'Check my deck')+'</button></div>';
 if(R){h+=R.length?'<h4 style="margin:12px 0 6px;font-size:14px">'+R.length+' slide'+(R.length>1?'s':'')+' would change</h4>'+R.map((r,k)=>'<div class="pxc"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="'+k+'"'+(r.on?' checked':'')+'><b>Slide '+(r.i+1)+'</b></label>'+r.nt.map((v,m)=>v==null?'':'<p style="margin:4px 0"><small style="text-decoration:line-through;opacity:.65">'+esc(r.old[m])+'</small><br>'+esc(v)+'</p>').join('')+'</div>').join('')+'<div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn p" id="a9a">Apply selected</button></div>':'<div class="pxc"><b>Already consistent.</b> Nothing to change.</div>'}
 h+='<p class="h" id="a9s" role="status" style="margin-top:8px">'+esc(msg||'')+'</p>';dlg.innerHTML=h;const q=s=>dlg.querySelector(s),st=t=>{q('#a9s').textContent=t};
 q('#a9x').onclick=()=>dlg.close();q('#a9c').onchange=e=>{O.caps=e.target.value};q('#a9b').onchange=e=>{O.bul=e.target.value};q('#a9t').onchange=e=>{O.tone=e.target.value};q('#a9m').oninput=e=>{O.terms=e.target.value.replace(/"/g,"'")};
 q('#a9g').onclick=async()=>{if(!B.modelOn())B.connectFree();try{await B.busy(q('#a9g'),'Reading all slides...',async()=>{R=await run()});draw()}catch(e){st('AI could not finish: '+(e.message||e))}};
 dlg.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{R[+c.dataset.k].on=c.checked});
 const ap=q('#a9a');if(ap)ap.onclick=()=>{const ag=window.sfAgent;if(!ag||!ag.fillSlots){st('The text engine is not available.');return}B.undoPoint();let n=0;R.filter(r=>r.on).forEach(r=>{deck.slides[r.i].h=ag.fillSlots(deck.slides[r.i].h,r.nt);n++});R=null;if(typeof render==='function')render();B.toast('Made '+n+' slide'+(n>1?'s':'')+' consistent. Undo works.');draw('Applied.')}};
B.openCons=()=>{R=null;draw();dlg.showModal()};
const t2=$('#t2');if(t2&&!$('#b5consb')){const b=document.createElement('button');b.className='btn';b.id='b5consb';b.textContent='\uD83E\uDDF9 Consistent';b.title='Even out capitalisation, bullets and tone';b.onmousedown=e=>e.preventDefault();b.onclick=()=>B.openCons();t2.appendChild(b)}
if(Array.isArray(A.tasks)&&!A.tasks.some(t=>t.k==='consistent'))A.tasks.push({k:'consistent',g:'Improve the text',l:'Make consistent',d:'Capitalisation, bullets, tone with preview',o:()=>{setTimeout(()=>B.openCons(),0);return{reply:'Opening Make consistent.',actions:[]}}});
const hp=$('#hlp');if(hp&&!hp.querySelector('[data-b5-9]'))hp.insertAdjacentHTML('beforeend','<table data-b5-9><tr><td>Make consistent</td><td>Choose title case, bullet style and tone, then AI shows every change as before and after. Untick any slide you do not want, then apply. Undo reverses it</td></tr></table>');
}catch(e){console.error('sf-b5-9',e)}})();
;
/* JS#198 (L23299-23332) */
/* Step 30 · one shared poller: the AI add-ons used to start 15 separate 500 ms timers to wait for their toolbar buttons. They now share one timer that stops by itself when every add-on is placed. */
(function(){var q=[],id=0,timer=0,real=window.clearInterval;
 function run(){var s=q.slice();for(var i=0;i<s.length;i++){if(s[i].dead)continue;try{s[i].f()}catch(e){}}q=q.filter(function(e){return!e.dead});if(!q.length&&timer){real.call(window,timer);timer=0}}
 window.sfPoll=function(f){var e={h:--id,f:f,dead:false};q.push(e);if(!timer)timer=setInterval(run,500);return e.h};
 window.clearInterval=function(x){if(typeof x==='number'&&x<0){for(var i=0;i<q.length;i++)if(q[i].h===x)q[i].dead=true;return}return real.apply(this,arguments)};
})();
/* Step 2 · AI reliability: one automatic retry when every provider failed, plus a small badge that shows which AI answered. */
(function(){try{
 var pill=document.createElement('div');
 pill.setAttribute('role','status');pill.setAttribute('aria-live','polite');
 pill.style.cssText='position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:99999;max-width:70vw;padding:5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.18);display:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer';
 pill.addEventListener('click',function(){pill.style.display='none'});
 document.body.appendChild(pill);
 var tm=0;
 function show(t){pill.textContent=t;pill.style.display='block';clearTimeout(tm);tm=setTimeout(function(){pill.style.display='none'},5000)}
 window.addEventListener('sf-ai-answer',function(e){show('\u2728 Answered by '+((e.detail&&e.detail.by)||'AI'))});
 function wrap(){
  var F=window.sfFree;if(!F||!F.chat||F.chat._sfRetry)return false;
  var orig=F.chat;
  var w=async function(sys,msgs,o){
   try{return await orig.call(F,sys,msgs,o)}
   catch(e){
    var m=String((e&&e.message)||e);
    if(/stopped|too long|fits this request/i.test(m)||(o&&o.cancel&&o.cancel()))throw e;
    show('\u26A0 AI busy, retrying\u2026');
    await new Promise(function(r){setTimeout(r,2500)});
    return await orig.call(F,sys,msgs,o);
   }};
  w._sfRetry=true;F.chat=w;return true;
 }
 if(!wrap()){var n=0,iv=window.sfPoll(function(){if(wrap()||++n>40)clearInterval(iv)},500)}
}catch(e){}})();
;
/* JS#199 (L23333-23350) */
/* Step 3 · live AI progress: shows which provider is being asked and how long it has been waiting, so a slow reply no longer looks frozen. */
(function(){try{
 var el=document.createElement('div');
 el.setAttribute('role','status');el.setAttribute('aria-live','off');
 el.style.cssText='position:fixed;left:10px;bottom:calc(46px + env(safe-area-inset-bottom,0px));z-index:99998;max-width:78vw;padding:5px 12px;border-radius:99px;background:var(--up,#2d5bff);color:#fff;font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2);display:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
 document.body.appendChild(el);
 var name='',t0=0,iv=0;
 function draw(){var sec=Math.round((Date.now()-t0)/1000);el.textContent='\u23F3 Asking '+name+'\u2026 '+sec+'s'+(sec>20?' (slow, switching soon)':'');if(sec>150)stop()}
 function stop(){clearInterval(iv);iv=0;el.style.display='none'}
 window.addEventListener('sf-ai-try',function(e){
  name=String((e.detail&&e.detail.name)||'AI').replace(/^Your /,'');
  if(!iv){t0=Date.now();iv=setInterval(draw,1000)}
  el.style.display='block';draw();
 });
 window.addEventListener('sf-ai-answer',stop);
}catch(e){}})();
;
/* JS#200 (L23351-23385) */
/* Step 4 · AI Deck Doctor: an AI review of the whole deck (wording, consistency, missing slides). Click an issue to jump to that slide. */
(function(){try{
 var esc=function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var SYS='You are a careful presentation reviewer. You get a JSON list of slides (n = slide number, t = its text). Find real problems only: unclear or wordy text, inconsistent tone, tense, capitalisation or terminology between slides, repeated slides, placeholder text, too many ideas on one slide, and missing slides a viewer would expect (agenda, summary, next steps, thank you). Reply with ONLY one JSON object: {"summary":"one sentence","score":0-100,"issues":[{"slide":number,"kind":"Wording|Consistency|Structure|Placeholder","problem":"short","fix":"specific suggested rewrite or action"}],"missing":["short suggestion"]}. Max 12 issues, most important first. No text outside the JSON.';
 function slideText(i){var d=document.createElement('div');d.innerHTML=deck.slides[i].h;d.querySelectorAll('script,style').forEach(function(x){x.remove()});return(d.textContent||'').replace(/\s+/g,' ').trim().slice(0,500)}
 function open(){
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Deck Doctor</h3><p class="dd-s" style="margin:0 0 10px;opacity:.8">Reading your slides\u2026</p><div class="dd-b" style="overflow:auto;max-height:52vh"></div><div style="text-align:right;margin-top:10px"><button class="btn dd-x">Close</button></div>';
  var st=dlg.querySelector('.dd-s'),box=dlg.querySelector('.dd-b'),stop=false;
  dlg.querySelector('.dd-x').onclick=function(){stop=true;dlg.close()};dlg.onclose=function(){stop=true;dlg.remove()};
  document.body.appendChild(dlg);dlg.showModal();
  var items=[];for(var i=0;i<Math.min(deck.slides.length,40);i++)items.push({n:i+1,t:slideText(i)});
  if(!window.sfFree||!window.sfFree.chat){st.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
  st.textContent='Asking the AI to review '+items.length+' slides\u2026 (can take up to a minute)';
  window.sfFree.chat(SYS,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stop}}).then(function(txt){
   if(stop)return;
   var j=window.sfFree.jparse?window.sfFree.jparse(txt):null;
   if(!j||!Array.isArray(j.issues)){st.textContent='The AI reply could not be read. Press Close and try again.';return}
   var n=j.issues.length;
   st.textContent=(j.summary?String(j.summary)+' ':'')+(j.score!=null?'Score '+(+j.score||0)+'/100. ':'')+n+' issue'+(n===1?'':'s')+'.';
   var h='';
   j.issues.slice(0,12).forEach(function(x){var sn=Math.max(1,Math.min(deck.slides.length,+x.slide||1));
    h+='<div class="row dd-r" data-n="'+(sn-1)+'" style="cursor:pointer;display:block;padding:8px 0;border-bottom:1px solid var(--ul)"><b>Slide '+sn+' \u00B7 '+esc(x.kind||'Note')+'</b><div>'+esc(x.problem)+'</div><div style="opacity:.75;font-size:12px">Fix: '+esc(x.fix)+'</div></div>'});
   if(Array.isArray(j.missing)&&j.missing.length)h+='<div style="padding:8px 0"><b>Possibly missing</b><div style="font-size:12px;opacity:.85">'+j.missing.slice(0,6).map(esc).join('<br>')+'</div></div>';
   box.innerHTML=h||'<p class="ok">\u2713 No problems found.</p>';
   box.querySelectorAll('.dd-r').forEach(function(r){r.onclick=function(){dlg.close();go(+r.dataset.n)}});
  }).catch(function(e){if(!stop)st.textContent='AI review failed: '+String((e&&e.message)||e).slice(0,160)});
 }
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfchk');
  if(c&&!document.getElementById('sfdoc')){var b=document.createElement('button');b.className='btn';b.id='sfdoc';b.setAttribute('role','menuitem');b.textContent='AI Doctor';b.onclick=open;c.after(b);clearInterval(iv)}
  else if(++n>60)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#201 (L23386-23438) */
/* Step 5 · AI Rewrite: shorter / clearer / more formal / friendlier / fix grammar for this slide or the whole deck. Only the words change, never the layout. One tap undo. */
(function(){try{
 var MODES={short:'Make each text shorter and punchier. Keep the meaning and any numbers.',clear:'Make each text clearer and simpler to understand. Keep the meaning and any numbers.',formal:'Rewrite each text in a more formal, professional tone. Keep the meaning and any numbers.',friendly:'Rewrite each text in a warmer, friendlier tone. Keep the meaning and any numbers.',grammar:'Fix spelling and grammar only. Change nothing else.'};
 var LAB={short:'Shorter',clear:'Clearer',formal:'More formal',friendly:'Friendlier',grammar:'Fix grammar'};
 function segs(d){var w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT,null),a=[],n;while((n=w.nextNode())){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/i.test(p.nodeName)||(p.closest&&p.closest('svg')))continue;var t=n.nodeValue;if(/[A-Za-z\u00C0-\u024F\u0400-\u04FF\u0900-\u097F\u0980-\u09FF]{3}/.test(t))a.push(n)}return a.slice(0,60)}
 function ask(sys,items,stop){return window.sfFree.chat(sys,[{role:'user',content:JSON.stringify({t:items})}],{cancel:function(){return stop()}}).then(function(txt){var j=window.sfFree.jparse?window.sfFree.jparse(txt):null;return j&&Array.isArray(j.t)?j.t:null})}
 async function rewrite(i,mode,stop){
  var s=deck.slides[i];if(!s)return 0;
  var d=document.createElement('div');d.innerHTML=s.h;var ns=segs(d);if(!ns.length)return 0;
  var items=ns.map(function(n){return n.nodeValue.trim()});
  var sys='You rewrite slide text. '+MODES[mode]+' You get JSON {"t":[...strings]}. Reply with ONLY JSON {"t":[...]} holding exactly '+items.length+' strings in the same order, one per input string. Keep the same language. Do not merge, split, add or remove items. No extra text.';
  var out=await ask(sys,items,stop);
  if(!out||out.length!==items.length||out.some(function(x){return typeof x!=='string'||!x.trim()}))return -1;
  var ch=0;
  ns.forEach(function(n,k){var o=n.nodeValue,m=o.match(/^(\s*)([\s\S]*?)(\s*)$/),nv=m[1]+out[k].replace(/\s+/g,' ').trim()+m[3];if(nv!==o){n.nodeValue=nv;ch++}});
  if(!ch)return 0;
  s.h=d.innerHTML;return ch}
 var undo=null,pill=null,ptm=0;
 function toast(msg,fn){
  if(!pill){pill=document.createElement('div');pill.style.cssText='position:fixed;left:10px;bottom:calc(82px + env(safe-area-inset-bottom,0px));z-index:99997;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.18);display:none;gap:8px;align-items:center';document.body.appendChild(pill)}
  pill.innerHTML='';var t=document.createElement('span');t.textContent=msg;pill.appendChild(t);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},fn?15000:5000)}
 function open(){
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Rewrite</h3><p style="margin:0 0 8px;opacity:.8">Changes the words only, not the design. You can undo it.</p><div class="rw-m" style="display:flex;flex-wrap:wrap;gap:6px"></div><label style="display:block;margin-top:10px;font-size:13px">Apply to <select class="rw-s"><option value="one">This slide</option><option value="all">Whole deck (one AI call per slide)</option></select></label><p class="rw-t" style="margin:10px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn rw-x">Close</button></div>';
  var stopF=false,busy=false,box=dlg.querySelector('.rw-m'),tx=dlg.querySelector('.rw-t');
  Object.keys(LAB).forEach(function(k){var b=document.createElement('button');b.className='btn';b.textContent=LAB[k];b.onclick=function(){run(k)};box.appendChild(b)});
  dlg.querySelector('.rw-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  async function run(mode){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   busy=true;box.querySelectorAll('button').forEach(function(b){b.disabled=true});
   try{if(typeof _fc==='function')_fc()}catch(e){}
   var all=dlg.querySelector('.rw-s').value==='all',idx=all?deck.slides.map(function(_,k){return k}).slice(0,40):[cur],snap=idx.map(function(k){return{k:k,h:deck.slides[k].h}}),done=0,fail=0;
   for(var q=0;q<idx.length&&!stopF;q++){
    tx.textContent='Rewriting slide '+(idx[q]+1)+' ('+(q+1)+'/'+idx.length+')\u2026';
    try{var r=await rewrite(idx[q],mode,function(){return stopF});if(r>0)done++;else if(r<0)fail++}catch(e){fail++;if(idx.length===1)tx.textContent='AI failed: '+String((e&&e.message)||e).slice(0,140)}
   }
   busy=false;var keep=cur;
   if(done){
    undo=snap;try{if(typeof render==='function')render();if(typeof go==='function')go(keep)}catch(e){}
    dlg.close();
    toast(LAB[mode]+': '+done+' slide'+(done===1?'':'s')+' updated'+(fail?' ('+fail+' skipped)':''),function(){undo.forEach(function(x){deck.slides[x.k].h=x.h});try{render();go(keep)}catch(e){}})
   }else{tx.textContent=fail?'The AI reply did not match the slide text, so nothing was changed. Try again.':'Nothing needed changing.';box.querySelectorAll('button').forEach(function(b){b.disabled=false})}
  }
  document.body.appendChild(dlg);dlg.showModal()}
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfdoc')||document.getElementById('sfchk');
  if(c&&!document.getElementById('sfrw')){var b=document.createElement('button');b.className='btn';b.id='sfrw';b.setAttribute('role','menuitem');b.textContent='AI Rewrite';b.onclick=open;c.after(b);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#202 (L23439-23488) */
/* Step 6 · AI speaker notes: writes talking notes for the current slide or every slide (5 slides per AI call). Existing notes are kept unless you choose to replace them. One tap undo. */
(function(){try{
 function txt(i){var d=document.createElement('div');d.innerHTML=deck.slides[i].h;d.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return(d.textContent||'').replace(/\s+/g,' ').trim().slice(0,600)}
 var LEN={short:'about 30 to 45 words',medium:'about 70 to 100 words'},TONE={talk:'a natural, conversational speaking voice',formal:'a formal, professional voice'};
 var pill=null,ptm=0;
 function toast(msg,fn){
  if(!pill){pill=document.createElement('div');pill.style.cssText='position:fixed;left:10px;bottom:calc(118px + env(safe-area-inset-bottom,0px));z-index:99996;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.18);display:none;gap:8px;align-items:center';document.body.appendChild(pill)}
  pill.innerHTML='';var t=document.createElement('span');t.textContent=msg;pill.appendChild(t);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Speaker Notes</h3><p style="margin:0 0 8px;opacity:.8">Writes what to say for each slide. You can edit or undo afterwards.</p>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Apply to <select class="sn-s"><option value="all">Whole deck</option><option value="one">This slide</option></select></label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Length <select class="sn-l"><option value="short">Short</option><option value="medium" selected>Medium</option></select></label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Voice <select class="sn-v"><option value="talk">Conversational</option><option value="formal">Formal</option></select></label>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="sn-k" checked style="width:auto"> Keep slides that already have notes</label>'
  +'<p class="sn-t" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn sn-g">Write notes</button> <button class="btn sn-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.sn-t'),g=dlg.querySelector('.sn-g');
  dlg.querySelector('.sn-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   busy=true;g.disabled=true;
   try{if(typeof _fc==='function')_fc()}catch(e){}
   var one=dlg.querySelector('.sn-s').value==='one',keep=dlg.querySelector('.sn-k').checked,len=LEN[dlg.querySelector('.sn-l').value],tone=TONE[dlg.querySelector('.sn-v').value];
   var idx=(one?[cur]:deck.slides.map(function(_,k){return k}).slice(0,60)).filter(function(k){return !(keep&&!one&&String(deck.slides[k].n||'').trim())});
   var snap=idx.map(function(k){return{k:k,n:deck.slides[k].n}}),done=0,fail=0,ctx=[];
   for(var a=0;a<idx.length&&!stopF;a+=5){
    var grp=idx.slice(a,a+5);tx.textContent='Writing notes for slides '+(grp[0]+1)+(grp.length>1?'\u2013'+(grp[grp.length-1]+1):'')+'\u2026';
    var items=grp.map(function(k){return{n:k+1,t:txt(k)}});
    var sys='You write speaker notes for a presentation. Deck title: '+JSON.stringify(String(deck.name||'').slice(0,80))+'. You get JSON [{"n":slideNumber,"t":slideText}]. For each slide write notes of '+len+' in '+tone+', in the same language as the slide. Say what the presenter should explain; do not just repeat the slide text, and do not invent facts or numbers that are not on the slide. Reply with ONLY JSON {"notes":[{"n":slideNumber,"note":"..."}]} with one entry per input slide. No other text.';
    try{
     var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});
     var j=window.sfFree.jparse?window.sfFree.jparse(r):null,got=0;
     if(j&&Array.isArray(j.notes))j.notes.forEach(function(x){var k=(+x.n)-1,t=typeof x.note==='string'?x.note.trim():'';if(grp.indexOf(k)>=0&&t&&deck.slides[k]){deck.slides[k].n=t;done++;got++}});
     if(!got)fail+=grp.length}catch(e){fail+=grp.length;if(String((e&&e.message)||e)==='Stopped')break}
   }
   busy=false;var here=cur;
   if(done){try{render();go(here)}catch(e){}dlg.close();
    toast('Notes written for '+done+' slide'+(done===1?'':'s')+(fail?' ('+fail+' skipped)':''),function(){snap.forEach(function(x){if(deck.slides[x.k]){if(x.n===undefined)delete deck.slides[x.k].n;else deck.slides[x.k].n=x.n}});try{render();go(here)}catch(e){}})}
   else{g.disabled=false;tx.textContent=idx.length?'The AI reply could not be used, so nothing was changed. Try again.':'Every slide already has notes.'}
  };
  document.body.appendChild(dlg);dlg.showModal()}
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfrw')||document.getElementById('sfdoc')||document.getElementById('sfchk');
  if(c&&!document.getElementById('sfsn')){var b=document.createElement('button');b.className='btn';b.id='sfsn';b.setAttribute('role','menuitem');b.textContent='AI Notes';b.onclick=open;c.after(b);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#203 (L23489-23546) */
/* Step 8 · crash recovery: your app already autosaves one copy. This adds up to 10 rolling backups (every minute while you edit, and when the tab is hidden) in a separate browser database, a Backups button to restore any of them, and an offer to restore the latest one if the deck came back empty. */
(function(){try{
 var DB='slidebeta-backups',MAX=10,last='',lastT=0;
 function db(){return new Promise(function(ok,no){try{var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore('b',{keyPath:'t'})};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}catch(e){no(e)}})}
 function all(){return db().then(function(d){return new Promise(function(ok,no){var q=d.transaction('b').objectStore('b').getAll();q.onsuccess=function(){d.close();ok((q.result||[]).sort(function(a,b){return b.t-a.t}))};q.onerror=function(){d.close();no(q.error)}})})}
 function put(rec){return db().then(function(d){return new Promise(function(ok,no){var x=d.transaction('b','readwrite'),st=x.objectStore('b');st.put(rec);
  var q=st.getAllKeys();q.onsuccess=function(){var k=(q.result||[]).sort(function(a,b){return a-b});while(k.length>MAX)st.delete(k.shift())};
  x.oncomplete=function(){d.close();ok()};x.onerror=x.onabort=function(){d.close();no(x.error)}})})}
 function snapNow(force,tag){
  var t=window.__sfSaved;if(typeof t!=='string'||!t)return Promise.resolve(false);
  if(!force&&(t===last||Date.now()-lastT<55000))return Promise.resolve(false);
  var n=0,nm='';try{var j=JSON.parse(t);n=(j.slides||[]).length;nm=String(j.name||'')}catch(e){return Promise.resolve(false)}
  if(n<1)return Promise.resolve(false);
  last=t;lastT=Date.now();
  return put({t:Date.now(),name:nm,n:n,tag:tag||'',json:t}).then(function(){return true}).catch(function(){return false})}
 function restore(rec){
  return snapNow(true,'before restore').then(function(){
   var d=JSON.parse(rec.json);deck=d;cur=0;
   try{render();go(0)}catch(e){}
   try{flushSave()}catch(e){}
   last=rec.json;lastT=Date.now()})}
 function fmt(t){var d=new Date(t);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}
 function open(){
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>Backups</h3><p style="margin:0 0 8px;opacity:.8">Up to '+MAX+' automatic copies of your deck, stored only in this browser.</p><div class="bk-l" style="overflow:auto;max-height:50vh"></div><div style="text-align:right;margin-top:10px"><button class="btn bk-n">Back up now</button> <button class="btn bk-x">Close</button></div>';
  var L=dlg.querySelector('.bk-l');
  function draw(){all().then(function(a){L.innerHTML='';if(!a.length){L.innerHTML='<p style="opacity:.7">No backups yet. One is made about a minute after you start editing.</p>';return}
   a.forEach(function(r){var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--ul)';
    var tx=document.createElement('span');tx.textContent=fmt(r.t)+' \u00B7 '+(r.name||'Untitled')+' \u00B7 '+r.n+' slide'+(r.n===1?'':'s')+' \u00B7 '+Math.round(r.json.length/1024)+' KB'+(r.tag?' ('+r.tag+')':'');
    var b=document.createElement('button');b.className='btn';b.textContent='Restore';
    b.onclick=function(){if(!confirm('Replace the open deck with this backup? Your current deck is backed up first.'))return;b.disabled=true;restore(r).then(function(){dlg.close()})};
    row.append(tx,b);L.appendChild(row)})}).catch(function(){L.textContent='Backups are not available in this browser.'})}
  dlg.querySelector('.bk-n').onclick=function(){snapNow(true,'manual').then(draw)};
  dlg.querySelector('.bk-x').onclick=function(){dlg.close()};dlg.onclose=function(){dlg.remove()};
  document.body.appendChild(dlg);dlg.showModal();draw()}
 window.sfBackupNow=function(tag){return snapNow(true,tag)};
 /* periodic + on hide */
 setInterval(function(){snapNow(false)},20000);
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')snapNow(false)});
 /* button */
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfsn')||document.getElementById('sfrw')||document.getElementById('sfchk');
  if(c&&!document.getElementById('sfbkp')){var b=document.createElement('button');b.className='btn';b.id='sfbkp';b.setAttribute('role','menuitem');b.textContent='Backups';b.onclick=open;c.after(b);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
 /* offer recovery if the deck came back as a brand-new default deck but backups exist */
 setTimeout(function(){try{
  if(deck&&!deck.ts)all().then(function(a){
   if(!a.length)return;var r=a[0];
   var bar=document.createElement('div');bar.setAttribute('role','alert');
   bar.style.cssText='position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:99999;padding:8px 12px;border-radius:10px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--up,#2d5bff);font:13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);display:flex;gap:8px;align-items:center;justify-content:space-between';
   var t=document.createElement('span');t.textContent='Found a backup from '+fmt(r.t)+' ('+r.n+' slides, "'+(r.name||'Untitled')+'"). Restore it?';
   var y=document.createElement('button');y.className='btn';y.textContent='Restore';y.onclick=function(){restore(r).then(function(){bar.remove()})};
   var x=document.createElement('button');x.className='btn';x.textContent='No';x.onclick=function(){bar.remove()};
   var w=document.createElement('span');w.style.cssText='display:flex;gap:6px;flex:none';w.append(y,x);bar.append(t,w);document.body.appendChild(bar);setTimeout(function(){bar.remove()},30000)}).catch(function(){})
 }catch(e){}},2500);
}catch(e){}})();
;
/* JS#204 (L23547-23564) */
/* Step 10 · one-tap AI menu: the AI tools live inside "Tools" (two taps deep on phones). A floating "AI" button now opens them directly. Hidden while presenting. */
(function(){try{
 var st=document.createElement('style');
 st.textContent='#sfaifab{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9000;min-width:48px;height:48px;padding:0 14px;border-radius:99px;border:0;background:var(--up,#2d5bff);color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.3);cursor:pointer}#sfaimenu{position:fixed;right:12px;bottom:calc(68px + env(safe-area-inset-bottom,0px));z-index:9001;display:none;flex-direction:column;gap:2px;min-width:200px;padding:6px;border-radius:14px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);box-shadow:0 6px 20px rgba(0,0,0,.3)}#sfaimenu.on{display:flex}#sfaimenu button{min-height:44px;text-align:left;padding:8px 12px;border:0;border-radius:10px;background:transparent;font:14px system-ui,sans-serif;color:inherit;cursor:pointer}#sfaimenu button:active,#sfaimenu button:hover{background:var(--ui,#eef1f6)}body:has(#pres.on) #sfaifab,body:has(#pres.on) #sfaimenu{display:none!important}';
 document.head.appendChild(st);
 var fab=document.createElement('button');fab.id='sfaifab';fab.type='button';fab.textContent='\u2728 AI';fab.setAttribute('aria-haspopup','menu');fab.setAttribute('aria-expanded','false');
 var m=document.createElement('div');m.id='sfaimenu';m.setAttribute('role','menu');
 [['sfunhide','\u2795 Unhide Assistant & Studio Panel'],['sfdoc','AI Doctor \u2013 review deck'],['sfrw','AI Rewrite \u2013 shorter, clearer\u2026'],['sfsn','AI Notes \u2013 speaker notes'],['sfbkp','Backups \u2013 restore a copy']].forEach(function(x){
  var b=document.createElement('button');b.type='button';b.textContent=x[1];b.setAttribute('role','menuitem');
  b.onclick=function(){close();if(x[0]==='sfunhide'){if(window.sfUnhideChat)window.sfUnhideChat();return;}var t=document.getElementById(x[0]);if(t)t.click()};m.appendChild(b)});
 function close(){m.classList.remove('on');fab.setAttribute('aria-expanded','false')}
 fab.onclick=function(e){e.stopPropagation();var on=m.classList.toggle('on');fab.setAttribute('aria-expanded',on?'true':'false')};
 document.addEventListener('click',function(e){if(!m.contains(e.target)&&e.target!==fab)close()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 document.body.append(m,fab);
}catch(e){}})();
;
/* JS#205 (L23565-23581) */
/* Agent upgrade · (1) the plan puts an Agenda slide second in decks of 7+ slides, (2) a backup is saved before the Agent starts and again when it finishes, so a full rebuild can always be rolled back, (3) the "Agent finished" message gets one-tap AI Doctor and AI Notes buttons. */
(function(){try{
 var AG='\nStructure: when the deck has 7 or more slides, slide 2 is an agenda slide titled "Agenda" whose points are the titles of the main sections that follow (4 to 6 short items); the last slide is a closing slide.';
 function wrapExtra(){var ax=window.sfAgentExtra;if(typeof ax!=='function'||ax._sfAg)return !!(ax&&ax._sfAg);
  var w=function(){var r='';try{r=ax.apply(this,arguments)||''}catch(e){}return r+AG};w._sfAg=true;window.sfAgentExtra=w;return true}
 function wrapStart(){var st=window.sfAgentStart;if(typeof st!=='function'||st._sfBk)return !!(st&&st._sfBk);
  var w=function(brief,o){try{if(window.sfBackupNow)window.sfBackupNow('before Agent')}catch(e){}var a=[].slice.call(arguments);if(typeof a[0]==='string'&&a[0].trim()&&a[0].indexOf('agenda slide titled')<0)a[0]=a[0]+AG;return st.apply(this,a)};w._sfBk=true;window.sfAgentStart=w;return true}
 function wrapSay(){var sy=window.sfChatSay;if(typeof sy!=='function'||sy._sfAg)return !!(sy&&sy._sfAg);
  var w=function(t,chips){
   try{if(/^The Agent finished/.test(String(t))){
    try{if(window.sfBackupNow)window.sfBackupNow('Agent result')}catch(e){}
    chips=(chips||[]).concat([['\uD83E\uDE7A AI Doctor',function(){var b=document.getElementById('sfdoc');if(b)b.click()}],['\u270D\uFE0F AI Notes',function(){var b=document.getElementById('sfsn');if(b)b.click()}]])}}catch(e){}
   return sy.call(this,t,chips)};w._sfAg=true;window.sfChatSay=w;return true}
 var n=0,iv=window.sfPoll(function(){var a=true,b=wrapStart(),c=wrapSay();if((a&&b&&c)||++n>60)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#206 (L23582-23636) */
/* Step 21 · AI Alt Text + accessibility basics: (1) every hidden file picker gets a name for screen readers, (2) "AI Alt Text" finds pictures with no description and writes short alt text from the slide's wording, with one-tap undo. */
(function(){try{
 function lab(){document.querySelectorAll('input[type=file]:not([aria-label])').forEach(function(i){if(!i.closest('label')&&!i.title)i.setAttribute('aria-label',i.id==='pf'?'Open project file':i.id==='bgf'?'Background picture file':i.id==='imgf'?'Picture file':'Choose a file')})}
 lab();setTimeout(lab,3000);
 var IMG=/<img\b[^>]*>/gi,HAS=/\balt\s*=\s*("([^"]*)"|'([^']*)')/i;
 function missing(h){var r=[];String(h||'').replace(IMG,function(t,o){var m=t.match(HAS);var a=m?(m[2]||m[3]||'').trim():'';if(!a)r.push({t:t,o:o});return t});return r}
 function txt(i){var d=document.createElement('div');d.innerHTML=deck.slides[i].h;d.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return(d.textContent||'').replace(/\s+/g,' ').trim().slice(0,500)}
 function hint(t){var m=t.match(/\bsrc\s*=\s*["']([^"']*)/i);if(!m||/^data:/i.test(m[1]))return '';return decodeURIComponent(m[1].split('?')[0].split('/').pop()||'').replace(/[-_.]+/g,' ').slice(0,60)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function apply(h,list){var k=0;return String(h).replace(IMG,function(t){var a=list[k++];if(!a)return t;t=t.replace(/\balt\s*=\s*("[^"]*"|'[^']*')/i,'');return t.replace(/^<img\b/i,'<img alt="'+esc(a)+'"')})}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:99996;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var todo=[];deck.slides.forEach(function(s,k){var m=missing(s.h);if(m.length)todo.push(k)});
  var n=0;todo.forEach(function(k){n+=missing(deck.slides[k].h).length});
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Alt Text</h3><p style="margin:0 0 8px;opacity:.8">Writes a short picture description for screen readers and search. '+(n?n+' picture'+(n===1?'':'s')+' on '+todo.length+' slide'+(todo.length===1?'':'s')+' ha'+(n===1?'s':'ve')+' none.':'Every picture already has a description.')+'</p><p class="al-t" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn al-g"'+(n?'':' disabled')+'>Write alt text</button> <button class="btn al-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.al-t'),g=dlg.querySelector('.al-g');
  dlg.querySelector('.al-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   busy=true;g.disabled=true;var snap=todo.map(function(k){return{k:k,h:deck.slides[k].h}}),done=0,fail=0;
   for(var a=0;a<todo.length&&!stopF;a+=5){
    var grp=todo.slice(a,a+5);tx.textContent='Describing pictures on slides '+(grp[0]+1)+(grp.length>1?'\u2013'+(grp[grp.length-1]+1):'')+'\u2026';
    var items=grp.map(function(k){return{n:k+1,slideText:txt(k),pictures:missing(deck.slides[k].h).map(function(m){return hint(m.t)})}});
    var sys='You write alt text for pictures in a presentation. You cannot see the pictures, so use only the slide text and file name hints. You get JSON [{"n":slideNumber,"slideText":"...","pictures":["file name hint or empty", ...]}]. For every picture write one plain description of at most 14 words that fits the slide topic, in the same language as the slide. Do not start with "image of" or "picture of" and do not invent names, numbers or places. Reply with ONLY JSON {"alts":[{"n":slideNumber,"alt":["description for picture 1","description for picture 2"]}]}.';
    try{
     var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});
     var j=window.sfFree.jparse?window.sfFree.jparse(r):null,got=0;
     if(j&&Array.isArray(j.alts))j.alts.forEach(function(x){var k=(+x.n)-1;if(grp.indexOf(k)<0||!deck.slides[k]||!Array.isArray(x.alt))return;
      var list=x.alt.map(function(t){return typeof t==='string'?t.trim().replace(/^(an? )?(image|picture|photo) of /i,'').slice(0,140):''});
      var cnt=0,h=String(deck.slides[k].h).replace(IMG,function(t){var m=t.match(HAS);var has=m&&(m[2]||m[3]||'').trim();if(has)return t;var v=list[cnt++];if(!v)return t;done++;got++;return apply(t,[v])});
      if(got)deck.slides[k].h=h});
     if(!got)fail+=grp.length}catch(e){fail+=grp.length;if(String((e&&e.message)||e)==='Stopped')break}
   }
   busy=false;var here=cur;
   if(done){try{render();go(here)}catch(e){}dlg.close();
    toast('Alt text added to '+done+' picture'+(done===1?'':'s')+(fail?' ('+fail+' slides skipped)':''),function(){snap.forEach(function(x){if(deck.slides[x.k])deck.slides[x.k].h=x.h});try{render();go(here)}catch(e){}})}
   else{g.disabled=false;tx.textContent='The AI reply could not be used, so nothing was changed. Try again.'}
  };
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfAltText={missing:missing,open:open};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfsn')||document.getElementById('sfrw')||document.getElementById('sfdoc');
  if(c&&!document.getElementById('sfalt')){var b=document.createElement('button');b.className='btn';b.id='sfalt';b.setAttribute('role','menuitem');b.textContent='AI Alt Text';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&!document.getElementById('sfaialt')&&document.getElementById('sfalt')){var x=document.createElement('button');x.type='button';x.id='sfaialt';x.setAttribute('role','menuitem');x.textContent='AI Alt Text \u2013 describe pictures';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#207 (L23637-23697) */
/* Step 22 · AI Translate: translates the words on this slide or every slide (and optionally the speaker notes and deck name) into another language. Layout, colours and pictures stay the same. One tap undo. */
(function(){try{
 var LANGS=['English','Bengali','Hindi','Spanish','French','German','Portuguese','Arabic','Chinese (Simplified)','Japanese','Korean','Russian','Turkish','Indonesian','Italian','Urdu','Tamil'];
 function segs(d){var w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT,null),a=[],n;while((n=w.nextNode())){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/i.test(p.nodeName)||(p.closest&&p.closest('svg')))continue;if(/[^\s\d.,:;!?()%$\u20B9\u00A3\u20AC+\-\u2013\u2014\/&*#@]/.test(n.nodeValue))a.push(n)}return a.slice(0,80)}
 async function tr(i,lang,withNotes,stop){
  var s=deck.slides[i];if(!s)return 0;
  var d=document.createElement('div');d.innerHTML=s.h;var ns=segs(d);
  var items=ns.map(function(n){return n.nodeValue.trim()});var hasN=withNotes&&String(s.n||'').trim();
  if(hasN)items.push(String(s.n).trim());
  if(!items.length)return 0;
  var sys='You translate presentation text into '+lang+'. You get JSON {"t":[...strings]}. Reply with ONLY JSON {"t":[...]} holding exactly '+items.length+' strings in the same order, each the translation of the input string. Keep numbers, names of people and brands, emoji and line breaks. Do not merge, split, add or remove items. No extra text.';
  var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify({t:items})}],{cancel:function(){return stop()}});
  var j=window.sfFree.jparse?window.sfFree.jparse(r):null,out=j&&Array.isArray(j.t)?j.t:null;
  if(!out||out.length!==items.length||out.some(function(x){return typeof x!=='string'||!x.trim()}))return -1;
  var ch=0;
  ns.forEach(function(n,k){var o=n.nodeValue,m=o.match(/^(\s*)([\s\S]*?)(\s*)$/),nv=m[1]+out[k].replace(/\s+/g,' ').trim()+m[3];if(nv!==o){n.nodeValue=nv;ch++}});
  if(ch)s.h=d.innerHTML;
  if(hasN){s.n=out[out.length-1].trim();ch++}
  return ch}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(186px + env(safe-area-inset-bottom,0px));z-index:99995;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Translate</h3><p style="margin:0 0 8px;opacity:.8">Translates the words only, not the design. You can undo it.</p>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Translate to <select class="tl-l">'+LANGS.map(function(x){return'<option>'+x+'</option>'}).join('')+'</select></label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Apply to <select class="tl-s"><option value="all">Whole deck (one AI call per slide)</option><option value="one">This slide</option></select></label>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="tl-n" checked style="width:auto"> Translate speaker notes too</label>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="tl-t" checked style="width:auto"> Translate the deck name</label>'
  +'<p class="tl-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn tl-g">Translate</button> <button class="btn tl-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.tl-m'),g=dlg.querySelector('.tl-g');
  dlg.querySelector('.tl-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   busy=true;g.disabled=true;try{if(typeof _fc==='function')_fc()}catch(e){}
   var lang=dlg.querySelector('.tl-l').value,one=dlg.querySelector('.tl-s').value==='one',wn=dlg.querySelector('.tl-n').checked,wt=dlg.querySelector('.tl-t').checked;
   var idx=one?[cur]:deck.slides.map(function(_,k){return k}).slice(0,60),snap=idx.map(function(k){return{k:k,h:deck.slides[k].h,n:deck.slides[k].n}}),oldName=deck.name,done=0,fail=0;
   for(var q=0;q<idx.length&&!stopF;q++){
    tx.textContent='Translating slide '+(idx[q]+1)+' ('+(q+1)+'/'+idx.length+') to '+lang+'\u2026';
    try{var r=await tr(idx[q],lang,wn,function(){return stopF});if(r>0)done++;else if(r<0)fail++}catch(e){fail++;if(String((e&&e.message)||e)==='Stopped')break;if(idx.length===1)tx.textContent='AI failed: '+String((e&&e.message)||e).slice(0,140)}
   }
   var nameChanged=false;
   if(done&&wt&&!one&&!stopF&&deck.name){try{var r2=await window.sfFree.chat('Translate this presentation title into '+lang+'. Reply with ONLY JSON {"t":"title"}.',[{role:'user',content:JSON.stringify({t:String(deck.name).slice(0,120)})}],{cancel:function(){return stopF}});var j2=window.sfFree.jparse?window.sfFree.jparse(r2):null;if(j2&&typeof j2.t==='string'&&j2.t.trim()){deck.name=j2.t.trim().slice(0,120);var ni=document.getElementById('name');if(ni)ni.value=deck.name;nameChanged=true}}catch(e){}}
   busy=false;var here=cur;
   if(done){try{render();go(here)}catch(e){}dlg.close();
    toast('Translated '+done+' slide'+(done===1?'':'s')+' to '+lang+(fail?' ('+fail+' skipped)':''),function(){snap.forEach(function(x){if(deck.slides[x.k]){deck.slides[x.k].h=x.h;if(x.n===undefined)delete deck.slides[x.k].n;else deck.slides[x.k].n=x.n}});if(nameChanged){deck.name=oldName;var ni=document.getElementById('name');if(ni)ni.value=oldName}try{render();go(here)}catch(e){}})}
   else{g.disabled=false;tx.textContent=stopF?'Stopped.':'The AI reply could not be used, so nothing was changed. Try again.'}
  };
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfTranslate={open:open,run:tr};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfalt')||document.getElementById('sfsn')||document.getElementById('sfrw');
  if(c&&!document.getElementById('sftr')){var b=document.createElement('button');b.className='btn';b.id='sftr';b.setAttribute('role','menuitem');b.textContent='AI Translate';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sftr')&&!document.getElementById('sfaitr')){var x=document.createElement('button');x.type='button';x.id='sfaitr';x.setAttribute('role','menuitem');x.textContent='AI Translate \u2013 other language';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#208 (L23698-23764) */
/* Step 23 · AI Consistency: scans the deck for mixed title styles and bullet punctuation, then fixes typos, title style and bullet style in one pass. Only the words change. One tap undo. */
(function(){try{
 function segs(d){var w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT,null),a=[],n;while((n=w.nextNode())){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/i.test(p.nodeName)||(p.closest&&p.closest('svg')))continue;if(/[A-Za-z\u00C0-\u024F\u0400-\u04FF\u0900-\u097F\u0980-\u09FF]{3}/.test(n.nodeValue))a.push(n)}return a.slice(0,80)}
 function role(n){var p=n.parentNode;if(p.closest('h1,h2,h3'))return'title';if(p.closest('li'))return'bullet';return'text'}
 function isTC(t){var w=t.trim().split(/\s+/).filter(function(x){return x.length>3&&/^[A-Za-z]/.test(x)});if(w.length<2)return null;var up=w.filter(function(x){return/^[A-Z]/.test(x)}).length;return up/w.length>=.7}
 function scan(){var r={tc:0,sc:0,per:0,nop:0,sl:0};deck.slides.forEach(function(s){var d=document.createElement('div');d.innerHTML=s.h;var any=0;segs(d).forEach(function(n){var ro=role(n),t=n.nodeValue.trim();if(ro==='title'){var c=isTC(t);if(c===true)r.tc++;else if(c===false)r.sc++}else if(ro==='bullet'){if(/[.!?]$/.test(t))r.per++;else r.nop++}})});return r}
 async function fix(i,o,stop){
  var s=deck.slides[i];if(!s)return 0;var d=document.createElement('div');d.innerHTML=s.h;var ns=segs(d);if(!ns.length)return 0;
  var items=ns.map(function(n){return{r:role(n),t:n.nodeValue.trim()}});
  var rules=[];if(o.typo)rules.push('Fix spelling mistakes and typos.');
  if(o.title==='sentence')rules.push('Items with r="title": use sentence case (only the first word and proper nouns capitalised; keep acronyms).');
  if(o.title==='title')rules.push('Items with r="title": use Title Case (keep acronyms; small words like of, the, and, in stay lowercase unless first).');
  if(o.bullet==='nop')rules.push('Items with r="bullet": remove any final full stop.');
  if(o.bullet==='per')rules.push('Items with r="bullet": end with a full stop.');
  if(!rules.length)return 0;
  var sys='You tidy slide text so a whole deck is consistent. Rules: '+rules.join(' ')+' Change nothing else: keep meaning, numbers, names, language and wording. You get JSON {"t":[{"r":role,"t":text}]}. Reply with ONLY JSON {"t":[...strings]} holding exactly '+items.length+' strings in the same order. No extra text.';
  var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify({t:items})}],{cancel:function(){return stop()}});
  var j=window.sfFree.jparse?window.sfFree.jparse(r):null,out=j&&Array.isArray(j.t)?j.t:null;
  if(!out||out.length!==items.length||out.some(function(x){return typeof x!=='string'||!x.trim()}))return -1;
  var ch=0;ns.forEach(function(n,k){var old=n.nodeValue,m=old.match(/^(\s*)([\s\S]*?)(\s*)$/),nv=m[1]+out[k].replace(/\s+/g,' ').trim()+m[3];if(nv!==old){n.nodeValue=nv;ch++}});
  if(!ch)return 0;s.h=d.innerHTML;return ch}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(222px + env(safe-area-inset-bottom,0px));z-index:99994;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var sc=scan(),mixT=sc.tc&&sc.sc,mixB=sc.per&&sc.nop;
  var info='Titles: '+sc.sc+' sentence case, '+sc.tc+' Title Case'+(mixT?' (mixed)':'')+'. Bullets: '+sc.nop+' without a full stop, '+sc.per+' with one'+(mixB?' (mixed)':'')+'.';
  var dt=mixT||sc.tc||sc.sc?(sc.tc>sc.sc?'title':'sentence'):'keep',db=mixB?(sc.per>sc.nop?'per':'nop'):'keep';
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Consistency</h3><p style="margin:0 0 6px;opacity:.8">Makes the whole deck follow one style. Only the words change. You can undo it.</p><p style="margin:0 0 8px;font-size:13px"><b>Scan:</b> '+info+'</p>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="cs-y" checked style="width:auto"> Fix spelling and typos</label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Titles <select class="cs-t"><option value="keep">Leave as they are</option><option value="sentence">Sentence case</option><option value="title">Title Case</option></select></label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Bullets <select class="cs-b"><option value="keep">Leave as they are</option><option value="nop">No full stop at the end</option><option value="per">Full stop at the end</option></select></label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Apply to <select class="cs-s"><option value="all">Whole deck (one AI call per slide)</option><option value="one">This slide</option></select></label>'
  +'<p class="cs-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn cs-g">Make consistent</button> <button class="btn cs-x">Close</button></div>';
  dlg.querySelector('.cs-t').value=dt;dlg.querySelector('.cs-b').value=db;
  var stopF=false,busy=false,tx=dlg.querySelector('.cs-m'),g=dlg.querySelector('.cs-g');
  dlg.querySelector('.cs-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   var o={typo:dlg.querySelector('.cs-y').checked,title:dlg.querySelector('.cs-t').value,bullet:dlg.querySelector('.cs-b').value};
   if(!o.typo&&o.title==='keep'&&o.bullet==='keep'){tx.textContent='Choose at least one thing to fix.';return}
   busy=true;g.disabled=true;
   var one=dlg.querySelector('.cs-s').value==='one',idx=one?[cur]:deck.slides.map(function(_,k){return k}).slice(0,60),snap=idx.map(function(k){return{k:k,h:deck.slides[k].h}}),done=0,fail=0;
   for(var q=0;q<idx.length&&!stopF;q++){
    tx.textContent='Checking slide '+(idx[q]+1)+' ('+(q+1)+'/'+idx.length+')\u2026';
    try{var r=await fix(idx[q],o,function(){return stopF});if(r>0)done++;else if(r<0)fail++}catch(e){fail++;if(String((e&&e.message)||e)==='Stopped')break;if(idx.length===1)tx.textContent='AI failed: '+String((e&&e.message)||e).slice(0,140)}
   }
   busy=false;var here=cur;
   if(done){try{render();go(here)}catch(e){}dlg.close();
    toast('Tidied '+done+' slide'+(done===1?'':'s')+(fail?' ('+fail+' skipped)':''),function(){snap.forEach(function(x){if(deck.slides[x.k])deck.slides[x.k].h=x.h});try{render();go(here)}catch(e){}})}
   else{g.disabled=false;tx.textContent=stopF?'Stopped.':fail?'The AI reply could not be used, so nothing was changed. Try again.':'Nothing needed changing.'}
  };
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfConsistency={open:open,scan:scan};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sftr')||document.getElementById('sfalt')||document.getElementById('sfsn');
  if(c&&!document.getElementById('sfcs')){var b=document.createElement('button');b.className='btn';b.id='sfcs';b.setAttribute('role','menuitem');b.textContent='AI Consistency';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfcs')&&!document.getElementById('sfaics')){var x=document.createElement('button');x.type='button';x.id='sfaics';x.setAttribute('role','menuitem');x.textContent='AI Consistency \u2013 one style';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#209 (L23765-23838) */
/* Step 24 · AI Summary / Agenda / Closing: reads the whole deck and adds an Agenda slide after the title, a Key takeaways slide near the end, and a Closing slide. The new slides use the same layout as your other slides. One tap undo. */
(function(){try{
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function plain(h){var d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return d}
 function title(h){var d=plain(h),t=d.querySelector('h1,h2,h3');return(t?t.textContent:d.textContent||'').replace(/\s+/g,' ').trim().slice(0,90)}
 function body(h){return(plain(h).textContent||'').replace(/\s+/g,' ').trim().slice(0,170)}
 function hasH1(h){return /<h1\b/i.test(h)}
 function lastIsClosing(){var n=deck.slides.length;if(n<3)return false;var h=deck.slides[n-1].h;return hasH1(h)&&body(h).length<220}
 function list(a,min,max){return Array.isArray(a)?a.map(function(x){return typeof x==='string'?x.replace(/\s+/g,' ').trim().slice(0,90):''}).filter(Boolean).slice(0,max):[]}
 function listSlide(t,items){return '<div class="s" style="justify-content:flex-start;padding-top:56px"><h2 contenteditable="true">'+esc(t)+'</h2><ul contenteditable="true">'+items.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'}
 function closeSlide(c){return '<div class="s center"><span class="orb" style="width:260px;height:260px;left:-80px;bottom:-90px"></span><h1 contenteditable="true" style="font-size:76px">'+esc(c.title)+'</h1><p contenteditable="true">'+esc(c.line)+'</p>'+(c.ask?'<p contenteditable="true" style="font-size:20px;opacity:.75">'+esc(c.ask)+'</p>':'')+'<i class="bar"></i></div>'}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(258px + env(safe-area-inset-bottom,0px));z-index:99993;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function build(want,r){
  var prev=deck.slides.slice(),n=prev.length,out=[],added=0,tk=want.take&&list(r.takeaways,3,5),ag=want.agenda&&list(r.agenda,3,6),cl=want.close&&r.closing&&typeof r.closing.title==='string'&&r.closing.title.trim()?{title:r.closing.title.trim().slice(0,60),line:String(r.closing.line||'').trim().slice(0,120),ask:String(r.closing.ask||'').trim().slice(0,140)}:null;
  var lc=lastIsClosing(),titled=n&&hasH1(prev[0].h);
  var agS=ag&&ag.length>=3?{h:listSlide(r.agendaTitle&&typeof r.agendaTitle==='string'?r.agendaTitle.trim().slice(0,40):'Agenda',ag)}:null;
  var tkS=tk&&tk.length>=3?{h:listSlide(r.takeawaysTitle&&typeof r.takeawaysTitle==='string'?r.takeawaysTitle.trim().slice(0,40):'Key takeaways',tk)}:null;
  var clS=cl&&!lc?{h:closeSlide(cl)}:null;
  prev.forEach(function(s,i){
   if(i===0&&agS&&!titled){out.push(agS);added++;agS=null}
   if(i===n-1&&lc&&tkS){out.push(tkS);added++;tkS=null}
   out.push(s);
   if(i===0&&agS){out.push(agS);added++;agS=null}
  });
  if(tkS){out.push(tkS);added++}
  if(clS){out.push(clS);added++}
  return{prev:prev,out:out,added:added,skippedClose:cl&&lc}}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var lc=lastIsClosing();
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Summary, Agenda &amp; Closing</h3><p style="margin:0 0 8px;opacity:.8">Reads your whole deck and adds the slides it is missing. Nothing existing is changed. You can undo it.</p>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="sm-a" checked style="width:auto"> Agenda slide (after the title slide)</label>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="sm-t" checked style="width:auto"> Key takeaways slide (near the end)</label>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="sm-c" '+(lc?'':'checked ')+'style="width:auto"> Closing slide'+(lc?' (your deck already ends with one)':'')+'</label>'
  +'<p class="sm-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn sm-g">Add slides</button> <button class="btn sm-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.sm-m'),g=dlg.querySelector('.sm-g');
  dlg.querySelector('.sm-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   var want={agenda:dlg.querySelector('.sm-a').checked,take:dlg.querySelector('.sm-t').checked,close:dlg.querySelector('.sm-c').checked};
   if(!want.agenda&&!want.take&&!want.close){tx.textContent='Choose at least one slide to add.';return}
   if(deck.slides.length<2){tx.textContent='Add a few slides first so there is something to summarise.';return}
   busy=true;g.disabled=true;tx.textContent='Reading your '+deck.slides.length+' slides\u2026';
   var items=deck.slides.slice(0,50).map(function(s,i){return{n:i+1,title:title(s.h),text:body(s.h)}});
   var sys='You read a presentation outline and write extra slides for it. Deck name: '+JSON.stringify(String(deck.name||'').slice(0,80))+'. You get JSON [{"n":slideNumber,"title":"...","text":"..."}]. Write in the same language as the deck. Use only facts that appear in the outline; do not invent numbers or claims. Reply with ONLY JSON {"agendaTitle":"short word for Agenda","agenda":[3 to 6 short section names, in deck order, max 6 words each],"takeawaysTitle":"short word for Key takeaways","takeaways":[3 to 5 short sentences, max 14 words each],"closing":{"title":"short closing headline such as Thank you","line":"one short friendly line","ask":"one short call to action or next step"}}.';
   try{
    var rr=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});
    var j=window.sfFree.jparse?window.sfFree.jparse(rr):null;
    if(!j||typeof j!=='object')throw new Error('bad');
    var res=build(want,j);
    if(!res.added){busy=false;g.disabled=false;tx.textContent=res.skippedClose?'Your deck already has a closing slide and nothing else was usable.':'The AI reply could not be used, so nothing was changed. Try again.';return}
    var here=cur,prev=res.prev;
    deck.slides.splice.apply(deck.slides,[0,deck.slides.length].concat(res.out));
    try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}
    busy=false;dlg.close();
    toast('Added '+res.added+' slide'+(res.added===1?'':'s'),function(){deck.slides.splice.apply(deck.slides,[0,deck.slides.length].concat(prev));try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}})
   }catch(e){busy=false;g.disabled=false;tx.textContent=stopF?'Stopped.':String((e&&e.message)||e)==='bad'?'The AI reply could not be used, so nothing was changed. Try again.':'AI failed: '+String((e&&e.message)||e).slice(0,140)}
  };
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfSummary={open:open,build:build};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfcs')||document.getElementById('sftr')||document.getElementById('sfalt');
  if(c&&!document.getElementById('sfsm')){var b=document.createElement('button');b.className='btn';b.id='sfsm';b.setAttribute('role','menuitem');b.textContent='AI Summary & Agenda';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfsm')&&!document.getElementById('sfaism')){var x=document.createElement('button');x.type='button';x.id='sfaism';x.setAttribute('role','menuitem');x.textContent='AI Summary \u2013 agenda & closing';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#210 (L23839-23905) */
/* Step 25 · AI Layout helper: finds crowded list slides (7+ bullets or very long bullets) and splits each into 2-4 slides grouped by theme, with short titles. Fonts, bold and colours are kept. If the AI reply is unusable the bullets are split evenly instead. One tap undo. */
(function(){try{
 function root(h){var d=document.createElement('div');d.innerHTML=h;return d}
 function bigList(d){var best=null,c=0;d.querySelectorAll('ul,ol').forEach(function(u){var n=u.querySelectorAll(':scope > li').length;if(n>c){c=n;best=u}});return best}
 function words(t){return(String(t).trim().match(/\S+/g)||[]).length}
 function crowded(h){var d=root(h),u=bigList(d);if(!u)return null;var li=[].slice.call(u.querySelectorAll(':scope > li')),w=words(u.textContent);if(li.length>=7||(li.length>=4&&w>=95))return{n:li.length,w:w};return null}
 function ttl(h){var t=root(h).querySelector('h1,h2,h3');return t?t.textContent.replace(/\s+/g,' ').trim().slice(0,70):'(no title)'}
 function scan(){var r=[];deck.slides.forEach(function(s,i){var c=crowded(s.h);if(c)r.push({i:i,n:c.n,w:c.w,t:ttl(s.h)})});return r}
 function even(n){var k=Math.min(4,Math.max(2,Math.ceil(n/5))),per=Math.ceil(n/k),g=[];for(var a=0;a<n;a+=per){var p=[];for(var b=a;b<Math.min(n,a+per);b++)p.push(b);g.push({title:'',items:p})}return g}
 function validParts(parts,n){if(!Array.isArray(parts)||parts.length<2||parts.length>4)return null;var seen={},out=[];for(var k=0;k<parts.length;k++){var p=parts[k];if(!p||!Array.isArray(p.items)||!p.items.length)return null;var it=p.items.map(function(x){return(+x)-1});for(var q=0;q<it.length;q++){if(!(it[q]>=0&&it[q]<n)||seen[it[q]])return null;seen[it[q]]=1}out.push({title:typeof p.title==='string'?p.title.replace(/\s+/g,' ').trim().slice(0,60):'',items:it.sort(function(a,b){return a-b})})}
  if(Object.keys(seen).length!==n)return null;out.sort(function(a,b){return a.items[0]-b.items[0]});return out}
 function build(s,groups){
  var base=root(s.h),u0=bigList(base),out=[];
  groups.forEach(function(g,k){
   var d=root(s.h),u=bigList(d),root0=d.firstElementChild;if(!u||!root0)return;
   var li=[].slice.call(u.querySelectorAll(':scope > li'));
   li.forEach(function(x,j){if(g.items.indexOf(j)<0)x.remove()});
   var hd=d.querySelector('h1,h2,h3');
   if(hd){var t=g.title||(k===0?hd.textContent.trim():hd.textContent.trim()+' ('+(k+1)+'/'+groups.length+')');if(k===0&&!g.title)t=hd.textContent.trim();hd.textContent=t}
   if(k>0){[].slice.call(root0.children).forEach(function(c){if(c===hd||c.contains(u)||c.contains(hd)||(c.classList&&(c.classList.contains('orb')||c.classList.contains('bar')))||c.tagName==='I')return;c.remove()})}
   var o=Object.assign({},s,{h:d.innerHTML});if(k>0)delete o.n;out.push(o)});
  return out.length===groups.length?out:null}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(294px + env(safe-area-inset-bottom,0px));z-index:99992;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var list=scan();
  var dlg=document.createElement('dialog');dlg.className='sfx';
  var rows=list.map(function(x){return'<label style="display:flex;gap:6px;margin:5px 0;font-size:13px"><input type="checkbox" class="ly-c" data-i="'+x.i+'" checked style="width:auto"> <span>Slide '+(x.i+1)+': '+String(x.t).replace(/</g,'&lt;')+' <small style="opacity:.7">('+x.n+' bullets, '+x.w+' words)</small></span></label>'}).join('');
  dlg.innerHTML='<h3>AI Layout \u2013 split crowded slides</h3><p style="margin:0 0 8px;opacity:.8">'+(list.length?list.length+' slide'+(list.length===1?' is':'s are')+' crowded. Each one is split into 2\u20134 slides grouped by theme. Style is kept. You can undo it.':'No crowded list slides found. Slides with 7 or more bullets, or very long bullets, show up here.')+'</p><div style="max-height:40vh;overflow:auto">'+rows+'</div><p class="ly-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn ly-g"'+(list.length?'':' disabled')+'>Split selected</button> <button class="btn ly-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.ly-m'),g=dlg.querySelector('.ly-g');
  dlg.querySelector('.ly-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   var pick=[].slice.call(dlg.querySelectorAll('.ly-c')).filter(function(c){return c.checked}).map(function(c){return+c.dataset.i});
   if(!pick.length){tx.textContent='Tick at least one slide.';return}
   if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   busy=true;g.disabled=true;var prev=deck.slides.slice(),plan={},evenN=0,failN=0;
   for(var q=0;q<pick.length&&!stopF;q++){
    var i=pick[q],s=deck.slides[i];tx.textContent='Grouping slide '+(i+1)+' ('+(q+1)+'/'+pick.length+')\u2026';
    var u=bigList(root(s.h)),items=[].slice.call(u.querySelectorAll(':scope > li')).map(function(l,j){return{n:j+1,t:l.textContent.replace(/\s+/g,' ').trim().slice(0,200)}}),groups=null;
    var sys='You split one crowded slide into several slides. Slide title: '+JSON.stringify(ttl(s.h))+'. You get JSON [{"n":bulletNumber,"t":"bullet text"}]. Group the bullets by theme into 2 to 4 groups of about 3 to 5 bullets, keeping the original order inside each group. Every bullet number must appear exactly once. Give each group a short title (max 6 words, same language as the bullets) that says what the group is about. Reply with ONLY JSON {"parts":[{"title":"...","items":[bulletNumbers]}]}.';
    try{var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});var j=window.sfFree.jparse?window.sfFree.jparse(r):null;groups=validParts(j&&j.parts,items.length)}catch(e){if(String((e&&e.message)||e)==='Stopped')break}
    if(!groups){groups=even(items.length);evenN++}
    var made=build(s,groups);if(made)plan[i]=made;else failN++
   }
   var keys=Object.keys(plan).map(Number).sort(function(a,b){return b-a});
   if(!keys.length||stopF&&!keys.length){busy=false;g.disabled=false;tx.textContent=stopF?'Stopped.':'Nothing could be split. Try again.';return}
   var here=cur,total=0;
   keys.forEach(function(i){deck.slides.splice.apply(deck.slides,[i,1].concat(plan[i]));total+=plan[i].length-1});
   try{render();go(Math.min(keys[keys.length-1],deck.slides.length-1))}catch(e){}
   busy=false;dlg.close();
   toast('Split '+keys.length+' slide'+(keys.length===1?'':'s')+' into '+(keys.length+total)+(evenN?' ('+evenN+' split evenly, AI reply unusable)':''),function(){deck.slides.splice.apply(deck.slides,[0,deck.slides.length].concat(prev));try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}})
  };
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfLayout={open:open,scan:scan,even:even};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfsm')||document.getElementById('sfcs')||document.getElementById('sftr');
  if(c&&!document.getElementById('sfly')){var b=document.createElement('button');b.className='btn';b.id='sfly';b.setAttribute('role','menuitem');b.textContent='AI Layout';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfly')&&!document.getElementById('sfaily')){var x=document.createElement('button');x.type='button';x.id='sfaily';x.setAttribute('role','menuitem');x.textContent='AI Layout \u2013 split crowded slides';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#211 (L23906-23977) */
/* Step 26 · AI Rehearsal coach: estimates speaking time for every slide from its speaker notes (about 130 words a minute), compares the total with your target, flags slides that run long or have no notes, then the AI gives pacing tips and can trim long notes to fit your time. One tap undo. */
(function(){try{
 var WPM=130,KEY='sf-rehearse-target';
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function words(t){return(String(t||'').trim().match(/\S+/g)||[]).length}
 function stext(s){var d=document.createElement('div');d.innerHTML=s.h;d.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return(d.textContent||'').replace(/\s+/g,' ').trim()}
 function ttl(s){var d=document.createElement('div');d.innerHTML=s.h;var t=d.querySelector('h1,h2,h3');return(t?t.textContent:'').replace(/\s+/g,' ').trim().slice(0,60)||'(untitled)'}
 function est(s){var nw=words(s.n);if(nw)return{sec:Math.max(5,Math.round(nw/WPM*60)),src:'notes',w:nw};var w=words(stext(s));return{sec:Math.max(8,Math.round(w/200*60)+6),src:'slide',w:0}}
 function table(){var r=[];deck.slides.forEach(function(s,i){if(s.hide)return;var e=est(s);r.push({i:i,t:ttl(s),sec:e.sec,src:e.src,w:e.w})});return r}
 function mm(sec){var m=Math.floor(sec/60),s=sec%60;return m+':'+(s<10?'0':'')+s}
 function getT(){try{var v=+localStorage.getItem(KEY);return v>0&&v<=180?v:10}catch(e){return 10}}
 function setT(v){try{localStorage.setItem(KEY,String(v))}catch(e){}}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(330px + env(safe-area-inset-bottom,0px));z-index:99991;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Rehearsal coach</h3><p style="margin:0 0 6px;opacity:.8">Timing comes from your speaker notes at about '+WPM+' words a minute. Slides without notes are guessed from their text.</p>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Target talk length (minutes) <input type="number" class="rc-t" min="1" max="180" style="width:70px"></label>'
  +'<div class="rc-s" style="font-size:13px;margin:6px 0;font-weight:600"></div><div class="rc-l" style="max-height:34vh;overflow:auto;font-size:12px"></div>'
  +'<div class="rc-a" style="margin:8px 0 0;font-size:13px;white-space:pre-wrap"></div><p class="rc-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p>'
  +'<div style="text-align:right;margin-top:10px;display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap"><button class="btn rc-c">Coach tips</button> <button class="btn rc-f">Trim notes to fit</button> <button class="btn rc-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.rc-m'),inp=dlg.querySelector('.rc-t'),sum=dlg.querySelector('.rc-s'),lst=dlg.querySelector('.rc-l'),adv=dlg.querySelector('.rc-a');
  inp.value=getT();
  function draw(){var T=+inp.value>0?+inp.value:10,rows=table(),tot=rows.reduce(function(a,r){return a+r.sec},0),avg=rows.length?tot/rows.length:0,max=rows.reduce(function(a,r){return Math.max(a,r.sec)},1);
   var diff=tot-T*60,st=Math.abs(diff)<=T*60*.1?'on target':diff>0?mm(diff)+' over':mm(-diff)+' under';
   sum.textContent='Estimated '+mm(tot)+' for '+rows.length+' slide'+(rows.length===1?'':'s')+' \u2013 '+st+' (target '+T+':00)';
   lst.innerHTML=rows.map(function(r){var flag=r.src==='slide'?' <span style="opacity:.7">no notes (guess)</span>':r.sec>avg*1.8&&r.sec>45?' <b style="color:#c0392b">long</b>':'';return'<div style="display:flex;gap:6px;align-items:center;margin:3px 0"><span style="width:2.2em;text-align:right;opacity:.7">'+(r.i+1)+'</span><span style="flex:0 0 38%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(r.t)+'</span><span style="flex:1;background:rgba(127,127,127,.2);border-radius:4px;height:8px"><span style="display:block;height:8px;border-radius:4px;background:var(--up,#2d5bff);width:'+Math.round(r.sec/max*100)+'%"></span></span><span style="width:3em">'+mm(r.sec)+'</span>'+flag+'</div>'}).join('')}
  inp.oninput=function(){setT(+inp.value>0?+inp.value:10);draw()};draw();
  dlg.querySelector('.rc-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  function ready(){if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return false}return true}
  dlg.querySelector('.rc-c').onclick=async function(){
   if(busy||!ready())return;busy=true;var T=+inp.value||10,rows=table();tx.textContent='The coach is reading your deck\u2026';adv.textContent='';
   var items=rows.slice(0,60).map(function(r){return{n:r.i+1,title:r.t,seconds:r.sec,hasNotes:r.src==='notes'}});
   var sys='You are a friendly presentation coach. Target talk length: '+T+' minutes. You get JSON [{"n":slideNumber,"title":"...","seconds":estimatedSpeakingSeconds,"hasNotes":true|false}] for every slide. Look at pacing only: total time against the target, slides that are far longer or shorter than the others, and slides with no notes. Reply in the same language as the titles. Reply with ONLY JSON {"summary":"one or two sentences","tips":[{"n":slideNumber,"tip":"one short practical tip"}]} with at most 6 tips, most important first. Do not invent content.';
   try{var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});var j=window.sfFree.jparse?window.sfFree.jparse(r):null;
    if(!j||typeof j.summary!=='string')throw new Error('bad');
    var tips=Array.isArray(j.tips)?j.tips.filter(function(x){return x&&typeof x.tip==='string'&&+x.n>=1&&+x.n<=deck.slides.length}).slice(0,6):[];
    adv.textContent=j.summary.trim().slice(0,400)+(tips.length?'\n\n'+tips.map(function(x){return'\u2022 Slide '+(+x.n)+': '+x.tip.trim().slice(0,200)}).join('\n'):'');tx.textContent=''}
   catch(e){tx.textContent=stopF?'Stopped.':String((e&&e.message)||e)==='bad'?'The AI reply could not be used. Try again.':'AI failed: '+String((e&&e.message)||e).slice(0,140)}
   busy=false};
  dlg.querySelector('.rc-f').onclick=async function(){
   if(busy||!ready())return;var T=+inp.value||10,rows=table(),tot=rows.reduce(function(a,r){return a+r.sec},0),goal=T*60;
   if(tot<=goal*1.1){tx.textContent='You are already within 10% of your target. Nothing to trim.';return}
   var f=goal/tot,cand=rows.filter(function(r){return r.src==='notes'&&r.sec>f*r.sec*1.15&&r.sec>=20}).map(function(r){return{i:r.i,allow:Math.max(8,Math.round(r.w*f))}});
   if(!cand.length){tx.textContent='No slide has enough notes to trim. Add notes first (AI Notes).';return}
   busy=true;var prev=cand.map(function(c){return{i:c.i,n:deck.slides[c.i].n}}),done=0,fail=0;
   for(var a=0;a<cand.length&&!stopF;a+=5){
    var grp=cand.slice(a,a+5);tx.textContent='Trimming notes for slides '+(grp[0].i+1)+(grp.length>1?'\u2013'+(grp[grp.length-1].i+1):'')+'\u2026';
    var items=grp.map(function(c){return{n:c.i+1,maxWords:c.allow,notes:String(deck.slides[c.i].n).slice(0,1500)}});
    var sys='You shorten speaker notes so a talk fits its time. You get JSON [{"n":slideNumber,"maxWords":number,"notes":"..."}]. Rewrite each notes text to at most maxWords words. Keep the most important points, the same language and voice, and do not add new facts. Reply with ONLY JSON {"notes":[{"n":slideNumber,"note":"..."}]}.';
    try{var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});var j=window.sfFree.jparse?window.sfFree.jparse(r):null,got=0;
     if(j&&Array.isArray(j.notes))j.notes.forEach(function(x){var k=(+x.n)-1,c=grp.filter(function(g){return g.i===k})[0],t=typeof x.note==='string'?x.note.trim():'';if(!c||!t||!deck.slides[k])return;if(words(t)>c.allow*1.25||words(t)>=words(deck.slides[k].n))return;deck.slides[k].n=t;done++;got++});
     if(!got)fail+=grp.length}catch(e){fail+=grp.length;if(String((e&&e.message)||e)==='Stopped')break}
   }
   busy=false;
   if(done){draw();tx.textContent='Trimmed notes on '+done+' slide'+(done===1?'':'s')+(fail?' ('+fail+' skipped)':'')+'.';toast('Notes trimmed on '+done+' slide'+(done===1?'':'s'),function(){prev.forEach(function(x){if(deck.slides[x.i]){if(x.n===undefined)delete deck.slides[x.i].n;else deck.slides[x.i].n=x.n}})})}
   else tx.textContent=stopF?'Stopped.':'The AI reply could not be used, so nothing was changed. Try again.'};
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfRehearse={open:open,table:table,est:est};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfly')||document.getElementById('sfsm')||document.getElementById('sfcs');
  if(c&&!document.getElementById('sfrc')){var b=document.createElement('button');b.className='btn';b.id='sfrc';b.setAttribute('role','menuitem');b.textContent='AI Rehearsal';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfrc')&&!document.getElementById('sfairc')){var x=document.createElement('button');x.type='button';x.id='sfairc';x.setAttribute('role','menuitem');x.textContent='AI Rehearsal \u2013 timing coach';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#212 (L23978-24036) */
/* Step 27 · AI Q&A prep: for each slide the AI writes the questions your audience is most likely to ask, with short answer hints, and adds them to the speaker notes under "Likely questions" (they show in Presenter view). Running it again replaces that block. One tap undo. */
(function(){try{
 var MARK='\u2014 Likely questions \u2014';
 var AUD={general:'a general audience',exec:'senior executives who care about cost, risk and results',tech:'technical experts who care about details and evidence',students:'students who are learning the topic',customers:'customers who care about value and price'};
 function stext(s){var d=document.createElement('div');d.innerHTML=s.h;d.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return(d.textContent||'').replace(/\s+/g,' ').trim()}
 function ttl(s){var d=document.createElement('div');d.innerHTML=s.h;var t=d.querySelector('h1,h2,h3');return(t?t.textContent:'').replace(/\s+/g,' ').trim().slice(0,80)}
 function base(n){var t=String(n||''),i=t.indexOf(MARK);return(i>=0?t.slice(0,i):t).replace(/\s+$/,'')}
 function words(t){return(String(t).match(/\S+/g)||[]).length}
 function eligible(i){var s=deck.slides[i];return s&&!s.hide&&words(stext(s))>=8}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(366px + env(safe-area-inset-bottom,0px));z-index:99990;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function block(list,withA){var out=[MARK];list.forEach(function(x,k){out.push('Q'+(k+1)+': '+x.q);if(withA&&x.a)out.push('A: '+x.a)});return out.join('\n')}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Q&amp;A prep</h3><p style="margin:0 0 8px;opacity:.8">Adds likely audience questions to each slide\u2019s speaker notes. Your own notes are kept. You can undo it.</p>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Audience <select class="qa-a"><option value="general">General</option><option value="exec">Executives</option><option value="tech">Technical experts</option><option value="students">Students</option><option value="customers">Customers</option></select></label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Questions per slide <select class="qa-n"><option>1</option><option selected>2</option><option>3</option></select></label>'
  +'<label style="display:block;margin:6px 0;font-size:13px">Apply to <select class="qa-s"><option value="all">Whole deck</option><option value="one">This slide</option></select></label>'
  +'<label style="display:flex;gap:6px;margin:6px 0;font-size:13px"><input type="checkbox" class="qa-r" checked style="width:auto"> Include short answer hints</label>'
  +'<p class="qa-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn qa-g">Write Q&amp;A</button> <button class="btn qa-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.qa-m'),g=dlg.querySelector('.qa-g');
  dlg.querySelector('.qa-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   var aud=AUD[dlg.querySelector('.qa-a').value],per=+dlg.querySelector('.qa-n').value,one=dlg.querySelector('.qa-s').value==='one',wa=dlg.querySelector('.qa-r').checked;
   var idx=(one?[cur]:deck.slides.map(function(_,k){return k})).filter(eligible).slice(0,40);
   if(!idx.length){tx.textContent='No slide has enough text to write questions for.';return}
   busy=true;g.disabled=true;try{if(typeof _fc==='function')_fc()}catch(e){}
   var snap=idx.map(function(k){return{k:k,n:deck.slides[k].n}}),done=0,fail=0;
   for(var a=0;a<idx.length&&!stopF;a+=4){
    var grp=idx.slice(a,a+4);tx.textContent='Thinking of questions for slides '+(grp[0]+1)+(grp.length>1?'\u2013'+(grp[grp.length-1]+1):'')+'\u2026';
    var items=grp.map(function(k){var s=deck.slides[k];return{n:k+1,title:ttl(s),text:stext(s).slice(0,600),notes:base(s.n).slice(0,500)}});
    var sys='You prepare a presenter for audience questions. The audience is '+aud+'. Deck title: '+JSON.stringify(String(deck.name||'').slice(0,80))+'. You get JSON [{"n":slideNumber,"title":"...","text":"slide text","notes":"speaker notes"}]. For each slide write exactly '+per+' realistic question'+(per>1?'s':'')+' this audience would ask about that slide, most likely first, each under 18 words. '+(wa?'For each question add a short answer hint under 30 words that uses only facts in the slide text or notes; if the facts are not there write "Prepare: " followed by what to look up. ':'')+'Use the same language as the slide. Reply with ONLY JSON {"qa":[{"n":slideNumber,"items":[{"q":"...",'+(wa?'"a":"..."':'"a":""')+'}]}]}.';
    try{var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});var j=window.sfFree.jparse?window.sfFree.jparse(r):null,got=0;
     if(j&&Array.isArray(j.qa))j.qa.forEach(function(x){var k=(+x.n)-1;if(grp.indexOf(k)<0||!deck.slides[k]||!Array.isArray(x.items))return;
      var list=x.items.filter(function(y){return y&&typeof y.q==='string'&&y.q.trim()}).slice(0,per).map(function(y){return{q:y.q.replace(/\s+/g,' ').trim().slice(0,200),a:typeof y.a==='string'?y.a.replace(/\s+/g,' ').trim().slice(0,260):''}});
      if(!list.length)return;var b=base(deck.slides[k].n);deck.slides[k].n=(b?b+'\n\n':'')+block(list,wa);done++;got++});
     if(!got)fail+=grp.length}catch(e){fail+=grp.length;if(String((e&&e.message)||e)==='Stopped')break}
   }
   busy=false;var here=cur;
   if(done){try{render();go(here)}catch(e){}dlg.close();
    toast('Q&A added to '+done+' slide'+(done===1?'':'s')+(fail?' ('+fail+' skipped)':''),function(){snap.forEach(function(x){if(deck.slides[x.k]){if(x.n===undefined)delete deck.slides[x.k].n;else deck.slides[x.k].n=x.n}});try{render();go(here)}catch(e){}})}
   else{g.disabled=false;tx.textContent=stopF?'Stopped.':'The AI reply could not be used, so nothing was changed. Try again.'}
  };
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfQA={open:open,base:base};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfrc')||document.getElementById('sfly')||document.getElementById('sfsm');
  if(c&&!document.getElementById('sfqa')){var b=document.createElement('button');b.className='btn';b.id='sfqa';b.setAttribute('role','menuitem');b.textContent='AI Q&A prep';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfqa')&&!document.getElementById('sfaiqa')){var x=document.createElement('button');x.type='button';x.id='sfaiqa';x.setAttribute('role','menuitem');x.textContent='AI Q&A prep \u2013 audience questions';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
;
/* JS#213 (L24037-24465) */
/* Step 28 · AI Action Titles: turns topic titles ("Results") into conclusion titles ("On-time delivery rose to 87%"). You review every suggestion, edit it if you like, tick the ones you want, and apply. Numbers that are not on the slide are rejected. One tap undo. */
(function(){try{
 function root(h){var d=document.createElement('div');d.innerHTML=h;return d}
 function body(d){var c=d.cloneNode(true);c.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return(c.textContent||'').replace(/\s+/g,' ').trim()}
 function words(t){return(String(t).match(/\S+/g)||[]).length}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
 function cands(){var r=[];deck.slides.forEach(function(s,i){if(s.hide)return;var d=root(s.h),h=d.querySelector('h2,h3');if(!h||h.children.length||!h.textContent.trim())return;if(d.querySelector('h1'))return;var b=body(d);if(words(b)<10)return;r.push({i:i,old:h.textContent.replace(/\s+/g,' ').trim(),text:b.slice(0,600)})});return r.slice(0,40)}
 function nums(t){return(String(t).match(/\d[\d.,]*%?/g)||[]).map(function(x){return x.replace(/[.,]+$/,'')})}
 function okNew(nw,c){if(typeof nw!=='string')return null;var t=nw.replace(/\s+/g,' ').trim().replace(/^["'\u201C]|["'\u201D]$/g,'');if(!t||t.length>90||words(t)>14||t.toLowerCase()===c.old.toLowerCase())return null;var src=c.text+' '+c.old;var bad=nums(t).some(function(n){return src.indexOf(n)<0});return bad?null:t}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(402px + env(safe-area-inset-bottom,0px));z-index:99989;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var list=cands();
  var dlg=document.createElement('dialog');dlg.className='sfx';
  dlg.innerHTML='<h3>AI Action Titles</h3><p style="margin:0 0 8px;opacity:.8">'+(list.length?'Suggests a title that states the point of each slide. You review and edit every one before anything changes.':'No slides found. Content slides with a plain heading and some text are used; title and closing slides are left alone.')+'</p><div class="at-l" style="max-height:44vh;overflow:auto"></div><p class="at-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn at-g"'+(list.length?'':' disabled')+'>Suggest titles</button> <button class="btn at-a" style="display:none">Apply ticked</button> <button class="btn at-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.at-m'),g=dlg.querySelector('.at-g'),ap=dlg.querySelector('.at-a'),L=dlg.querySelector('.at-l'),got=[];
  dlg.querySelector('.at-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   busy=true;g.disabled=true;got=[];L.innerHTML='';var fail=0,rej=0;
   for(var a=0;a<list.length&&!stopF;a+=5){
    var grp=list.slice(a,a+5);tx.textContent='Reading slides '+(grp[0].i+1)+(grp.length>1?'\u2013'+(grp[grp.length-1].i+1):'')+'\u2026';
    var items=grp.map(function(c){return{n:c.i+1,title:c.old,text:c.text}});
    var sys='You write action titles for presentation slides. An action title states the main point or conclusion of the slide as a short sentence, not just the topic. Deck title: '+JSON.stringify(String(deck.name||'').slice(0,80))+'. You get JSON [{"n":slideNumber,"title":"current title","text":"slide text"}]. For each slide write one new title of at most 12 words in the same language, using only facts and numbers that appear in the slide text. If the current title already states a conclusion, repeat it unchanged. Reply with ONLY JSON {"titles":[{"n":slideNumber,"title":"..."}]}.';
    try{var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});var j=window.sfFree.jparse?window.sfFree.jparse(r):null,any=0;
     if(j&&Array.isArray(j.titles))j.titles.forEach(function(x){var c=grp.filter(function(q){return q.i===(+x.n)-1})[0];if(!c)return;var t=okNew(x.title,c);if(!t){rej++;return}any++;got.push({c:c,t:t});
      var row=document.createElement('label');row.style.cssText='display:flex;gap:6px;align-items:flex-start;margin:6px 0;font-size:13px';
      row.innerHTML='<input type="checkbox" checked style="width:auto;margin-top:4px"><span style="flex:1"><small style="opacity:.7">Slide '+(c.i+1)+': '+esc(c.old)+'</small><br><input type="text" value="'+esc(t)+'" maxlength="90" style="width:100%" aria-label="New title for slide '+(c.i+1)+'"></span>';L.appendChild(row);got[got.length-1].row=row});
     if(!any)fail+=grp.length}catch(e){fail+=grp.length;if(String((e&&e.message)||e)==='Stopped')break}
   }
   busy=false;
   if(got.length){ap.style.display='';g.style.display='none';tx.textContent=got.length+' suggestion'+(got.length===1?'':'s')+'. Edit, untick what you do not want, then apply.'+(rej?' ('+rej+' rejected: no change or numbers not on the slide)':'')}
   else{g.disabled=false;tx.textContent=stopF?'Stopped.':'Nothing usable came back'+(rej?' ('+rej+' rejected: no change or numbers not on the slide)':'')+'. Try again.'}
  };
  ap.onclick=function(){
   var snap=[],n=0;got.forEach(function(x){var cb=x.row.querySelector('input[type=checkbox]'),v=x.row.querySelector('input[type=text]').value.replace(/\s+/g,' ').trim();if(!cb.checked||!v)return;var s=deck.slides[x.c.i];if(!s)return;var d=root(s.h),h=d.querySelector('h2,h3');if(!h||h.children.length)return;snap.push({k:x.c.i,h:s.h});h.textContent=v;s.h=d.innerHTML;n++});
   var here=cur;if(!n){tx.textContent='Nothing ticked.';return}
   try{render();go(here)}catch(e){}dlg.close();
   toast('Updated '+n+' title'+(n===1?'':'s'),function(){snap.forEach(function(x){if(deck.slides[x.k])deck.slides[x.k].h=x.h});try{render();go(here)}catch(e){}})};
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfActionTitles={open:open,cands:cands,ok:okNew};
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfqa')||document.getElementById('sfrc')||document.getElementById('sfly');
  if(c&&!document.getElementById('sfat')){var b=document.createElement('button');b.className='btn';b.id='sfat';b.setAttribute('role','menuitem');b.textContent='AI Action Titles';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfat')&&!document.getElementById('sfaiat')){var x=document.createElement('button');x.type='button';x.id='sfaiat';x.setAttribute('role','menuitem');x.textContent='AI Action Titles \u2013 state the point';x.onclick=function(){m.classList.remove('on');open()};m.insertBefore(x,m.lastElementChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
/* Step 29 · AI Studio: one searchable home for every AI tool (grouped, with a short description each), a "Suggested next" list worked out from the deck itself (no AI call, nothing is sent anywhere), and recently used tools. Opens from a new toolbar button, the top of the floating AI menu, the Ctrl/Cmd+K palette, or Ctrl/Cmd+Shift+A. Also fixes the AI Consistency toolbar button, which never appeared because another panel already used the id "sfcs". */
(function(){try{
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
 function btn(id){return document.querySelector('button#'+id)}
 function viaBtn(id){return function(){var b=btn(id);if(b)b.click();else return false}}
 function viaApi(n){return function(){var o=window[n];if(o&&o.open)o.open();else return false}}
 var TOOLS=[
  {k:'doc',g:'Review',t:'AI Doctor',d:'Reviews the whole deck for wording, consistency and missing slides.',f:viaBtn('sfdoc')},
  {k:'at',g:'Review',t:'AI Action Titles',d:'Turns topic titles like "Results" into titles that state the point.',f:viaApi('sfActionTitles')},
  {k:'cs',g:'Review',t:'AI Consistency',d:'Makes title styles and bullet punctuation match across the deck.',f:viaApi('sfConsistency')},
  {k:'ly',g:'Review',t:'AI Layout',d:'Finds crowded list slides and splits them evenly.',f:viaApi('sfLayout')},
  {k:'rw',g:'Write',t:'AI Rewrite',d:'Shorter, clearer, more formal, friendlier or grammar fixes, with undo.',f:viaBtn('sfrw')},
  {k:'tr',g:'Write',t:'AI Translate',d:'Translates this slide or the whole deck, optionally with notes.',f:viaApi('sfTranslate')},
  {k:'sm',g:'Write',t:'AI Summary & Agenda',d:'Adds an Agenda slide after the title and a closing summary.',f:viaApi('sfSummary')},
  {k:'alt',g:'Accessibility',t:'AI Alt Text',d:'Writes alternative text for images that have none.',f:viaApi('sfAltText')},
  {k:'sn',g:'Present',t:'AI Notes',d:'Writes speaker notes for this slide or every slide.',f:viaBtn('sfsn')},
  {k:'rc',g:'Present',t:'AI Rehearsal',d:'Estimates speaking time per slide and trims long notes to fit.',f:viaApi('sfRehearse')},
  {k:'qa',g:'Present',t:'AI Q&A prep',d:'Lists the questions your audience is most likely to ask.',f:viaApi('sfQA')},
  {k:'bk',g:'Safety',t:'Backups',d:'Restore one of the ten rolling copies of this deck.',f:viaBtn('sfbkp')}
 ];
 var KEY='sf-ai-recent';
 function recent(){try{var r=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(r)?r.filter(function(x){return typeof x==='string'}).slice(0,3):[]}catch(e){return[]}}
 function remember(k){try{var r=recent().filter(function(x){return x!==k});r.unshift(k);localStorage.setItem(KEY,JSON.stringify(r.slice(0,3)))}catch(e){}}
 function byKey(k){return TOOLS.filter(function(t){return t.k===k})[0]}
 function plain(h){var d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return d}
 function suggest(){
  var out=[],sl=(window.deck&&deck.slides||[]).filter(function(s){return s&&!s.hide});
  try{
   if(!sl.length)return out;
   var noNotes=sl.filter(function(s){return !(s.n&&String(s.n).trim())}).length;
   if(noNotes>=Math.ceil(sl.length/2))out.push(['sn',noNotes+' of '+sl.length+' slides have no speaker notes.']);
   var topic=0,crowd=0,noAlt=0,agenda=false;
   sl.forEach(function(s,i){var d=plain(s.h),h=d.querySelector('h2,h3');
    if(h&&!d.querySelector('h1')){var w=(h.textContent.match(/\S+/g)||[]).length;if(w&&w<=2)topic++}
    if(d.querySelectorAll('li').length>=7)crowd++;
    d.querySelectorAll('img').forEach(function(im){if(!(im.getAttribute('alt')||'').trim())noAlt++});
    if(h&&/agenda|contents|outline/i.test(h.textContent))agenda=true});
   if(noAlt)out.push(['alt',noAlt+' image'+(noAlt===1?' has':'s have')+' no alternative text.']);
   if(crowd)out.push(['ly',crowd+' slide'+(crowd===1?' has':'s have')+' 7 or more bullets.']);
   if(sl.length>=7&&!agenda)out.push(['sm','A '+sl.length+'-slide deck has no agenda.']);
   if(topic>=2)out.push(['at',topic+' slides have one- or two-word topic titles.']);
  }catch(e){}
  return out.slice(0,3)}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var old=document.getElementById('sfstudio');if(old)old.remove();
  var dlg=document.createElement('dialog');dlg.className='sfx';dlg.id='sfstudio';dlg.setAttribute('aria-label','AI Studio');
  dlg.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">\u2728 AI Studio</h3><button class="btn" type="button" id="sfsx9">Close</button></div>'+
   '<input type="search" id="sfsq9" placeholder="Search AI tools\u2026" aria-label="Search AI tools" autocomplete="off" style="width:100%;margin:10px 0 6px"><div id="sfsl9" style="overflow:auto;max-height:56vh"></div>';
  var L=dlg.querySelector('#sfsl9'),Q=dlg.querySelector('#sfsq9');
  function row(t,why){var b=document.createElement('button');b.type='button';b.className='btn';b.setAttribute('data-k',t.k);
   b.style.cssText='display:block;width:100%;min-height:44px;text-align:left;margin:3px 0;padding:8px 12px;height:auto;white-space:normal';
   b.innerHTML='<b>'+esc(t.t)+'</b><br><small style="opacity:.75">'+esc(why||t.d)+'</small>';return b}
  function head(s){var h=document.createElement('div');h.textContent=s;h.style.cssText='font:600 12px system-ui,sans-serif;opacity:.7;text-transform:uppercase;letter-spacing:.04em;margin:10px 2px 2px';L.appendChild(h)}
  function draw(){
   var q=Q.value.trim().toLowerCase();L.innerHTML='';
   if(!q){
    var sg=suggest();
    if(sg.length){head('Suggested for this deck');sg.forEach(function(x){var t=byKey(x[0]);if(t)L.appendChild(row(t,x[1]))})}
    var rc=recent().map(byKey).filter(Boolean);
    if(rc.length){head('Recently used');rc.forEach(function(t){L.appendChild(row(t))})}
   }
   var groups=[],seen={};
   TOOLS.forEach(function(t){if(q&&(t.t+' '+t.d+' '+t.g).toLowerCase().indexOf(q)<0)return;if(!seen[t.g]){seen[t.g]=[];groups.push(t.g)}seen[t.g].push(t)});
   groups.forEach(function(g){head(g);seen[g].forEach(function(t){L.appendChild(row(t))})});
   if(!groups.length){var e=document.createElement('p');e.textContent='No AI tool matches "'+Q.value+'".';e.style.opacity='.75';L.appendChild(e)}}
  L.onclick=function(e){var b=e.target.closest('button[data-k]');if(!b)return;var t=byKey(b.getAttribute('data-k'));if(!t)return;
   dlg.close();remember(t.k);setTimeout(function(){var r;try{r=t.f()}catch(x){r=false}
    if(r===false&&typeof toast==='function'){try{toast(t.t+' is still loading. Try again in a moment.')}catch(x){}}},40)};
  Q.oninput=draw;
  Q.onkeydown=function(e){if(e.key==='Enter'){var f=L.querySelector('button[data-k]');if(f){e.preventDefault();f.click()}}e.stopPropagation()};
  dlg.querySelector('#sfsx9').onclick=function(){dlg.close()};
  dlg.onclose=function(){dlg.remove()};
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  draw();document.body.appendChild(dlg);dlg.showModal();Q.focus()}
 window.sfAIStudio={open:open,tools:TOOLS,suggest:suggest};
 document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.key==='A'||e.key==='a')){var p=document.getElementById('pres');if(p&&p.classList.contains('on'))return;e.preventDefault();open()}});
 var n=0,iv=window.sfPoll(function(){
  var c=document.getElementById('sfdoc')||document.getElementById('sfat');
  if(c&&!document.getElementById('sfstudiobtn')){
   var b=document.createElement('button');b.className='btn';b.id='sfstudiobtn';b.setAttribute('role','menuitem');b.textContent='AI Studio';b.onclick=open;c.before(b);
   if(!document.querySelector('button#sfcsbtn')){var k=document.createElement('button');k.className='btn';k.id='sfcsbtn';k.setAttribute('role','menuitem');k.textContent='AI Consistency';k.onclick=function(){if(window.sfConsistency&&sfConsistency.open)sfConsistency.open()};c.after(k)}
   var prev=document.querySelector('button#sfcsbtn')||b;['at','ly','qa','rc','sm'].forEach(function(key){var t=byKey(key);if(!t||document.getElementById('sftb-'+key))return;var z=document.createElement('button');z.className='btn';z.id='sftb-'+key;z.setAttribute('role','menuitem');z.textContent=t.t;z.onclick=function(){remember(key);if(t.f()===false&&typeof toast==='function'){try{toast(t.t+' is still loading. Try again in a moment.')}catch(e){}}};prev.after(z);prev=z})}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfstudiobtn')&&!document.getElementById('sfaistudio')){
   var x=document.createElement('button');x.type='button';x.id='sfaistudio';x.setAttribute('role','menuitem');x.textContent='\u2728 AI Studio \u2013 all tools';x.style.fontWeight='600';x.onclick=function(){m.classList.remove('on');var f=document.getElementById('sfaifab');if(f)f.setAttribute('aria-expanded','false');open()};m.insertBefore(x,m.firstChild);clearInterval(iv)}
  else if(++n>80)clearInterval(iv)},500);
}catch(e){}})();
/* Step 31 · AI Slide Builder: paste notes, an outline or a draft and the AI builds slides from it, picking a fitting layout for each (title, bullets, two columns, three numbers, quote, timeline, compare, section). It uses only what you pasted: numbers that are not in your text are rejected. Add after the current slide, or start a new deck. One tap undo. */
(function(){try{
 var E=' contenteditable="true"',MAXIN=6000;
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function str(v,n){return typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n||120):''}
 function arr(v,min,max,n){var a=Array.isArray(v)?v.map(function(x){return str(x,n||110)}).filter(Boolean):[];return a.length>=min?a.slice(0,max):null}
 function nums(t){return(String(t).match(/\d[\d.,]*/g)||[]).map(function(x){return x.replace(/[.,]+$/,'')}).filter(Boolean)}
 var SRC='';
 function numsOk(t){var bad=nums(t).some(function(x){return SRC.indexOf(x)<0});return!bad}
 function wrap(h,inner){return'<div class="s" style="justify-content:flex-start;padding-top:64px"><h2'+E+'>'+esc(h)+'</h2>'+inner+'</div>'}
 var B={
  title:function(o){var t=str(o.title,80);if(!t)return null;return'<div class="s"><span class="orb" style="width:380px;height:380px;right:-90px;top:-110px"></span><h1'+E+'>'+esc(t)+'</h1>'+(str(o.sub,140)?'<p'+E+' style="max-width:640px">'+esc(str(o.sub,140))+'</p>':'')+'<i class="bar"></i></div>'},
  bullets:function(o){var t=str(o.title,80),b=arr(o.bullets,2,6);if(!t||!b)return null;return wrap(t,'<ul'+E+'>'+b.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>')},
  two:function(o){var t=str(o.title,80),l=o.left||{},r=o.right||{};if(!t||!str(l.h,40)||!str(l.text,220)||!str(r.h,40)||!str(r.text,220))return null;
   return wrap(t,'<div class="cols"><div><h3'+E+'>'+esc(str(l.h,40))+'</h3><p'+E+'>'+esc(str(l.text,220))+'</p></div><div><h3'+E+'>'+esc(str(r.h,40))+'</h3><p'+E+'>'+esc(str(r.text,220))+'</p></div></div>')},
  stats:function(o){var t=str(o.title,80),s=Array.isArray(o.stats)?o.stats.slice(0,3):[];if(!t||s.length<3)return null;
   for(var i=0;i<3;i++){var v=str(s[i]&&s[i].value,12),l=str(s[i]&&s[i].label,50);if(!v||!l||!/\d/.test(v)||!numsOk(v))return null;s[i]={value:v,label:l}}
   return'<div class="s"><h2'+E+'>'+esc(t)+'</h2><div class="cols" style="grid-template-columns:repeat(3,1fr);gap:24px">'+s.map(function(x){return'<div class="card"><div class="big"'+E+'>'+esc(x.value)+'</div><p'+E+'>'+esc(x.label)+'</p></div>'}).join('')+'</div></div>'},
  quote:function(o){var q=str(o.quote,200);if(!q)return null;return'<div class="s"><div class="q"><span'+E+'>'+esc(q)+'</span></div>'+(str(o.by,60)?'<p'+E+' style="margin-top:24px;color:var(--ac)">'+esc(str(o.by,60))+'</p>':'')+'</div>'},
  timeline:function(o){var t=str(o.title,80),s=Array.isArray(o.steps)?o.steps.slice(0,4):[];if(!t||s.length<3)return null;
   for(var i=0;i<s.length;i++){var a=str(s[i]&&s[i].label,16),b=str(s[i]&&s[i].text,70);if(!a||!b)return null;s[i]={label:a,text:b}}
   return'<div class="s"><h2'+E+'>'+esc(t)+'</h2><div class="tl">'+s.map(function(x){return'<div><b'+E+'>'+esc(x.label)+'</b><p'+E+'>'+esc(x.text)+'</p></div>'}).join('')+'</div></div>'},
  section:function(o){var t=str(o.title,60);if(!t)return null;return'<div class="s" style="background:linear-gradient(120deg,var(--ac),var(--ac2));color:#fff">'+(str(o.kicker,40)?'<p'+E+' style="font-size:22px;opacity:.85">'+esc(str(o.kicker,40))+'</p>':'')+'<h1'+E+' style="font-size:76px">'+esc(t)+'</h1></div>'},
  compare:function(o){var t=str(o.title,80),a=o.a||{},b=o.b||{},ai=arr(a.items,2,4,70),bi=arr(b.items,2,4,70);if(!t||!str(a.h,30)||!str(b.h,30)||!ai||!bi)return null;
   function col(c,i,st,hs){return'<div class="card"'+st+'><h3'+E+hs+'>'+esc(str(c.h,30))+'</h3><ul'+E+'>'+i.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'}
   return'<div class="s"><h2'+E+'>'+esc(t)+'</h2><div class="cols">'+col(a,ai,'','')+col(b,bi,' style="border-color:var(--ac2)"',' style="color:var(--ac2)"')+'</div></div>'}
 };
 function make(list,wantNotes){
  var out=[],skipped=0;
  (Array.isArray(list)?list:[]).slice(0,16).forEach(function(o){
   if(!o||typeof o!=='object'){skipped++;return}
   var f=B[str(o.type,12).toLowerCase()];if(!f){skipped++;return}
   var h=null;try{h=f(o)}catch(e){}
   if(!h){skipped++;return}
   var s={h:h},n=wantNotes?str(o.notes,400):'';if(n)s.n=n;out.push(s)});
  return{slides:out,skipped:skipped}}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(258px + env(safe-area-inset-bottom,0px));z-index:99993;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.25);max-width:92vw';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var dlg=document.createElement('dialog');dlg.className='sfx';dlg.id='sfbuilder';
  dlg.innerHTML='<h3>AI Slide Builder</h3><p style="margin:0 0 8px;opacity:.8">Paste notes, an outline or a draft. The AI turns it into slides using only what you wrote. You can undo it.</p>'+
   '<label style="display:block;font-size:13px">Your text<textarea class="sb-t" rows="7" maxlength="20000" placeholder="Paste or type here\u2026" style="width:100%;margin-top:4px"></textarea></label><small class="sb-c" style="opacity:.7"></small>'+
   '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0"><label style="font-size:13px">Slides <select class="sb-n"><option value="0">Let the AI decide</option><option value="4">About 4</option><option value="6">About 6</option><option value="8">About 8</option><option value="10">About 10</option><option value="12">About 12</option></select></label>'+
   '<label style="font-size:13px">Place <select class="sb-p"><option value="after">After the current slide</option><option value="new">Start a new deck</option></select></label></div>'+
   '<label style="display:flex;gap:6px;font-size:13px"><input type="checkbox" class="sb-s" checked style="width:auto"> Also write short speaker notes</label>'+
   '<p class="sb-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p><div style="text-align:right;margin-top:10px"><button class="btn sb-g">Build slides</button> <button class="btn sb-x">Close</button></div>';
  var stopF=false,busy=false,T=dlg.querySelector('.sb-t'),C=dlg.querySelector('.sb-c'),tx=dlg.querySelector('.sb-m'),g=dlg.querySelector('.sb-g');
  function cnt(){var n=T.value.length;C.textContent=n?(n+' characters'+(n>MAXIN?' \u2013 only the first '+MAXIN+' are used':'')):''}
  T.oninput=cnt;
  dlg.querySelector('.sb-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  g.onclick=async function(){
   if(busy)return;var raw=T.value.replace(/\r/g,'').trim();
   if(raw.length<40){tx.textContent='Paste a little more text (at least a few sentences) so there is something to build from.';return}
   if(!window.sfFree||!window.sfFree.chat){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   SRC=raw.slice(0,MAXIN);var want=+dlg.querySelector('.sb-n').value,mode=dlg.querySelector('.sb-p').value,notes=dlg.querySelector('.sb-s').checked;
   busy=true;g.disabled=true;stopF=false;tx.textContent='Building slides\u2026 (can take up to a minute)';
   var sys='You turn the user\'s text into presentation slides. Use ONLY facts, names and numbers that appear in the text; never invent numbers, quotes or claims. Write in the same language as the text. '+(want?'Make about '+want+' slides.':'Choose between 4 and 12 slides.')+' The first slide must be type "title". Pick the layout that fits each slide. Reply with ONLY JSON: {"name":"short deck name","slides":[...]} where each slide is one of: {"type":"title","title":"","sub":""} {"type":"section","kicker":"","title":""} {"type":"bullets","title":"","bullets":["3 to 5 short points"]} {"type":"two","title":"","left":{"h":"","text":""},"right":{"h":"","text":""}} {"type":"stats","title":"","stats":[{"value":"87%","label":""},{"value":"","label":""},{"value":"","label":""}]} (exactly 3, values must be numbers from the text) {"type":"quote","quote":"","by":""} (only if the text has a real quote) {"type":"timeline","title":"","steps":[{"label":"Q1","text":""}]} (3 or 4 steps) {"type":"compare","title":"","a":{"h":"","items":["",""]},"b":{"h":"","items":["",""]}}.'+(notes?' Add "notes":"1 or 2 sentences to say aloud" to every slide.':'')+' Keep every line short.';
   try{
    var r=await window.sfFree.chat(sys,[{role:'user',content:SRC}],{cancel:function(){return stopF}});
    var j=window.sfFree.jparse?window.sfFree.jparse(r):null;
    if(!j||typeof j!=='object')throw new Error('bad');
    var res=make(j.slides,notes);
    if(res.slides.length<2)throw new Error('bad');
    var prev=deck.slides.slice(),pname=deck.name,here=cur,at;
    if(mode==='new'){
     if(prev.length>1&&!confirm('Replace the '+prev.length+' slides in this deck? You can undo it right after.')){busy=false;g.disabled=false;tx.textContent='';return}
     deck.slides.splice.apply(deck.slides,[0,deck.slides.length].concat(res.slides));
     var nm=str(j.name,60);if(nm&&(!pname||/^untitled/i.test(pname)))deck.name=nm;at=0}
    else{at=Math.min(here+1,deck.slides.length);deck.slides.splice.apply(deck.slides,[at,0].concat(res.slides))}
    try{render();go(at)}catch(e){}
    busy=false;dlg.close();
    toast('Built '+res.slides.length+' slide'+(res.slides.length===1?'':'s')+(res.skipped?' ('+res.skipped+' skipped: not usable)':''),function(){deck.slides.splice.apply(deck.slides,[0,deck.slides.length].concat(prev));deck.name=pname;try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}})
   }catch(e){busy=false;g.disabled=false;var m=String((e&&e.message)||e);tx.textContent=stopF?'Stopped.':m==='bad'?'The AI reply could not be used, so nothing was changed. Try again.':'AI failed: '+m.slice(0,140)}
  };
  document.body.appendChild(dlg);dlg.showModal();T.focus()}
 window.sfBuilder={open:open,make:make,build:B};
 var did=false;
 var iv=window.sfPoll(function(){
  var s=window.sfAIStudio;
  if(s&&!did){did=true;s.tools.unshift({k:'sb',g:'Create',t:'AI Slide Builder',d:'Turns pasted notes or an outline into slides, with a fitting layout for each.',f:function(){open()}})}
  var c=document.getElementById('sfstudiobtn');
  if(c&&!document.getElementById('sfsbbtn')){var b=document.createElement('button');b.className='btn';b.id='sfsbbtn';b.setAttribute('role','menuitem');b.textContent='AI Slide Builder';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu');
  if(m&&document.getElementById('sfsbbtn')&&!document.getElementById('sfaisb')&&document.getElementById('sfaistudio')){var x=document.createElement('button');x.type='button';x.id='sfaisb';x.setAttribute('role','menuitem');x.textContent='AI Slide Builder \u2013 from text';x.onclick=function(){m.classList.remove('on');var f=document.getElementById('sfaifab');if(f)f.setAttribute('aria-expanded','false');open()};document.getElementById('sfaistudio').after(x);if(did)clearInterval(iv)}
 },500);
}catch(e){}})();
/* Step 32 · AI Chart Suggester: finds tables and number-heavy slides, and the AI proposes a real editable graph for each (bar, line, area, donut, pie or ranking) with a title. You see a small preview, can change the type or title, and tick what you want. Every value must already appear on the slide, so nothing is invented. The graph goes on a new slide after the source (or onto the same slide). One tap undo. */
(function(){try{
 var E=' contenteditable="true"',TYPES=[['bar','Bars'],['hbar','Ranking'],['line','Line'],['area','Area'],['donut','Donut'],['pie','Pie']];
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function str(v,n){return typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n||80):''}
 function root(h){var d=document.createElement('div');d.innerHTML=h;return d}
 function clean(d){var c=d.cloneNode(true);c.querySelectorAll('script,style,svg').forEach(function(x){x.remove()});return c}
 function nums(t){return(String(t).match(/-?\d[\d,]*\.?\d*/g)||[]).map(function(x){return parseFloat(x.replace(/,/g,''))}).filter(function(x){return isFinite(x)})}
 function tableText(t){return[].slice.call(t.rows).slice(0,12).map(function(r){return[].slice.call(r.cells).slice(0,5).map(function(c){return c.textContent.replace(/\s+/g,' ').trim()}).join(' | ')}).join('\n')}
 function cands(){var out=[];
  deck.slides.forEach(function(s,i){if(s.hide)return;var d=root(s.h);if(d.querySelector('.chart'))return;var c=clean(d),t=c.querySelector('table'),txt,kind;
   if(t&&t.rows.length>=3&&nums(tableText(t)).length>=3){txt=tableText(t);kind='table'}
   else{txt=(c.textContent||'').replace(/\s+/g,' ').trim();if(txt.length>600)txt=txt.slice(0,600);if(nums(txt).length<4)return;kind='numbers'}
   var h=c.querySelector('h1,h2,h3');out.push({i:i,kind:kind,text:txt,title:h?h.textContent.replace(/\s+/g,' ').trim().slice(0,60):''})});
  return out.slice(0,12)}
 function check(o,c){
  if(!o||typeof o!=='object')return null;var ty=str(o.type,8).toLowerCase();if(!TYPES.some(function(x){return x[0]===ty}))return null;
  var L=Array.isArray(o.labels)?o.labels.map(function(x){return str(String(x),24)}):[],V=Array.isArray(o.values)?o.values.map(Number):[];
  if(L.length!==V.length||L.length<2||L.length>10)return null;
  if(L.some(function(x){return!x})||V.some(function(x){return!isFinite(x)}))return null;
  var src=nums(c.text);if(V.some(function(v){return!src.some(function(s){return Math.abs(s-v)<1e-9})}))return null;
  if((ty==='pie'||ty==='donut')&&(V.some(function(v){return v<0})||V.reduce(function(a,b){return a+b},0)<=0))return null;
  if(V.some(function(v){return v<0})&&ty!=='line'&&ty!=='area')ty='line';
  var t=str(o.title,70)||c.title||'Chart';
  return{c:c,type:ty,title:t,L:L,V:V,note:str(o.note,160)}}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(258px + env(safe-area-inset-bottom,0px));z-index:99993;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.25);max-width:92vw';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 function fx(g,box){return'<div class="fx" style="left:'+box[0]+'px;top:'+box[1]+'px;width:'+box[2]+'px;height:'+box[3]+'px">'+window.sfChart(g.type,g.L,g.V,'width:100%;height:100%')+'</div>'}
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var list=cands();
  var dlg=document.createElement('dialog');dlg.className='sfx';dlg.id='sfchartsug';
  dlg.innerHTML='<h3>AI Chart Suggester</h3><p style="margin:0 0 8px;opacity:.8">'+(list.length?'Found '+list.length+' slide'+(list.length===1?'':'s')+' with a table or several numbers. The AI proposes a graph for each; every value must already be on the slide.':'No tables or number-heavy slides without a graph were found.')+'</p>'+
   '<label style="font-size:13px">Put the graph <select class="cs-p"><option value="new">on a new slide after the source</option><option value="same">on the same slide</option></select></label>'+
   '<div class="cs-l" style="overflow:auto;max-height:44vh;margin-top:6px"></div><p class="cs-m" style="margin:8px 0 0;min-height:1.4em;font-size:13px"></p>'+
   '<div style="text-align:right;margin-top:10px"><button class="btn cs-g"'+(list.length?'':' disabled')+'>Suggest graphs</button> <button class="btn cs-a" style="display:none">Add selected</button> <button class="btn cs-x">Close</button></div>';
  var stopF=false,busy=false,tx=dlg.querySelector('.cs-m'),g=dlg.querySelector('.cs-g'),ap=dlg.querySelector('.cs-a'),L=dlg.querySelector('.cs-l'),got=[];
  dlg.querySelector('.cs-x').onclick=function(){stopF=true;dlg.close()};dlg.onclose=function(){stopF=true;dlg.remove()};
  function addRow(x){
   var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:flex-start;margin:8px 0;font-size:13px';
   var pv=document.createElement('div');pv.style.cssText='flex:none;width:130px;height:78px;border:1px solid var(--ul,#d5dae6);border-radius:8px;overflow:hidden;background:#fff';
   function prev(){try{pv.innerHTML=window.sfChart(x.type,x.L,x.V,'width:100%;height:100%')}catch(e){pv.textContent=''}}
   var side=document.createElement('div');side.style.cssText='flex:1;min-width:0';
   side.innerHTML='<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" checked style="width:auto"><small style="opacity:.7">Slide '+(x.c.i+1)+' \u00b7 '+esc(x.c.kind==='table'?'table':'numbers')+' \u00b7 '+x.L.length+' points</small></label>'+
    '<input type="text" class="cs-t" value="'+esc(x.title)+'" maxlength="70" style="width:100%;margin:3px 0" aria-label="Graph title for slide '+(x.c.i+1)+'"><select class="cs-ty" aria-label="Graph type for slide '+(x.c.i+1)+'">'+TYPES.map(function(t){return'<option value="'+t[0]+'"'+(t[0]===x.type?' selected':'')+'>'+t[1]+'</option>'}).join('')+'</select>'+(x.note?'<br><small style="opacity:.75">'+esc(x.note)+'</small>':'');
   side.querySelector('.cs-ty').onchange=function(){var v=this.value;if((v==='pie'||v==='donut')&&x.V.some(function(n){return n<0})){this.value=x.type;return}x.type=v;prev()};
   prev();row.append(pv,side);L.appendChild(row);x.row=row}
  g.onclick=async function(){
   if(busy||!list.length)return;if(!window.sfFree||!window.sfFree.chat||!window.sfChart){tx.textContent='The AI engine is not loaded yet. Try again in a moment.';return}
   busy=true;g.disabled=true;stopF=false;got=[];L.innerHTML='';var rej=0,fail=0;
   for(var a=0;a<list.length&&!stopF;a+=4){
    var grp=list.slice(a,a+4);tx.textContent='Reading slides '+(grp[0].i+1)+(grp.length>1?'\u2013'+(grp[grp.length-1].i+1):'')+'\u2026';
    var items=grp.map(function(c){return{n:c.i+1,kind:c.kind,title:c.title,text:c.text}});
    var sys='You choose a graph for slide data. You get JSON [{"n":slideNumber,"kind":"table|numbers","title":"","text":""}]. For each item pick ONE graph that shows its numbers well: bar (compare categories), hbar (ranking of many items), line or area (change over time), donut or pie (parts of a whole that add up). Use only labels and numbers that appear in "text": copy each value exactly, do not calculate, round or invent. 2 to 8 points. Write in the same language as the text. Reply with ONLY JSON {"charts":[{"n":slideNumber,"type":"bar|hbar|line|area|donut|pie","title":"short title stating the point","labels":["",""],"values":[1,2],"note":"one short sentence on why this graph"}]}. Skip an item if it has no usable numbers.';
    try{var r=await window.sfFree.chat(sys,[{role:'user',content:JSON.stringify(items)}],{cancel:function(){return stopF}});var j=window.sfFree.jparse?window.sfFree.jparse(r):null,any=0;
     if(j&&Array.isArray(j.charts))j.charts.forEach(function(o){var c=grp.filter(function(q){return q.i===(+(o&&o.n))-1})[0];if(!c||got.some(function(z){return z.c===c}))return;var v=check(o,c);if(!v){rej++;return}any++;got.push(v);addRow(v)});
     if(!any)fail+=grp.length}catch(e){fail+=grp.length;if(String((e&&e.message)||e)==='Stopped')break}}
   busy=false;
   if(got.length){ap.style.display='';g.style.display='none';tx.textContent=got.length+' graph'+(got.length===1?'':'s')+' proposed. Change the title or type, untick what you do not want, then add.'+(rej?' ('+rej+' rejected: numbers not on the slide)':'')}
   else{g.disabled=false;tx.textContent=stopF?'Stopped.':'Nothing usable came back'+(rej?' ('+rej+' rejected: numbers not on the slide)':'')+'. Try again.'}};
  ap.onclick=function(){
   var mode=dlg.querySelector('.cs-p').value,pick=got.filter(function(x){return x.row.querySelector('input[type=checkbox]').checked});
   if(!pick.length){tx.textContent='Nothing ticked.';return}
   var prev=deck.slides.slice(),pn=prev.map(function(s){return s.h}),here=cur,added=0;
   pick.forEach(function(x){x.title=x.row.querySelector('.cs-t').value.replace(/\s+/g,' ').trim()||x.title;x.type=x.row.querySelector('.cs-ty').value});
   if(mode==='same'){
    pick.forEach(function(x){var s=deck.slides[x.c.i];if(!s)return;var d=root(s.h),r=d.firstElementChild;if(!r)return;r.insertAdjacentHTML('beforeend',fx(x,[130,200,700,300]));s.h=d.innerHTML;added++})}
   else{
    pick.slice().sort(function(a,b){return b.c.i-a.c.i}).forEach(function(x){
     var h='<div class="s" style="justify-content:flex-start;padding-top:64px"><h2'+E+'>'+esc(x.title)+'</h2>'+fx(x,[130,150,700,340])+'</div>';
     var ns={h:h};if(x.note)ns.n=x.note;deck.slides.splice(x.c.i+1,0,ns);added++})}
   if(!added){tx.textContent='Could not add the graphs.';return}
   try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}dlg.close();
   toast('Added '+added+' graph'+(added===1?'':'s'),function(){deck.slides.splice.apply(deck.slides,[0,deck.slides.length].concat(prev));prev.forEach(function(s,i){s.h=pn[i]});try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}})};
  document.body.appendChild(dlg);dlg.showModal()}
 window.sfChartSuggest={open:open,cands:cands,check:check};
 var did=false;
 var iv=window.sfPoll(function(){
  var s=window.sfAIStudio;
  if(s&&!did){did=true;s.tools.push({k:'cg',g:'Create',t:'AI Chart Suggester',d:'Turns tables and number-heavy slides into editable graphs, using only the numbers on the slide.',f:function(){open()}})}
  var c=document.getElementById('sfsbbtn')||document.getElementById('sfstudiobtn');
  if(c&&!document.getElementById('sfcgbtn')){var b=document.createElement('button');b.className='btn';b.id='sfcgbtn';b.setAttribute('role','menuitem');b.textContent='AI Chart Suggester';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu'),a=document.getElementById('sfaisb')||document.getElementById('sfaistudio');
  if(m&&a&&document.getElementById('sfcgbtn')&&!document.getElementById('sfaicg')){var x=document.createElement('button');x.type='button';x.id='sfaicg';x.setAttribute('role','menuitem');x.textContent='AI Chart Suggester \u2013 graphs';x.onclick=function(){m.classList.remove('on');var f=document.getElementById('sfaifab');if(f)f.setAttribute('aria-expanded','false');open()};a.after(x);if(did)clearInterval(iv)}
 },500);
}catch(e){}})();
/* Step 33 · Design Polish: checks every slide the way a designer would, on your device (no AI call, nothing is sent anywhere): low text contrast, text that is too small to read, text running off the slide, and text blocks sitting on top of each other. One tap fixes contrast and tiny text across the deck; the rest are listed with a Go button. One tap undo. */
(function(){try{
 var MINPX=14,FIXPX=16;
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rgba(c){if(!c)return null;var m=c.match(/rgba?\(([^)]+)\)/);if(m){var p=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3&&isFinite(p[3])?p[3]:1}}
  m=c.match(/color\(srgb ([^)]+)\)/);if(m){var q=m[1].split(/[ \/]+/).map(parseFloat);return{r:q[0]*255,g:q[1]*255,b:q[2]*255,a:q.length>3&&isFinite(q[3])?q[3]:1}}return null}
 function lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)}
 function ratio(a,b){var x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return(hi+0.05)/(lo+0.05)}
 function blend(f,b){var a=f.a;return{r:f.r*a+b.r*(1-a),g:f.g*a+b.g*(1-a),b:f.b*a+b.b*(1-a),a:1}}
 function bgOf(el,root){
  /* returns a list of possible background colours behind el (several for gradients) */
  for(var n=el;n;n=n.parentElement){var cs=getComputedStyle(n),bi=cs.backgroundImage,c=rgba(cs.backgroundColor);
   if(bi&&bi!=='none'){var g=(bi.match(/rgba?\([^)]+\)/g)||[]).map(rgba).filter(Boolean).filter(function(x){return x.a>=.5});if(g.length)return g;return null}
   if(c&&c.a>=.5)return[{r:c.r,g:c.g,b:c.b,a:1}];
   if(n===root)break}
  return[{r:255,g:255,b:255,a:1}]}
 function opac(el,root){var o=1;for(var n=el;n;n=n.parentElement){o*=parseFloat(getComputedStyle(n).opacity)||0;if(n===root)break}return o}
 function ownText(el){for(var i=0;i<el.childNodes.length;i++){var c=el.childNodes[i];if(c.nodeType===3&&c.nodeValue.replace(/\s+/g,'')!=='')return true}return false}
 function shorten(t){t=t.replace(/\s+/g,' ').trim();return t.length>28?t.slice(0,27)+'\u2026':t}
 var box=null;
 function stage(){if(!box){box=document.createElement('div');box.setAttribute('aria-hidden','true');box.style.cssText='position:fixed;left:-12000px;top:0;width:960px;height:540px;pointer-events:none;visibility:hidden';document.body.appendChild(box)}return box}
 function scanSlide(s){
  var res=[],b=stage(),at='';try{if(typeof sa==='function')at=sa(s)}catch(e){}
  b.innerHTML='<div class="slide"'+at+'>'+s.h+'</div>';
  var sl=b.firstElementChild,all=sl.querySelectorAll('*'),sr=sl.getBoundingClientRect(),texts=[];
  b.style.visibility='visible';
  for(var i=0;i<all.length&&res.length<14;i++){var el=all[i];
   if(el.closest('svg')||el.closest('.chart')||!ownText(el))continue;
   var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;
   var r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;
   var name=shorten(el.textContent||''),fs=parseFloat(cs.fontSize)||0,fw=parseInt(cs.fontWeight)||400;
   texts.push({el:el,r:r,name:name,i:i});
   /* contrast */
   var fg=rgba(cs.color),bgs=bgOf(el,sl);
   if(fg&&bgs){fg.a=(fg.a===undefined?1:fg.a)*opac(el,sl);
    var worst=21,bestW=null;bgs.forEach(function(g){var f=blend(fg,g),q=ratio(f,g);if(q<worst)worst=q});
    var large=fs>=24||(fs>=18.66&&fw>=700),need=large?3:4.5;
    if(worst<need-0.05){
     var dark={r:17,g:17,b:17,a:1},light={r:255,g:255,b:255,a:1},wd=21,wl=21;
     bgs.forEach(function(g){wd=Math.min(wd,ratio(dark,g));wl=Math.min(wl,ratio(light,g))});
     var col=wd>=wl?'#111111':'#ffffff',got=Math.max(wd,wl);
     res.push({k:'contrast',i:i,name:name,msg:'Low contrast ('+worst.toFixed(1)+':1, needs '+need+':1)',fix:got>=need-0.05||got>worst?{prop:'color',val:col}:null})}}
   /* small text */
   if(fs>0&&fs<MINPX)res.push({k:'small',i:i,name:name,msg:'Text is only '+Math.round(fs)+'px',fix:{prop:'font-size',val:FIXPX+'px'}});
   /* off slide */
   if(r.right>sr.right+2||r.bottom>sr.bottom+2||r.left<sr.left-2||r.top<sr.top-2)res.push({k:'off',i:i,name:name,msg:'Runs off the edge of the slide',fix:null})}
  /* overlapping text blocks (neither inside the other) */
  for(var a=0;a<texts.length&&res.length<18;a++)for(var c=a+1;c<texts.length;c++){var A=texts[a],B=texts[c];
   if(A.el.contains(B.el)||B.el.contains(A.el))continue;
   var ox=Math.min(A.r.right,B.r.right)-Math.max(A.r.left,B.r.left),oy=Math.min(A.r.bottom,B.r.bottom)-Math.max(A.r.top,B.r.top);
   if(ox<=4||oy<=4)continue;var sm=Math.min(A.r.width*A.r.height,B.r.width*B.r.height);
   if(sm>0&&ox*oy/sm>.3){res.push({k:'overlap',i:A.i,name:A.name+' / '+B.name,msg:'Two text blocks overlap',fix:null});break}}
  var n=all.length;b.style.visibility='hidden';b.innerHTML='';return{issues:res,count:n}}
 function scanAll(done,prog){
  var out=[],i=0;
  (function step(){var t=Date.now();
   while(i<deck.slides.length&&Date.now()-t<40){var s=deck.slides[i];if(!s.hide){try{var r=scanSlide(s);if(r.issues.length)out.push({si:i,count:r.count,issues:r.issues})}catch(e){}}i++}
   if(prog)prog(i);
   if(i<deck.slides.length)setTimeout(step,0);else done(out)})()}
 function applyFixes(list){
  var fixed=0,prev=deck.slides.map(function(s){return s.h});
  list.forEach(function(g){var s=deck.slides[g.si];if(!s)return;var fx=g.issues.filter(function(x){return x.fix});if(!fx.length)return;
   var d=document.createElement('div');d.innerHTML=s.h;var els=d.querySelectorAll('*');if(els.length!==g.count)return;
   fx.forEach(function(x){var el=els[x.i];if(!el)return;if(x.fix.prop==='color')el.style.setProperty('color',x.fix.val,'important');else el.style.setProperty(x.fix.prop,x.fix.val);fixed++});
   s.h=d.innerHTML});
  return{fixed:fixed,prev:prev}}
 var pill=null,ptm=0;
 function toast(msg,fn){if(!pill){pill=document.createElement('div');pill.setAttribute('role','status');pill.style.cssText='position:fixed;left:10px;bottom:calc(258px + env(safe-area-inset-bottom,0px));z-index:99993;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:99px;background:var(--ub,#fff);color:var(--uf,#161a26);border:1px solid var(--ul,#d5dae6);font:12px system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.25);max-width:92vw';document.body.appendChild(pill)}
  pill.innerHTML='';var s=document.createElement('span');s.textContent=msg;pill.appendChild(s);
  if(fn){var b=document.createElement('button');b.className='btn';b.textContent='Undo';b.style.padding='2px 10px';b.onclick=function(){fn();pill.style.display='none'};pill.appendChild(b)}
  pill.style.display='flex';clearTimeout(ptm);ptm=setTimeout(function(){pill.style.display='none'},15000)}
 var LAB={contrast:'Contrast',small:'Small text',off:'Off the slide',overlap:'Overlap'};
 function open(){
  try{if(typeof _fc==='function')_fc()}catch(e){}
  var dlg=document.createElement('dialog');dlg.className='sfx';dlg.id='sfpolish';
  dlg.innerHTML='<h3>Design Polish</h3><p style="margin:0 0 8px;opacity:.8">Checks contrast, tiny text, text off the slide and overlapping text. It runs on your device and sends nothing anywhere.</p><p class="dp-m" style="margin:0;min-height:1.4em;font-size:13px">Checking\u2026</p><div class="dp-l" style="overflow:auto;max-height:46vh;margin-top:6px"></div><div style="text-align:right;margin-top:10px"><button class="btn dp-f" style="display:none">Fix contrast &amp; tiny text</button> <button class="btn dp-r">Check again</button> <button class="btn dp-x">Close</button></div>';
  var tx=dlg.querySelector('.dp-m'),L=dlg.querySelector('.dp-l'),F=dlg.querySelector('.dp-f'),R=dlg.querySelector('.dp-r'),found=[],gone=false;
  dlg.querySelector('.dp-x').onclick=function(){gone=true;dlg.close()};dlg.onclose=function(){gone=true;dlg.remove()};
  function show(out){
   found=out;L.innerHTML='';var tot={contrast:0,small:0,off:0,overlap:0},fx=0;
   out.forEach(function(g){g.issues.forEach(function(x){tot[x.k]++;if(x.fix)fx++})});
   var n=tot.contrast+tot.small+tot.off+tot.overlap;
   if(!n){tx.textContent='All '+deck.slides.length+' slides look good: no contrast, size, overflow or overlap problems found.';F.style.display='none';return}
   tx.textContent=n+' issue'+(n===1?'':'s')+' on '+out.length+' slide'+(out.length===1?'':'s')+'. '+fx+' can be fixed automatically.';
   F.style.display=fx?'':'none';
   out.forEach(function(g){var h=document.createElement('div');h.style.cssText='display:flex;align-items:center;gap:8px;margin:8px 0 2px';
    var go1=document.createElement('button');go1.className='btn';go1.textContent='Go';go1.style.padding='2px 10px';go1.onclick=function(){dlg.close();try{go(g.si)}catch(e){}};
    var b=document.createElement('b');b.textContent='Slide '+(g.si+1);h.append(b,go1);L.appendChild(h);
    g.issues.forEach(function(x){var p=document.createElement('div');p.style.cssText='font-size:13px;margin:2px 0 2px 6px';p.innerHTML='<small style="opacity:.7">'+esc(LAB[x.k])+'</small> \u00b7 '+esc(x.msg)+(x.name?' <small style="opacity:.7">\u2014 '+esc(x.name)+'</small>':'')+(x.fix?'':'');L.appendChild(p)})})}
  function run(){L.innerHTML='';F.style.display='none';R.disabled=true;tx.textContent='Checking '+deck.slides.length+' slides\u2026';
   scanAll(function(out){R.disabled=false;if(gone)return;show(out)},function(i){if(!gone)tx.textContent='Checking slide '+Math.min(i+1,deck.slides.length)+' of '+deck.slides.length+'\u2026'})}
  R.onclick=run;
  F.onclick=function(){var here=cur,r=applyFixes(found);if(!r.fixed){tx.textContent='Nothing could be fixed automatically.';return}
   try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}
   dlg.close();toast('Fixed '+r.fixed+' thing'+(r.fixed===1?'':'s')+'. Use Design Polish again to check.',function(){r.prev.forEach(function(h,i){if(deck.slides[i])deck.slides[i].h=h});try{render();go(Math.min(here,deck.slides.length-1))}catch(e){}})};
  document.body.appendChild(dlg);dlg.showModal();run()}
 window.sfPolish={open:open,scan:scanSlide,scanAll:scanAll,fix:applyFixes};
 var did=false;
 var iv=window.sfPoll(function(){
  var s=window.sfAIStudio;
  if(s&&!did){did=true;s.tools.push({k:'dp',g:'Review',t:'Design Polish',d:'Checks contrast, tiny text, overflow and overlaps on every slide and fixes the easy ones. Runs on your device.',f:function(){open()}})}
  var c=document.getElementById('sfcgbtn')||document.getElementById('sfsbbtn')||document.getElementById('sfstudiobtn');
  if(c&&!document.getElementById('sfdpbtn')){var b=document.createElement('button');b.className='btn';b.id='sfdpbtn';b.setAttribute('role','menuitem');b.textContent='Design Polish';b.onclick=open;c.after(b)}
  var m=document.getElementById('sfaimenu'),a=document.getElementById('sfaicg')||document.getElementById('sfaisb')||document.getElementById('sfaistudio');
  if(m&&a&&document.getElementById('sfdpbtn')&&!document.getElementById('sfaidp')){var x=document.createElement('button');x.type='button';x.id='sfaidp';x.setAttribute('role','menuitem');x.textContent='Design Polish \u2013 contrast & size';x.onclick=function(){m.classList.remove('on');var f=document.getElementById('sfaifab');if(f)f.setAttribute('aria-expanded','false');open()};a.after(x);if(did)clearInterval(iv)}
 },500);
}catch(e){}})();
;
/* JS#214 (L24473-24488) */
(function(){try{
 function up(){var m=document.getElementById('sfaimenu'),f=document.getElementById('sfaifab');if(!m||!f||m._sfsc)return;m._sfsc=1;
  var h=document.createElement('div');h.className='sfaihd';h.setAttribute('aria-hidden','true');
  function cnt(){return m.querySelectorAll('button').length}
  function lab(){h.textContent=cnt()+' AI tools \u00b7 scroll'}
  m.insertBefore(h,m.firstChild);lab();
  f.addEventListener('click',function(){setTimeout(function(){if(m.classList.contains('on')){m.style.scrollBehavior='auto';m.scrollTop=0;m.style.scrollBehavior='';lab()}},0)});
  m.addEventListener('keydown',function(e){var b=[].slice.call(m.querySelectorAll('button')),i=b.indexOf(document.activeElement);
   if(e.key==='ArrowDown'){e.preventDefault();(b[i+1]||b[0]).focus()}else if(e.key==='ArrowUp'){e.preventDefault();(b[i-1]||b[b.length-1]).focus()}else if(e.key==='Home'){e.preventDefault();b[0]&&b[0].focus()}else if(e.key==='End'){e.preventDefault();b.length&&b[b.length-1].focus()}});
  f.addEventListener('click',function(){setTimeout(function(){if(m.classList.contains('on')&&e_isKey){var b=m.querySelector('button');b&&b.focus()}},0)});
 }
 var e_isKey=false;document.addEventListener('keydown',function(){e_isKey=true},true);document.addEventListener('pointerdown',function(){e_isKey=false},true);
 var n=0,iv=setInterval(function(){up();if((document.getElementById('sfaimenu')&&document.getElementById('sfaimenu')._sfsc)||++n>40)clearInterval(iv)},250);
}catch(e){}})();
