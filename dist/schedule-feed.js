'use strict';
// Balance sheet reconciliations supported by the approved schedules in schedules27. The preparer links a reconciliation to one
// measure. Support is that measure's closing balance for the month, in ledger signs: assets positive, liabilities negative.
// task.feed35 = {measure, stamp, at}. The link carries into the next month without its stamp, so it must be updated again.
const measures35={
 assetNet:{kind:'asset',name:'Fixed assets · net book value',value:(r,row)=>row.cells.at(-1)},
 assetCost:{kind:'asset',name:'Fixed assets · cost',value:(r,row,p)=>assetCost35(r,p)},
 assetDep:{kind:'asset',name:'Fixed assets · accumulated depreciation',value:(r,row,p)=>row.cells.at(-1)-assetCost35(r,p)},
 leaseAsset:{kind:'lease',name:'Leases · right-of-use asset',value:(r,row)=>row.cells[4]},
 leaseLiability:{kind:'lease',name:'Leases · liability',value:(r,row)=>-row.cells[5]},
 bills:{kind:'bill',name:'Supplier bills · unpaid',value:(r,row)=>-row.cells[2]},
 deferred:{kind:'contract',name:'Contracts · deferred or unbilled income',value:(r,row)=>-row.balance}
};
const assetCost35=(r,p)=>r.fields.sold&&p>=r.fields.sold.slice(0,7)?0:sum9([r.fields.price,r.fields.fees,r.fields.works]);
// Closing position at the end of month p. Later months keep the last row; records that have not started are left out.
function position35(measure,e,p){
 const m=measures35[measure],lines=[];let waiting=0;
 for(const r of db.schedules27||[]){
  if(r.kind!==m.kind||r.e!==e)continue;
  const row=schemas27[r.kind].calc(r).filter(l=>l.p<=p).at(-1);
  if(!row)continue;
  if(r.status!=='approved'){waiting++;continue}
  lines.push({uid:r.uid,name:r.name,ref:r.ref,v:m.value(r,row,p)||0})
 }
 return {lines,waiting,total:sum9(lines.map(l=>l.v))}
}
const stamp35=(measure,d)=>JSON.stringify([measure,d.lines.map(l=>[l.uid,l.v]).sort()]);
// Empty when the support still equals the approved schedules, otherwise the reason it does not.
function stale35(t){
 if(!t.feed35)return '';
 if(!t.feed35.stamp)return 'The schedule balance has not been brought in for this month.';
 const d=position35(t.feed35.measure,t.entity,db.period);
 return stamp35(t.feed35.measure,d)!==t.feed35.stamp||t.source!==d.total?'The approved schedules or the support changed after this reconciliation was updated.':''
}
function feedSchedule35(t,measure){
 const m=month();
 if(!Object.hasOwn(measures35,measure)||!t?.code)throw Error('Choose a reconciliation and a schedule balance.');
 if(t.owner!==db.actor||t.phase>=2)throw Error(t.phase>=2?'Reopen this reconciliation first.':'Switch to '+team[t.owner]+', who prepares this reconciliation.');
 if(t.pp||t.map9||t.link9||t.fed31||t.fed41)throw Error('This reconciliation already takes its support from another source.');
 const other=m.tasks.find(x=>x.id!==t.id&&x.entity===t.entity&&x.feed35?.measure===measure);
 if(other)throw Error('That balance already supports account '+other.code+' for this company.');
 const d=position35(measure,t.entity,db.period),name=measures35[measure].name;
 if(!d.lines.length)throw Error('No approved records for '+entities[t.entity]+' in this month.');
 t.feed35={measure,stamp:stamp35(measure,d),at:new Date().toISOString()};
 note(m,t,db.actor,'Support from schedules · '+name+' · '+d.lines.length+' approved');
 saveEvidence(m,t,db.actor,t.gl,d.total,name+' · '+db.period+' · '+d.lines.length+' approved record'+(d.lines.length>1?'s':''));
 return d
}
// Shown on the task to preparer and reviewer.
function feedBox35(t,editable){
 if(!t.feed35){
  if(!editable||t.pp||t.map9||t.link9||t.fed31||t.fed41)return '';
  const kinds=new Set((db.schedules27||[]).filter(r=>r.e===t.entity&&r.status==='approved').map(r=>r.kind));
  const options=Object.entries(measures35).filter(([,m])=>kinds.has(m.kind)).map(([k,m])=>[k,m.name]);
  return options.length?`<details><summary>Take support from a schedule</summary>${pick4('measure35','Schedule balance',Object.fromEntries(options),options[0][0])}<p>Adds up every approved record for ${esc(entities[t.entity])} at the end of the month.</p>${b('Use schedule balance','feed35Use:'+t.id,'check')}</details>`:''
 }
 const m=measures35[t.feed35.measure],d=position35(t.feed35.measure,t.entity,db.period),old=stale35(t);
 return `<h3>${esc(m.name)}</h3>${old?`<p class="warn">${old} Update it before sign-off.</p>`:''}
 ${d.lines.slice(0,100).map(l=>`<div class="pair log"><span>${esc(l.name)} · ${esc(l.ref)}</span><strong>${gbp(l.v)}</strong></div>`).join('')}${d.lines.length>100?`<p>First 100 of ${d.lines.length} records shown.</p>`:''}
 <div class="pair"><small>${d.lines.length} approved</small><strong>${gbp(d.total)}</strong></div>
 ${d.waiting?`<p class="warn">${d.waiting} record${d.waiting>1?'s are':' is'} not approved and not included.</p>`:''}
 ${editable?`<div class="tools">${b('Update from schedules','feed35Update:'+t.id,'check')}${b('Unlink','feed35Unlink:'+t.id,'','link')}</div>`:''}`
}
function handleFeed35(a,x){
 const t=findTask(month(),Number(x));
 if(a==='Unlink'){
  if(!t?.feed35||t.owner!==db.actor||t.phase>=2)throw Error('Open as the assigned preparer before review.');
  delete t.feed35;note(month(),t,db.actor,'Schedule support unlinked');persist();render();return task(t.id)
 }
 feedSchedule35(t,a==='Use'?val('measure35'):t?.feed35?.measure);
 finish('Support updated from schedules');return task(t.id)
}
