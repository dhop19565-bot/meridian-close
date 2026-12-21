// Two reviewers on journals and suggested adjustments. Run: node test-second-journals.cjs build/Meridian_Close_V35.html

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
async function checkJournals(){
 const act2=(a,x)=>handle15('desk'+a,x),r0={uid:'aaaaaaaa-1111-4111-8111-111111111111',e:0,p:db.period,date:lastDate(db.period),name:'Rent accrual',lines:[{a:'7100',v:500000,text:''},{a:'2100',v:-500000,text:''}],reverse:false,repeat:false,basis:'Lease',files:[],owner:0,reviewer:1,reviewer2:2,status:'submitted',history:[]};
 db.actor=1;(db.journals36=[]).push(r0);const r=db.journals36[0];$('#reply36').value='';
 assert.equal(work35().find(w=>w.action.endsWith(r.uid)).owner,1);await act2('X36Open',r.uid);assert(panel.innerHTML.includes('Pass to '+team[2]));
 await act2('X36Approve',r.uid);assert.equal(r.status,'submitted');assert.equal(r.first44.by,1);assert.equal(work35().find(w=>w.action.endsWith(r.uid)).owner,2);await assert.rejects(act2('X36Approve',r.uid),/independent reviewer/);
 await act2('X36Switch',r.uid);assert.equal(db.actor,2);assert(panel.innerHTML.includes('First review by '+team[1]));$('#reply36').value='Wrong month';await act2('X36Return',r.uid);assert.equal(r.first44,null);
 // The amount rule belongs to the close lead
 db.actor=db.lead===0?1:0;assert.throws(()=>setSecond47(db,100000,db.actor),/close lead/);db.actor=db.lead;$('#second47').value='1000';await act2('X39Second');assert.equal(db.secondFrom47,100000);
 assert.throws(()=>read47('none47',0,1,100000),/need a second reviewer/);assert.equal(read47('none47',0,1,99999),null);$('#two47').value='1';assert.throws(()=>read47('two47',0,1,1),/third person/);$('#two47').value='3';assert.equal(read47('two47',0,1,1),3);
 r.reviewer2=null;r.status='submitted';db.actor=1;await assert.rejects(act2('X36Approve',r.uid),/needs a second reviewer/);
 r.reviewer2=2;await act2('X36Approve',r.uid);db.actor=2;await act2('X36Approve',r.uid);assert.equal(r.status,'approved');assert(export36([r])[0].includes(team[1]+', then '+team[2]));
 // Suggested adjustments follow the same order
 const a={uid:'x',id:'x',e:0,p:db.period,src:rev16(db,0,db.period),kind:'Accrual',vendor:'Harbour Power',expense:'7200',credit:'2100',value:250000,values:[250000,250000,250000],history:[],owner:0,reviewer:1,reviewer2:2,note:'Usual cost',status:'submitted'};db.adjust16=[a];
 db.actor=2;assert.throws(()=>decide17(a,true,''),/independent reviewer/);db.actor=1;decide17(a,true,'');assert.equal(a.status,'submitted');db.actor=2;decide17(a,true,'Agreed');assert.equal(a.status,'approved');
 $('#second47').value='0';db.actor=db.lead;await act2('X39Second');assert.equal(db.secondFrom47,undefined);
 console.log('Journal second reviewer: order, returning, amount rule, exports and adjustments passed.')
}
const {reviewChanges}=require('./worker.cjs');
function checkServer(){
 const w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);w.lead=0;const [A,B,C]=w.people,at='2026-12-21T10:00:00Z',first={by:1,at};
 const mk=x=>({uid:'j',e:0,p:w.period,name:'Rent',lines:[{a:'1',v:5000},{a:'2',v:-5000}],owner:0,reviewer:1,reviewer2:2,status:'submitted',history:[],...x});
 const step=(from,who,edit)=>{const n=structuredClone(from);edit(n.journals36?.[0],n);const v=reviewChanges(from,n,who);return [n,v.violations.map(x=>x.rule),v.approvals]};
 const ok=(from,who,edit)=>{const [n,v]=step(from,who,edit);assert.deepEqual(v,[]);return n},no=(from,who,edit,rule)=>{const v=step(from,who,edit)[1];assert(v.includes(rule),rule+' got '+v)};
 no(w,A,(_,n)=>{n.journals36=[mk({reviewer2:0})]},'self-approval');no(w,A,(_,n)=>{n.journals36=[mk({first44:first})]},'skipped-review');
 const s=ok(w,A,(_,n)=>{n.journals36=[mk()]});
 no(s,B,r=>{r.status='approved'},'first-review-missing');no(s,B,r=>{r.first44=first;r.status='approved'},'skipped-review');no(s,C,r=>{r.first44={by:2,at}},'not-reviewer');no(s,C,r=>{r.first44=first},'not-reviewer');no(s,B,r=>{r.first44=first;r.name='x'},'skipped-review');no(s,B,r=>{r.reviewer2=null;r.status='approved'},'edited-on-approval');
 const f=ok(s,B,r=>{r.first44=first});assert.equal(step(s,B,r=>{r.first44=first})[2][0].action,'journal first review done');
 no(f,B,r=>{r.status='approved'},'not-reviewer');no(f,B,r=>{r.first44=null},'history-changed');no(f,C,r=>{r.name='x';r.status='approved'},'edited-on-approval');no(f,C,r=>{r.status='returned'},'history-changed');
 const back=ok(f,C,r=>{r.status='returned';r.first44=null});no(back,A,r=>{r.status='submitted';r.first44=first},'skipped-review');
 const d=ok(f,C,r=>{r.status='approved'});assert.equal(step(f,C,r=>{r.status='approved'})[2][0].reviewer,C);no(d,A,r=>{r.first44=null},'history-changed');ok(d,A,r=>{r.status='returned';r.first44=null});
 // The amount rule: set by the close lead, applied to new and waiting records
 no(w,B,(_,n)=>{n.secondFrom47=5000},'not-lead');const lim=ok(w,A,(_,n)=>{n.secondFrom47=5000});
 no(lim,A,(_,n)=>{n.journals36=[mk({reviewer2:null})]},'second-needed');ok(lim,A,(_,n)=>{n.journals36=[mk({reviewer2:null,lines:[{a:'1',v:4999},{a:'2',v:-4999}]})]});
 const old=ok(w,A,(_,n)=>{n.journals36=[mk({reviewer2:null})]});old.secondFrom47=5000;no(old,B,r=>{r.status='approved'},'second-needed');ok(old,B,r=>{r.status='returned'});
 console.log('Journal second reviewer on the server: order, identity, unchanged content and the amount rule passed.')
}
(async()=>{await vm.runInContext('('+checkJournals.toString()+')()',ctx);checkServer()})().catch(e=>{console.error(e);process.exitCode=1})
