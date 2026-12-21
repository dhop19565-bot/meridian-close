'use strict';
// Checklist import (CSV or Excel) and bulk edits. An import is checked in full on a copy of the month before anything changes.
let import40=null;
const head40=['Company','Task','Preparer','Reviewer','Due','Account','Depends on','Instructions','Prep minutes','Review minutes','Second reviewer'];
const names40={company:['company','entity','legal entity'],task:['task','task name','checklist item','name','title'],prep:['preparer','owner','assignee','assigned to','prepared by'],review:['reviewer','approver','reviewed by'],review2:['second reviewer','final reviewer','final approver','reviewer 2'],due:['due','due day','deadline','business day','working day','bd','wd','due date'],code:['account','gl account','account number','main account'],deps:['depends on','dependencies','predecessors','dependency'],desc:['instructions','description','notes','details'],prepMins:['prep minutes'],reviewMins:['review minutes']};
const norm40=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
// ISO, UK or Excel date to ISO, or an error.
function anyDate40(v,century=false){
 v=String(v??'').trim();
 const uk=/^(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})$/.exec(v),date=/^\d{5}(\.\d+)?$/.test(v)?iso(new Date(Date.UTC(1899,11,30)+(Math.floor(Number(v))+(century?1462:0))*864e5)):uk?uk[3]+'-'+uk[2].padStart(2,'0')+'-'+uk[1].padStart(2,'0'):v.slice(0,10);
 if(!dateOK(date))throw Error('"'+v+'" is not a date.');
 return date
}
// "BD+3", "WD 3", "3", "-2", a date, or an Excel date number. Dates become the working day they fall on, so the task rolls forward.
function due40(v,p,century=false){
 v=String(v??'').trim();
 const n=/^(?:[bw]d)?\s*([+-]?)\s*(\d{1,2})$/i.exec(v);
 let bd=n?Number((n[1]==='-'?'-':'')+n[2]):null;
 if(bd===null){
  let date;try{date=anyDate40(v,century)}catch{throw Error('due "'+v+'" is not a working day such as BD+3, or a date.')}
  bd=bdOf39(p,date);if(deadline(p,bd)!==date)throw Error('due date '+date+' is not a working day.')
 }
 if(Math.abs(bd)>25)throw Error('due must be within 25 working days of month end.');
 return bd===0?0:bd
}
function read40(input,p,century){
 const {header,rows}=grid10(input),col={};
 for(const [k,list] of Object.entries(names40)){
  const hits=header.map((h,i)=>list.includes(norm40(h))?i:-1).filter(i=>i>=0);
  if(hits.length>1)throw Error('Two columns both look like '+k+': '+hits.map(i=>header[i]).join(', ')+'.');
  col[k]=hits[0]??-1
 }
 const need=[['task','Task'],['prep','Preparer'],['review','Reviewer'],['due','Due']].filter(([k])=>col[k]<0).map(x=>x[1]);
 if(col.company<0&&entities.length>1)need.unshift('Company');
 if(need.length)throw Error('Add the column'+(need.length>1?'s ':' ')+need.join(', ')+'. Download the current checklist to see the format.');
 if(rows.length>2000)throw Error('Use up to 2,000 rows.');
 const find=(list,v,what)=>{const i=list.findIndex(x=>norm40(x)===norm40(v));if(i<0)throw Error(what+' "'+v+'" is not in this workspace.');return i};
 const out=[],errors=[];
 rows.forEach((r,i)=>{
  const at=k=>col[k]<0?'':r[col[k]]??'',mins=(k,d)=>{const v=at(k);if(!v)return d;if(!/^\d+$/.test(v)||+v<1||+v>1440)throw Error(k==='prepMins'?'prep minutes must be 1 to 1,440.':'review minutes must be 1 to 1,440.');return +v};
  try{
   const name=at('task');if(!name||name.length>110)throw Error('the task needs a name of up to 110 characters.');
   const code=at('code').replace(/^(none|n\/a|-)$/i,'');if(code&&!/^[1-9]\d{0,9}$/.test(code))throw Error('account "'+code+'" must be 1–10 digits with no leading zero.');
   const owner=find(team,at('prep'),'preparer'),reviewer=find(team,at('review'),'reviewer');if(owner===reviewer)throw Error('preparer and reviewer must be different people.');
   const reviewer2=at('review2')?find(team,at('review2'),'second reviewer'):null;if(rolesClash(owner,reviewer,reviewer2))throw Error('the second reviewer must be a third person.');
   const all=/^(all|all companies|all entities)$/i.test(at('company')),list=col.company<0?[0]:all?entities.map((_,e)=>e):[find(entities,at('company'),'company')];
   const bd=due40(at('due'),p,century);
   for(const entity of list)out.push({row:i+2,deps:at('deps').split(/[;|\n]/).map(s=>s.trim()).filter(Boolean),given:{desc:col.desc>=0,code:col.code>=0,review2:col.review2>=0,deps:col.deps>=0,mins:col.prepMins>=0||col.reviewMins>=0},fields:{name,desc:at('desc').slice(0,1800),entity,owner,reviewer,reviewer2,code:+code||0,bd,due:deadline(p,bd),prepMins:mins('prepMins',30),reviewMins:mins('reviewMins',15)}})
  }catch(e){errors.push('Row '+(i+2)+': '+e.message)}
 });
 return {out,errors}
}
// Works on a copy. Rows match an existing task by company and name. Tasks in review or approved are left alone.
function plan40(w,p,input,who,century=false){
 const {out,errors}=read40(input,p,century),m=structuredClone(w.months[p]),same=(t,e,n)=>t.entity===e&&norm40(t.name)===norm40(n),seen=new Set(),done=[];
 let added=0,changed=0,unchanged=0;const kept=[];
 for(const r of out){
  const f=r.fields,key=f.entity+'/'+norm40(f.name);
  try{
   if(seen.has(key))throw Error('"'+f.name+'" appears twice for '+entities[f.entity]+'.');
   seen.add(key);
   const hits=m.tasks.filter(t=>same(t,f.entity,f.name)),old=hits[0];
   if(hits.length>1)throw Error('the checklist already has two tasks called "'+f.name+'" for '+entities[f.entity]+'.');
   if(old?.phase>=2){kept.push(old);continue}
   if(old){
    if(!r.given.desc)f.desc=old.desc;if(!r.given.code)f.code=old.code;if(!r.given.review2)f.reviewer2=old.reviewer2??null;if(!r.given.mins){f.prepMins=old.prepMins;f.reviewMins=old.reviewMins}
    r.differs=Object.keys(f).some(k=>JSON.stringify(f[k]??null)!==JSON.stringify(old[k]??null));
    if(r.differs)configure(m,who,{...f,auto:old.code===f.code?old.auto:!!f.code,deps:old.deps},old.id);
    done.push({r,t:old,isNew:false})
   }else{done.push({r,t:configure(m,who,{...f,auto:!!f.code,deps:[]}),isNew:true})}
  }catch(e){errors.push('Row '+r.row+': '+e.message)}
 }
 for(const {r,t,isNew} of done)try{
  let moved=false;
  if(r.given.deps){
   const deps=r.deps.map(s=>{const co=entities.findIndex(e=>norm40(s).startsWith(norm40(e)+':')),e=co<0?t.entity:co,n=co<0?s:s.slice(s.indexOf(':')+1),d=m.tasks.find(k=>same(k,e,n));if(!d)throw Error('depends on "'+s+'", which is not a task for '+entities[e]+'.');return d.id});
   if(JSON.stringify([...deps].sort())!==JSON.stringify([...t.deps].sort())){moved=true;const {name,desc,entity,owner,reviewer,code,bd,due,prepMins,reviewMins,auto}=t;configure(m,who,{name,desc,entity,owner,reviewer,code,bd,due,prepMins,reviewMins,auto,deps:[...new Set(deps)]},t.id)}
  }
  if(isNew)added++;else if(r.differs||moved)changed++;else unchanged++
 }catch(e){errors.push('Row '+r.row+': '+e.message)}
 errors.sort((a,b)=>parseInt(a.slice(4))-parseInt(b.slice(4)));
 return {month:m,errors,added,changed,unchanged,kept}
}
const export40=()=>[head40,...scoped().map(t=>[entities[t.entity],t.name,team[t.owner],team[t.reviewer],'BD'+(t.bd<0?'':'+')+t.bd,t.code||'',t.deps.map(id=>{const d=findTask(month(),id);return (d.entity===t.entity?'':entities[d.entity]+': ')+d.name}).join('; '),t.desc,t.prepMins,t.reviewMins,second(t)===null?'':team[t.reviewer2]])];
function open40(){
 import40=null;show('Import checklist',`<h2>${fmt(db.period,true)}</h2><p>Choose a CSV or Excel file with one task per row. It needs Task, Preparer, Reviewer and Due${entities.length>1?', and Company (or All)':''}. Due can be a working day such as BD+3, or a date.</p>
 <p>Account, Depends on, Instructions and minutes are optional. A task with the same company and name is updated. Tasks missing from the file stay.</p>
 ${btn15('Download current checklist','X40Template','download')}<label>File<input type="file" id="file40" accept=".csv,.xlsx"></label><div id="preview40"></div>`)
}
async function file40(file){
 if(!file)return;
 const token=import40={w:db,p:db.period};$('#preview40').innerHTML='<p>Reading file…</p>';
 try{
  if(!/\.(csv|xlsx)$/i.test(file.name)||file.size>5e6)throw Error('Use .csv or .xlsx up to 5 MB.');
  const x=/\.xlsx$/i.test(file.name)?await xlsxGrid10(await file.arrayBuffer()):{input:delimited10(await file.text())};
  if(import40!==token||db!==token.w||db.period!==token.p||!panel.open)return;
  preview40(x.input,file.name,x.century)
 }catch(e){if(import40===token){$('#preview40').innerHTML='';error(e)}}
}
function preview40(input,name,century){
 const r=plan40(db,db.period,input,db.actor,century),n=r.added+r.changed;
 import40={w:db,p:db.period,was:JSON.stringify(month()),name,...r};
 $('#preview40').innerHTML=r.errors.length?`<div class="warn"><strong>Nothing imported. ${r.errors.length} problem${r.errors.length>1?'s':''} to fix.</strong><ul>${r.errors.slice(0,30).map(e=>'<li>'+esc(e)+'</li>').join('')}</ul>${r.errors.length>30?'<p>First 30 shown.</p>':''}</div>`
 :`<div class="box"><h3>${esc(name)}</h3><p>${r.added} new, ${r.changed} updated, ${r.unchanged} unchanged.</p>${r.kept.length?`<p class="warn">${r.kept.length} in review or approved, so left as ${r.kept.length>1?'they are':'it is'}: ${esc(r.kept.slice(0,5).map(t=>t.name).join(', '))}${r.kept.length>5?' and more':''}.</p>`:''}${n?btn15('Import '+n+' task'+(n>1?'s':''),'X40Apply','upload','primary'):''}</div>`
}
// Bulk edit covers what the checklist is showing, so filters choose the tasks.
const editable40=()=>visible().filter(t=>t.phase<2&&!t.case12);
const removable40=(m,t,going)=>t.phase===0&&!t.proof&&!t.files?.length&&!t.items26?.length&&!t.points38?.length&&!t.pp&&!t.link9&&!t.versions9?.length&&!m.tasks.some(k=>k.deps.includes(t.id)&&!going.has(k.id));
function bulk40(){
 const list=editable40(),hidden=visible().length-list.length,keep=x=>'<option value="">Leave as is</option>'+x;
 show('Bulk edit',`<h2>${list.length} task${list.length===1?'':'s'} shown on the checklist</h2><p>Use the checklist’s search and filters to choose which appear here.${hidden?` ${hidden} in review or approved ${hidden>1?'are':'is'} left out.`:''}</p>
 ${list.map(t=>`<label class="ack9"><input type="checkbox" name="bulk40" value="${t.id}" checked><span>${esc(entities[t.entity]+' · '+t.name)} <small>${esc(short(t.owner)+' → '+short(t.reviewer))} · BD${t.bd>0?'+':''}${t.bd}</small></span></label>`).join('')}
 ${list.length?`<div class="cols"><label>Preparer<select id="prep40">${keep(options(team,-1))}</select></label><label>Reviewer<select id="review40">${keep(options(team,-1))}</select></label></div>
 ${input('shift40','Move due date by working days','','type="number" min="-25" max="25" placeholder="Leave as is"')}
 <div class="tools">${btn15('Apply changes','X40Bulk','check','primary')}${btn15('Remove selected','X40Remove','x')}</div><p>Only tasks nobody has started, and that no other task waits for, can be removed.</p>`:''}`)
}
const chosen40=()=>[...document.querySelectorAll('[name=bulk40]:checked')].map(x=>+x.value);
function applyBulk40(w,p,ids,who,{owner,reviewer,shift}){
 if(!ids.length)throw Error('Select at least one task.');
 if(owner==null&&reviewer==null&&!shift)throw Error('Choose something to change.');
 const m=structuredClone(w.months[p]);
 for(const id of ids){
  const t=findTask(m,id),bd=t.bd+(shift||0),o=owner??t.owner,r=reviewer??t.reviewer;
  if(rolesClash(o,r,second(t)))throw Error(t.name+' would have the same preparer and reviewer, or repeat a reviewer.');
  if(!Number.isInteger(bd)||Math.abs(bd)>25)throw Error(t.name+' would be more than 25 working days from month end.');
  const {name,desc,entity,code,prepMins,reviewMins,auto,deps}=t;
  configure(m,who,{name,desc,entity,code,prepMins,reviewMins,auto,deps,owner:o,reviewer:r,bd,due:deadline(p,bd)},id)
 }
 w.months[p]=m
}
function remove40(w,p,ids,who){
 if(!ids.length)throw Error('Select at least one task.');
 const m=w.months[p],going=new Set(ids),stuck=ids.map(id=>findTask(m,id)).find(t=>!removable40(m,t,going));
 if(stuck)throw Error(stuck.name+' has been started, or another task waits for it. Untick it first.');
 for(const id of ids)note(m,null,who,'Removed task · '+entities[findTask(m,id).entity]+' · '+findTask(m,id).name);
 m.tasks=m.tasks.filter(t=>!going.has(t.id))
}
function handle40(a){
 if(a==='Open')return open40();
 if(a==='Template')return csv10('Checklist-'+db.period,export40());
 if(a==='Edit')return bulk40();
 if(a==='Apply'){
  const s=import40;if(!s||s.errors?.length||s.w!==db||s.p!==db.period||s.was!==JSON.stringify(month()))throw Error('The checklist changed. Choose the file again.');
  note(s.month,null,db.actor,'Checklist import · '+s.name+' · '+s.added+' new, '+s.changed+' updated');
  db.months[s.p]=s.month;import40=null;page=0;clearFilters();return finish(s.added+' added, '+s.changed+' updated')
 }
 if(a==='Bulk'){
  const pick=id=>val(id)===''?null:+val(id),ids=chosen40();
  applyBulk40(db,db.period,ids,db.actor,{owner:pick('prep40'),reviewer:pick('review40'),shift:val('shift40')===''?0:Number(val('shift40'))});return finish(ids.length+' task'+(ids.length>1?'s':'')+' updated')
 }
 if(a==='Remove'){const ids=chosen40();remove40(db,db.period,ids,db.actor);return finish(ids.length+' task'+(ids.length>1?'s':'')+' removed')}
}
const body40=()=>`<div class="intro9 pair"><div><strong>Checklist setup</strong><p>Bring a close checklist in from CSV or Excel, or change many tasks at once. Imported tasks roll forward each month.</p></div><div class="tools">${btn15('Import checklist','X40Open','upload','primary')}${btn15('Bulk edit','X40Edit','list')}${btn15('Download checklist','X40Template','download')}</div></div>`;
modules16.push({id:'X40',name:'Checklist',body:body40,handle:handle40})
