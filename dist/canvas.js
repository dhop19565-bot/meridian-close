
'use strict';
const steps6={trigger:['Trigger','flow'],if:['Condition','flow'],task:['Close task','list'],row:['Add page row','grid'],alert:['Escalation','alert'],queue:['Prepayments','file'],gate:['Journal review','check'],end:['End','idle']};
let board6=null;
function open6(rule,mode='edit'){
 const r=flowFrom6(rule);
 board6={r,initial:JSON.stringify(r),id:r.flow.id,mode,existing:studio().rules.find(a=>a.id===r.id)?.version,zoom:0,undo:[],redo:[],trace:[],test:null,report:''};
 if(mode==='test')startTest6();
 paint6()
}
const find6=id=>nodes6(board6.r.flow).find(v=>v.n.id===(id||board6.id));
function remember6(){
 const f=board6;f.undo.push(structuredClone(f.r));if(f.undo.length>40)f.undo.shift();f.redo=[];f.trace=[];f.report='';f.test=null
}
function describe6(n,r){
 const s=studio(),fields=fields4(s,r),a=n.action;
 if(n.kind==='trigger')return [autoKinds[r.trigger],r.trigger==='record'?s.pages.find(p=>p.id===r.source)?.name:'Workspace events'];
 if(n.kind==='if'){
  const labels=n.where.map(c=>`${fields[c.field]||'Missing field'} ${comparisons[c.op]} ${c.field==='amount'&&c.value!==''&&Number.isFinite(+c.value)?cash5(c.value):c.value}`);
  return [labels.length>1?(n.all?'All':'Any')+' of '+labels.length+' conditions':labels[0],labels.length>1?labels.join(' · '):'Yes or no']
 }
 if(n.kind==='task')return [a.title,team[a.owner]+' → '+team[a.reviewer]];
 if(n.kind==='queue')return ['Queue for review','Prepayments schedule'];
 if(n.kind==='gate')return ['Draft journal',team[n.reviewer]+' · Decision'];
 if(n.kind==='row')return [s.pages.find(p=>p.id===a.target)?.name||'Select page','Append mapped fields'];
 if(n.kind==='alert')return ['Escalate to lead',team[db.lead]];
 return [n.label,'']
}
function layout6(r){
 const cards=[],lines=[];let cursor=0;
 function place(n,depth){
  let x,y=depth*137,children=[];
  if(n.kind==='end'){x=cursor;cursor+=273}
  else{
   children.push(place(n.yes,depth+1));
   if(fork6(n))children.push(place(n.no,depth+1));
   x=(children[0].x+children.at(-1).x)/2
  }
  const pos={x,y,n};cards.push(pos);
  children.forEach((child,i)=>lines.push({from:pos,to:child,edge:i?'no':'yes'}));
  return pos
 }
 place(r.flow,0);
 for(const v of cards){v.x+=v.n.dx||0;v.y+=v.n.dy||0}
 const left=Math.min(...cards.map(c=>c.x)),top=Math.min(...cards.map(c=>c.y));
 for(const v of cards){v.x+=36-left;v.y+=32-top}
 return {cards,lines,w:Math.max(...cards.map(c=>c.x))+276,h:Math.max(...cards.map(c=>c.y))+120}
}
function graph6(){
 const f=board6,{cards,lines,w,h}=layout6(f.r),viewport=$('#stage6');
 const width=viewport.clientWidth||960,height=viewport.clientHeight||760;
 const scale=f.zoom||Math.max(.9,Math.min(1.1,(width-12)/w,(height-10)/h));
 f.scale=scale;
 let wires='',buttons='';
 for(const {from,to,edge} of lines){
  const x=from.x+120,y=from.y+84,tx=to.x+120,ty=to.y,mid=(y+ty)/2;
  const fork=fork6(from.n),active=f.trace.some(t=>t.id===from.n.id&&t.edge===edge);
  const label=fork?(from.n.kind==='gate'?edge==='yes'?'Approved':'Returned':edge==='yes'?'Yes':'No'):'';
  wires+=`<path d="M${x} ${y} V${mid} H${tx} V${ty}" stroke="${active?'#08735b':'#7787a2'}" stroke-width="${active?4:2}" stroke-linejoin="round" fill="none"/><path fill="${active?'#08735b':'#7787a2'}" d="M${tx-5} ${ty-7}h10l-5 7Z"/>`;
  buttons+=`<button data-do="sc6Insert:${from.n.id}|${edge}" data-drop6="${from.n.id}|${edge}" title="Insert step ${label}" aria-label="Insert step ${label}" class="wire6 ${fork?edge:''}" style="left:${tx}px;top:${mid}px">${label?label+' ':''}＋</button>`
 }
 const nodes=cards.map(({n,x,y})=>{
  let [title,detail]=describe6(n,f.r),[kind,icon]=steps6[n.kind],hit=f.trace.some(t=>t.id===n.id);
  const full=[title,detail].filter(Boolean).join(' · ');
  if(n.kind==='if'&&n.where.length===1&&n.where[0].field==='amount')title=title.replace('Amount (£) is ','Amount ');
  return `<button style="left:${x}px;top:${y}px" class="card6 n6${n.kind} ${f.id===n.id?'sel6':''} ${hit?'hit6':''}" data-card6="${n.id}" data-do="sc6Node:${n.id}" title="${esc(full)}"><i>${ic(icon)}</i><span><em>${esc(kind)}</em><strong>${esc(title)}</strong>${detail?`<small>${esc(detail)}</small>`:''}</span>${hit?'<b>✓</b>':''}</button>`
 }).join('');
 viewport.innerHTML=`<div class="scroll6" style="width:${w*scale}px;height:${h*scale}px"><div id="plane6" style="width:${w}px;height:${h}px;transform:scale(${scale})"><svg class="wires6" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${wires}</svg>${nodes}${buttons}</div></div>`;
 $('#zoom6').textContent=Math.round(scale*100)+'%'
}
function choices6(){
 const r=board6.r;
 return ['if','task','row',...(['late','difference'].includes(r.trigger)?['alert']:[]),...(r.trigger==='expense'?['queue','gate']:[])]
}
const btn6=(label,cmd,icon='',cl='')=>b(label,'sc6'+cmd,icon,cl);
function paint6(){
 const f=board6,r=f.r,old=$('#stage6'),sx=old?.scrollLeft||0,sy=old?.scrollTop||0;
 if(!find6())f.id=r.flow.id;
 panel.innerHTML=`<div id="canvas6">
 <div class="bar6"><div class="name6">${btn6('Back','Exit','x','plain')}<div class="brand6">${ic('flow')}</div><input id="name6" aria-label="Workflow name" maxlength="70" value="${esc(r.name)}"><span class="status6">${f.existing?'Editing v'+f.existing:'Draft'}</span></div>
 <div class="tools"><button data-do="sc6Undo" ${f.undo.length?'':'disabled'} title="Undo" aria-label="Undo">↶</button><button data-do="sc6Redo" ${f.redo.length?'':'disabled'} title="Redo" aria-label="Redo">↷</button>${btn6('Test path','Test','search')}${btn6('Save paused','Pause')}${btn6('Activate','Activate','check','primary')}</div></div>
 <div class="body6"><div class="graph6">
 <div class="tool6"><b>Steps</b>${choices6().map(k=>`<button draggable="true" data-tool6="${k}" data-do="sc6Add:${k}" title="Add after selection or drag to a plus">${ic(steps6[k][1])}${steps6[k][0]}</button>`).join('')}</div>
 <div id="stage6"></div>
 <div class="view6"><button data-do="sc6Zoom:-1" aria-label="Zoom out">−</button><button id="zoom6" data-do="sc6Fit" title="Fit to view"></button><button data-do="sc6Zoom:1" aria-label="Zoom in">＋</button>${btn6('Fit','Fit')}${btn6('Tidy','Tidy')}</div>
 </div><div class="side6"><div class="tabs6">${btn6('Configure','Config','grid',f.mode==='edit'?'on6':'')}${btn6('Test','Test','search',f.mode==='test'?'on6':'')}</div>
 <div class="error" role="alert"></div><div id="inspect6">${inspector6()}</div></div></div></div>`;
 if(!panel.open)panel.showModal();
 graph6();$('#stage6').scrollLeft=sx;$('#stage6').scrollTop=sy;
 if(!old&&typeof document.getElementById==='function'){
  const stage=$('#stage6'),root=layout6(r).cards.at(-1);
  stage.scrollLeft=Math.max(0,(root.x+120)*f.scale-stage.clientWidth/2)
 }
}
const sel6=(id,label,list,v)=>pick4('f6'+id,label,list,v);
const txt6=(id,label,v,extra='')=>input('f6'+id,label,v,extra);
function inspector6(){
 const f=board6,r=f.r,{n,p,edge}=find6(),a=n.action,s=studio(),fields=fields4(s,r),cancel=btn6('Cancel','Config');
 if(f.mode==='test')return testing6();
 if(f.mode==='discard')return `<h2>Discard changes?</h2><p>Your saved workflow stays unchanged.</p>${btn6('Keep editing','Config')}${btn6('Discard','Discard')}`;
 if(f.mode==='activate'){
  const others=s.rules.filter(q=>q.enabled&&q.id!==r.id&&q.trigger===r.trigger&&(q.source||'')===(r.source||''));
  return `<h2>Activate workflow?</h2><p>${esc(r.name)} · ${esc(autoKinds[r.trigger])}</p><p>This applies across ${esc(db.label)} subject to your conditions. Eligible existing tasks are checked immediately. Imported expenses can be replayed individually.</p>${others.length?`<div class="warn">Check for duplicate actions. These active rules share your trigger.<ul>${others.map(q=>`<li>${esc(q.name)}</li>`).join('')}</ul></div>`:''}<p>Draft journals stay in Meridian. Nothing posts to your ledger.</p><div class="tools">${cancel}${btn6('Activate now','Confirm','check','primary')}</div>`
 }
 if(f.mode==='insert')return `<h2>Insert a step</h2><p>After ${esc(describe6(n,r)[0])} · ${fork6(n)?f.branch==='yes'?'First branch':'Second branch':'Next step'}</p><div class="options6">${choices6().map(k=>btn6(steps6[k][0],'Put:'+k,steps6[k][1])).join('')}</div>${cancel}`;
 const first=n.kind==='gate'?'Approved':'Yes',second=n.kind==='gate'?'Returned':'No';
 if(f.mode==='remove')return `<h2>Remove decision?</h2><p>Choose which branch to keep. The other branch and its steps will be removed.</p><div class="options6">${btn6('Keep '+first,'Cut:yes')}${btn6('Keep '+second,'Cut:no')}${cancel}</div>`;
 if(f.mode==='edge')return `<h2>${steps6[f.pending][0]}</h2><p>Choose a branch for this step.</p><div class="tools">${btn6(first,'Edge:yes')}${btn6(second,'Edge:no')}${cancel}</div>`;
 const [title,icon]=steps6[n.kind];
 let body=`<div class="ititle6">${ic(icon)}<h2>${title}</h2></div>`;
 if(n.kind==='trigger')body+=sel6('Trigger','Start when',autoKinds,r.trigger)+(r.trigger==='record'?sel6('Source','Source page',dict4(s.pages),r.source):'')+`<p>Changing the event keeps your steps. Check the fields and actions before saving.</p><div class="tips6"><strong>Build your workflow</strong><p>Select a card to edit it. Click a connector to insert a step, or drag one from the toolbar onto a plus.</p><p>Drag cards to rearrange the view. Drag empty space to pan. Tidy restores the automatic layout.</p></div>`;
 if(n.kind==='if'){
  body+=sel6('All','Continue on Yes when',{all:'All conditions match',any:'Any condition matches'},n.all?'all':'any');
  body+=n.where.map((c,i)=>{
   let control=txt6('Val'+i,'Value',c.value,'maxlength="150"');
   const list=c.field==='entity'?db.companies:c.field==='category'?[...labels4(s).map(v=>v.name),'Unclear','Unclassified','Other']:c.field==='cover'?['Future','Current','Unclear']:null;
   if(list&&['is','not'].includes(c.op))control=sel6('Val'+i,'Value',Object.fromEntries(['',...list,c.value].map(x=>[x,x||'Choose…'])),c.value);
   return `<div class="cond6"><div class="pair"><b>Filter ${i+1}</b>${n.where.length>1?btn6('Remove','Less:'+i,'','link'):''}</div>${sel6('Field'+i,'Field',fields,c.field)}${sel6('Op'+i,'Comparison',comparisons,c.op)}${['empty','filled'].includes(c.op)?'':control}</div>`
  }).join('')+btn6('Add filter','More','plus','link');
  if(r.trigger==='expense')body+='<p>Amounts are net GBP. Future means cover extends beyond the posting month. Missing dates produce Unclear coverage.</p>'
 }
 if(n.kind==='task')body+=txt6('Title','Task title',a.title,'maxlength="150"')+`<div class="tokens6">${Object.keys(fields).map((k,i)=>btn6(fields[k],'Token:'+i,'','link')).join('')}</div>`+sel6('Owner','Preparer',team,a.owner)+sel6('Reviewer','Reviewer',team,a.reviewer)+txt6('BD','Working days from month end',a.bd,'type="number" min="-25" max="25"')+'<p>Creates a one-off checklist task and continues immediately.</p>';
 if(n.kind==='row')body+=sel6('Target','Destination',dict4(s.pages),a.target)+(s.pages.find(v=>v.id===a.target)?.columns||[]).map((col,i)=>col.calc?'':sel6('Map'+i,col.name,{'':'Leave blank',...fields},a.map[col.key]||'')).join('');
 if(n.kind==='alert')body+=`<p>Flag this task in the inbox for ${esc(team[db.lead])}, the workspace close lead.</p>`;
 if(n.kind==='queue')body+='<p>Add a pending invoice to the managed prepayments workpaper. Confirmation is required before it changes the balance.</p>';
 if(n.kind==='gate')body+=sel6('Reviewer','Journal reviewer',team,n.reviewer)+'<p>Add this after Prepayments. Meridian drafts the unexpired amount using daily allocation. Debit the prepayment account and credit the original expense account.</p><p>Approval requires a confirmed matching line and a separate reviewer. A return requires a reason. Neither action posts to a ledger.</p>';
 if(n.kind==='end')body+=txt6('Label','Outcome label',n.label,'maxlength="70"')+'<p>This route ends here. Insert steps above this card to add more actions.</p>';
 const options=n.kind==='end'?btn6('Insert before','Insert:'+p.id+'|'+edge,'plus'):btn6(fork6(n)?first:'Add next','Insert:'+n.id+'|yes','plus')+(fork6(n)?btn6(second,'Insert:'+n.id+'|no','plus'):'');
 return body+`<div class="tools section6">${options}${p&&n.kind!=='end'?btn6('Remove step','Remove','','link'):''}</div>`
}


function startTest6(){
 const f=board6;validate6(db,f.r);
 if(!f.test){f.test=structuredClone(sampleFor(f.r));
  if(f.r.trigger==='expense'){
   const condition=nodes6(f.r.flow).flatMap(v=>v.n.where||[]).find(c=>c.field==='entity'&&c.op==='is');
   if(condition)f.test.data.entity=condition.value
  }
  f.answer='';f.report='';f.trace=[]}
 f.mode='test'
}
function testing6(){
 const f=board6,fields=fields4(studio(),f.r),ev=f.test;
 return `<h2>Test path</h2><p>Trace a sample with no changes to your records.</p>
 ${ev.type==='expense'?`<div class="tools">${btn6('£5,000','Case:equal')}${btn6('£5,000.01','Case:over')}${btn6('Current cover','Case:current')}</div>`:''}
 ${nodes6(f.r.flow).some(v=>v.n.kind==='gate')?sel6('Answer','Simulate journal decision',{'':'Pause for review',approve:'Approve after confirmation',return:'Return to preparer'},f.answer):''}
 ${btn6('Trace route','Trace','flow','primary')}${btn6('Reset','Reset','','plain')}<div id="result6" aria-live="polite">${f.report}</div>
 ${Object.entries(fields).filter(([k])=>!['period','cover'].includes(k)&&!(ev.type==='expense'&&k==='title')).map(([k,label])=>k==='entity'?sel6('Eentity',label,Object.fromEntries(entities.map(n=>[n,n])),ev.data[k]):txt6('E'+k,label,ev.data[k],virtual8(f.r,k)?'readonly':'')).join('')}
 ${ev.type==='expense'?'<p>Use YYYY-MM-DD service dates. Coverage is calculated for '+fmt(ev.period,true)+'.</p>':''}
 ${btn6('Trace route','Trace','flow','primary')}`
}
function trace6(){
 const f=board6,r=f.r,ev=structuredClone(f.test),d=ev.data;
 ev.entity=entities.indexOf(d.entity);
 if(ev.entity<0)throw Error('Select an entity.');
 if(ev.type==='expense'){
  const net=pennies(d.amount);
  if(net<=0)throw Error('Use a positive net amount.');
  if((d.start&&!dateOK(d.start))||(d.end&&!dateOK(d.end))||(d.start&&d.end&&d.start>d.end))throw Error('Check the service dates.');
  Object.assign(ev.item,{vendor:d.supplier,invoice:d.invoice,voucher:d.voucher,expense:d.account,net,category:d.category,start:d.start,end:d.end,description:d.description});
  Object.assign(ev,expenseEvent4(db,ev.entity,ev.period,ev.item,ev.id,'Preview'))
 }else if(ev.type==='record'){
  const pg=studio().pages.find(v=>v.id===r.source);if(pg.app8){updateEvent8(pg,d);Object.assign(f.test.data,d)}else if(pg.metric)d.amount=d[pg.metric]
 }else{
  const t=month().tasks.find(v=>v.entity===ev.entity&&!v.autoGenerated);
  if(!t)throw Error('This company has no task to preview.');
  ev.task=t.id
 }
 validate6(db,r);
 const route=path6(r,ev,r.flow,f.answer);
 f.trace=route.trace;
 const plan=route.actions.length?actionPlan(db,flat6(r,route.actions),ev):[];
 const gate=nodes6(r.flow).find(v=>v.n.kind==='gate'&&route.trace.some(t=>t.id===v.n.id))?.n;
 const j=gate?journal6(db,ev,gate.reviewer):null;
 const overlap=studio().rules.filter(q=>q.enabled&&q.id!==r.id&&q.trigger===r.trigger&&(q.source||'')===(r.source||'')&&(q.flow?path6(q,ev).actions.length:matched4(q,ev.data)));
 f.report=`<div class="tips6"><h3>${esc(route.gate?'Waiting for review':route.trace.at(-1).detail)}</h3>${traceText6(route.trace)}<strong>${plan.length?'Planned actions':'No actions'}</strong>${plan.map(a=>`<p>${esc(a.summary)}</p>`).join('')}${j?`<p>Draft · Dr 1200 / Cr ${esc(j.credit)} · ${gbp(j.value)}<br>Reviewer · ${esc(team[j.reviewer])}</p>`:''}</div>${overlap.length?`<p class="warn">Other matching rules · ${esc(overlap.map(v=>v.name).join(', '))}</p>`:''}`
}
function field6(id,v){
 const f=board6;if(!f||!panel.open||!$('#canvas6'))return;
 const {n}=find6(),a=n.action,r=f.r;
 if(id.startsWith('f6E')||id==='f6Answer'){
  if(id==='f6Answer')f.answer=v;else f.test.data[id.slice(3)]=v;
  f.trace=[];f.report='';$('#result6').innerHTML='';graph6();return
 }
 if(id!=='name6'&&!id.startsWith('f6'))return;
 remember6();let refresh=false;
 if(id==='name6')r.name=v;
 const k=id.slice(2),index=+k.match(/\d+$/)?.[0];
 if(k==='Trigger'){r.trigger=v;r.source=v==='record'?studio().pages[0].id:'';refresh=true}
 if(k==='Source')r.source=v;
 if(k==='All')n.all=v==='all';
 if(k.startsWith('Field')){n.where[index]={field:v,op:'is',value:''};refresh=true}
 if(k.startsWith('Op')){n.where[index].op=v;refresh=true}
 if(k.startsWith('Val'))n.where[index].value=v.trim();
 if(k==='Owner')a.owner=+v;
 if(k==='Reviewer')(n.kind==='gate'?n:a).reviewer=+v;
 if(k==='Title')a.title=v;
 if(k==='BD')a.bd=v===''?null:Number(v);
 if(k==='Target'){a.target=v;a.map={};refresh=true}
 if(k.startsWith('Map'))a.map[studio().pages.find(p=>p.id===a.target).columns[index].key]=v;
 if(k==='Label')n.label=v;
 if(refresh)paint6();
 else{
  graph6();const undo=$('[data-do="sc6Undo"]'),redo=$('[data-do="sc6Redo"]');
  if(undo)undo.disabled=false;if(redo)redo.disabled=true
 }
}
function insert6(parent,edge,kind){
 const f=board6,r=f.r,after=parent[edge];
 if(!after||!choices6().includes(kind))throw Error('Select a connector first.');
 const n=node6(kind,{yes:after});
 if(kind==='if')Object.assign(n,{no:end6('No match'),where:[{field:'amount',op:'above',value:'5000'}],all:true});
 else if(kind==='gate')Object.assign(n,{no:end6('Returned'),reviewer:db.lead});
 else if(kind==='task')n.action=newRule().actions[0];
 else if(kind==='row'){
  const page=studio().pages[0],fields=fields4(studio(),r);
  n.action={type:'row',target:page.id,map:Object.fromEntries(page.columns.map(col=>[col.key,!col.calc&&Object.hasOwn(fields,col.key)?col.key:'']))}
 }else n.action={type:kind};
 remember6();parent[edge]=n;
 try{nodes6(r.flow)}catch(e){parent[edge]=after;f.undo.pop();throw e}
 f.id=n.id;f.mode='edit'
}
function save6(active){
 const f=board6,r=structuredClone(f.r),s=studio(),index=s.rules.findIndex(v=>v.id===r.id);
 validate6(db,r);
 if(f.existing!==s.rules[index]?.version)throw Error('This workflow changed. Reopen the latest version.');
 r.enabled=active;r.name=r.name.trim();
 if(index>=0){r.version=f.existing+1;s.rules[index]=r}else s.rules.unshift(r);
 if(proposal5?.rule.id===r.id){prompts5.delete(s.id);proposal5=null}
 note(month(),null,db.actor,'Saved workflow · '+r.name+' · v'+r.version+(active?' · active':' · paused'));
 board6=null;page=7;view4=0;lastReceipt=r.name+(active?' activated.':' saved paused.');
 return finish(active?'Workflow active':'Workflow saved paused')
}
function handle6(a,x){
 if(a==='sc6Start')return open6(template6(db));
 if(a==='sc6Blank')return open6({...newRule(),name:'New workflow',actions:[]});
 if(a==='sc6Load'||a==='sc6Run')return open6(studio().rules.find(v=>v.id===x),a==='sc6Run'?'test':'edit');
 if(a==='sc6Draft'){saveControls();return open6(draft)}
 if(a.startsWith('sc6Review'))return reviewAction6(a,x);
 const f=board6,{n,p,edge}=find6(),r=f.r;
 if(a==='sc6Exit'&&JSON.stringify(r)!==f.initial){f.mode='discard';return paint6()}
 if(a==='sc6Discard'||a==='sc6Exit'){board6=null;panel.close();panel.innerHTML='';return}
 if(a==='sc6Config')f.mode='edit';
 if(a==='sc6Node'){f.id=x;f.mode='edit'}
 if(a==='sc6Activate'){validate6(db,r);f.mode='activate'}
 if(a==='sc6Confirm'||a==='sc6Pause')return save6(a==='sc6Confirm');
 if(a==='sc6Test'||a==='sc6Reset'){if(a==='sc6Reset')f.test=null;startTest6()}
 if(a==='sc6Case'){
  const d=f.test.data;
  d.amount=x==='equal'?'5000.00':'5000.01';
  const period=x==='current'?db.period:nextPeriod(db.period);d.start=period+'-01';d.end=lastDate(period)
 }
 if(a==='sc6Case'||a==='sc6Trace'){
  f.report='';f.trace=[];$('#result6').innerHTML='';
  try{trace6()}catch(err){graph6();throw err}
  paint6();return
 }
 if(a==='sc6Fit'||a==='sc6Zoom'){
  f.zoom=a==='sc6Fit'?0:Math.max(.4,Math.min(1.7,f.scale+Number(x)*.12));graph6();return
 }
 if(a==='sc6Tidy'){remember6();for(const {n} of nodes6(r.flow)){delete n.dx;delete n.dy}f.zoom=0;f.mode='edit'}
 if(a==='sc6Undo'||a==='sc6Redo'){
  const [from,to]=a==='sc6Undo'?[f.undo,f.redo]:[f.redo,f.undo];
  if(from.length){to.push(r);f.r=from.pop();f.test=null;f.trace=[];f.mode='edit'}
 }
 if(a==='sc6More'){remember6();n.where.push({field:'amount',op:'above',value:'5000'})}
 if(a==='sc6Less'){remember6();n.where.splice(+x,1)}
 if(a==='sc6Token'){remember6();n.action.title+=' {'+Object.keys(fields4(studio(),r))[+x]+'}'}
 if(a==='sc6Insert'){[f.id,f.branch]=x.split('|');f.mode='insert'}
 if(a==='sc6Put')insert6(n,f.branch,x);
 if(a==='sc6Add'){
  if(fork6(n)){f.mode='edge';f.pending=x}
  else if(n.kind==='end')insert6(p,edge,x);else insert6(n,'yes',x)
 }
 if(a==='sc6Edge')insert6(n,x,f.pending);
 if(a==='sc6Remove'&&fork6(n))f.mode='remove';
 else if(a==='sc6Remove'||a==='sc6Cut'){remember6();p[edge]=n[x||'yes'];f.id=p.id;f.mode='edit'}
 paint6()
}


let motion6=null,dragStep6='';
function events6(){
 document.addEventListener('input',e=>{if(e.target.closest?.('#canvas6')&&e.target.tagName==='INPUT')try{field6(e.target.id,e.target.value)}catch(err){error(err)}});
 document.addEventListener('change',e=>{if(e.target.closest?.('#canvas6')&&e.target.tagName==='SELECT')try{field6(e.target.id,e.target.value)}catch(err){error(err)}});
 document.addEventListener('dragstart',e=>{
  const source=e.target.closest?.('[data-tool6]');
  if(source){dragStep6=source.dataset.tool6;e.dataTransfer.setData('text/plain',dragStep6);e.dataTransfer.effectAllowed='copy'}
 });
 document.addEventListener('dragover',e=>{if(dragStep6&&e.target.closest?.('[data-drop6]'))e.preventDefault()});
 document.addEventListener('drop',e=>{
  const target=e.target.closest?.('[data-drop6]');
  if(!target||!dragStep6)return;
  e.preventDefault();
  const [parent,edge]=target.dataset.drop6.split('|');
  try{insert6(find6(parent).n,edge,dragStep6);paint6()}catch(err){error(err)}
  dragStep6=''
 });
 document.addEventListener('dragend',()=>{dragStep6=''});
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0||!board6||!e.target.closest?.('#stage6')||e.target.closest('.wire6'))return;
  const el=e.target.closest('[data-card6]'),stage=$('#stage6');
  motion6={el,stage,sx:stage.scrollLeft,sy:stage.scrollTop,x:e.clientX,y:e.clientY,pid:e.pointerId}
 });
 document.addEventListener('pointermove',e=>{
  const m=motion6;
  if(!m||e.pointerId!==m.pid||!board6)return;
  const dx=e.clientX-m.x,dy=e.clientY-m.y;
  if(!m.moved&&Math.hypot(dx,dy)<6)return;
  if(!m.moved){m.moved=true;m.stage.setPointerCapture(e.pointerId)}
  if(m.el)m.el.style.transform=`translate(${dx/board6.scale}px,${dy/board6.scale}px)`;
  else{m.stage.scrollLeft=m.sx-dx;m.stage.scrollTop=m.sy-dy}
 });
 document.addEventListener('pointerup',e=>{
  const m=motion6;motion6=null;
  if(!m?.moved||!m.el||!board6)return;
  const f=board6,{n}=find6(m.el.dataset.card6);
  remember6();
  n.dx=Math.round((n.dx||0)+(e.clientX-m.x)/f.scale);n.dy=Math.round((n.dy||0)+(e.clientY-m.y)/f.scale);
  f.id=n.id;f.mode='edit';paint6()
 });
 document.addEventListener('pointercancel',()=>{motion6=null});
 if(typeof window!=='undefined')window.addEventListener?.('resize',()=>{if(board6&&panel.open&&$('#canvas6'))graph6()})
}
events6();

