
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
async function check32(){
 lab16();assert.equal(matrix32()[0].move[0],2450000);
 const g=missing32()[0],d=draft32(g,'6400');assert.equal(money10(d[1][7]),-450000);assert.equal(money10(d[2][7]),450000);
 handle32('Start','0');$('#side320').value='30';$('#side321').value='-30';$('#basis32').value='Prior';handle32('Save','0');assert.equal(matrix32()[0].gap,450000);
 const l=pairs18().find(g=>g.matched).lines[1];l.v/=2;rows16(db,1,db.period).push({...l,j:'split'});assert(pairs18().some(g=>g.status==='Matched split'));
 rows16(db,1,db.period).push({...l,j:'different',ref:'XX',v:-450000});assert.equal(hints32(g).length,1);assert.throws(()=>draft32(g,'6400'));
}
vm.runInContext('('+(check32).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
