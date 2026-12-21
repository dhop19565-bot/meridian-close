
'use strict';
const autoKinds={expense:'Expense received',difference:'Balance differs',late:'Task overdue',approved:'Task approved',record:'Page record saved'};
const comparisons={is:'equals',numeric:'equals number',not:'does not equal',contains:'contains',above:'is above',atLeast:'is at least',atMost:'is at most',below:'is below',empty:'is empty',filled:'is present'};
const actionNames={task:'Create a close task',alert:'Escalate to close lead',queue:'Queue prepayment review',row:'Add to a page'};
const baseFields={entity:'Entity',period:'Period',title:'Name',amount:'Amount (£)',description:'Description'};
const sourceFields={
 expense:{supplier:'Supplier',invoice:'Invoice',voucher:'Voucher',account:'Expense GL',cover:'Coverage',start:'Service start',end:'Service end',category:'Category'},
 difference:{account:'Account',owner:'Preparer',due:'Deadline'},late:{owner:'Preparer',due:'Deadline'},approved:{owner:'Preparer',due:'Deadline'}
};
const id4=()=>crypto.randomUUID();
const field4=(name,type='text',key=id4())=>({name,type,key});
function studioFor(space){
 if(space.studio)return space.studio;
 const large={id:'large',name:'Large expenses',columns:[field4('Supplier','text','supplier'),field4('Invoice','text','invoice'),field4('Amount','money','amount'),field4('Category','text','category')],metric:'amount',rows:[]};
 const lease={id:'lease',name:'Lease events',columns:[field4('Property','text','property'),field4('Tenant','text','tenant'),field4('Annual rent','money','rent'),field4('Break date','date','break')],metric:'rent',rows:[]};
 const rules=[
  {name:'Check future service periods',trigger:'expense',where:[{field:'cover',op:'is',value:'Future'}],actions:[{type:'queue'}]},
  {name:'Review high-value expenses',trigger:'expense',where:[{field:'amount',op:'atLeast',value:'10000'}],actions:[{type:'row',target:'large',map:{supplier:'supplier',invoice:'invoice',amount:'amount',category:'category'}},{type:'task',title:'Review {supplier} · {invoice}',owner:0,reviewer:1,bd:2}]},
  {name:'Check material lease changes',trigger:'record',source:'lease',where:[{field:'rent',op:'above',value:'50000'}],actions:[{type:'task',title:'Lease review · {property}',owner:0,reviewer:1,bd:2}]},
  {name:'Escalate reconciliation differences',trigger:'difference',where:[{field:'amount',op:'above',value:'500'}],actions:[{type:'alert'}]}
 ];
 return space.studio={id:id4(),rules:rules.map((r,i)=>({...r,id:id4(),version:1,all:true,enabled:space.label==='Demo group'&&i<3})),pages:[large,lease],runs:[],incoming:[],done:[],demo:0}
}
function fields4(s,r){
 const fields={...baseFields,...sourceFields[r.trigger]};
 if(r.trigger==='record')for(const c of s.pages.find(p=>p.id===r.source)?.columns||[])fields[c.key]=c.name;
 return fields
}
function compare4(c,data){
 const actual=String(data[c.field]??'').trim().toLowerCase(),expected=String(c.value??'').trim().toLowerCase();
 switch(c.op){
 case 'is':return actual===expected;
 case 'numeric':return !!actual&&Number(actual)===Number(expected);
 case 'not':return actual!==expected;
 case 'contains':return actual.includes(expected);
 case 'empty':return !actual;
 case 'filled':return !!actual;
 case 'above':return !!actual&&Number(actual)>Number(expected);
 case 'atLeast':return !!actual&&Number(actual)>=Number(expected);
 case 'atMost':return !!actual&&Number(actual)<=Number(expected);
 case 'below':return !!actual&&Number(actual)<Number(expected);
 default:return false
 }
}
function matched4(r,data){
 return !r.where.length||(r.all?r.where.every(c=>compare4(c,data)):r.where.some(c=>compare4(c,data)))
}
function checkRule(space,r){
 if(r.flow)return validate6(space,r);
 const s=studioFor(space),fields=fields4(s,r);
 if(!r.name?.trim()||!autoKinds[r.trigger])throw Error('Name this automation and choose its trigger.');
 if(r.trigger==='record'&&!s.pages.some(p=>p.id===r.source))throw Error('Choose a source page.');
 for(const c of r.where){
  if(!Object.hasOwn(fields,c.field)||!Object.hasOwn(comparisons,c.op))throw Error('Select a valid condition.');
  if(!['empty','filled'].includes(c.op)&&!c.value?.trim())throw Error('Enter a value for each condition.');
  if(['above','below','atLeast','atMost','numeric'].includes(c.op)&&!Number.isFinite(Number(c.value)))throw Error('Enter a number without currency symbols.');
 }
 if(!r.actions.length)throw Error('Add at least one action.');
 for(const a of r.actions){
  if(!Object.hasOwn(actionNames,a.type))throw Error('Unknown action.');
  if(a.type==='queue'&&r.trigger!=='expense')throw Error('Prepayments require an expense source.');
  if(a.type==='alert'&&!['difference','late'].includes(r.trigger))throw Error('Escalate a difference or an overdue task.');
  if(a.type==='task'){
   if(!a.title?.trim()||!space.people[a.owner]||!space.people[a.reviewer]||a.owner===a.reviewer)throw Error('Give the task a name and choose different preparer and reviewer profiles.');
   if(!Number.isInteger(a.bd)||Math.abs(a.bd)>25)throw Error('Use an offset from −25 to 25 business days.');
   for(const [,token] of a.title.matchAll(/\{([^}]+)\}/g))if(!Object.hasOwn(fields,token))throw Error('Unknown merge field. Use a field from the list.');
  }
  if(a.type==='row'){
   const target=s.pages.find(p=>p.id===a.target);
   if(!target||!Object.values(a.map).some(Boolean))throw Error('Choose a page and map at least one field.');
   for(const [k,v] of Object.entries(a.map))if(v&&(!target.columns.some(c=>c.key===k&&!c.calc)||!Object.hasOwn(fields,v)))throw Error('Check page field mappings.');
  }
 }
}
function normal4(field,x){
 const v=String(x??'').trim();
 if(!v)return '';
 if(field.type==='money')return amount(pennies(v));
 if(field.type==='number'&&!Number.isFinite(Number(v)))throw Error(field.name+' must be numeric.');
 if(field.type==='date'&&!dateOK(v))throw Error(field.name+' needs an ISO date.');
 if(v.length>2000)throw Error(field.name+' is too long.');
 return v
}
const expand4=(title,data)=>title.replace(/\{([^}]+)\}/g,(_,k)=>String(data[k]||'')).slice(0,160);
function makeRecordEvent(space,page,row){
 return {type:'record',source:page.id,id:row.id,entity:row.entity,period:row.period,data:{entity:space.companies[row.entity],period:row.period,title:row.values[page.columns[0].key]||page.name,amount:row.values[page.metric]||'',description:page.name,...row.values}}
}
function taskEvent4(space,p,t,type){
 return {id:'task-'+t.id,type,entity:t.entity,period:p,task:t.id,data:{entity:space.companies[t.entity],period:p,title:t.name,description:t.desc,account:String(t.code||''),owner:space.people[t.owner],due:t.due,amount:gap(t)==null?'':amount(Math.abs(unexplained(t)))}}
}
function expenseEvent4(space,e,p,item,id,origin){
 const cover=!item.start||!item.end?'Unclear':item.end>lastDate(p)?'Future':'Current';
 return {id,type:'expense',origin,entity:e,period:p,item,data:{entity:space.companies[e],period:p,title:item.vendor+' · '+item.invoice,description:item.description||item.text,amount:amount(item.net),invoice:item.invoice,voucher:item.voucher,supplier:item.vendor,account:item.expense,cover,start:item.start,end:item.end,category:item.category||classify4(space,item.description||item.text||'')}}
}
function actionPlan(space,r,event){
 const s=studioFor(space),m=space.months[event.period],e=event.entity;
 checkRule(space,r);
 if(!m||!space.companies[e])throw Error('Company or close period is missing.');
 return r.actions.map(a=>{
  if(a.type==='task'){
   const name=expand4(a.title,event.data);
   if(!name.trim())throw Error('Task title is empty.');
   return {...a,name,summary:name+' · '+space.people[a.owner]+' · '+deadline(event.period,a.bd)}
  }
  if(a.type==='row'){
   const page=s.pages.find(v=>v.id===a.target),values={};
   for(const col of page.columns)if(!col.calc)values[col.key]=normal4(col,event.data[a.map[col.key]]);
   if(page.app8){
    if(!values[page.columns[0].key])throw Error('Map the record name for '+page.name+'.');
    Object.assign(values,compute8(page,values,page.review))
   }
   if(!Object.values(values).some(Boolean))throw Error('All mapped fields are blank.');
   return {...a,values,summary:page.name+' · '+Object.values(values).filter(Boolean).join(' / ').slice(0,180)}
  }
  if(a.type==='queue'){
   const t=ppFor(space,m,e);
   if(!t?.pp)throw Error('Start the prepayments schedule for '+space.companies[e]+' first.');
   return {...a,task:t.id,summary:'Send '+event.data.title+' to prepayments for review'}
  }
  if(!findTask(m,event.task))throw Error('Choose an existing task to test escalation.');
  return {...a,summary:'Escalate '+event.data.title+' to '+space.people[space.lead]}
 })
}
function applyPlan6(space,s,m,rule,event,log,plan){
   for(const a of plan){
    if(a.type==='task'){
     const task={id:Math.max(0,...m.tasks.map(t=>t.id))+1,autoGenerated:true,name:a.name,entity:event.entity,owner:a.owner,reviewer:a.reviewer,bd:a.bd,due:deadline(event.period,a.bd),desc:rule.name+' · '+event.data.title+' · '+(event.data.description||'').slice(0,500),phase:0,hold:false,auto:false,proof:'',gl:null,source:null,code:0,deps:[],prepMins:30,reviewMins:15};
     m.tasks.push(task);note(m,task,'Meridian','Created by '+rule.name);log.outputs.push({type:'task',id:task.id,text:a.summary});
    }else if(a.type==='row'){
     const page=s.pages.find(v=>v.id===a.target);
     const entry=init8(page,{id:id4(),entity:event.entity,period:event.period,values:a.values,via:rule.name,at:log.at});
     page.rows.unshift(entry);
     if(page.app8)stamp8(space,page,entry,'Created by '+rule.name,'',true);
     log.outputs.push({type:'row',id:page.id,text:a.summary});
    }else if(a.type==='queue'){
     const t=findTask(m,a.task);
     const prior=t.pp.items.find(v=>v.uid===event.item.uid||ppKey(v)===ppKey(event.item)&&event.item.invoice&&event.item.vendor);
     if(!prior){
      t.pp.items.push({...event.item,status:'pending'});
      refreshPP(m,t,event.period,'Meridian',rule.name+' · '+event.data.title)
     }
     log.outputs.push({type:'queue',id:t.id,text:prior?'Already in review or scheduled · check existing invoice':a.summary})
    }else{
     const t=findTask(m,event.task);
     if(!t.escalation)t.escalation=rule.name;
     note(m,t,'Meridian',a.summary);log.outputs.push({type:'task',id:t.id,text:a.summary})
    }
   }
}
function run4(space,event,only=null){
 const s=studioFor(space),m=space.months[event.period],results=[];
 if(!m||locked(space,event.period))return results;
 for(const rule of s.rules){
  if(!rule.enabled||rule.trigger!==event.type||(only&&rule.id!==only)||(rule.trigger==='record'&&rule.source!==event.source))continue;
  const key=JSON.stringify([rule.id,event.period,event.entity,event.type,event.id]);
  if(s.done.includes(key)||!matched4(rule,event.data))continue;
  const log={id:id4(),key,ref:event.id,name:rule.name,rule:rule.id,version:rule.version,at:new Date().toISOString(),period:event.period,entity:event.entity,trigger:event.type,title:event.data.title,outputs:[]};
  try{
   let plan;
   if(rule.flow){
    validate6(space,rule);
    const route=path6(rule,event);
    log.trace=route.trace;
    if(!route.actions.length){
     if(event.type!=='expense')continue;
     log.status='Stopped'
    }else{
     plan=actionPlan(space,flat6(rule,route.actions),event);
     if(route.gate){
      const j=journal6(space,event,route.gate.reviewer);
      if(s.runs.some(v=>v.journal&&v.entity===event.entity&&v.period===event.period&&v.journal.uid===j.uid))throw Error('This expense already has a journal review.');
      const existing=findTask(m,j.task).pp.items.find(item=>ppKey(item)===ppKey(event.item));
      if(existing&&existing.uid!==j.uid)throw Error('A different workpaper line already uses this supplier and invoice.');
      log.journal=j;log.waiting={gate:structuredClone(route.gate),source:rule.source};
     }
    }
   }else plan=actionPlan(space,rule,event);
   if(plan)applyPlan6(space,s,m,rule,event,log,plan);
   s.done.push(key);log.status=log.status||(log.waiting?'In review':'Completed')
  }catch(error){log.status='Needs attention';log.message=error.message}
  const previous=s.runs.find(x=>x.key===key);
  if(previous&&previous.status===log.status&&previous.message===log.message)continue;
  if(previous)previous.superseded=true;
  s.runs.unshift(log);results.push(log)
 }
 return results
}
function sweep4(space,p,now=today()){
 const s=studioFor(space),m=space.months[p],results=[];
 if(!m||locked(space,p))return results;
 for(const task of [...m.tasks]){
  if(task.autoGenerated)continue;
  const types=task.phase===3?['approved']:[...(unexplained(task)?['difference']:[]),...(task.due<now?['late']:[])];
  for(const type of types)if(s.rules.some(r=>r.enabled&&r.trigger===type))results.push(...run4(space,taskEvent4(space,p,task,type)))
 }
 return results
}
function acceptExpense(space,event){
 const s=studioFor(space);
 if(!space.months[event.period]||!space.companies[event.entity])throw Error('No matching company or period.');
 const prior=s.incoming.find(v=>v.entity===event.entity&&v.id===event.id);
 if(prior){
  if(conflict4(prior,event))throw Error('A posted line ID has changed. Check the original expense before importing it again.');
  return false
 }
 if(locked(space,event.period))throw Error(event.period+' is locked.');
 s.incoming.unshift(event);
 run4(space,event);collect7(space,event);return true
}
function fromLine(space,fields,origin,ai){
 const [company,period,invoiceline,supplier,invoice,voucher,account,raw,description]=fields.map(v=>String(v??'').trim());
 const idx=space.companies.indexOf(company);
 if(idx<0||!space.months[period]||!invoiceline||!supplier||!invoice||!voucher||!account||description.length>2000)throw Error('Check company, period, line ID, supplier, invoice, voucher, account and description.');
 const net=pennies(raw);if(net<=0)throw Error('Only positive GBP expenses are supported.');
 const item=scanText(description,period);
 Object.assign(item,{description,vendor:supplier,invoice,voucher,expense:account,posted:period,net,text:[supplier,invoice,voucher,account,raw,description].join('\n')});
 if(ai){
  item.category=ai.category;item.ai=ai;
  if(ai.start&&ai.end&&(!item.start||ai.start===item.start&&ai.end===item.end)){
   item.start=ai.start;item.end=ai.end;item.context='AI evidence · '+ai.evidence
  }else if(ai.start&&item.start){item.start='';item.end='';item.context='Date suggestions disagree. Review the posting.'}
 }
 return expenseEvent4(space,idx,period,item,invoiceline,origin)
}
const columns4=['Company','Period','Line ID','Supplier','Invoice','Voucher','Account','Net GBP','Description'];
function demoLine(space,e,p){
 return [space.companies[e],p,'sample-448-'+p,'Hawthorn Insurance','HI-448-'+p,'AP-448','5300','12000.00','Insurance cover from '+nextPeriod(p)+'-01 to '+lastDate(nextPeriod(nextPeriod(p)))]
}


function labels4(s){
 return s.labels||[{name:'Insurance',keys:['insurance','policy premium']},{name:'Rent',keys:['rent','lease']},{name:'Software',keys:['licence','license','software']},{name:'Services',keys:['maintenance','support']}]
}
function classify4(space,description){
 const matches=labels4(studioFor(space)).filter(label=>label.keys.some(k=>description.toLowerCase().includes(k.toLowerCase())));
 return matches.length===1?matches[0].name:matches.length?'Unclear':'Unclassified'
}
function parseLabels4(text){
 const labels=text.trim().split(/\r?\n/).map(line=>{
  const [name,...list]=line.split('=');
  const keys=list.join('=').split(',').map(k=>k.trim()).filter(Boolean);
  if(!name?.trim()||name.length>42||!keys.length||keys.some(k=>k.length>65))throw Error('Use one category per line with at least one keyword after =.');
  return {name:name.trim(),keys}
 });
 if(labels.length>16||new Set([...labels.map(l=>l.name.toLowerCase()),'other','unclear','unclassified']).size!==labels.length+3)throw Error('Use up to 16 unique categories. Other, Unclear and Unclassified are reserved.');
 return labels
}
function conflict4(a,b){
 return a.period!==b.period||a.item.text!==b.item.text
}
function exportSetup4(space){
 const s=studioFor(space);
 return {format:'meridian-studio-v8',label:space.label,period:space.period,lead:space.lead,people:space.people,companies:space.companies,
  studio:{id:s.id,agents:agents7(space),labels:labels4(s),pages:s.pages.map(({rows,...page})=>page),rules:s.rules}}
}

