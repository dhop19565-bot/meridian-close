// Review notes: threads on close tasks that stop approval. Run: node test-review-notes.cjs build/Meridian_Close_V35.html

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
async function checkNotes(){
 const m=month(),t=m.tasks.find(t=>t.phase===2);db.actor=t.reviewer;const say=(id,v)=>{$('#'+id).value=v};
 task(t.id);say('point38',' ');await assert.rejects(handle15('deskX38Raise',String(t.id)),/Write the note/);
 say('to38',String(t.reviewer));say('point38','x');await assert.rejects(handle15('deskX38Raise',String(t.id)),/who needs to answer/);
 say('to38',String(t.owner));say('point38','Why is <April> missing?');await handle15('deskX38Raise',String(t.id));
 const p=t.points38[0],x=t.id+'|'+p.uid;assert.equal(openPoints(t).length,1);assert(panel.innerHTML.includes('&lt;April&gt;'));
 assert.throws(()=>act(m,t,t.reviewer,'approve'),/open review notes/);assert.equal(t.phase,2);assert(tip7(t).includes('1 open review note'));
 db.actor=t.owner;view16=modules16.findIndex(r=>r.id==='X38')+1;assert.equal(forMe38().length,1);assert(body38().includes('Waiting for me 1'));
 await assert.rejects(handle15('deskX38Close',x),/raised this note/);
 say('reply38'+p.uid,'Added to the workpaper');await handle15('deskX38Reply',x);assert.equal(forMe38().length,0);
 db.actor=t.reviewer;assert.equal(forMe38().length,1);await handle15('deskX38Close',x);assert.equal(openPoints(t).length,0);
 await assert.rejects(handle15('deskX38Close',x),/already cleared/);
 act(m,t,t.reviewer,'approve');assert.equal(t.phase,3);assert.throws(()=>raisePoint(m,t,t.reviewer,t.owner,'late'),/reopen/);
 assert.equal(decodeBook(encodeBook(book)).spaces[0].months[db.period].tasks.find(k=>k.id===t.id).points38.length,1,'kept in storage');
 assert.equal(roll(m,'2027-01').tasks.find(k=>k.id===t.id).points38,undefined);
 console.log('Review notes: raise, reply, clear, approval blocked, storage and roll-forward passed.')
}
const {reviewChanges}=require('./worker.cjs');
function checkServer(){
 const w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);const P=w.period,find=x=>x.months[P].tasks.find(t=>t.phase===2),t0=find(w),id=t0.id,at='2026-12-21T10:00:00Z';
 const rev=w.people[t0.reviewer],own=w.people[t0.owner],n={uid:'n1',text:'Why?',by:t0.reviewer,to:t0.owner,at,replies:[],closed:null};
 const step=(from,who,edit)=>{const next=structuredClone(from);edit(next.months[P].tasks.find(t=>t.id===id));return [next,reviewChanges(from,next,who).violations.map(v=>v.rule)]};
 const ok=(from,who,edit)=>{const [next,v]=step(from,who,edit);assert.deepEqual(v,[]);return next},no=(from,who,edit,rule)=>assert(step(from,who,edit)[1].includes(rule),rule);
 no(w,own,t=>t.points38=[n],'not-author');
 const a=ok(w,rev,t=>t.points38=[n]);
 no(a,rev,t=>t.phase=3,'open-notes');no(a,own,t=>t.points38=[],'history-changed');no(a,rev,t=>t.points38[0].text='Edited','history-changed');
 no(a,own,t=>t.points38[0].closed={by:t0.owner,at},'not-reviewer');no(a,own,t=>t.points38[0].closed={by:t0.reviewer,at},'not-reviewer');
 no(a,own,t=>t.points38[0].replies.push({by:t0.reviewer,at,text:'Fine'}),'not-author');
 const b=ok(a,own,t=>t.points38[0].replies.push({by:t0.owner,at,text:'Fixed'}));
 no(b,rev,t=>t.points38[0].replies[0].text='x','history-changed');
 const c=ok(b,rev,t=>{t.points38[0].closed={by:t0.reviewer,at};t.phase=3});
 no(c,own,t=>t.points38.push({...n,uid:'n2',by:t0.owner}),'edited-after-approval');
 console.log('Review notes on the server: authorship, clearing, history and approval rules passed.')
}
(async()=>{await vm.runInContext('('+checkNotes.toString()+')()',ctx);checkServer()})().catch(e=>{console.error(e);process.exitCode=1})
