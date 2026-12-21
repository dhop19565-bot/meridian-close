// D365 export through the GL import screen. Run against a built app: node test-d365-ui.cjs build/Meridian_Close_V35.html

'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
const xml=txt=>({getElementsByTagNameNS(ns,k){
 const re=new RegExp('<'+k+'(?=[ />])([^>]*?)(?:/>|>([\\s\\S]*?)</'+k+'>)','g');
 return [...txt.matchAll(re)].map(m=>({...xml(m[2]||''),getAttribute(n){return new RegExp('(?:^| )'+n+'="([^"]+)"').exec(m[1])?.[1]??null},textContent:m[2]}))
}});
Object.assign(ctx,{File,xml,DecompressionStream});
ctx.GL=fs.readFileSync(path.join(__dirname,'fixtures','d365','gl-entries.csv'),'utf8');
ctx.TB=fs.readFileSync(path.join(__dirname,'fixtures','d365','trial-balance.csv'),'utf8');
ctx.STMT=fs.readFileSync(path.join(__dirname,'fixtures','d365','bank-statement-lines-LKUK-2026-11.csv'),'utf8');
ctx.fileOf=(name,text)=>({name,size:text.length,text:async()=>text});
// The GL import screen recognises a D365 export, validates it with the d365-file adapter and stages it via ledger10.
async function checkD365ui(){
 action('nav:13');import10();
 const lines=GL.split('\r\n');
 // Rejected: one line removed, so a voucher no longer balances. Nothing staged, errors listed with rows.
 const broken=[...lines];broken.splice(5,1);
 await file10(fileOf('broken.csv',broken.join('\r\n')));
 let h=$('#panel').innerHTML;
 assert(h.includes('Dynamics 365 export rejected'),h.slice(0,300));
 assert(/Row \d+ · Voucher · Voucher LK-ARIN\d+ in LKUK does not balance/.test(h));
 assert.equal(stageGL10,null);
 // Hostile text in a rejected file is escaped
 await file10(fileOf('<b>x</b>.csv','DataArea,AccountingDate,Voucher,LedgerAccount,AccountingCurrencyAmount,IsCredit\n<img>,bad,V,1,1,No'));
 h=$('#panel').innerHTML;assert(h.includes('&lt;b&gt;x&lt;/b&gt;.csv')&&!h.includes('<img>'));
 // D365 settings: intercompany by account (the synthetic data uses one account per counterparty)
 d365Settings10();$('#d365icacc').value='131010=fwuk\n131020=LKUK\n211010=FWUK\n211020=LKUK';$('#d365icdim').value='';
 $('#d365dims').value='BusinessUnit, Department, CostCenter';d365Save10();
 assert.deepEqual({...db.d365opts.icAccounts},{'131010':'FWUK','131020':'LKUK','211010':'FWUK','211020':'LKUK'});
 d365Settings10();$('#d365icacc').value='131010 FWUK';assert.throws(()=>d365Save10(),/Check intercompany account line/);
 $('#d365icacc').value='';$('#d365dims').value='Bad dim';assert.throws(()=>d365Save10(),/dimension names/);
 // Accepted: recognised, validated, then the normal mapping and preview steps
 import10();await file10(fileOf('gl-entries.csv',GL));
 h=$('#panel').innerHTML;
 assert(h.includes('Dynamics 365 GL export recognised. 431 lines passed validation'),h.slice(0,400));
 assert(h.includes('Match company codes'));
 for(const i of [0,1])$('#glCompany'+i).value=String(i);
 preview10();
 assert.equal(stageGL10.groups.length,6);
 assert.equal(stageGL10.groups.reduce((n,g)=>n+g.rows.length,0),431);
 assert(stageGL10.groups.every(g=>g.net===0));
 // Import, remember the D365 company codes, then tie the D365 trial balance to the imported GL
 $('#glConfirm').checked=true;confirm10();
 assert.deepEqual({...db.gl10.d365codes},{lkuk:0,fwuk:1});
 assert.deepEqual({...decodeBook(encodeBook(book)).spaces.find(s=>s.gl10?.d365codes).gl10.d365codes},{lkuk:0,fwuk:1});
 assert(controls10().includes('Check D365 TB'));
 tbStart36();await tbFile36(fileOf('trial-balance.csv',TB));
 h=$('#panel').innerHTML;
 assert(h.includes('Trial balance ties to the GL'),h.slice(0,500));
 assert.equal((h.match(/Agreed/g)||[]).length,6);
 // A TB that disagrees with the GL shows each difference
 const bad=TB.replace(/^(LKUK,2026-10,603100,Utilities,[^,]+,)([\d.]+),([\d.]+),([\d.-]+)/m,(m,pre,dr,cr,cl)=>pre+(+dr+1).toFixed(2)+','+cr+','+(+cl+1).toFixed(2));
 assert.notEqual(bad,TB);
 tbStart36();await tbFile36(fileOf('trial-balance.csv',bad));
 h=$('#panel').innerHTML;
 assert(h.includes('3 differences')&&h.includes('GL movement differs from TB')&&h.includes('Opening ≠ prior month closing')&&h.includes('TB does not sum to zero'),h.slice(0,600));
 assert.equal(tb36.report.diffs.find(d=>d.type==='gl-vs-tb').difference,100);
 // List-page export for one company and month, named TB-<code>-<period>.csv
 const nov=TB.split('\r\n').filter(l=>l.startsWith('FWUK,2026-11,')).map(l=>l.split(',').slice(2).join(','));
 tbStart36();await tbFile36(fileOf('TB-FWUK-2026-11.csv',['Main account,Name,Opening balance,Debit,Credit,Closing balance',...nov].join('\n')));
 assert($('#panel').innerHTML.includes('Trial balance ties to the GL'));
 // Unknown company code and invalid TB are reported, not checked
 tbStart36();await tbFile36(fileOf('TB-ZZUK-2026-11.csv',['Main account,Name,Opening balance,Debit,Credit,Closing balance',...nov].join('\n')));
 assert($('#panel').innerHTML.includes('Unknown company code ZZUK'));
 tbStart36();await tbFile36(fileOf('tb.csv','LegalEntity,Period,MainAccount,OpeningBalance,Debit,Credit,ClosingBalance\nLKUK,2026-13,110100,1,0,0,1'));
 assert($('#panel').innerHTML.includes('D365 trial balance rejected')&&$('#panel').innerHTML.includes('Row 2 · Period'));
 // Planted issues surface in the existing modules once the D365 GL is imported
 const home=db.period;
 handle18('Set');$('#due18').value='131010, 131020';$('#owe18').value='211010, 211020';handle18('Save');
 await handle30('New');$('#name30').value='x';$('#min30').value='100';$('#below30').value='50';await assert.rejects(handle30('Save'),/Check monitor/);
 await handle30('New');$('#name30').value='Capitalised below threshold';$('#type30').value='debit';$('#min30').value='0';$('#below30').value='10,000';$('#prefix30').value='1601';$('#term30').value='';await handle30('Save');
 entity=-1;
 // Intercompany (inter18): per-counterparty IC accounts; November fee differs by £2,500, settlement matches
 db.period='2026-11';
 const pairs=pairs18(),ic=pairs.find(g=>g.ref==='ICMF-202611');
 assert.equal(ic.status,'Difference');assert.equal(Math.abs(ic.net),250000);assert.deepEqual([ic.e,ic.partner].sort(),[0,1]);
 assert.deepEqual(pairs.filter(g=>g!==ic).map(g=>[g.ref,g.status]),[['ICMF-202610','Matched']]);
 // Bank (bank31): November statement vs GL leaves exactly the two unposted items, £1,115.40
 const s31=parse31(STMT,0,'110100'),r31=recon31(s31);
 assert.equal(r31.delta,111540);
 assert.deepEqual(r31.b.filter(i=>!r31.auto.some(m=>m.b.includes(i))).map(i=>s31.bank[i].id),['STMT-LK-2611-901','STMT-LK-2611-902']);
 // Mispost (control30): fixed asset debits below a £10,000 capitalisation threshold
 db.period='2026-10';
 const hits=hits30(db.monitors30.at(-1));
 assert.equal(hits.length,1);assert.equal(hits[0].e,1);assert.equal(hits[0].v,625000);
 db.period='2026-09';assert.equal(hits30(db.monitors30.at(-1)).length,0);
 db.period=home;
 // Non-D365 CSVs still go through the generic mapper untouched
 await file10(fileOf('plain.csv','Date,Account,Voucher,Amount\n01/12/2026,1000,V1,5.00'));
 assert(!$('#panel').innerHTML.includes('Dynamics 365'));
 console.log('D365 GL import screen and TB tie-out: recognition, rejection, escaping, staging, company codes, agreed and differing TBs, D365 settings, intercompany, bank and capitalisation checks passed.')
}
vm.runInContext('('+(checkD365ui).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
