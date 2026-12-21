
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
async function check14(){
 readXml=xml;
 const t=month().tasks[0],file=sampleFile9(),data=await file.arrayBuffer();vault=async()=>data;
 const result=await readTerms9(await workbook(data),[term9('Bank','B5')]);
 putFile9(db,t,await archiveFile(file),result);
 let current=file;
 const w=watch14={db,actor:db.actor,entity,period:db.period,dir:{getFileHandle:async()=>({getFile:async()=>current})},updates:[]};
 await poll14(w);assert.equal(w.updates.length,0);
 const meta={title:'T',sub:'Test',head:['x','y'],widths:[10,20],rows:[['x',2500]]};
 current=new File([book9({...meta,name:'Bank'},{...meta,name:'Second'})],file.name);
 await poll14(w);assert.equal(w.updates[0].value,2500);assert.equal(t.source,18400000);
 t.map9.period='2025-11';await poll14(w);assert(w.warnings[0].includes('Stale'));
 db.actor=1;await poll14(w);assert.equal(watch14,null);
 console.log('Workbook watch, stale period, changed file preview and duplicate checks passed.')
}
vm.runInContext('('+(check14).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
