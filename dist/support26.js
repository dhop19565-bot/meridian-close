
'use strict';
const open26=t=>(t.items26||[]).filter(r=>!r.closed);
function stats26(t){
 const items=open26(t),total=sum9(items.map(r=>r.v)),diff=gap(t);
 const ages=items.map(r=>dayNo(lastDate(db.period))-dayNo(r.date));
 return {items,total,diff,unexplained:diff==null?null:diff-total,aged:ages.filter(n=>n>=30).length,age:Math.max(0,...ages)}
}
// Shown on the task to preparer and reviewer, so an explained difference is visible before approval.
function itemsBox26(t){
 const items=openItems(t),left=residual(t),old=stale31(t),old41=stale41(t);
 if(!items.length&&!gap(t)&&!old&&!t.fed41)return '';
 return `${old?`<p class="warn">Bank matching, the statement or the ledger changed after this reconciliation was updated. Update it again from Cash matching.</p>`:''}${old41?`<p class="warn">${old41} Update it again from Matching.</p>`:''}${t.fed41?'<div class="tools">'+(sets41().some(s=>s.id===t.fed41.set)?btn15('Open the matching set','X41Open:'+t.fed41.set,'right','link'):'')+(t.owner===db.actor&&t.phase<2?btn15('Stop using matching','X41Unlink:'+t.id,'x','link'):'')+'</div>':''}${items.length?`<h3>Open items</h3>${items.map(r=>`<div class="pair log"><span>${esc(r.date)} · ${esc(r.reason)}</span><strong>${gbp(r.v)}</strong></div>`).join('')}`:''}
 <div class="pair"><small>Unexplained</small><strong class="${unexplained(t)?'late':''}">${gbp(left)}</strong></div>${accepted45(t)?`<p>Accepted, within the ${gbp(t.limit45)} limit the close lead set.</p>`:''}
 ${explained(t)&&!accepted45(t)?'<p>These items explain the whole difference. Check each one before sign-off. They carry forward until cleared.</p>':''}
 ${btn15(items.length?'Manage open items':'Explain the difference','X26Show:'+t.id,'list','link')}`
}
function body26(){
 const all=scoped().filter(t=>t.code);
 return `<div class="pair intro9"><div><strong>Balance substantiation</strong><p>Ledger less support, with open items by origin date. Explanations never change balances. A reconciliation can be signed off when its open items explain the whole difference.</p></div>${btn15('Export','X26CSV','download')}</div>
 <div class="surface">${table11(['Account / company','#Ledger','#Support','#Gap','#Open items','#Unexplained','Oldest'],all.map(t=>{
 const a=stats26(t);
 return `<tr><td>${btn15(t.code+' · '+(codes[t.code]||t.name),'X26Show:'+t.id,'','link')}<small>${esc(entities[t.entity])}</small></td>${[t.gl,t.source,a.diff,a.total,a.unexplained].map(n=>num11(gbp(n))).join('')}<td>${a.items.length?a.age+' days':'—'}</td></tr>`
 }).join(''))}</div>`
}
function csv26(){
 return [['Company','Account','Date','Explanation','Amount','Owner','Resolution','Resolved UTC'],...scoped().flatMap(t=>(t.items26||[]).map(r=>[entities[t.entity],t.code,r.date,r.reason,amount(r.v),team[r.by],r.resolution,r.closed]))]
}
function handle26(a,x){
 if(a==='CSV')return csv10('Supporting-items-'+db.period,csv26());
 const [id,k]=x.split('|').map(Number),t=findTask(month(),id);
 if(!t?.code)throw Error('Choose a reconciliation.');
 const edit=db.actor===t.owner&&t.phase<2;
 if(a!=='Show'&&!edit)throw Error('Open as assigned preparer before review.');
 if(a==='Add'){
  const date=val('date26'),reason=val('reason26').trim(),v=money10(val('amount26'));
  if(!dateOK(date)||date>lastDate(db.period)||!reason||!v)throw Error('Enter the original date, signed value and reason.');
  sum9([stats26(t).total,v]);
  (t.items26??=[]).push({date,reason,v,by:db.actor});
  note(month(),t,db.actor,'Open item · '+reason+' · '+gbp(v));persist();render()
 }
 if(a==='Clear'){
  const r=t.items26[k],resolution=val('resolution26'+k).trim();
  if(!resolution||r.closed)throw Error('Explain the resolution.');
  Object.assign(r,{resolution,closed:new Date().toISOString()});
  note(month(),t,db.actor,'Resolved · '+r.reason+' · '+resolution);automate(month());persist();render()
 }
 const st=stats26(t);
 show('Substantiation · '+t.code,`<div class="wp9"><h2>${esc(entities[t.entity])}</h2>${tie9(t,t.source)}
 <div class="tools">${b('Open workpaper','w9Open:'+id,'file')}${b('Open task','open:'+id,'right')}</div>
 <p>${st.aged} items at least 30 days old · Unexplained ${gbp(st.unexplained)}</p>
 ${(t.items26||[]).map((r,i)=>`<div class="log"><strong>${esc(r.date+' · '+r.reason)} · ${gbp(r.v)}</strong>${r.closed?`<p>${esc(r.resolution)}</p>`:edit?input('resolution26'+i,'Resolution and reference')+btn15('Clear item','X26Clear:'+id+'|'+i,'check','link'):''}</div>`).join('')}
 ${edit?`<h3>Record a difference</h3>${input('date26','Origin date',lastDate(db.period),'type="date"')}${input('amount26','Signed GBP',amount(st.unexplained))}${area('reason26','Reason and evidence')}${btn15('Add item','X26Add:'+id,'plus','primary')}`:`<p>Open the task as ${esc(team[t.owner])} to change evidence.</p>`}</div>`)
}
modules16.push({id:'X26',name:'Substantiation',body:body26,handle:handle26})

