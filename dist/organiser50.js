'use strict';
// Month-end organiser: fixed rules over the close checklist. It says what is ready, who should do what next, what is stuck and on whom,
// and who to chase. It reads the month and never changes it. No browser code, so the worker's agent runner uses the same queue.
const agent50=(w,i)=>(w.agents50||[]).includes(i);
// Who has to act on a task, and what they have to do. An open review note is with whoever did not write last.
function turn50(w,t){
 if(t.phase<2&&agent50(w,t.owner)&&t.agent50?.stopped)return {who:w.lead,what:'The agent stopped: '+t.agent50.stopped.replace(/\.$/,'')};
 const p=t.phase===2&&openPoints(t).find(p=>(p.replies.at(-1)?.by??p.by)!==reviewerNow(t));
 if(p)return {who:reviewerNow(t),what:'Answer and clear the review note'};
 const q=openPoints(t)[0];
 if(q&&t.phase===2)return {who:q.by===reviewerNow(t)?q.to:q.by,what:'Answer the review note'};
 if(t.phase===2)return {who:reviewerNow(t),what:'Review and approve or return'};
 if(t.hold)return {who:t.owner,what:'Fix what was sent back'};
 if(t.code&&(t.gl==null||t.source==null))return {who:t.owner,what:'Add the missing balance'};
 if(unexplained(t))return {who:t.owner,what:'Resolve or explain the '+gbp(Math.abs(unexplained(t)))+' difference'};
 return {who:t.owner,what:t.phase===0?'Start the task':'Finish and submit'}
}
const lateDays50=(due,now)=>{let n=0;for(let d=due;d<now;d=shift(d,1))n++;return n};
function plan50(w,p,now=today()){
 const m=w.months[p],open=m.tasks.filter(t=>t.phase!==3),byId=new Map(open.map(t=>[t.id,t])),needs=new Map(open.map(t=>[t.id,[]]));
 for(const t of open)for(const d of t.deps)if(byId.has(d))needs.get(d).push(t);
 const walk=(t,next)=>{const seen=new Set(),todo=[...next(t)];while(todo.length){const x=todo.pop();if(seen.has(x))continue;seen.add(x);todo.push(...next(x))}return [...seen]};
 const waits=t=>t.deps.map(d=>byId.get(d)).filter(Boolean);
 const rows=open.map(t=>{
  const holds=walk(t,x=>needs.get(x.id)),blockers=waits(t).length?walk(t,waits).filter(x=>!waits(x).length):[],turn=turn50(w,t);
  // The date it is really needed: its own, or the earliest date of anything waiting for it.
  const need=[t.due,...holds.map(x=>x.due)].sort()[0];
  return {t,...turn,agent:agent50(w,turn.who),ready:!blockers.length,blockers,holds,need,late:lateDays50(t.due,now)}
 }).sort((a,b)=>a.need<b.need?-1:a.need>b.need?1:b.holds.length-a.holds.length||(a.t.due<b.t.due?-1:a.t.due>b.t.due?1:a.t.id-b.t.id));
 return {p,now,rows,ready:rows.filter(r=>r.ready),blocked:rows.filter(r=>!r.ready),
  // A task due after something that waits for it cannot be on time, whoever does it.
  clashes:open.flatMap(t=>needs.get(t.id).filter(x=>x.due<t.due).map(x=>({t,x})))}
}
// Ready work a person should be chased for: late, due today, or needed today by something further on. Blocked people are not chased.
// Late work sitting with an agent goes to the close lead, because an agent that is not running cannot be chased.
function chase50(plan,lead=null){
 const people=new Map();
 for(const r of plan.ready){
  if(r.need>plan.now||r.agent&&(lead==null||!r.late))continue;
  const who=r.agent?lead:r.who;
  people.set(who,[...(people.get(who)||[]),r.agent?{...r,what:'The agent has not finished this. Check that it is running'}:r])
 }
 return [...people].map(([who,rows])=>({who,rows,late:Math.max(...rows.map(r=>r.late))})).sort((a,b)=>b.late-a.late||b.rows.length-a.rows.length||a.who-b.who)
}
const why50=(r,now)=>[r.late?r.late+' working day'+(r.late>1?'s':'')+' late':r.t.due===now?'due today':'due '+r.t.due,r.holds.length?'holding up '+r.holds.length+' other task'+(r.holds.length>1?'s':''):''].filter(Boolean).join(', ');
function message50(w,plan,c){
 return 'Hi '+w.people[c.who].split(' ')[0]+',\n\n'+(c.rows.length>1?'These '+c.rows.length+' items need you':'This item needs you')+' for the '+plan.p+' close:\n\n'+
  c.rows.map(r=>'- '+r.t.name+' ('+w.companies[r.t.entity]+'): '+r.what[0].toLowerCase()+r.what.slice(1)+'. '+why50(r,plan.now).replace(/^./,x=>x.toUpperCase())+'.').join('\n')+'\n\nIf something is stopping you, say what it is and who it is with.'
}
