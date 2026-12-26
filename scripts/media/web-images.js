;
/* JS#114 (L17840-19158) */
/* web_images.js */
/* ===== Web image search: many engines at once, results on the main page, one click onto the current slide ===== */
(()=>{
if(window.sfWebImg)return;
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEYS='sfweb-keys',SEL='sfweb-src';
const lj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}};
const sj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let mode='pic',ares=[],apicked=null,agen=0,AF=null,lang=lj('sfweb-lang','en'),keys=lj(KEYS,{}),on=lj(SEL,['commons','openverse','wikipedia','nasa']),res=[],picked=null,busy=0,gen=0;
async function J(u,opt,ms){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms||15000);try{const r=await fetch(u,{...(opt||{}),signal:ac.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
const SRC=[
 {id:'commons',n:'Wikimedia Commons',free:1,run:async q=>{const j=await J('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch='+encodeURIComponent(q+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280');
  return Object.values((j.query||{}).pages||{}).map(p=>{const i=(p.imageinfo||[])[0];if(!i||!/jpe?g|png/.test(i.mime||'')||(i.width||0)<500)return null;const m=i.extmetadata||{};
   return{thumb:i.thumburl||i.url,full:i.thumburl||i.url,title:(p.title||'').replace(/^File:/,''),credit:((m.Artist&&String(m.Artist.value).replace(/<[^>]+>/g,'').slice(0,60))||'Wikimedia')+' · '+((m.LicenseShortName||{}).value||'open license'),page:i.descriptionurl}}).filter(Boolean)}},
 {id:'openverse',n:'Openverse',free:1,run:async q=>{const j=await J('https://api.openverse.org/v1/images/?format=json&page_size=20&mature=false&q='+encodeURIComponent(q));
  return(j.results||[]).map(x=>({thumb:x.thumbnail||x.url,full:x.thumbnail||x.url,alt:x.url,title:x.title||'',credit:(x.creator||'unknown')+' · '+(x.license||'cc').toUpperCase(),page:x.foreign_landing_url})).filter(x=>x.thumb)}},
 {id:'wikipedia',n:'Wikipedia',free:1,run:async q=>{const j=await J('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=15&gsrsearch='+encodeURIComponent(q)+'&prop=pageimages&piprop=thumbnail&pithumbsize=1024&pilimit=15');
  return Object.values((j.query||{}).pages||{}).filter(p=>p.thumbnail&&!/\.svg/i.test(p.thumbnail.source)).sort((a,b)=>(a.index||0)-(b.index||0)).map(p=>({thumb:p.thumbnail.source,full:p.thumbnail.source,title:p.title,credit:'Wikipedia article image',page:'https://en.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_'))}))}},
 {id:'nasa',n:'NASA Image Library',free:1,run:async q=>{const j=await J('https://images-api.nasa.gov/search?media_type=image&q='+encodeURIComponent(q));
  return((j.collection||{}).items||[]).slice(0,24).map(it=>{const l=(it.links||[])[0],d=(it.data||[])[0]||{};if(!l)return null;return{thumb:l.href,full:l.href.replace('~thumb','~medium'),alt:l.href,title:d.title||'',credit:'NASA · public domain',page:'https://images.nasa.gov/details/'+encodeURIComponent(d.nasa_id||'')}}).filter(Boolean)}},
 {id:'pixabay',n:'Pixabay',key:'pixabay',run:async q=>{const j=await J('https://pixabay.com/api/?safesearch=true&image_type=photo&per_page=24&key='+encodeURIComponent(keys.pixabay)+'&q='+encodeURIComponent(q));
  return(j.hits||[]).map(h=>({thumb:h.webformatURL,full:h.largeImageURL||h.webformatURL,alt:h.webformatURL,title:h.tags,credit:'Pixabay · '+h.user,page:h.pageURL}))}},
 {id:'pexels',n:'Pexels',key:'pexels',run:async q=>{const j=await J('https://api.pexels.com/v1/search?per_page=24&query='+encodeURIComponent(q),{headers:{Authorization:keys.pexels}});
  return(j.photos||[]).map(p=>({thumb:p.src.medium,full:p.src.large,alt:p.src.medium,title:p.alt||'',credit:'Pexels · '+p.photographer,page:p.url}))}},
 {id:'unsplash',n:'Unsplash',key:'unsplash',run:async q=>{const j=await J('https://api.unsplash.com/search/photos?per_page=24&client_id='+encodeURIComponent(keys.unsplash)+'&query='+encodeURIComponent(q));
  return(j.results||[]).map(p=>({thumb:p.urls.small,full:p.urls.regular,alt:p.urls.small,title:p.alt_description||'',credit:'Unsplash · '+(p.user&&p.user.name),page:p.links&&p.links.html}))}},
 {id:'google',n:'Google (Programmable Search)',key:'google',key2:'googlecx',run:async q=>{const j=await J('https://www.googleapis.com/customsearch/v1?searchType=image&num=10&safe=active&key='+encodeURIComponent(keys.google)+'&cx='+encodeURIComponent(keys.googlecx)+'&q='+encodeURIComponent(q));
  return(j.items||[]).map(x=>({thumb:(x.image&&x.image.thumbnailLink)||x.link,full:x.link,alt:x.image&&x.image.thumbnailLink,title:x.title||'',credit:'Google · '+(x.displayLink||''),page:x.image&&x.image.contextLink}))}}
];
const ready=s=>s.free||(keys[s.key]&&(!s.key2||keys[s.key2]));
/* ---------- main-page gallery: results on the left, big preview + source on the right ---------- */
const st=document.createElement('style');st.textContent=`
#sfweb{position:fixed;left:0;top:0;right:0;height:100vh;height:var(--vvh,100dvh);z-index:96;display:flex;flex-direction:column;background:var(--ui);color:var(--uf);overflow:hidden}
#sfweb[hidden]{display:none}
#sfweb .wh{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--ul);background:var(--ub);flex:none}#sfweb .wh b{flex:none}
#sfweb input[type=search]{flex:1;min-width:0;padding:8px 10px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:var(--uf)}
#sfweb .wc{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px;border-bottom:1px solid var(--ul);font-size:12px;background:var(--ub);flex:none}
#sfweb .wc label{display:flex;gap:4px;align-items:center;border:1px solid var(--ul);border-radius:99px;padding:2px 9px;background:var(--ui);cursor:pointer}#sfweb .wc label.nk{opacity:.5}
#sfweb .wk{padding:6px 12px;border-bottom:1px solid var(--ul);font-size:12px;background:var(--ub);flex:none}#sfweb .wk summary{cursor:pointer;opacity:.8}#sfweb .wk .kr{display:grid;grid-template-columns:140px minmax(0,360px);gap:6px;margin-top:6px;align-items:center}#sfweb .wk input{padding:5px 8px;border:1px solid var(--ul);border-radius:6px;background:var(--ui);color:var(--uf);min-width:0}
#sfweb .wm{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 340px}
#sfweb .wg{overflow:auto;padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;align-content:start}
#sfweb .wi{position:relative;border:2px solid transparent;border-radius:10px;overflow:hidden;background:var(--ub);cursor:pointer;padding:0;text-align:left;display:flex;flex-direction:column}
#sfweb .wi .pic{aspect-ratio:4/3;background:var(--ul)}#sfweb .wi img{width:100%;height:100%;object-fit:cover;display:block}
#sfweb .wi .cap{padding:5px 7px 6px;font-size:11px;line-height:1.3;min-height:44px}#sfweb .wi .cap b{display:block;font-weight:600;opacity:.9}#sfweb .wi .cap i{display:block;font-style:normal;opacity:.65;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#sfweb .wi.on{border-color:var(--up)}#sfweb .wi:hover{border-color:var(--up)}
#sfweb .wd{border-left:1px solid var(--ul);background:var(--ub);padding:12px;overflow:auto;display:flex;flex-direction:column;gap:8px;font-size:13px}
#sfweb .wd .pv{width:100%;aspect-ratio:4/3;object-fit:contain;background:var(--ui);border:1px solid var(--ul);border-radius:10px}
#sfweb .wd .em{opacity:.65;text-align:center;margin:auto 0}
#sfweb .wd dl{margin:0;display:grid;grid-template-columns:62px 1fr;gap:4px 8px;font-size:12.5px}#sfweb .wd dt{opacity:.6}#sfweb .wd dd{margin:0;word-break:break-word}
#sfweb .wd a{color:var(--up)}
#sfweb .wd label{display:flex;gap:6px;align-items:flex-start;font-size:12.5px}
#sfweb .wd .bt{display:flex;gap:6px;flex-wrap:wrap}
#sfweb .ws{padding:6px 12px;font-size:12px;opacity:.9;border-top:1px solid var(--ul);background:var(--ub);flex:none;min-height:28px}
#sfweb .ws.err{color:#e11d48}#sfweb .ws.ok{color:#15803d}
@media(max-width:800px){#sfweb .wm{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}#sfweb .wd{border-left:0;border-top:1px solid var(--ul);max-height:46vh}#sfweb .wg{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}#sfweb .wk .kr{grid-template-columns:100px 1fr}}
#sfweb [hidden]{display:none!important}
#sfweb .wh{flex-wrap:wrap}#sfweb .wmode{display:flex;gap:4px;flex:none}#sfweb select{padding:6px 8px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:var(--uf)}
#sfweb .wg.art{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}
#sfweb .wa .aw{display:flex;gap:9px;padding:9px;align-items:flex-start}#sfweb .wa .aw img{width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none}
#sfweb .wa .aw b{display:block;font-size:13.5px;margin-bottom:2px}#sfweb .wa .aw span{display:block;font-size:12px;opacity:.7;line-height:1.35;max-height:5.4em;overflow:hidden}
#sfweb .wd h3{margin:0;font-size:16px}
#sfweb .wd .fl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}#sfweb .wd .fl li{border:1px solid var(--ul);border-radius:8px;padding:5px 8px;font-size:12.5px;line-height:1.4}
#sfweb .wd .sm{font-size:11.5px;opacity:.7;line-height:1.4}
`;document.head.append(st);
const p=document.createElement('section');p.id='sfweb';p.hidden=true;p.setAttribute('aria-label','Web image search');
p.innerHTML=`<div class="wh"><b>Web</b><span class="wmode"><button class="btn p" id="wmP" type="button">Pictures</button><button class="btn" id="wmA" type="button">Wikipedia articles</button></span><select id="wlang" hidden aria-label="Wikipedia language"></select><input type="search" id="wq" placeholder="Search pictures, e.g. solar panels school bus"><button class="btn p" id="wgo">Search</button><button class="btn" id="wx">Done · back to slide</button></div>
<div class="wc" id="wsrc"></div>
<details class="wk"><summary>Optional keys for more engines (stored only on this device)</summary><div id="wkeys"></div><p style="margin:6px 0 0;opacity:.7">Google, Bing and DuckDuckGo block direct browser searches, so Google works through its official Programmable Search key. Pixabay, Pexels and Unsplash keys are free.</p></details>
<div class="wm"><div class="wg" id="wgrid"></div><div class="wd" id="wdet"></div></div>
<div class="ws" id="wst">Type a topic and press Search.</div>`;
document.body.append(p);
const status=(t,k)=>{const e=$('#wst');e.textContent=t||'';e.className='ws'+(k?' '+k:'')};
const capOn=()=>lj('sfweb-cap',1)!==0&&lj('sfweb-cap',1)!==false;
function drawSrc(){$('#wsrc').innerHTML=SRC.map(s=>`<label class="${ready(s)?'':'nk'}" title="${ready(s)?'':'Add a key below to use this engine'}"><input type="checkbox" data-s="${s.id}"${on.includes(s.id)&&ready(s)?' checked':''}${ready(s)?'':' disabled'}> ${esc(s.n)}</label>`).join('');
 const kd=[['pixabay','Pixabay key'],['pexels','Pexels key'],['unsplash','Unsplash access key'],['google','Google API key'],['googlecx','Google search engine ID']];
 $('#wkeys').innerHTML=kd.map(([k,l])=>`<div class="kr"><span>${l}</span><input type="password" autocomplete="off" data-k="${k}" value="${esc(keys[k]||'')}"></div>`).join('')}
drawSrc();
p.addEventListener('change',e=>{const d=e.target.dataset||{};
 if(d.s){on=SRC.filter(x=>{const c=$('[data-s="'+x.id+'"]');return c&&c.checked}).map(x=>x.id);sj(SEL,on)}
 if(d.k){keys[d.k]=e.target.value.trim();sj(KEYS,keys);drawSrc()}
 if(e.target.id==='wcap')sj('sfweb-cap',e.target.checked?1:0)});
function card(r,i){return`<button class="wi" data-i="${i}" title="${esc(r.title+' — '+r.credit)}"><div class="pic"><img src="${esc(r.thumb)}" alt="${esc(r.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.wi').remove()"></div><div class="cap"><b>${esc(r.src)}</b><i>${esc(r.credit)}</i></div></button>`}
function detail(){const r=picked!=null?res[picked]:null,d=$('#wdet');
 if(!r){d.innerHTML='<div class="em">Click a picture to see it larger, with its source and license, then add it to your slide.</div>';return}
 let host='';try{host=new URL(r.page).hostname.replace(/^www\./,'')}catch(e){}
 d.innerHTML=`<img class="pv" src="${esc(r.full||r.thumb)}" alt="${esc(r.title)}" referrerpolicy="no-referrer" onerror="this.src='${esc(r.thumb)}'">
 <dl><dt>Title</dt><dd>${esc(r.title||'Untitled')}</dd><dt>Source</dt><dd>${esc(r.src)}</dd><dt>Credit</dt><dd>${esc(r.credit)}</dd><dt>Page</dt><dd>${r.page?`<a href="${esc(r.page)}" target="_blank" rel="noopener noreferrer">${esc(host||'Open original page')} ↗</a>`:'not provided'}</dd></dl>
 <label><input type="checkbox" id="wcap"${capOn()?' checked':''}> Print the source as a small caption on the slide</label>
 <div class="bt"><button class="btn p" id="wadd">Add to slide</button><button class="btn" id="wslot">Into picture slot</button><button class="btn" id="wbg">Use as background</button><button class="btn" id="wcopy">Copy credit</button></div>`;
 $('#wadd').onclick=()=>put('add');$('#wslot').onclick=()=>put('slot');$('#wbg').onclick=()=>put('bg');
 $('#wcopy').onclick=async()=>{const t=(r.title?r.title+' — ':'')+r.credit+' ('+r.src+')'+(r.page?' '+r.page:'');try{await navigator.clipboard.writeText(t);status('Credit copied.','ok')}catch(e){status(t)}}}
async function search(){if(mode==='art')return asearch();const q=$('#wq').value.trim();if(q.length<2){status('Type at least two letters.','err');return}
 const use=SRC.filter(s=>on.includes(s.id)&&ready(s));if(!use.length){status('Pick at least one engine.','err');return}
 const my=++gen;res=[];picked=null;$('#wgrid').innerHTML='';detail();let done=0,sum=[];status('Searching '+use.length+' engines…');
 await Promise.all(use.map(async s=>{let n=0,err='';try{const a=await s.run(q);a.forEach(r=>{r.src=s.n;r.sid=s.id});if(my!==gen)return;
   const base=res.length;res.push(...a);n=a.length;if(mode==='pic')$('#wgrid').insertAdjacentHTML('beforeend',a.map((r,k)=>card(r,base+k)).join(''))}catch(e){err=String(e&&e.message||e).slice(0,30)}
  done++;sum.push(s.n+': '+(err?'failed ('+err+')':n));if(my===gen)status(done<use.length?'Searching… '+done+' of '+use.length+' engines answered':'Done. '+res.length+' pictures. '+sum.join(' · '),res.length?'ok':'err')}))}
$('#wgrid').addEventListener('click',e=>{const b=e.target.closest('.wi');if(!b)return;if(mode==='art'){apick(+b.dataset.i);return}picked=+b.dataset.i;p.querySelectorAll('.wi').forEach(x=>x.classList.toggle('on',+x.dataset.i===picked));detail()});
/* ---------- turn the chosen picture into an embedded image ---------- */
function shrink(im,max,q){const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
const viaFetch=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error('HTTP '+r.status);const b=await r.blob();if(!/^image\//.test(b.type))throw new Error('not an image');const url=URL.createObjectURL(b);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('bad image'));i.src=url});return shrink(im,1280,.85)}finally{URL.revokeObjectURL(url)}};
const viaTag=u=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';const t=setTimeout(()=>no(new Error('timed out')),20000);i.onload=()=>{clearTimeout(t);try{ok(shrink(i,1280,.85))}catch(e){no(e)}};i.onerror=()=>{clearTimeout(t);no(new Error('blocked'))};i.src=u});
async function embed(r){for(const u of[r.full,r.alt,r.thumb].filter(Boolean)){try{return{src:await viaFetch(u),emb:1}}catch(e){if(e&&e.name==='TimeoutError')continue;try{return{src:await viaTag(u),emb:1}}catch(e2){if(window.sfNative)try{const n=await sfNative.fetchImage(u),i=new Image();i.src='data:'+n.type+';base64,'+n.data;await i.decode();return{src:shrink(i,1280,.85),emb:1}}catch(e3){}}}}return{src:r.thumb,emb:0}}
const capWant=()=>$('#wcap')?$('#wcap').checked:capOn();
/* slides made only of free boxes have no text area: give them an empty one behind the boxes */
function flow(d,bg){const e=document.createElement('div');e.className='s';if(bg)d.querySelectorAll('.fx[data-nm="Background"][data-lock]').forEach(x=>x.remove());d.prepend(e);return e}
async function put(mode,given){const r=given||(picked!=null?res[picked]:null);if(!r)return;const s=deck.slides[cur];if(!s){status('There is no slide open.','err');return}if(s.lk){status('This slide is locked.','err');return}
 status('Fetching the picture…');const m=await embed(r),alt=(r.title||'Picture').slice(0,120);
 const d=document.createElement('div');d.innerHTML=s.h;let S1=d.querySelector('.s');const free=!S1||(!!d.querySelector('.fx')&&![...S1.children].some(e=>!e.matches('[data-wcap],[data-wshade]')));
 let how='';
 if(!S1&&(mode==='bg'||capWant()))S1=flow(d,mode==='bg');
 const slot=[...d.querySelectorAll('.imgslot')].find(e=>!e.querySelector('img'))||(mode==='slot'?d.querySelector('.imgslot'):null);
 if(mode==='slot'||(mode==='add'&&slot)){if(!slot){status('This slide has no picture slot. Use Add to slide or Background.','err');return}slot.innerHTML=`<img src="${esc(m.src)}" alt="${esc(alt)}">`;how='picture slot'}
 else if(mode==='bg'){S1.style.cssText+=`;background:url(${m.src}) center/cover no-repeat;color:#fff`;S1.dataset.bgi='1';if(!S1.querySelector('[data-wshade]'))S1.insertAdjacentHTML('afterbegin','<div data-wshade="1" style="position:absolute;inset:0;background:#0009;z-index:-1"></div>');how='background'}
 else if(free){const o=Math.min(8,d.querySelectorAll('[data-nm="Picture"]').length)*24;d.insertAdjacentHTML('beforeend',`<div class="fx" data-nm="Picture" style="left:${558-o}px;top:${232-o}px;width:346px;height:260px;padding:0"><img src="${esc(m.src)}" alt="${esc(alt)}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:14px"></div>`);how='slide'}
 else{S1.insertAdjacentHTML('beforeend',`<img src="${esc(m.src)}" alt="${esc(alt)}" style="position:absolute;right:56px;bottom:48px;width:36%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;box-shadow:0 8px 24px #0004;z-index:1">`);how='slide'}
 if(capWant())s.capPic=(free&&s.capPic&&d.querySelectorAll('[data-nm="Picture"]').length>1?s.capPic+'; ':'')+'Photo: '+(r.credit||r.src)+' · via '+r.src;else delete s.capPic;
 if(S1)setCap(S1,s,mode==='bg');
 s.h=d.innerHTML;s.imgBy=r.src+' · '+r.credit;s.imgPage=r.page||'';try{render();flushSave()}catch(e){}
 status('Added to '+(how==='slide'?'':how+' of ')+'slide '+(cur+1)+'. Source: '+r.src+' · '+r.credit+(m.emb?'':' (kept as an online link; this engine blocks copying, so it may not work offline)'),m.emb?'ok':'');}
$('#wgo').onclick=search;$('#wq').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
const open=()=>{p.hidden=false;const q=$('#wq');if(!q.value){try{const d=document.createElement('div');d.innerHTML=deck.slides[cur].h;const h=d.querySelector('h1,h2');if(h)q.value=h.textContent.trim().slice(0,60)}catch(e){}}detail();q.focus()};
$('#wx').onclick=()=>{p.hidden=true};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')&&!document.querySelector('#pres.on'))p.hidden=true});
{const b=document.createElement('button');b.className='btn';b.id='sfwebbtn';b.textContent='Web images';b.title='Search pictures on several engines, see the source, and add them to the current slide';b.onclick=()=>p.hidden?open():(p.hidden=true);
 const a=$('#dsb');if(a)a.after(b);else document.querySelector('header').append(b)}

/* ---------- Wikipedia articles: search, pick facts, put them on a slide with the source ---------- */
const CE=' contenteditable="true"',enc=encodeURIComponent;
const LANGS=[['en','English'],['ar','العربية'],['es','Español'],['fr','Français'],['de','Deutsch'],['pt','Português'],['it','Italiano'],['ru','Русский'],['tr','Türkçe'],['hi','हिन्दी'],['ur','اردو'],['fa','فارسی'],['id','Indonesia'],['zh','中文'],['ja','日本語'],['ko','한국어']];
$('#wlang').innerHTML=LANGS.map(([c,n])=>`<option value="${c}"${c===lang?' selected':''}>${n}</option>`).join('');
const WAPI=()=>'https://'+lang+'.wikipedia.org/w/api.php';
const wurl=t=>'https://'+lang+'.wikipedia.org/wiki/'+enc(String(t).replace(/ /g,'_'));
const SKIP=/^(references|external links|see also|notes|further reading|bibliography|sources|citations|footnotes|مراجع|وصلات خارجية|انظر أيضا|ملاحظات|مصادر|referencias|enlaces externos|ver también|notas|références|liens externes|voir aussi|notes et références|einzelnachweise|weblinks|literatur|siehe auch|anmerkungen)/i;
let sentsOf=t=>String(t||'').replace(/\[\d+\]|\[[a-z]\]/g,'').replace(/\s*\n+\s*/g,' ').split(/(?<=[.!?؟])\s+(?![a-zа-я])|(?<=。)/u).map(x=>x.trim()).filter(x=>x.length>25&&x.length<460);
const short=x=>x.length>200?x.slice(0,Math.max(60,x.lastIndexOf(' ',190))).replace(/[,;:\s]+$/,'')+'…':x;
const secSents=sc=>sc.s||(sc.s=sentsOf(sc.t));
function setCap(S1,s,bg){S1.querySelectorAll('[data-wcap]').forEach(e=>e.remove());const t=[s.capPic,s.capTxt].filter(Boolean).join('  |  ');if(!t)return;
 S1.insertAdjacentHTML('beforeend',`<div data-wcap="1" style="position:absolute;left:56px;bottom:14px;max-width:80%;font-size:11px;line-height:1.3;opacity:.75;z-index:3;${(bg||S1.dataset.bgi)?'color:#fff;':''}">${esc(t)}</div>`)}
function setMode(m){mode=m;$('#wmP').className='btn'+(m==='pic'?' p':'');$('#wmA').className='btn'+(m==='art'?' p':'');
 $('#wlang').hidden=m!=='art';$('#wsrc').hidden=m==='art';p.querySelector('.wk').hidden=m==='art';
 $('#wq').placeholder=m==='art'?'Search Wikipedia, e.g. photosynthesis':'Search pictures, e.g. solar panels school bus';
 const g=$('#wgrid');g.classList.toggle('art',m==='art');
 if(m==='art'){g.innerHTML=ares.map(acard).join('');p.querySelectorAll('.wi').forEach(x=>x.classList.toggle('on',+x.dataset.i===apicked));adetail();status(ares.length?ares.length+' articles. Click one to choose the facts you want.':'Type a topic and press Search to find Wikipedia articles.')}
 else{g.innerHTML=res.map((r,i)=>card(r,i)).join('');p.querySelectorAll('.wi').forEach(x=>x.classList.toggle('on',+x.dataset.i===picked));detail();status(res.length?res.length+' pictures.':'Type a topic and press Search.')}}
function acard(r,i){return`<button class="wi wa" data-i="${i}" title="${esc(r.title)}"><div class="aw">${r.thumb?`<img src="${esc(r.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div><b dir="auto">${esc(r.title)}</b><span dir="auto">${esc((r.text||'').slice(0,220))}</span></div></div></button>`}
async function asearch(){const q=$('#wq').value.trim();if(q.length<2){status('Type at least two letters.','err');return}
 const my=++agen;ares=[];apicked=null;AF=null;$('#wgrid').innerHTML='';adetail();status('Searching Wikipedia ('+lang+')…');
 try{const j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&generator=search&gsrlimit=15&gsrsearch='+enc(q)+'&prop=extracts|pageimages|info&exintro=1&explaintext=1&exlimit=max&piprop=thumbnail&pithumbsize=800&pilimit=15&inprop=url');
  if(my!==agen)return;
  ares=Object.values((j.query||{}).pages||{}).sort((a,b)=>(a.index||0)-(b.index||0)).map(x=>({title:x.title,text:(x.extract||'').trim(),thumb:(x.thumbnail&&x.thumbnail.source)||'',url:x.fullurl||wurl(x.title),lang}));
  if(mode==='art'){$('#wgrid').innerHTML=ares.map(acard).join('')}
  status(ares.length?'Found '+ares.length+' articles. Click one to choose the facts you want.':'No articles found. Try other words or another language.',ares.length?'ok':'err')}
 catch(e){if(my===agen)status('Wikipedia search failed ('+String(e&&e.message||e).slice(0,40)+').','err')}}
function apick(i){apicked=i;const r=ares[i];AF={r,secs:[{n:'Introduction',t:r.text}],si:0,chk:new Set(),full:0};secSents(AF.secs[0]).slice(0,3).forEach(x=>AF.chk.add(x));
 p.querySelectorAll('.wi').forEach(x=>x.classList.toggle('on',+x.dataset.i===apicked));adetail()}
function adetail(){const d=$('#wdet');
 if(mode!=='art')return;
 if(!AF){d.innerHTML='<div class="em">Search Wikipedia, click an article, then tick the sentences you want. They become a slide with the source and license credited.</div>';return}
 const r=AF.r,sc=AF.secs[AF.si],ss=secSents(sc);
 d.innerHTML=`<h3 dir="auto">${esc(r.title)}</h3>
 <div class="bt"><select id="wsec" aria-label="Section">${AF.secs.map((x,i)=>`<option value="${i}"${i===AF.si?' selected':''}>${esc(x.n)} (${secSents(x).length})</option>`).join('')}</select>${AF.full?'':'<button class="btn" id="wfull" type="button">Load full article</button>'}</div>
 <div class="bt"><button class="btn" id="wnum" type="button">Pick numbers &amp; dates</button><button class="btn" id="wall" type="button">All</button><button class="btn" id="wnone" type="button">None</button></div>
 <ul class="fl">${ss.length?ss.map((x,k)=>`<li><label><input type="checkbox" data-k="${k}"${AF.chk.has(x)?' checked':''}><span dir="auto">${esc(x)}</span></label></li>`).join(''):'<li>No sentences in this part.</li>'}</ul>
 ${r.thumb?'<label><input type="checkbox" id="wimgA" checked> Include the article picture on a new slide</label>':''}
 <label><input type="checkbox" id="wcap"${capOn()?' checked':''}> Print the source as a small caption on the slide</label>
 <div class="sm" id="wcnt"></div>
 <div class="bt"><button class="btn p" id="wnew" type="button">New slide from selection</button><button class="btn" id="wcur" type="button">Add to this slide</button><button class="btn" id="wnotes" type="button">Add to speaker notes</button></div>
 <div class="sm">Source: <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(lang+'.wikipedia.org')} ↗</a> · text © Wikipedia contributors, CC BY-SA 4.0. Article pictures can have their own license, so check the page.</div>`;
 acnt();
 $('#wfull')&&($('#wfull').onclick=aload);
 $('#wnum').onclick=()=>{ss.forEach(x=>{if(/\d/.test(x))AF.chk.add(x)});adetail()};
 $('#wall').onclick=()=>{ss.forEach(x=>AF.chk.add(x));adetail()};$('#wnone').onclick=()=>{ss.forEach(x=>AF.chk.delete(x));adetail()};
 $('#wnew').onclick=anew;$('#wcur').onclick=acur;$('#wnotes').onclick=anotes}
let picks=()=>AF?AF.secs.flatMap(secSents).filter(x=>AF.chk.has(x)):[];
function acnt(){const e=$('#wcnt');if(e){const n=picks().length;e.textContent=n?n+' sentence'+(n===1?'':'s')+' selected (a new slide shows the first 6, all go in the speaker notes).':'Nothing selected yet.'}}
p.addEventListener('change',e=>{const t=e.target;if(mode!=='art'||!AF)return;
 if(t.id==='wsec'){AF.si=+t.value;adetail()}
 else if(t.dataset&&t.dataset.k!=null){const x=secSents(AF.secs[AF.si])[+t.dataset.k];if(t.checked)AF.chk.add(x);else AF.chk.delete(x);acnt()}});
$('#wlang').addEventListener('change',e=>{lang=e.target.value;sj('sfweb-lang',lang);if(ares.length&&$('#wq').value.trim())asearch()});
async function aload(){if(!AF)return;const r=AF.r;status('Loading the full article…');
 try{const j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&prop=extracts&explaintext=1&exsectionformat=wiki&titles='+enc(r.title));
  const pg=Object.values((j.query||{}).pages||{})[0]||{},t=pg.extract||'',parts=t.split(/^\s*(=+)\s*(.+?)\s*\1\s*$/m),secs=[{n:'Introduction',t:parts[0]}];
  for(let i=1;i+2<parts.length+1;i+=3){const n=(parts[i+1]||'').trim(),b=(parts[i+2]||'').trim();if(n&&b&&!SKIP.test(n))secs.push({n,t:b})}
  AF.secs=secs;AF.full=1;AF.si=0;adetail();status('Full article loaded: '+(secs.length-1)+' sections. Pick one from the list.','ok')}
 catch(e){status('Could not load the full article ('+String(e&&e.message||e).slice(0,40)+').','err')}}
function wmeta(s){const r=AF.r;s.wikiTxt='“'+r.title+'” ('+lang+'.wikipedia.org)';s.wikiPage=r.url;
 const want=$('#wcap')?$('#wcap').checked:capOn();if(want)s.capTxt='Source: Wikipedia, “'+r.title+'” ('+lang+'.wikipedia.org), CC BY-SA 4.0';else delete s.capTxt}
const wnote=sel=>'Wikipedia: “'+AF.r.title+'”\n'+sel.join(' ')+'\nSource: '+AF.r.url+' (CC BY-SA 4.0)';
const addNote=(s,sel)=>{s.n=(s.n?String(s.n)+'\n\n':'')+wnote(sel)};
const thenSave=()=>{try{render();flushSave()}catch(e){}};
async function anew(){const sel=picks();if(!sel.length){status('Tick at least one sentence first.','err');return}
 const r=AF.r,base=deck.slides[cur]||{};status('Building the slide…');
 const pic=$('#wimgA')&&$('#wimgA').checked&&r.thumb,m=pic?await embed({full:r.thumb,thumb:r.thumb}):null;
 const li=sel.slice(0,6).map(x=>`<li${CE} dir="auto">${esc(short(x))}</li>`).join('');
 const h=`<div class="s"><h2${CE} dir="auto">${esc(r.title)}</h2><ul${m?' style="width:58%"':''}>${li}</ul>${m?`<img src="${esc(m.src)}" alt="${esc(r.title)}" style="position:absolute;right:56px;bottom:56px;width:32%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;box-shadow:0 8px 24px #0004;z-index:1">`:''}</div>`;
 const ns={h,...(base.th?{th:base.th}:{})};addNote(ns,sel);wmeta(ns);if(m){ns.imgBy='Wikipedia · article image';ns.imgPage=r.url}
 const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),Object.assign({},ns,{capPic:m?'Picture: Wikipedia article image (check the page for its license)':''}),0);ns.h=dv.innerHTML;if(m)ns.capPic='Picture: Wikipedia article image (check the page for its license)';
 deck.slides.splice(cur+1,0,ns);try{typeof go==='function'?go(cur+1):render()}catch(e){}try{flushSave()}catch(e){}
 status('New slide added after slide '+cur+'. '+(sel.length>6?'Only the first 6 sentences are on the slide; all '+sel.length+' are in the speaker notes. ':'')+'Source: '+r.url,'ok')}
function acur(){const sel=picks();if(!sel.length){status('Tick at least one sentence first.','err');return}
 const s=deck.slides[cur];if(!s){status('There is no slide open.','err');return}if(s.lk){status('This slide is locked.','err');return}
 const d=document.createElement('div');d.innerHTML=s.h;const S1=d.querySelector('.s')||flow(d);
 const items=sel.slice(0,4).map(x=>`<li${CE} dir="auto">${esc(short(x))}</li>`).join('');
 const ul=[...S1.querySelectorAll('ul')].pop();if(ul)ul.insertAdjacentHTML('beforeend',items);else S1.insertAdjacentHTML('beforeend',`<ul style="max-width:60%">${items}</ul>`);
 addNote(s,sel);wmeta(s);setCap(S1,s,0);s.h=d.innerHTML;thenSave();
 status('Added '+Math.min(4,sel.length)+' bullet(s) to slide '+(cur+1)+' and all selected text to its notes. Source: '+AF.r.url,'ok')}
function anotes(){const sel=picks();if(!sel.length){status('Tick at least one sentence first.','err');return}
 const s=deck.slides[cur];if(!s){status('There is no slide open.','err');return}if(s.lk){status('This slide is locked.','err');return}
 addNote(s,sel);wmeta(s);const d=document.createElement('div');d.innerHTML=s.h;const S1=d.querySelector('.s');if(S1){setCap(S1,s,0);s.h=d.innerHTML}thenSave();
 status('Added to the speaker notes of slide '+(cur+1)+'. Source: '+AF.r.url,'ok')}
$('#wmP').onclick=()=>setMode('pic');$('#wmA').onclick=()=>setMode('art');
{const b2=document.createElement('button');b2.className='btn';b2.id='sfwikibtn';b2.textContent='Wikipedia';b2.title='Search Wikipedia articles and use facts in your slides, with the source';
 b2.onclick=()=>{if(p.hidden)open();setMode('art')};const a2=$('#sfwebbtn');if(a2)a2.after(b2)}
/* ===== Wikipedia step 1: smart search ===== */
{
const WC=new Map(),HK='sfweb-wrecent';let recent=lj(HK,[]),sugT=0;
const ext=document.createElement('div');ext.className='wext';ext.id='wext';ext.hidden=true;
ext.innerHTML='<datalist id="wsug"></datalist><div class="wrc" id="wrc"></div><div class="wrc" id="wdym"></div>';
$('#wsrc').after(ext);$('#wq').setAttribute('list','wsug');
{const s=document.createElement('style');s.textContent='#sfweb .wext{padding:2px 12px}#sfweb .wrc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;margin:3px 0}#sfweb .wrc:empty{display:none}#sfweb .wrc button{font-size:12px;padding:3px 10px;border-radius:99px}#sfweb .wdis{font-size:11px;opacity:.7;font-style:normal}';document.head.append(s)}
const runQ=q=>{$('#wq').value=q;asearch()};
function drawRecent(){const r=$('#wrc');r.innerHTML='<button class="btn" id="wrnd" type="button" title="Open a random article">Random</button>'+recent.map(q=>`<button class="btn" data-q="${esc(q)}" type="button">🕘 ${esc(q)}</button>`).join('')+(recent.length?'<button class="btn" id="wrclr" type="button" aria-label="Clear recent searches">✕</button>':'');
 r.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>runQ(b.dataset.q));
 $('#wrnd').onclick=async()=>{status('Finding a random article…');try{const j=await J(WAPI()+'?action=query&format=json&origin=*&list=random&rnnamespace=0&rnlimit=1');const t=((j.query||{}).random||[])[0];if(t)runQ(t.title);else status('No random article came back.','err')}catch(e){status('Random article failed. Check your connection.','err')}};
 const c=$('#wrclr');if(c)c.onclick=()=>{recent=[];sj(HK,recent);drawRecent()}}
const remember=q=>{recent=[q,...recent.filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,6);sj(HK,recent);drawRecent()};
drawRecent();
$('#wq').addEventListener('input',()=>{if(mode!=='art')return;clearTimeout(sugT);const q=$('#wq').value.trim();if(q.length<2)return;
 sugT=setTimeout(async()=>{try{const j=await J(WAPI()+'?action=opensearch&format=json&origin=*&limit=8&search='+enc(q),0,6000);$('#wsug').innerHTML=(j[1]||[]).map(t=>`<option value="${esc(t)}"></option>`).join('')}catch(e){}},250)});
const _sm=setMode;setMode=function(m){_sm(m);ext.hidden=m!=='art'};
const _ac=acard;acard=(r,i)=>_ac(r,i).replace('</b>','</b>'+(r.dis?' <i class="wdis">· disambiguation page</i>':''));
async function didYouMean(q,my){try{const j=await J(WAPI()+'?action=query&format=json&origin=*&list=search&srlimit=1&srinfo=suggestion&srprop=&srsearch='+enc(q),0,7000);const s=((j.query||{}).searchinfo||{}).suggestion;if(s&&my===agen){$('#wdym').innerHTML='Did you mean <button class="btn" type="button">'+esc(s)+'</button>?';$('#wdym button').onclick=()=>runQ(s)}}catch(e){}}
asearch=async function(){const q=$('#wq').value.trim();if(q.length<2){status('Type at least two letters.','err');return}
 const my=++agen;ares=[];apicked=null;AF=null;$('#wgrid').innerHTML='';adetail();$('#wdym').innerHTML='';status('Searching Wikipedia ('+lang+')…');
 try{const key=lang+'|'+q.toLowerCase();let list=WC.get(key);
  if(!list){const j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&generator=search&gsrlimit=15&gsrsearch='+enc(q)+'&prop=extracts|pageimages|pageprops|info&exintro=1&explaintext=1&exlimit=max&piprop=thumbnail&pithumbsize=800&pilimit=15&ppprop=disambiguation&inprop=url');
   if(my!==agen)return;
   list=Object.values((j.query||{}).pages||{}).sort((a,b)=>(a.index||0)-(b.index||0)).map(x=>({title:x.title,text:(x.extract||'').trim(),thumb:(x.thumbnail&&x.thumbnail.source)||'',url:x.fullurl||wurl(x.title),lang,dis:!!(x.pageprops&&'disambiguation' in x.pageprops),rev:x.lastrevid||0}));WC.set(key,list)}
  if(my!==agen)return;
  ares=list.slice().sort((a,b)=>(a.dis?1:0)-(b.dis?1:0));
  if(mode==='art')$('#wgrid').innerHTML=ares.map(acard).join('');
  if(ares.length){remember(q)}else didYouMean(q,my);
  if(ares.length&&ares.length<3)didYouMean(q,my);
  status(ares.length?'Found '+ares.length+' articles'+(ares.some(a=>a.dis)?' (disambiguation pages moved to the end)':'')+'. Click one to choose the facts you want.':'No articles found. Try other words or another language.',ares.length?'ok':'err')}
 catch(e){if(my===agen)status(navigator.onLine===false?'You are offline. Connect and press Search again.':'Wikipedia search failed ('+String(e&&e.message||e).slice(0,40)+'). Press Search to retry.','err')}};

}
/* ===== Wikipedia step 2: reading and picking ===== */
{
const ABBR=/(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|Mt|Jr|Sr|vs|No|Nos|Inc|Ltd|Co|Corp|Gen|Col|Sgt|Capt|Lt|Rev|Hon|Fig|approx|ca|al|etc|Vol|Dept|Ave|Gov|Sen|Rep)|\b[A-Z]|\b(?:e\.g|i\.e|U\.S|U\.K|U\.N|a\.m|p\.m|B\.C|A\.D))\.$/;
sentsOf=t=>{const raw=String(t||'').replace(/\[\d+\]|\[[a-z]\]/g,'').replace(/\s*\n+\s*/g,' ').split(/(?<=[.!?؟])\s+(?![a-zа-я])|(?<=。)/u),out=[];
 for(const x of raw){const y=x.trim();if(!y)continue;const last=out.length?out[out.length-1]:'';if(last&&ABBR.test(last)&&last.length<400)out[out.length-1]=last+' '+y;else out.push(y)}
 return out.filter(x=>x.length>25&&x.length<460)};
let CLEAN=lj('sfweb-wclean',1)!==0&&lj('sfweb-wclean',1)!==false,FQ='',HITS=[];
const cleanTxt=x=>{let y=String(x);for(let i=0;i<3;i++)y=y.replace(/\s*\([^()]*\)/g,'').replace(/\s*\[[^\[\]]*\]/g,'');return y.replace(/\s+([,.;:])/g,'$1').replace(/\s{2,}/g,' ').replace(/^[,;:\s]+/,'').trim()};
const _pk=picks;picks=()=>{const a=_pk();return CLEAN?a.map(cleanTxt).filter(x=>x.length>20):a};
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const score=(x,i)=>(/\d/.test(x)?2:0)+(/\b(1[0-9]{3}|20[0-9]{2})\b/.test(x)?1:0)+(i===0?2:0)+(x.length>=60&&x.length<=200?1:0)-((x.match(/\(/g)||[]).length>2?1:0)-(/^(He|She|It|They|This|These|Its|His|Her)\b/.test(x)?.5:0);
function smartPick(){const sc=AF.secs[AF.si],ss=secSents(sc);ss.forEach(x=>AF.chk.delete(x));
 ss.map((x,i)=>[x,score(x,i)]).sort((a,b)=>b[1]-a[1]).slice(0,4).forEach(([x])=>AF.chk.add(x));adetail();status('Smart pick chose the 4 most useful sentences (numbers, dates, definitions).','ok')}
function applyFind(){const ul=p.querySelector('#wdet .fl');if(!ul||!FQ)return;const q=FQ.toLowerCase();HITS=[];
 AF.secs.forEach(sc=>secSents(sc).forEach(x=>{if(x.toLowerCase().includes(q))HITS.push([x,sc.n])}));
 const rx=new RegExp(reEsc(esc(FQ)),'gi');
 ul.innerHTML=HITS.length?HITS.map(([x,n],k)=>`<li><label><input type="checkbox" data-f="${k}"${AF.chk.has(x)?' checked':''}><span dir="auto">${esc(x).replace(rx,m=>'<mark>'+m+'</mark>')}</span> <em class="wdis">${esc(n)}</em></label></li>`).join(''):'<li>No match'+(AF.full?'.':'. Load the full article to search every section.')+'</li>'}
const _ad=adetail;adetail=function(){_ad();if(mode!=='art'||!AF)return;const ul=p.querySelector('#wdet .fl');if(!ul)return;
 ul.insertAdjacentHTML('beforebegin',`<div class="bt"><input type="search" id="wfind" placeholder="Find in article…" aria-label="Find in article" value="${esc(FQ)}" style="flex:1;min-width:0"><button class="btn" id="wsmart" type="button" title="Pick the most useful sentences of this section">Smart pick</button></div><label><input type="checkbox" id="wclean"${CLEAN?' checked':''}> Remove (brackets) and notes from slide text</label>`);
 $('#wsmart').onclick=smartPick;
 $('#wfind').oninput=e=>{FQ=e.target.value.trim();if(FQ)applyFind();else adetail()};
 $('#wclean').onchange=e=>{CLEAN=e.target.checked;sj('sfweb-wclean',CLEAN?1:0);acnt()};
 if(FQ)applyFind()};
p.addEventListener('change',e=>{const t=e.target;if(mode==='art'&&AF&&t.dataset&&t.dataset.f!=null){const x=(HITS[+t.dataset.f]||[])[0];if(x){if(t.checked)AF.chk.add(x);else AF.chk.delete(x);acnt()}}});
const _cn=acnt;acnt=function(){_cn();const e=$('#wcnt');if(!e)return;const a=picks(),w=a.join(' ').split(/\s+/).filter(Boolean).length;if(a.length)e.textContent+=' About '+w+' words, '+Math.max(5,Math.round(w/130*60))+' s spoken.'};
$('#wlang').addEventListener('change',()=>{FQ=''});
{const s=document.createElement('style');s.textContent='#sfweb .wd mark{background:#ffe27a;color:#111;border-radius:3px;padding:0 1px}#sfweb .wd .bt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}';document.head.append(s)}
window.sfWk=Object.assign(window.sfWk||{},{cleanTxt,clean:()=>CLEAN});

}
/* ===== Wikipedia step 3: slide layouts ===== */
{
const STYLES=[['bul','Bullets (classic)'],['def','Definition + points'],['num','Key numbers'],['tl','Timeline of dates'],['card','Key point cards'],['sec','One slide per section']];
let STY=lj('sfweb-wstyle','bul');if(!STYLES.some(s=>s[0]===STY))STY='bul';
const cut=(x,n)=>x.length>n?x.slice(0,Math.max(30,x.lastIndexOf(' ',n-5))).replace(/[,;:\s]+$/,'')+'…':x;
const NUMRX=/(?:[$€£₹]\s?)?\d[\d,]*(?:\.\d+)?(?:\s?(?:%|percent|billion|million|trillion|thousand|km|kg|tonnes?))?/g;
const li=a=>a.map(x=>`<li${CE} dir="auto">${esc(short(x))}</li>`).join('');
const grid=(n,inner)=>`<div class="cols" style="grid-template-columns:repeat(${n},1fr);gap:22px;margin-top:18px">${inner}</div>`;
const wrap=(t,body)=>`<div class="s" style="justify-content:flex-start;padding-top:56px"><h2${CE} dir="auto">${esc(t)}</h2>${body}</div>`;
function layout(style,sel,r,m){
 if(style==='def'){const [d,...rest]=sel;return wrap(r.title,`<p${CE} dir="auto" style="font-size:26px;line-height:1.35;max-width:${m?'58%':'90%'};margin:6px 0 14px">${esc(cut(d,230))}</p>${rest.length?`<ul${CE}${m?' style="width:58%"':''}>${li(rest.slice(0,4))}</ul>`:''}`)}
 if(style==='num'){const o=[];sel.forEach(x=>{for(const t of (x.match(NUMRX)||[]).map(z=>z.trim())){if(t.length<2||/^(1[0-9]{3}|20[0-9]{2})$/.test(t))continue;o.push([t,x]);break}});
  if(o.length<2)return{err:'Key numbers needs at least 2 selected sentences that contain a number (not just a year). Tick more, or use "Pick numbers & dates".'};
  const a=o.slice(0,4);return wrap(r.title,grid(a.length,a.map(([t,x])=>`<div class="card"><div class="big"${CE} style="font-size:${t.length>7?44:t.length>4?60:76}px">${esc(t)}</div><p${CE} dir="auto">${esc(cut(x,100))}</p></div>`).join('')))}
 if(style==='tl'){const o=[];sel.forEach(x=>{const y=x.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);if(y)o.push([+y[1],x])});
  if(o.length<2)return{err:'Timeline needs at least 2 selected sentences that contain a year. Tick more, or use "Pick numbers & dates".'};
  const a=o.sort((p,q)=>p[0]-q[0]).slice(0,5);return wrap(r.title+': timeline',`<div class="tl" style="grid-template-columns:repeat(${a.length},1fr)">${a.map(([y,x])=>`<div><h3${CE}>${y}</h3><p${CE} dir="auto" style="font-size:17px">${esc(cut(x,110))}</p></div>`).join('')}</div>`)}
 if(style==='card'){const a=sel.slice(0,3);return wrap(r.title,grid(a.length,a.map(x=>`<div class="card"><p${CE} dir="auto" style="font-size:20px">${esc(cut(x,150))}</p></div>`).join('')))}
 return wrap(r.title,`<ul${CE}${m?' style="width:58%"':''}>${li(sel.slice(0,6))}</ul>`)}
const capIt=ns=>{const dv=document.createElement('div');dv.innerHTML=ns.h;const S1=dv.querySelector('.s');if(S1){setCap(S1,ns,0);ns.h=dv.innerHTML}};
anew=async function(){const sel=picks();if(!sel.length){status('Tick at least one sentence first.','err');return}
 const r=AF.r,base=deck.slides[cur]||{},st=STY;let pages=[];status('Building the slide…');
 if(st==='sec'){AF.secs.forEach(sc=>{const a=secSents(sc).filter(x=>AF.chk.has(x)).map(x=>sfWk.clean()?sfWk.cleanTxt(x):x).filter(x=>x.length>20);if(a.length)pages.push({h:wrap(r.title+' · '+sc.n,`<ul${CE}>${li(a.slice(0,5))}</ul>`),sel:a})});
  if(!pages.length){status('Nothing to build.','err');return}}
 else{const pic=(st==='bul'||st==='def')&&$('#wimgA')&&$('#wimgA').checked&&r.thumb,m=pic?await embed({full:r.thumb,thumb:r.thumb}):null;
  const h=layout(st,sel,r,m);if(h.err){status(h.err,'err');return}
  pages=[{h:m?h.replace(/<\/div>$/,`<img src="${esc(m.src)}" alt="${esc(r.title)}" style="position:absolute;right:56px;bottom:56px;width:32%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;box-shadow:0 8px 24px #0004;z-index:1"></div>`):h,sel,m}]}
 let at=cur;for(const pg of pages){const ns={h:pg.h,...(base.th?{th:base.th}:{})};addNote(ns,pg.sel);wmeta(ns);
  if(pg.m){ns.imgBy='Wikipedia · article image';ns.imgPage=r.url;ns.capPic='Picture: Wikipedia article image (check the page for its license)'}
  capIt(ns);deck.slides.splice(++at,0,ns)}
 try{typeof go==='function'?go(cur+1):render()}catch(e){}try{flushSave()}catch(e){}
 status(pages.length+' slide'+(pages.length>1?'s':'')+' added after slide '+(cur+1)+' ('+(STYLES.find(s=>s[0]===st)||[0,'Bullets'])[1]+'). Source: '+r.url,'ok')};
const _ad3=adetail;adetail=function(){_ad3();if(mode!=='art'||!AF)return;const c=$('#wcnt');if(!c)return;
 c.insertAdjacentHTML('beforebegin',`<label>Slide style <select id="wstyle" aria-label="Slide style">${STYLES.map(([k,n])=>`<option value="${k}"${k===STY?' selected':''}>${n}</option>`).join('')}</select></label>`);
 $('#wstyle').onchange=e=>{STY=e.target.value;sj('sfweb-wstyle',STY)};$('#wnew').onclick=anew};

}
/* ===== Wikipedia step 4: citations and sources ===== */
{
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const dnow=()=>{const d=new Date();return{y:d.getFullYear(),m:d.getMonth(),d:d.getDate(),iso:d.toISOString().slice(0,10)}};
const dshort=iso=>{const [y,m,d]=iso.split('-').map(Number);return d+' '+MON[m-1].slice(0,3)+' '+y};
const perma=r=>r.rev?'https://'+(r.lang||lang)+'.wikipedia.org/w/index.php?title='+enc(String(r.title).replace(/ /g,'_'))+'&oldid='+r.rev:r.url;
const _wm=wmeta;wmeta=function(s){_wm(s);const r=AF.r,t=dnow();s.wikiRev=r.rev||0;s.wikiAcc=t.iso;if(s.capTxt)s.capTxt+=', accessed '+dshort(t.iso)};
const FMTS=[['apa','APA'],['mla','MLA'],['chicago','Chicago'],['credit','Attribution line']];
let CF=lj('sfweb-wcf','apa');
function cite(f,r){const t=dnow(),u=perma(r),T=r.title;
 if(f==='mla')return`“${T}.” Wikipedia, Wikimedia Foundation, ${t.d} ${MON[t.m].slice(0,3)}. ${t.y}, ${u}.`;
 if(f==='chicago')return`Wikipedia, s.v. “${T},” accessed ${MON[t.m]} ${t.d}, ${t.y}, ${u}.`;
 if(f==='credit')return`“${T}” by Wikipedia contributors, ${(r.lang||lang)}.wikipedia.org, licensed under CC BY-SA 4.0 (${u}).`;
 return`${T}. (${t.y}, ${MON[t.m]} ${t.d}). In Wikipedia. ${u}`}
async function copyTxt(x){try{await navigator.clipboard.writeText(x);return 1}catch(e){try{const a=document.createElement('textarea');a.value=x;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e2){return 0}}}
const used=()=>{const m=new Map();(deck.slides||[]).forEach(s=>{if(/data-wsrc/.test(s.h||''))return;[[s.wikiPage,s.wikiTxt,s.wikiRev],[s.wikiPage2,s.wikiTxt2,s.wikiRev2],...(s.wikiMore||[]).map(m=>[m.u,m.t,m.r])].forEach(([k,w,rv])=>{if(!k||m.has(k))return;const t=(String(w||'').match(/“(.+?)”/)||[])[1]||decodeURIComponent(k.split('/wiki/')[1]||k).replace(/_/g,' ');m.set(k,{t,url:k,rev:rv||0,acc:s.wikiAcc||dnow().iso,host:(k.match(/\/\/([^/]+)/)||[])[1]||''})})});return[...m.values()]}
function sourcesSlide(){const a=used();if(!a.length){status('No Wikipedia source is used in this deck yet. Add a slide from an article first.','err');return}
 const li=a.map(x=>`<li${CE} dir="auto"><a href="${esc(x.rev?x.url.replace(/\/wiki\/.*/,'')+'/w/index.php?title='+enc(x.url.split('/wiki/')[1]||'')+'&oldid='+x.rev:x.url)}">${esc(x.t)}</a> · ${esc(x.host)} · accessed ${esc(dshort(x.acc))}</li>`).join('');
 const h=`<div class="s" data-wsrc="1" style="justify-content:flex-start;padding-top:56px"><h2${CE}>Sources</h2><ul${CE} style="font-size:${a.length>6?16:20}px">${li}</ul><p${CE} style="font-size:13px;opacity:.7;margin-top:14px">Text from Wikipedia contributors, available under CC BY-SA 4.0. Pictures can have their own licenses.</p></div>`;
 const i=deck.slides.findIndex(s=>/data-wsrc/.test(s.h||'')),base=deck.slides[cur]||{};
 if(i>=0){deck.slides[i].h=h;try{typeof go==='function'?go(i):render()}catch(e){}status('Sources slide updated ('+a.length+' article'+(a.length>1?'s':'')+').','ok')}
 else{deck.slides.push({h,...(base.th?{th:base.th}:{})});try{typeof go==='function'?go(deck.slides.length-1):render()}catch(e){}status('Sources slide added at the end ('+a.length+' article'+(a.length>1?'s':'')+').','ok')}
 try{flushSave()}catch(e){}}
const wt=document.createElement('div');wt.className='wrc';wt.id='wtools';$('#wrc').after(wt);
function drawTools(){const n=used().length;wt.innerHTML=`<button class="btn" id="wsrcs" type="button" title="Add or refresh a Sources slide listing every Wikipedia article used">Sources slide</button><span class="wdis">${n?n+' Wikipedia source'+(n>1?'s':'')+' used in this deck':'No Wikipedia sources used yet'}</span>`;$('#wsrcs').onclick=()=>{sourcesSlide();drawTools()}}
drawTools();
const _ad4=adetail;adetail=function(){_ad4();drawTools();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<div class="bt"><select id="wcf" aria-label="Citation style">${FMTS.map(([k,n])=>`<option value="${k}"${k===CF?' selected':''}>${n}</option>`).join('')}</select><button class="btn" id="wcc" type="button">Copy citation</button></div>`);
 $('#wcf').onchange=e=>{CF=e.target.value;sj('sfweb-wcf',CF)};
 $('#wcc').onclick=async()=>{const x=cite(CF,AF.r);status(await copyTxt(x)?'Citation copied: '+x.slice(0,80)+'…':'Could not copy. Citation: '+x,'ok')}};
window.sfWk=Object.assign(window.sfWk||{},{cite:(f,r)=>cite(f,r||AF.r),sourcesSlide,used});

}
/* ===== Wikipedia step 5: extras and final polish ===== */
{
let PIN=null;const runQ5=q=>{$("#wq").value=q;asearch()};
const rel=document.createElement('div');rel.className='wrc';rel.id='wrel';$('#wtools').after(rel);
{const s=document.createElement('style');s.textContent='@media(max-width:700px){#sfweb .wext button,#sfweb .wd .btn{min-height:38px}}#sfweb .wrel-h{font-size:12px;opacity:.7}';document.head.append(s)}
async function related(title){rel.innerHTML='<span class="wrel-h">Related articles…</span>';
 try{const j=await J(WAPI()+'?action=query&format=json&origin=*&list=search&srnamespace=0&srlimit=8&srprop=&srsearch='+enc('morelike:'+title),0,8000);const t=((j.query||{}).search||[]).map(x=>x.title).filter(x=>x!==title).slice(0,6);
  if(!AF||AF.r.title!==title)return;rel.innerHTML=t.length?'<span class="wrel-h">Related:</span>'+t.map(x=>`<button class="btn" data-t="${esc(x)}" type="button">${esc(x)}</button>`).join(''):'';rel.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>runQ5(b.dataset.t))}catch(e){rel.innerHTML=''}}
async function langs(title,box){try{const j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&prop=langlinks&lllimit=500&titles='+enc(title),0,8000);const pg=Object.values((j.query||{}).pages||{})[0]||{};
  const ll=(pg.langlinks||[]).filter(x=>LANGS.some(l=>l[0]===x.lang));if(!ll.length||!AF||AF.r.title!==title)return;
  box.innerHTML='<option value="">Read in another language…</option>'+ll.map(x=>`<option value="${esc(x.lang)}|${esc(x['*'])}">${esc((LANGS.find(l=>l[0]===x.lang)||[0,x.lang])[1])} · ${esc(x['*'])}</option>`).join('');box.hidden=false;
  box.onchange=()=>{const [lc,tt]=box.value.split('|');if(!lc)return;lang=lc;sj('sfweb-lang',lang);$('#wlang').value=lc;runQ5(tt)}}catch(e){}}
function compareSlide(){const A=PIN,r=AF.r,sel=picks().slice(0,3);if(!sel.length){status('Tick at least one sentence for "'+r.title+'" first.','err');return}
 const col=(t,a)=>`<div class="card"><h3${CE} dir="auto">${esc(t)}</h3><ul${CE} style="font-size:19px">${a.map(x=>`<li${CE} dir="auto">${esc(short(x))}</li>`).join('')}</ul></div>`;
 const h=`<div class="s" style="justify-content:flex-start;padding-top:56px"><h2${CE} dir="auto">${esc(A.r.title)} vs ${esc(r.title)}</h2><div class="cols">${col(A.r.title,A.sel)}${col(r.title,sel)}</div></div>`;
 const base=deck.slides[cur]||{},ns={h,...(base.th?{th:base.th}:{})};ns.n='Wikipedia: “'+A.r.title+'”\n'+A.sel.join(' ')+'\nSource: '+A.r.url+' (CC BY-SA 4.0)\n\nWikipedia: “'+r.title+'”\n'+sel.join(' ')+'\nSource: '+r.url+' (CC BY-SA 4.0)';
 wmeta(ns);ns.wikiPage2=A.r.url;ns.wikiTxt2='“'+A.r.title+'” ('+(A.r.lang||lang)+'.wikipedia.org)';ns.wikiRev2=A.r.rev||0;
 if(ns.capTxt)ns.capTxt='Sources: Wikipedia, “'+A.r.title+'” and “'+r.title+'”, CC BY-SA 4.0';
 const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;
 deck.slides.splice(cur+1,0,ns);PIN=null;try{typeof go==='function'?go(cur+1):render()}catch(e){}try{flushSave()}catch(e){}status('Comparison slide added after slide '+(cur+1)+'.','ok');adetail()}
const _ad5=adetail;adetail=function(){_ad5();if(mode!=='art')return;if(!AF){rel.innerHTML='';return}
 const same=PIN&&PIN.r.title===AF.r.title;
 const sm=[...$('#wdet').querySelectorAll('.bt')].pop();if(!sm)return;
 sm.insertAdjacentHTML('afterend',`<div class="bt"><button class="btn" id="wpin" type="button">${PIN&&!same?'Compare with “'+esc(PIN.r.title.slice(0,24))+'”':'Pin to compare'}</button><select id="wlx" aria-label="Read in another language" hidden></select></div>`);
 $('#wpin').onclick=()=>{if(PIN&&!same)compareSlide();else{const s=picks().slice(0,3);if(!s.length){status('Tick a few sentences first, then pin this article.','err');return}PIN={r:AF.r,sel:s};status('Pinned “'+AF.r.title+'”. Open another article, tick sentences, then press Compare.','ok');adetail()}};
 if(AF._rl!==1){AF._rl=1;related(AF.r.title)}
 langs(AF.r.title,$('#wlx'))};
const _sm5=setMode;setMode=function(m){_sm5(m);if(m!=='art')rel.innerHTML=''};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk]'))hp.insertAdjacentHTML('beforeend','<table data-wk><tr><td>Wikipedia panel (improved)</td><td>Search: suggestions as you type, recent searches, \u201cDid you mean\u201d, random article, disambiguation pages moved last. Reading: smarter sentence splitting, find in article, \u2605 Smart pick, remove (brackets), word count and speaking time. Slides: bullets, definition + points, key numbers, timeline, key point cards, one slide per section. Sources: permalink with revision, access date, copy a citation (APA, MLA, Chicago, attribution line), and one-click Sources slide. Extras: related articles, read the same article in another language, pin two articles and make a comparison slide. Text from Wikipedia is CC BY-SA 4.0.</td></tr></table>')}catch(e){}
window.sfWikiVersion="step05-final";

}
/* ===== Wikipedia step 6: article pictures ===== */
{
let GAL=[];
const gcss=document.createElement('style');gcss.textContent='#sfweb .wgal{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#sfweb .wgal button{width:92px;height:70px;padding:0;overflow:hidden}#sfweb .wgal img{width:100%;height:100%;object-fit:cover}';document.head.append(gcss);
async function loadGal(box){box.textContent='Loading pictures…';
 try{const j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&generator=images&gimlimit=40&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1024&titles='+enc(AF.r.title),0,15000);
  GAL=Object.values((j.query||{}).pages||{}).map(pg=>{const i=(pg.imageinfo||[])[0];if(!i||!/jpe?g|png/.test(i.mime||'')||(i.width||0)<400)return null;const m=i.extmetadata||{};
   return{full:i.thumburl||i.url,title:(pg.title||'').replace(/^File:/,'').replace(/\.\w+$/,''),credit:((m.Artist&&String(m.Artist.value).replace(/<[^>]+>/g,'').slice(0,50))||'Wikimedia')+' · '+((m.LicenseShortName||{}).value||'see page'),page:i.descriptionurl}}).filter(Boolean).slice(0,12);
  box.innerHTML=GAL.length?'<div class="wgal">'+GAL.map((g,k)=>`<button class="btn" data-g="${k}" title="${esc(g.title+' — '+g.credit)}" type="button"><img src="${esc(g.full)}" alt="${esc(g.title)}" loading="lazy" referrerpolicy="no-referrer"></button>`).join('')+'</div><div class="sm">Tap a picture to put it on its own slide with its credit.</div>':'No usable pictures in this article.';
  box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>addPic(GAL[+b.dataset.g]))}
 catch(e){box.textContent='Could not load pictures ('+String(e&&e.message||e).slice(0,40)+').'}}
async function addPic(g){status('Adding the picture…');const m=await embed({full:g.full,thumb:g.full}),base=deck.slides[cur]||{};
 const ns={h:`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">${esc(AF.r.title)}</h2><img src="${esc(m.src)}" alt="${esc(g.title)}" style="max-height:62%;max-width:100%;object-fit:contain;border-radius:12px;align-self:center"></div>`,...(base.th?{th:base.th}:{})};
 ns.imgBy=g.credit;ns.imgPage=g.page;ns.capPic='Picture: '+g.title+', '+g.credit;
 const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;
 deck.slides.splice(cur+1,0,ns);try{typeof go==='function'?go(cur+1):render()}catch(e){}try{flushSave()}catch(e){}
 status('Picture slide added after slide '+(cur+1)+'. Credit: '+g.credit+'.','ok')}
const _ad6=adetail;adetail=function(){_ad6();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin','<details id="wgd"><summary>Article pictures</summary><div id="wgal"></div></details>');
 const d=$('#wgd');d.ontoggle=()=>{if(d.open&&AF&&AF._g!==1){AF._g=1;loadGal($('#wgal'))}}};
window.sfWikiVersion='step06-pictures';

}
/* ===== Wikipedia step 7: build a whole deck from one article ===== */
{
const DK='sfweb-wdk';let O=Object.assign({title:1,agenda:1,sources:1,pic:1,n:5,per:4},lj(DK,{}));let LAST=null;
const num=x=>/\d/.test(x),yr=x=>/\b(1[0-9]{3}|20[0-9]{2})\b/.test(x);
const sc7=(x,i)=>(num(x)?2:0)+(yr(x)?1:0)+(i===0?2:0)+(x.length>=60&&x.length<=200?1:0)-((x.match(/\(/g)||[]).length>2?1:0);
const cl=x=>(window.sfWk&&sfWk.clean&&sfWk.clean())?sfWk.cleanTxt(x):x;
const best=(sents,k)=>{const idx=sents.map((x,i)=>[x,i,sc7(x,i)]).sort((a,b)=>b[2]-a[2]).slice(0,k).sort((a,b)=>a[1]-b[1]);return idx.map(a=>cl(a[0])).filter(x=>x.length>20)};
const mk=(t,body)=>`<div class="s" style="justify-content:flex-start;padding-top:56px"><h2${CE} dir="auto">${esc(t)}</h2>${body}</div>`;
const lis=a=>a.map(x=>`<li${CE} dir="auto">${esc(short(x))}</li>`).join('');
const cut7=(x,n)=>x.length>n?x.slice(0,Math.max(30,x.lastIndexOf(' ',n-5))).replace(/[,;:\s]+$/,'')+'…':x;
const NR=/(?:[$€£₹]\s?)?\d[\d,]*(?:\.\d+)?(?:\s?(?:%|percent|billion|million|trillion|thousand|km|kg))?/;
function cardsFor(a){const o=[];a.forEach(x=>{const m=(x.match(NR)||[])[0];if(m&&m.trim().length>1&&!/^(1[0-9]{3}|20[0-9]{2})$/.test(m.trim()))o.push([m.trim(),x])});if(o.length<2)return null;
 const b=o.slice(0,3);return`<div class="cols" style="grid-template-columns:repeat(${b.length},1fr);gap:22px;margin-top:18px">${b.map(([t,x])=>`<div class="card"><div class="big"${CE} style="font-size:${t.length>7?44:t.length>4?60:76}px">${esc(t)}</div><p${CE} dir="auto">${esc(cut7(x,100))}</p></div>`).join('')}</div>`}
function plan(){if(!AF)return[];const secs=AF.secs.map((s,i)=>({s,i,n:i?secSents(s).length:secSents(s).length})).filter(o=>o.n>=2);
 const intro=secs.find(o=>o.i===0),rest=secs.filter(o=>o.i>0).sort((a,b)=>b.n-a.n).slice(0,O.n>=99?99:O.n).sort((a,b)=>a.i-b.i);
 return(intro?[intro]:[]).concat(rest)}
function est(){const e=$('#wdkest');if(!e)return;const n=plan().length+(O.title?1:0)+(O.agenda?1:0)+(O.sources?1:0);e.textContent=AF&&AF.full?'About '+n+' slides will be added.':'Sections load when you press Build (about '+(O.n>=99?'all':O.n+1)+' content slides).'}
async function buildDeck(){if(!AF){status('Open an article first.','err');return}
 if(!AF.full){await aload();if(!AF||!AF.full)return}
 {const d=$('#wdk');if(d)d.open=true}const start=cur;
 const r=AF.r,pl=plan();if(!pl.length){status('This article has too little text for a deck. Try another article.','err');return}
 status('Building the deck…');const base=deck.slides[cur]||{},mk0=[];let at=cur;
 const add=(h,notes,extra)=>{const ns={h,...(base.th?{th:base.th}:{})};if(notes)addNote(ns,notes);wmeta(ns);if(extra)Object.assign(ns,extra);
  const dv=document.createElement('div');dv.innerHTML=ns.h;const S1=dv.querySelector('.s');if(S1){setCap(S1,ns,0);ns.h=dv.innerHTML}deck.slides.splice(++at,0,ns);mk0.push(ns)};
 const intro=pl[0].i===0?best(secSents(AF.secs[0]),1)[0]:'';
 if(O.title){const m=O.pic&&r.thumb?await embed({full:r.thumb,thumb:r.thumb}):null;
  add(`<div class="s"><h1${CE} dir="auto" style="${m?'max-width:56%;':''}font-size:${r.title.length>24?54:68}px">${esc(r.title)}</h1><p${CE} dir="auto" style="${m?'max-width:56%;':''}opacity:.8">${esc(intro?cut7(intro,150):'From Wikipedia, the free encyclopedia')}</p>${m?`<img src="${esc(m.src)}" alt="${esc(r.title)}" style="position:absolute;right:56px;top:50%;transform:translateY(-50%);width:34%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;box-shadow:0 8px 24px #0004;z-index:1">`:''}</div>`,intro?[intro]:null,m?{imgBy:'Wikipedia · article image',imgPage:r.url,capPic:'Picture: Wikipedia article image (check the page for its license)'}:null)}
 if(O.agenda&&pl.length>2){add(mk('Agenda',`<ul${CE} style="font-size:26px">${lis(pl.map(o=>o.i===0?'Overview':AF.secs[o.i].n))}</ul>`),null)}
 pl.forEach((o,k)=>{const sc=AF.secs[o.i],sel=best(secSents(sc),O.per),t=o.i===0?'Overview':sc.n;if(!sel.length)return;
  const cards=k%3===2?cardsFor(sel):null;add(mk(t,cards||`<ul${CE}>${lis(sel)}</ul>`),sel)});
 if(O.sources&&typeof sfWk!=='undefined'&&sfWk.sourcesSlide){const had=deck.slides.some(x=>/data-wsrc/.test(x.h||''));sfWk.sourcesSlide();if(!had){const z=deck.slides.find(x=>/data-wsrc/.test(x.h||''));if(z)mk0.push(z)}}
 LAST=mk0;try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}
 status(mk0.length+' slides added after slide '+(start+1)+(O.sources?' plus a Sources slide':'')+'. Every slide is editable and its notes hold the source. Use “Remove last built deck” to undo.','ok');drawUndo()}
function undo(){if(!LAST||!LAST.length){status('Nothing to remove.','err');return}const n=LAST.length;deck.slides=deck.slides.filter(s=>!LAST.includes(s));LAST=null;
 try{const i=Math.min(cur,deck.slides.length-1);typeof go==='function'?go(Math.max(0,i)):render()}catch(e){}try{flushSave()}catch(e){}status('Removed '+n+' slides.','ok');drawUndo()}
function drawUndo(){const b=$('#wdkundo');if(b)b.hidden=!LAST}
const _ad7=adetail;adetail=function(){_ad7();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<details id="wdk"><summary>Build a whole deck from this article</summary><div class="bt" style="margin-top:6px"><label><input type="checkbox" data-o="title"${O.title?' checked':''}> Title slide</label><label><input type="checkbox" data-o="agenda"${O.agenda?' checked':''}> Agenda</label><label><input type="checkbox" data-o="pic"${O.pic?' checked':''}> Picture</label><label><input type="checkbox" data-o="sources"${O.sources?' checked':''}> Sources slide</label></div>
 <div class="bt"><label>Sections <select id="wdkn" aria-label="How many sections">${[[3,'3'],[5,'5'],[8,'8'],[99,'All']].map(([v,l])=>`<option value="${v}"${v===O.n?' selected':''}>${l}</option>`).join('')}</select></label><label>Points per slide <select id="wdkp" aria-label="Points per slide">${[3,4,5,6].map(v=>`<option${v===O.per?' selected':''}>${v}</option>`).join('')}</select></label></div>
 <div class="sm" id="wdkest"></div><div class="bt"><button class="btn p" id="wdkgo" type="button">Build deck</button><button class="btn" id="wdkundo" type="button" hidden>Remove last built deck</button></div></details>`);
 $('#wdk').addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.o){O[t.dataset.o]=t.checked?1:0}else if(t.id==='wdkn')O.n=+t.value;else if(t.id==='wdkp')O.per=+t.value;sj(DK,O);est()});
 $('#wdkgo').onclick=buildDeck;$('#wdkundo').onclick=undo;est();drawUndo()};
window.sfWk=Object.assign(window.sfWk||{},{buildDeck,undoDeck:undo});
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk7]'))hp.insertAdjacentHTML('beforeend','<table data-wk7><tr><td>Wikipedia: build a deck</td><td>Open an article, expand \u201cBuild a whole deck\u201d, choose title, agenda, picture, sources, how many sections and points, then press Build deck. You get a title slide, agenda, one slide per section (best sentences, key-number cards when the text has figures), notes with sources, and a Sources slide. \u201cRemove last built deck\u201d undoes it.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step07-deck';
}
/* ===== Wikipedia step 8: pick many pictures, make gallery / collage slides ===== */
{
const css=document.createElement('style');css.textContent='#sfweb .wg8{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#sfweb .wg8 button{position:relative;width:84px;height:64px;padding:0;overflow:hidden;border:2px solid transparent}#sfweb .wg8 button.on{border-color:var(--up)}#sfweb .wg8 img{width:100%;height:100%;object-fit:cover}#sfweb .wg8 b{position:absolute;top:2px;left:2px;background:var(--up);color:#fff;border-radius:99px;min-width:18px;height:18px;font-size:11px;line-height:18px;text-align:center}#sfweb #wgd8 input[type=text]{flex:1;min-width:0;padding:5px 8px;border:1px solid var(--ul);border-radius:6px;background:var(--ui);color:var(--uf)}';document.head.append(css);
const jpg=m=>/jpe?g|png/.test(m||'');
const mapPg=(pg)=>{const i=(pg.imageinfo||[])[0];if(!i||!jpg(i.mime)||(i.width||0)<400)return null;const m=i.extmetadata||{};
 return{full:i.thumburl||i.url,title:(pg.title||'').replace(/^File:/,'').replace(/\.\w+$/,'').replace(/_/g,' '),credit:((m.Artist&&String(m.Artist.value).replace(/<[^>]+>/g,'').slice(0,50))||'Wikimedia')+' · '+((m.LicenseShortName||{}).value||'see page'),page:i.descriptionurl}};
const sel=()=>AF?(AF._sel=AF._sel||[]):[];
const shortCr=g=>g.title.slice(0,40)+' ('+g.credit+')';
async function loadMore(box,more){const t=AF.r.title;status(more?'Searching Wikimedia Commons…':'Loading pictures…');
 try{let list=[];
  if(!more){const j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&generator=images&gimlimit=50&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1024&titles='+enc(t),0,15000);list=Object.values((j.query||{}).pages||{}).map(mapPg).filter(Boolean)}
  else{const j=await J('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch='+enc(t+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1024',0,15000);list=Object.values((j.query||{}).pages||{}).map(mapPg).filter(Boolean)}
  const have=new Set((AF._pics||[]).map(x=>x.full));AF._pics=(AF._pics||[]).concat(list.filter(x=>!have.has(x.full))).slice(0,40);
  draw(box);status(AF._pics.length+' pictures in the list.'+(AF._pics.length?' Tap pictures to select them.':''),AF._pics.length?'ok':'err')}
 catch(e){box.textContent='Could not load pictures ('+String(e&&e.message||e).slice(0,40)+').';status('Picture search failed. Check your connection.','err')}}
function draw(box){const P=AF._pics||[],S=sel();
 box.querySelector('.wg8').innerHTML=P.length?P.map((g,k)=>{const n=S.indexOf(g)+1;return`<button class="btn${n?' on':''}" data-g="${k}" type="button" title="${esc(g.title+' — '+g.credit)}" aria-pressed="${n?'true':'false'}"><img src="${esc(g.full)}" alt="${esc(g.title)}" loading="lazy" referrerpolicy="no-referrer">${n?'<b>'+n+'</b>':''}</button>`}).join(''):'No usable pictures yet.';
 box.querySelector('.wc8').textContent=S.length?S.length+' selected':'None selected';
 box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=P[+b.dataset.g],i=S.indexOf(g);if(i>=0)S.splice(i,1);else S.push(g);draw(box)})}
const hdr=t=>`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">${esc(t)}</h2>`;
function figs(a,ms){const n=a.length,h=n===1?380:n===2?330:n===3?270:190,cols=n===4?2:n;
 return`<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:16px;margin-top:10px">${a.map((g,k)=>`<figure style="margin:0"><img src="${esc(ms[k].src)}" alt="${esc(g.title)}" style="width:100%;height:${h}px;object-fit:cover;border-radius:12px"><figcaption${CE} dir="auto" style="font-size:14px;opacity:.75;margin-top:4px">${esc(g.title.slice(0,70))}</figcaption></figure>`).join('')}</div>`}
async function make(kind){const S=sel().slice();if(!S.length){status('Tap at least one picture first.','err');return}
 const s0=deck.slides[cur]||{},r=AF.r,start=cur;status('Fetching '+S.length+' picture'+(S.length>1?'s':'')+'…');
 const ms=[];for(let i=0;i<S.length;i++){status('Fetching picture '+(i+1)+' of '+S.length+'…');ms.push(await embed({full:S[i].full,thumb:S[i].full}))}
 const cap=$('#wgcap8')?$('#wgcap8').value.trim():'';let at=cur,made=0;
 const push=(h,gs,extra)=>{const ns={h,...(s0.th?{th:s0.th}:{})};ns.imgBy=gs.map(g=>g.credit).join('; ').slice(0,200);ns.imgPage=gs[0].page;
  ns.capPic=(gs.length>1?'Pictures: ':'Picture: ')+gs.map(shortCr).join(' · ').slice(0,170);if(extra)Object.assign(ns,extra);
  const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;deck.slides.splice(++at,0,ns);made++};
 if(kind==='each'){S.forEach((g,i)=>push(hdr(cap||r.title)+`<img src="${esc(ms[i].src)}" alt="${esc(g.title)}" style="max-height:62%;max-width:100%;object-fit:contain;border-radius:12px;align-self:center"><p${CE} dir="auto" style="font-size:16px;opacity:.75;text-align:center">${esc(g.title.slice(0,90))}</p></div>`,[g]))}
 else if(kind==='gallery'){for(let i=0;i<S.length;i+=4){const gs=S.slice(i,i+4),mm=ms.slice(i,i+4);push(hdr(cap||(r.title+(S.length>4?' · pictures '+(i/4+1):'')))+figs(gs,mm)+'</div>',gs)}}
 else if(kind==='facts'){const pk=(typeof picks==='function'?picks():[]).slice(0,4),g=S[0];
  push(hdr(r.title)+`<ul${CE} style="width:52%">${pk.length?pk.map(x=>`<li${CE} dir="auto">${esc(short(x))}</li>`).join(''):`<li${CE}>Add your point here</li>`}</ul><img src="${esc(ms[0].src)}" alt="${esc(g.title)}" style="position:absolute;right:56px;top:140px;width:36%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;box-shadow:0 8px 24px #0004;z-index:1"></div>`,[g],pk.length?{n:'Wikipedia: “'+r.title+'”\n'+pk.join(' ')+'\nSource: '+r.url+' (CC BY-SA 4.0)'}:null);
  if(deck.slides[at])wmeta(deck.slides[at])}
 else if(kind==='bg'){const s=deck.slides[cur];if(!s||s.lk){status('Cannot change this slide.','err');return}const d=document.createElement('div');d.innerHTML=s.h;const S1=d.querySelector('.s')||flow(d,1);
  S1.style.cssText+=`;background:url(${ms[0].src}) center/cover no-repeat;color:#fff`;S1.dataset.bgi='1';if(!S1.querySelector('[data-wshade]'))S1.insertAdjacentHTML('afterbegin','<div data-wshade="1" style="position:absolute;inset:0;background:#0009;z-index:-1"></div>');
  s.capPic='Photo: '+shortCr(S[0]);s.imgBy=S[0].credit;s.imgPage=S[0].page;setCap(S1,s,1);s.h=d.innerHTML;try{render();flushSave()}catch(e){}status('Background of slide '+(cur+1)+' set. Credit: '+S[0].credit,'ok');return}
 try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}
 status(made+' slide'+(made>1?'s':'')+' added after slide '+(start+1)+'. Credits are printed on each slide.'+(ms.some(m=>!m.emb)?' Some pictures stay online links because their server blocks copying.':''),'ok')}
const _ad8=adetail;adetail=function(){_ad8();if(mode!=='art'||!AF)return;const old=$('#wgd');if(old)old.remove();
 const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<details id="wgd8"><summary>Article pictures (select many)</summary><div class="bt" style="margin-top:6px"><button class="btn" id="wg8more" type="button">More from Commons</button><button class="btn" id="wg8clr" type="button">Clear</button><span class="wdis wc8"></span></div><div class="wg8"></div>
 <div class="bt"><input type="text" id="wgcap8" placeholder="Slide title (optional)" aria-label="Slide title for picture slides"></div>
 <div class="bt"><button class="btn p" id="wg8g" type="button" title="2 to 4 pictures on one slide">Gallery slide</button><button class="btn" id="wg8e" type="button">One slide each</button><button class="btn" id="wg8f" type="button" title="First picture plus the ticked sentences">Picture + facts</button><button class="btn" id="wg8b" type="button">Background</button></div>
 <div class="sm">Tap pictures in the order you want. Each slide prints the credit and licence.</div></details>`);
 const d=$('#wgd8'),box=d;d.ontoggle=()=>{if(d.open&&AF&&!AF._pics){AF._pics=[];loadMore(box,0)}else if(d.open)draw(box)};
 if(AF._pics)draw(box);
 $('#wg8more').onclick=()=>{AF._pics=AF._pics||[];loadMore(box,1)};$('#wg8clr').onclick=()=>{AF._sel=[];draw(box)};
 $('#wg8g').onclick=()=>make('gallery');$('#wg8e').onclick=()=>make('each');$('#wg8f').onclick=()=>make('facts');$('#wg8b').onclick=()=>make('bg')};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk8]'))hp.insertAdjacentHTML('beforeend','<table data-wk8><tr><td>Wikipedia: pictures</td><td>Open \u201cArticle pictures\u201d, tap several pictures (numbers show the order), then make a Gallery slide (2 to 4 on one slide), One slide each, Picture + facts (with the ticked sentences), or set one as the Background. \u201cMore from Commons\u201d finds extra pictures for the topic. Every slide prints the credit and licence.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step08-gallery';
}
/* ===== Wikipedia step 9: quick facts (infobox), tables and bar charts ===== */
{
const css=document.createElement('style');css.textContent='#sfweb #wtb select{max-width:100%}#sfweb .wq{list-style:none;margin:4px 0;padding:0;display:flex;flex-direction:column;gap:3px;max-height:150px;overflow:auto}#sfweb .wq li{font-size:12px}#sfweb .wq label{display:flex;gap:6px;align-items:flex-start}';document.head.append(css);
const clean=t=>String(t||'').replace(/\[[^\]]{1,12}\]/g,'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').replace(/\s+([,.;:])/g,'$1').trim();
const cellTxt=c=>{const k=c.cloneNode(true);k.querySelectorAll('sup,style,script,.reference,.noprint,.mw-empty-elt,.nowrap-hidden,.hlist-hidden').forEach(e=>e.remove());k.querySelectorAll('br').forEach(b=>b.replaceWith(', '));k.querySelectorAll('li').forEach(l=>l.append(', '));return clean(k.textContent).replace(/(,\s*)+$/,'').replace(/,\s*,/g,',')};
const numOf=x=>{const m=String(x).replace(/\[[^\]]*\]/g,'').match(/-?\d[\d,]*(?:\.\d+)?/);return m?parseFloat(m[0].replace(/,/g,'')):NaN};
async function parseArticle(){const j=await J(WAPI()+'?action=parse&format=json&origin=*&redirects=1&prop=text&disablelimitreport=1&disableeditsection=1&page='+enc(AF.r.title),0,20000);
 const html=(((j.parse||{}).text||{})['*'])||'';const doc=new DOMParser().parseFromString(html,'text/html');
 const facts=[];const ib=doc.querySelector('table.infobox');
 if(ib)ib.querySelectorAll('tr').forEach(tr=>{const th=tr.querySelector('th'),td=tr.querySelector('td');if(!th||!td||th.hasAttribute('colspan'))return;const l=cellTxt(th),v=cellTxt(td);if(l&&v&&l.length<40&&v.length<160&&facts.length<30)facts.push({l,v})});
 const tables=[];doc.querySelectorAll('table.wikitable').forEach(tb=>{const rows=[...tb.querySelectorAll('tr')].map(tr=>[...tr.children].filter(c=>/^T[HD]$/.test(c.tagName)).map(cellTxt)).filter(r=>r.length);
  if(rows.length<3)return;const w=Math.max(...rows.map(r=>r.length));if(w<2)return;rows.forEach(r=>{while(r.length<w)r.push('')});
  const cap=cellTxt(tb.querySelector('caption')||document.createElement('i'));tables.push({cap:cap||rows[0].slice(0,3).filter(Boolean).join(' / ')||'Table',head:rows[0],rows:rows.slice(1,41)})});
 return{facts,tables}}
const NOTE=(r,what)=>what+'\nSource: '+r.url+' (CC BY-SA 4.0)';
function finish(ns,txt,what){const r=AF.r;addNote(ns,[txt]);wmeta(ns);const dv=document.createElement('div');dv.innerHTML=ns.h;const S1=dv.querySelector('.s');if(S1){setCap(S1,ns,0);ns.h=dv.innerHTML}
 const base=deck.slides[cur]||{};if(base.th)ns.th=base.th;const at=cur;deck.slides.splice(at+1,0,ns);try{typeof go==='function'?go(at+1):render()}catch(e){}try{flushSave()}catch(e){}status(what+' added after slide '+(at+1)+'. Source: '+r.url,'ok')}
const hd=t=>`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">${esc(t)}</h2>`;
function factsSlide(D){const ch=[...$('#wtb').querySelectorAll('[data-f]:checked')].map(c=>D.facts[+c.dataset.f]);if(!ch.length){status('Tick at least one fact.','err');return}
 const a=ch.slice(0,8),n=a.length>4?4:a.length;
 const h=hd(AF.r.title+': quick facts')+`<div class="cols" style="grid-template-columns:repeat(${n},1fr);gap:16px;margin-top:18px">${a.map(f=>`<div class="card"><p${CE} dir="auto" style="font-size:13px;opacity:.65;text-transform:uppercase;letter-spacing:.04em;margin:0 0 6px">${esc(f.l)}</p><p${CE} dir="auto" style="font-size:${f.v.length>40?17:f.v.length>18?22:30}px;margin:0">${esc(f.v)}</p></div>`).join('')}</div></div>`;
 finish({h},NOTE(AF.r,'Quick facts (infobox): '+a.map(f=>f.l+': '+f.v).join('; ')),'Quick facts slide')}
function tableSlide(D){const t=D.tables[+$('#wtbsel').value];if(!t)return;const R=+$('#wtbr').value,C=+$('#wtbc').value;
 const hdr=t.head.slice(0,C),rows=t.rows.slice(0,R).map(r=>r.slice(0,C)),fs=rows.length<=5?22:rows.length<=8?19:16;
 const h=hd(t.cap.slice(0,70))+`<table style="width:100%;border-collapse:collapse;font-size:${fs}px;margin-top:14px"><thead><tr>${hdr.map(x=>`<th${CE} dir="auto" style="background:var(--ac);color:#fff;padding:8px 12px;text-align:left">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td${CE} dir="auto" style="padding:7px 12px;border-bottom:1px solid #8886">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 finish({h},NOTE(AF.r,'Table: '+t.cap+' ('+rows.length+' rows)'),'Table slide')}
function chartSlide(D){const t=D.tables[+$('#wtbsel').value];if(!t)return;const col=+$('#wtbcol').value,R=Math.min(+$('#wtbr').value,10),sort=$('#wtbsort').checked;
 let a=t.rows.map(r=>({l:r[0]||'',v:numOf(r[col]),raw:r[col]||''})).filter(x=>x.l&&!isNaN(x.v));if(a.length<2){status('That column has fewer than 2 numbers. Pick another column.','err');return}
 a=a.slice(0,R);if(sort)a.sort((x,y)=>y.v-x.v);const mx=Math.max(...a.map(x=>Math.abs(x.v)))||1;
 const h=hd(t.cap.slice(0,50)+' · '+(t.head[col]||'value').slice(0,30))+`<div style="display:flex;flex-direction:column;gap:${a.length>7?8:12}px;margin-top:16px">${a.map(x=>`<div style="display:grid;grid-template-columns:220px 1fr 110px;gap:14px;align-items:center;font-size:${a.length>7?17:20}px"><span${CE} dir="auto">${esc(x.l.slice(0,28))}</span><div style="background:#8883;border-radius:6px;height:${a.length>7?18:24}px"><div style="width:${Math.max(2,Math.abs(x.v)/mx*100).toFixed(1)}%;height:100%;border-radius:6px;background:var(--ac)"></div></div><span${CE} style="text-align:right;font-weight:600">${esc(x.raw.slice(0,14))}</span></div>`).join('')}</div></div>`;
 finish({h},NOTE(AF.r,'Bar chart from table: '+t.cap+', column “'+(t.head[col]||'')+'”'),'Bar chart slide')}
async function loadAll(box){const st=$('#wtbst');st.textContent='Reading the article page…';
 try{const A0=AF,D=A0._tb||(A0._tb=await parseArticle());if(AF!==A0)return;
  st.textContent=D.facts.length+' quick facts and '+D.tables.length+' table'+(D.tables.length===1?'':'s')+' found.';
  const q=$('#wtbfacts');q.innerHTML=D.facts.length?D.facts.map((f,k)=>`<li><label><input type="checkbox" data-f="${k}"${k<6?' checked':''}><span dir="auto"><b>${esc(f.l)}</b>: ${esc(f.v)}</span></label></li>`).join(''):'<li>No infobox on this article.</li>';
  $('#wtbf').hidden=!D.facts.length;
  const sel=$('#wtbsel');sel.innerHTML=D.tables.map((t,k)=>`<option value="${k}">${esc(t.cap.slice(0,50))} (${t.rows.length}×${t.head.length})</option>`).join('');$('#wtbt').hidden=!D.tables.length;
  const fillCols=()=>{const t=D.tables[+sel.value];if(!t)return;const cs=t.head.map((h,i)=>({h,i,ok:t.rows.filter(r=>!isNaN(numOf(r[i]))).length>=2})).filter(c=>c.i>0&&c.ok);
   $('#wtbcol').innerHTML=cs.map(c=>`<option value="${c.i}">${esc((c.h||('Column '+(c.i+1))).slice(0,30))}</option>`).join('');$('#wtbch').hidden=!cs.length};
  sel.onchange=fillCols;fillCols();
  $('#wtbfgo').onclick=()=>factsSlide(D);$('#wtbtgo').onclick=()=>tableSlide(D);$('#wtbcgo').onclick=()=>chartSlide(D)}
 catch(e){st.textContent='Could not read the article page ('+String(e&&e.message||e).slice(0,40)+').'}}
const _ad9=adetail;adetail=function(){_ad9();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<details id="wtb"><summary>Quick facts, tables and charts</summary><div class="sm" id="wtbst" style="margin-top:6px">Open to read the article's infobox and tables.</div>
 <div id="wtbf" hidden><b>Quick facts</b><ul class="wq" id="wtbfacts"></ul><div class="bt"><button class="btn p" id="wtbfgo" type="button">Quick facts slide</button></div></div>
 <div id="wtbt" hidden><b>Tables</b><div class="bt"><select id="wtbsel" aria-label="Table"></select></div><div class="bt"><label>Rows <select id="wtbr" aria-label="Rows"><option>5</option><option selected>8</option><option>12</option></select></label><label>Columns <select id="wtbc" aria-label="Columns"><option>3</option><option selected>4</option><option>5</option></select></label></div><div class="bt"><button class="btn p" id="wtbtgo" type="button">Table slide</button></div>
 <div id="wtbch" hidden><div class="bt"><label>Chart column <select id="wtbcol" aria-label="Chart column"></select></label><label><input type="checkbox" id="wtbsort"> High to low</label></div><div class="bt"><button class="btn" id="wtbcgo" type="button">Bar chart slide</button></div></div></div></details>`);
 const d=$('#wtb');d.ontoggle=()=>{if(d.open&&AF)loadAll(d)}};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk9]'))hp.insertAdjacentHTML('beforeend','<table data-wk9><tr><td>Wikipedia: facts, tables, charts</td><td>Open \u201cQuick facts, tables and charts\u201d on an article. Tick infobox facts for a card slide, pick a table for an editable table slide (rows and columns limited so it fits), or choose a number column for a bar chart slide. Each slide keeps its source in the notes and caption.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step09-tables';
}
/* ===== Wikipedia step 10: quiz and study slides ===== */
{
const QK='sfweb-wquiz';let Q=Object.assign({mode:'blank',n:5,sep:1},lj(QK,{}));
const STOPW=new Set('however,therefore,although,between,because,through,without,another,several,including,following,according,approximately,something,everything,important,different,particular,generally,especially,sometimes'.split(','));
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cl=x=>(window.sfWk&&sfWk.clean&&sfWk.clean())?sfWk.cleanTxt(x):x;
const NUMX=/\b\d[\d,]*(?:\.\d+)?%?/g,CAPX=/(?<=[a-z,;:]\s)[A-Z][\p{L}'’-]+(?:\s(?:of\s|the\s|de\s)?[A-Z][\p{L}'’-]+)*/gu,WORDX=/\b\p{L}{8,}\b/gu;
function blankOf(x){let m=(x.match(NUMX)||[]).filter(t=>t.replace(/\D/g,'').length>=2);if(m.length)return{type:'num',tok:m[0]};
 m=(x.match(CAPX)||[]);if(m.length)return{type:'name',tok:m[0]};
 m=(x.match(WORDX)||[]).filter(w=>!STOPW.has(w.toLowerCase()));if(m.length)return{type:'word',tok:m.sort((a,b)=>b.length-a.length)[0]};return null}
function pool(){const t=AF.secs.map(s=>s.t||'').join(' ').slice(0,60000);return{names:[...new Set((t.match(CAPX)||[]))],words:[...new Set((t.match(WORDX)||[]).map(w=>w.toLowerCase()))].filter(w=>!STOPW.has(w))}}
function distract(b,r,P){const a=b.tok,out=new Set();
 if(b.type==='num'){const pct=a.endsWith('%'),core=a.replace(/[%,]/g,''),v=parseFloat(core),dec=(core.split('.')[1]||'').length,isYear=/^(1[0-9]{3}|20[0-9]{2})$/.test(core);
  const offs=isYear?[-12,-5,7,15,30,-25]:[0.5,2,1.5,0.8,3,0.25];
  shuf(offs,r).forEach(o=>{let n=isYear?v+o:v*o;n=dec?+n.toFixed(dec):Math.round(n);if(n<=0||n===v)return;let s=(a.includes(',')&&!isYear?n.toLocaleString('en-US'):String(n))+(pct?'%':'');out.add(s)})}
 else{const src=b.type==='name'?P.names.filter(n=>n!==a&&n.split(' ').length===a.split(' ').length):P.words.filter(w=>w!==a.toLowerCase()&&Math.abs(w.length-a.length)<=3);
  shuf(src,r).slice(0,6).forEach(s=>out.add(b.type==='word'&&a[0]===a[0].toUpperCase()?s[0].toUpperCase()+s.slice(1):s))}
 return[...out].filter(s=>s!==a).slice(0,3)}
function source(n){let a=(typeof picks==='function'?picks():[]).slice(),extra=[];
 if(a.length<n){const sc=AF.secs[AF.si],ss=secSents(sc).map(cl).filter(x=>x.length>40&&x.length<260&&!a.includes(x));
  extra=ss.map((x,i)=>[x,(/\d/.test(x)?2:0)+(i===0?1:0)]).sort((p,q)=>q[1]-p[1]).map(p=>p[0]);a=a.concat(extra)}
 return a.filter(x=>x.length>30&&x.length<300).slice(0,n*2)}
const wrap=(t,body)=>`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">${esc(t)}</h2>${body}</div>`;
function place(ns,notes,what){const r=AF.r,base=deck.slides[cur]||{};if(base.th)ns.th=base.th;addNote(ns,[notes]);wmeta(ns);const dv=document.createElement('div');dv.innerHTML=ns.h;const S1=dv.querySelector('.s');if(S1){setCap(S1,ns,0);ns.h=dv.innerHTML}return ns}
function build(){if(!AF)return;const n=Q.n,P=pool(),items=[];
 for(const x of source(n)){if(items.length>=n)break;const b=blankOf(x);if(!b)continue;const i=x.indexOf(b.tok);if(i<0)continue;
  const q=x.slice(0,i)+'_____'+x.slice(i+b.tok.length);let opts=null,key='';
  if(Q.mode==='mcq'){const r=rng(hash(x)),d=distract(b,r,P);if(d.length>=3){const all=shuf([b.tok,...d.slice(0,3)],r);opts=all;key='ABCD'[all.indexOf(b.tok)]}}
  items.push({x,q:cut(q),ans:b.tok,opts,key})}
 if(!items.length){status('Could not find good questions. Tick more sentences, or pick a section with facts.','err');return null}return items}
const cut=q=>q.length>170?q.slice(0,Math.max(60,q.lastIndexOf(' ',165))).replace(/[,;:\s]+$/,'')+'…':q;
function makeQuiz(){const items=build();if(!items)return;const r=AF.r,per=Q.mode==='mcq'?4:6,start=cur;let at=cur,made=0;const base=deck.slides[cur]||{};
 for(let i=0;i<items.length;i+=per){const ch=items.slice(i,i+per),pgn=items.length>per?' ('+(i/per+1)+')':'';
  const li=ch.map(it=>`<li${CE} dir="auto" style="margin-bottom:${Q.mode==='mcq'?10:6}px">${esc(it.q)}${it.opts?`<div${CE} dir="auto" style="font-size:17px;opacity:.85;margin-top:3px">${it.opts.map((o,k)=>'ABCD'[k]+') '+esc(o)).join(' &nbsp;&nbsp; ')}</div>`:''}</li>`).join('');
  const note=ch.map((it,k)=>(i+k+1)+'. '+(it.key?it.key+') ':'')+it.ans).join('\n');
  const ns=place({h:wrap('Quiz: '+r.title+pgn,`<ol${CE} style="font-size:${Q.mode==='mcq'?21:23}px;line-height:1.4;margin-top:8px">${li}</ol>`)},'Answers:\n'+note);deck.slides.splice(++at,0,ns);made++}
 if(Q.sep){for(let i=0;i<items.length;i+=8){const ch=items.slice(i,i+8);
  const li=ch.map(it=>`<li${CE} dir="auto" style="margin-bottom:6px"><b>${it.key?it.key+') ':''}${esc(it.ans)}</b> · <span style="opacity:.75;font-size:.8em">${esc(cut(it.x).slice(0,110))}</span></li>`).join('');
  const ns=place({h:wrap('Answers: '+r.title,`<ol${CE} style="font-size:21px;line-height:1.4;margin-top:8px">${li}</ol>`)},'Answers for the quiz on '+r.title);deck.slides.splice(++at,0,ns);made++}}
 try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}
 status(items.length+' question'+(items.length>1?'s':'')+' on '+made+' slide'+(made>1?'s':'')+(Q.sep?' (answers on their own slide)':'')+(Q.mode==='mcq'&&items.some(i=>!i.opts)?'. Some questions had no good choices and stay fill-in-the-blank':'')+'. Answers are also in the speaker notes.','ok')}
function recap(){const a=source(4).slice(0,4);if(!a.length){status('Nothing to summarise. Pick a section first.','err');return}
 const li=a.map(x=>`<li${CE} dir="auto">${esc(short(x).slice(0,130))}</li>`).join('');
 const ns=place({h:wrap('Key takeaways: '+AF.r.title,`<ol${CE} style="font-size:26px;line-height:1.45;margin-top:10px">${li}</ol>`)},'Recap of '+AF.r.title+': '+a.join(' '));
 const start=cur;deck.slides.splice(start+1,0,ns);try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}status('Key takeaways slide added after slide '+(start+1)+'.','ok')}
const _ad10=adetail;adetail=function(){_ad10();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<details id="wqz"><summary>Quiz and study slides</summary><div class="bt" style="margin-top:6px"><label>Type <select id="wqm" aria-label="Quiz type"><option value="blank"${Q.mode==='blank'?' selected':''}>Fill in the blank</option><option value="mcq"${Q.mode==='mcq'?' selected':''}>Multiple choice (A to D)</option></select></label><label>Questions <select id="wqn" aria-label="Number of questions">${[3,5,8,10].map(v=>`<option${v===Q.n?' selected':''}>${v}</option>`).join('')}</select></label></div>
 <label><input type="checkbox" id="wqs"${Q.sep?' checked':''}> Put the answers on their own slide</label><div class="sm">Uses the sentences you ticked; if there are fewer, it adds facts from the open section.</div>
 <div class="bt"><button class="btn p" id="wqgo" type="button">Make quiz</button><button class="btn" id="wqrc" type="button">Key takeaways slide</button></div></details>`);
 $('#wqz').addEventListener('change',e=>{const t=e.target;if(t.id==='wqm')Q.mode=t.value;else if(t.id==='wqn')Q.n=+t.value;else if(t.id==='wqs')Q.sep=t.checked?1:0;sj(QK,Q)});
 $('#wqgo').onclick=makeQuiz;$('#wqrc').onclick=recap};
window.sfWk=Object.assign(window.sfWk||{},{makeQuiz,recap});
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk10]'))hp.insertAdjacentHTML('beforeend','<table data-wk10><tr><td>Wikipedia: quiz and study slides</td><td>Open \u201cQuiz and study slides\u201d. Choose fill in the blank or multiple choice (A to D with believable wrong answers), the number of questions, and whether answers get their own slide. Questions come from the sentences you ticked, topped up from the open section. \u201cKey takeaways\u201d makes a numbered recap slide. Answers are always in the speaker notes.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step10-quiz';
}
/* ===== Wikipedia step 11: saved articles, offline copies, reuse hints, copy all citations, shortcuts ===== */
{
const FK='sfweb-wfav',CK='sfweb-wcache';let FAV=lj(FK,[]);
const css=document.createElement('style');css.textContent='#sfweb .wfav{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;margin:3px 12px}#sfweb .wfav:empty{display:none}#sfweb .wfav button{font-size:12px;padding:3px 10px;border-radius:99px}#sfweb .wfav .wdis{font-size:11px;opacity:.7}';document.head.append(css);
const fav=document.createElement('div');fav.className='wfav';fav.id='wfav';(($('#wrel')||$('#wtools')||$('#wrc')).after(fav));
const key=(l,t)=>l+'|'+t,isFav=r=>FAV.some(f=>f.l===(r.lang||lang)&&f.t===r.title);
/* ---- offline copies of full articles (last 6) ---- */
const cacheGet=()=>lj(CK,{o:[],m:{}});
function cachePut(r,secs){try{const c=cacheGet(),k=key(r.lang||lang,r.title);const slim=secs.map(s=>({n:s.n,t:String(s.t||'').slice(0,40000)}));
 c.m[k]={r:{title:r.title,text:(r.text||'').slice(0,500),url:r.url,lang:r.lang||lang,rev:r.rev||0,thumb:''},secs:slim};c.o=[k,...c.o.filter(x=>x!==k)];
 while(c.o.length>6){delete c.m[c.o.pop()]}
 let s=JSON.stringify(c);while(s.length>2.2e6&&c.o.length>1){delete c.m[c.o.pop()];s=JSON.stringify(c)}sj(CK,c)}catch(e){}}
const cacheFind=r=>{const c=cacheGet();return c.m[key(r.lang||lang,r.title)]||null};
const _al=aload;aload=async function(){const A=AF;await _al();if(!AF||AF!==A)return;
 if(AF.full){cachePut(AF.r,AF.secs);drawFav()}
 else{const c=cacheFind(AF.r);if(c){AF.secs=c.secs.map(s=>({n:s.n,t:s.t}));AF.full=1;AF.si=0;adetail();status('You seem to be offline, so the saved copy of this article was loaded ('+(AF.secs.length-1)+' sections).','ok')}}};
/* ---- saved articles ---- */
function openFav(f){lang=f.l;sj('sfweb-lang',lang);try{$('#wlang').value=lang}catch(e){}$('#wq').value=f.t;
 if(navigator.onLine===false){const c=cacheFind({title:f.t,lang:f.l});if(c){ares=[Object.assign({},c.r)];apicked=0;$('#wgrid').innerHTML=ares.map(acard).join('');apick(0);AF.secs=c.secs.map(s=>({n:s.n,t:s.t}));AF.full=1;AF.si=0;adetail();status('Offline: opened the saved copy of “'+f.t+'”.','ok');return}}
 asearch()}
function drawFav(){const c=cacheGet();fav.innerHTML=FAV.length?'<span class="wdis">Saved:</span>'+FAV.map((f,k)=>`<button class="btn" data-fv="${k}" type="button" title="${esc(f.t)} (${esc(f.l)})${c.m[key(f.l,f.t)]?' · available offline':''}">${c.m[key(f.l,f.t)]?'📥 ':''}${esc(f.t.slice(0,26))}</button>`).join('')+'<button class="btn" id="wfavx" type="button" aria-label="Remove all saved articles">✕</button>':'';
 fav.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>openFav(FAV[+b.dataset.fv]));const x=$('#wfavx');if(x)x.onclick=()=>{FAV=[];sj(FK,FAV);drawFav();adetail()}}
function toggleFav(){if(!AF)return;const r=AF.r,l=r.lang||lang;if(isFav(r))FAV=FAV.filter(f=>!(f.l===l&&f.t===r.title));else{FAV=[{t:r.title,l},...FAV].slice(0,12);if(AF.full)cachePut(r,AF.secs)}sj(FK,FAV);drawFav();adetail()}
const _sm11=setMode;setMode=function(m){_sm11(m);fav.hidden=m!=='art'};
/* ---- article panel additions ---- */
const _ad11=adetail;adetail=function(){_ad11();if(mode!=='art'||!AF)return;const h3=$('#wdet h3');if(!h3)return;const r=AF.r,l=r.lang||lang;
 const used=[];(deck.slides||[]).forEach((s,i)=>{if(s.wikiPage===r.url||s.wikiPage2===r.url||(s.wikiMore||[]).some(m=>m.u===r.url))used.push(i+1)});
 h3.insertAdjacentHTML('afterend',`<div class="bt"><button class="btn" id="wfavb" type="button" aria-pressed="${isFav(r)}">${isFav(r)?'Saved':'Save article'}</button>${cacheFind(r)?'<span class="wdis">📥 offline copy ready</span>':'<span class="wdis">Load the full article to keep an offline copy</span>'}</div>${used.length?`<div class="sm">Already used on slide${used.length>1?'s':''} ${used.slice(0,8).join(', ')}${used.length>8?'…':''}.</div>`:''}`);
 $('#wfavb').onclick=toggleFav;drawFav()};
/* ---- copy all citations ---- */
async function copyAll(){const a=(window.sfWk&&sfWk.used)?sfWk.used():[];if(!a.length){status('No Wikipedia source is used in this deck yet.','err');return}
 const f=lj('sfweb-wcf','apa');const lines=a.map(x=>sfWk.cite(f,{title:x.t,rev:x.rev,url:x.url,lang:(x.host||'en.wikipedia.org').split('.')[0]}));const txt=lines.join('\n');
 let ok=0;try{await navigator.clipboard.writeText(txt);ok=1}catch(e){try{const t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e2){}}
 status(ok?lines.length+' citation'+(lines.length>1?'s':'')+' copied ('+f.toUpperCase()+').':'Could not copy. First one: '+lines[0],ok?'ok':'err')}
function addCopyBtn(){const w=$('#wtools');if(!w||w.querySelector('#wcall'))return;w.insertAdjacentHTML('afterbegin','<button class="btn" id="wcall" type="button" title="Copy a citation for every Wikipedia article used in this deck, in the style chosen on an article">Copy all citations</button>');$('#wcall').onclick=copyAll}
addCopyBtn();try{new MutationObserver(addCopyBtn).observe($('#wtools'),{childList:true})}catch(e){}
/* ---- keyboard shortcuts ---- */
document.addEventListener('keydown',e=>{if(p.hidden||mode!=='art')return;
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&AF){e.preventDefault();e.stopPropagation();anew()}
 else if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')&&!(document.activeElement||{}).isContentEditable){e.preventDefault();$('#wq').focus();$('#wq').select()}},true);
drawFav();fav.hidden=mode!=='art';
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk11]'))hp.insertAdjacentHTML('beforeend','<table data-wk11><tr><td>Wikipedia: library and offline</td><td>\u201cSave article\u201d keeps a shortcut chip; once you have loaded the full article, a copy is kept on this device (last 6 articles) so you can open it and build slides without internet (📥). A hint shows when an article is already used on slides. \u201cCopy all citations\u201d copies every source in your chosen style. Shortcuts in the Wikipedia panel: Ctrl/Cmd+Enter makes a slide from the ticked sentences, / jumps to search.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step11-final';
}
/* ===== Wikipedia step 12: On this day ===== */
{
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const css=document.createElement('style');css.textContent='#sfweb .wotd{margin:3px 12px;padding:8px;border:1px solid var(--ul);border-radius:10px;font-size:12px;background:var(--ub)}#sfweb .wotd ul{list-style:none;margin:6px 0;padding:0;max-height:180px;overflow:auto;display:flex;flex-direction:column;gap:3px}#sfweb .wotd label{display:flex;gap:6px;align-items:flex-start}';document.head.append(css);
const box=document.createElement('div');box.className='wotd';box.id='wotd';box.hidden=true;$('#wfav').after(box);
let EV=[],TY='events';const now=new Date();
const sel=(id,opts,v)=>`<select id="${id}" aria-label="${id}">${opts.map(([a,b])=>`<option value="${a}"${a==v?' selected':''}>${b}</option>`).join('')}</select>`;
box.innerHTML=`<div class="bt"><b>On this day</b>${sel('wom',MN.map((m,i)=>[i+1,m]),now.getMonth()+1)}${sel('wod',Array.from({length:31},(_,i)=>[i+1,i+1]),now.getDate())}${sel('wot',[['events','Events'],['births','Births'],['deaths','Deaths']],'events')}<button class="btn p" id="wogo" type="button">Load</button><button class="btn" id="woclose" type="button" aria-label="Close">✕</button></div><div class="sm" id="wost">Pick a date and press Load.</div><ul id="woul"></ul><div class="bt"><button class="btn p" id="womk" type="button" hidden>Make slide from ticked</button></div>`;
const pad=n=>String(n).padStart(2,'0');
async function load(){const m=+$('#wom').value,d=+$('#wod').value;TY=$('#wot').value;$('#wost').textContent='Loading…';
 try{const j=await J('https://api.wikimedia.org/feed/v1/wikipedia/'+lang+'/onthisday/'+TY+'/'+pad(m)+'/'+pad(d),0,15000);
  EV=(j[TY]||[]).filter(e=>e.text&&e.year!=null).sort((a,b)=>b.year-a.year||0).slice(0,60);
  $('#wost').textContent=EV.length?EV.length+' items. Tick up to 6 for a slide (newest first).':'Nothing found for this date or language.';
  $('#woul').innerHTML=EV.map((e,k)=>`<li><label><input type="checkbox" data-e="${k}"${k<5?' checked':''}><span dir="auto"><b>${e.year}</b> · ${esc(e.text.slice(0,200))}</span></label></li>`).join('');$('#womk').hidden=!EV.length}
 catch(e){$('#wost').textContent=navigator.onLine===false?'You are offline.':'Could not load ('+String(e&&e.message||e).slice(0,40)+').'}}
function make(){const m=+$('#wom').value,d=+$('#wod').value,a=[...box.querySelectorAll('[data-e]:checked')].map(c=>EV[+c.dataset.e]).slice(0,6).sort((x,y)=>x.year-y.year);if(!a.length){status('Tick at least one item.','err');return}
 const T={events:'On this day',births:'Born on this day',deaths:'Died on this day'}[TY]+': '+d+' '+MN[m-1],base=deck.slides[cur]||{},start=cur;
 const li=a.map(e=>`<li${CE} dir="auto"><b>${e.year}</b> · ${esc(short(e.text))}</li>`).join('');
 const ns={h:`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">${esc(T)}</h2><ul${CE} style="font-size:${a.length>4?22:26}px;line-height:1.4">${li}</ul></div>`,...(base.th?{th:base.th}:{})};
 const pg='https://'+lang+'.wikipedia.org/wiki/'+enc(MN[m-1]+'_'+d);ns.wikiPage=pg;ns.wikiTxt='“'+MN[m-1]+' '+d+'” ('+lang+'.wikipedia.org)';ns.wikiAcc=new Date().toISOString().slice(0,10);
 ns.capTxt='Source: Wikipedia “On this day”, '+MN[m-1]+' '+d+', CC BY-SA 4.0';ns.n='Wikipedia: On this day, '+MN[m-1]+' '+d+'\n'+a.map(e=>e.year+': '+e.text).join('\n')+'\nSource: '+pg+' (CC BY-SA 4.0)';
 const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;deck.slides.splice(start+1,0,ns);try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}status('“'+T+'” slide added after slide '+(start+1)+'.','ok')}
$('#wogo').onclick=load;$('#womk').onclick=make;$('#woclose').onclick=()=>{box.hidden=true};
function addBtn(){const w=$('#wtools');if(!w||w.querySelector('#wotdb'))return;w.insertAdjacentHTML('afterbegin','<button class="btn" id="wotdb" type="button" title="Events, births and deaths for any date">On this day</button>');$('#wotdb').onclick=()=>{box.hidden=!box.hidden}}
addBtn();try{new MutationObserver(addBtn).observe($('#wtools'),{childList:true})}catch(e){}
const _sm12=setMode;setMode=function(m){_sm12(m);if(m!=='art')box.hidden=true};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk12]'))hp.insertAdjacentHTML('beforeend','<table data-wk12><tr><td>Wikipedia: On this day</td><td>Press \u201c📅 On this day\u201d, pick a date and type (events, births, deaths), tick up to 6 items and make a slide. It follows the chosen Wikipedia language and is added to the Sources slide.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step12-onthisday';
}
/* ===== Wikipedia step 13: whole-article timeline ===== */
{
const YR=/\b(1[0-9]{3}|20[0-2][0-9])\b/,cl=x=>(window.sfWk&&sfWk.clean&&sfWk.clean())?sfWk.cleanTxt(x):x;
const cut=(x,n)=>x.length>n?x.slice(0,Math.max(30,x.lastIndexOf(' ',n-5))).replace(/[,;:\s]+$/,'')+'…':x;
function scan(){const seen=new Set(),o=[];AF.secs.forEach(sc=>secSents(sc).forEach(x=>{const m=x.match(YR);if(!m)return;const t=cl(x);if(t.length<30||seen.has(t))return;seen.add(t);o.push({y:+m[1],x:t})}));return o.sort((a,b)=>a.y-b.y).slice(0,80)}
function draw(box){const L=AF._tl||[];box.querySelector('.tll').innerHTML=L.length?L.map((e,k)=>`<li><label><input type="checkbox" data-t="${k}"${e.on?' checked':''}><span dir="auto"><b>${e.y}</b> · ${esc(e.x.slice(0,150))}</span></label></li>`).join(''):'<li>No dated sentences found.</li>';
 box.querySelector('.tlc').textContent=L.filter(e=>e.on).length+' ticked';box.querySelectorAll('[data-t]').forEach(c=>c.onchange=()=>{L[+c.dataset.t].on=c.checked;box.querySelector('.tlc').textContent=L.filter(e=>e.on).length+' ticked'})}
function spread(){const L=AF._tl||[];L.forEach(e=>e.on=0);if(!L.length)return;const n=Math.min(8,L.length),used=new Set();for(let i=0;i<n;i++){let k=Math.round(i*(L.length-1)/Math.max(1,n-1));while(used.has(k)&&k<L.length-1)k++;used.add(k);L[k].on=1}}
async function run(box){if(!AF)return;if(!AF.full){await aload();if(!AF||!AF.full)return;const d=$('#wtl');if(d)d.open=true}
 AF._tl=scan();spread();const b=$('#wtl');draw(b);status(AF._tl.length+' dated sentences found. 8 spread across the years are ticked.','ok')}
function make(box){const L=(AF._tl||[]).filter(e=>e.on);if(L.length<2){status('Tick at least 2 events.','err');return}const r=AF.r,start=cur,base=deck.slides[cur]||{};let at=cur,n=0;
 for(let i=0;i<L.length;i+=5){const a=L.slice(i,i+5),pgn=L.length>5?' ('+(i/5+1)+')':'';
  const h=`<div class="s" style="justify-content:flex-start;padding-top:56px"><h2${CE} dir="auto">${esc(r.title)}: timeline${pgn}</h2><div class="tl" style="grid-template-columns:repeat(${a.length},1fr)">${a.map(e=>`<div><h3${CE}>${e.y}</h3><p${CE} dir="auto" style="font-size:${a.length>4?15:17}px">${esc(cut(e.x,a.length>4?95:115))}</p></div>`).join('')}</div></div>`;
  const ns={h,...(base.th?{th:base.th}:{})};addNote(ns,a.map(e=>e.x));wmeta(ns);const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;deck.slides.splice(++at,0,ns);n++}
 try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}status(n+' timeline slide'+(n>1?'s':'')+' added after slide '+(start+1)+' (5 events per slide, oldest first).','ok')}
const _ad13=adetail;adetail=function(){_ad13();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<details id="wtl"><summary>Timeline from the whole article</summary><div class="bt" style="margin-top:6px"><button class="btn" id="wtlgo" type="button">Scan all sections</button><button class="btn" id="wtlsp" type="button">Spread 8</button><button class="btn" id="wtlno" type="button">None</button><span class="wdis tlc"></span></div><ul class="wq tll"></ul><div class="bt"><button class="btn p" id="wtlmk" type="button">Make timeline slides</button></div></details>`);
 const d=$('#wtl');$('#wtlgo').onclick=()=>run(d);$('#wtlsp').onclick=()=>{if(AF._tl){spread();draw(d)}};$('#wtlno').onclick=()=>{(AF._tl||[]).forEach(e=>e.on=0);draw(d)};$('#wtlmk').onclick=()=>make(d);if(AF._tl)draw(d)};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk13]'))hp.insertAdjacentHTML('beforeend','<table data-wk13><tr><td>Wikipedia: whole-article timeline</td><td>Open \u201cTimeline from the whole article\u201d, press Scan (loads every section), adjust the ticked events and make timeline slides: 5 events per slide, oldest first, sources in notes.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step13-timeline';
}
/* ===== Wikipedia step 14: glossary of linked terms ===== */
{
const BAD=/^(\d|list of|january|february|march|april|may |june|july|august|september|october|november|december|wikipedia|help:|category:)/i;
async function scan(d){const st=d.querySelector('.gst');st.textContent='Finding terms…';
 try{const A=AF,j=await J(WAPI()+'?action=parse&format=json&origin=*&redirects=1&section=0&prop=links&page='+enc(A.r.title),0,15000);
  const t=[...new Set(((j.parse||{}).links||[]).filter(l=>l.ns===0&&l.exists!==undefined||l.ns===0).map(l=>l['*']).filter(x=>x&&!BAD.test(x)&&x!==A.r.title))].slice(0,45);
  if(!t.length){st.textContent='No linked terms found in the introduction.';return}
  const j2=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&prop=description&titles='+enc(t.join('|')),0,15000);
  if(AF!==A)return;const G=Object.values((j2.query||{}).pages||{}).filter(p=>p.description).map(p=>({t:p.title,d:p.description,i:t.indexOf(p.title),on:1})).sort((a,b)=>a.i-b.i).slice(0,30);
  G.forEach((g,k)=>g.on=k<6?1:0);A._gl=G;st.textContent=G.length?G.length+' terms with a short definition. Tick the ones you want.':'No terms with definitions found.';draw(d)}
 catch(e){st.textContent='Could not load terms ('+String(e&&e.message||e).slice(0,40)+').'}}
function draw(d){const G=AF._gl||[];d.querySelector('.gl').innerHTML=G.map((g,k)=>`<li><label><input type="checkbox" data-g="${k}"${g.on?' checked':''}><span dir="auto"><b>${esc(g.t)}</b> — ${esc(g.d)}</span></label></li>`).join('');
 d.querySelectorAll('[data-g]').forEach(c=>c.onchange=()=>{G[+c.dataset.g].on=c.checked})}
function make(){const G=(AF._gl||[]).filter(g=>g.on);if(!G.length){status('Tick at least one term.','err');return}const r=AF.r,start=cur,base=deck.slides[cur]||{};let at=cur,n=0;
 for(let i=0;i<G.length;i+=6){const a=G.slice(i,i+6),pgn=G.length>6?' ('+(i/6+1)+')':'';
  const h=`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">Key terms: ${esc(r.title)}${pgn}</h2><div class="cols" style="grid-template-columns:repeat(${a.length>4?3:2},1fr);gap:16px;margin-top:14px">${a.map(g=>`<div class="card"><p${CE} dir="auto" style="font-size:22px;font-weight:700;margin:0 0 4px">${esc(g.t)}</p><p${CE} dir="auto" style="font-size:17px;margin:0;opacity:.85">${esc(g.d.charAt(0).toUpperCase()+g.d.slice(1))}</p></div>`).join('')}</div></div>`;
  const ns={h,...(base.th?{th:base.th}:{})};addNote(ns,a.map(g=>g.t+': '+g.d+' ('+WAPI().replace('/w/api.php','/wiki/')+enc(g.t.replace(/ /g,'_'))+')'));wmeta(ns);ns.capTxt='Terms linked from Wikipedia “'+r.title+'”; short descriptions from Wikidata (CC0)';
  const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;deck.slides.splice(++at,0,ns);n++}
 try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}status(n+' glossary slide'+(n>1?'s':'')+' added after slide '+(start+1)+'.','ok')}
const _ad14=adetail;adetail=function(){_ad14();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<details id="wgl"><summary>Glossary of key terms</summary><div class="bt" style="margin-top:6px"><button class="btn" id="wglgo" type="button">Find terms</button><button class="btn" id="wglall" type="button">All</button><button class="btn" id="wglno" type="button">None</button></div><div class="sm gst">Terms are the links in the introduction, with their one-line definitions.</div><ul class="wq gl"></ul><div class="bt"><button class="btn p" id="wglmk" type="button">Make glossary slides</button></div></details>`);
 const d=$('#wgl');$('#wglgo').onclick=()=>scan(d);$('#wglall').onclick=()=>{(AF._gl||[]).forEach(g=>g.on=1);draw(d)};$('#wglno').onclick=()=>{(AF._gl||[]).forEach(g=>g.on=0);draw(d)};$('#wglmk').onclick=make;if(AF._gl)draw(d)};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk14]'))hp.insertAdjacentHTML('beforeend','<table data-wk14><tr><td>Wikipedia: glossary</td><td>Open \u201cGlossary of key terms\u201d, press Find terms (linked terms in the introduction with a one-line definition), tick what you want and make glossary slides (6 cards per slide).</td></tr></table>')}catch(e){}
window.sfWikiVersion='step14-glossary';
}
/* ===== Wikipedia step 15: highlight slides (quote, big number, did you know) ===== */
{
const NR=/(?:[$€£₹]\s?)?\d[\d,]*(?:\.\d+)?(?:\s?(?:%|percent|billion|million|trillion|thousand|km|kg|tonnes?|years?))?/g;
const cut=(x,n)=>x.length>n?x.slice(0,Math.max(30,x.lastIndexOf(' ',n-5))).replace(/[,;:\s]+$/,'')+'…':x;
const mk=(k,x,t)=>{const E=CE+' dir="auto"';
 if(k==='quote')return`<div class="s" style="justify-content:center"><p${E} style="font-size:${x.length>150?34:42}px;font-style:italic;line-height:1.3;max-width:88%;border-left:10px solid var(--ac);padding-left:28px;margin:0">“${esc(cut(x,230))}”</p><p${E} style="opacity:.7;margin-top:18px;padding-left:38px">Wikipedia: ${esc(t)}</p></div>`;
 if(k==='dyk')return`<div class="s" style="justify-content:center"><h2${CE} style="color:var(--ac)">Did you know?</h2><p${E} style="font-size:${x.length>150?30:38}px;line-height:1.35;max-width:90%">${esc(cut(x,230))}</p><i class="bar"></i></div>`;
 const m=(x.match(NR)||[]).map(z=>z.trim()).filter(z=>z.replace(/\D/g,'').length>=1&&!/^(1[0-9]{3}|20[0-9]{2})$/.test(z));if(!m.length)return null;const n=m[0];
 return`<div class="s" style="justify-content:center"><div class="big"${CE} style="font-size:${n.length>9?90:n.length>5?120:160}px;color:var(--ac);line-height:1">${esc(n)}</div><p${E} style="font-size:28px;max-width:85%;margin-top:14px">${esc(cut(x,170))}</p><p${E} style="opacity:.6;font-size:15px">Wikipedia: ${esc(t)}</p></div>`};
function make(kind){const a=(typeof picks==='function'?picks():[]).slice(0,5);if(!a.length){status('Tick at least one sentence first.','err');return}const r=AF.r,start=cur,base=deck.slides[cur]||{};let at=cur,n=0,skip=0;
 a.forEach(x=>{const h=mk(kind,x,r.title);if(!h){skip++;return}const ns={h,...(base.th?{th:base.th}:{})};addNote(ns,[x]);wmeta(ns);const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;deck.slides.splice(++at,0,ns);n++});
 if(!n){status('None of the ticked sentences has a number. Use \u201cPick numbers & dates\u201d first.','err');return}
 try{typeof go==='function'?go(start+1):render()}catch(e){}try{flushSave()}catch(e){}status(n+' slide'+(n>1?'s':'')+' added after slide '+(start+1)+(skip?' ('+skip+' skipped: no number)':'')+'. One slide per ticked sentence, up to 5.','ok')}
const _ad15=adetail;adetail=function(){_ad15();if(mode!=='art'||!AF)return;const sm=[...$('#wdet').querySelectorAll('.sm')].pop();if(!sm)return;
 sm.insertAdjacentHTML('beforebegin',`<details id="whl"><summary>Highlight slides</summary><div class="sm" style="margin-top:6px">One slide for each ticked sentence (up to 5).</div><div class="bt"><button class="btn" data-hl="quote" type="button">Big quote</button><button class="btn" data-hl="num" type="button">Big number</button><button class="btn" data-hl="dyk" type="button">Did you know?</button></div></details>`);
 $('#whl').querySelectorAll('[data-hl]').forEach(b=>b.onclick=()=>make(b.dataset.hl))};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk15]'))hp.insertAdjacentHTML('beforeend','<table data-wk15><tr><td>Wikipedia: highlight slides</td><td>Tick sentences, open \u201cHighlight slides\u201d and choose Big quote, Big number (needs a figure in the sentence) or Did you know? You get one editable slide per sentence, with its source.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step15-highlights';
}
/* ===== Wikipedia step 16: talk script export with timing and sources ===== */
{
const title=h=>{const d=document.createElement('div');d.innerHTML=h||'';const e=d.querySelector('h1,h2,h3');return(e?e.textContent:(d.textContent||'')).trim().replace(/\s+/g,' ').slice(0,80)||'(untitled)'};
const words=t=>(String(t).match(/\S+/g)||[]).length;
function script(){const S=deck.slides||[];let tot=0;
 const parts=S.map((s,i)=>{const n=String(s.n||'').trim(),w=words(n),sec=Math.max(15,Math.round(w/130*60));tot+=sec;return`## Slide ${i+1}: ${title(s.h)}\n_About ${sec} s_\n\n${n||'(no notes)'}\n`});
 const used=(window.sfWk&&sfWk.used)?sfWk.used():[],f=lj('sfweb-wcf','apa');
 const src=used.length?'\n## Sources\n'+used.map(x=>'- '+sfWk.cite(f,{title:x.t,rev:x.rev,url:x.url,lang:(x.host||'en.wikipedia.org').split('.')[0]})).join('\n')+'\n\nWikipedia text is available under CC BY-SA 4.0.\n':'';
 return{txt:'# Talk script\n\nTotal about '+Math.floor(tot/60)+' min '+(tot%60)+' s over '+S.length+' slides.\n\n'+parts.join('\n')+src,n:S.length,min:Math.round(tot/60)}}
function dl(){const r=script(),b=new Blob([r.txt],{type:'text/markdown'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='talk-script.md';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);status('Talk script saved: '+r.n+' slides, about '+r.min+' min.','ok')}
async function cp(){const r=script();let ok=0;try{await navigator.clipboard.writeText(r.txt);ok=1}catch(e){try{const t=document.createElement('textarea');t.value=r.txt;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e2){}}status(ok?'Talk script copied ('+r.n+' slides, about '+r.min+' min).':'Could not copy. Use Save script instead.',ok?'ok':'err')}
function addBtn(){const w=$('#wtools');if(!w||w.querySelector('#wscr'))return;w.insertAdjacentHTML('beforeend','<button class="btn" id="wscr" type="button" title="Download every slide\u2019s notes as a talk script with timing and sources">Save script</button><button class="btn" id="wscc" type="button">Copy script</button>');$('#wscr').onclick=dl;$('#wscc').onclick=cp}
addBtn();try{new MutationObserver(addBtn).observe($('#wtools'),{childList:true})}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{script,version:'step16'});
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk16]'))hp.insertAdjacentHTML('beforeend','<table data-wk16><tr><td>Wikipedia: talk script</td><td>\u201c📝 Save script\u201d (or Copy script) turns the speaker notes of every slide into a Markdown talk script with a time estimate per slide (about 130 words a minute), a total time and a list of all Wikipedia sources in your citation style.</td></tr></table>')}catch(e){}
window.sfWikiVersion='step16-final';
}

/* ===== Wikipedia step 17: better results (freshness, size, sort, filters), skeleton loading, keyboard, tidy tool rows ===== */
{
const MK='sfweb-wflt',FS=lj(MK,{});let SORT=['best','new','long'].includes(FS.s)?FS.s:'best',ONLYPIC=!!FS.p,HIDEDIS=!!FS.d,ALL=[];
const META=new Map(),keyOf=r=>(r.lang||lang)+'|'+r.title;
const ago=iso=>{const t=Date.parse(iso);if(!t)return'';const d=Math.max(0,Math.floor((Date.now()-t)/864e5));return d<1?'today':d===1?'yesterday':d<30?d+' days ago':d<365?Math.floor(d/30)+' mo ago':Math.floor(d/365)+' y ago'};
const sizeOf=n=>!n?{k:'',t:''}:n<2500?{k:'stub',t:'Short article'}:n<20000?{k:'med',t:'Medium article'}:n<80000?{k:'long',t:'Long article'}:{k:'xl',t:'Very long article'};
const metaLine=r=>{const m=META.get(keyOf(r));if(!m)return'';const s=sizeOf(m.len),a=ago(m.touched);return[a?'Edited '+a:'',s.t].filter(Boolean).join(' · ')};
{const s=document.createElement('style');s.textContent='#sfweb .wmeta{display:block;font-size:11px;opacity:.6;margin-top:3px;font-style:normal}#sfweb .wmeta.stub{color:#b45309;opacity:.95}#sfweb .wsk{pointer-events:none}#sfweb .wsk .aw>div{flex:1}#sfweb .wsk i{display:block;height:11px;border-radius:6px;background:var(--ul);margin:6px 0;animation:wskp 1.1s ease-in-out infinite}#sfweb .wsk i:first-child{width:55%;height:13px}#sfweb .wsk em{display:block;width:64px;height:64px;border-radius:8px;background:var(--ul);flex:none;animation:wskp 1.1s ease-in-out infinite}@keyframes wskp{50%{opacity:.45}}#sfweb #wflt{padding:2px 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12px}#sfweb #wflt select{padding:3px 8px;font-size:12px}#sfweb #wflt label{display:flex;gap:4px;align-items:center;cursor:pointer}#sfweb #wtools,#sfweb #wrc{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;-webkit-overflow-scrolling:touch}#sfweb #wtools>*,#sfweb #wrc>*{flex:none;white-space:nowrap}#sfweb .wi:focus-visible{outline:3px solid var(--up);outline-offset:1px}#sfweb .wback{position:sticky;top:-12px;z-index:1;background:var(--ub);padding:4px 0}@media(prefers-reduced-motion:reduce){#sfweb .wsk i,#sfweb .wsk em{animation:none}}';document.head.append(s)}
const flt=document.createElement('div');flt.id='wflt';flt.hidden=true;
flt.innerHTML='<label>Sort <select id="wsort" aria-label="Sort articles"><option value="best">Best match</option><option value="new">Recently edited</option><option value="long">Longest first</option></select></label><label><input type="checkbox" id="wonlypic"> With picture</label><label><input type="checkbox" id="whidedis"> Hide disambiguation pages</label><span class="wdis" id="wfcnt"></span>';
($('#wdym')||$('#wext')).after(flt);
$('#wsort').value=SORT;$('#wonlypic').checked=ONLYPIC;$('#whidedis').checked=HIDEDIS;
const saveF=()=>sj(MK,{s:SORT,p:ONLYPIC,d:HIDEDIS});
const skel=n=>Array.from({length:n},()=>'<div class="wi wa wsk" aria-hidden="true"><div class="aw"><em></em><div><i></i><i></i><i></i></div></div></div>').join('');
const _ac17=acard;acard=(r,i)=>{const h=_ac17(r,i),l=metaLine(r);if(!l)return h;const k=sizeOf((META.get(keyOf(r))||{}).len).k;const at=h.lastIndexOf('</span></div></div>');return at<0?h:h.slice(0,at)+'</span><em class="wmeta'+(k==='stub'?' stub':'')+'">'+esc(l)+'</em></div></div>'+h.slice(at+19)};
function view(){const keep=AF?AF.r.title:null;let a=ALL.slice();
 if(HIDEDIS)a=a.filter(x=>!x.dis);if(ONLYPIC)a=a.filter(x=>x.thumb);
 const mv=x=>META.get(keyOf(x))||{};
 if(SORT==='new')a.sort((x,y)=>(Date.parse(mv(y).touched)||0)-(Date.parse(mv(x).touched)||0));
 else if(SORT==='long')a.sort((x,y)=>(mv(y).len||0)-(mv(x).len||0));
 ares=a;apicked=keep?a.findIndex(x=>x.title===keep):null;if(apicked<0)apicked=null;
 if(mode==='art'){const g=$('#wgrid');g.innerHTML=a.map(acard).join('');p.querySelectorAll('.wi').forEach(x=>x.classList.toggle('on',+x.dataset.i===apicked))}
 const c=$('#wfcnt');if(c)c.textContent=ALL.length?(a.length===ALL.length?ALL.length+' articles':a.length+' of '+ALL.length+' shown'):'';
 flt.hidden=mode!=='art'||!ALL.length;
 if(ALL.length&&!a.length)status('Every article is hidden by the filters. Untick “With picture” or “Hide disambiguation pages”.','err')}
async function getMeta(list,my){const need=list.filter(x=>!META.has(keyOf(x)));if(!need.length)return;
 try{const j=await J(WAPI()+'?action=query&format=json&origin=*&prop=info&titles='+enc(need.slice(0,50).map(x=>x.title).join('|')),0,8000);
  Object.values((j.query||{}).pages||{}).forEach(pg=>{const r=need.find(x=>x.title===pg.title);if(r)META.set(keyOf(r),{touched:pg.touched||'',len:pg.length||0})})}catch(e){}}
const _as17=asearch;asearch=async function(){if($('#wq').value.trim().length<2)return _as17();const my=agen+1;const pr=_as17();
 const g=$('#wgrid');if(mode==='art'&&g&&!g.children.length)g.innerHTML=skel(6);ALL=[];flt.hidden=true;
 try{await pr}catch(e){}
 if(my!==agen)return;
 const sk=$('#wgrid .wsk');if(sk&&!ares.length)$('#wgrid').innerHTML='';
 ALL=ares.slice();if(!ALL.length){flt.hidden=true;return}
 view();await getMeta(ALL,my);if(my!==agen)return;view()};
$('#wsort').onchange=e=>{SORT=e.target.value;saveF();view()};
$('#wonlypic').onchange=e=>{ONLYPIC=e.target.checked;saveF();view()};
$('#whidedis').onchange=e=>{HIDEDIS=e.target.checked;saveF();view()};
const _sm17=setMode;setMode=function(m){_sm17(m);flt.hidden=m!=='art'||!ALL.length};
/* selected article: edited date and size, and a way back to the list on phones */
const _ad17=adetail;adetail=function(){_ad17();if(mode!=='art'||!AF)return;const d=$('#wdet'),h=d&&d.querySelector('h3');if(!h)return;
 const l=metaLine(AF.r),n=ares.length;
 h.insertAdjacentHTML('beforebegin','<div class="bt wback"><button class="btn" id="wback" type="button">← Results'+(n?' ('+n+')':'')+'</button>'+(l?'<span class="wdis">'+esc(l)+'</span>':'')+'</div>');
 $('#wback').onclick=()=>{const g=$('#wgrid'),on=g.querySelector('.wi.on')||g.querySelector('.wi');if(on){on.scrollIntoView({block:'nearest'});on.focus()}};
 if(!META.has(keyOf(AF.r))){const r=AF.r;getMeta([r]).then(()=>{if(AF&&AF.r===r&&mode==='art'){const w=$('#wdet .wback .wdis'),l2=metaLine(r);if(w)w.textContent=l2;else if(l2&&$('#wdet .wback'))$('#wdet .wback').insertAdjacentHTML('beforeend','<span class="wdis">'+esc(l2)+'</span>')}})}};
/* keyboard: / focuses search, arrows move between results */
document.addEventListener('keydown',e=>{if(p.hidden||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tag=(t&&t.tagName)||'';
 if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(tag)&&!(t&&t.isContentEditable)){e.preventDefault();$('#wq').focus();$('#wq').select();return}
 const cards=[...p.querySelectorAll('#wgrid .wi:not(.wsk)')];if(!cards.length)return;
 if(t&&t.id==='wq'&&e.key==='ArrowDown'&&mode==='art'){e.preventDefault();cards[0].focus();return}
 const i=cards.indexOf(t);if(i<0)return;
 if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();(cards[i+1]||cards[i]).focus()}
 else if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();if(i===0)$('#wq').focus();else cards[i-1].focus()}});
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk17]'))hp.insertAdjacentHTML('beforeend','<table data-wk17><tr><td>Wikipedia: better results</td><td>Each article shows when it was last edited and how long it is (short stubs are marked in orange). Sort by best match, recently edited or longest, show only articles with a picture, or hide disambiguation pages. While searching you see loading placeholders. Press / to jump to the search box, \\u2193 to enter the results, arrow keys to move, Enter to open. \\u201c\\u2190 Results\\u201d returns to the list. Tool buttons stay on one scrollable row.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step17',meta:k=>META.get(k)});
}

/* ===== Wikipedia step 18: picture credits (audit, licence lookup for article pictures, credits slide) ===== */
{
const strip=h=>{const d=document.createElement('div');d.innerHTML=String(h||'');return(d.textContent||'').replace(/\s+/g,' ').trim()};
const titleOf=h=>{const d=document.createElement('div');d.innerHTML=h||'';const e=d.querySelector('h1,h2,h3');return(e?e.textContent:(d.textContent||'')).trim().replace(/\s+/g,' ').slice(0,60)||'(untitled)'};
function kind(s){const c=String(s.imgBy||'');
 if(!c)return{k:'none',t:'No credit recorded',n:3};
 if(/article image/i.test(c)&&!/·.*(CC|public|PD)/i.test(c.replace(/Wikipedia · article image/i,'')))return{k:'unk',t:'Licence unknown, look it up',n:2};
 if(/NC\b|non-?commercial/i.test(c))return{k:'nc',t:'Non-commercial only',n:2};
 if(/OpenStreetMap|ODbL/i.test(c))return{k:'by',t:'Credit required (\u00a9 OpenStreetMap)',n:1};
 if(/CC0|public domain|PDM|\bPD\b|NASA/i.test(c))return{k:'free',t:'Free to use',n:0};
 if(/pixabay|pexels|unsplash/i.test(c))return{k:'free',t:'Free licence, credit appreciated',n:0};
 if(/BY-SA|BY SA/i.test(c))return{k:'sa',t:'Credit + same licence',n:1};
 if(/CC[ -]BY|\bBY\b/i.test(c))return{k:'by',t:'Credit required',n:1};
 return{k:'unk',t:'Check the page',n:2}}
const pics=()=>(deck.slides||[]).map((s,i)=>({s,i})).filter(({s})=>{if(/data-wcred|data-wsrc/.test(s.h||''))return false;return s.imgBy||/<img[\s>]/i.test(s.h||'')});
{const st=document.createElement('style');st.textContent='#sfweb #wcrd{position:absolute;inset:0;z-index:6;background:var(--ui);display:flex;flex-direction:column}#sfweb #wcrd .ch{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid var(--ul);background:var(--ub)}#sfweb #wcrd .cb{flex:1;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}#sfweb #wcrd .cr{border:1px solid var(--ul);border-radius:10px;padding:8px 10px;background:var(--ub);font-size:12.5px;display:flex;flex-direction:column;gap:4px}#sfweb #wcrd .cr b{font-size:13px}#sfweb #wcrd .chip{display:inline-block;font-size:11px;border-radius:99px;padding:1px 8px;border:1px solid var(--ul)}#sfweb #wcrd .chip.free{background:#dcfce7;color:#14532d}#sfweb #wcrd .chip.by,#sfweb #wcrd .chip.sa{background:#fef3c7;color:#78350f}#sfweb #wcrd .chip.unk,#sfweb #wcrd .chip.nc{background:#ffedd5;color:#7c2d12}#sfweb #wcrd .chip.none{background:#fee2e2;color:#7f1d1d}#sfweb #wcrd .cs{padding:6px 12px;font-size:12px;border-top:1px solid var(--ul);background:var(--ub);min-height:28px}#sfweb #wcrd .cs.err{color:#e11d48}#sfweb #wcrd .cs.ok{color:#15803d}#sfweb #wcrd .cr a{color:var(--up)}';document.head.append(st)}
const ov=document.createElement('div');ov.id='wcrd';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Picture credits');p.append(ov);
let busyC=0,msg=['',''];
const say=(t,k)=>{msg=[t,k||''];const e=ov.querySelector('.cs');if(e){e.textContent=t;e.className='cs '+(k||'')}};
function draw(){const L=pics(),bad=L.filter(x=>kind(x.s).n>=2).length,unk=L.filter(x=>kind(x.s).k==='unk'&&/article image/i.test(x.s.imgBy||'')).length;
 ov.innerHTML=`<div class="ch"><b>Picture credits</b><span class="wdis">${L.length?L.length+' slide'+(L.length>1?'s':'')+' with pictures'+(bad?', '+bad+' need attention':', all clear'):'No pictures in this deck yet'}</span><span style="flex:1"></span>${unk?`<button class="btn" id="wcl" type="button" title="Ask Wikimedia Commons for the author and licence of each article picture">Look up ${unk} licence${unk>1?'s':''}</button>`:''}<button class="btn p" id="wcs" type="button"${L.length?'':' disabled'}>${deck.slides.some(s=>/data-wcred/.test(s.h||''))?'↻ Update credits slide':'＋ Add credits slide'}</button><button class="btn" id="wcx" type="button" aria-label="Close picture credits">✕</button></div>
 <div class="cb">${L.length?L.map(({s,i})=>{const k=kind(s);return`<div class="cr"><div><b>Slide ${i+1}</b> · ${esc(titleOf(s.h))} <span class="chip ${k.k}">${esc(k.t)}</span></div><div dir="auto">${s.imgBy?esc(s.imgBy):'This slide has a picture but no author or licence is saved.'}</div><div class="bt" style="display:flex;gap:6px;flex-wrap:wrap">${s.imgPage?`<a href="${esc(s.imgPage)}" target="_blank" rel="noopener noreferrer">Picture page ↗</a>`:''}<button class="btn" data-go="${i}" type="button">Go to slide</button></div></div>`}).join(''):'<div class="em" style="margin:auto;opacity:.65;text-align:center">Add pictures from the Pictures tab or an article, then come back here.</div>'}</div><div class="cs ${msg[1]}" role="status" aria-live="polite">${esc(msg[0])}</div>`;
 ov.querySelector('#wcx').onclick=()=>{ov.hidden=true};
 ov.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{try{typeof go==='function'?go(+b.dataset.go):render()}catch(e){}ov.hidden=true});
 const l=ov.querySelector('#wcl');if(l)l.onclick=lookup;ov.querySelector('#wcs').onclick=credSlide}
async function fileInfo(host,pageUrl){
 const t=decodeURIComponent((pageUrl.split('/wiki/')[1]||'').split('#')[0]).replace(/_/g,' ');if(!t)throw new Error('no title');
 const api=h=>'https://'+h+'/w/api.php?action=query&format=json&origin=*&redirects=1';
 const a=await J(api(host)+'&prop=pageimages&piprop=name&titles='+enc(t),0,9000),pg=Object.values((a.query||{}).pages||{})[0]||{};
 if(!pg.pageimage)throw new Error('no picture');
 for(const h of ['commons.wikimedia.org',host]){const b=await J(api(h)+'&prop=imageinfo&iiprop=extmetadata|url&titles='+enc('File:'+pg.pageimage),0,9000),q=Object.values((b.query||{}).pages||{})[0]||{},i=(q.imageinfo||[])[0];
  if(i){const m=i.extmetadata||{},lic=strip((m.LicenseShortName||{}).value),art=strip((m.Artist||{}).value).slice(0,70)||'Wikimedia contributors';if(lic)return{by:art+' · '+lic,page:i.descriptionurl||pageUrl,art,lic}}}
 throw new Error('no licence data')}
async function lookup(){if(busyC)return;busyC=1;const L=pics().filter(x=>/article image/i.test(x.s.imgBy||'')&&x.s.imgPage&&/\/wiki\//.test(x.s.imgPage));let ok=0,fail=0;
 for(let n=0;n<L.length;n++){const {s}=L[n];say('Looking up licence '+(n+1)+' of '+L.length+'…');
  try{const host=(s.imgPage.match(/\/\/([^/]+)/)||[])[1],r=await fileInfo(host,s.imgPage);s.imgBy=r.by;s.imgPage=r.page;s.capPic='Picture: '+r.art+', '+r.lic+' (Wikimedia)';
   const d=document.createElement('div');d.innerHTML=s.h;const S1=d.querySelector('.s');if(S1){setCap(S1,s,0);s.h=d.innerHTML}ok++}catch(e){fail++}}
 busyC=0;try{render();flushSave()}catch(e){}
 draw();say(ok+' licence'+(ok===1?'':'s')+' found'+(fail?', '+fail+' could not be found (open the picture page and check by hand)':'')+'.',ok?'ok':'err')}
function credSlide(){const L=pics();if(!L.length){say('No pictures to credit yet.','err');return}
 const rows=L.map(({s,i})=>`<li${CE} dir="auto" style="font-size:${L.length>8?15:18}px">Slide ${i+1}: ${s.imgBy?(s.imgPage?`<a href="${esc(s.imgPage)}">${esc(s.imgBy)}</a>`:esc(s.imgBy)):'<em>credit missing</em>'}</li>`).join('');
 const h=`<div class="s" data-wcred="1" style="justify-content:flex-start;padding-top:56px"><h2${CE}>Picture credits</h2><ul${CE}>${rows}</ul><p${CE} style="font-size:13px;opacity:.7;margin-top:14px">Pictures come from Wikimedia Commons and other open sources. Each licence is on the linked picture page.</p></div>`;
 const i=deck.slides.findIndex(s=>/data-wcred/.test(s.h||'')),base=deck.slides[cur]||{};
 if(i>=0)deck.slides[i].h=h;else deck.slides.push({h,...(base.th?{th:base.th}:{})});
 try{typeof go==='function'?go(i>=0?i:deck.slides.length-1):render()}catch(e){}try{flushSave()}catch(e){}
 draw();say(i>=0?'Credits slide updated ('+L.length+' picture'+(L.length>1?'s':'')+').':'Credits slide added at the end ('+L.length+' picture'+(L.length>1?'s':'')+').','ok')}
function addBtn(){const w=$('#wtools');if(!w||w.querySelector('#wcrb'))return;w.insertAdjacentHTML('beforeend','<button class="btn" id="wcrb" type="button" title="Check the author and licence of every picture in the deck">Picture credits</button>');$('#wcrb').onclick=()=>{msg=['',''];draw();ov.hidden=false}}
addBtn();try{new MutationObserver(addBtn).observe($('#wtools'),{childList:true})}catch(e){}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden){e.preventDefault();e.stopImmediatePropagation();ov.hidden=true}},true);
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk18]'))hp.insertAdjacentHTML('beforeend','<table data-wk18><tr><td>Wikipedia: picture credits</td><td>\u201c🖼 Picture credits\u201d lists every picture in the deck with a colour tag: free to use, credit required, credit + same licence, non-commercial only, licence unknown, or no credit saved. \u201cLook up licences\u201d asks Wikimedia Commons for the real author and licence of article pictures and updates the small caption on the slide. \u201cAdd credits slide\u201d builds one slide listing all credits with links, and updates it if you run it again.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step18',pictureKind:kind});
}

/* ===== Wikipedia step 19: explore related articles, Simple English, reading level, keyword comparison ===== */
{
if(!LANGS.some(l=>l[0]==='simple')){LANGS.push(['simple','Simple English']);const sel=$('#wlang');if(sel)sel.innerHTML=LANGS.map(([c,n])=>`<option value="${c}"${c===lang?' selected':''}>${n}</option>`).join('')}
const run19=q=>{$('#wq').value=q;asearch()};
const STOP=new Set('about after again against also another because been before being between both called could during each early from have having here however into itself later made make many more most much must other over part same several since some still such than that their them then there these they this those through under until upon used uses using very were what when where which while whom whose will with within without would your known first second third often often well only year years including include includes among'.split(' '));
const words=t=>(String(t||'').toLowerCase().match(/[\p{L}]{5,}/gu)||[]).filter(w=>!STOP.has(w));
function freq(t){const m=new Map();words(t).forEach(w=>m.set(w,(m.get(w)||0)+1));return m}
const syl=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(!w)return 0;let n=(w.match(/[aeiouy]+/g)||[]).length;if(n>1&&/e$/.test(w)&&!/le$/.test(w))n--;return Math.max(1,n)};
function level(txt){const s=(String(txt).match(/[.!?](\s|$)/g)||[]).length||1,w=String(txt).match(/[A-Za-z']+/g)||[];if(w.length<30)return null;
 const sy=w.reduce((a,x)=>a+syl(x),0),ease=206.835-1.015*(w.length/s)-84.6*(sy/w.length),gr=0.39*(w.length/s)+11.8*(sy/w.length)-15.59;
 return{ease:Math.round(ease),grade:Math.max(1,Math.round(gr)),tag:ease>=70?'easy':ease>=50?'medium':ease>=30?'hard':'very hard'}}
const _cn19=acnt;acnt=function(){_cn19();const e=$('#wcnt');if(!e||!AF)return;const a=picks();if(!a.length||!/^(en|simple)$/.test(lang))return;const L=level(a.join(' '));
 if(L)e.textContent+=' Reading level: '+L.tag+' (about grade '+L.grade+').'};
async function toSimple(back){if(!AF)return;const t=AF.r.title;status(back?'Opening the standard article…':'Looking for a Simple English version…');
 try{if(back){lang='en';sj('sfweb-lang',lang);$('#wlang').value='en';run19(t);return}
  const j=await J('https://simple.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=info&titles='+enc(t),0,9000),pg=Object.values((j.query||{}).pages||{})[0]||{};
  if(pg.missing!==undefined||pg.invalid!==undefined){status('There is no Simple English version of “'+t+'”. Try a shorter title.','err');return}
  lang='simple';sj('sfweb-lang',lang);$('#wlang').value='simple';run19(t)}
 catch(e){status('Could not reach Simple English Wikipedia ('+String(e&&e.message||e).slice(0,40)+').','err')}}
async function fullText(title){const j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&prop=extracts&explaintext=1&titles='+enc(title),0,15000),pg=Object.values((j.query||{}).pages||{})[0]||{};return{text:pg.extract||'',title:pg.title||title,url:pg.fullurl||wurl(pg.title||title)}}
async function kwSlide(other,btn){if(!AF)return;const A=AF.r;if(other.title===A.title){status('Pick a different article to compare.','err');return}
 if(btn)btn.disabled=true;status('Comparing “'+A.title+'” with “'+other.title+'”…');
 try{const [a,b]=await Promise.all([AF.full?Promise.resolve({text:AF.secs.map(s=>s.t).join(' ')}):fullText(A.title),fullText(other.title)]);
  other={title:other.title,url:b.url||wurl(other.title)};const fa=freq(a.text),fb=freq(b.text);if(fa.size<8||fb.size<8){status('One of the articles is too short to compare.','err');return}
  const top=m=>[...m].sort((x,y)=>y[1]-x[1]);
  const only=(x,y)=>top(x).filter(([w,c])=>c>=2&&!y.has(w)).slice(0,6).map(e=>e[0]);
  const both=[...fa].filter(([w])=>fb.has(w)).map(([w,c])=>[w,Math.min(c,fb.get(w))]).sort((x,y)=>y[1]-x[1]).slice(0,6).map(e=>e[0]);
  if(!both.length&&!only(fa,fb).length){status('No clear keywords found.','err');return}
  const chips=l=>l.length?`<ul${CE} style="font-size:22px;line-height:1.5">${l.map(w=>`<li${CE} dir="auto">${esc(w)}</li>`).join('')}</ul>`:`<p${CE} style="opacity:.6">(none found)</p>`;
  const col=(t,l)=>`<div class="card"><h3${CE} dir="auto">${esc(t)}</h3>${chips(l)}</div>`;
  const h=`<div class="s" style="justify-content:flex-start;padding-top:56px"><h2${CE} dir="auto">${esc(A.title)} and ${esc(other.title)}: key words</h2><div class="cols" style="grid-template-columns:repeat(3,1fr);gap:22px;margin-top:18px">${col('Only '+A.title,only(fa,fb))}${col('Both',both)}${col('Only '+other.title,only(fb,fa))}</div></div>`;
  const base=deck.slides[cur]||{},ns={h,...(base.th?{th:base.th}:{})};
  ns.n='Key words compared from the full text of two Wikipedia articles.\nWikipedia: “'+A.title+'”\nSource: '+A.url+' (CC BY-SA 4.0)\nWikipedia: “'+other.title+'”\nSource: '+other.url+' (CC BY-SA 4.0)';
  wmeta(ns);ns.wikiPage2=other.url;ns.wikiTxt2='“'+other.title+'” ('+lang+'.wikipedia.org)';
  if(ns.capTxt)ns.capTxt='Sources: Wikipedia, “'+A.title+'” and “'+other.title+'”, CC BY-SA 4.0';
  const dv=document.createElement('div');dv.innerHTML=ns.h;setCap(dv.querySelector('.s'),ns,0);ns.h=dv.innerHTML;
  deck.slides.splice(cur+1,0,ns);try{typeof go==='function'?go(cur+1):render()}catch(e){}try{flushSave()}catch(e){}
  status('Key-words slide added after slide '+(cur+1)+'.','ok')}
 catch(e){status('Could not compare ('+String(e&&e.message||e).slice(0,40)+').','err')}finally{if(btn)btn.disabled=false}}
let exGen=0;
async function explore(box){const my=++exGen,t=AF.r.title;box.innerHTML='<span class="wdis">Finding related articles…</span>';
 try{const j=await J(WAPI()+'?action=query&format=json&origin=*&generator=search&gsrnamespace=0&gsrlimit=9&gsrsearch='+enc('morelike:'+t)+'&prop=pageimages|description&piprop=thumbnail&pithumbsize=120&pilimit=9',0,10000);
  if(my!==exGen||!AF||AF.r.title!==t)return;
  const l=Object.values((j.query||{}).pages||{}).sort((a,b)=>(a.index||0)-(b.index||0)).filter(x=>x.title!==t);
  if(!l.length){box.innerHTML='<span class="wdis">No related articles found.</span>';return}
  box.innerHTML=l.map((x,i)=>`<div class="wex" data-i="${i}">${x.thumbnail?`<img src="${esc(x.thumbnail.source)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:'<span class="wph"></span>'}<div><b dir="auto">${esc(x.title)}</b><span dir="auto">${esc(x.description||'')}</span><div class="bt"><button class="btn" data-o="${i}" type="button">Open</button><button class="btn" data-c="${i}" type="button" title="Add a slide comparing the key words of both articles">Compare words</button></div></div></div>`).join('');
  box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>run19(l[+b.dataset.o].title));
  box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>kwSlide(l[+b.dataset.c],b))}
 catch(e){if(my===exGen)box.innerHTML='<span class="wdis">Related articles could not be loaded. Check your connection.</span>'}}
{const s=document.createElement('style');s.textContent='#sfweb .wex{display:flex;gap:8px;align-items:flex-start;border:1px solid var(--ul);border-radius:10px;padding:6px;margin-top:6px;background:var(--ui)}#sfweb .wex img,#sfweb .wex .wph{width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none;background:var(--ul)}#sfweb .wex b{display:block;font-size:12.5px}#sfweb .wex span{display:block;font-size:11.5px;opacity:.7;line-height:1.3}#sfweb .wex .bt{margin-top:4px}#sfweb #wexp summary{cursor:pointer;font-weight:600;padding:4px 0}';document.head.append(s)}
const _ad19=adetail;adetail=function(){_ad19();if(mode!=='art'||!AF)return;const d=$('#wdet'),anchor=(d.querySelector('#wpin')||d.querySelector('#wnew')||{}).parentElement;if(!anchor)return;
 const simple=lang==='simple',canS=lang==='en'||simple;
 anchor.insertAdjacentHTML('afterend',`<div class="bt">${canS?`<button class="btn" id="wsimp" type="button" title="${simple?'Go back to the standard English article':'Read the Simple English version, with shorter sentences and easier words'}">${simple?'↩ Standard English':'Simple English'}</button>`:''}</div><details id="wexp"><summary>Explore related articles</summary><div id="wexpb"></div></details>`);
 const sb=$('#wsimp');if(sb)sb.onclick=()=>toSimple(simple);
 const dt=$('#wexp');dt.ontoggle=()=>{if(dt.open&&!dt.dataset.l){dt.dataset.l=1;explore($('#wexpb'))}};
 acnt()};
const _sm19=setMode;setMode=function(m){_sm19(m);exGen++};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk19]'))hp.insertAdjacentHTML('beforeend','<table data-wk19><tr><td>Wikipedia: explore and simplify</td><td>\u201c🧭 Explore related articles\u201d shows similar articles with a picture and a one-line description; Open reads one, \u201c🧩 Compare words\u201d adds a slide with the key words only in each article and the ones they share. \u201c📘 Simple English\u201d switches to the Simple English Wikipedia version (shorter sentences, easier words) and \u201c↩ Standard English\u201d goes back. The count line under the sentences now shows the reading level (easy to very hard, about which school grade) of what you ticked, for English and Simple English.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step19',level});
}

/* ===== Wikipedia step 20: map slide (OpenStreetMap tiles) and Wikidata numbers (cards and column charts) ===== */
{
const WD='https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=claims&ids=';
const UNITS={Q712226:'km²',Q25343:'m²',Q11573:'m',Q828224:'km',Q174728:'cm',Q11570:'kg',Q11574:'s',Q25267:'K',Q25269:'°C',Q182429:'m/s',Q2051836:'m/s'};
const PROPS=[['P1082','Population'],['P2046','Area'],['P2044','Elevation'],['P2048','Height'],['P2043','Length'],['P2067','Mass'],['P1081','Human Development Index'],['P2250','Life expectancy'],['P571','Founded'],['P1128','Employees'],['P2139','Revenue'],['P2295','Net profit']];
const nf=new Intl.NumberFormat('en',{maximumFractionDigits:2}),cf=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1});
const yearOf=t=>{const m=/^([+-])(\d+)-/.exec(t||'');return m?(m[1]==='-'?-1:1)*(+m[2]):null};
function claimVal(c){const dv=(c.mainsnak||{}).datavalue;if(!dv)return null;const v=dv.value;
 if(dv.type==='quantity'){const n=parseFloat(v.amount);if(isNaN(n))return null;const u=UNITS[(String(v.unit).match(/Q\d+$/)||[''])[0]]||'';return{n,u}}
 if(dv.type==='time'){const y=yearOf(v.time);return y==null?null:{n:y,u:'',year:1}}
 return null}
const when=c=>{const q=((c.qualifiers||{}).P585||[])[0],t=q&&q.datavalue&&q.datavalue.value&&q.datavalue.value.time;return yearOf(t)};
const fmt=(v,compact)=>v.year?String(v.n<0?Math.abs(v.n)+' BC':v.n):(compact&&Math.abs(v.n)>=10000?cf.format(v.n):nf.format(v.n))+(v.u?(/^[a-z°]/i.test(v.u)&&v.u.length>2?' ':'\u202f')+v.u:'');
function pick(claims){const a=(claims||[]).filter(c=>c.rank!=='deprecated'&&claimVal(c));if(!a.length)return null;
 const pref=a.filter(c=>c.rank==='preferred');const pool=pref.length?pref:a;
 const dated=pool.filter(c=>when(c)!=null).sort((x,y)=>when(y)-when(x));return dated[0]||pool[0]}
function parseWD(cl){const facts=[],series=[];
 PROPS.forEach(([id,label])=>{const arr=cl[id];if(!arr)return;const c=pick(arr);if(!c)return;const v=claimVal(c),y=when(c);
  facts.push({id,label,v,text:fmt(v),y});
  const pts=arr.filter(c=>c.rank!=='deprecated').map(c=>({v:claimVal(c),y:when(c)})).filter(x=>x.v&&x.y!=null&&!x.v.year);
  const seen=new Map();pts.forEach(x=>seen.set(x.y,x.v));const s=[...seen].map(([y,v])=>({y,v})).sort((a,b)=>a.y-b.y);
  if(s.length>=3)series.push({id,label,pts:s})});
 return{facts,series}}
function coordsOf(cl){const c=pick(cl.P625);const v=c&&c.mainsnak.datavalue&&c.mainsnak.datavalue.value;return v&&typeof v.latitude==='number'?{lat:v.latitude,lon:v.longitude}:null}
const dms=(lat,lon)=>Math.abs(lat).toFixed(4)+'° '+(lat<0?'S':'N')+', '+Math.abs(lon).toFixed(4)+'° '+(lon<0?'W':'E');
async function loadGeo(){const r=AF.r,j=await J(WAPI()+'?action=query&format=json&origin=*&redirects=1&prop=coordinates|pageprops&colimit=1&coprimary=primary&ppprop=wikibase_item&titles='+enc(r.title),0,12000),pg=Object.values((j.query||{}).pages||{})[0]||{};
 let co=pg.coordinates&&pg.coordinates[0]?{lat:pg.coordinates[0].lat,lon:pg.coordinates[0].lon}:null;const q=(pg.pageprops||{}).wikibase_item||'';let facts=[],series=[];
 if(q){try{const w=await J(WD+q+'&props=claims',0,12000),cl=(((w.entities||{})[q])||{}).claims||{};const p=parseWD(cl);facts=p.facts;series=p.series;if(!co)co=coordsOf(cl)}catch(e){}}
 return{co,q,facts,series}}
async function buildMap(lat,lon,z){const W=768,H=480,n=Math.pow(2,z);lat=Math.max(-85.05,Math.min(85.05,lat));const rad=lat*Math.PI/180;
 const xf=(lon+180)/360*n,yf=(1-Math.log(Math.tan(rad)+1/Math.cos(rad))/Math.PI)/2*n,cx=Math.floor(xf),cy=Math.floor(yf);
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');if(!g)throw new Error('no canvas');
 g.fillStyle='#e5e3df';g.fillRect(0,0,W,H);const px=(xf-cx)*256,py=(yf-cy)*256,jobs=[];
 for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++){const ty=cy+k;if(ty<0||ty>=n)continue;const tx=((cx+i)%n+n)%n,x=W/2-px+i*256,y=H/2-py+k*256;
  jobs.push(new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';const t=setTimeout(()=>res(0),12000);im.onload=()=>{clearTimeout(t);try{g.drawImage(im,x,y,256,256);res(1)}catch(e){res(0)}};im.onerror=()=>{clearTimeout(t);res(0)};im.src='https://tile.openstreetmap.org/'+z+'/'+tx+'/'+ty+'.png'}))}
 const ok=(await Promise.all(jobs)).filter(Boolean).length;if(ok<Math.ceil(jobs.length/2))throw new Error('map tiles did not load');
 g.beginPath();g.arc(W/2,H/2,12,0,Math.PI*2);g.fillStyle='#e11d48';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.beginPath();g.arc(W/2,H/2,4,0,Math.PI*2);g.fillStyle='#fff';g.fill();
 const at='© OpenStreetMap contributors';g.font='12px sans-serif';const tw=g.measureText?g.measureText(at).width:150;g.fillStyle='rgba(255,255,255,.85)';g.fillRect(W-tw-14,H-22,tw+14,22);g.fillStyle='#222';g.fillText(at,W-tw-7,H-7);
 return c.toDataURL('image/jpeg',.85)}
const hd=t=>`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">${esc(t)}</h2>`;
function finish(ns,note,what,extraCap){const r=AF.r;addNote(ns,[note]);wmeta(ns);
 if(ns.capTxt)ns.capTxt+=extraCap?' | '+extraCap:'';else if(extraCap)ns.capTxt=extraCap;
 const dv=document.createElement('div');dv.innerHTML=ns.h;const S1=dv.querySelector('.s');if(S1){setCap(S1,ns,0);ns.h=dv.innerHTML}
 const base=deck.slides[cur]||{};if(base.th)ns.th=base.th;const at=cur;deck.slides.splice(at+1,0,ns);try{typeof go==='function'?go(at+1):render()}catch(e){}try{flushSave()}catch(e){}
 status(what+' added after slide '+(at+1)+'.','ok')}
async function mapSlide(D,btn){const r=AF.r,z=+$('#wmpz').value,withTxt=$('#wmpt').checked,sel=withTxt?picks().slice(0,2):[];
 btn.disabled=true;status('Drawing the map…');
 try{const src=await buildMap(D.co.lat,D.co.lon,z),lk='https://www.openstreetmap.org/?mlat='+D.co.lat+'&mlon='+D.co.lon+'#map='+z+'/'+D.co.lat+'/'+D.co.lon,txt=dms(D.co.lat,D.co.lon);
  const h=hd(r.title+': where it is')+`<div style="display:flex;gap:24px;align-items:flex-start;margin-top:14px"><img src="${src}" alt="${esc('Map showing the location of '+r.title)}" style="width:${sel.length?'58%':'100%'};max-height:380px;object-fit:cover;border-radius:14px;box-shadow:0 8px 24px #0004"><div style="flex:1;min-width:0"><p${CE} style="font-size:14px;opacity:.65;margin:0">Coordinates</p><p${CE} style="font-size:24px;margin:2px 0 12px">${esc(txt)}</p>${sel.length?`<ul${CE} style="font-size:18px">${sel.map(x=>`<li${CE} dir="auto">${esc(short(x))}</li>`).join('')}</ul>`:''}</div></div></div>`;
  const ns={h,imgBy:'OpenStreetMap contributors · ODbL',imgPage:lk,capPic:'Map © OpenStreetMap contributors (ODbL)'};
  finish(ns,'Map of '+r.title+' at '+txt+' (zoom '+z+').\nMap data © OpenStreetMap contributors, ODbL: '+lk+'\nCoordinates from Wikipedia'+(D.q?' / Wikidata '+D.q:'')+'.','Map slide','Map © OpenStreetMap contributors (ODbL)')}
 catch(e){status('Could not draw the map ('+String(e&&e.message||e).slice(0,50)+'). Check your connection and try again.','err')}finally{btn.disabled=false}}
function cardsSlide(D){const a=[...$('#wmpb').querySelectorAll('[data-wf]:checked')].map(c=>D.facts[+c.dataset.wf]);if(!a.length){status('Tick at least one number.','err');return}
 const b=a.slice(0,4),n=b.length;const h=hd(AF.r.title+': key numbers')+`<div class="cols" style="grid-template-columns:repeat(${n},1fr);gap:20px;margin-top:20px">${b.map(f=>{const t=fmt(f.v);return`<div class="card"><p${CE} style="font-size:13px;opacity:.65;text-transform:uppercase;letter-spacing:.04em;margin:0 0 6px">${esc(f.label)}${f.y?' · '+f.y:''}</p><div class="big"${CE} style="font-size:${t.length>12?34:t.length>8?44:58}px">${esc(t)}</div></div>`}).join('')}</div></div>`;
 finish({h},'Key numbers from Wikidata'+(D.q?' ('+D.q+')':'')+': '+b.map(f=>f.label+' '+fmt(f.v)+(f.y?' ('+f.y+')':'')).join('; ')+'.\nWikidata is available under CC0: https://www.wikidata.org/wiki/'+D.q,'Key numbers slide','Data: Wikidata (CC0)')}
function chartSlide(D){const s=D.series[+$('#wmps').value];if(!s)return;let p=s.pts.slice();if(p.length>12){const st=(p.length-1)/11;p=Array.from({length:12},(_,i)=>p[Math.round(i*st)])}
 const mx=Math.max(...p.map(x=>x.v.n))||1,u=p[0].v.u;
 const h=hd(AF.r.title+': '+s.label.toLowerCase()+' over time')+`<div style="display:flex;align-items:flex-end;gap:${p.length>8?8:16}px;height:320px;margin-top:18px">${p.map(x=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><span${CE} style="font-size:${p.length>8?13:16}px;font-weight:600;margin-bottom:4px">${esc(fmt(x.v,true))}</span><div style="width:100%;height:${Math.max(2,x.v.n/mx*84).toFixed(1)}%;background:var(--ac);border-radius:6px 6px 0 0"></div><span${CE} style="font-size:${p.length>8?13:16}px;opacity:.75;margin-top:6px">${x.y}</span></div>`).join('')}</div></div>`;
 finish({h},s.label+' over time from Wikidata'+(D.q?' ('+D.q+')':'')+': '+p.map(x=>x.y+' '+fmt(x.v)).join(', ')+'.\nWikidata is available under CC0: https://www.wikidata.org/wiki/'+D.q,'Column chart slide','Data: Wikidata (CC0)')}
async function openGeo(box){const A0=AF,st=$('#wmpst');st.textContent='Looking up coordinates and Wikidata numbers…';
 try{const D=A0._geo||(A0._geo=await loadGeo());if(AF!==A0)return;const b=$('#wmpb');let out='';
  if(!D.co&&!D.facts.length){st.textContent='This article has no coordinates or Wikidata numbers.';b.innerHTML='';return}
  st.textContent=(D.co?'Coordinates found. ':'')+(D.facts.length?D.facts.length+' Wikidata number'+(D.facts.length>1?'s':'')+(D.series.length?', '+D.series.length+' with history.':'.'):'');
  if(D.co)out+=`<div class="bt"><b>Map</b> <span class="wdis">${esc(dms(D.co.lat,D.co.lon))}</span></div><div class="bt"><label>Zoom <select id="wmpz" aria-label="Map zoom"><option value="4">Continent</option><option value="6">Country</option><option value="8">Region</option><option value="11" selected>City</option><option value="14">Street</option></select></label><label><input type="checkbox" id="wmpt" checked> Add up to 2 ticked sentences</label></div><div class="bt"><button class="btn p" id="wmpgo" type="button">Map slide</button></div>`;
  if(D.facts.length)out+=`<div class="bt"><b>Numbers</b></div><ul class="wq">${D.facts.map((f,k)=>`<li><label><input type="checkbox" data-wf="${k}"${k<3?' checked':''}><span><b>${esc(f.label)}</b>: ${esc(f.text)}${f.y?' ('+f.y+')':''}</span></label></li>`).join('')}</ul><div class="bt"><button class="btn p" id="wmpcard" type="button">Key numbers slide</button></div>`;
  if(D.series.length)out+=`<div class="bt"><b>Over time</b></div><div class="bt"><select id="wmps" aria-label="Series">${D.series.map((s,k)=>`<option value="${k}">${esc(s.label)} (${s.pts.length} values, ${s.pts[0].y}–${s.pts[s.pts.length-1].y})</option>`).join('')}</select><button class="btn p" id="wmpch" type="button">Column chart slide</button></div>`;
  out+='<div class="sm">Numbers: Wikidata (CC0). Map: © OpenStreetMap contributors (ODbL).</div>';b.innerHTML=out;
  const g=$('#wmpgo');if(g)g.onclick=()=>mapSlide(D,g);const c=$('#wmpcard');if(c)c.onclick=()=>cardsSlide(D);const h=$('#wmpch');if(h)h.onclick=()=>chartSlide(D)}
 catch(e){st.textContent='Could not load map and data ('+String(e&&e.message||e).slice(0,40)+').'}}
const _ad20=adetail;adetail=function(){_ad20();if(mode!=='art'||!AF)return;const d=$('#wdet'),after=d.querySelector('#wtb')||[...d.querySelectorAll('.sm')].pop();if(!after)return;
 const html=`<details id="wmp"><summary>Map and data (Wikidata)</summary><div class="sm" id="wmpst" style="margin-top:6px">Open to look for a map location and numbers.</div><div id="wmpb"></div></details>`;
 if(after.id==='wtb')after.insertAdjacentHTML('afterend',html);else after.insertAdjacentHTML('beforebegin',html);
 const dt=$('#wmp');dt.ontoggle=()=>{if(dt.open&&AF)openGeo(dt)}};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk20]'))hp.insertAdjacentHTML('beforeend','<table data-wk20><tr><td>Wikipedia: map and data</td><td>Open \u201c🗺 Map and data (Wikidata)\u201d on an article. If it has coordinates you can add a map slide (zoom from continent to street, optional sentences beside it, \u00a9 OpenStreetMap credit printed on the map). Tick Wikidata numbers (population, area, height, founded\u2026) for a key-numbers slide, or pick a number that has a history for a column chart slide. Sources go in the notes and the slide caption.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step20',parseWD,buildMap});
}

/* ===== Wikipedia step 21: faster and more reliable (memory cache, retry, offline notice, hover preload) ===== */
{
const TTL=10*60*1000,CAP=240,mem=new Map(),fly=new Map();let wt=0,hits=0,retried=0,stale=0,online=navigator.onLine!==false;
const isWiki=u=>/^https:\/\/[a-z0-9.-]*\.(wikipedia|wikimedia|wikidata)\.org\//i.test(String(u));
const weight=u=>/action=parse/.test(u)?20:/prop=extracts/.test(u)&&!/exintro/.test(u)?8:1;
const clone=v=>{try{return typeof structuredClone==='function'?structuredClone(v):JSON.parse(JSON.stringify(v))}catch(e){return v}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const put=(k,v)=>{const o=mem.get(k);if(o){wt-=o.w;mem.delete(k)}const w=weight(k);mem.set(k,{t:Date.now(),v,w});wt+=w;
 while(wt>CAP&&mem.size>1){const f=mem.keys().next().value,e=mem.get(f);wt-=e.w;mem.delete(f)}};
const retryable=e=>{const m=String(e&&e.message||'');return /HTTP (408|429|5\d\d)/.test(m)||(e&&e.name==='AbortError')||/Failed to fetch|NetworkError|Load failed|network/i.test(m)};
const plain=(u,o)=>isWiki(u)&&!(o&&(o.body||o.headers||(o.method&&String(o.method).toUpperCase()!=='GET')))&&!/list=random|generator=random/.test(u);
const _J=J;
J=async function(u,opt,ms){
 if(!plain(u,opt))return _J(u,opt,ms);
 const e=mem.get(u);
 if(e&&Date.now()-e.t<TTL){mem.delete(u);mem.set(u,e);hits++;speed();return clone(e.v)}
 if(fly.has(u)){hits++;speed();return clone(await fly.get(u))}
 const pr=(async()=>{let last;
  for(let i=0;i<3;i++){
   try{const v=await _J(u,opt,ms);put(u,v);return v}
   catch(err){last=err;const isAb=err&&err.name==='AbortError';
    if(!retryable(err)||i===(isAb?1:2)||navigator.onLine===false)break;
    retried++;speed();if(!p.hidden&&mode==='art')status('Wikipedia is slow or busy. Trying again ('+(i+2)+' of 3)…');
    await sleep(i===0?600:1500)}}
  if(e){stale++;speed();return e.v}
  throw last})();
 fly.set(u,pr);try{return clone(await pr)}finally{fly.delete(u)}};
/* notice bar: offline warning and a small speed line */
const bar=document.createElement('div');bar.id='wnet';bar.setAttribute('role','status');bar.setAttribute('aria-live','polite');bar.hidden=true;
($('#wdym')||$('#wext')).after(bar);
{const s=document.createElement('style');s.textContent='#sfweb #wnet{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:3px 12px;font-size:12px}#sfweb #wnet .off{background:#fef3c7;color:#78350f;border:1px solid #f59e0b;border-radius:8px;padding:4px 10px}#sfweb #wnet .spd{opacity:.7;font-size:11px}#sfweb #wnet button{font-size:11px;padding:2px 8px;border-radius:99px}';document.head.append(s)}
function speed(){draw()}
function draw(){if(mode!=='art'){bar.hidden=true;return}
 const n=hits+retried+stale;let h='';
 if(!online)h+='<span class="off">You are offline. Saved articles (📥) and the last results still open.</span>';
 if(n)h+='<span class="spd">⚡ '+(hits?hits+' answered from memory':'')+(hits&&(retried||stale)?', ':'')+(retried?retried+' retried':'')+(retried&&stale?', ':'')+(stale?stale+' from older copy':'')+'</span><button class="btn" type="button" id="wnetx" title="Forget remembered answers and start fresh">Clear</button>';
 bar.innerHTML=h;bar.hidden=!h;const x=$('#wnetx');if(x)x.onclick=()=>{mem.clear();wt=0;hits=retried=stale=0;draw();status('Remembered answers cleared.','ok')}}
window.addEventListener('offline',()=>{online=false;draw()});
window.addEventListener('online',()=>{online=true;draw();if(!p.hidden&&mode==='art')status('Back online.','ok')});
const _sm21=setMode;setMode=function(m){_sm21(m);draw()};
/* hover or focus on a result: quietly load the full article so opening it is instant */
const conn=navigator.connection||{};const light=()=>conn.saveData||/(^|-)2g$/.test(conn.effectiveType||'');
let hv=0,hvKey='';
const fullUrl=r=>'https://'+(r.lang||lang)+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=extracts&explaintext=1&exsectionformat=wiki&titles='+enc(r.title);
function arm(e){if(mode!=='art'||!online||light())return;const c=e.target.closest&&e.target.closest('#wgrid .wa:not(.wsk)');if(!c)return;const r=ares[+c.dataset.i];if(!r)return;
 const u=fullUrl(r);if(u===hvKey)return;clearTimeout(hv);hv=setTimeout(()=>{hvKey=u;if(!mem.has(u))J(u,0,20000).catch(()=>{})},350)}
p.addEventListener('mouseover',arm);p.addEventListener('focusin',arm);
p.addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('#wgrid .wa'))clearTimeout(hv)});
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk21]'))hp.insertAdjacentHTML('beforeend','<table data-wk21><tr><td>Wikipedia: faster and steadier</td><td>Answers from Wikipedia and Wikidata are remembered for 10 minutes, so going back to an article or section is instant. If Wikipedia is slow or busy the app tries again up to two more times, and when you are offline it shows the last answer it has. Hover over (or tab to) a result and its full text is loaded quietly, so \u201cLoad full article\u201d is quicker. A bar under the search box shows when you are offline and how many requests were saved; \u201cClear\u201d forgets them. Nothing is preloaded on data-saver or 2G connections.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step21',net:{stats:()=>({hits,retried,stale,size:mem.size,weight:wt}),clear:()=>{mem.clear();wt=0;hits=retried=stale=0;draw()},has:u=>mem.has(u)}});
window.sfWikiVersion='step21-fast';draw();
}

/* ===== Wikipedia step 22: trust check (quality badge, references, "citation needed" flags, warning banners) ===== */
{
const TR=new Map(),keyOf=r=>(r.lang||lang)+'|'+r.title;
const norm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const CNX=/citation needed|better source needed|unreliable source|source needed|failed verification|verification needed/i;
const SEV=/neutral|disput|accuracy|unreliable|original research|hoax|promotion|advert|conflict of interest|biased|one-sided|self-published|copyright|synthesis|unverified|not verified|propaganda|fringe|pseudoscien|contentious/i;
const MED=/citation|reference|source|verif|footnote|unsourced/i;
const PAL={g:['#15803d','Looks solid','✔'],a:['#b45309','Use with care','⚠'],r:['#be123c','Weak: double-check','✖']};
{const s=document.createElement('style');s.textContent='#sfweb .wtr{margin:2px 0}#sfweb .wtc{border:2px solid var(--ul);border-radius:10px;padding:8px 10px;font-size:12.5px;line-height:1.4;background:var(--ui)}#sfweb .wtc h4{margin:0 0 4px;font-size:14px}#sfweb .wtc ul{margin:4px 0 6px;padding-left:18px}#sfweb .wtc li{margin:1px 0}#sfweb .wtc .no{opacity:.75}#sfweb .wfl{display:inline-block;margin-left:6px;font-size:11px;font-style:normal;color:#b45309;border:1px solid #f59e0b;border-radius:99px;padding:0 7px;white-space:nowrap}';document.head.append(s)}
function cnKeys(doc){const keys=new Set(),root=doc.querySelector('.mw-parser-output')||doc.body;let n=0;
 root.querySelectorAll('sup.Inline-Template,sup.noprint').forEach(t=>{const tx=(t.textContent||'');if(lang==='en'?!CNX.test(tx):!t.classList.contains('Inline-Template'))return;n++;
  try{const par=t.closest('p,li,td,dd');if(!par)return;const rg=doc.createRange();rg.setStart(par,0);rg.setEndBefore(t);const fr=rg.cloneContents();
   fr.querySelectorAll('sup,style,script,.noprint,.reference').forEach(e=>e.remove());
   const ss=sentsOf(String(fr.textContent||'').replace(/\u00a0/g,' ')),last=ss[ss.length-1];if(last){const k=norm(last);if(k.length>=18)keys.add(k.slice(-45))}}catch(e){}});
 return{n,keys:[...keys]}}
function banners(doc){const out=[];doc.querySelectorAll('.ambox').forEach(b=>{if(b.parentElement&&b.parentElement.closest('.ambox'))return;
  const inner=[...b.querySelectorAll('.mbox-text-span')];const list=inner.length?inner:[b.querySelector('.mbox-text')||b];
  list.forEach(x=>{const t=String(x.textContent||'').replace(/\s+/g,' ').trim();if(t&&t.length>8&&!out.includes(t))out.push(t.slice(0,170))})});return out.slice(0,8)}
async function gather(r){const l=r.lang||lang,api='https://'+l+'.wikipedia.org/w/api.php';
 const parseU=api+'?action=parse&format=json&origin=*&redirects=1&prop=text&disablelimitreport=1&disableeditsection=1&page='+enc(r.title);
 const infoU=api+'?action=query&format=json&origin=*&redirects=1&prop=info|pageprops&inprop=protection&ppprop=wikibase_item&titles='+enc(r.title);
 const [pa,inf]=await Promise.allSettled([J(parseU,0,20000),J(infoU,0,12000)]);
 const o={ok:{html:pa.status==='fulfilled',info:inf.status==='fulfilled'},badge:'',prot:'',refs:0,words:0,cn:0,keys:[],ban:[]};
 if(pa.status==='fulfilled'){const html=(((pa.value.parse||{}).text||{})['*'])||'',doc=new DOMParser().parseFromString(html,'text/html');
  o.refs=doc.querySelectorAll('ol.references > li').length||doc.querySelectorAll('.reflist li').length;
  const root=doc.querySelector('.mw-parser-output')||doc.body;o.words=String(root.textContent||'').split(/\s+/).filter(Boolean).length;
  const c=cnKeys(doc);o.cn=c.n;o.keys=c.keys;o.ban=banners(doc)}
 if(inf.status==='fulfilled'){const pg=Object.values((inf.value.query||{}).pages||{})[0]||{};
  const pr=(pg.protection||[]).find(x=>x.type==='edit');o.prot=pr?pr.level:'';o.len=pg.length||0;
  const q=(pg.pageprops||{}).wikibase_item;
  if(q){try{const w=await J('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=sitelinks&sitefilter='+l+'wiki&ids='+q,0,10000),sl=(((w.entities||{})[q]||{}).sitelinks||{})[l+'wiki']||{},b=sl.badges||[];
   o.badge=b.includes('Q17437796')?'fa':b.includes('Q17437798')?'ga':b.includes('Q17559452')?'rec':''}catch(e){o.ok.wd=false}}}
 return o}
function judge(o){const why=[];let pts=0;
 if(o.badge==='fa'){pts+=3;why.push(['g','Featured article: editors reviewed it as one of the best on Wikipedia.'])}
 else if(o.badge==='ga'){pts+=2;why.push(['g','Good article: it passed an editor review.'])}
 else if(o.badge==='rec'){pts+=2;why.push(['g','Recommended article: it passed an editor review.'])}
 if(o.ok.html){
  if(o.refs===0){pts-=2;why.push(['r','No references are listed.'])}
  else if(o.refs<5&&o.words>400){pts-=1;why.push(['a','Only '+o.refs+' references for an article of about '+o.words+' words.'])}
  else if(o.refs>=25){pts+=1;why.push(['g',o.refs+' references.'])}
  else why.push(['n',o.refs+' references.']);
  const d=o.cn/Math.max(1,o.words/1000);
  if(o.cn===0)why.push(['g','No “citation needed” tags.']);
  else if(d>=3){pts-=2;why.push(['r',o.cn+' places are tagged “citation needed” (many for its length).'])}
  else if(d>=1){pts-=1;why.push(['a',o.cn+' places are tagged “citation needed”.'])}
  else why.push(['n',o.cn+' place'+(o.cn>1?'s are':' is')+' tagged “citation needed”.']);
  if(o.words&&o.words<250){pts-=1;why.push(['a','Very short article.'])}
  let sev=0,med=0;o.ban.forEach(t=>{if(lang==='en'&&SEV.test(t))sev++;else if(lang!=='en'||MED.test(t))med++});
  pts-=Math.min(3,sev)+Math.min(2,med);
  if(o.ban.length)why.push([sev?'r':med?'a':'n','Warning banner'+(o.ban.length>1?'s':'')+' on the page: '+o.ban.map(t=>'“'+t.slice(0,110)+(t.length>110?'…':'')+'”').join(' ')]);
  else why.push(['g','No warning banners at the top of the page.'])}
 else why.push(['a','The article text could not be read, so references and tags were not checked.']);
 if(o.prot)why.push(['n',o.prot==='sysop'?'Locked: only administrators can edit it (often a sign of disputes or vandalism).':'Semi-protected: new accounts cannot edit it (often because of past vandalism).']);
 const v=o.ok.html||o.badge?(pts>=2?'g':pts>=0?'a':'r'):'a';return{v,pts,why}}
const mark=x=>'<em class="wfl" title="Wikipedia editors tagged this statement as needing a source">⚠ needs a source</em>';
const flagged=x=>{const A=AF;if(!A||!A._cn||!A._cn.length)return false;const n=norm(x);return A._cn.some(k=>n.includes(k))};
function marks(){const A=AF;if(!A||!A._cn||!A._cn.length)return;const ss=secSents(A.secs[A.si]);
 p.querySelectorAll('#wdet .fl li').forEach(li=>{if(li.querySelector('.wfl'))return;const sp=li.querySelector('span[dir]');if(sp&&flagged(sp.textContent))sp.insertAdjacentHTML('afterend',mark())})}
function card(res,r){const[c,l,ic]=PAL[res.v],cn=res.o.cn;
 return`<div class="wtc" style="border-color:${c}"><h4 style="color:${c}">${ic} ${l}</h4><ul>${res.why.map(([k,t])=>`<li class="${k==='n'?'no':''}">${k==='r'?'🔴':k==='a'?'🟠':k==='g'?'🟢':'⚪'} ${esc(t)}</li>`).join('')}</ul>${(res.o.keys||[]).length?'<div class="sm">Statements tagged “citation needed” are marked ⚠ in the sentence list below, and Smart pick skips them.</div>':''}<div class="bt"><button class="btn" id="wtrn" type="button" title="Save this result in the speaker notes of the open slide">Add to speaker notes</button><button class="btn" id="wtrre" type="button">↻ Check again</button></div><div class="sm">A guide, not a verdict. For an important claim, open the cited source.</div></div>`}
async function run(force){const A=AF;if(!A)return;const r=A.r,k=keyOf(r),box=$('#wtrb');if(!box)return;
 if(!force&&TR.has(k)){A._cn=TR.get(k).o.keys;show(TR.get(k),r);return}
 box.innerHTML='<span class="wdis">Checking the article… this reads the whole page, so it can take a few seconds.</span>';status('Checking reliability of “'+r.title+'”…');
 try{const o=await gather(r);if(AF!==A)return;const res=judge(o);res.o=o;res.at=new Date().toISOString().slice(0,10);TR.set(k,res);A._cn=o.keys;show(res,r);
  status('Reliability check done: '+PAL[res.v][1]+'.',res.v==='r'?'err':'ok');if(o.keys.length)adetail()}
 catch(e){if(AF===A){box.innerHTML='<button class="btn" id="wtrgo" type="button">Check reliability</button> <span class="wdis">Could not check ('+esc(String(e&&e.message||e).slice(0,40))+').</span>';$('#wtrgo').onclick=()=>run(0)}status(navigator.onLine===false?'You are offline, so the reliability check cannot run.':'The reliability check failed. Try again.','err')}}
function show(res,r){const box=$('#wtrb');if(!box)return;box.innerHTML=card(res,r);$('#wtrre').onclick=()=>run(1);
 $('#wtrn').onclick=()=>{const s=deck.slides[cur];if(!s){status('There is no slide open.','err');return}if(s.lk){status('This slide is locked.','err');return}
  const o=res.o,t='Reliability check ('+res.at+'): Wikipedia “'+r.title+'” — '+PAL[res.v][1]+'. '+(o.badge==='fa'?'Featured article. ':o.badge==='ga'?'Good article. ':'')+(o.ok.html?o.refs+' references; '+o.cn+' “citation needed” tags. ':'')+(o.ban.length?'Banners: '+o.ban.join('; ')+'. ':'')+'A guide only: verify key claims in the cited sources.';
  s.n=(s.n?String(s.n)+'\n\n':'')+t;try{render();flushSave()}catch(e){}status('Reliability result added to the speaker notes of slide '+(cur+1)+'.','ok')}}
const _ad22=adetail;adetail=function(){_ad22();if(mode!=='art'||!AF)return;const d=$('#wdet'),fb=$('#wfavb'),host=fb&&fb.closest('.bt')||(d&&d.querySelector('h3'));if(!host)return;
 if(!$('#wtrb'))host.insertAdjacentHTML(fb?'afterend':'afterend','<div class="wtr" id="wtrb"><button class="btn" id="wtrgo" type="button" title="Quality badge, number of references, “citation needed” tags and warning banners">Check reliability</button></div>');
 const k=keyOf(AF.r);if(TR.has(k)){AF._cn=TR.get(k).o.keys;show(TR.get(k),AF.r)}else{const g=$('#wtrgo');if(g)g.onclick=()=>run(0)}
 marks();
 const sp=$('#wsmart');if(sp&&AF._cn&&AF._cn.length){const o=sp.onclick,A=AF;sp.onclick=()=>{if(o)o();if(AF!==A)return;let n=0;secSents(A.secs[A.si]).forEach(x=>{if(A.chk.has(x)&&flagged(x)){A.chk.delete(x);n++}});if(n){adetail();status('Smart pick skipped '+n+' sentence'+(n>1?'s':'')+' tagged “citation needed”.','ok')}}}};
const _ac22=acnt;acnt=function(){_ac22();const e=$('#wcnt');if(!e||!AF||!AF._cn||!AF._cn.length)return;const n=picks().filter(flagged).length;if(n)e.textContent+=' ⚠ '+n+' of them '+(n>1?'are':'is')+' tagged “citation needed” on Wikipedia.'};
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk22]'))hp.insertAdjacentHTML('beforeend','<table data-wk22><tr><td>Wikipedia: reliability check</td><td>Press \u201c\ud83d\udee1 Check reliability\u201d on an article. You see whether it is a Featured or Good article, how many references it has, how many statements are tagged \u201ccitation needed\u201d, any warning banners at the top of the page, and whether it is protected. A traffic light sums it up (a guide, not a verdict). Tagged statements are marked in the sentence list, Smart pick skips them, and the count line warns if you ticked one. \u201cAdd to speaker notes\u201d keeps the result with your slide. Tags and banners are read for English Wikipedia; other languages get a simpler check.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step22',trust:{get:r=>TR.get(keyOf(r))||null,check:run,judge,gather,flagged:x=>flagged(x)}});
window.sfWikiVersion='step22-trust';
}

/* ===== Wikipedia step 23: research basket (collect sentences from many articles, reorder, make slides with a source tag on every point) ===== */
{
const BK_KEY='sfweb-wbk',MAXB=80;let BK=lj(BK_KEY,[]);if(!Array.isArray(BK))BK=[];
let ST=Object.assign({s:'bul',n:5,t:'',c:capOn(),r:false},lj('sfweb-wbkset',{}));ST.c=!!ST.c;
const save=()=>{sj(BK_KEY,BK);sj('sfweb-wbkset',{s:ST.s,n:ST.n})};
const today=()=>new Date().toISOString().slice(0,10),MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dsh=iso=>{const[y,m,d]=String(iso).split('-').map(Number);return d+' '+(MONS[m-1]||'')+' '+y};
const aKey=x=>x.l+'|'+x.a,uid=()=>Math.random().toString(36).slice(2,9),chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
const HUE=['#2563eb','#c026d3','#ea580c','#0d9488','#7c3aed','#be123c'];
const PALC={g:['#15803d','Looks solid'],a:['#b45309','Use with care'],r:['#be123c','Weak']};
const trustOf=x=>{try{return window.sfWk&&sfWk.trust?sfWk.trust.get({title:x.a,lang:x.l}):null}catch(e){return null}};
function arts(items){const m=new Map();items.forEach(x=>{if(!m.has(aKey(x)))m.set(aKey(x),{k:aKey(x),a:x.a,l:x.l,u:x.u,rev:x.rev||0,at:x.at||today(),n:m.size+1})});return m}
{const c=document.createElement('style');c.textContent='#sfweb #wbk{position:absolute;inset:0;z-index:6;background:var(--ui);display:flex;flex-direction:column}#sfweb #wbk .ch{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid var(--ul);background:var(--ub)}#sfweb #wbk .ch label{display:flex;gap:5px;align-items:center;font-size:12.5px}#sfweb #wbk .ch input[type=text]{padding:6px 8px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:var(--uf);min-width:0;width:170px}#sfweb #wbk .cb{flex:1;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}#sfweb #wbk .cr{border:1px solid var(--ul);border-radius:10px;padding:8px 10px;background:var(--ub);font-size:13px;display:flex;gap:8px;align-items:flex-start}#sfweb #wbk .cr.off{opacity:.55}#sfweb #wbk .cr .tx{flex:1;min-width:0;line-height:1.4;outline:none;border-radius:6px;padding:1px 3px}#sfweb #wbk .cr .tx:focus{box-shadow:0 0 0 2px var(--up)}#sfweb #wbk .tag{flex:none;color:#fff;border-radius:99px;font-size:11px;padding:1px 8px;font-weight:600}#sfweb #wbk .mv{display:flex;flex-direction:row;gap:3px;flex:none}#sfweb #wbk .mv button{padding:2px 8px;font-size:12px;min-width:36px;min-height:32px}#sfweb #wbk .lg{display:flex;flex-wrap:wrap;gap:8px;font-size:12px}#sfweb #wbk .lg span{border:1px solid var(--ul);border-radius:99px;padding:2px 10px;background:var(--ub)}#sfweb #wbk .cs{padding:6px 12px;font-size:12px;border-top:1px solid var(--ul);background:var(--ub);min-height:28px}#sfweb #wbk .cs.err{color:#e11d48}#sfweb #wbk .cs.ok{color:#15803d}#sfweb #wbk .em{margin:auto;opacity:.65;text-align:center;max-width:380px;line-height:1.5}@media(max-width:600px){#sfweb #wbk .cr{flex-wrap:wrap;align-items:center}#sfweb #wbk .cr .mv{order:3;margin-left:auto}#sfweb #wbk .cr .tx{order:4;flex:1 1 100%}#sfweb #wbk .cr .wfl{order:5}#sfweb #wbk .ch input[type=text]{width:140px}}';document.head.append(c)}
const ov=document.createElement('div');ov.id='wbk';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Research basket');p.append(ov);
let msg=['',''],armed=0;
const say=(t,k)=>{msg=[t,k||''];const e=ov.querySelector('.cs');if(e){e.textContent=t;e.className='cs '+(k||'')}};
function draw(){const A=arts(BK),sel=BK.filter(x=>x.x!==false),cols=[...A.values()];
 ov.innerHTML=`<div class="ch"><b>Research basket</b><span class="wdis">${BK.length?sel.length+' of '+BK.length+' ticked, from '+A.size+' article'+(A.size>1?'s':''):'Empty'}</span><span style="flex:1"></span><button class="btn p" id="wbkgo" type="button"${sel.length?'':' disabled'}>Make slides</button><button class="btn" id="wbkclr" type="button"${BK.length?'':' disabled'}>${armed?'Click again to empty':'Empty basket'}</button><button class="btn" id="wbkx" type="button" aria-label="Close research basket">✕</button></div>
 <div class="ch"><label>Style <select id="wbks" aria-label="Slide style"><option value="bul">Bullets with source tags</option><option value="cmp">Compare articles side by side</option><option value="per">One slide per article</option></select></label><label>Points per slide <select id="wbkn" aria-label="Points per slide">${[3,4,5,6].map(n=>`<option>${n}</option>`).join('')}</select></label><label>Title <input type="text" id="wbkt" placeholder="Research summary" aria-label="Slide title" value="${esc(ST.t)}"></label><label><input type="checkbox" id="wbkc"${ST.c?' checked':''}> Print sources as a caption</label><label><input type="checkbox" id="wbkr"${ST.r?' checked':''}> Add a Sources slide</label></div>
 <div class="cb">${BK.length?`<div class="lg">${cols.map(a=>{const t=trustOf(a),pc=t&&PALC[t.v];return`<span style="border-color:${HUE[(a.n-1)%6]}"><b style="color:${HUE[(a.n-1)%6]}">[${a.n}]</b> ${esc(a.a)} (${esc(a.l)})${pc?` <i style="color:${pc[0]};font-style:normal">· ${pc[1]}</i>`:''}</span>`}).join('')}</div>`+BK.map((x,i)=>{const a=A.get(aKey(x));return`<div class="cr${x.x===false?' off':''}" data-id="${x.id}"><input type="checkbox" data-bi="${x.id}"${x.x!==false?' checked':''} aria-label="Use this sentence"><span class="tag" style="background:${HUE[(a.n-1)%6]}" title="${esc(x.a)}">[${a.n}]</span><span class="tx" contenteditable="true" dir="auto" data-bt="${x.id}" role="textbox" aria-label="Sentence from ${esc(x.a)}">${esc(x.t)}</span>${x.cn?'<em class="wfl" title="Wikipedia editors tagged this statement as needing a source">⚠ needs a source</em>':''}<span class="mv"><button class="btn" type="button" data-up="${x.id}" aria-label="Move up"${i?'':' disabled'}>▲</button><button class="btn" type="button" data-dn="${x.id}" aria-label="Move down"${i<BK.length-1?'':' disabled'}>▼</button><button class="btn" type="button" data-rm="${x.id}" aria-label="Remove from basket">✕</button></span></div>`}).join(''):'<div class="em">Your basket is empty. Open an article, tick the sentences you want and press “🧺 Add ticked to basket”. Do this for several articles, then come back to combine them into slides.</div>'}</div><div class="cs ${msg[1]}" role="status" aria-live="polite">${esc(msg[0])}</div>`;
 $('#wbks').value=ST.s;$('#wbkn').value=String(ST.n)}
function upd(){const b=$('#wbkb');if(b)b.textContent='Basket ('+BK.length+')';const o=$('#wbopen');if(o)o.textContent='Open basket ('+BK.length+')'}
function openB(){armed=0;msg=['',''];draw();ov.hidden=false;const x=ov.querySelector('#wbkx');if(x)x.focus()}
function move(id,d){const i=BK.findIndex(x=>x.id===id),j=i+d;if(i<0||j<0||j>=BK.length)return;[BK[i],BK[j]]=[BK[j],BK[i]];save();draw();const b=ov.querySelector((d<0?'[data-up="':'[data-dn="')+id+'"]');if(b&&!b.disabled)b.focus()}
ov.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='wbkx'){ov.hidden=true;return}
 if(t.id==='wbkgo'){build();return}
 if(t.id==='wbkclr'){if(!armed){armed=1;draw();setTimeout(()=>{if(armed){armed=0;if(!ov.hidden)draw()}},3500);return}armed=0;BK=[];save();upd();draw();say('Basket emptied.','ok');return}
 const d=t.dataset;if(d.up)move(d.up,-1);else if(d.dn)move(d.dn,1);else if(d.rm){BK=BK.filter(x=>x.id!==d.rm);save();upd();draw()}});
ov.addEventListener('change',e=>{const t=e.target,d=t.dataset||{};
 if(d.bi){const x=BK.find(y=>y.id===d.bi);if(x){x.x=t.checked;save();draw()}}
 else if(t.id==='wbks'){ST.s=t.value;save()}else if(t.id==='wbkn'){ST.n=+t.value;save()}else if(t.id==='wbkc')ST.c=t.checked;else if(t.id==='wbkr')ST.r=t.checked});
ov.addEventListener('input',e=>{if(e.target.id==='wbkt')ST.t=e.target.value});
ov.addEventListener('focusout',e=>{const t=e.target,id=t.dataset&&t.dataset.bt;if(!id)return;const x=BK.find(y=>y.id===id);if(!x)return;const v=String(t.textContent||'').replace(/\s+/g,' ').trim();
 if(!v){t.textContent=x.t;return}if(v!==x.t){x.t=v;save()}});
ov.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.bt){e.preventDefault();e.target.blur()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden){e.preventDefault();e.stopPropagation();ov.hidden=true}},true);
/* ---- add from the open article ---- */
function addTicked(){if(!AF)return;const sel=picks();if(!sel.length){status('Tick at least one sentence first.','err');return}
 const r=AF.r,l=r.lang||lang;let n=0,dup=0,full=0;const fl=(window.sfWk&&sfWk.trust&&sfWk.trust.flagged)||(()=>false);
 sel.forEach(t=>{if(BK.some(x=>x.t===t&&x.a===r.title&&x.l===l)){dup++;return}if(BK.length>=MAXB){full++;return}BK.push({id:uid(),t,a:r.title,l,u:r.url,rev:r.rev||0,at:today(),x:true,cn:!!fl(t)});n++});
 save();upd();status(n?'Added '+n+' sentence'+(n>1?'s':'')+' to the basket ('+BK.length+' in total)'+(dup?', '+dup+' already there':'')+(full?'. The basket is full ('+MAXB+'): remove some first':'')+'.':(full?'The basket is full ('+MAXB+' sentences). Remove some first.':'Those sentences are already in the basket.'),n?'ok':'err')}
/* ---- make slides ---- */
function meta(ns,items){const as=[];items.forEach(x=>{if(!as.find(y=>aKey(y)===aKey(x)))as.push(x)});const wp=x=>'“'+x.a+'” ('+x.l+'.wikipedia.org)';
 ns.wikiPage=as[0].u;ns.wikiTxt=wp(as[0]);ns.wikiRev=as[0].rev||0;ns.wikiAcc=as[0].at||today();
 if(as[1]){ns.wikiPage2=as[1].u;ns.wikiTxt2=wp(as[1]);ns.wikiRev2=as[1].rev||0}
 if(as.length>2)ns.wikiMore=as.slice(2).map(x=>({u:x.u,t:wp(x),r:x.rev||0}));
 ns.n=as.map(a=>'Wikipedia: “'+a.a+'”\n'+items.filter(x=>aKey(x)===aKey(a)).map(x=>x.t).join(' ')+'\nSource: '+a.u+' (CC BY-SA 4.0)').join('\n\n');
 if(ST.c)ns.capTxt='Source'+(as.length>1?'s':'')+': Wikipedia '+as.map(a=>'“'+a.a+'”').join(', ')+', CC BY-SA 4.0, accessed '+dsh(as[0].at||today())}
const sfx=(i,n)=>n>1?' ('+(i+1)+'/'+n+')':'';
function plan(sel){const per=ST.n,title=(ST.t||'').trim()||'Research summary',A=[...arts(sel).values()],out=[];let note='';
 let style=ST.s;if(style==='cmp'&&A.length<2){style='bul';note=' (Compare needs two or more articles, so bullets were used.)'}
 if(style==='per'){A.forEach(a=>{const it=sel.filter(x=>aKey(x)===a.k),cs=chunk(it,per);cs.forEach((c,i)=>out.push({k:'bul',title:a.a+sfx(i,cs.length),items:c}))})}
 else if(style==='cmp'){for(let i=0;i<A.length;i+=3){const set=A.slice(i,i+3),lists=set.map(a=>sel.filter(x=>aKey(x)===a.k)),rounds=Math.max(...lists.map(l=>Math.ceil(l.length/Math.min(per,4))));
   for(let r=0;r<rounds;r++){const m=Math.min(per,4),cols=lists.map((l,j)=>({a:set[j],items:l.slice(r*m,(r+1)*m)})).filter(c=>c.items.length);if(cols.length)out.push({k:'cmp',title:title+sfx(r,rounds),cols,items:cols.flatMap(c=>c.items)})}}}
 else{const cs=chunk(sel,per);cs.forEach((c,i)=>out.push({k:'bul',title:title+sfx(i,cs.length),items:c}))}
 return{out,note}}
function html(sl){const li=(x,m)=>`<li${CE} dir="auto">${esc(short(x.t))}${m&&m.size>1?` <sup style="opacity:.65;font-size:.65em">[${m.get(aKey(x))}]</sup>`:''}</li>`;
 if(sl.k==='cmp'){const n=sl.cols.length;return`<div class="s" style="justify-content:flex-start;padding-top:48px"><h2${CE} dir="auto">${esc(sl.title)}</h2><div class="cols" style="grid-template-columns:repeat(${n},1fr);gap:20px;margin-top:18px">${sl.cols.map(c=>`<div class="card"><p${CE} dir="auto" style="font-size:13px;opacity:.7;text-transform:uppercase;letter-spacing:.04em;margin:0 0 6px">${esc(c.a.a)}</p><ul style="font-size:${n>2?15:18}px;margin:0;padding-left:18px">${c.items.map(x=>li(x)).join('')}</ul></div>`).join('')}</div></div>`}
 const m=new Map();sl.items.forEach(x=>{if(!m.has(aKey(x)))m.set(aKey(x),m.size+1)});const names=[...m.keys()].map(k=>{const x=sl.items.find(y=>aKey(y)===k);return'['+m.get(k)+'] '+x.a});
 return`<div class="s"><h2${CE} dir="auto">${esc(sl.title)}</h2><ul>${sl.items.map(x=>li(x,m)).join('')}</ul>${m.size>1?`<p${CE} dir="auto" style="font-size:13px;opacity:.7;margin-top:12px">Sources: ${esc(names.join(' · '))}</p>`:''}</div>`}
function build(){const sel=BK.filter(x=>x.x!==false);if(!sel.length){say('Tick at least one sentence.','err');return}
 const{out,note}=plan(sel),base=deck.slides[cur]||{},at=cur;
 const made=out.map(sl=>{const ns={h:html(sl),...(base.th?{th:base.th}:{})};meta(ns,sl.items);const dv=document.createElement('div');dv.innerHTML=ns.h;const S1=dv.querySelector('.s');if(S1){setCap(S1,ns,0);ns.h=dv.innerHTML}return ns});
 deck.slides.splice(at+1,0,...made);try{typeof go==='function'?go(at+1):render()}catch(e){}try{flushSave()}catch(e){}
 if(ST.r){const b=$('#wsrcs');if(b)b.click()}
 ov.hidden=true;status(made.length+' slide'+(made.length>1?'s':'')+' added after slide '+(at+1)+', with the source of every point in the notes.'+note,'ok')}
/* ---- buttons ---- */
const _ad23=adetail;adetail=function(){_ad23();if(mode!=='art'||!AF)return;const n=$('#wnotes'),row=n&&n.closest('.bt');if(!row||$('#wbadd'))return;
 row.insertAdjacentHTML('afterend',`<div class="bt"><button class="btn" id="wbadd" type="button" title="Keep the ticked sentences in your research basket, then combine several articles on one slide">Add ticked to basket</button><button class="btn" id="wbopen" type="button">Open basket (${BK.length})</button></div>`);
 $('#wbadd').onclick=addTicked;$('#wbopen').onclick=openB};
function addBtn(){const w=$('#wtools');if(!w||w.querySelector('#wbkb'))return;w.insertAdjacentHTML('beforeend','<button class="btn" id="wbkb" type="button" title="Sentences collected from several articles, ready to combine into slides">Basket ('+BK.length+')</button>');$('#wbkb').onclick=openB}
addBtn();try{new MutationObserver(addBtn).observe($('#wtools'),{childList:true})}catch(e){}
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk23]'))hp.insertAdjacentHTML('beforeend','<table data-wk23><tr><td>Wikipedia: research basket</td><td>On any article press “🧺 Add ticked to basket”. Open the basket (button in the tools row) to see sentences from all your articles, each with a coloured source number. Tick or untick, edit the wording, and move sentences up or down. Pick a style: bullets with source tags, articles side by side (compare up to 3 per slide), or one slide per article, then press Make slides. The basket is kept on this device (up to 80 sentences). Every slide keeps all its sources in the notes, in the caption and on the Sources slide.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step23',basket:{items:()=>BK.slice(),add:addTicked,open:openB,build,clear:()=>{BK=[];save();upd()}}});
window.sfWikiVersion='step23-basket';
}

/* ===== Wikipedia step 24: source manager (freshness check, reliability overview, export as APA/MLA/Chicago/BibTeX/RIS/CSV/Markdown) ===== */
{
const RK='sfweb-wsmrev',MONF=['January','February','March','April','May','June','July','August','September','October','November','December'];
let REV=lj(RK,{}),FR=new Map(),RL=new Map(),busy=0,rid=0,fmt=lj('sfweb-wsmfmt','apa');
const today=()=>new Date().toISOString().slice(0,10);
const ymd=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');return m?{y:+m[1],m:+m[2],d:+m[3]}:{y:new Date().getFullYear(),m:new Date().getMonth()+1,d:new Date().getDate()}};
const titleOf=x=>{const m=/\/wiki\/([^#?]+)/.exec(x.url||'');try{return m?decodeURIComponent(m[1]).replace(/_/g,' '):x.t}catch(e){return x.t}};
const hostOf=x=>x.host||((/\/\/([^/]+)/.exec(x.url||'')||[])[1])||'en.wikipedia.org';
const permaOf=x=>x.rev?'https://'+hostOf(x)+'/w/index.php?title='+enc(titleOf(x).replace(/ /g,'_'))+'&oldid='+x.rev:x.url;
const FMTS=[['apa','APA'],['mla','MLA'],['chicago','Chicago'],['credit','Attribution line'],['bib','BibTeX (.bib)'],['ris','RIS (Zotero, EndNote, Mendeley)'],['csv','CSV (Excel, Sheets)'],['md','Markdown list']];
const EXT={apa:'txt',mla:'txt',chicago:'txt',credit:'txt',bib:'bib',ris:'ris',csv:'csv',md:'md'};
const MIME={txt:'text/plain;charset=utf-8',bib:'application/x-bibtex;charset=utf-8',ris:'application/x-research-info-systems;charset=utf-8',csv:'text/csv;charset=utf-8',md:'text/markdown;charset=utf-8'};
const PAL={g:['#15803d','Looks solid'],a:['#b45309','Use with care'],r:['#be123c','Weak']};
function list(){const a=(window.sfWk&&sfWk.used)?sfWk.used():[];
 return a.map(x=>{const url=x.url,sl=[];(deck.slides||[]).forEach((s,i)=>{if(/data-wsrc|data-wcred/.test(s.h||''))return;if([s.wikiPage,s.wikiPage2,...(s.wikiMore||[]).map(m=>m.u)].includes(url))sl.push(i)});
  const e={t:titleOf(x),url,rev:x.rev||0,acc:x.acc||today(),host:hostOf(x),slides:sl};e.lang=e.host.split('.')[0];e.perma=permaOf(e);return e})}
const trustOf=e=>{try{return(sfWk.trust&&sfWk.trust.get({title:e.t,lang:e.lang}))||RL.get(e.url)||null}catch(x){return null}};
/* ---- export formats ---- */
const bt=s=>String(s).replace(/([&%$#_])/g,'\\$1').replace(/[{}]/g,'');
const slug=s=>String(s).normalize('NFKD').replace(/[^\w]+/g,'').slice(0,24)||'article';
const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
const freshTxt=e=>{const f=FR.get(e.url);return!f?'not checked':f.s==='ok'?'up to date':f.s==='rev'?'changed, reviewed':f.s==='changed'?'edited since '+e.acc:'could not check'};
function one(f,e){const a=ymd(e.acc),T=e.t,u=e.perma,mon=MONF[a.m-1];
 if(f==='mla')return`“${T}.” Wikipedia, Wikimedia Foundation, ${a.d} ${mon.slice(0,3)}. ${a.y}, ${u}.`;
 if(f==='chicago')return`Wikipedia, s.v. “${T},” accessed ${mon} ${a.d}, ${a.y}, ${u}.`;
 if(f==='credit')return`“${T}” by Wikipedia contributors, ${e.host}, licensed under CC BY-SA 4.0 (${u}).`;
 return`${T}. (${a.y}, ${mon} ${a.d}). In Wikipedia. ${u}`}
function build(f,L){
 if(f==='bib'){const used=new Map();return L.map(e=>{const a=ymd(e.acc);let k='wiki_'+slug(e.t)+'_'+a.y,n=used.get(k)||0;used.set(k,n+1);if(n)k+=String.fromCharCode(97+n);
  return`@misc{${k},\n  author       = {{Wikipedia contributors}},\n  title        = {{${bt(e.t)}}},\n  organization = {Wikimedia Foundation},\n  year         = {${a.y}},\n  url          = {${e.perma}},\n  urldate      = {${a.y}-${String(a.m).padStart(2,'0')}-${String(a.d).padStart(2,'0')}},\n  language     = {${e.lang}},\n  note         = {Wikipedia, The Free Encyclopedia. Text available under CC BY-SA 4.0}\n}`}).join('\n\n')+'\n'}
 if(f==='ris')return L.map(e=>{const a=ymd(e.acc),p2=n=>String(n).padStart(2,'0');return['TY  - ELEC','AU  - Wikipedia contributors','TI  - '+e.t,'T2  - Wikipedia, The Free Encyclopedia','PB  - Wikimedia Foundation','PY  - '+a.y,'DA  - '+a.y+'/'+p2(a.m)+'/'+p2(a.d),'UR  - '+e.perma,'Y2  - '+a.y+'/'+p2(a.m)+'/'+p2(a.d),'LA  - '+e.lang,'N1  - Text available under CC BY-SA 4.0','ER  - '].join('\r\n')}).join('\r\n\r\n')+'\r\n';
 if(f==='csv'){const h=['Title','Language','URL','Permalink','Revision','Accessed','Slides','Reliability','Freshness'];
  return'\ufeff'+[h.map(q).join(',')].concat(L.map(e=>{const t=trustOf(e);return[e.t,e.lang,e.url,e.perma,e.rev||'',e.acc,e.slides.map(i=>i+1).join(' '),t?PAL[t.v][1]:'',freshTxt(e)].map(q).join(',')})).join('\r\n')+'\r\n'}
 if(f==='md')return L.map(e=>{const a=ymd(e.acc);return`- [${e.t.replace(/([\[\]])/g,'\\$1')}](${e.perma}). Wikipedia, ${e.host}, accessed ${a.d} ${MONF[a.m-1].slice(0,3)} ${a.y}. CC BY-SA 4.0.`}).join('\n')+'\n';
 return L.map(e=>one(f,e)).join('\n')+'\n'}
/* ---- freshness check ---- */
async function checkFresh(){if(busy)return;const L=list();if(!L.length){say('No Wikipedia source is used in this deck yet.','err');return}busy=1;draw();say('Asking Wikipedia whether your sources changed…');
 try{const by=new Map();L.forEach(e=>{if(!by.has(e.host))by.set(e.host,[]);by.get(e.host).push(e)});let err=0;
  for(const[host,es]of by){for(let i=0;i<es.length;i+=40){const part=es.slice(i,i+40);
   try{const j=await J('https://'+host+'/w/api.php?action=query&format=json&origin=*&redirects=1&prop=info&requestid='+(++rid)+'&titles='+enc(part.map(e=>e.t).join('|')),0,15000),Q=j.query||{},map={};
    (Q.normalized||[]).forEach(n=>map[n.from]=n.to);(Q.redirects||[]).forEach(n=>map[n.from]=n.to);const pages=Object.values(Q.pages||{});
    part.forEach(e=>{let t=e.t;for(let k=0;k<3&&map[t];k++)t=map[t];const pg=pages.find(x=>x.title===t);
     if(!pg||pg.missing!==undefined){FR.set(e.url,{s:'err',why:'The article was not found (renamed or deleted?).'});return}
     const latest=pg.lastrevid||0,touched=String(pg.touched||'').slice(0,10);let ch=false;
     if(e.rev&&latest)ch=latest>e.rev;else if(touched)ch=touched>e.acc;
     if(ch&&REV[e.url]&&latest&&REV[e.url]>=latest){FR.set(e.url,{s:'rev',latest,touched});return}
     FR.set(e.url,{s:ch?'changed':'ok',latest,touched,title:pg.title})})}
   catch(x){err+=part.length;part.forEach(e=>FR.set(e.url,{s:'err',why:'Could not reach '+host+'.'}))}}}
  /* how many edits since (only for changed articles with a saved revision, at most 8) */
  const ch=L.filter(e=>(FR.get(e.url)||{}).s==='changed'&&e.rev).slice(0,8);
  for(const e of ch){try{const f=FR.get(e.url),j=await J('https://'+e.host+'/w/api.php?action=query&format=json&origin=*&redirects=1&prop=revisions&rvprop=ids|timestamp&rvlimit=50&rvendid='+e.rev+'&requestid='+(++rid)+'&titles='+enc(e.t),0,12000),pg=Object.values((j.query||{}).pages||{})[0]||{},rv=(pg.revisions||[]),n=rv.filter(r=>r.revid>e.rev).length;
   f.n=n;f.more=rv.length>=50&&rv[rv.length-1].revid>e.rev}catch(x){}}
  const c=L.filter(e=>(FR.get(e.url)||{}).s==='changed').length,bad=L.filter(e=>(FR.get(e.url)||{}).s==='err').length;
  busy=0;draw();say(bad===L.length?'Could not check. '+(navigator.onLine===false?'You are offline.':'Try again in a moment.'):c?c+' of '+L.length+' source'+(L.length>1?'s were':' was')+' edited since you used '+(c>1?'them':'it')+'. Open “See changes” to decide if your slides still hold.':'All '+L.length+' source'+(L.length>1?'s are':' is')+' up to date.'+(bad?' ('+bad+' could not be checked.)':''),bad===L.length?'err':'ok')}
 catch(e){busy=0;draw();say('The check failed ('+String(e&&e.message||e).slice(0,40)+').','err')}}
async function checkTrust(){if(busy||!(sfWk.trust&&sfWk.trust.gather))return;const L=list().filter(e=>!trustOf(e));if(!L.length){say('Every source already has a reliability result.','ok');return}busy=1;draw();let n=0;
 for(const e of L){say('Checking reliability '+(++n)+' of '+L.length+': “'+e.t+'”…');try{const o=await sfWk.trust.gather({title:e.t,lang:e.lang}),r=sfWk.trust.judge(o);r.o=o;r.at=today();RL.set(e.url,r)}catch(x){}}
 busy=0;draw();say('Reliability check finished.','ok')}
/* ---- overlay ---- */
{const c=document.createElement('style');c.textContent='#sfweb #wsm{position:absolute;inset:0;z-index:6;background:var(--ui);display:flex;flex-direction:column}#sfweb #wsm .ch{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid var(--ul);background:var(--ub)}#sfweb #wsm .ch label{display:flex;gap:5px;align-items:center;font-size:12.5px}#sfweb #wsm .cb{flex:1;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}#sfweb #wsm .cr{border:1px solid var(--ul);border-radius:10px;padding:9px 11px;background:var(--ub);font-size:12.5px;display:flex;flex-direction:column;gap:5px}#sfweb #wsm .cr b{font-size:14px}#sfweb #wsm .cr a{color:var(--up)}#sfweb #wsm .chip{display:inline-block;font-size:11px;border-radius:99px;padding:1px 9px;border:1px solid var(--ul);margin-right:4px}#sfweb #wsm .chip.ok{background:#dcfce7;color:#14532d}#sfweb #wsm .chip.ch2{background:#fef3c7;color:#78350f}#sfweb #wsm .chip.er{background:#ffedd5;color:#7c2d12}#sfweb #wsm .chip.rv{background:#e0e7ff;color:#312e81}#sfweb #wsm .cs{padding:6px 12px;font-size:12px;border-top:1px solid var(--ul);background:var(--ub);min-height:28px}#sfweb #wsm .cs.err{color:#e11d48}#sfweb #wsm .cs.ok{color:#15803d}#sfweb #wsm .em{margin:auto;opacity:.65;text-align:center;max-width:380px;line-height:1.5}#sfweb #wsm .pv{background:var(--ui);border:1px solid var(--ul);border-radius:8px;padding:8px;font:11.5px/1.45 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word;max-height:150px;overflow:auto;margin:0}@media(max-width:600px){#sfweb #wsm .ch select{max-width:100%}}';document.head.append(c)}
const ov=document.createElement('div');ov.id='wsm';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Source manager');p.append(ov);
let msg=['',''];const say=(t,k)=>{msg=[t,k||''];const e=ov.querySelector('.cs');if(e){e.textContent=t;e.className='cs '+(k||'')}};
function card(e){const f=FR.get(e.url),t=trustOf(e),a=ymd(e.acc);
 const fresh=!f?'<span class="chip">Not checked yet</span>':f.s==='ok'?'<span class="chip ok">Up to date</span>':f.s==='rev'?'<span class="chip rv">Changed, you reviewed it</span>':f.s==='changed'?`<span class="chip ch2">Edited since you used it${f.n?' ('+f.n+(f.more?'+':'')+' edit'+(f.n>1?'s':'')+')':''}${f.touched?', last '+esc(f.touched):''}</span>`:`<span class="chip er">${esc(f.why||'Could not check')}</span>`;
 const diff='https://'+e.host+'/w/index.php?title='+enc(e.t.replace(/ /g,'_'))+(e.rev?'&diff=cur&oldid='+e.rev:'&action=history');
 return`<div class="cr"><div><b dir="auto">${esc(e.t)}</b> <span class="wdis">${esc(e.host)}</span></div>
 <div>${fresh}${t?`<span class="chip" style="border-color:${PAL[t.v][0]};color:${PAL[t.v][0]}">🛡 ${PAL[t.v][1]}</span>`:''}</div>
 <div class="wdis">Accessed ${a.d} ${MONF[a.m-1].slice(0,3)} ${a.y} · ${e.rev?'revision '+e.rev+' saved':'no revision saved'} · ${e.slides.length?'slide'+(e.slides.length>1?'s':'')+' '+e.slides.slice(0,8).map(i=>i+1).join(', ')+(e.slides.length>8?'…':''):'only in notes or captions'}</div>
 <div class="bt" style="display:flex;gap:6px;flex-wrap:wrap"><a href="${esc(e.perma)}" target="_blank" rel="noopener noreferrer">Article ↗</a>${f&&f.s==='changed'?`<a href="${esc(diff)}" target="_blank" rel="noopener noreferrer">See changes ↗</a><button class="btn" type="button" data-rv="${esc(e.url)}">Mark as reviewed</button>`:''}${e.slides.length?`<button class="btn" type="button" data-go="${e.slides[0]}">Go to slide ${e.slides[0]+1}</button>`:''}</div></div>`}
function draw(keep){const L=list(),ch=L.filter(e=>(FR.get(e.url)||{}).s==='changed').length,pv=L.length?build(fmt,L):'';
 ov.innerHTML=`<div class="ch"><b>Source manager</b><span class="wdis">${L.length?L.length+' source'+(L.length>1?'s':'')+' in this deck'+(ch?', '+ch+' edited since':''):'No sources yet'}</span><span style="flex:1"></span><button class="btn p" id="wsmck" type="button"${L.length&&!busy?'':' disabled'}>${busy?'Working…':'Check for updates'}</button><button class="btn" id="wsmtr" type="button"${L.length&&!busy&&window.sfWk&&sfWk.trust?'':' disabled'} title="Run the reliability check on every source that has none yet">Check reliability</button><button class="btn" id="wsmx" type="button" aria-label="Close source manager">✕</button></div>
 <div class="ch"><label>Export as <select id="wsmf" aria-label="Export format">${FMTS.map(([k,n])=>`<option value="${k}"${k===fmt?' selected':''}>${n}</option>`).join('')}</select></label><button class="btn" id="wsmcp" type="button"${L.length?'':' disabled'}>Copy</button><button class="btn" id="wsmdl" type="button"${L.length?'':' disabled'}>Download</button></div>
 <div class="cb">${L.length?L.map(card).join('')+`<div class="wdis">Preview of the export:</div><pre class="pv" tabindex="0" aria-label="Export preview">${esc(pv.replace(/^\ufeff/,''))}</pre><div class="wdis">Text from Wikipedia is available under CC BY-SA 4.0. “Mark as reviewed” only hides the warning until the article is edited again; it does not change your slides.</div>`:'<div class="em">Make slides from an article first. Every article you use appears here with its access date, revision and slides, and you can check whether it was edited later and export the whole list for your report.</div>'}</div><div class="cs ${msg[1]}" role="status" aria-live="polite">${esc(msg[0])}</div>`}
async function copy(){const L=list();if(!L.length)return;const x=build(fmt,L).replace(/^\ufeff/,'');let ok=0;try{await navigator.clipboard.writeText(x);ok=1}catch(e){try{const t=document.createElement('textarea');t.value=x;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e2){}}
 say(ok?L.length+' source'+(L.length>1?'s':'')+' copied ('+FMTS.find(f=>f[0]===fmt)[1]+').':'Could not copy. Use Download instead.',ok?'ok':'err')}
function download(){const L=list();if(!L.length)return;const ext=EXT[fmt],b=new Blob([build(fmt,L)],{type:MIME[ext]}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='wikipedia-sources.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);say('Saved wikipedia-sources.'+ext+' ('+L.length+' source'+(L.length>1?'s':'')+').','ok')}
ov.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='wsmx'){ov.hidden=true;return}if(t.id==='wsmck'){checkFresh();return}if(t.id==='wsmtr'){checkTrust();return}if(t.id==='wsmcp'){copy();return}if(t.id==='wsmdl'){download();return}
 if(d.go!=null){try{typeof go==='function'?go(+d.go):render()}catch(x){}ov.hidden=true;return}
 if(d.rv){const f=FR.get(d.rv);if(f&&f.latest){REV[d.rv]=f.latest;sj(RK,REV);FR.set(d.rv,Object.assign({},f,{s:'rev'}));draw();say('Marked as reviewed. The warning returns if the article is edited again.','ok')}}});
ov.addEventListener('change',e=>{if(e.target.id==='wsmf'){fmt=e.target.value;sj('sfweb-wsmfmt',fmt);const m=msg;draw();say(m[0],m[1])}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden){e.preventDefault();e.stopPropagation();ov.hidden=true}},true);
function open2(){msg=['',''];draw();ov.hidden=false;const x=ov.querySelector('#wsmx');if(x)x.focus()}
function addBtn(){const w=$('#wtools');if(!w||w.querySelector('#wsmb'))return;w.insertAdjacentHTML('beforeend','<button class="btn" id="wsmb" type="button" title="Check whether your sources changed and export them as APA, BibTeX, RIS, CSV or Markdown">Source manager</button>');$('#wsmb').onclick=open2}
addBtn();try{new MutationObserver(addBtn).observe($('#wtools'),{childList:true})}catch(e){}
try{const hp=document.querySelector('#hlp');if(hp&&!hp.querySelector('[data-wk24]'))hp.insertAdjacentHTML('beforeend','<table data-wk24><tr><td>Wikipedia: source manager</td><td>Open “📚 Source manager” in the tools row. It lists every Wikipedia article used in the deck with access date, saved revision and slide numbers. “Check for updates” asks Wikipedia whether each article was edited after you used it (with the number of edits and a link that shows exactly what changed); “Mark as reviewed” hides the warning until the next edit. “Check reliability” runs the reliability check on all sources. Export the list as APA, MLA, Chicago, an attribution line, BibTeX, RIS (Zotero, EndNote, Mendeley), CSV or a Markdown list: copy it or download a file. Dates in the export are the days you accessed each article.</td></tr></table>')}catch(e){}
window.sfWk=Object.assign(window.sfWk||{},{version:'step24',sources:{list,build,checkFresh,fresh:()=>new Map(FR),open:open2}});
window.sfWikiVersion='step24-sources';
}

window.sfWebImg={open,search,engines:SRC,ready,put,keys:()=>keys,setKey:(k,v)=>{keys[k]=String(v||'').trim();sj(KEYS,keys);drawSrc()},lastStatus:()=>$('#wst').textContent,failed:()=>$('#wst').classList.contains('err'),sources:SRC.map(s=>s.id),articles:()=>{if(p.hidden)open();setMode('art')}};
})();
;
/* JS#115 (L19160-19188) */
/* ===== Step 12 · phone polish: Web images layout, keyboard-aware panels, Esc to close, bigger touch targets ===== */
(()=>{try{
if(window.sfStep12)return;window.sfStep12=1;window.sfVersion='step12-phone-polish';
const st=document.createElement('style');st.textContent=`
@media(max-width:700px){
#sfweb .wh{flex-wrap:wrap;gap:8px;padding:8px 10px}
#sfweb .wh b{order:1}
#sfweb .wmode{order:2;flex:1 1 auto;display:flex;gap:6px;justify-content:flex-end}
#sfweb .wmode .btn{flex:1 1 auto;min-height:40px;padding:6px 8px}
#sfweb #wlang{order:3;flex:1 1 100%;min-height:40px}
#sfweb input[type=search]{order:4;flex:1 1 100%;min-height:44px;font-size:16px}
#sfweb #wgo{order:5;flex:1 1 38%;min-height:44px}
#sfweb #wx{order:6;flex:1 1 56%;min-height:44px}
#sfweb .wc{padding:6px 10px;gap:6px}
#sfweb .wc label{min-height:36px;padding:2px 11px}
#sfweb .wk summary{padding:8px 0}
#sfweb .wd{max-height:42dvh}
}
@media(pointer:coarse){#sfweb .btn,dialog .btn{min-height:40px}dialog input[type=text],dialog input[type=search],dialog select,dialog textarea{font-size:16px}}
#sfweb .wh{position:sticky;top:0;z-index:2}
`;document.head.appendChild(st);
/* the on-screen keyboard shrinks the visual viewport only: keep full-screen panels above it */
const vv=window.visualViewport;
if(vv){const f=()=>{try{document.documentElement.style.setProperty('--vvh',Math.round(vv.height)+'px')}catch(e){}};vv.addEventListener('resize',f);f()}
/* Esc closes the Web images panel (when no dialog is open on top) */
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(document.querySelector('dialog[open]'))return;const p=document.getElementById('sfweb');if(p&&!p.hidden){const x=document.getElementById('wx');if(x){e.preventDefault();x.click()}}});
}catch(e){console.warn('step12',e)}})();
