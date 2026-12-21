
'use strict';
const statements31=()=> (db.bank31||[]).filter(s=>scope16().includes(s.e)&&s.p===db.period);
function parse31(raw,e,a){
 if(!scope16().includes(e)||!/^[\w.-]+$/.test(a))throw Error('Check company and cash account.');
 const {header,rows}=grid10(delimited10(raw)),cols=['id','date','amount','description'].map(k=>header.map(norm16).indexOf(k));
 if(cols.includes(-1))throw Error('Use id, date, amount and description as column headings.');
 const ids=new Set(),p=db.period;
 const bank=rows.map((row,i)=>{
  const [id,d,x,text]=cols.map(c=>row[c]),v=money10(x);
  if(!id||ids.has(id)||!dateOK(d)||!d.startsWith(p)||!v)throw Error('Check the ID, month and non-zero amount on line '+(i+2));
  ids.add(id);return {id,d,v,text:text||''}
 });
 sum9(bank.map(r=>Math.abs(r.v)));
 return {id:id4(),bank,e,p,a,groups:[],revision:db.gl10?.data[e+'/'+p]?.id}
}
function recon31(s){
 const extract=db.gl10?.data[s.e+'/'+s.p],gl=(extract?.rows||[]).filter(l=>l.a===s.a);
 const stale=s.revision!==extract?.id,groups=stale?[]:s.groups,bank=s.bank;
 const bUsed=new Map(),gUsed=new Map();
 for(const g of groups){g.b.forEach(i=>bUsed.set(i,g));g.g.forEach(i=>gUsed.set(i,g))}
 const left=(lines,used)=>lines.map((l,i)=>i).filter(i=>!used.has(i));
 const b=left(bank,bUsed),g=left(gl,gUsed);
 const byValue=(lines,arr)=>group11(arr,i=>key11(lines[i].d,lines[i].v)),bm=byValue(bank,b),gm=byValue(gl,g);
 const auto=[];
 for(const [k,arr] of bm)if(arr.length===1&&gm.get(k)?.length===1)auto.push({b:arr,g:gm.get(k)});
 const delta=sum9([...bank.map(l=>l.v),...gl.map(l=>-l.v)]);
 return {gl,bank,stale,b,g,bUsed,gUsed,delta,auto,groups}
}
function link31(s,b,g){
 const d=recon31(s);
 if(d.stale||!b.length||!g.length||new Set(b).size!==b.length||new Set(g).size!==g.length||b.some(i=>!d.b.includes(i))||g.some(i=>!d.g.includes(i)))throw Error('Choose available lines from both sources.');
 const net=sum9([...b.map(i=>s.bank[i].v),...g.map(i=>-d.gl[i].v)]);
 if(net)throw Error('Selection differs by '+gbp(net));
 s.groups.push({id:id4(),b,g,by:db.actor,at:new Date().toISOString()})
}
function bank31(){
 return `<div class="intro9 pair"><div><strong>Cash matching · ${esc(db.period)}</strong><p>Reconcile signed bank movements to one GL account per statement. Use positive amounts for receipts. Matching leaves the ledger unchanged.</p></div><div class="tools">${db.lab16?btn15('Try example','X31Demo'):''}${btn15('Import statement','X31New','plus','primary')}</div></div><div class="surface">${statements31().map(s=>{
  const d=recon31(s);
  return `<div class="item16"><strong>${esc(entities[s.e])} · ${esc(s.a)}</strong><span>${d.stale?'GL changed · recheck':d.b.length+' bank / '+d.g.length+' GL open'}</span><strong>${gbp(d.delta)}</strong>${btn15('Match','X31Open:'+s.id,'right','link')}</div>`
 }).join('')||'<p class="row24">CSV columns · id, date, amount, description. Use YYYY-MM-DD and signed GBP.</p>'}</div>`
}
// The same rules the bank rec agent uses, tried on a copy.
function tips31(s){const copy={...s,groups:[...s.groups]};rules51(copy);return copy.groups.slice(s.groups.length)}
function matchPanel31(s){
 const d=recon31(s),ready=d.stale?0:tips31(s).length,weak=d.groups.filter(g=>g.weak).length;
 const side=(k,title,idx,arr)=>`<h3>${title} · ${idx.length} open</h3>${idx.slice(0,500).map(i=>`<label class="ack9"><input id="pick31${k}${i}" type="checkbox"><span>${esc([arr[i].d,arr[i].j||arr[i].id,arr[i].text].join(' · '))} <b>${gbp(arr[i].v)}</b></span></label>`).join('')}${idx.length>500?'First 500 open lines shown. Match to reveal more.':''}`;
 show('Cash matching · '+entities[s.e],`<div class="wp9"><h2>${esc(s.a)} · ${gbp(d.delta)} difference</h2>${d.stale?`<p>The GL changed. Clear the old links and check the new extract.</p>${btn15('Reset links','X31Reset:'+s.id)}`:`<p>The rules use the date, amount, name and any quoted reference. When two lines fit equally well they are left for you.${weak?' <strong>'+weak+' matches</strong> agree on the amount but not the name. Check those below.':''} For splits, select any number of lines on each side that total to the same signed amount.</p>
 ${task31(s)?`<div class="box"><h3>Bank reconciliation</h3><p>Uses the closing balance below as support and turns the ${d.b.length+d.g.length} unmatched lines into open items.</p>${input('closing31','Closing balance on the statement (£)',s.closing==null?'':amount(s.closing),'inputmode="decimal"')}${agent50(db,task31(s).owner)?`<p>${esc(team[task31(s).owner])} prepares this reconciliation. Save the closing balance and it will do the rest.</p>${btn15('Save closing balance','X31Closing:'+s.id,'check')}`:btn15('Update bank reconciliation','X31Feed:'+s.id,'check')}</div>`:`<p>No reconciliation task exists for this account, so matches cannot feed it.</p>`}
 <div class="tools">${ready?btn15('Match '+ready+' line'+(ready===1?'':'s')+' by rule','X31Auto:'+s.id,'check'):''}${btn15('Link selection','X31Link:'+s.id,'check','primary')}${btn15('CSV','X31CSV:'+s.id,'download')}</div>
 ${side('b','Statement',d.b,s.bank)}${side('g','Ledger',d.g,d.gl)}
 ${d.b.length?input('offset31','Offset account for selected unrecorded bank items','')+btn15('Draft journal CSV','X31Draft:'+s.id,'download'):''}
 <h3>Matched groups · ${d.groups.length}</h3>${d.groups.map(g=>`<div class="pair log"><span>${esc(g.b.map(i=>s.bank[i].id).join(', '))} ↔ ${esc(g.g.map(i=>d.gl[i].j).join(', '))} · ${gbp(sum9(g.b.map(i=>s.bank[i].v)))}${g.how?`<small>${esc(g.how+(g.why?' · '+g.why:''))}</small>`:''}</span>${btn15('Undo','X31Undo:'+s.id+'|'+g.id)}</div>`).join('')}`}</div>`)
}
function csv31(s){
 const d=recon31(s);
 return [['Company','Account','Source','ID','Date','Text','Signed GBP','Match','By','Time'],...[s.bank,d.gl].flatMap((rows,k)=>rows.map((l,i)=>{
  const m=(k?d.gUsed:d.bUsed).get(i);return [entities[s.e],s.a,k?'GL':'Bank',k?l.j:l.id,l.d,l.text,amount(l.v),m?.id||'Open',team[m?.by]||'',m?.at||'']
 }))]
}
// Bank reconciliation from the matches. Support is the statement's closing balance. Every unmatched line becomes an open item:
// a ledger line the bank has not seen adds its value, a bank line the ledger has not seen takes it away. Items brought forward
// clear when exactly one unmatched line this month settles them. Running it again rebuilds its own items and leaves typed ones alone.
const key31=s=>[s.e,s.a,s.p].join('|');
const task31=s=>db.months[s.p]?.tasks.find(t=>t.entity===s.e&&String(t.code)===s.a);
function stamp31(s){
 const d=recon31(s);
 return JSON.stringify([s.id,d.stale,db.gl10?.data[s.e+'/'+s.p]?.id??null,d.b,d.g])
}
function items31(s,t){
 const d=recon31(s),key=key31(s),start=s.p+'-01';
 const kept=structuredClone(t.items26||[]).filter(r=>r.from31!==key);
 for(const r of kept)if(r.closed31===key){delete r.closed;delete r.resolution;delete r.closed31}
 const lines=[...d.b.map(i=>({date:s.bank[i].d,v:-s.bank[i].v,ref:s.bank[i].id,reason:'On the bank statement, not in the ledger · '+s.bank[i].id+' · '+s.bank[i].text})),
  ...d.g.map(i=>({date:d.gl[i].d,v:d.gl[i].v,ref:d.gl[i].j,reason:'In the ledger, not on the bank statement · '+d.gl[i].j+' · '+(d.gl[i].text||d.gl[i].party||'')}))];
 const carried=kept.filter(r=>!r.closed&&r.date<start),settled=new Set();let cleared=0;
 for(const r of carried){
  const hits=lines.filter(l=>l.v===-r.v);
  if(hits.length!==1||carried.filter(x=>x.v===r.v).length!==1)continue;
  settled.add(hits[0]);cleared++;
  Object.assign(r,{closed:new Date().toISOString(),resolution:'Settled by '+hits[0].ref+' on '+hits[0].date,closed31:key})
 }
 const added=lines.filter(l=>!settled.has(l)).map(({date,v,reason})=>({date,v,reason,by:db.actor,from31:key}));
 return {items:[...kept,...added],added:added.length,cleared}
}
function feed31(s,closing){
 const t=task31(s),m=db.months[s.p],d=recon31(s);
 if(!t)throw Error('Add a reconciliation task for '+entities[s.e]+' account '+s.a+' first.');
 if(d.stale)throw Error('Recheck ledger first.');
 if(t.owner!==db.actor||t.phase>=2)throw Error(t.phase>=2?'Reopen the bank reconciliation first.':'Switch to '+team[t.owner]+', who prepares this reconciliation.');
 if(t.pp||t.map9||t.link9)throw Error('Disconnect the Excel or app link on this reconciliation first.');
 if(t.feed35||t.fed41)throw Error('This reconciliation already takes its support from another source.');
 if(d.b.length+d.g.length>200)throw Error('Match more lines first. Up to 200 can carry over as open items.');
 const plan=items31(s,t);
 s.closing=closing;t.items26=plan.items;t.fed31={statement:s.id,stamp:stamp31(s),at:new Date().toISOString()};
 note(m,t,db.actor,'Bank matching · '+plan.added+' open items · '+plan.cleared+' brought-forward items settled');
 saveEvidence(m,t,db.actor,t.gl,closing,'Bank statement '+s.p+' · '+s.bank.length+' lines · closing '+gbp(closing));
 return {t,...plan}
}
// The reconciliation no longer reflects the matches: lines were matched or undone, or the statement or ledger was replaced.
function stale31(t){
 if(!t.fed31)return false;
 const s=(db.bank31||[]).find(s=>s.p===db.period&&s.e===t.entity&&s.a===String(t.code));
 return !s||stamp31(s)!==t.fed31.stamp
}
let pending31;
async function handle31(a,x=''){
 if(a==='New')return show('Bank statement',`<h2>Import ${esc(db.period)} movements</h2><p>CSV with id, date (YYYY-MM-DD), amount and description. Include the full month. Importing a replacement resets links for that account.</p>${pick4('entity31','Company',Object.fromEntries(scope16().map(e=>[e,entities[e]])),scope16()[0])}${input('account31','Bank account code','1000')}${input('close31','Closing balance on the statement (£) · optional','','inputmode="decimal"')}<input type="file" id="statement31" accept=".csv">${btn15('Preview','X31Preview','right','primary')}`);
 if(a==='Preview'||a==='Demo'){
  const w=db,p=w.period,demo=a==='Demo'&&w.lab16,e=demo?scope16()[0]:+val('entity31'),code=demo?'1000':val('account31').trim();
  const file=$('#statement31')?.files?.[0];
  if(!demo&&(!file||file.size>4000000))throw Error('Choose a CSV below 4 MB.');
  const raw=demo?'id,date,amount,description\n'+rows16(w,e,p).filter(l=>l.a===code).flatMap((l,i)=>(i?[l.v]:[l.v-100000,100000]).map((v,j)=>[i+'-'+j,l.d,amount(v),l.text].join(','))).join('\n'):await file.text();
  if(w!==db||p!==db.period)throw Error('Reopen statement import.');
  const t=parse31(raw,e,code),closing=demo?'':val('close31').trim();if(closing)t.closing=money10(closing);pending31={w,t};
  return show('Confirm statement',`<h2>${esc(entities[e])} · ${esc(code)}</h2><p>${t.bank.length} rows · Net ${gbp(sum9(t.bank.map(l=>l.v)))} · Bank less GL ${gbp(recon31(t).delta)}${t.closing==null?'':' · Closing balance '+gbp(t.closing)}</p>${btn15(statements31().some(s=>s.e===e&&s.a===code)?'Replace statement and links':'Import and review','X31Apply','check','primary')}`)
 }
 if(a==='Apply'){
  const {w,t}=pending31;
  if(w!==db||!scope16().includes(t.e)||t.p!==db.period)throw Error('Preview again.');
  w.bank31=[...(w.bank31||[]).filter(s=>s.e!==t.e||s.a!==t.a||s.p!==t.p),t];pending31=null;finish('Statement imported');return matchPanel31(t)
 }
 const [key,gid]=x.split('|'),s=statements31().find(v=>v.id===key);if(!s)throw Error('Open the statement again.');
 const d=recon31(s),selected=k=>d[k].slice(0,500).filter(i=>$('#pick31'+k+i)?.checked);
 if(a==='Open')return matchPanel31(s);
 if(a==='CSV')return csv10('Cash-'+s.p,csv31(s));
 if(a==='Reset'){s.groups=[];s.revision=db.gl10?.data[s.e+'/'+s.p]?.id}
 else if(d.stale)throw Error('Recheck ledger first.');
 else if(a==='Auto')s.groups.push(...tips31(s));
 else if(a==='Link')link31(s,selected('b'),selected('g'));
 else if(a==='Feed'){
  const raw=val('closing31').trim();if(!raw)throw Error('Enter the closing balance shown on the statement.');
  const r=feed31(s,money10(raw));finish('Bank reconciliation updated · '+r.added+' open items');return task(r.t.id)
 }
 else if(a==='Closing'){
  if(task31(s)?.phase>=2)throw Error('Return the bank reconciliation before changing its closing balance.');
  const raw=val('closing31').trim();if(!raw)throw Error('Enter the closing balance shown on the statement.');
  s.closing=money10(raw)
 }
 else if(a==='Undo')s.groups=s.groups.filter(g=>g.id!==gid);
 else if(a==='Draft'){
  const code=val('offset31').trim(),idx=selected('b');
  if(!idx.length||!/^[\w.-]+$/.test(code)||code===s.a)throw Error('Select open bank lines and a different offset account.');
  return csv10('DRAFT-cash',[['Status','Company','Date','Bank ID','Account','Signed GBP','Text'],...idx.flatMap(i=>[s.a,code].map((c,k)=>['Review before posting',entities[s.e],s.bank[i].d,s.bank[i].id,c,amount(s.bank[i].v*(k?-1:1)),s.bank[i].text]))])
 }
 finish('Cash matches updated');matchPanel31(s)
}
modules16.push({id:'X31',name:'Cash matching',body:bank31,handle:handle31})

