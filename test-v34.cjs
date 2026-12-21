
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
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'meridian-')),db34=require('./worker.cjs').database(dir);
try{
 const old=db34.read().data;
 for(let i=1;i<=12;i++){assert(db34.save(old,i));assert(!db34.save(old,i))}
 assert.equal(db34.history().length,10);
 assert.throws(()=>db34.recover(1,path.join(dir,'absent')));
 const target=path.join(dir,'recovered');db34.recover(10,target);
 const check=require('./worker.cjs').database(target);assert.equal(check.read().data,old);check.close();
 assert.throws(()=>db34.recover(10,target))
}finally{db34.close();fs.rmSync(dir,{recursive:true,force:true})}
async function check34(){
 lab16();handle33('Demo');handle33('Save');db.reports33[0].budgets.push({v:2600});db.monitors30=[{active:true,name:'Payables',type:'missing'}];
 handle34('New');$('#name34').value='Test workspace';$('#companies34').value='First\nSecond';$('#people34').value='Prep\nLead';$('#copy34').value='yes';handle34('Create');
 assert.equal(db.label,'Test workspace');assert.equal(db.monitors30[0].active,false);assert.equal(db.reports33[0].budgets.length,0);assert(!db.gl10?.data?.['0/'+db.period]);assert(setup34().includes('Load the monthly GL'))
}
vm.runInContext('('+(check34).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
