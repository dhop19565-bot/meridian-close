
'use strict';
function tie12(d){
 // Openings always roll from the month before, even when flux compares with last year (d.prev follows that setting).
 const month=db.months[d.p],preceding=db.months[previous10(d.p)],accounts=new Map();
 for(const a of d.accounts)if(a.lines.length)accounts.set(acct11(a),a);
 for(const t of month?.tasks||[]){
  if(!t.code||!d.now.some(g=>g.e===t.entity))continue;
  const k=key11(t.entity,String(t.code));
  if(!accounts.has(k))accounts.set(k,{e:t.entity,a:String(t.code),n:codes[t.code]||t.name,lines:[],net:null})
 }
 return Array.from(accounts.values()).map(a=>{
  const match=t=>t.entity===a.e&&String(t.code)===a.a;
  const task=month?.tasks.find(match),prior=preceding?.tasks.find(match);
  const file=a.lines.find(r=>r.opening!=null)?.opening;
  const opening=file??prior?.gl??null;
  const origin=file!=null?'GL export':prior?.gl!=null?'Prior ledger':'Missing';
  const conflict=file!=null&&prior?.gl!=null&&file!==prior.gl;
  const closing=opening==null||a.net==null?null:opening+a.net,ledger=task?.gl??null;
  const gap=ledger==null||closing==null?null:ledger-closing;
  // A balance filled from this GL cannot also prove it, so it is not counted as agreed to a trial balance.
  const status=conflict?'Opening differs':!a.lines.length?'No GL lines':opening==null?'Need opening':ledger==null?'Need closing TB':gap?'Difference':task.glSync12?'From GL':'Agreed';
  return {...a,task,opening,origin,conflict,closing,ledger,gap,status}
 }).sort((a,b)=>Number(b.conflict)-Number(a.conflict)||Math.abs(b.gap||0)-Math.abs(a.gap||0))
}
function tieLink12(a){
 const t=tie12(data11).find(r=>r.a===a.a&&r.e===a.e);
 return t?`<div class="intro9"><strong>${esc(t.status)}</strong><p>Opening ${gbp(t.opening)} · Expected close ${gbp(t.closing)} · TB ${gbp(t.ledger)}</p>${glb('Check trial balance','Tab:4','','link')}</div>`:''
}
// Reconciliation ledger balances from the imported GL: opening (export or prior close) plus this month's movement.
// Only exact account matches with no opening conflict. Signed work reopens through saveEvidence, as with a TB import.
function sync12(d=data11){
 if(db.period!==d.p)return [];
 return tie12(d).filter(r=>r.task&&r.closing!=null&&!r.conflict&&r.lines.length&&r.task.gl!==r.closing)
}
let pending12=null;
const key12=list=>JSON.stringify(list.map(r=>[r.task.id,r.ledger,r.closing,r.task.phase]));
function syncPreview12(){
 const list=sync12(),signed=list.filter(r=>r.task.phase>=2).length;
 if(!list.length)throw Error('Every matched reconciliation already carries the GL closing balance.');
 pending12={w:db,p:data11.p,key:key12(list)};
 show('Update ledger balances from GL',`<h2>${fmt(data11.p,true)}</h2><p>Sets each reconciliation's ledger balance to opening plus imported movement. Support amounts and evidence stay as they are. These balances come from the GL, so they do not prove it against a trial balance. ${signed?`<strong>${signed} signed or submitted reconciliations will reopen.</strong>`:''}</p>
 ${list.map(r=>`<div class="log"><strong>${esc(entities[r.e])} · ${esc(r.a)}</strong> ${esc(r.task.name)}<br>${gbp(r.ledger)} → ${gbp(r.closing)}<small>Opening from ${esc(r.origin)}${r.task.phase>=2?' · reopens sign-off':''}</small></div>`).join('')}
 ${glb('Apply '+list.length+' balances','SyncApply','check','primary')}`)
}
function syncApply12(){
 const d=data11,list=sync12(d),m=db.months[d.p];
 if(!list.length)throw Error('Nothing to update. Refresh the comparison.');
 if(pending12?.w!==db||pending12.p!==d.p||pending12.key!==key12(list))throw Error('Balances changed since the preview. Open the preview again.');
 pending12=null;
 const ids=Object.fromEntries(d.now.map(g=>[g.e,g.id]));
 for(const r of list){
  saveEvidence(m,r.task,db.actor,r.closing,r.task.source,r.task.proof,true);
  r.task.glSync12={at:new Date().toISOString(),by:db.actor,extract:ids[r.e]??null,opening:r.origin}
 }
 note(m,null,db.actor,'Ledger balances updated from GL · '+list.length+' reconciliations');
 finish(list.length+' ledger balances updated from GL')
}
function checksTable12(){
 const d=data11,all=tie12(d),count=all.filter(r=>r.status==='Agreed').length,pending=sync12(d).length,filled=all.filter(r=>r.status==='From GL').length;
 const subset=all.slice(ui11.offset,ui11.offset+50);
 return `<div class="pair toolbar tools11"><div><strong>${count} of ${all.length} accounts agreed to a trial balance${filled?' · '+filled+' filled from GL':''}</strong><small>Difference = closing trial balance less opening and movement</small></div>
 <div class="tools">${pending?glb('Update '+pending+' ledger balances','SyncPreview','refresh','primary'):''}${glb('Export CSV','TieExport','download')}${db.period===d.p?b('Import trial balance','import','upload'):''}</div></div>
 <div class="intro9">Opening balances come from the export or the previous close’s ledger. Only exact account codes match. Missing activity is left blank. The closing TB comes from reconciliation tasks. ${db.period!==d.p?'Switch the close period above to manage this month.':''}</div>
 ${table11(['Account / company','#Opening','#Movement','#Expected close','#Closing TB','#Difference','Check'],subset.map(r=>{
 const idx=d.accounts.findIndex(a=>a.a===r.a&&a.e===r.e);
 const action=idx>=0?'Account:'+idx:r.task&&db.period===d.p?'Task:'+r.task.id:'Tab:4';
 return row11(action,`<td>${glb(label11(r),action,'','link')}<small>${esc(entities[r.e])}</small></td>`+num11(gbp(r.opening)+'<small>'+r.origin+'</small>')+num11(gbp(r.net))+num11(gbp(r.closing))+num11(gbp(r.ledger))+num11(gbp(r.gap),r.gap?'late':'')+`<td><span class="badge s${r.status==='Agreed'?3:r.gap||r.conflict?5:0}">${r.status}</span></td>`)
 }).join(''))}
 <div class="pair foot11"><small>Showing ${ui11.offset+1}–${ui11.offset+subset.length} of ${all.length}</small><div class="tools">${ui11.offset?glb('Previous','TiePage:-1'):''}${ui11.offset+50<all.length?glb('Next','TiePage:1'):''}</div></div>`
}
const cases12=(d=data11)=>db.months[d.p]?.tasks.filter(t=>t.case12&&d.now.some(g=>g.e===t.entity))||[];
function review12(r,idx){
 const t=cases12().find(t=>t.case12.key===voucher11(r));
 if(db.period!==data11.p)return `<p class="warn">Open the ${fmt(data11.p,true)} close to assign or review this voucher.</p>`;
 return t?`<div class="pair intro9">${badge(taskStatus(month(),t))}${glb('Open investigation','Task:'+t.id,'right','link')}</div>`:glb('Assign investigation','Assign:'+idx,'people','primary')
}
function body12(){
 if(ui11.tab===4)return checksTable12();
 const all=cases12(),current=db.period===data11.p;
 return `<div class="intro9"><strong>${all.filter(t=>t.phase!==3).length} open investigations</strong><p>${current?'Open any voucher and assign a preparer and a separate reviewer. Add the outcome as evidence in the resulting close task.':'Select this close period above to work on these investigations.'}</p>${glb('See flagged lines','Tab:2','right','link')}</div>
 ${all.length?table11(['Voucher / company','Question','Preparer','Reviewer','Status'],all.map(t=>{
  const cmd=current?'Task:'+t.id:'Tab:5';
  return row11(cmd,`<td>${current?glb(t.case12.j,cmd,'','link'):esc(t.case12.j)}<small>${esc(entities[t.entity])}</small></td><td>${esc(t.case12.ask)}${t.case12.changed?'<small>Extract replaced since assignment</small>':''}</td><td>${esc(team[t.owner])}</td><td>${esc(team[t.reviewer])}</td><td>${badge(taskStatus(db.months[data11.p],t))}</td>`)
 }).join('')):''}`
}
function assign12(i){
 const d=data11,r=d.rows[i],flags=Array.from(new Set(d.journals.get(voucher11(r)).flatMap(row=>d.flags.get(row))));
 if(db.period!==d.p)throw Error('Choose the corresponding close period first.');
 show('Investigate '+r.j,`<div class="wp9"><p>${esc(entities[r.e])} · ${esc(r.d)} · ${esc(r.text)}</p>
 ${area('glAsk','What needs checking?',flags.length?'Check '+flags.map(k=>checks11[k].toLowerCase()).join(', ')+'. Document the evidence and outcome.':'Confirm posting support and approval.')}
 <div class="cols">${pick4('glOwner','Preparer',team,db.actor)}${pick4('glReviewer','Reviewer',team,db.actor===db.lead?(db.actor+1)%team.length:db.lead)}</div>
 ${input('glDue','Due date',deadline(d.p,2),'type="date"')}
 <p>Creates an internal close task. No notification or journal is sent.</p>${glb('Create task','Create:'+i,'plus','primary')}</div>`)
}
function make12(i,owner,reviewer,ask,due){
 const d=data11,r=d.rows[i],key=voucher11(r),w=db.gl10.data[r.e+'/'+d.p];
 if(d.p!==db.period||!w?.rows.includes(r))throw Error('Reopen the current voucher first.');
 if(cases12().some(t=>t.case12.key===key))throw Error('An investigation already exists for this voucher.');
 if(!team[owner]||!team[reviewer]||owner===reviewer||!ask.trim()||!dateOK(due))throw Error('Provide an investigation question, valid date and a separate reviewer.');
 const t=configure(month(),db.actor,{name:('Investigate '+r.j).slice(0,120),desc:ask.trim(),owner,reviewer,entity:r.e,code:0,auto:false,autoGenerated:true,prepMins:20,reviewMins:10,bd:2,due,deps:[]});
 t.case12={key,j:r.j,ask:ask.trim(),importId:w.id,original:d.journals.get(key).map(row=>({...row})),changed:false};
 return t
}
function caseNote12(t){
 const info=t.case12,rows=db.gl10?.data[t.entity+'/'+db.period]?.rows.filter(r=>voucher11(r)===info.key)||[];
 return `<section class="intro9"><strong>Ledger investigation · ${esc(info.j)}</strong>
 ${info.changed?'<p class="warn">The source extract was replaced. Check current lines against the original before sign-off.</p>':''}
 ${rows.length?glb('Open current voucher','Source:'+t.id,'rec','link'):'<p class="warn">Voucher missing from current extract. Document the reason.</p>'}
 <details><summary>Original lines · Import ${info.importId}</summary>${info.original.map(r=>`<p>${esc([r.d,label11(r),r.text,r.ref,r.by,r.ok].filter(Boolean).join(' · '))} · ${gbp(r.v)}</p>`).join('')}</details></section>`
}
function replace12(w,batches){
 for(const g of batches.filter(g=>g.prior)){
  const m=w.months[g.p];if(!m)continue;
  for(const t of m.tasks.filter(t=>t.case12&&t.entity===g.e)){
   t.case12.changed=true;
   invalidate(m,t,'GL extract replaced · review the latest voucher',true);
   note(m,t,w.actor,'Replacement import '+w.gl10.rev+' · previous finding '+(t.proof||'pending'));
   t.proof='';t.hold=true
  }
 }
}
function report12(d=data11){
 const names=['Company','Account','Name','Debit','Credit','Movement','Prior','Change','Opening','Expected close','Closing TB','Difference','Check','Flagged lines','Draft movement explanation','Accountant note','Note status'];
 const accounts=tie12(d).map((r,i)=>{
  const n=i+5,h=history13(r,d);
  return [entities[r.e],r.a,r.n,r.dr,r.cr,r.net==null?null:{n:r.net,f:`ROUND(D${n}-E${n},2)`},r.base,r.delta==null?null:{n:r.delta,f:`ROUND(F${n}-G${n},2)`},r.opening,r.closing==null?null:{n:r.closing,f:`ROUND(I${n}+F${n},2)`},r.ledger,r.gap==null?null:{n:r.gap,f:`ROUND(K${n}-J${n},2)`},r.status,String(r.issues??''),r.delta?narrative13(r,d):'',h.last?.note||'',h.stale?'Recheck':h.last?'Saved':'']
 });
 const cases=new Map(cases12(d).map(t=>[t.case12.key,t]));
 const lines=d.rows.map(r=>{
  const t=cases.get(voucher11(r));
  return [entities[r.e],r.d,r.j,r.id,r.a,r.n,r.v,r.text,r.party,r.ref,r.type,r.by,r.ok,d.flags.get(r).map(k=>checks11[k]).join(', '),t?team[t.owner]:'',t?states[t.phase]:'',t?.proof]
 });
 const title='Meridian   /   Ledger analysis   /   '+d.p+'   /   '+(entity<0?'All imported companies':entities[entity]);
 return book9({name:'Accounts',title,sub:'GBP · Net debit movements vs '+d.prev+'. Opening plus movement is compared with the closing trial balance.',widths:[28,17,32,20,20,20,20,20,20,20,20,20,24,17,80,65,20],head:names,rows:accounts},
 {name:'Postings',title,sub:'Snapshot of all lines in the selected month and company scope. Positive amounts are debits. Checks are indicators for review.',widths:[28,16,20,18,18,28,20,48,28,23,18,22,22,55,22,17,55],head:['Company','Date','Voucher','Line','Account','Name','Signed GBP','Description','Supplier','Invoice','Source','Posted by','Approved by','Checks','Investigator','Status','Evidence'],rows:lines})
}
function handle12(a,x){
 switch(a){
 case 'glAssign':return assign12(+x);
 case 'glCreate':{
  const t=make12(+x,+val('glOwner'),+val('glReviewer'),val('glAsk'),val('glDue'));
  persist();render();return task(t.id)
 }
 case 'glTask':return task(+x);
 case 'glSource':{
  const t=findTask(month(),+x);page=13;entity=t.entity;reset11();render();
  const idx=data11.rows.findIndex(r=>voucher11(r)===t.case12.key);
  if(idx<0)throw Error('Voucher no longer in this extract.');
  return journal11(idx)
 }
 case 'glSyncPreview':return syncPreview12();
 case 'glSyncApply':return syncApply12();
 case 'glTiePage':ui11.offset+=50*Number(x);$('#glBody').innerHTML=body12();return;
 case 'glTieExport':return csv10('GL-check-'+data11.p,[['Company','Account','Opening source','Opening','Activity','Expected close','Trial balance','Difference','Check'],...tie12(data11).map(a=>[entities[a.e],a.a,a.origin,...[a.opening,a.net,a.closing,a.ledger,a.gap].map(amount),a.status])]);
 default:return handle13(a,x);
 case 'glReport':return fileOut('GL-analysis-'+data11.p+'.xlsx',report12(),xType)
 }
}

