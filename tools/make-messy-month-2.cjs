'use strict';
/*
 A second fictional month end with errors the first one did not have: payment runs and paying-in slips, bills entered again a month
 later or in another company, accruals nobody reversed, bills on the wrong account, weekly bills, and descriptions with no supplier
 name. Nothing here is real.
   node tools/make-messy-month-2.cjs <outDir> <practice|unseen> [seed]
 The two worlds use different names, wording and amounts. "unseen" is scored after the checks are changed, never used to change them.
 answers.json lists every planted item, and which ledger vouchers each bank line really belongs to.
*/
const fs=require('node:fs'),path=require('node:path');
const PERIODS=['2026-09','2026-10','2026-11','2026-12'],LAST='2026-12',MON={'2026-09':'Sep','2026-10':'Oct','2026-11':'Nov','2026-12':'Dec'};
// How each company's descriptions identify the supplier: by name, by supplier number, or not at all.
const WORLDS={
 practice:{companies:{MAPL:['Maple Hotels Ltd','name'],OAKS:['Oaks Print Ltd','name'],PINE:['Pine Care Ltd','code'],SPRC:['Spruce Retail Ltd','none']},
  first:['Copper','Dunlin','Elder','Fennel','Garnet','Heron','Ivory','Jasper','Kelp','Linnet','Maroon','Nettle','Osprey','Plover'],second:['Laundry','Linen','Fire Safety','Waste','Lifts','Windows','Produce','Signage','Couriers','Telecoms','Recruitment','Water'],
  bill:(n,d)=>n+' '+d,run:d=>'BACS PAYMENT RUN '+d,slip:n=>'PAYING IN SLIP '+n,fees:['ACCOUNT FEE','CARD MACHINE RENTAL'],
  jobs:['Emergency call out','Block 3 works','Callout order','Site attendance'],
  assets:['12 x new bedside tables','CCTV system supply and fit','Replacement commercial oven','Kitchen refit deposit','EPOS terminals x6','New reception desk','Heat pump','Car park resurfacing'],
  running:['Oven repair','CCTV monitoring charge','Desk hire','Heat pump annual service'],
  covers:[['Buildings cover 01/12/26 - 30/11/27',334/365],['Support contract 1 Dec 2026 to 30 Nov 2027',334/365],['Licences Jan-Mar 2027',1],['Q1 2027 service charge',1],['January 2027 rent',1],['Annual membership',null],['Maintenance plan 15.12.2026-14.12.2027',348/365],['Subscription Dec 2026 - Feb 2027',59/90]]},
 unseen:{companies:{TARN:['Tarn Leisure Ltd','name'],MERE:['Mere Joinery Ltd','name'],GILL:['Gill Dental Ltd','code'],BECK:['Beck Wholesale Ltd','none']},
  first:['Aster','Bracken','Clover','Dorset','Eskdale','Foxley','Gorse','Hazelmere','Inglewood','Jura','Kinloch','Larkfield','Monmouth','Northam'],second:['Pest Control','Timber','Dental Labs','Grounds','Alarms','Paper','Pallets','Vending','Agency','Broadband','Uniforms','Gas'],
  bill:(n,d)=>'Inv '+d+' - '+n,run:d=>'SUPPLIER PMTS '+d,slip:n=>'COUNTER CREDIT '+n,fees:['COMMISSION CHARGE','NON-STERLING FEE'],
  jobs:['Reactive job','PO raised by site','Weekend attendance','Works ticket'],
  assets:['Purchase of 2 dental chairs','Compressor installed','New shop front','Bandsaw','Alarm system installation','Mezzanine floor','20 chrome books','Replacement pool pump'],
  running:['Compressor servicing','Alarm maintenance','Chair repair','Pump hire'],
  covers:[['Policy 1/12/2026-30/11/2027',334/365],['Hosting 01 Dec 2026 - 30 Nov 2027',334/365],['Rates Jan to Mar 2027',1],['Service charge Q1 2027',1],['Rent January 2027',1],['Yearly licence',null],['Warranty 10/12/2026 to 09/12/2027',343/365],['Storage Dec 2026 to Feb 2027',59/90]]}
};
const COST=['501100','603100','604100','605100','609100','611100'];
const NAMES={110100:'Bank - current account',120100:'Trade receivables',131000:'Intercompany receivable',140100:'Prepayments',210100:'Trade payables',211000:'Intercompany payable',220100:'Accruals',230100:'VAT control',240100:'PAYE and NI payable',320100:'Retained earnings',401100:'Sales',402100:'Intercompany income',501100:'Direct costs',601100:'Salaries',602100:'Rent',603100:'Utilities',604100:'IT and software',605100:'Professional fees',607100:'Intercompany expense',609100:'Repairs and maintenance',610100:'Insurance and licences',611100:'Travel'};
function make(world='practice',seed=5){
 const W=WORLDS[world],CODES=Object.keys(W.companies);let s=seed|0,rec=7000000000,inv=20000;
 const rand=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},between=(a,b)=>Math.round(a+(b-a)*rand()),pick=a=>a[Math.floor(rand()*a.length)],skew=(a,b)=>Math.round(a*Math.pow(b/a,rand()));
 const end=p=>new Date(Date.UTC(+p.slice(0,4),+p.slice(5),0)).getUTCDate(),day=(p,d)=>p+'-'+String(Math.min(d,end(p))).padStart(2,'0'),plus=(d,n)=>new Date(Date.parse(d+'T00:00Z')+n*864e5).toISOString().slice(0,10),weekend=d=>[0,6].includes(new Date(d+'T00:00Z').getUTCDay()),work=d=>{const step=d.slice(8)<'03'?1:-1;while(weekend(d))d=plus(d,step);return d},uk=d=>d.slice(8)+'/'+d.slice(5,7);
 const lines=[],answers=[],count={},bank={},truth={},forward={};
 const plant=(type,company,x)=>answers.push({id:type+'-'+(answers.filter(a=>a.type===type).length+1),type,company,...x});
 const post=(c,date,prefix,text,legs,doc='',type='LedgerJournal')=>{
  const v=c.slice(0,2)+'-'+prefix+String(count[c+prefix]=(count[c+prefix]||0)+1).padStart(5,'0');if(legs.reduce((n,l)=>n+l[1],0))throw Error('unbalanced '+text);
  for(const [a,amount,dim] of legs)lines.push({c,p:date.slice(0,7),date,v,a:String(a),led:dim?a+'-'+dim:String(a),amount,text,doc,type,id:String(rec++)});return v};
 const vat=n=>Math.round(n/5),dims=()=>pick(['B1','B2','B3'])+'-'+pick(['OPS','FIN','SAL'])+'-'+pick(['C10','C20','C30','C40']);
 const people=W.first.flatMap(a=>W.second.map(b=>a+' '+b));
 for(const c of CODES){
  const mode=W.companies[c][1],num=new Map(),mine=people.filter(()=>rand()<.5),say=(n,doc,extra='')=>{
   if(!num.has(n))num.set(n,'V'+String(1000+num.size*7).padStart(5,'0'));
   return (mode==='name'?W.bill(n+pick([' Ltd','',' Limited']),doc):mode==='code'?num.get(n)+' '+doc:'Purchase invoice '+doc)+(extra?' '+extra:'')};
  const bill=(date,n,a,net,{dim=dims(),doc,extra,text}={})=>{const d=doc||pick(['','A','INV'])+(++inv);return {doc:d,n,net,a,v:post(c,date,'PI',text||say(n,d,extra),[[a,net,dim],[230100,vat(net)],[210100,-net-vat(net)]],d,'PurchInvoice')}};
  // Regular bills keep their coding. Some vary in amount.
  const reg=[...Array(16)].map((_,i)=>({n:mine[i],a:i<2?'602100':COST[i%6],net:between(280000,1500000),dim:dims(),vary:i%2?.1:0,day:between(4,24)}));
  const [gone,goneVary,job,ended,endedSaid,moved,late]=[4,5,7,8,9,10,11].map(i=>reg[i]);job.vary=.1;
  const weekly={n:mine[20],a:'501100',net:between(270000,480000),dim:dims()},quarterly={n:mine[21],a:'603100',net:between(600000,1200000),dim:dims()};
  let unreversed=null,again=null;
  for(const p of PERIODS){
   for(const r of reg){
    const last=p===LAST,net=Math.round(r.net*(1+(rand()*2-1)*r.vary));
    if(last&&[gone,goneVary,job,ended,endedSaid].includes(r))continue;
    if(r===job){bill(day(p,r.day+between(-2,2)),r.n,r.a,net,{dim:r.dim,text:mode==='name'?pick(W.jobs)+' '+pick(W.first)+' '+between(100,999):null});continue}
    bill(day(p,r.day),r.n,last&&r===moved?'611100'===r.a?'604100':'611100':r.a,net,{dim:r.dim,extra:p==='2026-11'&&r===endedSaid?pick(['final invoice','contract terminated - last bill']):''});
   }
   for(const d of [3,10,17,24])if(!(p===LAST&&d===24))bill(day(p,d),weekly.n,weekly.a,Math.round(weekly.net*(.95+rand()*.1)),{dim:weekly.dim});
   if(p==='2026-09')bill(day(p,12),quarterly.n,quarterly.a,quarterly.net,{dim:quarterly.dim});
   if(p===LAST)bill(day(p,12),quarterly.n,quarterly.a,quarterly.net,{dim:quarterly.dim});
   for(let i=0;i<260;i++){const b=bill(work(day(p,between(1,end(p)))),pick(mine),pick(COST),skew(2000,700000));if(p==='2026-11'&&b.net>90000&&b.net<300000)again=b}
   // Accruals posted at month end and reversed on the first. One from November is never reversed.
   if(p!==LAST){const next=PERIODS[PERIODS.indexOf(p)+1];for(let i=0;i<5;i++){const n=pick(mine),v=between(120000,900000),a=pick(COST),dim=dims(),t='Accrual '+(mode==='name'?n:mode==='code'?num.get(n)||'V00999':'GRNI')+' '+MON[p]+' '+(++inv);const x=post(c,day(p,end(p)),'ACC',t,[[a,v,dim],[220100,-v]]);
     if(p==='2026-11'&&i===2){unreversed={x,v,a};continue}post(c,day(next,1),'ACC',pick(['Rev ','Reversal of '])+t.toLowerCase(),[[a,-v,dim],[220100,v]])}}
   for(let i=0;i<150;i++){const v=skew(9000,1800000),d='S'+(++inv);post(c,work(day(p,between(1,end(p)))),'SI',pick(mine)+' '+d,[[120100,v+vat(v)],[401100,-v,dims()],[230100,-vat(v)]],d,'CustRevenue')}
   const pay=between(9e6,11e6),tax=Math.round(pay*.3);post(c,day(p,28),'PAY','Salaries '+p,[[601100,pay,'B1-FIN-C10'],[240100,-tax],[110100,tax-pay]]);
   for(let i=0;i<25;i++){const v=skew(1000,200000);post(c,day(p,between(1,end(p))),'GJ',pick(['Reclass','Recode','Corr'])+' '+(++inv),[[pick(COST),v,dims()],[pick(COST),-v,dims()]])}
  }
  plant('unreversed-accrual',c,{voucher:unreversed.x,account:unreversed.a,net:unreversed.v});
  plant('missing-accrual',c,{account:gone.a,supplier:gone.n,average:gone.net,dim:gone.dim});plant('missing-accrual-varying',c,{account:goneVary.a,supplier:goneVary.n,average:goneVary.net,dim:goneVary.dim});plant('missing-accrual-reworded',c,{account:job.a,average:job.net,dim:job.dim});
  plant('missing-week',c,{account:weekly.a,supplier:weekly.n,average:weekly.net,dim:weekly.dim});
  plant('ended-contract',c,{account:ended.a,supplier:ended.n,average:ended.net,dim:ended.dim,said:false});plant('ended-contract',c,{account:endedSaid.a,supplier:endedSaid.n,average:endedSaid.net,dim:endedSaid.dim,said:true});
  plant('wrong-account',c,{account:moved.a==='611100'?'604100':'611100',usual:moved.a,supplier:moved.n,average:moved.net,dim:moved.dim});
  {const b=bill(day(LAST,between(4,20)),again.n,again.a,again.net,{doc:again.doc});plant('entered-last-month',c,{doc:again.doc,vouchers:[again.v,b.v],net:again.net})}
  {const net=between(140000,890000),n=pick(mine),b=bill(day(LAST,5),n,'605100',net);let x=String(net),k=[...x].findIndex((d,i)=>i&&d!==x[i-1]);x=k<0?String(net+900):x.slice(0,k-1)+x[k]+x[k-1]+x.slice(k+1);const b2=bill(day(LAST,16),n,'605100',+x,{doc:b.doc});plant('duplicate-digits-swapped',c,{doc:b.doc,vouchers:[b.v,b2.v]})}
  {const net=between(140000,890000),n=pick(mine),b=bill(day(LAST,7),n,'604100',net);post(c,day(LAST,9),'PC',say(n,b.doc,'credit note'),[[604100,-net,'B1-OPS-C10'],[230100,-vat(net)],[210100,net+vat(net)]],b.doc,'PurchInvoice');const b2=bill(day(LAST,10),n,'604100',net,{doc:b.doc});plant('innocent-rebill',c,{doc:b.doc,vouchers:[b.v,b2.v]})}
  const k=CODES.indexOf(c);
  for(const i of [2*k,2*k+1]){const b=bill(day(LAST,between(3,22)),pick(mine),'609100',between(280000,2600000),{extra:W.assets[i]});plant('asset-in-repairs',c,{doc:b.doc,text:W.assets[i]})}
  {const b=bill(day(LAST,14),pick(mine),'609100',between(280000,900000),{extra:W.running[k]});plant('innocent-running-cost',c,{doc:b.doc,text:W.running[k]})}
  for(const i of [2*k,2*k+1]){const [t,share]=W.covers[i],net=between(300000,2400000),b=bill(day(LAST,between(2,20)),pick(mine),'610100',net,{extra:t});plant('prepayment',c,{doc:b.doc,text:t,net,defer:share==null?null:Math.round(net*share)})}
 }
 // The same supplier bill entered in two companies
 for(const [x,y] of [[0,1],[1,2]]){const n=pick(people),net=between(150000,800000),d='G'+(++inv),v=[x,y].map(i=>post(CODES[i],day(LAST,8+i),'PI',W.bill(n,d),[[605100,net,dims()],[230100,vat(net)],[210100,-net-vat(net)]],d,'PurchInvoice'));plant('two-companies',CODES[x],{other:CODES[y],doc:d,vouchers:v})}
 // Intercompany: agreed, booked in two parts, one side late, signs reversed, wrong counterparty
 CODES.forEach((c,i)=>{const o=CODES[(i+1)%4],z=CODES[(i+2)%4];['ok','parts','late','reversed','counterparty'].forEach((how,k)=>{const v=between(150000,1200000),d='MC'+c[0]+o[0]+k,date=day(LAST,18+k),out=(who,amt,cp,ref=d)=>post(who,date,'IC','Recharge '+ref,[[211000,-amt,'---'+cp],[607100,amt,'B1-FIN-C10']],ref);
  post(c,date,'IC','Recharge '+d,[[131000,v,'---'+o],[402100,-v,'B1-FIN-C10']],d);
  if(how==='ok')out(o,v,c);if(how==='parts'){const a=Math.round(v*.4);out(o,a,c);out(o,v-a,c)}if(how==='reversed')out(o,-v,c);if(how==='counterparty')out(o,v,z);
  if(['late','reversed','counterparty'].includes(how))plant('intercompany-'+how,c,{other:o,doc:d,net:v});else plant('innocent-intercompany',c,{other:o,doc:d,net:v})})});
 // Payments go out in weekly runs and appear on the statement as one line. Receipts arrive singly or on a paying-in slip.
 const closing={};
 for(const c of CODES){
  const mode=W.companies[c][1],mine=people.slice(0,60),out=[],T=truth[c]={},open=forward[c]=[];let n=0;
  const add=(d,v,t,vouchers=[])=>{const id=c+'-'+String(++n).padStart(4,'0');out.push([id,d,v,t]);T[id]=vouchers;return id},cash=(date,v,name,kind)=>post(c,date,kind,(mode==='none'?(v<0?'Vendor payment':'Customer payment')+' '+(++inv):(v<0?'Payment ':'Receipt ')+name),[[110100,v],[v<0?210100:120100,-v]],'',v<0?'VendPayment':'CustPayment');
  for(const p of PERIODS){
   const now=p===LAST,put=(d,v,t,vs)=>{if(d.slice(0,7)===LAST)add(d,v,t,vs);else if(now){}};
   for(const d of [4,11,18,24].map(d=>work(day(p,d)))){
    const run=[...Array(between(12,26))].map(()=>{const v=-skew(8000,900000);return [cash(d,v,pick(mine),'VP'),v]}),sum=run.reduce((a,r)=>a+r[1],0),vs=run.map(r=>r[0]);
    if(now&&d===work(day(p,18))){const x=-between(20000,90000);const id=add(d,sum+x,W.run(uk(d)),vs);plant('run-does-not-agree',c,{bank:id,vouchers:vs,gap:x})}else put(plus(d,CODES.indexOf(c)%2),sum,W.run(uk(d)),vs);
    if(now)plant('payment-run',c,{vouchers:vs,count:vs.length});
   }
   for(let i=0;i<45;i++){const d=work(day(p,between(1,end(p)))),v=skew(6000,1500000),nm=pick(mine),x=cash(d,v,nm,'CR');const b=plus(d,pick([0,0,1,2]));
    if(b.slice(0,7)===p){if(now)add(b,v,rand()<.3?'FPI '+between(1e5,9e5):nm.toUpperCase().slice(0,18),[x])}else if(p==='2026-11'){add(b,v,nm.toUpperCase().slice(0,18),[]);open.push({date:d,v,reason:'Outstanding at 30 November '+x})}else if(now)plant('timing',c,{voucher:x,v})}
   for(const d0 of [7,15,22]){const d=work(day(p,d0)),items=[...Array(between(3,9))].map((_,i)=>{const v=skew(3000,300000);return [cash(i%4===3?work(plus(d,-1)):d,v,pick(mine),'CR'),v]});if(now){add(plus(d,d0===22?0:1),items.reduce((a,r)=>a+r[1],0),W.slip(between(5e5,6e5)),items.map(r=>r[0]));plant('paying-in-slip',c,{vouchers:items.map(r=>r[0])})}}
   if(p==='2026-11'){const v=-between(50000,400000),x=cash(day(p,27),v,pick(mine),'VP');add(day(LAST,2),v,'CHQ '+between(100200,100900),[]);open.push({date:day(p,27),v,reason:'Cheque not presented '+x})}
   if(now){for(const f of W.fees){const v=-between(1500,30000),id=add(day(p,30),v,f);plant('bank-not-in-ledger',c,{bank:id,v})}
    const v=-between(30000,200000),a=add(day(p,14),v,'DD '+pick(mine).toUpperCase().slice(0,14)),b=add(day(p,16),-v,'UNPAID DD');plant('bank-in-and-out',c,{bank:[a,b]})
    const sal=lines.find(l=>l.c===c&&l.p===p&&l.a==='110100'&&l.v.includes('PAY'));add(day(p,28),sal.amount,'SALARIES',[sal.v])}
  }
  bank[c]=out.sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);
  const bal=2e9,before=lines.filter(l=>l.c===c&&l.a==='110100'&&l.p<LAST).reduce((a,l)=>a+l.amount,0),dec=lines.filter(l=>l.c===c&&l.a==='110100'&&l.p===LAST).reduce((a,l)=>a+l.amount,0),opening=bal+before;
  closing[c]={ledger:opening+dec,bank:opening-open.reduce((a,x)=>a+x.v,0)+out.reduce((a,r)=>a+r[2],0)}
 }
 return {world,companies:W.companies,codes:CODES,lines,bank,answers,truth,forward,closing}
}
const money=n=>(n<0?'-':'')+Math.trunc(Math.abs(n)/100)+'.'+String(Math.abs(n)%100).padStart(2,'0'),cell=v=>/[",\r\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':String(v),csv=rows=>rows.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n';
const HEAD=['DataArea','JournalNumber','Voucher','AccountingDate','LedgerAccount','MainAccount','AccountingCurrencyAmount','IsCredit','TransactionCurrencyCode','Description','PostingType','PostingLayer','DocumentNumber','GeneralJournalAccountEntryRecId'];
function write(dir,world,seed){
 const m=make(world,seed);fs.mkdirSync(dir,{recursive:true});const put=(f,t)=>fs.writeFileSync(path.join(dir,f),t);
 for(const c of m.codes){for(const p of PERIODS)put('GL-'+c+'-'+p+'.csv',csv([HEAD,...m.lines.filter(l=>l.c===c&&l.p===p).map(l=>[c,'',l.v,l.date,l.led,l.a,money(l.amount),l.amount<0?'Yes':'No','GBP',l.text,l.type,'Current',l.doc,l.id])]));put('bank-'+c+'.csv',csv([['id','date','amount','description'],...m.bank[c].map(r=>[r[0],r[1],money(r[2]),r[3]])]))}
 const {lines,bank,...rest}=m;put('answers.json',JSON.stringify({...rest,period:LAST,accounts:NAMES,lines:lines.length},null,1));return m
}
module.exports={make,write,PERIODS,LAST,WORLDS};
if(require.main===module){const [dir,world,seed]=process.argv.slice(2);if(!dir||!WORLDS[world]){console.error('Give a folder, then practice or unseen.');process.exit(1)}const m=write(dir,world,+seed||5);console.log(m.lines.length+' ledger lines, '+m.answers.length+' planted items, in '+dir)}
