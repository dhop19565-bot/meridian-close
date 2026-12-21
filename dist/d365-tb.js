'use strict';
/*
 D365 trial balance tie-out (GL screen > Check D365 TB). Read-only: validates a
 D365 trial balance export with the d365-file adapter and proves it against the
 GL lines already imported for the same companies and months (erpTieOut).
 The check stores nothing. Balances of existing reconciliations are still set via Import trial balance.
 When the TB itself is sound, accounts of the open month without a reconciliation are offered (missing-recs.js).
 Company codes come from the D365 GL import (gl10.d365codes) or exact company names.
*/
let tb36=null;
const tbLabels36={'gl-vs-tb':'GL movement differs from TB','tb-arithmetic':'Opening + debit − credit ≠ closing','tb-not-balanced':'TB does not sum to zero','opening-vs-prior-closing':'Opening ≠ prior month closing'};
function tbCodes36(w){
 const m=new Map(Object.entries(w.gl10?.d365codes||{}).map(([k,v])=>[k.toLowerCase(),+v]));
 entities.forEach((n,i)=>{if(!m.has(n.toLowerCase()))m.set(n.toLowerCase(),i)});
 return m
}
function tbStart36(){
 tb36=null;
 show('Check D365 trial balance',`<div class="gl10"><h2>Tie a D365 trial balance to the imported GL</h2>
 <p>Export the Trial balance list page with the MainAccount dimension set only. Add LegalEntity and Period (YYYY-MM) columns, or export one company and month and name the file <code>TB-&lt;company&gt;-&lt;YYYY-MM&gt;.csv</code>.</p>
 <label>Trial balance CSV<input type="file" id="glTBFile" accept=".csv"></label><p id="glNotice" aria-live="polite"></p>
 <p>The check changes no balances. You can then create reconciliations for accounts that have none.</p></div>`)
}
// Pure: TB result + workspace -> tie-out report. Exposed for tests.
function tbReport36(w,r){
 const codes=tbCodes36(w),unknown=[...new Set(r.rows.map(x=>x.entity))].filter(c=>!codes.has(c.toLowerCase()));
 if(unknown.length)return {unknown};
 const code=new Map(r.rows.map(x=>[codes.get(x.entity.toLowerCase()),x.entity]));
 const scope=[...new Set(r.rows.map(x=>x.entity+'|'+x.period))].sort();
 const withGL=new Set(),lines=[];
 for(const s of scope){
  const [entity,period]=s.split('|'),e=codes.get(entity.toLowerCase()),g=w.gl10?.data[e+'/'+period];
  if(!g)continue;
  withGL.add(s);
  for(const x of g.rows)lines.push({entity:code.get(e),period,mainAccount:String(x.a),amount:x.v,debit:Math.max(x.v,0),credit:Math.max(-x.v,0)})
 }
 const diffs=erpTieOut(lines,r.rows).filter(d=>d.type!=='gl-vs-tb'||withGL.has(d.entity+'|'+d.period));
 const groups=scope.map(s=>{
  const [entity,period]=s.split('|'),n=diffs.filter(d=>d.entity===entity&&d.period===period).length;
  return {entity,period,company:entities[codes.get(entity.toLowerCase())],accounts:r.rows.filter(x=>x.entity===entity&&x.period===period).length,gl:withGL.has(s),issues:n}
 });
 const sound=!diffs.some(d=>d.type!=='gl-vs-tb');
 const open=sound?r.rows.filter(x=>x.period===w.period).map(x=>({e:codes.get(x.entity.toLowerCase()),code:x.mainAccount,name:x.accountName||'',gl:x.closing})):[];
 return {groups,diffs,open,warnings:r.warnings}
}
async function tbFile36(file){
 if(!file)return;
 const token=tb36={file,w:db};
 const status=$('#glNotice');if(status)status.textContent='Checking…';
 if(!/\.csv$/i.test(file.name)||file.size>20e6)throw Error('Use a .csv trial balance up to 20 MB.');
 const named=/^TB-([A-Za-z0-9]+)-(\d{4}-\d{2})\.csv$/i.exec(file.name);
 const r=await erpAdapter('d365-file').readTB(await file.text(),named?{entity:named[1],period:named[2]}:{});
 if(tb36!==token||db!==token.w||!panel.open)return;
 const head=`<div class="pair"><strong>${esc(file.name)}</strong>${glb('Choose another file','TB36','','link')}</div>`;
 if(!r.ok){
  const n=r.meta?.errorCount||r.errors.length;
  return show('D365 trial balance rejected',`<div class="gl10">${head}<p class="warn">${n} problem${n>1?'s':''} found. Nothing was checked.</p><ul class="errors10">${r.errors.slice(0,25).map(e=>'<li>'+(e.row?'Row '+e.row+' · ':'')+(e.column?esc(e.column)+' · ':'')+esc(e.message)+'</li>').join('')}</ul></div>`)
 }
 const rep=token.report=tbReport36(db,r);
 if(rep.unknown)return show('D365 trial balance',`<div class="gl10">${head}<p class="warn">Unknown company code${rep.unknown.length>1?'s':''} ${rep.unknown.map(esc).join(', ')}. Import that company's D365 GL first and match its code, or use the workspace company name.</p></div>`);
 const ok=!rep.diffs.length&&rep.groups.every(g=>g.gl);
 show('D365 trial balance tie-out',`<div class="gl10">${head}
 <h2>${ok?'Trial balance ties to the GL':rep.diffs.length+' difference'+(rep.diffs.length===1?'':'s')}</h2>
 ${rep.groups.map(g=>`<div class="log"><b>${esc(g.company)} · ${fmt(g.period,true)}</b><p>${g.accounts} accounts · ${g.gl?(g.issues?g.issues+' issue'+(g.issues>1?'s':''):'Agreed'):'No GL imported for this month, so only TB arithmetic was checked'}</p></div>`).join('')}
 ${rep.diffs.length?`<table><thead><tr><th>Check</th><th>Company</th><th>Period</th><th>Account</th><th>Difference</th></tr></thead><tbody>${rep.diffs.slice(0,200).map(d=>`<tr><td>${tbLabels36[d.type]}</td><td>${esc(d.entity)}</td><td>${esc(d.period)}</td><td>${esc(d.mainAccount||'')}</td><td class="late">${gbp(d.difference)}</td></tr>`).join('')}</tbody></table>${glb('Export differences','TBExport','download')}`:''}
 ${rep.open.length?offer37(rep.open,file.name):''}
 <p>GL movement is compared with TB debit and credit per account. Each TB must sum to zero, closing must equal opening + debit − credit, and each opening must equal the prior month's closing when both are in the file.</p></div>`)
}
function tbExport36(){
 const rep=tb36?.report;
 if(!rep?.diffs)throw Error('Check a trial balance first.');
 csv10('D365-TB-differences',[['Check','Company','Period','Account','Difference'],...rep.diffs.map(d=>[tbLabels36[d.type],d.entity,d.period,d.mainAccount||'',(d.difference/100).toFixed(2)])])
}
