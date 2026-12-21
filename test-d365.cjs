'use strict';
// D365 file adapter, ERP adapter contract and synthetic dataset. Run: node test-d365.cjs
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const base=require('./dist/erp-adapter.js');
const d365=require('./dist/erp-d365.js');
const {erpAdapter,registerErpAdapter,erpTieOut,erpMovements,erpToLedgerGrid}=base;
const fx=f=>fs.readFileSync(path.join(__dirname,'fixtures','d365',f),'utf8');
const GL=fx('gl-entries.csv'),TB=fx('trial-balance.csv'),chart=d365.d365ParseChart(fx('chart-of-accounts.csv'));
const key=JSON.parse(fx('planted-issues.json'));
const issue=id=>key.issues.find(i=>i.id===id);
const codes=r=>r.errors.map(e=>e.code);
const HEAD='DataArea,Voucher,AccountingDate,LedgerAccount,AccountingCurrencyAmount,IsCredit,GeneralJournalAccountEntryRecId';
const gl=rows=>[HEAD,...rows].join('\n');

(async()=>{
 // 1. Dataset is reproducible from the generator
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'d365-'));
 try{
  execFileSync(process.execPath,[path.join(__dirname,'tools','make-d365-synthetic.cjs'),tmp],{stdio:'pipe'});
  for(const f of fs.readdirSync(path.join(__dirname,'fixtures','d365')).filter(f=>!f.endsWith('.md')))assert.equal(fs.readFileSync(path.join(tmp,f),'utf8'),fx(f),f+' differs from generator output. Rerun node tools/make-d365-synthetic.cjs.')
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}

 // 2. Adapter registry and contract
 const adapter=erpAdapter('d365-file');
 assert.equal(adapter.kind,'file');
 assert.throws(()=>registerErpAdapter({id:'x',label:'X',kind:'live',readGL(){}}),/readTB/);
 assert.throws(()=>registerErpAdapter({id:'x',label:'X',kind:'cloud',readGL(){},readTB(){}}),/kind/);
 assert.throws(()=>erpAdapter('nope'),/No ERP adapter/);

 // 3. Synthetic GL and TB import cleanly and tie out
 const g=await adapter.readGL(GL,{chart,requiredDimensions:['Department'],entities:['LKUK','FWUK']});
 assert(g.ok,JSON.stringify(g.errors.slice(0,3)));
 assert.equal(g.lines.length,431);
 assert.deepEqual(g.meta.entities,['FWUK','LKUK']);
 assert.deepEqual(g.meta.periods,key.periods);
 for(const t of Object.values(g.meta.totals))assert.equal(t.debit,t.credit);
 const l0=g.lines.find(l=>l.mainAccount==='401100');
 assert.deepEqual(Object.keys(l0.dimensions),['BusinessUnit','Department','CostCenter']);
 assert(Number.isInteger(l0.amount)&&l0.amount<0&&l0.credit===-l0.amount&&l0.debit===0);
 const t=await adapter.readTB(TB);
 assert(t.ok,JSON.stringify(t.errors.slice(0,3)));
 assert.deepEqual(erpTieOut(g.lines,t.rows),[]);

 // 4. Planted issues are visible in the imported data
 // 4a. Missing dimension -> warning only, import still succeeds
 const md=issue('missing-dimension');
 const warn=g.warnings.filter(w=>w.code==='missing-dimension');
 assert.equal(warn.length,1);
 assert.equal(g.lines.find(l=>l.row===warn[0].row).documentNumber,md.document);
 // 4b. Mispost: fixed asset cost debits under the capitalisation threshold
 const fa=g.lines.filter(l=>chart.get(l.mainAccount).name==='Fixed assets - cost'&&l.debit>0&&l.debit<key.capitalisationThreshold);
 assert.equal(fa.length,1);
 assert.equal(fa[0].voucher,issue('mispost').voucher);
 assert.equal(fa[0].debit,issue('mispost').amount);
 // 4c. Intercompany: receivable in one entity vs payable to it in the other, per period
 const close=(e,p,a)=>t.rows.find(r=>r.entity===e&&r.period===p&&r.mainAccount===a)?.closing||0;
 const icDiff={};
 for(const p of key.periods){
  let d=0;
  for(const [acc,info] of chart)if(info.counterparty)for(const e of ['LKUK','FWUK'])if(info.counterparty!==e)d+=close(e,p,acc);
  icDiff[p]=d
 }
 assert.deepEqual(icDiff,{'2026-09':0,'2026-10':0,'2026-11':issue('intercompany-mismatch').difference});
 // 4d. Bank rec: statement closing vs GL closing
 const stmts=d365.d365Csv(fx('bank-statements.csv')).slice(1);
 const unrec=stmts.map(([e,acc,p,,bal])=>({e,p,diff:d365.d365Pennies(bal)-close(e,p,acc)})).filter(x=>x.diff);
 assert.deepEqual(unrec,[{e:'LKUK',p:'2026-11',diff:issue('unreconciled-bank').difference}]);
 const glIds=new Set(g.lines.filter(l=>l.entity==='LKUK'&&l.mainAccount==='110100'&&l.period==='2026-11').map(l=>'STMT-'+l.lineId));
 const unmatched=d365.d365Csv(fx('bank-statement-lines-LKUK-2026-11.csv')).slice(1).filter(r=>!glIds.has(r[0])).map(r=>r[0]);
 assert.deepEqual(unmatched,issue('unreconciled-bank').items.map(i=>i.id));

 // 5. Tie-out catches a tampered TB and broken roll-forward
 const bad=t.rows.map(r=>({...r}));
 const target=bad.find(r=>r.entity==='LKUK'&&r.period==='2026-10'&&r.mainAccount==='603100');
 target.debit+=100;target.closing+=100;
 const diffs=erpTieOut(g.lines,bad).map(d=>d.type).sort();
 assert.deepEqual(diffs,['gl-vs-tb','opening-vs-prior-closing','tb-not-balanced']);
 assert.equal(erpMovements(g.lines).length>0,true);

 // 6. Validation: each bad input is rejected with a clear, located error and no lines
 const ok='LKUK,V1,2026-11-30,601100-BU10-FIN-CC100,100.00,No,1';
 const okCr='LKUK,V1,2026-11-30,220100,-100.00,Yes,2';
 assert((await adapter.readGL(gl([ok,okCr]))).ok);
 const cases=[
  [gl([ok,okCr]).replace('IsCredit','Flag'),'missing-column',1],
  [gl([ok.replace('2026-11-30','2026-02-30'),okCr]),'bad-date',2],
  [gl([ok.replace('2026-11-30','31/13/2026'),okCr]),'bad-date',2],
  [gl([ok.replace('100.00','100.005'),okCr]),'bad-amount',2],
  [gl([ok.replace('100.00','1e3'),okCr]),'bad-amount',2],
  [gl([ok.replace(',No,',',Yes,'),okCr]),'sign-mismatch',2],
  [gl([ok.replace(',No,',',Maybe,'),okCr]),'bad-iscredit',2],
  [gl([ok,okCr.replace(/,2$/,',1')]),'duplicate-line',3],
  [gl([ok,okCr.replace('-100.00','-99.99')]),'unbalanced-voucher',2],
  [gl([ok.replace('LKUK','ZZUK'),okCr.replace('LKUK','ZZUK')]),'unknown-entity',2],
  [gl([ok.replace('601100-BU10-FIN-CC100','601100-BU10-FIN-CC100-X1'),okCr]),'account-format',2],
  [gl([ok.replace(',V1,',',,'),okCr]),'missing-voucher',2],
  [gl([ok+',extra',okCr]),'row-too-wide',2],
  [gl([ok.replace('601100-','999999-'),okCr]),'unknown-account',2],
  [HEAD+',PostingLayer\n'+ok+',Tax\n'+okCr+',Tax','wrong-posting-layer',2],
  [HEAD+'\n','empty-file',0],
  ['"unterminated,'+HEAD,'bad-csv',0]
 ];
 for(const [csv,code,row] of cases){
  const r=await adapter.readGL(csv,{chart,entities:['LKUK','FWUK']});
  assert.equal(r.ok,false,code);
  assert.deepEqual(r.lines,[],code);
  const e=r.errors.find(e=>e.code===code);
  assert(e,'expected '+code+' got '+codes(r).join(','));
  assert.equal(e.row,row,code);
  assert(e.message.length>15&&!/undefined|NaN/.test(e.message),code+': '+e.message)
 }
 // Fixture with one line removed: the voucher no longer balances
 const cut=GL.split('\r\n');cut.splice(5,1);
 assert(codes(await adapter.readGL(cut.join('\r\n'))).includes('unbalanced-voucher'));
 // UK and US slash dates, BOM, quoted commas, bracketed negatives
 const alt=await adapter.readGL('\uFEFF'+HEAD+',Description\nLKUK,V9,05/11/2026,601100,"1,250.50",No,8,"Fees, legal"\nLKUK,V9,05/11/2026,210100,"(1,250.50)",Yes,9,x',{});
 assert(alt.ok,JSON.stringify(alt.errors));
 assert.equal(alt.lines[0].date,'2026-11-05');assert.equal(alt.lines[0].amount,125050);assert.equal(alt.lines[0].description,'Fees, legal');
 assert.equal((await adapter.readGL(HEAD+'\nLKUK,V9,11/05/2026,601100,1,No,8\nLKUK,V9,11/05/2026,210100,-1,Yes,9',{dateOrder:'MDY'})).lines[0].date,'2026-11-05');
 // Large exports report a capped error list but the true count
 const many=Array.from({length:300},(_,i)=>`LKUK,V${i},nope,601100,1,No,${i}`);
 const capped=await adapter.readGL(gl(many));
 assert.equal(capped.errors.length,200);assert(capped.meta.errorCount>=300);

 // Intercompany counterparty: chart, account setting, dimension segment and column
 assert.equal(g.lines.find(l=>l.mainAccount==='131010').counterparty,'FWUK');
 assert.equal(g.lines.find(l=>l.mainAccount==='401100').counterparty,null);
 const byAcc=await adapter.readGL(gl([ok,okCr.replace('220100','211010')]),{counterpartyByAccount:{'211010':'fwuk'}});
 assert.equal(byAcc.lines[1].counterparty,'FWUK');
 const seg=await adapter.readGL(gl([ok.replace('CC100','CC100-FWUK'),okCr]),{dimensions:['BusinessUnit','Department','CostCenter','Intercompany'],counterpartyDimension:'Intercompany',counterpartyByAccount:{'601100':'XXUK'}});
 assert.equal(seg.lines[0].counterparty,'FWUK');assert.equal(seg.lines[0].dimensions.Intercompany,'FWUK');
 const col=await adapter.readGL(HEAD+',Intercompany\n'+ok+',lkuk\n'+okCr+',',{counterpartyDimension:'Intercompany'});
 assert.equal(col.lines[0].counterparty,'LKUK');assert(col.warnings.some(w=>w.code==='self-counterparty'&&w.row===2));
 assert.equal(erpToLedgerGrid(g.lines)[0].at(-1),'Counterparty');
 // 7. TB: list-page export without entity/period columns, plus TB validation
 const page='Main account,Name,Opening balance,Debit,Credit,Closing balance\n110100,Bank,100.00,50.00,20.00,130.00\n320100,Retained,-100.00,20.00,50.00,-130.00';
 const tp=await adapter.readTB(page,{entity:'lkuk',period:'2026-11'});
 assert(tp.ok);assert.equal(tp.rows[0].entity,'LKUK');assert.equal(tp.rows[0].closing,13000);
 assert(codes(await adapter.readTB(page)).includes('missing-column'));
 assert(codes(await adapter.readTB(page.replace('50.00,20.00','-50.00,20.00'),{entity:'X',period:'2026-11'})).includes('negative-movement'));
 assert(codes(await adapter.readTB(page.replace('320100','110100'),{entity:'X',period:'2026-11'})).includes('duplicate-account'));
 assert(codes(await adapter.readTB(page,{entity:'X',period:'2026-13'})).includes('bad-period'));

 // 8. Bridge into the existing GL staging (dist/ledger10.js) used by the app's GL import
 {
  const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,console});
  vm.runInContext(['model','prepay','ledger10'].map(f=>fs.readFileSync(path.join(__dirname,'dist',f+'.js'),'utf8')).join('\n')+'\n;globalThis.__l={grid10,suggest10,stage10};',ctx);
  const {grid10,suggest10,stage10}=ctx.__l;
  const grid=grid10(erpToLedgerGrid(g.lines)),map=suggest10(grid.header);
  for(const k of ['e','d','j','a','dr','cr','currency','text','id','dept'])assert(map[k]>=0,'ledger10 did not map '+k);
  const groups=stage10({companies:['LKUK','FWUK']},grid,map);
  assert.equal(groups.length,6);
  assert.equal(groups.reduce((s,x)=>s+x.rows.length,0),431);
  for(const x of groups){assert.equal(x.net,0);assert.equal(x.dr,g.meta.totals[['LKUK','FWUK'][x.e]+'/'+x.p].debit)}
 }
 console.log('D365 file adapter, validation, TB tie-out, ledger10 staging, synthetic dataset and planted issues passed.')
})().catch(e=>{console.error(e);process.exit(1)});
