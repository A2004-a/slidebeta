;
/* JS#044 (L10023-10047) */
(function(){try{
const hd=document.querySelector('header');
function mk(label,ids,before){
 const wrap=document.createElement('div');wrap.className='mn';
 const t=document.createElement('button');t.className='btn';t.type='button';t.textContent=label+' ▾';
 t.setAttribute('aria-haspopup','menu');t.setAttribute('aria-expanded','false');
 const pop=document.createElement('div');pop.className='mp';pop.setAttribute('role','menu');
 wrap.append(t,pop);
 hd.insertBefore(wrap,document.getElementById(before));
 ids.forEach(id=>{const b=document.getElementById(id);if(b){b.setAttribute('role','menuitem');pop.appendChild(b)}});
 function close(){pop.classList.remove('on');t.setAttribute('aria-expanded','false')}
 function open(){document.querySelectorAll('.mp.on').forEach(x=>x.classList.remove('on'));
  const r=t.getBoundingClientRect();pop.classList.add('on');
  const w=pop.offsetWidth;pop.style.top=(r.bottom+4)+'px';pop.style.left=Math.max(6,Math.min(r.left,innerWidth-w-6))+'px';
  t.setAttribute('aria-expanded','true');const f=pop.querySelector('button');f&&f.focus()}
 t.addEventListener('click',e=>{e.stopPropagation();pop.classList.contains('on')?close():open()});
 pop.addEventListener('click',()=>setTimeout(close,0));
 wrap._close=close;return wrap}
const all=[mk('File',['sv','opn','sf_save_tpl_btn','sf_manage_tpl_btn'],'dsb'),mk('Export',['png','web','pptx','pdf'],'dsb'),mk('View',['srb','gdb','aub','dsb','hlb'],'dsb')];
document.addEventListener('click',()=>all.forEach(w=>w._close()));
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')all.forEach(w=>w._close())},true);
addEventListener('resize',()=>all.forEach(w=>w._close()));
}catch(err){console.error('Header menus failed',err)}})();
