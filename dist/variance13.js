
'use strict';
function drivers13(a,d){
 const change=[];
 for(const [name,list] of group11([...a.lines,...a.before],r=>r.party||r.text||r.type||'Unlabelled postings')){
  const current=list.filter(x=>x.d.startsWith(d.p)),prior=list.filter(x=>x.d.startsWith(d.prev));
  const now=totals10(current).net,before=totals10(prior).net,delta=now-before;
  if(delta)change.push({name,current,prior,now,before,delta})
 }
 return change.sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta))
}
function narrative13(a,d){
 if(a.base==null)return 'No prior-month extract for this company.';
 const lead=label11(a)+' · Net activity moved from '+gbp(a.base)+' in '+fmt(d.prev,true)+' to '+gbp(a.net)+' in '+fmt(d.p,true)+' ('+change11(a.delta)+').';
 const changes=drivers13(a,d);
 if(!changes.length)return lead;
 const text=changes.slice(0,3).map(g=>{
  const refs=[...new Set(g.current.map(x=>x.j))];
  return g.name+' '+change11(g.delta)+(refs.length?' (current vouchers '+refs.slice(0,4).join(', ')+(refs.length>4?' and '+(refs.length-4)+' more':'')+')':' (prior activity only)')
 });
 const other=changes.slice(3).reduce((n,r)=>n+r.delta,0);
 if(other)text.push('Other movements '+change11(other));
 return lead+' Changes by supplier or description include '+text.join(', ')+'.'
}
function history13(a,d){
 const id=d.basis==='year'?key11(d.p,a.e,a.a,'year'):key11(d.p,a.e,a.a);
 const entries=db.gl10.notes?.[id]||[];
 const current=db.gl10.data[a.e+'/'+d.p]?.id,previous=db.gl10.data[a.e+'/'+d.prev]?.id;
 const last=entries[0];
 return {id,entries,current,previous,last,stale:!!last&&(last.current!==current||last.previous!==previous)}
}
function percent13(a){
 return a.base?(100*a.delta/Math.abs(a.base)).toLocaleString('en-GB',{maximumFractionDigits:1,signDisplay:'exceptZero'})+'%':a.base===0&&a.net?'New activity':'—'
}
const limit13=()=>db.gl10.materiality??500000;
// Flux rule: absolute change at or above the £ limit, and (or, if fluxMode is 'or') at least fluxPct % of the absolute comparison movement.
// New activity against a zero comparison counts as passing the % test. No fluxPct means £ only.
const pct13=()=>db.gl10.fluxPct??null;
function over13(a){
 const abs=Math.abs(a.delta)>=limit13(),pct=pct13();
 if(pct==null)return abs;
 const rel=a.base===0?true:100*Math.abs(a.delta)>=pct*Math.abs(a.base);
 return db.gl10.fluxMode==='or'?abs||rel:abs&&rel
}
const material13=d=>d.accounts.filter(a=>a.base!=null&&a.delta!==0&&over13(a));
const basis13=d=>d.basis==='year'?'same month last year':'prior month';
function rule13(){
 const pct=pct13();
 return gbp(limit13())+(pct==null?'':(db.gl10.fluxMode==='or'?' or ':' and ')+pct+'%')
}
// Explanation status for the latest note: Draft (none), Recheck (extract replaced), Explained (awaiting review), Reviewed.
const status13=h=>h.stale?'Recheck':h.last?.review?'Reviewed':h.last?'Explained':'Draft';
function variance13(){
 const d=data11,all=material13(d),missing=d.accounts.filter(a=>a.base==null).length;
 const states=all.map(a=>status13(history13(a,d))),count=k=>states.filter(s=>s===k).length;
 const shown=all.slice(ui11.offset,ui11.offset+30);
 return `<div class="pair toolbar tools11"><div><strong>${all.length} movements over ${rule13()}</strong><small>Compared with ${fmt(d.prev,true)} (${basis13(d)}) · ${missing} accounts without a comparison extract · ${count('Explained')+count('Reviewed')} explained · ${count('Reviewed')} reviewed${count('Recheck')?' · '+count('Recheck')+' to recheck':''}</small></div>
 <div class="tools">${glb('Flux settings','Material','grid')}${glb('Export notes','NotesCSV','download')}</div></div>
 <div class="intro9"><strong>What changed this month?</strong><p>Open a movement for a draft based on the postings. Add your explanation after checking the source. Percentages use the absolute prior movement.</p></div>
 ${shown.length?table11(['Account / company','#'+(d.basis==='year'?'Last year':'Prior month'),'#Current','#Change','#Change %','Commentary'],shown.map(a=>{
  const h=history13(a,d),cmd='Explain:'+d.accounts.indexOf(a);
  return row11(cmd,`<td>${glb(label11(a),cmd,'','link')}<small>${esc(entities[a.e])}</small></td>`+num11(gbp(a.base))+num11(gbp(a.net))+num11(change11(a.delta))+num11(percent13(a))+`<td><span class="badge s${({Recheck:5,Reviewed:3,Explained:1,Draft:2})[status13(h)]}">${status13(h)==='Draft'?'View draft':status13(h)}</span></td>`)
 }).join('')):'<p class="intro9">No changes meet the threshold. Check the prior month and materiality.</p>'}
 <div class="pair foot11"><small>Drafts use arithmetic on the selected extract. They cannot establish the business reason.</small><div class="tools">${ui11.offset?glb('Previous','NotePage:-1'):''}${ui11.offset+30<all.length?glb('Next','NotePage:1'):''}</div></div>`
}
function explain13(i){
 const d=data11,a=d.accounts[i],h=history13(a,d),text=narrative13(a,d),drivers=drivers13(a,d);
 show('Explain movement · '+entities[a.e],`<div class="wp9 gl11"><div class="pair"><h2>${esc(label11(a))}</h2>${glb('View postings','Account:'+i,'right','link')}</div>
 <div class="tie9"><div><small>${fmt(d.prev,true)}</small>${gbp(a.base)}</div><div><small>${fmt(d.p,true)}</small>${gbp(a.net)}</div><div><small>Change</small><strong>${change11(a.delta)}</strong></div></div>
 <div class="intro9"><strong>Draft from ledger lines</strong><p>${esc(text)}</p></div>
 ${h.stale?'<p class="warn">The current or prior extract was replaced. Verify the earlier conclusion in the history below.</p>':''}
 ${a.issues?`<p class="warn">${a.issues} current postings on this account have flags. Inspect them before drawing conclusions.</p>`:''}
 <h3>Sources of change</h3>${drivers.slice(0,12).map(g=>`<details><summary>${esc(g.name)} · ${change11(g.delta)}</summary><p>${gbp(g.before)} → ${gbp(g.now)}</p>
 ${g.current.slice(0,15).map(r=>`<div class="pair log">${glb(r.j,'Journal:'+d.index.get(r),'','link')}<small>${esc(r.text)}</small>${gbp(r.v)}</div>`).join('')}
 ${g.prior.slice(0,15).map(r=>`<p>Prior · ${esc(r.d)} · ${esc(r.j)} · ${gbp(r.v)}</p>`).join('')}</details>`).join('')}
 ${area('glNote','Accountant’s explanation',h.stale?'':h.last?.note||'','placeholder="Record the business reason and evidence reference"')}
 <p>Saving a note records the current profile and extract versions. It leaves the task status unchanged. A new note needs a fresh review.</p>
 ${glb('Save explanation','Note:'+i,'check','primary')}
 ${review13(h,i)}
 ${h.entries.length?`<details><summary>Note history · ${h.entries.length}</summary>${h.entries.map(v=>`<div class="log"><strong>${esc(team[v.by])} · ${esc(v.at.slice(0,10))}</strong><p>${esc(v.note)}</p><small>${esc(v.draft)}</small></div>`).join('')}</details>`:''}</div>`)
}
// Reviewer sign-off on the latest explanation. The reviewer must differ from the author, and a replaced extract or a new note needs review again.
function review13(h,i){
 const last=h.last;
 if(!last||h.stale)return '';
 if(last.review)return `<p class="intro9"><strong>Reviewed</strong> by ${esc(team[last.review.by])} on ${esc(last.review.at.slice(0,10))}.</p>`;
 if(last.by===db.actor)return `<p class="intro9">Awaiting review. Another team member signs off this explanation.</p>`;
 return glb('Sign off explanation','Review:'+i,'check')
}
function signoff13(i){
 const d=data11,a=d.accounts[i],h=history13(a,d),last=h.last;
 if(!last||h.stale)throw Error('Save a current explanation before review.');
 if(last.review)throw Error('This explanation is already reviewed.');
 if(last.by===db.actor)throw Error('Another team member must review your explanation.');
 if(!d.now.some(g=>g.e===a.e&&g.id===h.current))throw Error('Refresh the comparison before review.');
 last.review={by:db.actor,at:new Date().toISOString()};
 note(db.months[d.p]||month(),null,db.actor,'Variance explanation reviewed · '+d.p+' · '+entities[a.e]+' · '+a.a);
 finish('Explanation reviewed')
}
function save13(i,text){
 const d=data11,a=d.accounts[i],h=history13(a,d);
 if(!text.trim()||text.length>1800)throw Error('Enter an explanation of up to 1,800 characters.');
 if(!d.now.some(g=>g.e===a.e&&g.id===h.current)||a.base==null)throw Error('Refresh the comparison before saving.');
 const notes=db.gl10.notes??={};
 (notes[h.id]??=[]).unshift({current:h.current,previous:h.previous,note:text.trim(),draft:narrative13(a,d),by:db.actor,at:new Date().toISOString()});
 note(db.months[d.p]||month(),null,db.actor,'Variance explanation · '+d.p+' · '+entities[a.e]+' · '+a.a);
 finish('Explanation saved')
}
function handle13(a,x){
 switch(a){
 case 'glMaterial':return show('Flux settings',`<p>Flag a movement when its absolute change is at or above the GBP limit and, if set, at least the percentage of the comparison movement. Choose “either” to flag on any one test. Leave the percentage blank for GBP only. A zero comparison counts as new activity. Applies to all companies in this workspace.</p>
 ${input('glMaterial','GBP limit',amount(limit13()))}${input('glFluxPct','Percentage (optional)',pct13()??'','inputmode="decimal"')}
 ${pick4('glFluxMode','Combine tests',{and:'Both GBP and percentage',or:'Either test'},db.gl10.fluxMode==='or'?'or':'and')}
 ${pick4('glFluxBasis','Compare with',{month:'Prior month',year:'Same month last year'},db.gl10.fluxBasis==='year'?'year':'month')}
 ${glb('Update','UpdateMaterial','check','primary')}`);
 case 'glUpdateMaterial':{
  const v=money10(val('glMaterial'));if(v<0)throw Error('Enter a non-negative threshold.');
  const raw=String(val('glFluxPct')??'').trim(),pct=raw===''?null:Number(raw);
  if(pct!=null&&!(pct>=0&&pct<=1000))throw Error('Enter a percentage from 0 to 1000, or leave it blank.');
  const mode=val('glFluxMode')==='or'?'or':'and',basis=val('glFluxBasis')==='year'?'year':'month';
  Object.assign(db.gl10,{materiality:v,fluxPct:pct,fluxMode:mode,fluxBasis:basis});ui11.offset=0;return finish('Flux settings updated')
 }
 case 'glExplain':return explain13(+x);
 case 'glNote':return save13(+x,val('glNote'));
 case 'glReview':return signoff13(+x);
 case 'glNotePage':ui11.offset+=30*Number(x);$('#glBody').innerHTML=variance13();return;
 case 'glNotesCSV':return csv10('Variance-notes-'+data11.p,[['Company','Account','Description','Period','Prior','Current','Change','Percent','Draft','Note status','Accountant note','Author','Saved UTC','Reviewed by','Reviewed UTC','Comparison period'],...material13(data11).map(a=>{
  const h=history13(a,data11);
  return [entities[a.e],a.a,a.n,data11.p,amount(a.base),amount(a.net),amount(a.delta),percent13(a),narrative13(a,data11),status13(h),h.last?.note,team[h.last?.by]||'',h.last?.at,team[h.last?.review?.by]||'',h.last?.review?.at||'',data11.prev]
 })])
 }
}

