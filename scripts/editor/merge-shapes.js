;
/* JS#323 id=sf_s4_js (L33046-33231) */
/* Step 4 · Merge shapes and Crop to shape (like PowerPoint Shape Format > Merge Shapes and Picture Format > Crop > Crop to Shape).
   Select two or more shapes (Shift+click, or drag a box round them) and press Union, Combine, Fragment, Intersect or Subtract (Insert tab, or the "Merge" chip). The result is one real editable shape (fill, outline, gradient, text) with the outer edge and any holes worked out exactly.
   Pictures: select a picture and a shape, press Intersect to keep only the part inside the shape, or Subtract to cut the shape out of the picture. "Crop to shape…" shapes a picture with any of the ~60 library shapes. "Remove crop" brings the full picture back. Undo works for every step. */
(function(){try{
if(window.sfMerge||!window.polygonClipping)return;
var PC=window.polygonClipping,Q={},KEEP=true,slideOf=function(){return document.querySelector('#frame .slide')};
function $(s,r){return (r||document).querySelector(s)}
function say(m){try{window.sfPlan&&sfPlan.toast?sfPlan.toast(m):($('#stat').textContent=m)}catch(e){}}
function pre(){try{_fc()}catch(e){}try{lt=0;hpush();lt=0}catch(e){}}
function post(){try{lt=0}catch(e){}try{commit()}catch(e){}}

/* ---------- path flattening (exact for lines, 16 steps per curve, 5 degree steps per arc) ---------- */
function flat(d){var rings=[],cur=null,x=0,y=0,sx=0,sy=0,pcx=0,pcy=0,pc='',i=0,cmd='';
 var tk=String(d).match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)||[];
 function num(){return parseFloat(tk[i++])}
 function end(){if(cur&&cur.length>2)rings.push(cur);cur=null}
 function mv(a,b){end();x=sx=a;y=sy=b;cur=[[x,y]]}
 function ln(a,b){if(!cur)cur=[[x,y]];x=a;y=b;cur.push([x,y])}
 function cub(x1,y1,x2,y2,x3,y3){if(!cur)cur=[[x,y]];for(var k=1;k<=16;k++){var t=k/16,u=1-t;cur.push([u*u*u*x+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3,u*u*u*y+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3])}x=x3;y=y3}
 function qua(x1,y1,x2,y2){if(!cur)cur=[[x,y]];for(var k=1;k<=12;k++){var t=k/12,u=1-t;cur.push([u*u*x+2*u*t*x1+t*t*x2,u*u*y+2*u*t*y1+t*t*y2])}x=x2;y=y2}
 function arc(rx,ry,phi,fa,fs,x2,y2){var x1=x,y1=y;if(!rx||!ry){ln(x2,y2);return}rx=Math.abs(rx);ry=Math.abs(ry);var p=phi*Math.PI/180,c=Math.cos(p),s=Math.sin(p),dx=(x1-x2)/2,dy=(y1-y2)/2,xp=c*dx+s*dy,yp=-s*dx+c*dy,l=xp*xp/(rx*rx)+yp*yp/(ry*ry);
  if(l>1){var q=Math.sqrt(l);rx*=q;ry*=q}
  var n=rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp,dn=rx*rx*yp*yp+ry*ry*xp*xp,co=Math.sqrt(Math.max(0,n/dn))*(fa===fs?-1:1),cxp=co*rx*yp/ry,cyp=-co*ry*xp/rx,cx=c*cxp-s*cyp+(x1+x2)/2,cy=s*cxp+c*cyp+(y1+y2)/2,
  t1=Math.atan2((yp-cyp)/ry,(xp-cxp)/rx),t2=Math.atan2((-yp-cyp)/ry,(-xp-cxp)/rx),dt=t2-t1;
  if(!fs&&dt>0)dt-=2*Math.PI;else if(fs&&dt<0)dt+=2*Math.PI;
  var N=Math.max(4,Math.ceil(Math.abs(dt)/(Math.PI/36)));if(!cur)cur=[[x1,y1]];
  for(var k=1;k<=N;k++){var th=t1+dt*k/N,ex=rx*Math.cos(th),ey=ry*Math.sin(th);cur.push(k===N?[x2,y2]:[c*ex-s*ey+cx,s*ex+c*ey+cy])}x=x2;y=y2}
 while(i<tk.length){var t=tk[i];
  if(/[a-zA-Z]/.test(t)){cmd=t;i++;if(cmd==='Z'||cmd==='z'){x=sx;y=sy;end();pc='';continue}}else if(!cmd)break;
  var rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase(),ox=rel?x:0,oy=rel?y:0,a,b,x1,y1,x2,y2;
  if(C==='M'){mv(num()+ox,num()+oy);cmd=rel?'l':'L';pc=''}
  else if(C==='L'){ln(num()+ox,num()+oy);pc=''}
  else if(C==='H'){ln(num()+ox,y);pc=''}
  else if(C==='V'){ln(x,num()+oy);pc=''}
  else if(C==='C'){x1=num()+ox;y1=num()+oy;x2=num()+ox;y2=num()+oy;a=num()+ox;b=num()+oy;cub(x1,y1,x2,y2,a,b);pcx=x2;pcy=y2;pc='C'}
  else if(C==='S'){x2=num()+ox;y2=num()+oy;a=num()+ox;b=num()+oy;x1=pc==='C'?2*x-pcx:x;y1=pc==='C'?2*y-pcy:y;cub(x1,y1,x2,y2,a,b);pcx=x2;pcy=y2;pc='C'}
  else if(C==='Q'){x1=num()+ox;y1=num()+oy;a=num()+ox;b=num()+oy;qua(x1,y1,a,b);pcx=x1;pcy=y1;pc='Q'}
  else if(C==='T'){a=num()+ox;b=num()+oy;x1=pc==='Q'?2*x-pcx:x;y1=pc==='Q'?2*y-pcy:y;qua(x1,y1,a,b);pcx=x1;pcy=y1;pc='Q'}
  else if(C==='A'){var rx=num(),ry=num(),ph=num(),fa=num(),fs=num();arc(rx,ry,ph,fa?1:0,fs?1:0,num()+ox,num()+oy);pc=''}
  else break}
 end();return rings}
function ellipseRing(cx,cy,rx,ry){var r=[];for(var k=0;k<72;k++){var a=k/72*2*Math.PI;r.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return r}
function rrectRing(x,y,w,h,rx,ry){rx=Math.min(rx,w/2);ry=Math.min(ry,h/2);if(rx<=0||ry<=0)return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];var r=[],cs=[[x+w-rx,y+ry,-90],[x+w-rx,y+h-ry,0],[x+rx,y+h-ry,90],[x+rx,y+ry,180]];
 cs.forEach(function(c){for(var k=0;k<=8;k++){var a=(c[2]+k*90/8)*Math.PI/180;r.push([c[0]+rx*Math.cos(a),c[1]+ry*Math.sin(a)])}});return r}
function ringsToMP(rings){var mp=null;rings.forEach(function(r){if(r.length<3)return;try{var p=[[r]];mp=mp?PC.xor(mp,p):p}catch(e){}});return mp||[]}
function uni(list){list=list.filter(function(m){return m&&m.length});if(!list.length)return[];if(list.length===1)return list[0];return PC.union.apply(PC,list)}

/* ---------- SVG markup (library shapes) to a multipolygon in 0..100 space ---------- */
function markupMP(markup){var t=document.createElement('div');t.innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>';var parts=[];
 [].forEach.call(t.querySelector('svg').children,function(k){var tg=k.tagName.toLowerCase();if(k.getAttribute('fill')==='none')return;var g=function(n,d){var v=parseFloat(k.getAttribute(n));return isNaN(v)?d:v},rings=[];
  if(tg==='path')rings=flat(k.getAttribute('d')||'');
  else if(tg==='polygon'){var n=(k.getAttribute('points')||'').trim().split(/[\s,]+/).map(parseFloat),r=[];for(var j=0;j+1<n.length;j+=2)r.push([n[j],n[j+1]]);rings=[r]}
  else if(tg==='rect'){var rx=g('rx',0),ry=g('ry',rx);rings=[rrectRing(g('x',0),g('y',0),g('width',0),g('height',0),rx,ry)]}
  else if(tg==='ellipse')rings=[ellipseRing(g('cx',0),g('cy',0),g('rx',0),g('ry',0))];
  else if(tg==='circle')rings=[ellipseRing(g('cx',0),g('cy',0),g('r',0),g('r',0))];
  var mp=ringsToMP(rings);if(mp.length)parts.push(mp)});
 return uni(parts)}

/* ---------- element geometry in slide pixels ---------- */
function rotOf(e){var m=/rotate\(([-\d.]+)deg\)/.exec(e.style.transform||'');return m?+m[1]:0}
function geo(e){var S=slideOf(),tr=e.style.transform||'';
 if(/translate|scale|matrix/.test(tr)){var sr=S.getBoundingClientRect(),k=sr.width/(S.offsetWidth||1)||1,r=e.getBoundingClientRect();return{x:(r.left-sr.left)/k,y:(r.top-sr.top)/k,w:r.width/k,h:r.height/k,a:0}}
 return{x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight,a:rotOf(e)}}
function mapMP(mp,f){return mp.map(function(p){return p.map(function(r){return r.map(f)})})}
function toSlide(mp,g){var a=g.a*Math.PI/180,c=Math.cos(a),s=Math.sin(a),cx=g.x+g.w/2,cy=g.y+g.h/2;if(!a)return mp;return mapMP(mp,function(p){var dx=p[0]-cx,dy=p[1]-cy;return[cx+dx*c-dy*s,cy+dx*s+dy*c]})}
function toLocal(mp,g){var a=-g.a*Math.PI/180,c=Math.cos(a),s=Math.sin(a),cx=g.x+g.w/2,cy=g.y+g.h/2;return mapMP(mp,function(p){var dx=p[0]-cx,dy=p[1]-cy,rx=cx+dx*c-dy*s,ry=cy+dx*s+dy*c;return[rx-g.x,ry-g.y]})}
function isPic(e){return e.tagName==='IMG'||(!e.hasAttribute('data-sfr-shape')&&!!e.querySelector&&!!e.querySelector('img')&&!(e.textContent||'').trim())}
function cv(t,dim){t=String(t||'0');return/%$/.test(t)?parseFloat(t)/100*dim:parseFloat(t)||0}
function localMP(e,g){var w=g.w,h=g.h;
 if(e.hasAttribute('data-sfr-shape')){var svg=e.querySelector('svg'),mp=svg?markupMP(svg.innerHTML):[];
  if(!mp.length)return[[[[0,0],[w,0],[w,h],[0,h]]]];var tf=svg.style.transform||'',fx=/scaleX\(-1\)/.test(tf),fy=/scaleY\(-1\)/.test(tf);
  return mapMP(mp,function(p){return[(fx?100-p[0]:p[0])/100*w,(fy?100-p[1]:p[1])/100*h]})}
 var cs=getComputedStyle(e),cp=e.style.clipPath||cs.clipPath||'',m=/polygon\(\s*(?:evenodd\s*,|nonzero\s*,)?\s*(.*)\)\s*$/.exec(cp);
 if(m){var pts=m[1].split(',').map(function(s){var t=s.trim().split(/\s+/);return[cv(t[0],w),cv(t[1],h)]});return pts.length>2?[[pts]]:[]}
 var br=cs.borderTopLeftRadius||'0px',v=parseFloat(br)||0;
 if(/%$/.test(br)&&v>=50)return[[ellipseRing(w/2,h/2,w/2,h/2)]];
 if(/%$/.test(br))v=v/100*Math.min(w,h);
 return[[rrectRing(0,0,w,h,v,v)]]}
function toMP(e){var g=geo(e);return toSlide(mapMP(localMP(e,g),function(p){return[p[0]+g.x,p[1]+g.y]}),g)}

/* ---------- look of the source shape (fill, gradient, outline, text) ---------- */
function hex(c){var m=/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,\/]+([\d.]+))?/.exec(c||'');if(!m)return c;if(m[4]!==undefined&&+m[4]===0)return 'transparent';return '#'+[1,2,3].map(function(i){return('0'+(+m[i]).toString(16)).slice(-2)}).join('')}
function lookOf(e){var o={f:'#2a5bff',s:'#1a3fb0',w:'2',op:e.style.opacity,fl:e.style.filter,tx:'',tc:'#ffffff',ts:'20px'};
 if(e.hasAttribute('data-sfr-shape')){var P=function(n){return e.style.getPropertyValue(n).trim()};o.f=P('--sfr-f')||o.f;o.s=P('--sfr-s')||o.s;o.w=P('--sfr-w')||o.w;var sv=e.querySelector('svg');
  if(sv&&/^url\(/.test(sv.style.fill)){var df=sv.querySelector('defs');if(df){o.defs=df.outerHTML;o.fill=sv.style.fill;o.g=e.dataset.sfrg}}
  var t=e.querySelector('[contenteditable]');if(t){o.tx=t.innerHTML;o.tc=t.style.color||o.tc;o.ts=t.style.fontSize||o.ts}return o}
 var cs=getComputedStyle(e),bg=cs.backgroundColor;
 if(bg&&!/rgba\(0, 0, 0, 0\)|transparent/.test(bg))o.f=hex(bg);
 else{var cl=(cs.backgroundImage||'').match(/rgba?\([^)]+\)/g);if(cl&&cl.length>=2){var id='sfm'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);o.defs='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+hex(cl[0])+'"/><stop offset="1" stop-color="'+hex(cl[cl.length-1])+'"/></linearGradient></defs>';o.fill='url(#'+id+')';o.g=hex(cl[cl.length-1]);o.f=hex(cl[0])}else if(cl)o.f=hex(cl[0])}
 var bw=parseFloat(cs.borderTopWidth)||0;if(bw>0&&cs.borderTopStyle!=='none'){o.s=hex(cs.borderTopColor);o.w=String(bw)}else o.w='0';
 var tt=(e.textContent||'').trim();if(tt&&!e.querySelector('img')){o.tx=e.innerHTML;o.tc=e.style.color||hex(cs.color);o.ts=e.style.fontSize||cs.fontSize}return o}

/* ---------- build a real editable shape from a multipolygon ---------- */
function area(r){var a=0;for(var i=0;i<r.length;i++){var p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a/2)}
function polyArea(p){var a=area(p[0]);for(var i=1;i<p.length;i++)a-=area(p[i]);return a}
function makeShape(mp,look,tag){var xs=[],ys=[];mp.forEach(function(p){p[0].forEach(function(q){xs.push(q[0]);ys.push(q[1])})});
 var x0=Math.min.apply(0,xs),y0=Math.min.apply(0,ys),w=Math.max(1,Math.max.apply(0,xs)-x0),h=Math.max(1,Math.max.apply(0,ys)-y0),r2=function(n){return Math.round(n*100)/100},dd=[];
 mp.forEach(function(p){p.forEach(function(r){dd.push('M'+r.map(function(q){return r2((q[0]-x0)/w*100)+' '+r2((q[1]-y0)/h*100)}).join(' L')+'Z')})});
 var d=document.createElement('div');d.setAttribute('data-sfr-shape','Merged/'+tag);
 d.style.cssText='position:absolute;left:'+r2(x0)+'px;top:'+r2(y0)+'px;width:'+r2(w)+'px;height:'+r2(h)+'px;--sfr-f:'+look.f+';--sfr-s:'+look.s+';--sfr-w:'+look.w+(look.op?';opacity:'+look.op:'')+(look.fl?';filter:'+look.fl:'');
 if(look.g)d.dataset.sfrg=look.g;
 d.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:'+(look.fill||'var(--sfr-f)')+';stroke:var(--sfr-s);stroke-width:var(--sfr-w);stroke-linejoin:round" data-sfrk="Merged/'+tag+'">'+(look.defs||'')+'<path fill-rule="evenodd" vector-effect="non-scaling-stroke" d="'+dd.join(' ')+'"/></svg><div contenteditable="true" style="position:absolute;inset:8%;display:flex;align-items:center;justify-content:center;text-align:center;color:'+look.tc+';font:600 '+look.ts+' system-ui;outline:none;overflow:hidden">'+(look.tx||'')+'</div>';
 return d}

/* ---------- crop a picture (or any block) to a multipolygon given in its own pixels ---------- */
function applyClip(el,mp,g){var w=g.w,h=g.h;mp=PC.intersection(mp,[[[[0,0],[w,0],[w,h],[0,h]]]]);mp=mp.filter(function(p){return polyArea(p)>2});if(!mp.length)return false;
 if(el.dataset.sfcrop==null){el.dataset.sfcrop='1';el.dataset.sfcropOrig=el.style.clipPath||''}
 var cl=function(n){return Math.round(n*100)/100};
 if(mp.length===1&&mp[0].length===1){var pts=mp[0][0].map(function(p){return cl(p[0]/w*100)+'% '+cl(p[1]/h*100)+'%'});el.style.clipPath='polygon('+pts.join(',')+')';el.style.webkitClipPath=el.style.clipPath;el.style.maskImage=el.style.webkitMaskImage='';return true}
 var dd=mp.map(function(p){return p.map(function(r){return'M'+r.map(function(q){return cl(q[0])+' '+cl(q[1])}).join(' L')+'Z'}).join(' ')}).join(' '),
 svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><path fill-rule="evenodd" d="'+dd+'"/></svg>',u='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
 el.style.clipPath=el.style.webkitClipPath='';el.style.maskImage=el.style.webkitMaskImage=u;el.style.maskSize=el.style.webkitMaskSize='100% 100%';el.style.maskRepeat=el.style.webkitMaskRepeat='no-repeat';return true}
function uncrop(el){if(el.dataset.sfcrop==null)return false;el.style.clipPath=el.dataset.sfcropOrig||'';el.style.webkitClipPath=el.style.clipPath;el.style.maskImage=el.style.webkitMaskImage=el.style.maskSize=el.style.webkitMaskSize=el.style.maskRepeat=el.style.webkitMaskRepeat='';delete el.dataset.sfcrop;delete el.dataset.sfcropOrig;if(!el.getAttribute('style'))el.removeAttribute('style');return true}

/* ---------- the five merge operations ---------- */
function selected(){var s=[];try{s=window.sfq2.current()||[]}catch(e){}return s.filter(function(e){return e&&e.parentNode&&!e.hasAttribute('data-lock')}).sort(function(a,b){return a.compareDocumentPosition(b)&4?-1:1})}
function sel(list){try{window.sfq2.set(list)}catch(e){}}
function place(srcs,els){var top=srcs[srcs.length-1],ref=top.nextSibling;while(ref&&srcs.indexOf(ref)>=0)ref=ref.nextSibling;var p=top.parentNode;srcs.forEach(function(e){e.remove()});els.forEach(function(n){p.insertBefore(n,ref)})}
var NAME={union:'Union',combine:'Combine',fragment:'Fragment',intersect:'Intersect',subtract:'Subtract',subtractTop:'Subtract'};
function run(op){var S=slideOf();if(!S)return false;var list=selected();
 if(list.length<2){say('Select two or more shapes first (Shift+click, or drag a box round them), then choose '+(NAME[op]||op));return false}
 var pics=list.filter(isPic),shp=list.filter(function(e){return!isPic(e)});
 try{
 if(pics.length){
  if(pics.length>1||!shp.length||(op!=='intersect'&&op!=='subtract'&&op!=='subtractTop')){say('A picture can be cropped (Intersect) or cut (Subtract) by shapes. Select one picture and one or more shapes.');return false}
  var pic=pics[0],g=geo(pic),stencil=uni(shp.map(toMP)),loc=toLocal(stencil,g),full=[[[[0,0],[g.w,0],[g.w,g.h],[0,g.h]]]],
  mp=op==='intersect'?PC.intersection(full,loc):PC.difference(full,loc);
  pre();if(!applyClip(pic,mp,g)){say(op==='intersect'?'The shape does not overlap the picture':'Nothing would be left of the picture');return false}
  shp.forEach(function(e){e.remove()});post();sel([pic]);say((op==='intersect'?'Picture cropped to the shape':'Shape cut out of the picture')+' (Remove crop brings it back)');return true}
 var mps=shp.map(toMP),res=null,base=op==='subtractTop'?shp.length-1:0;
 if(op==='fragment'){var fr=[{mp:mps[0],src:shp[0]}];
  for(var i=1;i<mps.length;i++){var nf=[],rest=mps[i];fr.forEach(function(f){var a=PC.intersection(f.mp,mps[i]),b=PC.difference(f.mp,mps[i]);if(a.length)nf.push({mp:a,src:shp[i]});if(b.length)nf.push({mp:b,src:f.src});});
   var covered=uni(fr.map(function(f){return f.mp}));rest=PC.difference(mps[i],covered);if(rest.length)nf.push({mp:rest,src:shp[i]});fr=nf}
  var out=[];fr.forEach(function(f){f.mp.forEach(function(p){if(polyArea(p)>4)out.push({mp:[p],src:f.src})})});
  if(out.length<2){say('Fragment needs shapes that overlap');return false}if(out.length>80){say('That would make '+out.length+' pieces. Select fewer shapes');return false}
  pre();var looks=new Map(),nodes=out.map(function(o){var lk=looks.get(o.src);if(!lk){lk=lookOf(o.src);looks.set(o.src,lk)}return makeShape(o.mp,Object.assign({},lk,{tx:''}),'fragment')});
  place(list,nodes);post();sel(nodes);say('Fragment: '+list.length+' shapes split into '+nodes.length+' pieces');return true}
 if(op==='union')res=PC.union.apply(PC,mps);
 else if(op==='combine')res=PC.xor.apply(PC,mps);
 else if(op==='intersect')res=PC.intersection.apply(PC,mps);
 else{var others=mps.filter(function(m,i){return i!==base});res=PC.difference.apply(PC,[mps[base]].concat(others))}
 res=(res||[]).filter(function(p){return polyArea(p)>2});
 if(!res.length){say(op==='intersect'?'These shapes do not overlap':'Nothing would be left of the shape');return false}
 pre();var node=makeShape(res,lookOf(shp[op==='subtractTop'?shp.length-1:0]),op);place(list,[node]);post();sel([node]);
 say(NAME[op]+': '+list.length+' shapes became 1 shape'+(res.length>1?' ('+res.length+' parts)':''));return true
 }catch(err){try{console.error('merge',err)}catch(_){}say('Could not merge these shapes (try simpler or slightly different shapes)');return false}}

/* ---------- Crop to shape gallery ---------- */
var CAT='Basic',dlg=null,SHP=function(){return(window.sfr04&&sfr04.shapes)||{}};
function cropWith(k){var list=selected(),el=list[0];if(list.length!==1||!el){say('Select one picture first');return}
 if(el.hasAttribute('data-sfr-shape')){say('Crop to shape is for pictures and blocks. Use Merge shapes for shapes');return}
 var c=k.split('/'),mk=SHP()[c[0]]&&SHP()[c[0]][c[1]],mp=mk&&markupMP(mk);if(!mp||!mp.length){say('That shape is not available');return}
 var g=geo(el),s=KEEP?Math.min(g.w,g.h)/100:0,ox=KEEP?(g.w-100*s)/2:0,oy=KEEP?(g.h-100*s)/2:0;
 var loc=mapMP(mp,function(p){return KEEP?[ox+p[0]*s,oy+p[1]*s]:[p[0]/100*g.w,p[1]/100*g.h]});
 pre();uncrop(el);if(!applyClip(el,loc,g)){say('Could not crop to that shape');return}post();say('Cropped to '+c[1]+' (Remove crop brings the whole picture back)')}
function thumb(markup){return'<svg viewBox="0 0 100 100" style="width:100%;height:100%;fill:#2a5bff;stroke:#1a3fb0;stroke-width:3">'+markup+'</svg>'}
function openCrop(){var list=selected();if(list.length!==1||list[0].hasAttribute('data-sfr-shape')){say('Select one picture first, then choose Crop to shape');return}
 if(!dlg){dlg=document.createElement('dialog');dlg.id='sfm_dlg';dlg.style.cssText='width:min(440px,94vw);max-height:80vh;border:1px solid #8886;border-radius:14px;background:var(--ub,#fff);color:var(--uf,#111);padding:12px;font:12px system-ui';
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});document.body.appendChild(dlg);
  }
 var cats=Object.keys(SHP());if(!cats.length){say('Shape library not loaded');return}
 function draw(){var S=SHP();dlg.innerHTML='<b style="font-size:14px">Crop to shape</b><div class="tb">'+cats.map(function(c){return'<button type="button" data-c="'+c+'"'+(c===CAT?' class="on"':'')+'>'+c+'</button>'}).join('')+'</div><div class="gd">'+Object.keys(S[CAT]).map(function(n){return'<button type="button" title="'+n+'" data-k="'+CAT+'/'+n+'">'+thumb(S[CAT][n])+'</button>'}).join('')+'</div><label style="display:flex;gap:6px;align-items:center;margin:10px 0 6px"><input type="checkbox" id="sfm_keep"'+(KEEP?' checked':'')+'> Keep proportions (centred, so a circle stays round)</label><div style="display:flex;gap:6px;justify-content:flex-end"><button type="button" class="btn" data-x="u">Remove crop</button><button type="button" class="btn" data-x="c">Close</button></div>';
  dlg.querySelector('#sfm_keep').onchange=function(){KEEP=this.checked};
  dlg.onclick=function(e){var b=e.target.closest('button');if(e.target===dlg){dlg.close();return}if(!b)return;if(b.dataset.c){CAT=b.dataset.c;draw()}else if(b.dataset.k){cropWith(b.dataset.k);dlg.close()}else if(b.dataset.x==='c')dlg.close();else if(b.dataset.x==='u'){removeCrop();dlg.close()}}}
 draw();dlg.showModal()}
function removeCrop(){var list=selected();if(!list.length){say('Select a cropped picture first');return false}var n=0;pre();list.forEach(function(e){if(uncrop(e))n++});if(!n){say('Nothing to uncrop on the selected item');return false}post();say('Crop removed');return true}

/* ---------- buttons, Merge chip, ribbon group, help ---------- */
var st=document.createElement('style');st.textContent='#sfm_dlg .tb{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0}#sfm_dlg .tb button{padding:3px 9px;border:1px solid #8886;border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer}#sfm_dlg .tb button.on{background:#2a5bff;color:#fff;border-color:#2a5bff}#sfm_dlg .gd{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-height:44vh;overflow:auto}#sfm_dlg .gd button{aspect-ratio:1;padding:4px;border:1px solid #8884;border-radius:8px;background:transparent;cursor:pointer}#sfm_dlg .gd button:hover{background:#2a5bff22}#sfm_pop{position:fixed;left:12px;bottom:46px;display:none;flex-direction:column;gap:3px;z-index:156;padding:8px;width:min(230px,92vw);background:var(--panel,#fff);color:inherit;border:1px solid #8886;border-radius:12px;box-shadow:0 10px 30px #0004;font:12px system-ui}#sfm_pop.on{display:flex}#sfm_pop button{padding:5px 8px;border:1px solid #8886;border-radius:6px;background:transparent;color:inherit;font:inherit;cursor:pointer;text-align:left}#sfm_pop button:hover{background:#2a5bff22}#sfm_pop p{margin:2px 0 4px;opacity:.75;line-height:1.35}';document.head.appendChild(st)
var tools=$('#tools'),LAB=[['⊔ Union','union','Union: join the selected shapes into one outline'],['⊕ Combine','combine','Combine: keep the outline of all shapes but cut out the overlapping parts'],['✂ Fragment','fragment','Fragment: split the selected shapes into separate pieces along every overlap'],['⊓ Intersect','intersect','Intersect: keep only where the shapes overlap. With a picture: crop the picture to the shape'],['⊖ Subtract','subtract','Subtract: cut the upper shapes out of the bottom shape. With a picture: cut the shape out of the picture']];
function tb(t,tt,fn){if(!tools)return;var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=t;b.title=tt;b.onclick=fn;tools.appendChild(b)}
LAB.forEach(function(l){tb(l[0],l[2],function(){run(l[1])})});
tb('⊖ Subtract (top)','Subtract the other shapes from the top-most shape instead of the bottom one',function(){run('subtractTop')});
tb('Crop to shape…','Crop the selected picture to a shape (like PowerPoint Crop to Shape)',openCrop);tb('Remove crop','Bring back the whole picture',removeCrop);
var pop=document.createElement('div');pop.id='sfm_pop';pop.innerHTML='<b>Merge shapes</b><p>Select 2+ shapes (Shift+click or drag a box), then pick an operation. With a picture and a shape: Intersect crops, Subtract cuts out.</p>';
LAB.concat([['⊖ Subtract (top)','subtractTop','Subtract from the top-most shape']]).forEach(function(l){var b=document.createElement('button');b.type='button';b.textContent=l[0];b.title=l[2];b.onclick=function(){pop.classList.remove('on');run(l[1])};pop.appendChild(b)});
[['Crop to shape…',openCrop],['Remove crop',removeCrop]].forEach(function(l){var b=document.createElement('button');b.type='button';b.textContent=l[0];b.onclick=function(){pop.classList.remove('on');l[1]()};pop.appendChild(b)});document.body.appendChild(pop);
var ch=document.getElementById('sfq_chips');if(ch){var c=document.createElement('button');c.type='button';c.textContent='Merge';c.title='Merge shapes and Crop to shape';c.onclick=function(){pop.classList.toggle('on')};ch.appendChild(c)}
document.addEventListener('mousedown',function(e){if(pop.classList.contains('on')&&!pop.contains(e.target)&&!(e.target.closest&&e.target.closest('#sfq_chips')))pop.classList.remove('on')},true);
try{var rb=window.sfRibbon;if(rb&&rb.tabs){var T=rb.tabs;(T.Insert=T.Insert||[]).push(['Merge shapes',LAB.map(function(l){return l[0]}).concat(['⊖ Subtract (top)','Crop to shape…','Remove crop'])]);rb.render()}}catch(e){}
try{var hp=$('#hlp');if(hp)hp.insertAdjacentHTML('beforeend','<h4>Merge shapes and crop</h4><table><tr><td>Union / Combine / Fragment / Intersect / Subtract</td><td>Select 2+ shapes (Shift+click), then Insert › Merge shapes or the Merge chip. The result is one editable shape.</td></tr><tr><td>Picture + shape</td><td>Intersect crops the picture to the shape, Subtract cuts the shape out of it</td></tr><tr><td>Crop to shape…</td><td>Select a picture and choose a library shape. Remove crop restores it</td></tr></table>')}catch(e){}
Q.run=run;Q.crop=cropWith;Q.uncrop=removeCrop;Q.mp=toMP;Q.flat=flat;Q.markup=markupMP;Q.area=polyArea;window.sfMerge=Q;
}catch(e){try{console.error('sf merge',e)}catch(_){}}})();
