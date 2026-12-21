'use strict';
// Live D365 OData adapter against a mocked D365 + Entra ID. Run: node test-d365-odata.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createD365ODataAdapter}=require('./dist/erp-d365-odata.js');
const {d365ReadGL,d365Csv}=require('./dist/erp-d365.js');
const {erpMovements}=require('./dist/erp-adapter.js');
const GL=fs.readFileSync(path.join(__dirname,'fixtures','d365','gl-entries.csv'),'utf8');
const [head,...data]=d365Csv(GL);
// Fixture rows as the JSON D365 would return: numbers for amounts and RecIds, ISO dates with Z.
const records=data.map(r=>{
 const o=Object.fromEntries(head.map((h,i)=>[h,r[i]]));
 o.AccountingCurrencyAmount=Number(o.AccountingCurrencyAmount);o.GeneralJournalAccountEntryRecId=Number(o.GeneralJournalAccountEntryRecId);o.AccountingDate+='Z';
 return o
});
const BASE='https://contoso-test.sandbox.operations.dynamics.com',SECRET='s3cr3t-value-never-shown';
const json=(status,body)=>({ok:status<300,status,json:async()=>body});
function mock({pageSize=100,edit=x=>x,status}={}){
 const calls=[];
 const transport=async(url,init)=>{
  calls.push({url,init});
  if(url.startsWith('https://login.microsoftonline.com/')){
   assert.equal(init.method,'POST');
   const b=new URLSearchParams(init.body);
   assert.equal(b.get('client_secret'),SECRET);assert.equal(b.get('scope'),BASE+'/.default');assert.equal(b.get('grant_type'),'client_credentials');
   return json(200,{access_token:'tok-1',expires_in:3600})
  }
  if(status)return json(status,{});
  const u=new URL(url);
  assert.equal(init.headers.Authorization,'Bearer tok-1');assert.equal(init.method,'GET');assert.equal(init.redirect,'error');
  assert.equal(u.pathname,'/data/GeneralJournalAccountEntries');assert.equal(u.searchParams.get('cross-company'),'true');
  const f=u.searchParams.get('$filter'),[from,to]=[...f.matchAll(/AccountingDate (?:ge|lt) (\d{4}-\d{2}-\d{2})/g)].map(m=>m[1]);
  const ents=[...f.matchAll(/DataArea eq '(\w+)'/g)].map(m=>m[1]);
  const all=records.filter(r=>r.AccountingDate>=from&&r.AccountingDate<to&&(!ents.length||ents.includes(r.DataArea)));
  const skip=+(u.searchParams.get('$skip')||0),page=all.slice(skip,skip+pageSize);
  const next=skip+pageSize<all.length?(()=>{const n=new URL(u);n.searchParams.set('$skip',skip+pageSize);return n.href})():undefined;
  return json(200,edit({value:page,...(next?{'@odata.nextLink':next}:{})},skip))
 };
 return {transport,calls}
}
const make=(transport,extra={})=>createD365ODataAdapter({base:BASE,tenant:'contoso.onmicrosoft.com',client:'11111111-2222-3333-4444-555555555555',secret:SECRET,transport,...extra});

(async()=>{
 // Configuration guards
 for(const bad of [{base:'http://x.operations.dynamics.com'},{base:'https://evil.example.com'},{secret:''},{tenant:'a/b'},{collection:'Gl;drop'},{fields:{amount:'x y'}},{transport:null},{postingLayerFilter:"x' or 1 eq 1 or 'a'"}])
  assert.throws(()=>make(mock().transport,bad));

 // Happy path: one period, both entities, paged, equals the file adapter's lines for that month
 const m=mock();
 const a=make(m.transport);
 assert.equal(a.kind,'live');
 const r=await a.readGL({period:'2026-11',entities:['lkuk','FWUK']});
 assert(r.ok,JSON.stringify(r.errors));
 const file=d365ReadGL(GL).lines.filter(l=>l.period==='2026-11');
 assert.equal(r.lines.length,file.length);
 assert.deepEqual(erpMovements(r.lines),erpMovements(file));
 assert(r.lines.every(l=>l.source==='d365-odata'));assert.equal(r.meta.source,'d365-odata');
 assert(m.calls.length>=3,'expected token + several pages');
 const q=new URL(m.calls[1].url).searchParams;
 assert.match(q.get('$filter'),/AccountingDate ge 2026-11-01T00:00:00Z and AccountingDate lt 2026-12-01T00:00:00Z/);
 assert.match(q.get('$filter'),/PostingLayer eq Microsoft\.Dynamics\.DataEntities\.CurrentOperationsTax'Current'/);
 assert.match(q.get('$filter'),/\(DataArea eq 'LKUK' or DataArea eq 'FWUK'\)/);
 assert(q.get('$select').split(',').includes('AccountingCurrencyAmount'));
 assert(!m.calls.slice(1).some(c=>c.url.includes(SECRET)));
 // Token reused for a second read
 const before=m.calls.filter(c=>c.url.includes('login.microsoftonline.com')).length;
 assert((await a.readGL({period:'2026-10'})).ok);
 assert.equal(m.calls.filter(c=>c.url.includes('login.microsoftonline.com')).length,before);
 // December crosses the year boundary
 const dec=mock();await make(dec.transport).readGL({period:'2026-12'});
 assert.match(new URL(dec.calls[1].url).searchParams.get('$filter'),/lt 2027-01-01T00:00:00Z/);

 // Failures: every one returns ok:false, no lines, a clear message and never the secret
 const failures=[
  [mock({status:401}),'connection',/refused access \(HTTP 401\)/],
  [mock({status:429}),'connection',/throttling/],
  [mock({status:500}),'connection',/HTTP 500/],
  [mock({edit:(b,s)=>s?b:{...b,'@odata.nextLink':'https://evil.example.com/data/GeneralJournalAccountEntries'}}),'bad-next-link',/outside this environment/],
  [mock({edit:b=>({nope:[]})}),'bad-response',/collection name/],
  [mock({pageSize:1}),'too-many-pages',/Narrow/],
  [mock({edit:(b,s)=>s?b:{...b,value:b.value.slice(1)}}),'unbalanced-voucher',/does not balance/],
  [mock({edit:(b,s)=>s?b:{...b,value:[{...b.value[0],PostingLayer:'Tax'},...b.value.slice(1)]}}),'wrong-posting-layer',/Current/]
 ];
 for(const [mk,code,re] of failures){
  const out=await make(mk.transport,{maxPages:5}).readGL({period:'2026-11'});
  assert.equal(out.ok,false,code);assert.deepEqual(out.lines,[]);
  const e=out.errors.find(e=>e.code===code);
  assert(e,code+' got '+out.errors.map(e=>e.code));assert.match(e.message,re);
  assert(!JSON.stringify(out).includes(SECRET))
 }
 const thrower=make(async()=>{throw Object.assign(Error('getaddrinfo ENOTFOUND '+SECRET),{name:'TypeError'})});
 const net=await thrower.readGL({period:'2026-11'});
 assert.equal(net.errors[0].code,'connection');assert(!JSON.stringify(net).includes(SECRET));
 // Input guards and TB
 assert.equal((await a.readGL({period:'2026-13'})).errors[0].code,'bad-period');
 assert.equal((await a.readGL({period:'2026-11',entities:["x' or '1"]})).errors[0].code,'unknown-entity');
 assert.equal((await a.readTB()).errors[0].code,'not-supported');
 // Empty month is reported, not silently accepted
 assert.equal((await a.readGL({period:'2025-01'})).errors[0].code,'empty-file');
 console.log('D365 OData adapter: config guards, paging, filters, token reuse, parity with file import, failures and secret hygiene passed.')
})().catch(e=>{console.error(e);process.exit(1)});
