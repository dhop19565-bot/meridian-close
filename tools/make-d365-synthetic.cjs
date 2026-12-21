'use strict';
/*
 Generates the fictional D365-format dataset in fixtures/d365/. Deterministic:
 the same seed always gives byte-identical files (test-d365.cjs checks this).

   node tools/make-d365-synthetic.cjs [outDir]

 Two fictional UK entities, GBP, September–November 2026. Every voucher
 balances and the trial balance ties to the GL. Issues are planted on purpose
 and listed in planted-issues.json, the answer key for tests and demos.
 Entirely made up. Any resemblance to a real company is accidental.
*/
const fs=require('node:fs'),path=require('node:path');

const SEED=20261221;
const PERIODS=['2026-09','2026-10','2026-11'];
const ENTITIES={
 LKUK:{name:'Larkspur Trading Ltd',bu:'BU10',partner:'FWUK'},
 FWUK:{name:'Fenwick Services Ltd',bu:'BU20',partner:'LKUK'}
};
const CHART=[
 ['110100','Bank - current account','Asset',''],
 ['120100','Trade receivables','Asset',''],
 ['131010','Intercompany receivable - FWUK','Asset','FWUK'],
 ['131020','Intercompany receivable - LKUK','Asset','LKUK'],
 ['140100','Prepayments','Asset',''],
 ['160100','Fixed assets - cost','Asset',''],
 ['160900','Fixed assets - accumulated depreciation','Asset',''],
 ['210100','Trade payables','Liability',''],
 ['211010','Intercompany payable - FWUK','Liability','FWUK'],
 ['211020','Intercompany payable - LKUK','Liability','LKUK'],
 ['220100','Accruals','Liability',''],
 ['230100','VAT control','Liability',''],
 ['240100','PAYE and NI payable','Liability',''],
 ['310100','Share capital','Equity',''],
 ['320100','Retained earnings','Equity',''],
 ['401100','Sales - services','Revenue',''],
 ['402100','Intercompany management fee income','Revenue',''],
 ['501100','Direct costs','Expense',''],
 ['601100','Salaries','Expense',''],
 ['602100','Rent and rates','Expense',''],
 ['603100','Utilities','Expense',''],
 ['604100','IT and software','Expense',''],
 ['605100','Professional fees','Expense',''],
 ['606100','Depreciation','Expense',''],
 ['607100','Intercompany management fee expense','Expense',''],
 ['608100','Bank charges','Expense',''],
 ['609100','Cleaning and maintenance','Expense','']
];
const TYPE=Object.fromEntries(CHART.map(c=>[c[0],c[2]]));
const IC_RECEIVABLE={LKUK:'131010',FWUK:'131020'},IC_PAYABLE={LKUK:'211010',FWUK:'211020'};
const MGMT_FEE=2500000;           // £25,000.00 a month, LKUK charges FWUK
const OPENING={                   // pennies, debit positive, balanced per entity
 LKUK:{'110100':41250000,'120100':18600000,'160100':9600000,'160900':-2880000,'140100':720000,'210100':-6430000,'230100':-2140000,'240100':-1910000,'220100':-850000,'310100':-10000000,'320100':-48460000,'131010':2500000},
 FWUK:{'110100':12875000,'120100':9440000,'160100':4800000,'160900':-1440000,'210100':-3970000,'230100':-1180000,'240100':-1240000,'310100':-100000,'320100':-16685000,'211020':-2500000}
};

function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rand=rng(SEED);
const between=(lo,hi)=>Math.round(lo+(hi-lo)*rand());          // pennies
const pick=a=>a[Math.floor(rand()*a.length)];
const lastDay=p=>new Date(Date.UTC(+p.slice(0,4),+p.slice(5,7),0)).getUTCDate();
const day=(p,d)=>p+'-'+String(Math.min(d,lastDay(p))).padStart(2,'0');

const lines=[],counters={},planted=[];
let recId=5637144576;
function voucher(entity,prefix){counters[entity+prefix]=(counters[entity+prefix]||0)+1;return entity.slice(0,2)+'-'+prefix+String(counters[entity+prefix]).padStart(6,'0')}
function post(entity,date,prefix,postingType,description,legs,{document='',journal=''}={}){
 const v=voucher(entity,prefix),sum=legs.reduce((s,l)=>s+l[1],0);
 if(sum)throw Error('Generator bug: unbalanced '+v);
 for(const [account,amount,dims={}] of legs){
  const bu=ENTITIES[entity].bu,isPL=['Revenue','Expense'].includes(TYPE[account]);
  const ledgerAccount=isPL?[account,dims.bu??bu,dims.dept??'',dims.cc??''].join('-'):account;
  lines.push({DataArea:entity,JournalNumber:journal||'',Voucher:v,AccountingDate:date+'T12:00:00',LedgerAccount:ledgerAccount,MainAccount:account,
   AccountingCurrencyAmount:amount,IsCredit:amount<0?'Yes':'No',TransactionCurrencyCode:'GBP',Description:description,PostingType:postingType,
   PostingLayer:'Current',DocumentNumber:document,GeneralJournalAccountEntryRecId:String(recId++)})
 }
 return v
}
const vat=net=>Math.round(net*0.2);
const DEPTS={OPS:'CC200',SAL:'CC300',FIN:'CC100',ITS:'CC400'};
const CUSTOMERS=['Brightwater Clinics','Oakmere Schools Trust','Pelham Retail Group','Quayside Hotels','Redfern Logistics','Stanmore Leisure','Thistle Dental','Upton Veterinary'];
const SUPPLIERS={'501100':['Copperline Subcontracting','Mason & Vale Staffing'],'602100':['Westbury Property Management'],'603100':['Northern Grid Energy','Clearwater Utilities'],'604100':['Cloudnest Software','Byteworks IT'],'605100':['Ashdown Audit LLP','Greaves Legal'],'609100':['Sparkle Commercial Cleaning']};

let accrued={};
for(const p of PERIODS){
 for(const e of Object.keys(ENTITIES)){
  const scale=e==='LKUK'?1:0.45,sales=[],invoices=[];
  // Reverse last month's audit fee accrual
  if(accrued[e]){post(e,day(p,1),'GNJL','LedgerJournal','Reverse audit fee accrual',[['220100',accrued[e]],['605100',-accrued[e],{dept:'FIN',cc:'CC100'}]],{journal:e+'-GJ-'+p.replace('-','')+'R'});accrued[e]=0}
  // Sales invoices and receipts
  const n=e==='LKUK'?7:5;
  for(let i=0;i<n;i++){
   const net=Math.round(between(450000,2600000)*(e==='LKUK'?1:0.8)),d=day(p,2+i*4),cust=pick(CUSTOMERS);
   const doc='INV-'+e+'-'+p.replace('-','')+String(i+1).padStart(2,'0');
   post(e,d,'ARIN','CustRevenue','Services - '+cust,[['120100',net+vat(net)],['401100',-net,{dept:'SAL',cc:'CC300'}],['230100',-vat(net)]],{document:doc});
   sales.push([net+vat(net),cust,doc])
  }
  // Customers pay most invoices in the same month (keeps receivables realistic)
  sales.slice(0,n-2).forEach(([gross,cust,doc],i)=>post(e,day(p,9+i*3),'ARPY','Bank','Receipt - '+cust,[['110100',gross],['120100',-gross]],{document:doc}));
  // Supplier invoices
  const costs=[['501100',between(1800000,3200000),'OPS'],['602100',e==='LKUK'?1450000:620000,'OPS'],['603100',between(180000,320000),'OPS'],['604100',between(240000,520000),'ITS'],['605100',between(150000,450000),'FIN'],['609100',between(90000,160000),'OPS']];
  costs.forEach(([acc,netRaw,dept],i)=>{
   const net=Math.round(netRaw*scale),sup=pick(SUPPLIERS[acc]),doc='PI-'+sup.split(' ')[0].toUpperCase()+'-'+p.replace('-','')+'-'+e;
   let dims={dept,cc:DEPTS[dept]};
   // PLANTED (warning): FWUK September IT invoice has no Department or CostCenter
   if(e==='FWUK'&&p==='2026-09'&&acc==='604100'){dims={dept:'',cc:''};planted.push({id:'missing-dimension',severity:'warning',entity:e,period:p,account:acc,document:doc,detail:'IT invoice posted without Department/CostCenter. The importer warns with code missing-dimension when requiredDimensions includes Department.'})}
   const v=post(e,day(p,5+i*3),'APIN','VendBalance',(acc==='605100'?'Professional fees':CHART.find(c=>c[0]===acc)[1])+' - '+sup,[[acc,net,dims],['230100',vat(net)],['210100',-(net+vat(net))]],{document:doc});
   invoices.push([net+vat(net),sup,doc,v])
  });
  invoices.slice(0,4).forEach(([gross,sup,doc],i)=>post(e,day(p,20+i),'APPY','Bank','Payment - '+sup,[['210100',gross],['110100',-gross]],{document:doc}));
  // PLANTED (mispost): FWUK October office cleaning capitalised to fixed assets
  if(e==='FWUK'&&p==='2026-10'){
   const net=625000,doc='PI-SPARKLE-202610-DEEP';
   const v=post(e,day(p,17),'APIN','VendBalance','Office deep clean - October - Sparkle Commercial Cleaning',[['160100',net],['230100',vat(net)],['210100',-(net+vat(net))]],{document:doc});
   planted.push({id:'mispost',severity:'issue',entity:e,period:p,voucher:v,account:'160100',shouldBe:'609100',amount:net,document:doc,detail:'£6,250.00 office cleaning debited to Fixed assets - cost (160100) instead of Cleaning and maintenance (609100). Below the £10,000 capitalisation threshold and has no asset record.'})
  }
  // Payroll: gross by department, deductions to PAYE, net from bank
  const gross={OPS:Math.round(between(3800000,4200000)*scale),SAL:Math.round(between(1500000,1700000)*scale),FIN:Math.round(between(900000,1000000)*scale),ITS:Math.round(between(700000,800000)*scale)};
  const total=Object.values(gross).reduce((a,b)=>a+b,0),paye=Math.round(total*0.31);
  post(e,day(p,25),'PAYR','LedgerJournal','Payroll '+p,[...Object.entries(gross).map(([d,g])=>['601100',g,{dept:d,cc:DEPTS[d]}]),['240100',-paye],['110100',-(total-paye)]],{journal:e+'-PAY-'+p.replace('-','')});
  // Pay last month's PAYE (opening balance for September)
  const payePrev=p==='2026-09'?-OPENING[e]['240100']:lines.filter(l=>l.DataArea===e&&l.MainAccount==='240100'&&l.AccountingCurrencyAmount<0&&l.AccountingDate.startsWith(PERIODS[PERIODS.indexOf(p)-1])).reduce((s,l)=>s-l.AccountingCurrencyAmount,0);
  post(e,day(p,19),'APPY','Bank','HMRC PAYE and NI',[['240100',payePrev],['110100',-payePrev]]);
  // Depreciation
  const dep=e==='LKUK'?160000:80000;
  post(e,day(p,31),'GNJL','LedgerJournal','Monthly depreciation',[['606100',dep,{dept:'FIN',cc:'CC100'}],['160900',-dep]],{journal:e+'-GJ-'+p.replace('-','')+'D'});
  // Audit fee accrual (reversed next month)
  const acc=e==='LKUK'?350000:180000;accrued[e]=acc;
  post(e,day(p,31),'GNJL','LedgerJournal','Accrue audit fee',[['605100',acc,{dept:'FIN',cc:'CC100'}],['220100',-acc]],{journal:e+'-GJ-'+p.replace('-','')+'A'});
  // Bank charges
  const bc=between(2500,9000);
  post(e,day(p,28),'GNJL','Bank','Bank charges',[['608100',bc,{dept:'FIN',cc:'CC100'}],['110100',-bc]]);
 }
 // Intercompany management fee: LKUK charges FWUK, settled the following month
 const doc='ICMF-'+p.replace('-','');
 post('LKUK',day(p,30),'GNJL','LedgerJournal','Management fee to FWUK '+p,[[IC_RECEIVABLE.LKUK,MGMT_FEE],['402100',-MGMT_FEE,{dept:'FIN',cc:'CC100'}]],{document:doc});
 let fw=MGMT_FEE;
 // PLANTED (IC mismatch): FWUK books November fee at the old rate
 if(p==='2026-11'){fw=2250000;planted.push({id:'intercompany-mismatch',severity:'issue',entities:['LKUK','FWUK'],period:p,document:doc,receivable:{entity:'LKUK',account:'131010',amount:MGMT_FEE},payable:{entity:'FWUK',account:'211020',amount:fw},difference:MGMT_FEE-fw,detail:'LKUK charged £25,000.00 management fee for November. FWUK booked £22,500.00 (old rate), leaving a £2,500.00 intercompany difference at 30 November.'})}
 post('FWUK',day(p,30),'GNJL','LedgerJournal','Management fee from LKUK '+p,[['607100',fw,{dept:'FIN',cc:'CC100'}],[IC_PAYABLE.FWUK,-fw]],{document:doc});
 // Settle the prior month's fee in cash (opening balance for September), quoting the fee reference
 const prev='ICMF-'+(p==='2026-09'?'202608':PERIODS[PERIODS.indexOf(p)-1].replace('-',''));
 post('FWUK',day(p,15),'APPY','Bank','Settle management fee to LKUK',[[IC_PAYABLE.FWUK,MGMT_FEE],['110100',-MGMT_FEE]],{document:prev});
 post('LKUK',day(p,15),'ARPY','Bank','Receipt management fee from FWUK',[['110100',MGMT_FEE],[IC_RECEIVABLE.LKUK,-MGMT_FEE]],{document:prev});
}

// Trial balance per entity and period, derived from opening + GL
const tb=[];
for(const e of Object.keys(ENTITIES)){
 let bal={...OPENING[e]};
 for(const p of PERIODS){
  const mv={};
  for(const l of lines)if(l.DataArea===e&&l.AccountingDate.startsWith(p)){mv[l.MainAccount]??={dr:0,cr:0};l.AccountingCurrencyAmount>0?mv[l.MainAccount].dr+=l.AccountingCurrencyAmount:mv[l.MainAccount].cr-=l.AccountingCurrencyAmount}
  const accounts=CHART.map(c=>c[0]).filter(a=>bal[a]||mv[a]);
  const next={};
  for(const a of accounts){
   const o=bal[a]||0,m=mv[a]||{dr:0,cr:0},c=o+m.dr-m.cr;
   tb.push({LegalEntity:e,Period:p,MainAccount:a,Name:CHART.find(x=>x[0]===a)[1],OpeningBalance:o,Debit:m.dr,Credit:m.cr,ClosingBalance:c});
   if(c)next[a]=c
  }
  bal=next
 }
}

// Bank statement closing balances. PLANTED (unbalanced rec): LKUK November statement
// includes a £1,200.00 receipt and £84.60 charges that are not in the GL.
const gbal=(e,p)=>tb.find(r=>r.LegalEntity===e&&r.Period===p&&r.MainAccount==='110100').ClosingBalance;
const extra=[{id:'STMT-LK-2611-901',date:'2026-11-30',amount:120000,description:'BACS receipt Quayside Hotels ref INV-LKUK-20261104'},{id:'STMT-LK-2611-902',date:'2026-11-30',amount:-8460,description:'Card terminal fees November'}];
const statements=[];
for(const e of Object.keys(ENTITIES))for(const p of PERIODS){
 let s=gbal(e,p);
 if(e==='LKUK'&&p==='2026-11')s+=extra.reduce((a,x)=>a+x.amount,0);
 statements.push({Entity:e,BankAccount:'110100',Period:p,StatementDate:day(p,31),StatementClosingBalance:s})
}
planted.push({id:'unreconciled-bank',severity:'issue',entity:'LKUK',period:'2026-11',account:'110100',glClosing:gbal('LKUK','2026-11'),statementClosing:gbal('LKUK','2026-11')+extra.reduce((a,x)=>a+x.amount,0),difference:extra.reduce((a,x)=>a+x.amount,0),items:extra,detail:'Bank statement exceeds the GL by £1,115.40: an unposted £1,200.00 customer receipt less £84.60 unposted card fees.'});
// Statement lines for LKUK November in the bank31 CSV format (id,date,amount,description)
const stmtLines=lines.filter(l=>l.DataArea==='LKUK'&&l.MainAccount==='110100'&&l.AccountingDate.startsWith('2026-11')).map(l=>({id:'STMT-'+l.GeneralJournalAccountEntryRecId,date:l.AccountingDate.slice(0,10),amount:l.AccountingCurrencyAmount,description:l.Description})).concat(extra);

// Write files
const out=path.resolve(process.argv[2]||path.join(__dirname,'..','fixtures','d365'));
fs.mkdirSync(out,{recursive:true});
const money=p=>(p<0?'-':'')+(Math.abs(p)/100).toFixed(2);
const q=v=>/[",\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
function csv(file,rows,cols,moneyCols=[]){fs.writeFileSync(path.join(out,file),[cols.join(','),...rows.map(r=>cols.map(c=>q(moneyCols.includes(c)?money(r[c]):r[c])).join(','))].join('\r\n')+'\r\n')}
csv('chart-of-accounts.csv',CHART.map(([MainAccount,Name,Type,Counterparty])=>({MainAccount,Name,Type,Counterparty})),['MainAccount','Name','Type','Counterparty']);
csv('gl-entries.csv',lines,['DataArea','JournalNumber','Voucher','AccountingDate','LedgerAccount','MainAccount','AccountingCurrencyAmount','IsCredit','TransactionCurrencyCode','Description','PostingType','PostingLayer','DocumentNumber','GeneralJournalAccountEntryRecId'],['AccountingCurrencyAmount']);
csv('trial-balance.csv',tb,['LegalEntity','Period','MainAccount','Name','OpeningBalance','Debit','Credit','ClosingBalance'],['OpeningBalance','Debit','Credit','ClosingBalance']);
csv('bank-statements.csv',statements,['Entity','BankAccount','Period','StatementDate','StatementClosingBalance'],['StatementClosingBalance']);
csv('bank-statement-lines-LKUK-2026-11.csv',stmtLines,['id','date','amount','description'],['amount']);
fs.writeFileSync(path.join(out,'planted-issues.json'),JSON.stringify({seed:SEED,entities:ENTITIES,periods:PERIODS,amountsIn:'pennies',capitalisationThreshold:1000000,issues:planted},null,1)+'\n');
console.log('Wrote',lines.length,'GL lines,',tb.length,'TB rows and',planted.length,'planted issues to',out);
