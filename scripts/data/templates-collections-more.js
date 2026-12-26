;
/* JS#045 (L10049-10260) */
/* ===== More useful templates: Pitch, Science & Math and Infographic grow to 15+ individual templates; every set under 15 slides gets real-life slides it was missing (15+ each) ===== */
(()=>{try{
const ce=' contenteditable="true"',E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const hd=(k,t)=>`<p${ce} style="font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase">${E(k)}</p><h2${ce} style="font-size:31px;line-height:1.15;margin:0 0 12px">${E(t)}</h2><i class="bar" style="width:60px;height:5px;margin:0 0 18px"></i>`;
const wrap=b=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px">${b}</div>`;
const F={
cards:(k,t,a,n)=>wrap(hd(k,t)+`<div class="g" style="grid-template-columns:repeat(${n||a.length},1fr);gap:16px">`+a.map(([h,b],i)=>`<div class="card"${i%2&&!n?' style="border-color:var(--ac2)"':''}><h3${ce} style="font-size:22px;margin:0 0 6px">${E(h)}</h3><p${ce} style="font-size:18px;margin:0">${E(b)}</p></div>`).join('')+'</div>'),
table:(k,t,r,note)=>wrap(hd(k,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+`</table>`+(note?`<p${ce} style="font-size:15px;opacity:.7;margin:8px 0 0">${E(note)}</p>`:'')),
stats:(k,t,a,note)=>wrap(hd(k,t)+`<div class="g" style="grid-template-columns:repeat(${a.length},1fr);gap:16px">`+a.map(([v,l])=>`<div class="card"><div class="big"${ce} style="font-size:50px">${E(v)}</div><p${ce} style="font-size:18px;margin:0">${E(l)}</p></div>`).join('')+'</div>'+(note?`<p${ce} style="font-size:16px;opacity:.75;margin:14px 0 0">${E(note)}</p>`:'')),
list:(k,t,a)=>wrap(hd(k,t)+a.map(([h,b],i)=>`<div style="display:flex;gap:14px;align-items:center;padding:8px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 22px Georgia,serif;width:36px;flex:none">${String(i+1).padStart(2,'0')}</b><p${ce} style="margin:0;font-size:20px"><b>${E(h)}</b>${b?' — '+E(b):''}</p></div>`).join('')),
bars:(k,t,a,note)=>wrap(hd(k,t)+a.map(([l,v,x])=>`<div style="display:flex;align-items:center;gap:14px;margin-bottom:12px"><span${ce} style="width:150px;flex:none;font-size:19px">${E(l)}</span><span style="flex:1;height:26px;border-radius:13px;background:var(--cd);overflow:hidden"><i style="display:block;height:100%;width:${v}%;background:linear-gradient(90deg,var(--ac),var(--ac2))"></i></span><b${ce} style="width:70px;font-size:19px">${E(x||v+'%')}</b></div>`).join('')+(note?`<p${ce} style="font-size:15px;opacity:.7;margin:8px 0 0">${E(note)}</p>`:'')),
compare:(k,t,a)=>wrap(hd(k,t)+'<div class="cols">'+a.map(([h,it],i)=>`<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3><ul${ce} style="font-size:19px;line-height:1.5;margin:0;padding-left:20px">${it.map(x=>`<li>${E(x)}</li>`).join('')}</ul></div>`).join('')+'</div>')
};
const add=(key,c,name,fn,args,sn)=>{T[key]={n:c+' · '+name,c,h:F[fn](...args),...(sn?{sn}:{})}};
/* ---- Pitch: 6 -> 16 ---- */
const P=(i,name,fn,args,sn)=>add('xp'+i,'Pitch',name,fn,args,sn);
P(1,'Business model','table',['How we make money','Business model',[['Revenue stream','Who pays','Price','Share of revenue'],['Subscriptions','Small teams','$49 per team per month','70%'],['Onboarding','New customers','$500 one-off','15%'],['Partner referrals','Accountants','10% of first year','15%']],'Show how each stream grows as you add customers.'],'Explain who pays, how much, and how often. Investors look for repeat revenue.');
P(2,'Unit economics','stats',['Why each customer pays off','Unit economics',[['$190','Average revenue per account per month'],['$210','Cost to win one customer'],['5 mo','Payback period'],['7:1','Lifetime value to cost ratio']],'A ratio above 3:1 with payback under 12 months is a healthy sign.'],'Define each number in one sentence and say how you measured it.');
P(3,'Go-to-market plan','cards',['How we reach customers','Go-to-market plan',[['1 · Partners','Accountants and consultants recommend us to clients.'],['2 · Content','Guides and templates bring in search traffic.'],['3 · Direct sales','A small team follows up trials from larger firms.']]],'Name the one channel that works best today and the evidence for it.');
P(4,'Product roadmap','cards',['What we build next','Product roadmap',[['Now','Invoicing and reports, live for all customers.'],['Next 3 months','Mobile app and bulk editing.'],['Next 12 months','Integrations and team permissions.'],['Later','Forecasting and an open API.']],4],'Tie each phase to a customer problem, not a feature name.');
P(5,'Why now','cards',['The timing','Why now',[['Change in behaviour','Small teams now work across several apps and lose time switching.'],['Change in cost','Cloud tools cut the cost of serving a customer by about 60%.'],['Change in rules','New e-invoicing rules force many firms to update by 2027.']]],'Give three shifts that make this possible now and not five years ago.');
P(6,'Customer proof','cards',['What customers say','Customer proof',[['“We saved a day a week.”','Ops manager, 12-person firm'],['“Setup took 20 minutes.”','Owner, design studio'],['“We stopped chasing invoices.”','Finance lead, retailer']],'Use real quotes with permission, and add the result in numbers.'],'Real names and results beat general praise.');
P(7,'Financial projections','table',['Three-year outlook','Financial projections',[['','Year 1','Year 2','Year 3'],['Customers','210','800','2,400'],['Revenue','$0.5M','$1.9M','$5.6M'],['Gross margin','78%','80%','82%'],['Cash flow','-$1.2M','-$0.4M','+$0.6M']],'Assumptions: 3% monthly churn, price rises of 5% a year.'],'Show the assumptions behind the numbers, and say which one matters most.');
P(8,'Use of funds','bars',['Where the money goes','Use of funds',[['Product',45,'45%'],['Sales and marketing',30,'30%'],['Team and hiring',15,'15%'],['Reserve',10,'10%']],'Raising $2.5M gives 18 months of runway to reach $2M annual revenue.'],'Tie each slice to a milestone that it pays for.');
P(9,'Risks and answers','table',['What could go wrong','Risks and answers',[['Risk','Likelihood','Our answer'],['A larger rival copies us','Medium','Focus on small teams they ignore'],['Customers churn early','Medium','Guided onboarding in week one'],['Slow partner sales','Low','Sell direct while partners ramp up']]],'Naming risks first builds trust. Give a concrete answer to each.');
P(10,'Vision and close','cards',['Where this goes','Vision and close',[['In 3 years','10,000 teams run their operations here.'],['In 5 years','The default tool for small firms in 10 countries.'],['Our ask','Join us with $2.5M to get there.']]],'End on the ask and the vision in one breath.');
/* ---- Science & Math: 6 -> 16 ---- */
const S=(i,name,fn,args,sn)=>add('xs'+i,'Science & Math',name,fn,args,sn);
S(1,'Scientific method','list',['How we find out','Scientific method',[['Ask a question','Something you can measure'],['Make a prediction','If … then … because …'],['Test it fairly','Change one thing at a time'],['Record the results','Numbers, units and repeats'],['Explain and share','What did the evidence show?']]],'Walk through each step with a small example.');
S(2,'Hypothesis and prediction','cards',['Before the test','Hypothesis and prediction',[['Question','Does the amount of light change how fast bean plants grow?'],['Hypothesis','More light will make plants grow faster.'],['Prediction','Plants in 12 hours of light will be at least 20% taller after 14 days than plants in 4 hours.']]],'A good prediction has a number that can be proved wrong.');
S(3,'Results table','table',['What we measured','Results table',[['Light (hours/day)','Trial 1 (cm)','Trial 2 (cm)','Trial 3 (cm)','Mean (cm)'],['4','5.8','6.3','6.2','6.1'],['8','9.1','9.6','9.5','9.4'],['12','10.9','11.5','11.2','11.2']],'Mean = sum of trials ÷ number of trials. Height measured on day 14.'],'Always give units and the number of repeats.');
S(4,'Uncertainty and errors','cards',['How sure are we?','Uncertainty and errors',[['Random error','Small differences between repeats. Reduce by repeating and averaging.'],['Systematic error','The same mistake every time, such as a ruler starting at 1 cm.'],['Reading uncertainty','Half the smallest scale division: ±0.05 cm on a ruler marked in mm.']]],'Say which error you think is biggest, and why.');
S(5,'Worked example','list',['Solve step by step','Worked example: speed',[['Question','A cyclist covers 45 km in 2.5 hours. Find the average speed.'],['Formula','speed = distance ÷ time'],['Substitute','speed = 45 km ÷ 2.5 h'],['Answer','speed = 18 km/h']]],'Cover the answer and ask the class for the next step.');
S(6,'Formula sheet','table',['Keep this handy','Formula sheet',[['Quantity','Formula','Units'],['Speed','v = d ÷ t','m/s'],['Force','F = m × a','N'],['Density','ρ = m ÷ V','kg/m³'],['Pressure','p = F ÷ A','Pa'],['Ohm’s law','V = I × R','V, A, Ω']]],'Include the units. Most lost marks come from missing units.');
S(7,'Lab safety','list',['Before you start','Lab safety checklist',[['Goggles on','And tie back long hair'],['Know the exits','And where the first-aid kit is'],['Never taste or sniff','Unknown chemicals'],['Report spills','Tell the teacher at once'],['Wash hands','Before you leave']]],'Read each rule aloud and ask why it matters.');
S(8,'Discussion','compare',['What it means','Results and discussion',[['What went well',['Clear trend across all three trials','Repeats agreed within 0.5 cm','Controls were kept constant']],['What to improve',['Only three plants per group','Light level was hard to measure exactly','Run for longer than 14 days']]]],'Link the trend back to the hypothesis before listing improvements.');
S(9,'Conclusion','cards',['What we found','Conclusion',[['Answer','More light gave taller plants: 6.1 cm, 9.4 cm and 11.2 cm.'],['Hypothesis','Supported, as 12 hours gave 84% taller plants than 4 hours.'],['Next step','Test more light levels with more plants over longer.']]],'State whether the hypothesis was supported and use one number.');
S(10,'Key terms','table',['Know these words','Key terms',[['Term','Meaning'],['Variable','Something that can change in a test'],['Control','A variable kept the same to make the test fair'],['Mean','The average: total divided by count'],['Reliable','Gives similar results when repeated']]],'Ask students to use each term in a sentence.');
/* ---- Infographic: 6 -> 16 ---- */
const I=(i,name,fn,args,sn)=>add('xi'+i,'Infographic',name,fn,args,sn);
I(1,'Timeline of a year','list',['Month by month','Timeline',[['January','Plan and set goals'],['April','Launch first version'],['July','Review the results'],['October','Scale what works'],['December','Celebrate and reset']]],'Use for a plan, a year in review or a project history.');
I(2,'Two numbers compared','stats',['Side by side','Compare two numbers',[['64%','Prefer online booking'],['36%','Prefer to call']],'Survey of 1,200 customers, 2025.'],'Two large numbers make a comparison instantly clear.');
I(3,'Survey results','bars',['What people told us','Survey results',[['Very satisfied',48],['Satisfied',31],['Neutral',13],['Unhappy',8]],'n = 1,200 responses, March 2026.'],'Always give the sample size and the date.');
I(4,'Did you know?','cards',['Quick facts','Did you know?',[['71%','of Earth is covered by water.'],['8 hours','of sleep is recommended for adults.'],['1 in 3','food items is wasted worldwide.']]],'One surprising fact per card. Cite the source in your notes.');
I(5,'Budget split','bars',['Where each dollar goes','Budget split',[['Housing',35],['Food',20],['Transport',15],['Savings',15],['Other',15]],'Percent of monthly income.'],'Round to whole numbers so the total is 100%.');
I(6,'Before and after','stats',['What changed','Before and after',[['42 min','Average wait before'],['18 min','Average wait after'],['-57%','Change']],'Measured over 30 days at the main site.'],'Use the same measure on both sides.');
I(7,'Checklist','list',['Get it done','Checklist infographic',[['Decide the goal','Write it in one line'],['Gather what you need','People, tools, budget'],['Do the first step','Small and today'],['Review','Check after one week']]],'Turn advice into steps people can tick off.');
I(8,'Regional numbers','table',['Where it happens','Regional numbers',[['Region','Users','Growth'],['North','12,400','+18%'],['South','9,800','+11%'],['East','7,300','+24%'],['West','5,100','+6%']],'Users in the last 12 months.'],'Highlight the biggest and smallest values in your talk.');
I(9,'Key takeaways','list',['Remember this','Key takeaways',[['One','Start with the problem'],['Two','Measure what matters'],['Three','Act on the result']]],'End an infographic with a few clear points.');
I(10,'Step-by-step process','cards',['How it works','Process in three steps',[['1 · Collect','Gather the data from your sources.'],['2 · Clean','Fix errors and remove duplicates.'],['3 · Share','Show the result in one clear chart.']]],'Use for any short process.');
/* ---- Sets: every set under 15 slides gets the real-life slides it lacks ---- */
const has=(titles,re)=>titles.some(x=>re.test(x));
const POOL=[
['dec',/decision|recommend|approve|ask/i,t=>['Decision','What we need from you',[['Decision','Approve the plan and the budget.'],['By when','Within seven days, so work starts on time.'],['If we wait','Every week of delay moves the finish date by a week.']]],'cards'],
['risk',/risk/i,t=>['Risks','Risks and how we manage them',[['Risk','Likelihood','Impact','What we do'],['Key person unavailable','Medium','High','Name a backup for each role'],['Costs rise above plan','Medium','Medium','Hold 10% in reserve'],['Deadline slips','High','Medium','Weekly check with a clear owner']]],'table'],
['roles',/who does|roles|owner|responsib|helpers/i,t=>['Owners','Who does what',[['Task','Owner','Due'],['Plan and schedule','Project lead','Week 1'],['Prepare materials','Team member','Week 2'],['Run and monitor','Project lead','Weeks 3-5'],['Review and report','Everyone','Week 6']]],'table'],
['time',/timeline|schedule|roadmap|phase|milestone|countdown/i,t=>['Timeline','Key dates',[['Week 1','Kick-off and plan'],['Week 3','First review'],['Week 5','Test and adjust'],['Week 6','Finish and hand over']]],'list'],
['cost',/budget|cost|investment|price|pricing|money/i,t=>['Budget','Where the money goes',[['People and time',55],['Materials and tools',25],['Contingency',10],['Other',10]]],'bars'],
['kpi',/measure|metric|kpi|result|success|outcome/i,t=>['Success','How we will measure success',[['Quality','Fewer than 2% errors'],['Time','Finished on the agreed date'],['Cost','Within 5% of budget'],['Satisfaction','Feedback score of 4 out of 5']]],'list'],
['next',/next steps|next 30|follow/i,t=>['Next steps','Next 30 days',[['Week 1','Confirm the plan and owners'],['Week 2','Start the first task'],['Week 3','Review progress together'],['Week 4','Adjust and report back']]],'list'],
['faq',/question|faq|q&a/i,t=>['Questions','Questions to expect',[['What if the date moves?','We agree changes in writing and update the plan the same day.'],['What is not included?','Anything outside the agreed scope is quoted separately.'],['Who do I contact?','Your project lead answers within one working day.']]],'cards'],
['chk',/checklist|to-do|todo/i,t=>['Checklist','Before we start',[['Goal is written in one line',''],['Owners and dates are agreed',''],['Budget is confirmed',''],['Everyone has the plan','']]],'list'],
['assume',/assum|constraint|scope/i,t=>['Scope','Assumptions and limits',[['Assumed',['The team is available as planned','Materials arrive on time','Decisions are made within 3 days']],['Not included',['Work beyond the agreed scope','Changes after sign-off','Ongoing support after hand-over']]]],'compare'],
['learn',/lesson|learn|review|retro/i,t=>['Review','What we learned',[['Keep doing',['Short weekly check-ins','Clear owners for each task']],['Change next time',['Start planning earlier','Share updates in one place']]]],'compare'],
['appx',/appendix|source|reference|notes/i,t=>['Appendix','Sources and data notes',[['Item','Where it comes from','Date'],['Figures','Your own records or reports','Add date'],['Quotes','Named people, with permission','Add date'],['Images','Own photos or licensed sources','Add date']]],'table']];
const SCHOOL=['learn','faq','chk','appx','next','time'];
const arg=(fn,d,t)=>{const [k,ti,x,note]=d;return fn==='table'?[k,ti,x,note]:fn==='bars'?[k,ti,x,note]:[k,ti,x]};
let nk=0;
Object.entries(T).filter(([k,t])=>t.deck&&t.deck.length<15).forEach(([dk,t])=>{
 const titles=t.deck.map(id=>{const d=document.createElement('div');d.innerHTML=String((()=>{window.__peek=true;try{return T[id]?T[id].h:''}finally{window.__peek=false}})());const h=d.querySelector('h1,h2,h3');return(h?h.textContent:d.textContent).trim()});
 const school=(t.sg||[]).includes('School Projects'),topic=t.n.split(' · ')[0];
 const pool=POOL.filter(p=>(!school||SCHOOL.includes(p[0]))&&!has(titles,p[1]));
 const need=15-t.deck.length,picks=pool.slice(0,need);
 if(picks.length<need)POOL.filter(p=>!picks.includes(p)&&(!school||SCHOOL.includes(p[0]))).slice(0,need-picks.length).forEach(p=>picks.push(p));
 const last=t.deck[t.deck.length-1],endIsThanks=/thank|questions\?|the end/i.test(titles[titles.length-1]||'');
 const ids=picks.map(p=>{const d=p[2](topic),fn=p[3],key='xa'+(nk++);T[key]={n:t.n.split(' · ')[0]+' · '+d[0],c:'Complete sets',h:F[fn](...arg(fn,d,topic))};return key});
 if(endIsThanks)t.deck.splice(t.deck.length-1,0,...ids);else t.deck.push(...ids);
 t.n=t.n.replace(/\d+ slides/,t.deck.length+' slides');
});
/* ===== animation pack 2: 33 more animations (entrance, emphasis, exit) ===== */
try{(()=>{
const KF={
/* entrance */
ansu:'from{opacity:0;translate:0 30px}',
ansd:'from{opacity:0;translate:0 -30px}',
ansl:'from{opacity:0;translate:-40px 0}',
ansr:'from{opacity:0;translate:40px 0}',
anrol:'from{opacity:0;translate:-140px 0;rotate:-180deg}',
anskw:'from{opacity:0;translate:-90px 0;transform:skewX(30deg)}',
antlt:'from{opacity:0;translate:0 50px;rotate:12deg}',
anfoc:'from{opacity:0;scale:1.5;filter:blur(12px)}',
anunf:'from{opacity:0;transform:perspective(600px) rotateX(-90deg);transform-origin:50% 0}',
ancrn:'from{opacity:0;scale:.1;transform-origin:0 0}',
ancrb:'from{opacity:0;scale:.1;transform-origin:100% 100%}',
anela:'0%{opacity:0;scale:0}45%{opacity:1;scale:1.25}65%{scale:.9}82%{scale:1.05}100%{scale:1}',
anbnl:'0%{opacity:0;translate:-220px 0}60%{opacity:1;translate:24px 0}80%{translate:-10px 0}100%{translate:0 0}',
antrk:'from{opacity:0;letter-spacing:.6em}',
anblk:'from{opacity:0;filter:brightness(0)}',
ancvh:'from{clip-path:inset(0 50% 0 50%)}',
ancvv:'from{clip-path:inset(50% 0 50% 0)}',
/* emphasis */
anejl:'0%,100%{transform:none}22%{transform:skewX(-12deg) skewY(-8deg)}44%{transform:skewX(8deg) skewY(5deg)}66%{transform:skewX(-4deg) skewY(-2deg)}',
anebn:'0%,100%{translate:0 0}25%{translate:0 -22px}50%{translate:0 0}70%{translate:0 -10px}',
aneswg:'0%,100%{rotate:0deg;transform-origin:50% 0}25%{rotate:10deg}50%{rotate:-8deg}75%{rotate:4deg}',
anespn:'to{rotate:360deg}',
anegrw:'50%{scale:1.3}',
aneflp:'to{transform:perspective(700px) rotateY(360deg)}',
anehue:'to{filter:hue-rotate(360deg)}',
aneglp:'50%{filter:drop-shadow(0 0 16px var(--ac,#5cf)) brightness(1.15)}',
anevib:'0%,100%{translate:0 0}20%{translate:-3px 2px}40%{translate:3px -2px}60%{translate:-3px -2px}80%{translate:3px 2px}',
aneshn:'50%{filter:brightness(1.6) saturate(1.3)}',
aneli:'50%{translate:0 -14px;filter:drop-shadow(0 14px 10px rgba(0,0,0,.35))}',
/* exit (element stays hidden afterwards) */
anxfd:'to{opacity:0}',
anxzm:'to{opacity:0;scale:0}',
anxfu:'to{opacity:0;translate:0 -80px}',
anxfw:'to{opacity:0;translate:0 80px}',
anxfl:'to{opacity:0;translate:-120px 0}',
anxfr:'to{opacity:0;translate:120px 0}',
anxsp:'to{opacity:0;rotate:360deg;scale:.2}',
anxbl:'to{opacity:0;filter:blur(16px)}',
anxwp:'to{clip-path:inset(0 0 0 100%)}',
anxcr:'to{clip-path:circle(0 at 50% 50%)}',
anxdr:'to{opacity:0;translate:0 120px;rotate:14deg}'
};
const st=document.createElement('style');st.id='anim-pack-2';
st.textContent=Object.keys(KF).map(k=>'@keyframes '+k+'{'+KF[k]+'}').join('\n');
document.head.appendChild(st);
const G=[['Entrance: subtle & pro',[['su','Slide up (subtle)'],['sd','Slide down (subtle)'],['sl','Slide from left (subtle)'],['sr','Slide from right (subtle)'],['foc','Focus in'],['blk','Fade from black'],['trk','Tracking in (text)'],['cvh','Split open (wide)'],['cvv','Split open (tall)']]],
['Entrance: playful',[['rol','Roll in'],['skw','Skew in'],['tlt','Tilt in'],['unf','Unfold'],['crn','Grow from top-left'],['crb','Grow from bottom-right'],['ela','Elastic'],['bnl','Bounce from left']]],
['Emphasis: more',[['ejl','Jello'],['ebn','Bounce (attention)'],['eswg','Swing'],['espn','Spin 360°'],['egrw','Grow & shrink'],['eflp','Flip 360°'],['ehue','Colour cycle'],['eglp','Glow pulse'],['evib','Vibrate'],['eshn','Shine'],['eli','Lift']]],
['Exit',[['xfd','Fade out'],['xzm','Zoom out'],['xfu','Fly out up'],['xfw','Fly out down'],['xfl','Fly out left'],['xfr','Fly out right'],['xsp','Spin out'],['xbl','Blur out'],['xwp','Wipe out'],['xcr','Circle out'],['xdr','Drop out']]]];
const m=document.getElementById('anm');
if(m){G.forEach(([l,a])=>{const g=document.createElement('optgroup');g.label=l;a.forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;g.appendChild(o)});m.appendChild(g)})}
})()}catch(e){console.error('animation pack 2 failed',e)}
/* ===== animation UX: order badges in the editor + instant preview when you pick an animation ===== */
try{(()=>{
const st=document.createElement('style');st.id='anim-ux';
st.textContent='#frame{counter-reset:anq}#frame [data-an]{counter-increment:anq;outline:1px dashed rgba(255,140,0,.6);outline-offset:2px}#frame [data-an][style*="absolute"]::after{content:counter(anq);position:absolute;top:-11px;left:-11px;min-width:18px;height:18px;padding:0 3px;box-sizing:border-box;text-align:center;border-radius:9px;background:#f80;color:#fff;font:700 11px/18px system-ui,sans-serif;letter-spacing:0;text-transform:none;z-index:9;pointer-events:none}@media print{#frame [data-an]{outline:none}#frame [data-an]::after{display:none!important}}';
document.head.appendChild(st);
const m=document.getElementById('anm');
if(m)m.addEventListener('change',()=>{const v=m.value;if(!v)return;setTimeout(()=>{try{const el=typeof sel!=='undefined'?sel:null;if(!el||!el.isConnected||!el.dataset.an)return;const d=el.dataset;el.style.animation='an'+d.an+' '+(d.ad||.6)+'s '+(d.ae||'ease')+' 0s both';setTimeout(()=>{if(el.isConnected){el.style.removeProperty('animation');if(!el.getAttribute('style'))el.removeAttribute('style')}},(+(d.ad||.6))*1000+300)}catch(e){}},60)});
})()}catch(e){console.error('animation UX failed',e)}
/* ===== PowerPoint-style extras: Selection pane, Animation pane, Align to slide, Eyedropper ===== */
try{(()=>{
const $$=q=>document.querySelector(q),t2=$$('#t2');if(!t2)return;
const st=document.createElement('style');st.textContent='#sfp{position:fixed;right:12px;top:70px;width:290px;max-height:70vh;overflow:auto;z-index:45;background:var(--ub,#fff);color:inherit;border:1px solid #8886;border-radius:12px;box-shadow:0 10px 30px #0005;padding:10px;display:none;font:13px system-ui,sans-serif}#sfp.on{display:block}#sfp h4{margin:0 0 6px;display:flex;justify-content:space-between;align-items:center;font-size:14px}#sfp .r{display:flex;align-items:center;gap:4px;padding:4px 5px;border-radius:7px;cursor:pointer}#sfp .r:hover{background:#8882}#sfp .r.on{background:#3b6cff33;outline:1px solid #3b6cff}#sfp .r span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#sfp .r button{border:0;background:#8883;border-radius:5px;cursor:pointer;padding:1px 6px;color:inherit}#sfp small{opacity:.7;display:block;margin-top:6px}';document.head.appendChild(st);
const P=document.createElement('div');P.id='sfp';document.body.appendChild(P);
let mode='';
const slide=()=>$$('#frame .slide');
const items=()=>{const s=slide();return s?[...new Set([...s.querySelectorAll('.fx,[data-an]')])]:[]};
const lab=e=>{const t=(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,26);const sh=e.dataset.shape;return sh?sh.replace(/^S-/,'')+(t?': '+t:''):(t||e.tagName.toLowerCase()+(e.querySelector('img')?' (image)':''))};
const AN=()=>{const m={};[...$$('#anm').options].forEach(o=>{if(o.value)m[o.value]=o.textContent});return m};
const c=()=>{try{commit()}catch(e){}};
const draw=()=>{document.body.classList.toggle('sf-anim-badges',mode==='an'||(window.sfRibbon&&window.sfRibbon.state&&window.sfRibbon.state.tab==='Animations'));
 if(!mode){P.classList.remove('on');return}
 P.classList.add('on');const its=items();let h='';
 if(mode==='sel'){h='<h4>Selection pane <button class="btn" data-x="1">✕</button></h4>';
  h+=its.length?its.map((e,i)=>`<div class="r${e===sel?' on':''}" data-i="${i}"><span>${lab(e).replace(/</g,'&lt;')}</span><button data-a="eye" title="Show / hide">${e.style.display==='none'?'🚫':'👁'}</button><button data-a="fwd" title="Bring forward">↑</button><button data-a="bwd" title="Send backward">↓</button></div>`).join(''):'<small>No items on this slide yet.</small>';
  h+='<small>Hidden items stay hidden when presenting and exporting.</small>'}
 else{const an=its.filter(e=>e.dataset.an),N=AN();h='<h4>Animation pane <button class="btn" data-x="1">✕</button></h4><div style="display:flex;gap:6px;margin-bottom:6px"><button class="btn" data-a="play">▶ Play all</button><button class="btn" data-a="clr">Clear all</button></div>';
  h+=an.length?an.map((e,i)=>`<div class="r${e===sel?' on':''}" data-i="${its.indexOf(e)}"><b>${i+1}</b><span>${lab(e).replace(/</g,'&lt;')} · ${N[e.dataset.an]||e.dataset.an}</span><button data-a="up" title="Play earlier">↑</button><button data-a="dn" title="Play later">↓</button><button data-a="rm" title="Remove animation">✕</button></div>`).join(''):'<small>No animations yet. Select an item and pick one from the Animation menu.</small>';
  h+='<small>Order = order on the slide, so moving an item earlier or later also changes what sits in front.</small>'}
 P.innerHTML=h};
const open=m=>{mode=mode===m?'':m;draw()};
P.addEventListener('click',ev=>{const t=ev.target;if(t.closest('[data-x]')){mode='';draw();return}
 const a=t.closest('[data-a]'),r=t.closest('.r'),its=items();
 if(a&&a.dataset.a==='play'){$$('#anp').click();return}
 if(a&&a.dataset.a==='clr'){$$('#ancl').click();draw();return}
 if(!r)return;const e=its[+r.dataset.i];if(!e)return;const k=a&&a.dataset.a;
 if(!k){if(e.style.display==='none')return;pick(e);draw();return}
 if(k==='eye'){e.style.display=e.style.display==='none'?'':'none';if(!e.getAttribute('style'))e.removeAttribute('style')}
 else if(k==='fwd'){const n=e.nextElementSibling;if(n)n.after(e)}
 else if(k==='bwd'){const n=e.previousElementSibling;if(n)n.before(e)}
 else if(k==='rm'){delete e.dataset.an;delete e.dataset.ad;delete e.dataset.ae;delete e.dataset.ay}
 else{const an=its.filter(x=>x.dataset.an),j=an.indexOf(e),o=an[j+(k==='up'?-1:1)];if(o&&o.parentNode===e.parentNode){k==='up'?o.before(e):o.after(e)}}
 c();draw()});
let sig='',_sfpT=0;
function schedDraw(){if(!mode||_sfpT)return;_sfpT=requestAnimationFrame(()=>{_sfpT=0;if(!mode)return;const g=mode+items().map(e=>e.dataset.an+(e===sel)+e.style.display).join('|')+(slide()?slide().textContent.length+':'+slide().getElementsByTagName('*').length:0);if(g!==sig){sig=g;draw()}})}
['stage','commit','pick'].forEach(fn=>{const o=window[fn];if(typeof o==='function'&&!o.__sfpH){window[fn]=function(){const r=o.apply(this,arguments);schedDraw();return r};window[fn].__sfpH=1}});
const B=(l,f,t)=>{const b=document.createElement('button');b.className='btn';b.textContent=l;if(t)b.title=t;b.onclick=f;t2.appendChild(b)};
B('Selection pane',()=>open('sel'),'List, select, hide and reorder every item (Alt+F10)');
B('Animation pane',()=>open('an'),'See and reorder all animations on this slide');
const al=document.createElement('select');al.className='btn';al.id='sf_al_slide';al.name='sf_al_slide';al.setAttribute('autocomplete','off');al.title='Align the selected item to the slide';
al.innerHTML='<option value="">Align to slide</option><option value="l">⇤ Left</option><option value="c">↔ Center</option><option value="r">⇥ Right</option><option value="t">⤒ Top</option><option value="m">↕ Middle</option><option value="b">⤓ Bottom</option>';
al.onchange=()=>{const v=al.value;al.value='';if(!v)return;if(!sel||!sel.isConnected||!sel.classList.contains('fx')){alert('Select a text box, shape or image (a movable item) first.');return}
 const sl=slide(),W=sl?sl.offsetWidth:960,H=sl?sl.offsetHeight:540,w=sel.offsetWidth,h=sel.offsetHeight;
 if(v==='l')sel.style.left='0px';else if(v==='c')sel.style.left=Math.round((W-w)/2)+'px';else if(v==='r')sel.style.left=(W-w)+'px';
 else if(v==='t')sel.style.top='0px';else if(v==='m')sel.style.top=Math.round((H-h)/2)+'px';else sel.style.top=(H-h)+'px';c()};
t2.appendChild(al);
B('Eyedropper',async()=>{if(!window.EyeDropper){alert('The eyedropper needs a Chromium browser (Chrome, Edge or Brave).');return}
 if(!sel||!sel.isConnected){alert('Select an item first, then use the eyedropper to copy a colour from anywhere on screen.');return}
 try{const r=await new EyeDropper().open();sel.style.color=r.sRGBHex;if(sel.dataset.shape)sel.style.color=r.sRGBHex;c()}catch(e){}},'Pick any colour on screen and apply it to the selected item');
document.addEventListener('keydown',e=>{if(e.altKey&&e.key==='F10'){e.preventDefault();open('sel')}});
})()}catch(e){console.error('PowerPoint extras failed',e)}
try{const _s=document.createElement('style');_s.textContent='#grid .tc{content-visibility:auto;contain-intrinsic-size:auto 170px}';document.head.appendChild(_s)}catch(e){}
/* ===== Blank slide: one-click empty page (+ icon) so people can build a slide from scratch ===== */
try{(()=>{
const $$=q=>document.querySelector(q);
const ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-5px"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
const st=document.createElement('style');st.textContent='#blk{display:flex;align-items:center;gap:14px;width:100%;margin:12px 0 0;padding:14px 18px;border:2px dashed var(--ul,#8888);border-radius:12px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}#blk:hover,#blk:focus-visible{border-color:currentColor;background:#8881;outline:none}#blk b{display:block;font-size:17px}#blk small{opacity:.7;font-size:13px}#blk .pl{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:10px;background:#8882}#addb svg{margin-right:4px}';
document.head.appendChild(st);
const addBlank=()=>{const th=deck.slides[cur]&&deck.slides[cur].th;deck.slides.splice(cur+1,0,{h:'<div class="s"></div>',...(th?{th}:{})});const g=$$('#gal');if(g)g.classList.remove('on');go(cur+1)};
const box=$$('#gal .box'),nav=$$('#gnav');
if(box&&nav){const b=document.createElement('button');b.id='blk';b.type='button';b.innerHTML='<span class="pl">'+ICON+'</span><span><b>Blank slide</b><small>Start from an empty page and build it yourself: add text, shapes, images, charts and animations</small></span>';b.onclick=addBlank;nav.before(b)}
const add=$$('#add');
if(add){const b=document.createElement('button');b.className='btn';b.id='addb';b.type='button';b.title='Add an empty slide after this one';b.innerHTML=ICON.replace('width="22" height="22"','width="16" height="16"')+'Blank';b.onclick=addBlank;add.after(b)}
})()}catch(e){console.error('blank slide failed',e)}
/* tidy: label uncategorised core templates, make repeated names unique, keep category filter in sync */
try{const _nm={};Object.keys(T).forEach(k=>{const t=T[k];if(!t.c)t.c='Core';if(t.deck)return;const n=t.n;_nm[n]=(_nm[n]||0)+1;if(_nm[n]>1)t.n=n+' ('+_nm[n]+')'});
const _gc=document.getElementById('gc');if(_gc&&![..._gc.options].some(o=>o.value==='Core')){const o=document.createElement('option');o.value='Core';o.textContent='Core';_gc.appendChild(o)}}catch(e){console.error('tidy failed',e)}
if(typeof buildGrid==='function')buildGrid();
}catch(err){console.error('More templates failed to load',err)}})();
