'use strict';
// Sign-in page, session cookie, expiry and sign-out over real HTTP. Run: node test-sign-in.cjs
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {core,database,createHandler,hashPassword}=require('./worker.cjs');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-signin-')),store=database(path.join(dir,'db'));
 const ws=core.decodeBook(store.read().data).spaces[0].studio.id,pw='sign-in-password-123456',file=path.join(dir,'access.json');
 fs.writeFileSync(file,JSON.stringify([['ella','editor'],['vic','viewer']].map(([login,role])=>({login,role,workspace:ws,passwordHash:hashPassword(pw)}))));
 let clock=Date.parse('2026-12-21T09:00:00Z'),handler;const minutes=n=>{clock+=n*60000};
 const server=http.createServer((q,r)=>handler(q,r));await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const host='127.0.0.1:'+server.address().port,origin='http://'+host;
 const start=()=>{handler=createHandler(store,'<script id="local4" type="application/json">null</script>',host,{},{MERIDIAN_ACCESS_FILE:file},fetch,{now:()=>clock})};
 start();
 const call=(url,{method='GET',headers={},body}={})=>fetch(origin+url,{method,headers,body,redirect:'manual'}).then(async r=>({code:r.status,text:await r.text(),h:r.headers}));
 const form=(login,password,headers={})=>call('/sign-in',{method:'POST',headers:{origin,'content-type':'application/x-www-form-urlencoded',...headers},body:new URLSearchParams({login,password}).toString()});
 const enter=async(login,headers)=>{const r=await form(login,pw,headers);assert.equal(r.code,303);return r.h.get('set-cookie').split(';')[0]};
 const meta=r=>JSON.parse(r.text.match(/id="local4" type="application\/json">([^<]*)</)[1]);
 const last=()=>store.auditRows(1)[0];
 try{
  // Nobody signed in: the page shows a form and no data, everything else is refused, and Basic is gone
  const out=await call('/');assert(out.text.includes('type="password"')&&!out.text.includes('local4'));assert.equal(out.h.get('www-authenticate'),null);assert.match(out.h.get('content-security-policy'),/default-src 'none'/);
  for(const url of ['/state','/version'])assert.equal((await call(url)).code,401);
  assert.equal((await call('/state',{headers:{authorization:'Basic '+Buffer.from('ella:'+pw).toString('base64')}})).code,401);
  // Wrong password and unknown login look the same; other sites cannot post the form
  const wrong=await form('ella','wrong-wrong-wrong-1'),unknown=await form('<b>nobody','x');
  assert.equal(wrong.code,401);assert.equal(wrong.text,unknown.text);assert.equal(wrong.h.get('set-cookie'),null);
  assert.equal((await form('ella',pw,{origin:'http://evil.example'})).code,403);
  assert.equal((await call('/sign-in',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'login=ella&password='+pw})).code,403);
  // Signing in sets a cookie scripts cannot read, and the stored audit entry never holds it
  const r=await form('ella',pw);assert.equal(r.code,303);assert.equal(r.h.get('location'),'/');
  for(const flag of ['HttpOnly','SameSite=Strict','Path=/','Max-Age=43200'])assert(r.h.get('set-cookie').includes(flag),flag);
  assert.equal(last().action,'signed in');assert.equal(last().login,'ella');
  const cookie=r.h.get('set-cookie').split(';')[0],value=cookie.split('=')[1];assert(value.length>=43);
  assert(!JSON.stringify(store.auditRows(100)).includes(value));
  const m=meta(await call('/',{headers:{cookie}}));assert.equal(m.access.login,'ella');
  const as=(cookie,url='/version')=>call(url,{headers:{cookie,'x-meridian':m.session}});
  assert.equal((await as(cookie)).code,200);assert.equal((await as(cookie.slice(0,-2)+'zz')).code,401);
  assert.equal((await call('/version',{headers:{cookie}})).code,403,'the cookie alone is not enough');
  // 60 minutes without activity ends the session. Background checks do not keep it alive, saving does
  const save=()=>call('/state',{method:'POST',headers:{cookie,'x-meridian':m.session,'content-type':'application/json','if-match':String(store.read().version)},body:m.data});
  minutes(50);assert.equal((await save()).code,200);minutes(50);assert.equal((await as(cookie)).code,200);assert.equal((await as(cookie,'/state')).code,200);
  minutes(11);assert.equal((await save()).code,401);
  const gone=store.auditRows(5).find(a=>a.action==='session expired');assert.equal(gone.login,'ella');assert.match(gone.detail,/60 minutes/);
  assert((await call('/',{headers:{cookie}})).text.includes('Your session ended'));
  // Signing in again lets the same open page carry on, but only as the same person
  const again=await enter('ella');assert.equal((await as(again)).code,200);
  const vic=await enter('vic');assert.equal((await as(vic)).code,403);
  // Twelve hours is the limit even when busy
  for(let i=0;i<14;i++){minutes(50);await call('/',{headers:{cookie:again}})}
  assert.equal((await as(again)).code,200);minutes(30);assert.equal((await as(again)).code,401);assert(store.auditRows(5).some(a=>/12 hours/.test(a.detail)));
  // Sign-out ends it on the server, needs the page's token, and works for viewers
  const v=await enter('vic'),vm=meta(await call('/',{headers:{cookie:v}}));
  const leave=t=>call('/sign-out',{method:'POST',headers:{origin,cookie:v,'x-meridian':t}});
  assert.equal((await leave('x')).code,403);const bye=await leave(vm.session);assert.equal(bye.code,204);assert(bye.h.get('set-cookie').includes('Max-Age=0'));
  assert.equal(last().action,'signed out');assert.equal((await call('/version',{headers:{cookie:v,'x-meridian':vm.session}})).code,401);
  // Signing in over an existing session replaces it, and a restart signs everyone out
  const one=await enter('ella'),two=await enter('ella',{cookie:one});assert.equal((await as(one)).code,401);assert.equal((await as(two)).code,200);
  start();assert.equal((await call('/state',{headers:{cookie:two}})).code,401);
  assert(store.auditVerify().ok);
  console.log('Sign-in page, cookie flags, cross-site refusal, idle and 12-hour expiry, re-sign-in, sign-out and restart passed.')
 }finally{server.close();server.closeAllConnections();store.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
