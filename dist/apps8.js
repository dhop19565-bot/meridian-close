
'use strict';
const row8=id=>selectedPage().rows.find(r=>r.id===id&&r.period===db.period);
const status8=r=>`<span class="badge ${{approved:'s3',saved:'s3',returned:'s4',submitted:'s2',draft:'s0'}[r.status]}">${states8[r.status]}</span>`;
const display8=(c,v)=>!v?'—':c.type==='money'?gbp(pennies(v)):c.type==='date'?fmt(v)+' '+v.slice(0,4):esc(v);
function rows8(pg){
 const q=search4.trim().toLowerCase();
 return scope4(pg.rows).filter(r=>(!appFilter8||r.status===appFilter8)&&(!q||[...Object.values(r.values),entities[r.entity],r.via,team[r.owner],team[r.reviewer]].join(' ').toLowerCase().includes(q)))
}
function appView8(pg){
 const rules=studio().rules.filter(r=>r.trigger==='record'&&r.source===pg.id);
 return `${connections9(pg)}<div class="pair toolbar tools8"><div class="search">${ic('search')}<input id="find8" type="search" value="${esc(search4)}" placeholder="Find a record" aria-label="Find a record"></div>
 <div class="tools"><select id="filter8" aria-label="Record status">${Object.entries({'':'All statuses',...states8}).map(([k,l])=>opt(k,l,appFilter8)).join('')}</select>${ab8('Export CSV','CSV','download')}${ab8('Automations · '+rules.length,'Rules','flow')}</div></div><div id="data8">${table8(pg)}</div>`
}
function total8(rows,k){
 let n=0;
 for(const r of rows){n+=pennies(r.values[k]||'0');if(!Number.isSafeInteger(n))throw Error('Total too large. Narrow the selection.')}
 return n
}
function table8(pg){
 const rows=rows8(pg),all=scope4(pg.rows);
 const groups=new Map();
 for(const r of rows){
  const label=pg.group==='entity'?entities[r.entity]:pg.group==='status'?states8[r.status]:r.values[pg.group]||'Unspecified';
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push(r)
 }
 const items=[...groups].map(([label,batch])=>[label,pg.metric?total8(batch,pg.metric):batch.length]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 const limit=Math.max(1,...items.map(([,n])=>Math.abs(n)));
 const sorted=[pg.columns[0],...pg.columns.slice(1).sort((a,b)=>Number(b.key===pg.metric)-Number(a.key===pg.metric))];
 const barLabel=pg.group==='entity'?'company':pg.group==='status'?'review status':fieldName8(pg,pg.group);
 const stats=`<section class="surface metrics8"><div><small>Records</small><strong>${rows.length}</strong></div>${pg.metrics.map(k=>{
  const present=rows.filter(v=>v.values[k]);
  const n=total8(present,k);
  return `<div><small>${esc(fieldName8(pg,k))}</small><strong class="${n<0?'late':''}">${present.length?gbp(n):'—'}</strong>${present.length!==rows.length?`<small>${rows.length-present.length} incomplete</small>`:''}</div>`
 }).join('')}</section>`;
 const chart=items.length?`<div class="surface chart8"><h3>${esc(pg.metric?fieldName8(pg,pg.metric):'Records')} by ${esc(barLabel)}</h3>${items.map(([label,n])=>`<div><span>${esc(label)}</span><div class="track8"><i class="${n<0?'neg8':''}" style="width:${100*Math.abs(n)/limit}%"></i></div><strong class="${n<0?'late':''}">${pg.metric?gbp(n):n}</strong></div>`).join('')}</div>`:'';
 const sample=pg.template!=='blank'&&db.label==='Demo group'&&pg.revision===1&&pg.columns.every((c,i)=>templates8[pg.template].fields[i]?.[0]===c.name&&templates8[pg.template].fields[i]?.[1]===c.type);
 if(!all.length)return `<div class="surface first8"><i>${ic(templates8[pg.template].icon)}</i><h2>Start your first record</h2><p>${esc(pg.review?'Prepare as '+team[pg.owner]+' and submit to '+team[pg.reviewer]+'.':'Enter your figures and save to update the dashboard.')}</p>
 <div class="tools">${sample?ab8('Try sample figures','Example','file','primary'):''}${ab8('New record','Record:','plus',sample?'':'primary')}</div>${pg.columns.filter(c=>c.calc).map(c=>`<p><b>${esc(c.name)}</b> = ${esc(formula8(pg,c))}</p>`).join('')}</div>`;
 return `${stats}${chart}<div class="pair summary8"><small>Totals use the current filters${!appFilter8?' and include unapproved records':''}. Blank amounts are excluded.</small>${ab8('Show approved only','Approved','','link')}</div><div class="surface"><div class="scroll grid8"><table><thead><tr><th>${esc(sorted[0].name)}</th><th>Status</th><th>Company</th>${sorted.slice(1).map(c=>`<th>${esc(c.name)}</th>`).join('')}<th>Evidence</th></tr></thead>
 <tbody>${rows.map(r=>`<tr class="row" data-do="abRecord:${r.id}"><td>${ab8(r.values[sorted[0].key],'Record:'+r.id,'','link')}</td><td>${status8(r)}</td><td>${esc(entities[r.entity])}</td>${sorted.slice(1).map(c=>`<td class="${c.type==='money'?'num8':''}">${display8(c,r.values[c.key])}</td>`).join('')}<td>${r.files?.length||0} files</td></tr>`).join('')}</tbody></table></div>${rows.length?'':`<div class="empty">No records match. ${ab8('Clear filters','Clear','','link')}</div>`}</div>`
}
function read8(pg){
 return Object.fromEntries(pg.columns.filter(c=>!c.calc).map(c=>[c.key,val('in8'+c.key)]))
}
function totals8(pg,v){
 return pg.columns.filter(c=>c.calc).map(c=>`<div class="answer8"><div class="pair"><strong>${esc(c.name)}</strong><strong>${display8(c,v[c.key])}</strong></div><small>${esc(formula8(pg,c))}</small></div>`).join('')
}
function update8(){
 const pg=selectedPage();
 try{$('#answers8').innerHTML=totals8(pg,compute8(pg,read8(pg),true))}
 catch(e){$('#answers8').textContent=e.message}
}
function form8(id='',sample=false){
 const pg=selectedPage(),r=id?row8(id):null;
 if(id&&!r)throw Error('Open the original month to review this record.');
 const model=r||init8(pg,{}),editable=editOK8(db,model),decider=r?.status==='submitted'&&db.actor===r.reviewer;
 if(!r&&!editable)return show(pg.name,`<h2>Prepare a record</h2><p>${esc(team[pg.owner])} prepares records for this app. Your current demo profile is ${esc(team[db.actor])}.</p>${ab8('Switch to '+team[pg.owner],'Prepare:'+(sample?'sample':''),'people','primary')}`);
 const raw=r?r.values:sample?appSample8(pg,db.period):{};
 const fields=pg.columns.filter(c=>!c.calc).map(c=>{
  const title=c.name+(c.required?' *':'');
  if(!editable)return `<div class="fixed8"><small>${esc(c.name)}</small><strong>${display8(c,raw[c.key])}</strong></div>`;
  return c.type==='choice'?pick4('in8'+c.key,title,{'':'Choose…',...Object.fromEntries(c.choices.map(s=>[s,s]))},raw[c.key]):input('in8'+c.key,title,raw[c.key]||'',c.type==='date'?'type="date"':c.type==='text'?'maxlength="240"':`type="number" step="${c.type==='money'?'0.01':'any'}"`)
 }).join('');
 let actions='';
 if(editable)actions=(model.review?ab8('Save draft','Save:'+id):'')+ab8(model.review?'Submit for review':'Save record','Submit:'+id,'check','primary');
 else if(decider)actions=ab8('Return','Return:'+id)+ab8('Approve','Approve:'+id,'check','primary');
 else if(r.status==='approved'&&db.actor===r.owner)actions=ab8('Reopen record','Reopen:'+id);
 else{
  const who=r.status==='submitted'?r.reviewer:r.owner;
  actions=ab8('Switch to '+team[who],'Switch:'+id,'people')
 }
 const files=(r?.files||[]).map((file,j)=>`<div>${ab8(file.name,'File:'+id+'|'+j,'download','link')}</div>`).join('');
 const log=r?`<details><summary>History · ${r.log.length} changes</summary>${r.log.map(h=>`<div class="log"><strong>${esc(h.action)}</strong> · ${esc(team[h.by]||h.by)}<small>${new Date(h.at).toLocaleString('en-GB')} · ${h.files.length} files</small>${esc(h.reason)}<details><summary>Figures at this step</summary>${pg.columns.map(c=>`<div class="fixed8"><small>${esc(c.name)}</small>${display8(c,h.values[c.key])}</div>`).join('')}</details></div>`).join('')}</details>`:'';
 const runs=r?studio().runs.filter(l=>l.trigger==='record'&&l.ref===id&&l.period===r.period):[];
 show(pg.name,`<div class="pair"><h2>${r?esc(r.values[pg.columns[0].key]):sample?'Sample record':'New record'}</h2>${r?status8(r):''}</div>
 ${model.review?`<p>${esc(team[model.owner])} prepares · ${esc(team[model.reviewer])} reviews</p>`:''}
 ${sample?'<p class="guide7">Fictional figures. Edit any amount to see the calculation. Nothing is saved until you choose a button below.</p>':''}
 ${r?.status==='returned'?`<p class="warn">Returned · ${esc(r.log[0].reason)}</p>`:''}
 ${r?`<strong>${esc(entities[r.entity])}</strong>`:pick4('entity8','Company',entities,Math.max(0,entity))}
 ${editable?'<small>Fields marked * are required for submission.</small>':''}<div class="${editable?'inputs8':''}">${fields}</div>
 <div id="answers8" aria-live="polite">${totals8(pg,raw)}</div>
 ${pg.template==='disposal'?'<p>Illustrative calculation. Check the treatment of debtors and any other adjustments against the completion statement.</p>':''}
 ${files||editable?'<h3>Supporting evidence</h3>'+files:''}
 ${editable?'<label>Add a PDF or Excel file · up to 10 MB<input type="file" id="evidence8" accept=".pdf,.xlsx"></label>':''}
 ${runs.map(l=>`<div class="log">${esc(l.name)} · ${esc(l.status)}${l.message?'<p>'+esc(l.message)+'</p>':''}${l.outputs.map(o=>b(o.text,'scOut:'+o.type+'|'+o.id,'','link')).join('')}</div>`).join('')}
 ${log}
 ${decider||r?.status==='approved'&&db.actor===r.owner?area('reason8','Note · required to return or reopen'):''}
 ${editable?'<small>Active automations run on submission or a direct save. Successful actions run once per record.</small>':''}
 <div class="tools save4">${actions}</div>`)
}
async function save8(id,submit){
 if(busy8)return;
 const pg=selectedPage(),actor=db.actor,period=db.period,inputEl=$('#evidence8'),file=inputEl?.files?.[0],raw=read8(pg),entityId=id?row8(id).entity:+val('entity8');
 compute8(pg,raw,pg.review&&!submit);
 if(file&&(!/\.(xlsx|pdf)$/i.test(file.name)||file.size>10485760||file.size===0))throw Error('Choose a non-empty PDF or XLSX file up to 10 MB.');
 busy8=true;
 try{
  const saved=file?await archiveFile(file):null;
  if(!panel.open||inputEl!==$('#evidence8')||selectedPage()!==pg||db.actor!==actor||db.period!==period)return;
  if(file&&(inputEl.files[0]!==file||JSON.stringify(raw)!==JSON.stringify(read8(pg))||!id&&entityId!==+val('entity8')))throw Error('The form changed while attaching evidence. Save again.');
  const {row,runs}=store8(db,pg,id,entityId,raw,submit,saved);
  search4=appFilter8='';if(entity!==-1)entity=entityId;
  persist();render();
  show(pg.name,`<h2>${esc(states8[row.status])}</h2><p>${esc(row.values[pg.columns[0].key])} · ${esc(entities[row.entity])}</p>${totals8(pg,row.values)}
  ${temporary?'<p class="warn">Browser storage unavailable. Export a snapshot before closing.</p>':''}
  ${row.status==='submitted'?`<p>Sent to ${esc(team[row.reviewer])} in this workspace. The review is on their overview.</p>`:''}
  ${runs.map(l=>`<div class="log">${esc(l.name)} · ${esc(l.status)} ${esc(l.message)}${l.outputs.map(o=>b(o.text,'scOut:'+o.type+'|'+o.id,'','link')).join('')}</div>`).join('')}
  <div class="tools">${row.status==='submitted'?ab8('Switch to reviewer','Switch:'+row.id,'people'):''}${b('View dashboard','close','grid','primary')}</div>`)
 }finally{busy8=false}
}


function handle8(a,x=''){
 if(a==='abHub'){page=11;panel.close();clearFilters();return render()}
 if(a==='abOpen'){
  const [pg,id]=x.split('|');custom=pg;page=8;search4=appFilter8='';render();return form8(id)
 }
 if(a==='abRecord'||a==='abExample')return form8(x,a==='abExample');
 if(a==='abPrepare'){db.actor=selectedPage().owner;persist();render();return form8('',x==='sample')}
 if(a==='abSave'||a==='abSubmit')return save8(x,a==='abSubmit').catch(error);
 if(a==='abSwitch'){
  const row=row8(x);db.actor=row.status==='submitted'?row.reviewer:row.owner;persist();render();return form8(x)
 }
 if(['abApprove','abReturn','abReopen'].includes(a)){
  const pg=selectedPage(),r=row8(x);decide8(db,pg,r,a.slice(2).toLowerCase(),val('reason8'));
  appFilter8='';return finish(pg.name+' · '+r.log[0].action)
 }
 if(a==='abFile'){
  const [id,j]=x.split('|'),file=row8(id).files[j];
  return original(file).then(bytes=>fileOut(file.name,bytes,'application/octet-stream')).catch(error)
 }
 if(a==='abApproved'||a==='abClear'){search4='';appFilter8=a==='abApproved'?'approved':'';return render()}
 if(a==='abCSV'){
  const pg=selectedPage(),safe=v=>/^\s*[=+\-@]/.test(v)&&!/^-\d+(\.\d+)?$/.test(v)?"'"+v:v;
  const rows=rows8(pg).map(r=>[r.period,entities[r.entity],states8[r.status],...pg.columns.map(c=>r.values[c.key]),r.review?team[r.owner]:'',r.review?team[r.reviewer]:'',r.files.map(f=>f.name).join(' | ')]);
  return exportGrid('Meridian-app-'+db.period+'.csv',[['Period','Entity','Status',...pg.columns.map(c=>c.name),'Preparer','Reviewer','Evidence'],...rows].map(v=>v.map(safe)))
 }
 if(a==='abRules'){
  const pg=selectedPage(),rules=studio().rules.filter(r=>r.trigger==='record'&&r.source===pg.id);
  return show('App automations',`<h2>${esc(pg.name)}</h2><p>Use the form fields and calculated amounts to create tasks and populate pages. A reviewable record triggers these rules on submission, before approval. Generated rows do not trigger further rules automatically.</p>
  ${rules.map(r=>`<div class="box"><div class="pair">${btn6(r.name,'Load:'+r.id,'flow','link')}${status4(r)}</div></div>`).join('')}
  <div class="tools">${b('Build a rule','scFrom','plus','primary')}${ab8('Set a threshold','Threshold','flow')}</div>`)
 }
 if(a==='abThreshold'){
  const pg=selectedPage(),key=pg.metric;
  if(!key)throw Error('Choose a main GBP total in App settings first.');
  const reviewer=pg.owner===pg.reviewer?(pg.owner+1)%team.length:pg.reviewer;
  const rule={...newRule(),trigger:'record',source:pg.id,name:('Review · '+pg.name).slice(0,70),where:[{field:key,op:'above',value:'50000'}],actions:[{type:'task',title:'Review {'+pg.columns[0].key+'}',owner:pg.owner,reviewer,bd:2}]};
  return open6(rule)
 }
 return config8(a,x)
}
function pending8(){
 const list=[];
 for(const pg of studio().pages.filter(v=>v.app8)){
  for(const r of scope4(pg.rows).filter(v=>['submitted','draft','returned'].includes(v.status))){
   const review=r.status==='submitted';
   list.push({title:r.values[pg.columns[0].key],company:r.entity,owner:review?r.reviewer:r.owner,sub:pg.name+' · '+states8[r.status],label:review?'Review':r.status==='returned'?'Revise':'Continue',action:'abOpen:'+pg.id+'|'+r.id,rank:review?1:3,icon:review?'check':'grid'})
  }
 }
 return list
}


function appSample8(pg,period){
 const raw=sample8(pg,period);
 for(const c of pg.columns){
  if(c.calc)continue;
  if(c.type==='date'&&!dateOK(raw[c.key]))raw[c.key]=period+'-15';
  if(c.type==='choice'&&!c.choices.includes(raw[c.key]))raw[c.key]=c.choices[0];
  if(['number','money'].includes(c.type)&&(!raw[c.key]||!Number.isFinite(+raw[c.key])))raw[c.key]='75000';
  if(c.type==='text'&&!raw[c.key])raw[c.key]='Example'
 }
 return compute8(pg,raw)
}
function virtual8(rule,k){
 const pg=rule.trigger==='record'&&studio().pages.find(p=>p.id===rule.source);
 return !!(pg?.app8&&(['title','amount','description'].includes(k)||pg.columns.some(c=>c.key===k&&c.calc)))
}
function updateEvent8(pg,d){
 const v=compute8(pg,d);
 Object.assign(d,v,{title:v[pg.columns[0].key],description:pg.name,amount:v[pg.metric]||''})
}

