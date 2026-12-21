// Reconciliations signed off with explained differences. Run: node test-rec-items.cjs build/Meridian_Close_V35.html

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
function checkItems(){
 const t=month().tasks.find(t=>t.code===1000&&t.entity===0),m=month();
 Object.assign(t,{gl:18425000,source:18500000,proof:'Fictional bank statement',phase:1,hold:false,auto:true,items26:[]});
 for(const id of t.deps)findTask(m,id).phase=3;
 // A bare difference cannot be submitted and says so
 assert.equal(taskStatus(m,t),5);assert.throws(()=>act(m,t,t.owner,'submit'),/open items must explain/);
 db.actor=t.owner;
 const add=(v,reason)=>{$('#date26').value=db.period+'-30';$('#amount26').value=v;$('#reason26').value=reason;handle26('Add',String(t.id))};
 // Half explained is not enough
 add('-500.00','Payment <REF-1> not yet cleared');
 assert.equal(unexplained(t),-25000);assert.throws(()=>act(m,t,t.owner,'submit'),/open items must explain/);
 task(t.id);assert(panel.innerHTML.includes('-£250.00'));
 // Fully explained: never submitted automatically, but the preparer can submit
 add('-250.00','Payment REF-2 not yet cleared');
 assert.equal(unexplained(t),0);assert(explained(t));automate(m);assert.equal(t.phase,1);
 assert.equal(taskStatus(m,t),1);assert.equal(status9(t),5);assert(workView9().includes('Explained'));
 task(t.id);$('#gl').value=amount(t.gl);$('#source').value=amount(t.source);$('#proof').value=t.proof;
 action('submit');assert.equal(t.phase,2);
 assert(m.history.some(h=>h.id===t.id&&/-£750.00 difference explained by 2 open items/.test(h.msg)));
 // The reviewer sees each item, escaped, and cannot change them
 db.actor=t.reviewer;task(t.id);
 assert(panel.innerHTML.includes('Payment &lt;REF-1&gt; not yet cleared')&&panel.innerHTML.includes('explain the whole difference'));
 assert.throws(()=>add('1.00','Reviewer edit'),/preparer/);
 action('approve');assert.equal(t.phase,3);assert.equal(taskStatus(m,t),3);
 // A changed ledger balance reopens it, unexplained again
 saveEvidence(m,t,0,18425100,t.source,t.proof,true);assert.equal(t.phase,1);assert.equal(unexplained(t),100);
 // Open items carry forward; cleared ones do not
 Object.assign(t.items26[0],{closed:'2026-12-31T00:00:00Z',resolution:'Cleared'});
 const next=roll(m,'2027-01').tasks.find(x=>x.id===t.id);assert.equal(next.items26.length,1);assert.equal(next.items26[0].v,-25000);
 // Offsetting balances with an open item left over are not agreed either
 Object.assign(t,{gl:100,source:100});assert.equal(unexplained(t),25000);assert.throws(()=>act(m,t,t.owner,'submit'),/open items must explain/);
 console.log('Explained differences: partial refused, full explanation submitted and approved, reviewer view, reopening, carry-forward and leftover items passed.')
}
try{vm.runInContext('('+checkItems.toString()+')()',ctx)}catch(e){console.error(e);process.exitCode=1}
