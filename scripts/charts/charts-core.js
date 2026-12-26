/* ===== Charts Core (SVG chart generator & .imgslot styles) ===== */
/* ===== 60 "Heavy writing + media" templates: dense prose + image-import slots + editable SVG charts ===== */
{const cs=document.createElement('style');cs.id='mediacss';
cs.textContent='.imgslot{position:relative;background:var(--cd);border:2px dashed var(--ac);border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;min-height:50px;cursor:pointer}.imgslot:empty::after{content:"Double-click to add an image";font:600 13px system-ui;color:var(--ac);text-align:center;padding:8px}.imgslot img{width:100%;height:100%;object-fit:cover;display:block}.imgslot:has(img){border-width:0}.chart{color:var(--fg);min-width:0}';
document.head.appendChild(cs);
const ea=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
/* extra data series are kept in data-s2 … data-s12 */
window.sfSK=['s2','s3','s4','s5','s6','s7','s8','s9','s10','s11','s12'];window.sfSN=c=>{let n=1;for(const k of sfSK){if(c.dataset[k]==null)break;n++}return n};
window.sfXS=(c,f)=>{const o={};sfSK.forEach(k=>o[k.toUpperCase()]=c.dataset[k]!=null?f(k):null);return o};
window.sfPal=['var(--ac)','var(--ac2)','#f59e0b','#ef4444','#8b5cf6','#10b981','#ec4899','#64748b','#14b8a6','#eab308','#3b82f6','#f97316'];
window.sfChartSvg=(t,L,V,o)=>{o=o||{};const W=480,Hh=280,n=V.length,mx=o.mx>0?o.mx:Math.max(...V,1e-9),Y=o.y||{},PW=o.pw||[],FS=+Y.fs||1,pwv=i=>{const v=PW[i];return v===''||v==null||!isFinite(+v)?null:+v},CC=o.c||[],PAL=window.sfPal,col=(i,d)=>CC[i]||d,
 F=v=>{v=+v;return Math.abs(v)>=100||Number.isInteger(v)?String(Math.round(v*10)/10):String(Math.round(v*100)/100)},
 tx=(x,y,s,a='middle',z=13,x2='')=>`<text x="${x}" y="${y}" text-anchor="${a}" style="fill:currentColor;font:${z<20?Math.round(z*FS*10)/10:z}px system-ui;${x2}">${ea(s)}</text>`;let g='';
 if(t==='bar'){const pl=10,pb=30,pt=24,bw=(W-2*pl)/n;g+=`<line x1="${pl}" x2="${W-pl}" y1="${Hh-pb}" y2="${Hh-pb}" style="stroke:currentColor;opacity:.4"/>`;V.forEach((v,i)=>{const h=(Hh-pb-pt)*v/mx,fw=Math.min(1,Math.max(.1,(pwv(i)!=null?pwv(i):(Y.bw!=null?+Y.bw:70))/100)),x=pl+i*bw+bw*(1-fw)/2,cxx=pl+i*bw+bw/2;g+=`<rect data-pi="${i}" x="${x}" y="${Hh-pb-h}" width="${bw*fw}" height="${h}" rx="${Y.rd!=null?Math.min(+Y.rd,bw*fw/2):5}" style="fill:${col(i,'var(--ac)')}"/>`+tx(cxx,Hh-pb-h-6,F(v),'middle',14,'font-weight:700')+tx(cxx,Hh-10,L[i])})}
 else if(t==='hbar'){const lw=110,rh=(Hh-10)/n;V.forEach((v,i)=>{const w=(W-lw-60)*v/mx,y=8+i*rh,fh=Math.min(.95,Math.max(.1,(pwv(i)!=null?pwv(i):(Y.bw!=null?+Y.bw:60))/100)),bh=rh*fh;g+=tx(lw-8,y+rh*.55,L[i],'end',14)+`<rect data-pi="${i}" x="${lw}" y="${y+rh*.45-bh/2}" width="${w}" height="${bh}" rx="${Y.rd!=null?Math.min(+Y.rd,bh/2):5}" style="fill:${col(i,i%2?'var(--ac2)':'var(--ac)')}"/>`+tx(lw+w+8,y+rh*.55,F(v),'start',14,'font-weight:700')})}
 else if(t==='line'||t==='area'){const pl=24,pb=30,pt=24,dx=(W-2*pl)/Math.max(n-1,1),P=V.map((v,i)=>[pl+i*dx,Hh-pb-(Hh-pb-pt)*v/mx]),lc=col(0,'var(--ac)');g+=`<line x1="${pl}" x2="${W-pl}" y1="${Hh-pb}" y2="${Hh-pb}" style="stroke:currentColor;opacity:.4"/>`;
  if(t==='area')g+=`<polygon points="${pl},${Hh-pb} ${P.map(p=>p.join(',')).join(' ')} ${pl+(n-1)*dx},${Hh-pb}" style="fill:${lc};opacity:.28"/>`;
  g+=`<polyline points="${P.map(p=>p.join(',')).join(' ')}" style="fill:none;stroke:${lc};stroke-width:${Y.lw!=null?+Y.lw:4};stroke-linejoin:round"/>`;P.forEach((p,i)=>{g+=`<circle data-pi="${i}" cx="${p[0]}" cy="${p[1]}" r="${pwv(i)!=null?pwv(i):(Y.dr!=null?+Y.dr:6)}" style="fill:${col(i,'var(--ac2)')}"/><circle data-pi="${i}" cx="${p[0]}" cy="${p[1]}" r="15" style="fill:#000;fill-opacity:0"/>`+tx(p[0],p[1]-12,F(V[i]),'middle',13,'font-weight:700')+tx(p[0],Hh-10,L[i])})}
 else{/* pie + donut: real arc slices, percent labels on the slices, legend on the right */
  const tot=V.reduce((a,b)=>a+b,0)||1,cx=125,cy=140,R=108,r0=t==='pie'?0:(Y.hole!=null?Math.round(R*Math.min(90,Math.max(10,+Y.hole))/100):62),pt=(a,r)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];let a0=-Math.PI/2;
  V.forEach((v,i)=>{const f=v/tot,a1=a0+f*2*Math.PI,c=col(i,PAL[i%PAL.length]);if(f<=0){return}const po=Math.min(16,Math.max(0,pwv(i)||0)),pm=(a0+a1)/2,pdx=po*Math.cos(pm),pdy=po*Math.sin(pm),ptr=po?` transform="translate(${pdx.toFixed(2)},${pdy.toFixed(2)})"`:'';
   if(f>=.9999){g+=r0?`<path data-pi="${i}" fill-rule="evenodd" d="M${cx-R},${cy}a${R},${R} 0 1,0 ${2*R},0a${R},${R} 0 1,0 ${-2*R},0ZM${cx-r0},${cy}a${r0},${r0} 0 1,1 ${2*r0},0a${r0},${r0} 0 1,1 ${-2*r0},0Z" style="fill:${c}"/>`:`<circle data-pi="${i}" cx="${cx}" cy="${cy}" r="${R}" style="fill:${c}"/>`}
   else{const p1=pt(a0,R),p2=pt(a1,R),q1=pt(a1,r0),q2=pt(a0,r0),big=f>.5?1:0;
    g+=`<path data-pi="${i}"${ptr} d="M${p1[0].toFixed(2)},${p1[1].toFixed(2)}A${R},${R} 0 ${big},1 ${p2[0].toFixed(2)},${p2[1].toFixed(2)}${r0?`L${q1[0].toFixed(2)},${q1[1].toFixed(2)}A${r0},${r0} 0 ${big},0 ${q2[0].toFixed(2)},${q2[1].toFixed(2)}Z`:`L${cx},${cy}Z`}" style="fill:${c};stroke:var(--bg,#fff);stroke-width:2;stroke-linejoin:round"/>`}
   if(f>=.07){const m=(a0+a1)/2,lp=pt(m,r0?(R+r0)/2:R*.62);g+=tx((lp[0]+pdx).toFixed(1),(lp[1]+pdy+5).toFixed(1),Math.round(f*100)+'%','middle',13,'font-weight:700;fill:#fff;paint-order:stroke;stroke:#0006;stroke-width:3px')}
   a0=a1});
  if(r0)g+=tx(cx,cy+2,F(tot),'middle',24,'font-weight:800')+tx(cx,cy+22,'total','middle',12,'opacity:.65');
  const step=Math.min(44,236/n),fs=Math.max(10,Math.min(15,step*.5)),y0=140-step*n/2+step/2;
  V.forEach((v,i)=>{const y=y0+i*step;g+=`<rect data-pi="${i}" x="258" y="${y-fs*.55}" width="${fs}" height="${fs}" rx="3" style="fill:${col(i,PAL[i%PAL.length])}"/>`+tx(258+fs+8,y+fs*.35,L[i],'start',fs)+(step>=24?tx(258+fs+8,y+fs*.35+fs*.95,Math.round(v/tot*100)+'% · '+F(v),'start',Math.max(9,fs-3),'opacity:.7'):'')})}
 return g};
window.sfChartDraw=c=>{c.querySelector('svg').innerHTML=sfChartSvg(c.dataset.ct,c.dataset.l.split('|'),c.dataset.v.split('|').map(Number),{c:(c.dataset.c||'').split('|')})};
window.sfChart=(t,L,V,s='',o)=>{o=o||{};const cc=(o.c||[]).join('|');return `<div class="chart" data-ct="${t}" data-l="${ea(L.join('|'))}" data-v="${V.join('|')}"${cc.replace(/\|/g,'')?` data-c="${ea(cc)}"`:''} style="${s}"><svg viewBox="0 0 480 280" style="width:100%;height:100%;display:block">${window.sfChartSvg(t,L,V,o)}</svg></div>`};
}
