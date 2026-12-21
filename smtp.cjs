'use strict';
// A small mail sender for notifications, so the worker needs no packages. One plain-text message to one address, always encrypted:
// port 465 starts in TLS, any other port must offer STARTTLS before the password is sent.
const net=require('node:net'),tls=require('node:tls'),{randomUUID}=require('node:crypto');
const isAddress=s=>typeof s==='string'&&s.length<=254&&/^[^\s<>@,;:"\\()[\]\x00-\x1f\x7f-\uffff]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(s);
const wire={open:c=>c.port===465?tls.connect({host:c.host,port:c.port,servername:c.host}):net.connect({host:c.host,port:c.port}),opened:c=>c.port===465?'secureConnect':'connect',upgrade:(c,socket)=>tls.connect({socket,servername:c.host}),upgraded:'secureConnect'};
const b64=s=>Buffer.from(String(s),'utf8').toString('base64'),clean=s=>String(s).replace(/[\r\n\x00]+/g,' ');
function message(conf,to,subject,text,now=new Date()){
 // Encoded words hold at most 75 characters and lines 76, so a long subject is split on whole characters.
 const words=[];let part='';for(const ch of clean(subject).slice(0,200)){if(Buffer.byteLength(part+ch)>39){words.push(part);part=''}part+=ch}words.push(part);
 return ['From: Meridian <'+conf.from+'>','To: <'+to+'>','Subject: '+words.map(w=>'=?UTF-8?B?'+b64(w)+'?=').join('\r\n '),'Date: '+now.toUTCString().replace('GMT','+0000'),'Message-ID: <'+randomUUID()+'@'+conf.from.split('@')[1]+'>','Auto-Submitted: auto-generated','MIME-Version: 1.0','Content-Type: text/plain; charset=utf-8','Content-Transfer-Encoding: base64','',...b64(text.replace(/\r?\n/g,'\r\n')).match(/.{1,76}/g)].join('\r\n')
}
// Errors carry the server's reply code only, never the address or the password.
async function sendMail(conf,password,to,subject,text,io=wire,limit=15000){
 if(!isAddress(to)||!isAddress(conf.from))throw Error('Address not valid');
 let socket=io.open(conf),buffer='',wake=null,fault=null;
 const stop=e=>{fault??=e;wake?.()},watch=s=>{s.setTimeout?.(limit,()=>stop(Error('timed out')));s.on('error',()=>stop(Error('could not connect')));s.on('close',()=>stop(Error('connection closed')));s.on('data',d=>{buffer+=d.toString('latin1');if(buffer.length>65536)stop(Error('reply too long'));wake?.()})};
 const ready=(s,event)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('timed out')),limit);const done=f=>x=>{clearTimeout(t);f(x)};s.once(event,done(ok));s.once('error',done(()=>no(Error('could not connect'))))});
 const reply=async want=>{
  for(;;){
   const m=/^(?:\d{3}-[^\n]*\n)*(\d{3})(?: [^\n]*)?\n/.exec(buffer);
   if(m){const all=m[0];buffer=buffer.slice(all.length);if(+m[1]!==want&&!(want===250&&+m[1]===251))throw Error('SMTP '+m[1]);return all}
   if(fault)throw fault;
   await new Promise(r=>{wake=r});wake=null
  }
 };
 const say=(line,want)=>{socket.write(line+'\r\n');return reply(want)};
 try{
  watch(socket);await ready(socket,io.opened(conf));await reply(220);
  let can=await say('EHLO meridian.local',250);
  if(conf.port!==465){
   if(!/^250[- ]STARTTLS\s*$/im.test(can))throw Error('server does not offer encryption');
   await say('STARTTLS',220);
   // Anything sent before encryption started could be planted, so it is refused.
   if(buffer)throw Error('unexpected reply');
   const plain=socket;plain.removeAllListeners('data');plain.removeAllListeners('close');plain.removeAllListeners('timeout');
   socket=io.upgrade(conf,plain);watch(socket);await ready(socket,io.upgraded);can=await say('EHLO meridian.local',250)
  }
  if(conf.user){
   if(/^250[- ]AUTH[ =].*\bPLAIN\b/im.test(can))await say('AUTH PLAIN '+b64('\0'+conf.user+'\0'+password),235);
   else if(/^250[- ]AUTH[ =].*\bLOGIN\b/im.test(can)){await say('AUTH LOGIN',334);await say(b64(conf.user),334);await say(b64(password),235)}
   else throw Error('server does not accept a password')
  }
  await say('MAIL FROM:<'+conf.from+'>',250);await say('RCPT TO:<'+to+'>',250);await say('DATA',354);
  await say(message(conf,to,subject,text)+'\r\n.',250);
  socket.write('QUIT\r\n')
 }finally{fault??=Error('closed');socket.end?.();setTimeout(()=>socket.destroy(),500).unref?.()}
}
module.exports={sendMail,message,isAddress};
