
'use strict';
function status24(){
 const tasks=scoped(),scope=scope16(),p=db.period,ledger=summarize11(months10(),p,db.gl10?.threshold||2500000);
 const adj=period17(),pp=tasks.filter(t=>t.pp),open=tasks.filter(t=>t.phase!==3);
 const pairs=view18(),entries=lines17(eligible25(adj));
 const candidates=scope.flatMap(e=>candidates16(db,e,p)).filter(r=>!db.adjust16?.some(a=>a.id===r.id&&a.src===r.src&&a.status!=='returned'));
 const checks=[
 ['Usage differences or pending approvals',reconcile35().filter(x=>x.status!=='Agreed').length,'deskGo:X35U'],
 ['Open support items',tasks.reduce((n,t)=>n+open26(t).length,0),'deskGo:X26'],
 ['Outstanding supplier bills past due',overdue35().length,'deskGo:X35B'],
 ['Unmatched cash lines',statements31().reduce((n,t)=>{const d=recon31(t);return n+d.b.length+d.g.length},0),'deskGo:X31'],
 ['Intercompany closing gaps',matrix32().filter(r=>r.gap!=null&&r.gap!==0).length,'deskGo:X32'],
 ['Transaction monitor hits',alerts30().length,'deskGo:X30'],
 ['Unconfirmed postings and reversals',posting25().filter(x=>!x.exact).length,'deskGo:X25'],
 ...Object.keys(schemas27).map((kind,i)=>[schemas27[kind].name+' pending review',registerRows27(kind).filter(r=>r.status!=='approved').length,'deskGo:'+routes35[kind]]),
 ['Journals to finish or confirm in the GL',open36(),'deskGo:X36'],
 ['Information requests still open',requests42().filter(r=>waiting42(r)||r.status==='submitted').length,'deskGo:X42'],
 ['Unapproved tasks',open.length,'nav:0'],
 ['Unresolved automated journal reviews',(db.studio?.runs||[]).filter(r=>r.period===p&&r.waiting&&scope.includes(r.entity)).length,'h7Journals'],
 ['Missing company extracts',scope.filter(e=>!rows16(db,e,p).length).length,'nav:13'],
 ['Unbalanced vouchers',issueCount11(ledger,ledger.flagged.filter(r=>ledger.flags.get(r).includes('balance'))),'nav:13'],
 ['Unresolved invoice lines',pp.reduce((s,t)=>s+t.pp.items.filter(x=>x.status==='pending').length,0),'nav:6'],
 ['Adjustment suggestions',candidates.length,'deskView:0'],
 ['Journal decisions or rechecks',adj.filter(r=>['Recheck','Awaiting review'].includes(state17(r))).length,'deskView:1'],
 ['Intercompany exceptions',pairs.filter(g=>!g.matched).length,'deskView:2'],
 ['Unexplained reconciliation differences',tasks.filter(t=>unexplained(t)).length,'nav:1'],
 ['Stale variance notes',ledger.accounts.filter(a=>history13(a,ledger).stale).length,'nav:13']
 ];
 const state=checks.some(([,n])=>n)||!tasks.length?'DRAFT':'CHECKS-CLEAR';
 return {tasks,scope,p,ledger,adj,pp,checks,pairs,state,entries}
}
function body24(){
 const s=status24();
 return `<div class="intro9 pair"><div><strong>Internal close pack · ${s.state}</strong><p>${esc(s.scope.map(e=>entities[e]).join(', '))} · ${fmt(s.p,true)} · ${s.tasks.length} tasks</p></div>${btn15('Prepare ZIP','PackPreview','download','primary')}</div>
 <div class="surface">${s.checks.map(([name,n,cmd])=>`<div class="pair row24"><strong>${esc(name)}</strong><div class="tools"><span class="badge s${n?5:3}">${n}</span>${b('Open',cmd,'right','link')}</div></div>`).join('')}</div>
 <p>Checks cover the items listed. Review remaining GL flags, mapped accounts, outstanding evidence and other workflow approvals separately. Downloads stay on this device.</p>`
}
function csv24(rows){
 return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(safe10(v)??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
function packDialog24(){
 const s=status24();
 show('Prepare internal pack',`<div class="wp9"><h2>${s.state} · ${s.p}</h2><p>${esc(s.scope.map(e=>entities[e]).join(', '))}</p>
 <p>Includes checklist, review status, task history, journal decisions and available workpapers. Where available, includes GL lines, management report, group activity for all-company scope and cash scenarios.</p>
 <label class="ack9"><input id="include24" type="checkbox">Include original linked workbooks and supporting invoice files</label>
 <p>Original files can contain other companies, hidden sheets or personal data. Inspect all contents before sharing. This is an internal review copy. No files are sent.</p>
 ${btn15('Download '+s.state+' pack','PackSave','download','primary')}<p id="progress24"></p></div>`)
}
async function pack24(include){
 const s=status24(),files={},pending=[],seen=new Set(),p=s.p,scope=s.scope;
 const stamp=new Date().toISOString(),label=db.label,adjust=s.adj;
 const name=s.state+'-'+p;
 const data=report19(),cash=cash23(),group=entity===-1?consolidation22():null;
 const upload=(f,key)=>{
  if(!include||!f||seen.has(f.id))return;
  seen.add(f.id);pending.push({f,key:'Originals/'+key+'-'+pending.length+'-'+f.name.replace(/[^a-z0-9_.-]/gi,'_').slice(-100)})
 };
 files['00-Read-me.txt']=[name,label,scope.map(i=>entities[i]).join(', '),stamp,'Internal GBP review copy. No ledger entries posted. Approval profiles are simulated.','Register files include the full approved schedules. Other reports may show comparison months. Journal CSVs are review copies. Use Approvals for controlled journal downloads.','Check for prior postings before using any journal. Illustrative management impacts assume unposted adjustments.','Files are included where data is available. Original attachments requested: '+(include?'yes':'no'),...s.checks.map(([k,v])=>k+' · '+v)].join('\r\n');
 files['Usage.csv']=csv24([['Company','Contract','Events','Units','Schedule','Status'],...reconcile35().map(t=>[entities[t.e],t.ref,t.lines.length,t.expected,t.recorded,t.status])]);
 files['Monitors.csv']=csv24([head30,...alerts30().flatMap(({rule,l})=>output30(rule,[l]))]);
 for(const kind of Object.keys(schemas27)){
  const approved=registerRows27(kind).filter(r=>r.status==='approved');
  if(approved.length)files['Registers/'+kind+'.csv']=csv24(rows27(kind,approved))
 }
 for(const [i,t] of statements31().entries())files['Cash/Statement-'+(i+1)+'.csv']=csv24(csv31(t));
 for(const [i,r] of (db.reports33||[]).entries())files['Reports/View-'+(i+1)+'.xlsx']=excel33(r);
 files['IC-positions.csv']=csv24([['A','B','Open A','Open B','Activity A','Activity B','Closing A','Closing B','Net gap','Unmatched','Basis'],...matrix32().map(r=>[entities[r.e],entities[r.f],...[...(r.start?.values||[null,null]),...r.move,...r.end,r.gap].map(amount),r.open,r.start?.basis||''])]);
 files['Supporting-items.csv']=csv24(csv26());
 files['Posting-checks.csv']=csv24(csv25());
 files['01-Checklist.csv']=csv24([['Company','Task ID','Task','Account','Due','Preparer','Reviewer','Status','Ledger GBP','Support GBP','Gap GBP','Evidence'],...s.tasks.map(t=>[entities[t.entity],t.id,t.name,t.code||'',t.due,team[t.owner],team[t.reviewer],states[taskStatus(month(),t)],amount(t.gl),amount(t.source),amount(gap(t)),t.proof])]);
 const ids=new Set(s.tasks.map(t=>t.id));
 files['02-Task-history.csv']=csv24([['Task ID','UTC','User','Event'],...month().history.filter(h=>ids.has(h.id)).map(h=>[h.id,h.at,team[h.who]||h.who,h.msg])]);
 files['03-Adjustments.csv']=csv24([['Company','Type','Supplier','Estimate','Status','Owner','Reviewer','Basis','Decision'],...(db.adjust16||[]).filter(r=>scope.includes(r.e)&&r.p===p).map(r=>[entities[r.e],r.kind,r.vendor,amount(r.value),r.status==='excluded'?'Excluded':state17(r),team[r.owner],team[r.reviewer],r.note,r.decision])]);
 if(list36().length)files['04-Journals.csv']=csv24([['Status',...head17],...list36().flatMap(r=>export36([r]).map(l=>[state36(r),...l]))]);
 if(s.entries.length)files['04-Approved-journals.csv']=csv24([head17,...s.entries]);
 if(s.ledger.rows.length)files['05-Ledger.xlsx']=report12(s.ledger);
 if(data.ready)files['06-Management.xlsx']=excel19(data);
 if(group?.ready)files['07-Group.xlsx']=groupFile22(group);
 if(cash.items.length&&!cash.missing.length)files['08-Cash.xlsx']=cashFile23(cash);
 for(const t of s.tasks){
  const prefix='Workpapers/Company-'+(t.entity+1)+'-Task-'+t.id,linked=t.files?.find(f=>f.id===t.activeFile);
  if(t.pp?.versions?.length)files[prefix+'-Prepayments.xlsx']=scheduleFile(t.pp.versions.at(-1),entities[t.entity]);
  if(t.link9&&t.versions9?.length)files[prefix+'-App.xlsx']=appBook9(t.versions9.at(-1));
  if(linked?.detail9)files[prefix+'-Excel.xlsx']=traceBook9(t,linked);
  upload(linked,'Task-'+t.id);
  for(const r of t.pp?.items||[])upload(r.file,'Task-'+t.id+'-invoice');
  if(t.pp)for(const f of t.files||[])if(!f.carried)upload(f,'Task-'+t.id+'-support')
 }
 for(const r of adjust)upload(r.file,'Journal-'+r.uid);
 for(const r of list36())for(const f of r.files||[])upload(f,'Journal-'+ref36(r));
 const sizes=pending.reduce((s,r)=>s+r.f.size,0);
 if(sizes>60e6||pending.length>500)throw Error('Use a smaller company scope or omit original files.');
 for(const item of pending){
  try{files[item.key]=new Uint8Array(await original(item.f))}catch{throw Error('Missing local original '+item.f.name+'. Restore it or export without original attachments.')}
 }
 for(const [key,file] of Object.entries(files))if(file instanceof Blob)files[key]=new Uint8Array(await file.arrayBuffer());
 files['Contents.txt']=Object.keys(files).join('\r\n');
 return {name,blob:packageParts(files,'application/zip')}
}
let packing24=false;
async function handle24(a){
 if(a==='Preview')return packDialog24();
 if(packing24)return;
 packing24=true;
 const el=$('#progress24');
 try{
  el.textContent='Preparing review files…';
  const result=await pack24($('#include24').checked);
  if(!panel.open||el!==$('#progress24'))return;
  fileOut('Meridian-'+result.name+'.zip',result.blob,'application/zip');panel.close();toast('Close pack prepared locally')
 }finally{packing24=false;el.textContent=''}
}
modules16.push({id:'Pack',name:'Close pack',body:body24,handle:handle24})

