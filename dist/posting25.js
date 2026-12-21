
'use strict';
function go25(id){
 const i=modules16.findIndex(m=>m.id===id);
 if(id&&i<0)throw Error('Module unavailable.');
 page=14;view16=i+1;panel.close();render()
}
function match25(r,reverse=false){
 const p=reverse?nextPeriod(r.p):r.p,pp=r.kind==='Prepayment',dr=pp?'1200':r.expense,cr=r.credit;
 const data=rows16(db,r.e,p),actual=data.filter(l=>l.adjustment===r.uid);
 const expect=[{a:dr,v:reverse?-r.value:r.value},{a:cr,v:reverse?r.value:-r.value}];
 const date=reverse?p+'-01':lastDate(p);
 const exact=actual.length===2&&actual.every(l=>l.d===date&&l.j===actual[0].j)&&expect.every(t=>actual.some(x=>x.a===t.a&&x.v===t.v));
 const status=!data.length?'No extract':!actual.length?'Not found':exact?'Matched':actual.length>2?'Possible duplicate':'Mismatch';
 return {r,p,reverse,date,actual,expect,status,exact}
}
function posting25(){
 return (db.adjust16||[]).filter(r=>scope16().includes(r.e)&&r.status==='approved').flatMap(r=>r.p===db.period?[match25(r)]:r.kind==='Accrual'&&nextPeriod(r.p)===db.period?[match25(r,true)]:[])
}
function eligible25(rows){
 return rows.filter(r=>valid17(r)&&!match25(r).actual.length&&(r.kind!=='Accrual'||!match25(r,true).actual.length)&&!r.export25)
}
function export25(){
 const approved=eligible25(period17());
 if(!approved.length)throw Error('No new journals. Check Posting control for prior requests or posted lines.');
 const lines=lines17(approved);
 csv10('Approved-adjustments-'+db.period,[head17,...lines]);
 for(const r of approved)r.export25={at:new Date().toISOString(),by:db.actor};
 note(month(),null,db.actor,'Journal download requested · '+approved.map(r=>r.uid).join(', '));persist();render()
}
function body25(){
 const list=posting25();
 return `<div class="pair intro9"><div><strong>${list.filter(g=>g.exact).length} of ${list.length} postings verified</strong><p>Map Adjustment ID in the GL. Both accounts, signed amounts, date and a single voucher must agree. Reversals are checked next month.</p></div><div class="tools">${glb('Import GL','Import','upload')}${btn15('Download checks','X25CSV','download')}</div></div>
 <div class="surface">${list.map((g,i)=>`<div class="item16"><strong>${esc(g.r.vendor)}<small>${esc(entities[g.r.e])} · ${g.reverse?'Reversal':g.r.kind}</small></strong><div>${g.status}<small>${g.r.export25?'Export requested '+g.r.export25.at.slice(0,10):'No direct export recorded'}</small></div><strong>${gbp(g.r.value)}</strong>${btn15('Trace','X25Show:'+i,'right','link')}</div>`).join('')||'<p class="intro9">Approve an adjustment first. Its reference will appear here.</p>'}</div>`
}
function csv25(){
 return [['Company','Period','Adjustment ID','Type','Expected GBP','Status','Actual vouchers','First export UTC'],...posting25().map(g=>[entities[g.r.e],g.p,g.r.uid,g.reverse?'Reversal':g.r.kind,amount(g.r.value),g.status,[...new Set(g.actual.map(l=>l.j))].join(', '),g.r.export25?.at])]
}
function handle25(a,x){
 if(a==='CSV')return csv10('Posting-checks-'+db.period,csv25());
 const g=posting25()[+x],r=g.r;
 const repeat=!g.reverse&&r.export25&&valid17(r)&&!g.actual.length&&(r.kind!=='Accrual'||!match25(r,true).actual.length);
 if(a==='Repeat'){
  const reason=val('repeat25').trim();if(!repeat||!reason)throw Error('Check the GL first and explain the replacement copy.');
  csv10('COPY-'+r.uid,[head17,...lines17([r])]);note(month(),null,db.actor,'Replacement export requested · '+r.uid+' · '+reason);return finish('Replacement copy requested')
 }
 show(g.status,`<div class="wp9"><h2>${esc(r.vendor)}</h2><p>${r.uid} · ${g.date}</p><h3>Expected</h3>${g.expect.map(l=>`<p>${esc(l.a)} · ${gbp(l.v)}</p>`).join('')}<h3>Imported GL</h3>${g.actual.map(l=>`<p>${esc(l.d+' · '+l.j+' · '+l.a)} · ${gbp(l.v)}</p>`).join('')||'<p>No matching ID in this scope. Check for entries posted without this ID.</p>'}${repeat?area('repeat25','Reason for replacement download')+btn15('Request another copy','X25Repeat:'+x):''}</div>`)
}
modules16.push({name:'Posting control',id:'X25',body:body25,handle:handle25})

