'use strict';
/*
 Dynamics 365 Finance file adapter: reads CSV exports of
   - GL entries (data entity "General journal account entry", GeneralJournalAccountEntryEntity)
   - trial balance (Trial balance list page export, with legal entity and period columns)
 and returns the canonical shape defined in erp-adapter.js. Schema and examples:
 docs/d365-import.md. Self-contained (own CSV and money parsing) so it runs in the
 browser, worker.cjs and tests. Read-only: nothing is ever sent to D365.
*/
const d365Aliases={
 entity:['DataArea','dataAreaId','DataAreaId','LegalEntity','Legal entity','Company'],
 date:['AccountingDate','Accounting date','Date'],
 voucher:['Voucher'],
 journal:['JournalNumber','Journal number'],
 ledgerAccount:['LedgerAccount','AccountDisplayValue','Ledger account','Account'],
 mainAccount:['MainAccount','Main account','MainAccountId'],
 amount:['AccountingCurrencyAmount','Amount in accounting currency'],
 isCredit:['IsCredit','Credit'],
 currency:['AccountingCurrency','AccountingCurrencyCode'],
 transactionCurrency:['TransactionCurrencyCode','Currency'],
 description:['Description','Text'],
 postingType:['PostingType','Posting type'],
 postingLayer:['PostingLayer','Posting layer'],
 documentNumber:['DocumentNumber','Document number'],
 lineId:['GeneralJournalAccountEntryRecId','RecId'],
 // trial balance
 period:['Period','FiscalPeriod','Fiscal period'],
 accountName:['Name','MainAccountName','Main account name','Account name'],
 opening:['OpeningBalance','Opening balance'],
 debit:['Debit','Debit amount'],
 credit:['Credit','Credit amount'],
 closing:['ClosingBalance','Closing balance']
};
const d365DefaultDimensions=['BusinessUnit','Department','CostCenter'];
const d365Norm=s=>String(s).replace(/^\uFEFF/,'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');

function d365Csv(text){
 if(typeof text!=='string')throw Error('Provide the CSV as text.');
 text=text.replace(/^\uFEFF/,'');
 const rows=[];let row=[],cell='',q=false,i=0;
 for(;i<text.length;i++){
  const c=text[i];
  if(q){
   if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}
   else cell+=c
  }else if(c==='"'&&cell==='')q=true;
  else if(c===',')(row.push(cell),cell='');
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}
  else cell+=c
 }
 if(q)throw Error('Unclosed quote in the CSV. Check the export was not cut off.');
 if(cell!==''||row.length){row.push(cell);rows.push(row)}
 return rows.filter(r=>r.some(x=>x.trim()!==''))
}
// Signed GBP text to integer pennies. Accepts 1234.5, -1,234.56, (1,234.56), 1234.560000.
function d365Pennies(raw){
 let s=String(raw??'').trim();
 if(!s)return null;
 let neg=false;
 if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1).trim()}
 if(/^[+-]/.test(s)){neg=neg!==(s[0]==='-');s=s.slice(1)}
 if(!/^(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(s))return NaN;
 let [whole,frac='']=s.replaceAll(',','').split('.');
 if(/[1-9]/.test(frac.slice(2)))return NaN;
 const p=Number(whole)*100+Number((frac+'00').slice(0,2));
 if(!Number.isSafeInteger(p))return NaN;
 return neg&&p?-p:p
}
function d365Date(raw,order='DMY'){
 const s=String(raw??'').trim();
 let y,m,d,x;
 if((x=/^(\d{4})-(\d{2})-(\d{2})(?:[T ]\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.exec(s)))[,y,m,d]=x;
 else if((x=/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?: \d{1,2}:\d{2}(?::\d{2})?(?: ?[AP]M)?)?$/i.exec(s)))order==='MDY'?[,m,d,y]=x:[,d,m,y]=x;
 else return null;
 const iso=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
 const t=new Date(iso+'T00:00:00Z');
 return !isNaN(t)&&t.toISOString().slice(0,10)===iso?iso:null
}
function d365Bool(raw){
 const s=d365Norm(raw);
 if(['yes','true','1'].includes(s))return true;
 if(['no','false','0'].includes(s))return false;
 return null
}
function d365Header(header,wanted,required,errors){
 const norm=header.map(d365Norm),idx={};
 const dup=norm.filter((h,i)=>h&&norm.indexOf(h)!==i);
 if(dup.length)errors.push({row:1,column:header[norm.indexOf(dup[0])],code:'duplicate-column',message:'Column "'+header[norm.indexOf(dup[0])]+'" appears more than once. Remove the duplicate before importing.'});
 for(const k of wanted){
  const aliases=d365Aliases[k]||[k];
  idx[k]=norm.findIndex(h=>aliases.some(a=>d365Norm(a)===h))
 }
 for(const group of required){
  const opts=[].concat(group);
  if(opts.every(k=>idx[k]<0))errors.push({row:1,column:(d365Aliases[opts[0]]||[opts[0]])[0],code:'missing-column',message:'Missing column '+opts.map(k=>'"'+(d365Aliases[k]||[k])[0]+'"').join(' or ')+'. Export it from D365 or rename the header to match docs/d365-import.md.'})
 }
 return idx
}
function d365Meta(source,count,items){
 const totals={};
 for(const l of items){const k=l.entity+'/'+l.period;totals[k]??={debit:0,credit:0};totals[k].debit+=l.debit;totals[k].credit+=l.credit}
 return {source,rowCount:count,entities:[...new Set(items.map(l=>l.entity))].sort(),periods:[...new Set(items.map(l=>l.period))].sort(),totals}
}
// Chart of accounts CSV: MainAccount,Name,Type,Counterparty. Type: Asset|Liability|Equity|Revenue|Expense.
function d365ParseChart(text){
 const rows=d365Csv(text),h=rows.shift().map(d365Norm),get=(r,k)=>(r[h.indexOf(d365Norm(k))]??'').trim();
 if(!['mainaccount','name','type'].every(k=>h.includes(k)))throw Error('Chart needs MainAccount, Name and Type columns.');
 return new Map(rows.map(r=>[get(r,'MainAccount'),{mainAccount:get(r,'MainAccount'),name:get(r,'Name'),type:get(r,'Type'),counterparty:get(r,'Counterparty')||null}]))
}
/*
 options: {
   dimensions: ['BusinessUnit','Department','CostCenter']  order of segments after MainAccount in LedgerAccount
   dateOrder: 'DMY' | 'MDY'          for slash dates (ISO always accepted)
   accountingCurrency: 'GBP'
   entities: ['HLUK', ...]           optional allow-list
   periods: ['2026-11', ...]         optional allow-list
   chart: Map from d365ParseChart    optional; enables unknown-account and dimension checks
   requiredDimensions: ['Department'] required on Revenue/Expense accounts (needs chart); missing = warning
   counterpartyDimension: 'Intercompany' dimension (segment or column) holding the IC counterparty code
   counterpartyByAccount: {'131010':'FWUK'} IC counterparty per main account (chart Counterparty also used)
   maxErrors: 200
 }
*/
function d365ReadGL(text,options={}){
 let rows;
 try{rows=d365Csv(text)}catch(e){return d365Fail([{row:0,column:'',code:'bad-csv',message:e.message}],options)}
 return d365ReadGLRows(rows,options)
}
function d365Fail(errors,o={}){
 return {ok:false,lines:[],errors:errors.slice(0,o.maxErrors||200),warnings:[],meta:{source:o.source||'d365-file',rowCount:0,entities:[],periods:[],totals:{},errorCount:errors.length}}
}
// Same validation for any source that yields a header row plus string rows (CSV, OData JSON).
function d365ReadGLRows(rows,options={}){
 const errors=[],warnings=[],o={dimensions:d365DefaultDimensions,dateOrder:'DMY',accountingCurrency:'GBP',requiredDimensions:[],maxErrors:200,source:'d365-file',...options};
 const fail=()=>({...d365Fail(errors,o),warnings});
 if(rows.length<2){errors.push({row:0,column:'',code:'empty-file',message:'There are no GL lines. Check the export or the date range and filters.'});return fail()}
 const header=rows[0];
 const idx=d365Header(header,['entity','date','voucher','journal','ledgerAccount','mainAccount','amount','isCredit','currency','transactionCurrency','description','postingType','postingLayer','documentNumber','lineId',...o.dimensions,...(o.counterpartyDimension&&!o.dimensions.includes(o.counterpartyDimension)?[o.counterpartyDimension]:[])],['entity','date','voucher',['ledgerAccount','mainAccount'],'amount','isCredit'],errors);
 if(errors.length)return fail();
 const lines=[],seen=new Map(),vouchers=new Map();
 const add=(row,column,code,message,list=errors)=>list.push({row,column,code,message});
 rows.slice(1).forEach((r,n)=>{
  const row=n+2,get=k=>idx[k]>=0?String(r[idx[k]]??'').trim():'';
  if(r.length>header.length&&r.slice(header.length).some(x=>x.trim()))return add(row,'','row-too-wide','Row has more values than the header. Check for unquoted commas in descriptions.');
  const before=errors.length;
  const entity=get('entity').toUpperCase();
  if(!entity)add(row,'DataArea','missing-entity','Legal entity (DataArea) is blank.');
  else if(o.entities&&!o.entities.includes(entity))add(row,'DataArea','unknown-entity','Legal entity "'+entity+'" is not in this workspace ('+o.entities.join(', ')+').');
  const date=d365Date(get('date'),o.dateOrder);
  if(!date)add(row,'AccountingDate','bad-date','AccountingDate "'+get('date')+'" is not a valid date. Use YYYY-MM-DD or '+(o.dateOrder==='MDY'?'MM/DD/YYYY':'DD/MM/YYYY')+'.');
  const period=date?.slice(0,7);
  if(period&&o.periods&&!o.periods.includes(period))add(row,'AccountingDate','period-out-of-range','Date '+date+' is outside the import periods ('+o.periods.join(', ')+').');
  const voucher=get('voucher');
  if(!voucher)add(row,'Voucher','missing-voucher','Voucher is blank.');
  const layer=get('postingLayer');
  if(layer&&d365Norm(layer)!=='current')add(row,'PostingLayer','wrong-posting-layer','Posting layer "'+layer+'" is not Current. Filter the export to the Current layer so operational, tax or reporting-only entries are not mixed in.');
  // Ledger account: MainAccount-Dim1-Dim2..., blanks allowed for unused segments.
  const ledgerAccount=get('ledgerAccount');let mainAccount=get('mainAccount');const dimensions={};
  if(ledgerAccount){
   const seg=ledgerAccount.split('-');
   if(seg.length>o.dimensions.length+1)add(row,'LedgerAccount','account-format','Ledger account "'+ledgerAccount+'" has '+seg.length+' segments but the dimension format is MainAccount-'+o.dimensions.join('-')+'. Set the dimension order option to match your D365 account structure.');
   if(mainAccount&&seg[0]!==mainAccount)add(row,'MainAccount','account-mismatch','MainAccount "'+mainAccount+'" does not match ledger account "'+ledgerAccount+'".');
   mainAccount=mainAccount||seg[0];
   o.dimensions.forEach((d,i)=>{if(seg[i+1])dimensions[d]=seg[i+1]})
  }
  o.dimensions.forEach(d=>{if(get(d))dimensions[d]=get(d)});
  if(!mainAccount)add(row,'MainAccount','missing-account','Main account is blank.');
  const account=o.chart?.get(mainAccount);
  if(mainAccount&&o.chart&&!account)add(row,'MainAccount','unknown-account','Main account "'+mainAccount+'" is not in the chart of accounts.');
  const currency=(get('currency')||o.accountingCurrency).toUpperCase();
  if(currency!==o.accountingCurrency)add(row,'AccountingCurrency','wrong-currency','Accounting currency '+currency+' does not match '+o.accountingCurrency+'.');
  const amount=d365Pennies(get('amount'));
  if(amount===null)add(row,'AccountingCurrencyAmount','missing-amount','AccountingCurrencyAmount is blank.');
  else if(Number.isNaN(amount))add(row,'AccountingCurrencyAmount','bad-amount','Amount "'+get('amount')+'" is not a valid number with up to 2 decimal places.');
  const isCredit=d365Bool(get('isCredit'));
  if(isCredit===null)add(row,'IsCredit','bad-iscredit','IsCredit "'+get('isCredit')+'" must be Yes or No.');
  else if(Number.isInteger(amount)&&amount&&(amount<0)!==isCredit)add(row,'IsCredit','sign-mismatch','IsCredit is '+(isCredit?'Yes':'No')+' but the amount is '+(amount<0?'negative':'positive')+'. D365 stores credits as negative accounting amounts.');
  if(amount===0)add(row,'AccountingCurrencyAmount','zero-amount','Zero amount line.',warnings);
  const lineId=get('lineId');
  if(lineId){
   const k=entity+'|'+lineId;
   if(seen.has(k))add(row,'GeneralJournalAccountEntryRecId','duplicate-line','Line '+lineId+' already appeared on row '+seen.get(k)+'. The export may overlap another file or contain duplicates.');
   else seen.set(k,row)
  }else add(row,'GeneralJournalAccountEntryRecId','missing-line-id','No line ID, so duplicate lines cannot be detected.',warnings);
  if(account&&['Revenue','Expense'].includes(account.type))for(const d of o.requiredDimensions)if(!dimensions[d])add(row,d,'missing-dimension',d+' is blank on '+account.type.toLowerCase()+' account '+mainAccount+'.',warnings);
  if(errors.length>before)return;
  const icDim=o.counterpartyDimension&&(dimensions[o.counterpartyDimension]||get(o.counterpartyDimension));
  const counterparty=(icDim||o.counterpartyByAccount?.[mainAccount]||account?.counterparty||'').toUpperCase()||null;
  if(counterparty&&counterparty===entity)add(row,o.counterpartyDimension||'MainAccount','self-counterparty','Intercompany counterparty is the same legal entity ('+entity+').',warnings);
  const line={entity,counterparty,period,date,journal:get('journal'),voucher,lineId,mainAccount,ledgerAccount:ledgerAccount||mainAccount,dimensions,amount,debit:Math.max(amount,0),credit:Math.max(-amount,0),currency,transactionCurrency:get('transactionCurrency')||currency,description:get('description'),postingType:get('postingType'),documentNumber:get('documentNumber'),source:o.source,row};
  lines.push(line);
  const vk=entity+'|'+voucher;
  const v=vouchers.get(vk)||{sum:0,rows:[]};v.sum+=amount;v.rows.push(row);vouchers.set(vk,v)
 });
 for(const [k,v] of vouchers)if(v.sum){const [entity,voucher]=k.split('|');add(v.rows[0],'Voucher','unbalanced-voucher','Voucher '+voucher+' in '+entity+' does not balance: debits exceed credits by '+(v.sum/100).toFixed(2)+' (rows '+v.rows.join(', ')+'). The export may be missing lines.')}
 if(errors.length)return fail();
 return {ok:true,lines,errors:[],warnings:warnings.slice(0,o.maxErrors),meta:d365Meta(o.source,lines.length,lines)}
}
/*
 Trial balance export. Columns: LegalEntity, Period (YYYY-MM), MainAccount, Name,
 OpeningBalance, Debit, Credit, ClosingBalance. If the export has no LegalEntity
 or Period column (the D365 list page export does not), pass options.entity and
 options.period for the whole file.
*/
function d365ReadTB(text,options={}){
 const errors=[],warnings=[],o={accountingCurrency:'GBP',maxErrors:200,...options};
 const fail=()=>({ok:false,rows:[],errors:errors.slice(0,o.maxErrors),warnings,meta:{source:'d365-file',rowCount:0,entities:[],periods:[],totals:{},errorCount:errors.length}});
 let rows;
 try{rows=d365Csv(text)}catch(e){errors.push({row:0,column:'',code:'bad-csv',message:e.message});return fail()}
 if(rows.length<2){errors.push({row:0,column:'',code:'empty-file',message:'The file has no data rows.'});return fail()}
 const header=rows[0];
 const req=['mainAccount','opening','debit','credit','closing'];
 if(!o.entity)req.push('entity');
 if(!o.period)req.push('period');
 const idx=d365Header(header,['entity','period','mainAccount','accountName','opening','debit','credit','closing','currency'],req,errors);
 if(errors.length)return fail();
 if(o.period&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.period)){errors.push({row:0,column:'Period',code:'bad-period',message:'Period option must be YYYY-MM.'});return fail()}
 const out=[],seen=new Map();
 const add=(row,column,code,message,list=errors)=>list.push({row,column,code,message});
 rows.slice(1).forEach((r,n)=>{
  const row=n+2,get=k=>idx[k]>=0?String(r[idx[k]]??'').trim():'',before=errors.length;
  const entity=(get('entity')||o.entity||'').toUpperCase(),period=get('period')||o.period,mainAccount=get('mainAccount');
  if(!entity)add(row,'LegalEntity','missing-entity','Legal entity is blank.');
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(period||''))add(row,'Period','bad-period','Period "'+period+'" must be YYYY-MM.');
  if(!mainAccount)add(row,'MainAccount','missing-account','Main account is blank.');
  const currency=(get('currency')||o.accountingCurrency).toUpperCase();
  if(currency!==o.accountingCurrency)add(row,'AccountingCurrency','wrong-currency','Currency '+currency+' does not match '+o.accountingCurrency+'.');
  const v={};
  for(const [k,col] of [['opening','OpeningBalance'],['debit','Debit'],['credit','Credit'],['closing','ClosingBalance']]){
   const p=d365Pennies(get(k));
   if(p===null)v[k]=0;
   else if(Number.isNaN(p))add(row,col,'bad-amount',col+' "'+get(k)+'" is not a valid number with up to 2 decimal places.');
   else v[k]=p
  }
  if(v.debit<0||v.credit<0)add(row,v.debit<0?'Debit':'Credit','negative-movement','Debit and credit columns must not be negative. D365 shows credits as positive values in the Credit column.');
  const k=entity+'|'+period+'|'+mainAccount;
  if(seen.has(k))add(row,'MainAccount','duplicate-account','Account '+mainAccount+' for '+entity+' '+period+' already appeared on row '+seen.get(k)+'. Export the trial balance with the MainAccount dimension set only.');
  else seen.set(k,row);
  if(errors.length>before)return;
  out.push({entity,period,mainAccount,accountName:get('accountName'),...v,currency,row})
 });
 if(errors.length)return fail();
 return {ok:true,rows:out,errors:[],warnings,meta:d365Meta('d365-file',out.length,out)}
}
const d365FileAdapter={
 id:'d365-file',label:'Dynamics 365 Finance (CSV export)',kind:'file',
 async readGL(text,options){return d365ReadGL(text,options)},
 async readTB(text,options){return d365ReadTB(text,options)}
};
if(typeof registerErpAdapter==='function')registerErpAdapter(d365FileAdapter);
else if(typeof module!=='undefined'&&typeof __filename==='string'&&/erp-d365\.js$/.test(__filename)){
 const base=require('./erp-adapter.js');
 base.registerErpAdapter(d365FileAdapter);
 module.exports={d365FileAdapter,d365ReadGL,d365ReadGLRows,d365Fail,d365ReadTB,d365ParseChart,d365Csv,d365Pennies,d365Date,d365DefaultDimensions};
}
