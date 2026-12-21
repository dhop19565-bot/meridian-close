'use strict';
const seed=demo();
const sampleSpace={...seed,label:'Demo group',people:[...team],companies:[...entities],lead:4,remind:2,grace:1};
const defaultBook=()=>{const space=structuredClone(sampleSpace);prepareDemo(space);return {active:0,spaces:[space]}};
function nameList(text,min,max){
 const rows=text.split(/\r?\n/).map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);
 if(rows.length<min||rows.length>max||rows.some(s=>s.length>52||! /^[\p{L}\p{N}][\p{L}\p{N} .,&'’()_/-]*$/u.test(s)))throw Error('Enter '+min+' to '+max+' names, one per line, up to 52 characters. Start each name with a letter or number.');
 if(new Set(rows.map(r=>r.toLowerCase())).size!==rows.length)throw Error('Please use a unique name for each entry.');
 return rows
}
function createSpace(label,p,companies,people,blank){
 label=nameList(label,1,1)[0];
 if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(p))throw Error('Choose a starting month from 2000 to 2099.');
 const list=nameList(companies,1,20),members=nameList(people,2,25);
 const month={tasks:[],history:[]};
 if(!blank){
  const base=roll(sampleSpace.months['2026-12'],p).tasks.slice(0,10);
  list.forEach((e,k)=>base.forEach(t=>{
   const owner=t.owner%members.length;
   const rev=t.reviewer%members.length;
   month.tasks.push({...t,id:t.id+k*10,entity:k,owner,reviewer:owner===rev?(owner+1)%members.length:rev,deps:t.deps.map(id=>id+10*k)})
  }))
 }
 note(month,null,0,blank?'Blank close created':'Property checklist created · '+month.tasks.length+' tasks');
 return {label,period:p,actor:0,people:members,companies:list,lead:members.length-1,remind:2,grace:1,months:{[p]:month}}
}
const plusDay=(d,n)=>iso(new Date(Date.parse(d+'T12:00:00Z')+n*86400000));
function shift(d,n){
 for(let j=0;j<Math.abs(n);j++){
  do d=plusDay(d,Math.sign(n));while([0,6].includes(new Date(d+'T12:00:00Z').getUTCDay())||holidays.has(d))
 }
 return d
}
const assignee=t=>t.phase===2?reviewerNow(t):t.owner;
const effort=t=>t.phase===3?0:t.phase===2?t.reviewMins:t.prepMins;
const duration=n=>(n>=60?Math.floor(n/60)+'h ':'')+(n%60||n===0?(n%60)+'m':'');
const sum=(list,fn)=>list.reduce((a,v)=>a+fn(v),0);
function workload(tasks,i){
 const open=tasks.filter(t=>t.phase<3&&assignee(t)===i);
 const prep=open.filter(t=>t.phase<2),reviews=open.filter(t=>t.phase===2);
 const pending=tasks.filter(t=>t.phase<3&&(t.phase<2&&t.reviewer===i||second(t)===i&&assignee(t)!==i));
 const minutes=sum(open,effort),later=sum(pending,t=>t.reviewMins);
 return {i,open,prep,reviews,pending,minutes,later}
}
function alerts(tasks,config,now=today()){
 return tasks.filter(t=>t.phase!==3).map(t=>{
  const overdue=t.due<now,soon=shift(t.due,-config.remind)<=now;
  const escalated=!!t.escalation||overdue&&shift(t.due,config.grace)<=now;
  const reason=escalated?'Escalated':overdue?'Overdue':unexplained(t)?'Variance':t.hold?'Returned':t.phase===2?'Review due':soon?(t.due===now?'Due today':'Due soon'):'';
  return {t,reason,overdue,escalated,to:assignee(t),rank:escalated?0:overdue?1:unexplained(t)?2:t.hold?3:soon?4:5}
 }).filter(r=>r.reason).sort((a,b)=>a.rank-b.rank||a.t.due.localeCompare(b.t.due)||a.t.id-b.t.id)
}
function reassign(m,t,by,to){
 const role=t.phase===2?second(t)!==null&&t.first44?'reviewer2':'reviewer':'owner',others=['owner','reviewer','reviewer2'].filter(k=>k!==role).map(k=>t[k]);
 if(t.phase===3||!team[to]||others.includes(to)||to===t[role])throw Error('Choose another person. The reviewer and preparer must differ.');
 if(role!=='owner')notAgent(to);
 const previous=t[role];
 t[role]=to;
 note(m,t,by,(role==='owner'?'Preparation':'Review')+' reassigned from '+team[previous]+' to '+team[to]);
}
function timesheet(tasks,period,space,now=new Date()){
 const clean=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[;,]/g,m=>'\\'+m);
 const stamp=now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Meridian//Close V2//EN','CALSCALE:GREGORIAN'];
 const compact=s=>s.replaceAll('-','');
 for(const t of tasks.filter(t=>t.phase!==3)){
  const date=compact(t.due);
  lines.push('BEGIN:VEVENT','UID:meridian-'+space+'-'+period+'-'+t.id+'@close.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date,'DTEND;VALUE=DATE:'+compact(plusDay(t.due,1)),
   'SUMMARY:'+clean((t.phase===2?'Review · ':'Prepare · ')+t.name+' · '+entities[t.entity]),
   'DESCRIPTION:'+clean(team[assignee(t)]+' · '+duration(effort(t))+' · '+t.desc),
   'TRANSP:TRANSPARENT','BEGIN:VALARM','TRIGGER:-PT15H','ACTION:DISPLAY','DESCRIPTION:'+clean('Due tomorrow · '+t.name),'END:VALARM','END:VEVENT')
 }
 lines.push('END:VCALENDAR');
 const encoder=new TextEncoder();
 return lines.map(x=>{let out='',len=0;for(const c of x){const n=encoder.encode(c).length;if(len+n>74){out+='\r\n ';len=1}out+=c;len+=n}return out}).join('\r\n')+'\r\n'
}
function workpaperRows(m,p,text){
 const [head,...rows]=parseCsv(text);
 if(!head||head.join('|')!=='Period|Company|Account|Source GBP|Reference'||!rows.length)throw Error('Use the downloaded workpaper template, with at least one completed row.');
 const seen=new Set(),changes=[];
 for(const [index,row] of rows.entries()){
  const [month,company,code,source,proof]=row;
  const t=m.tasks.find(v=>v.code&&String(v.code)===code&&entities[v.entity]===company);
  if(row.length!==5||p!==month||!t||seen.has(t.id))throw Error('Row '+(index+2)+' has a duplicate, incorrect period or unknown company/account.');
  seen.add(t.id);
  if(!source&&!proof)continue;
  if(t.map9||t.link9)throw Error('This account is linked. Update its source in Workpapers.');
  if(t.pp)throw Error('The '+t.code+' workpaper is managed under Prepayments. Leave its two input fields blank.');
  if(!source||!proof||proof.length>1800)throw Error('Row '+(index+2)+' needs both the balance and reference.');
  const amount=pennies(source);
  if(amount!==t.source||proof!==t.proof)changes.push({t,amount,proof})
 }
 return changes
}
function swapEscalation(m,t,who,lead,reason){
 if(t.phase===3)throw Error('Approved tasks have no pending escalation.');
 if(t.escalation){t.escalation=null;note(m,t,who,'Manual escalation cleared');return}
 if(!reason.trim())throw Error('Describe the blocker for the close lead.');
 t.escalation=reason.trim();note(m,t,who,'Escalated to '+team[lead]+' · '+t.escalation)
}
