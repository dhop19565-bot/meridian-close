
'use strict';
let proposal5=null,request5=0;
const prompts5=new Map();
function presets5(){
 const s=studio(),cats=labels4(s).map(l=>l.name);
 const examples=examples5.filter((v,i)=>i===0?cats.includes('Insurance'):i===2?cats.includes('Software'):true);
 const page=s.pages.find(p=>p.metric&&p.id!=='large');
 if(page)examples.splice(1,0,[page.name,`When a ${page.name} record is saved with ${page.columns.find(c=>c.key===page.metric).name} over £50,000, create a review task due BD+2.`]);
 if(!cats.includes('Insurance'))examples.unshift(['Prepayments','When an invoice over £5,000 is posted, check the coverage period and update the prepayments workbook.']);
 return examples
}
function composer5(){
 const s=studio();
 return `<section class="surface composer5">
 <div class="pair"><h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 4ZM18 1Q18 6 13 6Q18 6 18 11Q18 6 23 6Q18 6 18 1Z" fill="currentColor" stroke="none"/></svg>Describe an automation</h3>${b('What can I build?','scNLHelp','','link')}</div>
 <div class="entry5"><textarea id="say5" aria-label="Describe an automation" maxlength="1200" rows="3" placeholder="${esc(presets5()[0][1])}">${esc(prompts5.get(s.id)||'')}</textarea>
 <div class="pair"><small>Draft only · Review before activating</small><div class="tools">${service4?.builder?b('Draft with AI','scNLConsent'):''}${b('Build draft','scNLBuild','right','primary')}</div></div></div>
 <div class="tools examples5"><small>Try an example</small>${presets5().map(([name],i)=>b(name,'scNLExample:'+i)).join('')}</div>
 <div role="alert" id="issue5"></div></section>`
}
function help5(){
 const s=studio();
 show('Plain-English builder',`<h2>What can I build?</h2><p>Start with one event, add your filters and describe the follow-up. Build draft runs locally using supported phrases. You can edit every step.</p>
 ${presets5().map(([n,t],i)=>`<div class="box"><b>${esc(n)}</b><p>${esc(t)}</p>${b('Use example','scNLExample:'+i,'right','link')}</div>`).join('')}
 <h3>Use names from ${esc(db.label)}</h3>
 <p>Companies · ${esc(db.companies.join(', '))}<br>Categories · ${esc(labels4(s).map(l=>l.name).join(', '))}<br>Pages · ${esc(s.pages.map(p=>p.name).join(', '))}<br>Team · ${esc(team.join(', '))}</p>
 <h3>Useful phrases</h3><p>“Over £5k”, “at least £500”, “below £100”, “from "Acme Ltd"”, “GL 5300”, “description contains "support"”, “with missing service dates”, “prepared by ${esc(team[0])}”, “reviewed by ${esc(team[1])}”, “due BD+2”.</p>
 <p>Try “When a task is approved, create a follow-up task.” To append to a page, use “Log invoices above £250 in ${esc(s.pages[0]?.name||'Large expenses')}.” Matching column names are mapped automatically.</p>
 <p>Use the visual editor for combinations with OR, field mappings and extra actions. The builder cannot post journals, sign off work or send messages. ${service4?.builder?'Draft with AI uses the local worker and requires confirmation before sending your instruction.':'The optional AI interpreter requires a configured local worker.'}</p>`)
}
const cash5=v=>Number(v).toLocaleString('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:Number(v)%1?2:0});
function simulate5(r){
 const s=studio(),data={amount:'12000',category:'Insurance',cover:'Future',entity:db.companies[0],period:db.period};
 for(const c of r.where)data[c.field]=c.value;
 const c=r.where.find(v=>['above','atLeast','atMost','below','numeric'].includes(v.op));
 let tests=[];
 if(c){
  const n=Math.round(Number(c.value)*100);
  const col=s.pages.find(p=>p.id===r.source)?.columns.find(col=>col.key===c.field);
  tests=[n-1,n,n+1].filter(v=>v>=0).map(v=>[col?.type==='number'?String(v/100):cash5(v/100),{...data,[c.field]:(v/100).toFixed(2)}]);
  data[c.field]=tests.find(([,d])=>matched4(r,d))?.[1][c.field]||c.value
 }
 if(!c)tests.push(['Matching event',data]);
 const cover=r.where.find(v=>v.field==='cover');
 if(cover)tests.push([cover.value==='Future'?'Current cover':'Future cover',{...data,cover:cover.value==='Future'?'Current':'Future'}]);
 const other=s.rules.filter(q=>q.enabled&&q.trigger===r.trigger&&(q.source||'')===(r.source||'')&&matched4(q,data)&&q.actions.some(a=>r.actions.some(o=>o.type===a.type&&o.target===a.target)));
 return `<div class="checks5"><strong>Sample filter checks</strong><small>Other conditions held constant · No records written</small>${tests.map(([n,d])=>`<div class="pair"><span>${esc(n)}</span>${matched4(r,d)?'<b>Matches</b>':'<span>No match</span>'}</div>`).join('')}</div>`+
 (other.length?`<p class="warn">An active rule has a similar action on this sample. Check for overlap with ${esc(other.map(r=>r.name).join(', '))}. Separate rules can create duplicate tasks.</p>`:'')
}
function review5(text,clean=text,ai=false){
 const built=parse5(db,clean),r=built.rule,s=studio(),fields=fields4(s,r);
 proposal5={...built,workspace:s.id,text};
 const task=r.actions.find(a=>a.type==='task'),source=s.pages.find(p=>p.id===r.source);
 const choices={'-1':'Choose a team member…',...team};
 const queue=r.actions.some(a=>a.type==='queue');
 const missing=queue?db.companies.filter((name,i)=>r.where.every(c=>c.field!=='entity'||c.value===name)&&!month().tasks.some(t=>t.code===1200&&t.entity===i&&t.pp)):[];
 const filters=r.where.map(c=>`<li>${esc(fields[c.field])} ${esc(comparisons[c.op])} <strong>${esc(c.field==='amount'?cash5(c.value):c.value)}</strong></li>`).join('');
 show(ai?'AI draft · Review required':'Local draft · Review required',`<div class="pair"><h2>${esc(r.name)}</h2><span class="badge s0">Draft</span></div>
 <div class="quote5">${esc(text)}${ai?'<hr><strong>AI interpretation</strong><br>'+esc(clean):''}</div>
 <div class="trail5"><section><h3>When</h3>${esc(autoKinds[r.trigger])}${source?' · '+esc(source.name):''}<small>${r.where.some(c=>c.field==='entity')?'One company':'All companies in this workspace'} · ${r.trigger==='expense'?'New posted lines only':r.trigger==='record'?'New and edited records':'Includes existing eligible tasks'}</small></section>
 <section><h3>If ${filters?'all conditions match':'there are no extra filters'}</h3>${filters?`<ul>${filters}</ul>`:'All events of this type qualify.'}
 ${r.where.some(c=>c.field==='cover'&&c.value==='Future')?'<small>Future means the service ends after the close month. Missing dates do not match.</small>':''}</section>
 <section><h3>Then</h3>${r.actions.map(a=>{
  if(a.type==='task')return `<strong>Create a close task</strong><p>${esc(a.title)}</p><small>BD${a.bd>=0?'+':''}${a.bd} · ${fmt(deadline(db.period,a.bd))} for this close</small>`;
  if(a.type==='alert')return `<p>Flag the task in the inbox for ${esc(team[db.lead])}, the current close lead.</p>`;
  if(a.type==='queue')return '<p>Queue the invoice for prepayments review.</p>';
  const page=s.pages.find(p=>p.id===a.target);
  return `<p>Add to ${esc(page.name)}</p>${page.columns.map(c=>`<small>${esc(c.name)} ← ${esc(c.calc?'Calculated':fields[a.map[c.key]]||'Left blank')}</small>`).join('')}`
 }).join('')}</section></div>
 ${task?`<div class="box"><strong>Confirm responsibilities</strong>${task.owner<0||task.reviewer<0?'<p>Choose who holds the requested role for this rule.</p>':''}<div class="cols">${pick4('own5','Preparer'+(built.ownerText?' · '+built.ownerText:''),choices,task.owner)}${pick4('rev5','Reviewer'+(built.reviewText?' · '+built.reviewText:''),choices,task.reviewer)}</div></div>`:''}
 ${built.notes.map(t=>'<p>'+esc(t)+'</p>').join('')}
 ${missing.length?`<p class="warn">Start a prepayments schedule for ${esc(missing.join(', '))} before using this rule. Without it, all actions for those companies will fail.</p>`:''}
 ${simulate5(r)}${backtest5(r)}
 <div class="tools save4">${b('Revise wording','scNLRevise')}${b('Edit rule','scNLEdit')}${b('Open canvas','scNLCanvas','flow')}${b('Test draft','scNLTest','search','primary')}</div>`)
}
async function submit5(){
 const version=++request5,s=studio(),prompt=val('say5').trim();
 show('AI interpreter','<h2>Drafting your rule…</h2><p>Close this panel to discard the result.</p><div id="wait5"></div>');
 try{
  const res=await fetch('/draft',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session},body:JSON.stringify({workspace:s.id,prompt})});
  const reply=await res.json();
  if(!panel.open||version!==request5||s!==studio()||!$('#wait5'))return;
  if(!res.ok||!reply.sentence)throw Error(reply.reason||'The AI interpreter could not build a complete rule. Try a local example.');
  review5(prompt,reply.sentence,true)
 }catch(e){
  if(panel.open&&version===request5&&$('#wait5'))show('Check your instruction',`<p>${esc(e.message)}</p>${b('Revise wording','scNLRevise')}`)
 }
}
function handle5(a,x){
 const box=$('#say5');
 if(a==='scNLHelp')return help5();
 if(a==='scNLExample'||a==='scNLRevise'){
  if(a==='scNLExample'){box.value=presets5()[+x][1];prompts5.set(studio().id,box.value)}
  panel.close();$('#issue5').textContent='';box.focus();return
 }
 if(a==='scNLSubmit'&&service4?.builder)return submit5();
 if(a==='scNLBuild'||a==='scNLConsent'){
  const prompt=box.value.trim();prompts5.set(studio().id,prompt);
  $('#issue5').textContent='';
  try{
   prompt5(prompt);
   if(a==='scNLConsent'&&service4?.builder)return show('Confirm AI request',`<h2>Interpret with OpenAI?</h2><p>This sends your instruction plus category names, page names and column labels to OpenAI using your local worker. The worker does not attach invoices, rows or team lists. Check your wording for sensitive data.</p><div class="quote5">${esc(prompt)}</div><div class="tools">${b('Cancel','close')}${b('Send and draft','scNLSubmit','','primary')}</div>`);
   return review5(prompt)
  }catch(e){$('#issue5').textContent=e.message;return}
 }
 if(a==='scNLEdit'||a==='scNLTest'||a==='scNLCanvas'){
  if(studio().id!==proposal5.workspace)throw Error('Workspace changed. Rebuild the draft.');
  const r=structuredClone(proposal5.rule),t=r.actions.find(a=>a.type==='task');
  if(t){
   t.owner=Number(val('own5'));t.reviewer=Number(val('rev5'));
   if(!team[t.owner]||!team[t.reviewer]||t.owner===t.reviewer)throw Error('Choose a preparer and a different reviewer before continuing.')
  }
  checkRule(db,r);draft=r;editing='';
  if(a==='scNLCanvas')return open6(r);
  if(a==='scNLTest')return ruleTest(true);
  return editRule()
 }
}


function backtest5(r){
 const s=studio(),p=db.period;
 let events;
 if(r.trigger==='expense')events=s.incoming.filter(e=>e.period===p);
 else if(r.trigger==='record'){
  const source=s.pages.find(page=>page.id===r.source);
  events=source.rows.filter(row=>row.period===p&&!row.via).map(row=>makeRecordEvent(db,source,row))
 }else events=month().tasks.filter(t=>!t.autoGenerated&&(r.trigger==='approved'?t.phase===3:t.phase!==3&&(r.trigger==='difference'?unexplained(t):t.due<today()))).map(t=>taskEvent4(db,p,t,r.trigger));
 const hits=events.filter(e=>matched4(r,e.data));
 if(!events.length)return '';
 return `<div class="checks5"><strong>${hits.length} of ${events.length} eligible records match</strong><small>${fmt(p,true)} · All companies · Preview only</small>${hits.slice(0,3).map(e=>`<div class="pair"><span>${esc(e.data.title)}</span><span>${esc(e.data.entity)}</span></div>`).join('')}${hits.length>3?`<small>And ${hits.length-3} more</small>`:''}</div>`
}
function matchSample5(r,ev){
 const sample=structuredClone(ev);
 for(const c of r.where){
  if(c.op==='is'||c.op==='contains'||c.op==='numeric')sample.data[c.field]=c.value;
  if(['above','below','atLeast','atMost'].includes(c.op)){
   const n=Number(c.value);
   sample.data[c.field]=(n+(c.op==='above'?.01:c.op==='below'?-.01:0)).toFixed(2)
  }
 }
 if(r.trigger==='expense'){
  if(sample.data.cover==='Unclear')sample.data.start=sample.data.end='';
  sample.data.title=sample.data.supplier+' · '+sample.data.invoice
 }
 return sample
}

