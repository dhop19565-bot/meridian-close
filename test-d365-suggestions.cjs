// Suggested accruals and deferrals from a D365 ledger. Run against a built app: node test-d365-suggestions.cjs build/Meridian_Close_V35.html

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
ctx.fileOf=(name,text)=>({name,size:text.length,text:async()=>text});

async function checkSuggestions(){
 assert.equal(party16('Payroll 2026-11'),'Payroll');assert.equal(party16('Rent and rates - Westbury Property Management November'),'Rent and rates - Westbury Property Management');
 assert.equal(party16('MJAB12CD34EF Utilities - Northern Grid Energy INV-7'),'Utilities - Northern Grid Energy');assert.equal(party16('Software licence 01/12/2026 to 30/11/2027'),'Software licence');assert.equal(party16('12/2026'),'');
 // A December ledger with no rent, one utility bill and an annual licence, added to the synthetic September to November
 const add=(j,acct,v,text,ref)=>[['LKUK','',j,'2026-12-10T12:00:00',acct,acct.split('-')[0],v.toFixed(2),'No','GBP',text,'VendBalance','Current',ref,'9'+j.slice(-3)+'1'],['LKUK','',j,'2026-12-10T12:00:00','210100','210100',(-v).toFixed(2),'Yes','GBP',text,'VendBalance','Current',ref,'9'+j.slice(-3)+'2']].map(r=>r.join(','));
 const text=[GL.trimEnd(),...add('LK-APIN900001','603100-BU10-OPS-CC200',2600,'Utilities - Northern Grid Energy','PI-901'),...add('LK-APIN900002','604100-BU10-ITS-CC400',36500,'Software licence 01/12/2026 to 30/11/2027','PI-902')].join('\r\n');
 action('nav:13');import10();await file10(fileOf('gl.csv',text));for(const i of [0,1])$('#glCompany'+i).value=String(i);preview10();$('#glConfirm').checked=true;confirm10();
 const rows=rows16(db,0,'2026-11');assert.equal(rows.find(l=>l.a==='602100').led,'602100-BU10-OPS-CC200');assert(rows.every(l=>l.led!==l.a),'only kept when it adds dimensions');
 db.period='2026-12';entity=0;adjust16();
 const find=(kind,a)=>queue16.findIndex(r=>r.kind===kind&&r.expense===a),rent=queue16[find('Accrual','602100')];
 assert.equal(rent.vendor,'Rent and rates - Westbury Property Management');assert.equal(rent.value,1450000);assert.equal(rent.led,'602100-BU10-OPS-CC200');assert.equal(rent.warning,'');
 assert.equal(find('Accrual','603100'),-1,'the utility bill has arrived');assert(/4 sets of dimensions/.test(queue16[find('Accrual','601100')].warning),'payroll is split by department');
 // Reviewing: dimensions can change, the main account cannot, and an account the ledger has never used is pointed out
 db.actor=0;review16(find('Accrual','602100'));assert(/2100 is not in the imported ledger/.test($('#panel').innerHTML));
 $('#ack16').checked=true;$('#reason16').value='Lease';$('#review16').value='1';
 $('#led16').value='602200-BU10';await assert.rejects(submit16(false),/main account 602100/);$('#led16').value='602100-BU10-FIN-CC100';
 $('#bal16').value='602100';await assert.rejects(submit16(false),/balance sheet account/);$('#bal16').value='';await assert.rejects(submit16(false),/both D365 accounts/);
 $('#bal16').value='220100-BU10';await submit16(false);
 const a=db.adjust16[0];assert.deepEqual([a.led,a.bal,a.credit],['602100-BU10-FIN-CC100','220100-BU10','220100']);
 open17(0);assert(/602100-BU10-FIN-CC100/.test($('#panel').innerHTML)&&/220100-BU10/.test($('#panel').innerHTML));
 adjust16();review16(find('Prepayment','604100'));$('#ack16').checked=true;$('#reason16').value='Licence';$('#review16').value='1';$('#bal16').value='130100';await submit16(false);
 const b=db.adjust16[0];assert.equal(b.value,3650000-310000);assert.equal(b.bal,'130100');
 // The next proposals start from the accounts used last time
 adjust16();assert.equal(balance16(db,queue16.find(r=>r.kind==='Accrual')),'220100-BU10');
 // The D365 file uses what was reviewed, so it does not ask for a prepayment account again
 const files=[],was=csv10,valid=valid17;csv10=(name,rows)=>files.push({name,rows});for(const r of [a,b])r.status='approved';valid17=r=>r.status==='approved';
 await handle15('deskJExport');assert(!/prepaid25|main accounts only/.test($('#panel').innerHTML));$('#exportCompany36').value='0';$('#journalName36').value='GenJrnl';await handle15('deskX25ExportD');
 const [head,...d]=files[0].rows,k=head.indexOf('ACCOUNTDISPLAYVALUE');
 assert.deepEqual([...new Set(d.map(l=>l[k]))].sort(),['130100','220100-BU10','602100-BU10-FIN-CC100','604100-BU10-ITS-CC400']);
 // Posted in D365, imported back on main accounts
 const post=(r,lines)=>rows16(db,0,db.period).push(...lines.map(([x,v])=>({e:0,a:x,v,d:lastDate(db.period),j:'GNJL-'+r.kind,text:ref36(r)+' '+r.vendor})));
 post(a,[['602100',1450000],['220100',-1450000]]);post(b,[['130100',3340000],['604100',-3340000]]);
 assert.equal(match25(a).status,'Matched');assert.equal(match25(b).status,'Matched');csv10=was;valid17=valid;
 // Payroll follows last month's departments. The parts add up to the penny, and either posting layout is confirmed
 assert.deepEqual(share16(100,[{led:'a',v:1},{led:'b',v:1},{led:'c',v:1}]).map(x=>x.v),[34,33,33]);assert.deepEqual(share16(1,[{led:'a',v:1},{led:'b',v:3}]).map(x=>x.led+x.v),['b1']);
 db.actor=0;entity=0;adjust16();review16(find('Accrual','601100'));assert(/601100-BU10-SAL-CC300/.test($('#panel').innerHTML)&&!/id="led16"/.test($('#panel').innerHTML));
 const w0=queue16[find('Accrual','601100')].weights;$('#ack16').checked=true;$('#reason16').value='Payroll';$('#review16').value='1';$('#bal16').value='220100';
 for(const [bad,why] of [['',/1 to 50/],['601100-A\tx',/positive amount/],['601100-A\t5\n601100-A\t6',/each account once/],['602100-A\t5\n601100-B\t5',/main account 601100/]]){$('#split16').value=bad;await assert.rejects(submit16(false),why)}
 $('#split16').value=w0.map(x=>x.led+'\t'+amount(x.v)).join('\n');await submit16(false);
 const pay=db.adjust16[0];assert.equal(pay.splits.length,4);assert.equal(sum9(pay.splits.map(x=>x.v)),pay.value);assert(!pay.weights&&pay.led===w0[0].led);open17(0);assert(/Debit split/.test($('#panel').innerHTML));
 pay.status='approved';const mine=rows16(db,0,db.period),n0=mine.length,L=journal25(pay).lines;assert.equal(L.length,5);assert.equal(sum9(L.map(l=>l.v)),0);
 post(pay,L.map(l=>[l.a.split('-')[0],l.v]));assert.equal(match25(pay).status,'Matched');post(pay,[['601100',5]]);assert.equal(match25(pay).status,'Possible duplicate');
 mine.length=n0;post(pay,[['601100',pay.value],['220100',-pay.value]]);assert.equal(match25(pay).status,'Matched');mine[n0].v--;assert.equal(match25(pay).status,'Mismatch');mine.length=n0;
 // A schedule on the chart's own prepayment account: set once, used by new schedules, deferrals and exports. Schedules already started keep theirs
 const m=month(),old=ppFor(db,m,0),task=m.tasks.find(t=>t.entity===1&&t.code===1200);assert.equal(old.code,1200);
 entity=1;delete task.pp;Object.assign(task,{owner:0,phase:0,source:null,proof:'',code:1201});db.actor=0;page=6;
 assert(/No reconciliation for account 1200 yet/.test(prepayView()));
 for(const [bad,why] of [['0140100',/GL number/],['604100',/expense range/]]){$('#ppAccount').value=bad;assert.throws(()=>v3Action('ppCreate'),why)}
 $('#ppAccount').value='140100';v3Action('ppCreate');const t=ppTask();assert.equal(t.code,140100);$('#ppAccount').value='150100';assert.throws(()=>v3Action('ppStart'),/Change account first/);$('#ppAccount').value='140100';v3Action('ppStart');assert(t.pp&&/140100 · Prepayments/.test(prepayView()));
 assert.equal(ppFor(db,m,0),old,'the other company keeps its schedule');assert.equal(code17({e:1,p:db.period}),'140100');assert.equal(code17({e:0,p:db.period}),'1200');
 assert.throws(()=>ppCheck(t,{vendor:'V',invoice:'I',voucher:'J',expense:'140100',net:5,start:'2026-12-01',end:'2027-11-30',posted:db.period},db.period,db),/not the prepayment account/);
 const next=roll(m,'2027-01');assert.equal(ppFor(db,next,1).code,140100);
 assert.equal(decodeBook(encodeBook(book)).spaces.find(s=>s.ppAccount)?.ppAccount,140100);
 assert.match(schedule16({...db,d365prepaid:'130100'},{kind:'Prepayment',p:db.period,e:1}),/account 140100/);assert.equal(schedule16({...db,d365prepaid:'140100-BU10'},{kind:'Prepayment',p:db.period,e:1}),'');
 // Without a D365 ledger nothing changes: no supplier, no suggestion, and no extra fields
 assert.equal(who16({gl10:{}},{v:5,text:'Rent - Someone'}),'');const codes=db.gl10.d365codes;delete db.gl10.d365codes;assert.equal(fields16(rent),'');db.gl10.d365codes=codes;
 console.log('D365 suggestions: suppliers from descriptions, dimensions, account checks, prepayment account, review, export and posting confirmation passed.')
}
vm.runInContext('('+checkSuggestions.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
