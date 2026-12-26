/* ===== PowerPoint (.pptx) export — offline, no libraries ===== */
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0};
const enc=new TextEncoder(),xe=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
function zip(files){
 const parts=[],cen=[];let off=0,cs=0;
 for(const [n,d] of files){const nb=enc.encode(n),c=crc(d);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nb.length,true);
  parts.push(new Uint8Array(h.buffer),nb,d);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,nb.length,true);e.setUint32(42,off,true);
  cen.push(new Uint8Array(e.buffer),nb);off+=30+nb.length+d.length;cs+=46+nb.length}
 const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,cs,true);z.setUint32(16,off,true);
 return new Blob([...parts,...cen,new Uint8Array(z.buffer)],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'});
}
const INL=/^(SPAN|B|I|U|S|STRIKE|DEL|INS|STRONG|EM|A|FONT|BR|WBR|SMALL|BIG|SUB|SUP|MARK|CODE|Q|CITE|ABBR|KBD|SAMP|VAR|TIME|LABEL|DFN)$/,hex=c=>(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(n=>(+n|0).toString(16).padStart(2,'0')).join('');
/* Batch 3, step 3: text effects. A run keeps its letter spacing, outline, shadow, gradient fill and strikethrough */
const fxOf=(n,root)=>{for(let a=n;a&&a.nodeType===1;a=a.parentNode){const q=getComputedStyle(a);if((q.webkitBackgroundClip==='text'||q.backgroundClip==='text')&&/gradient\(/.test(q.backgroundImage))return{bi:q.backgroundImage,el:a};if(a===root)break}return null};
const runX=(s,fx)=>({ls:s.letterSpacing,ts:s.textShadow,tf:s.webkitTextFillColor,sw:s.webkitTextStrokeWidth,sk:s.webkitTextStrokeColor,gr:fx?fx.bi:'',sx:s.textDecorationLine.includes('line-through')});
function runsOf(el){const P=[[]];P[0].bl=el;const BK=/^(P|DIV|LI|H[1-6]|BLOCKQUOTE|PRE|UL|OL)$/;const np=bl=>{const a=[];a.bl=bl;P.push(a)};
 const walk=(n,cs,bl)=>n.childNodes.forEach(c=>{if(c.nodeType===3){const t=c.textContent.replace(/[ \n\r\f\v]+/g,' ');if(t.trim()||P[P.length-1].length)P[P.length-1].push([t,cs,fxOf(c.parentNode,el)])}else if(c.nodeType===1){if(c.tagName==='BR')np(bl);else if(c.hasAttribute('data-tab'))P[P.length-1].push(['\t',getComputedStyle(c),null]);else if(BK.test(c.tagName)){np(c);walk(c,getComputedStyle(c),c);np(bl)}else walk(c,getComputedStyle(c),bl)}});walk(el,getComputedStyle(el),el);return P.filter(p=>p.length)}
/* A bullet list becomes one text box with levels and numbers, as PowerPoint makes it. Lists drawn as cards or grids, tilted ones and
   ones that appear point by point keep a box per point */
const ownText=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
function listOf(e,root){
 if(!/^(UL|OL)$/.test(e.tagName))return null;const lis=[...e.querySelectorAll('li')];if(!lis.length)return null;
 for(let a=e;a&&a!==root;a=a.parentElement){const c=getComputedStyle(a);if(c.transform!=='none'||(c.rotate&&c.rotate!=='none')||(c.scale&&c.scale!=='none')||parseInt(c.columnCount)>1)return null}
 if([...e.querySelectorAll('*')].some(x=>x.hasAttribute('data-an')||x.hasAttribute('data-s8')||!(INL.test(x.tagName)||/^(LI|UL|OL)$/.test(x.tagName))))return null;
 for(const u of [e,...e.querySelectorAll('ul,ol')]){if(getComputedStyle(u).display!=='block'||[...u.children].some(c=>c.tagName!=='LI')||ownText(u))return null}
 const O=e.getBoundingClientRect(),q=v=>parseFloat(v)||0,map=new Map();let end=O.top,x0=1/0;
 for(const li of lis){const c=getComputedStyle(li),r=li.getBoundingClientRect(),sub=[...li.children].find(k=>/^(UL|OL)$/.test(k.tagName)),u=li.parentElement,none=c.listStyleType==='none'&&c.listStyleImage==='none';
  if(c.display!=='list-item'||c.opacity!=='1'||c.backgroundImage!=='none'||!/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)||q(c.borderTopWidth)+q(c.borderBottomWidth)+q(c.borderLeftWidth)>0||c.transform!=='none')return null;
  /* text after the sub-list would be read in the wrong order */
  if(sub){let n=sub.nextSibling;for(;n;n=n.nextSibling)if(n.textContent.trim()&&!/^(UL|OL)$/.test(n.nodeName))return null}
  const top=r.top+q(c.paddingTop),left=r.left+q(c.paddingLeft);let lv=0;for(let a=u;a!==e;a=a.parentElement)if(/^(UL|OL)$/.test(a.tagName))lv++;
  const ty=c.listStyleType,num=none?null:{decimal:'arabicPeriod','decimal-leading-zero':'arabicPeriod','lower-alpha':'alphaLcPeriod','lower-latin':'alphaLcPeriod','upper-alpha':'alphaUcPeriod','upper-latin':'alphaUcPeriod','lower-roman':'romanLcPeriod','upper-roman':'romanUcPeriod'}[ty]||null;
  const cs=/^["']/.test(ty)?ty.slice(1,-1).trim():'';
  map.set(li,{list:1,li:!none,num,start:u.tagName==='OL'?u.start:1,ch:{circle:'\u25CB',square:'\u25AA'}[ty]||cs.slice(0,1)||'\u2022',lv:Math.min(lv,8),left,pr:0,ti:0,al:c.textAlign,lh:null,ownLh:c.lineHeight,ownFs:q(c.fontSize),sb:Math.max(0,top-end),sa:0,ys:0,ye:0,tabs:[],def:0});
  x0=Math.min(x0,left-(none?0:22));
  end=sub?sub.getBoundingClientRect().top-q(getComputedStyle(sub).marginTop):r.bottom-q(c.paddingBottom)}
 map.forEach(o=>{o.pl=Math.max(0,o.left-x0-(o.li?22:0))});
 const f=[...map.values()][0];return{map,x:x0,w:O.right-x0,al:f.al,lh:f.ownLh,fs:f.ownFs}}
async function shot(h,th,fi,keep,jpg){
 const cs=getComputedStyle(document.body),v=['--bg','--fg','--ac','--ac2','--cd','--hf','--bf'].map(k=>k+':'+cs.getPropertyValue(k)).join(';');
 const el=document.createElement('div');el.className='slide';if(th)el.dataset.th=th;el.innerHTML=plain(h)+(fi==null?'':ft(fi));
 const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';host.appendChild(el);document.body.appendChild(host);{const c=getComputedStyle(el);el.setAttribute('style',['--bg','--fg','--ac','--ac2','--cd','--hf','--bf'].map(k=>k+':'+c.getPropertyValue(k)).join(';'))}
 const boxes=[],lists=new Map(),scan=e=>{if(e.tagName==='svg'||e.tagName==='STYLE'||!e.textContent.trim())return;if(window.sfT8&&window.sfT8.col&&window.sfT8.col(e)){boxes.push(e);return}if([...e.querySelectorAll('*')].every(x=>INL.test(x.tagName))){boxes.push(e);return}const L=listOf(e,el);if(L){lists.set(e,L);boxes.push(e);return}
  /* words written straight into a box that also holds paragraphs (Enter while typing makes these) stay text */
  if(e!==el&&ownText(e)&&[...e.querySelectorAll('*')].every(x=>INL.test(x.tagName)||/^(P|DIV)$/.test(x.tagName)||(e.tagName==='LI'&&/^(UL|OL|LI)$/.test(x.tagName)))){boxes.push(e);return}[...e.children].forEach(scan)};scan(el);
 const R0=el.getBoundingClientRect(),items=boxes.map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e),L=lists.get(e),was=new Set();
  let eo=1;for(let a=e;a&&a!==el.parentNode;a=a.parentElement)eo*=+getComputedStyle(a).opacity;
  return{x:(L?L.x:r.left)-R0.left,y:r.top-R0.top,w:L?L.w:r.width,h:r.height,li:e.tagName==='LI',al:L?L.al:c.textAlign,lh:L?L.lh:c.lineHeight,fs:L?L.fs:parseFloat(c.fontSize),
   x8:window.sfT8&&window.sfT8.pr?window.sfT8.pr(e,e):null,x8c:window.sfT8&&window.sfT8.col?window.sfT8.col(e):null,P:runsOf(e).map(p=>Object.assign(p.map(([t,s,fx],i)=>{t=s.textTransform==='uppercase'?t.toUpperCase():t;if(i===0)t=t.replace(/^[^\S\t]+/,'');if(i===p.length-1)t=t.replace(/[^\S\t]+$/,'');if(fx&&fx.el&&!keep)fx.el.setAttribute('data-g','1');return Object.assign({t,fs:parseFloat(s.fontSize),c:s.color,b:+s.fontWeight>=600||s.fontWeight==='bold',i:s.fontStyle==='italic',u:s.textDecorationLine.includes('underline'),f:s.fontFamily.split(',')[0].replace(/["']/g,'').trim()},runX(s,fx),{eo})}),{x8:L?(()=>{const o=L.map.get(p.bl.closest('li'));if(!o)return null;if(was.has(o))return Object.assign({},o,{li:false,pl:o.pl+(o.li?22:0),sb:0});was.add(o);return o})():window.sfT8&&window.sfT8.pr?window.sfT8.pr(p.bl,e):null}))}});
 if(!keep)boxes.forEach(e=>e.setAttribute('data-t','1'));
 const css=(await window.sfGetAllCssTextAsync())+'\n[data-t],[data-t] *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0 transparent!important}[data-g],[data-g] *{background-image:none!important}[data-t]::marker,[data-t] li::marker{color:transparent!important}';
 const svg=sfSlideSvg(SFW*2,SFH*2,SFW,SFH,css,new XMLSerializer().serializeToString(el));
 host.remove();
 const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
 const cv=document.createElement('canvas');cv.width=SFW*2;cv.height=SFH*2;const cx=cv.getContext('2d');if(jpg){cx.fillStyle='#fff';cx.fillRect(0,0,SFW*2,SFH*2)}cx.drawImage(img,0,0,SFW*2,SFH*2);
 const blob=await new Promise(r=>jpg?cv.toBlob(r,'image/jpeg',.92):cv.toBlob(r,'image/png'));
 return{png:new Uint8Array(await blob.arrayBuffer()),txt:items.map(o=>o.P.map(p=>p.map(r=>r.t).join('')).join(' ')).join(' '),items};
}
const tb=(o,id)=>{const E=12700,al0={center:'ctr',right:'r',end:'r',justify:'just'},c8=o.x8c;
 const ps=o.P.map(p=>{const x=p.x8||o.x8||null,pli=x?x.li:o.li,ind=pli?22:0,al=al0[x&&x.al?x.al:o.al]||'l',lh=x&&x.lh;
  const ln=lh?(lh[0]==='x'?`<a:lnSpc><a:spcPts val="${Math.round(lh.slice(1)*100)}"/></a:lnSpc>`:`<a:lnSpc><a:spcPct val="${Math.round(lh.slice(1)*100000)}"/></a:lnSpc>`):(/px/.test(o.lh)?`<a:lnSpc><a:spcPct val="${Math.round(parseFloat(x&&x.ownLh?x.ownLh:o.lh)/(x&&x.ownFs||o.fs)/1.2*100000)}"/></a:lnSpc>`:'');
  const sp=x&&(c8||x.list)?`<a:spcBef><a:spcPts val="${Math.round(x.sb*100)}"/></a:spcBef><a:spcAft><a:spcPts val="${Math.round(x.sa*100)}"/></a:spcAft>`:'<a:spcBef><a:spcPts val="0"/></a:spcBef>';
  const tl=x&&x.tabs&&x.tabs.length?`<a:tabLst>${x.tabs.map(t=>`<a:tab pos="${Math.round(t.p*E)}" algn="${{l:'l',c:'ctr',r:'r',d:'dec'}[t.a]||'l'}"/>`).join('')}</a:tabLst>`:'';
  const mL=Math.round(((x?x.pl:0)+ind)*E),mR=x&&x.pr?` marR="${Math.round(x.pr*E)}"`:'',ti=Math.round((-ind+(x?x.ti:0))*E),dt=x&&x.def?` defTabSz="${Math.round(x.def*E)}"`:'';
  return`<a:p><a:pPr${x&&x.lv?` lvl="${x.lv}"`:''} algn="${al}" marL="${mL}"${mR} indent="${ti}"${dt}>${ln}${sp}${pli?(x&&x.num?`<a:buFont typeface="+mj-lt"/><a:buAutoNum type="${x.num}"${x.start>1?` startAt="${x.start}"`:''}/>`:`<a:buFont typeface="Arial"/><a:buChar char="${x&&x.ch?xe(x.ch):'&#8226;'}"/>`):'<a:buNone/>'}${tl}</a:pPr>${p.filter(r=>r.t).map(r=>`<a:r>${(()=>{const q=(window.sfTxFx&&window.sfTxFx(r))||{};return`<a:rPr lang="en-US" sz="${Math.round(r.fs*100)}" b="${+r.b}" i="${+r.i}"${r.u?' u="sng"':''}${q.a||''}>${q.ln||''}${q.fill||`<a:solidFill><a:srgbClr val="${hex(r.c)}">${(()=>{const al=(+((r.c.match(/[\d.]+/g)||[])[3]??1))*(r.eo==null?1:r.eo);return al<.995?`<a:alpha val="${Math.max(0,Math.round(al*1e5))}"/>`:''})()}</a:srgbClr></a:solidFill>`}${q.ef||''}<a:latin typeface="${xe(/system-ui|apple/.test(r.f)?'Calibri':r.f)}"/></a:rPr>`})()}<a:t>${xe(r.t)}</a:t></a:r>`).join('')}</a:p>`}).join('');
 const ind0=o.li?22:0,q0=o.x8,ys=q0&&!c8?q0.ys:0,ye=q0&&!c8?q0.ye:0;
 const X=c8?o.x:(o.x-ind0-4),W=c8?o.w:(o.w+ind0+8),Y=o.y+ys,H=Math.max(1,o.h-ys-ye);
 const bp=c8?`<a:bodyPr wrap="square" lIns="${Math.round(c8.l*E)}" tIns="${Math.round(c8.t*E)}" rIns="${Math.round(c8.r*E)}" bIns="${Math.round(c8.b*E)}" numCol="${c8.n}" spcCol="${Math.round(c8.gap*E)}" anchor="t"><a:noAutofit/></a:bodyPr>`:'<a:bodyPr wrap="square" lIns="50800" tIns="0" rIns="50800" bIns="0" anchor="t"><a:noAutofit/></a:bodyPr>';
 return`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Text ${id-2}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(X*E)}" y="${Math.round(Y*E)}"/><a:ext cx="${Math.round(W*E)}" cy="${Math.round(H*E)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody>${bp}<a:lstStyle/>${ps}</p:txBody></p:sp>`};
async function exportPptx(only){const SL=Array.isArray(only)?only:deck.slides;
 const b=$('#pptx'),old=b.textContent;b.disabled=true;
 try{
  const N=SL.length,shots=[];
  for(let i=0;i<N;i++){b.textContent=`Slide ${i+1}/${N}…`;shots.push(await shot(SL[i].h,SL[i].th,i,false,true))}
  const NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PR='application/vnd.openxmlformats-officedocument.presentationml.';
  const rels=a=>H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${a.map(([i,t,g])=>`<Relationship Id="${i}" Type="${R}/${t}" Target="${g}"/>`).join('')}</Relationships>`;
  const grp='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
  const sl=[],ct=[],pr=[],ids=[];
const _sfTimingXml=(h,slideItems)=>{
 try{
  if(!h||h.indexOf('data-an=')<0)return'';
  const tp=document.createElement('template');tp.innerHTML=h;
  const nodes=[...tp.content.querySelectorAll('[data-an]')];
  if(!nodes.length)return'';
  let cid=2;const pars=[];
  nodes.forEach((el,idx)=>{
   const an=String(el.dataset.an||'fd').toLowerCase();
   const durMs=Math.max(150,Math.min(10000,Math.round((parseFloat(el.dataset.ad)||0.6)*1000)));
   const delayMs=Math.max(0,Math.min(15000,Math.round(((parseFloat(el.dataset.ay)||0)+idx*0.25)*1000)));
   const presetId=an==='fl'?2:an==='zm'?23:an==='wp'?22:an==='bn'?26:10;
   const filt=an==='fl'?'wipe(up)':an==='zm'?'plus(out)':an==='wp'?'wipe(right)':'fade';
   const txt=(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,30);
   let spid=2;
   if(txt&&Array.isArray(slideItems)){
    const hit=slideItems.findIndex(o=>o.P.map(p=>p.map(r=>r.t).join('')).join(' ').indexOf(txt.slice(0,12))>=0);
    if(hit>=0)spid=hit+3;
   }
   const p1=cid++,p2=cid++,p3=cid++,s1=cid++;
   pars.push(`<p:par><p:cTn id="${p1}" fill="hold"><p:stCondLst><p:cond delay="${delayMs}"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="${p2}" presetID="${presetId}" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${idx===0?'clickEffect':'withEffect'}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="${s1}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="${filt}"><p:cBhvr><p:cTn id="${p3}" dur="${durMs}"/><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`);
  });
  return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="${cid++}" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${pars.join('')}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
 }catch(_){return''}
};
  shots.forEach((s,i)=>{const n=i+1,nt=(SL[i].n||'').trim();
   sl.push([`ppt/slides/slide${n}.xml`,enc.encode(H+`<p:sld ${NS}${SL[i].hide?' show="0"':''}><p:cSld><p:spTree>${grp}<p:pic><p:nvPicPr><p:cNvPr id="2" name="Slide ${n}" descr="${(xe(s.txt)).replace(/\s*__SF[A-Z]+\d+__/g,'')}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${SFW*12700}" cy="${SFH*12700}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>${s.items.map((o,j)=>tb(o,j+3)).join('')}</p:spTree></p:cSld>${({mo:'<p:transition spd="slow"><p:fade/></p:transition>',fd:'<p:transition spd="med"><p:fade/></p:transition>',sl:'<p:transition spd="med"><p:push dir="l"/></p:transition>',zm:'<p:transition spd="med"><p:zoom/></p:transition>',wp:'<p:transition spd="med"><p:wipe dir="l"/></p:transition>'})[SL[i].tr||deck.tr]||''}${_sfTimingXml(SL[i].h,s.items)}</p:sld>`)]);
   sl.push([`ppt/slides/_rels/slide${n}.xml.rels`,enc.encode(rels([['rId1','slideLayout','../slideLayouts/slideLayout1.xml'],['rId2','image',`../media/image${n}.jpg`],...(nt?[['rId3','notesSlide',`../notesSlides/notesSlide${n}.xml`]]:[])]))]);
   if(nt){sl.push([`ppt/notesSlides/notesSlide${n}.xml`,enc.encode(H+`<p:notes ${NS}><p:cSld><p:spTree>${grp}<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${nt.split(/\n/).map(l=>`<a:p><a:r><a:rPr lang="en-US"/><a:t>${xe(l)}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp></p:spTree></p:cSld></p:notes>`)]);
    sl.push([`ppt/notesSlides/_rels/notesSlide${n}.xml.rels`,enc.encode(rels([['rId1','notesMaster','../notesMasters/notesMaster1.xml'],['rId2','slide',`../slides/slide${n}.xml`]]))]);
    ct.push(`<Override PartName="/ppt/notesSlides/notesSlide${n}.xml" ContentType="${PR}notesSlide+xml"/>`)}
   sl.push([`ppt/media/image${n}.jpg`,s.png]);
   ct.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="${PR}slide+xml"/>`);
   pr.push([`rId${n+1}`,'slide',`slides/slide${n}.xml`]);ids.push(`<p:sldId id="${256+i}" r:id="rId${n+1}"/>`)});
  const _dp=(()=>{try{return((window.sfColors&&sfColors.palette())||[]).map(c=>String(c).replace('#','').toUpperCase()).filter(h=>/^[0-9A-F]{6}$/.test(h))}catch(e){return[]}})(),_dv=['000000','FFFFFF','1F2937','EEF1F6','2D5BFF','00B3A4','FFB86B','FF4D6D','7C9CFF','3F7D3A','2D5BFF','7C9CFF'];for(let i=0;i<6;i++)if(_dp[i])_dv[4+i]=_dp[i];if(_dp[0]){_dv[10]=_dp[0];_dv[11]=_dp[1]||_dp[0]}
  const clr=['dk1','lt1','dk2','lt2','accent1','accent2','accent3','accent4','accent5','accent6','hlink','folHlink'].map((k,i)=>`<a:${k}><a:srgbClr val="${_dv[i]}"/></a:${k}>`).join('');
  const ln='<a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>',fl='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const theme=H+`<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="SlideBeta"><a:themeElements><a:clrScheme name="SF">${clr}</a:clrScheme><a:fontScheme name="SF"><a:majorFont><a:latin typeface="Georgia"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="SF"><a:fillStyleLst>${fl}${fl}${fl}</a:fillStyleLst><a:lnStyleLst>${ln}${ln}${ln}</a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst>${fl}${fl}${fl}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
  const files=[
   ['[Content_Types].xml',enc.encode(H+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/ppt/presentation.xml" ContentType="${PR}presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${PR}slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${PR}slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/theme/theme2.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="${PR}notesMaster+xml"/>${ct.join('')}</Types>`)],
   ['_rels/.rels',enc.encode(rels([['rId1','officeDocument','ppt/presentation.xml']]))],
   ['ppt/presentation.xml',enc.encode(H+`<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId${N+3}"/></p:notesMasterIdLst><p:sldIdLst>${ids.join('')}</p:sldIdLst><p:sldSz cx="${SFW*12700}" cy="${SFH*12700}"/><p:notesSz cx="6858000" cy="9144000"/>${window.sfSecXml?window.sfSecXml(SL):''}</p:presentation>`)],
   ['ppt/_rels/presentation.xml.rels',enc.encode(rels([['rId1','slideMaster','slideMasters/slideMaster1.xml'],...pr,[`rId${N+2}`,'theme','theme/theme1.xml'],[`rId${N+3}`,'notesMaster','notesMasters/notesMaster1.xml']]))],
   ['ppt/slideMasters/slideMaster1.xml',enc.encode(H+`<p:sldMaster ${NS}><p:cSld><p:spTree>${grp}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`)],
   ['ppt/slideMasters/_rels/slideMaster1.xml.rels',enc.encode(rels([['rId1','slideLayout','../slideLayouts/slideLayout1.xml'],['rId2','theme','../theme/theme1.xml']]))],
   ['ppt/slideLayouts/slideLayout1.xml',enc.encode(H+`<p:sldLayout ${NS} type="blank"><p:cSld name="Blank"><p:spTree>${grp}</p:spTree></p:cSld></p:sldLayout>`)],
   ['ppt/slideLayouts/_rels/slideLayout1.xml.rels',enc.encode(rels([['rId1','slideMaster','../slideMasters/slideMaster1.xml']]))],
   ['ppt/theme/theme1.xml',enc.encode(theme)],['ppt/theme/theme2.xml',enc.encode(theme)],
   ['ppt/notesMasters/notesMaster1.xml',enc.encode(H+`<p:notesMaster ${NS}><p:cSld><p:spTree>${grp}<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg" idx="2"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="1143000"/><a:ext cx="5486400" cy="3086100"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="3"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="4400550"/><a:ext cx="5486400" cy="3600450"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:notesMaster>`)],
   ['ppt/notesMasters/_rels/notesMaster1.xml.rels',enc.encode(rels([['rId1','theme','../theme/theme2.xml']]))],...sl];
  const a=document.createElement('a');a.href=URL.createObjectURL(zip(files));a.download=sfSafeName(deck.name)+'.pptx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 }catch(e){alert('PowerPoint export failed: '+e.message)}
 b.disabled=false;b.textContent=old;
}
$('#pptx').onclick=()=>exportPptx();
/* ===== outline import, find & replace, PNG zip, web page export ===== */
$('#outb').onclick=()=>$('#outd').showModal();
$('#outx').onclick=()=>$('#outd').close();
$('#outk').onclick=()=>{
 const G=[];$('#outt').value.split('\n').map(x=>x.trim()).filter(Boolean).forEach(l=>{if(l[0]==='#')G.push({t:l.replace(/^#+\s*/,''),b:[]});else{if(!G.length)G.push({t:'Untitled',b:[]});G[G.length-1].b.push(l.replace(/^[-*•]\s*/,''))}});
 $('#outd').close();if(!G.length)return;const first=deck.slides.length;
 G.forEach((g,i)=>{const d=document.createElement('div');
  if(i===0&&g.b.length<=1){d.innerHTML=T.title.h;d.querySelector('h1').textContent=g.t;const p=d.querySelector('p');if(g.b[0])p.textContent=g.b[0];else p.remove()}
  else{d.innerHTML=T.content.h;d.querySelector('h2').textContent=g.t;const u=d.querySelector('ul');u.innerHTML='';g.b.forEach(x=>{const li=document.createElement('li');li.textContent=x;u.appendChild(li)})}
  deck.slides.push({h:d.innerHTML})});
 $('#outt').value='';go(first);
};
$('#farb').onclick=async ()=>{
 const f=(await sfPrompt('Find (all slides, ignores case):'));if(!f)return;const r=(await sfPrompt('Replace with:','')),re=new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');if(r===null)return;
 let n=0;const sub=t=>t.replace(re,()=>(n++,r));
 deck.slides.forEach(s=>{const d=document.createElement('div');d.innerHTML=s.h;const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode);
  a.forEach(x=>{if(!/^(STYLE|SCRIPT)$/.test(x.parentNode.tagName))x.textContent=sub(x.textContent)});s.h=d.innerHTML;if(s.n)s.n=sub(s.n)});
 if(n){render();alert(n+' replaced.')}else alert('Nothing found.');
};
$('#spb').onclick=()=>{if(window.sfSpellReview)window.sfSpellReview();else alert('Spelling review is not available yet.')};
$('#png').onclick=async()=>{const b=$('#png'),old=b.textContent;b.disabled=true;
 try{const F=[];for(let i=0;i<deck.slides.length;i++){b.textContent=`Slide ${i+1}/${deck.slides.length}…`;F.push([`slide-${String(i+1).padStart(2,'0')}.png`,(await shot(deck.slides[i].h,deck.slides[i].th,i,true)).png])}
  dl(new Blob([zip(F)],{type:'application/zip'}),fname()+'-slides.zip')}catch(e){alert('Export failed: '+e.message)}
 b.disabled=false;b.textContent=old};
$('#web').onclick=async()=>{
 const css=(await window.sfGetAllCssTextAsync());
 let vis=deck.slides.map((s,i)=>[s,i]).filter(([s])=>!s.hide);if(!vis.length)vis=deck.slides.map((s,i)=>[s,i]);
 const S=JSON.stringify(vis.map(([s,i])=>plain(s.h)+ft(i))).replace(/</g,'\\u003c'),TH=JSON.stringify(vis.map(([s])=>s.th||'')),TRS=JSON.stringify(vis.map(([s])=>{const q=s.tr||deck.tr||'';return q==='none'?'':q}));
 const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${xe(deck.name)}</title><style>${css}
:root{--sw:${SFW}px;--sh:${SFH}px}
html,body{margin:0;height:100%;background:#000;overflow:hidden;display:block}#v{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;cursor:pointer}#v .slide{transform-origin:center;flex:none}</style></head><body data-th="${deck.theme}"><div id="v"></div><script>
${(window.sfMorph&&vis.some(([s])=>(s.tr||deck.tr)==='mo'))?'<'+'script>'+window.sfMorph.src+'<'+'/script><'+'script>':''}const S=${S},TH=${TH},TRS=${TRS},TR=${JSON.stringify(deck.tr||'')},AU=${+deck.auto||0},LP=${deck.loop?1:0};let i=0;const v=document.getElementById("v");
function show(){var SN=null;try{if(typeof sfMorphSnap==="function"&&TRS[i]==="mo")SN=sfMorphSnap(v.firstChild)}catch(e){}v.innerHTML='<div class="slide"'+(TH[i]?' data-th="'+TH[i]+'"':'')+'>'+S[i]+'</div>';const s=v.firstChild;if(TRS[i])s.style.animation=TRS[i]+' .5s ease';s.querySelectorAll('[data-an]').forEach((el,k)=>el.style.animation='an'+el.dataset.an+' '+(el.dataset.ad||.6)+'s '+(el.dataset.ae||'ease')+' '+(.3+(+el.dataset.ay||0)+k*.4)+'s both');fit();if(SN)try{sfMorphRun(SN,v.firstChild,v,${(window.sfMorph&&window.sfMorph.ms&&window.sfMorph.ms())||700})}catch(e){}clearTimeout(window._a);if(AU>0)window._a=setTimeout(()=>{if(i<S.length-1)i++;else if(LP)i=0;else return;show()},AU*1000)}
function fit(){const s=v.firstChild;s.style.transform="scale("+Math.min(innerWidth/${SFW},innerHeight/${SFH})+")"}
addEventListener("keydown",e=>{if(["ArrowRight","ArrowDown"," ","PageDown"].includes(e.key))i=Math.min(S.length-1,i+1);else if(["ArrowLeft","ArrowUp","PageUp"].includes(e.key))i=Math.max(0,i-1);else if(e.key==="Home")i=0;else if(e.key==="End")i=S.length-1;else return;show()});
v.onclick=e=>{i=e.clientX<innerWidth/4?Math.max(0,i-1):Math.min(S.length-1,i+1);show()};
let tx=0;v.ontouchstart=e=>{tx=e.touches[0].clientX};v.ontouchend=e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60){e.preventDefault();i=d<0?Math.min(S.length-1,i+1):Math.max(0,i-1);show()}};
addEventListener("resize",fit);show();
<\/script>


</body></html>`;
 dl(new Blob([html],{type:'text/html'}),fname()+'.html');
};
window.sfZipBlob=zip;window.sfShot=shot;
