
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
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);

async function test8(){
 action('abHub');assert($('#shell').innerHTML.includes('Property disposals'));
 action('abTemplate:disposal');assert(panel.innerHTML.includes('Form fields'));
 action('abStage:1');assert(panel.innerHTML.includes('Carrying amount'));
 action('abStage:2');assert(panel.innerHTML.includes('Create app'));
 action('abBuild');
 const pg=selectedPage(),[name,date,proceeds,basis,fees,other,result,debtors]=pg.columns;
 assert.equal(pg.name,'Property disposals');assert.equal(pg.metric,result.key);assert.equal(page,8);
 const initial=encodeBook(book);
 action('abExample');assert(panel.innerHTML.includes('£177,500.00'));assert.equal(encodeBook(book),initial);
 $('#in8'+proceeds.key).value='1000000.01';update8();assert($('#answers8').innerHTML.includes('-£72,499.99'));
 $('#in8'+proceeds.key).value='1250000.00';$('#in8'+fees.key).value='';
 assert.throws(()=>compute8(pg,read8(pg)));
 assert.equal(compute8(pg,read8(pg),true)[result.key],'');
 $('#in8'+fees.key).value='14500.00';
 const raw=read8(pg);raw[result.key]='9000000';
 assert.equal(compute8(pg,raw)[result.key],'177500.00');
 const bad=structuredClone(pg);bad.columns[6].calc[0].key=bad.metric;
 assert.throws(()=>checkSchema8(db,bad));
 const count=month().tasks.length;
 const rule={...newRule(),name:'Review gains',enabled:true,trigger:'record',source:pg.id,where:[{field:result.key,op:'above',value:'50000'}]};
 studio().rules.push(rule);
 const localFiles=new Map();
 vault=async(id,data)=>{if(data)localFiles.set(id,data);return localFiles.get(id)};
 const fakeFile=await archiveFile({name:'Completion.pdf',size:5,arrayBuffer:async()=>Uint8Array.of(37,80,68,70,10).buffer});
 assert.equal((await original(fakeFile)).byteLength,5);
 const initialValues=sample8(pg,db.period);
 const {row:row}=store8(db,pg,'',0,initialValues,false,fakeFile);
 assert.equal(row.status,'draft');assert.equal(month().tasks.length,count);
 action('abRecord:'+row.id);assert(panel.innerHTML.includes('Completion.pdf'));
 await save8(row.id,true);assert.equal(row.status,'submitted');assert.equal(month().tasks.length,count+1);
 assert.equal(work7().find(t=>t.action.endsWith(row.id)).owner,pg.reviewer);
 assert.throws(()=>decide8(db,pg,row,'approve'));
 assert.throws(()=>store8(db,pg,row.id,0,raw,true));
 action('abSwitch:'+row.id);assert.equal(db.actor,pg.reviewer);assert(panel.innerHTML.includes('Approve'));
 assert.throws(()=>decide8(db,pg,row,'return'));
 $('#reason8').value='Check costs';action('abReturn:'+row.id);assert.equal(row.status,'returned');
 action('abSwitch:'+row.id);assert.equal(db.actor,pg.owner);assert(panel.innerHTML.includes('Check costs'));
 $('#in8'+fees.key).value='14500.05';await save8(row.id,true);
 assert.equal(month().tasks.length,count+1);assert.equal(row.values[result.key],'177499.95');
 action('abSwitch:'+row.id);action('abApprove:'+row.id);assert.equal(row.status,'approved');
 assert(!pending8().length);assert.equal(row.log.length,5);assert.equal(row.log.at(-1).values[result.key],'177500.00');
 assert.equal(total8(rows8(pg),pg.metric),17749995);assert(table8(pg).includes('£177,499.95'));
 assert(results7('Riverside Industrial Park').includes('abOpen'));
 entity=1;assert.equal(rows8(pg).length,0);entity=-1;
 assert.throws(()=>decide8(db,pg,row,'reopen','Reason'));
 db.actor=pg.owner;decide8(db,pg,row,'reopen','Correction');
 assert.equal(row.status,'draft');appFilter8='approved';assert.equal(rows8(pg).length,0);
 appFilter8='';action('abDesign');assert(freeze8());action('abCopy');assert(!freeze8());
 assert.equal(design8.rows.length,0);assert.notEqual(design8.id,pg.id);
 const restored=decodeBook(encodeBook(book)).spaces[0].studio.pages.find(p=>p.id===pg.id);
 assert.equal(restored.rows[0].files[0].id,fakeFile.id);
 assert.equal((await snapshotFiles(db))[fakeFile.id],btoa('%PDF\n'));
 action('abThreshold');action('sc6Test');action('sc6Trace');assert.equal(board6.test.data.amount,'177500.00');
 field6('f6E'+proceeds.key,'1100000.00');action('sc6Trace');assert.equal(board6.test.data.amount,'27500.00');assert(board6.report.includes('No actions'));action('sc6Exit');
 const output=exportSetup4(db);assert(!JSON.stringify(output).includes('Completion.pdf'));
 const w=structuredClone(db),dst=schema8(w,'blank');w.studio.pages.push(dst);
 const entry={...newRule(),name:'Automated transaction',enabled:true,actions:[{type:'row',target:dst.id,map:{[dst.columns[0].key]:'supplier',[dst.columns[1].key]:'amount'}}]};
 w.studio.rules=[entry];
 acceptExpense(w,fromLine(w,demoLine(w,0,w.period),'Mock'));
 assert.equal(dst.rows[0].status,'saved');assert.equal(dst.rows[0].log[0].by,'Meridian');assert.equal(dst.rows[0].values[dst.metric],'12000.00');
 action('abTemplate:blank');$('#appName8').value='Project forecast';
 action('abAdd');$('#label82').value='Fee';$('#type82').value='money';action('abType:2');
 action('abCalc');assert.equal(design8.columns[3].calc.length,2);
 action('abStage:1');$('#metric80').value=design8.columns[3].key;action('abStage:2');action('abBuild');
 const customPage=selectedPage();assert.equal(customPage.name,'Project forecast');
 assert.equal(compute8(customPage,Object.fromEntries(customPage.columns.map((c,i)=>[c.key,['Item','456.20','112.11',''][i]])))[customPage.metric],'344.09');
 for(const k of ['capex','accrual']){
  const p=schema8(db,k);checkSchema8(db,p);
  assert.equal(compute8(p,sample8(p,db.period))[p.metric],k==='capex'?'21000.00':'4600.00')
 }
 console.log('Templates, blank app, calculations, formula integrity, approval, return, evidence metadata, overview, filters and one-time actions passed.');
 return output
}
async function run8(){
 const setup=await vm.runInContext('('+test8.toString()+')()',ctx);
 const {database}=require('./worker.cjs'),dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'meridian8-'));
 fs.writeFileSync(path.join(dir,'setup.json'),JSON.stringify(setup));
 const store=database(dir);
 try{
  const state=store.read(),book=core.decodeBook(state.data),w=book.spaces[0],pg=w.studio.pages.find(p=>p.app8),inputs=['Unit 4',w.period+'-05','500000','370000','8000','2000','','0'];
  assert.equal(pg.rows.length,0);
  const {row,runs}=core.store8(w,pg,'',0,Object.fromEntries(pg.columns.map((c,i)=>[c.key,inputs[i]])),true);
  assert.equal(row.values[pg.metric],'120000.00');assert.equal(runs[0].status,'Completed');
  w.actor=pg.reviewer;core.decide8(w,pg,row,'approve');
  assert(store.save(core.encodeBook(book),state.version));assert.equal(core.decodeBook(store.read().data).spaces[0].studio.pages.find(p=>p.app8).rows[0].status,'approved');
  console.log('V8 worker setup transfer and SQLite approval persistence passed.')
 }finally{store.close();fs.rmSync(dir,{recursive:true,force:true})}
}
run8().catch(e=>{console.error(e);process.exitCode=1})

