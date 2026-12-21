
'use strict';
let ppCompany=0,ppTab=0,ppBusy=false;
const ppEntity=()=>entity<0?Math.min(entities.length-1,ppCompany):entity;
const ppTask=()=>ppFor(db,month(),ppEntity());
const ppEdit=t=>t.owner===db.actor&&t.phase<2;
function invoiceReason(r){
 if(r.status==='excluded')return r.reason||'Excluded';
 if(r.status==='accepted')return r.posted<db.period?'Opening item':'Added';
 if(r.posted!==db.period)return 'Check posting month';
 if(!r.start||!r.end)return 'Check coverage';
 if(r.end<=lastDate(db.period))return 'Current expense';
 if(validItem(r))return 'Missing details';
 return 'Possible prepayment'
}
function ppHeader(){
 const t=ppTask();
 return (entity<0?`<select aria-label="Prepayments entity" id="ppCompany">${options(entities,ppEntity())}</select>`:'')+
  (t?.pp?b('Excel','ppExcel:'+t.pp.versions.length,'download')+(ppEdit(t)?b('Scan invoices','ppScan','upload','primary'):b('Open task','open:'+t.id,'list','primary')):'')
}
const ppAccountBox=()=>`<div class="ppAccount">${input('ppAccount','Prepayment account for this workspace',ppCode(db),'inputmode="numeric" maxlength="10"')}</div>`;
function prepayView(){
 const t=ppTask(),company=esc(entities[ppEntity()]);
 if(!t)return `<div class="surface intro"><h2>Prepayments · ${company}</h2><p>No reconciliation for account ${ppCode(db)} yet.</p>${ppAccountBox()}${b('Add prepayments task','ppCreate','plus','primary')}</div>`;
 if(!t.pp)return `<div class="surface intro"><h2>Prepayments · ${company}</h2><p>Start an invoice schedule for account ${t.code}. It will become the supporting figure for this reconciliation. Any uploaded originals stay in the file history. The ledger stays independent.</p>
 ${t.source!==null?'<p class="warn">This replaces the existing workpaper amount of '+gbp(t.source)+' with an empty schedule. Enter outstanding cover before submitting.</p>':''}
 ${ppEdit(t)?ppAccountBox()+'<div class="tools">'+b('Start schedule','ppStart','plus','primary')+b('Change account','ppAccount','check')+'</div>':b('Open task','open:'+t.id,'list','primary')}</div>`;
 const {items,versions}=t.pp,totals=ppTotals(items,db.period);
 const waiting=items.filter(r=>r.status==='pending'),ready=waiting.filter(r=>!validItem(r)&&r.posted===db.period&&r.end>lastDate(db.period));
 const excluded=items.filter(r=>r.status==='excluded');
 const amt=sum(ready,r=>allocation(r,db.period).closing);
 const edit=ppEdit(t);
 const columns=[['Opening',totals.opening],['Additions',totals.added],['Releases',totals.release],['Closing',totals.closing]];
 const header=`<div class="surface ppTop"><div class="pair">
 <div><h2>${company}</h2><small>${t.code} · ${esc(t.proof)} · Daily allocation</small></div>
 <div class="tools">${badge(taskStatus(month(),t))}${b('Reconcile','open:'+t.id,'rec')}</div></div>
 <div class="ppTotals">${columns.map(([name,n])=>`<div><small>${name}</small><b>${gbp(n)}</b></div>`).join('')}</div>
 <div class="ppMatch"><span>Ledger <strong>${gbp(t.gl)}</strong></span><span class="${gap(t)?'late':''}">Difference <strong>${gbp(gap(t))}</strong></span>
 ${b('Draft journal','ppJournal','file','link')}</div></div>
 <div class="pair toolbar ppbar"><span>${edit?'Preparing as '+esc(team[t.owner]):'Assigned to '+esc(team[t.owner])} · ${esc(team[t.reviewer])} reviews</span>
 ${!edit?b(t.phase>=2?'View sign-off':'Switch to preparer',t.phase>=2?'open:'+t.id:'ppSwitch','','link'):db.label==='Demo group'&&db.period==='2026-12'&&!items.some(r=>r.demo)?b('Try 4 sample invoices','ppDemo','file','link'):b('Add invoice','ppManual','plus','link')}</div>
 <div class="tabs">${[['Schedule',totals.items.length],['To review',waiting.length],['Excluded',excluded.length],['Files & versions',versions.length+(t.files?.length||0)]].map(([name,n],k)=>`<button data-do="ppTab:${k}" class="${ppTab===k?'active':''}">${name}<span>${n}</span></button>`).join('')}</div>`;
 if(ppTab===3)return header+`<div class="surface history ppList">${versions.slice().reverse().map(v=>`<div class="log pair"><div><b>Prepayments · ${v.p} · v${v.v}</b><small>${esc(team[v.by]||v.by)} · ${new Date(v.at).toLocaleString('en-GB')} · ${gbp(sum(v.items,r=>r.closing))}</small></div>${b('Excel','ppExcel:'+v.v,'download')}</div>`).join('')}${fileList(t)}</div>`;
 if(ppTab===1||ppTab===2){
  const pending=ppTab===1,data=pending?waiting:excluded;
  return header+(pending?`<p class="endline">${ready.length} potential deferrals · ${gbp(amt)} before review. Confirm the posting, service period and amount for each. Only confirmed items enter the closing balance.</p>`:'')+
  `<div class="surface ppList">${data.map(r=>`<div class="ppLine"><div><b>${esc(r.vendor||r.file?.name||'Unidentified supplier')}</b><small>${esc(r.invoice||'Reference needed')} · ${esc(r.voucher||'Voucher needed')}</small></div><div>${r.start&&r.end?dateName(r.start)+' – '+dateName(r.end):'Dates missing'}<small>${esc(invoiceReason(r))}</small></div><b>${gbp(r.net)}</b>${b(pending&&edit?'Review':'View','ppRow:'+items.indexOf(r))}</div>`).join('')||'<div class="empty">No invoices in this view.</div>'}</div>`
 }
 return header+`<div class="surface scroll ppList"><table class="prepay"><thead><tr><th>Supplier / invoice</th><th>Service dates</th><th>Opening</th><th>Added</th><th>Released</th><th>Closing</th></tr></thead><tbody>${totals.items.map(r=>`<tr class="row" data-do="ppRow:${items.findIndex(s=>s.uid===r.uid)}"><td><button>${esc(r.vendor)}</button><small>${esc(r.invoice)} · ${esc(r.voucher)}</small></td><td>${fmt(r.start)} ${r.start.slice(0,4)}<small>to ${fmt(r.end)} ${r.end.slice(0,4)}</small></td>${['opening','added','release','closing'].map(k=>`<td class="price">${gbp(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>
 ${totals.items.length?'':'<div class="empty">Scan expenses or add an invoice to begin the schedule.</div>'}</div>
 <p class="endline">Select a supplier for the original evidence and calculation. Confirmed items roll forward until their cover ends. The Review tab in Excel keeps pending and excluded items separate. No journals are posted.</p>`
}
function fileList(t){
 return (t.files||[]).map((f,k)=>`<div class="log pair"><div><strong>${esc(f.name)}</strong><small>${f.period} · ${esc(f.sheet)}!${esc(f.ref)} · ${gbp(f.value)}${f.carried?' · Previous copy':f.id===t.activeFile?' · Linked':' · Supporting copy'}</small></div>
 <div class="tools">${b('Save file','backing:'+t.id+'-'+k,'download','link')}${!t.pp&&!t.map9&&!t.link9&&!f.detail9&&ppEdit(t)&&selected===t.id?b('Reuse','reuse:'+t.id+'-'+k,'','link'):''}</div></div>`).join('')
}
function ppEvidence(t){
 return (t.pp||t.code===ppCode(db)?`<div class="ppLinks">${b('Prepayments schedule','ppOpen:'+t.entity,'rec','link')}${t.pp?b('Excel v'+t.pp.versions.length,'ppFile:'+t.id,'download','link'):''}</div>`:'')+
 (t.files?.length?'<h3>Excel evidence</h3>'+fileList(t):'')
}
function scanDialog(){
 show('Scan posted expenses',`<h2>${esc(entities[ppEntity()])} · ${fmt(db.period,true)}</h2>
 <p>Choose expenses already posted in this period. Use one invoice per text-based PDF or text file. A CSV can contain multiple invoices. Include the service period in Description. Files stay in this browser.</p>
 <label>Invoices or posting export<input id="inFiles" type="file" multiple accept=".pdf,.txt,.csv"></label>
 ${b('Download CSV template','ppTemplate','download','link')}
 ${area('invoiceText','Or paste one invoice','', 'placeholder="Supplier, invoice number, voucher, expense GL, net amount and period of cover"')}
 <p>Meridian suggests service dates from the words around each date range. Image-only PDFs and unclear fields need manual entry. Check UK dates, signed amounts and any mixed services.</p>
 <div class="tools">${b('Scan for prepayments','ppRun','search','primary')}${b('Manual entry','ppManual')}</div><div id="scanStatus" role="status"></div>`)
}
function invoiceForm(k){
 const t=ppTask(),r=t.pp.items[k]||{status:'pending',posted:db.period},edit=ppEdit(t)&&r.posted>=db.period||ppEdit(t)&&r.status==='pending';
 const canEdit=edit||r.openingEntry&&ppEdit(t)&&db.period===Object.keys(db.months).sort()[0];
 const dis=canEdit?'':'disabled',known=k>=0;
 show('Invoice evidence',`<h2>${esc(r.vendor||'Expense invoice')}</h2>
 <p>${esc(entities[t.entity])} · ${esc(invoiceReason(r))}</p>
 ${r.file?b('Original · '+r.file.name,'ppSource:'+k,'download','link'):''}
 ${r.text?`<details class="xlbox"><summary>Source text</summary><pre>${esc(r.text)}</pre></details>`:''}
 ${r.context?`<p class="endline">${esc(r.context)}</p>`:''}
 ${input('vendor','Supplier',r.vendor,dis+' maxlength="100"')}
 <div class="cols">${input('invoice','Invoice number',r.invoice,dis+' maxlength="65"')}${input('voucher','Posted voucher',r.voucher,dis+' maxlength="65"')}</div>
 <div class="cols">${input('expense','Expense GL',r.expense,dis)}${input('net','Net expense (£)',amount(r.net),dis)}</div>
 <div class="cols">${input('start','Service from',r.start,'type="date" '+dis)}${input('end','Service to',r.end,'type="date" '+dis)}</div>
 ${input('posted','Posting month',r.posted,'type="month" '+dis)}
 ${canEdit&&db.period===Object.keys(db.months).sort()[0]?'<label><input type="checkbox" id="openingEntry" '+(r.openingEntry?'checked':'')+'> Existing deferral posted before this first close</label>':''}
 <div id="calculation" data-basis="${r.basis==='monthly'?'monthly':'daily'}" class="box"></div>
 ${canEdit?`<div class="tools">${b(r.status==='accepted'?'Update schedule':'Confirm prepayment','ppConfirm:'+k,'check','primary')}</div>
 ${known?area('reason','Reason if excluded',r.reason||'')+b('Exclude from schedule','ppExclude:'+k):''}`:`<p>${r.posted<db.period?'Carried from '+esc(r.posted)+'. Correct the invoice in its original period.':'Open as the preparer to change a draft.'}</p>`}`);
 calcPreview()
}
function readRow(){
 let net=null;try{net=pennies(val('net'))}catch{}
 return Object.fromEntries([...['vendor','invoice','voucher','expense','start','end','posted'].map(k=>[k,val(k).trim()]),['net',net]])
}
function calcPreview(){
 const r=readRow(),el=$('#calculation');
 if(!r.net||r.net<0||!dateOK(r.start)||!dateOK(r.end)||r.start>r.end){el.textContent='Enter the service dates and net expense to calculate the balance.';return}
 if(el.dataset?.basis==='monthly'){
  r.basis='monthly';el.textContent='Complete-month policy · '+gbp(unexpired(r,lastDate(db.period)))+' prepaid';return
 }
 const days=dayNo(r.end)-dayNo(r.start)+1,rem=Math.max(0,Math.min(days,dayNo(r.end)-dayNo(lastDate(db.period))));
 el.innerHTML='<small>'+rem+' of '+days+' days after '+dateName(lastDate(db.period))+'</small><h2>'+gbp(unexpired(r,lastDate(db.period)))+' prepaid</h2><small>'+gbp(r.net)+' × '+rem+' / '+days+' · rounded to pennies</small>'
}
function changeItem(k,accept){
 const t=ppTask();if(!ppEdit(t))throw Error('Reopen as preparer first.');
 const previous=t.pp.items[k];
 if(previous?.status==='accepted'&&previous.posted<db.period&&!(previous.openingEntry&&db.period===Object.keys(db.months).sort()[0]))throw Error('Correct the original month.');
 const r={...previous,...readRow(),uid:previous?.uid||crypto.randomUUID(),openingEntry:!!$('#openingEntry')?.checked,status:accept?'accepted':'excluded',reason:accept?'':val('reason').trim(),reviewedBy:db.actor};
 if(accept){
  if(r.basis==='monthly'&&(!dateOK(r.start)||!dateOK(r.end)||r.start.slice(-2)!=='01'||r.end!==lastDate(r.end.slice(0,7))))throw Error('This policy requires whole calendar months.');
  if(r.openingEntry&&r.posted>=db.period)throw Error('Use the original posting month before this close, or untick existing deferral.');
  ppCheck(t,r,db.period,db)
 }
 else if(!r.reason)throw Error('Give a reason for excluding this invoice.');
 if(k<0)t.pp.items.push(r);else t.pp.items[k]=r;
 refreshPP(month(),t,db.period,db.actor,(accept?'Confirmed ':'Excluded ')+r.vendor+' · '+r.invoice+(r.reason?' · '+r.reason:''));
 syncLater(db,t,db.period);
 ppTab=ppPending(t)?1:0;finish(accept?'Schedule and Excel updated':'Exclusion recorded')
}
function journalDialog(){
 const t=ppTask(),lines=journalLines(t,db.period);
 show('Draft journal',`<h2>${esc(entities[t.entity])}</h2><p>Assumes each invoice was fully expensed and prior adjustments remain in the ledger. Check for posted journals and reversals before using these lines.</p>
 ${ppPending(t)?'<p class="warn">Resolve outstanding invoices before export.</p>':''}
 ${lines.map((r,k)=>`<div class="log">${k%2?'':'<strong>'+esc(r[3])+'</strong><br>'}${esc(r[1])} · ${esc(r[2])} · GL ${r[4]}<br>${r[5]==='0.00'?'Cr '+gbp(pennies(r[6])):'Dr '+gbp(pennies(r[5]))}</div>`).join('')||'<p>No movements.</p>'}
 ${lines.length&&!ppPending(t)?b('Export draft CSV','ppJExport','download','primary'):''}`)
}


const postingHeader=['Posting month','Supplier','Invoice','Voucher','Expense GL','Net GBP','Description'];
function csvInvoices(text,p){
 const [h,...rows]=parseCsv(text);
 if(!h||postingHeader.join('|')!==h.join('|')||!rows.length||rows.length>300)throw Error('Use the posting CSV template with 1–300 rows.');
 return rows.map((row,i)=>{
  if(row.length!==7)throw Error('Check column count on CSV row '+(i+2));
  const [posted,vendor,invoice,voucher,expense,value,description]=row;
  const r=scanText(description,p);
  let net=null;
  try{net=pennies(value.replaceAll(',',''))}catch{}
  return {...r,posted,vendor,invoice,voucher,expense,net,text:postingHeader.map((k,j)=>k+' · '+row[j]).join('\n')}
 })
}
function addBatch(t,rows){
 if(!ppEdit(t))throw Error('Reopen the task as the preparer first.');
 if(!rows.length)throw Error('Choose an invoice or paste the invoice text.');
 const existing=new Set(t.pp.items.map(r=>r.text).filter(Boolean));
 let added=0;
 for(const row of rows){
  if(row.text&&existing.has(row.text))continue;
  if(row.text)existing.add(row.text);
  t.pp.items.push(row);
  acceptExpense(db,expenseEvent4(db,t.entity,db.period,row,'scan-'+row.uid,'Invoice scan'));added++
 }
 if(!added)throw Error('These invoice texts are already in this schedule.');
 refreshPP(month(),t,db.period,db.actor,'Scanned '+added+' invoice(s) · awaiting review');
 if(!t.phase)t.phase=1;
 ppTab=1;finish(added+' added for review'+(rows.length>added?' · '+(rows.length-added)+' duplicates skipped':''))
}
async function scanBatch(){
 if(ppBusy)return;
 const input=$('#inFiles'),files=[...input.files],raw=val('invoiceText').trim(),p=db.period,t=ppTask();
 if(files.length>30||sum(files,f=>f.size)>40000000)throw Error('Select up to 30 files and 40 MB per batch.');
 ppBusy=true;
 try{
  const rows=raw?[scanText(raw,p)]:[];
  for(const [i,file] of files.entries()){
   if($('#inFiles')!==input||!panel.open)return;
   $('#scanStatus').textContent='Reading '+(i+1)+' of '+files.length+'…';
   if(!/\.(pdf|txt|csv)$/i.test(file.name)||file.size>15000000)throw Error('Use PDF, CSV or TXT files up to 15 MB each.');
   const f=await archiveFile(file);
   if(/\.csv$/i.test(file.name)){
    rows.push(...csvInvoices(await file.text(),p).map(r=>({...r,file:f})));continue
   }
   let text='';
   if(/\.pdf$/i.test(file.name)){try{text=await pdfText(await file.arrayBuffer())}catch{}}else text=await file.text();
   const r=scanText(text,p);if(!text.trim())r.context='No readable text. Open the original and enter the amounts and dates manually.';
   rows.push({...r,file:f})
  }
  if($('#inFiles')===input&&panel.open&&t===ppTask())addBatch(t,rows)
 }finally{ppBusy=false}
}
function setAccountPP(){
 const raw=val('ppAccount').trim();
 if(!/^[1-9]\d{0,9}$/.test(raw))throw Error('Use a GL number with 1–10 digits and no leading zero.');
 if(settings16(db).prefix.split(',').some(k=>raw.startsWith(k)))throw Error('Use a balance sheet account. '+raw+' is in your expense range.');
 db.ppAccount=+raw
}
function v3Action(a,x){
 const i=Number(x),t=ppTask(),m=month();
 switch(a){
 case 'ppOpen':ppCompany=i;entity=i;page=6;ppTab=0;panel.close();return render();
 case 'ppAccount':setAccountPP();return finish('Prepayment account set to '+ppCode(db));
 case 'ppCreate':
  setAccountPP();if(ppTask())return finish('Prepayments use the existing '+ppCode(db)+' reconciliation');
  configure(m,db.actor,{name:'Reconcile prepayments',desc:'Review expense invoices and agree the remaining service balance.',entity:ppEntity(),code:ppCode(db),prepMins:45,reviewMins:15,bd:2,due:deadline(db.period,2),deps:[],owner:db.actor,reviewer:(db.actor+1)%team.length,auto:false});
  return finish('Prepayments task created');
 case 'ppStart':
  if(t.map9||t.link9)throw Error('Disconnect the existing workpaper link first.');
  if(t.pp||!ppEdit(t))throw Error('Open the task as preparer first.');
  if($('#ppAccount')&&val('ppAccount').trim()!==String(t.code))throw Error('Select Change account first, or put '+t.code+' back.');
  t.pp={items:[],versions:[]};t.auto=false;refreshPP(m,t,db.period,db.actor,'Created prepayment schedule');
  return finish('Schedule started');
 case 'ppTab':ppTab=i;return render();
 case 'ppSwitch':actAs(t.owner);return finish('Switched to preparer');
 case 'ppScan':return scanDialog();
 case 'ppDemo':return addBatch(t,sampleInvoices.map(s=>({...scanText(s,db.period),demo:true})));
 case 'ppRun':return scanBatch().catch(error);
 case 'ppRow':return invoiceForm(i);
 case 'ppManual':return invoiceForm(-1);
 case 'ppConfirm':return changeItem(i,true);
 case 'ppExclude':return changeItem(i,false);
 case 'ppTemplate':return exportGrid('Expense-invoices-'+db.period+'.csv',[postingHeader]);
 case 'ppJournal':return journalDialog();
 case 'ppJExport':return exportGrid('Draft-prepayments-'+db.period+'.csv',[['Date','Company','Voucher','Description','Account','Debit','Credit'],...journalLines(t,db.period).map(row=>row.map(z=>/^\s*[=+@-]/.test(z)?"'"+z:z))]);
 case 'ppSource':{
  const f=t.pp.items[i].file;return original(f).then(bytes=>fileOut(f.name,bytes,'application/octet-stream')).catch(error)
 }
 case 'ppFile':
 case 'ppExcel':{
  const row=a==='ppFile'?findTask(m,i):t,v=a==='ppFile'?row.pp.versions.at(-1):row.pp.versions[i-1];
  return fileOut(`Prepayments-${row.entity+1}-${v.p}-v${v.v}.xlsx`,scheduleFile(v,entities[row.entity]),xType)
 }
 case 'backing':
 case 'reuse':{
  const [id,k]=x.split('-').map(Number),task=findTask(m,id),f=task.files[k];
  return original(f).then(bytes=>{
   if(a==='backing')return fileOut(f.name,bytes,xType);
   if(selected!==id||!$('#xlFile')||!panel.open)return;
   const holder=new DataTransfer();holder.items.add(new File([bytes],f.name,{type:xType}));
   $('#xlFile').files=holder.files;$('#xlFile').closest('details').open=true;$('#xlFile').scrollIntoView({block:'center'});
   return pickExcel()
  }).catch(error)
 }
 }
}

