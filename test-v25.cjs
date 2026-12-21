
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const {core,createHandler,interpret5}=require('./worker.cjs');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Meridian_Close_V'+fs.readFileSync(path.join(__dirname,'VERSION'),'utf8').trim()+'.html'),'utf8');
const store={},nodes={},listeners={};
const elem=k=>nodes[k]??={value:'',style:{},focus(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{remove(){},contains(){return false}},set innerHTML(h){
 this.h=h;
 if(k==='#panel'){
  for(const [,name,value] of h.matchAll(/<input id="([^"]+)" value="([^"]*)"/g))elem('#'+name).value=value;
  for(const [,name,opts] of h.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g))elem('#'+name).value=opts.match(/value="([^"]*)" selected/)?.[1]??opts.match(/value="([^"]*)"/)?.[1]??''
 }
},get innerHTML(){return this.h||''}};
const ctx=vm.createContext({crypto,structuredClone,TextEncoder,TextDecoder,Blob,btoa,atob,assert,console,setTimeout(){},clearTimeout(){},document:{querySelector:elem,addEventListener(k,v){listeners[k]=v}},localStorage:{getItem(k){return store[k]??null},setItem(k,v){store[k]=v}}});
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
const xml=txt=>({getElementsByTagNameNS(ns,k){
 const re=new RegExp('<'+k+'(?=[ />])([^>]*?)(?:/>|>([\\s\\S]*?)</'+k+'>)','g');
 return [...txt.matchAll(re)].map(m=>({...xml(m[2]||''),getAttribute(n){return new RegExp('(?:^| )'+n+'="([^"]+)"').exec(m[1])?.[1]??null},textContent:m[2]}))
}});
Object.assign(ctx,{File,xml,DecompressionStream});
async function check25(){
 lab16();review16(0);$('#ack16').checked=true;$('#reason16').value='Checked';await submit16(false);
 const r=period17()[0];db.actor=r.reviewer;decide17(r,true,'');assert.equal(eligible25([r]).length,1);
 csv10=()=>{};export25();assert.throws(export25);
 const data=rows16(db,0,db.period),g=match25(r);data.push(...g.expect.map(l=>({...l,j:'J',adjustment:r.uid,d:g.date})));
 assert(match25(r).exact);data.push(data.at(-1));assert.equal(match25(r).status,'Possible duplicate');
 assert.equal(match25(r,true).status,'No extract');
 // D365 file for suggested adjustments: one company, required columns, balanced, accrual reversed, prepayment account chosen, exported once
 const files=[],q=db.period;csv10=(name,rows)=>files.push({name,rows});finish=()=>{};db.gl10.d365codes={LKUK:0,FWUK:1};db.adjust16=[];
 const mk=(uid,e,kind,x={})=>({uid,e,p:q,kind,vendor:'Fictional Supplies',invoice:'INV-9',expense:'602200',credit:'210500',value:12345,src:rev16(db,e,q),status:'approved',owner:0,reviewer:1,note:'n',...x});
 const a=mk('aaaaaaaa-1111-4111-8111-111111111111',0,'Accrual'),b=mk('bbbbbbbb-2222-4222-8222-222222222222',0,'Prepayment'),c=mk('cccccccc-3333-4333-8333-333333333333',1,'Accrual');
 db.adjust16.push(a,b,c);const really=valid17;valid17=r=>r.status==='approved';
 entity=-1;await handle15('deskJExport');assert(/Prepayment account in D365/.test($('#panel').innerHTML));
 $('#exportCompany36').value='0';$('#journalName36').value='GenJrnl';$('#prepaid25').value='';await assert.rejects(handle15('deskX25ExportD'),/prepayment account/);assert(!a.export25);
 $('#prepaid25').value='130100-BU10';await handle15('deskX25ExportD');
 const [head,...d]=files[0].rows,col=(l,k)=>l[head.indexOf(k)];assert.equal(files[0].name,'D365-adjustments-LKUK-'+q);assert.equal(d.length,6);
 for(const v of new Set(d.map(l=>col(l,'VOUCHER'))))assert.equal(d.filter(l=>col(l,'VOUCHER')===v).reduce((n,l)=>n+pennies(col(l,'DEBITAMOUNT'))-pennies(col(l,'CREDITAMOUNT')),0),0);
 assert.equal(d.map(l=>col(l,'ACCOUNTDISPLAYVALUE')).join(),'602200,210500,602200,210500,130100-BU10,210500');
 assert.equal(col(d[2],'TRANSDATE'),nextPeriod(q)+'-01');assert.equal(col(d[2],'CREDITAMOUNT'),'123.45');assert.equal(col(d[4],'TRANSDATE'),lastDate(q));
 assert(a.export25.journal==='GenJrnl'&&!a.export25.prepaid&&b.export25.prepaid==='130100-BU10'&&!c.export25);assert.deepEqual([...eligible25(db.adjust16)].map(r=>r.e),[1]);
 // Posted in D365: no Adjustment ID column, main accounts only, our reference in the description
 db.gl10.data['0/'+q]={...(db.gl10.data['0/'+q]||{}),rows:[['130100',12345],['210500',-12345]].map(([a,v])=>({a,v,d:lastDate(q),j:'GNJL-7',text:ref36(b)+' Fictional Supplies'}))};
 assert.equal(match25(b).status,'Matched');assert.equal(match25(a).status,'Not found');
 // A further copy keeps the D365 layout
 $('#repeat25').value='lost';await handle15('deskX25Repeat',posting25().findIndex(g=>g.r===a));assert(files[1].name.startsWith('COPY-MJ')&&files[1].rows[0][0]==='JOURNALBATCHNUMBER');valid17=really
}
vm.runInContext('('+(check25).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
