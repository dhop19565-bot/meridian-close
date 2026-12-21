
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
const xml=txt=>({getElementsByTagNameNS(ns,k){
 const re=new RegExp('<'+k+'(?=[ />])([^>]*?)(?:/>|>([\\s\\S]*?)</'+k+'>)','g');
 return [...txt.matchAll(re)].map(m=>({...xml(m[2]||''),getAttribute(n){return new RegExp('(?:^| )'+n+'="([^"]+)"').exec(m[1])?.[1]??null},textContent:m[2]}))
}});
Object.assign(ctx,{File,xml,DecompressionStream});
const run=require('node:child_process').execFileSync;
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mcp-')),db35=require('./worker.cjs').database(dir);
const state=core.decodeBook(db35.read().data),wid=state.spaces[0].studio.id;
db35.close();
const call=(method,id,params)=>({jsonrpc:'2.0',id,method,params});
const trans=[call('initialize',1,{protocolVersion:'2025-06-18'}),call('notifications/initialized'),call('tools/list',2),...['close_overview','account_activity','open_tasks','review_queue','write_entry'].map((name,i)=>call('tools/call',3+i,{name}))];
function mcp(wid){return run(process.execPath,['worker.cjs','--mcp'],{input:trans.map(v=>JSON.stringify(v)).join('\n')+'\n',encoding:'utf8',env:{...process.env,MERIDIAN_HOME:dir,MERIDIAN_MCP_WORKSPACE:wid}}).trim().split('\n').map(l=>JSON.parse(l))}
try{
 const data=mcp(wid);assert.equal(data[1].result.tools.length,4);assert.equal(data.length,7);for(const t of data.slice(2,-1))assert.equal(JSON.parse(t.result.content[0].text).period,state.spaces[0].period);
 assert(data.at(-1).error);assert(mcp('invalid')[2].result.isError)
}finally{fs.rmSync(dir,{recursive:true,force:true})}
ctx.validate35=bytes=>run('python3',['-c',`
import io,zipfile,sys,xml.etree.ElementTree as ET
z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read()))
assert z.testzip() is None
for name in ['Registers/lease.csv','Registers/bill.csv','Registers/split.csv','Monitors.csv','IC-positions.csv','Cash/Statement-1.csv','Reports/View-1.xlsx']:
 assert name in z.namelist(), name
for name in z.namelist():
 if name.endswith('.xlsx'):
  with zipfile.ZipFile(io.BytesIO(z.read(name))) as book:
   for file in book.namelist(): ET.fromstring(book.read(file))
`],{input:Buffer.from(bytes)});
async function check35(){
 action('nav:14');assert($('#shell').innerHTML.includes('Open Close lab'));lab16();
 const lease=schemas27.lease.sample(db.period),s=lease35(lease);assert.equal(s.at(-1).cells[5],0);assert.equal(s.at(-1).cells[4],0);
 assert.equal(sum9(s.map(l=>l.cells[1]))+s[0].cells[0],36*lease.fields.payment);lease.fields.bps=0;assert.equal(lease35(lease)[0].cells[0],36*lease.fields.payment);
 const bill=schemas27.bill.sample(db.period);assert.equal(payable35(bill,nextPeriod(db.period)).cells[2],500000);bill.fields.paid+='\n2026-12-25,Ref,5000.01';assert.throws(()=>bill35(bill));
 const split=schemas27.split.sample(db.period);assert.equal(sum9(allocate35(split).map(l=>l.cells[2])),500000);
 for(const kind of ['lease','bill','split']){
  const id=routes35[kind],sample=schemas27[kind].sample(db.period);go25(id);await handle15('desk'+id+'Demo');
  $('#basis27').value=sample.basis;
  for(const [k,v] of Object.entries(sample.fields))if(typeof v==='string')$('#fld27'+k).value=v;
  await handle15('desk'+id+'Preview');await handle15('desk'+id+'Submit');const rec=registerRows27(kind)[0];assert.equal(rec.status,'submitted');
  await handle15('desk'+id+'Switch',rec.uid);await handle15('desk'+id+'Approve',rec.uid);assert.equal(rec.status,'approved')
 }
 assert.equal(overdue35().length,1);
 const raw='id,date,contract,units\n1,2026-12-01,LAB-SUB-1,150\n2,2026-12-10,UNKNOWN,22';
 assert.throws(()=>stageUsage35(raw.replace('2,2026','1,2026'),0));
 db.usage35=[stageUsage35(raw,0)];assert.equal(reconcile35()[0].status,'Unknown contract');
 const sample=schemas27.contract.sample(db.period);
 db.schedules27.push({...sample,kind:'contract',e:0,status:'approved',owner:0,reviewer:1,uid:id4(),history:[]});
 assert.equal(reconcile35()[0].status,'Agreed');db.usage35[0].events[0].units++;assert.equal(reconcile35()[0].status,'Units differ');
 db.schedules27.at(-1).status='returned';db.actor=0;await handle15('deskX35URevise','0');assert(panel.innerHTML.includes('2026-12,151'));assert(work7().some(t=>t.action.startsWith('deskX27Open')));
 
 await handle31('Demo');await handle31('Apply');handle33('Demo');handle33('Save');
 for(const m of modules16){go25(m.id);assert(!$('#shell').innerHTML.includes('[object Object]'))}
 for(const [,,,cmd] of map35)if(cmd?.startsWith('deskGo:'))assert(modules16.some(m=>m.id===cmd.split(':')[1]));
 validate35(await (await pack24(false)).blob.arrayBuffer());
 console.log('V35 controller, registers, MCP, bank, reports and pack checked.')
}
vm.runInContext('('+(check35).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
