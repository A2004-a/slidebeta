;
/* JS#104 (L16989-17123) */
/* s1_core.js */
/* ===== SlideBeta Pro Studio · STEP 1 · foundation: panel, 10-step rail, brief, health check, saved settings ===== */
(()=>{
if(window.sfPro)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,r)=>(r||document).querySelector(s);
const KEY='sfpro-v8';
const STEPS=[
 ['brief','1','Brief','Foundation, brief and health check'],
 ['blueprint','2','Story','Story blueprint: intro, roadmap, 10 work slides, future goals, FAQ'],
 ['plan','3','AI plan','Multi-model planning with best-of-N merge'],
 ['match','4','Templates','Best template for every slide'],
 ['write','5','Write','Detailed text, notes and a full build'],
 ['images','6','Images','Multi-provider image pipeline'],
 ['style','7','Style','Professional style packs'],
 ['qa','8','Quality','Quality gate with auto-fix'],
 ['export','9','Export','Delivery: PPTX, PDF, web, credits'],
 ['launch','10','Launch','One-click build, resume, final polish']
];
const DEF={brief:{topic:'',audience:'',purpose:'inform',tone:'professional',size:'standard',lang:'English',detail:'balanced',images:true,presenter:'',org:''},tab:'brief'};
const load=()=>{try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.brief)return{...DEF,...j,brief:{...DEF.brief,...j.brief}}}catch(e){}return JSON.parse(JSON.stringify(DEF))};
const P=window.sfPro={ver:'10.1',steps:STEPS,loaded:new Set(),tabs:{},acts:{},hooks:{},S:load(),esc,$,
 save(){try{localStorage.setItem(KEY,JSON.stringify(P.S))}catch(e){}},
 on(act,fn){P.acts[act]=fn},
 hook(name,fn){(P.hooks[name]=P.hooks[name]||[]).push(fn)},
 emit(name,...a){(P.hooks[name]||[]).forEach(f=>{try{f(...a)}catch(e){console.warn('sfPro hook',name,e)}})},
 tab(id,def){P.tabs[id]=def;P.loaded.add(id);if(P.built)P.rail()},
 status(t,kind){const e=$('#pro_st');if(e){e.textContent=t||'';e.className=kind||''}},
 foot(html){const f=$('#pro_f');if(f)f.innerHTML=html||''},
 body(){return $('#pro_b')},
 go(id){if(!P.tabs[id])id='brief';P.S.tab=id;P.save();P.rail();const b=P.body();b.scrollTop=0;P.foot('');P.status('');P.tabs[id].render(b,P);},
 open(id){const p=$('#sfpro');if(!p)return;p.hidden=false;document.body.classList.add('pro-on');P.go(id||P.S.tab)},
 close(){const p=$('#sfpro');if(p)p.hidden=true;document.body.classList.remove('pro-on')},
 rail(){const r=$('#pro_r');if(!r)return;r.innerHTML=STEPS.map(([id,n,t,d])=>{const ok=P.loaded.has(id);return`<button class="pro-t${P.S.tab===id?' on':''}${ok?'':' off'}" data-pro-go="${id}" ${ok?'':'disabled'} title="${esc(ok?d:'Arrives in step '+n)}"><i>${n}</i>${esc(t)}</button>`}).join('')},
 busy:false,
 lock(on){P.busy=!!on;const b=$('#sfpro');if(b)b.classList.toggle('busy',!!on)}
};
/* ---------- styles (use the app's own CSS variables so light and dark UI both work) ---------- */
const st=document.createElement('style');st.textContent=`
#sfpro{position:fixed;top:56px;right:12px;bottom:12px;width:min(560px,calc(100vw - 24px));z-index:95;display:flex;flex-direction:column;background:var(--ub);color:var(--uf);border:1px solid var(--ul);border-radius:14px;box-shadow:0 14px 44px #0007;overflow:hidden;font-size:13px}
#sfpro[hidden]{display:none}
@media(max-width:700px){#sfpro{top:auto;left:8px;right:8px;bottom:8px;width:auto;height:78vh}}
#sfpro .pro-h{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--ul)}
#sfpro .pro-h b{flex:1;font-size:15px}#sfpro .pro-h small{opacity:.6;font-weight:400;margin-left:6px}
#pro_r{display:flex;gap:4px;overflow-x:auto;padding:8px 10px;border-bottom:1px solid var(--ul);scrollbar-width:thin}
.pro-t{flex:none;display:flex;align-items:center;gap:5px;border:1px solid var(--ul);background:var(--ui);color:inherit;border-radius:99px;padding:4px 10px 4px 5px;cursor:pointer;font-size:12px;white-space:nowrap}
.pro-t i{font-style:normal;display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:var(--ul);font-size:11px;font-weight:700}
.pro-t.on{border-color:var(--up);background:color-mix(in srgb,var(--up) 14%,transparent)}.pro-t.on i{background:var(--up);color:#fff}
.pro-t.off{opacity:.38;cursor:not-allowed}
#pro_b{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
#pro_f{display:flex;gap:8px;flex-wrap:wrap;padding:10px 12px;border-top:1px solid var(--ul)}#pro_f:empty{display:none}
#pro_st{padding:5px 14px;font-size:12px;min-height:22px;border-top:1px solid var(--ul);opacity:.85}#pro_st.err{color:#e11d48;opacity:1}#pro_st.ok{color:#15803d;opacity:1}
#sfpro label{display:flex;flex-direction:column;gap:3px;font-size:12px;opacity:.92}
#sfpro input:not([type=checkbox]):not([type=range]),#sfpro textarea,#sfpro select{font:inherit;font-size:14px;padding:7px 9px;border:1px solid var(--ul);border-radius:8px;background:var(--ui);color:var(--uf);width:100%}
#sfpro textarea{resize:vertical}
#sfpro .r2{display:grid;grid-template-columns:1fr 1fr;gap:8px}#sfpro .r3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
#sfpro .card{border:1px solid var(--ul);border-radius:10px;padding:9px 11px;background:var(--ui)}
#sfpro .card h4{margin:0 0 4px;font-size:13px}#sfpro .card p{margin:3px 0;font-size:12px;opacity:.85}
#sfpro .chk{flex-direction:row!important;align-items:center;gap:8px!important;font-size:13px!important}#sfpro .chk input{width:auto}
#sfpro .note{font-size:12px;opacity:.7;margin:0}
#sfpro .hl{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-bottom:1px dashed var(--ul)}#sfpro .hl:last-child{border:0}
#sfpro .hl i{font-style:normal;width:18px;flex:none;text-align:center}#sfpro .hl small{display:block;opacity:.65;font-size:11.5px}
#sfpro .ok{color:#15803d}#sfpro .bad{color:#e11d48}#sfpro .warn{color:#b45309}
#sfpro .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#sfpro .pill{display:inline-block;padding:1px 8px;border-radius:99px;border:1px solid var(--ul);font-size:11px;opacity:.85}
#sfpro.busy .btn:not(.keep){opacity:.55;pointer-events:none}
#sfprobtn{font-weight:700}
`;document.head.append(st);
/* ---------- panel shell ---------- */
const panel=document.createElement('aside');panel.id='sfpro';panel.hidden=true;panel.setAttribute('aria-label','Pro Studio');
panel.innerHTML=`<div class="pro-h"><b>🏆 Pro Studio<small>v${P.ver}</small></b><button class="btn" id="pro_x" aria-label="Close Pro Studio">✕</button></div><div id="pro_r" role="tablist"></div><div id="pro_b"></div><div id="pro_f"></div><div id="pro_st" role="status" aria-live="polite"></div>`;
document.body.append(panel);P.built=true;
panel.addEventListener('click',e=>{
 const g=e.target.closest('[data-pro-go]');if(g){P.go(g.dataset.proGo);return}
 const a=e.target.closest('[data-pro]');if(a&&P.acts[a.dataset.pro]){e.preventDefault();Promise.resolve(P.acts[a.dataset.pro](a,e)).catch(x=>P.status('Something went wrong: '+(x&&x.message||x),'err'))}
});
$('#pro_x').onclick=()=>P.close();
addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')&&!document.querySelector('#pres.on'))P.close()});
/* launcher button in the app header */
{const b=document.createElement('button');b.className='btn p';b.id='sfprobtn';b.textContent='🏆 Pro Studio';b.title='Plan and build a complete, professional presentation in 10 guided steps';b.onclick=()=>panel.hidden?P.open():P.close();
 const anchor=$('#sfagbtn')||$('#cbt');if(anchor)anchor.after(b);else document.querySelector('header').append(b)}
/* ---------- STEP 1 · brief ---------- */
const OPT=(list,v)=>list.map(([k,l])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`).join('');
const PURPOSES=[['inform','Inform / explain'],['persuade','Persuade / convince'],['pitch','Pitch / sell an idea'],['teach','Teach / train'],['report','Report results'],['plan','Plan a project'],['proposal','Propose a solution']];
const TONES=[['professional','Professional and clear'],['persuasive','Persuasive and confident'],['friendly','Warm and friendly'],['direct','Short and direct'],['academic','Academic and evidence-based'],['story','Story-driven'],['simple','Plain language for beginners']];
const SIZES=[['compact','Compact · 10 slides'],['standard','Standard · 16 slides (recommended)'],['extended','Extended · 20 slides']];
const DETAIL=[['concise','Concise (short points)'],['balanced','Balanced'],['detailed','Detailed (fuller sentences and notes)']];
P.OPT=OPT;P.PURPOSES=PURPOSES;P.TONES=TONES;P.SIZES=SIZES;P.DETAIL=DETAIL;
const readBrief=()=>{const g=id=>{const e=$('#'+id);return e?e.value:undefined},c=id=>{const e=$('#'+id);return e?e.checked:undefined};const b=P.S.brief;
 [['topic','pb_topic'],['audience','pb_aud'],['purpose','pb_pur'],['tone','pb_tone'],['size','pb_size'],['lang','pb_lang'],['detail','pb_det'],['presenter','pb_pres'],['org','pb_org']].forEach(([k,id])=>{const v=g(id);if(v!==undefined)b[k]=v.trim?v.trim():v});
 const im=c('pb_img');if(im!==undefined)b.images=im;P.save();return b};
P.readBrief=readBrief;
const SAMPLES=['Pitch for a solar-powered school bus fleet, for city council members','Introduction to cloud security for a small accounting firm','Quarterly business review for a regional retail chain','How machine learning is used in hospitals, for first-year medical students'];
P.tab('brief',{render(el){const b=P.S.brief;
 el.innerHTML=`<label>What is the presentation about?<textarea id="pb_topic" rows="3" placeholder="e.g. ${esc(SAMPLES[0])}">${esc(b.topic)}</textarea></label>
 <div class="row">${SAMPLES.map((s,i)=>`<button class="btn" style="font-size:11.5px;padding:3px 9px;border-radius:99px" data-pro="sample" data-i="${i}">${esc(s.split(',')[0].slice(0,34))}…</button>`).join('')}</div>
 <div class="r2"><label>Audience<input id="pb_aud" value="${esc(b.audience)}" placeholder="e.g. investors, parents, new hires"></label><label>Goal<select id="pb_pur">${OPT(PURPOSES,b.purpose)}</select></label></div>
 <div class="r2"><label>Writing style<select id="pb_tone">${OPT(TONES,b.tone)}</select></label><label>Deck size<select id="pb_size">${OPT(SIZES,b.size)}</select></label></div>
 <div class="r2"><label>Language<input id="pb_lang" value="${esc(b.lang)}"></label><label>Text detail<select id="pb_det">${OPT(DETAIL,b.detail)}</select></label></div>
 <div class="r2"><label>Presenter (optional)<input id="pb_pres" value="${esc(b.presenter)}" placeholder="Your name"></label><label>Organisation (optional)<input id="pb_org" value="${esc(b.org)}" placeholder="Company, school or team"></label></div>
 <label class="chk"><input type="checkbox" id="pb_img"${b.images?' checked':''}> Add images to the slides that need them</label>
 <p class="note">Every deck follows one proven story: <b>Cover → Intro → Roadmap → 10 work slides → Future goals → FAQ → Closing</b>. No sign-in and no API key is needed; free providers are used automatically.</p>
 <div class="card" id="pb_health"><h4>🩺 Health check</h4><p>Checking the engine…</p></div>`;
 P.foot(`<button class="btn p" data-pro="brief-next">Save and continue →</button><button class="btn" data-pro="health">Re-run health check</button>`);
 el.oninput=()=>readBrief();
 health();
}});
P.on('sample',a=>{const t=$('#pb_topic');t.value=SAMPLES[+a.dataset.i]||'';readBrief()});
P.on('brief-next',()=>{const b=readBrief();if(b.topic.length<8){P.status('Describe your topic in a few words first.','err');$('#pb_topic').focus();return}
 P.status('Brief saved.','ok');const nx=STEPS.map(s=>s[0]).find((id,i)=>i>0&&P.loaded.has(id));if(nx)P.go(nx)});
/* ---------- health check: what this browser and this build can really do right now ---------- */
function checks(){const out=[],add=(ok,t,d)=>out.push({ok,t,d});
 const has=(o,k)=>o&&typeof o[k]==='function';
 add(typeof deck==='object'&&Array.isArray(deck.slides),'Editor core','deck, render and autosave are available');
 add(window.sfAgent&&has(window.sfAgent,'apply'),'Slide actions','Add, swap, fill and delete slides');
 let tc=0;try{tc=window.sfDirector.catalog({}).total}catch(e){}
 add(tc>500,'Template library',tc?tc.toLocaleString()+' templates indexed':'not indexed yet');
 let pc=0;try{pc=window.sfAgent.PAL.length}catch(e){}add(pc>=10,'Colour palettes',pc+' curated palettes');
 add(window.sfFree&&has(window.sfFree,'chat'),'Free writing models','Pollinations, Kilo, LLM7, OVHcloud, on-device (no sign-in)');
 add(window.sfFree&&has(window.sfFree,'image'),'Free image providers','Pollinations, AI Horde, Wikimedia, Openverse, offline art');
 add(!!window.claude&&typeof window.claude.complete==='function','Built-in Claude','optional; used automatically when available');
 add(true,'Zero sign-in','Pro Studio never asks for a login or an API key');
 try{localStorage.setItem('sfpro-t','1');localStorage.removeItem('sfpro-t');add(true,'Saved settings','stored on this device only')}catch(e){add(false,'Saved settings','browser storage is blocked; settings reset on reload')}
 add(navigator.onLine!==false,'Internet','needed for free AI writing and images; offline mode still builds an editable outline');
 return out}
function health(){const box=$('#pb_health');if(!box)return;const r=checks(),bad=r.filter(x=>!x.ok&&!/Built-in Claude/.test(x.t));
 box.innerHTML=`<h4>🩺 Health check · ${bad.length?'<span class="warn">'+bad.length+' to note</span>':'<span class="ok">all good</span>'}</h4>`+r.map(x=>`<div class="hl"><i class="${x.ok?'ok':/Built-in/.test(x.t)?'':'bad'}">${x.ok?'✓':/Built-in/.test(x.t)?'–':'!'}</i><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div></div>`).join('')}
P.on('health',()=>{health();P.status('Health check updated.','ok')});
P.health=checks;
/* the whole project (brief + results) can be saved with the deck */
addEventListener('beforeunload',()=>{try{P.save()}catch(e){}});
})();
;
/* JS#105 (L17125-17291) */
/* s2_blueprint.js */
/* ===== Pro Studio · STEP 2 · story blueprint: Cover > Intro > Roadmap > 10 work slides > Future goals > FAQ > Closing ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('blueprint'))return;
const {esc,$}=P;
const fill=(s,v)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null&&v[k]!==''?v[k]:'');
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
/* the short subject of the talk: "Pitch for a solar-powered school bus fleet, for city council" -> "solar-powered school bus fleet" */
function subject(topic){let t=String(topic||'').trim().replace(/\s+/g,' ');t=t.split(/[,;:\n]| for the | for our | aimed at /i)[0];
 t=t.replace(/^(?:an?|the)\s+/i,'').replace(/^(?:quick |short |detailed |full )?(?:pitch|presentation|deck|talk|introduction|intro|overview|report|review|proposal|plan|training|workshop|lesson|lecture|update|briefing|summary|case)\s*(?:for|on|to|about|of|into)?\s+/i,'').replace(/^(?:an?|the)\s+/i,'');
 t=t.replace(/[.!?]+$/,'').trim();const w=t.split(' ');if(w.length>9)t=w.slice(0,9).join(' ');return t||'our topic'}
/* ---------- the roles ---------- */
const GROUPS={open:'Opening',work:'Core work',future:'Future',close:'Closing'};
const R={
 cover:{g:'open',l:'Cover',shape:'title',img:1,vis:'wide cinematic hero scene that captures {s}',n:'Welcome the room. Say who you are, what this talk is about and how long it will take.'},
 intro:{g:'open',l:'Intro',shape:'cards',items:3,img:1,vis:'inspiring scene showing the people who benefit from {s}',n:'Open with the big picture: why {s} deserves attention today and what the audience will take away.'},
 roadmap:{g:'open',l:'Roadmap',shape:'timeline',items:4,n:'Walk through the roadmap in one sentence per part, so the audience always knows where we are.'},
 context:{g:'work',l:'Context',shape:'cards',items:3,n:'Describe the starting point honestly. This is the problem or situation everything else answers.'},
 goals:{g:'work',l:'Goals',shape:'bullets',items:4,n:'State the goal first, then how success will be recognised. Keep numbers realistic.'},
 concepts:{g:'work',l:'Key ideas',shape:'cards',items:4,img:1,vis:'clean conceptual illustration of the core idea behind {s}',n:'Define the few terms and ideas the audience needs. One sentence each.'},
 approach:{g:'work',l:'Approach',shape:'steps',items:4,n:'Explain the method as a sequence. Mention who is involved at each step.'},
 solution:{g:'work',l:'Solution',shape:'columns',items:3,img:1,vis:'realistic scene showing {s} in everyday use',n:'This is the heart of the talk. Be concrete: what is included, how it works, why it is different.'},
 evidence:{g:'work',l:'Evidence',shape:'stats',items:4,n:'Use real figures from your own data. Replace any wording that needs a number with your actual value.'},
 options:{g:'work',l:'Options',shape:'table',items:3,n:'Compare the realistic alternatives fairly, including doing nothing.'},
 example:{g:'work',l:'Example',shape:'prose',items:3,img:1,vis:'documentary-style scene from a real-world example of {s}',n:'Tell one short story: situation, action, result. Stories are remembered longer than lists.'},
 plan:{g:'work',l:'Plan',shape:'timeline',items:4,n:'Give owners and dates for each phase. Mention dependencies.'},
 risks:{g:'work',l:'Risks',shape:'table',items:3,n:'Naming risks early builds trust. Pair every risk with a safeguard.'},
 kpis:{g:'work',l:'Metrics',shape:'stats',items:4,n:'Choose a few measures that show real progress, and say how often you will report them.'},
 takeaways:{g:'work',l:'Takeaways',shape:'bullets',items:3,n:'Repeat the three things you most want remembered.'},
 resources:{g:'work',l:'Resources',shape:'cards',items:3,n:'People, money and tools needed, and what is already available.'},
 future:{g:'future',l:'Future goals',shape:'timeline',items:4,img:1,vis:'forward-looking horizon scene representing the future of {s}',n:'Look ahead. Show that there is a path beyond the first result, with honest time frames.'},
 actions:{g:'future',l:'Next steps',shape:'steps',items:4,n:'End the content with decisions and owners, so the audience knows what happens next.'},
 faq:{g:'close',l:'FAQ',shape:'cards',items:4,n:'These are the questions you are most likely to hear. Answer briefly, then invite more.'},
 closing:{g:'close',l:'Closing',shape:'title',n:'Thank the audience, repeat your one-line message and invite questions.'},
 custom:{g:'work',l:'Custom',shape:'bullets',items:3,n:''}
};
const ORDER={compact:['cover','intro','roadmap','context','approach','solution','evidence','future','faq','closing'],
 standard:['cover','intro','roadmap','context','goals','concepts','approach','solution','evidence','options','example','plan','risks','future','faq','closing'],
 extended:['cover','intro','roadmap','context','goals','concepts','approach','solution','evidence','kpis','options','example','plan','risks','takeaways','resources','future','actions','faq','closing']};
/* titles and points by purpose; {s}=subject, {a}=audience */
const TITLES={
 intro:{_:'Why {s} matters now',pitch:'The opportunity: {s}',teach:'What you will learn about {s}',report:'Summary: where {s} stands'},
 context:{_:'Where we are today',pitch:'The problem we are solving',report:'Starting point and scope',plan:'Current situation'},
 goals:{_:'Goals and what success looks like',teach:'Learning goals',report:'Objectives for this period'},
 concepts:{_:'Key ideas behind {s}',teach:'The core concepts'},
 approach:{_:'Our approach, step by step',teach:'How it works, step by step',proposal:'Proposed approach'},
 solution:{_:'The solution in detail',pitch:'Our solution: {s}',inform:'{s} in detail',teach:'{s} in practice'},
 evidence:{_:'Evidence and numbers',pitch:'Why it works: the evidence',report:'Results in numbers'},
 options:{_:'Options compared',proposal:'Alternatives we considered'},
 example:{_:'A real-world example',teach:'Worked example'},
 plan:{_:'Delivery plan and milestones',report:'Plan for the next period'},
 risks:{_:'Risks and how we manage them'},
 future:{_:'Future goals',pitch:'Where this goes next'},
 faq:{_:'Frequently asked questions'}};
const POINTS={
 cover:s=>[({pitch:'A plan worth backing',teach:'A clear guide, step by step',report:'Results, lessons and next steps',plan:'The plan, the people and the path',proposal:'A practical proposal'})[s.purpose]||'What it is, why it matters and what comes next',[s.presenter,s.org].filter(Boolean).join(' · ')].filter(Boolean),
 intro:()=>['The shift that makes this topic timely','What is at stake for {a}','What you will take away today'],
 context:()=>['Where {s} stands today, in plain terms','Who is affected and how much','The gap between today and what is needed'],
 goals:()=>['One clear primary goal for {s}','Two or three measurable results','A realistic timeline','A named owner for each outcome'],
 concepts:()=>['The core idea in one sentence','How the main parts fit together','Shared terms everyone should know','What this is not'],
 approach:()=>['Understand needs and constraints','Design the solution with the people involved','Pilot, measure and adjust','Scale what works'],
 solution:()=>['What is included in {s}','How it works day to day','What makes it different from today'],
 evidence:()=>['Baseline: where we start','Target: where we aim to be','Benchmark: how others perform','Impact: what changes for {a}'],
 options:()=>['Do nothing: lowest effort, the problem remains','Partial fix: moderate cost, partial gain','Full solution: more effort, best long-term result'],
 example:()=>['Situation: who faced the problem and why','Action: what was done, step by step','Result: what changed and what was learned'],
 plan:()=>['Phase 1: align and prepare','Phase 2: build or pilot','Phase 3: launch and train','Phase 4: review and improve'],
 risks:()=>['Cost overrun: fixed budget with review gates','Low adoption: early involvement and training','Delays: a buffer in every phase'],
 kpis:()=>['Reach: how many people benefit','Quality: how well it works','Cost: spend against plan','Satisfaction: what users say'],
 takeaways:()=>['The problem is real and solvable','The approach is proven and practical','The next step is clear and small'],
 resources:()=>['People and roles needed','Budget and tools','Partners and support'],
 future:()=>['Next 30 days: confirm scope and owners','Next 90 days: first results and feedback','Next 12 months: scale and improve','Beyond: the long-term vision for {s}'],
 actions:()=>['The decision we need today','Who does what, by when','How progress will be reported','When we meet next'],
 closing:s=>['Thank you. Questions and discussion',[s.presenter,s.org].filter(Boolean).join(' · ')].filter(Boolean),
 custom:()=>['Key point one','Key point two','Key point three']};
const FAQS=()=>[
 {q:'What is {s}, in one sentence?',a:'A practical way to reach the goals set out in this talk, explained step by step.'},
 {q:'Why act now?',a:'The need is growing, the options are clearer than before and waiting adds cost.'},
 {q:'What does it need from us?',a:'A clear owner, a realistic budget and agreement on the first milestone.'},
 {q:'How will we know it works?',a:'Through the measures on the metrics and evidence slides, reviewed on a fixed schedule.'}];
/* ---------- build ---------- */
function build(b){b=b||P.S.brief;const s=subject(b.topic),a=b.audience||'the audience',ctx={s,a,S:cap(s)},order=(ORDER[b.size]||ORDER.standard);
 const pur=b.purpose||'inform';
 const slides=order.map((role,i)=>{const d=R[role],tt=TITLES[role],t0=tt?(tt[pur]||tt._):null;
  let title=role==='cover'?cap(s):role==='closing'?'Thank you. Questions?':fill(t0||d.l,ctx);
  let points=(POINTS[role]?POINTS[role]({purpose:pur,presenter:b.presenter,org:b.org}):[]).map(x=>fill(x,ctx));
  const o={id:'s'+(i+1)+'-'+role,role,title,points,notes:fill(d.n,ctx),image:{need:!!(d.img&&b.images),prompt:d.vis?fill(d.vis,ctx):''}};
  if(role==='faq')o.faq=FAQS().map(f=>({q:fill(f.q,ctx),a:fill(f.a,ctx)}));
  return o});
 fixRoadmap(slides);return{title:cap(s).split(' ').slice(0,8).join(' '),subject:s,audience:b.audience||'',purpose:pur,tone:b.tone,size:b.size||'standard',source:'blueprint',slides}}
/* roadmap = the real work slides grouped into 4 parts */
const PARTS=['The situation','The solution','The proof','The path ahead'];
function roadmapPoints(slides){const work=slides.filter(x=>R[x.role]&&R[x.role].g==='work');if(!work.length)return['Introduction','Main content','Next steps','Questions'];
 const n=work.length,k=Math.min(4,n),per=Math.ceil(n/k),parts=[];for(let i=0;i<k;i++){const g=work.slice(i*per,(i+1)*per);if(g.length)parts.push(g)}
 const names=parts.length===4?PARTS:parts.map((_,i)=>'Part '+(i+1));
 const pts=parts.map((g,i)=>names[i]+': '+g.map(x=>R[x.role].l).slice(0,3).join(', '));
 if(pts.length<4)pts.push('Future goals, FAQ and questions');return pts.slice(0,4)}
function fixRoadmap(slides){const r=slides.find(x=>x.role==='roadmap');if(r)r.points=roadmapPoints(slides)}
/* ---------- structure rules (also used by the quality gate later) ---------- */
function validate(bp){const out=[],sl=(bp&&bp.slides)||[],ix=r=>sl.findIndex(x=>x.role===r);const w=sl.filter(x=>R[x.role]&&R[x.role].g==='work').length;
 if(!sl.length)return[{lvl:'bad',t:'The blueprint is empty.'}];
 if(sl[0].role!=='cover')out.push({lvl:'bad',t:'The first slide should be the cover.'});
 if(sl[sl.length-1].role!=='closing')out.push({lvl:'bad',t:'The last slide should be the closing slide.'});
 if(ix('intro')<0)out.push({lvl:'warn',t:'There is no intro slide.'});
 if(ix('roadmap')<0)out.push({lvl:'warn',t:'There is no roadmap slide.'});
 else if(ix('intro')>=0&&ix('roadmap')<ix('intro'))out.push({lvl:'warn',t:'The roadmap should come after the intro.'});
 if(w<4)out.push({lvl:'warn',t:'Only '+w+' work slide'+(w===1?'':'s')+'. A full deck has 10 (compact has 4).'});
 if(ix('future')<0)out.push({lvl:'warn',t:'There is no future-goals slide.'});
 if(ix('faq')<0)out.push({lvl:'warn',t:'There is no FAQ slide.'});
 else{if(ix('future')>ix('faq')&&ix('future')>=0)out.push({lvl:'warn',t:'Future goals should come before the FAQ.'});if(ix('faq')>sl.length-2)out.push({lvl:'warn',t:'The FAQ should come before the closing slide.'})}
 sl.forEach((x,i)=>{if(!String(x.title||'').trim())out.push({lvl:'bad',t:'Slide '+(i+1)+' has no title.'});if(x.role!=='cover'&&x.role!=='closing'&&!(x.points||[]).length&&!(x.faq||[]).length)out.push({lvl:'warn',t:'Slide '+(i+1)+' ('+R[x.role].l+') has no points.'})});
 return out}
/* normalise anything (from the AI planner too) into a valid blueprint: keeps the user's/AI text, repairs the structure */
function normalize(plan,b){b=b||P.S.brief;const base=build(b),inc=(plan&&plan.slides)||[];if(!inc.length)return base;
 const used=new Set(),out=base.slides.map((bs,i)=>{let m=inc.findIndex((x,j)=>!used.has(j)&&x.role===bs.role);if(m<0){const sameRoleLeft=false;m=-1}
  if(m<0)return bs;used.add(m);const x=inc[m],o={...bs};
  if(x.title&&String(x.title).trim())o.title=String(x.title).trim().slice(0,90);
  if(Array.isArray(x.points)&&x.points.length)o.points=x.points.map(p=>String(p).trim()).filter(Boolean).slice(0,6);
  if(x.notes)o.notes=String(x.notes).slice(0,900);
  if(x.image&&typeof x.image==='object'){o.image={need:o.image.need||!!(x.image.need&&b.images),prompt:String(x.image.prompt||o.image.prompt).slice(0,300)};if(!b.images)o.image.need=false}
  if(bs.role==='faq'){const f=Array.isArray(x.faq)?x.faq.filter(q=>q&&q.q&&q.a).slice(0,6).map(q=>({q:String(q.q).slice(0,140),a:String(q.a).slice(0,300)})):[];if(f.length>=2)o.faq=f}
  if(x.by)o.by=x.by;return o});
 fixRoadmap(out);return{...base,title:(plan.title&&String(plan.title).slice(0,80))||base.title,slides:out,source:plan.source||base.source}}
P.R=R;P.GROUPS=GROUPS;P.subject=subject;P.buildBlueprint=build;P.validateBlueprint=validate;P.normalizeBlueprint=normalize;P.roadmapPoints=roadmapPoints;P.fixRoadmap=fixRoadmap;
/* ---------- UI ---------- */
const bp=()=>P.S.bp;
const chips=()=>{const sl=bp().slides,c={};sl.forEach(x=>{const g=R[x.role].g;c[g]=(c[g]||0)+1});return Object.entries(GROUPS).filter(([g])=>c[g]).map(([g,l])=>`<span class="pill">${l} · ${c[g]}</span>`).join(' ')};
const GCOL={open:'#2d5bff',work:'#0d9488',future:'#d97706',close:'#7c3aed'};
const ptsText=x=>x.role==='faq'&&x.faq?x.faq.map(f=>f.q+' | '+f.a).join('\n'):(x.points||[]).join('\n');
function row(x,i,n){const d=R[x.role],col=GCOL[d.g];
 return`<div class="card bp-row" data-i="${i}" style="border-left:4px solid ${col}">
 <div class="row" style="justify-content:space-between"><span><b>${i+1}</b> <span class="pill" style="border-color:${col};color:${col}">${esc(d.l)}</span></span>
 <span class="row"><button class="btn keep" data-pro="bp-up" data-i="${i}" ${i<1?'disabled':''} aria-label="Move up">↑</button><button class="btn keep" data-pro="bp-dn" data-i="${i}" ${i>=n-1?'disabled':''} aria-label="Move down">↓</button><button class="btn keep" data-pro="bp-del" data-i="${i}" ${x.role==='cover'||x.role==='closing'?'disabled':''} aria-label="Remove">✕</button></span></div>
 <label>Title<input class="bp-t" value="${esc(x.title)}"></label>
 <label>${x.role==='faq'?'Questions and answers (one per line: question | answer)':'Points (one per line)'}<textarea class="bp-p" rows="${Math.max(3,Math.min(6,(x.points||[]).length+1))}">${esc(ptsText(x))}</textarea></label>
 ${d.vis||x.image.need?`<label class="chk"><input type="checkbox" class="bp-i"${x.image.need?' checked':''}> Image: <input class="bp-ip" value="${esc(x.image.prompt)}" style="flex:1" placeholder="describe the picture"></label>`:''}</div>`}
function draw(el){const b=bp(),v=validate(b),n=b.slides.length;
 el.innerHTML=`<div class="card"><h4>📖 Story blueprint</h4><p><b>${n} slides</b> · ${chips()}</p><p class="note">The deck always tells the story in this order. Edit anything; later steps keep your changes.</p>
 <label>Deck title<input id="bp_title" value="${esc(b.title)}"></label></div>
 ${v.length?`<div class="card">${v.map(x=>`<div class="hl"><i class="${x.lvl==='bad'?'bad':'warn'}">${x.lvl==='bad'?'!':'▲'}</i><div>${esc(x.t)}</div></div>`).join('')}</div>`:`<div class="card"><div class="hl"><i class="ok">✓</i><div><b>Structure is complete</b><small>Cover, intro, roadmap, work slides, future goals, FAQ and closing are all in place.</small></div></div></div>`}
 ${b.slides.map((x,i)=>row(x,i,n)).join('')}
 <div class="card"><h4>＋ Add a slide</h4><div class="row"><select id="bp_addrole" style="flex:1">${Object.entries(R).filter(([k])=>!['cover','closing'].includes(k)).map(([k,d])=>`<option value="${k}">${esc(d.l)} (${GROUPS[d.g]})</option>`).join('')}</select><button class="btn" data-pro="bp-add">Add before the Future goals</button></div></div>`;
 P.foot(`<button class="btn p" data-pro="bp-next">Save and continue →</button><button class="btn" data-pro="bp-regen">↺ Rebuild from brief</button><button class="btn" data-pro="bp-road">Update roadmap</button>`)}
const sync=()=>{const b=bp();if(!b)return;const t=$('#bp_title');if(t)b.title=t.value.trim()||b.title;
 document.querySelectorAll('#pro_b .bp-row').forEach(r=>{const i=+r.dataset.i,x=b.slides[i];if(!x)return;x.title=r.querySelector('.bp-t').value.trim();const ta=r.querySelector('.bp-p').value.split('\n').map(s=>s.trim()).filter(Boolean);
  if(x.role==='faq'){x.faq=ta.map(l=>{const k=l.split('|');return{q:(k[0]||'').trim(),a:(k.slice(1).join('|')||'').trim()}}).filter(f=>f.q);x.points=x.faq.map(f=>f.q)}else x.points=ta;
  const ci=r.querySelector('.bp-i');if(ci){x.image.need=ci.checked;x.image.prompt=r.querySelector('.bp-ip').value.trim()}});P.save()};
P.syncBlueprint=sync;
const ensure=()=>{if(!P.S.bp||!P.S.bp.slides||!P.S.bp.slides.length){P.S.bp=build(P.readBrief?P.S.brief:P.S.brief);P.save()}};
P.ensureBlueprint=ensure;
P.tab('blueprint',{render(el){const b=P.readBrief();if(b.topic.length<8){el.innerHTML=`<div class="card"><h4>Start with the brief</h4><p>Describe your topic first, then the blueprint is built for you.</p></div>`;P.foot(`<button class="btn p" data-pro-go="brief">← Go to the brief</button>`);return}
 if(!P.S.bp||P.S.bp.subject!==subject(b.topic)||P.S.bp.size!==b.size){P.S.bp=build(b);P.save()}
 draw(el);el.oninput=e=>{if(e.target.closest('.bp-row')||e.target.id==='bp_title')sync()};el.onchange=el.oninput}});
const mv=(i,d)=>{sync();const s=bp().slides,j=i+d;if(j<1||j>s.length-2||i<1||i>s.length-2)return;[s[i],s[j]]=[s[j],s[i]];P.save();draw(P.body())};
P.on('bp-up',a=>mv(+a.dataset.i,-1));P.on('bp-dn',a=>mv(+a.dataset.i,1));
P.on('bp-del',a=>{sync();const i=+a.dataset.i,s=bp().slides;if(s[i].role==='cover'||s[i].role==='closing')return;s.splice(i,1);fixRoadmap(s);P.save();draw(P.body());P.status('Slide removed.','ok')});
P.on('bp-add',()=>{sync();const role=$('#bp_addrole').value,b=P.S.brief,s=subject(b.topic),ctx={s,a:b.audience||'the audience',S:cap(s)},d=R[role],s2=bp().slides;
 let at=s2.findIndex(x=>x.role==='future');if(at<0)at=s2.findIndex(x=>x.role==='faq');if(at<0)at=s2.length-1;
 s2.splice(at,0,{id:'x'+Date.now()%1e6+'-'+role,role,title:fill((TITLES[role]&&TITLES[role]._)||d.l,ctx),points:(POINTS[role]?POINTS[role]({purpose:b.purpose,presenter:b.presenter,org:b.org}):[]).map(x=>fill(x,ctx)),notes:fill(d.n,ctx),image:{need:!!(d.img&&b.images),prompt:d.vis?fill(d.vis,ctx):''}});
 fixRoadmap(s2);P.save();draw(P.body());P.status('Added “'+d.l+'”.','ok')});
P.on('bp-regen',()=>{if(!confirm('Rebuild the blueprint from your brief? Your edits on this page will be replaced.'))return;P.S.bp=build(P.readBrief());P.save();draw(P.body());P.status('Blueprint rebuilt.','ok')});
P.on('bp-road',()=>{sync();fixRoadmap(bp().slides);P.save();draw(P.body());P.status('Roadmap updated from the work slides.','ok')});
P.on('bp-next',()=>{sync();const v=validate(bp()).filter(x=>x.lvl==='bad');if(v.length){P.status(v[0].t,'err');return}P.status('Blueprint saved.','ok');const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('blueprint')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx)});
})();
;
/* JS#106 (L17293-17374) */
/* s3_plan.js */
/* ===== Pro Studio · STEP 3 · AI plan: several models plan in parallel, scored, best-of-N merge ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('plan'))return;
const {esc,$}=P;
const ROLES=['cover','intro','roadmap','work','future','faq','closing'];
/* each planner = one provider/model "voice" with its own angle, so the candidates really differ */
const PLANNERS=[
 {id:'claude',name:'Built-in Claude',angle:'strategic and precise',ok:()=>!!(window.claude&&window.claude.complete),run:(s,u)=>window.claude.complete(s+'\n\n'+u)},
 {id:'poll',name:'Pollinations',angle:'story-driven, vivid examples',ok:()=>!!(window.sfFree&&window.sfFree.chat),run:(s,u)=>window.sfFree.chat(s,[{role:'user',content:u}],{provider:'pollinations'})},
 {id:'free',name:'Free chain (Kilo, LLM7, OVH)',angle:'evidence-based, practical steps',ok:()=>!!(window.sfFree&&window.sfFree.chat),run:(s,u)=>window.sfFree.chat(s,[{role:'user',content:u}],{provider:'free'})},
 {id:'local',name:'On-device AI',angle:'short and direct',ok:()=>!!(window.sfFree&&window.sfFree.chat),run:(s,u)=>window.sfFree.chat(s,[{role:'user',content:u}],{provider:'local'})},
 {id:'rules',name:'Offline rules (always works)',angle:'balanced standard structure',ok:()=>true,run:null}
];
const sel=()=>P.S.planSel||(P.S.planSel=['claude','poll','free','rules']);
const sysFor=(b,ang)=>`You plan professional slide decks. Style of thinking: ${ang}. Reply with ONLY valid JSON, no markdown fences.
Shape: {"title":string,"slides":[{"role":one of cover|intro|roadmap|work|future|faq|closing,"title":string,"points":[3-4 short strings],"notes":string,"image":{"need":boolean,"prompt":string}}]}
Order: cover, intro, roadmap, then ${b.size==='compact'?4:10} slides with role "work" (each a different aspect: problem, evidence, method, steps, examples, risks, results...), future, faq (add "faq":[{"q":string,"a":string}] with 4 items), closing.
Write in ${b.lang||'English'}. Tone: ${b.tone}. Detail: ${b.detail}. Image prompts describe a concrete photo scene, no text in the image.`;
const userFor=b=>`Topic: ${b.topic}\nAudience: ${b.audience||'general'}\nGoal: ${b.purpose}\nPresenter: ${b.presenter||'-'} ${b.org||''}`;
function extract(t){t=String(t||'').replace(/```json|```/g,'');const a=t.indexOf('{'),z=t.lastIndexOf('}');if(a<0||z<=a)return null;try{return JSON.parse(t.slice(a,z+1))}catch(e){return null}}
/* the model only knows the role "work"; the blueprint has work1..work10 style roles, so map in order */
function toBlueprint(j,b){if(!j||!Array.isArray(j.slides))return null;
 const base=P.buildBlueprint(b),workRoles=base.slides.filter(s=>P.R[s.role].g==='work').map(s=>s.role);let w=0;
 const slides=j.slides.map(s=>{let r=s.role;if(r==='work')r=workRoles[w++];return r&&P.R[r]?{...s,role:r}:null}).filter(Boolean);
 if(slides.length<5)return null;return P.normalizeBlueprint({title:j.title,slides,source:'ai-plan'},b)}
/* score 0-100: structure, filled points, point length, variety, notes, FAQ, images */
function score(bp){const v=P.validateBlueprint(bp),sl=bp.slides;let s=100;
 v.forEach(x=>s-=x.lvl==='bad'?25:8);
 const pts=sl.filter(x=>x.role!=='cover'&&x.role!=='closing'&&x.role!=='faq');
 pts.forEach(x=>{const n=(x.points||[]).length;if(n<3)s-=3;if(n>5)s-=2;(x.points||[]).forEach(p=>{if(p.length>110)s-=1;if(p.length<12)s-=1})});
 const t=sl.map(x=>x.title.toLowerCase());s-=(t.length-new Set(t).size)*5;
 if(sl.filter(x=>x.notes&&x.notes.length>60).length<sl.length*.6)s-=6;
 const f=sl.find(x=>x.role==='faq');if(!f||!f.faq||f.faq.length<3)s-=6;
 return Math.max(0,Math.min(100,Math.round(s)))}
/* quality of one slide, used to pick the best version of each slide across candidates */
function slideScore(x){let s=0;const p=x.points||[];s+=Math.min(p.length,4)*4;p.forEach(q=>{if(q.length>=18&&q.length<=100)s+=2});if(x.notes&&x.notes.length>60)s+=6;if(x.role==='faq')s+=Math.min((x.faq||[]).length,4)*4;if(x.image&&x.image.prompt&&x.image.prompt.length>25)s+=3;return s}
function merge(cands,b){const ok=cands.filter(c=>c.bp&&c.source!=='rules').sort((a,z)=>z.score-a.score);
 if(ok.length<2)return null;const base=JSON.parse(JSON.stringify(ok[0].bp));let from=0;
 base.slides.forEach((s,i)=>{let best=s,bs=slideScore(s);ok.slice(1).forEach(c=>{const o=c.bp.slides.find(x=>x.role===s.role);if(o){const q=slideScore(o);if(q>bs+4){best=JSON.parse(JSON.stringify(o));bs=q}}});
  if(best!==s){best.id=s.id;base.slides[i]=best;from++}});
 P.fixRoadmap(base.slides);base.source='ai-plan-merged';return{bp:base,from}}
let cands=[],running=false;
const dots=c=>c.state==='run'?'⏳ planning…':c.state==='fail'?'<span class="bad">✕ '+esc(c.err||'failed')+'</span>':c.state==='done'?'<b>'+c.score+'</b>/100 · '+c.bp.slides.length+' slides':'waiting';
function draw(el){const b=P.S.brief,best=cands.filter(c=>c.state==='done').sort((a,z)=>z.score-a.score)[0];
 el.innerHTML=`<div class="card"><h4>🧠 Multi-model planning</h4><p>Several AI models each draft the full story. Every draft is scored on structure, text quality and variety, then the best slides are merged into one plan.</p></div>
 <div class="card"><h4>Planners</h4>${PLANNERS.map(p=>`<label class="chk"><input type="checkbox" class="pl-c" value="${p.id}"${sel().includes(p.id)?' checked':''}${p.ok()?'':' disabled'}> <span><b>${esc(p.name)}</b> <small>${esc(p.angle)}${p.ok()?'':' · not available'}</small></span></label>`).join('')}
 <p class="note">No sign-in or key is needed. Offline rules always run, so a plan is never empty.</p></div>
 ${cands.length?`<div class="card"><h4>Candidates</h4>${cands.map((c,i)=>`<div class="hl"><i>${c===best?'★':i+1}</i><div><b>${esc(c.name)}</b><small>${dots(c)}</small></div>${c.state==='done'?`<button class="btn keep" data-pro="pl-use" data-i="${i}" style="margin-left:auto">Use this</button>`:''}</div>`).join('')}</div>`:''}
 ${P.S.planInfo?`<div class="card"><div class="hl"><i class="ok">✓</i><div><b>Active plan: ${esc(P.S.planInfo)}</b><small>Edit any slide in step 2, or continue to templates.</small></div></div></div>`:''}`;
 P.foot(`<button class="btn p" data-pro="pl-run">${running?'Planning…':'▶ Run AI planning'}</button><button class="btn" data-pro="pl-next">Continue →</button>`);
 el.onchange=e=>{if(e.target.classList.contains('pl-c')){P.S.planSel=[...el.querySelectorAll('.pl-c:checked')].map(x=>x.value);P.save()}}}
P.tab('plan',{render(el){const b=P.readBrief();if(b.topic.length<8){el.innerHTML='<div class="card"><h4>Start with the brief</h4><p>Describe your topic first.</p></div>';P.foot('<button class="btn p" data-pro-go="brief">← Go to the brief</button>');return}draw(el)}});
function adopt(bp,label){P.S.bp={...bp,subject:P.S.bp&&P.S.bp.subject||bp.subject,size:P.S.brief.size};P.S.planInfo=label;P.save()}
P.on('pl-run',async()=>{if(running)return;P.syncBlueprint&&P.S.bp&&P.syncBlueprint();const b=P.readBrief();
 const chosen=PLANNERS.filter(p=>sel().includes(p.id)&&p.ok());if(!chosen.length){P.status('Pick at least one planner.','err');return}
 running=true;P.lock(true);const el=P.body();
 cands=chosen.map(p=>({id:p.id,name:p.name,state:'run',source:p.id}));draw(el);
 await Promise.all(chosen.map(async(p,i)=>{const c=cands[i];try{
   if(p.id==='rules')c.bp=P.buildBlueprint(b);
   else{const raw=await Promise.race([p.run(sysFor(b,p.angle),userFor(b)),new Promise((_,no)=>setTimeout(()=>no(new Error('timed out')),90000))]);
    c.bp=toBlueprint(extract(raw),b);if(!c.bp)throw new Error('unreadable reply')}
   c.score=score(c.bp);c.state='done'}catch(e){c.state='fail';c.err=String(e&&e.message||e).slice(0,40)}
  if(P.S.tab==='plan')draw(P.body());P.status(cands.filter(x=>x.state!=='run').length+' of '+cands.length+' planners finished…')}));
 running=false;P.lock(false);
 const done=cands.filter(c=>c.state==='done');
 if(!done.length){P.status('No planner finished. Try again.','err');draw(P.body());return}
 const m=merge(done,b);
 if(m){const mc={id:'merge',name:'Best-of-'+done.length+' merge',state:'done',bp:m.bp,source:'merge',score:score(m.bp)};cands.unshift(mc);
  const top=done.slice().sort((a,z)=>z.score-a.score)[0];
  if(mc.score>=top.score){adopt(m.bp,'merged from '+done.length+' models ('+mc.score+'/100)');P.status('Merged plan ready: '+mc.score+'/100, '+m.from+' slides taken from other models.','ok')}
  else{adopt(top.bp,top.name+' ('+top.score+'/100)');P.status('Best single plan chosen: '+top.name+'.','ok')}}
 else{const top=done.slice().sort((a,z)=>z.score-a.score)[0];adopt(top.bp,top.name+' ('+top.score+'/100)');P.status('Plan ready from '+top.name+'.','ok')}
 draw(P.body())});
P.on('pl-use',a=>{const c=cands[+a.dataset.i];if(!c||!c.bp)return;adopt(c.bp,c.name+' ('+c.score+'/100)');P.status('Using '+c.name+'.','ok');draw(P.body())});
P.on('pl-next',()=>{const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('plan')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx);else P.go('blueprint')});
P.planScore=score;P.mergePlans=merge;
})();
;
/* JS#107 (L17376-17428) */
/* s4_match.js */
/* ===== Pro Studio · STEP 4 · template matching: best template for every slide, with variety ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('match'))return;
const {esc,$}=P;
const D=()=>window.sfDirector,TT=()=>{try{return T}catch(e){return{}}};
const split=s=>{const m=String(s).match(/^(.{2,48}?)\s*(?::|\s[–—-]\s)\s*(.+)$/);return m?{h:m[1].trim(),t:m[2].trim()}:null};
const NUM=/[$€£]?\d[\d.,]*\s?(?:%|x|k|m|bn|million|billion)?/i;
/* turn a blueprint slide into the content shape the template ranker understands */
function content(x){const d=P.R[x.role],pts=(x.points||[]).filter(Boolean),c={title:x.title,subtitle:'',items:[],paragraphs:[],quote:null,table:null,chart:false};
 const sh=d.shape;
 if(x.role==='faq'&&x.faq)c.items=x.faq.map(f=>({h:f.q,t:f.a}));
 else if(sh==='title'){c.subtitle=pts[0]||'';c.items=[]}
 else if(sh==='prose')c.paragraphs=pts;
 else if(sh==='table'){const rows=pts.map(p=>{const s=split(p);return s?[s.h,s.t]:[p,'']});if(rows.length>=2)c.table={rows:[['Item','Detail'],...rows]};else c.items=pts.map(t=>({t}))}
 else if(sh==='stats'){const it=pts.map(p=>{const s=split(p),m=p.match(NUM);return m?{v:m[0].trim(),h:s?s.h:'',t:s?s.t:p.replace(m[0],'').trim()}:null});
  if(it.filter(Boolean).length>=2)c.items=it.filter(Boolean);else c.items=pts.map(p=>split(p)||{t:p})}
 else c.items=pts.map(p=>{const s=split(p);return s||(sh==='steps'||sh==='timeline'?{h:p.split(' ').slice(0,3).join(' '),t:p}:{t:p})});
 return c}
const CATS=()=>{const o=['Auto'],seen=new Set();try{const t=TT();Object.keys(t).forEach(k=>{const c=t[k]&&t[k].c;if(c&&!seen.has(c)&&!t[k].deck){seen.add(c);o.push(c)}})}catch(e){}return o};
function pickAll(bp,mode,fam){const dr=D();if(!dr||!dr.rank||!dr.cshape)throw new Error('Template engine is not ready yet. Wait a few seconds and try again.');
 const used=new Map(),T0=TT(),out=[],famUse={};
 bp.slides.forEach(x=>{const c=content(x),sh=dr.cshape(c);
  let top=dr.rank(sh,[]),sc=top.map(r=>{const t=T0[r.k]||{};let s=r.sc-(used.get(r.k)||0)*3;
   if(mode==='consistent'&&famUse.cat&&t.c===famUse.cat)s+=1.5;if(fam&&fam!=='Auto'&&t.c===fam)s+=3;
   if(mode==='variety'){const n=famUse[t.c]||0;s-=n*.4}return{k:r.k,sc:Math.round(s*10)/10,n:t.n||r.k,c:t.c||'Core'}}).sort((a,b)=>b.sc-a.sc);
  const w=sc[0];if(w){used.set(w.k,(used.get(w.k)||0)+1);famUse[w.c]=(famUse[w.c]||0)+1;if(!famUse.cat)famUse.cat=w.c}
  out.push({id:x.id,kind:sh.kind,key:w&&w.k,name:w&&w.n,cat:w&&w.c,sc:w&&w.sc,alts:sc.slice(0,5)})});
 return out}
const get=()=>P.S.match||(P.S.match={mode:'variety',fam:'Auto',picks:[]});
function why(m){return m.kind==='title'?'big title layout':m.kind==='stats'?'built for numbers':m.kind==='table'?'clean table':m.kind==='prose'?'room for paragraphs':m.kind==='cards'?'cards with heading + text':m.kind==='bullets'?'clear bullet list':'fits the content'}
function draw(el){const b=P.S.bp,M=get();
 if(!b||!b.slides||!b.slides.length){el.innerHTML='<div class="card"><h4>No story yet</h4><p>Build the blueprint in step 2 (or run AI planning in step 3) first.</p></div>';P.foot('<button class="btn p" data-pro-go="blueprint">← Go to the story</button>');return}
 const n=M.picks.filter(p=>p.key).length;
 el.innerHTML=`<div class="card"><h4>🎯 Template matching</h4><p>Each slide's content is analysed (title, cards, steps, numbers, table, prose) and matched against the full template library. Repeats are penalised so the deck stays varied.</p>
 <div class="r2"><label>Variety<select id="m_mode"><option value="variety"${M.mode==='variety'?' selected':''}>Varied (different look per slide)</option><option value="consistent"${M.mode==='consistent'?' selected':''}>Consistent (one template family)</option></select></label>
 <label>Favour category<select id="m_fam">${CATS().map(c=>`<option${c===M.fam?' selected':''}>${esc(c)}</option>`).join('')}</select></label></div></div>
 ${M.picks.length?`<div class="card"><h4>${n} of ${b.slides.length} slides matched</h4>${M.picks.map((p,i)=>{const s=b.slides.find(x=>x.id===p.id)||{},col=P.R[s.role]?'':'';return`<div class="hl"><i>${i+1}</i><div style="flex:1;min-width:0"><b>${esc(s.title||'')}</b><small>${esc(P.R[s.role]?P.R[s.role].l:'')} · ${esc(why(p))}</small>
  <select class="m_alt" data-i="${i}" style="margin-top:4px">${p.alts.map(a=>`<option value="${esc(a.k)}"${a.k===p.key?' selected':''}>${esc(a.n)} · ${esc(a.c)} · ${a.sc}</option>`).join('')}</select></div></div>`}).join('')}</div>`:''}`;
 P.foot(`<button class="btn p" data-pro="mt-run">${M.picks.length?'↺ Re-match all':'▶ Match templates'}</button><button class="btn" data-pro="mt-next">Continue →</button>`);
 el.onchange=e=>{const t=e.target;if(t.id==='m_mode'){M.mode=t.value;P.save()}else if(t.id==='m_fam'){M.fam=t.value;P.save()}
  else if(t.classList.contains('m_alt')){const p=M.picks[+t.dataset.i],a=p.alts.find(z=>z.k===t.value);if(a){p.key=a.k;p.name=a.n;p.cat=a.c;p.sc=a.sc;P.save();P.status('Template changed.','ok')}}}}
P.tab('match',{render(el){draw(el)}});
P.on('mt-run',()=>{const b=P.S.bp,M=get();if(!b||!b.slides)return;try{if(P.syncBlueprint)P.syncBlueprint()}catch(e){}
 M.picks=pickAll(b,M.mode,M.fam);b.slides.forEach(x=>{const p=M.picks.find(z=>z.id===x.id);if(p)x.tpl=p.key});P.save();
 const miss=M.picks.filter(p=>!p.key).length,cats=new Set(M.picks.map(p=>p.cat)).size;
 P.status(miss?miss+' slide(s) had no match; try another category.':'Matched '+M.picks.length+' slides across '+cats+' template families.',miss?'err':'ok');draw(P.body())});
P.on('mt-next',()=>{const M=get();if(!M.picks.length){P.status('Run the matching first.','err');return}const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('match')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx);else P.status('Matching saved. Step 5 arrives next.','ok')});
P.slideContent=content;P.matchTemplates=pickAll;
})();
;
/* JS#108 (L17430-17497) */
/* s5_write.js */
/* ===== Pro Studio · STEP 5 · write: detailed text + speaker notes, then build the real deck ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('write'))return;
const {esc,$}=P;
const LEN={concise:['5-9 words','2 short sentences'],balanced:['9-16 words','3 sentences'],detailed:['14-24 words','4-5 sentences']};
const SH={cards:'each point "Heading: one explaining sentence"',columns:'each point "Heading: one explaining sentence"',steps:'each point "Step name: what to do"',timeline:'each point "Stage or date: what happens"',stats:'each point "Label: value" where the value is a number only if it comes from the brief; otherwise write a clear placeholder like [X%] to be filled in',table:'each point "Item: detail"',bullets:'plain bullet sentences',prose:'full short paragraphs'};
async function ask(sys,usr){const tries=[];
 if(window.claude&&window.claude.complete)tries.push(()=>window.claude.complete(sys+'\n\n'+usr));
 if(window.sfFree&&window.sfFree.chat){tries.push(()=>window.sfFree.chat(sys,[{role:'user',content:usr}],{provider:'free'}));tries.push(()=>window.sfFree.chat(sys,[{role:'user',content:usr}],{provider:'pollinations'}))}
 for(const f of tries){try{const r=await Promise.race([f(),new Promise((_,no)=>setTimeout(()=>no(0),80000))]);const t=String(r||'').replace(/```json|```/g,''),a=t.indexOf('['),z=t.lastIndexOf(']');if(a>=0&&z>a){const j=JSON.parse(t.slice(a,z+1));if(Array.isArray(j)&&j.length)return j}}catch(e){}}
 return null}
function sysFor(b){const d=LEN[b.detail]||LEN.balanced;return `You write the final text of professional slides. Language: ${b.lang||'English'}. Tone: ${b.tone}. Audience: ${b.audience||'general'}. Goal: ${b.purpose}.
Reply with ONLY a JSON array: [{"i":number,"points":[3 to 5 strings],"notes":string,"faq":[{"q":string,"a":string}] (only for the faq slide, 4 items)}].
Each point is ${d[0]}. Speaker notes are ${d[1]}, spoken style, with one concrete example or transition to the next slide. Follow each slide's format hint. Be specific to the topic, never generic filler. Never invent statistics, quotes or sources.`}
function usrFor(b,bp,idx){return `Deck: ${bp.title}\nTopic: ${b.topic}\nFull story order: ${bp.slides.map((x,i)=>(i+1)+'.'+x.title).join(' | ')}\n\nWrite these slides:\n`+idx.map(i=>{const x=bp.slides[i],d=P.R[x.role];return `#${i} role=${d.l}; title="${x.title}"; format: ${x.role==='faq'?'4 audience questions with short answers':SH[d.shape]||'bullets'}; draft: ${(x.points||[]).join(' / ')}`}).join('\n')}
const clean=a=>(Array.isArray(a)?a:[]).map(s=>String(s).trim()).filter(Boolean).slice(0,6);
let running=false,prog=0;
function bar(){const e=$('#w_bar');if(e)e.style.width=prog+'%'}
async function writeAll(){const b=P.readBrief(),bp=P.S.bp;if(!bp||!bp.slides)return;try{P.syncBlueprint&&P.syncBlueprint()}catch(e){}
 const idx=bp.slides.map((x,i)=>i),groups=[];for(let i=0;i<idx.length;i+=4)groups.push(idx.slice(i,i+4));
 let ok=0,miss=0;prog=0;P.lock(true);running=true;
 for(let g=0;g<groups.length;g++){P.status('Writing slides '+(groups[g][0]+1)+' to '+(groups[g][groups[g].length-1]+1)+' of '+idx.length+'…');
  const r=await ask(sysFor(b),usrFor(b,bp,groups[g]));
  if(r)r.forEach(o=>{const x=bp.slides[+o.i];if(!x||!groups[g].includes(+o.i))return;const p=clean(o.points);
   if(x.role!=='cover'&&x.role!=='closing'&&p.length>=2)x.points=p;else if((x.role==='cover'||x.role==='closing')&&p.length)x.points=p.slice(0,1);
   if(o.notes&&String(o.notes).length>30)x.notes=String(o.notes).slice(0,1200);
   if(x.role==='faq'&&Array.isArray(o.faq)){const f=o.faq.filter(q=>q&&q.q&&q.a).slice(0,6).map(q=>({q:String(q.q).slice(0,140),a:String(q.a).slice(0,320)}));if(f.length>=3){x.faq=f;x.points=f.map(q=>q.q)}}
   x.written=true;ok++});
  else miss+=groups[g].length;
  prog=Math.round((g+1)/groups.length*100);bar();P.S.bp=bp;P.save()}
 running=false;P.lock(false);return{ok,miss}}
const need=x=>!x.written;
function build(replace){const bp=P.S.bp,D=window.sfDirector,TT=T,out=[],warn=[];
 bp.slides.forEach((x,i)=>{const t=TT[x.tpl];if(!t||typeof t.h!=='string'){warn.push('Slide '+(i+1)+': no template, skipped');return}
  const c=P.slideContent(x);if(x.role==='cover'&&!c.subtitle)c.subtitle=[P.S.brief.presenter,P.S.brief.org].filter(Boolean).join(' · ');
  if(x.role==='closing'&&!c.subtitle)c.subtitle=[P.S.brief.presenter,P.S.brief.org].filter(Boolean).join(' · ')||'Thank you';
  let h;try{const f=D.fillHtml(t.h,c);h=f.h;if(f.rep&&f.rep.warn&&f.rep.warn.length)warn.push('Slide '+(i+1)+': '+f.rep.warn[0])}catch(e){warn.push('Slide '+(i+1)+': could not fill ('+(e.message||e)+')');return}
  out.push({h,n:x.notes||'',ip:x.image&&x.image.need?x.image.prompt:'',bpid:x.id})});
 if(!out.length)throw new Error('Nothing could be built. Run template matching in step 4 first.');
 if(replace){deck.slides.splice(0,deck.slides.length,...out);deck.name=bp.title||deck.name}else deck.slides.push(...out);
 cur=replace?0:deck.slides.length-out.length;
 try{for(let i=0;i<deck.slides.length;i++)if(deck.slides[i].bpid)D.fitSlide(i)}catch(e){}
 render();flushSave();return{n:out.length,warn}}
function draw(el){const bp=P.S.bp;
 if(!bp||!bp.slides){el.innerHTML='<div class="card"><h4>No story yet</h4><p>Build the story first.</p></div>';P.foot('<button class="btn p" data-pro-go="blueprint">← Go to the story</button>');return}
 const done=bp.slides.filter(x=>x.written).length,tp=bp.slides.filter(x=>x.tpl).length,b=P.S.brief;
 el.innerHTML=`<div class="card"><h4>✍️ Write the full text</h4><p>Every slide gets sharper points and spoken <b>speaker notes</b>, written for <b>${esc(b.audience||'your audience')}</b> at <b>${esc(b.detail)}</b> detail. Your story order never changes.</p>
 <div style="height:8px;border-radius:99px;background:var(--ul);overflow:hidden;margin-top:6px"><div id="w_bar" style="height:100%;width:${done===bp.slides.length?100:prog}%;background:var(--up)"></div></div>
 <p class="note">${done} of ${bp.slides.length} slides written · ${tp} have a template</p></div>
 ${P.S.writeNote?`<div class="card"><div class="hl"><i class="ok">✓</i><div>${esc(P.S.writeNote)}</div></div></div>`:''}
 <div class="card"><h4>🏗️ Build the deck</h4><p>Puts the written text into the matched templates as real, editable slides, with notes attached. Image slots are filled in step 6.</p>
 ${tp<bp.slides.length?`<p class="warn">${bp.slides.length-tp} slides have no template. Run step 4 first.</p>`:''}</div>
 ${(P.S.buildWarn||[]).length?`<div class="card"><h4>Build notes</h4>${P.S.buildWarn.slice(0,8).map(w=>`<div class="hl"><i class="warn">▲</i><div>${esc(w)}</div></div>`).join('')}</div>`:''}`;
 P.foot(`<button class="btn p" data-pro="wr-write">${done?'↺ Rewrite text':'▶ Write all slides'}</button><button class="btn p" data-pro="wr-build">Build deck →</button><button class="btn" data-pro="wr-next">Continue →</button>`)}
P.tab('write',{render(el){draw(el)}});
P.on('wr-write',async()=>{if(running)return;const r=await writeAll();if(!r)return;
 P.S.writeNote=r.ok?`Wrote ${r.ok} slides.`+(r.miss?` ${r.miss} slides kept their draft text because no model answered.`:''):'';
 P.status(r.ok?(r.miss?'Some slides kept the draft. Run again to retry.':'All slides written.'):'No model answered. Your draft text is unchanged. Try again.',r.ok?'ok':'err');P.save();draw(P.body())});
P.on('wr-build',()=>{const bp=P.S.bp;if(!bp)return;if(bp.slides.some(need)&&!confirm('Some slides still have draft text. Build anyway?'))return;
 const replace=deck.slides.length<=1||confirm('Replace the current slides with the new deck?\n\nOK = replace (a restore point is kept automatically)\nCancel = add after the current slides');
 const r=build(replace);P.S.buildWarn=r.warn;P.save();P.status('Built '+r.n+' slides'+(r.warn.length?' with '+r.warn.length+' note(s).':'.'),r.warn.length?'':'ok');draw(P.body())});
P.on('wr-next',()=>{const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('write')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx);else P.status('Text saved. Step 6 arrives next.','ok')});
P.buildDeck=build;
})();
;
/* JS#109 (L17499-17555) */
/* s6_images.js */
/* ===== Pro Studio · STEP 6 · images: multi-provider pipeline with fallback, style looks and credits ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('images'))return;
const {esc,$}=P;
const PROV=[['pollinations','Pollinations','AI-generated, best quality'],['horde','AI Horde','AI-generated, community GPUs, slower'],['commons','Wikimedia photos','real photos, credit required'],['openverse','Openverse','open-licensed photos, credit required'],['wikipedia','Wikipedia','topic photos'],['art','Offline art','always works, abstract']];
const LOOKS={photo:['Realistic photo','professional photograph, natural light, sharp focus, high detail'],flat:['Flat illustration','clean flat vector illustration, modern colours, simple shapes'],render:['3D render','soft 3D render, smooth lighting, minimal background'],abstract:['Abstract minimal','abstract minimal composition, soft gradients, geometric shapes'],docu:['Documentary','candid documentary photo, authentic, shallow depth of field']};
const st=()=>P.S.img||(P.S.img={prov:['pollinations','commons','openverse','art'],look:'photo',only:'all',log:[]});
let run=false,stop=false;
const prompt=(x,look)=>{const s=String(x||'').replace(/\s+/g,' ').trim();return s+', '+LOOKS[look][1]+', no text, no letters, no watermark, no logo'};
const query=(x)=>{const sub=P.S.bp&&P.S.bp.subject||'';const k=String(x||'').replace(/[^\p{L}\p{N} ]+/gu,' ').split(/\s+/).filter(w=>w.length>3).slice(0,4).join(' ');return(sub?sub.split(' ').slice(0,3).join(' ')+' ':'')+k};
function size(s,el){if(!el)return[1280,720];const m=(el.getAttribute('style')||'').match(/width:\s*(\d+)px[^]*?height:\s*(\d+)px/);if(m){const w=+m[1],h=+m[2],r=w/h;return r>1.4?[1024,576]:r<.8?[576,1024]:[768,768]}return[1024,576]}
async function make(x,sz,S){const dead={};let last='';
 for(const id of S.prov){if(stop)throw new Error('Stopped');const txt=(id==='commons'||id==='openverse'||id==='wikipedia')?query(x):prompt(x,S.look);
  try{const r=await Promise.race([window.sfFree.image(txt,sz[0],sz[1],{img:id,dead,cancel:()=>stop}),new Promise((_,no)=>setTimeout(()=>no(new Error('timed out')),70000))]);if(r&&r.src)return r}catch(e){last=String(e&&e.message||e)}}
 if(!S.prov.includes('art')){try{return await window.sfFree.image(x,sz[0],sz[1],{img:'art'})}catch(e){}}
 throw new Error(last||'no provider answered')}
function place(s,r,alt){const d=document.createElement('div');d.innerHTML=s.h;const slot=[...d.querySelectorAll('.imgslot')].find(e=>!e.querySelector('img'))||d.querySelector('.imgslot');
 if(slot){slot.innerHTML=`<img src="${r.src}" alt="${esc(alt)}">`;s.h=d.innerHTML;return'slot'}
 const S1=d.querySelector('.s');if(!S1)return null;
 S1.style.cssText+=`;background:url(${r.src}) center/cover no-repeat;color:#fff`;S1.dataset.bgi='1';S1.insertAdjacentHTML('afterbegin','<div style="position:absolute;inset:0;background:#0009;z-index:-1"></div>');s.h=d.innerHTML;return'bg'}
const targets=()=>deck.slides.map((s,i)=>({s,i})).filter(o=>o.s.ip);
function title(s){const d=document.createElement('div');d.innerHTML=s.h;const h=d.querySelector('h1,h2');return h?h.textContent.trim().slice(0,50):'Slide'}
async function one(o,S){const el=(()=>{const d=document.createElement('div');d.innerHTML=o.s.h;return d.querySelector('.imgslot')})();
 const r=await make(o.s.ip,size(o.s,el),S);const how=place(o.s,r,o.s.ip);if(!how)throw new Error('no place for a picture');
 o.s.imgBy=r.by;o.s.imgDone=1;return{by:r.by,how}}
function draw(el){const S=st(),T0=targets(),done=T0.filter(o=>o.s.imgDone).length,b=P.S.brief;
 el.innerHTML=`<div class="card"><h4>🖼️ Image pipeline</h4><p>Each slide's image prompt is sent to your providers <b>in order</b>. If one is down or slow, the next one takes over, so a slide never stays empty. No key or sign-in is needed.</p></div>
 ${b.images?'':'<div class="card"><p class="warn">Images are switched off in your brief. Turn them on in step 1.</p></div>'}
 <div class="card"><h4>Providers (in this order)</h4>${PROV.map(([id,n,d])=>`<label class="chk"><input type="checkbox" class="im-p" value="${id}"${S.prov.includes(id)?' checked':''}> <span><b>${n}</b> <small>${d}</small></span></label>`).join('')}</div>
 <div class="card"><div class="r2"><label>Look<select id="im_look">${Object.entries(LOOKS).map(([k,v])=>`<option value="${k}"${S.look===k?' selected':''}>${v[0]}</option>`).join('')}</select></label>
 <label>Slides<select id="im_only"><option value="all"${S.only==='all'?' selected':''}>All that need a picture</option><option value="todo"${S.only==='todo'?' selected':''}>Only slides without one yet</option></select></label></div></div>
 <div class="card"><h4>${done} of ${T0.length} pictures placed</h4>${T0.length?T0.map(o=>`<div class="hl"><i class="${o.s.imgDone?'ok':''}">${o.s.imgDone?'✓':'·'}</i><div style="flex:1;min-width:0"><b>${o.i+1}. ${esc(title(o.s))}</b><small>${esc(o.s.imgDone?'from '+o.s.imgBy:o.s.ip.slice(0,70))}</small></div><button class="btn keep" data-pro="im-one" data-i="${o.i}">${o.s.imgDone?'New':'Make'}</button></div>`).join(''):'<p class="note">No slides with image prompts yet. Build the deck in step 5 first.</p>'}</div>
 ${(S.log||[]).length?`<div class="card"><h4>Notes</h4>${S.log.slice(0,6).map(w=>`<div class="hl"><i class="warn">▲</i><div>${esc(w)}</div></div>`).join('')}</div>`:''}`;
 P.foot(`<button class="btn p ${run?'keep stop':''}" data-pro="${run?'im-stop':'im-run'}"${run?' style="background:#e11d48;border-color:#e11d48"':''}>${run?'■ Stop':'▶ Make all pictures'}</button><button class="btn" data-pro="im-next">Continue →</button>`);
 el.onchange=e=>{const t=e.target;if(t.classList.contains('im-p')){const sel=[...el.querySelectorAll('.im-p:checked')].map(x=>x.value);S.prov=PROV.map(p=>p[0]).filter(id=>sel.includes(id));if(!S.prov.length){S.prov=['art'];t.checked=false}P.save()}else if(t.id==='im_look'){S.look=t.value;P.save()}else if(t.id==='im_only'){S.only=t.value;P.save()}}}
P.tab('images',{render(el){draw(el)}});
P.on('im-run',async()=>{if(run)return;const S=st();if(!window.sfFree||!window.sfFree.image){P.status('The image engine is not available.','err');return}
 let T0=targets();if(S.only==='todo')T0=T0.filter(o=>!o.s.imgDone);if(!T0.length){P.status(targets().length?'Every slide already has a picture.':'Build the deck in step 5 first.',targets().length?'ok':'err');return}
 run=true;stop=false;S.log=[];P.lock(true);draw(P.body());let ok=0;const by={};
 for(let k=0;k<T0.length;k++){if(stop)break;const o=T0[k];P.status('Picture '+(k+1)+' of '+T0.length+': slide '+(o.i+1)+'…');
  try{const r=await one(o,S);ok++;by[r.by]=(by[r.by]||0)+1;if(k%3===2)render()}catch(e){S.log.push('Slide '+(o.i+1)+': '+String(e&&e.message||e).slice(0,80))}
  P.save();if(P.S.tab==='images'){const b=P.body(),top=b.scrollTop;draw(b);b.scrollTop=top}}
 run=false;P.lock(false);render();flushSave();
 const mix=Object.entries(by).map(([n,c])=>n+' '+c).join(', ');
 P.status(stop?'Stopped after '+ok+' pictures.':ok?'Placed '+ok+' pictures ('+mix+').'+(S.log.length?' '+S.log.length+' failed.':''):'No picture could be made. Check your connection.',ok?'ok':'err');draw(P.body())});
P.on('im-stop',()=>{stop=true;P.status('Stopping…')});
P.on('im-one',async a=>{if(run)return;const S=st(),i=+a.dataset.i,s=deck.slides[i];if(!s||!s.ip)return;run=true;stop=false;P.lock(true);P.status('Making a picture for slide '+(i+1)+'…');
 try{if(s.imgDone){const d=document.createElement('div');d.innerHTML=s.h;d.querySelectorAll('.imgslot img').forEach(e=>e.remove());s.h=d.innerHTML}
  const r=await one({s,i},S);render();flushSave();P.status('Slide '+(i+1)+': picture from '+r.by+'.','ok')}catch(e){P.status('Slide '+(i+1)+': '+String(e&&e.message||e).slice(0,80),'err')}
 run=false;P.lock(false);draw(P.body())});
P.on('im-next',()=>{const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('images')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx);else P.status('Images saved. Step 7 arrives next.','ok')});
P.imageCredits=()=>deck.slides.flatMap((s,i)=>{const o=[];if(s.imgBy)o.push({slide:i+1,provider:s.imgBy,page:s.imgPage||''});if(s.wikiTxt)o.push({slide:i+1,provider:'Wikipedia article '+s.wikiTxt+' (text, CC BY-SA 4.0)',page:s.wikiPage||'',text:1});return o});
})();
;
/* JS#110 (L17556-17644) */
/* s7_style.js */
/* ===== Pro Studio · STEP 7 · style: professional style packs (colours, fonts, spacing, footer) applied through Design Studio ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('style'))return;
const {esc,$}=P;
const F={serif:"Georgia,serif",sans:"'Trebuchet MS',sans-serif",black:"'Arial Black',Impact,sans-serif",mono:"'Courier New',monospace",pal:"'Palatino Linotype',serif",verd:"Verdana,sans-serif",times:"'Times New Roman',serif",sys:"system-ui,sans-serif"};
/* every pack is a complete Design Studio config, so nothing else in the app needs to change */
const PACKS=[
 {id:'executive',n:'Executive',d:'Clean white, navy text, blue accent. Calm and trustworthy.',best:'reports, business reviews, proposals',tags:'report business review proposal finance corporate quarterly management',
  c:{b1:'#ffffff',b2:'#ffffff',bm:'s',fg:'#1b2a41',ac:'#0b5ed7',ac2:'#00a389',hf:F.serif,bf:F.verd,hc:'#1b2a41',hcu:0,up:0,hw:'700',ls:0,ts:100,pm:100,rad:10,pt:'lines',po:4}},
 {id:'boardroom',n:'Boardroom Dark',d:'Deep navy with bright blue and violet. Strong on projectors.',best:'strategy, technology, big rooms',tags:'strategy technology cloud security ai data engineering board executive',
  c:{b1:'#0b1220',b2:'#18284a',bm:'g',ang:135,fg:'#f1f5f9',ac:'#38bdf8',ac2:'#a78bfa',hf:F.serif,bf:F.sans,hc:'#ffffff',hcu:0,up:0,hw:'700',ls:0,ts:100,pm:100,rad:12,pt:'',po:8}},
 {id:'investor',n:'Investor Pitch',d:'Black, bold uppercase headings, lime and cyan accents.',best:'pitches, startups, launches',tags:'pitch startup investor launch sell product growth funding',
  c:{b1:'#0a0a0a',b2:'#1c1c1c',bm:'g',ang:160,fg:'#f5f5f5',ac:'#c6ff3d',ac2:'#22d3ee',hf:F.black,bf:F.sans,hc:'#ffffff',hcu:1,up:1,hw:'900',ls:1,ts:92,pm:100,rad:8,pt:'',po:8}},
 {id:'academic',n:'Academic Classic',d:'Warm paper, serif type, burgundy accent. Reads like a journal.',best:'research, lectures, thesis talks',tags:'academic research study science thesis lecture university evidence history',
  c:{b1:'#fbf7ef',b2:'#fbf7ef',bm:'s',fg:'#2b2320',ac:'#7a1f2b',ac2:'#b08d2a',hf:F.pal,bf:F.pal,hc:'#2b2320',hcu:0,up:0,hw:'700',ls:0,ts:98,pm:104,rad:6,pt:'',po:6}},
 {id:'health',n:'Clean Care',d:'Bright white, soft teal and blue, rounded cards. Friendly and clear.',best:'healthcare, wellness, public services',tags:'health medical hospital patient care wellness community public service nonprofit',
  c:{b1:'#f7fdfc',b2:'#f7fdfc',bm:'s',fg:'#13333a',ac:'#0e9aa7',ac2:'#3b82f6',hf:F.sans,bf:F.sans,hc:'#0b4a54',hcu:1,up:0,hw:'700',ls:0,ts:100,pm:100,rad:20,pt:'dots',po:5}},
 {id:'classroom',n:'Bright Classroom',d:'Warm cream with orange and teal. Big friendly type for learning.',best:'teaching, training, beginners',tags:'teach training education school students beginners kids learn workshop simple',
  c:{b1:'#fff8e6',b2:'#fff8e6',bm:'s',fg:'#2d2a26',ac:'#ea580c',ac2:'#0d9488',hf:F.sans,bf:F.sans,hc:'#9a3412',hcu:1,up:0,hw:'900',ls:0,ts:106,pm:96,rad:22,pt:'dots',po:6}},
 {id:'creative',n:'Creative Sunrise',d:'Warm gradient with white type and generous rounding.',best:'brand, marketing, events, stories',tags:'creative marketing brand event story design campaign social media fashion',
  c:{b1:'#ff9966',b2:'#ff5e62',bm:'g',ang:160,fg:'#ffffff',ac:'#fff1a8',ac2:'#3b0a45',hf:F.serif,bf:F.sans,hc:'#ffffff',hcu:0,up:0,hw:'700',ls:0,ts:100,pm:100,rad:24,pt:'',po:8}},
 {id:'techgrid',n:'Tech Grid',d:'Graphite with a fine grid, monospace headings, mint accent.',best:'engineering, product, developer talks',tags:'engineering developer code software api product architecture devops technical',
  c:{b1:'#111418',b2:'#1d232b',bm:'g',ang:145,fg:'#e8edf2',ac:'#5eead4',ac2:'#60a5fa',hf:F.mono,bf:F.sys,hc:'#ffffff',hcu:0,up:0,hw:'700',ls:0,ts:94,pm:100,rad:6,pt:'grid',po:6}}
];
const byId=id=>PACKS.find(p=>p.id===id);
const st=()=>P.S.sty||(P.S.sty={pack:'',foot:'',num:true,wm:false,resetSlides:true,applied:''});
/* ---------- helpers ---------- */
const lum=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return(hi+.05)/(lo+.05)};
const worst=c=>Math.min(ratio(c.fg,c.b1),ratio(c.fg,c.bm==='g'?c.b2:c.b1));
const accRatio=c=>Math.min(ratio(c.ac,c.b1),ratio(c.ac,c.bm==='g'?c.b2:c.b1));
const bgOf=c=>c.bm==='g'?`linear-gradient(${c.ang||135}deg,${c.b1},${c.b2})`:c.b1;
function recommend(){const b=P.S.brief||{},bp=P.S.bp||{};
 const text=[b.topic,b.audience,b.purpose,b.tone,bp.title,b.org].join(' ').toLowerCase();
 const sc=PACKS.map(p=>{let s=0;p.tags.split(' ').forEach(t=>{if(text.includes(t))s+=2});
  if(b.purpose==='pitch'&&p.id==='investor')s+=4;if(b.purpose==='teach'&&p.id==='classroom')s+=4;if(b.purpose==='report'&&p.id==='executive')s+=3;
  if(b.purpose==='persuade'&&(p.id==='boardroom'||p.id==='investor'))s+=1;if(b.purpose==='proposal'&&p.id==='executive')s+=2;
  if(b.tone==='academic'&&p.id==='academic')s+=4;if(b.tone==='friendly'&&(p.id==='health'||p.id==='classroom'))s+=2;if(b.tone==='story'&&p.id==='creative')s+=2;if(b.tone==='simple'&&p.id==='classroom')s+=2;
  if(b.tone==='professional'&&(p.id==='executive'||p.id==='boardroom'))s+=1;
  return{p,s}}).sort((a,b)=>b.s-a.s);
 return sc[0].s>0?sc[0].p:byId('executive')}
function swatch(p){const c=p.c;return`<div style="border-radius:8px;overflow:hidden;border:1px solid var(--ul);background:${bgOf(c)};color:${c.fg};padding:9px 11px;min-height:74px;position:relative">
 <div style="font:${c.hw||700} ${c.hcu||c.up?13:15}px/1.15 ${c.hf};color:${c.hcu?c.hc:c.fg};${c.up?'text-transform:uppercase;letter-spacing:.04em;':''}margin-bottom:4px">Heading sample</div>
 <div style="font:11px/1.3 ${c.bf};opacity:.9">Body text sits here with a clear point.</div>
 <div style="display:flex;gap:4px;margin-top:7px"><i style="width:34px;height:6px;border-radius:3px;background:${c.ac}"></i><i style="width:18px;height:6px;border-radius:3px;background:${c.ac2}"></i></div></div>`}
function slideCount(){try{return deck.slides.length}catch(e){return 0}}
/* ---------- panel ---------- */
function draw(el){const S=st(),rec=recommend(),cur=byId(S.pack)||null,b=P.S.brief||{};
 const n=slideCount();
 el.innerHTML=`<div class="card"><h4>🎨 Professional style packs</h4><p>One click sets colours, fonts, heading style, spacing, corner shape and a subtle pattern for the <b>whole deck</b>, then adds a footer and slide numbers. Your text, notes, templates and pictures stay exactly as they are.</p></div>
 <div class="card"><div class="hl"><i class="ok">★</i><div><b>Recommended: ${esc(rec.n)}</b><small>Chosen from your brief (${esc(b.purpose||'inform')}, ${esc(b.tone||'professional')}${b.audience?', for '+esc(b.audience):''}). You can pick any other pack.</small></div></div></div>
 <div class="r2">${PACKS.map(p=>{const c=p.c,wc=worst(c),ok=wc>=4.5;return`<div class="card" style="${S.pack===p.id?'border-color:var(--up);box-shadow:0 0 0 2px var(--up) inset':''}">
  ${swatch(p)}
  <h4 style="margin-top:7px">${esc(p.n)}${p.id===rec.id?' <span class="pill">recommended</span>':''}${S.applied===p.id?' <span class="pill ok">applied</span>':''}</h4>
  <p>${esc(p.d)}</p><p class="note">Best for ${esc(p.best)}</p>
  <p class="note ${ok?'ok':'warn'}">${ok?'✓':'▲'} Text contrast ${wc.toFixed(1)}:1${ok?'':' (low)'}</p>
  <div class="row" style="margin-top:5px"><button class="btn${S.pack===p.id?' p':''}" data-pro="sy-pick" data-id="${p.id}">${S.pack===p.id?'Selected':'Select'}</button><button class="btn p" data-pro="sy-apply" data-id="${p.id}">Apply now</button></div></div>`}).join('')}</div>
 <div class="card"><h4>Footer and extras</h4>
 <label>Footer text (all slides except the first)<input id="sy_foot" value="${esc(S.foot||(b.org||(P.S.bp&&P.S.bp.title)||''))}" placeholder="e.g. Company name · Confidential"></label>
 <label class="chk"><input type="checkbox" id="sy_num"${S.num?' checked':''}> Show slide numbers</label>
 <label class="chk"><input type="checkbox" id="sy_wm"${S.wm?' checked':''}> Add a small brand mark ("${esc((b.org||'your organisation').slice(0,24))}") in the corner</label>
 <label class="chk"><input type="checkbox" id="sy_rs"${S.resetSlides?' checked':''}> Clear any single-slide theme overrides so every slide matches</label>
 <p class="note">${n?n+' slides in the deck.':'No slides yet. Build the deck in step 5 first, or apply a pack now and it will be used for new slides.'} Everything can be undone with the Undo button.</p></div>
 ${S.applied?`<div class="card"><div class="hl"><i class="ok">✓</i><div><b>${esc((byId(S.applied)||{}).n||'')} is applied</b><small>Fine tune any colour or font later in Design Studio (Alt+T). That will not lose the pack.</small></div></div></div>`:''}`;
 P.foot(`<button class="btn p" data-pro="sy-apply" data-id="${(cur||rec).id}">✔ Apply ${esc((cur||rec).n)}</button><button class="btn" data-pro="sy-next">Continue →</button>`);
 el.onchange=e=>{const t=e.target;if(t.id==='sy_foot')S.foot=t.value.trim().slice(0,80);else if(t.id==='sy_num')S.num=t.checked;else if(t.id==='sy_wm')S.wm=t.checked;else if(t.id==='sy_rs')S.resetSlides=t.checked;P.save()};
 const f=$('#sy_foot');if(f)f.oninput=()=>{S.foot=f.value.trim().slice(0,80);P.save()}}
P.tab('style',{render(el){draw(el)}});
P.on('sy-pick',a=>{const S=st();S.pack=a.dataset.id;P.save();const b=P.body(),top=b.scrollTop;draw(b);b.scrollTop=top});
function apply(id){const p=byId(id);if(!p)return;const S=st(),b=P.S.brief||{};
 S.pack=id;
 const c=JSON.parse(JSON.stringify(p.c));
 c.wm=S.wm?String(b.org||(P.S.bp&&P.S.bp.title)||'').slice(0,40):'';c.wp='br';
 /* the keys set here are the ones Design Studio actually applies (it only uses a key when it exists in deck.cfg) */
 deck.cfg=c;deck.theme='custom';
 deck.foot=(S.foot||b.org||(P.S.bp&&P.S.bp.title)||deck.name||'').slice(0,80);deck.num=!!S.num;
 if(S.resetSlides)deck.slides.forEach(s=>{delete s.th});
 S.applied=id;P.save();
 try{render()}catch(e){}try{flushSave()}catch(e){}}
P.on('sy-apply',a=>{const id=a.dataset.id||st().pack;if(!byId(id))return;
 apply(id);const p=byId(id),wc=worst(p.c),ac=accRatio(p.c);
 P.status(p.n+' applied to '+slideCount()+' slides.'+(wc<4.5?' Text contrast is low, consider another pack.':ac<3?' Accent colour is faint on this background.':''),wc<4.5?'':'ok');
 const b=P.body(),top=b.scrollTop;draw(b);b.scrollTop=top});
P.on('sy-next',()=>{const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('style')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx);else P.status(st().applied?'Style saved. Step 8 (quality gate) arrives next.':'Pick a pack and press Apply. Step 8 arrives next.','ok')});
P.stylePacks=PACKS;P.applyStylePack=apply;P.recommendPack=recommend;
})();
;
/* JS#111 (L17645-17709) */
/* s8_qa.js */
/* ===== Pro Studio · STEP 8 · quality gate: checks the whole deck, fixes what is safe to fix ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('qa'))return;
const {esc,$}=P;
const PH=/\b(lorem ipsum|your name|your role|example\.com|type here|click to edit|placeholder|tbd|xxx)\b|\[(x|xx|n|\d?x)%?\]|\[\s*[^\]]{0,20}to be filled[^\]]*\]/i;
const txt=h=>{const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('script,style').forEach(e=>e.remove());return d};
const title=s=>{const h=txt(s.h).querySelector('h1,h2');return h?h.textContent.trim().slice(0,46):'Slide'};
const lum=h=>{h=String(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const D=()=>window.sfDirector;
const W={err:10,warn:4,info:1};
function draftNote(s,i){const d=txt(s.h),t=title(s),pts=[...d.querySelectorAll('li,p')].map(e=>e.textContent.trim()).filter(x=>x.length>12).slice(0,3);
 return(i===0?'Welcome everyone. ':'')+'This slide is about '+t+'. '+(pts.length?'Key points: '+pts.join('; ')+'. ':'')+'Pause here, give one concrete example, then move to the next slide.'}
function check(){const out=[],sl=deck.slides,bp=P.S.bp,c=deck.cfg||{};
 sl.forEach((s,i)=>{const n=i+1,t=title(s),d=txt(s.h);
  let r=null;try{r=D().fitSlide?D().fitSlide(i):null}catch(e){}
  if(r&&r.changed)out.push({k:'fit',lv:'info',i,m:'Text was too big and was shrunk to fit',fix:null});
  if(r&&r.ok===false)out.push({k:'over',lv:'warn',i,m:'Text still does not fit. Shorten it or split the slide.'});
  if(!String(s.n||'').trim())out.push({k:'notes',lv:'warn',i,m:'No speaker notes',fix:'notes'});
  if(s.ip&&[...d.querySelectorAll('.imgslot')].some(e=>!e.querySelector('img'))&&!(d.querySelector('.s')||{}).dataset?.bgi)out.push({k:'img',lv:'warn',i,m:'Picture slot is empty (step 6 makes it)',fix:'goimg'});
  d.querySelectorAll('img').forEach(im=>{if(!im.getAttribute('alt'))out.push({k:'alt',lv:'info',i,m:'Picture has no alt text',fix:'alt'})});
  const full=d.textContent;if(PH.test(full))out.push({k:'ph',lv:'err',i,m:'Placeholder text left: "'+(full.match(PH)[0]).slice(0,30)+'"'});
  const h=d.querySelector('h1,h2');if(!h||!h.textContent.trim())out.push({k:'nohead',lv:'err',i,m:'Slide has no title'});else if(h.textContent.length>90)out.push({k:'longh',lv:'warn',i,m:'Title is very long ('+h.textContent.length+' characters)'});
  const words=full.split(/\s+/).filter(Boolean).length;if(words>110)out.push({k:'dense',lv:'warn',i,m:'Very dense slide ('+words+' words)'});
 });
 if(deck.theme==='custom'&&c.b1&&c.fg){const w=Math.min(ratio(c.fg,c.b1),ratio(c.fg,c.bm==='g'&&c.b2?c.b2:c.b1));if(w<4.5)out.push({k:'contrast',lv:'err',i:-1,m:'Text contrast is low ('+w.toFixed(1)+':1)',fix:'contrast'})}
 if(sl.length>1&&!deck.num)out.push({k:'num',lv:'info',i:-1,m:'Slide numbers are off',fix:'num'});
 if(bp&&bp.slides){const R=bp.slides.map(x=>x.role);
  [['cover','a cover slide'],['intro','an introduction'],['roadmap','a roadmap'],['faq','an FAQ'],['closing','a closing slide']].forEach(([r,l])=>{if(!R.includes(r))out.push({k:'story',lv:'warn',i:-1,m:'Story is missing '+l})});
  const built=sl.filter(s=>s.bpid).length;if(built&&built<bp.slides.length)out.push({k:'built',lv:'warn',i:-1,m:'Only '+built+' of '+bp.slides.length+' story slides are in the deck',fix:null});
  if(!built)out.push({k:'unbuilt',lv:'info',i:-1,m:'Deck was not built from the story (step 5), so story checks are limited'})}
 const cr=(P.imageCredits?P.imageCredits():[]).filter(x=>/commons|openverse|wikipedia|nasa|pixabay|pexels|unsplash|google/i.test(x.provider)&&!x.text);
 if(cr.length)out.push({k:'cred',lv:'info',i:-1,m:cr.length+' picture(s) are real photos and need a credit (added in step 9)'});
 return out}
function score(list){let s=100;list.forEach(x=>s-=W[x.lv]||0);return Math.max(0,s)}
let last=[];
function fixOne(x){const sl=deck.slides;
 if(x.fix==='notes'){const s=sl[x.i];if(s&&!String(s.n||'').trim()){s.n=draftNote(s,x.i);return 1}}
 else if(x.fix==='alt'){const s=sl[x.i],d=document.createElement('div');d.innerHTML=s.h;let ch=0;d.querySelectorAll('img').forEach(im=>{if(!im.getAttribute('alt')){im.setAttribute('alt',(s.ip||title(s)).slice(0,120));ch=1}});if(ch){s.h=d.innerHTML;return 1}}
 else if(x.fix==='num'){deck.num=true;return 1}
 else if(x.fix==='contrast'&&P.applyStylePack){P.applyStylePack('executive');return 1}
 return 0}
function run(){last=check();P.S.qa={score:score(last),at:Date.now(),n:last.length};P.save();return last}
function draw(el){const L=last.length?last:null,b=el;
 if(!deck.slides.length){el.innerHTML='<div class="card"><h4>Nothing to check</h4><p>Build the deck in step 5 first.</p></div>';P.foot('');return}
 const sc=L?score(L):null,err=L?L.filter(x=>x.lv==='err').length:0,wn=L?L.filter(x=>x.lv==='warn').length:0,fx=L?L.filter(x=>x.fix&&x.fix!=='goimg').length:0;
 const col=sc==null?'':sc>=90?'ok':sc>=70?'warn':'bad';
 el.innerHTML=`<div class="card"><h4>✅ Quality gate</h4><p>Checks every slide for text that does not fit, placeholders, missing titles, notes, pictures and alt text, contrast, story order and slide numbers. Safe problems are fixed for you. Your wording is never rewritten.</p></div>
 ${L?`<div class="card"><div style="font:700 34px/1 Georgia,serif" class="${col}">${sc}<small style="font:13px system-ui;opacity:.7"> / 100</small></div><p class="note">${err} must fix · ${wn} should fix · ${L.length-err-wn} tips · ${fx} can be fixed automatically</p>
 <div style="height:8px;border-radius:99px;background:var(--ul);overflow:hidden"><div style="height:100%;width:${sc}%;background:${sc>=90?'#15803d':sc>=70?'#b45309':'#e11d48'}"></div></div></div>
 ${L.length?`<div class="card"><h4>Findings</h4>${L.map((x,k)=>`<div class="hl"><i class="${x.lv==='err'?'bad':x.lv==='warn'?'warn':''}">${x.lv==='err'?'✖':x.lv==='warn'?'▲':'ℹ'}</i><div style="flex:1;min-width:0"><b>${x.i<0?'Whole deck':(x.i+1)+'. '+esc(title(deck.slides[x.i]))}</b><small>${esc(x.m)}</small></div>${x.i>=0?`<button class="btn keep" data-pro="qa-go" data-i="${x.i}">Open</button>`:''}${x.fix?`<button class="btn keep" data-pro="qa-fix" data-k="${k}">${x.fix==='goimg'?'Step 6':'Fix'}</button>`:''}</div>`).join('')}</div>`:'<div class="card"><div class="hl"><i class="ok">✓</i><div><b>No problems found</b><small>Your deck passed every check.</small></div></div></div>'}`:'<div class="card"><p class="note">Press Check deck to run the gate.</p></div>'}`;
 P.foot(`<button class="btn p" data-pro="qa-run">${L?'↺ Check again':'▶ Check deck'}</button>${L&&fx?'<button class="btn p" data-pro="qa-all">🛠 Fix all safe issues</button>':''}<button class="btn" data-pro="qa-next">Continue →</button>`)}
P.tab('qa',{render(el){last=[];draw(el)}});
P.on('qa-run',()=>{run();try{render();flushSave()}catch(e){}const s=P.S.qa.score;P.status('Score '+s+' / 100.',s>=90?'ok':'');draw(P.body())});
P.on('qa-go',a=>{try{go(+a.dataset.i)}catch(e){}});
P.on('qa-fix',a=>{const x=last[+a.dataset.k];if(!x)return;if(x.fix==='goimg'){P.go('images');return}
 const n=fixOne(x);try{render();flushSave()}catch(e){}run();P.status(n?'Fixed.':'Nothing to change.',n?'ok':'');draw(P.body())});
P.on('qa-all',()=>{let n=0;last.filter(x=>x.fix&&x.fix!=='goimg').forEach(x=>{n+=fixOne(x)});try{deck.slides.forEach((s,i)=>{try{D().fitSlide(i)}catch(e){}});render();flushSave()}catch(e){}
 const before=P.S.qa&&P.S.qa.score;run();P.status('Fixed '+n+' item(s). Score '+(before)+' → '+P.S.qa.score+'.','ok');draw(P.body())});
P.on('qa-next',()=>{const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('qa')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx);else P.status('Checked. Continue to step 9 (export).','ok')});
P.qaCheck=check;P.qaScore=()=>score(check());
})();
;
/* JS#112 (L17710-17763) */
/* s9_export.js */
/* ===== Pro Studio · STEP 9 · export: readiness check, credits slide, every format in one place ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('export'))return;
const {esc,$}=P;
const E=' contenteditable="true"';
const FORMATS=[
 ['pptx','pptx','PowerPoint (.pptx)','Editable slides, notes and pictures'],
 ['pdf','pdf','PDF (print dialog)','Choose "Save as PDF" in the print window'],
 ['web','web','Web page (.html)','One file, opens in any browser'],
 ['png','png','Pictures (.zip of PNG)','One image per slide'],
 ['md','sfout','Outline (.md)','Titles and text only, easy to reuse'],
 ['sv','sv','Project file','Re-open and keep editing later']
];
const real=()=>(P.imageCredits?P.imageCredits():[]).filter(x=>/commons|openverse|wikipedia|nasa|pixabay|pexels|unsplash|google/i.test(x.provider));
const hasCred=()=>deck.slides.some(s=>s.credits);
const slug=()=>(deck.name||'presentation').replace(/[^\w\- ]+/g,'').trim()||'presentation';
function readiness(){const sl=deck.slides,out=[],add=(ok,t,d)=>out.push({ok,t,d});
 add(sl.length>0,'Deck has slides',sl.length+' slide'+(sl.length===1?'':'s'));
 let sc=null;try{sc=P.qaScore()}catch(e){}
 add(sc!=null&&sc>=80,'Quality score',sc==null?'not checked (step 8)':sc+' / 100'+(sc<80?' · run step 8 and fix issues':''));
 const nn=sl.filter(s=>!String(s.n||'').trim()).length;add(nn===0,'Speaker notes',nn?nn+' slide(s) have none':'every slide has notes');
 const empty=sl.filter(s=>s.ip&&/imgslot/.test(s.h)&&!/<img/.test(s.h)&&!/data-bgi/.test(s.h)).length;add(empty===0,'Pictures',empty?empty+' empty picture slot(s)':'all slots filled');
 const r=real();add(!r.length||hasCred(),'Photo credits',r.length?(hasCred()?'credits slide added':r.length+' real photo(s) need a credit slide'):'no credit needed');
 add(!!(deck.name&&deck.name!=='Untitled'),'Deck has a name',deck.name||'unnamed');
 return out}
function credSlide(){const r=real();if(!r.length)return 0;
 const li=r.map(x=>`<li${E}>Slide ${x.slide}: ${x.text?'text from':'photo via'} ${esc(x.provider)}${x.page?' — '+esc(x.page):''}</li>`).join('');
 const h=`<div class="s"><h2${E}>Image credits</h2><ul>${li}</ul><p${E} style="opacity:.7;font-size:.8em">AI-generated pictures need no credit. Photos come from open-licensed sources; check each source page for exact terms.</p></div>`;
 deck.slides=deck.slides.filter(s=>!s.credits);deck.slides.push({h,n:'List of picture sources.',credits:1});return 1}
function draw(el){const R=readiness(),bad=R.filter(x=>!x.ok).length,bp=P.S.brief||{};
 el.innerHTML=`<div class="card"><h4>📦 Export and delivery</h4><p>Check readiness, then download your deck in the format you need.</p></div>
 <div class="card"><h4>Readiness · ${bad?'<span class="warn">'+bad+' to note</span>':'<span class="ok">ready</span>'}</h4>${R.map(x=>`<div class="hl"><i class="${x.ok?'ok':'warn'}">${x.ok?'✓':'▲'}</i><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div></div>`).join('')}
 <div class="row" style="margin-top:8px">${real().length&&!hasCred()?'<button class="btn p" data-pro="ex-cred">＋ Add credits slide</button>':''}<button class="btn" data-pro="ex-qa">Open quality check</button></div></div>
 <div class="card"><h4>Download</h4><p class="note">File name: <b>${esc(slug())}</b></p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">${FORMATS.map(f=>`<button class="btn" style="text-align:left;white-space:normal" data-pro="ex-dl" data-f="${f[1]}"><b>${esc(f[2])}</b><br><small style="opacity:.65">${esc(f[3])}</small></button>`).join('')}</div></div>
 <div class="card"><h4>Handout summary</h4><p class="note">Copy a short text summary of the deck (title, slide list, story roles) for emails or reports.</p><div class="row"><button class="btn" data-pro="ex-copy">Copy summary</button></div></div>`;
 P.foot(`<button class="btn p" data-pro="ex-all">Check and export PPTX</button><button class="btn" data-pro="ex-next">Continue →</button>`)}
P.tab('export',{render(el){draw(el)}});
P.on('ex-cred',()=>{if(credSlide()){try{render();flushSave()}catch(e){}P.status('Credits slide added at the end.','ok')}draw(P.body())});
P.on('ex-qa',()=>P.go('qa'));
P.on('ex-dl',a=>{const b=document.getElementById(a.dataset.f);if(!b){P.status('That export is not available in this build.','err');return}
 if(!deck.slides.length){P.status('Build the deck first.','err');return}b.click();P.status('Export started. Check your downloads.','ok')});
P.on('ex-all',()=>{if(!deck.slides.length){P.status('Build the deck first.','err');return}
 if(real().length&&!hasCred())credSlide();try{deck.slides.forEach((s,i)=>{try{window.sfDirector.fitSlide(i)}catch(e){}});render();flushSave()}catch(e){}
 const b=document.getElementById('pptx');if(b)b.click();P.S.exported=Date.now();P.save();P.status('Fitted text, added credits if needed, and started the PowerPoint export.','ok');draw(P.body())});
P.on('ex-copy',async()=>{const d=document.createElement('div');
 const lines=deck.slides.map((s,i)=>{d.innerHTML=s.h;const h=d.querySelector('h1,h2');return (i+1)+'. '+(h?h.textContent.trim():'Slide')});
 const t=(deck.name||'Presentation')+' · '+deck.slides.length+' slides\n'+lines.join('\n');
 try{await navigator.clipboard.writeText(t);P.status('Summary copied.','ok')}catch(e){P.status('Copy blocked by the browser.','err')}});
P.on('ex-next',()=>{const ids=P.steps.map(s=>s[0]),nx=ids.slice(ids.indexOf('export')+1).find(id=>P.loaded.has(id));if(nx)P.go(nx);else P.status('Exported. Continue to step 10 (launch).','ok')});
P.readiness=readiness;
})();
;
/* JS#113 (L17765-17838) */
/* s10_launch.js */
/* ===== Pro Studio · STEP 10 · launch: one click runs the whole chain, can resume, ends with a final polish ===== */
(()=>{
const P=window.sfPro;if(!P||P.loaded.has('launch'))return;
const {esc,$}=P;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const L=()=>P.S.launch||(P.S.launch={done:{},log:[],exportAtEnd:false,last:0});
let running=false,stopReq=false,cur='';
const hasBp=()=>!!(P.S.bp&&P.S.bp.slides&&P.S.bp.slides.length);
const built=()=>deck.slides.some(s=>s.bpid);
const STAGES=[
 ['blueprint','Story',()=>hasBp()],
 ['plan','AI plan',()=>!!(P.S.plan&&P.S.plan.adopted)||false],
 ['match','Templates',()=>hasBp()&&P.S.bp.slides.every(x=>x.tpl)],
 ['write','Text and build',()=>built()&&P.S.bp.slides.every(x=>x.written)],
 ['images','Images',()=>!P.S.brief.images||!deck.slides.some(s=>s.ip&&!s.imgDone)],
 ['style','Style',()=>!!(P.S.sty&&P.S.sty.applied)],
 ['qa','Quality',()=>!!(P.S.qa&&P.S.qa.score>=90)],
 ['export','Credits and export',()=>false]
];
const note=(t)=>{const l=L();l.log.push(new Date().toLocaleTimeString()+' · '+t);if(l.log.length>40)l.log.shift();P.save()};
const bar=()=>{const e=$('#ln_bar'),t=$('#ln_txt');if(!e)return;const l=L(),n=STAGES.filter(s=>l.done[s[0]]).length;e.style.width=Math.round(n/STAGES.length*100)+'%';if(t)t.textContent=cur||''};
async function stage(id){
 const A=P.acts,b=P.S.brief;
 if(id==='blueprint'){P.ensureBlueprint();return hasBp()}
 if(id==='plan'){P.go('plan');try{if(A['pl-run'])await A['pl-run']({dataset:{}})}catch(e){note('Plan skipped: '+(e.message||e))}
  P.S.plan=P.S.plan||{};P.S.plan.adopted=1;return hasBp()}
 if(id==='match'){P.go('match');A['mt-run']({dataset:{}});return P.S.bp.slides.some(x=>x.tpl)}
 if(id==='write'){P.go('write');try{await A['wr-write']({dataset:{}})}catch(e){note('Writing kept draft text: '+(e.message||e))}
  const r=P.buildDeck(true);P.S.buildWarn=r.warn;P.save();return r.n>0}
 if(id==='images'){if(!b.images)return true;P.go('images');
  const tg=deck.slides.filter(s=>s.ip&&!s.imgDone).length;if(tg&&A['im-run'])await A['im-run']({dataset:{}});return true}
 if(id==='style'){P.go('style');let pk=(P.S.sty&&P.S.sty.pack)||'';
  if(!pk&&P.recommendPack){try{pk=P.recommendPack().id}catch(e){}}pk=pk||'executive';A['sy-apply']({dataset:{id:pk}});return true}
 if(id==='qa'){P.go('qa');A['qa-run']({dataset:{}});A['qa-all']({dataset:{}});return true}
 if(id==='export'){P.go('export');
  if(P.acts['ex-cred']&&P.readiness){try{P.acts['ex-cred']({dataset:{}})}catch(e){}}
  polish();if(L().exportAtEnd){const x=document.getElementById('pptx');if(x)x.click()}return true}
 return true}
function polish(){try{deck.slides.forEach((s,i)=>{try{window.sfDirector.fitSlide(i)}catch(e){}});deck.num=true;cur=0;render();flushSave()}catch(e){}}
async function launch(from){
 if(running)return;const b=P.readBrief();
 if(b.topic.length<8){P.go('brief');P.status('Describe your topic first.','err');return}
 if(deck.slides.length>1&&!confirm('Launch will replace the current slides with a new deck. A restore point is kept. Continue?'))return;
 running=true;stopReq=false;P.lock(true);const l=L();if(!from){l.done={};l.log=[]}
 let ok=true;
 for(const [id,name,isDone] of STAGES){
  if(stopReq){ok=false;break}
  if(from&&l.done[id])continue;
  cur='Running: '+name;bar();P.status(cur+'…');note('Started '+name);
  try{const r=await stage(id);if(r===false)throw new Error('nothing produced');l.done[id]=1;note('Finished '+name)}
  catch(e){note('Stopped at '+name+': '+(e.message||e));ok=false;l.last=id;P.save();break}
  P.save();bar();await sleep(150)}
 running=false;P.lock(false);cur='';P.go('launch');
 let sc=null;try{sc=P.qaScore()}catch(e){}
 P.status(ok?'Done. '+deck.slides.length+' slides'+(sc!=null?', quality '+sc+' / 100':'')+'.':stopReq?'Stopped. Press Resume to continue.':'Paused on an error. Press Resume to retry.',ok?'ok':'err')}
function draw(el){const l=L(),b=P.S.brief,n=STAGES.filter(s=>l.done[s[0]]).length;
 el.innerHTML=`<div class="card"><h4>🚀 One-click launch</h4><p>Builds the full deck from your brief: story, AI plan from several models, best template per slide, written text and notes, pictures from several providers, style pack, quality fixes and credits.</p>
 <p class="note"><b>${esc(b.topic?b.topic.slice(0,120):'No topic yet')}</b></p>
 <div style="height:8px;border-radius:99px;background:var(--ul);overflow:hidden;margin-top:8px"><div id="ln_bar" style="height:100%;width:${Math.round(n/STAGES.length*100)}%;background:var(--up);transition:width .3s"></div></div><p class="note" id="ln_txt">${n} of ${STAGES.length} stages done</p></div>
 <div class="card"><h4>Stages</h4>${STAGES.map(([id,nm],i)=>`<div class="hl"><i class="${l.done[id]?'ok':''}">${l.done[id]?'✓':i+1}</i><div><b>${esc(nm)}</b><small>${l.done[id]?'done':l.last===id?'stopped here, press Resume':'waiting'}</small></div></div>`).join('')}</div>
 <label class="chk"><input type="checkbox" id="ln_exp"${l.exportAtEnd?' checked':''}> Download the PowerPoint file when finished</label>
 ${l.log.length?`<details class="card"><summary>Activity log (${l.log.length})</summary>${l.log.slice(-12).map(x=>`<div class="note">${esc(x)}</div>`).join('')}</details>`:''}
 <p class="note">Free providers are used automatically. You can stop at any time and resume later; finished stages are kept. Everything stays editable afterwards.</p>`;
 const cb=$('#ln_exp');if(cb)cb.onchange=()=>{L().exportAtEnd=cb.checked;P.save()};
 P.foot(`<button class="btn p" data-pro="ln-go">🚀 Launch full build</button>${n&&n<STAGES.length?'<button class="btn p" data-pro="ln-resume">▶ Resume</button>':''}<button class="btn" data-pro="ln-stop">■ Stop</button><button class="btn" data-pro="ln-polish">✨ Final polish</button>`)}
P.tab('launch',{render(el){draw(el)}});
P.on('ln-go',()=>launch(false));
P.on('ln-resume',()=>launch(true));
P.on('ln-stop',()=>{if(!running)return;stopReq=true;try{P.acts['im-stop']&&P.acts['im-stop']({dataset:{}})}catch(e){}P.status('Stopping after the current stage…')});
P.on('ln-polish',()=>{if(!deck.slides.length){P.status('Nothing to polish yet.','err');return}polish();let s=null;try{s=P.qaScore()}catch(e){}P.status('Text fitted, slide numbers on'+(s!=null?'. Quality '+s+' / 100.':'.'),'ok')});
})();
