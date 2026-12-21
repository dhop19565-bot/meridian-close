
'use strict';
function go25(id){
 const i=modules16.findIndex(m=>m.id===id);
 if(id&&i<0)throw Error('Module unavailable.');
 page=14;view16=i+1;panel.close();render()
}
// An approved adjustment as a two-line journal, for the D365 file, on the accounts and dimensions that were reviewed.
// Without a D365 ledger there are none, and the prepayment account is given when exporting, because Meridian's account may differ.
const prepaid25=r=>r.bal||r.export25?.prepaid||code17(r);
function journal25(r,prepaid=prepaid25(r)){
 const pp=r.kind==='Prepayment',text=[r.vendor,r.invoice].filter(Boolean).join(' '),line=(a,v)=>({a,v,text});
 return {uid:r.uid,e:r.e,p:r.p,date:lastDate(r.p),name:r.kind+' '+r.vendor,lines:pp?[line(r.bal||prepaid,r.value),line(r.led||r.credit,-r.value)]:[...(r.splits?r.splits.map(x=>line(x.led,x.v)):[line(r.led||r.expense,r.value)]),line(r.bal||r.credit,-r.value)],reverse:!pp}
}
function match25(r,reverse=false){
 const p=reverse?nextPeriod(r.p):r.p,sign=reverse?-1:1;
 // D365 exports have no Adjustment ID column, so the reference in the description counts too.
 const data=rows16(db,r.e,p),actual=data.filter(l=>l.adjustment===r.uid||!!l.text&&(l.text.includes(r.uid)||l.text.includes(ref36(r))));
 const expect=journal25(r).lines.map(l=>({a:main36(l.a),v:l.v*sign}));
 // Compared by account, because a split may be posted as one line per account.
 const net=ls=>JSON.stringify([...group11(ls,l=>l.a)].map(([a,g])=>[a,sum9(g.map(l=>l.v))]).sort());
 const date=reverse?p+'-01':lastDate(p);
 const exact=actual.length>1&&actual.length<=expect.length&&actual.every(l=>l.d===date&&l.j===actual[0].j)&&net(actual)===net(expect);
 const status=!data.length?'No extract':!actual.length?'Not found':exact?'Matched':actual.length>expect.length?'Possible duplicate':'Mismatch';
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
const needs25=r=>r.kind==='Prepayment'&&!r.bal;
function exportBox25(){
 const rows=eligible25(period17());
 if(!rows.length)throw Error('No new journals. Check Posting control for prior requests or posted lines.');
 show('Export adjustments',`<div class="wp9"><h2>${rows.length} approved · ${fmt(db.period,true)}</h2><p>Each adjustment exports once, with the reversal of any accrual. Further copies need a reason.</p>
 ${boxD36(rows,'X25ExportD',(rows.some(needs25)?input('prepaid25','Prepayment account in D365',db.d365prepaid||ppCode(db),'maxlength="60"'):'')+(rows.some(r=>!r.led)?'<p>Some adjustments carry main accounts only. If your D365 accounts require dimensions, set default dimensions there or add them to the file.</p>':''))}
 <div class="box"><h3>Another system</h3><p>One plain CSV with every company, preparers and approvers.</p>${btn15('Download CSV','X25ExportAll','download')}</div></div>`)
}
function exportD25(){
 const {rows,journal}=choiceD36(eligible25(period17())),pp=rows.some(needs25),prepaid=pp?val('prepaid25').trim():'';
 if(pp&&!/^[A-Za-z0-9][\w.-]{0,59}$/.test(prepaid))throw Error('Enter the prepayment account used in D365.');
 db.d365journal=journal;if(pp)db.d365prepaid=prepaid;
 fileD36(rows.map(r=>journal25(r,prepaid)),journal,'','adjustments');
 for(const r of rows)r.export25={at:new Date().toISOString(),by:db.actor,journal,...(needs25(r)&&{prepaid})};
 note(month(),null,db.actor,'D365 journal download requested · '+rows.map(ref36).join(', '));finish(rows.length+' adjustment'+(rows.length>1?'s':'')+' exported')
}
function body25(){
 const list=posting25();
 return `<div class="pair intro9"><div><strong>${list.filter(g=>g.exact).length} of ${list.length} postings verified</strong><p>Matched on the Adjustment ID column, or the reference in the line description. Both accounts, signed amounts, date and a single voucher must agree. Reversals are checked next month.</p></div><div class="tools">${glb('Import GL','Import','upload')}${btn15('Download checks','X25CSV','download')}</div></div>
 <div class="surface">${list.map((g,i)=>`<div class="item16"><strong>${esc(g.r.vendor)}<small>${esc(entities[g.r.e])} · ${g.reverse?'Reversal':g.r.kind}</small></strong><div>${g.status}<small>${g.r.export25?'Export requested '+g.r.export25.at.slice(0,10):'No direct export recorded'}</small></div><strong>${gbp(g.r.value)}</strong>${btn15('Trace','X25Show:'+i,'right','link')}</div>`).join('')||'<p class="intro9">Approve an adjustment first. Its reference will appear here.</p>'}</div>`
}
function csv25(){
 return [['Company','Period','Adjustment ID','Type','Expected GBP','Status','Actual vouchers','First export UTC'],...posting25().map(g=>[entities[g.r.e],g.p,g.r.uid,g.reverse?'Reversal':g.r.kind,amount(g.r.value),g.status,[...new Set(g.actual.map(l=>l.j))].join(', '),g.r.export25?.at])]
}
function handle25(a,x){
 if(a==='ExportD')return exportD25();
 if(a==='ExportAll'){export25();return finish('Adjustments exported')}
 if(a==='CSV')return csv10('Posting-checks-'+db.period,csv25());
 const g=posting25()[+x],r=g.r;
 const repeat=!g.reverse&&r.export25&&valid17(r)&&!g.actual.length&&(r.kind!=='Accrual'||!match25(r,true).actual.length);
 if(a==='Repeat'){
  const reason=val('repeat25').trim();if(!repeat||!reason)throw Error('Check the GL first and explain the replacement copy.');
  if(r.export25.journal)fileD36([journal25(r)],r.export25.journal,'COPY-'+ref36(r)+'-','adjustments');else csv10('COPY-'+r.uid,[head17,...lines17([r])]);note(month(),null,db.actor,'Replacement export requested · '+r.uid+' · '+reason);return finish('Replacement copy requested')
 }
 show(g.status,`<div class="wp9"><h2>${esc(r.vendor)}</h2><p>${r.uid} · ${ref36(r)} · ${g.date}</p><h3>Expected</h3>${g.expect.map(l=>`<p>${esc(l.a)} · ${gbp(l.v)}</p>`).join('')}<h3>Imported GL</h3>${g.actual.map(l=>`<p>${esc(l.d+' · '+l.j+' · '+l.a)} · ${gbp(l.v)}</p>`).join('')||'<p>No matching ID in this scope. Check for entries posted without this ID.</p>'}${repeat?area('repeat25','Reason for replacement download')+btn15('Request another copy','X25Repeat:'+x):''}</div>`)
}
modules16.push({name:'Posting control',id:'X25',body:body25,handle:handle25})

