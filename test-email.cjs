// Email and direct Slack messages. A local mail server with a throwaway certificate stands in for the real one. Run: node test-email.cjs
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net'),tls=require('node:tls'),{execFileSync}=require('node:child_process');
if(!fs.existsSync(path.join(__dirname,'smtp.cjs')))throw Error('smtp.cjs is missing.');
const {core,database}=require('./worker.cjs'),{notifier,settings}=require('./notify.cjs'),{sendMail,message,isAddress}=require('./smtp.cjs');
const decode=raw=>{const [head,body]=raw.split('\r\n\r\n');return {head,text:Buffer.from(body,'base64').toString(),subject:[...head.matchAll(/=\?UTF-8\?B\?([^?]+)\?=/g)].map(m=>Buffer.from(m[1],'base64').toString()).join('')}};
// opts: tls465, offer (STARTTLS), auth ('PLAIN' or 'LOGIN'), inject (text sent before encryption), refuse (address), silent
function server(cert,opts,seen){
 const serve=(socket,secure)=>{
  let buf='',data=null,login=0;socket.on('error',()=>{});
  const put=s=>socket.write(s+'\r\n'),handle=line=>{
   if(data!==null){if(line==='.'){seen.mail.push(data.join('\r\n'));data=null;put('250 ok')}else data.push(line);return}
   seen.lines.push((secure?'':'open ')+line);const v=line.split(' ')[0];
   if(login===1){login=2;return put('334 UGFzc3dvcmQ6')}if(login===2){login=0;return put(Buffer.from(line,'base64').toString()==='pa55'?'235 ok':'535 no')}
   if(v==='EHLO')return put('250-test\r\n'+(!secure&&opts.offer!==false?'250-STARTTLS\r\n':'')+'250 '+(secure?'AUTH '+(opts.auth||'PLAIN'):'SIZE 1000'));
   if(v==='STARTTLS'){socket.write('220 go\r\n'+(opts.inject||''));socket.removeAllListeners('data');return serve(new tls.TLSSocket(socket,{isServer:true,...cert}),true)}
   if(v==='AUTH'){if(line==='AUTH LOGIN'){login=1;return put('334 VXNlcm5hbWU6')}return put(Buffer.from(line.split(' ')[2],'base64').toString()==='\0bot\0pa55'?'235 ok':'535 no')}
   if(v==='RCPT')return put(line.includes(opts.refuse||'none@')?'550 no such person':'250 ok');
   if(v==='DATA'){data=[];return put('354 go')}
   put(v==='QUIT'?'221 bye':'250 ok')
  };
  socket.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\r\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+2);handle(l)}});
  if(!(secure&&!opts.tls465)&&!opts.silent)put('220 test')
 };
 const s=opts.tls465?tls.createServer(cert,x=>serve(x,true)):net.createServer(x=>{x.on('error',()=>{});serve(x,false)});
 return new Promise(r=>s.listen(0,'127.0.0.1',()=>r({port:s.address().port,close:()=>s.close()})))
}
(async()=>{
 assert(isAddress('a.b+c@mail.example.org'));for(const x of ['a@b','a b@c.org','a@b.org\r\nRCPT TO:<x@y.org>','<a@b.org>','a@b.org,c@d.org','é@b.org',null])assert(!isAddress(x),String(x));
 const m=decode(message({from:'close@example.org'},'x@example.org','Déc\r\nBcc: evil@example.org '+'ü'.repeat(60),'One\nTwo £'));
 assert(!/^Bcc/m.test(m.head));assert.equal(m.text,'One\r\nTwo £');assert(m.subject.startsWith('Déc Bcc: evil')&&m.subject.endsWith('üü'));assert(m.head.split('\r\n').every(l=>l.length<=76||/^Message-ID/.test(l)));

 const people={'Maya Patel':'maya@example.org'},base={workspace:'w',notify:{kind:'email',host:'mail.example.org',from:'close@example.org',user:'bot',people}},env={MERIDIAN_SMTP_PASSWORD:'pa55'};
 assert.equal(settings(base,env).port,587);
 for(const [x,e,re] of [[{host:'x'},env,/host/],[{from:'close'},env,/from/],[{people:{}},env,/people/],[{people:{A:'a@b.org\r\nX'}},env,/people/],[{},{},/MERIDIAN_SMTP_PASSWORD/]])assert.throws(()=>settings({workspace:'w',notify:{...base.notify,...x}},e),re);
 const dm={kind:'slack-direct',people:{'Maya Patel':'U012ABCDEF'}};assert.throws(()=>settings({workspace:'w',notify:dm},{}),/MERIDIAN_SLACK_TOKEN/);assert.throws(()=>settings({workspace:'w',notify:{...dm,people:{A:'#general'}}},{MERIDIAN_SLACK_TOKEN:'xoxb-1-a'}),/member IDs/);

 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-mail-'));
 try{
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','2','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost','-keyout',path.join(dir,'k'),'-out',path.join(dir,'c')],{stdio:'ignore'});
  const cert={key:fs.readFileSync(path.join(dir,'k')),cert:fs.readFileSync(path.join(dir,'c'))},trust={ca:cert.cert,servername:'localhost'};
  const io=(port,o=trust)=>({open:c=>c.port===465?tls.connect({host:'127.0.0.1',port,...o}):net.connect({host:'127.0.0.1',port}),opened:c=>c.port===465?'secureConnect':'connect',upgrade:(c,socket)=>tls.connect({socket,...o}),upgraded:'secureConnect'});
  const conf={from:'close@example.org',user:'bot',port:587,host:'localhost'},go=async(opts,c={},pass='pa55',trusts=trust,limit=4000)=>{const seen={lines:[],mail:[]},s=await server(cert,opts,seen);try{await sendMail({...conf,...c},pass,'maya@example.org','Hello','Body',io(s.port,trusts),limit);return seen}catch(e){e.seen=seen;throw e}finally{s.close()}};
  const refused=async(re,...a)=>{let e;try{await go(...a)}catch(x){e=x}assert(e&&re.test(e.message),String(re)+' got '+e?.message);assert.equal(e.seen.mail.length,0);return e};
  // The password only ever travels encrypted
  let s=await go({});assert.equal(decode(s.mail[0]).text,'Body');assert.deepEqual(s.lines.filter(l=>l.startsWith('open')),['open EHLO meridian.local','open STARTTLS']);
  s=await go({auth:'LOGIN'});assert.equal(s.mail.length,1);s=await go({tls465:true},{port:465});assert.equal(s.mail.length,1);
  let e=await refused(/does not offer encryption/,{offer:false});assert(!e.seen.lines.join().includes('AUTH'));
  await refused(/unexpected reply/,{inject:'250 planted\r\n'});await refused(/could not connect|connection closed/,{},{},'pa55',{servername:'localhost'});
  e=await refused(/^SMTP 535$/,{},{},'wrong');assert(!e.message.includes('wrong'));await refused(/^SMTP 550$/,{refuse:'maya@'});await refused(/timed out/,{silent:true},{},'pa55',trust,300);

  // The worker's cycle: one message each, and a retry reaches only those who missed it
  const store=database(dir),W=core.decodeBook(store.read().data).spaces[0],ws=W.studio.id,P=W.period,who=[...W.people],to=Object.fromEntries(who.map((n,i)=>[n,'p'+i+'@example.org'])),sent=[];let bad='';
  const mail=async(c,pass,addr,subject,text)=>{assert.equal(pass,'pa55');if(addr===bad)throw Error('SMTP 451');sent.push([addr,subject,text])};
  const save=edit=>{const row=store.read(),book=core.decodeBook(row.data);edit(book.spaces[0].months[P]);store.save(core.encodeBook(book),row.version)};
  const early=new Date('2026-12-21T08:30:00Z'),nine=new Date('2026-12-21T09:01:00Z'),cfg={workspace:ws,notify:{...base.notify,people:to}};
  const run=notifier(core,store,cfg,env,async()=>{throw Error('no web calls')},mail);await run(early);
  const T=W.months[P].tasks.find(t=>t.phase===1);save(m=>{m.tasks.find(t=>t.id===T.id).phase=2;m.lock38={by:0,at:'x'}});bad='p2@example.org';await run(early);
  const others=who.map((_,i)=>i).filter(i=>i!==2).map(i=>'p'+i+'@example.org');assert.deepEqual(sent.map(x=>x[0]),others);
  // More news while one person is still waiting: they get everything once, nobody else gets a repeat
  sent.length=0;save(m=>{m.lock38=null});bad='';await run(early);assert.equal(sent.length,who.length);assert(sent.find(x=>x[0]==='p2@example.org')[2].includes('is locked'));assert(!sent.find(x=>x[0]===others[0])[2].includes('is locked'));
  sent.length=0;await run(early);assert.equal(sent.length,0);await run(nine);const day=sent.length;assert(day>1);assert(sent.every(x=>/21 Dec/.test(x[1])));await run(nine);assert.equal(sent.length,day);
  // Restarted worker does not repeat today's list, but another kind still sends its own
  const again=notifier(core,store,cfg,env,null,async()=>{throw Error('should not send')});await again(nine);
  const slack=[];let answer={ok:true};const both=notifier(core,store,{workspace:ws,notify:[cfg.notify,{kind:'slack-direct',people:{[who[0]]:'U012ABCDEF'}}]},{...env,MERIDIAN_SLACK_TOKEN:'xoxb-1-a'},async(url,o)=>{assert.equal(url,'https://slack.com/api/chat.postMessage');assert.equal(o.headers.Authorization,'Bearer xoxb-1-a');slack.push(JSON.parse(o.body));return {ok:true,json:async()=>answer}},mail);
  await both(nine);assert.equal(slack.length,1);assert.equal(slack[0].channel,'U012ABCDEF');assert.equal(sent.length,day);
  assert.throws(()=>notifier(core,store,{workspace:ws,notify:[cfg.notify,cfg.notify]},env),/once/);
  // Slack says no with a 200, so its own answer is read. After five tries the message is dropped and logged without secrets
  answer={ok:false,error:'channel_not_found'};save(m=>{m.lock38={by:0,at:'y'}});for(let i=0;i<6;i++)await both(early);
  const log=store.auditRows(60),lost=log.filter(a=>a.action==='notification failed');assert.equal(lost.length,1);assert(lost[0].detail.includes('Slack channel_not_found'));assert(!/pa55|xoxb|example\.org|U012/.test(JSON.stringify(log)));
  assert(!/£|\d+\.\d\d/.test(sent.map(x=>x[2]).join()));store.close()
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 console.log('Email: encryption, certificates, passwords, headers, one message each, retries and direct Slack messages passed.')
})().catch(e=>{console.error(e);process.exitCode=1});
