// Month-end organiser: order, blockers, chasing and impossible dates. Run: node test-organiser.cjs build/Meridian_Close_V35.html

const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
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
function checkOrganiser(){
 const p=db.period,at='2027-01-05',mk=(id,due,deps=[],more={})=>({id,name:'T'+id,prepMins:30,reviewMins:15,code:0,entity:0,owner:0,reviewer:1,bd:1,deps,desc:'',gl:null,source:null,proof:'',phase:0,auto:false,hold:false,due,...more});
 // 1 feeds 2 feeds 3. 4 stands alone and is due sooner than 1, but 3 needs 1 first. 5 is with its reviewer.
 const m=db.months[p]={tasks:[mk(1,'2027-01-08'),mk(2,'2027-01-11',[1],{owner:2}),mk(3,'2027-01-06',[2],{owner:3}),mk(4,'2027-01-07'),mk(5,'2027-01-04',[],{phase:2}),mk(6,'2027-01-04',[],{phase:3})],history:[]};
 let plan=plan50(db,p,at);const row=id=>plan.rows.find(r=>r.t.id===id),same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
 same(plan.ready.map(r=>r.t.id),[5,1,4]);same(plan.blocked.map(r=>r.t.id).sort(),[2,3]);
 assert.equal(row(1).need,'2027-01-06');assert.equal(row(1).holds.length,2);
 same(row(3).blockers.map(x=>x.id),[1]);assert.equal(row(5).who,1);assert.equal(row(5).late,1);assert(!row(6));
 same(plan.clashes.map(c=>[c.t.id,c.x.id]),[[2,3]]);
 // Lateness counts working days: 31 December to 5 January skips the bank holiday and the weekend
 assert.equal(lateDays50('2026-12-31','2027-01-05'),2);assert.equal(lateDays50('2027-01-06','2027-01-05'),0);
 // Only ready work is chased, and only when it is late, due or needed today
 same(chase50(plan).map(c=>[c.who,c.rows.map(r=>r.t.id)]),[[1,[5]]]);
 plan=plan50(db,p,'2027-01-06');same(chase50(plan).map(c=>[c.who,c.rows.map(r=>r.t.id)]),[[1,[5]],[0,[1]]]);
 const text=message50(db,plan,chase50(plan)[1]);assert(text.includes('T1')&&text.includes('holding up 2 other tasks')&&!text.includes('T3'));
 // An agent is never chased
 db.agents50=[0];same(chase50(plan50(db,p,'2027-01-06')).map(c=>c.who),[1]);delete db.agents50;
 db.agents50=[0];same(chase50(plan50(db,p,'2027-01-11'),db.lead).map(c=>c.who).sort(),[1,db.lead]);
 Object.assign(m.tasks[0],{agent50:{stopped:'import the statement.'}});same(turn50(db,m.tasks[0]),{who:db.lead,what:'The agent stopped: import the statement'});delete m.tasks[0].agent50;delete db.agents50;
 // Whose turn it is
 const t=m.tasks[4];raisePoint(m,t,1,0,'Why?');same([turn50(db,t).who,turn50(db,t).what],[0,'Answer the review note']);
 replyPoint(m,t,0,t.points38[0].uid,'Because');assert.equal(turn50(db,t).who,1);
 // Two notes: one waiting for each side. The reviewer goes first.
 raisePoint(m,t,1,0,'And this?');assert.equal(turn50(db,t).who,1);
 const r=mk(7,at,[],{code:1000,gl:100});same(turn50(db,r).what,'Add the missing balance');r.source=50;assert(turn50(db,r).what.includes('£0.50'));r.hold=true;assert(turn50(db,r).what.includes('sent back'));
 // Finishing the first task frees the next
 m.tasks[0].phase=3;plan=plan50(db,p,at);assert(plan.ready.some(r=>r.t.id===2));
 // It changes nothing, and the screen renders every tab with names escaped
 m.tasks[3].name='<b>x</b>';m.tasks[0].phase=0;const before=JSON.stringify(db);action('nav:14');
 for(let i=0;i<5;i++){handle50('View',i);const h=body50();assert(!h.includes('<b>x</b>'));assert(h.includes('cannot work'))}
 for(const c of chase50(plan50(db,p)))handle50('Message',c.who);
 assert.equal(JSON.stringify(db),before);
 m.tasks=[];for(let i=0;i<5;i++){handle50('View',i);assert(body50().includes('surface empty'))}
 console.log('Organiser: order, needed-by dates, blockers, turns, chasing, impossible dates and read-only screen passed.')
}
vm.runInContext('('+checkOrganiser.toString()+')()',ctx)
