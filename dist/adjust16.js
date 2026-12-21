
'use strict';
const modules16=[];
let view16=0,queue16=[],draft16=null;
const periods16=p=>{const a=[p];while(a.length<4)a.push(previous10(a.at(-1)));return a};
const rows16=(w,e,p)=>w.gl10?.data[e+'/'+p]?.rows||[];
const rev16=(w,e,p)=>periods16(p).map(m=>w.gl10?.data[e+'/'+m]?.id||0).join('/');
const scope16=()=>entities.map((_,i)=>i).filter(i=>entity<0||i===entity);
const norm16=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const settings16=w=>w.policy16||{prefix:'5,6,7,8',min:250000,credit:'2100',basis:'daily'};
// D365 GL exports have no supplier column, so repeated descriptions stand in for one, without references, numbers and month names.
const months16=/^(jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec|january|february|march|april|august|september|october|november|december)$/i;
const party16=text=>String(text||'').replace(/^MJ[A-Z0-9]{10}\s+/,'').split(/\s+/).filter(t=>!/\d/.test(t)&&!months16.test(t.replace(/[^a-z]/gi,''))).join(' ').replace(/^[\s\W]+|(\s+(to|from|for|until|period))+$|[\s\-–:,]+$/gi,'').slice(0,80);
const who16=(w,l)=>l.party||(w.gl10?.d365codes&&l.v>0?party16(l.text):'');
// Cost by account and dimensions, largest first.
const led16=lines=>[...group11(lines,l=>l.led||l.a)].map(([led,g])=>({led,v:sum9(g.map(l=>l.v))})).sort((a,b)=>b.v-a.v);
// Shares an amount over weights in whole pennies. Pennies lost to rounding go to the largest remainders, so the parts add up exactly.
function share16(value,rows){
 const total=rows.reduce((n,r)=>n+BigInt(r.v),0n);
 const parts=rows.map((r,i)=>{const x=BigInt(value)*BigInt(r.v);return {i,led:r.led,v:Number(x/total),rest:x%total}});
 const left=value-parts.reduce((n,r)=>n+r.v,0);
 for(const r of [...parts].sort((a,b)=>a.rest===b.rest?a.i-b.i:a.rest>b.rest?-1:1).slice(0,left))r.v++;
 return parts.filter(r=>r.v).map(({led,v})=>({led,v}))
}
function candidates16(w,e,p){
 const policy=settings16(w),now=rows16(w,e,p),src=rev16(w,e,p),out=[];
 if(!now.length)return out;
 const who=l=>who16(w,l),valid=r=>r.v>0&&who(r)&&policy.prefix.split(',').some(k=>r.a.startsWith(k.trim()));
 const key=r=>JSON.stringify([same11(who(r))||norm16(who(r)),r.a]);
 const previous=periods16(p).slice(1).map(m=>group11(rows16(w,e,m).filter(valid),key));
 const existing=new Set(now.filter(who).map(key));
 const accepted=w.months[p]?.tasks.find(t=>t.entity===e&&t.pp)?.pp?.items||[];
 for(const [k,group] of previous[0]){
  if(existing.has(k)||!previous.every(g=>g.has(k)))continue;
  const r=group[0],history=previous.map(g=>g.get(k)),values=history.map(lines=>totals10(lines).net);
  const value=Math.round(values.reduce((a,b)=>a+b,0)/3);
  if(value<policy.min||!Number.isSafeInteger(value))continue;
  const code=led16(history[0]);
  const warning=[now.some(x=>x.a===r.a&&!x.party&&!(w.gl10?.d365codes&&x.text)||x.a===policy.credit&&norm16(x.party)===norm16(who(r)))&&'Possible current accrual or uncoded supplier. Check the ledger.',code.length>1&&'Split across '+code.length+' sets of dimensions, like last month.'].filter(Boolean).join(' ');
  out.push({id:key11(e,p,'acc',k),kind:'Accrual',e,p,src,vendor:who(r),expense:r.a,led:code[0].led,...(code.length>1&&{weights:code}),value,credit:policy.credit,history:history.flat(),values,warning,reason:new Set(values).size===1?'Same cost for three months':'Three-month mean'})
 }
 // The wording can change every month while the amount does not: one line for exactly this amount on this account in each of the last
 // three months, none this month, and not already suggested by name.
 const cost=l=>l.v>=policy.min&&policy.prefix.split(',').some(k=>l.a.startsWith(k.trim())),fixed=l=>JSON.stringify([l.a,l.v]),byValue=periods16(p).slice(1).map(m=>group11(rows16(w,e,m).filter(cost),fixed)),paid=new Set(now.filter(cost).map(fixed)),named=new Set(out.flatMap(r=>r.history));
 for(const [k,[r]] of byValue[0]){
  const history=byValue.map(g=>g.get(k)||[]);
  if(paid.has(k)||history.some(g=>g.length!==1)||named.has(r))continue;
  if(new Set(history.map(g=>key(g[0]))).size===1)continue;
  out.push({id:key11(e,p,'acc','amount',k),kind:'Accrual',e,p,src,vendor:who(r)||r.text||'Unnamed cost',expense:r.a,led:r.led||r.a,value:r.v,credit:policy.credit,history:history.flat(),values:history.map(()=>r.v),warning:'The descriptions differ each month, so check these are one supplier.',reason:'Same amount for three months'})
 }
 for(const [i,r] of now.entries()){
  if(!valid(r)||r.v<policy.min||!r.ref)continue;
  const span=detectDates(r.text||'');
  if(!span.end&&!/\b(annual|prepaid|policy|insurance|licen[cs]e|subscription|cover|quarterly|service period)\b/i.test(r.text||''))continue;
  if(span.end&&span.end<=lastDate(p))continue;
  const item={vendor:who(r),led:r.led||r.a,invoice:r.ref,voucher:r.j,net:r.v,expense:r.a,posted:p,start:span.start,end:span.end,basis:policy.basis,text:r.text||''};
  const id=key11(e,p,'pp',ppKey(item));
  if(accepted.some(x=>x.status!=='excluded'&&ppKey(x)===ppKey(item))||out.some(x=>x.id===id))continue;
  const split=now.some((x,j)=>j!==i&&valid(x)&&norm16(who(x))===norm16(who(r))&&norm16(x.ref)===norm16(r.ref));
  const monthly=item.basis==='monthly'&&span.end&&(span.start.slice(-2)!=='01'||span.end!==lastDate(span.end.slice(0,7)));
  out.push({...item,e,p,id,kind:'Prepayment',src,value:span.end&&!monthly?calc16(item,p):null,credit:r.a,history:[r],reason:span.end?'Future service period':'Confirm service dates',blocked:split,warning:split?'Multiple expense lines for this invoice. Resolve the split in Prepayments.':monthly?'Use daily allocation for partial months.':''})
 }
 return out
}
function lab16(){
 const label='Close lab';
 let i=book.spaces.findIndex(w=>w.lab16);
 if(i<0){
  const w=createSpace(label,'2026-12','Harbour Estates\nNorthgate Property','Darcy Hopkinson\nMaya Patel\nOliver Reed',false);
  w.lab16=true;w.policy16={...settings16(w),basis:'monthly'};
  const header=['Company','Date','Voucher','Account','Account name','Amount','Supplier','Invoice','Description','Posted by','Approved by','Source'];
  const lines=[header];let n=0;
  function add(e,p,dr,cr,v,vendor,text,ref='',date='12'){
   const j='JE-'+(++n),names={1000:'Bank',1100:'Trade debtors',1300:'Intercompany receivable',2300:'Intercompany payable',2200:'Suppliers',4000:'Rent',6100:'Security',6200:'Insurance',6300:'Utilities',6400:'Management fees',6500:'Cleaning'};
   for(const [a,b] of [[dr,v],[cr,-v]])lines.push([w.companies[e],p+'-'+date,j,String(a),names[a],String(b),vendor,ref,text,'Oliver Reed','Maya Patel','Invoice'])
  }
  for(const [idx,p] of periods16(w.period).entries()){
   if(idx){add(0,p,6100,2200,15000,'Civic Security','Monthly security');add(0,p,6300,2200,28000-idx*2000,'Harbour Energy','Utilities');add(0,p,6400,2200,50000,'Summit Management','Management fee')}
   add(0,p,6500,2200,8000,'Sparkle','Monthly cleaning');add(0,p,1000,4000,160000,'Tenant A','Rent received');
   add(1,p,1000,4000,85000,'Tenant B','Rent received')
  }
  add(0,w.period,6200,2200,120000,'Example Insurance','Policy period: 01/12/2026 to 30/11/2027','POL-120');
  add(0,w.period,1300,1000,20000,w.companies[1],'Group funding','IC-101');
  add(1,w.period,1000,2300,20000,w.companies[0],'Group funding','IC-101');
  add(0,w.period,1300,1000,4500,w.companies[1],'Recharge','IC-102');
  const grid=grid10(lines),groups=stage10(w,grid,suggest10(header));
  apply10(w,{groups,w,actor:0,period:w.period,rev:0,name:'Close lab · fictional GBP ledger'});
  book.spaces.push(w);i=book.spaces.length-1
 }
 bindSpace(i);entity=-1;view16=0;page=14;clearFilters();finish('Opened Close lab · separate sample workspace')
}
function desk16(){
 const waiting=(db.adjust16||[]).filter(r=>r.status==='submitted'&&r.p===db.period&&scope16().includes(r.e)).length;
 const list=['Adjustments',...modules16.map(m=>m.name+(m.id==='J'&&waiting?' ('+waiting+')':''))];
 return `<div class="gl11 desk16">${db.lab16?'<div class="pair lab24"><div><strong>Close lab · Fictional data</strong><small>Start with Example Insurance, then open Approvals and switch to the reviewer. Use Workspace settings to return.</small></div>'+b('Workspaces','settings','','link')+'</div>':''}${tabs30(list)}${view16?modules16[view16-1].body():adjust16()}</div>`
}
function adjust16(){
 const all=scope16().flatMap(e=>candidates16(db,e,db.period));
 queue16=all.filter(r=>!db.adjust16?.some(a=>a.id===r.id&&a.src===r.src&&a.status!=='returned'));
 const skipped=(db.adjust16||[]).filter(r=>r.p===db.period&&scope16().includes(r.e)&&r.status==='excluded');
 const count=kind=>queue16.filter(r=>r.kind===kind).reduce((s,r)=>s+(r.blocked?0:r.value||0),0);
 return `<section class="intro9 pair"><div><strong>Review potential adjustments</strong><p>Each scan checks supplier history and future service dates. No journals are posted.</p></div><div class="tools">${btn15('Scan again','Scan','refresh')}${btn15('Detection rules','Rules','grid')}</div></section>
 <div class="stats11 surface">${[['Suggestions',queue16.length],['Possible accruals',gbp(count('Accrual'))],['Possible deferrals',gbp(count('Prepayment'))],['Minimum',gbp(settings16(db).min)]].map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>
 <section class="surface">${queue16.length?queue16.map((r,i)=>`<div class="item16"><div><strong>${esc(r.vendor)}</strong><small>${esc(entities[r.e])} · ${esc(r.expense)} · ${r.kind}</small></div><div>${esc(r.reason)}<small>${esc(r.warning||r.invoice||'No named posting this month')}</small></div><strong>${r.blocked?'Check split':gbp(r.value)}</strong>${btn15('Review','Review:'+i,'right','link')}</div>`).join(''):`<div class="empty10"><h2>No outstanding suggestions</h2><p>Use the sample workspace or import a full GL. Recurring cost checks need three prior months plus this month. Include supplier names, invoice references and descriptions.</p><div class="tools">${service4?.access||db.lab16?'':btn15('Open Close lab','Lab','grid','primary')}${glb('Import GL','Import','upload')}</div></div>`}</section>
 <p>Estimates exclude unresolved splits and undated invoices. Verify services were received, check late invoices, contracts, disposals and existing journals before submitting.</p>
 ${skipped.length?`<details><summary>Excluded · ${skipped.length}</summary>${skipped.map(r=>`<p>${esc(r.vendor)} · ${esc(r.note)} ${btn15('Restore','Restore:'+db.adjust16.indexOf(r),'','link')}</p>`).join('')}</details>`:''}`
}
// D365 accounts for the exported journal. The expense side keeps its main account, because GL checks compare main accounts.
const balance16=(w,r)=>r.kind==='Prepayment'?w.d365prepaid||String(ppFor(w,w.months[r.p],r.e)?.code||ppCode(w)):w.d365accrual||r.credit;
function unknown16(w,e,account){
 const rows=Object.entries(w.gl10?.data||{}).filter(([k])=>k.startsWith(e+'/')).flatMap(([,d])=>d.rows),main=account.split('-')[0];
 return rows.some(l=>l.a===main)?'':main+' is not in the imported ledger for this company. Check it exists in D365.'
}
const fields16=r=>db.gl10?.d365codes?`${r.weights?`<label>Expense split in D365 · account, last month’s cost<textarea id="split16" rows="${Math.min(8,r.weights.length+1)}" maxlength="4000" spellcheck="false">${esc(r.weights.map(x=>x.led+'\t'+amount(x.v)).join('\n'))}</textarea></label><p>The accrual is shared in proportion to these amounts. Edit or remove lines to change it.</p>`:''}<div class="cols">${r.weights?'':input('led16','Expense account in D365',r.led||r.expense,'maxlength="60"')}${input('bal16',(r.kind==='Prepayment'?'Prepayment':'Accrual')+' account in D365',balance16(db,r),'maxlength="60"')}</div><p>Include dimensions in your D365 order, for example 602200-BU10-FIN.${[unknown16(db,r.e,balance16(db,r)),schedule16(db,r)].filter(Boolean).map(x=>' <b>'+esc(x)+'</b>').join('')}</p>`:'';
// The schedule supports one account, so a deferral posted to another would leave a difference there.
const schedule16=(w,r)=>{const t=r.kind==='Prepayment'&&ppFor(w,w.months[r.p],r.e);return t?.pp&&balance16(w,r).split('-')[0]!==String(t.code)?'The prepayments schedule is on account '+t.code+'. Post to that account, or the reconciliation will show a difference.':''};
function accounts16(item){
 if(!db.gl10?.d365codes)return item;
 const bal=val('bal16').trim(),pp=item.kind==='Prepayment',ok=/^[A-Za-z0-9][\w.-]{0,59}$/;
 const {weights,...rest}=item,rows=weights?val('split16').split(/\r?\n/).filter(x=>x.trim()).map((x,i)=>{
  const m=/^\s*([^\s,;]+)(?:\t|[,;]|\s)\s*(.+)$/.exec(x);let v=0;try{v=m?money10(m[2]):0}catch{}
  if(!(v>0))throw Error('Split line '+(i+1)+' needs an account and a positive amount.');
  return {led:m[1],v}
 }):[{led:val('led16').trim(),v:1}];
 if(!rows.length||rows.length>50||new Set(rows.map(r=>r.led)).size!==rows.length)throw Error('Use 1 to 50 split lines, each account once.');
 const led=rows.reduce((a,b)=>b.v>a.v?b:a).led;
 if(!rows.every(r=>ok.test(r.led))||!ok.test(bal))throw Error('Enter both D365 accounts, up to 60 characters.');
 if(rows.some(r=>r.led.split('-')[0]!==item.expense))throw Error('Keep the expense on main account '+item.expense+'. Only the dimensions can change.');
 if(bal.split('-')[0]===item.expense)throw Error('Use a balance sheet account for the other side.');
 return {...rest,led,bal,...(rows.length>1&&{splits:share16(item.value,rows)}),...(!pp&&{credit:bal.split('-')[0]})}
}
function review16(i){
 const r=queue16[i],pp=r.kind==='Prepayment';
 draft16={r,w:db,actor:db.actor};
 show('Adjustment · '+entities[r.e],`<div class="wp9 gl11"><h2>${esc(r.vendor)}</h2><p>${r.kind} · Account ${esc(r.expense)} · ${esc(r.reason)}</p>
 ${r.warning?`<div class="warn">${esc(r.warning)}</div>`:''}
 ${r.history.map(x=>`<div class="pair log"><div>${esc(x.d)} · ${esc(x.j)}<small>${esc(x.text)}</small></div><strong>${gbp(x.v)}</strong></div>`).join('')}
 ${pp?`<div class="cols">${input('from16','Service from',r.start,'type="date"')}${input('to16','Service to',r.end,'type="date"')}</div>${pick4('basis16','Allocation',{daily:'Inclusive days',monthly:'Equal complete months'},r.basis)}
 <label>Optional invoice · PDF or text<input id="invoice16" type="file" accept=".pdf,.txt"></label>${area('source16','Invoice text or ledger description',r.text)}
 <div class="tools">${btn15('Read dates locally','Read')}${service4?.ai?btn15('Send text to OpenAI for dates','AI'):''}${btn15('Recalculate','Calc','refresh')}</div><p id="result16">${gbp(r.value)} to defer</p>`:`<p>Mean of ${r.values.map(gbp).join(', ')}. No matching supplier on this account in ${fmt(r.p,true)}.</p>${input('value16','Estimated accrual (£)',amount(r.value))}`}
 ${fields16(r)}${area('reason16','Basis and evidence reference, or reason to exclude')}${pick4('review16','Reviewer',team,db.actor===db.lead?(db.actor+1)%team.length:db.lead)}${pick47('second16')}
 <label class="ack9"><input type="checkbox" id="ack16">I checked the source, coverage, cut-off and existing entries.</label>
 <div class="tools">${btn15('Exclude','Exclude')}${r.blocked?'':btn15('Submit for review','Submit','check','primary')}</div></div>`)
}
function checked16(r){
 const item={...r,start:val('from16'),end:val('to16'),basis:val('basis16'),text:val('source16')};
 const issue=validItem(item);if(issue)throw Error(issue);
 if(item.basis==='monthly'&&(item.start.slice(-2)!=='01'||item.end!==lastDate(item.end.slice(0,7))))throw Error('Use daily allocation for partial months.');
 if(item.end<=lastDate(r.p))throw Error('No future coverage.');
 item.value=calc16(item,r.p);return item
}
async function submit16(skip){
 const d=draft16,r=d.r,reviewer=+val('review16'),reason=val('reason16').trim();
 if(!reason||!skip&&(reviewer===db.actor||!team[reviewer]||!$('#ack16').checked||r.blocked))throw Error('Provide a basis and confirm checks with a separate reviewer. Exclusions need a reason.');
 const item=skip?{...r}:accounts16(r.kind==='Accrual'?{...r,value:money10(val('value16'))}:checked16(r));
 if(!skip&&(!(item.value>0)||item.expense===item.credit&&item.kind==='Accrual'))throw Error('Check the amount and account mapping.');
 const reviewer2=skip?null:read47('second16',db.actor,reviewer,item.value);
 if(d.loading)throw Error('Wait for invoice text to load.');
 if(d.busy)return;
 d.busy=true;
 try{
  if(!skip&&d.file)item.file=await archiveFile(d.file);
  if(!panel.open||d!==draft16||d.w!==db||d.actor!==db.actor||r.p!==db.period||r.src!==rev16(db,r.e,r.p)||db.adjust16?.some(a=>a.id===r.id&&a.src===r.src&&a.status!=='returned'))throw Error('Refresh this proposal first.');
  (db.adjust16??=[]).unshift({...item,owner:db.actor,reviewer,reviewer2,note:reason,status:skip?'excluded':'submitted',uid:crypto.randomUUID(),at:new Date().toISOString()});
  if(!skip&&item.bal)db[item.kind==='Prepayment'?'d365prepaid':'d365accrual']=item.bal;
  note(month(),null,db.actor,(skip?'Excluded ':'Submitted ')+r.kind+' · '+r.vendor+' · '+reason);
  draft16=null;finish(skip?'Excluded with reason':'Submitted to '+team[reviewer])
 }finally{d.busy=false}
}
async function handle16(a,x){
 const d=draft16;
 switch(a){
 case 'deskGo':return go25(x);
 case 'deskView':view16=+x;return render();
 case 'deskLab':return lab16();
 case 'deskScan':return render();
 case 'deskReview':return review16(+x);
 case 'deskRestore':db.adjust16[+x].status='returned';persist();return render();
 case 'deskSubmit':case 'deskExclude':return submit16(a==='deskExclude');
 case 'deskCalc':$('#result16').textContent=gbp(checked16(d.r).value)+' to defer';return;
 case 'deskFile':{
  const f=$('#invoice16').files[0];d.file=null;
  if(!f)return;
  if(f.size>1e7||!/\.(txt|pdf)$/i.test(f.name))throw Error('Use a text PDF or TXT up to 10 MB.');
  let text;d.loading=true;
  try{text=/\.pdf$/i.test(f.name)?await pdfText(await f.arrayBuffer()):await f.text()}finally{d.loading=false}
  if(d!==draft16)return;
  d.file=f;$('#source16').value=text.slice(0,30000);return handle16('deskRead')
 }
 case 'deskRead':case 'deskAI':{
  const text=val('source16');let dates=detectDates(text);
  if(a==='deskAI'){
   const res=await fetch('/coverage',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session},body:JSON.stringify({text})});
   if(!res.ok)throw Error('No verified result. Check the dates manually.');
   dates=await res.json()
  }
  if(d!==draft16||text!==val('source16'))return;
  $('#from16').value=dates.start;$('#to16').value=dates.end;
  $('#result16').textContent=dates.evidence||dates.context||'Verify the dates manually.';return
 }
 case 'deskRules':{
  const s=settings16(db);return show('Detection rules',`<p>Applies to new suggestions across this workspace. Select your expense account prefixes.</p>${input('prefix16','Expense prefixes, comma separated',s.prefix)}${input('min16','Minimum GBP',amount(s.min))}${input('credit16','Accrual liability account',s.credit)}${pick4('method16','Prepayment basis',{daily:'Inclusive days',monthly:'Full months'},s.basis)}${btn15('Save rules','Policy','check','primary')}`)
 }
 case 'deskPolicy':{
  const prefix=val('prefix16').replace(/\s/g,''),credit=val('credit16').trim(),min=money10(val('min16'));
  if(prefix.split(',').some(k=>prefix19().split(',').some(v=>v.startsWith(k)||k.startsWith(v)))||!/^\d+(,\d+)*$/.test(prefix)||!/^\d+$/.test(credit)||min<0)throw Error('Check account codes and threshold.');
  db.policy16={prefix,credit,min,basis:val('method16')};return finish('Rules updated')
 }
 default:for(const m of [...modules16].sort((a,b)=>b.id.length-a.id.length))if(a.startsWith('desk'+m.id))return m.handle(a.slice(('desk'+m.id).length),x)
 }
}

