;
/* JS#040 (L7681-9137) */
(()=>{const Q=s=>document.querySelector(s),X=s=>String(s??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
{const st=document.createElement('style');st.textContent=`
.cm .ch.lk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.cm .ch.lk2{grid-template-columns:repeat(2,1fr)}
.cm .ch.lk button{margin:0;min-width:0}
.cm .ch.lk button:not(.look){grid-column:1/-1}
.cm .ch button.look{display:flex;flex-direction:column;gap:4px;align-items:stretch;padding:4px;text-align:center;line-height:1.2;font-size:11px}
.cm .ch button.fp{font-size:15px;padding:6px 10px}
.look .ll{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lp{display:block;position:relative;aspect-ratio:var(--ar,16/9);border-radius:6px;overflow:hidden;padding:6px 8px;text-align:left;border:1px solid #8884}
.lp b{display:block;font-size:18px;line-height:1}
.lp em{display:block;width:38%;height:4px;border-radius:3px;margin-top:6px}
.lp u{position:absolute;right:-9px;bottom:-9px;width:36px;height:36px;border-radius:50%}
.tp{display:block;position:relative;aspect-ratio:var(--ar,16/9);overflow:hidden;border-radius:6px;border:1px solid #8886;pointer-events:none;background:var(--bg,#fff)}
.tp .slide{display:block;position:absolute;left:0;top:0;transform-origin:0 0}
.cm .ch button.look:disabled{opacity:.5}
.cm .ch button.look:hover:not(:disabled){outline:2px solid var(--up)}`;document.head.append(st)}
const LAY=['title','content','two','section','quote','statement','thanks'],themes=()=>[...Q('#theme').options].map(o=>o.value).filter(v=>v!=='custom');
const FONTS={'Georgia':'Georgia,serif','Trebuchet MS':"'Trebuchet MS',sans-serif",'Arial Black':"'Arial Black',Impact,sans-serif",'Courier New':"'Courier New',monospace",'Palatino Linotype':"'Palatino Linotype',serif",'Verdana':'Verdana,sans-serif','Times New Roman':"'Times New Roman',serif",'Impact':'Impact,sans-serif','system-ui':'system-ui,sans-serif'};
const fnt=n=>{if(!n)return;const s=String(n).split(',')[0].replace(/'/g,'').trim().toLowerCase(),k=Object.keys(FONTS).find(x=>x.toLowerCase()===s);return k?FONTS[k]:undefined};
const HX=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i,hex6=h=>{h=String(h||'').trim();if(!HX.test(h))return;h=h.toLowerCase();return h.length===4?'#'+[...h.slice(1)].map(c=>c+c).join(''):h};
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]},cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* ---- curated palettes: n name, b1/b2 background (b2 omitted = solid), fg text, ac/ac2 accents, t mood tags ---- */
const PAL=[
{n:'Midnight Blue',b1:'#0b1226',b2:'#1d3a8a',fg:'#f4f7ff',ac:'#5eead4',ac2:'#a78bfa',hf:'Georgia',bf:'Trebuchet MS',t:'dark blue navy tech corporate calm night professional cool'},
{n:'Deep Ocean',b1:'#04202e',b2:'#0b6e8a',fg:'#effcff',ac:'#7ef0ff',ac2:'#ffd166',hf:'Georgia',bf:'Trebuchet MS',t:'dark blue teal ocean sea water science calm cool marine'},
{n:'Forest Calm',b1:'#0f2a1d',b2:'#2f6b4a',fg:'#f1faf3',ac:'#b7f171',ac2:'#f4d35e',hf:'Georgia',bf:'Trebuchet MS',t:'dark green nature eco environment sustainability calm health forest'},
{n:'Sunset Glow',b1:'#4a0d4f',b2:'#c2410c',fg:'#fff8f0',ac:'#ffd166',ac2:'#ff8fab',hf:'Georgia',bf:'Trebuchet MS',t:'warm orange purple creative bold marketing sunset vibrant energetic'},
{n:'Royal Purple',b1:'#1e0b3a',b2:'#5b21b6',fg:'#faf5ff',ac:'#f0abfc',ac2:'#67e8f9',hf:'Georgia',bf:'Trebuchet MS',t:'dark purple violet luxury creative elegant premium'},
{n:'Crimson Bold',b1:'#1a0509',b2:'#8f1230',fg:'#fff5f5',ac:'#ffb703',ac2:'#ff6b6b',hf:'Arial Black',bf:'Trebuchet MS',t:'dark red bold strong powerful sales urgent energetic'},
{n:'Slate Pro',b1:'#111827',b2:'#374151',fg:'#f9fafb',ac:'#38bdf8',ac2:'#34d399',hf:'Verdana',bf:'Verdana',t:'dark gray grey slate corporate business finance serious professional neutral'},
{n:'Clean White',b1:'#ffffff',fg:'#14213d',ac:'#2563eb',ac2:'#0ea5a4',hf:'Verdana',bf:'Verdana',pt:'lines',po:5,t:'light white blue clean minimal corporate business finance simple professional'},
{n:'Paper Warm',b1:'#faf6ee',fg:'#2b2118',ac:'#b45309',ac2:'#7c2d12',hf:'Palatino Linotype',bf:'Palatino Linotype',t:'light cream beige brown warm elegant classic history literature writing academic'},
{n:'Mint Fresh',b1:'#ecfdf5',b2:'#d1fae5',fg:'#064e3b',ac:'#059669',ac2:'#f59e0b',hf:'Trebuchet MS',bf:'Trebuchet MS',t:'light green mint fresh health nature education friendly calm'},
{n:'Sky Light',b1:'#eff6ff',b2:'#dbeafe',fg:'#0f2a5c',ac:'#2563eb',ac2:'#f97316',hf:'Trebuchet MS',bf:'Trebuchet MS',t:'light blue sky friendly education school clean fresh cool'},
{n:'Blush Pink',b1:'#fff1f2',b2:'#fce7f3',fg:'#4a1d2e',ac:'#db2777',ac2:'#7c3aed',hf:'Georgia',bf:'Trebuchet MS',t:'light pink rose soft wedding beauty fashion elegant romantic'},
{n:'Sunny Yellow',b1:'#fffbeb',b2:'#fef3c7',fg:'#3b2a05',ac:'#d97706',ac2:'#0d9488',hf:'Trebuchet MS',bf:'Trebuchet MS',rad:24,t:'light yellow gold sunny playful kids fun happy warm school'},
{n:'Neon Night',b1:'#0b0014',b2:'#2a0050',fg:'#f5f0ff',ac:'#00f0ff',ac2:'#ff2bd6',hf:'Arial Black',bf:'Trebuchet MS',up:1,t:'dark neon cyberpunk gaming tech futuristic bold vibrant purple pink cyan'},
{n:'Mono Ink',b1:'#0d0d10',b2:'#1f1f24',fg:'#f4f4f6',ac:'#ffffff',ac2:'#9ca3af',hf:'Courier New',bf:'Courier New',pt:'grid',po:8,t:'dark black white monochrome minimal code developer coding hacker gray grey'},
{n:'Earth Clay',b1:'#3b2a20',b2:'#7c4a2d',fg:'#fdf6ec',ac:'#f2c14e',ac2:'#e9967a',hf:'Palatino Linotype',bf:'Trebuchet MS',t:'dark brown earth terracotta warm natural coffee food travel'},
{n:'Teal Gold',b1:'#062b2b',b2:'#0f5a5a',fg:'#f7f3e8',ac:'#e6c65a',ac2:'#7fd1c7',hf:'Georgia',bf:'Trebuchet MS',t:'dark teal green gold luxury premium finance investor elegant'},
{n:'Coral Fresh',b1:'#fff7f3',b2:'#ffe4d6',fg:'#3a1a12',ac:'#ef4444',ac2:'#0ea5e9',hf:'Trebuchet MS',bf:'Trebuchet MS',rad:20,t:'light coral orange peach warm friendly startup marketing product'},
{n:'Lavender Light',b1:'#f5f3ff',b2:'#ede9fe',fg:'#2e1065',ac:'#7c3aed',ac2:'#ec4899',hf:'Georgia',bf:'Trebuchet MS',t:'light purple lavender violet soft creative design education'},
{n:'Graphite Lime',b1:'#0f1115',b2:'#1f2937',fg:'#f3f4f6',ac:'#a3e635',ac2:'#22d3ee',hf:'Trebuchet MS',bf:'Trebuchet MS',t:'dark black lime green cyan tech startup product modern software data'}];
const COLW={blue:'blue',navy:'blue',green:'green',red:'red',orange:'orange',purple:'purple',violet:'purple',pink:'pink',yellow:'yellow',gold:'gold',teal:'teal',brown:'brown',grey:'gray',gray:'gray',black:'dark',white:'light',cyan:'teal'};
/* ---- text slots: editable text runs of a slide, in document order ---- */
const slotEls=r=>[...r.querySelectorAll('*')].filter(e=>!e.closest('svg,style,script,.ftr')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
const own=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim();
const box=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const slotsOf=h=>slotEls(box(h)).map(own);
function fillSlots(h,tx){const d=box(h),els=slotEls(d);(Array.isArray(tx)?tx:[]).forEach((t,i)=>{if(t==null||!els[i])return;const el=els[i],o=own(el),tn=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());t=String(t).replace(/\s+/g,' ').trim().slice(0,Math.max(70,Math.round(o.length*2.4)));if(!t)return;tn[0].nodeValue=t;tn.slice(1).forEach(n=>n.remove())});return d.innerHTML}
const txt=h=>box(h).textContent.replace(/\s+/g,' ').trim();
const title=h=>{const e=box(h).querySelector('h1,h2,h3');return(e?e.textContent:txt(h)).replace(/\s+/g,' ').trim().slice(0,60)};
/* ---- catalog ---- */
const nice=n=>String(n).replace(/^Full deck · /,'Student · ').replace(/ · (Complete real-life deck|Full set|Full deck)/,'').replace(/ · \d+ slides$/,'');
let _sets=null;const SETS=()=>_sets||(_sets=Object.keys(T).filter(k=>T[k].deck).map(k=>({k,n:nice(T[k].n),len:T[k].deck.length,c:T[k].c})));
const SYN={holiday:'trip group event plan',vacation:'trip group event plan',travel:'trip group event plan',birthday:'event plan',party:'event plan',family:'event plan',hobby:'student project',history:'student research project',book:'student project report',fitness:'health plan',startup:'pitch investor seed launch product',investor:'pitch seed fundraising investor',school:'student class course lesson',student:'student class project',teacher:'lesson course class parent',sales:'sales quarterly account review',marketing:'marketing campaign report',report:'review status kpi report',plan:'plan proposal',kids:'student',science:'science research physics',code:'coding developer sprint design review',software:'coding technical design sprint',team:'team retrospective welcome kickoff',budget:'budget request',wedding:'wedding event plan',trip:'trip group event',event:'event plan',company:'business annual review',business:'business annual client proposal',health:'health',research:'research proposal student',launch:'product launch',training:'training workshop course',hiring:'hiring team welcome',customer:'customer success account'};
const STOP=new Set('the a an and for of to in on about with make build create presentation deck slides slide new my our your me please from that this how what why'.split(' '));
const words=s=>String(s).toLowerCase().replace(/[^a-z0-9+&\- ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w));
function findSets(q,n=6){const w=words(q);w.slice().forEach(x=>{if(SYN[x])w.push(...SYN[x].split(' '))});const S=SETS().map(s=>{const nm=s.n.toLowerCase();let sc=0;w.forEach(x=>{if(nm.includes(x))sc+=3;else if(nm.split(/\W+/).some(y=>y.length>3&&(x.startsWith(y.slice(0,4))&&y.startsWith(x.slice(0,4)))))sc+=1.5});return{...s,sc,g:/conference talk|student|event|project|plan|workshop/.test(nm)?1:0}});S.sort((a,b)=>b.sc-a.sc||b.g-a.g||a.n.localeCompare(b.n));return S.slice(0,n)}
const bestSet=q=>{const r=findSets(q,1)[0];return r&&r.sc>0?r:SETS().find(s=>/conference talk/i.test(s.n))||SETS()[0]};
function findTpl(q,cat,n=6){const w=words(q||'');const ks=Object.keys(T).filter(k=>!T[k].deck&&('h' in T[k])&&(!cat||String(T[k].c||'').toLowerCase().includes(String(cat).toLowerCase())));const S=ks.map(k=>{const nm=(T[k].n+' '+(T[k].c||'')).toLowerCase();let sc=0;w.forEach(x=>{if(nm.includes(x))sc+=3});return{k,sc}}).filter(x=>x.sc>0||!w.length);S.sort((a,b)=>b.sc-a.sc);return S.slice(0,n).map(x=>({key:x.k,name:T[x.k].n,category:T[x.k].c||'Core',slots:slotsOf(T[x.k].h).slice(0,8).map(s=>s.slice(0,40))}))}
const cats=()=>{const m={};Object.keys(T).forEach(k=>{if(!T[k].deck){const c=T[k].c||'Core';m[c]=(m[c]||0)+1}});return Object.entries(m).filter(([c,n])=>n>=5&&!/^[A-Z][a-z]+ (student|analyst|proposal)$/.test(c)).map(([c,n])=>c+' ('+n+')').join(', ')};
/* ---- palettes ---- */
function cfgOf(p){const b1=hex6(p.b1)||'#0f172a',b2=hex6(p.b2),o={b1,b2:b2||b1,bm:b2&&b2!==b1?'g':'s',ang:Math.max(0,Math.min(360,+p.ang||135)),fg:hex6(p.fg)||'#f8fafc',ac:hex6(p.ac)||'#38bdf8',ac2:hex6(p.ac2)||'#a78bfa'};
 const bgs=[o.b1,o.b2],dk=bgs.map(lum).reduce((a,b)=>a+b)/2;const worst=Math.min(...bgs.map(b=>cr(o.fg,b)));if(worst<4.5)o.fg=dk>.35?'#111827':'#f8fafc';
 if(Math.min(...bgs.map(b=>cr(o.ac,b)))<2.6)o.ac=o.fg;
 const hf=fnt(p.hf),bf=fnt(p.bf);if(hf)o.hf=hf;if(bf)o.bf=bf;if(p.up)o.up=1;if(p.pt)o.pt=p.pt;if(p.po)o.po=p.po;if(p.rad!=null)o.rad=p.rad;return o}
const palByName=n=>{n=String(n||'').toLowerCase().trim();return PAL.find(p=>p.n.toLowerCase()===n)||PAL.find(p=>n&&p.n.toLowerCase().includes(n))};
function palHint(t){t=t.toLowerCase();const byN=PAL.find(p=>t.includes(p.n.toLowerCase()));if(byN)return byN;const w=[];(t.match(/[a-z]+/g)||[]).forEach(x=>{w.push(x);if(COLW[x])w.push(COLW[x])});if(!w.some(x=>/^(dark|light|blue|green|red|orange|purple|pink|yellow|gold|teal|brown|gray|colou?rful|vibrant|warm|cool|calm|bold|playful|elegant|minimal|corporate|professional|neon|pastel|soft|luxury|fun|modern|nature|creative|tech|clean|black|white|navy|violet|cyan|grey)$/.test(x)))return null;
 const S=PAL.map(p=>{const tg=p.t.split(' ');let sc=0;w.forEach(x=>{if(x==='colorful'||x==='colourful')return;if(tg.includes(x))sc+=2;if(x==='pastel'&&/soft|light/.test(p.t))sc+=1});return{p,sc}}).sort((a,b)=>b.sc-a.sc);return S[0].sc>0?S[0].p:null}
const moodPal=(t,skip)=>{const w=words(t);const S=PAL.filter(p=>p.n!==skip).map(p=>({p,sc:w.reduce((a,x)=>a+(p.t.split(' ').includes(x)?1:0),0)+Math.random()*.5}));S.sort((a,b)=>b.sc-a.sc);return S[0].p};
function applyPal(p,extra){const c=cfgOf(p);if(extra&&typeof extra==='object')Object.assign(c,extra);deck.cfg=c;deck.theme='custom';deck.slides.forEach(s=>{delete s.th});lastPal=p.n||'Custom'}
let lastPal='';
/* ---- sets, templates ---- */
function setSlides(key,o){const tk=T[key];if(!tk||!tk.deck)return null;o=o||{};const x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').trim(),rep=[];
 if(o.by&&tk.by){rep.push([tk.by,x(o.by)]);const f=String(o.by).trim().split(/[\s·,]+/)[0];if(f&&tk.nm)rep.push(['I am '+tk.nm,'I am '+x(f)])}
 if(o.title&&tk.tt)rep.push([tk.tt,x(o.title)]);
 const ap=s=>{s=(tk.sub||[]).reduce((r,[a,c])=>r.split(a).join(c),s);return rep.reduce((r,[a,c])=>r.split(a).join(c),s)};
 const L=tk.deck.map((k,i)=>{const nn=(tk.gn&&tk.gn[i])||T[k].sn;return{h:ap(T[k].h),...(nn?{n:ap(nn)}:{})}});
 if(o.title&&!tk.tt&&L[0])L[0].h=fillSlots(L[0].h,[String(o.title)]);return L}
function thin(L,n){n=Math.round(+n);if(!(n>=3)||n>=L.length)return L;const r=[];for(let i=0;i<n;i++){const j=Math.round(i*(L.length-1)/(n-1));if(!r.includes(L[j]))r.push(L[j])}return r}
const ix=n=>{n=Math.round(+n);return n>=1&&n<=deck.slides.length?n-1:-1};
const HTMLS={tt:1};
function mk(o){const L=LAY.includes(o.layout)?o.layout:'content',t=String(o.title||''),b=(Array.isArray(o.bullets)?o.bullets:[]).map(String).filter(Boolean),sub=String(o.subtitle||'');
 const fs=b.length>6?' style="font-size:20px"':b.length>4?' style="font-size:23px"':'',li=a=>a.map(x=>`<li>${X(x)}</li>`).join(''),E=' contenteditable="true"';
 const fill=(k,p)=>{const d=box(T[k].h);p.forEach(([s,v])=>{const e=d.querySelector(s);if(e&&v)e.textContent=v});return d.innerHTML};
 if(L==='title')return fill('title',[['h1',t],['p',sub||b[0]]]);if(L==='thanks')return fill('thanks',[['h1',t||'Thank you'],['p',sub||b[0]]]);
 if(L==='section')return fill('section',[['p',sub||b[0]],['h1',t]]);if(L==='quote')return fill('quote',[['.q span',t],['p',sub]]);if(L==='statement')return fill('statement',[['h1',t]]);
 if(L==='two'){const m=Math.ceil(b.length/2);return `<div class="s" style="justify-content:flex-start;padding-top:64px"><h2${E}>${X(t)}</h2><div class="cols"><div class="card"><ul${E}${fs}>${li(b.slice(0,m))}</ul></div><div class="card"><ul${E}${fs}>${li(b.slice(m))}</ul></div></div></div>`}
 return `<div class="s" style="justify-content:flex-start;padding-top:64px"><h2${E}>${X(t)}</h2><ul${E}${fs}>${li(b.length?b:['Add your first point'])}</ul></div>`}
const trOK=()=>[...Q('#tr').options].map(o=>o.value).filter(Boolean);
function animate(h,st){const d=box(h),s=d.querySelector('.s');if(!s)return h;[...s.children].filter(c=>c.tagName!=='STYLE'&&!c.classList.contains('orb')&&!/pointer-events:\s*none/.test(c.getAttribute('style')||'')&&(!/position:\s*absolute/.test(c.getAttribute('style')||'')||c.classList.contains('fx'))).forEach(c=>{if(st)c.dataset.an=st;else{delete c.dataset.an;delete c.dataset.ad}});return d.innerHTML}
const ANI=()=>[...Q('#anm').options].map(o=>o.value).filter(Boolean);
/* ---- look previews, motion, QA, layout swap, tolerant parsing ---- */
let statFn=()=>{};
const PH=new WeakSet();
const PAIRS=[['Classic','Georgia','Trebuchet MS'],['Modern','Trebuchet MS','Verdana'],['Editorial','Palatino Linotype','Georgia'],['Bold','Arial Black','Trebuchet MS'],['Technical','Courier New','Verdana'],['Poster','Impact','Verdana']];
const palVars=p=>{const c=cfgOf(p),bg=c.bm==='g'?`linear-gradient(${c.ang}deg,${c.b1},${c.b2})`:c.b1;return`--bg:${bg};--fg:${c.fg};--ac:${c.ac};--ac2:${c.ac2};--cd:${c.fg}18`};
const swPv=sw=>{const c=(Array.isArray(sw)?sw:[]).map(hex6).filter(Boolean);if(c.length<2)return null;return{b1:c[0],b2:c[1]===c[0]?undefined:c[1],fg:lum(c[0])>.5?'#111827':'#f8fafc',ac:c[2]||c[1],ac2:c[c.length-1]}};
const pvHtml=h=>typeof plain==='function'?plain(h):String(h).replace(/ contenteditable="[^"]*"/g,'');
const setPv=(s,title,p)=>{const L0=setSlides(s.k,{title:title||''});return{h:(L0&&L0[0]&&L0[0].h)||T[T[s.k].deck[0]].h,...(p?{vars:palVars(p)}:{})}};
const MOT={calm:{tr:'fd',an:''},dynamic:{tr:'sl',an:'flt'},none:{tr:'',an:''}};
function setMotion(m){const o=MOT[m]||MOT.calm;deck.tr=o.tr;deck.slides.forEach(s=>{delete s.tr;s.h=animate(s.h,o.an)});return o}
const autoMotion=t=>/pitch|launch|market|creative|gam(?:e|ing)|event|party|kids?|fun|festival|brand|sales|startup/i.test(t)?'dynamic':'calm';
function qa(){const els=[...document.querySelectorAll('#side .th .slide')],over=[],ph=[];
 els.forEach((el,i)=>{const R=el.getBoundingClientRect();if(!R.width)return;let bad=false;
  slotEls(el).forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.bottom>R.bottom+3||r.top<R.top-3||r.right>R.right+3||r.left<R.left-3))bad=true});
  if(bad)over.push(i+1);
  const s=deck.slides[i];if(s&&/\[[^\]]{1,40}\]|\byour (?:name|company|logo)\b|lorem ipsum|\bx{3,}\b|\bTBD\b/i.test(txt(s.h)))ph.push(i+1)});
 return{over,ph}}
const _sc={};
const slotCount=(k,h)=>{let n=k?_sc[k]:undefined;if(n==null){const t=String(h).replace(/<(style|script|svg)\b[\s\S]*?<\/\1>/gi,'');n=(t.match(/>[^<>]*[^\s<>][^<>]*</g)||[]).length;if(k)_sc[k]=n}return n};
function similarTpl(i,n){const cur0=deck.slides[i].h,cnt=slotCount(null,cur0),seen=new Set();
 const ks=Object.keys(T).filter(k=>!T[k].deck&&('h' in T[k])&&!/\+/.test(T[k].c||''));
 for(let a=ks.length-1;a>0&&a>ks.length-451;a--){const b=Math.floor(Math.random()*(a+1));[ks[a],ks[b]]=[ks[b],ks[a]]}
 return ks.slice(-450).filter(k=>T[k].h!==cur0).map(k=>({k,d:Math.abs(slotCount(k,T[k].h)-cnt)+Math.random()*.9})).filter(x=>x.d<2.9).sort((a,b)=>a.d-b.d).filter(x=>{const nm=T[x.k].n;if(seen.has(nm))return false;seen.add(nm);return true}).slice(0,n||5)}
function salvage(s){const ai=s.search(/"actions"\s*:\s*\[/);if(ai<0)return null;let i=s.indexOf('[',ai)+1,d=0,st=-1,q=false,esc=false;const acts=[];
 for(;i<s.length;i++){const c=s[i];if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')q=false;continue}
  if(c==='"'){q=true;continue}
  if(c==='{'){if(d===0)st=i;d++}else if(c==='}'){if(d>0){d--;if(d===0&&st>=0){try{acts.push(JSON.parse(s.slice(st,i+1)))}catch(e){}st=-1}}}else if(c===']'&&d===0)break}
 if(!acts.length)return null;const rm=s.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);let reply='';try{reply=rm?JSON.parse('"'+rm[1]+'"'):''}catch(e){}
 return{reply,actions:acts.filter(x=>!(x&&LOOKUP.has(x.type))),lookup:acts.filter(x=>x&&LOOKUP.has(x.type)),salvaged:1}}
/* ---- actions ---- */
const LOOKUP=new Set(['get_set','search_sets','search_templates','similar_templates','catalog','inspect_template','inspect_slide','deck_overview','user_activity','my_templates']);
const okSet=k=>{if(T[k]&&T[k].deck)return k;const s=SETS().find(x=>x.n.toLowerCase()===String(k||'').toLowerCase()||x.k===k);return s?s.k:null};
const arr=v=>Array.isArray(v)?v:[];
function apply(a){if(!a||typeof a!=='object')return null;const S=deck.slides;let i;if(window.sfX&&window.sfX.has(a.type))return window.sfX.run(a);
 switch(a.type){
 case'build_deck':{const l=arr(a.slides).slice(0,40).map((s,k)=>({h:mk(k===0&&!s.layout?{...s,layout:'title'}:s),...(s.notes?{n:String(s.notes)}:{})}));if(!l.length)return null;deck.slides=l;if(a.title)deck.name=String(a.title).slice(0,120);if(themes().includes(a.theme)){deck.theme=a.theme;delete deck.cfg}cur=0;return`Built ${l.length} slides`}
 case'_build':{deck.slides=a.slides;cur=0;deck.name=a.name;const p=palByName(a.pal);if(p)applyPal(p);deck.foot=String(a.name).slice(0,60);deck.num=true;const mo=a.motion||'calm';setMotion(mo);return`Built “${a.name}”: ${a.slides.length} slides · ${a.setName} structure · ${a.pal} colours · ${mo==='dynamic'?'slide transitions + float-in animation':mo==='none'?'no motion':'fade transitions'} · slide numbers`}
 case'use_set':{const k=okSet(a.key);if(!k)return null;let L=setSlides(k,{title:a.title,by:a.by});L=thin(L,a.slides);L.forEach(s=>PH.add(s));const m=String(a.mode||'replace');
  if(m==='append'){S.push(...L);cur=S.length-L.length}else if(m==='after'){S.splice(cur+1,0,...L);cur=cur+1}else{deck.slides=L;cur=0;if(a.title)deck.name=String(a.title).slice(0,120)}
  if(m!=='append'&&m!=='after'){const ss=SETS().find(x=>x.k===k);LB={topic:deck.name,set:ss,pal:lastPal,n:0,idx:0}}return`Inserted the “${nice(T[k].n)}” set (${L.length} slides)`}
 case'add_template':{const k=T[a.key]&&!T[a.key].deck?a.key:null;if(!k)return null;let h=T[k].h;if(arr(a.texts).length)h=fillSlots(h,a.texts);const p=a.after!=null&&ix(a.after)>=0?ix(a.after)+1:(a.after===0?0:S.length);S.splice(p,0,{h});cur=p;return`Added template “${T[k].n.slice(0,44)}” as slide ${p+1}`}
 case'fill_slide':i=ix(a.index);if(i<0)return null;S[i].h=fillSlots(S[i].h,a.texts);PH.delete(S[i]);if(window.sfDirector)try{window.sfDirector.fitSlide(i)}catch(e){}if(a.notes)S[i].n=String(a.notes);return`Wrote slide ${i+1}`;
 case'add_slide':{const p=a.after!=null&&ix(a.after)>=0?ix(a.after)+1:S.length;S.splice(p,0,{h:mk(a),...(a.notes?{n:String(a.notes)}:{})});cur=p;return`Added slide ${p+1}`}
 case'edit_slide':i=ix(a.index);if(i<0)return null;{const o=S[i],d=box(o.h),old={t:(d.querySelector('h1,h2')||{}).textContent,b:[...d.querySelectorAll('li')].map(x=>x.textContent)};
  S[i]={...o,h:mk({layout:a.layout||(o.h.includes('<h1')?'title':'content'),title:a.title??old.t,bullets:a.bullets??old.b,subtitle:a.subtitle})};cur=i;return`Edited slide ${i+1}`}
 case'delete_slide':i=ix(a.index);if(i<0||S.length<2)return null;S.splice(i,1);cur=Math.min(cur,S.length-1);return`Deleted slide ${i+1}`;
 case'move_slide':{const f=ix(a.from),t=ix(a.to);if(f<0||t<0||f===t)return null;const[x]=S.splice(f,1);S.splice(t,0,x);cur=t;return`Moved slide ${f+1} to ${t+1}`}
 case'duplicate_slide':i=ix(a.index);if(i<0)return null;S.splice(i+1,0,JSON.parse(JSON.stringify(S[i])));cur=i+1;return`Duplicated slide ${i+1}`;
 case'set_theme':if(!themes().includes(a.theme))return null;deck.theme=a.theme;S.forEach(s=>{delete s.th});return`Theme: ${a.theme}`;
 case'set_design':{const ch=[],p=a.palette?palByName(a.palette):null,ex={};['b1','b2','fg','ac','ac2'].forEach(k=>{const v=hex6(a[k]);if(v)ex[k]=v});
  if(p){applyPal(p);ch.push(p.n)}else if(Object.keys(ex).length){const o=deck.cfg||{},keep={};['hf','bf','ts','up','hw','ls','pm','rad','pt','po','wm','wp'].forEach(k=>{if(o[k]!=null)keep[k]=o[k]});applyPal({b1:ex.b1||o.b1,b2:ex.b2||(ex.b1?undefined:o.b2),fg:ex.fg||o.fg,ac:ex.ac||o.ac,ac2:ex.ac2||o.ac2,ang:a.ang!=null?a.ang:o.ang},keep);lastPal='Custom';ch.push('custom colours')}
  const c=deck.cfg=deck.cfg||{},hf=fnt(a.heading_font),bf=fnt(a.body_font);
  if(hf){c.hf=hf;ch.push('heading font')}if(bf){c.bf=bf;ch.push('body font')}
  if(a.text_size!=null){c.ts=Math.max(70,Math.min(140,+a.text_size||100));ch.push('text size')}
  if(a.uppercase!=null){c.up=a.uppercase?1:0;ch.push('caps')}
  if(['400','700','900'].includes(String(a.heading_weight))){c.hw=String(a.heading_weight);ch.push('weight')}
  if(a.letter_spacing!=null){c.ls=Math.max(-3,Math.min(10,+a.letter_spacing||0));ch.push('spacing')}
  if(a.margins!=null){c.pm=Math.max(40,Math.min(160,+a.margins||100));ch.push('margins')}
  if(a.radius!=null){c.rad=Math.max(0,Math.min(40,+a.radius||0));ch.push('corners')}
  if(a.pattern!=null&&['','none','dots','grid','lines'].includes(String(a.pattern))){c.pt=a.pattern==='none'?'':a.pattern;if(a.pattern_strength)c.po=Math.max(3,Math.min(40,+a.pattern_strength));ch.push('pattern')}
  if(a.watermark!=null){c.wm=String(a.watermark).slice(0,80);if(['br','bl','tr','tl'].includes(a.watermark_corner))c.wp=a.watermark_corner;ch.push('watermark')}
  if(!ch.length)return null;return`Design: ${ch.join(', ')}`}
 case'set_footer':{if(a.text!=null)deck.foot=String(a.text).slice(0,80);if(a.numbers!=null)deck.num=!!a.numbers;return deck.foot||deck.num?'Footer / slide numbers updated':'Footer removed'}
 case'set_transition':{const s=String(a.style||'');const v=s==='none'||s===''?'':trOK().includes(s)?s:null;if(v===null)return null;i=a.index!=null?ix(a.index):-2;if(i===-1)return null;if(i>=0){if(v)S[i].tr=v;else S[i].tr='none';return`Transition on slide ${i+1}`}deck.tr=v;return v?'Transition set for the deck':'Transitions off'}
 case'animate':{const st=String(a.style||'');if(st&&st!=='none'&&!ANI().includes(st))return null;const v=st==='none'?'':st;i=a.index!=null?ix(a.index):-2;if(i===-1)return null;(i>=0?[S[i]]:S).forEach(s=>{s.h=animate(s.h,v)});return v?'Animations added':'Animations cleared'}
 case'autoplay':deck.auto=Math.max(0,Math.min(600,+a.seconds||0));if(a.loop!=null)deck.loop=!!a.loop;return deck.auto?`Auto-advance every ${deck.auto}s`:'Auto-advance off';
 case'add_chart':{const ty=['bar','hbar','line','area','donut'].includes(a.chart)?a.chart:(a.chart==='pie'?'donut':'bar');const L=arr(a.labels).map(x=>String(x).replace(/\|/g,'/').slice(0,20)),V=arr(a.values).map(Number);const n=Math.min(L.length,V.length,12);if(n<2||V.slice(0,n).some(v=>!isFinite(v)))return null;
  const ch=`<div class="fx" style="left:130px;top:150px;width:700px;height:340px">${window.sfChart(ty,L.slice(0,n),V.slice(0,n),'height:100%')}</div>`;i=a.index!=null?ix(a.index):-1;
  if(i>=0){S[i].h+=ch;cur=i;return`Chart added to slide ${i+1}`}const p=Math.min(S.length,cur+1);S.splice(p,0,{h:`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2 contenteditable="true">${X(a.title||'Chart')}</h2></div>`+ch});cur=p;return`Added a ${ty} chart slide`}
 case'set_notes':i=ix(a.index);if(i<0)return null;S[i].n=String(a.text||'');cur=i;return`Notes added to slide ${i+1}`;
 case'rename_deck':deck.name=String(a.name||'').slice(0,120)||deck.name;return'Renamed deck';
 case'replace_text':{const f=String(a.find||'');if(!f)return null;let n=0;S.forEach(s=>{const d=box(s.h),w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode())if(t.nodeValue.includes(f)){n++;t.nodeValue=t.nodeValue.split(f).join(String(a.with??''))}s.h=d.innerHTML});return n?`Replaced in ${n} place(s)`:null}
 case'go':i=ix(a.index);if(i<0)return null;cur=i;return`Opened slide ${i+1}`;
 case'swap_template':{i=ix(a.index);const k=T[a.key]&&!T[a.key].deck?a.key:null;if(i<0||!k)return null;const sl=slotsOf(S[i].h);S[i]={...S[i],h:fillSlots(T[k].h,sl)};PH.delete(S[i]);cur=i;return`Slide ${i+1} now uses “${T[k].n.slice(0,40)}”`}
 case'set_motion':{const p=['calm','dynamic','none'].includes(a.preset)?a.preset:null;if(!p)return null;setMotion(p);return p==='none'?'Motion off':p==='dynamic'?'Dynamic motion: slide transitions + float-in animations':'Calm motion: fade transitions'}
 case'fit_text':{const c=deck.cfg=deck.cfg||{};let ts=c.ts||100,n=0;while(n<4&&ts>76&&qa().over.length){ts-=8;c.ts=ts;render();n++}const left=qa().over;return n?`Text size ${ts}%${left.length?` · slide${left.length>1?'s':''} ${left.join(', ')} still ${left.length>1?'need':'needs'} shorter text`:' · everything fits'}`:'Everything already fits'}
 case'sc_deck_title':{const t=String(a.text||'').trim().slice(0,120);if(!t)return null;deck.name=t;let msg='Presentation title → “'+t+'”';if(S[0]){const d=box(S[0].h),e=d.querySelector('h1');if(e){e.textContent=t;S[0].h=d.innerHTML;PH.delete(S[0]);msg+=' (also on slide 1)'}}return msg}
 case'sc_title':{i=ix(a.index);if(i<0)return null;const d=box(S[i].h),e=d.querySelector('h1,h2,h3')||d.querySelector('.q span');if(!e)return null;const t=String(a.text||'').trim().slice(0,200);if(!t)return null;e.textContent=t;S[i].h=d.innerHTML;PH.delete(S[i]);cur=i;return`Slide ${i+1} title → “${t.slice(0,50)}”`}
 case'sc_sub':{i=ix(a.index);if(i<0)return null;const d=box(S[i].h),hd=d.querySelector('h1,h2,h3');let e=[...d.querySelectorAll('p')].find(x=>!x.closest('table,li')&&(!hd||(hd.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING)));
  if(!e){if(!hd)return null;e=document.createElement('p');e.setAttribute('contenteditable','true');e.style.cssText='font-size:22px;margin:0 0 12px;opacity:.85';hd.after(e)}
  e.textContent=String(a.text||'').trim().slice(0,240);S[i].h=d.innerHTML;cur=i;return`Slide ${i+1} subtitle updated`}
 case'sc_bullet_add':{i=ix(a.index);if(i<0)return null;const tx=arr(a.texts).map(x=>String(x).trim()).filter(Boolean).slice(0,12);if(!tx.length)return null;const d=box(S[i].h);
  let ul=[...d.querySelectorAll('ul,ol')].sort((x,y)=>x.children.length-y.children.length)[0];
  if(!ul){ul=document.createElement('ul');ul.setAttribute('contenteditable','true');const hd=d.querySelector('h1,h2,h3'),root=d.querySelector('.s')||d;if(hd&&hd.parentNode===root)hd.after(ul);else root.append(ul)}
  tx.forEach(t=>{const li=document.createElement('li');li.textContent=t.slice(0,200);ul.append(li)});S[i].h=d.innerHTML;PH.delete(S[i]);cur=i;return`Added ${tx.length} bullet${tx.length>1?'s':''} to slide ${i+1}`}
 case'sc_bullet_del':{i=ix(a.index);if(i<0)return null;const d=box(S[i].h),lis=[...d.querySelectorAll('li')],k=(+a.n||0)-1;if(k<0||!lis[k])return null;const t=lis[k].textContent.trim().slice(0,40),ul=lis[k].parentNode;lis[k].remove();if(ul&&ul.tagName==='UL'&&!ul.children.length)ul.remove();S[i].h=d.innerHTML;cur=i;return`Removed bullet ${k+1} from slide ${i+1} (“${t}”)`}
 case'sc_replace':{const f=String(a.find||'');if(!f)return null;const re=new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),w=String(a.with??'');let n=0;const idx=a.index>0?[ix(a.index)]:S.map((_,k)=>k);if(idx.some(k=>k<0))return null;
  idx.forEach(k=>{const d=box(S[k].h),tw=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let t;const nodes=[];while(t=tw.nextNode())nodes.push(t);nodes.forEach(t=>{if(re.test(t.nodeValue)){re.lastIndex=0;t.nodeValue=t.nodeValue.replace(re,()=>{n++;return w})}re.lastIndex=0});S[k].h=d.innerHTML});
  return n?`Replaced “${f.slice(0,30)}” with “${w.slice(0,30)}” (${n} place${n>1?'s':''}${a.index>0?' on slide '+a.index:''})`:null}
 case'sc_theme':{i=ix(a.index);if(i<0)return null;if(a.theme){if(!themes().includes(a.theme))return null;S[i].th=a.theme;cur=i;return`Slide ${i+1} theme: ${a.theme}`}delete S[i].th;cur=i;return`Slide ${i+1} now uses the deck theme`}
 case'sc_case':{i=ix(a.index);if(i<0)return null;const md=a.mode,f=md==='upper'?x=>x.toUpperCase():md==='lower'?x=>x.toLowerCase():x=>x.toLowerCase().replace(/(^|[\s\-–—(])(\p{L})/gu,(_,b,c)=>b+c.toUpperCase());
  const d=box(S[i].h),roots=a.all?[d]:[...d.querySelectorAll('h1,h2,h3')].slice(0,1);if(!roots.length)return null;roots.forEach(r=>{const tw=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let t;const ns=[];while(t=tw.nextNode())ns.push(t);ns.forEach(t=>{t.nodeValue=f(t.nodeValue)})});S[i].h=d.innerHTML;cur=i;return`Slide ${i+1} ${a.all?'text':'title'} → ${md==='upper'?'UPPERCASE':md==='lower'?'lowercase':'Capitalized'}`}
 case'sc_clear':{i=ix(a.index);if(i<0)return null;const d=box(S[i].h),hd=d.querySelector('h1,h2,h3');let n=0;d.querySelectorAll('li').forEach(x=>{x.remove();n++});d.querySelectorAll('ul,ol').forEach(x=>{if(!x.children.length)x.remove()});d.querySelectorAll('p').forEach(x=>{if(!x.closest('h1,h2,h3')&&!x.closest('table')){x.remove();n++}});if(!n)return null;S[i].h=d.innerHTML;cur=i;return`Cleared slide ${i+1}${hd?' (kept the title)':''}`}
 case'sc_swap':{const x=ix(a.a),y=ix(a.b);if(x<0||y<0||x===y)return null;[S[x],S[y]]=[S[y],S[x]];cur=y;return`Swapped slides ${x+1} and ${y+1}`}
 case'sc_bg':{const idx=arr(a.indexes).map(ix).filter(k=>k>=0);if(!idx.length)return null;const css=String(a.css||'');
  idx.forEach(k=>{const d=box(S[k].h);let r=d.querySelector('.s');if(!r){r=document.createElement('div');r.className='s';d.insertBefore(r,d.firstChild)}
   ['background','background-image','background-color'].forEach(q=>r.style.removeProperty(q));if(css){r.style.background=css;const c0=(css.match(/#[0-9a-f]{6}/i)||[])[0];if(c0){r.style.color=scLum(c0)>.5?'#111827':'#ffffff';r.dataset.scc='1'}}
   else{if(r.dataset.scc){r.style.removeProperty('color');delete r.dataset.scc}}
   S[k].h=d.innerHTML});cur=idx[0];const w=idx.length>1?'Slides '+idx.map(k=>k+1).join(', '):'Slide '+(idx[0]+1);
  return css?`${w} background → ${a.label||css}`:`${w} background reset to the theme`}
 case'sc_tcolor':{i=ix(a.index);if(i<0)return null;const d=box(S[i].h),els=scTextEls(d,a.target);if(!els.length)return null;els.forEach(e=>{e.style.color=a.css});S[i].h=d.innerHTML;cur=i;return`Slide ${i+1} ${a.target==='all'?'text':a.target==='sub'?'subtitle':a.target==='bullet'?'bullets':'title'} colour → ${a.label||a.css}`}
 case'sc_fmt':{i=ix(a.index);if(i<0)return null;const d=box(S[i].h),els=scTextEls(d,a.target);if(!els.length)return null;
  let base=[];if(a.abs!=null||a.factor!=null){const tmp=document.createElement('div');tmp.className='slide';tmp.setAttribute('style','position:fixed;left:-99999px;top:0;visibility:hidden');if(S[i].th)tmp.setAttribute('data-th',S[i].th);tmp.innerHTML=S[i].h;document.body.appendChild(tmp);
   const te=scTextEls(tmp,a.target);base=te.map(e=>parseFloat(getComputedStyle(e).fontSize));tmp.remove()}
  els.forEach((e,j)=>{Object.keys(a.props||{}).forEach(p=>{e.style[p]=a.props[p]});
   if(a.abs!=null)e.style.fontSize=a.abs+'px';else if(a.factor!=null){const b=base[j]||({H1:64,H2:46,H3:30}[e.tagName]||26);e.style.fontSize=Math.max(10,Math.min(220,Math.round(b*a.factor)))+'px'}});
  S[i].h=d.innerHTML;cur=i;return`Slide ${i+1} ${a.target==='all'?'text':a.target==='sub'?'subtitle':a.target==='bullet'?'bullets':'title'}: ${a.msg||'updated'}`}
 case'sc_addtext':{i=ix(a.index);if(i<0)return null;const t=String(a.text||'').trim();if(!t)return null;const d=box(S[i].h),n=d.querySelectorAll('.fx').length,top=Math.min(430,150+n*70);
  d.insertAdjacentHTML('beforeend',`<div class="fx" contenteditable="true" style="left:120px;top:${top}px;width:520px;font-size:32px;padding:28px 10px 10px">${X(t)}</div>`);S[i].h=d.innerHTML;cur=i;return`Slide ${i+1}: added text “${t.slice(0,40)}”`}
 case'sc_shape':{i=ix(a.index);if(i<0)return null;const d=box(S[i].h),cs=scCircles(d),op=a.op;
  if(op==='add'){const sz=+a.size||180,n=cs.length,p=arr(a.pos);let L=380+(n%3)*50,T2=170+(n%3)*40;if(p.includes('left'))L=60;if(p.includes('right'))L=960-sz-60;if(p.includes('top'))T2=40;if(p.includes('bottom'))T2=540-sz-40;if(p.includes('center')){L=Math.round((960-sz)/2);T2=Math.round((540-sz)/2)}
   d.insertAdjacentHTML('beforeend',`<div class="fx ed" contenteditable="true" style="left:${L}px;top:${T2}px;width:${sz}px;height:${sz}px;border-radius:50%;background:${a.css||'linear-gradient(135deg,var(--ac),var(--ac2))'}"></div>`);S[i].h=d.innerHTML;cur=i;return`Slide ${i+1}: added a ${a.label?a.label+' ':''}circle`}
  const els=arr(a.which).map(k=>cs[k]).filter(Boolean);if(!els.length)return null;
  els.forEach(o=>{const e=o.el,st=e.style;
   if(op==='del')e.remove();
   else if(op==='color'){if((st.border||st.borderWidth)&&!st.background)st.borderColor=a.css;else{['background','background-image','background-color'].forEach(q=>st.removeProperty(q));st.background=a.css}}
   else if(op==='size'){const nw=Math.round(Math.max(30,Math.min(1400,a.abs!=null?a.abs:o.w*a.factor)));st.width=st.height=nw+'px'}
   else if(op==='move'){if(a.center){st.left=Math.round((960-o.w)/2)+'px';st.top=Math.round((540-o.w)/2)+'px';st.right='auto';st.bottom='auto';st.transform=''}
    else{const m=(st.transform||'').match(/translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/);const x=(m?+m[1]:0)+(a.dx||0),y=(m?+m[2]:0)+(a.dy||0);st.transform=`translate(${x}px,${y}px)`}}
   else if(op==='opac')st.opacity=String(a.value)});
  S[i].h=d.innerHTML;cur=i;const nm=a.name||'circle';
  return op==='del'?`Slide ${i+1}: removed ${nm}`:op==='color'?`Slide ${i+1}: ${nm} colour → ${a.label||a.css}`:op==='size'?`Slide ${i+1}: ${nm} resized`:op==='move'?`Slide ${i+1}: moved ${nm}`:`Slide ${i+1}: ${nm} opacity → ${Math.round(a.value*100)}%`}
 case'sc_add_slide':{const pos=Math.max(0,Math.min(S.length,+a.pos||0));S.splice(pos,0,{h:mk({layout:'content',title:String(a.title||'New slide').slice(0,120),bullets:arr(a.bullets).slice(0,10)})});cur=pos;return`Added slide ${pos+1}`}

 case'present':setTimeout(()=>Q('#play').click(),50);return'Starting presentation'}
 return null}
/* ---- lookups the model can call ---- */
function lookup(l){try{if(window.sfDirector&&window.sfDirector.isLookup(l.type))return window.sfDirector.lookup(l);if(l.type==='search_sets')return{sets:findSets(l.query||'',+l.limit||8).map(s=>({key:s.k,name:s.n,slides:s.len}))};
 if(l.type==='search_templates')return{templates:findTpl(l.query,l.category,Math.min(10,+l.limit||6))};
 if(l.type==='similar_templates'){const i=ix(l.index);if(i<0)return{error:'bad index'};return{templates:similarTpl(i,6).map(x=>({key:x.k,name:T[x.k].n,category:T[x.k].c||'Core',slots:slotsOf(T[x.k].h).slice(0,8).map(s=>s.slice(0,40))}))}}
 if(l.type==='get_set'){const k=okSet(l.key||l.name);if(!k)return{error:'unknown set'};return{key:k,name:nice(T[k].n),slides:T[k].deck.map((x,i)=>({n:i+1,title:title(T[x].h),slots:slotsOf(T[x].h).slice(0,9).map(s=>s.slice(0,50))}))}}}catch(e){}return{error:'bad lookup'}}
/* ---- offline designer (no model needed) ---- */
let W=null,LB=null,alt=0;
const isBuild=t=>/\b(?:presentation|deck|slideshow|slides)\b/i.test(t)&&/\b(?:make|build|create|generate|design|prepare|write|draft|put together|need|want|give me|do)\b/i.test(t)&&!/^\s*(?:delete|remove|move|duplicate|copy|go|open|replace|notes?|animate|add)\b/i.test(t);
function parseBrief(t){const n=(t.match(/(\d{1,2})\s*[- ]?\s*(?:slides?|pages?)/i)||[])[1];let tp=(t.match(/\b(?:about|on|regarding|covering|titled|called)\s+(.+)$/i)||t.match(/\bfor\s+(.+)$/i)||[])[1]||t.replace(/^.*?\b(?:presentation|deck|slideshow|slides)\b\s*/i,'');
 tp=tp.replace(/\b(?:with (?:a|an|the)?\s*\w*\s*(?:colou?rs?|theme|palette|look|style)|using|in (?:a |an |the )?[\w\s-]{0,24}?(?:theme|style|look|colou?rs?|palette)|make it|and use|colou?rs?\b|theme\b|palette\b|style\b|\d{1,2}\s*slides?)\b.*$/i,'').replace(/[.!?"“”]+\s*$/,'').replace(/^(?:a|an|the)\s+/i,'').trim().slice(0,80);
 return{n:n?+n:0,topic:tp?tp.charAt(0).toUpperCase()+tp.slice(1):''}}
const lightP=p=>lum(hex6(p.b1))>.5;
function palOpts(topic,skip){const w=words(topic);const S=PAL.filter(p=>p.n!==skip).map(p=>({p,sc:w.reduce((a,x)=>a+(p.t.split(' ').includes(x)?1:0),0)+Math.random()*.9})).sort((a,b)=>b.sc-a.sc).map(x=>x.p);const r=S.slice(0,4);if(!r.some(lightP))r.push(S.find(lightP));if(!r.some(p=>!lightP(p)))r.push(S.find(p=>!lightP(p)));for(const p of S){if(r.length>=6)break;if(!r.includes(p))r.push(p)}return r.filter(Boolean).slice(0,6)}
const swOf=p=>[p.b1,p.b2||p.b1,p.ac];
const palAsk=(topic,skip)=>({options:[...palOpts(topic,skip).map(p=>({label:p.n,value:'Palette: '+p.n,sw:swOf(p),pv:p})),{label:'✨ Surprise me',value:'Palette: surprise'},{label:'⚡ Decide everything for me',value:'Palette: auto'}]});
function wiz(){if(!W.pal&&W.asked<1){W.asked=1;return{reply:`Nice, “${W.topic}”. First pick a colour look:`,ask:palAsk(W.topic),actions:[]}}
 if(!W.set&&W.asked<2){W.asked=2;const c=findSets(W.text||W.topic,4);return{reply:'Now a slide structure. These complete sets fit best:',ask:{options:[...c.map(s=>({label:`${s.n} (${s.len})`,value:'Structure: '+s.n,pv:setPv(s,W.topic,W.pal)})),{label:'✨ Best match',value:'Structure: best'}]},actions:[]}}
 if(!W.motion&&W.asked<3){W.asked=3;return{reply:'Last choice: how much motion?',ask:{options:[{label:'Calm · fade',value:'Motion: calm'},{label:'Dynamic · slide + float-in',value:'Motion: dynamic'},{label:'None',value:'Motion: none'}]},actions:[]}}
 return finish()}
function finish(){const b=W;W=null;const s=b.set||bestSet(b.text||b.topic),pal=b.pal||moodPal(b.topic);let L=setSlides(s.k,{title:b.topic});if(!L)return{reply:'I couldn’t load that structure.',actions:[]};L=thin(L,b.n);const mo=b.motion||autoMotion(b.topic+' '+(b.text||''));LB={topic:b.topic,set:s,pal:pal.n,n:b.n,idx:0,motion:mo};
 return{reply:'The structure, colours and styling are set. The wording is placeholder text until you connect a model with ⚙, or edit it by hand.',actions:[{type:'_build',slides:L,name:b.topic,pal:pal.n,setName:s.n,motion:mo}],build:1}}
const TRN=()=>[...Q('#tr').options].filter(o=>o.value).map(o=>[o.value,o.textContent.toLowerCase()]);
const ANN=()=>[...Q('#anm').options].filter(o=>o.value).map(o=>[o.value,o.textContent.toLowerCase()]);
const FWORD={serif:'Georgia',elegant:'Palatino Linotype',classic:'Palatino Linotype',mono:'Courier New',code:'Courier New',bold:'Arial Black',impact:'Impact',modern:'Trebuchet MS',clean:'Verdana',sans:'Trebuchet MS',friendly:'Trebuchet MS',formal:'Times New Roman'};
/* ---- Slide commands: 35 shorthand commands (20 + 15 in v2 below) (s1 / slide1 / slide 1), typo tolerant, "not finding" replies ---- */
const SCS={"slide":["slide","slides","sld","page"],"presentation":["presentation","deck","slideshow","ppt","powerpoint","presentaion"],"title":["title","heading","header","headline","retitle","rename","name"],"subtitle":["subtitle","subheading","tagline","caption"],"bullet":["bullet","bullets","point","points","item"],"delete":["delete","remove","erase","del","drop"],"duplicate":["duplicate","copy","clone","dup"],"move":["move","shift","reorder","relocate"],"swap":["swap","exchange","interchange"],"notes":["notes","note","speaker"],"replace":["replace","substitute"],"theme":["theme"],"transition":["transition","transitions"],"animate":["animate","animation","animations"],"chart":["chart","graph"],"upper":["uppercase","upper","caps"],"lower":["lowercase","lower"],"capital":["capitalize","capitalise","titlecase"],"clear":["clear","empty","wipe","reset","blank"],"open":["open","show","view","go","goto","jump","visit"],"read":["read","summarize","summarise","summary","content","contents","describe"],"add":["add","insert","create","append","new"],"change":["change","set","update","edit","modify","make"],"after":["after","following"],"before":["before"],"to":["to","into"],"as":["as"],"with":["with","by"],"ctype":["bar","hbar","line","area","donut","pie"],"help":["commands","command","shortcuts","cheatsheet"],"all":["all","everything","whole","text"]},SCT={"slide":["lside","lide","sslide","slade","alide","aslide","silde","sllide","slede","clide","cslide","sldie","slde","sliide","slode","dlide","silide","slied","slie","slidde","lsides","lides","sslides","slades","alides","aslides","sildes","sides","lsd","ssld","ald","asld","sdl","slld","cld","csld","apge","age","ppage","pege","lage","lpage","pgae","pge"],"presentation":["rpesentation","resentation","ppresentation","prasentation","lresentation","lpresentation","persentation","pesentation","prresentation","prisentation","oresentation","opresentation","prseentation","prsentation","preesentation","prosentation","pdesentation","pdresentation","preesntation","preentation","edck","eck","ddeck","dack","ceck","cdeck","dcek","dck","lsideshow","lideshow","sslideshow","sladeshow","alideshow","aslideshow","sildeshow","sideshow","ptp","pppt","lpt","lppt","opt","oppt","pptt","plt","opwerpoint","owerpoint","ppowerpoint","pawerpoint","lowerpoint","lpowerpoint","pwoerpoint","pwerpoint","rpesentaion","resentaion","ppresentaion","prasentaion","lresentaion","lpresentaion","persentaion","pesentaion"],"title":["ittle","itle","ttitle","tatle","fitle","ftitle","ttile","ttle","tiitle","tetle","gitle","gtitle","tilte","tittle","totle","hitle","tjitle","titel","tite","titlle","ehading","eading","hheading","haading","beading","bheading","haeding","hading","ehader","eader","hheader","haader","beader","bheader","haeder","hader","ehadline","eadline","hheadline","haadline","beadline","bheadline","haedline","hadline","ertitle","etitle","rretitle","ratitle","detitle","dretitle","rteitle","rtitle","ername","ename","rrename","raname","dename","drename","rneame","rname","anme","ame","nname","neme","bame","bname","nmae","nme"],"subtitle":["usbtitle","ubtitle","ssubtitle","sabtitle","aubtitle","asubtitle","sbutitle","sbtitle","suubtitle","sebtitle","cubtitle","csubtitle","sutbitle","sutitle","subbtitle","sibtitle","dubtitle","shubtitle","subittle","subitle","usbheading","ubheading","ssubheading","sabheading","aubheading","asubheading","sbuheading","sbheading","atgline","agline","ttagline","tegline","fagline","ftagline","tgaline","tgline","acption","aption","ccaption","ception","daption","dcaption","cpation","cption"],"bullet":["ubllet","ullet","bbullet","ballet","fullet","fbullet","blulet","bllet","buullet","bellet","gullet","gbullet","bulelt","bulet","bulllet","billet","hullet","bhullet","bullte","bollet","ubllets","ullets","bbullets","ballets","fullets","fbullets","blulets","bllets","opint","oint","ppoint","loint","lpoint","piont","pooint","peint","opints","oints","ppoints","paints","loints","lpoints","pionts","pints","tiem","tem","iitem","atem","jtem","jitem","ietm","iem"],"delete":["edlete","elete","ddelete","dalete","celete","cdelete","dleete","dlete","deelete","dilete","eelete","edelete","deelte","deete","dellete","dolete","felete","deltee","delte","deleete","ermove","emove","rremove","ramove","demove","dremove","rmeove","rmove","rease","rase","eerase","arase","drase","derase","earse","ease","edl","ddel","dal","cel","cdel","dle","deel","dil","rdop","rop","ddrop","drap","crop","cdrop","dorp","dop"],"duplicate":["udplicate","uplicate","dduplicate","daplicate","cuplicate","cduplicate","dpulicate","dplicate","duuplicate","deplicate","euplicate","eduplicate","dulpicate","dulicate","dupplicate","diplicate","fuplicate","dhuplicate","dupilcate","dupicate","ocpy","opy","ccopy","capy","dopy","dcopy","cpoy","cpy","lcone","lone","cclone","clane","dlone","dclone","colne","cone","udp","ddup","dap","cup","cdup","dpu","duup","dep"],"move":["omve","ove","mmove","mave","hove","hmove","mvoe","mve","moove","meve","jove","jmove","moev","moe","movve","mive","kove","miove","mov","movee","hsift","hift","sshift","shaft","ahift","ashift","sihft","sift","erorder","eorder","rreorder","raorder","deorder","dreorder","roerder","rorder","erlocate","elocate","rrelocate","ralocate","delocate","drelocate","rleocate","rlocate"],"swap":["wsap","wap","sswap","swep","awap","aswap","sawp","sap","swwap","swip","cwap","cswap","swpa","swp","swaap","swop","dwap","sawap","swa","swapp","xechange","xchange","eexchange","axchange","dxchange","dexchange","ecxhange","echange","niterchange","nterchange","iinterchange","anterchange","jnterchange","jinterchange","itnerchange","iterchange"],"notes":["ontes","otes","nnotes","nates","botes","bnotes","ntoes","ntes","nootes","netes","gotes","gnotes","noets","noes","nottes","nites","hotes","niotes","notse","nots","onte","ote","nnote","nate","bote","bnote","ntoe","nte","pseaker","peaker","sspeaker","spaaker","apeaker","aspeaker","sepaker","seaker"],"replace":["erplace","eplace","rreplace","raplace","deplace","dreplace","rpelace","rplace","reeplace","riplace","eeplace","ereplace","relpace","relace","repplace","roplace","feplace","rdeplace","repalce","repace","usbstitute","ubstitute","ssubstitute","sabstitute","aubstitute","asubstitute","sbustitute","sbstitute"],"theme":["hteme","heme","ttheme","thame","fheme","ftheme","tehme","teme","thheme","thime","gheme","gtheme","thmee","thme","theeme","thome","hheme","tbheme","theem","thee","abckground","ackground","bbackground","beckground","fackground","fbackground","bcakground","bckground"],"transition":["rtansition","ransition","ttransition","trensition","fransition","ftransition","tarnsition","tansition","trransition","trinsition","gransition","gtransition","trnasition","trnsition","traansition","tronsition","hransition","tdransition","trasnition","trasition","rtansitions","ransitions","ttransitions","trensitions","fransitions","ftransitions","tarnsitions","tansitions"],"animate":["naimate","nimate","aanimate","enimate","qnimate","qanimate","ainmate","aimate","annimate","inimate","snimate","sanimate","anmiate","anmate","aniimate","onimate","wnimate","abnimate","aniamte","aniate","naimation","nimation","aanimation","enimation","qnimation","qanimation","ainmation","aimation","naimations","nimations","aanimations","enimations","qnimations","qanimations","ainmations","aimations"],"chart":["hcart","hart","cchart","chert","dhart","dchart","cahrt","cart","chhart","chirt","fhart","fchart","chrat","chrt","chaart","chort","shart","cbhart","chatr","chat","rgaph","raph","ggraph","greph","braph","bgraph","garph","gaph"],"upper":["pupercase","ppercase","uuppercase","appercase","hppercase","huppercase","upeprcase","upercase","upppercase","eppercase","ippercase","iuppercase","upprecase","jppercase","ulppercase","uppecrase","upprcase","uppeercase","oppercase","ulpercase","puper","pper","uupper","apper","hpper","hupper","upepr","uper","acps","aps","ccaps","ceps","daps","dcaps","cpas","cps"],"lower":["olwercase","owercase","llowercase","lawercase","iowercase","ilowercase","lwoercase","lwercase","loowercase","lewercase","kowercase","klowercase","loewrcase","loercase","lowwercase","liwercase","oowercase","liowercase","lowrecase","lowrcase","olwer","ower","llower","lawer","iower","ilower","lwoer","lwer"],"capital":["acpitalize","apitalize","ccapitalize","cepitalize","dapitalize","dcapitalize","cpaitalize","cpitalize","caapitalize","cipitalize","fapitalize","fcapitalize","caiptalize","caitalize","cappitalize","copitalize","sapitalize","cqapitalize","captialize","captalize","acpitalise","apitalise","ccapitalise","cepitalise","dapitalise","dcapitalise","cpaitalise","cpitalise","ittlecase","itlecase","ttitlecase","tatlecase","fitlecase","ftitlecase","ttilecase","ttlecase"],"clear":["lcear","lear","cclear","claar","dlear","dclear","celar","cear","cllear","cliar","flear","fclear","claer","clar","cleear","cloar","slear","cilear","clera","cler","mepty","mpty","eempty","ampty","dmpty","dempty","epmty","epty","iwpe","ipe","wwipe","wape","aipe","awipe","wpie","wpe","erset","eset","rreset","raset","deset","dreset","rseet","rset","lbank","lank","bblank","blenk","flank","fblank","balnk","bank"],"open":["poen","oopen","apen","ipen","iopen","oepn","oen","oppen","epen","kpen","kopen","opne","opn","opeen","lpen","olpen","ope","openn","upen","olen","hsow","sshow","shaw","ahow","ashow","sohw","sow","shhow","ivew","iew","vview","vaew","biew","bview","veiw","vew","ogto","oto","ggoto","gato","boto","bgoto","gtoo","gto","ujmp","ump","jjump","jamp","hump","hjump","jmup","jmp","ivsit","isit","vvisit","vasit","bisit","bvisit","vsiit","vsit"],"read":["erad","ead","rread","raad","dead","dread","raed","rad","reead","riad","eead","eread","reda","reaad","road","fead","rdead","rea","readd","ruad","usmmarize","ummarize","ssummarize","sammarize","aummarize","asummarize","smumarize","smmarize","usmmarise","ummarise","ssummarise","sammarise","aummarise","asummarise","smumarise","smmarise","usmmary","ummary","ssummary","sammary","aummary","asummary","smumary","smmary","ocntent","ontent","ccontent","cantent","dontent","dcontent","cnotent","cntent","ocntents","ontents","ccontents","cantents","dontents","dcontents","cnotents","cntents","edscribe","escribe","ddescribe","dascribe","cescribe","cdescribe","dsecribe","dscribe"],"add":["dad","aadd","edd","qdd","qadd","addd","idd","sdd","sadd","wdd","acdd","udd","acd","aedd","aed","adcd","afd","aded","adc","addc","nisert","nsert","iinsert","ansert","jnsert","jinsert","isnert","isert","rceate","reate","ccreate","craate","dreate","dcreate","cerate","ceate","papend","ppend","aappend","eppend","qppend","qappend","apepnd","apend","enw","nnew","naw","bew","bnew","nwe","neew","niw"],"change":["hcange","hange","cchange","chenge","dhange","dchange","cahnge","cange","chhange","chinge","fhange","fchange","chnage","chnge","chaange","chonge","shange","cbhange","chagne","chage","est","sset","aet","aset","ste","seet","cet","cset","pudate","pdate","uupdate","apdate","hpdate","hupdate","udpate","udate","deit","dit","eedit","adit","ddit","dedit","eidt","eit","omdify","odify","mmodify","madify","hodify","hmodify","mdoify","mdify","amke","ake","mmake","meke","hake","hmake","mkae","mke"],"after":["fater","fter","aafter","efter","qfter","qafter","atfer","ater","affter","ifter","sfter","safter","afetr","afer","aftter","ofter","wfter","abfter","aftre","aftr","ofllowing","ollowing","ffollowing","fallowing","bollowing","bfollowing","flolowing","fllowing"],"before":["ebfore","efore","bbefore","bafore","fefore","fbefore","bfeore","bfore","beefore","bifore","gefore","gbefore","beofre","beore","beffore","bofore","hefore","bdefore","befroe","befre"],"to":["nito","nto","iinto","anto","jnto","jinto","itno","ito"],"as":[],"with":["iwth","ith","wwith","wath","aith","awith","wtih","wth","wiith","weth","dith","dwith","wiht","wih","witth","woth","eith","wjith","wit","withh"],"ctype":["abr","bbar","ber","far","fbar","bra","baar","bir","gar","gbar","barr","bor","har","bqar","bur","bqr","bsar","bsr","badr","bwr","bhar","hhbar","hber","bhbar","habr","hbbar","hbir","ghbar","ilne","ine","lline","lane","iine","iline","lnie","lne","raea","aarea","erea","qrea","qarea","aera","aea","arrea","odnut","onut","ddonut","danut","conut","cdonut","dnout","dnut","ppie","pae","lpie","pei","piie","pee","oie","opie"],"help":["ocmmands","ommands","ccommands","cammands","dommands","dcommands","cmomands","cmmands","coommands","cemmands","fommands","fcommands","comamnds","comands","commmands","cimmands","sommands","ciommands","commnads","cummands","ocmmand","ommand","ccommand","cammand","dommand","dcommand","cmomand","cmmand","hsortcuts","hortcuts","sshortcuts","shartcuts","ahortcuts","ashortcuts","sohrtcuts","sortcuts","hceatsheet","heatsheet","ccheatsheet","chaatsheet","dheatsheet","dcheatsheet","cehatsheet","ceatsheet"],"all":["lal","aall","ell","qll","qall","alll","sll","sall","oll","wll","aill","ull","ail","akll","akl","alil","aol","alkl","ali","alli","veerything","verything","eeverything","averything","dverything","deverything","eevrything","eerything","hwole","hole","wwhole","whale","ahole","awhole","wohle","wole","etxt","ext","ttext","taxt","fext","ftext","txet","txt"]};
const SCM=new Map();Object.keys(SCS).forEach(g=>SCS[g].forEach(w=>SCM.set(w,g)));Object.keys(SCT).forEach(g=>SCT[g].forEach(w=>{if(!SCM.has(w))SCM.set(w,g)}));
const SCB=[];Object.keys(SCS).forEach(g=>SCS[g].forEach(w=>{if(w.length>=4)SCB.push([w,g])}));
const SCNF=new Set('more mode love made male side slid sled tile time list some come home word work want wait what when will that this than then them they were text lines fine mine nice same name after'.split(' '));
const SCC=new Map();
const scDL=(a,b)=>{const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++)d[i]=[i];for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]};
function scG(w){if(SCM.has(w))return SCM.get(w);if(SCC.has(w))return SCC.get(w);let r=null;if(w.length>=4&&!SCNF.has(w)){let bd=9,tie=false;const lim=w.length>=8?2:1;for(const[b,g]of SCB){if(Math.abs(b.length-w.length)>lim)continue;const d=scDL(w,b);if(d<bd){bd=d;r=g;tie=false}else if(d===bd&&g!==r)tie=true}if(bd>lim||tie)r=null}SCC.set(w,r);return r}
const SCNW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20};
const SCOR={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10};
const SCRL={last:'L',final:'L',current:'C',this:'C',next:'X',previous:'P',prev:'P'};
const SCSL=new Set(['s','sl','sld','sli','slid','sd','pg','p','pag','page','pages','pgs','slide','slides']);
const SCPN=new Set(['title','subtitle','bullet','notes','chart','replace']);
const SCNP=new Set(['transition','animate','theme','upper','lower','capital','swap','move','duplicate','clear','delete','open','read','help']);
const SCFILL=new Set('please pls plz can could you kindly the a an my our of on in at for from it me i want need would like just now amiyo and then also do let lets should will this that these those is are be'.split(' '));
const SCPREP=new Set(['on','in','at','for','to','of','from']);
function scTok(s){const re=/([A-Za-z\u00C0-\u024F]+)(\d+)|(\d+)(st|nd|rd|th)?\b|([A-Za-z\u00C0-\u024F]+(?:'[A-Za-z]+)?)|([:=])/g,T=[];let m;
 while((m=re.exec(s))){const o={s:m.index,e:m.index+m[0].length,raw:m[0]};
  if(m[1]){const l=m[1].toLowerCase();if(SCSL.has(l)||scG(l)==='slide')o.ref=+m[2];else{o.l=m[0].toLowerCase();o.g=null}}
  else if(m[3]){o.n=+m[3];if(m[4])o.suf=1}
  else if(m[5]){o.l=m[5].toLowerCase();o.g=scG(o.l);if(SCNW[o.l]!=null)o.nw=SCNW[o.l];if(SCOR[o.l]!=null)o.ord=SCOR[o.l];if(SCRL[o.l])o.rel=SCRL[o.l]}
  else{o.l=':';o.g=':'}
  T.push(o)}
 return T}
const scSlW=t=>!t.ref&&t.l&&(t.g==='slide'||SCSL.has(t.l));
const scQ=x=>String(x||'').replace(/^["“”‘’'`]+/,'').replace(/["“”‘’`]+$/,'').trim();
const scEsc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const scMatchWord=(tok,words)=>{for(const w of words){if(tok===w)return w}if(tok.length>=4)for(const w of words){if(w.length>=4&&scDL(tok,w)<=1)return w}return null};
const SCEX='s1 title to Welcome · s2 add bullet Faster setup · s3 move to 5 · s4 delete · change presentation title to My Talk';
/* ---- Slide commands v2: 15 more (background colour, circles, text style, add text …). Every keyword gets generated typo variants (15+ each). ---- */
const SCXV={
 bg:{m:['background','backdrop','wallpaper'],x:['bg','backgrounds']},
 color:{m:['colour','color','colours','colors'],x:['tint','shade','hue']},
 circle:{m:['circle','circles','bubble','bubbles','ellipse'],x:['orb','orbs','ball','balls','blob','blobs','oval','ovals','round','sphere','spheres','shape','shapes']},
 big:{m:['big','biggest','largest','large','huge','giant'],x:['massive']},
 small:{m:['small','smallest','tiny','little'],x:['mini']},
 grow:{m:['bigger','larger','enlarge','increase','expand'],x:['grow','upsize','magnify']},
 shrink:{m:['smaller','shrink','reduce','decrease','downsize'],x:['minimize','minimise']},
 bold:{m:['bold','bolder'],x:[]},
 italic:{m:['italic','italics'],x:['slanted','oblique']},
 underline:{m:['underline','underlined'],x:[]},
 align:{m:['align','aligned','alignment','justify'],x:[]},
 apos:{m:['center','centre','centered','centred'],x:['middle','left','right']},
 font:{m:['font','fonts','typeface'],x:[]},
 grad:{m:['gradient','gradients'],x:[]},
 opac:{m:['opacity','transparency','transparent','opaque'],x:['alpha','translucent']},
 size:{m:['size','sizes'],x:['scale']},
 tbox:{m:['textbox','textboxes','label'],x:['txt']}
};
const SCXG=new Set(Object.keys(SCXV));
const SCCOL={red:'#ef4444',blue:'#2563eb',green:'#16a34a',yellow:'#facc15',orange:'#f97316',purple:'#9333ea',pink:'#ec4899',black:'#000000',white:'#ffffff',gray:'#6b7280',grey:'#6b7280',brown:'#92400e',teal:'#0d9488',cyan:'#06b6d4',navy:'#1e3a8a',gold:'#f59e0b',lime:'#84cc16',maroon:'#7f1d1d',violet:'#7c3aed',indigo:'#4f46e5',magenta:'#d946ef',silver:'#cbd5e1',coral:'#fb7185',crimson:'#dc143c',turquoise:'#14b8a6',beige:'#f5f0e1',cream:'#fffdd0',sky:'#38bdf8',rose:'#f43f5e',mint:'#6ee7b7',peach:'#fdba74',lavender:'#c4b5fd',olive:'#65712b',tan:'#d2b48c',dark:'#111827',light:'#f8fafc'};
const SCMOD={dark:-.4,deep:-.3,light:.45,pale:.6};
const SCXW=new Set('up down left right top bottom upward downward px pixels pixel percent percentage x times by more less each every both only just very slightly bit lot no not off without normal plain undo dont another'.split(' '));
const SCXCAN=new Map(),SCXTY={};
const scKB={q:'wa',w:'qe',e:'wr',r:'et',t:'ry',y:'tu',u:'yi',i:'uo',o:'ip',p:'ol',a:'qs',s:'aw',d:'se',f:'dr',g:'ft',h:'gy',j:'hu',k:'ji',l:'ko',z:'as',x:'zs',c:'xd',v:'cf',b:'vg',n:'bh',m:'nj'};
function scTypos(w){const o=new Set,L=w.length;
 for(let i=0;i<L;i++)o.add(w.slice(0,i)+w.slice(i+1));
 for(let i=0;i<L-1;i++)if(w[i]!==w[i+1])o.add(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));
 for(let i=0;i<L;i++)o.add(w.slice(0,i+1)+w[i]+w.slice(i+1));
 for(let i=0;i<L;i++)for(const k of(scKB[w[i]]||''))o.add(w.slice(0,i)+k+w.slice(i+1));
 for(const k of(scKB[w[L-1]]||''))o.add(w+k);for(const k of(scKB[w[0]]||''))o.add(k+w);
 for(let i=0;i<L;i++)for(const k of(scKB[w[i]]||''))o.add(w.slice(0,i+1)+k+w.slice(i+1));
 o.delete(w);const a=[...o],b=a.filter(x=>x.length>=4);return b.length>=16?b:a.filter(x=>x.length>=3)}
(function(){
 delete SCS.theme;SCS.theme=['theme'];SCM.delete('background');
 for(let k=SCB.length-1;k>=0;k--)if(SCB[k][0]==='background')SCB.splice(k,1);
 SCM.set('theme','theme');
 (SCT.theme||[]).forEach(w=>{if(/ground|kgro|ckgr/.test(w))SCM.set(w,'bg')});
 const deny=new Set('dont foot fond bolt bold gold hold sold told cold fold bald bond lit sit fit set use see not the and for are was had has his her its our out any can may per via yes off one two big red tan sky dot fill file full fall fail film feel fell bill ball call bell bull tall hall wall well tell sell size site sire seize'.split(' '));
 const skip=w=>SCM.has(w)||SCFILL.has(w)||SCNF.has(w)||SCCOL[w]||SCNW[w]!=null||SCOR[w]!=null||SCXW.has(w)||deny.has(w)||/^\d/.test(w);
 Object.keys(SCXV).forEach(g=>{const v=SCXV[g];
  [...v.m,...v.x].forEach(w=>{if(!SCM.has(w))SCM.set(w,g);if(g==='apos')SCXCAN.set(w,/^cent/.test(w)||w==='middle'?'center':w)});
  v.m.forEach(w=>{const ty=scTypos(w).filter(x=>!skip(x));SCXTY[w]=ty;ty.forEach(x=>{SCM.set(x,g);SCXCAN.set(x,g==='apos'?'center':w)})});
  [...v.m,...v.x].forEach(w=>{if(w.length>=4)SCB.push([w,g])})});
})();
const scCan=l=>SCXCAN.get(l)||l;
const scLum=h=>{h=String(h||'').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);if(c.some(isNaN))return .5;return .2126*c[0]+.7152*c[1]+.0722*c[2]};
function scMix(h,f){h=h.replace('#','');const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),t=f<0?0:255,k=Math.abs(f);return'#'+c.map(v=>Math.round(v+(t-v)*k).toString(16).padStart(2,'0')).join('')}
function scFuzzyCol(l){if(l.length<3||l.length>12)return null;let best=null,bd=9,tie=false;const lim=l.length>=7?2:1;for(const n of Object.keys(SCCOL)){if(l.length===3&&l[0]!==n[0])continue;if(Math.abs(n.length-l.length)>lim)continue;const d=scDL(l,n);if(d<bd){bd=d;best=n;tie=false}else if(d===bd)tie=true}return bd<=lim&&!tie?{css:SCCOL[best],name:best}:null}
function scXTag(T,s){const hx=[];s.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/g,(m,h,off)=>{hx.push({s:off,e:off+m.length,css:m.replace(/\s+/g,'')})});
 T.forEach(t=>{const H=hx.find(x=>t.s>=x.s&&t.s<x.e);if(H){t.g='colname';if(t.s<=H.s+1||(H.css[0]==='r'&&t.s<H.s+2)){t.col=H.css;t.l=H.css}else t.skip=1;return}
  if(t.l&&SCCOL[t.l]&&!t.ref){t.g='colname';t.col=SCCOL[t.l]}})}
function scXCols(W){const o=[];for(let i=0;i<W.length;i++){const t=W[i];if(t.skip)continue;
 if(t.col){const nx=W[i+1];if(SCMOD[t.l]!=null&&nx&&nx.col&&!nx.skip&&SCMOD[nx.l]==null&&/^[a-z]+$/.test(nx.l)){o.push({css:scMix(nx.col,SCMOD[t.l]),t,name:t.l+' '+nx.l});i++;continue}
  if(t.l==='sky'&&nx&&nx.l==='blue'){o.push({css:t.col,t,name:'sky blue'});i++;continue}o.push({css:t.col,t});continue}
 if(t.l&&!SCM.has(t.l)&&!SCFILL.has(t.l)&&t.n==null&&t.nw==null&&t.ord==null&&!t.rel&&!SCXW.has(t.l)&&!t.ref){const c=scFuzzyCol(t.l);if(c){t.col=c.css;t.cn=c.name;t.fz=1;o.push({css:c.css,t})}}}
 return o}
const scOK=t=>t.ref!=null||t.skip||t.col||t.n!=null||t.nw!=null||t.ord!=null||t.rel||(t.g&&t.g!=='colname'||t.g==='colname')&&t.g||SCFILL.has(t.l)||SCXW.has(t.l);
const scIsTxt=t=>t.g==='tbox'||/^(?:text|texts|txt|tetx|tex|txet|tect)$/.test(t.l||'');
function scXPre(T,s,has,delimAfter,H,p){
 if(delimAfter||has('notes')||has('replace')||has('chart')||(has('bullet')&&(has('add')||has('delete')))||(has('add')&&has('slide')))return null;
 const W=T.filter(t=>!t.isRef&&!t.skip);if(!W.length)return null;const g=k=>W.some(t=>t.g===k),hasRef=T.some(t=>t.isRef);
 if(g('transition')||g('animate')||g('theme'))return null;
 const cols=scXCols(W),unk=W.filter(t=>!scOK(t)&&!t.fz);
 const tg=g('title')||g('subtitle')||g('bullet')||g('all');
 const trig=g('bg')||g('circle')||g('bold')||g('italic')||g('underline')||g('align')||g('font')||g('grad')||g('opac')||g('tbox')
  ||(hasRef&&g('add')&&W.some(scIsTxt))||(tg&&(g('size')||g('grow')||g('shrink')||g('apos')||(hasRef&&(g('color')||cols.length))));
 if(!trig||unk.length>3)return null;
 if(H.some(x=>x==='title'||x==='subtitle'||x==='bullet')){let j=p;while(T[j]&&(T[j].isRef||SCFILL.has(T[j].l)||T[j].g==='to'||T[j].g==='as'))j++;const w=T[j];
  if(w&&!(['color','colname','bold','italic','underline','align','apos','font','size','grow','shrink','grad','opac'].includes(w.g)||w.col))return null}
 return{W,cols,unk}}
const scSum=cs=>{const b=cs.filter(x=>x.w>=180).length,sm=cs.length-b,r=[];if(b)r.push(b+' big');if(sm)r.push(sm+' small');return r.join(' and ')};
function scCircles(d){const o=[];d.querySelectorAll('.orb,[style*="border-radius:50%"],[style*="border-radius: 50%"]').forEach(el=>{
 const st=el.style;if(el.closest('table,li')||el.textContent.trim()||/conic|gradient\(.*%/.test(st.background||''))return;
 let w=parseFloat(st.width),h=parseFloat(st.height);if(el.classList.contains('orb')&&isNaN(w))w=h=100;
 if(isNaN(w)||isNaN(h)||Math.abs(w-h)>4||w<40)return;o.push({el,w:Math.max(w,h)})});return o}
function scTextEls(d,tg){if(tg==='title'){const e=d.querySelector('h1,h2,h3')||d.querySelector('.q span');return e?[e]:[]}
 if(tg==='sub'){const hd=d.querySelector('h1,h2,h3'),e=[...d.querySelectorAll('p')].find(x=>!x.closest('table,li')&&(!hd||(hd.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING)));return e?[e]:[]}
 if(tg==='bullet')return[...d.querySelectorAll('li')];return[...d.querySelectorAll('h1,h2,h3,h4,p,li,td,th,.big,.q span')]}
const scOrdName=n=>n==='L'?'last':({1:'1st',2:'2nd',3:'3rd'}[n]||n+'th');
function scX(X,c){const{S,N,nf,A,dflt,refs,R,s,T,has}=c,W=X.W,cols=X.cols,g=k=>W.some(t=>t.g===k),tl=s.toLowerCase();
 const lastUnk=X.unk.length?X.unk[X.unk.length-1].raw:'';const soft=!R.length&&!(W.some(t=>/^(?:all|every|everything|whole)$/.test(t.l))||W.some(t=>t.g==='presentation'));
 const needCol=(ex)=>lastUnk?nf(`a colour called “${lastUnk}”`,ex||'s1 background colour to red (or blue, green, #ff8800 …)'):nf('a colour in that command',ex||'s1 background colour to red');
 const rest=()=>X.unk.length?nf(`this type of words: “${X.unk.map(t=>t.raw).join('”, “')}”`,'s1 background colour to red · remove 2nd big circle · type “slide commands”'):null;
 const allS=!R.length&&(g('presentation')||(W.some(t=>/^(?:all|every|everything|whole)$/.test(t.l))&&T.some(t=>scSlW(t))));
 const idx=R.length?[...new Set(R.map(n=>n-1))]:allS?S.map((_,k)=>k):[dflt()];
 const sl=k=>'Slide '+(k+1),lab=idx.length>1?idx.map(k=>k+1).join(', '):'';
 const anyAll=W.some(t=>/^(?:all|every|each|both|everything|whole)$/.test(t.l));
 const nums=W.filter(t=>t.n!=null&&!t.suf&&!t.used).map(t=>t.n);
 const neg=W.some(t=>/^(?:no|not|off|without|normal|plain|undo|dont)$/.test(t.l))||g('delete')||g('clear');
 const tg=g('title')?'title':g('subtitle')?'sub':g('bullet')?'bullet':g('all')?'all':null;
 const css2=()=>cols.length?((cols.length>=2||g('grad'))?`linear-gradient(135deg,${cols[0].css},${cols[1]?cols[1].css:scMix(cols[0].css,-.45)})`:cols[0].css):'';
 const cn=x=>x.name||x.t.cn||x.t.l,colName=()=>cols.length?(cols.length>1?cols.map(cn).join(' → '):cn(cols[0])):'';
 /* ---- circles ---- */
 if(g('circle')){
  const op=g('delete')?'del':g('add')?'add':g('opac')?'opac':(g('move')||W.some(t=>/^(?:up|down|left|right|top|bottom|upward|downward)$/.test(t.l)||(t.g==='apos'&&scCan(t.l)==='center')))?'move':(g('grow')||g('shrink')||g('size'))?'size':(cols.length||g('color'))?'color':null;
  if(!op)return soft?null:nf('what to do with the circle',' s1 remove 2nd big circle · s1 1st circle colour red · s1 make circle bigger · s1 move circle left · s1 add red circle');
  const sz=g('big')?'big':g('small')?'small':null,sup=W.some(t=>(t.g==='big'||t.g==='small')&&t.l.length>=6&&scDL(t.l,sz==='big'?'biggest':'smallest')<=2);
  const ci=W.findIndex(t=>t.g==='circle'),nx=W[ci+1];
  const ordT=W.find(t=>t.ord!=null||(t.n!=null&&t.suf)||t.rel==='L');let ord=ordT?(ordT.ord!=null?ordT.ord:ordT.rel==='L'?'L':ordT.n):null;
  const extra=W.filter(t=>t.n!=null&&!t.suf&&t!==ordT);let ordBare=null;
  if(ord==null&&nx&&nx.n!=null&&!nx.suf){ordBare=nx}
  const param=(extra.find(t=>t!==ordBare)||{}).n;
  const plans=[],msgs=[];
  for(const k of idx){const d=box(S[k].h),cs=scCircles(d);
   if(op==='add'){plans.push({index:k+1});continue}
   let pool=cs.map((x,j)=>({...x,j})).filter(x=>!sz||(sz==='big'?x.w>=180:x.w<180));
   if(sup&&pool.length)pool=[pool.reduce((a,b)=>(sz==='big'?b.w>a.w:b.w<a.w)?b:a)];
   let o=ord;if(o==null&&ordBare&&ordBare.n>=1&&ordBare.n<=pool.length)o=ordBare.n;
   const what=(sz?sz+' ':'')+'circle';
   if(!cs.length)return nf(`any circle on slide ${k+1}`,'',`That slide has no circles. Try: s${k+1} add red circle`);
   if(!pool.length)return nf(`a ${what} on slide ${k+1}`,'',`Slide ${k+1} has ${cs.length} circle${cs.length>1?'s':''}: ${scSum(cs)}.`);
   let pick;if(anyAll)pick=pool;else if(o!=null){const q=o==='L'?pool.length-1:o-1;if(!pool[q])return nf(`a ${scOrdName(o)} ${what} on slide ${k+1}`,'',`Slide ${k+1} has ${cs.length} circle${cs.length>1?'s':''}: ${scSum(cs)}.`);pick=[pool[q]]}
   else if(pool.length===1)pick=pool;
   else return A(`Slide ${k+1} has ${pool.length} ${sz?sz+' ':''}circles, so tell me which one, e.g. “s${k+1} ${op==='del'?'remove':'change'} 2nd ${what}”, or say “all”.`,[]);
   plans.push({index:k+1,which:pick.map(x=>x.j),name:anyAll?`all ${pool.length} ${sz?sz+' ':''}circle${pool.length>1?'s':''}`:`the ${o!=null?scOrdName(o)+' ':''}${what}`})}
  const out=[];
  for(const pl of plans){const a={type:'sc_shape',index:pl.index,op,which:pl.which||[],name:pl.name||'circle'};
   if(op==='color'){const css=css2();if(!css)return needCol('s1 1st circle colour red');a.css=css;a.label=colName()}
   if(op==='size'){const gr=g('grow'),sh=g('shrink');if(!gr&&!sh&&param!=null)a.abs=Math.max(30,Math.min(1400,param));else if(sh)a.factor=Math.max(.1,1-(param!=null?param:25)/100);else a.factor=1+(param!=null?param:25)/100;if(!gr&&!sh&&param==null)return nf('a new size number','s1 1st circle size 200, or say bigger / smaller')}
   if(op==='move'){let dx=0,dy=0;const am=param!=null?param:60;let ce=false;W.forEach(t=>{const l=t.g==='apos'?scCan(t.l):t.l;if(l==='left')dx-=am;else if(l==='right')dx+=am;else if(/^(?:up|top|upward)$/.test(l))dy-=am;else if(/^(?:down|bottom|downward)$/.test(l))dy+=am;else if(l==='center')ce=true});
    if(!dx&&!dy&&!ce)return nf('a direction to move it','s1 move 1st circle left 50 · up · right · down · center');a.dx=dx;a.dy=dy;a.center=ce}
   if(op==='opac'){let v=param!=null?(param>1?param/100:param):W.some(t=>/^(?:opaque)$/.test(scCan(t.l)))?1:g('opac')&&W.some(t=>/^transp/.test(t.l))?.4:null;if(v==null)return nf('an opacity value','s1 2nd circle opacity 50');a.value=Math.max(.05,Math.min(1,v))}
   if(op==='add'){const css=css2();a.css=css;a.size=sz==='big'?280:sz==='small'?90:180;a.pos=W.map(t=>t.g==='apos'?scCan(t.l):t.l).filter(l=>/^(?:left|right|top|bottom|center)$/.test(l));a.label=colName()}
   out.push(a)}
  const r=rest();if(r&&!(op==='color'&&cols.length))return r;
  return A('',out)}
 /* ---- add text ---- */
 if(g('tbox')||(g('add')&&W.some(scIsTxt))){
  const ti=T.findIndex(t=>!t.isRef&&scIsTxt(t));if(ti<0)return nf('the word “text” in that command','s2 add text Hello there');
  let end=s.length;const lastRef=refs.length?refs[refs.length-1]:null;if(lastRef&&lastRef.b===T.length-1&&T[lastRef.a-1]&&SCPREP.has(T[lastRef.a-1].l))end=T[lastRef.a-1].s;
  let pay=s.slice(T[ti].e,end).replace(/^\s*(?:box\b)?\s*(?:saying|says|that says|with|as|to|:|-)*\s*/i,'').trim();pay=scQ(pay);
  if(!pay)return nf('the text to add','s2 add text Hello there');
  return A('',idx.map(k=>({type:'sc_addtext',index:k+1,text:pay.slice(0,300)})))}
 /* ---- background ---- */
 if(g('bg')||g('grad')){
  if(!cols.length&&neg&&!g('grad'))return A('',[{type:'sc_bg',indexes:idx.map(k=>k+1),css:''}]);
  if(!cols.length)return needCol(g('grad')?'s1 gradient background red to blue':'s1 background colour to red');
  const r=rest();if(r)return r;
  return A('',[{type:'sc_bg',indexes:idx.map(k=>k+1),css:css2(),label:colName()}])}
 /* ---- font family ---- */
 if(g('font')&&!g('size')){
  const FN=Object.keys(FONTS);let hit=FN.find(f=>tl.includes(f.toLowerCase()));
  if(!hit){const wk=W.filter(t=>!t.g&&t.l&&t.l.length>=4);for(const t of wk){hit=FN.find(f=>f.toLowerCase().split(' ').some(p=>p.length>=4&&scDL(t.l,p)<=1))||(FWORD[t.l]);if(hit)break}}
  if(!hit)hit=Object.keys(FWORD).map(k=>tl.includes(k)&&!/^(?:bold)$/.test(k)?FWORD[k]:0).find(Boolean);
  if(!hit)return nf(`a font called “${(X.unk.slice(-1)[0]||{raw:''}).raw}”`.replace(' called “”',''),'s1 font to Georgia · Courier New · Trebuchet MS · serif · mono');
  return A('',idx.map(k=>({type:'sc_fmt',index:k+1,target:tg||'all',props:{fontFamily:FONTS[hit]||hit},msg:`font → ${hit}`})))}
 /* ---- bold / italic / underline ---- */
 if(g('bold')||g('italic')||g('underline')){
  const P={},M=[];if(g('bold')){P.fontWeight=neg?'400':'800';M.push(neg?'not bold':'bold')}if(g('italic')){P.fontStyle=neg?'normal':'italic';M.push(neg?'not italic':'italic')}if(g('underline')){P.textDecoration=neg?'none':'underline';M.push(neg?'no underline':'underlined')}
  const r=rest();if(r)return r;return A('',idx.map(k=>({type:'sc_fmt',index:k+1,target:tg||'title',props:P,msg:M.join(' + ')})))}
 /* ---- align ---- */
 if(g('align')||(g('apos')&&tg)){
  const v=W.map(t=>(t.g==='apos'||t.g==='align')?scCan(t.l):'').find(l=>/^(?:left|right|center|justify)$/.test(l));
  if(!v)return nf('an alignment word','s1 align title center · left · right · justify');const r=rest();if(r)return r;
  return A('',idx.map(k=>({type:'sc_fmt',index:k+1,target:tg||'all',props:{textAlign:v},msg:'aligned '+v})))}
 /* ---- font size ---- */
 if(g('size')||g('grow')||g('shrink')){
  const gr=g('grow'),sh=g('shrink'),num=nums[0];
  if(!gr&&!sh&&num==null)return nf('a size number','s1 title size 60, or s1 title bigger');
  const a={props:{}};if(!gr&&!sh)a.abs=Math.max(10,Math.min(200,num));else a.factor=sh?Math.max(.3,1-(num!=null?num:20)/100):1+(num!=null?num:20)/100;
  const r=rest();if(r)return r;return A('',idx.map(k=>({type:'sc_fmt',index:k+1,target:tg||'title',props:{},abs:a.abs,factor:a.factor,msg:a.abs?`font size → ${a.abs}px`:(sh?'text smaller':'text bigger')})))}
 if(g('opac'))return nf('a circle to change the opacity of','s1 2nd circle opacity 50');
 /* ---- text colour ---- */
 if(cols.length&&(tg||g('color'))){const r=rest();if(r)return r;return A('',idx.map(k=>({type:'sc_tcolor',index:k+1,target:tg||'all',css:cols[0].css,label:cn(cols[0])})))}
 if(g('color')||X.unk.length)return needCol('s1 title colour to red · s1 text colour to white');
 return soft?null:nf('this type of words',' s1 background colour to red · remove 2nd big circle · type “slide commands”')}
function slideCmd(m){
 const s=String(m||'').trim();if(!s||s.length>700)return null;
 const S=deck.slides,N=S.length,T=scTok(s);if(!T.length||T.length>70)return null;
 scXTag(T,s);
 const hasModel=!!modelOn();
 const refs=[];
 for(let i=0;i<T.length;i++){const t=T[i];
  if(t.ref!=null){refs.push({n:t.ref,a:i,b:i});t.isRef=1;continue}
  const nx=T[i+1];
  if(scSlW(t)&&nx&&!nx.isRef&&(nx.n!=null||nx.nw!=null)){refs.push({n:nx.n!=null?nx.n:nx.nw,a:i,b:i+1});t.isRef=nx.isRef=1;i++;continue}
  if(nx&&scSlW(nx)&&(t.ord!=null||t.rel||(t.n!=null&&t.suf))){refs.push({n:t.ord!=null?t.ord:t.rel||t.n,a:i,b:i+1});t.isRef=nx.isRef=1;i++;continue}
 }
 /* head: the command words at the start; everything after a payload word is your text */
 const H=[];let p=T.length;
 for(let i=0;i<T.length;i++){const t=T[i];if(t.isRef)continue;
  if(t.g===':'){p=i+1;break}
  if(t.g&&SCPN.has(t.g)){H.push(t.g);p=i+1;break}
  if(t.g&&(SCXG.has(t.g)||t.g==='colname')){p=i;break}
  if(t.g){H.push(t.g);continue}
  if(SCFILL.has(t.l))continue;
  p=i;break}
 if(!H.some(g=>SCPN.has(g))&&T.length<=14){
  for(let i=0;i<T.length;i++){const t=T[i];if(!t.isRef&&t.g&&SCPN.has(t.g)){H.push(t.g);p=i+1;break}}
 }
 if(!H.some(g=>SCPN.has(g))&&T.length<=12)T.forEach(t=>{if(!t.isRef&&t.g&&SCNP.has(t.g)&&!H.includes(t.g))H.push(t.g)});
 const has=g=>H.includes(g);
 const isPN=H.some(g=>SCPN.has(g))||(has('add')&&has('slide'));
 let q=p;
 if(isPN){while(q<T.length){const t=T[q];if(t.isRef||t.g==='to'||t.g==='as'||t.l==='is'||t.g===':'||(SCPREP.has(t.l)&&T[q+1]&&T[q+1].isRef)){q++;continue}break}}
 const delimAfter=isPN&&p<T.length&&(T[p].g==='to'||T[p].g==='as'||T[p].g===':'||T[p-1]&&T[p-1].g===':');
 let tail=null,pay='';
 if(isPN&&q<T.length){let end=s.length;tail=refs.find(r=>r.b===T.length-1&&r.a-1>=q&&SCPREP.has(T[r.a-1].l))||null;if(tail)end=T[tail.a-1].s;
  const lq=/["“”‘'`]/.test(s[T[q].s-1]||'');pay=s.slice(T[q].s,end).trim();pay=pay.replace(/^["“”‘’'`]+/,'');if(lq)pay=pay.replace(/["“”‘’`]+$/,'');pay=pay.trim()}
 const R0=refs.filter(r=>!isPN||r.b<q||r===tail);
 /* which command? */
 const deckTitle=has('presentation')&&has('title')&&(!isBuild(s)||delimAfter);
 let cmd=null;
 if(deckTitle)cmd='decktitle';
 else if(has('help'))cmd='help';
 else if(has('notes'))cmd=(has('delete')||has('clear'))?'notesclear':'notes';
 else if(has('subtitle'))cmd='subtitle';
 else if(has('title'))cmd='title';
 else if(has('replace'))cmd='replace';
 else if(has('bullet'))cmd=has('delete')?'bulletdel':'bulletadd';
 else if(has('chart'))cmd='chart';
 else if(has('transition'))cmd='transition';
 else if(has('animate'))cmd='animate';
 else if(has('theme'))cmd='theme';
 else if(has('upper')||has('lower')||has('capital'))cmd='case';
 else if(has('swap'))cmd='swap';
 else if(has('move'))cmd='move';
 else if(has('duplicate'))cmd='dup';
 else if(has('clear'))cmd='clear';
 else if(has('add')&&has('slide'))cmd='addslide';
 else if(has('delete'))cmd='delete';
 else if(has('read'))cmd='read';
 else if(has('open'))cmd='open';
 else if(refs.length&&T.every(t=>t.isRef))cmd='open';
 const X=scXPre(T,s,has,delimAfter,H,p);if(X)cmd='X';
 const strict=refs.length>0||deckTitle;
 if(!strict&&hasModel)return null;
 if(W&&!strict)return null;
 if(W)W=null;
 if(isBuild(s)&&!deckTitle)return null;
 if(!cmd){if(!strict)return null;if(hasModel)return null;
  return{reply:`I’m not finding this type of words${R0.length?' for slide '+R0.map(r=>r.n).join(', '):''}, so I couldn’t match a slide command.\nTry: ${SCEX}\nType “slide commands” to see all 35.`,ask:{question:'',options:[{label:'📋 Slide commands',value:'slide commands'}]},actions:[]}}
 if(!strict&&['open','read'].includes(cmd))return null;
 const nf=(what,ex,tail)=>({reply:`I’m not finding ${what}.${tail?' '+tail:''}${ex?' Try: '+ex:''}`,actions:[]});
 const resolve=(list)=>{const out=[];for(const r of list){let n=r.n;if(n==='L')n=N;else if(n==='C')n=cur+1;else if(n==='X'){n=cur+2;if(n>N)return{err:nf('a next slide (you are on the last one)')}}else if(n==='P'){n=cur;if(n<1)return{err:nf('a previous slide (you are on the first one)')}}
   if(!(n>=1&&n<=N))return{err:nf(`slide ${n}`,'',`Your deck has ${N} slide${N>1?'s':''}, so use s1${N>1?' to s'+N:''}.`)};out.push(n)}return{v:out}};
 const rs=resolve(R0);if(rs.err)return rs.err;const R=rs.v;
 const need1=(verbEx)=>{if(R.length)return R[0]-1;return null};
 const dflt=()=>R.length?R[0]-1:cur;
 const A=(reply,actions)=>({reply:reply||'',actions});
 switch(cmd){
 case'X':return scX(X,{S,N,nf,A,dflt,refs,R,s,T,has});
 case'help':return A(`Slide commands (typos are fine, s1 = slide1 = slide 1, no slide number = current slide):\n1 change presentation title to X\n2 s1 title to X\n3 s1 subtitle to X\n4 s2 add bullet X\n5 s2 remove bullet 2\n6 s2 replace old with new\n7 s2 notes: X\n8 s3 delete\n9 s3 duplicate\n10 s2 move to 5\n11 swap s1 s3\n12 add slide after s2: Title; point; point\n13 go to s4\n14 s2 theme dark\n15 s2 transition fade\n16 s2 animate\n17 s2 add bar chart Sales: Q1 10, Q2 14\n18 s2 uppercase / lowercase / capitalize\n19 s2 read\n20 s2 clear\n21 s1 background colour to red (or: change background colour to red of s1)\n22 s1 gradient background red to blue\n23 s1 title colour to yellow / s1 text colour white\n24 remove 2nd big circle (or: s1 delete 1st small circle / remove all circles)\n25 s1 make 1st circle blue\n26 s1 make 2nd circle bigger / smaller / size 200\n27 s1 move 1st circle left 50 (up, down, right, center)\n28 s1 2nd circle opacity 50\n29 s1 add big red circle\n30 s1 title bold / italic / underline\n31 s1 align title center / left / right\n32 s1 title bigger / smaller / size 60\n33 s1 font to Georgia (or serif, mono)\n34 s1 add text Your words here\n35 s1 background reset`,[]);
 case'decktitle':if(!pay)return nf('the new presentation title','change presentation title to My Talk');return A('',[{type:'sc_deck_title',text:pay}]);
 case'title':{if(!pay)return nf('the new title text','s1 title to Welcome');const i=dflt();const d=box(S[i].h);if(!d.querySelector('h1,h2,h3,.q span'))return nf(`a title on slide ${i+1}`,'s1 subtitle to X or pick another slide');return A('',[{type:'sc_title',index:i+1,text:pay}])}
 case'subtitle':{if(!pay)return nf('the subtitle text','s1 subtitle to Your subtitle');const i=dflt();return A('',[{type:'sc_sub',index:i+1,text:pay}])}
 case'notes':{if(!pay)return nf('the notes text','s2 notes: what to say here');return A('',[{type:'set_notes',index:dflt()+1,text:pay}])}
 case'notesclear':{const i=dflt();if(!S[i].n)return nf(`any notes on slide ${i+1}`);return A('',[{type:'set_notes',index:i+1,text:''}])}
 case'bulletadd':{const items=pay.split(/[;\n]/).map(x=>scQ(x.replace(/^[-*•]\s*/,''))).filter(Boolean);if(!items.length)return nf('the bullet text','s2 add bullet Faster setup');return A('',[{type:'sc_bullet_add',index:dflt()+1,texts:items}])}
 case'bulletdel':{const i=dflt(),d=box(S[i].h),lis=[...d.querySelectorAll('li')];if(!lis.length)return nf(`any bullets on slide ${i+1}`);
  const w=scQ(pay).toLowerCase();let k=-1;if(/^\d+$/.test(w))k=+w-1;else if(/^(?:last|end|final)$/.test(w))k=lis.length-1;else if(/^(?:first|top)$/.test(w))k=0;else if(w)k=lis.findIndex(x=>x.textContent.toLowerCase().includes(w));else return nf('which bullet to remove','s2 remove bullet 2');
  if(k<0||k>=lis.length){if(/^\d+$/.test(w))return nf(`bullet ${w}`,'',`Slide ${i+1} has ${lis.length} bullet${lis.length>1?'s':''}.`);return nf(`a bullet with “${scQ(pay)}” on slide ${i+1}`)}return A('',[{type:'sc_bullet_del',index:i+1,n:k+1}])}
 case'replace':{let body=pay.replace(/^(?:the\s+)?(?:text|word|words|phrase)\s+/i,'');const t2=scTok(body);const k=t2.findIndex((t,j)=>j>0&&t.g==='with');let a1,b1;
  if(k>0){a1=body.slice(0,t2[k].s);b1=body.slice(t2[k].e)}else{const mm=body.match(/^(.+?)\s*(?:->|=>|→)\s*(.+)$/);if(mm){a1=mm[1];b1=mm[2]}}
  if(a1==null)return nf('the “with” part','s2 replace old with new');a1=scQ(a1);b1=scQ(b1);if(!a1)return nf('the word to replace','s2 replace old with new');
  const idx=R.length?R[0]-1:-1,re=new RegExp(scEsc(a1),'gi');const hay=(idx>=0?[S[idx]]:S).map(x=>box(x.h).textContent).join('\n');
  if(!re.test(hay))return nf(`“${a1}” ${idx>=0?'on slide '+(idx+1):'in your deck'}`);return A('',[{type:'sc_replace',index:idx+1,find:a1,with:b1}])}
 case'chart':{const ci=T.findIndex((t,j)=>t.g==='ctype'&&j<=q);let ty='bar';if(ci>=0)ty=scMatchWord(T[ci].l,['bar','hbar','line','area','donut','pie'])||'bar';let body=pay;if(ci>=0&&ci===q)body=body.replace(/^\S+\s*/,'');
  let ti='';const c0=body.indexOf(':');if(c0>=0&&/^\s*[A-Za-z]/.test(body.slice(c0+1))){ti=body.slice(0,c0).trim();body=body.slice(c0+1)}
  const pr=body.split(/[,;\n]/).map(x=>x.trim().match(/^(.+?)\s*[:=]?\s*(-?\d+(?:\.\d+)?)\s*[%$]?$/)).filter(Boolean);
  if(pr.length<2)return nf('the numbers for the chart','s2 add bar chart Sales: Q1 10, Q2 14, Q3 21');
  return A('',[{type:'add_chart',chart:ty,title:ti||'Chart',labels:pr.map(x=>x[1].trim().replace(/[:=]$/,'')),values:pr.map(x=>+x[2]),...(R.length?{index:R[0]}:{})}])}
 case'transition':{const toks=T.filter((t,j)=>!t.isRef&&j>=0&&t.l&&t.g!=='transition'&&t.g!=='add'&&t.g!=='change').map(t=>t.l);
  if(toks.some(x=>/^(?:no|none|off|remove|without|clear|stop|nothing)$/.test(x)))return A('',[{type:'set_transition',style:'none',...(R.length?{index:R[0]}:{})}]);
  const L=[...document.querySelector('#tr').options].filter(o=>o.value).map(o=>[o.value,o.textContent.toLowerCase()]);let hit=null;
  for(const tk of toks){if(SCFILL.has(tk)||tk.length<3)continue;hit=L.find(x=>scMatchWord(tk,x[1].split(/\s+/).filter(w=>w.length>2)));if(hit)break}
  if(!hit)return nf(`a transition called “${toks.filter(x=>!SCFILL.has(x)).slice(-1)[0]||''}”`,'s2 transition '+L.slice(0,8).map(x=>x[1]).join(' / ')+' …');
  return A('',[{type:'set_transition',style:hit[0],...(R.length?{index:R[0]}:{})}])}
 case'animate':{const toks=T.filter(t=>!t.isRef&&t.l&&t.g!=='animate'&&t.g!=='add'&&t.g!=='change').map(t=>t.l).filter(x=>!SCFILL.has(x));
  if(toks.some(x=>/^(?:no|none|off|remove|without|clear|stop)$/.test(x)))return A('',[{type:'animate',style:'none',...(R.length?{index:R[0]}:{})}]);
  const L=[...document.querySelector('#anm').options].filter(o=>o.value).map(o=>[o.value,o.textContent.toLowerCase()]);let hit=null;
  for(const tk of toks){if(tk.length<3)continue;hit=L.find(x=>scMatchWord(tk,x[1].split(/\s+/).filter(w=>w.length>2)));if(hit)break}
  if(!hit&&toks.length)return nf(`an animation called “${toks[toks.length-1]}”`,'s2 animate '+L.slice(0,8).map(x=>x[1]).join(' / ')+' …');
  const st=hit?hit[0]:(L.some(x=>x[0]==='flt')?'flt':L[0][0]);return A('',[{type:'animate',style:st,...(R.length?{index:R[0]}:{})}])}
 case'theme':{const names=[...document.querySelector('#theme').options].map(o=>o.value).filter(v=>v&&v!=='custom');const toks=T.filter(t=>!t.isRef&&t.l&&t.g!=='theme'&&t.g!=='add'&&t.g!=='change').map(t=>t.l).filter(x=>!SCFILL.has(x)&&x.length>=2);
  if(R.length&&toks.some(x=>/^(?:default|reset|same|deck|none|clear)$/.test(x)))return A('',[{type:'sc_theme',index:R[0],theme:''}]);
  const AL={dark:['midnight','ink','slate','graphite'],black:['ink','midnight'],light:['paper','cream','arctic'],lite:['paper','cream','arctic'],white:['paper','cream'],blue:['ocean','sky','royal'],green:['forest','moss','emerald','mint','lime'],purple:['lavender','dusk'],violet:['lavender','dusk'],red:['crimson','ruby'],pink:['rose','candy','peach'],orange:['sunset','peach'],yellow:['gold','sand'],brown:['coffee','sand'],gray:['slate','graphite'],grey:['slate','graphite'],warm:['sunset','sand'],cool:['arctic','ocean']};
  let hit=null;for(const tk of toks){const al=Object.keys(AL).find(k=>tk===k||(k.length>=4&&scDL(tk,k)<=1));hit=names.find(n=>n===tk)||(al&&AL[al].find(n=>names.includes(n)))||names.find(n=>tk.length>=3&&n.startsWith(tk))||names.find(n=>tk.length>=4&&scDL(tk,n)<=1);if(hit)break}
  if(!hit)return nf(`a theme called “${toks.slice(-1)[0]||''}”`,'s2 theme '+names.slice(0,10).join(' / ')+' …');
  return A('',R.length?[{type:'sc_theme',index:R[0],theme:hit}]:[{type:'set_theme',theme:hit}])}
 case'case':{const mode=has('upper')?'upper':has('lower')?'lower':'capital';const all=T.some((t,j)=>!t.isRef&&(t.g==='all'||/^(?:everything|whole|all)$/.test(t.l)));return A('',[{type:'sc_case',index:dflt()+1,mode,all}])}
 case'swap':{if(R.length<2)return nf('two slides to swap','swap s1 s3');if(R[0]===R[1])return nf('two different slides to swap','swap s1 s3');return A('',[{type:'sc_swap',a:R[0],b:R[1]}])}
 case'move':{const f=need1();if(f==null)return nf('which slide to move','s2 move to 5');const from=f+1;let to=null;
  const words=T.filter(t=>!t.isRef).map(t=>t.l||'');const bare=T.filter(t=>!t.isRef&&(t.n!=null||t.nw!=null)).map(t=>t.n!=null?t.n:t.nw);
  const aft=has('after')||T.some(t=>t.g==='after'),bef=has('before')||T.some(t=>t.g==='before');
  if(R.length>1){const tg=R[1];to=aft?(tg>from?tg:tg+1):bef?(tg>from?tg-1:tg):tg}
  else if(bare.length){const tg=bare[0];to=aft?(tg>from?tg:tg+1):bef?(tg>from?tg-1:tg):tg}
  else if(words.some(w=>/^(?:first|top|start|beginning|front)$/.test(w)))to=1;
  else if(words.some(w=>/^(?:last|end|bottom|back)$/.test(w)))to=N;
  else if(words.some(w=>/^(?:up|earlier|left|forward|before)$/.test(w)))to=from-1;
  else if(words.some(w=>/^(?:down|later|right|backward|after)$/.test(w)))to=from+1;
  if(to==null)return nf('where to move it','s2 move to 5, s2 move up, s2 move last');
  if(to<1||to>N)return nf(`position ${to}`,'',`Your deck has ${N} slide${N>1?'s':''}.`);if(to===from)return A(`Slide ${from} is already at position ${to}.`,[]);
  return A('',[{type:'move_slide',from,to}])}
 case'dup':return A('',[{type:'duplicate_slide',index:dflt()+1}]);
 case'clear':{if(!R.length)return nf('which slide to clear','s2 clear');const i=R[0]-1,d=box(S[i].h);if(![...d.querySelectorAll('li,p')].some(x=>!x.closest('h1,h2,h3')))return nf(`anything to clear on slide ${i+1}`);return A('',[{type:'sc_clear',index:i+1}])}
 case'addslide':{const base=R.length?R[0]:cur+1;const pos=has('before')||T.some(t=>t.g==='before')?base-1:base;let ti='',bl=[];const body=pay;
  if(body){const c=body.indexOf(':');if(c>=0){ti=body.slice(0,c);bl=body.slice(c+1).split(/[;\n]|,\s/)}else{const a2=body.split(/[;\n]/);ti=a2.shift();bl=a2}}
  return A('',[{type:'sc_add_slide',pos,title:scQ(ti)||'New slide',bullets:bl.map(x=>scQ(x.replace(/^[-*•]\s*/,''))).filter(Boolean)}])}
 case'delete':{if(!R.length)return nf('which slide to delete','s3 delete');if(N<2)return A('I can’t delete the only slide in the deck.',[]);const u=[...new Set(R)].sort((a,b)=>b-a);if(u.length>=N)return A('That would delete every slide, so I left the deck alone.',[]);return A('',u.map(n=>({type:'delete_slide',index:n})))}
 case'read':{const i=dflt(),d=box(S[i].h),t=title(S[i].h),li=[...d.querySelectorAll('li')].map(x=>x.textContent.replace(/\s+/g,' ').trim()).filter(Boolean),h=d.querySelector('h1,h2,h3'),ps=[...d.querySelectorAll('p')].filter(x=>!x.closest('li,table')&&(!h||(h.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING))).map(x=>x.textContent.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,3);
  return A((`Slide ${i+1}: “${t}”`+(ps.length?'\n'+ps.join('\n'):'')+(li.length?'\n'+li.slice(0,10).map(x=>'• '+x).join('\n'):'')+(S[i].n?'\nNotes: '+S[i].n.slice(0,140):'')).slice(0,900),[{type:'go',index:i+1}])}
 case'open':return A('',[{type:'go',index:dflt()+1}]);
 }
 return null}

function local(m){const t=m.trim(),A=[];let r;
 if(W){if((r=t.match(/^Palette:\s*(.+)$/i))){if(/^auto/i.test(r[1])){W.pal=W.pal||palHint(W.text||'')||moodPal(W.topic+' '+W.text);W.set=W.set||bestSet(W.text||W.topic);W.motion=W.motion||autoMotion(W.topic+' '+W.text)}else W.pal=/surprise/i.test(r[1])?moodPal(W.topic+' '+W.text):(palByName(r[1])||moodPal(W.topic));return wiz()}
  if((r=t.match(/^Motion:\s*(.+)$/i))){W.motion=/dyn/i.test(r[1])?'dynamic':/none|static/i.test(r[1])?'none':'calm';return wiz()}
  if((r=t.match(/^Structure:\s*(.+)$/i))){W.set=/^best/i.test(r[1])?bestSet(W.topic+' '+W.text):(SETS().find(s=>s.n===r[1].trim())||bestSet(W.topic));return wiz()}
  if(W.asked===1&&!W.pal&&palHint(t)&&!isBuild(t)){W.pal=palHint(t);return wiz()}W=null}
 if(isBuild(t)){const b=parseBrief(t);if(!b.topic||!words(b.topic).length)return{reply:'What should the presentation be about? For example: “Make a 10-slide presentation about renewable energy, dark and blue”.',actions:[]};
  const fs=findSets(t,1)[0];W={topic:b.topic,n:b.n,pal:palHint(t),set:fs&&fs.sc>0?fs:null,text:t,asked:0};return wiz()}
 if(/^#/m.test(t)){const o=[];let c=null;t.split('\n').forEach(l=>{l=l.trim();if(!l)return;if(/^#+\s*/.test(l)){c={title:l.replace(/^#+\s*/,''),bullets:[]};o.push(c)}else if(c)c.bullets.push(l.replace(/^[-*•]\s*/,''))});if(o.length){o.forEach((s,k)=>A.push({type:'add_slide',title:s.title,bullets:s.bullets,layout:k===0&&!s.bullets.length?'title':'content'}));return{reply:`Added ${o.length} slide(s) from your outline.`,actions:A}}}
 if((r=t.match(/^(?:delete|remove)\s+slide\s+(\d+)/i)))return{reply:'',actions:[{type:'delete_slide',index:r[1]}]};
 if((r=t.match(/^(?:go to|open|show|jump to)\s+slide\s+(\d+)/i)))return{reply:'',actions:[{type:'go',index:r[1]}]};
 if((r=t.match(/^move\s+slide\s+(\d+)\s+(?:to|after)\s+(?:position\s+|slide\s+)?(\d+)/i)))return{reply:'',actions:[{type:'move_slide',from:r[1],to:r[2]}]};
 if((r=t.match(/^(?:duplicate|copy|clone)\s+slide\s+(\d+)/i)))return{reply:'',actions:[{type:'duplicate_slide',index:r[1]}]};
 if((r=t.match(/^notes?\s+(?:for\s+)?slide\s+(\d+)\s*[:\-]\s*([\s\S]+)/i)))return{reply:'',actions:[{type:'set_notes',index:r[1],text:r[2]}]};
 if((r=t.match(/^(?:retitle|title|rename)\s+slide\s+(\d+)\s+(?:to|as)\s+(.+)/i))){const i=ix(r[1]);if(i>=0){const d=box(deck.slides[i].h),e=d.querySelector('h1,h2,h3');if(e)return{reply:'',actions:[{type:'fill_slide',index:r[1],texts:[r[2]]}]}}return{reply:'',actions:[{type:'edit_slide',index:r[1],title:r[2]}]}}
 if((r=t.match(/^(?:rename|call|name)\s+(?:the\s+)?(?:deck|presentation)\s+(?:to\s+|as\s+)?(.+)/i)))return{reply:'',actions:[{type:'rename_deck',name:r[1]}]};
 if((r=t.match(/^replace\s+["“']?(.+?)["”']?\s+with\s+["“']?(.+?)["”']?$/i)))return{reply:'',actions:[{type:'replace_text',find:r[1],with:r[2]}]};
 if((r=t.match(/^(?:add|insert|make)\s+(?:a\s+|an\s+)?(bar|hbar|line|area|donut|pie)\s+(?:chart|graph)\s*(?:of|for|about|:|-)?\s*([\s\S]*)$/i))){let rest=r[2],ti='';const c0=rest.indexOf(':');if(c0>=0&&/^\s*[A-Za-z]/.test(rest.slice(c0+1))){ti=rest.slice(0,c0).trim();rest=rest.slice(c0+1)}const pr=rest.split(/[,;\n]/).map(x=>x.trim().match(/^(.+?)\s*[:=]?\s*(-?\d+(?:\.\d+)?)\s*[%$]?$/)).filter(Boolean);if(pr.length<2)return{reply:'Give me the numbers like this: add bar chart Sales: Q1 10, Q2 14, Q3 21',actions:[]};return{reply:'',actions:[{type:'add_chart',chart:r[1].toLowerCase(),title:ti||'Chart',labels:pr.map(x=>x[1].trim().replace(/[:=]$/,'')),values:pr.map(x=>+x[2])}]}}
 if(/\btransitions?\b/i.test(t)){if(/\b(?:no|off|remove|without|none)\b/i.test(t))return{reply:'',actions:[{type:'set_transition',style:'none'}]};const tl=t.toLowerCase(),hit=TRN().sort((a,b)=>b[1].length-a[1].length).find(x=>tl.includes(x[1]))||TRN().find(x=>x[1].split(/\s+/).some(w=>w.length>3&&tl.includes(w)));const sl=t.match(/slide\s+(\d+)/i);if(hit)return{reply:'',actions:[{type:'set_transition',style:hit[0],...(sl?{index:sl[1]}:{})}]};return{reply:'Transitions: '+TRN().map(x=>x[1]).join(', ')+'.',actions:[]}}
 if(/\banimat/i.test(t)){if(/\b(?:remove|clear|no|off|stop)\b/i.test(t))return{reply:'',actions:[{type:'animate',style:'none'}]};const tl=t.toLowerCase(),hit=ANN().sort((a,b)=>b[1].length-a[1].length).find(x=>tl.includes(x[1].replace(/ in$/,'')))||['flt'];const sl=t.match(/slide\s+(\d+)/i);return{reply:'',actions:[{type:'animate',style:hit[0],...(sl?{index:sl[1]}:{})}]}}
 if(/\bslide numbers?\b|\bfooter\b/i.test(t)){if(/\b(?:hide|remove|no|off|without|clear)\b/i.test(t))return{reply:'',actions:[{type:'set_footer',text:'',numbers:false}]};const ft=(t.match(/footer\s*(?:text|says?)?\s*[:\-]\s*(.+)$/i)||[])[1];return{reply:'',actions:[{type:'set_footer',...(ft?{text:ft}:{}),numbers:/numbers?/i.test(t)?true:undefined}]}}
 if((r=t.match(/auto[- ]?(?:advance|play)\s*(?:every|:)?\s*(\d+)/i)))return{reply:'',actions:[{type:'autoplay',seconds:r[1]}]};
 if(/\bfonts?\b|\btypeface\b|\buppercase\b|\ball caps\b|\bwatermark\b|\bpattern\b|\brounded?\b|\bbigger text\b|\bsmaller text\b|\blarger text\b/i.test(t)){const a={type:'set_design'},tl=t.toLowerCase();const fw=Object.keys(FONTS).find(f=>tl.includes(f.toLowerCase()))||Object.keys(FWORD).map(k=>tl.includes(k)?FWORD[k]:0).find(Boolean);if(fw)a.heading_font=fw;if(fw&&/\bbody\b|\ball\b/i.test(t))a.body_font=fw;
  if(/uppercase|all caps/i.test(t))a.uppercase=!/\b(?:no|not|stop|remove)\b/i.test(t);const pt=tl.match(/\b(dots|grid|lines)\b/);if(pt)a.pattern=pt[1];else if(/no pattern|remove pattern/.test(tl))a.pattern='none';const wm=t.match(/watermark\s*[:\-]?\s*["“]?(.+?)["”]?$/i);if(wm)a.watermark=wm[1];if(/round/i.test(t))a.radius=28;if(/bigger|larger/i.test(t))a.text_size=115;if(/smaller/i.test(t))a.text_size=88;
  if(Object.keys(a).length>1)return{reply:'',actions:[a]}}
 if((r=t.match(/^(?:show|find|browse|list|search|suggest)\s+(?:me\s+)?(?:some\s+)?templates?\s*(?:for|about|with|on|:)?\s*(.*)$/i))){const f=findTpl(r[1],'',5);if(!f.length)return{reply:'No templates matched. Try a word like “timeline”, “pricing”, “team”, “chart” or “quote”.',actions:[]};return{reply:`Templates for “${r[1]||'anything'}” (tap to add after slide ${cur+1}):`,ask:{options:f.map(x=>({label:x.name.slice(0,42),action:{type:'add_template',key:x.key,after:cur+1},pv:{h:T[x.key].h}}))},actions:[]}}
 if((r=t.match(/^(?:use|add|insert)\s+(?:the\s+)?template\s+(.+)$/i))){const f=findTpl(r[1],'',1);return f.length?{reply:'',actions:[{type:'add_template',key:f[0].key,after:cur+1}]}:{reply:'No template matched that name.',actions:[]}}
 if((r=t.match(/^(?:use|apply|switch to|load)\s+(?:the\s+)?(.+?)\s+(?:set|structure|deck|template set)$/i))){const s=findSets(r[1],1)[0];if(s&&s.sc>0)return{reply:'',actions:[{type:'use_set',key:s.k,mode:/append|add/i.test(t)?'append':'replace',title:deck.name!=='Untitled presentation'?deck.name:undefined}]}}
 if(/\b(?:sets?|structures?)\b/i.test(t)&&/\b(?:show|list|which|what|suggest|options)\b/i.test(t)){const c=findSets(t,6);return{reply:'Complete slide structures (tap to load, this replaces the deck):',ask:{options:c.map(s=>({label:`${s.n} (${s.len})`,action:{type:'use_set',key:s.k,mode:'replace'},pv:setPv(s,deck.name,null)}))},actions:[]}}
 if(/^(?:compare|more|show|other|different)\s+(?:me\s+)?(?:some\s+)?(?:looks?|palettes|colou?r\s?schemes?|colou?rs)\b/i.test(t)){const ps=[...palOpts((LB&&LB.topic)||deck.name,lastPal)];PAL.forEach(p=>{if(ps.length<6&&!ps.includes(p)&&p.n!==lastPal)ps.push(p)});return{reply:'Tap a look to apply it to the whole deck (each one bundles colours, fonts and finishing touches):',ask:{options:ps.slice(0,6).map(p=>({label:p.n,action:{type:'set_design',palette:p.n},sw:swOf(p),pv:p}))},actions:[]}}
 if(/^type pairings?\b|\b(?:font|type)\s*(?:pairings?|combos?|combinations?)\b/i.test(t))return{reply:'Pick a type pairing (headings + body text):',ask:{options:PAIRS.map(([n,h,b])=>({label:n+' · '+h,action:{type:'set_design',heading_font:h,body_font:b},pv:{f:h}}))},actions:[]}
 if(/\b(?:swap|change|switch|different|another|new|other)\b.*\b(?:layout|template)\b/i.test(t)&&!/\b(?:set|structure|deck)\b/i.test(t)){const sl=t.match(/slide\s+(\d+)/i),i=sl?ix(sl[1]):cur;if(i<0)return{reply:'That slide number does not exist.',actions:[]};const c=similarTpl(i,6);if(!c.length)return{reply:'I could not find a similar layout for that slide.',actions:[]};return{reply:`Pick a new layout for slide ${i+1} (your text is kept):`,ask:{options:c.map(x=>({label:T[x.k].n.slice(0,34),action:{type:'swap_template',index:i+1,key:x.k},pv:{h:fillSlots(T[x.k].h,slotsOf(deck.slides[i].h))}}))},actions:[]}}
 if(/\bmotion\b/i.test(t)){const p=/dynamic|lively|energetic|more|bold/i.test(t)?'dynamic':/\b(?:none|no|off|static|stop|less|without)\b/i.test(t)?'none':'calm';return{reply:'',actions:[{type:'set_motion',preset:p}]}}
 if(/\b(?:check|review|audit|polish|proofread)\b.*\b(?:deck|slides?|presentation)\b|\bfit (?:the )?text\b|\bfix overflow\b/i.test(t)){const q=qa(),bits=[],pl=a=>a.length>1?'s':'';if(q.over.length)bits.push(`Text runs past the slide edge on slide${pl(q.over)} ${q.over.join(', ')}.`);if(q.ph.length)bits.push(`Placeholder text is left on slide${pl(q.ph)} ${q.ph.join(', ')}.`);const o=[];if(q.over.length)o.push({label:'📐 Fit text',action:{type:'fit_text'}});if(q.over.length&&modelOn())o.push({label:'✍️ Tighten wording with AI',value:`Shorten the text on slide${pl(q.over)} ${q.over.join(', ')} so it fits, keep the meaning, use fill_slide.`});if(q.ph.length&&modelOn())o.push({label:'✍️ Fill placeholders with AI',value:`Replace the placeholder text on slide${pl(q.ph)} ${q.ph.join(', ')} with real content for this topic, use fill_slide.`});return{reply:bits.length?bits.join(' '):`Looks good: ${deck.slides.length} slides, nothing runs off the edge and no placeholder text found.`,...(o.length?{ask:{options:o}}:{}),actions:[]}}
 if(/\b(?:palettes?|colou?rs?|colou?rful|look|restyle|recolou?r|theme|dark|light|style|vibe|mood)\b/i.test(t)){const tl=t.toLowerCase(),th=themes().find(x=>new RegExp('\\b'+x+'\\b','i').test(t)&&!PAL.some(p=>p.n.toLowerCase().includes(x)));if(th&&/\b(theme|style|look|colou?rs?)\b/i.test(t))return{reply:'',actions:[{type:'set_theme',theme:th}]};const p=palHint(t);if(p)return{reply:'',actions:[{type:'set_design',palette:p.n}]};if(th)return{reply:'',actions:[{type:'set_theme',theme:th}]};return{reply:'Pick a palette for your deck:',ask:{options:[...palOpts('',lastPal).map(p=>({label:p.n,action:{type:'set_design',palette:p.n},sw:swOf(p),pv:p}))]},actions:[]}}
 if(/^(?:add|new|create|insert)\b.*\bslide\b/i.test(t)){const lay=(t.split(/slide/i)[0].match(/\b(title|section|quote|statement|thank(?:s| you)|two[- ]col\w*)\b/i)||[])[1]||'content';let body=t.replace(/^(?:add|new|create|insert)\s+(?:a\s+|an\s+|another\s+)?(?:\w+[\s-]?\w*\s+)?slide\b\s*(?:about|on|called|titled|named|for|with)?\s*/i,'').replace(/^:\s*/,'');const c=body.indexOf(':');let ti,bl;if(c>=0){ti=body.slice(0,c);bl=body.slice(c+1)}else{const p=body.split(/[;\n]/);ti=p.shift();bl=p.join(';')}
  return{reply:'',actions:[{type:'add_slide',title:ti.trim()||'New slide',bullets:bl.split(/[;\n]|,\s/).map(x=>x.trim().replace(/^[-*•]\s*/,'')).filter(Boolean),layout:/thank/i.test(lay)?'thanks':/two/i.test(lay)?'two':lay.toLowerCase()}]}}
 if(/^(?:present|start\s+(?:the\s+)?(?:show|presentation)|play)\b/i.test(t))return{reply:'',actions:[{type:'present'}]};
 if(/(summar|outline of|what(?:'s| is| do i have)?\s+in|list|overview)/i.test(t))return{reply:`“${deck.name}” · ${deck.slides.length} slides · ${deck.theme==='custom'?(lastPal||'custom colours'):deck.theme}\n`+deck.slides.map((s,i)=>`${i+1}. ${title(s.h)}`).join('\n'),actions:[]};
 return{reply:'I can design a whole deck offline. Try:\n• Make a 10-slide presentation about renewable energy\n• dark and blue colours · use Neon Night palette\n• show templates for timeline · add bar chart Sales: Q1 10, Q2 14\n• fade transition · animate slides · footer: My Company\n• add slide: Title; point one; point two · move slide 2 to 5\n• serif font · uppercase headings · watermark: Confidential\n• compare looks · type pairings · swap layout · motion dynamic · check my deck\n\nConnect a model with ⚙ and I’ll also write all the content for you.',actions:[]}}
/* ---- model connection ---- */
const __sfMemKeys={k:'',keys:{}};
const cfg=()=>{const base=LS('slidebeta-chatcfg')||{};return Object.assign({},base,{k:__sfMemKeys.k||base.k||'',keys:Object.assign({},base.keys||{},__sfMemKeys.keys||{})})};
window.sfScrubChatSecrets=()=>{__sfMemKeys.k='';__sfMemKeys.keys={};const c=LS('slidebeta-chatcfg')||{};delete c.k;delete c.keys;LS('slidebeta-chatcfg',c);if(Q('#cky'))Q('#cky').value=''};

/* ===== SlideBeta Universal AI Provider Registry & Hub ===== */
const PROV_INFO = {
  ollama: { name: 'Ollama Localhost', type: 'local', ep: 'http://127.0.0.1:11434/v1', defaultModel: 'llama3.2:latest', models: ['llama3.2:latest','llama3.2:1b','qwen3:4b','qwen2.5-coder:1.5b','granite4:latest','phi3:mini','mistral:latest','deepseek-r1:latest'], keyReq: false },
  bridge: { name: 'Local AI Bridge (8080)', type: 'local', ep: 'http://127.0.0.1:8080/v1', defaultModel: 'default', models: ['default','llama3.2:1b','llama3.2:latest','qwen3:4b','qwen2.5-coder:1.5b','phi3:mini','granite4:latest'], keyReq: false },
  lmstudio: { name: 'LM Studio', type: 'local', ep: 'http://127.0.0.1:1234/v1', defaultModel: 'local-model', models: ['local-model'], keyReq: false },
  vllm: { name: 'vLLM Server', type: 'local', ep: 'http://127.0.0.1:8000/v1', defaultModel: 'default', models: ['default'], keyReq: false },
  kobold: { name: 'KoboldCPP', type: 'local', ep: 'http://127.0.0.1:5001/v1', defaultModel: 'koboldcpp', models: ['koboldcpp'], keyReq: false },
  local_custom: { name: 'Custom Localhost', type: 'local', ep: 'http://127.0.0.1:11434/v1', defaultModel: 'llama3.2:1b', models: ['llama3.2:1b'], keyReq: false },
  groq: { name: 'Groq Cloud', type: 'cloud_oai', ep: 'https://api.groq.com/openai/v1', defaultModel: 'llama-3.3-70b-versatile', models: ['llama-3.3-70b-versatile','llama-3.1-8b-instant','qwen-qwq-32b','mixtral-8x7b-32768','deepseek-r1-distill-llama-70b'], keyReq: true, keyPrefix: 'gsk_' },
  gemini: { name: 'Google Gemini', type: 'cloud_oai', ep: 'https://generativelanguage.googleapis.com/v1beta/openai', defaultModel: 'gemini-2.5-flash', models: ['gemini-2.5-flash','gemini-2.5-pro','gemini-2.0-flash','gemini-1.5-flash'], keyReq: true },
  openai: { name: 'OpenAI', type: 'cloud_oai', ep: 'https://api.openai.com/v1', defaultModel: 'gpt-4o-mini', models: ['gpt-4o-mini','gpt-4o','o3-mini','gpt-4-turbo'], keyReq: true, keyPrefix: 'sk-' },
  anthropic: { name: 'Anthropic Claude', type: 'anthropic', ep: 'https://api.anthropic.com/v1', defaultModel: 'claude-3-5-sonnet-20241022', models: ['claude-3-7-sonnet-20250219','claude-3-5-sonnet-20241022','claude-3-5-haiku-20241022'], keyReq: true, keyPrefix: 'sk-ant-' },
  openrouter: { name: 'OpenRouter', type: 'cloud_oai', ep: 'https://openrouter.ai/api/v1', defaultModel: 'anthropic/claude-3.5-sonnet', models: ['anthropic/claude-3.5-sonnet','openai/gpt-4o-mini','deepseek/deepseek-r1','meta-llama/llama-3.3-70b-instruct','google/gemini-2.0-flash-001'], keyReq: true, keyPrefix: 'sk-or-' },
  deepseek: { name: 'DeepSeek', type: 'cloud_oai', ep: 'https://api.deepseek.com/v1', defaultModel: 'deepseek-chat', models: ['deepseek-chat','deepseek-reasoner'], keyReq: true },
  mistral: { name: 'Mistral AI', type: 'cloud_oai', ep: 'https://api.mistral.ai/v1', defaultModel: 'mistral-small-latest', models: ['mistral-small-latest','mistral-large-latest','codestral-latest'], keyReq: true },
  custom_api: { name: 'Custom OpenAI-compatible API', type: 'cloud_oai', ep: 'https://api.openai.com/v1', defaultModel: 'gpt-4o-mini', models: ['gpt-4o-mini'], keyReq: true },
  auto: { name: 'Auto Smart Hybrid', type: 'special' },
  free: { name: 'Free Zero-Auth', type: 'special' },
  off: { name: 'Offline Commands Only', type: 'special' }
};

const PROV_LOCAL_KEYS = new Set(['ollama','bridge','lmstudio','vllm','kobold','local_custom','local']);
const PROV_CLOUD_KEYS = new Set(['groq','gemini','openai','anthropic','openrouter','deepseek','mistral','custom_api']);

const modelOn = (task) => {
  const c = cfg();
  if (task && c.taskRouting !== false && c.tasks && c.tasks[task]) {
    const tm = c.tasks[task];
    if (tm.startsWith('local:')) return 'l';
    if (tm.startsWith('anthropic:') || tm.includes('claude')) return 'a';
    if (tm.includes(':')) return 'o';
    if (tm.startsWith('free:')) return 'z';
  }
  const p = c.p || 'auto';
  if (p === 'off') return '';
  if (PROV_LOCAL_KEYS.has(p)) return 'l';
  if (p === 'anthropic' && c.k) return 'a';
  if (PROV_CLOUD_KEYS.has(p) && c.k) return p === 'anthropic' ? 'a' : 'o';
  if (p === 'auto' && window.claude) return 'c';
  if (p === 'auto' && c.k) return (/^sk-ant/.test(c.k) ? 'a' : 'o');
  if (p === 'auto' || p === 'free') return 'z';
  return '';
};
function sysPrompt(){const ctx=deck.slides.map((s,i)=>`${i+1}. ${title(s.h)} | ${slotsOf(s.h).slice(0,8).map(x=>x.slice(0,46)).join(' / ')}`).join('\n');
 return `You are the AI presentation designer inside SlideBeta, a slide editor. You build and restyle WHOLE presentations: choose the slide structure (template set), colours, fonts, transitions and animations, then write the content. Reply with ONLY one JSON object: {"reply":"one or two friendly sentences","actions":[...]}. To fetch data first, reply {"lookup":[...]} and you will get results back (use at most 2 rounds).
LOOKUPS: {"type":"get_set","key":"rwd8"} (returns each slide's title and text slots), {"type":"search_sets","query":"..."}, {"type":"search_templates","query":"timeline","category":"optional","limit":6}, {"type":"similar_templates","index":3} (other layouts for slide 3 with a similar amount of text).
ACTIONS (slide numbers are 1-based):
EXTRA ACTIONS (use as type): ${window.sfX?window.sfX.doc:""}
- use_set{key,mode:"replace"|"append"|"after",title,by,slides:optional target count} inserts a complete designed deck; then fill_slide for every slide.
- fill_slide{index,texts:[...],notes} replaces the slide's text slots in order (null keeps the original; keep each text about the same length as the original slot, short and punchy).
- add_template{key,texts:[...],after} inserts one designed slide from a template key (search first).
- swap_template{index,key} re-lays out an existing slide with another template and keeps its text (use similar_templates first). set_motion{preset:"calm"|"dynamic"|"none"} sets transitions and entrance animations in one step. fit_text{} shrinks text until every slide fits.
- build_deck{title,theme,slides:[{layout,title,bullets,subtitle,notes}]} plain slides when no set fits. add_slide{layout,title,bullets,subtitle,after,notes}, edit_slide{index,layout,title,bullets,subtitle}, delete_slide{index}, move_slide{from,to}, duplicate_slide{index}. Layouts: title, content, two, section, quote, statement, thanks.
- set_design{palette:"<name>" OR b1,b2 (background colours, b2 optional),fg,ac,ac2 (hex),heading_font,body_font,text_size:70-140,uppercase,heading_weight:"400"|"700"|"900",letter_spacing:-3..10,margins:40-160,radius:0-40,pattern:"dots"|"grid"|"lines"|"none",watermark,watermark_corner:"br"|"bl"|"tr"|"tl"}
- set_theme{theme}, set_footer{text,numbers}, set_transition{style,index?} (style: none or ${trOK().join(', ')}), animate{style,index?} (style e.g. ${['fd','flt','fl','zm','pop','blr'].join(', ')} or "none"; omit index for every slide), autoplay{seconds,loop}, add_chart{chart:"bar"|"hbar"|"line"|"area"|"donut",title,labels,values,index?}, set_notes{index,text}, rename_deck{name}, replace_text{find,with}, go{index}, present{}.
- ask{question,options:[{label,value,swatch:["#hex","#hex","#hex"]}]} only when the topic or a key choice is truly missing; picking an option sends its value back as the next message.
FONTS: ${Object.keys(FONTS).join(', ')}. BUILT-IN THEMES: ${themes().join(', ')}.
PALETTES (use the exact name in set_design.palette): ${PAL.map(p=>`${p.n} [${p.t.split(' ').slice(0,6).join(' ')}]`).join('; ')}. Custom hex colours are fine too; text must contrast strongly with the background.
TEMPLATE SETS (key: name, slides): ${SETS().map(s=>`${s.k}: ${s.n}, ${s.len}`).join('; ')}.
TEMPLATE CATEGORIES for search_templates: ${cats()}.
HOW TO WORK: when asked for a presentation, decide everything yourself. 1) Pick the set that best matches the purpose. If no set matches, pick the closest SIMILAR set. If none is similar, build from single templates with add_template in this order: title, agenda, then middle slides (Writing templates, or Coding templates when the topic is programming), and thanks as the last slide (or build_deck). 2) get_set to see the slots. 3) Reply with use_set + fill_slide for EVERY slide (real, specific content for the user's topic, correct numbers of slots), plus set_design with a palette that fits topic, audience and mood, set_footer (deck title, numbers true), set_transition (fd is a safe default), animate if asked or the deck is for a talk, and short speaker notes via fill_slide.notes. Match the fonts to the tone with set_design heading_font/body_font (Georgia or Palatino Linotype for formal, Trebuchet MS for friendly, Arial Black or Impact for bold, Courier New for technical) and use set_motion instead of separate transition and animate calls. For decks over 10 slides, send use_set, set_design, set_footer, set_motion and fill_slide for the first 8 slides only; the app will ask you for the rest. Keep bullet text under 12 words. Do not invent statistics: use clearly generic figures or placeholders when unsure and say so. After building, suggest one alternative look in your reply.
CURRENT DECK "${deck.name}" (theme ${deck.theme==='custom'?'custom: '+(lastPal||'custom colours'):deck.theme}, viewing slide ${cur+1}):
${ctx}`}
const prefLines=c=>{c=c||{};const x=[];if(c.au)x.push('Audience: write for '+c.au+'.');if(c.lg)x.push('Language: write all slide text and speaker notes in '+c.lg+'.');if(c.to)x.push('Tone: '+c.to+'.');if(c.dl==='brief')x.push('Detail: keep slides sparse, at most 3 short bullets each and brief notes.');else if(c.dl==='detailed')x.push('Detail: richer slides with 4 to 6 specific bullets each and fuller speaker notes.');if(c.bs==='phrases')x.push('Bullets: short phrases, not full sentences.');else if(c.bs==='sentences')x.push('Bullets: complete sentences.');if(c.nt)x.push('Always include speaker notes for every slide you write.');if(c.fx)x.push('Facts: never state a statistic, date, quote or source you cannot verify; use a clearly marked placeholder such as [add figure] instead.');if(c.ne)x.push('Do not use emoji in slide text.');if(c.i&&c.i.trim())x.push('The user asks you to follow these instructions for all content you write (the JSON reply format still applies): '+c.i.trim().slice(0,800));return x};
window.sfPrefs=()=>prefLines(cfg());window.sfPrefsCfg=()=>cfg();
const _sp0=sysPrompt;sysPrompt=()=>{const x=prefLines(cfg());return _sp0()+(window.sfDirector?window.sfDirector.prompt('assistant'):'')+(x.length?'\n\nUSER PREFERENCES:\n'+x.join('\n'):'')};
let ABORT=null,SW='';
const PROV_NAME={a:'Anthropic',o:'the OpenAI-compatible API',c:'the built-in Claude',z:'the free zero-auth model service',l:'your local model'};
function niceErr(e,st,p,c){const m=String((e&&e.message)||e||'');if(m==='timeout')return'The model took too long to answer. Try again, or ask for fewer slides at a time.';if(m==='Stopped')return'Stopped';if(/^No AI provider answered/.test(m))return'Every connected model failed just now ('+m.replace(/^No AI provider answered\.\s*/,'').slice(0,240)+'). Your deck was not changed. Wait a moment and retry, or add a backup model in ⚙ settings.';
 if(st===401||st===403||/invalid.*key|api key|unauthor/i.test(m))return'The API key was rejected'+(m&&st?' ('+st+')':'')+'. Check the key and provider in ⚙ settings.';
 if(st===404||/model.*(not found|does not exist)|not_found/i.test(m))return'That model name was not found'+(c&&c.m?': '+c.m:'')+'. Check the Model field in ⚙ settings.';
 if(st===429||/rate.?limit|overloaded|quota/i.test(m))return'The service is rate-limiting or overloaded'+(st?' ('+st+')':'')+'. Wait a moment and retry.';
 if(/failed to fetch|networkerror|load failed/i.test(m))return p==='l'?'Cannot reach the local model at '+(c&&c.e||'http://localhost:11434/v1')+'. Is Ollama or LM Studio running and allowing browser access (CORS)?':'Cannot reach '+PROV_NAME[p]+'. Check your internet connection.';
 return m||'Unknown error'}
async function fetchRetry(url,opt,ac,p,c){let last;for(let k=0;k<3;k++){if(ac.signal.aborted)throw new Error(ac.signal.reason==='timeout'?'timeout':'Stopped');
  try{const r=await fetch(url,Object.assign({},opt,{signal:ac.signal}));if(r.ok||![429,500,502,503,504,529].includes(r.status)||k===2)return r;last=r;const ra=+r.headers.get('retry-after');await new Promise(z=>setTimeout(z,Math.min(8000,ra>0?ra*1000:1200*(k+1)*(k+1))))}
  catch(e){if(ac.signal.aborted)throw new Error(ac.signal.reason==='timeout'?'timeout':'Stopped');if(k===2)throw e;await new Promise(z=>setTimeout(z,1200*(k+1)))}}return last}
/* ---- failover: if the main model is down, rate-limited or returns junk, the next one takes over ---- */
const BKM=()=>{const b=cfg().bk;return b==='off'||b==='free'?b:'mine'};
function planChain(small){const c=cfg(),p=modelOn(),F=window.sfFree,mode=BKM();
 if(!p||!F||!F.run||mode==='off')return null;
 const o={maxTokens:small?60:12000,temp:c.t},e=[];
 if(p==='a'||p==='o')e.push(...(F.keyEntries?F.keyEntries(c,o):[]),...(F.claudeEntry?F.claudeEntry():[]));
 else if(p==='c')e.push(...(F.claudeEntry?F.claudeEntry():[]),...(F.keyEntries?F.keyEntries(c,Object.assign({loose:1},o)):[]));
 else if(p==='l')e.push(F.localEntry(c.e,c.m,c.t));
 else if(p==='z'&&F._t&&F._t.freeChain)e.push(...F._t.freeChain({model:c.m,temp:c.t}));
 if((mode==='free'||p==='z')&&F._t&&F._t.freeChain){
  const fc=F._t.freeChain({model:c.m,temp:c.t});
  fc.forEach(x=>{if(!e.some(y=>y.name===x.name))e.push(x)});
 }
 return e.length>1?e:null}
async function llm(msgs,sysOv,opt){
 if(!modelOn())return null;
 const ents=opt&&opt.strict?null:planChain(!!sysOv);
 if(!ents)return llmSingle(msgs,sysOv);
 const sys=sysOv||sysPrompt(),ac=new AbortController();ABORT=ac;const tm=setTimeout(()=>ac.abort('timeout'),180000);let raw=null;
 try{
  const r=await window.sfFree.run(ents,sys,msgs,{cancel:()=>ac.signal.aborted,hedge:60000,
   validate:sysOv?(t=>String(t).trim()?t:null):(t=>{let o=null;try{o=parse(t)}catch(e){}if(o&&!o.bad)return t;if(raw==null)raw=t;return null}),
   onSwitch:to=>{SW=String(to).replace(/^Your /,'');refresh()}});
  SW=r.by===ents[0].name?'':String(r.by).replace(/^Your /,'');refresh();return r.text
 }catch(e){
  if(raw!=null&&!ac.signal.aborted)return raw;
  const c=cfg(),p=modelOn();const m=ac.signal.reason==='timeout'?new Error('timeout'):e;
  throw new Error(niceErr(m,m&&m.st,p,c))
 }finally{clearTimeout(tm);if(ABORT===ac)ABORT=null}}
async function llmSingle(msgs,sysOv){const c=cfg(),p=modelOn(),sys=sysOv||sysPrompt();if(!p)return null;
 const ac=new AbortController();ABORT=ac;const tm=setTimeout(()=>ac.abort('timeout'),180000);
 const gone=new Promise((_,rej)=>ac.signal.addEventListener('abort',()=>rej(new Error(ac.signal.reason==='timeout'?'timeout':'Stopped'))));gone.catch(()=>{});
 try{
  if(p==='a'){const r=await fetchRetry('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':c.k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:c.m||'claude-sonnet-5-5',max_tokens:sysOv?60:12000,system:sys,messages:msgs,...(c.t?{temperature:+c.t}:{})})},ac,p,c);const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error((j.error&&j.error.message)||r.status);e.st=r.status;throw e}return(j.content||[]).map(x=>x.text||'').join('')}
  if(p==='o'){const r=await fetchRetry((c.e||'https://api.openai.com/v1').replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+c.k},body:JSON.stringify({model:c.m||'gpt-4o-mini',messages:[{role:'system',content:sys},...msgs],...(sysOv?{max_tokens:60}:{}),...(c.t?{temperature:+c.t}:{})})},ac,p,c);const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error((j.error&&j.error.message)||r.status);e.st=r.status;throw e}return j.choices[0].message.content}
  if(p==='z'||p==='l')return await Promise.race([window.sfFree.chat(sys,msgs,{provider:p==='l'?'local':'free',cfg:c,cancel:()=>ac.signal.aborted}),gone]);
  if(p==='c')return await Promise.race([window.claude.complete(sys+'\n\nConversation:\n'+msgs.map(x=>x.role+': '+x.content).join('\n')+'\nassistant:'),gone]);
  return null}
 catch(e){const err=new Error(niceErr(e,e&&e.st,p,c));err.st=e&&e.st;throw err}
 finally{clearTimeout(tm);if(ABORT===ac)ABORT=null}}
function parse(s){s=String(s).replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a>=0&&b>a)try{const o=JSON.parse(s.slice(a,b+1)),acts=arr(o.actions),lk=[...arr(o.lookup),...acts.filter(x=>x&&LOOKUP.has(x.type))];return{reply:String(o.reply||''),actions:acts.filter(x=>!(x&&LOOKUP.has(x.type))),lookup:lk}}catch(e){}const sv=salvage(s);if(sv)return sv;return{reply:s.trim().slice(0,1500),actions:[],lookup:[],bad:1}}
async function agent(hist,label){if(!modelOn())return null;const msgs=hist.slice(-12).map(x=>({role:x.r==='u'?'user':'assistant',content:x.t}));
 for(let r=0;r<3;r++){statFn(label||(r?'Writing slide content…':'Picking structure, colours and content…'));const raw=await llm(msgs);if(raw==null)return null;const o=parse(raw);
  if(o.bad&&!o.actions.length&&r<2){statFn('Model reply was not valid JSON, asking again…');msgs.push({role:'assistant',content:String(raw).slice(0,4000)},{role:'user',content:'Your reply was not valid JSON. Reply again with ONLY one JSON object {"reply":"...","actions":[...]} and no other text.'});continue}
  if(o.lookup.length&&r<2){msgs.push({role:'assistant',content:raw},{role:'user',content:'LOOKUP RESULTS (JSON):\n'+JSON.stringify(o.lookup.slice(0,4).map(lookup)).slice(0,16000)+'\nNow reply with your final JSON (actions).'});continue}
  return o}return null}
/* ---- chat UI ---- */
let hist=LS('slidebeta-chat')||[],busy=false;const L=Q('#chl');
const refitPv=()=>L.querySelectorAll('.tp').forEach(t=>{const w=t.clientWidth,s=t.firstChild;if(w&&s)s.style.transform='scale('+(w/SFW)+')'});
try{new ResizeObserver(refitPv).observe(L)}catch(e){}
const UIRE=/^(?:compare looks|type pairings?|swap layout|check my deck)\s*$/i;
const act=a=>{const b=snapDeck();let r=null;try{r=apply(a)}catch(e){}render();flushSave();add('a',r?'✓ '+r:'That change could not be applied.',r?[['↶ Undo',()=>restore(b)]]:null)};
function chipBtn(lab,fn,sw,pv,keep){const b=document.createElement('button');b.className='btn';
 const ll=()=>{const l=document.createElement('span');l.className='ll';l.textContent=lab;b.append(l)};
 if(pv&&pv.h){b.classList.add('look');const t=document.createElement('span');t.className='tp';if(pv.vars)t.style.cssText=pv.vars;const s=document.createElement('span');s.className='slide';s.innerHTML=pvHtml(pv.h);t.append(s);b.append(t);ll()}
 else if(pv&&pv.b1){b.classList.add('look');const p=document.createElement('span');p.className='lp';const bg=pv.b2&&pv.b2!==pv.b1?`linear-gradient(135deg,${pv.b1},${pv.b2})`:pv.b1;p.style.cssText=`background:${bg};color:${pv.fg||'#fff'};font-family:${FONTS[pv.hf]||'Georgia,serif'}`;p.innerHTML='<b>Aa</b><em></em><u></u>';p.querySelector('em').style.background=pv.ac||'#38bdf8';p.querySelector('u').style.background=pv.ac2||pv.ac||'#a78bfa';b.append(p);ll()}
 else if(pv&&pv.f){b.classList.add('fp');b.style.fontFamily=FONTS[pv.f]||pv.f;b.textContent=lab}
 else{if(sw){const i=document.createElement('i');const c=arr(sw).map(hex6).filter(Boolean);if(c.length){i.style.cssText=`display:inline-block;width:36px;height:12px;border-radius:6px;margin-right:6px;border:1px solid #8886;vertical-align:-1px;background:linear-gradient(90deg,${c[0]} 0 40%,${c[1]||c[0]} 40% 70%,${c[2]||c[0]} 70%)`;b.append(i)}}b.append(document.createTextNode(lab))}
 b.onclick=()=>{if(!keep)[...b.parentNode.children].forEach(x=>x.disabled=true);fn()};return b}
function add(cls,t,chips){const d=document.createElement('div');d.className='cm '+cls;d.textContent=t;if(chips&&chips.length){const c=document.createElement('span');c.className='ch';const pvs=chips.filter(x=>x[3]);if(pvs.length){c.classList.add('lk');if(pvs.some(x=>x[3].h))c.classList.add('lk2')}chips.forEach(([n,f,sw,pv,keep])=>c.append(chipBtn(n,f,sw,pv,keep)));d.append(c)}L.append(d);refitPv();L.scrollTop=L.scrollHeight;return d}
const snapDeck=()=>JSON.stringify({d:deck,c:cur});
function restore(j){const o=JSON.parse(j);Object.keys(deck).forEach(k=>delete deck[k]);Object.assign(deck,o.d);cur=Math.min(o.c,deck.slides.length-1);render();flushSave()}
function quick(msg,fn){const before=snapDeck();try{const r=fn();if(r===false)throw 0}catch(e){add('a err','That change could not be applied.');return}render();flushSave();add('a',msg,[['↶ Undo',()=>restore(before)]])}
function optChips(o){return arr(o).slice(0,8).map(x=>{const lab=String(x.label||x.value||'').slice(0,60),sw=x.sw||x.swatch,pv=x.pv||(sw?(palByName(lab)||swPv(sw)):null)||undefined;if(x.action)return[lab,()=>act(x.action),sw,pv,1];return[lab,()=>send(String(x.value||x.label)),sw,pv]})}
function styleChips(){const K=1;const c=[['🎨 Another palette',()=>quick('Restyled.',()=>{const p=moodPal((LB&&LB.topic)||deck.name,lastPal);applyPal(p);if(LB)LB.pal=p.n;lastMsg='Now using '+p.n}),null,null,K],
 ['🖼 Compare looks',()=>send('compare looks'),null,null,K],['🔤 Type pairings',()=>send('type pairings'),null,null,K],
 ['✨ Animate slides',()=>quick('Added animations.',()=>{deck.slides.forEach(s=>{s.h=animate(s.h,'flt')})}),null,null,K],
 ['🧩 Swap this layout',()=>send('swap layout'),null,null,K],['🩺 Check & polish',()=>send('check my deck'),null,null,K]];
 if(LB)c.splice(1,0,['🔀 Another structure',()=>{if(modelOn()){send(`Rebuild this presentation with a different slide structure (not “${LB.set.n}”) and rewrite the content. Keep the current colours.`);return}quick('Switched structure.',()=>{const c2=findSets(LB.topic,6).filter(s=>s.k!==LB.set.k);const s=c2[(LB.idx=(LB.idx||0)+1)%c2.length]||c2[0];if(!s)return false;const pal=palByName(LB.pal);let Lx=thin(setSlides(s.k,{title:LB.topic}),LB.n);deck.slides=Lx;cur=0;if(pal)applyPal(pal);deck.foot=LB.topic.slice(0,60);deck.num=true;LB.set=s;if(LB.motion)setMotion(LB.motion)})},null,null,K]);return c}
let lastMsg='';
const clip=(v,n)=>{v=String(v==null?'':v).replace(/\s+/g,' ').trim();return v.length>n?v.slice(0,n-1)+'…':v};
function descAct(a){const t=String(a.type||'').replace(/^sc_/,''),n=a.index!=null?' '+a.index:'',T={use_set:'Start from template set',build_deck:'Build deck',get_set:'Read template set',fill_slide:'Write slide'+n,set_design:'Change design',set_theme:'Set theme',set_footer:'Set footer',set_transition:'Set transitions',set_motion:'Set motion',animate:'Animate slides',autoplay:'Set autoplay',add_chart:'Add chart',set_notes:'Speaker notes, slide'+n,rename_deck:'Rename deck',replace_text:'Replace text',add_slide:'Add slide',delete_slide:'Delete slide'+n,move_slide:'Move slide '+(a.from||'')+' to '+(a.to||''),duplicate_slide:'Duplicate slide'+n,edit_slide:'Edit slide'+n,go:'Go to slide'+n,present:'Start presentation'};
 let d='';if(a.set||a.key)d=clip(a.set||a.key,60);else if(a.palette)d='Palette: '+clip(a.palette,40);else if(a.theme)d=clip(a.theme,40);else if(Array.isArray(a.texts)&&a.texts.length)d=clip(a.texts[0],90);else if(a.title)d=clip(a.title,90);else if(a.text)d=clip(a.text,90);else if(a.name)d=clip(a.name,60);else if(a.style)d=clip(a.style,40);else if(a.find)d=clip(a.find,30)+' → '+clip(a.with,30);
 if(a.type==='delete_slide'||/^set_design$/.test(a.type)&&(a.heading_font||a.body_font))d=d||clip([a.heading_font,a.body_font].filter(Boolean).join(' / '),60);
 return[T[t]||T[a.type]||t.replace(/_/g,' ').replace(/^./,c=>c.toUpperCase()),d]}
let SFSTOP=false,FORCE_RV=false;
const WORK=window.sfWork=window.sfWork||{owner:'',label:'',subs:[],cancel:null,begin(o,l){if(this.owner&&this.owner!==o)return false;this.owner=o;this.label=l||this.label;this.emit();return true},set(l){this.label=l;this.emit()},end(o){if(this.owner===o){this.owner='';this.label='';this.cancel=null;this.emit()}},emit(){this.subs.slice().forEach(f=>{try{f(this)}catch(e){}})},on(f){this.subs.push(f)}};
const QUEUE=[],SFQ=new Set();
const otherBusy=()=>!!(WORK.owner&&WORK.owner!=='chat');
function paintWork(){const el=Q('#cwk'),sp=el.querySelector('span'),n=QUEUE.length,ag=WORK.owner==='agent';el.classList.toggle('on',ag||n>0);
 sp.textContent=(ag?'🤖 '+(WORK.label||'Agent is working')+(n?' · ':''):'')+(n?n+' message'+(n>1?'s':'')+' queued, will run next':'');
 Q('#cwx').hidden=!(ag&&WORK.cancel);Q('#cwq').hidden=!n}
function drain(){if(busy||otherBusy())return;const q=QUEUE.shift();paintWork();if(q){const pre=q.pre||null;send(q.m,pre)}}
WORK.on(()=>{paintWork();if(!WORK.owner)setTimeout(drain,0)});
Q('#cwx').onclick=()=>{WORK.cancel&&WORK.cancel()};Q('#cwq').onclick=()=>{QUEUE.length=0;paintWork()};
const olOn=()=>cfg().ol!=='off',OLRE=/\b(?:make|create|build|generate|design|prepare|write|produce|draft)\b[\s\S]*\b(?:presentation|deck|slideshow|powerpoint|pitch|\d+\s*-?\s*slides?)\b/i,OLSKIP=/^build the presentation using this outline|\bno outline\b|\boutline\s*:/i;
const needOutline=m=>modelOn()&&olOn()&&OLRE.test(m)&&!OLSKIP.test(m)&&!/\bslide\s*\d/i.test(m);
const OLINSTR='Do NOT build yet. First propose an outline. Reply with ONLY JSON {"reply":"<the outline>","actions":[]} where the reply is a numbered list, one line per slide: "1. Title - what the slide covers", about 6 to 10 slides unless the user gave a number, ending with a thanks or questions slide. Use \\n between lines. No other actions.';
const setOL=v=>{const c=cfg();c.ol=v?'on':'off';LS('slidebeta-chatcfg',c);paintOL()};
function paintOL(){const b=Q('#col');if(!b)return;const on=olOn();b.setAttribute('aria-pressed',on);b.textContent=on?'Outline: on':'Outline: off'}
Q('#col').onclick=()=>setOL(!olOn());paintOL();
let MEM=LS('slidebeta-mem')||[];
const MEMSKIP=/^(?:build the presentation using this outline|apply the proposed changes|continue the build)/i;
const memAdd=m=>{m=String(m).replace(/\s+/g,' ').trim().slice(0,140);if(!m||MEMSKIP.test(m))return;MEM=MEM.filter(v=>v!==m);MEM.push(m);MEM=MEM.slice(-25);LS('slidebeta-mem',MEM)};
const _sp1=sysPrompt;sysPrompt=()=>{let x='';const sl=deck.slides[cur];
 if(sl){let t='';try{t=slotsOf(sl.h).map((v,k)=>(k+1)+'. '+String(v).slice(0,200)).join('\n')}catch(e){}x+='\n\nSELECTED SLIDE: the user is looking at slide '+(cur+1)+' of '+deck.slides.length+'. When they say "this slide", "here" or "it" without a number, they mean slide '+(cur+1)+'. Its full text slots:\n'+t+(sl.n?'\nSpeaker notes: '+String(sl.n).slice(0,400):'')}
 const recent=new Set(hist.slice(-12).filter(h=>h.r==='u').map(h=>String(h.t).replace(/\s+/g,' ').trim().slice(0,140))),old=MEM.filter(v=>!recent.has(v)).slice(-12);
 if(old.length)x+='\n\nEARLIER REQUESTS FROM THIS USER (oldest first, already handled; stay consistent with their taste and decisions):\n'+old.map(v=>'- '+v).join('\n');
 return _sp1()+x};
function numCheck(){const S=deck.slides,seen={},out=[];
 S.forEach((s,i)=>{const t=txt(s.h),re=/([A-Za-z][A-Za-z ]{2,30}?)\s*[:\-–—]?\s*(\$?\d[\d,]*(?:\.\d+)?\s?(?:%|k|m|bn|x|million|billion)?)/gi;let m;
  while((m=re.exec(t))){const key=m[1].toLowerCase().trim().split(' ').slice(-2).join(' '),val=m[2].replace(/[\s,]/g,'').toLowerCase();if(key.length<4||/^(19|20)\d\d$/.test(val)||/^\d$/.test(val))continue;(seen[key]=seen[key]||[]).push({i,val})}});
 Object.entries(seen).forEach(([k,a])=>{const vs=[...new Set(a.map(x=>x.val))],sl=[...new Set(a.map(x=>x.i))];if(vs.length>1&&sl.length>1)out.push({sl:sl[0],msg:'“'+k+'” shows '+vs.slice(0,3).join(' vs ')+' on slides '+sl.map(x=>x+1).join(', ')})});
 S.forEach((s,i)=>{const t=txt(s.h),p=(t.match(/\d+(?:\.\d+)?\s?%/g)||[]).map(parseFloat);if(p.length>=3&&p.length<=6){const sum=p.reduce((a,b)=>a+b,0);if(sum>100.5&&sum<=130)out.push({sl:i,msg:'slide '+(i+1)+': percentages add up to '+Math.round(sum)+'% (check if they should total 100)'})}
  if(/\[[^\]]{1,40}\]/.test(t)&&/\d/.test(t))out.push({sl:i,msg:'slide '+(i+1)+': contains a placeholder next to a figure'})});
 return out}
Q('#cqn').onclick=()=>{const r=numCheck();if(!r.length){add('a','✓ No conflicting numbers found. Always verify statistics against a real source before presenting.');return}
 add('a','Found '+r.length+' number issue'+(r.length>1?'s':'')+':\n'+r.slice(0,8).map(x=>'• '+x.msg).join('\n'),r.slice(0,4).map(x=>['Go to slide '+(x.sl+1),()=>act({type:'go',index:x.sl+1}),null,null,1]))};
Q('#cql').onclick=()=>{let c=[];try{c=similarTpl(cur,5)}catch(e){}if(!c.length){add('a','No similar layouts found for this slide.');return}
 add('a','Pick a new layout for slide '+(cur+1)+'. Its text is kept:',c.map(x=>[T[x.k].n,()=>act({type:'swap_template',index:cur+1,key:x.k}),null,{h:T[x.k].h},0]))};
Q('#cqr').onclick=()=>{if(!modelOn()){add('a','Rewriting needs a connected model. Add one in ⚙ settings. Layout and Numbers work offline.');return}
 const n=cur+1,P=(k)=>`Rewrite slide ${n}: ${k} Keep the same number of text slots and similar length. Reply with one fill_slide action for slide ${n} only (include notes), no other actions.`;
 add('a','How should I rewrite slide '+n+'?',[['Sharper',()=>send(P('make it sharper and more persuasive.')),null,null,0],['Shorter',()=>send(P('cut every line to its essentials.')),null,null,0],['More detail',()=>send(P('add specific, concrete detail.')),null,null,0],['Simpler',()=>send(P('use plain, simple language.')),null,null,0]])};
const _sp2=sysPrompt;sysPrompt=()=>_sp2()+'\n\nEDITING RULES: when the user asks to change an existing deck, change ONLY what they asked for. Prefer fill_slide, swap_template, set_design or replace_text over rebuilding with use_set or build_deck. Never delete or reorder slides unless asked. Keep unchanged slides exactly as they are.';
const lumOf=c=>{const[r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const ratioOf=(a,b)=>{const x=lumOf(a),y=lumOf(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const rgbaOf=v=>{const m=String(v).match(/[\d.]+/g);return m?m.map(Number):null};
function bgOf(e,root){while(e){const cs=getComputedStyle(e);if(cs.backgroundImage&&cs.backgroundImage!=='none')return null;const c=rgbaOf(cs.backgroundColor);if(c&&(c.length<4||c[3]>.5))return c.slice(0,3);if(e===root)break;e=e.parentElement}return null}
function audit(){const els=[...document.querySelectorAll('#side .th .slide')],S=deck.slides,r={lowc:[],noNotes:[],long:[],empty:[],dup:[]};
 els.forEach((el,i)=>{let worst=99;slotEls(el).forEach(e=>{if(!e.textContent.trim())return;const fg=rgbaOf(getComputedStyle(e).color),bg=bgOf(e,el);if(fg&&bg){const x=ratioOf(fg.slice(0,3),bg);if(x<worst)worst=x}});if(worst<3)r.lowc.push(i+1)});
 S.forEach((s,i)=>{const t=txt(s.h),w=t.split(/\s+/).filter(Boolean).length;if(!t)r.empty.push(i+1);else if(w>90)r.long.push(i+1);if(!(s.n&&String(s.n).trim())&&!/^(thank|questions)/i.test(title(s.h)))r.noNotes.push(i+1)});
 const seen={};S.forEach((s,i)=>{const t=title(s.h).toLowerCase();if(t)(seen[t]=seen[t]||[]).push(i+1)});Object.values(seen).forEach(a=>{if(a.length>1)r.dup.push(a)});
 return Object.assign(r,qa(),{nums:numCheck()})}
const slw=a=>'slide'+(a.length>1?'s ':' ')+a.slice(0,8).join(', ')+(a.length>8?'…':'');
Q('#cqp').onclick=()=>{let r;try{r=audit()}catch(e){add('a err','Polish check failed: '+(e.message||e));return}
 const L=[],ch=[];
 if(r.over.length){L.push('⚠ Text runs past the edge on '+slw(r.over));ch.push(['📐 Fit text',()=>act({type:'fit_text'}),null,null,1])}
 if(r.lowc.length){L.push('⚠ Low text contrast on '+slw(r.lowc));ch.push(['🎨 Fix with new palette',()=>quick('Restyled.',()=>{const p=moodPal(deck.name,lastPal);applyPal(p)}),null,null,1])}
 if(r.ph.length){L.push('⚠ Placeholder text on '+slw(r.ph));if(modelOn())ch.push(['✍ Fill placeholders',()=>send('Replace the placeholder text on slides '+r.ph.join(', ')+' with real content for this topic. Reply with fill_slide actions for those slides only.'),null,null,0])}
 if(r.empty.length)L.push('⚠ Empty '+slw(r.empty));
 if(r.long.length)L.push('• Very wordy '+slw(r.long)+' (over 90 words)');
 if(r.dup.length)L.push('• Duplicate titles: '+r.dup.slice(0,3).map(a=>'slides '+a.join(' & ')).join('; '));
 if(r.nums.length)L.push('• '+r.nums.length+' number issue'+(r.nums.length>1?'s':'')+': '+r.nums[0].msg);
 if(r.noNotes.length){L.push('• No speaker notes on '+slw(r.noNotes));if(modelOn())ch.push(['🗒 Write missing notes',()=>send('Write concise speaker notes for slides '+r.noNotes.join(', ')+'. Reply with set_notes actions for those slides only.'),null,null,0])}
 const serious=r.over.length+r.lowc.length+r.ph.length+r.empty.length;
 add('a',L.length?(serious?'Polish check found issues:\n':'Looks good. A few optional improvements:\n')+L.join('\n'):'✓ Deck looks clean: no overflow, contrast problems, placeholders, duplicates or missing notes.',ch)};
function selfTest(){const T0=[],t=(n,f)=>{let ok=false,err='';try{ok=!!f()}catch(e){err=' ('+(e.message||e)+')'}T0.push((ok?'✓ ':'✗ ')+n+err)};
 t('parse: valid JSON',()=>parse('{"reply":"hi","actions":[{"type":"go","index":1}]}').actions.length===1);
 t('parse: fenced JSON',()=>parse('```json\n{"reply":"hi","actions":[{"type":"go","index":1}]}\n```').actions.length===1);
 t('parse: truncated reply salvaged',()=>{const o=parse('{"reply":"x","actions":[{"type":"go","index":1},{"type":"set_no');return o.actions.length===1&&o.salvaged});
 t('parse: garbage flagged bad',()=>parse('sorry I cannot').bad===1);
 t('outline trigger rules',()=>OLRE.test('make a presentation about x')&&!OLSKIP.test('make a presentation about x')&&OLSKIP.test('make a deck (no outline)'));
 t('system prompt has deck, selected slide, edit rules',()=>{const p=sysPrompt();return /CURRENT DECK/.test(p)&&/SELECTED SLIDE/.test(p)&&/EDITING RULES/.test(p)});
 t('memory dedupes and resets',()=>{const m0=MEM.slice();memAdd('selftest x');memAdd('selftest x');const ok=MEM.filter(v=>v==='selftest x').length===1;MEM=m0;LS('slidebeta-mem',MEM);return ok});
 t('contrast math',()=>Math.abs(ratioOf([0,0,0],[255,255,255])-21)<.1&&Math.abs(ratioOf([9,9,9],[9,9,9])-1)<.01);
 t('number check runs',()=>Array.isArray(numCheck()));
 t('audit runs',()=>{const r=audit();return Array.isArray(r.lowc)&&Array.isArray(r.over)});
 t('unknown action does not crash',()=>{try{apply({type:'zzz_unknown'})}catch(e){return false}return true});
 t('add slide then undo restores deck',()=>{const b=snapDeck(),n=deck.slides.length;let ok=false;try{apply({type:'add_slide',layout:'content',title:'Selftest',bullets:['a']});ok=deck.slides.length===n+1}finally{restore(b)}return ok&&deck.slides.length===n});
 const bad=T0.filter(x=>x[0]==='✗').length;
 add('a',(bad?'Self-test: '+bad+' of '+T0.length+' checks failed.':'✓ Self-test passed: '+T0.length+' of '+T0.length+' checks.')+'\n'+T0.join('\n')+'\nModel: '+(modelOn()?MNAME[modelOn()]:'offline (commands only)'))}
Q('#cqs').onclick=()=>{try{selfTest()}catch(e){add('a err','Self-test crashed: '+(e.message||e))}};
window.sfChatSend=(t)=>send(t);window.sfChatSay=(t,chips)=>{add('a',t,chips);hist.push({r:'a',t:String(t).slice(0,600)});LS('slidebeta-chat',hist.slice(-30))};
async function send(m,pre){m=m.trim();if(!m)return;if(busy||otherBusy()){if(QUEUE.length<5){SFQ.add(m);QUEUE.push({m,pre});Q('#chs').style.display='none';add('u',m+'  ⏳ queued');paintWork()}return}busy=true;WORK.begin('chat','Assistant');SFSTOP=false;{const b=Q('#chn');b.textContent='Stop';b.classList.add('stop')}if(!SFQ.has(m)){add('u',m)}else SFQ.delete(m);hist.push({r:'u',t:m});memAdd(m);Q('#chs').style.display='none';
 const w=add('a','');const t0=Date.now();let lastT='';const stat=t=>{lastT=t;const el=Math.round((Date.now()-t0)/1000);w.innerHTML='<span class="dots"><i></i><i></i><i></i></span>'+(t||el>5?' <small class="stt">'+X(t||'Working…')+(el>5?' · '+el+'s':'')+'</small>':'')};stat('');statFn=stat;const tick=setInterval(()=>{if(w.isConnected)stat(lastT);else clearInterval(tick)},1000);let out;
 const fin=()=>{busy=false;const b=Q('#chn');b.textContent='Send';b.classList.remove('stop');Q('#chi').focus();clearInterval(tick);FORCE_RV=false;WORK.end('chat')};
 try{if(pre){out=pre}else if(/^undo\b/i.test(m)&&!/slide/i.test(m)){undo(-1);out={reply:'Undone.',actions:[]}}else{const sc=UIRE.test(m)||(W&&/^(?:palette|motion|structure)\s*:/i.test(m))?null:slideCmd(m);const g=sc?null:UIRE.test(m)||W?null:window.AmiyoGreet&&AmiyoGreet.match(m,{hist,model:!!modelOn(),deck});if(sc){out=sc}else if(g){await new Promise(r=>setTimeout(r,300+Math.random()*400));out=g}else{if(!UIRE.test(m)&&needOutline(m)){const o1=await agent([...hist,{r:'a',t:'Let me outline it first.'},{r:'u',t:OLINSTR}],'Drafting an outline…');if(SFSTOP){w.remove();add('a','Stopped. Nothing was changed.');fin();return}
  const ol=o1&&String(o1.reply||'').trim();if(ol&&/\n|\d\./.test(ol)&&ol.length>20){const val='Build the presentation using this outline, then write every slide. Outline:\n'+ol.slice(0,1800);
   out={reply:'Here is the outline. Tap Build to create it, or reply with changes first (e.g. "make it 6 slides", "add a pricing slide").\n\n'+ol,actions:[],ask:{question:'',options:[{label:'✓ Build this outline',value:val},{label:'⏭ Skip outline, build now',value:m+' (no outline)'}]}};out._ol=1}}
 const o=out?null:UIRE.test(m)?null:await agent(hist);if(SFSTOP){w.remove();add('a','Stopped. Nothing was changed.');fin();return}if(!out){out=o||local(m);if(o)out._m=1}}}}catch(e){if(SFSTOP){w.remove();add('a','Stopped. Nothing was changed.');fin();return}w.remove();add('a err','Model error: '+(e.message||e)+'\nYour deck was not changed.',[['↻ Retry',()=>{if(hist.length&&hist[hist.length-1].r==='u'&&hist[hist.length-1].t===m)hist.pop();send(m)}],['⚙ Settings',()=>Q('#chg').click()],['Offline commands',()=>send('help')]]);fin();return}
 if(out._m&&!pre&&(cfg().rv||FORCE_RV)){const ac=arr(out.actions).filter(a=>a&&a.type!=='ask');if(ac.length){w.remove();const ask0=arr(out.actions).filter(a=>a&&a.type==='ask');const d=add('a',(out.reply?out.reply+'\n\n':'')+'Review '+ac.length+' proposed change'+(ac.length>1?'s':'')+'. Untick anything you don\'t want. Nothing has changed yet.');
  const box=document.createElement('span');box.className='rvw';const hd=document.createElement('span');hd.className='rvh';const ul=document.createElement('ul');const cnt=document.createElement('span');cnt.className='rvc';
  const rows=ac.map((a,k)=>{const li=document.createElement('li'),cb=document.createElement('input');cb.type='checkbox';cb.checked=true;cb.id='rv'+Date.now()+'_'+k;const lb=document.createElement('label');lb.htmlFor=cb.id;const ds=descAct(a);lb.innerHTML='<b>'+X(ds[0])+'</b>'+(ds[1]?'<small>'+X(ds[1])+'</small>':'');li.append(cb,lb);cb.onchange=()=>{li.classList.toggle('off',!cb.checked);upd()};ul.append(li);return{a,cb}});
  const upd=()=>{const n=rows.filter(r=>r.cb.checked).length;cnt.textContent=n+' of '+rows.length+' selected';go.disabled=!n};
  const mk=(t,f,c)=>{const b=document.createElement('button');b.className='btn'+(c?' '+c:'');b.textContent=t;b.onclick=f;return b};
  const go=mk('✓ Apply selected',()=>{const sel=rows.filter(r=>r.cb.checked).map(r=>r.a);box.querySelectorAll('input,button').forEach(x=>x.disabled=true);send('Apply the proposed changes',Object.assign({},out,{actions:[...sel,...ask0]}))},'p');
  const all=mk('All',()=>{rows.forEach(r=>{r.cb.checked=true;r.cb.onchange()})}),none=mk('None',()=>{rows.forEach(r=>{r.cb.checked=false;r.cb.onchange()})});
  hd.append(all,none,cnt);box.append(hd,ul);const ft=document.createElement('span');ft.className='rvh';ft.style.marginTop='8px';ft.append(go,mk('✕ Discard',()=>{box.querySelectorAll('input,button').forEach(x=>x.disabled=true);add('a','Discarded. Nothing was changed.')}));box.append(ft);
  if(ac.some(a=>/^(use_set|build_deck)$/.test(a.type)&&ac.length>1))box.append(Object.assign(document.createElement('span'),{className:'rvn',textContent:'Tip: fill-slide changes depend on the layout step, so keep them together.'}));
  d.append(box);upd();L.scrollTop=L.scrollHeight;hist.push({r:'a',t:(out.reply||'I proposed some changes.').slice(0,600)});LS('slidebeta-chat',hist.slice(-30));fin();return}}
 const before=snapDeck(),done=[],failed=[];let ask=out.ask||null,built=!!out.build;
 arr(out.actions).slice(0,80).forEach(a=>{if(a&&a.type==='ask'){ask={question:a.question,options:arr(a.options)};return}try{const r=apply(a);if(r){done.push(r);if(/^(use_set|build_deck|_build)$/.test(a.type))built=true}else if(a&&a.type&&!LOOKUP.has(a.type))failed.push(descAct(a)[0])}catch(e){failed.push(((a&&descAct(a)[0])||'action')+' ('+String((e&&e.message)||e).slice(0,50)+')')}});
 if(built&&modelOn()){for(let r=0;r<2;r++){const un=deck.slides.map((s,k)=>PH.has(s)&&slotsOf(s.h).length&&!/^(?:thank|questions|q ?& ?a)/i.test(title(s.h))?k+1:0).filter(Boolean);if(!un.length)break;
   const lab='Writing slides '+un.slice(0,6).join(', ')+(un.length>6?'…':'');stat(lab+' …');render();
   let o2=null;try{o2=await agent([...hist,{r:'a',t:'Building the deck.'},{r:'u',t:`Continue the build. These slides still contain placeholder text: ${un.join(', ')}. Reply with fill_slide actions ONLY for those slides (right number of slots, real content for the topic, speaker notes). No other actions.`}],lab)}catch(e){break}
   if(!o2)break;const n0=done.length;arr(o2.actions).slice(0,60).forEach(a=>{try{const x=apply(a);if(x)done.push(x)}catch(e){}});if(done.length===n0)break}
  const ty=new Set(arr(out.actions).map(a=>a&&a.type));if(!ty.has('set_transition')&&!ty.has('set_motion')&&!deck.tr){deck.tr='fd';done.push('Fade transitions')}if(!ty.has('set_footer')&&!deck.foot){deck.foot=String(deck.name).slice(0,60);deck.num=true;done.push('Slide numbers')}}
 w.remove();if(done.length){render();flushSave()}
 let qr=built?qa():null,autoFit=false;if(qr&&qr.over.length){try{const r=apply({type:'fit_text'});if(r){render();flushSave();const q2=qa();if(q2.over.length<qr.over.length){autoFit=true;qr=q2;done.push('Auto-fitted overflowing text')}}}catch(e){}}
 const sm=done.length?'✓ '+(done.length>4?done.slice(0,3).join(' · ')+` · +${done.length-3} more`:done.join(' · ')):(arr(out.actions).length&&!ask&&!out.reply?'I couldn’t apply that (check the slide number or name).':'');
 const q=ask&&ask.question?ask.question:'';const pl=a=>a.length>1?'s ':' ',qn=[];if(failed.length)qn.push('⚠ '+failed.length+' step'+(failed.length>1?'s':'')+' could not be applied: '+failed.slice(0,4).join(', ')+(failed.length>4?'…':'')+'. Ask me to redo '+(failed.length>1?'them':'it')+'.');if(out.salvaged)qn.push('The model’s reply was cut short, so I applied everything that arrived.');if(qr&&qr.over.length)qn.push('⚠ Text runs past the slide edge on slide'+pl(qr.over)+qr.over.join(', ')+'.');if(qr&&qr.ph.length&&modelOn())qn.push('Placeholder text remains on slide'+pl(qr.ph)+qr.ph.join(', ')+'.');const msg=[out.reply,q,sm,...qn].filter(Boolean).join('\n\n')||(done.length?'Done.':'I did not change anything. Try a plain command such as “red+yellow+green for s1-s4” or “s2 background blue”.');
 const chips=[];if(ask)chips.push(...optChips(ask.options));if(done.length){chips.push(['↶ Undo changes',()=>restore(before)]);if(qr&&qr.over.length)chips.push(['📐 Fit text',()=>act({type:'fit_text'}),null,null,1]);if(built)chips.push(...styleChips())}
 add('a',msg,chips);hist.push({r:'a',t:(out.reply||q||done.join('; ')).slice(0,600)});LS('slidebeta-chat',hist.slice(-30));fin()}
function setOpen(o){
  window.setChatOpen = setOpen;
  const m = document.querySelector('main');
  if(m) {
    m.classList.toggle('chat', !!o);
    if(!!o && !m.classList.contains('dr') && !m.classList.contains('dl') && !m.classList.contains('db') && !m.classList.contains('df')){
      m.classList.add('dr');
    }
  }
  const chat = document.getElementById('chat');
  if(chat){
    chat.hidden = !o;
    chat.classList.toggle('off', !o);
    if(o){
      chat.style.display = 'flex';
      const curM = chat.getAttribute('data-mode') || window.sfCurrentSideMode || 'assistant';
      chat.setAttribute('data-mode', curM);
      if(window.sfSetSideMode) window.sfSetSideMode(curM);
    } else {
      chat.style.display = 'none';
    }
  }
  const cbt = document.querySelector('#cbt');
  if(cbt) cbt.classList.toggle('p', !!o);
  try{ localStorage.setItem('slidebeta-chatopen', !!o); }catch(e){}
  if(window.sfSyncUnhideButtons) window.sfSyncUnhideButtons(!!o);
  setTimeout(()=>{
    if(typeof fit==='function') fit();
    if(typeof hpos==='function') hpos();
    if(typeof refitPv==='function') refitPv();
  }, 30);
}
window.setChatOpen = setOpen;
window.addEventListener('message', e => {
  if (!e || !e.data) return;
  const t = typeof e.data === 'string' ? e.data : (e.data.type || e.data.action || '');
  if (/assistant|chat/i.test(t)) {
    if (typeof window.sfUnhideChat === 'function') window.sfUnhideChat('assistant');
    else if (typeof setOpen === 'function') setOpen(true);
  } else if (/agent/i.test(t)) {
    if (typeof window.sfOpenAgentModal === 'function') window.sfOpenAgentModal();
  }
});
window.sfUnhideChat = function(preferredMode){
  const modeToUse = preferredMode || window.sfCurrentSideMode || 'assistant';
  setOpen(true);
  const chat = document.getElementById('chat');
  if(chat){
    chat.hidden = false;
    chat.classList.remove('off');
  }
  if(window.sfSetSideMode){
    window.sfSetSideMode(modeToUse);
  } else {
    window.sfCurrentSideMode = modeToUse;
    if(chat) chat.setAttribute('data-mode', modeToUse);
  }
};
Q('#cbt').onclick=()=>{
  const open = !Q('main').classList.contains('chat');
  setOpen(open);
  if(open){
    if(window.sfSetSideMode) window.sfSetSideMode('assistant');
    else {
      window.sfCurrentSideMode = 'assistant';
      const ch = document.getElementById('chat');
      if(ch) ch.setAttribute('data-mode', 'assistant');
    }
  }
};
Q('#chx').onclick=()=>{
  setOpen(false);
  try{
    if(window.sfPowerSuite&&window.sfPowerSuite.toast){
      window.sfPowerSuite.toast('Panel hidden. Click the [+] icon on the right to unhide anytime (or press Alt+A).');
    }
  }catch(e){}
};
Q('#chn').onclick=()=>{if(busy){SFSTOP=true;statFn&&statFn('Stopping…');try{ABORT&&ABORT.abort('stop')}catch(e){}return}const i=Q('#chi');const v=i.value;i.value='';i.style.height='';send(v)};
Q('#chi').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();Q('#chn').click()}});
Q('#chi').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(140,e.target.scrollHeight)+'px'});
Q('#chc').onclick=()=>{
  if(window.sfCurrentSideMode==='wiki'){
    const qEl=document.querySelector('#sf_side_wiki_q');
    if(qEl)qEl.value='';
    const backBtn=document.querySelector('#sf_wiki_back_btn');
    if(backBtn)backBtn.click();
    else if(typeof doWikiSearch==='function')doWikiSearch('AI');
    return;
  }
  if(window.sfCurrentSideMode==='web'){
    const qEl=document.querySelector('#sf_side_web_q');
    if(qEl)qEl.value='';
    if(typeof doWebSearch==='function')doWebSearch('Technology');
    return;
  }
  hist=[];MEM=[];LS('slidebeta-mem',[]);W=null;LS('slidebeta-chat',[]);L.innerHTML='';intro();
};
const dlg=Q('#chd');
const WK=[['cau','au'],['clg','lg'],['cto','to'],['cbs','bs'],['cdl','dl'],['ctm','t']],WC=[['cnt','nt'],['cfx','fx'],['cne','ne']];
const PRESETS={bal:{},exe:{to:'persuasive and confident',dl:'brief',au:'senior executives',bs:'phrases',t:'0.7'},cls:{to:'plain language a beginner can follow',au:'school students',bs:'phrases',nt:1},tec:{to:'professional and precise',dl:'detailed',au:'technical peers',fx:1,t:'0.2'},sto:{to:'warm and friendly',au:'a general audience',nt:1,t:'1'}};

const MNAME={
  a:'Anthropic Claude',o:'OpenAI-compatible',c:'Built-in Claude',z:'Free zero-auth',l:'Localhost AI',
  ollama:'Ollama Localhost',bridge:'Local AI Bridge',lmstudio:'LM Studio',vllm:'vLLM',kobold:'KoboldCPP',
  local_custom:'Localhost Engine',groq:'Groq Cloud',gemini:'Google Gemini',openai:'OpenAI',
  anthropic:'Anthropic Claude',openrouter:'OpenRouter',deepseek:'DeepSeek',mistral:'Mistral AI',
  custom_api:'Custom Cloud API',auto:'Auto Smart Hybrid',free:'Free Zero-Auth'
};

const TASK_DEFS=[
  {id:'plan',title:'🎯 1. Deck Planner & Story Arc',desc:'Outlines narrative structure, pacing & key arguments.'},
  {id:'write',title:'✍️ 2. Slide Content & Cards Writer',desc:'Writes headlines, punchy bullets, card bodies & data points.'},
  {id:'notes',title:'🎙️ 3. Speaker Notes & Script',desc:'Generates natural delivery cues & talking points.'},
  {id:'template',title:'🧩 4. Template & Layout Matcher',desc:'Picks the optimal visual slide layouts from 500+ templates.'},
  {id:'image_prompt',title:'🎨 5. Visual Art Director & Image Prompts',desc:'Inspects slide templates & layout geometry, decides which slides truly need images, and writes watermark-free prompts.'},
  {id:'polish',title:'✨ 6. Quality Polish & Deduplication',desc:'Reviews card diversity, removes slot repetition & checks contrast.'},
  {id:'chat',title:'💬 7. Assistant Chat & Live Tweaks',desc:'Interacts in real time to reformat, style or edit slides.'}
];

let detectedLocalModels=['llama3.2:latest','llama3.2:1b','qwen3:4b','qwen2.5-coder:1.5b','granite4:latest','phi3:mini'];

async function detectLocalModels(force){
  const c=cfg();
  const isHosted = window.location.protocol === 'https:' || (!['localhost','127.0.0.1'].includes(window.location.hostname) && window.location.hostname !== '');
  if(isHosted){
    updateLocalUI(detectedLocalModels,['Hostinger Cloud AI']);
    return detectedLocalModels;
  }
  const cached=!force&&LS('slidebeta-local-models');
  if(cached&&cached.models&&cached.models.length&&(Date.now()-(cached.t||0)<300000)){
    detectedLocalModels=cached.models;
    updateLocalUI(detectedLocalModels,cached.onlineEngines||['Cached Local']);
    return detectedLocalModels;
  }
  const eps=[
    {name:'Ollama (11434)',url:'http://127.0.0.1:11434/api/tags',type:'ollama'},
    {name:'Bridge (8080)',url:'http://127.0.0.1:8080/v1/models',type:'oai'},
    {name:'LM Studio (1234)',url:'http://127.0.0.1:1234/v1/models',type:'oai'}
  ];
  const customUrl=Q('#clocal_url')?Q('#clocal_url').value.trim():'';
  if(customUrl&&!eps.some(e=>customUrl.includes(e.url.split('/')[2]))){
    eps.push({name:'Custom Local',url:customUrl.replace(/\/chat\/completions$/,'').replace(/\/$/,'')+'/models',type:'oai'});
  }
  const foundModels=new Set();
  const onlineEngines=[];
  await Promise.allSettled(eps.map(async ep=>{
    try{
      const ctrl=new AbortController();
      const tm=setTimeout(()=>ctrl.abort(),2500);
      const res=await fetch(ep.url,{signal:ctrl.signal}).catch(()=>null);
      clearTimeout(tm);
      if(res&&res.ok){
        onlineEngines.push(ep.name);
        const data=await res.json().catch(()=>null);
        if(data){
          if(ep.type==='ollama'&&Array.isArray(data.models)){
            data.models.forEach(m=>m.name&&foundModels.add(m.name));
          }else if(Array.isArray(data.data)){
            data.data.forEach(m=>m.id&&foundModels.add(m.id));
          }
        }
      }
    }catch(_){}
  }));
  const mList=Array.from(foundModels);
  if(!mList.length){
    ['llama3.2:latest','llama3.2:1b','qwen3:4b','qwen2.5-coder:1.5b','granite4:latest','phi3:mini'].forEach(m=>mList.push(m));
  }
  detectedLocalModels=mList;
  LS('slidebeta-local-models',{t:Date.now(),models:mList,onlineEngines});
  updateLocalUI(mList,onlineEngines);
  return mList;
}

function updateLocalUI(models,engines){
  const beacon=Q('#local_beacon');
  const statusTxt=Q('#local_status_text');
  const sel=Q('#clocal_model_sel');
  if(!beacon||!statusTxt)return;
  const isHosted = window.location.protocol === 'https:' || (!['localhost','127.0.0.1'].includes(window.location.hostname) && window.location.hostname !== '');
  if(isHosted || (engines && engines.includes('Hostinger Cloud AI'))){
    beacon.className='local-beacon live';
    statusTxt.textContent='🌐 Cloud AI Active (Hostinger Online · Zero-Auth Ready)';
  }else if(engines&&engines.length){
    beacon.className='local-beacon live';
    statusTxt.textContent=engines.join(' & ')+' Online · '+models.length+' local model'+(models.length>1?'s':'');
  }else{
    beacon.className='local-beacon warn';
    statusTxt.textContent='Scanning... (Ollama: 11434, Bridge: 8080)';
  }
  if(sel){
    const curVal=sel.value||cfg().clocal_model||'llama3.2:latest';
    sel.innerHTML=models.map(m=>'<option value="'+stEsc(m)+'"'+(m===curVal?' selected':'')+'>'+stEsc(m)+'</option>').join('');
  }
  populateTaskMatrixOptions(models);
}

function populateTaskMatrixOptions(localModels){
  const c=cfg();
  const tasks=c.tasks||{};
  TASK_DEFS.forEach(t=>{
    const sel=Q('#ctask_'+t.id);
    if(!sel)return;
    const curVal=tasks[t.id]||'';
    let html='<option value="">✦ Default (Active Provider: '+(MNAME[c.p||'auto']||'Auto')+')</option>';
    html+='<optgroup label="💻 Installed Local Models">';
    (localModels||[]).forEach(m=>{
      const val='local:'+m;
      html+='<option value="'+stEsc(val)+'"'+(curVal===val?' selected':'')+'>💻 '+stEsc(m)+'</option>';
    });
    html+='</optgroup>';
    html+='<optgroup label="☁️ Cloud AI Key Models">';
    const cloudOpts=[
      ['groq:llama-3.3-70b-versatile','🚀 Groq: Llama 3.3 70B (Ultra-Fast)'],
      ['gemini:gemini-2.5-flash','💎 Google Gemini 2.5 Flash'],
      ['gemini:gemini-2.5-pro','💎 Google Gemini 2.5 Pro (Deep Reasoning)'],
      ['openai:gpt-4o-mini','🟢 OpenAI: GPT-4o-mini'],
      ['openai:gpt-4o','🟢 OpenAI: GPT-4o (Frontier Quality)'],
      ['anthropic:claude-3-5-sonnet-20241022','🟣 Claude 3.5 Sonnet'],
      ['anthropic:claude-3-7-sonnet-20250219','🟣 Claude 3.7 Sonnet'],
      ['deepseek:deepseek-chat','🧠 DeepSeek V3'],
      ['deepseek:deepseek-reasoner','🧠 DeepSeek R1 Reasoner'],
      ['mistral:mistral-small-latest','🌪️ Mistral Small']
    ];
    cloudOpts.forEach(([val,label])=>{
      html+='<option value="'+stEsc(val)+'"'+(curVal===val?' selected':'')+'>'+stEsc(label)+'</option>';
    });
    html+='</optgroup>';
    html+='<optgroup label="🆓 Free Zero-Auth Models">';
    const freeOpts=[
      ['free:deepseek','🆓 DeepSeek Free'],
      ['free:codestral-latest','🆓 Codestral Free'],
      ['free:fast','🆓 LLM7 Fast Free'],
      ['free:default','🆓 Free Default']
    ];
    freeOpts.forEach(([val,label])=>{
      html+='<option value="'+stEsc(val)+'"'+(curVal===val?' selected':'')+'>'+stEsc(label)+'</option>';
    });
    html+='</optgroup>';
    sel.innerHTML=html;
  });
}

function updateModelPresets(p){
  const cont=Q('#cmodel_presets');
  if(!cont)return;
  const info=PROV_INFO[p];
  if(!info||!info.models||!info.models.length){cont.innerHTML='';return}
  cont.innerHTML='<small style="opacity:.7;width:100%">Presets for '+stEsc(info.name)+':</small>'+
    info.models.map(m=>'<button class="btn mini" type="button" data-mpre="'+stEsc(m)+'">'+stEsc(m)+'</button>').join(' ');
}

const loadCfg=()=>{
  const c=cfg();
  const p=c.p||'auto';
  if(Q('#cpv'))Q('#cpv').value=p;
  if(Q('#clocal_url'))Q('#clocal_url').value=c.clocal_url||'http://127.0.0.1:11434/v1';
  if(Q('#clocal_model_sel')&&c.clocal_model)Q('#clocal_model_sel').value=c.clocal_model;
  
  const savedKey=(c.keys&&c.keys[p])||c.k||'';
  if(Q('#cky')){Q('#cky').value=savedKey;Q('#cky').setAttribute('autocomplete','off');if(!Q('#sf_key_session')&&Q('#cky').parentElement){const wrap=document.createElement('div');wrap.style.cssText='display:flex;gap:10px;align-items:center;margin-top:4px;font-size:11px;flex-wrap:wrap';wrap.innerHTML='<label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="sf_key_session"> Session-only API key (RAM only, not written to storage)</label><button type="button" class="btn mini" id="sf_key_wipe">Clear saved keys</button>';Q('#cky').parentElement.appendChild(wrap);Q('#sf_key_wipe').onclick=()=>{window.sfScrubChatSecrets();refresh()}}if(Q('#sf_key_session'))Q('#sf_key_session').checked=!!c.sessionOnly}
  if(Q('#cmd'))Q('#cmd').value=c.m||(PROV_INFO[p]?PROV_INFO[p].defaultModel:'');
  if(Q('#cep'))Q('#cep').value=c.e||(PROV_INFO[p]?PROV_INFO[p].ep:'');
  if(Q('#cbk'))Q('#cbk').value=c.bk||'mine';
  if(Q('#cbm'))Q('#cbm').value=c.bm||'';
  if(Q('#cin'))Q('#cin').value=c.i||'';

  if(Q('#ctask_routing_on'))Q('#ctask_routing_on').checked=c.taskRouting!==false;
  const qOpt=c.quality||{dedup:true,rich:true,autofit:true,watermarkFree:true,templateAwareImg:true};
  if(Q('#cq_dedup'))Q('#cq_dedup').checked=qOpt.dedup!==false;
  if(Q('#cq_rich'))Q('#cq_rich').checked=qOpt.rich!==false;
  if(Q('#cq_autofit'))Q('#cq_autofit').checked=qOpt.autofit!==false;
  if(Q('#cq_watermark_free'))Q('#cq_watermark_free').checked=qOpt.watermarkFree!==false;
  if(Q('#cq_template_aware_img'))Q('#cq_template_aware_img').checked=qOpt.templateAwareImg!==false;
  if(Q('#cimage_engine'))Q('#cimage_engine').value=c.cimage_engine||'flux';

  WK.forEach(([id,k])=>{if(Q('#'+id))Q('#'+id).value=c[k]||''});
  WC.forEach(([id,k])=>{if(Q('#'+id))Q('#'+id).checked=!!c[k]});
  if(Q('#crv'))Q('#crv').checked=!!c.rv;

  // Toggle sections
  const isLocal=PROV_LOCAL_KEYS.has(p)||p==='auto';
  const isCloud=PROV_CLOUD_KEYS.has(p);
  if(Q('#local_bar'))Q('#local_bar').style.display=isLocal?'block':'none';
  if(Q('#cloud_bar'))Q('#cloud_bar').style.display=(isCloud||p==='auto')?'block':'none';
  updateModelPresets(p);
  populateTaskMatrixOptions(detectedLocalModels);
  refresh();
};

const saveCfg=()=>{
  SW='';
  const cur=cfg();
  const p=Q('#cpv')?Q('#cpv').value:'auto';
  const k=Q('#cky')?Q('#cky').value.trim():'';
  const m=Q('#cmd')?Q('#cmd').value.trim():'';
  const e=Q('#cep')?Q('#cep').value.trim():'';
  const clocal_url=Q('#clocal_url')?Q('#clocal_url').value.trim():'http://127.0.0.1:11434/v1';
  const clocal_model=Q('#clocal_model_sel')?Q('#clocal_model_sel').value:'';

  const keys=Object.assign({},cur.keys||{});
  if(p&&k)keys[p]=k;
  const sessionOnly=!!(Q('#sf_key_session')&&Q('#sf_key_session').checked);
  if(sessionOnly){__sfMemKeys.k=k;__sfMemKeys.keys=Object.assign({},keys)}else{__sfMemKeys.k='';__sfMemKeys.keys={}}

  const tasks=Object.assign({},cur.tasks||{});
  TASK_DEFS.forEach(t=>{
    const sel=Q('#ctask_'+t.id);
    if(sel)tasks[t.id]=sel.value;
  });

  const taskRouting=Q('#ctask_routing_on')?Q('#ctask_routing_on').checked:true;
  const quality={
    dedup:Q('#cq_dedup')?Q('#cq_dedup').checked:true,
    rich:Q('#cq_rich')?Q('#cq_rich').checked:true,
    autofit:Q('#cq_autofit')?Q('#cq_autofit').checked:true,
    watermarkFree:Q('#cq_watermark_free')?Q('#cq_watermark_free').checked:true,
    templateAwareImg:Q('#cq_template_aware_img')?Q('#cq_template_aware_img').checked:true
  };
  const cimage_engine=Q('#cimage_engine')?Q('#cimage_engine').value:'flux';

  const nextCfg=Object.assign({},cur,{
    p,k:sessionOnly?'':k,m,e,keys:sessionOnly?{}:keys,sessionOnly,tasks,taskRouting,quality,clocal_url,clocal_model,cimage_engine,
    bk:Q('#cbk')?Q('#cbk').value:'mine',
    bm:Q('#cbm')?Q('#cbm').value.trim().slice(0,200):'',
    i:Q('#cin')?Q('#cin').value.trim().slice(0,800):'',
    to:Q('#cto')?Q('#cto').value:'',
    dl:Q('#cdl')?Q('#cdl').value:'',
    t:Q('#ctm')?Q('#ctm').value:'',
    au:Q('#cau')?Q('#cau').value:'',
    lg:Q('#clg')?Q('#clg').value:'',
    bs:Q('#cbs')?Q('#cbs').value:'',
    nt:Q('#cnt')?Q('#cnt').checked:false,
    fx:Q('#cfx')?Q('#cfx').checked:false,
    ne:Q('#cne')?Q('#cne').checked:false,
    rv:Q('#crv')?Q('#crv').checked:false
  });

  LS('slidebeta-chatcfg',nextCfg);
  refresh();
};

function refresh(){
  const c=cfg(),n=Q('#cin')?Q('#cin').value.length:0,ct=Q('#cct');
  if(ct){ct.textContent=n+'/800';ct.classList.toggle('warn',n>=760);}
  const pv=prefLines(c);
  if(Q('#cpw'))Q('#cpw').textContent=pv.length?pv.join('\n'):'(No extra preferences set. The assistant uses its defaults.)';
  const m=modelOn();
  if(Q('#ctn'))Q('#ctn').textContent=m==='c'?'Creativity is not supported by built-in Claude. It applies to API-key, free and local models.':'';
  const chm=Q('#chm');
  if(chm){
    chm.textContent=m?(SW?'↪ '+SW:(MNAME[c.p]||MNAME[m]||'Active AI')):'Offline';
    chm.classList.toggle('on',!!m);
    chm.title=m?(SW?'Main model unavailable; backup answered: '+SW:'AI model connected: '+(MNAME[c.p]||MNAME[m]||'Active')):'No model connected: offline commands only';
  }
  if(Q('#cqt'))Q('#cqt').value=c.to||'';
  if(Q('#cqd'))Q('#cqd').value=c.dl||'';
  const r=!!c.rv,rb=Q('#crq');
  if(rb){rb.setAttribute('aria-pressed',r);rb.textContent=r?'Review: on':'Review: off';}
}

if(Q('#cqt'))Q('#cqt').innerHTML=(Q('#cto')?Q('#cto').innerHTML:'').replace('>Default<','>Tone: default<');
if(Q('#cqd'))Q('#cqd').innerHTML=(Q('#cdl')?Q('#cdl').innerHTML:'').replace('Balanced (default)','Detail: balanced').replace('Brief: fewer, shorter bullets','Detail: brief').replace('Detailed: more bullets and fuller notes','Detail: detailed');
if(Q('#cqt'))Q('#cqt').onchange=e=>{if(Q('#cto'))Q('#cto').value=e.target.value;saveCfg()};
if(Q('#cqd'))Q('#cqd').onchange=e=>{if(Q('#cdl'))Q('#cdl').value=e.target.value;saveCfg()};
if(Q('#crq'))Q('#crq').onclick=()=>{if(Q('#crv')){Q('#crv').checked=!Q('#crv').checked;saveCfg()}};
if(Q('#cpr'))Q('#cpr').onclick=e=>{const b=e.target.closest('button[data-pr]');if(!b)return;const pr=PRESETS[b.dataset.pr]||{};WK.forEach(([id,k])=>{if(Q('#'+id))Q('#'+id).value=pr[k]||''});WC.forEach(([id,k])=>{if(Q('#'+id))Q('#'+id).checked=!!pr[k]});saveCfg()};
if(Q('#cex'))Q('#cex').onclick=e=>{const b=e.target.closest('button[data-t]');if(!b)return;const t=b.dataset.t,i=Q('#cin');if(!i||i.value.includes(t))return;const v=(i.value.trim()+' '+t).trim();if(v.length>800)return;i.value=v;saveCfg()};
if(Q('#crw'))Q('#crw').onclick=()=>{WK.forEach(([id])=>{if(Q('#'+id))Q('#'+id).value=''});WC.forEach(([id])=>{if(Q('#'+id))Q('#'+id).checked=false});if(Q('#cin'))Q('#cin').value='';saveCfg()};

const stEsc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function stRender(){
  const F=window.sfFree,o=Q('#cstl');if(!o)return;
  const h=F&&F.health?F.health():{};
  const rows=Object.entries(h).filter(([k,v])=>!k.startsWith('g:')&&(v.ok+v.fail+v.bad)>0).map(([k,v])=>({k,v,cd:F.cooling?F.cooling(k):0})).sort((a,b)=>(a.cd>0)-(b.cd>0)||b.v.ok-a.v.ok).slice(0,10);
  o.innerHTML=rows.length?rows.map(r=>'<div>'+(r.cd>0?'⏸ ':'✅ ')+stEsc(r.k)+' · '+(r.cd>0?'paused '+Math.ceil(r.cd/1000)+' s'+(r.v.err?' · '+stEsc(r.v.err):''):(r.v.ms?(r.v.ms/1000).toFixed(1)+' s average':'ready'))+'</div>').join(''):'<span style="opacity:.7">No activity yet. Models appear here once they have been used.</span>';
}
if(Q('#cstr'))Q('#cstr').onclick=()=>{if(window.sfFree&&window.sfFree.uncool)window.sfFree.uncool('');SW='';refresh();stRender()};
setInterval(()=>{if(dlg&&dlg.open)stRender()},1000);

if(Q('#chm')){
  Q('#chm').style.cursor='pointer';
  Q('#chm').addEventListener('click',()=>Q('#chg')&&Q('#chg').click());
}
if(Q('#chg'))Q('#chg').onclick=()=>{loadCfg();if(Q('#cts'))Q('#cts').textContent='';stRender();detectLocalModels(false);dlg.showModal()};

/* Wire UI elements inside #chd */
if(Q('#cpv'))Q('#cpv').onchange=e=>{
  const p=e.target.value;
  const c=cfg();
  const info=PROV_INFO[p];
  if(info){
    if(Q('#cmd'))Q('#cmd').value=info.defaultModel||'';
    if(Q('#cep'))Q('#cep').value=info.ep||'';
    if(PROV_LOCAL_KEYS.has(p)&&Q('#clocal_url'))Q('#clocal_url').value=info.ep;
    const key=(c.keys&&c.keys[p])||'';
    if(Q('#cky'))Q('#cky').value=key;
  }
  const isLocal=PROV_LOCAL_KEYS.has(p)||p==='auto';
  const isCloud=PROV_CLOUD_KEYS.has(p);
  if(Q('#local_bar'))Q('#local_bar').style.display=isLocal?'block':'none';
  if(Q('#cloud_bar'))Q('#cloud_bar').style.display=(isCloud||p==='auto')?'block':'none';
  updateModelPresets(p);
  saveCfg();
};

if(Q('#btn_scan_local'))Q('#btn_scan_local').onclick=()=>detectLocalModels(true);

if(Q('#clocal_model_sel'))Q('#clocal_model_sel').onchange=e=>{
  const m=e.target.value;
  if(PROV_LOCAL_KEYS.has(Q('#cpv').value)&&Q('#cmd'))Q('#cmd').value=m;
  saveCfg();
};

if(Q('#btn_toggle_key'))Q('#btn_toggle_key').onclick=()=>{
  const i=Q('#cky');
  if(!i)return;
  i.type=i.type==='password'?'text':'password';
};

document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-lpre]');
  if(b){
    const pr=b.dataset.lpre;
    if(pr==='bridge'){
      if(Q('#clocal_url'))Q('#clocal_url').value='http://127.0.0.1:8080/v1';
      if(Q('#cpv')){Q('#cpv').value='bridge';Q('#cpv').dispatchEvent(new Event('change'))}
    }else if(pr==='lmstudio'){
      if(Q('#clocal_url'))Q('#clocal_url').value='http://127.0.0.1:1234/v1';
      if(Q('#cpv')){Q('#cpv').value='lmstudio';Q('#cpv').dispatchEvent(new Event('change'))}
    }else{
      if(Q('#clocal_model_sel'))Q('#clocal_model_sel').value=pr;
      if(Q('#cmd')&&PROV_LOCAL_KEYS.has(Q('#cpv').value))Q('#cmd').value=pr;
      saveCfg();
    }
  }
  const bm=e.target.closest('button[data-mpre]');
  if(bm){
    if(Q('#cmd'))Q('#cmd').value=bm.dataset.mpre;
    saveCfg();
  }
  const bt=e.target.closest('button[data-tpre]');
  if(bt){
    const pr=bt.dataset.tpre;
    const presets={
      max_quality:{plan:'anthropic:claude-3-7-sonnet-20250219',write:'openai:gpt-4o',notes:'anthropic:claude-3-5-haiku-20241022',template:'openai:gpt-4o-mini',image_prompt:'anthropic:claude-3-7-sonnet-20250219',polish:'anthropic:claude-3-5-sonnet-20241022',chat:'openai:gpt-4o'},
      groq_speed:{plan:'groq:llama-3.3-70b-versatile',write:'groq:llama-3.3-70b-versatile',notes:'groq:llama-3.1-8b-instant',template:'groq:llama-3.1-8b-instant',image_prompt:'groq:llama-3.3-70b-versatile',polish:'groq:llama-3.3-70b-versatile',chat:'groq:llama-3.3-70b-versatile'},
      local_private:{plan:'local:qwen3:4b',write:'local:llama3.2:latest',notes:'local:llama3.2:1b',template:'local:phi3:mini',image_prompt:'local:qwen3:4b',polish:'local:granite4:latest',chat:'local:llama3.2:latest'},
      hybrid:{plan:'groq:llama-3.3-70b-versatile',write:'local:qwen3:4b',notes:'local:llama3.2:1b',template:'free:fast',image_prompt:'groq:llama-3.3-70b-versatile',polish:'local:llama3.2:latest',chat:'local:qwen3:4b'}
    };
    const selMap=presets[pr]||{};
    TASK_DEFS.forEach(t=>{
      const sel=Q('#ctask_'+t.id);
      if(sel&&selMap[t.id]!=null)sel.value=selMap[t.id];
    });
    if(Q('#ctask_routing_on'))Q('#ctask_routing_on').checked=true;
    saveCfg();
  }
});

TASK_DEFS.forEach(t=>{
  const sel=Q('#ctask_'+t.id);
  if(sel)sel.addEventListener('change',saveCfg);
});
['ctask_routing_on','cq_dedup','cq_rich','cq_autofit','cq_watermark_free','cq_template_aware_img','cimage_engine'].forEach(id=>{
  const el=Q('#'+id);
  if(el)el.addEventListener('change',saveCfg);
});

if(Q('#ctt'))Q('#ctt').onclick=async()=>{
  const o=Q('#cts'),b=Q('#ctt');saveCfg();
  if(!modelOn()){o.style.color='';o.textContent='No model connected: offline commands only.';return}
  b.disabled=true;o.style.color='';o.textContent='Testing connection…';const t0=Date.now();
  try{
    const r=await llm([{role:'user',content:'Reply with the single word: ok'}],'You are a connection test. Reply with one short word.',{strict:1});
    if(window.sfFree&&window.sfFree.uncool)window.sfFree.uncool('Your ');
    const pl=planChain(true),bk=pl?pl.slice(1).map(x=>x.name.replace(/^Your /,'')):[];
    const provName=MNAME[cfg().p]||MNAME[modelOn()]||'AI';
    o.style.color='#2ecc71';
    o.textContent='✓ Connected to '+provName+' ('+(cfg().m||'default')+') · '+((Date.now()-t0)/1000).toFixed(1)+' s'+(bk.length?' · Backup: '+bk.slice(0,2).join(', '):'');
  }catch(e){
    o.style.color='#ff4d6d';
    o.textContent='✕ '+(e.message||e);
  }finally{
    b.disabled=false;
  }
};

let _t;['cpv','cky','cmd','cep','clocal_url','cbk','cbm','cin','cto','cdl','ctm','cau','clg','cbs','cnt','cfx','cne','crv'].forEach(i=>{
  const e=Q('#'+i);
  if(e){e.addEventListener('change',saveCfg);e.addEventListener('input',()=>{clearTimeout(_t);_t=setTimeout(saveCfg,250)});}
});
if(Q('#chdx'))Q('#chdx').onclick=()=>{saveCfg();dlg.close()};
loadCfg();
/* Step 3: no automatic localhost port scan at startup (3 failed requests + console errors on every load). It still runs when AI settings open or Scan is pressed. */
function intro(){add('a','Hi! I’m your presentation designer. Tell me the topic and I’ll choose the slide structure, colours, fonts and motion, and with a model connected I’ll write every slide too. You can also ask me to restyle, swap layouts or check what you have.');const s=Q('#chs');s.style.display='';s.innerHTML='';
 [['🎯 Build a full deck','Make a presentation about ',0],['🖼 Compare looks','compare looks',1],['🧩 Browse templates','show templates for timeline',1],['🔤 Type pairings','type pairings',1],['🩺 Check my deck','check my deck',1]].forEach(([n,v,d])=>{const b=document.createElement('button');b.className='btn';b.textContent=n;b.onclick=()=>{if(d)send(v);else{const i=Q('#chi');i.value=v;i.focus()}};s.append(b)})}
if(hist.length){hist.slice(-12).forEach(x=>add(x.r==='u'?'u':'a',x.t));Q('#chs').style.display='none'}else intro();
const o=LS('slidebeta-chatopen');setOpen(o==null?innerWidth>=900:!!o);
/* ===== AI tools v5: one-click rewrite, notes, structure, review; smarter prompts; retry ===== */
{
const wc=s=>String(s||'').split(/\s+/).filter(Boolean).length,S=()=>deck.slides,sl=i=>slotsOf(S()[i].h),
 cut=(t,n)=>{t=String(t).trim();if(wc(t)<=n)return t;const m=t.match(/^(.{18,}?)[;:—–]\s/);const r=m&&wc(m[1])>=4&&wc(m[1])<=n+3?m[1]:t.split(/\s+/).slice(0,n).join(' ');return r.replace(/[,;:\-–—\s]+$/,'')},
 fix=t=>{const x=String(t).replace(/\s+/g,' ').replace(/\s+([,.;:!?])/g,'$1').replace(/([,;!?])(?=[A-Za-z])/g,'$1 ').replace(/\b([A-Za-z]{3,})\s+\1\b/gi,(m,w)=>/^(had|that)$/i.test(w)?m:w).trim();return x.charAt(0).toUpperCase()+x.slice(1)},
 rng=sc=>sc==='deck'?S().map((_,i)=>i):[cur],
 tl=()=>S().map((s,k)=>({k,t:title(s.h)})),isEnd=t=>/^(thank|questions|q ?& ?a|the end)/i.test(t),
 map=(sc,fn,label)=>{const A=[];rng(sc).forEach(i=>{const n=sl(i).map(t=>{const r=fn(t);return r&&r!==t?r:null});if(n.some(x=>x!=null))A.push({type:'fill_slide',index:i+1,texts:n})});return A.length?{reply:label+' on '+A.length+' slide'+(A.length>1?'s':'')+'. Undo brings the old text back.',actions:A}:{reply:'Nothing to change: the text already looks fine.',actions:[]}},
 notesFor=sc=>{const A=[];rng(sc).forEach(i=>{if(S()[i].n&&S()[i].n.trim())return;const t=title(S()[i].h),b=sl(i).filter(x=>x!==t&&wc(x)>1).slice(0,5);A.push({type:'set_notes',index:i+1,text:'Say: '+t+'.'+(b.length?' Cover: '+b.map(x=>cut(x,9)).join('; ')+'.':'')+' Aim for about '+Math.max(20,Math.round(wc(sl(i).join(' '))*2.2))+' seconds, then pause for questions. (Starter notes: put them in your own words.)'})});return A.length?{reply:'Wrote starter notes for '+A.length+' slide'+(A.length>1?'s':'')+' that had none. Existing notes were left alone.',actions:A}:{reply:'Every slide in that range already has speaker notes.',actions:[]}},
 agenda=()=>{const L=tl().slice(1).filter(x=>x.t&&!isEnd(x.t)&&!/^(agenda|key takeaways)/i.test(x.t)).slice(0,7);return L.length<2?{reply:'Add a few slides first, then I can build an agenda from their titles.',actions:[]}:{reply:'Added an agenda slide after the title slide, built from your slide titles.',actions:[{type:'add_slide',layout:'content',title:'Agenda',bullets:L.map(x=>x.t),after:1,notes:'Walk through the agenda in one breath, then start with the first topic.'}]}},
 summary=()=>{const T=tl(),L=T.slice(1).filter(x=>x.t&&!isEnd(x.t)&&!/^(agenda|key takeaways)/i.test(x.t)).slice(0,6);if(L.length<2)return{reply:'Add a few slides first, then I can summarise them.',actions:[]};const n=T.length;return{reply:'Added a “Key takeaways” slide from your slide titles. Rewrite each line as the conclusion you want people to remember.',actions:[{type:'add_slide',layout:'content',title:'Key takeaways',bullets:L.map(x=>x.t),after:isEnd(T[n-1].t)?n-1:n,notes:'Repeat the three things you want the room to remember.'}]}},
 closing=()=>({reply:'Added a closing questions slide at the end.',actions:[{type:'add_slide',layout:'thanks',title:'Questions?',subtitle:'Thank you for listening',after:S().length}]}),
 health=()=>{const q=qa(),P=[],n=S().length,seen={};let pen=0;S().forEach((s,i)=>{const t=title(s.h),w=wc(sl(i).join(' '));if(i>0&&!t){P.push('Slide '+(i+1)+' has no title');pen+=3}if(w>70){P.push('Slide '+(i+1)+' is dense ('+w+' words): split it or run Shorten');pen+=4}if(wc(t)>12){P.push('Slide '+(i+1)+' title is long: aim for under 10 words');pen+=1}if(t){if(seen[t.toLowerCase()])P.push('Slides '+seen[t.toLowerCase()]+' and '+(i+1)+' share a title');seen[t.toLowerCase()]=i+1}});
  if(q.over.length){P.push('Text runs past the edge on slide'+(q.over.length>1?'s ':' ')+q.over.join(', ')+': run Fit text');pen+=3*q.over.length}if(q.ph.length){P.push('Placeholder text remains on slide'+(q.ph.length>1?'s ':' ')+q.ph.join(', '));pen+=4*q.ph.length}
  const nn=S().filter((s,i)=>i>0&&!(s.n||'').trim()).length;if(n>2&&nn>(n-1)/2){P.push(nn+' of '+(n-1)+' content slides have no speaker notes: try Starter notes');pen+=6}if(n<3){P.push('Only '+n+' slide'+(n>1?'s':'')+' so far');pen+=5}
  const sc=Math.max(0,100-pen);return{reply:'Deck health: '+sc+'/100 ('+(sc>=90?'excellent':sc>=75?'good':sc>=55?'needs work':'needs a lot of work')+').\n'+(P.length?P.slice(0,9).map(x=>'• '+x).join('\n')+(P.length>9?'\n• …and '+(P.length-9)+' more':''):'• No problems found: titles, text length, notes and fit all look good.'),actions:[]}},
 timing=()=>{let sec=0;S().forEach((s,i)=>{sec+=Math.max(15,(wc(s.n)||wc(sl(i).join(' '))*1.6)/130*60)});const m=Math.max(1,Math.round(sec/60));return{reply:'Estimated length: about '+m+' minute'+(m==1?'':'s')+' ('+S().length+' slides, roughly '+Math.round(sec/S().length)+' seconds each). It uses your speaker notes where you have them and slide text otherwise, at 130 words per minute.',actions:[]}},
 tgt=sc=>sc==='deck'?'every slide (1 to '+S().length+')':'slide '+(cur+1)+' only',
 rw=how=>sc=>'Rewrite the text of '+tgt(sc)+' to be '+how+'. Keep the same meaning, facts and number of text slots. Reply with one fill_slide action per slide (index, texts with the same number of items as the slide has, null for any text that should stay). No other actions.';
const TK=[
{k:'shorten',g:'Improve the text',l:'Shorten',d:'Cut every line to its key phrase',sc:1,o:sc=>map(sc,t=>cut(t,10),'Tightened text'),m:rw('much shorter: at most 8 words per line, keep only the key phrase')},
{k:'proofread',g:'Improve the text',l:'Proofread',d:'Spacing, repeated words, capitals',sc:1,pref:'o',o:sc=>map(sc,fix,'Cleaned up spelling-style slips'),m:rw('free of typos and grammar mistakes, changing nothing else')},
{k:'simplify',g:'Improve the text',l:'Simplify',d:'Plain words, shorter sentences',sc:1,m:rw('simpler: plain everyday words, short sentences, about a grade 7 reading level')},
{k:'formal',g:'Improve the text',l:'More formal',d:'Professional tone',sc:1,m:rw('more formal and professional in tone')},
{k:'friendly',g:'Improve the text',l:'Friendlier',d:'Warm, conversational tone',sc:1,m:rw('friendlier and more conversational')},
{k:'expand',g:'Improve the text',l:'Expand',d:'Add one concrete detail per point',sc:1,m:rw('a little fuller: add one concrete detail to each point without inventing statistics or facts')},
{k:'titles',g:'Improve the text',l:'Action titles',d:'Titles that state the takeaway',sc:1,m:sc=>'Rewrite the title of '+tgt(sc)+' as an action title that states the takeaway in under 9 words. The first text slot is usually the title: send fill_slide with null for every other slot.'},
{k:'translate',g:'Improve the text',l:'Translate',d:'Slides and speaker notes',sc:1,m:sc=>{const l=prompt('Translate into which language?','Spanish');return l&&l.trim()?'Translate the text and speaker notes of '+tgt(sc)+' into '+l.trim().slice(0,40)+'. Keep names, numbers and formatting. Reply with one fill_slide action per slide including notes.':null}},
{k:'notes',g:'Speaker notes',l:'Speaker notes',d:'Starter notes for slides with none',sc:1,o:sc=>notesFor(sc),m:sc=>'Write speaker notes for '+tgt(sc)+': 50 to 80 words each, first person, conversational, with one transition into the next slide and one example. Reply with one fill_slide action per slide using only the notes field (texts all null).'},
{k:'timing',g:'Review',l:'Time estimate',d:'How long the talk will run',o:()=>timing()},
{k:'health',g:'Review',l:'Deck health score',d:'Density, notes, fit, placeholders',o:()=>health()},
{k:'coach',g:'Review',l:'Presentation coach',d:'Top 5 improvements',m:()=>'Act as a presentation coach. Read the deck and give the five most valuable improvements, most important first, each one sentence and naming the slide. Reply with text only and an empty actions list.'},
{k:'message',g:'Review',l:'Main message',d:'What the deck says in one line',m:()=>'In one sentence, what is the main message of this deck, and which slide states it least clearly? Reply with text only and an empty actions list.'},
{k:'next',g:'Review',l:'Suggest next slides',d:'Three slides that would help',m:()=>'Suggest three slides that would make this deck stronger, each with a one-line reason and the position to insert it. Reply with text only and an empty actions list.'},
{k:'agenda',g:'Add slides',l:'Agenda slide',d:'Built from your slide titles',o:()=>agenda()},
{k:'summary',g:'Add slides',l:'Key takeaways slide',d:'Built from your slide titles',o:()=>summary()},
{k:'closing',g:'Add slides',l:'Questions slide',d:'A closing slide',o:()=>closing()},
{k:'quiz',g:'Add slides',l:'Quick quiz slide',d:'Four questions on this deck',m:()=>'Add one slide after the last content slide titled "Quick check" with four short quiz questions based on this deck, and put the answers in its speaker notes. Use add_slide only.'},
{k:'faq',g:'Add slides',l:'FAQ slide',d:'Questions the audience may ask',m:()=>'Add one slide titled "Questions you may have" with four likely audience questions and one-line answers based on this deck. Use add_slide only.'},
{k:'trim',g:'Restructure',l:'Cut to N slides',d:'Merge or drop the weakest slides',m:()=>{const n=parseInt(prompt('How many slides should the deck have?',String(Math.max(3,Math.ceil(S().length*0.6)))),10);return n>=2?'Reduce this deck to '+n+' slides by deleting or merging the weakest or most repetitive ones. Use delete_slide (highest number first) and fill_slide to merge points. Keep the title slide and the closing slide.':null}},
{k:'polish',g:'Restructure',l:'Polish whole deck',d:'Tighter titles, consistent tone',m:()=>'Polish the whole deck: make titles short action titles, remove repetition between slides, keep the tone consistent, keep every fact. Use one fill_slide per slide that needs changes.'}];
window.sfAI={tasks:TK,llm,modelOn,send,setOpen,parse,forceReview:()=>{FORCE_RV=true}};
const dlg=document.createElement('dialog');dlg.className='pxd';dlg.style.width='min(96vw,720px)';dlg.setAttribute('aria-label','AI tools');document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const REC=()=>{const r=LS('slidebeta-airecent');return Array.isArray(r)?r.filter(k=>TK.some(t=>t.k===k)).slice(0,4):[]};
const card=(t,M)=>{const off=t.o&&(!t.m||!M||t.pref==='o'),need=!off&&!M;return'<button data-k="'+t.k+'" class="'+(need?'dim':'')+'" title="'+(need?'Needs a connected model (⚙)':'')+'" style="align-items:flex-start;text-align:left"><b>'+t.l+'</b><small style="opacity:.75">'+t.d+'</small><small style="opacity:.6">'+(off?'offline ✓':M?'uses model':'needs model')+'</small></button>'};
const draw=()=>{const M=modelOn(),G=[...new Set(TK.map(t=>t.g))],rc=REC().map(k=>TK.find(t=>t.k===k));
 dlg.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">✨ AI tools</h3><button class="btn" id="aix">Close</button></div><p class="h" style="margin:6px 0 10px">'+(M?'A model is connected: rewrites use it. Tools marked “offline” never need one.':'No model connected: the offline tools work now. Others need a model (⚙ in the assistant).')+'</p>'
 +(WORK.owner==='agent'?'<p class="aiwk">🤖 The Agent is building the deck. Tools you run now are queued until it finishes.</p>':'')
 +'<input id="aiq" class="btn" type="search" placeholder="Search tools: shorten, notes, translate…" aria-label="Search tools" autocomplete="off">'
 +'<div class="aiop"><label>Apply to <select id="aisc" class="btn"><option value="slide">This slide</option><option value="deck">Whole deck</option></select></label><label title="Show the proposed changes and let you untick some before anything is applied"><input type="checkbox" id="aipv"'+(cfg().rv?' checked':'')+'> Preview before applying</label><button class="btn" id="airt">↻ Retry last request</button></div>'
 +(rc.length?'<h4 class="aig" style="margin:12px 0 6px;font-size:13px;opacity:.7">Recent</h4><div class="pxg aig" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">'+rc.map(t=>card(t,M)).join('')+'</div>':'')
 +G.map(g=>'<h4 class="aig" style="margin:12px 0 6px;font-size:13px;opacity:.7">'+g+'</h4><div class="pxg aig" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">'+TK.filter(t=>t.g===g).map(t=>card(t,M)).join('')+'</div>').join('')+'<p class="h" id="aine" hidden style="margin-top:12px">No tool matches that search.</p>';
 dlg.querySelector('#aix').onclick=()=>dlg.close();
 dlg.querySelector('#airt').onclick=()=>{const u=[...hist].reverse().find(x=>x.r==='u'&&!/^(apply the proposed changes|undo)\b/i.test(x.t));dlg.close();setOpen(true);if(u)send(u.t);else add('a','Nothing to retry yet.')};
 const q=dlg.querySelector('#aiq');q.oninput=()=>{const v=q.value.trim().toLowerCase();let any=false;dlg.querySelectorAll('.pxg.aig').forEach(gr=>{let n=0;gr.querySelectorAll('button[data-k]').forEach(b=>{const t=TK.find(x=>x.k===b.dataset.k),hit=!v||(t.l+' '+t.d+' '+t.g+' '+t.k).toLowerCase().includes(v);b.hidden=!hit;if(hit)n++});gr.hidden=!n;gr.previousElementSibling.hidden=!n;if(n)any=true});dlg.querySelector('#aine').hidden=any};
 q.onkeydown=e=>{if(e.key==='Enter'){const b=dlg.querySelector('button[data-k]:not([hidden])');if(b)b.click()}}};
const run=(it,sc,pv)=>{const M=modelOn();sc=it.sc?sc:'deck';setOpen(true);try{LS('slidebeta-airecent',[it.k,...REC().filter(k=>k!==it.k)].slice(0,4))}catch(e){}if(pv&&M&&it.m&&!(it.o&&it.pref==='o'))FORCE_RV=true;if(it.o&&(!it.m||!M||it.pref==='o')){send(it.l+(it.sc?(sc==='deck'?' (whole deck)':' (this slide)'):''),it.o(sc));return}if(it.m&&M){const p=it.m(sc);if(p)send(p);return}add('a','“'+it.l+'” needs a connected model. Open ⚙ to add a key, or use the built-in Claude if your browser offers it. The offline tools (shorten, proofread, notes, agenda, key takeaways, health score, time estimate) work without one.')};
dlg.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const it=TK.find(t=>t.k===b.dataset.k),sc=dlg.querySelector('#aisc').value,pv=dlg.querySelector('#aipv').checked;dlg.close();run(it,sc,pv)});
const openAI=()=>{draw();dlg.showModal()};
const tb=document.createElement('button');tb.className='btn';tb.textContent='✨ AI tools';tb.onmousedown=e=>e.preventDefault();tb.onclick=openAI;Q('#t2').appendChild(tb);
{const h=document.createElement('button');h.className='btn';h.textContent='✨';h.title='AI tools';h.setAttribute('aria-label','AI tools');h.onclick=openAI;Q('#chg').before(h)}
const addChip=()=>{const c=Q('#chs');if(c&&!c.querySelector('.aichip')){const b=document.createElement('button');b.className='btn aichip';b.textContent='✨ AI tools';b.onclick=openAI;c.append(b);[['✂ Shorten this slide','shorten'],['📝 Starter notes','notes'],['📈 Health score','health']].forEach(([n,k])=>{const x=document.createElement('button');x.className='btn aichip';x.textContent=n;x.onclick=()=>run(TK.find(t=>t.k===k),'slide');c.append(x)})}};addChip();
{const _in=intro;intro=()=>{_in();addChip()}}
const _sc=slideCmd;slideCmd=m=>{const t=String(m).trim(),sc=/\b(deck|all|every|each|whole|entire)\b/i.test(t)?'deck':'slide';let k=null;
 if(/^(?:shorten|tighten|trim)\b/i.test(t))k='shorten';else if(/^(?:proofread|fix (?:the )?(?:typos?|spelling|grammar)|clean up (?:the )?text)/i.test(t))k='proofread';
 else if(/^(?:add |make |create )?(?:an? )?agenda(?: slide)?\s*$/i.test(t))k='agenda';else if(/^(?:add |make |create )?(?:an? )?(?:summary|takeaways?|key takeaways?)(?: slide)?\s*$/i.test(t))k='summary';
 else if(/^(?:add |make |create )?(?:an? )?(?:q ?& ?a|questions|closing|thank[- ]?you)(?: slide)?\s*$/i.test(t))k='closing';else if(/^(?:deck )?(?:health|score|audit)\b|^(?:score|audit|review) my deck/i.test(t))k='health';
 else if(/^(?:how long|timing|duration|estimate (?:the )?(?:time|length))/i.test(t))k='timing';else if(/^(?:write |add |generate )?(?:starter |speaker )?notes(?: for [\w ]*)?\s*$/i.test(t))k='notes';
 const it=k&&TK.find(x=>x.k===k);if(!it||!it.o||(modelOn()&&it.m&&it.pref!=='o'))return _sc(m);return it.o(sc)};
{const _s1=sysPrompt;sysPrompt=()=>{let x='';try{const s=S()[cur];x='\nFULL TEXT OF SLIDE '+(cur+1)+' (the one the user is looking at): '+JSON.stringify(sl(cur))+(s.n?'\nIts speaker notes: '+JSON.stringify(String(s.n).slice(0,600)):'')+'\nWhen asked to rewrite, shorten, translate or improve text, use fill_slide with the same number of texts as the slide has, and never invent statistics.'}catch(e){}return _s1()+x}}
}
window.sfAgent={slideCmd,apply,local,PAL,SETS,findSets,findTpl,slotsOf,fillSlots,qa,parse,salvage,similarTpl,setMotion};
})();
