'use strict';
/*
 ERP adapter contract. Every source of ledger data (a CSV export today, a live
 D365 OData connection later) implements the same shape, so callers never care
 where the lines came from. No browser or Node dependencies: this file runs in
 the standalone HTML, in worker.cjs and in tests.

 Adapter = {
   id:      'd365-file' | 'd365-odata' | ...,
   label:   human-readable name,
   kind:    'file' | 'live',
   readGL(source, options) -> Promise<GLResult>
   readTB(source, options) -> Promise<TBResult>
 }
 `source` is adapter-specific: CSV text for file adapters, a connection/query
 description for live ones. Adapters never throw for bad data. They report
 problems in `errors` (blocking) and `warnings` (import allowed) and set ok=false
 when any error exists, returning no lines, so partial data never leaks in.

 GLResult = { ok, lines: GLLine[], errors: Issue[], warnings: Issue[], meta }
 GLLine = {
   entity, period ('YYYY-MM'), date ('YYYY-MM-DD'), journal, voucher, lineId,
   mainAccount, ledgerAccount, dimensions: {Name: value}, counterparty (IC legal entity code or null),
   amount (signed integer pennies, debit positive), debit, credit (pennies >= 0),
   currency, description, postingType, documentNumber, source, row
 }
 TBResult = { ok, rows: TBRow[], errors, warnings, meta }
 TBRow = { entity, period, mainAccount, accountName, opening, debit, credit, closing, currency, row }
 Issue = { row (1-based file line, 0 for file-level), column, code, message }
 meta = { source, rowCount, entities: [], periods: [], totals: {entity/period: {debit, credit}} }
*/
const erpAdapters=new Map();
function registerErpAdapter(adapter){
 for(const k of ['id','label','kind'])if(typeof adapter?.[k]!=='string'||!adapter[k])throw Error('Adapter needs '+k+'.');
 if(!['file','live'].includes(adapter.kind))throw Error('Adapter kind must be file or live.');
 for(const k of ['readGL','readTB'])if(typeof adapter[k]!=='function')throw Error('Adapter '+adapter.id+' must implement '+k+'.');
 erpAdapters.set(adapter.id,adapter);
 return adapter
}
function erpAdapter(id){
 const a=erpAdapters.get(id);
 if(!a)throw Error('No ERP adapter registered as '+id+'.');
 return a
}
// Trial balance derived from GL lines: movement per entity, period and main account.
function erpMovements(lines){
 const out=new Map();
 for(const l of lines){
  const k=l.entity+'|'+l.period+'|'+l.mainAccount;
  const t=out.get(k)||{entity:l.entity,period:l.period,mainAccount:l.mainAccount,debit:0,credit:0,net:0};
  t.debit+=l.debit;t.credit+=l.credit;t.net+=l.amount;out.set(k,t)
 }
 return [...out.values()].sort((a,b)=>(a.entity+a.period+a.mainAccount).localeCompare(b.entity+b.period+b.mainAccount))
}
/*
 Tie a GL export to a TB export for the same entities and periods. Returns the
 differences: TB debit/credit that the GL movements do not explain, TB rows whose
 closing != opening + debit - credit, TBs that do not sum to zero, and openings
 that do not equal the prior period's closing. Empty array = tied out.
*/
function erpTieOut(lines,rows){
 const diffs=[],gl=new Map(erpMovements(lines).map(m=>[m.entity+'|'+m.period+'|'+m.mainAccount,m]));
 const tb=new Map(),sums=new Map();
 for(const r of rows){
  const k=r.entity+'|'+r.period+'|'+r.mainAccount;tb.set(k,r);
  if(r.opening+r.debit-r.credit!==r.closing)diffs.push({type:'tb-arithmetic',entity:r.entity,period:r.period,mainAccount:r.mainAccount,difference:r.closing-(r.opening+r.debit-r.credit)});
  const s=r.entity+'|'+r.period;sums.set(s,(sums.get(s)||0)+r.closing)
 }
 for(const [s,v] of sums)if(v){const [entity,period]=s.split('|');diffs.push({type:'tb-not-balanced',entity,period,difference:v})}
 const periods=new Set(rows.map(r=>r.entity+'|'+r.period));
 for(const k of new Set([...gl.keys(),...tb.keys()])){
  const [entity,period,mainAccount]=k.split('|');
  if(!periods.has(entity+'|'+period))continue;
  const g=gl.get(k)||{debit:0,credit:0},t=tb.get(k)||{debit:0,credit:0};
  if(g.debit!==t.debit||g.credit!==t.credit)diffs.push({type:'gl-vs-tb',entity,period,mainAccount,glNet:g.debit-g.credit,tbNet:t.debit-t.credit,difference:(t.debit-t.credit)-(g.debit-g.credit)})
 }
 for(const r of rows){
  const prev=erpPreviousPeriod(r.period),p=tb.get(r.entity+'|'+prev+'|'+r.mainAccount);
  if(periods.has(r.entity+'|'+prev)&&(p?.closing||0)!==r.opening)diffs.push({type:'opening-vs-prior-closing',entity:r.entity,period:r.period,mainAccount:r.mainAccount,difference:r.opening-(p?.closing||0)})
 }
 return diffs
}
function erpPreviousPeriod(p){
 const [y,m]=p.split('-').map(Number);
 return m===1?(y-1)+'-12':y+'-'+String(m-1).padStart(2,'0')
}
/*
 Bridge to the existing GL staging (dist/ledger10.js): returns a grid whose
 headers suggest10() maps automatically, so imported lines can go through the
 same preview, duplicate and control-total checks as any other GL file.
*/
function erpToLedgerGrid(lines){
 const header=['Company','Date','Voucher','Account','Debit','Credit','Currency','Description','Line ID','Journal type','Department','Cost centre','Reference','Ledger account','Counterparty'];
 const p=v=>v?(v/100).toFixed(2):'';
 return [header,...lines.map(l=>[l.entity,l.date,l.voucher,l.mainAccount,p(l.debit),p(l.credit),l.currency,l.description,l.lineId,l.postingType,l.dimensions.Department||'',l.dimensions.CostCenter||'',l.documentNumber,l.ledgerAccount,l.counterparty||''])]
}
if(typeof module!=='undefined'&&typeof __filename==='string'&&/erp-adapter\.js$/.test(__filename))module.exports={erpAdapters,registerErpAdapter,erpAdapter,erpMovements,erpTieOut,erpPreviousPeriod,erpToLedgerGrid};
