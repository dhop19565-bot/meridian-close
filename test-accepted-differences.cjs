// Small differences the close lead accepts. Run: node test-accepted-differences.cjs build/Meridian_Close_V35.html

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
async function checkLimit(){
 const m=month(),t=m.tasks.find(t=>t.code&&!t.pp&&t.phase<2);for(const id of t.deps)findTask(m,id).phase=3;Object.assign(t,{gl:10000,source:9750,proof:'Statement',phase:1,hold:false,auto:true,items26:[]});
 const say=v=>{$('#limit45').value=v};db.actor=(db.lead+1)%team.length;say('2.00');await assert.rejects(handle15('deskX39Limit'),/Only the close lead/);assert(!limitBox45().includes('Apply limit'));
 db.actor=db.lead;await handle15('deskX39Limit');assert.equal(t.limit45,200);assert.equal(unexplained(t),250,'over the limit');assert.equal(t.phase,1);assert.throws(()=>act(m,t,t.owner,'submit'),/must agree/);
 say('2.50');await handle15('deskX39Limit');assert.equal(unexplained(t),0);assert.equal(residual(t),250);assert.equal(t.phase,2,'goes to review by itself');assert(m.history.some(h=>h.id===t.id&&h.msg.includes('£2.50 difference accepted, within the £2.50 limit')));
 assert(limitBox45().includes('£2.50 in total'));db.actor=t.reviewer;task(t.id);assert(panel.innerHTML.includes('Accepted, within the £2.50 limit'));
 act(m,t,t.reviewer,'approve');assert.equal(t.phase,3);assert(m.history[0].msg.startsWith('Approved')||m.history.some(h=>h.msg.startsWith('Approved · £2.50')));
 assert.equal(autos43.agrees.run({t}),false,'the controls test uses the true figure');
 // With open items, only what they leave over is accepted
 Object.assign(t,{phase:1,source:9000,items26:[{date:'2026-12-01',reason:'x',v:900,by:0}]});assert.equal(residual(t),100);assert(explained(t));assert(itemNote(t).includes('£9.00 difference explained')&&itemNote(t).includes('£1.00 difference accepted'));
 assert.equal(roll(m,'2027-01').tasks.find(k=>k.id===t.id).limit45,250);assert.equal(setLimit45(db,db.period,m.tasks.map(t=>t.id),0,db.lead)>0,true);assert.equal(unexplained(t),100);
 console.log('Accepted differences: limit, automatic review, disclosure, open items and roll-forward passed.')
}
const {reviewChanges}=require('./worker.cjs');
function checkServer(){
 const w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);const P=w.period,t0=w.months[P].tasks.find(t=>t.code&&t.phase<2&&!t.pp);Object.assign(t0,{gl:10000,source:9990,proof:'x',auto:true,phase:1,hold:false});
 const L=w.people[w.lead],O=w.people[t0.owner],step=(from,who,edit)=>{const n=structuredClone(from);edit(n.months[P].tasks.find(t=>t.id===t0.id),n);return [n,reviewChanges(from,n,who).violations.map(v=>v.rule)]},no=(f,who,e,rule)=>{const v=step(f,who,e)[1];assert(v.includes(rule),rule+' got '+v)};
 no(w,O,t=>{t.limit45=10},'not-lead');no(w,O,t=>{t.phase=2},'unexplained-difference');
 const [a,v]=step(w,L,t=>{t.limit45=10;t.phase=2});assert.deepEqual(v,[],'the lead sets it and the match goes to review');no(a,L,t=>{t.limit45=20},'edited-in-review');
 const next=structuredClone(a);next.months['2027-01']={tasks:[{...t0,limit45:10,phase:0,gl:null,source:null,proof:''}],history:[]};assert.deepEqual(reviewChanges(a,next,O).violations,[]);next.months['2027-01'].tasks[0].limit45=99;assert(reviewChanges(a,next,O).violations.some(v=>v.rule==='not-lead'));
 console.log('Accepted differences on the server: only the lead, and not during review passed.')
}
(async()=>{await vm.runInContext('('+checkLimit.toString()+')()',ctx);checkServer()})().catch(e=>{console.error(e);process.exitCode=1})
