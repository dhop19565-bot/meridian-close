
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
function tests(){
 const s=studio(),initialCount=s.rules.length,parse=t=>parse5(db,t).rule;
 action('nav:7');assert($('#shell').innerHTML.includes('Describe an automation'));
 for(const [,text] of presets5())assert.equal(parse(text).enabled,false);
 const start=encodeBook(book);
 action('scNLExample:0');action('scNLBuild');
 assert(panel.innerHTML.includes('£5,000.01'));assert(panel.innerHTML.includes('Check for overlap'));
 assert.equal(val('rev5'),'-1');assert.throws(()=>action('scNLEdit'),/different reviewer/);
 $('#rev5').value='0';assert.throws(()=>action('scNLTest'));
 $('#rev5').value='1';action('scNLTest');
 assert($('#planResult').innerHTML.includes('Reviewer Maya Patel'));
 assert.equal(val('tryamount'),'5000.01');
 $('#tryamount').value='5000';action('scPreview');assert($('#planResult').innerHTML.includes('No match'));
 $('#tryamount').value='5000.01';$('#trycover').value='Current';action('scPreview');assert($('#planResult').innerHTML.includes('No match'));
 assert.equal(start,encodeBook(book));
 action('scBack');assert.equal(val('co0'),'above');assert.equal(val('tr1'),'1');
 action('scSave:0');assert.equal(s.rules.length,initialCount+1);
 const r=s.rules.at(-1);assert.equal(r.enabled,false);assert.equal(r.actions[1].reviewer,1);
 s.rules.slice(0,-1).forEach(v=>v.enabled=false);
 action('scToggle:'+r.id);assert(r.enabled);
 const t=month().tasks.find(t=>t.code===1200&&t.entity===0),n=month().tasks.length,total=t.source,entries=t.pp.items.length;
 function addLine(id,cost,desc='Insurance cover from 01/12/2026 to 31/12/2027'){
  const ev=fromLine(db,['Ancoats Estates',db.period,id,'ABC',id,'AP-'+id,'5300',cost,desc],'Preview');
  return acceptExpense(db,ev)
 }
 addLine('equal','5000.00');addLine('past','6000.00','Insurance cover from 01/12/2026 to 31/12/2026');
 addLine('missing','6000.00','Insurance');addLine('wrong','9000.00','Software from 01/12/2026 to 31/12/2027');
 assert.equal(s.runs.length,0);
 addLine('above','5000.01');assert.equal(addLine('above','5000.01'),false);
 assert.equal(s.runs.length,1);assert.equal(s.runs[0].status,'Completed');assert.equal(t.pp.items.length,entries+1);
 assert.equal(t.pp.items.at(-1).status,'pending');assert.equal(t.source,total);assert.equal(month().tasks.length,n+1);
 assert.equal(month().tasks.at(-1).reviewer,1);assert(backtest5(r).includes('1 of 5'));
 assert.equal(decodeBook(encodeBook(book)).spaces[0].studio.rules.at(-1).where[0].value,'5000');
 assert.equal(parse('If an invoice is posted add it to prepayments').actions.length,1);
 for(const [phrase,yes,no] of [['at least £5k',5000,4999.99],['at most 5,000',5000,5000.01],['under £5,000',4999.99,5000],['exactly £5,000',5000,5000.01],['over £5,000.02',5000.03,5000.02],['>=£5000',5000,4999.99]]){
  const rule=parse('Invoices '+phrase+' create a review task');
  assert(matched4(rule,{amount:yes.toFixed(2)}),phrase);assert(!matched4(rule,{amount:no.toFixed(2)}),phrase)
 }
 const custom=parse('When a Lease events record is saved with annual rent over £50k, create a review task for Maya due BD-2.');
 assert.equal(custom.source,'lease');assert.equal(custom.where[0].field,'rent');assert.equal(custom.actions[0].bd,-2);
 const qual=parse('When a software expense from "North Ltd" is posted for Ancoats Estates to GL 5300, create a review task prepared by Darcy reviewed by Maya due BD+3.');
 assert.equal(qual.where.length,4);assert.equal(qual.actions[0].reviewer,1);assert.equal(qual.actions[0].bd,3);
 assert.equal(parse('Log all expenses above £5k in Large expenses').actions[0].map.amount,'amount');
 assert.equal(parse('When an invoice has missing service dates, create a task').where[0].value,'Unclear');
 assert.equal(parse('When a task is approved create a follow-up task').trigger,'approved');
 for(const bad of ['','Make it nice','Post a journal for invoices over £500','When an invoice is posted create a journal','Pay invoices and create tasks','If an invoice exceeds £100 or £300 create a task','When invoices are posted auto approve them','Email a task for invoices above £500','When invoices from Unknown appear create a task','When invoices over £5,00 create a task','When an invoice is posted create a task due BD+30','When invoices over £5000 are posted create a task and delete it','When a task is overdue by 5 days escalate to the close lead','When invoices are over £5000 and below £10000 create a task','When an expense is posted except for Calder Industrial create a task','When invoices in USD arrive create a task'])assert.throws(()=>parse(bad),bad);
 const other=createSpace('Test group',db.period,'Entity 1','Accountant\nReviewer',true);
 studioFor(other).labels=[{name:'Broadband',keys:['wifi']}];
 assert.equal(parse5(other,'When a broadband invoice is posted create a review task').rule.where[0].value,'Broadband');
 assert.throws(()=>parse5(other,examples5[0][1]));
 assert.throws(()=>parse('When a broadband invoice is posted create a review task'));
 $('#say5').value='If invoices from "<img src=x>" are posted create a task';action('scNLBuild');
 assert(panel.innerHTML.includes('&lt;img'));assert(!panel.innerHTML.includes('<img src=x>'));
 console.log('Plain-English draft, roles, preview, paused save, activation, scope, threshold edges, pending evidence, duplicate prevention and rejected instructions passed.')
}
vm.runInContext('('+tests.toString()+')()',ctx);
async function workerTests(){
 const book=core.create(),w=book.spaces[0],s=core.studioFor(w);
 s.pages[0].rows.push({values:{hidden:'Secret row'}});
 const data=core.encodeBook(book),env={MERIDIAN_BUILDER_AI:'openai',OPENAI_API_KEY:'mocktest',OPENAI_MODEL:'test-model'};
 const prompt='Could I get a review task whenever a software bill goes over £5k?',sentence='When a software invoice over £5,000 is posted create a review task.';
 const reply=(sentence,unresolved='')=>async()=>({ok:true,json:async()=>({choices:[{finish_reason:'stop',message:{content:JSON.stringify({sentence,unresolved})}}]})});
 const transport=async(url,req)=>{
  assert.equal(JSON.parse(req.body).store,false);
  assert(!/Secret row|Maya Patel|mocktest|Darcy Hopkinson|Calder Industrial/.test(req.body));
  assert.equal(JSON.parse(JSON.parse(req.body).messages[1].content).prompt,prompt);
  return reply(sentence)()
 };
 const server=createHandler({read:()=>({data,version:1}),save(){assert.fail()}},html,'localhost',{builder:true},env,transport);
 async function req(url,headers={},workspace=s.id){
  const r={url,method:url==='/'?'GET':'POST',headers:{host:'localhost',...headers},async *[Symbol.asyncIterator](){yield Buffer.from(JSON.stringify({prompt,workspace}))}};
  const res={writeHead(n){this.status=n},end(t){this.text=t}};
  await server(r,res);return res
 }
 const session=JSON.parse((await req('/')).text.match(/id="local4" type="application\/json">([^<]*)</)[1]).session;
 const headers={'x-meridian':session,'content-type':'application/json'};
 assert.equal((await req('/draft')).status,403);
 assert.equal((await req('/draft',headers,'other')).status,409);
 assert.equal((await req('/draft',{...headers,origin:'https://example.com'})).status,403);
 const resp=await req('/draft',headers);
 assert.equal(resp.status,200);assert.equal(JSON.parse(resp.text).sentence,sentence);
 for(const bad of [sentence.replace('5,000','4,000'),sentence.replace('over','at least'),sentence.replace('software','rent'),sentence+' Post a journal.',''])await assert.rejects(interpret5(w,prompt,env,reply(bad)));
 await assert.rejects(interpret5(w,prompt,{},transport));
 assert((await interpret5(w,prompt,env,reply('','Which category?'))).reason);
 console.log('Worker consent path, scoped payload, mocked interpretation, threshold drift and failed interpretations passed.')
}
workerTests().catch(e=>{console.error(e);process.exitCode=1});

