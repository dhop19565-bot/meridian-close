
'use strict';
const modules16=[];
let view16=0,queue16=[],draft16=null;
const periods16=p=>{const a=[p];while(a.length<4)a.push(previous10(a.at(-1)));return a};
const rows16=(w,e,p)=>w.gl10?.data[e+'/'+p]?.rows||[];
const rev16=(w,e,p)=>periods16(p).map(m=>w.gl10?.data[e+'/'+m]?.id||0).join('/');
const scope16=()=>entities.map((_,i)=>i).filter(i=>entity<0||i===entity);
const norm16=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const settings16=w=>w.policy16||{prefix:'5,6,7,8',min:250000,credit:'2100',basis:'daily'};
// D365 GL exports have no supplier column, so repeated descriptions stand in for one, without references, numbers and month names.
const months16=/^(jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec|january|february|march|april|august|september|october|november|december)$/i;
const party16=text=>String(text||'').replace(/^MJ[A-Z0-9]{10}\s+/,'').split(/\s+/).filter(t=>!/\d/.test(t)&&!months16.test(t.replace(/[^a-z]/gi,''))).join(' ').replace(/^[\s\W]+|(\s+(to|from|for|until|period))+$|[\s\-–:,]+$/gi,'').slice(0,80);
const who16=(w,l)=>l.party||(w.gl10?.d365codes&&l.v>0?party16(l.text):'');
// Cost by account and dimensions, largest first.
const led16=lines=>[...group11(lines,l=>l.led||l.a)].map(([led,g])=>({led,v:sum9(g.map(l=>l.v))})).sort((a,b)=>b.v-a.v);
// Shares an amount over weights in whole pennies. Pennies lost to rounding go to the largest remainders, so the parts add up exactly.
function share16(value,rows){
 const total=rows.reduce((n,r)=>n+BigInt(r.v),0n);
 const parts=rows.map((r,i)=>{const x=BigInt(value)*BigInt(r.v);return {i,led:r.led,v:Number(x/total),rest:x%total}});
 const left=value-parts.reduce((n,r)=>n+r.v,0);
 for(const r of [...parts].sort((a,b)=>a.rest===b.rest?a.i-b.i:a.rest>b.rest?-1:1).slice(0,left))r.v++;
 return parts.filter(r=>r.v).map(({led,v})=>({led,v}))
}
// Regular bills found by account, dimensions and amount, so a supplier name helps but is not needed. months holds this month's lines, then
// the last three. A regular bill has one line in each of the last three months within a quarter of each other: from one supplier, or, where
// the wording changes or gives no name, the lines that fit best. Each comes back with this month's line if there is one.
const booked16=/\b(accru\w*|rev|revers\w*|reclass\w*|recode|corr|correction|prepa\w*|release)\b/i;
const ended16=/\b(final (invoice|bill|account|payment)|last (invoice|bill)|terminat\w*|cancel\w*|contract end\w*|ceased|closing account)\b/i;
function regular16(months,prefix='5,6,7,8',min=0){
 const starts=prefix.split(',').map(k=>k.trim()),cost=l=>l.v>=Math.max(min,10000)&&starts.some(k=>l.a.startsWith(k))&&!booked16.test(l.text||''),name=l=>same11(l.party||party16(l.text));
 const [now,...before]=months.map(rows=>rows.filter(cost)),close=(...v)=>Math.max(...v)*4<=Math.min(...v)*5,led=l=>l.led||l.a,at=before.map(rows=>group11(rows,led)),used=new Set(),out=[];
 if(before.some(b=>!b.length))return out;
 // One supplier first, so that a named series is never broken up by a line that only happens to fit.
 // Closest fits go first, because a line can belong to one series only.
 const spread=h=>Math.max(...h.map(l=>l.v))/Math.min(...h.map(l=>l.v));
 // The dimensions change too, but one line for exactly this amount is on the account every month.
 const only=(m,r)=>{const g=m.filter(l=>l.a===r.a&&l.v===r.v);return g.length===1&&!used.has(g[0])?g[0]:null};
 const exact=()=>{for(const r of before[0]){const h=used.has(r)?[]:before.map(m=>only(m,r));if(h.length&&h.every(Boolean)){h.forEach(l=>used.add(l));out.push({history:h,name:'',any:h.some(l=>led(l)!==led(r)),led:led(r),a:r.a,mean:r.v,exact:true})}}};
 for(const strict of [true,false]){
  if(!strict)exact();
  const history=r=>{
   const fits=at.slice(1).map(m=>(m.get(led(r))||[]).filter(l=>!used.has(l)&&close(l.v,r.v)&&(!strict||name(l)===name(r))).sort((a,b)=>Math.abs(a.v-r.v)-Math.abs(b.v-r.v))[0]);
   return fits.every(Boolean)&&close(r.v,...fits.map(l=>l.v))?[r,...fits]:null
  };
  const open=before[0].filter(r=>!used.has(r)&&(!strict||name(r))).map(r=>({r,h:history(r)})).filter(x=>x.h).sort((a,b)=>spread(a.h)-spread(b.h));
  for(const {r} of open){
   const h=used.has(r)?null:history(r);if(!h)continue;
   h.forEach(l=>used.add(l));out.push({history:h,name:strict?name(r):'',led:led(r),a:r.a,mean:Math.round(h.reduce((n,l)=>n+l.v,0)/3),exact:new Set(h.map(l=>l.v)).size===1})
  }
 }
 const taken=new Set(),lo=s=>Math.min(...s.history.map(l=>l.v))*.75,hi=s=>Math.max(...s.history.map(l=>l.v))*1.35;
 const find=(s,test)=>now.filter(l=>!taken.has(l)&&l.v>=lo(s)&&l.v<=hi(s)&&test(l)).sort((a,b)=>Math.abs(a.v-s.mean)-Math.abs(b.v-s.mean))[0];
 const place=(k,test)=>{for(const s of out)if(!s.now&&!s.moved){const l=find(s,l=>test(s,l));if(l){taken.add(l);s[k]=l}}};
 const dims=l=>led(l).split('-').slice(1).join('-');
 place('now',(s,l)=>s.name&&name(l)===s.name&&led(l)===s.led);place('now',(s,l)=>s.any&&l.a===s.a&&l.v===s.mean);place('now',(s,l)=>!s.name&&!s.any&&led(l)===s.led);place('now',(s,l)=>s.name&&name(l)===s.name&&l.a===s.a);
 // On another account: the same supplier and dimensions, or with no name exactly the usual amount and dimensions.
 place('moved',(s,l)=>l.a!==s.a&&dims(l)===dims(s.history[0])&&(s.name?name(l)===s.name:!s.any&&s.exact&&l.v===s.mean&&dims(l)));
 for(const s of out)s.ended=!s.now&&!s.moved&&ended16.test(s.history[0].text||'');
 return out
}
// Service dates in a ledger description, which is short and rarely says what its dates are. As well as two dates it reads a run of months
// (Jan-Mar 2027), a quarter (Q1 2027) and one later month named on its own (January 2027). Quarters are calendar quarters.
const month16='(jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec|january|february|march|april|august|september|october|november|december)',join16='\\s*(?:to|until|thru|through|[-–—/])\\s*';
function cover16(text,p){
 const span=detectDates(text);if(span.end||/\b(due|payable|terms|order(ed)?|deliver(y|ed)|settle\w*)\b/i.test(text))return span;
 const dates=[...text.matchAll(dPattern)],n=m=>1+'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m.slice(0,3).toLowerCase())/3,make=(y1,m1,y2,m2)=>{const s=y1+'-'+String(m1).padStart(2,'0'),e=y2+'-'+String(m2).padStart(2,'0');return s<=e?{start:s+'-01',end:lastDate(e),context:text}:span};
 if(dates.length===2){
  const [a,b]=dates,start=parseUK(a[0]),end=parseUK(b[0]);
  return start&&end&&start<=end&&new RegExp('^'+join16+'$','i').test(text.slice(a.index+a[0].length,b.index))?{start,end,context:text}:span
 }
 if(dates.length)return span;
 const run=new RegExp('\\b'+month16+'(?:\\s+(20\\d\\d))?'+join16+month16+'\\s+(20\\d\\d)\\b','i').exec(text);
 if(run){const y2=+run[4],y1=run[2]?+run[2]:n(run[1])>n(run[3])?y2-1:y2;return make(y1,n(run[1]),y2,n(run[3]))}
 const quarter=/\bQ([1-4])\s*[-/ ]?\s*(20\d\d)\b/i.exec(text)||(/\b(20\d\d)\s*[-/ ]?\s*Q([1-4])\b/i.exec(text)||[]).slice(0,3).map((v,i,a)=>[v,a[2],a[1]][i]);
 if(quarter?.[1])return make(+quarter[2],quarter[1]*3-2,+quarter[2],quarter[1]*3);
 const one=[...text.matchAll(new RegExp('\\b'+month16+'\\s+(20\\d\\d)\\b','ig'))];
 if(one.length===1){const s=make(+one[0][2],n(one[0][1]),+one[0][2],n(one[0][1]));if(s.start>lastDate(p))return s}
 return span
}
// Last month's accruals with no reversal on the same account since. Each reversal answers one accrual.
function unreversed16(w,e,p){
 const last=rows16(w,e,previous10(p)),now=rows16(w,e,p),policy=settings16(w),credit=new Set([policy.credit,(w.d365accrual||'').split('-')[0]].filter(Boolean)),starts=policy.prefix.split(',').map(k=>k.trim());
 if(!now.length)return [];
 const cost=l=>starts.some(k=>l.a.startsWith(k)),vouchers=group11(last,l=>l.j),key=l=>JSON.stringify([l.led||l.a,Math.abs(l.v)]),back=group11([...last,...now].filter(l=>cost(l)&&l.v<0),key),out=[];
 for(const [voucher,lines] of vouchers){
  if(!lines.some(l=>/\baccru/i.test(l.text||'')||l.v<0&&credit.has(l.a))||lines.some(l=>/^\s*(rev|revers)/i.test(l.text||'')))continue;
  for(const l of lines)if(cost(l)&&l.v>0){const hits=back.get(key(l));if(hits?.length)hits.shift();else out.push({e,p,voucher,date:l.d,account:l.a,v:l.v,text:l.text||l.party||''})}
 }
 return out.sort((a,b)=>b.v-a.v)
}
function candidates16(w,e,p){
 const policy=settings16(w),now=rows16(w,e,p),src=rev16(w,e,p),out=[];
 if(!now.length)return out;
 const who=l=>who16(w,l),valid=r=>r.v>0&&who(r)&&!booked16.test(r.text||'')&&policy.prefix.split(',').some(k=>r.a.startsWith(k.trim()));
 const key=r=>JSON.stringify([same11(who(r))||norm16(who(r)),r.a]);
 const previous=periods16(p).slice(1).map(m=>group11(rows16(w,e,m).filter(valid),key));
 const existing=new Set(now.filter(who).map(key));
 const regular=regular16(periods16(p).map(m=>rows16(w,e,m)),policy.prefix),settled=new Set(regular.filter(s=>(s.name||s.any)&&(s.now||s.moved||s.ended)).flatMap(s=>s.history));
 const accepted=w.months[p]?.tasks.find(t=>t.entity===e&&t.pp)?.pp?.items||[];
 for(const [k,group] of previous[0]){
  if(existing.has(k)||!previous.every(g=>g.has(k)))continue;
  const r=group[0],history=previous.map(g=>g.get(k)),values=history.map(lines=>totals10(lines).net);
  const value=Math.round(values.reduce((a,b)=>a+b,0)/3);
  // A supplier whose spending jumps about has no usual month to accrue, and one whose last bill says it is final has stopped.
  if(value<policy.min||!Number.isSafeInteger(value)||Math.max(...values)>2*Math.min(...values)||!same11(who(r))||group.some(l=>settled.has(l)||ended16.test(l.text||'')))continue;
  const code=led16(history[0]);
  const warning=[now.some(x=>x.a===r.a&&!x.party&&!(w.gl10?.d365codes&&x.text)||x.a===policy.credit&&norm16(x.party)===norm16(who(r)))&&'Possible current accrual or uncoded supplier. Check the ledger.',code.length>1&&'Split across '+code.length+' sets of dimensions, like last month.'].filter(Boolean).join(' ');
  out.push({id:key11(e,p,'acc',k),kind:'Accrual',e,p,src,vendor:who(r),expense:r.a,led:code[0].led,...(code.length>1&&{weights:code}),value,credit:policy.credit,history:history.flat(),values,warning,reason:new Set(values).size===1?'Same cost for three months':'Three-month mean'})
 }
 // Regular bills the names alone cannot show: no supplier in the text, wording that changes, a supplier with other bills this month,
 // or one of several weekly bills.
 const named=new Set(out.flatMap(r=>r.history));
 for(const s of regular){
  if(s.now||s.moved||s.ended||s.mean<policy.min||s.history.some(l=>named.has(l)))continue;
  const r=s.history[0],values=s.history.map(l=>l.v);
  out.push({id:key11(e,p,'acc','regular',s.led,r.j,r.id||''),kind:'Accrual',e,p,src,vendor:who(r)||r.text||'Unnamed cost',expense:r.a,led:s.led,value:s.mean,credit:policy.credit,history:s.history,values,warning:s.name?existing.has(key(r))?'This supplier has other bills this month, but none like this one.':'':'Matched on account and amount, not on a supplier name. Check these are one supplier.',reason:s.exact?'Same amount for three months':'Similar amount for three months'})
 }
 for(const [i,r] of now.entries()){
  if(!valid(r)||r.v<policy.min||!r.ref)continue;
  const span=cover16(r.text||'',p);
  if(!span.end&&!/\b(annual|prepaid|policy|insurance|licen[cs]e|subscription|cover|quarterly|service period)\b/i.test(r.text||''))continue;
  if(span.end&&span.end<=lastDate(p))continue;
  const item={vendor:who(r),led:r.led||r.a,invoice:r.ref,voucher:r.j,net:r.v,expense:r.a,posted:p,start:span.start,end:span.end,basis:policy.basis,text:r.text||''};
  const id=key11(e,p,'pp',ppKey(item));
  if(accepted.some(x=>x.status!=='excluded'&&ppKey(x)===ppKey(item))||out.some(x=>x.id===id))continue;
  const split=now.some((x,j)=>j!==i&&valid(x)&&norm16(who(x))===norm16(who(r))&&norm16(x.ref)===norm16(r.ref));
  const monthly=item.basis==='monthly'&&span.end&&(span.start.slice(-2)!=='01'||span.end!==lastDate(span.end.slice(0,7)));
  out.push({...item,e,p,id,kind:'Prepayment',src,value:span.end&&!monthly?calc16(item,p):null,credit:r.a,history:[r],reason:span.end?'Future service period':'Confirm service dates',blocked:split,warning:split?'Multiple expense lines for this invoice. Resolve the split in Prepayments.':monthly?'Use daily allocation for partial months.':''})
 }
 return out
}
function lab16(){
 const label='Close lab';
 let i=book.spaces.findIndex(w=>w.lab16);
 if(i<0){
  const w=createSpace(label,'2026-12','Harbour Estates\nNorthgate Property','Darcy Hopkinson\nMaya Patel\nOliver Reed',false);
  w.lab16=true;w.policy16={...settings16(w),basis:'monthly'};
  const header=['Company','Date','Voucher','Account','Account name','Amount','Supplier','Invoice','Description','Posted by','Approved by','Source'];
  const lines=[header];let n=0;
  function add(e,p,dr,cr,v,vendor,text,ref='',date='12'){
   const j='JE-'+(++n),names={1000:'Bank',1100:'Trade debtors',1300:'Intercompany receivable',2300:'Intercompany payable',2200:'Suppliers',4000:'Rent',6100:'Security',6200:'Insurance',6300:'Utilities',6400:'Management fees',6500:'Cleaning'};
   for(const [a,b] of [[dr,v],[cr,-v]])lines.push([w.companies[e],p+'-'+date,j,String(a),names[a],String(b),vendor,ref,text,'Oliver Reed','Maya Patel','Invoice'])
  }
  for(const [idx,p] of periods16(w.period).entries()){
   if(idx){add(0,p,6100,2200,15000,'Civic Security','Monthly security');add(0,p,6300,2200,28000-idx*2000,'Harbour Energy','Utilities');add(0,p,6400,2200,50000,'Summit Management','Management fee')}
   add(0,p,6500,2200,8000,'Sparkle','Monthly cleaning');add(0,p,1000,4000,160000,'Tenant A','Rent received');
   add(1,p,1000,4000,85000,'Tenant B','Rent received')
  }
  add(0,w.period,6200,2200,120000,'Example Insurance','Policy period: 01/12/2026 to 30/11/2027','POL-120');
  add(0,w.period,1300,1000,20000,w.companies[1],'Group funding','IC-101');
  add(1,w.period,1000,2300,20000,w.companies[0],'Group funding','IC-101');
  add(0,w.period,1300,1000,4500,w.companies[1],'Recharge','IC-102');
  const grid=grid10(lines),groups=stage10(w,grid,suggest10(header));
  apply10(w,{groups,w,actor:0,period:w.period,rev:0,name:'Close lab · fictional GBP ledger'});
  book.spaces.push(w);i=book.spaces.length-1
 }
 bindSpace(i);entity=-1;view16=0;page=14;clearFilters();finish('Opened Close lab · separate sample workspace')
}
function desk16(){
 const waiting=(db.adjust16||[]).filter(r=>r.status==='submitted'&&r.p===db.period&&scope16().includes(r.e)).length;
 const list=['Adjustments',...modules16.map(m=>m.name+(m.id==='J'&&waiting?' ('+waiting+')':''))];
 return `<div class="gl11 desk16">${db.lab16?'<div class="pair lab24"><div><strong>Close lab · Fictional data</strong><small>Start with Example Insurance, then open Approvals and switch to the reviewer. Use Workspace settings to return.</small></div>'+b('Workspaces','settings','','link')+'</div>':''}${tabs30(list)}${view16?modules16[view16-1].body():adjust16()}</div>`
}
function late16(){
 const list=scope16().flatMap(e=>unreversed16(db,e,db.period));if(!list.length)return '';
 return `<div class="intro9"><strong>Accruals from ${fmt(previous10(db.period),true)} not reversed · ${list.length}</strong><p>Nothing on the same account takes these back out. If the bill has also arrived, the cost is counted twice.</p></div><section class="surface">${list.slice(0,50).map(r=>`<div class="item16"><div><strong>${esc(r.text||r.voucher)}</strong><small>${esc(entities[r.e])} · ${esc(r.account)}</small></div><div>${esc(r.voucher)}<small>${esc(r.date)}</small></div><strong>${gbp(r.v)}</strong></div>`).join('')}</section>${list.length>50?`<p>${list.length-50} smaller ones are not shown.</p>`:''}`
}
function adjust16(){
 const all=scope16().flatMap(e=>candidates16(db,e,db.period));
 queue16=all.filter(r=>!db.adjust16?.some(a=>a.id===r.id&&a.src===r.src&&a.status!=='returned'));
 const skipped=(db.adjust16||[]).filter(r=>r.p===db.period&&scope16().includes(r.e)&&r.status==='excluded');
 const count=kind=>queue16.filter(r=>r.kind===kind).reduce((s,r)=>s+(r.blocked?0:r.value||0),0);
 return `<section class="intro9 pair"><div><strong>Review potential adjustments</strong><p>Each scan checks supplier history and future service dates. No journals are posted.</p></div><div class="tools">${btn15('Scan again','Scan','refresh')}${btn15('Detection rules','Rules','grid')}</div></section>
 <div class="stats11 surface">${[['Suggestions',queue16.length],['Possible accruals',gbp(count('Accrual'))],['Possible deferrals',gbp(count('Prepayment'))],['Minimum',gbp(settings16(db).min)]].map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>
 <section class="surface">${queue16.length?queue16.map((r,i)=>`<div class="item16"><div><strong>${esc(r.vendor)}</strong><small>${esc(entities[r.e])} · ${esc(r.expense)} · ${r.kind}</small></div><div>${esc(r.reason)}<small>${esc(r.warning||r.invoice||'No named posting this month')}</small></div><strong>${r.blocked?'Check split':gbp(r.value)}</strong>${btn15('Review','Review:'+i,'right','link')}</div>`).join(''):`<div class="empty10"><h2>No outstanding suggestions</h2><p>Use the sample workspace or import a full GL. Recurring cost checks need three prior months plus this month. Include supplier names, invoice references and descriptions.</p><div class="tools">${service4?.access||db.lab16?'':btn15('Open Close lab','Lab','grid','primary')}${glb('Import GL','Import','upload')}</div></div>`}</section>
 ${late16()}<p>Estimates exclude unresolved splits and undated invoices. Verify services were received, check late invoices, contracts, disposals and existing journals before submitting.</p>
 ${skipped.length?`<details><summary>Excluded · ${skipped.length}</summary>${skipped.map(r=>`<p>${esc(r.vendor)} · ${esc(r.note)} ${btn15('Restore','Restore:'+db.adjust16.indexOf(r),'','link')}</p>`).join('')}</details>`:''}`
}
// D365 accounts for the exported journal. The expense side keeps its main account, because GL checks compare main accounts.
const balance16=(w,r)=>r.kind==='Prepayment'?w.d365prepaid||String(ppFor(w,w.months[r.p],r.e)?.code||ppCode(w)):w.d365accrual||r.credit;
function unknown16(w,e,account){
 const rows=Object.entries(w.gl10?.data||{}).filter(([k])=>k.startsWith(e+'/')).flatMap(([,d])=>d.rows),main=account.split('-')[0];
 return rows.some(l=>l.a===main)?'':main+' is not in the imported ledger for this company. Check it exists in D365.'
}
const fields16=r=>db.gl10?.d365codes?`${r.weights?`<label>Expense split in D365 · account, last month’s cost<textarea id="split16" rows="${Math.min(8,r.weights.length+1)}" maxlength="4000" spellcheck="false">${esc(r.weights.map(x=>x.led+'\t'+amount(x.v)).join('\n'))}</textarea></label><p>The accrual is shared in proportion to these amounts. Edit or remove lines to change it.</p>`:''}<div class="cols">${r.weights?'':input('led16','Expense account in D365',r.led||r.expense,'maxlength="60"')}${input('bal16',(r.kind==='Prepayment'?'Prepayment':'Accrual')+' account in D365',balance16(db,r),'maxlength="60"')}</div><p>Include dimensions in your D365 order, for example 602200-BU10-FIN.${[unknown16(db,r.e,balance16(db,r)),schedule16(db,r)].filter(Boolean).map(x=>' <b>'+esc(x)+'</b>').join('')}</p>`:'';
// The schedule supports one account, so a deferral posted to another would leave a difference there.
const schedule16=(w,r)=>{const t=r.kind==='Prepayment'&&ppFor(w,w.months[r.p],r.e);return t?.pp&&balance16(w,r).split('-')[0]!==String(t.code)?'The prepayments schedule is on account '+t.code+'. Post to that account, or the reconciliation will show a difference.':''};
function accounts16(item){
 if(!db.gl10?.d365codes)return item;
 const bal=val('bal16').trim(),pp=item.kind==='Prepayment',ok=/^[A-Za-z0-9][\w.-]{0,59}$/;
 const {weights,...rest}=item,rows=weights?val('split16').split(/\r?\n/).filter(x=>x.trim()).map((x,i)=>{
  const m=/^\s*([^\s,;]+)(?:\t|[,;]|\s)\s*(.+)$/.exec(x);let v=0;try{v=m?money10(m[2]):0}catch{}
  if(!(v>0))throw Error('Split line '+(i+1)+' needs an account and a positive amount.');
  return {led:m[1],v}
 }):[{led:val('led16').trim(),v:1}];
 if(!rows.length||rows.length>50||new Set(rows.map(r=>r.led)).size!==rows.length)throw Error('Use 1 to 50 split lines, each account once.');
 const led=rows.reduce((a,b)=>b.v>a.v?b:a).led;
 if(!rows.every(r=>ok.test(r.led))||!ok.test(bal))throw Error('Enter both D365 accounts, up to 60 characters.');
 if(rows.some(r=>r.led.split('-')[0]!==item.expense))throw Error('Keep the expense on main account '+item.expense+'. Only the dimensions can change.');
 if(bal.split('-')[0]===item.expense)throw Error('Use a balance sheet account for the other side.');
 return {...rest,led,bal,...(rows.length>1&&{splits:share16(item.value,rows)}),...(!pp&&{credit:bal.split('-')[0]})}
}
function review16(i){
 const r=queue16[i],pp=r.kind==='Prepayment';
 draft16={r,w:db,actor:db.actor};
 show('Adjustment · '+entities[r.e],`<div class="wp9 gl11"><h2>${esc(r.vendor)}</h2><p>${r.kind} · Account ${esc(r.expense)} · ${esc(r.reason)}</p>
 ${r.warning?`<div class="warn">${esc(r.warning)}</div>`:''}
 ${r.history.map(x=>`<div class="pair log"><div>${esc(x.d)} · ${esc(x.j)}<small>${esc(x.text)}</small></div><strong>${gbp(x.v)}</strong></div>`).join('')}
 ${pp?`<div class="cols">${input('from16','Service from',r.start,'type="date"')}${input('to16','Service to',r.end,'type="date"')}</div>${pick4('basis16','Allocation',{daily:'Inclusive days',monthly:'Equal complete months'},r.basis)}
 <label>Optional invoice · PDF or text<input id="invoice16" type="file" accept=".pdf,.txt"></label>${area('source16','Invoice text or ledger description',r.text)}
 <div class="tools">${btn15('Read dates locally','Read')}${service4?.ai?btn15('Send text to OpenAI for dates','AI'):''}${btn15('Recalculate','Calc','refresh')}</div><p id="result16">${gbp(r.value)} to defer</p>`:`<p>Mean of ${r.values.map(gbp).join(', ')}. No matching supplier on this account in ${fmt(r.p,true)}.</p>${input('value16','Estimated accrual (£)',amount(r.value))}`}
 ${fields16(r)}${area('reason16','Basis and evidence reference, or reason to exclude')}${pick4('review16','Reviewer',team,db.actor===db.lead?(db.actor+1)%team.length:db.lead)}${pick47('second16')}
 <label class="ack9"><input type="checkbox" id="ack16">I checked the source, coverage, cut-off and existing entries.</label>
 <div class="tools">${btn15('Exclude','Exclude')}${r.blocked?'':btn15('Submit for review','Submit','check','primary')}</div></div>`)
}
function checked16(r){
 const item={...r,start:val('from16'),end:val('to16'),basis:val('basis16'),text:val('source16')};
 const issue=validItem(item);if(issue)throw Error(issue);
 if(item.basis==='monthly'&&(item.start.slice(-2)!=='01'||item.end!==lastDate(item.end.slice(0,7))))throw Error('Use daily allocation for partial months.');
 if(item.end<=lastDate(r.p))throw Error('No future coverage.');
 item.value=calc16(item,r.p);return item
}
async function submit16(skip){
 const d=draft16,r=d.r,reviewer=+val('review16'),reason=val('reason16').trim();
 if(!reason||!skip&&(reviewer===db.actor||!team[reviewer]||!$('#ack16').checked||r.blocked))throw Error('Provide a basis and confirm checks with a separate reviewer. Exclusions need a reason.');
 const item=skip?{...r}:accounts16(r.kind==='Accrual'?{...r,value:money10(val('value16'))}:checked16(r));
 if(!skip&&(!(item.value>0)||item.expense===item.credit&&item.kind==='Accrual'))throw Error('Check the amount and account mapping.');
 const reviewer2=skip?null:read47('second16',db.actor,reviewer,item.value);
 if(d.loading)throw Error('Wait for invoice text to load.');
 if(d.busy)return;
 d.busy=true;
 try{
  if(!skip&&d.file)item.file=await archiveFile(d.file);
  if(!panel.open||d!==draft16||d.w!==db||d.actor!==db.actor||r.p!==db.period||r.src!==rev16(db,r.e,r.p)||db.adjust16?.some(a=>a.id===r.id&&a.src===r.src&&a.status!=='returned'))throw Error('Refresh this proposal first.');
  (db.adjust16??=[]).unshift({...item,owner:db.actor,reviewer,reviewer2,note:reason,status:skip?'excluded':'submitted',uid:crypto.randomUUID(),at:new Date().toISOString()});
  if(!skip&&item.bal)db[item.kind==='Prepayment'?'d365prepaid':'d365accrual']=item.bal;
  note(month(),null,db.actor,(skip?'Excluded ':'Submitted ')+r.kind+' · '+r.vendor+' · '+reason);
  draft16=null;finish(skip?'Excluded with reason':'Submitted to '+team[reviewer])
 }finally{d.busy=false}
}
async function handle16(a,x){
 const d=draft16;
 switch(a){
 case 'deskGo':return go25(x);
 case 'deskView':view16=+x;return render();
 case 'deskLab':return lab16();
 case 'deskScan':return render();
 case 'deskReview':return review16(+x);
 case 'deskRestore':db.adjust16[+x].status='returned';persist();return render();
 case 'deskSubmit':case 'deskExclude':return submit16(a==='deskExclude');
 case 'deskCalc':$('#result16').textContent=gbp(checked16(d.r).value)+' to defer';return;
 case 'deskFile':{
  const f=$('#invoice16').files[0];d.file=null;
  if(!f)return;
  if(f.size>1e7||!/\.(txt|pdf)$/i.test(f.name))throw Error('Use a text PDF or TXT up to 10 MB.');
  let text;d.loading=true;
  try{text=/\.pdf$/i.test(f.name)?await pdfText(await f.arrayBuffer()):await f.text()}finally{d.loading=false}
  if(d!==draft16)return;
  d.file=f;$('#source16').value=text.slice(0,30000);return handle16('deskRead')
 }
 case 'deskRead':case 'deskAI':{
  const text=val('source16');let dates=detectDates(text);
  if(a==='deskAI'){
   const res=await fetch('/coverage',{method:'POST',headers:{'Content-Type':'application/json','X-Meridian':service4.session},body:JSON.stringify({text})});
   if(!res.ok)throw Error('No verified result. Check the dates manually.');
   dates=await res.json()
  }
  if(d!==draft16||text!==val('source16'))return;
  $('#from16').value=dates.start;$('#to16').value=dates.end;
  $('#result16').textContent=dates.evidence||dates.context||'Verify the dates manually.';return
 }
 case 'deskRules':{
  const s=settings16(db);return show('Detection rules',`<p>Applies to new suggestions across this workspace. Select your expense account prefixes.</p>${input('prefix16','Expense prefixes, comma separated',s.prefix)}${input('min16','Minimum GBP',amount(s.min))}${input('credit16','Accrual liability account',s.credit)}${pick4('method16','Prepayment basis',{daily:'Inclusive days',monthly:'Full months'},s.basis)}${btn15('Save rules','Policy','check','primary')}`)
 }
 case 'deskPolicy':{
  const prefix=val('prefix16').replace(/\s/g,''),credit=val('credit16').trim(),min=money10(val('min16'));
  if(prefix.split(',').some(k=>prefix19().split(',').some(v=>v.startsWith(k)||k.startsWith(v)))||!/^\d+(,\d+)*$/.test(prefix)||!/^\d+$/.test(credit)||min<0)throw Error('Check account codes and threshold.');
  db.policy16={prefix,credit,min,basis:val('method16')};return finish('Rules updated')
 }
 default:for(const m of [...modules16].sort((a,b)=>b.id.length-a.id.length))if(a.startsWith('desk'+m.id))return m.handle(a.slice(('desk'+m.id).length),x)
 }
}

