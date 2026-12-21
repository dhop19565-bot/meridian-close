// Rec ledger balances from the imported GL. Run: node test-rec-sync.cjs build/Meridian_Close_V35.html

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
// Reconciliation ledger balances from the imported GL (opening plus movement), with sign-off reopened when a signed balance changes.
async function checkSync(){
 sample10();$('#glConfirm').checked=true;confirm10();handle11('glTab','4');
 let rows=tie12(data11);const bank=rows.find(r=>r.a==='1000'),t=bank.task;
 assert.equal(bank.closing,18425000);
 // Nothing to update when every matched rec already agrees
 const before=sync12().length;
 // A rec whose ledger balance was keyed wrongly, and already approved
 Object.assign(t,{gl:18425100,phase:3});
 select11();rows=tie12(data11);
 assert.equal(rows.find(r=>r.a==='1000').status,'Difference');
 const list=sync12();assert.equal(list.length,before+1);assert(list.some(r=>r.a==='1000'));
 assert(checksTable12().includes('Update '+list.length+' ledger balances'));
 syncPreview12();
 assert(panel.innerHTML.includes('£184,251.00 → £184,250.00')&&panel.innerHTML.includes('reopens sign-off'),panel.innerHTML.slice(0,800));
 assert(panel.innerHTML.includes('will reopen'));
 syncApply12();
 assert.equal(t.gl,18425000);assert(t.phase<2,'approved rec reopened');
 assert.equal(t.glSync12.opening,bank.origin);assert.equal(t.glSync12.by,db.actor);
 assert(month().history.some(h=>/Ledger balances updated from GL/.test(h.msg)));
 select11();
 assert.equal(sync12().length,0);assert.equal(tie12(data11).find(r=>r.a==='1000').status,'From GL');
 assert(checksTable12().includes('filled from GL'));
 assert.throws(()=>syncApply12(),/Nothing to update/);
 // Rolling forward drops the marker; a trial balance import restores an independent check
 assert.equal(roll(month(),'2027-01').tasks.find(x=>String(x.code)==='1000'&&x.entity===t.entity).glSync12,undefined);
 saveEvidence(month(),t,0,18425100,t.source,t.proof,true);assert.equal(t.glSync12,undefined);
 // A preview that no longer matches is refused
 select11();syncPreview12();t.gl=18425200;assert.throws(()=>syncApply12(),/changed since the preview/);
 select11();syncPreview12();syncApply12();select11();
 // Year-on-year flux must not move the opening balance to last year
 // (openings come from November's ledger here, not from the export)
 for(const g of Object.values(db.gl10.data))for(const r of g.rows)delete r.opening;
 const nov=db.months['2026-11']??=structuredClone(month());
 nov.tasks.find(x=>String(x.code)==='1000'&&x.entity===t.entity).gl=15925000;select11();
 const rolled=tie12(data11).find(r=>r.a==='1000'&&r.e===t.entity);
 assert.equal(rolled.origin,'Prior ledger');assert.equal(rolled.closing,18425000);
 const opening=tie12(data11).map(r=>[r.a,r.e,r.opening,r.closing]);
 db.gl10.fluxBasis='year';select11();assert.equal(data11.prev,'2025-12');
 const key=l=>JSON.stringify(l.sort());assert.equal(key(tie12(data11).map(r=>[r.a,r.e,r.opening,r.closing])),key(opening));
 db.gl10.fluxBasis='month';select11();
 // Only the current close period can be changed
 const p=db.period;db.period='2027-01';assert.equal(sync12(data11).length,0);db.period=p;
 console.log('Rec balances from GL: preview, apply, approved rec reopened, provenance recorded, not counted as TB-agreed, stale preview refused, year-on-year opening and period lock passed.')
}
vm.runInContext('('+(checkSync).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
