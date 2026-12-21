'use strict';
// First-run set-up for trying Meridian with sign-in on one computer. Start_Meridian_Sign_In.command runs it.
// Gives everyone in the first workspace a login, all with the password typed here, and writes the private access file.
// For real use give each person their own password: docs/worker-controls.md.
const fs=require('node:fs'),path=require('node:path');
const {core,database,hashPassword}=require('./worker.cjs');
function logins(people){
 const used=new Set();
 return people.map(person=>{
  const base=person.toLowerCase().normalize('NFD').replace(/[^a-z ]/g,'').trim().split(' ')[0]||'user';let login=base;
  for(let n=2;used.has(login);n++)login=base+n;
  used.add(login);return {login,person}
 })
}
function setUp(dir,file,password){
 if(fs.existsSync(file))throw Error('Sign-in is already set up.');
 const store=database(dir);
 try{
  const w=core.decodeBook(store.read().data).spaces[0],passwordHash=hashPassword(password),list=logins(w.people.filter((_,i)=>!(w.agents50||[]).includes(i)));
  fs.writeFileSync(file,JSON.stringify(list.map(x=>({...x,role:'editor',workspace:w.studio.id,passwordHash})),null,1),{mode:0o600,flag:'wx'});
  return list
 }finally{store.close()}
}
function ask(question){
 return new Promise((ok,no)=>{
  const input=process.stdin;let text='';process.stdout.write(question);input.setEncoding('utf8');if(input.isTTY)input.setRawMode(true);input.resume();
  const finish=()=>{if(input.isTTY)input.setRawMode(false);input.pause();input.removeListener('data',read);input.removeListener('end',finish);process.stdout.write('\n');ok(text)};
  const read=chunk=>{for(const c of chunk){if(c==='\r'||c==='\n')return finish();if(c==='\u0003'){if(input.isTTY)input.setRawMode(false);return no(Error('Stopped.'))}if(c==='\u007f'||c==='\b')text=text.slice(0,-1);else text+=c}};
  input.on('data',read);input.on('end',finish)
 })
}
module.exports={logins,setUp};
if(require.main===module)(async()=>{
 process.umask(0o077);
 const dir=path.resolve(process.env.MERIDIAN_HOME||path.join(__dirname,'local-data')),file=process.env.MERIDIAN_ACCESS_FILE;
 if(!file)throw Error('Set MERIDIAN_ACCESS_FILE to where the access file should go.');
 if(fs.existsSync(file))return;
 for(;;){
  const password=await ask('Choose a password for this trial, 16 characters or more. It will not show as you type: ');
  try{const list=setUp(dir,file,password);console.log('\nSign-in is ready. Everyone uses the password you just chose:');for(const {login,person} of list)console.log('  '+login.padEnd(12)+person);console.log('');return}
  catch(e){console.error(e.message);if(!process.stdin.isTTY){process.exitCode=1;return}}
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
