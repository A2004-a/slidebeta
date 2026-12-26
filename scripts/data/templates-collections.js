;
/* JS#025 (L6071-6166) */
/* ===== Pro decks: real-world business templates ===== */
(()=>{try{
const Q=' contenteditable="true"';
const ed=(t,x,s='')=>`<${t}${Q}${s?` style="${s}"`:''}>${x}</${t}>`;
const kk=x=>ed('p',x,'font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase');
const pg=(k,t,b)=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px"><div data-fit style="zoom:1">${kk(k)}${ed('h2',t,'font-size:32px;line-height:1.15;margin:0 0 12px')}<i class="bar" style="width:60px;height:5px;margin:0 0 20px"></i>${b}</div></div>`;
const g=(n,...a)=>{const l=a[a.length-1],st=(a.length>1&&typeof l==='string'&&!/[<>]/.test(l)&&/^[\w-]+:/.test(l))?a.pop():'';return `<div class="g" style="grid-template-columns:${typeof n==='number'?`repeat(${n},1fr)`:n};gap:18px;${st}">${a.join('')}</div>`};
const cd=(h,p,s='')=>`<div class="card" style="${s}">${ed('h3',h,'font-size:21px;margin:0 0 6px')}${ed('p',p,'font-size:16px;line-height:1.4;margin:0')}</div>`;
const kp=(v,l,d,bad,fs=44)=>`<div class="card">${ed('div',v,`font:800 ${fs}px/1 Georgia,serif;color:var(--ac)`)}${ed('p',l,'font-size:16px;margin:8px 0 2px')}${ed('p',d,`font-size:14px;margin:0;font-weight:700;color:${bad?'#ff6b6b':'var(--ac2)'}`)}</div>`;
const ul=(a,fs=20)=>`<ul${Q}>${a.map(x=>`<li style="font-size:${fs}px;margin:0 0 10px">${x}</li>`).join('')}</ul>`;
const tb=(h,r,fs=16)=>`<table class="tbl" style="font-size:${fs}px"><tr>${h.map(x=>`<th${Q}>${x}</th>`).join('')}</tr>${r.map(a=>`<tr>${a.map((x,j)=>`<td${Q}${j?'':' style="font-weight:700"'}>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const pr=(l,v)=>`<div style="display:flex;justify-content:space-between;font-size:18px;margin-top:6px">${ed('span',l)}${ed('span',v+'%','font-weight:700')}</div><div class="pg"><i style="width:${v}%"></i></div>`;
const br=a=>`<div><div class="bars" style="height:230px">${a.map(([l,v,p])=>`<div style="height:${p}%;font-size:18px"${Q}>${v}</div>`).join('')}</div><div style="display:flex;gap:26px;margin-top:8px">${a.map(([l])=>ed('p',l,'flex:1;text-align:center;font-size:15px;opacity:.75;margin:0')).join('')}</div></div>`;
const ch=a=>`<div style="display:flex;gap:4px;margin:6px 0 24px">${a.map(x=>ed('div',x,'clip-path:polygon(0 0,90% 0,100% 50%,90% 100%,0 100%,10% 50%);padding:26px 28px;background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff;text-align:center;flex:1;font-weight:700;font-size:19px')).join('')}</div>`;
const tl=a=>`<div class="tl" style="grid-template-columns:repeat(${a.length},1fr);margin-top:34px">${a.map(([b,p])=>`<div>${ed('b',b,'font-size:21px')}${ed('p',p,'font-size:16px;line-height:1.4')}</div>`).join('')}</div>`;
const cv=(k,t,s,by)=>`<div class="s"><span class="orb" style="width:360px;height:360px;right:-90px;top:-100px"></span><span class="orb" style="width:110px;height:110px;right:170px;bottom:56px;opacity:.5"></span>${kk(k)}${ed('h1',t,'font-size:60px;max-width:700px;margin:0 0 14px')}${ed('p',s,'font-size:22px;max-width:600px;opacity:.9')}<i class="bar"></i>${ed('p',by,'font-size:17px;margin-top:22px;opacity:.75')}</div>`;
const sg=(a,b)=>`<div class="card">${ed('h3',a,'font-size:21px')}${b}</div>`;
const nx=(by)=>ed('p',by,'font-size:17px;opacity:.75;margin-top:20px');
const M='margin-top:14px';
const D=[];
const add=(n,by,tt,pa,pb,s)=>D.push({n,by,tt,pa,pb,s});

const B1='Priya Nair · Co-founder and CEO';
add('Startup pitch deck',B1,'Lumora','Your name and role, for example  Priya Nair · CEO','Your company name',[
cv('Seed round · 2026','Lumora','Automated invoice reconciliation for finance teams that want to close the books in days, not weeks.',B1),
pg('The problem','Finance teams lose 12 days every month to manual reconciliation',g(3,cd('Slow','Spreadsheets and email threads stretch the monthly close to 9–12 working days.')+cd('Error-prone','About 1 in 20 entries needs rework after audit, and each fix takes hours.')+cd('Expensive','A ten-person finance team spends about $310K a year just matching invoices.'),M)),
pg('The solution','Lumora matches, flags and explains every mismatch automatically',ch(['Connect','Match','Review','Close'])+ul(['Connects to your ERP, bank feeds and billing tools in under a day','Matches 94% of lines automatically and explains the rest in plain words','Keeps a full audit trail for every decision'])),
pg('Market','A $14B market with a clear place to start',g(3,kp('$14B','TAM · all mid-market finance teams','Worldwide')+kp('$3.2B','SAM · ERP-connected teams','US and EU')+kp('$90M','SOM · our year-5 target','2,500 customers'))+ed('p','Beachhead: US software and services firms with 50–500 employees.','font-size:18px;margin-top:22px')),
pg('Traction','Annual recurring revenue grew 4.5× in twelve months',g('1.5fr 1fr',br([['Q3 25','$0.6M',22],['Q4 25','$0.9M',33],['Q1 26','$1.4M',52],['Q2 26','$2.0M',74],['Q3 26','$2.7M',100]])+'',`<div style="display:grid;gap:14px">${kp('42','paying customers','+15 this quarter')}${kp('118%','net revenue retention','Target: 110%')}</div>`,'align-items:end')),
pg('Business model','Simple per-seat pricing that grows with usage',g(3,cd('Starter · $199/mo','Up to 3 users and 2 integrations. Self-serve setup.')+cd('Growth · $649/mo','Up to 15 users, unlimited integrations, priority support.')+cd('Enterprise · Custom','SSO, custom controls and a dedicated success manager.'))+ul(['Average contract value today: $14K a year','Gross margin 82%, payback under 9 months'],19)),
pg('Competition','We win on speed to set up and on explaining every mismatch',tb(['','Lumora','Legacy suites','Spreadsheets'],[['Setup time','Under 1 day','3–6 months','None'],['Explains mismatches','✓','✗','✗'],['Full audit trail','✓','✓','✗'],['Price per team','$$','$$$$','$']],18)),
pg('Roadmap','What the next twelve months look like',tl([['Q4 2026','Launch in the EU'],['Q1 2027','SOC 2 Type II report'],['Q2 2027','Enterprise tier and SSO'],['Q3 2027','Accounting-firm partner channel']])+ed('p','Go-to-market: outbound to finance leaders, plus integration marketplace listings.','font-size:18px;margin-top:26px')),
pg('Team','A team that has built this before',g(4,cd('Priya Nair','CEO. Ten years in finance operations at a payments company.')+cd('Marcus Lee','CTO. Built matching systems at a large search company.')+cd('Elena Ruiz','Sales. Grew a billing startup from $1M to $20M.')+cd('Sam Okafor','Product. Led ERP integrations at an accounting software firm.'))),
pg('The ask','Raising $4M to reach $5M ARR in 18 months',g(2,`<div>${pr('Engineering and data',45)}${pr('Go-to-market',35)}${pr('Operations and security',20)}</div>`,sg('What this unlocks',ul(['EU launch and SOC 2','Sales team from 3 to 8','18 months of runway'],18)))+nx('name@company.com'))
]);

const B2='Dana Reyes · VP Operations';
add('Quarterly business review',B2,'Northwind','Your name and role, for example  Dana Reyes · VP Operations','Your company or team name',[
cv('Quarterly business review','Northwind Q3 2026','Results against plan, what drove them, and what we need next quarter.',B2),
pg('Executive summary','Q3 beat plan on revenue and margin. Churn is the one area to fix',ul(['Revenue of $12.4M, 8% ahead of plan and 14% up on last year','Gross margin 61.2%, up 1.4 points after the supplier renegotiation','Customer churn rose to 3.1%, driven by two large mid-market accounts','Q4 focus: retention plan, seasonal capacity and margin'],22)),
pg('Key metrics','Four numbers that tell the story',g(4,kp('$12.4M','Revenue','+8% vs plan',0,36)+kp('61.2%','Gross margin','+1.4 pts',0,36)+kp('46','Net promoter score','+5 vs Q2',0,36)+kp('3.1%','Customer churn','+0.6 pts',1,36))),
pg('Revenue','September was the strongest month of the year',g('1.4fr 1fr',br([['Jul','$3.9M',80],['Aug','$4.1M',87],['Sep','$4.4M',100]]),cd('What drove it','Two enterprise renewals closed early and the new pricing tier lifted average order value by 6%.'),'align-items:center')),
pg('Objectives','Three of four objectives are on track',g(2,`<div>${pr('Grow revenue to $48M',88)}${pr('Improve gross margin to 62%',94)}${pr('Reach NPS of 50',72)}${pr('Cut churn below 2.5%',35)}</div>`,cd('Watch item','The churn objective is only 35% complete. The retention plan is on the next slides.'))),
pg('Risks','Four risks we are actively managing',tb(['Risk','Impact','Owner','Mitigation'],[['Two large accounts may leave','High','Sales','Executive sponsor calls this month'],['Supplier delay on a key part','Medium','Operations','Second source approved by Oct 31'],['Holiday support volume','Medium','Support','Add 6 seasonal agents by Nov 15'],['Currency swings on EU revenue','Low','Finance','Hedge half of Q4 exposure']])),
pg('Next quarter','Three priorities for Q4',g(3,cd('1. Retention','Launch the account health score and a weekly risk review.')+cd('2. Capacity','Hire seasonal support and confirm warehouse shifts.')+cd('3. Margin','Lock in supplier terms and finish the packaging redesign.'),M)),
pg('Decisions','What we need from this group today',tb(['Decision needed','Owner','Needed by'],[['Approve $180K retention program','CFO','Oct 10'],['Confirm seasonal hiring plan','COO','Oct 15'],['Sign second-source supplier contract','Procurement','Oct 31']],18)+nx(B2))
]);

const B3='Jordan Blake · Project Manager';
add('Project kickoff',B3,'Project Atlas','Your name and role, for example  Jordan Blake · Project Manager','Your project name',[
cv('Project kickoff','Project Atlas','Replace the legacy order system with one platform by June 2027.',B3),
pg('Why we are doing this','Order handling is slow, manual and hard to change',g(3,kp('6 days','Today: time to fix an order error','Goal: 1 day')+kp('4 systems','Today: tools touched per order','Goal: 1 platform')+kp('$1.1M','Yearly cost of manual work','Goal: cut by 60%'),M)),
pg('Scope','What is in and what is out',g(2,sg('In scope',ul(['Order entry and tracking','Inventory sync with warehouses','Customer notifications','Migration of the last 3 years of data'],18))+`<div class="card" style="border-color:var(--ac2)">${ed('h3','Out of scope','font-size:21px;color:var(--ac2)')}${ul(['Finance and invoicing systems','Mobile app redesign','Supplier portal','Data older than 2023'],18)}</div>`)),
pg('Timeline','Five phases to go-live in June 2027',tl([['Sep–Oct','Discovery and design'],['Nov–Jan','Build core platform'],['Feb–Mar','Pilot at two sites'],['Apr–May','Roll out to all sites'],['Jun','Retire old system']])+ed('p','The steering committee reviews progress at the end of each phase.','font-size:18px;margin-top:26px')),
pg('Team','Who does what',tb(['Name','Role','Time','Responsible for'],[['Jordan Blake','Project manager','100%','Plan, budget, reporting'],['Mei Tanaka','Tech lead','100%','Architecture and delivery'],['Luis Romero','Operations lead','50%','Process design and testing'],['Ana Petrov','Change manager','40%','Training and communications']])),
pg('Risks','What could slow us down, and what we will do about it',tb(['Risk or assumption','Likelihood','If it happens','Plan'],[['Site teams lack time for testing','High','Pilot slips 4+ weeks','Backfill two testers'],['Data quality is worse than expected','Medium','Migration takes longer','Data audit in October'],['Vendor changes its API','Low','Rework of integrations','Lock contract versions']])),
pg('Ways of working','How we will stay in step',g(3,cd('Daily','A 15-minute stand-up at 9:30. Blockers are raised the same day.')+cd('Weekly','A Thursday status note: progress, risks and decisions needed.')+cd('Monthly','Steering committee reviews budget, scope and milestones.'),M)),
pg('Next steps','What happens in the next four weeks',tb(['Next step','Owner','Date'],[['Send invites and workspace access','Jordan','Sep 30'],['Confirm pilot sites','Luis','Oct 7'],['Finish requirements workshops','Mei','Oct 24'],['First steering committee','Jordan','Oct 31']],18)+nx(B3))
]);

const B4='Amira Khan · Product Marketing Lead';
add('Product launch plan',B4,'Pulse 2.0','Your name and role, for example  Amira Khan · Product Marketing','Your product name',[
cv('Go-to-market plan','Pulse 2.0 launch','How we introduce the new version to customers, the press and our own sales team.',B4),
`<div class="s">${kk('Positioning')}${ed('p','For operations leaders who juggle too many dashboards, Pulse 2.0 is the single view of what needs attention today.','font:700 33px/1.3 Georgia,serif;margin:0 0 20px')}${ed('p','Unlike general reporting tools, it spots problems before customers notice.','font-size:22px;color:var(--ac)')}<i class="bar"></i></div>`,
pg('Audience','Three groups we need to reach',g(3,cd('Operations leaders','Own daily results. Want fewer meetings and earlier warnings.')+cd('IT and data teams','Want simple setup and control over who sees what.')+cd('Executives','Want one trusted number instead of five conflicting reports.'),M)),
pg('Messages','Three pillars, one proof point',g(3,cd('See it early','Alerts arrive hours before a missed target, not days after.')+cd('Set up in a day','Ready-made connectors for 40 common tools.')+cd('Trusted by all','One definition for each metric, shared across teams.'))+ed('p','Proof point: beta customers cut weekly reporting time by 5 hours.','font-size:19px;margin-top:22px;color:var(--ac)')),
pg('Channels','Where the launch budget goes',tb(['Channel','Goal','Owner','Budget'],[['Email to customers','900 demo requests','Lifecycle','$8K'],['Launch webinar','1,500 registrants','Events','$15K'],['Paid search and social','2,000 trial sign-ups','Growth','$60K'],['Press and analysts','10 published articles','Communications','$12K']])),
pg('Timeline','Launch calendar',tl([['6 weeks before','Beta stories and press briefings under embargo'],['2 weeks before','Sales training done and website ready'],['Launch day','Announcement, email and webinar'],['30 days after','Review results and adjust spend']])),
pg('Success metrics','What good looks like after 30 days',g(4,kp('3,000','Trial sign-ups','Target',0,36)+kp('900','Demo requests','Target',0,36)+kp('18%','Trial to paid','Target',0,36)+kp('$1.4M','Pipeline created','Target',0,36))),
pg('Budget','$117K in total',tb(['Item','Cost'],[['Paid media','$60K'],['Events and webinar','$15K'],['Content and design','$22K'],['Email and press','$20K'],['Total','$117K']],20)+nx(B4))
]);

const B5='Chris Doyle · Account Executive';
add('Sales proposal',B5,'Harbor Logistics','Your name and role, for example  Chris Doyle · Account Executive','Your client name',[
cv('Proposal','Proposal for Harbor Logistics','A plan to cut delivery costs and give your customers live tracking within one quarter.',B5),
pg('What we heard','Your growth is outpacing your delivery operations',ul(['Delivery cost per parcel rose 11% in the last year','Dispatchers still assign routes by hand every morning','Customers call support to ask where their order is','You want a fix in place before the holiday peak'],22)),
pg('Our recommendation','Route planning, live tracking and a dispatcher dashboard',ch(['Plan routes','Track drivers','Notify customers','Report'])+ul(['Daily routes that respect time windows and vehicle limits','Tracking links sent to customers by text message','A weekly cost and on-time report for your leadership team'])),
pg('Delivery plan','Live in 10 weeks, with your team trained at each step',tl([['Weeks 1–2','Discovery and data import'],['Weeks 3–6','Configure and test routes'],['Weeks 7–8','Pilot at one depot'],['Weeks 9–10','Roll out and train']])),
pg('Investment','A clear first-year price',tb(['Phase','What is included','Fee'],[['Setup','Discovery, configuration, data import','$18,000'],['Training','4 workshops and a dispatcher guide','$6,000'],['Subscription','Up to 120 drivers, per year','$54,000'],['Total first year','','$78,000']],18)),
pg('Results elsewhere','A similar regional carrier saw results in the first quarter',g(3,kp('-19%','Cost per delivery','First 90 days')+kp('96%','On-time deliveries','Up from 88%')+kp('-41%','Where-is-my-order calls','Within 2 months'))+ed('p','“We stopped planning routes by hand in the second week.” Operations director, regional carrier','font:italic 20px Georgia,serif;margin-top:22px')),
pg('Why us','Three reasons teams choose us',g(3,cd('Built for logistics','Focused only on delivery operations for 9 years.')+cd('Fast to start','Most customers go live in under 10 weeks.')+cd('Support that answers','A named contact and a 2-hour response promise.'),M)),
pg('Next steps','Three steps to start before the holiday peak',tb(['Step','Who','When'],[['Review and sign the proposal','Harbor Logistics','By Oct 15'],['Kickoff and data access','Both teams','Week of Oct 20'],['Pilot depot goes live','Both teams','Early December']],18)+nx(B5))
]);

const N={};
D.forEach((d,i)=>{const ks=d.s.map((h,j)=>{const k=`pro${i}_${j}`;N[k]={n:`${d.n} · slide ${j+1}`,c:'Pro slides',h};return k});
N[`prod${i}`]={n:`${d.n} · ${ks.length} slides`,c:'Pro decks',deck:ks,by:d.by,tt:d.tt,nm:'Team',pa:d.pa,pb:d.pb,get h(){return N[ks[0]].h}}});
const old=Object.getOwnPropertyDescriptors(T);
Object.keys(T).forEach(k=>{delete T[k]});
Object.defineProperties(T,Object.getOwnPropertyDescriptors(N));
Object.defineProperties(T,old);
$('#gc').innerHTML='<option value="">All categories</option><option value="__recent">★ Recently used</option>'+[...new Set(Object.values(T).map(t=>t.c).filter(Boolean))].map(c=>`<option>${c}</option>`).join('');
buildGrid();
}catch(err){console.error('Pro decks failed to load',err)}})();
;
/* JS#026 (L6167-6305) */
/* ===== Role sets: coding, research, physics, business analyst, office proposal ===== */
(()=>{try{
const Q=' contenteditable="true"';
const ed=(t,x,s='')=>`<${t}${Q}${s?` style="${s}"`:''}>${x}</${t}>`;
const kk=x=>ed('p',x,'font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase');
const pg=(k,t,b)=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px"><div data-fit style="zoom:1">${kk(k)}${ed('h2',t,'font-size:32px;line-height:1.15;margin:0 0 12px')}<i class="bar" style="width:60px;height:5px;margin:0 0 20px"></i>${b}</div></div>`;
const g=(n,...a)=>{const l=a[a.length-1],st=(a.length>1&&typeof l==='string'&&!/[<>]/.test(l)&&/^[\w-]+:/.test(l))?a.pop():'';return `<div class="g" style="grid-template-columns:${typeof n==='number'?`repeat(${n},1fr)`:n};gap:18px;${st}">${a.join('')}</div>`};
const cd=(h,p,s='')=>`<div class="card" style="${s}">${ed('h3',h,'font-size:21px;margin:0 0 6px')}${ed('p',p,'font-size:16px;line-height:1.4;margin:0')}</div>`;
const kp=(v,l,d,bad,fs=40)=>`<div class="card">${ed('div',v,`font:800 ${fs}px/1 Georgia,serif;color:var(--ac)`)}${ed('p',l,'font-size:16px;margin:8px 0 2px')}${ed('p',d,`font-size:14px;margin:0;font-weight:700;color:${bad?'#ff6b6b':'var(--ac2)'}`)}</div>`;
const ul=(a,fs=20)=>`<ul${Q}>${a.map(x=>`<li style="font-size:${fs}px;margin:0 0 10px">${x}</li>`).join('')}</ul>`;
const tb=(h,r,fs=16)=>`<table class="tbl" style="font-size:${fs}px"><tr>${h.map(x=>`<th${Q}>${x}</th>`).join('')}</tr>${r.map(a=>`<tr>${a.map((x,j)=>`<td${Q}${j?'':' style="font-weight:700"'}>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const pr=(l,v)=>`<div style="display:flex;justify-content:space-between;font-size:18px;margin-top:6px">${ed('span',l)}${ed('span',v+'%','font-weight:700')}</div><div class="pg"><i style="width:${v}%"></i></div>`;
const br=a=>`<div><div class="bars" style="height:220px">${a.map(([l,v,p])=>`<div style="height:${p}%;font-size:17px"${Q}>${v}</div>`).join('')}</div><div style="display:flex;gap:26px;margin-top:8px">${a.map(([l])=>ed('p',l,'flex:1;text-align:center;font-size:15px;opacity:.75;margin:0')).join('')}</div></div>`;
const ch=a=>`<div style="display:flex;gap:4px;margin:6px 0 22px">${a.map(x=>ed('div',x,'clip-path:polygon(0 0,90% 0,100% 50%,90% 100%,0 100%,10% 50%);padding:24px 26px;background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff;text-align:center;flex:1;font-weight:700;font-size:18px')).join('')}</div>`;
const tl=a=>`<div class="tl" style="grid-template-columns:repeat(${a.length},1fr);margin-top:30px">${a.map(([b,p])=>`<div>${ed('b',b,'font-size:20px')}${ed('p',p,'font-size:16px;line-height:1.4')}</div>`).join('')}</div>`;
const cb=x=>`<pre${Q} class="code" style="margin:0;font-size:17px;line-height:1.55;white-space:pre-wrap">${x}</pre>`;
const chip=a=>`<div style="display:flex;flex-wrap:wrap;gap:10px">${a.map(x=>ed('span',x,'background:var(--cd);border:2px solid var(--ac);border-radius:20px;padding:8px 18px;font-size:18px')).join('')}</div>`;
const fm=x=>ed('div',x,'font:700 54px/1.1 Georgia,serif;color:var(--ac);text-align:center;padding:18px;background:var(--cd);border-radius:12px;margin-bottom:16px');
const ph=x=>ed('div',x,'height:250px;border-radius:14px;background:linear-gradient(135deg,var(--ac),var(--ac2));opacity:.85;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;text-align:center;padding:16px');
const cv=(k,t,s,by)=>`<div class="s"><span class="orb" style="width:340px;height:340px;right:-90px;top:-100px"></span><span class="orb" style="width:100px;height:100px;right:170px;bottom:56px;opacity:.5"></span>${kk(k)}${ed('h1',t,'font-size:56px;max-width:700px;margin:0 0 14px')}${ed('p',s,'font-size:21px;max-width:600px;opacity:.9')}<i class="bar"></i>${ed('p',by,'font-size:17px;margin-top:22px;opacity:.75')}</div>`;
const end=(t,s)=>`<div class="s center"><span class="orb" style="width:240px;height:240px;left:-70px;bottom:-80px"></span>${ed('h1',t,'font-size:64px')}${ed('p',s,'font-size:22px')}<i class="bar"></i></div>`;
const M='margin-top:12px';
const sv=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;max-height:300px;display:block;background:var(--cd);border-radius:14px;color:inherit" role="img">${b}</svg>`;
const svSetup=sv(420,250,`<rect x="20" y="140" width="330" height="10" rx="3" fill="currentColor" opacity=".55"/><rect x="90" y="96" width="90" height="38" rx="6" fill="var(--ac)"/><circle cx="108" cy="142" r="8" fill="currentColor"/><circle cx="162" cy="142" r="8" fill="currentColor"/><text x="135" y="121" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">cart</text><line x1="180" y1="112" x2="364" y2="112" stroke="currentColor" stroke-width="2"/><circle cx="364" cy="126" r="14" fill="none" stroke="currentColor" stroke-width="3"/><line x1="378" y1="126" x2="378" y2="188" stroke="currentColor" stroke-width="2"/><rect x="362" y="188" width="32" height="34" rx="4" fill="var(--ac2)"/><text x="412" y="242" text-anchor="end" font-size="14" fill="currentColor">hanging mass</text><rect x="240" y="86" width="6" height="58" fill="currentColor" opacity=".8"/><rect x="290" y="86" width="6" height="58" fill="currentColor" opacity=".8"/><text x="268" y="74" text-anchor="middle" font-size="14" fill="currentColor">light gates</text><text x="60" y="172" font-size="14" fill="currentColor">level track</text>`);
const svGraph=sv(400,250,`<g stroke="currentColor" opacity=".25"><line x1="50" y1="147.5" x2="380" y2="147.5"/><line x1="50" y1="105" x2="380" y2="105"/><line x1="50" y1="62.5" x2="380" y2="62.5"/><line x1="50" y1="20" x2="380" y2="20"/></g><g stroke="currentColor" stroke-width="2"><line x1="50" y1="190" x2="380" y2="190"/><line x1="50" y1="20" x2="50" y2="190"/></g><line x1="50" y1="190" x2="347" y2="31" stroke="var(--ac)" stroke-width="3" stroke-dasharray="8 5"/><g fill="var(--ac2)" stroke="#fff" stroke-width="2"><circle cx="116" cy="154" r="7"/><circle cx="182" cy="119" r="7"/><circle cx="248" cy="85" r="7"/><circle cx="314" cy="49" r="7"/></g><g font-size="13" fill="currentColor" text-anchor="middle"><text x="50" y="208">0</text><text x="116" y="208">0.1</text><text x="182" y="208">0.2</text><text x="248" y="208">0.3</text><text x="314" y="208">0.4</text><text x="380" y="208">0.5</text><text x="215" y="232" font-weight="700">Force (N)</text></g><g font-size="13" fill="currentColor" text-anchor="end"><text x="42" y="194">0</text><text x="42" y="151">0.25</text><text x="42" y="109">0.5</text><text x="42" y="66">0.75</text><text x="42" y="24">1.0</text></g><text x="56" y="14" font-size="13" font-weight="700" fill="currentColor">a (m/s²)</text>`);
const svTrend=sv(560,250,`<g stroke="currentColor" stroke-width="2"><line x1="60" y1="200" x2="540" y2="200"/></g><line x1="60" y1="147" x2="540" y2="147" stroke="var(--ac2)" stroke-width="2" stroke-dasharray="7 6"/><text x="538" y="140" text-anchor="end" font-size="14" fill="var(--ac2)" font-weight="700">target 2.5%</text><polyline points="90,157 233,136 376,104 519,83" fill="none" stroke="var(--ac)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g fill="var(--ac)" stroke="#fff" stroke-width="2"><circle cx="90" cy="157" r="8"/><circle cx="233" cy="136" r="8"/><circle cx="376" cy="104" r="8"/><circle cx="519" cy="83" r="8"/></g><g font-size="19" font-weight="700" fill="currentColor" text-anchor="middle"><text x="90" y="139">2.4%</text><text x="233" y="118">2.6%</text><text x="376" y="86">2.9%</text><text x="519" y="65">3.1%</text></g><g font-size="16" fill="currentColor" text-anchor="middle" opacity=".8"><text x="90" y="226">Jun</text><text x="233" y="226">Jul</text><text x="376" y="226">Aug</text><text x="519" y="226">Sep</text></g>`);
const appMock=`<div style="border:2px solid var(--ac);border-radius:12px;overflow:hidden;background:var(--cd)"><div style="background:var(--ac);padding:8px 14px;font-size:14px;color:#fff;display:flex;gap:10px;align-items:center"><span>● ● ●</span><span style="opacity:.9">localhost:5000/today</span></div><div style="padding:14px 18px;font-size:18px;line-height:2">${ed('div','☑ Finish physics report · today')}${ed('div','☐ Read chapter 4 · Thu')}${ed('div','☐ Submit code review · Fri')}</div></div>`;
const D=[];
const add=(c,n,by,tt,pa,pb,s)=>D.push({c,n,by,tt,pa,pb,s});

/* 1 CODING STUDENT */
const CB='Your name · Class · Instructor';
add('Coding student','Coding project','Your name · Class · Instructor','TaskTrail','Your name, class and instructor','Your project name',[
cv('Software project',`TaskTrail`,'A study planner that turns deadlines into a daily to-do list.',CB),
pg('Problem and goal','What problem does this project solve?',g(2,cd('The problem','Students track deadlines in five different places and miss due dates.')+cd('The goal','One app that lists what to do today, sorted by due date and effort.'))+ul(['Users: students in my class','Success: adding a task takes under 10 seconds'],19)),
pg('Tech stack','Tools and why I chose them',chip(['Python 3.12','Flask','SQLite','HTML + CSS','pytest','Git + GitHub'])+ul(['Flask: small and easy to learn for a first web project','SQLite: no server to set up, one file to back up'],19).replace('<ul','<ul style="margin-top:24px"')),
pg('Architecture','How the parts fit together',ch(['Browser','Flask routes','Task logic','SQLite'])+ul(['Routes only handle requests and responses','Task logic holds the rules, so it is easy to test','Database access lives in one file'],19)),
pg('Key code','The function that ranks tasks',g('1.3fr 1fr',cb(`def rank(tasks, today):\n    def score(t):\n        days = (t.due - today).days\n        return days - t.effort\n    return sorted(tasks, key=score)`),cd('How it works','Tasks due soonest with the most effort come first. Sorting uses one small scoring function.'),'align-items:center')),
pg('Demo','What the app does',g('1.2fr 1fr',appMock,ul(['Add a task with a due date','Mark it done with one click','Today view updates instantly'],19),'align-items:center')),
pg('Challenge and fix','The hardest bug I solved',g(2,`<div class="card" style="border-color:#ff6b6b">${ed('h3','Before','font-size:21px;color:#ff6b6b')}${ed('p','Tasks due today sometimes showed up as overdue because of time zones.','font-size:17px')}</div>`,`<div class="card" style="border-color:var(--ac2)">${ed('h3','After','font-size:21px;color:var(--ac2)')}${ed('p','I stored dates without times and compared calendar days only. Bug fixed and covered by a test.','font-size:17px')}</div>`)),
pg('Testing','How I know it works',g('1.2fr 1fr',tb(['Test','Result'],[['Add and list tasks','✓ Pass'],['Ranking order','✓ Pass'],['Empty title rejected','✓ Pass'],['Very long title','✗ Fix planned']],18),`<div>${pr('Code covered by tests',78)}${pr('Features finished',90)}</div>`)),
pg('Timeline','Work log',tl([['Week 1','Plan and sketch screens'],['Week 2','Database and routes'],['Week 3','Ranking and tests'],['Week 4','Polish and demo']])+ed('p','Commits: 42 · Repository: github.com/username/tasktrail','font-size:17px;margin-top:22px;opacity:.8')),
pg('Lessons and next steps','What I learned and what comes next',g(2,cd('Learned','Write tests earlier. Small functions are easier to fix. Commit often.')+cd('Next','Add reminders by email, user accounts and a mobile-friendly layout.'))),
end('Thank you','Questions? Code: github.com/username/tasktrail')]);

/* 2 RESEARCH STUDENT */
const RB='Your name · Supervisor · Department';
add('Research student','Research presentation',RB,'Sleep and Memory','Your name, supervisor and department','Your research title',[
cv('Research presentation','Sleep and Memory in University Students','Does one week of earlier bedtimes improve recall on a standard memory test?',RB),
pg('Background','What is already known',ul(['Sleep supports memory consolidation (Author, Year)','Most studies use adults in lab settings, not students in daily life (Author, Year)','Gap: few field studies with a short, realistic sleep change'],21)),
pg('Research question','Question, hypothesis and why it matters',g('1fr 1fr',cd('Question','Does going to bed one hour earlier for 7 days improve word recall?')+cd('Hypothesis','Recall scores will be higher after the earlier-bedtime week than after a normal week.'))+ed('p','Significance: simple advice students could act on.','font-size:18px;margin-top:20px;color:var(--ac)')),
pg('Method','Design, participants and measures',tb(['Item','Description'],[['Design','Within-subject, two conditions'],['Participants','48 students, ages 18–24'],['Measure','15-word recall test each morning'],['Analysis','Paired t-test, α = 0.05']],18)),
pg('Procedure','Step by step',ch(['Baseline week','Recall test','Earlier-bedtime week','Recall test'])+ul(['Sleep logged in a daily diary','Order of weeks randomised across participants'],19)),
pg('Results','Average recall rose after the earlier-bedtime week',g('1.3fr 1fr',br([['Normal week','9.1',62],['Earlier bedtime','11.4',78]]),cd('Statistics','Mean difference = 2.3 words, t(47) = 3.4, p = .001, d = 0.49.'),'align-items:center')),
pg('Key findings','Three things the data show',g(3,kp('+2.3','words recalled','Medium effect')+kp('39 of 48','improved','81% of participants')+kp('7.4 h','average sleep','Up from 6.6 h'),M)),
pg('Discussion','What the findings mean',ul(['Results fit earlier work on sleep and consolidation','Extra sleep, not just timing, may explain the gain','Practical: a one-hour shift is achievable for students'],21)),
pg('Limitations','What to keep in mind',g(2,cd('Sample','Volunteers from one university; may not represent all students.')+cd('Measurement','Sleep was self-reported, not measured with a device.'))),
pg('Conclusion and future work','Answer, then next steps',g(2,cd('Conclusion','Earlier bedtimes for one week improved recall by about two words.')+cd('Next','Longer study, wearable sleep tracking and a wider sample.'))),
pg('References','Sources cited',ul(['Author, A. (Year). Title of the article. <i>Journal</i>, 12(3), 45–67.','Author, B., &amp; Author, C. (Year). <i>Title of book</i>. Publisher.','Author, D. (Year). Title of the report. Organisation.'],18))]);

/* 3 PHYSICS STUDENT */
const PB='Your name · Class · Teacher';
add('Physics student','Physics lab report',PB,"Newton's Second Law",'Your name, class and teacher','Your experiment title',[
cv('Physics lab report',"Testing Newton's Second Law",'Does the acceleration of a cart depend on the force pulling it?',PB),
pg('Concept and law','The principle behind the experiment',fm('F = m × a')+ul(['F: net force in newtons (N)','m: mass in kilograms (kg)','a: acceleration in metres per second squared (m/s²)'],19)),
pg('Aim and hypothesis','What we tested and expected',g(2,cd('Aim','Measure how the acceleration of a cart changes as the pulling force increases.')+cd('Hypothesis','Acceleration will double when force doubles, if mass stays constant.'))),
pg('Apparatus and setup','What we used',g('1.1fr 1fr',svSetup,ul(['Dynamics cart and track','Hanging masses and pulley','Light gates and timer','Balance (±0.1 g)'],18),'align-items:center')),
pg('Variables','What changed, what was measured, what stayed the same',tb(['Type','Variable'],[['Independent','Pulling force (0.1–0.5 N)'],['Dependent','Acceleration of the cart'],['Controlled','Cart mass, track angle, friction']],19)),
pg('Method','Procedure in steps',ul(['Level the track and weigh the cart.','Attach the hanging mass and release the cart.','Record the time between light gates.','Repeat three times for each force.','Calculate the average acceleration.'],19)),
pg('Data','Measured accelerations',tb(['Force (N)','Trial 1','Trial 2','Trial 3','Mean (m/s²)'],[['0.10','0.21','0.20','0.22','0.21'],['0.20','0.41','0.43','0.42','0.42'],['0.30','0.62','0.61','0.64','0.62'],['0.40','0.82','0.85','0.83','0.83']],18)),
pg('Graph','Acceleration rises steadily with force',g('minmax(0,1.2fr) minmax(0,1fr)',svGraph,cd('Analysis','The gradient of a force against acceleration graph gives the mass: about 0.48 kg.'),'align-items:center')),
pg('Error analysis','How reliable are the results?',tb(['Source','Effect','Improvement'],[['Friction in the wheels','Lower acceleration','Use an air track'],['Timer resolution ±0.01 s','Small random error','Use more trials'],['Reading the mass scale','Systematic offset','Recalibrate balance']],17)+ed('p','Percentage difference from theory: 3%.','font-size:18px;margin-top:16px;color:var(--ac)')),
pg('Conclusion','Result against theory',g(2,cd('Result','Measured mass 0.48 kg vs weighed 0.50 kg. The data support F = m × a.')+cd('Improve','Reduce friction, add more force values and repeat on a longer track.'))),
pg('Real-world link','Where this law shows up',g(3,cd('Cars','Engine force and mass decide how fast a car speeds up.')+cd('Sport','A lighter bike accelerates faster for the same push.')+cd('Space','Rocket thrust gives large mass a small acceleration.'),M))]);

/* 4 BUSINESS ANALYST */
const BB='Your name · Business Analyst · Team';
add('Business analyst','Analysis readout',BB,'Churn Analysis','Your name, role and team','Your analysis title',[
cv('Analysis readout','Why Customers Leave: Q3 Churn Analysis','What drives churn, who is most at risk, and what to do about it.',BB),
pg('Business question','What we set out to answer',g(2,cd('Question','Why did monthly churn rise from 2.4% to 3.1% this quarter?')+cd('Decision this informs','Where to spend the $180K retention budget in Q4.'))),
pg('Data and approach','Sources, period and method',tb(['Item','Detail'],[['Sources','CRM, billing, support tickets'],['Period','Jan–Sep 2026, 14,800 accounts'],['Method','Cohort analysis and logistic regression'],['Caveat','Support data missing for 3% of accounts']],18)),
pg('KPI snapshot','Where we stand today',g(4,kp('3.1%','Monthly churn','+0.7 pts',1,34)+kp('$9.8M','Revenue at risk','Annualised',1,34)+kp('94%','Data completeness','Good',0,34)+kp('11 mo','Median tenure of churned','Early-life risk',1,34))),
pg('Trend','Churn climbed for four months in a row',svTrend),
pg('Segments','Who is churning',tb(['Segment','Accounts','Churn','vs average'],[['SMB, monthly plan','5,200','5.4%','+2.3 pts'],['Mid-market, annual','3,100','1.8%','−1.3 pts'],['Enterprise','900','0.9%','−2.2 pts'],['Trial converts &lt; 90 days','2,400','4.7%','+1.6 pts']],17)),
pg('Root causes','Top drivers of churn, by impact',`<div>${pr('Slow support response (&gt; 24 h)',82)}${pr('Low use of key feature in first 30 days',68)}${pr('Price increase on monthly plan',44)}${pr('Competitor discount',21)}</div>`),
pg('Insight to action','What we found and what we recommend',tb(['Insight','Recommendation','Impact'],[['Slow support drives most exits','Add priority queue for at-risk accounts','−0.5 pts'],['Weak early adoption','30-day onboarding checklist','−0.4 pts'],['Monthly plans churn most','Offer annual plan discount','−0.3 pts']],17)),
pg('Scenarios','Projected churn by end of Q4',g(3,kp('3.4%','Do nothing','Revenue at risk $11M',1)+kp('2.7%','Actions 1 and 2','Saves $2.1M')+kp('2.4%','All three actions','Saves $3.4M'),M)),
pg('Risks and assumptions','What could change the answer',ul(['Correlation, not proof: drivers need an A/B test','Segments are based on plan at cancellation date','Seasonality: Q4 churn is historically higher'],20)),
pg('Next steps','Decisions and owners',tb(['Action','Owner','Date'],[['Approve support priority queue','VP Support','Oct 10'],['Launch onboarding checklist','Product','Oct 31'],['Design annual plan test','Analytics','Nov 7']],18)),
pg('Appendix','Definitions',ul(['<b>Churn:</b> accounts cancelled in month ÷ accounts active at start.','<b>Revenue at risk:</b> annual value of accounts flagged high-risk.','<b>Cohort:</b> accounts grouped by sign-up month.'],18))]);

/* 5 OFFICE PROPOSAL */
const OB='Your name · Department';
add('Office proposal','Internal proposal',OB,'Hybrid Work Pilot','Your name and department','Your proposal title',[
cv('Proposal for approval','Hybrid Work Pilot','A six-month pilot of three office days a week to improve retention and cut costs.',OB),
pg('Executive summary','The proposal in one slide',ul(['<b>Need:</b> commute and space costs are rising; staff ask for flexibility','<b>Proposal:</b> six-month hybrid pilot for 3 teams (120 people)','<b>Cost:</b> $48K, saving an estimated $130K a year if rolled out','<b>Decision:</b> approve by October 15 to start in November'],20)),
pg('Background and need','Why now',g(3,kp('62%','of staff want flexibility','Survey, n = 410')+kp('$2.2M','yearly office cost','Up 9%')+kp('14%','annual attrition','Industry: 11%'),M)),
pg('Proposed solution','What we will do',ch(['3 office days','Shared desks','Team anchor days','Monthly review'])+ul(['Teams choose two shared anchor days','Desk booking tool replaces fixed desks','Same performance goals for everyone'],19)),
pg('Scope','In scope and out of scope',g(2,cd('In scope','Engineering, Sales Ops and Finance teams. Booking tool and meeting-room upgrades.')+cd('Out of scope','Site closures, changes to pay or contracts, and remote hiring.','border-color:var(--ac2)'))),
pg('Deliverables','What you will receive',tb(['Deliverable','Description','Due'],[['Desk booking tool','Live for all pilot teams','Nov 1'],['Manager guide','Norms for hybrid teams','Nov 1'],['Pulse survey','Monthly staff feedback','Monthly'],['Final report','Results and recommendation','May 15']],17)),
pg('Timeline','Six months, four stages',tl([['Oct','Approval and setup'],['Nov','Pilot starts'],['Jan','Mid-point review'],['Apr–May','Final report']])),
pg('Budget','$48,000 total',g('1.2fr 1fr',tb(['Item','Cost'],[['Booking software','$14,000'],['Meeting-room equipment','$22,000'],['Communications and training','$7,000'],['Contingency','$5,000']],18),cd('Funding','Requested from the facilities budget for FY26, no new headcount.'),'align-items:center')),
pg('Benefits and return','What the business gets',g(3,kp('$130K','yearly saving','Rolled out',0)+kp('−3 pts','target attrition','14% to 11%')+kp('7 months','payback','From pilot start'),M)),
pg('Risks','What could go wrong, and our plan',tb(['Risk','Likelihood','Mitigation'],[['Low office attendance on anchor days','Medium','Team agreements and monthly check'],['Booking tool adoption','Low','Training and manager support'],['Collaboration suffers','Medium','Review in January']],17)),
pg('Team and roles','Who is responsible',tb(['Name','Role','Responsible for'],[['Your name','Project owner','Plan, reporting'],['Facilities lead','Sponsor','Budget and space'],['HR partner','Advisor','Policy and surveys'],['Team leads','Pilot managers','Team norms']],18)),
pg('Approval and next steps','What we need from you',tb(['Step','Owner','Date'],[['Approve proposal and budget','Executive team','Oct 15'],['Confirm pilot teams','Department heads','Oct 22'],['Kickoff announcement','Project owner','Oct 29']],18)+ed('p',OB,'font-size:17px;opacity:.75;margin-top:20px'))]);

const NT=[
['Introduce yourself and say in one sentence what this talk covers.','Explain the problem with a real example, then state one measurable goal.','Name each tool and give one reason for it. Mention what you considered instead.','Walk left to right through one user action, from the click to the saved data.','Show only the key function. Read it line by line and say what each part decides.','Run the live demo or play the video. Show the main path from start to finish.','Tell the bug story: what went wrong, how you found it, how you fixed it.','Say what you tested and what still fails. Honesty about gaps builds trust.','Show how the work was spread across the weeks and how many commits you made.','Share two lessons that changed how you work, then one clear next step.','Thank the audience, leave the repository link on screen, and invite questions.'],
['Introduce yourself, your supervisor and the one-sentence aim of the study.','Summarise what is known in three points, then name the gap your study fills.','State the question in plain words, then the hypothesis you could be wrong about.','Describe who took part, what you measured and how you analysed it.','Walk through one participant\'s week to make the procedure concrete.','Point to the chart first, then give the statistics and say what they mean in plain words.','Give the headline findings. Do not repeat every number from the previous slide.','Connect the findings to earlier work. Offer one explanation and one alternative.','Name the limits before the audience does and say how each affects the conclusion.','Answer the research question directly, then outline the next study.','Cite in the style your department requires. Keep this slide ready for questions.'],
['Introduce the experiment and the question it answers in one sentence.','State the law in words first, then show the equation and define each symbol.','Say what you tested and what result you expected, with your reasoning.','Point to each piece of apparatus and say what it measures.','Name the variable you changed, the one you measured and the ones you held fixed.','Read the steps in order. Stress the repeats: three trials reduce random error.','Show the table and point out that repeat trials agree closely.','Explain the trend, then say what the gradient of the graph tells you.','Separate random and systematic errors and say how to reduce each.','Compare the measured and expected values using the percentage difference.','Give three everyday examples so the law feels real.'],
['State the question you answered and who asked for it.','State the question and the decision it supports before showing any data.','Say where the data came from, how clean it is and which method you used.','Give the four headline numbers and let the size of the problem sink in.','Point to the direction of the trend, not to each value.','Highlight the segment with the biggest gap from the average.','Rank the drivers by impact and say how you estimated each one.','Link each insight to a specific action and its expected effect.','Compare the three futures. The gap between them is the value of acting.','Say what could make you wrong and how you would test it.','Ask for named decisions with owners and dates.','Leave this on screen for questions about definitions.'],
['Welcome the audience and state the decision you will ask for at the end.','Give the whole proposal in 30 seconds: need, plan, cost and decision.','Use two or three facts that show why action is needed now.','Describe the solution simply and say what will change for staff.','Be clear about what is not included to avoid surprises later.','Walk through what will be delivered and when.','Show the timeline and the point where a go or no-go decision is made.','Explain each cost line and where the money comes from.','Show the return and the payback period.','Present risks openly, with a concrete response to each.','Say who is responsible for what.','Finish with the exact decision and the date you need it.']];
const kn=h=>{const m=/text-transform:uppercase">([^<]*)<\/p>/.exec(h);return m&&m[1]};
const N={};
D.forEach((d,i)=>{const ks=d.s.map((h,j)=>{const k=`rl${i}_${j}`;N[k]={n:`${d.c} · ${j?kn(h)||'Closing':'Cover'}`,c:d.c,h,sn:NT[i][j]};return k});
N[`rld${i}`]={n:`${d.n} · full deck · ${ks.length} slides`,c:d.c,deck:ks,by:d.by,tt:d.tt,nm:'Team',pa:d.pa,pb:d.pb,get h(){return N[ks[0]].h}}});
{const ids=[...Object.keys(N).filter(k=>/^rld\d+$/.test(k)).map(k=>[N,k]),...Object.keys(T).filter(k=>/^prod\d+$/.test(k)).map(k=>[T,k])];
ids.forEach(([o,k])=>{const t=o[k],ks=t.deck,its=ks.slice(1).map(x=>kn((N[x]||T[x]).h)).filter(Boolean);if(its.length<4)return;
const ak='ag_'+k,body=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">${its.slice(0,12).map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:21px;padding:9px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(i+1).padStart(2,'0')}</b>${ed('span',x)}</div>`).join('')}</div>`;
N[ak]={n:t.n.split(' · ')[0]+' · Agenda',c:t.c,h:pg('Agenda','What we will cover',body),sn:'Read the agenda in one breath and say how long the talk will take.'};
t.deck=[ks[0],ak,...ks.slice(1)]})}
const old=Object.getOwnPropertyDescriptors(T);
Object.keys(T).forEach(k=>{delete T[k]});
Object.defineProperties(T,Object.getOwnPropertyDescriptors(N));
Object.defineProperties(T,old);
{let host=null;const fitH=raw=>{if(!host){host=document.createElement('div');host.className='slide';host.setAttribute('data-th','ocean');host.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(host)}
host.innerHTML=raw;const w=host.querySelector('[data-fit]');if(!w){host.innerHTML='';return raw}let lo=.7,hi=1.4;
for(let i=0;i<8;i++){const m=(lo+hi)/2;w.style.zoom=m;(w.getBoundingClientRect().bottom<=504&&Math.max(...[...w.querySelectorAll('*')].map(e=>e.getBoundingClientRect().right))<=898)?lo=m:hi=m}
host.innerHTML='';return raw.replace('zoom:1"','zoom:'+lo.toFixed(3)+'"')};
Object.keys(T).filter(k=>/^(pro|rl)\d+_\d+$|^ag_/.test(k)).forEach(k=>{const t=T[k],raw=t.h,kc=kn(raw);
if(/^pro/.test(k)&&kc)t.n=t.n.replace(/ · slide \d+$/,' · '+kc);
const def=v=>Object.defineProperty(t,'h',{value:v,writable:true,configurable:true,enumerable:true});
Object.defineProperty(t,'h',{configurable:true,enumerable:true,get(){if(window.__peek)return raw;const v=fitH(raw);def(v);return v},set(v){def(v)}})})}
$('#gc').innerHTML='<option value="">All categories</option><option value="__recent">★ Recently used</option>'+[...new Set(Object.values(T).map(t=>t.c).filter(Boolean))].map(c=>`<option>${c}</option>`).join('');
buildGrid();
}catch(err){console.error('Role sets failed to load',err)}})();
;
/* JS#027 (L6306-6389) */
/* ===== Complete sets: cover + agenda + project slides + summary + thank you ===== */
(()=>{try{
const Q=' contenteditable="true"';
const ed=(t,x,s='')=>`<${t}${Q}${s?` style="${s}"`:''}>${x}</${t}>`;
const kk=x=>ed('p',x,'font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase');
const pg=(k,t,b)=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px"><div data-fit style="zoom:1">${kk(k)}${ed('h2',t,'font-size:32px;line-height:1.15;margin:0 0 12px')}<i class="bar" style="width:60px;height:5px;margin:0 0 20px"></i>${b}</div></div>`;
const g=(n,...a)=>`<div class="g" style="grid-template-columns:${typeof n==='number'?`repeat(${n},1fr)`:n};gap:18px;margin-top:6px">${a.join('')}</div>`;
const cd=(h,p)=>`<div class="card">${ed('h3',h,'font-size:21px;margin:0 0 6px')}${ed('p',p,'font-size:16px;line-height:1.4;margin:0')}</div>`;
const kp=(v,l,d)=>`<div class="card">${ed('div',v,'font:800 40px/1 Georgia,serif;color:var(--ac)')}${ed('p',l,'font-size:16px;margin:8px 0 2px')}${ed('p',d,'font-size:14px;margin:0;font-weight:700;color:var(--ac2)')}</div>`;
const ul=(a,fs=20)=>`<ul${Q}>${a.map(x=>`<li style="font-size:${fs}px;margin:0 0 10px">${x}</li>`).join('')}</ul>`;
const tl=a=>`<div class="tl" style="grid-template-columns:repeat(${a.length},1fr);margin-top:30px">${a.map(([b,p])=>`<div>${ed('b',b,'font-size:20px')}${ed('p',p,'font-size:16px;line-height:1.4')}</div>`).join('')}</div>`;
const br=a=>`<div><div class="bars" style="height:220px">${a.map(([l,v,p])=>`<div style="height:${p}%;font-size:17px"${Q}>${v}</div>`).join('')}</div><div style="display:flex;gap:26px;margin-top:8px">${a.map(([l])=>ed('p',l,'flex:1;text-align:center;font-size:15px;opacity:.75;margin:0')).join('')}</div></div>`;
const cv=(k,t,s,by)=>`<div class="s"><span class="orb" style="width:340px;height:340px;right:-90px;top:-100px"></span><span class="orb" style="width:100px;height:100px;right:170px;bottom:56px;opacity:.5"></span>${kk(k)}${ed('h1',t,'font-size:56px;max-width:700px;margin:0 0 14px')}${ed('p',s,'font-size:21px;max-width:600px;opacity:.9')}<i class="bar"></i>${ed('p',by,'font-size:17px;margin-top:22px;opacity:.75')}</div>`;
const end=(s)=>`<div class="s center"><span class="orb" style="width:240px;height:240px;left:-70px;bottom:-80px"></span>${ed('h1','Thank you','font-size:68px')}${ed('p',s,'font-size:22px')}<i class="bar"></i></div>`;
const nm=k=>(T[k]||N[k]).n.split(' · ').slice(1).join(' · ');
const N={};const R=(k,n,c,h,sn)=>{N[k]={n,c,h,sn}};
const C='Complete sets';

/* general student project: 9 slides */
const SB='Your name · Class · Teacher',ST='Do Plants Grow Better in Sunlight?';
const S=[cv('Student project',ST,'A simple experiment with bean plants and three light levels.',SB),
pg('Topic','Why I chose this project',g(2,cd('My question','Does the amount of sunlight change how fast bean plants grow?'),cd('Why it matters','Plants feed us, and small changes in light could change how much food a garden makes.'))),
pg('Background','What I found out first',ul(['Plants use sunlight to make food (photosynthesis)','Too little light makes stems tall and weak','I predicted: more light means faster growth'],21)),
pg('Method','What I did, step by step',tl([['Step 1','Planted 9 bean seeds'],['Step 2','Set 3 light levels'],['Step 3','Measured height daily'],['Step 4','Recorded and compared']])),
pg('Results','Plants in full sun grew the tallest',g('1.3fr 1fr',br([['Shade','8 cm',38],['Some sun','14 cm',67],['Full sun','21 cm',100]]),cd('What it shows','After 14 days, full-sun plants were 2.6 times taller than plants in shade.'))),
pg('Key findings','Three numbers to remember',g(3,kp('21 cm','tallest plants','Full sun'),kp('2.6×','taller than shade','After 14 days'),kp('9 of 9','seeds sprouted','All light levels'))),
pg('Challenges','A problem I solved',g(2,cd('Problem','One plant was knocked over and its height changed.'),cd('Fix','I re-measured from the soil line each day and kept the pots on a tray.'))),
pg('Sources','Where I found my facts',ul(['Author or website name, title of the page, year','Author or website name, title of the page, year','Class notes from my teacher, date'],19))];
S.forEach((h,j)=>R('sxs_'+j,'Student project · '+(j?(/text-transform:uppercase">([^<]*)</.exec(h)||[])[1]:'Cover'),C,h,''));
S.length=0;

const ROLES=[
{l:'Coding student',p:'rl0_',d:'rld0',s:[1,2,4,5,7],f:[1,2,3,4,5,6,7,8],
 t:[['It works','The app ranks tasks and passes its tests.'],['What I learned','Small functions and early tests save time.'],['What is next','Reminders, accounts and a mobile layout.']],b:'Bottom line: a working app that solves a real problem for students.',e:'Questions? Code: github.com/username/project'},
{l:'Research student',p:'rl1_',d:'rld1',s:[2,3,5,6,7],f:[1,2,3,4,5,6,7,8,10],
 t:[['Answer','Earlier bedtimes improved recall by about two words.'],['Evidence','39 of 48 students improved (p = .001).'],['Next','A longer study with wearable sleep tracking.']],b:'Bottom line: a small change in bedtime gave a measurable memory benefit.',e:'Questions and discussion · name@university.edu'},
{l:'Physics student',p:'rl2_',d:'rld2',s:[1,3,6,7,8],f:[1,2,3,4,5,6,7,8,10],
 t:[['Result','Acceleration rose in proportion to force.'],['Match','Measured mass 0.48 kg against 0.50 kg, a 3% difference.'],['Improve','Reduce friction and test more force values.']],b:'Bottom line: the data support F = m × a within experimental error.',e:'Questions about the experiment?'},
{l:'Business analyst',p:'rl3_',d:'rld3',s:[1,3,4,6,7],f:[1,2,3,4,5,6,7,8,9,10],
 t:[['Finding','Slow support and weak onboarding drive most churn.'],['Action','Priority queue, onboarding checklist, annual plan offer.'],['Impact','Churn from 3.1% to about 2.4%, saving $3.4M.']],b:'Bottom line: three actions can bring churn back under target.',e:'Questions? name@company.com · Definitions are in the appendix'},
{l:'Office proposal',p:'rl4_',d:'rld4',s:[2,3,6,7,8],f:[1,2,3,4,5,6,7,8,9,10],
 t:[['Need','Rising costs and staff asking for flexibility.'],['Plan','A six-month hybrid pilot for three teams at $48K.'],['Decision','Approve by October 15 to start in November.']],b:'Bottom line: a low-cost pilot with a clear payback.',e:'Ready to move forward? name@company.com'},
{l:'Startup pitch',p:'pro0_',d:'prod0',s:[1,2,3,4,9],f:[1,2,3,4,5,6,7,8,9],
 t:[['Problem','Manual reconciliation costs finance teams 12 days a month.'],['Traction','$2.7M ARR, 42 customers, 118% retention.'],['Ask','$4M to reach $5M ARR in 18 months.']],b:'Bottom line: a proven product with clear demand.',e:'name@company.com'},
{l:'Quarterly review',p:'pro1_',d:'prod1',s:[1,2,3,4,5],f:[1,2,3,4,5,6,7],
 t:[['Results','Revenue $12.4M, 8% ahead of plan.'],['Watch','Churn rose to 3.1%.'],['Ask','Three decisions needed by October 31.']],b:'Bottom line: strong quarter, one area to fix.',e:'Questions? name@company.com'},
{l:'Project kickoff',p:'pro2_',d:'prod2',s:[1,2,3,4,5],f:[1,2,3,4,5,6,7],
 t:[['Goal','One order platform live by June 2027.'],['Plan','Five phases with a pilot at two sites.'],['Next','Confirm pilot sites and hold the first steering meeting.']],b:'Bottom line: clear scope, owners and dates.',e:'Questions? name@company.com'},
{l:'Product launch',p:'pro3_',d:'prod3',s:[1,3,4,5,6],f:[1,2,3,4,5,6,7],
 t:[['Position','One view of what needs attention today.'],['Plan','Webinar, email, paid and press on a $117K budget.'],['Target','3,000 trial sign-ups in 30 days.']],b:'Bottom line: a focused launch with measurable goals.',e:'Questions? name@company.com'},
{l:'Sales proposal',p:'pro4_',d:'prod4',s:[1,2,3,4,5],f:[1,2,3,4,5,6,7],
 t:[['Need','Cut delivery cost and add live tracking.'],['Plan','Live in 10 weeks, with your team trained.'],['Investment','$78K in year one, ready before the holiday peak.']],b:'Bottom line: faster deliveries and lower cost per parcel.',e:'Thank you for your time · name@company.com'},
{l:'Student project',p:'sxs_',d:null,by:SB,tt:ST,pa:'Your name, class and teacher',pb:'Your project title',s:[1,3,4,5,6],f:[1,2,3,4,5,6,7],
 t:[['What I asked','Does sunlight change how fast bean plants grow?'],['What I found','Full-sun plants grew 2.6 times taller than shade plants.'],['What I learned','Repeat measurements and keep the test fair.']],b:'Bottom line: more light gave faster growth in this experiment.',e:'Any questions?'}];

const NT=['Read the agenda in one breath and say how long the talk will take.','Repeat the three points you want the audience to remember. Do not add anything new.','Thank the audience, leave contact details on screen and invite questions.'];
ROLES.forEach((r,i)=>{
 const sk=`sxm_${i}`,ek=`sxe_${i}`;
 R(sk,`${r.l} · Summary`,C,pg('Summary','Key takeaways',g(3,...r.t.map(([h,x],j)=>`<div class="card">${ed('div','0'+(j+1),'font:800 40px/1 Georgia,serif;color:var(--ac)')}${ed('h3',h,'font-size:21px;margin:6px 0')}${ed('p',x,'font-size:17px;line-height:1.4;margin:0')}</div>`))+ed('p',r.b,'font-size:19px;margin-top:22px;color:var(--ac);font-weight:700')),NT[1]);
 R(ek,`${r.l} · Thank you`,C,end(r.e),NT[2]);
 const src=r.d?T[r.d]:null,by=src?src.by:r.by,tt=src?src.tt:r.tt,pa=src?src.pa:r.pa,pb=src?src.pb:r.pb;
 [['short',r.s,'Short set'],['full',r.f,'Full set']].forEach(([w,ix,lab])=>{
  const ks=ix.map(j=>r.p+j),ak=`sxa_${i}${w[0]}`;
  const items=ks.map(nm).filter(Boolean).concat(['Summary']);
  R(ak,`${r.l} · Agenda`,C,pg('Agenda','What we will cover',`<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">${items.map((x,j)=>`<div style="display:flex;gap:14px;align-items:center;font-size:21px;padding:9px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(j+1).padStart(2,'0')}</b>${ed('span',x)}</div>`).join('')}</div>`),NT[0]);
  const deck=[r.p+'0',ak,...ks,sk,ek];
  N[`sxd_${i}${w[0]}`]={n:`${r.l} · ${lab} · ${deck.length} slides`,c:C,deck,by,tt,nm:'Team',pa,pb,get h(){return (N[deck[0]]||T[deck[0]]).h}}})});

/* auto-fit for new slides, then put the new sets first in the picker */
{let host=null;const fitH=raw=>{if(!host){host=document.createElement('div');host.className='slide';host.setAttribute('data-th','ocean');host.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(host)}
host.innerHTML=raw;const w=host.querySelector('[data-fit]');if(!w){host.innerHTML='';return raw}let lo=.7,hi=1.4;
for(let i=0;i<8;i++){const m=(lo+hi)/2;w.style.zoom=m;(w.getBoundingClientRect().bottom<=504&&Math.max(...[...w.querySelectorAll('*')].map(e=>e.getBoundingClientRect().right))<=898)?lo=m:hi=m}
host.innerHTML='';return raw.replace('zoom:1"','zoom:'+lo.toFixed(3)+'"')};
Object.keys(N).filter(k=>/^sx[sma]_/.test(k)).forEach(k=>{const t=N[k],raw=t.h,def=v=>Object.defineProperty(t,'h',{value:v,writable:true,configurable:true,enumerable:true});
Object.defineProperty(t,'h',{configurable:true,enumerable:true,get(){if(window.__peek)return raw;const v=fitH(raw);def(v);return v},set(v){def(v)}})})}
const old=Object.getOwnPropertyDescriptors(T);
Object.keys(T).forEach(k=>{delete T[k]});
{const nd=Object.getOwnPropertyDescriptors(N),ord=[...Object.keys(nd).filter(k=>/^sxd_/.test(k)),...Object.keys(nd).filter(k=>!/^sxd_/.test(k))];ord.forEach(k=>Object.defineProperty(T,k,nd[k]))}
Object.defineProperties(T,old);
$('#gc').innerHTML='<option value="">All categories</option><option value="__recent">★ Recently used</option>'+[...new Set(Object.values(T).map(t=>t.c).filter(Boolean))].map(c=>`<option>${c}</option>`).join('');
buildGrid();
}catch(err){console.error('Complete sets failed to load',err)}})();
;
/* JS#028 (L6390-6653) */
/* ===== Real-life sets: 6 working decks (situation, plan, numbers, risks, decision, next steps, likely questions) with speaker notes ===== */
(()=>{try{
const Q=' contenteditable="true"',ed=(t,x,s='')=>`<${t}${Q}${s?` style="${s}"`:''}>${x}</${t}>`;
const kk=x=>ed('p',x,'font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase');
const pg=(k,t,b)=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px"><div data-fit style="zoom:1">${kk(k)}${ed('h2',t,'font-size:31px;line-height:1.15;margin:0 0 12px')}<i class="bar" style="width:60px;height:5px;margin:0 0 18px"></i>${b}</div></div>`;
const g=(n,...a)=>`<div class="g" style="grid-template-columns:${typeof n==='number'?`repeat(${n},1fr)`:n};gap:16px;margin-top:6px">${a.join('')}</div>`;
const cd=(h,p)=>`<div class="card">${ed('h3',h,'font-size:20px;margin:0 0 6px')}${ed('p',p,'font-size:16px;line-height:1.4;margin:0')}</div>`;
const ul=a=>`<ul${Q}>${a.map(x=>`<li style="font-size:20px;margin:0 0 10px">${x}</li>`).join('')}</ul>`;
const tb=(h,r)=>`<table class="tbl" style="font-size:16px"><tr>${h.map(x=>`<th${Q}>${x}</th>`).join('')}</tr>${r.map((a,i)=>`<tr>${a.map((x,j)=>`<td${Q}${j&&i<r.length?'':' style="font-weight:700"'}>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const tl=a=>`<div class="tl" style="grid-template-columns:repeat(${a.length},1fr);margin-top:26px">${a.map(([b,p])=>`<div>${ed('b',b,'font-size:19px')}${ed('p',p,'font-size:15px;line-height:1.4')}</div>`).join('')}</div>`;
const cv=(k,t,s,by)=>`<div class="s"><span class="orb" style="width:340px;height:340px;right:-90px;top:-100px"></span>${kk(k)}${ed('h1',t,'font-size:46px;max-width:540px;margin:0 0 14px')}${ed('p',s,'font-size:20px;max-width:520px;opacity:.9')}<i class="bar"></i>${ed('p',by,'font-size:17px;margin-top:22px;opacity:.75')}</div>`;
const end=s=>`<div class="s center"><span class="orb" style="width:240px;height:240px;left:-70px;bottom:-80px"></span>${ed('h1','Thank you','font-size:66px')}${ed('p',s,'font-size:22px')}<i class="bar"></i></div>`;
const C='Real-life sets';
const R=[
{l:'Client proposal',tt:'Website Redesign Proposal',sub:'Prepared for Northfield Dental · Valid until 31 Oct',by:'Your name · Your company · date',kc:'Proposal',
ctx:['Where you are today',[['Problem','Only 9% of visitors book online; most call instead.'],['Cost','About 40 missed calls a week after 5 pm.'],['Goal','Double online bookings within 90 days of launch.']]],
plan:['Four phases, ten weeks',[['Weeks 1–2','Discovery and content audit'],['Weeks 3–5','Design and your review'],['Weeks 6–9','Build, test, train staff'],['Week 10','Launch and 30-day support']]],
nh:['Investment',['Item','Hours','Cost'],[['Discovery','20','$2,400'],['Design','60','$7,200'],['Build and booking tool','90','$10,800'],['Training and launch','20','$2,400'],['Total (fixed price)','190','$22,800']]],
rk:[['Content arrives late','+2 weeks','Client sends copy by week 3'],['Scope grows','+15% cost','Changes quoted before work'],['Booking tool issue','Launch delay','Test in week 8']],
ask:['Approve and sign by 31 October',['50% deposit ($11,400) starts week 1','Named contact on your side for weekly check-ins','Launch date: mid-January']],
nx:[['Sign proposal','Client','31 Oct'],['Send deposit invoice','You','1 Nov'],['Kick-off call','Both','5 Nov'],['Share brand files','Client','8 Nov']],
qa:[['Can we pay in stages?','Yes: 50% at start, 25% at design sign-off, 25% at launch.'],['What if we want changes?','Two revision rounds per phase are included.'],['Who owns the site?','You do, including all files and accounts.']]},
{l:'Project status',tt:'Project Status Report · Week 12',sub:'Order system upgrade · Sponsor: Operations',by:'Your name · Project manager · date',kc:'Status',
ctx:['Overall: amber',[['Done','Payments module live at two sites; 96% of tests pass.'],['Slipping','Data migration is 6 days late.'],['Needs help','One extra tester for weeks 13–14.']]],
plan:['Next four weeks',[['Week 13','Finish migration'],['Week 14','Full test cycle'],['Week 15','Staff training'],['Week 16','Go-live decision']]],
nh:['Budget and progress',['Workstream','Status','Done','Spend'],[['Payments','Green','100%','$88K'],['Migration','Amber','70%','$61K'],['Reporting','Green','55%','$34K'],['Training','Not started','0%','$0'],['Total','','64%','$183K of $240K']]],
rk:[['Migration slips further','Go-live delayed','Add tester; daily stand-up (Sam)'],['Key developer leaves','2-week loss','Cross-train backup (Lee, 15 Nov)'],['Site closes for holiday','Training gap','Book sessions now (Ana)']],
ask:['Two decisions needed this week',['Approve $12K for one extra tester','Confirm go-live can move to 24 Nov if needed','Name a sponsor for the go/no-go meeting']],
nx:[['Finish data migration','Sam','14 Nov'],['Book training rooms','Ana','12 Nov'],['Onboard extra tester','Lee','10 Nov'],['Go/no-go meeting','Sponsor','21 Nov']],
qa:[['Will we hit the date?','Yes if the tester starts by 10 Nov; otherwise 24 Nov.'],['Any budget risk?','$57K remains; forecast is within 3% of plan.'],['What could stop go-live?','Migration errors above 1% of records.']]},
{l:'Event plan',tt:'Community Day 2027: Event Plan',sub:'Saturday 14 June · Riverside Park · 800 guests',by:'Your name · Events lead · date',kc:'Event plan',
ctx:['Purpose and scale',[['Goal','Bring neighbours together and raise $12K for youth sport.'],['Audience','800 guests: families, seniors, local firms.'],['Format','10:00–17:00, free entry, food and music.']]],
plan:['Run of show',[['10:00','Gates open, welcome'],['12:00','Food and bands'],['14:00','Family games'],['17:00','Closing, pack-down']]],
nh:['Budget',['Item','Cost','Income'],[['Stage and sound','$6,000',''],['Insurance and permits','$1,800',''],['Safety and first aid','$3,200',''],['Sponsors (5)','','$15,000'],['Stalls and donations','','$9,000'],['Net (estimate)','$11,000','+$13,000']]],
rk:[['Rain','Low turnout','Covered stage; hall as backup (Jo)'],['Crowd crush at gates','Safety','Four entrances, stewards (Mo)'],['Sponsor drops out','$3K gap','Reserve list of 3 firms (Ana)']],
ask:['Approve the plan by 15 March',['Confirm $11K budget and permit fees','Name 3 team leads: safety, food, volunteers','Sign the venue booking']],
nx:[['Book venue and permits','Jo','15 Mar'],['Close sponsor deals','Ana','30 Apr'],['Recruit 40 volunteers','Mo','15 May'],['Final site walk','All','7 Jun']],
qa:[['Where is the backup venue?','Riverside Hall, 300 m away, held until 10 June.'],['How many first aiders?','Four, at one per 200 guests.'],['What if sponsors fall short?','Cut the second band ($2K) first.']]},
{l:'30-60-90 day plan',tt:'My First 90 Days as Operations Analyst',sub:'Interview presentation · Harbor Logistics',by:'Your name · date',kc:'Interview',
ctx:['Why me for this role',[['Match','Four years building reports for a 200-person warehouse.'],['Result','Cut order delays 22% with a live dashboard.'],['Motivation','I like turning messy data into daily decisions.']]],
plan:['Plan by month',[['Days 1–30','Learn systems, meet team'],['Days 31–60','Fix one weekly report'],['Days 61–90','Launch one improvement'],['Review','Share results with manager']]],
nh:['Targets I would agree with you',['Goal','Measure','By day'],[['Know the data sources','Map of 6 systems','30'],['Report saves time','-3 hours per week','60'],['Fewer late orders','-10%','90'],['Team trained','5 people','90']]],
rk:[['Data is messy','Slow start','Ask for a data owner in week 1'],['Too many requests','Focus lost','Agree top 3 priorities with manager'],['Tools unfamiliar','Slower work','Use first 2 weeks to learn']],
ask:['What I would like from you',['A named mentor for the first month','Access to the reporting tools in week 1','A monthly 30-minute review with my manager']],
nx:[['Answer your questions','Me','Today'],['Provide references','Me','This week'],['Confirm start date','Harbor','Your call'],['Send onboarding pack','Harbor','After offer']],
qa:[['Biggest weakness?','Saying yes too often; I now ask about priorities first.'],['Example of a mistake?','A wrong filter in a report; I added a checklist.'],['Why leave your job?','I want broader scope in logistics.']]},
{l:'Grant or fundraising',tt:'Books for Every Child: Funding Request',sub:'Request: $60,000 over 12 months · Read Together',by:'Your name · Your organisation · date',kc:'Funding request',
ctx:['The need',[['Gap','1 in 3 local classrooms has no library.'],['Evidence','Reading at home rises 40% when books are at hand.'],['Track record','320 libraries built since 2019.']]],
plan:['What we will do',[['Q1','Choose 10 schools'],['Q2','Buy and ship books'],['Q3','Train 30 volunteers'],['Q4','Measure and report']]],
nh:['Budget',['Item','Cost','Share'],[['Books (6,000)','$36,000','60%'],['Shelves and set-up','$9,000','15%'],['Volunteer training','$6,000','10%'],['Evaluation','$3,000','5%'],['Admin','$6,000','10%'],['Total','$60,000','100%']]],
rk:[['Books arrive late','Term missed','Order by March (Lena)'],['Low volunteer numbers','Weak follow-up','Partner with 2 local clubs'],['Data not collected','No proof','Baseline survey in Q1']],
ask:['We ask for $60,000',['Funds 10 school libraries and 3,000 children','We report results at 6 and 12 months','Your logo on every library']],
nx:[['Submit application','Us','30 Nov'],['Funder site visit','Both','Jan'],['Decision','Funder','Feb'],['Start delivery','Us','Mar']],
qa:[['How will you show impact?','Reading surveys before and after, plus loan counts.'],['What happens after 12 months?','Schools keep the books; volunteers keep restocking.'],['Other funders?','$20K secured from the city council.']]},
{l:'Lesson plan',tt:'Fractions in Everyday Life: Unit Briefing',sub:'Grade 5 Maths · Term 2 · Parent and team briefing',by:'Your name · Class · date',kc:'Lesson plan',
ctx:['Class snapshot',[['Class','28 students; 6 working below grade level; 3 learning English.'],['Baseline','Pre-test average 48%; target 70% by end of unit.'],['Goal','Compare, order and use fractions in real tasks.']]],
plan:['Four weeks',[['Week 1','Parts of a whole'],['Week 2','Compare on number lines'],['Week 3','Add simple fractions'],['Week 4','Recipes and review']]],
nh:['Assessment plan',['Check','When','Weight'],[['Exit tickets','Every lesson','20%'],['Quiz','End of week 2','20%'],['Project (recipe)','Week 4','30%'],['Unit test','Week 4','30%']]],
rk:[['Gaps from last year','Slow pace','Small group at desks 3 days a week'],['Language barriers','Missed ideas','Picture cards and partner talk'],['Low homework return','No practice','Five-minute tasks only']],
ask:['How you can help at home',['Cook one recipe together and halve it','Ask your child to explain a fraction each night','Contact me if homework takes over 15 minutes']],
nx:[['Send pre-test results','Teacher','Fri'],['Form support group','Teacher','Mon'],['Recipe project sheet','Teacher','Wk 3'],['Progress note home','Teacher','Wk 4']],
qa:[['My child is behind. What now?','Small group help and a home plan; we review in two weeks.'],['How much homework?','Ten to fifteen minutes, three nights a week.'],['When are the tests?','Quiz in week 2 and the unit test in week 4.']]},
{l:'Quarterly sales review',tt:'Q3 Sales Review',sub:'Results, pipeline and Q4 targets · Regional team',by:'Your name · Sales lead · date',kc:'Sales review',
ctx:['Q3 in brief',[['Result','Revenue $4.2M, 6% above target.'],['Best','Mid-size accounts grew 18%.'],['Gap','New-customer wins fell to 21 from 30.']]],
plan:['Q4 plan',[['Oct','Re-contact 60 lost leads'],['Nov','Launch year-end offer'],['Dec','Close 15 open deals'],['Jan','Review and reset']]],
nh:['Results by region',['Region','Target','Actual'],[['North','$1.2M','$1.4M'],['South','$1.1M','$1.0M'],['East','$0.9M','$1.0M'],['West','$0.8M','$0.8M'],['Total','$4.0M','$4.2M']]],
rk:[['Two big deals slip','-$0.5M','Weekly deal review (Ana)'],['Discounting rises','Margin -2 pts','Approval above 10% (Lee)'],['Rep leaves South','Coverage gap','Cover plan by 15 Oct (Sam)']],
ask:['Three approvals for Q4',['Hire one South account manager','Approve $30K for the year-end offer','Set the Q4 target at $4.6M']],
nx:[['Post job ad','Sam','10 Oct'],['Build offer page','Ana','20 Oct'],['Pipeline review','Lee','Weekly'],['Q4 kickoff','All','1 Oct']],
qa:[['Why did new wins drop?','Fewer leads from events; we shifted budget too late.'],['Is $4.6M realistic?','Yes: $3.1M is already in the pipeline.'],['What about churn?','2.4%, down from 3.1%.']]},
{l:'Product launch',tt:'Launch Plan: Version 2.0',sub:'Go-to-market plan · Launch date 12 November',by:'Your name · Product marketing · date',kc:'Launch plan',
ctx:['Why now',[['Customers','62% asked for shared dashboards in our survey.'],['Market','Two competitors launched similar tools this year.'],['Goal','3,000 trial sign-ups in the first 30 days.']]],
plan:['Launch timeline',[['T-4 weeks','Beta and press briefings'],['T-2 weeks','Email teasers, site ready'],['Launch day','Webinar, email, social'],['T+4 weeks','Review and report']]],
nh:['Budget by channel',['Channel','Spend','Target sign-ups'],[['Email','$8K','900'],['Paid search','$40K','1,000'],['Webinar','$12K','600'],['Partners','$15K','500'],['Total','$75K','3,000']]],
rk:[['Bug found late','Launch delay','Code freeze on 1 Nov (Eng)'],['Low webinar turnout','-300 sign-ups','Partner co-promotion (Ana)'],['Support overload','Slow replies','Two temp agents (Sam)']],
ask:['Approve launch on 12 November',['Confirm the $75K budget','Sign off the pricing page','Name one owner for launch day']],
nx:[['Finalize messaging','Ana','15 Oct'],['Brief support team','Sam','25 Oct'],['Code freeze','Eng','1 Nov'],['Go / no-go meeting','All','8 Nov']],
qa:[['What if we slip?','We move to 19 Nov; assets are ready either way.'],['How is success measured?','Trials, day-7 activation and paid conversion.'],['Pricing changes?','No; existing plans stay the same.']]},
{l:'Investor pitch',tt:'Seed Round Pitch',sub:'Raising $1.5M · 18 months of runway',by:'Your name · Founder · date',kc:'Investor pitch',
ctx:['Problem and traction',[['Problem','Small clinics lose 12 hours a week on manual booking.'],['Product','Simple online booking that syncs with their calendars.'],['Traction','58 clinics, $22K monthly revenue, 4% churn.']]],
plan:['Use of funds',[['Product','Mobile app and reminders'],['Sales','Two reps and a partner deal'],['Support','Onboarding in 48 hours'],['Goal','$1M ARR in 18 months']]],
nh:['Key numbers',['Metric','Today','In 18 months'],[['Clinics','58','300'],['Monthly revenue','$22K','$90K'],['Churn','4%','2.5%'],['Team','5','11'],['Funding ask','','$1.5M']]],
rk:[['Slow sales cycle','Growth delay','Free 30-day trial (CEO)'],['Big competitor enters','Price pressure','Focus on clinic workflow (Product)'],['Key hire missed','Delay','Recruiter on retainer (CEO)']],
ask:['We are raising $1.5M',['Lead investor to fill $750K','Close by 15 December','Board seat for lead investor']],
nx:[['Send data room','Us','This week'],['Partner meeting','Both','Next week'],['Term sheet','Investor','Early Dec'],['Close','Both','15 Dec']],
qa:[['Why will you win?','We are built for clinics, not general bookings.'],['Unit economics?','CAC $420, payback in 5 months.'],['Biggest risk?','Sales speed; hiring two reps addresses it.']]},
{l:'Research findings',tt:'Sleep and Memory: Findings',sub:'Thesis defence or lab meeting · 12 minutes',by:'Your name · Supervisor · date',kc:'Research',
ctx:['Question and method',[['Question','Does going to bed one hour earlier improve recall?'],['Method','48 students, two weeks, word-list test each morning.'],['Design','Same students in both weeks, order swapped.']]],
plan:['Analysis steps',[['Step 1','Clean and check data'],['Step 2','Compare mean scores'],['Step 3','Paired t-test'],['Step 4','Check effect size']]],
nh:['Results',['Condition','Mean words','SD'],[['Usual bedtime','11.2','2.6'],['Earlier bedtime','13.4','2.4'],['Difference','+2.2','p = .001'],['Effect size','d = 0.85','Large']]],
rk:[['Self-reported sleep','Bias','Add wearable data next'],['Small sample','Limited reach','Repeat with 150'],['Short study','Long-term unknown','Six-week follow-up']],
ask:['What I need from this meeting',['Feedback on the analysis','Agreement on the follow-up design','Approval to start data collection in March']],
nx:[['Revise chapter 4','Me','15 Feb'],['Ethics amendment','Me','1 Mar'],['Pilot follow-up','Me','15 Mar'],['Draft paper','Supervisor + me','30 Jun']],
qa:[['Could it be chance?','p = .001, and 39 of 48 improved.'],['Why not a control group?','Each student was their own control.'],['What are the limits?','Small, young sample and self-reported bedtimes.']]},
{l:'New team member welcome',tt:'Welcome to the Team',sub:'Your first week and first 30 days',by:'Your name · Team lead · date',kc:'Onboarding',
ctx:['What we do',[['Mission','Help local shops sell online with less effort.'],['Team','Nine people in support, product and sales.'],['Ways of working','Daily stand-up at 9:30; written updates on Fridays.']]],
plan:['Your first month',[['Week 1','Accounts, tools, meet the team'],['Week 2','Shadow calls, read the handbook'],['Week 3','Own small tasks'],['Week 4','30-day review']]],
nh:['Who to ask',['Topic','Person','Contact'],[['Tools and access','Ana','#it-help'],['Your first project','Sam','Direct message'],['Pay and leave','Lee','people@company.com'],['Anything else','Team lead','Any time']]],
rk:[['Too much to learn','Overload','Focus on 3 goals only (lead)'],['Unclear priorities','Wasted time','Weekly 1:1 (lead)'],['Access delays','Idle days','Requests sent before day 1 (Ana)']],
ask:['What we ask of you in week one',['Complete the security training','Book 1:1 chats with three teammates','Write down your questions in the shared page']],
nx:[['Laptop and accounts','Ana','Day 1'],['Meet your buddy','Sam','Day 1'],['First task assigned','Lead','Day 3'],['30-day review','Lead','Day 30']],
qa:[['What are the working hours?','Core hours 10:00–15:00; flexible outside them.'],['How do I ask for help?','Post in #team-help or message your buddy.'],['When is my review?','At 30, 60 and 90 days.']]},
{l:'Department budget request',tt:'FY2027 Budget Request',sub:'Operations department · Submitted to Finance',by:'Your name · Department head · date',kc:'Budget request',
ctx:['Where we stand',[['This year','Spent $1.18M of $1.20M; delivered 3% under target cost.'],['Change','Volume up 12%; supplier prices up 5%.'],['Aim','Hold service level at 98% with no extra headcount.']]],
plan:['How we will deliver',[['Q1','Renegotiate two contracts'],['Q2','Install new scanners'],['Q3','Cross-train staff'],['Q4','Review savings']]],
nh:['Request by line',['Line','This year','Next year'],[['Staff','$720K','$745K'],['Supplies','$260K','$290K'],['Equipment','$120K','$150K'],['Training','$80K','$65K'],['Total','$1.18M','$1.25M']]],
rk:[['Prices rise again','+$30K','Fixed-price contract (Procurement)'],['Equipment delayed','Lower output','Order in Jan (Ops)'],['Demand spike','Overtime cost','Flex staff pool (HR)']],
ask:['We request $1.25M for FY2027',['+6% on this year, mostly supplies and equipment','Savings target of $45K built in','Review at mid-year']],
nx:[['Submit request','Ops','1 Nov'],['Finance review','Finance','15 Nov'],['Decision','CFO','1 Dec'],['Start contracts','Ops','Jan']],
qa:[['Why +6%?','Volume +12% and prices +5%; we absorb the rest.'],['What if we get less?','Delay scanners; service level drops to 96%.'],['Where are the savings?','Contracts $25K and reduced overtime $20K.']]}
,
{l:'Wedding plan',tt:'Our Wedding Plan',sub:'Saturday 20 June 2027 · 120 guests · Budget $28,000',by:'Your names · date',kc:'Wedding plan',
ctx:['The basics',[['Day','Ceremony at 3 pm, dinner and dancing until midnight.'],['Guests','120 invited; 84 confirmed, 36 waiting for replies.'],['Priorities','Good food, live music, easy travel for older relatives.']]],
plan:['Planning timeline',[['12 months','Book venue and date'],['9 months','Caterer, music, photographer'],['4 months','Invitations and outfits'],['Final month','Seating and schedule']]],
nh:['Budget',['Item','Budget','Paid'],[['Venue and catering','$14,000','$4,000'],['Music and photos','$5,500','$1,500'],['Outfits and rings','$4,000','$2,200'],['Flowers, decor, misc.','$4,500','$0'],['Total','$28,000','$7,700']]],
rk:[['Guest numbers change','+/- $2,000','Final count 4 weeks out (us)'],['Bad weather','Ceremony moved','Indoor room reserved (venue)'],['Vendor cancels','Missing service','Written contracts, backup list (Mum)']],
ask:['Decisions for this week',['Confirm the $28,000 total and who contributes what','Choose between the two caterers','Send the save-the-dates by 1 March']],
nx:[['Pay venue deposit','Us','1 Mar'],['Send save-the-dates','Sam','1 Mar'],['Taste caterer menus','Both','15 Mar'],['Book photographer','Us','30 Mar']],
qa:[['What if it rains?','Ceremony moves to the hall; capacity is 130.'],['Can guests bring children?','Yes; kids menu and a quiet room are planned.'],['Where do guests stay?','Two hotels hold blocks of rooms until 20 April.']]},
{l:'Group trip plan',tt:'Lisbon in 5 Days: Plan and Budget',sub:'6 friends · 10–15 October · Shared costs',by:'Your name · date',kc:'Trip plan',
ctx:['The trip',[['Where','Lisbon, staying in one apartment in Alfama.'],['Style','Walking, food and day trip to Sintra.'],['Rule','Keep the total under $900 each.']]],
plan:['Day by day',[['Day 1','Arrive, old town walk'],['Day 2','Museums and river'],['Day 3','Day trip to Sintra'],['Days 4–5','Markets, free time, fly home']]],
nh:['Cost per person',['Item','Cost','Booked'],[['Flights','$310','Yes'],['Apartment (5 nights)','$240','Yes'],['Food and drink','$180','No'],['Transport and tickets','$90','No'],['Total','$820','']]],
rk:[['Flight prices rise','+$60 each','Book this week (Ana)'],['Apartment cancels','No place to stay','Free cancellation, backup list (Lee)'],['Bad weather','Plans change','Museum options for each day (Sam)']],
ask:['Please confirm by Friday',['Everyone pays $550 for flights and stay','Choose day 4: beach or Porto train','Share passport names for tickets']],
nx:[['Pay first share','All','Fri'],['Book Sintra tickets','Lee','1 Sep'],['Make packing list','Ana','1 Oct'],['Share group plan','Sam','5 Oct']],
qa:[['What about insurance?','Each person buys their own; cost about $25.'],['How do we split food?','A shared app; settle up at the end.'],['Is it walkable?','Yes, but expect hills; bring comfortable shoes.']]},
{l:'Small business plan',tt:'Corner Bakery: Business Plan',sub:'Loan request: $85,000 · Prepared for the bank',by:'Your name · Owner · date',kc:'Business plan',
ctx:['The business',[['Offer','Fresh bread, pastries and coffee, open 6 am to 4 pm.'],['Market','4,000 households within a 10-minute walk; no bakery nearby.'],['Track record','Pop-up stall made $3,800 a week for 6 months.']]],
plan:['Launch plan',[['Months 1–2','Lease, fit-out, permits'],['Month 3','Hire team, soft opening'],['Months 4–6','Grow to 250 sales a day'],['Month 12','Break-even']]],
nh:['Funding and forecast',['Item','Amount','Note'],[['Fit-out and equipment','$62,000','One-off'],['Deposit and permits','$11,000','One-off'],['Working capital','$12,000','3 months'],['Year-1 sales forecast','$390,000','$7,500 a week'],['Loan requested','$85,000','5 years']]],
rk:[['Sales below plan','Cash strain','3 months of reserves (owner)'],['Flour prices rise','Margin -3 pts','Two suppliers, price checks (owner)'],['Key baker leaves','Output drops','Recipes written down, backup hire']],
ask:['We request an $85,000 loan',['Repay over 5 years; about $1,650 a month','Personal contribution of $25,000','Break-even forecast at month 12']],
nx:[['Submit application','Us','30 Sep'],['Bank meeting','Both','Oct'],['Sign lease','Us','Nov'],['Start fit-out','Us','Dec']],
qa:[['What if sales are lower?','Break-even needs $5,900 a week; reserves cover 3 months.'],['Who are competitors?','Two supermarkets; no local bakery.'],['Your experience?','8 years as head baker plus 2 years running a stall.']]},
{l:'Monthly marketing report',tt:'Marketing Report: September',sub:'Website, email and social results · vs. August',by:'Your name · Marketing · date',kc:'Monthly report',
ctx:['September in brief',[['Traffic','48,300 visits, up 11% on August.'],['Leads','620 new leads; cost per lead $34 (target $38).'],['Weak spot','Social engagement down 9%.']]],
plan:['October plan',[['Week 1','Refresh top 5 pages'],['Week 2','Send customer story email'],['Week 3','Test two new ad headlines'],['Week 4','Review and report']]],
nh:['Results by channel',['Channel','Leads','Cost per lead'],[['Search','240','$29'],['Email','180','$12'],['Social','110','$61'],['Partners','90','$44'],['Total','620','$34']]],
rk:[['Social costs rise','Budget waste','Move $2K to search (Ana)'],['Email fatigue','Unsubscribes','Send once a week only (Lee)'],['Site slowdown','Lost leads','Fix images this month (Dev)']],
ask:['Approve these changes',['Move $2K from social to search','Add one customer story a month','Agree Q4 target: 700 leads a month']],
nx:[['Update ad budget','Ana','2 Oct'],['Write customer story','Lee','9 Oct'],['Fix page speed','Dev','15 Oct'],['October report','Me','31 Oct']],
qa:[['Why did social drop?','Fewer posts in week 3 and a lower reach after a format change.'],['Is email worth it?','Yes: $12 per lead, our cheapest channel.'],['What is next?','Grow search and test two landing pages.']]},
{l:'Incident review',tt:'Incident Review: Checkout Outage',sub:'Tuesday 14 October · Duration 47 minutes · Blameless review',by:'Your name · Engineering · date',kc:'Incident review',
ctx:['What happened',[['Impact','Checkout failed for 47 minutes; about 310 orders lost ($18K).'],['Cause','A config change removed the payment timeout.'],['Detection','Alert fired after 12 minutes; customers reported first.']]],
plan:['Timeline',[['14:02','Config released'],['14:14','Alert fires, team paged'],['14:35','Cause found'],['14:49','Rollback, recovery']]],
nh:['Impact and cost',['Measure','Value','Note'],[['Failed orders','310','Estimated'],['Lost revenue','$18,000','Before refunds'],['Support tickets','96','Closed in 2 days'],['Time to detect','12 min','Target 5'],['Time to fix','35 min','Target 30']]],
rk:[['Same change again','Repeat outage','Config review rule (Dev lead)'],['Slow detection','Longer outage','Alert on failed orders (SRE)'],['Weak runbook','Slow fix','Rewrite and test runbook (Sam)']],
ask:['Approve three fixes',['Two-person review for all config changes','New alert: failed orders above 2% for 3 minutes','Half-day to update the runbook']],
nx:[['Add config review','Dev lead','24 Oct'],['Create alert','SRE','21 Oct'],['Update runbook','Sam','28 Oct'],['Follow-up review','All','15 Nov']],
qa:[['Whose fault was it?','None: the process allowed it; we fix the process.'],['Could it happen again?','Yes, until the review rule and alert are live.'],['Did customers get refunds?','All 310 orders were refunded or reprocessed.']]},
{l:'Training workshop',tt:'Better Meetings: Team Workshop',sub:'90 minutes · 12 participants · Bring a recent meeting invite',by:'Your name · Facilitator · date',kc:'Workshop',
ctx:['Why we are here',[['Problem','Average team member spends 11 hours a week in meetings.'],['Feedback','Half say meetings have no clear goal.'],['Goal','Cut meeting time by 20% in one month.']]],
plan:['Workshop agenda',[['0:00','Warm-up and goals'],['0:15','Audit your own meetings'],['0:45','Rules for good meetings'],['1:15','Commit and wrap-up']]],
nh:['Meeting audit',['Meeting','Time a week','Keep or change'],[['Daily stand-up','1.2 h','Keep, cap at 15 min'],['Weekly status','2 h','Replace with written update'],['Project reviews','3 h','Cut by half'],['Ad hoc calls','4.8 h','Ask if email works'],['Total','11 h','Target 8.8 h']]],
rk:[['Old habits return','Gains fade','Monthly check-in (lead)'],['Some meetings are needed','Rules ignored','Agree exceptions list (team)'],['Written updates ignored','Missed news','One shared page (Ana)']],
ask:['Three rules to adopt today',['Every meeting has a goal and an owner','No agenda, no meeting','End on time; write down decisions']],
nx:[['Share the rules','Facilitator','Today'],['Apply to own meetings','All','This week'],['Post first written update','Ana','Friday'],['Review results','Lead','In 4 weeks']],
qa:[['What about client calls?','They are exempt; use the same agenda rule.'],['Who checks the rules?','The team lead reviews monthly.'],['Can we still chat?','Yes; short chats are fine, it is long ones we cut.']]}
,
{l:'Performance review',tt:'Annual Performance Review: Self-Assessment',sub:'Year in review and goals for next year',by:'Your name · Role · date',kc:'Performance review',
ctx:['My year in brief',[['Delivered','Launched 3 projects on time; support tickets down 18%.'],['Grew','Led my first team of 4; completed data course.'],['Missed','Onboarding guide slipped by 6 weeks.']]],
plan:['Goals for next year',[['Q1','Finish onboarding guide'],['Q2','Cut ticket time by 20%'],['Q3','Mentor two new hires'],['Q4','Lead one cross-team project']]],
nh:['Goals and results',['Goal','Target','Result'],[['Projects on time','3','3'],['Ticket reduction','15%','18%'],['Guide finished','Q2','Q4 (late)'],['Training hours','20','26'],['Overall','Met','Exceeded 3 of 4']]],
rk:[['Workload too high','Quality drops','Agree priorities each month (manager)'],['Skill gap in reporting','Slow analysis','Course by March (me)'],['Unclear promotion path','Low motivation','Discuss criteria in review (both)']],
ask:['What I would like to agree today',['Goals for next year','A training budget of $1,200','A conversation about the senior role']],
nx:[['Confirm goals in writing','Me','Fri'],['Book training','Me','1 Mar'],['Check-in meetings','Manager','Quarterly'],['Mid-year review','Both','Jul']],
qa:[['Why was the guide late?','Two urgent projects; I should have flagged it in week 3.'],['What are you proudest of?','Cutting tickets 18% with a simple checklist.'],['What help do you need?','Clear priorities and time for training.']]},
{l:'Team retrospective',tt:'Sprint Retrospective',sub:'What went well, what did not, what we change',by:'Your name · Team · date',kc:'Retrospective',
ctx:['This sprint',[['Went well','Shipped 9 of 10 stories; no urgent bugs.'],['Went badly','Two reviews waited over 3 days.'],['Confusing','Requirements changed twice in week 2.']]],
plan:['Changes we will try',[['Now','Review rota: 24-hour limit'],['Next sprint','Freeze scope after day 2'],['Week 3','Try pair working on hard tasks'],['End','Check what worked']]],
nh:['Sprint numbers',['Measure','Last sprint','This sprint'],[['Stories done','7','9'],['Review wait (days)','2.8','3.1'],['Bugs found late','5','2'],['Team mood (1-5)','3.4','3.9'],['Goal met','No','Almost']]],
rk:[['Rota ignored','Reviews slow','Check rota daily (lead)'],['Scope keeps changing','Stress','Product owner agrees freeze'],['Pairing takes time','Slower output','Try on 2 tasks only']],
ask:['Three team agreements',['Every review within 24 hours','Scope frozen after day 2','One pairing session a week']],
nx:[['Set review rota','Lead','Mon'],['Tell product owner','Lead','Mon'],['Book pairing slots','Sam','Tue'],['Check results','Team','Next retro']],
qa:[['What if urgent work arrives?','It goes to the top; we drop the lowest story.'],['Who owns the rota?','The team lead, updated every Monday.'],['How do we measure it?','Review wait time and late bugs.']]},
{l:'Course overview',tt:'Course Overview: Introduction to Statistics',sub:'12 weeks · 3 hours a week · Assessment and expectations',by:'Your name · Course · Term',kc:'Course overview',
ctx:['What you will learn',[['Skills','Read charts, summarise data, run basic tests.'],['Projects','One survey project and one data report.'],['Outcome','Explain data findings clearly to a non-expert.']]],
plan:['Course plan',[['Weeks 1–3','Data and summaries'],['Weeks 4–6','Probability and sampling'],['Weeks 7–9','Testing ideas'],['Weeks 10–12','Project and review']]],
nh:['Assessment',['Item','Weight','Due'],[['Weekly quizzes (10)','20%','Weekly'],['Survey project','25%','Week 6'],['Data report','25%','Week 11'],['Final exam','30%','Week 12'],['Total','100%','']]],
rk:[['Falling behind','Low marks','Office hours every Wed (tutor)'],['Maths anxiety','Avoid class','Start with practice sets (me)'],['Group work issues','Unfair marks','Peer review form (tutor)']],
ask:['What I expect from you',['Attend and prepare 2 hours a week','Ask for help early','Submit work on time; 5 days late allowed once']],
nx:[['Read chapter 1','You','Week 1'],['Join course page','You','Week 1'],['Quiz 1','You','Week 2'],['Choose survey topic','You','Week 3']],
qa:[['Can I use a calculator?','Yes; software is taught in week 2.'],['What if I miss a quiz?','Your lowest two are dropped.'],['Where do I get help?','Office hours Wednesday 2–4 pm or the forum.']]},
{l:'Parent evening',tt:'Parent Evening: Year 6 Briefing',sub:'What your child will learn and how you can help',by:'Your name · Class teacher · date',kc:'Parent briefing',
ctx:['This year',[['Focus','Reading fluency, fractions and writing longer texts.'],['Trips','Science museum in March; residential in June.'],['Tests','National assessments in May.']]],
plan:['Year at a glance',[['Autumn','Settle, baseline tests'],['Spring','Trip, assessment prep'],['Summer term 1','Assessments'],['Summer term 2','Residential, transition']]],
nh:['Weekly routines',['Item','Time','What to do'],[['Reading','10 min daily','Read aloud, discuss'],['Maths practice','15 min, 3 nights','Online tasks'],['Spelling','5 min daily','Practise the list'],['Homework in total','About 45 min','Sign the diary'],['Sleep goal','10 hours','Screens off at 8 pm']]],
rk:[['Missed homework','Gaps grow','Tell me by message'],['Worry about tests','Anxiety','Short practice, no pressure'],['Absence','Missed lessons','Work pack from the office']],
ask:['How you can help',['Read with your child every day','Sign the diary each week','Contact me early if anything worries you']],
nx:[['Send reading log','Parents','Fridays'],['Trip consent form','Parents','15 Feb'],['Progress report','Teacher','March'],['Meeting slots','Both','Book online']],
qa:[['How do I reach you?','Message via the school app; I reply within a day.'],['What if my child struggles?','Small group help and a home plan.'],['Are there clubs?','Yes: chess, choir and football after school.']]},
{l:'Class results review',tt:'Term Results Review: Class 9B',sub:'Results, gaps and actions for next term',by:'Your name · Subject · date',kc:'Results review',
ctx:['Results in brief',[['Average','68%, up from 63% last term.'],['Strong','Algebra and graphs: 79% average.'],['Weak','Word problems: 51% average.']]],
plan:['Actions next term',[['Week 1','Reteach word problems'],['Week 3','Small-group support'],['Week 6','Mid-term quiz'],['Week 10','Final check']]],
nh:['Results by topic',['Topic','Class average','Target'],[['Algebra','79%','75%'],['Graphs','78%','75%'],['Geometry','66%','70%'],['Word problems','51%','65%'],['Overall','68%','70%']]],
rk:[['Same students fall behind','Gap widens','Weekly check for 6 students (me)'],['Low attendance','Missed lessons','Parent call after 2 absences'],['Time lost to tests','Less teaching','One short quiz per fortnight']],
ask:['Support I need',['One extra teaching assistant hour a week','Time in the timetable for small groups','Approval to buy 30 practice books']],
nx:[['Plan reteach unit','Me','Fri'],['List support group','Me','Mon'],['Order practice books','Office','1 Feb'],['Report progress','Me','Week 6']],
qa:[['Why did geometry drop?','Two lessons were lost to a trip.'],['Is 70% realistic?','Yes; the class gained 5 points this term.'],['Who needs the most help?','Six students below 45%; they get weekly support.']]},
{l:'Technical design review',tt:'Design Review: New Notification Service',sub:'Proposal for the architecture team · Decision requested',by:'Your name · Engineering · date',kc:'Design review',
ctx:['Problem and goal',[['Problem','Emails go out in bulk and arrive up to 20 minutes late.'],['Goal','Deliver 95% of notifications within 30 seconds.'],['Scope','Email and push; SMS later.']]],
plan:['Approach',[['Phase 1','Queue and worker service'],['Phase 2','Move email over'],['Phase 3','Add push and retries'],['Phase 4','Retire old code']]],
nh:['Options compared',['Option','Cost/mo','Delivery time'],[['Keep current','$0','up to 20 min'],['Managed queue','$900','under 10 sec'],['Self-hosted queue','$400 + upkeep','under 10 sec'],['Vendor service','$2,200','under 5 sec'],['Recommended','Managed queue','$900']]],
rk:[['Migration bugs','Missed notices','Run both in parallel 2 weeks (Dev)'],['Vendor outage','Delays','Retry and fallback queue (SRE)'],['Cost growth','Budget','Alert at $1,200 (Finance)']],
ask:['Decision requested',['Approve the managed queue option','Approve 6 engineer-weeks','Set go-live target for 15 December']],
nx:[['Approve design','Architecture','This week'],['Prototype','Dev','Nov'],['Parallel run','Dev + SRE','Dec'],['Retire old system','Dev','Jan']],
qa:[['Why not self-host?','Upkeep costs more time than the $500 saved.'],['What if the vendor fails?','A fallback queue keeps messages for 24 hours.'],['How do we test it?','Load test at 3x peak before go-live.']]},
{l:'Community project',tt:'Community Garden Proposal',sub:'For the neighbourhood council · Request: $9,500',by:'Your name · Neighbourhood group · date',kc:'Community proposal',
ctx:['Why a garden',[['Need','No green space within 800 m; 140 households signed our petition.'],['Plan','24 raised beds, a shed and a shared compost area.'],['Benefit','Fresh food, meeting place, school visits.']]],
plan:['Build plan',[['Month 1','Permit, site clear'],['Month 2','Beds, soil, water'],['Month 3','Planting day'],['Month 4','Open and share rota']]],
nh:['Budget',['Item','Cost','Source'],[['Raised beds and soil','$4,200','Council'],['Shed and tools','$2,300','Council'],['Water and fencing','$1,800','Council'],['Volunteer costs','$1,200','Donations'],['Total','$9,500','']]],
rk:[['Vandalism','Repairs','Lockable shed, lights (group)'],['Volunteers drop out','Weeds','Rota with 30 names (Sam)'],['Water bills','Cost','Rainwater tanks (group)']],
ask:['We ask the council to approve',['$8,300 towards materials','Use of the vacant lot for 5 years','A named council contact']],
nx:[['Submit permit form','Us','1 Mar'],['Council decision','Council','April'],['Volunteer day','Us','May'],['Opening picnic','All','June']],
qa:[['Who maintains it?','A volunteer rota with 30 households signed up.'],['Will it be open to all?','Yes; beds are allocated by lottery.'],['What about insurance?','Covered by our group policy, $190 a year.']]}
,
{l:'Account review',tt:'Customer Account Review: Northwind Foods',sub:'Year-one results and renewal proposal',by:'Your name · Customer success · date',kc:'Account review',
ctx:['Your year with us',[['Usage','412 of 500 licences active; up from 290.'],['Value','Order errors down 31%; saved about 900 staff hours.'],['Gap','Reports used by only 2 of 6 teams.']]],
plan:['Next 12 months',[['Month 1','Train the 4 teams not using reports'],['Month 3','Connect the warehouse system'],['Month 6','Review results together'],['Month 12','Renewal']]],
nh:['Value and cost',['Item','Now','Renewal offer'],[['Licences','500','550'],['Price per licence','$18','$16.50'],['Support','Email','Priority phone'],['Training days','0','2 included'],['Annual total','$108,000','$108,900']]],
rk:[['Low report use','Value missed','Two training days (us)'],['Budget freeze','Cancel risk','Price held for 12 months'],['Contact leaves','Lost sponsor','Second sponsor named (you)']],
ask:['We propose to renew for 12 months',['550 licences at $16.50 each','Two training days and priority support','Sign by 31 January to hold the price']],
nx:[['Send renewal quote','Us','This week'],['Book training days','Both','Feb'],['Nominate second sponsor','You','15 Jan'],['Sign renewal','You','31 Jan']],
qa:[['Can we reduce licences?','Yes, to 450 at $17.50; support stays the same.'],['What is new this year?','Warehouse link and mobile scanning.'],['What if we leave?','You can export all data at no cost.']]},
{l:'Crowdfunding campaign',tt:'Crowdfunding Plan: EcoBottle',sub:'Goal $40,000 in 30 days · Launch 3 March',by:'Your name · Founder · date',kc:'Crowdfunding',
ctx:['The campaign',[['Product','Refillable bottle made from 90% recycled steel.'],['Goal','$40,000 to make the first 2,000 bottles.'],['Audience','8,400 email subscribers and 3 partner blogs.']]],
plan:['Campaign timeline',[['Week -3','Teaser and email list push'],['Days 1–3','Launch to subscribers'],['Days 4–25','Updates twice a week'],['Days 26–30','Last-chance push']]],
nh:['Rewards and targets',['Reward','Price','Backers needed'],[['Early bird bottle','$24','500'],['Standard bottle','$30','400'],['Two-pack','$52','200'],['Team pack (10)','$220','15'],['Total goal','$40,000','1,115 backers']]],
rk:[['Slow first week','Momentum lost','Email list preload, early bird (me)'],['Costs rise','Margin','Buffer of 10% in goal (me)'],['Delivery delay','Angry backers','Update every 2 weeks (ops)']],
ask:['How you can help',['Back on day one; the first 48 hours matter','Share with three friends','Introduce us to a blog or shop']],
nx:[['Finish video','Me','15 Feb'],['Send teaser email','Me','20 Feb'],['Brief partners','Me','25 Feb'],['Launch','All','3 Mar']],
qa:[['What if we miss the goal?','Nobody is charged on this platform.'],['When do backers get bottles?','September, with monthly updates.'],['Where is it made?','A partner factory in Portugal, audited.']]},
{l:'New location proposal',tt:'Second Location Proposal: Green Fork Cafe',sub:'Board decision on opening a second cafe',by:'Your name · Owner · date',kc:'Expansion',
ctx:['Why expand',[['Demand','Queues of 12+ people daily at peak; 18% of visitors walk away.'],['Site','Station street unit, 900 m from the first cafe.'],['Track record','Cafe one profits $82K a year.']]],
plan:['Opening plan',[['Month 1','Sign lease, design'],['Months 2–3','Fit-out and permits'],['Month 4','Hire and train 6 staff'],['Month 5','Open, review at month 12']]],
nh:['Costs and payback',['Item','Amount','Note'],[['Fit-out and equipment','$96,000','One-off'],['Deposit and permits','$14,000','One-off'],['Working capital','$30,000','3 months'],['Year-1 profit forecast','$41,000','Half of cafe one'],['Payback','About 3.4 years','']]],
rk:[['Sales below forecast','Longer payback','Break-even needs 62% of forecast (me)'],['Staff shortage','Late opening','Hire 2 months early (manager)'],['Lease terms','Rent jump','5-year cap on increases']],
ask:['We ask the board to approve',['$140,000 investment from savings and a loan','Lease signature by 15 March','Opening in August']],
nx:[['Negotiate lease','Me','15 Mar'],['Choose fit-out firm','Me','Apr'],['Start hiring','Manager','May'],['Open','All','Aug']],
qa:[['What if it fails?','We can sublet; losses limited to about $60K.'],['Will cafe one suffer?','Sites are 900 m apart; early data shows little overlap.'],['Who runs it?','Our current head barista, promoted to manager.']]}
];
const NT={ag:'Read the agenda in one breath, say how long you will talk, and when you will take questions.',c:'Give the one-sentence situation, then the evidence. Replace every example with your own facts.',p:'Walk left to right. Say who does what and when. Do not read every word.',n:'Point at the total first, then explain the two biggest lines. Replace all sample figures with your own.',r:'Name the top risk, then say what you will do about it and who owns it.',a:'State the decision you need in one sentence and stop talking. Wait for the answer.',x:'Every action needs one owner and one date. Read them aloud before you close.',q:'Practise these answers out loud. Add the three hardest questions you expect.'};
R.forEach((r,i)=>{const k=`rw${i}_`,S=(id,n,h,sn)=>{T[k+id]={n:`${r.l} · ${n}`,c:C,h,sn}};
S('0','Cover',cv(r.kc,r.tt,r.sub,r.by),'Say who you are, why this matters to the audience, and how long you need.');
S('a','Agenda',pg('Agenda','What we will cover',`<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">${[r.ctx[0],r.plan[0],r.nh[0],'Risks and how we manage them','Decision needed','Next steps and owners','Likely questions'].map((x,j)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:8px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(j+1).padStart(2,'0')}</b>${ed('span',x)}</div>`).join('')}</div>`),NT.ag);
S('1','Situation',pg('Situation',r.ctx[0],g(3,...r.ctx[1].map(x=>cd(...x)))),NT.c);
S('2','Plan',pg('Plan',r.plan[0],tl(r.plan[1])),NT.p);
S('3','Numbers',pg('Numbers',r.nh[0],tb(r.nh[1],r.nh[2])),NT.n);
S('4','Risks',pg('Risks','Risks and how we manage them',tb(['Risk','Impact','What we do (owner)'],r.rk)),NT.r);
S('5','Decision',pg('Decision',r.ask[0],`<div class="card" style="border-left:8px solid var(--ac)">${ed('p','The decision we need',"font-size:14px;letter-spacing:.12em;text-transform:uppercase;margin:0 0 6px;color:var(--ac)")}${ul(r.ask[1])}</div>`),NT.a);
S('6','Next steps',pg('Next steps','Who does what, by when',tb(['Action','Owner','Due'],r.nx)),NT.x);
S('7','Questions',pg('Q&A','Questions to expect',g(1,...r.qa.map(([q,a])=>cd(q,a)))),NT.q);
S('e','Thank you',end('Questions? Your name · email · phone'),'Thank them, leave contact details on screen, and invite questions.');
const deck=[k+'0',k+'a',...[1,2,3,4,5,6,7].map(j=>k+j),k+'e'];
T['rwd'+i]={n:`${r.l} · Complete real-life deck · ${deck.length} slides`,c:C,deck,by:r.by,tt:r.tt,nm:'Team',pa:'Your name and role',pb:'Your presentation title',get h(){return T[deck[0]].h}}});
const old=Object.getOwnPropertyDescriptors(T);
Object.keys(T).forEach(k=>{delete T[k]});
[...Object.keys(old).filter(k=>/^rwd\d/.test(k)),...Object.keys(old).filter(k=>!/^rwd\d/.test(k))].forEach(k=>Object.defineProperty(T,k,old[k]));
$('#gc').innerHTML='<option value="">All categories</option><option value="__recent">★ Recently used</option>'+[...new Set(Object.values(T).map(t=>t.c).filter(Boolean))].map(c=>`<option>${c}</option>`).join('');
buildGrid();
}catch(err){console.error('Real-life sets failed to load',err)}})();
;
/* JS#029 (L6654-6671) */
/* ===== Real-life sets look: numbered situation cards, risk markers, decision banner, due-date column, Q badges ===== */
(()=>{try{
const st=document.createElement('style');st.textContent=`.s .card.nb{position:relative;border-top:6px solid var(--ac);padding-top:38px}.card.nb .nn{position:absolute;top:-6px;left:16px;background:var(--ac);color:#fff;font:800 15px/1 Georgia,serif;padding:7px 12px;border-radius:0 0 10px 10px}
.tbl.rk td:first-child::before{content:"";display:inline-block;width:11px;height:11px;border-radius:50%;background:#ff9f43;margin-right:10px}
.tbl.nx td:nth-child(3){white-space:nowrap;font-weight:800;color:var(--ac)}.tbl.nx td:nth-child(2){opacity:.85}
.card.dc{border-left:10px solid var(--ac);padding:22px 28px;background:linear-gradient(90deg,var(--cd),transparent)}.card.dc li{font-size:25px!important;margin:0 0 14px!important}
.g.qa .card{border-left:6px solid var(--ac);position:relative;padding-left:64px}.g.qa .card::before{content:"Q";position:absolute;left:18px;top:14px;width:32px;height:32px;border-radius:50%;background:var(--ac);color:#fff;font:800 17px/32px Georgia,serif;text-align:center}`;
document.head.appendChild(st);
Object.keys(T).filter(k=>/^rw\d+_[1-7]$/.test(k)).forEach(k=>{const t=T[k];let h=t.h,n=0;const s=+k.split('_')[1];
if(s==1)h=h.replace(/<div class="card">/g,()=>`<div class="card nb"><span class="nn">0${++n}</span>`);
if(s==4)h=h.replace('<table class="tbl"','<table class="tbl rk"');
if(s==5)h=h.replace('<div class="card" style="border-left:8px solid var(--ac)">','<div class="card dc">');
if(s==6)h=h.replace('<table class="tbl"','<table class="tbl nx"');
if(s==7)h=h.replace('<div class="g"','<div class="g qa"');
t.h=h});
}catch(err){console.error('Real-life look failed to load',err)}})();
;
/* JS#030 (L6672-6686) */
/* ===== Real-life sets polish: auto-fit every slide inside the frame, highlight total rows, accent on the decision slide ===== */
(()=>{try{
const st=document.createElement('style');st.textContent='.tbl.rl tr:last-child td{background:var(--cd);border-top:3px solid var(--ac);font-weight:700}.tbl.rl td,.tbl.rl th{padding:9px 12px}';document.head.appendChild(st);
let host=null;const fitH=raw=>{if(!host){host=document.createElement('div');host.className='slide';host.setAttribute('data-th','ocean');host.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(host)}
host.innerHTML=raw;const w=host.querySelector('[data-fit]');if(!w){host.innerHTML='';return raw}let lo=.6,hi=1.3;
for(let i=0;i<8;i++){const m=(lo+hi)/2;w.style.zoom=m;(w.getBoundingClientRect().bottom<=504&&Math.max(...[...w.querySelectorAll('*')].map(e=>e.getBoundingClientRect().right))<=898)?lo=m:hi=m}
host.innerHTML='';return raw.replace('zoom:1"','zoom:'+lo.toFixed(3)+'"')};
Object.keys(T).filter(k=>/^rw\d+_[1-7a]$/.test(k)).forEach(k=>{const t=T[k];let raw=t.h;
if(/_3$/.test(k))raw=raw.replace('<table class="tbl"','<table class="tbl rl"');
const def=v=>Object.defineProperty(t,'h',{value:v,writable:true,configurable:true,enumerable:true});
Object.defineProperty(t,'h',{configurable:true,enumerable:true,get(){if(window.__peek)return raw;const v=fitH(raw);def(v);return v},set(v){def(v)}})});
buildGrid();
}catch(err){console.error('Real-life polish failed to load',err)}})();
;
/* JS#031 (L6687-6695) */
/* ===== Library clean-up: hobby and trivia topic galleries (fixed facts, not your content) are removed; real-life sets replace them ===== */
(()=>{try{
const RM=new Set(['Nature', 'Sports', 'Food', 'Music', 'Fashion', 'Photography', 'Architecture', 'Gaming', 'Space', 'Ocean', 'Film', 'Weddings', 'Travel', 'Automotive', 'Agriculture', 'Energy', 'Robotics', 'Chemistry', 'Biology', 'Physics', 'Mathematics', 'History', 'Languages', 'Psychology', 'Journalism']);
Object.keys(T).forEach(k=>{const c=(T[k].c||'').replace(/ \+ media$/,'');if(RM.has(c))delete T[k]});
$('#gc').innerHTML='<option value="">All categories</option><option value="__recent">★ Recently used</option>'+[...new Set(Object.values(T).map(t=>t.c).filter(Boolean))].map(c=>`<option>${c}</option>`).join('');
buildGrid();
}catch(err){console.error('Clean-up failed',err)}})();
;
/* JS#032 (L6696-6715) */
/* ===== Unique sets only: copies and re-combinations of the same slides are removed; sets are grouped by real use (5+ each) ===== */
(()=>{try{
const del=[];Object.keys(T).forEach(k=>{
 if(/^(rld[0-4]|prod[0-4]|rwd9|ss\d+|sg\d+|sxd_\d+s|sxd_(5|6|8|9)f)$/.test(k)||/^rw9_/.test(k)||/^sx[ame]_(5|6|8|9)/.test(k)||/^sxa_\d+s$/.test(k))del.push(k)});
del.forEach(k=>delete T[k]);
const G={'Business & Management':['rwd11','rwd1','rwd6','sxd_3f','rwd15'],
'Sales & Marketing':['rwd0','rwd6','rwd7','rwd15','rwd25'],
'Startups & Funding':['rwd8','rwd14','rwd4','rwd26','rwd27'],
'Projects & Reporting':['rwd1','rwd16','rwd11','sxd_7f','sxd_4f','rwd23'],
'Careers & Teams':['rwd3','rwd10','rwd17','rwd18','rwd19'],
'Teaching & Training':['rwd5','rwd17','rwd20','rwd21','rwd22'],
'Research & Science':['sxd_1f','sxd_2f','sd0','sd36','sd48'],
'Coding & Tech':['sxd_0f','rwd16','rwd23','sd108','rwd19'],
'Events & Personal':['rwd2','rwd12','rwd13','rwd4','rwd24'],
'School Projects':['sxd_10f',...Object.keys(T).filter(k=>/^sd\d+$/.test(k))]};
Object.values(T).forEach(t=>{if(t.deck)t.sg=[]});
Object.entries(G).forEach(([g,ks])=>ks.forEach(k=>{if(T[k]&&T[k].deck)T[k].sg.push(g)}));
}catch(err){console.error('Set groups failed',err)}})();
;
/* JS#033 (L6716-6725) */
/* ===== Individual templates: exact text duplicates removed (slides used inside decks are kept) ===== */
(()=>{try{window.__peek=true;
const used=new Set(Object.values(T).flatMap(t=>t.deck||[])),seen=new Set(),gone=new Set();
Object.keys(T).forEach(k=>{const t=T[k];if(t.deck||/ \+ media$/.test(t.c||'')||used.has(k))return;const sig=(t.c||'')+'|'+String(t.h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 if(seen.has(sig)){gone.add(t.n);delete T[k]}else seen.add(sig)});
Object.keys(T).forEach(k=>{const t=T[k];if(/ \+ media$/.test(t.c||'')&&gone.has(t.n.replace(/ \+ media$/,'')))delete T[k]});
buildGrid();
}catch(err){console.error('Dedupe failed',err)}finally{window.__peek=false}})();
;
/* JS#034 (L6726-6753) */
/* ===== Gallery flow: 1) Individual template or Set of templates  2) sub-category (Writing, Business, ...)  3) templates ===== */
(()=>{try{
const st=document.createElement('style');st.textContent=`#gnav .gh{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap}#gnav .gch{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-top:14px}
#gnav .gcb{border:1px solid var(--ul);background:transparent;color:var(--uf);border-radius:12px;padding:16px 18px;text-align:left;cursor:pointer;font:inherit;line-height:1.35}#gnav .gcb:hover,#gnav .gcb:focus-visible{outline:2px solid currentColor}
#gnav .gcb b{display:block;font-size:17px;margin-bottom:3px}#gnav .gcb small{opacity:.7;font-size:13px}#gnav .big{padding:26px 20px}#gnav .big b{font-size:20px}`;document.head.appendChild(st);
const nav=document.createElement('div');nav.id='gnav';$('#q').before(nav);$('#gc').style.display='none';
const isSet=t=>!!t.deck,base=c=>{c=(c||'Basic layouts').replace(/ \+ media$/,'');return /student$|analyst$|^Office proposal$|^Pro decks$|^Pro slides$|^Complete sets$/.test(c)?'Slides from decks':c},cats=t=>isSet(t)?(t.sg||[]):[base(t.c)];
let mode=null,cat=null,media=false;const hid=t=>mode==='one'&&!media&&/ \+ media$/.test(t.c||'');
const recent=()=>{try{return JSON.parse(localStorage.getItem('slidebeta-recent')||'[]')}catch(_){return[]}};
let _cVer=-1,_cntCache={one:0,set:0},_catCache={};
function _ensureCache(){
 const v=window.__sfGalleryVer||0;
 if(_cVer===v&&_cntCache.total)return;
 _cVer=v;
 let one=0,set=0;const catsOneM={},catsOneP={},catsSet={};
 Object.values(T).forEach(t=>{
  if(isSet(t)){
   set++;cats(t).forEach(c=>{catsSet[c]=(catsSet[c]||0)+1});
  }else{
   one++;const isM=/ \+ media$/.test(t.c||'');
   cats(t).forEach(c=>{catsOneM[c]=(catsOneM[c]||0)+1;if(!isM)catsOneP[c]=(catsOneP[c]||0)+1});
  }
 });
 _cntCache={one,set,total:one+set};
 _catCache={set:catsSet,oneMedia:catsOneM,onePlain:catsOneP};
}
const cnt=m=>{_ensureCache();return m==='set'?_cntCache.set:_cntCache.one};
function apply(){
 if(!$('#gal').classList.contains('on')){if(window.sfGalleryClear)window.sfGalleryClear();return}
 if(!mode||!cat){if(window.sfGalleryClear)window.sfGalleryClear();return}
 const v=$('#q').value.toLowerCase(),rc=cat==='__recent'?recent():[];
 const rcSet=new Set(rc);
 if(window.sfGalleryRender){
  window.sfGalleryRender((k,t,nl)=>!hid(t)&&isSet(t)===(mode==='set')&&(cat==='__recent'?rcSet.has(k):cats(t).includes(cat))&&(!v||nl.includes(v)));
 }else{
  document.querySelectorAll('#grid .tc').forEach(b=>{const t=T[b.dataset.k];if(!t){b.remove();return}b.style.display=(!hid(t)&&isSet(t)==(mode==='set')&&(cat==='__recent'?rc.includes(b.dataset.k):cats(t).includes(cat))&&(!v||b.dataset.n.includes(v)))?'':'none'});fit();
 }
}
window.__sfGalleryFlowApply=apply;
function render(){
 if(!$('#gal').classList.contains('on')){if(window.sfGalleryClear)window.sfGalleryClear();return}
 _ensureCache();
 const step=!mode?1:!cat?2:3,label=mode==='set'?'Set of templates':'Individual template';
 $('#q').style.display=step==3?'':'none';$('#grid').style.display=step==3?'':'none';
 if(step==1){nav.innerHTML=`<div class="gch"><button class="gcb big" data-m="one"><b>Individual template</b><small>One slide layout to add to your deck · ${cnt('one')} available</small></button><button class="gcb big" data-m="set"><b>Set of templates</b><small>A full deck with cover, agenda, content and summary · ${cnt('set')} available</small></button></div>`}
 else{const head=`<div class="gh"><button class="btn" data-back="1">← Back</button>${mode==='one'?`<button class="btn" data-media="1">${media?'Hide':'Show'} photo-slot versions</button>`:''}<b>${label}${step==3?' › '+(cat==='__recent'?'★ Recently used':cat):''}</b></div>`;
 if(step==2){const m=mode==='set'?_catCache.set:(media?_catCache.oneMedia:_catCache.onePlain);
 const rk=recent().filter(k=>T[k]&&isSet(T[k])==(mode==='set')).length,ord=Object.keys(m).sort((a,b)=>(/^Real-life/.test(b)-/^Real-life/.test(a))||a.localeCompare(b));
 nav.innerHTML=head+`<div class="gch">${rk?`<button class="gcb" data-c="__recent"><b>★ Recently used</b><small>${rk} ${rk==1?'template':'templates'}</small></button>`:''}${ord.map(c=>`<button class="gcb" data-c="${xe(c)}"><b>${xe(c)}</b><small>${m[c]} ${mode==='set'?(m[c]==1?'set':'sets'):(m[c]==1?'template':'templates')}</small></button>`).join('')}</div>`}
 else nav.innerHTML=head}
 apply()
}
nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){mode=b.dataset.m;cat=null}else if(b.dataset.c){cat=b.dataset.c;$('#q').value=''}else if(b.dataset.media){media=!media}else if(b.dataset.back){if(cat)cat=null;else mode=null}render();$('#gal .box').scrollTop=0};
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.tc');if(b&&!T[b.dataset.k]){e.stopImmediatePropagation();b.remove()}},true);buildGrid();
$('#q').oninput=apply;$('#add').addEventListener('click',()=>{mode=null;cat=null;$('#q').value='';requestAnimationFrame(render)});
new MutationObserver(()=>{if($('#gal').classList.contains('on')&&!nav.firstChild)render()}).observe($('#gal'),{attributes:true,attributeFilter:['class']});
}catch(err){console.error('Gallery flow failed to load',err)}})();
;
/* JS#035 (L6754-7250) */
/* ===== 20 more complete sets (2 per section, 15 slides each): built from a compact spec so every slide stays editable ===== */
(()=>{try{
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),ce=' contenteditable="true"';
const EB='font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase';
const hd=(eb,t)=>`<p${ce} style="${EB}">${E(eb)}</p><h2${ce} style="font-size:31px;line-height:1.15;margin:0 0 12px">${E(t)}</h2><i class="bar" style="width:60px;height:5px;margin:0 0 18px"></i>`;
const wrap=b=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px">${b}</div>`;
const li=a=>a.split(';').map(x=>`<li${ce} style="font-size:19px;margin:0 0 7px">${E(x.trim())}</li>`).join('');
const L={
B:(eb,t,d)=>wrap(hd(eb,t)+d.split(';').map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:9px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 22px Georgia,serif;width:36px;flex:none">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x.trim())}</span></div>`).join('')),
S:(eb,t,d)=>{const a=d.split(';');return wrap(hd(eb,t)+`<div class="cols" style="grid-template-columns:repeat(${a.length},1fr);gap:22px">`+a.map(x=>{const[v,l]=x.split('~');return `<div class="card"><div class="big"${ce} style="font-size:52px">${E(v)}</div><p${ce} style="font-size:19px">${E(l)}</p></div>`}).join('')+'</div>')},
T:(eb,t,d)=>{const r=d.split('/').map(x=>x.split('|'));return wrap(hd(eb,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+'</table>')},
C:(eb,t,d)=>wrap(hd(eb,t)+'<div class="cols">'+d.split('||').map((x,i)=>{const[h,it]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3><ul${ce}>${li(it)}</ul></div>`}).join('')+'</div>'),
P:(eb,t,d)=>wrap(hd(eb,t)+'<div class="tl">'+d.split(';').map(x=>{const[b,p]=x.split('~');return `<div><b${ce}>${E(b)}</b><p${ce} style="font-size:18px">${E(p)}</p></div>`}).join('')+'</div>'),
Q:(eb,t,d)=>{const[q,a]=d.split('~');return `<div class="s"><div class="q" style="font-size:38px"><span${ce}>${E(q)}</span></div><p${ce} style="margin-top:22px;color:var(--ac);font-size:20px">${E(a)}</p></div>`}};
const KWR=/(#.*|\/\/.*|--.*)|("[^"]*"|'[^']*')|\b(def|return|if|elif|else|for|while|in|import|from|class|const|let|function|async|await|try|except|catch|raise|throw|not|and|or|with|as|new|jobs|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|CREATE|TABLE|INDEX|CONCURRENTLY|ON|ALTER|ADD|COLUMN|BETWEEN|AND|IS|NULL)\b|\b(\d+)\b/g;
const hl1=ln=>{let o='',i=0,m;KWR.lastIndex=0;while((m=KWR.exec(ln))){o+=E(ln.slice(i,m.index));o+=`<span style="color:${m[1]!=null?'#8b949e':m[2]!=null?'#a5d6ff':m[3]!=null?'#ff7b72':'#79c0ff'}">${E(m[0])}</span>`;i=m.index+m[0].length}return o+E(ln.slice(i))};
const dfl=ln=>ln[0]=='+'?`<span style="color:#3fb950;background:#3fb95022">${E(ln)}</span>`:ln[0]=='-'?`<span style="color:#f85149;background:#f8514922">${E(ln)}</span>`:E(ln);
const trl=ln=>/^\$ /.test(ln)?`<span style="color:#3fb950">$</span> ${E(ln.slice(2))}`:/^(>>>|#)/.test(ln)?`<span style="color:#8b949e">${E(ln)}</span>`:`<span style="color:#c9d1d9">${E(ln)}</span>`;
const codeSlide=(eb,t,d,term)=>{const[lab,code,notes]=d.split('§'),nl=(notes||'').split(';').map(x=>x.trim()).filter(Boolean),diff=/\.(py|js|sql)$/.test(lab)&&code.split('¶').some(x=>/^[+-] /.test(x))&&code.split('¶').filter(x=>/^[+-] /.test(x)).length>=3,f=term?trl:diff?dfl:hl1;
return wrap(hd(eb,t)+`<div style="display:flex;gap:22px;align-items:flex-start"><div style="flex:2;min-width:0;border-radius:10px;overflow:hidden;background:#0d1117"><div style="background:#1f2630;padding:7px 14px;display:flex;gap:7px;align-items:center"><i style="width:10px;height:10px;border-radius:50%;background:#ff5f56"></i><i style="width:10px;height:10px;border-radius:50%;background:#ffbd2e"></i><i style="width:10px;height:10px;border-radius:50%;background:#27c93f"></i><span${ce} style="color:#8b949e;font:12px monospace;margin-left:8px">${E(lab)}</span></div><div${ce} spellcheck="false" style="font:14px/1.5 'Courier New',monospace;color:#e6edf3;padding:14px 18px;white-space:pre-wrap">${code.split('¶').map(f).join('\n')}</div></div>`+(nl.length?`<div style="flex:1;min-width:0"><ul${ce} style="font-size:19px;margin:0;padding-left:20px">${nl.map(x=>`<li style="margin:0 0 12px">${E(x)}</li>`).join('')}</ul></div>`:'')+'</div>')};
L.K=(eb,t,d)=>codeSlide(eb,t,d,false);L.M=(eb,t,d)=>codeSlide(eb,t,d,true);
const NT={K:'Say what the code does in one sentence, then point to the one line that matters. Do not read every line aloud.',M:'Run these commands once before the talk. If the live run fails, show the saved output and keep moving.',B:'Give each point one sentence, then pause. Add a real example for the point that matters most.',S:'Say what each number means in plain words, then say why it matters to this audience.',T:'Do not read the table. Point out the one row or figure that supports your message.',C:'Compare the two sides fairly. Pause after the second column and state your conclusion.',P:'Walk through the steps in order and name who is responsible for each one.',Q:'Read the quote slowly, then say in one sentence why it matters.',W:'Do not read the paragraphs aloud. Read the bold sentence, explain the rest in your own words, and end on the key takeaway.',N:'Speak to each card in turn for about a minute. Give one example for each.'};
const PP=x=>`<p${ce} style="font-size:19px;line-height:1.5;margin:0 0 12px">${E(x.trim())}</p>`;
L.W=(eb,t,d)=>{const i=d.indexOf('~');return wrap(hd(eb,t)+`<p${ce} style="font-size:21px;line-height:1.35;font-weight:700;color:var(--ac);margin:0 0 12px">${E(d.slice(0,i))}</p>`+d.slice(i+1).split(';').map(PP).join('')+`<div class="card" style="margin-top:6px;padding:12px 20px"><b style="color:var(--ac);font-size:15px;letter-spacing:.08em;text-transform:uppercase">Key takeaway</b><p${ce} style="font-size:18px;margin:4px 0 0">Write the one sentence you want people to remember.</p></div>`)};
L.N=(eb,t,d)=>wrap(hd(eb,t)+'<div class="cols" style="gap:28px">'+d.split('||').map((x,i)=>{const[h,pr]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3>${PP(pr)}</div>`}).join('')+'</div>');
const FW={
w:`@a|W|Executive summary|{sub}.~This presentation sets out the situation, the options we considered and the plan we recommend. It is written so that a busy reader can understand the main points in two minutes.;The main finding is that acting now costs less and carries less risk than waiting. The key numbers and evidence are shown on the slides that follow.;We ask for a clear decision, an owner and a start date. Replace this text with your own summary of the situation, the finding and the request.
@a|N|Background and context|Where we started=Explain how the situation arose in three or four sentences. Say who is affected, how long it has been going on and what has been tried already. Readers who were not in earlier discussions should be able to follow the story from here.||Why it matters now=Describe what has changed. It could be a deadline, a new cost, a customer request or a chance that will not last. State the price of doing nothing in plain words and add one number if you have it.
@z|N|Our approach in detail|How we will do it=Describe the method step by step in plain language. Explain who does what, which tools or resources are used and how quality is checked. Keep each step to one or two sentences so the reader can picture the work.||What could change=Note the assumptions behind the plan. If the timeline, budget or team size changes, say which parts of the plan move and who will decide. Being open about limits builds trust with the audience.
@z|W|Conclusion and recommendation|We recommend that the team goes ahead with the plan as described.~The evidence shows a clear need, a realistic method and manageable risks. The benefits appear within the first months and grow over time.;The next step is a decision at this meeting. After approval the owner confirms dates, shares the plan and reports progress on a regular schedule.;Replace this text with your own closing argument. Finish with one sentence the audience should remember.
T|Risks and how we manage them|Risk|Level|What we do/Scope grows|Medium|Freeze scope, review weekly/Key person unavailable|Medium|Name a backup owner/Budget overrun|Low|Track spend every week/Delay from others|High|Agree dates in writing
S|Success measures|90%~On-time delivery;Under 5%~Rework;4.5/5~Stakeholder rating
P|Roadmap|Weeks 1–2~Align and plan;Weeks 3–6~Build and test;Weeks 7–8~Launch or deliver;Week 9+~Review and improve
T|Owners and deadlines|Task|Owner|Due/Kick-off meeting|Name|Date/Main deliverable|Name|Date/Review with stakeholders|Name|Date/Final sign-off|Name|Date
C|Decision needed|We recommend=Approve the {eb} as presented;Confirm the owner;Agree the start date||If we wait=Cost and risk grow;Momentum is lost;Options get narrower
B|Next steps|Confirm scope and owner for the {eb};Share the plan with everyone involved;Book the first review meeting;Track progress in one shared place;Report back with results
T|Likely questions|Question|Short answer/Why now?|Add your answer/What does it cost?|Add your answer/What could go wrong?|Add your answer/Who is responsible?|Add your answer`,
e:`@a|W|Overview|{sub}.~Write a short welcome that explains what the event is, who it is for and why you are hosting it. A friendly tone works best for guests and helpers.;Add the key facts in a sentence or two: date, time, place and how to get there. Mention anything guests should bring or wear.;Replace this text with your own details.
@z|N|Details for guests|Getting there=Give clear directions with a landmark, parking advice and public transport options. Add the phone number of a helper who can answer questions on the day.||What to expect=Describe the day in a few sentences. Mention food, activities, quiet spaces and any special needs such as allergies, children or access. Guests feel calmer when they know the plan.
@z|W|Thank you and follow-up|Thank everyone who helped make this happen.~Write a warm message to guests, helpers and anyone who gave money, time or advice. Mention one specific thing each group did.;Explain how you will share photos, results or next steps and when guests can expect them.;Replace this text with your own message.
P|Countdown|4 weeks before~Pick date and place;2 weeks before~Send invitations;1 week before~Order food and supplies;Day before~Set up and confirm
T|Budget|Item|Planned|Actual/Place|Add amount|Add amount/Food and drinks|Add amount|Add amount/Decorations|Add amount|Add amount/Extras|Add amount|Add amount
B|To-do checklist|Choose date and time;Make the guest list;Send invitations;Buy or order food;Prepare music and activities
T|Helpers|Job|Who|Done/Setup|Name|No/Food|Name|No/Music and games|Name|No/Clean-up|Name|No
B|Backup plan|Rain plan: move indoors;Extra food for late guests;First-aid kit nearby;Phone numbers of all helpers
B|Ideas to make it special|A theme everyone can join;A memory table with photos;A simple group game;A surprise moment at the end
B|Thank-you notes|Thank every guest by message;Share photos in one album;Note what worked well;Save ideas for next time`,
p:`@a|W|Introduction|{sub}.~Start with a short, clear paragraph that tells the audience what your project is about and why you chose it. Say what you wanted to find out or make.;Explain in one or two sentences what the audience will learn. Use simple words and short sentences so everyone can follow.;Finish the introduction with your main question or goal. Replace this text with your own words.
@a|N|Background research|What I found out=Write what you learned from books, websites or people you asked. Give the most important facts and say where each one came from. Choose facts that help answer your question.||Why it is important=Explain how this topic connects to real life. Say who could use this knowledge and what problem it could help solve. One clear example is stronger than a long list.
@z|N|Detailed explanation|How it works=Describe the main idea step by step. Use the words from your topic and explain each one the first time. Imagine you are teaching a friend who has never heard of it.||My own thinking=Say what you think about your results or findings. Did anything surprise you? Explain why you think it happened and what evidence supports your idea.
@z|W|Conclusion|Write your main answer here in one bold sentence.~Write two or three sentences that answer your main question. Use the strongest evidence from your project to support your answer.;Say what you would like to try or learn next. Explain what you would change if you did the project again.;End with a sentence that makes your audience think. Replace this text with your own words.
P|Project plan|Week 1~Choose the topic;Week 2~Research and notes;Week 3~Make the project;Week 4~Practice and present
T|Sources|Source|Type|What I used/Source 1|Book|Facts and background/Source 2|Website|Photos or data/Source 3|Interview|Quotes and ideas
B|What I learned|The most surprising fact I found;One thing that was hard and how I solved it;One skill I got better at;What I would do differently next time
T|Questions I expect|Question|My answer/Why did you choose this?|Add your answer/What was hardest?|Add your answer/What did you learn?|Add your answer/What is next?|Add your answer
B|Checklist before presenting|Title and name are on the first slide;Every fact has a source;Text is large and easy to read;I practiced out loud twice;I know my three main points
B|Presentation tips|Speak slowly and clearly;Use one idea per slide;Point to pictures or charts;Pause after key points;Thank your audience
B|Thanks and credits|My teacher and family;Friends who tested my ideas;The library and its helpers;Websites and books listed in Sources`};
const SPEC=`#Annual business review|Business & Management|2026 Annual Business Review|Performance, lessons and priorities for 2027|Annual review|w
S|Year in numbers|$4.8M~Revenue;+18%~Growth vs last year;62%~Gross margin
T|Performance vs goals|Goal|Target|Actual/Revenue|$4.5M|$4.8M/New customers|120|134/Retention|88%|91%/Support response|4 hrs|3 hrs
B|What worked well|Referral program beat plan by 40%;New pricing lifted average deal size;Onboarding time cut from 21 to 12 days;Team engagement score rose to 82
C|What fell short|What missed=Enterprise pipeline was thin;Hiring lagged two quarters;Support cost grew faster than revenue||Why=Too few senior sales hires;Tools were not connected;No clear support tiers
B|Priorities for next year|Grow enterprise revenue by 25%;Launch self-serve onboarding;Hold cost growth below revenue growth;Hire 12 people in key roles;Raise NPS from 41 to 50
T|Budget for next year|Area|This year|Next year/People|$2.1M|$2.4M/Marketing|$0.6M|$0.8M/Technology|$0.4M|$0.5M/Operations|$0.3M|$0.3M
#Change management plan|Business & Management|Change Management Plan|Moving from the old process to the new, with people first|Change plan|w
C|Why change is needed|Today=Manual approvals take 6 days;Data lives in five places;Errors reach customers||Tomorrow=One approval flow, 1 day;One shared source of truth;Errors caught before release
B|Who is affected|Sales team: new order screen;Finance: new approval steps;Support: new ticket rules;Managers: weekly change report;Customers: faster confirmations
P|Change journey|Aware~Explain why and what;Understand~Show how it works;Adopt~Practice with support;Sustain~Measure and reinforce
T|Stakeholder map|Group|Concern|Action/Sales|Extra work|Training and templates/Finance|Control|Approval limits stay/Support|Volume|Quick guide and hotline/Leaders|Delay|Weekly progress update
B|Training and communication|Kick-off email from the sponsor;Live demo for each team;One-page quick guide;Office hours for two weeks;Short survey after go-live
S|What success looks like|85%~Staff using new process;1 day~Approval time;<2%~Error rate
#Marketing campaign plan|Sales & Marketing|Spring Campaign Plan|Goals, audience, channels and budget|Campaign plan|w
S|Campaign goals|5,000~New leads;3.5%~Conversion rate;$40~Cost per lead
C|Audience|Who they are=Small business owners;Ages 28–45;Busy and mobile first||What they need=Save time each week;Simple pricing;Fast support
B|Core message|One clear promise: save 5 hours a week;Proof: three short customer stories;Offer: 30-day free trial;Call to action: Start free today
T|Channels and budget|Channel|Budget|Expected leads/Search ads|$8,000|1,800/Social ads|$6,000|1,500/Email|$1,000|1,000/Partners|$2,000|700
P|Campaign calendar|Week 1~Teaser posts;Week 2~Launch email and ads;Week 4~Customer stories;Week 6~Last-chance offer
T|How we measure|Metric|Target|Source/Leads|5,000|CRM report/Click rate|2.8%|Ad dashboard/Trial sign-ups|900|Product analytics/Sales|$120K|Finance report
#Customer success story|Sales & Marketing|Customer Success Story: Northwind Co.|How one team cut costs and grew faster|Case study|w
C|The challenge|Before=Orders tracked in spreadsheets;Three days to ship an order;Frequent stock mistakes||Impact=Late deliveries;Unhappy customers;Staff overtime
B|Why they chose us|Easy to set up in one week;Works with their current tools;Clear pricing with no surprises;Friendly local support
P|The rollout|Week 1~Setup and import data;Week 2~Train the team;Week 4~Go live;Week 8~First review
S|Results after 6 months|60%~Faster order handling;-35%~Stock errors;+22%~Repeat orders
Q|In their words|We got our evenings back.~Maria Lopez, Operations Manager
B|Lessons you can use|Start with one team, then expand;Name a champion inside the company;Track two numbers from day one;Review results monthly
#Seed round pitch|Startups & Funding|Seed Round Pitch|Solving one clear problem for a growing market|Seed pitch|w
C|Problem and solution|Problem=Clinics lose 20% of visits to no-shows;Reminders are done by hand||Solution=Automatic text reminders;One-tap rescheduling;Works with current calendars
S|Market size|$12B~Total market;$2.4B~Reachable market;$120M~First target
T|Traction|Metric|Now|3 months ago/Paying clinics|42|15/Monthly revenue|$28K|$9K/Monthly churn|2%|5%/Visits protected|31K|8K
T|Business model|Plan|Price|Who it is for/Starter|$99/mo|Single clinic/Growth|$299/mo|Up to 5 sites/Enterprise|Custom|Large groups
T|Competition|Option|Strength|Gap/Manual calls|Free|Slow, costs staff time/Big suite software|Complete|Costly and hard to set up/Us|Simple and fast|Focused on no-shows
T|Use of funds|Area|Share|What it buys/Product|40%|Two engineers, integrations/Sales|35%|Three reps, pilots/Operations|15%|Support and security/Reserve|10%|Buffer for 18 months
#Investor update|Startups & Funding|Investor Update: Q3|Progress, numbers, challenges and asks|Investor update|w
S|Headline numbers|$310K~Monthly revenue;+14%~Month over month;19 mo~Runway
B|Wins this quarter|Signed two large customers;Launched the mobile app;Cut server costs by 22%;Hired a head of sales
T|Financial snapshot|Line|Last quarter|This quarter/Revenue|$780K|$930K/Costs|$1.10M|$1.15M/Net burn|$320K|$220K/Cash|$4.6M|$4.4M
B|Challenges|Sales cycle is longer than planned;One key engineer is leaving;Churn rose in the smallest plan;We need better data reports
P|Next quarter|Oct~Launch new pricing;Nov~Open the UK market;Dec~Close Series A talks;Jan~Ship analytics tools
C|Where we need help|Introductions=Retail chain buyers;Series A investors;Legal advisors in the UK||Advice=Pricing for enterprise;Hiring a finance lead;Setting sales targets
#Project post-mortem|Projects & Reporting|Project Post-mortem|What happened, what we learned, what we change|Post-mortem|w
S|Project outcome|3 wks~Late vs plan;108%~Of budget used;92%~Of scope delivered
P|What happened|Start~Plan agreed;Month 2~Scope grew;Month 4~Key person left;Month 6~Delivered late
C|What went well and what did not|Went well=Clear weekly updates;Strong test coverage;Good customer feedback||Went wrong=Scope changes not tracked;Estimates too low;Rushed handover
T|Root causes|Issue|Root cause|Fix/Late delivery|No change control|Approve all changes/Overspend|Weak estimates|Add a 20% buffer/Stress|Unclear roles|Write a RACI upfront
B|Lessons learned|Agree scope in writing before work starts;Review estimates with the whole team;Keep a risk list and check it weekly;Plan handovers two weeks ahead;Celebrate small wins
T|Actions|Action|Owner|Due/Add change log template|PMO|Nov 5/Update estimate guide|Tech lead|Nov 15/Run a roles workshop|Manager|Dec 1
#Monthly KPI report|Projects & Reporting|Monthly KPI Report|Results, trends and actions for the month|KPI report|w
S|Headline KPIs|94%~On-time delivery;4.4/5~Customer rating;$1.2M~Revenue
T|KPI scorecard|KPI|Target|Actual|Status/On-time delivery|95%|94%|Watch/Customer rating|4.2|4.4|On track/Revenue|$1.1M|$1.2M|On track/Defects|Under 20|27|Off track
B|Highlights|Two big orders delivered early;Customer rating is the highest in a year;New dashboard saves 3 hours a week;Backlog down 18%
B|Issues and causes|Defects rose after a supplier change;Two late orders from a weather delay;Support tickets doubled after the release
P|Outlook|Next month~Defects under 25;Q4~Reach 95% on time;Q1~Add automated checks;Q2~Review targets
C|Actions|Fix now=Audit supplier batches;Add a release checklist;Extra support cover||Improve=Automate reports;Set clearer targets;Review monthly
#Performance review|Careers & Teams|Performance Review|Achievements, feedback and growth plan|Performance review|w
S|Year at a glance|9/10~Goals met;4.5/5~Peer feedback;3~Projects led
T|Goals and results|Goal|Result|Rating/Launch new tool|Launched in May|Exceeds/Cut costs 10%|Cut 12%|Exceeds/Mentor two juniors|Mentored one|Meets/Learn data skills|In progress|Partly
B|Key strengths|Solves problems calmly;Communicates clearly with clients;Reliable on deadlines;Shares knowledge with the team
B|Areas to grow|Delegate more work;Speak up earlier in meetings;Plan time for deep work;Build a wider network
C|Development plan|Learn=Data analysis course;Leadership workshop;Presentation practice||Do=Lead a small project;Mentor a new joiner;Present at a team meeting
P|Next 12 months|Q1~Finish data course;Q2~Lead a project;Q3~Mentor a new joiner;Q4~Promotion discussion
#Hiring plan|Careers & Teams|Hiring Plan|Roles, timeline and process for growing the team|Hiring plan|w
S|Hiring goals|8~Open roles;45 days~Time to hire;90%~Offer acceptance
T|Open roles|Role|Team|Priority|Start/Sales manager|Sales|High|Jan/Backend engineer|Product|High|Feb/Designer|Product|Medium|Mar/Support agent|Care|Medium|Mar
P|Hiring process|Apply~Review CVs in 3 days;Screen~30-minute call;Interview~Skills task and panel;Offer~Decision in 48 hours
B|What we look for|Skills that match the role;Learning speed and curiosity;Clear, kind communication;Values that fit the team;Proof of results
C|Attracting talent|Where=Job boards;Employee referrals;University events||Why join us=Meaningful work;A clear growth path;Flexible working
T|Hiring budget|Item|Cost|Note/Job ads|$6,000|Three boards/Recruiter fees|$24,000|Two senior roles/Referral bonuses|$5,000|Paid after 90 days/Onboarding kit|$4,000|Laptop and tools
#Training workshop|Teaching & Training|Training Workshop|A practical two-hour session with hands-on practice|Workshop|w
B|Learning goals|Explain the key idea in your own words;Use the method on a real example;Avoid the three common mistakes;Leave with a plan you can use tomorrow
P|Session flow|0:00~Welcome and warm-up;0:20~Key ideas;1:00~Hands-on practice;1:40~Share and wrap-up
C|Key ideas|Concept=Start with the goal;Break it into steps;Check your work||In practice=Use a simple template;Work in pairs;Give quick feedback
B|Activity: try it yourself|Work in groups of three;Pick one real case from your job;Follow the four steps on the handout;Prepare a two-minute share
T|Common mistakes|Mistake|Why it happens|Better way/Skipping the goal|Rushing|Write it in one line/Too many steps|Overplanning|Keep to five/No feedback|Shyness|Ask one question
S|Check your understanding|3~Key ideas;5~Steps in the method;1~Action for tomorrow
#Course syllabus|Teaching & Training|Course Syllabus: Introduction to Data Skills|Twelve weeks, weekly practice and a final project|Syllabus|w
B|Course goals|Read and clean simple data sets;Build clear charts;Explain results to others;Complete one real project
T|Weekly plan|Weeks|Topic|Task/1–3|Data basics|Weekly quiz/4–6|Cleaning and charts|Lab work/7–9|Analysis|Mini report/10–12|Final project|Presentation
T|Grading|Part|Weight|Details/Quizzes|20%|Weekly, best 8 count/Labs|30%|Three lab reports/Project|35%|Team of three/Participation|15%|Class and forum
B|Materials and tools|Free spreadsheet software;Course notes on the class site;Two short books as optional reading;A laptop or shared lab computer
C|Class rules|You should=Read before class;Ask questions early;Respect deadlines||You can expect=Feedback within 5 days;Weekly office hours;Clear grading rubrics
P|Key dates|Week 3~First quiz;Week 6~Lab 1 due;Week 9~Mini report;Week 12~Final project
#Research proposal|Research & Science|Research Proposal|Question, method, timeline and expected impact|Proposal|w
B|Research question|Main question: how does X affect Y?;Sub-question 1: what changes over time?;Sub-question 2: which groups are affected most?;Why it matters: it fills a gap in knowledge
C|Background|What is known=Earlier studies show a link;Most used small samples;Results vary by region||The gap=Few long-term studies;Little data on young adults;No agreed method
P|Method|Design~Mixed methods study;Sample~200 participants;Collect~Surveys and interviews;Analyse~Statistics and themes
P|Timeline|Months 1–3~Ethics and setup;Months 4–9~Data collection;Months 10–14~Analysis;Months 15–18~Writing and sharing
T|Budget|Item|Cost|Reason/Research assistant|$18,000|Data collection/Software|$2,000|Analysis tools/Participant costs|$3,500|Travel and thank-you gifts/Publishing|$2,500|Open access fees
S|Expected impact|3~Journal papers;1~Open data set;2~Policy briefs
#Conference talk|Research & Science|Conference Talk: Findings and Next Steps|A 15-minute talk on our study|Conference talk|w
C|Why this matters|The problem=Current methods are slow;Results are hard to repeat||Our idea=A simpler, faster method;Open tools anyone can use
P|Method in brief|Data~1,200 samples;Model~Three-step pipeline;Test~Compared with two baselines;Check~Repeated five times
S|Main results|23%~Faster;+6 pts~Accuracy;5 of 5~Runs repeated
T|Comparison|Method|Accuracy|Time/Baseline A|81%|14 min/Baseline B|83%|11 min/Our method|89%|8 min
B|Limits and future work|Tested on one data type only;Sample came from one region;Next: test on larger data sets;Next: share code and tutorials
B|Take-home messages|A simpler method can be more accurate;Results were repeatable;Tools and data are open;We welcome collaborators
#Technical design review|Coding & Tech|Technical Design Review|Proposed design, trade-offs and rollout|Design review|w
B|Problem and goals|Reports time out for large customers;Goal: load in under 3 seconds;Support 10x more data;No downtime during the change
C|Options considered|Option A: cache=Fast to build;Data may be stale;Does not scale well||Option B: new pipeline=Scales to 10x;Data stays fresh;Takes six weeks
P|Proposed architecture|Ingest~Stream events to a queue;Process~Workers build summaries;Store~Fast read database;Serve~API with caching
T|Trade-offs|Area|Choice|Cost/Speed|Precomputed summaries|More storage/Freshness|Update every minute|Extra load/Complexity|Two new services|More monitoring
B|Testing and monitoring|Unit and load tests for every service;Dashboards for latency and errors;Alerts to the on-call engineer;Rollback in under 10 minutes
P|Rollout plan|Week 1~Build in staging;Week 3~Run in shadow mode;Week 5~10% of users;Week 6~Everyone
#Sprint demo and retro|Coding & Tech|Sprint Demo and Retrospective|What we shipped and how we improve|Sprint review|w
S|Sprint summary|21~Points planned;19~Points done;3~Bugs fixed
B|What we shipped|New sign-up flow;Faster search results;Dark mode for the app;Fixed the export bug
T|Demo checklist|Feature|Owner|Status/Sign-up flow|Ana|Demo ready/Search speed|Ben|Demo ready/Dark mode|Chen|Needs review
C|Retrospective|Went well=Good pairing;Fast reviews;Clear priorities||To improve=Late testing;Too many meetings;Unclear tickets
B|Stakeholder feedback|Sign-up is much simpler;Search is still slow on mobile;Please add export to PDF;Wants weekly demo notes
T|Next sprint|Item|Points|Owner/Mobile search|5|Ben/PDF export|3|Ana/Test automation|5|Chen/Tech debt cleanup|3|Team
#Community fundraiser|Events & Personal|Community Fundraiser|Plan for a charity evening that raises $10,000|Fundraiser|w
S|Goals|$10,000~Target;150~Guests;20~Volunteers
P|Event schedule|5:00~Doors and welcome;6:00~Dinner;7:30~Auction;9:00~Thanks and close
T|Budget|Item|Type|Amount/Venue and food|Cost|$3,000/Tickets|Income|$6,000/Auction|Income|$4,500/Donations|Income|$2,500
B|Volunteer roles|Welcome desk: check in guests;Kitchen: serve food;Auction: manage bids;Photos: capture the night;Clean-up: reset the venue
C|Promotion|Before=Posters in shops;Social media posts;Local radio||After=Thank-you emails;Photo album;Impact report
B|Sponsors and thanks|Bronze $250: name in the program;Silver $500: logo on the banner;Gold $1,000: a table and a short speech;Every sponsor is thanked on the night
#Personal portfolio|Events & Personal|Portfolio: Your Name|Selected work, skills and how to reach me|Portfolio|p
B|About me|Designer with five years of experience;Focus on clear, friendly products;Worked with startups and schools;Always learning new tools
S|Highlights|30+~Projects;12~Happy clients;5 yrs~Experience
C|Featured project|The brief=Redesign a booking app;Make it easier for older users;Three-month timeline||The result=Sign-ups up 40%;Support calls halved;Client rated 5 of 5
T|Skills|Skill|Level|Used for/Design|Expert|Apps and web/Research|Strong|User interviews/Prototyping|Strong|Testing ideas/Coding|Basic|Simple pages
P|My process|Listen~Understand the need;Explore~Sketch many ideas;Build~Make and test;Improve~Learn and refine
B|Get in touch|Email: name@example.com;Website: yourname.com;Available from January;Happy to chat about your project
#Science fair project|School Projects|Science Fair Project|Does light color change how fast plants grow?|Science fair|p
B|Question and hypothesis|Question: does light color affect plant growth?;Hypothesis: blue light gives the tallest plants;Variables: light color changes, water stays the same;Why it matters: it can help indoor farming
T|Materials|Item|Amount|Use/Bean seeds|12|Four groups of three/LED lights|4|Red, blue, green, white/Ruler|1|Measure height/Notebook|1|Record results
P|Method|Set up~Plant 3 seeds per light;Water~Same amount daily;Measure~Height every 2 days;Record~Write it in a table
T|Results: height in cm|Light|Day 7|Day 14/White|4.1|9.8/Blue|4.6|11.2/Red|3.8|8.9/Green|3.0|6.1
C|Analysis|What we saw=Blue plants grew tallest;Green plants grew least;Results were steady||What it means=Hypothesis supported;Light color matters;More trials are needed
B|Conclusion|Blue light gave the fastest growth;Repeat with more seeds next time;Test other plants too;Real use: better indoor gardens
#Book report|School Projects|Book Report: Title of the Book|Story, characters, theme and my opinion|Book report|p
T|About the book|Detail|Info/Title|Your book title/Author|Author name/Genre|Adventure/Pages|240/Setting|A small island in summer
B|Story summary|Beginning: we meet the main character;Problem: something goes wrong;Middle: the character tries to fix it;End: how the problem is solved
C|Main characters|The hero=Brave and curious;Wants to find the truth;Changes by the end||The helper=A loyal friend;Gives good advice;Shares the risk
B|Theme and message|Friendship matters most in hard times;Courage means acting despite fear;Honesty builds trust;Choose one theme and give an example
Q|Favorite part|The moment she chose to tell the truth changed everything.~Chapter 12
C|My opinion|I liked=A fast, exciting story;Clear characters;A surprising ending||I did not like=A slow start;Too many side characters
#Strategy roadmap|Business & Management|Three-Year Strategy Roadmap|Where we are going and how we get there|Strategy|w
C|Where we stand|Strengths=Loyal customer base;Strong local brand;Skilled team||Weaknesses=Slow product releases;Few online sales;Aging systems
B|Vision and goals|Vision: the trusted choice in our region;Goal 1: double online revenue;Goal 2: enter two new markets;Goal 3: reach 90% customer retention
T|Strategic pillars|Pillar|What we do|Measure/Customers|Improve service and loyalty|Retention rate/Growth|New products and markets|Revenue/Operations|Simplify and automate|Cost per order/People|Hire and develop talent|Engagement score
P|Three-year plan|Year 1~Fix the basics;Year 2~Launch and scale;Year 3~Expand to new markets;Every year~Review and adjust
S|Targets for year three|2x~Online revenue;90%~Retention;15%~Operating margin
#Process improvement|Business & Management|Process Improvement Proposal|Cut waste and delays in how we work today|Process improvement|w
P|Current process|Request~Customer sends a form;Review~Waits 3 days;Approve~Two managers sign;Deliver~Ready in 9 days
B|Problems found|Too many hand-offs;Information typed in twice;No one owns the whole flow;No tracking of delays
P|Improved process|Request~One online form;Review~Same-day check;Approve~One manager;Deliver~Ready in 4 days
S|Expected gains|-55%~Lead time;-30%~Cost per request;+25%~Customer satisfaction
T|Cost and payback|Item|Cost|Saving per year/New form tool|$6,000|None/Training|$2,000|None/Time saved|None|$38,000/Net first year|None|$30,000
#Team all-hands|Business & Management|Company All-hands Meeting|Results, news and what comes next|All-hands|w
S|Company results|$12.4M~Revenue this year;+21%~Growth;118~Team members
B|Wins to celebrate|Launched two new products;Opened the Berlin office;Won an industry award;Zero safety incidents for a year
B|What we heard from you|Wants clearer priorities;Asked for more training days;Likes flexible working;Wants faster tool support
C|Priorities ahead|Focus on=Customer onboarding;Quality and speed;Team development||Stop or slow=Low-value reports;Extra approvals;Duplicate meetings
P|Coming up|Next month~Town hall Q&A;Q1~Training week;Q2~New office move;Q3~Mid-year review
#Client sales pitch|Sales & Marketing|Sales Pitch: Solution for Your Team|A tailored proposal built around your goals|Sales pitch|w
C|What we heard|Your goals=Grow sales by 20%;Cut manual work;Improve reporting||Your challenges=Data in many places;Slow follow-up;Limited team time
B|Our solution|One platform for all customer data;Automatic follow-up reminders;Live sales dashboards;Set up in two weeks
T|Pricing options|Package|Price|Includes/Basic|$500/mo|Core tools, 5 users/Plus|$900/mo|Reports, 15 users/Premium|$1,500/mo|Support, unlimited users
S|Proof it works|32%~More deals closed;10 hrs~Saved each week;4.7/5~Customer rating
P|Getting started|Week 1~Sign and plan;Week 2~Set up and import;Week 3~Train your team;Week 4~Go live
#Social media plan|Sales & Marketing|Social Media Plan|Content, schedule and results for the next quarter|Social plan|w
S|Goals|10K~New followers;4%~Engagement rate;300~Weekly site visits
C|Audience and platforms|Who=Young professionals;Parents;Local businesses||Where=Instagram for visuals;LinkedIn for expertise;Short video for reach
B|Content pillars|Tips that teach something;Behind the scenes;Customer stories;Offers and events;Fun and trending posts
T|Weekly schedule|Day|Platform|Post/Mon|LinkedIn|Tip of the week/Wed|Instagram|Behind the scenes/Fri|Short video|Customer story/Sun|Instagram|Poll or question
T|Measures|Metric|Now|Target/Followers|4,200|14,000/Engagement|1.8%|4%/Clicks per week|120|300
#Market research findings|Sales & Marketing|Market Research Findings|What customers told us and what to do about it|Research findings|w
B|Research method|Online survey of 400 people;12 customer interviews;Review of 5 competitors;Fieldwork in March and April
S|Key numbers|68%~Want faster delivery;54%~Would pay more for quality;41%~Compared two brands
C|Customer needs|Top needs=Fast delivery;Clear prices;Easy returns||Pain points=Hidden fees;Poor tracking;Slow replies
T|Competitor view|Brand|Price|Strength/Brand A|Low|Wide range/Brand B|High|Premium feel/Brand C|Medium|Fast delivery
B|Recommendations|Offer free delivery over a set amount;Add order tracking in the app;Show prices clearly on every page;Test a premium line in two cities
#Series A pitch|Startups & Funding|Series A Pitch|Scaling a proven product to new markets|Series A|w
S|Traction|$2.4M~Annual revenue;3.1x~Growth year on year;135%~Net revenue retention
T|Unit economics|Metric|Value|Goal/Customer acquisition cost|$1,800|$1,500/Lifetime value|$9,600|$12,000/Payback period|11 months|9 months/Gross margin|74%|78%
C|Growth plan|Where we grow=Enterprise sales team;Two new countries;Partner channel||How we win=Product that is easy to adopt;Strong customer proof;Local support
P|Team and hiring|Sales~Hire 6 reps;Product~Add 4 engineers;Success~Add 3 managers;Finance~Hire a controller
T|Raise and milestones|Item|Amount|Milestone/Round size|$12M|18 to 24 months/Product|$4.5M|Platform v3/Sales and marketing|$5M|$10M ARR/Operations|$2.5M|Security and support
#Business model overview|Startups & Funding|Business Model Overview|How we create, deliver and capture value|Business model|w
C|Customers and value|Who we serve=Small retail shops;Online sellers;Local brands||Value we give=Save 8 hours a week;Lower stock waste;More repeat buyers
T|Revenue streams|Stream|How it works|Share/Subscriptions|Monthly plans|65%/Transactions|Small fee per sale|20%/Services|Setup and training|15%
B|Key costs|Engineering and product;Cloud hosting;Sales and marketing;Customer support;Payment fees
S|Unit numbers|$150~Monthly revenue per customer;78%~Gross margin;14 mo~Payback time
P|Growth path|Now~Direct sales;Next~Online self-serve;Then~Partners and resellers;Later~New product lines
#Go-to-market strategy|Startups & Funding|Go-to-Market Strategy|How we reach our first 1,000 customers|Go-to-market|w
C|Target market|Ideal customer=Teams of 10 to 50;Use spreadsheets today;Clear budget owner||Not a fit=Very large firms;No online tools;Very low budgets
B|Positioning|For busy team leads who need clarity;One live view of all work;Unlike spreadsheets, it updates itself;Proof: 30 pilot teams save 6 hours a week
T|Channels|Channel|Cost|Expected customers/Content and search|Low|300/Partners|Medium|250/Outbound sales|High|200/Free trial|Low|250
P|Launch phases|Month 1~Private beta;Month 3~Public launch;Month 6~Partner program;Month 12~Enterprise offer
S|Targets|1,000~Customers in a year;$60~Cost to acquire;25%~Trial to paid rate
#Risk review|Projects & Reporting|Project Risk Review|Top risks, their impact and our response|Risk review|w
S|Risk summary|14~Open risks;3~High priority;5~Closed this month
T|Top risks|Risk|Chance|Impact|Owner/Supplier delay|High|High|Sam/Key person leaves|Medium|High|Priya/Budget overrun|Medium|Medium|Lee/Scope creep|High|Medium|Ana
C|Response plans|Prevent=Sign supplier contracts early;Cross-train the team;Approve every change||React=Use a backup supplier;Move work to backups;Cut low-value scope
B|Early warning signs|Progress slips two weeks in a row;Spending passes 80% before work passes 70%;Team overtime rises;Stakeholders stop attending reviews
P|Review rhythm|Weekly~Update the risk list;Monthly~Review the top five;Quarterly~Full risk workshop;Always~Raise new risks early
#Weekly status report|Projects & Reporting|Weekly Status Report|Progress, issues and plans for the week|Status report|w
S|Status at a glance|68%~Complete;Green~Schedule;Amber~Budget
B|Done this week|Finished the design review;Completed user test round 1;Signed the supplier contract;Updated the risk list
B|Plan for next week|Start build phase two;Run test round 2;Hold the stakeholder demo;Prepare the budget update
T|Issues and help needed|Issue|Impact|Help needed/Test lab busy|2 days delay|Extra booking/Design sign-off late|1 day delay|Decision by Friday/Data access|Blocks reports|Access request
T|Milestones|Milestone|Date|Status/Design complete|Mar 3|Done/Build complete|Apr 14|On track/Testing complete|May 5|Not started/Launch|May 26|On track
#Team retrospective|Careers & Teams|Team Retrospective|Learn from the last quarter and improve together|Retrospective|w
C|What went well and what did not|Went well=Shipped on time;Great teamwork;Clear goals||Not well=Late requirements;Too many meetings;Slow reviews
B|What we learned|Early feedback saves rework;Small releases are safer;Shared notes keep everyone aligned;Asking for help early is good
T|Voting results|Topic|Votes|Priority/Faster reviews|9|High/Fewer meetings|7|High/Clear requirements|6|Medium/Better tools|3|Low
T|Action items|Action|Owner|Due/Review within 24 hours|Team|Ongoing/No-meeting Wednesdays|Lead|Next week/Requirement checklist|Ana|Two weeks
S|Team health|4.2/5~Morale;3.8/5~Workload balance;4.5/5~Trust
#Career development plan|Careers & Teams|Career Development Plan|Skills, goals and steps for the next two years|Career plan|w
B|Where I am now|Role: analyst with three years of experience;Strengths: data, reporting, teamwork;Interests: strategy and leadership;Feedback: ready for more ownership
C|Goals|In 1 year=Lead a small project;Finish a management course;Present to leaders||In 2 years=Move to senior analyst;Mentor two juniors;Own a key report
T|Skills to build|Skill|Now|Target|How/Leadership|Basic|Strong|Lead projects/Presenting|Good|Expert|Practice and coaching/Strategy|Basic|Good|Course and reading
P|Timeline|Q1~Start the course;Q2~Lead a project;Q4~Review with manager;Year 2~Apply for promotion
B|Support I need|Monthly time with my manager;A mentor from another team;Budget for one course;Chances to present
#Team charter|Careers & Teams|Team Charter|How we work together and what we stand for|Team charter|w
B|Purpose|We help customers get answers quickly;We share knowledge openly;We own our results;We improve every week
T|Roles|Role|Person|Owns/Team lead|Name|Priorities and people/Coordinator|Name|Planning and meetings/Specialist|Name|Quality and standards/Support|Name|Customer replies
C|Ways of working|We will=Reply within one day;Share updates weekly;Give kind, direct feedback||We will not=Blame each other;Hide problems;Skip planning
T|Meeting rhythm|Meeting|When|Length/Daily check-in|9:30|10 min/Weekly planning|Monday|45 min/Monthly review|First Friday|60 min
S|Team promises|24 hrs~Reply time;1 hr~Weekly learning;100%~Shared notes
#Safety training|Teaching & Training|Workplace Safety Training|Keep yourself and others safe every day|Safety training|w
B|Why safety matters|Most accidents are preventable;Small habits protect everyone;Everyone can stop unsafe work;Reporting problems is always welcome
C|Common hazards|At work=Wet floors;Heavy lifting;Loose cables||How to prevent=Clean up spills quickly;Lift with your legs;Tidy cables away
P|If something goes wrong|Stop~Make the area safe;Call~Alert the supervisor;Help~Give first aid if trained;Report~Fill in the form
T|Emergency contacts|Situation|Who to call|Number/Fire|Emergency services|Add number/Injury|First aider|Add number/Hazard|Supervisor|Add number
S|Quiz|5~Questions;80%~Pass mark;1 year~Certificate valid
#Onboarding training|Teaching & Training|New Hire Onboarding Training|Everything you need for your first week|Onboarding|w
P|First week|Day 1~Welcome and setup;Day 2~Meet the team;Day 3~Learn the tools;Day 5~Review and goals
B|Company basics|Our mission and values;How teams are organized;Key policies and benefits;Who to ask for help
T|Tools to learn|Tool|Used for|Learn by/Email and calendar|Daily work|Day 1/Chat|Team talk|Day 1/Project board|Tracking tasks|Day 3/Shared drive|Files|Day 3
C|Your first month|You will=Complete training modules;Shadow two colleagues;Set three goals||We will=Assign a buddy;Check in weekly;Ask for your feedback
S|Support|1~Buddy for you;4~Weekly check-ins;30 days~First review
#Training needs analysis|Teaching & Training|Training Needs Analysis|Finding the skill gaps and planning learning|Needs analysis|w
S|Survey results|86%~Response rate;72%~Want data skills;58%~Want leadership training
T|Skill gaps|Skill|Gap|Groups affected/Data analysis|Large|Sales, Finance/Presenting|Medium|All teams/Leadership|Medium|New managers/Safety|Small|Operations
C|Learning options|Formats=Live workshops;Online courses;Peer coaching||Best for=Practical skills;Flexible schedules;Real workplace cases
P|Training calendar|Q1~Data skills;Q2~Presenting;Q3~Leadership;Q4~Refresher week
T|Budget and impact|Item|Cost|Expected impact/Workshops|$18,000|Faster reporting/Online licenses|$9,000|Self-paced learning/Coaching|$6,000|Better management
#Literature review|Research & Science|Literature Review|What is known, what is debated, and what is missing|Literature review|w
B|Scope and search|Topic: effects of sleep on learning;Databases: three academic sources;Years: 2015 to 2025;Included: 42 studies
T|Key studies|Study|Sample|Main finding/Author A|120|Sleep boosts memory/Author B|300|Effect is small/Author C|80|Effect depends on age/Author D|1,000|Mixed evidence
C|Themes|Agreement=Sleep helps memory;Effect is clearest in tests;Naps also help||Debate=Size of the effect;Role of age;How sleep is measured
B|Gaps|Few long-term studies;Little work outside universities;Methods differ too much;Small groups are common
S|Search results|420~Papers found;42~Included;5~Main themes
#Thesis defense|Research & Science|Thesis Defense|Question, methods, findings and contribution|Thesis defense|w
B|Research question|What is the problem?;Why does it matter?;What was the main question?;What was the main claim?
P|Approach|Theory~Built on three models;Data~Collected 300 responses;Method~Regression and interviews;Checks~Tested for bias
S|Main findings|3~Key findings;0.42~Main effect size;95%~Confidence level
C|Contribution|New knowledge=A tested model;A new data set;A clearer definition||Practical use=Guidance for teachers;A tool for schools;Input for policy
B|Limits and future work|Sample from one country;Self-reported data;Short time period;Future: larger studies
#Lab results report|Research & Science|Lab Results Report|Experiment, data and conclusions|Lab report|w
B|Aim and method|Aim: test the effect of temperature on reaction time;Samples: 5 groups, 3 repeats each;Temperatures: 10 to 50 degrees;Measured: time to full reaction
T|Data table|Temperature|Trial 1|Trial 2|Trial 3/10 °C|48 s|50 s|49 s/30 °C|22 s|21 s|23 s/50 °C|9 s|10 s|9 s
S|Key results|5x~Faster at 50 °C;±2 s~Spread between trials;15~Total trials
C|Discussion|Findings=Warmer means faster;The trend is steady;Trials agree||Sources of error=Timing by hand;Room temperature drift;Small sample
B|Conclusion|Higher temperature sped up the reaction;Results were consistent across trials;Use a timer sensor next time;Test more temperature points
#API introduction|Coding & Tech|API Introduction for Developers|How to connect, authenticate and make your first call|API guide|w
B|What the API does|Read and update customer records;Send notifications;Receive events by webhook;Rate limit of 100 calls per minute
P|Getting started|Sign up~Create an account;Key~Copy your API key;Call~Make a test request;Build~Add it to your app
T|Main endpoints|Endpoint|Method|Purpose/customers|GET|List customers/customers|POST|Create a customer/orders|GET|List orders/webhooks|POST|Register a listener
C|Good practice|Do=Store keys safely;Retry with backoff;Log every error||Avoid=Keys in public code;Calling in tight loops;Ignoring rate limits
T|Errors|Code|Meaning|Fix/400|Bad request|Check the fields/401|Not authorized|Check your key/429|Too many calls|Slow down/500|Server error|Try again later
#Security awareness|Coding & Tech|Security Awareness Training|Simple habits that stop most attacks|Security awareness|w
S|Three habits|Pause~Before you click;Check~Who sent it;Report~Anything odd
B|Spot a phishing email|Urgent or scary wording;Sender address looks slightly wrong;Unexpected links or files;Requests for passwords or payments
C|Passwords and access|Do=Use a password manager;Turn on two-factor login;Lock your screen||Do not=Reuse passwords;Share accounts;Write passwords on notes
P|If you think you were hacked|Stop~Disconnect from the network;Tell~Call the security team;Change~Reset your passwords;Learn~Join the review
T|Quick quiz|Situation|Right action/Email asks for gift cards|Report it/Link from unknown sender|Do not click/Lost laptop|Tell security at once/Strange login alert|Change your password
#Cloud migration plan|Coding & Tech|Cloud Migration Plan|Moving our systems safely and on time|Cloud migration|w
C|Why move|Today=Old servers near end of life;Slow to scale;High upkeep cost||After=Scale on demand;Better backups;Pay for what we use
T|Systems to move|System|Effort|Wave/Website|Low|1/Database|High|2/Reporting|Medium|2/Internal tools|Medium|3
P|Migration approach|Assess~Map systems and data;Prepare~Set up the cloud account;Move~Move in three waves;Optimize~Tune cost and speed
T|Cost comparison|Item|Now|In the cloud/Hosting|$180K|$120K/Staff time|$90K|$70K/Backups|$25K|$15K
B|Security and rollback|Encrypt data at rest and in transit;Limit access by role;Keep old systems for 30 days;Test rollback before each wave
#Code review walkthrough|Coding & Tech|Code Review Walkthrough|What changed, why, and what to check before you approve|Code review|w
S|Change at a glance|14~Files changed;+420~Lines added;-180~Lines removed
B|Goal and scope|Fix the slow orders page (2 s to load);Load orders and items with one query;Keep the public API the same;Out of scope: the new checkout design
K|The key change|orders.py§- orders = db.query(Order).filter_by(user_id=uid).all()¶- for o in orders:¶-     o.items = load_items(o.id)¶+ orders = (db.query(Order)¶+           .options(joinedload(Order.items))¶+           .filter_by(user_id=uid)¶+           .all())§Removes the one-query-per-order loop;Same result shape for callers;Tests cover empty and large lists
P|How the request flows|Handler~Reads user and filters;Service~Builds one joined query;Database~Uses index on order_id;Response~Returns trimmed JSON
T|Review checklist|Area|What to check|Result/Correctness|Empty input and errors|Pass/Security|No secrets, inputs validated|Pass/Tests|New logic has tests|Needs work/Speed|No queries inside loops|Pass/Readability|Clear names, small functions|Pass
M|Run it before you approve|terminal§$ git fetch origin && git switch fix/orders-speed¶$ pytest tests/test_orders.py -q¶.....                      5 passed in 0.8s¶$ python bench.py --orders 1000¶before: 2140 ms   after: 310 ms§Run the tests yourself;Compare numbers, not feelings
C|How to word comments|Blocking=A bug or security risk;A missing test for new logic;Breaks the public API||Nit or idea=Naming preference;Style the linter should catch;An alternative, take it or leave it
B|Decision and follow ups|Approve after the missing test is added;Add an index on items.order_id;Watch p95 load time for one day;Remove the old helper next sprint
#Incident postmortem|Coding & Tech|Incident Postmortem|A blameless review: what broke, why, and what we change|Postmortem|w
S|Impact|47 min~Time to restore;12%~Requests failed;3,100~Users affected
P|Timeline (UTC)|14:02~Deploy goes live;14:20~Alert fires;14:35~Cause found;14:49~Rollback finished
B|Root cause: five whys|Requests failed because timeouts were text, not numbers;The value came from an environment variable;Staging used a different default than production;No startup check for settings;Nobody owned the config schema
K|The bug and the fix|settings.py§# before: value stays a string¶TIMEOUT = os.getenv("TIMEOUT", "30")¶requests.get(url, timeout=TIMEOUT)¶¶# after: parsed and checked at startup¶TIMEOUT = int(os.getenv("TIMEOUT", "30"))¶assert 1 <= TIMEOUT <= 120, "bad TIMEOUT"§Fail at startup, not at 2 pm;One schema for every environment;Add a test for each setting
T|How we responded|Measure|This time|Target/Time to detect|18 min|5 min/Time to fix|47 min|30 min/Time to update status page|25 min|10 min/People paged|4|2
C|What went well and what did not|Went well=Alert fired and paged on-call;Rollback steps were written down;Team updated each other in one channel||Went badly=No test for the setting;Logs were hard to search;Status page was late
T|Action items|Action|Owner|Priority|Due/Validate settings at startup|Ana|High|Fri/Match staging to production|Ben|High|Next week/Write a log search guide|Chen|Medium|Next week/Run a rollback drill|Team|Medium|Next month
B|Lessons for the team|Fail fast on bad settings;Keep environments alike;Practice rollbacks before you need them;Review incidents without blame
#Demo day project pitch|Coding & Tech|Demo Day Project Pitch|The problem, our build, a live demo and what we need next|Demo day|w
B|The problem|Students lose deadlines across five different apps;Reminders are easy to miss;Group projects have no shared view;Most tools are too heavy for small tasks
C|Our solution|What it does=Pulls all deadlines into one board;Sends smart reminders;Shows team progress||How it works=Simple web app;Small server and database;Works on any phone
K|The core idea in code|deadlines.js§async function nextDeadlines(userId) {¶  const res = await fetch("/api/deadlines?user=" + userId);¶  const all = await res.json();¶  return all¶    .filter(d => new Date(d.due) > new Date())¶    .sort((a, b) => new Date(a.due) - new Date(b.due));¶}§Fetch, keep future items, sort by date;This powers the home screen;About 40 lines in total
M|Live demo script|terminal§$ git clone https://github.com/team/deadline-board¶$ cd deadline-board && npm install¶$ npm run dev¶Server ready at http://localhost:3000§Run this once before the talk;Keep a screen recording as backup
T|Tech stack|Part|Tool|Why/Screen|React|Fast to build, huge community/Server|Node and Express|Same language everywhere/Database|SQLite|No setup, one file/Hosting|Free cloud tier|Live in minutes
S|What we shipped|4~Screens built;3~Team members;1~Live demo
P|Build timeline|Hour 0~Pick the idea;Hour 6~Design screens;Hour 14~Build the core;Hour 22~Test and polish
B|Next steps and our ask|Add calendar sync;Test with 20 real students;Improve reminder timing;Ask: two mentors and a free hosting credit
#Programming basics|Coding & Tech|Programming Basics for Beginners|Variables, decisions, loops and functions with real code|Beginner lesson|w
B|What programming is|Giving a computer clear, ordered steps;A computer does exactly what you write;Small programs solve real problems;Everyone starts with one tiny program
K|Variables and decisions|basics.py§name = "Asha"¶age = 17¶¶if age >= 18:¶    print(name, "can vote")¶else:¶    print(name, "cannot vote yet")§A variable is a named box for a value;if chooses between two paths;Indentation is part of Python
K|Loops and functions|basics.py§def total(prices):¶    result = 0¶    for p in prices:¶        result = result + p¶    return result¶¶print(total([4, 6, 10]))§A function is a reusable recipe;for repeats once per item;return sends the answer back
M|Run your first program|terminal§$ python --version¶Python 3.12.4¶$ python basics.py¶Asha cannot vote yet¶20§Save the file, then run it;Read the output line by line
T|Core ideas|Idea|What it means|Everyday example/Variable|A named box for a value|Your age on a form/Condition|A yes or no choice|If it rains, take an umbrella/Loop|Repeat until done|Stir the pot ten times/Function|A reusable set of steps|A recipe
P|How to solve any problem|Understand~Say the goal in one line;Plan~List the steps in plain words;Write~Code one step at a time;Test~Run it, read errors, fix
C|Good habits and bad habits|Good habits=Use clear names;Test small pieces;Read the error message||Bad habits=Copy code you do not understand;Write everything at once;Ignore warnings
S|Practice plan|20 min~Every day;1~Small project per week;3 months~To feel confident
B|Project ideas to try next|A tip calculator;A to-do list in the terminal;A quiz game;A program that renames your photos
#Open source project intro|Coding & Tech|Open Source Project Introduction|What it is, how to use it, and how to send your first change|Open source|w
S|Project snapshot|2.1K~Stars;86~Contributors;300+~Issues closed
B|What the project does|A small library that cleans and parses data files;Works with CSV, JSON and Excel;Runs on Windows, Mac and Linux;Free under the MIT license
M|Use it in two minutes|terminal§$ pip install datatidy¶$ python¶>>> import datatidy as dt¶>>> dt.read("sales.csv").clean().head()¶   region  total¶0  North   1200§One install command;Three lines to your first result
M|Send your first change|terminal§$ git clone https://github.com/YOU/datatidy¶$ git switch -c fix-typo-readme¶$ git commit -am "docs: fix typo in install steps"¶$ git push -u origin fix-typo-readme¶# then open a pull request on GitHub§Fork first, then clone your fork;One small change per branch
T|Ways to contribute|Way|Effort|Good first step/Report a bug|Low|Share steps to repeat it/Improve docs|Low|Fix one unclear sentence/Fix an issue|Medium|Pick one marked good first issue/Add a feature|High|Open a discussion first
K|A README that gets contributors|README.md§# datatidy¶One line: what it does and who it is for.¶## Install¶pip install datatidy¶## Quick start¶## Contributing¶See CONTRIBUTING.md. Look for good first issue.§Answer what, who, how in 30 seconds;Link to the contributing guide
C|Community rules|Do=Be kind and patient;Explain why you made the change;Keep changes small||Avoid=Huge unreviewed changes;Rude comments;Skipping the tests
B|Roadmap and thanks|Faster file reading in the next release;Clearer error messages;Plugin support later this year;Thank you to every contributor
#System architecture overview|Coding & Tech|System Architecture Overview|How the parts fit together, what can fail, and why we chose it|Architecture|w
B|What the system must do|Serve 50,000 users at the same time;Answer most requests in under 200 ms;Stay online during updates;Keep customer data safe
P|The request path|Client~App or browser sends a request;Gateway~Checks identity and rate limits;Service~Runs the business logic;Data~Reads and writes storage
T|Main components|Component|Job|Technology/Web app|Shows the screens|React/API|Handles requests|Node/Queue|Smooths traffic spikes|Message broker/Database|Stores records|PostgreSQL/Cache|Speeds up reads|Redis
T|What can fail|Failure|Effect|Our answer/Database down|No writes|Replica takes over in 60 s/Cache down|Slower pages|Fall back to the database/Queue backlog|Late emails|Alert at 1,000 waiting jobs/Bad deploy|Errors for users|Roll back in 10 minutes
K|A decision record|docs/adr-012.md§ADR-012: Put a queue between API and workers¶Status: Accepted¶Context: Traffic spikes overload the workers.¶Decision: Add a message queue in front of them.¶Consequences: Smoother load, one more system to run.§Write down why, not only what;Store it in the repository;Link it from the design doc
S|Service level targets|99.9%~Uptime goal;200 ms~p95 response;15 min~Max data loss
C|Trade-offs|Chosen=Simple services;Managed database;Cache for hot data||Rejected=One giant program;Self-hosted database;No cache at all
B|Risks and next steps|The database is a single point of failure today;Add a read replica next quarter;Load test before every big launch;Give every service one named owner
#Git and pull requests|Coding & Tech|Git and Pull Request Workflow|How our team branches, commits, reviews and undoes mistakes|Team workflow|w
P|The workflow|Branch~One branch per task;Commit~Small, clear steps;Push~Open a pull request;Merge~Merge after review
M|Your daily commands|terminal§$ git switch main && git pull¶$ git switch -c feat/csv-export¶$ git add src/export.py tests/test_export.py¶$ git commit -m "feat(export): add CSV download"¶$ git push -u origin feat/csv-export§Pull before you branch;Add named files, not everything
K|Commit message format|Conventional Commits§feat(orders): add CSV export¶fix(auth): reject expired tokens¶docs(readme): add install steps¶refactor(db): remove unused helper¶test(cart): cover empty cart§Type, scope, short summary;Under 72 characters;Explain why in the body
T|Common commands|Command|What it does|When to use/git status|Shows changed files|Before every commit/git diff|Shows exact changes|Before you add/git log --oneline|Shows recent history|To find a commit/git stash|Parks unfinished work|Before switching tasks
C|Good commits and bad commits|Good=One idea per commit;Clear short message;Tests pass||Bad=Many ideas in one;Message says fix stuff;Broken build
M|Undo a mistake safely|terminal§$ git restore src/app.py¶$ git revert a1b2c3d¶$ git reflog¶a1b2c3d HEAD@{0}: commit: feat(export)¶$ git switch -c rescue HEAD@{2}§restore drops local edits;revert undoes a merged change;reflog finds lost work
B|Pull request checklist|Describe what and why in two lines;Link the task or issue;Keep it under 400 lines;Ask one person to review;Answer every comment
S|Team targets|1 day~Review time;400~Max lines per pull request;0~Broken main builds
#Data structures lesson|Coding & Tech|Data Structures: Choosing the Right One|Arrays, stacks, queues and maps, with code and speed|CS lesson|w
B|Why the choice matters|The right structure keeps code simple and fast;The wrong one makes it slow and messy;Every structure has a cost;Choose by how you use the data
T|Structures compared|Structure|Best at|Weak at/Array or list|Lookup by position|Insert in the middle/Linked list|Insert and remove|Lookup by position/Stack|Undo and backtracking|Random access/Queue|Fair order of work|Random access/Hash map|Lookup by key|Sorted order
K|Three you will use every week|structures.py§stack = []¶stack.append("a")        # push¶stack.pop()                # last in, first out¶from collections import deque¶queue = deque(["job1", "job2"])¶queue.popleft()            # first in, first out¶counts = {}¶counts["ai"] = counts.get("ai", 0) + 1§list as a stack;deque as a queue;dict counts things fast
P|Pick in four questions|Access~By position or by key;Order~Does order matter;Change~Many inserts and removals;Size~How much data
C|Stack and queue|Stack=Last in, first out;Undo buttons;Browser back;Checking brackets||Queue=First in, first out;Print jobs;Support tickets;Task workers
S|Speed at a glance|O(1)~Map lookup;O(n)~Scan a list;O(log n)~Search sorted data
M|Try it yourself|terminal§$ python¶>>> from collections import Counter¶>>> Counter("banana").most_common(2)¶[('a', 3), ('n', 2)]§Count letters in one line;Compare with a loop and a dict
B|Practice problems|Check that brackets match using a stack;Simulate a ticket line with a queue;Count the words in a file with a map;Explain your choice out loud
#CI/CD pipeline|Coding & Tech|CI/CD Pipeline Proposal|Test and ship every change automatically and safely|CI/CD|w
B|Why automate|Manual releases take half a day;Bugs reach users because tests are skipped;Only two people know the release steps;Goal: every merge can ship
P|Pipeline stages|Commit~Push to a branch;Build~Compile and package;Test~Unit and integration tests;Deploy~Staging, then production
K|The pipeline as code|.github/workflows/ci.yml§name: ci¶on: [push, pull_request]¶jobs:¶  test:¶    runs-on: ubuntu-latest¶    steps:¶      - uses: actions/checkout@v4¶      - run: npm ci¶      - run: npm test§Runs on every push and pull request;Fails the check if a test fails;Under 60 lines for the full pipeline
T|Quality gates|Gate|Rule|Blocks release/Unit tests|All pass|Yes/Coverage|At least 80 percent|Yes/Security scan|No high risks|Yes/Lint|No new warnings|No
M|A run in the terminal|terminal§$ git push origin feat/search¶remote: ci started (run 4821)¶build ....... ok (41 s)¶tests ....... ok (2 min 10 s)¶deploy staging ... ok¶Awaiting approval for production§Same steps every time;A human approves production
C|Good and bad pipelines|Good=Under 10 minutes;Same result every run;Secrets in a vault||Bad=Flaky tests people ignore;Passwords in the code;Manual steps in the middle
S|Targets|10 min~Max pipeline time;Daily~Deploys to production;<1 hr~Time to restore
B|Rollout plan|Week 1: build and test on every push;Week 2: automatic staging deploy;Week 3: production with approval;Week 4: review the numbers and improve
#Testing strategy|Coding & Tech|Testing Strategy|What we test, how, and how we keep tests trustworthy|Testing|w
S|The test pyramid|70%~Unit tests;20%~Integration tests;10%~End to end tests
B|What we protect|Money and payments;Sign in and permissions;Data that users cannot recreate;Anything that broke before
K|A good unit test|test_cart.py§def test_total_with_discount():¶    cart = Cart()¶    cart.add("book", price=20, qty=2)¶    cart.apply_code("SAVE10")¶    assert cart.total() == 36¶¶def test_empty_cart_is_zero():¶    assert Cart().total() == 0§One behavior per test;Name says what is checked;Cover the empty case
T|Test types|Type|Checks|Speed/Unit|One function|Milliseconds/Integration|Parts working together|Seconds/End to end|A full user journey|Minutes/Load|Behavior under traffic|Scheduled
M|Run the suite|terminal§$ pytest --cov=shop -q¶..........................  26 passed in 3.1s¶Name        Stmts   Miss  Cover¶shop/cart.py     64      6    91%¶TOTAL          410     52    87%§Read the coverage gaps;Add tests for missing lines that matter
C|What to test and what to skip|Test=Business rules;Edge cases and errors;Bugs we already fixed||Skip=Getters and setters;Framework code;Exact wording of messages
P|When a test fails|Read~Read the failure message;Repeat~Run only that test;Find~Bug in code or in test;Fix~Fix it, then run everything
B|Rules for trusted tests|A flaky test is fixed or removed within a week;Tests never depend on each other;Every bug fix comes with a test;The suite runs in under 10 minutes
#Database migration plan|Coding & Tech|Database Migration Plan|Change the schema with no downtime and a way back|Migration|w
B|What is changing|Split full_name into first_name and last_name;Table has 8 million rows;Site must stay online;Rollback must take under 10 minutes
P|Expand, migrate, contract|Expand~Add new columns, keep the old;Write~App writes to both;Backfill~Copy old data in batches;Contract~Remove the old column
K|The migration|20260930_split_name.sql§ALTER TABLE users ADD COLUMN first_name TEXT;¶ALTER TABLE users ADD COLUMN last_name TEXT;¶CREATE INDEX CONCURRENTLY idx_users_last¶  ON users (last_name);¶UPDATE users SET first_name = split_part(full_name, ' ', 1)¶  WHERE id BETWEEN 1 AND 50000;§Add columns first, nullable;Index without locking the table;Backfill in batches
M|Run and verify|terminal§$ alembic upgrade head¶Running upgrade 8f2a -> 91cd, split name¶$ psql -c "SELECT count(*) FROM users WHERE first_name IS NULL"¶ count¶-------¶ 0§Check counts after each batch;Keep the old column for one release
T|Risks|Risk|Chance|Answer/Long lock on the table|Medium|Use CONCURRENTLY, off-peak/Backfill slows the site|Medium|Small batches with pauses/Bad data in names|High|Log and review odd rows/App reads old column|Low|Feature flag for the new code
S|Migration numbers|8M~Rows to move;50K~Rows per batch;~3 hrs~Total backfill
C|Before and after|Before=One full_name column;Hard to sort by last name;Messy search||After=first_name and last_name;Fast sorted lists;Clean search
B|Rollback plan|Turn off the flag to read the old column again;Stop the backfill job;Keep a backup taken before the run;Drop the new columns only after one calm week
#Release and rollback plan|Coding & Tech|Release and Rollback Plan|Ship carefully, watch the numbers, and be ready to undo|Release plan|w
T|Release checklist|Item|Owner|Status/All tests green|Ana|Done/Release notes written|Ben|Done/Database backup taken|Chen|Done/On-call person named|Dee|Pending/Rollback tested|Ana|Pending
P|Staged rollout|Team~Internal users only;5%~Watch for one hour;25%~Watch for a day;100%~Everyone
K|Feature flag|checkout.js§if (flags.isOn("new-checkout", user.id)) {¶  return renderNewCheckout(cart);¶}¶return renderOldCheckout(cart);§Turn a feature off without a deploy;Roll out to a percent of users;Delete the flag after release
M|Deploy and roll back|terminal§$ ./deploy.sh production v2.14.0¶deploying v2.14.0 ... ok¶$ ./health.sh¶errors 0.3%   p95 240 ms¶$ ./deploy.sh production v2.13.2   # rollback¶deploying v2.13.2 ... ok§Know the rollback command by heart;Practice it before release day
S|Watch these numbers|<1%~Error rate;<300 ms~p95 response;0~Failed payments
C|Go or no go|Go if=Errors stay under 1 percent;Payments work;Support has no new spike||Roll back if=Errors above 2 percent;Payments fail;Data looks wrong
B|Who to tell and when|Support: one hour before release;Sales: release notes on release day;Status page: only if users are affected;Engineering channel: every step
#Developer onboarding|Coding & Tech|Developer Onboarding: Your First Week|Set up, ship a small change, and know who to ask|Onboarding|w
P|Your first week|Day 1~Accounts and laptop setup;Day 2~Run the app locally;Day 3~Read code and docs;Day 5~Ship a small change
M|Set up your machine|terminal§$ git clone git@github.com:team/app.git¶$ cd app && ./scripts/setup.sh¶$ npm test¶Tests: 128 passed¶$ npm run dev¶Ready on http://localhost:3000§If setup fails, ask in the dev channel;Fix the docs when you find a gap
T|Access checklist|Access|Owner|Done/Code repository|Team lead|Yes/Chat and email groups|IT|Yes/Staging environment|DevOps|No/Error monitoring|DevOps|No/Password manager|IT|Yes
B|Your first task|Pick an issue labeled good first issue;Write a short plan and share it;Open a pull request by day 5;Ask for review from your buddy
K|How we name branches|Team convention§feat/csv-export¶fix/login-timeout¶docs/update-readme¶chore/upgrade-node¶Format: type/short-name§One task per branch;Lowercase with dashes;Link the issue in the pull request
C|Team norms|We do=Ask questions early;Review pull requests within a day;Write things down||We avoid=Working alone for days;Big surprise changes;Blaming people
T|Who to ask|Topic|Person|Channel/Code and reviews|Your buddy|#dev-help/Deploys|DevOps on call|#releases/Product questions|Product manager|#product/Access problems|IT|#it-support
B|Thirty day goals|Ship three small changes;Review five pull requests;Be on call as a shadow once;Suggest one improvement to these docs
#Birthday party plan|Events & Personal|Birthday Party Plan|Guests, schedule, food and budget|Party plan|e
S|Party at a glance|25~Guests;3 hrs~Length;$400~Budget
P|Party schedule|2:00~Guests arrive;2:30~Games;3:30~Cake and food;4:30~Music and goodbyes
C|Food and drink|Menu=Pizza and salad;Fruit plates;Birthday cake||Drinks=Juice and water;Coffee for adults;Ice and cups
B|Games and activities|Treasure hunt in the garden;Musical chairs;Photo booth with props;Karaoke to finish
B|Decorations|Balloons in three colors;Paper banner with the name;Table centerpieces;Fairy lights
#Trip itinerary|Events & Personal|Trip Itinerary: Your Destination|Days, places, bookings and budget|Travel plan|e
S|Trip summary|7~Days;3~Cities;$2,400~Budget
T|Bookings|Item|Date|Confirmation/Flights|Add date|Add code/Hotel|Add date|Add code/Train|Add date|Add code/Tours|Add date|Add code
P|Day plan|Day 1~Arrive and rest;Day 2~Old town walk;Day 3~Museum and food tour;Day 4~Day trip
B|Packing list|Passport and tickets;Phone charger and adapter;Comfortable shoes;Light rain jacket;Copies of key documents
C|Budget split|Big costs=Flights $700;Hotels $900;Trains $200||Daily costs=Food $60;Sights $30;Local travel $15
#Family reunion|Events & Personal|Family Reunion Plan|A day together for every generation|Family reunion|e
S|Reunion facts|60~Guests;1 day~Length;$1,200~Budget
P|Day schedule|11:00~Arrival and welcome;12:30~Shared lunch;3:00~Games and photos;6:00~Goodbyes
C|Food plan|Main=Barbecue;Salads to share;Cake||Bring=Each family brings a dish;Drinks by the hosts;Plates and cups
B|Activities|Family photo of everyone;Photo wall of old pictures;Games for all ages;Storytelling circle
B|Who does what|Hosts: place and tables;Cousins: games;Aunts: food planning;Uncles: grill and drinks`;
const F=s=>s.split('\n');
let d=-1;const ds=[];
SPEC.split('\n#').forEach(blk=>{const ls=blk.replace(/^#/,'').split('\n'),h=ls.shift().split('|');ds.push({n:h[0],sg:h[1],tt:h[2],sub:h[3],eb:h[4],fw:h[5],sl:ls.filter(Boolean)})});
const parse=(l,eb)=>{const i=l.indexOf('|'),j=l.indexOf('|',i+1);return {t:l.slice(0,i),title:l.slice(i+1,j),sn:NT[l[0]],html:L[l[0]](eb,l.slice(i+1,j),l.slice(j+1))}};
const fwp=(fam,sub,eb)=>FW[fam].split('\n').map(l=>{let pos='m';if(l[0]=='@'){pos=l[1];l=l.slice(3)}const x=parse(l.split('{sub}').join(sub).split('{eb}').join(eb.toLowerCase()),eb);x.pos=pos;return x});
const mk=(k,n,h,sn)=>{T[k]={n,c:'Complete sets',h,...(sn?{sn}:{})};return k};
ds.forEach((D,di)=>{const by='Your name · Role · date',eb=D.eb,nm=D.n[0].toUpperCase()+D.n.slice(1);
 const top=D.sl.map(l=>parse(l,eb)),fw=fwp(D.fw,D.sub,eb),ea=fw.filter(x=>x.pos=='a'),mid=fw.filter(x=>x.pos=='m'),la=fw.filter(x=>x.pos=='z');
 const cover=`<div class="s"><span class="orb" style="width:340px;height:340px;right:-90px;top:-100px"></span><p${ce} style="${EB}">${E(eb)}</p><h1${ce} style="font-size:46px;max-width:560px;margin:0 0 14px">${E(D.tt)}</h1><p${ce} style="font-size:20px;max-width:520px;opacity:.9">${E(D.sub)}</p><i class="bar"></i><p${ce} style="font-size:17px;margin-top:22px;opacity:.75">${E(by)}</p></div>`;
 const ag=ea.map(x=>x.title).concat(top.map(x=>x.title),['Decision and next steps']);
 const agenda=wrap(hd('Agenda','What we will cover')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">'+ag.map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:8px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x)}</span></div>`).join('')+'</div>');
 const end=`<div class="s center"><span class="orb" style="width:240px;height:240px;left:-70px;bottom:-80px"></span><h1${ce} style="font-size:66px">Thank you</h1><p${ce} style="font-size:22px">Questions? Your name · email · phone</p><i class="bar"></i></div>`;
 const q=x=>[x.title,x.html,x.sn],all=[['Cover',cover,'Say who you are and the one-sentence purpose. Tell the audience how long you will speak.'],['Agenda',agenda,'Preview the path in ten seconds. Say when questions are welcome.'],...ea.map(q),...top.slice(0,3).map(q),...mid.slice(0,1).map(q),...top.slice(3).map(q),...mid.slice(1).map(q),...la.map(q),['Thank you',end,'Repeat the one thing you want remembered, thank the audience and invite questions.']];
 const ks=all.map(([t,h,sn],i)=>mk('nx'+di+'_'+i,nm+' · '+t,h,sn));
 T['nxd'+di]={n:nm+' · Complete real-life deck · '+ks.length+' slides',c:'Real-life sets',deck:ks,by,tt:D.tt,nm:'your name',pa:'Your name and role, for example Sam Lee · Sales Director',pb:'Your presentation title',sg:[D.sg],h:cover}});
/* older sets get the same text-heavy writing slides: two after the agenda, two before the closing slide */
Object.keys(T).filter(k=>T[k].deck&&!/^nxd/.test(k)&&T[k].deck.length>3).forEach((k,n)=>{const t=T[k],g=t.sg||[],fam=g.includes('School Projects')?'p':g.includes('Events & Personal')&&!g.some(x=>x!='Events & Personal')?'e':'w',lead=(t.tt||t.n.split(' · ')[0]).replace(/[.!?]+$/,''),eb=(t.n.split(' · ')[0]);
 const f=fwp(fam,lead,eb).filter(x=>x.pos!='m'),a=f.filter(x=>x.pos=='a').map((x,i)=>mk('nh'+n+'a'+i,t.n.split(' · ')[0]+' · '+x.title,x.html,x.sn)),z=f.filter(x=>x.pos=='z').map((x,i)=>mk('nh'+n+'z'+i,t.n.split(' · ')[0]+' · '+x.title,x.html,x.sn)),d=t.deck.slice();
 d.splice(Math.max(d.length-1,2),0,...z);d.splice(2,0,...a);
 try{const ak=t.deck[1],h0=String((()=>{window.__peek=true;try{return T[ak].h}finally{window.__peek=false}})());if(/agenda/i.test(h0)){const dom=new DOMParser().parseFromString(h0,'text/html'),it=[...dom.querySelectorAll('span[contenteditable],li')].map(e=>e.textContent.trim()).filter(Boolean);
  if(it.length>=3&&it.length<=10){const ag=f.filter(x=>x.pos=='a').map(x=>x.title).concat(it,f.filter(x=>x.pos=='z').map(x=>x.title));
   d[1]=mk('nha'+n,t.n.split(' · ')[0]+' · Agenda',wrap(hd('Agenda','What we will cover')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">'+ag.map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:8px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x)}</span></div>`).join('')+'</div>'),'Preview the path in ten seconds. Say when questions are welcome.')}}}catch(_){}t.deck=d;t.n=t.n.replace(/\d+ slides/,d.length+' slides')});
buildGrid();
}catch(err){console.error('New sets failed to load',err)}})();
;
/* JS#036 (L7251-7389) */
/* ===== 10 more real-life sets (Operations, Product, Home & Money, Study & Career, Community): each slide is topic-specific and editable ===== */
(()=>{try{
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),ce=' contenteditable="true"';
const EB='font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase';
const hd=(a,t)=>`<p${ce} style="${EB}">${E(a)}</p><h2${ce} style="font-size:31px;line-height:1.15;margin:0 0 12px">${E(t)}</h2><i class="bar" style="width:60px;height:5px;margin:0 0 18px"></i>`;
const wr=b=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px">${b}</div>`;
const li=a=>a.split(';').map(x=>`<li${ce} style="font-size:19px;margin:0 0 7px">${E(x.trim())}</li>`).join('');
const PP=x=>`<p${ce} style="font-size:19px;line-height:1.5;margin:0 0 12px">${E(x.trim())}</p>`;
const L={
B:(a,t,d)=>wr(hd(a,t)+d.split(';').map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:9px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 22px Georgia,serif;width:36px;flex:none">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x.trim())}</span></div>`).join('')),
S:(a,t,d)=>{const r=d.split(';');return wr(hd(a,t)+`<div class="cols" style="grid-template-columns:repeat(${r.length},1fr);gap:22px">`+r.map(x=>{const[v,l]=x.split('~');return `<div class="card"><div class="big"${ce} style="font-size:52px">${E(v)}</div><p${ce} style="font-size:19px">${E(l)}</p></div>`}).join('')+'</div>')},
T:(a,t,d)=>{const r=d.split('/').map(x=>x.split('|'));return wr(hd(a,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+'</table>')},
C:(a,t,d)=>wr(hd(a,t)+'<div class="cols">'+d.split('||').map((x,i)=>{const[h,it]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3><ul${ce}>${li(it)}</ul></div>`}).join('')+'</div>'),
P:(a,t,d)=>wr(hd(a,t)+'<div class="tl">'+d.split(';').map(x=>{const[b,p]=x.split('~');return `<div><b${ce}>${E(b)}</b><p${ce} style="font-size:18px">${E(p)}</p></div>`}).join('')+'</div>'),
Q:(a,t,d)=>{const[q,w]=d.split('~');return `<div class="s"><div class="q" style="font-size:38px"><span${ce}>${E(q)}</span></div><p${ce} style="margin-top:22px;color:var(--ac);font-size:20px">${E(w)}</p></div>`},
N:(a,t,d)=>wr(hd(a,t)+'<div class="cols" style="gap:28px">'+d.split('||').map((x,i)=>{const[h,p]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3>${PP(p)}</div>`}).join('')+'</div>'),
K:(a,t,d)=>wr(hd(a,t)+`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 28px">${d.split(';').map(x=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:12px 16px;border-radius:12px;background:var(--cd)"><span style="width:26px;height:26px;border:3px solid var(--ac);border-radius:7px;flex:none"></span><span${ce}>${E(x.trim())}</span></div>`).join('')}</div>`)};
const NT={B:'Give each point one sentence, then pause. Add a real example for the point that matters most.',S:'Say what each number means in plain words, then say why it matters to this audience.',T:'Do not read the table. Point out the one row or figure that supports your message.',C:'Compare the two sides fairly. Pause after the second column and state your conclusion.',P:'Walk through the steps in order and name who is responsible for each one.',Q:'Read the quote slowly, then say in one sentence why it matters.',N:'Speak to each card in turn for about a minute. Give one example for each.',K:'Tick each item aloud as you go. Assign an owner and a date to any item that is not done yet.'};

L.G=(a,t,d)=>{const r=d.split(';').map(x=>x.split('~')),m=Math.max(...r.map(x=>parseFloat(x[1])||0),1);return wr(hd(a,t)+`<div style="display:flex;align-items:flex-end;gap:26px;height:290px;padding:0 10px;border-bottom:3px solid var(--cd)">${r.map((x,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><b${ce} style="font-size:20px;margin-bottom:6px">${E(x[1])}</b><div style="width:100%;height:${Math.max(6,Math.round((parseFloat(x[1])||0)/m*230))}px;border-radius:10px 10px 0 0;background:linear-gradient(${i%2?'var(--ac2),var(--ac)':'var(--ac),var(--ac2)'})"></div></div>`).join('')}</div><div style="display:flex;gap:26px;padding:8px 10px 0">${r.map(x=>`<span${ce} style="flex:1;text-align:center;font-size:17px">${E(x[0])}</span>`).join('')}</div>`)};
L.H=(a,t,d)=>wr(hd(a,t)+d.split(';').map(x=>{const[l,v]=x.split('~');return `<div style="display:flex;align-items:center;gap:16px;margin-bottom:10px"><span${ce} style="width:230px;font-size:20px;font-weight:600">${E(l)}</span><div class="pg" style="flex:1;margin:0;height:22px"><i style="width:${Math.min(100,parseFloat(v)||0)}%"></i></div><b${ce} style="width:70px;font-size:20px;color:var(--ac);text-align:right">${E(v)}</b></div>`}).join(''));
L.I=(a,t,d)=>{const r=d.split(';');return wr(hd(a,t)+`<div style="display:grid;grid-template-columns:repeat(${r.length>3?2:r.length},1fr);gap:16px">${r.map(x=>{const[i,h,p]=x.split('~');const big=r.length<=3;return `<div class="card" style="display:flex;flex-direction:${big?'column':'row'};gap:${big?14:16}px;align-items:flex-start;${big?'min-height:270px;padding:26px 22px':''}"><span style="width:${big?76:56}px;height:${big?76:56}px;flex:none;border-radius:16px;background:linear-gradient(135deg,var(--ac),var(--ac2));display:flex;align-items:center;justify-content:center;font-size:${big?42:30}px">${i}</span><div><h3${ce} style="margin:0 0 6px;font-size:${big?25:21}px">${E(h)}</h3><p${ce} style="margin:0;font-size:${big?20:17}px;line-height:1.4">${E(p)}</p></div></div>`}).join('')}</div>`)};
const stc=v=>/done|on track|good|ready|yes|low|approved|green/i.test(v)?['#1f9d55','#fff']:/risk|medium|partly|pending|amber|due|waiting/i.test(v)?['#f2b01e','#222']:['#d64545','#fff'];
L.R=(a,t,d)=>{const r=d.split('/').map(x=>x.split('|'));return wr(hd(a,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>i==1?`<td><span${ce} style="display:inline-block;padding:4px 16px;border-radius:99px;font-weight:700;font-size:16px;background:${stc(c)[0]};color:${stc(c)[1]}">${E(c)}</span></td>`:`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+'</table>')};
NT.G='Point to the tallest and the shortest bar first, then say what changed and why.';NT.H='Read the biggest and smallest bar, then say which one you will act on first.';NT.I='Take one card at a time. Give a concrete example for each.';NT.R='Start with the red and amber rows. Say who owns each one and what unblocks it.';
const SPEC=`#Vendor selection|Operations & Quality|Vendor Selection: Payroll Provider|Comparing three options against the same criteria|Vendor review
S|What we need|3~Vendors shortlisted;120~Employees to pay;1 Jan~Go-live target
T|Scorecard|Criteria|Vendor A|Vendor B|Vendor C/Price per employee|$6|$8|$5/Ease of use|4 of 5|5 of 5|3 of 5/Support|Email only|Phone and chat|Email only/Integrations|6|12|4/Total score|71|86|58
C|Strengths and gaps|Vendor B=Best support and reporting;Connects to our HR tool;Costs $2 more per person||Vendor A=Lowest risk of hidden fees;Fewer features;Slower to reply
B|Questions we asked every vendor|What is the total yearly cost including setup?;How is our data stored and who can see it?;How fast do you reply to urgent issues?;Can we leave with our data after one year?;Can we speak to two similar customers?
P|Rollout|Week 1~Sign contract;Weeks 2–3~Move employee data;Week 4~Run a test payroll;Week 5~Go live with support
H|Score by criteria (Vendor B)|Price~72;Ease of use~90;Support~95;Integrations~88;Security~84
R|Contract checks|Item|Status|Owner/Price locked for 3 years|Done|Finance/Data protection terms|At risk|Legal/Exit clause|Pending|Legal/Reference calls|Done|Operations
K|Before we sign|Read the exit and renewal terms;Check two references;Confirm data protection terms;Agree the price for three years;Name one owner on our side
N|Recommendation|We recommend=Vendor B. It scores highest overall, answers by phone, and connects to the tools we already use.||Next step=Approve the contract at this meeting so we can finish the test payroll before year end.
#Support quarterly review|Operations & Quality|Customer Support Review: Q3|Volume, speed, satisfaction and what we fix next|Support review
S|Quarter in numbers|4,120~Tickets handled;92%~Customer satisfaction;3.1 hrs~Average first reply
T|Tickets by topic|Topic|Tickets|Change/Login problems|980|+12%/Billing questions|760|-8%/How-to help|1,240|+5%/Bug reports|520|-15%/Other|620|+2%
C|Wins and problems|Wins=First reply time down from 5.4 hours;New help articles cut how-to tickets;Two agents trained on billing||Problems=Login tickets rose after the update;Weekend queue is too long;Refund cases take 6 days
B|What customers said|Fast and friendly replies;Wish I could find answers myself;Refunds take too long;Please add live chat;Thank you for fixing it the same day
P|Fix plan|Now~Add a login help banner;Month 1~Hire one weekend agent;Month 2~Set a 2-day refund target;Month 3~Review results
G|First reply time (hours) by month|Jul~4.8;Aug~3.6;Sep~3.1
I|Where we will invest|🧭~Self-service help~Rewrite the top 10 help articles;💬~Live chat~Pilot chat for billing questions;🎓~Agent training~Two hours a month on refunds
K|Team checklist|Review the ten longest tickets;Update the five most-viewed help articles;Agree the weekend rota;Share results with the product team;Book the next review
N|Asks and risks|What we need=One weekend hire and time from the product team to fix the login flow before the next release.||Risk=If login problems continue, first reply time may rise again and satisfaction could fall below 90%.
#Feature proposal|Product & Design|Feature Proposal: Task Reminders|Why we should build it and how we will know it works|Feature proposal
S|Why this feature|38%~Users who miss deadlines;1,900~Requests last year;3 weeks~Estimated build time
C|Problem and idea|Problem=Users forget tasks due tomorrow;They leave the app and do not return;Support gets repeated requests||Idea=Send one reminder the evening before;Let users pick the time;Keep messages short and calm
P|How it works|Set~User picks a due date;Remind~App sends a message at 6 pm;Act~User taps to open the task;Done~Reminder stops when complete
T|Options considered|Option|Effort|Impact/Email reminder|Low|Medium/Push notification|Medium|High/Calendar sync|High|Medium/Do nothing|None|Low
B|Success measures|Reminder opt-in above 40%;Missed deadlines down by a quarter;Weekly returning users up 8%;No rise in unsubscribes;Fewer than 20 complaints a month
G|Missed deadlines per 100 users|Jan~38;Feb~36;Mar~37;Trial goal~28
R|Delivery status|Item|Status|Owner/User story|Done|Product/Two screens|On track|Design/Message limits|At risk|Engineering/Trial setup|Pending|Data
K|Before we build|Write the user story;Design two screens;Test with five users;Check message limits;Plan a trial with 10% of users
N|Risks and answers|If users find it noisy=Give one clear setting to turn reminders off or reduce them. Track opt-outs in the first two weeks.||If delivery fails=Log every send, retry once and alert the team when failures pass 2%.
#Usability test readout|Product & Design|Usability Test Readout: Checkout Flow|What six people showed us and what we change|Usability test
S|Test at a glance|6~People tested;4 of 6~Finished checkout;2m 40s~Average time to pay
T|Task results|Task|Success|Main issue/Find a product|6 of 6|None/Add to cart|6 of 6|None/Enter promo code|2 of 6|Box hard to find/Enter address|4 of 6|Too many fields/Pay|4 of 6|Unclear error text
C|What people said|Liked=Clear product photos;Easy filters;Price shown early||Struggled=Hidden promo code box;Long address form;Error message unclear
Q|One user said|I was not sure if my payment had gone through.~Participant 4, payment step
B|Findings ranked|Promo code box is hard to find;Address form has too many fields;Error text does not say how to fix it;Progress bar is missing;Guest checkout is not obvious
P|Fixes|This week~Rename and move the promo box;Next week~Cut address form to six fields;Week 3~Rewrite error messages;Week 4~Retest with five new people
H|Task success rate|Find a product~100;Add to cart~100;Promo code~33;Address~67;Pay~67
I|Design principles for the fix|👀~Make it visible~Put key actions where people already look;✂️~Ask for less~Remove every field we do not need;💬~Explain errors~Say what went wrong and how to fix it
K|Next steps|Share clips with design and support;Log each finding as a task;Choose an owner for each fix;Set the retest date;Report checkout completion weekly
#Kitchen renovation|Home, Money & Life|Kitchen Renovation Plan|Budget, timeline and decisions for an 8-week project|Home project
S|Project snapshot|₹6.5L~Total budget;8 weeks~Expected duration;₹65,000~Reserve for surprises
T|Budget|Item|Budget|Quote status/Cabinets|₹2,10,000|Two quotes/Countertop|₹85,000|Choice due/Plumbing and electrical|₹1,10,000|Fixed price/Tiles and paint|₹90,000|Quote pending/Appliances|₹1,40,000|Festive sale
P|Timeline|Weeks 1–2~Plan and order materials;Weeks 3–4~Strip out and rewire;Weeks 5–7~Install and finish;Week 8~Clean and inspect
C|Hire or do it ourselves|Hire=Plumbing and electrical;Tiling and countertop;Gas connection||Do ourselves=Painting;Removing old cabinets;Fitting handles and shelves
B|Decisions to make|Keep the layout or move the sink;Cabinet finish and colour;Countertop material;Where to cook for eight weeks;Who lets workers in each day
G|Budget by area (₹ thousand)|Cabinets~210;Counter~85;Plumbing~110;Tiles~90;Appliances~140
R|Order tracker|Item|Status|Delivery/Cabinets|On track|Week 2/Countertop|Pending|Choice due/Tiles|At risk|Backorder/Appliances|Done|In store
K|Before work starts|Get written quotes from three contractors;Agree payment in stages;Check building society rules;Order long-wait items first;Set up a temporary kitchen
N|What can go wrong|Delays=Materials can arrive late. Order early and keep a two-week buffer before any event at home.||Cost creep=Small changes add up. Agree every change in writing and check the reserve each Friday.
#Money plan|Home, Money & Life|My 12-Month Money Plan|From spending less to saving with a purpose|Money plan
S|Where I start|₹52,000~Monthly income;₹38,500~Monthly spending;₹13,500~Left to save
T|Monthly budget|Category|Now|Target/Rent and bills|₹18,000|₹18,000/Food|₹9,000|₹8,000/Travel|₹3,500|₹3,000/Fun and shopping|₹8,000|₹3,500/Savings|₹13,500|₹19,500
P|Goals by date|Month 3~One month of expenses saved;Month 6~Three-month emergency fund;Month 9~Clear the credit card;Month 12~Start a monthly investment
C|Rules that help|Do=Pay yourself first on payday;Use one account for bills;Review spending every Sunday||Avoid=Buying on impulse late at night;Paying only the minimum on cards;Leaving savings idle for years
B|Where the savings go|Emergency fund: ₹9,000 a month;Card payoff: ₹6,000 a month;Courses and learning: ₹2,000 a month;Fun money left over: ₹2,500 a month
H|Progress toward goals|Emergency fund~35%;Card payoff~60%;Learning fund~20%;Investment start~10%
G|Savings per month (₹ thousand)|Now~13.5;Month 3~16;Month 6~18;Month 12~19.5
K|Monthly check|Check the bank balance;Compare spending with the plan;Move savings on payday;Pay every bill on time;Note one lesson for next month
N|Staying on track|If I overspend=Look at the category, not the total. Cut it next month and do not skip the savings transfer.||Reward=Keep a small fun budget. A plan I can enjoy is a plan I will follow.
#Exam preparation|Study & Career|Exam Preparation Plan: 12 Weeks|Subjects, mock tests and a weekly routine|Study plan
S|Where I stand|12 weeks~Until the exam;360~Study hours planned;62%~Average mock score
T|Subjects|Subject|Strength|Hours a week/Core subject A|Strong|6/Core subject B|Medium|8/Mathematics|Weak|9/General aptitude|Medium|3/Revision|Mixed|4
P|Phases|Weeks 1–4~Learn weak topics;Weeks 5–8~Practice questions;Weeks 9–11~Full mock tests;Week 12~Light revision and rest
C|Study methods|Works well=Solve past papers against the clock;Keep a mistake notebook;Revise every Sunday||Wastes time=Only watching videos;Starting new books late;Skipping sleep before mocks
T|Mock test log|Test|Score|Main mistake/Mock 1|58%|Careless errors/Mock 2|62%|Ran out of time/Mock 3|66%|Weak topic B/Mock 4|Target 72%|Add result
B|Weekly routine|Morning: two hours on hard topics;Afternoon: practice problems;Evening: revise and fix mistakes;Saturday: full mock test;Sunday: review and plan the week
G|Mock test scores (%)|Mock 1~58;Mock 2~62;Mock 3~66;Target~72
H|Syllabus covered|Core A~85%;Core B~70%;Mathematics~55%;Aptitude~75%;Revision~30%
K|Exam week|Print admit card and ID;Visit the exam centre;Pack pens, water and snacks;Sleep early two nights before;Skim only formula sheets
#Internship report|Study & Career|Internship Report: Summer Placement|What I built, what I learned and what comes next|Internship report
S|Internship in numbers|10 weeks~Duration;3~Projects;18~People I worked with
C|About the company|Company=Mid-size logistics software firm;About 300 people in two offices;Team of 8 on route planning||My role=Data intern in the analytics team;Weekly check-in with my supervisor;Tools: Python, SQL and a dashboard tool
P|What I did|Weeks 1–2~Learned tools and codebase;Weeks 3–5~Built the report dashboard;Weeks 6–8~Fixed data errors;Weeks 9–10~Presented results
T|Project outcomes|Project|Result|Impact/Dashboard|Live for 40 users|Saves 3 hours a week/Data cleaning|2,300 bad rows removed|Errors down 60%/Route report|Prototype finished|Used in one pilot
B|Skills gained|Reading and improving existing code;Writing clear weekly updates;Asking for help early;Presenting to non-technical people;Planning work in small steps
Q|Feedback|I gave feedback after every task so I always knew what to fix next.~Supervisor comment
I|Skills I built|💻~Technical~Python, SQL and dashboards on real data;🗣~Communication~Weekly updates and a final presentation;🤝~Teamwork~Working with people in five roles
H|Time spent by activity|Building~45%;Learning tools~20%;Meetings~15%;Testing~12%;Presenting~8%
K|Wrap-up|Save code and notes in the shared folder;Return laptop and badge;Thank my supervisor and team;Ask for a reference letter;Add the work to my CV and portfolio
#Health camp|Community & Public|Village Health Camp Plan|One day of check-ups, advice and referrals|Health camp
S|Camp plan|300~People expected;1 day~Duration;12~Volunteers and staff
T|Stations|Station|Staff|What happens/Registration|2 volunteers|Record name and age/Vitals|2 nurses|Blood pressure and weight/Doctor check|2 doctors|Short consultation/Eye and dental|2 specialists|Screening/Advice desk|2 volunteers|Diet and hygiene tips
P|Day plan|8:00~Set up tents and tables;9:00~Doors open and register;13:00~Doors close;15:00~Pack up and debrief
C|Supplies and permission|Bring=Chairs and shade tents;Water and first-aid kit;Printed forms and pens||Arrange=Permission from the local office;A referral list of clinics;Transport for serious cases
B|Spreading the word|Announce at the village meeting;Put posters at the market and school;Ask local leaders to share;Send voice messages to community groups;Remind everyone two days before
G|People expected by hour|9 am~60;10 am~90;11 am~70;12 pm~50;1 pm~30
R|Readiness check|Item|Status|Owner/Permission letter|Done|Coordinator/Doctors confirmed|On track|Medical lead/Tents and chairs|At risk|Volunteers/Referral list|Pending|Nurse
K|Safety checklist|Consent form for every person;Privacy screen at each station;Clean water and hand-washing;Emergency plan and ambulance number;Bins for used items
N|After the camp|Follow up=Call people who need a second visit within a week and share clinic details.||Report=Count people served, findings and referrals, and share the results with the local office.
#Student council campaign|Community & Public|Student Council Campaign|Three ideas, a plan and a promise to listen|Campaign
S|Why vote for me|3~Big ideas;450~Students I asked;1 year~Term of office
C|What students told me|Top wishes=Longer library hours;Cleaner washrooms;More sports days||Also mentioned=Better canteen menu;A quiet study room;A clubs fair
P|My plan|Month 1~Survey every class;Month 2~Extend library hours;Month 3~Run the first sports day;Month 4~Report progress
T|Cost and help|Idea|Cost|Who helps/Library hours|Low|Librarian and teachers/Sports day|Medium|PE staff and clubs/Clean washrooms|Low|Admin office/Quiet room|None|Vice principal
B|Promises I will keep|Meet class reps every month;Post updates on the notice board;Ask before I decide big things;Share the budget openly;Hand over notes to the next council
Q|My message|A council works best when every student can find someone who listens.~Your name, candidate
H|What students want most (%)|Library hours~62%;Sports days~48%;Clean washrooms~44%;Canteen menu~31%;Quiet room~27%
I|How I will keep my promises|📅~Monthly meetings~Meet every class rep on the first Friday;📌~Public updates~Post progress on the notice board;🗳~Fair choices~Ask students before big decisions
K|Campaign week|Make five posters;Practise a one-minute speech;Meet every class rep;Ask teachers for support;On vote day remind friends`;
const ds=SPEC.split('\n#').map(b=>{const ls=b.replace(/^#/,'').split('\n'),h=ls.shift().split('|');return{n:h[0],sg:h[1],tt:h[2],sub:h[3],eb:h[4],sl:ls.filter(Boolean)}});
const parse=(l,eb)=>{const i=l.indexOf('|'),j=l.indexOf('|',i+1),t=l.slice(i+1,j);return{title:t,sn:NT[l[0]],html:L[l[0]](eb,t,l.slice(j+1))}};
const mk=(k,n,h,sn)=>{T[k]={n,c:'Complete sets',h,...(sn?{sn}:{})};return k};
ds.forEach((D,di)=>{const by='Your name · Role · date',eb=D.eb,nm=D.n[0].toUpperCase()+D.n.slice(1),sl=D.sl.map(l=>parse(l,eb));
 const IC=['🧾','🎧','💡','🧪','🏠','💰','📚','🧑‍💼','🩺','🗳'][di];const cover=`<div class="s"><span class="orb" style="width:340px;height:340px;right:-90px;top:-100px"></span><span style="position:absolute;right:70px;bottom:60px;font-size:150px;opacity:.9">${IC}</span><p${ce} style="${EB}">${E(eb)}</p><h1${ce} style="font-size:46px;max-width:560px;margin:0 0 14px">${E(D.tt)}</h1><p${ce} style="font-size:20px;max-width:520px;opacity:.9">${E(D.sub)}</p><i class="bar"></i><p${ce} style="font-size:17px;margin-top:22px;opacity:.75">${E(by)}</p></div>`;
 const agenda=wr(hd('Agenda','What we will cover')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">'+sl.map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:8px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x.title)}</span></div>`).join('')+'</div>');
 const end=`<div class="s center"><span class="orb" style="width:240px;height:240px;left:-70px;bottom:-80px"></span><h1${ce} style="font-size:66px">Thank you</h1><p${ce} style="font-size:22px">Questions? Your name · email · phone</p><i class="bar"></i></div>`;
 const all=[['Cover',cover,'Say who you are and the one-sentence purpose. Tell the audience how long you will speak.'],['Agenda',agenda,'Preview the path in ten seconds. Say when questions are welcome.'],...sl.map(x=>[x.title,x.html,x.sn]),['Thank you',end,'Repeat the one thing you want remembered, thank the audience and invite questions.']];
 const ks=all.map(([t,h,sn],i)=>mk('ny'+di+'_'+i,nm+' · '+t,h,sn));
 T['nyd'+di]={n:nm+' · Complete real-life deck · '+ks.length+' slides',c:'Real-life sets',deck:ks,by,tt:D.tt,nm:'your name',pa:'Your name and role, for example Sam Lee · Sales Director',pb:'Your presentation title',sg:[D.sg],h:cover}});
buildGrid();
}catch(err){console.error('More real-life sets failed to load',err)}})();
;
/* JS#037 (L7390-7552) */
/* ===== 8 more real-life sets (Small Business, Health & Care, Finance & Admin, Construction & Property, Home & Money, Policy & Compliance): each slide is topic-specific and editable ===== */
(()=>{try{
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),ce=' contenteditable="true"';
const EB='font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase';
const hd=(a,t)=>`<p${ce} style="${EB}">${E(a)}</p><h2${ce} style="font-size:31px;line-height:1.15;margin:0 0 12px">${E(t)}</h2><i class="bar" style="width:60px;height:5px;margin:0 0 18px"></i>`;
const wr=b=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px">${b}</div>`;
const li=a=>a.split(';').map(x=>`<li${ce} style="font-size:19px;margin:0 0 7px">${E(x.trim())}</li>`).join('');
const PP=x=>`<p${ce} style="font-size:19px;line-height:1.5;margin:0 0 12px">${E(x.trim())}</p>`;
const L={
B:(a,t,d)=>wr(hd(a,t)+d.split(';').map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:9px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 22px Georgia,serif;width:36px;flex:none">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x.trim())}</span></div>`).join('')),
S:(a,t,d)=>{const r=d.split(';');return wr(hd(a,t)+`<div class="cols" style="grid-template-columns:repeat(${r.length},1fr);gap:22px">`+r.map(x=>{const[v,l]=x.split('~');return `<div class="card"><div class="big"${ce} style="font-size:52px">${E(v)}</div><p${ce} style="font-size:19px">${E(l)}</p></div>`}).join('')+'</div>')},
T:(a,t,d)=>{const r=d.split('/').map(x=>x.split('|'));return wr(hd(a,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+'</table>')},
C:(a,t,d)=>wr(hd(a,t)+'<div class="cols">'+d.split('||').map((x,i)=>{const[h,it]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3><ul${ce}>${li(it)}</ul></div>`}).join('')+'</div>'),
P:(a,t,d)=>wr(hd(a,t)+'<div class="tl">'+d.split(';').map(x=>{const[b,p]=x.split('~');return `<div><b${ce}>${E(b)}</b><p${ce} style="font-size:18px">${E(p)}</p></div>`}).join('')+'</div>'),
Q:(a,t,d)=>{const[q,w]=d.split('~');return `<div class="s"><div class="q" style="font-size:38px"><span${ce}>${E(q)}</span></div><p${ce} style="margin-top:22px;color:var(--ac);font-size:20px">${E(w)}</p></div>`},
N:(a,t,d)=>wr(hd(a,t)+'<div class="cols" style="gap:28px">'+d.split('||').map((x,i)=>{const[h,p]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3>${PP(p)}</div>`}).join('')+'</div>'),
K:(a,t,d)=>wr(hd(a,t)+`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 28px">${d.split(';').map(x=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:12px 16px;border-radius:12px;background:var(--cd)"><span style="width:26px;height:26px;border:3px solid var(--ac);border-radius:7px;flex:none"></span><span${ce}>${E(x.trim())}</span></div>`).join('')}</div>`)};
const NT={B:'Give each point one sentence, then pause. Add a real example for the point that matters most.',S:'Say what each number means in plain words, then say why it matters to this audience.',T:'Do not read the table. Point out the one row or figure that supports your message.',C:'Compare the two sides fairly. Pause after the second column and state your conclusion.',P:'Walk through the steps in order and name who is responsible for each one.',Q:'Read the quote slowly, then say in one sentence why it matters.',N:'Speak to each card in turn for about a minute. Give one example for each.',K:'Tick each item aloud as you go. Assign an owner and a date to any item that is not done yet.'};

L.G=(a,t,d)=>{const r=d.split(';').map(x=>x.split('~')),m=Math.max(...r.map(x=>parseFloat(x[1])||0),1);return wr(hd(a,t)+`<div style="display:flex;align-items:flex-end;gap:26px;height:290px;padding:0 10px;border-bottom:3px solid var(--cd)">${r.map((x,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><b${ce} style="font-size:20px;margin-bottom:6px">${E(x[1])}</b><div style="width:100%;height:${Math.max(6,Math.round((parseFloat(x[1])||0)/m*230))}px;border-radius:10px 10px 0 0;background:linear-gradient(${i%2?'var(--ac2),var(--ac)':'var(--ac),var(--ac2)'})"></div></div>`).join('')}</div><div style="display:flex;gap:26px;padding:8px 10px 0">${r.map(x=>`<span${ce} style="flex:1;text-align:center;font-size:17px">${E(x[0])}</span>`).join('')}</div>`)};
L.H=(a,t,d)=>wr(hd(a,t)+d.split(';').map(x=>{const[l,v]=x.split('~');return `<div style="display:flex;align-items:center;gap:16px;margin-bottom:10px"><span${ce} style="width:230px;font-size:20px;font-weight:600">${E(l)}</span><div class="pg" style="flex:1;margin:0;height:22px"><i style="width:${Math.min(100,parseFloat(v)||0)}%"></i></div><b${ce} style="width:70px;font-size:20px;color:var(--ac);text-align:right">${E(v)}</b></div>`}).join(''));
L.I=(a,t,d)=>{const r=d.split(';');return wr(hd(a,t)+`<div style="display:grid;grid-template-columns:repeat(${r.length>3?2:r.length},1fr);gap:16px">${r.map(x=>{const[i,h,p]=x.split('~');const big=r.length<=3;return `<div class="card" style="display:flex;flex-direction:${big?'column':'row'};gap:${big?14:16}px;align-items:flex-start;${big?'min-height:270px;padding:26px 22px':''}"><span style="width:${big?76:56}px;height:${big?76:56}px;flex:none;border-radius:16px;background:linear-gradient(135deg,var(--ac),var(--ac2));display:flex;align-items:center;justify-content:center;font-size:${big?42:30}px">${i}</span><div><h3${ce} style="margin:0 0 6px;font-size:${big?25:21}px">${E(h)}</h3><p${ce} style="margin:0;font-size:${big?20:17}px;line-height:1.4">${E(p)}</p></div></div>`}).join('')}</div>`)};
const stc=v=>/done|on track|good|ready|yes|low|approved|green/i.test(v)?['#1f9d55','#fff']:/risk|medium|partly|pending|amber|due|waiting/i.test(v)?['#f2b01e','#222']:['#d64545','#fff'];
L.R=(a,t,d)=>{const r=d.split('/').map(x=>x.split('|'));return wr(hd(a,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>i==1?`<td><span${ce} style="display:inline-block;padding:4px 16px;border-radius:99px;font-weight:700;font-size:16px;background:${stc(c)[0]};color:${stc(c)[1]}">${E(c)}</span></td>`:`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+'</table>')};
NT.G='Point to the tallest and the shortest bar first, then say what changed and why.';NT.H='Read the biggest and smallest bar, then say which one you will act on first.';NT.I='Take one card at a time. Give a concrete example for each.';NT.R='Start with the red and amber rows. Say who owns each one and what unblocks it.';
const SPEC=`#Café opening plan|Small Business & Freelance|Neighbourhood Café: Opening Plan|Costs, menu, hiring and the first 90 days|Business plan
S|The plan in numbers|₹18L~Start-up budget;40~Seats;8 months~To break even
T|Start-up costs|Item|Cost|Notes/Fit-out and furniture|₹6,50,000|Two quotes taken/Coffee machine and grinder|₹3,20,000|Second-hand option/Kitchen equipment|₹2,80,000|Includes fridge/Licences and deposits|₹1,50,000|Food licence first/Opening stock and marketing|₹1,20,000|Two weeks of stock/Cash reserve|₹2,80,000|Covers two months
C|Menu focus|Serve=Good coffee and tea;Six fresh snacks;Two lunch specials||Skip for now=Full kitchen menu;Delivery-only items;Late-night hours
G|Expected customers per day|Month 1~45;Month 3~70;Month 6~95;Month 9~120
P|First 90 days|Days 1–30~Fit-out and licences;Days 31–45~Hire and train staff;Day 46~Soft opening for friends;Days 47–90~Open to all and review
H|Where the money goes each month|Staff~30%;Ingredients~28%;Rent~22%;Utilities~8%;Marketing~6%
R|Launch checks|Item|Status|Owner/Food licence|Pending|Owner of the café/Fit-out|On track|Contractor/Staff hiring|At risk|Manager/Menu tasting|Done|Head barista
K|Week before opening|Test every menu item twice;Train staff on the till;Check fire and food safety;Stock up for the first week;Post the opening date online
N|Risks and answers|If sales start slowly=Cut the extra opening days and run a two-for-one offer on weekday mornings. Review the numbers every Friday.||If costs rise=Track ingredient waste each day and change the menu when an item loses money.
#Freelance business plan|Small Business & Freelance|Freelance Business Plan: First Year|Services, prices, clients and a steady income|Freelance plan
S|Year-one targets|₹6L~Income goal;8~Regular clients;25 hrs~Billable hours a week
T|Services and prices|Service|Price|Time needed/Website design|₹40,000 per site|3 weeks/Monthly site care|₹6,000 a month|4 hours/Logo and brand kit|₹18,000|10 days/Hourly support|₹900 an hour|As needed
I|Why clients choose me|⚡~Fast replies~Answer every message within one working day;🎯~Clear scope~Agree the work and price in writing first;🔁~Steady help~Offer monthly care after each project
C|Where clients come from|Focus on=Referrals from past clients;Local business groups;A simple portfolio site||Try later=Paid ads;Freelance job sites;Cold calls
G|Income per month (₹ thousand)|Month 1~15;Month 4~30;Month 8~45;Month 12~55
P|Client steps|Enquiry~Reply the same day;Proposal~Send scope and price;Work~Weekly progress note;Review~Ask for feedback and a referral
R|Business checks|Item|Status|Owner/Invoice template|Done|Me/Contract template|Pending|Lawyer friend/Tax savings account|On track|Bookkeeper/Portfolio update|At risk|Me
K|Every Friday|Send invoices for finished work;Follow up on unpaid invoices;Move a fifth of income to tax savings;Update the project list;Plan client time for next week
N|Rules I keep|Pricing=Never start without a signed scope. Take half up front on projects over ₹20,000.||Balance=Keep one day a week free for admin and learning so client work never crowds out marketing.
#Clinic quality review|Health & Care|Clinic Quality Review: Quarter 3|Waiting times, patient feedback and what we improve|Clinic review
S|Quarter at a glance|5,800~Patient visits;27 min~Average wait;94%~Patients satisfied
T|Waiting time by service|Service|Wait now|Target/General check-up|22 min|20 min/Blood tests|35 min|25 min/Vaccinations|18 min|15 min/Specialist visit|41 min|30 min
G|Average wait by month (minutes)|Jul~31;Aug~28;Sep~27;Target~20
C|What went well and what did not|Went well=Booking by phone cut walk-in queues;Two new nurses started;Hand-washing checks reached 98%||Needs work=Blood test queue at 9 am;Missed follow-up calls;Signs are hard to read
Q|Patient comment|The staff were kind and explained everything, but I waited a long time for my test.~Feedback card, September
H|Patient feedback (positive)|Staff kindness~97%;Cleanliness~95%;Clear advice~92%;Booking~81%;Waiting time~68%
P|Improvement plan|Now~Add a second blood-test desk at 9 am;Month 1~Call patients after missed visits;Month 2~Replace and enlarge signs;Month 3~Measure waits again
R|Actions tracker|Action|Status|Owner/Second test desk|On track|Lab lead/Follow-up call list|Pending|Nurse manager/New signs|Done|Admin/Staff feedback survey|At risk|Clinic manager
N|Ask and next review|What we need=Approval for one extra lab technician on the morning shift and a small budget for new signs.||Next review=We will share wait times and feedback again in three months and report to the clinic board.
#Department budget request|Finance & Admin|Department Budget Request: Next Year|What we need, why, and what it returns|Budget request
S|The request|₹42L~Total request;+11%~Change from this year;₹6L~Expected savings
T|Budget lines|Line|This year|Next year|Reason/Salaries|₹24,00,000|₹26,00,000|One new hire and raises/Software|₹5,00,000|₹6,00,000|Price rise and two tools/Training|₹1,50,000|₹2,00,000|Skills for the team/Travel|₹2,50,000|₹2,00,000|More video meetings/Equipment|₹3,00,000|₹4,00,000|Replace old laptops/Other|₹2,00,000|₹2,00,000|No change
G|Spending by quarter this year (₹ lakh)|Q1~8.5;Q2~9.4;Q3~9.8;Q4~10.3
H|Share of the request|Salaries~62%;Software~14%;Equipment~10%;Training~5%;Travel~5%;Other~5%
C|Why we need it|Because=Workload grew 18% this year;Two tools are near end of support;Laptops are over five years old||If we do not=Slower delivery;More outside help costs;Higher repair bills
P|Approval steps|Week 1~Submit to finance;Week 2~Review meeting;Week 3~Adjust and resubmit;Week 4~Final approval
R|Savings and returns|Item|Status|Value/Fewer outside contractors|On track|₹3,50,000/Less travel|Done|₹50,000/Tool licence bundle|Pending|₹1,20,000/Lower repair costs|At risk|₹80,000
K|Before the meeting|Attach last year's actual spending;Get two quotes for the laptops;Write one line of reason for each budget line;Agree savings targets with finance;Prepare answers on the salary line
N|Decision needed|Ask=Approve ₹42 lakh so hiring and laptop orders can start next month.||If reduced=We would delay the new hire first, then equipment, and keep training and software untouched.
#Construction progress|Construction & Property|Site Progress Report: Community Hall|Work done, cost, delays and next month|Site report
S|Progress this month|68%~Overall complete;₹1.58Cr~Spent of ₹2.8Cr;2 weeks~Behind schedule
H|Work complete by stage|Foundation~100%;Structure~90%;Roof~65%;Electrical~40%;Finishing~10%
T|Cost against budget|Package|Budget|Spent so far|Forecast/Foundation|₹36,00,000|₹35,20,000|₹35,20,000/Structure|₹78,00,000|₹74,50,000|₹80,00,000/Roof|₹42,00,000|₹27,00,000|₹43,00,000/Electrical|₹30,00,000|₹12,00,000|₹31,00,000/Finishing|₹94,00,000|₹9,30,000|₹94,00,000
C|Delays and reasons|Causes=Rain stopped roof work for 9 days;Steel delivery came late;Electrician crew changed||Catch-up plan=Add a second roofing crew;Work Saturdays for three weeks;Order finishing materials now
P|Next month|Week 1~Complete roof slab;Week 2~Start wiring;Week 3~Plaster inside walls;Week 4~Inspection and payment review
R|Site risks|Risk|Status|Owner/Monsoon delays|At risk|Site engineer/Material prices|Pending|Purchase team/Safety compliance|On track|Safety officer/Inspection booking|Done|Project manager
B|Safety observations|Helmets worn by all crews on 19 of 20 checks;One scaffold rail replaced;Wet floor signs added on stairs;Fire extinguishers checked and tagged;Toolbox talk held every Monday
K|Decisions and approvals|Approve the second roofing crew;Confirm change to window sizes;Sign off the wiring layout;Pay the steel supplier invoice;Book the mid-point inspection
N|Summary|Where we are=Structure is nearly complete and the roof is under way. We are two weeks behind but within 2% of budget.||What we ask=Approve the extra crew cost of ₹1.2 lakh so we can finish by the revised date.
#Rent or buy decision|Home, Money & Life|Rent or Buy: Our Home Decision|Comparing costs, risks and comfort over 10 years|Housing decision
S|Our starting point|₹12L~Savings for a deposit;₹28,000~Current monthly rent;₹75L~Price of the flat we like
T|Ten-year costs|Cost|Rent|Buy/Monthly payment|₹28,000 rising 6% a year|₹57,000 loan payment/Deposit and fees|₹0|₹9,50,000/Repairs and tax|₹0|₹40,000 a year/Total cash out|About ₹44,00,000|About ₹82,00,000/Home value at year 10|Nothing|About ₹1,05,00,000 (assumed)
G|Ten-year totals (₹ lakh)|Rent paid~44;Buy cash out~82;Home value~105
C|What matters to us|Renting gives=Freedom to move for work;No repair bills;Savings stay invested||Buying gives=A fixed payment for years;A home we can change;Value that may grow
B|Questions to answer first|Will we stay in this city for ten years?;Can we pay the loan if one income stops?;How much emergency money is left after the deposit?;What loan interest rate will we get?;What do repairs and building fees cost each year?
R|Risk check|Risk|Status|What we do/Job move in five years|At risk|Keep the flat easy to rent out/Interest rate rise|Pending|Ask for a fixed-rate offer/Repairs|On track|Keep a repair fund/Loan approval|Done|Get it in writing
K|Before we decide|Check loan offers from three banks;Visit the flat at night and on a weekday;Add up fees, tax and yearly costs;Talk to a neighbour about repairs;Agree a maximum monthly payment
P|Timeline|This month~Get loan quotes;Next month~Visit flats twice;Month 3~Decide together;Month 4~Sign or renew the lease
N|Our decision rule|If=We stay over ten years and the payment is under 40% of income, we buy.||Otherwise=We keep renting, invest the deposit, and review again in one year.
#Remote work policy|Policy & Compliance|Remote Work Policy: Rollout|Who can work from home, when, and how we stay connected|Policy rollout
S|Policy at a glance|3 days~Office days a week;2 days~Home days a week;10 to 4~Core hours for everyone
C|Who and what|Eligible=Roles that do not need site presence;Staff after three months;Anyone with a safe setup||Not covered=Front desk and site teams;New hires in the first 90 days;Roles set by client contract
T|Expectations|Area|What we expect|How we check/Availability|Online during core hours|Team calendar/Meetings|Camera on for team meetings|Weekly check-in/Work quality|Clear weekly goals|Manager review/Security|Company laptop and VPN only|IT report/Costs|Internet allowance of ₹1,000 a month|Monthly claim
B|Security rules|Use only the company laptop and VPN;Lock the screen when you step away;Never save work files on personal drives;Report a lost device within one hour;Use the approved chat and file tools
P|Rollout|Week 1~Share the policy and answer questions;Week 2~Managers agree team schedules;Week 3~Start the trial;Week 8~Review and adjust
G|Staff survey: productivity score (out of 10)|Before~7.2;Week 4~7.6;Week 8~8.1;Goal~8.5
R|Readiness|Item|Status|Owner/Policy signed off|Done|HR/VPN capacity|At risk|IT/Manager training|On track|HR/Allowance process|Pending|Finance
K|Employee checklist|Read the policy and sign it;Set up a safe workspace;Test the VPN and video tools;Agree your days with your manager;Add home days to the team calendar
N|Questions and review|Can I change my days=Yes, with your manager's approval and at least a week's notice.||How will we know it works=We will track survey scores, output and team feedback for 8 weeks and then decide.
#Fire safety drill|Policy & Compliance|Fire Safety and Evacuation Drill|Roles, routes and what to do in the first five minutes|Safety drill
S|Drill plan|3 min~Target to leave the building;120~People in the building;6~Floor wardens
P|What to do|Hear alarm~Stop work and leave calmly;Go~Use the nearest stairs, not the lift;Gather~Meet at the car park assembly point;Wait~Do not go back in until told it is safe
T|Roles|Role|Person|Duty/Floor warden|One per floor|Check rooms and sweep the floor/Assembly leader|Facilities manager|Take the headcount/First-aider|Two staff|Help anyone who is hurt/Caller|Reception|Call the fire service/Visitor host|Meeting organiser|Bring visitors out
C|Do and do not|Do=Leave belongings behind;Help people who need support;Close doors as you go||Do not=Use the lift;Run or push;Go back for phones or bags
G|Time to evacuate in each drill (minutes)|Jan~5.5;Apr~4.5;Jul~4;Target~3
R|Equipment check|Item|Status|Owner/Fire extinguishers|Done|Facilities/Alarm test|On track|Electrician/Exit signs|At risk|Facilities/Warden training|Pending|HR
B|Common problems found|Boxes blocking a side stairwell;Two exit signs not lit;New staff did not know the assembly point;Visitors were not counted;One door did not close on its own
K|Drill day checklist|Tell the fire service about the drill;Brief all floor wardens;Time the evacuation with a stopwatch;Take the headcount at the assembly point;Hold a ten-minute review the same day
N|After the drill|Report=Share the time taken, problems found and who will fix each one within a week.||Repeat=Run a drill every six months and after any big change of staff or layout.
#Farm season plan|Agriculture & Farming|Farm Season Plan: Kharif Crop|Land, inputs, costs, weather risks and expected income|Season plan
S|Season at a glance|5 acres~Land under crop;₹1.9L~Total cost;₹3.6L~Expected income
T|Inputs and costs|Item|Quantity|Cost/Seed|60 kg|₹18,000/Fertiliser|12 bags|₹42,000/Spray and pesticide|As needed|₹15,000/Labour|300 days|₹75,000/Water and power|Whole season|₹30,000/Transport and market fees|Whole season|₹10,000
I|Choices that protect income|💧~Save water~Use drip lines on two acres to cut water use;🌱~Healthy seed~Buy treated seed from a licensed dealer and keep the bill;📞~Book a buyer~Agree a buyer before harvest to avoid low prices
G|Expected rainfall by month (mm)|Jun~110;Jul~290;Aug~260;Sep~170
C|Grow and hold back|Plant now=Paddy on three acres;Pulses on two acres to rest the soil;A few rows of vegetables for home||Hold back=A second cash crop on the same land;Buying more land on a loan;Late sowing after mid-July
P|Season calendar|June~Prepare land and buy seed;July~Sow and give first fertiliser;August~Weed, spray and check water;October~Harvest and sell
H|Where the money goes|Labour~39%;Fertiliser~22%;Water and power~16%;Seed~9%;Spray~8%;Transport~6%
R|Farm checks|Item|Status|Owner/Seed bought|Done|Father/Bore well pump|Pending|Mechanic/Crop insurance form|On track|Me/Buyer booked|Late|Cooperative
K|Before sowing|Test the soil and note the result;Fix the pump and water channels;Buy seed and keep the bill safe;Book labour for sowing week;Apply for crop insurance before the deadline
N|Risks and answers|If rain is late=Delay sowing by a week and use the pulses plot first. Check the weather forecast every morning.||If prices fall=Sell part through the cooperative and store the rest for two weeks before the next sale.
#Grant proposal|Nonprofit & NGO|Grant Proposal: Digital Skills for Girls|The need, our plan, the budget and the results we will report|Grant proposal
S|The ask|₹12L~Amount requested;120~Girls trained;12 months~Project length
N|The need and our answer|The need=Most girls in our block have never used a computer. Only one school has a working lab.||Our answer=Weekly classes in two community centres with trained local teachers and shared laptops.
I|What we will do|💻~Classes~Two batches of 30 girls, three days a week;👩‍🏫~Local teachers~Train four local women as instructors;🎓~Next step~Link graduates with courses and local employers
P|Project timeline|Month 1~Hire teachers and set up rooms;Month 2~Enrol the first batch;Month 6~Start the second batch;Month 12~Final review and report
T|Budget|Item|Cost|Share/Laptops and internet|₹4,20,000|35%/Teacher pay|₹4,80,000|40%/Training materials|₹1,20,000|10%/Travel and outreach|₹60,000|5%/Monitoring and report|₹60,000|5%/Admin costs|₹60,000|5%
G|Girls trained by quarter|Q1~30;Q2~60;Q3~90;Q4~120
H|Our targets|Class attendance~80%;Pass the final test~75%;Enter work or study~50%;Parents satisfied~90%
R|Project risks|Item|Status|Owner/Teacher hiring|On track|Programme lead/Centre space|Done|Village committee/Parents consent|Pending|Outreach worker/Laptop delivery|Late|Finance officer
Q|Student voice|If I can use a computer, I can apply for the jobs my brother talks about.~Student, pilot class
K|Documents to attach|Registration certificate;Last two years of accounts;Budget in the funder format;Two reference letters;Photos and pilot report
#Online store launch|Retail & E-commerce|Online Store Launch Plan|Products, pricing, marketing and the first 60 days|Store launch
S|Launch targets|40~Products at launch;₹1.5L~First-month sales;3%~Visitors who buy
T|Pricing and margin|Product|Cost|Price|Margin/Cotton tote bag|₹120|₹399|70%/Ceramic mug|₹95|₹349|73%/Notebook|₹60|₹249|76%/Gift box|₹210|₹799|74%
I|Why customers buy|🚚~Fast delivery~Ship within two days across India;↩️~Easy returns~Seven-day returns with no long forms;🎁~Gift ready~Free wrapping on every order
G|Orders per week|Week 1~20;Week 3~55;Week 5~90;Week 8~140
C|Where to sell|Own website=Full control of prices;Lower fees;Customer emails are yours||Marketplace=More visitors at first;Higher fees;Less control of your brand
P|60-day plan|Days 1–14~Photos and product pages;Days 15–30~Test orders and soft launch;Days 31–45~Start Instagram ads;Days 46–60~Review sales and restock
H|Marketing budget split|Instagram ads~40%;Influencer gifts~25%;Email offers~15%;Packaging~12%;Other~8%
R|Launch checks|Item|Status|Owner/Payment gateway|Done|Founder/Courier tie-up|On track|Operations/GST registration|Pending|Accountant/Return policy page|Late|Founder
K|Before going live|Place three test orders;Check every product photo and price;Add shipping and return pages;Set up order alerts on your phone;Pack a sample parcel and time it
N|If sales are slow|Change the offer=Run a bundle deal and a first-order discount for two weeks. Ask ten buyers what nearly stopped them.||Fix the basics=Check page speed and photos first. A slow page loses more sales than a high price.
#Rooftop solar proposal|Energy & Environment|Rooftop Solar Proposal: Housing Society|Cost, savings, payback and how to get started|Solar proposal
S|The proposal|25 kW~System size;₹14L~Total cost;4.8 years~Payback time
T|Cost and savings|Item|Amount|Note/System and installation|₹13,50,000|Three quotes compared/Net meter and approvals|₹50,000|Apply to the electricity board/Yearly upkeep|₹20,000|Cleaning and checks/Units made each year|36,500|About 100 a day/Value at ₹8 a unit|₹2,92,000|Saving every year
I|Benefits|💡~Lower bills~Cut the common electricity bill by about half;🌍~Cleaner power~Avoid about 30 tonnes of CO₂ each year;🔧~Low upkeep~Clean the panels monthly and service them yearly
G|Yearly saving (₹ lakh)|Year 1~2.9;Year 3~3.1;Year 5~3.4;Year 10~4.2
C|How to pay|Society pays=One payment from the maintenance fund;Lower bills for common areas;Simple to decide||Residents share=Each flat pays a small monthly amount;Savings shared by flat;Needs agreement from every member
P|Steps to install|Week 1~Vote at the general meeting;Week 3~Site check and final quote;Week 6~Apply for grid approval;Week 10~Install and switch on
R|Approvals|Item|Status|Owner/Roof strength check|Done|Engineer/General meeting vote|On track|Secretary/Grid approval|Pending|Installer/Bank loan|Late|Treasurer
B|Questions residents ask|What if the roof leaks?;What happens on cloudy days?;Who owns the panels?;How long is the warranty?;What if we sell our flat?
K|Before the meeting|Collect three quotes;Show last year electricity bills;Print the savings table;Invite an engineer to answer questions;Write the exact vote wording
N|Ask and next step|What we need=A vote to approve up to ₹14 lakh and form a three-member solar committee.||Next step=The committee will share final quotes and the approval timeline within two weeks.`;
const ds=SPEC.split('\n#').map(b=>{const ls=b.replace(/^#/,'').split('\n'),h=ls.shift().split('|');return{n:h[0],sg:h[1],tt:h[2],sub:h[3],eb:h[4],sl:ls.filter(Boolean)}});
const parse=(l,eb)=>{const i=l.indexOf('|'),j=l.indexOf('|',i+1),t=l.slice(i+1,j);return{title:t,sn:NT[l[0]],html:L[l[0]](eb,t,l.slice(j+1))}};
const mk=(k,n,h,sn)=>{T[k]={n,c:'Complete sets',h,...(sn?{sn}:{})};return k};
ds.forEach((D,di)=>{const by='Your name · Role · date',eb=D.eb,nm=D.n[0].toUpperCase()+D.n.slice(1),sl=D.sl.map(l=>parse(l,eb));
 const IC=['☕','💼','🩺','📊','🏗️','🏡','🖥️','🧯','🌾','🤝','🛒','☀️'][di];const cover=`<div class="s"><span class="orb" style="width:340px;height:340px;right:-90px;top:-100px"></span><span style="position:absolute;right:70px;bottom:60px;font-size:150px;opacity:.9">${IC}</span><p${ce} style="${EB}">${E(eb)}</p><h1${ce} style="font-size:46px;max-width:560px;margin:0 0 14px">${E(D.tt)}</h1><p${ce} style="font-size:20px;max-width:520px;opacity:.9">${E(D.sub)}</p><i class="bar"></i><p${ce} style="font-size:17px;margin-top:22px;opacity:.75">${E(by)}</p></div>`;
 const agenda=wr(hd('Agenda','What we will cover')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">'+sl.map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:8px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x.title)}</span></div>`).join('')+'</div>');
 const end=`<div class="s center"><span class="orb" style="width:240px;height:240px;left:-70px;bottom:-80px"></span><h1${ce} style="font-size:66px">Thank you</h1><p${ce} style="font-size:22px">Questions? Your name · email · phone</p><i class="bar"></i></div>`;
 const all=[['Cover',cover,'Say who you are and the one-sentence purpose. Tell the audience how long you will speak.'],['Agenda',agenda,'Preview the path in ten seconds. Say when questions are welcome.'],...sl.map(x=>[x.title,x.html,x.sn]),['Thank you',end,'Repeat the one thing you want remembered, thank the audience and invite questions.']];
 const ks=all.map(([t,h,sn],i)=>mk('nz'+di+'_'+i,nm+' · '+t,h,sn));
 T['nzd'+di]={n:nm+' · Complete real-life deck · '+ks.length+' slides',c:'Real-life sets',deck:ks,by,tt:D.tt,nm:'your name',pa:'Your name and role, for example Sam Lee · Sales Director',pb:'Your presentation title',sg:[D.sg],h:cover}});
buildGrid();
}catch(err){console.error('More real-life sets failed to load',err)}})();
;
/* JS#038 (L7553-7655) */
/* ===== 8 more real-life sets (Weddings, Job Offers, Schools, Logistics, Housing Societies, Creators, Incidents, Sales Pipeline): each slide is topic-specific and editable ===== */
(()=>{try{
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),ce=' contenteditable="true"';
const EB='font:700 13px/1 Trebuchet MS,sans-serif;letter-spacing:.16em;color:var(--ac);margin:0 0 10px;text-transform:uppercase';
const hd=(a,t)=>`<p${ce} style="${EB}">${E(a)}</p><h2${ce} style="font-size:31px;line-height:1.15;margin:0 0 12px">${E(t)}</h2><i class="bar" style="width:60px;height:5px;margin:0 0 18px"></i>`;
const wr=b=>`<div class="s" style="justify-content:flex-start;padding:42px 64px 36px">${b}</div>`;
const li=a=>a.split(';').map(x=>`<li${ce} style="font-size:19px;margin:0 0 7px">${E(x.trim())}</li>`).join('');
const PP=x=>`<p${ce} style="font-size:19px;line-height:1.5;margin:0 0 12px">${E(x.trim())}</p>`;
const L={
B:(a,t,d)=>wr(hd(a,t)+d.split(';').map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:9px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 22px Georgia,serif;width:36px;flex:none">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x.trim())}</span></div>`).join('')),
S:(a,t,d)=>{const r=d.split(';');return wr(hd(a,t)+`<div class="cols" style="grid-template-columns:repeat(${r.length},1fr);gap:22px">`+r.map(x=>{const[v,l]=x.split('~');return `<div class="card"><div class="big"${ce} style="font-size:52px">${E(v)}</div><p${ce} style="font-size:19px">${E(l)}</p></div>`}).join('')+'</div>')},
T:(a,t,d)=>{const r=d.split('/').map(x=>x.split('|'));return wr(hd(a,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+'</table>')},
C:(a,t,d)=>wr(hd(a,t)+'<div class="cols">'+d.split('||').map((x,i)=>{const[h,it]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3><ul${ce}>${li(it)}</ul></div>`}).join('')+'</div>'),
P:(a,t,d)=>wr(hd(a,t)+'<div class="tl">'+d.split(';').map(x=>{const[b,p]=x.split('~');return `<div><b${ce}>${E(b)}</b><p${ce} style="font-size:18px">${E(p)}</p></div>`}).join('')+'</div>'),
Q:(a,t,d)=>{const[q,w]=d.split('~');return `<div class="s"><div class="q" style="font-size:38px"><span${ce}>${E(q)}</span></div><p${ce} style="margin-top:22px;color:var(--ac);font-size:20px">${E(w)}</p></div>`},
N:(a,t,d)=>wr(hd(a,t)+'<div class="cols" style="gap:28px">'+d.split('||').map((x,i)=>{const[h,p]=x.split('=');return `<div class="card"${i?' style="border-color:var(--ac2)"':''}><h3${ce}${i?' style="color:var(--ac2)"':''}>${E(h)}</h3>${PP(p)}</div>`}).join('')+'</div>'),
K:(a,t,d)=>wr(hd(a,t)+`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 28px">${d.split(';').map(x=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:12px 16px;border-radius:12px;background:var(--cd)"><span style="width:26px;height:26px;border:3px solid var(--ac);border-radius:7px;flex:none"></span><span${ce}>${E(x.trim())}</span></div>`).join('')}</div>`)};
const NT={B:'Give each point one sentence, then pause. Add a real example for the point that matters most.',S:'Say what each number means in plain words, then say why it matters to this audience.',T:'Do not read the table. Point out the one row or figure that supports your message.',C:'Compare the two sides fairly. Pause after the second column and state your conclusion.',P:'Walk through the steps in order and name who is responsible for each one.',Q:'Read the quote slowly, then say in one sentence why it matters.',N:'Speak to each card in turn for about a minute. Give one example for each.',K:'Tick each item aloud as you go. Assign an owner and a date to any item that is not done yet.'};

L.G=(a,t,d)=>{const r=d.split(';').map(x=>x.split('~')),m=Math.max(...r.map(x=>parseFloat(x[1])||0),1);return wr(hd(a,t)+`<div style="display:flex;align-items:flex-end;gap:26px;height:290px;padding:0 10px;border-bottom:3px solid var(--cd)">${r.map((x,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><b${ce} style="font-size:20px;margin-bottom:6px">${E(x[1])}</b><div style="width:100%;height:${Math.max(6,Math.round((parseFloat(x[1])||0)/m*230))}px;border-radius:10px 10px 0 0;background:linear-gradient(${i%2?'var(--ac2),var(--ac)':'var(--ac),var(--ac2)'})"></div></div>`).join('')}</div><div style="display:flex;gap:26px;padding:8px 10px 0">${r.map(x=>`<span${ce} style="flex:1;text-align:center;font-size:17px">${E(x[0])}</span>`).join('')}</div>`)};
L.H=(a,t,d)=>wr(hd(a,t)+d.split(';').map(x=>{const[l,v]=x.split('~');return `<div style="display:flex;align-items:center;gap:16px;margin-bottom:10px"><span${ce} style="width:230px;font-size:20px;font-weight:600">${E(l)}</span><div class="pg" style="flex:1;margin:0;height:22px"><i style="width:${Math.min(100,parseFloat(v)||0)}%"></i></div><b${ce} style="width:70px;font-size:20px;color:var(--ac);text-align:right">${E(v)}</b></div>`}).join(''));
L.I=(a,t,d)=>{const r=d.split(';');return wr(hd(a,t)+`<div style="display:grid;grid-template-columns:repeat(${r.length>3?2:r.length},1fr);gap:16px">${r.map(x=>{const[i,h,p]=x.split('~');const big=r.length<=3;return `<div class="card" style="display:flex;flex-direction:${big?'column':'row'};gap:${big?14:16}px;align-items:flex-start;${big?'min-height:270px;padding:26px 22px':''}"><span style="width:${big?76:56}px;height:${big?76:56}px;flex:none;border-radius:16px;background:linear-gradient(135deg,var(--ac),var(--ac2));display:flex;align-items:center;justify-content:center;font-size:${big?42:30}px">${i}</span><div><h3${ce} style="margin:0 0 6px;font-size:${big?25:21}px">${E(h)}</h3><p${ce} style="margin:0;font-size:${big?20:17}px;line-height:1.4">${E(p)}</p></div></div>`}).join('')}</div>`)};
const stc=v=>/done|on track|good|ready|yes|low|approved|green/i.test(v)?['#1f9d55','#fff']:/risk|medium|partly|pending|amber|due|waiting/i.test(v)?['#f2b01e','#222']:['#d64545','#fff'];
L.R=(a,t,d)=>{const r=d.split('/').map(x=>x.split('|'));return wr(hd(a,t)+`<table class="tbl" style="font-size:19px"><tr>${r[0].map(c=>`<th${ce}>${E(c)}</th>`).join('')}</tr>`+r.slice(1).map(x=>`<tr>${x.map((c,i)=>i==1?`<td><span${ce} style="display:inline-block;padding:4px 16px;border-radius:99px;font-weight:700;font-size:16px;background:${stc(c)[0]};color:${stc(c)[1]}">${E(c)}</span></td>`:`<td${ce}${i?'':' style="font-weight:700"'}>${E(c)}</td>`).join('')}</tr>`).join('')+'</table>')};
NT.G='Point to the tallest and the shortest bar first, then say what changed and why.';NT.H='Read the biggest and smallest bar, then say which one you will act on first.';NT.I='Take one card at a time. Give a concrete example for each.';NT.R='Start with the red and amber rows. Say who owns each one and what unblocks it.';
const SPEC=`#Wedding plan|Events & Personal|Wedding Plan: 200 Guests|Budget, vendors, timeline and guest care|Wedding plan
S|Wedding in numbers|200~Guests;₹14L~Total budget;5 months~To prepare
T|Budget by area|Area|Budget|Notes/Venue and decor|₹5,00,000|Deposit paid first/Food and drinks|₹4,00,000|₹2,000 a plate/Photos and music|₹1,80,000|Book early/Clothes and rings|₹2,20,000|Two fittings/Buffer|₹1,00,000|For surprises
H|Where the money goes|Venue and decor~36%;Food~29%;Clothes and rings~16%;Photos and music~13%;Buffer~7%
P|Five-month timeline|Month 1~Fix date and venue;Month 2~Book food, photos, music;Month 3~Send invitations;Month 4~Fittings and guest rooms;Month 5~Final checks and rehearsal
R|Vendor status|Vendor|Status|Owner/Venue|Done|Parents/Caterer|Pending|Uncle/Photographer|On track|Cousin/Music|At risk|Best friend
C|Guest care|Plan for=Rooms for out-of-town guests;Pick-up from the station;A helper for elders||Avoid=Late menu changes;Unconfirmed guest counts;Tight timing between events
K|Week before|Confirm every vendor by phone;Give the final guest count to the caterer;Pack rings, documents and gifts;Assign a person for each ritual;Keep cash for tips
#Job offer comparison|Study & Career|Job Offer Comparison|Two offers, one decision: pay, growth and daily life|Career decision
S|Offers at a glance|₹9.5L~Offer A: Startup;₹11L~Offer B: Bank;2 weeks~To decide
T|Side by side|Factor|Offer A|Offer B/Fixed pay|₹9.5L|₹11L/Bonus|Up to ₹1L|₹40,000/Commute|25 min|75 min/Learning|Broad and fast|Narrow and formal/Job security|Medium|High
H|How much each factor matters to me|Growth~90%;Pay~80%;Commute~70%;Security~60%;Brand~40%
C|Pros and cons|Offer A=Own real projects early;Short commute;Risk if funding stops||Offer B=Higher pay and benefits;Stable for years;Slower learning and a long commute
N|What I would regret|Choosing A=If the company closes in a year, I lose income but keep the skills and the network.||Choosing B=If I stay bored for two years, I earn more but learn less than I could have.
R|Checks before I sign|Item|Status|Owner/Read the contract|Pending|Me/Ask about the notice period|Done|Me/Talk to a current employee|At risk|Friend/Negotiate the joining date|On track|Me
P|Next steps|Day 1~Score both offers;Day 3~Call two employees;Day 7~Negotiate pay or start date;Day 10~Decide and reply
Q|My rule|Take the offer that teaches me the most, as long as I can pay rent for six months without it.~My decision rule
#Parent-teacher meeting|Schools & Education|Parent–Teacher Meeting: Term 2|Progress, attendance and how we support learning together|School meeting
S|Class 6B at a glance|32~Students;94%~Attendance;78%~Average score
G|Average score by subject (percent)|Maths~72;Science~81;English~76;Social~79;Hindi~84
T|Term results|Subject|Term 1|Term 2/Maths|68|72/Science|77|81/English|74|76/Social|75|79
C|Strengths and growth areas|Doing well=Reading and writing;Group projects;Homework on time||Needs support=Maths word problems;Speaking in class;Late arrivals on Mondays
I|How we help at school|📚~Extra maths hour~Every Wednesday after class for small groups;🗣~Speaking practice~Two-minute talks each Friday;📈~Progress sheet~Sent home every month
K|Support at home|Fix a homework time each day;Read 20 minutes before bed;Sleep before 10 pm;Check the school diary;Message the teacher with any worry
P|Term 3 calendar|Week 2~Maths unit test;Week 5~Science fair;Week 8~Parents open day;Week 11~Term exams
#Warehouse and delivery|Logistics & Manufacturing|Warehouse and Delivery Review: Q3|Orders, delays, cost per parcel and fixes|Logistics review
S|Quarter in numbers|48,000~Orders shipped;91%~On-time delivery;₹64~Cost per parcel
G|On-time delivery by month (percent)|Jul~93;Aug~90;Sep~91;Target~95
T|Delays by cause|Cause|Orders|Share/Packing backlog|1,900|43%/Courier pickup missed|1,100|25%/Wrong address|800|18%/Stock not found|600|14%
H|Warehouse work done on time|Picking~96%;Packing~88%;Loading~92%;Returns~74%
R|Courier partners|Partner|Status|Owner/FastMove|On track|Ops lead/QuickShip|At risk|Ops lead/CityRun|Done|Regional manager
C|Fix now and later|This quarter=Add a packing shift from 4 pm;Check addresses at checkout;Label shelves by zone||Next quarter=Move fast items near the door;Add a second courier;Track returns daily
P|Action plan|Week 1~Start the extra packing shift;Week 3~Address check goes live;Week 6~Shelf labels done;Week 10~Review the on-time rate
#Housing society meeting|Community & Public|Housing Society Annual Meeting|Accounts, repairs, rules and votes|Society meeting
S|Society at a glance|120~Flats;₹38L~Yearly income;₹4.2L~Balance in fund
T|Income and spending|Item|Amount|Note/Maintenance fees|₹34,00,000|Paid by 112 flats/Security and cleaning|₹18,50,000|Two contracts/Repairs|₹9,00,000|Lift and water tank/Electricity and water|₹4,80,000|Common areas/Added to fund|₹4,20,000|Left after costs
H|Maintenance fee collected|Block A~98%;Block B~93%;Block C~85%;Block D~79%
R|Repairs|Job|Status|Owner/Lift service|Done|Committee/Water tank cleaning|On track|Secretary/Gate camera|Pending|Treasurer/Roof leak|At risk|Contractor
C|Proposals to vote on|For=Solar lights in the garden;Two-wheeler parking rules;Late fee after 30 days||Concerns=Cost to every flat;Space for visitors;Fairness to seniors
K|Before you leave|Sign the attendance sheet;Update your phone number;Vote on each proposal;Give one suggestion;Collect the minutes summary
#Channel growth plan|Media & Creators|Channel Growth Plan: First Year|Audience, content, schedule and income|Creator plan
S|Year-one goals|10,000~Subscribers;2 a week~Videos;₹25,000~Monthly income
C|Who it is for|Audience=Students who want simple science;Ages 14 to 22;Watch on phones at night||Promise=One clear idea in five minutes;No jargon;Real examples every time
P|Weekly rhythm|Mon~Research and script;Wed~Film and record;Fri~Edit and publish;Sun~Read comments and plan
G|Subscribers by quarter (thousand)|Q1~1;Q2~3;Q3~6;Q4~10
T|Income sources|Source|Month 12|Effort/Ad revenue|₹8,000|Low/Sponsors|₹10,000|Medium/Courses|₹5,000|High/Affiliate links|₹2,000|Low
I|What I will test|🎬~Hooks~Try three openings on the same topic;🖼~Thumbnails~Compare two designs each month;📅~Timing~Publish at 7 pm and at noon
Q|Creator rule|Publish on schedule even when it is not perfect. Improve the next one.~Keep the rhythm
#Incident report|Operations & Quality|Incident Report: Website Outage|What broke, who felt it, how we fixed it and how we prevent it|Incident review
S|Impact|47 min~Time down;3,200~Customers affected;₹2.1L~Sales lost
P|Timeline|09:02~Alerts fire;09:10~Team joins the call;09:31~Cause found;09:49~Service restored
N|What happened|Cause=A database update ran at peak hours and locked the orders table. Checkout pages timed out for everyone.||Why we missed it=The change was tested on a small copy of the data. Nobody checked how it behaves under full load.
T|Response scorecard|Step|Target|Actual/First alert|2 min|3 min/Team assembled|10 min|8 min/Cause found|20 min|29 min/Full recovery|30 min|47 min
R|Prevention actions|Action|Status|Owner/Test changes on full data|Pending|Engineering lead/Block updates at peak hours|On track|Platform team/Public status page|At risk|Support lead/Practise a drill|Pending|Ops manager
C|Review|Went well=Alerts fired in two minutes;People joined fast;Clear updates to staff||Improve=Slow to find the cause;No public status page;No rollback plan
Q|Blameless review|We look at how the process let this happen, not at who pressed the button.~Review principle
#Sales pipeline review|Sales & Marketing|Sales Pipeline Review: Q4|Deals, forecast, risks and next actions|Sales review
S|Pipeline today|₹2.4Cr~Open deals;34%~Win rate;₹78L~Likely this quarter
G|Deals by stage (count)|Lead~48;Demo~26;Proposal~14;Negotiation~7;Won~5
T|Top deals|Deal|Value|Stage/Apex Foods|₹18L|Negotiation/Bright School|₹12L|Proposal/Metro Clinic|₹9L|Demo/Kaveri Textiles|₹22L|Proposal
R|Deals at risk|Deal|Status|Owner/Apex Foods|On track|Neha/Kaveri Textiles|At risk|Arjun/Bright School|Pending|Meera/Metro Clinic|On track|Neha
H|Win rate by lead source|Referrals~52%;Events~38%;Website~29%;Cold calls~11%
C|Focus and stop|Focus on=Referral customers;Deals over ₹10L;Follow up within one day||Stop=Cold calls to small firms;Free trials over 30 days;Deals with no decision maker
K|This week|Update every deal stage;Call the three at-risk deals;Send two proposals;Ask for five referrals;Send the forecast to finance`;
const ds=SPEC.split('\n#').map(b=>{const ls=b.replace(/^#/,'').split('\n'),h=ls.shift().split('|');return{n:h[0],sg:h[1],tt:h[2],sub:h[3],eb:h[4],sl:ls.filter(Boolean)}});
const parse=(l,eb)=>{const i=l.indexOf('|'),j=l.indexOf('|',i+1),t=l.slice(i+1,j);return{title:t,sn:NT[l[0]],html:L[l[0]](eb,t,l.slice(j+1))}};
const mk=(k,n,h,sn)=>{T[k]={n,c:'Complete sets',h,...(sn?{sn}:{})};return k};
ds.forEach((D,di)=>{const by='Your name · Role · date',eb=D.eb,nm=D.n[0].toUpperCase()+D.n.slice(1),sl=D.sl.map(l=>parse(l,eb));
 const IC=['💍','⚖️','🎓','📦','🏘️','🎬','🚨','📈'][di];const cover=`<div class="s"><span class="orb" style="width:340px;height:340px;right:-90px;top:-100px"></span><span style="position:absolute;right:70px;bottom:60px;font-size:150px;opacity:.9">${IC}</span><p${ce} style="${EB}">${E(eb)}</p><h1${ce} style="font-size:46px;max-width:560px;margin:0 0 14px">${E(D.tt)}</h1><p${ce} style="font-size:20px;max-width:520px;opacity:.9">${E(D.sub)}</p><i class="bar"></i><p${ce} style="font-size:17px;margin-top:22px;opacity:.75">${E(by)}</p></div>`;
 const agenda=wr(hd('Agenda','What we will cover')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 40px">'+sl.map((x,i)=>`<div style="display:flex;gap:14px;align-items:center;font-size:20px;padding:8px 0;border-bottom:2px solid var(--cd)"><b style="color:var(--ac);font:800 24px Georgia,serif;width:36px">${String(i+1).padStart(2,'0')}</b><span${ce}>${E(x.title)}</span></div>`).join('')+'</div>');
 const end=`<div class="s center"><span class="orb" style="width:240px;height:240px;left:-70px;bottom:-80px"></span><h1${ce} style="font-size:66px">Thank you</h1><p${ce} style="font-size:22px">Questions? Your name · email · phone</p><i class="bar"></i></div>`;
 const all=[['Cover',cover,'Say who you are and the one-sentence purpose. Tell the audience how long you will speak.'],['Agenda',agenda,'Preview the path in ten seconds. Say when questions are welcome.'],...sl.map(x=>[x.title,x.html,x.sn]),['Thank you',end,'Repeat the one thing you want remembered, thank the audience and invite questions.']];
 const ks=all.map(([t,h,sn],i)=>mk('nq'+di+'_'+i,nm+' · '+t,h,sn));
 T['nqd'+di]={n:nm+' · Complete real-life deck · '+ks.length+' slides',c:'Real-life sets',deck:ks,by,tt:D.tt,nm:'your name',pa:'Your name and role, for example Sam Lee · Sales Director',pb:'Your presentation title',sg:[D.sg],h:cover}});
buildGrid();
}catch(err){console.error('Extra real-life sets failed to load',err)}})();
