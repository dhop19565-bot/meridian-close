
'use strict';
// Second reviewer on journals and adjustments: the picker, and reading it back.
const pick47=(id,r)=>`<label>Second reviewer${db.secondFrom47?' · needed from '+gbp(db.secondFrom47):''}<select id="${id}">${opt('','None',r?.reviewer2??'')+options(team,r?.reviewer2??-1)}</select></label>`;
function read47(id,owner,reviewer,value){
 const v=val(id),n=v?+v:null;
 if(n!==null&&(!team[n]||rolesClash(owner,reviewer,n)))throw Error('The second reviewer must be a third person.');
 if(n===null&&needsSecond(db,value))throw Error('Amounts of '+gbp(db.secondFrom47)+' or more need a second reviewer.');
 return n
}
const names47=r=>esc(team[r.owner])+' → '+esc(reviewerNames(r));
const approve47=r=>second(r)!==null&&!r.first44?'Pass to '+team[r.reviewer2]:'Approve';
const period17=()=> (db.adjust16||[]).filter(r=>r.p===db.period&&r.status!=='excluded'&&scope16().includes(r.e));
const stale17=r=>r.src!==rev16(db,r.e,r.p);
// The account the prepayment schedule is on, in the adjustment's own month.
const code17=r=>String(ppFor(db,db.months[r.p]||month(),r.e)?.code||ppCode(db));
function linked17(r){
 const t=ppFor(db,month(),r.e);
 return t?.pp?.items.find(x=>x.uid===r.uid&&x.status==='accepted')
}
function valid17(r){
 if(r.status!=='approved'||stale17(r))return false;
 if(r.kind==='Accrual')return true;
 const s=linked17(r);
 return !!s&&['net','start','end','vendor','invoice','basis','expense','voucher'].every(k=>s[k]===r[k])
}
function state17(r){
 if(r.status==='retired')return 'Retired';
 if(r.status==='returned')return 'Returned';
 if(stale17(r)||r.status==='approved'&&!valid17(r))return 'Recheck';
 return r.status==='submitted'?'Awaiting review':'Approved'
}
function lines17(rows,reversals=true){
 const lines=[];
 for(const r of rows){
  if(!valid17(r))continue;
  const pp=r.kind==='Prepayment',dr=pp?code17(r):r.expense,cr=r.credit;
  function pair(date,d,c,kind){
   for(const [account,debit,credit] of [[d,r.value,0],[c,0,r.value]])lines.push([date,entities[r.e],r.uid,kind,r.vendor,r.invoice||'',account,amount(debit),amount(credit),team[r.owner],reviewerNames(r),r.note])
  }
  pair(lastDate(r.p),dr,cr,r.kind);
  if(!pp&&reversals)pair(nextPeriod(r.p)+'-01',cr,dr,'Reversal')
 }
 return lines
}
const head17=['Date','Company','Adjustment ID','Type','Supplier','Invoice','Account','Debit','Credit','Prepared by','Approved by','Evidence'];
function decide17(r,accept,reason){
 if(r.status!=='submitted'||reviewerNow(r)!==db.actor||r.owner===db.actor||!period17().includes(r))throw Error('Use the assigned independent reviewer.');
 if(accept&&stale17(r))throw Error('The GL changed. Return this proposal and rescan.');
 if(!accept&&!reason.trim())throw Error('Explain why this needs changes.');
 if(accept&&firstReview47(db,r,r.value,db.actor)){note(month(),null,db.actor,'First review done · '+r.vendor+' · '+gbp(r.value)+' · now with '+team[r.reviewer2]+(reason.trim()?' · '+reason:''));return}
 if(accept&&r.kind==='Prepayment'){
  const t=ppFor(db,month(),r.e);
  if(!t||t.map9||t.link9||!t.pp&&(t.source!=null||t.proof))throw Error('Start the prepayments schedule on account '+(t?.code||ppCode(db))+' first.');
  ppCheck(t,r,r.p,db);
  if(t.pp?.items.some(x=>x.status==='pending'&&ppKey(x)===ppKey(r)))throw Error('Resolve the duplicate pending invoice in Prepayments first.');
  if(calc16(r,r.p)!==r.value)throw Error('Recalculate the working first.');
  t.pp??={items:[],versions:[]};t.auto=false;
  t.pp.items.push({...structuredClone(r),status:'accepted',reviewedBy:db.actor,desk17:true});
  refreshPP(month(),t,r.p,db.actor,'Approved deferral '+r.invoice);syncLater(db,t,r.p)
 }
 if(!accept)r.first44=null;
 Object.assign(r,{status:accept?'approved':'returned',decision:reason,when:new Date().toISOString()});
 note(month(),null,db.actor,r.status+' · '+r.vendor+' · '+gbp(r.value)+' · '+reason)
}
function journals17(){
 const rows=period17(),eligible=rows.filter(valid17);
 return `<div class="pair intro9"><div><strong>${eligible.length} approved adjustments</strong><p>Exports include approved entries in scope and next-month accrual reversals. Upload each journal once. Deferrals also appear in Prepayments.</p></div>${eligible25(rows).length?btn15('Export new journals','JExport','download','primary'):''}</div>
 <div class="surface">${rows.map(r=>`<div class="item16"><div><strong>${esc(r.vendor)}</strong><small>${esc(entities[r.e])} · ${r.kind}</small></div><div>${state17(r)}<small>${names47(r)}</small></div><strong>${gbp(r.value)}</strong>${btn15('Open','JOpen:'+db.adjust16.indexOf(r),'right','link')}</div>`).join('')||'<p class="intro9">Submit a proposal from Adjustments to start a review.</p>'}</div>`
}
function open17(i){
 const r=db.adjust16[i],can=reviewerNow(r)===db.actor&&r.status==='submitted';
 show('Review journal · '+entities[r.e],`<div class="wp9"><h2>${esc(r.vendor)} · ${gbp(r.value)}</h2><p>${state17(r)} · Prepared by ${esc(team[r.owner])} · ${esc(r.p)}${r.first44?' · First review by '+esc(team[r.first44.by]):''}</p>
 <div class="tie9"><div><small>Debit</small>${esc(r.splits?r.expense+' · '+r.splits.length+' lines':r.kind==='Accrual'?r.led||r.expense:r.bal||code17(r))}</div><div><small>Credit</small>${esc(r.kind==='Accrual'?r.bal||r.credit:r.led||r.credit)}</div><div><small>Difference</small>£0.00</div></div>
 ${r.splits?`<h3>Debit split</h3>${r.splits.map(x=>`<div class="pair log"><span>${esc(x.led)}</span><strong>${gbp(x.v)}</strong></div>`).join('')}`:''}${r.bal&&unknown16(db,r.e,r.bal)?`<p class="warn">${esc(unknown16(db,r.e,r.bal))}</p>`:''}<p>${esc(r.note)}</p>${r.kind==='Prepayment'?`<p>${esc(r.invoice)} · ${r.start} to ${r.end} · ${r.basis} · ${gbp(r.net)}</p><p>${esc(r.text)}</p>`:`<p>Three-month estimate ${gbp(Math.round(r.values.reduce((a,v)=>a+v,0)/3))} · Reverses ${nextPeriod(r.p)}-01</p>`}
 ${r.history.map(x=>`<div class="pair log"><span>${esc(x.d+' · '+x.j+' · '+(x.text||''))}</span><strong>${gbp(x.v)}</strong></div>`).join('')}
 ${r.file?btn15('Original invoice','JFile:'+i,'download'):''}
 ${state17(r)==='Recheck'?'<p class="warn">Inputs changed. Export blocked. Review the latest ledger and workpaper separately. Check already exported entries before making corrections.</p>':''}
 ${r.status==='approved'&&!valid17(r)?(db.actor===r.reviewer?area('retire17','Reason for retiring this export · review any outstanding schedule separately')+btn15('Retire stale export','JRetire:'+i):btn15('Switch to '+team[r.reviewer],'JSwitch:'+i,'people')):''}
 ${can?area('reply17','Review note')+`<div class="tools">${btn15('Return','JReturn:'+i)}${stale17(r)?'':btn15(approve47(r),'JApprove:'+i,'check','primary')}</div>`:r.status==='submitted'?btn15('Switch to '+team[reviewerNow(r)],'JSwitch:'+i,'people'):`<p>${esc(r.decision)} · ${esc(reviewerNames(r))}</p>`}</div>`)
}
function handle17(a,x){
 if(a==='Export')return exportBox25();
 const r=db.adjust16[+x];if(!period17().includes(r))throw Error('Select the original scope.');
 if(a==='Retire'){
  const reason=val('retire17').trim();
  if(!reason||r.status!=='approved'||valid17(r)||r.reviewer!==db.actor)throw Error('Only the assigned reviewer can retire stale approval with a reason.');
  r.status='retired';r.decision+=' · Retired: '+reason;
  note(month(),null,db.actor,'Retired stale journal '+r.vendor+' · '+reason);return finish('Journal retired · review any related schedule separately')
 }
 if(a==='File')return original(r.file).then(bytes=>fileOut(r.file.name,bytes,'application/octet-stream'));
 if(a==='Switch'){actAs(r.status==='submitted'?reviewerNow(r):r.reviewer);persist();render();return open17(+x)}
 if(a==='Open')return open17(+x);
 if(['Approve','Return'].includes(a)){decide17(r,a==='Approve',val('reply17'));finish('Decision saved · no posting made')}
}
modules16.push({name:'Approvals',id:'J',body:journals17,handle:handle17})

