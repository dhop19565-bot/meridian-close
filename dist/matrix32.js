
'use strict';
function split32(g){
 if(g.lines.length<3||g.net||g.partner<0||g.partner===g.e||!norm16(g.lines[0].ref))return false;
 const left=g.lines.filter(l=>l.e===g.e),right=g.lines.filter(l=>l.e===g.partner);
 if(Math.min(left.length,right.length)!==1||left.length+right.length!==g.lines.length)return false;
 const side=rows=>rows.every(l=>l.a===rows[0].a&&Math.sign(l.v)===Math.sign(rows[0].v)&&l.v);
 return side(left)&&side(right)&&left[0].a!==right[0].a&&new Set(g.lines.map(l=>key11(l.e,l.j,l.id||''))).size===g.lines.length
}
function matrix32(){
 const pairs=view18(),out=[];
 for(let e=0;e<entities.length;e++)for(let f=e+1;f<entities.length;f++){
  if(entity>=0&&entity!==e&&entity!==f)continue;
  const subset=pairs.filter(g=>(g.e===e&&g.partner===f)||(g.e===f&&g.partner===e)),rows=subset.flatMap(g=>g.lines);
  const key=key11(db.period,e,f,icCodes18()),start=db.open32?.[key],move=[e,f].map(i=>rows16(db,i,db.period).length?sum9(rows.filter(l=>l.e===i).map(l=>l.v)):null);
  const end=move.map((v,i)=>start&&v!=null?sum9([v,start.values[i]]):null);
  out.push({e,f,key,start,move,end,open:subset.filter(g=>!g.matched).length,gap:end.includes(null)?null:sum9(end)})
 }
 return out
}
function hints32(g){
 if(g.status!=='Missing side')return [];
 const a=g.lines[0],suggestions=[];
 for(const p of [previous10(db.period),db.period,nextPeriod(db.period)]){
  for(const l of rows16(db,g.partner,p))if(icCodes18().includes(l.a)&&a.a!==l.a&&l.v===-a.v&&norm16(l.party)===norm16(entities[g.e]))suggestions.push(l)
 }
 return suggestions
}
const format32=v=>v==null?'—':gbp(v);
const missing32=()=>view18().filter(g=>g.status==='Missing side'&&g.net);
function matrixBody32(){
 return `<div class="intro9 pair"><div><strong>Intercompany positions</strong><p>Enter signed opening balances for each pair. Each side uses its own GL movement. A dash means opening support or an extract is missing. Check individual matches even when totals agree.</p></div>${btn15('Matches','Go:IC','right')}</div>
 <section class="surface">${table11(['Company pair','#Opening A / B','#Activity A / B','#Closing A / B','#Net gap','Open',''],matrix32().map((r,i)=>`<tr><td>${esc(entities[r.e])}<br>${esc(entities[r.f])}</td>${[r.start?.values||[null,null],r.move,r.end].map(v=>num11(v.map(format32).join('<br>'))).join('')}${num11(format32(r.gap))}<td>${r.open}</td><td>${btn15('Opening','X32Start:'+i,'','link')}</td></tr>`).join(''))}</section>
 <div class="intro9"><strong>Missing counter-entries</strong><p>Possible timing and reference differences stay open until the extracts agree.</p></div>
 <section class="surface">${missing32().map((g,i)=>`<div class="item16"><div><strong>${esc(g.ref)}</strong><small>${esc(entities[g.e]+' → '+entities[g.partner])}</small></div><span>${hints32(g).length} possible offsets</span><strong>${gbp(g.net)}</strong>${btn15('Investigate','X32Check:'+i,'right','link')}</div>`).join('')||'<p class="row24">No one-sided references found.</p>'}</section>`
}
function draft32(g,offset){
 if(!g||!rows16(db,g.partner,db.period).length||hints32(g).length||!/^[\w.-]+$/.test(offset)||icCodes18().includes(offset))throw Error('Confirm both ledgers, resolve possible offsets and select a separate offset account.');
 const a=g.lines[0],code=icCodes18().find(k=>k!==a.a);
 return [['Status','Company','Date','Counterparty','Ref','Source voucher','Account','Signed GBP'],...[code,offset].map((c,i)=>['Draft only',entities[g.partner],a.d,entities[g.e],a.ref,a.j,c,amount(i?a.v:-a.v)])]
}
function handle32(a,x){
 const r=matrix32()[+x];
 if(a==='Start')return show('Opening balances',`<h2>${esc(db.period)} · signed GBP</h2>${[r.e,r.f].map((e,i)=>input('side32'+i,entities[e],r.start?amount(r.start.values[i]):'')).join('')}${input('basis32','Evidence reference',r.start?.basis||'')}${btn15('Save openings','X32Save:'+x,'check','primary')}`);
 if(a==='Save'){
  const basis=val('basis32').trim(),values=[0,1].map(i=>money10(val('side32'+i)));
  if(!basis)throw Error('Add opening evidence.');
  (db.open32??={})[r.key]={values,basis,by:db.actor};return finish('Opening balances updated')
 }
 const g=missing32()[+x],h=hints32(g);
 if(a==='Draft')return csv10('DRAFT-intercompany',draft32(g,val('offset32').trim()));
 show('Missing side · '+g.ref,`<h2>${esc(entities[g.partner])} · ${gbp(-g.net)}</h2><p>${esc([entities[g.e],g.lines[0].d,g.lines[0].j,g.lines[0].text].join(' · '))}</p>${h.length?'<p>Review these possible offsets before proposing any new journal.</p>'+h.map(l=>`<div class="log">${esc([l.d,l.j,l.ref,l.text,gbp(l.v)].join(' · '))}</div>`).join(''):!rows16(db,g.partner,db.period).length?'Import the other ledger first.':`<p>No same-amount offset found in the selected or adjacent imported months. Check completeness and splits before using this draft.</p>${input('offset32','Offset GL account','')}${btn15('Draft journal CSV','X32Draft:'+x,'download','primary')}`}`)
}
modules16.push({id:'X32',name:'IC positions',body:matrixBody32,handle:handle32})

