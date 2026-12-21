// Two people saving at the same time. Run: node test-saving-together.cjs build/Meridian_Close_V35.html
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
function checkMerge(){
 const copy=structuredClone,base=()=>copy(start),start={active:0,spaces:[copy(db)]},p=db.period,M=b=>b.spaces[0].months[p],run=(m,t,b=start)=>{const x=base(),y=base();m(x.spaces[0],M(x));t(y.spaces[0],M(y));return {...merge49(b,x,y),x,y}},none=r=>assert.deepEqual([...r.clashes],[],JSON.stringify(r.clashes)),clash=(r,re)=>{assert(r.clashes.length);assert.match(clashText49(r.clashes),re)};
 const same=(x,y)=>assert.equal(JSON.stringify(x),JSON.stringify(y)),[a,b]=M(start).tasks,nothing=()=>{};
 // Nothing changed, one side changed, and different records on each side
 let r=run(nothing,nothing);none(r);same(r.book,start);
 r=run((w,m)=>{m.tasks[0].proof='only mine'},nothing);none(r);same(r.book,r.x);
 r=run((w,m)=>{m.tasks[0].proof='mine';note(m,m.tasks[0],0,'mine')},(w,m)=>{m.tasks[1].proof='theirs';note(m,m.tasks[1],1,'theirs 1');note(m,m.tasks[1],1,'theirs 2');w.gl10={rev:1,data:{['0/'+p]:{id:1,e:0,p,store:'s'}},imports:[{id:1}]}});none(r);
 assert.equal(M(r.book).tasks[0].proof,'mine');assert.equal(M(r.book).tasks[1].proof,'theirs');assert.deepEqual([...M(r.book).history.slice(0,3).map(h=>h.msg)],['mine','theirs 2','theirs 1']);assert.equal(M(r.book).history.length,M(start).history.length+3);assert.equal(r.book.spaces[0].gl10.rev,1);
 // The page keeps its own copy after a merge, so the next save has only its own lines as the base while the server holds both, mixed
 const page=r.x,next=copy(page),server=r.book;note(M(next),b,0,'mine again');r=merge49(page,next,server);assert.equal(r.clashes.length,0);assert.deepEqual([...M(r.book).history.slice(0,4).map(h=>h.msg)],['mine again','mine','theirs 2','theirs 1']);
 // Approving something somebody has just changed is refused, and says who and what
 r=run((w,m)=>{m.tasks[0].phase=3},(w,m)=>{m.tasks[0].source=1;note(m,m.tasks[0],1,'Changed support')});clash(r,new RegExp(team[1]+' changed “'+a.name.slice(0,8)));assert.match(clashText49(r.clashes),/Reload to see it/);
 none(run((w,m)=>{m.tasks[0].phase=3},(w,m)=>{m.tasks[0].phase=3}));
 // Added, deleted and replaced records
 const st=(id,more={})=>({id,e:0,p,a:'1000',bank:[],groups:[],...more});
 r=run(w=>{(w.requests42??=[]).unshift({uid:'m',title:'A'})},w=>{(w.requests42??=[]).unshift({uid:'t',title:'B'})});none(r);assert.deepEqual([...r.book.spaces[0].requests42.map(q=>q.uid)].sort(),['m','t']);
 clash(run(w=>{w.bank31=[st('m')]},w=>{w.bank31=[st('t')]}),/account 1000/);none(run(w=>{w.bank31=[st('m')]},w=>{w.bank31=[st('t',{a:'1001'})]}));
 clash(run(w=>{w.requests42=[{uid:'m',title:'Same',by:0}]},w=>{w.requests42=[{uid:'t',title:'Same',by:1}]}),/Same/);
 clash(run((w,m)=>{m.tasks.push({...a,id:900,name:'New one',code:77})},(w,m)=>{m.tasks.push({...a,id:900,name:'Another',code:78})}),/New one/);
 r=run((w,m)=>{m.tasks.splice(0,1)},(w,m)=>{m.tasks[1].proof='x'});none(r);assert.equal(M(r.book).tasks[0].id,b.id);
 clash(run((w,m)=>{m.tasks.splice(0,1)},(w,m)=>{m.tasks[0].proof='x'}),new RegExp(a.name.slice(0,8)));clash(run((w,m)=>{m.tasks[0].proof='x'},(w,m)=>{m.tasks.splice(0,1)}),new RegExp(a.name.slice(0,8)));
 // Two ledgers imported at once are both kept. The same company month twice is not
 const gl=(k,id,s)=>w=>{w.gl10={rev:1,data:{[k]:{id,e:+k[0],p:k.slice(2),store:s}},imports:[{id,name:s}]}};
 r=run(gl('0/'+p,1,'m'),gl('1/'+p,1,'t'));none(r);assert.equal(Object.keys(r.book.spaces[0].gl10.data).length,2);assert.equal(r.book.spaces[0].gl10.imports.length,2);clash(run(gl('0/'+p,1,'m'),gl('0/'+p,1,'t')),/ledger/);
 // Settings, the month on screen, and explanations of a movement
 r=run(w=>{w.actor=2;w.period='2026-11'},w=>{w.actor=1;w.period='2026-10'});none(r);assert.equal(r.book.spaces[0].actor,2);
 clash(run(w=>{w.remind=5},w=>{w.remind=6}),/remind/);none(run(w=>{w.remind=5},w=>{w.grace=6}));
 r=run(w=>{w.gl10={rev:0,data:{},imports:[],notes:{k:[{note:'m'}]}}},w=>{w.gl10={rev:0,data:{},imports:[],notes:{k:[{note:'t'}],j:[{note:'u'}]}}});none(r);assert.deepEqual([...r.book.spaces[0].gl10.notes.k.map(n=>n.note)],['m','t']);
 clash(run((w,m)=>{m.lock38={by:0,at:'1'}},(w,m)=>{m.lock38={by:0,at:'2'}}),/month lock/)
}
vm.runInContext('('+checkMerge.toString()+')()',ctx);
// The worker answers a save based on an older copy before it reviews it, so nobody is told off for a colleague's change.
(async()=>{
 const os=require('node:os'),http=require('node:http'),{database,hashPassword}=require('./worker.cjs'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-merge-')),store=database(dir),w0=core.decodeBook(store.read().data).spaces[0],pw='a-long-test-password',access=path.join(dir,'a.json');
 fs.writeFileSync(access,JSON.stringify([{login:'one',role:'editor',person:w0.people[0],workspace:w0.studio.id,passwordHash:hashPassword(pw)}]));
 let h;const server=http.createServer((a,b)=>h(a,b));await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const host='127.0.0.1:'+server.address().port,origin='http://'+host;h=createHandler(store,'<script id="local4" type="application/json">null</script>',host,{},{MERIDIAN_ACCESS_FILE:access});
 try{
  const cookie=(await fetch(origin+'/sign-in',{method:'POST',redirect:'manual',headers:{origin,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({login:'one',password:pw}).toString()})).headers.get('set-cookie').split(';')[0];
  const meta=JSON.parse((await (await fetch(origin,{headers:{cookie}})).text()).match(/id="local4" type="application\/json">([^<]*)</)[1]),v=store.read().version,theirs=core.decodeBook(store.read().data),t=theirs.spaces[0].months[w0.period].tasks.find(t=>t.owner!==0);
  (t.items26??=[]).push({date:w0.period+'-01',v:1,reason:'x',by:t.owner});assert(store.save(core.encodeBook(theirs),v));
  const save=version=>fetch(origin+'/state',{method:'POST',headers:{cookie,'x-meridian':meta.session,'content-type':'application/json','if-match':String(version)},body:meta.data});
  assert.equal((await save(v)).status,409);assert.equal(store.auditRows(1)[0].action,'save conflict');assert.equal((await save(v+1)).status,403,'the same save claiming to be current is still refused');
  console.log('Saving together: merges, logs, clashes, deletions, ledgers and out-of-date saves passed.')
 }finally{server.close();server.closeAllConnections();store.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
