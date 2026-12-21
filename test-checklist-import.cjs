// Checklist import and bulk edits. Run: node test-checklist-import.cjs build/Meridian_Close_V35.html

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
async function checkImport(){
 const p=db.period,rows=(...r)=>[['Company','Task Name','Owner','Reviewer','Due','GL account','Depends on','Description'],...r],plan=(...r)=>plan40(db,p,rows(...r),0);
 const [A,B]=entities,[P,Q,R]=team;
 // Due dates in each accepted form
 for(const [v,n] of [['BD+3',3],['wd 3',3],['3',3],['-2',-2],['BD0',0],['2027-01-05',2],['05/01/2027',2],['46392',2]])assert.equal(due40(v,p),n,v);
 for(const v of ['','soon','BD+40','2027-01-02','31/02/2027'])assert.throws(()=>due40(v,p),/due/,v);
 // The current checklist downloads and comes back unchanged
 const back=plan40(db,p,export40(),0);assert.deepEqual([back.errors.length,back.added,back.changed],[0,0,0]);assert.equal(back.unchanged+back.kept.length,month().tasks.length);
 // Every problem is listed with its row, and nothing changes
 const before=JSON.stringify(month());
 const bad=plan(['Nowhere','x',P,Q,'1','','',''],[A,'y',P,P,'1','','',''],[A,'z','Someone',Q,'1','','',''],[A,'Twice',P,Q,'1','','',''],[A,'twice ',P,Q,'1','','',''],[A,'w',P,Q,'1','012','',''],[A,'v',P,Q,'1','','No such task',''],[A,'l1',P,Q,'1','','l2',''],[A,'l2',P,Q,'1','','l1','']);
 for(const re of [/Row 2: company "Nowhere"/,/Row 3: .*different people/,/Row 4: preparer "Someone"/,/Row 6: .*twice/,/Row 7: account/,/Row 8: depends on "No such task"/,/Row \d+: .*circular/])assert(bad.errors.some(e=>re.test(e)),re+' '+bad.errors.join(' / '));
 assert.equal(JSON.stringify(month()),before);
 assert.throws(()=>read40([['Task','Due'],['a','1']],p),/Add the columns Company, Preparer, Reviewer/);
 // New rows for every company, dependencies across companies, and one update
 const open=month().tasks.find(t=>t.phase<2&&t.code&&!t.pp),n=month().tasks.length;
 panel.innerHTML='';open40();preview40(rows(['All','Check <VAT>',P,Q,'BD+4','','','Agree to return'],[A,'Group review',Q,R,'BD+5','','Check <VAT>; '+B+': Check <VAT>',''],[entities[open.entity],open.name,team[open.owner],team[open.reviewer],'BD+6',open.code,'','']),'list.csv');
 assert($('#preview40').innerHTML.includes(entities.length+1+' new, 1 updated'));
 await handle15('deskX40Apply');assert.equal(month().tasks.length,n+entities.length+1);
 const g=month().tasks.find(t=>t.name==='Group review');assert.equal(g.deps.length,2);assert.equal(findTask(month(),open.id).bd,6);assert.equal(findTask(month(),open.id).gl,open.gl,'balances stay');
 const next=roll(month(),'2027-01').tasks.find(t=>t.name==='Group review');assert.equal(next.due,deadline('2027-01',5));
 // A changed checklist makes the preview stale
 open40();preview40(rows([A,'Another',P,Q,'1','','','']),'l.csv');note(month(),null,0,'x');await assert.rejects(handle15('deskX40Apply'),/Choose the file again/);
 // Bulk edit
 const mine=month().tasks.filter(t=>t.name==='Check <VAT>').map(t=>t.id);
 applyBulk40(db,p,mine,0,{owner:3,reviewer:null,shift:-2});assert(mine.every(id=>findTask(month(),id).owner===3&&findTask(month(),id).bd===2));
 const was=JSON.stringify(month());assert.throws(()=>applyBulk40(db,p,mine,0,{owner:1,reviewer:null,shift:0}),/same preparer/);assert.equal(JSON.stringify(month()),was,'all or nothing');
 assert.throws(()=>remove40(db,p,[mine[0]],0),/another task waits/);assert.throws(()=>remove40(db,p,[month().tasks.find(t=>t.phase===3).id],0),/started/);
 remove40(db,p,[g.id,...mine],0);assert.equal(month().tasks.length,n);const last=Math.max(...month().history.map(h=>h.id));
 const fresh=plan([A,'Brand new',P,Q,'1','','','']);assert(fresh.month.tasks.at(-1).id>last,'IDs are not reused');
 bulk40();assert(panel.innerHTML.includes('Apply changes'));
 console.log('Checklist import: dates, round trip, row errors, all companies, dependencies, bulk edit and removal passed.')
}
vm.runInContext('('+checkImport.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
