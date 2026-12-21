'use strict';
/*
 Live, read-only Dynamics 365 Finance adapter over OData. Same contract as the
 d365-file adapter (dist/erp-adapter.js), so callers can swap one for the other.
 Runs in the local worker only: it needs a client secret, which must never reach
 the browser. Every request is a GET to the configured environment except the
 Entra ID token request. Nothing is written to D365.

   const a=createD365ODataAdapter({base,tenant,client,secret,transport});
   await a.readGL({period:'2026-11',entities:['LKUK','FWUK']}, d365Options)

 Uses the General journal account entry data entity. Its public collection name
 and field names vary by version, so they are configurable. Confirm them against
 <base>/data/$metadata in a sandbox before relying on this. Not yet tested
 against a live tenant.
*/
const d365ODataDefaults={
 collection:'GeneralJournalAccountEntries',
 fields:{entity:'DataArea',journal:'JournalNumber',voucher:'Voucher',date:'AccountingDate',ledgerAccount:'LedgerAccount',amount:'AccountingCurrencyAmount',isCredit:'IsCredit',transactionCurrency:'TransactionCurrencyCode',description:'Description',postingType:'PostingType',postingLayer:'PostingLayer',documentNumber:'DocumentNumber',lineId:'GeneralJournalAccountEntryRecId'},
 // Enum literal for PostingLayer = Current. Set postingLayerFilter:null to filter nothing and let validation reject other layers.
 postingLayerFilter:"Microsoft.Dynamics.DataEntities.CurrentOperationsTax'Current'",
 maxPages:50,maxLines:250000,pageSize:5000
};
const d365Lib=typeof d365ReadGLRows==='function'?{d365ReadGLRows,d365Fail}:require('./erp-d365.js');
const d365ODataName=/^[A-Za-z_][A-Za-z0-9_]{0,79}$/;
function createD365ODataAdapter(cfg){
 const c={...d365ODataDefaults,...cfg,fields:{...d365ODataDefaults.fields,...cfg?.fields}};
 if(!/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:operations\.dynamics\.com|sandbox\.operations\.dynamics\.com)$/i.test(c.base||''))throw Error('Use the https://<env>.operations.dynamics.com address of the D365 environment.');
 if(!/^[a-z0-9.-]+$/i.test(c.tenant||'')||!/^[a-z0-9-]+$/i.test(c.client||''))throw Error('Set the Entra tenant and client (application) ID.');
 if(typeof c.secret!=='string'||!c.secret)throw Error('Provide the client secret from the worker environment (D365_CLIENT_SECRET), never from the browser or a config file.');
 if(typeof c.transport!=='function')throw Error('Provide a fetch-compatible transport.');
 if(!d365ODataName.test(c.collection)||Object.values(c.fields).some(f=>!d365ODataName.test(f))||c.postingLayerFilter&&!/^[A-Za-z0-9_.]+'[A-Za-z0-9_]+'$/.test(c.postingLayerFilter))throw Error('Collection and field names must be plain OData identifiers.');
 const base=c.base.replace(/\/$/,''),origin=new URL(base).origin;
 let token=null;
 async function call(url,init){
  let res;
  try{res=await c.transport(url,{...init,redirect:'error'})}catch(e){throw Error('Could not reach D365 ('+(e?.name||'network error')+').')}
  if(res.status===401||res.status===403)throw Error('D365 refused access (HTTP '+res.status+'). Check the app registration is mapped to a read-only user with access to these companies.');
  if(res.status===429)throw Error('D365 is throttling requests (HTTP 429). Try again later or narrow the period.');
  if(!res.ok)throw Error('D365 request failed (HTTP '+res.status+').');
  try{return await res.json()}catch{throw Error('D365 returned something that is not JSON.')}
 }
 async function auth(){
  if(token&&token.until>Date.now()+60000)return token.value;
  const body=new URLSearchParams({client_id:c.client,client_secret:c.secret,scope:base+'/.default',grant_type:'client_credentials'});
  const out=await call('https://login.microsoftonline.com/'+encodeURIComponent(c.tenant)+'/oauth2/v2.0/token',{method:'POST',body});
  if(typeof out.access_token!=='string')throw Error('Entra ID returned no access token.');
  token={value:out.access_token,until:Date.now()+1000*(+out.expires_in||300)};
  return token.value
 }
 function query(period,entities){
  const start=period+'-01',[y,m]=period.split('-').map(Number),next=new Date(Date.UTC(y,m,1)).toISOString().slice(0,10),f=c.fields;
  const parts=[`${f.date} ge ${start}T00:00:00Z`,`${f.date} lt ${next}T00:00:00Z`];
  if(c.postingLayerFilter)parts.push(`${f.postingLayer} eq ${c.postingLayerFilter}`);
  if(entities?.length)parts.push('('+entities.map(e=>`${f.entity} eq '${e}'`).join(' or ')+')');
  const url=new URL(base+'/data/'+c.collection);
  url.searchParams.set('cross-company','true');
  url.searchParams.set('$filter',parts.join(' and '));
  url.searchParams.set('$select',[...new Set(Object.values(f))].join(','));
  return url
 }
 const toText=v=>v==null?'':typeof v==='boolean'?(v?'Yes':'No'):String(v);
 return {
  id:'d365-odata',label:'Dynamics 365 Finance (live, read-only)',kind:'live',
  query,
  // source: {period:'YYYY-MM', entities:['LKUK',...]}; options as for the file adapter.
  async readGL(source,options={}){
   const o={...options,source:'d365-odata'},fail=(code,message)=>d365Lib.d365Fail([{row:0,column:'',code,message}],o);
   const period=source?.period,entities=(source?.entities||[]).map(e=>String(e).toUpperCase());
   if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(period||''))return fail('bad-period','Choose a period as YYYY-MM.');
   if(!entities.every(e=>/^[A-Z0-9]{1,8}$/.test(e)))return fail('unknown-entity','Legal entity codes must be letters and digits only.');
   const url=query(period,entities),f=c.fields,keys=Object.keys(f);
   const rows=[keys.map(k=>f[k])];
   try{
    const bearer=await auth();
    let next=url.href;
    for(let page=0;next;page++){
     const dest=new URL(next,base);
     if(dest.origin!==origin||dest.pathname!==url.pathname)return fail('bad-next-link','D365 returned a next-page link outside this environment. Nothing was imported.');
     if(page>=c.maxPages)return fail('too-many-pages','More than '+c.maxPages+' pages of results. Narrow the period or companies.');
     const out=await call(dest.href,{method:'GET',headers:{Authorization:'Bearer '+bearer,Accept:'application/json','OData-Version':'4.0',Prefer:'odata.maxpagesize='+c.pageSize}});
     if(!Array.isArray(out.value))return fail('bad-response','D365 response has no value array. Check the collection name in $metadata.');
     for(const r of out.value)rows.push(keys.map(k=>toText(r[f[k]])));
     if(rows.length>c.maxLines+1)return fail('too-many-lines','More than '+c.maxLines.toLocaleString()+' lines. Narrow the period or companies.');
     next=out['@odata.nextLink']
    }
   }catch(e){return fail('connection',e.message)}
   const r=d365Lib.d365ReadGLRows(rows,{...o,periods:[period],...(entities.length?{entities}:{})});
   r.meta.query={period,entities,collection:c.collection};
   return r
  },
  async readTB(){
   return d365Lib.d365Fail([{row:0,column:'',code:'not-supported',message:'Live trial balance is not read from D365 yet. Use the Trial balance CSV export, or derive movements from readGL with erpMovements.'}],{source:'d365-odata'})
  }
 }
}
if(typeof module!=='undefined'&&typeof __filename==='string'&&/erp-d365-odata\.js$/.test(__filename)){
 module.exports={createD365ODataAdapter,d365ODataDefaults};
}
