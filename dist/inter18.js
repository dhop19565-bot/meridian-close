
'use strict';
const icCodes18=()=>db.ic18||['1300','2300'];
function pairs18(){
 const codes=icCodes18(),groups=new Map();
 for(let e=0;e<entities.length;e++){
  const data=rows16(db,e,db.period);
  data.forEach((r,i)=>{
   if(!codes.includes(r.a))return;
   const partner=entities.findIndex(n=>norm16(n)===norm16(r.party)),ref=norm16(r.ref);
   const key=ref&&partner>=0&&partner!==e?key11(Math.min(e,partner),Math.max(e,partner),ref):key11(e,i);
   if(!groups.has(key))groups.set(key,{key,ref:r.ref||'Missing reference',e,partner,lines:[]});
   groups.get(key).lines.push(r)
  })
 }
 const all=Array.from(groups.values());
 for(const g of all){
  const [a,b]=g.lines;
  g.net=totals10(g.lines).net;
  g.status=g.partner<0||g.partner===g.e?'Check counterparty':!a.ref?'Need reference':g.lines.length===1?'Missing side':g.lines.length>2||a.e===b.e?'Ambiguous':a.a===b.a?'Check accounts':g.net!==0||!a.v?'Difference':'Matched';
  if(split32(g))g.status='Matched split';
  g.matched=g.status==='Matched'||g.status==='Matched split'
 }
 return all.sort((a,b)=>Number(a.matched)-Number(b.matched))
}
const view18=()=>pairs18().filter(g=>entity<0||g.e===entity||g.partner===entity);
function body18(){
 const all=view18();
 return `<div class="pair intro9"><div><strong>${all.filter(g=>g.matched).length} matched · ${all.filter(g=>!g.matched).length} exceptions</strong><p>Matches ${esc(icCodes18().join(' / '))} using counterparty company in Supplier, shared invoice reference and opposite signed amounts. Exact one-to-many splits require distinct voucher lines in the same month.</p></div><div class="tools">${btn15('Accounts','ICSet','grid')}${btn15('CSV','ICExport','download')}</div></div>
 <div class="surface">${all.map((g,i)=>`<div class="item16"><div><strong>${esc(g.ref)}</strong><small>${esc(entities[g.e])} ↔ ${esc(entities[g.partner]||g.lines[0].party||'Unknown')}</small></div><div><span class="badge s${g.matched?3:5}">${g.status}</span></div><strong>${gbp(g.net)}</strong>${btn15('Trace','ICOpen:'+i,'right','link')}</div>`).join('')||'<p class="intro9">No intercompany lines on these accounts. Try Close lab.</p>'}</div>`
}
function handle18(a,x){
 if(a==='Set')return show('Intercompany accounts',`<p>Use separate receivable and payable codes across the workspace.</p>${input('due18','Due from',icCodes18()[0])}${input('owe18','Due to',icCodes18()[1])}${btn15('Save and match','ICSave','check','primary')}`);
 if(a==='Save'){
  const list=[val('due18').trim(),val('owe18').trim()];
  if(!list.every(x=>/^[a-z0-9_-]+$/i.test(x))||list[0]===list[1])throw Error('Choose two different account codes.');
  db.ic18=list;return finish('Account matching refreshed')
 }
 const all=view18();
 if(a==='Export')return csv10('Intercompany-'+db.period,[['Company','Counterparty','Reference','Voucher','Account','Signed GBP','Match'],...all.flatMap(g=>g.lines.map(r=>[entities[r.e],r.party,r.ref,r.j,r.a,amount(r.v),g.status]))]);
 const g=all[+x],d=summarize11(Object.values(db.gl10.data),db.period,db.gl10.threshold||2500000);
 if(a==='Open')return show('Intercompany · '+g.ref,`<h2>${g.status} · ${gbp(g.net)}</h2>`+g.lines.map(r=>`<div class="log"><strong>${esc(entities[r.e])} · ${esc(r.j)} · ${gbp(r.v)}</strong><p>${esc(r.d+' · '+r.a+' · '+(r.text||''))}</p>${btn15('Open voucher','ICVoucher:'+d.index.get(r),'right','link')}</div>`).join(''));
 if(a==='Voucher'){data11=d;return journal11(+x)}
}
modules16.push({id:'IC',name:'Intercompany',body:body18,handle:handle18})

