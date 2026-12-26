;
/* JS#326 id=sf_s7_js (L33731-33910) */
/* Step 7 · Picture effects (like PowerPoint Picture Format > Corrections, Color, Artistic Effects, Transparency): sharpen / soften, highlights, shadows, auto-enhance,
   temperature, tint, 14 recolour looks (grey, sepia, washout, black-and-white, 6 colours dark and light), duotone with 8 presets and 2 free colours,
   6 artistic effects with a strength slider, make one colour transparent, remove a plain background, compress, copy and paste the look, reset.
   The look is drawn from a stored copy of the original, so it can always be changed or reset, and it is already part of the picture when the PowerPoint file is saved. */
(function(){try{
if(window.sfS7||!window.sfPlan||!window.sfPics)return;
var P=window.sfPics,CAP=1600,PREV=640,THUMB=84;
function $(s,r){return (r||document).querySelector(s)}
function say(m){try{sfPlan.toast(m)}catch(e){}}
function hex(h){h=String(h||'#000000').replace('#','');if(h.length===3)h=h.replace(/(.)/g,'$1$1');var n=parseInt(h,16)||0;return[(n>>16)&255,(n>>8)&255,n&255]}
function clamp(v){return v<0?0:v>255?255:v}
function sig(s){s=String(s||'');return s.length+':'+s.slice(30,70)+s.slice(-40)}
/* ---------- pixel engine ---------- */
function boxBlur(src,w,h,r,nc){
 var tmp=new Uint8ClampedArray(src.length),out=new Uint8ClampedArray(src.length),k=2*r+1,c,x,y,sum,a,b,row;
 for(c=0;c<nc;c++){
  for(y=0;y<h;y++){row=y*w;sum=0;for(x=-r;x<=r;x++)sum+=src[(row+Math.min(w-1,Math.max(0,x)))*nc+c];
   for(x=0;x<w;x++){tmp[(row+x)*nc+c]=sum/k;a=Math.min(w-1,x+r+1);b=Math.max(0,x-r);sum+=src[(row+a)*nc+c]-src[(row+b)*nc+c]}}
  for(x=0;x<w;x++){sum=0;for(y=-r;y<=r;y++)sum+=tmp[(Math.min(h-1,Math.max(0,y))*w+x)*nc+c];
   for(y=0;y<h;y++){out[(y*w+x)*nc+c]=sum/k;a=Math.min(h-1,y+r+1);b=Math.max(0,y-r);sum+=tmp[(a*w+x)*nc+c]-tmp[(b*w+x)*nc+c]}}}
 return out}
function grayArr(d,w,h){var g=new Uint8ClampedArray(w*h),i;for(i=0;i<w*h;i++)g[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];return g}
var RC=[['gray','Greyscale'],['sepia','Sepia'],['wash','Washout'],['bw25','B&W 25%'],['bw50','B&W 50%'],['bw75','B&W 75%']];
var TINTS=[['blue','Blue','#4472c4'],['orange','Orange','#ed7d31'],['green','Green','#70ad47'],['gold','Gold','#ffc000'],['purple','Purple','#7030a0'],['red','Red','#c00000']];
TINTS.forEach(function(t){RC.push([t[0]+'-d',t[1]+' dark']);RC.push([t[0]+'-l',t[1]+' light'])});
var DUO=[['Sunset','#2b1055','#ff9a3c'],['Ocean','#03254c','#8be9fd'],['Neon','#12005e','#00f5d4'],['Forest','#0b2e13','#d9f99d'],['Retro','#3a2a1a','#f4e3b1'],['Mono blue','#0b1f4b','#cfe3ff'],['Gold','#2a1d00','#ffd966'],['Cherry','#3b0a1e','#ffc2d1']];
var ART=[['pencil','Pencil sketch'],['poster','Posterize'],['mosaic','Mosaic'],['emboss','Emboss'],['cartoon','Cartoon'],['grain','Film grain']];
function tintPair(key){var m=key.match(/^(\w+)-([dl])$/);if(!m)return null;var t=TINTS.filter(function(x){return x[0]===m[1]})[0];if(!t)return null;var c=hex(t[2]);
 return m[2]==='d'?[[0,0,0],c]:[[c[0]*.45,c[1]*.45,c[2]*.45],[255,255,255]]}
function art(d,w,h,key,n){var a=Math.max(1,Math.min(100,n||50))/100,i,x,y,v,k,ms=Math.max(w,h);
 var src=new Uint8ClampedArray(d);
 if(key==='pencil'){var g=grayArr(d,w,h),inv=new Uint8ClampedArray(w*h);for(i=0;i<g.length;i++)inv[i]=255-g[i];var bl=boxBlur(inv,w,h,Math.max(2,Math.round(ms/160*(.6+a))),1);
  for(i=0;i<g.length;i++){var s=Math.min(255,g[i]*255/(256-bl[i])),o=d[i*4]*(1-a)+s*a,o2=d[i*4+1]*(1-a)+s*a,o3=d[i*4+2]*(1-a)+s*a;d[i*4]=o;d[i*4+1]=o2;d[i*4+2]=o3}}
 else if(key==='poster'){var L=Math.max(2,Math.round(9-a*7));for(i=0;i<w*h;i++)for(k=0;k<3;k++){v=Math.round(d[i*4+k]/255*(L-1))*255/(L-1);d[i*4+k]=v}}
 else if(key==='mosaic'){var bs=Math.max(2,Math.round((2+a*26)*ms/800));
  for(y=0;y<h;y+=bs)for(x=0;x<w;x+=bs){var r=0,gg=0,b=0,c=0,xx,yy;for(yy=y;yy<Math.min(h,y+bs);yy++)for(xx=x;xx<Math.min(w,x+bs);xx++){i=(yy*w+xx)*4;r+=src[i];gg+=src[i+1];b+=src[i+2];c++}
   r/=c;gg/=c;b/=c;for(yy=y;yy<Math.min(h,y+bs);yy++)for(xx=x;xx<Math.min(w,x+bs);xx++){i=(yy*w+xx)*4;d[i]=r;d[i+1]=gg;d[i+2]=b}}}
 else if(key==='emboss'){var K=[-2,-1,0,-1,1,1,0,1,2];for(y=0;y<h;y++)for(x=0;x<w;x++){var s2=0,j=0,dy,dx;for(dy=-1;dy<=1;dy++)for(dx=-1;dx<=1;dx++){var px=Math.min(w-1,Math.max(0,x+dx)),py=Math.min(h-1,Math.max(0,y+dy)),q=(py*w+px)*4;s2+=(.299*src[q]+.587*src[q+1]+.114*src[q+2])*K[j++]}
   s2=clamp(128+s2);i=(y*w+x)*4;d[i]=src[i]*(1-a)+s2*a;d[i+1]=src[i+1]*(1-a)+s2*a;d[i+2]=src[i+2]*(1-a)+s2*a}}
 else if(key==='cartoon'){var L2=Math.max(3,Math.round(8-a*4)),gr=grayArr(src,w,h),th=260-a*190;
  for(i=0;i<w*h;i++)for(k=0;k<3;k++)d[i*4+k]=Math.round(src[i*4+k]/255*(L2-1))*255/(L2-1);
  for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){var p=y*w+x,gx=-gr[p-w-1]-2*gr[p-1]-gr[p+w-1]+gr[p-w+1]+2*gr[p+1]+gr[p+w+1],gy=-gr[p-w-1]-2*gr[p-w]-gr[p-w+1]+gr[p+w-1]+2*gr[p+w]+gr[p+w+1];
   if(Math.sqrt(gx*gx+gy*gy)>th){d[p*4]=d[p*4+1]=d[p*4+2]=0}}}
 else if(key==='grain'){var amp=a*70,rs=7;for(i=0;i<w*h;i++){rs=(rs*1103515245+12345)&0x7fffffff;var nz=((rs>>8)%1000/500-1)*amp;d[i*4]=clamp(d[i*4]+nz);d[i*4+1]=clamp(d[i*4+1]+nz);d[i*4+2]=clamp(d[i*4+2]+nz)}}}
function fill(d,w,h,tgt,tol,soft){/* flood from the border: pixels near tgt colour become transparent */
 var thr=tol/100*150,thr2=thr*1.0,seen=new Uint8Array(w*h),st=[],i,x,y,n=0;
 function near(p){var q=p*4,dr=d[q]-tgt[0],dg=d[q+1]-tgt[1],db=d[q+2]-tgt[2];return Math.sqrt(dr*dr+dg*dg+db*db)/1.732<=thr2}
 function push(p){if(!seen[p]&&near(p)){seen[p]=1;st.push(p)}}
 for(x=0;x<w;x++){push(x);push((h-1)*w+x)}for(y=0;y<h;y++){push(y*w);push(y*w+w-1)}
 while(st.length){i=st.pop();n++;x=i%w;y=(i-x)/w;if(x>0)push(i-1);if(x<w-1)push(i+1);if(y>0)push(i-w);if(y<h-1)push(i+w)}
 for(i=0;i<w*h;i++)if(seen[i])d[i*4+3]=0;
 if(soft){for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){i=y*w+x;if(!seen[i]&&(seen[i-1]||seen[i+1]||seen[i-w]||seen[i+w]))d[i*4+3]=Math.min(d[i*4+3],150)}}
 return n}
function keyOut(d,w,h,tgt,tol){var thr=tol/100*150,i,n=0;for(i=0;i<w*h;i++){var q=i*4,dr=d[q]-tgt[0],dg=d[q+1]-tgt[1],db=d[q+2]-tgt[2],dist=Math.sqrt(dr*dr+dg*dg+db*db)/1.732;
  if(dist<=thr){d[q+3]=0;n++}else if(dist<=thr*1.25){d[q+3]=Math.min(d[q+3],Math.round((dist-thr)/(thr*.25)*255));n++}}return n}
function corners(d,w,h){var pts=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]],r=0,g=0,b=0,c=0;pts.forEach(function(p){for(var dy=0;dy<4;dy++)for(var dx=0;dx<4;dx++){var x=Math.min(w-1,Math.max(0,p[0]+(p[0]?-dx:dx))),y=Math.min(h-1,Math.max(0,p[1]+(p[1]?-dy:dy))),i=(y*w+x)*4;r+=d[i];g+=d[i+1];b+=d[i+2];c++}});return[r/c,g/c,b/c]}
function process(cv,fx){
 var w=cv.width,h=cv.height,cx=cv.getContext('2d'),id=cx.getImageData(0,0,w,h),d=id.data,i,ms=Math.max(w,h);
 var tone=fx.ae||fx.hi||fx.sd,tt=fx.tp||fx.tn;
 if(fx.ae){var hist=new Uint32Array(256);for(i=0;i<w*h;i++)hist[Math.round(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])]++;var tot=w*h,lo=0,hi=255,c=0;
  for(i=0;i<256;i++){c+=hist[i];if(c>tot*.01){lo=i;break}}c=0;for(i=255;i>=0;i--){c+=hist[i];if(c>tot*.01){hi=i;break}}
  if(hi-lo>20){var sc=255/(hi-lo);for(i=0;i<w*h;i++)for(var k=0;k<3;k++)d[i*4+k]=clamp((d[i*4+k]-lo)*sc)}}
 if(tone&&(fx.hi||fx.sd)||tt){for(i=0;i<w*h;i++){var q=i*4,r=d[q],g=d[q+1],b=d[q+2];
   if(fx.hi||fx.sd){var l=(.299*r+.587*g+.114*b)/255,add=(fx.sd||0)/100*90*(1-l)*(1-l)+(fx.hi||0)/100*90*l*l;r+=add;g+=add;b+=add}
   if(fx.tp){r+=fx.tp*.4;b-=fx.tp*.4}
   if(fx.tn){g-=fx.tn*.3;r+=fx.tn*.15;b+=fx.tn*.15}
   d[q]=clamp(r);d[q+1]=clamp(g);d[q+2]=clamp(b)}}
 if(fx.ar&&fx.ar.k)art(d,w,h,fx.ar.k,fx.ar.n);
 if(fx.sh){var a=fx.sh/100,s=Math.max(1,Math.round(ms/900));
  if(a>0){var bl=boxBlur(d,w,h,s,4),m=a*2.2;for(i=0;i<w*h;i++){var q2=i*4;d[q2]=clamp(d[q2]+m*(d[q2]-bl[q2]));d[q2+1]=clamp(d[q2+1]+m*(d[q2+1]-bl[q2+1]));d[q2+2]=clamp(d[q2+2]+m*(d[q2+2]-bl[q2+2]))}}
  else{var rr=Math.max(1,Math.round(-a*4*ms/700)),bl2=boxBlur(d,w,h,rr,4);for(i=0;i<w*h;i++){var q3=i*4;d[q3]=bl2[q3];d[q3+1]=bl2[q3+1];d[q3+2]=bl2[q3+2]}}}
 if(fx.rc){var key=fx.rc,pr=tintPair(key);
  for(i=0;i<w*h;i++){var q4=i*4,R=d[q4],G=d[q4+1],B=d[q4+2],Y=.299*R+.587*G+.114*B;
   if(key==='gray'){R=G=B=Y}else if(key==='sepia'){var r0=R,g0=G,b0=B;R=.393*r0+.769*g0+.189*b0;G=.349*r0+.686*g0+.168*b0;B=.272*r0+.534*g0+.131*b0}
   else if(key==='wash'){R=G=B=Y*.4+150}
   else if(/^bw\d+$/.test(key)){var t=+key.slice(2)/100*255;R=G=B=Y>=t?255:0}
   else if(pr){var u=Y/255;R=pr[0][0]+(pr[1][0]-pr[0][0])*u;G=pr[0][1]+(pr[1][1]-pr[0][1])*u;B=pr[0][2]+(pr[1][2]-pr[0][2])*u}
   d[q4]=clamp(R);d[q4+1]=clamp(G);d[q4+2]=clamp(B)}}
 if(fx.du){var A=hex(fx.du.a),Bc=hex(fx.du.b),am=Math.max(0,Math.min(100,fx.du.n==null?100:fx.du.n))/100;
  for(i=0;i<w*h;i++){var q5=i*4,u2=(.299*d[q5]+.587*d[q5+1]+.114*d[q5+2])/255;
   d[q5]=d[q5]*(1-am)+(A[0]+(Bc[0]-A[0])*u2)*am;d[q5+1]=d[q5+1]*(1-am)+(A[1]+(Bc[1]-A[1])*u2)*am;d[q5+2]=d[q5+2]*(1-am)+(A[2]+(Bc[2]-A[2])*u2)*am}}
 if(fx.bg)fx._n=fill(d,w,h,fx.bg.c?hex(fx.bg.c):corners(d,w,h),fx.bg.t,true);
 if(fx.tc)fx._n=keyOut(d,w,h,hex(fx.tc.c),fx.tc.t);
 cx.putImageData(id,0,0);return cv}
function hasAlpha(cv){try{var d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;for(var i=3;i<d.length;i+=4*7)if(d[i]<250)return true}catch(e){}return false}
/* ---------- picture plumbing ---------- */
var cache={};
function load(src){return new Promise(function(res,rej){if(cache[src])return res(cache[src]);var im=new Image();im.onload=function(){cache={};cache[src]=im;res(im)};im.onerror=function(){rej(new Error('load'))};im.src=src})}
function draw(im,max){var s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.naturalWidth*s));cv.height=Math.max(1,Math.round(im.naturalHeight*s));var cx=cv.getContext('2d');cx.drawImage(im,0,0,cv.width,cv.height);return cv}
function enc(cv,alpha,src){var png=alpha||/^data:image\/(png|gif|webp|svg)/i.test(src||'')&&hasAlpha(cv);return cv.toDataURL(png?'image/png':'image/jpeg',png?undefined:.9)}
async function ensure(img){
 var cur=img.getAttribute('src')||'',o=img.getAttribute('data-sf-orig');
 if(o&&img.getAttribute('data-sf-sig')===sig(cur))return o;
 var im=await load(cur);var cv=draw(im,CAP),u;
 try{u=(cur.indexOf('data:')===0&&im.naturalWidth<=CAP&&im.naturalHeight<=CAP&&cur.length<1800000)?cur:enc(cv,false,cur)}catch(e){throw new Error('cors')}
 img.setAttribute('data-sf-orig',u);img.removeAttribute('data-sf-fx');img.removeAttribute('data-sf-sig');return u}
function used(fx){return !!(fx.ae||fx.hi||fx.sd||fx.tp||fx.tn||fx.sh||fx.rc||fx.du||(fx.ar&&fx.ar.k)||fx.bg||fx.tc||fx.mx)}
function clean(fx){var o={};Object.keys(fx).forEach(function(k){if(k[0]!=='_'&&fx[k]&&(typeof fx[k]!=='object'||Object.keys(fx[k]).length))o[k]=fx[k]});return o}
function getFx(img){try{return JSON.parse(img.getAttribute('data-sf-fx')||'{}')}catch(e){return{}}}
async function render(img,fx,preview){
 var u=await ensure(img),im=await load(u),max=preview?PREV:(fx.mx||CAP);
 var cv=draw(im,max);process(cv,fx);
 var url=preview?cv.toDataURL('image/jpeg',.72):enc(cv,!!(fx.bg||fx.tc)||hasAlpha(cv),u);
 return url}
var busy=0;
async function put(img,fx,preview){var t=++busy;try{var pv=preview&&!(fx.bg||fx.tc),url=await render(img,fx,pv);if(t!==busy)return false;
  img.src=url;
  if(!preview){var c=clean(fx);if(used(c)){img.setAttribute('data-sf-fx',JSON.stringify(c));img.setAttribute('data-sf-sig',sig(url))}else{img.setAttribute('src',img.getAttribute('data-sf-orig')||url);['data-sf-fx','data-sf-sig','data-sf-orig'].forEach(function(a){img.removeAttribute(a)})}}
  return true}catch(e){return e}}
/* ---------- panel ---------- */
var CLIP=null;
var ui=sfPlan.add('sf_s7','🎨 Picture effects','Corrections, recolour, duotone, artistic effects and transparency for the selected picture',function(p,close){
 p.classList.add('sfp-pt');var img=null,fx={},thumbBase=null;
 function undoPt(){try{_fc()}catch(e){}}
 function done(m){try{commit()}catch(e){}try{lt=0;hpush()}catch(e){}if(m){say(m);var c=$('#sf_s7_msg',p);if(c)c.textContent=m}}
 function sl(id,l,mn,mx,st,u,v){return '<div class="sl"><label for="'+id+'">'+l+'</label><input type="range" id="'+id+'" min="'+mn+'" max="'+mx+'" step="'+st+'" value="'+(v||0)+'"><output id="'+id+'o" data-u="'+(u||'')+'"></output></div>'}
 p.insertAdjacentHTML('beforeend','<h4>Picture effects</h4><div class="ctx" id="sf_s7_msg" role="status" aria-live="polite"></div><fieldset id="sf_s7_fs">'+
  '<h5>Corrections</h5><div class="rw"><button type="button" id="sf_s7_ae">✨ Auto-enhance</button></div>'+sl('sf_s7_sh','Sharpen / soften',-100,100,1,'')+sl('sf_s7_hi','Highlights',-100,100,1,'')+sl('sf_s7_sd','Shadows',-100,100,1,'')+
  '<h5>Colour tone</h5>'+sl('sf_s7_tp','Temperature',-100,100,1,'')+sl('sf_s7_tn','Tint',-100,100,1,'')+
  '<h5>Recolour</h5><div class="gr" id="sf_s7_rc"></div>'+
  '<h5>Duotone</h5><div class="gr" id="sf_s7_du"></div><div class="rw"><label for="sf_s7_da">Shadows</label><input type="color" id="sf_s7_da" value="#2b1055"><label for="sf_s7_db">Highlights</label><input type="color" id="sf_s7_db" value="#ff9a3c"></div>'+sl('sf_s7_dn','Strength',0,100,1,'%',100)+
  '<h5>Artistic effects</h5><div class="gr" id="sf_s7_ar"></div>'+sl('sf_s7_an','Effect strength',1,100,1,'%',50)+
  '<h5>Transparency</h5><div class="rw"><label for="sf_s7_tcc">Colour</label><input type="color" id="sf_s7_tcc" value="#ffffff"><button type="button" id="sf_s7_eye" title="Pick a colour from anywhere on the screen">Eyedropper</button></div>'+sl('sf_s7_tt','Tolerance',1,100,1,'%',25)+
  '<div class="rw"><button type="button" id="sf_s7_tc">Make this colour transparent</button><button type="button" id="sf_s7_bg">Remove plain background</button><button type="button" id="sf_s7_tx">Undo transparency</button></div>'+
  '<h5>Size and look</h5><div class="rw"><label for="sf_s7_mx">Compress</label><select id="sf_s7_mx"><option value="">Full (up to 1600 px)</option><option value="1200">Medium 1200 px</option><option value="800">Small 800 px</option><option value="400">Tiny 400 px</option></select></div>'+
  '<div class="rw"><button type="button" id="sf_s7_cp">Copy look</button><button type="button" id="sf_s7_ps">Paste look</button><button type="button" class="pri" id="sf_s7_rs">Reset effects</button></div></fieldset>');
 function thumbs(){
  if(!img||!thumbBase)return;
  function mk(host,list,fn){host.innerHTML='';list.forEach(function(d){var b=document.createElement('button');b.type='button';b.dataset.k=d[0];b.title=d[1];b.setAttribute('aria-label',d[1]);
   var c=document.createElement('canvas');c.width=thumbBase.width;c.height=thumbBase.height;c.getContext('2d').drawImage(thumbBase,0,0);try{process(c,fn(d))}catch(e){}c.style.cssText='width:44px;height:34px;object-fit:cover;border-radius:4px;display:block';b.appendChild(c);b.appendChild(document.createTextNode(d[1]));host.appendChild(b)})}
  mk($('#sf_s7_rc',p),[['','Original']].concat(RC),function(d){return d[0]?{rc:d[0]}:{}});
  mk($('#sf_s7_du',p),DUO.map(function(x){return[x[0],x[0],x[1],x[2]]}),function(d){return{du:{a:d[2],b:d[3],n:100}}});
  mk($('#sf_s7_ar',p),[['','None']].concat(ART),function(d){return d[0]?{ar:{k:d[0],n:50}}:{}})}
 function mark(){var rc=fx.rc||'';[].forEach.call($('#sf_s7_rc',p).children,function(b){b.classList.toggle('on',(b.dataset.k||'')===rc)});
  var du=fx.du?DUO.filter(function(x){return x[1]===fx.du.a&&x[2]===fx.du.b})[0]:null;[].forEach.call($('#sf_s7_du',p).children,function(b){b.classList.toggle('on',!!du&&b.dataset.k===du[0])});
  var ar=fx.ar&&fx.ar.k||'';[].forEach.call($('#sf_s7_ar',p).children,function(b){b.classList.toggle('on',(b.dataset.k||'')===ar)})}
 function setv(id,v){var e=$('#'+id,p),o=$('#'+id+'o',p);e.value=v;o.textContent=v+(o.dataset.u||'')}
 function fillCtl(){setv('sf_s7_sh',fx.sh||0);setv('sf_s7_hi',fx.hi||0);setv('sf_s7_sd',fx.sd||0);setv('sf_s7_tp',fx.tp||0);setv('sf_s7_tn',fx.tn||0);
  setv('sf_s7_dn',fx.du&&fx.du.n!=null?fx.du.n:100);setv('sf_s7_an',fx.ar&&fx.ar.n||50);setv('sf_s7_tt',fx.tc&&fx.tc.t||fx.bg&&fx.bg.t||25);
  if(fx.du){$('#sf_s7_da',p).value=fx.du.a;$('#sf_s7_db',p).value=fx.du.b}if(fx.tc)$('#sf_s7_tcc',p).value=fx.tc.c;$('#sf_s7_mx',p).value=fx.mx?String(fx.mx):''}
 async function sync(){img=P.img();var fs=$('#sf_s7_fs',p);fs.disabled=!img;var m=$('#sf_s7_msg',p);
  if(!img){m.textContent='Select a picture on the slide first (tap it), or add one with “+ Image”.';return}
  m.textContent='Editing the selected picture. Changes show right away.';
  try{var cur=img.getAttribute('src')||'',has=img.getAttribute('data-sf-orig')&&img.getAttribute('data-sf-sig')===sig(cur),u=has?img.getAttribute('data-sf-orig'):cur;fx=has?getFx(img):{};
   var im=await load(u);thumbBase=draw(im,THUMB);thumbBase.getContext('2d').getImageData(0,0,1,1);thumbs();fillCtl();mark()}
  catch(e){fs.disabled=true;m.textContent=e&&e.message==='cors'?'This picture comes from another website, so the browser will not let me change its pixels. Re-add it from your device to use these effects.':'This picture could not be read.'}}
 var tm=0,gen=0;
 function go(final,msg){if(!img)return;var g=++gen;clearTimeout(tm);
  tm=setTimeout(async function(){var r=await put(img,Object.assign({},fx),!final);if(g!==gen||r===false)return;if(r instanceof Error||(r&&r!==true)){say('Could not apply this effect');return}
   if(final){done(msg);mark()}},final?0:40)}
 [['sf_s7_sh','sh'],['sf_s7_hi','hi'],['sf_s7_sd','sd'],['sf_s7_tp','tp'],['sf_s7_tn','tn']].forEach(function(a){var e=$('#'+a[0],p),o=$('#'+a[0]+'o',p);
  e.addEventListener('input',function(){o.textContent=e.value;if(+e.value===0)delete fx[a[1]];else fx[a[1]]=+e.value;go(false)});
  e.addEventListener('change',function(){if(+e.value===0)delete fx[a[1]];else fx[a[1]]=+e.value;go(true)})});
 $('#sf_s7_ae',p).onclick=function(){if(!img)return;fx.ae=fx.ae?0:1;go(true,fx.ae?'Auto-enhanced':'Auto-enhance removed')};
 $('#sf_s7_rc',p).addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!img)return;if(b.dataset.k)fx.rc=b.dataset.k;else delete fx.rc;go(true,'Recolour: '+b.title)});
 $('#sf_s7_du',p).addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!img)return;var d=DUO.filter(function(x){return x[0]===b.dataset.k})[0];fx.du={a:d[1],b:d[2],n:+$('#sf_s7_dn',p).value};$('#sf_s7_da',p).value=d[1];$('#sf_s7_db',p).value=d[2];go(true,'Duotone: '+d[0])});
 ['sf_s7_da','sf_s7_db'].forEach(function(id){var e=$('#'+id,p);function f(final){if(!img)return;fx.du={a:$('#sf_s7_da',p).value,b:$('#sf_s7_db',p).value,n:+$('#sf_s7_dn',p).value};go(final,'Duotone: your colours')}e.addEventListener('input',function(){f(false)});e.addEventListener('change',function(){f(true)})});
 (function(){var e=$('#sf_s7_dn',p),o=$('#sf_s7_dno',p);e.addEventListener('input',function(){o.textContent=e.value+'%';if(fx.du){fx.du.n=+e.value;go(false)}});e.addEventListener('change',function(){if(fx.du){fx.du.n=+e.value;go(true)}})})();
 $('#sf_s7_ar',p).addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!img)return;if(b.dataset.k)fx.ar={k:b.dataset.k,n:+$('#sf_s7_an',p).value};else delete fx.ar;go(true,'Effect: '+b.title)});
 (function(){var e=$('#sf_s7_an',p),o=$('#sf_s7_ano',p);e.addEventListener('input',function(){o.textContent=e.value+'%';if(fx.ar){fx.ar.n=+e.value;go(false)}});e.addEventListener('change',function(){if(fx.ar){fx.ar.n=+e.value;go(true)}})})();
 (function(){var e=$('#sf_s7_tt',p),o=$('#sf_s7_tto',p);e.addEventListener('input',function(){o.textContent=e.value+'%'});e.addEventListener('change',function(){if(fx.tc){fx.tc.t=+e.value;go(true)}else if(fx.bg){fx.bg.t=+e.value;go(true)}})})();
 $('#sf_s7_tc',p).onclick=function(){if(!img)return;delete fx.bg;fx.tc={c:$('#sf_s7_tcc',p).value,t:+$('#sf_s7_tt',p).value};go(true,'That colour is now transparent')};
 $('#sf_s7_bg',p).onclick=function(){if(!img)return;delete fx.tc;fx.bg={t:+$('#sf_s7_tt',p).value};go(true,'Plain background removed. Raise the tolerance if some is left')};
 $('#sf_s7_tx',p).onclick=function(){if(!img)return;delete fx.tc;delete fx.bg;go(true,'Transparency removed')};
 var eye=$('#sf_s7_eye',p);if(!window.EyeDropper)eye.style.display='none';
 eye.onclick=async function(){try{var r=await new EyeDropper().open();$('#sf_s7_tcc',p).value=r.sRGBHex}catch(e){}};
 $('#sf_s7_mx',p).onchange=function(){if(!img)return;if(this.value)fx.mx=+this.value;else delete fx.mx;go(true,this.value?'Compressed to '+this.value+' px':'Full size')};
 $('#sf_s7_cp',p).onclick=function(){if(!img)return;CLIP={fx:Object.assign({},fx),f:img.getAttribute('data-sf-f')||''};say('Look copied. Select another picture and press Paste look')};
 $('#sf_s7_ps',p).onclick=function(){if(!img)return;if(!CLIP){say('Nothing copied yet');return}fx=Object.assign({},CLIP.fx);try{var f=CLIP.f?JSON.parse(CLIP.f):null;if(f)P.applyFilter(img,Object.assign({b:100,c:100,s:100,h:0,bl:0,g:0,se:0},f))}catch(e){}go(true,'Look pasted');setTimeout(sync,400)};
 $('#sf_s7_rs',p).onclick=function(){if(!img)return;var o=img.getAttribute('data-sf-orig');if(o)img.setAttribute('src',o);['data-sf-fx','data-sf-sig','data-sf-orig'].forEach(function(a){img.removeAttribute(a)});fx={};fillCtl();mark();done('Effects reset to the original picture');setTimeout(sync,200)};
 sync();
 var f=$('#frame');if(f){var on=function(){setTimeout(function(){if(p.classList.contains('on'))sync()},80)};f.addEventListener('click',on)}
});
window.sfS7={process:process,tints:TINTS,duo:DUO,art:ART,recolours:RC,render:render,apply:async function(img,fx){var r=await put(img,fx,false);return r===true},ui:ui,
 state:function(img){return getFx(img)}};
try{var rb=window.sfRibbon;if(rb&&rb.tabs){var T=rb.tabs;(T.Insert=T.Insert||[]).push(['Picture format',['#sf_p11_btn','#sf_s7_btn']]);rb.render()}}catch(e){}
try{var hp=$('#hlp');if(hp&&!hp.querySelector('[data-s7]'))hp.insertAdjacentHTML('beforeend','<table data-s7><tr><td>Picture effects</td><td>Tap a picture, then open “🎨 Picture effects”. Corrections: auto-enhance, sharpen or soften, highlights, shadows. Colour: temperature and tint, 18 recolour looks (grey, sepia, washout, black and white, six colours dark and light), duotone with 8 presets or your own two colours, and 6 artistic effects (pencil sketch, posterize, mosaic, emboss, cartoon, film grain). Transparency: make one colour see-through or remove a plain background. “Compress” shrinks the picture. Copy look and Paste look move the whole look to another picture. “Reset effects” brings back the original. The PowerPoint download keeps every effect. Undo reverses each change</td></tr></table>')}catch(e){}
}catch(e){try{console.error('sf s7',e)}catch(_){}}})();
