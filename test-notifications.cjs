// Slack and Teams notifications. Run: node test-notifications.cjs
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
if(!fs.existsSync(path.join(__dirname,'notify.cjs')))throw Error('notify.cjs is missing.');
const {core,database}=require('./worker.cjs'),{notifier,events,digest,compose,settings}=require('./notify.cjs');
(async()=>{
 const slack='https://hooks.slack.com/services/T/B/x',env={MERIDIAN_NOTIFY_WEBHOOK:slack};
 assert.equal(settings({},env),null,'off by default');
 for(const [n,e,re] of [[{kind:'sms'},env,/notify.kind to slack, teams/],[{kind:'slack'},{},/MERIDIAN_NOTIFY_WEBHOOK/],[{kind:'slack'},{MERIDIAN_NOTIFY_WEBHOOK:'http://hooks.slack.com/x'},/not a Slack/],[{kind:'slack'},{MERIDIAN_NOTIFY_WEBHOOK:'https://hooks.slack.com.evil.test/x'},/not a Slack/],[{kind:'teams'},env,/not a Teams/],[{kind:'slack',hour:30},env,/hour/]])assert.throws(()=>settings({workspace:'w',notify:n},e),re);
 assert(settings({workspace:'w',notify:{kind:'teams'}},{MERIDIAN_NOTIFY_WEBHOOK:'https://prod-1.uksouth.logic.azure.com:443/workflows/x'}));

 // What counts as an update, and who hears about it
 const w=core.decodeBook(core.encodeBook(core.create())).spaces[0];core.studioFor(w);const P=w.period,at='2026-12-21T10:00:00Z';
 const diff=edit=>{const n=structuredClone(w);edit(n,n.months[P]);return events(core,w,n).map(e=>[e.to,e.text])},pick=(m,f)=>m.tasks.find(f),T=pick(w.months[P],t=>t.phase===1),V=pick(w.months[P],t=>t.phase===2),name=t=>t.name+' ('+w.companies[t.entity]+')';
 assert.deepEqual(diff(()=>{}),[]);
 assert.deepEqual(diff((n,m)=>{pick(m,t=>t.id===T.id).phase=2}),[[T.reviewer,'Ready for your review: '+name(T)]]);
 assert.deepEqual(diff((n,m)=>{Object.assign(pick(m,t=>t.id===V.id),{phase:1,hold:true})}),[[V.owner,'Sent back or reopened: '+name(V)]]);
 const third=[0,1,2,3,4].find(i=>![V.owner,V.reviewer].includes(i));assert.deepEqual(diff((n,m)=>{Object.assign(pick(m,t=>t.id===V.id),{reviewer2:third,first44:{by:V.reviewer,at}})}),[[third,'Ready for your review: '+name(V)]]);
 assert.deepEqual(diff((n,m)=>{pick(m,t=>t.id===V.id).points38=[{uid:'n',by:V.reviewer,to:V.owner,text:'SECRET',at,replies:[],closed:null}]}),[[V.owner,'Review note for you on '+name(V)]]);
 assert.deepEqual(diff((n,m)=>{m.lock38={by:0,at}}),[[null,'December 2026 is locked']]);
 const r={uid:'r',e:0,p:P,title:'Lease',due:'2027-01-05',owner:1,reviewer:0,status:'draft'};assert.deepEqual(diff(n=>{n.requests42=[r]}),[[1,'Information needed from you by 5 Jan: Lease ('+w.companies[0]+')']]);
 w.requests42=[r];assert.deepEqual(diff(n=>{n.requests42[0].status='submitted'}),[[0,'Answer to your request: Lease ('+w.companies[0]+')']]);
 assert(digest(core,w,'2027-01-06').some(i=>i.to===1&&i.text==='Late since 5 Jan: request for Lease'));w.months[P].lock38={by:0,at};assert.deepEqual(digest(core,w,'2027-01-06'),[]);w.months[P].lock38=null;

 // Text from the app cannot mention, link or format
 const conf={kind:'slack',mentions:{[w.people[1]]:'U012ABCDEF',[w.people[0]]:'channel>'}},one=compose(conf,w,'T',[{to:1,text:'<!channel> & <http://x|y>'},{to:0,text:'z'}]).text;
 assert(one.includes('&lt;!channel&gt; &amp; &lt;http')&&one.includes('<@U012ABCDEF>')&&!one.includes('channel>>'));
 const card=compose({...conf,kind:'teams'},w,'T',Array.from({length:14},()=>({to:1,text:'[a](http://x)'})));assert.equal(card.attachments[0].contentType,'application/vnd.microsoft.card.adaptive');assert(card.attachments[0].content.body[1].text.includes('\\[a\\]'));assert(card.attachments[0].content.body[1].text.endsWith('and 4 more'));

 // The worker's cycle: updates, retries, and one list a day
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meridian-notify-'));
 try{
  const store=database(dir),ws=core.decodeBook(store.read().data).spaces[0].studio.id,sent=[];let down=false;
  const run=notifier(core,store,{workspace:ws,notify:{kind:'slack',hour:9}},env,async(url,o)=>{assert.equal(url,slack);assert.equal(o.redirect,'error');if(down)throw Error('connect '+url);sent.push(JSON.parse(o.body).text);return {ok:true}});
  const save=edit=>{const row=store.read(),book=core.decodeBook(row.data);edit(book.spaces[0].months[P]);store.save(core.encodeBook(book),row.version)};
  const early=new Date('2026-12-21T08:30:00Z'),nine=new Date('2026-12-21T09:01:00Z');
  await run(early);assert.equal(sent.length,0);
  save(m=>{pick(m,t=>t.id===T.id).phase=2});down=true;await run(early);await run(early);assert.equal(sent.length,0);down=false;await run(early);assert.equal(sent.length,1);assert(sent[0].includes('Ready for your review'));await run(early);assert.equal(sent.length,1,'not repeated');
  await run(nine);await run(nine);assert.equal(sent.length,2);assert(sent[1].includes('21 Dec'));
  const again=notifier(core,store,{workspace:ws,notify:{kind:'slack'}},env,async()=>{throw Error('should not send')});await again(nine);
  await run(new Date('2026-12-25T10:00:00Z'));await run(new Date('2026-12-26T10:00:00Z'));assert.equal(sent.length,2,'not on holidays or weekends');
  save(m=>{pick(m,t=>t.id===T.id).phase=1});down=true;for(let i=0;i<6;i++)await run(early);
  const log=store.auditRows(50);assert.equal(log.filter(a=>a.action==='notification failed').length,1);assert(!JSON.stringify(log).includes('hooks.slack.com'));
  // Nothing sensitive in any message
  assert(!/£|\d+\.\d\d|SECRET/.test(sent.join()));store.close()
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 console.log('Notifications: settings, who hears what, escaping, retries, daily list and privacy passed.')
})().catch(e=>{console.error(e);process.exitCode=1});
