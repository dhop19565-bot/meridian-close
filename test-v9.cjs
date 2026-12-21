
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

function checkPackage(buffer){
 require('node:child_process').execFileSync('python3',['-c',`
from io import BytesIO
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import sys
with ZipFile(BytesIO(sys.stdin.buffer.read())) as z:
 assert z.testzip() is None
 for path in z.namelist():
  ET.fromstring(z.read(path))
 ws=ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
 assert len(ws.findall('.//{*}row'))>=6
`],{input:Buffer.from(buffer)})
}
Object.assign(ctx,{File,xml,DecompressionStream,checkPackage});
async function check9(){
 readXml=xml;
 const bytes=new Map();
 vault=async(id,data)=>{if(data)bytes.set(id,data);return bytes.get(id)};
 action('nav:12');
 assert($('#shell').innerHTML.includes('Try the bank example'));
 const bank=month().tasks[0];
 await handle9('w9Open','1');assert(panel.innerHTML.includes('Try sample workbook'));
 await handle9('w9Try','1');
 assert.equal(draft9.preview.result.value,18425000);
 assert.equal(draft9.preview.result.count,3);
 assert.equal(bank.source,18400000);
 const wb=draft9.wb,terms=draft9.terms;
 for(const bad of [[term9('Bank','B4')],[term9('Bank','B5:B6'),term9('Bank','B6')],[term9('Other','B5')],[term9('Bank','B5:C500')],[term9('Bank','B5:A2')]])await assert.rejects(readTerms9(wb,bad));
 await assert.rejects(commit9(draft9),/confirm/);
 $('#w9Confirm').checked=true;
 $('#w9Ref0').value='B5';
 await assert.rejects(commit9(draft9),/confirm/);
 $('#w9Ref0').value='B5:B6';
 await commit9(draft9);
 checkPackage(await sampleFile9().arrayBuffer());checkPackage(await traceBook9(bank,bank.files[0]).arrayBuffer());
 const trace=await workbook(await traceBook9(bank,bank.files[0]).arrayBuffer(),xml);
 assert.equal((await trace.cell(1,'F7')).value,-5000);
 assert.equal((await trace.cell(0,'B6')).value,18425000);
 assert.equal((await trace.cell(0,'B7')).value,0);
 assert.equal(bank.phase,2);assert.equal(bank.source,18425000);assert.equal(bank.files.length,1);
 assert.equal((await original(bank.files[0])).byteLength,sampleFile9().size);
 assert.throws(()=>saveEvidence(month(),bank,bank.owner,bank.gl,0,'override',true));
 assert.throws(()=>act(month(),bank,bank.owner,'approve'));
 act(month(),bank,bank.reviewer,'approve');
 const next=roll(month(),'2027-01'),later=next.tasks[0];
 assert.equal(later.source,null);assert.equal(later.activeFile,null);
 assert(later.files[0].carried);assert.equal(later.map9.terms[0].ref,'C5:C6');assert.equal(bank.map9.terms[0].ref,'B5:B6');
 assert.equal((await readTerms9(wb,later.map9.terms)).value,19130000);
 const map=advance9({terms:[term9('x','Z4:AA8',1,'right'),term9('x','D5'),term9('x','XFD1',1,'right')],period:'2026-12'},'2027-02');
 assert.equal(map.terms[0].ref,'AB4:AC8');assert.equal(map.terms[1].ref,'D5');assert.equal(map.terms[2].ref,'');
 db.months['2027-01']=next;db.period='2027-01';open9(1);
 assert(panel.innerHTML.includes('C5:C6'));assert(panel.innerHTML.includes('December 2026 support'));
 await load9(later,sampleFile9());await preview9(draft9);assert.equal(draft9.preview.result.value,19130000);
 assert.equal(later.source,null);db.period='2026-12';delete db.months['2027-01'];
 saveEvidence(month(),bank,bank.owner,19000000,bank.source,bank.proof,true);
 assert.equal(bank.phase,1);assert.equal(gap(bank),575000);
 open9(1);await handle9('w9Demo');$('#w9Confirm').checked=true;
 await commit9(draft9);assert.equal(bank.files.length,2);assert(bank.proof.includes('v2'));
 assert.equal(bank.phase,1);
 detach9(db,bank);assert.equal(bank.source,null);assert.equal(bank.files.length,2);
 console.log('Excel evidence, two-sheet sample, range validation, preview, stale input, versioning and roll-forward passed.');
 const pg=schema8(db,'accrual');studio().pages.push(pg);
 saveEvidence(month(),bank,db.actor,-460000,null,'');
 open9(bank.id);choose9(bank);$('#w9Direction').value='-1';await preview9(draft9);
 $('#w9Confirm').checked=true;await commit9(draft9);
 assert.equal(bank.link9.field,pg.metric);assert(bank.pending9);assert.equal(bank.source,null);
 store8(db,pg,'',1,sample8(pg,db.period),true);
 assert.equal(bank.versions9.length,1);
 const row=store8(db,pg,'',0,sample8(pg,db.period),true).row;
 assert(bank.pending9);assert.equal(bank.source,null);
 db.actor=pg.reviewer;decide8(db,pg,row,'approve');assert.equal(bank.source,-460000);assert.equal(bank.phase,2);
 act(month(),bank,bank.reviewer,'approve');
 const signed=bank.versions9.at(-1);
 checkPackage(await appBook9(signed).arrayBuffer());
 const snapshot=await workbook(await appBook9(signed).arrayBuffer(),xml);
 assert.equal((await snapshot.cell(0,'B6')).value,-460000);
 assert.equal((await snapshot.cell(0,'B7')).value,0);
 assert((await snapshot.cell(0,'B6')).formula);
 assert.equal((await snapshot.cell(1,'B5')).value,-460000);
 db.actor=pg.owner;
 const draft=store8(db,pg,'',0,sample8(pg,db.period),false).row;
 assert.equal(bank.phase,1);assert(bank.pending9);assert.equal(gap(bank),0);
 assert.throws(()=>act(month(),bank,bank.owner,'submit'),/linked/);
 decide8(db,pg,row,'reopen','Check period');assert.equal(bank.source,null);assert.equal(signed.data.value,-460000);
 assert.equal(signed.data.rows[0].status,'approved');
 const jan=roll(month(),'2027-01').tasks[0];assert(jan.pending9);assert.equal(jan.versions9.length,0);assert.equal(jan.source,null);
 assert.equal(jan.link9.app,pg.id);
 open9(1);assert(panel.innerHTML.includes('Download Excel v3'));
 const copy=decodeBook(encodeBook(book));assert.equal(copy.spaces[book.active].months[db.period].tasks[0].versions9[2].data.value,-460000);
 console.log('App linking, entity isolation, approvals, reopen, cached formulas, history, period reset and persistence passed.');
}
vm.runInContext('('+check9.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})

