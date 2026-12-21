'use strict';
// Review notes on close tasks. The rules (raisePoint, replyPoint, closePoint) are in model.js, so the worker checks the same ones.
const allPoints38=()=>scoped().flatMap(t=>(t.points38||[]).map(p=>({t,p})));
const forMe38=()=>allPoints38().filter(({p})=>!p.closed&&(p.replies.at(-1)?.by??p.by)!==db.actor&&[p.by,p.to].includes(db.actor));
let filter38=0;
function pointBody38(t,p,edit=true){
 const line=(by,at,text)=>`<div class="log"><small>${esc(team[by])} · ${esc(at.slice(0,10))}</small><p>${esc(text)}</p></div>`;
 return `<div class="box"><div class="pair"><strong>${p.closed?'Cleared':'Open'} · for ${esc(team[p.to])}</strong>${edit?'':btn15('Open task','X38Task:'+t.id,'right','link')}</div>
 ${line(p.by,p.at,p.text)}${p.replies.map(r=>line(r.by,r.at,r.text)).join('')}
 ${p.closed?`<small>Cleared by ${esc(team[p.closed.by])} · ${esc(p.closed.at.slice(0,10))}</small>`:edit?`${area('reply38'+p.uid,'Reply as '+esc(team[db.actor]))}<div class="tools">${btn15('Reply','X38Reply:'+t.id+'|'+p.uid)}${mayClose(t,p,db.actor)?btn15('Clear note','X38Close:'+t.id+'|'+p.uid,'check','primary'):''}</div>`:''}</div>`
}
function pointsBox38(t){
 const list=t.points38||[],open=openPoints(t).length;
 if(!list.length&&t.phase===3)return '';
 return `<div class="section"><h3>Review notes${open?' · '+open+' open':''}</h3></div>${open?'<p class="warn">Open notes must be cleared before approval. Only the person who raised a note, or the reviewer, can clear it.</p>':''}
 ${list.map(p=>pointBody38(t,p)).join('')}
 ${t.phase<3?`${area('point38','Raise a review note')}<label>For<select id="to38">${options(team,db.actor===t.owner?reviewerNow(t):t.owner)}</select></label>${btn15('Raise note','X38Raise:'+t.id,'plus')}`:''}`
}
function body38(){
 const all=allPoints38(),mine=forMe38(),groups=[all.filter(x=>!x.p.closed),mine,all.filter(x=>x.p.closed)],list=groups[filter38];
 return `<div class="intro9 pair"><div><strong>Review notes</strong><p>Questions raised on close tasks. An open note stops the task being approved. Waiting for me lists notes where someone else wrote last.</p></div>${btn15('Export','X38CSV','download')}</div>
 <div class="tabs">${['Open','Waiting for me','Cleared'].map((l,i)=>btn15(l+' '+groups[i].length,'X38Filter:'+i,'',i===filter38?'active':'')).join('')}</div>
 ${list.map(({t,p})=>`<h3>${esc(entities[t.entity])} · ${esc(t.name)}</h3>${pointBody38(t,p,false)}`).join('')||'<div class="surface empty">No notes here. Raise one from a close task.</div>'}`
}
function handle38(a,x=''){
 if(a==='Filter'){filter38=+x;return render()}
 if(a==='CSV')return csv10('Review-notes-'+db.period,[['Company','Task','Raised by','For','Raised UTC','Note','Replies','Cleared by','Cleared UTC'],...allPoints38().map(({t,p})=>[entities[t.entity],t.name,team[p.by],team[p.to],p.at,p.text,p.replies.map(r=>team[r.by]+': '+r.text).join(' | '),p.closed?team[p.closed.by]:'',p.closed?.at??''])]);
 const [id,uid]=x.split('|'),t=findTask(month(),+id);
 if(!t)throw Error('Task not found.');
 if(a==='Task')return task(t.id);
 if(a==='Raise')raisePoint(month(),t,db.actor,+val('to38'),val('point38'));
 if(a==='Reply')replyPoint(month(),t,db.actor,uid,val('reply38'+uid));
 if(a==='Close')closePoint(month(),t,db.actor,uid);
 persist();render();task(t.id)
}
modules16.push({id:'X38',name:'Review notes',body:body38,handle:handle38})
