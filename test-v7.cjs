
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);

function ui7(){
 assert.equal(page,9);action('h7Search');assert(results7('bank').includes('Bank reconciliation'));
 assert(results7('1200').includes('Post insurance prepayments'));
 action('h7Jump:nav|9');assert($('#shell').innerHTML.includes('Next actions'));
 assert($('#shell').innerHTML.includes('Try an example'));
 const w=db,s=studio(),start=encodeBook(book),t=schedule7(db,{entity:0,period:db.period}),opening=t.source,lines=t.pp.items.length;
 assert(work7().some(x=>x.owner===db.actor));
 action('h7Scope:wait');assert($('#shell').innerHTML.includes('See blocker'));
 action('h7Scope:mine');action('h7Tasks:2');assert.equal(page,0);assert.equal(tab,2);
 action('nav:9');action('h7Sample');assert(panel.innerHTML.includes('Add sample and review'));
 assert.equal(start,encodeBook(book));action('h7AddSample');
 assert.equal(s.incoming.length,1);assert.equal(s.findings.length,1);
 assert(results7('HI-448').includes('Hawthorn Insurance'));const first=s.findings[0];assert(panel.innerHTML.includes('Confirm £12,000.00 prepayment'));
 assert.equal(t.source,opening);assert.equal(first.value,1200000);
 db.actor=1;assert.throws(()=>decide7(w,first.id,'Confirmed'));db.actor=0;
 action('h7Confirm:'+first.id);
 assert.equal(t.source,opening+1200000);assert.equal(t.pp.items.length,lines+1);
 assert.equal(reviewsOpen7().length,0);assert.throws(()=>decide7(w,first.id,'Confirmed'));
 action('h7Sample');assert.equal(s.incoming.length,1);assert(panel.innerHTML.includes('Confirmed'));
 action('h7Invoices');assert.equal(page,10);action('h7ATab:done');assert($('#shell').innerHTML.includes('Hawthorn Insurance'));
 action('h7Agents');action('h7NewAgent');
 const agent=agentDraft7.id;
 $('#agName').value='High value';$('#agCompany').value='0';$('#agOwner').value='1';$('#agMin').value='1000';$('#agLarge').value='12000';
 $('#agCategory').value='Insurance';$('#ck7large').checked=true;
 const before=encodeBook(book);
 action('h7PreviewAgent');assert($('#preview7').innerHTML.includes('1 flagged'));assert.equal(encodeBook(book),before);
 action('h7SaveAgent:scan');assert.equal(s.findings.length,2);
 assert.equal(s.agents[1].id,agent);assert.equal(s.agents[1].checks[0],'large');
 assert.equal(collect7(w,s.incoming[0]),0);action('h7Toggle:'+agent);
 assert(!s.agents[1].enabled);
 function entry(line,inv,desc,company=0){
  const ev=fromLine(w,[entities[company],db.period,line,'Northwind',inv,'AP1','5400','5600.00',desc],'Test');
  acceptExpense(w,ev);return ev
 }
 const unclear=entry('e1','U-1','Insurance dates to confirm'),u=s.findings[0];
 assert.equal(u.reasons[0],'missing');assert.throws(()=>decide7(w,u.id,'Confirmed'));
 assert.throws(()=>decide7(w,u.id,'Dismissed',''));
 const n=month().tasks.length;
 action('h7Finding:'+u.id);$('#reason7').value='Request the signed policy';action('h7Follow:'+u.id);
 assert.equal(month().tasks.length,n+1);assert.equal(u.decision.task,month().tasks.at(-1).id);
 assert.throws(()=>decide7(w,u.id,'Follow-up','again'));
 const extra=entry('e2','U-1','Insurance cover from 01/01/2027 to 30/06/2027');
 const dup=s.findings[0];assert.equal(dup.reasons[0],'duplicate');assert.throws(()=>decide7(w,dup.id,'Confirmed'));
 assert.equal(t.source,opening+1200000);action('h7Finding:'+dup.id);assert(panel.innerHTML.includes('Check for a duplicate'));
 $('#reason7').value='Under investigation';action('h7Dismiss:'+dup.id);
 assert.equal(dup.decision.action,'Dismissed');assert.equal(detail7(w,dup).row.status,'pending');
 const e=entry('e3','U-1','Insurance coverage not specified',1);
 assert(!s.findings[0].reasons.includes('duplicate'));assert.equal(s.findings[0].entity,1);
 action('entity:0');assert.equal(reviewsOpen7().length,0);action('entity:1');assert.equal(reviewsOpen7().length,1);
 action('h7Build');assert(panel.innerHTML.includes('Describe a rule'));action('h7Describe');assert.equal(page,7);assert.equal(view4,0);
 assert.equal(decodeBook(encodeBook(book)).spaces[0].studio.findings.length,s.findings.length);
 assert(!exportSetup4(w).studio.findings);
 assert.equal(agents7(createSpace('Empty',db.period,'Test','A\nB',true)).length,0);
 console.log('Home navigation, three-click sample, controls, review handoff, exact amounts, duplicate checks, custom scope and existing line preview passed.')
}
vm.runInContext('('+ui7.toString()+')()',ctx);
async function testWorker7(){
 const {database,cycle}=require('./worker.cjs'),dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'meridian7-'));
 const setup=vm.runInContext('exportSetup4(db)',ctx);
 fs.writeFileSync(path.join(dir,'setup.json'),JSON.stringify(setup));
 let store=database(dir);
 try{
  await cycle(store,dir,{},{});
  fs.copyFileSync(path.join(__dirname,'sample-expenses.csv'),path.join(dir,'incoming','sample.csv'));
  const run=await cycle(store,dir,{},{});assert.equal(run.added,3);
  store.close();store=database(dir);
  assert.equal((await cycle(store,dir,{},{})).skipped,3);
  const w=core.decodeBook(store.read().data).spaces[0];assert.equal(w.studio.agents.length,2);assert.equal(w.studio.findings.length,2);
  assert(w.studio.findings.every(f=>f.agent.name==='Invoice review'));
  console.log('Worker setup, enabled checks, paused scope, persistence and re-import passed.')
 }finally{store.close();fs.rmSync(dir,{recursive:true,force:true})}
}
testWorker7().catch(e=>{console.error(e);process.exitCode=1})

