'use strict';
// Slack or Teams messages from the local worker. Off unless config.json has "notify" and MERIDIAN_NOTIFY_WEBHOOK is set.
// Messages carry task names, companies, people and dates. They never carry amounts, evidence or note text.
const MAX_LINES=10,MAX_TRIES=5;
function settings(cfg,env){
 const n=cfg.notify;if(!n)return null;
 const url=env.MERIDIAN_NOTIFY_WEBHOOK;
 if(!['slack','teams'].includes(n.kind))throw Error('Set notify.kind to slack or teams.');
 if(!url)throw Error('Set MERIDIAN_NOTIFY_WEBHOOK to the webhook address.');
 let u;try{u=new URL(url)}catch{throw Error('MERIDIAN_NOTIFY_WEBHOOK is not a web address.')}
 const host=u.hostname;
 if(u.protocol!=='https:'||!(n.kind==='slack'?host==='hooks.slack.com':/\.(logic\.azure\.com|powerplatform\.com)$/.test(host)))throw Error('MERIDIAN_NOTIFY_WEBHOOK is not a '+(n.kind==='slack'?'Slack webhook':'Teams workflow')+' address.');
 const hour=n.hour??9;if(!Number.isInteger(hour)||hour<0||hour>23)throw Error('Set notify.hour from 0 to 23.');
 const workspace=n.workspace||cfg.workspace;if(!workspace)throw Error('Set notify.workspace to the workspace ID.');
 return {kind:n.kind,url,hour,workspace,events:n.events!==false,digest:n.digest!==false,mentions:n.mentions||{}}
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
 const slack=conf.kind==='slack',esc=s=>slack?String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'):String(s).replace(/[\\`*_[\]()#~|<>]/g,'\\$&');
 const bold=s=>slack?'*'+s+'*':'**'+s+'**',groups=new Map();
 for(const i of items){if(!groups.has(i.to))groups.set(i.to,[]);groups.get(i.to).push(i.text)}
 const parts=[...groups].sort(([a],[b])=>(a??-1)-(b??-1)).map(([to,lines])=>{
  const name=to===null?'Everyone':w.people[to],id=slack&&to!==null&&/^[UW][A-Z0-9]{5,20}$/.test(conf.mentions[name]||'')?' <@'+conf.mentions[name]+'>':'';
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
const londonParts=now=>{const f=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now),g=k=>f.find(x=>x.type===k).value;return {day:g('year')+'-'+g('month')+'-'+g('day'),hour:+g('hour')}};
// Called on every worker cycle. A failed send is retried on the next cycles, then dropped and logged. The web address is never logged.
function notifier(core,store,cfg,env,transport=fetch){
 const conf=settings(cfg,env);if(!conf)return null;
 let base=null,tries=0,dayTries=0,dayTried='';
 const load=()=>core.decodeBook(store.read().data).spaces.find(w=>w.studio?.id===conf.workspace);
 const fail=(what,e,n)=>{store.audit('notification failed',{workspace:conf.workspace,what,reason:/^HTTP \d+$/.test(e.message)?e.message:'could not connect',tries:n})};
 return async(now=new Date())=>{
  const w=load();if(!w)throw Error('Notification workspace not found.');
  const sent=[];
  if(conf.events&&base){
   const list=events(core,base,w);
   if(list.length)try{await post(conf,compose(conf,w,w.label+' · updates',list),transport);tries=0;sent.push('updates');store.audit('notification sent',{workspace:conf.workspace,what:'updates',items:list.length})}
   catch(e){if(++tries<MAX_TRIES)return finish();fail('updates',e,tries);tries=0}
  }
  base=w;
  return finish();
  async function finish(){
   const {day,hour}=londonParts(now),off=[0,6].includes(new Date(day+'T12:00Z').getUTCDay())||core.holidays.has(day);
   if(!conf.digest||off||hour<conf.hour)return sent;
   if(dayTried!==day){dayTried=day;dayTries=0}
   if(dayTries>=MAX_TRIES||store.auditRows(5000).some(r=>r.action==='daily list sent'&&r.workspace===conf.workspace&&JSON.parse(r.detail).day===day))return sent;
   const list=digest(core,w,day);
   try{if(list.length)await post(conf,compose(conf,w,w.label+' · '+dayName(day),list),transport);dayTries=MAX_TRIES;store.audit('daily list sent',{workspace:conf.workspace,day,items:list.length});if(list.length)sent.push('daily list')}
   catch(e){if(++dayTries>=MAX_TRIES)fail('daily list',e,dayTries)}
   return sent
  }
 }
}
module.exports={notifier,events,digest,compose,settings};
