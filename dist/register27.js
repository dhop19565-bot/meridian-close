
'use strict';
const schemas27={},field27=(id,label,type='text',defaultValue='')=>({id,label,type,defaultValue});
const gb27=(id,label,v='')=>field27(id,label+' (£)','money',v);
const p27=(s,k)=>iso(new Date(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1+k,1))).slice(0,7);
const distance27=(p,q)=>Number(q.slice(0,4)-p.slice(0,4))*12+Number(q.slice(5,7))-Number(p.slice(5,7));
function prorate27(v,n,k){
 if(![v,n,k].every(Number.isSafeInteger)||k<=0||n<0)throw Error('Check the period and amounts.');
 const q=Number((BigInt(Math.abs(v))*BigInt(n)*2n+BigInt(k))/(BigInt(k)*2n))*Math.sign(v);
 if(!Number.isSafeInteger(q))throw Error('Amount too large.');return q
}
function schedule27(r){
 const f=r.fields,start=f.start,end=f.end,n=distance27(start,end)+1;
 if(!dateOK(start)||!dateOK(end)||end<start||n>240||f.contract<0)throw Error('Use valid dates up to 240 months and a non-negative contract.');
 const usage=new Map();
 for(const line of (f.usage||'').split(/\n/).filter(s=>s.trim())){
  const [p,units,...extra]=line.trim().split(/[,\s]+/);
  if(!dateOK(p+'-01')||p<start.slice(0,7)||p>end.slice(0,7)||extra.length||usage.has(p)||!/^\d{1,8}$/.test(units))throw Error('Use one line per month with YYYY-MM,units inside the contract.');
  usage.set(p,+units)
 }
 if([f.rate,f.above].some(x=>x<0))throw Error('Use non-negative rates.');
 let balance=0,released=0,billed=0;
 const days=dayNo(end)-dayNo(start)+1;
 return Array.from({length:n},(_,i)=>{
  const p=p27(start,i),last=lastDate(p),units=usage.get(p)||0;
  const variable=sum9([Math.min(units,f.tier||units)*f.rate,Math.max(0,units-(f.tier||units))*f.above]);
  const earned=prorate27(f.contract,dayNo(last<end?last:end)-dayNo(start)+1,days);
  const due=f.billing==='advance'?f.contract:f.billing==='end'?(i===n-1?f.contract:0):prorate27(f.contract,i+1,n);
  const invoice=sum9([due-billed,variable]),revenue=sum9([earned-released,variable]);
  const opening=balance;balance=sum9([opening,invoice,-revenue]);billed=due;released=earned;
  return {p,cells:[opening,units+'',variable,invoice,revenue,balance],invoice,revenue,balance}
 })
}
schemas27.contract={name:'Billing & revenue',singular:'Contract',fields:[field27('kind','Contract type',{service:'Service',rent:'Rental income',subscription:'Subscription'}),field27('start','Service begins','date'),field27('end','Service ends','date'),gb27('contract','Total fixed consideration'),field27('billing','Invoice pattern',{advance:'In advance',monthly:'Equal monthly',end:'At end'}),gb27('rate','Rate per unit','0'),field27('tier','First tier units · zero for flat rate','integer','0'),gb27('above','Excess rate per unit','0'),field27('usage','Monthly usage · YYYY-MM,units per line','area')],
 columns:['Opening deferred','Units','Usage fees','Invoice','Revenue','Deferred / (unbilled)'],calc:schedule27,help:'Draft invoices and revenue schedules. Fixed income is spread over inclusive service days. Usage is billed and recognised in its month. Negative balances are unbilled. Amounts exclude tax.',
 sample:p=>({name:'Riverside · subscription',ref:'LAB-SUB-1',basis:'Fictional fixed fee with volume overage',fields:{start:p+'-01',end:lastDate(p27(p,11)),kind:'subscription',billing:'advance',contract:12000000,usage:p+',150',rate:1000,tier:100,above:700}})};
const registerRows27=(kind)=> (db.schedules27||[]).filter(r=>r.kind===kind&&scope16().includes(r.e));
function reg27(kind,id,title){
 modules16.push({id,name:title||schemas27[kind].name,body:()=>body27(kind,id),handle:(a,x)=>handle27(kind,id,a,x)})
}
function body27(kind,id){
 const spec=schemas27[kind],rows=registerRows27(kind);
 return `<div class="intro9 pair"><div><strong>${esc(spec.name)}</strong><p>${esc(spec.help)}</p></div><div class="tools">${db.lab16?btn15('Try example',id+'Demo','file'):''}${btn15('New '+spec.singular.toLowerCase(),id+'New','plus','primary')}${rows.some(r=>r.status==='approved')?btn15('Approved CSV',id+'CSV','download'):''}</div></div>
 <section class="surface">${rows.map(r=>{
 const v=current35(r);
 return `<div class="item16"><div><strong>${esc(r.name)}</strong><small>${esc(entities[r.e])} · ${esc(r.ref)}</small></div><span>${v?esc(spec.columns.at(-1))+' '+gbp(v.cells.at(-1)):'Outside period'}</span><span>${esc(r.status)+(r.kind==='bill'&&overdue35().includes(r)?' · Overdue':'')}</span>${btn15('Open',id+'Open:'+r.uid,'right','link')}</div>`}).join('')||'<div class="empty10"><h2>No records yet</h2><p>Preview a schedule, then send it for a separate review. Approved records carry into the months they cover.</p></div>'}</section>`
}
function form27(kind,id,r){
 const spec=schemas27[kind];
 show(spec.name,`<div class="wp9"><h2>${spec.singular}</h2>${pick4('company27','Company',Object.fromEntries(scope16().map(e=>[e,entities[e]])),r?.e??scope16()[0])}
 <div class="cols">${input('name27','Name or counterparty',r?.name)}${input('ref27','Unique reference',r?.ref)}</div>
 ${spec.fields.map(c=>{
 const v=r?.fields[c.id],val=v==null?c.defaultValue:c.type==='money'?amount(v):v,k='fld27'+c.id;
 return c.type==='area'?area(k,c.label,val):typeof c.type==='object'?pick4(k,c.label,c.type,val):input(k,c.label,val,c.type==='date'?'type="date"':'')
 }).join('')}
 ${area('basis27','Evidence reference and assumptions',r?.basis)}
 ${pick4('reviewer27','Independent reviewer',team,r?.reviewer??(db.actor+1)%team.length)}
 ${btn15('Preview schedule',id+'Preview:'+(r?.uid||''),'right','primary')}</div>`)
}
function read27(kind,old){
 const fields={};
 for(const c of schemas27[kind].fields){
  const x=val('fld27'+c.id).trim();
  if(c.type==='integer'&&!/^\d{1,9}$/.test(x)||c.type==='date'&&!dateOK(x)||typeof c.type==='object'&&!Object.hasOwn(c.type,x))throw Error('Check '+c.label);
  fields[c.id]=c.type==='money'?money10(x):c.type==='integer'?Number(x):x
 }
 const r={kind,e:+val('company27'),name:val('name27').trim(),ref:val('ref27').trim(),basis:val('basis27').trim(),fields,owner:db.actor,reviewer:+val('reviewer27'),uid:old?.uid||id4(),status:'submitted',history:old?.history||[]};
 if(!r.name||!r.ref||!r.basis||!scope16().includes(r.e)||!team[r.reviewer]||r.owner===r.reviewer)throw Error('Add a name, reference, evidence and separate reviewer.');
 if((db.schedules27||[]).some(s=>s.e===r.e&&s.kind===kind&&s.uid!==r.uid&&norm16(s.ref)===norm16(r.ref)))throw Error('That reference already exists.');
 schemas27[kind].calc(r);return r
}
let preview27=null;
function open27(r,id,preview=false){
 const spec=schemas27[r.kind],data=spec.calc(r);
 show(spec.name+' · '+entities[r.e],`<div class="wp9 gl11 wide27"><h2>${esc(r.name)}</h2><p>${esc(r.ref)} · ${preview?'Preview':esc(r.status)+(r.kind==='bill'&&overdue35().includes(r)?' · Overdue':'')} · ${esc(team[r.owner])} → ${esc(team[r.reviewer])}</p><p>${esc(r.basis)}</p>
 <details><summary>Source inputs</summary>${spec.fields.map(c=>`<div class="pair log">${esc(c.label)}<strong>${esc(c.type==='money'?gbp(r.fields[c.id]):typeof c.type==='object'?c.type[r.fields[c.id]]:r.fields[c.id])}</strong></div>`).join('')}</details>
 ${table11(['Month',...spec.columns.map(s=>'#'+s)],data.map(l=>`<tr class="${db.period===l.p?'current27':''}"><td>${esc(l.p)}</td>${l.cells.map(n=>num11(typeof n==='number'?gbp(n):esc(n))).join('')}</tr>`).join(''))}
 ${r.reason?`<p>${esc(r.reason)}</p>`:''}
 ${preview?`<div class="tools">${btn15('Edit inputs',id+'Back')}${btn15('Submit for review',id+'Submit','check','primary')}</div>`:
 r.status==='submitted'?(r.reviewer===db.actor?area('return27','Review note')+btn15('Return',id+'Return:'+r.uid)+btn15('Approve',id+'Approve:'+r.uid,'check','primary'):btn15('Switch to reviewer',id+'Switch:'+r.uid,'people')):
 r.status==='returned'&&r.owner===db.actor?btn15('Revise',id+'Edit:'+r.uid):
 r.status==='approved'?btn15('Download schedule',id+'File:'+r.uid,'download')+(r.kind==='contract'?btn15('Invoice drafts',id+'Invoice:'+r.uid,'download'):'')+(r.owner===db.actor?area('return27','Reason to reopen')+btn15('Reopen',id+'Reopen:'+r.uid):''):''}
 <details><summary>Review history</summary>${r.history.map(h=>`<p>${esc(h.at.slice(0,10)+' · '+team[h.by]+' · '+h.status+' '+h.reason)}</p>`).join('')}</details></div>`)
}
function rows27(kind,rows){
 return [['Entity','Reference','Name','Period',...schemas27[kind].columns,'Evidence','Reviewer'],...rows.flatMap(r=>schemas27[kind].calc(r).map(l=>[entities[r.e],r.ref,r.name,l.p,...l.cells.map(n=>typeof n==='number'?amount(n):n),r.basis,team[r.reviewer]]))]
}
function handle27(kind,id,a,x){
 const rows=registerRows27(kind),r=rows.find(s=>s.uid===x);
 if(a==='CSV')return csv10(kind+'-schedules',rows27(kind,rows.filter(r=>r.status==='approved')));
 if(a==='New'||a==='Edit'||a==='Demo'){
  if(a==='Edit'&&(r?.status!=='returned'||r.owner!==db.actor))throw Error('Return this record before editing.');
  return form27(kind,id,a==='Demo'?schemas27[kind].sample(db.period):r)
 }
 if(a==='Open')return open27(r,id);
 if(a==='Switch'){db.actor=r.reviewer;persist();render();return open27(r,id)}
 if(a==='Preview'){
  const item=read27(kind,r);preview27={w:db,item,old:r};return open27(item,id,true)
 }
 if(a==='Back')return form27(kind,id,preview27.item);
 if(a==='Submit'){
  const {w,item,old}=preview27;
  if(w!==db||kind!==item.kind||db.actor!==item.owner||old&&(old.owner!==db.actor||old.status!=='returned'))throw Error('Reopen the record.');
  item.history=[...item.history,{at:new Date().toISOString(),by:db.actor,status:'submitted',reason:item.basis,fields:{...item.fields}}];
  if(old)Object.assign(old,item);else (db.schedules27??=[]).push(item);
  preview27=null;note(month(),null,db.actor,'Submitted '+item.ref);return finish('Schedule submitted')
 }
 if(a==='File'&&r.status==='approved')return csv10(kind+'-schedule',rows27(kind,[r]));
 if(a==='Invoice'&&r.status==='approved')return csv10('Draft-invoices',[['Company','Customer','Reference','Period','Net GBP','Status'],...schedule27(r).filter(l=>l.invoice).map(l=>[entities[r.e],r.name,r.ref,l.p,amount(l.invoice),'Draft'])]);
 const reopen=a==='Reopen',reason=val('return27').trim();
 if(reopen?(r.owner!==db.actor||r.status!=='approved'):(r.reviewer!==db.actor||r.owner===db.actor||r.status!=='submitted'))throw Error('Check the review assignment.');
 if(a!=='Approve'&&!reason)throw Error('Give a reason.');
 r.reason=reason;r.status=a==='Approve'?'approved':'returned';
 r.history.push({at:new Date().toISOString(),by:db.actor,status:r.status,reason});note(month(),null,db.actor,r.status+' · '+r.ref);finish('Schedule '+r.status)
}
reg27('contract','X27')

