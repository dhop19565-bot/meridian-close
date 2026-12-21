// Information requests. Run: node test-requests.cjs build/Meridian_Close_V35.html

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
async function checkRequests(){
 archiveFile=async f=>({id:id4(),name:f.name,size:f.size,sha256:'x'});
 const p=db.period,t=month().tasks.find(t=>t.phase<3),say=(id,v)=>{$('#'+id).value=v};db.actor=0;db.lead=0;
 await handle15('deskX42New',String(t.id));say('title42','Signed lease <Unit 4>');say('detail42','');say('company42',String(t.entity));say('to42','1');say('due42','BD+3');say('task42',String(t.id));$('#repeat42').checked=true;
 say('to42','0');await assert.rejects(handle15('deskX42Send'),/someone else/);say('to42','1');await handle15('deskX42Send');
 const r=requests42()[0];assert.equal(r.due,deadline(p,3));task(t.id);assert(panel.innerHTML.includes('Signed lease &lt;Unit 4&gt;')&&panel.innerHTML.includes('Waiting for answer'));
 assert(lockProblems(db,p).some(s=>s.includes('information request')));
 await assert.rejects(handle15('deskX42Accept',r.uid),/no answer/);open42(r);assert(!panel.innerHTML.includes('Send answer'));await assert.rejects(handle15('deskX42Answer',r.uid),/Only Maya/);
 db.actor=1;filter42=0;assert(body42().includes('For me 1'));open42(r);say('answer42','');$('#files42').files=[];await assert.rejects(handle15('deskX42Answer',r.uid),/Write an answer or attach/);
 panel.open=true;$('#files42').files=[new File(['pdf'],'lease.pdf')];await handle15('deskX42Answer',r.uid);assert.equal(r.status,'submitted');assert.equal(r.files[0].name,'lease.pdf');
 await assert.rejects(handle15('deskX42Accept',r.uid),/who asked/);
 db.actor=0;say('reply42','');await assert.rejects(handle15('deskX42Return',r.uid),/what is missing/);say('reply42','Page 3 is missing');await handle15('deskX42Return',r.uid);assert.equal(r.status,'returned');
 db.actor=1;open42(r);assert(panel.innerHTML.includes('Page 3 is missing'));$('#keep420').checked=true;$('#files42').files=[];say('answer42','Page 3 added');panel.open=true;await handle15('deskX42Answer',r.uid);assert.equal(r.files.length,1);
 db.actor=0;await handle15('deskX42Accept',r.uid);assert.equal(r.status,'approved');assert(!lockProblems(db,p).some(s=>s.includes('information')));
 // Lists: every problem by row, nothing added until all rows are right
 const head=['Request','Company','From','Due','Details'],bad=plan42([head,['Lease','Nowhere',team[1],'BD+1',''],['Lease',entities[0],team[0],'BD+1',''],['Lease',entities[0],team[1],'soon','']],p,0);
 assert.equal(bad.errors.length,3);assert.throws(()=>plan42([['A'],['b']],p,0),/Use the columns/);
 assert.equal(plan42([head,['Lease',entities[0],team[1],'2027-01-05','x']],p,0).out[0].bd,2);
 const own=new42(p,{e:0,title:'Drop',owner:1,reviewer:0,bd:1});db.requests42.push(own);await handle15('deskX42Cancel',own.uid);assert.equal(own.status,'cancelled');
 action('next');assert.equal(repeat42().length,1);await handle15('deskX42Repeat');assert.equal(requests42()[0].due,deadline(db.period,3));assert.equal(requests42()[0].files.length,0);assert.equal(repeat42().length,0);
 console.log('Requests: ask, answer, send back, accept, lists, monthly repeat and lock passed.')
}
const {reviewChanges}=require('./worker.cjs');
function checkServer(){
 const w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);const [A,B,C]=w.people,r0={uid:'r1',e:0,p:w.period,title:'Lease',detail:'',due:'2027-01-05',answer:'',files:[],owner:1,reviewer:0,status:'draft',history:[]};
 const step=(from,who,edit,info)=>{const next=structuredClone(from);edit(next);return [next,reviewChanges(from,next,who,info).violations.map(v=>v.rule)]};
 const ok=(from,who,edit,info)=>{const [n,v]=step(from,who,edit,info);assert.deepEqual(v,[]);return n},no=(from,who,edit,rule)=>assert(step(from,who,edit)[1].includes(rule),rule);
 const a=ok(w,A,x=>{x.requests42=[r0]}),answer=x=>Object.assign(x.requests42[0],{answer:'Here',status:'submitted'});
 no(a,C,answer,'not-preparer');no(a,B,x=>{answer(x);x.requests42[0].files=[{id:'f',name:'a.pdf',sha256:'1'}]},'file-missing');
 const s=ok(a,B,x=>{answer(x);x.requests42[0].files=[{id:'f',name:'a.pdf',sha256:'1'}]},()=>({workspace:w.studio.id,sha256:'1'}));
 no(s,B,x=>{x.requests42[0].status='approved'},'not-reviewer');no(s,B,x=>{x.requests42[0].answer='Changed'},'edited-in-review');no(s,A,x=>{Object.assign(x.requests42[0],{answer:'Changed',status:'approved'})},'edited-on-approval');
 const d=ok(s,A,x=>{x.requests42[0].status='approved'});no(d,A,x=>{x.requests42=[]},'deleted-after-approval');
 console.log('Requests on the server: who answers, who accepts, stored files and history passed.')
}
(async()=>{await vm.runInContext('('+checkRequests.toString()+')()',ctx);checkServer()})().catch(e=>{console.error(e);process.exitCode=1})
