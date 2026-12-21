'use strict';
const $=s=>document.querySelector(s), val=s=>$('#'+s).value;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 list:'M9 5h12M9 12h12M9 19h12M2 5l1 1 3-3M2 12l1 1 3-3M2 19l1 1 3-3',
 rec:'M4 5h16v14H4zM4 10h16M10 10v9M14 14l1.5 1.5L18 13',
 history:'M3 12a9 9 0 1 1 3 6M3 5v7h6M12 7v5l3 2',
 calendar:'M4 5h16v16H4zM8 3v4M16 3v4M4 10h16M8 14h2M14 14h2M8 17h2',
 plus:'M12 5v14M5 12h14',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',upload:'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5',
 building:'M5 21V3h11v18M3 21h18M16 10h4v11M9 7h3M9 11h3M9 15h3',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
 check:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
 idle:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',progress:'M12 3a9 9 0 1 0 9 9M12 3v9h9M16 4l1 1M20 8l-1-1',
 alert:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6M12 16v.5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',menu:'M4 6h16M4 12h16M4 18h16',x:'M6 6l12 12M18 6 6 18',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v6M12 7v.5',file:'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6M9 16h6',
 refresh:'M4 11a8 8 0 0 1 14-5l2 3M20 4v5h-5M20 13A8 8 0 0 1 6 18l-2-3M4 20v-5h5'
};
function ic(k,cl=''){return '<svg aria-hidden="true" class="'+cl+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
// Signed-in people cannot act for someone else, so "Switch to …" shows who the step is with instead of a button.
const b=(label,action,icon='',cl='')=>me4()!==null&&label.startsWith('Switch to ')?'<small>With '+esc(label.slice(10).replace(/^(preparer|reviewer)$/,'the $1'))+'</small>':'<button type="button" class="'+cl+'" data-do="'+action+'">'+(icon?ic(icon):'')+esc(label)+'</button>';
const opt=(v,l,sel)=>'<option value="'+esc(v)+'" '+(String(v)===String(sel)?'selected':'')+'>'+esc(l)+'</option>';
const options=(a,sel)=>a.map((l,i)=>opt(i,l,sel)).join('');
const short=i=>{const parts=team[i].split(' ');return parts[0]+(parts.length>1?' '+parts.at(-1)[0]+'.':'')};
const avatar=i=>'<span class="avatar av'+(i%5)+'">'+team[i].split(' ').slice(0,2).map(w=>w[0]).join('')+'</span>';
const person=(i,full=false)=>'<span class="person" title="'+esc(team[i])+'">'+avatar(i)+esc(full?team[i]:short(i))+'</span>';
const badge=s=>'<span class="badge s'+s+'">'+ic(['idle','progress','clock','check','lock','alert'][s])+states[s]+'</span>';
const shortDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}),longMonth=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const fmt=(date,month=false)=>(month?longMonth:shortDate).format(new Date(date+(month?'-01':'')+'T12:00Z'));
const pages=['Close checklist','Reconciliations','Activity log','Team workload','Close calendar','Inbox','Prepayments','Automations','Custom page','Close overview','Invoice review','My apps','Workpapers','GL analysis','Finance desk'];
const initial=JSON.parse($('#initial')?.textContent||'null');
const key=initial?.key||'meridian-close-v'+(document.documentElement?.dataset?.release||'9');
let book,db,temporary=false,cache=null;
try{cache=service4?service4.data:localStorage.getItem(key);book=decodeBook(cache)}catch{temporary=true}
if(!book)book=initial?{spaces:[initial.space],active:0}:defaultBook();
bindSpace(book.active);
Object.assign(paths,{flow:'M4 3h6v6H4zM14 15h6v6h-6zM7 9v5q0 4 4 4h3M14 3h6v6h-6zM10 6h4',people:'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2M17 4a4 4 0 0 1 0 7M19 15a5 5 0 0 1 3 5',inbox:'M3 14l3-10h12l3 10v6H3zM3 14h5l2 3h4l2-3h5'});
let page=9,entity=-1,tab=0,filter=-1,assigned=-1,q='',collapsed=new Set(),selected=null,staged=null,timer;
const month=()=>db.months[db.period];
const panel=$('#panel');
panel.addEventListener?.('cancel',e=>{if(board6&&$('#canvas6')){e.preventDefault();handle6('sc6Exit')}});
panel.addEventListener?.('close',()=>{excelChoice=null;staged=null;wpPending=null;draft9=null;draft16=null;stageGL10=input10=batch10=null});
function persist(){
 if(service4?.access?.role==='viewer'){temporary=true;return}
 guard39();sweep4(db,db.period);remember39();
 if(service4){queued4=good39;push4();return}

 try{
  if(localStorage.getItem(key)!==cache){location.reload();return}
  const saved=good39;localStorage.setItem(key,saved);cache=saved;temporary=false
 }catch{temporary=true}
}
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').style.display='block';timer=setTimeout(()=>$('#toast').style.display='none',3400)}
function finish(msg){persist();panel.close();render();toast(temporary?failure4||'Storage unavailable · this session only':msg)}
function clearFilters(){filter9=0;resetPlan();tab=0;q='';filter=assigned=-1;collapsed.clear()}
const scoped=()=>month().tasks.filter(t=>(entity<0||t.entity===entity)&&(page!==1||t.code));
const late=t=>t.phase!==3&&t.due<today();
const tabs=['All tasks','My work','In review','Blocked','Overdue','Variances'];
function test(t,i){return [true,(t.phase===2?reviewerNow(t):t.owner)===db.actor&&t.phase!==3,t.phase===2,taskStatus(month(),t)===4,late(t),!!unexplained(t)][i]}
function visible(){return scoped().filter(t=>test(t,tab)&&(filter<0||filter===taskStatus(month(),t))&&(assigned<0||t.owner===assigned||t.reviewer===assigned||second(t)===assigned)&&[t.name,t.code||'',entities[t.entity],team[t.owner],team[t.reviewer],t.proof].join(' ').toLowerCase().includes(q.toLowerCase().trim()))}
let contrast6=false;
try{contrast6=localStorage.getItem('meridian-contrast')==='more'}catch{}
function render(){
 if(watch14&&!active14())stop14();
 document.documentElement?.setAttribute('data-contrast',contrast6?'more':'standard');
 if(day&&!queueFor(member).some(t=>t.due===day&&(!planMode||t.phase<3)))day="";
 agents7(db);
 const all=scoped(),done=all.filter(t=>t.phase===3).length,pct=Math.round(100*done/(all.length||1));
 const count=i=>all.filter(t=>test(t,i)).length;
 const nav=(name,n,icon,active)=>b(name,n,icon,active?'on':'');
 $('#shell').innerHTML=`<aside><div class="logo"><svg viewBox="0 0 36 36" fill="none"><path d="M2 29V9l7-4v20z" fill="#a391ff"/><path d="M13 29V9l7-4v20z" fill="#d2c9ff"/><path d="M24 29V9l7-4v20z" fill="white"/></svg>Meridian</div>
 <button class="ws" data-do="settings">${ic('building')}<span>${esc(db.label)}</span>${ic('down')}</button>
 <button type="button" data-do="contrast6" aria-pressed="${contrast6}"><span class="contrastIcon6" aria-hidden="true">◐</span> High contrast <strong>${contrast6?'On':'Off'}</strong></button>
 <div class="cap">Close</div>${nav('Overview','nav:9','grid',page===9)}${nav('Finance desk','nav:14','grid',page===14)}${[0,1,13,12,6,5].map(i=>nav(pages[i],'nav:'+i,['list','rec','history','people','calendar','inbox','file'][i]||(i===13?'rec':'file'),page===i)).join('')}
 <div class="cap">Workspace</div>${nav('My apps','abHub','grid',page===11||page===8)}${nav('Invoice review','h7Invoices','search',page===10)}${nav('Journal reviews','h7Journals','check',page===7&&view4===4)}${nav('Automations','nav:7','flow',page===7&&view4!==4)}
 <details class="menu7" ${[2,3,4,8].includes(page)?'open':''}><summary>Team &amp; shortcuts</summary>${[3,4,2].map(i=>nav(pages[i],'nav:'+i,i===3?'people':i===4?'calendar':'history',page===i)).join('')}${studio().pages.map(p=>nav(p.name,'scPage:'+p.id,'grid',page===8&&custom===p.id)).join('')}${ab8('Create app','New','plus')}</details>
 <div class="foot">${b('Import trial balance','import','upload')}${b('Roll forward','roll','refresh')}${b('Workspace settings','settings','grid')}${b('How it works','help','info')}<div>${ic('lock')} ${service4?'Local worker':'Browser storage'}</div>${service4?.access?b('Sign out '+service4.access.login,'signOut','lock'):''}</div></aside>
 <main><header><div class="flex"><button class="plain" data-do="menu" id="menu" aria-label="Open menu">${ic('menu')}</button><select id="company7" aria-label="Filter by entity">${opt(-1,'All entities',entity)+options(entities,entity)}</select><span class="slash">/</span>${ic('calendar')}<select id="period" aria-label="Close period">${Object.keys(db.months).sort().reverse().map(p=>opt(p,fmt(p,true),db.period)).join('')}${opt('+','Roll forward…')}</select></div>
 <div class="flex"><button class="find7" data-do="h7Search" aria-label="Search Meridian">${ic('search')}<span>Search</span></button>${me4()===null?'<small class="crumb">Demo profile</small>':''}<div class="person">${avatar(db.actor)}${me4()===null?`<select id="actor" aria-label="Demo profile">${options(team,db.actor)}</select>`:`<span>${esc(team[db.actor])}</span>`}</div></div></header>
 <div class="content">${service4?.access?.role==='viewer'?'<div class="warn">Viewer · Local changes are temporary. Server saves are disabled.</div>':''}${failure4?'<div class="warn" role="alert">'+esc(failure4)+'</div>':''}${expired4?'<div class="warn">Your session ended. '+(queued4?'Your last changes are not saved yet. ':'')+'<a href="/" target="_blank" rel="noopener">Sign in again in a new tab</a>, then come back here to carry on.</div>':''}${temporary?'<div class="warn">Unsaved changes. Export a snapshot before you reload.</div>':''}
 <div class="heading"><div><h1>${page===8?esc(selectedPage()?.name):page===7&&view4===4?'Journal reviews':pages[page]}</h1><p>${page===6?esc(entities[ppEntity()]):entity<0?'All entities':esc(entities[entity])} · ${fmt(db.period,true)} · ${esc(db.label)}</p></div>
 <div class="tools">${header7()}</div></div>
 ${page===14?desk16():page===13?analysis11():page===12?workView9():page===11?apps8():page===9?overview7():page===10?invoices7():page>=7?studioView():page===6?prepayView():page===3?workView():page===4?calendarView():page===5?alertViewBody():page===2?'<div class="surface history">'+historyList()+'</div>':`<div class="stats"><div class="stat"><div class="ring" style="--v:${pct}%"><strong>${pct}%</strong></div><div><span>Approved</span><b>${done}</b> <small>of ${all.length}</small></div></div>
 ${[['clock','In review',2],['lock','Blocked',3],['alert','Variances',5]].map(([icon,l,i])=>'<div class="stat"><i>'+ic(icon)+'</i><div><span>'+l+'</span><b>'+count(i)+'</b></div></div>').join('')}</div>
 ${page===0?planSummary():''}<div class="tabs">${tabs.map((l,i)=>'<button class="'+(tab===i?'active':'')+'" data-do="tab:'+i+'">'+(page===1&&!i?'All accounts':l)+'<span>'+count(i)+'</span></button>').join('')}</div>
 <div class="pair toolbar"><label class="search">${ic('search')}<input id="query" aria-label="Search tasks" placeholder="Search tasks or accounts" value="${esc(q)}"></label>
 <div class="tools"><select id="assigned" aria-label="Assignee">${opt(-1,'All assignees',assigned)+options(team,assigned)}</select><select id="status" aria-label="Status">${opt(-1,'All statuses',filter)+options(states,filter)}</select></div></div><div id="rows"></div>`}
 </div></main>`;
 $('#menu')?.setAttribute('aria-label','Open menu');
 if(page<2)rows()
}
function rows(){
 const m=month(),data=visible();
 $('#rows').innerHTML=!data.length?'<div class="surface empty">'+(!scoped().length?(page?'Add a task with a GL account to start reconciling.':'Add your first close task.')+'<br><br>'+b('Add task','add','plus','primary'):'No matching tasks.<br><br>'+b('Clear filters','clear'))+'</div>':`<div class="surface scroll"><table class="${page?'accounts':'checklist'}"><thead><tr><th>${page?'Account':'Task'}</th>${page?'<th class="price">Ledger</th><th class="price">Workpaper</th><th class="price">Difference</th>':'<th class="who">Preparer</th><th class="who">Reviewer</th><th class="when">Due date</th>'}<th>Status</th></tr></thead><tbody>${entities.map((e,i)=>{
 const group=data.filter(t=>t.entity===i),done=group.filter(t=>t.phase===3).length;
 if(!group.length)return '';
 return '<tr class="group"><td colspan="5"><button data-do="group:'+i+'">'+ic(collapsed.has(i)?'right':'down')+e+'<small>'+done+' / '+group.length+'</small><span class="track"><i style="width:'+100*done/group.length+'%"></i></span></button></td></tr>'+(collapsed.has(i)?'':group.map(t=>`<tr class="row" data-do="open:${t.id}"><td><button>${ic(t.phase===3?'check':t.code?'rec':'file',t.phase===3?'ok':'')}${esc(page?t.code+' · '+(codes[t.code]||t.name):t.name)}</button>${page?'':'<span class="mobile">'+short(t.owner)+' · '+fmt(t.due)+'</span>'}</td>${page?[t.gl,t.source,gap(t)].map((n,k)=>'<td class="price '+(k===2&&n?'late':'')+'">'+gbp(n)+'</td>').join(''):'<td class="who">'+person(t.owner)+'</td><td class="who">'+person(t.reviewer)+'</td><td class="when '+(late(t)?'late':'')+'">'+fmt(t.due)+'</td>'}<td>${badge(taskStatus(m,t))}</td></tr>`).join(''))
 }).join('')}</tbody></table></div><div class="endline">Showing ${data.length} of ${scoped().length} · ${page?'Signed GBP · Difference = ledger less workpaper':'Select a task to view evidence, dependencies and sign-offs.'}</div>`
}
function events(id){return month().history.filter(h=>id?h.id===id:entity<0||!h.id||findTask(month(),h.id)?.entity===entity)}
function historyList(id){
 return events(id).map(h=>{
 const t=findTask(month(),h.id);
 return '<div class="log">'+(!id&&t?b(entities[t.entity]+' · '+t.name,'open:'+t.id,'','link')+'<br>':'')+'<strong>'+esc(team[h.who]||h.who)+'</strong> · '+esc(h.msg)+'<small>'+new Date(h.at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})+'</small></div>'
 }).join('')||'<p>No activity yet.</p>'
}
function show(title,body){
 panel.innerHTML='<div class="panelHead pair"><strong>'+esc(title)+'</strong><button type="button" class="plain" data-do="close" aria-label="Close">'+ic('x')+'</button></div><div class="panelBody">'+body+'<div class="error" role="alert"></div></div>';
 if(!panel.open)panel.showModal();panel.scrollTop=0
}
const input=(id,name,v='',extra='')=>'<label>'+esc(name)+'<input id="'+id+'" value="'+esc(v)+'" '+extra+'></label>';
const area=(id,name,v='',extra='')=>'<label>'+name+'<textarea id="'+id+'" maxlength="1800" '+extra+'>'+esc(v)+'</textarea></label>';
function task(id){
 excelChoice=null;
 selected=id;
 const t=findTask(month(),id),mine=db.actor===t.owner,reviewer=db.actor===reviewerNow(t),block=waiting(month(),t).length,editable=mine&&t.phase<2,disable=editable?'':'disabled';
 const role=t.phase>=2?reviewerNow(t):t.owner;
 show(entities[t.entity]+' · '+fmt(db.period,true),`
 <div class="pair">${badge(taskStatus(month(),t))}${t.phase<2&&!t.case12?b('Edit task','edit','','link'):''}</div>
 <h2>${esc(t.name)}</h2><div class="guide7"><strong>${t.phase===3?'Complete':role===db.actor?'Your next step':'Next for '+esc(team[role])}</strong><p>${esc(tip7(t))}</p>${t.phase!==3&&role!==db.actor?b('Switch to '+team[role],'switch:'+role,'','link'):ppPending(t)?h7('Review invoices','Pending:'+t.entity,'file','link'):block?b('Open first dependency','open:'+waiting(month(),t)[0].id,'right','link'):''}</div><p>${esc(t.desc)}</p>
 <div class="cols"><div><small>Preparer</small>${person(t.owner,true)}</div><div><small>Reviewer</small>${person(t.reviewer,true)}${t.first44?'<small>Reviewed '+fmt(day39(t.first44.at))+'</small>':''}</div>${second(t)===null?'':`<div><small>Second reviewer</small>${person(t.reviewer2,true)}</div>`}</div>
 <p class="${late(t)?'late':''}">Due ${fmt(t.due)} ${t.due.slice(0,4)} · BD${t.bd>0?'+':''}${t.bd}</p>
 <div class="tools taskTools"><small>${duration(t.prepMins)} prep · ${duration(t.reviewMins)} review</small>${t.phase<3?b('Reassign','delegate:'+t.id,'','link')+b(t.escalation?'Clear flag':'Escalate','escalate:'+t.id,'','link'):''}</div>
 ${t.escalation?'<p class="warn">'+esc(t.escalation)+'</p>':''}
 ${t.deps.length?'<h3>Dependencies</h3>'+t.deps.map(k=>{const d=findTask(month(),k);return '<div>'+b((d.entity===t.entity?'':entities[d.entity]+' · ')+d.name,'open:'+k,d.phase===3?'check':'lock','link')+'</div>'}).join(''):''}
 ${block?'<p>All dependencies must be approved before submission.</p>':''}
 <div class="box"><h3>${t.code? t.code+' · '+esc(codes[t.code]||t.name):'Supporting evidence'}</h3>
 ${t.code?'<div class="cols">'+input('gl','Ledger (£)',amount(t.gl),disable)+input('source','Workpaper (£)',amount(t.source),(t.pp||t.map9||t.link9||t.feed35)?'disabled':disable)+'</div><div class="pair"><small>Difference</small><strong id="difference" class="'+(unexplained(t)?'late':'')+'">'+gbp(gap(t))+'</strong></div>':''}
 ${t.code?itemsBox26(t):''}
 ${t.code?feedBox35(t,editable):''}
 ${t.case12?caseNote12(t):""}
 ${ppEvidence(t)}
 ${ppPending(t)?'<p class="warn">Review pending invoices before submission.</p>':''}
 ${t.code?b(t.link9?'View linked records':t.map9?'View Excel mapping':'Open workpaper','w9Open:'+t.id,'file'):''}
 ${t.code&&editable&&!t.map9&&!t.link9&&!t.feed35?excelTools(t):''}
 ${area('proof','Workpaper reference or note',t.proof,(t.pp||t.map9||t.link9||t.feed35)?'disabled':disable)}
 ${t.code&&t.auto?'<p>Exact matches with evidence go to review automatically once dependencies clear.</p>':''}
 ${editable?'<div class="tools">'+b('Save evidence','save','','primary')+(!block&&!t.pending9?b('Submit for review','submit'):'')+'</div>':''}</div>
 <div class="tools">
 ${mine&&!t.phase&&!block?b('Start task','start'):''}
 ${reviewer&&t.phase===2?b(second(t)!==null&&!t.first44?'Pass to '+team[t.reviewer2]:'Approve','approve','check','primary')+b('Request changes','return'):''}
 ${mine&&t.phase>=2?b('Reopen','reopen'):''}
 
 ${t.phase===3&&!mine?b('Switch to '+team[t.owner]+' to reopen','switch:'+t.owner,'','link'):''}
 </div>
 ${requestsBox42(t)}
 ${pointsBox38(t)}
 <div class="section"><h3>Activity & notes</h3></div>
 ${area('comment','Add a note as '+team[db.actor])}${b('Add note','comment')}
 ${historyList(id)}`)
}
function edit(id){
 selected=id;
 const t=findTask(month(),id)||{entity:Math.max(0,entity),owner:db.actor,reviewer:(db.actor+1)%team.length,code:0,auto:true,bd:1,deps:[]};
 show(id?'Edit task':'Add task',`<h2>${fmt(db.period,true)}</h2>
 ${input('title','Task name',t.name,'maxlength="110"')}
 ${area('desc','Instructions',t.desc)}
 <label>Entity<select id="company">${options(entities,t.entity)}</select></label>
 <div class="cols"><label>Preparer<select id="prep">${options(team,t.owner)}</select></label><label>Reviewer<select id="review">${options(team,t.reviewer)}</select></label></div>
 <label>Second reviewer<select id="review2">${opt('','None',t.reviewer2??'')+options(team,t.reviewer2??-1)}</select></label>
 <label>Reconciliation account<select id="account">${opt(0,'None · manual task',t.code)+Object.entries(codes).map(([k,v])=>opt(k,k+' · '+v,t.code)).join('')+opt(-1,'Other account…',t.code&&!codes[t.code]?-1:0)}</select></label>
 <div id="customCode" ${t.code&&!codes[t.code]?'':'hidden'}>${input('otherCode','GL account number',t.code&&!codes[t.code]?t.code:'','inputmode="numeric" maxlength="10"')}</div>
 <label><input type="checkbox" id="auto" ${t.auto?'checked':''}> Auto-submit exact matches for review</label>
 ${id?'<small>Changing company or account clears this task’s evidence and balances.</small>':''}
 <div class="cols">${input('prepMins','Preparation (min)',t.prepMins??30,'type="number" min="1" max="1440"')}${input('reviewMins','Review (min)',t.reviewMins??15,'type="number" min="1" max="1440"')}</div>
 ${input('bd','Business days from month end',t.bd,'type="number" min="-25" max="25"')}
 <small id="duedate">Due ${fmt(deadline(db.period,t.bd))}</small><p>BD0 is the last business day. Weekends and England and Wales bank holidays from December 2026 to December 2029 are excluded.</p>
 <h3>Wait for approval of</h3><div class="deps">${month().tasks.filter(d=>d.id!==id).map(d=>'<label><input type="checkbox" name="dep" value="'+d.id+'" '+(t.deps.includes(d.id)?'checked':'')+'> '+entities[d.entity]+' · '+esc(d.name)+'</label>').join('')}</div>
 <br>${b(id?'Save changes':'Create task','configure','','primary')}`)
}
function download(){
 const data=page===2?[['Period','Timestamp','Profile','Entity','Task','Event'],...events().map(h=>{const t=findTask(month(),h.id);return [db.period,h.at,team[h.who]||h.who,entities[t?.entity],t?.name,h.msg]})]:
 [['Period','Company','Task','Preparer','Reviewer','Due','Status','Dependencies','Account','Ledger GBP','Workpaper GBP','Difference GBP','Evidence'],...visible().map(t=>[db.period,entities[t.entity],t.name,team[t.owner],reviewerNames(t),t.due,states[taskStatus(month(),t)],t.deps.map(id=>findTask(month(),id).name).join(' / '),t.code||'',amount(t.gl),amount(t.source),amount(gap(t)),t.proof])];
 const safe=x=>{let s=String(x??'');if(/^\s*[=+@-]/.test(s)&&!/^[-+]\d+(\.\d+)?$/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(r=>r.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'}));
 const a=document.createElement('a');a.href=href;a.download=pages[page]+'-'+db.period+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),3000)
}
function importBox(){
 staged=null;show('Import trial balance',`<h2>${fmt(db.period,true)}</h2><p>Choose a Meridian V30 Group TB CSV. The first column must be Account, followed by company names. Use signed GBP. Only mapped reconciliations are updated across all entities.</p>
 ${b('Download TB template','trialTemplate','download')}
 <label>CSV file<input type="file" id="file" accept=".csv,text/csv"></label>
 <p>Check the period before applying. A changed balance reopens signed work and dependent approvals. Blank amounts and unmatched accounts retain their existing balances.</p>
 <div id="preview"></div>`)
}
async function preview(){
 staged=null;$('#preview').innerHTML='';$('.error').textContent='';
 const file=$('#file').files[0];if(!file)return;
 try{
  if(file.size>5000000)throw Error('Choose a CSV up to 5 MB.');
  const text=await file.text(),rows=groupRows37(text),data=stageTB(month(),db.period,text,file.name,rows.length>0);
  if($('#file')?.files[0]!==file)return;
  staged={data,rows,name:file.name};
  const changed=data.filter(([t,g])=>g!==t.gl);
  $('#preview').innerHTML='<h3>'+data.length+' matched · '+changed.length+' changed</h3><p>'+(month().tasks.filter(t=>t.code).length-data.length)+' reconciliations left unmatched.</p>'+changed.map(([t,g])=>'<div class="log">'+entities[t.entity]+' · '+t.code+'<br>'+gbp(t.gl)+' → '+gbp(g)+'</div>').join('')+(changed.length?'<br>'+b('Apply to '+fmt(db.period,true),'apply','','primary'):'')+offer37(rows,file.name)
 }catch(e){error(e)}
}
function error(e){const el=$('.error');if(el){el.textContent=e.message;el.scrollIntoView({block:'nearest'})}else toast(e.message)}
function action(cmd){
 const [a,x]=cmd.split(':'),i=Number(x),m=month(),t=findTask(m,selected),who=db.actor;
 if(a==='xlPreview')return previewCell();
 if(a==='xlUse')return applyCell().catch(error);
 if(a.startsWith('pp')||a==='backing'||a==='reuse')return v3Action(a,x);
 if(a==='contrast6'){
  contrast6=!contrast6;
  try{localStorage.setItem('meridian-contrast',contrast6?'more':'standard')}catch{}
  render();toast(contrast6?'High contrast on':'Standard contrast on');return
 }
 if(a==='menu')return $('aside').classList.toggle('show');
 $('aside').classList.remove('show');
 if(a.startsWith('ab'))return handle8(a,x);
 if(['glWatch','glResults','glStop14','glCheck14','glRead14'].includes(a))return handle14(a,x).catch(error);
 if(service4?.access&&['deskLab','newSpace','makeSpace'].includes(a))throw Error('Workspace switching is restricted.');
 if(a==='signOut')return signOut4().catch(error);
 if(a.startsWith('missing37'))return handleMissing37(a.slice(9));
 if(a.startsWith('feed35'))return handleFeed35(a.slice(6),x);
 if(a.startsWith('desk'))return handle15(a,x).catch(error);
 if(a.startsWith('gl'))return handle10(a,x).catch(error);
 if(a.startsWith('w9'))return handle9(a,x).catch(error);
 if(a.startsWith('h7'))return handle7(a,x);
 if(a.startsWith('sc'))return handle4(a,x);
 if(a==='nav'||a==='entity'){if(a==='nav'&&i===14)view16=modules16.findIndex(m=>m.id==="X30")+1;lastReceipt='';search4='';if(a==='entity'&&page===13)reset11(ui11.p);if(a==='nav'){page=i;if(page===7)view4=0;if(page===9){homeScope7='mine';more7=false}}else entity=i;clearFilters();return render()}
 if(a==='tab'){clearFilters();tab=i;return render()}
 if(a==='clear'){clearFilters();return render()}
 if(a==='group'){collapsed.has(i)?collapsed.delete(i):collapsed.add(i);return rows()}
 if(a==='close')return panel.close();
 if(a==='open')return task(i);
 if(a==='switch'){actAs(i);persist();render();return task(selected)}
 if(a==='add'||a==='edit')return edit(a==='add'?0:selected);
 if(a==='configure'){
  const bd=Number(val('bd'));
  if(!val('bd')||!Number.isInteger(bd)||Math.abs(bd)>25)throw Error('Choose a whole number from −25 to 25.');
  const prepMins=+val('prepMins'),reviewMins=+val('reviewMins');
  if(![prepMins,reviewMins].every(n=>Number.isInteger(n)&&n>=1&&n<=1440))throw Error('Use whole minutes between 1 and 1,440.');
  const code=+val('account')===-1?val('otherCode').trim():val('account');
  if(+val('account')===-1&&!/^[1-9]\d{0,9}$/.test(code))throw Error('Use a GL number with 1–10 digits and no leading zero.');
  const fields={prepMins,reviewMins,name:val('title').trim(),desc:val('desc').trim(),entity:+val('company'),owner:+val('prep'),reviewer:+val('review'),reviewer2:val('review2')?+val('review2'):null,code:+code,auto:$('#auto').checked,bd,due:deadline(db.period,bd),deps:[...document.querySelectorAll('[name=dep]:checked')].map(d=>+d.value)};
  const row=configure(m,who,fields,selected);
  clearFilters();if(entity!==-1)entity=row.entity;if(!row.code)page=0;
  return finish(selected?'Task updated':'Task added')
 }
 if(a==='save'||a==='submit'){
  const money=id=>val(id).trim()===''?null:pennies(val(id));
  const gl=t.code?money('gl'):null,source=t.code?money('source'):null,proof=val('proof').trim();
  if(a==='submit'&&(!proof||(t.code&&(gl===null||source===null||unexplained({...t,gl,source})!==0))))throw Error('Add evidence, then clear the difference or explain all of it with open items.');
  const applied=excelChoice?.applied;
  if(applied&&applied.proof===proof&&applied.value!==source)throw Error('The figure has changed since you read it from Excel. Update the evidence reference or preview the cell again.');
  if(a==='submit'&&t.pending9)throw Error('Resolve all linked app records before sign-off.');
  if(a==='submit'&&stale31(t))throw Error('Bank matching changed. Update this reconciliation from Cash matching first.');
  if(a==='submit'&&stale41(t))throw Error(stale41(t)+' Update it from Matching first.');
  if(a==='submit'&&stale35(t))throw Error(stale35(t)+' Update it from the schedules first.');
  if(a==='submit'&&ppPending(t))throw Error('Review outstanding invoices first.');
  const attached=applied&&applied.proof===proof&&applied.value===source;
  if(attached){
   t.mapping={ref:applied.ref,sheet:applied.sheet};
   t.files??=[];if(!t.files.some(f=>f.id===applied.id))t.files.push(applied);
   note(m,t,who,'Workbook saved · '+proof+' · '+gbp(source))
  }
  saveEvidence(m,t,who,gl,source,proof);
  if(attached)t.activeFile=applied.id;
  if(a==='submit'&&t.phase!==2)act(m,t,who,'submit');
  if(t.phase===2){persist();render();task(t.id);$('.panelBody h2').insertAdjacentHTML('afterend','<p class="badge s3">Submitted · awaiting '+team[reviewerNow(t)]+'</p>');return}
  return finish('Evidence saved')
 }
 if(a==='approve'&&stale31(t))throw Error('Bank matching changed after submission. Return this reconciliation to the preparer.');
 if(a==='approve'&&stale41(t))throw Error(stale41(t)+' Return it to the preparer.');
 if(a==='approve'&&stale35(t))throw Error(stale35(t)+' Return it to the preparer.');
 if(a==='approve'||a==='start'){act(m,t,who,a);return finish(a==='approve'?'Approved · dependencies updated':'Task started')}
 if(a==='return'||a==='reopen')return show(a==='return'?'Request changes':'Reopen task','<h2>'+esc(t.name)+'</h2><p>Dependent sign-offs will reopen if necessary.</p>'+area('reason','Reason')+b('Confirm','reason:'+a,'','primary'));
 if(a==='reason'){act(m,t,who,x,val('reason').trim());return finish('Returned to preparer')}
 if(a==='comment'){
  if($('#proof')&&!$('#proof').disabled&&(val('proof')!==t.proof||(t.code&&(val('gl')!==amount(t.gl)||val('source')!==amount(t.source)))))throw Error('Save your evidence before adding a note.');
  if(!val('comment').trim())throw Error('Enter a note first.');
  note(m,t,who,val('comment').trim());persist();render();
  $('#comment').value='';$('#comment').closest('label').parentNode.querySelectorAll('.log').forEach(el=>el.remove());$('.panelBody').insertAdjacentHTML('beforeend',historyList(t.id));$('.error').textContent='';return
 }
 if(a==='export')return download();
 if(a==='import')return importBox();
 if(a==='apply'&&staged){
  note(m,null,who,'Imported '+staged.name+' · '+staged.data.length+' balances');
  for(const [row,g] of staged.data){saveEvidence(m,row,who,g,row.source,row.proof,true);delete row.glSync12}
  const {rows,name}=staged;staged=null;page=1;entity=-1;clearFilters();finish('Balances refreshed');
  if(offer37(rows,name)&&listed37(missing37.found,prefixes37()).length)openMissing37(missing37.found,name);
  return
 }
 if(a==='roll'){
  const p=nextPeriod(db.period);
  return show('Roll forward','<h2>'+fmt(p,true)+'</h2><p>Copy '+m.tasks.length+' tasks across all entities, including instructions, assignments, matching rules and dependencies. Due dates move with the month, using the business-day calendar.</p><p>Original evidence and approvals stay in '+fmt(db.period,true)+'. Excel ranges follow their roll settings. The last file is for reference only. Linked apps wait for new records. Confirmed prepayments are recalculated for the new period. Other balances reset.</p>'+(db.months[p]?b('Open existing month','next'):b('Create '+fmt(p,true),'next','refresh','primary')))
 }
 if(a==='next'){lastReceipt='';
  const p=nextPeriod(db.period);
  if(!db.months[p]&&m.tasks.some(ppPending))throw Error('Review or exclude outstanding expense invoices before rolling forward.');
  if(!db.months[p]){db.months[p]=roll(m,p);note(db.months[p],null,who,'Rolled forward from '+db.period)}
  const keepPp=page===6,company=ppEntity();db.period=p;page=keepPp?6:page===12?12:0;entity=-1;clearFilters();if(keepPp)ppCompany=company;return finish(fmt(p,true)+' opened')
 }
 if(a!=='help')return planAction(a,i,x);
 if(a==='help')return show('How it works',`<h2>Try the month-end close</h2>
 <p>Choose Workspace settings to create a new group with your own companies, team and starting month. Select a property template or start from scratch. To keep a portable offline copy including all original files, use Export snapshot. Keep this file private.</p>
 <p>Team workload shows estimated time on open tasks. Reassign preparation or review without changing evidence. Select a date in Close calendar to see deadlines, or export calendar events with a reminder the day before. Calendar exports are snapshots and will not update automatically.</p>
 <p>The inbox recalculates alerts when you open the app or make changes. Escalate a blocker to flag it for the close lead. Profiles are simulated.</p>
 <h3>General ledger</h3><p>Open GL analysis and try the sample ledger. Check the preview and confirm. Under Variances, open Repairs to trace its £27,500 increase. Under Flags, compare vouchers AP-203 and AP-204 and assign an investigation. Ledger imports use complete company months and do not change your closing balances.</p>
 <h3>Prepayments</h3><p>In December, choose Try 4 sample invoices. Check each proposed date range against its invoice. Confirm future cover and exclude current expenses. Use the original expense amount after any recoverable VAT. Ambiguous items require manual review. The schedule stores the unexpired cost at each month end. The draft journal assumes the invoice was fully expensed and earlier adjustments remain posted. Check the current ledger separately.</p>
 <h3>1. In Demo group, resolve a difference</h3><p>Open December’s Ancoats Estates bank reconciliation as Darcy. The sample statement shows £184,000 against £184,250 in the ledger. Go to Workpapers and choose Try the bank example. Review the two ranges and confirm the company, period and sign. Save the workbook to send the matched balance for review.</p>
 <h3>2. Review the evidence</h3><p>Switch to Maya Patel in the task and approve or request changes. Use the profile menu to return to Darcy. For manual work, add a reference and submit. Blocked tasks unlock when all prerequisites are approved.</p>
 <h3>3. Refresh balances</h3><p>Import a Group TB CSV. A changed ledger balance invalidates prior sign-off and any dependent approvals. Exact matches with evidence can go back for review. Matching only checks amounts. As the preparer, open Read balance from Excel to preview one saved numeric cell from an .xlsx workpaper. Use the selected balance, then save evidence. Formula values come from the last Excel save. The sheet and cell are suggested in the next period.</p>
 <h3>4. Start the next month</h3><p>Roll forward the template or export the filtered list and activity log separately.</p>
 <div class="box"><h3>Private prototype</h3><p>Demo profiles simulate different roles. Data remains on this computer unless a connector is enabled or you export it. Use one tab and sample data. See Automations and Connections for the intake and AI settings. Profiles are simulated. No payments or postings are made. The local log can be edited outside this app.</p></div>`)
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do]');
 if($('aside').classList.contains('show')&&!e.target.closest('aside')){$('aside').classList.remove('show');return}
 if(target)try{action(target.dataset.do)}catch(err){error(err)}
 else if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()
});
document.addEventListener('change',e=>{
 const {id,value:v}=e.target;
 if(id==='glPeriod'){reset11(v);render();return}
 if(id==='glRule'||id==='glUser'){ui11[id==='glRule'?'rule':'user']=v;return refresh11()}
 if(id==='invoice16')return handle16('deskFile').catch(error);
 if(id==='glUpload')return file10(e.target.files[0]);
 if(/^match41[01]$/.test(id))return file41(+id.at(-1),e.target.files[0]);
 if(id==='file42')return file42(e.target.files[0]);
 if(id==='file40')return file40(e.target.files[0]);
 if(id==='glTBFile')return tbFile36(e.target.files[0]).catch(error);
 if(id==='glFielde'){$('#glCodes').innerHTML=companyMap10(input10,+v);return}
 if(id==='glSheet')return file10(input10.file,+v);
 if(id==='glFiles'){batch10=null;$('#glBatchResult').innerHTML='';return}
 if(id.startsWith('w9'))return change9(id,e.target);
 if(id==='filter8'){appFilter8=v;$('#data8').innerHTML=table8(selectedPage());return}
 if(id==='review8'){$('#roles8').hidden=v!=='yes';return}
 if(/^type8[0-9]+$/.test(id)){try{config8('abType',id.slice(5))}catch(err){error(err)}return}
 if(id.startsWith('in8')&&activeApp8()){update8();return}
 if(id==='company7')return action('entity:'+v);
 if(editSwitch4(id,v))return;
 if(id==='ppCompany'){ppCompany=+v;ppTab=0;return render()}
 if(id==='account'){$('#customCode').hidden=v!=='-1';return}
 if(id==='xlFile')return pickExcel();
 if(id==='xlSheet')return excelStatus('Preview this sheet before applying.');
 if(id==='workFile')return checkWork();
 if(id==='file')return preview();
 if(id==='member'){member=+v;day='';return render()}
 if(id==='planMode'){planMode=+v;day='';return render()}
 if(id==='space')return goSpace(+v);
 if(id==='period'){if(v!=='+')reset11(v);lastReceipt='';if(v==='+'){e.target.value=db.period;return action('roll')}db.period=v;clearFilters()}
 else if(id==='actor')actAs(+v);
 else if(id==='assigned')assigned=+v;
 else if(id==='status')filter=+v;
 else return;
 persist();render()
});
document.addEventListener('input',e=>{
 const id=e.target.id;
 if(id==='glFind'){ui11.search=e.target.value;return refresh11()}
 if(id==='find8'){search4=e.target.value;$('#data8').innerHTML=table8(selectedPage());return}
 if(id.startsWith('in8')&&activeApp8()){update8();return}
 if(id.startsWith('w9Ref'))return resetPreview9();
 if(id==='search7'){$('#results7').innerHTML=results7(e.target.value);return}
 if(id==='say5'){prompts5.set(studio().id,e.target.value);$('#issue5').textContent='';return}
 if(id==='xlRef'||id==='gl'||id==='source')excelStatus('');
 if(['start','end','net','posted'].includes(id)&&$('#calculation'))calcPreview();
 if(/^colN[0-9]+$/.test(id)&&$('#metric4'))$('#metric4').options[1+Number(id.slice(4))].textContent=e.target.value||'Unnamed field';
 if(id==='find4'){search4=e.target.value;$('#grid4').innerHTML=clientTable();return}
 if(id==='query'){q=e.target.value;collapsed.clear();rows()}
 if(id==='bd')$('#duedate').textContent=Math.abs(+val(id))<=25&&Number.isInteger(+val(id))?'Due '+fmt(deadline(db.period,+val(id))):'Choose a valid offset';
 if(id==='gl'||id==='source'){
  let n=null;try{n=pennies(val('gl'))-pennies(val('source'))}catch{}
  $('#difference').textContent=gbp(n);$('#difference').classList.toggle('late',!!n)
 }
});
// Ledger lines are fetched before the first screen, so no check ever runs on a ledger that is still loading.
function start10(){render();remember39();watch4()}
if(unread10(book).length){
 $('#shell').innerHTML='<main><p class="intro9" role="status">Loading ledgers…</p></main>';
 fill10(book).then(start10,e=>{$('#shell').innerHTML='<main><p class="warn" role="alert">The ledgers could not be loaded, so nothing is shown. '+esc(e.message)+' Reload to try again.</p></main>'})
}else start10();
if(typeof window!=='undefined'&&!service4)window.setInterval(()=>{
 if(!panel.open&&sweep4(db,db.period).length){persist();render()}
},60000);
