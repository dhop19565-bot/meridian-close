
'use strict';
const prefix19=()=>db.revenue19||'4';
function class19(a){
 const match=s=>s.split(',').some(k=>String(a).startsWith(k.trim()));
 return match(prefix19())?'Income':match(settings16(db).prefix)?'Expenses':'Outside P&L'
}
function report19(scope=scope16()){
 const p=db.period,prior=previous10(p),data=scope.flatMap(e=>[rows16(db,e,p),rows16(db,e,prior)]).flat();
 const journals=(db.adjust16||[]).filter(r=>scope.includes(r.e)&&r.p===p&&valid17(r));
 const byAccount=group11(data,r=>r.a);
 const result=[];
 for(const [a,rows] of byAccount){
  const type=class19(a),now=rows.filter(r=>r.d.startsWith(p)),before=rows.filter(r=>r.d.startsWith(prior));
  const raw=totals10(now).net,old=totals10(before).net;
  const proposed=journals.filter(j=>j.expense===a).reduce((s,j)=>s+(j.kind==='Accrual'?1:-1)*j.value,0);
  result.push({a,n:rows[0].n||codes[a]||a,type,raw,old,proposed})
 }
 const ready=scope.length>0&&scope.every(e=>rows16(db,e,p).length),comparable=ready&&scope.every(e=>rows16(db,e,prior).length);
 const totals=['Income','Expenses','Net result'].map(type=>{
  const lines=result.filter(r=>r.type!=='Outside P&L'&&(type==='Net result'||r.type===type)),sign=type==='Expenses'?1:-1;
  const sum=k=>lines.reduce((s,r)=>s+r[k]*sign,0);
  return {type,now:ready?sum('raw'):null,prior:comparable?sum('old'):null,impact:ready?sum('proposed'):null,adjusted:ready?sum('raw')+sum('proposed'):null}
 });
 const net=totals[2],drivers=result.filter(r=>r.type!=='Outside P&L'&&r.old!==r.raw).sort((a,b)=>Math.abs(b.raw-b.old)-Math.abs(a.raw-a.old)).slice(0,4);
 const narrative=!ready?'Import current ledger activity for every selected company.':`Recorded net result ${gbp(net.now)}. `+(comparable?`Change from ${fmt(prior,true)} ${change11(net.now-net.prior)}. `+drivers.map(r=>r.n+' contributed '+change11(r.old-r.raw)+'.').join(' '):'Prior data incomplete.')+` Approved proposal impact ${change11(net.impact)}.`;
 return {result,totals,ready,comparable,narrative,scope,p,prior,journals}
}
const context19=()=>key11(db.period,...scope16());
const stamp19=d=>key11(d.scope.map(e=>rev16(db,e,d.p)),d.journals.map(r=>r.uid),prefix19(),settings16(db).prefix);
function note19(d){
 const n=db.report19?.[context19()];
 return n?.stamp===stamp19(d)?n.text:''
}
function excel19(d){
 const title='Meridian   /   '+d.p+'   /   '+d.scope.map(i=>entities[i]).join(', ');
 return book9({name:'Management',title,sub:'GBP · Before group eliminations. Proposal impact is illustrative. Confirm entries have not already been posted.',widths:[36,23,23,24,25],head:['P&L','Previous','Recorded','Approved impact','Illustrative'],rows:[...d.totals.map(t=>[t.type,t.prior,t.now,t.impact,t.adjusted]),[],['Ledger commentary',d.narrative],['Management note',note19(d)],['Income prefixes',prefix19()],['Expense prefixes',settings16(db).prefix]]},
 {name:'Account activity',title,sub:'Signed activity · positive debit, negative credit · includes accounts excluded from management P&L.',widths:[19,37,21,20,20,22],head:['Code','Account','Category','Prior','Recorded','Proposal'],rows:d.result.map(r=>[r.a,r.n,r.type,d.comparable?r.old:null,r.raw,r.proposed])})
}
function body19(){
 const d=report19(),text=note19(d);
 return `<div class="pair intro9"><div><strong>Monthly management accounts</strong><p>Income ${esc(prefix19())} · Expenses ${esc(settings16(db).prefix)} · Before group eliminations</p></div><div class="tools">${btn15('Mapping','MMap','grid')}${d.ready?btn15('Excel report','MExport','download','primary'):''}</div></div>
 <div class="surface">${table11(['P&L','#Previous','#Recorded','#Approved impact','#Illustrative result'],d.totals.map(r=>`<tr><td><strong>${r.type}</strong></td>${[r.prior,r.now,r.impact,r.adjusted].map(v=>num11(gbp(v))).join('')}</tr>`).join(''))}</div>
 <p class="warn">Illustrative result assumes all approved Finance desk proposals for this period are unposted. Verify prior releases, reversals, completeness and account classification separately.</p>
 <div class="intro9"><strong>Draft commentary</strong><p>${esc(d.narrative)}</p>${db.report19?.[context19()]&&!text?'<p class="late">Inputs changed. Recheck the prior note.</p>':''}${d.ready?btn15('Management note','MNote','file','link'):''}${text?'<p>'+esc(text)+'</p>':''}</div>
 <details><summary>Check account classification · ${d.result.length}</summary>${d.result.map(r=>`<div class="pair log"><span>${esc(r.a+' · '+r.n)} · ${r.type}</span><strong>${gbp(r.raw)}</strong></div>`).join('')}</details>`
}
function handle19(a){
 const d=report19();
 if(a==='Export'&&d.ready)return fileOut('Management-'+d.p+'.xlsx',excel19(d),xType);
 if(a==='Note')return show('Management commentary',area('board19','Explain performance and outstanding risks',db.report19?.[context19()]?.text||'')+btn15('Save note','MSave','check','primary'));
 if(a==='Save'){
  const text=val('board19').trim();if(!text)throw Error('Add a note.');
  (db.report19??={})[context19()]={stamp:stamp19(d),text,by:db.actor};return finish('Management note saved')
 }
 if(a==='Map')return show('P&L accounts',input('income19','Income prefixes',prefix19())+input('expense19','Expense prefixes · shared with detection rules',settings16(db).prefix)+btn15('Apply','MApply','check','primary'));
 const a1=val('income19').replace(/\s/g,''),b1=val('expense19').replace(/\s/g,'');
 if(![a1,b1].every(s=>/^\d+(,\d+)*$/.test(s))||a1.split(',').some(k=>b1.split(',').some(l=>k.startsWith(l)||l.startsWith(k))))throw Error('Use non-overlapping numeric prefixes.');
 db.revenue19=a1;db.policy16={...settings16(db),prefix:b1};finish('Mapping changed')
}
modules16.push({id:'M',name:'Management',body:body19,handle:handle19})

