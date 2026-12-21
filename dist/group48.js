'use strict';
// Group trial balance. Each company's month-end trial balance is imported in its own currency. Foreign ones are translated the IAS 21 way:
// assets and liabilities at the month-end rate (db.rates46), income and expenses at the average rate, equity at the sterling it was
// recorded at, and what is left is the translation reserve. db.tb48 rows {uid,e,p,ccy,file,rows:[[account,name,signed hundredths]],
// avg (sterling per unit × 1,000,000) or null,source,equity:{account: pennies},by,at}. db.elim48 rows {uid,p,name,lines:[{a,v,text}],by,at}.
const tb48=(p=db.period)=>(db.tb48||[]).filter(r=>r.p===p),elim48=()=>(db.elim48||[]).filter(r=>r.p===db.period);
const class48=()=>db.class48||{pl:prefix19()+','+settings16(db).prefix,equity:'3'};
const kind48=a=>{const has=s=>s.split(',').some(k=>k&&a.startsWith(k)),c=class48();return has(c.pl)?'pl':has(c.equity)?'equity':'balance'};
const kinds48={pl:'Average rate',equity:'As recorded',balance:'Month-end rate'};
const cols48={account:['account','main account','mainaccount','account number','account code','code','ledger account'],name:['name','account name','description','main account name'],balance:['closing balance','balance','closing','net','amount','net balance','ytd'],debit:['debit','closing debit','debit balance'],credit:['credit','closing credit','credit balance']};
function rows48(input){
 const {header,rows}=grid10(input),at=Object.fromEntries(Object.entries(cols48).map(([k,names])=>[k,names.map(n=>header.findIndex(h=>norm16(h)===n)).find(i=>i>=0)??-1]));
 if(at.account<0||at.balance<0&&(at.debit<0||at.credit<0))throw Error('Use a column called Account, and either Balance or both Debit and Credit.');
 const out=new Map(),n=c=>c&&c!=='-'?money10(c):0;
 rows.forEach((r,i)=>{
  const a=r[at.account]||'';if(!a||/^total/i.test(a))return;
  if(!/^[A-Za-z0-9][\w.-]{0,59}$/.test(a))throw Error('Line '+(i+2)+': check the account.');
  let v;try{v=at.balance<0?n(r[at.debit])-n(r[at.credit]):n(r[at.balance])}catch(e){throw Error('Line '+(i+2)+': '+e.message)}
  const old=out.get(a);if(old)old[2]+=v;else out.set(a,[a,at.name<0?'':(r[at.name]||'').slice(0,120),v])
 });
 const list=[...out.values()].filter(r=>r[2]),net=sum9(list.map(r=>r[2]));
 if(!list.length)throw Error('No balances found.');
 if(net)throw Error('The trial balance is out by '+amount(net)+'. Debits and credits must agree.');
 return list
}
// Sterling view of one trial balance. needs lists what is missing. Equity keeps last month's sterling while its own balance has not moved.
function translate48(r){
 const own=r.ccy==='GBP',close=own?null:rate46(r.p,r.ccy),was=own?null:tb48(previous10(r.p)).find(q=>q.e===r.e&&q.ccy===r.ccy),before=was&&translate48(was);
 const needs=new Set(),old=new Map(before?.lines.map(l=>[l.a,l])||[]);
 const lines=r.rows.map(([a,name,v])=>{
  const kind=kind48(a);if(own)return {a,name,v,kind,g:v};
  let g=null;
  if(kind==='equity'){g=r.equity[a]??(old.get(a)?.v===v?old.get(a).g:null);if(g==null)needs.add('the sterling recorded for '+a)}
  else{const rate=kind==='pl'?r.avg:close;if(rate==null)needs.add(kind==='pl'?'an average rate':'a month-end '+r.ccy+' rate');else g=convert46(v,rate)}
  return {a,name,v,kind,g,carried:kind==='equity'&&r.equity[a]==null&&g!=null}
 });
 const done=!needs.size,reserve=own||!done?0:-sum9(lines.map(l=>l.g))||0;
 return {lines,needs:[...needs],done,reserve,moved:before?.done&&done?reserve-before.reserve:null,close}
}
function group48(){
 const list=tb48(),by=new Map(),missing=entities.filter((_,e)=>!list.some(r=>r.e===e)),waiting=[];
 const at=(a,name)=>{if(!by.has(a))by.set(a,{a,name:'',split:entities.map(()=>0),adjust:0});const x=by.get(a);x.name||=name;return x};
 for(const r of list){
  const t=translate48(r);if(!t.done){waiting.push(entities[r.e]);continue}
  for(const l of t.lines)at(l.a,l.name).split[r.e]+=l.g;
  if(t.reserve)at('Translation reserve','Exchange differences on translation').split[r.e]+=t.reserve
 }
 for(const j of elim48())for(const l of j.lines)at(l.a,'').adjust+=l.v;
 const rows=[...by.values()].map(r=>{const net=sum9(r.split);return {...r,net,group:sum9([net,r.adjust])}}).sort((a,b)=>a.a.localeCompare(b.a,'en',{numeric:true}));
 const result=-sum9(rows.filter(r=>kind48(r.a)==='pl').map(r=>r.group))||0,assets=sum9(rows.filter(r=>kind48(r.a)==='balance'&&r.a!=='Translation reserve').map(r=>r.group));
 return {rows,missing,waiting,result,assets,ready:!missing.length&&!waiting.length}
}
function file48(){
 const d=group48(),title='Group trial balance   /   '+db.period+'   /   GBP',partial=d.ready?'':'INCOMPLETE. Missing '+[...d.missing,...d.waiting].join(', ')+'. ';
 return book9({name:'Group',title,sub:partial+'Debit positive. Company trial balances, translated where needed, less eliminations entered in Meridian.',widths:[24,36,...entities.map(()=>25),22,22,22],head:['Account','Name',...entities,'Combined','Eliminations','Group'],rows:d.rows.map(r=>[r.a,r.name,...r.split,r.net,r.adjust,r.group])},
 {name:'Translation',title,sub:'Rates are sterling for one unit.',widths:[28,24,36,12,22,18,14,22],head:['Company','Account','Name','Currency','Own currency','Basis','Rate','GBP'],rows:tb48().filter(r=>r.ccy!=='GBP').flatMap(r=>{const t=translate48(r);return [...t.lines.map(l=>[entities[r.e],l.a,l.name,r.ccy,l.v,kinds48[l.kind],l.kind==='pl'?text46(r.avg):l.kind==='balance'?text46(t.close):'',l.g]),[entities[r.e],'Translation reserve','',r.ccy,null,'What is left','',t.done?t.reserve:null]]})})
}
function body48(){
 const d=group48(),list=tb48(),prior=tb48(previous10(db.period));
 return `<div class="intro9 pair"><div><strong>Group trial balance</strong><p>Import each company’s month-end trial balance in its own currency. Meridian translates foreign ones to sterling, adds them up and applies your eliminations. Nothing is posted.</p></div><div class="tools">${btn15('Account types','X48Types','grid')}${btn15('Add elimination','X48Elim','plus')}${d.rows.length?btn15('Download workbook','X48Export','download'):''}${btn15('Import trial balance','X48New','upload','primary')}</div></div>
 <div class="surface">${table11(['Company','Currency','#Accounts','#Translation reserve','Status',''],entities.map((n,e)=>{const r=list.find(r=>r.e===e),t=r&&translate48(r);return `<tr><td>${esc(n)}</td><td>${esc(r?.ccy||prior.find(q=>q.e===e)?.ccy||'—')}</td>${num11(r?.rows.length??'—')}${num11(r&&r.ccy!=='GBP'&&t.done?gbp(t.reserve):'—')}<td>${!r?'No trial balance':t.done?'Ready':'Needs '+esc(t.needs.slice(0,2).join(' and ')+(t.needs.length>2?' and more':''))}</td><td>${r?btn15('Open','X48Open:'+r.uid,'right','link'):''}</td></tr>`}).join(''))}</div>
 <h3>Eliminations</h3><div class="surface">${elim48().map(j=>`<div class="item16"><strong>${esc(j.name)}</strong><small>${esc(team[j.by])}</small><strong>${gbp(total36(j))}</strong>${btn15('Open','X48Elim:'+j.uid,'right','link')}</div>`).join('')||'<p class="intro9">None this month.</p>'}</div>
 ${d.rows.length?`<h3>Group</h3>${d.ready?'':`<p class="warn">Incomplete. ${esc([...d.missing.map(n=>n+' has no trial balance'),...d.waiting.map(n=>n+' is not translated')].join('. '))}.</p>`}
 <p>Result for the year to date ${gbp(d.result)} · Net assets ${gbp(d.assets)}</p>
 <div class="surface">${table11(['Account','#Combined','#Eliminations','#Group'],d.rows.map(r=>`<tr><td>${esc(r.a)}<small>${esc(r.name)}</small></td>${[r.net,r.adjust,r.group].map(v=>num11(gbp(v))).join('')}</tr>`).join(''))}</div>`:''}
 <p class="endline">Other screens still show every amount in pounds, so reconcile a foreign company’s accounts in sterling.</p>`
}
function form48(){
 const e=scope16().find(e=>!tb48().some(r=>r.e===e))??scope16()[0],ccy=tb48(previous10(db.period)).find(r=>r.e===e)?.ccy||'GBP';
 show('Import trial balance',`<h2>${fmt(db.period,true)}</h2><p>CSV or Excel with Account, Name and Balance, or Debit and Credit. Balances at the month end, debits positive, with income and expenses for the year to date. A new file replaces that company’s last one.</p>
 <div class="cols">${pick4('company48','Company',Object.fromEntries(scope16().map(e=>[e,entities[e]])),e)}${input('ccy48','Currency',ccy,'maxlength="3"')}</div><label>File<input type="file" id="tbfile48" accept=".csv,.xlsx"></label>${btn15('Import','X48Import','upload','primary')}`)
}
async function import48(){
 const w=db,p=db.period,e=+val('company48'),ccy=val('ccy48').trim().toUpperCase(),file=$('#tbfile48').files?.[0];
 if(!scope16().includes(e)||!/^[A-Z]{3}$/.test(ccy))throw Error('Choose a company and a currency code such as EUR.');
 if(!file||!/\.(csv|xlsx)$/i.test(file.name)||file.size>10e6)throw Error('Choose a .csv or .xlsx file up to 10 MB.');
 const rows=rows48(/\.xlsx$/i.test(file.name)?(await xlsxGrid10(await file.arrayBuffer())).input:delimited10(await file.text()));
 if(w!==db||p!==db.period||!panel.open)return;
 const old=tb48().find(r=>r.e===e),same=old?.ccy===ccy,now=new Map(rows.map(r=>[r[0],r[2]]));
 // Typed equity amounts survive a replacement only where the balance is the same.
 const r={uid:id4(),e,p,ccy,file:file.name,rows,avg:same?old.avg:null,source:same?old.source:'',equity:same?Object.fromEntries(Object.entries(old.equity).filter(([a])=>old.rows.find(x=>x[0]===a)?.[2]===now.get(a))):{},by:db.actor,at:new Date().toISOString()};
 db.tb48=[...(db.tb48||[]).filter(x=>x!==old),r];note(month(),null,db.actor,'Trial balance '+(old?'replaced':'imported')+' · '+entities[e]+' · '+ccy+' · '+file.name);
 finish('Trial balance imported');return open48(r)
}
function open48(r){
 const t=translate48(r),own=r.ccy==='GBP';
 show('Trial balance · '+entities[r.e],`<div class="wp9 gl11 wide27"><h2>${esc(entities[r.e])} · ${esc(r.ccy)}</h2><p>${esc(r.file)} · ${r.rows.length} accounts</p>
 ${own?'':`<div class="box"><h3>Rates</h3><p>Month-end ${esc(r.ccy)} ${text46(t.close)}${t.close==null?'':' · '+esc(db.rates46[r.p][r.ccy].source)}. ${btn15('Change month-end rates','X46Rates','','link')}</p>
 <div class="cols">${input('avg48','Average rate, sterling for one '+r.ccy,r.avg==null?'':text46(r.avg),'inputmode="decimal"')}${input('source48','Where it came from',r.source,'maxlength="120"')}</div>
 ${t.lines.filter(l=>l.kind==='equity').map((l,i)=>input('equity48'+i,l.a+' '+l.name+' · '+show46(l.v,r.ccy)+' · sterling as recorded (£, credits negative)'+(l.carried?' · from last month':''),l.g==null?'':amount(l.g),'inputmode="decimal"')).join('')}${btn15('Save','X48Save:'+r.uid,'check','primary')}</div>
 ${t.done?`<p>Translation reserve ${gbp(t.reserve)}${t.moved==null?'':' · '+gbp(t.moved)+' of it this month'}</p>`:`<p class="warn">Needs ${esc(t.needs.join(', '))}.</p>`}`}
 <div class="surface">${table11(own?['Account','#GBP']:['Account','#'+r.ccy,'Basis','#GBP'],t.lines.slice(0,500).map(l=>`<tr><td>${esc(l.a)}<small>${esc(l.name)}</small></td>${own?num11(gbp(l.v)):num11(show46(l.v,'').trim())+`<td>${kinds48[l.kind]}</td>`+num11(l.g==null?'—':gbp(l.g))}</tr>`).join('')+(own||!t.done?'':`<tr><td><strong>Translation reserve</strong></td><td></td><td>What is left</td>${num11(gbp(t.reserve))}</tr>`))}</div>${t.lines.length>500?'<p>First 500 shown. The workbook has all of them.</p>':''}
 ${btn15('Remove','X48Remove:'+r.uid,'x','link')}</div>`)
}
function handle48(a,x=''){
 if(a==='New')return form48();
 if(a==='Import')return import48();
 if(a==='Export')return fileOut('Group-trial-balance-'+db.period+'.xlsx',file48(),xType);
 if(a==='Types'){const c=class48();return show('Account types',`<p>Main accounts that start with these numbers. Everything else is an asset or liability, translated at the month-end rate.</p>${input('pl48','Income and expenses, average rate',c.pl)}${input('eq48','Equity, sterling as recorded',c.equity)}${btn15('Save','X48SaveTypes','check','primary')}`)}
 if(a==='SaveTypes'){
  const pl=val('pl48').replace(/\s/g,''),equity=val('eq48').replace(/\s/g,''),ok=s=>/^\w+(,\w+)*$/.test(s);
  if(!ok(pl)||!ok(equity)||pl.split(',').some(k=>equity.split(',').some(l=>k.startsWith(l)||l.startsWith(k))))throw Error('Use account numbers separated by commas, with no overlap.');
  db.class48={pl,equity};note(month(),null,db.actor,'Account types for the group · income and expenses '+pl+' · equity '+equity);return finish('Account types saved')
 }
 if(a==='Elim'){
  const j=x?elim48().find(j=>j.uid===x):null;if(x&&!j)throw Error('Elimination not found.');
  return show(j?'Elimination':'Add elimination',`<div class="wp9 wide27"><h2>${fmt(db.period,true)}</h2>${input('elimName48','What it removes',j?.name||'','maxlength="110" placeholder="Loan between group companies"')}<label>Lines · account, debit, credit, description<textarea id="elim48" rows="7" maxlength="20000" spellcheck="false">${esc(j?text36(j.lines):'Account\tDebit\tCredit\tDescription\n')}</textarea></label><p>In sterling. Debits and credits must agree.</p>${btn15('Save','X48SaveElim:'+(j?.uid||''),'check','primary')}${j?btn15('Remove','X48DropElim:'+j.uid,'x','link'):''}</div>`)
 }
 if(a==='SaveElim'||a==='DropElim'){
  const j=elim48().find(j=>j.uid===x);if(x&&!j)throw Error('Elimination not found.');
  if(a==='DropElim'){db.elim48=db.elim48.filter(k=>k!==j);note(month(),null,db.actor,'Elimination removed · '+j.name);return finish('Elimination removed')}
  const name=val('elimName48').trim(),lines=parse36(val('elim48'));if(!name)throw Error('Say what it removes.');
  const next={uid:j?.uid||id4(),p:db.period,name,lines,by:db.actor,at:new Date().toISOString()};
  if(j)Object.assign(j,next);else (db.elim48??=[]).push(next);
  note(month(),null,db.actor,'Elimination '+(j?'changed':'added')+' · '+name+' · '+gbp(total36(next)));return finish('Elimination saved')
 }
 const r=tb48().find(r=>r.uid===x&&scope16().includes(r.e));if(!r)throw Error('Trial balance not found.');
 if(a==='Open')return open48(r);
 if(a==='Remove'){db.tb48=db.tb48.filter(q=>q!==r);note(month(),null,db.actor,'Trial balance removed · '+entities[r.e]);return finish('Trial balance removed')}
 if(a==='Save'){
  const raw=val('avg48').trim(),source=val('source48').trim(),avg=raw?rates46(r.ccy+' '+raw)[r.ccy]:null;
  if(avg!=null&&!source)throw Error('Say where the average rate came from.');
  const equity={...r.equity};
  translate48(r).lines.filter(l=>l.kind==='equity').forEach((l,i)=>{const s=val('equity48'+i).trim();if(!s)delete equity[l.a];else{const v=money10(s);if(!l.carried||v!==l.g)equity[l.a]=v}});
  Object.assign(r,{avg,source,equity});note(month(),null,db.actor,'Translation inputs · '+entities[r.e]+(avg==null?'':' · average '+text46(avg)+' · '+source));finish('Translation updated');return open48(r)
 }
}
modules16.push({id:'X48',name:'Group trial balance',body:body48,handle:handle48})
