
'use strict';
function lease35(r){
 const {start,term,payment,bps}=r.fields;
 if(!dateOK(start)||!start.endsWith('-01')||term<1||term>600||payment<=0||bps>10000)throw Error('Use a month start, 1–600 payments and an annual rate up to 10,000 bp.');
 const rate=bps/120000;
 const initial=rate?Math.round(payment*(-Math.expm1(-term*Math.log1p(rate)))/rate):payment*term;
 if(!Number.isSafeInteger(initial)||!Number.isSafeInteger(payment*term))throw Error('Lease exceeds supported precision.');
 let liability=initial,dep=0;
 return Array.from({length:term},(_,i)=>{
  const opening=liability,interest=i===term-1?payment-opening:prorate27(opening,bps,120000);
  liability=opening+interest-payment;
  const charge=prorate27(initial,i+1,term)-dep;dep+=charge;
  if(interest<0||liability<0)throw Error('Rounding exceeds the final instalment. Review manually.');
  return {p:p27(start,i),cells:[opening,interest,payment,charge,initial-dep,liability]}
 })
}
schemas27.lease={name:'Lease schedules',singular:'Lease',fields:[field27('start','First day of commencement month','date'),field27('term','Number of monthly payments','integer','36'),gb27('payment','Month-end payment'),field27('bps','Annual discount rate in basis points','integer','500')],columns:['Opening liability','Interest','Payment','Depreciation','Closing asset','Closing liability'],calc:lease35,help:'Level payments in arrears, annual nominal rate divided by twelve and straight-line right-of-use depreciation. Opening asset equals discounted payments. Final interest absorbs penny rounding. Review modifications and incentives separately.',
 sample:p=>({name:'Warehouse lease',ref:'LAB-LS1',basis:'Illustrative lease and discount rate',fields:{start:p+'-01',term:36,payment:2500000,bps:500}})};
reg27('lease','X35L','Leases')
function bill35(r){
 const {date,due,net,tax,paid}=r.fields;
 if(!dateOK(date)||!dateOK(due)||due<date||net<=0||tax<0||distance27(date,due)>240)throw Error('Check the invoice value and due date.');
 const gross=sum9([net,tax]),events=new Map(),ids=new Set();
 let end=due;
 for(const line of paid.split('\n').filter(l=>l.trim())){
  const [d,id,amount,...extra]=line.trim().split(','),v=money10(amount||'');
  if(!dateOK(d)||d<date||!norm16(id)||ids.has(norm16(id))||v<=0||extra.length||distance27(date,d)>240)throw Error('Use one payment per line with a unique reference, date and positive value.');
  ids.add(norm16(id));const p=d.slice(0,7);events.set(p,sum9([events.get(p)||0,v]));if(d>end)end=d
 }
 let open=0;
 return Array.from({length:distance27(date,end)+1},(_,i)=>{
  const p=p27(date,i),invoice=i?0:gross,v=events.get(p)||0;open+=invoice-v;
  if(open<0)throw Error('Payments exceed the invoice.');
  return {p,cells:[invoice,v,open]}
 })
}
function payable35(r,p){
 const list=bill35(r),v=list.filter(x=>x.p<=p).at(-1);
 return v&&{p,cells:v.p===p?v.cells:[0,0,v.cells[2]]}
}
const overdue35=()=>registerRows27('bill').filter(r=>r.status==='approved'&&r.fields.due<lastDate(db.period)&&payable35(r,db.period)?.cells[2]>0);
schemas27.bill={name:'Supplier bills',singular:'Bill',fields:[field27('date','Invoice date','date'),field27('due','Payment due','date'),gb27('net','Net amount'),gb27('tax','Tax','0'),field27('paid','Payments · YYYY-MM-DD,reference,pounds per line','area')],columns:['Gross invoice','Paid','Outstanding'],calc:bill35,help:'Track invoices and partial payments. Use a unique supplier and invoice combination as the reference. Reopen for changes and resubmit for review. No money is sent. Open balances carry forward beyond the last event.',
 sample:p=>({name:'Harbour Services',ref:'LAB-BILL-1',basis:'Illustrative invoice and transfer',fields:{date:p+'-02',due:p+'-15',net:500000,tax:100000,paid:p+'-10,BANK-22,1000'}})};
reg27('bill','X35B','Bills')
function allocate35(r){
 const {start,total,weights}=r.fields,ids=new Set();
 if(!dateOK(start)||!total)throw Error('Check date and allocation amount.');
 const splits=weights.split('\n').filter(l=>l.trim()).map(l=>{
  const [label,v,...rest]=l.trim().split(',');
  if(rest.length||!norm16(label)||ids.has(norm16(label))||!/^[1-9]\d{0,6}$/.test(v))throw Error('Use a unique cost centre and positive integer weight on each line.');
  ids.add(norm16(label));return {label,v:+v}
 });
 if(splits.length<2)throw Error('At least two destinations are required.');
 const sum=sum9(splits.map(s=>s.v));let used=0,prior=0;
 return splits.map(({label,v})=>{
  used+=v;const next=prorate27(total,used,sum),value=next-prior;prior=next;
  return {p:start.slice(0,7),cells:[label,String(v),value]}
 })
}
schemas27.split={name:'Cost allocations',singular:'Allocation',fields:[field27('start','Source date','date'),gb27('total','Signed cost to share'),field27('weights','Cost centre,weight · one per line','area')],columns:['Cost centre','Weight','Allocation'],calc:allocate35,help:'Allocate a signed cost across cost centres by headcount, floor area or other whole-number weights. Reference the source voucher in the evidence. Rounding preserves the total.',
 sample:p=>({name:'Estate service costs',ref:'LAB-SPLIT',basis:'Illustrative floor areas',fields:{start:p+'-10',total:500000,weights:'North,1400\nSouth,850\nWest,700'}})};
reg27('split','X35S','Allocations')
const routes35={contract:'X27',asset:'X28',facility:'X29',lease:'X35L',bill:'X35B',split:'X35S'};
function current35(r){
 if(r.kind==='bill')return payable35(r,db.period);
 if(r.kind==='asset'&&!r.fields.sold&&db.period>=r.fields.start.slice(0,7)){
  const all=property28(r);return all.find(l=>l.p===db.period)||{cells:[all.at(-1).carrying]}
 }
 const rows=schemas27[r.kind].calc(r).filter(l=>l.p===db.period);
 return r.kind==='split'&&rows.length?{cells:[r.fields.total]}:rows[0]
}

