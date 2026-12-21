// Foreign currency balances. Run: node test-currency.cjs build/Meridian_Close_V35.html

const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},insertAdjacentHTML(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
async function checkCurrency(){
 const say=(id,v)=>{$('#'+id).value=v},m=month(),t=m.tasks.find(t=>t.code===1000&&t.phase<2),p=db.period;Object.assign(t,{gl:84000,source:null,proof:'',auto:false,phase:1});for(const id of t.deps)findTask(m,id).phase=3;db.actor=t.owner;
 // Exact conversion, rounded half away from zero
 for(const [v,r,w] of [[100000,841200,84120],[-100000,841200,-84120],[1,500000,1],[-1,500000,-1],[1,499999,0],[9007199254740,1000000,9007199254740]])assert.equal(convert46(v,r),w);
 assert.deepEqual({...rates46('eur 0.8412\nUSD, 0.75\n\nJPY=0.005')},{EUR:841200,USD:750000,JPY:5000});for(const s of ['EUR','GBP 1','EUR 1\nEUR 2','EUR 0','EUR 1.1234567'])assert.throws(()=>rates46(s),/Line/);
 await handle15('deskX46New');say('company46',String(t.entity));say('account46','1000');say('ccy46','eur');say('v46','1,000.00');say('ref46','Statement 12');await handle15('deskX46Save','');const r=list46()[0];
 assert.equal(value46(r).value,null);assert(body46().includes('No December 2026 rate for EUR'));assert(panel.innerHTML.includes('Add the EUR rate'));await assert.rejects(handle15('deskX46Support',r.uid),/rate/);
 await handle15('deskX46Rates');say('rates46','EUR 0.8412');say('source46','');await assert.rejects(handle15('deskX46SaveRates'),/where the rates/);say('source46','Central bank');await handle15('deskX46SaveRates');
 assert.deepEqual({...value46(r)},{rate:841200,gl:84000,value:84120,move:120});await assert.rejects((async()=>{await handle15('deskX46New');say('company46',String(t.entity));say('account46','1000');say('ccy46','USD');say('v46','1');await handle15('deskX46Save','')})(),/already has a currency balance/);
 // The journal is a normal draft: balanced, reviewed by someone else
 open46(r);say('gain46','1000');say('reviewer46',String(t.reviewer));$('#reverse46').checked=false;await assert.rejects(handle15('deskX46Journal',r.uid),/gains and losses/);say('gain46','7900');await handle15('deskX46Journal',r.uid);
 const j=db.journals36[0];assert.deepEqual(j.lines.map(l=>[l.a,l.v]),[['1000',120],['7900',-120]]);assert.equal(j.status,'draft');await assert.rejects(handle15('deskX46Journal',r.uid),/already exists/);await assert.rejects(handle15('deskX46Remove',r.uid),/journal uses/);
 form46(r);say('v46','2,000');say('ref46','x');await assert.rejects(handle15('deskX46Save',r.uid),/already uses this balance/);
 // Support for the reconciliation, then agreed once the ledger is revalued
 await handle15('deskX46Support',r.uid);assert.equal(t.source,84120);assert(t.proof.includes('EUR 1,000.00 at 0.8412 (Central bank) · Statement 12'));t.gl=84120;assert.equal(value46(r).move,0);assert.equal(unexplained(t),0);
 const a=monthSeal(db,p),w=structuredClone(db);w.rates46[p].EUR.r++;assert.notEqual(monthSeal(w,p),a,'rates are locked with the month');
 persist();action('next');assert.equal(last46().length,1);await handle15('deskX46Repeat');assert.equal(list46()[0].v,null);assert.equal(last46().length,0);assert(body46().includes('January 2027 rate for EUR'));
 console.log('Currency: conversion, rates, revaluation, journal, support, lock and bring-forward passed.')
}
vm.runInContext('('+checkCurrency.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
