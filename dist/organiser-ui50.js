'use strict';
// Finance desk > Organiser. Screen for the rules in organiser50.js.
let show50=0;
const inScope50=r=>entity<0||r.t.entity===entity;
const taskLink50=t=>`${b(t.name,'open:'+t.id,'','link')}<small>${esc(entities[t.entity])}</small>`;
const nextTable50=rows=>table11(['Task','What to do','Who','#Holds up','Due'],rows.map(r=>`<tr><td>${taskLink50(r.t)}</td><td>${esc(r.what)}</td><td>${esc(team[r.who])}${r.agent?'<small>Agent</small>':''}</td>${num11(r.holds.length||'—')}<td class="${r.late?'late':''}">${fmt(r.t.due)}${r.late?`<small>${r.late} working day${r.late>1?'s':''} late</small>`:r.need<r.t.due?`<small>Needed by ${fmt(r.need)}</small>`:''}</td></tr>`).join(''));
function body50(){
 const plan=plan50(db,db.period),ready=plan.ready.filter(inScope50),blocked=plan.blocked.filter(inScope50),clashes=plan.clashes.filter(c=>inScope50({t:c.t})),mine=ready.filter(r=>r.who===db.actor);
 const chase=chase50({...plan,ready}),views=[['For me',mine.length],['Everyone',ready.length],['Blocked',blocked.length],['Chase',chase.length]];
 const none=s=>`<div class="surface empty">${s}</div>`;
 const main=[
  ()=>mine.length?`<p><strong>Start with ${esc(mine[0].t.name)}</strong> for ${esc(entities[mine[0].t.entity])}. ${esc(why50(mine[0],plan.now).replace(/^./,x=>x.toUpperCase()))}.</p><div class="surface">${nextTable50(mine)}</div>`:none('Nothing is ready for you. See Blocked for work that will come to you.'),
  ()=>ready.length?`<div class="surface">${nextTable50(ready)}</div>`:none('Nothing is ready to work on.'),
  ()=>blocked.length?`<div class="surface">${table11(['Task','Waiting for','With','Due'],blocked.map(r=>`<tr><td>${taskLink50(r.t)}</td><td>${r.blockers.map(x=>b(x.name,'open:'+x.id,'','link')).join('<br>')}</td><td>${r.blockers.map(x=>esc(team[turn50(x).who])).join('<br>')}</td><td class="${r.late?'late':''}">${fmt(r.t.due)}</td></tr>`).join(''))}</div>`:none('Nothing is blocked.'),
  ()=>chase.length?chase.map(c=>`<div class="box"><div class="pair"><h3>${esc(team[c.who])} · ${c.rows.length}</h3>${btn15('Message to copy','X50Message:'+c.who,'file')}</div>${c.rows.map(r=>`<div class="log">${b(r.t.name,'open:'+r.t.id,'','link')} · ${esc(entities[r.t.entity])}<small>${esc(r.what)}. ${esc(why50(r,plan.now))}</small></div>`).join('')}</div>`).join(''):none('Nobody needs chasing.')
 ][show50];
 return `<div class="intro9 pair"><div><strong>Organiser · ${fmt(db.period,true)}</strong><p>Works out the order from due dates and dependencies. Tasks that hold others up come first. It uses fixed rules, not AI, and changes nothing.</p></div>${btn15('Export','X50CSV','download')}</div>
 ${clashes.length?`<div class="warn">${clashes.length} due date${clashes.length>1?'s':''} cannot work, because the task is due after one that waits for it: ${clashes.slice(0,5).map(({t,x})=>b(t.name,'open:'+t.id,'','link')+' ('+fmt(t.due)+') before '+esc(x.name)+' ('+fmt(x.due)+')').join('; ')}${clashes.length>5?' and '+(clashes.length-5)+' more':''}.</div>`:''}
 <div class="tabs">${views.map(([l,n],i)=>btn15(l+' '+n,'X50View:'+i,'',i===show50?'active':'')).join('')}</div>${main()}`
}
function handle50(a,x){
 if(a==='View'){show50=+x;return render()}
 const plan=plan50(db,db.period),ready=plan.ready.filter(inScope50);
 if(a==='CSV')return csv10('Organiser-'+db.period,[['Company','Task','State','What to do','Who','Due','Needed by','Working days late','Holds up','Waiting for'],...plan.rows.filter(inScope50).map(r=>[entities[r.t.entity],r.t.name,r.ready?'Ready':'Blocked',r.what,team[r.who],r.t.due,r.need,r.late,r.holds.length,r.blockers.map(x=>x.name+' ('+team[turn50(x).who]+')').join(' | ')])]);
 if(a==='Message'){
  const c=chase50({...plan,ready}).find(c=>c.who===+x);if(!c)throw Error('Nothing to chase now.');
  return show('Message for '+team[c.who],`<h2>Copy and send it yourself</h2><p>Meridian does not send messages.</p>${area('message50','Message',message50(db,plan,c),'rows="14"')}`)
 }
}
modules16.push({id:'X50',name:'Organiser',body:body50,handle:handle50})
