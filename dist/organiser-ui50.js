'use strict';
// Finance desk > Organiser. Screen for the rules in organiser50.js.
let show50=0;
const inScope50=r=>entity<0||r.t.entity===entity;
const taskLink50=t=>`${b(t.name,'open:'+t.id,'','link')}<small>${esc(entities[t.entity])}</small>`;
const nextTable50=rows=>table11(['Task','What to do','Who','#Holds up','Due'],rows.map(r=>`<tr><td>${taskLink50(r.t)}</td><td>${esc(r.what)}</td><td>${esc(team[r.who])}${r.agent?'<small>Agent</small>':''}</td>${num11(r.holds.length||'—')}<td class="${r.late?'late':''}">${fmt(r.t.due)}${r.late?`<small>${r.late} working day${r.late>1?'s':''} late</small>`:r.need<r.t.due?`<small>Needed by ${fmt(r.need)}</small>`:''}</td></tr>`).join(''));
const local50=()=>!service4?.access;
function agents50(){
 const list=(db.agents50||[]).map(i=>({i,own:month().tasks.filter(t=>t.owner===i&&(entity<0||t.entity===entity))})),recs=scoped().filter(t=>t.code&&t.phase<2&&!agent50(db,t.owner)&&(db.bank31||[]).some(s=>s.p===db.period&&s.e===t.entity&&s.a===String(t.code)));
 const state=t=>t.phase===3?'Approved':t.phase===2?'With '+team[t.reviewer]+' to review':t.agent50?.stopped?'Stopped: '+t.agent50.stopped:t.agent50?.status==='prepared'?'Prepared, waiting for another task':'Not run yet';
 const ai=x=>!x?'Not used':x.failed?'Failed: '+x.failed:x.matched+' accepted, '+x.refused.length+' refused';
 return `<p>An agent prepares work and submits it. It cannot approve, clear review notes, change balances or post anything. A person approves every reconciliation.</p>
 ${list.map(({i,own})=>`<h3>${esc(team[i])}</h3>${own.length?`<div class="surface">${table11(['Reconciliation','State','#Matches made','#Questions raised','AI'],own.map(t=>`<tr><td>${taskLink50(t)}</td><td>${esc(state(t))}</td>${num11(t.agent50?.matched??'—')}${num11((t.points38||[]).filter(p=>p.by===i).length||'—')}<td>${esc(ai(t.agent50?.ai))}</td></tr>`).join(''))}</div>`:none50('No reconciliations yet.')}
 ${local50()&&own.some(t=>t.phase<2)?btn15('Run now','X50Run:'+i,'right','primary'):''}`).join('')}
 ${!list.length?none50('No agents on this team yet.')+(local50()?btn15('Add a bank rec agent','X50Add','plus','primary'):'<p>To add one, see “Bank rec agent” in docs/agents.md. It needs its own sign-in.</p>'):''}
 ${list.length?`<h3>Bank reconciliations it could take</h3>${recs.length?`<div class="surface">${recs.map(t=>`<div class="item16"><div><strong>${esc(t.name)}</strong><small>${esc(entities[t.entity])} · ${esc(t.code)} · With ${esc(team[t.owner])}</small></div>${btn15('Give to '+team[list[0].i],'X50Give:'+t.id,'right')}</div>`).join('')}</div>`:none50('Import a bank statement in Cash matching for a reconciliation that is not submitted yet.')}`:''}`
}
const none50=s=>`<div class="surface empty">${s}</div>`;
function body50(){
 const plan=plan50(db,db.period),ready=plan.ready.filter(inScope50),blocked=plan.blocked.filter(inScope50),clashes=plan.clashes.filter(c=>inScope50({t:c.t})),mine=ready.filter(r=>r.who===db.actor);
 const chase=chase50({...plan,ready},db.lead),views=[['For me',mine.length],['Everyone',ready.length],['Blocked',blocked.length],['Chase',chase.length],['Agents',(db.agents50||[]).length]];
 const none=none50;
 const main=[
  ()=>mine.length?`<p><strong>Start with ${esc(mine[0].t.name)}</strong> for ${esc(entities[mine[0].t.entity])}. ${esc(why50(mine[0],plan.now).replace(/^./,x=>x.toUpperCase()))}.</p><div class="surface">${nextTable50(mine)}</div>`:none('Nothing is ready for you. See Blocked for work that will come to you.'),
  ()=>ready.length?`<div class="surface">${nextTable50(ready)}</div>`:none('Nothing is ready to work on.'),
  ()=>blocked.length?`<div class="surface">${table11(['Task','Waiting for','With','Due'],blocked.map(r=>`<tr><td>${taskLink50(r.t)}</td><td>${r.blockers.map(x=>b(x.name,'open:'+x.id,'','link')).join('<br>')}</td><td>${r.blockers.map(x=>esc(team[turn50(db,x).who])).join('<br>')}</td><td class="${r.late?'late':''}">${fmt(r.t.due)}</td></tr>`).join(''))}</div>`:none('Nothing is blocked.'),
  ()=>chase.length?chase.map(c=>`<div class="box"><div class="pair"><h3>${esc(team[c.who])} · ${c.rows.length}</h3>${btn15('Message to copy','X50Message:'+c.who,'file')}</div>${c.rows.map(r=>`<div class="log">${b(r.t.name,'open:'+r.t.id,'','link')} · ${esc(entities[r.t.entity])}<small>${esc(r.what)}. ${esc(why50(r,plan.now))}</small></div>`).join('')}</div>`).join(''):none('Nobody needs chasing.'),
  agents50
 ][show50];
 return `<div class="intro9 pair"><div><strong>Organiser · ${fmt(db.period,true)}</strong><p>Works out the order from due dates and dependencies. Tasks that hold others up come first. It uses fixed rules, not AI.</p></div>${btn15('Export','X50CSV','download')}</div>
 ${clashes.length?`<div class="warn">${clashes.length} due date${clashes.length>1?'s':''} cannot work, because the task is due after one that waits for it: ${clashes.slice(0,5).map(({t,x})=>b(t.name,'open:'+t.id,'','link')+' ('+fmt(t.due)+') before '+esc(x.name)+' ('+fmt(x.due)+')').join('; ')}${clashes.length>5?' and '+(clashes.length-5)+' more':''}.</div>`:''}
 <div class="tabs">${views.map(([l,n],i)=>btn15(l+' '+n,'X50View:'+i,'',i===show50?'active':'')).join('')}</div>${main()}`
}
async function handle50(a,x){
 if(a==='View'){show50=+x;return render()}
 if(a==='Add'){if(!local50())throw Error('Agents are added on the server.');addAgent(db,'Bank rec agent');bindSpace(book.active);return finish('Bank rec agent added')}
 if(a==='Give'){const t=findTask(month(),+x);if(t.phase>1)throw Error('Return this task first.');reassign(month(),t,db.actor,db.agents50[0]);return finish('Given to '+team[db.agents50[0]])}
 if(a==='Run'){
  if(!local50()||!agent50(db,+x))throw Error('The agent runs under its own sign-in.');
  const w=db,me=db.actor,p=db.period,own=plan50(db,p).ready.map(r=>r.t).filter(t=>t.owner===+x&&t.phase<2&&due51(t,p));
  if(!own.length)throw Error('Nothing has changed since it last ran.');
  // Standalone and demo use only. With sign-in on, the worker's agent process does this.
  db.actor=+x;try{for(const t of own)await prepare51(p,t)}finally{w.actor=me}
  return finish(own.length+' reconciliation'+(own.length>1?'s':'')+' checked')
 }
 const plan=plan50(db,db.period),ready=plan.ready.filter(inScope50);
 if(a==='CSV')return csv10('Organiser-'+db.period,[['Company','Task','State','What to do','Who','Due','Needed by','Working days late','Holds up','Waiting for'],...plan.rows.filter(inScope50).map(r=>[entities[r.t.entity],r.t.name,r.ready?'Ready':'Blocked',r.what,team[r.who],r.t.due,r.need,r.late,r.holds.length,r.blockers.map(x=>x.name+' ('+team[turn50(db,x).who]+')').join(' | ')])]);
 if(a==='Message'){
  const c=chase50({...plan,ready},db.lead).find(c=>c.who===+x);if(!c)throw Error('Nothing to chase now.');
  return show('Message for '+team[c.who],`<h2>Copy and send it yourself</h2><p>Meridian does not send messages.</p>${area('message50','Message',message50(db,plan,c),'rows="14"')}`)
 }
}
modules16.push({id:'X50',name:'Organiser',body:body50,handle:handle50})
