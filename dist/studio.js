
'use strict';
let view4=0,custom='',draft=null,pageDraft=null,editing='',search4='',testInputs={},lastReceipt='';
const studio=()=>studioFor(db);
const selectedPage=()=>studio().pages.find(p=>p.id===custom);
const pick4=(id,label,list,selected,extra='')=>`<label>${esc(label)}<select id="${id}" ${extra}>${Object.entries(list).map(([k,v])=>opt(k,v,selected)).join('')}</select></label>`;
const dict4=list=>Object.fromEntries(list.map(x=>[x.id,x.name]));
const scope4=rows=>rows.filter(r=>r.period===db.period&&(entity<0||entity===r.entity));
const status4=r=>`<span class="badge ${r.enabled?'s3':'s0'}">${ic(r.enabled?'check':'idle')}${r.enabled?'Active':'Paused'}</span>`;
const ruleText=r=>r.where.map(c=>`${fields4(studio(),r)[c.field]} ${comparisons[c.op]} ${c.value}`).join(r.all?' and ':' or ')||'All records';
const go4=(n=0)=>{view4=n;page=7;search4='';panel.close();render()};
function main4(){
 const s=studio();
 if(page===8)return b('Edit page','scDesign','grid')+b('New record','scAdd','plus','primary');
 return b('Connections','scConnect','refresh')+h7('New automation','Build','plus','primary')
}
function studioView(){
 if(activeApp8())return appView8(selectedPage());
 if(page===8)return clientView();
 if(view4===4)return reviews6();
 const s=studio(),runs=scope4(s.runs),failed=runs.filter(r=>r.status==='Needs attention'&&!r.superseded);
 return `<div class="surface stbanner"><div class="flex"><div class="stmark">${ic('flow')}</div><div><h3>${service4?'Local service':'Browser session'}</h3><small>${service4?esc(service4.ai?'AI extraction enabled · '+service4.source:'Local date detection · '+service4.source):'Rules run on changes while this app is open.'}</small></div></div>
 <div class="tools">${db.label==='Demo group'?b('Try sample invoice','scDemo','file'):''}${b('Categories','scLabel','grid')}${btn6('Workflow canvas','Start','flow')}</div></div>
 <div class="tabs">${['Automations','My pages','Incoming expenses','Run history','Journal reviews'].map((name,i)=>`<button data-do="scTab:${i}" class="${view4===i?'active':''}">${name}<span>${[s.rules.length,s.pages.length,scope4(s.incoming).length,runs.length,runs.filter(r=>r.waiting).length][i]}</span></button>`).join('')}</div>
 ${lastReceipt?`<div class="notice4">${esc(lastReceipt)}${b('Dismiss','scDismiss','','link')}</div>`:''}
 ${failed.length&&view4!==3?`<div class="warn">${failed.length} runs need attention. ${b('See details','scTab:3','','link')}</div>`:''}
 ${[ruleList,pageList,incomingView,runView,reviews6][view4]()}`
}
function ruleList(){
 const s=studio();
 return `${composer5()}<div class="pair toolbar"><h3>${s.rules.filter(r=>r.enabled).length} active across this workspace</h3><div class="tools">${btn6('Blank canvas','Blank','plus')}${b('Check tasks now','scCheck','refresh')}</div></div>
 <div class="surface">${s.rules.map(r=>{
  if(r.flow)return flowLine6(r);
  const count=scope4(s.runs).filter(x=>x.rule===r.id&&x.status==='Completed').length;
  const source=r.trigger==='record'?s.pages.find(p=>p.id===r.source)?.name:autoKinds[r.trigger];
  return `<div class="rule4"><i>${ic(({expense:'file',record:'grid',late:'clock',difference:'rec',approved:'check'})[r.trigger])}</i><div class="rname"><button class="link" data-do="scEdit:${r.id}">${esc(r.name)}</button><small>${esc(source)} · ${esc(ruleText(r))}</small></div>
  <div class="ract">${r.actions.map(a=>`<div>${esc(actionNames[a.type])}</div>`).join('')}<small>${count} completed · v${r.version}</small></div>
  <button data-do="scToggle:${r.id}" class="toggle4" title="${r.enabled?'Pause':'Activate'}">${status4(r)}</button><div class="tools">${btn6('Canvas','Load:'+r.id,'','plain')}${b('Test','scTest:'+r.id)}</div></div>`
 }).join('')}</div><p class="endline">Open a canvas to review branches and activate. Select an active status to pause. Tests preview actions without changing records. Rules apply to all entities unless filtered.</p>`
}
function pageList(){
 return `<div class="pair toolbar"><h3>Workspace pages</h3>${b('Create a page','scNewPage','plus')}</div><div class="surface">${studio().pages.map(p=>`<div class="record4"><div>${b(p.name,'scPage:'+p.id,'grid','link')}<small>${p.columns.map(c=>esc(c.name)).join(' · ')}</small></div>${scope4(p.rows).length} records ${b('Open','scPage:'+p.id)}</div>`).join('')}</div>`
}
function incomingView(){
 return `<div class="pair toolbar"><h3>Posted expense lines</h3><div class="tools">${b('Template','scTemplate','download')}${b('Import CSV','scUpload','upload')}</div></div><div class="surface">${scope4(studio().incoming).map(ev=>{
 const d=ev.data;
 return `<div class="record4"><div>${b(d.title,'scSource:'+ev.item.uid,'','link')}<small>${esc(d.entity)} · ${esc(d.voucher)} · ${esc(ev.origin)} · ${esc(d.category)}</small></div><span>${gbp(ev.item.net)} · ${esc(d.cover)}</span>${b('Inspect','scSource:'+ev.item.uid)}</div>`}).join('')||'<div class="empty">No expenses yet. Import the CSV template or try the sample invoice.</div>'}</div><p class="endline">One unique line ID per entity. Re-imports skip existing IDs. Inspect a line to rerun new or previously failed rules.</p>`
}
function runView(){
 const runs=scope4(studio().runs);
 return `<div class="pair toolbar"><h3>Workflow runs</h3><small>Newest first</small></div><div class="surface">${runs.map(r=>`<div class="record4"><div><b>${esc(r.name)} · v${r.version}</b><small>${esc(r.title)} · ${esc(entities[r.entity])} · ${new Date(r.at).toLocaleString('en-GB')}</small>
 ${r.trace?btn6('View path','ReviewTrace:'+r.id,'','link'):''}${r.journal?btn6('Review journal','Review:'+r.id,'','link'):''}${r.message?'<small>'+esc(r.message)+'</small>':''}${r.outputs.map(o=>b(o.text,'scOut:'+o.type+'|'+o.id,'','link')).join('')}</div>
 <span class="badge ${['Completed','Approved'].includes(r.status)?'s3':r.status==='Stopped'?'s0':r.waiting?'s2':'s4'}">${r.superseded?'Retried':r.status}</span>
 ${r.trigger==='expense'?b('Source','scRunSource:'+r.id):'<span></span>'}</div>`).join('')||'<div class="empty">Matching runs will appear here.</div>'}</div>`
}
function sourceDialog(ev){
 if(!ev)throw Error('No expense selected.');
 const d=ev.data;
 show('Expense detail',`<h2>${esc(d.title)}</h2><p>${esc(d.entity)} · ${esc(ev.period)} · ${gbp(ev.item.net)}</p><div class="box"><h3>${esc(d.cover)} cover</h3><p>${esc(d.description)}</p><small>${esc(ev.item.context)}</small></div>
 <p>${esc(ev.item.ai?'OpenAI suggestion · '+d.category:(ev.item.aiFallback?'AI unavailable · local detection':'Local detection')+' · '+d.category)} · ${esc(d.start||'Check start')} to ${esc(d.end||'check end')}</p>
 ${(studio().findings||[]).filter(f=>f.uid===ev.item.uid&&f.period===db.period).map(f=>h7('Review with '+f.agent.name,'Finding:'+f.id,'search','link')).join('')}
 <p>Voucher ${esc(d.voucher)} · GL ${esc(d.account)} · Line ${esc(ev.id)}</p>
 ${b('Run unprocessed rules','scReplay:'+ev.item.uid,'refresh','primary')}<h3>Results</h3>${studio().runs.filter(r=>r.period===ev.period&&r.entity===ev.entity&&r.ref===ev.id&&r.trigger==='expense').map(r=>`<div class="log">${esc(r.name)} · ${esc(r.status)}<small>${esc(r.message)}</small>${r.outputs.map(o=>b(o.text,'scOut:'+o.type+'|'+o.id,'','link')).join('')}</div>`).join('')||'<p>No matching rule.</p>'}`)
}
function newRule(){
 return {id:id4(),name:'',trigger:'expense',source:'',where:[],all:true,actions:[{type:'task',title:'Review {title}',owner:0,reviewer:1,bd:2}],version:1,enabled:false}
}
function saveControls(){
 if(!draft||!$('#ruleName'))return;
 draft.name=val('ruleName').trim();draft.all=val('logic')==='all';
 draft.where.forEach((c,j)=>{c.field=val('cf'+j);c.op=val('co'+j);c.value=val('cv'+j).trim()});
 draft.actions.forEach((a,j)=>{
  if(a.type==='task'){a.title=val('tn'+j);a.owner=+val('to'+j);a.reviewer=+val('tr'+j);a.bd=val('bdx'+j)?+val('bdx'+j):NaN}
  if(a.type==='row')for(const col of studio().pages.find(p=>p.id===a.target)?.columns||[])if(!col.calc)a.map[col.key]=val('map'+j+col.key)
 })
}
function editRule(){
 const r=draft,s=studio(),fields=fields4(s,r),kinds={task:actionNames.task,row:actionNames.row};
 if(r.trigger==='expense')kinds.queue=actionNames.queue;
 if(['late','difference'].includes(r.trigger))kinds.alert=actionNames.alert;
 show('Automation builder',`<div class="pair"><h2>${editing?'Edit automation':'New automation'}</h2>${status4(r)}</div>
 ${btn6('Open in canvas','Draft','flow','link')}
 ${input('ruleName','Name',r.name,'maxlength="70" placeholder="Review large invoices"')}
 <div class="step4"><h3>When</h3><small>Changing the trigger resets draft conditions and actions.</small>${pick4('rTrigger','Trigger',autoKinds,r.trigger)}
 ${r.trigger==='record'?pick4('rSource','Source page',dict4(s.pages),r.source):''}</div>
 <div class="step4"><div class="pair"><h3>If</h3>${b('Add condition','scCondition','plus','plain')}</div>
 ${pick4('logic','Match',{all:'All conditions',any:'Any condition'},r.all?'all':'any')}
 ${r.where.map((c,i)=>`<div class="stcond">${pick4('cf'+i,'Field',fields,c.field)}${pick4('co'+i,'Operator',comparisons,c.op)}${input('cv'+i,'Value',c.value,'maxlength="150"')}${b('Remove','scDropC:'+i,'','link')}</div>`).join('')||'<small>No filter. Every event of this type qualifies.</small>'}
 ${r.trigger==='expense'?'<small>Coverage values are Future, Current or Unclear. Amounts use GBP.</small>':''}</div>
 <div class="step4"><div class="pair"><h3>Then</h3>${b('Add action','scMore','plus','plain')}</div>
 ${r.actions.map((a,j)=>`<div class="act4">${pick4('atype'+j,'Action',kinds,a.type)}
 ${a.type==='task'?input('tn'+j,'Task name',a.title,'maxlength="150"')+'<small>Merge fields · '+Object.keys(fields).map(key=>'<button class="link merge4" data-do="scToken:'+j+'|'+key+'">'+esc(fields[key])+'</button>').join(' ')+'</small><div class="cols">'+pick4('to'+j,'Preparer',team,a.owner)+pick4('tr'+j,'Reviewer',team,a.reviewer)+'</div>'+input('bdx'+j,'Working days from month end',a.bd,'type="number" min="-25" max="25"'):''}
 ${a.type==='row'?pick4('target'+j,'Destination',dict4(s.pages),a.target)+s.pages.find(p=>p.id===a.target).columns.filter(c=>!c.calc).map(col=>pick4('map'+j+col.key,col.name,{'':'Leave blank',...fields},a.map[col.key])).join(''):''}
 ${a.type==='queue'?'<p>A pending item will update the Review worksheet. Confirm it before the balance changes.</p>':''}
 ${r.actions.length>1?b('Remove action','scDropA:'+j,'','link'):''}</div>`).join('')}</div>
 <div class="tools save4">${b('Test rule','scTry','search')}${b('Save paused','scSave:0')}${b('Activate','scSave:1','','primary')}</div>
 <p>Activation checks existing eligible tasks and listens for new events. Existing completed actions are kept. Generated tasks and page entries never trigger further rules automatically.</p>`)
}
function sampleFor(r){
 const s=studio(),p=db.period,e=Math.max(0,entity);
 if(r.trigger==='expense')return fromLine(db,demoLine(db,e,p),'Preview');
 if(r.trigger==='record'){
  const target=s.pages.find(v=>v.id===r.source);
  if(target.app8){
   const row=scope4(target.rows).find(r=>!['returned','draft'].includes(r.status));
   return makeRecordEvent(db,target,row||{period:p,entity:e,id:'preview',values:appSample8(target,p)})
  }
  return makeRecordEvent(db,target,scope4(target.rows)[0]||{id:'test',period:p,entity:e,values:Object.fromEntries(target.columns.map(c=>[c.key,c.type==='date'?p+'-15':['money','number'].includes(c.type)?'75000':'Example']))})
 }
 const t=month().tasks.find(v=>v.entity===e&&gap(v))||month().tasks.find(v=>v.entity===e);
 if(!t)throw Error('Add a task to test this trigger.');
 return taskEvent4(db,p,t,r.trigger)
}
let tryEvent;
function ruleTest(synthetic=false){
 checkRule(db,draft);tryEvent=sampleFor(draft);
 if(synthetic)tryEvent=matchSample5(draft,tryEvent);
 show('Test without saving',`<h2>${esc(draft.name)}</h2><p>${synthetic?'These are synthetic filter values. ':''}Change the sample values to see what would happen. No records will be written.</p><div class="cols">${Object.entries(fields4(studio(),draft)).map(([key,name])=>input('try'+key,name,tryEvent.data[key],virtual8(draft,key)?'readonly':'')).join('')}</div><div class="tools">${b('Back to editor','scBack')}${b('Preview','scPreview','search','primary')}</div><div id="planResult"></div>`);preview4()
}
function preview4(){
 const ev=structuredClone(tryEvent);
 for(const k of Object.keys(fields4(studio(),draft)))ev.data[k]=val('try'+k);
 const e=entities.indexOf(ev.data.entity);if(e<0||!db.months[ev.data.period])throw Error('Choose an existing company and close period.');
 ev.entity=e;ev.period=ev.data.period;
 if(draft.trigger==='record'){
  const pg=studio().pages.find(p=>p.id===draft.source);
  if(pg.app8){
   $('#planResult').innerHTML='';
   updateEvent8(pg,ev.data);
   for(const k of Object.keys(fields4(studio(),draft)))if(virtual8(draft,k))$('#try'+k).value=ev.data[k]
  }
 }
 const matches=matched4(draft,ev.data);
 $('#planResult').innerHTML='<div class="box"><h3>'+(matches?'Matches':'No match')+'</h3>'+draft.where.map(c=>'<p>'+(compare4(c,ev.data)?'✓ ':'× ')+esc(fields4(studio(),draft)[c.field]+' '+comparisons[c.op]+' '+c.value)+'</p>').join('')+(matches?actionPlan(db,draft,ev).map(a=>'<div class="log">'+esc(a.summary+(a.type==='task'?' · Reviewer '+team[a.reviewer]:''))+'</div>').join(''):'No actions would run.')+'</div>'
}


const types4={text:'Text',number:'Number',money:'GBP',date:'Date'};
function capturePage(){
 pageDraft.name=val('pgName').trim();pageDraft.metric=val('metric4');
 pageDraft.columns.forEach((c,j)=>{c.name=val('colN'+j).trim();c.type=val('colT'+j)})
}
function pageEditor(){
 const locked=selectedPage()?.id===pageDraft.id?selectedPage().columns.map(c=>c.key):[];
 show('Page builder',`<h2>${locked.length?'Edit page':'Build a page'}</h2><p>Each record has an entity and close month. Choose the fields your team will fill in and the number you want to track.</p>
 ${input('pgName','Page name',pageDraft.name,'placeholder="Capital projects" maxlength="45"')}
 ${pageDraft.columns.map((c,j)=>`<div class="colSet">${input('colN'+j,'Field name',c.name,'maxlength="40"')}${pick4('colT'+j,'Type',types4,c.type,locked.includes(c.key)?'disabled':'')}${locked.includes(c.key)?ic('lock'):b('Remove','scDelField:'+j,'','link')}</div>`).join('')}
 ${b('Add field','scMoreField','plus','link')}
 ${pick4('metric4','Total to display',{'':'Record count only',...Object.fromEntries(pageDraft.columns.map((c,j)=>[c.key,c.name||'Field '+(j+1)]))},pageDraft.metric)}
 <p>Pick a number or GBP field for the total. Existing fields can be renamed. Their type stays fixed to preserve saved records and mappings.</p>
 ${b('Save page','scPageSave','','primary')}`)
}
function clientView(){
 const pg=selectedPage();if(!pg)return pageList();
 return `<div class="pair toolbar"><div class="search">${ic('search')}<input type="search" id="find4" aria-label="Search records" value="${esc(search4)}" placeholder="Search records"></div><div class="tools">${b('Export CSV','scPageCSV','download')}${b('Automate this page','scFrom','flow')}</div></div><div id="grid4">${clientTable()}</div>`
}
function currentRows(){return scope4(selectedPage().rows).filter(r=>Object.values(r.values).join(' ').toLowerCase().includes(search4.toLowerCase().trim()))}
function clientTable(){
 const pg=selectedPage(),data=currentRows(),metric=pg.columns.find(c=>c.key===pg.metric),total=metric?sum(data,r=>metric.type==='money'?pennies(r.values[metric.key]||'0'):Number(r.values[metric.key]||0)):0;
 return `<div class="surface"><div class="stats4"><div><small>Records</small><h2>${data.length}</h2></div>${metric?`<div><small>${esc(metric.name)}</small><h2>${metric.type==='money'?gbp(total):total.toLocaleString('en-GB')}</h2></div>`:''}<div><small>Added by automations</small><h2>${data.filter(r=>r.via).length}</h2></div></div>
 <div class="scroll"><table><thead><tr><th>Entity</th>${pg.columns.map(c=>'<th>'+esc(c.name)+'</th>').join('')}<th>Source</th><th></th></tr></thead><tbody>
 ${data.map(r=>`<tr class="row" data-do="scRecord:${r.id}"><td>${esc(entities[r.entity])}</td>${pg.columns.map(c=>{const v=r.values[c.key];return '<td>'+(!v?'—':c.type==='money'?gbp(pennies(v)):esc(v))+'</td>'}).join('')}<td>${esc(r.via||'Manual')}</td><td>${b('Edit','scRecord:'+r.id,'','link')}</td></tr>`).join('')}</tbody></table></div>${data.length?'':'<div class="empty">No records in this view. Use New record or send data here from an automation.</div>'}</div>`
}
function recordForm(id){
 const pg=selectedPage(),row=pg.rows.find(r=>r.id===id);
 show(pg.name,`<h2>${row?'Edit':'New'} record</h2>${pick4('ownerCompany','Entity',entities,row?.entity??Math.max(0,entity),row?'disabled':'')}${pg.columns.map(c=>input('value'+c.key,c.name,row?.values[c.key],c.type==='date'?'type="date"':c.type==='text'?'maxlength="300"':'type="number" step="any"')).join('')}
 <p>Saving evaluates active rules for this page. Each rule can run once per record.</p>${b('Save record','scRecordSave:'+(id||''),'','primary')}`)
}
function savePageRow(id){
 const pg=selectedPage(),prior=pg.rows.find(r=>r.id===id);
 const values=Object.fromEntries(pg.columns.map(c=>[c.key,normal4(c,val('value'+c.key))]));
 if(!Object.values(values).some(Boolean))throw Error('Fill at least one field.');
 const row=prior||{id:id4(),entity:+val('ownerCompany'),period:db.period};
 row.values=values;row.at=new Date().toISOString();
 if(!prior)pg.rows.unshift(row);
 note(month(),null,db.actor,(prior?'Updated ':'Added ')+pg.name+' record · '+row.id.slice(0,8));
 const res=run4(db,makeRecordEvent(db,pg,row));
 search4='';finish('Record saved · '+res.length+' matching runs')
}
function displaySource(){
 show('Connections',`<h2>${service4?'Continuous intake':'Connect a data source'}</h2>
 <p>${service4?'The local worker checks for new posted expense lines even while the tab is closed. Keep the process running.':'This HTML edition processes CSV imports and form changes here. Use the included local service for unattended runs.'}</p>
 <div class="box"><h3>Source</h3>${esc(service4?.source||'Manual CSV')}<p>${esc(service4?.status||'Use Incoming expenses to import lines with stable IDs.')}</p>${b('Import CSV','scUpload','upload')}</div>
 <div class="box"><h3>AI extraction</h3><p>${service4?.ai?'The service sends the description of each new line to the configured OpenAI model. Suggestions require review.':'Local date detection is active. No external AI calls. Optional OpenAI extraction is configured in the worker.'}</p></div>
 <h3>Move to the worker</h3><p>Export page designs, rules, categories, names and the selected month for a new worker. Records, invoices and history stay here.</p>${b('Export setup','scSetup','download')}<p>Workspace ID for service configuration</p><code>${esc(studio().id)}</code><p>Use separate services and storage for unrelated customers. This prototype uses simulated profiles. Keep credentials on the server.</p>`)
}
function handle4(a,x){
 if(a.startsWith('sc6'))return handle6(a,x);
 if(a.startsWith('scNL'))return handle5(a,x);
 const s=studio(),i=+x,r=s.rules.find(r=>r.id===x);
 if(a==='scTab'){lastReceipt='';return go4(i)}
 if(a==='scDismiss'){lastReceipt='';return render()}
 if(a==='scLabel')return aiEditor4();
 if(a==='scLabelTest'||a==='scLabelSave'){
  const labels=parseLabels4(val('labelText'));
  if(a==='scLabelTest'){$('#labelResult').textContent=classify4({studio:{labels}},val('labelSample'));return}
  s.labels=labels;note(month(),null,db.actor,'Changed expense categories');return finish('Categories updated for future expenses')
 }
 if(a==='scSetup')return fileOut('setup.json',JSON.stringify(exportSetup4(db),null,2),'application/json');
 if(a==='scConnect')return displaySource();
 if(a==='scDemo'){
  const ev=fromLine(db,demoLine(db,Math.max(entity,0),db.period),'Sample');
  const added=acceptExpense(db,ev);
  lastReceipt=added?'Sample received. Review the matching runs below.':'Already received. The duplicate was skipped.';
  persist();return go4(3)
 }
 if(a==='scCheck'){
  const runs=sweep4(db,db.period);
  lastReceipt=runs.length+' new task runs. Previous successful runs were skipped.';persist();return go4(3)
 }
 if(a==='scOut'){
  const [kind,id]=x.split('|');
  if(kind==='row')return handle4('scPage',id);
  if(kind==='queue'){entity=findTask(month(),+id).entity;panel.close();page=6;ppTab=1;return render()}
  return task(+id)
 }
 if(a==='scSource')return sourceDialog(s.incoming.find(e=>e.item.uid===x));
 if(a==='scRunSource'){const z=s.runs.find(r=>r.id===x);return sourceDialog(s.incoming.find(e=>e.entity===z.entity&&e.id===z.ref))}
 if(a==='scReplay'){const event=s.incoming.find(e=>e.item.uid===x);const res=run4(db,event);lastReceipt=res.length+' new runs. Successful actions were skipped.';persist();return go4(3)}
 if(a==='scTemplate')return exportGrid('Meridian-expenses.csv',[columns4]);
 if(a==='scUpload')return show('Import expense lines',`<h2>Posted expenses</h2><p>Use one row per posted line. Include the exact entity, an existing YYYY-MM period and a permanent line ID. Repeated IDs within a company are skipped. Rules run across every period in the file.</p>
 ${b('Get CSV template','scTemplate','download')}<label>Posting file<input type="file" accept=".csv" id="stFile"></label>
 <p>Example description · Insurance cover from 01/01/2027 to 31/12/2027.</p>${b('Import and run','scRunCSV','','primary')}`);
 if(a==='scRunCSV')return intake4().catch(error);
 if(a==='scNew'||a==='scFrom'||a==='scEdit'||a==='scTest'){
  draft=r?structuredClone(r):newRule();editing=r?.id||'';
  if(a==='scFrom'){draft.trigger='record';draft.source=custom}
  if(a==='scTest')return ruleTest();return editRule()
 }
 if(a==='scToggle'){if(!r.enabled)checkRule(db,r);r.enabled=!r.enabled;note(month(),null,db.actor,(r.enabled?'Activated ':'Paused ')+r.name);return finish(r.enabled?'Automation active':'Automation paused')}
 if(a==='scBack')return editRule();
 if(a==='scPreview')return preview4();
 if(a==='scToken'){const [n,field]=x.split('|');const el=$('#tn'+n);el.value+=' {'+field+'}';return}
 if(['scCondition','scDropC','scMore','scDropA','scTry','scSave'].includes(a)){
  saveControls();
  if(a==='scCondition')draft.where.push({field:'amount',op:'atLeast',value:'1000'});
  if(a==='scDropC')draft.where.splice(i,1);
  if(a==='scMore')draft.actions.push(newRule().actions[0]);
  if(a==='scDropA')draft.actions.splice(i,1);
  if(a==='scTry')return ruleTest();
  if(a==='scSave'){
   checkRule(db,draft);draft.enabled=!!i;
   if(editing){draft.version++;s.rules[s.rules.findIndex(z=>z.id===editing)]=draft}else s.rules.push(draft);
   note(month(),null,db.actor,'Saved '+draft.name+' · v'+draft.version+(i?' · active':' · paused'));
   if(proposal5?.rule.id===draft.id){prompts5.delete(s.id);proposal5=null}
   view4=0;page=7;return finish('Automation saved')
  }
  return editRule()
 }
 if(a==='scPage'){appFilter8='';custom=x;page=8;search4='';panel.close();return render()}
 if(a==='scDesign'||a==='scNewPage'){
  pageDraft=a==='scDesign'?structuredClone({...selectedPage(),rows:[]}):{id:id4(),name:'',columns:[field4('Name'),field4('Amount','money')],metric:'',rows:[]};
  return pageEditor()
 }
 if(['scMoreField','scDelField','scPageSave'].includes(a)){
  capturePage();
  if(a==='scMoreField'){pageDraft.columns.push(field4(''));return pageEditor()}
  if(a==='scDelField'){pageDraft.columns.splice(i,1);return pageEditor()}
  const pg=pageDraft,prior=s.pages.find(p=>p.id===pg.id);
  if(!pg.name||s.pages.some(p=>p.id!==pg.id&&p.name.toLowerCase()===pg.name.toLowerCase()))throw Error('Choose a unique page name.');
  if(!pg.columns.length||pg.columns.some(c=>!c.name)||new Set(pg.columns.map(c=>c.name.toLowerCase())).size!==pg.columns.length)throw Error('Give every field a different name.');
  if(pg.metric&&!pg.columns.some(c=>c.key===pg.metric&&['money','number'].includes(c.type)))throw Error('Choose a numeric field to total.');
  if(prior)Object.assign(prior,{name:pg.name,metric:pg.metric,columns:pg.columns});else s.pages.push(pg);
  note(month(),null,db.actor,'Saved page · '+pg.name);page=8;custom=pg.id;search4='';return finish('Page saved')
 }
 if(a==='scAdd'||a==='scRecord')return recordForm(x);
 if(a==='scRecordSave')return savePageRow(x);
 if(a==='scPageCSV'){
  const pg=selectedPage(),safe=v=>/^\s*[=+\-@]/.test(v)&&!/^-\d+(\.\d+)?$/.test(v)?"'"+v:v;
  return exportGrid('Records-'+db.period+'.csv',[['Entity','Period',...pg.columns.map(c=>safe(c.name))],...currentRows().map(r=>[entities[r.entity],db.period,...pg.columns.map(c=>safe(r.values[c.key]||''))])])
 }
}
async function intake4(){
 const input=$('#stFile'),file=input.files[0];
 if(!file||file.size>2000000)throw Error('Choose a CSV up to 2 MB.');
 const [h,...rows]=parseCsv(await file.text());
 if(input!==$('#stFile')||!panel.open)return;
 if(h?.join('|')!==columns4.join('|')||!rows.length||rows.length>300)throw Error('Use the template with 1–300 posted lines.');
 const events=rows.map(row=>fromLine(db,row,'CSV')),seen=[...studio().incoming];
 for(const ev of events){
  const old=seen.find(t=>t.entity===ev.entity&&t.id===ev.id);
  if(old&&conflict4(old,ev))throw Error('Changed line ID '+ev.id+'. No lines imported. Review this correction separately.');
  seen.push(ev)
 }
 const n=events.filter(ev=>acceptExpense(db,ev)).length;
 if(page===10||page===9){
  persist();go7(10);
  toast(temporary?failure4||'Storage unavailable · this session only':n+' new lines · '+(events.length-n)+' previously seen · '+reviewsOpen7().length+' open findings in this view');
  return
 }
 lastReceipt=n+' lines received · '+(events.length-n)+' duplicates skipped.';persist();go4(2)
}
function editSwitch4(id,v){
 if(!['rTrigger','rSource'].includes(id)&&!/^atype\d+$|^target\d+$/.test(id))return false;
 saveControls();
 if(id==='rTrigger'||id==='rSource'){
  if(id==='rTrigger'){draft.trigger=v;draft.source=v==='record'?studio().pages[0].id:''}
  else draft.source=v;
  draft.where=[];draft.actions=[newRule().actions[0]]
 }else{
  const j=+id.match(/\d+$/)[0];
  if(id.startsWith('target'))draft.actions[j]={type:'row',target:v,map:{}};
  else draft.actions[j]=v==='task'?newRule().actions[0]:v==='row'?{type:v,target:studio().pages[0].id,map:{}}:{type:v}
 }
 editRule();return true
}


function aiEditor4(){
 const labels=labels4(studio());
 show('Expense categories',`<h2>Teach Meridian your categories</h2><p>Enter a category and matching words on each line. The built-in classifier looks for a single matching category. Several hits across categories go to Unclear.</p>
 ${area('labelText','Category = keywords',labels.map(l=>l.name+' = '+l.keys.join(', ')).join('\n'))}
 <p>New expenses use these labels. If your service has OpenAI enabled, it can choose from the same labels. Use Category in a condition or map it into your page.</p>
 ${input('labelSample','Try an expense description','Annual insurance renewal')}
 <div class="tools">${b('Test locally','scLabelTest','search')}${b('Save categories','scLabelSave','','primary')}</div><div id="labelResult" class="log"></div>`)
}

