'use strict';
// Information requests: one person asks another for a document or an answer by a working day, and accepts it or sends it back.
// db.requests42 rows use the shared review-record shape, so worker.cjs applies the same rules: owner answers, reviewer asked and accepts.
// {uid,e,p,title,detail,bd,due,task,repeat,from,answer,files,owner,reviewer,status:'draft'|'submitted'|'returned'|'approved'|'cancelled',history}
const requests42=()=>(db.requests42||[]).filter(r=>r.p===db.period&&scope16().includes(r.e));
const waiting42=r=>['draft','returned'].includes(r.status);
const label42=r=>({draft:'Waiting for answer',returned:'Sent back',submitted:'Answered',approved:'Accepted',cancelled:'Cancelled'})[r.status];
const late42=r=>waiting42(r)&&r.due<today();
const mine42=r=>waiting42(r)&&r.owner===db.actor||r.status==='submitted'&&r.reviewer===db.actor;
const repeat42=()=>{const p=previous10(db.period);return (db.requests42||[]).filter(r=>r.p===p&&r.repeat&&r.status!=='cancelled'&&scope16().includes(r.e)&&!db.requests42.some(x=>x.p===db.period&&x.from===r.uid))};
let filter42=0,import42=null;
const log42=(r,status,reason='')=>{r.history=[...r.history||[],{at:new Date().toISOString(),by:db.actor,status,reason}];const t=r.task&&findTask(month(),r.task);note(month(),t||null,db.actor,'Request '+status+' · '+r.title+(reason?' · '+reason:''))};
function new42(p,{e,title,detail='',owner,reviewer,bd,task=null,repeat=false,from=null}){
 title=String(title??'').trim();detail=String(detail??'').trim();
 if(!title||title.length>160)throw Error('Say what you need, in up to 160 characters.');
 if(!entities[e]||!team[owner]||!team[reviewer]||owner===reviewer)throw Error('Choose a company and someone else to ask.');
 return {uid:id4(),e,p,title,detail:detail.slice(0,1800),bd,due:deadline(p,bd),task,repeat,from,answer:'',files:[],owner,reviewer,status:'draft',history:[]}
}
function form42(taskId=0){
 const t=taskId?findTask(month(),taskId):null,tasks=scoped();
 show('Ask for information',`<h2>${fmt(db.period,true)}</h2>${input('title42','What do you need?','','maxlength="160" placeholder="Signed lease for Unit 4"')}${area('detail42','Details','')}
 <div class="cols">${pick4('company42','Company',Object.fromEntries(scope16().map(e=>[e,entities[e]])),t?.entity??scope16()[0])}<label>Ask<select id="to42">${team.map((n,i)=>i===db.actor?'':opt(i,n)).join('')}</select></label></div>
 ${input('due42','Due · a working day such as BD+3, or a date','BD+3')}
 <label>For task<select id="task42">${opt(0,'None',t?.id||0)+tasks.map(k=>opt(k.id,entities[k.entity]+' · '+k.name,t?.id)).join('')}</select></label>
 <label class="ack9"><input id="repeat42" type="checkbox"><span>Ask again every month</span></label>${btn15('Send request','X42Send','check','primary')}`)
}
function open42(r){
 const answer=waiting42(r)&&r.owner===db.actor,decide=r.status==='submitted'&&r.reviewer===db.actor,t=r.task&&findTask(month(),r.task);
 show('Request · '+entities[r.e],`<div class="wp9"><h2>${esc(r.title)}</h2><p class="${late42(r)?'late':''}">${label42(r)} · due ${fmt(r.due)} · ${esc(team[r.reviewer])} asked ${esc(team[r.owner])}</p>
 ${r.detail?`<p>${esc(r.detail)}</p>`:''}${t?b(t.name,'open:'+t.id,'right','link'):''}
 ${r.history.filter(h=>h.reason).map(h=>`<div class="log"><small>${esc(team[h.by])} · ${esc(h.status)} · ${esc(h.at.slice(0,10))}</small><p>${esc(h.reason)}</p></div>`).join('')}
 ${r.files.map((f,i)=>answer?`<label class="ack9"><input id="keep42${i}" type="checkbox" checked><span>Keep ${esc(f.name)}</span></label>`:btn15(f.name,'X42File:'+r.uid+'|'+i,'download','link')).join('')}
 ${answer?`${area('answer42','Your answer',r.answer)}<label>Files · up to 25 MB each<input id="files42" type="file" multiple></label>${btn15('Send answer','X42Answer:'+r.uid,'check','primary')}`:r.answer?`<h3>Answer</h3><p>${esc(r.answer)}</p>`:''}
 ${decide?`${area('reply42','What is missing, if you are sending it back')}<div class="tools">${btn15('Send back','X42Return:'+r.uid)}${btn15('Accept','X42Accept:'+r.uid,'check','primary')}</div>`:''}
 ${waiting42(r)&&r.reviewer===db.actor?btn15('Cancel request','X42Cancel:'+r.uid,'x','link'):''}</div>`)
}
const table42=list=>table11(['Request','Asked of','Asked by','Due','Status',''],list.map(r=>`<tr><td>${esc(r.title)}<small>${esc(entities[r.e])}${r.files.length?' · '+r.files.length+' file'+(r.files.length>1?'s':''):''}</small></td><td>${esc(team[r.owner])}</td><td>${esc(team[r.reviewer])}</td><td class="${late42(r)?'late':''}">${fmt(r.due)}</td><td>${label42(r)}</td><td>${btn15('Open','X42Open:'+r.uid,'right','link')}</td></tr>`).join(''));
function body42(){
 const all=requests42().sort((a,b)=>a.due.localeCompare(b.due)),groups=[all.filter(mine42),all.filter(r=>waiting42(r)||r.status==='submitted'),all.filter(r=>['approved','cancelled'].includes(r.status))],due=repeat42(),list=groups[filter42];
 return `<div class="intro9 pair"><div><strong>Information requests</strong><p>Ask someone for a document or an answer, with a due date, and accept it or send it back. Useful for auditor lists and for chasing support during close.</p></div><div class="tools">${btn15('Import list','X42Import','upload')}${btn15('Export','X42CSV','download')}${btn15('New request','X42New','plus','primary')}</div></div>
 ${due.length?`<div class="pair intro9"><p>${due.length} monthly request${due.length>1?'s':''} not sent yet.</p>${btn15('Send '+(due.length>1?'them':'it'),'X42Repeat','refresh')}</div>`:''}
 <div class="tabs">${['For me','Open','Done'].map((l,i)=>btn15(l+' '+groups[i].length,'X42Filter:'+i,'',i===filter42?'active':'')).join('')}</div>
 <div class="surface">${list.length?table42(list):'<div class="empty">Nothing here.</div>'}</div>`
}
function requestsBox42(t){
 const list=(db.requests42||[]).filter(r=>r.p===db.period&&r.task===t.id&&r.status!=='cancelled');
 if(t.phase===3&&!list.length)return '';
 return `<div class="section"><h3>Information requests</h3></div>${list.map(r=>`<div class="pair log"><span>${esc(r.title)}<small>${label42(r)} · ${esc(team[r.owner])}</small></span>${btn15('Open','X42Open:'+r.uid,'right','link')}</div>`).join('')}${t.phase<3?btn15('Ask for information','X42New:'+t.id,'plus','link'):''}`
}
// CSV or Excel list, such as an auditor's. All rows are checked before any is added.
function plan42(input,p,who,century){
 const {header,rows}=grid10(input),at=names=>header.findIndex(h=>names.includes(norm40(h))),col={title:at(['request','item','information required','document','title']),company:at(['company','entity']),to:at(['from','ask','owner','responsible','assigned to','client contact']),due:at(['due','due date','deadline']),detail:at(['details','description','notes'])};
 if(col.title<0||col.to<0||col.due<0||col.company<0&&entities.length>1)throw Error('Use the columns Request, Company, From and Due. Details is optional.');
 if(rows.length>500)throw Error('Use up to 500 rows.');
 const out=[],errors=[],find=(list,v,what)=>{const i=list.findIndex(x=>norm40(x)===norm40(v));if(i<0)throw Error(what+' "'+v+'" is not in this workspace.');return i};
 rows.forEach((r,i)=>{try{out.push(new42(p,{title:r[col.title],detail:col.detail<0?'':r[col.detail],e:col.company<0?0:find(entities,r[col.company]??'','company'),owner:find(team,r[col.to]??'','person'),reviewer:who,bd:due40(r[col.due],p,century)}))}catch(e){errors.push('Row '+(i+2)+': '+e.message)}});
 return {out,errors}
}
async function file42(file){
 const token=import42;if(!token||!file)return;
 try{
  if(!/\.(csv|xlsx)$/i.test(file.name)||file.size>5e6)throw Error('Use .csv or .xlsx up to 5 MB.');
  const x=/\.xlsx$/i.test(file.name)?await xlsxGrid10(await file.arrayBuffer()):{input:delimited10(await file.text())};
  if(token!==import42||!panel.open)return;
  const r=plan42(x.input,token.p,db.actor,x.century);token.out=r.errors.length?null:r.out;
  $('#preview42').innerHTML=r.errors.length?`<div class="warn"><strong>Nothing imported.</strong><ul>${r.errors.slice(0,30).map(e=>'<li>'+esc(e)+'</li>').join('')}</ul></div>`:`<p>${r.out.length} request${r.out.length===1?'':'s'}, all asked by you.</p>${btn15('Send '+r.out.length,'X42Apply','check','primary')}`
 }catch(e){error(e)}
}
async function answer42(r){
 if(!waiting42(r)||r.owner!==db.actor)throw Error('Only '+team[r.owner]+' can answer this.');
 const answer=val('answer42').trim(),picked=[...($('#files42').files||[])],files=r.files.filter((_,i)=>$('#keep42'+i)?.checked),w=db,who=db.actor,status=r.status;
 if(!answer&&!picked.length&&!files.length)throw Error('Write an answer or attach a file.');
 if(picked.some(f=>!f.size||f.size>25e6)||files.length+picked.length>10)throw Error('Attach up to 10 non-empty files, up to 25 MB each.');
 for(const f of picked)files.push(await archiveFile(f));
 if(w!==db||db.actor!==who||r.status!==status||!panel.open)return;
 Object.assign(r,{answer,files,status:'submitted'});log42(r,'answered');finish('Answer sent to '+team[r.reviewer])
}
function handle42(a,x=''){
 if(a==='New')return form42(+x||0);
 if(a==='Filter'){filter42=+x;return render()}
 if(a==='CSV')return csv10('Requests-'+db.period,[['Company','Request','Details','Asked of','Asked by','Due','Status','Answer','Files'],...requests42().map(r=>[entities[r.e],r.title,r.detail,team[r.owner],team[r.reviewer],r.due,label42(r),r.answer,r.files.map(f=>f.name).join('; ')])]);
 const add=list=>{for(const r of list){(db.requests42??=[]).push(r);log42(r,'sent')}filter42=1;finish(list.length+' request'+(list.length>1?'s':'')+' sent')};
 if(a==='Send'){
  const task=+val('task42')||null,e=+val('company42');if(task&&findTask(month(),task)?.entity!==e)throw Error('That task belongs to another company.');
  return add([new42(db.period,{e,title:val('title42'),detail:val('detail42'),owner:+val('to42'),reviewer:db.actor,bd:due40(val('due42'),db.period),task,repeat:$('#repeat42').checked})])
 }
 if(a==='Repeat'){const due=repeat42();if(!due.length)throw Error('Nothing to send.');return add(due.map(r=>new42(db.period,{...r,task:findTask(month(),r.task)?r.task:null,from:r.uid})))}
 if(a==='Import'){import42={p:db.period,w:db};return show('Import requests',`<h2>${fmt(db.period,true)}</h2><p>CSV or Excel with the columns Request, Company, From and Due. Details is optional. From is the person who should answer.</p><label>File<input type="file" id="file42" accept=".csv,.xlsx"></label><div id="preview42"></div>`)}
 if(a==='Apply'){const s=import42;if(!s?.out||s.w!==db||s.p!==db.period||s.out.some(r=>r.reviewer!==db.actor))throw Error('Choose the file again.');import42=null;return add(s.out)}
 const [uid,i]=x.split('|'),r=(db.requests42||[]).find(r=>r.uid===uid);if(!r)throw Error('Request not found.');
 if(a==='Open')return open42(r);
 if(a==='File'){const f=r.files[+i];if(!f)throw Error('File not found.');return original(f).then(bytes=>fileOut(f.name,bytes,'application/octet-stream'))}
 if(a==='Answer')return answer42(r);
 if(r.reviewer!==db.actor)throw Error('Only '+team[r.reviewer]+', who asked, can do this.');
 if(a==='Cancel'){if(!waiting42(r))throw Error('This request is already answered.');r.status='cancelled';log42(r,'cancelled');return finish('Request cancelled')}
 if(r.status!=='submitted')throw Error('There is no answer to decide on.');
 if(a==='Return'){const reason=val('reply42').trim();if(!reason)throw Error('Say what is missing.');r.status='returned';log42(r,'sent back',reason);return finish('Sent back to '+team[r.owner])}
 if(a==='Accept'){r.status='approved';log42(r,'accepted');return finish('Answer accepted')}
}
modules16.push({id:'X42',name:'Requests',body:body42,handle:handle42})
