
'use strict';
let ui11={},data11=null;
function reset11(p=db.period){
 ui11={w:db,p,tab:0,search:'',rule:'',user:'',offset:0};data11=null
}
const key11=(...parts)=>JSON.stringify(parts);
const acct11=r=>key11(r.e,r.a);
const voucher11=r=>key11(r.e,r.d.slice(0,7),r.j);
const change11=n=>n==null?'—':(n>0?'+':'')+gbp(n);
function group11(list,key){
 const groups=new Map();
 for(const r of list){
  const k=key(r);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)
 }
 return groups
}
const checks11={balance:'Unbalanced voucher',dup:'Possible duplicate',again:'Already entered in an earlier month',near:'Same invoice number, similar amount',cross:'Same bill in two companies',moved:'Not the usual account',twin:'Same supplier and amount twice',asset:'May be an asset',self:'Same poster and approver',missing:'Manual · no approver shown',large:'Large manual posting',weekend:'Weekend date'};
const reasons11={balance:'The voucher does not net to zero in the imported company month. Check the full extract.',dup:'The same supplier, invoice, account and signed value appear on different vouchers. Where the extract has no supplier column, the invoice number, account and value are compared. Bills cancelled by a credit note with the same number are left out.',again:'The same supplier, invoice number, account and value were posted in an earlier month. Numbers that come round every month, such as contract numbers, are left out.',near:'The same supplier and invoice number appear on two vouchers with nearly the same amount, the same digits in another order, or a nought too many or too few.',cross:'Another company in this workspace has the same supplier, invoice number and value. Check which company the bill belongs to, or whether it was shared.',moved:'This looks like a regular bill that went to a different account in each of the last three months.',twin:'Two vouchers have the same supplier name, account and value but different invoice numbers. It may be one bill keyed twice, or two real ones. Pairs that also appeared last month are left out.',asset:'A cost of £2,500 or more whose description reads like buying or installing equipment. Check it against your capitalisation policy.',self:'The names in the poster and approver fields match. Check the approval history.',missing:'This manual posting has no approver value in the extract. Check the source workflow.',large:'A manual line meets the selected absolute amount threshold.',weekend:'The accounting date is Saturday or Sunday. Confirm the intended period.'};
// Supplier names are typed in different ways, so company endings, punctuation and invoice words are ignored.
const same11=s=>String(s||'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w&&!/^(ltd|limited|plc|llp|inv|invoice|no|bill|the|purchase|vendor|supplier|customer|payment|receipt|grni)$/.test(w)).join(' ');
const asset11=t=>{const s=String(t||'').replace(/\bpurchase (invoice|order|ledger|inv|credit)\b/ig,' ');return (/\b(new|replacement|refit|resurfacing|upgrade|purchase[sd]?|install(ed|ation)?|fit ?out|refurbish(ed|ment)|supply and (fit|install))\b/i.test(s)||/\b(forklift|boiler|server|laptops?|vehicle|van|machine|machinery|racking|furniture|air conditioning|equipment|terminals?|tills?|computers?|printers?|\d+ ?x|x ?\d+)\b/i.test(s))&&!/\b(hire|hosting|rental|rent|leas(e|ing)|service|servicing|maintenance|repairs?|subscription|licen[cs]e|insurance|new (year|starter|hire|joiner)s?)\b/i.test(s)};
function summarize11(groups,p,threshold,basis='month'){
 const prev=basis==='year'?(+p.slice(0,4)-1)+p.slice(4):previous10(p),now=groups.filter(g=>g.p===p),was=groups.filter(g=>g.p===prev);
 const rows=now.flatMap(g=>g.rows),prior=was.flatMap(g=>g.rows);
 const journals=group11(rows,voucher11),byAcct=group11(rows,acct11),old=group11(prior,acct11);
 const flags=new Map(rows.map(r=>[r,[]]));
 const index=new Map(rows.map((r,i)=>[r,i]));
 const add=(r,k)=>flags.get(r).push(k);
 const norm=x=>(x||'').trim().toLowerCase().replace(/\s+/g,' ');
 // Without a supplier column the invoice number has to do, and it must have digits in it to be one.
 const bill=r=>norm(r.ref).replace(/[^a-z0-9]/g,'').replace(/^(invoice|inv)(?=\d)/,'');
 const dup=group11(rows.filter(r=>r.ref&&r.v!==0&&(r.party||/\d{3}/.test(r.ref))),r=>key11(r.e,same11(r.party),bill(r),r.a,r.v));
 // A bill, its credit note and the bill again is one bill, not two.
 const mirror=r=>key11(r.e,same11(r.party),bill(r),r.a,-r.v);
 for(const set of dup.values())if(new Set(set.map(x=>x.j)).size>1&&set.length-(dup.get(mirror(set[0]))?.length||0)>1)for(const r of set)add(r,'dup');
 // Costs only: the same bill keyed under another invoice number.
 const cost=r=>r.v>0&&(typeof settings16==='function'?settings16(db).prefix:'5,6,7,8').split(',').some(k=>r.a.startsWith(k.trim())),named=r=>same11(r.party||(typeof party16==='function'?party16(r.text):''));
 const twins=list=>group11(list.filter(r=>r.ref&&r.v>=10000&&cost(r)&&named(r)),r=>key11(r.e,named(r),r.a,r.v)),usual=twins(prior);
 for(const [k,set] of twins(rows))if(set.length===2&&set[0].j!==set[1].j&&bill(set[0])!==bill(set[1])&&!(usual.get(k)?.length>1))for(const r of set)add(r,'twin');
 // The same bill in an earlier month, in another company, or keyed again with the amount slightly wrong.
 const numbered=r=>r.ref&&/\d{3}/.test(r.ref)&&cost(r),digits=v=>[...String(v)].sort().join('').replace(/^0+/,''),billKey=r=>key11(r.e,named(r),bill(r),r.a,r.v),earlier=new Map();
 for(const g of groups)if(g.p<p)for(const r of g.rows)if(numbered(r)&&r.v>=10000){const k=billKey(r);earlier.set(k,(earlier.get(k)||new Set()).add(g.p))}
 const credited=new Set([...prior,...rows].filter(r=>r.ref&&r.v<0).map(r=>key11(r.e,bill(r),r.a,-r.v)));
 for(const r of rows)if(numbered(r)&&earlier.get(billKey(r))?.size===1&&!credited.has(key11(r.e,bill(r),r.a,r.v)))add(r,'again');
 for(const set of group11(rows.filter(r=>numbered(r)&&r.v>=10000),r=>key11(r.e,named(r),bill(r),r.a)).values()){
  if(set.length!==2||set[0].j===set[1].j||set[0].v===set[1].v||credited.has(key11(set[0].e,bill(set[0]),set[0].a,set[0].v))||credited.has(key11(set[0].e,bill(set[0]),set[0].a,set[1].v)))continue;
  const [x,y]=set.map(r=>r.v);if(digits(x)===digits(y)||Math.abs(x-y)*20<=Math.max(x,y))for(const r of set)add(r,'near')
 }
 for(const set of group11(rows.filter(r=>numbered(r)&&r.v>=10000&&named(r)),r=>key11(named(r),bill(r),r.v)).values())if(new Set(set.map(r=>r.e)).size>1)for(const r of set)add(r,'cross');
 if(typeof regular16==='function')for(const e of new Set(now.map(g=>g.e))){
  const months=[p];while(months.length<4)months.push(previous10(months.at(-1)));
  for(const s of regular16(months.map(m=>groups.find(g=>g.e===e&&g.p===m)?.rows||[]),(settings16(db).prefix)))if(s.moved&&flags.has(s.moved))add(s.moved,'moved')
 }
 for(const r of rows)if(r.v>=250000&&cost(r)&&asset11(r.text||''))add(r,'asset');
 for(const entries of journals.values())if(totals10(entries).net!==0)for(const r of entries)add(r,'balance');
 for(const r of rows){
  if(r.by&&r.ok&&norm(r.by)===norm(r.ok))add(r,'self');
  if(/\b(manual|mj|manual journal|manual entry)\b/i.test(r.type||'')){
   if(!r.ok)add(r,'missing');
   if(Math.abs(r.v)>=threshold)add(r,'large')
  }
  if([0,6].includes(new Date(r.d+'T00:00Z').getUTCDay()))add(r,'weekend')
 }
 const accounts=[];
 for(const k of new Set([...byAcct.keys(),...old.keys()])){
  const lines=byAcct.get(k)||[],before=old.get(k)||[],r=lines[0]||before[0];
  if(!now.some(g=>g.e===r.e))continue;
  const totals=totals10(lines),base=was.some(g=>g.e===r.e)?totals10(before).net:null;
  accounts.push({...totals,a:r.a,e:r.e,n:r.n||before[0]?.n||codes[r.a]||'Account',lines,before,base,delta:base==null?null:totals.net-base,issues:lines.filter(r=>flags.get(r).length).length})
 }
 accounts.sort((a,b)=>Math.abs(b.delta??b.net)-Math.abs(a.delta??a.net)||a.a.localeCompare(b.a));
 const flagged=rows.filter(r=>flags.get(r).length);
 return {rows,prior,journals,flags,index,accounts,flagged,prev,p,threshold,now,basis,...totals10(rows)}
}
function select11(){
 if(ui11.w!==db)reset11();
 const groups=months10(),dates=[...new Set(groups.map(g=>g.p))].sort().reverse();
 if(!dates.includes(ui11.p))reset11(dates.includes(db.period)?db.period:dates[0]);
 data11=summarize11(groups,ui11.p,db.gl10.threshold||2500000,db.gl10.fluxBasis);
 return dates
}
const issueCount11=(d,rows)=>new Set(rows.map(voucher11)).size;
const label11=(r)=>r.a+' · '+(r.n||codes[r.a]||'Account');
const num11=(v,c='')=>`<td class="num11 ${c}">${v}</td>`;
const row11=(cmd,content)=>`<tr class="line11" data-do="gl${cmd}">${content}</tr>`;
const table11=(h,body)=>`<div class="scroll"><table><thead><tr>${h.map(s=>`<th class="${s.startsWith('#')?'num11':''}">${esc(s.replace(/^#/,''))}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
const tag11=k=>`<span class="issue11">${esc(checks11[k])}</span>`;
function analysis11(){
 if(!months10().length)return empty10();
 const dates=select11(),d=data11,unbalanced=issueCount11(d,d.flagged.filter(r=>d.flags.get(r).includes('balance')));
 const movers=d.accounts.filter(a=>a.delta).slice(0,4),max=Math.max(...movers.map(a=>Math.abs(a.delta)),1);
 const missing=d.now.filter(g=>!months10().some(h=>h.e===g.e&&h.p===d.prev));
 const stats=[['Total debits',gbp(d.dr),d.rows.length.toLocaleString()+' postings'],['Total credits',gbp(d.cr),d.journals.size+' vouchers'],['Net activity',gbp(d.net),unbalanced?unbalanced+' unbalanced vouchers':'All imported vouchers balance'],['Flagged vouchers',issueCount11(d,d.flagged),d.flagged.length+' lines to check']];
 return `<div class="gl11"><div class="pair scope11"><div><strong>Ledger period</strong> <select id="glPeriod" aria-label="GL period">${dates.map(p=>opt(p,fmt(p,true),d.p)).join('')}</select></div><div class="tools">${btn15('Ask the ledger','Ask','search','primary')}${glb('Import history','History','history')}${glb('Check settings','Settings','grid')}</div></div>
 ${d.p!==db.period?`<p class="warn">Viewing ${fmt(d.p,true)} activity. Your close is still set to ${fmt(db.period,true)}.</p>`:''}
 <section class="surface stats11">${stats.map(([s,n,m],i)=>`<button data-do="glTab:${i===3?2:i===2?0:1}"><span>${s}</span><strong class="${i===2&&d.net?'late':''}">${n}</strong><small>${m}</small></button>`).join('')}</section>
 <div class="charts11"><section class="surface"><div class="pair"><h3>Largest changes</h3><small>vs ${fmt(d.prev,true)}</small></div>
 ${movers.map(a=>`<button class="bar11" data-do="glAccount:${d.accounts.indexOf(a)}"><span>${esc(label11(a))}${d.now.length>1?`<small>${esc(entities[a.e])}</small>`:''}</span><span class="track11"><i class="${a.delta<0?'neg11':''}" style="width:${100*Math.abs(a.delta)/max}%"></i></span><strong>${change11(a.delta)}</strong></button>`).join('')||'<p>'+ (missing.length?'Load a prior month to compare activity.':'No changes in net activity.')+'</p>'}
 <small>Debits less credits. A positive change means more net debits.${missing.length?' No comparison for '+esc(missing.map(g=>entities[g.e]).join(', '))+'.':''}</small></section>
 <section class="surface"><div class="pair"><h3>Checks by voucher</h3>${glb('See all','Tab:2','right','link')}</div>
 ${Object.keys(checks11).map(k=>[k,issueCount11(d,d.flagged.filter(r=>d.flags.get(r).includes(k)))]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>`<button class="reason11" data-do="glRule:${k}"><span>${esc(checks11[k])}</span><strong>${n}</strong></button>`).join('')||'<p>No matches on available fields.</p>'}<small>Checks may overlap. A flag needs investigation.</small></section></div>
 <div class="tabs">${['Accounts','Postings','Flags','By poster',...(typeof tie12==='function'?['Trial balance','Investigations','Variances']:[])].map((l,i)=>`<button class="${i===ui11.tab?'active':''}" data-do="glTab:${i}">${l}</button>`).join('')}</div>
 <section class="surface" id="glBody">${body11()}</section></div>`
}
function body11(){
 if(ui11.tab===6)return variance13();
 if(ui11.tab>=4)return body12();
 const posters=[...new Set(data11.rows.map(r=>r.by||''))].sort();
 return `${ui11.account?'<div class="intro9">Account '+esc(JSON.parse(ui11.account)[1])+' · '+glb('All accounts','Tab:1','','link')+'</div>':''}<div class="pair toolbar tools11"><label class="search">${ic('search')}<input id="glFind" value="${esc(ui11.search)}" placeholder="${ui11.tab===0?'Find account or company':ui11.tab===3?'Find poster':'Search voucher, user, supplier…'}" aria-label="Search ledger"></label>
 <div class="tools">${[1,2].includes(ui11.tab)?`<select id="glUser" aria-label="Poster">${opt('','All posters',ui11.user)+posters.map(x=>opt('u'+x,x||'Not recorded',ui11.user)).join('')}</select>`:''}
 ${ui11.tab===2?`<select id="glRule" aria-label="Flag type">${opt('','All checks',ui11.rule)+Object.entries(checks11).map(([k,v])=>opt(k,v,ui11.rule)).join('')}</select>`:''}
 ${glb('Export CSV','CSV','download')}</div></div><div id="glResults">${results11()}</div>`
}
function filter11(){
 const d=data11,q=ui11.search.toLowerCase().trim(),match=s=>s.toLowerCase().includes(q);
 if(ui11.tab===0)return d.accounts.filter(a=>match(label11(a)+' '+entities[a.e]));
 if(ui11.tab===3)return Array.from(group11(d.rows,r=>r.by||'')).map(([user,rows])=>({user,rows,...totals10(rows),count:issueCount11(d,rows),flagged:issueCount11(d,rows.filter(r=>d.flags.get(r).length))})).filter(r=>match(r.user||'Not recorded')).sort((a,b)=>b.flagged-a.flagged||b.count-a.count);
 return (ui11.tab===2?d.flagged:d.rows).filter(r=>(!ui11.account||acct11(r)===ui11.account)&&(!ui11.rule||d.flags.get(r).includes(ui11.rule))&&(!ui11.user||'u'+(r.by||'')===ui11.user)&&match([entities[r.e],r.d,r.j,label11(r),r.by,r.ok,r.party,r.text,r.ref,r.type,amount(r.v),r.id].join(' ')))
}
function results11(){
 const d=data11,all=filter11(),start=ui11.offset,end=Math.min(start+40,all.length),items=all.slice(start,end);
 if(!items.length)return `<div class="intro9">No matching results. ${glb('Clear filters','Tab:'+ui11.tab,'','link')}</div>`;
 let table;
 if(ui11.tab===0)table=table11(['Account / company','#Debits','#Credits','#Movement','#Prior month','#Change','#Flags'],items.map(a=>{
  const cmd='Account:'+d.accounts.indexOf(a);
  return row11(cmd,`<td>${glb(label11(a),cmd,'','link')}<small>${esc(entities[a.e])}</small></td>`+[a.dr,a.cr,a.net,a.base].map(n=>num11(gbp(n))).join('')+num11(change11(a.delta))+num11(a.issues))
 }).join(''));
 else if(ui11.tab===3)table=table11(['Posted by','#Vouchers','#Lines','#Debits','#Credits','#Flagged vouchers'],items.map((r,i)=>row11('Poster:'+(start+i),`<td>${glb(r.user||'Not recorded','Poster:'+(start+i),'','link')}</td>`+[r.count,r.rows.length,gbp(r.dr),gbp(r.cr),r.flagged].map(v=>num11(v)).join(''))).join(''));
 else table=table11(['Voucher / date','Account / narration','Posted by / approved by','#Signed GBP','Checks'],items.map(r=>{
  const cmd='Journal:'+d.index.get(r);
  return row11(cmd,`<td>${glb(r.j,cmd,'','link')}<small>${esc(r.d)} · ${esc(entities[r.e])}</small></td><td>${esc(label11(r))}<small>${esc(r.text||r.party)}</small></td><td>${esc(r.by||'Unknown')}<small>${esc(r.ok||'No approver shown')}</small></td>`+num11(gbp(r.v))+`<td>${d.flags.get(r).map(tag11).join(' ')||'—'}</td>`)
 }).join(''));
 return table+`<div class="pair foot11"><small>${start+1}–${end} of ${all.length} ${[1,2].includes(ui11.tab)?'lines · Net '+gbp(totals10(all).net):'results'}</small><div class="tools">${start?glb('Previous','More:-1'):''}${end<all.length?glb('Next','More:1'):''}</div></div>`
}
function export11(){
 const d=data11,rows=filter11(),id=ui11.tab;
 const grid=id===0?[['Company','Account','Name','Debit','Credit','Net','Prior','Change','Flagged lines'],...rows.map(r=>[entities[r.e],r.a,r.n,...[r.dr,r.cr,r.net,r.base,r.delta].map(amount),r.issues])]:id===3?[['Poster','Vouchers','Lines','Debit','Credit','Flagged vouchers'],...rows.map(r=>[r.user,r.count,r.rows.length,amount(r.dr),amount(r.cr),r.flagged])]:[['Company','Posting date','Voucher','Line ID','Account','Name','Signed GBP','Description','Supplier','Invoice','Source','Posted by','Approved by','Checks'],...rows.map(r=>[entities[r.e],r.d,r.j,r.id,r.a,r.n,amount(r.v),r.text,r.party,r.ref,r.type,r.by,r.ok,d.flags.get(r).map(k=>checks11[k]).join(' / ')])];
 csv10('GL-'+['accounts','postings','flags','users'][id]+'-'+d.p,grid)
}


function account11(i){
 const d=data11,a=d.accounts[i];ui11.back=i;
 const drivers=group11([...a.lines,...a.before],r=>r.party||r.text||r.type||'Other postings');
 const top=Array.from(drivers).map(([name,rows])=>{
  const now=totals10(rows.filter(r=>r.d.startsWith(d.p))).net,before=totals10(rows.filter(r=>r.d.startsWith(d.prev))).net;
  return {name,now,before,delta:now-before}
 }).sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta)).filter(x=>x.delta);
 show('Account movement · '+entities[a.e],`<div class="wp9 gl11"><h2>${esc(label11(a))}</h2>
 <div class="tie9"><div><small>${fmt(d.p,true)}</small>${gbp(a.net)}</div><div><small>${fmt(d.prev,true)}</small>${gbp(a.base)}</div><div><small>Change</small><strong>${change11(a.delta)}</strong></div></div>
 <p>${a.lines.length} postings · Debits ${gbp(a.dr)} · Credits ${gbp(a.cr)}</p>
 ${a.delta==null?'<p>No prior month for this company.</p>':top.length?`<h3>What changed?</h3><p>${esc(top[0].name)} had the largest change, from ${gbp(top[0].before)} to ${gbp(top[0].now)}. Grouped by supplier, then description where supplier is missing.</p>
 ${top.slice(0,5).map(r=>`<div class="pair log"><span>${esc(r.name)}</span><strong>${change11(r.delta)}</strong></div>`).join('')}`:'<p>Net activity is unchanged.</p>'}
 ${a.base!=null&&a.delta?glb('Explain movement','Explain:'+i,'file','primary'):''}
 ${typeof tieLink12==='function'?tieLink12(a):''}
 <div class="pair"><h3>Largest postings</h3>${glb('Show account lines','Lines:'+i,'right','link')}</div>
 ${a.lines.slice().sort((r,s)=>Math.abs(s.v)-Math.abs(r.v)).slice(0,30).map(r=>`<div class="pair log"><div>${glb(r.j,'Detail:'+d.index.get(r),'','link')} · ${esc(r.d)}<small>${esc(r.text||r.party)}</small></div><strong>${gbp(r.v)}</strong></div>`).join('')}
 ${a.before.length?`<details><summary>Prior period · ${a.before.length} lines</summary>${a.before.slice(0,40).map(r=>`<p>${esc(r.d+' · '+r.j+' · '+(r.text||''))} · ${gbp(r.v)}</p>`).join('')}${glb('Explore prior month','Prior:'+i,'right','link')}</details>`:''}</div>`)
}
function journal11(idx,back=false){
 const d=data11,r=d.rows[idx],rows=d.journals.get(voucher11(r)),s=totals10(rows);
 const flags=[...new Set(rows.flatMap(x=>d.flags.get(x)))];
 show('Voucher · '+entities[r.e],`<div class="wp9 gl11">${back?glb('Back to movement','Account:'+ui11.back,'','link'):''}
 <h2>${esc(r.j)}</h2><p>${fmt(d.p,true)} · ${rows.length} imported lines · ${esc(db.gl10.imports.find(m=>m.id===d.now.find(g=>g.e===r.e).id&&m.groups.some(g=>g.e===r.e&&g.p===d.p))?.name)}</p>
 <div class="tie9"><div><small>Debits</small>${gbp(s.dr)}</div><div><small>Credits</small>${gbp(s.cr)}</div><div><small>Difference</small><strong class="${s.net?'late':''}">${gbp(s.net)}</strong></div></div>
 ${flags.map(k=>`<div class="warn"><strong>${esc(checks11[k])}</strong><p>${esc(reasons11[k])}</p></div>`).join('')}
 ${typeof review12==='function'?review12(r,idx):''}
 <h3>Voucher lines</h3>${rows.map(x=>`<div class="log"><div class="pair"><strong>${esc(label11(x))}</strong><strong>${x.v<0?'Cr':'Dr'} ${gbp(Math.abs(x.v))}</strong></div>
 <p>${esc([x.d,x.type,x.id?'Line '+x.id:'',x.text,x.party,x.ref].filter(Boolean).join(' · '))}</p><div class="pair"><small>Posted by ${esc(x.by||'unknown')}</small><small>Approved by ${esc(x.ok||'unknown')}</small></div></div>`).join('')}
 <small>Names come from the uploaded file. Missing fields do not prove that approval was absent.</small></div>`)
}
function refresh11(){ui11.offset=0;$('#glResults').innerHTML=results11()}
function tab11(n,extra={}){
 Object.assign(ui11,{tab:n,offset:0,search:'',user:'',rule:'',account:null},extra);
 panel.close();render()
}
function handle11(a,x){
 const d=data11;
 switch(a){
 case 'glTab':return tab11(+x);
 case 'glRule':return tab11(2,{rule:x});
 case 'glPoster':return tab11(1,{user:'u'+filter11()[+x].user});
 case 'glMore':ui11.offset+=40*Number(x);$('#glResults').innerHTML=results11();return;
 case 'glJournal':return journal11(+x);
 case 'glDetail':return journal11(+x,true);
 case 'glAccount':return account11(+x);
 case 'glPrior':case 'glLines':{
  const row=d.accounts[+x];entity=row.e;if(a==='glPrior')ui11.p=d.prev;
  return tab11(1,{account:acct11(row)})
 }
 case 'glSettings':return show('Ledger checks',`<h2>Large manual journals</h2><p>The threshold applies per line across this workspace. Only sources marked Manual or MJ qualify.</p>${input('glLimit','Absolute threshold (£)',amount(d.threshold))}${glb('Apply checks','Limit','check','primary')}<h3>Other checks</h3>${Object.keys(checks11).filter(k=>k!=='large').map(k=>`<p><b>${esc(checks11[k])}</b> · ${esc(reasons11[k])}</p>`).join('')}<h3>Field coverage</h3>${[['by','Poster'],['ok','Approver'],['party','Supplier'],['ref','Invoice'],['type','Source']].map(([k,label])=>`<p>${label} · ${d.rows.filter(r=>r[k]).length} of ${d.rows.length} lines</p>`).join('')}`);
 case 'glLimit':{
  const limit=money10(val('glLimit'));if(limit<=0)throw Error('Enter a positive threshold.');
  db.gl10.threshold=limit;note(month(),null,db.actor,'GL threshold · '+gbp(limit));ui11.offset=0;return finish('Checks updated')
 }
 case 'glHistory':return show('Ledger imports',`<h2>Import history</h2><p>Each replacement keeps the earlier control totals. Save original exports separately.</p>`+db.gl10.imports.map(v=>`<div class="log"><b>${esc(v.name)}</b><p>${esc(team[v.who])} · ${esc(v.at.slice(0,16).replace('T',' '))} UTC</p>${v.groups.map(g=>`<small>${esc(entities[g.e])} · ${g.p} · ${g.count} lines · Dr ${gbp(g.dr)} · Cr ${gbp(g.cr)}${g.prior?' · Replaced '+g.prior+' lines':''}</small>`).join('')}</div>`).join(''));
 case 'glCSV':return export11();
 default:if(typeof handle12==='function')return handle12(a,x)
 }
}

