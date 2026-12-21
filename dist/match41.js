'use strict';
// Matches any two lists for one company: a GL account, or a CSV or Excel file, on either side. dist/bank31.js stays the bank statement route.
// A line is known by its content, so matches survive a refreshed ledger or a replaced file as long as the line is still there.
const sets41=(w=db,p=db.period)=>(w.match41||[]).filter(s=>s.p===p);
const shown41=()=>sets41().filter(s=>scope16().includes(s.e));
function keyed41(rows,mark=''){
 const seen=new Map();
 return rows.map(r=>{const k=mark+JSON.stringify([r.d,r.ref,r.text,r.v]),n=(seen.get(k)||0)+1;seen.set(k,n);return {...r,key:k+'#'+n}})
}
function side41(w,s,k,before){
 const x=s.sides[k],own=x.kind==='gl'?rows16(w,s.e,s.p).filter(l=>l.a===x.account).map(l=>({d:l.d,ref:String(l.ref||l.j||''),text:[l.text,l.party].filter(Boolean).join(' · '),v:l.v})):x.rows.map(([d,ref,text,v])=>({d,ref,text,v}));
 const old=before?before.open[k].map(l=>({...l,key:'^'+l.key,from:l.from||previous10(s.p)})):[];
 return [...old,...keyed41(own).map(l=>x.flip?{...l,v:-l.v}:l)]
}
function recon41(w,s){
 // Lines nobody matched last month are brought forward from last month's set, worked out once for both sides.
 const prev=sets41(w,previous10(s.p)).find(q=>q.e===s.e&&norm16(q.name)===norm16(s.name)),before=prev?recon41(w,prev):null;
 const lines=[0,1].map(k=>side41(w,s,k,before)),at=lines.map(a=>new Map(a.map(l=>[l.key,l]))),used=[new Set(),new Set()];
 const groups=[],lost=[];
 for(const g of s.groups){if([0,1].every(k=>g.keys[k].every(x=>at[k].has(x)))){const v=k=>sum9(g.keys[k].map(x=>at[k].get(x).v));groups.push({...g,diff:v(0)-v(1)});[0,1].forEach(k=>g.keys[k].forEach(x=>used[k].add(x)))}else lost.push(g)}
 const open=[0,1].map(k=>lines[k].filter(l=>!used[k].has(l.key))),sum=a=>sum9(a.map(l=>l.v));
 return {lines,at,groups,lost,open,total:lines.map(sum),left:open.map(sum),accepted:sum9(groups.map(g=>g.diff))}
}
// A set with one GL side can support that account's reconciliation: the other side's closing balance is the support, and every line
// nobody matched, or difference somebody accepted, becomes an open item. Feeding again rebuilds the set's own items. Ones typed by hand stay.
const ledgerSide41=s=>{const k=s.sides.findIndex(x=>x.kind==='gl');return k>=0&&s.sides[1-k].kind==='file'?k:-1};
const task41=(s,w=db)=>w.months[s.p]?.tasks.find(t=>t.entity===s.e&&String(t.code)===s.sides[ledgerSide41(s)]?.account);
const mark41=s=>s.e+'|'+norm16(s.name);
function items41(s){
 const g=ledgerSide41(s),r=recon41(db,s),sign=s.sides[g].flip?-1:1,p=s.p,say=l=>[l.ref,l.text].filter(Boolean).join(' · ');
 const line=(l,k)=>({key:(l.from||p)+l.key.replace(/^\^+/,'')+k,date:l.d,v:sign*(k===g?l.v:-l.v),reason:(k===g?'In the ledger, not in '+s.sides[1-g].name:'In '+s.sides[1-g].name+', not in the ledger')+' · '+say(l)});
 const agreed=r.groups.filter(x=>x.diff).map(x=>({key:'match '+x.id,date:lastDate(p),v:sign*(g?-x.diff:x.diff),reason:'Difference accepted in matching · '+(x.reason||x.why)+' · '+x.keys.flatMap((a,k)=>a.map(y=>r.at[k].get(y).ref)).filter(Boolean)[0]}));
 return {r,items:[...r.open.flatMap((a,k)=>a.map(l=>line(l,k))),...agreed].sort((a,b)=>a.key<b.key?-1:1)}
}
const stamp41=s=>JSON.stringify([s.closing,items41(s).items.map(i=>[i.key,i.v])]);
// What the closing balance should be if last month's was right: last month's plus this month's lines.
function closing41(s){
 if(s.closing!=null)return s.closing;
 const g=ledgerSide41(s),was=sets41(db,previous10(s.p)).find(q=>mark41(q)===mark41(s));
 return was?.closing==null?null:was.closing+(s.sides[g].flip?-1:1)*sum9(recon41(db,s).lines[1-g].filter(l=>!l.from).map(l=>l.v))
}
function feed41(s,closing){
 const t=task41(s),m=db.months[s.p],g=ledgerSide41(s);
 if(!t)throw Error('Add a reconciliation for '+entities[s.e]+' account '+s.sides[g]?.account+' first.');
 if(t.owner!==db.actor||t.phase>=2)throw Error(t.phase>=2?'Reopen the reconciliation first.':'Switch to '+team[t.owner]+', who prepares this reconciliation.');
 if(t.pp||t.map9||t.link9||t.fed31||t.feed35||t.fed41&&t.fed41.name!==mark41(s))throw Error('This reconciliation already takes its support from another source.');
 const {r,items}=items41(s),mine=mark41(s);
 if(r.lost.length)throw Error('Clear the matches that no longer apply first.');
 if(!r.lines[1-g].some(l=>!l.from))throw Error('Add this month’s file first.');
 if(items.length>200)throw Error('Match more lines first. Up to 200 can carry over as open items.');
 const now=new Map(items.map(i=>[i.key,i])),kept=[];let cleared=0;
 for(const x of structuredClone(t.items26||[])){
  if(x.from41!==mine){kept.push(x);continue}
  const still=now.get(x.key41);
  if(x.closed&&!x.closed41){kept.push(x);continue}
  if(still){now.delete(x.key41);kept.push({date:still.date,v:still.v,reason:still.reason,by:x.by,from41:mine,key41:x.key41,p41:x.p41});continue}
  if(x.p41===s.p)continue;
  // Accepted differences from earlier months stay open until someone clears them, because the ledger still holds them.
  if(x.key41.startsWith('match ')){kept.push(x);continue}
  cleared++;kept.push({...x,closed:x.closed||new Date().toISOString(),resolution:'Matched in '+s.name,closed41:s.p})
 }
 const added=[...now.values()].map(i=>({date:i.date,v:i.v,reason:i.reason,by:db.actor,from41:mine,key41:i.key,p41:s.p}));
 s.closing=closing;t.items26=[...kept,...added];t.fed41={set:s.id,name:mine,stamp:stamp41(s),at:new Date().toISOString()};
 note(m,t,db.actor,'Matching · '+s.name+' · '+added.length+' new open item'+(added.length===1?'':'s')+' · '+cleared+' brought forward cleared');
 saveEvidence(m,t,db.actor,t.gl,closing,s.sides[1-g].name+' '+s.p+' · '+s.sides[1-g].file+' · closing '+gbp(closing));
 return {t,added:added.length,cleared}
}
// Empty while the reconciliation still reflects the set, otherwise the reason it does not.
function stale41(t){
 if(!t.fed41)return '';
 const s=sets41().find(s=>s.id===t.fed41.set);
 return !s?'The matching set behind this reconciliation was deleted.':ledgerSide41(s)<0||task41(s)!==t||stamp41(s)!==t.fed41.stamp||t.source!==s.closing?'Matching or the support changed after this reconciliation was updated.':''
}
function feedBox41(s){
 const g=ledgerSide41(s);if(g<0)return '';
 const t=task41(s),c=closing41(s);
 return t?`<div class="box"><h3>Reconciliation of ${esc(s.sides[g].account)}</h3><p>Uses the closing balance below as support, and lists every unmatched line as an open item.</p>${input('closing41','Closing balance in '+s.sides[1-g].name+' (£), credits negative',c==null?'':amount(c),'inputmode="decimal"')}${btn15('Update reconciliation','X41Feed:'+s.id,'check')}</div>`:`<p>There is no reconciliation for account ${esc(s.sides[g].account)}, so matches cannot feed it.</p>`
}
const words41=s=>[...new Set(norm16(s).split(/[^a-z0-9/-]+/).filter(x=>x.length>=4&&/\d/.test(x)))];
// Suggests groups from the open lines, strictest rule first. Nothing is matched when more than one answer fits.
function suggest41(open,rule){
 const free=[0,1].map(k=>new Set(open[k])),out=[],sum=a=>a.reduce((n,l)=>n+l.v,0),avail=(k,a)=>(a||[]).filter(l=>free[k].has(l));
 const take=(a,b,why)=>{a.forEach(l=>free[0].delete(l));b.forEach(l=>free[1].delete(l));out.push({keys:[a.map(l=>l.key),b.map(l=>l.key)],diff:sum(a)-sum(b),why})};
 const byRef=k=>group11([...free[k]].filter(l=>norm16(l.ref)),l=>norm16(l.ref));
 const A=byRef(0),B=byRef(1);
 for(const [ref,a] of A)if(B.has(ref)&&sum(a)===sum(B.get(ref)))take(a,B.get(ref),'Same reference');
 // Same reference where the totals differ: pair amounts that appear once on each side.
 for(const [ref,a] of A)if(B.has(ref)){
  const x=group11(avail(0,a),l=>l.v),y=group11(avail(1,B.get(ref)),l=>l.v);
  for(const [v,q] of x)if(q.length===1&&y.get(v)?.length===1)take(q,y.get(v),'Same reference and amount')
 }
 // One side quotes the other's reference in its description.
 for(const [k,o] of [[0,1],[1,0]]){
  const quoted=new Map();for(const l of free[o])for(const w of words41(l.text))(quoted.get(w)||quoted.set(w,[]).get(w)).push(l);
  const mine=group11([...free[k]].filter(l=>norm16(l.ref).length>=4),l=>norm16(l.ref));
  for(const [ref,all] of mine){const a=avail(k,all),b=avail(o,quoted.get(ref));if(a.length&&b.length&&sum(a)===sum(b))take(...(k?[b,a]:[a,b]),'Reference in the description')}
 }
 // Same amount close in date, when each line has exactly one candidate.
 if(rule.days!=null){
  const other=[0,1].map(k=>group11([...free[1-k]],l=>l.v)),near=(k,l)=>avail(1-k,other[k].get(l.v)).filter(x=>Math.abs(dayNo(x.d)-dayNo(l.d))<=rule.days);
  const pairs=[];for(const a of free[0]){const c=near(0,a);if(c.length===1&&near(1,c[0]).length===1)pairs.push([a,c[0]])}
  for(const [a,b] of pairs)take([a],[b],'Same amount within '+rule.days+' day'+(rule.days===1?'':'s'))
 }
 if(rule.tolerance)for(const [ref,all] of byRef(0)){
  const a=avail(0,all),b=avail(1,B.get(ref)),d=sum(a)-sum(b);
  if(b.length&&Math.abs(d)<=rule.tolerance)take(a,b,'Same reference, within tolerance')
 }
 return out
}
const cols41={date:['date','posting date','accounting date','document date','transaction date','value date'],ref:['reference','ref','id','invoice','invoice number','document number','transaction id','voucher'],text:['description','text','narrative','details','memo','name'],amount:['amount','value','net','signed amount','amount gbp','accounting currency amount'],debit:['debit','paid in','money in','receipts'],credit:['credit','paid out','money out','payments']};
const labels41={date:'Date',amount:'Signed amount',debit:'or Debit',credit:'and Credit',ref:'Reference',text:'Description'};
function rows41(input,map,century){
 const {rows}=grid10(input),errors=[],out=[],two=map.amount<0;
 if(map.date<0||two&&(map.debit<0||map.credit<0))throw Error('Choose the date column, and an amount column or both debit and credit.');
 if(rows.length>10000)throw Error('Use up to 10,000 lines a side.');
 rows.forEach((r,i)=>{
  try{
   const d=anyDate40(r[map.date]??'',century),n=c=>c&&c!=='-'?money10(c):0,v=two?n(r[map.debit])-n(r[map.credit]):money10(r[map.amount]??'');
   if(v)out.push([d,map.ref<0?'':r[map.ref]??'',map.text<0?'':r[map.text]??'',v])
  }catch(e){errors.push('Line '+(i+2)+': '+e.message)}
 });
 if(errors.length)throw Error(errors.length+' line'+(errors.length>1?'s':'')+' could not be read. '+errors.slice(0,3).join(' '));
 if(!out.length)throw Error('No lines with an amount.');
 sum9(out.map(r=>Math.abs(r[3])));return out
}
let draft41=null;
function mapping41(k){
 const f=draft41?.files[k];if(!f)return '';
 return `<p>${esc(f.name)} · ${f.input.length-1} lines</p><div class="cols">${Object.keys(labels41).map(c=>pick4('col41'+k+c,labels41[c],{'-1':'None',...Object.fromEntries(f.input[0].map((h,i)=>[i,h||'Column '+(i+1)]))},f.map[c])).join('')}</div>`
}
function form41(set=null){
 draft41={w:db,p:db.period,set:set?.id??null,files:[null,null]};
 const side=(k,title)=>{const x=set?.sides[k];return `<div class="box"><h3>${title}</h3>${input('name41'+k,'Name',x?.name||(k?'Sub-ledger':'General ledger'))}${pick4('kind41'+k,'Comes from',{gl:'GL account',file:'CSV or Excel file'},x?.kind||(k?'file':'gl'))}
 ${input('account41'+k,'GL account',x?.account||'')}<label>File${x?.kind==='file'&&x.rows.length?' · leave empty to keep the current one':''}<input type="file" id="match41${k}" accept=".csv,.xlsx"></label><div id="map41${k}"></div>
 <label class="ack9"><input type="checkbox" id="flip41${k}" ${x?.flip?'checked':''}><span>Reverse the signs on this side</span></label></div>`};
 show(set?'Change matching set':'New matching set',`<h2>${set?esc(set.name):'What are you matching?'}</h2>${input('set41','Name',set?.name||'','placeholder="Payables to supplier ledger"')}
 ${set?'':pick4('company41','Company',Object.fromEntries(scope16().map(e=>[e,entities[e]])),scope16()[0])}${side(0,'Side A')}${side(1,'Side B')}
 <div class="cols">${input('days41','Match equal amounts within days',set?set.rule.days??'':'3','type="number" min="0" max="60" placeholder="Do not"')}${input('tolerance41','Accept differences on a reference up to (£)',amount(set?.rule.tolerance??0),'inputmode="decimal"')}</div>
 ${btn15(set?'Save changes':'Create and match','X41Save','check','primary')}`)
}
async function file41(k,file){
 const token=draft41;if(!token||!file)return;
 try{
  if(!/\.(csv|xlsx)$/i.test(file.name)||file.size>10e6)throw Error('Use .csv or .xlsx up to 10 MB.');
  const x=/\.xlsx$/i.test(file.name)?await xlsxGrid10(await file.arrayBuffer()):{input:delimited10(await file.text())};
  if(token!==draft41||!panel.open)return;
  const {header}=grid10(x.input),map=Object.fromEntries(Object.entries(cols41).map(([c,names])=>[c,names.map(n=>header.findIndex(h=>norm16(h)===n)).find(i=>i>=0)??-1]));
  token.files[k]={name:file.name,input:x.input,century:x.century,map};$('#kind41'+k).value='file';$('#map41'+k).innerHTML=mapping41(k)
 }catch(e){error(e)}
}
function save41(){
 const d=draft41,old=d?.set?sets41().find(s=>s.id===d.set):null;
 if(!d||d.w!==db||d.p!==db.period||d.set&&!old)throw Error('Open the matching set again.');
 const name=val('set41').trim(),e=old?old.e:+val('company41');
 if(!name||name.length>80)throw Error('Give the set a name of up to 80 characters.');
 if(sets41().some(s=>s!==old&&s.e===e&&norm16(s.name)===norm16(name)))throw Error('This company already has a set with that name this month.');
 const days=val('days41')===''?null:Number(val('days41')),tolerance=money10(val('tolerance41')||'0');
 if(days!==null&&(!Number.isInteger(days)||days<0||days>60)||tolerance<0)throw Error('Use 0 to 60 days and a tolerance of zero or more.');
 const sides=[0,1].map(k=>{
  const kind=val('kind41'+k),title=val('name41'+k).trim()||(k?'Side B':'Side A'),flip=$('#flip41'+k).checked,f=d.files[k],was=old?.sides[k];
  if(kind==='gl'){const account=val('account41'+k).trim();if(!/^[\w.-]+$/.test(account))throw Error('Enter the GL account for '+title+'.');return {name:title,kind,account,flip}}
  if(!f){if(was?.kind==='file')return {...was,name:title,flip};throw Error('Choose a file for '+title+'.')}
  const map=Object.fromEntries(Object.keys(labels41).map(c=>[c,+val('col41'+k+c)]));
  return {name:title,kind,flip,file:f.name,rows:rows41(f.input,map,f.century)}
 });
 if(sides.every(x=>x.kind==='gl')&&sides[0].account===sides[1].account)throw Error('Choose two different sources.');
 const s=old||{id:id4(),e,p:db.period,groups:[],by:db.actor};
 Object.assign(s,{name,sides,rule:{days,tolerance}});
 if(!old)(db.match41??=[]).push(s);
 draft41=null;finish(old?'Matching set updated':'Matching set created');return open41(s)
}
function link41(w,s,keys,who,reason=''){
 const r=recon41(w,s),pick=keys.map((a,k)=>a.map(x=>r.open[k].find(l=>l.key===x)));
 if(pick.some(a=>a.some(l=>!l))||!pick.flat().length)throw Error('Choose open lines.');
 const diff=sum9([...pick[0].map(l=>l.v),...pick[1].map(l=>-l.v)]);
 if(diff&&!reason.trim())throw Error('The selection differs by '+gbp(diff)+'. Give a reason to accept that, or change the selection.');
 s.groups.push({id:id4(),keys,diff,why:'By hand',reason:reason.trim(),by:who,at:new Date().toISOString()})
}
function open41(s){
 const r=recon41(db,s),tips=suggest41(r.open,s.rule),by=group11(tips,t=>t.why);
 const line=l=>[l.d,l.ref,l.text].filter(Boolean).join(' · ')+(l.from?' · from '+l.from:'');
 const side=k=>`<h3>${esc(s.sides[k].name)} · ${r.open[k].length} open · ${gbp(r.left[k])}</h3>${r.open[k].slice(0,300).map((l,i)=>`<label class="ack9"><input id="m41${k}-${i}" type="checkbox"><span>${esc(line(l))} <b>${gbp(l.v)}</b></span></label>`).join('')}${r.open[k].length>300?'<p>First 300 shown. Match some to see more.</p>':''}`;
 show('Matching · '+entities[s.e],`<div class="wp9"><h2>${esc(s.name)}</h2>
 <div class="surface">${table11(['','#Lines','#Total','#Open'],[0,1].map(k=>`<tr><td>${esc(s.sides[k].name)}<small>${esc(s.sides[k].kind==='gl'?'GL '+s.sides[k].account:s.sides[k].file||'No file yet')}</small></td>${num11(r.lines[k].length)}${num11(gbp(r.total[k]))}${num11(gbp(r.left[k]))}</tr>`).join('')+`<tr><td>Difference</td><td></td>${num11(gbp(r.total[0]-r.total[1]))}${num11(gbp(r.left[0]-r.left[1]))}</tr>`)}</div>
 ${r.accepted?`<p>${gbp(r.accepted)} of the difference was accepted in matches.</p>`:''}
 ${r.lost.length?`<p class="warn">${r.lost.length} match${r.lost.length>1?'es no longer apply':' no longer applies'} because a line changed. ${r.lost.length>1?'Their':'Its'} other lines are open again.</p>${btn15('Clear them','X41Clear:'+s.id,'check')}`:''}
 ${s.sides.some(x=>x.kind==='file'&&!x.rows.length)?'<p class="warn">Add this month’s file with Change sources.</p>':''}
 <div class="tools">${tips.length?btn15('Accept '+tips.length+' suggested match'+(tips.length>1?'es':''),'X41Auto:'+s.id,'check','primary'):''}${btn15('Change sources','X41Edit:'+s.id,'upload')}${btn15('Export','X41CSV:'+s.id,'download')}</div>
 ${feedBox41(s)}
 ${tips.length?'<ul>'+[...by].map(([why,a])=>`<li>${a.length} · ${esc(why)}</li>`).join('')+'</ul>':''}
 ${side(0)}${side(1)}
 ${r.open[0].length||r.open[1].length?input('reason41','Reason, if the selected lines do not agree','')+btn15('Match selected lines','X41Link:'+s.id,'check'):''}
 <h3>Matched · ${r.groups.length}</h3>${r.groups.slice(-200).reverse().map(g=>`<div class="pair log"><span>${esc(g.keys.map((a,k)=>a.map(x=>{const l=r.at[k].get(x);return l.ref||l.d}).join(', ')||'None').join(' ↔ '))} · ${gbp(sum9(g.keys[0].map(x=>r.at[0].get(x).v)))}${g.diff?' · '+gbp(g.diff)+' difference':''}<small>${esc(g.why)}${g.reason?' · '+esc(g.reason):''} · ${esc(team[g.by])}</small></span>${btn15('Undo','X41Undo:'+s.id+'|'+g.id)}</div>`).join('')}${r.groups.length>200?'<p>Latest 200 shown. The export has all of them.</p>':''}
 ${btn15('Delete this set','X41Delete:'+s.id,'x','link')}</div>`)
}
const due41=()=>sets41(db,previous10(db.period)).filter(q=>scope16().includes(q.e)&&!sets41().some(s=>s.e===q.e&&norm16(s.name)===norm16(q.name)));
function body41(){
 const list=shown41(),due=due41();
 return `<div class="intro9 pair"><div><strong>Matching</strong><p>Match any two lists line by line: a GL account to a sub-ledger, a payment processor to the bank, or one system to another. Unmatched lines carry into next month’s set of the same name.</p></div>${btn15('New matching set','X41New','plus','primary')}</div>
 ${due.length?`<div class="pair intro9"><p>${due.length} set${due.length>1?'s':''} from ${fmt(previous10(db.period),true)} not started this month.</p>${btn15('Start '+(due.length>1?'them':'it'),'X41Repeat','refresh')}</div>`:''}
 <div class="surface">${list.length?table11(['Set','#Matched','#Open A','#Open B','#Difference',''],list.map(s=>{const r=recon41(db,s),n=r.lines[0].length+r.lines[1].length,o=r.open[0].length+r.open[1].length;return `<tr><td>${esc(s.name)}<small>${esc(entities[s.e]+' · '+s.sides[0].name+' to '+s.sides[1].name)}</small></td>${[n?Math.floor(100*(n-o)/n)+'%':'—',r.open[0].length,r.open[1].length,gbp(r.total[0]-r.total[1])].map(v=>num11(v)).join('')}<td>${btn15('Match','X41Open:'+s.id,'right','link')}</td></tr>`}).join('')):'<div class="empty">No matching sets this month.</div>'}</div>`
}
function csv41(s){
 const r=recon41(db,s);
 return [['Side','Date','Reference','Description','Signed GBP','Brought forward from','Match','Rule','Reason','Accepted difference','By','UTC'],...[0,1].flatMap(k=>{const of=new Map(r.groups.flatMap((g,i)=>g.keys[k].map(x=>[x,[i+1,g]])));return r.lines[k].map(l=>{const [n,g]=of.get(l.key)||[];return [s.sides[k].name,l.d,l.ref,l.text,amount(l.v),l.from||'',n||'Open',g?.why||'',g?.reason||'',g?.diff?amount(g.diff):'',g?team[g.by]:'',g?.at||'']})})]
}
function handle41(a,x=''){
 if(a==='New')return form41();
 if(a==='Save')return save41();
 if(a==='Repeat'){
  const due=due41();if(!due.length)throw Error('Nothing to start.');
  for(const q of due)(db.match41??=[]).push({id:id4(),e:q.e,p:db.period,name:q.name,by:db.actor,groups:[],rule:{...q.rule},sides:q.sides.map(({rows,file,...k})=>k.kind==='file'?{...k,file:'',rows:[]}:k)});
  return finish(due.length+' matching set'+(due.length>1?'s':'')+' started')
 }
 if(a==='Unlink'){
  const t=findTask(month(),+x);if(!t?.fed41||t.owner!==db.actor||t.phase>=2)throw Error('Open as the assigned preparer before review.');
  delete t.fed41;note(month(),t,db.actor,'Matching support unlinked');finish('Unlinked. The support and open items stay as they are.');return task(t.id)
 }
 const [id,gid]=x.split('|'),s=shown41().find(s=>s.id===id);if(!s)throw Error('Open the matching set again.');
 if(a==='Open')return open41(s);
 if(a==='Edit')return form41(s);
 if(a==='CSV')return csv10('Matching-'+s.name.replace(/[^\w-]+/g,'-')+'-'+s.p,csv41(s));
 if(a==='Feed'){
  const raw=val('closing41').trim();if(!raw)throw Error('Enter the closing balance.');
  const f=feed41(s,money10(raw));finish('Reconciliation updated · '+openItems(f.t).length+' open items');return task(f.t.id)
 }
 if(a==='Delete'&&!gid)return show('Delete matching set',`<h2>${esc(s.name)}</h2><p>This removes its files and ${s.groups.length} match${s.groups.length===1?'':'es'} for ${fmt(s.p,true)}. The ledger is not affected.</p>${btn15('Delete it','X41Delete:'+s.id+'|yes','x','primary')}`);
 if(a==='Delete'){db.match41=db.match41.filter(k=>k!==s);return finish('Matching set deleted')}
 if(a==='Auto')s.groups.push(...suggest41(recon41(db,s).open,s.rule).map(g=>({...g,id:id4(),reason:'',by:db.actor,at:new Date().toISOString()})));
 if(a==='Clear'){const keep=new Set(recon41(db,s).groups.map(g=>g.id));s.groups=s.groups.filter(g=>keep.has(g.id))}
 if(a==='Undo')s.groups=s.groups.filter(g=>g.id!==gid);
 if(a==='Link'){const r=recon41(db,s);link41(db,s,[0,1].map(k=>r.open[k].slice(0,300).filter((_,i)=>$('#m41'+k+'-'+i)?.checked).map(l=>l.key)),db.actor,val('reason41'))}
 finish('Matches updated');open41(s)
}
modules16.push({id:'X41',name:'Matching',body:body41,handle:handle41})
