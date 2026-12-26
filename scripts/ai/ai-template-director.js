;
/* JS#088 (L15456-15896) */
/* ===== Template Director: the Assistant and the Agent see every template and every user action, and can change templates, make new ones and place their answer into them ===== */
(()=>{
if(window.sfDirector||!window.sfX||!window.sfAgent||typeof T==='undefined'||typeof deck==='undefined')return;
const X=window.sfX,$=s=>document.querySelector(s);
const E=' contenteditable="true"';
const esc=s=>String(s??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const words=q=>String(q||'').toLowerCase().match(/[a-z0-9]{2,}/g)||[];
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);

/* ---------- settings + saved work ---------- */
const LSK='sf-director';
const ld=()=>{try{return JSON.parse(localStorage.getItem(LSK)||'null')||{}}catch(e){return{}}};
const st=Object.assign({see:true,edit:true,create:true,custom:{},over:{},orig:{},changes:[]},ld());
['custom','over','orig'].forEach(k=>{if(!st[k]||typeof st[k]!=='object'||Array.isArray(st[k]))st[k]={}});
if(!Array.isArray(st.changes))st.changes=[];
st.lastCats=[];st.used=[];
const persist=()=>{try{const o={...st};delete o.lastCats;delete o.used;localStorage.setItem(LSK,JSON.stringify(o))}catch(e){}};
const refreshGallery=()=>{try{if(typeof buildGrid==='function')buildGrid()}catch(e){}};

/* ---------- DOM helpers (same slot rules as the core editor) ---------- */
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const own=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim();
const slotEls=r=>[...r.querySelectorAll('*')].filter(e=>!e.closest('svg,style,script,.ftr')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
const slotsIn=u=>(own(u)?[u]:[]).concat(slotEls(u));
const after=(a,b)=>!!(a.compareDocumentPosition(b)&4);
const setT=(e,t)=>{const tn=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());if(!tn.length){e.appendChild(document.createTextNode(t));return}tn[0].nodeValue=t;tn.slice(1).forEach(n=>n.remove())};
const setStyle=(el,p,v)=>{let s=el.getAttribute('style')||'';const re=new RegExp('(^|;)\\s*'+p+'\\s*:[^;]*','i');s=re.test(s)?s.replace(re,(m,a)=>a+p+':'+v):(s?s.replace(/;?\s*$/,';'):'')+p+':'+v;el.setAttribute('style',s)};
const dropStyle=(el,p)=>{const s=(el.getAttribute('style')||'').replace(new RegExp('(^|;)\\s*'+p+'\\s*:[^;]*','i'),'$1').replace(/^;+/,'');if(s.trim())el.setAttribute('style',s);else el.removeAttribute('style')};
const N=()=>deck.slides.length;
const one=v=>{v=+v-1;return Number.isInteger(v)&&v>=0&&v<N()?v:-1};
const titleOf=h=>{const e=P(h).querySelector('h1,h2,h3,.q span');return(e?e.textContent:P(h).textContent).replace(/\s+/g,' ').trim().slice(0,60)};

/* ---------- structure analysis: slots, roles, repeating groups ---------- */
function roleOf(e,inU){const t=e.tagName,x=own(e);
 if(e.closest('.q'))return'quote';
 if(/(^|\s)big(\s|$)/.test(e.className||''))return'number';
 if(/^H[1-4]$/.test(t))return(t==='H1'||t==='H2')&&!inU?'title':'heading';
 if(t==='LI')return'bullet';if(t==='TH')return'colhead';if(t==='TD')return'cell';
 if(x.length<=8&&/^[\s$€£¥]?\d[\d.,]*\s?[%kKmMbBxX+]*$/.test(x))return'number';
 if(t==='B'||t==='STRONG')return'label';
 if(t==='SPAN'&&x.length<=30)return'label';
 return'text'}
function groupsOf(root){const out=[];
 root.querySelectorAll('ul,ol').forEach(l=>{if(l.closest('svg'))return;const u=[...l.children].filter(c=>c.tagName==='LI');if(u.length>=2)out.push({el:l,kind:'list',units:u})});
 root.querySelectorAll('table').forEach(t=>{const rows=[...t.querySelectorAll('tr')],body=rows.filter(r=>!r.querySelector('th'));if(body.length)out.push({el:t,kind:'table',units:body,head:rows.find(r=>r.querySelector('th'))||null})});
 root.querySelectorAll('div').forEach(c=>{if(c.closest('svg')||c.closest('.chart'))return;
  const k=[...c.children].filter(x=>x.tagName==='DIV');if(k.length<2)return;
  const sig=x=>[...x.classList].sort().join('.');const cnt={};k.forEach(x=>{const s=sig(x);cnt[s]=(cnt[s]||0)+1});
  const best=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
  const u=k.filter(x=>sig(x)===best&&!x.classList.contains('fx')&&!x.classList.contains('imgslot')&&!/position:\s*absolute/.test(x.getAttribute('style')||'')&&slotsIn(x).length>0);
  if(u.length>=2&&u.length>=k.length-1)out.push({el:c,kind:'blocks',units:u})});
 return out}
function analyze(h){
 const root=P(h),gs=groupsOf(root);
 gs.forEach(g=>{g.per=Math.max(0,...g.units.map(u=>slotsIn(u).length));g.total=g.per*g.units.length;let d=0,n=g.el;while(n.parentElement){d++;n=n.parentElement}g.depth=d});
 const prim=gs.filter(g=>g.total>0).sort((a,b)=>b.total-a.total||a.depth-b.depth)[0]||null;
 const inU=new Set();if(prim){prim.units.concat(prim.head?[prim.head]:[]).forEach(u=>{inU.add(u);u.querySelectorAll('*').forEach(x=>inU.add(x))})}
 let titleEl=null,subEl=null;
 const slots=slotEls(root).map(e=>{const o={el:e,inPrim:inU.has(e)};
  if(!o.inPrim&&!titleEl&&/^H[12]$/.test(e.tagName)){titleEl=e;o.role='title'}
  else if(!o.inPrim&&titleEl&&!subEl&&e.tagName==='P'&&!e.closest('li,td,th,.q')&&own(e).length<=160&&after(titleEl,e)){subEl=e;o.role='subtitle'}
  else o.role=roleOf(e,o.inPrim);
  return o});
 return{root,prim,gs,slots}}
function colsOf(g){const el=g.el,cl=el.classList,m=(el.getAttribute('style')||'').match(/repeat\((\d+)/);if(m)return+m[1];for(const c of['c4','c3','c2'])if(cl.contains(c))return+c[1];if(cl.contains('cols'))return 2;if(cl.contains('tl'))return 4;return g.units.length}
function summarize(a){const g=a.prim,rs=a.slots.map(s=>s.role);
 const m={dv:a.root.querySelectorAll('.bars,.donut,.pg,.hb,.ring,.gauge,i[style*="width:"]').length,shape:'prose',count:0,per:[],slots:a.slots.length,title:rs.includes('title'),sub:rs.includes('subtitle'),img:a.root.querySelectorAll('.imgslot').length,chart:a.root.querySelectorAll('.chart').length,table:null,quote:rs.includes('quote'),text:0,words:0,cols:0};
 m.text=a.slots.filter(s=>!s.inPrim&&/^(text|heading|label|bullet|cell)$/.test(s.role)).length;
 m.words=a.slots.reduce((t,s)=>t+own(s.el).split(' ').length,0);
 if(g){m.count=g.units.length;m.per=slotsIn(g.units[0]).map(e=>roleOf(e,true));const cl=g.el.classList;m.cols=g.kind==='blocks'?colsOf(g):0;
  if(g.kind==='list')m.shape='bullets';
  else if(g.kind==='table'){m.shape='table';const hc=g.head?[...g.head.children].filter(x=>/^(TD|TH)$/.test(x.tagName)).length:0;m.table={r:g.units.length,c:m.per.length,clean:hc===m.per.length&&!g.el.querySelector('[colspan],[rowspan]')&&g.units.every(u=>slotsIn(u).length===m.per.length)}}
  else if(cl.contains('tl'))m.shape='timeline';
  else if(cl.contains('fun'))m.shape='funnel';
  else if(cl.contains('bars'))m.shape='bars';
  else if(m.per.includes('number')&&m.per.length>=2)m.shape=g.units.every(u=>{const f=slotsIn(u).find(e=>roleOf(e,true)==='number');return f&&/^\d{1,2}$/.test(own(f))})?'steps':'stats';
  else if(cl.contains('cols'))m.shape='columns';
  else m.shape='cards'}
 else if(m.quote)m.shape='quote';
 else if(m.text>=3)m.shape='prose';
 else if(m.chart)m.shape='chart';
 else m.shape=m.text?'text':'title';
 return m}
function describe(a){const m=summarize(a),p=[];
 const t=a.slots.find(s=>s.role==='title');if(t)p.push('title('+own(t.el).length+' chars)');
 const sb=a.slots.find(s=>s.role==='subtitle');if(sb)p.push('subtitle('+own(sb.el).length+')');
 if(a.prim)p.push(m.count+' '+m.shape+(m.per.length>1?' x ['+m.per.join('+')+']':''));
 if(m.text)p.push(m.text+' text block'+(m.text>1?'s':''));
 if(m.quote)p.push('quote');if(m.img)p.push(m.img+' image slot'+(m.img>1?'s':''));if(m.chart)p.push('chart');
 return p.join(' | ')||'empty'}
let _ra=null,_rh='';
const roleAt=(i,k)=>{try{const s=deck.slides[i];if(!s)return;if(_rh!==s.h){_ra=analyze(s.h);_rh=s.h}const o=_ra.slots[k];return o&&o.role}catch(e){}};

/* ---------- the catalogue: every single template, described by its structure ---------- */
const IX={map:new Map(),keys:null,pos:0,done:false};
function ixStep(ms){if(IX.done)return;
 if(!IX.keys)IX.keys=Object.keys(T).filter(k=>{const t=T[k];return t&&!t.deck&&('h' in t)&&!/^mm\d+$/.test(k)});
 const end=performance.now()+ms,pk=window.__peek;window.__peek=true;
 try{while(IX.pos<IX.keys.length&&performance.now()<end){const k=IX.keys[IX.pos++],t=T[k];if(!t)continue;try{IX.map.set(k,summarize(analyze(t.h)))}catch(e){}}}
 finally{window.__peek=pk}
 if(IX.pos>=IX.keys.length)IX.done=true}
const ixAll=(full)=>ixStep(full?1e9:1500);
const ixPut=k=>{const pk=window.__peek;window.__peek=true;try{IX.map.set(k,summarize(analyze(T[k].h)));if(IX.keys&&!IX.keys.includes(k))IX.keys.push(k)}catch(e){}finally{window.__peek=pk}};
/* Step 7: the catalogue index (~3s of CPU) used to run right at startup, competing with first paint and the first clicks. It now starts 10s after load, in idle time only; rank()/catalog() still index on demand. */
setTimeout(function kick(){if(IX.done)return;const go=dl=>{if(document.hidden){setTimeout(kick,2000);return}ixStep(dl?Math.max(3,Math.min(8,dl.timeRemaining()-3)):6);setTimeout(kick,120)};if(window.requestIdleCallback)requestIdleCallback(go,{timeout:3000});else setTimeout(go,200)},20000);
const tplCount=()=>Object.keys(T).filter(k=>!T[k].deck&&!/^mm\d+$/.test(k)).length;
function catalog(o){ixAll();
 const cat=String(o.category||'').toLowerCase(),sh=String(o.shape||'').toLowerCase(),q=words(o.query),cn=+o.count||0,lim=Math.max(1,Math.min(20,+o.limit||10)),off=Math.max(0,+o.offset||0);
 let list=[...IX.map.entries()].filter(([k])=>T[k]).map(([k,m])=>({k,m,t:T[k]}));
 if(!cat&&!sh&&!q.length&&!cn){const cs={},shp={};list.forEach(x=>{const c=x.t.c||'Core';cs[c]=(cs[c]||0)+1;shp[x.m.shape]=(shp[x.m.shape]||0)+1});
  return{total:list.length,indexed:IX.done?'all':Math.round(IX.pos/Math.max(1,IX.keys.length)*100)+'%',shapes:shp,categories:Object.entries(cs).sort((a,b)=>b[1]-a[1]).slice(0,70).map(([c,n])=>c+' ('+n+')'),tip:'Filter with category, shape, count or query to list templates.'}}
 if(cat)list=list.filter(x=>String(x.t.c||'Core').toLowerCase().includes(cat));
 if(sh)list=list.filter(x=>x.m.shape===sh);
 if(cn)list=list.filter(x=>Math.abs(x.m.count-cn)<=1);
 list=list.map(x=>{const nm=(x.t.n+' '+(x.t.c||'')).toLowerCase();let sc=0;q.forEach(w=>{if(nm.includes(w))sc+=3});if(cn)sc-=Math.abs(x.m.count-cn)*.6;return{...x,sc}}).filter(x=>!q.length||x.sc>0);
 list.sort((a,b)=>b.sc-a.sc);
 const seen=new Set(),out=[];for(const x of list){const key=x.t.n+'|'+x.m.shape+'|'+x.m.count;if(seen.has(key))continue;seen.add(key);out.push(x)}
 return{matches:out.length,indexed:IX.done?undefined:Math.round(IX.pos/Math.max(1,IX.keys.length)*100)+'% indexed',templates:out.slice(off,off+lim).map(x=>({key:x.k,name:x.t.n,category:x.t.c||'Core',shape:x.m.shape,items:x.m.count,unit:x.m.per.join('+')||undefined,image:x.m.img||undefined,chart:x.m.chart||undefined}))}}
function inspectHtml(h){const a=analyze(h),m=summarize(a);
 return{shape:m.shape,structure:describe(a),items:m.count,unit_roles:m.per,image_slots:m.img,chart:m.chart,table:m.table,slots:a.slots.slice(0,26).map((s,i)=>({i,role:s.role,len:own(s.el).length,text:own(s.el).slice(0,38)})),more_slots:Math.max(0,a.slots.length-26)}}
function lookup(l){try{
 if(l.type==='catalog')return catalog(l);
 if(l.type==='inspect_template'){const k=l.key;if(!T[k]||T[k].deck)return{error:'unknown template key'};const pk=window.__peek;window.__peek=true;let h;try{h=T[k].h}finally{window.__peek=pk}
  return{key:k,name:T[k].n,category:T[k].c||'Core',mine:!!st.custom[k],edited:!!st.over[k],...inspectHtml(h)}}
 if(l.type==='inspect_slide'){const i=one(l.index);if(i<0)return{error:'bad index'};const s=deck.slides[i],f=fitHtml(s.h,s.th);
  return{index:i+1,...inspectHtml(s.h),fits:f.ok,placeholder_text:/\[[^\]]{1,40}\]|lorem ipsum|\bTBD\b|\byour (?:name|company|logo)\b/i.test(P(s.h).textContent),has_notes:!!s.n,zoomed:P(s.h).querySelectorAll('[data-dz]').length>0}}
 if(l.type==='deck_overview')return{name:deck.name,current:cur+1,slides:deck.slides.slice(0,40).map((s,i)=>{const a=analyze(s.h),m=summarize(a);return{n:i+1,title:titleOf(s.h),shape:m.shape,items:m.count||undefined,words:m.words,image:m.img||undefined,chart:m.chart||undefined,hidden:s.hide?1:undefined}}),more:Math.max(0,N()-40)}
 if(l.type==='user_activity')return{now:state(),events:recent(+l.limit||12)}
 if(l.type==='my_templates')return{mine:Object.keys(st.custom).filter(k=>T[k]).map(k=>({key:k,name:T[k].n})),edited:Object.keys(st.over).filter(k=>T[k]).map(k=>({key:k,name:T[k].n})),recent_changes:st.changes.slice(0,8).map(c=>c.type+': '+c.name)}
}catch(e){return{error:'lookup failed: '+e.message}}return{error:'unknown lookup'}}
const LK=new Set(['catalog','inspect_template','inspect_slide','deck_overview','user_activity','my_templates']);

/* ---------- fitting: shrink content until it sits inside the slide ---------- */
let HOST=null;
function host(h,th){if(!HOST){HOST=document.createElement('div');HOST.className='slide';HOST.setAttribute('aria-hidden','true');HOST.style.cssText='position:fixed;left:-4000px;top:0;width:960px;height:540px;visibility:hidden;pointer-events:none';document.body.appendChild(HOST)}
 HOST.setAttribute('data-th',th||deck.theme||'ocean');HOST.innerHTML=h;return HOST}
function overflowOf(H){const R=H.getBoundingClientRect();if(!R.width)return null;const S=H.querySelector('.s');if(!S)return false;let bad=0;
 slotEls(H).forEach(e=>{if(e.closest('.fx'))return;const r=e.getBoundingClientRect();if(!r.width&&!r.height)return;if(r.bottom>R.bottom-14||r.right>R.right+2||r.left<R.left-2)bad++});
 if(S.scrollHeight>S.clientHeight+3)bad++;return bad>0}
function fitHtml(h,th,force){const d=P(h),S=d.querySelector('.s');if(!S)return{h,k:1,ok:true,changed:false};
 const had=S.querySelectorAll('[data-dz]').length>0;
 S.querySelectorAll('[data-dz]').forEach(c=>{dropStyle(c,'zoom');c.removeAttribute('data-dz')});
 const base=d.innerHTML,H=host(base,th);let o=overflowOf(H);
 if(o===null){H.innerHTML='';return{h,k:1,ok:null,changed:false}}
 const w=H.querySelector('[data-fit]');
 if(w){if(!o&&!force){H.innerHTML='';return{h:base,k:1,ok:true,changed:had}}
  const fits=z=>{setStyle(w,'zoom',z);return!overflowOf(H)};
  let lo=.6,hi=1.6;if(fits(1)){lo=1}else hi=1;
  if(lo===1||fits(.6)){for(let n=0;n<7;n++){const mid=(lo+hi)/2;if(fits(mid))lo=mid;else hi=mid}}
  const z=Math.round(lo*1000)/1000,ok=fits(z);const out=H.innerHTML;H.innerHTML='';return{h:out,k:Math.min(1,z),ok,changed:true}}
 if(!o){H.innerHTML='';return{h:base,k:1,ok:true,changed:had}}
 let k=1;const kids=()=>[...H.querySelector('.s').children].filter(c=>c.tagName!=='STYLE'&&getComputedStyle(c).position!=='absolute');
 while(o&&k>.55){k=Math.round((k-.05)*100)/100;kids().forEach(c=>{setStyle(c,'zoom',k);c.setAttribute('data-dz',k)});o=overflowOf(H)}
 const out=H.innerHTML;H.innerHTML='';return{h:out,k,ok:!o,changed:true}}
function fitSlide(i){const s=deck.slides[i];if(!s)return null;const r=fitHtml(s.h,s.th);if(r.changed)s.h=r.h;return r}

/* ---------- reshaping a template: more or fewer cards, columns, bullets, rows ---------- */
function resize(g,n){const u=g.units;while(u.length>n)u.pop().remove();while(u.length<n){const c=u[u.length-1].cloneNode(true);u[u.length-1].after(c);u.push(c)}}
function regrid(g,n,oc,force){const el=g.el,cl=el.classList;if(g.kind==='list'||g.kind==='table')return;
 if(cl.contains('fun')){g.units.forEach((u,i)=>setStyle(u,'width',Math.round(100-i*(66/Math.max(1,n-1)))+'%'));return}
 const isG=cl.contains('g'),isC=cl.contains('cols'),isT=cl.contains('tl'),inl=/grid-template-columns/.test(el.getAttribute('style')||'');
 if(!(isG||isC||isT||inl))return;
 const c=force!=null?Math.max(1,Math.min(6,+force||1)):isT?Math.min(n,6):isC?(n<=3?n:n===4?2:3):(n<=4?((oc===2&&n===4)?2:n):(n<=6?3:4));
 if(isG){['c2','c3','c4'].forEach(x=>cl.remove(x));if(c>=2&&c<=4)cl.add('c'+c)}
 if(isC||isT||inl||(isG&&c>4))setStyle(el,'grid-template-columns','repeat('+c+',1fr)')}
function renumber(g){const f=g.units.map(u=>slotsIn(u).find(e=>roleOf(e,true)==='number'));if(f.length&&f.every(Boolean)&&f.every(e=>/^\d{1,2}$/.test(own(e))))f.forEach((e,i)=>setT(e,String(i+1)))}
function imageOp(root,side){const S=root.querySelector('.s');if(!S)return false;
 root.querySelectorAll('.fx[data-dir="img"]').forEach(x=>x.remove());['padding-left','padding-right'].forEach(p=>{if(S.getAttribute('data-imgpad')){dropStyle(S,p)}});S.removeAttribute('data-imgpad');
 if(side==='none')return true;
 const right=side!=='left';setStyle(S,right?'padding-right':'padding-left','430px');S.setAttribute('data-imgpad','1');
 root.insertAdjacentHTML('beforeend','<div class="fx" data-dir="img" style="left:'+(right?560:60)+'px;top:120px;width:340px;height:330px"><div class="imgslot" style="width:100%;height:100%"></div></div>');return true}
function adaptHtml(h,o){const a=analyze(h),g=a.prim;o=o||{};let msg=[],changed=false;
 if(g&&(o.count!=null||o.columns!=null)){const n0=g.units.length,n=o.count!=null?Math.max(1,Math.min(12,Math.round(+o.count)||n0)):n0,oc=colsOf(g);
  if(n!==n0){resize(g,n);msg.push(g.kind+' '+n0+' to '+n);changed=true}
  if(n!==n0||o.columns!=null){regrid(g,n,oc,o.columns);renumber(g);if(o.columns!=null){msg.push(o.columns+' columns');changed=true}}}
 else if((o.count!=null||o.columns!=null)&&!g)msg.push('no repeating part in this layout');
 if(o.add_image){imageOp(a.root,o.add_image);msg.push('image '+(o.add_image==='none'?'removed':'slot on the '+o.add_image));changed=true}
 return{h:a.root.innerHTML,changed,msg:msg.join(', ')}}

/* ---------- content in, template out: put a written answer into a layout ---------- */
const CAP={title:120,subtitle:180,heading:90,label:40,number:16,text:460,bullet:240,cell:70,colhead:40,quote:320};
const clip=(t,r,rep)=>{t=String(t).replace(/\s+/g,' ').trim();const c=CAP[r]||300;if(t.length<=c)return t;if(rep)rep.clipped++;const cut=t.slice(0,c),sp=cut.lastIndexOf(' ');return(sp>c*.6?cut.slice(0,sp):cut).replace(/[,;:\s]+$/,'')+'…'};
function splitHT(t){let m=t.match(/^(.{3,60}?)(?::\s+|\s[—–-]\s)(.+)$/);if(m)return[m[1].trim(),m[2].trim()];
 m=t.match(/^(.{6,60}?)[.!?]\s+(.+)$/);if(m)return[m[1].trim(),m[2].trim()];
 if(t.length<=60)return[t,''];m=t.match(/^(.{8,60}?),\s+(.+)$/);if(m)return[m[1].trim(),m[2].trim()];return['',t]}
function norm(a){const s=v=>v==null?'':String(v).replace(/\s+/g,' ').trim();
 const c={title:s(a.title),subtitle:s(a.subtitle||a.sub),paragraphs:[],items:[],table:null,quote:null,chart:null,notes:a.notes?String(a.notes).slice(0,1500):''};
 const it=x=>{if(x==null)return null;if(typeof x!=='object')return{h:'',v:'',t:s(x)};return{h:s(x.heading??x.title??x.label??x.name??x.h),v:s(x.value??x.number??x.stat??x.v),t:s(x.text??x.body??x.description??x.detail??x.t)}};
 [a.items,a.bullets,a.stats,a.cards,a.steps].forEach(l=>{if(Array.isArray(l))l.forEach(x=>{const o=it(x);if(o&&(o.h||o.v||o.t))c.items.push(o)})});
 const pa=a.paragraphs??a.text;if(Array.isArray(pa))c.paragraphs=pa.map(s).filter(Boolean);else if(typeof pa==='string')c.paragraphs=pa.split(/\n{2,}/).map(s).filter(Boolean);
 if(a.table&&typeof a.table==='object'){const rows=(Array.isArray(a.table.rows)?a.table.rows:[]).map(r=>(Array.isArray(r)?r:[r]).map(s)),head=(Array.isArray(a.table.head||a.table.columns)?(a.table.head||a.table.columns):[]).map(s);if(rows.length)c.table={head,rows}}
 if(a.quote){c.quote=typeof a.quote==='object'?{text:s(a.quote.text||a.quote.quote),by:s(a.quote.by||a.quote.author||a.quote.source)}:{text:s(a.quote),by:s(a.by)}}
 if(a.chart&&Array.isArray(a.chart.labels)&&Array.isArray(a.chart.values)){const L=a.chart.labels.map(x=>s(x).slice(0,20)),V=a.chart.values.map(Number),n=Math.min(L.length,V.length,12);if(n>=2&&V.slice(0,n).every(isFinite))c.chart={type:['bar','hbar','line','area','donut'].includes(a.chart.type)?a.chart.type:'bar',labels:L.slice(0,n),values:V.slice(0,n)}}
 return c}
function fillUnit(u,it,i,rep){const sl=slotsIn(u).map(e=>({e,r:roleOf(e,true)}));
 if(!sl.some(x=>/^(heading|label|colhead)$/.test(x.r))){const tl=sl.filter(x=>x.r==='text'&&x.e!==u);if(tl.length>=2)tl[0].r='heading'}
 const hasT=sl.some(x=>/^(text|bullet|cell)$/.test(x.r)),hasH=sl.some(x=>/^(heading|label|colhead)$/.test(x.r));
 let h=it.h,t=it.t;const v=it.v;
 if(!h&&t&&hasH&&hasT)[h,t]=splitHT(t);else if(!h&&t&&hasH&&!hasT){h=t;t=''}
 const tv=hasH?t:((h&&t)?h+': '+t:(t||h||''));
 sl.forEach(({e,r})=>{let val;
  if(r==='number'){if(v)val=v;else if(/^\d{1,2}$/.test(own(e)))val=String(i+1);else{rep.warn.push('a number slot kept its sample text');return}}
  else if(r==='heading'||r==='label'||r==='colhead')val=h;
  else val=tv;
  if(!val&&e===u)val=h||t||'';
  if(val)setT(e,clip(val,r,rep));else if(e!==u){e.remove();rep.removed++}})}
function fillTable(g,t,rep){const head=t.head||[],rows=t.rows.slice(0,14),nc=Math.max(head.length,...rows.map(r=>r.length),1);
 const adj=tr=>{const cs=[...tr.children].filter(x=>/^(TD|TH)$/.test(x.tagName));if(!cs.length)return cs;while(cs.length>nc)cs.pop().remove();while(cs.length<nc){const c=cs[cs.length-1].cloneNode(true);cs[cs.length-1].after(c);cs.push(c)}return cs};
 if(g.head)adj(g.head).forEach((c,i)=>setT(c,clip(head[i]??'','colhead',rep)));
 resize(g,rows.length);g.units.forEach((tr,ri)=>adj(tr).forEach((c,ci)=>setT(c,clip(rows[ri][ci]??'','cell',rep))));rep.items=rows.length}
function fillHtml(h,c){const a=analyze(h),g=a.prim,rep={warn:[],removed:0,clipped:0,resized:null,items:0};
 let items=c.items.slice(0,12),paras=c.paragraphs.slice();
 if(c.table&&!(g&&g.kind==='table'))items=c.table.rows.slice(0,12).map(r=>({h:String(r[0]??''),v:'',t:r.slice(1).filter(Boolean).join(' · ')}));
 if(g&&g.kind==='table'){if(c.table)fillTable(g,c.table,rep);else rep.warn.push('this is a table layout but no table data was given')}
 else if(g&&!items.length&&paras.length>=2&&g.per<=2)items=paras.splice(0,Math.min(paras.length,8)).map(t=>({h:'',v:'',t}));
 if(g&&g.kind!=='table'){
  if(items.length){const n=items.length,n0=g.units.length;if(n!==n0){const oc=colsOf(g);resize(g,n);regrid(g,n,oc);rep.resized=[n0,n]}g.units.forEach((u,i)=>fillUnit(u,items[i],i,rep));rep.items=n}
  else rep.warn.push('the repeating part kept its sample text')}
 else if(!g&&items.length)paras=items.map(i=>[i.h,i.t].filter(Boolean).join(': ')||i.v).concat(paras);
 let titled=false,pi=0,byDone=false;
 a.slots.forEach(s=>{if(s.inPrim)return;const e=s.el,r=s.role;
  if(r==='title'){if(c.title){setT(e,clip(c.title,'title',rep));titled=true}}
  else if(r==='subtitle'){const t=c.subtitle||paras[pi++];if(t)setT(e,clip(t,'subtitle',rep));else{e.remove();rep.removed++}}
  else if(r==='quote'){const t=(c.quote&&c.quote.text)||c.title||paras[pi++];if(t){setT(e,clip(t,'quote',rep));if(!c.quote&&c.title)titled=true}}
  else if(r==='number'){const v=(items[0]&&items[0].v)||'';if(v)setT(e,clip(v,'number',rep));else rep.warn.push('a number slot kept its sample text')}
  else{if(c.quote&&c.quote.by&&!byDone&&a.slots.some(x=>x.role==='quote')){setT(e,clip(c.quote.by,'text',rep));byDone=true;return}
   const t=paras[pi++];if(t)setT(e,clip(t,r,rep));else{e.remove();rep.removed++}}});
 if(c.title&&!titled)rep.warn.push('this layout has no title slot, so the title was not shown');
 if(pi<paras.length)rep.warn.push((paras.length-pi)+' paragraph'+(paras.length-pi>1?'s':'')+' did not fit this layout');
 if(c.chart){const ch=a.root.querySelector('.chart');if(ch&&window.sfChart){const tmp=P(window.sfChart(c.chart.type,c.chart.labels,c.chart.values,ch.getAttribute('style')||'height:100%')).firstElementChild;if(tmp)ch.replaceWith(tmp)}else rep.warn.push('this layout has no chart area')}
 return{h:a.root.innerHTML,rep}}

/* ---------- choosing the best template for a piece of content ---------- */
function cshape(c){const s={n:c.items.length,hasH:c.items.some(i=>i.h),hasV:c.items.some(i=>i.v),hasT:c.items.some(i=>i.t),paras:c.paragraphs.length,table:c.table,quote:!!(c.quote&&c.quote.text),chart:!!c.chart,sub:!!c.subtitle,title:!!c.title};
 s.kind=s.table?'table':s.quote?'quote':(s.hasV&&s.n>=2)?'stats':s.n>=2?(s.hasH&&s.hasT?'cards':'bullets'):(s.paras>=2||(!s.n&&s.paras))?'prose':s.chart?'chart':'plain';return s}
const PREF={cards:{cards:3,columns:3,steps:1,timeline:1,bullets:.5,blocks:0},bullets:{bullets:4,cards:1,columns:1,timeline:0,steps:.5},prose:{prose:4,text:2,bullets:-1},plain:{title:3,text:3,prose:0},chart:{chart:4},stats:{stats:5,cards:1},quote:{quote:8},table:{table:8}};
function score(s,m,k){let p=0;const Nn=s.n||s.paras;
 if(s.table)p+=m.shape==='table'?(m.table&&m.table.clean?8:2):-6;else if(m.shape==='table')p-=5;
 {const ex=m.text-(s.paras||0)-(s.sub&&!m.sub?0:0);if(ex>0)p-=.7*Math.min(ex,6)}
 if(s.quote)p+=m.quote?8:-6;else if(m.quote)p-=6;
 if(s.chart)p+=m.chart?5:-2;else if(m.chart)p-=3;
 if(m.dv&&!s.chart)p-=6;
 if(s.kind==='stats')p+=(m.per.includes('number')||m.shape==='stats')?5:-5;else if(m.shape==='stats')p-=5;
 p+=(PREF[s.kind]||{})[m.shape]||0;
 if(m.count&&Nn)p-=.45*Math.abs(m.count-Nn);
 if(s.kind==='prose'&&m.text)p-=.4*Math.abs(m.text-s.paras);
 if(m.count&&!Nn&&(s.kind==='plain'||s.kind==='chart'))p-=5;
 if(Nn<2&&m.count>=3)p-=3;
 if(m.per.length){const hasHd=m.per.some(r=>/^(heading|label)$/.test(r)),hasTx=m.per.some(r=>/^(text|bullet|cell)$/.test(r));
  if(s.hasH&&s.hasT)p+=hasHd&&hasTx?2:-1;else if(s.n&&!s.hasH&&!s.hasV)p+=hasTx&&!hasHd?1:0;if(m.per.length>=4)p-=2}
 if(s.title&&!m.title&&!m.quote)p-=3;if(s.sub&&!m.sub)p-=1;else if(!s.sub&&m.sub)p-=.4;
 if(m.slots>40)p-=2;
 if(k){const c=T[k]&&T[k].c;if(c&&prefCats().has(c))p+=1;const u=st.used.filter(x=>x===k).length;p-=1.2*u}
 return p}
const prefCats=()=>{const s=new Set();try{JSON.parse(localStorage.getItem('slidebeta-recent')||'[]').slice(0,6).forEach(k=>T[k]&&T[k].c&&s.add(T[k].c))}catch(e){}(st.lastCats||[]).forEach(c=>s.add(c));return s};
function rank(s,avoid){ixAll();const av=new Set(avoid||[]),out=[];IX.map.forEach((m,k)=>{if(!T[k]||av.has(k))return;out.push({k,sc:score(s,m,k)})});out.sort((a,b)=>b.sc-a.sc);return out.slice(0,5)}

/* ---------- making new templates ---------- */
function sanitize(h){const d=P(String(h).slice(0,60000));
 d.querySelectorAll('script,iframe,object,embed,link,meta,base,form,input,button,textarea,select,audio,video,source').forEach(x=>x.remove());
 d.querySelectorAll('img').forEach(im=>{if(!/^data:image\//i.test(im.getAttribute('src')||''))im.remove()});
 d.querySelectorAll('*').forEach(e=>{[...e.attributes].forEach(at=>{const n=at.name.toLowerCase(),v=at.value;
  if(n.startsWith('on')||(/^(href|src|xlink:href|action)$/.test(n)&&/^\s*(javascript:|data:text\/html)/i.test(v)))e.removeAttribute(at.name);
  else if(n==='style'&&/expression\(|javascript:|url\(\s*['"]?\s*(https?:|\/\/)/i.test(v))e.removeAttribute('style')})});
 if(!d.querySelector('.s'))d.innerHTML='<div class="s">'+d.innerHTML+'</div>';
 slotEls(d).forEach(e=>{if(!e.closest('svg')&&!e.hasAttribute('contenteditable'))e.setAttribute('contenteditable','true')});
 return d.innerHTML}
function gen(a){const shape=String(a.shape||'cards').toLowerCase(),n=Math.max(1,Math.min(8,Math.round(+a.count)||4)),ttl=esc(a.title||a.name||'Slide heading');
 const ph=['First point','Second point','Third point','Fourth point','Fifth point','Sixth point','Seventh point','Eighth point'],num=['87%','2.4x','$1.2M','14','61%','9.8','35','72%'];
 const top='justify-content:flex-start;padding-top:64px',H='<h2'+E+'>'+ttl+'</h2>';
 const cols=Math.max(1,Math.min(6,+a.columns||(n<=4?n:n<=6?3:4))),fs=n>4?20:n>3?22:24,gp=n>4?14:20;
 const pad=a.image?';padding-right:430px':'';
 const img=a.image?'<div class="fx" data-dir="img" style="left:560px;top:120px;width:340px;height:330px"><div class="imgslot" style="width:100%;height:100%"></div></div>':'';
 const cc=c=>c>=2&&c<=4?' c'+c:'';
 const rep=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('');
 let body;
 switch(shape){
  case'bullets':body='<div class="s" style="'+top+pad+'">'+H+'<ul'+E+'>'+rep(n,i=>'<li>'+ph[i]+'</li>')+'</ul></div>';break;
  case'columns':body='<div class="s" style="'+top+pad+'">'+H+'<div class="cols" style="grid-template-columns:repeat('+Math.min(n,3)+',1fr)">'+rep(n,()=>'<div><h3'+E+'>Heading</h3><p'+E+' style="font-size:'+fs+'px">Explain this idea in a sentence or two.</p></div>')+'</div></div>';break;
  case'timeline':body='<div class="s">'+H+'<div class="tl" style="grid-template-columns:repeat('+Math.min(n,6)+',1fr)">'+rep(n,i=>'<div><b'+E+'>Step '+(i+1)+'</b><p'+E+'>Describe this step.</p></div>')+'</div></div>';break;
  case'steps':body='<div class="s">'+H+'<div class="g'+cc(cols)+'" style="gap:'+gp+'px">'+rep(n,i=>'<div class="card"><div class="big" style="font-size:52px">'+(i+1)+'</div><h3'+E+' style="font-size:'+(n>4?22:26)+'px">Step title</h3><p'+E+' style="font-size:'+fs+'px">Describe what happens.</p></div>')+'</div></div>';break;
  case'stats':body='<div class="s">'+H+'<div class="g'+cc(cols)+'" style="gap:'+gp+'px">'+rep(n,i=>'<div class="card"><div class="big"'+E+' style="font-size:'+(n>3?52:64)+'px">'+num[i]+'</div><p'+E+' style="font-size:'+fs+'px">What this number measures</p></div>')+'</div></div>';break;
  case'table':{const c=Math.max(2,Math.min(5,+a.columns||3));body='<div class="s">'+H+'<table class="tbl"><tr>'+rep(c,i=>'<th'+E+'>Column '+(i+1)+'</th>')+'</tr>'+rep(n,r=>'<tr>'+rep(c,()=>'<td'+E+'>Value</td>')+'</tr>')+'</table></div>';break}
  case'quote':body='<div class="s"><div class="q"><span'+E+'>Write a quote worth remembering here.</span></div><p'+E+' style="margin-top:24px;color:var(--ac)">Name, Role</p></div>';break;
  case'prose':body='<div class="s" style="'+top+pad+'">'+H+'<div class="'+(n>2?'cols':'')+'" style="gap:32px">'+rep(n,()=>'<p'+E+' style="font-size:20px;margin:0 0 12px">Write a full paragraph here. Say the point, give one example and end with what it means for the reader.</p>')+'</div></div>';break;
  case'image_text':body='<div class="s" style="flex-direction:row;align-items:center;gap:44px"><div class="imgslot" style="flex:none;width:360px;height:340px"></div><div>'+H+rep(Math.min(n,3),()=>'<p'+E+'>Describe the picture in a sentence or two.</p>')+'</div></div>';break;
  case'chart_text':body='<div class="s" style="flex-direction:row;align-items:center;gap:40px"><div style="flex:1">'+H+'<ul'+E+'>'+rep(3,i=>'<li>'+ph[i]+'</li>')+'</ul></div><div style="flex:1.1;height:340px">'+(window.sfChart?window.sfChart('bar',['A','B','C','D'],[24,38,31,46],'height:100%'):'')+'</div></div>';break;
  default:body='<div class="s" style="'+top+pad+'">'+H+'<div class="g'+cc(cols)+'" style="gap:'+gp+'px">'+rep(n,()=>'<div class="card"><h3'+E+' style="font-size:'+(n>4?22:26)+'px">Heading</h3><p'+E+' style="font-size:'+fs+'px">Explain this in one or two short lines.</p></div>')+'</div></div>'}
 return body+(shape==='bullets'||shape==='columns'||shape==='prose'||shape==='cards'?img:'')}

/* ---------- what the user is doing ---------- */
const LOG=[];let prev=null,prevMeta='',pick=null,botUntil=0,curSeen=-1;
const ago=t=>{const s=Math.round((Date.now()-t)/1000);return s<90?s+'s ago':Math.round(s/60)+' min ago'};
function pushLog(who,text){LOG.push({t:Date.now(),who,text:String(text).slice(0,220)});while(LOG.length>60)LOG.shift();paintDlg()}
const recent=n=>LOG.slice(-Math.max(1,Math.min(30,n||10))).map(e=>e.who+' '+ago(e.t)+': '+e.text);
const _SG=new Map();const sigOf=s=>{const h=s.h;let v=_SG.get(h);if(v!==undefined)return v;let x=5381;for(let i=0;i<h.length;i++)x=((x<<5)+x+h.charCodeAt(i))|0;v=h.length+':'+x;if(_SG.size>1500)_SG.clear();_SG.set(h,v);return v};
const metaOf=()=>JSON.stringify([deck.name,deck.theme,deck.cfg||null,deck.foot||'',deck.num||0,deck.tr||'']);
function snapshot(){prev=deck.slides.map(s=>({sig:sigOf(s),h:s.h,n:s.n||''}));prevMeta=metaOf()}
const txtsOf=h=>slotEls(P(h)).map(own);
function changeText(a,b){const A=txtsOf(a),B=txtsOf(b);for(let i=0;i<Math.max(A.length,B.length);i++){if((A[i]||'')!==(B[i]||''))return(A[i]?'“'+A[i].slice(0,50)+'”':'(empty)')+' → '+(B[i]?'“'+B[i].slice(0,60)+'”':'(removed)')}return'layout or style changed'}
const busyBot=()=>{const w=$('#cwk'),n=$('#chn');return!!((w&&w.classList.contains('on'))||(n&&n.classList.contains('stop')))};
function poll(){if(!st.see||!prev||document.hidden)return;
 const bot=Date.now()<botUntil||busyBot(),who=bot?'assistant':'user';
 const now=deck.slides.map(s=>({sig:sigOf(s),h:s.h,n:s.n||''}));const A=prev.map(x=>x.sig),B=now.map(x=>x.sig);
 if(A.join('|')!==B.join('|')){
  const cnt={};A.forEach(x=>cnt[x]=(cnt[x]||0)+1);const added=[];B.forEach((x,i)=>{if(cnt[x]>0)cnt[x]--;else added.push(i)});
  const removed=Object.values(cnt).reduce((t,v)=>t+v,0);
  if(!added.length&&!removed)pushLog(who,'reordered the slides');
  else if(A.length===B.length){added.slice(0,3).forEach(i=>pushLog(who,'edited slide '+(i+1)+': '+changeText(prev[i].h,now[i].h)))}
  else if(B.length>A.length){const tp=pick&&Date.now()-pick.t<6000?' from template “'+pick.name+'”':'';pushLog(who,'added '+(B.length-A.length)+' slide'+(B.length-A.length>1?'s':'')+tp+': '+added.slice(0,3).map(i=>'#'+(i+1)+' “'+titleOf(now[i].h)+'”').join(', '))}
  else pushLog(who,'deleted '+(A.length-B.length)+' slide'+(A.length-B.length>1?'s':''));
 }else{now.forEach((x,i)=>{if(x.n!==prev[i].n)pushLog(who,'changed the speaker notes on slide '+(i+1))})}
 const m=metaOf();if(m!==prevMeta){try{const a=JSON.parse(prevMeta),b=JSON.parse(m);if(a[0]!==b[0])pushLog(who,'renamed the deck to “'+String(b[0]).slice(0,50)+'”');if(a[1]!==b[1])pushLog(who,'changed the theme to '+b[1]);if(JSON.stringify(a[2])!==JSON.stringify(b[2]))pushLog(who,'changed colours, fonts or spacing');if(a[3]!==b[3]||a[4]!==b[4])pushLog(who,'changed the footer or slide numbers');if(a[5]!==b[5])pushLog(who,'changed the transition')}catch(e){}}
 prev=now;prevMeta=m;curSeen=cur}
function state(){let sel='';try{const s=getSelection();if(s&&s.rangeCount&&$('#frame')&&$('#frame').contains(s.anchorNode))sel=String(s).trim().slice(0,140)}catch(e){}
 return{deck:deck.name,slides:N(),viewing_slide:cur+1,selected_text:sel||undefined,agent_busy:busyBot()||undefined}}
let _pollT=0;function pollSoon(){if(!st.see||!prev)return;clearTimeout(_pollT);_pollT=setTimeout(poll,900)}
try{['save','render','commit'].forEach(fn=>{const o=window[fn];if(typeof o==='function'&&!o.__sfdir){window[fn]=function(){const r=o.apply(this,arguments);pollSoon();return r};window[fn].__sfdir=1}})}catch(_){}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#grid .tc');if(!b)return;const t=T[b.dataset.k];if(t){pick={k:b.dataset.k,name:t.n,t:Date.now()};if(!t.deck)st.lastCats=[t.c,...st.lastCats.filter(x=>x!==t.c)].slice(0,4);pushLog('user','opened template “'+t.n+'”'+(t.c?' ('+t.c+')':''))}},true);
{const chl=$('#chl');if(chl)new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.classList&&n.classList.contains('a')))){botUntil=Date.now()+2500;const c=Date.now()-2500;LOG.forEach(e=>{if(e.t>c&&e.who==='user'&&/^(edited|added|deleted|reordered|renamed|changed)/.test(e.text))e.who='assistant'})}}).observe(chl,{childList:true})}
setTimeout(snapshot,600);

/* ---------- prompts the models see ---------- */
function prompt(kind){
 if(kind==='plan')return'\nTEMPLATE FIT: the app resizes cards, columns, steps and bullets to the number of points you give a slide, so choose the count the content really needs (2 to 6 works best) and keep the points parallel (all short phrases, or all heading plus explanation).';
 if(kind==='write')return'\nSLOT ROLES: each slot has a role. title = short headline; subtitle = one line; heading = 2 to 6 words; label = 1 to 3 words; number = a figure or a dash, never a sentence; text = 1 to 2 sentences; bullet = a short phrase; cell = a few words; quote = one quotable sentence. Write to the role so the text sits in the layout without overflowing.';
 const cs=deck.slides[cur],an=cs?describe(analyze(cs.h)):'';
 const perm='template editing '+(st.edit?'ON':'OFF')+', template creation '+(st.create?'ON':'OFF');
 let s='\nTEMPLATE DIRECTOR (you see all '+tplCount()+' single templates and '+Object.values(T).filter(t=>t.deck).length+' sets, and everything the user does; '+perm+'):\n'+
 '- LOOKUPS, free, use before you decide (max 2 rounds): {"type":"catalog","category":"","shape":"bullets|cards|columns|timeline|steps|stats|table|quote|prose|funnel","count":4,"query":"","limit":10} lists templates by structure; {"type":"inspect_template","key":""} and {"type":"inspect_slide","index":3} show every slot with its role; {"type":"deck_overview"}; {"type":"user_activity"}; {"type":"my_templates"}.\n'+
 '- place_response{index,key?,fit:"auto"|"keep",mode:"replace"|"insert",after?,title,subtitle,items:[{heading,text,value}],bullets:[],stats:[{value,label}],table:{head:[],rows:[[]]},quote:{text,by},chart:{type,labels,values},paragraphs:[],notes} writes your answer INTO a template: it resizes the cards/columns/bullets/rows to the number of items, drops unused sample text, swaps to a better-fitting template when the current one does not suit the content, and fits the text to the slide. Prefer it over fill_slide whenever you write items, stats, tables or quotes.\n'+
 '- adapt_slide{index,count,columns} reshapes one slide (more or fewer cards or bullets). edit_template{key,count,columns,add_image:"left"|"right"|"none"} improves a template for good. create_template{name,shape:"bullets|cards|columns|timeline|steps|stats|table|quote|prose|image_text|chart_text",count,columns,image,+ any place_response content to insert it filled} makes a new template when nothing fits. save_slide_template{index,name}, revert_template{key}, fit_slide{index}, polish_deck{}.\n'+
 '- Rule: search the catalogue first; only edit or create a template when no existing one fits the content. Do not overwrite text the user just typed unless asked; check user_activity when unsure.\n';
 if(an)s+='CURRENT SLIDE '+(cur+1)+' ANATOMY: '+an+'\n';
 if(st.see){const ev=recent(6);s+='WHAT THE USER DID LAST'+(ev.length?':\n'+ev.map(x=>'  '+x).join('\n'):': nothing yet in this session')+'\n'}
 return s}

/* ---------- actions ---------- */
const A={};
const logChange=(type,key,name,note)=>{st.changes.unshift({id:Date.now(),t:Date.now(),type,key:key||'',name:String(name||'').slice(0,60),note:String(note||'').slice(0,120)});st.changes=st.changes.slice(0,30);persist();paintDlg()};
const setTpl=(k,h)=>{const pk=window.__peek;window.__peek=true;try{T[k].h=h}finally{window.__peek=pk}ixPut(k);refreshGallery()};
const peekH=k=>{const pk=window.__peek;window.__peek=true;try{return T[k].h}finally{window.__peek=pk}};
A.place_response=a=>{
 const c=norm(a);
 if(!c.title&&!c.subtitle&&!c.items.length&&!c.paragraphs.length&&!c.table&&!c.quote&&!c.chart)return'place_response needs content (title, items, bullets, stats, paragraphs, table, quote or chart)';
 let i=a.index!=null?one(a.index):-1;const ins=a.mode==='insert'||i<0;
 if(!ins&&deck.slides[i].lk)return'Slide '+(i+1)+' is locked, so it was not changed';
 const pos=ins?(a.after!=null&&one(a.after)>=0?one(a.after)+1:(a.after===0?0:N())):i;
 let base,tk=null,how;
 if(a.key&&T[a.key]&&!T[a.key].deck){base=T[a.key].h;tk=a.key;how='chosen template'}
 else if(!ins&&a.fit==='keep'){base=deck.slides[i].h;how='kept the slide template'}
 else{const s=cshape(c),best=rank(s,a.avoid)[0];
  if(ins){if(best){base=T[best.k].h;tk=best.k;how='best match'}else{base=T.content.h;how='default layout'}}
  else{const cur0=score(s,summarize(analyze(deck.slides[i].h)),null);if(best&&best.sc>=cur0+2){base=T[best.k].h;tk=best.k;how='swapped to a better fit'}else{base=deck.slides[i].h;how='kept the slide template'}}}
 const r=fillHtml(base,c),f=fitHtml(r.h,ins?undefined:deck.slides[i].th,true);
 if(ins){deck.slides.splice(pos,0,{h:f.h});i=pos}else deck.slides[i].h=f.h;
 if(c.notes)deck.slides[i].n=c.notes;
 if(tk){st.used=[tk,...st.used].slice(0,8);const cat=T[tk].c;if(cat)st.lastCats=[cat,...st.lastCats.filter(x=>x!==cat)].slice(0,4)}
 cur=i;render();snapshot();
 const p=[];if(tk)p.push('“'+String(T[tk].n).slice(0,40)+'”');p.push(how);if(r.rep.items)p.push(r.rep.items+' item'+(r.rep.items>1?'s':''));if(r.rep.resized)p.push('resized '+r.rep.resized[0]+' to '+r.rep.resized[1]);
 if(f.ok===true&&f.k<1)p.push('fitted at '+Math.round(f.k*100)+'%');if(f.ok===false)p.push('still tight: shorten the text');
 if(r.rep.clipped)p.push(r.rep.clipped+' long text'+(r.rep.clipped>1?'s':'')+' shortened');
 const msg='Slide '+(i+1)+(ins?' added':' updated')+': '+p.join(', ')+(r.rep.warn.length?' · Note: '+[...new Set(r.rep.warn)].join('; '):'');
 pushLog('assistant',msg);return msg};
A.adapt_slide=a=>{const i=one(a.index);if(i<0)return'No such slide';if(deck.slides[i].lk)return'Slide '+(i+1)+' is locked';const s=deck.slides[i],r=adaptHtml(s.h,a);if(!r.changed)return'Slide '+(i+1)+': nothing to change ('+(r.msg||'already right')+')';s.h=r.h;fitSlide(i);cur=i;render();snapshot();const m='Slide '+(i+1)+' reshaped: '+r.msg;pushLog('assistant',m);return m};
A.fit_slide=a=>{const i=one(a.index);if(i<0)return'No such slide';if(deck.slides[i].lk)return'Slide '+(i+1)+' is locked';const r=fitSlide(i);if(!r||r.ok===null)return'Cannot measure this slide right now';render();snapshot();return r.ok?(r.k<1?'Slide '+(i+1)+' fitted at '+Math.round(r.k*100)+'%':'Slide '+(i+1)+' already fits'):'Slide '+(i+1)+' is still too full: shorten its text'};
A.polish_deck=()=>{const r=polish();return r.msg||'Every slide already fits'};
A.edit_template=a=>{if(!st.edit)return'Editing existing templates is switched off in the Template Director panel';
 const k=a.key;if(!k||!T[k]||T[k].deck)return'Unknown template key (use catalog to find one)';
 const h=peekH(k),r=adaptHtml(h,a);if(!r.changed)return'Template “'+T[k].n+'”: nothing to change';
 if(st.custom[k]){st.custom[k].h=r.h}else{if(!(k in st.orig))st.orig[k]=h;st.over[k]=r.h}
 setTpl(k,r.h);logChange('edited',k,T[k].n,r.msg);pushLog('assistant','improved template “'+T[k].n+'”: '+r.msg);return'Template “'+T[k].n+'” improved for future use: '+r.msg+'. Undo it with revert_template.'};
function createTpl(a,html){const mine=Object.keys(st.custom);if(mine.length>=80)return{err:'You already have 80 own templates: delete some in the Director panel first'};
 const key='ai'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),name=String(a.name||'AI template').replace(/[<>]/g,'').slice(0,60);
 T[key]={n:name,c:'My templates',h:html,my:1};st.custom[key]={n:name,h:html};ixPut(key);refreshGallery();logChange('created',key,name,summarize(analyze(html)).shape);return{key,name}}
A.create_template=a=>{if(!st.create)return'Creating templates is switched off in the Template Director panel';
 let html;if(a.from_slide!=null){const i=one(a.from_slide);if(i<0)return'No such slide';html=deck.slides[i].h}else if(a.html)html=sanitize(a.html);else html=gen(a);
 if(!html)return'Could not build that template';const r=createTpl(a,html);if(r.err)return r.err;
 const has=a.title||a.subtitle||a.items||a.bullets||a.stats||a.table||a.quote||a.chart||a.paragraphs;let m='New template “'+r.name+'” saved in My templates';
 pushLog('assistant','created template “'+r.name+'”');
 if(has&&a.insert!==false){m+=' · '+A.place_response({...a,key:r.key,mode:'insert',index:undefined})}return m};
A.save_slide_template=a=>{const i=one(a.index);if(i<0)return'No such slide';return A.create_template({name:a.name||titleOf(deck.slides[i].h)||'Saved slide',from_slide:a.index,insert:false})};
A.revert_template=a=>{const k=a.key;if(!k||!T[k])return'Unknown template key';
 if(st.custom[k]){const n=T[k].n;delete T[k];delete st.custom[k];IX.map.delete(k);persist();refreshGallery();logChange('deleted',k,n,'');return'Deleted your template “'+n+'”'}
 if(k in st.orig){const n=T[k].n;setTpl(k,st.orig[k]);delete st.orig[k];delete st.over[k];logChange('reverted',k,n,'');return'Template “'+n+'” is back to the original'}
 return'That template was never changed'};
A.delete_my_template=A.revert_template;

function prepare(p,o){o=o||{};let adapted=0;const n=N();
 for(let i=1;i<n-1;i++){if(o.cancel&&o.cancel())break;const s=deck.slides[i],ol=p.slides[Math.min(i,p.slides.length-1)];if(!ol||s.lk)continue;
  const np=(ol.points||[]).length;if(np<2)continue;const a=analyze(s.h),g=a.prim;if(!g||g.kind==='table')continue;
  const want=Math.max(2,Math.min(8,np));if(g.units.length!==want){const r=adaptHtml(s.h,{count:want});if(r.changed){s.h=r.h;adapted++}}}
 if(adapted){render();snapshot()}
 return Promise.resolve({adapted,msg:adapted?'resized '+adapted+' template'+(adapted>1?'s':'')+' to match the outline':''})}
function polish(){let fixed=0;const still=[];deck.slides.forEach((s,i)=>{if(s.lk)return;const r=fitHtml(s.h,s.th);if(r.ok===null)return;if(r.changed){s.h=r.h;if(r.k<1)fixed++}if(r.ok===false)still.push(i+1)});
 if(fixed)render();snapshot();
 const m=(fixed?'fitted '+fixed+' slide'+(fixed>1?'s':'')+' to the page':'')+(still.length?(fixed?'; ':'')+'slide'+(still.length>1?'s ':' ')+still.join(', ')+' still tight, shorten the text or split it':'');return{fixed,still,msg:m}}

/* chain the new actions into the shared action registry */
{const oh=X.has,or=X.run;
 X.has=t=>Object.prototype.hasOwnProperty.call(A,t)||oh(t);
 X.run=a=>{botUntil=Date.now()+3000;if(a&&Object.prototype.hasOwnProperty.call(A,a.type)){try{return A[a.type](a)}catch(e){return'Could not run '+a.type+': '+e.message}}return or(a)};
 X.names=X.names.concat(Object.keys(A).filter(k=>!X.names.includes(k)))}

/* ---------- restore saved work ---------- */
Object.keys(st.custom).forEach(k=>{const c=st.custom[k];if(c&&typeof c.h==='string')T[k]={n:c.n||'AI template',c:'My templates',h:c.h,my:1};else delete st.custom[k]});
Object.keys(st.over).forEach(k=>{if(T[k]&&!T[k].deck&&typeof st.over[k]==='string'){try{const pk=window.__peek;window.__peek=true;try{T[k].h=st.over[k]}finally{window.__peek=pk}}catch(e){}}});
if(Object.keys(st.custom).length||Object.keys(st.over).length)refreshGallery();

/* ---------- panel ---------- */
const css=document.createElement('style');css.textContent='#sfdir{width:min(560px,94vw);max-height:88vh;padding:0;border:1px solid var(--ul);border-radius:14px;background:var(--ub);color:var(--uf);overflow:auto}#sfdir::backdrop{background:#0006}#sfdir .dh{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--ul);position:sticky;top:0;background:var(--ub);z-index:2}#sfdir .dn{margin:0;padding:10px 16px 0;font-size:12.5px;opacity:.75;line-height:1.4}#sfdir #dr_b{padding:6px 16px 16px}#sfdir h4{margin:18px 0 6px;font-size:13px}#sfdir label.dr_sw{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:13px;line-height:1.4;width:100%!important;height:auto!important;border-radius:0!important;padding:0!important}#sfdir label.dr_sw input{margin-top:3px;flex:none;width:auto!important;height:auto!important}#sfdir label.dr_sw span{flex:1;min-width:0;display:block}#sfdir label.dr_sw small{display:block;opacity:.65;font-size:12px;margin-top:2px;line-height:1.35}#sfdir .ev{font-size:12.5px;padding:5px 0;border-bottom:1px solid var(--ul);display:flex;gap:8px}#sfdir .ev b{flex:none;width:70px;font-weight:600}#sfdir .ev.assistant b{color:var(--up)}#sfdir .ev span{overflow-wrap:anywhere}#sfdir .none{font-size:12.5px;opacity:.6;margin:4px 0}#sfdir .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#sfdir input[type=text]{flex:1;min-width:140px;padding:6px 9px;border:1px solid var(--ul);border-radius:8px;background:var(--ui)}#sfdir .chg{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12.5px;padding:5px 0;border-bottom:1px solid var(--ul)}#sfdir .chg small{display:block;opacity:.65}';
document.head.appendChild(css);
const dlg=document.createElement('dialog');dlg.id='sfdir';dlg.setAttribute('aria-label','Template Director');
dlg.innerHTML='<div class="dh"><b>Template Director</b><button class="btn" id="dr_x">Close</button></div><p class="dn">Lets the Assistant and the Agent look at every template, follow what you do in the deck, improve templates and make new ones. Only the text you already send to your chosen AI model leaves this device.</p><div id="dr_b"></div>';
document.body.appendChild(dlg);
function paintDlg(){if(!dlg.hasAttribute('open'))return;const b=dlg.querySelector('#dr_b');
 const ev=LOG.slice(-10).reverse().map(e=>'<div class="ev '+e.who+'"><b>'+(e.who==='user'?'You':'Assistant')+'</b><span>'+esc(e.text)+' <small style="opacity:.55">'+ago(e.t)+'</small></span></div>').join('')||'<p class="none">Nothing yet. Edit a slide and it shows up here.</p>';
 const ch=st.changes.slice(0,8).map(c=>'<div class="chg"><span>'+esc(c.type)+' “'+esc(c.name)+'”'+(c.note?'<small>'+esc(c.note)+'</small>':'')+'</span>'+((c.type==='edited'||c.type==='created')&&T[c.key]?'<button class="btn" data-a="rev" data-k="'+esc(c.key)+'">'+(c.type==='created'?'Delete':'Revert')+'</button>':'')+'</div>').join('')||'<p class="none">The Assistant has not changed or created any template yet.</p>';
 b.innerHTML='<label class="dr_sw"><input type="checkbox" data-s="see"'+(st.see?' checked':'')+'><span>Let the Assistant see what I do<small>Recent edits, added or deleted slides and templates I open, so it does not overwrite my work.</small></span></label>'+
 '<label class="dr_sw"><input type="checkbox" data-s="edit"'+(st.edit?' checked':'')+'><span>Let it improve existing templates<small>For example add or remove cards and columns. Every change can be reverted below.</small></span></label>'+
 '<label class="dr_sw"><input type="checkbox" data-s="create"'+(st.create?' checked':'')+'><span>Let it create new templates<small>They appear in the gallery under My templates ('+Object.keys(st.custom).length+' saved).</small></span></label>'+
 '<h4>What the Assistant sees right now</h4>'+ev+'<h4>Template changes</h4>'+ch+
 '<h4>Tools</h4><div class="row"><button class="btn" data-a="fit">Fit every slide to the page</button></div><h4>Save the current slide as a template</h4><div class="row"><input type="text" id="dr_n" placeholder="Template name" aria-label="Template name"><button class="btn p" data-a="save">Save</button></div>'+
 '<p class="none" style="margin-top:12px">Catalogue: '+(IX.done?IX.map.size+' templates described by structure':'indexing… '+Math.round(IX.pos/Math.max(1,(IX.keys||[]).length)*100)+'%')+'</p>'}
dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='dr_x'){dlg.close();return}
 if(b.dataset.a==='rev'){say(A.revert_template({key:b.dataset.k}));paintDlg()}
 if(b.dataset.a==='fit'){say(A.polish_deck());paintDlg()}
 if(b.dataset.a==='save'){const n=dlg.querySelector('#dr_n').value.trim();const r=A.save_slide_template({index:cur+1,name:n});pushLog('user','saved slide '+(cur+1)+' as a template');say(r);paintDlg()}});
dlg.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.s;if(k){st[k]=e.target.checked;persist()}});
const openDlg=()=>{if(!dlg.hasAttribute('open'))dlg.showModal();paintDlg()};
{const g=$('#chg');if(g){const b=document.createElement('button');b.className='btn';b.textContent='🎬';b.title='Template Director';b.setAttribute('aria-label','Open Template Director');b.onclick=openDlg;g.before(b)}}
{const pc=window.sfCmdExt;window.sfCmdExt=(c,arg)=>{if(c==='director'){openDlg();return true}if(c==='reshape'){const m=String(arg||'').match(/^(\d+)\s+(\d+)(?:\s+(\d+))?/);say(m?A.adapt_slide({index:+m[1],count:+m[2],columns:m[3]?+m[3]:undefined}):'Use /reshape <slide> <items> [columns], for example /reshape 3 5');return true}
 if(c==='fit'){const n=String(arg||'').trim();say(n?A.fit_slide({index:+n}):A.polish_deck());return true}
 if(c==='savetpl'){say(A.save_slide_template({index:cur+1,name:String(arg||'').trim()}));return true}
 if(c==='mytemplates'){const l=Object.keys(st.custom).filter(k=>T[k]).map(k=>'• '+T[k].n);say(l.length?'Your templates ('+l.length+'):\n'+l.join('\n'):'You have no saved templates yet. Ask the Assistant to create one, or use /director to save the current slide.');return true}return pc?pc(c,arg):false};
 window.sfCmdList=(window.sfCmdList||[]).concat([['/director','','Open the Template Director'],['/mytemplates','','List the templates you and the Assistant made'],['/reshape','<slide> <items> [cols]','Add or remove cards, bullets or rows on a slide'],['/fit','[slide]','Shrink text so slides fit the page'],['/savetpl','[name]','Save the current slide as a template']])}

window.sfDirector={prompt,lookup,isLookup:t=>LK.has(t),roleAt,roleOf:roleAt,prepare,polish,fitSlide,analyze:h=>{const a=analyze(h);return{shape:summarize(a),structure:describe(a)}},catalog,actions:A,settings:st,log:LOG,index:IX,rank,cshape,fillHtml,adaptHtml,norm,gen,sanitize,open:openDlg,snapshot,poll};
})();
