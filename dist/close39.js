'use strict';
// Close control: lock a finished month, and see how each close went. Lock rules (setLock, unlockMonth, monthSeal) are in model.js.
let good39=null,seals39=new Map();
const sealKeys39=()=>book.spaces.flatMap((w,i)=>Object.keys(w.months).filter(p=>locked(w,p)).map(p=>[i+'/'+p,w,p]));
function remember39(){good39=encodeBook(book);seals39=new Map(sealKeys39().map(([k,w,p])=>[k,monthSeal(w,p)]))}
// Called before every save. A change to a locked month is undone here, and refused again by the worker.
function guard39(){
 if(good39===null)return;
 const hit=sealKeys39().find(([k,w,p])=>seals39.has(k)&&seals39.get(k)!==monthSeal(w,p));
 if(!hit)return;
 book=attach10(decodeBook(good39));bindSpace(book.active);render();
 throw Error(fmt(hit[2],true)+' is locked, so nothing was changed. '+team[db.lead]+' can unlock it in Finance desk, Close control.')
}
const bdOf39=(p,date)=>{for(let n=-25;n<=60;n++)if(deadline(p,n)>=date)return n;return 61};
const day39=at=>londonDate.format(new Date(at));
const mean39=a=>a.length?a.reduce((n,v)=>n+v,0)/a.length:null;
const hours39=n=>n==null?'—':n<1?'under 1 hour':n<48?Math.round(n)+' hours':Math.round(n/24)+' days';
// One task's close, read from the activity log (newest first).
function task39(m,t){
 const log=m.history.filter(h=>h.id===t.id),done=t.phase===3?log.find(h=>h.msg.startsWith('Approved')):null;
 const sent=done&&log.find(h=>h.msg.startsWith('Submitted')&&h.at<=done.at);
 return {t,done:done?day39(done.at):null,wait:sent?(Date.parse(done.at)-Date.parse(sent.at))/36e5:null,
  returned:log.filter(h=>h.msg.startsWith('Changes requested')).length,reopened:log.filter(h=>h.who==='Meridian'&&h.msg.startsWith('Reopened')).length}
}
function stats39(w,p,e=-1){
 const m=w.months[p],rows=m.tasks.filter(t=>e<0||t.entity===e).map(t=>task39(m,t)),done=rows.filter(r=>r.done),due=rows.filter(r=>r.done||r.t.due<today());
 const last=done.map(r=>r.done).sort().at(-1);
 return {p,rows,done:done.length,finished:rows.length>0&&done.length===rows.length?bdOf39(p,last):null,
  onTime:due.length?due.filter(r=>r.done&&r.done<=r.t.due).length/due.length:null,wait:mean39(rows.map(r=>r.wait).filter(n=>n!=null)),
  returned:rows.reduce((n,r)=>n+r.returned,0),reopened:rows.reduce((n,r)=>n+r.reopened,0)}
}
const bd39=n=>n==null?'—':n>60?'After BD+60':'BD'+(n>0?'+':'')+n,pct39=n=>n==null?'—':Math.round(n*100)+'%';
function lockBox39(){
 const m=month(),p=db.period,lead=db.actor===db.lead,left=lockProblems(db,p);
 const log=(m.lockLog38||[]).map(r=>`<div class="log"><small>${esc(r.action)} by ${esc(team[r.by])} · ${esc(day39(r.at))}</small>${r.reason?`<p>${esc(r.reason)}</p>`:''}</div>`).reverse().join('');
 return `<div class="box"><div class="pair"><h3>${fmt(p,true)} is ${m.lock38?'locked':'open'}</h3>${m.lock38?ic('lock'):''}</div>
 ${m.lock38?`<p>Nothing in this month can change: tasks, evidence, balances, imported ledgers, bank statements, adjustments, journals, variance notes and app records.</p>${lead?area('reason39','Reason to unlock')+btn15('Unlock month','X39Unlock','lock'):`<p>Only ${esc(team[db.lead])}, the close lead, can unlock it.</p>`}`
 :left.length?`<p>Before it can be locked:</p><ul>${left.map(s=>'<li>'+esc(s)+'</li>').join('')}</ul>`
 :`<p>Everything is approved. Download any journal files first, because each download is recorded in the month.</p>${lead?btn15('Lock month','X39Lock','lock','primary'):`<p>Only ${esc(team[db.lead])}, the close lead, can lock it.</p>`}`}${log}</div>`
}
function limitBox45(){
 const recs=scoped().filter(t=>t.code),used=recs.filter(accepted45),lead=db.actor===db.lead,limits=[...new Set(recs.map(t=>t.limit45||0))].sort((a,b)=>a-b);
 return `<div class="box"><h3>Small differences</h3><p>${limits.length===1&&!limits[0]?'Every reconciliation has to agree, or be explained by open items.':'Reconciliations here accept up to '+limits.map(gbp).join(', ')+'.'}${used.length?` ${used.length} ${used.length>1?'use':'uses'} it this month, ${gbp(sum9(used.map(t=>Math.abs(accepted45(t)))))} in total: ${esc(used.slice(0,5).map(t=>entities[t.entity]+' '+t.code+' '+gbp(accepted45(t))).join(', '))}${used.length>5?' and more':''}.`:''}</p>
 ${lead&&!month().lock38?`${input('limit45','Accept unexplained differences up to (£)',amount(limits.at(-1)??0),'inputmode="decimal"')}<p>Applies to ${entity<0?'every company':esc(entities[entity])}, to reconciliations not yet submitted, and rolls forward. An accepted one goes to review automatically.</p>${btn15('Apply limit','X39Limit','check')}`:''}</div>`
}
function secondBox47(){
 const n=db.secondFrom47,lead=db.actor===db.lead;
 return `<div class="box"><h3>Second reviewer by amount</h3><p>${n?'Journals and suggested adjustments of '+gbp(n)+' or more need two reviewers.':'A second reviewer on journals and adjustments is optional.'}</p>
 ${lead?`${input('second47','Require two reviewers from (£), 0 for off',amount(n||0),'inputmode="decimal"')}<p>Applies to every company. Anything already in review without a second reviewer has to be returned first.</p>${btn15('Save','X39Second','check')}`:''}</div>`
}
function body39(){
 const months=Object.keys(db.months).sort(),all=months.map(p=>stats39(db,p,entity)),now=all.find(s=>s.p===db.period);
 const people=team.map((name,i)=>{const own=now.rows.filter(r=>r.t.owner===i),rev=now.rows.filter(r=>r.t.reviewer===i||second(r.t)===i);return {name,own,rev}}).filter(x=>x.own.length||x.rev.length);
 const drag=now.rows.map(r=>({...r,late:Math.max(0,bdOf39(db.period,r.done||today())-r.t.bd)})).filter(r=>r.late||r.returned||r.reopened).sort((a,b)=>b.late-a.late||b.returned+b.reopened-a.returned-a.reopened).slice(0,10);
 return `<div class="intro9 pair"><div><strong>Close control</strong><p>Lock a month once it is finished, and see where each close lost time. Figures come from the activity log.</p></div>${btn15('Export','X39CSV','download')}</div>
 ${lockBox39()}${limitBox45()}${secondBox47()}
 <h3>By month</h3><div class="surface">${table11(['Month','#Approved','#Closed on','#On time','#Average review wait','#Sent back','#Reopened'],all.slice().reverse().map(s=>`<tr><td>${fmt(s.p,true)}${locked(db,s.p)?' · Locked':''}</td>${[s.done+' / '+s.rows.length,bd39(s.finished),pct39(s.onTime),hours39(s.wait),s.returned,s.reopened].map(v=>num11(v)).join('')}</tr>`).join(''))}</div>
 <h3>What held up ${fmt(db.period,true)}</h3><div class="surface">${drag.length?table11(['Task','Preparer','Reviewer','#Working days late','#Sent back','#Reopened'],drag.map(r=>`<tr><td>${b(r.t.name,'open:'+r.t.id,'','link')}<small>${esc(entities[r.t.entity])}${r.done?'':' · Still open'}</small></td><td>${esc(team[r.t.owner])}</td><td>${esc(reviewerNames(r.t))}</td>${[r.late,r.returned,r.reopened].map(v=>num11(v)).join('')}</tr>`).join('')):'<div class="empty">Nothing late, sent back or reopened.</div>'}</div>
 <h3>By person</h3><div class="surface">${table11(['Person','#Prepared on time','#Sent back to them','#Reviews done','#Average review wait'],people.map(({name,own,rev})=>{const due=own.filter(r=>r.done||r.t.due<today());return `<tr><td>${esc(name)}</td>${[due.length?due.filter(r=>r.done&&r.done<=r.t.due).length+' / '+due.length:'—',own.reduce((n,r)=>n+r.returned,0),rev.filter(r=>r.done).length+' / '+rev.length,hours39(mean39(rev.map(r=>r.wait).filter(n=>n!=null)))].map(v=>num11(v)).join('')}</tr>`}).join(''))}</div>
 <p class="endline">Closed on is the working day of the last approval, counted from month end. On time compares approval with the task’s due date. An approved task with no logged approval is left out.</p>`
}
function handle39(a){
 if(a==='CSV')return csv10('Close-performance',[['Month','Company','Task','Preparer','Reviewer','Due','Approved','Review wait hours','Sent back','Reopened'],...Object.keys(db.months).sort().flatMap(p=>stats39(db,p,entity).rows.map(r=>[p,entities[r.t.entity],r.t.name,team[r.t.owner],reviewerNames(r.t),r.t.due,r.done||'',r.wait==null?'':r.wait.toFixed(1),r.returned,r.reopened]))]);
 if(a==='Limit'){const n=setLimit45(db,db.period,scoped().filter(t=>t.code).map(t=>t.id),money10(val('limit45')||'0'),db.actor);return finish(n+' reconciliation'+(n===1?'':'s')+' updated')}
 if(a==='Second'){setSecond47(db,money10(val('second47')||'0'),db.actor);return finish('Second reviewer rule saved')}
 if(a==='Lock'){setLock(db,db.period,db.actor);return finish(fmt(db.period,true)+' locked')}
 if(a==='Unlock'){unlockMonth(db,db.period,db.actor,val('reason39'));return finish(fmt(db.period,true)+' unlocked')}
}
modules16.push({id:'X39',name:'Close control',body:body39,handle:handle39})
