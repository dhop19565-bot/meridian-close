
'use strict';
function book9(first,second){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 function tab({title,sub,widths,head,rows}){
  const last=letters9(widths.length);
  return `<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="4" topLeftCell="A5" state="frozen" activePane="bottomLeft"/></sheetView></sheetViews>
  <cols>${widths.map((v,i)=>`<col min="${i+1}" max="${i+1}" width="${v}" customWidth="1"/>`).join('')}</cols><sheetData>
  ${[[title],[sub],[],head,...rows].map((row,j)=>`<row r="${j+1}" ht="${[34,25,10,25][j]||22}" customHeight="1">${row.map((v,i)=>{
   const addr=letters9(i+1)+(j+1);
   if(v==null)return '';
   if(typeof v==='number'||typeof v==='object')return `<c r="${addr}" s="${typeof v==='number'?3:6}">${v.f?'<f>'+xmlSafe(v.f)+'</f>':''}<v>${amount(v.n??v)}</v></c>`;
   return `<c r="${addr}" t="inlineStr" s="${[1,0,0,2][j]||0}"><is><t xml:space="preserve">${xmlSafe(v)}</t></is></c>`
  }).join('')}</row>`).join('')}</sheetData><mergeCells count="2"><mergeCell ref="A1:${last}1"/><mergeCell ref="A2:${last}2"/></mergeCells></worksheet>`
 }
 return twoSheet9(tab(first),tab(second),styles9(ns),ns,rel,pkg,first.name,second.name)
}
function sampleFile9(){
 const meta={widths:[38,24,24],head:['Description','Dec 2026 (£)','Jan 2027 (£)']};
 return new File([book9({...meta,name:'Bank',title:'Ancoats Estates   /   Bank reconciliation',sub:'Illustration only. Add the two balances and subtract uncleared payments.',rows:[['Statement balance',18400000,19100000],['Deposits in transit',30000,45000]]},{...meta,name:'Adjustments',title:'Ancoats Estates   /   Adjustments',sub:'Deduct payments already recorded in the ledger.',rows:[['Uncleared payments',5000,15000]]})],'Ancoats-Sample.xlsx',{type:xType})
}
function appBook9(v){
 const d=v.data,rows=d.rows.map(r=>[r.label,r.value,r.status,r.by,r.at||'',r.id]);
 const title=v.company+'   /   '+v.code+'   /   '+v.p+'   /   v'+v.n;
 const balance=d.value==null?null:{n:d.value,f:`ROUND(SUM(Records!B5:B${rows.length+4}),2)`};
 const diff=balance&&v.gl!=null?{n:v.gl-d.value,f:'ROUND(B5-B6,2)'}:null;
 return book9({name:'Reconciliation',title,sub:d.app+'   /   '+d.field+'   /   '+(d.sign<0?'sign reversed':'as entered'),widths:[38,25,48],head:['Balance','GBP','Basis'],rows:[
 ['Ledger at refresh',v.gl,v.at],['Approved support',balance,'Signed amounts from Records'],['Difference',diff,'Ledger less support'],['Unresolved records',String(d.missing),d.issue||(d.missing?'Review required':balance?'Check ledger and sign-off':'Awaiting records')]]},
 {name:'Records',title,sub:'Only approved records with a valid amount contribute to the total.',widths:[42,24,20,28,32,44],head:['Record','Signed GBP','Status','Approved by','Last update','Record ID'],rows})
}
const status9=t=>t.pending9||ppPending(t)?1:t.source==null||!t.proof?2:t.gl==null?3:unexplained(t)?4:5;
const names9=['All accounts','Pending review','Missing support','Missing ledger','Differences','Agreed or explained'];
const origin9=t=>t.pp?'Prepayments':t.link9?'App records':t.activeFile?'Excel':t.map9?'Excel due':t.proof?'Manual':'Unlinked';
let filter9=0,draft9=null;
const list9=()=>scoped().filter(t=>t.code);
function workView9(){
 const all=list9(),shown=all.filter(t=>!filter9||status9(t)===filter9);
 const demo=all.find(t=>example9(t)&&!t.map9&&!t.link9&&t.phase<2);
 return `<div class="paper9"><div id="watch14">${bar14()}</div><div class="pair intro9"><div><strong>Balance checks</strong><p>Compare the ledger with supporting evidence. Open an account to trace its figures.</p></div>${demo?b('Try the bank example','w9Try:'+demo.id,'rec'):''}</div>
 <div class="tabs">${names9.map((x,i)=>`<button class="${i===filter9?'active':''}" data-do="w9Filter:${i}">${x}<span>${all.filter(t=>!i||status9(t)===i).length}</span></button>`).join('')}</div>
 <div class="surface"><div class="line9 head9"><span>Account / company</span><span>Source</span><span>Ledger</span><span>Support</span><span>Difference</span><span>Balance check</span></div>
 ${shown.sort((a,b)=>[0,2,3,4,1,5][status9(a)]-[0,2,3,4,1,5][status9(b)]).map(t=>{
  const j=status9(t);
  return `<button class="line9" data-do="w9Open:${t.id}"><span><strong>${t.code} · ${esc(codes[t.code]||t.name)}</strong><small>${esc(entities[t.entity])} · ${esc(short(t.owner))}</small></span><span>${origin9(t)}</span><span data-k="Ledger">${gbp(t.gl)}</span><span data-k="Support">${gbp(t.source)}</span><span data-k="Difference" class="${unexplained(t)?'late':''}">${gbp(gap(t))}</span><span><span class="badge s${[0,2,0,0,5,3][j]}">${['','Review inputs','Add support','Add ledger','Investigate',explained(t)?'Explained':'Agreed'][j]}</span>${ic('right')}</span></button>`
 }).join('')||`<div class="intro9">${all.length?'No accounts in this filter. '+b('Show all accounts','w9Filter:0','','link'):'Add a task with a ledger account to begin. '+b('Add task','add','plus')}</div>`}</div></div>`
}
function example9(t){return db.label==='Demo group'&&t.id===1&&db.period==='2026-12'&&t.code===1000}
function tie9(t,value,label='Support'){
 const delta=value!=null&&t.gl!=null?t.gl-value:null;
 return `<div class="tie9">${[['Ledger',t.gl],[label,value],['Ledger less support',delta]].map(([k,n],i)=>`<div><small>${k}</small><strong class="${i===2&&n?'late':''}">${gbp(n)}</strong></div>`).join('')}</div>`
}
function detail9(d){
 return `<div class="detail9">${d.lines.map(l=>`<details><summary>${l.sign===1?'+':'−'} ${esc(l.sheet)}!${esc(l.ref)} · ${gbp(l.value)}</summary>
 <small>Next month · ${l.step==='right'?'Move one column right':'Same cells'}</small>${l.cells.map(c=>`<div class="pair"><span>${esc(c.ref)} ${c.formula?' · Saved formula':''}</span><span>${gbp(c.value)}</span></div>`).join('')}</details>`).join('')}
 ${d.formulas?'<p class="warn">Uses '+d.formulas+' saved formula result(s). Recalculate and save in Excel before linking. Meridian does not recalculate Excel formulas.</p>':''}</div>`
}
function records9(d){
 return `<h3>${esc(d.app)} · ${esc(d.field)}</h3><p>${d.sign<0?'Sign reversed':'Amounts as entered'} · ${d.rows.length-d.missing} included · ${d.missing} unresolved</p>
 ${d.issue||d.missing||!d.rows.length?`<p class="warn">${esc(d.issue||(!d.rows.length?'Waiting for records.':'Only approved amounts count. Resolve remaining records before sign-off.'))}</p>`:''}
 <div class="records9">${d.rows.map(r=>`<div class="pair log"><div>${esc(r.label)}<small>${esc(r.status)} ${esc(r.by)}${r.status==='approved'&&r.value==null?' · Missing amount':''}</small></div><strong>${gbp(r.value)}</strong></div>`).join('')}</div>`
}
function prior9(t,value){
 const date=new Date(db.period+'-01T00:00:00Z');date.setUTCMonth(date.getUTCMonth()-1);
 const p=iso(date).slice(0,7),prev=db.months[p]?.tasks.find(r=>r.entity===t.entity&&r.code===t.code);
 if(prev?.source==null)return '';
 return '<p>'+esc(fmt(p,true))+' support '+gbp(prev.source)+(prev.phase===3?' · Approved':' · Unapproved')+(value==null?'':' · Movement '+gbp(value-prev.source))+'</p>'
}
function open9(id){
 const t=findTask(month(),id);if(!t?.code)throw Error('Choose an account.');
 selected=id;draft9=null;excelChoice=null;
 const edit=t.owner===db.actor&&t.phase<2&&!t.pp;
 const history=(t.files||[]).map((f,k)=>`<details ${f.id===t.activeFile?'open':''}><summary>${esc(f.name)} · ${gbp(f.value)}${f.carried?' · Prior copy':f.id===t.activeFile?' · Linked':''}</summary><small>${esc(f.period)} · ${esc(team[f.by])} · ${esc(f.at?.slice(0,10))}</small>${f.detail9?detail9(f.detail9):`<p>${esc(f.sheet)}!${esc(f.ref)}</p>`}<div class="tools">${b('Download original','backing:'+t.id+'-'+k,'download','link')}${f.detail9?b('Excel reconciliation','w9Trace:'+k,'rec','link'):''}</div></details>`).reverse().join('');
 const versions=(t.versions9||[]).map((v,k)=>`<details ${t.link9&&v===t.versions9.at(-1)?'open':''}><summary>App snapshot v${v.n} · ${gbp(v.data.value)} · ${esc(v.at.slice(0,10))}</summary>${records9(v.data)}${b('Download Excel v'+v.n,'w9Version:'+k,'download','link')}</details>`).reverse().join('');
 const terms=t.map9?.terms;
 show('Workpaper · '+entities[t.entity]+' · '+fmt(db.period,true),`<div class="wp9">
 <div class="pair">${badge(taskStatus(month(),t))}${b(t.phase===2?'Review task':'Open task','open:'+id,'right','link')}</div>
 <h2>${t.code} · ${esc(t.name)}</h2>${tie9(t,t.source)}${prior9(t,t.source)}
 <p>${esc(t.proof||'No current evidence.')} ${t.gl==null?'Add the ledger in the task or import a trial balance.':''}</p>
 ${t.pp?ppEvidence(t):''}
 ${terms&&!t.activeFile?`<div class="guide7"><strong>Upload this month’s workbook</strong><p>${terms.map(l=>esc(l.sheet)+'!'+esc(l.ref||'Choose new range')).join(' · ')}</p>The prior copy is for reference only.</div>`:''}
 ${t.link9?`<div class="guide7"><strong>Linked to ${esc(studio().pages.find(pg=>pg.id===t.link9.app)?.name)}</strong><p>Updates as records change in this company and period. All records need approval before sign-off.</p>${b('Open linked app','w9App','','link')}</div>`:''}
 ${edit?`<div class="box"><h3>${t.link9||t.map9?'Manage source':'Link a source'}</h3>
 ${!t.link9?`<label>Excel workbook · .xlsx up to 20 MB<input id="w9File" type="file" accept=".xlsx"></label>${example9(t)?b('Try sample workbook','w9Demo','file','link'):''}<div id="w9Status" aria-live="polite"></div>`:''}
 <div class="tools">${b(t.link9?'Change app link':'Link app records','w9Choose','grid')}${t.map9||t.link9?b('Disconnect','w9Disconnect','','link'):''}</div></div>`:!t.pp&&t.phase<2?b('Switch to '+team[t.owner],'w9Switch','people'):t.phase>=2?'<p>To replace evidence, the preparer must reopen the task.</p>':''}
 ${history||versions?'<h3>Evidence history</h3>'+history+versions:''}
 </div>`)
}


const term9=(sheet='',ref='',sign=1,step='fixed')=>({sheet,ref,sign,step});
const appChoices9=()=>studio().pages.filter(pg=>pg.app8&&pg.review&&pg.columns.some(c=>c.type==='money'));
function start9(t){
 canLink9(db,t);
 return draft9={t,p:db.period,w:db,who:db.actor,gl:t.gl,proof:t.proof,phase:t.phase,source:t.source,rev:0}
}
function current9(d){
 return !!d&&panel.open&&d===draft9&&db===d.w&&db.actor===d.who&&db.period===d.p&&selected===d.t.id&&findTask(month(),selected)===d.t&&d.t.phase===d.phase&&d.t.gl===d.gl&&d.t.source===d.source&&d.t.proof===d.proof
}
function resetPreview9(){
 if(!draft9)return;
 draft9.rev++;draft9.preview=null;
 if($('#w9Result'))$('#w9Result').innerHTML='';
 if($('.error'))$('.error').textContent=''
}
async function load9(t,file,demo=false){
 if(!file)return;
 const d=start9(t);
 $('#w9Status').textContent='Reading workbook…';
 try{
  if(t.link9||!file.name.toLowerCase().endsWith('.xlsx')||file.size>20e6)throw Error('Choose an .xlsx workbook up to 20 MB.');
  d.file=file;d.wb=await workbook(await file.arrayBuffer());
  if(!current9(d))return;
  d.terms=demo?[term9('Bank','B5:B6',1,'right'),term9('Adjustments','B5',-1,'right')]:t.map9?.terms.map(l=>({...l}))||[term9(t.mapping?.sheet||d.wb.sheets[0].name,t.mapping?.ref)];
  d.demo=demo;
  mapper9(d);
  if(demo)await preview9(d)
 }catch(e){if(current9(d)){if($('#w9Status'))$('#w9Status').textContent='';error(e)}}
}
function mapper9(d){
 resetPreview9();
 const sheets=Object.fromEntries(d.wb.sheets.map(s=>[s.name,s.name]));
 show('Excel workpaper · '+d.t.code,`<div class="wp9"><div class="pair"><strong>${esc(entities[d.t.entity])} · ${fmt(d.p,true)}</strong>${b('Back','w9Open:'+d.t.id,'','link')}</div>
 <h2>${esc(d.file.name)}</h2><p>${d.demo?'Sample data. Add the bank balances and subtract uncleared payments.':'Select numeric cells in GBP. Include a minus sign by choosing Subtract.'} Next month, each range can stay in place or move right one column.</p>
 ${d.terms.map((l,i)=>`<div class="map9">
 <div class="pair"><strong>Range ${i+1}</strong>${d.terms.length>1?b('Remove','w9Remove:'+i,'','link'):''}</div>
 <div class="cols">${pick4('w9Sheet'+i,'Worksheet',{'':'Choose sheet',...sheets},l.sheet)}${input('w9Ref'+i,'Cell or range',l.ref,'placeholder="B5:B10" maxlength="32"')}</div>
 <div class="cols">${pick4('w9Sign'+i,'Treatment',{'1':'Add','-1':'Subtract'},l.sign)}${pick4('w9Step'+i,'Next month',{fixed:'Keep range',right:'Move right →'},l.step)}</div>
 ${!Object.hasOwn(sheets,l.sheet)||!l.ref&&d.t.map9&&!d.demo?'<small class="late">Check this mapping before previewing.</small>':''}</div>`).join('')}
 <div class="tools save4">${d.terms.length<10?b('Add range','w9Add','plus'):''}${b('Preview balance','w9Preview','search','primary')}</div><div id="w9Result" aria-live="polite"></div></div>`)
}
function take9(d){
 return d.terms.map((_,i)=>term9(val('w9Sheet'+i),val('w9Ref'+i),Number(val('w9Sign'+i)),val('w9Step'+i)))
}
function choose9(t,app=t.link9?.app){
 const d=start9(t),list=appChoices9(),pg=list.find(v=>v.id===app)||list[0];
 d.app=pg;
 show('App workpaper · '+t.code,`<div class="wp9"><div class="pair"><strong>${esc(entities[t.entity])} · ${fmt(db.period,true)}</strong>${b('Back','w9Open:'+t.id,'','link')}</div><h2>Link approved records</h2>
 ${!pg?`<p>Create an app with separate approvals and a money field first. Try the accruals template in My apps.</p>${b('My apps','abHub','grid','primary')}`:`
 <p>Sum one money field across this company’s records for the month. Incomplete records block sign-off. Changes reopen approved reconciliations.</p>
 ${pick4('w9Page','App',Object.fromEntries(list.map(p=>[p.id,p.name])),pg.id)}
 ${pick4('w9Column','Amount',Object.fromEntries(pg.columns.filter(c=>c.type==='money').map(c=>[c.key,c.name])),pg.id===t.link9?.app?t.link9.field:pg.metric)}
 ${pick4('w9Direction','Ledger sign',{1:'As entered','-1':'Reverse sign'},t.link9?.sign||1)}
 ${b('Preview records','w9Preview','search','primary')}<div id="w9Result" aria-live="polite"></div>`}</div>`)
}
const config9=d=>d.app?{app:val('w9Page'),field:val('w9Column'),sign:+val('w9Direction')}:take9(d);
async function preview9(d){
 if(!current9(d))throw Error('Reopen the account to refresh this view.');
 resetPreview9();
 const rev=d.rev,config=config9(d),el=$('#w9Result');
 el.textContent='Checking amounts…';
 try{
  const result=d.app?appData9(db,d.t,config):await readTerms9(d.wb,config);
  if(!current9(d)||d.rev!==rev||JSON.stringify(config9(d))!==JSON.stringify(config))return;
  d.preview={config,result};
  const previous=d.t.source,delta=previous==null||result.value==null?null:result.value-previous;
  el.innerHTML=`<h3>Check the proposed balance</h3>${tie9(d.t,result.value,'New support')}${prior9(d.t,result.value)}
  ${delta!=null?`<p>Current support ${gbp(previous)} · Change ${gbp(delta)}</p>`:''}
  ${d.app?records9(result):detail9(result)}
  <p>${d.app&&(result.missing||result.value==null)?'Waiting for complete, approved records.':d.gl==null?'Add a ledger balance to reconcile.':d.gl!==result.value?'The difference stays open until resolved.':d.t.auto&&!waiting(month(),d.t).length?'This match will go to the reviewer.':'Amounts agree. Check the task for the next step.'} Saving replaces current support and leaves the ledger unchanged.</p>
  <label class="ack9"><input type="checkbox" id="w9Confirm">I checked the company, period, source and sign.</label>
  ${b(d.app?'Link app':'Save workbook and link','w9Save','check','primary')}`;
  if(!d.demo)el.scrollIntoView?.({block:'nearest'})
 }catch(e){if(current9(d)&&d.rev===rev){el.textContent='';throw e}}
}
async function commit9(d){
 if(d?.busy)return;
 const v=d?.preview;
 const valid=()=>current9(d)&&v&&v===d.preview&&JSON.stringify(v.config)===JSON.stringify(config9(d))&&$('#w9Confirm')?.checked;
 if(!valid())throw Error('Preview and confirm the proposed balance first.');
 d.busy=true;
 try{
  if(d.app){
   if(JSON.stringify(v.result)!==JSON.stringify(appData9(db,d.t,v.config)))throw Error('Records changed. Preview again.');
   linkApp9(db,d.t,v.config)
  }else{
   const f=await archiveFile(d.file);
   if(!valid())return;
   putFile9(db,d.t,f,v.result)
  }
  draft9=null;persist();render();open9(d.t.id);
  if(active14())poll14(watch14).catch(error);
  toast(temporary?failure4||'Storage unavailable · this session only':d.t.phase===2?'Balance linked · sent for review':'Workpaper linked')
 }finally{d.busy=false}
}
function change9(id,el){
 const t=findTask(month(),selected);
 if(id==='w9File'){draft9=null;if(el.files[0])load9(t,el.files[0]).catch(error);return}
 if(id==='w9Page')return choose9(t,el.value);
 if(id!=='w9Confirm')resetPreview9()
}
async function handle9(a,x){
 const t=findTask(month(),selected),d=draft9;
 switch(a){
 case 'w9Try':{
  open9(+x);
  const row=findTask(month(),+x);
  if(example9(row)&&row.owner===db.actor)return load9(row,sampleFile9(),true);
  return
 }
 case 'w9Open':return open9(+x);
 case 'w9Filter':filter9=+x;return render();
 case 'w9Export':return exportGrid('Workpapers-'+db.period+'.csv',[['Period','Company','Account','Preparer','Source','Ledger GBP','Support GBP','Difference GBP','Check','Task status','Reference'],...list9().filter(t=>!filter9||status9(t)===filter9).map(t=>[db.period,entities[t.entity],t.code,team[t.owner],origin9(t),amount(t.gl),amount(t.source),amount(gap(t)),names9[status9(t)],states[taskStatus(month(),t)],t.proof])]);
 case 'w9Switch':actAs(t.owner);persist();render();return open9(t.id);
 case 'w9Demo':if(example9(t))return load9(t,sampleFile9(),true);return;
 case 'w9Choose':return choose9(t);
 case 'w9App':custom=t.link9.app;page=8;entity=t.entity;search4=appFilter8='';panel.close();return render();
 case 'w9Add':case 'w9Remove':
  if(!current9(d))return;
  d.terms=take9(d);
  if(a==='w9Add'&&d.terms.length<10)d.terms.push(term9(d.terms.at(-1).sheet));
  if(a==='w9Remove'&&d.terms.length>1)d.terms.splice(+x,1);
  return mapper9(d);
 case 'w9Preview':return preview9(d);
 case 'w9Save':return commit9(d);
 case 'w9Trace':{
  const f=t.files[+x];return fileOut('Reconciliation-'+t.code+'-'+f.period+'-'+(+x+1)+'.xlsx',traceBook9(t,f),xType)
 }
 case 'w9Version':return fileOut('Workpaper-'+t.code+'-'+db.period+'-v'+(+x+1)+'.xlsx',appBook9(t.versions9[+x]),xType);
 case 'w9Disconnect':return show('Disconnect workpaper',`<h2>${esc(t.name)}</h2><p>This clears support for ${esc(entities[t.entity])} in ${fmt(db.period,true)}. The ledger and saved versions will remain.</p><div class="tools">${b('Cancel','w9Open:'+t.id)}${b('Disconnect and clear','w9Clear','','primary')}</div>`);
 case 'w9Clear':detach9(db,t);persist();render();return open9(t.id)
 }
}


function traceBook9(t,f){
 const d=f.detail9,rows=[];
 for(const l of d.lines)for(const c of l.cells){
  const n=rows.length+5;
  rows.push([c.sheet,c.ref,l.ref,c.value,l.sign>0?'Add':'Subtract',{n:c.value*l.sign,f:(l.sign<0?'-':'')+'D'+n},c.formula?'Cached formula':'Number'])
 }
 const title=entities[t.entity]+'   /   '+t.code+'   /   '+f.period+'   /   '+f.name;
 const gl=f.ledger9;
 return book9({name:'Reconciliation',title,sub:'Snapshot at upload   /   '+f.at+'   /   '+team[f.by],widths:[36,26,56],head:['Balance','GBP','Basis'],rows:[
  ['Ledger at upload',gl,'Trial balance in Meridian at the time of linking'],
  ['Workbook support',{n:d.value,f:'ROUND(SUM(Cells!F5:F'+(rows.length+4)+'),2)'},d.count+' cells · '+d.formulas+' cached formula results'],
  ['Difference',gl==null?null:{n:gl-d.value,f:'ROUND(B5-B6,2)'},'Ledger less support'],
  ['Original file',null,f.name]]},
  {name:'Cells',title,sub:'Snapshot of original cell values before applying each range sign. Download the original for live formulas.',widths:[34,18,24,24,16,24,25],head:['Worksheet','Cell','Range','Saved GBP','Treatment','Signed GBP','Source type'],rows})
}
function connections9(pg){
 const linked=list9().filter(t=>t.link9?.app===pg.id);
 if(!linked.length)return '';
 return `<div class="intro9"><strong>Linked workpapers</strong>${linked.map(t=>`<div class="pair"><span>${esc(entities[t.entity])} · ${t.code} · ${esc(fieldName8(pg,t.link9.field))}${t.link9.sign===-1?' (reversed)':''} · ${gbp(t.source)}${t.pending9?' · Incomplete':''}</span>${b('View workpaper','w9Open:'+t.id,'right','link')}</div>`).join('')}</div>`
}

