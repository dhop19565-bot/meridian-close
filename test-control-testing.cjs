// Controls library, sampling, tests and issues. Run: node test-control-testing.cjs build/Meridian_Close_V35.html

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
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,File,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
async function checkControls(){
 archiveFile=async f=>({id:id4(),name:f.name,sha256:'x'});const say=(id,v)=>{$('#'+id).value=v},p=db.period;
 // Sampling: repeatable, no repeats, and spread over the list
 const pop=Array.from({length:200},(_,i)=>({key:'k'+i,label:'x'+i}));assert.deepEqual(sample43(pop,25,7),sample43(pop,25,7));assert.notDeepEqual(sample43(pop,25,7),sample43(pop,25,8));assert.equal(new Set(sample43(pop,200,9).map(x=>x.key)).size,200);
 const hits=Array(10).fill(0);for(let s=0;s<2000;s++)for(const x of sample43(pop.slice(0,10),3,s))hits[+x.key.slice(1)]++;assert(hits.every(n=>n>500&&n<700),hits.join());
 db.actor=0;db.lead=4;await handle15('deskX43Starter');assert.equal(controls43().length,5);await assert.rejects(handle15('deskX43Starter'),/already/);assert(body43().includes('FC-01'));
 const c=controls43()[0];control43(c);say('from43',p);say('to43',p);say('size43','');say('reviewer43','1');await handle15('deskX43Start',c.uid);
 const r=tests43()[0],recs=month().tasks.filter(t=>t.code).length;assert.equal(r.population.length,recs);assert.equal(r.size,Math.min(60,recs));
 // Meridian's own checks agree with the records
 for(const s of r.sample){const t=findTask(month(),+s.key.split('/')[2]);assert.equal(s.results[0].v,t.phase===3?'pass':'fail');assert.equal(s.results[3].v,unexplained(t)===0?'pass':'fail');assert.equal(s.results[5].v,'')}
 test43(r);r.sample.forEach((s,i)=>{say('r43-'+i+'-5','pass');say('n43-'+i,'')});say('end43','effective');say('sum43','Tested <all>');$('#files43').files=[];panel.open=true;
 await assert.rejects(handle15('deskX43Submit',r.uid),/note to each item/);r.sample.forEach((s,i)=>say('n43-'+i,'Still open'));await assert.rejects(handle15('deskX43Submit',r.uid),/cannot conclude effective/);
 say('end43','deficiency');$('#files43').files=[new File(['x'],'e.pdf')];await handle15('deskX43Submit',r.uid);assert.equal(r.status,'submitted');assert.equal(r.files.length,1);
 // Issues
 test43(r);say('issue43','Late reviews');say('fixer43','4');say('idue43','2027-01-31');await handle15('deskX43Raise',r.uid);const q=issues43()[0];await assert.rejects(handle15('deskX43Close',q.uid),/fix that has been sent/);
 db.actor=4;issue43(q);say('fix43','Weekly reminder');await handle15('deskX43Fixed',q.uid);await assert.rejects(handle15('deskX43Close',q.uid),/Only Darcy/);db.actor=0;await handle15('deskX43Close',q.uid);assert.equal(q.status,'approved');
 await assert.rejects(handle15('deskX43Approve',r.uid),/Only Maya/);db.actor=1;test43(r);assert(panel.innerHTML.includes('Tested &lt;all&gt;'));await handle15('deskX43Approve',r.uid);assert.equal(last43(c),r);assert(body43().includes('Open issues 0'));
 db.actor=4;control43(c);assert(panel.innerHTML.includes('someone else must test it'));await assert.rejects(handle15('deskX43Start',c.uid),/cannot test their own/);
 // A pasted list, and a new control
 db.actor=0;const it=controls43()[4];control43(it);say('from43',p);say('to43',p);say('list43','Q4 review\nQ4 review\n');say('size43','2');say('reviewer43','1');await handle15('deskX43Start',it.uid);assert.equal(tests43()[1].sample.length,2);
 form43();for(const k of Object.keys(autos43))$('#auto43'+k).checked=k==='locked';say('ref43','fc-01');say('name43','x');say('source43','recs');say('steps43','');await assert.rejects(handle15('deskX43Save',''),/already uses/);say('ref43','X-1');await assert.rejects(handle15('deskX43Save',''),/checks that fit/);say('steps43','Look');await handle15('deskX43Save','');assert.equal(controls43().at(-1).steps.length,1);
 const out=[];exportGrid=(n,rows)=>out.push(...rows);await handle15('deskX43CSV');assert(out.length>recs);
 return JSON.stringify({controls:controls43(),test:{...r,status:'submitted'}})
}
const {reviewChanges}=require('./worker.cjs');
function checkServer(raw){
 const {controls,test}=JSON.parse(raw),w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);w.controls43=controls;test.files=[];const [A,B,,,E]=w.people;
 const step=(from,who,edit)=>{const next=structuredClone(from);edit(next);return [next,reviewChanges(from,next,who).violations.map(v=>v.rule)]},ok=(f,who,e)=>{const [n,v]=step(f,who,e);assert.deepEqual(v,[]);return n},no=(f,who,e,rule)=>{const v=step(f,who,e)[1];assert(v.includes(rule),rule+' got '+v)};
 const add=(edit=()=>{})=>x=>{const t=structuredClone(test);t.status='draft';edit(t);x.tests43=[t]};
 // Only one item is the right draw of one, so of any two hand-picked samples at least one is refused.
 const picked=test.population.slice(0,2).map(p=>step(w,A,add(t=>{t.size=1;t.sample=[{...p,note:'',results:t.steps.map(()=>({v:'pass'}))}]}))[1]);assert(picked.some(v=>v.includes('sample-changed')),String(picked));
 no(w,E,add(t=>{t.owner=4}),'self-approval');no(w,A,add(t=>{t.controlOwner=2}),'self-approval');
 const a=ok(w,A,add()),send=t=>{t.status='submitted'};
 no(a,A,x=>{x.tests43[0].seed++},'sample-changed');no(a,A,x=>{x.tests43[0].conclusion='effective';send(x.tests43[0])},'conclusion');no(a,A,x=>{x.tests43[0].sample[0].results[5].v='';send(x.tests43[0])},'incomplete');no(a,B,x=>send(x.tests43[0]),'not-preparer');
 const s=ok(a,A,x=>send(x.tests43[0]));no(s,A,x=>{x.tests43[0].status='approved'},'not-reviewer');no(s,B,x=>{x.tests43[0].summary='Mine';x.tests43[0].status='approved'},'edited-on-approval');
 const d=ok(s,B,x=>{x.tests43[0].status='approved'});no(d,A,x=>{x.tests43=[]},'deleted-after-approval');
 console.log('Controls on the server: sample proof, independence, complete results and review passed.')
}
(async()=>{const raw=await vm.runInContext('('+checkControls.toString()+')()',ctx);console.log('Controls: sampling, automatic checks, testing, issues and library passed.');checkServer(raw)})().catch(e=>{console.error(e);process.exitCode=1})
