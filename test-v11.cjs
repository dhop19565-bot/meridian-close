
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
async function check11(){
 sample10();$('#glConfirm').checked=true;confirm10();
 const d=data11;assert.equal(d.journals.size,8);assert.equal(d.net,0);assert.equal(d.dr,15350000);
 assert.equal(d.accounts.find(a=>a.a==='6100').delta,2750000);
 const count=k=>issueCount11(d,d.flagged.filter(r=>d.flags.get(r).includes(k)));
 assert.equal(count('dup'),2);assert.equal(count('self'),1);assert.equal(count('missing'),1);assert.equal(count('balance'),0);
 assert.equal(count('large'),1);
 handle11('glRule','dup');assert.equal(filter11().length,4);
 handle11('glAccount',String(d.accounts.findIndex(a=>a.a==='6100')));assert(panel.innerHTML.includes('Pennine Works'));
 handle11('glJournal',String(d.rows.findIndex(r=>r.j==='MJ-207')));assert(panel.innerHTML.includes('Same poster and approver'));
 handle11('glTab','3');assert.equal(filter11().length,3);
 const other=[{p:d.p,e:1,rows:[{...d.rows[0],e:1}]}];
 const isolated=summarize11([...d.now,...other],d.p,d.threshold);
 assert.equal(isolated.journals.size,9);assert.equal(isolated.accounts.find(a=>a.e===1).base,null);
 assert.equal(isolated.flagged.filter(r=>isolated.flags.get(r).includes('balance')).length,1);
 assert.equal(safe10('=A1'),"'=A1");
 console.log('GL account drivers, poster, voucher, exception checks, entity isolation and missing period tests passed.')
}
vm.runInContext('('+(check11).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
