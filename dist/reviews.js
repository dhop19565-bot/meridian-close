
'use strict';
function traceText6(trace){
 return trace.map(t=>`<p>${esc(t.detail)}${t.label?` <strong>· ${esc(t.label)}</strong>`:''}</p>`).join('')
}
function flowLine6(r){
 const all=nodes6(r.flow),decisions=all.filter(v=>fork6(v.n)).length;
 return `<div class="rule4"><i>${ic('flow')}</i><div class="rname">${btn6(r.name,'Load:'+r.id,'','link')}<small>${esc(autoKinds[r.trigger])} · v${r.version}</small></div><div class="ract">${all.length} steps · ${decisions} decisions<small>${scope4(studio().runs).filter(l=>l.rule===r.id).length} runs</small></div><button class="toggle4" data-do="${r.enabled?'scToggle:':'sc6Load:'}${r.id}" title="${r.enabled?'Pause':'Review in canvas'}">${status4(r)}</button><div class="tools">${btn6('Canvas','Load:'+r.id)}${btn6('Test','Run:'+r.id)}</div></div>`
}
function reviews6(){
 const rows=scope4(studio().runs).filter(l=>l.journal);
 return `<div class="pair toolbar"><h3>Prepayment journals</h3><small>${rows.filter(l=>l.waiting).length} awaiting a decision</small></div><div class="surface">${rows.map(l=>`<div class="record4"><div>${btn6(l.title,'Review:'+l.id,'','link')}<small>${esc(entities[l.entity])} · ${gbp(l.journal.value)} · ${esc(team[l.journal.reviewer])}</small></div><span class="badge ${l.waiting?'s2':l.status==='Approved'?'s3':'s4'}">${esc(l.status)}</span>${btn6('View draft','Review:'+l.id)}</div>`).join('')||'<div class="empty">Journals appear here when an active workflow reaches a review step.</div>'}</div><p class="endline">Approval records a decision in this workspace. No entries post to an ERP.</p>`
}
function reviewAction6(a,id){
 const l=studio().runs.find(v=>v.id===id&&v.period===db.period);
 if(!l)throw Error('Choose a run in the open month.');
 const j=l.journal;
 if(a==='sc6ReviewTrace')return show('Workflow path',`<h2>${esc(l.name)} · v${l.version}</h2><p>${esc(l.title)} · ${esc(l.status)}</p><div class="tips6">${traceText6(l.trace)}</div>${j?btn6('Journal details','Review:'+id):''}`);
 if(a==='sc6ReviewDecide'||a==='sc6ReviewReturn'){
  decide6(db,id,a==='sc6ReviewDecide',val('decision6'));view4=4;page=7;return finish('Journal '+l.status.toLowerCase()+' · no posting')
 }
 const reason=evidence6(db,l),t=findTask(month(),j.task);
 if(a==='sc6ReviewEvidence'){
  entity=l.entity;ppCompany=entity;page=6;ppTab=1;panel.close();render();
  const index=t.pp.items.findIndex(v=>v.uid===j.uid);
  if(index>=0)return invoiceForm(index);
  return
 }
 if(a==='sc6ReviewExport'){
  if(l.status!=='Approved'||reason)throw Error('This draft requires valid evidence and an approval.');
  const safe=v=>/^\s*[=+\-@]/.test(v)?"'"+v:v;
  const common=[safe(entities[l.entity]),l.period,safe(j.voucher),safe(j.invoice),safe(team[j.reviewer]),l.decision.at];
  return exportGrid('Approved-draft-'+id+'.csv',[['Entity','Period','Voucher','Invoice','Reviewer','Decision time','Account','Debit GBP','Credit GBP'],[...common,j.debit,amount(j.value),'0.00'],[...common,j.credit,'0.00',amount(j.value)]])
 }
 const mine=l.waiting&&db.actor===j.reviewer;
 show('Prepayment journal',`<h2>${esc(l.title)}</h2><p>${esc(entities[l.entity])} · ${fmt(l.period,true)} · ${esc(l.status)}</p>
 <div class="box"><h3>Draft adjustment · GBP</h3><div class="pair"><p>Debit ${esc(j.debit)} · Prepayments</p><strong>${gbp(j.value)}</strong></div><div class="pair"><p>Credit ${esc(j.credit)} · Expense</p><strong>${gbp(j.value)}</strong></div><small>${esc(j.voucher)} · Net ${gbp(j.net)} · ${esc(j.start)} to ${esc(j.end)} · Daily allocation</small></div>
 <p>Workpaper preparer · ${esc(team[t?.owner??j.owner])}<br>Journal reviewer · ${esc(team[j.reviewer])}</p>
 ${reason?`<p class="warn">${esc(reason)}</p>`:'<p>Confirmed workpaper line matches the journal.</p>'}
 <div class="tools">${btn6('Workpaper line','ReviewEvidence:'+id,'file')}${btn6('Run path','ReviewTrace:'+id,'flow')}</div>
 ${mine?area('decision6','Review note · required for a return','')+`<div class="tools">${btn6('Return','ReviewReturn:'+id)}${reason?'':btn6('Approve draft','ReviewDecide:'+id,'check','primary')}</div>`:l.waiting?`<p>Choose ${esc(team[j.reviewer])} from the demo profile menu to record the decision.</p>`:`<div class="box"><strong>${esc(l.status)} · ${esc(team[l.decision.by])}</strong><p>${esc(l.decision.reason)}</p><small>${esc(new Date(l.decision.at).toLocaleString('en-GB'))}</small></div>`}
 ${l.status==='Approved'&&!reason?btn6('Export approved draft','ReviewExport:'+id,'download'):''}<p>No ledger posting. This adjustment is part of the prepayments schedule. Avoid counting it twice in the monthly journal.</p>`)
}

