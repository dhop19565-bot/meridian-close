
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
function validateReport(buffer){
 require('node:child_process').execFileSync('python3',['-c',`
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import sys,io
z=ZipFile(io.BytesIO(sys.stdin.buffer.read()))
assert z.testzip() is None
for name in z.namelist():ET.fromstring(z.read(name))
tab=ET.fromstring(z.read('xl/worksheets/sheet2.xml'))
assert len(tab.findall('.//{*}row'))==20
lines=[round(float(c.find('{*}v').text)*100) for c in tab.findall('.//{*}c') if c.attrib['r'].startswith('G') and c.find('{*}v') is not None]
assert sum(lines)==0 and sum(x for x in lines if x>0)==15350000
roll=ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
assert 'Recheck' in ''.join(roll.itertext())
assert len(roll.findall('.//{*}f'))>3
`],{input:Buffer.from(buffer)})
}
ctx.validateReport=validateReport;
async function check13(){
 const csv=delimited10('Date;Amount;Narrative\n2026-12-10;1,000.25;"Supplier, Ltd"');
 assert.equal(csv[1][1],'1,000.25');assert.equal(csv[1][2],'Supplier, Ltd');
 const cols=['Company','Date','Voucher','Account','Amount'];
 const coded=grid10([cols,['UK01','2026-12-02 00:00:00','A1','6100','99.80'],['UK02','2026-12-02','A1','6100','99.80']]);
 const mapping=suggest10(cols);
 assert.throws(()=>stage10(db,coded,mapping,-1),/Unknown company/);
 assert.throws(()=>stage10(db,coded,mapping,-1,new Map([['uk01',0],['uk02',0]])),/Two company/);
 const grouped=stage10(db,coded,mapping,-1,new Map([['uk01',0],['uk02',1]]));
 assert.equal(grouped.length,2);assert.equal(grouped[0].dr,9980);
 sample10();$('#glConfirm').checked=true;confirm10();
 assert.equal(db.gl10.layouts.length,1);assert.equal(db.gl10.layouts[0].map.a,3);
 tab11(6);const d=data11,idx=d.accounts.findIndex(a=>a.a==='6100'),a=d.accounts[idx];
 assert.equal(percent13(a),'+687.5%');
 const parts=drivers13(a,d);
 assert.equal(parts[0].delta,1750000);assert.equal(parts.reduce((s,r)=>s+r.delta,0),a.delta);
 assert(narrative13(a,d).includes('AP-203'));
 await handle10('glExplain',String(idx));assert(panel.innerHTML.includes('£27,500.00'));
 assert.throws(()=>save13(idx,' '));save13(idx,'Check <vendor> reference.');
 assert.equal(history13(a,d).stale,false);
 explain13(idx);assert(panel.innerHTML.includes('&lt;vendor&gt;'));
 const revised=grid10(demo10(db)),map=suggest10(revised.header);
 revised.rows[0][map.text]='Prior update';
 apply10(db,{w:db,actor:db.actor,period:db.period,rev:1,name:'Prior replacement',groups:stage10(db,revised,map)});
 render();assert(history13(a,data11).stale);assert($('#shell').innerHTML.includes('Recheck'));
 validateReport(await report12().arrayBuffer());
 const file=await workbook(await report12().arrayBuffer(),xml);
 assert.equal(file.sheets.length,2);
 const h=history13(a,data11);save13(idx,'Checked again');assert.equal(h.entries.length,2);
 console.log('Variance arithmetic, materiality view, note history, mapping memory and stale prior-month detection passed.')
}
vm.runInContext('('+(check13).toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1})
