'use strict';
// Supporting files stored on the server. Run: node test-files.cjs
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {core,database,createHandler,hashPassword}=require('./worker.cjs');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-signin-')),store=database(path.join(dir,'db'));
 const book=core.decodeBook(store.read().data),one=book.spaces[0],pw='files-password-123456',file=path.join(dir,'access.json');
 const two=structuredClone(one);two.studio.id='other-space';two.label='Other';book.spaces.push(two);store.save(core.encodeBook(book),1);
 fs.writeFileSync(file,JSON.stringify([['ella','editor',one.studio.id],['maya','editor',one.studio.id],['vic','viewer',one.studio.id],['zoe','editor','other-space']].map(([login,role,workspace])=>({login,role,workspace,passwordHash:hashPassword(pw)}))));
 let handler;const server=http.createServer((q,r)=>handler(q,r));await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const host='127.0.0.1:'+server.address().port,origin='http://'+host,page='<script id="local4" type="application/json">null</script>';
 const meta=t=>JSON.parse(t.match(/id="local4" type="application\/json">([^<]*)</)[1]);
 handler=createHandler(store,page,host,{},{MERIDIAN_ACCESS_FILE:file});
 const enter=async login=>{
  const r=await fetch(origin+'/sign-in',{method:'POST',redirect:'manual',headers:{origin,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({login,password:pw}).toString()});
  const cookie=r.headers.get('set-cookie').split(';')[0];return {cookie,'x-meridian':meta(await (await fetch(origin,{headers:{cookie}})).text()).session}
 };
 const put=(h,id,data,x={})=>fetch(origin+'/files/'+id,{method:'POST',headers:{...h,'content-type':'application/octet-stream','x-file-name':encodeURIComponent('Lease £ 2026.pdf'),...x},body:data});
 const get=(h,id)=>fetch(origin+'/files/'+id,{headers:h});
 try{
  const ella=await enter('ella'),maya=await enter('maya'),vic=await enter('vic'),zoe=await enter('zoe'),id=crypto.randomUUID(),bytes=Buffer.from([0,1,2,255,254,10,13]);
  const saved=await put(ella,id,bytes);assert.equal(saved.status,200);
  const hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex');assert.equal((await saved.json()).sha256,hash);
  const entry=store.auditRows(1)[0];assert.equal(entry.action,'file stored');assert.equal(entry.login,'ella');assert.equal(JSON.parse(entry.detail).name,'Lease £ 2026.pdf');
  // A colleague and a viewer in the same workspace get the exact bytes. Another workspace, or nobody signed in, gets nothing
  for(const h of [maya,vic]){const r=await get(h,id);assert.equal(r.status,200);assert.equal(r.headers.get('content-disposition'),'attachment');assert(bytes.equals(Buffer.from(await r.arrayBuffer())))}
  assert.equal((await get(zoe,id)).status,404);assert.equal((await get({},id)).status,401);assert.equal((await get({cookie:ella.cookie},id)).status,403);
  // Viewers cannot store, IDs cannot be reused, and the workspace comes from the login, not the request
  assert.equal((await put(vic,crypto.randomUUID(),bytes)).status,403);assert.equal((await put(maya,id,Buffer.from('replaced'))).status,409);assert(bytes.equals(Buffer.from(store.getFile(id).data)));
  const z=crypto.randomUUID();await put(zoe,z,bytes,{'x-workspace':one.studio.id});assert.equal(store.getFile(z).workspace,'other-space');
  assert.equal((await put(ella,crypto.randomUUID(),Buffer.alloc(0))).status,400);assert.equal((await put(ella,'..%2fclose',bytes)).status,404);
  assert.equal((await put(ella,crypto.randomUUID(),Buffer.alloc(25e6+1))).status,413);
  // Stored files cannot be changed or deleted, damage is noticed, and recovery copies them
  const copy=path.join(dir,'copy');store.recover(store.history()[0].version,copy);const restored=database(copy);assert(bytes.equals(Buffer.from(restored.getFile(id).data)));restored.close();
  const raw=new (require('node:sqlite').DatabaseSync)(path.join(dir,'db','close.sqlite'));
  assert.throws(()=>raw.exec("UPDATE files SET name='x'"),/cannot change/);assert.throws(()=>raw.exec('DELETE FROM files'),/cannot change/);
  raw.exec("DROP TRIGGER files_no_update;UPDATE files SET data=x'00' WHERE id='"+id+"'");raw.close();
  assert.equal((await get(maya,id)).status,500);assert.equal(store.auditRows(1)[0].action,'file damaged');
  console.log('Server files: exact bytes, workspace limits, viewer refusal, no overwrite, size limit, recovery and damage check passed.')
 }finally{server.close();server.closeAllConnections();store.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
