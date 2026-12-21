'use strict';
// First-run sign-in set-up. Run: node test-sign-in-setup.cjs
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const {logins}=require('./sign-in-setup.cjs'),{checkPassword,createHandler}=require('./worker.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-setup-')),file=path.join(dir,'access.json'),run=input=>spawnSync(process.execPath,[path.join(__dirname,'sign-in-setup.cjs')],{input,encoding:'utf8',env:{...process.env,MERIDIAN_HOME:dir,MERIDIAN_ACCESS_FILE:file}});
try{
 assert.deepEqual(logins(['Zoë Hart','Zoe Lane','李']).map(x=>x.login),['zoe','zoe2','user']);
 let r=run('short\n');assert.equal(r.status,1);assert.match(r.stderr,/at least 16/);assert(!fs.existsSync(file));
 const pw='a-trial-password-1';r=run(pw+'\n');assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/Sign-in is ready/);assert(!r.stdout.includes(pw));
 const raw=fs.readFileSync(file,'utf8'),list=JSON.parse(raw);assert(!raw.includes(pw));assert.equal(new Set(list.map(u=>u.login)).size,list.length);assert(list.length>1&&list.every(u=>u.person&&u.role==='editor'&&u.workspace&&checkPassword(pw,u.passwordHash)));
 if(process.platform!=='win32')assert.equal(fs.statSync(file).mode&0o777,0o600);
 createHandler({},'','127.0.0.1:1',{},{MERIDIAN_ACCESS_FILE:file});
 r=run('another-password-22\n');assert.equal(r.status,0);assert.equal(r.stdout,'');assert.equal(fs.readFileSync(file,'utf8'),raw,'a second run changes nothing');
 console.log('Sign-in set-up: logins, password rules, private file and second run passed.')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
