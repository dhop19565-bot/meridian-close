'use strict';
// Slack, Teams or email messages from the local worker. Off unless config.json has "notify" (one, or a list) and its secret is set.
// kind: slack or teams post to one channel, slack-direct and email go to each person.
// Messages carry task names, companies, people and dates. They never carry amounts, evidence or note text.
const {sendMail,isAddress}=require('./smtp.cjs');
const MAX_LINES=10,MAX_TRIES=5;
function settings(cfg,env){
 const n=cfg.notify;if(!n)return null;
 const hour=n.hour??9,workspace=n.workspace||cfg.workspace,both=()=>{
  if(!Number.isInteger(hour)||hour<0||hour>23)throw Error('Set notify.hour from 0 to 23.');
  if(!workspace)throw Error('Set notify.workspace to the workspace ID.');
  return {kind:n.kind,hour,workspace,events:n.events!==false,digest:n.digest!==false}
 };
 if(n.kind==='email'){
  const {host,port=587,user='',from,people={}}=n;
  if(!/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(host||'')||!Number.isInteger(port)||port<1||port>65535)throw Error('Set notify.host and notify.port to your mail server.');
  if(!isAddress(from))throw Error('Set notify.from to the address messages come from.');
  if(!Object.keys(people).length||!Object.values(people).every(isAddress))throw Error('Set notify.people to a list of names and email addresses.');
  if(user&&!env.MERIDIAN_SMTP_PASSWORD)throw Error('Set MERIDIAN_SMTP_PASSWORD to the mail password.');
  return {...both(),host,port,user,from,people,secret:env.MERIDIAN_SMTP_PASSWORD}
 }
 if(n.kind==='slack-direct'){
  if(!/^xoxb-[\w-]+$/.test(env.MERIDIAN_SLACK_TOKEN||''))throw Error('Set MERIDIAN_SLACK_TOKEN to the bot token, which starts with xoxb-.');
  if(!Object.keys(n.people||{}).length||!Object.values(n.people).every(id=>/^[UW][A-Z0-9]{5,20}$/.test(id)))throw Error('Set notify.people to a list of names and Slack member IDs.');
  return {...both(),people:n.people,secret:env.MERIDIAN_SLACK_TOKEN}
 }
 const url=env.MERIDIAN_NOTIFY_WEBHOOK;
 if(!['slack','teams'].includes(n.kind))throw Error('Set notify.kind to slack, teams, slack-direct or email.');
 if(!url)throw Error('Set MERIDIAN_NOTIFY_WEBHOOK to the webhook address.');
 let u;try{u=new URL(url)}catch{throw Error('MERIDIAN_NOTIFY_WEBHOOK is not a web address.')}
 const host=u.hostname;
 if(u.protocol!=='https:'||!(n.kind==='slack'?host==='hooks.slack.com':/\.(logic\.azure\.com|powerplatform\.com)$/.test(host)))throw Error('MERIDIAN_NOTIFY_WEBHOOK is not a '+(n.kind==='slack'?'Slack webhook':'Teams workflow')+' address.');
 return {...both(),url,mentions:n.mentions||{}}
}
const monthName=p=>new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(p+'-01T12:00Z'));
const dayName=d=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(d+'T12:00Z'));
// What changed between two saved copies of a workspace, as {to: person index or null for everyone, text}.
function events(core,was,now){
 const out=[],tell=(to,text)=>{if(to===null||now.people[to])out.push({to,text})},co=e=>now.companies[e]||'';
 for(const [p,m] of Object.entries(now.months)){
  const old=was.months[p];
  if(!old){tell(null,monthName(p)+' is open with '+m.tasks.length+' tasks');continue}
  if(!!old.lock38!==!!m.lock38)tell(null,monthName(p)+(m.lock38?' is locked':' was unlocked'));
  const before=new Map(old.tasks.map(t=>[t.id,t]));
  for(const t of m.tasks){
   const o=before.get(t.id),name=t.name+' ('+co(t.entity)+')';if(!o)continue;
   if(t.phase===2&&(o.phase!==2||!!t.first44&&!o.first44||core.reviewerNow(o)!==core.reviewerNow(t)))tell(core.reviewerNow(t),'Ready for your review: '+name);
   else if(t.phase===1&&o.phase>=2)tell(t.owner,(t.hold?'Sent back or reopened: ':'Needs another look, something it depends on changed: ')+name);
   else if(t.phase<2&&o.owner!==t.owner)tell(t.owner,'Now yours to prepare: '+name);
   const notes=new Map((o.points38||[]).map(n=>[n.uid,n]));
   for(const n of t.points38||[]){
    const x=notes.get(n.uid);
    if(!x){tell(n.to,'Review note for you on '+name);continue}
    const last=n.replies.at(-1);if(!n.closed&&n.replies.length>x.replies.length)tell(last.by===n.by?n.to:n.by,'Reply to a review note on '+name)
   }
  }
 }
 const lists=[['requests42','request',r=>r.title,'Information needed from you by ','Answer to your request: ','Answer sent back to you: '],['journals36','journal',r=>r.name,'','Journal ready for your review: ','Journal sent back to you: '],['adjust16','adjustment',r=>r.kind+' for '+r.vendor,'','Suggested adjustment ready for your review: ','Suggested adjustment sent back to you: ']];
 for(const [key,,label,asked,ready,back] of lists){
  const before=new Map((was[key]||[]).map(r=>[r.uid,r]));
  for(const r of now[key]||[]){
   const o=before.get(r.uid),s=o?.status,name=label(r)+' ('+co(r.e)+')';
   if(s===r.status){if(s==='submitted'&&r.first44&&!o.first44)tell(core.reviewerNow(r),ready+name);continue}
   if(r.status==='submitted')tell(r.reviewer,ready+name);
   else if(r.status==='returned'&&s==='submitted')tell(r.owner,back+name);
   else if(asked&&r.status==='draft'&&!s)tell(r.owner,asked+dayName(r.due)+': '+name)
  }
 }
 return out
}
// The morning list: what each person has late, due today or waiting for their review, across months that are not locked.
function digest(core,w,today){
 const out=[];
 for(const [p,m] of Object.entries(w.months).sort()){
  if(m.lock38)continue;
  for(const t of m.tasks){
   if(t.phase===3)continue;
   const to=core.assignee(t),name=t.name+' ('+(w.companies[t.entity]||'')+')',stuck=t.phase<2&&core.waiting(m,t).length;
   if(t.due<today)out.push({to,rank:0,text:'Late since '+dayName(t.due)+': '+name+(stuck?', waiting for another task':'')});
   else if(t.phase===2)out.push({to,rank:1,text:'Waiting for your review: '+name});
   else if(t.due===today)out.push({to,rank:2,text:'Due today: '+name})
  }
  for(const r of w.requests42||[])if(r.p===p&&['draft','returned'].includes(r.status)&&r.due<=today)out.push({to:r.owner,rank:r.due<today?0:2,text:(r.due<today?'Late since '+dayName(r.due)+': ':'Due today: ')+'request for '+r.title})
 }
 return out.sort((a,b)=>a.rank-b.rank)
}
// One message, grouped by person. Everyone's names and task names are escaped, so text in the app cannot mention or link anything.
function compose(conf,w,title,items){
 const slack=conf.kind!=='teams',esc=s=>slack?String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'):String(s).replace(/[\\`*_[\]()#~|<>]/g,'\\$&');
 const bold=s=>slack?'*'+s+'*':'**'+s+'**',groups=new Map();
 for(const i of items){if(!groups.has(i.to))groups.set(i.to,[]);groups.get(i.to).push(i.text)}
 const parts=[...groups].sort(([a],[b])=>(a??-1)-(b??-1)).map(([to,lines])=>{
  const name=to===null?'Everyone':w.people[to],id=slack&&to!==null&&/^[UW][A-Z0-9]{5,20}$/.test(conf.mentions?.[name]||'')?' <@'+conf.mentions[name]+'>':'';
  return [bold(esc(name))+id,...lines.slice(0,MAX_LINES).map(l=>(slack?'• ':'- ')+esc(l)),...(lines.length>MAX_LINES?[(slack?'• ':'- ')+'and '+(lines.length-MAX_LINES)+' more']:[])].join('\n')
 });
 const head=bold(esc(title));
 if(slack)return {text:[head,...parts].join('\n\n').slice(0,30000)};
 const block=text=>({type:'TextBlock',wrap:true,text});
 return {type:'message',attachments:[{contentType:'application/vnd.microsoft.card.adaptive',contentUrl:null,content:{$schema:'http://adaptivecards.io/schemas/adaptive-card.json',type:'AdaptiveCard',version:'1.2',body:[head,...parts.slice(0,40)].map(block)}}]}
}
async function post(conf,payload,transport){
 const res=await transport(conf.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('HTTP '+res.status)
}
// One person's own message. Lines are the same as in a channel, without the grouping.
const plain=(title,lines)=>title+'\n\n'+lines.map(l=>'- '+l).join('\n')+'\n\nOpen Meridian to see the details.';
const direct=conf=>!!conf.people;
// Sends what it can and returns what is left with the last error. A channel is all or nothing. Direct messages are per person.
async function deliver(conf,w,title,items,io){
 if(!items.length)return {left:[]};
 if(!direct(conf))try{await post(conf,compose(conf,w,title,items),io.fetch);return {left:[]}}catch(error){return {left:items,error}}
 const reach=w.people.map((name,i)=>({i,to:conf.people[name]})).filter(p=>p.to),left=[];let error;
 // Something for everyone becomes one item each, so a retry never repeats it to people who already have it.
 const own=items.flatMap(x=>x.to===null?reach.map(p=>({...x,to:p.i})):[x]);
 for(const p of reach){
  const mine=own.filter(x=>x.to===p.i);if(!mine.length)continue;
  const lines=[...mine.slice(0,50).map(x=>x.text),...(mine.length>50?['and '+(mine.length-50)+' more']:[])];
  try{
   if(conf.kind==='email')await io.mail(conf,conf.secret,p.to,title,plain(title,lines));
   else{
    const res=await io.fetch('https://slack.com/api/chat.postMessage',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8',Authorization:'Bearer '+conf.secret},body:JSON.stringify({channel:p.to,...compose(conf,w,title,lines.map(text=>({to:p.i,text}))),unfurl_links:false}),redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!res.ok)throw Error('HTTP '+res.status);
    const body=await res.json();if(!body.ok)throw Error('Slack '+(/^[a-z_]{1,60}$/.test(body.error||'')?body.error:'error'))
   }
  }catch(e){error=e;left.push(...mine)}
 }
 return {left,error}
}
const londonParts=now=>{const f=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now),g=k=>f.find(x=>x.type===k).value;return {day:g('year')+'-'+g('month')+'-'+g('day'),hour:+g('hour')}};
// Called on every worker cycle. What cannot be sent is kept and retried on the next cycles, then dropped and logged. Secrets and addresses are never logged.
function notifier(core,store,cfg,env,transport=fetch,mail=sendMail){
 if(Array.isArray(cfg.notify)){
  const all=cfg.notify.map(n=>notifier(core,store,{...cfg,notify:n},env,transport,mail));
  if(new Set(cfg.notify.map(n=>n.kind)).size!==all.length)throw Error('List each kind of notification once.');
  return async now=>{const sent=[];for(const run of all)sent.push(...await run(now));return sent}
 }
 const conf=settings(cfg,env);if(!conf)return null;
 const io={fetch:transport,mail};let base=null,news=[],tries=0,today=null,digestDay='',dayTries=0;
 const load=()=>core.decodeBook(store.read().data).spaces.find(w=>w.studio?.id===conf.workspace),log=(action,x)=>store.audit(action,{workspace:conf.workspace,by:conf.kind,...x});
 const why=e=>/^(HTTP \d+|SMTP \d+|Slack [a-z_]+|timed out|server does not [a-z ]+)$/.test(e?.message||'')?e.message:'could not connect';
 return async(now=new Date())=>{
  const w=load();if(!w)throw Error('Notification workspace not found.');
  const sent=[];
  if(conf.events&&base)news.push(...events(core,base,w));
  base=w;
  if(news.length){
   const n=news.length,{left,error}=await deliver(conf,w,w.label+' · updates',news,io);news=left;
   if(!left.length){tries=0;sent.push('updates');log('notification sent',{what:'updates',items:n})}
   else if(++tries>=MAX_TRIES){log('notification failed',{what:'updates',reason:why(error),tries});news=[];tries=0}
  }
  const {day,hour}=londonParts(now),off=[0,6].includes(new Date(day+'T12:00Z').getUTCDay())||core.holidays.has(day);
  if(!conf.digest||off||hour<conf.hour)return sent;
  if(digestDay!==day){
   digestDay=day;dayTries=0;
   const already=store.auditRows(5000).some(r=>{if(r.action!=='daily list sent'||r.workspace!==conf.workspace)return false;const d=JSON.parse(r.detail);return d.day===day&&(d.by||'slack')===conf.kind});
   today=already?null:digest(core,w,day)
  }
  if(!today)return sent;
  const n=today.length,{left,error}=await deliver(conf,w,w.label+' · '+dayName(day),today,io);
  if(!left.length){log('daily list sent',{day,items:n});if(n)sent.push('daily list');today=null}
  else if(++dayTries>=MAX_TRIES){log('notification failed',{what:'daily list',reason:why(error),tries:dayTries});today=null}
  else today=left;
  return sent
 }
}
module.exports={notifier,events,digest,compose,settings};
