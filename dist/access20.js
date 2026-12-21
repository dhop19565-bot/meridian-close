
'use strict';
function access20(){
 const account=service4?.access;
 const totals=month().tasks.filter(t=>t.phase!==3).length;
 return `<div class="intro9"><h2>${esc(db.label)}</h2><p>${account?esc(account.login)+' · '+esc(account.role)+' · Workspace restricted':service4?'Local worker · Unrestricted demo access':'Standalone browser · Simulated profiles'}</p>
 <strong>Workspace ID</strong><p>${esc(studio().id)}</p><p>${me4()===null?'Reviewers and preparers are simulated. ':'You act as '+esc(team[db.actor])+'. '}Use fictional data. Browser files remain local.</p></div>
 <div class="surface">${team.map((n,i)=>`<div class="item16"><strong>${esc(n)}</strong><span>${month().tasks.filter(t=>t.owner===i&&t.phase<2).length} to prepare</span><span>${month().tasks.filter(t=>t.reviewer===i&&t.phase===2).length} to review</span><span>${i===db.lead?'Close lead':'Member'}</span></div>`).join('')}</div>
 <p>${totals} tasks remain open. ${account?'Only this workspace is served to this login.':'See the worker guide to configure separate editor and viewer logins.'}</p>`
}
modules16.push({id:'Access',name:'Access',body:access20})

