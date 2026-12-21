// Reconciliations for accounts nobody reconciles. Run: node test-missing-recs.cjs build/Meridian_Close_V35.html

const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},insertAdjacentHTML(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
const fx=f=>fs.readFileSync(path.join(__dirname,'fixtures','d365',f),'utf8');
Object.assign(ctx,{GL:fx('gl-entries.csv'),LINES:fx('bank-statement-lines-LKUK-2026-11.csv'),BAL:fx('bank-statements.csv'),TB:fx('trial-balance.csv')});
ctx.fileOf=(name,text)=>({name,size:text.length,text:async()=>text});
async function checkMissing(){
 const m=month(),count=()=>m.tasks.length,start=count();
 const tb=['Account,Ancoats Estates,Calder Industrial,Whitworth Park','1000 Bank,184250.00,,','1300 Deposits held,5000.00,0.00,250.50','2100 Accruals,,,','2600 VAT control,-812.40,,','4100 Other income,-900.00,,'].join('\n');
 const load=async(text,name='Group-TB-'+db.period+'.csv')=>{importBox();$('#file').files=[fileOf(name,text)];await preview()};
 await load(tb);assert($('#preview').innerHTML.includes('3 balance sheet accounts have no reconciliation'));
 action('missing37Open');
 assert(panel.innerHTML.includes('1300 Deposits held')&&panel.innerHTML.includes('2600 VAT control'));
 assert(!panel.innerHTML.includes('4100 Other income')&&panel.innerHTML.includes('1 account starts with another number')&&panel.innerHTML.includes('1 with a zero balance'));
 assert.equal(count(),start,'looking creates nothing');
 // Only ticked accounts are created, with a ledger balance, no support and two different people
 const tick=(...on)=>missing37.rows.forEach((_,i)=>$('#missing37'+i).checked=on.includes(i));
 tick();assert.throws(()=>action('missing37Create'),/at least one/);
 tick(0,2);$('#prep37').value='1';$('#review37').value='1';$('#bd37').value='2';assert.throws(()=>action('missing37Create'),/separate reviewer/);
 $('#review37').value='2';$('#bd37').value='';assert.throws(()=>action('missing37Create'),/whole number/);assert.equal(count(),start);
 $('#bd37').value='2';action('missing37Create');assert.equal(count(),start+2);
 const made=m.tasks.slice(start);
 assert.equal(JSON.stringify(made.map(t=>[t.entity,t.code,t.gl,t.source,t.phase,t.owner,t.reviewer,t.name])),JSON.stringify([[0,1300,500000,null,0,1,2,'Deposits held reconciliation'],[0,2600,-81240,null,0,1,2,'VAT control reconciliation']]));
 assert(made.every(t=>t.due===deadline(db.period,2)));
 assert.throws(()=>createMissing37([{e:0,code:1300,name:'',gl:1}],0,1,2),/now have a reconciliation/);
 // Created ones are covered next time, still update from later imports, and carry forward
 const changed=tb.replace('5000.00','5100.00');await load(changed);assert($('#preview').innerHTML.includes('1 balance sheet account has no'));
 action('apply');assert.equal(made[0].gl,510000);assert(panel.open&&panel.innerHTML.includes('1300 Deposits held'),'what is left is offered after applying');
 assert(roll(m,nextPeriod(db.period)).tasks.some(t=>t.code===2600&&t.entity===0&&t.gl===null));
 // The account range is a workspace choice
 $('#prefix37').value='x';assert.throws(()=>action('missing37List'),/first digits/);
 $('#prefix37').value='1, 2,41';action('missing37List');assert.equal(db.recPrefix,'1,2,41');assert(panel.innerHTML.includes('4100 Other income'));db.recPrefix='';
 // A company with no reconciliations at all can start from its trial balance
 const keep=m.tasks;m.tasks=[];await load(tb);assert($('#preview').innerHTML.includes('0 matched')&&$('#preview').innerHTML.includes('4 balance sheet accounts'));m.tasks=keep;
 await load(tb,'Group-TB-2020-01.csv');assert(!$('#preview').innerHTML,'wrong month is refused');
 // D365 trial balance: six-digit codes, open month only, and only when the TB itself is sound
 action('nav:13');import10();await file10(fileOf('gl.csv',GL));for(const i of [0,1])$('#glCompany'+i).value=String(i);preview10();$('#glConfirm').checked=true;confirm10();
 const P='2026-11';db.months[P]={tasks:[],history:[]};db.period=P;
 const rows=TB.split(/\r?\n/).filter(Boolean).map(l=>l.split(','));
 const want=rows.filter(r=>r[1]===P&&/^[123]/.test(r[2])&&Number(r.at(-1))!==0);
 tbStart36();await tbFile36(fileOf('tb.csv',TB));
 const sound=!tb36.report.diffs.some(d=>d.type!=='gl-vs-tb');assert.equal(tb36.report.open.length>0,sound);assert(sound);
 action('missing37Open');assert.equal(missing37.rows.length,want.length);assert(want.length>5);
 missing37.rows.forEach((_,i)=>$('#missing37'+i).checked=true);$('#prep37').value='0';$('#review37').value='1';$('#bd37').value='2';action('missing37Create');
 const bank=month().tasks.find(t=>t.code===110100&&t.entity===0),src=rows.find(r=>r[0]==='LKUK'&&r[1]===P&&r[2]==='110100');
 assert.equal(bank.gl,pennies(src.at(-1)));assert.equal(month().tasks.length,want.length);
 tbStart36();await tbFile36(fileOf('tb.csv',TB));assert.equal(missing37.found.rows.filter(r=>/^[123]/.test(r.code)).length,0);
 const bad=TB.replace(src.join(','),[...src.slice(0,-1),'1.00'].join(','));assert.notEqual(bad,TB);
 tbStart36();await tbFile36(fileOf('tb.csv',bad));assert.equal(tb36.report.open.length,0,'a trial balance that does not add up creates nothing');
 console.log('Missing recs: Group TB, D365 TB, selection, separate reviewer, account range, empty company and unsound TB passed.')
}
vm.runInContext('('+checkMissing.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
