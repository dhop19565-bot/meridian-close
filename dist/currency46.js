'use strict';
// Balances held in another currency: closing rate × balance should equal the sterling ledger. The gap is the month's revaluation.
// db.rates46[p] = {EUR:{r (sterling per unit × 1,000,000), source}}; db.fx46 rows {uid,e,p,a,ccy,v (balance, signed hundredths) or null,ref,journal}.
const list46=()=>(db.fx46||[]).filter(r=>r.p===db.period&&scope16().includes(r.e)),rate46=(p,c)=>db.rates46?.[p]?.[c]?.r??null;
const show46=(v,c)=>v==null?'—':c+' '+(v/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const text46=r=>r==null?'—':(r/1e6).toFixed(6).replace(/0{1,2}$/,'');
function convert46(v,r){const n=BigInt(Math.abs(v))*BigInt(r),q=Number((n*2n+1000000n)/2000000n)*Math.sign(v);if(!Number.isSafeInteger(q))throw Error('Amount too large.');return q||0}
const task46=r=>db.months[r.p]?.tasks.find(t=>t.entity===r.e&&String(t.code)===r.a);
function value46(r){
 const rate=rate46(r.p,r.ccy),gl=task46(r)?.gl??null,gbpv=r.v==null||rate==null?null:convert46(r.v,rate);
 return {rate,gl,value:gbpv,move:gbpv==null||gl==null?null:gbpv-gl}
}
// One rate a line: currency code, then sterling for one unit. "EUR 0.8412"
function rates46(text){
 const out={};
 text.split('\n').map(s=>s.trim()).filter(Boolean).forEach((line,i)=>{
  const m=/^([A-Za-z]{3})[\s,=]+(\d{1,5}(?:\.\d{1,6})?)$/.exec(line);if(!m)throw Error('Line '+(i+1)+': use a currency code and a rate, such as EUR 0.8412.');
  const c=m[1].toUpperCase(),[a,b='']=m[2].split('.'),r=Number(a)*1e6+Number(b.padEnd(6,'0'));
  if(c==='GBP'||out[c]||!r)throw Error('Line '+(i+1)+': each foreign currency needs one rate above zero.');out[c]=r
 });
 return out
}
const last46=()=>{const p=previous10(db.period);return (db.fx46||[]).filter(q=>q.p===p&&scope16().includes(q.e)&&!db.fx46.some(r=>r.p===db.period&&r.e===q.e&&r.a===q.a&&r.ccy===q.ccy))};
const journal46=r=>r.journal&&(db.journals36||[]).find(j=>j.uid===r.journal);
function body46(){
 const rows=list46(),rates=db.rates46?.[db.period]||{},need=[...new Set(rows.map(r=>r.ccy))].filter(c=>!rates[c]),due=last46();
 return `<div class="intro9 pair"><div><strong>Currency balances</strong><p>Revalue balances held in another currency at the month-end rate. Meridian compares the result with the sterling ledger and drafts the revaluation journal.</p></div><div class="tools">${btn15('Month-end rates','X46Rates','list')}${btn15('Add balance','X46New','plus','primary')}</div></div>
 ${need.length?`<p class="warn">No ${fmt(db.period,true)} rate for ${esc(need.join(', '))}.</p>`:''}
 ${due.length?`<div class="pair intro9"><p>${due.length} balance${due.length>1?'s':''} from ${fmt(previous10(db.period),true)} not set up this month.</p>${btn15('Bring forward','X46Repeat','refresh')}</div>`:''}
 <div class="surface">${rows.length?table11(['Account','#Balance','#Rate','#In sterling','#Ledger','#Revaluation',''],rows.map(r=>{const x=value46(r),j=journal46(r);return `<tr><td>${esc(r.a)}<small>${esc(entities[r.e])}${j?' · Journal '+state36(j).toLowerCase():''}</small></td>${[show46(r.v,r.ccy),text46(x.rate),gbp(x.value),gbp(x.gl),gbp(x.move)].map(v=>num11(esc(v))).join('')}<td>${btn15('Open','X46Open:'+r.uid,'right','link')}</td></tr>`}).join('')):'<div class="empty">No currency balances this month.</div>'}</div>
 <p class="endline">Rates are sterling for one unit. Ledger is the sterling balance on the account’s reconciliation. Company accounts kept in another currency, and translating them for the group, are not supported.</p>`
}
function form46(r=null){
 show(r?'Currency balance':'Add currency balance',`<h2>${fmt(db.period,true)}</h2>${r?`<p>${esc(entities[r.e]+' · '+r.a+' · '+r.ccy)}</p>`:`${pick4('company46','Company',Object.fromEntries(scope16().map(e=>[e,entities[e]])),scope16()[0])}<div class="cols">${input('account46','GL account','')}${input('ccy46','Currency','EUR','maxlength="3"')}</div>`}
 ${input('v46','Balance in that currency',r?.v==null?'':amount(r.v),'inputmode="decimal"')}${input('ref46','Statement or support',r?.ref||'','maxlength="200"')}${btn15('Save balance','X46Save:'+(r?.uid||''),'check','primary')}${r?btn15('Remove','X46Remove:'+r.uid,'x','link'):''}`)
}
function open46(r){
 const x=value46(r),t=task46(r),j=journal46(r);
 show('Currency balance · '+entities[r.e],`<div class="wp9"><h2>${esc(r.a)} · ${esc(show46(r.v,r.ccy))}</h2><p>${esc(r.ref||'No support reference yet')}</p>
 <div class="surface">${table11(['','#Amount'],[['Balance at the month-end rate of '+text46(x.rate),gbp(x.value)],['Sterling ledger',gbp(x.gl)],['Revaluation needed',gbp(x.move)]].map(([a,b])=>`<tr><td>${esc(a)}</td>${num11(esc(b))}</tr>`).join(''))}</div>
 ${x.rate==null?`<p class="warn">Add the ${esc(r.ccy)} rate for this month.</p>`:''}${t?'':`<p class="warn">Add a reconciliation for ${esc(entities[r.e]+' '+r.a)} so there is a ledger balance to compare.</p>`}
 <div class="tools">${btn15('Edit balance','X46Edit:'+r.uid)}${t&&x.value!=null&&t.owner===db.actor&&t.phase<2?btn15('Use as support for the reconciliation','X46Support:'+r.uid,'rec'):''}${t?b('Open reconciliation','open:'+t.id,'right','link'):''}</div>
 ${j?`<h3>Revaluation journal</h3><p>${esc(state36(j))} · ${gbp(total36(j))}</p>${btn15('Open journal','X36Open:'+j.uid,'right','link')}`
 :x.move?`<div class="box"><h3>Draft the journal</h3>${input('gain46','Exchange gains and losses account',db.fxAccount46||'')}<label>Reviewer<select id="reviewer46">${team.map((n,i)=>i===db.actor?'':opt(i,n)).join('')}</select></label><label class="ack9"><input id="reverse46" type="checkbox"><span>Reverse on the first day of next month</span></label>${btn15('Draft '+gbp(Math.abs(x.move))+(x.move>0?' gain on this account':' loss on this account'),'X46Journal:'+r.uid,'check','primary')}</div>`:''}</div>`)
}
function handle46(a,x=''){
 if(a==='New')return form46();
 if(a==='Rates')return show('Month-end rates',`<h2>${fmt(db.period,true)}</h2>${area('rates46','Sterling for one unit, one currency a line',Object.entries(db.rates46?.[db.period]||{}).map(([c,r])=>c+' '+text46(r.r)).join('\n'),'placeholder="EUR 0.8412" rows="6"')}${input('source46','Source',Object.values(db.rates46?.[db.period]||{})[0]?.source||'','maxlength="120" placeholder="Bank of England, 31 December"')}${btn15('Save rates','X46SaveRates','check','primary')}`);
 if(a==='SaveRates'){
  const r=rates46(val('rates46')),source=val('source46').trim();if(!source)throw Error('Say where the rates came from.');
  (db.rates46??={})[db.period]=Object.fromEntries(Object.entries(r).map(([c,r])=>[c,{r,source}]));note(month(),null,db.actor,'Month-end rates · '+Object.entries(r).map(([c,r])=>c+' '+text46(r)).join(', ')+' · '+source);return finish('Rates saved')
 }
 if(a==='Repeat'){const due=last46();if(!due.length)throw Error('Nothing to bring forward.');for(const q of due)db.fx46.push({uid:id4(),e:q.e,p:db.period,a:q.a,ccy:q.ccy,v:null,ref:'',journal:null});return finish(due.length+' brought forward. Enter this month’s balances.')}
 const r=x?(db.fx46||[]).find(r=>r.uid===x):null;if(x&&!r)throw Error('Balance not found.');
 if(a==='Open')return open46(r);if(a==='Edit')return form46(r);
 if(a==='Save'){
  const v=money10(val('v46')),ref=val('ref46').trim();
  if(r){if(journal46(r)&&journal46(r).status!=='returned'&&r.v!==v)throw Error('A revaluation journal already uses this balance. Return or reopen the journal first.');Object.assign(r,{v,ref});finish('Balance saved');return open46(r)}
  const e=+val('company46'),a=val('account46').trim(),ccy=val('ccy46').trim().toUpperCase();
  if(!/^[1-9]\d{0,9}$/.test(a)||!/^[A-Z]{3}$/.test(ccy)||ccy==='GBP')throw Error('Enter a GL account number and a foreign currency code such as EUR.');
  if((db.fx46||[]).some(q=>q.p===db.period&&q.e===e&&q.a===a))throw Error('This account already has a currency balance. An account mixing currencies needs splitting in the ERP.');
  const n={uid:id4(),e,p:db.period,a,ccy,v,ref,journal:null};(db.fx46??=[]).push(n);finish('Balance saved');return open46(n)
 }
 if(a==='Remove'){if(journal46(r))throw Error('A journal uses this balance.');db.fx46=db.fx46.filter(q=>q!==r);return finish('Balance removed')}
 const y=value46(r);
 if(a==='Support'){const t=task46(r);if(!t||y.value==null)throw Error('Add the balance, the rate and a reconciliation first.');if(!r.ref)throw Error('Add the statement or support reference first.');if(t.phase>=2)throw Error('Reopen the reconciliation first.');saveEvidence(month(),t,db.actor,t.gl,y.value,show46(r.v,r.ccy)+' at '+text46(y.rate)+' ('+db.rates46[r.p][r.ccy].source+') · '+r.ref);finish('Reconciliation support updated');return task(t.id)}
 if(a==='Journal'){
  const gain=val('gain46').trim(),reviewer=+val('reviewer46');if(!y.move)throw Error('There is nothing to revalue.');if(journal46(r))throw Error('A journal already exists.');
  if(!/^[A-Za-z0-9][\w.-]{0,99}$/.test(gain)||gain===r.a)throw Error('Enter the exchange gains and losses account.');if(!team[reviewer]||reviewer===db.actor)throw Error('Choose a separate reviewer.');
  db.fxAccount46=gain;const text=r.ccy+' revaluation at '+text46(y.rate);
  const j={uid:id4(),e:r.e,p:r.p,date:lastDate(r.p),name:r.ccy+' revaluation · '+r.a,lines:[{a:r.a,v:y.move,text},{a:gain,v:-y.move,text}],reverse:$('#reverse46').checked,repeat:false,basis:show46(r.v,r.ccy)+' at '+text46(y.rate)+' is '+gbp(y.value)+', ledger '+gbp(y.gl)+'. '+db.rates46[r.p][r.ccy].source+'. '+r.ref,files:[],owner:db.actor,reviewer,status:'draft',history:[]};
  (db.journals36??=[]).push(j);r.journal=j.uid;log36(j,'drafted','currency revaluation');finish('Draft journal created. Check it and submit it in Journals.');return open36View(j)
 }
}
modules16.push({id:'X46',name:'Currency',body:body46,handle:handle46})
