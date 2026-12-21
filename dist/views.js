
'use strict';
let member=-1,day='',alertView=0,planMode=0,wpPending=null;
const alertList=()=>alerts(scoped(),db);
const byDate=(a,b)=>a.due.localeCompare(b.due)||a.id-b.id;
const dateName=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const queueFor=i=>scoped().filter(t=>i===-1||t.phase<3&&assignee(t)===i);
const memberFilter=()=>`<select id="member" aria-label="Current assignee">${opt(-1,'Whole team',member)+options(team,member)}</select>`;
const listRow=t=>`<div class="job">
 <div class="jobname"><button class="link" data-do="open:${t.id}">${esc(t.name)}</button><small>${esc(entities[t.entity])} · ${t.phase===2?'Review':t.phase===3?'Signed off':'Prepare'}${t.phase<3?' · '+duration(effort(t)):''}</small></div>
 <span class="${late(t)?'late':''}">${fmt(t.due)}</span>${person(t.phase===3?t.reviewer:assignee(t))}
 ${badge(taskStatus(month(),t))}
 ${t.phase<3?b('Reassign','delegate:'+t.id,'','plain'):b('View','open:'+t.id,'','plain')}</div>`;
function workView(){
 const info=team.map((_,i)=>workload(scoped(),i)),max=Math.max(1,...info.map(v=>v.minutes+v.later));
 const list=queueFor(member).filter(t=>t.phase<3).sort(byDate);
 const sumNow=sum(info,v=>v.minutes),future=sum(info,v=>v.later);
 return `<div class="surface load">
 <div class="pair"><div><h2>${duration(sumNow)} assigned</h2><small>Plus ${duration(future)} of reviews once work is submitted</small></div>
 <div class="legend"><span>Preparation</span><span>Review</span><span>Future review</span></div></div>
 ${info.map(v=>`<button class="loadrow ${member===v.i?'chosen':''}" data-do="person:${v.i}">${person(v.i,true)}
 <span class="meter">${[sum(v.prep,effort),sum(v.reviews,effort),v.later].map(n=>`<i style="width:${100*n/max}%"></i>`).join('')}</span>
 <span class="right"><b>${duration(v.minutes)}</b><small>${v.later?' + '+duration(v.later)+' later':''}</small></span>
 <span class="muted">${v.prep.length} prep · ${v.reviews.length} review</span></button>`).join('')}
 </div><p class="endline">Estimates cover the full current step, including blocked tasks. Select a team member to see their queue.</p>
 <div class="pair toolbar"><h3>${list.length} open tasks</h3>${memberFilter()}</div>
 <div class="surface">${list.map(listRow).join('')||'<div class="empty">No outstanding work.</div>'}</div>`
}
function calendarView(){
 const tasks=queueFor(member).filter(t=>!planMode||t.phase<3).sort(byDate);
 const unique=[...new Set(tasks.map(t=>t.due))];
 const end=deadline(db.period,0);
 const start=unique[0]||end,last=unique.at(-1)||end;
 let dt=plusDay(start,-((new Date(start).getUTCDay()+6)%7));
 const dates=[];
 do{dates.push(dt);dt=plusDay(dt,1)}while(dt<=last||dates.length%7);
 const list=tasks.filter(t=>!day||day===t.due);
 return `<div class="pair toolbar topbar"><div class="tools">${memberFilter()}<select id="planMode" aria-label="Calendar task status">${opt(0,'All tasks',planMode)+opt(1,'Open only',planMode)}</select></div>
 <div class="legend"><span>Open</span><span>Approved</span><span class="red">Overdue</span></div></div>
 <div class="surface calendar"><div class="week">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<b>${w}</b>`).join('')}</div>
 <div class="days">${dates.map(d=>{
 const entries=tasks.filter(t=>t.due===d),done=entries.filter(t=>t.phase===3).length;
 const special=holidays.has(d),isLate=entries.some(late);
 return `<button class="${special?'holiday ':''}${day===d?'chosen ':''}${d===today()?'today':''}" data-do="day:${d}" ${entries.length?'':'disabled'} aria-label="${dateName(d)} · ${entries.length} tasks">
 <span>${fmt(d)}</span>${entries.length?`<b class="${isLate?'late':''}">${entries.length}<span class="wide"> task${entries.length===1?'':'s'}</span></b><div class="meter"><i style="width:${100*(1-done/entries.length)}%;${isLate?'background:#ce5966':''}"></i><i style="width:${100*done/entries.length}%"></i></div>`:special?'<small>Holiday</small>':''}</button>`
 }).join('')}</div></div>
 <div class="pair toolbar"><h3>${day?dateName(day):'All deadlines'} · ${list.length}</h3>${day?b('Show all dates','day'):''}</div>
 <div class="surface">${list.map(listRow).join('')||'<div class="empty">No deadlines in this view.</div>'}</div>
 <p class="endline">Business days skip weekends and England and Wales bank holidays from December 2026 to December 2029. The calendar export includes the open tasks shown below the grid.</p>`
}
function alertViewBody(){
 const all=alertList(),groups=[all,all.filter(r=>r.to===db.actor||r.escalated&&db.lead===db.actor),all.filter(r=>r.escalated),all.filter(r=>!!unexplained(r.t))];
 const list=groups[alertView];
 return `<div class="tabs">${['Team inbox','For me','Escalated','Differences'].map((v,i)=>`<button class="${i===alertView?'active':''}" data-do="inbox:${i}">${v}<span>${groups[i].length}</span></button>`).join('')}</div>
 <p class="endline">Reminders appear ${db.remind} working day${db.remind===1?'':'s'} before the deadline. Late tasks escalate to ${esc(team[db.lead])} after ${db.grace} working day${db.grace===1?'':'s'}. All alerts stay in this workspace.</p>
 <div class="surface">${list.map(({t,reason,to,overdue,escalated})=>{
 const detail=[t.escalation, unexplained(t)?gbp(unexplained(t))+' difference':'',waiting(month(),t).length?'Waiting on '+waiting(month(),t).map(d=>d.name).join(', '):''].filter(Boolean).join(' · ');
 return `<div class="alertrow">
 <span class="badge ${overdue||escalated||unexplained(t)?'s5':t.phase===2?'s2':'s4'}">${ic(escalated?'alert':'clock')}${reason}</span>
 <div class="jobname">${b(t.name,'open:'+t.id,'','link')}<small>${esc(entities[t.entity])} · Due ${fmt(t.due)}${detail?' · '+esc(detail):''}</small></div>
 ${person(to)}${escalated?'<small>Lead · '+esc(short(db.lead))+'</small>':b('Escalate','escalate:'+t.id,'','plain')}</div>`
 }).join('')||'<div class="empty">No alerts in this view.</div>'}</div>`
}
function settingsView(){
 show('Workspace settings',`<h2>${esc(db.label)}</h2><p>${db.companies.length} entities · ${db.people.length} demo profiles</p>
 <label>Switch workspace<select id="space">${options(book.spaces.map(s=>s.label),book.active)}</select></label>
 <div class="tools">${b('New workspace','newSpace','plus','primary')}${b('Export snapshot','snapshot','download')}</div>
 <div class="box"><h3>Reminder rules</h3><label>Close lead<select id="lead">${options(team,db.lead)}</select></label>
 ${input('remind','Working days before due date',db.remind,'type="number" min="0" max="15"')}
 ${input('grace','Working days overdue before escalation',db.grace,'type="number" min="1" max="15"')}
 <p>Applies to all periods in this workspace. These alerts appear in the inbox. No message leaves your device.</p>${b('Save rules','rules','','primary')}</div>
 <h3>Offline use</h3><p>Keep one tab open. Each browser and file location may store separate data. A snapshot is an offline copy of this workspace including uploaded workbooks, invoice files and history. It is unencrypted. Use sample data only.</p>`)
}
function setupView(){
 show('Create workspace',`<h2>Set up your close</h2><p>Start a separate workspace without changing the current one. All names represent local demo profiles.</p>
 ${input('wsName','Workspace name','','placeholder="Property group" maxlength="52"')}
 ${input('wsPeriod','First close period',db.period,'type="month" min="2000-01" max="2099-12"')}
 ${area('companies','Entity names · one per line','','placeholder="Central Estates Ltd"')}
 ${area('people','Team · at least two names, one per line',team.join('\n'))}
 <label>Starting checklist<select id="template"><option value="property">Property finance · 10 tasks per entity</option><option value="blank">Blank checklist</option></select></label>
 <p>The last person is the initial close lead. You can change this in workspace settings.</p>${b('Create workspace','makeSpace','','primary')}`)
}
function fileOut(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2400)
}
async function exportSnapshot(){
 const captured=structuredClone(db);
 // A snapshot has to work without the worker, so it carries the ledger lines themselves.
 for(const g of Object.values(captured.gl10?.data||{})){delete g.store;delete g.sha256}
 const attachments=await snapshotFiles(captured);
 const html=document.documentElement.cloneNode(true);
 html.querySelector('#local4').textContent='null';html.querySelector('#shell').replaceChildren();html.querySelector('#panel').replaceChildren();
 html.querySelector('#panel').removeAttribute('open');html.querySelector('#toast').replaceChildren();
 html.querySelector('#toast').removeAttribute('style');
 if(html.querySelector('script[src]'))throw Error('Use the standalone HTML edition to save a portable snapshot.');
 const tag=html.querySelector('#initial');
 tag.textContent=JSON.stringify({key:'meridian-copy-'+crypto.randomUUID(),space:captured,attachments}).replaceAll('<','\\u003c');
 fileOut('Meridian-'+db.period+'-snapshot.html','<!doctype html>'+html.outerHTML,'text/html;charset=utf-8')
}
function trialTemplate(){
 const accounts=[...new Set(month().tasks.map(t=>t.code).filter(Boolean))];
 if(!accounts.length)throw Error('Create a reconciliation first.');
 exportGrid('Group-TB-'+db.period+'.csv',[['Account',...entities],...accounts.map(k=>[k+' '+(codes[k]||'Custom account'),...entities.map((_,i)=>'')])])
}
function exportGrid(filename,rows){
 const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 fileOut(filename,'\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function supportView(){
 wpPending=null;
 show('Import workpapers',`<h2>${fmt(db.period,true)}</h2><p>Compare independent closing balances with your ledger. Use the template to enter signed GBP and a reference for each account. Leave both cells empty to skip that account.</p>
 ${b('Download template','workTemplate','download')}<label>Completed CSV<input type="file" id="workFile" accept=".csv,text/csv"></label>
 <p>Changes apply across all entities. Replacing support reopens signed work and related approvals. Eligible matches go to review.</p><div id="workPreview"></div>`)
}
async function checkWork(){
 const inputEl=$('#workFile'),file=inputEl.files[0];
 wpPending=null;$('#workPreview').innerHTML='';$('.error').textContent='';
 if(!file)return;
 try{
  if(file.size>2000000)throw Error('Choose a CSV under 2 MB.');
  const text=await file.text();
  if(inputEl!==$('#workFile')||inputEl.files[0]!==file)return;
  const data=workpaperRows(month(),db.period,text);
  wpPending={data,name:file.name};
  $('#workPreview').innerHTML=`<h3>${data.length} changes</h3>`+data.map(({t,amount,proof})=>`<div class="log"><strong>${esc(entities[t.entity])} · ${t.code}</strong><br>${gbp(t.source)} → ${gbp(amount)}<small>${esc(proof)} · ${t.gl==null?'No ledger balance':t.gl===amount?'Matches':'Difference '+gbp(t.gl-amount)}</small></div>`).join('')+(data.length?'<br>'+b('Apply workpapers','workApply','','primary'):'')
 }catch(e){if(inputEl===$('#workFile'))error(e)}
}


function bindSpace(index){
 book.active=index;db=book.spaces[index];team=db.people;agentTeam=db.agents50||[];entities=db.companies;db.actor=me4()??db.actor;
}
function resetPlan(){
 ppTab=0;ppCompany=0;
 member=-1;day='';alertView=0;planMode=0
}
function goSpace(idx){
 lastReceipt=custom=search4="";view4=0;
 bindSpace(idx);clearFilters();page=9;homeScope7='mine';more7=false;entity=-1;selected=null;finish('Opened '+db.label)
}
function nextActions(){
 if(page>=7)return main4();
 if(page===6)return ppHeader();
 if(page===3)return b('Export workload','loadCsv','download')+b('Add task','add','plus','primary');
 if(page===4)return b('Export calendar','ics','calendar')+b('Add task','add','plus','primary');
 if(page===5)return b('Reminder rules','settings','clock');
 return b('Export CSV','export','download')+(page===2?'':page===0?btn15('Import checklist','X40Open','upload')+btn15('Bulk edit','X40Edit','list')+b('Add task','add','plus','primary'):b('Import support CSV','workpapers','file')+b('Import trial balance','import','upload','primary'))
}
function planAction(a,i,x){
 const m=month(),who=db.actor,t=findTask(m,i);
 switch(a){
 case 'person':member=member===i?-1:i;return render();
 case 'day':day=day===x?'':x||'';return render();
 case 'inbox':alertView=i;return render();
 case 'settings':return settingsView();
 case 'newSpace':return setupView();
 case 'makeSpace':{
  const space=createSpace(val('wsName'),val('wsPeriod'),val('companies'),val('people'),val('template')==='blank');
  if(book.spaces.some(old=>old.label.toLowerCase()===space.label.toLowerCase()))throw Error('This workspace name is already in use.');
  book.spaces.push(space);return goSpace(book.spaces.length-1)
 }
 case 'rules':{
  const lead=+val('lead'),grace=+val('grace'),remind=+val('remind');
  if(!val('remind')||![grace,remind].every(Number.isInteger)||grace<1||grace>15||remind<0||remind>15)throw Error('Choose 0–15 days for reminders and 1–15 for escalation.');
  Object.assign(db,{lead,grace,remind});
  note(m,null,who,'Workspace reminder rules updated · '+team[lead]+' · '+remind+' days before / '+grace+' days after');
  return finish('Reminder rules updated')
 }
 case 'snapshot':return exportSnapshot().catch(error);
 case 'ics':{
  const list=queueFor(member).filter(t=>t.phase<3&&(!day||day===t.due));
  if(!list.length)throw Error('No open tasks to export.');
  fileOut('Meridian-'+db.period+'.ics',timesheet(list,db.period,book.active),'text/calendar;charset=utf-8');return
 }
 case 'loadCsv':return exportGrid('Workload-'+db.period+'.csv',[['Name','Preparation tasks','Current reviews','Assigned minutes','Future review minutes','Overdue'],...team.map((name,j)=>{const w=workload(scoped(),j);return [name,w.prep.length,w.reviews.length,w.minutes,w.later,w.open.filter(late).length]})]);
 case 'escalate':
  if(t.escalation){swapEscalation(m,t,who,db.lead);return finish('Manual flag removed. Deadline rules still apply.')}
  return show('Escalate task',`<h2>${esc(t.name)}</h2><p>This will appear in ${esc(team[db.lead])}’s local inbox. No email is sent.</p>${area('blocker','What needs attention?')}${b('Escalate to lead','flag:'+i,'alert','primary')}`);
 case 'flag':swapEscalation(m,t,who,db.lead,val('blocker'));return finish('Added to close lead’s inbox');
 case 'delegate':{
  const eligible=team.map((name,k)=>[t.owner,t.reviewer,t.reviewer2].includes(k)?'':opt(k,name)).join('');
  return show('Reassign work',`<h2>${esc(t.name)}</h2><p>${esc(entities[t.entity])} · ${t.phase===2?'Review':'Preparation'} currently with ${esc(team[assignee(t)])}.</p>`+(eligible?`<label>New assignee<select id="newOwner">${eligible}</select></label>${b('Reassign','move:'+i,'','primary')}`:'<p>No eligible assignee. Preparers and reviewers must be different.</p>'))
 }
 case 'move':reassign(m,t,who,+val('newOwner'));return finish('Assignment updated');
 case 'trialTemplate':return trialTemplate();
 case 'workpapers':return supportView();
 case 'workTemplate':return exportGrid('Workpapers-'+db.period+'.csv',[['Period','Company','Account','Source GBP','Reference'],...m.tasks.filter(t=>t.code&&!t.pp&&!t.map9&&!t.link9).map(t=>[db.period,entities[t.entity],t.code,'',''])]);
 case 'workApply':
  if(!wpPending)return;
  note(m,null,who,'Imported '+wpPending.name+' · '+wpPending.data.length+' workpapers');
  for(const row of wpPending.data)saveEvidence(m,row.t,who,row.t.gl,row.amount,row.proof,true);
  wpPending=null;clearFilters();entity=-1;page=1;return finish('Workpapers refreshed');
 }
}
function planSummary(){
 const open=month().tasks.filter(t=>(entity===-1||t.entity===entity)&&t.phase!==3);
 const issues=alerts(open,db),raised=issues.filter(r=>r.escalated).length;
 return `<div class="nextup"><div class="flex">${ic('calendar')}<span>Next deadline</span><b>${open.length?dateName(open.slice().sort(byDate).find(t=>t.due>=today())?.due||open.slice().sort(byDate)[0].due):'No open tasks'}</b></div>
 <button class="link" data-do="nav:5">${ic('alert')}${issues.length} alerts · ${raised} escalated</button></div>`
}

