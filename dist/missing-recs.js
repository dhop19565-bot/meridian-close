'use strict';
// Balance sheet accounts in a trial balance that nobody reconciles. A trial balance does not say which accounts are balance sheet,
// so the first digit decides what is listed (workspace setting recPrefix, 1 to 3 unless changed) and a person confirms the list.
// Rows are {e, code, name, gl}. Both the Group TB import and the D365 trial balance check use this.
let missing37=null;
const prefixes37=()=>db.recPrefix||'1,2,3';
function missingRecs37(m,rows){
 const has=new Set(m.tasks.filter(t=>t.code).map(t=>t.entity+'/'+t.code)),out={rows:[],zero:0,badCode:0};
 for(const r of rows){
  if(has.has(r.e+'/'+r.code))continue;
  if(!/^[1-9]\d{0,9}$/.test(String(r.code))){out.badCode++;continue}
  if(!r.gl){out.zero++;continue}
  out.rows.push({...r,code:Number(r.code)})
 }
 return out
}
function groupRows37(text){
 const {map,columns}=readTB(text),rows=[];
 for(const [code,row] of map)entities.forEach((_,e)=>{
  const v=columns[e]>0?row[columns[e]]:'';
  if(v!=='')rows.push({e,code,name:row[0].trim().split(/\s+/).slice(1).join(' '),gl:pennies(v)})
 });
 return rows
}
const listed37=(found,prefix)=>{const starts=prefix.split(',');return found.rows.filter(r=>starts.some(s=>String(r.code).startsWith(s)))};
function openMissing37(found,source){
 missing37={w:db,p:db.period,found,source};
 const rows=listed37(found,prefixes37()),other=found.rows.length-rows.length;
 missing37.rows=rows;
 show('Accounts without a reconciliation',`<div class="wp9"><h2>${rows.length} balance sheet account${rows.length===1?'':'s'} not reconciled · ${fmt(db.period,true)}</h2>
 <p>Untick anything that does not need a reconciliation. Each new one starts with its ledger balance from ${esc(source)} and no support, and carries into later months.</p>
 ${input('prefix37','Balance sheet accounts start with',prefixes37())}<div class="tools">${b('Update list','missing37List','refresh')}</div>
 ${rows.map((r,i)=>`<label class="ack9"><input id="missing37${i}" type="checkbox" checked><span>${esc(entities[r.e]+' · '+r.code+' '+r.name)} <b>${gbp(r.gl)}</b></span></label>`).join('')}
 ${other?`<p>${other} account${other>1?'s start':' starts'} with another number and ${other>1?'are':'is'} not listed.</p>`:''}
 ${found.zero?`<p>${found.zero} with a zero balance not listed.</p>`:''}
 ${found.badCode?`<p class="warn">${found.badCode} account${found.badCode>1?'s':''} skipped: reconciliations need a number of 1–10 digits with no leading zero.</p>`:''}
 ${rows.length?`<div class="cols">${pick4('prep37','Preparer',team,db.actor)}${pick4('review37','Reviewer',team,(db.actor+1)%team.length)}</div>${input('bd37','Business days from month end','2','type="number" min="-25" max="25"')}
 <p>The entity sign-off task does not wait for these unless you add them to its dependencies.</p>${b('Create reconciliations','missing37Create','plus','primary')}`:''}</div>`)
}
function createMissing37(rows,owner,reviewer,bd){
 const m=month();
 if(!rows.length)throw Error('Select at least one account.');
 if(!team[owner]||!team[reviewer]||owner===reviewer)throw Error('Choose a separate reviewer.');
 if(!Number.isInteger(bd)||Math.abs(bd)>25)throw Error('Choose a whole number from −25 to 25.');
 if(rows.some(r=>m.tasks.some(t=>t.entity===r.e&&t.code===r.code)))throw Error('Some of these now have a reconciliation. Check the trial balance again.');
 for(const r of rows){
  const t=configure(m,db.actor,{name:((r.name||'Account '+r.code)+' reconciliation').slice(0,110),desc:'Agree the ledger balance to independent support and explain any difference.',entity:r.e,code:r.code,owner,reviewer,prepMins:30,reviewMins:15,auto:true,bd,due:deadline(db.period,bd),deps:[]});
  saveEvidence(m,t,db.actor,r.gl,null,'',true)
 }
 return rows.length
}
function handleMissing37(a){
 const s=missing37;
 if(!s||s.w!==db||s.p!==db.period)throw Error('Check the trial balance again.');
 if(a==='Open')return openMissing37(s.found,s.source);
 if(a==='List'){
  const prefix=val('prefix37').replace(/\s/g,'').replace(/,+$/,'');
  if(!/^[1-9]\d{0,9}(,[1-9]\d{0,9})*$/.test(prefix))throw Error('Use the first digits of the account numbers, separated by commas, for example 1,2,3.');
  db.recPrefix=prefix;persist();return openMissing37(s.found,s.source)
 }
 if(a==='Create'){
  const raw=val('bd37').trim(),n=createMissing37(s.rows.filter((_,i)=>$('#missing37'+i).checked),+val('prep37'),+val('review37'),raw?Number(raw):NaN);
  missing37=null;page=1;entity=-1;clearFilters();return finish(n+' reconciliation'+(n>1?'s':'')+' created')
 }
}
// Offers the list from a trial balance screen. Returns the button, or nothing when every listed account is covered.
function offer37(rows,source){
 const found=missingRecs37(month(),rows),n=listed37(found,prefixes37()).length;
 missing37={w:db,p:db.period,found,source,rows:[]};
 return found.rows.length?`<p>${n} balance sheet account${n===1?' has':'s have'} no reconciliation.</p>${b('Review accounts without a reconciliation','missing37Open','list')}`:''
}
