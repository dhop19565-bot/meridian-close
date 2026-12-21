
'use strict';
function stageUsage35(raw,e){
 if(!scope16().includes(e))throw Error('Select a company.');
 const {header,rows}=grid10(delimited10(raw)),indices=['id','date','contract','units'].map(s=>header.map(norm16).indexOf(s));
 if(indices.includes(-1))throw Error('Use id, date, contract and units as column headings.');
 const ids=new Set((db.usage35||[]).filter(t=>t.e===e&&t.p!==db.period).flatMap(t=>t.events.map(x=>x.id)));
 const events=rows.map((row,i)=>{
  const [id,d,ref,units]=indices.map(k=>row[k]);
  if(!id||ids.has(id)||!dateOK(d)||d.slice(0,7)!==db.period||!ref||!/^\d{1,8}$/.test(units))throw Error('Check the unique event ID, date, reference and units on line '+(i+2));
  ids.add(id);return {id,d,ref,units:Number(units)}
 });
 return {e,p:db.period,events,at:new Date().toISOString(),owner:db.actor}
}
const batches35=()=> (db.usage35||[]).filter(t=>scope16().includes(t.e)&&t.p===db.period);
function reconcile35(batches=batches35()){
 const records=registerRows27('contract'),out=[];
 for(const t of batches){
  const groups=group11(t.events,l=>norm16(l.ref)),contracts=records.filter(r=>r.e===t.e&&r.fields.start<=lastDate(t.p)&&r.fields.end>=t.p+'-01');
  for(const r of contracts)if(!groups.has(norm16(r.ref)))groups.set(norm16(r.ref),[]);
  for(const [ref,lines] of groups){
   const r=contracts.find(r=>norm16(r.ref)===ref);
   const expected=sum9(lines.map(l=>l.units)),recorded=r?Number(schedule27(r).find(s=>s.p===t.p).cells[1]):null;
   const status=!r?'Unknown contract':lines.some(l=>l.d<r.fields.start||l.d>r.fields.end)?'Outside term':expected!==recorded?'Units differ':r.status!=='approved'?'Awaiting sign-off':'Agreed';
   out.push({e:t.e,ref:r?.ref||lines[0].ref,r,lines,expected,recorded,status})
  }
 }
 return out
}
function usageBody35(){
 const items=reconcile35();
 return `<div class="intro9 pair"><div><strong>Usage reconciliation</strong><p>Compare a complete monthly CSV against contract schedules. The file replaces only the selected company’s usage events. Contracts stay under review control.</p></div>${btn15('Load usage','X35UImport','upload','primary')}</div>
 <section class="surface">${items.map((t,i)=>`<div class="item16"><div><strong>${esc(t.ref)}</strong><small>${esc(entities[t.e])} · ${t.lines.length} events</small></div><span>${t.expected} units · ${t.recorded??'—'} scheduled</span><strong>${t.status}</strong>${btn15('Review','X35UOpen:'+i,'right','link')}</div>`).join('')||'<p class="row24">Use event ID, date, contract reference and whole units. Load contracts under Billing & revenue.</p>'}</section>`
}
let pendingUsage35;
async function handleUsage35(a,x){
 if(a==='Import')return show('Load usage',`<h2>${esc(db.period)} · Complete month</h2><p>CSV header · id,date,contract,units</p>${pick4('company35','Company',Object.fromEntries(scope16().map(i=>[i,entities[i]])),scope16()[0])}<input type="file" id="events35" accept=".csv">${btn15('Preview','X35UPreview','right','primary')}`);
 if(a==='Preview'){
  const w=db,p=db.period,e=+val('company35'),file=$('#events35').files?.[0];
  if(!file||file.size>4000000)throw Error('Select a usage CSV below 4 MB.');
  const raw=await file.text();
  if(w!==db||p!==db.period)throw Error('Reopen the import.');
  const t=stageUsage35(raw,e),list=reconcile35([t]);pendingUsage35={w,t};
  return show('Confirm event import',`<h2>${esc(entities[e])} · ${p}</h2><p>${t.events.length} events · ${list.filter(l=>l.status!=='Agreed').length} references to review.</p>${btn15('Replace monthly events','X35UApply','check','primary')}`)
 }
 if(a==='Apply'){
  const {w,t}=pendingUsage35;if(w!==db||t.p!==db.period||!scope16().includes(t.e))throw Error('Preview the import again.');
  w.usage35=[...(w.usage35||[]).filter(l=>l.e!==t.e||l.p!==t.p),t];pendingUsage35=null;
  note(month(),null,db.actor,'Usage events imported · '+entities[t.e]+' · '+t.events.length);return finish('Events reconciled')
 }
 const v=reconcile35()[+x];
 if(a==='Revise'&&v.status==='Units differ'&&v.r.owner===db.actor&&v.r.status==='returned'){
  const r=structuredClone(v.r);r.fields.usage=[...r.fields.usage.split('\n').filter(l=>l.trim()&&!l.trim().startsWith(db.period)),db.period+','+v.expected].join('\n');
  return form27('contract','X27',r)
 }
 const can=v.status==='Units differ'&&v.r.owner===db.actor&&v.r.status==='returned';
 show('Usage · '+v.ref,`<div class="wp9 gl11"><h2>${v.status}</h2><p>${v.expected} units from events · ${v.recorded??'—'} scheduled. The owner can apply the event total to a returned contract and submit again. Reopen approved contracts first.</p>${can?btn15('Use event total','X35URevise:'+x,'right','primary'):v.r?btn15('Open contract','X27Open:'+v.r.uid):btn15('New contract','X27New')}
 ${table11(['Event','Date','#Units'],v.lines.slice(0,300).map(l=>`<tr><td>${esc(l.id)}</td><td>${esc(l.d)}</td>${num11(l.units)}</tr>`).join(''))}<p>First 300 events shown.</p></div>`)
}
modules16.push({id:'X35U',name:'Usage',body:usageBody35,handle:handleUsage35})
function work35(){
 const work=[];
 for(const r of period17().filter(l=>l.status==='submitted'))work.push({owner:reviewerNow(r),title:r.vendor,sub:r.kind+' · '+gbp(r.value),company:r.e,label:'Review',action:'deskJOpen:'+db.adjust16.indexOf(r),rank:1,icon:'check'});
 for(const r of list36().filter(l=>['submitted','returned'].includes(l.status))){const review=r.status==='submitted';work.push({owner:review?reviewerNow(r):r.owner,title:r.name,sub:'Journal · '+gbp(total36(r)),company:r.e,label:review?'Review':'Fix',action:'deskX36Open:'+r.uid,rank:1,icon:review?'check':'file'})}
 for(const kind of Object.keys(schemas27)){
  for(const r of registerRows27(kind).filter(l=>l.status!=='approved'))work.push({owner:r.status==='returned'?r.owner:r.reviewer,title:r.name,company:r.e,sub:schemas27[kind].name+' · '+r.status,label:'Open',action:'desk'+routes35[kind]+'Open:'+r.uid,rank:1,icon:'file'})
 }
 for(const r of (db.monitors30||[]).filter(l=>l.active)){
  for(const [e,hits] of group11(hits30(r),l=>l.e))work.push({owner:r.owner,title:r.name,company:e,sub:hits.length+' monitor hits for company',label:'Review',action:'deskX30Open:'+r.id,rank:3,icon:'rec'})
 }
 return work
}

