;
/* JS#006 id=sf_v3_s10 (L1327-1332) */
/* Step 10: export filenames. The old rule kept only A-Z a-z 0-9 _ - and space, so names in any other script (Bengali, Hindi, Chinese, accented Latin...) exported as ".pptx". Now only characters that operating systems forbid are removed. */
window.sfSafeName=function(n){var s=String(n==null?'':n);try{s=s.normalize('NFC')}catch(e){}
 s=s.replace(/[\\\/:*?"<>|\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().replace(/^\.+|[. ]+$/g,'');
 s=Array.from(s).slice(0,80).join('').trim();return s||'presentation'};
;
/* JS#007 (L1349-1460) */
/* ===== Many commands in one message: "s1 big circle red, s2 background white, s3 change 1st line to amiyo" ===== */
(()=>{
if(window.sfMulti)return;
/*M1*/
const REF=/\b(?:s|sl|sld|slides?|pages?)\s*#?\d{1,3}\b|\ball\s+(?:the\s+)?(?:slides|pages)\b|\bevery\s+slide\b|\b(?:whole|entire)\s+(?:deck|presentation)\b|\beverywhere\b/i,REFG=/\b(?:s|sl|sld|slides?|pages?)\s*#?\d{1,3}(?:\s*(?:-|–|to|through)\s*#?\d{1,3})?|\ball\s+(?:the\s+)?(?:slides|pages)\b|\bevery\s+slide\b|\b(?:whole|entire)\s+(?:deck|presentation)\b|\beverywhere\b/gi;
const refOnly=s=>REF.test(s)&&s.replace(REFG,'').replace(/\b(?:and|to|through)\b|[\s,&\-–#]/gi,'')==='';
function splitCmds(raw){let t=String(raw||'').trim();if(t.length<6||t[0]==='/')return null;
 const Q=[];t=t.replace(/"[^"]*"|“[^”]*”/g,m=>{Q.push(m);return'\u0001'+(Q.length-1)+'\u0001'});
 t=t.replace(/\s+(\d{1,2}[.)])\s+(?=(?:s|sl|slides?|pages?)\s*#?\d)/gi,'\n$1 ');
 const parts=t.split(/(\s*(?:\n+|;|,|\.\s+|\s+(?:and then|and also|then|after that|also|next|and)\s+)\s*)/i);
 const clean=s=>s.replace(/^\s*(?:\d{1,2}[.)]|[-•*])\s*/,'').trim(),out=[];let cur=clean(parts[0]);
 for(let k=1;k<parts.length;k+=2){const sep=parts[k],nx=clean(parts[k+1]||'');if(!nx)continue;
  if(REF.test(cur)&&!refOnly(cur)&&REF.test(nx)&&!refOnly(nx)){out.push(cur);cur=nx}else cur+=(/\n/.test(sep)?' ':sep.replace(/\s+/g,' '))+nx}
 out.push(cur);const res=out.map(s=>s.replace(/\u0001(\d+)\u0001/g,(m,i)=>Q[+i]).replace(/[,;]\s*$/,'').trim()).filter(Boolean);
 return res.length>=2&&res.length<=30?res:null}
const ORDN={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,last:-1,final:-1};
const ORD='first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|final|\\d{1,2}(?:st|nd|rd|th)?';
const ordv=w=>{w=String(w).toLowerCase();return ORDN[w]!=null?ORDN[w]:parseInt(w,10)};
const LRX=new RegExp('^\\s*(?:s|sl|slide|page)\\s*#?(\\d{1,3})\\s+(?:please\\s+)?(?:(change|set|make|edit|update|replace|rewrite|write|put|type|turn|delete|remove|clear|erase)\\s+)?(?:the\\s+)?(?:('+ORD+')\\s+(?:line|row)|(?:line|row)\\s*#?(\\d{1,2}))\\s*(?:(?:to|as|with|into|by)\\s+|=|:|-)?\\s*(.*)$','i');
function parseLine(p){const m=String(p).match(LRX);if(!m)return null;const del=/^(?:delete|remove|clear|erase)$/i.test(m[2]||'');let txt=(m[5]||'').trim().replace(/^["“'‘]|["”'’]$/g,'').replace(/\.$/,'').trim();
 if(!del&&!txt)return null;return{slide:+m[1],n:m[3]?ordv(m[3]):+m[4],del,text:txt}}
/*W1 word swap: "s1 change word amiyo to vyron", "s1, s2 replace amiyo with vyron", "s3 to s5 and s7 to s9 ...", "... in all slides"*/
const PFX='(?:s|sl|sld|slides?|pages?)',RS='(?:-|–|to|through|thru|till|until)',
 ITEM='(?:'+PFX+'\\s*#?)?\\d{1,3}(?:\\s*'+RS+'\\s*(?:'+PFX+'\\s*#?)?\\d{1,3})?',
 FIRST=PFX+'\\s*#?\\d{1,3}(?:\\s*'+RS+'\\s*(?:'+PFX+'\\s*#?)?\\d{1,3})?',
 LIST=FIRST+'(?:\\s*(?:,|&|\\+|and)\\s*'+ITEM+')*',
 ALLS='all(?:\\s+the)?\\s+(?:slides|pages)|every\\s+slide|(?:the\\s+)?(?:whole|entire)\\s+(?:deck|presentation)|everywhere',
 SC='(?:'+ALLS+'|'+LIST+')',
 QV='(?:"([^"]+)"|“([^”]+)”|‘([^’]+)’|\'([^\']+)\'|(.+?))',
 LEAD=new RegExp('^\\s*(?:please\\s+)?(?:(?:in|on|for)\\s+)?('+SC+')\\s*[:,\\-–]?\\s+(.+)$','i'),
 TRAIL=new RegExp('^(.+?)\\s+(?:(?:in|on|for|across|within|inside|from|of)\\s+(?:the\\s+)?('+SC+')|(everywhere))\\s*[.!]?$','i'),
 BODY=new RegExp('^(?:please\\s+)?(change|replace|swap|switch|rename|turn|update|edit|fix|correct)\\s+(?:the\\s+)?(?:(words?|phrase|term)\\s+)?'+QV+'\\s*(?:->|=>|→|=|\\bto\\b|\\bwith\\b|\\binto\\b|\\bby\\b)\\s*'+QV+'\\s*[.!]?$','i'),
 ALLRX=new RegExp('^(?:'+ALLS+')$','i'),
 RESV=/^(?:the\s+)?(?:title|heading|header|subtitle|background|bg|colou?r|font|size|theme|layout|lines?|text|image|picture|photo|logo|footer|notes?|shape|circle|box|slide|numbers?|style|design|animation|transition|border|shadow|chart|table)$/i;
const wordRx=f=>{f=f.trim();const e=f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+'),L=/^[\p{L}\p{N}_]/u.test(f)?'(?<![\\p{L}\\p{N}_])':'',R=/[\p{L}\p{N}_]$/u.test(f)?'(?![\\p{L}\\p{N}_])':'';return new RegExp(L+e+R,'giu')};
const mimic=(m,f,r)=>{if(m===f.trim())return r;if(m.length>1&&m===m.toUpperCase()&&m!==m.toLowerCase())return r.toUpperCase();const c=m.charAt(0);if(c!==c.toLowerCase()&&m.slice(1)===m.slice(1).toLowerCase())return r.charAt(0).toUpperCase()+r.slice(1);return r};
function slideNums(sc){const o=new Set();String(sc).replace(/(\d{1,3})(?:\s*(?:-|–|to|through|thru|till|until)\s*(?:[a-z]+\s*#?)?(\d{1,3}))?/gi,(m,a,b)=>{a=+a;b=b==null?a:+b;if(a>b){const x=a;a=b;b=x}for(let k=a;k<=b&&k<=999;k++)o.add(k);return m});return[...o].sort((x,y)=>x-y)}
function hasWord(idx,rx){return idx.some(i=>{const s=deck.slides[i];if(!s)return false;const d=document.createElement('div');d.innerHTML=s.h;const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/^(STYLE|SCRIPT)$/.test(n.parentNode.tagName))continue;rx.lastIndex=0;if(rx.test(n.nodeValue))return true}return false})}
function parseWord(raw){const t=String(raw||'').trim().replace(/\s+/g,' ');if(t.length<8)return null;let sc,body,m;
 if((m=t.match(LEAD))){sc=m[1];body=m[2]}else if((m=t.match(TRAIL))){body=m[1];sc=m[2]||m[3]}else return null;
 const b=body.trim().match(BODY);if(!b)return null;
 const pick=a=>{for(let k=0;k<5;k++)if(a[k]!=null)return{v:a[k].trim(),quoted:k<4};return null};
 const F=pick(b.slice(3,8)),R=pick(b.slice(8,13));if(!F||!R||!F.v||!R.v)return null;
 const explicit=!!b[2]||F.quoted,f=F.v.replace(/^the\s+/i,''),r=R.v;
 if(!f||f===r)return null;if(!explicit&&RESV.test(f))return null;
 const all=ALLRX.test(sc.trim()),q={w:1,find:f,repl:r,all,slides:all?null:slideNums(sc)};
 if(!explicit){const N=deck.slides.length,idx=all?[...Array(N).keys()]:q.slides.map(x=>x-1).filter(i=>i>=0&&i<N);if(!hasWord(idx,wordRx(f)))return null}
 return q}
/*M2*/
const $=s=>document.querySelector(s),say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
const und=[['↶ Undo',()=>window.sfX&&window.sfX.run({type:'undo_last'})]];
const P=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
const linesOf=d=>[...d.querySelectorAll('h1,h2,h3,h4,p,li')].filter(e=>!e.closest('svg,style,script,table,.ftr')&&e.textContent.trim()&&!e.querySelector('h1,h2,h3,h4,p,li'));
function runLine(q){const N=deck.slides.length,i=q.slide-1;if(i<0||i>=N){say('There is no slide '+q.slide+'. This deck has '+N+' slide'+(N===1?'':'s')+'.');return 0}
 const s=deck.slides[i];if(s.lk){say('Slide '+q.slide+' is locked 🔒, so I left it alone.');return 0}
 const d=P(s.h),L=linesOf(d);if(!L.length){say('Slide '+q.slide+' has no text lines to change.');return 0}
 const k=q.n<0?L.length-1:q.n-1;if(!(k>=0&&k<L.length)){say('Slide '+q.slide+' has only '+L.length+' line'+(L.length===1?'':'s')+', so there is no line '+(q.n<0?'last':q.n)+'.');return 0}
 const el=L[k],old=el.textContent.trim().slice(0,40);
 if(q.del){el.remove()}else el.textContent=q.text;
 s.h=d.innerHTML;cur=i;render();try{flushSave()}catch(e){}
 say(q.del?'Slide '+q.slide+': removed line '+(k+1)+' (“'+old+'”).':'Slide '+q.slide+': line '+(k+1)+' changed from “'+old+(old.length>=40?'…':'')+'” to “'+q.text+'”.',und);return 1}
const rngS=a=>{const o=[];for(let i=0;i<a.length;){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;o.push(j>i+1?a[i]+'–'+a[j]:j>i?a[i]+', '+a[j]:''+a[i]);i=j+1}return o.join(', ')};
function runWord(q){const N=deck.slides.length;let idx;
 if(q.all){idx=[...Array(N).keys()]}else{const bad=q.slides.filter(x=>x<1||x>N);if(bad.length){say('There is no slide '+bad.slice(0,4).join(', ')+(bad.length>4?'…':'')+'. This deck has '+N+' slide'+(N===1?'':'s')+'.');return 0}idx=q.slides.map(x=>x-1)}
 const rx=wordRx(q.find),done=[],none=[],locked=[];let total=0;
 idx.forEach(i=>{const s=deck.slides[i];if(s.lk){locked.push(i+1);return}
  const d=P(s.h),w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode);
  let c=0,cn=0;a.forEach(x=>{if(/^(STYLE|SCRIPT)$/.test(x.parentNode.tagName))return;const v=x.nodeValue.replace(rx,m=>(c++,mimic(m,q.find,q.repl)));if(v!==x.nodeValue)x.nodeValue=v});
  if(c)s.h=d.innerHTML;
  if(s.n){const v=String(s.n).replace(rx,m=>(cn++,mimic(m,q.find,q.repl)));if(cn)s.n=v}
  if(c||cn){done.push(i+1);total+=c+cn}else none.push(i+1)});
 const where=q.all?'any slide':'slide'+(idx.length===1?' ':'s ')+rngS(idx.map(x=>x+1)),lk=locked.length?'\nLocked 🔒 and left alone: slide'+(locked.length===1?' ':'s ')+rngS(locked)+'.':'';
 if(!total){say('I couldn’t find the word “'+q.find+'” on '+where+'. Matching is whole-word and ignores capital letters.'+lk);return 0}
 render();try{flushSave()}catch(e){}
 say('Changed “'+q.find+'” to “'+q.repl+'” '+total+' time'+(total===1?'':'s')+' on slide'+(done.length===1?' ':'s ')+rngS(done)+'.'+(none.length&&none.length<=12?'\nNo “'+q.find+'” on slide'+(none.length===1?' ':'s ')+rngS(none)+'.':'')+lk,und);return 1}
const chn=()=>$('#chn'),chi=()=>$('#chi'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let running=false,stopped=false;
async function idle(){await sleep(120);const t0=Date.now();while(chn()&&chn().classList.contains('stop')&&!stopped&&Date.now()-t0<180000)await sleep(150)}
/* slide numbers in the message always mean the deck as it was when you sent it, even after deletes, moves or new slides */
function remap(orig,txt){const gone=[];const out=txt.replace(/\b(s|sl|sld|slides?|pages?)(\s*#?)(\d{1,3})\b(?:(\s*(?:-|–|to|through)\s*#?)(\d{1,3}))?/gi,(m,a,sp,n,mid,n2)=>{
  const f=x=>{x=+x;if(x<1||x>orig.length)return x;const j=deck.slides.indexOf(orig[x-1]);if(j>=0)return j+1;if(deck.slides.length>=orig.length)return x;gone.push(x);return x};
  const p=f(n),q=n2!=null?f(n2):null;return a+sp+p+(n2!=null?mid+q:'')});return{text:out,gone:[...new Set(gone)]}}
const BAD=/not finding|couldn.t|could not|no such|there is no|unknown|don.t understand|didn.t understand|nothing (?:was )?changed|need (?:a|the|to)|isn.t|is locked|has only|not available|model error|too many/i;
const lastA=()=>{const l=[...document.querySelectorAll('#chl .cm.a')];return l[l.length-1]};
const countA=()=>document.querySelectorAll('#chl .cm.a').length;
function restore(snap,n){const o=JSON.parse(snap);Object.keys(deck).forEach(k=>{if(!(k in o))delete deck[k]});Object.assign(deck,o);cur=Math.min(cur,deck.slides.length-1);render();try{flushSave()}catch(e){}say('Undid all '+n+' commands from that message. Your deck is back as it was before them.')}
async function runAll(list){running=true;stopped=false;
 const snap=JSON.stringify(deck),orig=deck.slides.slice(),res=[];
 say('Running '+list.length+' commands one after another. Slide numbers mean the deck as it is now, even if an earlier command deletes or adds slides.\n'+list.map((x,i)=>(i+1)+'. '+x).join('\n'));
 for(let k=0;k<list.length;k++){if(stopped)break;const p=list[k],r=remap(orig,p);
  if(r.gone.length){say('Skipped “'+p+'”: slide '+r.gone.join(', ')+' was removed earlier in this batch.');res.push(0);continue}
  const q=parseLine(r.text)||parseWord(r.text);let ok=1;
  if(q){const l=$('#chl');if(l){const u=document.createElement('div');u.className='cm u';u.textContent=p;l.appendChild(u);l.scrollTop=l.scrollHeight}ok=q.w?runWord(q):runLine(q);await sleep(150)}
  else{if(!window.sfChatSend){ok=0;break}const n0=countA();window.sfChatSend(r.text);await idle();const m=lastA();ok=countA()>n0&&m?(m.classList.contains('err')||BAD.test(m.textContent)?0:1):1}
  res.push(ok)}
 const done=res.length,bad=list.map((x,i)=>res[i]===0?x:null).filter(Boolean),good=res.filter(x=>x===1).length;
 const chips=[];if(good)chips.push(['↶ Undo all '+good,()=>restore(snap,good)]);if(bad.length&&!stopped)chips.push(['🔁 Retry '+bad.length+' that failed',()=>runAll(bad)]);
 running=false;
 say((stopped?'Stopped after '+done+' of '+list.length+' commands.\n':'Finished '+list.length+' commands.\n')+list.slice(0,done).map((x,i)=>(res[i]===0?'✗ ':'✓ ')+(i+1)+'. '+x).join('\n')+(bad.length?'\n\nThe ✗ ones did not work. Check the wording, or tap Retry.':''),chips)}
const agentOn=()=>{const b=$('#cmode [data-m=agent]');return !!b&&b.getAttribute('aria-pressed')==='true'};
function take(e){const c=chi();if(!c||agentOn())return;const t=c.value.trim();if(!t)return;
 if(running){if(e.type==='click'&&chn()&&chn().classList.contains('stop')){stopped=true}return}
 const list=splitCmds(t);
 if(!list){const q=parseLine(t)||parseWord(t);if(q){e.stopImmediatePropagation();e.preventDefault();c.value='';c.style.height='';c.dispatchEvent(new Event('input'));const l=$('#chl');if(l){const u=document.createElement('div');u.className='cm u';u.textContent=t;l.appendChild(u)}q.w?runWord(q):runLine(q)}return}
 e.stopImmediatePropagation();e.preventDefault();c.value='';c.style.height='';c.dispatchEvent(new Event('input'));runAll(list)}
addEventListener('keydown',e=>{if(e.target&&e.target.id==='chi'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing)take(e)},true);
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#chn');if(!b)return;if(running&&b.classList.contains('stop')){stopped=true;return}if(!b.classList.contains('stop'))take(e)},true);
addEventListener('DOMContentLoaded',()=>{const c=chi();if(c)c.placeholder='e.g. s1 big circle red, s2 background white, s3 change 1st line to amiyo, s4 to s6 change word amiyo to vyron'});
window.sfMulti={split:splitCmds,parseLine,parseWord,run:runAll,remap};
})();
;
/* JS#008 (L1467-1473) */
   // Keep dead localhost:3000 redirect hidden unless explicitly running on a companion :3000 dev bridge
   if (window.location.port === '3000') {
     var btn = document.getElementById('slidebetaLocalhostBtn');
     if (btn) btn.style.display = 'none';
   }
 
;
/* JS#009 id=sf-unhide-logic (L1649-1695) */
(function(){
  function doUnhide(){
    if(window.sfUnhideChat){
      window.sfUnhideChat();
    } else if(window.setChatOpen){
      window.setChatOpen(true);
    } else {
      document.querySelector('main')?.classList.add('chat');
    }
  }

  const tab = document.getElementById('sf_unhide_panel_tab');
  if(tab) tab.onclick = e => { e.preventDefault(); doUnhide(); };

  const fab = document.getElementById('sf_unhide_fab');
  if(fab) fab.onclick = e => { e.preventDefault(); doUnhide(); };

  // Sync function to show/hide dynamically
  window.sfSyncUnhideButtons = function(isOpen){
    const open = (isOpen !== undefined) ? isOpen : !!document.querySelector('main')?.classList.contains('chat');
    if(tab) tab.style.display = open ? 'none' : 'flex';
    if(fab) fab.style.display = open ? 'none' : 'flex';
  };

  // Keyboard shortcut: Alt+A to toggle/unhide
  window.addEventListener('keydown', e => {
    if(e.altKey && (e.key === 'a' || e.key === 'A') && !e.ctrlKey && !e.metaKey){
      const el = document.activeElement;
      if(el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/i.test(el.tagName))) return;
      e.preventDefault();
      const isOpen = document.querySelector('main')?.classList.contains('chat');
      if(isOpen){
        if(window.setChatOpen) window.setChatOpen(false);
        else document.querySelector('main')?.classList.remove('chat');
      } else {
        doUnhide();
      }
    }
  });

  // Initial sync
  setTimeout(()=>{
    window.sfSyncUnhideButtons();
  }, 100);
})();
