
'use strict';
const fork6=n=>n.kind==='if'||n.kind==='gate';
const node6=(kind,attrs={})=>({id:id4(),kind,...attrs});
const end6=(label='Finish')=>node6('end',{label});
function flowFrom6(rule){
 if(rule.flow)return structuredClone(rule);
 let next=end6();
 for(const a of [...rule.actions].reverse())next=node6(a.type,{action:structuredClone(a),yes:next});
 if(rule.where.length)next=node6('if',{where:structuredClone(rule.where),all:rule.all,yes:next,no:end6('No match')});
 return {...structuredClone(rule),actions:[],where:[],all:true,flow:node6('trigger',{yes:next})}
}
function template6(w){
 const r={id:id4(),version:1,name:'Insurance prepayment review',enabled:false,source:'',trigger:'expense',where:[],actions:[],all:true};
 const m=w.months[w.period],t=m.tasks.find(t=>t.code===1200&&t.pp);
 const owner=t?.owner??0,reviewer=owner===w.lead?(owner+1)%w.people.length:w.lead;
 const rejected=node6('task',{action:{type:'task',title:'Resolve returned journal · {supplier} · {invoice}',owner,reviewer,bd:2},yes:end6('Follow-up assigned')});
 const gate=node6('gate',{reviewer,yes:end6('Draft approved'),no:rejected});
 const queue=node6('queue',{action:{type:'queue'},yes:gate});
 const amount=node6('if',{all:true,where:[{field:'amount',op:'above',value:'5000'}],yes:queue,no:end6('Below threshold or equal')});
 const scope=node6('if',{all:true,where:[{field:'entity',op:'is',value:w.companies[t?.entity??0]},{field:'category',op:'is',value:'Insurance'},{field:'cover',op:'is',value:'Future'}],yes:amount,no:end6('Outside scope')});
 return {...r,flow:node6('trigger',{yes:scope})}
}
function nodes6(root){
 const result=[];
 function visit(n,p=null,edge='',level=0){
  if(!n||level>28||result.length>=64||!/^[-a-zA-Z0-9]{1,60}$/.test(n.id)||result.some(v=>v.n.id===n.id))throw Error('Use a connected tree with unique steps, up to 64 nodes and 28 levels.');
  result.push({n,p,edge,level});
  if(n.kind!=='end')visit(n.yes,n,'yes',level+1);
  if(fork6(n))visit(n.no,n,'no',level+1)
 }
 visit(root);return result
}
function flat6(r,actions,where=[]){
 return {name:r.name,trigger:r.trigger,source:r.source,all:true,where,actions}
}
function validate6(w,r){
 if(!Object.hasOwn(autoKinds,r.trigger)||r.flow.kind!=='trigger'||r.where.length||r.actions.length)throw Error('Choose a valid workflow trigger.');
 const all=nodes6(r.flow);
 let count=0;
 for(const {n,p} of all){
  if((n.kind==='trigger')!==!p||(!fork6(n)&&n.no)||(n.kind==='end'&&n.yes))throw Error('Invalid branch connection.');
  if(n.kind==='trigger')continue;
  if(n.kind==='end'){
   if(!n.label?.trim())throw Error('Name each ending.');
   continue
  }
  if(n.kind==='if'){
   if(!n.where?.length||typeof n.all!=='boolean')throw Error('Each decision needs at least one condition.');
   checkRule(w,flat6(r,[{type:'task',owner:0,reviewer:1,bd:0,title:'Check'}],n.where));
   continue
  }
  if(n.kind==='gate'){
   if(r.trigger!=='expense'||!Number.isInteger(n.reviewer)||!w.people[n.reviewer])throw Error('Choose a journal reviewer on an expense workflow.');
   let parent=p,queued=false;
   while(parent){
    if(parent.kind==='gate')throw Error('Use only one journal decision along a path.');
    if(parent.kind==='queue')queued=true;
    parent=all.find(v=>v.n===parent).p
   }
   if(!queued)throw Error('Insert a prepayments review before the journal decision.');
   continue
  }
  if(!Object.hasOwn(actionNames,n.kind)||n.kind!==n.action?.type)throw Error('Select a supported step.');
  checkRule(w,flat6(r,[n.action]));count++
 }
 if(!count)throw Error('Add at least one action to the canvas.')
}
function path6(r,event,start=r.flow,answer=''){
 let n=start,gate=null;
 const trace=[],actions=[];
 while(n){
  let next='yes',detail='',label='';
  if(n.kind==='if'){
   const hit=matched4(n,event.data);
   next=hit?'yes':'no';label=hit?'Yes':'No';
   detail=n.where.map(c=>`${c.field} ${comparisons[c.op]} ${c.value} · ${event.data[c.field]||'blank'}`).join(n.all?' AND ':' OR ')
  }else if(n.kind==='gate'){
   detail='Journal decision';
   if(!answer){gate=n;label='Waiting'}
   else{next=answer==='approve'?'yes':'no';label=next==='yes'?'Approved':'Returned'}
  }else if(n.kind==='trigger')detail=autoKinds[r.trigger];
  else if(n.kind==='end')detail=n.label;
  else{actions.push(n.action);detail=actionNames[n.kind]}
  trace.push({id:n.id,detail,label,edge:gate||n.kind==='end'?'':next});
  if(gate||n.kind==='end')break;
  n=n[next]
 }
 return {trace,actions,gate}
}
function journal6(w,ev,reviewer){
 const {item,entity,period}=ev;
 const t=w.months[period].tasks.find(v=>v.code===1200&&v.entity===entity);
 if(!t?.pp)throw Error('Start the prepayments schedule first.');
 if(t.owner===reviewer)throw Error('The workpaper preparer and journal reviewer must be different.');
 const problem=validItem(item);
 if(problem)throw Error(problem);
 const value=unexpired(item,lastDate(period));
 if(!value||item.posted!==period)throw Error('A draft requires unexpired service in this posting month.');
 return {reviewer,owner:t.owner,task:t.id,value,debit:'1200',credit:item.expense,vendor:item.vendor,invoice:item.invoice,voucher:item.voucher,start:item.start,end:item.end,net:item.net,uid:item.uid}
}
function evidence6(w,log){
 const j=log.journal,t=findTask(w.months[log.period],j.task);
 const item=t?.pp?.items.find(v=>v.uid===j.uid);
 if(!item||item.status!=='accepted')return 'Confirm the matching invoice in the prepayments schedule first.';
 if(t.owner===j.reviewer||item.reviewedBy===j.reviewer)return 'The journal reviewer must be independent of the workpaper preparer.';
 if(item.posted!==log.period||item.expense!==j.credit||['net','start','end','vendor','invoice','voucher'].some(k=>item[k]!==j[k]))return 'Workpaper details differ from this draft. Return it for investigation.';
 return ''
}
function decide6(w,id,approved,reason){
 const s=studioFor(w),log=s.runs.find(v=>v.id===id);
 if(!log?.waiting||log.period!==w.period||log.journal.reviewer!==w.actor)throw Error('Only the assigned reviewer can decide an open draft in the current period.');
 if(typeof approved!=='boolean'||(!approved&&!reason?.trim()))throw Error('Explain why this journal needs changing.');
 const evidence=evidence6(w,log);
 if(approved&&evidence)throw Error(evidence);
 const event=s.incoming.find(e=>e.entity===log.entity&&e.period===log.period&&e.id===log.ref);
 if(!event)throw Error('The original posted expense is missing.');
 const {gate,source}=log.waiting,rule={name:log.name,trigger:'expense',source};
 const route=path6(rule,event,gate,approved?'approve':'return');
 const plan=route.actions.length?actionPlan(w,flat6(rule,route.actions),event):[];
 const m=w.months[log.period],decision=approved?'Approved':'Returned';
 applyPlan6(w,s,m,rule,event,log,plan);
 log.trace.splice(-1,1,...route.trace);
 delete log.waiting;
 log.decision={by:w.actor,at:new Date().toISOString(),result:decision,reason:String(reason||'').trim().slice(0,500)};
 log.status=decision;
 note(m,findTask(m,log.journal.task),w.actor,decision+' draft · '+log.journal.invoice+' · '+log.name+' · '+log.decision.reason)
}

