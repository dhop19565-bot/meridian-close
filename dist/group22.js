
'use strict';
function consolidation22(){
 const balances=new Map(),p=db.period,missing=[],issues=[],scope=entities.map((_,i)=>i);
 const account=a=>{if(!balances.has(a))balances.set(a,{a,net:0,adjust:0,split:entities.map(()=>0)});return balances.get(a)};
 for(const e of scope){
  const lines=rows16(db,e,p);
  if(!lines.length)missing.push(entities[e]);
  else if(totals10(lines).net)issues.push(entities[e]);
  for(const r of lines){const b=account(r.a);b.net+=r.v;b.split[e]+=r.v}
 }
 const pairs=pairs18(),ready=!missing.length&&!issues.length&&scope.length>1;
 const key=g=>key11(p,icCodes18(),g.key,...[g.e,g.partner].map(e=>db.gl10?.data[e+'/'+p]?.id));
 const applied=[];
 for(const g of pairs){
  g.token=key(g);g.included=ready&&g.matched&&!!db.eliminate22?.[g.token]?.enabled;
  if(g.included)for(const r of g.lines){account(r.a).adjust-=r.v;applied.push({...r,v:-r.v})}
 }
 const rows=Array.from(balances.values()).sort((a,b)=>a.a.localeCompare(b.a));
 for(const r of rows){r.group=r.net+r.adjust;if(![r.group,r.net,r.adjust,...r.split].every(Number.isSafeInteger))throw Error('Group totals exceed supported precision.')}
 return {ready,pairs,applied,rows,missing,issues}
}
function groupFile22(d){
 const title='Group activity   /   '+db.period+'   /   GBP';
 return book9({name:'Group',title,sub:'Signed period movements. Only selected reciprocal balances are eliminated. No changes to company ledgers.',widths:[22,...entities.map(()=>25),23,22,23],head:['Account',...entities,'Combined','Adjustment','Group activity'],rows:d.rows.map(r=>[r.a,...r.split,r.net,r.adjust,r.group])},
 {name:'Matches',title,sub:'One line per intercompany posting. Zero adjustment where omitted.',widths:[34,34,22,18,23,18,22,24,22],head:['Company','Counterparty','Reference','Account','Voucher','Signed GBP','Adjustment','Match','Selected by'],rows:d.pairs.flatMap(g=>g.lines.map(r=>[entities[r.e],r.party,r.ref,r.a,r.j,r.v,g.included?-r.v:0,g.status,g.included?team[db.eliminate22[g.token].by]:'']))})
}
function body22(){
 const d=consolidation22();
 return `<div class="pair intro9"><div><strong>Group activity · All ${entities.length} companies</strong><p>GBP movements only. Select exact reciprocal matches to model eliminations. No ERP entries are made.</p></div>${d.ready?btn15('Group workbook','GExport','download'):''}</div>
 ${!d.ready?`<p class="warn">Requires two or more companies with balanced extracts. Missing ${esc(d.missing.join(', ')||'none')} · Unbalanced ${esc(d.issues.join(', ')||'none')}</p>`:''}
 <div class="surface">${d.pairs.map((g,i)=>`<div class="item16"><strong>${esc(g.ref)}<small>${esc(entities[g.e])} ↔ ${esc(entities[g.partner]||'?')}</small></strong><span>${gbp(Math.abs(sum9(g.lines.filter(l=>l.e===g.e).map(l=>l.v))))}</span><span>${g.included?'Included':g.status}</span>${d.ready&&g.matched?btn15(g.included?'Undo':'Eliminate','GSelect:'+i,'','link'):'Excluded'}</div>`).join('')||'<p class="intro9">No matching account activity.</p>'}</div>
 <div class="surface">${table11(['Account','#Combined','#Elimination','#Group activity'],d.rows.map(r=>`<tr><td>${esc(r.a)}</td>${[r.net,r.adjust,r.group].map(n=>num11(gbp(n))).join('')}</tr>`).join(''))}</div>`
}
function handle22(a,x){
 const d=consolidation22();if(!d.ready)throw Error('Resolve missing or unbalanced ledgers first.');
 if(a==='Export')return fileOut('Group-'+db.period+'.xlsx',groupFile22(d),xType);
 const g=d.pairs[+x];if(!g?.matched)throw Error('Select a matched pair.');
 (db.eliminate22??={})[g.token]={enabled:!g.included,by:db.actor,at:new Date().toISOString()};
 note(month(),null,db.actor,(g.included?'Removed':'Selected')+' group elimination · '+g.ref);persist();render()
}
modules16.push({id:'G',name:'Group',body:body22,handle:handle22})

