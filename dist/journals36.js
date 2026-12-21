'use strict';
// Journals written by a person: draft → submitted → approved → exported → found in the imported GL. The ERP posts them; nothing is
// posted here. db.journals36 rows: {uid,e,p,date,name,lines:[{a,v,text}],reverse,repeat,from,basis,owner,reviewer,status,history,files,export25}.
// Line values are signed pennies, debits positive. worker.cjs applies the same review rules and refuses unbalanced journals.
const list36=()=> (db.journals36||[]).filter(r=>r.p===db.period&&scope16().includes(r.e));
const total36=r=>sum9(r.lines.filter(l=>l.v>0).map(l=>l.v));
// One line each: account, debit, credit, description. Accepts a paste from Excel (tabs) or CSV, with or without a heading row.
function parse36(text){
 const raw=text.trim();if(!raw)throw Error('Enter at least two lines.');
 let rows=raw.includes('\t')?raw.split(/\r?\n/).map(l=>l.split('\t')):parseCsv(raw);
 rows=rows.map(r=>r.map(c=>String(c).trim())).filter(r=>r.some(Boolean));
 if(/^(main ?)?account\b/i.test(rows[0]?.[0]||''))rows.shift();
 const lines=rows.map((r,i)=>{
  const at='Line '+(i+1)+': ',[a,dr='',cr='',...rest]=r;
  if(!/^[A-Za-z0-9][\w.-]{0,99}$/.test(a||''))throw Error(at+'check the account.');
  let d,c;try{d=dr?money10(dr):0;c=cr?money10(cr):0}catch(e){throw Error(at+e.message)}
  if(d<0||c<0||!d===!c)throw Error(at+'enter a positive debit or a positive credit, not both.');
  return {a,v:d-c,text:rest.filter(Boolean).join(', ').slice(0,200)}
 });
 if(lines.length<2||lines.length>200)throw Error('Use 2 to 200 lines.');
 const out=sum9(lines.map(l=>l.v));
 if(out)throw Error('The journal is out of balance by '+gbp(Math.abs(out))+'. '+(out>0?'Debits':'Credits')+' are higher.');
 return lines
}
const text36=lines=>['Account\tDebit\tCredit\tDescription',...lines.map(l=>[l.a,l.v>0?amount(l.v):'',l.v<0?amount(-l.v):'',l.text].join('\t'))].join('\n');
// Short reference that fits D365's 20-character voucher and batch fields and leaves room for text in a 60-character description.
const ref36=r=>'MJ'+r.uid.replace(/[^a-z0-9]/gi,'').slice(0,10).toUpperCase();
// D365 lines carry main accounts, so segments after the first dash are left out when comparing with an imported D365 ledger.
const main36=a=>db.gl10?.d365codes?a.split('-')[0]:a;
const shape36=r=>JSON.stringify(r.lines.map(l=>[l.a,l.v]).sort());
// Points for the preparer and reviewer to check. None of them block.
function warnings36(r){
 const out=[],known=new Set(Object.entries(db.gl10?.data||{}).filter(([k])=>k.startsWith(r.e+'/')).flatMap(([,d])=>d.rows.map(l=>l.a)));
 const odd=known.size?[...new Set(r.lines.map(l=>main36(l.a)))].filter(a=>!known.has(a)):[];
 if(odd.length)out.push('Not used in the imported ledger for this company: '+odd.join(', ')+'.');
 const twin=(db.journals36||[]).find(x=>x.uid!==r.uid&&x.e===r.e&&x.p===r.p&&x.status!=='returned'&&shape36(x)===shape36(r));
 if(twin)out.push('Same accounts and amounts as “'+twin.name+'”. Check it is not a duplicate.');
 return out
}
// Compares the journal, or its reversal, with GL lines carrying its Adjustment ID, in that column or in the description (D365 exports have no ID column).
function match36(r,reverse=false){
 const p=reverse?nextPeriod(r.p):r.p,date=reverse?p+'-01':r.date,data=rows16(db,r.e,p),actual=data.filter(l=>l.adjustment===r.uid||!!l.text&&(l.text.includes(r.uid)||l.text.includes(ref36(r)))),sign=reverse?-1:1;
 const key=(a,v)=>a+'|'+v,want=r.lines.map(l=>key(main36(l.a),l.v*sign)).sort().join(),got=actual.map(l=>key(l.a,l.v)).sort().join();
 const exact=want===got&&actual.every(l=>l.d===date&&l.j===actual[0].j);
 return {date,actual,exact,status:!data.length?'No extract':!actual.length?'Not found':exact?'Posted':actual.length>r.lines.length?'Possible duplicate':'Mismatch'}
}
const states36={draft:'Draft',submitted:'Awaiting review',returned:'Returned'};
const state36=r=>states36[r.status]||(match36(r).actual.length||r.export25?match36(r).status==='Not found'||match36(r).status==='No extract'?'Exported':match36(r).status:'Approved');
const ready36=()=>list36().filter(r=>r.status==='approved'&&!r.export25&&!match36(r).actual.length);
const due36=()=>{const p=previous10(db.period);return (db.journals36||[]).filter(r=>r.p===p&&r.repeat&&r.status==='approved'&&scope16().includes(r.e)&&!db.journals36.some(x=>x.p===db.period&&x.from===r.uid))};
const reversals36=()=>{const p=previous10(db.period);return (db.journals36||[]).filter(r=>r.p===p&&r.reverse&&r.status==='approved'&&scope16().includes(r.e))};
// Work left this month: undecided journals, approved ones not yet seen in the GL, and reversals not yet seen.
const open36=()=>list36().filter(r=>r.status!=='approved'||!match36(r).exact).length+reversals36().filter(r=>!match36(r,true).exact).length+due36().length;
function export36(rows){
 return rows.flatMap(r=>[false,...(r.reverse?[true]:[])].flatMap(rev=>r.lines.map(l=>{const v=rev?-l.v:l.v;return [rev?nextPeriod(r.p)+'-01':r.date,entities[r.e],r.uid,rev?'Reversal':'Journal',r.name,'',l.a,v>0?amount(v):'0.00',v<0?amount(-v):'0.00',team[r.owner],reviewerNames(r),l.text||r.basis]})))
}
// Microsoft's General journal entity, imported through Data management. The entity has no company column, so there is one file per
// company, imported while in that legal entity. Vouchers and batches are placeholders that D365 replaces from its number sequences.
// A reversal is its own batch, so it can be posted once next month is open.
const headD36=['JOURNALBATCHNUMBER','LINENUMBER','JOURNALNAME','DESCRIPTION','ACCOUNTTYPE','ACCOUNTDISPLAYVALUE','TRANSDATE','VOUCHER','CURRENCYCODE','DEBITAMOUNT','CREDITAMOUNT','TEXT'];
function exportD36(rows,journal){
 return rows.flatMap(r=>[false,...(r.reverse?[true]:[])].flatMap(rev=>{
  const id=ref36(r)+(rev?'R':'');
  return r.lines.map((l,i)=>{const v=rev?-l.v:l.v;return [id,i+1,journal,((rev?'Reversal ':'')+r.name).slice(0,60),'Ledger',l.a,rev?nextPeriod(r.p)+'-01':r.date,id,'GBP',v>0?amount(v):'0.00',v<0?amount(-v):'0.00',(ref36(r)+' '+(l.text||r.name)).slice(0,60)]})
 }))
}
const code36=e=>Object.entries(db.gl10?.d365codes||{}).find(([,i])=>+i===e)?.[0]||entities[e].replace(/[^a-z0-9]+/gi,'-');
const fileD36=(rows,journal,copy='',kind='journals')=>csv10(copy+'D365-'+kind+'-'+code36(rows[0].e)+'-'+db.period,[headD36,...exportD36(rows,journal)]);
// The D365 part of an export screen, for journals people write and for approved adjustments.
function boxD36(rows,action,more=''){
 const count=e=>rows.filter(r=>r.e===e).length,list=scope16().filter(count);
 return `<div class="box"><h3>D365 Finance</h3><p>A file for the General journal data entity. Import it in Data management while in that company, then post the journal in D365.</p>
 <div class="cols">${pick4('exportCompany36','Company',Object.fromEntries(list.map(e=>[e,entities[e]+' · '+count(e)])),list[0])}${input('journalName36','D365 journal name',db.d365journal||'GenJrnl','maxlength="10"')}</div>${more}
 ${btn15('Download D365 file',action,'download','primary')}</div>`
}
function choiceD36(ready){
 const e=+val('exportCompany36'),journal=val('journalName36').trim(),rows=ready.filter(r=>r.e===e);
 if(!rows.length)throw Error('No approved journals to export for this company.');
 if(!/^[\w-]{1,10}$/.test(journal))throw Error('Enter the journal name set up in D365, up to 10 characters.');
 return {rows,journal}
}
function exportBox36(){
 const rows=ready36();
 if(!rows.length)throw Error('No approved journals to export.');
 show('Export journals',`<div class="wp9"><h2>${rows.length} approved · ${fmt(db.period,true)}</h2><p>Each journal exports once. Further copies need a reason.</p>
 ${boxD36(rows,'X36ExportD')}
 <div class="box"><h3>Another system</h3><p>One plain CSV with every company, preparers and approvers.</p>${btn15('Download CSV','X36ExportAll','download')}</div></div>`)
}
function exported36(rows,extra={}){
 for(const r of rows){r.export25={at:new Date().toISOString(),by:db.actor,...extra};log36(r,'exported',extra.journal?'D365 · '+ref36(r):'')}
 finish(rows.length+' journal'+(rows.length>1?'s':'')+' exported')
}
function body36(){
 const rows=list36(),due=due36(),back=reversals36();
 return `<div class="intro9 pair"><div><strong>Journals</strong><p>Write or paste a journal, have someone else approve it, then upload the export to your ERP. Import the GL afterwards to confirm it posted, matched on the reference in the line description. Nothing is posted from here.</p></div><div class="tools">${ready36().length?btn15('Export '+ready36().length+' approved','X36Export','download'):''}${btn15('New journal','X36New','plus','primary')}</div></div>
 ${due.length?`<div class="pair intro9"><p>${due.length} recurring journal${due.length>1?'s':''} from ${fmt(previous10(db.period),true)} not yet prepared.</p>${btn15('Create '+(due.length>1?'drafts':'draft'),'X36Repeat','refresh')}</div>`:''}
 <section class="surface">${rows.map(r=>`<div class="item16"><div><strong>${esc(r.name)}</strong><small>${esc(entities[r.e])} · ${esc(r.date)}${r.reverse?' · Reversing':''}${r.repeat?' · Monthly':''}</small></div><div>${state36(r)}<small>${names47(r)}</small></div><strong>${gbp(total36(r))}</strong>${btn15('Open','X36Open:'+r.uid,'right','link')}</div>`).join('')||'<div class="empty10"><h2>No journals this month</h2><p>Suggested accruals and deferrals stay under Adjustments.</p></div>'}</section>
 ${back.length?`<h3>Reversals due ${esc(db.period)}-01</h3><section class="surface">${back.map(r=>`<div class="item16"><div><strong>${esc(r.name)}</strong><small>${esc(entities[r.e])}</small></div><span>${match36(r,true).status}</span><strong>${gbp(total36(r))}</strong>${btn15('Open','X36Open:'+r.uid,'right','link')}</div>`).join('')}</section>`:''}`
}
let draft36=null;
function form36(r){
 show(r?.uid?'Edit journal':'New journal',`<div class="wp9 gl11 wide27"><h2>${fmt(db.period,true)}</h2>
 <div class="cols">${pick4('company36','Company',Object.fromEntries(scope16().map(e=>[e,entities[e]])),r?.e??scope16()[0])}${input('date36','Posting date',r?.date||lastDate(db.period),'type="date"')}</div>
 ${input('name36','Journal name',r?.name||'','maxlength="110"')}
 <label>Lines · account, debit, credit, description<textarea id="lines36" rows="9" maxlength="40000" spellcheck="false">${esc(r?.lines?text36(r.lines):'Account\tDebit\tCredit\tDescription\n')}</textarea></label><p>Paste the four columns from Excel, or type them with commas.</p>
 <label class="ack9"><input id="reverse36" type="checkbox" ${r?.reverse?'checked':''}>Reverse on ${nextPeriod(db.period)}-01</label>
 <label class="ack9"><input id="repeat36" type="checkbox" ${r?.repeat?'checked':''}>Prepare again every month</label>
 ${area('basis36','Reason and evidence reference',r?.basis||'')}
 ${(r?.files||[]).map((f,i)=>`<label class="ack9"><input id="keep36${i}" type="checkbox" checked>Keep ${esc(f.name)}</label>`).join('')}
 <label>Supporting files · up to 25 MB each<input id="files36" type="file" multiple></label>
 ${pick4('reviewer36','Reviewer',team,r?.reviewer??(db.actor+1)%team.length)}${pick47('second36',r)}
 ${btn15('Check journal','X36Preview','right','primary')}</div>`)
}
function read36(old){
 const r={uid:old?.uid||id4(),e:+val('company36'),p:db.period,date:val('date36'),name:val('name36').trim(),lines:parse36(val('lines36')),reverse:$('#reverse36').checked,repeat:$('#repeat36').checked,basis:val('basis36').trim(),owner:db.actor,reviewer:+val('reviewer36'),history:old?.history||[],files:(draft36.files||[]).filter((_,i)=>$('#keep36'+i)?.checked)};
 if(old?.from)r.from=old.from;
 if(!dateOK(r.date)||r.date.slice(0,7)!==db.period)throw Error('Use a posting date in '+fmt(db.period,true)+'.');
 if(!r.name||!r.basis)throw Error('Add a name, and a reason with its evidence.');
 if(!scope16().includes(r.e)||!team[r.reviewer]||r.reviewer===r.owner)throw Error('Choose a company and a separate reviewer.');
 r.reviewer2=read47('second36',r.owner,r.reviewer,total36(r));r.first44=null;
 return r
}
function open36View(r,preview=false){
 const warn=r.status==='approved'?[]:warnings36(r),m=r.status==='approved'?match36(r):null,mine=r.owner===db.actor;
 show('Journal · '+entities[r.e],`<div class="wp9 gl11 wide27"><h2>${esc(r.name)}</h2><p>${preview?'Not submitted yet':state36(r)} · ${esc(r.date)} · ${names47(r)}${preview?'':' · '+ref36(r)}${r.first44?' · First review by '+esc(team[r.first44.by]):''}</p>
 <p>${esc(r.basis)}</p>${r.reverse?`<p>Reverses on ${nextPeriod(r.p)}-01.</p>`:''}${r.repeat?'<p>Prepared again every month.</p>':''}
 ${(r.files||[]).map((f,i)=>preview?`<p>${esc(f.name)}</p>`:btn15(f.name,'X36File:'+r.uid+'|'+i,'download','link')).join('')||'<p>No supporting files.</p>'}
 ${warn.map(w=>`<p class="warn">${esc(w)}</p>`).join('')}
 ${table11(['Account','#Debit','#Credit','Description'],r.lines.map(l=>`<tr><td>${esc(l.a)}</td>${num11(l.v>0?gbp(l.v):'')}${num11(l.v<0?gbp(-l.v):'')}<td>${esc(l.text)}</td></tr>`).join('')+`<tr><td><strong>Total</strong></td>${num11(gbp(total36(r)))}${num11(gbp(total36(r)))}<td></td></tr>`)}
 ${m&&m.actual.length&&!m.exact?`<p class="warn">The GL has this journal's ID but not the same lines, date or single voucher.</p>${m.actual.map(l=>`<p>${esc(l.d+' · '+l.j+' · '+l.a)} · ${gbp(l.v)}</p>`).join('')}`:''}
 ${preview?`<div class="tools">${btn15('Edit','X36Back')}${btn15('Submit for review','X36Submit','check','primary')}</div>`:
 r.status==='submitted'?(reviewerNow(r)===db.actor?area('reply36','Review note')+`<div class="tools">${btn15('Return','X36Return:'+r.uid)}${btn15(approve47(r),'X36Approve:'+r.uid,'check','primary')}</div>`:btn15('Switch to '+team[reviewerNow(r)],'X36Switch:'+r.uid,'people')):
 ['draft','returned'].includes(r.status)?(mine?btn15('Edit and submit','X36Edit:'+r.uid,'','primary'):btn15('Switch to '+team[r.owner],'X36Switch:'+r.uid,'people')):
 r.export25?`<p>Exported ${esc(r.export25.at.slice(0,10))} by ${esc(team[r.export25.by])}. Correct it with a new journal.</p>${m.actual.length?'':area('reply36','Reason for another copy')+btn15('Download another copy','X36Copy:'+r.uid,'download')}`:
 mine&&!m.actual.length?area('reply36','Reason to reopen')+btn15('Reopen','X36Reopen:'+r.uid):''}
 <details><summary>History</summary>${r.history.map(h=>`<p>${esc(h.at.slice(0,10)+' · '+(team[h.by]||h.by)+' · '+h.status+' '+h.reason)}</p>`).join('')}</details></div>`)
}
const log36=(r,status,reason)=>{r.history=[...r.history,{at:new Date().toISOString(),by:db.actor,status,reason}];note(month(),null,db.actor,'Journal '+status+' · '+r.name+' · '+gbp(total36(r))+(reason?' · '+reason:''))};
// Files are stored when the journal is checked, before it is submitted, so a failed upload never leaves a journal without its evidence.
async function preview36(){
 const d=draft36;if(d?.w!==db)throw Error('Reopen the journal.');
 if(d.busy)return;
 const item=read36(d.old),picked=[...($('#files36').files||[])];
 if(picked.some(f=>!f.size||f.size>25e6))throw Error('Use non-empty files up to 25 MB each.');
 if(item.files.length+picked.length>10)throw Error('Attach up to 10 files.');
 d.busy=true;
 try{
  for(const f of picked){const saved=await archiveFile(f);item.files.push(saved);(d.files??=[]).push(saved)}
  if(d!==draft36||d.w!==db||item.owner!==db.actor||item.p!==db.period||!panel.open)return;
  d.item=item;d.files=item.files;return open36View(item,true)
 }finally{d.busy=false}
}
function handle36(a,x){
 if(a==='New'){draft36={w:db,old:null,files:[]};return form36()}
 if(a==='Preview')return preview36();
 if(a==='File'){
  const [uid,i]=x.split('|'),f=(db.journals36||[]).find(r=>r.uid===uid)?.files?.[i];if(!f)throw Error('File not found.');
  return original(f).then(bytes=>fileOut(f.name,bytes,'application/octet-stream'))
 }
 if(a==='Back')return form36(draft36.item);
 if(a==='Submit'){
  const {w,old,item}=draft36||{};
  if(w!==db||!item||item.owner!==db.actor||item.p!==db.period||old&&(old.owner!==db.actor||!['draft','returned'].includes(old.status)))throw Error('Reopen the journal.');
  item.status='submitted';log36(item,'submitted','');
  if(old){Object.assign(old,item)}else (db.journals36??=[]).push(item);
  draft36=null;return finish('Journal sent to '+team[item.reviewer])
 }
 if(a==='Repeat'){
  const from=due36();if(!from.length)throw Error('No recurring journals to prepare.');
  for(const r of from){
   const day=r.date===lastDate(r.p)?lastDate(db.period):[db.period+r.date.slice(7),lastDate(db.period)].sort()[0];
   const copy={uid:id4(),e:r.e,p:db.period,date:day,name:r.name,lines:structuredClone(r.lines),reverse:r.reverse,repeat:true,from:r.uid,basis:r.basis,owner:r.owner,reviewer:r.reviewer,reviewer2:second(r),status:'draft',history:[]};
   db.journals36.push(copy);log36(copy,'drafted','from '+r.p)
  }
  return finish(from.length+' draft'+(from.length>1?'s':'')+' created. Check each amount before submitting.')
 }
 if(a==='Export')return exportBox36();
 if(a==='ExportAll'){
  const rows=ready36();if(!rows.length)throw Error('No approved journals to export.');
  csv10('Journals-'+db.period,[head17,...export36(rows)]);return exported36(rows)
 }
 if(a==='ExportD'){
  const {rows,journal}=choiceD36(ready36());
  db.d365journal=journal;fileD36(rows,journal);return exported36(rows,{journal})
 }
 const r=(db.journals36||[]).find(r=>r.uid===x);if(!r||!scope16().includes(r.e))throw Error('Journal not found.');
 if(a==='Open')return open36View(r);
 if(a==='Switch'){actAs(r.status==='submitted'?reviewerNow(r):r.owner);persist();render();return open36View(r)}
 if(a==='Edit'){
  if(r.owner!==db.actor||!['draft','returned'].includes(r.status)||r.p!==db.period)throw Error('Only the preparer can edit a draft or returned journal, in its own month.');
  draft36={w:db,old:r,files:[...r.files||[]]};return form36(r)
 }
 const reason=val('reply36').trim();
 if(a==='Approve'||a==='Return'){
  if(r.status!=='submitted'||reviewerNow(r)!==db.actor||r.owner===db.actor)throw Error('Use the assigned independent reviewer.');
  if(a==='Return'&&!reason)throw Error('Explain why this needs changes.');
  if(a==='Approve'&&sum9(r.lines.map(l=>l.v)))throw Error('The journal does not balance.');
  if(a==='Approve'&&firstReview47(db,r,total36(r),db.actor)){log36(r,'first review done',reason);return finish('Passed to '+team[r.reviewer2])}
  if(a==='Return')r.first44=null;
  r.status=a==='Approve'?'approved':'returned';log36(r,r.status,reason);return finish('Journal '+r.status)
 }
 if(a==='Reopen'){
  if(r.status!=='approved'||r.owner!==db.actor||r.export25||match36(r).actual.length||!reason)throw Error('Only the preparer can reopen a journal that has not been exported, with a reason.');
  r.status='returned';r.first44=null;log36(r,'reopened',reason);return finish('Journal reopened')
 }
 if(a==='Copy'){
  if(!r.export25||match36(r).actual.length||!reason)throw Error('Check the GL first and explain why another copy is needed.');
  if(r.export25.journal)fileD36([r],r.export25.journal,'COPY-'+ref36(r)+'-');else csv10('COPY-'+r.uid,[head17,...export36([r])]);
 log36(r,'exported again',reason);return finish('Another copy downloaded')
 }
}
modules16.push({id:'X36',name:'Journals',body:body36,handle:handle36})
