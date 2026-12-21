'use strict';
// Worker controls: hashed passwords, sign-in lockout and the append-only audit log. Run: node test-controls.cjs
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const {core,database,createHandler,hashPassword,checkPassword}=require('./worker.cjs');

async function signIn(handler,login,password){
 const res={writeHead(code,h){this.code=code;this.headers=h||{}},end(text){this.text=text}};
 await handler({headers:{host:'localhost',origin:'http://localhost','content-type':'application/x-www-form-urlencoded'},url:'/sign-in',method:'POST',async *[Symbol.asyncIterator](){yield Buffer.from(new URLSearchParams({login,password}).toString())}},res);
 return {...res,cookie:res.headers['Set-Cookie']?.split(';')[0]}
}

(async()=>{
 // Password hashing
 const pw='correct horse battery staple',h=hashPassword(pw);
 assert.match(h,/^scrypt\$16384\$/);assert.notEqual(hashPassword(pw),h,'salted');
 assert(checkPassword(pw,h));assert(!checkPassword(pw+'x',h));assert(!checkPassword(pw,'plain'));assert(!checkPassword(pw,undefined));
 assert.throws(()=>hashPassword('short'),/16 characters/);

 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-controls-'));
 try{
  const store=database(path.join(dir,'db'));
  const w=core.decodeBook(store.read().data).spaces[0],ws=w.studio.id;
  const users=[{login:'ella',role:'editor',pw:'editor-password-123456'},{login:'vic',role:'viewer',pw:'viewer-password-123456'}];
  const access=path.join(dir,'access.json');
  fs.writeFileSync(access,JSON.stringify(users.map(u=>({login:u.login,role:u.role,workspace:ws,passwordHash:hashPassword(u.pw)}))));
  const handler=createHandler(store,'<html><script id="local4" type="application/json">null</script></html>','localhost',{},{MERIDIAN_ACCESS_FILE:access});
  async function call(login,pass,url='/',method='GET',body='',session=''){
   const headers={host:'localhost','x-meridian':session,'content-type':'application/json','if-match':String(store.read().version)};
   if(login){const s=await signIn(handler,login,pass);if(!s.cookie)return s;headers.cookie=s.cookie}
   const res={writeHead(code){this.code=code},end(text){this.text=text}};
   await handler({headers,url,method,async *[Symbol.asyncIterator](){yield Buffer.from(body)}},res);return res
  }
  const meta=r=>JSON.parse(r.text.match(/id="local4" type="application\/json">([^<]*)</)[1]);
  const actions=()=>store.auditRows(500).map(r=>r.action);

  // Hashed sign-in works; wrong password is refused and audited without the password
  const ok=await call('ella',users[0].pw);assert.equal(ok.code,200);
  assert.equal((await call('ella','nope-nope-nope-nope')).code,401);
  assert.equal((await call('nobody','x')).code,401);
  const fails=store.auditRows(10).filter(r=>r.action==='sign-in failed');
  assert.equal(fails.length,2);assert(!fails.some(r=>r.detail.includes('nope')));
  assert.equal(fails.find(r=>r.login===null).detail,JSON.stringify({attempted:'nobody'}));

  // Editor save is audited with a content hash; a stale version is a logged conflict
  const m=meta(ok),save=await call('ella',users[0].pw,'/state','POST',m.data,m.session);
  assert.equal(save.code,200);
  const saved=store.auditRows(1)[0];
  assert.equal(saved.action,'state saved');assert.equal(saved.login,'ella');assert.equal(saved.workspace,ws);
  assert.equal(JSON.parse(saved.detail).sha256,require('node:crypto').createHash('sha256').update(store.read().data).digest('hex'));
  const stale=await handler({headers:{host:'localhost','x-meridian':m.session,'content-type':'application/json','if-match':'1',cookie:(await signIn(handler,'ella',users[0].pw)).cookie},url:'/state',method:'POST',async *[Symbol.asyncIterator](){yield Buffer.from(m.data)}},{writeHead(c){this.code=c},end(){}});
  assert(actions().includes('save conflict'));

  // Viewer writes are refused and audited
  const vm=meta(await call('vic',users[1].pw));
  assert.equal((await call('vic',users[1].pw,'/state','POST',vm.data,vm.session)).code,403);
  assert.equal(store.auditRows(1)[0].action,'write refused');

  // Lockout after 10 failures in 15 minutes, even with the right password; other logins unaffected
  for(let i=0;i<10;i++)assert.equal((await call('vic','wrong-wrong-wrong-'+i)).code,401);
  assert.equal((await call('vic',users[1].pw)).code,429);
  assert.equal((await call('ella',users[0].pw)).code,200);

  // Append-only: UPDATE and DELETE are refused by SQLite
  const raw=new DatabaseSync(path.join(dir,'db','close.sqlite'));
  assert.throws(()=>raw.exec("UPDATE audit SET login='x'"),/append-only/);
  assert.throws(()=>raw.exec('DELETE FROM audit'),/append-only/);
  const v=store.auditVerify();assert(v.ok);assert(v.count>=15);
  // Tampering outside the triggers breaks the hash chain
  raw.exec('DROP TRIGGER audit_no_update');raw.exec("UPDATE audit SET detail='{}' WHERE id=2");raw.close();
  const broken=store.auditVerify();assert.equal(broken.ok,false);assert.equal(broken.brokenAt,2);
  store.close();

  // Access file: malformed hash or login with a colon is rejected at startup
  for(const bad of [{login:'a:b',role:'editor',workspace:ws,passwordHash:h},{login:'a',role:'editor',workspace:ws,passwordHash:'md5$x'},{login:'a',role:'admin',workspace:ws,passwordHash:h}]){
   fs.writeFileSync(access,JSON.stringify([bad]));
   assert.throws(()=>createHandler({read(){},save(){}},'', 'localhost',{},{MERIDIAN_ACCESS_FILE:access}),/access file/)
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}

 // Server-enforced sign-off: only the assigned reviewer, bound to the signed-in login, can approve
 const dir2=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-approvals-'));
 try{
  const store=database(dir2),w0=core.decodeBook(store.read().data).spaces[0],ws=w0.studio.id,people=w0.people;
  const tasks=w0.months[w0.period].tasks,target=tasks.find(t=>t.phase===2&&t.owner!==t.reviewer);
  const reviewer=people[target.reviewer],other=people.find((n,i)=>i!==target.reviewer&&i!==target.owner);
  const accts=[{login:'rev',person:reviewer},{login:'oth',person:other},{login:'anon'}].map(a=>({...a,role:'editor',workspace:ws,passwordHash:hashPassword('approval-password-123456')}));
  const access=path.join(dir2,'access.json');fs.writeFileSync(access,JSON.stringify(accts));
  const page0='<html><script id="local4" type="application/json">null</script></html>';
  let handler=createHandler(store,page0,'localhost',{},{MERIDIAN_ACCESS_FILE:access});
  const cookies=new Map();
  const auth=async l=>{const k=cookies.get(handler)||cookies.set(handler,{}).get(handler);return k[l]??=(await signIn(handler,l,'approval-password-123456')).cookie};
  async function req(login,method='GET',url='/',body=''){
   const res={writeHead(code){this.code=code},end(text){this.text=text}};
   const session=login&&method!=='GET'?meta(await req(login)).session:'';
   await handler({headers:{host:'localhost',cookie:await auth(login),'x-meridian':session,'content-type':'application/json','if-match':String(store.read().version)},url,method,async *[Symbol.asyncIterator](){yield Buffer.from(body)}},res);return res
  }
  const meta=r=>JSON.parse(r.text.match(/id="local4" type="application\/json">([^<]*)</)[1]);
  // Load the scoped workspace as a login, change it, save it as that login
  async function attempt(login,change){
   const book=core.decodeBook(meta(await req(login)).data),w=book.spaces[0];
   change(w,w.months[w.period].tasks);
   return req(login,'POST','/state',core.encodeBook(book))
  }
  const pick=ts=>ts.find(t=>t.id===target.id);
  const refused=async(login,change,rule)=>{
   const r=await attempt(login,change);
   assert.equal(r.code,403,rule);assert.match(JSON.parse(r.text).reason,/\w/);
   const last=store.auditRows(1)[0];assert.equal(last.action,'approval refused');assert.equal(JSON.parse(last.detail).rule,rule)
  };
  await refused('oth',(w,ts)=>{pick(ts).phase=3},'not-reviewer');
  await refused('anon',(w,ts)=>{pick(ts).phase=3},'no-identity');
  await refused('rev',(w,ts)=>{const t=pick(ts);t.phase=3;t.owner=t.reviewer},'self-approval');
  await refused('oth',(w,ts)=>{const t=pick(ts);t.phase=3;t.reviewer=people.indexOf(other)},'reassigned-on-approval');
  await refused('rev',(w,ts)=>{ts.push({...structuredClone(pick(ts)),id:999,phase:3})},'created-approved');
  // The assigned reviewer can approve; the approval is audited with preparer and reviewer
  const ok=await attempt('rev',(w,ts)=>{pick(ts).phase=3});
  assert.equal(ok.code,200,ok.text);
  const appr=store.auditRows(5).find(r=>r.action==='task approved');
  assert.equal(appr.login,'rev');assert.deepEqual([JSON.parse(appr.detail).reviewer,JSON.parse(appr.detail).preparer],[reviewer,people[target.owner]]);
  assert.equal(pick(core.decodeBook(store.read().data).spaces[0].months[w0.period].tasks).phase,3);
  // Once approved, the evidence cannot change without reopening
  await refused('rev',(w,ts)=>{pick(ts).gl=(pick(ts).gl||0)+1},'edited-after-approval');
  // Unrelated edits by anyone still save
  assert.equal((await attempt('oth',(w,ts)=>{const t=ts.find(t=>t.phase<2);t.desc=(t.desc||'')+' note'})).code,200);

  // Adjustments (journal proposals) and schedules: same pattern on records keyed by uid
  const R=people.indexOf(reviewer),O=people.indexOf(other);
  const adj={uid:'adj-1',e:0,p:w0.period,id:'acc-1',src:'s',kind:'Accrual',vendor:'Fictional Supplies',expense:'6100',credit:'2300',value:420000,owner:O,reviewer:R,status:'submitted'};
  const sch={uid:'sch-1',kind:'lease',e:0,name:'Fictional lease',ref:'LEASE-1',basis:'Fictional agreement',fields:{rent:100000},owner:O,reviewer:R,status:'submitted',history:[]};
  const rec=(w,list,uid)=>w[list].find(r=>r.uid===uid);
  await refused('rev',w=>{(w.adjust16??=[]).push({...adj})},'not-preparer');
  await refused('oth',w=>{(w.adjust16??=[]).push({...adj,status:'approved'})},'created-approved');
  await refused('oth',w=>{(w.adjust16??=[]).push({...adj,reviewer:O})},'self-approval');
  assert.equal((await attempt('oth',w=>{(w.adjust16??=[]).push({...adj});(w.schedules27??=[]).push(structuredClone(sch))})).code,200);
  for(const [list,uid] of [['adjust16','adj-1'],['schedules27','sch-1']]){
   await refused('oth',w=>{rec(w,list,uid).status='approved'},'not-reviewer');
   await refused('anon',w=>{rec(w,list,uid).status='approved'},'no-identity');
   await refused('rev',w=>{const r=rec(w,list,uid);r.status='approved';r.reviewer=O},'self-approval');
   await refused('rev',w=>{const r=rec(w,list,uid);r.status='approved';list==='adjust16'?r.value++:r.fields.rent++},'edited-on-approval');
   await refused('oth',w=>{rec(w,list,uid).status='returned'},'not-reviewer');
   const ok=await attempt('rev',w=>{rec(w,list,uid).status='approved'});assert.equal(ok.code,200,ok.text);
   const a=store.auditRows(5).find(r=>r.action===(list==='adjust16'?'adjustment':'schedule')+' approved');
   assert.equal(a.login,'rev');assert.equal(JSON.parse(a.detail).uid,uid);
   await refused('rev',w=>{const r=rec(w,list,uid);list==='adjust16'?r.value++:r.fields.rent++},'edited-after-approval');
   await refused('rev',w=>{w[list]=w[list].filter(r=>r.uid!==uid)},'deleted-after-approval');
  }
  // Identity cannot be borrowed by editing the team list, and approved work cannot be deleted
  const swap=w=>{[w.people[R],w.people[O]]=[w.people[O],w.people[R]]};
  await refused('oth',swap,'team-changed');
  await refused('oth',(w,ts)=>{w.months[w.period].tasks=ts.filter(t=>t.id!==target.id)},'deleted-after-approval');
  const open={...structuredClone(target),id:998,phase:2,owner:O,name:'Fictional second task'};
  assert.equal((await attempt('oth',(w,ts)=>{ts.push(open)})).code,200);
  await refused('oth',(w,ts)=>{const t=ts.find(t=>t.id===998);t.reviewer=target.owner},'reassigned-in-review');
  // Only the preparer submits, and a reviewer cannot skip, stand in for or supply the evidence to that step
  const plain={...open,id:997,phase:1,auto:false,hold:false,code:'9997',gl:100,source:100,proof:'Fictional REF'},one=(ts,id=997)=>ts.find(t=>t.id===id);
  await refused('rev',(w,ts)=>{ts.push({...plain,phase:2})},'not-preparer');
  assert.equal((await attempt('oth',(w,ts)=>{ts.push(plain,{...plain,id:996,code:'9996',auto:true},{...plain,id:995,code:'9995',auto:true,hold:true})})).code,200);
  await refused('rev',(w,ts)=>{one(ts).phase=3},'skipped-review');
  await refused('rev',(w,ts)=>{one(ts).phase=2},'not-preparer');
  await refused('anon',(w,ts)=>{one(ts).phase=2},'no-identity');
  await refused('rev',(w,ts)=>{one(ts).proof='Changed by reviewer'},'reviewer-evidence');
  await refused('rev',(w,ts)=>{const t=one(ts,995);t.hold=false;t.phase=3},'skipped-review');
  assert.equal((await attempt('oth',(w,ts)=>{one(ts).phase=2})).code,200);
  assert.equal((await attempt('rev',(w,ts)=>{one(ts).phase=3})).code,200);
  // Differences must be explained in full by the preparer's own open items
  const item={date:'2026-12-30',reason:'Fictional uncleared payment',v:-50,by:O},diff={...plain,id:993,code:'9993',gl:100,source:150};
  assert.equal((await attempt('oth',(w,ts)=>{ts.push(diff)})).code,200);
  await refused('oth',(w,ts)=>{one(ts,993).phase=2},'unexplained-difference');
  await refused('rev',(w,ts)=>{one(ts,993).items26=[item]},'not-preparer');
  await refused('oth',(w,ts)=>{Object.assign(one(ts,993),{items26:[{...item,v:-49}],phase:2})},'unexplained-difference');
  assert.equal((await attempt('oth',(w,ts)=>{Object.assign(one(ts,993),{items26:[item],phase:2})})).code,200);
  await refused('oth',(w,ts)=>{one(ts,993).items26[0].reason='Changed'},'edited-in-review');
  assert.equal((await attempt('rev',(w,ts)=>{one(ts,993).phase=3})).code,200);
  await refused('oth',(w,ts)=>{one(ts,993).items26[0].reason='Changed'},'edited-after-approval');
  // Files on a close task: preparer only, fixed in review and after approval, and held by the server
  const keep=(name,space=ws)=>{const data=Buffer.from(name),f={id:require('node:crypto').randomUUID(),name,sha256:require('node:crypto').createHash('sha256').update(data).digest('hex')};store.putFile({...f,workspace:space,size:data.length,at:'2026-12-21T00:00:00Z',data});return f};
  const f1=keep('Fictional rec.xlsx'),f2=keep('Fictional rec v2.xlsx'),lost={...f1,id:'11111111-1111-4111-8111-111111111111'},away=keep('Elsewhere.xlsx','other-space');
  const link=(t,f)=>{t.files=[...(t.files||[]),f];t.activeFile=f.id};
  assert.equal((await attempt('oth',(w,ts)=>{ts.push({...plain,id:992,code:'9992'},{...plain,id:991,code:'9991',auto:true,phase:2})})).code,200);
  await refused('rev',(w,ts)=>link(one(ts,992),f1),'not-preparer');
  await refused('anon',(w,ts)=>link(one(ts,992),f1),'no-identity');
  for(const f of [lost,away,{...f1,sha256:f2.sha256}])await refused('oth',(w,ts)=>link(one(ts,992),f),'file-missing');
  assert.equal((await attempt('oth',(w,ts)=>link(one(ts,992),f1))).code,200);
  await refused('rev',(w,ts)=>{one(ts,992).files=[]},'not-preparer');
  assert.equal((await attempt('oth',(w,ts)=>{one(ts,992).phase=2})).code,200);
  await refused('oth',(w,ts)=>link(one(ts,992),f2),'edited-in-review');
  await refused('rev',(w,ts)=>{one(ts,992).phase=3;link(one(ts,992),f2)},'not-preparer');
  assert.equal((await attempt('rev',(w,ts)=>{one(ts,992).phase=3})).code,200);
  await refused('oth',(w,ts)=>link(one(ts,992),f2),'edited-after-approval');
  await refused('oth',(w,ts)=>{one(ts,992).activeFile=null},'edited-after-approval');
  await refused('oth',(w,ts)=>{one(ts,992).files[0].name='Renamed.xlsx'},'edited-after-approval');
  assert.equal((await attempt('oth',(w,ts)=>{const t=one(ts,992);t.phase=2;link(t,f2)})).code,200,'reopened, replaced and submitted again');
  // An automatic task resubmits itself when the new workbook still agrees
  assert.equal((await attempt('oth',(w,ts)=>link(one(ts,991),f1))).code,200);
  // A workbook linked before files were stored here must be attached again before approval, but does not block other work
  {const book=core.decodeBook(store.read().data),t=one(book.spaces[0].months[w0.period].tasks,992);link(t,{id:lost.id,name:'Old.xlsx'});store.save(core.encodeBook(book),store.read().version)}
  await refused('rev',(w,ts)=>{one(ts,992).phase=3},'file-missing');
  assert.equal((await attempt('rev',(w,ts)=>{const t=one(ts,992);t.phase=1;t.hold=true})).code,200);
  assert.equal((await attempt('oth',(w,ts)=>{const t=one(ts,992);link(t,f1);t.phase=2;t.hold=false})).code,200);
  assert.equal((await attempt('rev',(w,ts)=>{one(ts,992).phase=3})).code,200);
  await refused('oth',w=>{w.adjust16.push({...adj,uid:'adj-lost',file:lost})},'file-missing');
  await refused('oth',w=>{w.adjust16.push({...adj,uid:'adj-split',splits:[{led:'6100-A',v:1},{led:'6100-B',v:2}]})},'unbalanced');
  // Automatic submission and approval merged into one save is the app's own behaviour
  assert.equal((await attempt('rev',(w,ts)=>{one(ts,996).phase=3})).code,200);
  assert.equal((await attempt('oth',w=>{w.adjust16.push({...adj,uid:'adj-2'})})).code,200);
  await refused('rev',w=>{rec(w,'adjust16','adj-2').value++},'edited-in-review');
  // Variance explanations: own name only, reviewed by someone else, history append-only
  const VK=JSON.stringify([w0.period,0,'6100']),vn=(by,x={})=>({current:'x1',previous:'x0',note:'Fictional reason',draft:'',by,at:'2026-12-21T00:00:00Z',...x}),sign=by=>({by,at:'2026-12-21T01:00:00Z'});
  const seed=(w,n)=>{w.gl10??={rev:0,data:{},imports:[]};w.gl10.data['0/'+w.period]={...(w.gl10.data['0/'+w.period]||{e:0,p:w.period,rows:[]}),id:'x1'};((w.gl10.notes??={})[VK]??=[]).unshift(n)};
  await refused('rev',w=>seed(w,vn(O)),'not-author');
  await refused('anon',w=>seed(w,vn(O)),'no-identity');
  await refused('oth',w=>seed(w,vn(O,{review:sign(R)})),'created-approved');
  const saved=await attempt('oth',w=>seed(w,vn(O)));assert.equal(saved.code,200,saved.text);
  await refused('oth',w=>{w.gl10.notes[VK][0].review=sign(O)},'self-approval');
  await refused('oth',w=>{w.gl10.notes[VK][0].review=sign(R)},'not-reviewer');
  await refused('anon',w=>{w.gl10.notes[VK][0].review=sign(R)},'no-identity');
  await refused('rev',w=>{w.gl10.data['0/'+w.period].id='x2';w.gl10.notes[VK][0].review=sign(R)},'stale-review');
  await refused('rev',w=>{w.gl10.notes[VK][0].note='Changed';w.gl10.notes[VK][0].review=sign(R)},'history-changed');
  assert.equal((await attempt('rev',w=>{w.gl10.notes[VK][0].review=sign(R)})).code,200);
  const vr=store.auditRows(3).find(r=>r.action==='variance reviewed');assert.equal(vr.login,'rev');assert.equal(JSON.parse(vr.detail).account,'6100');
  await refused('oth',w=>{delete w.gl10.notes[VK][0].review},'history-changed');
  await refused('oth',w=>{delete w.gl10.notes[VK]},'history-changed');
  assert.equal((await attempt('oth',w=>seed(w,vn(O,{note:'Revised reason'})))).code,200);
  // Export requests are recorded against the signed-in person only
  await refused('rev',w=>{rec(w,'adjust16','adj-1').export25={at:'2026-12-21T00:00:00Z',by:O}},'not-preparer');
  assert.equal((await attempt('oth',w=>{rec(w,'adjust16','adj-1').export25={at:'2026-12-21T00:00:00Z',by:O}})).code,200);
  await refused('oth',w=>{delete rec(w,'adjust16','adj-1').export25},'exported');
  assert.equal(store.auditRows(3).find(r=>r.action==='export requested').login,'oth');
  // Journals people write: same review rules, plus they must balance and an exported one is final
  const jnl={uid:'jnl-1',e:0,p:w0.period,date:w0.period+'-31',name:'Fictional rent',lines:[{a:'6100',v:5000,text:''},{a:'2300',v:-5000,text:''}],reverse:false,repeat:false,basis:'Fictional lease',owner:O,reviewer:R,status:'submitted',history:[]};
  const add=x=>w=>{(w.journals36??=[]).push(structuredClone({...jnl,...x}))};
  await refused('rev',add({}),'not-preparer');
  await refused('oth',add({status:'approved'}),'created-approved');
  await refused('oth',add({reviewer:O}),'self-approval');
  await refused('oth',add({lines:[{a:'6100',v:5000},{a:'2300',v:-4999}]}),'unbalanced');
  await refused('oth',add({lines:[]}),'unbalanced');
  assert.equal((await attempt('oth',add({}))).code,200);
  await refused('oth',w=>{rec(w,'journals36','jnl-1').status='approved'},'not-reviewer');
  await refused('rev',w=>{const r=rec(w,'journals36','jnl-1');r.status='approved';r.lines[0].a='7000'},'edited-on-approval');
  assert.equal((await attempt('rev',w=>{rec(w,'journals36','jnl-1').status='approved'})).code,200);
  assert(store.auditRows(5).some(r=>r.action==='journal approved'));
  await refused('oth',w=>{rec(w,'journals36','jnl-1').date=w0.period+'-01'},'edited-after-approval');
  assert.equal((await attempt('oth',w=>{rec(w,'journals36','jnl-1').export25={at:'2026-12-21T00:00:00Z',by:O}})).code,200);
  await refused('oth',w=>{rec(w,'journals36','jnl-1').status='returned'},'exported');
  await refused('oth',w=>{delete rec(w,'journals36','jnl-1').export25},'exported');
  await refused('oth',w=>{w.journals36=[]},'deleted-after-approval');
  // Retiring a stale approval is the reviewer's call; reopening a schedule is the preparer's
  await refused('oth',w=>{rec(w,'adjust16','adj-1').status='retired'},'not-reviewer');
  assert.equal((await attempt('rev',w=>{rec(w,'adjust16','adj-1').status='retired'})).code,200);
  await refused('rev',w=>{rec(w,'schedules27','sch-1').status='returned'},'not-preparer');
  assert.equal((await attempt('oth',w=>{rec(w,'schedules27','sch-1').status='returned'})).code,200);
  await refused('rev',w=>{rec(w,'schedules27','sch-1').status='submitted'},'not-preparer');

  // Prepayment lines, custom app records, workflow journals and invoice findings, driven through the app's own functions
  const P=w0.period,pt=tasks.find(t=>t.pp&&t.entity===0),PO=pt.owner,PR=pt.reviewer,third=people.findIndex((n,i)=>i!==PO&&i!==PR);
  accts.push(...people.map((person,i)=>({login:'p'+i,person,role:'editor',workspace:ws,passwordHash:accts[0].passwordHash})));fs.writeFileSync(access,JSON.stringify(accts));
  handler=createHandler(store,page0,'localhost',{},{MERIDIAN_ACCESS_FILE:access});
  const as=(i,fn)=>attempt('p'+i,(w,ts)=>{w.actor=i;fn(w,ts)}),no=(i,fn,rule)=>refused('p'+i,(w,ts)=>{w.actor=i;fn(w,ts)},rule);
  const good=async(i,fn,action)=>{const r=await as(i,fn);assert.equal(r.code,200,r.text);if(action)assert(store.auditRows(6).some(x=>x.action===action&&x.login==='p'+i),action)};
  const ppt=w=>w.months[P].tasks.find(t=>t.id===pt.id),line=(w,uid)=>ppt(w).pp.items.find(x=>x.uid===uid);
  const row=(id,vendor)=>w=>core.acceptExpense(w,core.fromLine(w,[w.companies[0],P,id,vendor,'INV-'+id,'V-'+id,'5300','6200','Insurance cover from 01/12/2026 to 31/01/2027'],'fixture'));
  const book0=()=>core.decodeBook(store.read().data).spaces[0];
  await good(third,w=>{const r=core.template6(w);r.enabled=true;w.studio.rules.forEach(x=>x.enabled=false);w.studio.rules.unshift(r);row('P-1','Fictional Insurance')(w);row('P-2','Second Insurer')(w)});
  const run=book0().studio.runs.find(r=>r.waiting),uid=run.journal.uid,JR=run.journal.reviewer;
  const uid2=book0().studio.runs.filter(r=>r.waiting).find(r=>r.id!==run.id).journal.uid;
  const accept=(w,u,by)=>{Object.assign(line(w,u),{status:'accepted',reviewedBy:by});core.ppStamp(ppt(w),P,by)};
  assert.equal(line(book0(),uid).status,'pending');
  // Journal approval needs the confirmed line behind it
  const decide=(w,by,result='Approved',id=run.id)=>{const r=w.studio.runs.find(x=>x.id===id);delete r.waiting;r.status=result;r.decision={by,at:'2026-12-21T00:00:00Z',result,reason:'x'}};
  await no(JR,w=>decide(w,JR),'unsupported');
  await no(PR,w=>accept(w,uid,PR),'not-preparer');
  await no(PO,w=>accept(w,uid,PR),'not-author');
  await no(PO,w=>{ppt(w).pp.items=ppt(w).pp.items.filter(x=>x.uid!==uid)},'history-changed');
  await good(PO,w=>accept(w,uid,PO),'prepayment confirmed');
  await no(PR,w=>{line(w,uid).net++;core.ppStamp(ppt(w),P,PR)},'not-preparer');
  await no(PR,w=>{ppt(w).source+=100},'reviewer-evidence');
  await no(PO,w=>{line(w,uid).status='pending'},'history-changed');
  await no(PO,w=>{ppt(w).pp.items.push(structuredClone(line(w,uid)))},'duplicate-id');
  const outsider=people.findIndex((n,i)=>i!==JR);
  await no(outsider,w=>decide(w,JR),'not-reviewer');
  await no(outsider,w=>{delete w.studio.runs.find(x=>x.id===run.id).waiting},'skipped-review');
  await no(JR,w=>{const r=w.studio.runs.find(x=>x.id===run.id);r.journal.value++;decide(w,JR)},'history-changed');
  await good(JR,w=>core.decide6(w,run.id,true,'Checked'),'workflow journal approved');
  await no(JR,w=>{w.studio.runs.find(x=>x.id===run.id).status='Returned'},'history-changed');
  await no(JR,w=>{w.studio.runs=w.studio.runs.filter(x=>x.id!==run.id)},'history-changed');
  // Findings are handled by their assigned person
  const f=book0().studio.findings.find(x=>!x.decision&&x.uid===uid2);assert(f,'fixture raises a finding');
  await no(people.findIndex((n,i)=>i!==f.agent.owner),(w)=>{const x=w.studio.findings.find(x=>x.id===f.id);x.decision={action:'Dismissed',by:w.actor,reason:'x'}},'not-preparer');
  await good(f.agent.owner,w=>core.decide7(w,f.id,'Dismissed','Fictional reason'),'finding dismissed');
  // Rolling forward carries accepted lines unchanged; anyone may roll, nobody may alter them on the way
  const next='2027-01',carry=(w,edit)=>{const t=structuredClone(ppt(w));Object.assign(t,{phase:0,pp:{items:t.pp.items.filter(x=>x.status==='accepted'&&x.end>=next+'-01'),versions:[]}});edit?.(t.pp.items[0]);core.ppStamp(t,next,'Meridian');w.months[next]={tasks:[t],history:[]}};
  await no(third,w=>carry(w,x=>{x.net++}),'not-preparer');
  await good(third,w=>carry(w));
  // An approved Finance desk deferral adds its own line, and only with the approval
  const base=line(book0(),uid),dfr={...adj,uid:'adj-3',id:'pp-3',kind:'Prepayment',e:0,p:P,vendor:'Third Insurer',invoice:'INV-D3',voucher:'V-D3',expense:base.expense,net:base.net,start:base.start,end:base.end,posted:P,owner:PO,reviewer:PR,status:'submitted'};
  const defer=(w,edit)=>{const r=rec(w,'adjust16','adj-3'),x={...structuredClone(r),status:'accepted',reviewedBy:PR,desk17:true};edit?.(x);ppt(w).pp.items.push(x);core.ppStamp(ppt(w),P,PR);return r};
  await good(PO,w=>{w.adjust16.push(dfr)});
  await no(PR,w=>{defer(w)},'not-preparer');
  await no(PR,w=>{defer(w,x=>{x.net*=2}).status='approved'},'not-preparer');
  await good(PR,w=>{defer(w).status='approved'},'adjustment approved');
  // Custom app records follow the same submit, review and reopen rules
  let pg=core.schema8(w0,'accrual');assert(pg.review);
  await good(third,w=>{w.studio.pages.push(structuredClone(pg))});
  const app=w=>w.studio.pages.find(x=>x.id===pg.id),AO=pg.owner,AR=pg.reviewer;
  const vals=Object.fromEntries(pg.columns.map(c=>[c.key,c.type==='money'?'100.00':c.type==='date'?P+'-05':c.type==='choice'?c.choices[0]:c.type==='number'?'1':'Fictional']));
  await no(AR,w=>{w.actor=AO;core.store8(w,app(w),'',0,vals,true)},'not-preparer');
  await good(AO,w=>{core.store8(w,app(w),'',0,vals,true)});
  const r8=w=>app(w).rows[0];
  await no(AO,w=>{r8(w).status='approved'},'not-reviewer');
  await no(AR,w=>{r8(w).status='approved';r8(w).values={...r8(w).values,[pg.columns[0].key]:'Changed'}},'edited-on-approval');
  await good(AR,w=>core.decide8(w,app(w),r8(w),'approve'),'app record approved');
  await no(AO,w=>{r8(w).values={...r8(w).values,[pg.columns[0].key]:'Changed'}},'edited-after-approval');
  await no(AO,w=>{app(w).rows=[]},'deleted-after-approval');
  await no(AR,w=>{r8(w).status='draft'},'not-preparer');
  await good(AO,w=>core.decide8(w,app(w),r8(w),'reopen','Fictional reason'),'app record reopened');
  // Approving a record restates the reconciliation linked to it, even when the same person reviews both. A typed balance is still refused.
  const LT={...plain,id:994,code:'9994',entity:0,owner:AO,reviewer:AR,gl:10000,source:null,proof:'',link9:{app:pg.id,field:pg.metric,sign:1},pending9:true};
  await good(AO,w=>{ppt(w)&&w.months[P].tasks.push(LT);core.store8(w,app(w),r8(w).id,0,vals,true)});
  const lt=w=>one(w.months[P].tasks,994);
  await no(AR,w=>{core.decide8(w,app(w),r8(w),'approve');lt(w).source+=1},'reviewer-evidence');
  await good(AR,w=>core.decide8(w,app(w),r8(w),'approve'),'app record approved');
  assert.equal(lt(book0()).source,Math.round(Number(r8(book0()).values[pg.metric])*100));
  assert(store.auditVerify().ok);
  store.close()
 }finally{fs.rmSync(dir2,{recursive:true,force:true})}
 console.log('Server-side sign-off (close tasks, prepayment lines, app records, workflow journals, findings, adjustments, schedules, variance explanations, exports): reviewer identity, self-approval, reassignment, pre-approved creation and post-approval edits refused and audited; valid approval accepted.');
 console.log('Worker controls: scrypt passwords, sign-in audit, lockout, save audit with content hash, append-only triggers and hash-chain tamper detection passed.')
})().catch(e=>{console.error(e);process.exit(1)});
