;
/* JS#089 (L15897-15928) */
(()=>{const q=s=>document.querySelector(s),ce=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstChild};
const st=document.createElement('style');st.textContent='.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 4px}.fr>span:first-child{border-bottom:2px solid;padding:0 4px}#sfB{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;background:var(--ub);color:var(--uf);border:1px solid var(--up);border-radius:12px;padding:8px 12px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;box-shadow:0 6px 24px #0005;max-width:94vw}#sfB button,#sfD button{border:1px solid var(--ul);border-radius:8px;padding:3px 9px;background:var(--ui);cursor:pointer}#sfD{background:var(--ub);color:var(--uf);border:1px solid var(--ul);border-radius:12px}#sfD input{display:block;width:100%;margin:2px 0 8px;padding:5px;border:1px solid var(--ul);border-radius:6px;background:var(--ui)}';document.head.appendChild(st);
q('#gdb').insertAdjacentHTML('afterend','<button class="btn" id="sfM">Master</button><button class="btn" id="sfE">Equation</button><button class="btn" id="sfL">Link</button><button class="btn" id="sfV">Voice</button>');
['#tr','#str'].forEach(k=>{const s=q(k);if(s&&![...s.options].some(o=>o.value==='mo'))s.add(new Option('Morph','mo'))});
/* 1 Agent review: snapshot when assistant runs, offer Undo all */
let s0=null;const cn=q('#chn');
function bar(b){const o=JSON.parse(b),ch=[];for(let i=0;i<Math.max(o.length,deck.slides.length);i++)if(!o[i]||!deck.slides[i]||o[i].h!==deck.slides[i].h)ch.push(i);q('#sfB')?.remove();
const e=ce('<div id="sfB"><b>Assistant changed '+ch.length+' slide'+(ch.length>1?'s':'')+'</b>'+ch.slice(0,12).map(i=>'<button data-j="'+i+'">'+(i+1)+'</button>').join('')+'<button id="sfU">Undo all</button><button id="sfK">Keep</button></div>');document.body.appendChild(e);
e.onclick=ev=>{const t=ev.target;if(t.dataset.j!=null){cur=Math.min(+t.dataset.j,deck.slides.length-1);render()}if(t.id==='sfU'){deck.slides=o;cur=Math.min(cur,o.length-1);render();e.remove()}if(t.id==='sfK')e.remove()}}
if(cn)new MutationObserver(()=>{const r=cn.classList.contains('stop');if(r&&!s0)s0=JSON.stringify(deck.slides);else if(!r&&s0){const b=s0;s0=null;if(JSON.stringify(deck.slides)!==b)bar(b)}}).observe(cn,{attributes:true,attributeFilter:['class']});
/* 2 Slide master */
const ms=document.createElement('style');document.head.appendChild(ms);
function mapply(){const m=deck.master;if(!m){ms.textContent='';return}ms.textContent=(m.font?'.slide{font-family:'+m.font+'!important}':'')+(m.bg?'.slide{background:'+m.bg+'!important}':'')+(m.tc?'.slide h1,.slide h2{color:'+m.tc+'!important}':'')+(m.logo?'.slide::after{content:"'+m.logo.replace(/["\\]/g,'')+'";position:absolute;right:28px;top:18px;font:700 20px system-ui;opacity:.75}':'')}
let lk='';setInterval(()=>{if(document.hidden)return;const k=JSON.stringify(deck.master||0);if(k!==lk){lk=k;mapply()}},800);
q('#sfM').onclick=()=>{const m=deck.master||{},d=ce('<dialog id="sfD"><b>Slide master</b> (applies to every slide)<br><br>Font family<input id="m1" placeholder="Georgia, serif" value="'+(m.font||'')+'">Title colour<input id="m2" placeholder="#2d5bff" value="'+(m.tc||'')+'">Background<input id="m3" placeholder="#ffffff or linear-gradient(...)" value="'+(m.bg||'')+'">Logo / brand text<input id="m4" value="'+(m.logo||'')+'"><button id="ma">Apply</button> <button id="mr">Reset</button> <button id="mx">Close</button></dialog>');document.body.appendChild(d);d.showModal();
d.onclick=e=>{const i=e.target.id;if(i==='ma'){deck.master={font:q('#m1').value.trim(),tc:q('#m2').value.trim(),bg:q('#m3').value.trim(),logo:q('#m4').value.trim()};save()}if(i==='mr'){delete deck.master;save()}if(i==='ma'||i==='mr'||i==='mx'){d.close();d.remove()}}};
/* 3 Equations */
const G={alpha:'α',beta:'β',gamma:'γ',delta:'δ',epsilon:'ε',theta:'θ',lambda:'λ',mu:'μ',pi:'π',rho:'ρ',sigma:'σ',tau:'τ',phi:'φ',omega:'ω',Delta:'Δ',Omega:'Ω',hbar:'ħ',infty:'∞',partial:'∂',nabla:'∇',times:'×',pm:'±',le:'≤',ge:'≥',ne:'≠',approx:'≈',cdot:'·',int:'∫',sum:'∑',to:'→',deg:'°'};
function eq(s){s=s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\\([a-zA-Z]+)/g,(m,k)=>G[k]||m);for(let i=0;i<4;i++)s=s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'<span class="fr"><span>$1</span><span>$2</span></span>').replace(/\\sqrt\{([^{}]*)\}/g,'√<span style="border-top:2px solid;padding:0 2px">$1</span>').replace(/\^\{([^{}]*)\}/g,'<sup>$1</sup>').replace(/_\{([^{}]*)\}/g,'<sub>$1</sub>');return s.replace(/\^(\w)/g,'<sup>$1</sup>').replace(/_(\w)/g,'<sub>$1</sub>')}
q('#sfE').onclick=()=>{const v=prompt('Equation. Use \\frac{a}{b}, \\sqrt{x}, x^2, v_{0}, \\alpha \\theta \\hbar \\infty \\int \\sum','F = m a  ;  E = \\frac{1}{2} m v^{2}');if(!v)return;const h=q('#frame .slide .s')||q('#frame .slide');h.appendChild(ce('<div contenteditable="true" data-eq="'+v.replace(/"/g,'&quot;')+'" style="font:italic 44px Georgia,serif;text-align:center;margin:18px auto">'+eq(v)+'</div>'));commit()};
/* 4 Links */
q('#sfL').onclick=()=>{if(!sel){alert('Click a text box or shape first, then press Link.');return}const v=prompt('Jump to slide number, or a web address. Leave blank to remove.');if(v===null)return;delete sel.dataset.go;delete sel.dataset.href;sel.style.cursor='';if(/^\d+$/.test(v.trim())){sel.dataset.go=v.trim();sel.style.cursor='pointer'}else if(v.trim()){sel.dataset.href=/^https?:/.test(v.trim())?v.trim():'https://'+v.trim();sel.style.cursor='pointer'}commit()};
q('#pres').addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-href]');if(!t)return;e.stopPropagation();e.preventDefault();if(t.dataset.go){pi=Math.max(0,Math.min(deck.slides.length-1,+t.dataset.go-1));show()}else window.open(t.dataset.href,'_blank','noopener')},true);
/* 5 Morph */
const S0=show;show=function(){const o=[...document.querySelectorAll('#pres .slide *')].filter(e=>!e.children.length).map(e=>[e.tagName+(e.textContent.trim()||e.className),e.getBoundingClientRect()]);S0();if((deck.slides[pi].tr||deck.tr)!=='mo')return;document.querySelectorAll('#pres .slide *').forEach(e=>{if(e.children.length)return;const k=e.tagName+(e.textContent.trim()||e.className),m=o.find(x=>x[0]===k);if(!m)return;const r=e.getBoundingClientRect();e.animate([{transform:'translate('+(m[1].left-r.left)+'px,'+(m[1].top-r.top)+'px) scale('+(m[1].width/(r.width||1))+')',transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:650,easing:'ease-in-out'})})};
/* 7 Voice */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rc=null;
q('#sfV').onclick=e=>{if(!SR){alert('Voice control needs Chrome or Edge.');return}if(rc){rc.stop();rc=null;e.target.textContent='Voice';return}rc=new SR;rc.continuous=true;rc.lang='en-US';const K={next:'ArrowRight',forward:'ArrowRight',back:'ArrowLeft',previous:'ArrowLeft',blank:'b',black:'b',laser:'l',stop:'Escape'};
rc.onresult=r=>{const t=r.results[r.results.length-1][0].transcript.toLowerCase();if(!q('#pres.on'))return;for(const w in K)if(t.includes(w)){document.dispatchEvent(new KeyboardEvent('keydown',{key:K[w],bubbles:true}));break}};rc.onend=()=>{if(rc)try{rc.start()}catch(x){}};rc.start();e.target.textContent='Voice on'};
})();
;
/* JS#090 (L15929-16223) */
(()=>{const q=s=>document.querySelector(s),ce=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstChild};
q('#gdb').insertAdjacentHTML('afterend','<button class="btn" id="sfA">Alt-text check</button><button class="btn" id="sfC">Table → Chart</button>');
/* Alt-text checker */
q('#sfA').onclick=()=>{const L=[];deck.slides.forEach((s,i)=>{const d=document.createElement('div');d.innerHTML=s.h;d.querySelectorAll('img,svg').forEach((e,k)=>{if(e.tagName==='IMG'?!(e.getAttribute('alt')||'').trim():!(e.getAttribute('aria-label')||e.querySelector('title'))&&!e.closest('[data-live]'))L.push([i,k,e.tagName])});if(!(d.querySelector('h1,h2')))L.push([i,-1,'TITLE'])});
q('#sfAD')?.remove();const d=ce('<dialog id="sfAD" style="max-width:420px;background:var(--ub);color:var(--uf);border:1px solid var(--ul);border-radius:12px"><b>Accessibility check</b><br>'+(L.length?L.map((x,n)=>'<div style="margin:8px 0"><button data-n="'+n+'">Slide '+(x[0]+1)+'</button> '+(x[2]==='TITLE'?'has no title (screen readers need one)':x[2].toLowerCase()+' has no description')+'</div>').join(''):'<p>All pictures have descriptions and every slide has a title.</p>')+'<button id="sfAX">Close</button></dialog>');document.body.appendChild(d);d.showModal();
d.onclick=e=>{const t=e.target;if(t.id==='sfAX'){d.close();d.remove();return}const x=L[t.dataset.n];if(!x)return;if(x[2]==='TITLE'){cur=x[0];render();d.close();d.remove();return}const v=prompt('Describe this '+x[2].toLowerCase()+' for someone who cannot see it:');if(!v)return;const w=document.createElement('div');w.innerHTML=deck.slides[x[0]].h;const el=[...w.querySelectorAll('img,svg')].filter(e=>e.tagName==='IMG'?!(e.getAttribute('alt')||'').trim():!(e.getAttribute('aria-label')||e.querySelector('title'))&&!e.closest('[data-live]'))[0];if(el){el.setAttribute(el.tagName==='IMG'?'alt':'aria-label',v);if(el.tagName==='SVG'||el.tagName==='svg')el.setAttribute('role','img');deck.slides[x[0]].h=w.innerHTML;save();render();q('#sfA').click()}}};
/* Live table -> chart */
const C=['#2d5bff','#ff8a3d','#2ecc71','#b45cff','#ff4d6d'];
function draw(tb){const R=[...tb.rows].map(r=>[...r.cells].map(c=>c.textContent.trim()));if(R.length<2)return'';const H=R[0],D=R.slice(1),nc=H.length-1,vals=D.map(r=>r.slice(1).map(v=>parseFloat(v.replace(/[^0-9.\-]/g,''))||0)),mx=Math.max(1,...vals.flat()),W=880,Hh=300,gw=W/D.length,bw=Math.min(60,(gw-24)/Math.max(1,nc));
let s='<svg viewBox="0 0 '+W+' '+(Hh+60)+'" style="width:100%;max-height:340px" role="img" aria-label="Chart of '+H.join(', ').replace(/"/g,'')+'">';
D.forEach((r,i)=>{vals[i].forEach((v,j)=>{const h=v/mx*Hh,x=i*gw+(gw-bw*nc)/2+j*bw;s+='<rect x="'+x+'" y="'+(Hh-h+10)+'" width="'+(bw-4)+'" height="'+h+'" rx="4" fill="'+C[j%5]+'"/><text x="'+(x+bw/2-2)+'" y="'+(Hh-h+4)+'" text-anchor="middle" font-size="16" fill="currentColor">'+v+'</text>'});s+='<text x="'+(i*gw+gw/2)+'" y="'+(Hh+36)+'" text-anchor="middle" font-size="18" fill="currentColor">'+r[0].replace(/</g,'&lt;')+'</text>'});return s+'</svg>'}
function live(){const f=q('#frame .slide');if(!f)return false;let ch=false;f.querySelectorAll('[data-live]').forEach(c=>{const t=f.querySelectorAll('table')[+c.dataset.live];if(!t)return;const s=draw(t);if(c.innerHTML!==s){c.innerHTML=s;ch=true}});return ch}
q('#sfC').onclick=()=>{const f=q('#frame .slide'),t=f&&f.querySelector('table');if(!t){alert('Add a table to this slide first (Table template or + Table), with labels in the first column and numbers after.');return}const i=[...f.querySelectorAll('table')].indexOf(t);f.querySelector('[data-live="'+i+'"]')?.remove();const c=ce('<div data-live="'+i+'" contenteditable="false" style="margin:12px 0"></div>');(t.closest('.s')||f).appendChild(c);live();commit()};
let tm=0;q('#frame').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(live())commit()},350)});
})();
/* SlideBeta add-on 6: Webcam presenter bubble (draggable, resizable, shapes, mirror) */
(()=>{
const pres=document.querySelector('#pres'),play=document.querySelector('#play');
if(!pres||!play)return;
const st={size:200,shape:0,mirror:true,show:true},shapes=['50%','18%','6px'];
let stream=null;
const btn=document.createElement('button');btn.className='btn';btn.id='sfcam';btn.textContent='📷 Camera: off';play.before(btn);
const box=document.createElement('div');
box.style.cssText='position:absolute;right:28px;bottom:28px;z-index:60;display:none;cursor:move;border:3px solid #fff;overflow:hidden;background:#000;box-shadow:0 8px 28px #0009;touch-action:none;user-select:none';
const v=document.createElement('video');v.muted=true;v.autoplay=true;v.playsInline=true;
v.style.cssText='width:100%;height:100%;object-fit:cover;display:block;pointer-events:none';
const bar=document.createElement('div');
bar.style.cssText='position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:4px;padding:4px;background:#000a;opacity:0;transition:opacity .2s';
[['−',()=>st.size=Math.max(100,st.size-30)],['+',()=>st.size=Math.min(480,st.size+30)],['◐',()=>st.shape=(st.shape+1)%shapes.length],['⇋',()=>st.mirror=!st.mirror]].forEach(([t,f])=>{
 const b=document.createElement('button');b.textContent=t;b.style.cssText='border:0;border-radius:4px;padding:1px 7px;cursor:pointer;font:14px system-ui';
 b.onclick=e=>{e.stopPropagation();f();apply()};b.onpointerdown=e=>e.stopPropagation();bar.appendChild(b)});
box.append(v,bar);pres.appendChild(box);
box.onmouseenter=()=>bar.style.opacity=1;box.onmouseleave=()=>bar.style.opacity=0;
box.onclick=e=>e.stopPropagation();
function apply(){
 box.style.width=box.style.height=st.size+'px';
 box.style.borderRadius=shapes[st.shape];
 v.style.transform=st.mirror?'scaleX(-1)':'none';
 box.style.display=(stream&&st.show)?'block':'none';
}
let d=null;
box.addEventListener('pointerdown',e=>{const r=box.getBoundingClientRect(),p=pres.getBoundingClientRect();
 d={dx:e.clientX-r.left,dy:e.clientY-r.top,pl:p.left,pt:p.top};box.setPointerCapture(e.pointerId);e.stopPropagation()});
box.addEventListener('pointermove',e=>{if(!d)return;
 box.style.left=(e.clientX-d.pl-d.dx)+'px';box.style.top=(e.clientY-d.pt-d.dy)+'px';box.style.right='auto';box.style.bottom='auto'});
box.addEventListener('pointerup',()=>{d=null});
async function startCam(){
 if(!window.isSecureContext){alert('Camera and microphone are blocked by the browser when a page is opened from a file (content:// or file://). Open SlideBeta from https:// or http://localhost instead (for example upload it to GitHub Pages, Netlify Drop or Cloudflare Pages, or run a local server), then try again.');return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){alert('Camera is not available in this browser or context (open the file over https or localhost, or use a browser that allows camera on local files).');return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:640,facingMode:'user'},audio:false});v.srcObject=stream;btn.textContent='📷 Camera: on';apply()}
 catch(err){stream=null;alert('Could not start the camera: '+(err&&err.message||err))}
}
function stopCam(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null;btn.textContent='📷 Camera: off';apply()}
btn.onclick=()=>stream?stopCam():startCam();
addEventListener('keydown',e=>{
 if(!pres.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='c'||e.key==='C'){st.show=!st.show;apply()}
});
apply();
})();

/* SlideBeta add-on 7: Speaker coach (pace, filler words, time per slide, score) */
(()=>{
const pres=document.querySelector('#pres'),play=document.querySelector('#play');
if(!pres||!play)return;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const FILL=['um','uh','uhm','er','erm','like','you know','basically','actually','literally','kind of','sort of'];
let enabled=false,rec=null,running=false,T={};
const btn=document.createElement('button');btn.className='btn';btn.id='sfcoach';btn.textContent='🎙 Coach: off';play.before(btn);
btn.onclick=()=>{enabled=!enabled;btn.textContent='🎙 Coach: '+(enabled?'on':'off');
 if(enabled&&!window.isSecureContext)alert('Microphone (pace and filler words) is blocked when a page is opened from a file. The coach will track time per slide only. Open SlideBeta from https:// or http://localhost for the full report.');
 if(enabled&&!SR)alert('Speech recognition is not supported in this browser, so the coach will track time per slide only. Chrome or Edge give the full report (pace and filler words).')};
const hud=document.createElement('div');
hud.style.cssText='position:absolute;left:14px;top:14px;z-index:60;display:none;background:#000a;color:#fff;font:12px/1.4 system-ui;padding:6px 10px;border-radius:8px;pointer-events:none';
pres.appendChild(hud);
const cur=()=>{try{return typeof pi==='number'?pi:0}catch(e){return 0}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function begin(){
 T={t0:Date.now(),last:Date.now(),slides:{},words:0,fill:{},text:'',firstSpeech:0,lastSpeech:0,hudOn:true};
 running=true;
 if(SR){try{
  rec=new SR();rec.continuous=true;rec.interimResults=false;rec.lang=navigator.language||'en-US';
  rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){if(!e.results[i].isFinal)continue;
    const tx=e.results[i][0].transcript.toLowerCase();const now=Date.now();if(!T.firstSpeech)T.firstSpeech=now;T.lastSpeech=now;
    T.words+=(tx.match(/\b[\w']+\b/g)||[]).length;T.text+=' '+tx;
    FILL.forEach(f=>{const m=tx.match(new RegExp('\\b'+f+'\\b','g'));if(m)T.fill[f]=(T.fill[f]||0)+m.length})}};
  rec.onend=()=>{if(running){try{rec.start()}catch(e){}}};
  rec.onerror=()=>{};
  rec.start();
 }catch(e){rec=null}}
 T.iv=setInterval(tick,500);
}
function tick(){
 const now=Date.now(),i=cur();T.slides[i]=(T.slides[i]||0)+(now-T.last);T.last=now;
 if(!T.hudOn){hud.style.display='none';return}
 const el=Math.max(1,(now-T.t0)/60000),wpm=Math.round(T.words/el),f=Object.values(T.fill).reduce((a,b)=>a+b,0);
 hud.style.display='block';
 hud.innerHTML=SR?('Pace <b>'+wpm+'</b> wpm · Fillers <b>'+f+'</b> · Slide '+fmt(T.slides[i])):('Slide '+fmt(T.slides[i]));
}
const fmt=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function finish(){
 running=false;clearInterval(T.iv);try{rec&&rec.stop()}catch(e){}rec=null;hud.style.display='none';
 const total=Date.now()-T.t0;if(total<4000)return;
 const mins=Math.max(1/60,total/60000),wpm=Math.round(T.words/mins),fills=Object.entries(T.fill).sort((a,b)=>b[1]-a[1]),fc=fills.reduce((a,b)=>a+b[1],0);
 const per100=T.words?fc/T.words*100:0;
 const ids=Object.keys(T.slides).map(Number).sort((a,b)=>a-b),avg=ids.length?ids.reduce((a,k)=>a+T.slides[k],0)/ids.length:0;
 const long=ids.filter(k=>T.slides[k]>avg*2.5).length;
 let score=100,tips=[];
 if(SR&&T.words>=20){
  if(wpm>160){score-=Math.min(30,(wpm-160)*.6);tips.push('You spoke fast ('+wpm+' wpm). Aim for 120–160 and pause after key points.')}
  else if(wpm<110){score-=Math.min(25,(110-wpm)*.5);tips.push('Your pace was slow ('+wpm+' wpm). Try tightening your delivery.')}
  else tips.push('Good pace ('+wpm+' wpm).');
  score-=Math.min(40,per100*8);
  if(per100>2)tips.push('Filler words: '+per100.toFixed(1)+' per 100 words. Replace them with a short pause.');else tips.push('Very few filler words.');
 }else if(SR)tips.push('Not enough speech was detected for pace and filler analysis (check mic permission).');
 if(long){score-=Math.min(15,long*5);tips.push(long+' slide'+(long>1?'s':'')+' took much longer than the average slide.')}
 score=Math.max(0,Math.round(score));
 const mx=Math.max(1,...ids.map(k=>T.slides[k]));
 const bars=ids.map(k=>'<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:54px;color:#9aa4b2">Slide '+(k+1)+'</span><div style="flex:1;background:#1e2430;border-radius:4px"><div style="width:'+Math.round(T.slides[k]/mx*100)+'%;background:#4f8cff;height:10px;border-radius:4px"></div></div><span style="width:42px;text-align:right">'+fmt(T.slides[k])+'</span></div>').join('');
 const fl=fills.length?fills.map(([w,n])=>esc(w)+' ×'+n).join(' · '):'none detected';
 const ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px';
 ov.innerHTML='<div style="background:#12151d;color:#e8ecf3;font:14px/1.5 system-ui;border-radius:14px;max-width:520px;width:100%;max-height:90vh;overflow:auto;padding:20px;box-shadow:0 20px 60px #000">'
  +'<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">Speaker coach report</h3><div style="font-size:30px;font-weight:700;color:'+(score>=75?'#4ade80':score>=50?'#fbbf24':'#f87171')+'">'+score+'<span style="font-size:13px;color:#9aa4b2">/100</span></div></div>'
  +'<p style="color:#9aa4b2;margin:6px 0 12px">Duration '+fmt(total)+(SR?' · '+T.words+' words · '+wpm+' wpm':'')+'</p>'
  +(SR?'<div style="margin-bottom:10px"><b>Filler words:</b> '+fl+'</div>':'')
  +'<div style="margin-bottom:10px"><b>Time per slide</b>'+bars+'</div>'
  +'<ul style="padding-left:18px;margin:8px 0">'+tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'
  +'<div style="text-align:right;margin-top:12px"><button id="sfcoachx" style="border:0;background:#4f8cff;color:#fff;padding:8px 18px;border-radius:8px;cursor:pointer;font:inherit">Close</button></div></div>';
 document.body.appendChild(ov);ov.querySelector('#sfcoachx').onclick=()=>ov.remove();
}
let was=false;
new MutationObserver(()=>{const on=pres.classList.contains('on');
 if(on&&!was&&enabled)begin();
 if(!on&&was&&running)finish();
 was=on}).observe(pres,{attributes:true,attributeFilter:['class']});
addEventListener('keydown',e=>{if(!running||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='k'||e.key==='K')T.hudOn=!T.hudOn});
})();

/* SlideBeta add-on 8: Teleprompter (auto-scrolling speaker notes) */
(()=>{
const pres=document.querySelector('#pres'),play=document.querySelector('#play');
if(!pres||!play)return;
const S={speed:45,size:34,mirror:false,paused:false,auto:false,open:false};
const btn=document.createElement('button');btn.className='btn';btn.id='sftp';btn.textContent='📜 Prompter: off';play.before(btn);
btn.onclick=()=>{S.auto=!S.auto;btn.textContent='📜 Prompter: '+(S.auto?'on':'off')};
const wrap=document.createElement('div');
wrap.style.cssText='position:absolute;left:6%;right:6%;bottom:14px;height:42%;z-index:70;display:none;background:#000d;border-radius:12px;overflow:hidden;color:#fff;font-family:system-ui,sans-serif;box-shadow:0 10px 40px #000a';
const sc=document.createElement('div');
sc.style.cssText='position:absolute;inset:0;overflow:hidden;padding:0 7%;text-align:center;white-space:pre-wrap;line-height:1.5;font-weight:600';
const guide=document.createElement('div');
guide.style.cssText='position:absolute;left:0;right:0;top:38%;height:2.2em;border-top:2px solid #4f8cff55;border-bottom:2px solid #4f8cff55;background:#4f8cff14;pointer-events:none';
const bar=document.createElement('div');
bar.style.cssText='position:absolute;right:8px;top:8px;display:flex;gap:4px;align-items:center;opacity:.25;transition:opacity .2s;font:12px system-ui';
const lab=document.createElement('span');lab.style.cssText='min-width:62px;text-align:center;color:#cbd5e1';
function mk(t,f,title){const b=document.createElement('button');b.textContent=t;b.title=title||'';b.style.cssText='border:0;border-radius:5px;padding:2px 8px;cursor:pointer;font:13px system-ui';
 b.onclick=e=>{e.stopPropagation();f();render()};b.onpointerdown=e=>e.stopPropagation();return b}
const pb=mk('⏸',()=>S.paused=!S.paused,'Pause / resume (P)');
bar.append(mk('−',()=>S.speed=Math.max(10,S.speed-10),'Slower ( [ )'),lab,mk('+',()=>S.speed=Math.min(200,S.speed+10),'Faster ( ] )'),
 mk('A−',()=>S.size=Math.max(18,S.size-4),'Smaller text'),mk('A+',()=>S.size=Math.min(72,S.size+4),'Bigger text'),
 mk('⇋',()=>S.mirror=!S.mirror,'Mirror (M)'),pb,mk('↺',()=>{sc.scrollTop=0},'Restart slide notes'),mk('✕',()=>toggle(false),'Close (T)'));
wrap.append(sc,guide,bar);pres.appendChild(wrap);
wrap.onmouseenter=()=>bar.style.opacity=1;wrap.onmouseleave=()=>bar.style.opacity=.25;
wrap.onclick=e=>e.stopPropagation();
const inner=document.createElement('div');sc.appendChild(inner);
function render(){
 sc.style.fontSize=S.size+'px';sc.style.transform=S.mirror?'scaleX(-1)':'none';
 lab.textContent=S.speed+' px/s';pb.textContent=S.paused?'▶':'⏸';
 inner.style.padding='38% 0 60%';
}
let lastSlide=-1,raf=0,lt=0,acc=0;
const cur=()=>{try{return typeof pi==='number'?pi:0}catch(e){return 0}};
function load(){
 let n='';try{n=(deck.slides[cur()].n||'').trim()}catch(e){}
 inner.textContent=n||'(no notes for this slide)';sc.scrollTop=0;acc=0;
}
function loop(t){
 if(!S.open){raf=0;return}
 if(cur()!==lastSlide){lastSlide=cur();load()}
 const dt=Math.min(.1,(t-lt)/1000||0);lt=t;
 if(!S.paused){acc+=S.speed*dt;const whole=Math.floor(acc);if(whole>0){sc.scrollTop+=whole;acc-=whole}}
 raf=requestAnimationFrame(loop);
}
function toggle(v){
 S.open=v===undefined?!S.open:v;wrap.style.display=S.open?'block':'none';
 if(S.open){lastSlide=-1;render();lt=performance.now();if(!raf)raf=requestAnimationFrame(loop)}
}
let was=false;
new MutationObserver(()=>{const on=pres.classList.contains('on');
 if(on&&!was&&S.auto)toggle(true);
 if(!on&&was)toggle(false);
 was=on}).observe(pres,{attributes:true,attributeFilter:['class']});
addEventListener('keydown',e=>{
 if(!pres.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;
 if(k==='t'||k==='T')toggle();
 else if(!S.open)return;
 else if(k==='[')S.speed=Math.max(10,S.speed-10);
 else if(k===']')S.speed=Math.min(200,S.speed+10);
 else if(k==='p'||k==='P')S.paused=!S.paused;
 else if(k==='m'||k==='M')S.mirror=!S.mirror;
 else return;
 render();
});
})();

/* SlideBeta add-on 9: "Fix my slide" (tiny text, fonts, alignment, contrast, overflow, snapping) */
(()=>{
const play=document.querySelector('#play');if(!play)return;
const btn=document.createElement('button');btn.className='btn';btn.id='sffix';btn.textContent='✨ Fix my slide';play.before(btn);
const pc=s=>{const m=String(s).match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[,\s/]+/).filter(Boolean).map(Number);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const rgb=c=>'rgb('+Math.round(c.r)+','+Math.round(c.g)+','+Math.round(c.b)+')';
function bgOf(el,sl){
 for(let n=el;n&&n!==sl.parentNode;n=n.parentNode){
  const cs=getComputedStyle(n);let c=pc(cs.backgroundColor);if(c&&c.a>=.5)return c;
  if(cs.backgroundImage&&cs.backgroundImage!=='none'){
   const cols=[...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(m=>pc(m[0])).filter(x=>x&&x.a>.3);
   if(cols.length)return{r:cols.reduce((a,x)=>a+x.r,0)/cols.length,g:cols.reduce((a,x)=>a+x.g,0)/cols.length,b:cols.reduce((a,x)=>a+x.b,0)/cols.length,a:1}}
  if(n===sl)break}
 return{r:255,g:255,b:255,a:1}}
const own=el=>[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
const fam=cs=>cs.fontFamily.split(',')[0].trim().replace(/["']/g,'');
const mostCommon=a=>{const m={};a.forEach(x=>m[x]=(m[x]||0)+1);let b=null,n=0;for(const k in m)if(m[k]>n){n=m[k];b=k}return b};
function run(){
 const sl=document.querySelector('#frame .slide');if(!sl){toast(['Open a slide first.']);return}
 const log=[];
 const texts=()=>[...sl.querySelectorAll('*')].filter(e=>own(e)&&!e.closest('.ftr')&&!e.closest('svg')&&!/^(SCRIPT|STYLE)$/.test(e.tagName));
 let T=texts();
 /* 1 tiny text */
 let n=0;T.forEach(e=>{const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<14){e.style.fontSize='14px';n++}});
 if(n)log.push('Raised '+n+' tiny text item'+(n>1?'s':'')+' to 14px');
 /* 2 fonts (heading vs body roles) */
 const isH=e=>/^(H1|H2|H3)$/.test(e.tagName)||e.classList.contains('big');
 const mono=e=>/^(CODE|PRE|KBD)$/.test(e.tagName)||/mono|courier|consol/i.test(getComputedStyle(e).fontFamily);
 n=0;[true,false].forEach(role=>{
  const g=T.filter(e=>isH(e)===role&&!mono(e));if(g.length<2)return;
  const dom=mostCommon(g.map(e=>fam(getComputedStyle(e))));
  const rep=g.find(e=>fam(getComputedStyle(e))===dom);const full=getComputedStyle(rep).fontFamily;
  g.forEach(e=>{if(fam(getComputedStyle(e))!==dom){e.style.fontFamily=full;n++}})});
 if(n)log.push('Unified fonts on '+n+' item'+(n>1?'s':''));
 /* 3 alignment (only explicit inline overrides that disagree with the majority) */
 const al=e=>{const a=getComputedStyle(e).textAlign;return a==='start'?'left':a==='end'?'right':a};
 const ag=T.filter(e=>/^(H1|H2|H3|P|LI)$/.test(e.tagName)&&!e.closest('td,th'));
 if(ag.length>2){const dom=mostCommon(ag.map(al));n=0;
  ag.forEach(e=>{if(e.style.textAlign&&al(e)!==dom){e.style.textAlign=dom;n++}});
  if(n)log.push('Aligned '+n+' text block'+(n>1?'s':'')+' to '+dom)}
 /* 4 contrast */
 n=0;T.forEach(e=>{
  const cs=getComputedStyle(e),bg=bgOf(e,sl);let fg=pc(cs.color);if(!fg)return;
  if(fg.a<1)fg={r:fg.r*fg.a+bg.r*(1-fg.a),g:fg.g*fg.a+bg.g*(1-fg.a),b:fg.b*fg.a+bg.b*(1-fg.a),a:1};
  const fs=parseFloat(cs.fontSize),bold=parseInt(cs.fontWeight)>=700,large=fs>=24||(fs>=18.66&&bold),need=large?3:4.5;
  if(ratio(fg,bg)>=need)return;
  const base=pc(getComputedStyle(sl).color),opts=[];if(base)opts.push(base);opts.push({r:255,g:255,b:255},{r:0,g:0,b:0});
  const best=opts.map(c=>({c,r:ratio(c,bg)})).sort((a,b)=>b.r-a.r);
  const pick=(best.find(x=>x.r>=need)||best[0]).c;e.style.color=rgb(pick);n++});
 if(n)log.push('Fixed low contrast on '+n+' item'+(n>1?'s':''));
 /* 5 overflow: shrink text until everything fits */
 const k=()=>sl.getBoundingClientRect().width/sl.offsetWidth;
 const over=()=>{const sr=sl.getBoundingClientRect(),kk=k();return texts().some(e=>{const r=e.getBoundingClientRect();return(r.bottom-sr.top)/kk>524||(r.right-sr.left)/kk>946})};
 if(over()){let it=0,changed=false;
  while(over()&&it<16){it++;let any=false;
   texts().forEach(e=>{const fs=parseFloat(getComputedStyle(e).fontSize),fl=isH(e)?24:14;if(fs>fl+.5){e.style.fontSize=Math.max(fl,fs*.94).toFixed(1)+'px';any=true}});
   if(!any)break;changed=true}
  log.push(over()?'Text still does not fit after shrinking to the minimum size. Split this slide in two':'Shrank text so everything fits on the slide')}
 /* 6 snap & clamp absolutely positioned text/image blocks */
 const abs=[...sl.querySelectorAll('*')].filter(e=>getComputedStyle(e).position==='absolute'&&/px$/.test(e.style.left||'')&&/px$/.test(e.style.top||'')&&(e.querySelector('img')||e.tagName==='IMG'||e.textContent.trim())&&!e.closest('.ftr'));
 if(abs.length){n=0;
  abs.forEach(e=>{let l=parseFloat(e.style.left),t=parseFloat(e.style.top),w=e.offsetWidth,h=e.offsetHeight;
   const nl=Math.max(0,Math.min(l,960-w)),nt=Math.max(0,Math.min(t,540-h));
   if(Math.abs(nl-l)>.5||Math.abs(nt-t)>.5){e.style.left=nl+'px';e.style.top=nt+'px';n++}});
  ['left','top'].forEach(p=>{
   const s=abs.map(e=>({e,v:parseFloat(e.style[p])})).sort((a,b)=>a.v-b.v);let i=0;
   while(i<s.length){let j=i;while(j+1<s.length&&s[j+1].v-s[j].v<=8)j++;
    if(j>i){const m=Math.round(s[Math.floor((i+j)/2)].v);for(let x=i;x<=j;x++)if(Math.abs(s[x].v-m)>.5){s[x].e.style[p]=m+'px';n++}}i=j+1}});
  if(n)log.push('Snapped / kept '+n+' positioned block'+(n>1?'s':'')+' aligned and inside the slide')}
 /* dense text tip */
 const words=T.reduce((a,e)=>a+(e.textContent.trim().split(/\s+/).length),0);
 if(words>130)log.push('Heads up: '+words+' words on one slide is dense. Consider splitting it');
 if(log.some(x=>!/^Heads up/.test(x)))try{commit()}catch(e){}
 toast(log.length?log:['Nothing to fix. This slide looks good ✓'],log.some(x=>!/^Heads up|Text still/.test(x)));
}
function toast(lines,undoable){
 document.querySelector('#sffixtoast')?.remove();
 const d=document.createElement('div');d.id='sffixtoast';
 d.style.cssText='position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:2147483000;max-width:92vw;width:380px;background:#12151d;color:#e8ecf3;font:13px/1.45 system-ui;border:1px solid #2b3345;border-radius:12px;padding:12px 14px;box-shadow:0 12px 40px #000a';
 d.innerHTML='<b>✨ Fix my slide</b><ul style="margin:6px 0 0;padding-left:18px">'+lines.map(l=>'<li>'+l.replace(/</g,'&lt;')+'</li>').join('')+'</ul>'+(undoable?'<div style="margin-top:8px;color:#9aa4b2">Not happy? Use Undo.</div>':'');
 d.onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),9000);
}
btn.onclick=run;
})();
;
/* JS#091 (L16224-16306) */
/* SlideBeta add-on 10: Slide from one sentence (auto-picks big number, cards, bars, line, donut, versus, before/after) */
const SFS=(()=>{
const E=' contenteditable="true"',esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const MUL={k:1e3,m:1e6,mn:1e6,b:1e9,bn:1e9,cr:1e7,lakh:1e5};
const UP=/\b(grew|grow|grows|growth|rose|rise|rises|up|increase[ds]?|jump(?:ed)?|climb(?:ed)?|surge[ds]?|gain(?:ed)?|higher|improv\w+|boost\w*)\b/i,DN=/\b(fell|fall|falls|drop(?:ped)?|down|decrease[ds]?|declin\w+|shrank|shrink\w*|lost|lower|cut|reduc\w+)\b/i;
const TIME=/^(q[1-4]|fy\s?\d+|jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*|mon\w*|tue\w*|wed\w*|thu\w*|fri\w*|sat\w*|sun\w*|(?:week|wk|day|year|month|w|d)\s?\d+|(?:19|20)\d\d)\b/i;
const PAL=['var(--ac,#6366f1)','var(--ac2,#f59e0b)','#22c55e','#ef4444','#a855f7','#14b8a6'];
function parse(t){
 const re=/([$₹€£]\s?)?(\d+(?:,\d{3})*(?:\.\d+)?)\s?(%|percent|lakh|cr|bn|mn|k|m|b|x)?(?![a-z])/gi,ns=[];let m;
 while((m=re.exec(t))){const unit=(m[3]||'').toLowerCase();
  if(/^(19|20)\d\d$/.test(m[2])&&!m[1]&&!unit)continue;
  if(/^q$/i.test(t[m.index-1]||'')&&!m[1]&&!unit)continue; /* Q3 */
  if(/^\s?(?:week|wk|day|w|d)\s?$/i.test(t.slice(Math.max(0,m.index-5),m.index))&&!m[1]&&!unit)continue;
  const pct=unit==='%'||unit==='percent',raw=(m[1]?m[1].trim():'')+m[2]+(pct?'%':m[3]?m[3].replace(/^(bn|mn)$/i,x=>x[0].toUpperCase()).replace(/^[kmb]$/i,x=>x==='k'||x==='K'?'k':x.toUpperCase()):'');
  ns.push({raw,v:parseFloat(m[2].replace(/,/g,''))*(MUL[unit]||1),pct,cur:!!m[1],i:m.index,end:m.index+m[0].length})}
 return ns}
const clean=s=>s.replace(/^[\s,;:.\-–—()]+|[\s,;:.\-–—()]+$/g,'').replace(/^(?:and|then|while|but|with|plus|at|by|to|of|is|was|were|reached|hit|vs\.?|versus)\s+/i,'').replace(/\s+(?:and|at|by|to|of|is|was|were|grew|rose|fell|dropped|reached|hit)$/i,'').trim();
const cap=s=>s&&!/^[a-z]+[A-Z]/.test(s)&&!/^[A-Z]{2}/.test(s)?s[0].toUpperCase()+s.slice(1):s;
function labels(t,ns){return ns.map((n,k)=>{const prev=k?ns[k-1].end:0;let l=clean(t.slice(prev,n.i));
 if(!l||l.length>34){const nx=k+1<ns.length?ns[k+1].i:t.length;const a=clean(t.slice(n.end,nx));if(a&&a.length<=34)l=a}
 if(l.length>34)l=l.split(/\s+/).slice(-3).join(' ');return cap(l)})}
const fmt=v=>v>=1e9?+(v/1e9).toFixed(1)+'B':v>=1e6?+(v/1e6).toFixed(1)+'M':v>=1e3?+(v/1e3).toFixed(1)+'k':+v.toFixed(1)+'';
const ARR=up=>`<svg width="84" height="84" viewBox="0 0 100 100" style="flex:none" role="img" aria-label="${up?'Up':'Down'}"><circle cx="50" cy="50" r="46" fill="${up?'#22c55e':'#ef4444'}" opacity=".18"/><path d="${up?'M50 74V28M30 46l20-20 20 20':'M50 26v46M30 54l20 20 20-20'}" stroke="${up?'#22c55e':'#ef4444'}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const title=t=>esc(cap(t.length>64?t.slice(0,61).replace(/\s+\S*$/,'')+'…':t.replace(/[.!]$/,'')));
const wrap=(t,body)=>`<div class="s"><h2${E}>${title(t)}</h2>${body}</div>`;
function bars(it,alt){const mx=Math.max(...it.map(x=>x.v),1),W=560,H=250,bw=Math.min(96,W/it.length-26),g=(W-bw*it.length)/(it.length+1);
 return `<svg viewBox="0 0 ${W} ${H+52}" style="width:100%;max-height:330px" role="img" aria-label="${esc(alt)}">${it.map((x,i)=>{const h=Math.max(6,x.v/mx*H),X=g+i*(bw+g);
 return `<rect x="${X}" y="${H-h+22}" width="${bw}" height="${h}" rx="9" fill="${x.c||PAL[0]}" opacity="${x.c?1:.5+.5*(i+1)/it.length}"/><text x="${X+bw/2}" y="${H-h+14}" text-anchor="middle" font-size="19" font-weight="700" fill="currentColor">${esc(x.raw)}</text><text x="${X+bw/2}" y="${H+44}" text-anchor="middle" font-size="15" fill="currentColor" opacity=".75">${esc(x.lab.slice(0,14))}</text>`}).join('')}<line x1="0" x2="${W}" y1="${H+22}" y2="${H+22}" stroke="currentColor" opacity=".25"/></svg>`}
function line(it,alt){const W=560,H=230,mx=Math.max(...it.map(x=>x.v)),mn=Math.min(0,...it.map(x=>x.v)),px=i=>40+i*(W-80)/(it.length-1),py=v=>H-(v-mn)/((mx-mn)||1)*(H-40)+8;
 const pts=it.map((x,i)=>px(i)+','+py(x.v)).join(' ');
 return `<svg viewBox="0 0 ${W} ${H+50}" style="width:100%;max-height:330px" role="img" aria-label="${esc(alt)}"><polyline points="${40+','+(H+8)+' '+pts+' '+px(it.length-1)+','+(H+8)}" fill="var(--ac,#6366f1)" opacity=".14"/><polyline points="${pts}" fill="none" stroke="var(--ac,#6366f1)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${it.map((x,i)=>`<circle cx="${px(i)}" cy="${py(x.v)}" r="7" fill="var(--ac,#6366f1)"/><text x="${px(i)}" y="${py(x.v)-14}" text-anchor="middle" font-size="18" font-weight="700" fill="currentColor">${esc(x.raw)}</text><text x="${px(i)}" y="${H+38}" text-anchor="middle" font-size="15" fill="currentColor" opacity=".75">${esc(x.lab.slice(0,10))}</text>`).join('')}</svg>`}
function donut(it,alt){const tot=it.reduce((a,x)=>a+x.v,0)||1,R=70,C=2*Math.PI*R;let off=0;
 const arcs=it.map((x,i)=>{const d=x.v/tot*C,s=`<circle r="${R}" cx="100" cy="100" fill="none" stroke="${PAL[i%6]}" stroke-width="34" stroke-dasharray="${d} ${C-d}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"/>`;off+=d;return s}).join('');
 return `<div style="display:flex;align-items:center;gap:36px;flex:1;justify-content:center"><svg viewBox="0 0 200 200" style="width:280px;flex:none" role="img" aria-label="${esc(alt)}">${arcs}</svg><div style="display:flex;flex-direction:column;gap:12px;font-size:24px">${it.map((x,i)=>`<div style="display:flex;align-items:center;gap:12px"><span style="width:18px;height:18px;border-radius:5px;background:${PAL[i%6]};flex:none"></span><b>${esc(x.raw)}</b><span${E} style="opacity:.8">${esc(x.lab)}</span></div>`).join('')}</div></div>`}
function pick(t,ns,lb){
 if(!ns.length)return'statement';
 if(/\bvs\.?\b|\bversus\b|\bcompared (?:to|with)\b/i.test(t)&&ns.length===2)return'versus';
 if(ns.length===2&&/\bfrom\b/i.test(t)&&/\bto\b/i.test(t.slice(ns[0].end)))return'change';
 if(ns.length===1)return'big';
 if(lb.length>=3&&lb.every(l=>TIME.test(l)))return'line';
 if(ns.every(n=>n.pct)&&ns.length<=5&&Math.abs(ns.reduce((a,n)=>a+n.v,0)-100)<=5)return'donut';
 if(ns.length<=4&&!ns.every(n=>n.pct===ns[0].pct&&n.cur===ns[0].cur))return'cards';
 if(ns.length<=3)return'cards';
 return'bars'}
function build(text,force){
 const t=text.trim().replace(/\s+/g,' ');if(!t)return null;
 const ns=parse(t).slice(0,8),lb=labels(t,ns),up=!(DN.test(t)&&!UP.test(t));let k=force&&force!=='auto'?force:pick(t,ns,lb);
 const need={big:1,versus:2,change:2,cards:2,bars:2,line:2,donut:2};if(need[k]&&ns.length<need[k]){if(k!=='big'||!ns.length)k=ns.length?'big':'statement'}
 const blank=lb.filter(x=>!x).length,it=ns.map((n,i)=>({...n,lab:blank>=lb.length/2?String(i+1):(lb[i]||String(i+1))}));
 if(k==='statement')return{k,name:'Statement',h:`<div class="s" style="justify-content:center"><h2${E} style="font-size:54px;line-height:1.2;max-width:820px">${esc(cap(t))}</h2></div>`};
 if(k==='big'){const n=ns[0],head=clean(t.slice(0,n.i))||t,after=clean(t.slice(n.end));
  const ch=n.pct?bars([{v:100,raw:'Before',lab:'Before'},{v:up?100+n.v:Math.max(2,100-n.v),raw:(up?'+':'−')+n.raw,lab:'Now',c:up?'#22c55e':'#ef4444'}],'Before and after'):'';
  return{k,name:'Big number',h:wrap(t,`<div style="display:flex;align-items:center;gap:36px;flex:1"><div style="flex:1;display:flex;align-items:center;gap:22px">${n.pct?ARR(up):''}<div><div class="big"${E} style="font-size:104px;line-height:1">${esc(n.raw)}</div><p${E}>${esc(cap(after||head))}</p></div></div>${ch?`<div style="flex:1">${ch}</div>`:''}</div>`)}}
 if(k==='change'){const [a,b]=it,d=b.v-a.v,p=a.v?Math.round(d/a.v*1000)/10:0,u=d>=0;
  return{k,name:'Before → after',h:wrap(clean(t.slice(0,a.i).replace(/\bfrom\s*$/i,''))||t,`<div style="display:flex;align-items:center;justify-content:center;gap:28px;flex:1"><div class="card" style="text-align:center"><div class="big"${E}>${esc(a.raw)}</div><p${E}>Before</p></div>${ARR(u)}<div class="card" style="text-align:center"><div class="big"${E}>${esc(b.raw)}</div><p${E}>Now</p></div></div><p${E} style="text-align:center;font-size:28px;margin:0"><b style="color:${u?'#22c55e':'#ef4444'}">${u?'+':'−'}${Math.abs(p)}%</b> change</p>`)}}
 if(k==='versus'){const [a,b]=it;return{k,name:'Versus',h:wrap(t,`<div style="display:flex;align-items:center;gap:20px;flex:1"><div class="card" style="flex:1;text-align:center"><div class="big"${E}>${esc(a.raw)}</div><p${E}>${esc(a.lab)}</p></div><b style="font-size:34px;opacity:.6">VS</b><div class="card" style="flex:1;text-align:center"><div class="big"${E}>${esc(b.raw)}</div><p${E}>${esc(b.lab)}</p></div></div>`)}}
 if(k==='cards')return{k,name:'Stat cards',h:wrap(t,`<div class="cols" style="grid-template-columns:repeat(${Math.min(it.length,4)},1fr);gap:24px">${it.slice(0,4).map(x=>`<div class="card"><div class="big"${E}>${esc(x.raw)}</div><p${E}>${esc(x.lab)}</p></div>`).join('')}</div>`)};
 const alt=it.map(x=>x.lab+' '+x.raw).join(', ');
 if(k==='line')return{k,name:'Line chart',h:wrap(t,`<div style="flex:1;display:flex;align-items:center">${line(it,alt)}</div>`)};
 if(k==='donut')return{k,name:'Donut chart',h:wrap(t,donut(it,alt))};
 return{k:'bars',name:'Bar chart',h:wrap(t,`<div style="flex:1;display:flex;align-items:center">${bars(it,alt)}</div>`)}}
return{build,parse}})();
(()=>{
const play=document.querySelector('#play');if(!play)return;
const btn=document.createElement('button');btn.className='btn';btn.id='sfsent';btn.textContent='⚡ From a sentence';btn.title='Type one sentence, get a finished slide';play.before(btn);
const dlg=document.createElement('dialog');dlg.style.cssText='border:1px solid #2b3345;border-radius:14px;background:#12151d;color:#e8ecf3;padding:18px;width:min(480px,94vw);font:14px system-ui';
const KS=[['auto','Auto'],['big','Big number'],['cards','Cards'],['bars','Bars'],['line','Line'],['donut','Donut'],['versus','Versus'],['change','Before → after'],['statement','Statement']];
dlg.innerHTML='<b style="font-size:16px">⚡ Slide from one sentence</b><p style="opacity:.7;margin:6px 0 10px;font-size:12px">Try “Q3 sales grew 24%”, “Q1 $2M, Q2 $3M, Q3 $5M”, “Mobile 55%, desktop 45%” or “Revenue grew from $2M to $3.1M”.</p><input id="sfnsi" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #2b3345;background:#0b0d13;color:inherit;font:inherit" placeholder="Type a sentence…"><div id="sfnsk" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0"></div><div id="sfsp" style="width:384px;max-width:100%;height:216px;overflow:hidden;border-radius:8px;border:1px solid #2b3345;position:relative;margin:auto"></div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn" id="sfsx">Cancel</button><button class="btn p" id="sfnsg">Insert slide</button></div>';
document.body.appendChild(dlg);
const inp=dlg.querySelector('#sfnsi'),kb=dlg.querySelector('#sfnsk'),pv=dlg.querySelector('#sfsp');let kind='auto',res=null;
KS.forEach(([k,l])=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.dataset.k=k;b.style.cssText='padding:3px 9px;font-size:12px';b.onclick=()=>{kind=k;upd()};kb.appendChild(b)});
function upd(){res=SFS.build(inp.value,kind);
 kb.querySelectorAll('button').forEach(b=>{const on=b.dataset.k===kind;b.style.outline=on?'2px solid var(--ac,#4dd0e1)':'none'});
 pv.innerHTML=res?`<div style="width:${SFW}px;height:${SFH}px;transform:scale(${pv.clientWidth/SFW||.4});transform-origin:0 0;position:absolute;left:0;top:0;pointer-events:none"><div class="slide" data-th="${deck.theme}">${res.h.replace(/ contenteditable="true"/g,'')}</div></div>`:'<div style="padding:90px 0;text-align:center;opacity:.5;font-size:12px">Preview appears here</div>';
 dlg.querySelector('#sfnsg').disabled=!res}
function make(){upd();if(!res)return;deck.slides.splice(cur+1,0,{h:res.h});dlg.close();inp.value='';kind='auto';go(cur+1);render();const s=document.querySelector('#stat');if(s)s.textContent='Added a "'+res.name+'" slide from your sentence'}
btn.onclick=()=>{dlg.showModal();inp.focus();upd()};
inp.addEventListener('input',()=>{kind='auto';upd()});
dlg.querySelector('#sfsx').onclick=()=>dlg.close();dlg.querySelector('#sfnsg').onclick=make;
inp.addEventListener('keydown',e=>{if(e.key==='Enter')make()});
})();
;
/* JS#092 (L16308-16379) */
/* SlideBeta add-on 11: Brand kit lock (logo, colours, fonts follow every template, chart and diagram) */
const SFB=(()=>{
const HEX=/^#[0-9a-f]{6}$/i,FONT=/^[A-Za-z0-9][A-Za-z0-9 \-]{0,40}$/,KEEP=/^(22c55e|ef4444)$/i;
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const toHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
function hsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return[h,s,l]}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const ratio=(a,b)=>{const x=lum(hexRgb(a)),y=lum(hexRgb(b));return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function css(b){if(!b||!b.on)return'';const v=[];
 if(HEX.test(b.ac))v.push('--ac:'+b.ac);if(HEX.test(b.ac2))v.push('--ac2:'+b.ac2);
 if(b.lockBg){if(HEX.test(b.bg))v.push('--bg:'+b.bg);if(HEX.test(b.fg))v.push('--fg:'+b.fg,'--cd:'+b.fg+'18')}
 let r=v.length?'body .slide,body .slide[data-th]{'+v.join(';')+'}\n':'';
 if(FONT.test(b.bf||''))r+='body .slide{font-family:"'+b.bf+'","Segoe UI",sans-serif}\n';
 if(FONT.test(b.hf||''))r+='body .slide h1,body .slide h2,body .slide h3,body .slide .big{font-family:"'+b.hf+'","Segoe UI",sans-serif}\n';
 return r}
function recolor(html,b){let n=0;const A=hexRgb(b.ac),B=hexRgb(b.ac2);
 const out=html.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi,(m,x)=>{if(x.length===3)x=x.replace(/./g,c=>c+c);if(KEEP.test(x))return m;const c=hexRgb('#'+x),[,s,l]=hsl(c);if(s<.35||l<.25||l>.85)return m;n++;return dist(c,A)<=dist(c,B)?'var(--ac)':'var(--ac2)'});
 return{out,n}}
function clean(b){if(!b||typeof b!=='object')return null;const o={on:!!b.on,lockBg:!!b.lockBg,ac:HEX.test(b.ac)?b.ac:'#4dd0e1',ac2:HEX.test(b.ac2)?b.ac2:'#7c9cff',bg:HEX.test(b.bg)?b.bg:'#0b1f33',fg:HEX.test(b.fg)?b.fg:'#ffffff',hf:FONT.test(b.hf||'')?b.hf:'',bf:FONT.test(b.bf||'')?b.bf:''};
 const L=b.logo;if(L&&/^data:image\/(png|jpe?g|gif|webp);base64,[\w+\/=]+$/i.test(L.src||''))o.logo={src:L.src,pos:/^(tl|tr|bl|br)$/.test(L.pos)?L.pos:'tr',w:Math.max(30,Math.min(300,+L.w||110))};return o}
function palette(px){const m={};
 for(let i=0;i<px.length;i+=4){if(px[i+3]<200)continue;const c=[px[i],px[i+1],px[i+2]],[,s,l]=hsl(c);if(s<.3||l<.15||l>.88)continue;const k=(c[0]>>4)+','+(c[1]>>4)+','+(c[2]>>4),o=m[k]||(m[k]={n:0,r:0,g:0,b:0});o.n++;o.r+=c[0];o.g+=c[1];o.b+=c[2]}
 const L=Object.values(m).sort((a,b)=>b.n-a.n).map(o=>[o.r/o.n,o.g/o.n,o.b/o.n]);if(!L.length)return null;
 const a=L[0],b=L.find(c=>dist(c,a)>110)||a.map(v=>v+(255-v)*.4);return[toHex(a),toHex(b)]}
return{css,recolor,clean,palette,ratio,HEX,FONT}})();
(()=>{
const $=s=>document.querySelector(s),play=$('#play');if(!play)return;
const say=t=>{const s=$('#stat');if(s)s.textContent=t};
const btn=document.createElement('button');btn.className='btn';btn.id='sfbk';play.before(btn);
let sty=document.getElementById('sfbrand');if(!sty){sty=document.createElement('style');sty.id='sfbrand';document.head.appendChild(sty)}
const B=()=>deck.brand||(deck.brand=SFB.clean({ac:getComputedStyle(document.body).getPropertyValue('--ac').trim()}));
function apply(){deck.brand=SFB.clean(deck.brand);sty.textContent=SFB.css(deck.brand);btn.textContent='🎨 Brand kit'+(deck.brand&&deck.brand.on?' 🔒':'')}
const _r=render;render=function(){apply();_r()};apply();
const th=$('#theme');if(th)th.addEventListener('change',()=>setTimeout(()=>{if(deck.brand&&deck.brand.on)say('Brand kit is on: accent colours and fonts stay on brand'),0}));
const d=document.createElement('dialog');d.style.cssText='border:1px solid #2b3345;border-radius:14px;background:#12151d;color:#e8ecf3;padding:16px;width:min(480px,94vw);font:14px system-ui;max-height:90vh;overflow:auto';
const row='display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap',inp='padding:6px;border-radius:8px;border:1px solid #2b3345;background:#0b0d13;color:inherit;font:inherit';
d.innerHTML=`<b style="font-size:16px">🎨 Brand kit</b><p style="opacity:.7;margin:6px 0;font-size:12px">Set your logo, colours and fonts once. Every template, chart and diagram then follows them, and a theme change cannot knock them off brand.</p>
<label style="${row}"><input type="checkbox" id="bkon"> <b>Brand kit on (lock)</b></label>
<div style="${row}"><input type="file" id="bkf" accept="image/*" style="max-width:190px"><select id="bkc" style="${inp}"><option value="tr">Top right</option><option value="tl">Top left</option><option value="br">Bottom right</option><option value="bl">Bottom left</option></select><span id="bkp"></span></div>
<div style="${row}">Logo size <input type="range" id="bkw" min="40" max="240" value="110"><button class="btn" id="bkl">Colours from logo</button></div>
<div style="${row}">Main <input type="color" id="bka"> Second <input type="color" id="bka2"></div>
<label style="${row}"><input type="checkbox" id="bkbg"> Also lock background and text</label>
<div style="${row}">Background <input type="color" id="bkb"> Text <input type="color" id="bkt"> <small id="bkr" style="opacity:.8"></small></div>
<div style="${row}">Headings <input id="bkh" list="bkfl" placeholder="Font name" style="${inp};width:140px"> Body <input id="bkbf" list="bkfl" placeholder="Font name" style="${inp};width:140px"></div>
<datalist id="bkfl">${['Trebuchet MS','Segoe UI','Arial','Verdana','Georgia','Times New Roman','Palatino Linotype','Tahoma','Courier New','Calibri','Cambria'].map(f=>'<option value="'+f+'">').join('')}</datalist>
<div style="${row}"><button class="btn" id="bks">Save as my kit</button><button class="btn" id="bkld">Load my saved kit</button><button class="btn" id="bkrc">Recolor off-brand shapes</button></div>
<p style="font-size:11px;opacity:.65;margin:4px 0">Recolor swaps bright hard-coded colours on every slide for your two brand colours (green/red status arrows stay). Undo reverts it. Fonts must be installed on the viewing device.</p>
<div style="text-align:right"><button class="btn p" id="bkx">Done</button></div>`;
document.body.appendChild(d);
const g=s=>d.querySelector(s);
function fill(){const b=B();g('#bkon').checked=b.on;g('#bka').value=b.ac;g('#bka2').value=b.ac2;g('#bkbg').checked=b.lockBg;g('#bkb').value=b.bg;g('#bkt').value=b.fg;g('#bkh').value=b.hf;g('#bkbf').value=b.bf;
 const L=b.logo;g('#bkc').value=L?L.pos:'tr';g('#bkw').value=L?L.w:110;g('#bkp').innerHTML=L?'<img src="'+L.src+'" alt="Logo" style="max-height:34px;max-width:90px;vertical-align:middle">':'<small style="opacity:.6">No logo</small>';
 g('#bkr').textContent=b.lockBg?(SFB.ratio(b.bg,b.fg)>=4.5?'Contrast OK':'⚠ Low contrast'):''}
function logo(){const b=deck.brand;if(b&&b.on&&b.logo)deck.logo={src:b.logo.src,pos:b.logo.pos,w:b.logo.w,first:(deck.logo&&deck.logo.first)||false}}
function read(live){const b=B();b.on=g('#bkon').checked;b.ac=g('#bka').value;b.ac2=g('#bka2').value;b.lockBg=g('#bkbg').checked;b.bg=g('#bkb').value;b.fg=g('#bkt').value;b.hf=g('#bkh').value.trim();b.bf=g('#bkbf').value.trim();
 if(b.logo){b.logo.pos=g('#bkc').value;b.logo.w=+g('#bkw').value}apply();logo();g('#bkr').textContent=b.lockBg?(SFB.ratio(b.bg,b.fg)>=4.5?'Contrast OK':'⚠ Low contrast'):'';
 clearTimeout(read.t);read.t=setTimeout(()=>{try{render()}catch(e){}},live?250:0)}
['#bkon','#bka','#bka2','#bkbg','#bkb','#bkt','#bkh','#bkbf','#bkc','#bkw'].forEach(s=>{g(s).addEventListener('input',()=>read(1));g(s).addEventListener('change',()=>read(1))});
g('#bkf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onerror=()=>alert('That file could not be read as an image.');
 im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  let u=c.toDataURL('image/png');if(u.length>400000)u=c.toDataURL('image/webp',.85);if(u.length>500000){alert('That logo is too detailed. Try a simpler or smaller image.');return}
  const b=B();b.logo={src:u,pos:g('#bkc').value,w:+g('#bkw').value};b.on=true;fill();read(0)};im.src=r.result};r.readAsDataURL(f)};
g('#bkl').onclick=()=>{const b=B();if(!b.logo){alert('Choose a logo first.');return}const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(im,0,0,48,48);const p=SFB.palette(x.getImageData(0,0,48,48).data);if(!p){alert('No strong colours found in that logo. Pick colours by hand.');return}b.ac=p[0];b.ac2=p[1];fill();read(0)}catch(e){alert('Could not read colours from that logo.')}};im.src=b.logo.src};
g('#bks').onclick=()=>{try{localStorage.setItem('slidebeta-brandkit',JSON.stringify(B()));say('Brand kit saved in this browser')}catch(e){alert('Not enough browser storage to save the kit (logo too big?).')}};
g('#bkld').onclick=()=>{try{const k=SFB.clean(JSON.parse(localStorage.getItem('slidebeta-brandkit')||'null'));if(!k)throw 0;k.on=true;deck.brand=k;fill();read(0);say('Loaded your saved brand kit')}catch(e){alert('No saved kit yet. Set one up and press "Save as my kit".')}};
g('#bkrc').onclick=()=>{const b=B();try{commit()}catch(e){}let n=0;deck.slides.forEach(s=>{const r=SFB.recolor(s.h,b);s.h=r.out;n+=r.n});if(n){b.on=true;fill();apply();render();say('Recolored '+n+' off-brand colour'+(n>1?'s':'')+' to your brand colours (Undo to revert)')}else say('No off-brand colours found')};
g('#bkx').onclick=()=>d.close();
btn.onclick=()=>{fill();d.showModal()};
})();
;
/* JS#093 (L16380-16446) */
/* SlideBeta add-on 12: Studio+ (accessibility, version history, hotspots, live data, collaboration, Q&A wall, video record, PWA files) */
(()=>{
const play=document.querySelector('#play');if(!play)return;
const q=s=>document.querySelector(s),T=m=>{try{toast([m])}catch(e){alert(m)}},E=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const st=document.createElement('style');st.textContent='#sfstudio{border:1px solid var(--ul);border-radius:12px;background:var(--ub);color:var(--uf);padding:14px;width:min(560px,94vw);max-height:88vh;overflow:auto}#sfstudio h4{margin:14px 0 4px}#sfstudio .r{display:flex;flex-wrap:wrap;gap:6px}#sfstudio button{padding:5px 10px;border-radius:8px;border:1px solid var(--ul);background:var(--ui);cursor:pointer}#sfstudio textarea,#sfstudio input[type=text]{width:100%;border:1px solid var(--ul);border-radius:8px;padding:6px;background:var(--ui)}#sfstudio small{opacity:.7}#sfstudio .o{font-size:12px;margin:4px 0}body.sfdys .slide,body.sfdys .slide *{font-family:"Comic Sans MS","OpenDyslexic",Verdana,sans-serif!important;letter-spacing:.04em;line-height:1.5}#sfqa{position:fixed;right:12px;top:12px;width:280px;max-height:60vh;overflow:auto;background:#000c;color:#fff;border-radius:12px;padding:10px;z-index:70;display:none;font:13px system-ui}#sfqa div{display:flex;gap:6px;margin:4px 0}#sfqa button{border:0;border-radius:6px;padding:0 6px}[data-goto]{cursor:pointer}';document.head.appendChild(st);
/* removed: duplicate, malformed colour-blind filters (15-value matrices) */
const b=document.createElement('button');b.className='btn';b.id='sfplus';b.textContent='🚀 Studio+';play.before(b);
const d=document.createElement('dialog');d.id='sfstudio';d.innerHTML='<div class="r"><b style="flex:1">Studio+</b><button id="sfstudiox">Close</button></div>'+
'<h4>Accessibility</h4><div class="r"><button id="a1">Check deck</button><button id="a2">Add alt text prompts</button><button id="a3">Dyslexia-friendly font</button></div><div class="r" style="margin-top:6px"><small>Colour-blind preview:</small><button data-cb="none">Off</button><button data-cb="p">Protan</button><button data-cb="d">Deutan</button><button data-cb="t">Tritan</button></div><div id="ao"></div>'+
'<h4>Version history</h4><div class="r"><button id="v1">Save version</button></div><div id="vo"></div>'+
'<h4>Interactive slides</h4><small>Hotspot = clickable box that jumps to a slide while presenting. Make several for a "choose your route" branch.</small><div class="r"><input type="text" id="h1" placeholder="Label, e.g. Pricing" style="flex:1"><input type="number" id="h2" min="1" placeholder="Go to slide" style="width:110px"><button id="h3">Add hotspot</button></div>'+
'<h4>Live data</h4><small>CSV URL (label,value). Text marked data-bind="Label" refreshes when you present. Use Bind selected to mark a block.</small><input type="text" id="stl1" placeholder="https://.../data.csv"><div class="r"><button id="stl2">Save URL</button><button id="stl3">Bind selected block</button><button id="stl4">Refresh now</button></div>'+
'<h4>Record</h4><div class="r"><button id="stm1">Record screen to video (WebM)</button><button id="stm2">Stop</button></div>'+
'<h4>Collaborate (no server)</h4><small>One person creates an invite, sends it, the other pastes it and sends back an answer.</small><textarea id="stc1" rows="3"></textarea><div class="r"><button id="stc2">Create invite</button><button id="stc3">Answer invite</button><button id="stc4">Finish connecting</button></div><small id="stc5"></small>'+
'<h4>Audience Q&A wall</h4><div class="r"><button id="q1">Show wall</button><button id="q2">Add question</button></div>'+
'<h4>Install as app</h4><div class="r"><button id="p1">Download PWA files</button></div><small>Host the 3 files together over https to install and work offline.</small>';document.body.appendChild(d);
b.onclick=()=>d.showModal();q('#sfstudiox').onclick=()=>d.close();
const $$=s=>d.querySelector(s);
/* accessibility */
const parse=h=>{const x=document.createElement('div');x.innerHTML=h;return x};
$$('#a1').onclick=()=>{try{commit()}catch(e){}const o=[];deck.slides.forEach((s,i)=>{const x=parse(s.h),n=i+1;x.querySelectorAll('img:not([alt]),img[alt=""]').forEach(()=>o.push('Slide '+n+': image has no alt text'));const tx=[...x.querySelectorAll('*')].filter(e=>[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim()));if(!x.querySelector('h1,h2,h3'))o.push('Slide '+n+': no heading (screen readers use it as the title)');x.querySelectorAll('[style*="font-size"]').forEach(e=>{const m=e.getAttribute('style').match(/font-size:\s*(\d+(\.\d+)?)px/);if(m&&+m[1]<14)o.push('Slide '+n+': text under 14px')});const ab=[...x.querySelectorAll('[style*="absolute"]')].filter(e=>/top:/.test(e.getAttribute('style'))&&/left:/.test(e.getAttribute('style')));const key=e=>{const s=e.getAttribute('style'),t=+(s.match(/top:\s*(-?[\d.]+)/)||[0,0])[1],l=+(s.match(/left:\s*(-?[\d.]+)/)||[0,0])[1];return t*1000+l},sorted=[...ab].sort((a,c)=>key(a)-key(c));if(ab.length>1&&ab.some((e,j)=>e!==sorted[j]))o.push('Slide '+n+': reading order differs from visual order')});$$('#ao').innerHTML=o.length?o.slice(0,30).map(m=>'<div class="o">⚠ '+E(m)+'</div>').join('')+(o.length>30?'<div class="o">…and '+(o.length-30)+' more</div>':''):'<div class="o">✓ No problems found. Also try Fix my slide for contrast.</div>'};
$$('#a2').onclick=()=>{try{commit()}catch(e){}let n=0;deck.slides.forEach(s=>{const x=parse(s.h);x.querySelectorAll('img:not([alt]),img[alt=""]').forEach(im=>{const a=prompt('Alt text for an image on slide '+(deck.slides.indexOf(s)+1)+' (blank = decorative):','');im.setAttribute('alt',a||'');if(a)n++});s.h=x.innerHTML});render();T(n+' alt texts added')};
$$('#a3').onclick=()=>{document.body.classList.toggle('sfdys');T(document.body.classList.contains('sfdys')?'Dyslexia-friendly font on':'Dyslexia-friendly font off')};
d.querySelectorAll('[data-cb]').forEach(x=>x.onclick=()=>{const v=x.dataset.cb;['#frame','#pres'].forEach(s=>{const e=q(s);if(e)e.style.filter=v==='none'?'':'url(#sfcb-'+v+')'})});
/* version history */
const VK='slidebeta-versions';const vl=()=>{try{return JSON.parse(localStorage.getItem(VK)||'[]')}catch(e){return[]}};
function vsave(l){while(l.length){try{localStorage.setItem(VK,JSON.stringify(l));return true}catch(e){l.pop()}}return false}
function vshow(){const l=vl();$$('#vo').innerHTML=l.map((v,i)=>'<div class="o">'+E(new Date(v.t).toLocaleString())+' · '+v.s.length+' slides <button data-vd="'+i+'">Compare</button> <button data-vr="'+i+'">Restore all</button></div>').join('')||'<small>No versions yet.</small>'+'<div id="vd"></div>'}
$$('#v1').onclick=()=>{try{commit()}catch(e){}const l=vl();l.unshift({t:Date.now(),s:deck.slides.map(s=>s.h)});if(vsave(l.slice(0,12)))T('Version saved');else T('Not enough browser storage');vshow()};
$$('#vo').onclick=e=>{const l=vl(),bd=e.target.dataset.vd,br=e.target.dataset.vr,bs=e.target.dataset.vs;if(bd!=null){const v=l[+bd];let h='<div id="vd">';const n=Math.max(v.s.length,deck.slides.length);for(let i=0;i<n;i++){const a=v.s[i],c=deck.slides[i]&&deck.slides[i].h,ta=a?parse(a).textContent.trim().slice(0,50):'',tc=c?parse(c).textContent.trim().slice(0,50):'';const same=a===c;h+='<div class="o" style="border-left:3px solid '+(same?'#8a8f98':a==null?'#22c55e':c==null?'#ef4444':'#f59e0b')+';padding-left:6px">Slide '+(i+1)+': '+(same?'unchanged':a==null?'added since':c==null?'deleted since':'changed')+'<br><small>then: '+E(ta||'—')+'<br>now: '+E(tc||'—')+'</small>'+(!same&&a?' <button data-vs="'+bd+'-'+i+'">Restore this slide</button>':'')+'</div>'}$$('#vo').insertAdjacentHTML('beforeend',h+'</div>')}
if(br!=null){try{commit()}catch(e){}deck.slides=vl()[+br].s.map(h=>({h}));cur=0;render();try{commit()}catch(e){}T('Restored (all slides)')}
if(bs){const[vi,si]=bs.split('-').map(Number),h=l[vi].s[si];try{commit()}catch(e){}if(deck.slides[si])deck.slides[si].h=h;else deck.slides.push({h});render();try{commit()}catch(e){}T('Slide '+(si+1)+' restored')}};
vshow();
/* hotspots */
$$('#h3').onclick=()=>{const n=+$$('#h2').value;if(!n||n>deck.slides.length){T('Enter a valid slide number');return}const sl=q('#frame .slide');if(!sl)return;const h=document.createElement('div');h.setAttribute('data-goto',n-1);h.setAttribute('contenteditable','true');h.style.cssText='position:absolute;left:30%;top:40%;width:40%;padding:14px;text-align:center;border:2px solid #fff;border-radius:12px;background:#2d5bffcc;color:#fff;font:600 22px system-ui;z-index:4';h.textContent=($$('#h1').value||'Go')+' →';sl.appendChild(h);commit();d.close();T('Hotspot added. Drag or edit it, click it in Present.')};
q('#pres').addEventListener('click',e=>{const g=e.target.closest('[data-goto]');if(!g)return;e.stopImmediatePropagation();e.preventDefault();pi=Math.max(0,Math.min(deck.slides.length-1,+g.dataset.goto));show();bind()},true);
/* live data */
const DK='slidebeta-dataurl';let url=localStorage.getItem(DK)||'';$$('#stl1').value=url;
async function bind(){if(!url)return;try{const r=await fetch(url,{cache:'no-store'}),t=await r.text(),m={};t.split(/\r?\n/).forEach(l=>{const c=l.split(',');if(c.length>1)m[c[0].trim()]=c.slice(1).join(',').trim()});document.querySelectorAll('#pres [data-bind],#frame [data-bind]').forEach(e=>{const v=m[e.dataset.bind];if(v!=null)e.textContent=v})}catch(e){}}
$$('#stl2').onclick=()=>{url=$$('#stl1').value.trim();try{localStorage.setItem(DK,url)}catch(e){}T('Data URL saved')};
$$('#stl3').onclick=()=>{const e=q('#frame .sel');if(!e){T('Click a text block first');return}const k=prompt('CSV label for this block (first column):',e.textContent.trim().slice(0,20));if(k){e.setAttribute('data-bind',k);commit();T('Bound to "'+k+'"')}};
$$('#stl4').onclick=()=>{bind();T('Refreshing')};
const _p=q('#play');_p.addEventListener('click',()=>setTimeout(bind,300));
/* record */
let mr,ch=[];$$('#stm1').onclick=async()=>{try{const s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});mr=new MediaRecorder(s);ch=[];mr.ondataavailable=e=>ch.push(e.data);mr.onstop=()=>{s.getTracks().forEach(t=>t.stop());const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(ch,{type:'video/webm'}));a.download=(deck.name||'presentation')+'.webm';a.click()};mr.start();d.close();T('Recording. Choose this tab, then present.')}catch(e){T('Recording was cancelled or is not allowed here')}};
$$('#stm2').onclick=()=>{if(mr&&mr.state!=='inactive')mr.stop()};
/* collaboration over WebRTC data channel */
let pc,dc,mute=0;const ice=()=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();pc.onicegatheringstatechange=()=>pc.iceGatheringState==='complete'&&r();setTimeout(r,2500)});
function chan(c){dc=c;c.onopen=()=>{$$('#stc5').textContent='Connected. Edits now sync live.';sync()};c.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.k==='deck'){mute=1;deck.slides=m.s.map(h=>({h}));if(cur>=deck.slides.length)cur=0;render();mute=0}else if(m.k==='cur'){const o=document.getElementById('sfcur')||Object.assign(document.body.appendChild(document.createElement('div')),{id:'sfcur'});o.style.cssText='position:fixed;left:'+m.x*innerWidth+'px;top:'+m.y*innerHeight+'px;width:12px;height:12px;border-radius:50%;background:#f43;z-index:80;pointer-events:none'}}catch(x){}}}
function sync(){if(dc&&dc.readyState==='open'&&!mute)dc.send(JSON.stringify({k:'deck',s:deck.slides.map(s=>s.h)}))}
let tt;const _sv=window.save;document.addEventListener('input',()=>{clearTimeout(tt);tt=setTimeout(sync,500)});document.addEventListener('mousemove',e=>{if(dc&&dc.readyState==='open')dc.send(JSON.stringify({k:'cur',x:e.clientX/innerWidth,y:e.clientY/innerHeight}))});
$$('#stc2').onclick=async()=>{pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});chan(pc.createDataChannel('sf'));await pc.setLocalDescription(await pc.createOffer());await ice();$$('#stc1').value=btoa(JSON.stringify(pc.localDescription));$$('#stc5').textContent='Send this invite, then paste their answer here and press Finish.'};
$$('#stc3').onclick=async()=>{try{pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.ondatachannel=e=>chan(e.channel);await pc.setRemoteDescription(JSON.parse(atob($$('#stc1').value.trim())));await pc.setLocalDescription(await pc.createAnswer());await ice();$$('#stc1').value=btoa(JSON.stringify(pc.localDescription));$$('#stc5').textContent='Send this answer back.'}catch(e){T('That invite could not be read')}};
$$('#stc4').onclick=async()=>{try{await pc.setRemoteDescription(JSON.parse(atob($$('#stc1').value.trim())))}catch(e){T('That answer could not be read')}};
/* Q&A wall (local; audience questions are typed in by the presenter or a helper) */
const qa=document.createElement('div');qa.id='sfqa';document.body.appendChild(qa);let Q=[];
function qr(){Q.sort((a,b)=>b.v-a.v);qa.innerHTML='<b>Questions</b>'+Q.map((x,i)=>'<div><button data-u="'+i+'">▲ '+x.v+'</button><span>'+E(x.t)+'</span></div>').join('')}
qa.onclick=e=>{const i=e.target.dataset.u;if(i!=null){Q[+i].v++;qr()}};
$$('#q1').onclick=()=>{qa.style.display=qa.style.display==='block'?'none':'block';qr();d.close()};
$$('#q2').onclick=()=>{const t=prompt('Question:');if(t){Q.push({t,v:0});qa.style.display='block';qr()}};
/* PWA files */
$$('#p1').onclick=()=>{const dl=(n,c,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:t}));a.download=n;a.click()};dl('manifest.webmanifest',JSON.stringify({name:'SlideBeta',short_name:'SlideBeta',start_url:'./index.html',display:'standalone',background_color:'#0f121a',theme_color:'#2d5bff',icons:[{src:'icon.svg',sizes:'any',type:'image/svg+xml'}]}),'application/json');dl('sw.js',"const C='sf-v1';self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./icon.svg'])));self.skipWaiting()});self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const k=n.clone();caches.open(C).then(c=>c.put(e.request,k));return n}).catch(()=>caches.match('./index.html'))))});",'text/javascript');dl('icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2d5bff"/><path d="M18 20h28v6H18zM18 30h20v6H18zM18 40h28v6H18z" fill="#fff"/></svg>','image/svg+xml');T('Rename this page to index.html and host all 4 files over https')};
if(location.protocol==='https:'&&'serviceWorker'in navigator){fetch('sw.js',{method:'HEAD'}).then(r=>{if(r.ok){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.appendChild(l);navigator.serviceWorker.register('sw.js')}}).catch(()=>{})}
})();
;
/* JS#094 (L16447-16487) */
/* SlideBeta add-on 13: Reflow to 9:16 / 1:1 / 4:5 (PNG + video export), mini calculator block */
(()=>{
const d=document.querySelector('#sfstudio');if(!d)return;
const T=m=>{try{toast([m])}catch(e){alert(m)}};
const sec=document.createElement('div');sec.innerHTML='<h4>Reflow &amp; video export</h4><small>Rebuilds slides for Reels/Shorts (9:16), Square (1:1) or Portrait (4:5): content stacks in a column and shrinks to fit. Your 16:9 deck is not changed.</small><div class="r" style="margin-top:6px"><select id="rf1"><option value="540x960">9:16 Reels / Shorts</option><option value="720x720">1:1 Square</option><option value="576x720">4:5 Portrait</option><option value="960x540">16:9 Widescreen</option></select><input type="number" id="rf2" value="4" min="1" max="30" style="width:70px" title="Seconds per slide"><small>sec/slide</small></div><div class="r" style="margin-top:6px"><button id="rf3">This slide → PNG</button><button id="rf4">All slides → video (WebM)</button></div><small id="rf5"></small><h4>Mini-app</h4><div class="r"><button id="ca1">Add growth calculator</button></div><small>Works while presenting (type in the two boxes).</small>';
const anchor=[...d.querySelectorAll('h4')].find(h=>/Install/.test(h.textContent));d.insertBefore(sec,anchor);
const $$=s=>d.querySelector(s);
async function tile(h,th,W,H){
 const cs=getComputedStyle(document.body),v=['--bg','--fg','--ac','--ac2','--cd'].map(k=>k+':'+cs.getPropertyValue(k)).join(';');
 const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=plain(h);
 const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:'+W+'px;height:'+H+'px';host.appendChild(el);document.body.appendChild(host);
 {const c=getComputedStyle(el);var vars=['--bg','--fg','--ac','--ac2','--cd'].map(k=>k+':'+c.getPropertyValue(k)).join(';')}
 const wide=W>=H*1.5;
 el.setAttribute('style',vars+';width:'+W+'px;height:'+H+'px;position:relative;overflow:hidden');
 if(!wide){
  el.querySelectorAll('.s').forEach(s=>{s.style.cssText+=';width:100%;height:100%;box-sizing:border-box;padding:36px 32px;flex-direction:column;align-items:stretch;justify-content:center;gap:16px'});
  el.querySelectorAll('.fx').forEach(f=>{f.style.position='relative';f.style.left=f.style.top=f.style.right=f.style.bottom='auto';f.style.width='100%';f.style.height=f.style.height&&/%/.test(f.style.height)?'auto':f.style.height;f.style.transform='none';f.style.maxWidth='100%'});
  el.querySelectorAll('.s>div[style*="flex-direction:row"],.s>div[style*="flex-direction: row"]').forEach(r=>r.style.flexDirection='column');
  el.querySelectorAll('.s [style*="max-width"]').forEach(x=>x.style.maxWidth='100%');
  el.querySelectorAll('img,video').forEach(i=>{i.style.maxWidth='100%';i.style.height='auto'});
  el.querySelectorAll('.s *').forEach(x=>{const fs=parseFloat(getComputedStyle(x).fontSize);if(fs>64)x.style.fontSize='64px'});
  const s=el.querySelector('.s');if(s){let z=1;for(let i=0;i<12&&(s.scrollHeight>H+2||s.scrollWidth>W+2);i++){z*=.9;s.style.zoom=z}}
 }else el.style.transform='none';
 const css=[...document.styleSheets].map(s=>{try{return[...s.cssRules].map(r=>r.cssText).join('\n')}catch(e){return''}}).join('\n');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W*2+'" height="'+H*2+'" viewBox="0 0 '+W+' '+H+'"><foreignObject width="'+W+'" height="'+H+'"><style xmlns="http://www.w3.org/1999/xhtml"><![CDATA['+css+']]></style>'+new XMLSerializer().serializeToString(el)+'</foreignObject></svg>';
 host.remove();
 const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});return img}
const dims=()=>$$('#rf1').value.split('x').map(Number);
$$('#rf3').onclick=async()=>{try{commit()}catch(e){}const[W,H]=dims();try{const s=deck.slides[cur],im=await tile(s.h,s.th,W,H),c=document.createElement('canvas');c.width=W*2;c.height=H*2;c.getContext('2d').drawImage(im,0,0,W*2,H*2);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='slide-'+(cur+1)+'-'+W+'x'+H+'.png';a.click()})}catch(e){T('Could not render this slide')}};
$$('#rf4').onclick=async()=>{try{commit()}catch(e){}const[W,H]=dims(),sec=+$$('#rf2').value||4,st=$$('#rf5');
 try{const c=document.createElement('canvas');c.width=W*2;c.height=H*2;const x=c.getContext('2d');
  const ims=[];for(let i=0;i<deck.slides.length;i++){st.textContent='Rendering '+(i+1)+'/'+deck.slides.length+'…';ims.push(await tile(deck.slides[i].h,deck.slides[i].th,W,H))}
  x.drawImage(ims[0],0,0,c.width,c.height);const rec=new MediaRecorder(c.captureStream(30),{mimeType:MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm'}),ch=[];
  rec.ondataavailable=e=>ch.push(e.data);const done=new Promise(r=>rec.onstop=r);rec.start();
  for(let i=0;i<ims.length;i++){st.textContent='Recording '+(i+1)+'/'+ims.length;const t0=performance.now();while(performance.now()-t0<sec*1000){x.drawImage(ims[i],0,0,c.width,c.height);await new Promise(r=>setTimeout(r,100))}}
  rec.stop();await done;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(ch,{type:'video/webm'}));a.download=(deck.name||'deck')+'-'+W+'x'+H+'.webm';a.click();st.textContent='Done.'}
 catch(e){st.textContent='Video export failed in this browser.'}};
$$('#ca1').onclick=()=>{const sl=document.querySelector('#frame .slide');if(!sl)return;const f=document.createElement('div');f.className='fx';f.style.cssText='left:260px;top:170px;width:440px;padding:18px;border:2px solid var(--ac);border-radius:14px;background:var(--cd);font:18px system-ui';f.innerHTML='<div data-calc style="display:flex;flex-direction:column;gap:8px"><b contenteditable="true">Growth calculator</b><label>Start value <input type="number" value="100" style="width:100px" oninput="var p=this.closest(\'[data-calc]\'),i=p.querySelectorAll(\'input\');p.querySelector(\'output\').textContent=((+i[0].value)*(1+(+i[1].value)/100)).toFixed(2)"></label><label>Growth % <input type="number" value="24" style="width:100px" oninput="var p=this.closest(\'[data-calc]\'),i=p.querySelectorAll(\'input\');p.querySelector(\'output\').textContent=((+i[0].value)*(1+(+i[1].value)/100)).toFixed(2)"></label><div>Result: <output style="font-weight:700;font-size:26px;color:var(--ac)">124.00</output></div></div>';sl.appendChild(f);commit();d.close();T('Calculator added')};
})();
;
/* JS#095 (L16510-16577) */
(()=>{
const pres=$('#pres'),t2=$('#t2'),CE=' contenteditable="true"';
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onclick=f;t2.appendChild(b);return b};
const say2=t=>{const s=$('#stat');if(s)s.textContent=t};
const dlg=document.createElement('div');dlg.id='sf2d';dlg.innerHTML='<div class="b"></div>';document.body.appendChild(dlg);
const D=h=>{dlg.firstChild.innerHTML=h+'<p><button class="btn p" id="sf2x">Close</button></p>';dlg.style.display='flex';$('#sf2x').onclick=()=>dlg.style.display='none'};
/* ---- camera bubble with background blur ---- */
let cs=null;const bub=document.createElement('div');bub.id='cam2';bub.innerHTML='<video autoplay muted playsinline class="a"></video><video autoplay muted playsinline class="b2"></video>';pres.appendChild(bub);
bub.onclick=e=>e.stopPropagation();bub.ondblclick=()=>bub.classList.toggle('nb');
let dg=null;bub.onpointerdown=e=>{const r=bub.getBoundingClientRect();dg=[e.clientX-r.left,e.clientY-r.top];bub.setPointerCapture(e.pointerId)};
bub.onpointermove=e=>{if(!dg)return;const p=pres.getBoundingClientRect();bub.style.right=bub.style.bottom='auto';bub.style.left=Math.max(0,Math.min(p.width-bub.offsetWidth,e.clientX-p.left-dg[0]))+'px';bub.style.top=Math.max(0,Math.min(p.height-bub.offsetHeight,e.clientY-p.top-dg[1]))+'px'};
bub.onpointerup=()=>{dg=null};
B('📷 Camera bubble',async()=>{if(cs){cs.getTracks().forEach(t=>t.stop());cs=null;bub.style.display='none';say2('Camera off');return}
 try{cs=await navigator.mediaDevices.getUserMedia({video:{width:480,height:480},audio:false});bub.querySelectorAll('video').forEach(v=>v.srcObject=cs);bub.style.display='block';say2('Camera on. In the show: drag the bubble, double-click to switch background blur')}catch(e){alert('Camera access was blocked.')}});
/* ---- teleprompter (T in the show) ---- */
const tp=document.createElement('div');tp.id='tp2';tp.innerHTML='<div class="ctl"><button data-a="-">−</button><span>40 px/s</span><button data-a="+">+</button><button data-a="m">⇋ Mirror</button><button data-a="x">✕</button></div><div class="win"><div class="txt"></div></div>';pres.appendChild(tp);
let sp=40,tpi=-1,ty=0,lt=0;const tx=tp.querySelector('.txt'),win=tp.querySelector('.win');
const tpSet=()=>{tx.textContent=deck.slides[pi].n||'(no speaker notes for this slide)';ty=0;tpi=pi};
const tpTog=()=>{tp.classList.toggle('on');if(tp.classList.contains('on')){tpSet();lt=performance.now();loop()}};
tp.onclick=e=>{e.stopPropagation();const a=e.target.dataset.a;if(a==='-')sp=Math.max(10,sp-10);if(a==='+')sp=Math.min(200,sp+10);if(a==='m')win.classList.toggle('mir');if(a==='x')tpTog();tp.querySelector('span').textContent=sp+' px/s'};
function loop(){if(!tp.classList.contains('on'))return;const n=performance.now();if(tpi!==pi)tpSet();ty+=sp*(n-lt)/1000;lt=n;tx.style.transform='translateY('+(-ty)+'px)';requestAnimationFrame(loop)}
addEventListener('keydown',e=>{if(!pres.classList.contains('on'))return;const k=e.key.toLowerCase();if(k==='t'){tpTog();e.stopImmediatePropagation()}else if(tp.classList.contains('on')&&(e.key==='['||e.key===']')){sp=Math.max(10,Math.min(200,sp+(e.key===']'?10:-10)));tp.querySelector('span').textContent=sp+' px/s'}},true);
/* ---- speaker coach ---- */
let coach=false,C=null,rec=null,tk=0;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const cb=B('🎤 Speaker coach: off',()=>{coach=!coach;cb.textContent='🎤 Speaker coach: '+(coach?'on':'off')});
const FL=/\b(um+|uh+|erm|er|ah|like|you know|basically|actually|literally|sort of|kind of)\b/gi;
function cStart(){C={t0:Date.now(),w:0,f:{},per:{}};if(SR){try{rec=new SR();rec.continuous=true;rec.interimResults=false;rec.lang=navigator.language||'en-US';rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){const t=e.results[i][0].transcript;C.w+=t.trim().split(/\s+/).length;(t.match(FL)||[]).forEach(w=>{w=w.toLowerCase();C.f[w]=(C.f[w]||0)+1})}};rec.onend=()=>{if(C&&rec)try{rec.start()}catch(e){}};rec.start()}catch(e){rec=null}}
 tk=setInterval(()=>{C.per[pi]=(C.per[pi]||0)+.5},500)}
function cEnd(){clearInterval(tk);const c=C;C=null;if(rec){const r=rec;rec=null;try{r.stop()}catch(e){}}
 const mins=Math.max(.1,(Date.now()-c.t0)/60000),wpm=Math.round(c.w/mins),fl=Object.values(c.f).reduce((a,b)=>a+b,0);
 let sc=100;if(c.w>5){sc-=Math.min(40,fl/c.w*400);sc-=wpm<110?(110-wpm)*.6:wpm>170?(wpm-170)*.6:0}sc=Math.round(Math.max(0,Math.min(100,sc)));
 const rows=Object.keys(c.per).map(i=>`<tr><td>Slide ${+i+1}</td><td>${Math.round(c.per[i])}s</td></tr>`).join('');
 setTimeout(()=>D(`<h3>Rehearsal score</h3>${c.w>5?`<div class="sc">${sc}/100</div><p>Pace: <b>${wpm} words/min</b> (aim for 120–160)<br>Filler words: <b>${fl}</b>${fl?' — '+Object.entries(c.f).map(([k,v])=>k+' ×'+v).join(', '):''}</p>`:`<p>${SR?'No speech was picked up. Check the microphone permission.':'This browser has no speech recognition (try Chrome or Edge), so only timing is shown.'}</p>`}<h3>Time per slide</h3><table>${rows}</table>`),400)}
new MutationObserver(()=>{const on=pres.classList.contains('on');if(on&&coach&&!C)cStart();else if(!on&&C)cEnd();if(!on&&tp.classList.contains('on'))tp.classList.remove('on')}).observe(pres,{attributes:true,attributeFilter:['class']});
/* ---- fix my slide ---- */
const rgb=c=>{const m=(c||'').match(/[\d.]+/g);return m?m.slice(0,3).map(Number):[0,0,0]};
const lum=a=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(a[0])+.7152*f(a[1])+.0722*f(a[2])};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const bgOf=el=>{for(let e=el;e;e=e.parentElement){const c=getComputedStyle(e),m=c.backgroundColor.match(/[\d.]+/g);if(m&&(m[3]===undefined||+m[3]>.5))return rgb(c.backgroundColor);const g=c.backgroundImage.match(/rgba?\([^)]+\)/);if(g)return rgb(g[0])}return[255,255,255]};
const txt=sl=>[...sl.querySelectorAll('*')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
B('✨ Fix my slide',()=>{const sl=$('#frame .slide');if(!sl)return;const T=txt(sl);let c=0,f=0,a=0;
 T.forEach(e=>{const bg=bgOf(e);if(cr(rgb(getComputedStyle(e).color),bg)<4.5){e.style.color=cr([0,0,0],bg)>cr([255,255,255],bg)?'#111':'#fff';c++}});
 const fam={};T.forEach(e=>{const k=getComputedStyle(e).fontFamily;fam[k]=(fam[k]||0)+1});const ks=Object.keys(fam).sort((x,y)=>fam[y]-fam[x]).slice(0,2);
 T.forEach(e=>{if(!ks.includes(getComputedStyle(e).fontFamily)&&!e.closest('code,pre')){e.style.fontFamily=ks[0];f++}});
 let n=0;while(sl.scrollHeight>sl.clientHeight+2&&n<6){T.forEach(e=>{if(!/^H[12]$/.test(e.tagName))e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*.92+'px'});n++}
 sl.querySelectorAll('[style*="left"]').forEach(e=>{const l=parseFloat(e.style.left),t=parseFloat(e.style.top);if(!isNaN(l)){const nl=Math.round(l/8)*8;if(nl!==l){e.style.left=nl+'px';a++}}if(!isNaN(t)){const nt=Math.round(t/8)*8;if(nt!==t){e.style.top=nt+'px';a++}}});
 commit();say2(`Fixed: ${c} low-contrast, ${f} font mismatches, ${n?'text shrunk to fit':'no overflow'}, ${a} objects aligned`)});
/* ---- one sentence -> slide ---- */
B('💡 Sentence → slide',()=>{const s=prompt('Type one sentence, e.g. Q3 sales grew 24%');if(!s)return;const m=s.match(/(\d+(?:\.\d+)?)\s*(%|x|k|m|bn)?/i);
 const ic=/sale|revenue|profit|growth|grew/i.test(s)?'📈':/cost|budget|spend/i.test(s)?'💰':/user|customer|people|team/i.test(s)?'👥':/time|day|week|hour/i.test(s)?'⏱️':'✨';
 const big=m?m[0].trim():'',p=m&&m[2]==='%'?+m[1]:0;
 const bars=p?`<div style="max-width:620px;font-size:16px;opacity:.85">Before<div style="height:20px;border-radius:10px;background:var(--cd);margin:4px 0 10px"><div style="width:${Math.round(100/(1+p/100))}%;height:100%;border-radius:10px;background:var(--ac2)"></div></div>Now<div style="height:20px;border-radius:10px;background:var(--cd);margin-top:4px"><div style="width:100%;height:100%;border-radius:10px;background:var(--ac)"></div></div></div>`:'';
 const h=`<div class="s" style="display:flex;flex-direction:column;justify-content:center;gap:14px"><div style="font-size:60px">${ic}</div>${big?`<div${CE} style="font-size:140px;font-weight:800;line-height:1;color:var(--ac)">${big}</div>`:''}<h2${CE}>${s.replace(/</g,'&lt;')}</h2>${bars}</div>`;
 deck.slides.splice(cur+1,0,{h});render();go(cur+1)});
/* ---- accessibility ---- */
B('♿ Accessibility',()=>{const iss=[];deck.slides.forEach((s,i)=>{const d=document.createElement('div');d.innerHTML=s.h;const im=[...d.querySelectorAll('img')].filter(x=>!x.alt).length;if(im)iss.push(`Slide ${i+1}: ${im} image(s) without alt text`);if(!d.querySelector('h1,h2,h3'))iss.push(`Slide ${i+1}: no title (screen readers need one)`);if([...d.querySelectorAll('[style*="font-size"]')].some(x=>parseFloat(x.style.fontSize)<14))iss.push(`Slide ${i+1}: text under 14px`)});
 D(`<h3>Accessibility check</h3>${iss.length?'<ul>'+iss.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'<p>No problems found.</p>'}<p>Reading order follows the order of objects on each slide.</p><p>Colour-blind preview: <select id="cbsel"><option value="">Normal</option><option value="cbp">Protanopia</option><option value="cbd">Deuteranopia</option><option value="cbt">Tritanopia</option></select></p><p><label><input type="checkbox" id="dyc"> Dyslexia-friendly font</label></p>`);
 const b=document.body;$('#cbsel').value=['cbp','cbd','cbt'].find(k=>b.classList.contains(k))||'';$('#dyc').checked=b.classList.contains('dys');
 $('#cbsel').onchange=e=>{b.classList.remove('cbp','cbd','cbt');if(e.target.value)b.classList.add(e.target.value)};$('#dyc').onchange=e=>b.classList.toggle('dys',e.target.checked)});
/* ---- brand kit ---- */
const bk=()=>{const k=deck.brand||{};$('#sfbrand').textContent=(k.ac||k.ac2||k.logo)?`.slide,.slide[data-th]{${k.ac?'--ac:'+k.ac+'!important;':''}${k.ac2?'--ac2:'+k.ac2+'!important;':''}}${k.logo?`.slide::after{content:"";position:absolute;right:24px;top:20px;width:90px;height:60px;background:url(${k.logo}) center/contain no-repeat;pointer-events:none}`:''}`:''};
B('🎨 Brand kit',()=>{const k=deck.brand||{};D(`<h3>Brand kit</h3><p>Accent <input type="color" id="bk1" value="${k.ac||'#4dd0e1'}"> Accent 2 <input type="color" id="bk2" value="${k.ac2||'#7c9cff'}"></p><p>Logo <input type="file" id="bk3" accept="image/*"></p><p><button class="btn p" id="bkapply">Apply to all slides</button> <button class="btn" id="bkclear">Clear</button></p>`);
 $('#bkapply').onclick=()=>{const f=$('#bk3').files[0],go2=l=>{deck.brand={ac:$('#bk1').value,ac2:$('#bk2').value,logo:l||k.logo||''};bk();save();say2('Brand kit applied to every slide, chart and shape that uses theme colours')};if(f){const r=new FileReader();r.onload=()=>go2(r.result);r.readAsDataURL(f)}else go2()};
 $('#bkclear').onclick=()=>{delete deck.brand;bk();save()}});
bk();new MutationObserver(bk).observe($('#frame'),{childList:true});
})();
;
/* JS#096 (L16585-16622) */
(()=>{
const pres=$('#pres'),t2=$('#t2'),CE=' contenteditable="true"';
const B=(l,f)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;b.onclick=f;t2.appendChild(b);return b};
const say2=t=>{const s=$('#stat');if(s)s.textContent=t};
const dlg=document.createElement('div');dlg.id='sf3d';dlg.style.cssText='position:fixed;inset:0;z-index:500;background:#000a;display:none;align-items:center;justify-content:center';dlg.innerHTML='<div class="b" style="background:var(--ub,#fff);color:var(--ut,#111);border-radius:14px;padding:20px 24px;width:min(640px,94vw);max-height:88vh;overflow:auto;font:15px/1.5 system-ui"></div>';document.body.appendChild(dlg);
const D=h=>{dlg.firstChild.innerHTML=h+'<p><button class="btn p" id="sf3x">Close</button></p>';dlg.style.display='flex';$('#sf3x').onclick=()=>dlg.style.display='none'};
const add=h=>{const sl=$('#frame .slide');if(!sl)return;const d=document.createElement('div');d.innerHTML=h;sl.appendChild(d.firstChild);commit()};
/* ---- interactive hotspots / branching ---- */
B('🎯 Hotspot',()=>{const r0=prompt('Jump to which slide number when clicked? (1–'+deck.slides.length+', or 0 = go back to where you came from)');if(r0===null||r0.trim()==='')return;const n=+r0;if(!(n>=0&&n<=deck.slides.length))return;const l=prompt('Button label',n?'Go to slide '+n:'↩ Back');if(l===null)return;
 add(`<div class="fx" data-go="${n}" style="left:${140+Math.random()*300|0}px;top:${330+Math.random()*80|0}px;width:300px;height:90px"><span${CE}>${l.replace(/</g,'&lt;')}</span></div>`);say2('Hotspot added. In the show, click it to jump. Tip: use it for "choose your route" and do not hide the target slides')});
const HS=[];pres.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-go]');if(!g)return;e.stopPropagation();e.preventDefault();const t=+g.dataset.go;let to=t===0?(HS.length?HS.pop():pi):(HS.push(pi),t-1);to=Math.max(0,Math.min(deck.slides.length-1,to));const h=deck.slides[to],w=h&&h.hide;if(w)h.hide=false;pi=to;show();if(w)h.hide=true},true);
/* ---- live data binding (CSV / Google Sheet) ---- */
const url=u=>{const m=u.match(/spreadsheets\/d\/([\w-]+)/);return m?`https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv`:u};
const csv=t=>t.trim().split(/\r?\n/).map(r=>(r.match(/("([^"]|"")*"|[^,]*)(,|$)/g)||[]).map(c=>c.replace(/,$/,'').replace(/^"|"$/g,'').replace(/""/g,'"'))).filter(r=>r.length>1);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const draw=(el,rows)=>{if(rows.length&&isNaN(+rows[0][1]))rows=rows.slice(1);rows=rows.filter(r=>!isNaN(+r[1])&&r[1]!=='').slice(0,10);if(!rows.length)return;const mx=Math.max(...rows.map(r=>+r[1]),1);
 el.innerHTML='<div class="csvc">'+rows.map(r=>`<div class="r"><i>${esc(r[0])}</i><b style="width:${Math.max(1,+r[1]/mx*62)}%"></b><span>${esc(r[1])}</span></div>`).join('')+'</div>'};
const hydrate=root=>root.querySelectorAll('[data-csv]').forEach(el=>{if(el._l)return;el._l=1;fetch(url(el.dataset.csv),{cache:'no-store'}).then(r=>r.text()).then(t=>{draw(el,csv(t));el.title='Live data: refreshed '+new Date().toLocaleTimeString()}).catch(()=>{el.title='Could not refresh (offline or blocked): showing saved data'})});
new MutationObserver(m=>{if(pres.classList.contains('on'))m.forEach(x=>x.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList.contains('slide'))hydrate(n)}))}).observe(pres,{childList:true});
new MutationObserver(()=>hydrate($('#frame'))).observe($('#frame'),{childList:true});
B('🔗 Live data',()=>{const u=prompt('CSV link or Google Sheet link (Share > anyone with the link can view). Two columns: label, number.');if(!u)return;
 add(`<div class="fx" data-csv="${u.replace(/"/g,'')}" style="left:80px;top:150px;width:800px"><div class="csvc"><div class="r"><i>Loading…</i></div></div></div>`);say2('Live chart added. It refreshes each time the slide is shown (in the editor and the show)')});
/* ---- version history with visual diff ---- */
const K='sfvh',ld=()=>{try{return JSON.parse(localStorage.getItem(K)||'[]')}catch(e){return[]}};
const sv=(lbl)=>{const a=ld();const cur=JSON.stringify(deck.slides.map(s=>s.h));if(a.length&&JSON.stringify(a[0].s.map(s=>s.h))===cur)return false;a.unshift({t:Date.now(),l:lbl||'Saved',s:JSON.parse(JSON.stringify(deck.slides))});try{localStorage.setItem(K,JSON.stringify(a.slice(0,8)))}catch(e){try{localStorage.setItem(K,JSON.stringify(a.slice(0,3)))}catch(e2){}}return true};
new MutationObserver(()=>{if(pres.classList.contains('on')){HS.length=0;sv('Before show')}}).observe(pres,{attributes:true,attributeFilter:['class']});
const th=(s)=>s?`<div class="vt"><div class="slide"${sa(s)}>${plain(s.h)}</div></div>`:'<div class="vt" style="display:flex;align-items:center;justify-content:center;opacity:.5">(none)</div>';
function vh(){const a=ld();D(`<h3>Version history</h3><p><button class="btn p" id="vsv">Save version now</button></p>`+(a.length?a.map((v,i)=>`<p><button class="btn" data-v="${i}">${new Date(v.t).toLocaleString()} · ${v.l} · ${v.s.length} slides</button></p>`).join(''):'<p>No saved versions yet. One is also saved automatically each time you start the show.</p>'));
 $('#vsv').onclick=()=>{sv('Manual');vh()};
 dlg.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=a[+b.dataset.v],n=Math.max(v.s.length,deck.slides.length);let h=`<h3>${new Date(v.t).toLocaleString()} vs now</h3><p><button class="btn" id="vb">◀ Back</button></p>`,c=0;
  for(let i=0;i<n;i++){const o=v.s[i],w=deck.slides[i];if(o&&w&&o.h===w.h&&(o.n||'')===(w.n||''))continue;c++;h+=`<div class="vr"><b>Slide ${i+1}</b>${o&&w?'changed':o?'deleted since':'added since'}</div><div class="vr"><div>Then${th(o)}</div><div>Now${th(w)}</div>${o?`<button class="btn" data-r="${i}">Restore this slide</button>`:''}</div>`}
  if(!c)h+='<p>No differences.</p>';D(h);$('#vb').onclick=vh;dlg.querySelectorAll('[data-r]').forEach(r=>r.onclick=()=>{const i=+r.dataset.r;sv('Before restore');deck.slides[i]=JSON.parse(JSON.stringify(v.s[i]));render();go(Math.min(i,deck.slides.length-1));dlg.style.display='none';say2('Slide '+(i+1)+' restored')})})}
B('🕘 Versions',vh);
setInterval(()=>sv('Auto'),300000);
setInterval(()=>{if(pres.classList.contains('on')){pres.querySelectorAll('[data-csv]').forEach(x=>x._l=0);hydrate(pres)}},30000);
})();
