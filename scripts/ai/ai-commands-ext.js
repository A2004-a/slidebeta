;
/* JS#071 (L14317-14377) */
(()=>{
const X=window.sfX,chi=document.querySelector('#chi'),chn=document.querySelector('#chn');
if(!X||!chi||!chn||window.sfNL3)return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c),N=()=>deck.slides.length;
const nums=s=>{const o=[];String(s).replace(/(\d+)\s*(?:-|to|through)\s*(\d+)|(\d+)/g,(m,a,b,c)=>{if(c)o.push(+c);else for(let i=+a;i<=Math.min(+b,+a+60);i++)o.push(i);return m});return o};
/* normalise casual wording: s4, sl 4, pg 4, page 4, #4, first/last/this/next slide */
function norm(t){let s=' '+t.trim()+' ';
 s=s.replace(/\b(?:i want you to|i want to|i would like to|i'd like to|please|pls|can you|could you|would you|kindly)\b\s*/gi,'')
  .replace(/\b(added|inserted|created|made|put)\b/gi,m=>({added:'add',inserted:'insert',created:'create',made:'make',put:'put'}[m.toLowerCase()]))
  .replace(/\b(?:slides?|pages?|pgs?|sl|s|pp|#)\.?\s?(\d+)\b/gi,'slide $1')
  .replace(/\bpages\b/gi,'slides').replace(/\bpage\b/gi,'slide')
  .replace(/\b(?:the )?first slide\b/gi,'slide 1').replace(/\b(?:the )?(?:last|final) slide\b/gi,'slide '+N())
  .replace(/\b(?:this|current) slide\b/gi,'slide '+(cur+1)).replace(/\bnext slide\b/gi,'slide '+Math.min(N(),cur+2)).replace(/\bprevious slide\b/gi,'slide '+Math.max(1,cur));
 for(let k=0;k<3;k++)s=s.replace(/slide (\d+)(\s*(?:,|and|&|-|to|through)\s*)slide (\d+)/gi,'slide $1$2$3');
 s=s.replace(/slide (\d+)(\s*(?:,|and|&)\s*\d+)+/gi,m=>'slides '+m.slice(6)).replace(/slide (\d+\s*(?:-|to|through)\s*\d+)/gi,'slides $1');
 return s.replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'')}
const Q='["\u201c\u2018\']?([^"\u201d\u2019\']+?)["\u201d\u2019\']?';
const at=a=>a==null||a===''?undefined:Math.min(+a,N());
const scope=(s)=>{if(!s)return{};if(/all|every/i.test(s))return{index:'all'};const n=nums(s);return n.length?{indices:n}:{}};
const C='(#[0-9a-f]{3,8}|[a-z]+(?: [a-z]+)?)',cc=v=>v?v.replace(/\s+/g,''):v;
const SC='(?:\\s+(?:on|in|of|for)\\s+(slides? \\d[\\d\\s,and&to-]*|all slides|every slide))?';
const R=[
 [/^(?:add|insert|create|make|put|new)\s+(?:in\s+)?(?:a |an |one )?(?:new )?(?:blank |empty )(?:slide|one)(?:\s+(?:after|below|following|behind|under)\s+slide (\d+)|\s+before\s+slide (\d+)|\s+(at the end|at end|last|at the back))?$/i,m=>m[2]?[{type:'add_blank_slide',after:+m[2]-1||0,_b:+m[2]}]:[{type:'add_blank_slide',after:m[3]?N():at(m[1])}],1],
 [/^(?:add|insert|create|make|put|new)\s+(?:a |an |one )?new slide(?:\s+(?:after|below|following)\s+slide (\d+)|\s+(at the end|at end|last))?$/i,m=>[{type:'add_blank_slide',after:m[2]?N():at(m[1])}],1],
 [new RegExp('^(?:add|insert|create|make)\\s+(?:a |an )?(?:new )?slide\\s+(?:called|titled|named|about|with (?:the )?title|on)\\s+'+Q+'(?:\\s+with\\s+(?:bullets?|points?|items?)\\s*:?\\s*(.+?))?(?:\\s+(?:after|below)\\s+slide (\\d+))?$','i'),m=>[{type:'add_text_slide',title:m[1],bullets:m[2]||'',after:at(m[3])}],1],
 [new RegExp('^(?:add|insert|create|make)\\s+(?:a |an )?(?:section )?(?:divider|section break|section slide|section header)\\s*(?:called|titled|named|for|:)?\\s*'+Q+'?(?:\\s+(?:after|below)\\s+slide (\\d+))?$','i'),m=>[{type:'add_divider_slide',title:(m[1]||'Section').trim(),after:at(m[2])}],1],
 [new RegExp('^(?:set|make|change|paint|turn)\\s+(?:the )?(?:slide )?(?:background|bg)'+SC+'\\s+(?:to |as |into )?(?:colou?r )?'+C+'$','i'),m=>[{type:'set_background',color:cc(m[2]),...scope(m[1])}],1],
 [new RegExp('^(?:set|make|change)\\s+(?:the )?text colou?r'+SC+'\\s+(?:to |as )?'+C+'$','i'),m=>[{type:'set_text_color',color:cc(m[2]),...scope(m[1])}],1],
 [/^(?:(left|center|centre|right)[- ]?align|align|move|put)\s+(?:all |the )?(?:slide )?(?:titles|headings)\s*(?:to the |to )?(left|center|centre|right)?$/i,m=>[{type:'align_titles',align:(m[1]||m[2]||'left').replace('centre','center').toLowerCase()}],1],
 [/^(?:center|centre)\s+(?:all |the )?(?:slide )?(?:titles|headings)$/i,()=>[{type:'align_titles',align:'center'}],1],
 [new RegExp('^bold\\s+(?:the )?(?:word )?'+Q+SC+'$','i'),m=>[{type:'bold_word',word:m[1],...scope(m[2])}],1],
 [new RegExp('^highlight\\s+(?:the )?(?:word )?'+Q+'(?:\\s+in\\s+'+C+')?'+SC+'$','i'),m=>[{type:'highlight_word',word:m[1],color:cc(m[2]),...scope(m[3])}],1],
 [/^(?:remove|clear|delete) (?:all )?(?:the )?(?:highlights?|bolding)$/i,()=>[{type:'remove_highlights'}],1],
 [new RegExp('^(?:add|put|place)\\s+(?:a )?watermark(?: saying| that says| of| with)?\\s+'+Q+'$','i'),m=>[{type:'add_watermark',text:m[1]}],1],
 [/^(?:remove|delete|clear) (?:the |all )?watermarks?$/i,()=>[{type:'remove_watermark'}],1],
 [/^(?:remove|delete|get rid of) (?:the |all )?(?:duplicate|repeated|copy) slides$/i,()=>[{type:'dedupe_slides'}],1],
 [/^(?:find|show|are there any|any) (?:the )?(?:duplicates?|duplicate slides|repeated slides)$/i,()=>[{type:'find_duplicates'}]],
 [/^(?:list|show|find|give me|what are)(?: me)?(?: all| the)?\s+(links|urls|emails|numbers|figures|stats|images|pictures|photos|hidden slides|locked slides|labels|labelled slides|bookmarks|to-?dos|typos|placeholders|placeholder text|long titles|too long titles)$/i,m=>{const k=m[1].toLowerCase(),T={links:'list_links',urls:'list_links',emails:'list_links',numbers:'list_numbers',figures:'list_numbers',stats:'list_numbers',images:'list_images',pictures:'list_images',photos:'list_images','hidden slides':'list_hidden','locked slides':'list_locked',labels:'list_labels','labelled slides':'list_labels',bookmarks:'list_bookmarks',todos:'list_todos','to-dos':'list_todos',typos:'find_typos',placeholders:'find_placeholders','placeholder text':'find_placeholders','long titles':'long_titles','too long titles':'long_titles'};return[{type:T[k]}]}],
 [/^(?:fix|correct|clean up) (?:the |all )?(?:typos|spelling mistakes|spelling)$/i,()=>[{type:'fix_typos'}],1],
 [/^(?:spell ?check|check (?:the )?spelling|find typos)$/i,()=>[{type:'find_typos'}]],
 [/^(?:review|open|show)(?: me)?(?: the| my)? (?:spelling|typos|spell ?check)(?: review| mistakes| suggestions)?$/i,()=>[{type:'review_spelling'}]],
 [/^(?:sentence[- ]case|use sentence case (?:for|on)) (?:all |the )?(?:titles|headings)$/i,()=>[{type:'sentence_case_titles'}],1],
 [/^(?:remove|strip) (?:the )?(?:full stops|periods|trailing periods) (?:from|on) (?:all |the )?(?:titles|headings)$/i,()=>[{type:'strip_title_periods'}],1],
 [/^bookmark slide (\d+)$/i,m=>[{type:'toggle_bookmark',index:+m[1]}],1],
 [/^(?:label|mark|tag|colou?r) slides? (\d+)\s*(?:-|to|through)\s*(\d+)\s+(?:as )?(red|orange|yellow|green|blue|purple|none)$/i,m=>[{type:'label_range',from:+m[1],to:+m[2],color:m[3]}],1],
 [/^(?:random slide|pick a random slide|surprise me)$/i,()=>[{type:'random_slide'}]],
 [/^(?:add|create|make)\s+(?:a )?(?:to-?do|task|reminder)\s+(?:on|for|to)\s+slide (\d+)\s*[:\-]?\s*(.+)$/i,m=>[{type:'add_todo',index:+m[1],text:m[2]}],1],
 [/^(?:set|change) (?:the )?(author|audience|date|company|topic|presenter) (?:to|as|is)\s+(.+)$/i,m=>[{type:'set_meta',key:m[1].toLowerCase(),value:m[2]}],1],
 [/^(?:move|convert|turn) (?:the )?notes (?:into|to) comments$/i,()=>[{type:'notes_to_comments'}],1],
 [/^(?:move|convert|turn) (?:the )?comments (?:into|to) notes$/i,()=>[{type:'comments_to_notes'}],1]
];
function own(t){for(const[re,fn,ch]of R){const m=re.exec(t);if(!m)continue;const out=[];for(const a of fn(m)){const b=a._b;delete a._b;out.push(X.run(a));if(b===1)out.push(X.run({type:'move_slide',from:2,to:1}));else if(b>1)out.push(X.run({type:'move_slide',from:b,to:b-1<1?1:b}))}
 say(out.filter(Boolean).join('\n')||'Done',ch?[['↶ Undo',()=>X.run({type:'undo_last'})]]:undefined);return true}return false}
function tryNL(raw){const t=norm(raw);return(t!==raw&&((window.sfNL&&window.sfNL(t))||(window.sfNL2&&window.sfNL2(t))))||own(t)}
window.sfNL3=tryNL;
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||!tryNL(t))return;e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'))};
document.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
})();
;
/* JS#072 (L14378-14428) */
(()=>{
const X=window.sfX,chi=document.querySelector('#chi'),chn=document.querySelector('#chn');
if(!X||X.names.includes('add_smartart'))return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c),N=()=>deck.slides.length;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>i%2?'var(--ac2)':'var(--ac)',W=816,H=340;
const DEF={process:['Plan','Build','Test','Launch'],cycle:['Plan','Do','Check','Act'],hierarchy:['Leadership','Product','Engineering','Marketing'],pyramid:['Vision','Strategy','Tactics','Operations'],funnel:['Awareness','Interest','Decision','Purchase'],venn:['Skills','Passion','Market'],timeline:['2023','2024','2025','2026'],matrix:['Quick wins','Big bets','Fill-ins','Avoid'],list:['Fast','Simple','Secure'],steps:['Start','Grow','Scale','Lead']};
const TT={process:'Our process',cycle:'The cycle',hierarchy:'Structure',pyramid:'Priorities',funnel:'The funnel',venn:'Where it overlaps',timeline:'Timeline',matrix:'Priority matrix',list:'Key points',steps:'Growth steps'};
const box=(x,y,w,h,t,extra='')=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;color:#fff;${extra}">${esc(t)}</div>`;
const G={
 process:it=>{const n=it.length,f=Math.max(16,26-n*1.6);return`<div style="display:flex;align-items:center;height:${H}px;margin:0 -10px">${it.map((t,i)=>`<div style="flex:1;margin:0 -6px;min-height:130px;clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%,12% 50%);background:${col(i)};color:#fff;font-weight:700;font-size:${f}px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 ${n>4?26:34}px">${esc(t)}</div>`).join('')}</div>`},
 cycle:it=>{const n=it.length,cx=W/2,cy=H/2,rx=290,ry=118,w=190,h=62;return`<div style="position:relative;height:${H}px"><div style="position:absolute;left:${cx-rx}px;top:${cy-ry}px;width:${rx*2}px;height:${ry*2}px;border:5px dashed var(--cd);border-radius:50%"></div>${it.map((t,i)=>{const a=(-90+360*i/n)*Math.PI/180;return box(Math.round(cx+rx*Math.cos(a)-w/2),Math.round(cy+ry*Math.sin(a)-h/2),w,h,t,`border-radius:31px;background:${col(i)};font-size:22px;z-index:1`)}).join('')}</div>`},
 hierarchy:it=>{const ch=it.slice(1,6),k=ch.length,g=16,w=Math.min(190,(W-(k-1)*g)/Math.max(k,1)),tot=k*w+(k-1)*g,x0=(W-tot)/2,ln='position:absolute;background:var(--ac);';let o=box(W/2-140,10,280,72,it[0],`border-radius:12px;background:var(--ac);font-size:26px`);
  if(k){o+=`<div style="${ln}left:${W/2-2}px;top:82px;width:4px;height:44px"></div>`;const c=i=>x0+i*(w+g)+w/2;o+=`<div style="${ln}left:${c(0)}px;top:124px;width:${c(k-1)-c(0)+4}px;height:4px"></div>`;ch.forEach((t,i)=>{o+=`<div style="${ln}left:${c(i)}px;top:124px;width:4px;height:36px"></div>`+box(x0+i*(w+g),158,w,84,t,`border-radius:12px;background:var(--ac2);font-size:${k>3?20:23}px;padding:0 8px;box-sizing:border-box`)})}return`<div style="position:relative;height:${H}px">${o}</div>`},
 pyramid:it=>{const n=it.length,h=Math.min(74,(H-4*n)/n),f=i=>(i+.7)/(n+.7)*50;return`<div style="position:relative;height:${H}px;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:center">${it.map((t,i)=>`<div style="width:760px;height:${h}px;clip-path:polygon(${50-f(i)}% 0,${50+f(i)}% 0,${50+f(i+1)}% 100%,${50-f(i+1)}% 100%);background:${col(i)};color:#fff;font-weight:700;font-size:${n>4?19:23}px;display:flex;align-items:center;justify-content:center">${esc(t)}</div>`).join('')}</div>`},
 funnel:it=>{const n=it.length,h=Math.min(68,(H-8*n)/n);return`<div style="height:${H}px;display:flex;flex-direction:column;justify-content:center;gap:8px">${it.map((t,i)=>`<div style="width:${100-i*(56/Math.max(n-1,1))}%;height:${h}px;margin:0 auto;border-radius:10px;background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff;font-weight:700;font-size:23px;display:flex;align-items:center;justify-content:center">${esc(t)}</div>`).join('')}</div>`},
 venn:it=>{const three=it.length>2,d=three?220:250,P=three?[[W/2-95,120],[W/2+95,120],[W/2,215]]:[[W/2-90,H/2],[W/2+90,H/2]],L=three?[[-60,-45],[60,-45],[0,55]]:[[-70,0],[70,0]];return`<div style="position:relative;height:${H}px">`+P.map((p,i)=>`<div style="position:absolute;left:${p[0]-d/2}px;top:${p[1]-d/2}px;width:${d}px;height:${d}px;border-radius:50%;background:${col(i)};opacity:.72"></div>`).join('')+P.map((p,i)=>box(p[0]+L[i][0]-60,p[1]+L[i][1]-20,120,40,it[i]||'',`font-size:21px;z-index:1`)).join('')+`</div>`},
 timeline:it=>{const n=it.length,s=W/n;return`<div style="position:relative;height:${H}px"><div style="position:absolute;left:0;right:0;top:${H/2-3}px;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--ac),var(--ac2))"></div>${it.map((t,i)=>{const x=s*i+s/2,w=Math.min(190,s-8),up=i%2===0;return`<div style="position:absolute;left:${x-12}px;top:${H/2-12}px;width:24px;height:24px;border-radius:50%;background:${col(i)};border:4px solid var(--fg)"></div>`+`<div style="position:absolute;left:${x-w/2}px;top:${up?H/2-112:H/2+30}px;width:${w}px;height:82px;display:flex;align-items:${up?'flex-end':'flex-start'};justify-content:center;text-align:center;font-weight:700;font-size:22px">${esc(t)}</div>`}).join('')}</div>`},
 matrix:it=>{const q=[0,1,2,3].map(i=>it[i]||'');return`<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;height:${H}px">${q.map((t,i)=>`<div style="border-radius:14px;background:var(--cd);border-left:8px solid ${col(i)};display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:26px;padding:12px">${esc(t)}</div>`).join('')}</div>`},
 list:it=>{const n=it.length,c=Math.min(3,n);return`<div style="display:grid;grid-template-columns:repeat(${c},1fr);gap:20px;align-content:center;height:${H}px">${it.map((t,i)=>`<div style="background:var(--cd);border-top:6px solid ${col(i)};border-radius:12px;padding:20px;text-align:center"><div style="width:52px;height:52px;border-radius:50%;background:${col(i)};color:#fff;font:700 26px/52px Georgia,serif;margin:0 auto 12px">${i+1}</div><div style="font-weight:700;font-size:24px">${esc(t)}</div></div>`).join('')}</div>`},
 steps:it=>{const n=it.length;return`<div style="display:flex;align-items:flex-end;gap:10px;height:${H}px">${it.map((t,i)=>`<div style="flex:1;height:${Math.round(90+(H-110)*i/Math.max(n-1,1))}px;border-radius:10px 10px 0 0;background:${col(i)};color:#fff;font-weight:700;font-size:23px;text-align:center;padding-top:14px">${esc(t)}</div>`).join('')}</div>`}
};
const KIND=Object.keys(G),parseItems=v=>(Array.isArray(v)?v:String(v||'').split(/[;\n]|\s*(?:->|→|,|\band\b)\s*/i)).map(x=>String(x).trim().replace(/^["'\u201c]|["'\u201d]$/g,'')).filter(Boolean);
X.smartartKinds=KIND;
const A={add_smartart:a=>{let k=String(a.kind||'process').toLowerCase();k=({circular:'cycle',loop:'cycle',org:'hierarchy','org chart':'hierarchy',tree:'hierarchy',grid:'matrix','2x2':'matrix',stairs:'steps',staircase:'steps',flow:'process',chevron:'process',bullets:'list',cards:'list'})[k]||k;if(!G[k])return'SmartArt kinds: '+KIND.join(', ');
  let it=parseItems(a.items);if(!it.length)it=DEF[k];it=it.slice(0,k==='venn'?3:k==='matrix'?4:k==='hierarchy'?6:k==='timeline'||k==='process'?6:7);
  const html=`<div class="s"><h2>${esc(a.title||TT[k])}</h2>${G[k](it)}</div>`;let pos,note='';
  if(a.at!=null&&a.at!==''){const p=+a.at;if(p>N()){pos=N();note=` (the deck only has ${N()} slides, so it went at the end as slide ${N()+1})`}else pos=Math.max(0,p-1)}
  else if(a.after!=null&&a.after!==''){pos=Math.min(+a.after,N())}else pos=cur+1;
  deck.slides.splice(pos,0,{h:html});cur=pos;render();return`Added a ${k} SmartArt with ${it.length} item${it.length===1?'':'s'} as slide ${pos+1}${note}. Click any text to edit it.`}};
const oh=X.has,or=X.run;X.has=t=>t==='add_smartart'||oh(t);X.run=a=>a.type==='add_smartart'?(()=>{try{return A.add_smartart(a)}catch(e){return'Could not add SmartArt: '+e.message}})():or(a);
X.names.push('add_smartart');X.doc+=' - add_smartart{kind:process|cycle|hierarchy|pyramid|funnel|venn|timeline|matrix|list|steps,items:[..],title optional,at:position optional,after optional}';
const dlg=document.querySelector('#sfxdlg');
if(dlg)new MutationObserver(()=>{const h=dlg.querySelector('h3');if(!h||!/Assistant actions/.test(h.textContent)||dlg.querySelector('#sfx5'))return;const r=[...dlg.querySelectorAll('.rw')].pop(),d=document.createElement('div');d.id='sfx5';d.innerHTML='<h4 style="margin:12px 0 4px;font-size:12px;opacity:.6;text-transform:uppercase">SmartArt</h4><div class="rw">'+KIND.map(k=>`<button class="btn" data-sa="${k}">${k}</button>`).join('')+'</div>';r.before(d)}).observe(dlg,{childList:true});
if(dlg)dlg.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-sa]');if(!b)return;const v=prompt('Items for the '+b.dataset.sa+' (separate with ; – leave blank for a sample)','');if(v===null)return;const p=prompt('Slide position (blank = after the current slide)','');const r=X.run({type:'add_smartart',kind:b.dataset.sa,items:v,at:p||undefined});const o=dlg.querySelector('.rw:last-child span')||dlg.querySelector('#sfxr');if(o)o.textContent=r});
/* plain English: "add a smart art at s9", "add a cycle smartart with Plan; Do; Check at slide 3" */
function tryNL(raw){let t=' '+raw.trim()+' ';t=t.replace(/\b(?:slides?|pages?|pgs?|sl|s|#)\.?\s?(\d+)\b/gi,'slide $1').replace(/\s+like (?:that|this|the (?:above|picture|image))\b.*$/i,'').replace(/[.!?\s]+$/,'').trim();
 if(!/smart\s?-?art|smart graphic/i.test(t)||!/^(?:please\s+)?(?:add|added|insert|inserted|create|created|make|made|put|build|draw|generate|new)\b/i.test(t))return false;
 let at,after;t=t.replace(/\b(?:after)\s+slide (\d+)/i,(m,n)=>{after=+n;return''}).replace(/\b(?:at|in|on|as|to|for|into)\s+slide (\d+)/i,(m,n)=>{at=+n;return''});
 let title;t=t.replace(/\b(?:called|titled|named|about)\s+(.+?)(?=\s+(?:with|of|containing|including)\b|:|$)/i,(m,x)=>{title=x.replace(/^["'\u201c]|["'\u201d]$/g,'');return''});
 let items;t=t.replace(/(?:\bwith|\bof|\bcontaining|\bincluding|:)\s*(.+)$/i,(m,x)=>{items=x;return''});
 const K={process:/process|flow|chevron|steps? in a row/,cycle:/cycle|circular|loop/,hierarchy:/hierarchy|org ?chart|tree|structure/,pyramid:/pyramid/,funnel:/funnel/,venn:/venn/,timeline:/timeline/,matrix:/matrix|2x2|grid/,steps:/staircase|stairs|growth steps|steps/,list:/\blist\b|cards/};
 let kind='process';for(const k in K)if(K[k].test(t.toLowerCase())){kind=k;break}
 say(X.run({type:'add_smartart',kind,items,title,at,after}),[['↶ Undo',()=>X.run({type:'undo_last'})]]);return true}
window.sfNL4=tryNL;
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||!tryNL(t))return;e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'))};
document.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
})();
;
/* JS#073 (L14429-14517) */
(()=>{
const X=window.sfX,chi=document.querySelector('#chi'),chn=document.querySelector('#chn');
if(!X||X.names.includes('apply_colors'))return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c),N=()=>deck.slides.length,cur_=()=>cur;
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d},esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const body=d=>d.querySelector('.s')||d.firstElementChild;
const nums=s=>{const o=[];String(s).replace(/(\d+)\s*(?:-|to|through)\s*(\d+)|(\d+)/g,(m,a,b,c)=>{if(c)o.push(+c);else for(let i=+a;i<=Math.min(+b,+a+80);i++)o.push(i);return m});return o};
const L=a=>{let v=a.indices!=null?a.indices:a.index;if(v==null||v==='')return[cur];if(v==='all')return deck.slides.map((_,i)=>i);if(typeof v==='string')v=nums(v);return(Array.isArray(v)?v:[v]).map(x=>+x-1).filter(i=>i>=0&&i<N())};
/* colours */
const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
function rgb(c){c=String(c).trim().replace(/\s+/g,'');if(!(window.CSS&&CSS.supports('color',c)))return null;cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2]]}
const hex=r=>'#'+r.map(v=>v.toString(16).padStart(2,'0')).join('');
const lum=r=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r[0])+.7152*f(r[1])+.0722*f(r[2])};
const ink=r=>lum(r)>.42?'#111111':'#ffffff';
const parseCols=v=>(Array.isArray(v)?v:String(v||'').split(/\s*(?:\+|,|\/|&|\band\b|\bthen\b|;)\s*/i)).map(x=>String(x).trim()).filter(Boolean);
/* apply a colour combination: 1st = background, 2nd = accent, 3rd = accent 2 (or gradient of all) */
function colorsFor(a){const raw=parseCols(a.colors),rs=raw.map(rgb);if(!raw.length||rs.some(r=>!r))return null;return rs}
const KEEP=['background','color','--'];
const A={
 apply_colors:a=>{const rs=colorsFor(a);if(!rs)return'Give valid colours, for example red+yellow+green';const grad=a.mode==='gradient'&&rs.length>1,bgc=grad?rs[0].map((_,k)=>Math.round(rs.reduce((t,r)=>t+r[k],0)/rs.length)):rs[0],tx=ink(bgc),H=rs.map(hex);
  const bg=grad?`linear-gradient(135deg,${H.join(',')})`:H[0];let ac,ac2;if(!grad&&rs.length>1){ac=H[1];ac2=H[2]||H[1]}else if(rs.length===1){ac=tx;ac2=tx}
  let c=0,sk=0;L(a).forEach(i=>{const s=deck.slides[i];if(s.lk){sk++;return}const d=P(s.h),b=body(d);if(!b)return;b.style.background=bg;b.style.color=tx;b.style.setProperty('--cd',`color-mix(in srgb, ${tx} 14%, transparent)`);
   if(ac){b.style.setProperty('--ac',ac);b.style.setProperty('--ac2',ac2)}else if(grad){b.style.setProperty('--ac',tx);b.style.setProperty('--ac2',tx)}
   const A1=ac||tx,A2=ac2||tx,r1=rgb(A1),r2=rgb(A2);d.querySelectorAll('[style]').forEach(e=>{if(e.style.color==='rgb(255, 255, 255)'){const bk=e.style.background||e.style.backgroundImage||'';if(/var\(--ac2\)/.test(bk)&&!/var\(--ac\)/.test(bk))e.style.color=ink(r2);else if(/var\(--ac\)/.test(bk))e.style.color=ink(r1)}});
   s.h=d.innerHTML;c++});render();return`Applied ${grad?'gradient ':''}colours ${H.join(' + ')} to ${c} slide${c===1?'':'s'}${grad?'':' (background, accent, accent 2; text picked for contrast)'}${sk?` · ${sk} locked slide${sk>1?'s':''} skipped`:''}`},
 reset_colors:a=>{let c=0;L(a).forEach(i=>{const s=deck.slides[i],d=P(s.h),b=body(d);if(!b)return;['background','color','--ac','--ac2','--cd'].forEach(p=>b.style.removeProperty(p));s.h=d.innerHTML;c++});render();return`Reset colours on ${c} slide${c===1?'':'s'} (theme colours are back)`}
};
/* layouts: rebuild a slide from its own text */
function grab(d){const b=body(d),t=b.querySelector('h1,h2'),title=t?t.textContent.trim():'';const lis=[...b.querySelectorAll('li')].map(x=>x.textContent.trim()).filter(Boolean);let it=lis;if(!it.length)it=[...b.querySelectorAll('p,h3')].map(x=>x.textContent.trim()).filter(x=>x&&x!==title);if(!it.length)it=[...b.querySelectorAll('div,span')].filter(e=>!e.children.length&&e.textContent.trim()&&e.textContent.trim()!==title&&!e.dataset.wm).map(e=>e.textContent.trim());
 const st=[];for(let k=0;k<b.style.length;k++){const n=b.style[k];if(KEEP.some(p=>n.indexOf(p)===0))st.push(n+':'+b.style.getPropertyValue(n))}return{title,it:it.slice(0,12),imgs:[...b.querySelectorAll('img')].map(i=>i.outerHTML).join(''),st:st.join(';')}}
const LAY={
 title:g=>`<div class="s">__<h1>${esc(g.title||'Title')}</h1>${g.it[0]?`<p>${esc(g.it[0])}</p>`:''}<span class="bar"></span></div>`,
 bullets:g=>`<div class="s"><h2>${esc(g.title)}</h2><ul>${g.it.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`,
 two_columns:g=>{const h=Math.ceil(g.it.length/2),c=a=>`<div class="card"><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;return`<div class="s"><h2>${esc(g.title)}</h2><div class="cols">${c(g.it.slice(0,h))}${c(g.it.slice(h))}</div></div>`},
 three_columns:g=>{const n=Math.ceil(g.it.length/3)||1,c=a=>`<div class="card"><ul style="padding-left:22px">${a.map(x=>`<li style="font-size:22px">${esc(x)}</li>`).join('')}</ul></div>`;return`<div class="s"><h2>${esc(g.title)}</h2><div class="g c3">${c(g.it.slice(0,n))}${c(g.it.slice(n,2*n))}${c(g.it.slice(2*n))}</div></div>`},
 cards:g=>`<div class="s"><h2>${esc(g.title)}</h2><div class="g c2">${g.it.slice(0,6).map(x=>`<div class="card"><p style="margin:0">${esc(x)}</p></div>`).join('')}</div></div>`,
 quote:g=>`<div class="s"><div class="q">${esc(g.it[0]||g.title)}</div>${g.it[0]?`<p style="margin-top:14px;opacity:.8">— ${esc(g.title)}</p>`:''}</div>`,
 statement:g=>`<div class="s center"><h1 style="font-size:60px">${esc(g.title||g.it[0]||'')}</h1><span class="bar"></span></div>`,
 stat:g=>{const all=[g.title,...g.it].join(' '),m=all.match(/[$€£]?\d[\d,.]*\s?(?:%|k|m|bn|x)?/i);return`<div class="s center"><div class="big">${esc(m?m[0].trim():'100%')}</div><p>${esc(g.title||g.it[0]||'')}</p></div>`},
 center:g=>`<div class="s center"><h2>${esc(g.title)}</h2>${g.it.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`,
 split:g=>`<div class="s"><div style="display:grid;grid-template-columns:1fr 1.5fr;gap:44px;align-items:center"><div><h2 style="margin:0">${esc(g.title)}</h2><span class="bar"></span></div><ul>${g.it.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`
};
const ALIAS={content:'bullets',list:'bullets',bullet:'bullets',columns:'two_columns','2_columns':'two_columns','two_column':'two_columns','3_columns':'three_columns','three_column':'three_columns',big_statement:'statement',number:'stat','big_number':'stat',centered:'center',centre:'center'};
A.set_layout=a=>{let k=String(a.layout||'').toLowerCase().replace(/[\s-]+/g,'_');k=ALIAS[k]||k;if(!LAY[k])return'Layouts: '+Object.keys(LAY).join(', ');let c=0,sk=0;
 L(a).forEach(i=>{const s=deck.slides[i];if(s.lk){sk++;return}const d=P(s.h),g=grab(d);if(!g.title&&!g.it.length)return;let h=LAY[k](g).replace('__','');const w=P(h),b=body(w);if(g.st)b.style.cssText+=';'+g.st;if(g.imgs)b.insertAdjacentHTML('beforeend',`<div style="margin-top:12px">${g.imgs}</div>`);s.h=w.innerHTML;c++});render();return`Changed ${c} slide${c===1?'':'s'} to the ${k.replace('_',' ')} layout${sk?` · ${sk} locked skipped`:''}`};
A.list_layouts=()=>'Layouts: '+Object.keys(LAY).join(', ')+' · SmartArt kinds: '+(X.smartartKinds||[]).join(', ');
A.change_smartart=a=>{const L1=L(a);if(L1.length!==1)return'Give one slide';const i=L1[0],s=deck.slides[i],d=P(s.h),b=body(d);if(!b||!b.querySelector('h2'))return'That slide has no SmartArt to change';const t=b.querySelector('h2').textContent.trim();const it=[...b.querySelectorAll('div,span')].filter(e=>!e.children.length&&e.textContent.trim()).map(e=>e.textContent.trim()).filter(x=>x!==t);
 if(!it.length)return'No SmartArt items found on that slide';const st=grab(d).st;deck.slides.splice(i,1);X.run({type:'add_smartart',kind:a.kind,items:it,title:a.title||t,at:i+1});const ns=deck.slides[cur];if(st&&ns){const w=P(ns.h),bb=body(w);bb.style.cssText+=';'+st;ns.h=w.innerHTML;render()}return`Changed slide ${i+1} to a ${a.kind} SmartArt with the same ${it.length} items`};
const SIG={apply_colors:'colors:red+yellow+green (1st background, 2nd accent, 3rd accent 2),mode:combo|gradient,indices:[..] or all or omit for this slide',reset_colors:'indices optional',set_layout:'layout:title|bullets|two_columns|three_columns|cards|quote|statement|stat|center|split,indices optional',list_layouts:'',change_smartart:'index,kind:process|cycle|hierarchy|pyramid|funnel|venn|timeline|matrix|list|steps'};
const oh=X.has,or=X.run,own=t=>Object.prototype.hasOwnProperty.call(A,t);
X.has=t=>own(t)||oh(t);X.run=a=>own(a.type)?(()=>{try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}})():or(a);
X.names=X.names.concat(Object.keys(A));X.doc+=' '+Object.keys(A).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
/* panel */
const dlg=document.querySelector('#sfxdlg'),LK=Object.keys(LAY);
if(dlg){new MutationObserver(()=>{const h=dlg.querySelector('h3');if(!h||!/Assistant actions/.test(h.textContent)||dlg.querySelector('#sfx6'))return;const r=[...dlg.querySelectorAll('.rw')].pop(),d=document.createElement('div');d.id='sfx6';d.innerHTML='<h4 style="margin:12px 0 4px;font-size:12px;opacity:.6;text-transform:uppercase">Layouts and colours</h4><div class="rw">'+LK.map(k=>`<button class="btn" data-lay="${k}">${k.replace('_',' ')}</button>`).join('')+'</div><div class="rw"><button class="btn p" data-col="combo">Colour combo…</button><button class="btn" data-col="gradient">Gradient…</button><button class="btn" data-col="reset">Reset colours</button></div>';r.before(d)}).observe(dlg,{childList:true});
 dlg.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-lay],button[data-col]');if(!b)return;const sc=prompt('Slides (for example 2, 1-4, 1,4 or all – blank = current slide)','');if(sc===null)return;const o=dlg.querySelector('#sfxr');let a;
  if(b.dataset.lay)a={type:'set_layout',layout:b.dataset.lay,indices:sc||undefined};else if(b.dataset.col==='reset')a={type:'reset_colors',indices:sc||undefined};else{const c=prompt('Colours joined with + (1st = background, 2nd = accent, 3rd = accent 2)','red+yellow+green');if(!c)return;a={type:'apply_colors',colors:c,mode:b.dataset.col,indices:sc||undefined}}
  const r=X.run(a);if(o)o.textContent=r})}
/* plain English */
function norm(t){t=' '+t.trim()+' ';t=t.replace(/\b(?:i want you to|i want to|i would like to|i'd like to|please|pls|can you|could you|would you|kindly)\b\s*/gi,'').replace(/\b(?:slides?|pages?|pgs?|sl|s|pp|#)\.?\s?(\d+)\b/gi,'slide $1').replace(/\bpages\b/gi,'slides').replace(/\bpage\b/gi,'slide').replace(/\b(?:this|current) slide\b/gi,'slide '+(cur+1)).replace(/\b(?:the )?first slide\b/gi,'slide 1').replace(/\b(?:the )?(?:last|final) slide\b/gi,'slide '+N()).replace(/\bcolou?rs?\b/gi,'color');
 for(let k=0;k<3;k++)t=t.replace(/slide (\d+)(\s*(?:,|and|&|-|to|through)\s*)slide (\d+)/gi,'slide $1$2$3');
 t=t.replace(/slide (\d+)(\s*(?:,|and|&)\s*\d+)+/gi,m=>'slides '+m.slice(6)).replace(/slide (\d+\s*(?:-|to|through)\s*\d+)/gi,'slides $1');return t.replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'')}
const TOK='[a-z#0-9]+(?: [a-z]+)?',SC='(slides? [\\d ,&and to-]+|all slides|every slide|all)';
const scope=s=>!s?{}:/all|every/i.test(s)?{indices:'all'}:{indices:nums(s)};
const LN='(title|bullets?|content|list|two columns?|2 columns?|three columns?|3 columns?|columns|cards|quote|big statement|statement|stat|big number|number|centered?|centre|split)';
const R=[
 [new RegExp('^(?:use|apply|set|give|make|change|add|put)?\\s*(?:a |the )?(?:color )?(?:combination|combo|scheme|palette|colors)(?: of| as| to| with|:)?\\s+(.+?)(?:\\s+(?:for|on|in|to|of)\\s+'+SC+')?$','i'),m=>({type:'apply_colors',colors:m[1],mode:/gradient/i.test(m[1])?'gradient':'combo',...scope(m[2])}),1],
 [new RegExp('^(?:use |apply |set |make |change )?(?:the )?(?:color )?('+TOK+'(?:\\s*(?:\\+|,|/|&)\\s*'+TOK+')+)\\s+(?:for|on|in|to|of)\\s+'+SC+'$','i'),m=>({type:'apply_colors',colors:m[1],...scope(m[2])}),1],
 [new RegExp('^(?:use |apply |set |make |change )?(?:the )?(?:color )?('+TOK+'(?:\\s*\\+\\s*'+TOK+')+)$','i'),m=>({type:'apply_colors',colors:m[1]}),1],
 [new RegExp('^(?:change|set|make|paint|turn)\\s+(?:the )?(?:slide )?(?:background|bg)(?: color)?(?:\\s+(?:for|on|of|in)\\s+'+SC+')?\\s*(?:to|as|into)?\\s*(?:a )?(?:gradient (?:of |from )?)?('+TOK+'(?:\\s*(?:\\+|,|/|&|and)\\s*'+TOK+')*?)(?:\\s+(?:for|on|in|of|to)\\s+'+SC+')?$','i'),m=>({type:parseCols(m[2]).length>1?'apply_colors':'set_background',colors:m[2],color:m[2].replace(/\s+/g,''),mode:/gradient/i.test(m[0])?'gradient':'combo',...scope(m[1]||m[3])}),1],
 [/^(?:reset|clear|remove|undo) (?:the )?(?:custom )?colors?(?: (?:on|for|of) (slides? [\d ,&and to-]+|all slides|every slide|all))?$/i,m=>({type:'reset_colors',...scope(m[1])}),1],
 [new RegExp('^(?:change|switch|set|make|turn|convert)\\s+(?:the )?(?:layout )?(?:of )?'+SC+'?\\s*(?:layout )?(?:to|into|as)\\s+(?:a |an )?'+LN+'(?: layout)?$','i'),m=>({type:'set_layout',layout:m[2],...scope(m[1])}),1],
 [new RegExp('^(?:make|turn|convert)\\s+'+SC+'\\s+(?:(?:into|to)\\s+)?(?:a |an )?'+LN+'(?: layout| slide)?$','i'),m=>({type:'set_layout',layout:m[2],...scope(m[1])}),1],
 [new RegExp('^(?:use|apply)\\s+(?:a |an |the )?'+LN+' layout\\s*(?:on|for|in|to)?\\s*'+SC+'?$','i'),m=>({type:'set_layout',layout:m[1],...scope(m[2])}),1],
 [/^(?:list|show) (?:the )?(?:layouts|smart ?art kinds|designs)$/i,()=>({type:'list_layouts'})],
 [/^(?:change|convert|turn|switch)\s+(?:the )?smart ?art(?: (?:on|of|in))?\s*(?:slide (\d+))?\s*(?:to|into|as)\s+(?:a |an )?(process|cycle|hierarchy|org chart|pyramid|funnel|venn|timeline|matrix|list|steps|staircase)(?: smart ?art)?$/i,m=>({type:'change_smartart',index:+m[1]||cur+1,kind:m[2].replace('org chart','hierarchy').replace('staircase','steps').toLowerCase()}),1],
 [/^(?:make|turn|convert)\s+slide (\d+)\s+(?:into|to)\s+(?:a |an )?(process|cycle|hierarchy|org chart|pyramid|funnel|venn|timeline|matrix|steps|staircase) smart ?art$/i,m=>({type:'change_smartart',index:+m[1],kind:m[2].replace('org chart','hierarchy').replace('staircase','steps').toLowerCase()}),1]
];
function tryNL(raw){const t=norm(raw);for(const[re,fn,ch]of R){const m=re.exec(t);if(!m)continue;const a=fn(m);
  if(a.type==='apply_colors'){const cs=parseCols(a.colors);if(!cs.length||cs.some(c=>!rgb(c)))continue}
  if(a.type==='set_background'&&!rgb(a.color))continue;
  say(X.run(a)||'Done',ch?[['↶ Undo',()=>X.run({type:'undo_last'})]]:undefined);return true}return false}
window.sfNL5=tryNL;
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||!tryNL(t))return;e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'))};
document.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
})();
;
/* JS#074 (L14518-14693) */
(()=>{
const X=window.sfX;if(!X||X.names.includes('apply_palette'))return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c),N=()=>deck.slides.length,$=s=>document.querySelector(s);
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d},body=d=>d.querySelector('.s')||d.firstElementChild;
const NAME={red:'#e5484d',orange:'#f76b15',yellow:'#f5c518',green:'#30a46c',blue:'#2d5bff',purple:'#8e4ec6',pink:'#e93d82',teal:'#12a594',navy:'#14213d',black:'#111111',white:'#ffffff',grey:'#6b7280',gray:'#6b7280',brown:'#8b5e3c',gold:'#d4a017',cyan:'#0ea5e9',lime:'#84cc16',maroon:'#7f1d1d',cream:'#fff6e0',violet:'#7c4dff',indigo:'#3f3d99'};
const PAL={'traffic light':['red','yellow','green'],sunset:['#3d1c4d','#ff9e5e','#ff5d8f'],ocean:['#0b3c5d','#4fc3f7','#b2ebf2'],forest:['#14342b','#95d5b2','#f2c14e'],candy:['#fff0f6','#e93d82','#7c4dff'],mono:['#111111','#f5f5f5','#9ca3af'],royal:['#1b1464','#ffd700','#ff6f91'],fire:['#7f1d1d','#f97316','#facc15'],mint:['#f0fdf4','#059669','#0ea5e9'],sand:['#f6ecd9','#c8553d','#2f4858']};
const nsp=c=>String(c).trim().toLowerCase().replace(/\s+/g,'');
const okc=c=>!!NAME[nsp(c)]||!!(window.CSS&&CSS.supports('color',nsp(c)));
const fix=c=>NAME[nsp(c)]||nsp(c);
function cols(v){if(Array.isArray(v))return v.map(String).map(x=>x.trim()).filter(Boolean);v=String(v||'').replace(/\bgradient\b|\bfrom\b/gi,' ').trim();
 let a=v.split(/\s*(?:\+|,|\/|&|;|\band\b|\bthen\b)\s*/i).map(x=>x.trim()).filter(Boolean);
 if(a.length===1&&/\s/.test(a[0])&&!okc(a[0])){const w=a[0].split(/\s+/);if(w.every(okc))a=w}return a}
function scopeOf(s){s=String(s==null?'':s).toLowerCase().trim();if(!s)return undefined;if(/^(all|every)/.test(s))return'all';
 const R=[...Array(N()).keys()].map(i=>i+1);if(/^odd/.test(s))return R.filter(i=>i%2);if(/^even/.test(s))return R.filter(i=>!(i%2));if(/^(this|current)/.test(s))return[cur+1];
 s=s.replace(/\b(?:slides?|pages?|pgs?|sl|pp)\.?\s*(?=\d)/g,'').replace(/\bs(?=\d)/g,'').replace(/\bto\b|through|–|—/g,'-');const o=[];
 s.replace(/(\d+)\s*-\s*(\d+)|(\d+)/g,(m,a,b,c)=>{if(c)o.push(+c);else for(let i=+a;i<=Math.min(+b,+a+200);i++)o.push(i);return m});
 return[...new Set(o)].filter(i=>i>=1&&i<=N())}
const sc=a=>{const v=a.indices!=null?a.indices:a.index;return typeof v==='string'?scopeOf(v):v};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const lst=(a)=>{const l=sc(a);return l===undefined?[cur]:l==='all'?deck.slides.map((_,i)=>i):(Array.isArray(l)?l:[l]).map(x=>+x-1).filter(i=>i>=0&&i<N())};
const ink=h=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle='#000';c.fillStyle=h;const m=c.fillStyle.match(/^#(..)(..)(..)$/);if(!m)return'#fff';const f=v=>{v=parseInt(v,16)/255;return v<=.04?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[1])+.7152*f(m[2])+.0722*f(m[3])>.42?'#111111':'#ffffff'};
const M={
 apply_palette:a=>{let n=String(a.name||'').toLowerCase().trim();if(!n||n==='random')n=pick(Object.keys(PAL));const p=PAL[n];if(!p)return'Palettes: '+Object.keys(PAL).join(', ')+', random';return n+' → '+X.run({type:'apply_colors',colors:p,mode:a.mode,indices:sc(a)})},
 list_palettes:()=>'Palettes: '+Object.keys(PAL).join(', ')+', random. Or write your own, for example red+yellow+green for s1-s4',
 color_plan:a=>{const pl=Array.isArray(a.plan)?a.plan:[];if(!pl.length)return'Give a plan like [{colors:"red+yellow+green",indices:"1"},{colors:"blue+white",indices:"2-4"}]';return pl.map(p=>X.run({type:'apply_colors',colors:p.colors,mode:p.mode,indices:sc(p)})).join('\n')},
 set_bg_style:a=>{const st=String(a.style||'gradient').toLowerCase(),cs=cols(a.colors||['#2d5bff','#00b3a4']).map(fix);if(!cs.length||cs.some(c=>!okc(c)))return'Give valid colours, for example red+yellow';const c1=cs[0],c2=cs[1]||ink(c1);
  const S={solid:c1,gradient:`linear-gradient(${+a.angle||135}deg,${cs.length>1?cs.join(','):c1+','+c1})`,radial:`radial-gradient(circle at 30% 20%,${cs.length>1?cs.join(','):c1+','+c1})`,
   stripes:`repeating-linear-gradient(45deg,${c1} 0 26px,${c2} 26px 52px)`,dots:`radial-gradient(${c2} 2.5px,transparent 3px) 0 0/30px 30px,${c1}`,
   grid:`linear-gradient(${c2} 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,${c2} 1px,transparent 1px) 0 0/40px 40px,${c1}`};
  if(!S[st])return'Styles: '+Object.keys(S).join(', ');let c=0,sk=0;
  lst(a).forEach(i=>{const s=deck.slides[i];if(s.lk){sk++;return}const d=P(s.h),b=body(d);if(!b)return;b.style.background=S[st];b.style.color=ink(c1);b.style.setProperty('--cd',`color-mix(in srgb, ${ink(c1)} 14%, transparent)`);s.h=d.innerHTML;c++});
  render();return`${st} background on ${c} slide${c===1?'':'s'}${sk?` · ${sk} locked skipped`:''}`},
 assistant_layout:a=>layout(a)
};
const SIG={apply_palette:'name:traffic light|sunset|ocean|forest|candy|mono|royal|fire|mint|sand|random,indices optional',list_palettes:'',color_plan:'plan:[{colors:"red+yellow+green",indices:"1-4"},{colors:"blue+white",indices:"5,7"}]',set_bg_style:'style:solid|gradient|radial|stripes|dots|grid,colors:red+yellow,indices optional,angle optional',assistant_layout:'dock:left|right|bottom|float,width:narrow|normal|wide|wider|narrower|number,size:small|normal|large|bigger|smaller,quickbar:true|false,chips:true|false,fullscreen:true|false,reset:true'};
const own=t=>Object.prototype.hasOwnProperty.call(M,t),or=X.run,oh=X.has;
X.has=t=>own(t)||oh(t);
X.run=a=>{if(!a)return'Nothing to run';
 if(a.type==='apply_colors'&&a.colors!=null){const cs=cols(a.colors).map(fix);if(cs.some(c=>!okc(c)))return'Give valid colours, for example red+yellow+green';a=Object.assign({},a,{colors:cs});const l=sc(a);if(typeof a.indices==='string'||typeof a.index==='string'){if(l&&l.length===0)return'No such slides (this deck has '+N()+')';a.indices=l;delete a.index}}
 else if(a.type==='set_background'&&a.color)a=Object.assign({},a,{color:fix(a.color)});
 if(own(a.type)){try{return M[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}}
 const r=or(a);if(a.type==='add_smartart'&&a.colors){return r+' · '+X.run({type:'apply_colors',colors:a.colors,indices:[cur+1]})}return r};
X.names=X.names.concat(Object.keys(M));X.doc+=' '+Object.keys(M).map(k=>`- ${k}{${SIG[k]}}`).join(' ')+' - add_smartart also accepts colors:red+yellow+green. Slides may be written as "s1", "1-4", "1,4", "odd", "even" or "all".';
/* ===== assistant panel layout ===== */
const DEF={dock:'dr',w:420,h:340,fh:520,fs:14,q:1,s:1};let C=Object.assign({},DEF);
try{Object.assign(C,JSON.parse(localStorage.getItem('sf-alay')||'{}'))}catch(e){}
const st=document.createElement('style');st.textContent=`#chat{position:relative;font-size:var(--cf,14px)}#chh{flex-wrap:wrap}#chh .btn{padding:4px 7px}
#chrz{position:absolute;top:0;bottom:0;left:-4px;width:8px;cursor:col-resize;z-index:5;touch-action:none}
main.chat.dl #chrz{left:auto;right:-4px}main.chat.db #chrz{left:0;right:0;top:-4px;bottom:auto;width:auto;height:8px;cursor:row-resize}
@media(max-width:720px){#chrz{display:none}}
@media(min-width:721px){main.chat.dr{grid-template-columns:190px minmax(0,1fr) var(--cw,360px)}
main.chat.dl{grid-template-columns:var(--cw,360px) 190px minmax(0,1fr)}main.chat.dl #chat{order:-2;border-left:0;border-right:1px solid var(--ul)}
main.chat.db{grid-template-columns:190px minmax(0,1fr);grid-template-rows:minmax(0,1fr) var(--ch,280px)}main.chat.db #chat{grid-column:1/-1;border-left:0;border-top:1px solid var(--ul)}
main.chat.df{grid-template-columns:190px minmax(0,1fr)}main.chat.df #chat{position:fixed;left:var(--fx,auto);top:var(--fy,auto);right:var(--fr,16px);bottom:var(--fb,16px);width:var(--cw,380px);height:var(--ch,520px);max-height:88vh;z-index:70;border:1px solid var(--ul);border-radius:14px;box-shadow:0 14px 48px #0006}main.chat.df #chh{cursor:move}}
body.chfull #chat{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;max-height:none!important;z-index:90;border-radius:0!important}
body.chnoq #chq>select,body.chnoq #chq>button,body.chnoq #chq>#chm{display:none}body.chnos #chs{display:none}
#sfalm{width:270px;font-size:13px;gap:8px;padding:10px}#sfalm .rw2{display:flex;flex-wrap:wrap;gap:5px;align-items:center}#sfalm b{font-size:11px;opacity:.6;text-transform:uppercase;width:100%}#sfalm .btn{padding:4px 9px;width:auto}#sfalm .btn.on{background:var(--up);color:#fff;border-color:var(--up)}#sfalm input[type=range]{flex:1}
#sfcol{width:min(470px,94vw);border:1px solid var(--ul);border-radius:14px;background:var(--ub);color:var(--uf);padding:16px;max-height:92vh;overflow:auto}#sfcol::backdrop{background:#0008}
#sfcol label{display:block;margin:8px 0 3px;font-size:12px;opacity:.75}#sfcol input:not([type=color]):not([type=checkbox]),#sfcol select{width:100%;padding:7px 9px;border:1px solid var(--ul);border-radius:8px;background:var(--ui)}
#sfcol h4{margin:14px 0 4px;font-size:12px;opacity:.6;text-transform:uppercase}#sfcol .sfr{display:flex;gap:6px;flex-wrap:wrap;align-items:flex-end}#sfcol .sfr>label{flex:1;margin:0;min-width:70px}#sfcol input[type=color]{width:100%;height:36px;border:1px solid var(--ul);border-radius:8px;padding:2px;background:var(--ui)}
#sfcol .sfp button{display:inline-flex;gap:3px;align-items:center;padding:5px 8px;font-size:12px}#sfcol .sfp i{width:14px;height:14px;border-radius:50%;border:1px solid #0003;display:inline-block}#sfcm{margin-top:10px;font-size:12.5px;min-height:18px;white-space:pre-wrap}`;
document.head.appendChild(st);
const mainEl=$('main'),chat=$('#chat');
const rz=document.createElement('div');rz.id='chrz';rz.title='Drag to resize';chat.appendChild(rz);
function paint(){mainEl.classList.remove('dr','dl','db','df');mainEl.classList.add(C.dock);mainEl.style.setProperty('--cw',C.w+'px');mainEl.style.setProperty('--ch',(C.dock==='df'?C.fh:C.h)+'px');
 document.body.style.setProperty('--cf',C.fs+'px');document.body.classList.toggle('chnoq',!C.q);document.body.classList.toggle('chnos',!C.s);
 if(C.dock!=='df'){['--fx','--fy'].forEach(p=>mainEl.style.removeProperty(p));mainEl.style.setProperty('--fr','16px');mainEl.style.setProperty('--fb','16px')}}
const save=()=>{try{localStorage.setItem('sf-alay',JSON.stringify(C))}catch(e){}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tf=v=>v===true||v==='true'||v==='on'||v==='yes'||v===1;
function layout(a){const map={right:'dr',left:'dl',bottom:'db',float:'df',floating:'df',window:'df',default:'dr'},out=[];
 if(a.reset){C=Object.assign({},DEF);document.body.classList.remove('chfull');paint();save();return'Assistant layout reset (docked on the right)'}
 const d=String(a.dock||a.position||'').toLowerCase();if(d){if(!map[d])return'Dock: right, left, bottom or float';C.dock=map[d];out.push('docked '+d)}
 if(a.width!=null){const w=String(a.width).toLowerCase(),named={narrow:300,normal:360,medium:400,wide:480,wider_:600};if(w==='wider')C.w+=70;else if(w==='narrower')C.w-=70;else if(named[w])C.w=named[w];else if(!isNaN(+w))C.w=+w;else return'Width: narrow, normal, wide, wider, narrower or a number of pixels';C.w=clamp(C.w,260,Math.min(780,innerWidth*.7));out.push('width '+C.w+'px')}
 if(a.height!=null&&!isNaN(+a.height)){if(C.dock==='df')C.fh=clamp(+a.height,300,innerHeight*.88);else C.h=clamp(+a.height,160,innerHeight*.7);out.push('height '+a.height+'px')}
 if(a.size!=null){const s=String(a.size).toLowerCase(),named={small:12,s:12,normal:14,medium:14,m:14,large:16,l:16,xl:18,huge:18};if(s==='bigger')C.fs+=1;else if(s==='smaller')C.fs-=1;else if(named[s])C.fs=named[s];else if(!isNaN(+s))C.fs=+s;else return'Size: small, normal, large, xl, bigger or smaller';C.fs=clamp(C.fs,11,20);out.push('text '+C.fs+'px')}
 if(a.quickbar!=null){C.q=tf(a.quickbar)?1:0;out.push('quick bar '+(C.q?'shown':'hidden'))}
 if(a.chips!=null){C.s=tf(a.chips)?1:0;out.push('suggestions '+(C.s?'shown':'hidden'))}
 if(a.fullscreen!=null){document.body.classList.toggle('chfull',tf(a.fullscreen));out.push('full screen '+(tf(a.fullscreen)?'on':'off'))}
 if(!out.length)return'Layout options: dock (left, right, bottom, float), width, height, size, quickbar, chips, fullscreen, reset';
 if(!mainEl.classList.contains('chat')){const b=$('#cbt');if(b)b.click()}paint();save();syncMenu();return'Assistant: '+out.join(', ')}
paint();
/* drag to resize */
rz.addEventListener('pointerdown',e=>{e.preventDefault();rz.setPointerCapture(e.pointerId);const mr=mainEl.getBoundingClientRect();
 const mv=ev=>{if(C.dock==='dr')C.w=clamp(mr.right-ev.clientX,260,Math.min(780,mr.width*.7));else if(C.dock==='dl')C.w=clamp(ev.clientX-mr.left,260,Math.min(780,mr.width*.7));else if(C.dock==='df'){const r=chat.getBoundingClientRect();C.w=clamp(r.right-ev.clientX,280,Math.min(780,innerWidth-40))}else C.h=clamp(mr.bottom-ev.clientY,160,mr.height*.7);paint()};
 const up=()=>{rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);save();syncMenu()};rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up)});
/* drag the floating window by its header */
$('#chh').addEventListener('pointerdown',e=>{if(C.dock!=='df'||e.target.closest('button')||innerWidth<721)return;const r=chat.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top;
 const mv=ev=>{mainEl.style.setProperty('--fx',clamp(ev.clientX-ox,0,innerWidth-120)+'px');mainEl.style.setProperty('--fy',clamp(ev.clientY-oy,0,innerHeight-60)+'px');mainEl.style.setProperty('--fr','auto');mainEl.style.setProperty('--fb','auto')};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
/* header buttons + layout menu */
const chg=$('#chg'),mk=(id,t,l,tx)=>{const b=document.createElement('button');b.className='btn';b.id=id;b.title=t;b.setAttribute('aria-label',t);b.textContent=l;chg.before(b);return b};
const bl=mk('sfalb','Assistant layout','▣'),bc=mk('sfcob','Colours, backgrounds, layouts and SmartArt','🎨');
const menu=document.createElement('div');menu.id='sfalm';menu.className='mp';
menu.innerHTML=`<div class="rw2"><b>Dock</b><button class="btn" data-d="right">Right</button><button class="btn" data-d="left">Left</button><button class="btn" data-d="bottom">Bottom</button><button class="btn" data-d="float">Float</button></div>
<div class="rw2"><b>Size</b><input type="range" id="sfw" min="260" max="760" step="10" aria-label="Assistant width"></div>
<div class="rw2"><b>Text</b><button class="btn" data-z="12">S</button><button class="btn" data-z="14">M</button><button class="btn" data-z="16">L</button><button class="btn" data-z="18">XL</button></div>
<div class="rw2"><b>Show</b><button class="btn" data-t="quickbar">Quick bar</button><button class="btn" data-t="chips">Suggestions</button></div>
<div class="rw2"><button class="btn" data-f="1">⛶ Full screen</button><button class="btn" data-r="1">Reset</button></div>`;
document.body.appendChild(menu);
function syncMenu(){const m={dr:'right',dl:'left',db:'bottom',df:'float'}[C.dock];menu.querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',b.dataset.d===m));menu.querySelectorAll('[data-z]').forEach(b=>b.classList.toggle('on',+b.dataset.z===C.fs));
 menu.querySelector('[data-t=quickbar]').classList.toggle('on',!!C.q);menu.querySelector('[data-t=chips]').classList.toggle('on',!!C.s);menu.querySelector('[data-f]').classList.toggle('on',document.body.classList.contains('chfull'));menu.querySelector('#sfw').value=C.w}
bl.onclick=e=>{e.stopPropagation();if(menu.classList.toggle('on')){const r=bl.getBoundingClientRect();menu.style.top=Math.min(r.bottom+6,innerHeight-330)+'px';menu.style.left=clamp(r.right-270,8,innerWidth-278)+'px';syncMenu()}};
menu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.d)X.run({type:'assistant_layout',dock:d.d});else if(d.z)X.run({type:'assistant_layout',size:d.z});else if(d.t)X.run({type:'assistant_layout',[d.t]:!(d.t==='quickbar'?C.q:C.s)});else if(d.f)X.run({type:'assistant_layout',fullscreen:!document.body.classList.contains('chfull')});else if(d.r)X.run({type:'assistant_layout',reset:true})});
menu.querySelector('#sfw').addEventListener('input',e=>{C.w=+e.target.value;paint();save()});
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&e.target!==bl)menu.classList.remove('on')});
/* ===== colours / background / layout / SmartArt dialog ===== */
const dg=document.createElement('dialog');dg.id='sfcol';
const KINDS=(X.smartartKinds||['process','cycle','hierarchy','pyramid','funnel','venn','timeline','matrix','list','steps']);
const LAYS=['title','bullets','two_columns','three_columns','cards','quote','statement','stat','center','split'];
const o=(a,f)=>a.map(x=>`<option value="${x}">${f?f(x):x}</option>`).join('');
dg.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">🎨 Colours, background and layout</b><button class="btn" data-k="close">Close</button></div>
<label>Apply to slides<input id="sfcs" placeholder="blank = this slide · s1 · s1-s4 · s1,s4 · odd · even · all" autocomplete="off"></label>
<h4>Colour combos</h4><div class="sfp rw" style="display:flex;flex-wrap:wrap;gap:5px">${Object.entries(PAL).map(([n,p])=>`<button class="btn" data-pal="${n}" title="${n}">${p.map(c=>`<i style="background:${fix(c)}"></i>`).join('')} ${n}</button>`).join('')}<button class="btn" data-pal="random">🎲 random</button></div>
<h4>Your own</h4><div class="sfr"><label>Background<input type="color" id="sfc1" value="#e5484d"></label><label>Accent<input type="color" id="sfc2" value="#f5c518"></label><label>Accent 2<input type="color" id="sfc3" value="#30a46c"></label></div>
<div class="sfr" style="margin-top:8px"><button class="btn p" data-k="combo">Apply combo</button><button class="btn" data-k="grad">Gradient</button><button class="btn" data-k="reset">Reset colours</button></div>
<h4>Background style</h4><div class="sfr"><label>Style<select id="sfbs">${o(['solid','gradient','radial','stripes','dots','grid'])}</select></label><button class="btn" data-k="bg">Apply background</button></div>
<h4>Slide layout</h4><div class="sfr"><label>Layout<select id="sfly">${o(LAYS,x=>x.replace('_',' '))}</select></label><button class="btn" data-k="lay">Apply layout</button></div>
<h4>SmartArt</h4><div class="sfr"><label>Kind<select id="sfsk">${o(KINDS)}</select></label></div><label>Items (separate with ; , blank = sample)<input id="sfsi" placeholder="Plan; Build; Test; Launch" autocomplete="off"></label>
<label style="display:flex;gap:6px;align-items:center;opacity:1"><input type="checkbox" id="sfsc"> Use the colours above</label>
<div class="sfr" style="margin-top:8px"><button class="btn p" data-k="sa">Add SmartArt slide</button><button class="btn" data-k="sc">Change this slide's SmartArt kind</button></div><div id="sfcm" aria-live="polite"></div>`;
document.body.appendChild(dg);
bc.onclick=()=>{dg.showModal()};
dg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=id=>dg.querySelector('#'+id).value,out=t=>{dg.querySelector('#sfcm').textContent=t};
 if(b.dataset.k==='close'){dg.close();return}
 const raw=g('sfcs').trim(),l=scopeOf(raw);if(raw&&(!l||(Array.isArray(l)&&!l.length))){out('No such slides. This deck has '+N()+' (try s1, s1-s3, s1,s4, odd, even or all).');return}
 const ix=l===undefined?undefined:l,cs=[g('sfc1'),g('sfc2'),g('sfc3')],k=b.dataset.k;let a;
 if(b.dataset.pal)a={type:'apply_palette',name:b.dataset.pal,indices:ix};
 else if(k==='combo')a={type:'apply_colors',colors:cs,mode:'combo',indices:ix};else if(k==='grad')a={type:'apply_colors',colors:cs,mode:'gradient',indices:ix};else if(k==='reset')a={type:'reset_colors',indices:ix};
 else if(k==='bg')a={type:'set_bg_style',style:g('sfbs'),colors:cs.slice(0,2),indices:ix};else if(k==='lay')a={type:'set_layout',layout:g('sfly'),indices:ix};
 else if(k==='sa'){const it=g('sfsi').split(/[;\n]/).map(x=>x.trim()).filter(Boolean);a={type:'add_smartart',kind:g('sfsk'),items:it.length?it:undefined};if(dg.querySelector('#sfsc').checked)a.colors=cs;if(l&&l[0]&&l!=='all')a.after=l[0]}
 else if(k==='sc')a={type:'change_smartart',kind:g('sfsk'),index:l&&l[0]?l[0]:cur+1};
 if(a)out(X.run(a)||'Done')});
/* ===== plain English ===== */
const chi=$('#chi'),chn=$('#chn');
const SCP='(?:\\d+(?:\\s*(?:-|to|through|,|&|and)\\s*(?=\\d)\\d+)*|all(?: slides)?|every slide|odd(?: slides)?|even(?: slides)?)';
const VERB=/^(?:(?:use|apply|set|give|make|change|put|add|the|a|color|combination|combo|palette|scheme|of|as|to|with)\s+)+/;
function layoutFrom(t){if(/\b(reset|default|restore)\b.*\blayout\b|\blayout\b.*\b(reset|default)\b/.test(t))return{reset:true};
 const a={};let hit=0;
 if(/\b(exit|leave|close|end|normal)\b.*full ?screen|\b(restore|shrink|minimi[sz]e)\b/.test(t)){a.fullscreen=false;hit=1}else if(/full ?screen|maximi[sz]e|\bexpand\b/.test(t)){a.fullscreen=true;hit=1}
 const d=t.match(/\b(left|right|bottom|float(?:ing)?|window)\b/);if(d&&/\b(dock|move|put|place|shift|switch|set|show|float|on the|to the|at the)\b/.test(t)){a.dock=d[1];hit=1}
 if(/\b(bigger|larger|increase)\b.*\b(text|font|letters)\b|\b(text|font)\b.*\b(bigger|larger)\b/.test(t)){a.size='bigger';hit=1}else if(/\b(smaller|decrease|reduce)\b.*\b(text|font)\b|\b(text|font)\b.*\bsmaller\b/.test(t)){a.size='smaller';hit=1}
 else if(/\b(wider|widen|bigger|larger)\b/.test(t)){a.width='wider';hit=1}else if(/\b(narrower|narrow|smaller|shrink)\b/.test(t)){a.width='narrower';hit=1}
 const q=t.match(/\b(hide|show)\b.*\b(quick bar|quick controls|controls bar)\b/);if(q){a.quickbar=q[1]==='show';hit=1}
 const c=t.match(/\b(hide|show)\b.*\b(suggestions?|chips)\b/);if(c){a.chips=c[1]==='show';hit=1}
 return hit?a:null}
function nl(raw){let t=' '+raw.toLowerCase().trim().replace(/[.!?]+$/,'')+' ';
 t=t.replace(/\b(?:please|pls|plz|can you|could you|would you|kindly|i want you to|i would like to|i'd like to|i want to|i want)\b\s*/g,'').replace(/\bcolou?rs?\b/g,'color').replace(/\s+/g,' ').trim();
 if(/\b(assistant|chat)\b/.test(t)){const a=layoutFrom(t);if(a){a.type='assistant_layout';say(X.run(a));return true}}
 const und=[['↶ Undo',()=>X.run({type:'undo_last'})]];
 let s=t.replace(/\b(?:slides?|pages?|pgs?|sl|pp)\.?\s*(?=\d)/g,'').replace(/\bs(?=\d)/g,'').replace(/^(?:(?:use|apply|set|give|make|change|put|add)\s+)+/,'').trim();
 if(/\b(colou?rs?|palette|combo|scheme|theme)\b/.test(s)||/^random\b/.test(s)){
  const nm=Object.keys(PAL).concat(['random']).find(n=>new RegExp('\\b'+n+'\\b').test(s)),m1=s.match(new RegExp('(?:for|on|in|to)\\s+('+SCP+')\\s*$'));
  if(nm&&!/[+]/.test(s)){say(X.run({type:'apply_palette',name:nm,indices:m1?m1[1]:undefined,mode:/gradient/.test(s)?'gradient':undefined}),und);return true}}
 const bs=s.match(/\b(stripes?|striped|dots?|dotted|polka|grid|radial)\b/);
 if(bs&&/\b(background|bg|pattern)\b/.test(s)){const m1=s.match(new RegExp('(?:for|on|in|to)\\s+('+SCP+')\\s*$')),rest=(m1?s.slice(0,m1.index):s).replace(/\b(background|bg|pattern|of|with|in|a|the|to|as|color|stripes?|striped|dots?|dotted|polka|grid|radial|gradient|change|make|set)\b/g,' ');
  const cs=cols(rest);if(cs.length&&cs.every(okc)){const style=/stripe/.test(bs[1])?'stripes':/dot|polka/.test(bs[1])?'dots':bs[1];say(X.run({type:'set_bg_style',style,colors:cs,indices:m1?m1[1]:undefined}),und);return true}}
 if(/\bgradient\b/.test(s)&&/\b(background|bg)\b/.test(s)&&!/\+/.test(s)){const m1=s.match(new RegExp('(?:for|on|in|of)\\s+('+SCP+')\\s*$')),rest=(m1?s.slice(0,m1.index):s).replace(/\b(background|bg|gradient|of|with|in|a|the|as|color|change|make|set|from)\b/g,' ').replace(/\bto\b/g,'+');
  const cs=cols(rest);if(cs.length>1&&cs.every(okc)){say(X.run({type:'set_bg_style',style:'gradient',colors:cs,indices:m1?m1[1]:undefined}),und);return true}}
 /* colour plan: "A+B+C for s1, D+E for s2-s4" */
 const re=new RegExp('([a-z#0-9+/&,. ()%-]+?)\\s+(?:for|on|in|to|of)\\s+('+SCP+')(?=\\s*(?:[,;]|and\\b|then\\b|$))','g'),plan=[];let mm,ok=1;
 const single=/\b(color|background|bg|combo|palette|scheme)\b/.test(t);
 while((mm=re.exec(s))){let c=mm[1].replace(/^[\s,;&]*(?:(?:and|then)\s+)?/,'').replace(VERB,'').replace(/^(?:background|bg)\s*(?:color)?\s*(?:to|as)?\s*/,'').trim();const cs=cols(c);
  if(!cs.length||!cs.every(okc)||(cs.length<2&&!single)){ok=0;break}plan.push({colors:cs,indices:mm[2],mode:/gradient/.test(mm[1])?'gradient':'combo'})}
 if(ok&&plan.length){say(X.run({type:'color_plan',plan}),und);return true}
 const lead=s.match(new RegExp('^('+SCP+')\\s*[:=-]?\\s+(.+)$'));if(lead){const cs=cols(lead[2].replace(VERB,''));if(cs.length>1&&cs.every(okc)){say(X.run({type:'apply_colors',colors:cs,indices:lead[1]}),und);return true}}
 const gr=/\bgradient\b/.test(s),bare=cols(s.replace(VERB,'').replace(/^(?:background|bg)\s*(?:color)?\s*(?:to|as)?\s*/,'').replace(gr?/\bto\b/g:/$^/,'+'));
 if(bare.length>1&&bare.every(okc)&&/[+,\/&]| to | and |^\S+ \S+/.test(s)&&(single||/\+/.test(s))){say(X.run({type:'apply_colors',colors:bare,mode:gr?'gradient':'combo'}),und);return true}
 return false}
window.sfNL6=nl;
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||!nl(t))return;e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'))};
addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
})();
;
/* JS#075 (L14694-14757) */
(()=>{
const X=window.sfX;if(!X||X.names.includes('convert_to_smartart'))return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c),N=()=>deck.slides.length,$=s=>document.querySelector(s);
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d},body=d=>d.querySelector('.s')||d.firstElementChild;
const KINDS=X.smartartKinds||['process','cycle','hierarchy','pyramid','funnel','venn','timeline','matrix','list','steps'];
const KW={process:/process|flow|chevron/,cycle:/cycle|circular|loop/,hierarchy:/hierarchy|org ?chart|tree/,pyramid:/pyramid/,funnel:/funnel/,venn:/venn/,timeline:/timeline/,matrix:/matrix|2x2/,steps:/staircase|stairs|steps/,list:/\blist\b|cards/};
const kindOf=t=>{for(const k of Object.keys(KW))if(KW[k].test(t))return k;return null};
const num=t=>{const m=String(t).match(/(?:slide|page|s)\s*(\d+)/i)||String(t).match(/\b(\d+)\b/);return m?+m[1]:null};
const M={
 convert_to_smartart:a=>{const i=(+a.index||cur+1)-1;if(i<0||i>=N())return'No such slide';const s=deck.slides[i];if(s.lk)return'That slide is locked';const d=P(s.h),b=body(d);if(!b)return'Nothing to convert';
  const t=b.querySelector('h1,h2'),title=t?t.textContent.trim():'';let it=[...b.querySelectorAll('li')].map(x=>x.textContent.trim()).filter(Boolean);
  if(!it.length)it=[...b.querySelectorAll('p,h3')].map(x=>x.textContent.trim()).filter(x=>x&&x!==title);
  if(!it.length)it=[...b.querySelectorAll('div,span')].filter(e=>!e.children.length&&e.textContent.trim()&&e.textContent.trim()!==title).map(e=>e.textContent.trim());
  it=it.slice(0,8);const st=[];for(let k=0;k<b.style.length;k++){const n=b.style[k];if(/^(background|color|--)/.test(n))st.push(n+':'+b.style.getPropertyValue(n))}
  const notes=s.n;deck.slides.splice(i,1);const r=X.run({type:'add_smartart',kind:a.kind||'process',items:it.length?it:undefined,title:title||undefined,at:i+1});
  const ns=deck.slides[i];if(ns){if(st.length){const w=P(ns.h),bb=body(w);bb.style.cssText+=';'+st.join(';');ns.h=w.innerHTML}if(notes)ns.n=notes}cur=i;render();
  return`Slide ${i+1} is now a ${a.kind||'process'} SmartArt${it.length?` built from its ${it.length} text item${it.length>1?'s':''}`:' (sample text, nothing to convert)'}`},
 ui_action:a=>{const map={pptx:'#pptx',powerpoint:'#pptx',png:'#png',images:'#png',web:'#web',html:'#web',save:'#sv',project:'#sv',open:'#opn',sorter:'#srb',autoadvance:'#aub',present:'#play',play:'#play'};
  const w=String(a.what||'').toLowerCase().replace(/[^a-z]/g,'');
  if(w==='darkui'||w==='lightui'||w==='mode'){const b=$('#mode');if(!b)return'Not available';const dark=document.documentElement.dataset.theme==='dark'||b.textContent.trim()==='Light UI';if((w==='darkui'&&dark)||(w==='lightui'&&!dark))return'Already '+(dark?'dark':'light');b.click();return'Switched the editor to '+(dark?'light':'dark')+' UI'}
  if(w==='transition'){const t=$('#tr');if(!t)return'Not available';const v=String(a.value||'').toLowerCase(),m={none:'',off:'',fade:'fd',slide:'sl',zoom:'zm',wipe:'wp',circle:'cr',drop:'dr'};const k=Object.keys(m).find(x=>v.includes(x));if(k===undefined)return'Transitions: none, fade, slide, zoom, wipe, circle, drop';t.value=m[k];t.dispatchEvent(new Event('change',{bubbles:true}));return'Transition set to '+(k==='off'?'none':k)}
  const sel=map[w];if(!sel||!$(sel))return'I can: export pptx / png / web page / project, open project, sorter, present, auto-advance, dark or light UI, transition';$(sel).click();return'Done: '+w},
 next_slide:a=>{const n=Math.max(1,+a.count||1),d=a.dir==='prev'?-1:1;cur=Math.max(0,Math.min(N()-1,cur+d*n));render();return'Now on slide '+(cur+1)+' of '+N()},
 help_chat:()=>`You can just tell me, for example:
• Slides: add a slide about X · delete slide 3 · duplicate s2 · move slide 4 to 1 · swap 2 and 5 · hide slide 6 · go to slide 3 · next slide
• Colours: red+yellow+green for s1 · blue+white for s2-s4 · orange+navy for s1,s4 · sunset palette for all · random colours
• Backgrounds: change background to navy for s2 · background stripes red yellow for s3 · gradient background pink to purple
• Layouts: change slide 2 to two columns · make s3 a quote · make slide 4 a cycle smartart · add smartart timeline with 2023, 2024, 2025
• Text: make the text white on slide 2 · replace foo with bar · title case · notes for all slides
• Deck: rename deck to My Talk · theme dusk · fade transition · dark UI · export pptx · present
• Assistant panel: dock assistant left · make assistant wider · bigger text · assistant full screen · reset assistant layout
Slides can be written s1, slide 1, 1-4, 1,4, odd, even or all.`
};
const SIG={convert_to_smartart:'index optional,kind:process|cycle|hierarchy|pyramid|funnel|venn|timeline|matrix|list|steps',ui_action:'what:pptx|png|web|project|sorter|present|darkui|lightui|transition,value optional',next_slide:'dir:next|prev,count optional',help_chat:''};
const own=t=>Object.prototype.hasOwnProperty.call(M,t),or=X.run,oh=X.has;
X.has=t=>own(t)||oh(t);X.run=a=>{if(a&&own(a.type)){try{return M[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}}return or(a)};
X.names=X.names.concat(Object.keys(M));X.doc+=' '+Object.keys(M).map(k=>`- ${k}{${SIG[k]}}`).join(' ');
window.sfCmdList=(window.sfCmdList||[]).concat([['/commands','','Show everything you can say in chat']]);
const pc=window.sfCmdExt;window.sfCmdExt=(c,arg)=>{if(c==='commands'){say(M.help_chat());return true}return pc?pc(c,arg):false};
const und=[['↶ Undo',()=>X.run({type:'undo_last'})]];
function nl(raw){let t=raw.trim().replace(/[.!?]+$/,'').replace(/\b(?:please|pls|plz|can you|could you|would you|kindly)\b\s*/gi,'').replace(/\s+/g,' ').trim(),l=t.toLowerCase(),m;
 if(/^(?:what can you do|help|commands?|what can i (?:say|ask|type)|show (?:me )?(?:the )?commands)$/.test(l))return say(M.help_chat()),true;
 if(m=l.match(/^(?:rename|call|name|retitle)\s+(?:the\s+)?(?:deck|presentation|file|project)\s*(?:to|as)?\s+(.+)$/)){const n=t.slice(t.length-m[1].length);say(X.run({type:'rename_deck',name:n.replace(/^["']|["']$/g,'')}),und);return true}
 if(m=l.match(/^(?:go to|open|show|jump to|goto)\s+(?:slide|page)\s*(\d+)$/)){say(X.run({type:'go_to',index:+m[1]}));return true}
 if(/^(?:next|forward)(?: slide| page)?$/.test(l)){say(X.run({type:'next_slide'}));return true}
 if(/^(?:previous|prev|back|go back)(?: slide| page)?$/.test(l)){say(X.run({type:'next_slide',dir:'prev'}));return true}
 const kd=kindOf(l);
 if((m=l.match(/^(?:change|convert|turn|make|switch)\s+(?:slide|page|s)?\s*(\d+)\s+(?:in)?to\s+(?:a |an |the )?(.+?)(?: smart ?art| graphic| diagram)?$/))&&(kd||/smart ?art/.test(l))&&!/columns?|quote|statement|stat|center|split|cards|bullets|title layout/.test(m[2])){const k=kindOf(m[2])||kd;if(k){say(X.run({type:'convert_to_smartart',index:+m[1],kind:k}),und);return true}}
 if((m=l.match(/^(?:make|turn|convert|change)\s+(?:this |the current )?(?:slide|page)\s+(?:in)?to?\s*(?:a |an )?(.+?)\s*(?:smart ?art)?$/))&&kd&&/smart ?art|graphic|diagram|chart/.test(l)){say(X.run({type:'convert_to_smartart',kind:kd}),und);return true}
 if((m=l.match(/^(?:make|turn|convert|change)\s+(?:slide|page|s)?\s*(\d+)\s+(?:a|an|into|to)\s+(.+)$/))&&kd&&(/smart ?art|graphic|diagram/.test(l)||/pyramid|funnel|venn|timeline|cycle|hierarchy|org ?chart|matrix|2x2|chevron|staircase/.test(l))){say(X.run({type:'convert_to_smartart',index:+m[1],kind:kd}),und);return true}
 if(m=l.match(/^(?:export|download|save|get)\s+(?:as |the |my |a )*(pptx|powerpoint|png|images|web ?page|html|project|deck)(?: file)?(?: as .*)?$/)){const w=m[1].replace(/\s/g,'');say(X.run({type:'ui_action',what:w==='deck'?'pptx':w}));return true}
 if(m=l.match(/^(?:switch to |turn on |use |enable |go )?(dark|light)(?: ui| mode| editor)$/)||l.match(/^(dark|light) ui$/)){say(X.run({type:'ui_action',what:m[1]+'ui'}));return true}
 if(m=l.match(/^(?:use |set |add |apply )?(?:a |the )?(none|no|fade|slide|slide in|zoom|wipe|circle|circle reveal|drop|drop in)\s+transition$/)||l.match(/^transition(?: to)?\s+(none|fade|slide|zoom|wipe|circle|drop)$/)){say(X.run({type:'ui_action',what:'transition',value:m[1]==='no'?'none':m[1]}));return true}
 if(/^(?:present|start (?:the )?(?:show|presentation)|play|slideshow)$/.test(l)){say(X.run({type:'start_show'}));return true}
 if(/^(?:open|show) (?:the )?sorter$/.test(l)){say(X.run({type:'ui_action',what:'sorter'}));return true}
 return false}
window.sfNL7=nl;
const chi=$('#chi'),chn=$('#chn');
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||!nl(t))return;e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'))};
addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
})();
;
/* JS#076 (L14758-14840) */
(()=>{
const chat=document.querySelector('#chat');if(!chat||window.sfGPT)return;window.sfGPT=1;
const $=s=>chat.querySelector(s),chl=$('#chl'),chi=$('#chi'),chn=$('#chn'),chf=$('#chf'),chh=$('#chh');
const css=document.createElement('style');css.textContent=`
#chat{background:var(--ub);--gr:linear-gradient(135deg,#7c5cff,#2d5bff 55%,#00b3a4)}
#chat>#chh{order:0}#chat>#cmode{order:1}#chat>#cweb,#chat>#cwiki{order:2;flex:1 1 auto;min-height:0}#chat>#cgw{order:3}#chat>#chl{order:3}#chat>#chs{order:4}#chat>#ctools{order:5}#chat>#chf{order:6}#chat>#cgfoot{order:7}
/* header */
#chat #chh{gap:1px;padding:10px 10px 6px;border:0;flex-wrap:nowrap;align-items:center}
#chat #chh span{font-size:15px;font-weight:650;white-space:nowrap;display:flex;align-items:center;gap:8px;flex:1;min-width:0}
#chat #chh .btn{border:0;background:transparent;padding:5px 7px;border-radius:8px;font-size:15px;line-height:1;width:auto}#chat #chh .btn:hover{background:var(--ui)}#chat #chh #chc{font-size:12px;opacity:.75}
/* mode switch */
#chat #cmode{margin:2px 12px 6px;padding:3px;background:var(--ui);border-radius:99px;gap:2px}
#chat #cmode button{border:0;background:transparent;border-radius:99px;font-size:12.5px;padding:6px 8px;opacity:.75}
#chat #cmode button[aria-pressed=true]{background:var(--ub);color:var(--uf);opacity:1;box-shadow:0 1px 4px #0002;font-weight:600}
/* messages */
#chat #chl{padding:8px 16px 12px;gap:18px;scroll-behavior:smooth}
#chat .cm{max-width:100%;animation:cgin .25s ease both}@keyframes cgin{from{opacity:0;transform:translateY(6px)}}
#chat .cm.u{align-self:flex-end;max-width:85%;background:var(--ui);color:var(--uf);border-radius:20px;border-bottom-right-radius:20px;padding:9px 15px;font-size:calc(var(--cf,14px) + 1px);line-height:1.5}
#chat .cm.a{align-self:stretch;background:transparent;border:0;border-radius:0;padding:2px 0 2px 38px;position:relative;font-size:calc(var(--cf,14px) + 1px);line-height:1.6}
#chat .cm.a:before{content:"✦";position:absolute;left:0;top:1px;width:28px;height:28px;border-radius:50%;background:var(--gr);color:#fff;display:grid;place-items:center;font-size:13px}
#chat .cm.a.err{border:0;color:#e5484d}#chat .cm.a.err:before{background:#e5484d;content:"!"}
#chat .cm .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#chat .cm .ch button{margin:0;border-radius:99px;padding:5px 12px;font-size:12.5px;border:1px solid var(--ul);background:var(--ub)}#chat .cm .ch button:hover{background:var(--ui)}
#chat .cgact{display:flex;gap:2px;margin-top:6px;opacity:0;transition:opacity .15s}#chat .cm.a:hover .cgact,#chat .cm.a:focus-within .cgact{opacity:1}@media(hover:none){#chat .cgact{opacity:.7}}
#chat .cgact button{border:0;background:transparent;border-radius:8px;padding:4px 8px;font-size:12px;cursor:pointer;opacity:.7}#chat .cgact button:hover{background:var(--ui);opacity:1}
#chat .dots i{width:7px;height:7px}
/* welcome */
#cgw{display:none;flex:1;min-height:0;overflow:auto;flex-direction:column;justify-content:center;align-items:center;padding:16px 16px 8px;text-align:center}
#chat.cgempty>#cgw{display:flex}#chat.cgempty>#chl{display:none}
#cgw .lg{width:52px;height:52px;border-radius:50%;background:var(--gr);color:#fff;display:grid;place-items:center;font-size:24px;box-shadow:0 8px 24px #2d5bff44}
#cgw h2{margin:14px 0 4px;font-size:22px;font-weight:650}#cgw p{margin:0 0 16px;font-size:13px;opacity:.65}
#cgw .cg{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
#cgw .cg button{text-align:left;border:1px solid var(--ul);background:var(--ub);border-radius:14px;padding:11px 12px;cursor:pointer;font-size:12.5px;line-height:1.35;display:flex;flex-direction:column;gap:3px}
#cgw .cg button b{font-size:13px}#cgw .cg button span{opacity:.6}#cgw .cg button:hover{background:var(--ui);border-color:var(--up)}
/* chips */
#chat #chs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:0 16px 8px}#chat #chs::-webkit-scrollbar{display:none}
#chat #chs button{flex:none;white-space:nowrap;background:var(--ub);border:1px solid var(--ul)}
/* options */
#chat #ctools{border:0;max-height:34vh}
#chat:not(.cgopt) #ctools :is(#cctl,#cqs,.cc,#cag,#chscope){display:none!important}
#chat:not(.cgopt) #chq>:not(#cwk){display:none!important}
#chat #ctools #csg small{display:none}
/* composer */
#chat #chf{margin:4px 14px 6px;padding:6px 6px 6px 6px;border:1px solid var(--ul);border-radius:26px;background:var(--ub);box-shadow:0 2px 12px #0001;align-items:flex-end;gap:2px;transition:border-color .15s,box-shadow .15s}
#chat #chf:focus-within{border-color:var(--up);box-shadow:0 0 0 3px color-mix(in srgb,var(--up) 22%,transparent)}
#chat #chi{border:0;background:transparent;border-radius:0;padding:9px 6px;min-height:38px;max-height:200px;font-size:calc(var(--cf,14px) + 1px);line-height:1.45;outline:none}#chat #chi:focus-visible{outline:none}
#chat #chn{font-size:0;width:36px;height:36px;padding:0;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--uf);border-color:var(--uf);color:var(--ub)}
#chat #chn:before{content:"↑";font-size:19px;font-weight:700;line-height:1}
#chat #chn.stop{background:var(--uf);border-color:var(--uf)}#chat #chn.stop:before{content:"■";font-size:13px}
#chat #chn:disabled{opacity:.35}
#cgopt{width:36px;height:36px;border:0;border-radius:50%;background:transparent;font-size:20px;line-height:1;cursor:pointer;flex:none;color:var(--uf);opacity:.7;transition:transform .15s}#cgopt:hover{background:var(--ui);opacity:1}#chat.cgopt #cgopt{transform:rotate(45deg);background:var(--ui)}
#cgfoot{font-size:11px;opacity:.5;text-align:center;padding:0 14px 10px}
#cgdn{position:absolute;left:50%;transform:translateX(-50%);bottom:112px;width:34px;height:34px;border-radius:50%;border:1px solid var(--ul);background:var(--ub);box-shadow:0 4px 14px #0003;cursor:pointer;font-size:16px;display:none;z-index:4}#cgdn.on{display:block}
`;
document.head.appendChild(css);
/* welcome screen */
const w=document.createElement('div');w.id='cgw';
const CARDS=[['🎯','Build a deck','Make a 10-slide presentation about…','fill'],['🎨','Colour a slide','red+yellow+green for s1-s4','send'],['✦','Add SmartArt','add smartart timeline with 2023, 2024, 2025','send'],['🖼','Change background','background stripes navy white for all','send']];
w.innerHTML=`<div class="lg">✦</div><h2>What are we building today?</h2><p>Ask in plain words. I can edit slides, colours, layouts and SmartArt.</p><div class="cg">${CARDS.map((c,i)=>`<button data-i="${i}"><b>${c[0]} ${c[1]}</b><span>${c[2]}</span></button>`).join('')}</div>`;
chl.before(w);
w.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const c=CARDS[+b.dataset.i];
 if(c[3]==='send'&&window.sfChatSend){window.sfChatSend(c[2])}else{chi.value=c[2].replace('…','');chi.focus();chi.dispatchEvent(new Event('input'))}});
/* options toggle (+) */
const ob=document.createElement('button');ob.id='cgopt';ob.type='button';ob.title='Options: scope, tone, detail, review';ob.setAttribute('aria-label','Toggle options');ob.textContent='+';chf.prepend(ob);
try{if(localStorage.getItem('sf-cgopt')==='1')chat.classList.add('cgopt')}catch(e){}
ob.onclick=()=>{const on=chat.classList.toggle('cgopt');try{localStorage.setItem('sf-cgopt',on?'1':'0')}catch(e){}};
/* footer + scroll button */
const ft=document.createElement('div');ft.id='cgfoot';ft.textContent='Enter to send · Shift+Enter for a new line · try /commands';chf.after(ft);
const dn=document.createElement('button');dn.id='cgdn';dn.type='button';dn.textContent='↓';dn.setAttribute('aria-label','Scroll to latest');chat.appendChild(dn);
dn.onclick=()=>chl.scrollTo({top:chl.scrollHeight,behavior:'smooth'});
const sd=()=>{if(_sdRaf)return;_sdRaf=requestAnimationFrame(()=>{_sdRaf=0;dn.classList.toggle('on',chl.scrollHeight-chl.scrollTop-chl.clientHeight>140)})};let _sdRaf=0;chl.addEventListener('scroll',sd,{passive:true});
/* empty state + copy buttons */
let _syncRaf=0;
function sync(){if(_syncRaf)return;_syncRaf=requestAnimationFrame(()=>{_syncRaf=0;const ms=[...chl.querySelectorAll(':scope>.cm')];const empty=ms.length<=1&&!ms.some(m=>m.classList.contains('u'));chat.classList.toggle('cgempty',empty);
 ms.forEach(m=>{if(!m.classList.contains('a')||m.dataset.cg||m.querySelector('.dots'))return;m.dataset.cg=1;const a=document.createElement('span');a.className='cgact';a.innerHTML='<button type="button" title="Copy">⧉ Copy</button>';
  a.firstChild.onclick=()=>{const c=m.cloneNode(true);c.querySelectorAll('.cgact,.ch').forEach(x=>x.remove());const t=c.textContent.trim();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{a.firstChild.textContent='✓ Copied'},()=>{const r=document.createRange();r.selectNodeContents(m);getSelection().removeAllRanges();getSelection().addRange(r);a.firstChild.textContent='Selected'});setTimeout(()=>{a.firstChild.textContent='⧉ Copy'},1500)};
  m.appendChild(a)});
 const near=chl.scrollHeight-chl.scrollTop-chl.clientHeight<220;if(near)chl.scrollTop=chl.scrollHeight;dn.classList.toggle('on',chl.scrollHeight-chl.scrollTop-chl.clientHeight>140)})}
new MutationObserver(sync).observe(chl,{childList:true});sync();
/* grow textarea */
const grow=()=>{chi.style.height='auto';chi.style.height=Math.min(chi.scrollHeight,200)+'px'};chi.addEventListener('input',grow);
})();
;
/* JS#077 (L14841-14970) */
/* ===== /image : read the slide(s) first, then generate an image that suits them ===== */
(()=>{
if(window.sfImgCmd)return;window.sfImgCmd=1;
const $=s=>document.querySelector(s);
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const fl=()=>{try{typeof flushSave==='function'&&flushSave()}catch(e){}};
const ORD={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10};
const MAXN=6;

/* ---- 1. understand the sentence: which slides, and what picture ---- */
function parse(raw){
 let t=String(raw||'').replace(/^\/\w+\s*/,' ').replace(/[“”]/g,'"').replace(/[’]/g,"'"),refs=[],all=false,words=0;
 const add=(a,b)=>{a=+a;b=b==null?a:+b;if(b<a)[a,b]=[b,a];for(let k=a;k<=b&&refs.length<60;k++)if(!refs.includes(k))refs.push(k)};
 t=t.replace(/\b(?:all|every|each)(?:\s+of)?\s+(?:the\s+)?(?:slides?|pages?)\b/ig,()=>{all=true;return' '});
 t=t.replace(/\b(?:s|sl|sld|slide|slides|page|pages)\s*#?\s*(\d{1,3})(?:\s*(?:-|–|to|through|till|and|&|,)\s*(?:s|sl|slide|page)?\s*#?(\d{1,3}))?\b/ig,(m,a,b)=>{add(a,b);return' '});
 t=t.replace(/\b(\d{1,3})(?:st|nd|rd|th)\s+(?:slide|page)\b/ig,(m,a)=>{add(a);return' '});
 t=t.replace(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+(?:slide|page)\b/ig,(m,a)=>{add(ORD[a.toLowerCase()]);return' '});
 let last=false,cur=false;
 t=t.replace(/\b(?:the\s+)?last\s+(?:slide|page)\b/ig,()=>{last=true;return' '});
 t=t.replace(/\b(?:this|current|present|open|selected)\s+(?:slide|page)\b/ig,()=>{cur=true;return' '});
 /* strip command words everywhere, filler words only at the ends */
 t=t.replace(/\b(?:please|pls|plz|kindly|can you|could you|would you|will you|i want|i need|i would like|i'd like|give me|let's|lets|first see all|first see|see all|read all|read the slide|look at)\b/ig,' ')
  .replace(/\b(?:generate|create|make|draw|design|produce|render|paint|add|insert|put|get|show|build|call|using|use|model|ai|then|suitable|fitting|relevant|matching|matches|match|best|perfect|proper|appropriate|according to|based on|slide content|content)\b/ig,' ')
  .replace(/\b(?:an?|the|some|one|new|nice|good|cool|beautiful)\b/ig,' ')
  .replace(/\b(?:images?|pictures?|photos?|photographs?|pics?|illustrations?|artworks?|visuals?|graphics?)\b/ig,' ');
 const FILL=/^(?:for|on|in|into|onto|to|at|of|about|that|which|is|are|it|its|this|there|here|and|so|with|after|before|from|by|me|my|our)$/i;
 let w=t.replace(/[^\w\s'’,\-&]/g,' ').split(/\s+/).filter(Boolean);
 while(w.length&&FILL.test(w[0]))w.shift();while(w.length&&FILL.test(w[w.length-1]))w.pop();
 return{refs,all,last,cur,subject:w.join(' ').slice(0,120)}}

/* ---- 2. read the slide ---- */
function readSlide(s){const d=P(s.h),q=x=>[...d.querySelectorAll(x)].map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(Boolean);
 const hs=q('h1,h2,h3');return{title:hs[0]||'',heads:hs.slice(1,4),pts:q('li').slice(0,6),paras:q('p').slice(0,3),notes:String(s.n||'').replace(/\s+/g,' ').slice(0,200),hasImg:!!d.querySelector('img')}}
const ctxOf=r=>[r.title,...r.heads,...r.pts,...r.paras,r.notes].filter(Boolean).join('; ').slice(0,520);

/* ---- 3. write a prompt that suits the slide ---- */
const STYLE='clean modern illustration for a presentation slide, soft lighting, balanced composition';
const clean=t=>String(t||'').replace(/```[\s\S]*?```/g,' ').replace(/^[\s"'`*-]*(?:prompt\s*:)?/i,'').replace(/["`*]/g,'').replace(/\s+/g,' ').trim();
async function buildPrompt(subject,r){
 const ctx=ctxOf(r);
 if(window.claude&&typeof window.claude.complete==='function'){
  try{const ask=`You write one prompt for an AI image generator. The picture goes on a presentation slide.\nSLIDE CONTENT: ${ctx||'(empty slide)'}\nUSER REQUEST: ${subject?'the picture should show: '+subject:'nothing specific, choose what fits the slide best'}\nRules: describe one clear visual subject that matches BOTH the request and the slide topic${subject?', keeping the requested subject as the main subject':''}. Say the style, mood and colours. No text, letters, numbers, logos or people's faces close up. Under 45 words. Reply with the prompt only.`;
   const out=await Promise.race([window.claude.complete(ask),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),25000))]);
   const p=clean(out).slice(0,340);if(p.split(' ').length>=4)return{text:p,by:'model'}}catch(e){}}
 const ctxShort=[r.title,...r.pts.slice(0,2)].filter(Boolean).join('; ').slice(0,150);
 const p=(subject?subject:'a fitting illustration')+(ctxShort?`, made to illustrate the slide "${ctxShort}"`:'' )+`, ${STYLE}`;
 return{text:p.slice(0,340),by:'slide text'}}

/* ---- 4. place it without covering text (same rules the Agent uses) ---- */
function overlay(dim){const s=$('#frame .slide .s')||$('#frame .slide');let lm=255;if(s){const m=getComputedStyle(s).color.match(/[\d.]+/g)||[0,0,0];lm=.3*m[0]+.59*m[1]+.11*m[2]}return`rgba(${lm>140?'0,0,0':'255,255,255'},${dim})`}
const imgBox=(src,alt,z)=>`<div class="fx" data-ai="1" style="left:${z.x}px;top:${z.y}px;width:${z.w}px;height:${z.h}px"><img src="${src}" alt="${esc(alt)}" style="width:100%;height:100%;object-fit:cover;border-radius:14px;pointer-events:none;display:block;box-shadow:0 10px 30px #0004"></div>`;
function place(h,pl,src,alt){const d=P(h),S=d.querySelector('.s');
 if(pl.mode==='slot'){const el=d.querySelectorAll('.imgslot')[pl.idx];if(el)el.innerHTML=`<img src="${src}" alt="${esc(alt)}">`}
 else if(pl.mode==='side'){if(pl.sq&&S)S.style[pl.sq.side==='r'?'paddingRight':'paddingLeft']=pl.sq.px+'px';d.insertAdjacentHTML('beforeend',imgBox(src,alt,pl.zone))}
 else if(pl.mode==='bg'&&S){S.style.background=`linear-gradient(${pl.ov},${pl.ov}),url("${src}") center/cover no-repeat`;S.dataset.bgi='1'}
 return d.innerHTML}

/* ---- 5. the whole job ---- */
async function gen(idxs,subject){
 const F=window.sfFree;
 if(!F||!F.image||!F.analyze){say('The image tools are not available in this file.');return}
 const Wk=window.sfWork;if(Wk&&Wk.begin&&!Wk.begin('imgcmd','Image')){say('Another task is still running. Try again when it finishes.');return}
 const und=[['↶ Undo',()=>window.sfX&&window.sfX.run({type:'undo_last'})]];
 try{
  for(const i of idxs){
   const s=deck.slides[i];if(!s)continue;
   if(s.lk){say(`Slide ${i+1} is locked 🔒, so I left it alone. Use /unlock ${i+1} first.`);continue}
   const r=readSlide(s);
   say(`Reading slide ${i+1}${r.title?': “'+r.title+'”':''}: ${r.pts.length} point${r.pts.length===1?'':'s'}${r.notes?', with notes':''}${r.hasImg?', already has a picture':''}. Now writing an image prompt that fits it…`);
   const p=await buildPrompt(subject,r);
   say(`Image prompt (${p.by==='model'?'written by the model from the slide':'built from the slide text'}):\n${p.text}\n\nGenerating… this can take up to a minute.`);
   let h=s.h;if(s.ai){const d=P(h);d.querySelectorAll('.fx[data-ai="1"]').forEach(x=>x.remove());h=d.innerHTML}
   const pl=F.analyze(h,s.th);
   const res=await F.image(p.text+', no text, no letters, no watermark',pl.gw||1024,pl.gh||576);
   let use=pl,note='';
   if(pl.mode==='skip'){use={mode:'bg',ov:null,gw:1024,gh:576};note=' There was no free room beside the text, so I used it as a soft background.'}
   cur=i;render();
   if(use.mode==='bg'&&!use.ov)use.ov=overlay(use.mode===pl.mode?.5:.72);
   s.h=place(h,use,res.src,subject||r.title||'Slide image');
   s.ai={p:p.text,mode:use.mode,idx:use.idx,ov:use.ov,gw:use.gw,gh:use.gh,by:res.by};
   cur=i;render();fl();
   const art=res.by==='Offline art';
   say(art?`Slide ${i+1}: the online image services did not answer, so I placed abstract on-palette art instead. It will not show ${subject||'the subject'}. Tap Try again in a moment.`:`Slide ${i+1}: added a picture made by ${res.by}.${note}`,und.concat([['🔄 Try again',()=>gen([i],subject)]]))}
 }catch(e){say('Image generation stopped: '+String((e&&e.message)||e).slice(0,160)+'\nYour slides were not changed by this step.')}
 finally{Wk&&Wk.end&&Wk.end('imgcmd')}}

/* ---- 6. entry point shared by /image and plain sentences ---- */
function run(raw){
 const q=parse(raw),N=deck.slides.length;let idx=[];
 if(q.all)idx=deck.slides.map((_,i)=>i);
 q.refs.forEach(n=>{if(!idx.includes(n-1))idx.push(n-1)});
 if(q.last&&!idx.includes(N-1))idx.push(N-1);
 if(!idx.length||q.cur)idx=idx.length?idx:[cur];
 const bad=idx.filter(i=>i<0||i>=N);
 if(bad.length){say(`There is no slide ${bad[0]+1}. This deck has ${N} slide${N===1?'':'s'}.`);return true}
 idx.sort((a,b)=>a-b);
 if(idx.length>MAXN){say(`Images take a while, so I do ${MAXN} slides at a time. Doing slides ${idx.slice(0,MAXN).map(x=>x+1).join(', ')} now; ask again for the rest.`);idx=idx.slice(0,MAXN)}
 gen(idx,q.subject);return true}

/* slash commands: /image, /img, /picture */
window.sfCmdList=(window.sfCmdList||[]).concat([['/image','[what] [for s2]','Read the slide, then make a fitting picture']]);
const pc=window.sfCmdExt;
window.sfCmdExt=(c,a)=>{if(c==='image'||c==='img'||c==='picture'||c==='pic'){if(!String(a||'').trim()&&!deck.slides.length)return true;run(a||'');return true}return pc?pc(c,a):false};

/* plain sentences: "generate a dinosaur image for s2", "picture of a lighthouse on slide 3" */
const VERB=/\b(?:generate|create|make|draw|design|produce|render|paint|add|insert|put|give|get|need|want|show)\b/i,NOUN=/\b(?:images?|pictures?|photos?|pics?|illustrations?|artworks?|visuals?|graphics?)\b/i,REF=/\b(?:s|sl|slide|page)\s*#?\s*\d|\b(?:this|current|last|first|second|third|all)\s+(?:the\s+)?(?:slides?|page)\b/i,SKIP=/\b(?:background|backdrop|upload|uploaded|from (?:my )?(?:computer|device|file|files|phone)|placeholder|alt text|resize|crop|delete|remove|replace|compress|rotate|flip|border|shadow|caption|export|download|save|smart ?art|logo of my)\b/i;
function isImgAsk(t){if(SKIP.test(t))return false;const q=parse(t),ref=!!(q.refs.length||q.all||q.last||q.cur);if(NOUN.test(t))return(VERB.test(t)||ref)&&(q.subject.length>1||ref);return /\b(?:draw|paint)\b/i.test(t)&&q.subject.length>1&&ref}
const chi=$('#chi'),chn=$('#chn');
const agentOn=()=>{const b=$('#cmode [data-m=agent]');return !!b&&b.getAttribute('aria-pressed')==='true'};
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||agentOn()||!isImgAsk(t)||!deck.slides.length)return;
 e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'));
 const l=$('#chl');if(l){const m=document.createElement('div');m.className='cm u';m.textContent=t;l.appendChild(m);l.scrollTop=l.scrollHeight}
 run(t)};
addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);

/* let the model/agent call it as an action too */
const X=window.sfX;
if(X&&!X.names.includes('generate_image')){
 const own=X.run,oh=X.has;
 X.has=t=>t==='generate_image'||oh(t);
 X.run=a=>{if(a&&a.type==='generate_image'){const N=deck.slides.length,i=(+a.index||cur+1)-1;if(i<0||i>=N)return'No such slide';gen([i],String(a.prompt||'').slice(0,120));return`Reading slide ${i+1} and generating a fitting image…`}return own(a)};
 X.names=X.names.concat('generate_image');X.doc+=' - generate_image{index,prompt optional: what the picture should show}';
}
window.sfImgCmd={parse,readSlide,run};
})();
;
/* JS#078 (L15030-15146) */
/* ===== Assistant upgrade: plain-English intents, live suggestions, voice input ===== */
(()=>{
if(window.sfPlain)return;
const $=s=>document.querySelector(s),say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
/*P1*/
const WN={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10},WR=Object.keys(WN).join('|');
const COLS='red|orange|yellow|green|blue|purple|none',PALS='traffic light|sunset|ocean|forest|candy|mono|royal|fire|mint|sand|random';
const norm=t=>String(t).toLowerCase().replace(/[“”]/g,'"').replace(/[’]/g,"'").replace(/\b(?:please|pls|plz|kindly|hey|hi|amiyo|can you|could you|would you|will you|i want you to|i want to|i want|i need you to|i need to|i need|i'd like to|i would like to|let's|lets|just|now)\b/g,' ').replace(/[^\w\s"':\-–&,.#]/g,' ').replace(/[.!?]+\s*$/,'').replace(/\bs(\d{1,3})\b/g,'slide $1').replace(/\s+/g,' ').trim();
function refs(l){const n=l.replace(new RegExp('\\b(slides?|pages?)\\s+('+WR+')\\b','g'),(m,a,b)=>a+' '+WN[b]).replace(new RegExp('\\b('+WR+')\\s+(slide|page)','g'),(m,a,b)=>WN[a]+' '+b);
 const o={idx:[],all:/\b(?:all|every|each|whole|entire)\b.*\b(?:slides?|pages?|deck|presentation)\b|\beverywhere\b|\bthroughout\b|\ball of them\b/.test(l),last:/\blast (?:slide|page)\b/.test(l)};
 n.replace(/\b(?:s|slides?|pages?)\s*#?(\d+(?:\s*(?:-|–|to|through|and|&|,)\s*\d+)*)/g,(m,g)=>{const d=g.match(/\d+/g).map(Number);if(/-|–|to|through/.test(g)&&d.length>=2){for(let k=Math.min(d[0],d[1]);k<=Math.max(d[0],d[1])&&o.idx.length<60;k++)o.idx.push(k)}else d.forEach(k=>o.idx.push(k))});
 n.replace(/\b(\d+)(?:st|nd|rd|th)?\s+(?:slide|page)\b/g,(m,g)=>{o.idx.push(+g)});return o}
function quoted(t){const m=t.match(/"([^"]{1,120})"/)||t.match(/'([^']{1,120})'/);return m?m[1]:''}
function tail(t){t=String(t);const k=t.indexOf(':');if(k>=0&&t.slice(k+1).trim())return t.slice(k+1).replace(/[".]+$/,'').trim();const m=t.match(/(?:mentioning|mention|containing|contains?|about|with the words?|saying|that says|which says|reading|called|named|titled|text)\s+(.+)$/i);return m?m[1].replace(/^(?:the word|the text|a|an|the)\s+/i,'').replace(/[".]+$/,'').trim():''}
const I=[
['hide_slides','hide|skip|conceal|exclude|mute|leave out|do not show|dont show|take out of the show','slides?|pages?',(c)=>({...one(c),hide:true}),1,'hide slide 3'],
['hide_slides','unhide|un-hide|reveal|include|bring back|show again|stop skipping|put back in the show','slides?|pages?',(c)=>({...one(c),hide:false}),1,'unhide slide 3'],
['lock_slides','lock|protect|freeze|guard','slides?|pages?',(c)=>({...many(c),lock:true}),1,'lock slide 2'],
['lock_slides','unlock|unfreeze|unprotect|release','slides?|pages?',(c)=>({...many(c),lock:false}),1,'unlock all slides'],
['deck_stats','','stats|statistics|overview|word count|how many slides|how many words|deck size|deck summary|how big is|how long is (?:the |my )?(?:deck|presentation)|summary of (?:the |my )?(?:deck|presentation)',()=>({}),0,'deck stats'],
['talk_time','','talk time|speaking time|how long will (?:it|the talk|my talk|the presentation) take|presentation length|how long to (?:present|speak)|run time|duration of',(c)=>c.num?{wpm:c.num>=90&&c.num<=220?c.num:undefined}:{},0,'how long is my talk'],
['reading_time','','reading time|how long to read|time to read',()=>({}),0,'reading time'],
['get_outline','show|list|give|print|display|what are|see','outline|table of contents|list of titles|slide titles|all titles|structure|agenda',()=>({}),0,'show the outline'],
['find_slides','find|search|locate|which|where|look for','slides? (?:mentioning|about|with|containing|that mention|that have|that say)|pages? (?:mentioning|about|with|containing)|mentions?|mentioning',(c)=>({query:c.q}),0,'find slides mentioning revenue',1],
['list_missing','find|list|show|which|check|what','(?:slides? )?(?:missing|without|lacking|with no|need) notes|no notes|empty notes',()=>({what:'notes'}),0,'which slides have no notes'],
['list_missing','find|list|show|which|check','(?:images?|pictures?) (?:missing|without|lacking|with no) alt(?: text)?|missing alt(?: text)?|no alt text',()=>({what:'alt'}),0,'missing alt text'],
['list_missing','find|list|show|which|check','(?:slides? )?(?:missing|without|lacking|with no) titles?|untitled slides?',()=>({what:'titles'}),0,'slides without titles'],
['find_typos','check|find|scan|look for|spell ?check|proofread|detect','typos?|spelling|misspell\\w*|spelling (?:mistakes|errors)|spelling',c=>(c.r.all||c.r.idx.length||c.r.last)?many(c):{},0,'check for typos'],
['fix_typos','fix|correct|repair|clean up|auto-?correct','typos?|spelling|misspell\\w*|spelling (?:mistakes|errors)',c=>(c.r.all||c.r.idx.length||c.r.last)?many(c):{},1,'fix the typos'],
['find_placeholders','find|list|show|check|where|scan|any','placeholders?|lorem ipsum|sample text|dummy text|leftover text|template text|filler text',()=>({}),0,'find placeholder text'],
['find_duplicates','find|list|show|check|are there|any','duplicate slides?|duplicates|repeated slides?|repeats',()=>({}),0,'find duplicate slides'],
['dedupe_slides','remove|delete|clean|drop|merge|get rid of','duplicate slides?|duplicates|repeated slides?',()=>({}),1,'remove duplicate slides'],
['remove_empty_slides','remove|delete|clean|drop|get rid of|clear out','empty slides?|blank slides?|unused slides?|empty pages?',()=>({}),1,'remove empty slides'],
['reverse_slides','reverse|flip|invert|backwards','order|slides?|deck',()=>({}),1,'reverse the slide order'],
['sort_slides','sort|order|arrange|rank','slides? by|by length|by title|alphabetical\\w*|shortest first|longest first',(c)=>({by:/title|alpha|name|a-z/.test(c.l)?'title':'words',order:/longest first|most|desc|z-a|reverse/.test(c.l)?'desc':'asc'}),1,'sort slides by length'],
['longest_slides','find|list|show|which|what','longest slides?|wordiest slides?|slides? (?:with )?(?:too much|the most) text|too wordy|heaviest slides?|most text|too long',()=>({count:5}),0,'which slides are too wordy'],
['vision','preview|simulate|show|view|check|test|see','colou?r ?blind\\w*|protanopia|deuteranopia|tritanopia|greyscale|grayscale|black and white|normal vision',(c)=>({mode:/protan/.test(c.l)?'protanopia':/deuter|red.?green/.test(c.l)?'deuteranopia':/tritan|blue.?yellow/.test(c.l)?'tritanopia':/gr[ae]y ?scale|black and white/.test(c.l)?'greyscale':/normal|off|reset/.test(c.l)?'normal':'deuteranopia'}),0,'preview colour blind view'],
['toggle_grid','toggle|show|hide|turn on|turn off|switch|enable|disable','grid|guides|alignment grid|gridlines?',()=>({}),1,'toggle the grid'],
['add_watermark','add|put|stamp|place|apply','watermark',(c)=>({text:(c.qt||c.tl||'DRAFT').slice(0,40),...(c.r.idx.length?{index:c.r.idx[0]}:{})}),1,'add watermark "DRAFT"'],
['remove_watermark','remove|delete|clear|take off|get rid of','watermark',(c)=>c.r.idx.length?{index:c.r.idx[0]}:{},1,'remove the watermark'],
['add_comment','add|leave|write|put|attach|post','comment|review note|remark',(c)=>({...one(c),text:(c.qt||c.tl||'').slice(0,300)}),1,'add a comment to slide 2: fix chart'],
['list_comments','show|list|see|read|what are|display','comments|review notes|remarks',()=>({}),0,'show all comments'],
['clear_comments','clear|remove|delete|erase','comments|review notes',(c)=>c.r.idx.length?{index:c.r.idx[0]}:{},1,'clear all comments'],
['save_snapshot','save|take|make|create|store|keep','snapshot|checkpoint|backup|restore point|version',(c)=>({name:(c.qt||c.tl||'snapshot '+new Date().toLocaleTimeString()).slice(0,40)}),1,'save a snapshot called v1'],
['restore_snapshot','restore|roll back|rollback|revert to|load|go back to','snapshot|checkpoint|backup|restore point|saved version|version',(c)=>({name:c.qt||c.tl||undefined}),1,'restore the last snapshot'],
['list_snapshots','list|show|see|what are','snapshots|checkpoints|backups|saved versions',()=>({}),0,'list snapshots'],
['set_label','label|tag|colou?r-?code|mark|flag|colou?r','slides?|pages?',(c)=>({...one(c),color:c.col}),1,'label slide 2 red',2],
['toggle_bookmark','bookmark|star|pin','slides?|pages?',(c)=>one(c),1,'bookmark slide 4'],
['list_bookmarks','list|show|see|which','bookmarks|bookmarked slides|starred slides|pinned slides',()=>({}),0,'show bookmarks'],
['add_todo','add|make|create|note|put','to-?do|task|reminder',(c)=>({...one(c),text:(c.qt||c.tl||'').slice(0,200)}),1,'add a to-do to slide 3: add chart'],
['list_todos','list|show|see|what are|display','to-?dos|tasks|reminders|things to do',()=>({}),0,'show my to-dos'],
['random_slide','','surprise me|random slide|pick a slide|any slide|random page',()=>({}),0,'surprise me'],
['undo_last','revert|take (?:that|it) back|step back|reverse (?:that|it)|cancel (?:that|it)|scrap (?:that|it)','that|it|last change|last action|the change|my last edit',()=>({}),1,'take that back'],
['redo_last','redo|reapply|bring (?:that|it) back|put (?:that|it) back','that|it|last change|the change|again',()=>({}),1,'redo that'],
['compress_images','compress|shrink|reduce|optimi[sz]e|make smaller','images?|pictures?|photos?|file size|deck size|images? size',()=>({}),1,'compress images'],
['strip_animations','remove|strip|turn off|disable|delete|clear|stop','animations?|motion|effects?|movement',(c)=>c.r.idx.length?{index:c.r.idx[0]}:{},1,'remove all animations'],
['clean_text','clean|tidy|fix|polish|normali[sz]e','spacing|quotes|punctuation|whitespace|extra spaces|typography|text formatting',(c)=>c.r.idx.length?{index:c.r.idx[0]}:{},1,'tidy the spacing and quotes'],
['case_titles','make|change|convert|set|turn','(?:all )?titles? (?:to |into )?(?:upper|lower|title) ?case|(?:upper|lower|title) ?case titles?|titles? (?:in |to )?(?:capitals|caps|lowercase|uppercase)|capitali[sz]e (?:all |the )?titles?',(c)=>({mode:/lower/.test(c.l)?'lower':/upper|capitals|caps/.test(c.l)?'upper':'title'}),1,'make all titles title case'],
['sentence_case_titles','make|change|convert|set|turn','(?:all )?titles? (?:to |into |in )?sentence case|sentence case (?:titles|headings)',()=>({}),1,'titles to sentence case'],
['strip_title_periods','remove|strip|delete|drop|get rid of','periods? (?:from|at the end of|on) titles?|trailing periods?|full stops? (?:from|in) titles?|dots? (?:from|in) titles?',()=>({}),1,'remove periods from titles'],
['number_titles','number|add numbers to|add numbering to|prefix','titles?|slides?|headings?',()=>({}),1,'number the titles'],
['add_blank_slide','add|insert|create|new|append|make','blank slide|empty slide|blank page',(c)=>c.r.idx.length?{after:c.r.idx[0]}:{},1,'add a blank slide'],
['add_divider_slide','add|insert|create|new|make','section divider|divider slide|section slide|section break|divider',(c)=>({title:(c.qt||c.tl||'Section').slice(0,60),...(c.r.idx.length?{after:c.r.idx[0]}:{})}),1,'add a section divider called Results'],
['highlight_word','highlight|mark|emphasi[sz]e','(?:the )?words?|phrase|text',(c)=>({word:c.qt||c.tl,...(c.r.idx.length?{index:c.r.idx[0]}:{})}),1,'highlight the word "growth"'],
['bold_word','bold|make bold|embolden','(?:the )?words?|phrase|text',(c)=>({word:c.qt||c.tl,...(c.r.idx.length?{index:c.r.idx[0]}:{})}),1,'bold the word "risk"'],
['apply_palette','use|apply|switch to|change to|try|give|make|set','(?:the )?(?:'+PALS+') (?:palette|colou?rs?|scheme|look|theme)|(?:palette|colou?r scheme|colou?rs) (?:of |to )?(?:'+PALS+')',(c)=>({name:(c.l.match(new RegExp(PALS))||['random'])[0],...(c.all?{}:c.r.idx.length?{indices:c.r.idx}:{})}),1,'use the sunset palette'],
['set_layout','make|turn|change|switch|convert|set','(?:this |the |a )?(?:slide|page)? ?(?:into|to|as|in)? ?(?:a )?(?:two|2) columns?|three columns?|3 columns?|cards? layout|quote layout|statement layout|big number layout|split layout',(c)=>({layout:/three|3 col/.test(c.l)?'three_columns':/two|2 col/.test(c.l)?'two_columns':/card/.test(c.l)?'cards':/quote/.test(c.l)?'quote':/statement/.test(c.l)?'statement':/number|stat/.test(c.l)?'stat':'split',...(c.all?{}:c.r.idx.length?{indices:c.r.idx}:{})}),1,'make slide 2 two columns'],
['list_layouts','list|show|what|which|see','layouts|layout options|slide layouts',()=>({}),0,'what layouts are there'],
['list_palettes','list|show|what|which|see','palettes|colou?r schemes|colou?r options',()=>({}),0,'list palettes']
];
const cur1=()=>(typeof cur==='number'?cur:0)+1;
function one(c){return{index:c.r.last?deck.slides.length:c.r.idx[0]||cur1()}}
function many(c){return c.r.all?{indices:'all'}:c.r.last?{indices:[deck.slides.length]}:{indices:c.r.idx.length?c.r.idx:[cur1()]}}
const RX=I.map(x=>[x[1]?new RegExp('\\b(?:'+x[1]+')\\b'):null,new RegExp('(?:^|\\b)(?:'+x[2]+')(?:\\b|$)')]);
const SKIP=/\b(?:image|images|picture|pictures|photo|smart ?art|chart|circle|bullet|subtitle|transition|theme:|font|background|slide commands)\b/;
function match(raw){const l=norm(raw);if(!l||l.length>160||l.split(' ').length>26||l[0]==='/'||SKIP.test(l.split(':')[0].replace(/"[^"]*"/g,''))&&!/\b(?:compress|alt text|animations?)\b/.test(l))return null;
 let best=null,bs=0;I.forEach((x,i)=>{const[v,o]=RX[i],mo=l.match(o);if(!mo)return;let s=mo[0].length;if(v){const mv=l.match(v);if(!mv)return;s+=mv[0].length}else s+=1;if(x[6]===1&&!/\b(?:mention\w*|about|with|containing|that (?:mention|have|say))\b/.test(l))return;if(x[6]===2&&!new RegExp('\\b(?:'+COLS+')\\b').test(l))return;
  if((x[0]==='set_label'||x[0]==='toggle_bookmark'||x[0]==='hide_slides'||x[0]==='lock_slides')&&!/\b(?:s|slides?|pages?|this|current|all|every)\b/.test(l))return;if(s>bs){bs=s;best=i}});
 if(best==null)return null;const x=I[best],c={l,r:refs(l),qt:quoted(raw),tl:tail(raw),q:quoted(raw)||tail(raw),num:+((l.match(/\b(\d{1,3})\b/)||[])[1])||0,col:(l.match(new RegExp('\\b('+COLS+')\\b'))||[])[1]};
 if(x[6]===1&&!c.q)return{need:'what to search for, e.g. “find slides mentioning revenue”'};
 if(/^(?:add_comment|add_todo|highlight_word|bold_word)$/.test(x[0])&&!(c.qt||c.tl))return{need:'the text, e.g. “'+x[5]+'”'};
 return{type:x[0],args:x[3](c),mut:!!x[4]}}
const count=()=>I.reduce((t,x)=>t+(x[1]?x[1].split('|').length:1)*x[2].split('|').length,0);
/*P2*/
window.sfPlain={match,count,I};
const X=window.sfX;if(!X)return;
const und=[['↶ Undo',()=>X.run({type:'undo_last'})]];
function tryRun(t){if(!deck||!deck.slides.length)return false;const m=match(t);if(!m)return false;
 if(m.need){say('I understood the request but I need '+m.need+'.');return true}
 if(!X.has(m.type))return false;
 Object.keys(m.args).forEach(k=>m.args[k]===undefined&&delete m.args[k]);
 const r=X.run(Object.assign({type:m.type},m.args));say(String(r),m.mut&&m.type!=='undo_last'&&m.type!=='redo_last'?und:undefined);return true}
const chi=$('#chi'),chn=$('#chn'),agentOn=()=>{const b=$('#cmode [data-m=agent]');return !!b&&b.getAttribute('aria-pressed')==='true'};
const take=e=>{const t=chi.value.trim();if(!t||t[0]==='/'||agentOn())return;const m=match(t);if(!m)return;
 e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'));
 const l=$('#chl');if(l){const d=document.createElement('div');d.className='cm u';d.textContent=t;l.appendChild(d);l.scrollTop=l.scrollHeight}tryRun(t)};
addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn')&&!chn.classList.contains('stop'))take(e)},true);
/* live suggestions while typing */
const sg=document.createElement('div');sg.id='sfsg';sg.hidden=true;const chf=$('#chf');chf.parentNode.insertBefore(sg,chf);
const st=document.createElement('style');st.textContent='#sfsg{display:flex;gap:6px;overflow-x:auto;padding:0 12px 6px;flex:none;scrollbar-width:none}#sfsg[hidden]{display:none}#sfsg::-webkit-scrollbar{display:none}#sfsg button{flex:none;white-space:nowrap;border:1px solid var(--ul);background:var(--ub);color:inherit;border-radius:99px;padding:5px 12px;font-size:12.5px;cursor:pointer}#sfsg button:hover{background:var(--ui)}#sfmic{width:36px;height:36px;border:0;border-radius:50%;background:transparent;font-size:18px;line-height:1;cursor:pointer;flex:none;color:var(--uf);opacity:.75}#sfmic:hover{background:var(--ui)}#sfmic.on{background:#e5484d;color:#fff;opacity:1;animation:sfp 1s infinite}@keyframes sfp{50%{box-shadow:0 0 0 6px #e5484d44}}';document.head.appendChild(st);
const EX=I.map(x=>x[5]).filter((v,i,a)=>v&&a.indexOf(v)===i);
function sugg(){const v=chi.value.toLowerCase().trim();if(v.length<2||v[0]==='/'||agentOn()){sg.hidden=true;return}
 const w=v.split(/\s+/).filter(x=>x.length>1),h=EX.map(e=>[e,w.reduce((s,t)=>s+(e.includes(t)?1:0),0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
 sg.innerHTML='';h.forEach(([e])=>{const b=document.createElement('button');b.type='button';b.textContent=e;b.onclick=()=>{chi.value=e;chi.focus();chi.dispatchEvent(new Event('input'))};sg.appendChild(b)});sg.hidden=!h.length}
chi.addEventListener('input',sugg);chn.addEventListener('click',()=>setTimeout(()=>{sg.hidden=true},0));
/* voice input */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){const mb=document.createElement('button');mb.id='sfmic';mb.type='button';mb.title='Speak your request';mb.setAttribute('aria-label','Voice input');mb.textContent='🎙';chn.before(mb);let rc=null;
 mb.onclick=()=>{if(rc){rc.stop();return}try{rc=new SR();rc.lang=navigator.language||'en-US';rc.interimResults=false;rc.maxAlternatives=1;rc.onresult=e=>{const t=[...e.results].map(r=>r[0].transcript).join(' ').trim();if(t){chi.value=(chi.value?chi.value+' ':'')+t;chi.dispatchEvent(new Event('input'));chi.focus()}};rc.onend=()=>{rc=null;mb.classList.remove('on')};rc.onerror=()=>{rc=null;mb.classList.remove('on')};rc.start();mb.classList.add('on')}catch(x){rc=null;mb.classList.remove('on')}}}
/* /phrases */
window.sfCmdList=(window.sfCmdList||[]).concat([['/phrases','','Show what plain English I understand']]);
const pc=window.sfCmdExt;window.sfCmdExt=(c,a)=>{if(c==='phrases'){say('I understand about '+count()+' plain-English phrasings across '+I.length+' intents that need no model, for example:\n'+EX.slice(0,14).map(e=>'• '+e).join('\n')+'\n\nTip: tap the 🎙 mic to speak, or start typing to see matching suggestions.');return true}return pc?pc(c,a):false};
window.sfPlain.run=tryRun;
})();
;
/* JS#079 (L15148-15169) */
/* Fix: starter cards, chips and queued messages call sfChatSend directly, which skipped the
   offline command parsers (colours, backgrounds, layouts, SmartArt...) that typed messages use. */
(()=>{
const orig=window.sfChatSend;if(typeof orig!=='function'||orig.__nl)return;
const chn=document.querySelector('#chn');
const H=()=>[window.sfNL,window.sfNL2,window.sfNL3,window.sfNL4,window.sfNL5,window.sfNL6,window.sfNL7];
function wrapped(t){
 const s=String(t==null?'':t).trim();
 if(s&&s[0]!=='/'&&s.length<=200&&s.indexOf('\n')<0&&!(chn&&chn.classList.contains('stop'))){
  const l=document.querySelector('#chl'),b=document.createElement('div');b.className='cm u';b.textContent=s;
  if(l){l.appendChild(b);l.scrollTop=l.scrollHeight}
  let hit=false;
  try{for(const f of H()){if(typeof f==='function'&&f(s)){hit=true;break}}
      if(!hit&&window.sfPlain&&typeof window.sfPlain.run==='function')hit=!!window.sfPlain.run(s)}catch(e){hit=false}
  if(hit)return;
  if(b.parentNode)b.remove();
 }
 return orig.apply(this,arguments)}
wrapped.__nl=1;window.sfChatSend=wrapped;
})();
;
/* JS#080 (L15171-15181) */
/* Improvement: phone keyboards and voice typing insert en/em dashes, fancy hyphens and odd spaces.
   Normalise them so "s1–s4", "s1 — s4" and "red + yellow" all work in every command. */
(()=>{
const chi=document.querySelector('#chi');if(!chi)return;
const clean=v=>v.replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g,'-').replace(/[\u00A0\u2007\u202F\u200B]/g,' ').replace(/\uFF0B/g,'+');
chi.addEventListener('input',()=>{const v=chi.value,c=clean(v);if(c!==v){const p=chi.selectionStart;chi.value=c;try{chi.setSelectionRange(p,p)}catch(e){}}},true);
const o=window.sfChatSend;
if(typeof o==='function'&&!o.__dash){const w=function(t){return o.call(this,typeof t==='string'?clean(t):t)};w.__nl=o.__nl;w.__dash=1;window.sfChatSend=w}
})();
;
/* JS#081 (L15194-15209) */
/* Improvement: on phones the Assistant covered the slides, so a change was applied but not visible.
   After any edit the panel now drops to a small strip so the slides show; tap 👁 (or the title) to toggle. */
(()=>{
const chat=document.querySelector('#chat'),hd=document.querySelector('#chh'),l=document.querySelector('#chl');if(!chat||!hd||!l)return;
const peek=v=>{chat.classList.toggle('chpeek',v);const b=document.querySelector('#sfpk');if(b){b.textContent=v?'⬆':'👁';b.title=v?'Expand assistant':'Show slides'}
 if(!v)requestAnimationFrame(()=>l.scrollTop=l.scrollHeight)};
const b=document.createElement('button');b.id='sfpk';b.type='button';b.textContent='👁';b.title='Show slides';b.setAttribute('aria-label','Show slides / expand assistant');
b.onclick=()=>peek(!chat.classList.contains('chpeek'));
const x=document.querySelector('#chg');x?hd.insertBefore(b,x):hd.appendChild(b);
let n=l.querySelectorAll('.cm').length;
new MutationObserver(()=>{if(chat.classList.contains('chpeek'))l.scrollTop=l.scrollHeight;const ms=[...l.querySelectorAll('.cm.a')],m=ms[ms.length-1];if(!m||m.dataset.pk)return;
 if(/^(Applied|Changed|Set |Reset|Added|Moved|Deleted|Removed|Renamed|✓)/.test(m.textContent.trim())||[...m.querySelectorAll('button')].some(e=>/Undo/.test(e.textContent))){m.dataset.pk=1;if(matchMedia('(max-width:720px)').matches)peek(true)}
}).observe(l,{childList:true,subtree:true,characterData:true});
})();
;
/* JS#082 (L15211-15232) */
/* Improvement: forgiving colour commands. "Write+black s3" (typo, no "for") now means "white+black for s3".
   Runs first (window capture phase) and only touches messages that are purely colours + slide numbers. */
(()=>{
const chi=document.querySelector('#chi');if(!chi)return;
const KN='red orange yellow green blue purple pink teal navy black white grey gray brown gold cyan lime maroon cream violet indigo silver magenta beige coral turquoise crimson olive tan'.split(' ');
const ok=w=>KN.includes(w)||(window.CSS&&CSS.supports('color',w));
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const fixw=w=>{if(ok(w)||w.length<3)return ok(w)?w:null;let best=null,bd=9;KN.forEach(k=>{const d=lev(w,k);if(d<bd){bd=d;best=k}});return bd<=(w.length>5?2:1)?best:null};
const SC='(?:s\\d+|slides?\\s*\\d+)(?:\\s*(?:-|to|,|&|and)\\s*(?:s|slides?\\s*)?\\d+)*|all|every slide';
const RE=new RegExp('^\\s*([a-z]+(?:\\s*(?:\\+|,|&|/|and)\\s*[a-z]+)*)\\s+(?:for\\s+|on\\s+|in\\s+)?('+SC+')\\s*$','i');
function rewrite(t){const m=RE.exec(t);if(!m)return t;
 const parts=m[1].split(/\s*(?:\+|,|&|\/|\band\b)\s*/i).map(x=>x.toLowerCase());
 const fx=parts.map(fixw);if(fx.some(x=>!x))return t;
 const sc=m[2].toLowerCase();
 return fx.length>1?fx.join('+')+' for '+sc:'change the background to '+fx[0]+' for '+(/^s\d/.test(sc)?sc.replace(/^s/,'slide '):sc)}
const pre=()=>{const v=chi.value,r=rewrite(v);if(r!==v)chi.value=r};
window.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chn'))pre()},true);
window.addEventListener('keydown',e=>{if(e.target===chi&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)pre()},true);
const o=window.sfChatSend;if(typeof o==='function'){const w=function(t){return o.call(this,typeof t==='string'?rewrite(t):t)};w.__nl=o.__nl;w.__dash=o.__dash;window.sfChatSend=w}
})();
