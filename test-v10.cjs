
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
async function check10(){
 action('nav:13');assert($('#shell').innerHTML.includes('Import GL'));
 assert.equal(money10('(£3,218.52)'),-321852);assert.throws(()=>money10('123,4'));
 const h=['Accounting date','Main account','Voucher','Amount','Line ID','Currency'];
 const r=['01/12/2026','00123','INV1','(5.20)','1','GBP'];
 const check=rows=>stage10(db,grid10([h,...rows]),suggest10(h),0);
 assert.equal(check([r])[0].cr,520);
 assert.throws(()=>check([r,r]),/Repeated/);
 assert.throws(()=>check([[...r.slice(0,5),'EUR']]),/GBP/);
 assert.throws(()=>check([['31/02/2026',...r.slice(1)]]),/date/);
 const sample={name:'GL',title:'Test',sub:'Sample',widths:h.map(()=>18),head:h,rows:[r]};
 const bytes=await book9(sample,{...sample,name:'Copy'}).arrayBuffer();
 const x=await xlsxGrid10(bytes,0,xml);assert.equal(x.input.at(-1)[1],'00123');
 const input=demo10(db);map10({w:db,file:{name:'Test'},input});preview10();
 assert.equal(stageGL10.groups.length,2);assert.throws(()=>confirm10(),/Confirm/);
 const before=month().tasks[0].gl;
 $('#glConfirm').checked=true;confirm10();assert.equal(lines10('2026-12').length,16);
 assert.equal(month().tasks[0].gl,before);assert.throws(()=>sample10(),/already imported/);
 assert.equal(decodeBook(encodeBook(book)).spaces[0].gl10.rev,1);
 const bank=month().tasks[0],vault10=new Map();vault=async(id,data)=>{if(data)vault10.set(id,data);return vault10.get(id)};
 const file=sampleFile9();readXml=xml;bank.auto=false;
 const calc=await readTerms9(await workbook(await file.arrayBuffer()),[term9('Bank','B5')]);
 putFile9(db,bank,await archiveFile(file),calc);
 batchStart10();$('#glFiles').files=[file];await checkBatch10();assert.equal(batch10.picks.length,0);
 assert($('#glBatchResult').innerHTML.includes('Already linked'));
 console.log('GL mapping, workbook input, controls, scope, replay protection and refresh checks passed.')
}
vm.runInContext('('+(check10).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
