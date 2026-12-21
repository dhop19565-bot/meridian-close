
'use strict';
let input10=null,stageGL10=null,batch10=null;
const glb=(label,key,icon='',cl='')=>b(label,'gl'+key,icon,cl);
const months10=()=>Object.values(db.gl10?.data||{}).filter(g=>entity<0||g.e===entity);
const lines10=p=>months10().filter(g=>g.p===p).flatMap(g=>g.rows);
const safe10=x=>typeof x==='string'&&/^\s*[=+@-]/.test(x)&&!/^[-+]?\d+(\.\d+)?$/.test(x)?"'"+x:x;
function csv10(name,rows){exportGrid(name+'.csv',rows.map(row=>row.map(safe10)))}
function controls10(){
 return (service4?.gl21?glb('Refresh Dynamics','Sync21','refresh'):'')+(months10().length?glb('Excel report','Report','download'):'')+(db.gl10?.d365codes?glb('Check D365 TB','TB36','check'):'')+glb('Template','Template','download')+glb('Import GL','Import','upload','primary')
}
function empty10(){
 return `<section class="surface empty10"><div class="mark10">${ic('rec')}</div><h2>Explore your general ledger</h2><p>Import a GBP transaction export to inspect account activity, see both sides of each journal and trace who posted it.</p><div class="tools">${glb('Import GL','Import','upload','primary')}${db.label==='Demo group'?glb('Try sample ledger','Sample','grid'):''}</div><small>Excel or CSV · Preview every import · No ledger postings</small></section>`
}
function import10(){
 input10=stageGL10=null;
 show('Import general ledger',`<div class="gl10"><h2>Choose a transaction export</h2><p>Use one header row and one row per posting. Include the posting date, account, voucher and either signed GBP or separate debit and credit columns.</p>
 <label>CSV or Excel workbook<input type="file" id="glUpload" accept=".csv,.xlsx"></label><p id="glNotice" aria-live="polite"></p>
 <div class="tools">${glb('Download template','Template','download')}${glb('D365 settings','D365Settings','settings')}${db.label==='Demo group'?glb('Try sample ledger','Sample','grid'):''}</div>
 <p>Include a company name or code for each line in group files. Optional fields include poster, approver, source, supplier, invoice and signed opening balance. Upload complete company months. A replacement supersedes the previous set of lines.</p></div>`)
}
function delimited10(text){
 const line=text.split(/\r?\n/,1)[0];
 const sep=[',',';','\t'].sort((a,b)=>line.split(b).length-line.split(a).length)[0];
 let quoted=false,out='';
 for(const c of text){
  if(c==='"')quoted=!quoted;
  if(!quoted&&c===','&&sep!==',')out+='\u001f';
  else out+=!quoted&&c===sep?',':c
 }
 return parseCsv(out).map(r=>r.map(x=>x.replaceAll('\u001f',',')))
}
async function file10(file,sheet=0){
 if(!file)return;
 const token={file,sheet,w:db};
 input10=token;stageGL10=null;
 const status=$('#glNotice');if(status)status.textContent='Reading file…';
 try{
  if(!/\.(csv|xlsx)$/i.test(file.name)||file.size>60e6)throw Error('Use .csv or .xlsx up to 60 MB.');
  const excel=/\.xlsx$/i.test(file.name);
  const text=excel?null:await file.text();
  const extra=excel?await xlsxGrid10(await file.arrayBuffer(),sheet):d365Detect10(text)?await d365Input10(text):{input:delimited10(text)};
  if(input10!==token||db!==token.w||!panel.open)return;
  if(extra.d365&&!extra.d365.ok)return d365Errors10(file,extra.d365);
  if(extra.sheets?.length>1&&!extra.input.length)extra.input=[[]];
  Object.assign(token,extra);
  map10(token)
 }catch(e){if(token===input10){if(status)status.textContent='';error(e)}}
}
function map10(t){
 input10=t;stageGL10=null;
 const ws=t.sheets?pick4('glSheet','Worksheet',t.sheets,t.sheet):'';
 show('Match ledger columns',`<div class="gl10">${ws}<p id="glNotice"></p></div>`);
 const grid=t.grid={...grid10(t.input,maxGL10),sheets:t.sheets,century:t.century};
 const remembered=db.gl10?.layouts?.find(l=>JSON.stringify(l.header)===JSON.stringify(grid.header));
 const map=t.map||remembered?.map||suggest10(grid.header);
 const options10=Object.fromEntries([[-1,'Unmapped'],...grid.header.map((h,i)=>[i,letters9(i+1)+' · '+h])]);
 show('Match ledger columns',`<div class="gl10"><div class="pair"><strong>${esc(t.file.name)}</strong>${glb('Change file','Import','','link')}</div>${ws}
 ${t.d365?d365Notice10(t.d365):''}<p id="glNotice">${grid.rows.length.toLocaleString()} lines · ${remembered?'Reused matching column layout. ':''}Make sure the signs and columns match your export. Positive signed amounts are debits.</p>
 ${t.formulas?`<div class="warn">Uses ${t.formulas} saved formula results. Recalculate and save in Excel first.</div>`:''}
 <div class="cols">${glKeys.map(k=>pick4('glField'+k,fields10[k][0],options10,map[k])).join('')}
 ${pick4('glFallback','If no company column',{'-1':'Select company',...entities},t.fallback??entity)}</div>
 <div id="glCodes">${companyMap10(t,map.e)}</div>
 <div class="tools">${glb('Preview import','Preview','right','primary')}</div></div>`)
}
function sample10(){
 if(db.label!=='Demo group')throw Error('Switch to Demo group first.');
 const input=demo10(db);
 input10={file:{name:'Sample ledger.csv'},w:db,input,grid:grid10(input),map:suggest10(input[0]),fallback:0};
 preview10(true)
}
function preview10(sample=false){
 const t=input10;
 if(!t||t.w!==db)throw Error('Select the ledger again.');
 if(!sample){t.map=Object.fromEntries(glKeys.map(k=>[k,+val('glField'+k)]));t.fallback=+val('glFallback')}
 if(!sample)t.aliases=new Map((t.unknown||[]).slice(0,40).map((code,i)=>[code,+val('glCompany'+i)]));
 const groups=stage10(db,t.grid,t.map,t.fallback,t.aliases);
 stageGL10={layout:{header:t.grid.header,map:t.map},groups,w:db,period:db.period,actor:db.actor,rev:db.gl10?.rev||0,name:t.file.name+(t.sheets?' · '+t.sheets[t.sheet]:''),d365:t.d365?d365Codes10(t):null};
 const changed=groups.filter(g=>!g.same),counts=changed.reduce((n,g)=>n+g.rows.length,0),eg=changed[0].rows[0];
 show('Verify ledger import',`<div class="gl10"><div class="pair"><h2>${counts.toLocaleString()} new or replacement lines</h2>${glb('Edit mapping','Remap','','link')}</div>
 ${t.aliases?.size?'<p>'+Array.from(t.aliases,([code,e])=>esc(code)+' → '+esc(entities[e])).join(' · ')+'</p>':''}
 <p>${esc(stageGL10.name)} · GBP · ${t.formulas?'Cached Excel values · ':''}${t.map.by<0?'No poster column. ':''}${t.map.ok<0?'No approver column.':''}</p>
 ${groups.map(g=>`<div class="map9"><div class="pair"><strong>${esc(entities[g.e])} · ${fmt(g.p,true)}</strong><span>${g.rows.length} lines</span></div>
 <div class="tie9"><div><small>Debit</small>${gbp(g.dr)}</div><div><small>Credit</small>${gbp(g.cr)}</div><div><small>Net</small><strong class="${g.net?'late':''}">${gbp(g.net)}</strong></div></div>
 ${g.same?'Already imported · skipped':g.prior?`<p class="warn">Replaces all ${g.prior} existing lines for this company and month. Reopens its GL investigations, including signed tasks.</p>`:'New company month'}${g.net?'<p class="warn">Debits and credits differ. Check extract completeness before relying on it.</p>':''}</div>`).join('')}
 <h3>First mapped line</h3><p>${esc([eg.d,eg.j,eg.a,eg.n,eg.text,gbp(eg.v)].filter(Boolean).join(' · '))}</p>
 <p>These are movements. Existing trial balances and evidence stay unchanged. Keep the original file if replacing an extract.</p>
 <label class="ack9"><input type="checkbox" id="glConfirm">I checked GBP, periods, companies and replacement scope.</label>
 ${glb('Import '+counts+' lines','Apply','check','primary')}</div>`)
}
// With the worker, each company month of ledger lines is one stored file that never changes. The workspace holds its ID and fingerprint.
// Without the worker the lines stay inside the workspace, within the browser's own limit.
const kept10=new Map();
const packed10=async(bytes,Kind)=>new Response(new Blob([bytes]).stream().pipeThrough(new Kind('gzip'))).arrayBuffer();
const unread10=b=>b.spaces.flatMap(w=>Object.values(w.gl10?.data||{})).filter(g=>g.store&&!g.rows);
async function store10(groups){
 const saved=new Map();
 await Promise.all(groups.map(async g=>{
  const {id,sha256}=await archiveFile(new File([await packed10(JSON.stringify(g.rows),CompressionStream)],'Ledger '+entities[g.e]+' '+g.p+'.json.gz')).catch(e=>{throw Error(expired4?e.message:'The ledger could not be stored on the server. Nothing was imported.')});
  kept10.set(id,g.rows);saved.set(g,{store:id,sha256})
 }));
 return g=>({...g,...saved.get(g)})
}
// Puts the lines back after a workspace is read. Only files this page has not seen are fetched.
async function fill10(b){
 const need=[...new Set(unread10(b).map(g=>g.store))].filter(id=>!kept10.has(id));
 await Promise.all([...Array(6)].map(async()=>{
  for(let id;id=need.pop();)kept10.set(id,JSON.parse(new TextDecoder().decode(await packed10(await original({id}),DecompressionStream))))
 }));
 return attach10(b)
}
function attach10(b){for(const g of unread10(b))g.rows=kept10.get(g.store);return b}
function confirm10(){
 const t=stageGL10;
 if(!t||!$('#glConfirm').checked)throw Error('Confirm the import scope first.');
 if(t.w!==db)throw Error('Preview the import in the original workspace.');
 if(service4)return keep10(t);
 const candidate=structuredClone(db);
 apply10(candidate,{...t,w:candidate});
 if(encodeBook({...book,spaces:book.spaces.map(s=>s===db?candidate:s)}).length>4600000)throw Error('This import exceeds local storage limits. Use a smaller extract or the local worker.');
 imported10(t,t.groups)
}
async function keep10(t){
 if(t.busy)return;
 t.busy=true;
 try{
  const file=await store10(t.groups.filter(g=>!g.same));
  if(stageGL10===t&&t.w===db&&panel.open)imported10(t,t.groups.map(file))
 }finally{t.busy=false}
}
function imported10(t,groups){
 apply10(db,{...t,groups});
 if(t.d365)db.gl10.d365codes={...db.gl10.d365codes,...t.d365};
 const current=t.groups.find(g=>!g.same&&g.p===db.period)||t.groups.find(g=>!g.same);
 entity=-1;page=13;clearFilters();stageGL10=input10=null;
 if(typeof reset11==='function')reset11(current.p);
 finish('Ledger imported · trial balances unchanged')
}
function ledger10(){
 if(!months10().length)return empty10();
 return `<section class="surface intro9"><h2>Ledger extracts</h2>${months10().map(g=>{
 const s=totals10(g.rows);return `<div class="log"><b>${esc(entities[g.e])} · ${fmt(g.p,true)}</b><p>${g.rows.length} lines · Debit ${gbp(s.dr)} · Credit ${gbp(s.cr)}</p></div>`}).join('')}</section>`
}
async function handle10(a,x){
 switch(a){
 case 'glSync21':return sync21();
 case 'glImport':return import10();
 case 'glTemplate':return csv10('Ledger-template',[glKeys.filter(k=>k!=='net').map(k=>fields10[k][0])]);
 case 'glSample':return sample10();
 case 'glRemap':return map10(input10);
 case 'glPreview':return preview10();
 case 'glApply':return confirm10();
 case 'glTB36':return tbStart36();
 case 'glD365Settings':return d365Settings10();
 case 'glD365Save':return d365Save10();
 case 'glTBExport':return tbExport36();
 case 'glBatch':return batchStart10();
 case 'glCheck':return checkBatch10();
 case 'glSaveBatch':return saveBatch10();
 default:if(typeof handle11==='function')return handle11(a,x)
 }
}


function batchStart10(){
 batch10=null;
 const tasks=scoped().filter(t=>t.map9&&t.owner===db.actor&&t.phase<2);
 show('Refresh mapped workbooks',`<div class="wp9"><h2>${tasks.length} editable workpapers</h2>
 <p>Choose updated Excel files with the same names as their linked copies. Meridian checks saved ranges for your current entity selection and month. Reopen signed tasks first.</p>
 ${tasks.map(t=>`<div class="log"><strong>${esc(entities[t.entity])} · ${t.code}</strong><small>${esc(t.files.at(-1).name)}</small></div>`).join('')}
 ${tasks.length?`<label>Updated .xlsx files<input type="file" id="glFiles" accept=".xlsx" multiple></label>${glb('Check files','Check','refresh','primary')}`:'Open a workpaper to link a workbook, or switch to its preparer.'}
 <div id="glBatchResult"></div></div>`)
}
const same10=(a,b)=>a.byteLength===b.byteLength&&new Uint8Array(a).every((v,i)=>v===b[i]);
async function checkBatch10(){
 const files=Array.from($('#glFiles').files),tasks=scoped().filter(t=>t.map9&&t.owner===db.actor&&t.phase<2);
 if(!files.length||files.length>20)throw Error('Choose 1–20 workbooks.');
 const token=batch10={db,period:db.period,who:db.actor,picks:[]},messages=[],out=$('#glBatchResult');
 out.textContent='Checking saved mappings…';
 for(const f of files){
  try{
   const options=tasks.filter(t=>t.files.at(-1).name===f.name);
   if(options.length!==1||files.filter(s=>s.name===f.name).length!==1)throw Error('No unique filename match. Open the account individually.');
   const t=options[0],bytes=new Uint8Array(await f.arrayBuffer());
   if(t.map9.period!==db.period)throw Error('Stale mapping.');
   if(t.files.some(o=>o&&!o.carried&&o.name===f.name)){
    for(const old of t.files.filter(x=>!x.carried&&x.name===f.name))if(same10(await original(old),bytes))throw Error('Already linked this month.');
   }
   const result=await readTerms9(await workbook(bytes.buffer),t.map9.terms);
   token.picks.push({t,f,result,before:JSON.stringify(t)})
  }catch(e){messages.push(esc(f.name+' · '+e.message))}
 }
 if(batch10!==token||!panel.open)return;
 out.innerHTML=messages.map(v=>`<p class="warn">${v}</p>`).join('')+token.picks.map(({t,f,result},k)=>`<label class="ack9"><input id="glPick${k}" type="checkbox">${esc(entities[t.entity])} · ${t.code} · ${esc(f.name)}</label>${tie9(t,result.value,'New support')}${detail9(result)}`).join('')+(token.picks.length?`<p>Check the company, period and signs for every selected file. Matches may go to review.</p>${glb('Link selected files','SaveBatch','check','primary')}`:'')
}
async function saveBatch10(){
 const token=batch10;if(!token||token.busy)return;
 const chosen=()=>token.picks.filter((r,i)=>$('#glPick'+i).checked);
 const picks=chosen();if(!picks.length)throw Error('Select at least one verified file.');
 token.busy=true;
 try{
  const originals=await Promise.all(picks.map(r=>archiveFile(r.f)));
  if(batch10!==token||!panel.open||db!==token.db||db.actor!==token.who||db.period!==token.period)return;
  if(chosen().length!==picks.length||picks.some(r=>!chosen().includes(r)||JSON.stringify(r.t)!==r.before))throw Error('Selection changed. Preview again.');
  picks.forEach(r=>canLink9(db,r.t));
  picks.forEach((r,i)=>putFile9(db,r.t,originals[i],r.result));
  batch10=null;finish(picks.length+' workpapers refreshed')
 }finally{token.busy=false}
}


function companyMap10(t,column){
 const unknown=column<0?[]:[...new Set(t.grid.rows.map(r=>(r[column]||'').toLowerCase()).filter(s=>s&&!entities.some(n=>n.toLowerCase()===s)))];
 t.unknown=unknown;
 if(!unknown.length)return '';
 if(unknown.length>40)return '<p class="warn">More than 40 unmatched company values. Check the company column before importing.</p>';
 return '<h3>Match company codes</h3><p>Choose where each company’s lines belong. Check these assignments on every import.</p><div class="cols">'+unknown.map((s,i)=>pick4('glCompany'+i,s,{'-1':'Choose company',...entities},t.aliases?.get(s)??-1)).join('')+'</div>'
}


// Dynamics 365 GL entries export (GeneralJournalAccountEntryEntity): validate strictly with the
// d365-file ERP adapter, then hand canonical lines to the normal mapping and preview steps.
function d365Detect10(text){
 const head=text.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0].toLowerCase().replace(/[^a-z,]/g,'');
 return head.split(',').includes('accountingcurrencyamount')&&head.split(',').includes('iscredit')
}
async function d365Input10(text){
 const r=await erpAdapter('d365-file').readGL(text,d365Options10(db));
 return r.ok?{input:erpToLedgerGrid(r.lines),d365:r}:{input:[],d365:r}
}
function d365Notice10(r){
 const w=r.warnings||[];
 return `<p>Dynamics 365 GL export recognised. ${r.lines.length.toLocaleString()} lines passed validation: every voucher balances, with no duplicate line IDs, and IsCredit matches the sign.</p>`+
  (w.length?`<details class="warn"><summary>${w.length} warning${w.length>1?'s':''}</summary><ul>${w.slice(0,20).map(x=>'<li>Row '+x.row+' · '+esc(x.message)+'</li>').join('')}</ul></details>`:'')
}
function d365Errors10(file,r){
 const n=r.meta?.errorCount||r.errors.length;
 show('Dynamics 365 export rejected',`<div class="gl10"><div class="pair"><strong>${esc(file.name)}</strong>${glb('Choose another file','Import','','link')}</div>
 <p class="warn">${n.toLocaleString()} problem${n>1?'s':''} found. Nothing was imported. Fix the export and try again.</p>
 <ul class="errors10">${r.errors.slice(0,25).map(e=>'<li>'+(e.row?'Row '+e.row+' · ':'')+(e.column?esc(e.column)+' · ':'')+esc(e.message)+'</li>').join('')}</ul>
 ${n>25?'<p>Showing the first 25.</p>':''}<p>Column rules: docs/d365-import.md in the source package.</p></div>`)
}
// Remember which workspace company each D365 legal entity code was matched to, for later TB checks.
function d365Codes10(t){
 const out={},col=t.map.e;
 for(const r of t.grid.rows){
  const code=String(r[col]??'').trim().toLowerCase();if(!code||code in out)continue;
  const e=t.aliases?.get(code)??entities.findIndex(n=>n.toLowerCase()===code);
  if(e>=0)out[code]=e
 }
 return out
}
// D365 import settings: LedgerAccount segment order and how intercompany counterparties are marked.
function d365Options10(w){
 const o=w.d365opts||{};
 return {dimensions:o.dimensions||d365DefaultDimensions,counterpartyDimension:o.icDimension||undefined,counterpartyByAccount:o.icAccounts||{}}
}
function d365Settings10(){
 const o=db.d365opts||{};
 show('D365 import settings',`<div class="gl10"><p>Match your Dynamics 365 account structure. These apply to the next D365 GL import.</p>
 ${input('d365dims','Ledger account segments after MainAccount, in order',(o.dimensions||d365DefaultDimensions).join(', '))}
 ${input('d365icdim','Intercompany dimension name · optional',o.icDimension||'')}
 ${area('d365icacc','Intercompany accounts · optional, one per line as account=counterparty code',Object.entries(o.icAccounts||{}).map(([a,c])=>a+'='+c).join('\n'),'rows="4"')}
 <p>Counterparty comes from the dimension when a line has it, otherwise from the account list. Then set the same receivable and payable accounts under Intercompany.</p>
 <div class="tools">${glb('Save settings','D365Save','check','primary')}</div></div>`)
}
function d365Save10(){
 const dims=val('d365dims').split(',').map(x=>x.trim()).filter(Boolean),icDimension=val('d365icdim').trim(),icAccounts={};
 const name=/^[A-Za-z][A-Za-z0-9_]{0,39}$/;
 if(!dims.length||dims.length>10||!dims.every(d=>name.test(d))||new Set(dims).size!==dims.length)throw Error('List up to 10 distinct dimension names, separated by commas.');
 if(icDimension&&!name.test(icDimension))throw Error('Use a dimension name with letters, digits or underscores.');
 for(const raw of val('d365icacc').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)){
  const m=/^([A-Za-z0-9_-]{1,20})\s*=\s*([A-Za-z0-9_-]{1,20})$/.exec(raw);
  if(!m||m[1] in icAccounts)throw Error('Check intercompany account line "'+raw.slice(0,40)+'". Use account=code, once per account.');
  icAccounts[m[1]]=m[2].toUpperCase()
 }
 db.d365opts={dimensions:dims,icDimension:icDimension||null,icAccounts};
 return finish('D365 settings saved')
}
