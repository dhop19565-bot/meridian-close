
'use strict';
const fields10={
 e:['Company','Entity','Legal entity','Company code','DataAreaId'],
 d:['Date','Posting date','Accounting date','TransDate','Transaction date'],
 j:['Voucher','Voucher number','Journal ID','Journal','Document number'],
 a:['Account','Main account','Account code','Main account ID','GL account','Nominal code'],
 n:['Account name','Main account name','Nominal name'],
 dr:['Debit','Debit GBP','Debit amount','Debit amount in accounting currency'],
 cr:['Credit','Credit GBP','Credit amount','Credit amount in accounting currency'],
 net:['Signed amount','Amount','Amount GBP','Accounting currency amount','Amount in accounting currency'],
 currency:['Currency','Accounting currency','Currency code'],
 text:['Description','Narrative','Line description','Text','Transaction text'],
 by:['Posted by','User','Created by','Preparer','User ID'],
 ok:['Approved by','Approver','Reviewer'],
 ref:['Invoice','Invoice number','Reference','Document reference'],
 party:['Supplier','Vendor','Counterparty','Vendor name'],
 type:['Source','Journal type','Posting type','Origin'],
 id:['Line ID','Transaction ID','RecId','Voucher line'],
 adjustment:['Adjustment ID','Meridian ID'],
 opening:['Opening balance','Opening GBP'],dept:['Department','Cost centre','Cost center'],loc:['Location','Site'],project:['Project','Property','Project ID'],
 // The account with its dimensions, as D365 shows it. Kept only when it says more than the main account.
 led:['Ledger account']
};
const glKeys=Object.keys(fields10);
const previous10=p=>iso(new Date(Date.parse(p+'-01T00:00Z')-86400000)).slice(0,7);
const normal10=x=>String(x).trim().toLowerCase().replace(/[^a-z0-9]/g,'');
function suggest10(header){
 return Object.fromEntries(glKeys.map(k=>[k,header.findIndex(h=>fields10[k].some(alias=>normal10(alias)===normal10(h)))]))
}
function money10(raw){
 let s=String(raw).trim();
 if(!s)throw Error('Missing amount.');
 if(/^\(.*\)$/.test(s))s='-'+s.slice(1,-1);
 s=s.replace(/^([+-]?)£\s*/,'$1');
 if(s.includes(',')&&!/^[+-]?\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s))throw Error('Check thousands separators and decimal places.');
 return pennies(s.replaceAll(',',''))
}
const maxGL10=200000;
function grid10(input,max=25000){
 const rows=input.map(r=>Array.from(r,x=>String(x??'').trim())).filter(r=>r.some(Boolean));
 if(rows.length<2||rows.length>max+1||rows[0].length>150)throw Error('Use a header row and 1–'+max.toLocaleString('en-GB')+' lines, with up to 150 columns.');
 const header=rows.shift();
 if(rows.some(r=>r.length>header.length&&r.slice(header.length).some(Boolean)))throw Error('Some rows are wider than the header. Check the CSV separator and quotes.');
 return {header,rows}
}
async function xlsxGrid10(bytes,index=0,parse=readXml){
 const read=await xlsxDirectory(bytes),wb=await workbook(bytes,parse),sheet=wb.sheets[index];
 if(!sheet)throw Error('Choose a readable worksheet.');
 const shared=[];
 const root=parse(await read('xl/workbook.xml'));
 const century=['true','1'].includes(xmlNodes(root,'workbookPr')[0]?.getAttribute('date1904'));
 const doc=parse(await read(sheet.path)),cells=xmlNodes(doc,'c'),data=new Map();
 if(cells.some(c=>c.getAttribute('t')==='s')){
  const refs=parse(await read('xl/sharedStrings.xml'));
  for(const tag of xmlNodes(refs,'si'))shared.push(xmlNodes(tag,'t').map(v=>v.textContent).join(''))
 }
 let formulas=0;
 for(const c of cells){
  const typ=c.getAttribute('t'),r=c.getAttribute('r'),v=xmlNodes(c,'v')[0]?.textContent;
  if(xmlNodes(c,'f').length){formulas++;if(v==null)throw Error(r+' needs a saved formula result.')}
  if(typ==='e')throw Error('Excel error at '+r+'.');
  if(v==null&&typ!=='inlineStr')continue;
  const {a}=bounds9(r);if(a.x>150)throw Error('Reduce the worksheet to 150 columns.');
  const row=data.get(a.y)||[];
  if(row[a.x-1]!=null)throw Error('Duplicate cell '+r);
  const value=typ==='s'?shared[+v]:typ==='inlineStr'?xmlNodes(c,'t').map(x=>x.textContent).join(''):v;
  if(value==null)throw Error('Invalid cell '+r);
  row[a.x-1]=value;
  data.set(a.y,row)
 }
 return {input:Array.from(data).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),century,formulas,sheets:wb.sheets.map(s=>s.name)}
}
function totals10(rows){
 let dr=0,cr=0;
 for(const r of rows){if(r.v>=0)dr+=r.v;else cr-=r.v}
 if(!Number.isSafeInteger(dr)||!Number.isSafeInteger(cr))throw Error('Totals exceed exact precision. Split the export by period or company.');
 return {dr,cr,net:dr-cr}
}
function stage10(w,grid,map,fallback=-1,aliases=new Map()){
 const signed=map.net>=0;
 if([map.a,map.d,map.j].some(i=>!(i>=0))||map.e<0&&!w.companies[fallback])throw Error('Map date, voucher and account. Choose a company if no company column exists.');
 if(signed&&(map.dr>=0||map.cr>=0)||!signed&&(map.dr<0||map.cr<0))throw Error('Map either signed amount or both debit and credit. Clear any unused amount mapping.');
 const indices=Object.values(map).filter(i=>i>=0);
 if(new Set(indices).size!==indices.length)throw Error('Each column may only be used once.');
 const entitiesUsed=new Map();
 const groups=new Map(),ids=new Set(),errors=[],openings=new Map();
 grid.rows.forEach((raw,i)=>{
  try{
   const get=k=>String(raw[map[k]]??'').trim();
   const code=get('e').toLowerCase();
   const e=map.e<0?fallback:aliases.get(code)??w.companies.findIndex(c=>c.toLowerCase()===code);
   if(entitiesUsed.has(e)&&entitiesUsed.get(e)!==code)throw Error('Two company codes point to the same company. Keep entities separate.');
   entitiesUsed.set(e,code);
   if(!w.companies[e])throw Error('Unknown company “'+get('e')+'”. Use a workspace company name.');
   if(map.currency>=0&&get('currency').toUpperCase()!=='GBP')throw Error('Use GBP accounting amounts only.');
   const date=get('d').replace(/[ T]\d{1,2}:\d{2}(:\d{2}(\.\d+)?)?Z?$/,'');
   const d=grid.sheets&&/^\d{4,5}(?:\.\d+)?$/.test(date)?iso(new Date((Math.trunc(+date)-(grid.century?24107:25569))*86400000)):parseUK(date);
   if(!dateOK(d))throw Error('Invalid date. Use YYYY-MM-DD or DD/MM/YYYY.');
   const j=get('j'),a=get('a'),p=d.slice(0,7);
   if(!j||!a)throw Error('Missing account or voucher.');
   if(glKeys.some(k=>get(k).length>600))throw Error('A field exceeds 600 characters.');
   const dr=get('dr')?money10(get('dr')):0,cr=get('cr')?money10(get('cr')):0;
   if(!signed&&(dr<0||cr<0||dr&&cr||!get('dr')&&!get('cr')))throw Error('Use one non-negative debit or credit per row.');
   const v=signed?money10(get('net')):dr-cr;
   const r={e,d,j,a,v};
   for(const k of ['n','text','by','ok','ref','party','type','id','adjustment','dept','loc','project'])if(get(k))r[k]=get(k);
   if(get('led')&&get('led')!==a)r.led=get('led');
   const key=e+'/'+p;
   if(r.id){
    const token=JSON.stringify([key,j,r.id]);
    if(ids.has(token))throw Error('Repeated line ID on voucher '+j+'.');
    ids.add(token)
   }
   if(get('opening')){
    const k=key+'/'+a;r.opening=money10(get('opening'));
    if(openings.has(k)&&openings.get(k)!==r.opening)throw Error('Conflicting opening balances for '+a+'.');
    openings.set(k,r.opening)
   }
   if(!groups.has(key))groups.set(key,{key,e,p,rows:[]});
   groups.get(key).rows.push(r)
  }catch(e){errors.push('Row '+(i+2)+' · '+e.message)}
 });
 if(errors.length)throw Error(errors.length+' invalid row(s). '+errors.slice(0,5).join(' / '));
 const normal=rs=>JSON.stringify(rs.map(r=>JSON.stringify(r)).sort());
 const result=Array.from(groups.values()).map(g=>{
  const old=w.gl10?.data[g.key];
  return {...g,...totals10(g.rows),prior:old?.rows.length||0,same:!!old&&normal(old.rows)===normal(g.rows)}
 });
 if(result.every(g=>g.same))throw Error('These ledger lines are already imported. No changes made.');
 return result
}
function apply10(w,stage){
 if(w!==stage.w||stage.actor!==w.actor||stage.period!==w.period||stage.rev!==(w.gl10?.rev||0))throw Error('The workspace changed. Preview again.');
 const batches=stage.groups.filter(g=>!g.same);
 if(!batches.length)throw Error('No new activity.');
 const gl=w.gl10??={rev:0,data:{},imports:[]};
 if(stage.layout)gl.layouts=[stage.layout,...(gl.layouts||[]).filter(l=>JSON.stringify(l.header)!==JSON.stringify(stage.layout.header))].slice(0,8);
 const id=++gl.rev,at=new Date().toISOString();
 for(const {key,e,p,rows,store,sha256} of batches)gl.data[key]={id,e,p,rows,...(store&&{store,sha256})};
 gl.imports.unshift({id,at,who:w.actor,name:stage.name,groups:batches.map(({e,p,prior,dr,cr,rows})=>({e,p,prior,dr,cr,count:rows.length}))});
 replace12(w,batches);
 note(w.months[w.period],null,w.actor,'GL import '+id+' · '+stage.name+' · '+batches.reduce((n,g)=>n+g.rows.length,0)+' lines')
}
function demo10(w){
 const fields=glKeys.filter(k=>k!=='net');
 const input=[fields.map(k=>fields10[k][0])],p=w.period,q=previous10(p);
 function entry(period,day,j,amt,debit,credit,text,by,ok,ref,party,type='AP invoice',e=0){
  const names={1000:'Bank',1100:'Trade receivables',2100:'Accruals',2200:'Trade payables',4000:'Rental income',6100:'Repairs',6200:'Insurance',6300:'Legal fees'};
  for(const [a,side] of [[debit,'dr'],[credit,'cr']]){
   const line={e:w.companies[e],d:period+'-'+day,j,a,n:names[a],[side]:amt,text,by,ok,ref,party,type,currency:'GBP',id:side==='dr'?1:2,opening:a===1000&&period===p?159250:''};
   input.push(fields.map(k=>String(line[k]??'')))
  }
 }
 const m='Maya Patel',o='Oliver Reed',s='Sofia Chen';
 entry(q,'04','PY-181',4000,6100,2200,'Routine repairs',m,o,'AP-91','Pennine Works');
 entry(q,'16','PY-182',50000,1100,4000,'Monthly rent',s,o,'R-11','North Dock');
 entry(q,'25','PY-183',25000,1000,1100,'Rent received',m,o,'','','Bank');
 entry(p,'02','AP-201',4000,6100,2200,'Routine repairs',m,o,'AP-201','Pennine Works');
 entry(p,'03','AP-202',12000,6200,2200,'Annual insurance · twelve months',m,o,'I-328','Beacon Cover');
 entry(p,'04','AP-203',8750,6100,2200,'Roof repairs',m,o,'RW-44','Pennine Works');
 entry(p,'05','AP-204',8750,6100,2200,'Roof repairs',m,o,'RW-44','Pennine Works');
 entry(p,'08','AR-205',50000,1100,4000,'Monthly rent',s,o,'R-12','North Dock');
 entry(p,'15','BK-206',25000,1000,1100,'Rent received',m,o,'','','Bank');
 entry(p,'22','MJ-207',35000,6300,2100,'Completion fees estimate',o,o,'','Atlas Legal','Manual');
 entry(p,'27','MJ-208',10000,6100,2100,'Repairs estimate',s,'','','','Manual');
 return input
}

