;
/* JS#135 (L20116-20257) */
(()=>{try{
if(window.__sfCh10)return;window.__sfCh10=1;
const q=s=>document.querySelector(s),st=m=>{const s=q('#stat');if(s)s.textContent=m};
const fr=q('#frame'),P=q('#sf10p'),H=q('#sf10h');
const S={c:null,i:-1,s:0,tab:'p'};let drag=null,T=0;
const fam=t=>t==='bar'||t==='hbar'||t==='waterfall'||t==='histogram'||t==='combo'?'b':t==='line'||t==='area'||t==='scatter'||t==='bubble'?'l':'p';
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const pad=(a,n)=>Array.from({length:n},(_,k)=>a[k]==null?'':a[k]);
const getData=c=>{const L=(c.dataset.l||'').split('|'),V=(c.dataset.v||'').split('|').map(Number),n=V.length;return{L,V,C:pad((c.dataset.c||'').split('|'),n),W:pad((c.dataset.pw||'').split('|'),n),S2:c.dataset.s2!=null?pad((c.dataset.s2||'').split('|'),n):null,S3:c.dataset.s3!=null?pad((c.dataset.s3||'').split('|'),n):null}};
const KS=d=>['L','V','C','W','S2','S3'].filter(k=>d[k]);
const ns=c=>c.dataset.s3!=null?3:c.dataset.s2!=null?2:1;
const vs=d=>S.s===1&&d.S2?d.S2:S.s===2&&d.S3?d.S3:d.V;
const names=c=>{const a=(c.dataset.sn||'').split('|');return[0,1,2].map(k=>(a[k]||'').trim()||('Series '+(k+1)))};
const scol=c=>pad((c.dataset.sc||'').split('|'),3);
const later=()=>{clearTimeout(T);T=setTimeout(()=>{T=0;try{commit()}catch(e){}},160)};
const flush=()=>{if(T){clearTimeout(T);T=0;try{commit()}catch(e){}}};
const rd=(c,y,s)=>{const Y=rj(c.dataset.y)||{};return Y[y]!=null?Y[y]:s};
/* every draw carries the new options: per-graph style (data-y), per-portion widths (data-pw), and a frozen axis while a bar is dragged */
window.sfChartDraw=c=>{const g=window.__sfDrag,L=(c.dataset.l||'').split('|'),V=(c.dataset.v||'').split('|').map(Number);
 c.querySelector('svg').innerHTML=sfChartSvg(c.dataset.ct,L,V,{c:(c.dataset.c||'').split('|'),x:rj(c.dataset.x),tt:c.dataset.tt||'',tn:c.dataset.tn||'',y:rj(c.dataset.y),pw:(c.dataset.pw||'').split('|'),mx:g&&g.c===c?g.mx:undefined})};
const put=(c,d)=>{c.dataset.l=d.L.join('|');c.dataset.v=d.V.join('|');
 const cc=d.C.join('|');cc.replace(/\|/g,'')?c.dataset.c=cc:c.removeAttribute('data-c');
 const pp=d.W.join('|');pp.replace(/\|/g,'')?c.dataset.pw=pp:c.removeAttribute('data-pw');
 if(d.S2)c.dataset.s2=d.S2.join('|');else c.removeAttribute('data-s2');if(d.S3)c.dataset.s3=d.S3.join('|');else c.removeAttribute('data-s3');
 sfChartDraw(c);hl();later()};
const setY=(c,k,v)=>{const Y=rj(c.dataset.y)||{};if(v==null)delete Y[k];else Y[k]=v;Object.keys(Y).length?c.dataset.y=JSON.stringify(Y):c.removeAttribute('data-y');sfChartDraw(c);hl();later()};
const hex=col=>{const m=String(col).match(/[\d.]+/g)||[0,0,0];return'#'+m.slice(0,3).map(n=>(Math.round(+n)).toString(16).padStart(2,'0')).join('')};
const eff=(c,i)=>{const el=c.querySelector('[data-pi="'+i+'"]');return el?hex(getComputedStyle(el).fill):'#2d5bff'};
const box=c=>c.closest('.fx')||c;
const K=()=>(fr.clientWidth/SFW)||1;
/* highlight ring around the portion being edited (lives outside the slide, never saved) */
function hl(){const c=S.c;if(P.hidden||!c||!c.isConnected||S.i<0){H.hidden=true;return}
 const el=c.querySelector('[data-pi="'+S.i+'"]'+(ns(c)>1?'[data-ps="'+S.s+'"]':''));if(!el){H.hidden=true;return}
 const r=el.getBoundingClientRect();if(!r.width&&!r.height){H.hidden=true;return}
 const pd=3;H.style.left=(r.left-pd)+'px';H.style.top=(r.top-pd)+'px';H.style.width=(r.width+2*pd)+'px';H.style.height=(r.height+2*pd)+'px';H.hidden=false}
['scroll','resize'].forEach(n=>addEventListener(n,hl,true));
const ids=['s10lab','s10col','s10v','s10vr','s10w','s10wo','s10wl','s10ty','s10bw','s10bh','s10gbw','s10grd','s10ghl','s10glw','s10gdr','s10gfs','s10gtc','s10gbg'],E={};ids.forEach(i=>E[i]=q('#'+i));
const outs=()=>[...P.querySelectorAll('input[type=range]')].forEach(r=>{const o=r.parentElement.querySelector('output');if(o&&r.id!=='s10vr')o.textContent=r.value+(r.id==='s10gfs'?'%':'')});
function fill(skip){const c=S.c;if(!c||!c.isConnected)return;const d=getData(c),t=c.dataset.ct,n=d.V.length,i=S.i,f=fam(t),has=i>=0&&i<n,Y=rj(c.dataset.y)||{};
 const nsr=ns(c),mu=nsr>1&&/^(bar|line|area|combo)$/.test(t);if(S.s>=nsr)S.s=0;
 q('#s10t').textContent=has?(f==='p'?'Slice ':f==='l'?'Point ':'Bar ')+(i+1)+' of '+n+' · '+d.L[i]+(mu?' · '+names(c)[S.s]:''):'Graph · '+t;
 const chips=q('#s10sr');chips.hidden=!mu;if(mu)chips.querySelectorAll('button').forEach((b,k)=>{b.hidden=k>=nsr;b.textContent=names(c)[k];b.classList.toggle('on',k===S.s)});
 P.querySelectorAll('.h button[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===S.tab));
 P.querySelectorAll('[data-b]').forEach(b=>b.hidden=b.dataset.b!==S.tab);
 const pb=P.querySelector('[data-b=p]');pb.classList.toggle('off',!has);q('#s10hint').hidden=has;
 if(has){const cv=mu?vs(d):d.V,allV=[...d.V,...(mu&&d.S2?d.S2.map(Number):[]),...(mu&&d.S3?d.S3.map(Number):[])],mx=Math.max(1,...allV.map(v=>Math.abs(v))),mn=Math.min(0,...allV);
  if(skip!==E.s10lab)E.s10lab.value=d.L[i];
  if(skip!==E.s10v)E.s10v.value=cv[i];
  if(skip!==E.s10vr){E.s10vr.min=/^(pie|donut|gauge|funnel)$/.test(t)?0:(mn<0?Math.floor(mn*1.6):-Math.ceil(mx*.5));E.s10vr.max=Math.ceil(mx*1.6);E.s10vr.step=mx>=50?1:mx>=5?.1:.01;E.s10vr.value=cv[i]}
  if(skip!==E.s10col)E.s10col.value=mu?(scol(c)[S.s]||eff(c,i)):eff(c,i);
  const w=d.W[i]!==''&&isFinite(+d.W[i])?+d.W[i]:null;
  if(f==='b'){E.s10wl.textContent=t==='bar'?'Bar width':'Thickness';E.s10w.min=20;E.s10w.max=t==='bar'?100:95;E.s10w.step=1;if(skip!==E.s10w)E.s10w.value=w!=null?w:(Y.bw!=null?Y.bw:t==='bar'?70:60);E.s10wo.textContent=E.s10w.value+'%'}
  else if(f==='l'){E.s10wl.textContent='Dot size';E.s10w.min=2;E.s10w.max=16;E.s10w.step=1;if(skip!==E.s10w)E.s10w.value=w!=null?w:(Y.dr!=null?Y.dr:6);E.s10wo.textContent=E.s10w.value+'px'}
  else{E.s10wl.textContent='Pull out';E.s10w.min=0;E.s10w.max=16;E.s10w.step=1;if(skip!==E.s10w)E.s10w.value=w!=null?w:0;E.s10wo.textContent=E.s10w.value+'px'}}
 E.s10ty.value=t;
 const b=box(c),r=b.getBoundingClientRect(),k=K();if(skip!==E.s10bw)E.s10bw.value=Math.round(r.width/k);if(skip!==E.s10bh)E.s10bh.value=Math.round(r.height/k);
 P.querySelector('.fb').classList.toggle('hid',f!=='b');P.querySelector('.fp').classList.toggle('hid',t!=='donut');P.querySelector('.fl').classList.toggle('hid',f!=='l');
 if(skip!==E.s10gbw)E.s10gbw.value=Y.bw!=null?Y.bw:t==='hbar'?60:70;
 if(skip!==E.s10grd)E.s10grd.value=Y.rd!=null?Y.rd:5;
 if(skip!==E.s10ghl)E.s10ghl.value=Y.hole!=null?Y.hole:57;
 if(skip!==E.s10glw)E.s10glw.value=Y.lw!=null?Y.lw:4;
 if(skip!==E.s10gdr)E.s10gdr.value=Y.dr!=null?Y.dr:6;
 if(skip!==E.s10gfs)E.s10gfs.value=Math.round((Y.fs||1)*100);
 if(skip!==E.s10gtc)E.s10gtc.value=hex(getComputedStyle(c).color);
 if(skip!==E.s10gbg){const bg=getComputedStyle(c).backgroundColor;E.s10gbg.value=/rgba\(.*,\s*0\)|transparent/.test(bg)?'#ffffff':hex(bg)}
 outs();hl();try{if(window.sfCh10&&window.sfCh10.onFill)window.sfCh10.onFill(c,skip)}catch(e){console.warn(e)}}
function open(c,i,tab,s){S.c=c;S.i=i;S.s=s||0;S.tab=tab||S.tab;P.hidden=false;fill()}
function close(){flush();P.hidden=true;H.hidden=true;S.c=null;S.i=-1}
q('#s10x').onclick=close;
q('#s10sr').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(b){S.s=+b.dataset.s;fill()}});
window.sfCh10={open,fill,hl,later,flush,get S(){return S},onFill:null};
P.querySelectorAll('.h button[data-t]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;fill()});
/* ---- tap a portion; drag to change its height ---- */
fr.addEventListener('pointerdown',e=>{if(e.button>0||q('#pres.on'))return;const tg=e.target&&e.target.closest?e.target:null;if(!tg)return;
 const el=tg.closest('.chart [data-pi]');
 if(!el){const c=tg.closest('.chart');if(c&&!P.hidden){open(c,-1,'g')}return}
 const c=el.closest('.chart'),i=+el.getAttribute('data-pi'),sx=+el.getAttribute('data-ps')||0;open(c,i,'p',sx);
 const t=c.dataset.ct,mu=ns(c)>1&&/^(bar|line|area)$/.test(t);if(!/^(bar|hbar|line|area)$/.test(t))return;
 if(mu){const Yy=rj(c.dataset.y)||{};if(Yy.mode==='stack'&&t!=='line')return}
 const M=el.getScreenCTM();if(!M)return;
 const dd0=getData(c),allm=Math.max(1e-9,...dd0.V,...(mu&&dd0.S2?dd0.S2.map(Number):[]),...(mu&&dd0.S3?dd0.S3.map(Number):[]));
 drag={c,i,t,s:sx,ph:mu?206:226,inv:M.inverse(),mx0:allm,x0:e.clientX,y0:e.clientY,moved:false,id:e.pointerId};
 try{c.setPointerCapture(e.pointerId)}catch(_){}},true);
fr.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<4)return;drag.moved=true;e.preventDefault();
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inv);
 let v=drag.t==='hbar'?drag.mx0*(p.x-110)/310:drag.mx0*(250-p.y)/drag.ph;const mnLim=/^(pie|donut|funnel|gauge)$/.test(drag.t)?0:-drag.mx0;v=Math.max(mnLim,Math.min(drag.mx0,v));v=+v.toFixed(drag.mx0>=50?0:drag.mx0>=5?1:2);
 const d=getData(drag.c),arr=drag.s===1&&d.S2?d.S2:drag.s===2&&d.S3?d.S3:d.V;arr[drag.i]=v;window.__sfDrag={c:drag.c,mx:drag.mx0};put(drag.c,d);fill()});
const end=e=>{if(!drag||(e&&e.pointerId!==drag.id))return;const m=drag.moved,c=drag.c;drag=null;window.__sfDrag=null;if(m){sfChartDraw(c);fill();flush();st('Height changed: '+vs(getData(c))[S.i]+' (graph rescales to the biggest value)')}};
fr.addEventListener('pointerup',end);fr.addEventListener('pointercancel',end);
/* ---- portion controls ---- */
const cur=()=>{const c=S.c;if(!c||!c.isConnected)return null;const d=getData(c);return S.i>=0&&S.i<d.V.length?{c,d,i:S.i}:null};
E.s10lab.oninput=()=>{const x=cur();if(!x)return;x.d.L[x.i]=(E.s10lab.value.replace(/\|/g,'/').trim()||'Item');put(x.c,x.d);fill(E.s10lab)};
E.s10v.oninput=()=>{const x=cur();if(!x)return;const v=parseFloat(E.s10v.value);if(!isFinite(v)||(/^(pie|donut|funnel|gauge)$/.test(x.c.dataset.ct)&&v<0))return;vs(x.d)[x.i]=v;put(x.c,x.d);fill(E.s10v)};
E.s10vr.oninput=()=>{const x=cur();if(!x)return;vs(x.d)[x.i]=parseFloat(E.s10vr.value);put(x.c,x.d);fill(E.s10vr);E.s10v.value=vs(x.d)[x.i]};
const mult=c=>ns(c)>1&&/^(bar|line|area)$/.test(c.dataset.ct);
const setSC=(c,k,v)=>{const a=scol(c);a[k]=v;const j=a.join('|');j.replace(/\|/g,'')?c.dataset.sc=j:c.removeAttribute('data-sc');sfChartDraw(c);hl();later()};
E.s10col.oninput=()=>{const x=cur();if(!x)return;if(mult(x.c)){setSC(x.c,S.s,E.s10col.value);fill(E.s10col);return}x.d.C[x.i]=E.s10col.value;put(x.c,x.d);fill(E.s10col)};
q('#s10ac').onclick=()=>{const x=cur();if(!x)return;if(mult(x.c)){setSC(x.c,S.s,'');fill();return}x.d.C[x.i]='';put(x.c,x.d);fill()};
E.s10w.oninput=()=>{const x=cur();if(!x)return;x.d.W[x.i]=E.s10w.value;put(x.c,x.d);fill(E.s10w)};
q('#s10aw').onclick=()=>{const x=cur();if(!x)return;x.d.W[x.i]='';put(x.c,x.d);fill()};
const pick=dl=>{const c=S.c;if(!c)return;const n=getData(c).V.length;S.i=((S.i<0?(dl>0?-1:0):S.i)+dl+n)%n;fill()};
q('#s10pp').onclick=()=>pick(-1);q('#s10pn').onclick=()=>pick(1);
const mv=dl=>{const x=cur();if(!x)return;const j=x.i+dl,n=x.d.V.length;if(j<0||j>=n)return;KS(x.d).forEach(k=>{const a=x.d[k];[a[x.i],a[j]]=[a[j],a[x.i]]});S.i=j;put(x.c,x.d);fill()};
q('#s10mp').onclick=()=>mv(-1);q('#s10mn').onclick=()=>mv(1);
q('#s10ad').onclick=()=>{const x=cur();if(!x)return;if(x.d.V.length>=12)return st('A graph can have up to 12 portions');KS(x.d).forEach(k=>x.d[k].splice(x.i+1,0,k==='L'?'New':(k==='V'||k==='S2'||k==='S3')?x.d[k][x.i]:''));S.i=x.i+1;put(x.c,x.d);fill();st('Portion added: change its label and value in the panel')};
q('#s10dl').onclick=()=>{const x=cur();if(!x)return;if(x.d.V.length<=2)return st('A graph needs at least two portions');KS(x.d).forEach(k=>x.d[k].splice(x.i,1));S.i=Math.min(x.i,x.d.V.length-1);put(x.c,x.d);fill()};
/* ---- whole graph ---- */
const on=(el,f)=>{el.oninput=f};
E.s10ty.onchange=()=>{const c=S.c;if(!c)return;const o=c.dataset.ct,t=E.s10ty.value;if(fam(o)!==fam(t))c.removeAttribute('data-pw');c.dataset.ct=t;sfChartDraw(c);fill();hl();later()};
const sz=()=>{const c=S.c;if(!c)return;const b=box(c),w=+E.s10bw.value,h=+E.s10bh.value;if(w>=40)b.style.width=Math.min(960,w)+'px';if(h>=30)b.style.height=Math.min(540,h)+'px';if(b!==c){c.style.width='100%';c.style.height='100%'}else{b.style.flex='none'}
 try{hpos()}catch(_){}hl();later()};
on(E.s10bw,sz);on(E.s10bh,sz);
on(E.s10gbw,()=>{const c=S.c;if(!c)return;const d=getData(c);d.W=d.W.map(()=>'');c.removeAttribute('data-pw');setY(c,'bw',+E.s10gbw.value);fill(E.s10gbw)});
on(E.s10grd,()=>{const c=S.c;if(c){setY(c,'rd',+E.s10grd.value);fill(E.s10grd)}});
on(E.s10ghl,()=>{const c=S.c;if(c){setY(c,'hole',+E.s10ghl.value);fill(E.s10ghl)}});
on(E.s10glw,()=>{const c=S.c;if(c){setY(c,'lw',+E.s10glw.value);fill(E.s10glw)}});
on(E.s10gdr,()=>{const c=S.c;if(c){c.removeAttribute('data-pw');setY(c,'dr',+E.s10gdr.value);fill(E.s10gdr)}});
on(E.s10gfs,()=>{const c=S.c;if(c){const v=+E.s10gfs.value/100;setY(c,'fs',Math.abs(v-1)<.01?null:v);fill(E.s10gfs)}});
on(E.s10gtc,()=>{const c=S.c;if(c){c.style.color=E.s10gtc.value;later();fill(E.s10gtc)}});
on(E.s10gbg,()=>{const c=S.c;if(c){c.style.background=E.s10gbg.value;c.style.boxSizing='border-box';c.style.padding='8px';c.style.borderRadius='12px';later();fill(E.s10gbg)}});
q('#s10gbn').onclick=()=>{const c=S.c;if(!c)return;['background','padding','boxSizing','borderRadius'].forEach(p=>c.style[p]='');later();fill()};
q('#s10rc').onclick=()=>{const c=S.c;if(!c)return;c.removeAttribute('data-c');sfChartDraw(c);fill();later();st('Colours reset to the theme')};
q('#s10rs').onclick=()=>{const c=S.c;if(!c)return;['y','pw'].forEach(k=>c.removeAttribute('data-'+k));['color','background','padding','boxSizing','borderRadius'].forEach(p=>c.style[p]='');sfChartDraw(c);fill();later();st('Graph style reset')};
q('#s10gd').onclick=()=>{const c=S.c;if(!c)return;const g=[...document.querySelectorAll('#t2 button')].find(b=>b.textContent.trim()==='Graph data…');if(!g)return;if(typeof sel!=='undefined'&&sel)sel.classList.remove('sel');sel=c;c.classList.add('sel');g.click()};
/* drag the panel by its header */
let pd=null;q('#s10hd').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=P.getBoundingClientRect();pd={x:e.clientX-r.left,y:e.clientY-r.top};e.currentTarget.setPointerCapture(e.pointerId)});
q('#s10hd').addEventListener('pointermove',e=>{if(!pd)return;P.style.transform='none';P.style.bottom='auto';P.style.left=Math.min(Math.max(0,e.clientX-pd.x),innerWidth-60)+'px';P.style.top=Math.min(Math.max(0,e.clientY-pd.y),innerHeight-40)+'px'});
q('#s10hd').addEventListener('pointerup',()=>{pd=null});
/* the editor follows the slide: close it when the graph is gone (slide change, undo) */
new MutationObserver(()=>{if(!P.hidden&&(!S.c||!S.c.isConnected))close()}).observe(fr,{childList:true,subtree:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!P.hidden&&!document.querySelector('dialog[open]')&&!(e.target.closest&&e.target.closest('#sf10p input[type=text]')))close()});
/* quick button next to 📊 Graph data */
const tl=q('#tools'),gdq=q('#gdq');
if(tl&&gdq&&!q('#gsq')){const b=document.createElement('button');b.className='btn';b.id='gsq';b.textContent='🎛 Edit graph';b.title='Edit one bar, slice or dot, or the whole graph: size, colours, width, text';b.hidden=gdq.hidden;
 b.onmousedown=e=>e.preventDefault();
 b.onclick=()=>{const s=(typeof sel!=='undefined'&&sel&&sel.isConnected)?sel:null,c=(s&&(s.closest('.chart')||(s.querySelector&&s.querySelector('.chart'))))||fr.querySelector('.slide .chart');if(!c)return st('This slide has no graph yet');open(c,-1,'g')};
 gdq.after(b);new MutationObserver(()=>{b.hidden=!fr.querySelector('.chart')}).observe(fr,{childList:true,subtree:true});b.hidden=!fr.querySelector('.chart')}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Edit any part of a graph</h4><table><tr><td>Tap a bar, slice or dot</td><td>Opens the editor for that part: label, value (with slider), colour, width / thickness / pull-out, move, add, delete. Use ‹ Pick › when a part is too small to tap</td></tr><tr><td>Drag a bar or a line dot up or down</td><td>Changes its height directly (hbar: drag sideways)</td></tr><tr><td>🎛 Edit graph → Whole graph</td><td>Type, width and height in pixels, bar width, corners, donut hole, line and dot size, text size and colour, background, reset</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 10',err)}})();
;
/* JS#136 (L20260-20367) */
(()=>{try{
if(window.__sfCh11)return;window.__sfCh11=1;
const q=s=>document.querySelector(s),fr=q('#frame'),st=m=>{const s=q('#stat');if(s)s.textContent=m};
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const DEFC=['var(--ac)','var(--ac2)','#f59e0b'],r1=v=>Math.round(v*10)/10;
const nums=(s,n)=>{const a=(s||'').split('|');return Array.from({length:n},(_,k)=>{const v=parseFloat(a[k]);return isFinite(v)?v:0})};
const fmt=v=>{v=+v;return Math.abs(v)>=100||Number.isInteger(v)?String(Math.round(v*10)/10):String(Math.round(v*100)/100)};
const MULTI=/^(bar|line|area|combo)$/;
const isMulti=c=>c&&c.dataset&&c.dataset.s2!=null&&MULTI.test(c.dataset.ct);
function multi(c){
 const t=c.dataset.ct,L=(c.dataset.l||'').split('|'),V1=(c.dataset.v||'').split('|').map(Number),n=V1.length;
 const SV=[V1.map(v=>isFinite(v)?v:0),nums(c.dataset.s2,n)];if(c.dataset.s3!=null)SV.push(nums(c.dataset.s3,n));
 const S=SV.length,Y=rj(c.dataset.y)||{},X=rj(c.dataset.x),pw=(c.dataset.pw||'').split('|');
 const stack=Y.mode==='stack'&&(t==='bar'||t==='area'),FS=+Y.fs||1,fz=z=>Math.round(z*FS*10)/10;
 const SN=(c.dataset.sn||'').split('|'),SC=(c.dataset.sc||'').split('|');
 const nm=s=>(SN[s]||'').trim()||('Series '+(s+1)),col=s=>SC[s]||DEFC[s];
 const pre=(X&&X.p)||'',suf=(X&&X.s)||'',showV=!X||X.v!==0,F=v=>pre+fmt(v)+suf;
 const W=480,Hh=280,pl=t==='bar'?14:30,BASE=250,PH=206,g0=window.__sfDrag;
 const tot=i=>SV.reduce((a,s)=>a+s[i],0);
 let mx=stack?Math.max(1e-9,...L.map((_,i)=>tot(i))):Math.max(1e-9,...SV.map(s=>Math.max(...s)));
 if(g0&&g0.c===c&&g0.mx>0)mx=g0.mx;
 const y=v=>BASE-PH*v/mx;
 const tx=(x,yy,s,a,z,x2)=>`<text x="${r1(x)}" y="${r1(yy)}" text-anchor="${a||'middle'}" style="fill:currentColor;font:${fz(z||13)}px system-ui;${x2||''}">${esc(s)}</text>`;
 const pwv=i=>{const v=pw[i];return v===''||v==null||!isFinite(+v)?null:+v};
 let g='';
 if(X&&X.g)for(let k=1;k<=4;k++){const yy=y(mx*k/4);g+=`<line x1="10" x2="470" y1="${r1(yy)}" y2="${r1(yy)}" style="stroke:currentColor;opacity:.14;stroke-dasharray:4 4"/>`}
 g+=`<line x1="10" x2="470" y1="${BASE}" y2="${BASE}" style="stroke:currentColor;opacity:.4"/>`;
 let lx=12;SV.forEach((_,s)=>{g+=`<rect x="${lx}" y="6" width="11" height="11" rx="3" style="fill:${col(s)}"/>`+tx(lx+16,16,nm(s),'start',12);lx+=16+nm(s).length*6.6*FS+16});
 if(t==='bar'){const bw=(W-2*pl)/n,rdv=Y.rd!=null?+Y.rd:4;
  L.forEach((lab,i)=>{const w=pwv(i),fw=Math.min(1,Math.max(.1,(w!=null?w:(Y.bw!=null?+Y.bw:70))/100)),gw=bw*fw,x0=pl+i*bw+(bw-gw)/2;
   if(stack){let cum=0;SV.forEach((s,k)=>{const v=s[i],y1=y(cum+v),h=y(cum)-y1;cum+=v;if(h<=0)return;
     g+=`<rect data-pi="${i}" data-ps="${k}" x="${r1(x0)}" y="${r1(y1)}" width="${r1(gw)}" height="${r1(h)}" rx="${k===S-1?Math.min(rdv,gw/2):0}" style="fill:${col(k)}"/>`;
     if(showV&&h>fz(15))g+=tx(x0+gw/2,y1+h/2+4,F(v),'middle',11,'font-weight:700;fill:#fff;paint-order:stroke;stroke:#0005;stroke-width:2px')})}
   else{const bd=gw/S;SV.forEach((s,k)=>{const v=s[i],y1=y(v),h=Math.max(0,BASE-y1),x=x0+k*bd;
     g+=`<rect data-pi="${i}" data-ps="${k}" x="${r1(x+bd*.04)}" y="${r1(y1)}" width="${r1(bd*.92)}" height="${r1(h)}" rx="${r1(Math.min(rdv,bd*.46))}" style="fill:${col(k)}"/>`;
     if(showV&&n*S<=24)g+=tx(x+bd/2,y1-5,F(v),'middle',S>2||n>6?10:12,'font-weight:700')})}
   g+=tx(pl+i*bw+bw/2,Hh-10,lab,'middle',n>8?11:13)})}
 else{const dx=(W-2*pl)/Math.max(n-1,1),X0=i=>pl+i*dx,lw=Y.lw!=null?+Y.lw:3.5;
  let cum=Array(n).fill(0);const tops=[],bots=[];
  SV.forEach((s,k)=>{const b=stack?cum.slice():Array(n).fill(0),tp=s.map((v,i)=>b[i]+v);tops[k]=tp;bots[k]=b;if(stack)cum=tp});
  if(t==='area')SV.forEach((s,k)=>{const f=tops[k].map((v,i)=>r1(X0(i))+','+r1(y(v))),bk=bots[k].map((v,i)=>r1(X0(i))+','+r1(y(v))).reverse();
    g+=`<polygon points="${f.join(' ')} ${bk.join(' ')}" style="fill:${col(k)};opacity:${stack?.6:.25}"/>`});
  SV.forEach((s,k)=>{g+=`<polyline points="${tops[k].map((v,i)=>r1(X0(i))+','+r1(y(v))).join(' ')}" style="fill:none;stroke:${col(k)};stroke-width:${lw};stroke-linejoin:round"/>`});
  SV.forEach((s,k)=>{tops[k].forEach((v,i)=>{const w=pwv(i),r=w!=null?w:(Y.dr!=null?+Y.dr:5),cx=r1(X0(i)),cy=r1(y(v));
    g+=`<circle data-pi="${i}" data-ps="${k}" cx="${cx}" cy="${cy}" r="${r}" style="fill:${col(k)}"/><circle data-pi="${i}" data-ps="${k}" cx="${cx}" cy="${cy}" r="15" style="fill:#000;fill-opacity:0"/>`;
    if(showV&&!stack&&n*S<=18)g+=tx(X0(i),y(v)-10,F(s[i]),'middle',11,'font-weight:700')})});
  L.forEach((lab,i)=>{g+=tx(X0(i),Hh-10,lab,'middle',n>8?11:13)})}
 const tt=c.dataset.tt||'',tn=c.dataset.tn||'';if(!tt&&!tn)return g;
 const top=tt?30:6,bot=tn?20:4,k=(280-top-bot)/280,txx=(480-480*k)/2;
 return(tt?`<text x="240" y="21" text-anchor="middle" style="fill:currentColor;font:700 17px system-ui">${esc(tt)}</text>`:'')+`<g transform="translate(${txx.toFixed(1)},${top}) scale(${k.toFixed(3)})">${g}</g>`+(tn?`<text x="240" y="275" text-anchor="middle" style="fill:currentColor;opacity:.7;font:12px system-ui">${esc(tn)}</text>`:'')}
window.sfChMultiSvg=multi;
const d0=window.sfChartDraw;
window.sfChartDraw=c=>{if(isMulti(c))c.querySelector('svg').innerHTML=multi(c);else d0(c)};
/* ---- series controls inside the Whole graph tab ---- */
const ch=window.sfCh10,P=q('#sf10p'),rc=q('#s10rc');
if(ch&&P&&rc){
 const w=document.createElement('div');w.id='s11';w.style.cssText='display:grid;gap:7px;border-top:1px solid var(--ul);padding-top:7px';
 w.innerHTML='<div class="r"><label><span>Series</span><select id="s11n" aria-label="How many data series"><option value="1">1 (single)</option><option value="2">2 series</option><option value="3">3 series</option></select></label><label id="s11ml"><span style="min-width:0">Layout</span><select id="s11m" aria-label="Side by side or stacked"><option value="group">Side by side</option><option value="stack">Stacked</option></select></label></div>'
 +[0,1,2].map(k=>'<div class="r s11r" data-k="'+k+'"><label class="g"><span>Name '+(k+1)+'</span><input type="text" maxlength="16" data-n="'+k+'" aria-label="Name of series '+(k+1)+'"></label><label><span style="min-width:0">Colour</span><input type="color" data-c="'+k+'" aria-label="Colour of series '+(k+1)+'"></label></div>').join('')
 +'<details id="s11d"><summary style="cursor:pointer">Edit all series as a table</summary><textarea id="s11ta" rows="5" spellcheck="false" aria-label="All series as a table" style="width:100%;margin-top:6px;background:var(--ui);color:inherit;border:1px solid var(--ul);border-radius:7px;padding:6px;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace"></textarea><div class="r"><button type="button" id="s11ap">Apply table</button><span class="hint">One line per point: Label, then 1–3 numbers. Pasting from Excel works.</span></div></details>';
 rc.parentElement.before(w);
 const C=()=>ch.S.c,ns=c=>c.dataset.s3!=null?3:c.dataset.s2!=null?2:1;
 const pad3=a=>[0,1,2].map(k=>a[k]||'');
 const redraw=c=>{sfChartDraw(c);ch.fill();ch.later()};
 const rY=c=>rj(c.dataset.y)||{};
 const hexOf=(c,k)=>{const el=c.querySelector('[data-ps="'+k+'"]');if(!el)return'#2d5bff';const m=(getComputedStyle(el).fill||'').match(/[\d.]+/g)||[0,0,0];return'#'+m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,'0')).join('')};
 ch.onFill=(c,skip)=>{const n=ns(c),t=c.dataset.ct,Y=rY(c);
  q('#s11n').value=String(n);
  q('#s11ml').classList.toggle('hid',n<2||!(t==='bar'||t==='area'));q('#s11m').value=Y.mode==='stack'?'stack':'group';
  const sn=pad3((c.dataset.sn||'').split('|')),sc=pad3((c.dataset.sc||'').split('|'));
  w.querySelectorAll('.s11r').forEach(r=>{const k=+r.dataset.k;r.classList.toggle('hid',k>=n);const ti=r.querySelector('[data-n]'),ci=r.querySelector('[data-c]');if(document.activeElement!==ti)ti.value=sn[k];if(skip!==ci)ci.value=sc[k]||hexOf(c,k)});
  const ta=q('#s11ta');if(document.activeElement!==ta){const L=(c.dataset.l||'').split('|'),a=[(c.dataset.v||'').split('|'),n>1?(c.dataset.s2||'').split('|'):null,n>2?(c.dataset.s3||'').split('|'):null].filter(Boolean);ta.value=L.map((l,i)=>[l].concat(a.map(x=>x[i]||0)).join(', ')).join('\n')}};
 q('#s11n').onchange=()=>{const c=C();if(!c)return;const n=+q('#s11n').value,V=(c.dataset.v||'').split('|').map(Number);
  if(n>=2&&c.dataset.s2==null)c.dataset.s2=V.map(v=>r1((v||0)*.7)).join('|');
  if(n>=3&&c.dataset.s3==null)c.dataset.s3=V.map(v=>r1((v||0)*.5)).join('|');
  if(n<3)c.removeAttribute('data-s3');if(n<2)c.removeAttribute('data-s2');
  if(n>1&&!MULTI.test(c.dataset.ct)){c.dataset.ct='bar';c.removeAttribute('data-pw')}
  if(ch.S.s>=n)ch.S.s=0;redraw(c);if(n>1)st(n+' series: tap a bar or dot, then pick the series with the 1 / 2 / 3 buttons')};
 q('#s11m').onchange=()=>{const c=C();if(!c)return;const Y=rY(c);if(q('#s11m').value==='stack')Y.mode='stack';else delete Y.mode;Object.keys(Y).length?c.dataset.y=JSON.stringify(Y):c.removeAttribute('data-y');redraw(c)};
 w.addEventListener('input',e=>{const c=C();if(!c)return;const tg=e.target;
  if(tg.dataset&&tg.dataset.n!=null){const a=pad3((c.dataset.sn||'').split('|'));a[+tg.dataset.n]=tg.value.replace(/\|/g,'/').trim();const j=a.join('|');j.replace(/\|/g,'')?c.dataset.sn=j:c.removeAttribute('data-sn');sfChartDraw(c);ch.hl();ch.later()}
  else if(tg.dataset&&tg.dataset.c!=null){const a=pad3((c.dataset.sc||'').split('|'));a[+tg.dataset.c]=tg.value;c.dataset.sc=a.join('|');sfChartDraw(c);ch.hl();ch.later()}});
 q('#s11ap').onclick=()=>{const c=C();if(!c)return;const rows=[];
  q('#s11ta').value.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l)return;const p=l.includes('\t')?l.split('\t'):l.includes(';')&&!l.includes(',')?l.split(';'):l.split(',');if(p.length<2)return;
   const lab=p[0].trim().replace(/\|/g,'/').slice(0,24),v=p.slice(1,4).map(x=>{const f=parseFloat(String(x).replace(/[^0-9.\-]/g,''));return isFinite(f)&&f>=0?f:0});if(lab)rows.push([lab,v])});
  if(rows.length<2)return st('Need at least two lines, like  Q1, 10, 7');
  const R=rows.slice(0,12),k=Math.max(...R.map(r=>r[1].length));
  c.dataset.l=R.map(r=>r[0]).join('|');c.dataset.v=R.map(r=>r[1][0]).join('|');
  if(k>=2)c.dataset.s2=R.map(r=>r[1][1]||0).join('|');else c.removeAttribute('data-s2');
  if(k>=3)c.dataset.s3=R.map(r=>r[1][2]||0).join('|');else c.removeAttribute('data-s3');
  c.removeAttribute('data-c');c.removeAttribute('data-pw');
  if(k>=2&&!MULTI.test(c.dataset.ct))c.dataset.ct='bar';
  if(ch.S.i>=R.length)ch.S.i=R.length-1;if(ch.S.s>=k)ch.S.s=0;redraw(c);st('Table applied: '+R.length+' points, '+k+' series')};
}
/* ---- insert buttons ---- */
const add=(t,L,V,V2,sn)=>{const h=sfChart(t,L,V,'width:100%;height:100%').replace('class="chart"','class="chart" data-s2="'+V2.join('|')+'" data-sn="'+esc(sn)+'"');
 addfx('<div class="fx" style="left:170px;top:110px;width:600px;height:320px">'+h+'</div>');
 const c=[...fr.querySelectorAll('.slide .fx .chart')].pop();if(c){sfChartDraw(c);commit()}};
const ab=q('#abr');
if(ab&&!q('#acmp')){const mk=(id,label,f)=>{const b=document.createElement('button');b.className='btn';b.id=id;b.textContent=label;b.onclick=f;return b};
 const b1=mk('acmp','+ Compare bars',()=>{add('bar',['Q1','Q2','Q3','Q4'],[20,35,50,70],[14,28,36,52],'This year|Last year');st('2-series bars added: 🎛 Edit graph → Whole graph changes series, layout, names and colours')});
 const b2=mk('acml','+ Compare lines',()=>{add('line',['Jan','Feb','Mar','Apr','May','Jun'],[20,35,30,55,48,70],[12,22,28,34,40,46],'Actual|Target');st('2-series lines added: 🎛 Edit graph → Whole graph changes series, names and colours')});
 const anchor=q('#ahbar')||ab;anchor.after(b1);b1.after(b2)}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graphs with several series</h4><table><tr><td>+ Compare bars / + Compare lines</td><td>Adds a graph with two data series, a legend, and one colour per series</td></tr><tr><td>🎛 Edit graph → Whole graph → Series</td><td>Choose 1, 2 or 3 series, side by side or stacked, name and colour each series, or paste a whole table. Works for columns, lines and areas</td></tr><tr><td>Tap a bar or dot, then 1 / 2 / 3</td><td>Edits that series’ value for that point; drag it to change its height</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 11',err)}})();
;
/* JS#137 (L20370-20401) */
(()=>{try{
if(window.__sfCh12)return;window.__sfCh12=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc');if(!ch||!rc)return;
const toast=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
const PROPS=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-linejoin','opacity','font-size','font-family','font-weight','text-anchor','paint-order'];
const rgb=c=>{const m=String(c).match(/[\d.]+/g)||[0,0,0];return m.slice(0,3).map(Number)};
const lum=c=>{const[r,g,b]=rgb(c);return(.299*r+.587*g+.114*b)/255};
const opaque=c=>{const m=String(c).match(/[\d.]+/g);return m&&!(m.length>3&&+m[3]===0)&&c!=='transparent'};
/* build a standalone SVG: every CSS variable and currentColor is replaced by the real colour */
function build(c,solid){
 const src=c.querySelector('svg'),cl=src.cloneNode(true),a=[src,...src.querySelectorAll('*')],b=[cl,...cl.querySelectorAll('*')];
 const tc=getComputedStyle(c).color;
 a.forEach((el,i)=>{if(el===src)return;const cs=getComputedStyle(el),t=b[i];let st='';PROPS.forEach(p=>{let v=cs.getPropertyValue(p);if(v!==''&&v!=null)st+=p+':'+v+';'});t.setAttribute('style',st);t.removeAttribute('data-pi');t.removeAttribute('data-ps')});
 cl.querySelectorAll('circle[style*="fill-opacity:0;"]').forEach(x=>{if(x.getAttribute('r')==='15')x.remove()});
 let bg='';if(solid){let col=getComputedStyle(c).backgroundColor;if(!opaque(col)){const sl=c.closest('.slide');col=sl?getComputedStyle(sl).backgroundColor:'';if(!opaque(col))col=lum(tc)>.5?'#0b1220':'#ffffff'}bg=`<rect width="${(src.getAttribute('viewBox')||'0 0 480 280').split(/\s+/)[2]||480}" height="280" fill="${col}"/>`}
 cl.setAttribute('xmlns','http://www.w3.org/2000/svg');const vb=(src.getAttribute('viewBox')||'0 0 480 280').split(/\s+/).map(Number),VW=vb[2]||480;cl.setAttribute('viewBox',vb.join(' '));cl.setAttribute('width',String(VW*3));cl.setAttribute('height','840');cl.removeAttribute('class');cl.setAttribute('style','');
 return '<?xml version="1.0" encoding="UTF-8"?>'+cl.outerHTML.replace(/^(<svg[^>]*>)/,'$1'+bg)}
const name=c=>((c.dataset.tt||c.dataset.ct||'graph').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'graph').slice(0,40);
const save=(blob,fn)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)};
function png(c){return new Promise((ok,no)=>{const s=build(c,true),im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=im.naturalWidth||1440;k.height=840;k.getContext('2d').drawImage(im,0,0,k.width,840);k.toBlob(b=>b?ok(b):no(new Error('Could not make the picture')),'image/png')};im.onerror=()=>no(new Error('Could not draw the graph'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
const row=document.createElement('div');row.className='r';row.id='s12';
row.innerHTML='<b style="font-size:12.5px">Export</b><button type="button" id="s12p" title="Save this graph as a PNG picture">⬇ PNG</button><button type="button" id="s12s" title="Save this graph as an SVG (sharp at any size, opens in Word, Illustrator, Inkscape…)">⬇ SVG</button><button type="button" id="s12c" title="Copy this graph as a picture, ready to paste">⧉ Copy image</button><span class="hint">Colours are exactly as on the slide</span>';
rc.parentElement.after(row);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
q('#s12p').onclick=async()=>{const c=cur();if(!c)return;try{save(await png(c),name(c)+'.png');toast('PNG saved: '+name(c)+'.png')}catch(e){toast('Export failed: '+e.message)}};
q('#s12s').onclick=()=>{const c=cur();if(!c)return;try{save(new Blob([build(c,false)],{type:'image/svg+xml'}),name(c)+'.svg');toast('SVG saved: '+name(c)+'.svg')}catch(e){toast('Export failed: '+e.message)}};
q('#s12c').onclick=async()=>{const c=cur();if(!c)return;try{if(!navigator.clipboard||!window.ClipboardItem)throw new Error('this browser cannot copy pictures, use ⬇ PNG instead');const b=await png(c);await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Graph copied: paste it into a document, chat or email')}catch(e){toast('Copy failed: '+(e.message||e)+'. Use ⬇ PNG instead.')}};
window.sfChartExport={svg:c=>build(c,false),png};
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Export a graph</h4><table><tr><td>🎛 Edit graph → Whole graph → Export</td><td>⬇ PNG (high resolution, solid background), ⬇ SVG (sharp at any size) or ⧉ Copy image, for any single graph</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 12',err)}})();
;
/* JS#138 (L20405-20448) */
(()=>{try{
if(window.__sfCh13)return;window.__sfCh13=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc'),fr=q('#frame');
const st=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
/* the animation only exists in Present mode, the standalone web export and the editor preview, never while editing */
const R=['#pres','#v','#frame.sfprev'],S=(...a)=>R.map(r=>r+' '+a.join(' ')).join(',');
let css='@keyframes sfgy{from{scale:1 0;opacity:.25}}@keyframes sfgx{from{scale:0 1;opacity:.25}}@keyframes sfwipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@keyframes sfpop{from{scale:.15;rotate:-70deg;opacity:0}}@keyframes sffd{from{opacity:0}}@keyframes sfdot{from{scale:0;opacity:0}}\n';
css+=R.map(r=>r+' .chart[data-cs="fast"]').join(',')+'{--cs:.45s;--ct:.3s}'+R.map(r=>r+' .chart[data-cs="slow"]').join(',')+'{--cs:1.6s;--ct:1.1s}'+R.map(r=>r+' .chart').join(',')+'{--cs:.9s;--ct:.6s}\n';
const G='[data-ca="grow"]',E='cubic-bezier(.2,.8,.2,1)';
css+=S('.chart'+G+'[data-ct="bar"] rect[data-pi]')+'{transform-box:fill-box;transform-origin:50% 100%;animation:sfgy var(--cs) '+E+' both}\n';
css+=S('.chart'+G+'[data-ct="hbar"] rect[data-pi]')+'{transform-box:fill-box;transform-origin:0 50%;animation:sfgx var(--cs) '+E+' both}\n';
css+=S('.chart'+G+'[data-ct="line"] svg','.chart'+G+'[data-ct="area"] svg')+'{animation:sfwipe calc(var(--cs) * 1.3) ease-out both}\n';
css+=S('.chart'+G+'[data-ct="line"] circle[data-pi]','.chart'+G+'[data-ct="area"] circle[data-pi]')+'{transform-box:fill-box;transform-origin:center;animation:sfdot .35s ease-out both}\n';
css+=S('.chart'+G+'[data-ct="pie"] [data-pi]','.chart'+G+'[data-ct="donut"] [data-pi]')+'{transform-box:view-box;transform-origin:125px 140px;animation:sfpop var(--cs) '+E+' both}\n';
css+=S('.chart'+G+'[data-ct="pie"] rect[data-pi]','.chart'+G+'[data-ct="donut"] rect[data-pi]')+'{transform-box:fill-box;transform-origin:center;animation-name:sffd}\n';
css+=S('.chart'+G+' text')+'{animation:sffd var(--ct) ease-out both;animation-delay:var(--cs)}\n';
css+=S('.chart[data-ca="fade"] svg')+'{animation:sffd var(--cs) ease-out both}\n';
for(let i=0;i<12;i++){const d=(i*.07).toFixed(2)+'s';css+=S('.chart'+G+' [data-pi="'+i+'"]')+'{animation-delay:'+d+'}\n'}
css+=S('.chart'+G+'[data-ct="line"] svg','.chart'+G+'[data-ct="area"] svg','.chart'+G+' text')+'{animation-delay:0s}\n'+S('.chart'+G+' text')+'{animation-delay:var(--cs)}\n';
css+='@media(prefers-reduced-motion:reduce){'+S('.chart *','.chart')+'{animation:none!important}}';
let st13=q('#sf-charts13-css');if(!st13){st13=document.createElement('style');st13.id='sf-charts13-css';document.head.appendChild(st13)}
st13.textContent=css;
if(!ch||!rc)return;
/* ---- controls in Whole graph tab ---- */
const row=document.createElement('div');row.className='r';row.id='s13';
row.innerHTML='<b style="font-size:12.5px">Animate</b><select id="s13a" aria-label="Animation when presenting"><option value="">None</option><option value="grow">Grow / draw in</option><option value="fade">Fade in</option></select><select id="s13s" aria-label="Animation speed"><option value="fast">Fast</option><option value="" selected>Normal</option><option value="slow">Slow</option></select><button type="button" id="s13p" title="Play the animation here">▶ Preview</button><button type="button" id="s13d" title="Use this animation and speed on every graph in the deck">All graphs</button>';
(q('#s12')||rc.parentElement).after(row);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const setA=(c,a,s)=>{a?c.dataset.ca=a:c.removeAttribute('data-ca');s?c.dataset.cs=s:c.removeAttribute('data-cs')};
const prev=ch.onFill;ch.onFill=(c,k)=>{if(prev)prev(c,k);q('#s13a').value=c.dataset.ca||'';q('#s13s').value=c.dataset.cs||''};
q('#s13a').onchange=q('#s13s').onchange=()=>{const c=cur();if(!c)return;setA(c,q('#s13a').value,q('#s13s').value);ch.later();if(c.dataset.ca)preview()};
let tm=0;function preview(){fr.classList.remove('sfprev');void fr.offsetWidth;fr.classList.add('sfprev');clearTimeout(tm);tm=setTimeout(()=>fr.classList.remove('sfprev'),4500)}
q('#s13p').onclick=()=>{const c=cur();if(!c)return;if(!c.dataset.ca){q('#s13a').value='grow';setA(c,'grow',q('#s13s').value);ch.later()}preview()};
q('#s13d').onclick=()=>{const c=cur();if(!c)return;const a=q('#s13a').value,s=q('#s13s').value;let n=0;
 fr.querySelectorAll('.chart').forEach(x=>{setA(x,a,s)});
 try{commit()}catch(e){}
 deck.slides.forEach((sl,i)=>{if(i===cur_())return;if(typeof sl.h!=='string'||sl.h.indexOf('class="chart"')<0)return;const t=document.createElement('template');t.innerHTML=sl.h;t.content.querySelectorAll('.chart').forEach(x=>{setA(x,a,s);n++});sl.h=t.innerHTML});
 n+=fr.querySelectorAll('.chart').length;try{side();save()}catch(e){}
 st((a?'Animation “'+(a==='grow'?'grow / draw in':'fade in')+'” set':'Animation removed')+' on '+n+' graph'+(n===1?'':'s')+' in the deck')};
const cur_=()=>{try{return cur0()}catch(e){return window.cur}};
function cur0(){return Function('return cur')()}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graph animation</h4><table><tr><td>🎛 Edit graph → Whole graph → Animate</td><td>Bars grow, lines draw in, slices pop in, or the graph fades in when you present (also in the web export). ▶ Preview plays it in the editor; “All graphs” applies the choice to the whole deck</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 13',err)}})();
;
/* JS#139 (L20451-20482) */
(()=>{try{
if(window.__sfCh14)return;window.__sfCh14=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc'),fr=q('#frame');if(!ch||!rc)return;
const st=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
const PALS={vivid:['#2563eb','#f59e0b','#10b981','#ef4444','#8b5cf6','#ec4899','#14b8a6','#eab308','#3b82f6','#f97316','#64748b','#84cc16'],pastel:['#93c5fd','#fcd34d','#86efac','#fca5a5','#c4b5fd','#f9a8d4','#99f6e4','#fde68a','#bfdbfe','#fdba74','#cbd5e1','#d9f99d'],warm:['#b91c1c','#ea580c','#f59e0b','#facc15','#be123c','#fb7185','#c2410c','#fbbf24','#9a3412','#fdba74','#e11d48','#a16207'],cool:['#1d4ed8','#0891b2','#0d9488','#6366f1','#0ea5e9','#2dd4bf','#4338ca','#14b8a6','#3b82f6','#22d3ee','#7c3aed','#38bdf8'],earth:['#78350f','#65a30d','#b45309','#4d7c0f','#a16207','#92400e','#3f6212','#ca8a04','#713f12','#84cc16','#854d0e','#a3a380'],neon:['#00f5d4','#f15bb5','#fee440','#9b5de5','#00bbf9','#ff6b35','#39ff14','#ff1744','#00e5ff','#c6ff00','#ff4081','#7c4dff'],mono:null,theme:[]};
const accent=()=>{const e=document.createElement('i');e.style.cssText='position:absolute;visibility:hidden;color:var(--ac)';fr.appendChild(e);const m=(getComputedStyle(e).color.match(/[\d.]+/g)||[45,91,255]).slice(0,3).map(Number);e.remove();return m};
const mono=n=>{const k=accent();return Array.from({length:n},(_,i)=>{const t=n<2?0:i/(n-1)*.62;return'#'+k.map(v=>Math.round(v+(255-v)*t).toString(16).padStart(2,'0')).join('')})};
const pal=name=>name==='mono'?mono(12):PALS[name];
const row=document.createElement('div');row.className='r';row.id='s14';
row.innerHTML='<b style="font-size:12.5px">Colour theme</b><select id="s14p" aria-label="Colour theme for graphs"><option value="">Pick a theme…</option><option value="theme">Slide theme colours</option><option value="vivid">Vivid</option><option value="pastel">Pastel</option><option value="warm">Warm</option><option value="cool">Cool</option><option value="earth">Earth</option><option value="neon">Neon</option><option value="mono">One colour, shades</option></select><label style="display:flex;gap:5px;align-items:center" title="Bar, line and area graphs normally use one colour; tick to give every bar its own colour"><input type="checkbox" id="s14e">Bar per colour</label><button type="button" id="s14t">This graph</button><button type="button" id="s14a">All graphs</button>';
(q('#s13')||q('#s12')||rc.parentElement).after(row);
const MULTI=/^(bar|line|area)$/;
function apply(c,P,each){const n=(c.dataset.v||'').split('|').length,t=c.dataset.ct,multi=c.dataset.s2!=null&&MULTI.test(t);
 if(!P.length){c.removeAttribute('data-c');c.removeAttribute('data-sc');return}
 if(multi){c.dataset.sc=[0,1,2].map(k=>P[k]).join('|');c.removeAttribute('data-c')}
 else if(t==='pie'||t==='donut'||each)c.dataset.c=Array.from({length:n},(_,i)=>P[i%P.length]).join('|');
 else c.dataset.c=Array(n).fill(P[0]).join('|');
 }
const draw=c=>{try{sfChartDraw(c)}catch(e){console.warn(e)}};
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
function P_(){const v=q('#s14p').value;if(!v){st('Pick a colour theme first');return null}return pal(v)}
q('#s14t').onclick=()=>{const c=cur();if(!c)return;const P=P_();if(!P)return;apply(c,P,q('#s14e').checked);draw(c);ch.fill();ch.later();st('Graph colours set')};
q('#s14a').onclick=()=>{const P=P_();if(!P)return;const each=q('#s14e').checked;let n=0;
 fr.querySelectorAll('.chart').forEach(c=>{apply(c,P,each);draw(c);n++});
 try{commit()}catch(e){}
 const ci=Function('return cur')();
 deck.slides.forEach((sl,i)=>{if(i===ci||typeof sl.h!=='string'||sl.h.indexOf('class="chart"')<0)return;const t=document.createElement('template');t.innerHTML=sl.h;t.content.querySelectorAll('.chart').forEach(c=>{apply(c,P,each);draw(c);n++});sl.h=t.innerHTML});
 try{side();save()}catch(e){}ch.fill();st('Colour theme applied to '+n+' graph'+(n===1?'':'s')+' in the deck. Undo with “Slide theme colours”.')};
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graph colour themes</h4><table><tr><td>🎛 Edit graph → Whole graph → Colour theme</td><td>Pick Vivid, Pastel, Warm, Cool, Earth, Neon, one-colour shades, or back to the slide theme. “This graph” or “All graphs” (the whole deck). Pie / donut slices and multi-series graphs get a colour each; tick “Bar per colour” to colour every bar</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 14',err)}})();
;
/* JS#140 (L20485-20547) */
(()=>{try{
if(window.__sfCh15)return;window.__sfCh15=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc');if(!ch||!rc)return;
const st=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const r1=v=>Math.round(v*10)/10;
const AX=/^(bar|hbar|line|area)$/;
const Z=c=>rj(c.dataset.z)||{};
const nv=s=>(s||'').split('|').map(x=>{const v=parseFloat(x);return isFinite(v)&&v>0?v:0});
/* all value series of a graph, and its natural scale maximum (same rules as the renderers) */
function series(c){const a=[nv(c.dataset.v)];if(c.dataset.s2!=null&&/^(bar|line|area)$/.test(c.dataset.ct)){a.push(nv(c.dataset.s2));if(c.dataset.s3!=null)a.push(nv(c.dataset.s3))}return a}
function geo(c){const t=c.dataset.ct,S=series(c),multi=S.length>1,Y=rj(c.dataset.y)||{},stack=multi&&Y.mode==='stack'&&(t==='bar'||t==='area'),n=S[0].length;
 const tots=Array.from({length:n},(_,i)=>S.reduce((a,s)=>a+s[i],0)),nat=stack?Math.max(1e-9,...tots):Math.max(1e-9,...S.flat());
 const all=stack?tots:S.flat(),avg=all.reduce((a,b)=>a+b,0)/(all.length||1);
 return{t,multi,nat,avg,PH:multi?206:226}}
function fmtN(v,z){let d=z.dec;const o=d!=null?{minimumFractionDigits:d,maximumFractionDigits:d}:{maximumFractionDigits:2};return z.th?v.toLocaleString('en-US',o):(d!=null?v.toFixed(d):String(Math.round(v*100)/100))}
function post(c){const z=Z(c);if(!Object.keys(z).length)return;const t=c.dataset.ct,svg=c.querySelector('svg');if(!svg)return;
 const grp=svg.querySelector(':scope > g[transform]')||svg;
 /* number format on value labels (bold texts) */
 if((z.th||z.dec!=null)&&t!=='pie'&&t!=='donut')svg.querySelectorAll('text').forEach(x=>{const s=x.getAttribute('style')||'';if(!/font-weight:\s*(700|800)/.test(s))return;const m=x.textContent.match(/^(\D*?)(-?\d[\d,]*\.?\d*)(.*)$/);if(!m)return;const v=parseFloat(m[2].replace(/,/g,''));if(!isFinite(v))return;x.textContent=m[1]+fmtN(v,z)+m[3]});
 /* highlight one portion */
 if(z.hi!=null)svg.querySelectorAll('[data-pi]').forEach(x=>{if(+x.getAttribute('data-pi')!==+z.hi)x.style.opacity='.28'});
 if(!AX.test(t))return;
 const g=geo(c),X=rj(c.dataset.x)||{},pre=(X.p||''),suf=(X.s||''),F=v=>pre+fmtN(v,z)+suf;
 let mx=g.nat;const D=window.__sfDrag;if(D&&D.c===c&&D.mx>0)mx=D.mx;else if(z.tg>mx)mx=z.tg*1.08;
 const H=t==='hbar',pos=v=>H?110+310*v/mx:250-g.PH*v/mx;let o='';
 if(z.ax&&!H){for(let k=0;k<=4;k++){const v=mx*k/4,y=pos(v);o+=`<text x="3" y="${r1(y-3)}" text-anchor="start" style="fill:currentColor;font:9px system-ui;opacity:.55">${esc(pre+fmtN(v,{th:z.th,dec:z.dec!=null?z.dec:(mx<10?1:0)})+suf)}</text>`}}
 if(z.ax&&H){for(let k=1;k<=4;k++){const v=mx*k/4,x=pos(v);o+=`<text x="${r1(x)}" y="276" text-anchor="middle" style="fill:currentColor;font:9px system-ui;opacity:.55">${esc(pre+fmtN(v,{th:z.th,dec:z.dec!=null?z.dec:(mx<10?1:0)})+suf)}</text>`}}
 const line=(v,col,lab,dash)=>{const p=pos(v);return H?`<line x1="${r1(p)}" x2="${r1(p)}" y1="4" y2="262" style="stroke:${col};stroke-width:2;stroke-dasharray:${dash}"/><text x="${r1(p+4)}" y="14" text-anchor="start" style="fill:${col};font:700 11px system-ui;paint-order:stroke;stroke:#0006;stroke-width:2.5px">${esc(lab)}</text>`:`<line x1="6" x2="474" y1="${r1(p)}" y2="${r1(p)}" style="stroke:${col};stroke-width:2;stroke-dasharray:${dash}"/><text x="472" y="${r1(p-5)}" text-anchor="end" style="fill:${col};font:700 11px system-ui;paint-order:stroke;stroke:#0006;stroke-width:2.5px">${esc(lab)}</text>`};
 if(z.av)o+=line(g.avg,'#f59e0b','average '+F(g.avg),'6 4');
 if(z.tg>0)o+=line(z.tg,'#ef4444',(z.tl||'target')+' '+F(z.tg),'2 3');
 if(o)grp.insertAdjacentHTML('beforeend','<g style="pointer-events:none">'+o+'</g>')}
const base=window.sfChartDraw;
window.sfChartDraw=c=>{const z=Z(c),tg=z.tg>0?z.tg:0;let own=false;const prev=window.__sfDrag;
 if(tg&&AX.test(c.dataset.ct)){const g=geo(c);if(tg>g.nat&&!(prev&&prev.c===c)){window.__sfDrag={c,mx:tg*1.08};own=true}}
 try{base(c)}finally{if(own)window.__sfDrag=prev}
 try{post(c)}catch(e){console.warn('chart post',e)}};
/* ---- controls ---- */
const w=document.createElement('details');w.id='s15';
w.innerHTML='<summary style="cursor:pointer;font-weight:700">More options: lines, axis, number format, highlight</summary><div style="display:grid;gap:7px;margin-top:7px"><div class="r s15ax"><label><input type="checkbox" id="s15av"> Average line</label><label><input type="checkbox" id="s15ax"> Axis numbers</label></div><div class="r s15ax"><label><input type="checkbox" id="s15tg"> Target line</label><input type="number" id="s15tv" step="any" min="0" style="width:84px" aria-label="Target value" placeholder="value"><input type="text" id="s15tl" maxlength="14" style="max-width:120px" aria-label="Target label" placeholder="target"></div><div class="r"><label><input type="checkbox" id="s15th"> Thousands separator</label><label><span style="min-width:0">Decimals</span><select id="s15dc" aria-label="Decimals"><option value="">Auto</option><option value="0">0</option><option value="1">1</option><option value="2">2</option></select></label></div><div class="r"><button type="button" id="s15hi" title="Dim every other portion so this one stands out">◎ Highlight selected portion</button><button type="button" id="s15hc">Clear highlight</button></div></div>';
rc.parentElement.before(w);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const setZ=(c,f)=>{const z=Z(c);f(z);Object.keys(z).length?c.dataset.z=JSON.stringify(z):c.removeAttribute('data-z');sfChartDraw(c);ch.hl();ch.later()};
const prev=ch.onFill;ch.onFill=(c,k)=>{if(prev)prev(c,k);const z=Z(c),t=c.dataset.ct,ax=AX.test(t);
 w.querySelectorAll('.s15ax').forEach(r=>r.classList.toggle('hid',!ax));
 q('#s15av').checked=!!z.av;q('#s15ax').checked=!!z.ax;q('#s15tg').checked=z.tg>0;if(document.activeElement!==q('#s15tv'))q('#s15tv').value=z.tg>0?z.tg:'';if(document.activeElement!==q('#s15tl'))q('#s15tl').value=z.tl||'';
 q('#s15th').checked=!!z.th;q('#s15dc').value=z.dec!=null?String(z.dec):'';q('#s15hc').hidden=z.hi==null};
q('#s15av').onchange=()=>{const c=cur();if(c)setZ(c,z=>{q('#s15av').checked?z.av=1:delete z.av})};
q('#s15ax').onchange=()=>{const c=cur();if(c)setZ(c,z=>{q('#s15ax').checked?z.ax=1:delete z.ax})};
const tgt=()=>{const c=cur();if(!c)return;const on=q('#s15tg').checked;let v=parseFloat(q('#s15tv').value);if(on&&!(v>0)){const g=geo(c);v=Math.round(g.avg*1.2*10)/10||1;q('#s15tv').value=v}
 setZ(c,z=>{if(on&&v>0){z.tg=v;const l=q('#s15tl').value.trim();l?z.tl=l:delete z.tl}else{delete z.tg;delete z.tl}})};
q('#s15tg').onchange=tgt;q('#s15tv').oninput=()=>{if(!q('#s15tg').checked&&parseFloat(q('#s15tv').value)>0)q('#s15tg').checked=true;tgt()};q('#s15tl').oninput=tgt;
q('#s15th').onchange=()=>{const c=cur();if(c)setZ(c,z=>{q('#s15th').checked?z.th=1:delete z.th})};
q('#s15dc').onchange=()=>{const c=cur();if(c)setZ(c,z=>{const v=q('#s15dc').value;v===''?delete z.dec:z.dec=+v})};
q('#s15hi').onclick=()=>{const c=cur();if(!c)return;if(ch.S.i<0)return st('Tap a bar, slice or dot first, then press Highlight');const i=ch.S.i;setZ(c,z=>{z.hi=i});ch.fill()};
q('#s15hc').onclick=()=>{const c=cur();if(c){setZ(c,z=>{delete z.hi});ch.fill()}};
/* redraw existing graphs that already carry these options (after load) */
try{document.querySelectorAll('#frame .chart[data-z]').forEach(c=>sfChartDraw(c))}catch(e){}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graph reading aids</h4><table><tr><td>🎛 Edit graph → Whole graph → More options</td><td>Dashed average line, a red target line with your own label (the scale grows to include it), axis numbers, thousands separators and fixed decimals on the value labels, and “Highlight selected portion” which dims the others</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 15',err)}})();
;
/* JS#141 (L20550-20604) */
(()=>{try{
if(window.__sfCh16)return;window.__sfCh16=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc');if(!ch||!rc)return;
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const nv=s=>(s||'').split('|').map(x=>{const v=parseFloat(x);return isFinite(v)&&v>0?v:0});
const K=c=>rj(c.dataset.k)||{};
const fmt=v=>{v=+v;return Math.abs(v)>=100||Number.isInteger(v)?String(Math.round(v*10)/10):String(Math.round(v*100)/100)};
const rgb=s=>{const m=String(s).match(/[\d.]+/g);return m&&m.length>=3&&s!=='none'?m.slice(0,3).map(Number):null};
const lit=(a,t)=>'rgb('+a.map(v=>Math.round(v+(255-v)*t)).join(',')+')';
function postK(c){const svg=c.querySelector('svg');if(!svg)return;const t=c.dataset.ct,pie=t==='pie'||t==='donut',k=K(c);
 const vb=pie&&k.lg===0?'0 0 250 280':'0 0 480 280';if(svg.getAttribute('viewBox')!==vb)svg.setAttribute('viewBox',vb);
 if(!Object.keys(k).length)return;
 const X=rj(c.dataset.x)||{},pre=X.p||'',suf=X.s||'';
 if(pie){const V=nv(c.dataset.v),tot=V.reduce((a,b)=>a+b,0)||1;
  if(k.pl){const idx=V.map((v,i)=>v/tot>=.07?i:-1).filter(i=>i>=0);
   [...svg.querySelectorAll('text')].filter(x=>/fill:#fff/.test(x.getAttribute('style')||'')&&/^\d+%$/.test(x.textContent)).forEach((x,j)=>{const i=idx[j];if(i==null)return;
    if(k.pl==='n')x.remove();else if(k.pl==='v')x.textContent=pre+fmt(V[i])+suf;else if(k.pl==='pv'){x.textContent=x.textContent+' · '+pre+fmt(V[i])+suf}})}
  if(k.lg===0){svg.querySelectorAll('rect[data-pi]').forEach(x=>x.remove());svg.querySelectorAll('text').forEach(x=>{if(parseFloat(x.getAttribute('x'))>=250)x.remove()})}
  if(t==='donut'&&(k.cc!=null||k.cl!=null))svg.querySelectorAll('text').forEach(x=>{if(parseFloat(x.getAttribute('x'))!==125)return;const y=parseFloat(x.getAttribute('y'));
   if(Math.abs(y-142)<1&&k.cc!=null){x.textContent=k.cc}else if(Math.abs(y-162)<1&&k.cl!=null){if(k.cl==='')x.remove();else x.textContent=k.cl}})}
 const shapes=[...svg.querySelectorAll('[data-pi]')].filter(x=>x.getAttribute('r')!=='15'&&!(pie&&x.tagName==='rect'));
 if(k.gr&&!pie&&c.isConnected){const H=t==='hbar',made={};let defs='';
  const els=[...shapes.filter(x=>x.tagName==='rect'),...svg.querySelectorAll('polygon')];
  els.forEach(x=>{const f=rgb(getComputedStyle(x).fill);if(!f)return;const key=f.join(',');if(!made[key]){made[key]='sfg'+Math.random().toString(36).slice(2,8);defs+=`<linearGradient id="${made[key]}" x1="0" y1="0" x2="${H?1:0}" y2="${H?0:1}"><stop offset="0" stop-color="${H?'rgb('+key+')':lit(f,.38)}"/><stop offset="1" stop-color="${H?lit(f,.38):'rgb('+key+')'}"/></linearGradient>`}x.style.fill='url(#'+made[key]+')'});
  if(defs)svg.insertAdjacentHTML('afterbegin','<defs>'+defs+'</defs>')}
 if(k.so){shapes.forEach(x=>{x.style.stroke=k.so;x.style.strokeWidth=(k.sw!=null?k.sw:2)+'px'})}
 if(k.sh)shapes.forEach(x=>{x.style.filter='drop-shadow(0 3px 4px rgba(0,0,0,.38))'})}
const base=window.sfChartDraw;
window.sfChartDraw=c=>{base(c);try{postK(c)}catch(e){console.warn('chart look',e)}};
/* ---- controls ---- */
const w=document.createElement('details');w.id='s16';
w.innerHTML='<summary style="cursor:pointer;font-weight:700">Look: gradient, outline, shadow, labels, legend, centre</summary><div style="display:grid;gap:7px;margin-top:7px"><div class="r s16f"><label><input type="checkbox" id="s16g"> Gradient fill</label></div><div class="r"><label><input type="checkbox" id="s16s"> Shadow</label><label><span style="min-width:0">Outline</span><input type="color" id="s16oc" aria-label="Outline colour" value="#ffffff"></label><label class="g"><span style="min-width:0">Width</span><input type="range" id="s16ow" min="0" max="6" step="0.5" aria-label="Outline width"><output id="s16oo"></output></label></div><div class="r s16p"><label><span style="min-width:0">Slice labels</span><select id="s16pl" aria-label="Slice labels"><option value="">Percent</option><option value="v">Value</option><option value="pv">Percent and value</option><option value="n">None</option></select></label><label><input type="checkbox" id="s16lg" checked> Legend</label></div><div class="r s16d"><label class="g"><span style="min-width:0">Centre</span><input type="text" id="s16cc" maxlength="10" placeholder="total" aria-label="Donut centre text"></label><label class="g"><span style="min-width:0">Under</span><input type="text" id="s16cl" maxlength="14" placeholder="total" aria-label="Donut centre label"></label></div><div class="r"><button type="button" id="s16r">Reset look</button></div></div>';
rc.parentElement.before(w);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const setK=(c,f)=>{const k=K(c);f(k);Object.keys(k).length?c.dataset.k=JSON.stringify(k):c.removeAttribute('data-k');sfChartDraw(c);ch.hl();ch.later()};
const prev=ch.onFill;ch.onFill=(c,skip)=>{if(prev)prev(c,skip);const k=K(c),t=c.dataset.ct,pie=t==='pie'||t==='donut';
 w.querySelector('.s16f').classList.toggle('hid',pie);w.querySelector('.s16p').classList.toggle('hid',!pie);w.querySelector('.s16d').classList.toggle('hid',t!=='donut');
 q('#s16g').checked=!!k.gr;q('#s16s').checked=!!k.sh;if(skip!==q('#s16oc'))q('#s16oc').value=k.so||'#ffffff';q('#s16ow').value=k.so?(k.sw!=null?k.sw:2):0;q('#s16oo').textContent=q('#s16ow').value+'px';
 q('#s16pl').value=k.pl||'';q('#s16lg').checked=k.lg!==0;
 if(document.activeElement!==q('#s16cc'))q('#s16cc').value=k.cc!=null?k.cc:'';if(document.activeElement!==q('#s16cl'))q('#s16cl').value=k.cl!=null?k.cl:''};
q('#s16g').onchange=()=>{const c=cur();if(c)setK(c,k=>{q('#s16g').checked?k.gr=1:delete k.gr})};
q('#s16s').onchange=()=>{const c=cur();if(c)setK(c,k=>{q('#s16s').checked?k.sh=1:delete k.sh})};
q('#s16oc').oninput=()=>{const c=cur();if(c)setK(c,k=>{k.so=q('#s16oc').value;if(k.sw==null||k.sw===0)k.sw=2});ch.fill(q('#s16oc'))};
q('#s16ow').oninput=()=>{const c=cur();if(!c)return;const v=+q('#s16ow').value;setK(c,k=>{if(v===0){delete k.so;delete k.sw}else{if(!k.so)k.so=q('#s16oc').value;k.sw=v}});ch.fill(q('#s16ow'))};
q('#s16pl').onchange=()=>{const c=cur();if(c)setK(c,k=>{const v=q('#s16pl').value;v?k.pl=v:delete k.pl})};
q('#s16lg').onchange=()=>{const c=cur();if(c)setK(c,k=>{q('#s16lg').checked?delete k.lg:k.lg=0})};
q('#s16cc').oninput=()=>{const c=cur();if(c)setK(c,k=>{const v=q('#s16cc').value;v===''?delete k.cc:k.cc=v})};
q('#s16cl').oninput=()=>{const c=cur();if(c)setK(c,k=>{const v=q('#s16cl').value;v===''?(q('#s16cl').dataset.e?k.cl='':delete k.cl):k.cl=v})};
q('#s16cl').onkeydown=e=>{if(e.key==='Backspace'||e.key==='Delete')q('#s16cl').dataset.e='1'};
q('#s16r').onclick=()=>{const c=cur();if(c){c.removeAttribute('data-k');sfChartDraw(c);ch.fill();ch.later()}};
try{document.querySelectorAll('#frame .chart[data-k]').forEach(c=>sfChartDraw(c))}catch(e){}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graph look</h4><table><tr><td>🎛 Edit graph → Whole graph → Look</td><td>Gradient fill and soft shadow on bars and areas, an outline colour and width on any graph, pie / donut slice labels (percent, value, both, none), hide the legend to centre the pie, and your own text in the middle of a donut (for example 78% / complete)</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 16',err)}})();
;
/* JS#142 (L20607-20649) */
(()=>{try{
if(window.__sfCh17)return;window.__sfCh17=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc'),fr=q('#frame');if(!ch||!rc)return;
const st=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const KEYS=[['l'],['v'],['c'],['pw'],['s2'],['s3']];
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const arr=(c,k)=>c.dataset[k]!=null?c.dataset[k].split('|'):null;
/* ---- sort ---- */
function sort(mode){const c=cur();if(!c)return;const L=arr(c,'l'),n=L.length,V=arr(c,'v').map(Number),S2=arr(c,'s2'),S3=arr(c,'s3');
 const tot=i=>(V[i]||0)+(S2?+S2[i]||0:0)+(S3?+S3[i]||0:0);let idx=[...Array(n).keys()];
 if(mode==='d')idx.sort((a,b)=>tot(b)-tot(a));else if(mode==='a')idx.sort((a,b)=>tot(a)-tot(b));else if(mode==='z')idx.sort((a,b)=>L[a].localeCompare(L[b],undefined,{numeric:true}));else idx.reverse();
 const sel=ch.S.i>=0?idx.indexOf(ch.S.i):-1;
 KEYS.forEach(([k])=>{const a=arr(c,k);if(!a)return;const p=Array.from({length:n},(_,i)=>a[i]==null?'':a[i]);const out=idx.map(i=>p[i]);const j=out.join('|');if(k==='c'||k==='pw'){j.replace(/\|/g,'')?c.dataset[k]=j:c.removeAttribute('data-'+k)}else c.dataset[k]=j});
 if(sel>=0)ch.S.i=sel;
 const z=rj(c.dataset.z);if(z&&z.hi!=null){z.hi=idx.indexOf(+z.hi);c.dataset.z=JSON.stringify(z)}
 sfChartDraw(c);ch.fill();ch.later()}
/* ---- rotate labels (stored with the other look options in data-k) ---- */
const K=c=>rj(c.dataset.k)||{};
const base=window.sfChartDraw;
window.sfChartDraw=c=>{base(c);try{const k=K(c);if(!k.rl||!/^(bar|line|area)$/.test(c.dataset.ct))return;
 c.querySelectorAll('svg text').forEach(x=>{if(Math.abs(parseFloat(x.getAttribute('y'))-270)>.6)return;if(/font-weight:\s*(700|800)/.test(x.getAttribute('style')||''))return;
  const X=x.getAttribute('x');x.setAttribute('text-anchor','end');x.setAttribute('transform','rotate(-35 '+X+' 270)')})}catch(e){console.warn('rotate labels',e)}};
/* ---- table from graph ---- */
function toTable(){const c=cur();if(!c)return;const L=arr(c,'l'),S=[arr(c,'v')];if(c.dataset.s2!=null&&/^(bar|line|area)$/.test(c.dataset.ct)){S.push(arr(c,'s2'));if(c.dataset.s3!=null)S.push(arr(c,'s3'))}
 const sn=(c.dataset.sn||'').split('|'),head=['Item'].concat(S.map((_,k)=>S.length===1?'Value':((sn[k]||'').trim()||'Series '+(k+1))));
 const fs=L.length>8?15:L.length>5?18:22,pad=L.length>8?'4px 10px':'8px 12px';
 const h='<div class="fx" style="left:130px;top:100px;width:'+(S.length>2?680:560)+'px"><table class="tbl" style="width:100%;font-size:'+fs+'px"><tr>'+head.map(x=>'<th style="padding:'+pad+'">'+esc(x)+'</th>').join('')+'</tr>'+L.map((l,i)=>'<tr><td style="padding:'+pad+'">'+esc(l)+'</td>'+S.map(s=>'<td style="padding:'+pad+'">'+esc(s[i]||0)+'</td>').join('')+'</tr>').join('')+'</table></div>';
 addfx(h);st('Table added next to the graph: every cell is editable text')}
/* ---- controls ---- */
const w=document.createElement('div');w.className='r';w.id='s17';
w.innerHTML='<b style="font-size:12.5px">Data</b><button type="button" data-m="d" title="Biggest first">Sort ↓</button><button type="button" data-m="a" title="Smallest first">Sort ↑</button><button type="button" data-m="z" title="Alphabetical / numeric by label">A–Z</button><button type="button" data-m="r" title="Reverse the order">⇅ Reverse</button><label class="s17r"><input type="checkbox" id="s17rl"> Slant labels</label><button type="button" id="s17t" title="Insert an editable table with this graph’s data">📋 Table from graph</button>';
rc.parentElement.before(w);
w.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b)sort(b.dataset.m)});
q('#s17t').onclick=toTable;
q('#s17rl').onchange=()=>{const c=cur();if(!c)return;const k=K(c);q('#s17rl').checked?k.rl=1:delete k.rl;Object.keys(k).length?c.dataset.k=JSON.stringify(k):c.removeAttribute('data-k');sfChartDraw(c);ch.hl();ch.later()};
const prev=ch.onFill;ch.onFill=(c,s)=>{if(prev)prev(c,s);const t=c.dataset.ct;q('#s17rl').checked=!!K(c).rl;w.querySelector('.s17r').classList.toggle('hid',!/^(bar|line|area)$/.test(t))};
try{document.querySelectorAll('#frame .chart[data-k]').forEach(c=>sfChartDraw(c))}catch(e){}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Graph data tools</h4><table><tr><td>🎛 Edit graph → Whole graph → Data</td><td>Sort biggest first / smallest first / A–Z / reverse (all series stay together), slant long labels, or insert an editable table made from the graph’s data</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 17',err)}})();
;
/* JS#143 (L20651-20712) */
(()=>{try{
if(window.__sfCh18)return;window.__sfCh18=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc');if(!ch||!rc||!window.sfChart)return;
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const ea=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
/* ---- convert ring shapes (conic-gradient circles, with or without a number inside) ---- */
const stops=bg=>{const i=bg.indexOf('conic-gradient(');if(i<0||/repeating-conic/.test(bg))return null;let dp=0,s=i+15,j=s;for(;j<bg.length;j++){const c=bg[j];if(c==='(')dp++;else if(c===')'){if(!dp)break;dp--}}
 const st=bg.slice(s,j).split(',').map(x=>x.trim());let prev=0;const V=[],C=[];
 st.forEach(x=>{const m=x.match(/(\d+(?:\.\d+)?)%\s*$/),end=m?+m[1]:100,v=end-prev;prev=Math.max(prev,end);const col=x.replace(/(\s+[\d.]+%?){1,2}\s*$/,'');if(v>0&&V.length<12){V.push(Math.round(v*100)/100);C.push(col)}});
 return V.length>=2?{V,C}:null};
const conv=h=>{
 if(typeof h!=='string'||h.indexOf('conic-gradient')<0)return h;
 const t=document.createElement('template');t.innerHTML=h;let n=0;
 t.content.querySelectorAll('[style*="conic-gradient"]').forEach(d=>{
  if(d.closest('.chart')||d.classList.contains('donut'))return;
  const sty=d.getAttribute('style')||'';if(!/border-radius:\s*50%/.test(sty))return;
  const sp=stops(sty);if(!sp)return;
  const size=parseFloat(d.style.width)||240,pal=window.sfPal||[];
  const inner=d.firstElementChild&&d.firstElementChild.matches('div')?d.firstElementChild:null;
  const ctxt=inner?inner.textContent.trim():'';
  let V=sp.V,C=sp.C.map((c,k)=>c===pal[k]?'':c),L=V.length===2?['Reached','Remaining']:V.map((_,k)=>'Part '+String.fromCharCode(65+k)),k={},y={};
  /* rows beside the ring: "Label ... 55% · $1.4M" give the slice names */
  const nx=d.nextElementSibling,rows=nx?[...nx.children].filter(r=>r.tagName==='DIV'&&r.querySelector('span')&&r.querySelector('b')):[];
  if(rows.length===V.length)L=rows.map(r=>r.querySelector('span').textContent.trim().slice(0,24));
  if(inner){k.cc=ctxt;k.pl="n";k.cl='';k.ca=/^\d+(\.\d+)?%$/.test(ctxt)?1:0;if(!k.ca)delete k.ca;k.cs=40;y.hole=68;k.lg=0}
  else{k.lg=0;y.hole=0;}
  let cs;
  if(inner){const W=Math.round(size*1.157);cs='width:'+W+'px;height:'+Math.round(W*1.12)+'px;flex:none'}
  else{cs='width:'+Math.round(size*1.7)+'px;height:'+size+'px;flex:none';delete k.lg}
  const tmp=document.createElement('div');tmp.innerHTML=sfChart(inner?'donut':'pie',L,V,cs,{c:C});const c=tmp.firstElementChild;
  if(inner&&Object.keys(k).length)c.dataset.k=JSON.stringify(k);
  if(inner)c.dataset.y=JSON.stringify(y);
  try{window.sfChartDraw(c)}catch(e){}
  d.replaceWith(c);n++});
 return n?t.innerHTML:h};
const _sk18=new Set();
const up=()=>{let c=0;try{deck.slides.forEach(s=>{if(_sk18.has(s.h))return;const x=conv(s.h);if(x!==s.h){s.h=x;c++}else{if(_sk18.size>400)_sk18.clear();_sk18.add(s.h)}})}catch(e){console.warn('ring upgrade',e)}return c};
const _r=render,_g=go,_s=stage;
render=function(){up();return _r.apply(this,arguments)};
stage=function(){up();return _s.apply(this,arguments)};
go=function(){const c=up(),r=_g.apply(this,arguments);if(c){try{side();save()}catch(e){}}return r};
/* ---- centre text: follows the first slice, and its size is adjustable ---- */
const K=c=>rj(c.dataset.k)||{};
const nv=s=>(s||'').split('|').map(x=>{const v=parseFloat(x);return isFinite(v)&&v>0?v:0});
const base=window.sfChartDraw;
window.sfChartDraw=c=>{try{if(c.dataset.ct==='donut'){const k=K(c);if(k.ca){const V=nv(c.dataset.v),tot=V.reduce((a,b)=>a+b,0)||1,txt=Math.round(V[0]/tot*100)+'%';if(k.cc!==txt){k.cc=txt;c.dataset.k=JSON.stringify(k)}}}}catch(e){}
 base(c);
 try{const k=K(c);if(c.dataset.ct==='donut'&&k.cs){c.querySelectorAll('svg text').forEach(x=>{if(parseFloat(x.getAttribute('x'))===125&&Math.abs(parseFloat(x.getAttribute('y'))-142)<1)x.style.fontSize=k.cs+'px'})}}catch(e){console.warn('centre size',e)}};
const w=document.createElement('div');w.className='r s18';w.id='s18';
w.innerHTML='<label><input type="checkbox" id="s18a"> Centre shows first slice %</label><label class="g"><span>Centre size</span><input type="range" id="s18s" min="16" max="64" aria-label="Size of the text in the middle of the donut"><output></output></label>';
rc.parentElement.before(w);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const setK=(c,f)=>{const k=K(c);f(k);Object.keys(k).length?c.dataset.k=JSON.stringify(k):c.removeAttribute('data-k');sfChartDraw(c);ch.hl();ch.later()};
const prev=ch.onFill;ch.onFill=(c,s)=>{if(prev)prev(c,s);const k=K(c);w.classList.toggle('hid',c.dataset.ct!=='donut');q('#s18a').checked=!!k.ca;q('#s18s').value=k.cs||24;q('#s18s').parentElement.querySelector('output').textContent=(k.cs||24)+'px'};
q('#s18a').onchange=()=>{const c=cur();if(c)setK(c,k=>{q('#s18a').checked?k.ca=1:delete k.ca});ch.fill()};
q('#s18s').oninput=()=>{const c=cur();if(c)setK(c,k=>{k.cs=+q('#s18s').value});q('#s18s').parentElement.querySelector('output').textContent=q('#s18s').value+'px'};
const cc=q('#s16cc');if(cc)cc.addEventListener('input',()=>{const c=cur();if(c&&K(c).ca)setK(c,k=>{delete k.ca})});
if(up())try{render()}catch(e){console.warn(e)}
try{document.querySelectorAll('#frame .chart[data-k]').forEach(c=>sfChartDraw(c))}catch(e){}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Ring templates</h4><table><tr><td>Big stat + ring, The ask, Use of funds</td><td>The ring is now a real donut graph: 📊 Graph data edits the slices and colours. Whole graph → Look: the centre can follow the first slice % automatically and its text size can be changed</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 18',err)}})();
;
/* JS#144 (L20745-20834) */
(()=>{try{
if(window.__sfCh19)return;window.__sfCh19=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,fr=q('#frame');if(!ch||!window.sfChartDraw||!fr)return;
const P=q('#sf19'),HD=q('#s19h'),BD=q('#s19b'),SEL=q('#s19c');
const st=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const MULTI=/^(bar|line|area)$/,KEYS=['l','v','c','pw','s2','s3','sn','sc','ct'],MAXR=12;
let C=null,snap=null,T=0;
const later=()=>{clearTimeout(T);T=setTimeout(()=>{T=0;try{commit()}catch(e){}},200)};
const split=(c,k)=>c.dataset[k]!=null?c.dataset[k].split('|'):null;
const pad=(a,n)=>Array.from({length:n},(_,i)=>a&&a[i]!=null?a[i]:'');
const read=c=>{const L=split(c,'l')||[],n=L.length;return{L,V:pad(split(c,'v'),n),S2:c.dataset.s2!=null?pad(split(c,'s2'),n):null,S3:c.dataset.s3!=null?pad(split(c,'s3'),n):null,C:pad(split(c,'c'),n),W:pad(split(c,'pw'),n),sn:pad(split(c,'sn'),3),sc:pad(split(c,'sc'),3)}};
const opt=(c,k,a)=>{const j=a.join('|');j.replace(/\|/g,'')?c.dataset[k]=j:c.removeAttribute('data-'+k)};
const write=(c,d)=>{c.dataset.l=d.L.join('|');c.dataset.v=d.V.join('|');opt(c,'c',d.C);opt(c,'pw',d.W);
 if(d.S2)c.dataset.s2=d.S2.join('|');else c.removeAttribute('data-s2');if(d.S3)c.dataset.s3=d.S3.join('|');else c.removeAttribute('data-s3');opt(c,'sn',d.sn);opt(c,'sc',d.sc)};
const nser=d=>d.S3?3:d.S2?2:1;
const hex=s=>{const m=String(s).match(/[\d.]+/g);return m&&m.length>=3?'#'+m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,'0')).join(''):'#2d5bff'};
const eff=(c,i)=>{const el=c.querySelector('path[data-pi="'+i+'"],rect[data-pi="'+i+'"],circle[data-pi="'+i+'"]');return el?hex(getComputedStyle(el).fill):'#2d5bff'};
const effS=(c,k)=>{const el=c.querySelector('[data-ps="'+k+'"]');return el?hex(getComputedStyle(el).fill):['#2d5bff','#f59e0b','#10b981'][k]};
const redraw=c=>{sfChartDraw(c);try{ch.hl();ch.fill()}catch(e){}later()};
const num=v=>{const f=parseFloat(String(v).replace(/[^0-9.\-]/g,''));return isFinite(f)&&f>=0?f:null};
/* ---- which graph ---- */
const charts=()=>[...fr.querySelectorAll('.chart')];
const pick=()=>{const a=charts();if(!a.length)return null;const s=ch.S.c&&ch.S.c.isConnected?ch.S.c:(window.sel&&sel.closest?sel.closest('.chart'):null);return s&&a.includes(s)?s:a[0]};
/* ---- draw the grid ---- */
function head(d,c){const n=nser(d),multi=n>1,t=c.dataset.ct;
 let h='<tr><th></th>'+(multi?'':'<th>Colour</th>')+'<th>Label</th>';
 for(let k=0;k<n;k++)h+='<th><div class="hs"><input type="text" class="v" data-f="sn" data-k="'+k+'" maxlength="16" placeholder="'+(multi?'Series '+(k+1):'Value')+'" value="'+esc(d.sn[k])+'" aria-label="Name of series '+(k+1)+'">'+(multi?'<input type="color" data-f="sc" data-k="'+k+'" value="'+effS(c,k)+'" aria-label="Colour of series '+(k+1)+'">':'')+'</div></th>';
 HD.innerHTML=h+'<th></th></tr>'}
function rows(d,c){const n=nser(d),multi=n>1;let h='';
 d.L.forEach((l,i)=>{h+='<tr data-i="'+i+'"><td class="n">'+(i+1)+'</td>'+(multi?'':'<td><input type="color" data-f="c" value="'+(d.C[i]&&/^#[0-9a-f]{6}$/i.test(d.C[i])?d.C[i]:eff(c,i))+'" aria-label="Colour of '+esc(l)+'"></td>')
  +'<td><input type="text" data-f="l" maxlength="24" value="'+esc(l)+'" aria-label="Label '+(i+1)+'"></td>'
  +[d.V,d.S2,d.S3].slice(0,n).map((a,k)=>'<td><input type="text" class="v" inputmode="decimal" data-f="v'+k+'" value="'+esc(a[i])+'" aria-label="Value '+(i+1)+(multi?', series '+(k+1):'')+'"></td>').join('')
  +'<td class="o"><button type="button" data-a="up" aria-label="Move row up">↑</button><button type="button" data-a="dn" aria-label="Move row down">↓</button><button type="button" data-a="del" aria-label="Delete row">✕</button></td></tr>'});
 BD.innerHTML=h}
function render(){if(!C||!C.isConnected)return close();const d=read(C);head(d,C);rows(d,C);
 q('#s19ar').disabled=d.L.length>=MAXR;q('#s19as').disabled=nser(d)>=3;q('#s19rs').disabled=nser(d)<=1;q('#s19rs').hidden=nser(d)<=1;
 q('#s19rc').hidden=!(d.C.join('').length)}
function fillSel(){const a=charts();SEL.innerHTML=a.map((c,i)=>'<option value="'+i+'">Graph '+(i+1)+': '+esc((c.dataset.l||'').split('|').slice(0,3).join(', '))+'…</option>').join('');SEL.value=String(Math.max(0,a.indexOf(C)));SEL.hidden=a.length<2}
function open(c){c=c||pick();if(!c)return st('This slide has no graph yet: insert one from the Insert tab first');
 if(C!==c){C=c;snap={};KEYS.forEach(k=>snap[k]=c.dataset[k])}
 P.hidden=false;fillSel();render()}
function close(){if(T){clearTimeout(T);T=0;try{commit()}catch(e){}}P.hidden=true;C=null;snap=null}
window.sfDataGrid={open,close};
/* ---- editing ---- */
function setCell(i,f,val,quiet){const d=read(C);if(i>=d.L.length)return;
 if(f==='l')d.L[i]=String(val).replace(/\|/g,'/').slice(0,24);
 else if(/^v\d$/.test(f)){const k=+f[1],v=num(val),arr=k===0?d.V:k===1?d.S2:d.S3;if(!arr)return;arr[i]=v==null?0:v}
 else if(f==='c')d.C[i]=val;
 write(C,d);if(!quiet)redraw(C)}
P.addEventListener('input',e=>{const t=e.target;if(!C||!t.dataset||!t.dataset.f)return;const f=t.dataset.f,tr=t.closest('tr'),i=tr&&tr.dataset.i!=null?+tr.dataset.i:-1;
 if(f==='sn'||f==='sc'){const d=read(C),k=+t.dataset.k;(f==='sn'?d.sn:d.sc)[k]=f==='sn'?t.value.replace(/\|/g,'/').trim():t.value;write(C,d);redraw(C);return}
 if(i<0)return;
 if(/^v\d$/.test(f)){const ok=t.value.trim()===''||num(t.value)!=null;t.classList.toggle('bad',!ok);if(!ok)return}
 setCell(i,f,t.value)});
P.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b||!C)return;const tr=b.closest('tr'),i=+tr.dataset.i,d=read(C),n=d.L.length,a=b.dataset.a;
 const arrs=()=>[d.L,d.V,d.C,d.W].concat(d.S2?[d.S2]:[]).concat(d.S3?[d.S3]:[]);
 if(a==='del'){if(n<=2)return st('A graph needs at least 2 points');arrs().forEach(x=>x.splice(i,1))}
 else{const j=a==='up'?i-1:i+1;if(j<0||j>=n)return;arrs().forEach(x=>{const t=x[i];x[i]=x[j];x[j]=t})}
 write(C,d);render();redraw(C)});
q('#s19ar').onclick=()=>{if(!C)return;const d=read(C);if(d.L.length>=MAXR)return;d.L.push('Item '+(d.L.length+1));d.V.push(0);d.C.push('');d.W.push('');if(d.S2)d.S2.push(0);if(d.S3)d.S3.push(0);write(C,d);render();redraw(C);const r=BD.lastElementChild;if(r){const x=r.querySelector('[data-f="l"]');x.focus();x.select()}};
q('#s19as').onclick=()=>{if(!C)return;const d=read(C),n=nser(d);if(n>=3)return;const base=d.V.map(v=>Math.round((+v||0)*(n===1?.7:.5)*10)/10);if(n===1)d.S2=base;else d.S3=base;write(C,d);if(!MULTI.test(C.dataset.ct)){C.dataset.ct='bar';C.removeAttribute('data-pw')}sfChartDraw(C);render();redraw(C);st('Series '+(n+1)+' added')};
q('#s19rs').onclick=()=>{if(!C)return;const d=read(C),n=nser(d);if(n<=1)return;if(n===3)d.S3=null;else d.S2=null;d.sn[n-1]='';d.sc[n-1]='';write(C,d);sfChartDraw(C);render();redraw(C)};
q('#s19rc').onclick=()=>{if(!C)return;C.removeAttribute('data-c');render();redraw(C)};
q('#s19rv').onclick=()=>{if(!C||!snap)return;KEYS.forEach(k=>snap[k]==null?C.removeAttribute('data-'+k):C.dataset[k]=snap[k]);render();redraw(C);st('Graph restored to how it was when you opened the grid')};
q('#s19ok').onclick=close;q('#s19x').onclick=close;
SEL.onchange=()=>{const a=charts(),c=a[+SEL.value];if(c){C=null;open(c)}};
/* ---- keyboard + paste ---- */
P.addEventListener('keydown',e=>{const t=e.target;if(!t.dataset||!t.dataset.f||t.type==='color')return;const tr=t.closest('tr');if(!tr||tr.dataset.i==null)return;
 const mv=dir=>{const r=dir<0?tr.previousElementSibling:tr.nextElementSibling;if(r){const x=r.querySelector('[data-f="'+t.dataset.f+'"]');if(x){x.focus();x.select();e.preventDefault()}}};
 if(e.key==='Enter')mv(e.shiftKey?-1:1);else if(e.key==='ArrowDown')mv(1);else if(e.key==='ArrowUp')mv(-1);else if(e.key==='Escape'){close();e.stopPropagation()}});
P.addEventListener('paste',e=>{const t=e.target;if(!C||!t.dataset||!t.dataset.f||!/^(l|v\d)$/.test(t.dataset.f))return;const tx=(e.clipboardData||window.clipboardData).getData('text');if(!/[\t\n]/.test(tx.trim()))return;
 e.preventDefault();e.stopPropagation();
 const lines=tx.replace(/\r/g,'').split('\n').filter(l=>l.trim()!==''),tr=t.closest('tr'),i0=+tr.dataset.i,d=read(C),n=nser(d);
 const cols=['l','v0','v1','v2'].slice(0,1+n),c0=cols.indexOf(t.dataset.f);let added=0;
 lines.forEach((ln,r)=>{const cells=ln.split(/\t/);const i=i0+r;if(i>=MAXR)return;
  while(d.L.length<=i){d.L.push('Item '+(d.L.length+1));d.V.push(0);d.C.push('');d.W.push('');if(d.S2)d.S2.push(0);if(d.S3)d.S3.push(0);added++}
  cells.forEach((x,j)=>{const f=cols[c0+j];if(!f)return;if(f==='l')d.L[i]=x.trim().replace(/\|/g,'/').slice(0,24);else{const v=num(x);const a=f==='v0'?d.V:f==='v1'?d.S2:d.S3;if(a)a[i]=v==null?0:v}})});
 write(C,d);render();redraw(C);st('Pasted '+lines.length+' row'+(lines.length===1?'':'s')+' into the grid')},true);
/* ---- stay in step with the rest of the editor ---- */
const prev=ch.onFill;ch.onFill=(c,s)=>{if(prev)prev(c,s);if(!P.hidden&&C===c&&!P.contains(document.activeElement))try{render()}catch(e){}};
new MutationObserver(()=>{if(!P.hidden&&(!C||!C.isConnected))close()}).observe(fr,{childList:true,subtree:true});
/* ---- buttons that open it ---- */
const rowBtn=q('#s10gd');if(rowBtn){const b=document.createElement('button');b.type='button';b.id='s19o';b.textContent='▦ Data grid';b.title='Edit labels, values and colours in a table';rowBtn.after(b);b.onclick=()=>open(ch.S.c)}
const gdq=q('#gdq');if(gdq){const b=document.createElement('button');b.className='btn';b.id='s19q';b.textContent='▦ Data grid';b.hidden=gdq.hidden;b.onclick=()=>open();gdq.after(b);
 new MutationObserver(()=>{b.hidden=gdq.hidden}).observe(gdq,{attributes:true,attributeFilter:['hidden']})}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Data grid</h4><table><tr><td>▦ Data grid</td><td>A table for the selected graph: type labels and values (up to 3 series), pick each point’s colour, move or delete rows, name the series. Paste cells copied from Excel or Sheets into any cell. Revert undoes everything you did since opening it</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 19',err)}})();
;
/* JS#145 (L20837-20890) */
(()=>{try{
if(window.__sfCh20)return;window.__sfCh20=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc');if(!ch||!rc||!window.sfChartDraw)return;
const st=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const K=c=>rj(c.dataset.k)||{};
const nv=s=>(s||'').split('|').map(x=>{const v=parseFloat(x);return isFinite(v)&&v>0?v:0});
const isP=c=>c.dataset.ct==='pie'||c.dataset.ct==='donut';
const pct=(v,tot,d)=>{const p=v/tot*100;return d>0?p.toFixed(d)+'%':Math.round(p)+'%'};
function post(c){if(!isP(c))return;const k=K(c),sa=+k.sa||0,rv=!!k.rv,pd=+k.pd||0;if(!sa&&!rv&&!pd)return;
 const svg=c.querySelector('svg');if(!svg)return;const V=nv(c.dataset.v),tot=V.reduce((a,b)=>a+b,0)||1;
 /* percent decimals */
 if(pd){const idx=V.map((v,i)=>v/tot>=.07?i:-1).filter(i=>i>=0);let j=0;
  [...svg.querySelectorAll('text')].forEach(x=>{const s=x.getAttribute('style')||'',t=x.textContent;
   if(/fill:#fff/.test(s)&&/^\d+%/.test(t)){const i=idx[j++];if(i!=null)x.textContent=t.replace(/^\d+%/,pct(V[i],tot,pd))}});
  let li=0;[...svg.querySelectorAll('text')].forEach(x=>{if(parseFloat(x.getAttribute('x'))<250)return;const t=x.textContent;const m=t.match(/^(\d+)% · (.*)$/);if(m){const i=li++;if(i<V.length)x.textContent=pct(V[i],tot,pd)+' · '+m[2]}})}
 if(!sa&&!rv)return;
 const a=sa*Math.PI/180,f=(x,y)=>{if(rv)x=250-x;const dx=x-125,dy=y-140;return[125+dx*Math.cos(a)-dy*Math.sin(a),140+dx*Math.sin(a)+dy*Math.cos(a)]};
 svg.querySelectorAll('path[data-pi],circle[data-pi]').forEach(x=>{if(x.tagName==='circle'&&x.getAttribute('r')==='15')return;
  const old=x.getAttribute('transform')||'';x.setAttribute('transform',(sa?'rotate('+sa+' 125 140) ':'')+(rv?'translate(250 0) scale(-1 1) ':'')+old)});
 svg.querySelectorAll('text').forEach(x=>{if(!/fill:#fff/.test(x.getAttribute('style')||'')||!/^\d/.test(x.textContent))return;
  const X=parseFloat(x.getAttribute('x')),Y=parseFloat(x.getAttribute('y'));if(X>=250)return;const p=f(X,Y-5);x.setAttribute('x',p[0].toFixed(1));x.setAttribute('y',(p[1]+5).toFixed(1))})}
const base=window.sfChartDraw;
window.sfChartDraw=c=>{base(c);try{post(c)}catch(e){console.warn('pie options',e)}};
/* ---- controls ---- */
const w=document.createElement('details');w.id='s20';
w.innerHTML='<summary style="cursor:pointer;font-weight:700">Pie options: angle, direction, gaps, decimals, “Other”</summary><div style="display:grid;gap:7px;margin-top:7px">'
+'<div class="r"><label class="g"><span>Start angle</span><input type="range" id="s20a" min="0" max="355" step="5" aria-label="Where the first slice starts"><output></output></label><label><input type="checkbox" id="s20r"> Counter-clockwise</label></div>'
+'<div class="r"><label class="g"><span>Pull apart</span><input type="range" id="s20p" min="0" max="16" aria-label="Pull every slice away from the centre"><output></output></label><label><span style="min-width:0">% decimals</span><select id="s20d" aria-label="Decimals in percentages"><option value="0">0</option><option value="1">1</option><option value="2">2</option></select></label></div>'
+'<div class="r"><label><span style="min-width:0">Merge slices under</span><input type="number" id="s20t" min="1" max="40" value="5" aria-label="Percent below which slices are merged"> %</label><button type="button" id="s20g">Group into “Other”</button><button type="button" id="s20x">Reset pie options</button></div></div>';
rc.parentElement.before(w);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const setK=(c,f)=>{const k=K(c);f(k);Object.keys(k).length?c.dataset.k=JSON.stringify(k):c.removeAttribute('data-k');sfChartDraw(c);ch.hl();ch.later()};
const out=id=>q(id).parentElement.querySelector('output');
const prev=ch.onFill;ch.onFill=(c,s)=>{if(prev)prev(c,s);w.classList.toggle('hid',!isP(c));if(!isP(c))return;const k=K(c),pw=(c.dataset.pw||'').split('|').map(Number).filter(x=>isFinite(x));
 q('#s20a').value=k.sa||0;out('#s20a').textContent=(k.sa||0)+'°';q('#s20r').checked=!!k.rv;q('#s20d').value=String(k.pd||0);
 const pv=pw.length&&pw.every(x=>x===pw[0])?pw[0]:0;q('#s20p').value=pv;out('#s20p').textContent=String(pv)};
q('#s20a').oninput=()=>{const c=cur();if(c)setK(c,k=>{+q('#s20a').value?k.sa=+q('#s20a').value:delete k.sa});out('#s20a').textContent=q('#s20a').value+'°'};
q('#s20r').onchange=()=>{const c=cur();if(c)setK(c,k=>{q('#s20r').checked?k.rv=1:delete k.rv})};
q('#s20d').onchange=()=>{const c=cur();if(c)setK(c,k=>{+q('#s20d').value?k.pd=+q('#s20d').value:delete k.pd})};
q('#s20p').oninput=()=>{const c=cur();if(!c)return;const n=(c.dataset.l||'').split('|').length,v=+q('#s20p').value;v?c.dataset.pw=Array(n).fill(v).join('|'):c.removeAttribute('data-pw');sfChartDraw(c);ch.hl();ch.later();out('#s20p').textContent=String(v)};
q('#s20g').onclick=()=>{const c=cur();if(!c)return;const th=Math.max(1,Math.min(40,+q('#s20t').value||5)),L=c.dataset.l.split('|'),V=nv(c.dataset.v),tot=V.reduce((a,b)=>a+b,0)||1,C=(c.dataset.c||'').split('|'),W=(c.dataset.pw||'').split('|');
 const keep=[],small=[];V.forEach((v,i)=>(v/tot*100<th?small:keep).push(i));
 if(small.length<2)return st('Need at least two slices under '+th+'% to group them');
 const sum=Math.round(small.reduce((a,i)=>a+V[i],0)*100)/100;
 c.dataset.l=keep.map(i=>L[i]).concat(['Other']).join('|');c.dataset.v=keep.map(i=>V[i]).concat([sum]).join('|');
 const cc=keep.map(i=>C[i]||'').concat(['#94a3b8']);c.dataset.c=cc.join('|');const pp=keep.map(i=>W[i]||'').concat(['']);pp.join('').length?c.dataset.pw=pp.join('|'):c.removeAttribute('data-pw');
 c.removeAttribute('data-z');ch.S.i=-1;sfChartDraw(c);ch.fill();ch.later();st(small.length+' small slices grouped into “Other”')};
q('#s20x').onclick=()=>{const c=cur();if(!c)return;setK(c,k=>{delete k.sa;delete k.rv;delete k.pd});c.removeAttribute('data-pw');sfChartDraw(c);ch.fill();ch.later()};
try{document.querySelectorAll('#frame .chart[data-k]').forEach(c=>sfChartDraw(c))}catch(e){}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Pie options</h4><table><tr><td>🎛 Edit graph → Whole graph → Pie options</td><td>Turn the pie to start at any angle, draw it counter-clockwise, pull every slice apart, show percentages with 1–2 decimals, and merge slices under a chosen % into one “Other” slice</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 20',err)}})();
;
/* JS#146 (L20893-20956) */
(()=>{try{
if(window.__sfCh21)return;window.__sfCh21=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc');if(!ch||!rc||!window.sfChartDraw)return;
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const K=c=>rj(c.dataset.k)||{};
const nv=s=>(s||'').split('|').map(x=>{const v=parseFloat(x);return isFinite(v)&&v>0?v:0});
const isP=c=>c.dataset.ct==='pie'||c.dataset.ct==='donut';
const fmt=v=>{v=+v;return Math.abs(v)>=100||Number.isInteger(v)?String(Math.round(v*10)/10):String(Math.round(v*100)/100)};
const NS='http://www.w3.org/2000/svg';
const mkT=(x,y,s,anchor,size,extra)=>{const t=document.createElementNS(NS,'text');t.setAttribute('x',x.toFixed(1));t.setAttribute('y',y.toFixed(1));t.setAttribute('text-anchor',anchor);t.setAttribute('style','fill:currentColor;font:'+size+'px system-ui;'+(extra||''));t.textContent=s;return t};
function post(c){const k=K(c),svg=c.querySelector('svg');if(!svg)return;
 /* multi-series legend */
 if(!isP(c)){if(k.ml===0)svg.querySelectorAll('rect[y="6"][width="11"]').forEach(r=>r.remove()),svg.querySelectorAll('text[y="16"]').forEach(t=>t.remove());return}
 const lp=k.lp||'',lc=k.lc||'',op=k.op||'';if(!lp&&!lc&&!op)return;
 const L=(c.dataset.l||'').split('|'),V=nv(c.dataset.v),tot=V.reduce((a,b)=>a+b,0)||1,X=rj(c.dataset.x)||{},pre=X.p||'',suf=X.s||'',pd=+k.pd||0;
 const pct=v=>{const p=v/tot*100;return pd?p.toFixed(pd)+'%':Math.round(p)+'%'},val=v=>pre+fmt(v)+suf;
 const txt=i=>lc==='n'?L[i]:lc==='p'?L[i]+' · '+pct(V[i]):lc==='v'?L[i]+' · '+val(V[i]):L[i]+' · '+pct(V[i]);
 const mk=[...svg.querySelectorAll('rect[data-pi]')].filter(r=>parseFloat(r.getAttribute('x'))>=250);
 const tx=[...svg.querySelectorAll('text')].filter(t=>parseFloat(t.getAttribute('x'))>=250);
 const subs=tx.filter(t=>/^\d+(\.\d+)?% · /.test(t.textContent)),names=tx.filter(t=>!subs.includes(t));
 const hidden=k.lg===0;
 if(op&&!hidden){mk.forEach(r=>r.remove());tx.forEach(t=>t.remove())}
 else if(!hidden){
  if(lp==='b'){const n=mk.length,cols=n>3?2:1,rows=Math.ceil(n/cols),cw=cols===2?124:200,x0=cols===2?3:125-cw/2+10;
   const H=280+10+rows*19;svg.setAttribute('viewBox','0 0 250 '+H);
   mk.forEach((r,j)=>{const col=j%cols,row=Math.floor(j/cols),x=x0+col*cw,y=292+row*19;r.setAttribute('x',x);r.setAttribute('y',y-9);r.setAttribute('width',11);r.setAttribute('height',11);
    const t=names[j];if(t){t.setAttribute('x',x+16);t.setAttribute('y',y);t.style.fontSize='11px';t.textContent=txt(j).length>(cols===2?19:30)?txt(j).slice(0,cols===2?18:29)+'…':txt(j)}});
   subs.forEach(t=>t.remove())}
  else if(lc){if(lc==='n')subs.forEach(t=>t.remove());else subs.forEach((t,j)=>{t.textContent=lc==='p'?pct(V[j]):val(V[j])})}}
 /* labels outside the pie, with leader lines */
 if(op){svg.setAttribute('viewBox','-112 -4 474 288');
  svg.querySelectorAll('text').forEach(t=>{if(/fill:#fff/.test(t.getAttribute('style')||'')&&/^\d/.test(t.textContent))t.remove()});
  const sa=+k.sa||0,rv=!!k.rv,a=sa*Math.PI/180,T=(x,y)=>{if(rv)x=250-x;const dx=x-125,dy=y-140;return[125+dx*Math.cos(a)-dy*Math.sin(a),140+dx*Math.sin(a)+dy*Math.cos(a)]};
  const pw=(c.dataset.pw||'').split('|').map(Number);let a0=-Math.PI/2;const items=[];
  V.forEach((v,i)=>{const f=v/tot,a1=a0+f*2*Math.PI;if(f>0.015){const pm=(a0+a1)/2,po=Math.min(16,Math.max(0,pw[i]||0)),P=r=>T(125+(r+po)*Math.cos(pm),140+(r+po)*Math.sin(pm));
    const p0=P(112),p1=P(124);items.push({i,p0,p1,right:p1[0]>=125})}a0=a1});
  [true,false].forEach(side=>{const s=items.filter(o=>o.right===side).sort((x,y)=>x.p1[1]-y.p1[1]);
   for(let j=1;j<s.length;j++)if(s[j].p1[1]-s[j-1].p1[1]<15)s[j].p1=[s[j].p1[0],s[j-1].p1[1]+15];
   s.forEach(o=>{const ex=o.p1[0]+(side?10:-10),g=document.createElementNS(NS,'polyline');g.setAttribute('points',o.p0.map(n=>n.toFixed(1)).join(',')+' '+o.p1.map(n=>n.toFixed(1)).join(',')+' '+ex.toFixed(1)+','+o.p1[1].toFixed(1));
    g.setAttribute('style','fill:none;stroke:currentColor;opacity:.45;stroke-width:1.2');svg.appendChild(g);
    const s2=txt(o.i),t=mkT(ex+(side?4:-4),o.p1[1]+4,s2.length>26?s2.slice(0,25)+'…':s2,side?'start':'end',12.5,'font-weight:600');svg.appendChild(t)})})}}
const base=window.sfChartDraw;
window.sfChartDraw=c=>{base(c);try{post(c)}catch(e){console.warn('legend options',e)}};
/* ---- controls ---- */
const w=document.createElement('details');w.id='s21';
w.innerHTML='<summary style="cursor:pointer;font-weight:700">Legend &amp; labels: position, text, labels outside</summary><div style="display:grid;gap:7px;margin-top:7px">'
+'<div class="r s21p"><label><span style="min-width:0">Legend</span><select id="s21l" aria-label="Legend position"><option value="">Right</option><option value="b">Below</option><option value="0">Hidden</option></select></label><label><span style="min-width:0">Legend text</span><select id="s21c" aria-label="What the legend shows"><option value="">Label + % + value</option><option value="p">Label + %</option><option value="v">Label + value</option><option value="n">Label only</option></select></label></div>'
+'<div class="r s21p"><label><input type="checkbox" id="s21o"> Labels outside the pie, with lines (hides the legend)</label></div>'
+'<div class="r s21m"><label><input type="checkbox" id="s21m"> Show series names (legend)</label></div></div>';
rc.parentElement.before(w);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const setK=(c,f)=>{const k=K(c);f(k);Object.keys(k).length?c.dataset.k=JSON.stringify(k):c.removeAttribute('data-k');sfChartDraw(c);ch.hl();ch.later()};
const prev=ch.onFill;ch.onFill=(c,s)=>{if(prev)prev(c,s);const k=K(c),p=isP(c),multi=c.dataset.s2!=null&&/^(bar|line|area)$/.test(c.dataset.ct);
 w.classList.toggle('hid',!p&&!multi);w.querySelectorAll('.s21p').forEach(e=>e.classList.toggle('hid',!p));w.querySelector('.s21m').classList.toggle('hid',p||!multi);
 q('#s21l').value=k.lg===0?'0':(k.lp||'');q('#s21c').value=k.lc||'';q('#s21o').checked=!!k.op;q('#s21m').checked=k.ml!==0};
q('#s21l').onchange=()=>{const c=cur();if(!c)return;const v=q('#s21l').value;setK(c,k=>{delete k.lp;if(v==='0')k.lg=0;else{delete k.lg;if(v)k.lp=v}});const l=q('#s16lg');if(l)l.checked=v!=='0'};
q('#s21c').onchange=()=>{const c=cur();if(c)setK(c,k=>{const v=q('#s21c').value;v?k.lc=v:delete k.lc})};
q('#s21o').onchange=()=>{const c=cur();if(c)setK(c,k=>{q('#s21o').checked?k.op=1:delete k.op})};
q('#s21m').onchange=()=>{const c=cur();if(c)setK(c,k=>{q('#s21m').checked?delete k.ml:k.ml=0})};
try{document.querySelectorAll('#frame .chart[data-k]').forEach(c=>sfChartDraw(c))}catch(e){}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Legend and labels</h4><table><tr><td>🎛 Edit graph → Whole graph → Legend &amp; labels</td><td>Pie / donut: legend on the right, below or hidden, choose what the legend says, or put the names outside the pie on leader lines. Multi-series graphs: show or hide the series names</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 21',err)}})();
;
/* JS#147 (L20959-21007) */
(()=>{try{
if(window.__sfCh22)return;window.__sfCh22=1;
const q=s=>document.querySelector(s),ch=window.sfCh10,rc=q('#s10rc');if(!ch||!rc||!window.sfChartDraw)return;
const st=m=>{if(window.sfToast)window.sfToast(m);else{const s=q('#stat');if(s)s.textContent=m}};
const rj=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const K=c=>rj(c.dataset.k)||{};
const AX=/^(bar|hbar|line|area|waterfall|combo)$/;
const nums=s=>(s||'').split('|').map(x=>{const v=parseFloat(x);return isFinite(v)?v:0});
const natMax=c=>{const S=[nums(c.dataset.v)];if(c.dataset.s2!=null)S.push(nums(c.dataset.s2));if(c.dataset.s3!=null)S.push(nums(c.dataset.s3));const Y=rj(c.dataset.y)||{};
 if(Y.mode==='stack'&&S.length>1){return Math.max(0,...S[0].map((_,i)=>S.reduce((a,s)=>a+(s[i]||0),0)))}return Math.max(0,...S.flat())};
const NS='http://www.w3.org/2000/svg';
const T=(x,y,s,rot)=>{const t=document.createElementNS(NS,'text');t.setAttribute('x',x);t.setAttribute('y',y);t.setAttribute('text-anchor','middle');if(rot)t.setAttribute('transform','rotate(-90 '+x+' '+y+')');t.setAttribute('style','fill:currentColor;font:600 11px system-ui;opacity:.8');t.textContent=s;return t};
const base=window.sfChartDraw;
window.sfChartDraw=c=>{const k=K(c),ym=AX.test(c.dataset.ct)?+k.ym:0,prev=window.__sfDrag;let own=false;
 if(ym>0&&!(prev&&prev.c===c)){window.__sfDrag={c,mx:Math.max(ym,natMax(c)||1)};own=true}
 try{base(c)}finally{if(own)window.__sfDrag=prev}
 try{if(!AX.test(c.dataset.ct)||(!k.yt&&!k.xt))return;const svg=c.querySelector('svg');if(!svg)return;
  const hb=c.dataset.ct==='hbar',valT=k.yt||'',catT=k.xt||'';
  const vb=(svg.getAttribute('viewBox')||'0 0 480 280').split(/\s+/).map(Number);let[x0,y0,w,h]=vb;
  const left=hb?catT:valT,bottom=hb?valT:catT;
  if(left){x0-=22;w+=22}if(bottom){h+=20}
  svg.setAttribute('viewBox',[x0,y0,w,h].join(' '));
  if(left)svg.appendChild(T(x0+12,y0+(h-(bottom?20:0))/2,left,true));
  if(bottom)svg.appendChild(T(x0+22*(left?1:0)+(w-(left?22:0))/2,y0+h-6,bottom,false))}catch(e){console.warn('axis titles',e)}};
const w=document.createElement('details');w.id='s22';
w.innerHTML='<summary style="cursor:pointer;font-weight:700">Axes: fixed maximum and titles</summary><div style="display:grid;gap:7px;margin-top:7px">'
+'<div class="r"><label class="g"><span>Axis maximum</span><input type="number" id="s22m" min="0" step="any" placeholder="Auto" aria-label="Fixed top of the value axis"></label><button type="button" id="s22a" title="Back to automatic">Auto</button><button type="button" id="s22b" title="Round the biggest value up to a tidy number">Round up</button></div>'
+'<div class="r"><label class="g"><span id="s22l1">Value axis title</span><input type="text" id="s22v" maxlength="30" placeholder="e.g. Revenue ($M)" aria-label="Title of the value axis"></label></div>'
+'<div class="r"><label class="g"><span id="s22l2">Label axis title</span><input type="text" id="s22c" maxlength="30" placeholder="e.g. Quarter" aria-label="Title of the label axis"></label></div>'
+'<p class="hint">A fixed maximum keeps two graphs on the same scale. It can never be lower than your biggest value.</p></div>';
rc.parentElement.before(w);
const cur=()=>{const c=ch.S.c;return c&&c.isConnected?c:null};
const setK=(c,f)=>{const k=K(c);f(k);Object.keys(k).length?c.dataset.k=JSON.stringify(k):c.removeAttribute('data-k');sfChartDraw(c);ch.hl();ch.later()};
const prev=ch.onFill;ch.onFill=(c,s)=>{if(prev)prev(c,s);const ok=AX.test(c.dataset.ct);w.classList.toggle('hid',!ok);if(!ok)return;const k=K(c);
 if(document.activeElement!==q('#s22m'))q('#s22m').value=k.ym||'';if(document.activeElement!==q('#s22v'))q('#s22v').value=k.yt||'';if(document.activeElement!==q('#s22c'))q('#s22c').value=k.xt||'';
 const hb=c.dataset.ct==='hbar';q('#s22l1').textContent=hb?'Value axis (bottom)':'Value axis (left)';q('#s22l2').textContent=hb?'Label axis (left)':'Label axis (bottom)'};
q('#s22m').onchange=()=>{const c=cur();if(!c)return;let v=+q('#s22m').value;const nm=natMax(c);
 if(!(v>0)){setK(c,k=>{delete k.ym});return ch.fill()}
 if(v<nm){v=Math.ceil(nm);st('The maximum cannot be below your biggest value, so it was raised to '+v)}
 setK(c,k=>{k.ym=v});ch.fill()};
q('#s22a').onclick=()=>{const c=cur();if(c){setK(c,k=>{delete k.ym});ch.fill()}};
q('#s22b').onclick=()=>{const c=cur();if(!c)return;const nm=natMax(c)||1,p=Math.pow(10,Math.floor(Math.log10(nm))),m=nm/p,r=(m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*p;setK(c,k=>{k.ym=r});ch.fill()};
q('#s22v').oninput=()=>{const c=cur();if(c)setK(c,k=>{const v=q('#s22v').value.trim();v?k.yt=v:delete k.yt})};
q('#s22c').oninput=()=>{const c=cur();if(c)setK(c,k=>{const v=q('#s22c').value.trim();v?k.xt=v:delete k.xt})};
try{document.querySelectorAll('#frame .chart[data-k]').forEach(c=>sfChartDraw(c))}catch(e){}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Axes</h4><table><tr><td>🎛 Edit graph → Whole graph → Axes</td><td>Fix the top of the value axis so several graphs share one scale (or round it up to a tidy number), and add a title to each axis (units, categories)</td></tr></table>');
}catch(err){console.warn('SlideBeta charts step 22',err)}})();
;
/* JS#148 (L21010-21075) */
(()=>{try{
if(window.__sfCh23)return;window.__sfCh23=1;
const q=s=>document.querySelector(s);if(!window.sfChartSvg||!window.sfChartDraw)return;
const NEW=/^(gauge|radar|funnel)$/;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const r1=n=>Math.round(n*10)/10;
const fmt=v=>{v=+v;return Math.abs(v)>=100||Number.isInteger(v)?String(Math.round(v*10)/10):String(Math.round(v*100)/100)};
const DEFP=['#2563eb','#f59e0b','#10b981','#ef4444','#8b5cf6','#ec4899','#14b8a6','#eab308','#3b82f6','#f97316','#64748b','#84cc16'];
function ctx(L,V,o){const Y=o.y||{},X=o.x||{},FS=+Y.fs||1,CC=o.c||[],PAL=(window.sfPal&&window.sfPal.length?window.sfPal:DEFP),pre=(X.p||'').slice(0,4),suf=(X.s||'').slice(0,4);
 return{Y,X,FS,PAL,col:(i,d)=>CC[i]||d,F:v=>pre+fmt(v)+suf,showV:X.v!==0,
  tx:(x,y,s,a='middle',z=13,x2='')=>`<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" style="fill:currentColor;font:${Math.round(z*FS*10)/10}px system-ui;${x2}">${esc(s)}</text>`}}
const wrap=(g,o)=>{const tt=o.tt||'',tn=o.tn||'';if(!tt&&!tn)return g;const top=tt?30:6,bot=tn?20:4,k=(280-top-bot)/280,txx=(480-480*k)/2;
 return(tt?`<text x="240" y="21" text-anchor="middle" style="fill:currentColor;font:700 17px system-ui">${esc(tt)}</text>`:'')+`<g transform="translate(${txx.toFixed(1)},${top}) scale(${k.toFixed(3)})">${g}</g>`+(tn?`<text x="240" y="275" text-anchor="middle" style="fill:currentColor;opacity:.7;font:12px system-ui">${esc(tn)}</text>`:'')};
const WHITE='font-weight:700;fill:#fff;paint-order:stroke;stroke:#0006;stroke-width:3px';
function gauge(L,V,o){const k=ctx(L,V,o),n=V.length,tot=V.reduce((a,b)=>a+b,0)||1,cx=240,cy=205,R=180,hp=k.Y.hole!=null?Math.min(90,Math.max(20,+k.Y.hole)):62,r0=R*hp/100;let g='',a0=Math.PI;
 const P=(a,r)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
 V.forEach((v,i)=>{const f=v/tot;if(f<=0)return;const a1=a0+f*Math.PI,p1=P(a0,R),p2=P(a1,R),q1=P(a1,r0),q2=P(a0,r0);
  g+=`<path data-pi="${i}" d="M${r1(p1[0])},${r1(p1[1])}A${R},${R} 0 0,1 ${r1(p2[0])},${r1(p2[1])}L${r1(q1[0])},${r1(q1[1])}A${r0},${r0} 0 0,0 ${r1(q2[0])},${r1(q2[1])}Z" style="fill:${k.col(i,k.PAL[i%k.PAL.length])};stroke:var(--bg,#fff);stroke-width:2;stroke-linejoin:round"/>`;
  if(f>=.07&&k.showV){const m=P((a0+a1)/2,(R+r0)/2);g+=k.tx(m[0],m[1]+5,Math.round(f*100)+'%','middle',14,WHITE)}a0=a1});
 const f0=V[0]/tot;g+=k.tx(cx,cy-14,Math.round(f0*100)+'%','middle',54,'font-weight:800')+k.tx(cx,cy+16,L[0]||'','middle',16,'opacity:.75');
 g+=k.tx(cx-(R+r0)/2,cy+20,'0%','middle',11,'opacity:.55')+k.tx(cx+(R+r0)/2,cy+20,'100%','middle',11,'opacity:.55');
 /* legend row */
 const w=L.map(l=>16+String(l).length*6.6*k.FS+18),sum=w.reduce((a,b)=>a+b,0);let lx=Math.max(8,240-sum/2);
 L.forEach((l,i)=>{if(V[i]>0||true){g+=`<rect data-pi="${i}" x="${r1(lx)}" y="246" width="11" height="11" rx="3" style="fill:${k.col(i,k.PAL[i%k.PAL.length])}"/>`+k.tx(lx+16,256,l,'start',12);lx+=w[i]}});
 return wrap(g,o)}
function radar(L,V,o){const k=ctx(L,V,o),n=V.length,cx=240,cy=146,R=96,mx=o.mx>0?o.mx:Math.max(...V,1e-9);let g='';
 const ang=i=>-Math.PI/2+i*2*Math.PI/n,P=(i,r)=>[cx+r*Math.cos(ang(i)),cy+r*Math.sin(ang(i))];
 for(let j=1;j<=4;j++){g+=`<polygon points="${V.map((_,i)=>P(i,R*j/4).map(r1).join(',')).join(' ')}" style="fill:none;stroke:currentColor;opacity:.2"/>`}
 V.forEach((_,i)=>{const p=P(i,R);g+=`<line x1="${cx}" y1="${cy}" x2="${r1(p[0])}" y2="${r1(p[1])}" style="stroke:currentColor;opacity:.2"/>`});
 const pts=V.map((v,i)=>P(i,R*Math.min(1,v/mx))),lc=k.col(0,'var(--ac)');
 g+=`<polygon points="${pts.map(p=>p.map(r1).join(',')).join(' ')}" style="fill:${lc};fill-opacity:.28;stroke:${lc};stroke-width:${k.Y.lw!=null?+k.Y.lw:3};stroke-linejoin:round"/>`;
 pts.forEach((p,i)=>{g+=`<circle data-pi="${i}" cx="${r1(p[0])}" cy="${r1(p[1])}" r="${k.Y.dr!=null?+k.Y.dr:5}" style="fill:${k.col(i,'var(--ac2)')}"/><circle data-pi="${i}" cx="${r1(p[0])}" cy="${r1(p[1])}" r="15" style="fill:#000;fill-opacity:0"/>`;
  if(k.showV){const q2=P(i,Math.max(14,R*Math.min(1,V[i]/mx)-14));g+=k.tx(q2[0],q2[1]+4,k.F(V[i]),'middle',11,'font-weight:700')}
  const lp=P(i,R+20),c=Math.cos(ang(i));g+=k.tx(lp[0],lp[1]+(Math.sin(ang(i))>.6?10:Math.sin(ang(i))<-.6?0:4),L[i],Math.abs(c)<.25?'middle':c>0?'start':'end',13)});
 return wrap(g,o)}
function funnel(L,V,o){const k=ctx(L,V,o),n=V.length,mxv=Math.max(...V,1e-9),top=6,rh=(262)/n,gp=4,MW=400;let g='';
 V.forEach((v,i)=>{const w=Math.max(6,MW*v/mxv),wn=i<n-1?Math.max(6,MW*V[i+1]/mxv):w*.78,y=top+i*rh,x=240-100;const cxx=225;
  const pts=[[cxx-w/2,y],[cxx+w/2,y],[cxx+wn/2,y+rh-gp],[cxx-wn/2,y+rh-gp]];
  const custom=(o.c||[])[i],op=custom?1:Math.max(.45,1-.55*i/Math.max(1,n-1));
  g+=`<polygon data-pi="${i}" points="${pts.map(p=>p.map(r1).join(',')).join(' ')}" style="fill:${k.col(i,'var(--ac)')};fill-opacity:${op}"/>`;
  const fz=Math.max(10,Math.min(15,rh*.42));
  g+=k.tx(cxx,y+(rh-gp)/2+fz*.35,L[i]+(k.showV?' · '+k.F(v):''),'middle',fz,WHITE);
  g+=k.tx(474,y+(rh-gp)/2+4,Math.round(v/(V[0]||1)*100)+'%','end',12,'opacity:.65')});
 return wrap(g,o)}
const o0=window.sfChartSvg,R={gauge,radar,funnel};
window.sfChartSvg=function(t,L,V,o){if(NEW.test(t))return R[t](L,V,o||{});return o0.apply(this,arguments)};
/* the editors' type lists */
const opts='<option value="gauge">Gauge (half donut)</option><option value="radar">Radar</option><option value="funnel">Funnel</option>';
['#s10ty','#cdt'].forEach(s=>{const e=q(s);if(e&&!e.querySelector('option[value="gauge"]'))e.insertAdjacentHTML('beforeend',opts)});
const ch=window.sfCh10;
if(ch){const prev=ch.onFill;ch.onFill=(c,s)=>{if(prev)prev(c,s);const t=c.dataset.ct,P=q('#sf10p');if(!P)return;
 P.querySelectorAll('.fp').forEach(e=>{if(t==='radar'||t==='funnel')e.classList.add('hid')});
 if(NEW.test(t)){const sr=q('#s11n');if(sr&&t==='radar'&&c.dataset.s2!=null){c.removeAttribute('data-s2');c.removeAttribute('data-s3')}}}}
/* insert buttons */
const D={gauge:[['Reached','Remaining'],[72,28]],radar:[['Speed','Power','Range','Comfort','Safety','Price'],[80,65,50,90,70,45]],funnel:[['Visitors','Sign-ups','Trials','Customers'],[1000,420,180,64]]};
const add=(t,l,tp,w,h,msg)=>{try{addfx(`<div class="fx" style="left:${l}px;top:${tp}px;width:${w}px;height:${h}px">${sfChart(t,D[t][0],D[t][1],'width:100%;height:100%')}</div>`);const s=q('#stat');if(s)s.textContent=msg}catch(e){console.warn(e)}};
const anchor=q('#ahbar')||q('#apie')||q('#abr');
const mk=(id,label,f)=>{if(q('#'+id))return null;const b=document.createElement('button');b.className='btn';b.id=id;b.textContent=label;b.onclick=f;return b};
if(anchor){[mk('agauge','+ Gauge',()=>add('gauge',170,110,600,320,'Gauge added: 📊 Graph data edits the parts; the big % is the first part')),
 mk('aradar','+ Radar',()=>add('radar',190,100,560,340,'Radar added: 📊 Graph data edits the axes and values')),
 mk('afunnel','+ Funnel',()=>add('funnel',170,110,620,320,'Funnel added: 📊 Graph data edits the stages')) ].filter(Boolean).reverse().forEach(b=>anchor.after(b))}
const hp=q('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>New graph types</h4><table><tr><td>+ Gauge, + Radar, + Funnel</td><td>Gauge is a half donut whose big number is the first part’s share. Radar compares several measures on spokes. Funnel shows stages that shrink. Switch any graph to them in 📊 Graph data or Edit graph → Whole graph → Type. Click a part to edit its label, value and colour as usual</td></tr></table>');
try{document.querySelectorAll('#frame .chart').forEach(c=>{if(NEW.test(c.dataset.ct))sfChartDraw(c)})}catch(e){}
}catch(err){console.warn('SlideBeta charts step 23',err)}})();
