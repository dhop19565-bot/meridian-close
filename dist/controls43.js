'use strict';
// Controls library, control tests with a repeatable random sample, and issues to fix.
// db.controls43: {uid,ref,name,detail,owner,type,frequency,key,risk,source,steps:[{text,auto}],active,history}
// db.tests43:    {uid,control,title,from,to,population:[{key,label}],size,seed,sample:[{key,label,results:[{v,auto}],note}],conclusion,summary,files,owner (tester),reviewer,status,history}
// db.issues43:   {uid,test,title,detail,due,answer,files,owner (fixes it),reviewer (tester),status,history}
// Tests and issues use the shared review-record shape, so worker.cjs applies the same rules. sample43 and testFault43 are in model.js.
const types43={manual:'Manual',automated:'Automated',mixed:'Manual, using a system report'},freq43={annual:'Annual',quarterly:'Quarterly',monthly:'Monthly',weekly:'Weekly',daily:'Daily',event:'Each transaction'},risk43={low:'Low',medium:'Medium',high:'High'};
const sources43={recs:'Reconciliations in Meridian',tasks:'All close tasks in Meridian',journals:'Journals written in Meridian',months:'Months in Meridian',list:'A list I paste'};
const ends43={'':'Choose',effective:'Effective',exceptions:'Effective, with isolated exceptions',deficiency:'Deficiency',significant:'Significant deficiency',material:'Material weakness'};
const marks43={'':'—',pass:'Pass',fail:'Fail',na:'Not applicable'};
// Checks Meridian can answer from its own records. Each gets the sampled item and returns pass or fail.
const autos43={
 approved:{label:'It was approved',on:['recs','tasks','journals'],run:x=>x.t?x.t.phase===3:x.r.status==='approved'},
 separate:{label:'A different person reviewed it',on:['recs','tasks','journals'],run:x=>x.t?!rolesClash(x.t.owner,x.t.reviewer,second(x.t)):!rolesClash(x.r.owner,x.r.reviewer,second(x.r))},
 ontime:{label:'It was approved by its due date',on:['recs','tasks'],run:x=>{const d=task39(x.m,x.t).done;return !!d&&d<=x.t.due}},
 support:{label:'It has a support reference or file',on:['recs','tasks','journals'],run:x=>x.t?!!(x.t.proof?.trim()||x.t.files?.length):!!(x.r.basis?.trim()||x.r.files?.length)},
 agrees:{label:'The balances agree, or open items explain all of the difference',on:['recs'],run:x=>residual(x.t)===0},
 balanced:{label:'Debits equal credits',on:['journals'],run:x=>sum9(x.r.lines.map(l=>l.v))===0},
 locked:{label:'The month was locked',on:['months'],run:x=>!!x.m.lock38}
};
const starter43=[
 ['FC-01','Balance sheet accounts are reconciled and reviewed every month','Each account is agreed to support by the preparer and approved by someone else before the month is locked.','monthly','high','recs',['approved','separate','ontime','agrees','support'],['Open the support and confirm it agrees to the balance on the reconciliation']],
 ['FC-02','Journals are approved by someone other than the preparer','Every manual journal has support and independent approval before it is exported to the ERP.','event','high','journals',['approved','separate','balanced','support'],['Confirm the posted voucher matches the approved journal']],
 ['FC-03','Close tasks are completed and reviewed on time','The checklist covers the work needed to close, and each task is reviewed.','monthly','medium','tasks',['approved','separate','ontime'],[]],
 ['FC-04','Finished months are locked','A closed month cannot change without the close lead unlocking it with a reason.','monthly','medium','months',['locked'],['Read the reason for any unlock and confirm later changes were reviewed']],
 ['IT-01','Access to the finance system is reviewed every quarter','The system owner confirms that each user still needs their access.','quarterly','high','list',[],['Confirm the reviewer saw a complete list of users','Confirm removals asked for were made']]
];
let tab43=0;
const controls43=()=>db.controls43||[],tests43=()=>db.tests43||[],issues43=()=>db.issues43||[],byUid43=(list,uid,noun)=>{const r=list.find(r=>r.uid===uid);if(!r)throw Error(noun+' not found.');return r};
const log43=(r,status,reason='')=>{r.history=[...r.history||[],{at:new Date().toISOString(),by:db.actor,status,reason}]};
const months43=(from,to)=>Object.keys(db.months).filter(p=>p>=from&&p<=to).sort();
function items43(source,from,to){
 const ps=months43(from,to);
 if(source==='months')return ps.map(p=>({key:'m/'+p,label:fmt(p,true),m:db.months[p]}));
 if(source==='journals')return (db.journals36||[]).filter(r=>r.p>=from&&r.p<=to).map(r=>({key:'j/'+r.uid,label:r.date+' · '+entities[r.e]+' · '+r.name,r}));
 return ps.flatMap(p=>db.months[p].tasks.filter(t=>source==='tasks'||t.code).map(t=>({key:'t/'+p+'/'+t.id,label:p+' · '+entities[t.entity]+' · '+(t.code?t.code+' ':'')+t.name,t,m:db.months[p]})))
}
// Starting sample size by how often the control runs, raised for high risk. The tester can change it.
function size43(c,n){const [lo,hi]={annual:[1,1],quarterly:[2,2],monthly:[2,4],weekly:[5,15],daily:[20,40],event:[25,60]}[c.source==='list'||c.source==='months'||c.frequency==='event'?c.frequency:'event'];return Math.min(n,c.risk==='high'?hi:c.risk==='low'?lo:Math.ceil((lo+hi)/2))}
const state43=r=>({draft:'In progress',submitted:'Awaiting review',returned:'Sent back',approved:'Reviewed'})[r.status];
const last43=c=>tests43().filter(t=>t.control===c.uid&&t.status==='approved').sort((a,b)=>b.to.localeCompare(a.to))[0];
function body43(){
 const list=controls43().filter(c=>c.active),open=issues43().filter(i=>i.status!=='approved');
 const views=[()=>list.length?table11(['Control','Owner','Runs','Risk','Last tested','Result',''],list.map(c=>{const t=last43(c);return `<tr><td>${esc(c.ref)}${c.key?' · Key':''}<small>${esc(c.name)}</small></td><td>${esc(team[c.owner])}</td><td>${freq43[c.frequency]}</td><td>${risk43[c.risk]}</td><td>${t?esc(t.to):'Never'}</td><td>${t?ends43[t.conclusion]:'—'}</td><td>${btn15('Open','X43Control:'+c.uid,'right','link')}</td></tr>`}).join('')):`<div class="empty">No controls yet.<br><br>${btn15('Add five close controls','X43Starter','plus','primary')}</div>`,
  ()=>tests43().length?table11(['Test','Months','#Sample','Tester','Status','Result',''],[...tests43()].reverse().map(t=>`<tr><td>${esc(t.title)}</td><td>${esc(t.from===t.to?t.from:t.from+' to '+t.to)}</td>${num11(t.sample.length+' of '+t.population.length)}<td>${esc(team[t.owner])}</td><td>${state43(t)}</td><td>${ends43[t.conclusion]&&t.conclusion?ends43[t.conclusion]:'—'}</td><td>${btn15('Open','X43Test:'+t.uid,'right','link')}</td></tr>`).join('')):'<div class="empty">No tests yet. Open a control to test it.</div>',
  ()=>issues43().length?table11(['Issue','Fixes it','Due','Status',''],[...open,...issues43().filter(i=>i.status==='approved')].map(i=>`<tr><td>${esc(i.title)}</td><td>${esc(team[i.owner])}</td><td class="${i.status!=='approved'&&i.due<today()?'late':''}">${fmt(i.due)} ${i.due.slice(0,4)}</td><td>${{draft:'To fix',returned:'Sent back',submitted:'Fix to check',approved:'Closed'}[i.status]}</td><td>${btn15('Open','X43Issue:'+i.uid,'right','link')}</td></tr>`).join('')):'<div class="empty">No issues.</div>'];
 return `<div class="intro9 pair"><div><strong>Controls</strong><p>Keep a list of finance controls, test them on a random sample, and track what needs fixing. Meridian answers what it can from its own records. This supports a controls review and is not audit advice.</p></div><div class="tools">${btn15('Export','X43CSV','download')}${btn15('New control','X43New','plus','primary')}</div></div>
 <div class="tabs">${['Controls '+list.length,'Tests '+tests43().length,'Open issues '+open.length].map((l,i)=>btn15(l,'X43Tab:'+i,'',i===tab43?'active':'')).join('')}</div><div class="surface">${views[tab43]()}</div>`
}
function form43(c=null){
 show(c?'Edit control':'New control',`<h2>${c?esc(c.ref):'What is the control?'}</h2><div class="cols">${input('ref43','Reference',c?.ref||'','maxlength="20" placeholder="FC-06"')}<label>Control owner<select id="owner43">${options(team,c?.owner??db.actor)}</select></label></div>
 ${input('name43','Control',c?.name||'','maxlength="160"')}${area('detail43','What happens, and what it prevents',c?.detail||'')}
 <div class="cols">${pick4('type43','Type',types43,c?.type||'manual')}${pick4('freq43','Runs',freq43,c?.frequency||'monthly')}</div><div class="cols">${pick4('risk43','Risk',risk43,c?.risk||'medium')}${pick4('source43','Test on',sources43,c?.source||'recs')}</div>
 <label class="ack9"><input id="key43" type="checkbox" ${c?.key?'checked':''}><span>Key control</span></label>
 <h3>Checked by Meridian</h3><p>Used only where they fit what is tested.</p>${Object.entries(autos43).map(([k,a])=>`<label class="ack9"><input id="auto43${k}" type="checkbox" ${c?.steps.some(s=>s.auto===k)?'checked':''}><span>${esc(a.label)}</span></label>`).join('')}
 ${area('steps43','Checked by the tester, one per line',(c?.steps||[]).filter(s=>!s.auto).map(s=>s.text).join('\n'))}
 <div class="tools">${btn15('Save control','X43Save:'+(c?.uid||''),'check','primary')}${c?btn15('Retire control','X43Retire:'+c.uid,'x'):''}</div>`)
}
const steps43=(source,autos,own)=>[...autos.filter(k=>autos43[k].on.includes(source)).map(k=>({text:autos43[k].label,auto:k})),...own.map(text=>({text,auto:null}))];
function save43(uid){
 const c=uid?byUid43(controls43(),uid,'Control'):null,ref=val('ref43').trim(),name=val('name43').trim(),source=val('source43'),own=val('steps43').split('\n').map(s=>s.trim().slice(0,300)).filter(Boolean);
 if(!ref||!name)throw Error('Give the control a reference and a name.');
 if(controls43().some(x=>x!==c&&x.active&&norm16(x.ref)===norm16(ref)))throw Error('Another control already uses '+ref+'.');
 const steps=steps43(source,Object.keys(autos43).filter(k=>$('#auto43'+k)?.checked),own);
 if(!steps.length||steps.length>12)throw Error('Add 1 to 12 checks that fit what is tested.');
 const r=c||{uid:id4(),active:true,history:[]};
 Object.assign(r,{ref,name,detail:val('detail43').trim(),owner:+val('owner43'),type:val('type43'),frequency:val('freq43'),risk:val('risk43'),source,key:$('#key43').checked,steps});log43(r,c?'changed':'added');
 if(!c)(db.controls43??=[]).push(r);finish('Control saved');return control43(r)
}
function control43(c){
 const list=tests43().filter(t=>t.control===c.uid),months=Object.keys(db.months).sort();
 show(c.ref,`<div class="wp9"><h2>${esc(c.name)}</h2><p>${esc(c.detail)}</p><p>${esc(team[c.owner])} · ${types43[c.type]} · ${freq43[c.frequency]} · ${risk43[c.risk]} risk${c.key?' · Key control':''}</p>
 <h3>Checks</h3><ul>${c.steps.map(s=>`<li>${esc(s.text)}${s.auto?' · by Meridian':''}</li>`).join('')}</ul>${btn15('Edit control','X43Edit:'+c.uid,'','link')}
 <div class="box"><h3>Start a test</h3>${c.owner===db.actor?`<p>You own this control, so someone else must test it.</p>`:`<div class="cols">${pick4('from43','From',Object.fromEntries(months.map(p=>[p,fmt(p,true)])),months[0])}${pick4('to43','To',Object.fromEntries(months.map(p=>[p,fmt(p,true)])),months.at(-1))}</div>
 ${c.source==='list'?area('list43','Everything the control covered, one per line',''):`<p>Sampled from: ${sources43[c.source].toLowerCase()}.</p>`}${input('size43','Sample size','','type="number" min="1" max="100" placeholder="Suggested from frequency and risk"')}<label>Reviewer<select id="reviewer43">${team.map((n,i)=>[db.actor,c.owner].includes(i)?'':opt(i,n)).join('')}</select></label>${btn15('Draw the sample','X43Start:'+c.uid,'right','primary')}`}</div>
 ${list.length?`<h3>Tests</h3>${list.map(t=>`<div class="pair log"><span>${esc(t.from+' to '+t.to)}<small>${state43(t)}${t.conclusion?' · '+ends43[t.conclusion]:''}</small></span>${btn15('Open','X43Test:'+t.uid,'right','link')}</div>`).join('')}`:''}</div>`)
}
function start43(c){
 if(c.owner===db.actor)throw Error('The control owner cannot test their own control.');
 const from=val('from43'),to=val('to43'),reviewer=+val('reviewer43');if(from>to)throw Error('The first month is after the last.');
 let all;
 if(c.source==='list'){const seen=new Map();all=val('list43').split('\n').map(s=>s.trim().slice(0,200)).filter(Boolean).map(label=>{const n=(seen.get(label)||0)+1;seen.set(label,n);return {key:'l/'+label+(n>1?'#'+n:''),label}})}
 else all=items43(c.source,from,to);
 if(!all.length)throw Error('Nothing to sample in those months.');if(all.length>5000)throw Error('Use up to 5,000 items.');
 const size=val('size43')?Number(val('size43')):size43(c,all.length);if(!Number.isInteger(size)||size<1||size>100||size>all.length)throw Error('Choose a sample of 1 to '+Math.min(100,all.length)+'.');
 const seed=crypto.getRandomValues(new Uint32Array(1))[0],population=all.map(({key,label})=>({key,label})),at=new Map(all.map(x=>[x.key,x]));
 const r={uid:id4(),control:c.uid,controlOwner:c.owner,title:c.ref+' · '+c.name,from,to,steps:structuredClone(c.steps),population,size,seed,conclusion:'',summary:'',files:[],owner:db.actor,reviewer,status:'draft',history:[]};
 r.sample=sample43(population,size,seed).map(x=>({...x,note:'',results:c.steps.map(s=>s.auto?{v:autos43[s.auto].run(at.get(x.key))?'pass':'fail',auto:true}:{v:'',auto:false})}));
 log43(r,'sample drawn',size+' of '+all.length);(db.tests43??=[]).push(r);finish('Sample drawn');return test43(r)
}
function test43(r){
 const edit=['draft','returned'].includes(r.status)&&r.owner===db.actor,decide=r.status==='submitted'&&r.reviewer===db.actor,fails=r.sample.reduce((n,s)=>n+s.results.filter(x=>x.v==='fail').length,0),list=issues43().filter(i=>i.test===r.uid);
 show('Control test',`<div class="wp9"><h2>${esc(r.title)}</h2><p>${state43(r)} · ${esc(team[r.owner])} tests · ${esc(team[r.reviewer])} reviews · ${esc(r.from===r.to?r.from:r.from+' to '+r.to)}</p>
 <p>Random sample of ${r.size} from ${r.population.length}, drawn with seed ${r.seed}. The same list and seed always give the same sample.</p>
 ${r.history.filter(h=>['returned','reopened'].includes(h.status)).map(h=>`<p class="warn">${esc(team[h.by]+': '+h.reason)}</p>`).join('')}
 ${r.sample.map((s,i)=>`<div class="box"><strong>${i+1}. ${esc(s.label)}</strong>${r.steps.map((st,j)=>{const x=s.results[j];return `<div class="pair"><span>${esc(st.text)}${x.auto?'<small>Checked by Meridian</small>':''}</span>${edit&&!x.auto?`<select id="r43-${i}-${j}" aria-label="Result">${Object.entries(marks43).map(([k,l])=>opt(k,l,x.v)).join('')}</select>`:`<span class="badge s${x.v==='fail'?5:x.v==='pass'?3:1}">${marks43[x.v]}</span>`}</div>`}).join('')}${edit?input('n43-'+i,'Note, needed for any fail',s.note,'maxlength="500"'):s.note?`<p>${esc(s.note)}</p>`:''}</div>`).join('')}
 ${r.files.map((f,i)=>btn15(f.name,'X43File:'+r.uid+'|'+i,'download','link')).join('')}
 ${edit?`<label>Evidence files · up to 25 MB each<input id="files43" type="file" multiple></label>${pick4('end43','Conclusion',ends43,r.conclusion)}${area('sum43','Summary',r.summary)}<div class="tools">${btn15('Save progress','X43Keep:'+r.uid)}${btn15('Submit for review','X43Submit:'+r.uid,'check','primary')}</div>`:`${r.conclusion?`<h3>${ends43[r.conclusion]}</h3>`:''}<p>${esc(r.summary)}</p>`}
 ${decide?`${area('reply43','What needs changing, if you are sending it back')}<div class="tools">${btn15('Send back','X43Return:'+r.uid)}${btn15('Approve','X43Approve:'+r.uid,'check','primary')}</div>`:''}
 ${r.status==='approved'&&r.owner===db.actor?area('reply43','Reason to reopen')+btn15('Reopen','X43Reopen:'+r.uid):''}
 ${fails||list.length?`<h3>Issues</h3>${list.map(i=>`<div class="pair log"><span>${esc(i.title)}</span>${btn15('Open','X43Issue:'+i.uid,'right','link')}</div>`).join('')}${r.owner===db.actor?`${input('issue43','What needs fixing','','maxlength="160"')}<div class="cols"><label>Who fixes it<select id="fixer43">${team.map((n,i)=>i===db.actor?'':opt(i,n,r.controlOwner)).join('')}</select></label>${input('idue43','By',lastDate(nextPeriod(db.period)),'type="date"')}</div>${btn15('Raise issue','X43Raise:'+r.uid,'plus')}`:''}`:''}</div>`)
}
async function read43(r,submit){
 if(r.owner!==db.actor||!['draft','returned'].includes(r.status))throw Error('Only the tester can change this, before it is submitted.');
 const next=structuredClone(r);
 next.sample.forEach((s,i)=>{s.results.forEach((x,j)=>{if(!x.auto)x.v=$('#r43-'+i+'-'+j).value});s.note=val('n43-'+i).trim()});next.conclusion=val('end43');next.summary=val('sum43').trim();
 if(submit){const fault=testFault43({...next,status:'submitted'});if(fault)throw Error(fault[1][0].toUpperCase()+fault[1].slice(1))}
 const picked=[...($('#files43').files||[])],w=db,who=db.actor,was=r.status;if(picked.some(f=>!f.size||f.size>25e6)||next.files.length+picked.length>10)throw Error('Attach up to 10 non-empty files, up to 25 MB each.');
 for(const f of picked)next.files.push(await archiveFile(f));
 if(w!==db||db.actor!==who||r.status!==was||!panel.open)return;
 Object.assign(r,{sample:next.sample,conclusion:next.conclusion,summary:next.summary,files:next.files});
 if(submit){r.status='submitted';log43(r,'submitted');return finish('Test sent to '+team[r.reviewer])}
 finish('Progress saved');return test43(r)
}
function issue43(i){
 const fix=['draft','returned'].includes(i.status)&&i.owner===db.actor,check=i.status==='submitted'&&i.reviewer===db.actor;
 show('Issue',`<div class="wp9"><h2>${esc(i.title)}</h2><p>${esc(team[i.owner])} fixes it by ${fmt(i.due)} ${i.due.slice(0,4)} · ${esc(team[i.reviewer])} checks the fix</p>${btn15('Open the test','X43Test:'+i.test,'right','link')}
 ${i.history.filter(h=>h.reason).map(h=>`<div class="log"><small>${esc(team[h.by])} · ${esc(h.at.slice(0,10))}</small><p>${esc(h.reason)}</p></div>`).join('')}
 ${fix?area('fix43','What you changed, and the evidence',i.answer)+btn15('Send for checking','X43Fixed:'+i.uid,'check','primary'):i.answer?`<h3>Fix</h3><p>${esc(i.answer)}</p>`:''}
 ${check?`${area('reply43','What is still open, if you are sending it back')}<div class="tools">${btn15('Send back','X43Unfixed:'+i.uid)}${btn15('Close issue','X43Close:'+i.uid,'check','primary')}</div>`:''}</div>`)
}
function handle43(a,x=''){
 if(a==='Tab'){tab43=+x;return render()}
 if(a==='New')return form43();
 if(a==='Starter'){if(controls43().some(c=>c.active))throw Error('There are controls already.');for(const [ref,name,detail,frequency,risk,source,autos,own] of starter43){const c={uid:id4(),ref,name,detail,owner:db.lead,type:'manual',frequency,key:risk==='high',risk,source,steps:steps43(source,autos,own),active:true,history:[]};log43(c,'added');(db.controls43??=[]).push(c)}return finish('Controls added. Set the owner of each one.')}
 if(a==='CSV')return csv10('Controls-tests',[['Control','Owner','Frequency','Risk','Key','Test from','Test to','Item','Check','Result','By','Note','Conclusion','Tester','Reviewer','Status'],...controls43().flatMap(c=>{const base=[c.ref+' · '+c.name,team[c.owner],freq43[c.frequency],risk43[c.risk],c.key?'Yes':'No'],list=tests43().filter(t=>t.control===c.uid);return list.length?list.flatMap(t=>t.sample.flatMap(s=>t.steps.map((st,j)=>[...base,t.from,t.to,s.label,st.text,marks43[s.results[j].v],s.results[j].auto?'Meridian':'Tester',s.note,t.conclusion?ends43[t.conclusion]:'',team[t.owner],team[t.reviewer],state43(t)]))):[base]})]);
 if(a==='Save')return save43(x);
 const [uid,i]=x.split('|');
 if(['Control','Edit','Retire','Start'].includes(a)){
  const c=byUid43(controls43(),uid,'Control');if(a==='Control')return control43(c);if(a==='Edit')return form43(c);if(a==='Start')return start43(c);
  c.active=false;log43(c,'retired');return finish('Control retired. Its tests are kept.')
 }
 if(['Issue','Fixed','Unfixed','Close'].includes(a)){
  const r=byUid43(issues43(),uid,'Issue');if(a==='Issue')return issue43(r);
  if(a==='Fixed'){const v=val('fix43').trim();if(r.owner!==db.actor||!['draft','returned'].includes(r.status))throw Error('Only '+team[r.owner]+' can send this for checking.');if(!v)throw Error('Say what you changed.');r.answer=v;r.status='submitted';log43(r,'fixed');return finish('Sent to '+team[r.reviewer])}
  if(r.reviewer!==db.actor||r.status!=='submitted')throw Error('Only '+team[r.reviewer]+' can check a fix that has been sent.');
  const why=a==='Unfixed'?val('reply43').trim():'';if(a==='Unfixed'&&!why)throw Error('Say what is still open.');
  r.status=a==='Close'?'approved':'returned';log43(r,r.status,why);return finish(a==='Close'?'Issue closed':'Sent back')
 }
 const r=byUid43(tests43(),uid,'Test');
 if(a==='Test')return test43(r);if(a==='Keep')return read43(r,false);if(a==='Submit')return read43(r,true);
 if(a==='File'){const f=r.files[+i];if(!f)throw Error('File not found.');return original(f).then(bytes=>fileOut(f.name,bytes,'application/octet-stream'))}
 if(a==='Raise'){
  const title=val('issue43').trim(),due=val('idue43'),owner=+val('fixer43');if(r.owner!==db.actor)throw Error('Only the tester can raise an issue on this test.');if(!title||!dateOK(due)||owner===db.actor)throw Error('Say what needs fixing, who fixes it and by when.');
  const q={uid:id4(),test:r.uid,title,due,answer:'',owner,reviewer:db.actor,status:'draft',history:[]};log43(q,'raised');(db.issues43??=[]).push(q);tab43=2;return finish('Issue raised for '+team[owner])
 }
 const why=val('reply43').trim();
 if(a==='Reopen'){if(r.status!=='approved'||r.owner!==db.actor||!why)throw Error('Only the tester can reopen a reviewed test, with a reason.');r.status='returned';log43(r,'reopened',why);return finish('Test reopened')}
 if(r.status!=='submitted'||r.reviewer!==db.actor)throw Error('Only '+team[r.reviewer]+' can review a submitted test.');
 if(a==='Return'&&!why)throw Error('Say what needs changing.');
 r.status=a==='Approve'?'approved':'returned';log43(r,r.status,why);return finish(a==='Approve'?'Test approved':'Test sent back')
}
modules16.push({id:'X43',name:'Controls',body:body43,handle:handle43})
