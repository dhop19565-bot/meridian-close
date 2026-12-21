
'use strict';
const templates8={
 disposal:{name:'Property disposals',icon:'building',desc:'Track completion, sale costs and the estimated gain or loss.',fields:[
 ['Property','text','Riverside Industrial Park'],['Completion date','date','15'],['Sale proceeds','money','1250000.00'],['Carrying amount','money','1050000.00'],['Legal fees','money','14500.00'],['Other selling costs','money','8000.00'],['Gain / loss','money','',[3,-4,-5,-6]],['Outstanding debtors','money','24000.00']
 ],metrics:[7,3,8]},
 capex:{name:'Capital projects',icon:'grid',desc:'Compare budgets, costs to date and outstanding commitments.',fields:[
 ['Project','text','Dock office refurbishment'],['Stage','choice','In progress',['Planned','In progress','Complete']],['Approved budget','money','225000'],['Spent to date','money','142000'],['Open commitments','money','62000'],['Budget remaining','money','',[3,-4,-5]]
 ],metrics:[6,3,4],group:2},
 accrual:{name:'Accrual tracker',icon:'calendar',desc:'Track expected costs and deduct amounts already invoiced.',fields:[
 ['Supplier','text','Oakfield Maintenance'],['Service','text','December cleaning'],['Service end','date','20'],['Expected cost','money','6000'],['Invoiced','money','1400'],['Accrual','money','',[4,-5]]
 ],metrics:[6,4,5]},
 blank:{name:'New app',icon:'plus',desc:'Choose your own fields, totals and review process.',fields:[['Name','text',''],['Amount','money','']],metrics:[2]}
};
const states8={draft:'Draft',submitted:'In review',returned:'Returned',approved:'Approved',saved:'Saved'};
function schema8(w,which){
 const cfg=templates8[which];
 const columns=cfg.fields.map(([name,type,,other])=>({...field4(name,type),required:true,...(type==='choice'?{choices:[...other]}:{})}));
 const key=n=>columns[n-1].key;
 cfg.fields.forEach(([,type,,other],i)=>{
  if(other&&type==='money')columns[i].calc=other.map(num=>({key:key(Math.abs(num)),sign:Math.sign(num)}))
 });
 const metrics=cfg.metrics.map(key),owner=w.actor,reviewer=owner===w.lead?(owner+1)%w.people.length:w.lead;
 return {id:id4(),name:cfg.name,columns,metric:metrics[0],metrics,group:cfg.group?key(cfg.group):'entity',app8:true,revision:1,template:which,review:which!=='blank',owner,reviewer,rows:[]}
}
const fieldName8=(pg,k)=>pg.columns.find(c=>c.key===k)?.name||'Missing field';
const formula8=(pg,c)=>c.calc.map((t,i)=>(t.sign<0?' − ':i?' + ':'')+fieldName8(pg,t.key)).join('');
function checkSchema8(w,pg){
 if(!pg.name?.trim()||pg.name.length>50)throw Error('Choose an app name of up to 50 characters.');
 if(!pg.columns?.length||pg.columns.length>24||pg.columns[0].type!=='text')throw Error('Use a text label first and up to 24 fields.');
 const names=new Set(),keys=new Set(),money=new Set();
 for(const c of pg.columns){
  const name=c.name.trim().toLowerCase();
  if(!name||name.length>48||names.has(name))throw Error('Use unique field names of up to 48 characters.');
  if(!/^[a-z0-9-]{1,60}$/i.test(c.key)||keys.has(c.key)||Object.hasOwn(baseFields,c.key)||!['text','date','money','number','choice'].includes(c.type))throw Error('Check the field definitions.');
  names.add(name);keys.add(c.key);
  if(c.type==='choice'&&(!Array.isArray(c.choices)||!c.choices.length||c.choices.length>30||c.choices.some(x=>!x.trim()||x.length>60)||new Set(c.choices).size!==c.choices.length))throw Error('Give '+c.name+' between 1 and 30 unique choices.');
  if(c.calc){
   if(c.type!=='money'||c.calc.length<2||c.calc.length>20||c.calc.some(t=>!money.has(t.key)||![-1,1].includes(t.sign)))throw Error(c.name+' needs at least two earlier GBP fields. Check any removed inputs.');
  }
  if(c.type==='money')money.add(c.key)
 }
 if(!Array.isArray(pg.metrics)||pg.metrics.length>3||new Set(pg.metrics).size!==pg.metrics.length||pg.metrics.some(k=>!money.has(k))||pg.metric!==(pg.metrics[0]||''))throw Error('Use up to three different GBP totals.');
 if(!['entity','status'].includes(pg.group)&&!pg.columns.some(c=>c.key===pg.group&&c.type==='choice'))throw Error('Select a valid dashboard grouping.');
 if(![pg.owner,pg.reviewer].every(k=>Number.isInteger(k)&&w.people[k])||pg.review&&pg.owner===pg.reviewer)throw Error('Select a preparer and a different reviewer.')
}
function compute8(pg,inputs,partial=false){
 const values={};
 for(const c of pg.columns){
  if(c.calc){
   if(c.calc.some(v=>!values[v.key])){
    if(!partial)throw Error('Complete all inputs to '+c.name+'. Enter zero if there is no cost.');
    values[c.key]='';continue
   }
   const n=c.calc.reduce((v,t)=>v+t.sign*pennies(values[t.key]),0);
   if(!Number.isSafeInteger(n)||Math.abs(n)>9999999999999)throw Error('Calculated amount is outside the supported range.');
   values[c.key]=amount(n)
  }else{
   const v=normal4(c,inputs[c.key]);
   if(!partial&&(c.required||c===pg.columns[0])&&!v)throw Error('Complete '+c.name+'.');
   if(c.type==='choice'&&v&&!c.choices.includes(v))throw Error('Choose a listed value for '+c.name+'.');
   values[c.key]=v
  }
 }
 return values
}
function sample8(pg,p){
 const source=templates8[pg.template]?.fields||[];
 return Object.fromEntries(pg.columns.map((c,i)=>{
  const value=source[i]?.[2]||'';
  return [c.key,c.type==='date'&&value?p+'-'+value:c.type==='choice'?c.choices[0]:value]
 }))
}
function stamp8(w,pg,row,action,reason='',system=false){
 row.at=new Date().toISOString();row.log??=[];
 row.log.unshift({at:row.at,by:system?'Meridian':w.actor,action,reason,revision:pg.revision,status:row.status,values:{...row.values},files:(row.files||[]).map(f=>f.id)});
 for(const t of w.months[row.period].tasks)if(t.link9?.app===pg.id&&t.entity===row.entity)syncLink9(w,t,row.period);
 note(w.months[row.period],null,system?'Meridian':w.actor,pg.name+' · '+row.values[pg.columns[0].key]+' · '+action+(reason?' · '+reason:''))
}
function init8(pg,row){
 if(pg.app8)Object.assign(row,{owner:pg.owner,reviewer:pg.reviewer,review:pg.review,status:pg.review?'draft':'saved',files:[],log:[]});
 return row
}
function editOK8(w,row){
 return !row.review||(row.owner===w.actor&&['draft','returned'].includes(row.status))
}
function store8(w,pg,id,entity,raw,submit,file){
 checkSchema8(w,pg);
 if(!w.companies[entity]||!Number.isInteger(entity))throw Error('Select a valid company.');
 const prior=pg.rows.find(r=>r.id===id);
 if(id&&(!prior||prior.period!==w.period||prior.entity!==entity))throw Error('This record is outside the selected period.');
 const row=prior||init8(pg,{id:id4(),period:w.period,entity});
 if(!editOK8(w,row))throw Error('Only the designated preparer can edit a draft or returned record.');
 const values=compute8(pg,raw,row.review&&!submit);
 if(!values[pg.columns[0].key])throw Error('Enter '+pg.columns[0].name+'.');
 row.values=values;
 if(file)row.files.push(file);
 row.status=row.review?(submit?'submitted':'draft'):'saved';
 if(!prior)pg.rows.unshift(row);
 stamp8(w,pg,row,row.status==='submitted'?'Submitted for review':prior?'Updated':'Created');
 const runs=row.status==='draft'?[]:run4(w,makeRecordEvent(w,pg,row));
 return {row,runs}
}
function decide8(w,pg,row,action,reason=''){
 if(!row||!row.review||row.period!==w.period||!pg.rows.includes(row))throw Error('Choose a reviewable record in this period.');
 reason=reason.trim().slice(0,500);
 if(action==='reopen'){
  if(row.status!=='approved'||w.actor!==row.owner||!reason)throw Error('The preparer must give a reason to reopen this approval.');
  row.status='draft'
 }else{
  if(row.status!=='submitted'||row.reviewer!==w.actor||row.owner===w.actor)throw Error('Only the assigned reviewer can decide a submitted record.');
  if(!['approve','return'].includes(action)||action==='return'&&!reason)throw Error('Give the preparer a reason for returning the record.');
  if(action==='approve'){
   const calc=compute8(pg,row.values);
   if(pg.columns.some(c=>c.calc&&calc[c.key]!==row.values[c.key]))throw Error('The calculation has changed. Return the record to the preparer.')
  }
  row.status=action==='approve'?'approved':'returned'
 }
 stamp8(w,pg,row,{approve:'Approved',return:'Returned for changes',reopen:'Reopened'}[action],reason)
}

