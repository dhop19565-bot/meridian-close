
'use strict';
let homeScope7='mine',agentTab7='open',more7=false,agentDraft7;
const h7=(label,a,icon='',cl='')=>b(label,'h7'+a,icon,cl);
const getFindings7=()=>scope4(studio().findings||[]).map(f=>({f,...detail7(db,f)}));
const reviewsOpen7=()=>getFindings7().filter(v=>v.status==='Open');
const journals7=()=>scope4(studio().runs).filter(l=>l.waiting);
const openTask7=t=>t.phase!==3;
const role7=t=>t.phase===2?reviewerNow(t):t.owner;
function tip7(t){
 if(t.phase===3)return 'Approved';
 const wait=waiting(month(),t);
 if(wait.length)return 'Waiting for '+wait[0].name+(wait.length>1?' and '+(wait.length-1)+' more':'');
 if(t.pending9)return 'Open the linked app to complete and approve the supporting records.';
 if(t.map9&&!t.activeFile)return 'Upload this month’s workbook and check the mapped cells.';
 if(ppPending(t))return 'Check the pending invoices before submitting.';
 if(unexplained(t))return 'Resolve or explain the '+gbp(Math.abs(unexplained(t)))+' difference.';
 if(openPoints(t).length)return openPoints(t).length+' open review note'+(openPoints(t).length>1?'s':'')+' to answer and clear.';
 if(t.phase===2&&t.first44)return 'First review done by '+team[t.first44.by]+'. Check the evidence and approve or return.';
 if(t.phase===2)return 'Check the evidence and approve or return.';
 if(t.code&&(t.source===null||t.gl===null))return 'Add the missing reconciliation balance.';
 return t.phase===0?'Start the task and attach supporting evidence.':'Check the evidence and submit for review.'
}
function work7(){
 const open=reviewsOpen7(),covered=new Set(open.filter(x=>x.f.agent.owner===x.t?.owner).map(x=>x.f.uid));
 const work=scoped().filter(openTask7).filter(t=>!ppPending(t)||t.pp.items.some(i=>i.status==='pending'&&!covered.has(i.uid))).map(t=>{
  const blocked=waiting(month(),t).length>0,review=t.phase===2,variance=!!unexplained(t);
  const pp=ppPending(t)&&!blocked;
  return {id:t.id,title:t.name,company:t.entity,owner:role7(t),sub:blocked?tip7(t):pp?'Invoices awaiting confirmation':variance?gbp(Math.abs(unexplained(t)))+' difference':review?'Ready for approval':t.phase===0?'Not started':'In progress',due:t.due,action:pp?'h7Pending:'+t.entity:'open:'+t.id,label:blocked?'See blocker':pp?'Check invoices':review?'Review':variance?'Reconcile':t.phase===0?'Start':'Continue',rank:blocked?9:review?2:pp?3:variance?4:5,icon:blocked?'lock':review?'check':variance?'rec':'list'}
 });
 for(const {f,ev,t} of open)work.push({title:ev.data.title,company:f.entity,owner:f.agent.owner,sub:checks7[f.reasons[0]]+' · '+gbp(ev.item.net),label:'Review invoice',action:'h7Finding:'+f.id,rank:1,icon:'file'});
 for(const l of journals7()){
  const issue=evidence6(db,l);if(issue&&covered.has(l.journal.uid))continue;const t=findTask(month(),l.journal.task);
  work.push({title:l.title,company:l.entity,owner:issue?t?.owner??l.journal.owner:l.journal.reviewer,sub:issue?'Journal awaiting evidence':'Journal ready for approval',action:'sc6Review:'+l.id,label:issue?'View evidence':'Review journal',rank:issue?3:0,icon:'flow'})
 }
 work.push(...pending8(),...work35());return work.sort((a,b)=>a.rank-b.rank||(a.due||'').localeCompare(b.due||''))
}
function workRow7(t){
 return `<button class="line7" data-do="${t.action}"><i>${ic(t.icon)}</i><span class="info7"><strong>${esc(t.title)}</strong><small>${esc(entities[t.company])} · ${esc(t.sub)}</small></span><span class="when7">${t.due?`<small class="${t.due<today()?'late':''}">${t.due<today()?'Overdue · ':''}${fmt(t.due)}</small>`:''}${homeScope7!=='mine'?`<small>${esc(team[t.owner])}</small>`:''}</span><span class="go7">${esc(t.label)}${ic('right')}</span></button>`
}
function overview7(){
 const all=scoped(),count=all.length,done=all.filter(t=>t.phase===3).length,progress=count?Math.round(100*done/count):0;
 const work=work7(),mine=work.filter(v=>v.owner===db.actor&&v.rank<9),wait=work.filter(v=>v.rank===9);
 const groups={mine,team:work.filter(v=>v.rank<9),wait};
 const active=groups[homeScope7],s=studio(),pending=reviewsOpen7(),journals=journals7(),errors=scope4(s.runs).filter(l=>!l.superseded&&l.status==='Needs attention');
 const stats=[['In review',2,all.filter(t=>t.phase===2).length,'clock'],['Overdue',4,all.filter(late).length,'calendar'],['Differences',5,all.filter(t=>unexplained(t)).length,'rec']];
 const fresh=db.label==='Demo group'&&!scope4(s.incoming).length;
 return `<section class="summary7 surface">
 <div class="prog7"><div class="pair"><strong>${progress}% complete</strong><span>${done} of ${count} approved</span></div><div class="meter7"><i style="width:${progress}%"></i></div></div>
 ${stats.map(([name,k,num,icon])=>`<button data-do="h7Tasks:${k}"><span>${ic(icon)}${name}</span><b>${num}${ic('right')}</b></button>`).join('')}</section>
 <div class="home7"><div class="surface work7"><div class="pair top7"><h2>Next actions</h2>${b('Full checklist','nav:0','right','link')}</div>
 <div class="tabs">${[['mine','For me'],['team','Team'],['wait','Blocked']].map(([k,label])=>`<button class="${homeScope7===k?'active':''}" data-do="h7Scope:${k}">${label}<span>${groups[k].length}</span></button>`).join('')}</div>
 ${active.slice(0,more7?active.length:6).map(workRow7).join('')||`<div class="empty">${count?homeScope7==='mine'?'You have no actions ready. Check the team or blocked lists.':'Nothing in this list.':'Start your checklist by adding a close task.'}<br>${!count?b('Add task','add','plus','primary'):''}</div>`}
 ${active.length>6?`<div class="bottom7">${h7(more7?'Show fewer':'Show all '+active.length,'More','down','link')}</div>`:''}</div>
 <div class="rail7"><div class="surface assist7"><div class="pair"><i>${ic('file')}</i>${h7('Settings','Agents','','link')}</div><h2>Invoice review</h2>
 <p>${pending.length?pending.length+' item'+(pending.length>1?'s need':' needs')+' a decision. Check the coverage dates and supporting amounts.':fresh?'Try a sample insurance invoice. See how much belongs in future months before changing your workpaper.':agents7(db).some(a=>a.enabled)?'No open findings for this period and company selection.':'Set up checks for incoming invoices.'}</p>
 ${pending.length?h7('Review next invoice','Finding:'+pending[0].f.id,'right','primary'):fresh?h7('Try an example','Sample','right','primary'):h7('Open invoice review','Invoices','right','primary')}</div>
 <div class="surface shortcuts7"><h3>Quick actions</h3>${[['Finance desk','nav:14','grid'],['GL analysis','nav:13','rec'],['Import invoice lines','scUpload','upload'],['Check journals'+(journals.length?' · '+journals.length:''),'h7Journals','check'],['Create app','abNew','grid'],['Create automation','h7Build','flow'],['Roll forward','roll','calendar'],...(errors.length?[['Failed runs · '+errors.length,'scTab:3','alert']]:[])].map(([name,cmd,icon])=>`<button data-do="${cmd}">${ic(icon)}<span>${esc(name)}</span>${ic('right')}</button>`).join('')}</div></div></div>`
}
function header7(){
 if(page===14)return (service4?.access||db.lab16?'':btn15('Open Close lab','Lab','grid'))+glb('Import GL','Import','upload','primary');
 if(page===13)return controls10();
 if(page===12)return glb('Refresh files','Batch','refresh')+b('Import trial balance','import','upload')+b('Export overview','w9Export','download','primary');
 if(page===11)return ab8('Create app','New','plus','primary');
 if(activeApp8())return ab8('My apps','Hub','grid')+ab8('App settings','Design')+ab8('New record','Record:','plus','primary');
 if(page===7&&view4===4)return b('Run history','scTab:3','history');
 if(page===9)return b('Add task','add','plus')+b('Import trial balance','import','upload','primary');
 if(page===10)return h7('Set up agent','NewAgent','plus')+b('Import invoice lines','scUpload','upload','primary');
 return nextActions()
}
function build7(){
 const choices=[['Describe a rule','Write one instruction in plain English.','h7Describe','flow'],['Insurance workflow','Edit a ready-made example with journal review.','sc6Start','file'],['Blank canvas','Build branches and approvals visually.','sc6Blank','grid'],['Simple rule','Choose a trigger, filters and actions in a form.','scNew','list'],['Invoice agent','Choose which invoice issues to flag for review.','h7NewAgent','search']];
 show('Create automation',`<h2>How would you like to start?</h2>${choices.map(([title,desc,cmd,icon])=>`<button class="choice7" data-do="${cmd}">${ic(icon)}<span><strong>${title}</strong><small>${desc}</small></span>${ic('right')}</button>`).join('')}`)
}
function invoices7(){
 const all=getFindings7(),open=all.filter(v=>v.status==='Open'),done=all.filter(v=>v.status!=='Open'),agents=agents7(db),list=agentTab7==='done'?done:open;
 const options=[['open','To review',open.length],['done','Handled',done.length],['agents','Agents',agents.length]];
 return `<div class="tabs">${options.map(([k,label,n])=>`<button class="${agentTab7===k?'active':''}" data-do="h7ATab:${k}">${label}<span>${n}</span></button>`).join('')}</div>
 <div class="pair toolbar"><p>${agentTab7==='agents'?'Checks run on new posted lines across all months in scope.':'Select an invoice to see the evidence and next step.'}</p><div class="tools">${db.label==='Demo group'?h7('Try an example','Sample','file'):''}${b('All invoice lines','scTab:2','list')}</div></div>
 <div class="surface work7">${agentTab7==='agents'?agents.map(a=>`<div class="record4"><div>${h7(a.name,'Agent:'+a.id,'','link')}<small>${esc(a.checks.map(k=>checks7[k]).join(' · '))}</small><small>${esc(a.company===-1?'All entities':entities[a.company])} · ${esc(team[a.owner])} · v${a.version}</small></div>${h7(a.enabled?'Pause':'Enable','Toggle:'+a.id)}${h7('Edit','Agent:'+a.id)}</div>`).join('')||'<div class="empty">Set up an agent to start checking invoices.</div>':
 list.map(({ev,f,status,duplicates})=>`<button class="line7" data-do="h7Finding:${f.id}"><i>${ic('file')}</i><span class="info7"><strong>${esc(ev.data.title)}</strong><small>${esc(ev.data.entity)} · ${esc(f.agent.name)} · ${esc(status==='Open'?duplicates.length?'Possible duplicate':checks7[f.reasons[0]]:status)}</small></span><span class="when7">${gbp(ev.item.net)}<small>${esc(team[f.agent.owner])}</small></span><span class="go7">${status==='Open'?'Review':'Details'}${ic('right')}</span></button>`).join('')||`<div class="empty">${agentTab7==='done'?'Handled invoices will appear here.':agents.some(a=>a.enabled)?'No open findings. Import invoice lines or run a check on existing lines.':'Enable an agent to start checking invoices.'}<br>${h7('Manage agents','Agents','','link')}</div>`}</div>
 ${agentTab7==='agents'?`<p class="endline">Select Edit to preview or check existing lines. ${service4?.ai?'Worker AI extraction is enabled for its configured workspace.':'Local checks use invoice descriptions and service dates.'}</p>`:''}`
}


function editAgent7(a){
 agentDraft7=structuredClone(a);
 const categories=labels4(studio()).map(l=>l.name),exists=agents7(db).some(x=>x.id===a.id);
 show(exists?'Edit invoice agent':'New invoice agent',`<h2>What should I check?</h2><p>Choose which posted lines to flag. The assigned person reviews each finding.</p>
 ${input('agName','Agent name',a.name,'maxlength="60"')}${pick4('agOwner','Assign findings to',team,a.owner)}
 <div class="box pick7">${Object.entries(checks7).map(([k,label])=>`<label><input type="checkbox" id="ck7${k}" ${a.checks.includes(k)?'checked':''}>${label}</label>`).join('')}
 ${input('agLarge','High-value threshold (£, inclusive)',amount(a.large),'type="number" min="0.01" step="0.01"')}</div>
 <details ${a.category||a.min||a.company!==-1?'open':''}><summary>Limit by company, category or amount</summary>
 ${pick4('agCompany','Company',{'-1':'All entities',...entities},a.company)}${pick4('agCategory','Category',{'':'Any category',...Object.fromEntries([...categories,'Other','Unclassified','Unclear',...(a.category?[a.category]:[])].map(c=>[c,c]))},a.category)}
 ${input('agMin','Minimum net amount (£, inclusive)',amount(a.min),'type="number" min="0" step="0.01"')}</details>
 <p>Checks use imported service dates and categories. New agents start checking future imports when enabled. Existing workflows run independently.</p>
 <div id="preview7" aria-live="polite"></div>
 <div class="tools save4">${h7('Preview','PreviewAgent','search')}${h7('Save paused','SaveAgent:off')}${h7('Save and enable','SaveAgent:on','check','primary')}</div>`)
}
function capture7(){
 const a={...agentDraft7,name:val('agName').trim(),owner:+val('agOwner'),company:+val('agCompany'),category:val('agCategory'),min:pennies(val('agMin')),checks:Object.keys(checks7).filter(k=>$('#ck7'+k).checked)};
 if(a.checks.includes('large'))a.large=pennies(val('agLarge'));
 validate7(db,a);return a
}
function examples7(){
 const p=db.period,e=Math.max(0,entity),first=demoLine(db,e,p);
 const line=(id,cost,d)=>[entities[e],p,'example-'+id+'-'+p,'Northway Services',id,'AP-'+id,'5300',cost,d];
 return [first,line('N51','950','Annual support, service dates unspecified'),line('N52','850','Support from '+p+'-01 to '+lastDate(p))]
}
function previewAgent7(){
 const a=capture7(),data=studio().incoming.filter(ev=>ev.period===db.period);
 const rows=data.length?data:examples7().map(row=>fromLine(db,row,'Example'));
 const checked=rows.map(e=>({e,out:inspect7(db,a,e)})).filter(v=>v.out),hits=checked.filter(v=>v.out.reasons.length);
 const box=$('#preview7');
 box.innerHTML=`<div class="tips6"><strong>${hits.length} flagged · ${checked.length} in scope</strong><p>${data.length?fmt(db.period,true)+' · All imported lines in the agent’s scope':'Three fictional sample lines'} · Nothing saved</p>
 ${[...hits,...checked.filter(v=>!v.out.reasons.length)].slice(0,6).map(({e,out})=>`<p><b>${esc(e.data.title)}</b><br>${esc(out.reasons.map(k=>checks7[k]).join(' · ')||'No issue detected')}</p>`).join('')}
 ${data.length&&hits.length?h7('Save, enable and check '+fmt(db.period,true),'SaveAgent:scan','check','primary'):''}</div>`;
 box.scrollIntoView?.({block:'nearest'})
}
function sample7(){
 const row=examples7()[0],ev=fromLine(db,row,'Example'),s=studio(),prior=s.incoming.find(e=>e.entity===ev.entity&&e.id===ev.id);
 if(prior){
  const f=s.findings?.find(v=>v.uid===prior.item.uid);
  if(f)return finding7(f.id);
  return sourceDialog(prior)
 }
 const matched=agents7(db).filter(a=>a.enabled&&inspect7(db,a,ev)?.reasons.length);
 const workflows=s.rules.filter(r=>r.enabled&&r.trigger==='expense'&&(r.flow?path6(r,ev).actions.length:matched4(r,ev.data)));
 show('Sample invoice',`<h2>${esc(ev.data.supplier)}</h2><p>${esc(ev.data.entity)} · ${esc(ev.data.invoice)} · ${gbp(ev.item.net)}</p>
 <div class="box"><h3>Invoice description</h3><p>${esc(ev.data.description)}</p><strong>${gbp(unexpired(ev.item,lastDate(db.period)))} relates to future months</strong></div>
 <p>${matched.length?'Review agent · '+esc(matched.map(v=>v.name).join(', ')):'No enabled agent matches this invoice.'}</p>
 <p>${workflows.length?'Active workflows will also run and may create tasks or workpaper lines. '+esc(workflows.map(v=>v.name).join(' · ')):'No workflow actions match.'}</p>
 ${matched.length?h7('Add sample and review','AddSample','right','primary'):h7('Set up checks','Agents','grid','primary')}`)
}
function finding7(id){
 const f=studio().findings.find(v=>v.id===id),{ev,t,row,duplicates,clash,status}=detail7(db,f);
 const i=ev.item,ready=f.reasons.includes('future'),duplicate=duplicates.length||clash;
 const reviewer=f.agent.owner===db.actor,can=ready&&!duplicate&&ppEditSafe7(t);


 const end=lastDate(ev.period),days=ready?dayNo(i.end)-dayNo(i.start)+1:0,left=ready?Math.min(days,dayNo(i.end)-dayNo(end)):0;
 const title=duplicate?'Check for a duplicate':ready?'Review a possible prepayment':f.reasons.includes('missing')?'Verify the service dates':'Review a high-value invoice';
 const pending=status==='Open';
 const principal=duplicate?'Compare invoice references before taking any action. The repeated lines may be split postings.':ready?'The invoice covers days after '+fmt(end)+'. Check the dates against the original invoice.':f.problem||'Check the expense against the supporting evidence.';
 show(f.agent.name+' · '+status,`<h2>${esc(title)}</h2><p>${esc(principal)}</p>
 <div class="box facts7"><div class="pair"><strong>${esc(i.vendor)}</strong><strong>${gbp(i.net)}</strong></div>
 <small>${esc(ev.data.entity)} · ${esc(i.invoice)} · ${esc(i.voucher)} · GL ${esc(i.expense)}</small>
 <p>${esc(i.description||'No description available')}</p><small>${i.ai?'AI-assisted extraction':i.aiFallback?'Local extraction after AI was unavailable':'Local extraction'} · ${esc(ev.origin)}</small></div>
 ${duplicate?`<div class="warn">${esc(duplicates.map(v=>v.period+' · '+v.id+' · '+gbp(v.item.net)).join(' / ')||'The workpaper already contains this supplier and invoice.')}</div>`:''}
 ${ready?`<div class="facts7"><p>Service dates · ${esc(i.start)} to ${esc(i.end)}</p><div class="pair"><span>Future cover</span><b>${left} of ${days} days</b></div><div class="pair"><span>Prepayment at month end</span><b>${gbp(f.value)}</b></div><div class="pair"><span>Expense to date</span><b>${gbp(i.net-f.value)}</b></div></div>`:''}
 <details><summary>Why this was flagged</summary><p>${esc(f.reasons.map(k=>checks7[k]).join(' · '))}<br>${esc(f.agent.name)} v${f.agent.version} · Assigned to ${esc(team[f.agent.owner])}</p>
 <p>Minimum ${gbp(f.agent.min)}${f.agent.checks.includes('large')?' · High value from '+gbp(f.agent.large):''} · ${esc(f.agent.category||'All categories')} · ${esc(f.agent.company===-1?'All entities':entities[f.agent.company])}</p>${b('View source line','scSource:'+f.uid,'file','link')}</details>
 ${pending?`${can?`<p>Confirming updates the prepayments schedule and Excel workpaper. The ledger stays unchanged.</p>${h7('Confirm '+gbp(f.value)+' prepayment','Confirm:'+id,'check','primary')}`:ready&&!duplicate?`<p>${!t?.pp?'Start a managed 1200 schedule.':t.phase>=2?'Reopen the prepayments task before updating the schedule.':'The workpaper preparer is '+esc(team[t.owner])+'.'}</p>${!t?.pp?h7('Open prepayments','Pending:'+f.entity):t.phase>=2?b('Open task','open:'+t.id):h7('Switch to preparer','Switch:'+id)}`:''}
 ${reviewer?`<details ${!can?'open':''}><summary>Follow up or dismiss</summary>${area('reason7','Reason or task instructions')}<div class="tools">${h7('Create task','Follow:'+id,'list')}${h7('Dismiss finding','Dismiss:'+id)}</div><p>Follow-up tasks are due two working days after month end. Dismissing leaves any existing workpaper entry unchanged.</p></details>`:h7('Switch to '+team[f.agent.owner],'Owner:'+id,'','link')}`:`<p>${esc(status)} · ${esc(team[f.decision?.by??row?.reviewedBy]||'Workpaper review')}</p><p>${esc(f.decision?.reason)}</p>${f.task?b('Open follow-up','open:'+f.task):''}`}
 ${row?h7('Open workpaper line','Row:'+id,'file','link'):''}`)
}
const ppEditSafe7=t=>!!t?.pp&&ppEdit(t);
function go7(pageIndex,tabIndex='open'){
 agentTab7=tabIndex;page=pageIndex;panel.close();clearFilters();render()
}
function handle7(a,x){
 if(a==='h7Search')return search7();
 if(a==='h7Jump'){
  const cmd=x.replace('|',':');
  if(cmd.startsWith('nav:'))panel.close();
  return action(cmd)
 }
 const s=studio(),list=agents7(db),f=s.findings?.find(v=>v.id===x);
 if(a==='h7Tasks'){page=0;clearFilters();tab=+x;return render()}
 if(a==='h7Scope'){homeScope7=x;more7=false;return render()}
 if(a==='h7More'){more7=!more7;return render()}
 if(a==='h7Build')return build7();
 if(a==='h7Describe'){go4(0);$('#say5').focus();return}
 if(a==='h7Invoices'||a==='h7Agents'||a==='h7ATab')return go7(10,a==='h7Agents'?'agents':x||'open');
 if(a==='h7Journals')return go4(4);
 if(a==='h7Pending'){entity=+x;ppCompany=entity;page=6;ppTab=ppTask()&&ppPending(ppTask())?1:0;panel.close();return render()}
 if(a==='h7Sample')return sample7();
 if(a==='h7AddSample'){
  const ev=fromLine(db,examples7()[0],'Sample');
  acceptExpense(db,ev);persist();render();
  const found=s.findings.find(v=>v.uid===ev.item.uid);
  return found?finding7(found.id):sourceDialog(ev)
 }
 if(a==='h7NewAgent')return editAgent7({...baseAgent7(db),name:list.length?'Invoice review '+(list.length+1):'Invoice review'});
 if(a==='h7Agent')return editAgent7(list.find(v=>v.id===x));
 if(a==='h7PreviewAgent')return previewAgent7();
 if(a==='h7Toggle'){
  const agent=list.find(v=>v.id===x);validate7(db,agent);agent.enabled=!agent.enabled;
  note(month(),null,db.actor,(agent.enabled?'Enabled ':'Paused ')+agent.name);return finish(agent.enabled?'Agent enabled':'Agent paused')
 }
 if(a==='h7SaveAgent'){
  const agent=capture7(),idx=list.findIndex(v=>v.id===agent.id);
  if(list.some(v=>v.id!==agent.id&&v.name.toLowerCase()===agent.name.toLowerCase()))throw Error('Use a different agent name.');
  if(idx>=0)agent.version++;
  agent.enabled=x!=='off';
  if(idx>=0)list[idx]=agent;else list.push(agent);
  let n=0;
  if(x==='scan')for(const ev of s.incoming.filter(v=>v.period===db.period))n+=collect7(db,ev,[agent]);
  note(month(),null,db.actor,'Saved '+agent.name+' v'+agent.version+(agent.enabled?' · enabled':' · paused')+' · '+n+' new findings');
  page=10;agentTab7=x==='scan'?'open':'agents';if(x==='scan')entity=-1;
  return finish(x==='scan'?n+' new findings':'Agent saved')
 }
 if(a==='h7Finding')return finding7(x);
 if(a==='h7Switch'||a==='h7Owner'){
  actAs(a==='h7Owner'?f.agent.owner:detail7(db,f).t.owner);persist();render();return finding7(x)
 }
 if(a==='h7Row'){
  const {t,row}=detail7(db,f);entity=f.entity;ppCompany=entity;page=6;ppTab=row.status==='pending'?1:row.status==='excluded'?2:0;render();return invoiceForm(t.pp.items.indexOf(row))
 }
 if(['h7Dismiss','h7Follow','h7Confirm'].includes(a)){
  const decision=a==='h7Confirm'?'Confirmed':a==='h7Follow'?'Follow-up':'Dismissed';
  decide7(db,x,decision,a==='h7Confirm'?'':val('reason7'));persist();render();
  const next=reviewsOpen7().find(v=>v.f.agent.owner===db.actor),journal=journals7().find(l=>l.journal.uid===f.uid);
  show('Review complete',`<h2>${decision==='Confirmed'?gbp(f.value)+' confirmed':decision==='Follow-up'?'Follow-up created':'Finding dismissed'}</h2><p>${decision==='Confirmed'?'The prepayments schedule has been updated. No journal was posted.':'The workpaper balance is unchanged.'}</p><div class="tools">${journal?b('Review journal','sc6Review:'+journal.id,'check','primary'):''}${next?h7('Next invoice','Finding:'+next.f.id,'right','primary'):''}${f.task?b('Open task','open:'+f.task):''}${decision==='Confirmed'?h7('View schedule','Pending:'+f.entity,'file'):''}${b('Done','close')}</div>`);
  if(temporary)toast(failure4||'Storage unavailable · this session only')
 }
}


function results7(query){
 const s=studio(),lines=scope4(s.incoming),q=query.trim().toLowerCase().split(/\s+/);
 const entries=[
  ['My apps','Forms, records and dashboards','abHub','grid'],
  ['Create app','Choose a template or start from scratch','abNew','plus'],
  ...s.pages.filter(p=>p.app8).flatMap(p=>scope4(p.rows).map(r=>[r.values[p.columns[0].key],p.name+' · '+entities[r.entity],'abOpen:'+p.id+'|'+r.id,'grid'])),
  ['Close overview','Overview for this month','nav:9','grid'],
  ['Close checklist','Tasks and reconciliations','nav:0','list'],
  ['Invoice review','Review findings or set up an agent','h7Invoices','search'],
  ['Journal reviews','Review draft adjustments','h7Journals','check'],
  ['Create automation','Build a rule or workflow','h7Build','flow'],
  ['Import invoice lines','Upload a CSV file','scUpload','upload'],
  ['Import trial balance','Reconcile the ledger','import','rec'],
  ['GL analysis','General ledger, accounts and vouchers','nav:13','rec'],
  ['Workpapers','Excel ranges and linked app records','nav:12','file'],
  ['Prepayments','Schedule and Excel workpapers','nav:6','file'],
  ['Roll forward','Start the next month','roll','calendar'],
  ['Workspace settings','Team, rules and snapshots','settings','building'],
  ...[1,2,3,4,5,7].map(i=>[pages[i],'Go to page','nav:'+i,'grid']),
  ...s.pages.map(p=>[p.name,'Custom page','scPage:'+p.id,'grid']),
  ...s.rules.map(r=>[r.name,'Automation · '+autoKinds[r.trigger],'sc6Load:'+r.id,'flow']),
  ...agents7(db).map(a=>[a.name,'Edit invoice agent','h7Agent:'+a.id,'search']),
  ...scoped().map(t=>[t.name,[entities[t.entity],t.code||'',team[role7(t)]].filter(Boolean).join(' · '),'open:'+t.id,'list']),
  ...lines.map(e=>[e.data.title,`${e.data.entity} · ${e.data.voucher} · ${gbp(e.item.net)}`,'scSource:'+e.item.uid,'file']),
  ...scope4(s.runs).filter(r=>r.journal).map(r=>[r.title,r.status+' · Journal · '+entities[r.entity],'sc6Review:'+r.id,'check'])
 ];
 const hits=entries.filter(([name,sub])=>q.every(word=>(name+' '+sub).toLowerCase().includes(word)));
 return hits.slice(0,24).map(([name,sub,cmd,icon])=>`<button class="choice7" data-do="h7Jump:${esc(cmd.replace(':','|'))}">${ic(icon)}<span><strong>${esc(name)}</strong><small>${esc(sub)}</small></span>${ic('right')}</button>`).join('')||'<p>No matches. Check the month or entity filter.</p>'
}
function search7(){
 show('Search Meridian',`<input id="search7" type="search" aria-label="Search" placeholder="Find a task, invoice, page or action"><p>${esc(fmt(db.period,true))} · ${esc(entity<0?'All entities':entities[entity])}</p><div id="results7">${results7('')}</div>`);
 $('#search7').focus()
}
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!panel.open){e.preventDefault();search7()}
 if(e.key==='Enter'&&e.target.id==='search7')$('#results7 button')?.click()
});

