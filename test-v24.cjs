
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
function inspect24(buffer,scoped){
 require('node:child_process').execFileSync('python3',['-c',`
from io import BytesIO
from zipfile import ZipFile
import sys,xml.etree.ElementTree as ET
z=ZipFile(BytesIO(sys.stdin.buffer.read()))
assert z.testzip() is None
assert b'DRAFT' in z.read('00-Read-me.txt')
assert '04-Approved-journals.csv' in z.namelist()
assert '08-Cash.xlsx' in z.namelist()
assert '05-Ledger.xlsx' in z.namelist()
assert ('07-Group.xlsx' in z.namelist()) != bool(int(sys.argv[1]))
assert any('Prepayments' in p for p in z.namelist())
for f in z.namelist():
 if f.endswith('.xlsx'):
  book=ZipFile(BytesIO(z.read(f)))
  assert book.testzip() is None
  for k in book.namelist():ET.fromstring(book.read(k))
`,String(Number(scoped))],{input:Buffer.from(buffer)})
}
ctx.inspect24=inspect24;
async function check24(){
 action('nav:14');assert.equal(page,14);await handle15('deskLab');
 for(let i=0;i<=modules16.length;i++){await handle15('deskView',String(i));assert(!$('#shell').innerHTML.includes('[object Object]'))}
 await handle15('deskView','0');await handle15('deskReview',String(queue16.findIndex(r=>r.kind==='Prepayment')));
 $('#ack16').checked=true;$('#reason16').value='Verified policy dates';await handle15('deskSubmit');
 await handle15('deskView','1');await handle15('deskJSwitch','0');$('#reply17').value='Test';await handle15('deskJApprove','0');
 assert.equal(period17()[0].status,'approved');
 handle23('Sample');
 await handle15('deskView',String(modules16.length));await handle15('deskPackPreview');assert(panel.innerHTML.includes('Prepare internal pack'));
 const pack=await pack24(false);assert.equal(pack.blob.type,'application/zip');inspect24(await pack.blob.arrayBuffer(),false);
 entity=0;inspect24(await (await pack24(false)).blob.arrayBuffer(),true);
 console.log('Finance desk, sample through approval, full and scoped ZIP exports and nested Excel XML verified.')
}
vm.runInContext('('+(check24).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
