// D365 export through the GL import screen. Run against a built app: node test-d365-ui.cjs build/Meridian_Close_V35.html

'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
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
ctx.GL=fs.readFileSync(path.join(__dirname,'fixtures','d365','gl-entries.csv'),'utf8');
ctx.fileOf=(name,text)=>({name,size:text.length,text:async()=>text});
// The GL import screen recognises a D365 export, validates it with the d365-file adapter and stages it via ledger10.
async function checkD365ui(){
 action('nav:13');import10();
 const lines=GL.split('\r\n');
 // Rejected: one line removed, so a voucher no longer balances. Nothing staged, errors listed with rows.
 const broken=[...lines];broken.splice(5,1);
 await file10(fileOf('broken.csv',broken.join('\r\n')));
 let h=$('#panel').innerHTML;
 assert(h.includes('Dynamics 365 export rejected'),h.slice(0,300));
 assert(/Row \d+ · Voucher · Voucher LK-ARIN\d+ in LKUK does not balance/.test(h));
 assert.equal(stageGL10,null);
 // Hostile text in a rejected file is escaped
 await file10(fileOf('<b>x</b>.csv','DataArea,AccountingDate,Voucher,LedgerAccount,AccountingCurrencyAmount,IsCredit\n<img>,bad,V,1,1,No'));
 h=$('#panel').innerHTML;assert(h.includes('&lt;b&gt;x&lt;/b&gt;.csv')&&!h.includes('<img>'));
 // Accepted: recognised, validated, then the normal mapping and preview steps
 await file10(fileOf('gl-entries.csv',GL));
 h=$('#panel').innerHTML;
 assert(h.includes('Dynamics 365 GL export recognised. 431 lines passed validation'),h.slice(0,400));
 assert(h.includes('Match company codes'));
 for(const i of [0,1])$('#glCompany'+i).value=String(i);
 preview10();
 assert.equal(stageGL10.groups.length,6);
 assert.equal(stageGL10.groups.reduce((n,g)=>n+g.rows.length,0),431);
 assert(stageGL10.groups.every(g=>g.net===0));
 // Non-D365 CSVs still go through the generic mapper untouched
 await file10(fileOf('plain.csv','Date,Account,Voucher,Amount\n01/12/2026,1000,V1,5.00'));
 assert(!$('#panel').innerHTML.includes('Dynamics 365'));
 console.log('D365 GL import screen: recognition, rejection with row-level errors, escaping and staging passed.')
}
vm.runInContext('('+(checkD365ui).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
