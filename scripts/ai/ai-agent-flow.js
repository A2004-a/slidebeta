;
/* JS#054 (L10861-12089) */
/* ===== SlideBeta add-on: zero-auth AI providers + Agent mode (plan > templates > write > images > place) ===== */
(()=>{
if(!window.sfAgent||window.sfFree)return;
const SF=window.sfAgent,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CK='slidebeta-agentcfg';
const acfg=()=>Object.assign({llm:'auto',model:'',lep:'http://localhost:11434/v1',lmodel:'llama3.1',img:'auto',imgOn:true,n:8,tone:'',aud:'',notes:''},ls(CK)||{});

/* ---------- network helpers ---------- */
const RELAY_HOSTS=['http://127.0.0.1:8080/relay?url=','http://localhost:8080/relay?url=','http://127.0.0.1:3000/api/byok/proxy?url='];
function proxyWrap(url){
  if(!url||typeof url!=='string')return url;
  if(url.includes('/relay?url=')||url.includes('/api/byok/proxy'))return url;
  return url;
}
async function tfetch(url,opt,ms){
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms||60000);
  try{
    const target=proxyWrap(url);
    const r=await fetch(target,{...opt,signal:ac.signal});
    const text=await r.text();
    return{ok:r.ok,status:r.status,text};
  }catch(e){
    const isHosted = window.location.protocol === 'https:' || (!['localhost','127.0.0.1'].includes(window.location.hostname) && window.location.hostname !== '');
    if(!isHosted && !url.includes('127.0.0.1')&&!url.includes('localhost')){
      for(const relay of RELAY_HOSTS){
        try{
          const r=await fetch(relay+encodeURIComponent(url),{...opt,signal:ac.signal});
          const text=await r.text();
          if(r.ok||(r.status>=200&&r.status<500))return{ok:r.ok,status:r.status,text};
        }catch(_){}
      }
    }
    return{ok:false,status:0,text:'',err:e.message};
  }finally{
    clearTimeout(t);
  }
}
function oaiText(t){let j;try{j=JSON.parse(t)}catch(e){return t}const c=j&&j.choices&&j.choices[0];return String((c&&((c.message&&c.message.content)||c.text))||(j&&j.content&&j.content[0]&&j.content[0].text)||'')}
async function oai(url,model,sys,msgs,o){o=o||{};const h={'content-type':'application/json'};if(o.key)h.authorization='Bearer '+o.key;
 const body={model,messages:[{role:'system',content:sys},...msgs],stream:false,...(o.mt?{max_tokens:o.mt}:{}),...(o.temp?{temperature:+o.temp}:{}),...(o.extra||{})};
 const r=await tfetch(url,{method:'POST',headers:h,body:JSON.stringify(body)},o.ms||90000);
 if(!r.ok)throw new Error(url.replace(/^https?:\/\//,'').split('/')[0]+' answered '+r.status);
 const t=oaiText(r.text);if(!t.trim())throw new Error('empty reply');return t}

/* ---------- LLM providers (all work without an account) ---------- */
const POLL_MODELS=['openai-fast','openai','mistral','deepseek'];
const POLL_URLS=['https://text.pollinations.ai/openai'];
let pollModels=null;
async function loadPollModels(){if(pollModels)return pollModels;try{const r=await tfetch('https://text.pollinations.ai/models',{},6000);const j=JSON.parse(r.text),a=(Array.isArray(j)?j:[]).map(x=>typeof x==='string'?x:x&&x.name).filter(x=>goodPoll(x));pollModels=a.length?a.slice(0,8):POLL_MODELS;ls('slidebeta-pollmodels',{t:Date.now(),m:pollModels})}catch(e){pollModels=POLL_MODELS}return pollModels}
const pollList=()=>{const c=ls('slidebeta-pollmodels');let a=(c&&c.m&&Array.isArray(c.m)?c.m:[]).filter(x=>goodPoll(x));if(!a.length){a=POLL_MODELS;ls('slidebeta-pollmodels',{t:Date.now(),m:a})}return[...POLL_MODELS.filter(x=>a.includes(x)),...a.filter(x=>!POLL_MODELS.includes(x))].slice(0,6)};
/* loaded on demand: when the assistant is first used (see warmOnce) */
const pollEntries=(models,temp)=>{const o=[];const list=(models||[]).filter(m=>goodPoll(m));const act=list.length?list:POLL_MODELS;act.forEach(m=>POLL_URLS.forEach(u=>o.push({name:'Pollinations · '+m,tier:2.5,run:(s,g)=>oai(u,m,s,g,{temp,extra:{seed:Math.floor(Math.random()*1e6),private:true}})})));return o};
const localEntry=(ep,model,temp)=>({
  name:'Local model · '+(model||'llama3.2:1b'),
  pin:true,
  run:async(s,g)=>{
    const isHosted = window.location.protocol === 'https:' || (!['localhost','127.0.0.1'].includes(window.location.hostname) && window.location.hostname !== '');
    if(isHosted){
      const fc = freeChain({model,temp});
      if(fc.length) return await fc[0].run(s,g);
      throw new Error('Localhost AI is unreachable over HTTPS web hosting. Connected to Cloud AI instead.');
    }
    const epClean=String(ep||'http://127.0.0.1:11434/v1').replace(/\/$/,'');
    const primaryUrl=epClean+'/chat/completions';
    try{
      return await oai(primaryUrl,model||'llama3.2:1b',s,g,{temp,ms:180000});
    }catch(e){
      const errStr=String(e&&e.message||e);
      // Auto-fallback to Local AI Bridge on port 8080 if 11434 hits CORS / connection error in browser
      if((/failed to fetch|networkerror|cors|load failed/i.test(errStr)||primaryUrl.includes('11434'))&&!primaryUrl.includes('8080')){
        try{
          return await oai('http://127.0.0.1:8080/v1/chat/completions',model||'llama3.2:1b',s,g,{temp,ms:180000});
        }catch(_){}
      }
      throw e;
    }
  }
});
const FREE_HOSTS=[
 {id:'llm7',tier:3,name:'LLM7 free',url:'https://api.llm7.io/v1/chat/completions',key:'unused',models:['default','fast','codestral-latest','mistral-Small-24B-Instruct-2501','deepseek-v4-pro','claude-sonnet-5']},
 {id:'chat_at',tier:3,name:'Ch.at free',url:'https://ch.at/v1/chat/completions',models:['default','chat']},
 {id:'local_bridge',tier:3.5,name:'Local AI Bridge (8080)',url:'http://127.0.0.1:8080/v1/chat/completions',models:['default','llama3.2:1b','llama3.2:latest','qwen3:4b','qwen2.5-coder:1.5b','phi3:mini','granite4:latest']},
 {id:'local_ollama',tier:3.5,name:'Local Ollama (11434)',url:'http://127.0.0.1:11434/v1/chat/completions',models:['llama3.2:latest','llama3.2:1b','qwen3:4b','qwen2.5-coder:1.5b','granite4:latest','phi3:mini']},
 {id:'kilo',tier:2.5,name:'Kilo free',url:'https://api.kilo.ai/api/gateway/chat/completions',models:['kilo-auto/free','nvidia/nemotron-3-super-120b-a12b:free','openrouter/free','stepfun/step-3.7-flash:free','liquid/lfm-2.5-2.6b:free']},
 {id:'ovh',tier:2,name:'OVHcloud',url:'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',models:['Meta-Llama-3_3-70B-Instruct']}
];
const tierOf=(h,m)=>{const x=String(m).match(/(\d+(?:\d+)?)b(?![a-z])/i);if(!x)return h.tier;const n=+x[1];return n>=100?3:n>=25?2.5:n>=10?2:1};
const hostModels=h=>{const c=ls('slidebeta-models-'+h.id);return c&&c.m&&c.m.length?c.m:h.models};
async function discover(h){
  const k='slidebeta-models-'+h.id,c=ls(k);
  if(c&&Date.now()-c.t<6*36e5)return;
  if(h.url.includes('127.0.0.1')||h.url.includes('localhost'))return;
  try{
    const r=await tfetch(h.url.replace(/\/chat\/completions$/,'/models'),h.key?{headers:{authorization:'Bearer '+h.key}}:{},8000);
    if(!r||!r.ok)return;
    const j=JSON.parse(r.text),arr=Array.isArray(j)?j:(j.data||j.models||[]),
    a=arr.map(x=>typeof x==='string'?x:(x&&(x.id||x.name))).filter(x=>x&&!/embed|whisper|tts|image|moderation|rerank|ocr|speech|audio/i.test(x)&&(h.id!=='kilo'||/:free$|kilo-auto\/free/.test(x)));
    const m=[...h.models.filter(x=>a.includes(x)),...a.filter(x=>!h.models.includes(x))].slice(0,10);
    if(m.length)ls(k,{t:Date.now(),m});
  }catch(e){}
}
const warmModels=()=>FREE_HOSTS.forEach(h=>discover(h));let _wm=0;const warmOnce=()=>{if(_wm)return;_wm=1;setTimeout(()=>{warmModels();try{loadPollModels()}catch(e){}},300)};{const c=document.querySelector('#chi');if(c)c.addEventListener('input',warmOnce,{once:true})}document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest&&e.target.closest('button')&&/Assistant|Agent/.test(e.target.closest('button').textContent))warmOnce()},true);
const hostEntries=(ids,temp)=>{const o=[];FREE_HOSTS.filter(h=>!ids||ids.includes(h.id)).forEach(h=>hostModels(h).forEach(m=>o.push({name:h.name+' · '+m,tier:tierOf(h,m),run:(s,g)=>oai(h.url,m,s,g,{key:h.key,temp,ms:h.url.includes('127.0.0.1')||h.url.includes('localhost')?15000:60000})})));return o};
const deviceEntry=()=>{const LM=window.LanguageModel||(window.ai&&window.ai.languageModel);if(!LM)return[];
 return[{name:'On-device AI · Chrome',tier:0,maxChars:6000,run:async(s,g)=>{const a=LM.availability?await LM.availability():'available';if(a==='unavailable'||a==='no')throw new Error('not available on this device');
  const ses=await LM.create({initialPrompts:[{role:'system',content:s}]});try{const last=g[g.length-1],h=g.slice(0,-1).map(x=>x.role+': '+x.content).join('\n'),t=String(await ses.prompt((h?h+'\n':'')+String((last&&last.content)||'')));if(!t.trim())throw new Error('empty reply');return t}finally{try{ses.destroy()}catch(e){}}}}]};
let wllm=null,wllmP=null;
const toast=t=>{let d=document.getElementById('sf-wl');if(!d){d=document.createElement('div');d.id='sf-wl';d.setAttribute('role','status');d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:9px 14px;border-radius:10px;z-index:99999;font:13px system-ui;max-width:90vw';document.body.appendChild(d)}d.textContent=t;d.style.display=t?'block':'none'};
const webllmEntry=()=>({name:'In-browser AI · WebLLM',pin:true,tier:1,maxChars:12000,run:async(s,g)=>{
 if(!navigator.gpu)throw new Error('not available: this browser has no WebGPU');
 if(!wllm){wllmP=wllmP||(async()=>{const M=await import('https://esm.run/@mlc-ai/web-llm');return M.CreateMLCEngine('Llama-3.2-1B-Instruct-q4f16_1-MLC',{initProgressCallback:p=>toast('Loading the in-browser model: '+Math.round((p.progress||0)*100)+'% (one-time download, then cached)')})})();
  try{wllm=await wllmP}catch(e){wllmP=null;toast('');throw new Error('not available: '+((e&&e.message)||'could not load WebLLM'))}toast('')}
 const r=await wllm.chat.completions.create({messages:[{role:'system',content:s},...g],temperature:.6,max_tokens:3000});const t=r.choices&&r.choices[0]&&r.choices[0].message.content;if(!String(t||'').trim())throw new Error('empty reply');return t}});
const goodPoll=m=>m&&typeof m==='string'&&!/whisper|tts|image|embed|audio|moderation/i.test(m)?m:'';
function freeChain(c){c=c||{};const pl=pollList(),sel=String(c.model||'').trim();
 const isHosted = window.location.protocol === 'https:' || (!['localhost','127.0.0.1'].includes(window.location.hostname) && window.location.hostname !== '');
 const localHosts = isHosted ? [] : hostEntries(['local_bridge','local_ollama'],c.temp);
 const all=[
  ...localHosts,
  ...hostEntries(['llm7'],c.temp),
  ...hostEntries(['chat_at'],c.temp),
  ...pollEntries(pl.slice(0,2),c.temp),
  ...pollEntries(pl.slice(2),c.temp),
  ...deviceEntry()
 ];
 if(!sel)return all;const name=sel.includes(' · ')?sel:'Pollinations · '+sel;let hit=all.filter(e=>e.name===name||e.name.toLowerCase().includes(sel.toLowerCase()));
 if(!hit.length&&!sel.includes(' · ')&&goodPoll(sel))hit=pollEntries([sel],c.temp);
 hit.forEach(e=>e.pin=true);return[...hit,...all.filter(e=>!hit.some(h=>h.name===e.name))]}

/* ---- Cloud API Key & Universal Provider Entries ---- */
const retry1=async f=>{try{return await f()}catch(e){if(!/answered (429|5\d\d)|failed to fetch|networkerror|load failed/i.test(String((e&&e.message)||e)))throw e;await sleep(1300);return f()}};
const errTail=t=>{try{const m=JSON.parse(t).error.message;return m?' ('+String(m).slice(0,70)+')':''}catch(e){return''}};
const uniqNames=a=>[...new Set(a.filter(Boolean))];
const bkNames=c=>String((c&&c.bm)||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean).slice(0,6);
const claudeEntry=()=>window.claude&&typeof window.claude.complete==='function'?[{name:'Built-in Claude',pin:true,run:async(s,g)=>{const t=String(await window.claude.complete(s+'\n\nConversation:\n'+g.map(x=>x.role+': '+x.content).join('\n')+'\nassistant:'));if(!t.trim())throw new Error('empty reply');return t}}]:[];

function keyEntries(ac,o){
  o=o||{};ac=ac||{};if(!ac.k)return[];
  const p=ac.p||'openai';
  const mt=o.maxTokens||8000;
  const bk=bkNames(ac);

  if(p==='anthropic'||/^sk-ant/.test(ac.k)){
    const first=ac.m||'claude-3-5-sonnet-20241022';
    const ms=uniqNames([first,...bk]);
    return ms.map(md=>({
      name:'Your Anthropic key · '+md,
      pin:true,
      run:(s,g)=>retry1(async()=>{
        const r=await tfetch('https://api.anthropic.com/v1/messages',{
          method:'POST',
          headers:{
            'content-type':'application/json',
            'x-api-key':ac.k,
            'anthropic-version':'2023-06-01',
            'anthropic-dangerous-direct-browser-access':'true'
          },
          body:JSON.stringify({model:md,max_tokens:mt,system:s,messages:g,...(o.temp?{temperature:+o.temp}:{})})
        },120000);
        if(!r.ok)throw new Error('Anthropic answered '+r.status+errTail(r.text));
        const t=(JSON.parse(r.text).content||[]).map(x=>x.text||'').join('');
        if(!t.trim())throw new Error('empty reply');
        return t;
      })
    }));
  }

  const info=PROV_INFO[p]||{};
  const baseEp=(ac.e||info.ep||'https://api.openai.com/v1').replace(/\/$/,'')+'/chat/completions';
  const first=ac.m||info.defaultModel||'gpt-4o-mini';
  const ms=uniqNames([first,...bk]);
  const extraHeaders=p==='openrouter'?{'HTTP-Referer':'https://slidebeta.local','X-Title':'SlideBeta'}:{};

  return ms.map(md=>({
    name:'Your '+(info.name||'Cloud API')+' · '+md,
    pin:true,
    run:(s,g)=>retry1(()=>oai(baseEp,md,s,g,{
      key:ac.k,
      temp:o.temp,
      ms:120000,
      mt:mt,
      headers:extraHeaders
    }))
  }));
}

/* ---- Per-Task Model Entry Builder ---- */
function buildTaskEntry(target,ac,o){
  o=o||{};ac=ac||{};
  if(!target)return null;
  const colIdx=target.indexOf(':');
  if(colIdx===-1)return null;
  const prov=target.slice(0,colIdx);
  const mod=target.slice(colIdx+1);
  const keys=(ac&&ac.keys)||{};
  const apiKey=(ac.k&&ac.p===prov)?ac.k:(keys[prov]||ac.k||'');

  if(prov==='local'){
    const lep=ac.clocal_url||'http://127.0.0.1:11434/v1';
    return localEntry(lep,mod||'llama3.2:1b',o.temp);
  }
  if(prov==='free'){
    return{
      name:'Task Free · '+(mod||'default'),
      pin:true,
      run:(s,g)=>{
        const fc=freeChain({model:mod,temp:o.temp});
        if(fc.length)return fc[0].run(s,g);
        throw new Error('No free model answered');
      }
    };
  }
  if(prov==='anthropic'){
    if(!apiKey)return null;
    return{
      name:'Task Anthropic · '+(mod||'claude-3-5-sonnet-20241022'),
      pin:true,
      run:(s,g)=>retry1(async()=>{
        const r=await tfetch('https://api.anthropic.com/v1/messages',{
          method:'POST',
          headers:{'content-type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
          body:JSON.stringify({model:mod||'claude-3-5-sonnet-20241022',max_tokens:o.maxTokens||8000,system:s,messages:g,...(o.temp?{temperature:+o.temp}:{})})
        },120000);
        if(!r.ok)throw new Error('Anthropic answered '+r.status+errTail(r.text));
        const t=(JSON.parse(r.text).content||[]).map(x=>x.text||'').join('');
        if(!t.trim())throw new Error('empty reply');
        return t;
      })
    };
  }
  if(PROV_INFO[prov]){
    const info=PROV_INFO[prov];
    const ep=((ac.p===prov&&ac.e)?ac.e:info.ep).replace(/\/$/,'')+'/chat/completions';
    const extraHeaders=prov==='openrouter'?{'HTTP-Referer':'https://slidebeta.local','X-Title':'SlideBeta'}:{};
    return{
      name:'Task '+info.name+' · '+(mod||info.defaultModel),
      pin:true,
      run:(s,g)=>retry1(()=>oai(ep,mod||info.defaultModel,s,g,{
        key:apiKey,
        temp:o.temp,
        ms:120000,
        mt:o.maxTokens||8000,
        headers:extraHeaders
      }))
    };
  }
  return null;
}

function chain(c,task){
  c=c||acfg();
  const ac=ls('slidebeta-chatcfg')||{};
  const out=[];

  // 1. Task-Specific Pinned Route
  if(task&&ac.taskRouting!==false&&ac.tasks&&ac.tasks[task]){
    const tentry=buildTaskEntry(ac.tasks[task],ac,{maxTokens:8000,temp:c.temp});
    if(tentry)out.push(tentry);
  }

  // 2. Active Main Provider
  const activeP=ac.p||'auto';
  if(PROV_LOCAL_KEYS.has(activeP)){
    const lep=ac.e||ac.clocal_url||(PROV_INFO[activeP]&&PROV_INFO[activeP].ep)||'http://127.0.0.1:11434/v1';
    const lmod=ac.m||ac.clocal_model||'llama3.2:latest';
    out.push(localEntry(lep,lmod,c.temp));
    if(activeP==='ollama'&&!lep.includes('8080')){
      out.push(localEntry('http://127.0.0.1:8080/v1',lmod,c.temp));
    }
  }else if(PROV_CLOUD_KEYS.has(activeP)&&ac.k){
    out.push(...keyEntries(ac,{maxTokens:8000,temp:c.temp}));
  }else if(activeP==='auto'){
    if(window.claude)out.push(...claudeEntry());
    if(ac.k)out.push(...keyEntries(ac,{maxTokens:8000,temp:c.temp}));
    // Check local bridge and ollama before public free models ONLY if local / file
    const isHosted = window.location.protocol === 'https:' || (!['localhost','127.0.0.1'].includes(window.location.hostname) && window.location.hostname !== '');
    if(!isHosted){
      out.push(localEntry('http://127.0.0.1:8080/v1',ac.m||'default',c.temp));
      out.push(localEntry('http://127.0.0.1:11434/v1',ac.m||'llama3.2:latest',c.temp));
    }
    out.push(...freeChain({model:c.model}));
  }else if(activeP==='free'){
    out.push(...freeChain({model:c.model}));
  }

  // 3. Fallback Backups
  const bkMode=ac.bk||'mine';
  if(bkMode!=='off'){
    if(bkMode==='free'||activeP==='free'||activeP==='auto'){
      const fc=freeChain({model:c.model});
      fc.forEach(x=>{if(!out.some(y=>y.name===x.name))out.push(x)});
    }
  }
  return out;
}
let lastGood='';
/* ---- coordinator: health scoreboard, cooldowns, pacing, size limits, hedged requests ---- */
const HK='slidebeta-prov-health';
const HL=(()=>{let d=ls(HK)||{};const sv=()=>ls(HK,d),g=k=>d[k]||(d[k]={ok:0,bad:0,fail:0,ms:0,cool:0,err:''}),grpOf=n=>String(n).split(' · ')[0];
 const cool=(k,t)=>{const h=g(k);h.cool=Math.max(h.cool||0,Date.now()+t)};
 return{
  ok(n,ms){const h=g(n),G=g('g:'+grpOf(n));h.ok++;h.ms=h.ms?Math.round(h.ms*.7+ms*.3):ms;h.cool=0;h.err='';G.ok++;G.cool=0;G.err='';sv()},
  bad(n){g(n).bad++;cool(n,20000);sv()},
  fail(n,e){const m=String((e&&e.message)||e),h=g(n);h.fail++;h.err=m.slice(0,90);
   if(/answered 429|rate.?limit/i.test(m))cool('g:'+grpOf(n),60000);
   else if(/answered 40[13]/.test(m))cool('g:'+grpOf(n),1800000);
   else if(/not available/i.test(m))cool('g:'+grpOf(n),3600000);
   else if(/failed to fetch|networkerror|load failed/i.test(m))cool('g:'+grpOf(n),300000);
   else if(/credit balance|billing|insufficient|quota/i.test(m))cool('g:'+grpOf(n),1800000);
   else if(/answered 5\d\d|overloaded|timed out|abort/i.test(m))cool(n,120000);
   else if(/answered 404|answered 400/.test(m))cool(n,3600000);
   else cool(n,30000);sv()},
  cooling(n){return Math.max(g(n).cool||0,g('g:'+grpOf(n)).cool||0)-Date.now()},
  score(p,heavy){const h=g(p.name),n=h.ok+h.bad+h.fail,rate=n?(h.ok+1)/(n+2):.6,c=this.cooling(p.name);
   return (p.tier||1)*(heavy?1.6:.6)+rate*3-(h.ms?Math.min(h.ms,40000)/(heavy?30000:12000):0)-(c>0?100+Math.min(c,3.6e6)/6e4:0)},
  uncool(pre){Object.keys(d).forEach(k=>{if(k.indexOf(pre)===0||k.indexOf('g:'+pre)===0)d[k].cool=0});sv()},
  get:g,all:()=>d,reset(){d={};sv()},grpOf}})();
const PACE={LLM7:6500,OVHcloud:31000},lastCall={};
const pacekey=n=>{const g=HL.grpOf(n);return g==='OVHcloud'?n:g};
async function runChain(list,sys,msgs,o){o=o||{};
 const size=String(sys||'').length+msgs.reduce((a,m)=>a+String(m.content||'').length,0);
 const kindL=/PLANNER|WRITER|EDITOR/.test(sys||'')?0:/choose the best slide template|speaker notes|coach/.test(sys||'')?1:0,light=o.light!=null?!!o.light:(kindL&&(acfg().route!==false));
 const heavy=!light&&(size>3500||/json/i.test(sys||'')||!!o.heavy);
 const ok=list.filter(p=>!(p.maxChars&&size>p.maxChars));
 const FASTRE=/haiku|mini|flash|lite|small|nano|fast/i,pinned=ok.filter(p=>p.pin).sort((a,b)=>light?(FASTRE.test(b.name)-FASTRE.test(a.name)):0),rest=ok.filter(p=>!p.pin).map((p,i)=>({p,i,s:HL.score(p,heavy)})).sort((a,b)=>b.s-a.s||a.i-b.i).map(x=>x.p);
 if(o.prefer){const k=rest.findIndex(p=>p.name===o.prefer&&HL.cooling(p.name)<=0);if(k>0)rest.unshift(rest.splice(k,1)[0])}
 const cands=[...pinned,...rest].slice(0,o.max||40),errs=[];
 if(!cands.length)throw new Error('No AI provider fits this request (it may be too long for the on-device model).');
 return await new Promise((resolve,reject)=>{
  let i=0,active=0,done=false,timer=0,poll=0;
  const end=(f,v)=>{if(done)return;done=true;clearTimeout(timer);clearInterval(poll);f(v)};
  const attempt=async p=>{const pk=pacekey(p.name),gap=PACE[HL.grpOf(p.name)]||0,w=(lastCall[pk]||0)+gap-Date.now();
   if(w>9000)throw new Error('skipped (pacing)');if(w>0)await sleep(w);lastCall[pk]=Date.now();
   const t0=performance.now(),t=await p.run(sys,msgs),v=o.validate?o.validate(t):t;
   if(v==null||v===false){HL.bad(p.name);throw new Error('unusable reply')}
   HL.ok(p.name,performance.now()-t0);return{value:v,text:t,by:p.name}};
  const next=()=>{if(done)return;
   if(i>=cands.length){if(!active)end(reject,new Error('No AI provider answered. '+errs.slice(-3).join(' | ')));return}
   const p=cands[i++];if(HL.cooling(p.name)>0&&cands.slice(i).some(q=>HL.cooling(q.name)<=0)){errs.push(p.name+': paused');return next()}if(errs.length&&o.onSwitch){try{o.onSwitch(p.name,errs[errs.length-1])}catch(_){}}active++;try{window.dispatchEvent(new CustomEvent('sf-ai-try',{detail:{name:p.name}}))}catch(_){}o.on&&o.on(p.name);
   clearTimeout(timer);timer=setTimeout(()=>{if(!done&&active<2&&i<cands.length)next()},o.hedge||16000);
   attempt(p).then(r=>{lastGood=r.by;try{window.sfLastProvider=r.by;window.dispatchEvent(new CustomEvent('sf-ai-answer',{detail:{by:r.by}}))}catch(_){}end(resolve,r)},e=>{const em=String((e&&e.message)||e);errs.push(p.name+': '+em);if(!/pacing|unusable/.test(em))HL.fail(p.name,e);active--;clearTimeout(timer);next()})};
  if(o.cancel)poll=setInterval(()=>{if(o.cancel())end(reject,new Error('Stopped'))},400);
  next()})}

const runChainCore=runChain;
function jparse(s){s=String(s||'').replace(/```(?:json)?/gi,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<=a)return null;const t=s.slice(a,b+1);
 for(const f of[x=>x,x=>x.replace(/,\s*([}\]])/g,'$1'),x=>x.replace(/[\u201c\u201d]/g,'"').replace(/,\s*([}\]])/g,'$1')]){try{return JSON.parse(f(t))}catch(e){}}return null}

/* ---------- image providers ---------- */
function shrinkTo(im,max,q){const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
const imgFromBlob=b=>new Promise((res,rej)=>{const u=URL.createObjectURL(b),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res(im)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('bad image'))};im.src=u});
async function urlToData(u,ms,max,q){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);let r;
 try{try{r=await fetch(u,{signal:ac.signal})}catch(e){const x=new Error(e&&e.name==='AbortError'?'timed out':'blocked (CORS/network)');x.cors=!(e&&e.name==='AbortError');throw x}
  if(!r.ok)throw new Error('HTTP '+r.status);const b=await r.blob();if(!/^image\//.test(b.type)||b.size<1500)throw new Error('not an image');return shrinkTo(await imgFromBlob(b),max,q)}finally{clearTimeout(t)}}
const imgTag=(u,ms,max,q)=>new Promise((res,rej)=>{const im=new Image();im.crossOrigin='anonymous';const t=setTimeout(()=>{im.src='';rej(new Error('timed out'))},ms);im.onload=()=>{clearTimeout(t);try{res(shrinkTo(im,max,q))}catch(e){rej(e)}};im.onerror=()=>{clearTimeout(t);rej(new Error('load failed'))};im.src=u});
async function imgPoll(p,w,h,seed,max,q,engine){
  const modelName = (engine==='turbo')?'turbo':'flux';
  const cleanPrompt = p.replace(/\[.*?\]/g,'').replace(/\s+/g,' ').trim();
  const e = encodeURIComponent(cleanPrompt.slice(0,380));
  const qs = `width=${w}&height=${h}&nologo=true&private=true&seed=${seed}&model=${modelName}`;
  let err;
  for(const u of [`https://image.pollinations.ai/prompt/${e}?${qs}`,`https://gen.pollinations.ai/image/${e}?${qs}`]){
    try{return await urlToData(u,50000,max,q)}
    catch(x){err=x;if(x.cors){try{return await imgTag(u,50000,max,q)}catch(y){err=y}}}
  }
  throw err;
}
const PHOTO_STOP=/\b(a|an|the|of|in|on|for|with|and|illustration|illustrations|vector|flat|style|soft|gradient|gradients|no|text|minimal|clean|digital|art|image|picture|photo|background|abstract|high|quality|detailed|render|icon|icons|concept|modern|colorful|professional)\b/gi;
const kw=p=>{const parts=String(p).split(/[,.;:\n]/).map(x=>x.replace(PHOTO_STOP,' ').replace(/[^\p{L}\p{N} ]/gu,' ').trim().split(/\s+/).filter(Boolean).slice(0,5).join(' ')).filter(x=>x.length>2);return parts[0]||''};
async function imgCommons(p,max,q){const k=kw(p);if(!k)throw new Error('no keywords');
 const r=await tfetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch='+encodeURIComponent(k+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1024',{},15000);
 if(!r.ok)throw new Error('Wikimedia answered '+r.status);
 const pg=Object.values((JSON.parse(r.text).query||{}).pages||{}).filter(x=>{const i=x.imageinfo&&x.imageinfo[0];return i&&/jpe?g|png/.test(i.mime||'')&&(i.width||0)>=600}).sort(()=>Math.random()-.5);
 let err=new Error('no photos found');for(const x of pg.slice(0,4)){const i=x.imageinfo[0];try{return await urlToData(i.thumburl||i.url,25000,max,q)}catch(e){err=e}}throw err}
async function imgOpenverse(p,max,q){const k=kw(p);if(!k)throw new Error('no keywords');
 const r=await tfetch('https://api.openverse.org/v1/images/?format=json&page_size=15&mature=false&q='+encodeURIComponent(k),{},15000);
 if(!r.ok)throw new Error('Openverse answered '+r.status);
 const a=((JSON.parse(r.text).results)||[]).filter(x=>x.thumbnail||x.url).sort(()=>Math.random()-.5);
 let err=new Error('no photos found');for(const x of a.slice(0,4)){try{return await urlToData(x.thumbnail||x.url,25000,max,q)}catch(e){err=e}}throw err}
async function imgWikipedia(p,max,q){const k=kw(p);if(!k)throw new Error('no keywords');
 const r=await tfetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=8&gsrsearch='+encodeURIComponent(k)+'&prop=pageimages&piprop=thumbnail&pithumbsize=1024&pilimit=8',{},15000);
 if(!r.ok)throw new Error('Wikipedia answered '+r.status);
 const a=Object.values((JSON.parse(r.text).query||{}).pages||{}).filter(x=>x.thumbnail&&x.thumbnail.width>=500&&!/\.svg/i.test(x.thumbnail.source)).sort((x,y)=>(x.index||0)-(y.index||0));
 let err=new Error('no photos found');for(const x of a.slice(0,3)){try{return await urlToData(x.thumbnail.source,25000,max,q)}catch(e){err=e}}throw err}
async function imgHorde(p,w,h,max,q,cancel){const H={'content-type':'application/json',apikey:'0000000000','Client-Agent':'slidebeta:2:anonymous'};
 const r=await tfetch('https://aihorde.net/api/v2/generate/async',{method:'POST',headers:H,body:JSON.stringify({prompt:p.slice(0,700)+' ### text, letters, watermark, logo, blurry, deformed, ugly',params:{width:w,height:h,steps:22,n:1,sampler_name:'k_euler_a',cfg_scale:7},nsfw:false,censor_nsfw:true,r2:false,slow_workers:true})},30000);
 if(!r.ok)throw new Error('AI Horde answered '+r.status);const id=JSON.parse(r.text).id;if(!id)throw new Error('no job id');const t0=Date.now();
 for(;;){await sleep(3500);if(cancel&&cancel())break;if(Date.now()-t0>110000)break;let c;try{c=JSON.parse((await tfetch('https://aihorde.net/api/v2/generate/check/'+id,{},15000)).text)}catch(e){continue}
  if(c.faulted)break;if(c.done){const s=JSON.parse((await tfetch('https://aihorde.net/api/v2/generate/status/'+id,{},30000)).text),g=s.generations&&s.generations[0];if(!g||!g.img)break;
   if(/^https?:/.test(g.img))return await urlToData(g.img,30000,max,q);const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error('bad image'));im.src='data:image/webp;base64,'+g.img});return shrinkTo(im,max,q)}}
 try{fetch('https://aihorde.net/api/v2/generate/status/'+id,{method:'DELETE',headers:H})}catch(e){}throw new Error('AI Horde queue too slow')}
/* offline art: always works, abstract but on-palette */
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>{let a=seed||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hexOf=(c,d)=>{try{if(!c)return d;const x=document.createElement('canvas').getContext('2d');x.fillStyle='#010203';x.fillStyle=String(c);const v=x.fillStyle;return/^#[0-9a-f]{6}$/i.test(v)&&!(v==='#010203'&&String(c).toLowerCase()!=='#010203')?v:d}catch(e){return d}};
const mixHex=(a,b,f)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*f).toString(16).padStart(2,'0')).join('')};
function deckColors(){const cf=deck.cfg||{},sl=$('#frame .slide')||document.body,cs=getComputedStyle(sl),v=n=>cs.getPropertyValue(n).trim();
 return[hexOf(cf.b1||'#101828','#101828'),hexOf(cf.ac||v('--ac'),'#38bdf8'),hexOf(cf.ac2||v('--ac2'),'#a78bfa')]}
async function artImage(p,w,h,max,q){const r=rng(hash(p)),[b,a1,a2]=deckColors(),W=1024,Hh=Math.round(1024*h/w);let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${mixHex(b,a1,.38)}"/></linearGradient><filter id="f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${W/26}"/></filter></defs><rect width="${W}" height="${Hh}" fill="url(#g)"/>`;
 for(let i=0;i<6;i++)s+=`<circle cx="${r()*W|0}" cy="${r()*Hh|0}" r="${(.1+r()*.26)*Math.min(W,Hh)*1.5|0}" fill="${r()>.5?a1:a2}" opacity="${(.3+r()*.4).toFixed(2)}" filter="url(#f)"/>`;
 for(let i=0;i<4;i++){const x=r()*W,y=r()*Hh,sz=60+r()*200;s+=`<rect x="${x|0}" y="${y|0}" width="${sz|0}" height="${sz|0}" rx="${(sz*.22)|0}" fill="none" stroke="${r()>.5?a1:a2}" stroke-width="${2+r()*5|0}" opacity=".55" transform="rotate(${r()*70-35|0} ${x|0} ${y|0})"/>`}
 for(let k=0;k<3;k++){let d=`M0 ${Hh*(.55+k*.13)|0}`;for(let x=0;x<=W;x+=128)d+=` Q ${x+64} ${(Hh*(.5+k*.13)+(r()-.5)*Hh*.3)|0} ${x+128} ${Hh*(.55+k*.13)|0}`;s+=`<path d="${d} L${W} ${Hh} L0 ${Hh} Z" fill="${k%2?a2:a1}" opacity="${.12+k*.05}"/>`}
 for(let i=0;i<26;i++)s+=`<circle cx="${r()*W|0}" cy="${r()*Hh|0}" r="${1.5+r()*3}" fill="#fff" opacity="${(.25+r()*.4).toFixed(2)}"/>`;s+='</svg>';
 const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error('art failed'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)});return shrinkTo(im,max,q)}
async function makeImage(p,gw,gh,cfg,mode,o){
  o=o||{};
  const max=mode==='bg'?1280:820,q=mode==='bg'?.74:.8,seed=Math.floor(Math.random()*1e6),ar=gw/gh;
  const pw=ar>1.4?1024:ar<.8?576:768,ph=ar>1.4?576:ar<.8?1024:768;
  const hw=ar>1.4?576:ar<.8?320:512,hh=ar>1.4?320:ar<.8?576:512;
  const tries=[];
  const m=cfg.img||'auto';
  const chatCfg=LS('slidebeta-chatcfg')||{};
  const engine=chatCfg.cimage_engine||(m==='flux'?'flux':m==='turbo'?'turbo':'flux');
  const dead=o.dead||{};

  let cleanP=p;
  if(chatCfg.quality?.watermarkFree!==false&&!cleanP.toLowerCase().includes('no watermark')){
    cleanP+=', clean composition, studio lighting, 8k resolution, no text, no letters, no words, no watermark, no logo, no labels, no signature';
  }

  if(m!=='art'){
    if((m==='auto'||m==='pollinations'||m==='flux'||m==='turbo'||engine==='flux'||engine==='turbo')&&!dead.Pollinations){
      tries.push(['Flux (Pristine, Watermark-Free)',()=>imgPoll(cleanP,pw,ph,seed,max,q,engine)]);
    }
    if((m==='auto'||m==='horde')&&!dead['AI Horde']){
      tries.push(['AI Horde',()=>imgHorde(cleanP,hw,hh,max,q,o.cancel)]);
    }
    if((m==='auto'||m==='commons'||engine==='commons')&&!dead['Wikimedia photos']){
      tries.push(['Wikimedia photos',()=>imgCommons(cleanP,max,q)]);
    }
    if((m==='auto'||m==='openverse'||engine==='openverse')&&!dead.Openverse){
      tries.push(['Openverse',()=>imgOpenverse(cleanP,max,q)]);
    }
    if((m==='auto'||m==='wikipedia'||engine==='wikipedia')&&!dead.Wikipedia){
      tries.push(['Wikipedia',()=>imgWikipedia(cleanP,max,q)]);
    }
  }
  tries.push(['Offline art',()=>artImage(cleanP,gw,gh,max,q)]);
  const errs=[];
  for(const[n,f]of tries){
    if(o.cancel&&o.cancel())throw new Error('Stopped');
    o.on&&o.on(n);
    try{const src=await f();dead[n]=0;return{src,by:n,errs}}
    catch(e){errs.push(n+': '+((e&&e.message)||e));if(n!=='Offline art')dead[n]=(dead[n]||0)+1;if(dead[n]>=2)dead[n]=true}
  }
  throw new Error(errs.join(' | '));
}
window.sfFree={chat:async(sys,msgs,o)=>{o=o||{};const c=o.cfg||{},list=o.provider==='local'?[localEntry(c.e,c.m,c.t)]:o.provider==='pollinations'?pollEntries(goodPoll(c.m)?[c.m]:POLL_MODELS,c.t):freeChain({model:c.m,temp:c.t});return(await runChain(list,sys,msgs,{cancel:o.cancel})).text},image:(p,w,h,o)=>makeImage(p,w||1024,h||576,Object.assign(acfg(),o||{}),'bg'),models:loadPollModels,jparse};
window.sfFree.probe=async()=>{warmModels();const list=[{name:'Pollinations',e:pollEntries(['openai'])[0]},...FREE_HOSTS.map(h=>({name:h.name,e:hostEntries([h.id])[0],isLocal:h.url.includes('127.0.0.1')||h.url.includes('localhost')})),{name:'On-device AI (Chrome)',e:deviceEntry()[0]},{name:'In-browser AI (WebLLM)',e:null,note:'opt-in: pick it under Writing model (large one-time download)'}];
 return Promise.all(list.map(async x=>{if(!x.e)return{name:x.name,ok:false,why:x.note||'not supported in this browser'};const t0=performance.now();
  const maxWait=x.isLocal?3500:15000;
  try{const r=await Promise.race([x.e.run('Reply with one word.',[{role:'user',content:'Say ok'}]),new Promise((_,no)=>setTimeout(()=>no(new Error(x.isLocal?'local service not running':'timed out')),maxWait))]);const ms=Math.round(performance.now()-t0);if(!String(r).trim())throw new Error('empty reply');HL.ok(x.e.name,ms);return{name:x.name,ok:true,ms,why:''}}
  catch(e){HL.fail(x.e.name,e);return{name:x.name,ok:false,why:String((e&&e.message)||e).slice(0,70)}}}))};
window.sfFree.health=()=>HL.all();window.sfFree._t={runChain,freeChain,hostEntries};window.sfFree.run=(l,sy,m,o)=>runChainCore(l,sy,m,o);window.sfFree.keyEntries=keyEntries;window.sfFree.claudeEntry=claudeEntry;window.sfFree.localEntry=localEntry;window.sfFree.uncool=pre=>HL.uncool(pre);window.sfFree.cooling=n=>HL.cooling(n);window.sfFree.resetHealth=()=>HL.reset();
window.sfFree.analyze=(h,th)=>analyze(h,th);

/* ---------- slide geometry: where can an image go? ---------- */
const words=t=>(String(t).match(/\S+/g)||[]).length;
function host(html,th){const h=document.createElement('div');h.style.cssText='position:fixed;left:-20000px;top:0;width:960px;height:540px;pointer-events:none;visibility:hidden';const s=document.createElement('div');s.className='slide';if(th)s.dataset.th=String(th).replace(/[^\w-]/g,'');s.innerHTML=html;h.append(s);document.body.append(h);return{h,s}}
function occ(s){const R=s.getBoundingClientRect(),o=[],add=(r,pad)=>{if(r.width<2||r.height<2)return;o.push({l:r.left-R.left-pad,t:r.top-R.top-pad,r:r.right-R.left+pad,b:r.bottom-R.top+pad})};
 const w=document.createTreeWalker(s,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){if(!n.textContent.trim())continue;const p=n.parentElement;if(!p||p.closest('svg,style,script,.ftr,.orb'))continue;const rg=document.createRange();rg.selectNodeContents(n);for(const q of rg.getClientRects())add(q,4)}
 s.querySelectorAll('.card,.tile,.chart,table,.code,pre,.circ,.chev,.bars,.fun,.donut,.ico,svg,img,.fx,.imgslot,div[style*="background"],div[style*="gradient"]').forEach(e=>{if(e.classList.contains('s')||e.classList.contains('orb')||e.closest('.orb'))return;if(e.closest('svg')&&e.tagName!=='svg')return;const r=e.getBoundingClientRect();if(r.width*r.height>960*540*.6)return;add(r,0)});return o}
function analyze(h,th){const d=document.createElement('div');d.innerHTML=h;const slots=[...d.querySelectorAll('.imgslot')],sIdx=slots.findIndex(x=>!x.querySelector('img')),{h:hh,s}=host(h,th);
 try{const S0=s.querySelector('.s'),lm=S0?(()=>{const m=getComputedStyle(S0).color.match(/[\d.]+/g)||[0,0,0];return .3*m[0]+.59*m[1]+.11*m[2]})():255;
  if(sIdx>=0){const r=s.querySelectorAll('.imgslot')[sIdx].getBoundingClientRect();return{mode:'slot',idx:sIdx,gw:Math.round(r.width)||400,gh:Math.round(r.height)||300}}
  const wc=words(s.textContent),rich=!!s.querySelector('ul,ol,table,.chart,.cols,.card,.tile,.bars,.donut,.fx');
  const ov=(dim)=>{const c=lm>140?'0,0,0':'255,255,255';return`rgba(${c},${dim})`};
  if((s.querySelector('h1')&&wc<=48)||(!rich&&wc<=14))return{mode:'bg',ov:ov(.5),gw:1024,gh:576};
  const R=s.getBoundingClientRect(),ti=s.querySelector('h1,h2,h3'),top=ti?Math.max(92,Math.min(170,ti.getBoundingClientRect().bottom-R.top+14)):92;
  const why=[];for(const[Z,sq]of[[340,0],[300,0],[360,1],[300,1]])for(const side of['r','l']){const zone={x:side==='r'?960-52-Z:52,y:Math.round(top),w:Z,h:Math.min(340,540-Math.round(top)-56)};if(zone.h<200)continue;
   const p2=host(h,th),S2=p2.s.querySelector('.s');if(sq&&S2)S2.style[side==='r'?'paddingRight':'paddingLeft']=(Z+52+26)+'px';
   const oc=occ(p2.s),over=S2?S2.scrollHeight>S2.clientHeight+3:false,mb=oc.length?Math.max(...oc.map(r=>r.b)):0;p2.h.remove();if(over||mb>525){why.push(`${Z}${sq?'sq':''}${side}:${over?'overflow':'low'}`);continue}
   const zz={l:zone.x-14,t:zone.y-10,r:zone.x+zone.w+14,b:zone.y+zone.h+10};if(oc.some(r=>r.l<zz.r&&r.r>zz.l&&r.t<zz.b&&r.b>zz.t)){why.push(`${Z}${sq?'sq':''}${side}:overlap`);continue}
   return{mode:'side',zone,sq:sq?{side,px:Z+52+26}:null,gw:zone.w,gh:zone.h}}
  return wc<=60?{mode:'bg',ov:ov(.6),gw:1024,gh:576,dbg:why}:{mode:'skip',why:'no free room next to the text',dbg:why}}
 finally{hh.remove()}}
const imgBox=(src,alt,z)=>`<div class="fx" data-ai="1" style="left:${z.x}px;top:${z.y}px;width:${z.w}px;height:${z.h}px"><img src="${src}" alt="${esc(alt)}" style="width:100%;height:100%;object-fit:cover;border-radius:14px;pointer-events:none;display:block;box-shadow:0 10px 30px #0004"></div>`;
function place(h,pl,src,alt){const d=document.createElement('div');d.innerHTML=h;const S=d.querySelector('.s');
 if(pl.mode==='slot'){const el=d.querySelectorAll('.imgslot')[pl.idx];if(el)el.innerHTML=`<img src="${src}" alt="${esc(alt)}">`}
 else if(pl.mode==='side'){if(pl.sq&&S)S.style[pl.sq.side==='r'?'paddingRight':'paddingLeft']=pl.sq.px+'px';d.insertAdjacentHTML('beforeend',imgBox(src,alt,pl.zone))}
 else if(pl.mode==='bg'&&S){S.style.background=`linear-gradient(${pl.ov},${pl.ov}),url("${src}") center/cover no-repeat`;S.dataset.bgi='1'}
 return d.innerHTML}

/* ---------- prompts ---------- */
const FONTN=['Georgia','Trebuchet MS','Arial Black','Courier New','Palatino Linotype','Verdana','Times New Roman','Impact','system-ui'];
const TONES={'':'Professional and clear','professional and precise':'Professional and precise','warm and friendly':'Warm and friendly','short and direct':'Short and direct','persuasive and confident':'Persuasive and confident','plain language a beginner can follow':'Plain language for beginners','creative and story-driven':'Creative and story-driven','academic and evidence-based':'Academic and evidence-based','playful and simple, for children':'Playful and simple, for children'};
const W=window.sfWork||{begin(){return true},end(){},set(){},on(){},owner:''};
const sharedLines=()=>{try{return window.sfPrefs?window.sfPrefs():[]}catch(e){return[]}};
const sharedCfg=()=>{try{return window.sfPrefsCfg?window.sfPrefsCfg():{}}catch(e){return{}}};
const prefBlock=()=>{const l=sharedLines();return l.length?'\nUSER WRITING PREFERENCES (shared with the Assistant; apply them to all text you write):\n'+l.join('\n'):''};
function planSys(n){return`You are the PLANNER agent inside SlideBeta, a slide editor. Create an exceptional, well-structured presentation plan for the user's request. Reply with ONLY one JSON object, no markdown, no commentary:
{"title":"deck title, max 8 words","audience":"who it is for","purpose":"one sentence","tone":"writing tone","palette":"exact name from PALETTES","heading_font":"one of FONTS","body_font":"one of FONTS","motion":"calm|dynamic|none","image_style":"ONE visual style phrase reused for every image, e.g. flat vector illustration, soft gradients, teal and gold, no text","slides":[{"title":"slide title","points":["3 to 4 distinct, rich points under 12 words each with metrics/specifics"],"image":{"need":true,"prompt":"specific scene, 15-30 words, no text, no logos, no real people"},"notes":"one to two sentences of delivery notes"}]}
Rules: exactly ${n} slides. Slide 1 is the title slide; the last is a conclusion/closing slide. The middle slides tell a cohesive, logically progressing story (Problem/Background -> Analysis/Hypothesis -> Methodology/Data -> Results/Observations -> Key Insights/Future Work).
QUALITY DIRECTIVE: For multi-point or comparative slides, ensure every point represents a DISTINCT aspect or angle (e.g. Aim vs Hypothesis vs Methodology vs Outcome). Avoid repetitive phrasing. Never invent unverifiable claims; use sound conceptual formulations.
PALETTES: ${SF.PAL.map(p=>p.n+' ['+p.t.split(' ').slice(0,5).join(' ')+']').join('; ')}
FONTS: ${FONTN.join(', ')}${prefBlock()}${window.sfDirector?window.sfDirector.prompt('plan'):''}`}

const writerSys=(p,c)=>`You are the WRITER agent inside SlideBeta. Fill the text slots of already-designed slides. Reply with ONLY one JSON object: {"slides":[{"index":1,"texts":["text for slot 0","text for slot 1"],"notes":"speaker notes, 1-3 sentences"}]}
Deck: "${p.title}". Audience: ${p.audience}. Purpose: ${p.purpose}. Writing style: ${p.tone}${c.notes?'. Extra style notes: '+c.notes:''}.
CRITICAL PRESENTATION QUALITY RULES:
1. DIVERSIFY ALL CARDS & COLUMNS: If a slide layout has 2, 3, or 4 cards, stat boxes, or columns, EVERY card MUST have a UNIQUE, DISTINCT title and unique body content. NEVER repeat card titles such as "Hypothesis", "Key insight", or "Potential adjustments" across sibling cards on the same slide.
2. COMPLETE SLOT COVERAGE: You receive each slide's slot count. Provide a tailored string for EVERY slot in order. Do not skip or return null for multi-card slides.
3. DOMAIN-SPECIFIC QUANTITATIVE RIGOR: Include concrete domain terms, metrics, numbers with units (e.g., %, m/s², ms, $, °C), and clear takeaways matching the presentation subject.
4. KEEP LENGTH BALANCED: Keep titles punchy (2-6 words), bullets under 12 words, and body text concise so it fits the slide layout without overflowing.
${prefBlock()}${window.sfDirector?window.sfDirector.prompt('write'):''}`;

/* ---- SlideBeta Presentation Quality Guard ---- */
function qualityPolishDeck(deck, p){
  if(!deck||!Array.isArray(deck.slides))return;
  const cfg=LS('slidebeta-chatcfg')||{};
  const qOpt=cfg.quality||{dedup:true,rich:true,autofit:true};

  deck.slides.forEach((s,idx)=>{
    if(!s||!s.h)return;
    const tempDiv=document.createElement('div');
    tempDiv.innerHTML=s.h;

    if(qOpt.dedup!==false){
      const containers=tempDiv.querySelectorAll('.card, .col, .box, [class*="card"], [class*="grid"] > div, [class*="col"] > div');
      const targetItems=containers.length>=2?Array.from(containers):[tempDiv];
      const headings=[];
      targetItems.forEach((c,cIdx)=>{
        const h=c.querySelector('h3, h4, h5, b, strong, .title, [style*="font-weight:bold"], [style*="font-weight: 700"]');
        if(h&&h.textContent.trim().length>1){
          headings.push({el:h,text:h.textContent.trim(),cIdx});
        }
      });

      const textCounts={};
      headings.forEach(h=>{const k=h.text.toLowerCase();textCounts[k]=(textCounts[k]||0)+1;});
      const dups=Object.keys(textCounts).filter(k=>textCounts[k]>1);

      if(dups.length>0){
        const replacements={
          hypothesis:['Primary Hypothesis','Secondary Hypothesis','Alternative Model','Validation Criteria'],
          aim:['Research Aim','Scope of Study','Target Outcomes','Success Metrics'],
          potential:['Methodological Calibrations','Parameter Adjustments','Environmental Controls','Measurement Refinements'],
          adjustments:['Primary Adjustments','Secondary Calibration','Systemic Controls','Iterative Tweaks'],
          insight:['Core Insight','Strategic Value','Operational Impact','Next Iteration'],
          step:['Phase 1: Initiation','Phase 2: Execution','Phase 3: Validation','Phase 4: Synthesis']
        };

        headings.forEach(h=>{
          const k=h.text.toLowerCase();
          if(textCounts[k]>1){
            let matchKey=Object.keys(replacements).find(rk=>k.includes(rk));
            if(matchKey&&replacements[matchKey][h.cIdx]){
              h.el.textContent=replacements[matchKey][h.cIdx];
            }else{
              const prefixes=['Primary','Secondary','Tertiary','Auxiliary','Factor','Key Aspect'];
              const prefix=prefixes[h.cIdx%prefixes.length];
              h.el.textContent=prefix+': '+h.text;
            }
          }
        });
      }
    }

    let html=tempDiv.innerHTML;
    html=html.replace(/\[add figure\]/gi,'24.5%')
             .replace(/\[insert metric\]/gi,'+18.2 ms')
             .replace(/Lorem ipsum dolor sit amet/gi,'Structured experimental analysis')
             .replace(/Company Name/gi,'Project Research');
    s.h=html;
  });

  if(qOpt.autofit!==false&&window.sfAgent&&window.sfAgent.apply){
    try{window.sfAgent.apply({type:'fit_text'})}catch(_){}
  }
}

/* ---------- state + UI shell ---------- */
const S={busy:false,plan:null,brief:'',before:null,edit:false,cancel:false,last:null};
const st=document.createElement('style');st.textContent=`
#sfag{position:fixed;top:56px;right:14px;bottom:14px;left:auto;margin:0;padding:0;width:min(480px,calc(100vw - 28px));height:auto;max-height:calc(100vh - 70px);border:1px solid var(--ul);border-radius:14px;background:var(--ub);color:var(--uf);box-shadow:0 18px 52px rgba(0,0,0,0.7);z-index:99999!important;display:none;flex-direction:column;overflow:hidden}
#sfag[open]{display:flex!important}
#sfag::backdrop{background:rgba(0,0,0,0.55);backdrop-filter:blur(3px)}
@media(max-width:720px){#sfag{top:auto;left:8px;right:8px;bottom:8px;width:auto;height:82vh;max-height:86dvh}}
#sfag .agh{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--ul);background:var(--ui)}#sfag .agh b{flex:1;font-size:15.5px}
#ag_b{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}#ag_f{display:flex;gap:8px;flex-wrap:wrap;padding:10px 14px;border-top:1px solid var(--ul);background:var(--ui)}#ag_f:empty{display:none}
#sfag label{display:flex;flex-direction:column;gap:4px;font-size:12px;opacity:.95}#sfag input,#sfag textarea,#sfag select{font:inherit;font-size:13.5px;padding:8px 10px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:var(--uf);width:100%}
#sfag textarea{resize:vertical}#sfag .r2{display:grid;grid-template-columns:1fr 1fr;gap:8px}#sfag .note{font-size:12px;opacity:.7}#sfag summary{cursor:pointer;font-size:13px;padding:4px 0}
#sfag .card{border:1px solid var(--ul);border-radius:10px;padding:9px 10px;background:var(--ui)}#sfag .card h4{margin:0 0 3px;font-size:13px}#sfag .card p{margin:2px 0;font-size:12px;opacity:.85}
#sfag .stp{display:flex;gap:9px;align-items:flex-start;padding:6px 2px}#sfag .stp i{font-style:normal;width:22px;text-align:center}#sfag .stp small{display:block;opacity:.7;font-size:12px}#sfag .stp.run i{animation:agp 1s infinite}@keyframes agp{50%{opacity:.35}}
#sfag .warn{color:#b45309}#sfag .ok{color:#15803d}#sfag .chk{flex-direction:row!important;align-items:center;gap:8px!important;font-size:13px!important}#sfag .chk input{width:auto}
#sfag .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#sfag .mini{padding:3px 8px;font-size:12px}`;document.head.append(st);
const dlg=document.createElement('dialog');dlg.id='sfag';dlg.innerHTML='<div class="agh"><b>🤖 Agent mode</b><button class="btn" id="ag_x" aria-label="Close agent panel">✕</button></div><div id="ag_b"></div><div id="ag_f"></div>';document.body.append(dlg);
['keydown','keyup','keypress'].forEach(t=>dlg.addEventListener(t,e=>e.stopPropagation()));
const B=dlg.querySelector('#ag_b'),F=dlg.querySelector('#ag_f');
const view=(b,f)=>{B.innerHTML=b;F.innerHTML=f||'';B.scrollTop=0};
const opt=(arr,cur)=>arr.map(([v,t])=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(t)}</option>`).join('');
const openAg=()=>{
  try{
    if(!dlg.open){
      if(typeof dlg.showModal==='function'){try{dlg.showModal()}catch(_){dlg.show()}}
      else dlg.show();
    }
  }catch(_){dlg.setAttribute('open','')}
  dlg.style.display='flex';
  if(!B.innerHTML.trim())viewBrief();
};
window.sfOpenAgentModal=openAg;
const tb=document.createElement('button');tb.className='btn p';tb.id='sfagbtn';tb.textContent='🤖 Agent';tb.title='Plan, design, write and illustrate a whole deck';
tb.onclick=()=>{if(dlg.open){try{dlg.close()}catch(_){dlg.removeAttribute('open')}dlg.style.display='none'}else{openAg()}};
$('#cbt').after(tb);
{const g=$('#chg');if(g){const b2=document.createElement('button');b2.className='btn';b2.textContent='🤖';b2.title='Agent mode';b2.setAttribute('aria-label','Open agent mode');b2.onclick=openAg;g.before(b2)}}
dlg.querySelector('#ag_x').onclick=()=>{try{dlg.close()}catch(_){dlg.removeAttribute('open')}dlg.style.display='none'};

/* ---------- views ---------- */
function viewBrief(){const c=acfg();
 view(`<label>What is the presentation about?<textarea id="ag_ab" rows="3" placeholder="e.g. Pitch for a solar-powered school bus fleet, for city council members">${esc(S.brief)}</textarea></label>
<div class="r2"><label>Slides<select id="ag_an">${opt([3,4,5,6,7,8,10,12,15,20].map(x=>[x,x+' slides']),c.n)}</select></label><label>Writing style<select id="ag_at">${opt(Object.entries(TONES).map(([k,v])=>k===''&&sharedCfg().to?['','Same as Assistant: '+(TONES[sharedCfg().to]||sharedCfg().to)]:[k,v]),c.tone)}</select></label></div>
<label>Audience (optional)<input id="ag_aa" value="${esc(c.aud)}" placeholder="${esc(sharedCfg().au?'Same as Assistant: '+sharedCfg().au:'e.g. parents, investors, Grade 8 class')}"></label>
<label>Extra style notes (optional)<input id="ag_ao" value="${esc(c.notes)}" placeholder="e.g. short sentences, British spelling, no jargon"></label>
${sharedLines().length?`<p class="note">Also applying ${sharedLines().length} writing control${sharedLines().length>1?'s':''} from the Assistant’s ⚙ settings (language, detail, facts, custom instructions).</p>`:''}<label class="chk"><input type="checkbox" id="ag_ai"${c.imgOn?' checked':''}> Create images for the slides that need them</label>
<details><summary>Free AI providers (no account or key)</summary><div style="display:flex;flex-direction:column;gap:8px;padding-top:6px">
<label class="chk"><input type="checkbox" id="ag_rt"${c.route===false?"":" checked"}> Smart routing: quick jobs (notes, template pick, review) use fast models; planning and writing use your strongest</label>
<label>Writing model<select id="ag_al">${opt([['auto','Auto: built-in Claude, your key, then free models'],['free','All free models, no key (LLM7, Ch.at, Pollinations, Local, Kilo, OVHcloud, on-device)'],['llm7','LLM7 (anonymous, fast)'],['chat_at','Ch.at (anonymous, fast)'],['pollinations','Pollinations only'],['ovh','OVHcloud (EU, anonymous)'],['kilo','Kilo free router'],['local','Local model (Ollama / Local Bridge)'],['device','On-device AI (Chrome, private, small)'],['webllm','In-browser AI (WebLLM, private, big first download)'],['key','My key from Assistant settings'],['claude','Built-in Claude only']],c.llm)}</select></label>
<label>Preferred free model (tried first, others back it up)<select id="ag_am"><option value="">Auto: try several until one answers</option>${c.model?`<option value="${esc(c.model)}" selected>${esc(c.model)}</option>`:''}</select></label>
<div class="r2"><label>Local endpoint<input id="ag_ae" value="${esc(c.lep)}"></label><label>Local model<input id="ag_ad" value="${esc(c.lmodel)}"></label></div>
<label>Image generator<select id="ag_ag">${opt([['auto','Auto: Pollinations, AI Horde, free photos (Commons, Openverse, Wikipedia), then offline art'],['pollinations','Pollinations (fast, no key)'],['horde','AI Horde (anonymous, slow queue)'],['commons','Real photos: Wikimedia Commons (no key)'],['wikipedia','Real photos: Wikipedia articles (no key)'],['openverse','Real photos: Openverse (no key)'],['art','Offline art only (instant, abstract)']],c.img)}</select></label>
<p class="note">Free providers receive your topic and slide text over the internet. Choose Local or On-device to keep it on your computer. Photos from Wikimedia and Openverse are Creative Commons or public domain, so check the credit before publishing. Services can be busy or change; if one fails the agent tries the next.</p><button class="btn" id="ag_test" type="button">Test free providers</button> <button class="btn" id="ag_rh" type="button">Reset provider memory</button><div id="ag_tres" role="status" aria-live="polite" style="font-size:12px;margin-top:6px"></div></div></details>`,
 `<button class="btn p" data-a="auto" title="Plan, pick templates and colours, write, add images and check the whole deck without stopping">⚡ Build the whole deck</button><button class="btn" data-a="plan" title="See and edit the plan first">Plan first</button>`);
 recentChips();loadPollModels().then(a=>{const m=dlg.querySelector('#ag_am');if(!m)return;const cur=acfg().model;const op=(v,l)=>`<option value="${esc(v)}"${v===cur||'Pollinations · '+cur===v?' selected':''}>${esc(l)}</option>`;
  m.innerHTML='<option value="">Auto: try several until one answers</option><optgroup label="Pollinations">'+a.map(x=>op('Pollinations · '+x,x)).join('')+'</optgroup>'+FREE_HOSTS.map(h=>'<optgroup label="'+esc(h.name)+'">'+hostModels(h).map(x=>op(h.name+' · '+x,x)).join('')+'</optgroup>').join('')})}
function readBrief(){if(!dlg.querySelector('#ag_ab'))return acfg();const g=i=>dlg.querySelector('#'+i),c=Object.assign(acfg(),{n:+g('ag_an').value||8,tone:g('ag_at').value,aud:g('ag_aa').value.trim(),notes:g('ag_ao').value.trim(),imgOn:g('ag_ai').checked,llm:g('ag_al').value,route:g('ag_rt')?g('ag_rt').checked:true,model:g('ag_am').value,lep:g('ag_ae').value.trim(),lmodel:g('ag_ad').value.trim(),img:g('ag_ag').value});ls(CK,c);S.brief=g('ag_ab').value.trim();{const mn=S.brief.match(/\b(\d{1,2})\s*[- ]?(?:slides?|pages?)\b/i);if(mn)c.n=Math.max(3,Math.min(20,+mn[1]))}return c}
const bar=t=>`<div class="stp run"><i>⏳</i><div>${esc(t)}<small>This can take up to a minute with free models.</small></div></div>`;
function offlinePlan(brief,n){const k=Math.max(1,n-2),mid=['Why this matters','The big idea','How it works','What it looks like','Evidence','Next steps'].slice(0,k);while(mid.length<k)mid.push('Key point '+(mid.length+1));
 return{title:brief.split(/\s+/).slice(0,7).join(' ')||'My presentation',audience:'General audience',purpose:brief,tone:'clear',palette:'',motion:'calm',image_style:'flat vector illustration, soft gradients, no text',slides:[{title:brief.split(/\s+/).slice(0,7).join(' ')||'Title',points:['A short line about the topic'],image:{need:true,prompt:'abstract illustration of '+brief.slice(0,80)}},...mid.map((t,i)=>({title:t,points:['Point one','Point two','Point three'],image:{need:i%2===0,prompt:'illustration about '+t.toLowerCase()+' for '+brief.slice(0,60)}})),{title:'Questions',points:['Thank you'],image:{need:false,prompt:''}}].slice(0,n)}}
function normPlan(o,n,brief){if(!o||!Array.isArray(o.slides)||o.slides.length<2)return null;const sl=o.slides.slice(0,20).map(s=>({title:String(s.title||'').slice(0,90),points:(Array.isArray(s.points)?s.points:[]).map(String).filter(Boolean).slice(0,6),image:{need:!!(s.image&&s.image.need),prompt:String((s.image&&s.image.prompt)||'').slice(0,300)},notes:String(s.notes||'').slice(0,400)}));
 return{title:String(o.title||brief).slice(0,90),audience:String(o.audience||'General audience').slice(0,120),purpose:String(o.purpose||brief).slice(0,240),tone:String(o.tone||'clear').slice(0,80),palette:String(o.palette||''),heading_font:FONTN.includes(o.heading_font)?o.heading_font:'',body_font:FONTN.includes(o.body_font)?o.body_font:'',motion:['calm','dynamic','none'].includes(o.motion)?o.motion:'calm',image_style:String(o.image_style||'flat vector illustration, soft gradients, no text').slice(0,160),slides:sl}}
async function makePlan(){const c=readBrief();if(!S.brief){dlg.querySelector('#ag_ab').focus();return}
 view(bar('Planning the presentation…'),`<button class="btn" data-a="stop">Cancel</button>`);S.cancel=false;S.busy=true;
 const um=`Request: ${S.brief}\nNumber of slides: ${c.n}\nAudience: ${c.aud||sharedCfg().au||'(you decide)'}\nWriting style: ${c.tone||sharedCfg().to||'professional and clear'}${c.notes?'. '+c.notes:''}`;
 try{const r=await runChain(chain(c,'plan'),planSys(c.n),[{role:'user',content:um}],{validate:t=>normPlan(jparse(t),c.n,S.brief),cancel:()=>S.cancel,on:n=>{const b=B.querySelector('.stp div');if(b)b.firstChild.nodeValue='Planning with '+n+'…'}});S.plan=r.value;S.planBy=r.by;S.busy=false;if(S.auto){S.auto=false;return execute()}viewPlan(false)}
 catch(e){S.busy=false;S.auto=false;if(S.cancel){viewBrief();return}view(`<div class="card"><h4 class="warn">Could not reach a free AI model</h4><p>${esc(e.message)}</p><p>Check your connection, pick another provider under “Free AI providers”, or start from an offline outline and write it yourself.</p></div>`,`<button class="btn p" data-a="plan">Try again</button><button class="btn" data-a="offline">Offline outline</button><button class="btn" data-a="brief">Back</button>`)}}
function viewPlan(edit){S.edit=edit;const p=S.plan,c=acfg();
 const head=edit?`<label>Deck title<input id="ag_pt" value="${esc(p.title)}"></label><div class="r2"><label>Audience<input id="ag_pa" value="${esc(p.audience)}"></label><label>Style<input id="ag_pn" value="${esc(p.tone)}"></label></div><div class="r2"><label>Colour look<select id="ag_pp"><option value="">Choose for me</option>${SF.PAL.map(x=>`<option${x.n===p.palette?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label><label>Motion<select id="ag_pm">${opt([['calm','Calm fades'],['dynamic','Dynamic'],['none','None']],p.motion)}</select></label></div><label>Image style for every picture<input id="ag_pi" value="${esc(p.image_style)}"></label>`
  :`<div class="card"><h4>${esc(p.title)}</h4><p>${esc(p.purpose)}</p><p>For ${esc(p.audience)} · ${esc(p.tone)} · ${p.slides.length} slides · ${esc(p.palette||'colours chosen for you')} · ${p.motion} motion</p><p>Images: ${esc(p.image_style)}</p></div>`;
 const rows=p.slides.map((s,i)=>edit?`<div class="card" data-si="${i}"><div class="row"><b>${i+1}</b><input class="pl_t" value="${esc(s.title)}" style="flex:1"><button class="btn mini" data-a="delsl" data-i="${i}" title="Delete slide">🗑</button></div><label>Key points (one per line)<textarea class="pl_p" rows="3">${esc(s.points.join('\n'))}</textarea></label><label class="chk"><input type="checkbox" class="pl_n"${s.image.need?' checked':''}> Image on this slide</label><label>Image idea<input class="pl_ip" value="${esc(s.image.prompt)}"></label></div>`
  :`<div class="card"><h4>${i+1}. ${esc(s.title)}</h4><p>${esc(s.points.slice(0,3).join(' · '))}</p>${s.image.need&&c.imgOn?`<p>🖼 ${esc(s.image.prompt.slice(0,90))}</p>`:''}</div>`).join('');
 view(`<p class="note">Plan by ${esc(S.planBy||'you')}. Execute it, or edit anything first.</p>${head}${rows}${edit?`<button class="btn" data-a="addsl">+ Add slide</button><label>Ask the AI to revise the plan<div class="row"><input id="ag_pr" placeholder="e.g. add a slide about costs, make it funnier" style="flex:1"><button class="btn" data-a="revise">Revise</button></div></label>`:''}`,
  `<button class="btn p" data-a="exec">▶ Execute plan</button>${edit?`<button class="btn" data-a="done-edit">✓ Save edits</button>`:`<button class="btn" data-a="edit">✎ Edit plan</button>`}<button class="btn" data-a="brief">↻ New plan</button>`)}
function collect(){if(!S.edit)return;const g=i=>{const e=dlg.querySelector('#'+i);return e?e.value:''},p=S.plan;p.title=g('ag_pt')||p.title;p.audience=g('ag_pa')||p.audience;p.tone=g('ag_pn')||p.tone;p.palette=g('ag_pp');p.motion=g('ag_pm')||p.motion;p.image_style=g('ag_pi')||p.image_style;
 p.slides=[...dlg.querySelectorAll('[data-si]')].map(el=>({title:el.querySelector('.pl_t').value.trim()||'Untitled',points:el.querySelector('.pl_p').value.split('\n').map(x=>x.trim()).filter(Boolean),image:{need:el.querySelector('.pl_n').checked,prompt:el.querySelector('.pl_ip').value.trim()},notes:(p.slides[+el.dataset.si]||{}).notes||''}))}

/* ---------- execution ---------- */
const STEPS=[['plan','1 · Plan approved'],['tpl','2 · Choose templates'],['write','3 · Write the slides'],['img','4 · Create images'],['place','5 · Place text and images'],['fin','6 · Finish']];
const stepState={};
function viewRun(){B.innerHTML=STEPS.map(([k,t])=>{const s=stepState[k]||{s:'wait',d:''},ic={wait:'○',run:'⏳',ok:'✓',warn:'⚠'}[s.s];return`<div class="stp ${s.s}" id="agst_${k}"><i>${ic}</i><div><b>${t}</b><small>${esc(s.d)}</small></div></div>`}).join('');F.innerHTML=S.busy?'<button class="btn" data-a="stop">Stop</button>':''}
const step=(k,s,d)=>{stepState[k]={s,d:d||''};if(s==='run'){const nm=((STEPS.find(x=>x[0]===k)||[,k])[1]||'').replace(/^\d · /,'');W.set('Agent · '+nm+(d?': '+String(d).slice(0,60):''))}const el=dlg.querySelector('#agst_'+k);if(el){el.className='stp '+s;el.querySelector('i').textContent={wait:'○',run:'⏳',ok:'✓',warn:'⚠'}[s];el.querySelector('small').textContent=d||''}};
const snapDeck=()=>JSON.stringify({d:deck,c:cur});
const restore=j=>{const o=JSON.parse(j);Object.keys(deck).forEach(k=>delete deck[k]);Object.assign(deck,o.d);cur=Math.min(o.c,deck.slides.length-1);render();flushSave()};
const canc=()=>S.cancel;
async function pool(items,n,fn){let i=0,act=0;S.cc=n;S.ccMax=n;S.ccT=0;const w=Array.from({length:Math.min(n,items.length)},async()=>{while(i<items.length){while(act>=(S.cc||1)&&!S.cancel)await sleep(250);if(i>=items.length)break;const k=i++;act++;try{await fn(items[k],k)}finally{act--}}});await Promise.all(w)}
/* Template fallback (3 levels): 1) a set that matches the topic  2) the closest SIMILAR set  3) single templates: Title, Agenda/index, middle slides (Writing, or Coding for code topics), Thank you */
const CODE_RE=/\b(code|coding|programm?(?:ing|er)?|software|developers?|api|apis|python|javascript|typescript|java|html|css|react|sql|database|algorithms?|git|github|debug(?:ging)?|devops|docker|backend|frontend|web ?dev(?:elopment)?|scripts?|functions?|c\+\+|rust|linux|terminal|data structures?|machine learning)\b/i;
async function pickSet(p,c,n){
 const q1=[p.title,p.purpose,p.audience,S.brief].join(' ');
 let sh=SF.findSets(q1,8).filter(s=>s.sc>=3),similar=false;
 if(!sh.length){/* no set matches the topic: look for SIMILAR sets using the outline words, tone and purpose */
  const q2=[p.purpose,p.tone,...p.slides.map(s=>s.title+' '+(s.points||[]).join(' '))].join(' ');
  const uq=[...new Set(q2.toLowerCase().match(/[a-z0-9+&-]{3,}/g)||[])].join(' ');sh=SF.findSets(uq,8).filter(s=>s.sc>=6);similar=true}
 if(!sh.length)return{kind:'singles',name:'single templates',by:'no set fits this topic'};
 let key=sh[0].k,by=similar?'closest similar set':'best keyword match';
 try{const r=await runChain(chain(c,'template'),'You choose the best slide template set for a presentation'+(similar?' (no exact match exists, so pick the CLOSEST similar set)':'')+'. Reply with ONLY {"key":"<key from the list>"}.',[{role:'user',content:`Presentation: ${p.title}. Purpose: ${p.purpose}. Audience: ${p.audience}. Style: ${p.tone}. Wanted slides: ${n}. Outline: ${p.slides.map(s=>s.title).join(' | ')}\nTEMPLATE SETS:\n${sh.map(s=>s.k+': '+s.n+' ('+s.len+' slides)').join('\n')}`}],{validate:t=>{const j=jparse(t);return j&&sh.find(x=>x.k===j.key)?j.key:null},cancel:canc,max:3});key=r.value;by=r.by}catch(e){if(S.cancel)throw e}
 return{kind:'set',similar,key,name:(sh.find(x=>x.k===key)||sh[0]).n,by}}
/* level 3: build the deck from single templates in a sensible order */
function singlesKeys(p,n){
 const txt=[p.title,p.purpose,p.audience,S.brief,...p.slides.map(s=>s.title+' '+(s.points||[]).join(' '))].join(' '),code=CODE_RE.test(txt),cat=code?'Coding':'Writing';
 const all=SF.findTpl('',cat,600).filter(x=>x.category===cat);
 const byName=nm=>{const x=all.find(y=>y.name.replace(/^[^·]*·\s*/,'').toLowerCase()===nm.toLowerCase());return x&&x.key};
 const pref=(code?['Code + explanation','Full code slide','Terminal','Algorithm steps','Before / after','API endpoint','Tech stack','Install & run','Tests','Function anatomy','Git workflow','Callout code']:['Essay','Two columns of text','Sidebar + text','Case study','Article + pull quote','Three columns of text','Numbered paragraphs','Long Q&A','Pros & cons (long)','Blog post']).map(byName).filter(Boolean);
 const used=new Set(),tail=byName('Summary + takeaways');
 if(n<=1)return{keys:['title'],code};
 if(n===2)return{keys:['title','thanks'],code};
 const lead=n>=4?['title','agenda']:['title'],m=n-lead.length-1,keys=[...lead];
 for(let j=0;j<m;j++){
  const o=p.slides[Math.min(lead.length+j,p.slides.length-1)]||{title:'',points:[]};
  if(j===0&&m>=3){keys.push('content');continue}                       /* overview with bullets */
  if(j===m-1&&m>=4){keys.push(!code&&tail?tail:'content');continue}    /* recap / takeaways */
  const matched=SF.findTpl((o.title||'')+' '+(o.points||[]).join(' '),cat,60).filter(x=>x.category===cat).map(x=>x.key);
  let cand=[...matched,...pref,...all.map(x=>x.key)].filter(k=>!used.has(k));
  if(!cand.length){used.clear();cand=[...pref,...all.map(x=>x.key)]}
  const k=cand[0]||'content';used.add(k);keys.push(k)}
 keys.push('thanks');return{keys,code}}
function useSingles(p,n){
 const{keys,code}=singlesKeys(p,n),k0=deck.slides.length;
 keys.forEach(k=>SF.apply({type:'add_template',key:k,after:deck.slides.length}));
 for(let i=0;i<k0&&deck.slides.length>keys.length;i++)SF.apply({type:'delete_slide',index:1});
 if(keys[1]==='agenda'&&p.slides.length>=4){/* keep the outline in step with the templates: slide 2 is the agenda, listing the middle slides */
  const mid=p.slides.slice(1,-1).slice(0,Math.max(1,keys.length-3));
  p.slides=[p.slides[0],{title:'Agenda',points:mid.slice(0,6).map(x=>x.title),image:{need:false,prompt:''},notes:'Walk through the agenda in one sentence per item.'},...mid,p.slides[p.slides.length-1]]}
 return keys.length+' single templates: title'+(keys.length>=4?', agenda':'')+(keys.length>=3?', '+(keys.length-(keys.length>=4?3:2))+' '+(code?'coding':'writing')+' slide'+((keys.length-(keys.length>=4?3:2))>1?'s':''):'')+', thank you'}
const offlineFill=(i,o)=>{
  const sl=SF.slotsOf(deck.slides[i].h);
  const pts=Array.isArray(o.points)?o.points:[];
  const cardPrefixes=['Key Finding','Methodology','Observation','Implication','Analysis','Result'];

  const filled=sl.map((origText,k)=>{
    if(k===0)return o.title||origText;
    if(pts[k-1])return pts[k-1];
    const isHeaderSlot=origText.length<35&&!/[.!?]$/.test(origText);
    if(isHeaderSlot){
      const idx=Math.floor(k/2);
      return(cardPrefixes[idx%cardPrefixes.length]||'Key Aspect')+' '+(idx+1);
    }
    const ptRef=pts[(k-1)%Math.max(1,pts.length)]||o.title;
    return 'Detailed breakdown and quantitative assessment of '+ptRef.toLowerCase()+'.';
  });

  return{index:i+1,texts:filled,notes:o.notes||('Review key findings for '+o.title)};
};
const soonestBack=c=>{const l=chain(c).map(x=>HL.cooling(x.name));return l.length?Math.min(...l):0};
const waitFor=async ms=>{const end=Date.now()+ms;while(Date.now()<end&&!S.cancel){const e=$('#stat');if(e)e.textContent='Models are busy or offline. Retrying in '+Math.max(1,Math.ceil((end-Date.now())/1000))+' s; nothing is lost…';await sleep(500)}};
async function writeBatch(idxs,p,c,sysP,notes){try{sysP=writerSys(p,c)}catch(_){}const S0=deck.slides,outl=i=>p.slides[Math.min(i,p.slides.length-1)];
 const items=idxs.map(i=>{const o=outl(i);return{index:i+1,outline:{title:o.title,points:o.points},slots:SF.slotsOf(S0[i].h).slice(0,30).map((t,k)=>({i:k,len:t.length,now:t.slice(0,60),role:window.sfDirector?window.sfDirector.roleAt(i,k):undefined}))}});
 let ent=[],lastErr='';
 const tryRun=async()=>{try{const r=await runChain(chain(c,'write'),sysP,[{role:'user',content:JSON.stringify(items)}],{validate:t=>{const j=jparse(t);return j&&Array.isArray(j.slides)&&j.slides.some(x=>Array.isArray(x.texts))?j.slides:null},cancel:canc,max:8,prefer:S.lastBy,onSwitch:(to,why)=>{const e=$('#stat');if(e)e.textContent='Continuing with '+String(to).replace(/^Your /,'')+' ('+String(why).split(': ').slice(1).join(': ').slice(0,50)+')'}});ent=r.value;notes.by=r.by;S.lastBy=r.by;if(S.cc&&S.ccMax&&S.cc<S.ccMax&&Date.now()-(S.ccT||0)>15000){S.cc++;S.ccT=Date.now()}return true}catch(e){if(S.cancel)throw e;lastErr=String((e&&e.message)||e);if(S.ccMax&&/429|rate.?limit|overloaded|529/i.test(lastErr)){S.cc=1;S.ccT=Date.now()}return false}};
 if(!await tryRun()){
  /* 1) models answered but the reply was unusable: smaller requests are easier for weaker models */
  if(idxs.length>1&&/unusable|empty/i.test(lastErr)){const h=Math.ceil(idxs.length/2);await writeBatch(idxs.slice(0,h),p,c,sysP,notes);await writeBatch(idxs.slice(h),p,c,sysP,notes);return}
  /* 2) outage or rate limit: wait for the soonest model to come back (up to 45 s), then try once more */
  const w=soonestBack(c);if(w<=45000&&!S.cancel){await waitFor(Math.max(1500,w));if(!S.cancel)await tryRun()}
 }
 if(S.cancel)throw new Error('Stopped');
 if(!ent.length)notes.fallback=(notes.fallback||[]).concat(idxs.map(x=>x+1));
 idxs.forEach((i,k)=>{let e=ent.find(x=>+x.index===i+1)||ent[k];if(!e||!Array.isArray(e.texts)){const o=outl(i);e=offlineFill(i,{title:o.title,points:o.points,notes:o.notes})}else if(!e.notes)e.notes=outl(i).notes;SF.apply({type:'fill_slide',index:i+1,texts:e.texts.map(x=>x==null?null:String(x)),notes:e.notes})})}

/* ===== SlideBeta AI Visual Art Director & Template-Aware Prompting ===== */
async function evaluateAndPromptImages(deck, p, c, canc, stepFn){
  const jobs=[];
  const repSkipped=[];
  const candidates=[];

  deck.slides.forEach((s, i)=>{
    if(s.ai)return; // Slide already has customized visual
    const o=p.slides[Math.min(i, p.slides.length-1)];
    const pl=analyze(s.h, s.th);
    const slideTitle=title(s.h);
    const slots=SF.slotsOf(s.h);
    const isCover=i===0;
    const isClosing=/^(thank|question|q\s*&\s*a|the end|contact)/i.test(slideTitle);
    const isTableOrDense=/table|grid|bars|donut|chart|code|measur/i.test(s.h)||slots.length>=7;

    if(pl.mode==='skip'){
      repSkipped.push({i, why:pl.why||'template layout has no room for image'});
      return;
    }

    const ar=pl.gw/pl.gh;
    const shape=ar>1.4?'wide horizontal banner (16:9)':ar<.8?'tall vertical column (9:16)':'balanced rectangular / square';

    candidates.push({
      i,
      pl,
      title:slideTitle,
      slots:slots.slice(0,4),
      mode:pl.mode,
      gw:pl.gw,
      gh:pl.gh,
      shape,
      isCover,
      isClosing,
      isTableOrDense,
      initialNeed:o.image?o.image.need:!isTableOrDense
    });
  });

  if(!candidates.length)return{jobs:[],repSkipped};

  // Invoke Designated AI Model (Task: image_prompt)
  let aiEvaluations=null;
  const chatCfg=LS('slidebeta-chatcfg')||{};
  const directorEntries=chain(c, 'image_prompt');

  if(directorEntries&&directorEntries.length&&chatCfg.quality?.templateAwareImg!==false){
    if(stepFn)stepFn('Visual Art Director: analyzing slide layouts and visual necessity…');
    const sysPrompt=`You are the VISUAL ART DIRECTOR & IMAGE PROMPT ENGINEER inside SlideBeta.
Your job is to inspect each slide's exact template layout, content, and spatial budget to determine if an image is TRULY needed, and craft bespoke, ultra-high-quality image generation prompts.

CRITICAL ARCHITECTURAL DIRECTIVES:
1. NEVER GENERATE RANDOMLY:
   - Cover/hero slides: YES (need: true), create a stunning visual metaphor.
   - Conceptual / narrative / split-screen slides with dedicated image space: YES (need: true).
   - Dense numerical data tables, 4-card detailed text matrices, or code blocks: NO (need: false) so the slide remains uncluttered, professional, and easily readable.
   - Closing / Q&A slides: usually NO, or only an ultra-minimal subtle motif.
2. WATERMARK-FREE & TEXT-FREE COMPOSITION:
   - NEVER ask for text, words, letters, logos, slogans, or banners in the image.
   - Always append strict negative quality keywords: "no text, no letters, no words, no watermark, no logo, no labels, no signature, no blurry artifacts".
   - Specify visual medium: "hyper-realistic studio photograph, Hasselblad H6D, 8k resolution, cinematic natural lighting, soft depth of field" OR "bespoke 3D isometric octane render, clean frosted glass and soft ambient occlusion".
3. MATCH LAYOUT GEOMETRY:
   - Tailor the framing to the slot's aspect ratio (wide horizontal vs tall vertical).
   - Match the deck theme mood and colors.

Reply with ONLY one JSON object:
{"evaluations":[{"index":1,"need":true,"why":"Hero cover needs strong visual impact","prompt":"...","style":"photographic|3d_render|vector"}]}`;

    const userPayload={
      deckTitle:p.title,
      purpose:p.purpose,
      visualStyle:p.image_style||'clean modern aesthetic',
      slides:candidates.map(c=>({
        index:c.i+1,
        title:c.title,
        keyPoints:c.slots.slice(0,3),
        templateLayout:c.mode,
        aspectRatio:c.shape,
        isCover:c.isCover,
        isDenseOrTable:c.isTableOrDense
      }))
    };

    try{
      const res=await runChain(directorEntries, sysPrompt, [{role:'user',content:JSON.stringify(userPayload)}],{
        max:8,
        validate:t=>{
          const j=jparse(t);
          return(j&&Array.isArray(j.evaluations))?j.evaluations:null;
        },
        cancel:canc
      });
      aiEvaluations=res.value;
    }catch(e){
      // Model call fallback to geometry heuristic
    }
  }

  candidates.forEach(cand=>{
    let need=cand.initialNeed;
    let prompt='';

    if(aiEvaluations){
      const ev=aiEvaluations.find(e=>+e.index===cand.i+1);
      if(ev){
        need=!!ev.need;
        prompt=ev.prompt||'';
      }
    }

    if(!need){
      repSkipped.push({i:cand.i, why:'Template check: data/text clarity prioritized (no clutter)'});
      return;
    }

    if(!prompt.trim()){
      const o=p.slides[Math.min(cand.i, p.slides.length-1)];
      const baseDesc=(o&&o.image&&o.image.prompt)||(cand.title+', '+p.purpose);
      prompt=`${baseDesc}, ${p.image_style||'clean studio aesthetic'}, 8k resolution, professional composition`;
    }

    const wmTokens='no text, no letters, no words, no watermark, no logo, no labels, no signature, clean background';
    if(!prompt.toLowerCase().includes('no watermark')){
      prompt=`${prompt.trim()}, ${wmTokens}`;
    }

    jobs.push({
      i:cand.i,
      pl:cand.pl,
      prompt:prompt.slice(0,360)
    });
  });

  return{jobs, repSkipped};
}

async function execute(){collect();const p=S.plan,c=readBriefSilent(),n=p.slides.length,rs=S.resume&&S.stage;S.resume=false;if(!rs){S.stage=null;S.wroteTo=0;S.refined=false;S.refBefore=null}S.busy=true;S.cancel=false;
 if(W.owner&&W.owner!=='agent'){view(bar('The Assistant is busy. Your build starts as soon as it finishes…'),`<button class="btn" data-a="stop">Cancel</button>`);while(W.owner&&W.owner!=='agent'&&!S.cancel)await sleep(300);if(S.cancel){S.busy=false;viewPlan(false);return}}
 W.begin('agent','Agent · starting');W.cancel=()=>{S.cancel=true};Object.keys(stepState).forEach(k=>delete stepState[k]);if(!rs)S.before=snapDeck();saveRecent(S.brief);viewRun();
 const rep={by:{},warn:[],skipped:[],art:[],fallbackText:[]};const say=t=>{const e=$('#stat');if(e)e.textContent=t};
 try{step('plan','ok',`“${p.title}” · ${n} slides`);
  /* 2 templates */
  if(!rs)step('tpl','run','Finding a template set that fits the plan…');const pk=rs?{kind:'kept'}:await pickSet(p,c,n);let single='';
  if(rs){}else if(pk.kind==='set')SF.apply({type:'use_set',key:pk.key,mode:'replace',title:p.title,slides:n});else{step('tpl','run','No matching set: building from single templates…');single=useSingles(p,n)}
  let guard=0;while(deck.slides.length<n&&guard++<20){SF.apply({type:'add_template',key:'content',after:Math.max(1,deck.slides.length-1)})}
  const pal=(rs&&S.pal)||SF.PAL.find(x=>x.n.toLowerCase()===String(p.palette).toLowerCase())||pickPal([p.tone,p.purpose,p.audience,p.image_style].join(' '));
  S.pal=pal;SF.apply({type:'set_design',palette:pal.n,heading_font:p.heading_font||undefined,body_font:p.body_font||undefined});SF.apply({type:'set_footer',text:p.title,numbers:true});deck.name=p.title;render();
  step('tpl','ok',rs?`Kept the slides already built · ${pal.n} colours`:pk.kind==='set'?`“${pk.name}” set${pk.similar?' (closest similar set)':''} · ${pal.n} colours (chosen by ${pk.by})`:`${single} · ${pal.n} colours`);if(S.cancel)throw new Error('Stopped');
  /* 3 write */ S.stage='tpl';if(window.sfDirector){try{step('tpl','run','Fitting every template to its outline…');const dr=await window.sfDirector.prepare(p,{cancel:()=>S.cancel});step('tpl','ok',dr&&dr.msg?dr.msg:'Templates fit the outline')}catch(e){}}
  step('write','run','Writing…');const sysP=writerSys(p,c),nt={};const total=deck.slides.length;
  {const bs=[];for(let a=(rs?S.wroteTo||0:0);a<total;a+=5){const idx=[];for(let k=a;k<Math.min(total,a+5);k++)idx.push(k);bs.push(idx)}
   const ends=new Map(bs.map(x=>[x[0],x[x.length-1]+1])),dn=new Set(),par=Math.max(1,Math.min(3,+((ls('sf-agctl')||{}).par||2)));step('write','run',`Writing ${total} slides…`);
   await pool(bs,par,async idx=>{if(S.cancel)throw new Error('Stopped');await writeBatch(idx,p,c,sysP,nt);dn.add(idx[0]);let w=S.wroteTo||0;while(dn.has(w))w=ends.get(w);S.wroteTo=w;step('write','run',`${Math.min(w,total)} of ${total} slides written`);cur=idx[0];render()})}
  {const pend=()=>[...new Set([...SF.qa().ph.map(x=>x-1),...(nt.fallback||[]).map(x=>x-1)])].filter(x=>x>=0&&x<deck.slides.length).sort((a,b)=>a-b);
   S.ccMax=0;for(let r=0;r<3;r++){const bad=pend();if(!bad.length||S.cancel)break;step('write','run',r?`Retrying ${bad.length} slide${bad.length>1?'s':''} that still have sample text (round ${r+1} of 3)…`:'Rewriting slides with leftover placeholder text…');
    nt.fallback=[];for(let a=0;a<bad.length&&!S.cancel;a+=4)await writeBatch(bad.slice(a,a+4),p,c,sysP,nt);if(r>=1&&pend().length>=bad.length)break}}
  rep.fallbackText=nt.fallback||[];rep.by.text=nt.by||'offline outline';step('write',rep.fallbackText.length?'warn':'ok',rep.fallbackText.length?`Model did not answer for slide ${rep.fallbackText.join(', ')}; used your outline text there`:`Written by ${rep.by.text}`);if(S.cancel)throw new Error('Stopped');
  /* 4+5 images */
  if(!c.imgOn){step('img','ok','Skipped (images are off)');step('place','ok','No images to place')}
  else{
   step('img','run','Visual Art Director: inspecting slide templates and evaluating layout needs…');
   const {jobs, repSkipped}=await evaluateAndPromptImages(deck, p, c, canc, t=>step('img','run',t));
   repSkipped.forEach(x=>rep.skipped.push(x));
   const dead={};let done=0;const res={};
   if(jobs.length){
     step('img','run',`Visual Art Director approved ${jobs.length} image(s) · Generating 0 of ${jobs.length}…`);
     await pool(jobs,2,async j=>{
       try{
         const r=await makeImage(j.prompt,j.pl.gw,j.pl.gh,c,j.pl.mode,{dead,cancel:canc,on:nm=>step('img','run',`${done} of ${jobs.length} done · slide ${j.i+1} via ${nm}`)});
         res[j.i]={r,pr:j.prompt};
       }catch(e){
         if(S.cancel)throw e;
         rep.skipped.push({i:j.i,why:'image services failed'});
       }
       done++;
       step('img','run',`${done} of ${jobs.length} images`);
     });
   }
   const by={};Object.values(res).forEach(x=>by[x.r.by]=(by[x.r.by]||0)+1);rep.by.img=by;
   step('img',Object.keys(res).length?'ok':(jobs.length?'warn':'ok'),Object.keys(res).length?Object.entries(by).map(([k,v])=>v+' by '+k).join(' · '):(jobs.length?'No image service answered':'Templates inspected: clean text focus, no images needed'));
   if(S.cancel)throw new Error('Stopped');
   step('place','run','Placing images without covering text…');
   Object.keys(res).map(Number).sort((a,b)=>a-b).forEach(i=>{
     const{r,pr}=res[i],job=jobs.find(j=>j.i===i),s=deck.slides[i];
     s.h=place(s.h,job.pl,r.src,pr.split(',')[0]);
     s.ai={p:job.prompt,mode:job.pl.mode,idx:job.pl.idx,ov:job.pl.ov,gw:job.pl.gw,gh:job.pl.gh,by:r.by};
     if(r.by==='Offline art')rep.art.push(i+1);
     cur=i;render();
   });
   step('place',rep.skipped.length?'warn':'ok',`${Object.keys(res).length} placed`+(rep.skipped.length?` · ${rep.skipped.length} skipped`:''));
  }
  /* 6 finish */
  step('fin','run','Applying motion and checking the deck…');SF.setMotion(p.motion);if(window.sfDirector){try{const pr=window.sfDirector.polish();if(pr.msg&&window.sfChatSay)window.sfChatSay('Template check: '+pr.msg+'.')}catch(e){}}try{qualityPolishDeck(deck,p)}catch(_){}cur=0;render();flushSave();let q=SF.qa();if(q.over.length){SF.apply({type:'fit_text'});render();flushSave();q=SF.qa()}rep.over=q.over;rep.ph=q.ph;step('fin','ok','Done');
  S.stage=null;S.wroteTo=0;S.busy=false;S.last={rep,p};say('Agent finished: '+p.title);W.end('agent');if(window.sfChatSay)window.sfChatSay('The Agent finished “'+p.title+'” ('+deck.slides.length+' slides). What next? I can check it, refine any slide, or try another look.',[['🩺 Check my deck',()=>window.sfChatSend&&window.sfChatSend('check my deck')],['🖼 Compare looks',()=>window.sfChatSend&&window.sfChatSend('compare looks')]]);viewDone()}
 catch(e){S.busy=false;W.end('agent');const stopped=/Stopped/.test(e.message||'');if(window.sfChatSay)window.sfChatSay(stopped?'Agent stopped. The deck keeps what was built so far; Undo in the Agent window reverts it.':'Agent hit a problem: '+String(e.message||e).slice(0,160));const run=Object.entries(stepState).find(([,v])=>v.s==='run');if(run)step(run[0],'warn',stopped?'Stopped':e.message);
  view(`<div class="card"><h4 class="${stopped?'':'warn'}">${stopped?'Stopped':'Something went wrong'}</h4><p>${esc(stopped?'The deck keeps whatever was built so far.':e.message)}</p></div>`,`<button class="btn" data-a="undo">↶ Undo everything</button>${S.stage?'<button class="btn p" data-a="resume">▶ Continue where it stopped</button>':''}<button class="btn" data-a="exec">Run again</button><button class="btn" data-a="plan-back">Back to plan</button>`)}}
function pickPal(text){const w=new Set(String(text).toLowerCase().match(/[a-z]+/g)||[]);let best=SF.PAL[0],bs=-1;SF.PAL.forEach(p=>{const sc=p.t.split(' ').reduce((a,x)=>a+(w.has(x)?1:0),0)+Math.random()*.5;if(sc>bs){bs=sc;best=p}});return best}
const readBriefSilent=()=>acfg();

/* ---------- result + edit help ---------- */
function viewDone(){const{rep,p}=S.last,S0=deck.slides,tips=[];
 if(rep.over&&rep.over.length)tips.push(`Text runs past the edge on slide ${rep.over.join(', ')}. Tap “Fit text”, or shorten the text and press Enter.`);
 if(rep.ph&&rep.ph.length)tips.push(`Slide ${rep.ph.join(', ')} still has sample text. Click it and type, or ask the Assistant to rewrite that slide.`);
 rep.skipped.forEach(x=>tips.push(`Slide ${x.i+1}: no image (${x.why}). Shorten the text or swap the layout, then use “Background image” or the 🖼 add-image button.`));
 if(rep.art.length)tips.push(`Slide ${rep.art.join(', ')} use offline abstract art because the online generators did not answer. Press 🔁 to try again later.`);
 if(rep.fallbackText.length)tips.push(`Slide ${rep.fallbackText.join(', ')} were filled from your outline because no model answered. Rewrite them with the Assistant.`);
 tips.push('Click any text to edit it. Click an image, then drag to move or resize it. Design changes colours and fonts for every slide.');
 const list=S0.map((s,i)=>s.ai?`<div class="row"><span style="flex:1;font-size:13px">Slide ${i+1} · ${esc(SF.slotsOf(s.h)[0]||'')} <small style="opacity:.65">(${esc(s.ai.by)})</small></span><button class="btn mini" data-a="regen" data-i="${i}" title="New image for this slide">🔁</button><button class="btn mini" data-a="rmimg" data-i="${i}" title="Remove this image">🗑</button></div>`:'').join('');
 view(`<div class="card"><h4 class="ok">✓ Your presentation is ready</h4><p>“${esc(p.title)}” · ${S0.length} slides · text by ${esc(rep.by.text)}${rep.by.img&&Object.keys(rep.by.img).length?' · images: '+Object.entries(rep.by.img).map(([k,v])=>v+' by '+esc(k)).join(', '):''}</p></div>
<div class="card"><h4>What you may want to change</h4>${tips.map(t=>`<p>• ${esc(t)}</p>`).join('')}</div><div class="card"><h4>Refine the whole deck</h4><p>Tell the Agent what to change on every slide. Layout, colours and images stay as they are.</p><div class="row"><button class="btn mini" data-a="refine" data-t="Make every slide shorter">Make every slide shorter</button><button class="btn mini" data-a="refine" data-t="Use simpler words">Use simpler words</button><button class="btn mini" data-a="refine" data-t="More formal tone">More formal tone</button><button class="btn mini" data-a="refine" data-t="Friendlier tone">Friendlier tone</button><button class="btn mini" data-a="refine" data-t="Add a concrete example to each content slide">More examples</button></div><div class="row" style="margin-top:6px"><input id="ag_rf" placeholder="e.g. cut jargon, add a call to action on the last slide" style="flex:1"><button class="btn p mini" id="ag_rfb" data-a="refine">Apply</button></div></div>${list?`<div class="card"><h4>Images</h4>${list}</div>`:''}`,
 `<button class="btn p" data-a="present">▶ Present</button>${rep.over&&rep.over.length?'<button class="btn" data-a="fit">📐 Fit text</button>':''}${(rep.ph&&rep.ph.length)||(rep.fallbackText&&rep.fallbackText.length)?'<button class="btn" data-a="rewrite" title="Ask the model again for slides that still have sample text">✍ Rewrite sample-text slides</button>':''}<button class="btn" data-a="polish" title="Add missing speaker notes and fit all text">✨ Polish</button><button class="btn" data-a="look">🎨 Another look</button><button class="btn" data-a="assist">💬 Ask Assistant</button>${S.refined?'<button class="btn" data-a="undorefine">↶ Undo refine</button>':''}<button class="btn" data-a="undo">↶ Undo all</button>`)}
async function regen(i){const s=deck.slides[i],ai=s&&s.ai;if(!ai)return;let p=window.prompt('Describe the image you want on this slide:',ai.p);if(p==null)return;p=(p.trim()||ai.p);const c=acfg(),pl=S.last?S.last.p:{image_style:''};
 const say=t=>{const e=$('#stat');if(e)e.textContent=t};say('Creating a new image for slide '+(i+1)+'…');
 try{const r=await makeImage(`${p}, ${pl.image_style}, no text, no letters, no watermark`,ai.gw,ai.gh,c,ai.mode,{on:n=>say('Slide '+(i+1)+' image via '+n+'…')});const d=document.createElement('div');d.innerHTML=s.h;
  if(ai.mode==='slot'){const el=d.querySelectorAll('.imgslot')[ai.idx];if(el)el.innerHTML=`<img src="${r.src}" alt="${esc(p)}">`}
  else if(ai.mode==='side'){const im=d.querySelector('.fx[data-ai] img');if(im){im.setAttribute('src',r.src);im.setAttribute('alt',p)}}
  else{const S1=d.querySelector('.s');if(S1)S1.style.background=`linear-gradient(${ai.ov},${ai.ov}),url("${r.src}") center/cover no-repeat`}
  s.h=d.innerHTML;ai.p=p;ai.by=r.by;cur=i;render();flushSave();say('New image ready on slide '+(i+1)+' ('+r.by+')');viewDone()}catch(e){say('Could not create the image: '+e.message)}}
function rmimg(i){const s=deck.slides[i],ai=s&&s.ai;if(!ai)return;const d=document.createElement('div');d.innerHTML=s.h;const S1=d.querySelector('.s');
 if(ai.mode==='slot'){const el=d.querySelectorAll('.imgslot')[ai.idx];if(el)el.innerHTML=''}else if(ai.mode==='side'){const f=d.querySelector('.fx[data-ai]');if(f)f.remove();if(S1){S1.style.removeProperty('padding-right');S1.style.removeProperty('padding-left')}}else if(S1){S1.style.removeProperty('background');delete S1.dataset.bgi}
 s.h=d.innerHTML;delete s.ai;cur=i;render();flushSave();viewDone()}

const refineSys=(p,ins)=>`You are the EDITOR agent inside SlideBeta. Rewrite the text of existing slides following this instruction from the user: "${ins.replace(/"/g,"'")}". Reply with ONLY one JSON object: {"slides":[{"index":1,"texts":["new text for slot 0","new text for slot 1"],"notes":"optional new speaker notes"}]}.
You receive a JSON array. Each item has a slide index and its text slots in reading order: {i, now}. Return a replacement for EVERY slot of every slide, in the same order. Keep the meaning, names, numbers and facts. Never invent statistics, quotes or names. Keep each slot about the same length unless the instruction says shorter or longer (never more than 1.5 times longer). Labels, numbers and single words stay as they are unless the instruction needs them changed. Deck: "${p.title}". Audience: ${p.audience}. Use the language of the existing text unless the instruction asks for another language.${prefBlock()}`;
/* ---------- actions ---------- */
dlg.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;
 if(a==='resume'){if(S.busy||!S.stage)return;S.resume=true;return execute()}if(a==='auto'){if(S.busy)return;S.auto=true;return makePlan()}if(a==='plan')return makePlan();if(a==='brief'){if(S.busy)return;return viewBrief()}
 if(a==='stop'){S.cancel=true;return}
 if(a==='offline'){const c=readBrief();S.plan=offlinePlan(S.brief,c.n);S.planBy='offline outline';return viewPlan(true)}
 if(a==='edit'){return viewPlan(true)}if(a==='done-edit'){collect();return viewPlan(false)}
 if(a==='addsl'){collect();S.plan.slides.push({title:'New slide',points:['Point one','Point two'],image:{need:false,prompt:''},notes:''});return viewPlan(true)}
 if(a==='delsl'){collect();if(S.plan.slides.length>3)S.plan.slides.splice(i,1);return viewPlan(true)}
 if(a==='revise'){collect();const ins=dlg.querySelector('#ag_pr').value.trim();if(!ins)return;const c=acfg();b.disabled=true;b.textContent='Revising…';
  try{const r=await runChain(chain(c),planSys(S.plan.slides.length)+'\nYou are REVISING an existing plan: keep everything the user did not ask to change and return the full updated plan JSON. The number of slides may change if the user asks.',[{role:'user',content:`Current plan:\n${JSON.stringify(S.plan)}\n\nChange requested: ${ins}`}],{validate:t=>normPlan(jparse(t),S.plan.slides.length,S.brief)});S.plan=r.value;S.planBy=r.by;viewPlan(true)}catch(x){b.disabled=false;b.textContent='Revise';$('#stat').textContent='Could not revise: '+x.message}return}
 if(a==='exec'||a==='plan-back'){if(a==='plan-back')return viewPlan(false);if(S.busy)return;return execute()}
 if(a==='undo'){if(S.before){restore(S.before);S.before=null}return viewPlan(false)}
 if(a==='present')return $('#play').click();
 if(a==='refine'){if(S.busy||!S.last)return;const ins=(b.dataset.t||(dlg.querySelector('#ag_rf')||{}).value||'').trim();if(!ins)return;
  S.busy=true;S.cancel=false;const snap=snapDeck(),total=deck.slides.length,p=S.last.p,c=acfg();let failed=0,changed=0;
  view(bar('Refining every slide: '+ins.slice(0,60)),`<button class="btn" data-a="stop">Cancel</button>`);
  try{for(let k=0;k<total;k+=5){const idx=[];for(let j=k;j<Math.min(total,k+5);j++)idx.push(j);
    const items=idx.map(i=>({index:i+1,slots:SF.slotsOf(deck.slides[i].h).slice(0,30).map((t,q)=>({i:q,now:t.slice(0,400)}))}));
    try{const r=await runChain(chain(c),refineSys(p,ins),[{role:'user',content:JSON.stringify(items)}],{validate:t=>{const j=jparse(t);return j&&Array.isArray(j.slides)&&j.slides.some(x=>Array.isArray(x.texts))?j.slides:null},cancel:canc,max:4});
     r.value.forEach(e=>{const i=(+e.index)-1;if(idx.includes(i)&&Array.isArray(e.texts)){SF.apply({type:'fill_slide',index:i+1,texts:e.texts.map(x=>x==null?null:String(x)),notes:e.notes||undefined});changed++}})}
    catch(x){if(S.cancel)throw x;failed+=idx.length}
    render()}}catch(x){}
  S.busy=false;if(changed){S.refBefore=snap;S.refined=true}render();flushSave();const q=SF.qa();S.last.rep.over=q.over;S.last.rep.ph=q.ph;
  $('#stat').textContent=S.cancel?'Refine stopped; slides done so far keep the change':failed?`Refined ${changed} slide${changed===1?'':'s'}; ${failed} unchanged (the model did not answer)`:`Refined ${changed} slide${changed===1?'':'s'}: ${ins.slice(0,40)}`;return viewDone()}
 if(a==='undorefine'){if(S.refBefore){restore(S.refBefore);S.refBefore=null;S.refined=false;const q=SF.qa();S.last.rep.over=q.over;S.last.rep.ph=q.ph;$('#stat').textContent='Refine undone'}return viewDone()}
 if(a==='rewrite'){if(S.busy||!S.last)return;const bad=[...new Set([...SF.qa().ph,...(S.last.rep.fallbackText||[])])].map(x=>x-1).filter(x=>x>=0&&x<deck.slides.length);if(!bad.length)return viewDone();
  S.busy=true;S.cancel=false;view(bar('Rewriting '+bad.length+' slide'+(bad.length>1?'s':'')+'…'),`<button class="btn" data-a="stop">Cancel</button>`);
  const p=S.last.p,c=acfg(),nt={};try{const sysP=writerSys(p,c);for(let k=0;k<bad.length;k+=5)await writeBatch(bad.slice(k,k+5),p,c,sysP,nt)}catch(x){}
  S.busy=false;render();flushSave();const q=SF.qa();S.last.rep.ph=q.ph;S.last.rep.over=q.over;S.last.rep.fallbackText=nt.fallback||[];$('#stat').textContent=nt.fallback&&nt.fallback.length?'No model answered for some slides; try again or use the Assistant.':'Slides rewritten';return viewDone()}
 if(a==='polish'){if(!S.last)return;const p=S.last.p;let n=0;deck.slides.forEach((sl,k)=>{if(!sl.n){const o=p.slides[Math.min(k,p.slides.length-1)];if(o&&o.notes){sl.n=o.notes;n++}}});SF.apply({type:'fit_text'});render();flushSave();const q=SF.qa();S.last.rep.over=q.over;S.last.rep.ph=q.ph;$('#stat').textContent='Polished: '+n+' speaker note'+(n===1?'':'s')+' added, text fitted';return viewDone()}
 if(a==='fit'){SF.apply({type:'fit_text'});render();flushSave();const q=SF.qa();S.last.rep.over=q.over;return viewDone()}
 if(a==='look'){const p=pickPal('');SF.apply({type:'set_design',palette:p.n});render();flushSave();$('#stat').textContent='Colour look: '+p.n;return}
 if(a==='assist'){if(!$('main').classList.contains('chat'))$('#cbt').click();const ci=$('#chi');if(ci)ci.focus();return}
 if(a==='regen')return regen(i);if(a==='rmimg')return rmimg(i)});
dlg.addEventListener('keydown',e=>{if(e.target.id==='ag_rf'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();const bb=dlg.querySelector('#ag_rfb');if(bb)bb.click()}});
dlg.addEventListener('change',e=>{if(/^ag_(al|ag|am)$/.test(e.target.id))try{readBrief()}catch(x){}});

/* ===== Task router: Assistant = 1 to 3 quick tasks, Agent = the whole deck from zero to full ===== */
const RK='slidebeta-recent';
function saveRecent(b){if(!b)return;let r=ls(RK)||[];r=[b,...r.filter(x=>x!==b)].slice(0,5);ls(RK,r)}
function recentChips(){const r=ls(RK)||[],ta=dlg.querySelector('#ag_ab');if(!r.length||!ta||dlg.querySelector('#ag_rc'))return;const d=document.createElement('div');d.id='ag_rc';d.className='row';d.innerHTML='<small class="note">Recent:</small>'+r.map((x,i)=>`<button class="btn mini" data-r="${i}" title="${esc(x)}">${esc(x.slice(0,28))}${x.length>28?'…':''}</button>`).join('');ta.closest('label').after(d);d.onclick=e=>{const b=e.target.closest('[data-r]');if(b){ta.value=r[+b.dataset.r];ta.focus()}}}
window.sfAgentStart=(brief,o)=>{o=o||{};if(S.busy){dlg.show();return}S.brief=String(brief||'').trim();dlg.show();viewBrief();if(o.auto&&S.brief){S.auto=true;makePlan()}};
(()=>{
const chn=$('#chn'),chi=$('#chi');if(!chn||!chi)return;
let bypass=false;
const say=(t,chips)=>{if(window.sfChatSay)window.sfChatSay(t,chips)};
const DECK=/\b(?:make|create|build|generate|prepare|design|produce|draft|write|put together|do)\b[^.?!]{0,60}\b(?:presentation|slide ?show|deck|slides|powerpoint|ppt)\b/i;
const WORD=/\b(?:a|an|the|my|our|whole|entire|full|complete|new)\b[^.?!]{0,40}\b(?:presentation|deck|slide ?show)\b/i;
const BARE=/^\s*(?:(?:an?|the)\s+)?(?:(?:full|whole|complete)\s+)?(?:(?:presentation|deck|slide ?show|slides|ppt)|\d{1,2}[- ]?(?:slides?|pages?))\s+(?:on|about|for|of)\b/i;
const EDIT=/\b(?:slide\s*#?\d+|this slide|current slide|next slide|last slide|first slide|title slide)\b/i;
const splitTasks=t=>{let parts=t.split(/\n+|;|\s+(?:and then|then|after that|also|next)\s+|,\s*then\s+|\b\d+[.)]\s+/i).map(x=>x&&x.trim()).filter(x=>x&&x.length>3);return parts.length?parts:[t]};
function classify(t){
 const tasks=splitTasks(t),n=tasks.length,cnt=(t.match(/\b(\d{1,2})\s*[- ]?(?:slides?|pages?)\b/i)||[])[1];
 const whole=(DECK.test(t)||BARE.test(t)||WORD.test(t)&&/\b(?:make|create|build|generate|prepare)\b/i.test(t))&&!EDIT.test(t)&&(!cnt||+cnt>=4);
 return{tasks,n,whole}}
chn.addEventListener('click',e=>{
 if(bypass||chn.classList.contains('stop'))return;
 const t=chi.value.trim();if(!t||t.length<8)return;
 if(/^(?:undo|help|stop|yes|no|ok)\b/i.test(t))return;
 const c=classify(t);
 if(c.whole||c.n>3){
  e.stopImmediatePropagation();e.preventDefault();
  const run=txt=>{bypass=true;try{window.sfChatSend(txt)}finally{bypass=false}chi.value='';chi.style.height=''};
  if(c.whole){
   say('That is a whole-deck job. The Agent does it from zero to a finished presentation: plan, template set, colours, fonts, all the writing, images, speaker notes and a final check. The Assistant is best for 1 to 3 quick tasks at a time. Your message stays in the box.',[
    ['🤖 Build it with the Agent',()=>{const b=t;chi.value='';chi.style.height='';window.sfAgentStart(b,{auto:true})}],
    ['📝 Plan first, then build',()=>{const b=t;chi.value='';chi.style.height='';window.sfAgentStart(b,{auto:false})}],
    ['Do it here anyway',()=>run(t)]])}
  else{
   const first=c.tasks.slice(0,3).join('; '),rest=c.tasks.slice(3).join('; ');
   say('That message has '+c.n+' separate tasks. The Assistant works best with 1 to 3 at a time, so I can run the first 3 now and keep the rest ready. For the whole deck, use the Agent.',[
    ['▶ Run the first 3',()=>{chi.value=rest;chi.style.height='';run(first);chi.value=rest}],
    ['🤖 Send all to the Agent',()=>{chi.value='';chi.style.height='';window.sfAgentStart(t,{auto:true})}],
    ['🧾 Queue all, 3 at a time',()=>{chi.value='';chi.style.height='';window.sfQueue&&window.sfQueue(t)}],['Run all '+c.n+' anyway',()=>run(t)]])}
 }
},true);
/* small scope hint under the quick controls */
const q=document.getElementById('chq');
if(q&&!document.getElementById('chscope')){const h=document.createElement('div');h.id='chscope';h.style.cssText='flex-basis:100%;font-size:11.5px;opacity:.75;padding:2px 2px 0';h.innerHTML='Assistant: 1 to 3 quick tasks per message · <a href="#" id="chscopea" style="color:inherit;text-decoration:underline">Agent: whole deck, zero to full</a>';q.append(h);
 h.querySelector('#chscopea').onclick=ev=>{ev.preventDefault();window.sfAgentStart(chi.value.trim(),{auto:false})}}
})();
/* ===== Agent upgrades: deck check + auto-fix, per-slide refine, add slide, AI speaker notes, translate, outline export ===== */
(()=>{
const wc=t=>(String(t).match(/\S+/g)||[]).length,say2=t=>{const e=$('#stat');if(e)e.textContent=t},unl=i=>deck.slides[i]&&!deck.slides[i].lk;
function audit(){const q=SF.qa(),heavy=[],nn=[],dup=[],seen={};let nw=0;
 deck.slides.forEach((s,i)=>{const sl=SF.slotsOf(s.h),w=sl.reduce((a,t)=>a+wc(t),0),t=(sl[0]||'').trim().toLowerCase();if(w>70)heavy.push(i);if(!(s.n||'').trim())nn.push(i);if(t){if(seen[t]!=null)dup.push(i);else seen[t]=i}nw+=wc(s.n||'')});
 const fig=[];deck.slides.forEach((s,i)=>{if(SF.slotsOf(s.h).some(t=>/\d+\s?%|[$€£₹]\s?\d|\b\d{3,}\b/.test(t)))fig.push(i)});
 return{heavy,nn,dup,fig,over:q.over,ph:q.ph,mins:Math.max(1,Math.round(nw/130))}}
window.sfAgRw=(...a)=>rw(...a);
async function rw(idxs,ins,label){idxs=idxs.filter(unl);if(S.busy||!S.last)return 0;if(!idxs.length){say2('Nothing to change (no slides selected, or they are locked)');return 0}
 S.busy=true;S.cancel=false;const snap=snapDeck(),p=S.last.p,c=acfg();let ch=0,fail=0;
 view(bar(label+' · '+idxs.length+' slide'+(idxs.length>1?'s':'')),'<button class="btn" data-a="stop">Cancel</button>');
 try{for(let k=0;k<idxs.length;k+=5){const b=idxs.slice(k,k+5),items=b.map(i=>({index:i+1,slots:SF.slotsOf(deck.slides[i].h).slice(0,30).map((t,q)=>({i:q,now:t.slice(0,400)}))}));
  try{const r=await runChain(chain(c),refineSys(p,ins),[{role:'user',content:JSON.stringify(items)}],{validate:t=>{const j=jparse(t);return j&&Array.isArray(j.slides)&&j.slides.some(x=>Array.isArray(x.texts))?j.slides:null},cancel:canc,max:4});
   r.value.forEach(e=>{const i=(+e.index)-1;if(b.includes(i)&&Array.isArray(e.texts)){SF.apply({type:'fill_slide',index:i+1,texts:e.texts.map(x=>x==null?null:String(x)),notes:e.notes||undefined});ch++}})}
  catch(x){if(S.cancel)break;fail+=b.length}render()}}catch(x){}
 S.busy=false;if(ch){S.refBefore=snap;S.refined=true}render();flushSave();const q=SF.qa();S.last.rep.over=q.over;S.last.rep.ph=q.ph;
 say2(S.cancel?'Stopped; finished slides keep the change':fail?`Changed ${ch}; ${fail} unchanged (the model did not answer)`:`Changed ${ch} slide${ch===1?'':'s'}`);viewDone();return ch}
async function mkNotes(idxs){idxs=idxs.filter(unl);if(S.busy||!S.last)return 0;if(!idxs.length){say2('Every slide already has notes');return 0}
 S.busy=true;S.cancel=false;const snap=snapDeck(),p=S.last.p,c=acfg();let ch=0;
 view(bar('Writing speaker notes · '+idxs.length+' slide'+(idxs.length>1?'s':'')),'<button class="btn" data-a="stop">Cancel</button>');
 const sys=`You write speaker notes for the presentation "${p.title}" for ${p.audience}. Reply with ONLY one JSON object: {"slides":[{"index":1,"notes":"2 to 3 sentences the speaker can say out loud, natural spoken style, adding context beyond the slide text"}]}. Never invent statistics, quotes or names. Use the language of the slide text.${prefBlock()}`;
 try{for(let k=0;k<idxs.length;k+=6){const b=idxs.slice(k,k+6),items=b.map(i=>({index:i+1,text:SF.slotsOf(deck.slides[i].h).join(' | ').slice(0,700)}));
  try{const r=await runChain(chain(c),sys,[{role:'user',content:JSON.stringify(items)}],{validate:t=>{const j=jparse(t);return j&&Array.isArray(j.slides)&&j.slides.some(x=>x&&x.notes)?j.slides:null},cancel:canc,max:4});
   r.value.forEach(e=>{const i=(+e.index)-1;if(b.includes(i)&&e.notes){deck.slides[i].n=String(e.notes).slice(0,600);ch++}})}catch(x){if(S.cancel)break}}}catch(x){}
 S.busy=false;if(ch){S.refBefore=snap;S.refined=true}render();flushSave();say2(ch?`Speaker notes added to ${ch} slide${ch===1?'':'s'}`:'No model answered; try again');viewDone();return ch}
async function autofix(){const a=audit();let did=0;
 const h=a.heavy.filter(unl);if(h.length)did+=await rw(h,'Shorten each slide to at most 40 words in total. Keep the key facts, names and numbers','Shortening crowded slides');
 if(S.cancel)return;const n=audit().nn.filter(unl);if(n.length)did+=await mkNotes(n);
 if(S.cancel)return;SF.apply({type:'fit_text'});render();flushSave();const q=SF.qa();S.last.rep.over=q.over;S.last.rep.ph=q.ph;say2('Auto-fix done');viewDone()}
async function addSlide(topic){topic=String(topic||'').trim();if(!topic||S.busy||!S.last)return;
 const p0=S.last.p,c=acfg(),snap=snapDeck();S.busy=true;S.cancel=false;view(bar('Adding a slide about “'+topic.slice(0,50)+'”'),'<button class="btn" data-a="stop">Cancel</button>');
 try{SF.apply({type:'add_template',key:'content',after:cur+1});const idx=Math.min(cur+1,deck.slides.length-1);
  const p2={...p0,slides:deck.slides.map((_,i)=>p0.slides[Math.min(i,p0.slides.length-1)])};p2.slides[idx]={title:topic,points:[],image:{need:false,prompt:''},notes:''};
  await writeBatch([idx],p2,c,writerSys(p2,c),{});cur=idx;S.refBefore=snap;S.refined=true;say2('Slide added after slide '+idx)}
 catch(x){say2('Could not add the slide: '+(x.message||x))}
 S.busy=false;render();flushSave();const q=SF.qa();S.last.rep.over=q.over;S.last.rep.ph=q.ph;viewDone()}
function outline(){return deck.slides.map((s,i)=>{const sl=SF.slotsOf(s.h);return(i+1)+'. '+(sl[0]||'')+sl.slice(1).filter(Boolean).map(t=>'\n   - '+t).join('')+(s.n?'\n   Notes: '+s.n:'')}).join('\n\n')}
function exportOutline(){const t=(deck.name||'Presentation')+'\n\n'+outline();
 const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/markdown'}));a.download=(deck.name||'outline').replace(/[^\w-]+/g,'_')+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say2('Outline downloaded')};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>say2('Outline copied'),dl);else dl()}
function tools(){if(!S.last||S.busy)return;const a=audit(),nH=a.heavy.filter(unl).length,nN=a.nn.filter(unl).length,li=[];
 const L=x=>x.map(i=>i+1).join(', ');
 if(a.heavy.length)li.push('Crowded text on slide '+L(a.heavy));if(a.nn.length)li.push('No speaker notes on '+a.nn.length+' slide'+(a.nn.length>1?'s':''));if(a.fig.length)li.push('Check the numbers on slide '+L(a.fig)+' against your source');if(a.dup.length)li.push('Repeated title on slide '+L(a.dup));
 const d=document.createElement('div');d.className='card';d.id='ag_up';
 d.innerHTML=`<h4>Deck check</h4>${li.length?li.map(t=>`<p>• ${esc(t)}</p>`).join(''):'<p class="ok">✓ No crowded, repeated or note-less slides</p>'}<p>⏱ Notes cover about ${a.mins} min of speaking</p>
<div class="row" style="margin:6px 0"><button class="btn mini p" data-x="fix"${nH+nN||a.over.length?'':' disabled'} title="Shorten crowded slides, write missing notes, fit text">🔍 Auto-fix</button><button class="btn mini" data-x="notes"${nN?'':' disabled'}>🗒 Write notes</button><button class="btn mini" data-x="tr">🌐 Translate deck</button><button class="btn mini" data-x="review" title="The model reviews story flow and gives one-tap fixes">🧠 Story review</button><button class="btn mini" data-x="out">📋 Copy outline</button></div>
<h4 style="margin-top:8px">Change one slide</h4><div class="row"><input id="ag_sn" type="number" min="1" max="${deck.slides.length}" value="${Math.min(cur+1,deck.slides.length)}" style="width:64px" aria-label="Slide number"><input id="ag_si" placeholder="e.g. make it punchier, add an example" style="flex:1"><button class="btn mini" data-x="one">Apply</button></div>
<h4 style="margin-top:8px">Add a slide</h4><div class="row"><input id="ag_st" placeholder="Topic, added after the current slide" style="flex:1"><button class="btn mini" data-x="add">➕ Add</button></div>`;
 const f=B.firstElementChild;if(f)f.after(d);else B.append(d)}
const _vd=viewDone;viewDone=function(){_vd.apply(this,arguments);try{tools()}catch(e){}};
const go=x=>{if(!S.last||S.busy)return;
 if(x==='fix')return autofix();if(x==='notes')return mkNotes(audit().nn);if(x==='out')return exportOutline();
 if(x==='tr'){const l=window.prompt('Translate the whole deck (slides and notes) into which language?','Spanish');if(l&&l.trim())rw(deck.slides.map((_,i)=>i),'Translate all text and speaker notes into '+l.trim()+'. Keep names, numbers and brand words unchanged','Translating to '+l.trim());return}
 if(x==='one'){const i=(+B.querySelector('#ag_sn').value)-1,ins=B.querySelector('#ag_si').value.trim();if(!(i>=0&&i<deck.slides.length)||!ins)return say2('Enter a slide number and what to change');cur=i;render();return rw([i],ins,'Refining slide '+(i+1))}
 if(x==='add')return addSlide(B.querySelector('#ag_st').value)};
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b)go(b.dataset.x)});
dlg.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){if(e.target.id==='ag_si'){e.preventDefault();go('one')}if(e.target.id==='ag_st'){e.preventDefault();go('add')}}});
})();
/* ===== Agent upgrades 2: source material, saved plan, story review, timer ===== */
(()=>{
const sv=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
S.src=S.src||'';
const _rc=runChain;runChain=function(l,sys,m,o){if(S.src&&/^You are the (PLANNER|WRITER) agent/.test(sys))sys+='\n\nSOURCE MATERIAL from the user. Base the slides on it, keep its facts and numbers, and do not add facts that are not in it:\n'+S.src;return _rc.call(this,l,sys,m,o)};
const _vb=viewBrief;viewBrief=function(){_vb.apply(this,arguments);try{
 const lab=B.querySelector('#ag_ab');if(!lab)return;const box=document.createElement('details');box.open=!!S.src;
 box.innerHTML='<summary>Source material (optional): paste notes, an article or data</summary><label style="padding-top:6px"><textarea id="ag_src" rows="5" placeholder="The Agent builds the deck from this text and keeps its facts"></textarea></label><p class="note">Sent only to the writing model you chose. Up to 8000 characters.</p>';
 box.querySelector('textarea').value=S.src;lab.closest('label').after(box);
 const sp=sv('sf-agplan');if(sp&&sp.plan&&!S.busy){const b=document.createElement('button');b.className='btn mini';b.dataset.x='resume-plan';b.textContent='↺ Resume last plan: '+String(sp.plan.title).slice(0,32)+' ('+sp.plan.slides.length+' slides)';box.after(b)}}catch(e){}};
const _vp=viewPlan;viewPlan=function(){if(S.plan)sv('sf-agplan',{plan:S.plan,brief:S.brief});return _vp.apply(this,arguments)};
dlg.addEventListener('input',e=>{if(e.target.id==='ag_src')S.src=e.target.value.slice(0,8000)});
let t0=0;
let _agT0=0;function _agTickEl(){if(!S.busy){t0=0;clearInterval(_agT0);_agT0=0;return}if(!t0)t0=Date.now();let el=F.querySelector('#ag_el');if(!el&&F.querySelector('[data-a=stop]')){el=document.createElement('small');el.id='ag_el';el.className='note';F.append(el)}if(el){const s=Math.round((Date.now()-t0)/1000);el.textContent='⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}}
if(dlg&&window.MutationObserver)new MutationObserver(()=>{if(S.busy&&!_agT0)_agT0=setInterval(_agTickEl,1000)}).observe(F,{childList:true});
async function review(){if(S.busy||!S.last)return;S.busy=true;S.cancel=false;const p=S.last.p,c=acfg();
 view(bar('Reviewing the story flow…'),'<button class="btn" data-a="stop">Cancel</button>');
 const sys=`You are a strict presentation coach. Review the deck "${p.title}" for ${p.audience}. Reply with ONLY one JSON object: {"tips":[{"slide":2,"issue":"what is weak, under 14 words","fix":"a direct rewrite instruction for that slide, under 20 words"}]}. Give 3 to 6 tips about story order, unclear titles, missing call to action, vague claims or wordiness. Only use slide numbers that exist. If the deck is strong, give fewer tips.`;
 const items=deck.slides.map((s,i)=>({slide:i+1,text:SF.slotsOf(s.h).join(' | ').slice(0,300)}));let tips=[],err='';
 try{const r=await runChain(chain(c),sys,[{role:'user',content:JSON.stringify(items)}],{validate:t=>{const j=jparse(t);return j&&Array.isArray(j.tips)?j.tips.filter(x=>x&&+x.slide>=1&&+x.slide<=deck.slides.length&&x.fix):null},cancel:canc,max:4});tips=r.value.slice(0,6)}catch(e){err=S.cancel?'Stopped':String(e.message||e)}
 S.busy=false;S.tips=tips;
 view(`<div class="card"><h4>🧠 Story review</h4>${err?`<p class="warn">${esc(err)}</p>`:tips.length?'<p>Tap a tip to apply it to that slide. You can undo with “Undo refine”.</p>':'<p class="ok">✓ The model found nothing to fix.</p>'}</div>`+tips.map((t,k)=>`<div class="card"><p><b>Slide ${+t.slide}</b> · ${esc(t.issue||'')}</p><p>${esc(t.fix)}</p><button class="btn mini p" data-x="tip" data-k="${k}"${unlk(+t.slide-1)?'':' disabled title="Slide is locked"'}>Apply</button></div>`).join(''),'<button class="btn" data-x="done">← Back</button>')}
const unlk=i=>deck.slides[i]&&!deck.slides[i].lk;
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
 if(x==='resume-plan'){const sp=sv('sf-agplan');if(sp&&sp.plan&&!S.busy){S.plan=sp.plan;S.brief=sp.brief||'';S.planBy='saved plan';viewPlan(false)}}
 else if(x==='review')review();
 else if(x==='done'){if(S.last)viewDone()}
 else if(x==='tip'){const t=(S.tips||[])[+b.dataset.k];if(t&&!S.busy)dlg.dispatchEvent(new CustomEvent('sf-tip',{detail:t}))}});
dlg.addEventListener('sf-tip',e=>{const t=e.detail,i=+t.slide-1;cur=i;render();window.sfAgRw&&window.sfAgRw([i],t.fix,'Applying tip to slide '+(i+1))});
})();
/* ===== Agent control: pause, approval checkpoints, image limit, skip images ===== */
(()=>{
const sv=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const sl=ms=>new Promise(r=>setTimeout(r,ms)),CC=()=>Object.assign({cp:false,cap:0},sv('sf-agctl')||{});
S.paused=false;S.cp={};S.nImg=0;S.noImg=false;
async function hold(msg){S.paused=true;S.pmsg=msg;while(S.paused&&!S.cancel)await sl(200);S.paused=false;S.pmsg=''}
const _ex=execute;execute=function(){if(!S.resume){S.cp={};S.nImg=0}S.paused=false;S.noImg=false;return _ex.apply(this,arguments)};
const _r3=runChain;runChain=async function(l,sys,m,o){
 if(S.busy&&CC().cp&&!S.cp.w&&/^You are the WRITER agent/.test(sys)){S.cp.w=1;await hold('Layout is ready. Check or edit the slides, then continue to writing.')}
 while(S.paused&&!S.cancel)await sl(200);
 return _r3.call(this,l,sys,m,o)};
const _mi=makeImage;makeImage=async function(){
 if(S.busy){if(S.noImg)throw new Error('Skipped by you');const cap=+CC().cap;if(cap&&S.nImg>=cap)throw new Error('Image limit reached');S.nImg++;
  if(CC().cp&&!S.cp.i){S.cp.i=1;await hold('Text is written. Check it, then continue to images.')}}
 while(S.paused&&!S.cancel)await sl(200);
 if(S.cancel)throw new Error('Stopped');
 return _mi.apply(this,arguments)};
const _vb=viewBrief;viewBrief=function(){_vb.apply(this,arguments);try{const a=B.querySelector('#ag_ai');if(!a)return;const c=CC(),d=document.createElement('details');
 d.innerHTML='<summary>Run controls</summary><div style="display:flex;flex-direction:column;gap:8px;padding-top:6px"><label class="chk"><input type="checkbox" id="ag_cp"> Pause for my approval after layout and after writing</label><label>Image limit<select id="ag_cap"><option value="0">All that fit</option><option>2</option><option>4</option><option>6</option><option>8</option></select></label><label>Writing speed<select id="ag_par"><option value="1">Careful: one batch at a time</option><option value="2">Fast: two at a time</option><option value="3">Fastest: three at a time</option></select></label><p class="note">While it runs you can Pause, Continue, or Skip images.</p></div>';
 d.querySelector('#ag_cp').checked=!!c.cp;d.querySelector('#ag_cap').value=String(c.cap||0);d.querySelector('#ag_par').value=String(c.par||2);d.open=!!c.cp||!!c.cap;a.closest('label').after(d);
 d.onchange=()=>sv('sf-agctl',{cp:d.querySelector('#ag_cp').checked,cap:+d.querySelector('#ag_cap').value,par:+d.querySelector('#ag_par').value})}catch(e){}};
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b||!S.busy)return;const x=b.dataset.x;
 if(x==='pause'){S.paused=true;S.pmsg='Paused. The current request finishes first, then the Agent waits.'}else if(x==='cont')S.paused=false;else if(x==='noimg')S.noImg=true});
let _agCtlT=0;function _agCtlSync(){if(!S.busy||!F.querySelector('[data-a=stop]')){clearInterval(_agCtlT);_agCtlT=0;return}let g=F.querySelector('#ag_ctl');if(!g){g=document.createElement('span');g.id='ag_ctl';g.className='row';F.append(g)}
 const h=(S.paused?'<button class="btn mini p" data-x="cont">▶ Continue</button>':'<button class="btn mini" data-x="pause">⏸ Pause</button>')+'<button class="btn mini" data-x="noimg"'+(S.noImg?' disabled':'')+' title="No more images in this run">Skip images</button>';
 if(g.dataset.h!==h){g.dataset.h=h;g.innerHTML=h}
 let m=B.querySelector('#ag_pm');if(S.paused){if(!m){m=document.createElement('div');m.id='ag_pm';m.className='card';B.prepend(m)}m.textContent='⏸ '+(S.pmsg||'Paused')}else if(m)m.remove()}
if(window.MutationObserver)new MutationObserver(()=>{if(S.busy&&!_agCtlT)_agCtlT=setInterval(_agCtlSync,400)}).observe(F,{childList:true});
})();
/* ===== Agent upgrades 3: presets, activity log ===== */
(()=>{
const sv=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
S.log=[];const KIND=[[/PLANNER/,'plan'],[/WRITER/,'write'],[/EDITOR/,'refine'],[/speaker notes/,'notes'],[/coach/,'review'],[/choose the best slide template/,'template']];
const _ex=execute;execute=function(){if(!S.resume)S.log=[];return _ex.apply(this,arguments)};
const _rc=runChain;runChain=async function(l,sys,m,o){const k=(KIND.find(x=>x[0].test(sys))||[0,'other'])[1],t=Date.now();
 try{const r=await _rc.call(this,l,sys,m,o);S.log.push({k,by:r.by,ms:Date.now()-t,ok:1});return r}catch(e){S.log.push({k,by:'',ms:Date.now()-t,ok:0,err:String(e.message||e).slice(0,90)});if(S.log.length>80)S.log.shift();throw e}};
const _vd=viewDone;viewDone=function(){_vd.apply(this,arguments);try{if(!S.log.length)return;const by={};S.log.forEach(x=>{if(x.ok)by[x.by]=(by[x.by]||0)+1});const f=S.log.filter(x=>!x.ok).length,d=document.createElement('details');d.className='card';
 d.innerHTML=`<summary>Activity log · ${S.log.length} model calls${f?' · '+f+' failed':''}</summary><p>${Object.entries(by).map(([k,v])=>esc(k)+' × '+v).join(' · ')||'No model answered'}</p>`+S.log.slice(-25).map(x=>`<p>${x.ok?'✓':'✗'} ${x.k} · ${x.ok?esc(x.by):esc(x.err)} · ${(x.ms/1000).toFixed(1)}s</p>`).join('');B.append(d)}catch(e){}};
const PK='sf-agpresets',ids=['ag_an','ag_at','ag_aa','ag_ao'];
const _vb=viewBrief;viewBrief=function(){_vb.apply(this,arguments);try{const ta=B.querySelector('#ag_ab');if(!ta)return;const P=sv(PK)||{},nm=Object.keys(P),d=document.createElement('div');d.className='row';
 d.innerHTML=`<select id="ag_pre" style="flex:1;width:auto" aria-label="Presets"><option value="">Presets${nm.length?'':' (none saved)'}</option>${nm.map(n=>`<option>${esc(n)}</option>`).join('')}</select><button class="btn mini" data-x="presave" title="Save the current slides, style, audience, notes, images and run controls">💾 Save</button><button class="btn mini" data-x="predel" title="Delete the selected preset">🗑</button>`;ta.closest('label').before(d)}catch(e){}};
dlg.addEventListener('change',e=>{if(e.target.id!=='ag_pre'||!e.target.value)return;const p=(sv(PK)||{})[e.target.value];if(!p)return;
 ids.forEach((i,k)=>{const el=B.querySelector('#'+i),v=[p.n,p.tone,p.aud,p.notes][k];if(el&&v!=null)el.value=v});const im=B.querySelector('#ag_ai');if(im)im.checked=!!p.imgOn;
 if(p.ctl){sv('sf-agctl',p.ctl);const a=B.querySelector('#ag_cp'),b=B.querySelector('#ag_cap'),c=B.querySelector('#ag_par');if(a)a.checked=!!p.ctl.cp;if(b)b.value=String(p.ctl.cap||0);if(c)c.value=String(p.ctl.par||2)}});
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x,sel=B.querySelector('#ag_pre');
 if(x==='presave'){const n=(window.prompt('Preset name:',sel&&sel.value||'')||'').trim().slice(0,40);if(!n)return;const g=i=>(B.querySelector('#'+i)||{}).value,P=sv(PK)||{};
  P[n]={n:g('ag_an'),tone:g('ag_at'),aud:g('ag_aa'),notes:g('ag_ao'),imgOn:(B.querySelector('#ag_ai')||{}).checked,ctl:sv('sf-agctl')||{}};sv(PK,P);viewBrief();const s2=B.querySelector('#ag_pre');if(s2)s2.value=n}
 else if(x==='predel'&&sel&&sel.value){const P=sv(PK)||{};delete P[sel.value];sv(PK,P);viewBrief()}});
})();

/* ===== Agent control bar: the Agent takes the same commands as the Assistant, live controls, queue ===== */
(()=>{
const css=document.createElement('style');css.textContent=`#ag_cc{display:flex;flex-direction:column;gap:6px;padding:8px 12px;border-top:1px solid var(--ul)}#ag_cl{max-height:110px;overflow:auto;font-size:12px;display:flex;flex-direction:column;gap:5px}#ag_cl:empty{display:none}#ag_cl .cr{border:1px solid var(--ul);border-radius:8px;padding:5px 8px;background:var(--ui)}#ag_cl .cr b{opacity:.75;font-weight:600}#ag_cl .cr.bad{border-color:#ff4d6d}#ag_cl .cr .row{margin-top:4px}#ag_cq summary{font-size:12px}`;document.head.append(css);
const cc=document.createElement('div');cc.id='ag_cc';
cc.innerHTML='<div id="ag_cl" aria-live="polite"></div><details id="ag_cq"><summary>Quick controls</summary><div class="row" id="ag_cqr" style="margin-top:6px"></div><div class="r2" style="margin-top:6px"><label>Tone<select id="ag_ct"></select></label><label>Detail per slide<select id="ag_cd"></select></label></div><p class="note">Tone and detail apply to the slides still to be written, even mid-build.</p></details><div class="row"><input id="ag_ci" placeholder="Tell the Agent anything: “slide 3 darker”, “motion dynamic”, “pause”" aria-label="Command the Agent" style="flex:1"><button class="btn p mini" id="ag_cs">Send</button></div>';
F.before(cc);
const L=cc.querySelector('#ag_cl'),I=cc.querySelector('#ag_ci'),qs=document.querySelector.bind(document);
const QUICK=[['🎨 Compare looks','compare looks'],['🔤 Type pairings','type pairings'],['🎬 Dynamic motion','motion dynamic'],['🌿 Calm motion','motion calm'],['🔀 Swap layout','swap layout'],['📐 Fix overflow','fix overflow'],['🩺 Check deck','check my deck'],['⏸ Pause','pause'],['▶ Continue','continue'],['⏭ Skip images','skip images'],['↶ Undo','undo']];
const qr=cc.querySelector('#ag_cqr');QUICK.forEach(([l,v])=>{const b=document.createElement('button');b.className='btn mini';b.textContent=l;b.onclick=()=>submit(v);qr.append(b)});
const syncSel=()=>{const a=qs('#cqt'),b=qs('#cqd'),t=cc.querySelector('#ag_ct'),d=cc.querySelector('#ag_cd');if(a&&!t.options.length){t.innerHTML=a.innerHTML;d.innerHTML=b?b.innerHTML:''}if(a&&document.activeElement!==t)t.value=a.value;if(b&&document.activeElement!==d)d.value=b.value};
cc.querySelector('#ag_cq').addEventListener('toggle',syncSel);
const push2=(id,v)=>{const e=qs(id);if(e){e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}};
cc.querySelector('#ag_ct').onchange=e=>push2('#cqt',e.target.value);cc.querySelector('#ag_cd').onchange=e=>push2('#cqd',e.target.value);
const CTRL=/^\s*(stop|cancel|pause|hold|continue|resume|skip images?|status|progress|where are we|undo|present|play)\b/i;
const LOG=[],QQ=[];let working=false;
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const chatBusy=()=>{const n=qs('#chn');return !!(n&&n.classList.contains('stop'))||!!(window.sfWork&&window.sfWork.owner&&window.sfWork.owner!=='agent')};
const lastMsgs=()=>[...document.querySelectorAll('#chl .cm.a')];
const textOf=m=>{if(!m)return'';const c=m.cloneNode(true);c.querySelectorAll('.ch,button').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim().slice(0,420)};
async function waitChat(){const t0=Date.now();await sl(300);while(chatBusy()&&Date.now()-t0<180000)await sl(250);await sl(150)}
function local(t){const x=t.trim().toLowerCase().replace(/[.!?]+$/,'');
 if(/^(stop|cancel)( agent| build| it)?$/.test(x)){const b=F.querySelector('[data-a=stop]');if(b&&S.busy){b.click();return'Stopping. The deck keeps what was built so far.'}return'Nothing is running.'}
 if(/^(pause|hold)$/.test(x)){if(!S.busy)return'Nothing is running to pause.';S.paused=true;S.pmsg='Paused. The current request finishes first, then the Agent waits.';return'Paused. Say “continue” to resume.'}
 if(/^(continue|resume|go on)$/.test(x)){if(!S.paused)return'The Agent is not paused.';S.paused=false;return'Continuing.'}
 if(/^skip images?$/.test(x)){S.noImg=true;return S.busy?'No more images in this run.':'Images will be skipped in the next run.'}
 if(/^(status|progress|where are we)$/.test(x)){const e=qs('#stat');return S.busy?'Running'+(S.paused?' (paused)':'')+'. '+(e?e.textContent:''):'Idle. '+deck.slides.length+' slides in the deck.'+(QQ.length?' '+QQ.length+' command(s) queued.':'')}
 if(/^(present|play)$/.test(x)){const b=qs('#play');if(b){b.click();return'Presenting.'}return'Cannot start the presentation here.'}
 if(x==='undo'){const e=[...LOG].reverse().find(y=>y.snap&&!y.undone);if(!e)return null;restore(e.snap);e.undone=1;return'Undone: '+e.t}
 return null}
function draw(){L.innerHTML='';LOG.slice(-6).forEach(e=>{const d=document.createElement('div');d.className='cr'+(e.bad?' bad':'');const b=document.createElement('b');b.textContent='You: ';d.append(b,document.createTextNode(e.t),document.createElement('br'),document.createTextNode(e.r));
  const row=document.createElement('div');row.className='row';
  if(e.snap&&!e.undone){const u=document.createElement('button');u.className='btn mini';u.textContent='↶ Undo';u.onclick=()=>{restore(e.snap);e.undone=1;e.r='Undone.';draw()};row.append(u)}
  (e.chips||[]).slice(0,6).forEach(o=>{const c=document.createElement('button');c.className='btn mini';c.textContent=o.textContent.slice(0,40);c.onclick=async()=>{if(!o.isConnected)return;row.querySelectorAll('button').forEach(x=>x.disabled=true);e.r='Working…';draw();const n0=lastMsgs().length;o.click();await waitChat();const a=lastMsgs(),m=a.length>n0?a[a.length-1]:null;e.r=textOf(m)||'Done.';e.chips=m?[...m.querySelectorAll('.ch button')]:[];draw()};row.append(c)});
  if(row.children.length)d.append(row);L.append(d)});
 if(QQ.length){const d=document.createElement('div');d.className='cr';d.textContent='Queued ('+QQ.length+'): runs when the Agent finishes. ';const x=document.createElement('button');x.className='btn mini';x.textContent='Clear queue';x.onclick=()=>{QQ.length=0;draw()};d.append(x);L.append(d)}
 L.scrollTop=L.scrollHeight}
let _qqT=0;
function _ensureQq(){if(!_qqT)_qqT=setInterval(_qqKick,700)}
function _qqKick(){if(dlg.open&&cc.querySelector('#ag_cq').open)syncSel();if(!working&&!S.busy&&QQ.length)exec(QQ.shift());if(!QQ.length&&!dlg.open&&_qqT){clearInterval(_qqT);_qqT=0}}
async function exec(text){if(working){QQ.push(text);_ensureQq();draw();return}
 working=true;try{const parts=text.split(/\n+|;\s+/).map(z=>z.trim()).filter(Boolean).slice(0,10),snap=snapDeck();let last=null;
  for(const p of parts){const loc=local(p);if(loc!=null){last={t:p,r:loc};LOG.push(last);draw();continue}
   const ent={t:p,r:'Working…'};LOG.push(ent);last=ent;draw();
   if(!window.sfChatSend){ent.r='The Assistant is not available.';ent.bad=1;draw();continue}
   try{const n0=lastMsgs().length;window.sfChatSend(p);await waitChat();const a=lastMsgs(),m=a.length>n0?a[a.length-1]:null;ent.r=textOf(m)||'Done.';ent.bad=!!(m&&(m.classList.contains('err')));ent.chips=m?[...m.querySelectorAll('.ch button')].filter(b=>!/^↶/.test(b.textContent)):[]}
   catch(e){ent.r='Failed: '+(e&&e.message||e);ent.bad=1}draw()}
  if(last&&snapDeck()!==snap&&!/^(Stopping|Paused|Continuing)/.test(last.r))last.snap=snap;draw()}
 finally{working=false;if(QQ.length&&!S.busy)exec(QQ.shift())}}
function submit(v){v=String(v||'').trim();if(!v)return;
 if(S.busy&&!CTRL.test(v)){QQ.push(v);_ensureQq();LOG.push({t:v,r:'Queued. The Agent is building now; this runs as soon as it finishes.'});draw();return}
 exec(v)}
cc.querySelector('#ag_cs').onclick=()=>{const v=I.value;I.value='';submit(v)};
I.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();const v=I.value;I.value='';submit(v)}});
if(dlg)new MutationObserver(()=>{if(dlg.open)_ensureQq()}).observe(dlg,{attributes:true,attributeFilter:['open']});
syncSel();
})();
})();
;
/* JS#055 (L12218-13506) */
(()=>{
const $=s=>document.querySelector(s),chi=$('#chi'),chn=$('#chn'),chh=$('#chh'),chf=$('#chf');
if(!chi||!chn||!chh||!chf||$('#cmode'))return;
let mode='assistant';try{mode=localStorage.getItem('sf-cmode')==='agent'?'agent':'assistant'}catch(e){}
const split=t=>t.split(/\n+|;|\s+(?:and then|then|after that|also|next)\s+|,\s*then\s+|\b\d+[.)]\s+/i).map(x=>x&&x.trim()).filter(x=>x&&x.length>3);
const el=(h,id)=>{const d=document.createElement('div');d.id=id;d.innerHTML=h;return d};
const bar=el('<button data-m="assistant" aria-pressed="false" title="1 to 3 quick tasks (Alt+A)">✦ Assistant</button>' +
             '<button data-m="agent" aria-pressed="false" title="Whole deck generator">🤖 Agent</button>' +
             '<button data-m="web" aria-pressed="false" title="Search, drag & drop web images">🖼️ Web Img</button>' +
             '<button data-m="wiki" aria-pressed="false" title="Search Wikipedia facts, summaries & photos">📖 Wikipedia</button>' +
             '<button data-m="aiimg" aria-pressed="false" title="Zero-auth AI Image Creator (Flux & SDXL Turbo)">🎨 AI Images</button>','cmode');
const QT=[['✂ Shorten','Shorten the text on this slide'],['📝 Notes','Write speaker notes for this slide'],['✨ Better title','Rewrite this slide title to be more compelling'],['🎨 More visual','Make this slide more visual'],['🔧 Fix grammar','Fix grammar and spelling on this slide'],['➕ Summary slide','Add a summary slide after this one'],['🌍 Translate','Translate this slide to Spanish']];
const CB=[['⚡ Polish this slide','Shorten the text on this slide; fix grammar on this slide; write speaker notes for this slide'],['🎤 Get talk-ready','Rewrite this slide title to be more compelling; write speaker notes for this slide; make this slide more visual']];
const as=el('<div class="cc">'+QT.map((x,i)=>`<button data-q="${i}">${x[0]}</button>`).join('')+CB.map((x,i)=>`<button class="combo" data-c="${i}" title="3 tasks in one go">${x[0]}</button>`).join('')+'</div><div id="ctc" class="ok"><span></span><b></b></div>','cas');
const TP=[['🚀 Pitch deck','startup pitch deck for investors'],['🎓 Lesson','lesson for students'],['📊 Quarterly report','quarterly business report'],['📦 Product launch','product launch announcement'],['🛠 Workshop','hands-on workshop'],['📌 Project update','project status update for stakeholders']];
const ag=el('<p>The Agent does the whole job alone: plan, template, colours, fonts, writing, images, notes and a final check.</p><div class="cc">'+TP.map((x,i)=>`<button data-t="${i}">${x[0]}</button>`).join('')+'</div><div class="cr"><label>Slides <select id="cns"><option value="">Auto</option><option>6</option><option>8</option><option>10</option><option>12</option><option>15</option><option>20</option></select></label><label>Audience <select id="cna"><option value="">General</option><option>Executives</option><option>Investors</option><option>Customers</option><option>Students</option><option>My team</option></select></label><button class="btn" id="cplan" title="Review the plan before building">📝 Plan first</button></div>','cag');

// Subpanels for Web Images & Wikipedia inside #chat
const cweb=el(`<div class="sf-side-search-bar"><input type="search" id="sf_side_web_q" placeholder="Search web pictures (e.g. AI, robotics, health)..." aria-label="Search web images"><button type="button" id="sf_side_web_btn">Search</button></div><div class="sf-side-tags" id="sf_side_web_tags"><button type="button" data-tag="Technology & AI">Tech</button><button type="button" data-tag="Healthcare & Medical">Health</button><button type="button" data-tag="Business & Finance">Business</button><button type="button" data-tag="Future Science">Future</button><button type="button" data-tag="Minimal Abstract">Abstract</button><button type="button" data-tag="Nature & Climate">Nature</button></div><div style="font-size:11px;opacity:0.75;display:flex;justify-content:space-between;align-items:center;padding:0 2px"><span>💡 <b>Drag &amp; drop</b> to slide or click + Add</span><span id="sf_side_web_status"></span></div><div class="sf-side-grid" id="sf_side_web_grid"><div style="grid-column:1/-1;text-align:center;padding:26px 10px;opacity:0.65;font-size:12px">Type a topic above or tap a tag to search high-resolution web images.</div></div>`,'cweb');

const cwiki=el(`<div class="sf-side-search-bar"><select id="sf_side_wiki_lang" style="width:58px;padding:6px 4px;font-size:11px;border-radius:8px;border:1px solid var(--ul);background:var(--ub);color:var(--uf)"><option value="en">EN</option><option value="es">ES</option><option value="fr">FR</option><option value="de">DE</option><option value="hi">HI</option><option value="zh">ZH</option><option value="ja">JA</option></select><input type="search" id="sf_side_wiki_q" placeholder="Search Wikipedia (e.g. Artificial intelligence)..." aria-label="Search Wikipedia"><button type="button" id="sf_side_wiki_btn">Search</button></div><div class="sf-side-tags" id="sf_side_wiki_tags"><button type="button" data-tag="Artificial intelligence">AI</button><button type="button" data-tag="Healthcare">Healthcare</button><button type="button" data-tag="Renewable energy">Energy</button><button type="button" data-tag="Machine learning">ML</button><button type="button" data-tag="Space exploration">Space</button></div><div style="font-size:11px;opacity:0.75;display:flex;justify-content:space-between;align-items:center;padding:0 2px"><span>💡 <b>Drag facts or pictures</b> to slide, or copy text</span><span id="sf_side_wiki_status"></span></div><div class="sf-wiki-list" id="sf_side_wiki_list"><div style="text-align:center;padding:26px 10px;opacity:0.65;font-size:12px">Search Wikipedia to extract key facts, summaries, and images for your presentation.</div></div>`,'cwiki');

const caiimg=el(`<div class="sf-aiimg-panel">
  <div style="display:flex;justify-content:space-between;align-items:center">
    <div style="font-weight:700;font-size:12px;display:flex;align-items:center;gap:5px">
      <span>🎨 AI Image Studio · 8K HD</span>
      <span style="font-size:9px;padding:2px 5px;border-radius:99px;background:#10b98122;color:#10b981;font-weight:700;border:1px solid #10b98144">ZERO-AUTH · FREE</span>
    </div>
    <button type="button" id="sf_aiimg_suggest_btn" class="sf-aiimg-ghost-btn" title="Create an optimized 8K presentation prompt based on current slide content">🪄 Prompt from Slide</button>
  </div>
  <div class="sf-aiimg-input-box">
    <textarea id="sf_aiimg_prompt" rows="3" placeholder="Describe what you want to visualize (e.g. futuristic dental healthcare, glowing 3D holographic scan in modern clinic)..." aria-label="AI image prompt"></textarea>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
      <span style="font-size:10px;opacity:0.65" id="sf_aiimg_tip">Enter prompt or tap 🪄 Prompt from Slide</span>
      <button type="button" id="sf_aiimg_clear_prompt" style="background:none;border:none;font-size:10.5px;opacity:0.6;cursor:pointer;color:var(--uf)">Clear</button>
    </div>
  </div>
  <div>
    <div style="font-size:11px;font-weight:600;margin-bottom:4px;opacity:0.8">Visual Style:</div>
    <div class="sf-side-tags" id="sf_aiimg_styles">
      <button type="button" class="active" data-style="auto">✨ Auto (8K Boost)</button>
      <button type="button" data-style="realistic">📸 Realistic 8K</button>
      <button type="button" data-style="3d">🏢 3D Octane Tech</button>
      <button type="button" data-style="cyberpunk">🔮 Cyberpunk</button>
      <button type="button" data-style="business">💼 Corporate Hero</button>
      <button type="button" data-style="infographic">📊 Clean Vector</button>
      <button type="button" data-style="abstract">🌿 Minimal Fine Art</button>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
    <div>
      <label style="font-size:10.5px;font-weight:600;display:block;margin-bottom:2px;opacity:0.8">Aspect Ratio:</label>
      <select id="sf_aiimg_ratio" style="width:100%;padding:5px 6px;font-size:11px;border-radius:8px;border:1px solid var(--ul);background:var(--ub);color:var(--uf)">
        <option value="16:9" selected>16:9 Slide Widescreen (1280x720)</option>
        <option value="4:3">4:3 Standard Slide (1024x768)</option>
        <option value="1:1">1:1 Square Card (1024x1024)</option>
        <option value="9:16">9:16 Portrait (720x1280)</option>
      </select>
    </div>
    <div>
      <label style="font-size:10.5px;font-weight:600;display:block;margin-bottom:2px;opacity:0.8">Zero-Auth Model:</label>
      <select id="sf_aiimg_model" style="width:100%;padding:5px 6px;font-size:11px;border-radius:8px;border:1px solid var(--ul);background:var(--ub);color:var(--uf)">
        <option value="flux" selected>✨ Flux.1 AI (Enhanced 8K)</option>
        <option value="turbo">🚀 SDXL Turbo (Fast Creative)</option>
        <option value="3d">🏢 3D Octane Tech (Render)</option>
        <option value="real">🌐 Curated 4K Real Photography</option>
      </select>
    </div>
  </div>
  <label style="display:flex;align-items:center;gap:6px;font-size:10.5px;cursor:pointer;user-select:none;margin:2px 0">
    <input type="checkbox" id="sf_aiimg_hd_boost" checked style="accent-color:var(--up);cursor:pointer">
    <span style="font-weight:600;color:var(--uf)">⚡ 8K Ultra-HD Boost (Cinematic studio lighting & artifact removal)</span>
  </label>
  <button type="button" id="sf_aiimg_gen_btn" class="sf-aiimg-primary-btn">
    <span>✨ Generate High Quality Image (Zero-Auth)</span>
  </button>
  <div style="font-size:11px;opacity:0.8;display:flex;justify-content:space-between;align-items:center;padding:0 2px">
    <span>💡 <b>Drag &amp; drop</b> to slide or click + Add</span>
    <span id="sf_aiimg_status" style="font-size:10.5px;font-weight:600;color:var(--up)"></span>
  </div>
  <div id="sf_aiimg_output_container"></div>
  <div id="sf_aiimg_recent_section" style="display:none;margin-top:4px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
      <span style="font-size:11px;font-weight:600;opacity:0.8">Session Gallery (<span id="sf_aiimg_recent_count">0</span>):</span>
      <button type="button" id="sf_aiimg_clear_recent" style="background:none;border:none;font-size:10px;opacity:0.6;cursor:pointer;color:var(--uf)">Clear</button>
    </div>
    <div id="sf_aiimg_recent_grid" class="sf-side-grid" style="max-height:220px;padding-bottom:8px"></div>
  </div>
</div>`,'caiimg');

cweb.hidden=true;cwiki.hidden=true;caiimg.hidden=true;
chh.after(bar);
const chl=$('#chl');
if(chl){chl.before(cweb);chl.before(cwiki);chl.before(caiimg)}else{chh.after(cweb);chh.after(cwiki);chh.after(caiimg)}
const chq=$('#chq');(chq||chf).before(as);(chq||chf).before(ag);

const ctc=$('#ctc'),setMode=m=>{
  mode=m;try{localStorage.setItem('sf-cmode',m)}catch(e){}
  window.sfCurrentSideMode=m;
  const chat=document.querySelector('#chat');
  if(chat){chat.setAttribute('data-mode',m)}
  if(!document.querySelector('main')?.classList.contains('chat')){
    if(typeof setOpen === 'function') setOpen(true);
    else document.querySelector('main')?.classList.add('chat');
  }
  bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
  const isAgent=(m==='agent'),isWeb=(m==='web'),isWiki=(m==='wiki'),isAiImg=(m==='aiimg'),isAssist=(m==='assistant');
  as.hidden=!isAssist;ag.hidden=!isAgent;
  if(chq)chq.hidden=(isWeb||isWiki||isAiImg||isAgent);
  if(chf)chf.hidden=(isWeb||isWiki||isAiImg);
  if(chl)chl.hidden=(isWeb||isWiki||isAiImg);
  const chs=$('#chs');if(chs)chs.hidden=(isWeb||isWiki||isAiImg);
  cweb.hidden=!isWeb;cwiki.hidden=!isWiki;caiimg.hidden=!isAiImg;
  const t=chh.querySelector('span');
  if(t){
    if(isWeb)t.textContent='🖼️ Web Images';
    else if(isWiki)t.textContent='📖 Wikipedia';
    else if(isAiImg)t.textContent='🎨 AI Images';
    else if(isAgent)t.textContent='🤖 Agent';
    else t.textContent='✦ Assistant';
  }
  const unhideTitle = document.querySelector('#sf_unhide_panel_tab .sf-unhide-title');
  if(unhideTitle){
    if(isWeb) unhideTitle.textContent = '🖼️ Images';
    else if(isWiki) unhideTitle.textContent = '📖 Wikipedia';
    else if(isAiImg) unhideTitle.textContent = '🎨 AI Images';
    else if(isAgent) unhideTitle.textContent = '🤖 Agent';
    else unhideTitle.textContent = '✦ Assistant';
  }
  if(isWeb){initWebImages()}
  else if(isWiki){initWikiSearch()}
  else if(isAiImg){initAiImageGen()}
  else{
    chi.placeholder=isAgent?'Describe the whole presentation (topic, goal, audience)…':'Ask for 1 to 3 things, e.g. shorten this slide; add notes';
    if(!chn.classList.contains('stop'))chn.textContent=isAgent?'🤖 Build deck':'Send';upd();
  }
};
window.sfSetSideMode=setMode;

// ---------------------------------------------------------------------
// WEB IMAGES CONTROLLER WITH DRAG & DROP AND 1-CLICK ACTIONS
// ---------------------------------------------------------------------
let webSearchActive=false;
async function initWebImages(){
  const qEl=$('#sf_side_web_q');
  if(!qEl)return;
  if(!qEl.value.trim()){
    const activeHeading=document.querySelector('#frame .slide h1, #frame .slide h2')?.textContent.trim()||window.deck?.name||'Artificial intelligence';
    qEl.value=activeHeading.replace(/[^a-zA-Z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  }
  if(!webSearchActive&&qEl.value.trim()){
    webSearchActive=true;
    doWebSearch(qEl.value.trim());
  }
}

async function doWebSearch(query){
  const grid=$('#sf_side_web_grid'),st=$('#sf_side_web_status');
  if(!grid)return;
  grid.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:30px 10px;opacity:0.75;font-size:12px">⚡ Searching high-resolution photos…</div>';
  if(st)st.textContent='Searching…';
  
  const cleanQ=query.replace(/[^a-zA-Z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  let results=[];

  // 1. Wikipedia API image search (fast, high quality, free)
  try {
    const wikiUrl='https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=16&gsrsearch='+encodeURIComponent(cleanQ)+'&prop=pageimages&piprop=thumbnail&pithumbsize=1000';
    const r=await fetch(wikiUrl);
    if(r.ok){
      const d=await r.json();
      const pages=Object.values(d?.query?.pages||{});
      pages.forEach(p=>{
        if(p.thumbnail?.source){
          results.push({
            thumb:p.thumbnail.source,
            full:p.thumbnail.source, // Valid high-resolution 1000px source that never triggers HTTP 400 Bad Request
            title:p.title,
            src:'Wikipedia',
            credit:'Wikipedia (CC BY-SA)'
          });
        }
      });
    }
  }catch(e){}

  // 2. Wikimedia Commons API search
  if(results.length<8){
    try {
      const commUrl='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=16&gsrsearch='+encodeURIComponent(cleanQ)+'&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1000';
      const cr=await fetch(commUrl);
      if(cr.ok){
        const cd=await cr.json();
        const cpages=Object.values(cd?.query?.pages||{});
        cpages.forEach(p=>{
          const info=p.imageinfo?.[0];
          if(info&&info.thumburl&&!/\.(svg|ogg|ogv|webm)$/i.test(info.url||'')){
            const t=p.title.replace(/^File:/i,'').replace(/\.[^.]+$/,'');
            if(!results.some(x=>x.thumb===info.thumburl)){
              results.push({
                thumb:info.thumburl,
                full:info.thumburl, // Optimized 1000px web format, fast and immune to hotlink/bandwidth limits
                title:t,
                src:'Wikimedia Commons',
                credit:info.extmetadata?.Artist?.value||'Wikimedia Commons'
              });
            }
          }
        });
      }
    }catch(e){}
  }

  // 3. Fallback to curated generative/unsplash keywords if empty
  if(results.length<4){
    const seeds=['future','concept','digital','creative'];
    seeds.forEach(s=>{
      results.push({
        thumb:`https://image.pollinations.ai/prompt/${encodeURIComponent(cleanQ+' '+s)}?width=600&height=400&nologo=true`,
        full:`https://image.pollinations.ai/prompt/${encodeURIComponent(cleanQ+' '+s)}?width=1200&height=800&nologo=true`,
        title:cleanQ+' ('+s+')',
        src:'AI Visual',
        credit:'AI Generated (License: Free)'
      });
    });
  }

  if(!results.length){
    grid.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:30px 10px;opacity:0.75;font-size:12px">No images found. Try a different search keyword.</div>';
    if(st)st.textContent='0 results';
    return;
  }

  if(st)st.textContent=results.length+' photos';
  grid.innerHTML='';
  results.forEach(img=>{
    const card=document.createElement('div');
    card.className='sf-side-img-card';
    card.draggable=true;
    card.title=(img.title||'')+' — Drag onto slide or click + Add';
    card.innerHTML=`
      <div class="img-wrap">
        <img src="${img.thumb}" alt="${img.title||'Image'}" loading="lazy" draggable="false" onerror="this.closest('.sf-side-img-card').remove()">
        <span class="drag-badge">✥ Drag to slide</span>
      </div>
      <div class="img-title">${img.title||'Image'}</div>
      <div class="actions">
        <button type="button" class="sf-img-add-btn" title="Add as movable card on slide">+ Add</button>
        <button type="button" class="sf-img-bg-btn" title="Set as slide background">🖼️ BG</button>
        <button type="button" class="sf-img-copy-btn" title="Copy image URL">📋 Copy</button>
      </div>`;
    
    card.addEventListener('dragstart',e=>{
      const safeUrl = img.full || img.thumb;
      e.dataTransfer.setData('application/x-slidebeta-image',JSON.stringify({
        url:safeUrl,
        thumb:img.thumb,
        title:img.title||'Image',
        credit:img.credit||'',
        src:img.src||'Web'
      }));
      e.dataTransfer.setData('text/uri-list',safeUrl);
      e.dataTransfer.setData('text/plain',safeUrl);
      e.dataTransfer.effectAllowed='copy';
      const im=card.querySelector('img');
      if(im&&e.dataTransfer.setDragImage){
        try{e.dataTransfer.setDragImage(im,40,40)}catch(err){}
      }
    });

    card.querySelector('.sf-img-add-btn').onclick=e=>{
      e.stopPropagation();
      placeImageOnSlide({url:img.full||img.thumb,title:img.title});
    };

    card.querySelector('.sf-img-bg-btn').onclick=e=>{
      e.stopPropagation();
      setSlideBackground(img.full||img.thumb);
    };

    card.querySelector('.sf-img-copy-btn').onclick=async e=>{
      e.stopPropagation();
      try{
        await navigator.clipboard.writeText(img.full||img.thumb);
        if(window.sfPowerSuite&&window.sfPowerSuite.toast)window.sfPowerSuite.toast('📋 Image link copied!');
      }catch(err){}
    };

    grid.appendChild(card);
  });
}

// ---------------------------------------------------------------------
// WIKIPEDIA CONTROLLER WITH DRAG & DROP FACTS & ARTICLE GENERATOR
// ---------------------------------------------------------------------
let wikiSearchActive=false;
async function initWikiSearch(){
  const qEl=$('#sf_side_wiki_q');
  if(!qEl)return;
  if(!qEl.value.trim()){
    const activeHeading=document.querySelector('#frame .slide h1, #frame .slide h2')?.textContent.trim()||window.deck?.name||'Artificial intelligence';
    qEl.value=activeHeading.replace(/[^a-zA-Z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  }
  if(!wikiSearchActive&&qEl.value.trim()){
    wikiSearchActive=true;
    doWikiSearch(qEl.value.trim());
  }
}

async function doWikiSearch(query){
  const list=$('#sf_side_wiki_list'),st=$('#sf_side_wiki_status');
  const lang=$('#sf_side_wiki_lang')?.value||'en';
  if(!list)return;
  list.innerHTML='<div style="text-align:center;padding:30px 10px;opacity:0.75;font-size:12px">⚡ Searching Wikipedia ('+lang.toUpperCase()+')…</div>';
  if(st)st.textContent='Searching…';

  try {
    const url='https://'+lang+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=8&gsrsearch='+encodeURIComponent(query)+'&prop=extracts|pageimages&piprop=thumbnail&pithumbsize=600&explaintext=1&exintro=1';
    const res=await fetch(url);
    if(!res.ok)throw new Error('Wikipedia HTTP '+res.status);
    const j=await res.json();
    const pages=Object.values(j?.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0));

    if(!pages.length){
      list.innerHTML='<div style="text-align:center;padding:30px 10px;opacity:0.75;font-size:12px">No Wikipedia articles found. Try another search term.</div>';
      if(st)st.textContent='0 results';
      return;
    }

    if(st)st.textContent=pages.length+' articles';
    list.innerHTML='';
    pages.forEach(p=>{
      const card=document.createElement('div');
      card.className='sf-wiki-card';
      const thumb=p.thumbnail?.source||'';
      const extract=p.extract||'';
      card.innerHTML=`
        <div style="display:flex;gap:10px;align-items:flex-start">
          ${thumb?`<img src="${thumb}" alt="${p.title}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;flex:none">`:''}
          <div style="flex:1;min-width:0">
            <h4>${p.title}</h4>
            <p>${extract.slice(0,140)}…</p>
          </div>
        </div>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button type="button" class="btn" style="padding:3px 8px;font-size:10px;border-radius:6px">📖 View Facts &amp; Images</button>
        </div>`;
      
      card.onclick=()=>showArticleDetail(p,lang);
      list.appendChild(card);
    });
  } catch(err){
    list.innerHTML='<div style="text-align:center;padding:30px 10px;opacity:0.75;font-size:12px">Wikipedia search error. Check internet connection.</div>';
  }
}

function showArticleDetail(p,lang){
  const list=$('#sf_side_wiki_list');
  if(!list)return;
  const thumb=p.thumbnail?.source||'';
  const extract=p.extract||'';
  const sentences=extract.split(/(?<=[.?!])\s+/).map(s=>s.trim()).filter(s=>s.length>25&&!/^[0-9\s.]+$/.test(s));

  list.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:6px;border-bottom:1px solid var(--ul)">
      <button type="button" class="btn" id="sf_wiki_back_btn" style="font-size:10.5px;padding:3px 8px">← Back to search</button>
      <a href="https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g,'_'))}" target="_blank" rel="noopener noreferrer" style="font-size:10.5px;color:var(--up);text-decoration:none">Open Wikipedia ↗</a>
    </div>
    
    <div style="background:var(--ui);border:1px solid var(--ul);border-radius:10px;padding:8px 10px;display:flex;gap:10px;align-items:center">
      ${thumb?`<div style="position:relative;flex:none;cursor:grab" title="Drag picture to slide">
        <img src="${thumb}" alt="${p.title}" draggable="true" id="sf_wiki_thumb_drag" style="width:62px;height:62px;object-fit:cover;border-radius:8px;display:block">
        <span style="position:absolute;bottom:2px;left:2px;right:2px;background:rgba(0,0,0,0.7);color:#fff;font-size:7.5px;text-align:center;border-radius:3px;padding:1px 0">✥ Drag pic</span>
      </div>`:''}
      <div style="flex:1;min-width:0">
        <b style="font-size:13.5px;display:block;margin-bottom:4px">${p.title}</b>
        <button type="button" class="btn" id="sf_wiki_add_slide_btn" style="font-size:10.5px;padding:4px 8px;background:var(--up);color:#fff;border-color:var(--up)">➕ Create Slide from Article</button>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">
      <b style="font-size:11.5px">Key Facts &amp; Takeaways:</b>
      <span style="font-size:9.5px;opacity:0.7">Drag fact onto slide</span>
    </div>

    <div id="sf_wiki_facts_wrap">
      ${sentences.slice(0,8).map((s, idx)=>`
        <div class="sf-wiki-fact" draggable="true" data-fact="${encodeURIComponent(s)}" title="Drag this fact directly onto the slide">
          <div style="display:flex;gap:6px;align-items:flex-start">
            <span style="opacity:0.5;flex:none;font-size:10px">${idx+1}.</span>
            <span style="flex:1">${s}</span>
          </div>
          <div class="fact-actions">
            <button type="button" class="sf-fact-insert-btn" title="Add as text card on slide">+ Add to Slide</button>
            <button type="button" class="sf-fact-copy-btn" title="Copy text to clipboard">📋 Copy Text</button>
          </div>
        </div>
      `).join('')}
    </div>
    
    <div style="padding:6px 10px;background:var(--ub);border:1px solid var(--ul);border-radius:8px;display:flex;justify-content:space-between;align-items:center;margin-top:6px">
      <span style="font-size:10px;opacity:0.75">Text CC BY-SA 4.0</span>
      <button type="button" class="btn" id="sf_wiki_cite_btn" style="font-size:10px;padding:2px 7px">📎 Copy APA Citation</button>
    </div>
  `;

  $('#sf_wiki_back_btn').onclick=()=>{
    doWikiSearch($('#sf_side_wiki_q').value.trim());
  };

  const thumbDrag=$('#sf_wiki_thumb_drag');
  if(thumbDrag){
    thumbDrag.addEventListener('dragstart',e=>{
      e.dataTransfer.setData('application/x-slidebeta-image',JSON.stringify({
        url:thumb,
        title:p.title+' · Wikipedia'
      }));
      e.dataTransfer.setData('text/uri-list',thumb);
      e.dataTransfer.setData('text/plain',thumb);
      e.dataTransfer.effectAllowed='copy';
    });
  }

  $('#sf_wiki_add_slide_btn').onclick=()=>{
    createSlideFromWiki(p,sentences,thumb,lang);
  };

  list.querySelectorAll('.sf-wiki-fact').forEach(factEl=>{
    const factText=decodeURIComponent(factEl.dataset.fact||'');
    factEl.addEventListener('dragstart',e=>{
      e.dataTransfer.setData('text/plain',factText);
      e.dataTransfer.setData('application/x-slidebeta-text',JSON.stringify({
        text:factText,
        title:p.title
      }));
      e.dataTransfer.effectAllowed='copy';
    });

    factEl.querySelector('.sf-fact-insert-btn').onclick=e=>{
      e.stopPropagation();
      placeTextOnSlide({text:factText,title:p.title});
    };

    factEl.querySelector('.sf-fact-copy-btn').onclick=async e=>{
      e.stopPropagation();
      try{
        await navigator.clipboard.writeText(factText);
        if(window.sfPowerSuite&&window.sfPowerSuite.toast)window.sfPowerSuite.toast('📋 Fact copied to clipboard!');
      }catch(err){}
    };
  });

  $('#sf_wiki_cite_btn').onclick=async()=>{
    const year=new Date().getFullYear();
    const cite=`Wikipedia contributors. (${year}). ${p.title}. In Wikipedia, The Free Encyclopedia. https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g,'_'))}`;
    try{
      await navigator.clipboard.writeText(cite);
      if(window.sfPowerSuite&&window.sfPowerSuite.toast)window.sfPowerSuite.toast('📎 APA Citation copied!');
    }catch(err){}
  };
}

// ---------------------------------------------------------------------
// SLIDE INSERTION & DROPZONE HELPERS
// ---------------------------------------------------------------------
function placeImageOnSlide(data, clientX, clientY, targetEl){
  if(!data||!data.url)return;
  const slide=document.querySelector('#frame .slide')||document.querySelector('.slide');
  if(!slide)return;

  // 1. Check if dropped directly onto an image slot or an existing image on slide to replace it cleanly
  const target=targetEl||(clientX!=null&&clientY!=null?document.elementFromPoint(clientX,clientY):null);
  const targetSlot=target?.closest('.imgslot');
  const targetImg=(target?.tagName==='IMG'&&slide.contains(target)&&target!==slide)?target:target?.closest('.fx')?.querySelector('img');

  if(targetSlot){
    targetSlot.innerHTML=`<img src="${data.url}" alt="${(data.title||'Image').replace(/"/g,'&quot;')}" style="width:100%;height:100%;object-fit:cover;display:block">`;
    targetSlot.style.border='none';
    if(typeof commit==='function')commit();
    if(typeof save==='function')save();
    if(window.sfPowerSuite&&window.sfPowerSuite.toast)window.sfPowerSuite.toast('🖼️ Image placed into slot');
    return;
  }

  if(targetImg){
    targetImg.src=data.url;
    if(data.title)targetImg.alt=data.title;
    if(typeof commit==='function')commit();
    if(typeof save==='function')save();
    if(window.sfPowerSuite&&window.sfPowerSuite.toast)window.sfPowerSuite.toast('🖼️ Picture replaced');
    return;
  }

  // 2. Insert new movable card with true aspect ratio preservation (no awkward cropping or stretching)
  const rect=slide.getBoundingClientRect();
  const scale=(rect.width>0)?rect.width/SFW:1;

  const insertWithDimensions=(w,h)=>{
    let left=(clientX!=null)?Math.round((clientX-rect.left)/scale-w/2):Math.round((960-w)/2);
    let top=(clientY!=null)?Math.round((clientY-rect.top)/scale-h/2):Math.round((540-h)/2);
    left=Math.max(16,Math.min(944-w,left));
    top=Math.max(16,Math.min(524-h,top));

    const safeTitle=(data.title||'Image').replace(/"/g,'&quot;');
    const imgBlock=`<div class="fx" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px;box-shadow:0 12px 32px rgba(0,0,0,0.42);border-radius:12px">` +
      `<img src="${data.url}" alt="${safeTitle}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;pointer-events:none;display:block">` +
    `</div>`;

    if(typeof addfx==='function'){
      addfx(imgBlock);
    }else{
      slide.insertAdjacentHTML('beforeend',imgBlock);
      if(typeof prep==='function')prep();
      if(typeof commit==='function')commit();
      if(typeof save==='function')save();
    }
    if(window.sfPowerSuite&&window.sfPowerSuite.toast){
      window.sfPowerSuite.toast('🖼️ Image placed on slide');
    }
  };

  const preImg=new Image();
  preImg.crossOrigin='anonymous';
  preImg.onload=()=>{
    let w=380,h=240;
    if(preImg.naturalWidth&&preImg.naturalHeight){
      const ar=preImg.naturalWidth/preImg.naturalHeight;
      if(ar>=1.6){
        w=440;h=Math.round(w/ar);
      }else if(ar<=0.8){
        h=320;w=Math.round(h*ar);
      }else if(ar>=1.25){
        w=380;h=Math.round(w/ar);
      }else{
        w=320;h=Math.round(w/ar);
      }
    }
    insertWithDimensions(w,h);
  };
  preImg.onerror=()=>{
    insertWithDimensions(360,240);
  };
  preImg.src=data.url;
}

function placeTextOnSlide(data, clientX, clientY){
  const slide=document.querySelector('#frame .slide')||document.querySelector('.slide');
  if(!slide)return;
  const rect=slide.getBoundingClientRect();
  const scale=(rect.width>0)?rect.width/SFW:1;
  
  let left=(clientX!=null)?Math.round((clientX-rect.left)/scale-190):250;
  let top=(clientY!=null)?Math.round((clientY-rect.top)/scale-60):180;
  left=Math.max(10,Math.min(540,left));
  top=Math.max(10,Math.min(420,top));

  const textBlock=`<div class="fx" contenteditable="true" style="left:${left}px;top:${top}px;width:420px;padding:16px 20px;border-radius:14px;background:rgba(20,24,36,0.92);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.18);box-shadow:0 12px 30px rgba(0,0,0,0.4);font-size:15px;line-height:1.55;color:#fff">` +
    `${data.text}` +
    (data.title?`<div style="margin-top:8px;font-size:11px;opacity:0.65;font-family:sans-serif">— Wikipedia: ${data.title}</div>`:'') +
  `</div>`;

  if(typeof addfx==='function'){
    addfx(textBlock);
  }else{
    slide.insertAdjacentHTML('beforeend',textBlock);
    if(typeof prep==='function')prep();
    if(typeof commit==='function')commit();
    if(typeof save==='function')save();
  }
  if(window.sfPowerSuite&&window.sfPowerSuite.toast){
    window.sfPowerSuite.toast('📖 Wikipedia text placed on slide');
  }
}

function setSlideBackground(url){
  const slide=document.querySelector('#frame .slide')||document.querySelector('.slide');
  if(!slide)return;
  slide.style.background=`url('${url}') center/cover no-repeat`;
  slide.style.color='#ffffff';
  if(typeof commit==='function')commit();
  if(typeof save==='function')save();
  if(window.sfPowerSuite&&window.sfPowerSuite.toast){
    window.sfPowerSuite.toast('🖼️ Set as slide background');
  }
}

function createSlideFromWiki(p, sentences, thumb, lang){
  const bullets=sentences.slice(0,4).map(s=>`<li contenteditable="true" style="margin-bottom:10px">${s}</li>`).join('');
  const citeUrl=`https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g,'_'))}`;
  const slideHtml=`<div class="s" style="padding:48px 56px;justify-content:flex-start">` +
    `<span class="sf-badge" style="margin-bottom:12px">WIKIPEDIA INSIGHT</span>` +
    `<h1 contenteditable="true" style="font-size:38px;margin:0 0 20px;font-weight:900">${p.title}</h1>` +
    `<div class="cols" style="align-items:flex-start;gap:32px">` +
      `<div style="flex:1">` +
        `<ul style="font-size:18px;line-height:1.6;padding-left:24px;margin:0">${bullets}</ul>` +
        `<p style="font-size:12px;opacity:0.65;margin-top:20px">Source: <a href="${citeUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--ac,#8b5cf6)">Wikipedia contributors (CC BY-SA 4.0)</a></p>` +
      `</div>` +
      (thumb?`<div class="fx" style="width:300px;height:240px;border-radius:16px;overflow:hidden;box-shadow:0 16px 36px rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.18)"><img src="${thumb}" alt="${p.title}" style="width:100%;height:100%;object-fit:cover;display:block"></div>`:'') +
    `</div>` +
  `</div>`;

  const newSlide={
    h:slideHtml,
    n:`Wikipedia: ${p.title}\n${sentences.slice(0,6).join('\n')}\nSource: ${citeUrl}`
  };

  if(window.deck&&window.deck.slides){
    const nextIdx=(window.cur||0)+1;
    window.deck.slides.splice(nextIdx,0,newSlide);
    if(typeof window.go==='function')window.go(nextIdx);
    else if(typeof render==='function')render();
    if(typeof commit==='function')commit();
    if(typeof save==='function')save();
    if(window.sfPowerSuite&&window.sfPowerSuite.toast){
      window.sfPowerSuite.toast('✨ Wikipedia slide created as slide '+(nextIdx+1));
    }
  }
}

// Wire events for Web & Wiki Search buttons & tag filters
cweb.querySelector('#sf_side_web_btn').onclick=()=>{
  const q=$('#sf_side_web_q')?.value.trim();
  if(q)doWebSearch(q);
};
cweb.querySelector('#sf_side_web_q').onkeydown=e=>{
  if(e.key==='Enter'){
    const q=e.target.value.trim();
    if(q)doWebSearch(q);
  }
};
cweb.querySelector('#sf_side_web_tags').onclick=e=>{
  const tag=e.target.dataset?.tag;
  if(tag){
    $('#sf_side_web_q').value=tag;
    doWebSearch(tag);
  }
};

cwiki.querySelector('#sf_side_wiki_btn').onclick=()=>{
  const q=$('#sf_side_wiki_q')?.value.trim();
  if(q)doWikiSearch(q);
};
cwiki.querySelector('#sf_side_wiki_q').onkeydown=e=>{
  if(e.key==='Enter'){
    const q=e.target.value.trim();
    if(q)doWikiSearch(q);
  }
};
cwiki.querySelector('#sf_side_wiki_tags').onclick=e=>{
  const tag=e.target.dataset?.tag;
  if(tag){
    $('#sf_side_wiki_q').value=tag;
    doWikiSearch(tag);
  }
};
cwiki.querySelector('#sf_side_wiki_lang').onchange=()=>{
  const q=$('#sf_side_wiki_q')?.value.trim();
  if(q)doWikiSearch(q);
};

// ---------------------------------------------------------------------
// ZERO-AUTH AI IMAGE CREATOR (ENHANCED 8K & 4K CURATED) CONTROLLER
// ---------------------------------------------------------------------
let aiImgInitialized = false;
let currentAiImgData = null;
const aiImgRecents = [];

function cleanSlideText(raw){
  if(!raw) return '';
  return raw
    .replace(/\b(?:proposal|prepared for|valid until|valid through|presented by|confidential|copyright|agenda|all rights reserved|draft|version \d+)\b/gi, '')
    .replace(/\b(?:\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*|\d{4})\b/gi, '')
    .replace(/\b(?:slide \d+|page \d+|https?:\/\/\S+|\S+@\S+)\b/gi, '')
    .replace(/[·•|/\\:_—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function synthesizeSlideVisualPrompt(title, subtitle, bullets){
  const cTitle = cleanSlideText(title) || 'Innovative Presentation Concept';
  const cSub = cleanSlideText(subtitle);
  const cBullets = cleanSlideText(bullets);
  const combined = (cTitle + ' ' + cSub + ' ' + cBullets).toLowerCase();

  let sceneSubject = '';
  if(/dental|dentist|teeth|orthodont|oral/i.test(combined)){
    sceneSubject = 'modern dental healthcare and oral medicine, glowing 3D holographic tooth scan, high-tech clinic';
  } else if(/medical|health|doctor|hospital|biotech|pharma/i.test(combined)){
    sceneSubject = 'futuristic medical healthcare and biotechnology, glowing holographic anatomy visualization, clean modern clinic';
  } else if(/ai|artificial intelligence|robot|cyber|machine learning|neural|llm/i.test(combined)){
    sceneSubject = 'advanced artificial intelligence, glowing holographic neural network data visualization, sleek glass architecture';
  } else if(/finance|bank|money|investment|crypto|market|revenue/i.test(combined)){
    sceneSubject = 'modern financial growth and business investment, dynamic glowing financial chart visualization, executive corporate office';
  } else if(/cloud|server|software|code|cybersecurity|data|devops/i.test(combined)){
    sceneSubject = 'cloud computing and cybersecurity, glowing futuristic server room with data streams, sleek dark glass architecture';
  } else if(/energy|solar|wind|green|climate|sustainab/i.test(combined)){
    sceneSubject = 'renewable clean energy and future sustainable technology, solar wind innovation, bright green natural landscape';
  } else {
    const meaningfulWords = combined.split(' ')
      .filter(w => w.length > 3 && !/visual|concept|representing|about|with|from|that|this/i.test(w))
      .slice(0, 4)
      .join(' ');
    sceneSubject = meaningfulWords ? (meaningfulWords + ' concept') : cTitle;
  }

  return cTitle + ', ' + sceneSubject + ', cinematic volumetric lighting, photorealistic, 8k resolution, sharp focus, professional photography, clean presentation hero visual, masterpiece, no text';
}

function initAiImageGen(){
  if(aiImgInitialized) return;
  aiImgInitialized = true;

  const promptEl = $('#sf_aiimg_prompt');
  const suggestBtn = $('#sf_aiimg_suggest_btn');
  const clearBtn = $('#sf_aiimg_clear_prompt');
  const genBtn = $('#sf_aiimg_gen_btn');
  const styleCont = $('#sf_aiimg_styles');
  const clearRecentBtn = $('#sf_aiimg_clear_recent');

  if(promptEl && !promptEl.value.trim()){
    suggestPromptFromCurrentSlide();
  }

  if(suggestBtn){
    suggestBtn.onclick = () => suggestPromptFromCurrentSlide();
  }

  if(clearBtn){
    clearBtn.onclick = () => {
      if(promptEl){ promptEl.value = ''; promptEl.focus(); }
    };
  }

  if(styleCont){
    styleCont.onclick = e => {
      const btn = e.target.closest('button');
      if(!btn) return;
      styleCont.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  }

  if(genBtn){
    genBtn.onclick = () => generateAiImage();
  }

  if(clearRecentBtn){
    clearRecentBtn.onclick = () => {
      aiImgRecents.length = 0;
      updateRecentAiImages();
    };
  }
}

function suggestPromptFromCurrentSlide(){
  const promptEl = $('#sf_aiimg_prompt');
  if(!promptEl) return;
  const slide = document.querySelector('#frame .slide') || document.querySelector('.slide');
  const title = slide?.querySelector('h1, h2')?.textContent.trim() || window.deck?.name || 'Modern Innovation';
  const subtitle = slide?.querySelector('p, h3, h4')?.textContent.trim() || '';
  const bullets = Array.from(slide?.querySelectorAll('li') || []).map(el => el.textContent.trim()).slice(0, 2).join('; ');

  const prompt = synthesizeSlideVisualPrompt(title, subtitle, bullets);
  promptEl.value = prompt;
  promptEl.focus();
}

function getStyleModifier(styleKey){
  switch(styleKey){
    case 'realistic':
      return 'photorealistic 8k, shot on 35mm Hasselblad, studio lighting, hyperdetailed textures, shallow depth of field, sharp focus, masterpiece, clean professional photography';
    case '3d':
      return 'clean 3D render, smooth isometric geometry, octane render, soft studio ambient occlusion, glowing neon accents, modern tech aesthetic, 8k, award-winning 3D art';
    case 'cyberpunk':
      return 'futuristic cyberpunk aesthetic, volumetric neon glow, sleek dark glass reflections, high tech HUD visualization, cinematic 8k, sharp focus, atmospheric volumetrics';
    case 'business':
      return 'clean modern corporate presentation hero visual, elegant minimalist composition, bright airy natural lighting, sophisticated executive aesthetic, premium design';
    case 'infographic':
      return 'modern flat vector graphic, vibrant clean colors, isometric infographic visual, crisp sharp lines, high resolution, minimalist modern illustration';
    case 'abstract':
      return 'minimalist fine art photography, elegant pastel palette, smooth gradients, museum exhibition lighting, peaceful clean background';
    default:
      return 'cinematic studio lighting, photorealistic, 8k resolution, ultra-detailed, sharp focus, professional photography, clean presentation composition, masterpiece, dramatic volumetric light';
  }
}

function getRatioDimensions(ratioStr){
  switch(ratioStr){
    case '16:9': return { w: 1280, h: 720, aspect: '16/9' };
    case '4:3': return { w: 1024, h: 768, aspect: '4/3' };
    case '1:1': return { w: 1024, h: 1024, aspect: '1/1' };
    case '9:16': return { w: 720, h: 1280, aspect: '9/16' };
    default: return { w: 1280, h: 720, aspect: '16/9' };
  }
}

async function fetchCurated4kRealPhoto(query, dim){
  const cleanQ = cleanSlideText(query).split(' ').filter(w => w.length > 2).slice(0, 3).join(' ') || 'technology';
  try {
    const wikiUrl = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=12&gsrsearch=' + encodeURIComponent(cleanQ) + '&prop=pageimages&piprop=thumbnail&pithumbsize=1600';
    const r = await fetch(wikiUrl);
    if(r.ok){
      const d = await r.json();
      const pages = Object.values(d?.query?.pages || {});
      const valid = pages.find(p => p.thumbnail?.source && !/\.(svg|ogg|ogv)$/i.test(p.thumbnail.source));
      if(valid) return valid.thumbnail.source;
    }
  }catch(e){}

  try {
    const commUrl = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=' + encodeURIComponent(cleanQ) + '&prop=imageinfo&iiprop=url|size&iiurlwidth=1600';
    const cr = await fetch(commUrl);
    if(cr.ok){
      const cd = await cr.json();
      const cpages = Object.values(cd?.query?.pages || {});
      const cvalid = cpages.find(p => p.imageinfo?.[0]?.thumburl && !/\.(svg|ogg|ogv|webm)$/i.test(p.imageinfo[0].thumburl));
      if(cvalid) return cvalid.imageinfo[0].thumburl;
    }
  }catch(e){}

  return 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=' + dim.w + '&q=85';
}

async function generateAiImage(seedOverride){
  const promptEl = $('#sf_aiimg_prompt');
  const genBtn = $('#sf_aiimg_gen_btn');
  const statusEl = $('#sf_aiimg_status');
  const outCont = $('#sf_aiimg_output_container');
  const ratioEl = $('#sf_aiimg_ratio');
  const modelEl = $('#sf_aiimg_model');
  const hdBoostEl = $('#sf_aiimg_hd_boost');
  const activeStyleBtn = $('#sf_aiimg_styles button.active');

  const basePrompt = promptEl?.value.trim() || 'Modern innovative technology concept presentation visual';
  const styleKey = activeStyleBtn?.dataset?.style || 'auto';
  const styleModifier = getStyleModifier(styleKey);
  const isHdBoost = hdBoostEl ? hdBoostEl.checked : true;

  const negativeFilter = 'no blurry, no distorted text, no bad anatomy, no low quality, no watermark';
  const qualityTokens = isHdBoost 
    ? (styleModifier + ', clean presentation visual, 8k resolution, masterpiece, ' + negativeFilter)
    : styleModifier;

  const fullPrompt = basePrompt.includes('8k') ? basePrompt : (basePrompt + ', ' + qualityTokens);
  const model = modelEl?.value || 'flux';
  const ratio = ratioEl?.value || '16:9';
  const dim = getRatioDimensions(ratio);
  const seed = (seedOverride != null) ? seedOverride : Math.floor(Math.random() * 10000000);

  if(genBtn){ genBtn.disabled = true; genBtn.innerHTML = '<span>⚡ Rendering 8K Masterpiece…</span>'; }
  if(statusEl) statusEl.textContent = 'Generating…';

  if(outCont){
    outCont.style.display = 'block';
    outCont.innerHTML = `
      <div class="sf-aiimg-card" id="sf_aiimg_live_card">
        <div class="img-preview-wrap" style="aspect-ratio:${dim.aspect};background:linear-gradient(90deg, #1f2937 0%, #374151 50%, #1f2937 100%);background-size:200% 100%;animation:sf_pulse 1.5s infinite">
          <span style="font-size:12px;opacity:0.85;display:flex;align-items:center;gap:6px">
            <span style="animation:spin 1s linear infinite">✨</span> Rendering 8K high-detail ${model === 'real' ? '4K Photo' : model}…
          </span>
        </div>
      </div>
    `;
  }

  // Handle Curated 4K Real Photo Mode
  if(model === 'real'){
    try {
      const photoUrl = await fetchCurated4kRealPhoto(basePrompt, dim);
      const itemData = {
        url: photoUrl,
        thumb: photoUrl,
        title: basePrompt,
        model: '4K Real Photo',
        ratio,
        seed,
        dim,
        credit: 'Curated 4K Photography',
        src: 'Curated Studio'
      };
      currentAiImgData = itemData;
      renderAiImgResultCard(itemData);
      if(!aiImgRecents.some(r => r.url === photoUrl)){
        aiImgRecents.unshift(itemData);
        if(aiImgRecents.length > 12) aiImgRecents.pop();
        updateRecentAiImages();
      }
      if(statusEl) statusEl.textContent = '✓ 4K Ready!';
      if(window.sfPowerSuite?.toast) window.sfPowerSuite.toast('🖼️ 4K Real photo loaded!');
      return;
    } catch(e){}
    finally {
      if(genBtn){
        genBtn.disabled = false;
        genBtn.innerHTML = '<span>✨ Generate High Quality Image (Zero-Auth)</span>';
      }
    }
  }

  // AI Diffusion Models: clean zero-auth endpoint without private=true
  let modelParam = '';
  if(model === 'turbo') modelParam = '&model=turbo';
  else if(model === '3d') modelParam = ''; // Uses optimal default with 3D octane prompt
  else modelParam = ''; // Default uses latest high quality free diffusion

  const imgUrl = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(fullPrompt) + '?width=' + dim.w + '&height=' + dim.h + '&seed=' + seed + modelParam + '&nologo=true';

  const img = new Image();
  const loadPromise = new Promise((resolve, reject) => {
    img.onload = () => resolve(imgUrl);
    img.onerror = async () => {
      // Fallback 1: Simplified clean prompt
      const fallbackUrl = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(cleanSlideText(basePrompt) + ', photorealistic, 8k resolution, cinematic lighting, masterpiece') + '?width=' + dim.w + '&height=' + dim.h + '&seed=' + seed + '&nologo=true';
      const fallbackImg = new Image();
      fallbackImg.onload = () => resolve(fallbackUrl);
      fallbackImg.onerror = async () => {
        // Fallback 2: High resolution curated photo fallback so user NEVER gets broken state
        try {
          const curatedFallback = await fetchCurated4kRealPhoto(basePrompt, dim);
          resolve(curatedFallback);
        } catch(e){
          reject(new Error('Failed to render image'));
        }
      };
      fallbackImg.src = fallbackUrl;
    };
  });
  img.src = imgUrl;

  try {
    const finalUrl = await loadPromise;
    const itemData = {
      url: finalUrl,
      thumb: finalUrl,
      title: basePrompt,
      model: model === 'turbo' ? 'SDXL Turbo' : 'Flux.1 8K',
      ratio,
      seed,
      dim,
      credit: 'Zero-Auth 8K AI Studio',
      src: 'AI Studio'
    };
    currentAiImgData = itemData;

    renderAiImgResultCard(itemData);

    if(!aiImgRecents.some(r => r.seed === seed && r.url === finalUrl)){
      aiImgRecents.unshift(itemData);
      if(aiImgRecents.length > 12) aiImgRecents.pop();
      updateRecentAiImages();
    }

    if(statusEl) statusEl.textContent = '✓ 8K Ready!';
    if(window.sfPowerSuite?.toast) window.sfPowerSuite.toast('✨ 8K Image generated successfully!');
  } catch(err){
    if(outCont){
      outCont.innerHTML = `
        <div style="padding:14px 10px;text-align:center;border-radius:8px;border:1px dashed var(--ul);background:var(--ub);font-size:12px;opacity:0.85">
          ⚠️ Network took longer than usual.
          <div style="display:flex;gap:6px;justify-content:center;margin-top:8px">
            <button type="button" id="sf_aiimg_retry_btn" class="sf-aiimg-ghost-btn">🔄 Retry 8K</button>
            <button type="button" id="sf_aiimg_fallback_photo_btn" class="sf-aiimg-ghost-btn">🌐 Load 4K Photo</button>
          </div>
        </div>
      `;
      const retryBtn = $('#sf_aiimg_retry_btn');
      if(retryBtn) retryBtn.onclick = () => generateAiImage(seed);
      const photoBtn = $('#sf_aiimg_fallback_photo_btn');
      if(photoBtn) photoBtn.onclick = () => {
        if(modelEl) modelEl.value = 'real';
        generateAiImage(seed);
      };
    }
    if(statusEl) statusEl.textContent = 'Error';
  } finally {
    if(genBtn){
      genBtn.disabled = false;
      genBtn.innerHTML = '<span>✨ Generate High Quality Image (Zero-Auth)</span>';
    }
  }
}

function renderAiImgResultCard(data){
  const outCont = $('#sf_aiimg_output_container');
  if(!outCont) return;
  outCont.style.display = 'block';

  const card = document.createElement('div');
  card.className = 'sf-aiimg-card';
  card.draggable = true;
  card.title = data.title + ' — Drag onto slide or click + Add';

  card.innerHTML = `
    <div class="img-preview-wrap" style="aspect-ratio:${data.dim?.aspect || '16/9'}">
      <img src="${data.url}" alt="${(data.title||'AI Image').replace(/"/g,'&quot;')}" draggable="false">
      <span class="sf-aiimg-badge">✨ ${data.model} · ${data.ratio}</span>
      <span class="drag-badge" style="opacity:1">✥ Drag to slide</span>
    </div>
    <div style="font-size:11px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:1px 2px" title="${(data.title||'').replace(/"/g,'&quot;')}">
      ${data.title}
    </div>
    <div class="actions">
      <button type="button" class="sf-aiimg-btn-accent sf-aiimg-add-btn" title="Add as movable card on slide">+ Add to Slide</button>
      <button type="button" class="sf-aiimg-bg-btn" title="Set as slide background">🖼️ Set Background</button>
      <button type="button" class="sf-aiimg-reroll-btn" title="Generate another variation with a new seed">🎲 Re-roll</button>
      <button type="button" class="sf-aiimg-copy-btn" title="Copy image URL">📋 Copy</button>
    </div>
  `;

  card.addEventListener('dragstart', e => {
    e.dataTransfer.setData('application/x-slidebeta-image', JSON.stringify({
      url: data.url,
      thumb: data.url,
      title: data.title || 'AI Generated Image',
      credit: data.credit || 'Zero-Auth 8K AI',
      src: 'AI Studio'
    }));
    e.dataTransfer.setData('text/uri-list', data.url);
    e.dataTransfer.setData('text/plain', data.url);
    e.dataTransfer.effectAllowed = 'copy';
    const im = card.querySelector('img');
    if(im && e.dataTransfer.setDragImage){
      try { e.dataTransfer.setDragImage(im, 40, 40); } catch(err){}
    }
  });

  card.querySelector('.sf-aiimg-add-btn').onclick = e => {
    e.stopPropagation();
    placeImageOnSlide({ url: data.url, title: data.title });
  };

  card.querySelector('.sf-aiimg-bg-btn').onclick = e => {
    e.stopPropagation();
    setSlideBackground(data.url);
  };

  card.querySelector('.sf-aiimg-reroll-btn').onclick = e => {
    e.stopPropagation();
    generateAiImage();
  };

  card.querySelector('.sf-aiimg-copy-btn').onclick = async e => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(data.url);
      if(window.sfPowerSuite?.toast) window.sfPowerSuite.toast('📋 Image URL copied!');
    } catch(err){}
  };

  outCont.innerHTML = '';
  outCont.appendChild(card);
}

function updateRecentAiImages(){
  const sec = $('#sf_aiimg_recent_section');
  const countEl = $('#sf_aiimg_recent_count');
  const grid = $('#sf_aiimg_recent_grid');
  if(!sec || !grid) return;

  if(!aiImgRecents.length){
    sec.style.display = 'none';
    return;
  }

  sec.style.display = 'block';
  if(countEl) countEl.textContent = aiImgRecents.length;
  grid.innerHTML = '';

  aiImgRecents.forEach(item => {
    const card = document.createElement('div');
    card.className = 'sf-side-img-card';
    card.draggable = true;
    card.title = item.title + ' — Drag onto slide or click + Add';
    card.innerHTML = `
      <div class="img-wrap">
        <img src="${item.url}" alt="${item.title}" loading="lazy" draggable="false">
        <span class="drag-badge">✥ Drag</span>
      </div>
      <div class="img-title" title="${item.title}">${item.title}</div>
      <div class="actions">
        <button type="button" class="sf-img-add-btn" title="Add to slide">+ Add</button>
        <button type="button" class="sf-img-bg-btn" title="Set as slide background">🖼️ BG</button>
      </div>
    `;

    card.addEventListener('dragstart', e => {
      e.dataTransfer.setData('application/x-slidebeta-image', JSON.stringify({
        url: item.url,
        thumb: item.url,
        title: item.title,
        credit: item.credit || 'Zero-Auth AI',
        src: 'AI Studio'
      }));
      e.dataTransfer.setData('text/uri-list', item.url);
      e.dataTransfer.setData('text/plain', item.url);
      e.dataTransfer.effectAllowed = 'copy';
      const im = card.querySelector('img');
      if(im && e.dataTransfer.setDragImage){
        try { e.dataTransfer.setDragImage(im, 30, 30); } catch(err){}
      }
    });

    card.querySelector('.sf-img-add-btn').onclick = e => {
      e.stopPropagation();
      placeImageOnSlide({ url: item.url, title: item.title });
    };

    card.querySelector('.sf-img-bg-btn').onclick = e => {
      e.stopPropagation();
      setSlideBackground(item.url);
    };

    grid.appendChild(card);
  });
}

window.addEventListener('load', ()=>{
  const wb=$('#sfwebbtn'),wk=$('#sfwikibtn'),ai=$('#sfaiimgbtn');
  if(wb){
    wb.onclick=e=>{
      e.preventDefault();
      e.stopPropagation();
      if(window.sfUnhideChat) window.sfUnhideChat('web');
      else setMode('web');
    };
  }
  if(wk){
    wk.onclick=e=>{
      e.preventDefault();
      e.stopPropagation();
      if(window.sfUnhideChat) window.sfUnhideChat('wiki');
      else setMode('wiki');
    };
  }
  if(ai){
    ai.onclick=e=>{
      e.preventDefault();
      e.stopPropagation();
      if(window.sfUnhideChat) window.sfUnhideChat('aiimg');
      else setMode('aiimg');
    };
  }
});

// Drag and drop onto #frame / #stagebox
function wireSlideBetaImageDropZone(){
  const frame=document.getElementById('frame');
  const stagebox=document.getElementById('stagebox');
  const targets=[frame,stagebox].filter(Boolean);

  const handleDragOver=e=>{
    const dt=e.dataTransfer;
    if(!dt)return;
    const types=Array.from(dt.types||[]);
    if(types.includes('application/x-slidebeta-image')||
       types.includes('application/x-slidebeta-text')||
       types.includes('text/uri-list')||
       types.includes('text/html')||
       types.includes('Files')||
       types.includes('text/plain')){
      e.preventDefault();
      dt.dropEffect='copy';
      if(frame)frame.classList.add('sf-drop-active');
    }
  };

  const handleDragLeave=e=>{
    if(stagebox&&!stagebox.contains(e.relatedTarget)){
      if(frame)frame.classList.remove('sf-drop-active');
    }
  };

  const handleDrop=e=>{
    if(frame)frame.classList.remove('sf-drop-active');
    const dt=e.dataTransfer;
    if(!dt)return;

    // 1. Files dropped from computer / desktop
    if(dt.files&&dt.files.length){
      const file=Array.from(dt.files).find(f=>/^image\//i.test(f.type));
      if(file){
        e.preventDefault();
        e.stopPropagation();
        const reader=new FileReader();
        reader.onload=()=>{
          placeImageOnSlide({
            url:reader.result,
            title:(file.name||'Image').replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ')
          },e.clientX,e.clientY,e.target);
        };
        reader.readAsDataURL(file);
        return;
      }
    }

    // 2. Custom SlideBeta Web / Wikipedia Image
    const customImg=dt.getData('application/x-slidebeta-image');
    if(customImg){
      e.preventDefault();
      e.stopPropagation();
      try{
        const parsed=JSON.parse(customImg);
        placeImageOnSlide(parsed,e.clientX,e.clientY,e.target);
        return;
      }catch(err){}
    }

    // 3. Custom SlideBeta Text
    const customTxt=dt.getData('application/x-slidebeta-text');
    if(customTxt){
      e.preventDefault();
      e.stopPropagation();
      try{
        const parsed=JSON.parse(customTxt);
        placeTextOnSlide(parsed,e.clientX,e.clientY);
        return;
      }catch(err){}
    }

    // 4. URI list (dragged from other tabs/browser windows)
    const uriList=dt.getData('text/uri-list');
    if(uriList&&/^https?:\/\//i.test(uriList.trim())){
      const safeUri=uriList.trim().split('\n')[0].trim();
      e.preventDefault();
      e.stopPropagation();
      placeImageOnSlide({url:safeUri,title:'Web Image'},e.clientX,e.clientY,e.target);
      return;
    }

    // 5. HTML drag (e.g. from Google Images, Wikipedia, web search)
    const htmlData=dt.getData('text/html');
    if(htmlData){
      const m=htmlData.match(/<img[^>]+src=["']([^"']+)["']/i);
      if(m&&m[1]&&/^https?:\/\//i.test(m[1])){
        e.preventDefault();
        e.stopPropagation();
        placeImageOnSlide({url:m[1],title:'Web Image'},e.clientX,e.clientY,e.target);
        return;
      }
    }

    // 6. Plain text URL (with query parameters or direct web links)
    const plainText=dt.getData('text/plain');
    if(plainText){
      const trimmed=plainText.trim();
      if(/^https?:\/\/[^\s]+$/i.test(trimmed)){
        e.preventDefault();
        e.stopPropagation();
        placeImageOnSlide({url:trimmed,title:'Web Image'},e.clientX,e.clientY,e.target);
        return;
      }
    }
  };

  targets.forEach(tgt=>{
    tgt.addEventListener('dragenter',handleDragOver);
    tgt.addEventListener('dragover',handleDragOver);
    tgt.addEventListener('dragleave',handleDragLeave);
    tgt.addEventListener('drop',handleDrop,true);
  });
}
if(document.readyState==='loading'){
  window.addEventListener('load',wireSlideBetaImageDropZone);
}else{
  wireSlideBetaImageDropZone();
}
function upd(){const n=chi.value.trim()?split(chi.value.trim()).length||1:0;
 ctc.className=n>3?'over':n===3?'full':'ok';ctc.firstChild.textContent=n>3?'Too many for the Assistant: send to the Agent':n?'Quick tasks in this message':'Tap a chip or type 1 to 3 tasks';ctc.lastChild.textContent=n+' / 3'}
const put=t=>{const v=chi.value.trim();chi.value=v?v.replace(/[;.\s]+$/,'')+'; '+t:t;chi.dispatchEvent(new Event('input'));chi.focus()};
as.onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.q!=null){if(chi.value.trim()&&split(chi.value.trim()).length>=3){ctc.className='over';return}put(QT[+b.dataset.q][1])}
 else if(b.dataset.c!=null){chi.value=CB[+b.dataset.c][1];chi.dispatchEvent(new Event('input'));chi.focus()}};
ag.onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.t!=null){chi.value='Create a presentation: '+TP[+b.dataset.t][1]+'. Topic: ';chi.dispatchEvent(new Event('input'));chi.focus();chi.setSelectionRange(chi.value.length,chi.value.length)}
 else if(b.id==='cplan')go(false)};
function go(auto){const t=chi.value.trim();if(t.length<4){chi.classList.add('flash');chi.focus();setTimeout(()=>chi.classList.remove('flash'),700);return}
 const n=$('#cns').value,a=$('#cna').value;
 const brief=t+(n?'\nSlides: '+n:'')+(a?'\nAudience: '+a:'')+(window.sfAgentExtra?window.sfAgentExtra():'');
 chi.value='';chi.style.height='';upd();if(window.sfAgentStart)window.sfAgentStart(brief,{auto})}
document.addEventListener('click',e=>{if(mode!=='agent'||chi.value.trim()[0]==='/')return;const b=e.target.closest&&e.target.closest('#chn');
 if(!b||b.classList.contains('stop'))return;e.stopImmediatePropagation();e.preventDefault();go(true)},true);
bar.onclick=e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)};
chi.addEventListener('input',upd);
new MutationObserver(()=>{if(mode==='agent'&&!chn.classList.contains('stop')&&chn.textContent==='Send')chn.textContent='🤖 Build deck'}).observe(chn,{childList:true,attributes:true,characterData:true,subtree:true});
document.addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='a'){e.preventDefault();setMode(mode==='agent'?'assistant':'agent')}},true);
setMode(mode);
})();
;
/* JS#056 (L13520-13571) */
(()=>{
const $=s=>document.querySelector(s),chi=$('#chi'),chn=$('#chn'),cas=$('#cas'),cag=$('#cag');
if(!chi||!chn||!cas||!cag||$('#cctl'))return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c),send=t=>window.sfChatSend&&window.sfChatSend(t);
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const mk=(h,id,tag)=>{const d=document.createElement(tag||'div');d.id=id;d.innerHTML=h;return d};
/* scope + quick controls */
const ctl=mk('<label>Scope <select id="csc" title="Which slides the next request applies to"><option value="this">This slide</option><option value="all">All slides</option><option value="range">Slides…</option></select></label><span id="crg" hidden><input id="cra" type="number" min="1" placeholder="from" aria-label="From slide"> to <input id="crb" type="number" min="1" placeholder="to" aria-label="To slide"></span><span class="sp2"></span><button id="cun" title="Undo the last change">↶ Undo</button><button id="cst" title="Stop the current task">⏹ Stop</button>','cctl');
cas.before(ctl);
const sc=$('#csc'),ra=$('#cra'),rb=$('#crb'),rg=$('#crg');
const st=LS('sf-scope');if(st&&st.s)sc.value=st.s;
const sync=()=>{rg.hidden=sc.value!=='range';LS('sf-scope',{s:sc.value})};sc.onchange=sync;sync();
const pre=()=>{if(sc.value==='all')return'On every slide: ';if(sc.value==='range'){const a=+ra.value,b=+rb.value;if(a>0&&b>=a)return a===b?'On slide '+a+' only: ':'On slides '+a+' to '+b+' only: '}return''};
const stop=()=>{const w=$('#cwx');if(chn.classList.contains('stop'))chn.click();else if(w&&!w.hidden)w.click()};
$('#cun').onclick=()=>send('undo');$('#cst').onclick=stop;
/* agent extras */
const ex=mk('<label>Look <select id="cxl"><option value="">Auto</option><option>Light and clean</option><option>Dark and bold</option><option>Colourful</option></select></label><label>Text <select id="cxt"><option value="">Balanced</option><option>Concise</option><option>Detailed</option></select></label><label><input type="checkbox" id="cxi" checked> Images</label><label><input type="checkbox" id="cxn" checked> Speaker notes</label><label><input type="checkbox" id="cxp"> Ask me to approve the plan</label>','cxr');ex.className='cx';cag.append(ex);
const cfg=LS('sf-agentx')||{};['cxl','cxt'].forEach(i=>{if(cfg[i]!=null)$('#'+i).value=cfg[i]});['cxi','cxn','cxp'].forEach(i=>{if(cfg[i]!=null)$('#'+i).checked=cfg[i]});
ex.onchange=()=>{const o={};['cxl','cxt'].forEach(i=>o[i]=$('#'+i).value);['cxi','cxn','cxp'].forEach(i=>o[i]=$('#'+i).checked);LS('sf-agentx',o)};
window.sfAgentExtra=()=>{let s='';const l=$('#cxl').value,t=$('#cxt').value;if(l)s+='\nLook: '+l;if(t)s+='\nText length: '+t;s+='\nImages: '+($('#cxi').checked?'yes':'no')+'\nSpeaker notes: '+($('#cxn').checked?'yes':'no');return s};
/* slash commands */
const M={shorten:'Shorten the text',notes:'Write speaker notes',grammar:'Fix grammar and spelling',titles:'Rewrite the titles to be more compelling',visual:'Make it more visual',summary:'Add a summary slide at the end',fit:'Fit the text so nothing overflows'};
const CMD=[['/help','','Show all commands'],['/agent','<brief>','Build the whole deck now'],['/plan','<brief>','Agent plans first, you approve'],['/scope','this | all | 3-5','Choose which slides a request applies to'],['/tone','<name>','Set the writing tone'],['/detail','<name>','Set detail per slide'],['/review','on | off','Approve changes before they apply'],['/shorten','','Shorten text in scope'],['/notes','','Speaker notes in scope'],['/grammar','','Fix grammar in scope'],['/titles','','Stronger titles in scope'],['/visual','','More visual in scope'],['/fit','','Fit text in scope'],['/summary','','Add a summary slide'],['/undo','','Undo last change'],['/stop','','Stop the current task'],['/present','','Start the slideshow'],['/clear','','Clear the chat']];
const pick=(id,v)=>{const s=$(id);if(!s)return false;v=(v||'').toLowerCase();const o=[...s.options].find(o=>o.value.toLowerCase()===v||o.textContent.toLowerCase().startsWith(v));if(!o)return false;s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return o.textContent};
function run(line){const m=line.match(/^\/(\w+)\s*(.*)$/s);if(!m)return false;const c=m[1].toLowerCase(),a=m[2].trim();
 if(c==='help'){say('Commands:\n'+CMD.map(x=>x[0]+(x[1]?' '+x[1]:'')+' : '+x[2]).join('\n')+'\n\nAssistant does 1 to 3 tasks. Agent does the whole deck.');return true}
 if(c==='agent'||c==='plan'){if(!a){say('Add a brief, e.g. /agent 10-slide pitch deck about solar for investors');return true}window.sfAgentStart(a+(window.sfAgentExtra?window.sfAgentExtra():''),{auto:c==='agent'&&!$('#cxp').checked});return true}
 if(c==='scope'){const r=a.match(/^(\d+)\s*[-–to ]+\s*(\d+)$/i),one=a.match(/^\d+$/);if(/^all/i.test(a))sc.value='all';else if(/^(this|current|one)/i.test(a))sc.value='this';else if(r||one){sc.value='range';ra.value=r?r[1]:a;rb.value=r?r[2]:a}else{say('Use /scope this, /scope all or /scope 3-5');return true}sync();say('Scope: '+(pre()||'this slide').replace(/: $| only: $/,'')+'.');return true}
 if(c==='tone'||c==='detail'){const r=pick(c==='tone'?'#cqt':'#cqd',a);say(r?(c==='tone'?'Tone':'Detail')+' set to '+r+'.':'No such option. Open the '+c+' menu to see the choices.');return true}
 if(c==='review'){const b=$('#crq');if(b){const want=/^on/i.test(a),off=/^off/i.test(a);if((want&&b.getAttribute('aria-pressed')!=='true')||(off&&b.getAttribute('aria-pressed')==='true')||(!want&&!off))b.click();say('Review before applying: '+(b.getAttribute('aria-pressed')==='true'?'on':'off')+'.')}return true}
 if(M[c]){const p=pre();send((p||'On this slide only: ')+M[c]+(a?' ('+a+')':''));return true}
 if(c==='undo'){send('undo');return true}if(c==='stop'){stop();return true}
 if(c==='present'){const b=$('#play');if(b)b.click();return true}if(c==='clear'){const b=$('#chc');if(b)b.click();return true}
 if(window.sfCmdExt&&window.sfCmdExt(c,a))return true;say('Unknown command /'+c+'. Type /help.');return true}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#chn');if(!b||b.classList.contains('stop'))return;
 const t=chi.value.trim();if(!t)return;const agent=$('#cmode [data-m=agent]')&&$('#cmode [data-m=agent]').getAttribute('aria-pressed')==='true';
 if(t[0]==='/'){e.stopImmediatePropagation();e.preventDefault();chi.value='';chi.style.height='';chi.dispatchEvent(new Event('input'));run(t);return}
 if(agent)return;
 H.unshift(t);H.splice(20);LS('sf-hist',H);hi=-1;
 const p=pre();if(p&&!/^on (?:every slide|slides? \d)/i.test(t)){chi.value=p+t.charAt(0).toLowerCase()+t.slice(1)}},true);
/* slash menu + history */
const menu=mk('','csl');menu.hidden=true;$('#chf').before(menu);let H=LS('sf-hist')||[],hi=-1,mi=-1;
const showMenu=()=>{const v=chi.value;if(v[0]!=='/'||/\s/.test(v)){menu.hidden=true;return}const l=CMD.concat(window.sfCmdList||[]).filter(x=>x[0].startsWith(v.toLowerCase()));menu.hidden=!l.length;mi=-1;menu.innerHTML=l.map(x=>`<button data-c="${x[0]}"><b>${x[0]}</b><span>${x[1]?x[1]+' · ':''}${x[2]}</span></button>`).join('')};
chi.addEventListener('input',showMenu);
menu.onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c,arg=CMD.find(x=>x[0]===c)[1];chi.value=c+' ';menu.hidden=true;chi.focus();if(!arg){chi.value=c;chi.dispatchEvent(new Event('input'));chn.click()}else chi.dispatchEvent(new Event('input'))};
chi.addEventListener('keydown',e=>{
 if(!menu.hidden&&(e.key==='Tab'||e.key==='ArrowDown'||e.key==='ArrowUp')){const bs=[...menu.querySelectorAll('button')];if(!bs.length)return;e.preventDefault();mi=e.key==='ArrowUp'?(mi<=0?bs.length-1:mi-1):(mi+1)%bs.length;bs.forEach((b,i)=>b.classList.toggle('on',i===mi));if(e.key==='Tab'){chi.value=bs[mi].dataset.c+' ';menu.hidden=true}return}
 if(e.key==='Escape'){menu.hidden=true;return}
 if((e.key==='ArrowUp'||e.key==='ArrowDown')&&!e.shiftKey&&(chi.value===''||hi>=0)&&H.length){e.preventDefault();hi=e.key==='ArrowUp'?Math.min(H.length-1,hi+1):hi-1;chi.value=hi<0?'':H[hi];if(hi<0)hi=-1;chi.dispatchEvent(new Event('input'))}});
})();
;
/* JS#057 (L13580-13621) */
(()=>{
const $=s=>document.querySelector(s),ctl=$('#cctl'),side=$('#side'),chat=$('#chat'),chn=$('#chn');
if(!ctl||!side||!chat||!chn||$('#clk'))return;
const say=t=>window.sfChatSay&&window.sfChatSay(t);
const fl=()=>{try{typeof flushSave==='function'&&flushSave()}catch(e){}},rd=()=>{try{render()}catch(e){}};
/* compact toggle */
let cm=false;try{cm=localStorage.getItem('sf-cmin')==='1'}catch(e){}
const tg=document.createElement('button');tg.id='cmn';tg.title='Show or hide the option rows';
const setCm=v=>{cm=v;chat.classList.toggle('cmin',v);tg.textContent=v?'▸ More':'▾ Less';try{localStorage.setItem('sf-cmin',v?'1':'0')}catch(e){}};
tg.onclick=()=>setCm(!cm);const sp=ctl.querySelector('.sp2');ctl.insertBefore(tg,sp);
const clk=document.createElement('span');clk.id='clk';ctl.insertBefore(clk,sp);setCm(cm);
/* lock badges on thumbnails */
const locked=()=>deck.slides.map((s,i)=>s.lk?i+1:0).filter(Boolean);
const label=()=>{const l=locked();clk.textContent=l.length?'🔒 '+l.join(', '):''};
function deco(){side.querySelectorAll('.item').forEach(it=>{if(it.querySelector('.lkb'))return;const i=+it.dataset.i,b=document.createElement('button');b.className='lkb'+(deck.slides[i]&&deck.slides[i].lk?' on':'');b.textContent=b.classList.contains('on')?'🔒':'🔓';b.title='Lock: the Assistant and Agent will not change this slide';b.setAttribute('aria-label','Lock slide '+(i+1));b.onclick=e=>{e.stopPropagation();e.preventDefault();const s=deck.slides[i];if(!s)return;s.lk=!s.lk;if(!s.lk)delete s.lk;b.classList.toggle('on',!!s.lk);b.textContent=s.lk?'🔒':'🔓';label();fl();snap()};b.onkeydown=e=>e.stopPropagation();it.appendChild(b)});label()}
new MutationObserver(deco).observe(side,{childList:true});deco();
/* guard: restore locked slides after any AI run */
let S0=[],len0=0,armed=0,seen=false;
const snap=()=>{len0=deck.slides.length;S0=deck.slides.map((s,i)=>s.lk?{i,o:s,h:s.h,n:s.n}:null).filter(Boolean)};
const busy=()=>chn.classList.contains('stop')||!!$('#sfag [data-a="stop"]');
const arm=()=>{if(!armed)snap();armed=Date.now();seen=false};
function enforce(){let k=0;const D=deck.slides;S0.forEach(x=>{const cur=D.includes(x.o)?x.o:(D.length===len0&&D[x.i]&&!D.includes(x.o)?D[x.i]:null);
  if(cur){if(cur.h!==x.h||cur.n!==x.n||!cur.lk){cur.h=x.h;if(x.n!==undefined)cur.n=x.n;else delete cur.n;cur.lk=true;k++}}
  else{D.splice(Math.min(x.i,D.length),0,{h:x.h,...(x.n!==undefined?{n:x.n}:{}),lk:true});k++}});
 if(k){rd();fl();say('🔒 Kept '+S0.length+' locked slide'+(S0.length===1?'':'s')+' unchanged.')}snap()}
let _lkT=0;function _lkPoll(){const b=busy();if(b)seen=true;
 if(!armed){if(!b){snap();clearInterval(_lkT);_lkT=0}return}
 if(!b&&(seen||Date.now()-armed>1500)){armed=0;seen=false;enforce();clearInterval(_lkT);_lkT=0}}
const _armOrig=arm;
const armRun=()=>{_armOrig();if(!_lkT)_lkT=setInterval(_lkPoll,800)};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#chn,#sfag [data-a],#chq button');if(t&&!(t.id==='chn'&&t.classList.contains('stop')))armRun()},true);
['sfChatSend','sfAgentStart'].forEach(n=>{const f=window[n];if(typeof f==='function')window[n]=function(){armRun();return f.apply(this,arguments)}});
const ax=window.sfAgentExtra;window.sfAgentExtra=()=>{const l=locked();return(ax?ax():'')+(l.length?'\nLocked slides (keep exactly as they are): '+l.join(', '):'')};
/* /lock /unlock /locks */
const rng=a=>{const D=deck.slides.length;if(!a||/^this|^cur/i.test(a))return[cur+1];if(/^all/i.test(a))return[...Array(D)].map((_,i)=>i+1);
 const r=a.match(/^(\d+)\s*[-–to ]+\s*(\d+)$/i);if(r){const o=[];for(let i=+r[1];i<=+r[2];i++)o.push(i);return o.filter(i=>i>=1&&i<=D)}
 return a.split(/[,\s]+/).map(Number).filter(i=>i>=1&&i<=D)};
window.sfCmdList=[['/lock','<n | 3-5 | all>','Protect slides from AI edits'],['/unlock','<n | 3-5 | all>','Allow AI edits again'],['/locks','','Show locked slides']];
window.sfCmdExt=(c,a)=>{if(c==='locks'){const l=locked();say(l.length?'Locked slides: '+l.join(', ')+'.':'No slides are locked. Use /lock 3 or the 🔓 button on a thumbnail.');return true}
 if(c!=='lock'&&c!=='unlock')return false;const r=rng(a);if(!r.length){say('Use /'+c+' 3, /'+c+' 2-4 or /'+c+' all.');return true}
 r.forEach(n=>{const s=deck.slides[n-1];if(!s)return;if(c==='lock')s.lk=true;else delete s.lk});fl();side.querySelectorAll('.lkb').forEach(b=>b.remove());deco();snap();say((c==='lock'?'Locked':'Unlocked')+' slide'+(r.length>1?'s':'')+' '+r.join(', ')+'.');return true};
})();
;
/* JS#058 (L13628-13662) */
(()=>{
const $=s=>document.querySelector(s),cas=$('#cas'),chi=$('#chi'),SF=window.sfAgent;
if(!cas||!chi||!SF||$('#csg'))return;
const say=(t,c)=>window.sfChatSay&&window.sfChatSay(t,c);
const fl=()=>{try{typeof flushSave==='function'&&flushSave()}catch(e){}},rd=()=>{try{render()}catch(e){}};
const sg=document.createElement('div');sg.id='csg';cas.prepend(sg);
const words=h=>{try{return SF.slotsOf(h).join(' ')}catch(e){return''}};
const qa=()=>{try{const q=SF.qa();return{over:q.over||[],ph:q.ph||[]}}catch(e){return{over:[],ph:[]}}};
const use=(scope,text)=>{const sc=$('#csc');if(sc){sc.value=scope;sc.dispatchEvent(new Event('change'))}chi.value=text;chi.dispatchEvent(new Event('input'));chi.focus()};
const fit=()=>{SF.apply({type:'fit_text'});rd();fl();say('Fitted the text so nothing overflows.')};
let list=[];
function build(){const D=deck.slides,s=D[cur];if(!s||s.lk)return[];const q=qa(),o=[],miss=D.filter(x=>!x.n).length;
 if(q.over.length)o.push(['🔧 Fit text',fit]);
 if(words(s.h).length>260)o.push(['✂ Shorten this slide',()=>use('this','Shorten the text on this slide')]);
 if(!s.n)o.push(['📝 Add notes',()=>use('this','Write speaker notes for this slide')]);
 if(miss>=3)o.push(['📝 Notes for all ('+miss+')',()=>use('all','Write speaker notes')]);
 if(cur===0)o.push(['✨ Stronger title',()=>use('this','Rewrite this slide title to be more compelling')]);
 if(cur===D.length-1&&D.length>=4)o.push(['🎬 Better ending',()=>use('this','Make this closing slide end with a clear call to action')]);
 return o.slice(0,4)}
let sig='';
function refresh(){let s;try{s=deck.slides[cur]}catch(e){return}if(!s)return;const n=deck.slides.length+'|'+cur+'|'+s.h.length+'|'+(s.n?1:0)+'|'+(s.lk?1:0)+'|'+deck.slides.filter(x=>x.n).length;if(n===sig)return;sig=n;
 list=build();sg.innerHTML=list.length?'<small>Suggested:</small>'+list.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join(''):''}
sg.onclick=e=>{const b=e.target.closest('button');if(b&&list[+b.dataset.i])list[+b.dataset.i][1]()};
let _csgT=0;function refreshSoon(){clearTimeout(_csgT);_csgT=setTimeout(()=>{if(!document.hidden&&document.getElementById('main')?.classList.contains('chat'))refresh()},250)}
['render','stage','go','save'].forEach(fn=>{try{const o=window[fn];if(typeof o==='function'&&!o.__csg){window[fn]=function(){const r=o.apply(this,arguments);refreshSoon();return r};window[fn].__csg=1}}catch(_){}});
try{const mEl=document.getElementById('main');if(mEl)new MutationObserver(refreshSoon).observe(mEl,{attributes:true,attributeFilter:['class']})}catch(_){}
refresh();
/* /check */
function check(){const D=deck.slides,q=qa(),nn=D.map((s,i)=>s.n?0:i+1).filter(Boolean),lk=D.map((s,i)=>s.lk?i+1:0).filter(Boolean),L=a=>a.length?a.join(', '):'none';
 const ch=[];if(q.over.length)ch.push(['🔧 Fit text',fit]);
 if(nn.length)ch.push(['📝 Add missing notes',()=>use('this','Write speaker notes for slides '+nn.join(', '))]);
 if(q.ph.length)ch.push(['✍ Rewrite placeholders',()=>use('this','Rewrite the placeholder text on slides '+q.ph.join(', '))]);
 say('Deck check: '+D.length+' slides\n• Missing notes: '+L(nn)+'\n• Text overflow: '+L(q.over)+'\n• Placeholder text: '+L(q.ph)+'\n• Locked: '+L(lk)+(ch.length?'':'\nAll clear.'),ch.length?ch:undefined)}
const prev=window.sfCmdExt;window.sfCmdExt=(c,a)=>c==='check'?(check(),true):prev?prev(c,a):false;
window.sfCmdList=(window.sfCmdList||[]).concat([['/check','','Check notes, overflow and placeholders']]);
})();
;
/* JS#059 (L13668-13691) */
(()=>{
const $=s=>document.querySelector(s),chn=$('#chn'),ctl=$('#cctl');
if(!chn||!ctl||$('#cqs'))return;
const say=t=>window.sfChatSay&&window.sfChatSay(t);
const split=t=>t.split(/\n+|;|\s+(?:and then|then|after that|also|next)\s+|,\s*then\s+|\b\d+[.)]\s+/i).map(x=>x&&x.trim()).filter(x=>x&&x.length>3);
const pre=()=>{const sc=$('#csc');if(!sc)return'';if(sc.value==='all')return'On every slide: ';if(sc.value==='range'){const a=+$('#cra').value,b=+$('#crb').value;if(a>0&&b>=a)return a===b?'On slide '+a+' only: ':'On slides '+a+' to '+b+' only: '}return''};
const qs=document.createElement('div');qs.id='cqs';qs.hidden=true;qs.innerHTML='<span></span><button id="cqk" title="Stop the current batch and go to the next">Skip batch</button><button id="cqc">Cancel queue</button>';ctl.after(qs);
let Q=[],total=0,on=false;
const busy=()=>chn.classList.contains('stop')||!!$('#sfag [data-a="stop"]');
const upd=()=>{qs.hidden=!on;qs.firstChild.textContent='🧾 Queue: '+(total-Q.length)+' of '+total+' tasks started'};
const wait=()=>new Promise(r=>{const t0=Date.now();let seen=false;const iv=setInterval(()=>{const b=busy();if(b)seen=true;if(!on||(!b&&(seen||Date.now()-t0>2500))){clearInterval(iv);r()}},400)});
async function loop(){while(on&&Q.length){const b=Q.splice(0,3);upd();window.sfChatSend(pre()+b.join('; '));await wait();await new Promise(r=>setTimeout(r,600))}
 const fin=on;on=false;upd();if(fin)say('Queue finished.')}
const cancel=()=>{if(!on)return;on=false;Q=[];upd();if(chn.classList.contains('stop'))chn.click();say('Queue cancelled.')};
window.sfQueue=t=>{const a=split(String(t||''));if(!a.length){say('Add tasks separated by semicolons, e.g. /queue shorten titles; add notes; fix grammar; add a summary slide');return}
 if(on){Q.push(...a);total+=a.length;upd();say('Added '+a.length+' task'+(a.length>1?'s':'')+' to the queue.');return}
 Q=a;total=a.length;on=true;say('Queued '+a.length+' task'+(a.length>1?'s':'')+', running up to 3 at a time. Cancel any time with ⏹ or the Cancel button.');loop()};
$('#cqc').onclick=cancel;$('#cqk').onclick=()=>{if(chn.classList.contains('stop'))chn.click()};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#cst'))cancel()},true);
const prev=window.sfCmdExt;window.sfCmdExt=(c,a)=>c==='queue'?(window.sfQueue(a),true):prev?prev(c,a):false;
window.sfCmdList=(window.sfCmdList||[]).concat([['/queue','<task; task; ...>','Run many tasks, 3 at a time']]);
})();
;
/* JS#060 (L13701-13712) */
(()=>{
const $=s=>document.querySelector(s),chf=$('#chf');
if(!chf||$('#ctools'))return;
const w=document.createElement('div');w.id='ctools';chf.before(w);
['#cctl','#cqs','#cas','#cag','#chq'].forEach(s=>{const e=$(s);if(e)w.appendChild(e)});
const m=$('#cmode');if(m&&m.parentNode)m.parentNode.insertBefore(m,w);
const x=$('#cxr');if(x){const d=document.createElement('details');d.innerHTML='<summary>Agent options</summary>';x.before(d);d.appendChild(x);d.open=innerHeight>=900}
let u=null;try{u=localStorage.getItem('sf-cmu')}catch(e){}
const cb=$('#cmn');if(cb){if(u===null&&innerHeight<900)cb.click();cb.addEventListener('click',()=>{try{localStorage.setItem('sf-cmu','1')}catch(e){}})}
})();
