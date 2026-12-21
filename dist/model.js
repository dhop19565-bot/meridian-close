'use strict';
let entities=['Ancoats Estates','Calder Industrial','Whitworth Park'];
let team=['Darcy Hopkinson','Maya Patel','Oliver Reed','Sofia Chen','James Lewis'];
const states=['Not started','In progress','In review','Approved','Blocked','Variance'];
const codes={1000:'Bank',1100:'Trade receivables',1200:'Prepayments',2100:'Accruals',2500:'Borrowings',4000:'Rental income'};
const iso=d=>d.toISOString().slice(0,10);
const londonDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'});
const today=()=>londonDate.format(new Date());
const nextPeriod=p=>iso(new Date(Date.UTC(+p.slice(0,4),+p.slice(5),1))).slice(0,7);
const holidays=new Set(('2026-12-25 2026-12-28 2027-01-01 2027-03-26 2027-03-29 2027-05-03 2027-05-31 2027-08-30 2027-12-27 2027-12-28 2028-01-03 2028-04-14 2028-04-17 2028-05-01 2028-05-29 2028-08-28 2028-12-25 2028-12-26 2029-01-01 2029-03-30 2029-04-02 2029-05-07 2029-05-28 2029-08-27 2029-12-25 2029-12-26').split(' '));
function deadline(p,n){
 const d=new Date(nextPeriod(p)+'-01T00:00Z');
 const move=k=>d.setUTCDate(d.getUTCDate()+k);
 const off=()=>[0,6].includes(d.getUTCDay())||holidays.has(iso(d));
 do move(-1);while(off());
 for(let k=0;k<Math.abs(n);k++){do move(Math.sign(n));while(off())}
 return iso(d)
}
function pennies(v){
 const s=String(v).trim();
 if(!/^[+-]?\d{1,11}(\.\d{1,2})?$/.test(s))throw Error('Use signed GBP with up to two decimal places, e.g. -2500.75.');
 const [p,f='']=s.replace(/^[-+]/,'').split('.');
 return (s.startsWith('-')?-1:1)*(Number(p)*100+Number(f.padEnd(2,'0')))
}
const amount=n=>n==null?'':(n/100).toFixed(2);
const gbp=n=>n==null?'—':(n/100).toLocaleString('en-GB',{style:'currency',currency:'GBP'});
const gap=t=>t.code&&t.gl!=null&&t.source!=null?t.gl-t.source:null;
// Open reconciling items (support26.js) carry signed amounts. A difference is explained when they add up to it exactly.
const openItems=t=>(t.items26||[]).filter(r=>!r.closed);
const residual=t=>gap(t)==null?null:openItems(t).reduce((n,r)=>n-r.v,gap(t));
// The close lead can accept small differences on a reconciliation, up to limit45 pennies. What is accepted is always shown and logged.
const unexplained=t=>{const r=residual(t);return r!==null&&Math.abs(r)<=(t.limit45||0)?0:r};
const accepted45=t=>unexplained(t)===0?residual(t):0;
function setLimit45(w,p,ids,limit,who){
 if(who!==w.lead)throw Error('Only the close lead can change what is accepted.');
 if(!Number.isSafeInteger(limit)||limit<0||limit>1e8)throw Error('Use an amount from £0 to £1,000,000.');
 const m=w.months[p];let n=0;
 for(const t of m.tasks)if(ids.includes(t.id)&&t.code&&t.phase<2&&(t.limit45||0)!==limit){t.limit45=limit;note(m,t,who,limit?'Differences up to '+gbp(limit)+' accepted':'Differences no longer accepted');n++}
 if(n)automate(m);return n
}
const explained=t=>unexplained(t)===0&&openItems(t).length>0;
const findTask=(m,id)=>m.tasks.find(t=>t.id===id);
const waiting=(m,t)=>t.deps.map(id=>findTask(m,id)).filter(d=>d.phase!==3);
function taskStatus(m,t){return waiting(m,t).length?4:unexplained(t)?5:t.phase}
function note(m,t,by,msg,at=new Date().toISOString()){m.history.unshift({id:t?.id||0,who:by,msg,at})}
// Optional second reviewer: the first review is recorded in t.first44 while the task stays in review, then the second reviewer approves.
const second=t=>Number.isInteger(t.reviewer2)?t.reviewer2:null;
const reviewerNow=t=>second(t)!==null&&t.first44?t.reviewer2:t.reviewer;
const reviewerNames=(t,people=team)=>people[t.reviewer]+(second(t)===null?'':', then '+people[t.reviewer2]);
const rolesClash=(owner,reviewer,reviewer2)=>owner===reviewer||reviewer2!=null&&[owner,reviewer].includes(reviewer2);
// Journals and suggested adjustments use the same two fields. From secondFrom47 pennies upwards a second reviewer is required.
const needsSecond=(w,value)=>w.secondFrom47>0&&Math.abs(value)>=w.secondFrom47;
function setSecond47(w,limit,who){
 if(who!==w.lead)throw Error('Only the close lead can change when a second reviewer is needed.');
 if(!Number.isSafeInteger(limit)||limit<0||limit>1e13)throw Error('Enter an amount in pounds, or 0 to turn this off.');
 w.secondFrom47=limit||undefined;note(w.months[w.period],null,who,limit?'Journals and adjustments of '+gbp(limit)+' or more now need a second reviewer':'A second reviewer is no longer required by amount')
}
// Records the first of two reviews. Returns false when the decision is the final one.
function firstReview47(w,r,value,who){
 if(who!==reviewerNow(r)||rolesClash(r.owner,r.reviewer,second(r)))throw Error('Use the assigned independent reviewer.');
 if(second(r)===null){if(needsSecond(w,value))throw Error('This needs a second reviewer. Return it so one can be added.');return false}
 if(r.first44)return false;
 r.first44={by:who,at:new Date().toISOString()};return true
}
function invalidate(m,t,reason,force=false){
 if(force||t.phase>=2){
  t.phase=1;t.first44=null;
  note(m,t,'Meridian','Reopened · '+reason)
 }
 for(let child of m.tasks.filter(c=>c.deps.includes(t.id)&&c.phase>=2))invalidate(m,child,'Dependency changed · '+t.name)
}
function automate(m){
 for(const t of m.tasks){
  if(!t.items26?.some(r=>!r.closed)&&!t.pending9&&!ppPending(t)&&t.auto&&t.code&&t.phase<2&&!t.hold&&unexplained(t)===0&&t.proof.trim()&&waiting(m,t).length===0){
   t.phase=2;t.first44=null;note(m,t,'Meridian','Submitted automatically · '+(accepted45(t)?gbp(accepted45(t))+' difference accepted, within the '+gbp(t.limit45)+' limit':'balances agree at '+gbp(t.gl)))
  }
 }
}
function saveEvidence(m,t,who,gl,source,proof,imported=false){
 if(!imported&&who!==t.owner)throw Error('Only the assigned preparer can change evidence.');
 if((t.link9||t.map9)&&(source!==t.source||proof!==t.proof))throw Error('Update or disconnect the link in Workpapers first.');
 if(t.pp&&(source!==t.source||proof!==t.proof))throw Error('Use the prepayments schedule to change this amount.');
 if(t.activeFile&&(source!==t.source||proof!==t.proof))t.activeFile=null;
 const diff=[];
 if(t.code&&gl!==t.gl)diff.push('GL '+gbp(t.gl)+' → '+gbp(gl));
 if(t.code&&source!==t.source)diff.push('Support '+gbp(t.source)+' → '+gbp(source));
 if(proof!==t.proof)diff.push('Evidence '+(proof||'removed'));
 if(!diff.length)return;
 if(t.phase>=2)invalidate(m,t,'Evidence changed');
 if(gl!==t.gl)delete t.glSync12;
 Object.assign(t,{gl,source,proof});
 if(!imported){t.hold=false;if(t.phase===0)t.phase=1}
 note(m,t,who,diff.join(' · '));automate(m)
}
// Review notes on a task. Raised by anyone on the team, answered in a thread, cleared by the raiser or the task's reviewer.
// Nothing is edited or deleted, and an open note stops approval.
const openPoints=t=>(t.points38||[]).filter(p=>!p.closed);
const mayClose=(t,p,who)=>who===p.by||who===t.reviewer||who===second(t);
function pointText(v){const text=String(v??'').trim();if(!text||text.length>1800)throw Error('Write the note first, in up to 1,800 characters.');return text}
function openPoint(t,uid){
 if(t.phase===3)throw Error('This task is approved. Reopen it first.');
 const p=openPoints(t).find(p=>p.uid===uid);
 if(!p)throw Error('This note is already cleared.');
 return p
}
function raisePoint(m,t,who,to,text){
 text=pointText(text);
 if(t.phase===3)throw Error('This task is approved. The preparer needs to reopen it first.');
 if(!team[to]||to===who)throw Error('Choose who needs to answer.');
 (t.points38??=[]).push({uid:crypto.randomUUID(),text,by:who,to,at:new Date().toISOString(),replies:[],closed:null});
 note(m,t,who,'Review note for '+team[to]+' · '+text)
}
function replyPoint(m,t,who,uid,text){
 text=pointText(text);openPoint(t,uid).replies.push({by:who,at:new Date().toISOString(),text});note(m,t,who,'Replied to a review note · '+text)
}
function closePoint(m,t,who,uid){
 const p=openPoint(t,uid);
 if(!mayClose(t,p,who))throw Error('Only the person who raised this note, or the reviewer, can clear it.');
 p.closed={by:who,at:new Date().toISOString()};note(m,t,who,'Cleared a review note · '+p.text);automate(m)
}
// Month lock. Months are locked in order by the close lead and unlocked latest first, so a locked month never rests on an open one.
const locked=(w,p)=>!!w.months[p]?.lock38;
// Everything that belongs to one month. Two seals differ if anything in it changed. The lock itself is left out.
function monthSeal(w,p){
 const {lock38,lockLog38,...m}=w.months[p],of=(list,k='p')=>(list||[]).filter(r=>r[k]===p),pick=(o,test)=>Object.entries(o||{}).filter(([k])=>test(k)).sort(([a],[b])=>a<b?-1:1);
 return JSON.stringify([m,of(w.adjust16),of(w.journals36),of(w.bank31),of(w.match41),of(w.requests42),of(w.fx46),of(w.tb48),of(w.elim48),w.rates46?.[p]??null,of(w.studio?.runs,'period'),(w.studio?.pages||[]).map(g=>of(g.rows,'period')).filter(r=>r.length),
  pick(w.gl10?.data,k=>k.endsWith('/'+p)).map(([k,g])=>[k,g.store?{...g,rows:0}:g]),pick(w.gl10?.notes,k=>k.startsWith('["'+p+'"'))])
}
function lockProblems(w,p){
 const m=w.months[p],count=(n,one,many)=>n?[n+' '+(n===1?one:many)]:[],of=(list,states)=>(list||[]).filter(r=>r.p===p&&states.includes(r.status)).length;
 return [...(m.tasks.length?[]:['This month has no tasks']),...count(m.tasks.filter(t=>t.phase!==3).length,'task is not approved','tasks are not approved'),
  ...count(of(w.adjust16,['submitted']),'suggested adjustment is waiting for review','suggested adjustments are waiting for review'),
  ...count(of(w.journals36,['draft','submitted','returned']),'journal is not approved','journals are not approved'),
  ...count(of(w.requests42,['draft','submitted','returned']),'information request is still open','information requests are still open'),
  ...Object.keys(w.months).filter(k=>k<p&&!w.months[k].lock38).sort().map(k=>k+' needs to be locked first')]
}
function setLock(w,p,who){
 if(who!==w.lead)throw Error('Only the close lead can lock a month.');
 if(locked(w,p))throw Error('This month is already locked.');
 const left=lockProblems(w,p);if(left.length)throw Error(left[0]+'.');
 const m=w.months[p],at=new Date().toISOString();
 m.lock38={by:who,at};(m.lockLog38??=[]).push({action:'Locked',by:who,at,reason:''})
}
function unlockMonth(w,p,who,reason){
 reason=String(reason??'').trim();
 if(who!==w.lead)throw Error('Only the close lead can unlock a month.');
 if(!locked(w,p))throw Error('This month is not locked.');
 if(!reason)throw Error('Give a reason for unlocking.');
 const later=Object.keys(w.months).filter(k=>k>p&&locked(w,k)).sort().at(-1);if(later)throw Error('Unlock '+later+' first.');
 const m=w.months[p];m.lock38=null;m.lockLog38.push({action:'Unlocked',by:who,at:new Date().toISOString(),reason})
}
// Control tests (dist/controls43.js). The seed makes the random sample repeatable, so the worker can check nobody chose the items.
function sample43(population,size,seed){
 let s=seed>>>0;const next=()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
 const at=population.map((_,i)=>i);for(let i=0;i<size;i++){const j=i+Math.floor(next()*(at.length-i));[at[i],at[j]]=[at[j],at[i]]}
 return at.slice(0,size).sort((a,b)=>a-b).map(i=>population[i])
}
function testFault43(r){
 const keys=l=>JSON.stringify(l.map(x=>x.key));
 if([r.owner,r.reviewer].includes(r.controlOwner))return ['self-approval','the control owner cannot test or review their own control.'];
 if(!Array.isArray(r.population)||!Array.isArray(r.sample)||!Number.isInteger(r.size)||r.size<1||r.size>r.population.length||keys(sample43(r.population,r.size,r.seed))!==keys(r.sample))return ['sample-changed','the sample is not the one its seed draws.'];
 if(!['submitted','approved'].includes(r.status))return null;
 const marks=r.sample.flatMap(s=>r.steps.map((_,j)=>s.results[j]?.v)),fails=marks.filter(v=>v==='fail').length;
 if(marks.some(v=>!['pass','fail','na'].includes(v)))return ['incomplete','every check needs a result.'];
 if(r.sample.some(s=>s.results.some(x=>x.v==='fail')&&!s.note?.trim()))return ['incomplete','add a note to each item with a fail.'];
 if(!['effective','exceptions','deficiency','significant','material'].includes(r.conclusion)||!r.summary?.trim())return ['incomplete','choose a conclusion and write a summary.'];
 if(r.conclusion==='effective'&&fails)return ['conclusion','the test has a fail, so it cannot conclude effective without exceptions.'];
 return null
}
const itemNote=t=>(explained(t)?' · '+gbp(gap(t)-accepted45(t))+' difference explained by '+openItems(t).length+' open item'+(openItems(t).length>1?'s':''):'')+(accepted45(t)?' · '+gbp(accepted45(t))+' difference accepted, within the '+gbp(t.limit45)+' limit':'');
function act(m,t,who,action,reason=''){
 if(t.pending9&&['approve','submit'].includes(action))throw Error('Resolve all linked app records before sign-off.');
 if(ppPending(t)&&['approve','submit'].includes(action))throw Error('Review all scanned invoices before sign-off.');
 const review=['approve','return'].includes(action);
 if(who!==(review?reviewerNow(t):t.owner)||rolesClash(t.owner,t.reviewer,second(t)))throw Error('Switch to the assigned role to continue.');
 if(action==='reopen'&&t.phase>=2){
  if(!reason.trim())throw Error('Give a reason for reopening.');
  invalidate(m,t,reason);t.hold=true;note(m,t,who,'Reopened · '+reason);return
 }
 if(waiting(m,t).length)throw Error('Complete all dependencies first.');
 if(review&&t.phase===2){
  if(action==='return'){
   if(!reason.trim())throw Error('Tell the preparer what to change.');
   t.phase=1;t.first44=null;t.hold=true;note(m,t,who,'Changes requested · '+reason)
  }else{
   if(openPoints(t).length)throw Error('Clear the open review notes before approving.');
   if(!t.proof.trim()||t.code&&unexplained(t)!==0)throw Error('Check the supporting evidence.');
   if(second(t)!==null&&!t.first44){t.first44={by:who,at:new Date().toISOString()};note(m,t,who,'First review done · now with '+team[t.reviewer2]+itemNote(t));return}
   t.phase=3;t.escalation=null;note(m,t,who,'Approved'+itemNote(t));automate(m)
  }
 }else if(action==='start'&&t.phase===0){t.phase=1;note(m,t,who,'Started')}
 else if(action==='submit'&&t.phase<2){
  if(!t.proof.trim())throw Error('Add a workpaper reference or preparation note.');
  if(t.code&&unexplained(t)!==0)throw Error('Balances must agree, or open items must explain the whole difference.');
  t.phase=2;t.first44=null;t.hold=false;note(m,t,who,'Submitted for review'+itemNote(t))
 }else throw Error('This action is unavailable.')
}
// Agents are team members that prepare work under their own sign-in. They never review, whoever assigns them.
let agentTeam=[];
function addAgent(w,name){
 name=nameList(String(name??''),1,1)[0];
 if(w.people.length>=25||w.people.some(n=>n.toLowerCase()===name.toLowerCase()))throw Error('Choose a name nobody on the team has, in a team of up to 25.');
 w.people.push(name);(w.agents50??=[]).push(w.people.length-1);return w.people.length-1
}
function notAgent(...who){if(who.some(i=>i!=null&&agentTeam.includes(i)))throw Error('An agent cannot review or approve. Choose a person.')}
function configure(m,who,fields,id=0){
 notAgent(fields.reviewer,fields.reviewer2);
 const t=id?findTask(m,id):null;
 if(t&&(t.pp||t.fed31||t.fed41||t.feed35||t.items26?.length||t.files?.length||t.link9||t.versions9?.length)&&(t.entity!==fields.entity||t.code!==fields.code))throw Error('Linked files must remain with the original company and account.');
 if(t&&t.phase>=2)throw Error('Reopen this task before editing.');
 const extra=fields.reviewer2===undefined?t?.reviewer2??null:fields.reviewer2;
 if(!fields.name.trim()||rolesClash(fields.owner,fields.reviewer,extra))throw Error(extra===null?'Enter a task name and choose a separate reviewer.':'Enter a task name. The preparer and both reviewers must be different people.');
 const seen=new Set();const reaches=d=>{if(d===id)return true;if(seen.has(d))return false;seen.add(d);return findTask(m,d).deps.some(reaches)};
 if(fields.deps.some(reaches))throw Error('A dependency would create a circular workflow.');
 if(fields.code&&m.tasks.some(x=>x.id!==id&&x.code===fields.code&&x.entity===fields.entity))throw Error('That account already has a reconciliation for this company.');
 if(t&&(t.entity!==fields.entity||t.code!==fields.code))Object.assign(t,{source:null,gl:null,proof:'',phase:0,hold:false,mapping:null,escalation:null});
 const row=Object.assign(t||{id:Math.max(0,...m.tasks.map(t=>t.id),...m.history.map(h=>h.id||0))+1,phase:0,gl:null,source:null,proof:'',hold:false},fields);
 if(!t)m.tasks.push(row);
 note(m,row,who,(t?'Updated':'Created')+' · '+row.name+' · '+team[row.owner]+' / '+reviewerNames(row)+' · '+row.due);
 automate(m);return row
}
function roll(m,p){
 return {tasks:m.tasks.filter(t=>!t.autoGenerated).map(t=>rolledEvidence({...t,glSync12:undefined,fed31:undefined,fed41:undefined,points38:undefined,first44:undefined,agent50:undefined,feed35:t.feed35&&{measure:t.feed35.measure},escalation:null,phase:0,hold:false,gl:null,source:null,proof:'',deps:t.deps.filter(k=>!findTask(m,k)?.autoGenerated),due:deadline(p,t.bd)},p)),history:[]}
}
function demo(){
 const m={tasks:[],history:[]};
 const template=[
 ['Bank reconciliation',1000,0,1,0,[],'Agree the closing bank statement to the cash ledger. Investigate any unmatched payments.'],
 ['Review aged debtors',1100,2,0,-8,[],'Tie the receivables ageing report to the ledger. Explain overdue tenant balances.'],
 ['Check rental income cut-off',4000,1,3,1,[],'Compare rent recognised with the lease schedule and check rent-free periods.'],
 ['Post insurance prepayments',1200,0,1,-9,[],'Agree unexpired cover to the prepayment schedule after posting the monthly release.'],
 ['Update borrowings schedule',2500,3,4,1,[],'Tie outstanding principal to lender statements. Use a negative amount for liabilities.'],
 ['Accrue loan interest',0,0,4,2,[4],'Recalculate interest using facility rates and drawdowns. Record the journal number.'],
 ['Post derivative valuations',0,3,4,2,[],'Reconcile Chatham valuations and record the movement journal reference.'],
 ['Review service charge accruals',2100,1,0,2,[],'Check unbilled costs against the signed accrual schedule. Include reversing entries.'],
 ['Explain NOI variances',0,2,0,3,[2,3,7],'Explain material budget variances by property and tenant.'],
 ['Sign off entity reporting pack',0,0,4,4,[0,1,5,6,8],'Check the trial balance, resolve review points and attach the final reporting pack reference.']
 ];
 const stage=[[1,2,1,3,3,1,0,2,0,0],[3,3,3,3,2,0,1,3,2,0],[2,3,3,2,3,3,1,1,0,0]];
 entities.forEach((_,e)=>template.forEach(([name,code,owner,reviewer,bd,deps,desc],i)=>{
  const id=e*10+i+1,phase=stage[e][i];
  const gl=code?[18425000,7800000,-45120000,1875000,-1250000000,0,0,-3235000][i]*(e+1):null;
  const source=id===1?18400000:id===28?-9650000:phase>=2?gl:null;
  const proof=phase>=2||source!=null?(i===0?'Bank statement':'Workpaper')+' · DEC26-'+(code||'JE')+'-'+id:'';
  const t={id,name,prepMins:[30,45,60,30,60,45,50,60,90,45][i],reviewMins:i===9?30:15,code,entity:e,owner,reviewer,bd,deps:deps.map(x=>x+e*10+1),desc,gl,source,proof,phase,auto:!!code,hold:false,due:deadline('2026-12',bd)};
  m.tasks.push(t);
  if(phase)note(m,t,owner,proof?'Evidence added · '+proof:'Started','2026-12-15T09:10:00Z');
 }));
 for(const t of m.tasks.filter(t=>t.phase>=2))note(m,t,t.code?'Meridian':t.owner,t.code?'Submitted automatically · balances agree':'Submitted for review','2026-12-15T12:30:00Z');
 for(const t of m.tasks.filter(t=>t.phase===3))note(m,t,t.reviewer,'Approved','2026-12-15T16:20:00Z');
 note(m,m.tasks[0],0,'Check the £250 payment against the statement before submitting.','2026-12-21T08:30:00Z');
 return {period:'2026-12',actor:0,months:{'2026-12':m}}
}
function parseCsv(text){
 const rows=[];let row=[],field='',q=false;
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){if(q&&text[i+1]==='"'){field+='"';i++}else q=!q}
  else if(!q&&[',','\n'].includes(c)){row.push(field.trim());field='';if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}
  else field+=c
 }
 if(q)throw Error('Unclosed quotation in CSV.');
 return rows
}
function readTB(text){
 const [h,...rows]=parseCsv(text);
 if(!h||h[0]!=='Account'||new Set(h).size!==h.length)throw Error('Expected Account followed by unique company names.');
 const columns=entities.map(e=>h.indexOf(e));
 const map=new Map();
 for(const row of rows){
  const code=Number(row[0].split(/\s+/)[0]);
  if(!Number.isInteger(code)||code<=0||map.has(code)||row.length!==h.length)throw Error('Check the source for missing columns or duplicate or invalid account numbers.');
  map.set(code,row)
 }
 return {map,columns}
}
function stageTB(m,p,text,name,allowNone=false){
 const {map,columns}=readTB(text);
 const period=name.match(/Group-TB-(\d{4}-\d{2})/i)?.[1];
 if(period&&period!==p)throw Error('File is for '+period+'. Select the matching month.');
 const data=m.tasks.filter(t=>t.code&&map.has(t.code)&&columns[t.entity]>0&&map.get(t.code)[columns[t.entity]]!=='').map(t=>[t,pennies(map.get(t.code)[columns[t.entity]])]);
 if(!data.length&&!allowNone)throw Error('No matching accounts and companies. Use the Group TB format shown.');
 return data
}
