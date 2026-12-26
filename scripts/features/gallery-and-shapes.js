/* lazy paginated gallery with category filter (keeps DOM light: <=48 cards per chunk, empty when hidden) */
$('#q').insertAdjacentHTML('afterend',`<select id="gc" class="btn" aria-label="Category" style="width:100%;margin-top:8px"><option value="">All categories</option><option value="__recent">★ Recently used</option><option value="__custom">⭐ My Saved Templates</option>${[...new Set(Object.values(T).map(t=>t.c).filter(Boolean))].map(c=>`<option>${c}</option>`).join('')}</select>`);
let _bgT=0,_bgIO=null,_moreIO=null,_tplIndex=null,_activePred=null;
const sfCap=n=>{const m=/^(.+?) · (?:Complete real-life deck|Full set|Full deck)(?: · (\d+ slides))?$/.exec(n);return m?xe(m[1])+(m[2]?'<br><small style="opacity:.65">'+m[2]+'</small>':''):xe(n)};
function _rebuildTplIndex(){
 const items=Object.entries(T).map(([k,t])=>{
  const isCust=!!(t&&(t.isCustom||k.startsWith('__c_')));
  return{k,t,n:(t&&t.n?t.n:'').toLowerCase(),c:(t&&t.c)||'',isCust};
 });
 items.sort((a,b)=>(b.isCust?1:0)-(a.isCust?1:0));
 _tplIndex=items;
 window.__sfGalleryVer=(window.__sfGalleryVer||0)+1;
}
function sfGalleryClear(){
 window.__sfGridGen=(window.__sfGridGen||0)+1;
 if(_bgIO){_bgIO.disconnect();_bgIO=null}
 if(_moreIO){_moreIO.disconnect();_moreIO=null}
 const g=$('#grid');
 if(g&&g.firstChild)g.innerHTML='';
}
window.sfGalleryClear=sfGalleryClear;
function _cardHtml(item){
 const k=item.k,t=item.t,isCust=item.isCust;
 const custBadge=isCust?'<div style="display:inline-block;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;margin-top:3px">'+(t.deck?'⭐ MY DECK':'⭐ MY TEMPLATE')+'</div>':'';
 return '<button class="tc'+(isCust?' sf-custom-tc':'')+'" data-k="'+k+'" data-n="'+xe(item.n)+'" data-c="'+xe(item.c)+'"><div class="th"><div class="slide"></div></div><div style="margin-top:6px" title="'+xe(t.n)+'">'+sfCap(t.n)+custBadge+'</div></button>';
}
function sfGalleryRender(pred){
 _activePred=typeof pred==='function'?pred:null;
 if(!$('#gal').classList.contains('on')){sfGalleryClear();return}
 if(!_tplIndex||window.__sfGridDirty){window.__sfGridDirty=false;_rebuildTplIndex()}
 sfGalleryClear();
 const matches=[];
 for(let i=0;i<_tplIndex.length;i++){
  const it=_tplIndex[i];
  if(!T[it.k])continue;
  if(!pred||pred(it.k,it.t,it.n,it.c))matches.push(it);
 }
 const g=$('#grid');if(!g)return;
 const gen=window.__sfGridGen;
 const BATCH=48;
 let pos=0;
 const io=_bgIO=new IntersectionObserver(es=>{
  let any=false;
  const pk=window.__peek;window.__peek=true;
  try{
   es.forEach(x=>{if(!x.isIntersecting)return;const b=x.target,sl=b.querySelector('.slide'),t=T[b.dataset.k];if(t&&sl&&!sl.firstChild){sl.innerHTML=plain(t.h);any=true}io.unobserve(b)});
  }finally{window.__peek=pk}
  if(any)fit();
 },{root:$('#gal .box'),rootMargin:'400px'});
 const sentinel=document.createElement('div');
 sentinel.id='sf_grid_more';
 sentinel.style.cssText='grid-column:1/-1;height:1px;pointer-events:none';
 const appendBatch=()=>{
  if(gen!==window.__sfGridGen)return;
  if(pos>=matches.length){if(_moreIO)_moreIO.disconnect();if(sentinel.parentNode)sentinel.remove();return}
  const slice=matches.slice(pos,pos+BATCH);pos+=slice.length;
  const prevSentinel=document.getElementById('sf_grid_more');
  if(prevSentinel)prevSentinel.remove();
  const prevCount=g.children.length;
  g.insertAdjacentHTML('beforeend',slice.map(_cardHtml).join(''));
  const ch=g.children;
  for(let i=prevCount;i<ch.length;i++)io.observe(ch[i]);
  if(pos<matches.length){
   g.appendChild(sentinel);
   if(_moreIO)_moreIO.observe(sentinel);
  }else if(_moreIO){_moreIO.disconnect()}
  fit();
 };
 _moreIO=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting))appendBatch()},{root:$('#gal .box'),rootMargin:'500px'});
 appendBatch();
}
window.sfGalleryRender=sfGalleryRender;
function buildGrid(){window.__sfGridDirty=true;window.__sfGalleryVer=(window.__sfGalleryVer||0)+1}
function buildGridNow(){
 window.__sfGridDirty=true;
 window.__sfGalleryVer=(window.__sfGalleryVer||0)+1;
 if(!$('#gal').classList.contains('on'))return;
 if(typeof window.__sfGalleryFlowApply==='function'){window.__sfGalleryFlowApply();return}
 filt();
}
window.buildGridNow=buildGridNow;
new MutationObserver(()=>{
 const on=$('#gal').classList.contains('on');
 if(on){
  if(typeof window.__sfGalleryFlowApply==='function'){window.__sfGalleryFlowApply()}
  else filt();
 }else{
  sfGalleryClear();
 }
}).observe($('#gal'),{attributes:true,attributeFilter:['class']});
function filt(){
 if(_activePred&&typeof window.__sfGalleryFlowApply==='function'){window.__sfGalleryFlowApply();return}
 const v=$('#q').value.toLowerCase(),c=$('#gc').value;
 let rc=[];if(c==='__recent'){try{rc=JSON.parse(localStorage.getItem('slidebeta-recent')||'[]')}catch(_){}}
 sfGalleryRender((k,t,nl,cat)=>{
  const matchText=!v||nl.includes(v);
  let matchCat=true;
  if(c==='__recent')matchCat=rc.includes(k);
  else if(c==='__custom')matchCat=cat==='⭐ My Saved Templates'||(k&&k.startsWith('__c_'));
  else if(c)matchCat=cat===c;
  return matchText&&matchCat;
 });
}
$('#q').oninput=filt;$('#gc').onchange=filt;buildGrid();
/* ===== PowerPoint-style extras: shapes, animations, per-slide transitions, sorter, auto-advance ===== */
const SHP={Triangle:'50,0 100,100 0,100','Right triangle':'0,0 100,100 0,100',Diamond:'50,0 100,50 50,100 0,50',Pentagon:'50,0 100,38 82,100 18,100 0,38',Hexagon:'25,0 75,0 100,50 75,100 25,100 0,50',Trapezoid:'20,0 80,0 100,100 0,100',Parallelogram:'20,0 100,0 80,100 0,100',Star:'50,0 61,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 39,35',Arrow:'0,35 60,35 60,10 100,50 60,90 60,65 0,65',Chevron:'0,0 60,0 100,50 60,100 0,100 40,50',Plus:'35,0 65,0 65,35 100,35 100,65 65,65 65,100 35,100 35,65 0,65 0,35 35,35'};
$('#shp').innerHTML='<option value="">+ Shape</option>'+Object.keys(SHP).map(k=>`<option>${k}</option>`).join('')+'<option>Ring</option><option>Line</option>';
$('#shp').onchange=e=>{const k=e.target.value;e.target.value='';if(!k)return;
 const g=k==='Ring'?'<ellipse cx="50" cy="50" rx="44" ry="44" fill="none" stroke="currentColor" stroke-width="10" vector-effect="non-scaling-stroke"/>':k==='Line'?'<rect x="0" y="44" width="100" height="12" fill="currentColor"/>':`<polygon points="${SHP[k]}" fill="currentColor"/>`;
 addfx(`<div class="fx" data-shape="${k}" style="left:330px;top:170px;width:${k==='Line'?360:220}px;height:${k==='Line'?40:200}px;color:var(--ac)"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;display:block;pointer-events:none;overflow:visible">${g}</svg></div>`)};
$('#frame').addEventListener('click',()=>{$('#anm').value=(sel&&sel.dataset.an)||''});
$('#anm').onchange=e=>{if(!selOK()){e.target.value='';return}const v=e.target.value;if(v)sel.dataset.an=v;else delete sel.dataset.an;commit()};
$('#anp').onclick=()=>{const els=[...$('#frame').querySelectorAll('[data-an]')];if(!els.length)return alert('No animations yet: select an item, then pick an animation.');els.forEach((el,i)=>el.style.animation=`an${el.dataset.an} ${el.dataset.ad||.6}s ${el.dataset.ae||'ease'} ${(+el.dataset.ay||0)+i*.4}s both`);setTimeout(()=>els.forEach(el=>el.style.removeProperty('animation')),els.length*400+4500)};
$('#str').onchange=e=>{const v=e.target.value;if(v)deck.slides[cur].tr=v;else delete deck.slides[cur].tr;save()};
$('#srb').onclick=()=>{$('#srtg').innerHTML=deck.slides.map((s,i)=>`<button class="tc" data-i="${i}"><div class="th"><div class="slide"${sa(s)}>${plain(s.h)}${ft(i)}</div></div><div style="margin-top:4px">${i+1}</div></button>`).join('');$('#srt').showModal();fit()};
$('#srtg').onclick=e=>{const b=e.target.closest('.tc');if(!b)return;$('#srt').close();go(+b.dataset.i)};
$('#srx').onclick=()=>$('#srt').close();
$('#aub').onclick=()=>{const v=prompt('Auto-advance to the next slide every how many seconds while presenting? (0 = off)',deck.auto||0);if(v===null)return;deck.auto=Math.max(0,+v||0);save()};
render();
