
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),os=require('node:os');
const {cycle,core,database,createHandler,extractAI,d365}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian4-'));
const store=database(dir);
const line=['Ancoats Estates','2026-12','posting-99','Northline','N-23','AP-483','5300','12000.00','Insurance cover from 01/01/2027 to 31/12/2027'];
async function test(){
 const before=store.read(),csv=path.join(dir,'incoming','input.csv');
 await cycle(store,dir,{},{});fs.writeFileSync(csv,core.columns4.join(',')+'\n'+line.join(','));
 const a=await cycle(store,dir,{},{}),state=store.read(),space=core.decodeBook(state.data).spaces[0];
 assert.equal(a.added,1);assert.equal(space.studio.runs.length,2);
 const tasks=space.months['2026-12'].tasks;
 assert.equal(tasks.length,31);assert.equal(tasks.at(-1).name,'Review Northline · N-23');
 assert.equal(space.studio.pages[0].rows[0].values.amount,'12000.00');
 assert.equal(tasks[3].pp.items.at(-1).status,'pending');assert.equal(tasks[3].source,1875000);
 assert.equal((await cycle(store,dir,{},{})).skipped,1);assert.equal(store.read().version,state.version);
 fs.writeFileSync(csv,core.columns4.join(',')+'\n'+line.join(',').replace('12000.00','34000.00'));
 assert.equal((await cycle(store,dir,{},{})).conflicts,1);assert.equal(store.read().version,state.version);
 assert.equal(store.save(before.data,before.version),false);
 const options={MERIDIAN_AI:'openai',OPENAI_API_KEY:'test',OPENAI_MODEL:'configured-model'};
 const ok=data=>({ok:true,json:async()=>data});
 const values={category:'Insurance',start:'2027-01-01',end:'2027-12-31',evidence:line[8]};
 const reply=v=>ok({choices:[{finish_reason:'stop',message:{content:JSON.stringify(v)}}]});
 assert.equal(await extractAI('not sent',{},()=>assert.fail()),null);
 const ai=await extractAI(line[8],options,async(url,opt)=>{
  const body=JSON.parse(opt.body);assert.equal(body.messages[1].content,line[8]);assert.equal(body.store,false);assert(!opt.body.includes('Northline'));return reply(values)
 });
 assert.equal(ai.category,'Insurance');
 await assert.rejects(extractAI(line[8],options,()=>reply({...values,start:'2024-01-01'})));
 await assert.rejects(extractAI(line[8],options,()=>ok({choices:[{finish_reason:'stop',message:{refusal:'Refused'}}]})));
 const base='https://example.operations.dynamics.com',fields={company:'Company',date:'Date',line:'ID',vendor:'Supplier',invoice:'Number',voucher:'Voucher',account:'GL',net:'Amount',description:'Memo',currency:'Currency'};
 const cfg={base,filter:"Status eq 'Posted'",entity:'ExampleLines',tenant:'sample',client:'client',companies:{AE:line[0]},fields};
 const env={D365_CLIENT_SECRET:'test'};
 const dynamicRow={Company:'AE',Date:'2026-12-01',ID:'posting-100',Supplier:line[3],Number:'N-24',Voucher:'AP-484',GL:'5300',Amount:700, Memo:line[8],Currency:'GBP'};
 let calls=0;
 const fake=async (url,opts)=>{
  calls++;
  if(url.startsWith('https://login.'))return ok({access_token:'test-token'});
  if(url.startsWith(base)){assert.equal(opts.headers.Authorization,'Bearer test-token');return ok({value:[dynamicRow]})}
  return reply(values)
 };
 assert.equal((await d365(cfg,env,fake))[0][2],'posting-100');
 await assert.rejects(d365(cfg,env,async url=>url.startsWith(base)?ok({value:[],'@odata.nextLink':'https://another.invalid/path'}):ok({access_token:'test'})));
 const params={workspace:space.studio.id,dynamics:cfg};
 const imported=await cycle(store,dir,params,{...env,...options},fake);
 assert.equal(imported.added,1);
 const latest=core.decodeBook(store.read().data).spaces[0];
 assert.equal(latest.studio.incoming[0].item.ai.category,'Insurance');
 const service=createHandler(store,html,'127.0.0.1:4873',{status:'ok'});
 async function request(url,method='GET',data='',headers={}){
  const req={url,method,headers:{host:'127.0.0.1:4873',...headers},async *[Symbol.asyncIterator](){yield Buffer.from(data)}};
  const reply={writeHead(code){this.status=code},end(text){this.text=text}};
  await service(req,reply);return reply
 }
 const app=await request('/');assert.equal(app.status,200);
 const meta=JSON.parse(app.text.match(/id="local4" type="application\/json">([^<]*)</)[1]);
 const auth={'x-meridian':meta.session,'if-match':String(meta.version),'content-type':'application/json'};
 assert.equal((await request('/state')).status,403);
 assert.equal((await request('/version','GET','',auth)).status,200);
 assert.equal((await request('/state','POST',meta.data,auth)).status,200);
 assert.equal((await request('/state','POST',meta.data,auth)).status,409);
 assert.equal((await request('/state','GET','',{...auth,origin:'https://example.com'})).status,403);
 console.log('Worker, SQLite, duplicate and conflict checks, mocked AI, Dynamics and HTTP handlers passed.');
 const els={},storage={};
 const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,assert,console,document:{querySelector(k){return els[k]??={value:'',style:{},innerHTML:'',classList:{remove(){},contains(){return false}},showModal(){this.open=true},close(){this.open=false},setAttribute(){}}},addEventListener(){}},localStorage:{getItem(k){return storage[k]??null},setItem(k,v){storage[k]=v}},setTimeout(){},clearTimeout(){}});
 for(const [,chunk] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(chunk,ctx);
 function runTests(){
  assert.equal(page,9);action('nav:7');assert.equal(page,7);
  assert($('#shell').innerHTML.includes('New automation'));
  action('scDemo');assert.equal(studio().runs.length,2);assert.equal(month().tasks.length,31);
  action('scDemo');assert.equal(month().tasks.length,31);
  action('scTab:2');action('scSource:'+studio().incoming[0].item.uid);assert(panel.innerHTML.includes('HI-448'));
  action('scPage:lease');action('scAdd');
  $('#ownerCompany').value='0';$('#valueproperty').value='Riverside';$('#valuetenant').value='A Ltd';$('#valuerent').value='60000';$('#valuebreak').value='2028-01-01';
  action('scRecordSave:');assert.equal(month().tasks.at(-1).name,'Lease review · Riverside');assert.equal(month().tasks.length,32);
  action('scRecordSave:'+selectedPage().rows[0].id);assert.equal(month().tasks.length,32);
  assert.equal(roll(month(),'2027-01').tasks.length,30);
  action('scNewPage');$('#pgName').value='Capital projects';$('#colN0').value='Asset';$('#colT0').value='text';$('#colN1').value='Cost';$('#colT1').value='money';$('#metric4').value=pageDraft.columns[1].key;
  action('scPageSave');assert.equal(selectedPage().name,'Capital projects');
  action('scFrom');assert.equal(draft.source,custom);assert.equal(draft.trigger,'record');
  const cols=selectedPage().columns;
  draft.name='Check capex';draft.where=[{field:cols[1].key,op:'atLeast',value:'3000'}];
  draft.actions[0].title='Review {'+cols[0].key+'}';
  const test=sampleFor(draft),before=month().tasks.length;
  assert.equal(actionPlan(db,draft,test)[0].name,'Review Example');
  assert.equal(before,month().tasks.length);
  draft.enabled=true;studio().rules.push(draft);
  $('#value'+cols[0].key).value='Unit 17';$('#value'+cols[1].key).value='4000';
  action('scRecordSave:');assert.equal(month().tasks.at(-1).name,'Review Unit 17');
  action('scToggle:'+draft.id);assert.equal(draft.enabled,false);
  const original=studio().rules[0];const bad=structuredClone(original);bad.actions=[{type:'task',title:'Bad',owner:0,reviewer:0,bd:0}];assert.throws(()=>checkRule(db,bad));
  const other=createSpace('Client','2026-12','A','One\nTwo',true);
  assert.equal(studioFor(other).incoming.length,0);assert.equal(studioFor(other).pages.length,2);
  assert.equal(studio().pages.length,3);
  assert.equal(decodeBook(encodeBook(book)).spaces[0].studio.pages.length,3);
  action('scTab:3');assert($('#shell').innerHTML.includes('Check capex'));
 }
 vm.runInContext('('+runTests.toString()+')()',ctx);
 console.log('Standalone studio views, page design, custom field actions, thresholds, isolation and rollover passed.')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{store.close();fs.rmSync(dir,{recursive:true,force:true})})

