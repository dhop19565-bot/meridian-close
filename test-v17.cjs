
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
async function check17(){
 lab16();
 for(const kind of ['Accrual','Prepayment']){
  review16(queue16.findIndex(r=>r.kind===kind));$('#reason16').value='Test evidence';$('#ack16').checked=true;
  await submit16(false);
  const r=db.adjust16[0];assert.throws(()=>decide17(r,true,''));
  db.actor=r.reviewer;decide17(r,true,'Checked');db.actor=0;assert(valid17(r));assert.throws(()=>decide17(r,true,''))
 }
 const pp=month().tasks.find(t=>t.entity===0&&t.code===1200);assert.equal(pp.source,11000000);
 const next=roll(month(),'2027-01');assert.equal(findTask(next,pp.id).source,10000000);
 const lines=lines17(period17());assert.equal(lines.length,6);
 assert.equal(lines.reduce((n,l)=>n+pennies(l[7])-pennies(l[8]),0),0);
 db.gl10.data['0/2026-12'].id++;assert.equal(lines17(period17()).length,0)
}
vm.runInContext('('+(check17).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
