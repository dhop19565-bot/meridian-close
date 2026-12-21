// Month lock and close performance. Run: node test-month-lock.cjs build/Meridian_Close_V35.html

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
async function checkLock(){
 const p=db.period,m=month(),lead=db.lead;db.actor=lead;const x39=()=>body39();
 assert(x39().includes('tasks are not approved'));await assert.rejects(handle15('deskX39Lock'),/not approved/);
 // Performance is read from the activity log
 const t=m.tasks[0];Object.assign(t,{phase:3,due:'2027-01-05',bd:3});m.history=m.history.filter(h=>h.id!==t.id);
 const log=(who,msg,at)=>note(m,t,who,msg,at);
 log(t.owner,'Submitted for review','2027-01-04T09:00:00Z');log(t.reviewer,'Changes requested · x','2027-01-04T10:00:00Z');log(t.owner,'Submitted for review','2027-01-05T09:00:00Z');log(t.reviewer,'Approved','2027-01-06T15:00:00Z');
 const r=task39(m,t);assert.equal(r.done,'2027-01-06');assert.equal(r.wait,30);assert.equal(r.returned,1);assert.equal(r.reopened,0);
 assert.equal(bdOf39('2026-12','2026-12-31'),0);assert.equal(bdOf39('2026-12','2027-01-04'),1);assert.equal(bdOf39('2026-12','2027-01-02'),1);
 for(const k of m.tasks)if(k!==t){k.phase=3;m.history=m.history.filter(h=>h.id!==k.id);note(m,k,k.reviewer,'Approved',k.due+'T12:00:00Z')}
 const s=stats39(db,p);assert.equal(s.done,m.tasks.length);assert.equal(s.finished,Math.max(3,...m.tasks.map(k=>k.bd)));assert.equal(s.onTime,(m.tasks.length-1)/m.tasks.length);
 assert(x39().includes('What held up')&&x39().includes('Everything is approved'));
 db.journals36=[{uid:'j',p,status:'draft'}];assert(lockProblems(db,p)[0].includes('journal'));db.journals36=[];
 db.actor=(lead+1)%team.length;await assert.rejects(handle15('deskX39Lock'),/close lead/);assert(!x39().includes('X39Lock'));
 db.actor=lead;await handle15('deskX39Lock');assert(locked(db,p));assert(x39().includes('is locked'));
 // Every route that saves is refused and undone
 let k=findTask(month(),t.id);db.actor=k.owner;assert.throws(()=>{invalidate(month(),k,'x');persist()},/is locked, so nothing was changed/);
 assert.equal(findTask(month(),t.id).phase,3);assert(locked(db,p));
 assert.throws(()=>{(db.adjust16??=[]).push({uid:'a',p,status:'submitted'});persist()},/is locked/);assert(!db.adjust16?.some(a=>a.uid==='a'));
 assert.throws(()=>{db.gl10={data:{['0/'+p]:{id:'g',rows:[]}},notes:{}};persist()},/is locked/);
 // Rules do not write to it, and new expenses for it are refused
 assert.equal(sweep4(db,p).length,0);assert.throws(()=>acceptExpense(db,{period:p,entity:0,id:'n',data:{},item:{}}),/locked/);
 // The next month still works, and must be locked after this one
 action('next');const q=db.period;assert.notEqual(q,p);assert(!locked(db,q));persist();
 for(const y of month().tasks)y.phase=3;db.actor=db.lead;await handle15('deskX39Lock');db.period=p;
 await assert.rejects((async()=>{$('#reason39').value='Late invoice';await handle15('deskX39Unlock')})(),/Unlock 2027-01 first/);
 db.period=q;await handle15('deskX39Unlock');db.period=p;$('#reason39').value=' ';await assert.rejects(handle15('deskX39Unlock'),/Give a reason/);
 $('#reason39').value='Late invoice';await handle15('deskX39Unlock');assert(!locked(db,p));assert(lockProblems(db,q)[0].includes('needs to be locked first'));
 assert(x39().includes('Late invoice'));k=findTask(month(),t.id);db.actor=k.owner;invalidate(month(),k,'late invoice');persist();assert.equal(findTask(month(),t.id).phase,1);
 console.log('Month lock: readiness, undo, rules, order, unlock reason and performance figures passed.')
}
const {reviewChanges}=require('./worker.cjs');
function checkServer(){
 const w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);const P=w.period,at='2027-01-10T10:00:00Z',lead=w.lead,L=w.people[lead],other=(lead+1)%w.people.length,O=w.people[other];
 const step=(from,who,edit)=>{const next=structuredClone(from);edit(next,next.months[P]);return [next,reviewChanges(from,next,who).violations.map(v=>v.rule)]};
 const ok=(from,who,edit)=>{const [next,v]=step(from,who,edit);assert.deepEqual(v,[]);return next},no=(from,who,edit,rule)=>assert(step(from,who,edit)[1].includes(rule),rule);
 const lock=by=>(_,m)=>{m.lock38={by,at};(m.lockLog38??=[]).push({action:'Locked',by,at,reason:''})},open=(by,reason='Late invoice')=>(_,m)=>{m.lock38=null;m.lockLog38.push({action:'Unlocked',by,at,reason})};
 no(w,L,lock(lead),'not-ready');for(const t of w.months[P].tasks)t.phase=3;
 no(w,O,lock(other),'not-lead');no(w,O,lock(lead),'not-lead');no(w,L,(_,m)=>{m.lock38={by:lead,at}},'history-changed');no(w,null,lock(lead),'no-identity');
 no(w,O,x=>{x.lead=other},'not-lead');ok(w,L,x=>{x.lead=other});
 const a=ok(w,L,lock(lead));ok(a,O,()=>{});ok(a,O,x=>{x.period=P;x.remind=3});
 no(a,L,(_,m)=>{m.history.push({id:0,who:lead,msg:'x',at})},'locked');no(a,L,x=>{(x.adjust16??=[]).push({uid:'z',p:P,status:'draft'})},'locked');no(a,L,x=>{x.bank31=[{e:0,p:P}]},'locked');no(a,L,x=>{x.gl10={data:{['0/'+P]:{id:'x'}},notes:{}}},'locked');
 no(a,L,x=>{delete x.months[P]},'locked');no(a,L,(_,m)=>{m.lock38=null},'history-changed');no(a,O,open(other),'not-lead');no(a,L,open(lead,' '),'history-changed');no(a,L,(_,m)=>{m.lockLog38=[]},'history-changed');
 const b=ok(a,L,open(lead));assert(reviewChanges(a,b,L).approvals.some(r=>r.action==='month unlocked'&&r.reason==='Late invoice'));
 ok(b,L,(_,m)=>{m.history.push({id:0,who:lead,msg:'x',at})});
 console.log('Month lock on the server: only the lead, in order, recorded, and nothing inside changes passed.')
}
(async()=>{await vm.runInContext('('+checkLock.toString()+')()',ctx);checkServer()})().catch(e=>{console.error(e);process.exitCode=1})
