// Two reviewers on a close task. Run: node test-second-reviewer.cjs build/Meridian_Close_V35.html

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
async function checkSecond(){
 const m=month(),t=m.tasks.find(t=>t.phase===2&&t.owner!==4&&t.reviewer!==4),fields=()=>{const {name,desc,entity,owner,reviewer,code,bd,due,prepMins,reviewMins,auto,deps}=t;return {name,desc,entity,owner,reviewer,code,bd,due,prepMins,reviewMins,auto,deps}};
 const [o,r]=[t.owner,t.reviewer],s=[0,1,2,3,4].find(i=>![o,r].includes(i));t.auto=false;for(const id of t.deps)findTask(m,id).phase=3;act(m,t,r,'return','Add a second reviewer');
 assert.throws(()=>configure(m,o,{...fields(),reviewer2:o},t.id),/different people/);assert.throws(()=>configure(m,o,{...fields(),reviewer2:r},t.id),/different people/);
 configure(m,o,{...fields(),reviewer2:s},t.id);assert.equal(configure(m,o,fields(),t.id).reviewer2,s,'kept when a form does not mention it');
 act(m,t,o,'submit');assert.equal(assignee(t),r);assert.throws(()=>act(m,t,s,'approve'),/assigned role/);
 db.actor=r;task(t.id);assert(panel.innerHTML.includes('Pass to '+team[s])&&panel.innerHTML.includes('Second reviewer'));
 action('approve');assert.equal(t.phase,2);assert.equal(t.first44.by,r);assert.equal(assignee(t),s);assert.equal(workload(m.tasks,s).reviews.includes(t),true);assert.throws(()=>act(m,t,r,'approve'),/assigned role/);
 // The second reviewer can send it back, which clears the first review
 act(m,t,s,'return','Check the cut-off');assert.equal(t.first44,null);act(m,t,o,'submit');act(m,t,r,'approve');
 // Changed evidence clears it too
 invalidate(m,t,'Evidence changed');assert.equal(t.first44,null);act(m,t,o,'submit');act(m,t,r,'approve');
 assert.throws(()=>reassign(m,t,s,r),/must differ/);db.actor=s;task(t.id);action('approve');assert.equal(t.phase,3);
 assert.equal(task39(m,t).done,day39(new Date().toISOString()));
 const next=roll(m,'2027-01').tasks.find(k=>k.id===t.id);assert.equal(next.reviewer2,s);assert.equal(next.first44,undefined);
 // Checklist round trip and import
 const p=db.period,back=plan40(db,p,export40(),0);assert.deepEqual([back.errors.length,back.added,back.changed],[0,0,0]);
 const add=(x)=>plan40(db,p,[['Company','Task','Preparer','Reviewer','Second reviewer','Due'],[entities[0],'New',team[0],team[1],x,'1']],0);assert.equal(add(team[2]).month.tasks.at(-1).reviewer2,2);assert(/third person/.test(add(team[0]).errors[0]));
 console.log('Second reviewer: order, returning, reopening, reassigning, roll-forward and import passed.')
}
const {reviewChanges}=require('./worker.cjs');
function checkServer(){
 const w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);const P=w.period,t0=w.months[P].tasks.find(t=>t.phase===2&&t.code),s=[0,1,2,3,4].find(i=>![t0.owner,t0.reviewer].includes(i));Object.assign(t0,{auto:false,reviewer2:s});
 const [O,R,S]=[t0.owner,t0.reviewer,s].map(i=>w.people[i]),at='2026-12-21T10:00:00Z',first={by:t0.reviewer,at};
 const step=(from,who,edit)=>{const next=structuredClone(from);edit(next.months[P].tasks.find(t=>t.id===t0.id));const r=reviewChanges(from,next,who);return [next,r.violations.map(v=>v.rule),r.approvals]};
 const ok=(from,who,edit)=>{const [n,v]=step(from,who,edit);assert.deepEqual(v,[]);return n},no=(from,who,edit,rule)=>{const v=step(from,who,edit)[1];assert(v.includes(rule),rule+' got '+v)};
 no(w,R,t=>{t.phase=3},'first-review-missing');no(w,S,t=>{t.phase=3},'first-review-missing');no(w,S,t=>{t.first44=first;t.phase=3},'first-review-missing');no(w,S,t=>{t.first44=first},'not-reviewer');no(w,O,t=>{t.first44=first},'not-reviewer');
 no(w,R,t=>{t.first44=first;t.gl+=1;t.source+=1},'skipped-review');no(w,R,t=>{t.reviewer2=null;t.phase=3},'reassigned-on-approval');
 const a=ok(w,R,t=>{t.first44=first});assert.equal(step(w,R,t=>{t.first44=first})[2][0].action,'first review done');
 no(a,R,t=>{t.phase=3},'not-reviewer');no(a,O,t=>{t.gl+=1},'edited-in-review');no(a,S,t=>{t.gl+=1;t.phase=3},'edited-in-review');no(a,S,t=>{t.source+=1;t.gl+=1},'reviewer-evidence');
 const d=ok(a,S,t=>{t.phase=3});no(d,O,t=>{t.first44=null},'edited-after-approval');ok(d,O,t=>{t.phase=1;t.first44=null});
 console.log('Second reviewer on the server: order, identity and unchanged figures passed.')
}
(async()=>{await vm.runInContext('('+checkSecond.toString()+')()',ctx);checkServer()})().catch(e=>{console.error(e);process.exitCode=1})
