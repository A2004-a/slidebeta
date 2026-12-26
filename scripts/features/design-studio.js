/* ===== SlideBeta additions: Design Studio, grid, shortcuts, presenter pen ===== */
(()=>{
const FN=["Georgia,serif","'Trebuchet MS',sans-serif","'Arial Black',Impact,sans-serif","'Courier New',monospace","'Palatino Linotype',serif","Verdana,sans-serif","'Times New Roman',serif","Impact,sans-serif","system-ui,sans-serif"];
const FL=n=>n.split(',')[0].replace(/'/g,'');
const DEF={b1:'#0f172a',b2:'#1e3a8a',bm:'g',ang:135,fg:'#f8fafc',ac:'#38bdf8',ac2:'#a78bfa',hf:FN[0],bf:FN[1],ts:100,hc:'#ffffff',hcu:0,up:0,hw:'',ls:0,pm:100,rad:10,pt:'',po:12,wm:'',wp:'br'};
const LOOKS={Neon:{b1:'#0b0014',b2:'#2a0050',bm:'g',fg:'#f5f0ff',ac:'#00f0ff',ac2:'#ff2bd6',hf:FN[2],up:1},Sepia:{b1:'#f4ead5',bm:'s',fg:'#3b2a1a',ac:'#a5562a',ac2:'#c9a227',hf:FN[4],bf:FN[4]},Corporate:{b1:'#ffffff',bm:'s',fg:'#1b2a41',ac:'#0b5ed7',ac2:'#00a389',hf:FN[5],bf:FN[5],pt:'lines',po:5},Mono:{b1:'#111111',b2:'#2a2a2a',bm:'g',fg:'#f2f2f2',ac:'#ffffff',ac2:'#9a9a9a',hf:FN[3],bf:FN[3],pt:'grid',po:8},Sunrise:{b1:'#ff9966',b2:'#ff5e62',bm:'g',ang:160,fg:'#ffffff',ac:'#fff1a8',ac2:'#3b0a45',hf:FN[0],rad:24}};
const $$=s=>document.querySelector(s),HX=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i,NM=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
const cfg=()=>{const c=Object.assign({},DEF,deck.cfg||{});
 ['b1','b2','fg','ac','ac2','hc'].forEach(k=>{if(typeof c[k]!=='string'||!HX.test(c[k]))c[k]=DEF[k]});
 ['hf','bf'].forEach(k=>{if(!FN.includes(c[k])&&!/^[\w' ,-]{2,120}$/.test(c[k]))c[k]=DEF[k]});
 c.bm=c.bm==='s'?'s':'g';c.ang=NM(c.ang,0,360,DEF.ang);c.ts=NM(c.ts,70,140,100);c.ls=NM(c.ls,-3,10,0);c.pm=NM(c.pm,40,160,100);c.rad=NM(c.rad,0,40,10);c.po=NM(c.po,3,40,12);
 c.hcu=c.hcu?1:0;c.up=c.up?1:0;c.hw=['400','700','900'].includes(String(c.hw))?String(c.hw):'';
 if(!['','dots','grid','lines'].includes(c.pt))c.pt='';if(!['br','bl','tr','tl'].includes(c.wp))c.wp='br';c.wm=typeof c.wm==='string'?c.wm.slice(0,80):'';return c};
let st=document.getElementById('dkcss');if(!st){st=document.createElement('style');st.id='dkcss';document.head.appendChild(st)}
function applyCfg(){
 const c=cfg(),u=deck.cfg||{},bg=c.bm==='g'?`linear-gradient(${c.ang}deg,${c.b1},${c.b2})`:c.b1;
 let s=`[data-th="custom"]{--bg:${bg};--fg:${c.fg};--ac:${c.ac};--ac2:${c.ac2};--cd:${c.fg}18}`;
 const has=k=>k in u;
 if(has('hf'))s+=`.slide h1,.slide h2,.slide h3,.slide .big,.slide .q{font-family:${c.hf}!important}`;
 if(has('bf'))s+=`.slide{font-family:${c.bf}}`;
 if(has('ts')){const k=c.ts/100;s+=`.slide h1{font-size:${68*k}px}.slide h2{font-size:${44*k}px}.slide h3{font-size:${28*k}px}.slide p,.slide li{font-size:${26*k}px}.slide .big{font-size:${84*k}px}.slide .q{font-size:${46*k}px}`}
 if(c.hcu)s+=`.slide h1,.slide h2{color:${c.hc}!important}`;
 if(c.up)s+=`.slide h1,.slide h2,.slide h3{text-transform:uppercase!important}`;
 if(c.hw)s+=`.slide h1,.slide h2,.slide h3{font-weight:${c.hw}!important}`;
 if(+c.ls)s+=`.slide h1,.slide h2,.slide h3{letter-spacing:${c.ls*.5}px!important}`;
 if(has('pm')){const k=c.pm/100;s+=`.slide .s{padding:${54*k}px ${72*k}px}`}
 if(has('rad'))s+=`.slide .card,.slide .tile,.slide .bars>div{border-radius:${c.rad}px}`;
 if(c.pt){const P={dots:'radial-gradient(currentColor 1.6px,transparent 1.8px) 0 0/26px 26px',grid:'linear-gradient(currentColor 1px,transparent 1px) 0 0/36px 36px,linear-gradient(90deg,currentColor 1px,transparent 1px) 0 0/36px 36px',lines:'repeating-linear-gradient(45deg,currentColor 0 1px,transparent 1px 22px)'}[c.pt];s+=`.slide::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:${c.po/100};background:${P}}`}
 if(c.wm){const p={br:'right:26px;bottom:14px',bl:'left:26px;bottom:14px',tr:'right:26px;top:14px',tl:'left:26px;top:14px'}[c.wp];s+=`.slide::after{content:${JSON.stringify(c.wm)};position:absolute;${p};z-index:7;font:600 14px system-ui,sans-serif;letter-spacing:.06em;opacity:.55;pointer-events:none}`}
 st.textContent=s;
}
window.applyCfg=applyCfg;
const _r=render;render=function(){applyCfg();return _r.apply(this,arguments)};
// custom theme option in both theme menus
['#theme','#sth'].forEach(q=>{const e=$$(q);if(e&&![...e.options].some(o=>o.value==='custom'))e.insertAdjacentHTML('beforeend','<option value="custom">Custom (Design Studio)</option>')});
// build dialog
const fo=FN.map(f=>`<option value="${f.replace(/"/g,'&quot;')}">${FL(f)}</option>`).join('');$$('#d_hf').innerHTML=fo;$$('#d_bf').innerHTML=fo;
$$('#dpz').innerHTML=Object.keys(LOOKS).map(k=>`<button class="btn" data-k="${k}">${k}</button>`).join('');
const M={d_b1:'b1',d_b2:'b2',d_bm:'bm',d_ang:'ang',d_fg:'fg',d_ac:'ac',d_ac2:'ac2',d_hf:'hf',d_bf:'bf',d_ts:'ts',d_hc:'hc',d_hcu:'hcu',d_up:'up',d_hw:'hw',d_ls:'ls',d_pm:'pm',d_rad:'rad',d_pt:'pt',d_po:'po',d_wm:'wm',d_wp:'wp'};
function fill(){const c=cfg();for(const id in M){const e=$$('#'+id),v=c[M[id]];if(e.type==='checkbox')e.checked=!!v;else{if(e.tagName==='SELECT'&&v&&![].some.call(e.options,o=>o.value===v))e.add(new Option(String(v).split(',')[0].replace(/'/g,''),v));e.value=v}}}
function set(k,v){deck.cfg=deck.cfg||{};deck.cfg[k]=v;applyCfg();try{if(typeof save==='function')save()}catch(e){}}
for(const id in M){const e=$$('#'+id),k=M[id];e.addEventListener('input',()=>{let v=e.type==='checkbox'?(e.checked?1:0):e.value;if(e.type==='range')v=+v;set(k,v);if(['d_b1','d_b2','d_bm','d_ang','d_fg','d_ac','d_ac2'].includes(id)&&deck.theme!=='custom'){if(typeof hpush==='function')hpush(true);deck.theme='custom';render()}})}
$$('#dpz').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(typeof hpush==='function')hpush(true);const o=deck.cfg||{};deck.cfg=Object.assign({},LOOKS[b.dataset.k]);['wm','wp'].forEach(p=>{if(p in o)deck.cfg[p]=o[p]});deck.theme='custom';render();fill();if(typeof hpush==='function')hpush(true)};
$$('#dsb').onclick=()=>{fill();$$('#dsg').showModal()};$$('#dx').onclick=()=>$$('#dsg').close();
$$('#d_rs').onclick=async ()=>{if(!(await sfConfirm('Reset all Design Studio settings?')))return;if(typeof hpush==='function')hpush(true);delete deck.cfg;if(deck.theme==='custom')deck.theme='white';render();fill();if(typeof hpush==='function')hpush(true)};
$$('#d_ex').onclick=()=>dl(new Blob([JSON.stringify(cfg(),null,1)],{type:'application/json'}),fname()+'-design.json');
$$('#d_im').onclick=()=>$$('#d_if').click();
$$('#d_if').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const o=JSON.parse(t);if(!o||typeof o!=='object'||Array.isArray(o))throw 0;if(typeof hpush==='function')hpush(true);deck.cfg=o;deck.theme='custom';render();fill();if(typeof hpush==='function')hpush(true)}catch(x){alert('Not a valid design file.')}});e.target.value=''};
// grid overlay
$$('#gdb').onclick=()=>{$$('#frame').classList.toggle('grid');$$('#gdb').classList.toggle('p')};
// shortcuts (Alt + key)
addEventListener('keydown',e=>{if(!e.altKey||e.ctrlKey||e.metaKey||$$('#pres').classList.contains('on'))return;
 const m={KeyN:'#add',KeyD:'#dup',ArrowUp:'#up',ArrowDown:'#dn',KeyG:'#gdb',KeyT:'#dsb',KeyP:'#play'}[e.code];if(m){e.preventDefault();$$(m).click()}});
applyCfg();render();
})();

/* ===== animation pack: 29 entrance + 5 emphasis animations, per-item timing, animate-whole-slide, 11 more transitions ===== */
(()=>{
const $$=q=>document.querySelector(q);
const ENT=[['fd','Fade in'],['fl','Fly up'],['ftp','Fly from top'],['flf','Fly from left'],['frt','Fly from right'],['flt','Float up'],['drp','Drop & settle'],['zm','Zoom in'],['zot','Zoom out'],['zrt','Zoom + rotate'],['spn','Spin in'],['fpx','Flip X'],['fpy','Flip Y'],['bn','Bounce in'],['pop','Pop'],['rub','Rubber band'],['swg','Swing in'],['shk','Shake in'],['blr','Blur in'],['glw','Glow in'],['exh','Expand wide'],['exv','Expand tall'],['wp','Wipe from left'],['wpr','Wipe from right'],['wpd','Wipe down'],['wpu','Wipe up'],['crc','Circle reveal'],['dia','Diamond reveal'],['typ','Typewriter']];
const EMP=[['epl','Pulse'],['ewb','Wobble'],['efl','Flash'],['ehb','Heartbeat'],['etd','Tada']];
const opt=a=>a.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');
$$('#anm').innerHTML='<option value="">Animation: none</option><optgroup label="Entrance">'+opt(ENT)+'</optgroup><optgroup label="Emphasis">'+opt(EMP)+'</optgroup>';
$$('#anm').insertAdjacentHTML('afterend',`<select id="ans" class="btn" aria-label="Animation speed"><option value="">Speed: normal</option><option value="0.3">Very fast</option><option value="0.45">Fast</option><option value="1.1">Slow</option><option value="2">Very slow</option></select><select id="ane" class="btn" aria-label="Animation easing"><option value="">Easing: smooth</option><option value="linear">Linear</option><option value="ease-in">Ease in</option><option value="ease-out">Ease out</option><option value="ease-in-out">Ease in-out</option><option value="cubic-bezier(.3,1.6,.5,1)">Springy</option><option value="cubic-bezier(.9,0,.1,1)">Snappy</option><option value="steps(6,end)">Stepped</option></select><select id="ang" class="btn" aria-label="Extra delay"><option value="">Delay: none</option><option value="0.5">+0.5 s</option><option value="1">+1 s</option><option value="2">+2 s</option><option value="3">+3 s</option></select><button class="btn" id="anall" title="Give every block on this slide the chosen animation, one after another">Animate slide</button><button class="btn" id="ancl">Clear animations</button>`);
const set=(k,v)=>{if(!selOK())return false;if(v)sel.dataset[k]=v;else delete sel.dataset[k];commit();return true};
$$('#ans').onchange=e=>{if(!set('ad',e.target.value))e.target.value=''};
$$('#ane').onchange=e=>{if(!set('ae',e.target.value))e.target.value=''};
$$('#ang').onchange=e=>{if(!set('ay',e.target.value))e.target.value=''};
$$('#frame').addEventListener('click',()=>{const d=sel?sel.dataset:{};$$('#ans').value=d.ad||'';$$('#ane').value=d.ae||'';$$('#ang').value=d.ay||''});
$$('#anall').onclick=()=>{const v=$$('#anm').value;if(!v)return alert('Pick an animation in the menu first, then press Animate slide.');
 const s=$$('#frame .s');if(!s)return;
 [...s.children].filter(c=>c.tagName!=='STYLE'&&!c.classList.contains('orb')&&!/pointer-events:\s*none/.test(c.getAttribute('style')||'')&&(getComputedStyle(c).position!=='absolute'||c.classList.contains('fx'))).forEach(c=>{c.dataset.an=v;if($$('#ans').value)c.dataset.ad=$$('#ans').value;if($$('#ane').value)c.dataset.ae=$$('#ane').value});
 commit();$$('#anp').click()};
$$('#ancl').onclick=()=>{const els=$$('#frame').querySelectorAll('[data-an]');els.forEach(el=>{delete el.dataset.an;delete el.dataset.ad;delete el.dataset.ae;delete el.dataset.ay});if(els.length)commit()};
// more slide transitions
const TRN='<option value="tfl">Flip</option><option value="trt">Tilt zoom</option><option value="tbl">Blur</option><option value="tup">Slide up</option><option value="tlf">Slide from left</option><option value="tsp">Spin</option><option value="tbn">Bounce zoom</option><option value="tdi">Diamond</option><option value="tcv">Curtain open</option><option value="tbx">Barn door</option><option value="tsd">Wipe down</option>';
$$('#tr').insertAdjacentHTML('beforeend',TRN);$$('#str').insertAdjacentHTML('beforeend',TRN);$$('#tr').value=deck.tr||'';
$$('#hint').textContent+=' Animations: select an item, choose one from the Animation menu (70+ entrance, emphasis and exit effects; a dashed orange outline marks animated items and each pick previews instantly), then tune speed, easing and delay. "Animate slide" applies it to every block in order.';
})();
