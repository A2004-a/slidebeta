;
/* JS#215 (L24497-24511) */
(function(){try{
var blank=function(){return deck.slides.length===1&&/^\s*<div class="s"><\/div>\s*$/.test(deck.slides[0].h||'')};
function plus(){var s=document.getElementById('side');if(!s)return;var o=s.querySelectorAll('.sfplus');for(var i=0;i<o.length;i++)o[i].remove();
 var b=document.createElement('button');b.type='button';b.className='sfplus';b.setAttribute('aria-label','Add a slide');b.textContent='+';
 b.onclick=function(){document.getElementById('add').click()};s.appendChild(b)}
function hero(){var f=document.getElementById('frame');if(!f)return;var o=f.querySelectorAll('.sfempty');for(var i=0;i<o.length;i++)o[i].remove();if(!blank())return;
 var d=document.createElement('div');d.className='sfempty';d.innerHTML='<button type="button" aria-label="Add your first slide"><b>+</b><span>Add your first slide</span></button>';
 d.querySelector('button').onclick=function(){document.getElementById('add').click()};f.appendChild(d)}
var _sd=side;side=function(){_sd.apply(this,arguments);plus()};
var _st=stage;stage=function(){_st.apply(this,arguments);hero()};
var fr=document.getElementById('frame');if(fr)fr.addEventListener('input',function(){var o=fr.querySelectorAll('.sfempty');for(var i=0;i<o.length;i++)o[i].remove()});
plus();hero();
}catch(e){console.error('blank-start patch',e)}})();
;
/* JS#216 (L24526-24584) */
(function(){try{
var E=' contenteditable="true"';
var K=function(t){return '<b'+E+' style="display:block;font-size:13px;letter-spacing:4px;text-transform:uppercase;color:var(--ac);margin-bottom:6px">'+t+'</b>'};
var H=function(t,f){return '<h1'+E+' style="font-size:'+f+'px;margin:0 0 8px;line-height:1.08">'+t+'</h1>'};
var P=function(t,f,m){return '<p'+E+' style="font-size:'+f+'px;opacity:.85;margin:'+(m||'0 0 12px')+';line-height:1.3">'+t+'</p>'};
var C=function(inner,pad,x){return '<div class="card" style="padding:'+(pad||'14px 18px')+';'+(x||'')+'">'+inner+'</div>'};
var L=function(t){return '<b'+E+' style="display:block;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--ac);margin-bottom:2px">'+t+'</b>'};
var V=function(t,f){return '<div'+E+' style="font-size:'+(f||21)+'px;font-weight:600;line-height:1.25">'+t+'</div>'};
var F=function(l,v){return C(L(l)+V(v),'13px 18px')};
var G=function(n,gap,inner,x){return '<div style="display:grid;grid-template-columns:'+n+';gap:'+gap+'px;'+(x||'')+'">'+inner+'</div>'};
var UL=function(a,f){return '<ul'+E+' style="font-size:'+(f||17)+'px;line-height:1.4;padding-left:20px;margin:0">'+a.map(function(i){return '<li style="font-size:'+(f||17)+'px;margin:0 0 3px">'+i+'</li>'}).join('')+'</ul>'};
var OL=function(a,f){return '<ol'+E+' style="font-size:'+(f||17)+'px;line-height:1.4;padding-left:22px;margin:0">'+a.map(function(i){return '<li style="font-size:'+(f||17)+'px;margin:0 0 3px">'+i+'</li>'}).join('')+'</ol>'};
var B=function(t,f){return '<h3'+E+' style="margin:0 0 7px;font-size:'+(f||22)+'px">'+t+'</h3>'};
var KP=function(n,l,d){return C('<div class="big"'+E+' style="font-size:44px;line-height:1.1">'+n+'</div><b'+E+' style="font-size:13px;display:block">'+l+'</b><span'+E+' style="font-size:12px;color:var(--ac2)">'+d+'</span>','13px 18px','text-align:center')};
var S=function(inner){return '<div class="s" style="justify-content:flex-start;padding:36px 52px 28px">'+inner+'</div>'};
var FT=function(t){return '<div'+E+' style="position:absolute;left:52px;right:52px;bottom:16px;font-size:13px;opacity:.6;display:flex;justify-content:space-between"><span>'+t[0]+'</span><span>'+t[1]+'</span></div>'};
var D={};
D.po0=['Executive opening','Quarterly review opener',S(K('Quarterly review · Confidential')+H('Q3 results and the decisions we need today',44)+P('What changed this quarter, what it means for next year, and the two approvals we are asking for.',22)+G('repeat(3,1fr)',16,F('Audience','Leadership team')+F('Decision needed','Approve Q4 budget')+F('Time','30 minutes'))+'<div style="height:16px"></div>'+G('1.3fr 1fr',16,C(B('Agenda')+OL(['Results against plan (5 min)','Drivers and risks (10 min)','Q4 priorities and budget (10 min)','Decisions and next steps (5 min)'],17),'15px 22px')+C(B('Presenter')+V('Your name',20)+'<div'+E+' style="font-size:13px;opacity:.8;line-height:1.5">Role · Department<br>24 October 2026<br>name@company.com</div>','15px 22px'))+FT(['Confidential · do not forward','Q3 review']) ),'Open with the decision, not the history: say the two approvals you need, then give the 30-minute plan. Keep the agenda times visible so people know when to ask questions.'];
D.po1=['Project kickoff pack','Kickoff with scope and milestones',S(K('Project kickoff')+H('Project name',46)+P('Goal: one sentence that says what will be true when this project is done.',22,'0 0 10px')+G('repeat(4,1fr)',16,F('Owner','Name')+F('Start','1 Nov 2026')+F('Budget','$250k')+F('Status','On track'))+'<div style="height:16px"></div>'+G('1fr 1fr',16,C(B('Scope')+UL(['In: onboarding redesign','In: pilot with 3 teams','In: training material','Out: mobile app, billing'],17),'15px 22px')+C(B('Milestones')+UL(['Design complete · 15 Nov','Pilot live · 10 Dec','Review and decide · 20 Jan','Full rollout · 28 Feb'],17),'15px 22px'))+FT(['Sponsor: Name','Weekly update every Friday']) ),'Agree the goal and the out-of-scope list before anything else. Ask each owner to confirm their date out loud.'];
D.po2=['Investor pitch opener','Pitch cover with market and ask',S(K('Pitch deck · Seed round · 2026')+H('Company name',54)+P('The one-line pitch: who it is for, what it does, and why it wins.',24,'0 0 12px')+G('repeat(4,1fr)',16,KP('$12B','Market size','serviceable, 2026')+KP('3.2x','Growth','year on year')+KP('40','Paying customers','12 added this quarter')+KP('$2M','Raising','18 months of runway'))+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,C(L('Problem')+V('Teams lose hours every week to manual work.',18),'13px 18px')+C(L('Solution')+V('One tool that automates it end to end.',18),'13px 18px')+C(L('Why now')+V('New regulation makes the old way costly.',18),'13px 18px'))+FT(['name@company.com','Confidential']) ),'Lead with the number that proves traction. State the raise and runway in the first minute so investors can calibrate.'];
D.po3=['Research opener','Research talk with question, method, result',S(K('Research presentation')+'<h1'+E+' style="font-size:34px;margin:0 0 8px;line-height:1.15">A precise title that states the question and the method</h1>'+P('Author A, Author B, Author C',17,'0 0 2px')+P('University · Department · Conference 2026',14,'0 0 14px')+G('repeat(3,1fr)',16,C(B('Question',20)+'<div'+E+' style="font-size:17px;line-height:1.4">Does the intervention raise outcomes compared with the usual approach?</div>','14px 18px')+C(B('Method',20)+'<div'+E+' style="font-size:17px;line-height:1.4">Randomised trial, n = 412, 12 weeks, two sites.</div>','14px 18px')+C(B('Key result',20)+'<div'+E+' style="font-size:17px;line-height:1.4">Outcomes rose by 14% (95% CI 9 to 19).</div>','14px 18px'))+'<div style="height:16px"></div>'+G('1fr 1fr',16,C(L('Outline')+'<div'+E+' style="font-size:16px;line-height:1.5">1 Background · 2 Methods · 3 Results · 4 Limits · 5 Next steps</div>','13px 18px')+C(L('Funding and ethics')+'<div'+E+' style="font-size:16px;line-height:1.5">Grant number · approval reference</div>','13px 18px'))+FT(['Contact: name@university.edu','Slides and data: link'])),'Say the question and the answer in the first minute. Then show how you got there.'];
D.po4=['Training session opener','Session with objectives and schedule',S(K('Training · Module 1')+H('Session title',44)+P('By the end of this session you will be able to apply the method on your own work.',21,'0 0 10px')+G('1fr 1.1fr',16,C(B('Learning objectives')+OL(['Explain the core idea in your own words','Apply the steps to a real example','Check your result against the standard'],17),'15px 22px')+C(B('Schedule')+'<table'+E+' style="width:100%;font-size:17px;border-collapse:collapse;line-height:1.5"><tr><td style="color:var(--ac);width:90px">09:00</td><td>Welcome and goals</td></tr><tr><td style="color:var(--ac)">09:20</td><td>Worked example</td></tr><tr><td style="color:var(--ac)">10:15</td><td>Hands-on practice</td></tr><tr><td style="color:var(--ac)">11:15</td><td>Review and questions</td></tr></table>','15px 22px'))+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,F('Trainer','Name')+F('Bring','Laptop and sample data')+F('Prerequisite','Module 0 completed'))+FT(['Room 4 · Breaks at 10:00 and 11:00','Materials: link']) ),'Read the three objectives aloud. Return to them in the final ten minutes as a checklist.'];
D.po5=['Conference keynote','Keynote with speaker card and takeaways',S(K('Keynote · Event 2026')+H('Talk title that promises a result',48)+P('A subtitle that tells the audience what changes for them.',22,'0 0 12px')+G('1fr 1.2fr',16,C(L('Speaker')+V('Speaker name',26)+'<div'+E+' style="font-size:17px;line-height:1.5;opacity:.85;margin-top:4px">Role · Company<br>Short bio line: what you have built and why you can speak on this.</div>','18px 22px')+C(B('You will take away')+OL(['A clear model for the problem','Three steps you can try on Monday','Where it goes wrong, and how to spot it'],17),'18px 22px'))+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,F('Session','Main stage')+F('Time','Thursday 10:30')+F('Hashtag','#event2026'))+FT(['@handle','Slides: link']) ),'Open with the audience problem in one sentence. Mention the hashtag once, early.'];
D.po6=['Board briefing','Board paper with options and recommendation',S(K('Board briefing · Confidential')+H('Decision paper title',42)+P('One sentence on why this is on the agenda now.',21,'0 0 10px')+G('repeat(3,1fr)',16,C(L('Purpose')+V('Decide the Q4 investment level',18),'13px 18px')+C(L('Decision required')+V('Approve option B by 30 Nov',18),'13px 18px')+C(L('Recommendation')+V('Option B, phased in two stages',18),'13px 18px'))+'<div style="height:16px"></div>'+C(B('Options considered',20)+G('repeat(3,1fr)',16,'<div'+E+' style="font-size:16px;line-height:1.4"><b>A · Hold</b><br>No spend, risk of falling behind.</div><div'+E+' style="font-size:16px;line-height:1.4"><b>B · Phase</b><br>$1.2M over two stages, review at gate.</div><div'+E+' style="font-size:16px;line-height:1.4"><b>C · Full</b><br>$2.4M now, faster but higher risk.</div>'),'15px 22px')+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,F('Pre-read','12 pages, sent 20 Oct')+F('Time','20 minutes')+F('Owner','Name, Role'))+FT(['Board of Directors · 24 Oct 2026','Confidential']) ),'State the decision first, then the options. Give the recommendation before anyone asks.'];
D.po7=['Product launch','Launch with features and facts',S(K('Product launch · 12 November 2026')+H('Product name',54)+P('The tagline: what it does and who it is for, in one line.',24,'0 0 12px')+G('repeat(3,1fr)',16,C('<div class="big"'+E+' style="font-size:38px">01</div>'+B('Feature one',20)+'<div'+E+' style="font-size:16px;line-height:1.4">The main benefit in plain words.</div>','14px 18px')+C('<div class="big"'+E+' style="font-size:38px">02</div>'+B('Feature two',20)+'<div'+E+' style="font-size:16px;line-height:1.4">What it saves or improves, with a number.</div>','14px 18px')+C('<div class="big"'+E+' style="font-size:38px">03</div>'+B('Feature three',20)+'<div'+E+' style="font-size:16px;line-height:1.4">What makes it different from the old way.</div>','14px 18px'))+'<div style="height:16px"></div>'+G('repeat(4,1fr)',16,F('Release','12 Nov 2026')+F('Platforms','Web, iOS, Android')+F('Price','From $19/mo')+F('Availability','Worldwide'))+FT(['launch@company.com','Press kit: link']) ),'Show the product name and date, then walk the three features in order. End on availability and price.'];
D.po8=['Team meeting opener','Meeting with goals, agenda and roles',S(K('Weekly sync · Monday 26 October')+H('Team meeting title',42)+P('Goal: leave with owners and dates for the three open items.',21,'0 0 10px')+G('1.2fr 1fr',16,C(B('Agenda')+'<table'+E+' style="width:100%;font-size:17px;border-collapse:collapse;line-height:1.5"><tr><td style="color:var(--ac);width:80px">5 min</td><td>Review last week</td></tr><tr><td style="color:var(--ac)">10 min</td><td>Blockers</td></tr><tr><td style="color:var(--ac)">10 min</td><td>Plan this week</td></tr><tr><td style="color:var(--ac)">5 min</td><td>Decisions and owners</td></tr></table>','15px 22px')+'<div style="display:grid;gap:8px">'+F('Facilitator','Name')+F('Notes','Name')+F('Decisions needed','2')+'</div>')+'<div style="height:16px"></div>'+C(L('Attendees')+'<div'+E+' style="font-size:17px">Name A · Name B · Name C · Name D · Name E</div>','12px 18px')+FT(['30 minutes · Room or link','Notes shared after']) ),'Start on time and say the goal. Capture owners and dates live on the slide.'];
D.po9=['Data-led opener','Opening on a headline number with context',S(K('Briefing · Why this matters')+G('1fr 1.2fr',16,'<div style="display:flex;flex-direction:column;justify-content:center"><div class="big"'+E+' style="font-size:120px;line-height:1">87%</div><p'+E+' style="font-size:20px;margin:6px 0 0;opacity:.9;line-height:1.3">of customers name this as their biggest challenge.</p></div><div style="display:grid;gap:10px">'+C(L('Cost')+V('$1.2M lost each year to the problem',20),'14px 18px')+C(L('Trend')+V('Up 21% in two years, in every region',20),'14px 18px')+C(L('Gap')+V('Only 1 in 5 teams has a fix in place',20),'14px 18px')+'</div>','margin-top:6px')+'<div style="height:12px"></div>'+C(B('What we will cover')+UL(['What the data shows','Why the usual fixes fall short','A plan we can start this quarter'],17),'15px 22px')+FT(['Source: survey of 1,200 customers, 2026','Replace with your own source']) ),'Say the number, pause, then ask what the room expects the cause to be. Always replace the sample source.'];

var SS=function(i,x){return '<div class="s" style="padding:56px 72px;'+(x||'')+'">'+i+'</div>'};
var BAR='<i class="bar"></i>';
var BY=function(t,m){return '<p'+E+' style="font-size:18px;opacity:.75;margin:'+(m||'16px 0 0')+'">'+t+'</p>'};
var BG=function(t,f){return '<h1'+E+' style="font-size:'+f+'px;margin:0 0 10px;line-height:1.05">'+t+'</h1>'};

D.ps0=['Clean title','Simple title with subtitle and presenter',SS(K('Presentation')+H('Presentation title',64)+P('Subtitle: one line on what this is about',26,'0 0 14px')+BAR+BY('Your name · Role · 24 October 2026')),'Say your name, the topic and how long you will take.'];
D.ps1=['Centred title','Simple centred cover',SS(K('Annual meeting')+BG('Presentation title',62)+P('A short line that tells people why they are here',24,'0 0 18px')+'<div style="width:90px;height:3px;background:var(--ac);margin:0 0 16px"></div>'+BY('Your name · Role','0')+BY('24 October 2026','4px 0 0'),'text-align:center;align-items:center'),'Pause on the title for a moment, then welcome the room.'];
D.ps2=['Year and title','Simple cover with a large year',SS(G('auto 1fr',40,'<div class="big"'+E+' style="font-size:150px;line-height:1">2026</div><div>'+K('Report')+H('Presentation title',48)+P('Subtitle or one-line summary',22,'0 0 10px')+BY('Your name · Department','0')+'</div>','align-items:center')),'Name the year and the scope in your first sentence.'];
D.ps3=['Statement opener','Simple opener with one key sentence',SS(K('Our starting point')+'<h1'+E+' style="font-size:50px;margin:0 0 18px;line-height:1.15">One clear sentence that states the main message of this talk.</h1>'+BAR+BY('Your name · Role · Date')),'Say the sentence slowly. Everything after it should support it.'];
D.ps4=['Title and details','Simple split cover with a details card',SS(G('1.3fr 1fr',36,'<div>'+K('Briefing')+H('Presentation title',52)+P('A short subtitle that sets the topic',22,'0 0 0')+'</div><div style="display:grid;gap:10px">'+F('Presenter','Your name')+F('Date','24 October 2026')+F('Event','Team meeting')+'</div>','align-items:center')),'Introduce yourself using the card, then go straight to the topic.'];
Object.keys(D).forEach(function(k){T[k]={n:'Pro opener · '+D[k][0],c:'Pro openers',h:D[k][2],sn:D[k][3]}});
window.SFPRO=[
['po0','Executive opening','Title, a decision line, three fact boxes (audience, decision, time), a timed agenda and a presenter card with contact.','Leadership reviews','Detailed'],
['po1','Project kickoff pack','Project name and goal, four fact boxes (owner, start, budget, status), scope in and out, and four dated milestones.','Project launches','Detailed'],
['po2','Investor pitch opener','Company and one-line pitch, four headline figures (market, growth, customers, raise), plus problem, solution and why now.','Pitches','Detailed'],
['po3','Research opener','Long title, authors and affiliation, three boxes (question, method, key result), outline and funding line.','Papers and thesis talks','Detailed'],
['po4','Training session opener','Session title, three learning objectives, a four-row timetable, and trainer, materials and prerequisite.','Training and lessons','Detailed'],
['po5','Conference keynote','Talk title and promise, a speaker card with bio, three takeaways, plus session, time and hashtag.','Conference talks','Detailed'],
['po6','Board briefing','Decision paper title, purpose, decision and recommendation boxes, three options with cost, and pre-read details.','Board and committee papers','Detailed'],
['po7','Product launch','Product name and tagline, three numbered features, and release date, platforms, price and availability.','Launches','Detailed'],
['po8','Team meeting opener','Meeting goal, a timed agenda, facilitator, notes and decisions boxes, and an attendee line.','Team meetings','Detailed'],
['po9','Data-led opener','One very large percentage with context, three supporting facts, a what-we-cover list and a source line.','Data-led talks','Detailed'],
['ps0','Clean title','A kicker, large title, one-line subtitle, accent bar and a presenter line. Nothing else.','Any talk','Simple'],
['ps1','Centred title','Centred kicker, title, subtitle, short rule, name, role and date.','Formal events','Simple'],
['ps2','Year and title','A large year beside the title, subtitle and department.','Annual reports','Simple'],
['ps3','Statement opener','One key sentence in large type with the presenter line under it.','Message-first talks','Simple'],
['ps4','Title and details','Title and subtitle on the left, a small card stack with presenter, date and event.','Meetings and briefings','Simple']
];
}catch(e){console.error('pro openers',e)}})();
;
/* JS#217 (L24585-24609) */
(function(){try{
var PICK=window.SFPRO;
var gal=document.getElementById('gal'),nav=document.getElementById('gnav');if(!gal||!nav)return;
var b=document.createElement('button');b.id='strt';b.type='button';b.setAttribute('aria-expanded','false');
b.innerHTML='<span class="pl">★</span><span><b>Starting slides</b><small>15 professional openers: 10 detailed and 5 simple, all with speaker notes. Tap one to add it</small></span>';
var pn=document.createElement('div');pn.id='strp';
var anchor=document.getElementById('blk');(anchor||nav).after?0:0;
nav.before(b);nav.before(pn);
function k(){var w=pn.querySelector('.th');var f=w?w.clientWidth/SFW:0;if(f)pn.style.setProperty('--k',f)}
function build(){pn.textContent='';PICK.forEach(function(x){var t=T[x[0]];if(!t)return;
 var c=document.createElement('button');c.type='button';c.className='sc';c.dataset.k=x[0];
 c.innerHTML='<div class="th"><div class="slide">'+t.h.replace(/ contenteditable="true"/g,'')+'</div></div><b></b><small></small><em></em>';
 c.querySelector('b').textContent=x[1];c.querySelector('small').textContent=x[2];c.querySelector('em').textContent=(x[4]?x[4]+' · ':'')+'Best for: '+x[3]+' · tap to add';
 c.onclick=function(){var tk=T[x[0]],cs=deck.slides[cur],th=cs&&cs.th,sub=function(h){return(tk.sub||[]).reduce(function(r,a){return r.split(a[0]).join(a[1])},h)};
  var ns={h:sub(tk.h)};if(tk.sn)ns.n=sub(tk.sn);if(th)ns.th=th;
  var only=deck.slides.length===1&&/^\s*<div class="s"><\/div>\s*$/.test(deck.slides[0].h||'');
  if(only){deck.slides.splice(0,1,ns);gal.classList.remove('on');go(0);render()}
  else{deck.slides.splice(cur+1,0,ns);gal.classList.remove('on');go(cur+1)}};
 pn.appendChild(c)});requestAnimationFrame(k)}
var built=0;
b.onclick=function(){var on=!pn.classList.contains('on');if(on&&!built){build();built=1}pn.classList.toggle('on',on);b.setAttribute('aria-expanded',on);if(on){k();setTimeout(k,60);pn.scrollIntoView({block:'nearest'})}};
var add=document.getElementById('add');if(add)add.addEventListener('click',function(){pn.classList.remove('on');b.setAttribute('aria-expanded','false')});
}catch(e){console.error('starting slides',e)}})();
;
/* JS#218 (L24624-24661) */
(function(){try{
var PICK=[
['hsm0','Business dashboard','Four headline figures with trend arrows, plus six labelled lines of detail (revenue, margin, customers, sales cycle, team, outlook).','Quarterly reviews'],
['hsm4','Executive brief','The same four figures, four short findings and a "Next actions" list of four items.','Leadership updates'],
['hsm7','Risk and actions','A risk table with level and plan for each risk, an actions list and a figures strip.','Risk reviews'],
['hwr1','Three-column report','Three headed text blocks (context, diagnosis and more) set in columns for long reading.','Written reports'],
['hwr5','Report with footnotes','Long numbered paragraphs with footnote markers, laid out like a printed report.','Formal write-ups'],
['hsm2','Table and strip','A region table with revenue, growth and status, a total row, and a strip of four headline figures.','Regional results'],
['hsm5','Progress board','Six topics, each with a percentage bar and a one-line finding.','Progress updates'],
['hsm9','Scorecard grid','Six scored areas as a grid, each with a score out of 100 and a one-line note.','Scorecards'],
['hsm6','Timeline six steps','Six numbered steps in order, each with a short heading and a one-line result.','Step-by-step reviews'],
['hwr4','Long case study','Case-study label, title, a one-line conclusion and long headed paragraphs, starting with the challenge.','Case studies']
];
var gal=document.getElementById('gal'),nav=document.getElementById('gnav'),st=document.getElementById('strt'),sp=document.getElementById('strp');if(!gal||!nav)return;
var b=document.createElement('button');b.id='hvy';b.type='button';b.setAttribute('aria-expanded','false');
b.innerHTML='<span class="pl">▦</span><span><b>Heavy detail slides</b><small>10 dense slides with figures, tables and long text. Tap one to add it</small></span>';
var pn=document.createElement('div');pn.id='hvp';
var after=sp||st;if(after)after.after(b);else nav.before(b);b.after(pn);
function k(){var w=pn.querySelector('.th');var f=w?w.clientWidth/SFW:0;if(f)pn.style.setProperty('--k',f)}
function build(){pn.textContent='';PICK.forEach(function(x){var t=T[x[0]];if(!t)return;
 var c=document.createElement('button');c.type='button';c.className='sc';c.dataset.k=x[0];
 c.innerHTML='<div class="th"><div class="slide">'+t.h.replace(/ contenteditable="true"/g,'')+'</div></div><b></b><small></small><em></em>';
 c.querySelector('b').textContent=x[1];c.querySelector('small').textContent=x[2];c.querySelector('em').textContent=(x[4]?x[4]+' · ':'')+'Best for: '+x[3]+' · tap to add';
 c.onclick=function(){var tk=T[x[0]],cs=deck.slides[cur],th=cs&&cs.th,sub=function(h){return(tk.sub||[]).reduce(function(r,a){return r.split(a[0]).join(a[1])},h)};
  var ns={h:sub(tk.h)};if(tk.sn)ns.n=sub(tk.sn);if(th)ns.th=th;
  var only=deck.slides.length===1&&/^\s*<div class="s"><\/div>\s*$/.test(deck.slides[0].h||'');
  if(only){deck.slides.splice(0,1,ns);gal.classList.remove('on');go(0);render()}
  else{deck.slides.splice(cur+1,0,ns);gal.classList.remove('on');go(cur+1)}};
 pn.appendChild(c)});requestAnimationFrame(k)}
var built=0;
b.onclick=function(){var on=!pn.classList.contains('on');if(on&&!built){build();built=1}
 if(on&&sp){sp.classList.remove('on');if(st)st.setAttribute('aria-expanded','false')}
 pn.classList.toggle('on',on);b.setAttribute('aria-expanded',on);if(on){k();setTimeout(k,60);b.scrollIntoView({block:'start'})}};
if(st)st.addEventListener('click',function(){if(sp&&sp.classList.contains('on')){pn.classList.remove('on');b.setAttribute('aria-expanded','false')}});
var add=document.getElementById('add');if(add)add.addEventListener('click',function(){pn.classList.remove('on');b.setAttribute('aria-expanded','false')});
}catch(e){console.error('heavy slides',e)}})();
;
/* JS#219 (L24676-24759) */
(function(){try{
var E=' contenteditable="true"';
var K=function(t){return '<b'+E+' style="display:block;font-size:13px;letter-spacing:4px;text-transform:uppercase;color:var(--ac);margin-bottom:6px">'+t+'</b>'};
var H=function(t,f){return '<h1'+E+' style="font-size:'+f+'px;margin:0 0 8px;line-height:1.08">'+t+'</h1>'};
var P=function(t,f,m){return '<p'+E+' style="font-size:'+f+'px;opacity:.85;margin:'+(m||'0 0 12px')+';line-height:1.3">'+t+'</p>'};
var C=function(inner,pad,x){return '<div class="card" style="padding:'+(pad||'14px 18px')+';'+(x||'')+'">'+inner+'</div>'};
var L=function(t){return '<b'+E+' style="display:block;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--ac);margin-bottom:2px">'+t+'</b>'};
var V=function(t,f){return '<div'+E+' style="font-size:'+(f||21)+'px;font-weight:600;line-height:1.25">'+t+'</div>'};
var F=function(l,v){return C(L(l)+V(v),'13px 18px')};
var G=function(n,gap,inner,x){return '<div style="display:grid;grid-template-columns:'+n+';gap:'+gap+'px;'+(x||'')+'">'+inner+'</div>'};
var UL=function(a,f){return '<ul'+E+' style="font-size:'+(f||17)+'px;line-height:1.4;padding-left:20px;margin:0">'+a.map(function(i){return '<li style="font-size:'+(f||17)+'px;margin:0 0 3px">'+i+'</li>'}).join('')+'</ul>'};
var OL=function(a,f){return '<ol'+E+' style="font-size:'+(f||17)+'px;line-height:1.4;padding-left:22px;margin:0">'+a.map(function(i){return '<li style="font-size:'+(f||17)+'px;margin:0 0 3px">'+i+'</li>'}).join('')+'</ol>'};
var B=function(t,f){return '<h3'+E+' style="margin:0 0 7px;font-size:'+(f||22)+'px">'+t+'</h3>'};
var KP=function(n,l,d){return C('<div class="big"'+E+' style="font-size:44px;line-height:1.1">'+n+'</div><b'+E+' style="font-size:13px;display:block">'+l+'</b><span'+E+' style="font-size:12px;color:var(--ac2)">'+d+'</span>','13px 18px','text-align:center')};
var S=function(inner){return '<div class="s" style="justify-content:flex-start;padding:36px 52px 28px">'+inner+'</div>'};
var FT=function(t){return '<div'+E+' style="position:absolute;left:52px;right:52px;bottom:16px;font-size:13px;opacity:.6;display:flex;justify-content:space-between"><span>'+t[0]+'</span><span>'+t[1]+'</span></div>'};

var TH=function(t){return '<h1'+E+' style="font-size:60px;margin:0 0 8px;line-height:1.05">'+t+'</h1>'};
var D={};
D.en0=['Summary and next steps','Closing recap with takeaways and an action table',S(K('Summary · Next steps')+H('What we covered and what happens next',42)+G('repeat(3,1fr)',16,C('<div class="big"'+E+' style="font-size:38px">01</div>'+V('Takeaway one: the main finding in one line',18),'14px 18px')+C('<div class="big"'+E+' style="font-size:38px">02</div>'+V('Takeaway two: what it means for us',18),'14px 18px')+C('<div class="big"'+E+' style="font-size:38px">03</div>'+V('Takeaway three: the risk to watch',18),'14px 18px'))+'<div style="height:16px"></div>'+C(B('Next steps')+'<table'+E+' style="width:100%;font-size:17px;border-collapse:collapse;line-height:1.6"><tr style="color:var(--ac);font-size:13px;letter-spacing:2px;text-transform:uppercase"><td>Action</td><td>Owner</td><td>Due</td></tr><tr><td>Confirm the plan with finance</td><td>Name A</td><td>30 Oct</td></tr><tr><td>Start the pilot</td><td>Name B</td><td>10 Nov</td></tr><tr><td>Report back to the group</td><td>Name C</td><td>5 Dec</td></tr></table>','14px 22px')+FT(['Questions: name@company.com','Summary']) ),'Repeat the three takeaways in the same words you used earlier. Then read each next step with its owner and date, and ask owners to confirm.'];
D.en1=['The ask and decision','Closing on the decision you need',S(K('Decision needed')+H('What we need from you today',44)+P('One sentence: the decision, the deadline and what happens if we wait.',22,'0 0 14px')+C('<div class="big"'+E+' style="font-size:44px;line-height:1.1">Approve option B</div><div'+E+' style="font-size:19px;opacity:.85;margin-top:4px">$1.2M in two stages, with a review gate after stage one.</div>','18px 24px')+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,F('Deadline','30 November')+F('If we wait','Launch slips to Q2')+F('Owner','Name, Role'))+'<div style="height:16px"></div>'+C(L('Why now')+'<div'+E+' style="font-size:17px;line-height:1.4">Supplier prices are fixed until 30 November, and the pilot team is free until January.</div>','12px 18px')+FT(['Decision by 30 Nov','Contact: name@company.com']) ),'End on the ask. Say the decision, the deadline and the cost of waiting, then stop talking and let people answer.'];
D.en2=['Thank you and contact','Thank-you slide with contacts and resources',S('<div style="height:8px"></div>'+K('Thank you')+TH('Thank you')+P('Questions, feedback and ideas are welcome. Here is how to reach me and where to find everything we covered.',21,'0 0 18px')+G('repeat(4,1fr)',12,F('Email','name@company.com')+F('Phone','+00 000 000 0000')+F('Web','company.com/project')+F('Handle','@yourname'))+'<div style="height:16px"></div>'+G('1fr 1fr',16,C(B('Resources')+UL(['Slides and notes: link','Data and sources: link','Recording: link'],17),'14px 22px')+C(B('Next contact')+'<div'+E+' style="font-size:17px;line-height:1.5">Follow-up email by Friday<br>Open office hour: Tuesday 14:00<br>Feedback form: link</div>','14px 22px'))+FT(['Your name · Role · Company','24 October 2026']) ),'Leave this slide up during questions. Say where the slides can be found and when you will follow up.'];
D.en3=['Questions and key messages','Q&A slide that repeats the key messages',S(K('Questions')+H('Questions and discussion',46)+P('Before we open the floor, the three messages to take away.',20,'0 0 12px')+G('repeat(3,1fr)',16,C(L('Message 1')+V('The problem is bigger and costs more than we thought',18),'14px 18px')+C(L('Message 2')+V('Option B is the lowest-risk way to start',18),'14px 18px')+C(L('Message 3')+V('We can begin in November with the current team',18),'14px 18px'))+'<div style="height:16px"></div>'+G('1.2fr 1fr',16,C(B('Backup slides ready')+UL(['Cost model and assumptions','Risk register','Timeline detail','Customer evidence'],17),'14px 22px')+'<div style="display:grid;gap:10px">'+F('Ask me about','Costs, risks, timing')+F('After the session','name@company.com')+'</div>')+FT(['Questions welcome','Backup slides follow']) ),'Say the three messages once more, then invite questions. Keep the backup list in view so you can jump to a slide fast.'];
D.en4=['Project close-out','Close-out with results, lessons and handover',S(K('Project close-out')+H('Project name: results and handover',40)+G('repeat(4,1fr)',12,KP('100%','Delivered','all 12 milestones')+KP('-8%','Cost','vs budget')+KP('2 wks','Early','finished before deadline')+KP('4.6/5','Satisfaction','user survey, n = 180'))+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,C(B('Went well',19)+UL(['Weekly demos kept scope clear','Pilot users gave fast feedback','Early risk review'],16),'14px 18px')+C(B('To improve',19)+UL(['Start training earlier','Fewer hand-offs','Document decisions sooner'],16),'14px 18px')+C(B('Handover',19)+UL(['Owner: Name, Operations','Support from 1 Dec','Review at 90 days'],16),'14px 18px'))+FT(['Closed 24 October 2026','Archive: link']) ),'Open with the delivery and budget numbers, then lessons. Name the new owner and the first review date so nothing is left open.'];

var SS=function(i,x){return '<div class="s" style="padding:56px 72px;'+(x||'')+'">'+i+'</div>'};
var BAR='<i class="bar"></i>';
var BY=function(t,m){return '<p'+E+' style="font-size:18px;opacity:.75;margin:'+(m||'16px 0 0')+'">'+t+'</p>'};
var BG=function(t,f){return '<h1'+E+' style="font-size:'+f+'px;margin:0 0 10px;line-height:1.05">'+t+'</h1>'};

D.en5=['Roadmap: next 90 days','Closing roadmap with three phases',S(K('Roadmap')+H('Our next 90 days',44)+G('repeat(3,1fr)',16,C(B('Days 1 to 30',20)+UL(['Confirm scope and owners','Set up tools and access','Brief the pilot group'],16),'16px 20px')+C(B('Days 31 to 60',20)+UL(['Run the pilot','Weekly check-ins','Fix the top three issues'],16),'16px 20px')+C(B('Days 61 to 90',20)+UL(['Measure the results','Decide on rollout','Report to leadership'],16),'16px 20px'))+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,F('Owner','Name, Role')+F('Budget','$250k')+F('Review date','20 January'))+FT(['Roadmap v1','Contact: name@company.com']) ),'Walk the three phases left to right. End on the review date so everyone knows when the next decision is.'];
D.en6=['Call to action','Closing call to action with steps and sign-up',S(K('Call to action')+H('Join the pilot by 15 November',44)+P('One sentence on what people get and why it is worth doing now.',20,'0 0 14px')+G('1.2fr 1fr',16,C(B('How to join')+OL(['Reply to the invitation email','Pick a start slot','Join the 30-minute setup call'],17),'16px 22px')+C(L('Scan to sign up')+'<div'+E+' style="margin-top:6px;height:110px;border:2px dashed var(--ac);border-radius:10px;display:grid;place-items:center;font-size:18px;opacity:.8">QR code or link</div>','16px 22px'))+'<div style="height:16px"></div>'+G('repeat(3,1fr)',16,F('Deadline','15 November')+F('Time needed','30 minutes')+F('Questions','name@company.com'))+FT(['Places are limited','Sign up: link']) ),'Ask for one clear action. Show the sign-up and leave this slide up while people scan.'];
D.en7=['Resources and links','Closing slide listing where everything is',S(K('Resources')+H('Where to find everything',44)+P('Keep this slide for the end so people can photograph it.',20,'0 0 14px')+G('repeat(2,1fr)',16,C(L('Slides and notes')+V('company.com/slides',20)+'<div'+E+' style="font-size:15px;opacity:.75">Updated after the session</div>','16px 22px')+C(L('Data and sources')+V('company.com/data',20)+'<div'+E+' style="font-size:15px;opacity:.75">Spreadsheet and method note</div>','16px 22px')+C(L('Recording')+V('company.com/recording',20)+'<div'+E+' style="font-size:15px;opacity:.75">Available within 24 hours</div>','16px 22px')+C(L('Feedback form')+V('company.com/feedback',20)+'<div'+E+' style="font-size:15px;opacity:.75">Takes two minutes</div>','16px 22px'))+FT(['Your name · name@company.com','Replace the links']) ),'Tell people which link matters most and when each item will be live.'];
D.en8=['Results recap','Closing recap with figures and a conclusion',S(K('Results recap')+H('The results in four numbers',44)+G('repeat(4,1fr)',12,KP('+18%','Revenue','vs last quarter')+KP('42%','Margin','held flat')+KP('1,240','New accounts','up 9%')+KP('2.1%','Churn','down 0.6 pt'))+'<div style="height:16px"></div>'+G('1.2fr 1fr',16,C(B('What it means')+UL(['Growth came from repeat customers','Costs stayed under control','Support is the next constraint'],17),'16px 22px')+C(L('Conclusion')+V('We can grow further if we add support capacity first.',20),'16px 22px'))+FT(['Source: internal reporting, Q3','Replace with your own data']) ),'Say the four numbers, then the conclusion. Keep the source line current.'];
D.en9=['Risks and open questions','Closing slide on risks and what is still open',S(K('Risks and open questions')+H('What could go wrong, and what is still open',36)+C('<table'+E+' style="width:100%;font-size:17px;border-collapse:collapse;line-height:1.6"><tr style="color:var(--ac);font-size:13px;letter-spacing:2px;text-transform:uppercase"><td>Risk</td><td>Level</td><td>What we will do</td></tr><tr><td>Supplier delay</td><td>High</td><td>Second source by November</td></tr><tr><td>Staff availability</td><td>Medium</td><td>Backfill two roles</td></tr><tr><td>Budget overrun</td><td>Low</td><td>Monthly cost review</td></tr></table>','14px 22px')+'<div style="height:16px"></div>'+G('1.2fr 1fr',16,C(B('Still open')+UL(['Final vendor choice','Training dates','Rollout region order'],17),'16px 22px')+'<div style="display:grid;gap:10px">'+F('Owner of follow-up','Name, Role')+F('Next review','12 November')+'</div>')+FT(['Risk register: link','Updated weekly']) ),'Be honest about open items. Name one owner and one date for follow-up.'];
D.se0=['Thank you','Simple thank-you slide',SS(BG('Thank you',88)+P('Questions and feedback are welcome.',26,'0 0 14px')+BAR+BY('Your name · name@company.com')),'Thank the audience and say how to reach you.'];
D.se1=['Questions?','Simple questions slide',SS(BG('Questions?',88)+P('Thank you for your time.',26,'0 0 18px')+'<div style="width:90px;height:3px;background:var(--ac);margin:0 0 16px"></div>'+BY('name@company.com','0'),'text-align:center;align-items:center'),'Leave this up during discussion.'];
D.se2=['Key takeaway','Simple closing on one takeaway',SS(K('Remember this')+'<h1'+E+' style="font-size:52px;margin:0 0 18px;line-height:1.15">One sentence that you want everyone to leave with.</h1>'+BAR+BY('Your name · name@company.com')),'Repeat the takeaway in the same words, then thank the audience.'];
D.se3=['Next step','Simple closing on one action',SS(K('Next step')+BG('Start the pilot on 10 November',52)+P('One line on what this needs from the team.',22,'0 0 16px')+G('repeat(3,1fr)',12,F('Owner','Name')+F('Date','10 November')+F('Contact','name@company.com'))),'Name the owner and date aloud.'];
D.se4=['Contact card','Simple thank-you with a contact card',SS(G('1.2fr 1fr',36,'<div>'+BG('Thank you',68)+P('Get in touch any time after the session.',22,'0 0 0')+'</div><div style="display:grid;gap:10px">'+F('Email','name@company.com')+F('Phone','+00 000 000 0000')+F('Web','company.com')+'</div>','align-items:center')),'Point to the contact card and invite follow-up.'];
Object.keys(D).forEach(function(k){T[k]={n:'Pro ending · '+D[k][0],c:'Pro endings',h:D[k][2],sn:D[k][3]}});
var PICK=[
['en0','Summary and next steps','Title, three numbered takeaways, and a next-steps table with action, owner and due date.','Recaps and wrap-ups','Detailed'],
['en1','The ask and decision','The decision in large type with cost, deadline, what happens if you wait, owner and why now.','Approvals and asks','Detailed'],
['en2','Thank you and contact','Thank you, four contact boxes (email, phone, web, handle), a resources list and next-contact details.','Any talk','Detailed'],
['en3','Questions and key messages','Three key messages repeated, a backup-slide list, and where to ask follow-ups.','Q&A','Detailed'],
['en4','Project close-out','Four result figures, went-well, to-improve and handover lists, and the close date.','Project reviews','Detailed'],
['en5','Roadmap: next 90 days','Three phases (days 1 to 30, 31 to 60, 61 to 90) with actions, plus owner, budget and review date.','Plans and proposals','Detailed'],
['en6','Call to action','A deadline headline, three numbered steps, a sign-up box for a QR code or link, and deadline, time and contact.','Sign-ups and invitations','Detailed'],
['en7','Resources and links','Four link boxes (slides, data, recording, feedback form), each with a note, and a contact footer.','Workshops and trainings','Detailed'],
['en8','Results recap','Four result figures, a what-it-means list, a conclusion box and a source line.','Reviews','Detailed'],
['en9','Risks and open questions','A risk table with level and action, a still-open list, follow-up owner and next review.','Project updates','Detailed'],
['se0','Thank you','A very large thank-you, one line, accent bar, and name and email.','Any talk','Simple'],
['se1','Questions?','Centred large question title, a thank-you line and an email.','Q&A','Simple'],
['se2','Key takeaway','One sentence takeaway in large type with name and email.','Message-first talks','Simple'],
['se3','Next step','One action as a large headline with owner, date and contact boxes.','Action-led endings','Simple'],
['se4','Contact card','Thank you on the left and a card stack with email, phone and web.','Networking events','Simple']
];
var gal=document.getElementById('gal'),nav=document.getElementById('gnav');if(!gal||!nav)return;
var others=function(){return ['strp','hvp'].map(function(i){return document.getElementById(i)}).filter(Boolean)};
var b=document.createElement('button');b.id='enb';b.type='button';b.setAttribute('aria-expanded','false');
b.innerHTML='<span class="pl">🏁</span><span><b>Ending slides</b><small>15 professional endings: 10 detailed and 5 simple, all with speaker notes. Tap one to add it</small></span>';
var pn=document.createElement('div');pn.id='enp';
var after=document.getElementById('hvp')||document.getElementById('hvy')||document.getElementById('strp')||document.getElementById('strt');if(after)after.after(b);else nav.before(b);b.after(pn);
function k(){var w=pn.querySelector('.th');var f=w?w.clientWidth/SFW:0;if(f)pn.style.setProperty('--k',f)}
function build(){pn.textContent='';PICK.forEach(function(x){var t=T[x[0]];
 var c=document.createElement('button');c.type='button';c.className='sc';c.dataset.k=x[0];
 c.innerHTML='<div class="th"><div class="slide">'+t.h.replace(/ contenteditable="true"/g,'')+'</div></div><b></b><small></small><em></em>';
 c.querySelector('b').textContent=x[1];c.querySelector('small').textContent=x[2];c.querySelector('em').textContent=(x[4]?x[4]+' · ':'')+'Best for: '+x[3]+' · tap to add';
 c.onclick=function(){var cs=deck.slides[cur],th=cs&&cs.th,ns={h:t.h,n:t.sn};if(th)ns.th=th;
  var only=deck.slides.length===1&&/^\s*<div class="s"><\/div>\s*$/.test(deck.slides[0].h||'');
  if(only){deck.slides.splice(0,1,ns);gal.classList.remove('on');go(0);render()}
  else{deck.slides.splice(cur+1,0,ns);gal.classList.remove('on');go(cur+1)}};
 pn.appendChild(c)});requestAnimationFrame(k)}
var built=0;
b.onclick=function(){var on=!pn.classList.contains('on');if(on&&!built){build();built=1}
 if(on)others().forEach(function(o){o.classList.remove('on')});
 ['strt','hvy'].forEach(function(i){var e=document.getElementById(i);if(e&&on)e.setAttribute('aria-expanded','false')});
 pn.classList.toggle('on',on);b.setAttribute('aria-expanded',on);if(on){k();setTimeout(k,60);b.scrollIntoView({block:'start'})}};
['strt','hvy'].forEach(function(i){var e=document.getElementById(i);if(e)e.addEventListener('click',function(){pn.classList.remove('on');b.setAttribute('aria-expanded','false')},true)});
var add=document.getElementById('add');if(add)add.addEventListener('click',function(){pn.classList.remove('on');b.setAttribute('aria-expanded','false')});
}catch(e){console.error('ending slides',e)}})();
;
/* JS#220 (L24768-24820) */
(function(){try{
var box=document.getElementById('stagebox');if(!box)return;
var pill=document.createElement('div');pill.id='rzp';pill.setAttribute('role','group');pill.setAttribute('aria-label','Resize the selected item');
pill.innerHTML='<button type="button" id="rzm" aria-label="Make smaller" title="Make smaller">\u2212</button><button type="button" id="rzv" title="Tap to reset size" aria-label="Reset size">100%</button><button type="button" id="rzpl" aria-label="Make bigger" title="Make bigger">+</button>';
var grip=document.createElement('div');grip.id='rzg';grip.title='Drag to resize';grip.setAttribute('aria-label','Drag to resize the selected item');grip.textContent='\u2922';
box.appendChild(pill);box.appendChild(grip);
var chip=pill.querySelector('#rzv');
var isFx=function(){return sel&&sel.classList&&sel.classList.contains('fx')};
function apply(f){
 if(!sel||!sel.isConnected)return;
 if(isFx()){var w=sel.offsetWidth,h=sel.offsetHeight;sel.style.width=Math.max(40,Math.round(w*f))+'px';sel.style.height=Math.max(30,Math.round(h*f))+'px';
  if(!sel.querySelector('img')){var fs=parseFloat(getComputedStyle(sel).fontSize);if(fs)sel.style.fontSize=Math.max(8,Math.round(fs*f*10)/10)+'px'}}
 else{var z=Math.min(5,Math.max(.2,(+sel.dataset.z||1)*f)),x=+sel.dataset.x||0,y=+sel.dataset.y||0;sel.dataset.z=z;sel.dataset.x=x;sel.dataset.y=y;sel.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'}
 place();
}
function label(){if(!sel)return;chip.textContent=isFx()?Math.round(sel.offsetWidth)+' px':Math.round((+sel.dataset.z||1)*100)+'%'}
function place(){
 if(!sel||!sel.isConnected||!(sel.closest&&sel.closest('#frame'))){if(pill.style.display!=='none'){pill.style.display='none';grip.style.display='none'}return}
 var r=sel.getBoundingClientRect(),b=box.getBoundingClientRect();
 pill.style.display='flex';grip.style.display='flex';label();
 var pw=pill.offsetWidth,ph=pill.offsetHeight;
 var left=Math.min(b.width-pw-2,Math.max(2,r.left-b.left));
 var top=r.bottom-b.top+8;if(top+ph>b.height-2)top=Math.max(2,r.bottom-b.top-ph-8);
 pill.style.left=left+'px';pill.style.top=top+'px';
 grip.style.left=Math.min(b.width-36,Math.max(0,r.right-b.left-17))+'px';
 grip.style.top=Math.min(b.height-36,Math.max(0,r.bottom-b.top-17))+'px';
}
var _h=hpos;hpos=function(){_h.apply(this,arguments);place()};
/* tap = one step; hold = keep going */
var tm=0,iv=0;
function stop(){clearTimeout(tm);clearInterval(iv);tm=iv=0;try{commit()}catch(e){}}
function bind(btn,f){
 btn.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();if(!sel)return;if(sel.dataset&&sel.dataset.lock){return}apply(f);tm=setTimeout(function(){iv=setInterval(function(){apply(f)},90)},380);try{btn.setPointerCapture(e.pointerId)}catch(_){}});
 ['pointerup','pointercancel'].forEach(function(ev){btn.addEventListener(ev,function(){if(tm||iv)stop()})});
 btn.addEventListener('click',function(e){e.stopPropagation();if(e.detail===0){apply(f);try{commit()}catch(_){}}});
}
bind(pill.querySelector('#rzm'),1/1.08);bind(pill.querySelector('#rzpl'),1.08);
chip.addEventListener('click',function(e){e.stopPropagation();if(!sel||isFx())return;sel.dataset.z=1;sel.style.transform='translate('+(+sel.dataset.x||0)+'px,'+(+sel.dataset.y||0)+'px) scale(1)';place();try{commit()}catch(_){}});
pill.addEventListener('pointerdown',function(e){e.stopPropagation()});
/* drag the corner grip to resize smoothly */
var g=null;
grip.addEventListener('pointerdown',function(e){if(!sel||(sel.dataset&&sel.dataset.lock))return;e.preventDefault();e.stopPropagation();var r=sel.getBoundingClientRect();
 g={x:e.clientX,y:e.clientY,d:Math.max(80,r.width+r.height),z:+sel.dataset.z||1,w:sel.offsetWidth,h:sel.offsetHeight,fs:parseFloat(getComputedStyle(sel).fontSize)||0,fx:isFx()};try{grip.setPointerCapture(e.pointerId)}catch(_){}});
grip.addEventListener('pointermove',function(e){if(!g||!sel)return;var f=Math.min(5,Math.max(.2,1+((e.clientX-g.x)+(e.clientY-g.y))/g.d));
 if(g.fx){sel.style.width=Math.max(40,Math.round(g.w*f))+'px';sel.style.height=Math.max(30,Math.round(g.h*f))+'px';if(!sel.querySelector('img')&&g.fs)sel.style.fontSize=Math.max(8,Math.round(g.fs*f*10)/10)+'px'}
 else{var z=Math.min(5,Math.max(.2,g.z*f)),x=+sel.dataset.x||0,y=+sel.dataset.y||0;sel.dataset.z=z;sel.dataset.x=x;sel.dataset.y=y;sel.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'}
 place()});
['pointerup','pointercancel'].forEach(function(ev){grip.addEventListener(ev,function(){if(g){g=null;try{commit()}catch(_){}}})});
window.addEventListener('resize',function(){setTimeout(place,50)});
place();
}catch(e){console.error('resize controls',e)}})();
