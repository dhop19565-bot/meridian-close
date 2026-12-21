'use strict';
// Worker controls: hashed passwords, sign-in lockout and the append-only audit log. Run: node test-controls.cjs
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const {core,database,createHandler,hashPassword,checkPassword}=require('./worker.cjs');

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
   if(login)headers.authorization='Basic '+Buffer.from(login+':'+pass).toString('base64');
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
  const stale=await handler({headers:{host:'localhost','x-meridian':m.session,'content-type':'application/json','if-match':'1',authorization:'Basic '+Buffer.from('ella:'+users[0].pw).toString('base64')},url:'/state',method:'POST',async *[Symbol.asyncIterator](){yield Buffer.from(m.data)}},{writeHead(c){this.code=c},end(){}});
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
 console.log('Worker controls: scrypt passwords, sign-in audit, lockout, save audit with content hash, append-only triggers and hash-chain tamper detection passed.')
})().catch(e=>{console.error(e);process.exit(1)});
