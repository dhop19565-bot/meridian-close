
'use strict';
const dims33={e:'Company',a:'Account',dept:'Department',loc:'Location',project:'Project',party:'Counterparty',by:'Posted by',ok:'Approved by',type:'Source'};
const ops33={a:'A',plus:'A + B',minus:'A − B',ratio:'A ÷ B (%)'};
function pivot33(r){
 const groups=new Map(),missing=[];
 const get=k=>{if(!groups.has(k))groups.set(k,{k,v:[[],[]],lines:[]});return groups.get(k)};
 const prefix=(a,p)=>p.split(',').some(c=>a.startsWith(c.trim()));
 const periods=[db.period,previous10(db.period)];
 periods.forEach((p,t)=>{
  for(const e of scope16()){
   const lines=rows16(db,e,p);
   if(!lines.length)missing.push(entities[e]+' · '+p);
   for(const l of lines){
    const label=k=>k==='e'?entities[e]:l[k]||'(Unassigned)';
    if(r.filter&&norm16(label(r.on))!==r.filter)continue;
    const m=prefix(l.a,r.a)?0:r.op!=='a'&&prefix(l.a,r.b)?1:-1;
    if(m<0)continue;
    const group=get(label(r.dim));group.v[t].push([m,l.v]);group.lines.push(l)
   }
  }
 });
 const budget=(r.budgets||[]).filter(b=>b.p===db.period&&b.e===entity);
 budget.forEach(b=>get(b.k));
 const values=Array.from(groups.values()).sort((a,b)=>a.k.localeCompare(b.k)).map(g=>{
  const sums=g.v.map(list=>[0,1].map(i=>sum9(list.filter(v=>v[0]===i).map(v=>v[1]))));
  const [now,last]=sums.map(([a,b],i)=>missing.some(x=>x.endsWith(periods[i]))?null:r.op==='a'?a:r.op==='plus'?sum9([a,b]):r.op==='minus'?sum9([a,-b]):b?prorate27(a*Math.sign(b),10000,Math.abs(b)):null);
  const plan=budget.find(b=>b.k===g.k)?.v??null;
  return {...g,cells:[...sums[0],now,last,last==null||now==null?null:sum9([now,-last]),plan,plan==null||now==null?null:sum9([now,-plan])]}
 });
 return {values,missing}
}
function report33(){
 return `<div class="intro9 pair"><div><strong>Saved GL reports</strong><p>Group signed movements, define a calculation and compare with the previous month or your budget. Views follow the company selection.</p></div><div class="tools">${db.lab16?btn15('Try example','X33Demo'):''}${btn15('Build report','X33New','plus','primary')}</div></div><div class="surface">${(db.reports33||[]).map(r=>`<div class="item16"><strong>${esc(r.name)}</strong><span>${dims33[r.dim]}</span><span>${ops33[r.op]}</span>${btn15('Run report','X33Run:'+r.id,'right','link')}</div>`).join('')||'<p class="row24">Try grouping all accounts starting with 6 by company.</p>'}</div>`
}
const cols33=r=>[dims33[r.dim],'A','B',ops33[r.op],'Prior','Change','Budget','Vs budget'];
const unit33=(r,n,i)=>n==null?'—':i>1&&r.op==='ratio'?amount(n)+'%':gbp(n);
function show33(r){
 const {values,missing}=pivot33(r);
 show(r.name,`<div class="wp9 gl11"><h2>${esc(db.period)} · ${esc(ops33[r.op])}</h2><p>Debit positive · A ${esc(r.a||'all')}${r.op==='a'?'':' · B '+esc(r.b)} · ${esc(r.filter?dims33[r.on]+' = '+r.filter:'No filter')}. Budget applies to this scope and month. Ratio changes are percentage points.</p>${missing.length?`<p class="warn">Missing extracts for ${esc(missing.join(', '))}. Components show loaded lines only. Incomplete results are blank.</p>`:''}
 ${btn15('Excel report','X33Excel:'+r.id,'download')}${table11([...cols33(r),''],values.slice(0,500).map((row,i)=>`<tr><td>${esc(row.k)}</td>${row.cells.map((n,j)=>num11(unit33(r,n,j))).join('')}<td>${btn15('Detail','X33Line:'+r.id+'|'+i,'right','link')}</td></tr>`).join(''))}<p>${values.length} rows · Up to 500 shown. A dash indicates missing data or a zero denominator.</p></div>`)
}
function excel33(r){
 const {values,missing}=pivot33(r),title=r.name+' · '+db.period;
 return book9({name:'Report',title,sub:(missing.length?'Incomplete extracts. ':'')+'Debit positive. Ratio in percentage points. Blank means unavailable.',widths:[36,20,20,20,20,20,20,20],head:cols33(r),rows:values.map(g=>[g.k,...g.cells.map(v=>v??'')])},
 {name:'Source',title,sub:'Current and preceding month',widths:[30,22,18,20,24,40,20],head:['Group','Company','Date','Account','Voucher','Text','Signed GBP'],rows:values.flatMap(g=>g.lines.map(l=>[g.k,entities[l.e],l.d,l.a,l.j,l.text||'',l.v]))})
}
function handle33(a,x=''){
 if(a==='New'||a==='Demo'){
  const demo=a==='Demo';
  return show('Build a report',`<h2>Monthly movement</h2>${input('name33','Report name',demo?'Operating costs vs rental income':'')}${pick4('dim33','Group by',dims33,'e')}${pick4('op33','Calculation',ops33,demo?'ratio':'a')}${input('a33','A · account prefixes, comma separated',demo?'6':'')}${input('b33','B · separate prefixes for calculations',demo?'4':'')}${pick4('on33','Filter dimension',dims33,'dept')}${input('filter33','Equals · optional','')}<p>Debit positive and credit negative. Ratios retain the sign of each balance.</p>${btn15('Save and run','X33Save','right','primary')}`)
 }
 if(a==='Save'){
  const rule={id:id4(),name:val('name33').trim(),op:val('op33'),dim:val('dim33'),on:val('on33'),filter:norm16(val('filter33')),a:val('a33').trim(),b:val('b33').trim(),budgets:[]};
  const list=k=>rule[k].split(',').map(s=>s.trim());
  if(!rule.name||!Object.hasOwn(dims33,rule.dim)||!Object.hasOwn(dims33,rule.on)||!Object.hasOwn(ops33,rule.op)||rule.a&&list('a').includes('')||rule.op!=='a'&&list('a').some(v=>list('b').some(u=>u.startsWith(v)||v.startsWith(u))))throw Error('Name your report and use separate non-overlapping prefixes for A and B.');
  pivot33(rule);(db.reports33??=[]).push(rule);finish('Saved report');return show33(rule)
 }
 const [key,i]=x.split('|'),r=db.reports33.find(r=>r.id===key);
 if(a==='Run')return show33(r);
 if(a==='Excel')return fileOut('Report-'+db.period+'.xlsx',excel33(r),xType);
 const row=pivot33(r).values[+i];
 if(a==='Line')return show(row.k,`<div class="wp9 gl11">${input('budget33','Budget for this selection · '+(r.op==='ratio'?'%':'GBP'),row.cells[5]==null?'':amount(row.cells[5]))}${btn15('Save budget','X33Budget:'+x,'check','primary')}${btn15('Back to report','X33Run:'+key)}${table11(['Date','Company','Voucher','Account','Description','#GBP'],row.lines.slice(0,300).map(l=>`<tr><td>${esc(l.d)}</td><td>${esc(entities[l.e])}</td><td>${esc(l.j)}</td><td>${esc(l.a)}</td><td>${esc(l.text||'')}</td>${num11(gbp(l.v))}</tr>`).join(''))}<p>First 300 lines from both months. Excel includes the full detail.</p></div>`);
 if(a==='Budget'){
  const v=money10(val('budget33'));r.budgets=r.budgets.filter(b=>b.e!==entity||b.p!==db.period||b.k!==row.k);
  r.budgets.push({k:row.k,e:entity,p:db.period,v});finish('Budget saved');show33(r)
 }
}
modules16.push({id:'X33',name:'Report builder',body:report33,handle:handle33})

