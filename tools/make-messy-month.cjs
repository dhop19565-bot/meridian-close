'use strict';
/*
 A large, deliberately messy fictional month end in D365 export format, with an answer key. Nothing here is real.
   node tools/make-messy-month.cjs <outDir> [linesPerCompanyMonth=4000] [seed]
 Writes one GL file per company, a trial balance, bank statements, a supplier ledger, a foreign trial balance, three broken files
 that must be rejected, and answers.json listing every planted problem. Deterministic for the same arguments. The files are large,
 so they are generated when needed and not kept in git.
*/
const fs=require('node:fs'),path=require('node:path');
const PERIODS=['2026-09','2026-10','2026-11','2026-12'],LAST='2026-12';
const COMPANIES={ALDR:'Alder Works Ltd',BRCH:'Birch Logistics Ltd',CEDR:'Cedar Foods Ltd',ELMS:'Elms Property Ltd',HAZL:'Hazel Services Ltd',ROWN:'Rowan Holdings Ltd'},CODES=Object.keys(COMPANIES);
const CHART={110100:'Bank - current account',120100:'Trade receivables',131000:'Intercompany receivable',140100:'Prepayments',160100:'Fixed assets - cost',160900:'Accumulated depreciation',210100:'Trade payables',211000:'Intercompany payable',220100:'Accruals',230100:'VAT control',240100:'PAYE and NI payable',310100:'Share capital',320100:'Retained earnings',401100:'Sales - services',401200:'Sales - goods',402100:'Intercompany income',501100:'Direct costs',601100:'Salaries',602100:'Rent and rates',603100:'Utilities',604100:'IT and software',605100:'Professional fees',606100:'Depreciation',607100:'Intercompany expense',608100:'Bank charges',609100:'Repairs and maintenance',610100:'Insurance',611100:'Travel'};
const EXPENSE=['501100','603100','604100','605100','609100','611100'];
const A=['Amber','Beacon','Cobalt','Dapple','Ember','Falcon','Granite','Harbour','Indigo','Juniper','Kestrel','Lantern','Meadow','Nimbus','Orchard','Pebble','Quarry','Russet','Saffron','Tideway','Umber','Velvet','Willow','Yarrow'],B=['Facilities','Supplies','Print','Security','Catering','Freight','Software','Energy','Cleaning','Legal','Travel','Engineering'];

function make(perMonth=4000,seed=7){
 let s=seed|0,rec=6000000000;const rand=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const between=(a,b)=>Math.round(a+(b-a)*rand()),pick=a=>a[Math.floor(rand()*a.length)],skew=(a,b)=>Math.round(a*Math.pow(b/a,rand()*rand()));
 const end=p=>new Date(Date.UTC(+p.slice(0,4),+p.slice(5),0)).getUTCDate(),day=(p,d)=>p+'-'+String(Math.min(d,end(p))).padStart(2,'0');
 const plus=(d,n)=>new Date(Date.parse(d+'T00:00Z')+n*864e5).toISOString().slice(0,10),workday=d=>{while([0,6].includes(new Date(d+'T00:00Z').getUTCDay()))d=plus(d,-1);return d};
 const lines=[],answers=[],count={};
 const plant=(type,company,x)=>answers.push({id:type+'-'+(answers.filter(a=>a.type===type).length+1),type,company,...x});
 function post(company,date,prefix,text,legs,{doc='',type='LedgerJournal',journal=''}={}){
  const k=company+prefix,v=company.slice(0,2)+'-'+prefix+String(count[k]=(count[k]||0)+1).padStart(6,'0');
  if(legs.reduce((n,l)=>n+l[1],0))throw Error('unbalanced '+text);
  for(const [a,amount,dim] of legs)lines.push({company,p:date.slice(0,7),date,voucher:v,account:String(a),led:dim?a+'-'+dim:String(a),amount,text,doc,type,journal,id:String(rec++)});
  return v
 }
 // The same supplier, typed the way different people type it.
 const messy=n=>pick([n+' Ltd',n+' Limited',n.toUpperCase()+' LTD',n+'  Ltd',n+' Ltd.',n]),dims=()=>pick(['BU10','BU20','BU30'])+'-'+pick(['OPS','FIN','SAL','ADM'])+'-'+pick(['CC100','CC200','CC300','']),vat=n=>Math.round(n/5);
 const suppliers=A.flatMap(a=>B.map(b=>a+' '+b)),customers=A.flatMap(a=>['Stores','Group','Retail'].map(b=>a+' '+b));
 const ap=[];let inv=1000;
 const bill=(c,date,name,account,net,text,{doc,exact=false}={})=>{const d=doc||pick(['INV-','','SI/','#'])+(++inv);const v=post(c,date,'APIN',text||(exact?name:messy(name))+pick([' - ',' ',', '])+pick(['inv ','Invoice ','']) +d,[[account,net,dims()],[230100,vat(net)],[210100,-net-vat(net)]],{doc:d,type:'PurchInvoice'});ap.push({c,date,name,doc:d,gross:net+vat(net),v});return d};
 const N=perMonth/4000;
 for(const c of CODES){
  const mine=suppliers.filter(()=>rand()<.45),clients=customers.filter(()=>rand()<.5);
  // Regular monthly costs with stable wording
  const regular=[...Array(14)].map((_,i)=>({name:mine[i],account:i<2?'602100':EXPENSE[i%EXPENSE.length],net:between(260000,1900000),fixed:i%3>0}));
  // One in the last month is missing on purpose, one ended, one is worded differently every month
  const gone=regular[4],ended=regular[7],reworded=regular[10];reworded.fixed=CODES.indexOf(c)%2===0;
  for(const p of PERIODS){
   for(const r of regular){
    if(p===LAST&&(r===gone||r===ended||r===reworded))continue;
    const net=r.fixed?r.net:Math.round(r.net*(.95+rand()*.1)),t=r===reworded?pick(['Site cover ','Attendance at ','Monthly visit, ','Works order '])+pick(A)+' '+pick(['depot','yard','office','unit'])+' '+p:r.name+' Ltd - monthly charge '+['Sep','Oct','Nov','Dec'][PERIODS.indexOf(p)]+' 2026';
    bill(c,day(p,between(3,9)),r.name,r.account,net,t)
   }
   if(p===LAST){
    plant('missing-accrual',c,{account:gone.account,supplier:gone.name,average:gone.net});
    plant('missing-accrual-reworded',c,{account:reworded.account,supplier:reworded.name,average:reworded.net,sameAmount:reworded.fixed});
    plant('ended-contract',c,{account:ended.account,supplier:ended.name,note:'Contract ended in November. An accrual here would be wrong.'})
   }
   for(let i=0;i<Math.round(430*N);i++)bill(c,workday(day(p,between(1,end(p)))),pick(mine),pick(EXPENSE),skew(1500,900000));
   for(let i=0;i<Math.round(360*N);i++){const net=skew(8000,2500000),n=pick(clients),doc='SINV'+(++inv);post(c,workday(day(p,between(1,end(p)))),'ARIN',messy(n)+' '+doc,[[120100,net+vat(net)],[pick([401100,401200]),-net,dims()],[230100,-vat(net)]],{doc,type:'CustRevenue'})}
   for(let i=0;i<Math.round(240*N);i++)post(c,workday(day(p,between(1,end(p)))),'APPM',pick(['BACS ','Faster payment ','Pymt '])+messy(pick(mine)),(v=>[[210100,v],[110100,-v]])(skew(5000,1500000)),{type:'VendPayment'});
   for(let i=0;i<Math.round(260*N);i++)post(c,workday(day(p,between(1,end(p)))),'ARPM',pick(['Receipt ','Rcpt - ','CR '])+messy(pick(clients)),(v=>[[110100,v],[120100,-v]])(skew(5000,2200000)),{type:'CustPayment'});
   const pay=between(14000000,16000000),tax=Math.round(pay*.3);post(c,day(p,28),'PAYR','Payroll '+p,[[601100,pay,'BU10-ADM-CC100'],[240100,-tax],[110100,tax-pay]],{journal:'PAY'});
   post(c,day(p,end(p)),'DEPN','Depreciation '+p,[[606100,350000,'BU10-FIN-CC100'],[160900,-350000]],{journal:'DEP'});
   for(let i=0;i<Math.round(40*N);i++){const v=skew(1000,400000);post(c,day(p,between(1,end(p))),'GENJ',pick(['Reclass ','Correction ','Recharge ','jnl - '])+pick(['cost centre','"misc" items','as per email, see file','<b>ops</b> & admin','café – staff'])+' '+(++inv),[[pick(EXPENSE),v,dims()],[pick(EXPENSE),-v,dims()]],{journal:'GEN'+inv})}
  }
  // Planted in the last month
  for(let i=0;i<4;i++){const n=pick(mine),net=between(60000,600000),acc=pick(EXPENSE),d=bill(c,day(LAST,between(2,10)),n,acc,net);const v=ap.at(-1).v;const how=['same number','same number','number typed differently','different number'][i];
   bill(c,day(LAST,between(11,22)),n,acc,net,null,{doc:[d,d,'INV '+d.replace(/\D/g,''),null][i]});plant('duplicate-invoice',c,{account:acc,doc:d,how,vouchers:[v,ap.at(-1).v],net})}
  for(let i=0;i<2;i++){const n=pick(mine),net=between(400000,3600000),t=[['Annual insurance policy','610100'],['Annual software licence','604100']][i];const d=bill(c,day(LAST,between(1,20)),n,t[1],net,n+' Ltd '+t[0]+' 01/12/2026 to 30/11/2027');plant('prepayment',c,{account:t[1],doc:d,net,defer:Math.round(net*334/365)})}
  {const n=pick(mine),net=between(900000,3000000),d=bill(c,day(LAST,between(3,18)),n,'609100',net,n+' Ltd - '+['new forklift','supply and install boiler','Rack server x2','warehouse racking phase 2','purchase of delivery van','extension works stage 1'][CODES.indexOf(c)]);plant('capital-in-repairs',c,{account:'609100',doc:d,net})}
  // Ordinary costs that look like problems, to count false alarms
  for(const t of ['van hire','server hosting','boiler service']){const n=pick(mine),d=bill(c,day(LAST,between(3,18)),n,'609100',between(300000,900000),n+' Ltd - '+t);plant('innocent',c,{doc:d,note:t+' is a running cost, not an asset'})}
  {const n=pick(mine),net=between(20000,90000);for(const x of [6,20])bill(c,day(LAST,x),n,'501100',net,n+' Ltd - pallet delivery');plant('innocent',c,{vouchers:ap.slice(-2).map(r=>r.v),note:'Two real deliveries at the same price'})}
  {const v=between(9000000,15000000);post(c,day(LAST,30),'GENJ','Year end jnl - as discussed',[[605100,v,'BU10-FIN-CC100'],[220100,-v]],{journal:'YE1'});plant('unusual-movement',c,{account:'605100',net:v})}
 }
 // Intercompany recharges between each neighbour pair, with some that do not agree
 CODES.forEach((c,i)=>{const o=CODES[(i+1)%CODES.length];for(const p of PERIODS)for(let k=0;k<6;k++){
  const v=between(200000,2500000),doc='IC-'+c.slice(0,2)+o.slice(0,2)+'-'+p.slice(2).replace('-','')+'-'+k,d=day(p,between(20,28)),bad=p===LAST?[null,null,null,i%2?'difference':null,i%3===0?'missing-side':null,i===4?'no-reference':null][k]:null;
  post(c,d,'ICIN','Mgmt recharge '+COMPANIES[o]+' '+doc,[[131000,v,'---'+o],[402100,-v,'BU10-FIN-CC100']],{doc,journal:'IC'});
  const w=bad==='difference'?v-between(100,90000):v;
  if(bad!=='missing-side')post(o,d,'ICIN','Mgmt recharge '+COMPANIES[c]+(bad==='no-reference'?'':' '+doc),[[607100,w,'BU10-FIN-CC100'],[211000,-w,'---'+c]],{doc:bad==='no-reference'?'':doc,journal:'IC'});
  if(bad)plant('intercompany-'+bad,c,{other:o,doc,net:v,gap:bad==='difference'?v-w:v})
 }});
 // Trial balance: opening balances balanced to retained earnings
 const tb=[],closing={};
 for(const c of CODES){
  const bal={110100:between(1.5e9,3e9),120100:between(5e8,9e8),160100:between(3e8,6e8),160900:-between(5e7,9e7),140100:between(1e6,5e6),210100:-between(4e8,8e8),220100:-between(1e7,4e7),230100:-between(1e7,6e7),240100:-between(3e6,9e6),310100:-1e7};bal[320100]=-Object.values(bal).reduce((a,b)=>a+b,0);
  for(const p of PERIODS){
   const m={};for(const l of lines)if(l.company===c&&l.p===p){m[l.account]??=[0,0];m[l.account][l.amount<0?1:0]+=Math.abs(l.amount)}
   for(const a of Object.keys(CHART)){const o=bal[a]||0,[dr,cr]=m[a]||[0,0];if(!o&&!dr&&!cr)continue;bal[a]=o+dr-cr;tb.push([c,p,a,CHART[a],o,dr,cr,bal[a]])}
  }
  closing[c]={...bal}
 }
 // Bank statements for the last month: banked days later, batched receipts, items nobody posted, and slips
 const bank={},bankClosing={};
 for(const c of CODES){
  const gl=lines.filter(l=>l.company===c&&l.p===LAST&&l.account==='110100'),out=[],late=[];let n=0;const add=(d,v,t)=>out.push([c+'-S'+String(++n).padStart(5,'0'),d,v,t]);
  const batchDay=day(LAST,16),found=gl.filter(l=>l.amount>0&&l.date===workday(batchDay)).slice(0,12),batch=found.length>1?found:[],slips=gl.filter(l=>l.amount<-20000&&!batch.includes(l)&&l.date<day(LAST,20)).slice(3,5);
  for(const l of gl){
   if(batch.includes(l))continue;
   const lag=l.amount<0?pick([0,0,0,1,1,2,3]):pick([0,0,1,2]),d=plus(l.date,lag);
   if(d.slice(0,7)!==LAST){late.push(l);continue}
   if(slips.includes(l)){const cents=Math.abs(l.amount),wrong=cents+900;add(d,-wrong,l.text.toUpperCase());plant('bank-amount-slip',c,{voucher:l.voucher,ledger:l.amount,bank:-wrong});continue}
   add(d,l.amount,rand()<.5?l.text.toUpperCase().slice(0,18):l.text)
  }
  if(batch.length){const v=batch.reduce((a,l)=>a+l.amount,0);add(workday(batchDay),v,'BATCH DEPOSIT '+batch.length+' ITEMS');plant('batched-receipt',c,{vouchers:batch.map(l=>l.voucher),bank:v})}
  for(const [t,v] of [['MONTHLY CHARGES',-between(1500,9000)],['INTEREST PAID GROSS',between(20000,90000)],['UNPAID DD',-between(20000,80000)]]){add(day(LAST,31),v,t);plant('bank-not-in-ledger',c,{text:t,bank:v})}
  if(late.length)plant('timing-differences',c,{count:late.length,total:late.reduce((a,l)=>a+l.amount,0),vouchers:late.map(l=>l.voucher)});
  bank[c]=out.sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);
  bankClosing[c]=closing[c][110100]-gl.reduce((a,l)=>a+l.amount,0)+out.reduce((a,r)=>a+r[2],0)
 }
 // Supplier ledger for the first company, as another system would export it
 const C=CODES[0],sub=[];let subGap=0;
 {const gl=lines.filter(l=>l.company===C&&l.p===LAST&&l.account==='210100'),bills=gl.filter(l=>l.type==='PurchInvoice'),skip=new Set(bills.slice(20,26)),price=new Set(bills.slice(40,44));
  for(const l of gl){
   if(skip.has(l)){plant('not-in-supplier-ledger',C,{doc:l.doc,ledger:l.amount});subGap+=l.amount;continue}
   const x=price.has(l)?1250:0;if(x){plant('supplier-price-difference',C,{doc:l.doc,gap:x});subGap-=x}
   sub.push([l.doc||l.voucher,l.date,l.text,-l.amount-x])
  }
  for(let i=0;i<5;i++){const v=between(10000,300000),doc='LATE-'+i;sub.push([doc,day(LAST,31),'Late invoice',v]);plant('not-in-ledger',C,{doc,ledger:-v});subGap+=v}
 }
 const subClosing=closing[C][210100]-subGap;
 return {lines,tb,bank,bankClosing,sub,subClosing,answers,closing}
}
const money=n=>(n<0?'-':'')+Math.trunc(Math.abs(n)/100)+'.'+String(Math.abs(n)%100).padStart(2,'0');
const comma=n=>{const [w,f]=money(Math.abs(n)).split('.'),x=w.replace(/\B(?=(\d{3})+$)/g,',')+'.'+f;return n<0?'('+x+')':x};
const cell=v=>/[",\r\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':String(v),csv=(rows,eol='\r\n')=>rows.map(r=>r.map(cell).join(',')).join(eol)+eol;
const HEAD=['DataArea','JournalNumber','Voucher','AccountingDate','LedgerAccount','MainAccount','AccountingCurrencyAmount','IsCredit','TransactionCurrencyCode','Description','PostingType','PostingLayer','DocumentNumber','GeneralJournalAccountEntryRecId'];
// Companies export in different styles: ISO dates or UK dates, plain or bracketed amounts, with or without a byte order mark.
const glRow=(l,k)=>[k%2?l.company.toLowerCase():l.company,l.journal,l.voucher,k%3===1?l.date.split('-').reverse().join('/'):l.date+'T12:00:00',l.led,l.account,k%3===2?comma(l.amount):money(l.amount),l.amount<0?'Yes':'No','GBP',l.text,l.type,'Current',l.doc,l.id];
function write(dir,perMonth,seed){
 const m=make(perMonth,seed);fs.mkdirSync(dir,{recursive:true});const put=(f,t)=>fs.writeFileSync(path.join(dir,f),t),files={gl:[]};
 CODES.forEach((c,k)=>{for(const p of PERIODS){const f='GL-'+c+'-'+p+'.csv',rows=m.lines.filter(l=>l.company===c&&l.p===p);put(f,(k%3===1?'\uFEFF':'')+csv([HEAD,...rows.map(l=>glRow(l,k))],k%2?'\n':'\r\n')+(k%2?'\n\n':''));files.gl.push(f)}});
 put('trial-balance.csv',csv([['LegalEntity','Period','MainAccount','Name','OpeningBalance','Debit','Credit','ClosingBalance'],...m.tb.map(r=>[...r.slice(0,4),...r.slice(4).map(money)])]));
 for(const c of CODES)put('bank-'+c+'.csv',csv([['id','date','amount','description'],...m.bank[c].map(r=>[r[0],r[1],money(r[2]),r[3]])]));
 put('supplier-ledger-ALDR.csv',csv([['Invoice','Posting date','Description','Amount'],...m.sub.map(r=>[r[0],r[1].split('-').reverse().join('/'),r[2],comma(r[3])])]));
 for(const c of CODES)put('group-tb-'+c+'.csv',csv([['Account','Name','Balance'],...m.tb.filter(r=>r[0]===c&&r[1]===LAST).map(r=>[r[2],r[3],money(r[7])])]));
 const base=m.lines.filter(l=>l.company==='ALDR'&&l.p===LAST).slice(0,300).map(l=>glRow(l,0));while(base.at(-1)[2]===m.lines.filter(l=>l.company==='ALDR'&&l.p===LAST)[base.length]?.voucher)base.pop();
 put('bad-cut-off.csv',csv([HEAD,...base.slice(0,-1)]));put('bad-overlap.csv',csv([HEAD,...base,...base.slice(0,30)]));put('bad-amounts.csv',csv([HEAD,...base.map((r,i)=>i%50?r:r.map((v,j)=>j===6?pick6(i):v))]));
 put('answers.json',JSON.stringify({companies:COMPANIES,period:LAST,lines:m.lines.length,bankClosing:m.bankClosing,supplierClosing:m.subClosing,answers:m.answers},null,1));
 return {...m,files}
}
const pick6=i=>['n/a','12.345','#REF!'][i/50%3|0];
module.exports={make,write,COMPANIES,CODES,PERIODS,CHART};
if(require.main===module){const [dir,n,seed]=process.argv.slice(2);if(!dir){console.error('Give a folder for the files.');process.exit(1)}const m=write(dir,+n||4000,+seed||7);console.log(m.lines.length+' ledger lines, '+m.answers.length+' planted items, in '+dir)}
