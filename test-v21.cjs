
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
async function check21(){
 const {d365}=require('./worker.cjs');
 const fields=Object.fromEntries(['company','date','line','vendor','invoice','voucher','account','net','description','currency','poster'].map(s=>[s,s]));
 const cfg={base:'https://demo.operations.dynamics.com',entity:'FullGL',client:'test',tenant:'tenant',companies:{X:'Ancoats Estates'},filter:'date ge {periodStart} and date lt {nextStart}',fields};
 const row={company:'X',date:'2026-12-31',line:'1',voucher:'x',account:'001',net:50,currency:'GBP',poster:'Oliver'};
 const fake=async url=>({ok:true,json:async()=>{if(url.includes('login.microsoft'))return {access_token:'test'};assert(url.includes('2027-01-01'));return {value:[row]}}});
 const read=()=>d365(cfg,{D365_CLIENT_SECRET:'mock'},fake,'2026-12');
 const grid=await read();assert.equal(grid[1][1],row.date);assert.equal(grid[1].at(-1),'Oliver');
 row.date='2026-11-30';await assert.rejects(read());row.date='2026-12-01';row.currency='EUR';await assert.rejects(read());
 console.log('Dynamics GL read-only scoped adapter passed with mocked responses')
}
check21().catch(e=>{console.error(e);process.exitCode=1})
