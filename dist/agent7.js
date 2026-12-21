
'use strict';
const checks7={future:'Cover after month end',missing:'Missing or unclear dates',duplicate:'Repeated supplier and invoice',large:'High-value expense'};
function baseAgent7(w){
 return {id:id4(),name:'Invoice review',version:1,enabled:false,owner:w.actor,company:-1,category:'',min:0,large:1000000,checks:['future','missing','duplicate']}
}
function agents7(w){
 const s=studioFor(w);
 if(!s.agents)s.agents=w.label==='Demo group'?[{...baseAgent7(w),owner:0,enabled:true}]:[];
 return s.agents
}
function validate7(w,a){
 if(!/^[\da-z-]{1,60}$/i.test(a.id)||!a.name?.trim()||a.name.length>60)throw Error('Give this agent a short name.');
 if(!Number.isInteger(a.owner)||!w.people[a.owner]||!Number.isInteger(a.company)||(a.company!==-1&&!w.companies[a.company]))throw Error('Choose an owner and company.');
 if(!a.checks?.length||a.checks.some(k=>!Object.hasOwn(checks7,k)))throw Error('Choose at least one check.');
 if(!Number.isSafeInteger(a.min)||a.min<0||!Number.isSafeInteger(a.large)||a.large<1)throw Error('Check the minimum and high-value amounts.');
 if(typeof a.category!=='string'||typeof a.enabled!=='boolean'||!Number.isInteger(a.version)||a.version<1)throw Error('Invalid agent settings.')
}
const schedule7=(w,ev)=>w.months[ev.period].tasks.find(t=>t.entity===ev.entity&&t.code===1200);
function inspect7(w,a,e){
 const {item:i,data:d}=e;
 if((a.company!==-1&&e.entity!==a.company)||(a.category&&a.category!==d.category)||a.min>i.net)return null;
 const s=studioFor(w),reasons=[],problem=validItem(i);
 const valid=!problem&&d.cover!=='Unclear',future=valid&&i.end>lastDate(e.period);
 const value=future?unexpired(i,lastDate(e.period)):0;
 const related=ppKey(i);
 if(a.checks.includes('duplicate')&&s.incoming.some(v=>v.entity===e.entity&&v.id!==e.id&&ppKey(v.item)===related))reasons.push('duplicate');
 if(a.checks.includes('missing')&&!valid)reasons.push('missing');
 if(a.checks.includes('future')&&value>0)reasons.push('future');
 if(a.checks.includes('large')&&i.net>=a.large)reasons.push('large');
 return {reasons,value,problem}
}
function collect7(w,e,configs=agents7(w)){
 const s=studioFor(w);s.findings??=[];
 let added=0;
 for(const a of configs){
  if(!a.enabled)continue;
  const result=inspect7(w,a,e);
  if(!result?.reasons.length)continue;
  if(s.findings.some(f=>f.agent.id===a.id&&f.uid===e.item.uid))continue;
  s.findings.unshift({id:id4(),uid:e.item.uid,period:e.period,entity:e.entity,agent:structuredClone(a),...result,at:new Date().toISOString()});added++
 }
 return added
}
function detail7(w,f){
 const s=studioFor(w),ev=s.incoming.find(v=>v.item.uid===f.uid);
 if(!ev)throw Error('Source invoice unavailable.');
 const t=schedule7(w,ev),row=t?.pp?.items.find(v=>v.uid===f.uid),key=ppKey(ev.item);
 const duplicates=s.incoming.filter(v=>v.entity===ev.entity&&v.id!==ev.id&&ppKey(v.item)===key);
 const clash=t?.pp?.items.find(v=>v.uid!==f.uid&&ppKey(v)===key);
 const status=f.decision?.action||(row?.status==='accepted'?'Confirmed':row?.status==='excluded'?'Excluded':'Open');
 return {ev,t,row,duplicates,clash,status}
}
function decide7(w,id,action,reason=''){
 const s=studioFor(w),f=s.findings?.find(v=>v.id===id);
 if(!f||f.period!==w.period)throw Error('Choose a finding from the current month.');
 const {ev,t,row,duplicates,clash,status}=detail7(w,f);
 if(status!=='Open')throw Error('This finding has already been handled.');
 const m=w.months[w.period],who=w.actor;
 if(action==='Confirmed'){
  if(!t?.pp||t.phase>=2||who!==t.owner)throw Error('The preparer must open the schedule before confirming.');
  if(!f.reasons.includes('future')||duplicates.length||clash)throw Error('Investigate the invoice before adding it.');
  const i=ev.item;
  if(row&&['net','expense','vendor','invoice','voucher','start','end','posted'].some(k=>i[k]!==row[k]))throw Error('The workpaper has changed. Review the workpaper line directly.');
  const item={...i,status:'accepted',reviewedBy:who};
  ppCheck(t,item,w.period,w);
  if(unexpired(item,lastDate(w.period))!==f.value)throw Error('Amount changed. Verify the calculation.');
  if(row)Object.assign(row,item);else t.pp.items.push(item);
  refreshPP(m,t,w.period,who,'Confirmed via '+f.agent.name+' · '+item.invoice);
  syncLater(w,t,w.period)
 }else{
  if(who!==f.agent.owner)throw Error('Switch to the assigned profile to handle this finding.');
  if(!reason.trim())throw Error('Describe the next step or give a reason.');
  if(action==='Follow-up'){
   if(s.findings.some(v=>v.uid===f.uid&&v.decision?.task))throw Error('A follow-up already exists for this invoice.');
   const reviewer=w.lead===who?(who+1)%w.people.length:w.lead;
   const task={type:'task',owner:who,reviewer,bd:2,title:'Investigate {supplier} · {invoice}'};
   const r={name:f.agent.name,trigger:'expense',actions:[task],where:[],all:true},log={outputs:[]};
   applyPlan6(w,s,m,r,ev,log,actionPlan(w,r,ev));
   f.task=log.outputs[0].id;
   findTask(m,f.task).desc+=' · '+reason.trim().slice(0,500)
  }else if(action!=='Dismissed')throw Error('Unknown finding action.')
 }
 f.decision={action,by:who,reason:reason.trim().slice(0,500),task:f.task,at:new Date().toISOString()};
 note(m,t||null,who,action+' · '+ev.data.title+' · '+f.agent.name+' v'+f.agent.version+' · '+f.decision.reason);
 return f
}

